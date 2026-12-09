// Chuẩn hoá PDF in (chạy trên trình duyệt, không server): nhận PDF jsPDF (RGB) → trả PDF cho xưởng:
//  • Ảnh RGB → CMYK (DeviceCMYK, GCR toàn phần: xám/đen chỉ in mực K, không chồng 4 màu) — nền trong suốt ép lên giấy trắng.
//  • Lệnh màu vector RGB (RG/rg) → CMYK (K/k).
//  • Nét màu "đánh dấu" CUT_SENTINEL → màu pha /Separation CutContour (máy cắt/bế nhận đường cắt, không in ra).
//  • Trang có vạch cắt mà chưa khai báo → thêm /TrimBox + /BleedBox (dò từ vạch cắt).
// Chưa có ICC profile (Coated FOGRA39…) — quy đổi công thức chuẩn; xưởng in kỹ thuật số/offset VN nhận được.
// An toàn: gặp cấu trúc lạ (ảnh JPEG, bảng màu, filter khác) thì giữ nguyên đối tượng đó, không làm hỏng file.
import { zlibSync as deflateSync, unzlibSync, inflateSync as rawInflate } from 'fflate';
// PDF FlateDecode = zlib (có header); vài trình tạo PDF ghi deflate thô → thử cả hai
const inflateSync = (b: Uint8Array) => { try { return unzlibSync(b); } catch { return rawInflate(b); } };

/** Màu RGB 0–255 "đánh dấu" khi vẽ khuôn bằng jsPDF → đổi thành màu pha (Separation) cùng tên.
 *  C1 = màu hiển thị CMYK của màu pha (chỉ để xem, máy cắt/bế đọc theo TÊN). */
export const SPOT_SENTINELS = {
  CutContour: [236, 0, 140],   // đường bế/cắt — hiện magenta
  Crease: [0, 166, 81],        // nếp gấp/cấn — hiện xanh lá
  Perf: [250, 166, 26],        // đường xé răng cưa — hiện cam
} as const satisfies Record<string, readonly [number, number, number]>;
export type SpotName = keyof typeof SPOT_SENTINELS;
const SPOT_C1: Record<SpotName, string> = { CutContour: '[0 1 0 0]', Crease: '[1 0 1 0]', Perf: '[0 0.4 1 0]' };

const toStr = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, Array.from(b.subarray(i, i + 0x8000))); return s; };
const toBytes = (s: string) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xff; return b; };

interface Obj { num: number; dict: string; stream?: Uint8Array; dirty?: boolean }

function parse(buf: Uint8Array) {
  const s = toStr(buf);
  const objs = new Map<number, Obj>();
  const re = /(\d+)\s+0\s+obj\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const start = m.index + m[0].length;
    const end = s.indexOf('endobj', start);
    if (end < 0) break;
    const body = s.slice(start, end);
    const si = body.indexOf('stream');
    if (si >= 0 && /\/Length\s+\d+/.test(body.slice(0, si))) {
      let ds = start + si + 6;
      if (s[ds] === '\r') ds++;
      if (s[ds] === '\n') ds++;
      const len = +(body.slice(0, si).match(/\/Length\s+(\d+)/) as RegExpMatchArray)[1];
      objs.set(+m[1], { num: +m[1], dict: body.slice(0, si).trim(), stream: buf.subarray(ds, ds + len) });
    } else objs.set(+m[1], { num: +m[1], dict: body.trim() });
    re.lastIndex = end;
  }
  const trailer = (s.slice(s.lastIndexOf('trailer')).match(/<<[\s\S]*?>>\s*startxref/) || [''])[0].replace(/\s*startxref$/, '');
  return { objs, trailer, header: s.slice(0, s.indexOf('\n') + 1) };
}

function serialize(objs: Map<number, Obj>, trailer: string, header: string): Uint8Array {
  const parts: Uint8Array[] = [];
  let off = 0;
  const push = (b: Uint8Array) => { parts.push(b); off += b.length; };
  push(toBytes(header + '%\xE2\xE3\xCF\xD3\n'));
  const max = Math.max(...Array.from(objs.keys()));
  const offs: number[] = [];
  for (let n = 1; n <= max; n++) {
    const o = objs.get(n);
    if (!o) continue;
    offs[n] = off;
    if (o.stream) {
      const dict = o.dict.replace(/\/Length\s+\d+/, `/Length ${o.stream.length}`);
      push(toBytes(`${n} 0 obj\n${dict}\nstream\n`)); push(o.stream); push(toBytes('\nendstream\nendobj\n'));
    } else push(toBytes(`${n} 0 obj\n${o.dict}\nendobj\n`));
  }
  const xref = off;
  let x = `xref\n0 ${max + 1}\n0000000000 65535 f \n`;
  for (let n = 1; n <= max; n++) x += offs[n] != null ? `${String(offs[n]).padStart(10, '0')} 00000 n \n` : '0000000000 65535 f \n';
  const tr = trailer.replace(/\/Size\s+\d+/, `/Size ${max + 1}`);
  push(toBytes(`${x}trailer\n${tr}\nstartxref\n${xref}\n%%EOF\n`));
  const out = new Uint8Array(off);
  let p = 0; for (const b of parts) { out.set(b, p); p += b.length; }
  return out;
}

// PNG predictor (DecodeParms /Predictor ≥ 10): mỗi hàng có 1 byte loại filter.
function unpredict(data: Uint8Array, colors: number, columns: number): Uint8Array {
  const bpp = colors, row = colors * columns;
  const rows = Math.floor(data.length / (row + 1));
  const out = new Uint8Array(rows * row);
  for (let y = 0; y < rows; y++) {
    const ft = data[y * (row + 1)], src = y * (row + 1) + 1, dst = y * row, up = dst - row;
    for (let i = 0; i < row; i++) {
      const raw = data[src + i];
      const a = i >= bpp ? out[dst + i - bpp] : 0, b = y ? out[up + i] : 0, c = y && i >= bpp ? out[up + i - bpp] : 0;
      let v: number;
      switch (ft) {
        case 1: v = raw + a; break;
        case 2: v = raw + b; break;
        case 3: v = raw + ((a + b) >> 1); break;
        case 4: { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v = raw + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); break; }
        default: v = raw;
      }
      out[dst + i] = v & 0xff;
    }
  }
  return out;
}

function decodeFlate(o: Obj, colors: number, columns: number): Uint8Array | null {
  if (!o.stream || !/\/Filter\s*\/FlateDecode/.test(o.dict) || /\/Filter\s*\[/.test(o.dict)) return null;
  const raw = inflateSync(o.stream);
  const pr = o.dict.match(/\/Predictor\s+(\d+)/);
  if (pr && +pr[1] >= 10) return unpredict(raw, colors, columns);
  if (pr && +pr[1] > 1) return null; // TIFF predictor — không gặp ở jsPDF
  return raw;
}

/** RGB(A) → CMYK, GCR toàn phần (xám chỉ dùng K). */
function rgbToCmyk(rgb: Uint8Array, alpha: Uint8Array | null, n: number): Uint8Array {
  const out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    let r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    if (alpha) { const a = alpha[i]; r = (r * a + 255 * (255 - a)) / 255; g = (g * a + 255 * (255 - a)) / 255; b = (b * a + 255 * (255 - a)) / 255; }
    const mx = Math.max(r, g, b);
    const k = 255 - mx;
    if (mx <= 0) { out[i * 4 + 3] = 255; continue; }
    out[i * 4] = Math.round(((mx - r) * 255) / mx);
    out[i * 4 + 1] = Math.round(((mx - g) * 255) / mx);
    out[i * 4 + 2] = Math.round(((mx - b) * 255) / mx);
    out[i * 4 + 3] = Math.round(k);
  }
  return out;
}

const cmykOf = (r: number, g: number, b: number) => {
  const mx = Math.max(r, g, b);
  if (mx <= 0) return [0, 0, 0, 1];
  return [(mx - r) / mx, (mx - g) / mx, (mx - b) / mx, 1 - mx];
};
const f3 = (n: number) => (Math.round(n * 1000) / 1000).toString();

const PT_PER_MM = 72 / 25.4;
function trimFromMarks(cs: string, W: number, H: number) {
  const segs: number[][] = [];
  const re = /([-\d.]+)\s+([-\d.]+)\s+m\s+([-\d.]+)\s+([-\d.]+)\s+l\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(cs))) segs.push([+m[1], +m[2], +m[3], +m[4]]);
  const edge = 14 * PT_PER_MM, maxLen = 12 * PT_PER_MM;
  const v = segs.filter(([x0, y0, x1, y1]) => Math.abs(x1 - x0) < 0.01 && Math.abs(y1 - y0) <= maxLen && (Math.min(y0, y1) < edge || Math.max(y0, y1) > H - edge));
  const h = segs.filter(([x0, y0, x1, y1]) => Math.abs(y1 - y0) < 0.01 && Math.abs(x1 - x0) <= maxLen && (Math.min(x0, x1) < edge || Math.max(x0, x1) > W - edge));
  if (v.length < 4 || h.length < 4) return null;
  const t = { x0: Math.min(...v.map((s) => s[0])), x1: Math.max(...v.map((s) => s[0])), y0: Math.min(...h.map((s) => s[1])), y1: Math.max(...h.map((s) => s[1])) };
  // bleed = khoảng hở giữa đầu vạch cắt và đường trim (print-export vẽ vạch cách trim đúng bằng bleed)
  const gaps = v.flatMap(([, y0, , y1]) => [y0, y1].flatMap((y) => [Math.abs(y - t.y0), Math.abs(y - t.y1)])).filter((g) => g > 0.3);
  return { ...t, bleed: gaps.length ? Math.min(...gaps) : 3 * PT_PER_MM };
}

async function jpegToCmyk(o: Obj): Promise<boolean> {
  if (typeof createImageBitmap !== 'function' || typeof OffscreenCanvas === 'undefined' || !o.stream) return false;
  const bmp = await createImageBitmap(new Blob([o.stream as BlobPart], { type: 'image/jpeg' }));
  const c = new OffscreenCanvas(bmp.width, bmp.height);
  const ctx = c.getContext('2d')!; ctx.drawImage(bmp, 0, 0);
  const px = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
  const n = bmp.width * bmp.height, rgb = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) { rgb[i * 3] = px[i * 4]; rgb[i * 3 + 1] = px[i * 4 + 1]; rgb[i * 3 + 2] = px[i * 4 + 2]; }
  o.stream = deflateSync(rgbToCmyk(rgb, null, n), { level: 6 });
  o.dict = o.dict.replace(/\/ColorSpace\s*\/DeviceRGB/, '/ColorSpace /DeviceCMYK').replace(/\/Filter\s*\/DCTDecode/, '/Filter /FlateDecode').replace(/\/DecodeParms\s*<<[^>]*>>/, '');
  return true;
}

export interface CmykReport { images: number; skipped: number; spot: boolean; boxes: number }

export async function pdfToPrintCmyk(input: Uint8Array): Promise<{ bytes: Uint8Array; report: CmykReport }> {
  const { objs, trailer, header } = parse(input);
  const rep: CmykReport = { images: 0, skipped: 0, spot: false, boxes: 0 };
  const smasks = new Set<number>();

  // 1) Ảnh
  for (const o of Array.from(objs.values())) {
    if (!/\/Subtype\s*\/Image/.test(o.dict) || !o.stream) continue;
    const cs = (o.dict.match(/\/ColorSpace\s*(\/\w+|\[[^\]]*\])/) || [])[1] || '';
    const W = +(o.dict.match(/\/Width\s+(\d+)/) || [])[1], H = +(o.dict.match(/\/Height\s+(\d+)/) || [])[1];
    if (/\/DeviceGray/.test(cs) || /CMYK/.test(cs)) continue;
    try {
      if (cs === '/DeviceRGB' && /\/DCTDecode/.test(o.dict) && !/\/SMask/.test(o.dict)) {
        if (await jpegToCmyk(o)) { rep.images++; continue; }
        rep.skipped++; continue;
      }
      if (cs.startsWith('[') && /\/Indexed\s*\/DeviceRGB/.test(cs)) {
        // bảng màu: chỉ đổi palette
        const hex = cs.match(/<([0-9A-Fa-f\s]+)>/);
        if (!hex) { rep.skipped++; continue; }
        const h = hex[1].replace(/\s/g, '');
        const nCol = h.length / 6;
        let out = '';
        for (let i = 0; i < nCol; i++) {
          const [c, m, y, k] = cmykOf(parseInt(h.substr(i * 6, 2), 16) / 255, parseInt(h.substr(i * 6 + 2, 2), 16) / 255, parseInt(h.substr(i * 6 + 4, 2), 16) / 255);
          out += [c, m, y, k].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
        }
        if (/\/SMask/.test(o.dict)) { rep.skipped++; continue; } // bảng màu + trong suốt: hiếm, giữ nguyên
        o.dict = o.dict.replace(cs, cs.replace('/DeviceRGB', '/DeviceCMYK').replace(hex[0], `<${out}>`));
        rep.images++; continue;
      }
      if (cs !== '/DeviceRGB') { rep.skipped++; continue; }
      const rgb = decodeFlate(o, 3, W);
      if (!rgb || rgb.length < W * H * 3) { rep.skipped++; continue; }
      let alpha: Uint8Array | null = null;
      const sm = o.dict.match(/\/SMask\s+(\d+)\s+0\s+R/);
      if (sm) {
        const so = objs.get(+sm[1]);
        alpha = so ? decodeFlate(so, 1, W) : null;
        if (!alpha || alpha.length < W * H) { rep.skipped++; continue; }
        smasks.add(+sm[1]);
      }
      o.stream = deflateSync(rgbToCmyk(rgb, alpha, W * H), { level: 6 });
      o.dict = o.dict
        .replace(/\/ColorSpace\s*\/DeviceRGB/, '/ColorSpace /DeviceCMYK')
        .replace(/\/DecodeParms\s*<<[^>]*>>/, '')
        .replace(/\/SMask\s+\d+\s+0\s+R/, '');
      o.dirty = true; rep.images++;
    } catch (e) { rep.skipped++; if (typeof process !== "undefined" && process.env?.PDF_CMYK_DEBUG) console.warn(e); }
  }
  // SMask không còn ai dùng → thay bằng null cho nhẹ file
  for (const n of Array.from(smasks)) {
    const still = Array.from(objs.values()).some((o) => new RegExp(`/SMask\\s+${n}\\s+0\\s+R`).test(o.dict));
    if (!still) objs.set(n, { num: n, dict: 'null' });
  }

  // 2) Nội dung trang: màu vector RGB → CMYK, nét sentinel → CutContour, TrimBox/BleedBox
  const esc = (v: number) => f3(v / 255).replace(/\.?0*$/, '').replace('.', '\\.') || '0';
  const spotRe = (Object.keys(SPOT_SENTINELS) as SpotName[]).map((name) => {
    const [r, g, b] = SPOT_SENTINELS[name].map(esc);
    const n = (x: string) => (x === '0' ? '0\\.?0*' : `${x}0*`);
    return { name, re: new RegExp(`(^|\\s)${n(r)}\\s+${n(g)}\\s+${n(b)}\\s+RG\\b`, 'g') };
  });
  const spotRefs: Partial<Record<SpotName, number>> = {};
  const pages = Array.from(objs.values()).filter((o) => /\/Type\s*\/Page(?!s)/.test(o.dict));
  const resWithSpot = new Set<number>();
  for (const pg of pages) {
    const cm = pg.dict.match(/\/Contents\s*(\d+)\s+0\s+R/);
    const co = cm ? objs.get(+cm[1]) : undefined;
    if (!co?.stream) continue;
    let cs: string;
    try { cs = toStr(/\/FlateDecode/.test(co.dict) ? inflateSync(co.stream) : co.stream); } catch { continue; }
    const used = new Set<SpotName>();
    for (const { name, re } of spotRe) cs = cs.replace(re, (_m, pre) => { used.add(name); return `${pre}/CS_${name} CS 1 SCN`; });
    cs = cs.replace(/(^|\s)([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+(RG|rg)\b/gm, (_m, pre, r, g, b, op) => {
      const [c, m, y, k] = cmykOf(+r, +g, +b);
      return `${pre}${f3(c)} ${f3(m)} ${f3(y)} ${f3(k)} ${op === 'RG' ? 'K' : 'k'}`;
    });
    co.stream = deflateSync(toBytes(cs), { level: 6 });
    co.dict = /\/Filter/.test(co.dict) ? co.dict : co.dict.replace(/>>\s*$/, '/Filter /FlateDecode\n>>');
    if (used.size) {
      rep.spot = true;
      for (const name of Array.from(used)) if (!spotRefs[name]) {
        const n = Math.max(...Array.from(objs.keys())) + 1;
        objs.set(n, { num: n, dict: `[/Separation /${name} /DeviceCMYK << /FunctionType 2 /Domain [0 1] /C0 [0 0 0 0] /C1 ${SPOT_C1[name]} /N 1 >>]` });
        spotRefs[name] = n;
      }
      const rm = pg.dict.match(/\/Resources\s+(\d+)\s+0\s+R/);
      if (rm) resWithSpot.add(+rm[1]);
    }
    // TrimBox/BleedBox nếu chưa có
    if (!/\/TrimBox/.test(pg.dict)) {
      const mb = pg.dict.match(/\/MediaBox\s*\[([^\]]+)\]/);
      if (mb) {
        const [, , W, H] = mb[1].trim().split(/\s+/).map(Number);
        const t = trimFromMarks(cs, W, H);
        if (t) {
          const bl = t.bleed;
          const box = (a: number[]) => `[${a.map((v) => v.toFixed(3)).join(' ')}]`;
          pg.dict = pg.dict.replace(/\/MediaBox/, `/TrimBox ${box([t.x0, t.y0, t.x1, t.y1])}\n/BleedBox ${box([Math.max(0, t.x0 - bl), Math.max(0, t.y0 - bl), Math.min(W, t.x1 + bl), Math.min(H, t.y1 + bl)])}\n/MediaBox`);
          rep.boxes++;
        }
      }
    } else rep.boxes++;
  }
  for (const rn of Array.from(resWithSpot)) {
    const ro = objs.get(rn);
    if (!ro) continue;
    const entries = (Object.keys(spotRefs) as SpotName[]).map((k) => `/CS_${k} ${spotRefs[k]} 0 R`).join('\n');
    if (/\/ColorSpace\s*<</.test(ro.dict)) ro.dict = ro.dict.replace(/\/ColorSpace\s*<</, `/ColorSpace <<\n${entries}`);
    else ro.dict = ro.dict.replace(/>>\s*$/, `/ColorSpace <<\n${entries}\n>>\n>>`);
  }
  return { bytes: serialize(objs, trailer, header), report: rep };
}

/** Blob PDF bất kỳ → PDF in CMYK (lỗi gì cũng trả lại file gốc). */
export async function printReadyPdf(blob: Blob): Promise<Blob> {
  try {
    const { bytes } = await pdfToPrintCmyk(new Uint8Array(await blob.arrayBuffer()));
    return new Blob([bytes as BlobPart], { type: 'application/pdf' });
  } catch (e) {
    console.warn('[pdf-cmyk] giữ PDF gốc:', e);
    return blob;
  }
}

/** File gửi xưởng: PDF thì chuẩn hoá CMYK, loại khác giữ nguyên. */
export async function printReadyFile(blob: Blob, filename: string): Promise<Blob> {
  return /\.pdf$/i.test(filename) || blob.type === 'application/pdf' ? printReadyPdf(blob) : blob;
}
