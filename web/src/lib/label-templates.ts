// Engine "đẻ" tem nhãn: Bố cục (Satori, JSX-tree → SVG vector, chữ thành path) × Bảng màu (nice-color-palettes,
// gán vai trò nền/chữ/nhấn bằng chroma, loại bảng khó đọc + neon) × Cặp font tiếng Việt.
// File in: SVG đúng mm, lớp "In" có bleed 2mm (artwork phóng nhẹ ra ngoài, giữ đúng màu mép) + lớp "CutContour".
// Chạy được trên browser (studio) — không gọi AI, không gọi server.
import chroma from 'chroma-js';
import rough from 'roughjs';
type OtFont = { getAdvanceWidth: (text: string, size: number) => number; getPath: (text: string, x: number, y: number, size: number) => { toPathData: (dp?: number) => string } };

export const PX = 8; // px Satori / mm (khổ gốc của bố cục)
export const BLEED_MM = 2;
const CUTCONTOUR = '#EC008C';

// ── Font ─────────────────────────────────────────────
const FONT_FILES: Record<string, string> = {
  Playfair: 'PlayfairDisplay-800.ttf', Montserrat: 'Montserrat-800.ttf', Cormorant: 'CormorantGaramond-700.ttf',
  BeVN: 'BeVietnamPro-600.ttf', GreatVibes: 'GreatVibes-400.ttf', Lobster: 'Lobster-400.ttf', Baloo: 'Baloo2-800.ttf',
  BalooR: 'Baloo2-600.ttf', Bungee: 'Bungee-400.ttf', Oswald: 'Oswald-700.ttf', Dancing: 'DancingScript-700.ttf',
  Prata: 'Prata-400.ttf', Allura: 'Allura-400.ttf', Brush: 'Mansalva-400.ttf',
};
const SCRIPT_FONTS = new Set(['GreatVibes', 'Allura', 'Dancing', 'Lobster', 'Brush']);
export interface FontPair { id: string; name: string; head: string; body: string; caps?: boolean }
export const FONT_PAIRS: FontPair[] = [
  { id: 'playfair', name: 'Sang · serif đậm', head: 'Playfair', body: 'Montserrat' },
  { id: 'cormorant', name: 'Thanh lịch', head: 'Cormorant', body: 'BeVN' },
  { id: 'greatvibes', name: 'Chữ ký', head: 'GreatVibes', body: 'Cormorant' },
  { id: 'lobster', name: 'Vui · cổ điển', head: 'Lobster', body: 'BalooR' },
  { id: 'bungee', name: 'Mạnh · khối', head: 'Bungee', body: 'BeVN' },
  { id: 'oswald', name: 'Gọn · hiện đại', head: 'Oswald', body: 'BeVN', caps: true },
  { id: 'dancing', name: 'Viết tay', head: 'Dancing', body: 'Montserrat' },
  { id: 'prata', name: 'Cổ điển mảnh', head: 'Prata', body: 'BeVN' },
  { id: 'baloo', name: 'Tròn · dễ thương', head: 'Baloo', body: 'BalooR' },
  { id: 'allura', name: 'Mềm mại', head: 'Allura', body: 'Prata' },
  { id: 'brush', name: 'Thư pháp · bút lông', head: 'Brush', body: 'BeVN' },
];

type SatoriFont = { name: string; data: ArrayBuffer; weight: 400; style: 'normal' };
let fontsP: Promise<{ satori: SatoriFont[]; ot: Record<string, OtFont> }> | null = null;
function loadFonts() {
  return (fontsP ||= (async () => {
    const { parse } = await import('opentype.js');
    const entries = await Promise.all(Object.entries(FONT_FILES).map(async ([name, file]) => {
      const data = await (await fetch(`/fonts/${file}`)).arrayBuffer();
      return { name, data };
    }));
    const ot: Record<string, OtFont> = {};
    for (const e of entries) ot[e.name] = parse(e.data.slice(0)) as unknown as OtFont;
    return { satori: entries.map((e) => ({ ...e, weight: 400 as const, style: 'normal' as const })), ot };
  })());
}

// ── Bảng màu ─────────────────────────────────────────
export interface Palette { id: number; bg: string; ink: string; acc: string; onAcc: string; dark: boolean }
function roles(pal: string[], dark: boolean) {
  const sorted = [...pal].sort((a, b) => chroma(a).luminance() - chroma(b).luminance());
  const bg = dark ? sorted[0] : sorted[sorted.length - 1];
  const others = pal.filter((c) => c !== bg);
  const ink = others.reduce((best, c) => (chroma.contrast(c, bg) > chroma.contrast(best, bg) ? c : best));
  const acc = others.filter((c) => c !== ink && chroma.contrast(c, bg) >= 3)
    .sort((a, b) => chroma(b).get('lch.c') - chroma(a).get('lch.c'))[0];
  if (chroma.contrast(ink, bg) < 7 || !acc) return null;
  if (chroma(bg).get('lch.c') > 55 || chroma(acc).get('lch.c') > 85) return null; // bỏ neon chói
  const onAcc = [bg, ink, '#ffffff', '#111111'].sort((a, b) => chroma.contrast(b, acc) - chroma.contrast(a, acc))[0];
  if (chroma.contrast(onAcc, acc) < 4.5) return null;
  // bỏ bảng trầm/đục: nền lưng chừng (không sáng hẳn, không tối hẳn), màu nhấn xám, nền tối + nhấn nhạt
  const L = chroma(bg).get('lch.l');
  if (L > 35 && L < 82) return null;
  if (chroma(acc).get('lch.c') < 28) return null;
  if (dark && chroma(bg).get('lch.c') < 8 && chroma(acc).get('lch.c') < 40) return null;
  return { bg, ink, acc, onAcc, dark };
}
let palP: Promise<Palette[]> | null = null;
export function loadPalettes() {
  return (palP ||= import('nice-color-palettes/1000.json').then((m) => {
    const raw = (m.default || m) as string[][];
    const out: Palette[] = [];
    raw.forEach((p, i) => [false, true].forEach((d) => { const r = roles(p, d); if (r) out.push({ id: i * 2 + (d ? 1 : 0), ...r }); }));
    // xen kẽ sáng/tối (bộ lọc giữ nhiều nền tối hơn) → lưới màu & gợi ý không bị toàn tem tối
    const light = out.filter((p) => !p.dark), dark = out.filter((p) => p.dark), mix: Palette[] = [];
    for (let i = 0; i < Math.max(light.length, dark.length); i++) { if (light[i % light.length]) mix.push(light[i % light.length]); if (i < dark.length) mix.push(dark[i]); }
    return mix.filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i);
  }));
}

// ── Nội dung ─────────────────────────────────────────
export interface LabelContent { brand: string; name: string; info: string; tag: string }
export const DEFAULT_CONTENT: LabelContent = { brand: 'MỘC HƯƠNG', name: 'Nến Sả Chanh', info: '180g · Sáp đậu nành', tag: 'Handmade' };

// ── Hình cắt (mm) ────────────────────────────────────
export type LabelCut = { kind: 'circle' } | { kind: 'rect'; r: number } | { kind: 'arch'; r: number } | { kind: 'pill' } | { kind: 'ellipse' } | { kind: 'burst'; n: number; inner: number }
  | { kind: 'scallop'; n: number } | { kind: 'hex'; r: number } | { kind: 'shield'; r: number } | { kind: 'tab'; tw: number; th: number; r: number };
const n2 = (v: number) => Math.round(v * 100) / 100;
/** đa giác bo góc (cong bậc 2 tại mỗi đỉnh), tự căn lại để mép cong chạm đúng khung x,y,W,H */
function roundPoly(raw: number[][], rad: number, box: [number, number, number, number]) {
  const n = raw.length;
  const at = (p: number[], q: number[], d: number) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * d) / L, p[1] + ((q[1] - p[1]) * d) / L]; };
  const segs = (pts: number[][]) => pts.map((p, i) => ({ a: at(p, pts[(i + n - 1) % n], rad), p, b: at(p, pts[(i + 1) % n], rad) }));
  let pts = raw;
  for (let it = 0; it < 3; it++) { // đo khung thật của đường cong rồi kéo giãn điểm cho khớp khung mong muốn
    const xs: number[] = [], ys: number[] = [];
    for (const { a, p, b } of segs(pts)) { xs.push(a[0], b[0], 0.25 * a[0] + 0.5 * p[0] + 0.25 * b[0]); ys.push(a[1], b[1], 0.25 * a[1] + 0.5 * p[1] + 0.25 * b[1]); }
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    pts = pts.map(([px, py]) => [box[0] + ((px - x0) / (x1 - x0)) * box[2], box[1] + ((py - y0) / (y1 - y0)) * box[3]]);
  }
  return segs(pts).map(({ a, p, b }, i) => `${i ? ' L' : 'M'}${n2(a[0])},${n2(a[1])} Q${n2(p[0])},${n2(p[1])} ${n2(b[0])},${n2(b[1])}`).join('') + ' Z';
}
/** đường cắt cỡ w×h (mm), dời (ox,oy); grow = nở đều ra ngoài (bleed) */
export function cutPath(cut: LabelCut, w: number, h: number, ox = 0, oy = 0, grow = 0): string {
  const x = ox - grow, y = oy - grow, W = w + grow * 2, H = h + grow * 2;
  const rr = (r: number) => `M${n2(x + r)},${n2(y)} H${n2(x + W - r)} A${n2(r)},${n2(r)} 0 0 1 ${n2(x + W)},${n2(y + r)} V${n2(y + H - r)} A${n2(r)},${n2(r)} 0 0 1 ${n2(x + W - r)},${n2(y + H)} H${n2(x + r)} A${n2(r)},${n2(r)} 0 0 1 ${n2(x)},${n2(y + H - r)} V${n2(y + r)} A${n2(r)},${n2(r)} 0 0 1 ${n2(x + r)},${n2(y)} Z`;
  if (cut.kind === 'circle') { const r = W / 2; return `M${n2(x)},${n2(y + r)} A${n2(r)},${n2(r)} 0 1 1 ${n2(x + W)},${n2(y + r)} A${n2(r)},${n2(r)} 0 1 1 ${n2(x)},${n2(y + r)} Z`; }
  if (cut.kind === 'pill') return rr(H / 2);
  if (cut.kind === 'ellipse') { const a = W / 2, e = H / 2; return `M${n2(x)},${n2(y + e)} A${n2(a)},${n2(e)} 0 1 1 ${n2(x + W)},${n2(y + e)} A${n2(a)},${n2(e)} 0 1 1 ${n2(x)},${n2(y + e)} Z`; }
  if (cut.kind === 'burst') {
    // con dấu răng cưa: đỉnh ngoài/trong xen kẽ, nối bằng cung tròn nhỏ cho mềm (máy bế không vướng góc nhọn)
    const cx = ox + w / 2, cy = oy + h / 2, R = w / 2 + grow * 1.6, r = (w / 2) * cut.inner + grow * 1.6;
    const pts = Array.from({ length: cut.n * 2 }, (_, i) => { const a = (i / (cut.n * 2)) * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? r : R; return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]; });
    // đỉnh ngoài chạm đúng cỡ; đáy răng là cung cong (control ở đỉnh trong) → mép mềm, máy bế chạy êm
    let d = `M${n2(pts[0][0])},${n2(pts[0][1])}`;
    for (let i = 1; i < pts.length; i += 2) { const q = pts[i], p = pts[(i + 1) % pts.length]; d += ` Q${n2(q[0])},${n2(q[1])} ${n2(p[0])},${n2(p[1])}`; }
    return d + ' Z';
  }
  if (cut.kind === 'rect') return rr(cut.r + grow);
  if (cut.kind === 'scallop') {
    // hoa răng tròn: n cung bán nguyệt quanh tâm, đỉnh cung chạm đúng mép khung (n chia hết 4 → bbox chuẩn)
    const cx = x + W / 2, cy = y + H / 2, k = Math.PI / cut.n, rr0 = (W / 2) / (Math.cos(k) + Math.sin(k)), a = rr0 * Math.sin(k);
    const pt = (i: number) => { const t = -Math.PI / 2 - k + (i * 2 * Math.PI) / cut.n; return [cx + Math.cos(t) * rr0, cy + Math.sin(t) * rr0]; };
    let d = `M${n2(pt(0)[0])},${n2(pt(0)[1])}`;
    for (let i = 1; i <= cut.n; i++) { const q = pt(i % cut.n); d += ` A${n2(a)},${n2(a)} 0 0 1 ${n2(q[0])},${n2(q[1])}`; }
    return d + ' Z';
  }
  if (cut.kind === 'hex') {
    const cx = x + W / 2;
    return roundPoly([[cx, y], [x + W, y + H / 4], [x + W, y + (H * 3) / 4], [cx, y + H], [x, y + (H * 3) / 4], [x, y + H / 4]], cut.r + grow * 0.5, [x, y, W, H]);
  }
  if (cut.kind === 'shield') {
    const r = cut.r + grow, cx = x + W / 2;
    return `M${n2(x + r)},${n2(y)} H${n2(x + W - r)} Q${n2(x + W)},${n2(y)} ${n2(x + W)},${n2(y + r)} V${n2(y + H * 0.55)} Q${n2(x + W)},${n2(y + H * 0.85)} ${n2(cx)},${n2(y + H)} Q${n2(x)},${n2(y + H * 0.85)} ${n2(x)},${n2(y + H * 0.55)} V${n2(y + r)} Q${n2(x)},${n2(y)} ${n2(x + r)},${n2(y)} Z`;
  }
  if (cut.kind === 'tab') {
    // tab hồ sơ: thân chữ nhật + tai nhô phía trên bên trái (bleed: bậc thang lùi lên trên, tai nở sang phải)
    const r = cut.r + grow, tabR = ox + w * cut.tw + grow, stepY = oy + h * cut.th - grow, r2 = Math.min(r, (stepY - y) / 2);
    return `M${n2(x + r)},${n2(y)} H${n2(tabR - r2)} Q${n2(tabR)},${n2(y)} ${n2(tabR)},${n2(y + r2)} V${n2(stepY - r2)} Q${n2(tabR)},${n2(stepY)} ${n2(tabR + r2)},${n2(stepY)} H${n2(x + W - r)} Q${n2(x + W)},${n2(stepY)} ${n2(x + W)},${n2(stepY + r)} V${n2(y + H - r)} Q${n2(x + W)},${n2(y + H)} ${n2(x + W - r)},${n2(y + H)} H${n2(x + r)} Q${n2(x)},${n2(y + H)} ${n2(x)},${n2(y + H - r)} V${n2(y + r)} Q${n2(x)},${n2(y)} ${n2(x + r)},${n2(y)} Z`;
  }
  const R = W / 2, r = cut.r + grow; // vòm: nửa tròn trên + 2 góc bo dưới
  return `M${n2(x)},${n2(y + R)} A${n2(R)},${n2(R)} 0 0 1 ${n2(x + W)},${n2(y + R)} V${n2(y + H - r)} A${n2(r)},${n2(r)} 0 0 1 ${n2(x + W - r)},${n2(y + H)} H${n2(x + r)} A${n2(r)},${n2(r)} 0 0 1 ${n2(x)},${n2(y + H - r)} Z`;
}

// ── Satori helpers ───────────────────────────────────
type Node = { type: string; props: Record<string, unknown> };
type Child = Node | string | null | false | undefined;
const h = (style: Record<string, unknown>, ...children: (Child | Child[])[]): Node => {
  const kids = children.flat().filter((x) => x !== null && x !== false && x !== undefined && x !== '');
  // Satori gộp "\n" thành dấu cách nếu không bật pre-wrap
  const nl = kids.some((x) => typeof x === 'string' && x.includes('\n'));
  return { type: 'div', props: { style: { display: 'flex', boxSizing: 'border-box', ...(nl ? { whiteSpace: 'pre-wrap' } : {}), ...style }, children: kids } };
};
const img = (src: string, w: number, hh: number, style: Record<string, unknown> = {}): Node => ({ type: 'img', props: { src, width: w, height: hh, style } });

interface Ctx {
  c: LabelContent; k: Palette; H: string; B: string; caps: boolean; icon: string | null;
  /** cỡ chữ lớn nhất để dòng dài nhất vừa `width` px (đo bằng glyph thật) */
  fit: (text: string, font: string, width: number, max: number, ls?: number) => number;
  /** tên SP: tự ngắt 2 dòng nếu chữ to hơn rõ rệt so với 1 dòng */
  name: (width: number, max: number) => string;
  /** chữ chạy vòng (glyph thật → path) dạng ảnh SVG phủ kín khung S×S; pos top = vòng trên, bottom = vòng dưới đọc xuôi */
  ring: (text: string, font: string, size: number, r: number, S: number, pos: 'top' | 'bottom', color: string, ls?: number) => string;
}
const gen = rough.generator();
function roughSvg(w: number, hh: number, shapes: ReturnType<typeof gen.circle>[], color: string) {
  const paths = shapes.flatMap((s) => gen.toPaths(s)).map((p) => `<path d="${p.d}" stroke="${color}" stroke-width="${p.strokeWidth * 1.6}" fill="none"/>`).join('');
  return `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}">${paths}</svg>`)}`;
}
const up = (s: string) => s.toLocaleUpperCase('vi');
/** ngắt 2 dòng sao cho dòng dài nhất ngắn nhất */
function balance2(t: string) {
  const w = t.split(' ');
  if (w.length < 2) return t;
  let best = t, bm = Infinity;
  for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '); const m = Math.max(a.length, b.length); if (m < bm) { bm = m; best = `${a}\n${b}`; } }
  return best;
}

// ── BỐ CỤC ───────────────────────────────────────────
/** edge: màu mép theo chiều dọc [màu, tới tỉ lệ chiều cao] — dùng tô bleed cho khớp màu sát đường cắt */
export interface LabelLayout { id: string; name: string; w: number; h: number; cut: LabelCut; icon?: boolean; edge: (k: Palette) => [string, number][]; edgeDir?: 'x' | 'y'; render: (x: Ctx) => Node }
const BG = (k: Palette): [string, number][] => [[k.bg, 1]];
const ACC = (k: Palette): [string, number][] => [[k.acc, 1]];
/** nền theo hình cắt (oval, răng cưa…) mà CSS không vẽ được → ảnh SVG phủ kín khung */
const shapeBg = (cut: LabelCut, wMm: number, hMm: number, fill: string, extra = '') => {
  const W = wMm * PX, Hh = hMm * PX;
  return img(`data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${wMm} ${hMm}"><path d="${cutPath(cut, wMm, hMm)}" fill="${fill}"/>${extra}</svg>`)}`, W, Hh, { position: 'absolute', top: 0, left: 0 });
};
const words = (t: string) => (t.includes('\n') ? t : balance2(t));
export const LABEL_LAYOUTS: LabelLayout[] = [
  { id: 'ring', name: 'Tròn viền kép', w: 50, h: 50, cut: { kind: 'circle' }, edge: BG, render: ({ c, k, H, B, caps, fit, name }) => {
    const S = 50 * PX;
    return h({ width: S, height: S, borderRadius: S / 2, background: k.bg, alignItems: 'center', justifyContent: 'center' },
      h({ width: S - 28, height: S - 28, borderRadius: (S - 28) / 2, border: `5px solid ${k.acc}`, alignItems: 'center', justifyContent: 'center' },
        h({ width: S - 52, height: S - 52, borderRadius: (S - 52) / 2, border: `1.5px solid ${k.acc}`, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: k.ink },
          h({ fontFamily: B, fontSize: fit(up(c.brand), B, 220, 17, 4), letterSpacing: 4, color: k.acc }, up(c.brand)),
          h({ width: 60, height: 2, background: k.acc, margin: '12px 0 10px' }),
          h({ fontFamily: H, fontSize: fit(name(260, 52), H, 260, 52), lineHeight: 1.1, textAlign: 'center' }, name(260, 52)),
          h({ fontFamily: B, fontSize: fit(c.info, B, 240, 15), marginTop: 12, opacity: 0.85 }, c.info))));
  } },
  { id: 'split', name: 'Tròn chia đôi', w: 50, h: 50, cut: { kind: 'circle' }, edge: (k) => [[k.acc, Math.round(400 * 0.42) / 400], [k.bg, 1]], render: ({ c, k, H, B, caps, fit, name }) => {
    const S = 50 * PX, top = Math.round(S * 0.42);
    return h({ width: S, height: S, borderRadius: S / 2, flexDirection: 'column', overflow: 'hidden', backgroundImage: `linear-gradient(to bottom, ${k.acc} ${top}px, ${k.bg} ${top}px)` },
      h({ height: top, color: k.onAcc, alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 18, fontFamily: B, fontSize: fit(up(c.brand), B, 250, 22, 5), letterSpacing: 5 }, up(c.brand)),
      h({ flex: 1, flexDirection: 'column', alignItems: 'center', paddingTop: 22, color: k.ink },
        h({ fontFamily: H, fontSize: fit(name(300, 54), H, 300, 54), lineHeight: 1.05 }, name(300, 54)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 260, 15), marginTop: 14, color: k.acc }, c.info)));
  } },
  { id: 'classic', name: 'Cổ điển chữ nhật', w: 70, h: 45, cut: { kind: 'rect', r: 3 }, edge: BG, render: ({ c, k, H, B, caps, fit, name }) => {
    const W = 70 * PX, Hh = 45 * PX;
    return h({ width: W, height: Hh, borderRadius: 24, background: k.bg, padding: 14 },
      h({ flex: 1, border: `4px double ${k.acc}`, borderRadius: 14, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: k.ink },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 400, 16, 6), letterSpacing: 6, color: k.acc }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(440, 66), H, 440, 66), lineHeight: 1.1, margin: '6px 0' }, name(440, 66)),
        h({ alignItems: 'center', gap: 10 }, h({ width: 40, height: 1.5, background: k.acc }), h({ width: 7, height: 7, borderRadius: 7, background: k.acc }), h({ width: 40, height: 1.5, background: k.acc })),
        h({ fontFamily: B, fontSize: fit(c.info, B, 420, 15), marginTop: 10 }, c.info)));
  } },
  { id: 'band', name: 'Dải màu + hình 3D', w: 60, h: 60, cut: { kind: 'rect', r: 4.5 }, icon: true, edge: (k) => [[k.acc, 70 / 480], [k.bg, 1]], render: ({ c, k, H, B, caps, fit, name, icon }) => {
    const S = 60 * PX;
    return h({ width: S, height: S, borderRadius: 36, flexDirection: 'column', overflow: 'hidden', color: k.ink, backgroundImage: `linear-gradient(to bottom, ${k.acc} 70px, ${k.bg} 70px)` },
      h({ height: 70, color: k.onAcc, alignItems: 'center', justifyContent: 'center', fontFamily: B, fontSize: fit(up(c.brand), B, 400, 22, 5), letterSpacing: 5 }, up(c.brand)),
      h({ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
        icon ? img(icon, 120, 120) : null,
        h({ fontFamily: H, fontSize: fit(name(400, 60), H, 400, 60), lineHeight: 1.1, marginTop: 10 }, name(400, 60)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 400, 16), marginTop: 8, opacity: 0.8 }, c.info)));
  } },
  { id: 'minimal', name: 'Tối giản', w: 60, h: 40, cut: { kind: 'rect', r: 2.25 }, edge: BG, render: ({ c, k, H, B, caps, fit, name }) => {
    const W = 60 * PX, Hh = 40 * PX;
    const tag = up(c.tag), brand = up(c.brand);
    return h({ width: W, height: Hh, borderRadius: 18, background: k.bg, padding: '26px 30px', flexDirection: 'column', justifyContent: 'space-between', color: k.ink },
      h({ justifyContent: 'space-between', fontFamily: B, fontSize: Math.min(fit(brand, B, 200, 14, 3), fit(tag, B, 200, 14, 3)), letterSpacing: 3 }, h({ color: k.acc }, brand), h({}, tag)),
      h({ fontFamily: H, fontSize: fit(name(420, 72), H, 420, 72), lineHeight: 1 }, name(420, 72)),
      h({ borderTop: `2px solid ${k.ink}`, paddingTop: 10, fontFamily: B, fontSize: fit(c.info, B, 420, 15) }, c.info));
  } },
  { id: 'arch', name: 'Vòm', w: 45, h: 60, cut: { kind: 'arch', r: 2.5 }, edge: (k) => [[k.acc, 1]], render: ({ c, k, H, B, caps, fit }) => {
    const W = 45 * PX, Hh = 60 * PX;
    const nm = (caps ? up(c.name) : c.name);
    const name = nm.includes('\n') ? nm : balance2(nm);
    return h({ width: W, height: Hh, borderRadius: `${W / 2}px ${W / 2}px 20px 20px`, background: k.acc, padding: 12 },
      h({ flex: 1, borderRadius: `${W / 2 - 12}px ${W / 2 - 12}px 12px 12px`, background: k.bg, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: k.ink, padding: '0 16px' },
        h({ fontFamily: B, fontSize: fit(up(c.tag), B, 220, 14, 4), letterSpacing: 4, color: k.acc }, up(c.tag)),
        h({ fontFamily: H, fontSize: fit(name, H, 290, 64), lineHeight: 1.05, textAlign: 'center', margin: '14px 0' }, name),
        h({ width: 30, height: 2, background: k.acc }),
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 280, 16, 3), letterSpacing: 3, marginTop: 14 }, up(c.brand)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 290, 13), marginTop: 6, opacity: 0.8 }, c.info)));
  } },
  { id: 'pill', name: 'Viên thuốc', w: 80, h: 30, cut: { kind: 'pill' }, edge: BG, render: ({ c, k, H, B, caps, fit, name }) => {
    const W = 80 * PX, Hh = 30 * PX;
    const brand = up(c.brand);
    return h({ width: W, height: Hh, borderRadius: Hh / 2, background: k.bg, alignItems: 'center', padding: '0 34px', gap: 22, color: k.ink },
      h({ width: 150, height: 150, borderRadius: 75, background: k.acc, color: k.onAcc, alignItems: 'center', justifyContent: 'center', fontFamily: B, fontSize: fit(brand, B, 116, 15, 2), textAlign: 'center', letterSpacing: 2, padding: 12 }, brand),
      h({ flexDirection: 'column', flex: 1 },
        h({ fontFamily: H, fontSize: fit(name(380, 60), H, 380, 60), lineHeight: 1.05 }, name(380, 60)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 380, 15), marginTop: 6, color: k.acc }, c.info)));
  } },
  { id: 'hand', name: 'Viền vẽ tay', w: 55, h: 55, cut: { kind: 'circle' }, edge: BG, render: ({ c, k, H, B, caps, fit, name }) => {
    const S = 55 * PX;
    const ring = roughSvg(S, S, [gen.circle(S / 2, S / 2, S - 40, { roughness: 1.8, bowing: 2, seed: 7 }), gen.circle(S / 2, S / 2, S - 60, { roughness: 1.2, seed: 11 })], k.acc);
    const under = roughSvg(220, 24, [gen.curve([[6, 14], [70, 6], [150, 18], [214, 8]], { roughness: 1.5, seed: 3 })], k.acc);
    return h({ width: S, height: S, borderRadius: S / 2, background: k.bg, alignItems: 'center', justifyContent: 'center', color: k.ink, position: 'relative' },
      img(ring, S, S, { position: 'absolute', top: 0, left: 0 }),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center' },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 260, 16, 4), letterSpacing: 4 }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(300, 58), H, 300, 58), lineHeight: 1.1, marginTop: 8 }, name(300, 58)),
        img(under, 220, 24),
        h({ fontFamily: B, fontSize: fit(c.info, B, 290, 14), marginTop: 8, color: k.acc }, c.info)));
  } },
  { id: 'stamp', name: 'Tem bưu chính', w: 50, h: 60, cut: { kind: 'rect', r: 1 }, edge: ACC, render: ({ c, k, H, B, caps, fit, name }) => {
    const W = 50 * PX, Hh = 60 * PX;
    const nm = caps ? up(c.name) : c.name;
    return h({ width: W, height: Hh, borderRadius: 8, background: k.acc, padding: 16 },
      h({ flex: 1, background: k.bg, padding: 10 },
        h({ flex: 1, border: `2px dashed ${k.acc}`, flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '22px 14px', color: k.ink },
          h({ fontFamily: B, fontSize: fit(up(c.tag), B, 250, 14, 4), letterSpacing: 4, color: k.acc }, up(c.tag)),
          h({ fontFamily: H, fontSize: fit(words(nm), H, 270, 62), lineHeight: 1.05, textAlign: 'center' }, words(nm)),
          h({ flexDirection: 'column', alignItems: 'center' },
            h({ fontFamily: B, fontSize: fit(up(c.brand), B, 260, 17, 3), letterSpacing: 3 }, up(c.brand)),
            h({ fontFamily: B, fontSize: fit(c.info, B, 270, 13), marginTop: 6, opacity: 0.8 }, c.info)))));
  } },
  { id: 'ticket', name: 'Vé xé', w: 80, h: 40, cut: { kind: 'rect', r: 2 }, edge: (k) => [[k.bg, 0.78], [k.acc, 1]], edgeDir: 'x', render: ({ c, k, H, B, caps, fit, name }) => {
    const W = 80 * PX, Hh = 40 * PX, stub = Math.round(W * 0.22);
    const tag = up(c.tag);
    return h({ width: W, height: Hh, borderRadius: 16, backgroundImage: `linear-gradient(to right, ${k.bg} ${W - stub}px, ${k.acc} ${W - stub}px)` },
      h({ width: W - stub, flexDirection: 'column', justifyContent: 'center', padding: '0 34px', color: k.ink, borderRight: `3px dashed ${k.acc}` },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 400, 16, 5), letterSpacing: 5, color: k.acc }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(420, 70), H, 420, 70), lineHeight: 1.05, margin: '10px 0' }, name(420, 70)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 420, 16) }, c.info)),
      h({ width: stub, position: 'relative' },
        h({ position: 'absolute', width: Hh - 40, height: stub, left: (stub - (Hh - 40)) / 2, top: (Hh - stub) / 2, transform: 'rotate(-90deg)', alignItems: 'center', justifyContent: 'center', color: k.onAcc, fontFamily: B, fontSize: fit(tag, B, Hh - 60, 22, 5), letterSpacing: 5 }, tag)));
  } },
  { id: 'oval', name: 'Oval ruy băng', w: 70, h: 45, cut: { kind: 'ellipse' }, edge: BG, render: ({ c, k, H, B, caps, fit, name }) => {
    const W = 70 * PX, Hh = 45 * PX;
    const nm = caps ? up(c.name) : c.name;
    const ring = `<ellipse cx="35" cy="22.5" rx="32.6" ry="20.1" fill="none" stroke="${k.acc}" stroke-width="0.5"/><ellipse cx="35" cy="22.5" rx="31.6" ry="19.1" fill="none" stroke="${k.acc}" stroke-width="0.2"/>`;
    return h({ width: W, height: Hh, position: 'relative', alignItems: 'center', justifyContent: 'center', color: k.ink },
      shapeBg({ kind: 'ellipse' }, 70, 45, k.bg, ring),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center', width: W },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 300, 17, 5), letterSpacing: 5, color: k.acc, marginBottom: 12 }, up(c.brand)),
        h({ width: Math.round(W * 0.84), height: 104, background: k.acc, color: k.onAcc, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
          h({ fontFamily: H, fontSize: fit(name(W * 0.84 - 60, 62), H, W * 0.84 - 60, 62), lineHeight: 1 }, name(W * 0.84 - 60, 62))),
        h({ fontFamily: B, fontSize: fit(c.info, B, 320, 15), marginTop: 14 }, c.info)));
  } },
  { id: 'seal', name: 'Con dấu răng cưa', w: 50, h: 50, cut: { kind: 'burst', n: 20, inner: 0.9 }, edge: BG, render: ({ c, k, H, B, caps, fit, name }) => {
    const S = 50 * PX;
    const nm = caps ? up(c.name) : c.name;
    const rings = `<circle cx="25" cy="25" r="19.5" fill="none" stroke="${k.acc}" stroke-width="0.7"/><circle cx="25" cy="25" r="18.3" fill="none" stroke="${k.acc}" stroke-width="0.2"/>`;
    return h({ width: S, height: S, position: 'relative', alignItems: 'center', justifyContent: 'center', color: k.ink },
      shapeBg({ kind: 'burst', n: 20, inner: 0.9 }, 50, 50, k.bg, rings),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center' },
        h({ fontFamily: B, fontSize: fit(up(c.tag), B, 200, 14, 4), letterSpacing: 4, color: k.acc }, up(c.tag)),
        h({ fontFamily: H, fontSize: fit(words(nm), H, 230, 54), lineHeight: 1.05, textAlign: 'center', margin: '10px 0' }, words(nm)),
        h({ alignItems: 'center', gap: 8 }, h({ width: 18, height: 2, background: k.acc }), h({ fontFamily: B, fontSize: fit(up(c.brand), B, 170, 14, 3), letterSpacing: 3 }, up(c.brand)), h({ width: 18, height: 2, background: k.acc }))));
  } },
  { id: 'monogram', name: 'Chữ lồng', w: 45, h: 60, cut: { kind: 'rect', r: 3 }, edge: BG, render: ({ c, k, H, B, caps, fit, name }) => {
    const W = 45 * PX, Hh = 60 * PX;
    const nm = caps ? up(c.name) : c.name, ini = up([...c.brand.trim()][0] || 'M');
    return h({ width: W, height: Hh, borderRadius: 24, background: k.bg, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', color: k.ink },
      h({ width: 130, height: 130, borderRadius: 65, background: k.acc, color: k.onAcc, alignItems: 'center', justifyContent: 'center', fontFamily: H, fontSize: 84, lineHeight: 1 }, ini),
      h({ fontFamily: B, fontSize: fit(up(c.brand), B, 300, 17, 5), letterSpacing: 5, marginTop: 22 }, up(c.brand)),
      h({ width: 50, height: 2, background: k.acc, margin: '16px 0' }),
      h({ fontFamily: H, fontSize: fit(words(nm), H, 300, 52), lineHeight: 1.05, textAlign: 'center' }, words(nm)),
      h({ fontFamily: B, fontSize: fit(c.info, B, 300, 14), marginTop: 14, opacity: 0.8 }, c.info));
  } },
  { id: 'sideband', name: 'Dải dọc (nhãn chai)', w: 40, h: 70, cut: { kind: 'rect', r: 2.5 }, edge: (k) => [[k.acc, 0.25], [k.bg, 1]], edgeDir: 'x', render: ({ c, k, H, B, caps, fit, name }) => {
    const W = 40 * PX, Hh = 70 * PX, band = 80;
    const nm = caps ? up(c.name) : c.name, brand = up(c.brand);
    return h({ width: W, height: Hh, borderRadius: 20, backgroundImage: `linear-gradient(to right, ${k.acc} ${band}px, ${k.bg} ${band}px)` },
      h({ width: band, position: 'relative' },
        h({ position: 'absolute', width: Hh - 60, height: band, left: (band - (Hh - 60)) / 2, top: (Hh - band) / 2, transform: 'rotate(-90deg)', alignItems: 'center', justifyContent: 'center', color: k.onAcc, fontFamily: B, fontSize: fit(brand, B, Hh - 100, 24, 8), letterSpacing: 8 }, brand)),
      h({ flex: 1, flexDirection: 'column', justifyContent: 'space-between', padding: '40px 22px', color: k.ink },
        h({ fontFamily: B, fontSize: fit(up(c.tag), B, 190, 13, 3), letterSpacing: 3, color: k.acc }, up(c.tag)),
        h({ fontFamily: H, fontSize: fit(words(nm), H, 190, 58), lineHeight: 1.05 }, words(nm)),
        h({ flexDirection: 'column' }, h({ width: 34, height: 3, background: k.acc, marginBottom: 12 }), h({ fontFamily: B, fontSize: fit(c.info, B, 190, 14), lineHeight: 1.4 }, c.info))));
  } },
  { id: 'shield', name: 'Khiên huy hiệu', w: 45, h: 55, cut: { kind: 'shield', r: 3 }, edge: BG, render: ({ c, k, H, B, fit, name }) => {
    const W = 45 * PX, Hh = 55 * PX;
    const inner = `<path d="${cutPath({ kind: 'shield', r: 2 }, 39, 49, 3, 3)}" fill="none" stroke="${k.acc}" stroke-width="0.6"/><path d="${cutPath({ kind: 'shield', r: 1.6 }, 37, 47, 4, 4)}" fill="none" stroke="${k.acc}" stroke-width="0.2"/>`;
    return h({ width: W, height: Hh, position: 'relative', flexDirection: 'column', alignItems: 'center', paddingTop: 70, color: k.ink },
      shapeBg({ kind: 'shield', r: 3 }, 45, 55, k.bg, inner),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center' },
        h({ fontFamily: B, fontSize: fit(up(c.tag), B, 230, 14, 4), letterSpacing: 4, color: k.acc }, up(c.tag)),
        h({ fontFamily: H, fontSize: fit(name(270, 60), H, 270, 60), lineHeight: 1.05, textAlign: 'center', margin: '16px 0 14px' }, name(270, 60)),
        h({ alignItems: 'center', gap: 8 }, h({ width: 8, height: 8, background: k.acc, transform: 'rotate(45deg)' }), h({ fontFamily: B, fontSize: fit(up(c.brand), B, 220, 16, 4), letterSpacing: 4 }, up(c.brand)), h({ width: 8, height: 8, background: k.acc, transform: 'rotate(45deg)' })),
        h({ fontFamily: B, fontSize: fit(c.info, B, 210, 13), marginTop: 10, opacity: 0.8 }, c.info)));
  } },
  { id: 'hex', name: 'Lục giác', w: 45, h: 52, cut: { kind: 'hex', r: 3 }, edge: ACC, render: ({ c, k, H, B, fit, name }) => {
    const W = 45 * PX, Hh = 52 * PX;
    const inner = `<path d="${cutPath({ kind: 'hex', r: 2.4 }, 39, 46, 3, 3)}" fill="${k.bg}"/><path d="${cutPath({ kind: 'hex', r: 2 }, 36, 42.5, 4.5, 4.75)}" fill="none" stroke="${k.acc}" stroke-width="0.25"/>`;
    return h({ width: W, height: Hh, position: 'relative', alignItems: 'center', justifyContent: 'center', color: k.ink },
      shapeBg({ kind: 'hex', r: 3 }, 45, 52, k.acc, inner),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center' },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 220, 16, 4), letterSpacing: 4, color: k.acc }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(250, 58), H, 250, 58), lineHeight: 1.05, textAlign: 'center', margin: '14px 0' }, name(250, 58)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 230, 14), opacity: 0.85 }, c.info)));
  } },
  { id: 'infogrid', name: 'Nhãn thông tin', w: 70, h: 50, cut: { kind: 'rect', r: 2 }, edge: BG, render: ({ c, k, H, B, fit, name }) => {
    const W = 70 * PX, Hh = 50 * PX;
    const cell = (label: string, val: string, last = false) => h({ flex: 1, flexDirection: 'column', padding: '12px 18px', borderRight: last ? 'none' : `2px solid ${k.ink}` },
      h({ fontFamily: B, fontSize: 12, letterSpacing: 3, color: k.acc }, label),
      h({ fontFamily: B, fontSize: fit(val, B, 220, 17), marginTop: 6 }, val));
    return h({ width: W, height: Hh, borderRadius: 16, background: k.bg, padding: 18, color: k.ink },
      h({ flex: 1, flexDirection: 'column', border: `3px solid ${k.ink}`, borderRadius: 6 },
        h({ height: 46, background: k.ink, color: k.bg, alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', fontFamily: B, fontSize: Math.min(fit(up(c.brand), B, 230, 16, 4), fit(up(c.tag), B, 200, 16, 4)), letterSpacing: 4 }, h({}, up(c.brand)), h({ color: k.acc }, up(c.tag))),
        h({ flex: 1, alignItems: 'center', padding: '0 18px' }, h({ fontFamily: H, fontSize: fit(name(470, 66), H, 470, 66), lineHeight: 1.05 }, name(470, 66))),
        h({ borderTop: `2px solid ${k.ink}`, height: 84 }, cell('THÔNG TIN', c.info), cell('THƯƠNG HIỆU', c.brand, true))));
  } },
  { id: 'deco', name: 'Art deco góc', w: 60, h: 45, cut: { kind: 'rect', r: 1.5 }, edge: BG, render: ({ c, k, H, B, fit, name }) => {
    const W = 60 * PX, Hh = 45 * PX, L = 46, T = 4, m = 22;
    const corner = (pos: Record<string, number>, bt: string, bs: string) => h({ position: 'absolute', width: L, height: L, ...pos, [bt]: `${T}px solid ${k.acc}`, [bs]: `${T}px solid ${k.acc}` });
    return h({ width: W, height: Hh, borderRadius: 12, background: k.bg, position: 'relative', alignItems: 'center', justifyContent: 'center', color: k.ink },
      corner({ top: m, left: m }, 'borderTop', 'borderLeft'), corner({ top: m, right: m }, 'borderTop', 'borderRight'),
      corner({ bottom: m, left: m }, 'borderBottom', 'borderLeft'), corner({ bottom: m, right: m }, 'borderBottom', 'borderRight'),
      h({ position: 'absolute', top: m + 12, left: m + 12, right: m + 12, bottom: m + 12, border: `1px solid ${k.acc}` }),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center' },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 320, 16, 7), letterSpacing: 7, color: k.acc }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(340, 62), H, 340, 62), lineHeight: 1.05, textAlign: 'center', margin: '12px 0' }, name(340, 62)),
        h({ alignItems: 'center', gap: 10 }, h({ width: 36, height: 1.5, background: k.acc }), h({ width: 9, height: 9, background: k.acc, transform: 'rotate(45deg)' }), h({ width: 36, height: 1.5, background: k.acc })),
        h({ fontFamily: B, fontSize: fit(c.info, B, 320, 14), marginTop: 12 }, c.info)));
  } },
  { id: 'flower', name: 'Hoa răng tròn', w: 50, h: 50, cut: { kind: 'scallop', n: 12 }, edge: ACC, render: ({ c, k, H, B, fit, name }) => {
    const S = 50 * PX;
    const inner = `<circle cx="25" cy="25" r="19" fill="${k.bg}"/><circle cx="25" cy="25" r="17.6" fill="none" stroke="${k.acc}" stroke-width="0.25" stroke-dasharray="0.6 0.6"/>`;
    return h({ width: S, height: S, position: 'relative', alignItems: 'center', justifyContent: 'center', color: k.ink },
      shapeBg({ kind: 'scallop', n: 12 }, 50, 50, k.acc, inner),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center' },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 200, 15, 4), letterSpacing: 4, color: k.acc }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(240, 54), H, 240, 54), lineHeight: 1.05, textAlign: 'center', margin: '12px 0' }, name(240, 54)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 220, 13), opacity: 0.85 }, c.info)));
  } },
  { id: 'tab', name: 'Tab hồ sơ', w: 70, h: 45, cut: { kind: 'tab', tw: 0.45, th: 0.17, r: 2 }, edge: ACC, render: ({ c, k, H, B, fit, name }) => {
    const W = 70 * PX, Hh = 45 * PX, th = Math.round(Hh * 0.17), tw = Math.round(W * 0.45), f = 12;
    return h({ width: W, height: Hh, position: 'relative', flexDirection: 'column', color: k.ink },
      shapeBg({ kind: 'tab', tw: 0.45, th: 0.17, r: 2 }, 70, 45, k.acc),
      h({ position: 'relative', height: th, width: tw, alignItems: 'center', paddingLeft: 26, color: k.onAcc, fontFamily: B, fontSize: fit(up(c.brand), B, tw - 50, 17, 4), letterSpacing: 4 }, up(c.brand)),
      h({ position: 'relative', flex: 1, margin: `${f}px`, marginTop: f / 2, borderRadius: 10, background: k.bg, flexDirection: 'column', justifyContent: 'center', padding: '0 30px' },
        h({ fontFamily: H, fontSize: fit(name(460, 68), H, 460, 68), lineHeight: 1.05 }, name(460, 68)),
        h({ alignItems: 'center', gap: 12, marginTop: 14 }, h({ fontFamily: B, fontSize: fit(c.info, B, 260, 15) }, c.info), h({ width: 6, height: 6, borderRadius: 3, background: k.acc }), h({ fontFamily: B, fontSize: fit(up(c.tag), B, 150, 13, 3), letterSpacing: 3, color: k.acc }, up(c.tag)))));
  } },
  { id: 'ringtext', name: 'Con dấu chữ vòng', w: 50, h: 50, cut: { kind: 'circle' }, edge: ACC, render: ({ c, k, H, B, fit, name, ring }) => {
    const S = 50 * PX;
    const top = up(c.brand), bot = up(c.tag);
    const sz = Math.min(26, Math.floor((Math.PI * 150) / Math.max(8, [...top].length) / 0.95));
    return h({ width: S, height: S, borderRadius: S / 2, background: k.acc, alignItems: 'center', justifyContent: 'center', position: 'relative' },
      img(ring(top, B, sz, 158, S, 'top', k.onAcc, 4), S, S, { position: 'absolute', top: 0, left: 0 }),
      img(ring(bot, B, Math.min(sz, 20), 158, S, 'bottom', k.onAcc, 4), S, S, { position: 'absolute', top: 0, left: 0 }),
      h({ position: 'absolute', top: 44, left: 44, width: S - 88, height: S - 88, borderRadius: (S - 88) / 2, background: k.bg }),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center', color: k.ink },
        h({ alignItems: 'center', gap: 6, marginBottom: 6 }, h({ width: 7, height: 7, background: k.acc, transform: 'rotate(45deg)' }), h({ width: 7, height: 7, background: k.acc, transform: 'rotate(45deg)' }), h({ width: 7, height: 7, background: k.acc, transform: 'rotate(45deg)' })),
        h({ fontFamily: H, fontSize: fit(name(190, 50), H, 190, 50), lineHeight: 1.05, textAlign: 'center' }, name(190, 50)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 180, 12), marginTop: 8, opacity: 0.85 }, c.info)));
  } },
  { id: 'kraft', name: 'Giấy kraft', w: 60, h: 45, cut: { kind: 'rect', r: 2.5 }, edge: () => [['#C9A57A', 1]], render: ({ c, k, H, B, fit, name }) => {
    const W = 60 * PX, Hh = 45 * PX, ink = '#3B2A1A';
    return h({ width: W, height: Hh, borderRadius: 20, background: '#C9A57A', alignItems: 'center', justifyContent: 'center', color: ink, position: 'relative' },
      h({ position: 'absolute', top: 16, left: 16, right: 16, bottom: 16, border: `2px dashed ${ink}`, borderRadius: 12, opacity: 0.55 }),
      h({ position: 'relative', flexDirection: 'column', alignItems: 'center' },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 360, 17, 6), letterSpacing: 6 }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(400, 64), H, 400, 64), lineHeight: 1.05, textAlign: 'center', margin: '10px 0', color: k.dark ? ink : k.acc }, name(400, 64)),
        h({ alignItems: 'center', gap: 10 }, h({ width: 30, height: 2, background: ink }), h({ fontFamily: B, fontSize: fit(c.info, B, 300, 14) }, c.info), h({ width: 30, height: 2, background: ink }))));
  } },
  { id: 'stripes', name: 'Sọc kẹo', w: 55, h: 55, cut: { kind: 'rect', r: 3 }, edge: ACC, render: ({ c, k, H, B, fit, name }) => {
    const S = 55 * PX;
    return h({ width: S, height: S, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundImage: `repeating-linear-gradient(90deg, ${k.acc} 0px, ${k.acc} 22px, ${k.bg} 22px, ${k.bg} 44px)` },
      h({ width: S - 80, height: S - 120, borderRadius: 18, background: k.bg, border: `4px solid ${k.acc}`, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: k.ink, padding: '0 18px' },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 260, 15, 4), letterSpacing: 4, color: k.acc }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(270, 56), H, 270, 56), lineHeight: 1.05, textAlign: 'center', margin: '10px 0' }, name(270, 56)),
        h({ fontFamily: B, fontSize: fit(c.info, B, 260, 13), opacity: 0.85 }, c.info)));
  } },
  { id: 'wave', name: 'Sóng hai tầng', w: 50, h: 60, cut: { kind: 'rect', r: 3 }, edge: (k) => [[k.acc, 0.5], [k.bg, 1]], render: ({ c, k, H, B, fit, name }) => {
    const W = 50 * PX, Hh = 60 * PX, mid = Hh / 2;
    const wave = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="40"><path d="M0 0 H${W} V14 ${Array.from({ length: 5 }, (_, i) => `Q${W - (i + 0.5) * W / 5} ${i % 2 ? 4 : 30} ${W - (i + 1) * W / 5} 14`).join(' ')} Z" fill="${k.acc}"/></svg>`)}`;
    return h({ width: W, height: Hh, borderRadius: 24, flexDirection: 'column', backgroundImage: `linear-gradient(to bottom, ${k.acc} ${mid}px, ${k.bg} ${mid}px)`, position: 'relative' },
      h({ height: mid, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: k.onAcc, padding: '20px 26px 0' },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 300, 16, 5), letterSpacing: 5 }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(320, 64), H, 320, 64), lineHeight: 1.05, textAlign: 'center', marginTop: 10 }, name(320, 64))),
      img(wave, W, 40, { position: 'absolute', top: mid - 14, left: 0 }),
      h({ flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: k.ink, paddingTop: 20 },
        h({ fontFamily: B, fontSize: fit(c.info, B, 300, 16) }, c.info),
        h({ fontFamily: B, fontSize: fit(up(c.tag), B, 260, 13, 4), letterSpacing: 4, color: k.acc, marginTop: 10 }, up(c.tag))));
  } },
  { id: 'watermark', name: 'Chữ cái nền', w: 60, h: 45, cut: { kind: 'rect', r: 2.5 }, edge: BG, render: ({ c, k, H, B, fit, name }) => {
    const W = 60 * PX, Hh = 45 * PX, ini = up([...c.brand.trim()][0] || 'M');
    return h({ width: W, height: Hh, borderRadius: 20, background: k.bg, position: 'relative', alignItems: 'center', padding: '0 34px', color: k.ink, overflow: 'hidden' },
      h({ position: 'absolute', right: 34, top: 40, fontFamily: H, fontSize: 230, lineHeight: 1, color: k.acc, opacity: 0.16 }, ini),
      h({ position: 'relative', flexDirection: 'column' },
        h({ fontFamily: B, fontSize: fit(up(c.brand), B, 300, 15, 5), letterSpacing: 5, color: k.acc }, up(c.brand)),
        h({ fontFamily: H, fontSize: fit(name(380, 66), H, 380, 66), lineHeight: 1.02, margin: '10px 0' }, name(380, 66)),
        h({ alignItems: 'center', gap: 10 }, h({ width: 36, height: 3, background: k.acc }), h({ fontFamily: B, fontSize: fit(c.info, B, 300, 14) }, c.info))));
  } },
  { id: 'fold', name: 'Góc gập', w: 60, h: 40, cut: { kind: 'rect', r: 1.5 }, edge: BG, render: ({ c, k, H, B, fit, name }) => {
    const W = 60 * PX, Hh = 40 * PX, f = 70;
    const tri = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${f}" height="${f}"><path d="M0 0 H${f} V${f} Z" fill="${k.acc}"/><path d="M0 0 L${f} ${f} H0 Z" fill="${k.bg}" opacity="0.0"/></svg>`)}`;
    return h({ width: W, height: Hh, borderRadius: 12, background: k.bg, position: 'relative', flexDirection: 'column', justifyContent: 'center', padding: '0 36px', color: k.ink, border: `3px solid ${k.acc}` },
      img(tri, f, f, { position: 'absolute', top: -3, right: -3 }),
      h({ position: 'relative', fontFamily: B, fontSize: fit(up(c.tag), B, 300, 14, 4), letterSpacing: 4, color: k.acc }, up(c.tag)),
      h({ position: 'relative', fontFamily: H, fontSize: fit(name(400, 66), H, 400, 66), lineHeight: 1.02, margin: '8px 0 12px' }, name(400, 66)),
      h({ position: 'relative', justifyContent: 'space-between', fontFamily: B, fontSize: Math.min(fit(c.info, B, 220, 14), fit(up(c.brand), B, 170, 14, 3)) }, h({}, c.info), h({ letterSpacing: 3, color: k.acc }, up(c.brand))));
  } },
  // ── phong cách mới: thư pháp / retro 70s / dễ thương / đường phố ──
  { id: 'brush', name: 'Thư pháp ấn đỏ', w: 50, h: 60, cut: { kind: 'rect', r: 2.5 }, edge: BG, render: ({ c, k, B, fit, name }) => {
    const W = 50 * PX, Hh = 60 * PX, S = 300, r = 120;
    const arc = (rr: number, a0: number, a1: number) => { const p = (a: number) => `${(S / 2 + rr * Math.cos(a)).toFixed(1)} ${(S / 2 + rr * Math.sin(a)).toFixed(1)}`; return `M${p(a0)} A${rr} ${rr} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`; };
    const a = -1.05;
    const enso = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><g fill="none" stroke="${k.ink}" stroke-linecap="round"><path d="${arc(r, a, a + 5.3)}" stroke-width="16" opacity="0.9"/><path d="${arc(r + 6, a + 0.15, a + 4.4)}" stroke-width="6" opacity="0.5"/><path d="${arc(r - 6, a + 0.4, a + 5.55)}" stroke-width="3" opacity="0.6"/></g><g fill="${k.ink}"><circle cx="232" cy="52" r="4"/><circle cx="246" cy="40" r="2.5"/><circle cx="222" cy="36" r="2"/></g></svg>`)}`;
    const ini = up(c.brand).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => [...w][0]);
    const nm = name(200, 66);
    return h({ width: W, height: Hh, borderRadius: 20, background: k.bg, flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '24px 18px 26px', color: k.ink },
      h({ fontFamily: B, fontSize: fit(up(c.brand), B, 300, 15, 5), letterSpacing: 5, opacity: 0.85 }, up(c.brand)),
      h({ width: S, height: S, alignItems: 'center', justifyContent: 'center', position: 'relative' },
        img(enso, S, S, { position: 'absolute', top: 0, left: 0 }),
        h({ fontFamily: 'Brush', fontSize: fit(nm, 'Brush', 200, 66), lineHeight: 1.1, textAlign: 'center' }, nm),
        h({ position: 'absolute', right: 22, bottom: 18, width: 46, height: 46, borderRadius: 5, background: k.acc, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'BeVN', fontSize: 16, lineHeight: 1, color: k.onAcc },
          ...(ini.length ? ini : ['•']).map((x) => h({}, x)))),
      h({ fontFamily: B, fontSize: fit(c.info, B, 300, 14), opacity: 0.85 }, c.info));
  } },
  { id: 'retro70', name: 'Retro sọc 70s', w: 60, h: 45, cut: { kind: 'rect', r: 3 }, edge: (k) => [[k.bg, 0.64], [k.acc, 0.72], [k.bg, 0.76], [k.ink, 0.84], [k.bg, 0.88], [k.acc, 1]], render: ({ c, k, H, B, fit, name }) => {
    const W = 60 * PX, Hh = 45 * PX;
    const band = (top: number, bot: number, col: string) => h({ position: 'absolute', left: 0, right: 0, top: Hh * top, height: Hh * (bot - top), background: col });
    return h({ width: W, height: Hh, borderRadius: 24, background: k.bg, position: 'relative', flexDirection: 'column', alignItems: 'center', paddingTop: 30, color: k.ink },
      band(0.64, 0.72, k.acc), band(0.76, 0.84, k.ink), band(0.88, 1, k.acc),
      h({ position: 'relative', alignItems: 'center', gap: 10 }, h({ width: 22, height: 3, background: k.acc }), h({ fontFamily: B, fontSize: fit(up(c.tag), B, 260, 14, 4), letterSpacing: 4, color: k.acc }, up(c.tag)), h({ width: 22, height: 3, background: k.acc })),
      h({ position: 'relative', fontFamily: H, fontSize: fit(name(420, 62), H, 420, 62), lineHeight: 1.0, textAlign: 'center', margin: '8px 0 6px' }, name(420, 62)),
      h({ position: 'relative', fontFamily: B, fontSize: Math.min(fit(`${up(c.brand)} · ${c.info}`, B, 400, 14, 1), 14), letterSpacing: 1, opacity: 0.85 }, `${up(c.brand)} · ${c.info}`));
  } },
  { id: 'kawaii', name: 'Mặt cười dễ thương', w: 55, h: 45, cut: { kind: 'rect', r: 8 }, edge: BG, render: ({ c, k, H, B, fit, name }) => {
    const W = 55 * PX, Hh = 45 * PX, F = 96;
    const face = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${F}" height="${F}"><circle cx="48" cy="48" r="46" fill="${k.acc}"/><ellipse cx="32" cy="26" rx="10" ry="6" fill="#fff" opacity="0.35" transform="rotate(-30 32 26)"/><g fill="none" stroke="${k.onAcc}" stroke-width="4.5" stroke-linecap="round"><path d="M26 46 q7 -9 14 0"/><path d="M56 46 q7 -9 14 0"/><path d="M40 58 q8 9 16 0"/></g><ellipse cx="22" cy="58" rx="8" ry="5" fill="#FF5C7A" opacity="0.55"/><ellipse cx="74" cy="58" rx="8" ry="5" fill="#FF5C7A" opacity="0.55"/></svg>`)}`;
    const heart = (x: number, y: number, s: number, col: string) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9 C-12 1 -9 -9 0 -3.5 C9 -9 12 1 0 9 Z" fill="${col}"/>`;
    const deco = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}">${heart(48, 46, 1.3, k.acc)}${heart(W - 52, 60, 1, k.acc)}${heart(W - 44, Hh - 44, 1.4, k.acc)}${heart(40, Hh - 52, 0.9, k.acc)}<g fill="${k.acc}" opacity="0.5"><circle cx="90" cy="30" r="4"/><circle cx="${W - 92}" cy="28" r="3"/><circle cx="70" cy="${Hh - 30}" r="3"/></g></svg>`)}`;
    return h({ width: W, height: Hh, borderRadius: 64, background: k.bg, position: 'relative', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: k.ink },
      img(deco, W, Hh, { position: 'absolute', top: 0, left: 0 }),
      img(face, F, F, { position: 'relative' }),
      h({ position: 'relative', fontFamily: H, fontSize: fit(name(340, 54), H, 340, 54), lineHeight: 1.05, textAlign: 'center', marginTop: 8 }, name(340, 54)),
      h({ position: 'relative', fontFamily: B, fontSize: fit(`${c.brand} · ${c.info}`, B, 320, 14), marginTop: 6, color: k.acc }, `${c.brand} · ${c.info}`));
  } },
  { id: 'street', name: 'Đường phố', w: 60, h: 40, cut: { kind: 'rect', r: 1 }, edge: (k) => [[k.acc, 0.1], [k.ink, 1]], render: ({ c, k, H, B, fit, name }) => {
    const W = 60 * PX, Hh = 40 * PX;
    const nm = up(name(420, 70));
    return h({ width: W, height: Hh, borderRadius: 8, background: k.ink, flexDirection: 'column', color: k.bg, overflow: 'hidden' },
      h({ height: Hh * 0.1, backgroundImage: `repeating-linear-gradient(45deg, ${k.acc} 0px, ${k.acc} 14px, ${k.ink} 14px, ${k.ink} 28px)` }),
      h({ flex: 1, flexDirection: 'column', justifyContent: 'center', padding: '0 30px' },
        h({ justifyContent: 'space-between', alignItems: 'center', fontFamily: B, fontSize: Math.min(fit(up(c.brand), B, 220, 14, 3), fit(up(c.tag), B, 160, 14, 3)), letterSpacing: 3 },
          h({ color: k.acc }, `${up(c.brand)} ®`), h({ border: `2px solid ${k.bg}`, padding: '2px 8px' }, up(c.tag))),
        h({ fontFamily: H, fontSize: fit(nm, H, 410, 70), lineHeight: 1.0, margin: '10px 0', textShadow: `5px 5px 0 ${k.acc}` }, nm),
        h({ justifyContent: 'space-between', alignItems: 'center' },
          h({ fontFamily: B, fontSize: fit(c.info, B, 260, 14), opacity: 0.85 }, c.info),
          h({ width: 92, height: 26, backgroundImage: `repeating-linear-gradient(90deg, ${k.bg} 0px, ${k.bg} 3px, ${k.ink} 3px, ${k.ink} 5px, ${k.bg} 5px, ${k.bg} 6px, ${k.ink} 6px, ${k.ink} 10px)` }))));
  } },
];
export const LABEL_ICONS = ['sparkles', 'red_heart', 'hot_beverage', 'birthday_cake', 'bubble_tea', 'crown', 'lotion_bottle', 'gem_stone', 'potted_plant', 'wrapped_gift', 'glowing_star', 'lipstick', 'pizza'];

const iconCache: Record<string, Promise<string | null>> = {};
function iconData(id: string) {
  return (iconCache[id] ||= fetch(`/illustrations/fluent3d/${id}.png`).then(async (r) => {
    if (!r.ok) return null;
    const b = await r.blob();
    return await new Promise<string>((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result as string); fr.readAsDataURL(b); });
  }).catch(() => null));
}

// ── Render ───────────────────────────────────────────
export interface LabelSpec { layout: string; palette: Palette; fonts: string; icon: string; content: LabelContent; sizeMm: number }
export interface LabelOut { svg: string; w: number; h: number; trimW: number; trimH: number; layout: LabelLayout }

/** artwork ở khổ gốc (px Satori) — dùng cho xem trước/lưới mẫu */
export async function renderLabel(spec: LabelSpec): Promise<LabelOut> {
  const [{ default: satori }, fonts] = await Promise.all([import('satori'), loadFonts()]);
  const L = LABEL_LAYOUTS.find((l) => l.id === spec.layout) || LABEL_LAYOUTS[0];
  const fp = FONT_PAIRS.find((f) => f.id === spec.fonts) || FONT_PAIRS[0];
  const fit: Ctx['fit'] = (text, font, width, max, ls = 0) => {
    const f = fonts.ot[font];
    const lines = text.split('\n');
    const best = Math.min(...lines.map((l) => (width - ls * Math.max(0, [...l].length - 1)) / f.getAdvanceWidth(l || ' ', 1)));
    // chữ viết tay thân thấp, nét mảnh → cho phép to hơn ~30% mới đọc được bằng chữ thường
    const cap = SCRIPT_FONTS.has(font) ? max * 1.3 : max;
    return Math.max(7, Math.min(cap, Math.floor(best * 0.97)));
  };
  const icon = L.icon ? await iconData(spec.icon) : null;
  const nameFn: Ctx['name'] = (width, max) => {
    const t = fp.caps ? up(spec.content.name) : spec.content.name;
    if (t.includes('\n') || !t.includes(' ')) return t;
    const two = balance2(t);
    return fit(two, fp.head, width, max) >= fit(t, fp.head, width, max) * 1.3 ? two : t;
  };
  const ring: Ctx['ring'] = (text, font, size, r, S, pos, color, ls = 0) => {
    const f = fonts.ot[font], chars = [...text];
    const adv = chars.map((ch) => f.getAdvanceWidth(ch, size) + ls);
    const total = adv.reduce((a, b) => a + b, 0) - ls;
    const R = pos === 'top' ? r : r + size * 0.72; // vòng dưới: chân chữ hướng ra ngoài
    let acc = 0, g = '';
    chars.forEach((ch, i) => {
      const mid = acc + adv[i] / 2 - total / 2; acc += adv[i];
      const th = pos === 'top' ? -Math.PI / 2 + mid / R : Math.PI / 2 - mid / R;
      const x = S / 2 + Math.cos(th) * R, y = S / 2 + Math.sin(th) * R;
      const rot = (th * 180) / Math.PI + (pos === 'top' ? 90 : -90);
      const w = f.getAdvanceWidth(ch, size);
      g += `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(rot)})"><path d="${f.getPath(ch, -w / 2, 0, size).toPathData(2)}" fill="${color}"/></g>`;
    });
    return `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${g}</svg>`)}`;
  };
  const tree = L.render({ c: spec.content, k: spec.palette, H: fp.head, B: fp.body, caps: !!fp.caps, icon, fit, name: nameFn, ring });
  const w = L.w * PX, hh = L.h * PX;
  const svg = await satori(tree as never, { width: w, height: hh, fonts: fonts.satori });
  const s = spec.sizeMm / Math.max(L.w, L.h);
  return { svg, w, h: hh, trimW: Math.round(L.w * s * 10) / 10, trimH: Math.round(L.h * s * 10) / 10, layout: L };
}

/** File in: SVG đúng mm, lớp In (bleed 2mm) + lớp CutContour (spot Magenta) — cùng chuẩn file cắt sticker */
export function labelPrintSvg(out: LabelOut, palette: Palette): string {
  const { trimW: W, trimH: H, layout: L } = out, b = BLEED_MM;
  const TW = W + b * 2, TH = H + b * 2;
  const art = out.svg.replace(/^<svg width="[\d.]+" height="[\d.]+"/, `<svg x="${b}" y="${b}" width="${n2(W)}" height="${n2(H)}" preserveAspectRatio="none"`);
  // bleed: hình cắt nở thêm b mm, tô đúng màu mép của bố cục (dải màu → gradient cứng theo chiều dọc)
  const stops: string[] = [];
  let prev = 0;
  for (const [col, until] of L.edge(palette)) {
    const D = L.edgeDir === 'x' ? W : H, TD = D + b * 2;
    const y0 = prev === 0 ? 0 : (b + prev * D) / TD, y1 = until >= 1 ? 1 : (b + until * D) / TD;
    stops.push(`<stop offset="${n2(y0)}" stop-color="${col}"/><stop offset="${n2(y1)}" stop-color="${col}"/>`);
    prev = until;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n2(TW)}mm" height="${n2(TH)}mm" viewBox="0 0 ${n2(TW)} ${n2(TH)}">`
    + `<defs><linearGradient id="bleedfill" x1="0" y1="0" x2="${L.edgeDir === 'x' ? 1 : 0}" y2="${L.edgeDir === 'x' ? 0 : 1}">${stops.join('')}</linearGradient></defs>`
    + `<g id="In" data-name="In"><path d="${cutPath(L.cut, W, H, b, b, b)}" fill="url(#bleedfill)"/>${art}</g>`
    + `<g id="CutContour" data-name="CutContour" fill="none" stroke="${CUTCONTOUR}" stroke-width="0.1"><title>CutContour</title><path d="${cutPath(L.cut, W, H, b, b)}"/></g></svg>`;
}

export const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** n biến thể ngẫu nhiên (bố cục × màu × font) cho lưới gợi ý */
export function randomSpecs(n: number, base: Omit<LabelSpec, 'layout' | 'palette' | 'fonts'>, palettes: Palette[], rnd = Math.random): LabelSpec[] {
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const order = [...LABEL_LAYOUTS].sort(() => rnd() - 0.5);
  const light = palettes.filter((p) => !p.dark), dark = palettes.filter((p) => p.dark);
  return Array.from({ length: n }, (_, i) => ({ ...base, layout: order[i % order.length].id, palette: pick(i % 2 && dark.length ? dark : light.length ? light : palettes), fonts: pick(FONT_PAIRS).id }));
}
