'use client';
// Bảng giá / menu: nhiều nhóm món, 2 cột giá (size M/L, lẻ/sỉ), nhãn HOT/MỚI, giá cũ gạch ngang.
// 4 bố cục khác hẳn nhau, vẽ bằng HTML ở đúng kích thước thật; tự co chữ / chia cột cho vừa khổ. Không AI.

import type { CSSProperties, ReactNode } from 'react';
import type { PosterColors } from '@/lib/infographic-engine';

export interface PLItem { name: string; price: string; price2?: string; desc?: string; badge?: '' | 'hot' | 'new'; old?: string }
export interface PLSection { title: string; cols?: [string, string]; items: PLItem[] }
export interface PriceData { title: string; subtitle?: string; note?: string; sections: PLSection[] }
export type PLLayout = 'menu' | 'chalk' | 'cards' | 'elegant' | 'enso' | 'tile' | 'retro' | 'cute' | 'kraft' | 'neon' | 'band' | 'bold';
export const PL_LAYOUTS: { id: PLLayout; name: string }[] = [
  { id: 'menu', name: 'Menu quán' }, { id: 'chalk', name: 'Bảng đen' }, { id: 'cards', name: 'Thẻ' }, { id: 'elegant', name: 'Tối giản sang' },
  { id: 'enso', name: 'Thư pháp ensō' }, { id: 'tile', name: 'Gạch bông SG' }, { id: 'retro', name: 'Retro 70s' }, { id: 'cute', name: 'Kẹo ngọt' },
  { id: 'kraft', name: 'Giấy kraft' }, { id: 'neon', name: 'Neon đêm' }, { id: 'band', name: 'Dải chéo' }, { id: 'bold', name: 'Kẻ đậm' },
];
export const PL_GU: { id: string; name: string; layouts: PLLayout[] }[] = [
  { id: 'enso', name: 'Thư pháp', layouts: ['enso'] }, { id: 'tile', name: 'Gạch bông', layouts: ['tile'] },
  { id: 'retro', name: 'Retro', layouts: ['retro'] }, { id: 'cute', name: 'Dễ thương', layouts: ['cute'] },
  { id: 'mini', name: 'Tối giản', layouts: ['elegant', 'bold'] },
  { id: 'kraft', name: 'Mộc kraft', layouts: ['kraft'] }, { id: 'neon', name: 'Neon', layouts: ['neon'] }, { id: 'modern', name: 'Hiện đại', layouts: ['band', 'cards'] },
];
export type PLAspect = '4:5' | '9:16' | '1:1' | 'A4';
export const PL_ASPECTS: { id: PLAspect; name: string; w: number; h: number }[] = [
  { id: '4:5', name: 'Dọc 4:5', w: 1080, h: 1350 }, { id: '9:16', name: 'Story 9:16', w: 1080, h: 1920 },
  { id: '1:1', name: 'Vuông 1:1', w: 1080, h: 1080 }, { id: 'A4', name: 'A4 in', w: 1240, h: 1754 },
];
export const PL_FONT_CSS = "@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600;700;800;900&family=Dancing+Script:wght@700&family=Playfair+Display:wght@700;800&family=Mansalva&family=Bungee&family=Baloo+2:wght@700;800&display=swap');";

// Thứ tự thử (số cột, cỡ chữ) — chọn mức ĐẦU TIÊN vừa khổ. Menu ngắn được chữ to, menu dài tự chia cột + co chữ.
export const FIT_STEPS: [number, number][] = [
  [1, 1.15], [1, 1.07], [1, 1], [1, 0.92], [2, 1], [2, 0.92], [2, 0.85], [2, 0.78], [2, 0.72], [2, 0.66], [3, 0.7], [3, 0.64], [3, 0.58],
];
export const fitStart = (_l: PLLayout) => 0; // mọi bố cục thử từ 1 cột chữ to; chỉ chia cột khi thật sự tràn

// ---------- dán nhanh: Excel (tab) / "Tên | Giá | Mô tả" / "Tên - 25k" ----------
export function normPrice(p: string): string {
  const s = p.trim();
  if (/^\d{4,}$/.test(s)) return Number(s).toLocaleString('vi-VN').replace(/,/g, '.') + 'đ';
  return s;
}
export function parsePriceText(text: string): PLSection[] {
  const out: PLSection[] = [];
  let cur: PLSection | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      const [t, a, b] = line.replace(/^#+/, '').split(/\t|\|/).map((x) => x.trim());
      cur = { title: t || 'Nhóm', items: [], ...(a && b ? { cols: [a, b] as [string, string] } : {}) };
      out.push(cur);
      continue;
    }
    if (!cur) { cur = { title: '', items: [] }; out.push(cur); }
    const parts = line.split(/\t|\|/).map((x) => x.trim());
    let it: PLItem;
    if (parts.length > 1) {
      it = cur.cols
        ? { name: parts[0], price: normPrice(parts[1] || ''), price2: normPrice(parts[2] || ''), desc: parts[3] || '' }
        : { name: parts[0], price: normPrice(parts[1] || ''), desc: parts[2] || '' };
    } else {
      const m = line.match(/^(.*?)[\s\-–:.…]+(\d[\d.,]*\s*(?:k|K|đ|₫|vnđ|VNĐ|VND|tr|triệu)?)\s*$/);
      it = m ? { name: m[1].trim(), price: normPrice(m[2]) } : { name: line, price: '' };
    }
    if (/\b(hot|best ?seller)\b|🔥/i.test(it.name)) { it.badge = 'hot'; it.name = it.name.replace(/\(?\b(hot|best ?seller)\b\)?|🔥/gi, '').trim(); }
    else if (/\(mới\)|\bnew\b/i.test(it.name)) { it.badge = 'new'; it.name = it.name.replace(/\(mới\)|\bnew\b/gi, '').trim(); }
    cur.items.push(it);
  }
  return out.filter((s) => s.items.length || s.title);
}
export function serializePriceText(sections: PLSection[]): string {
  return sections.map((s) => [
    `# ${s.title}${s.cols ? ` | ${s.cols[0]} | ${s.cols[1]}` : ''}`,
    ...s.items.map((i) => {
      const nm = i.name + (i.badge === 'hot' ? ' (hot)' : i.badge === 'new' ? ' (mới)' : '');
      return s.cols ? [nm, i.price, i.price2 || '', i.desc || ''].join(' | ').replace(/( \| )+$/, '') : [nm, i.price, i.desc || ''].join(' | ').replace(/( \| )+$/, '');
    }),
  ].join('\n')).join('\n\n');
}

// ---------- vẽ ----------
export interface BoardBrand { name: string; logo?: string; contact?: string }
interface Tok { name: string; desc: string; leader: string; price: string; head: string; headFont: string; headSize: number; headWeight: number; badgeBg: string; badgeFg: string; nameFont?: string; pricePill?: string; sectionCard?: CSSProperties }

const B = "'Be Vietnam Pro', sans-serif";
const SCRIPT = "'Dancing Script', cursive";
const SERIF = "'Playfair Display', serif";
const BRUSH = "'Mansalva', cursive";
const BUNGEE = "'Bungee', sans-serif";
const BALOO = "'Baloo 2', sans-serif";
// bảng màu cố định cho gu thư pháp / retro (không theo màu chủ đề)
const ZEN = { paper: '#F3EBDA', ink: '#1E1A17', red: '#B22D2D' };
const KR = { paper: '#C9A274', card: '#FBF5E9', ink: '#3B2716', red: '#A2402A' };
const NEON = { bg: '#100A1E', pink: '#FF5BAE', cyan: '#4FE3FF', ink: '#F4EEFF' };
const glow = (c: string, r: number) => `0 0 ${r}px ${c}, 0 0 ${r * 2.5}px ${c}aa`;
const R70 = { paper: '#F3E6CF', ink: '#3A2418', orange: '#D9642B', mustard: '#E9B44C', teal: '#2E6F68' };
const ensoPath = (cx: number, cy: number, R: number, th: number) => {
  const a0 = -1.2, a1 = a0 + 1.74 * Math.PI, ic = cx + th * 0.45, r2 = R - th;
  return `M${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}A${R} ${R} 0 1 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}L${ic + r2 * Math.cos(a1)} ${cy + r2 * Math.sin(a1)}A${r2} ${r2} 0 1 0 ${ic + r2 * Math.cos(a0)} ${cy + r2 * Math.sin(a0)}Z`;
};
const heartPath = (x: number, y: number, s: number) => `M${x} ${y + s * 0.35}C${x - s} ${y - s * 0.3} ${x - s * 0.45} ${y - s * 0.95} ${x} ${y - s * 0.4}C${x + s * 0.45} ${y - s * 0.95} ${x + s} ${y - s * 0.3} ${x} ${y + s * 0.35}Z`;
const tileUri = (main: string, dot: string, bg: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='${bg}'/><path fill-rule='evenodd' fill='${main}' d='M2 2h36v36H2Z M20 8L32 20L20 32L8 20Z'/><circle cx='20' cy='20' r='3.5' fill='${dot}'/></svg>`)}")`;

// cột giá đủ rộng cho giá dài nhất (vd "35.000đ") → 2 cột giá M/L không dính nhau
function priceW(sec: PLSection, pill: boolean): number {
  const n = Math.max(0, ...sec.items.flatMap((i) => [i.price || '', i.price2 || '']).map((p) => p.length));
  return Math.max(pill ? 118 : 104, Math.round(n * 15.8) + (pill ? 34 : 14));
}

function Section({ s, sec, t }: { s: (n: number) => number; sec: PLSection; t: Tok }) {
  const pw = s(priceW(sec, !!t.pricePill));
  return (
    <div data-pl-section style={{ breakInside: 'avoid', marginBottom: s(30), ...t.sectionCard }}>
      {(sec.title || sec.cols) && (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: s(10), marginBottom: s(10) }}>
          <div style={{ flex: 1, minWidth: 0, fontFamily: t.headFont, fontWeight: t.headWeight, fontSize: s(t.headSize), lineHeight: 1.1, color: t.head }}>{sec.title}</div>
          {sec.cols?.map((c) => <div key={c} style={{ width: pw, flex: 'none', textAlign: 'right', fontWeight: 800, fontSize: s(18), letterSpacing: '0.08em', color: t.desc, textTransform: 'uppercase' }}>{c}</div>)}
        </div>
      )}
      {sec.items.filter((i) => i.name).map((it, k) => (
        <div key={k} style={{ padding: `${s(7)}px 0` }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: s(10) }}>
            <span style={{ minWidth: 0, fontFamily: t.nameFont || B, fontWeight: 700, fontSize: s(26), lineHeight: 1.25, color: t.name }}>
              {it.name}
              {it.badge && <span style={{ display: 'inline-block', verticalAlign: 'middle', marginLeft: s(8), fontFamily: B, fontWeight: 800, fontSize: s(13), letterSpacing: '0.06em', padding: `${s(3)}px ${s(8)}px`, borderRadius: 99, background: t.badgeBg, color: t.badgeFg }}>{it.badge === 'hot' ? 'HOT' : 'MỚI'}</span>}
            </span>
            <span style={{ flex: '1 1 auto', minWidth: s(18), borderBottom: `${Math.max(2, s(3))}px dotted ${t.leader}`, transform: `translateY(-${s(7)}px)` }} />
            {it.old && <span style={{ flex: 'none', fontWeight: 500, fontSize: s(19), color: t.desc, textDecoration: 'line-through' }}>{it.old}</span>}
            {[it.price, ...(sec.cols ? [it.price2 || ''] : [])].map((p, j) => (
              <span key={j} data-pl-price style={{ width: sec.cols ? pw : undefined, flex: 'none', textAlign: 'right', fontWeight: 800, fontSize: s(25), color: t.price, whiteSpace: 'nowrap' }}>
                {t.pricePill && p ? <span style={{ background: t.pricePill, borderRadius: 99, padding: `${s(3)}px ${s(12)}px` }}>{p}</span> : p}
              </span>
            ))}
          </div>
          {it.desc && <div style={{ fontWeight: 500, fontSize: s(18), lineHeight: 1.35, color: t.desc, marginTop: s(2) }}>{it.desc}</div>}
        </div>
      ))}
    </div>
  );
}

// Chia nội dung thành N cột CÂN nhau (thay CSS columns: column-fill auto dồn hết vào cột 1, balance thì sai đo tràn).
// Đơn vị ước lượng chiều cao: tiêu đề nhóm ≈ 2.2 dòng, món ≈ 1 (+0.75 nếu có mô tả). Được cắt nhóm giữa chừng
// (phần sau giữ hàng nhãn cột giá M/L, không lặp tên nhóm).
type Chunk = PLSection;
const unitOf = (it: PLItem) => 1 + (it.desc ? 0.75 : 0);
export function splitColumns(sections: PLSection[], n: number): Chunk[][] {
  const secs = sections.map((sec) => ({ ...sec, items: sec.items.filter((i) => i.name) })).filter((sec) => sec.items.length || sec.title);
  if (n <= 1) return [secs];
  const total = secs.reduce((a, sec) => a + (sec.title || sec.cols ? 2.2 : 0) + sec.items.reduce((b, it) => b + unitOf(it), 0), 0);
  const cols: Chunk[][] = [[]];
  let acc = 0, ci = 0;
  const target = () => (total * (ci + 1)) / n;
  for (const sec of secs) {
    let cur: Chunk = { ...sec, items: [] };
    const head = sec.title || sec.cols ? 2.2 : 0;
    // cả nhóm lọt vừa cột này → giữ nguyên nhóm; nhóm mới bắt đầu sát mục tiêu → đẩy sang cột sau
    if (ci < n - 1 && cols[ci].length && acc + head + 1 > target() + 0.5) { ci++; cols.push([]); }
    acc += head;
    for (const it of sec.items) {
      const u = unitOf(it);
      if (ci < n - 1 && cur.items.length >= 2 && acc + u / 2 > target() && sec.items.length - cur.items.length >= 2) {
        cols[ci].push(cur); ci++; cols.push([]);
        cur = { title: '', cols: sec.cols, items: [] };
      }
      cur.items.push(it); acc += u;
    }
    cols[ci].push(cur);
  }
  while (cols.length < n) cols.push([]);
  return cols;
}

const Illus = ({ id, size, style }: { id?: string; size: number; style: CSSProperties }) =>
  // eslint-disable-next-line @next/next/no-img-element
  id ? <img src={`/illustrations/fluent3d/${encodeURIComponent(id)}.png`} alt="" style={{ position: 'absolute', width: size, height: size, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.18))', ...style }} /> : null;

export function PriceBoard({ data, layout, aspect, T, brand, illus = [], fit, bodyRef }: {
  data: PriceData; layout: PLLayout; aspect: PLAspect; T: PosterColors; brand: BoardBrand; illus?: string[];
  fit: [number, number]; bodyRef?: (el: HTMLDivElement | null) => void;
}) {
  const A = PL_ASPECTS.find((a) => a.id === aspect)!;
  const k = A.w / 1080;
  const [cols, d] = fit;
  const s = (n: number) => Math.round(n * d * k);
  const u = (n: number) => Math.round(n * k); // khung (không co theo mật độ)
  const dark = layout === 'chalk' || layout === 'neon';
  const ink = layout === 'neon' ? NEON.ink : dark ? '#ffffff' : layout === 'enso' ? ZEN.ink : layout === 'retro' ? R70.ink : layout === 'kraft' ? KR.ink : layout === 'bold' ? '#141414' : T.deep;
  const sub = dark ? 'rgba(255,255,255,.72)' : ink + 'a6';

  const tok: Tok = layout === 'kraft'
    ? { name: KR.ink, desc: KR.ink + '99', leader: KR.ink + '55', price: KR.red, head: KR.ink, headFont: SERIF, headSize: 34, headWeight: 800, badgeBg: KR.red, badgeFg: '#ffffff' }
    : layout === 'neon'
    ? { name: NEON.ink, desc: NEON.ink + '99', leader: NEON.cyan + '55', price: NEON.pink, head: NEON.cyan, headFont: BUNGEE, headSize: 30, headWeight: 400, badgeBg: NEON.pink, badgeFg: '#ffffff' }
    : layout === 'band'
    ? { name: T.deep, desc: T.deep + '99', leader: T.soft, price: T.main, head: T.main, headFont: B, headSize: 32, headWeight: 900, badgeBg: T.main, badgeFg: '#ffffff',
      sectionCard: { borderLeft: `${u(6)}px solid ${T.main}`, paddingLeft: s(20) } }
    : layout === 'bold'
    ? { name: '#141414', desc: '#14141499', leader: '#14141433', price: '#141414', head: '#141414', headFont: B, headSize: 30, headWeight: 900, badgeBg: T.main, badgeFg: '#ffffff',
      sectionCard: { borderTop: `${u(5)}px solid #141414`, paddingTop: s(12) } }
    : layout === 'enso'
    ? { name: ZEN.ink, desc: ZEN.ink + '99', leader: ZEN.ink + '40', price: ZEN.ink, head: ZEN.red, headFont: BRUSH, headSize: 40, headWeight: 400, badgeBg: ZEN.red, badgeFg: '#ffffff' }
    : layout === 'tile'
      ? { name: T.deep, desc: T.deep + '99', leader: T.soft, price: T.main, head: T.deep, headFont: SERIF, headSize: 34, headWeight: 800, badgeBg: T.main, badgeFg: '#ffffff' }
      : layout === 'retro'
        ? { name: R70.ink, desc: R70.ink + '99', leader: R70.orange + '66', price: R70.orange, head: R70.teal, headFont: BUNGEE, headSize: 30, headWeight: 400, badgeBg: R70.orange, badgeFg: '#ffffff' }
        : layout === 'cute'
          ? { name: T.deep, desc: T.deep + '99', leader: T.soft, price: T.main, head: T.main, headFont: BALOO, headSize: 36, headWeight: 800, badgeBg: T.main, badgeFg: '#ffffff', pricePill: T.tint,
            sectionCard: { background: '#ffffff', borderRadius: u(36), padding: `${s(18)}px ${s(26)}px ${s(10)}px`, border: `${u(3)}px dashed ${T.soft}` } }
          : layout === 'chalk'
    ? { name: '#ffffff', desc: 'rgba(255,255,255,.66)', leader: 'rgba(255,255,255,.3)', price: T.soft, head: T.soft, headFont: SCRIPT, headSize: 54, headWeight: 700, badgeBg: T.main, badgeFg: '#ffffff' }
    : layout === 'cards'
      ? { name: T.deep, desc: T.deep + '99', leader: T.soft, price: T.main, head: T.main, headFont: B, headSize: 32, headWeight: 900, badgeBg: T.main, badgeFg: '#ffffff', pricePill: T.tint2,
        sectionCard: { background: '#ffffff', borderRadius: u(28), padding: `${s(22)}px ${s(26)}px ${s(12)}px`, boxShadow: `0 ${u(14)}px ${u(30)}px ${T.main}1f`, border: `2px solid ${T.soft}` } }
      : layout === 'elegant'
        ? { name: T.deep, desc: T.deep + '8c', leader: T.deep + '40', price: T.deep, head: T.main, headFont: SERIF, headSize: 34, headWeight: 700, badgeBg: T.deep, badgeFg: '#ffffff' }
        : { name: T.deep, desc: T.deep + '99', leader: T.soft, price: T.main, head: T.deep, headFont: B, headSize: 34, headWeight: 900, badgeBg: '#ef4444', badgeFg: '#ffffff' };

  const bg = layout === 'kraft' ? `radial-gradient(circle at 20% 15%, #ffffff22 0%, transparent 45%), radial-gradient(circle at 80% 90%, #00000018 0%, transparent 50%), ${KR.paper}`
    : layout === 'neon' ? `radial-gradient(circle at 50% 0%, ${NEON.pink}22 0%, transparent 55%), ${NEON.bg}`
    : layout === 'band' ? '#ffffff'
    : layout === 'bold' ? '#FAF8F3'
    : layout === 'enso' ? ZEN.paper
    : layout === 'tile' ? '#F6F0E2'
    : layout === 'retro' ? R70.paper
    : layout === 'cute' ? `radial-gradient(#ffffff ${u(5)}px, transparent ${u(5.5)}px) 0 0/${u(44)}px ${u(44)}px, ${T.tint2}`
    : layout === 'chalk'
    ? `radial-gradient(circle at 18% 8%, #ffffff12 0%, transparent 38%), radial-gradient(circle at 85% 92%, #ffffff0d 0%, transparent 40%), ${T.deep}`
    : layout === 'cards' ? T.tint2
      : layout === 'elegant' ? `linear-gradient(180deg, #fffdf9 0%, ${T.tint} 100%)`
        : `radial-gradient(${T.soft} ${u(1.6)}px, transparent ${u(1.8)}px) 0 0/${u(28)}px ${u(28)}px, linear-gradient(180deg, ${T.tint} 0%, ${T.tint2} 100%)`;

  const logo = brand.logo
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={brand.logo} alt="" style={{ height: u(56), maxWidth: u(180), objectFit: 'contain', background: '#ffffff', borderRadius: u(12), padding: u(6), boxSizing: 'border-box' }} />
    : null;
  const brandRow = (color: string) => (brand.name || logo) && (
    <div style={{ display: 'flex', alignItems: 'center', gap: u(12), justifyContent: layout === 'elegant' ? 'center' : 'flex-start' }}>
      {logo}
      {brand.name && <span style={{ fontWeight: 800, fontSize: u(28), color, letterSpacing: layout === 'elegant' ? '0.2em' : undefined, textTransform: layout === 'elegant' ? 'uppercase' : undefined }}>{brand.name}</span>}
    </div>
  );

  let header: ReactNode;
  if (layout === 'kraft') {
    header = (
      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>{brandRow(KR.ink)}</div>
        <div style={{ display: 'inline-block', marginTop: u(14), padding: `${u(6)}px ${u(34)}px ${u(10)}px`, border: `${u(4)}px solid ${KR.ink}`, outline: `${u(2)}px solid ${KR.ink}`, outlineOffset: u(5) }}>
          <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: u(84), lineHeight: 1.05, color: KR.ink }}>{data.title}</div>
        </div>
        {data.subtitle && <div style={{ fontWeight: 700, fontSize: u(22), letterSpacing: '0.24em', textTransform: 'uppercase', color: KR.red, marginTop: u(18) }}>{data.subtitle}</div>}
      </div>
    );
  } else if (layout === 'neon') {
    header = (
      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>{brandRow(NEON.ink)}</div>
        <div style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: u(116), lineHeight: 1.05, color: '#fff', marginTop: u(8), textShadow: glow(NEON.pink, u(10)) }}>{data.title}</div>
        {data.subtitle && <div style={{ fontFamily: BUNGEE, fontSize: u(24), letterSpacing: '0.18em', color: NEON.cyan, marginTop: u(6), textShadow: glow(NEON.cyan, u(6)) }}>{data.subtitle}</div>}
      </div>
    );
  } else if (layout === 'band') {
    header = (
      <div style={{ margin: `-${u(56)}px -${u(56)}px 0`, padding: `${u(52)}px ${u(56)}px ${u(96)}px`, background: T.main, clipPath: 'polygon(0 0, 100% 0, 100% 72%, 0 100%)', position: 'relative' }}>
        <div style={{ position: 'absolute', right: 0, bottom: 0, width: '45%', height: u(60), background: T.deep, clipPath: 'polygon(100% 0, 100% 100%, 0 100%)', opacity: 0.35 }} />
        {brandRow('#ffffff')}
        <div style={{ position: 'relative', fontWeight: 900, fontSize: u(88), lineHeight: 1, letterSpacing: '-0.02em', color: '#ffffff', marginTop: u(16), textTransform: 'uppercase' }}>{data.title}</div>
        {data.subtitle && <div style={{ position: 'relative', fontWeight: 600, fontSize: u(26), color: 'rgba(255,255,255,.88)', marginTop: u(8) }}>{data.subtitle}</div>}
      </div>
    );
  } else if (layout === 'bold') {
    header = (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: u(20) }}>
          {brandRow('#141414') || <span />}
          {data.subtitle && <span style={{ fontWeight: 700, fontSize: u(20), letterSpacing: '0.2em', textTransform: 'uppercase', color: T.main }}>{data.subtitle}</span>}
        </div>
        <div style={{ fontWeight: 900, fontSize: u(110), lineHeight: 0.95, letterSpacing: '-0.04em', color: '#141414', marginTop: u(18), textTransform: 'uppercase' }}>{data.title}</div>
        <div style={{ height: u(10), width: u(180), background: T.main, marginTop: u(18) }} />
      </div>
    );
  } else if (layout === 'enso') {
    header = (
      <div style={{ position: 'relative', textAlign: 'center' }}>
        <svg width={u(250)} height={u(250)} viewBox="0 0 200 200" style={{ position: 'absolute', left: '50%', top: u(-28), transform: 'translateX(-50%)', opacity: 0.16 }}><path d={ensoPath(100, 100, 92, 13)} fill={ZEN.ink} /></svg>
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>{brandRow(ZEN.ink)}</div>
        <div style={{ position: 'relative', fontFamily: BRUSH, fontSize: u(112), lineHeight: 1.05, color: ZEN.ink, marginTop: u(8) }}>{data.title}</div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(14), marginTop: u(8) }}>
          <span style={{ width: u(34), height: u(34), background: ZEN.red, borderRadius: u(4), boxShadow: `inset 0 0 0 ${u(4)}px ${ZEN.red}, inset 0 0 0 ${u(6)}px ${ZEN.paper}`, flex: 'none' }} />
          {data.subtitle && <span style={{ fontWeight: 600, fontSize: u(22), letterSpacing: '0.24em', textTransform: 'uppercase', color: ZEN.ink + 'b3' }}>{data.subtitle}</span>}
        </div>
      </div>
    );
  } else if (layout === 'tile') {
    header = (
      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>{brandRow(T.deep)}</div>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: u(88), lineHeight: 1.05, color: T.deep, marginTop: u(12) }}>{data.title}</div>
        <div style={{ height: u(30), width: u(30 * 7), margin: `${u(12)}px auto 0`, background: tileUri(T.main, T.soft, '#F6F0E2'), backgroundSize: `${u(30)}px ${u(30)}px` }} />
        {data.subtitle && <div style={{ fontWeight: 600, fontSize: u(22), letterSpacing: '0.22em', textTransform: 'uppercase', color: T.main, marginTop: u(12) }}>{data.subtitle}</div>}
      </div>
    );
  } else if (layout === 'retro') {
    header = (
      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>{brandRow(R70.ink)}</div>
        <svg width={u(280)} height={u(84)} viewBox="0 0 280 84" style={{ display: 'block', margin: `${u(10)}px auto 0` }}>
          {[R70.orange, R70.mustard, R70.teal, R70.paper].map((c, i) => <path key={i} d={`M${10 + i * 22} 84A${130 - i * 22} ${130 - i * 22} 0 0 1 ${270 - i * 22} 84Z`} transform={`translate(0 ${i === 0 ? 0 : 0}) scale(1 ${84 / 130})`} fill={c} />)}
        </svg>
        <div style={{ fontFamily: BUNGEE, fontSize: u(80), lineHeight: 1.05, color: R70.ink, marginTop: u(6) }}>{data.title}</div>
        {data.subtitle && <div style={{ fontWeight: 800, fontSize: u(22), letterSpacing: '0.2em', textTransform: 'uppercase', color: R70.orange, marginTop: u(8) }}>{data.subtitle}</div>}
      </div>
    );
  } else if (layout === 'cute') {
    header = (
      <div style={{ position: 'relative', textAlign: 'center' }}>
        <svg width={u(70)} height={u(70)} viewBox="0 0 70 70" style={{ position: 'absolute', left: u(30), top: u(40) }}><path d={heartPath(35, 40, 30)} fill={T.main} /><path d={heartPath(58, 12, 11)} fill="#ffffff" /></svg>
        <svg width={u(70)} height={u(70)} viewBox="0 0 70 70" style={{ position: 'absolute', right: u(30), top: u(40) }}><path d={heartPath(35, 40, 30)} fill={T.main} /><path d={heartPath(12, 12, 11)} fill="#ffffff" /></svg>
        <div style={{ display: 'flex', justifyContent: 'center' }}>{brandRow(T.deep)}</div>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: u(96), lineHeight: 1.05, color: T.main, marginTop: u(8), padding: `0 ${u(120)}px` }}>{data.title}</div>
        {data.subtitle && <div style={{ fontFamily: BALOO, fontWeight: 700, fontSize: u(28), color: T.deep, marginTop: u(2) }}>{data.subtitle}</div>}
      </div>
    );
  } else if (layout === 'chalk') {
    header = (
      <div style={{ position: 'relative', textAlign: 'center' }}>
        {brandRow('#ffffff')}
        <div style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: u(118), lineHeight: 1.05, color: '#ffffff', marginTop: u(10) }}>{data.title}</div>
        {data.subtitle && <div style={{ fontWeight: 600, fontSize: u(22), letterSpacing: '0.3em', textTransform: 'uppercase', color: T.soft, marginTop: u(6) }}>{data.subtitle}</div>}
      </div>
    );
  } else if (layout === 'cards') {
    header = (
      <div style={{ margin: `-${u(56)}px -${u(56)}px 0`, padding: `${u(52)}px ${u(56)}px ${u(46)}px`, background: `linear-gradient(135deg, ${T.main}, ${T.deep})`, borderRadius: `0 0 ${u(44)}px ${u(44)}px`, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -u(60), top: -u(80), width: u(320), height: u(320), borderRadius: '50%', background: '#ffffff14' }} />
        {brandRow('#ffffff')}
        <div style={{ position: 'relative', fontWeight: 900, fontSize: u(84), lineHeight: 1, letterSpacing: '-0.02em', color: '#ffffff', marginTop: u(18), maxWidth: '80%' }}>{data.title}</div>
        {data.subtitle && <div style={{ position: 'relative', fontWeight: 500, fontSize: u(26), color: 'rgba(255,255,255,.85)', marginTop: u(10) }}>{data.subtitle}</div>}
        <Illus id={illus[0]} size={u(170)} style={{ right: u(40), bottom: u(18) }} />
      </div>
    );
  } else if (layout === 'elegant') {
    header = (
      <div style={{ textAlign: 'center' }}>
        {brandRow(T.deep)}
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: u(92), lineHeight: 1.05, color: T.deep, marginTop: u(18) }}>{data.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(14), marginTop: u(14) }}>
          <span style={{ width: u(90), height: 2, background: T.main }} /><span style={{ width: u(12), height: u(12), background: T.main, transform: 'rotate(45deg)' }} /><span style={{ width: u(90), height: 2, background: T.main }} />
        </div>
        {data.subtitle && <div style={{ fontWeight: 500, fontSize: u(24), letterSpacing: '0.24em', textTransform: 'uppercase', color: sub, marginTop: u(14) }}>{data.subtitle}</div>}
      </div>
    );
  } else {
    header = (
      <div style={{ position: 'relative', textAlign: 'center', padding: `0 ${u(170)}px` }}>
        <Illus id={illus[0]} size={u(160)} style={{ left: 0, top: u(40), transform: 'rotate(-10deg)' }} />
        <Illus id={illus[1]} size={u(160)} style={{ right: 0, top: u(40), transform: 'rotate(10deg)' }} />
        <div style={{ display: 'flex', justifyContent: 'center' }}>{brandRow(T.deep)}</div>
        <div style={{ fontWeight: 900, fontSize: u(92), lineHeight: 1, letterSpacing: '-0.03em', color: T.deep, marginTop: u(16) }}>{data.title}</div>
        {data.subtitle && <div style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: u(50), color: T.main, marginTop: u(6) }}>{data.subtitle}</div>}
      </div>
    );
  }

  const footer = (brand.contact || data.note) && (
    <div style={{ flex: 'none', marginTop: u(22), display: 'flex', flexWrap: 'wrap', justifyContent: layout === 'elegant' || layout === 'chalk' || layout === 'enso' || layout === 'tile' || layout === 'cute' || layout === 'kraft' || layout === 'neon' ? 'center' : 'space-between', gap: `${u(6)}px ${u(24)}px`, fontWeight: 600, fontSize: u(21), color: sub, textAlign: 'center' }}>
      {brand.contact && <span>{brand.contact}</span>}
      {data.note && <span style={{ fontStyle: 'italic', fontWeight: 500 }}>{data.note}</span>}
    </div>
  );

  const bodyStyle: CSSProperties = {
    flex: '1 1 auto', minHeight: 0, overflow: 'hidden', marginTop: u(layout === 'cards' ? 30 : 26),
    display: 'flex', alignItems: 'flex-start', gap: u(layout === 'cards' ? 22 : 44),
    ...(layout === 'menu' ? { background: '#ffffff', borderRadius: u(32), border: `2px solid ${T.soft}`, padding: `${u(30)}px ${u(36)}px ${u(6)}px`, boxShadow: `0 ${u(18)}px ${u(40)}px ${T.main}14` } : {}),
    ...(layout === 'tile' ? { background: '#ffffff', border: `2px solid ${T.soft}`, padding: `${u(26)}px ${u(32)}px ${u(4)}px` } : {}),
    ...(layout === 'kraft' ? { background: KR.card, padding: `${u(28)}px ${u(34)}px ${u(6)}px`, boxShadow: `0 ${u(10)}px ${u(24)}px #3B271633`, transform: 'rotate(-0.4deg)' } : {}),
    ...(layout === 'neon' ? { border: `${u(3)}px solid ${NEON.cyan}`, borderRadius: u(28), boxShadow: `${glow(NEON.cyan, u(8))}, inset ${glow(NEON.cyan, u(6))}`, padding: `${u(28)}px ${u(34)}px ${u(6)}px` } : {}),
    ...(layout === 'elegant' ? { padding: `0 ${u(cols === 1 ? 70 : 10)}px` } : {}),
  };

  return (
    <div style={{ width: A.w, height: A.h, boxSizing: 'border-box', padding: u(56), position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: bg, fontFamily: B, color: ink }}>
      {layout === 'enso' && <svg width={u(420)} height={u(420)} viewBox="0 0 200 200" style={{ position: 'absolute', right: u(-90), bottom: u(-90), opacity: 0.07 }}><path d={ensoPath(100, 100, 92, 14)} fill={ZEN.ink} /></svg>}
      {layout === 'tile' && ['top', 'bottom'].map((e) => <div key={e} style={{ position: 'absolute', left: 0, right: 0, [e]: 0, height: u(28), background: tileUri(T.main, T.soft, '#F6F0E2'), backgroundSize: `${u(28)}px ${u(28)}px` }} />)}
      {layout === 'tile' && ['left', 'right'].map((e) => <div key={e} style={{ position: 'absolute', top: 0, bottom: 0, [e]: 0, width: u(28), background: tileUri(T.main, T.soft, '#F6F0E2'), backgroundSize: `${u(28)}px ${u(28)}px` }} />)}
      {layout === 'retro' && [R70.teal, R70.mustard, R70.orange].map((c, i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, bottom: u(i * 11), height: u(11), background: c }} />)}
      {layout === 'retro' && [R70.orange, R70.mustard, R70.teal].map((c, i) => <div key={`t${i}`} style={{ position: 'absolute', left: 0, right: 0, top: u(i * 7), height: u(7), background: c }} />)}
      {layout === 'cute' && <svg width={A.w} height={u(24)} viewBox={`0 0 ${A.w} ${u(24)}`} style={{ position: 'absolute', left: 0, bottom: 0 }}><path d={Array.from({ length: Math.ceil(A.w / u(40)) + 1 }, (_, i) => `M${i * u(40)} ${u(24)}A${u(20)} ${u(20)} 0 0 1 ${(i + 1) * u(40)} ${u(24)}Z`).join('')} fill={T.soft} /></svg>}
      {layout === 'kraft' && <svg width={u(112)} height={u(112)} viewBox="0 0 100 100" style={{ position: 'absolute', left: u(26), top: u(22), transform: 'rotate(-14deg)', opacity: 0.55 }}><circle cx="50" cy="50" r="46" fill="none" stroke={KR.red} strokeWidth="3" /><circle cx="50" cy="50" r="38" fill="none" stroke={KR.red} strokeWidth="1.5" strokeDasharray="3 3" /><text x="50" y="56" textAnchor="middle" fontFamily="Be Vietnam Pro" fontWeight="900" fontSize="12" fill={KR.red}>HANDMADE</text></svg>}
      {layout === 'chalk' && <div style={{ position: 'absolute', inset: u(26), border: `${u(3)}px dashed rgba(255,255,255,.18)`, borderRadius: u(22), pointerEvents: 'none' }} />}
      {layout === 'chalk' && <><Illus id={illus[0]} size={u(130)} style={{ left: u(50), top: u(44), transform: 'rotate(-12deg)' }} /><Illus id={illus[1]} size={u(130)} style={{ right: u(50), top: u(44), transform: 'rotate(12deg)' }} /></>}
      <div style={{ flex: 'none', position: 'relative' }}>{header}</div>
      <div ref={bodyRef} data-pl-body style={bodyStyle}>
        {splitColumns(data.sections, cols).map((col, ci) => (
          <div key={ci} data-pl-col style={{ flex: '1 1 0', minWidth: 0 }}>
            {col.map((sec, i) => <Section key={i} s={s} sec={sec} t={tok} />)}
          </div>
        ))}
      </div>
      {footer}
    </div>
  );
}
