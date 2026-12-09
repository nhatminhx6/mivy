'use client';
// Tranh thư pháp sơn thuỷ: tranh nền (kho tĩnh: tranh cổ public domain + tranh gen sẵn offline) + khối chữ thư pháp
// (cột dọc kiểu thư pháp cổ hoặc dòng ngang) + lạc khoản + ấn son — ghép bằng code, không gọi AI theo user.
// Đơn vị mm. Khổ tranh giữ đúng tỉ lệ tranh gốc (không cắt hình). File in = mặt tranh + lề xén 3mm + vạch cắt.

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';
import MUSEUM from './thuphap-arts.json';

// ---------- kho tranh ----------
export interface TPArt {
  id: string; name: string; w: number; h: number; kind: 'gen' | 'co'; cat: string;
  credit?: string; title?: string; full?: string | null; fullW?: number;
  /** chỗ trống đặt chữ (tỉ lệ 0..1 theo mặt tranh): x = tâm ngang, y = mép trên, w/h = khung tối đa */
  slot: { x: number; y: number; w: number; h: number };
  text: { title: string; poem: string };
}
export const TP_CATS: { id: string; name: string }[] = [
  { id: 'son-thuy', name: 'Sơn thuỷ' },
  { id: 'mua-dong', name: 'Tuyết · mùa đông' },
  { id: 'thuyen', name: 'Sông nước · thuyền' },
  { id: 'tu-quy', name: 'Mai · Lan · Cúc · Trúc' },
  { id: 'sen', name: 'Sen' },
  { id: 'tung-hac', name: 'Tùng · Hạc' },
  { id: 'hoa-dieu', name: 'Hoa điểu' },
  { id: 'hoa', name: 'Hoa cỏ' },
  { id: 'thu-vat', name: 'Ngựa · Hổ · Vượn · Cá' },
  { id: 'trang', name: 'Trăng' },
];
// câu đề sẵn theo chủ đề (ca dao, thơ cổ hết bản quyền, câu chúc) — xoay vòng cho đỡ trùng
const TEXTS: Record<string, { title: string; poem: string }[]> = {
  'son-thuy': [
    { title: 'Non nước hữu tình', poem: 'Bước tới Đèo Ngang bóng xế tà\nCỏ cây chen đá lá chen hoa' },
    { title: 'Sơn cao thuỷ trường', poem: 'Núi cao bởi có đất bồi\nNúi chê đất thấp núi ngồi ở đâu' },
    { title: 'Non xanh nước biếc', poem: 'Đường vô xứ Huế quanh quanh\nNon xanh nước biếc như tranh hoạ đồ' },
    { title: 'Gia hoà vạn sự hưng', poem: 'Thuận vợ thuận chồng\nTát biển Đông cũng cạn' },
    { title: 'Tâm an', poem: 'Tâm an vạn sự an\nTâm tĩnh vạn sự thông' },
  ],
  'mua-dong': [
    { title: 'Tĩnh tâm', poem: 'Đông về tuyết phủ non cao\nLòng người tĩnh lặng thanh tao một màu' },
    { title: 'Tuyết sơn', poem: 'Non xa tuyết trắng một màu\nMái tranh ấm lửa bên nhau sum vầy' },
  ],
  thuyen: [
    { title: 'Thuận buồm xuôi gió', poem: 'Thuận buồm xuôi gió\nVạn sự hanh thông' },
    { title: 'Thu điếu', poem: 'Ao thu lạnh lẽo nước trong veo\nMột chiếc thuyền câu bé tẻo teo' },
    { title: 'Sông nước quê nhà', poem: 'Thuyền về có nhớ bến chăng\nBến thì một dạ khăng khăng đợi thuyền' },
  ],
  'tu-quy': [
    { title: 'Tứ quý', poem: 'Mai lan cúc trúc\nBốn mùa an khang' },
    { title: 'Thanh cao', poem: 'Thân trúc thẳng ngay\nLòng người quân tử' },
    { title: 'Xuân mai', poem: 'Mai nở đón xuân\nNhà nhà sung túc' },
  ],
  sen: [
    { title: 'Hương sen', poem: 'Trong đầm gì đẹp bằng sen\nLá xanh bông trắng lại chen nhị vàng' },
    { title: 'Thanh tịnh', poem: 'Gần bùn mà chẳng hôi tanh mùi bùn' },
  ],
  'tung-hac': [
    { title: 'Tùng hạc diên niên', poem: 'Phúc như Đông Hải\nThọ tỷ Nam Sơn' },
    { title: 'Mừng thọ', poem: 'Tuổi hạc càng cao\nPhúc lộc càng dày' },
  ],
  'hoa-dieu': [
    { title: 'Xuân về', poem: 'Cỏ non xanh tận chân trời\nCành lê trắng điểm một vài bông hoa' },
    { title: 'Hoà hợp', poem: 'Chim có tổ\nNgười có tông' },
    { title: 'Song hỷ', poem: 'Uyên ương hoà hợp\nTrăm năm hạnh phúc' },
  ],
  hoa: [
    { title: 'Phú quý', poem: 'Hoa khai phú quý\nGia đạo an khang' },
    { title: 'Xuân sắc', poem: 'Trăm hoa đua nở\nVạn sự như ý' },
  ],
  'thu-vat': [
    { title: 'Mã đáo thành công', poem: 'Mã đáo thành công\nVạn sự như ý' },
    { title: 'Hổ uy', poem: 'Uy dũng an gia\nTrấn trạch bình an' },
  ],
  trang: [
    { title: 'Vọng nguyệt', poem: 'Trăng soi bóng nước sông dài\nThuyền ai một chiếc đợi ai bên bờ' },
  ],
};
const textFor = (cat: string, i: number) => { const t = TEXTS[cat] || TEXTS['son-thuy']; return t[i % t.length]; };
const CULTURE = (c: string[] | string) => { const s = Array.isArray(c) ? c.join(' ') : c || ''; return /Japan/.test(s) ? 'Nhật' : /Korea/.test(s) ? 'Hàn' : 'Trung Hoa'; };

const OWN: TPArt[] = [
  { id: 'son-thuy-suong', name: 'Sơn thuỷ sương mờ', cat: 'son-thuy', w: 3912, h: 1658, kind: 'gen', slot: { x: 0.5, y: 0.06, w: 0.3, h: 0.42 }, text: TEXTS['son-thuy'][0] },
  { id: 'thuy-mac-thac', name: 'Thuỷ mặc · thác núi', cat: 'son-thuy', w: 3912, h: 1628, kind: 'gen', slot: { x: 0.71, y: 0.07, w: 0.18, h: 0.42 }, text: TEXTS['son-thuy'][1] },
  { id: 'xanh-luc', name: 'Thanh lục sơn thuỷ', cat: 'son-thuy', w: 3912, h: 1658, kind: 'gen', slot: { x: 0.23, y: 0.05, w: 0.3, h: 0.36 }, text: TEXTS['son-thuy'][2] },
  { id: 'thu-phong', name: 'Thu phong · rừng phong đỏ', cat: 'son-thuy', w: 3912, h: 1658, kind: 'gen', slot: { x: 0.74, y: 0.04, w: 0.3, h: 0.3 }, text: { title: 'Thu sắc', poem: 'Trời thu xanh ngắt mấy tầng cao\nCần trúc lơ phơ gió hắt hiu' } },
  { id: 'truc-xanh', name: 'Trúc xanh thuỷ mặc', cat: 'tu-quy', w: 3912, h: 1658, kind: 'gen', slot: { x: 0.6, y: 0.12, w: 0.2, h: 0.55 }, text: TEXTS['tu-quy'][1] },
  { id: 'tuyet-dong', name: 'Làng quê tuyết phủ', cat: 'mua-dong', w: 3912, h: 1380, kind: 'gen', slot: { x: 0.22, y: 0.04, w: 0.3, h: 0.32 }, text: TEXTS['mua-dong'][1] },
  { id: 'co-giang-son', name: 'Sông núi mùa mưa', cat: 'thuyen', w: 3774, h: 1728, kind: 'co', credit: 'The Met, Open Access (CC0)', slot: { x: 0.33, y: 0.05, w: 0.4, h: 0.3 }, text: TEXTS.thuyen[1] },
  { id: 'co-nam-tuan', name: 'Vạn lý giang sơn', cat: 'son-thuy', w: 2910, h: 1317, kind: 'co', credit: 'The Met, Open Access (CC0)', slot: { x: 0.08, y: 0.05, w: 0.14, h: 0.3 }, text: TEXTS['son-thuy'][3] },
  { id: 'co-tuyet-son', name: 'Núi tuyết', cat: 'mua-dong', w: 3167, h: 2343, kind: 'co', credit: 'The Met, Open Access (CC0)', slot: { x: 0.86, y: 0.05, w: 0.24, h: 0.42 }, text: TEXTS['mua-dong'][0] },
  { id: 'co-vong-xuyen', name: 'Biệt thự Võng Xuyên', cat: 'son-thuy', w: 3510, h: 2200, kind: 'co', credit: 'The Met, Open Access (CC0)', slot: { x: 0.84, y: 0.03, w: 0.26, h: 0.2 }, text: TEXTS['son-thuy'][4] },
];
type MuseumRow = { id: string; name: string; w: number; h: number; fw?: number; src?: string; cat: string; culture: string[] | string; creator: string; full?: string | null; slot: TPArt['slot'] };
const counters: Record<string, number> = {};
const FROM_MUSEUM: TPArt[] = (MUSEUM as MuseumRow[]).map((m) => {
  const n = (counters[m.cat] = (counters[m.cat] ?? 1) + 1);
  const catName = TP_CATS.find((c) => c.id === m.cat)?.name || 'Tranh cổ';
  return {
    id: m.id, name: `${catName} · ${CULTURE(m.culture)} ${n}`, title: m.name, cat: m.cat, w: m.w, h: m.h, kind: 'co' as const,
    credit: m.src === 'met' ? 'The Met, Open Access (CC0)' : m.src === 'wc' ? 'Wikimedia Commons (public domain)' : 'Cleveland Museum of Art (CC0)', full: m.full, fullW: m.fw || undefined,
    // chữ trên tranh cổ to hơn khung dò được 1 chút cho dễ đọc
    slot: { x: m.slot.x, y: m.slot.y, w: Math.min(0.5, m.slot.w * 1.25), h: Math.min(0.62, m.slot.h * 1.25) }, text: textFor(m.cat, n),
  };
});
export const TP_ARTS: TPArt[] = [...OWN, ...FROM_MUSEUM];
export const tpArt = (id: string) => TP_ARTS.find((a) => a.id === id) || TP_ARTS[0];
const dir = (a: TPArt) => (/^(mt?|wc)\d/.test(a.id) ? '/thuphap/m/' : '/thuphap/');
export const tpSrc = (a: TPArt, hd = false) => `${dir(a)}${a.id}${hd ? '-hd' : ''}.webp`;
export const tpThumb = (a: TPArt) => (dir(a) === '/thuphap/m/' ? `${dir(a)}${a.id}-t.webp` : `${dir(a)}${a.id}.webp`);
export const tpLand = (a: TPArt) => a.w >= a.h;

// ---------- khổ: chiều ngang chọn, chiều dọc theo đúng tỉ lệ tranh ----------
export function tpWidths(a: TPArt): number[] {
  const r = a.w / a.h;
  return r > 1.6 ? [80, 100, 120, 150, 180, 200] : r >= 0.8 ? [40, 50, 60, 80, 100, 120] : [30, 40, 50, 60, 80];
}
export function tpDims(spec: TPSpec) {
  const a = tpArt(spec.art);
  const ws = tpWidths(a);
  const wcm = ws.includes(spec.widthCm) ? spec.widthCm : ws[Math.min(2, ws.length - 1)];
  const W = wcm * 10, H = Math.round((W * a.h) / a.w);
  return { W, H, name: `${wcm}×${Math.round(H / 10)}` };
}
export const TP_BLEED = 3;   // lề xén
export const TP_MARK = 10;   // lề trắng đặt vạch cắt + ghi chú
export const tpPrintDims = (spec: TPSpec) => { const { W, H } = tpDims(spec); const o = TP_BLEED + TP_MARK; return { wMm: W + o * 2, hMm: H + o * 2 }; };
/** dpi in thực của tranh nền ở khổ đang chọn */
/** xưởng in từ bản gốc (tranh bảo tàng có bản gốc tới ~10.000px) */
export const tpDpi = (spec: TPSpec) => { const a = tpArt(spec.art); return Math.round((Math.max(a.w, a.fullW || 0) / tpDims(spec).W) * 25.4); };

// ---------- font ----------
export interface TPFont { id: string; name: string; family: string; weight: number; file?: string; k?: number }
export const TP_FONTS: TPFont[] = [
  { id: 'kolker', name: 'Bút lông nghiêng', family: 'Kolker Brush', weight: 400, file: 'KolkerBrush-400.ttf', k: 1.15 },
  { id: 'water', name: 'Bút lông mềm', family: 'Water Brush', weight: 400, file: 'WaterBrush-400.ttf', k: 1.05 },
  { id: 'comforter', name: 'Nét bay', family: 'Comforter Brush', weight: 400, file: 'ComforterBrush-400.ttf', k: 1.1 },
  { id: 'mansalva', name: 'Bút lông khô', family: 'Mansalva', weight: 400, file: 'Mansalva-400.ttf', k: 0.95 },
  { id: 'sedgwick', name: 'Nét mộc', family: 'Sedgwick Ave Display', weight: 400, file: 'SedgwickAveDisplay-400.ttf', k: 0.95 },
  { id: 'cormorant', name: 'Cổ điển', family: 'Cormorant Garamond', weight: 600, k: 0.95 },
];
export const tpFont = (id: string) => TP_FONTS.find((f) => f.id === id) || TP_FONTS[0];
const SEAL_FAM = 'Prata';
export const TP_FONT_CSS = [
  `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Prata&display=swap');`,
  ...TP_FONTS.filter((f) => f.file).map((f) => `@font-face{font-family:'${f.family}';font-weight:${f.weight};src:url('/fonts/${f.file}') format('truetype');font-display:block;}`),
].join('\n');

export function useTPFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let st = document.getElementById('mivy-tp-fonts') as HTMLStyleElement | null;
    if (!st) { st = document.createElement('style'); st.id = 'mivy-tp-fonts'; st.textContent = TP_FONT_CSS; document.head.appendChild(st); }
    const probe = [...TP_FONTS.map((f) => `${f.weight} 40px "${f.family}"`), `400 40px "${SEAL_FAM}"`];
    const wait = new Promise((r) => setTimeout(r, 400)); // @import trong <style> cần 1 nhịp để nạp sheet
    wait
      .then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ăâêôơưđ ữặẩỡợừậễ Aa'))))
      .catch(() => null)
      .then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

// ---------- mực ----------
export const TP_INKS = [
  { id: 'den', name: 'Mực đen', c: '#1C1814' },
  { id: 'nau', name: 'Mực nâu', c: '#4A2716' },
  { id: 'son', name: 'Đỏ son', c: '#8E1B12' },
];
const SEAL_RED = '#B3241A';

// ---------- spec ----------
export type TPDir = 'doc' | 'ngang';
export type TPSeal = 'am' | 'duong' | 'tron' | 'none';
export interface TPSpec {
  art: string; widthCm: number; font: string; ink: string; dir: TPDir; seal: TPSeal;
  showText: boolean; scale: number; dx: number; dy: number;
}
export type TPData = { title: string; poem: string; sign: string; sealText: string };
export const defaultTPData = (a: TPArt = TP_ARTS[0]): TPData => ({ ...a.text, sign: 'Xuân Bính Ngọ 2026', sealText: 'An Lạc' });

// ---------- đo chữ ----------
let mctx: CanvasRenderingContext2D | null = null;
function textW(t: string, size: number, fam: string, wt: number | string): number {
  if (typeof document === 'undefined') return (t || '').length * size * 0.5;
  mctx ??= document.createElement('canvas').getContext('2d');
  if (!mctx) return (t || '').length * size * 0.5;
  mctx.font = `${wt} ${size}px "${fam}"`;
  return mctx.measureText(t || '').width;
}
const f1 = (n: number) => Math.round(n * 100) / 100;
const words = (s: string) => (s || '').trim().split(/\s+/).filter(Boolean);
const lines = (s: string) => (s || '').split(/\n/).map((l) => l.trim()).filter(Boolean);

// ---------- ấn son ----------
function Seal({ x, y, size, text, kind, fid }: { x: number; y: number; size: number; text: string; kind: TPSeal; fid: string }) {
  if (kind === 'none') return null;
  const ws = words(text).slice(0, 4).map((w) => w.toUpperCase());
  if (!ws.length) return null;
  const pad = size * (kind === 'tron' ? 0.2 : 0.14);
  const inner = size - pad * 2;
  // ô chữ: 1 chữ → 1 ô; 2 chữ → 2 hàng; 3-4 chữ → lưới 2×2 (đọc phải→trái, trên→dưới)
  const cells: { cx: number; cy: number; cw: number; ch: number; t: string }[] = [];
  if (ws.length === 1) cells.push({ cx: x + size / 2, cy: y + size / 2, cw: inner, ch: inner, t: ws[0] });
  else if (ws.length === 2) ws.forEach((t, i) => cells.push({ cx: x + size / 2, cy: y + pad + inner * (0.25 + i * 0.5), cw: inner, ch: inner / 2, t }));
  else ws.forEach((t, i) => { const col = Math.floor(i / 2), row = i % 2; cells.push({ cx: x + pad + inner * (0.75 - col * 0.5), cy: y + pad + inner * (0.25 + row * 0.5), cw: inner / 2, ch: inner / 2, t }); });
  const fill = kind === 'am' ? '#F7ECDC' : SEAL_RED;
  return (
    <g filter={`url(#${fid}-seal)`} style={{ mixBlendMode: 'multiply' }}>
      {kind === 'am' && <rect x={f1(x)} y={f1(y)} width={f1(size)} height={f1(size)} rx={f1(size * 0.06)} fill={SEAL_RED} />}
      {kind === 'duong' && <rect x={f1(x + size * 0.04)} y={f1(y + size * 0.04)} width={f1(size * 0.92)} height={f1(size * 0.92)} rx={f1(size * 0.05)} fill="none" stroke={SEAL_RED} strokeWidth={f1(size * 0.07)} />}
      {kind === 'tron' && <ellipse cx={f1(x + size / 2)} cy={f1(y + size / 2)} rx={f1(size * 0.46)} ry={f1(size * 0.5)} fill={SEAL_RED} />}
      {cells.map((c, i) => {
        const fs = Math.min(c.ch * 0.92, (c.cw * 0.94 * 40) / Math.max(1, textW(c.t, 40, SEAL_FAM, 400)));
        return <text key={i} x={f1(c.cx)} y={f1(c.cy + fs * 0.36)} textAnchor="middle" fontFamily={`"${SEAL_FAM}"`} fontWeight={400} fontSize={f1(fs)} fill={kind === 'tron' ? '#F7ECDC' : fill}>{c.t}</text>;
      })}
    </g>
  );
}

// ---------- khối chữ ----------
interface Block { els: ReactNode; box: { x: number; y: number; w: number; h: number } }

function verticalBlock(d: TPData, spec: TPSpec, W: number, H: number, fid: string, ink: string): Block {
  const a = tpArt(spec.art), font = tpFont(spec.font), fam = font.family, wt = font.weight;
  const LH = 0.9 * (font.k || 1);
  type Col = { ws: string[]; k: number; sign?: boolean };
  const cols: Col[] = [];
  if (words(d.title).length) cols.push({ ws: words(d.title), k: 1.35 });
  for (const l of lines(d.poem)) {
    const ws = words(l);
    if (ws.length > 8) { const h = Math.ceil(ws.length / 2); cols.push({ ws: ws.slice(0, h), k: 1 }, { ws: ws.slice(h), k: 1 }); } else cols.push({ ws, k: 1 });
  }
  const signWs = words(d.sign);
  const SK = 0.55, SEAL = spec.seal === 'none' || !words(d.sealText).length ? 0 : 1.3;
  if (signWs.length || SEAL) cols.push({ ws: signWs, k: SK, sign: true });
  if (!cols.length) return { els: null, box: { x: 0, y: 0, w: 0, h: 0 } };
  // đo ở cỡ 1mm → co giãn tuyến tính
  const cw = cols.map((c) => Math.max(c.sign && SEAL ? SEAL : 0, ...c.ws.map((w) => textW(w, c.k, fam, wt))));
  const ch = cols.map((c) => c.ws.length * c.k * LH + (c.sign ? 1 + (SEAL ? SEAL + 0.4 : 0) : 0));
  const gap = (i: number) => (i === 0 ? 0 : cols[i].sign ? 0.7 : cols[i - 1].k > 1 ? 0.75 : 0.45);
  const unitW = cw.reduce((s, w, i) => s + w + gap(i), 0);
  const unitH = Math.max(...ch);
  const s = Math.min((a.slot.h * H) / unitH, (a.slot.w * W) / unitW, (W * 0.06)) * spec.scale;
  const bw = unitW * s, bh = unitH * s;
  const cx = (a.slot.x + spec.dx) * W, top = (a.slot.y + spec.dy) * H;
  const x0 = Math.max(W * 0.02, Math.min(W * 0.98 - bw, cx - bw / 2));
  const y0 = Math.max(H * 0.02, Math.min(H * 0.98 - bh, top));
  const els: ReactNode[] = [];
  let right = x0 + bw; // cột xếp phải → trái
  cols.forEach((c, i) => {
    right -= gap(i) * s;
    const w = cw[i] * s, mx = right - w / 2, size = c.k * s;
    const yStart = y0 + (c.sign ? s : 0);
    c.ws.forEach((t, k) => {
      els.push(<text key={`${i}-${k}`} x={f1(mx)} y={f1(yStart + k * size * LH + size * 0.78)} textAnchor="middle" fontFamily={`"${fam}"`} fontWeight={wt} fontSize={f1(size)} fill={ink}>{t}</text>);
    });
    if (c.sign && SEAL) {
      const sz = SEAL * s, sy = yStart + c.ws.length * size * LH + 0.4 * s;
      els.push(<Seal key="seal" x={mx - sz / 2} y={sy} size={sz} text={d.sealText} kind={spec.seal} fid={fid} />);
    }
    right -= w;
  });
  return { els, box: { x: x0, y: y0, w: bw, h: bh } };
}

function horizontalBlock(d: TPData, spec: TPSpec, W: number, H: number, fid: string, ink: string): Block {
  const a = tpArt(spec.art), font = tpFont(spec.font), fam = font.family, wt = font.weight;
  const LH = 1.22 * (font.k || 1);
  const rows: { t: string; k: number }[] = [];
  if (d.title.trim()) rows.push({ t: d.title.trim(), k: 1.45 });
  for (const l of lines(d.poem)) rows.push({ t: l, k: 1 });
  const SK = 0.55, SEAL = spec.seal === 'none' || !words(d.sealText).length ? 0 : 1.25;
  const signW = d.sign.trim() ? textW(d.sign.trim(), SK, fam, wt) : 0;
  const unitW = Math.max(signW + (SEAL ? SEAL + 0.4 : 0), ...rows.map((r) => textW(r.t, r.k, fam, wt)));
  const unitH = rows.reduce((h, r) => h + r.k * LH, 0) + (signW || SEAL ? 0.5 + Math.max(SK * LH, SEAL) : 0);
  if (!unitW || !unitH) return { els: null, box: { x: 0, y: 0, w: 0, h: 0 } };
  const slotW = Math.max(a.slot.w, 0.3) * W;
  const s = Math.min((a.slot.h * H) / unitH, slotW / unitW, W * 0.05) * spec.scale;
  const bw = unitW * s, bh = unitH * s;
  const cx0 = (a.slot.x + spec.dx) * W;
  const x0 = Math.max(W * 0.02, Math.min(W * 0.98 - bw, cx0 - bw / 2)), cx = x0 + bw / 2;
  const y0 = Math.max(H * 0.02, Math.min(H * 0.98 - bh, (a.slot.y + spec.dy) * H));
  const els: ReactNode[] = [];
  let y = y0;
  rows.forEach((r, i) => {
    const size = r.k * s;
    els.push(<text key={i} x={f1(cx)} y={f1(y + size * 0.82)} textAnchor="middle" fontFamily={`"${fam}"`} fontWeight={wt} fontSize={f1(size)} fill={ink}>{r.t}</text>);
    y += size * LH;
  });
  if (signW || SEAL) {
    y += 0.5 * s;
    const right = x0 + bw, sz = SEAL * s, ss = SK * s;
    const sealX = right - sz;
    if (signW) els.push(<text key="sign" x={f1(SEAL ? sealX - 0.4 * s : right)} y={f1(y + Math.max(sz, ss * LH) / 2 + ss * 0.32)} textAnchor="end" fontFamily={`"${fam}"`} fontWeight={wt} fontSize={f1(ss)} fill={ink}>{d.sign.trim()}</text>);
    if (SEAL) els.push(<Seal key="seal" x={sealX} y={y} size={sz} text={d.sealText} kind={spec.seal} fid={fid} />);
  }
  return { els, box: { x: x0, y: y0, w: bw, h: bh } };
}

// ---------- vẽ ----------
export type TPMode = 'face' | 'print';
export function ThuPhapSvg({ spec, data, mode = 'face', hd = false, style }: { spec: TPSpec; data: TPData; mode?: TPMode; hd?: boolean; style?: CSSProperties }) {
  const fid = `tp${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const a = tpArt(spec.art);
  const { W, H, name } = tpDims(spec);
  const ink = (TP_INKS.find((i) => i.id === spec.ink) || TP_INKS[0]).c;
  const E = mode === 'print' ? TP_BLEED : 0;
  const o = E + (mode === 'print' ? TP_MARK : 0);
  const blk = spec.showText ? (spec.dir === 'ngang' ? horizontalBlock : verticalBlock)(data, spec, W, H, fid, ink) : null;
  // tranh phủ cả lề xén (giãn nhẹ đều 2 chiều, tâm giữ nguyên)
  const k = Math.max((W + E * 2) / W, (H + E * 2) / H);
  const iw = W * k, ih = H * k;

  // vạch cắt
  let marks: ReactNode = null;
  if (mode === 'print') {
    const L = TP_MARK * 0.75, g = 1.5, sw = 0.25, t: ReactNode[] = [];
    ([[0, 0], [W, 0], [0, H], [W, H]] as const).forEach(([x, y], i) => {
      const sx = x === 0 ? -1 : 1, sy = y === 0 ? -1 : 1;
      t.push(<line key={`h${i}`} x1={x + sx * (E + g)} x2={x + sx * (E + g + L)} y1={y} y2={y} stroke="#000" strokeWidth={sw} />);
      t.push(<line key={`v${i}`} y1={y + sy * (E + g)} y2={y + sy * (E + g + L)} x1={x} x2={x} stroke="#000" strokeWidth={sw} />);
    });
    marks = (
      <g>
        {t}
        <text x={-E} y={H + E + TP_MARK * 0.7} fontFamily='"Be Vietnam Pro", sans-serif' fontWeight={600} fontSize={f1(Math.max(3, Math.min(5, W * 0.006)))} fill="#333">
          {`Mivy · Tranh thư pháp ${name} cm · lề xén ${TP_BLEED}mm · cắt theo vạch góc${a.credit ? ` · tranh nền: ${a.credit}` : ''}`}
        </text>
      </g>
    );
  }

  return (
    <svg viewBox={`${-o} ${-o} ${W + o * 2} ${H + o * 2}`} xmlns="http://www.w3.org/2000/svg" style={style} preserveAspectRatio="xMidYMid meet" data-tp-mode={mode}>
      <defs>
        {/* mực thấm giấy: mép nét hơi nhoè, lỗ chỗ */}
        <filter id={`${fid}-ink`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="0.35" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={`${fid}-seal`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.45" numOctaves={2} seed={9} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="0.6" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={2} result="sp" />
          <feColorMatrix in="sp" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 11.4" result="m" />
          <feComposite in="d" in2="m" operator="in" />
        </filter>
        {mode === 'print' && <clipPath id={`${fid}-clip`}><rect x={-E} y={-E} width={W + E * 2} height={H + E * 2} /></clipPath>}
      </defs>
      {mode === 'print' && <rect x={-o} y={-o} width={W + o * 2} height={H + o * 2} fill="#FFFFFF" />}
      <g clipPath={mode === 'print' ? `url(#${fid}-clip)` : undefined}>
        <image href={tpSrc(a, hd)} x={f1((W - iw) / 2)} y={f1((H - ih) / 2)} width={f1(iw)} height={f1(ih)} preserveAspectRatio="none" data-tp-art={a.id} />
        {blk?.els && <g filter={`url(#${fid}-ink)`} style={{ mixBlendMode: 'multiply' }} opacity={0.94} data-tp-text="1">{blk.els}</g>}
      </g>
      {marks}
    </svg>
  );
}
