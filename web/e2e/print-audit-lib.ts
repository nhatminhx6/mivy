// Chấm FILE IN bằng code (Node, không thư viện ngoài): đọc PDF/SVG tải từ studio → đo khổ, lề xén, vạch cắt,
// hệ màu, chữ còn là text hay đã outline/raster, DPI ảnh nhúng. Dùng bởi e2e/print-audit.spec.ts.
import zlib from 'zlib';

const PT_PER_MM = 72 / 25.4;
const r1 = (n: number) => Math.round(n * 10) / 10;

export type Verdict = 'ok' | 'warn' | 'fail' | 'na';
export interface Check { v: Verdict; note: string }
export interface FileAudit {
  kind: 'pdf' | 'svg' | 'other';
  pages: number;
  size: Check;     // khổ trang = thành phẩm + bleed (+ chỗ vạch cắt)
  bleed: Check;    // lề xén ≥ 2mm
  marks: Check;    // vạch cắt / đường bế
  color: Check;    // CMYK hay RGB
  text: Check;     // chữ đã outline (không còn text phụ thuộc font) trong vùng in
  dpi: Check;      // ảnh nhúng ≥ 300dpi (khổ lớn: ngưỡng thấp hơn)
  boxes: Check;    // TrimBox/BleedBox khai báo trong PDF
  trim?: string;   // khổ thành phẩm đo được, vd "90×54mm"
}

// ---------- PDF ----------
interface PdfObj { num: number; dict: string; stream?: Buffer }

function parseObjects(buf: Buffer): Map<number, PdfObj> {
  const s = buf.toString('latin1');
  const out = new Map<number, PdfObj>();
  const re = /(\d+)\s+0\s+obj\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const start = m.index + m[0].length;
    const end = s.indexOf('endobj', start);
    if (end < 0) break;
    const body = s.slice(start, end);
    const si = body.indexOf('stream');
    let dict = body, stream: Buffer | undefined;
    if (si >= 0 && /\/Length/.test(body.slice(0, si))) {
      dict = body.slice(0, si);
      let ds = start + si + 6;
      if (s[ds] === '\r') ds++;
      if (s[ds] === '\n') ds++;
      const lenM = dict.match(/\/Length\s+(\d+)(\s+0\s+R)?/);
      let len = lenM && !lenM[2] ? +lenM[1] : -1;
      if (len < 0) len = s.indexOf('endstream', ds) - ds;
      stream = buf.subarray(ds, ds + len);
    }
    out.set(+m[1], { num: +m[1], dict, stream });
    re.lastIndex = end;
  }
  return out;
}

const inflate = (o: PdfObj): Buffer => {
  if (!o.stream) return Buffer.alloc(0);
  if (/\/FlateDecode/.test(o.dict)) { try { return zlib.inflateSync(o.stream); } catch { try { return zlib.inflateRawSync(o.stream); } catch { return Buffer.alloc(0); } } }
  return o.stream;
};

const refs = (s: string) => Array.from(s.matchAll(/(\d+)\s+0\s+R/g)).map((x) => +x[1]);
const nums = (s: string) => s.trim().split(/\s+/).map(Number);

function resolveDict(objs: Map<number, PdfObj>, dict: string, key: string): string {
  const m = dict.match(new RegExp('/' + key + '\\s*(\\d+\\s+0\\s+R|<<)'));
  if (!m) return '';
  if (m[1] === '<<') {
    const i = dict.indexOf(m[0]) + m[0].length - 2;
    let depth = 0, j = i;
    for (; j < dict.length; j++) {
      if (dict.startsWith('<<', j)) { depth++; j++; } else if (dict.startsWith('>>', j)) { depth--; j++; if (depth === 0) break; }
    }
    return dict.slice(i, j + 1);
  }
  return objs.get(refs(m[1])[0])?.dict || '';
}

interface Seg { x0: number; y0: number; x1: number; y1: number }
interface Placed { name: string; x: number; y: number; w: number; h: number }

function parseContent(cs: string) {
  const segs: Seg[] = [];
  const imgs: Placed[] = [];
  const texts: { x: number; y: number; s: string }[] = [];
  const colorOps = { rgb: 0, cmyk: 0, gray: 0 };
  // ma trận hiện hành đơn giản (chỉ scale+translate, đủ cho jsPDF) với stack q/Q
  let ctm = [1, 0, 0, 1, 0, 0];
  const stack: number[][] = [];
  const toks = cs.split(/\n/);
  let cur: [number, number] | null = null;
  let inText = false, tx = 0, ty = 0;
  for (const raw of toks) {
    const line = raw.trim();
    if (!line) continue;
    if (line === 'q') { stack.push(ctm.slice()); continue; }
    if (line === 'Q') { ctm = stack.pop() || [1, 0, 0, 1, 0, 0]; continue; }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^([-\d.\s]+)\scm$/))) {
      const [a, b, c, d, e, f] = nums(m[1]);
      const [A, B, C, D, E, F] = ctm;
      ctm = [a * A + b * C, a * B + b * D, c * A + d * C, c * B + d * D, e * A + f * C + E, e * B + f * D + F];
      continue;
    }
    if ((m = line.match(/^\/(\S+)\s+Do$/))) { const [a, , , d, e, f] = ctm; imgs.push({ name: m[1], x: Math.min(e, e + a), y: Math.min(f, f + d), w: Math.abs(a), h: Math.abs(d) }); continue; }
    if (/\b(RG|rg)$/.test(line)) colorOps.rgb++;
    if (/\b(K|k)$/.test(line) && !/\bTf/.test(line)) colorOps.cmyk++;
    if (/\b(G|g)$/.test(line) && /^[\d.]+\s+(G|g)$/.test(line)) colorOps.gray++;
    // đường thẳng: "x y m x2 y2 l" có thể chung dòng hoặc tách dòng
    const parts = line.split(/\s+/);
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === 'm' && i >= 2) cur = [+parts[i - 2], +parts[i - 1]];
      else if (parts[i] === 'l' && i >= 2 && cur) {
        const [a, , , d, e, f] = ctm;
        const p0 = [cur[0] * a + e, cur[1] * d + f], p1 = [+parts[i - 2] * a + e, +parts[i - 1] * d + f];
        segs.push({ x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1] });
        cur = [+parts[i - 2], +parts[i - 1]];
      }
    }
    if (line === 'BT') { inText = true; continue; }
    if (line === 'ET') { inText = false; continue; }
    if (inText) {
      if ((m = line.match(/([-\d.]+)\s+([-\d.]+)\s+Tm$/)) || (m = line.match(/([-\d.]+)\s+([-\d.]+)\s+Td$/))) { tx = +m[1]; ty = +m[2]; }
      if ((m = line.match(/^\((.*)\)\s*Tj$/)) || (m = line.match(/^\[(.*)\]\s*TJ$/))) texts.push({ x: tx * ctm[0] + ctm[4], y: ty * ctm[3] + ctm[5], s: m[1].slice(0, 40) });
      else if (/<[0-9A-Fa-f]+>\s*Tj$/.test(line)) texts.push({ x: tx * ctm[0] + ctm[4], y: ty * ctm[3] + ctm[5], s: '<hex>' });
    }
  }
  return { segs, imgs, texts, colorOps };
}

// Vạch cắt: các đoạn ngắn (≤ 12mm) ngang/dọc nằm ngoài vùng ảnh → khung thành phẩm = min/max toạ độ.
function trimFromMarks(segs: Seg[], pageW: number, pageH: number) {
  const short = segs.filter((s) => {
    const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
    return len > 0.5 * PT_PER_MM && len <= 12 * PT_PER_MM && (Math.abs(s.x1 - s.x0) < 0.01 || Math.abs(s.y1 - s.y0) < 0.01);
  });
  const vert = short.filter((s) => Math.abs(s.x1 - s.x0) < 0.01);
  const horz = short.filter((s) => Math.abs(s.y1 - s.y0) < 0.01);
  // vạch cắt dọc phải chạm mép trên hoặc dưới trang (vùng chừa vạch), ngang thì chạm mép trái/phải
  const edge = 14 * PT_PER_MM;
  const v = vert.filter((s) => Math.min(s.y0, s.y1) < edge || Math.max(s.y0, s.y1) > pageH - edge);
  const h = horz.filter((s) => Math.min(s.x0, s.x1) < edge || Math.max(s.x0, s.x1) > pageW - edge);
  if (v.length < 4 || h.length < 4) return null;
  const xs = v.map((s) => s.x0), ys = h.map((s) => s.y0);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), n: v.length + h.length };
}

function dpiThreshold(longMm: number) {
  if (longMm <= 450) return 300;     // giấy, thiệp, tem, card… (xem gần)
  if (longMm <= 1000) return 150;    // poster lớn, standee nhỏ
  return 72;                         // bạt, phông (xem xa)
}

export function auditPdf(buf: Buffer): FileAudit {
  const objs = parseObjects(buf);
  const pageObjs = Array.from(objs.values()).filter((o) => /\/Type\s*\/Page(?!s)/.test(o.dict));
  const all = Array.from(objs.values());
  const images = all.filter((o) => /\/Subtype\s*\/Image/.test(o.dict) && !/\/SMask\s+true/.test(o.dict));
  const smaskTargets = new Set(images.flatMap((o) => { const m = o.dict.match(/\/SMask\s+(\d+)\s+0\s+R/); return m ? [+m[1]] : []; }));
  const realImgs = images.filter((o) => !smaskTargets.has(o.num));
  const cs = realImgs.map((o) => (o.dict.match(/\/ColorSpace\s*(\/\w+|\[[^\]]*\]|\d+\s+0\s+R)/) || [])[1] || '?');
  const nCmyk = cs.filter((c) => /CMYK/.test(c)).length;
  const nRgb = cs.filter((c) => /RGB|ICCBased/.test(c)).length;

  const sizes = new Set<string>();
  let worstBleed = Infinity, minDpi = Infinity, markPages = 0, boxPages = 0, textIn = 0, rgbOps = 0, cmykOps = 0;
  const textSamples: string[] = [];
  let trimLabel = '';
  let dpiNeed = 300;
  let noMarkPages = 0;

  for (const pg of pageObjs) {
    const mb = pg.dict.match(/\/MediaBox\s*\[([^\]]+)\]/);
    const [, , W, H] = mb ? nums(mb[1]) : [0, 0, 0, 0];
    if (/\/TrimBox/.test(pg.dict) && /\/BleedBox/.test(pg.dict)) boxPages++;
    const contRefs = (() => { const m = pg.dict.match(/\/Contents\s*(\[[^\]]*\]|\d+\s+0\s+R)/); return m ? refs(m[1]) : []; })();
    const content = contRefs.map((r) => (objs.get(r) ? inflate(objs.get(r)!).toString('latin1') : '')).join('\n');
    const res = resolveDict(objs, pg.dict, 'Resources');
    const xo = resolveDict(objs, res, 'XObject');
    const xmap = new Map<string, number>(Array.from(xo.matchAll(/\/(\S+?)\s+(\d+)\s+0\s+R/g)).map((m) => [m[1], +m[2]]));
    const { segs, imgs, texts, colorOps } = parseContent(content);
    rgbOps += colorOps.rgb; cmykOps += colorOps.cmyk;
    const trim = trimFromMarks(segs, W, H);
    // vùng ảnh phủ (hợp các ảnh đặt trên trang, bỏ ảnh nhỏ < 5mm)
    const big = imgs.filter((p) => p.w > 5 * PT_PER_MM && p.h > 5 * PT_PER_MM);
    const box = big.length ? { x0: Math.min(...big.map((p) => p.x)), y0: Math.min(...big.map((p) => p.y)), x1: Math.max(...big.map((p) => p.x + p.w)), y1: Math.max(...big.map((p) => p.y + p.h)) } : null;
    const tW = trim ? (trim.x1 - trim.x0) / PT_PER_MM : W / PT_PER_MM, tH = trim ? (trim.y1 - trim.y0) / PT_PER_MM : H / PT_PER_MM;
    if (trim) {
      markPages++;
      sizes.add(`${r1(tW)}×${r1(tH)}`);
      if (box) {
        // ảnh có thể tràn quá trang (cover) → cắt theo trang
        const b = { x0: Math.max(0, box.x0), y0: Math.max(0, box.y0), x1: Math.min(W, box.x1), y1: Math.min(H, box.y1) };
        const bl = Math.min(trim.x0 - b.x0, b.x1 - trim.x1, trim.y0 - b.y0, b.y1 - trim.y1) / PT_PER_MM;
        worstBleed = Math.min(worstBleed, bl);
      } else worstBleed = Math.min(worstBleed, 0);
    } else { noMarkPages++; sizes.add(`${r1(tW)}×${r1(tH)} (trang)`); }
    const need = dpiThreshold(Math.max(tW, tH));
    dpiNeed = Math.min(dpiNeed, need);
    for (const p of big) {
      const io = objs.get(xmap.get(p.name) ?? -1);
      if (!io || !/\/Subtype\s*\/Image/.test(io.dict)) continue;
      const pw = +(io.dict.match(/\/Width\s+(\d+)/) || [])[1], ph = +(io.dict.match(/\/Height\s+(\d+)/) || [])[1];
      const dpi = Math.min(pw / (p.w / 72), ph / (p.h / 72));
      // ảnh lớn được "cover" có thể bị cắt mép → dpi theo vùng hiển thị vẫn đúng công thức trên
      minDpi = Math.min(minDpi, dpi / (need / 300)); // chuẩn hoá về thang 300
    }
    const tb = trim || { x0: 0, y0: 0, x1: W, y1: H };
    for (const t of texts) if (t.x > tb.x0 && t.x < tb.x1 && t.y > tb.y0 && t.y < tb.y1) { textIn++; if (textSamples.length < 3) textSamples.push(t.s); }
    if (!trimLabel) trimLabel = `${r1(tW)}×${r1(tH)}mm`;
  }

  const P = pageObjs.length;
  const size: Check = markPages === P
    ? { v: 'ok', note: `thành phẩm ${Array.from(sizes).join(', ')}mm, trang = thành phẩm + bleed + chỗ vạch cắt` }
    : markPages > 0 ? { v: 'warn', note: `${noMarkPages}/${P} trang không xác định được khổ thành phẩm (${Array.from(sizes).join(', ')})` }
      : { v: 'warn', note: `trang ${Array.from(sizes).join(', ')}mm — không có vạch cắt nên không biết đâu là khổ thành phẩm` };
  const bleed: Check = !markPages ? { v: 'fail', note: 'không có lề xén (không vạch cắt / ảnh = đúng mép trang)' }
    : worstBleed >= 1.95 ? { v: 'ok', note: `${r1(worstBleed)}mm` }
      : worstBleed > 0.5 ? { v: 'warn', note: `chỉ ${r1(worstBleed)}mm` } : { v: 'fail', note: `${r1(Math.max(0, worstBleed))}mm (ảnh không tràn qua đường cắt)` };
  const marks: Check = markPages === P ? { v: 'ok', note: `vạch cắt vector ${P}/${P} trang` }
    : markPages ? { v: 'warn', note: `vạch cắt ${markPages}/${P} trang (trang còn lại: khuôn/đường bế dạng ảnh?)` }
      : { v: 'fail', note: 'không có vạch cắt vector (đường bế nếu có chỉ nằm trong ảnh)' };
  const color: Check = nCmyk && !nRgb && !rgbOps ? { v: 'ok', note: `CMYK (${nCmyk} ảnh)` }
    : nCmyk ? { v: 'warn', note: `lẫn: ${nCmyk} ảnh CMYK, ${nRgb} RGB, ${rgbOps} lệnh màu RGB` }
      : { v: 'fail', note: `RGB (${nRgb} ảnh${rgbOps ? `, ${rgbOps} lệnh màu RGB` : ''})` };
  const text: Check = textIn ? { v: 'fail', note: `${textIn} đoạn text trong vùng in (cần font): ${textSamples.join(' | ')}` }
    : { v: 'ok', note: 'không còn text phụ thuộc font trong vùng in' };
  const dpi: Check = minDpi === Infinity ? { v: 'na', note: 'không có ảnh' }
    : minDpi >= 295 ? { v: 'ok', note: `≥${Math.round(minDpi * dpiNeed / 300)}dpi${dpiNeed < 300 ? ` (khổ lớn, ngưỡng ${dpiNeed})` : ''}` }
      : minDpi >= 200 ? { v: 'warn', note: `${Math.round(minDpi * dpiNeed / 300)}dpi (< ${dpiNeed})` } : { v: 'fail', note: `${Math.round(minDpi * dpiNeed / 300)}dpi (< ${dpiNeed})` };
  const boxes: Check = boxPages === P ? { v: 'ok', note: 'TrimBox + BleedBox' } : boxPages ? { v: 'warn', note: `${boxPages}/${P} trang` } : { v: 'fail', note: 'thiếu TrimBox/BleedBox' };
  return { kind: 'pdf', pages: P, size, bleed, marks, color, text, dpi, boxes, trim: trimLabel };
}

// ---------- SVG ----------
function imgPx(href: string): [number, number] | null {
  const m = href.match(/^data:image\/(png|jpe?g);base64,(.*)$/);
  if (!m) return null;
  const b = Buffer.from(m[2].slice(0, 200000), 'base64');
  if (m[1] === 'png') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xff) { i++; continue; }
    const mk = b[i + 1], len = b.readUInt16BE(i + 2);
    if (mk >= 0xc0 && mk <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  return null;
}

export function auditSvg(src: string): FileAudit {
  const root = (src.match(/<svg\b[^>]*>/) || [''])[0];
  const attr = (s: string, k: string) => (s.match(new RegExp(`\\s${k}="([^"]*)"`)) || [])[1];
  const w = attr(root, 'width') || '', h = attr(root, 'height') || '';
  const vb = (attr(root, 'viewBox') || '').split(/[\s,]+/).map(Number);
  const mmW = /mm$/.test(w) ? parseFloat(w) : NaN, mmH = /mm$/.test(h) ? parseFloat(h) : NaN;
  // engine Mivy vẽ viewBox theo mm (1 đơn vị = 1mm) — nếu width/height không có đơn vị thì giả định viewBox = mm
  const unitMm = !isNaN(mmW) && vb[2] ? mmW / vb[2] : 1;
  const physW = !isNaN(mmW) ? mmW : vb[2], physH = !isNaN(mmH) ? mmH : vb[3];
  const nText = (src.match(/<text\b/g) || []).length;
  const lc = src.toLowerCase();
  const hasCut = /(id|class|data-[a-z-]+)="[^"]*(cut|die|bleed|trim|crop|khuon|be-)[^"]*"/.test(lc) || /cutcontour/.test(lc) || /stroke-dasharray/.test(lc);
  let minDpi = Infinity;
  for (const m of src.matchAll(/<image\b[^>]*>/g)) {
    const tag = m[0];
    const href = attr(tag, 'href') || attr(tag, 'xlink:href') || '';
    const px = imgPx(href);
    const iw = parseFloat(attr(tag, 'width') || '0') * unitMm;
    if (px && iw > 5) minDpi = Math.min(minDpi, px[0] / (iw / 25.4));
  }
  const longMm = Math.max(physW || 0, physH || 0);
  const need = dpiThreshold(longMm);
  return {
    kind: 'svg', pages: 1,
    size: !isNaN(mmW) ? { v: 'ok', note: `khai báo ${r1(mmW)}×${r1(mmH)}mm` } : { v: 'warn', note: `width/height không có đơn vị mm (viewBox ${r1(vb[2])}×${r1(vb[3])}) — mở ở Illustrator có thể sai khổ` },
    bleed: { v: 'na', note: 'SVG: xem PDF' },
    marks: hasCut ? { v: 'ok', note: 'có lớp nét cắt/bế' } : { v: 'warn', note: 'không thấy lớp nét cắt/bế đặt tên' },
    color: { v: 'warn', note: 'SVG chỉ có RGB (file vector phụ)' },
    text: nText ? { v: 'fail', note: `${nText} <text> chưa outline` } : { v: 'ok', note: 'chữ đã outline' },
    dpi: minDpi === Infinity ? { v: 'na', note: 'không ảnh raster' } : minDpi >= need * 0.98 ? { v: 'ok', note: `≥${Math.round(minDpi)}dpi` } : { v: minDpi >= need * 0.66 ? 'warn' : 'fail', note: `${Math.round(minDpi)}dpi (< ${need})` },
    boxes: { v: 'na', note: '' },
    trim: physW ? `${r1(physW)}×${r1(physH)}mm` : '',
  };
}

export function auditFile(name: string, buf: Buffer): FileAudit {
  if (buf.subarray(0, 5).toString() === '%PDF-') return auditPdf(buf);
  const head = buf.subarray(0, 4000).toString('utf8');
  if (/<svg\b/.test(head) || name.endsWith('.svg')) return auditSvg(buf.toString('utf8'));
  const na: Check = { v: 'na', note: '' };
  return { kind: 'other', pages: 0, size: na, bleed: na, marks: na, color: na, text: na, dpi: na, boxes: na };
}
