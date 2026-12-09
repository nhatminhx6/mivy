'use client';
// Hộp đèn quảng cáo: 1 engine SVG (đơn vị mm) = LOẠI × BỐ CỤC × BẢNG MÀU × FONT × NGÀNH. Render code 100%.
// 3 loại: hộp đèn vẫy TRÒN (2 mặt, treo tay đỡ chữ L), hộp đèn CHỮ NHẬT gắn tường (1 mặt, mica hút nổi),
// hộp đèn ĐỨNG vỉa hè (2 mặt, bạt căng, đế bánh xe). Chữ đo bằng canvas (font thật) → co/xuống dòng cho vừa
// vùng an toàn; mặt tròn thì mỗi dòng phải lọt dây cung tại độ cao của nó (không lòi ra ngoài vòng).
// 3 chế độ vẽ:
//  - 'preview': mặt hộp đèn + viền khung (xem phẳng)
//  - 'print'  : FILE IN đúng khổ + lề xén; cut=true thêm lớp CutContour (đường cắt tròn / chữ nhật)
//  - 'tex'    : nguồn texture 3D (đúng khổ, không lề, không viền)

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

export type LBKind = 'round' | 'wall' | 'stand';
export type LBMode = 'preview' | 'print' | 'tex';
export type LBBack = 'same' | 'info';
export type LBLight = 'white' | 'warm';

export const LB_KINDS: { id: LBKind; name: string; sub: string; faces: number }[] = [
  { id: 'round', name: 'Hộp đèn vẫy tròn', sub: '2 mặt · treo tay đỡ chữ L', faces: 2 },
  { id: 'wall', name: 'Hộp đèn chữ nhật gắn tường', sub: '1 mặt · mica hút nổi', faces: 1 },
  { id: 'stand', name: 'Hộp đèn đứng vỉa hè', sub: '2 mặt · bạt căng · bánh xe', faces: 2 },
];
export const lbKind = (k: LBKind) => LB_KINDS.find((x) => x.id === k)!;

export interface LBSize { id: string; kind: LBKind; name: string; wMm: number; hMm: number; dMm: number }
export const LB_SIZES: LBSize[] = [
  { id: 'r40', kind: 'round', name: 'Ø40 cm', wMm: 400, hMm: 400, dMm: 120 },
  { id: 'r50', kind: 'round', name: 'Ø50 cm', wMm: 500, hMm: 500, dMm: 140 },
  { id: 'r60', kind: 'round', name: 'Ø60 cm', wMm: 600, hMm: 600, dMm: 160 },
  { id: 'w60', kind: 'wall', name: '60 × 40 cm', wMm: 600, hMm: 400, dMm: 100 },
  { id: 'w80', kind: 'wall', name: '80 × 50 cm', wMm: 800, hMm: 500, dMm: 100 },
  { id: 'w100', kind: 'wall', name: '100 × 60 cm', wMm: 1000, hMm: 600, dMm: 110 },
  { id: 'w120', kind: 'wall', name: '120 × 60 cm', wMm: 1200, hMm: 600, dMm: 120 },
  { id: 's40', kind: 'stand', name: '40 × 60 cm (dày 15)', wMm: 400, hMm: 600, dMm: 150 },
  { id: 's50', kind: 'stand', name: '50 × 80 cm (dày 15)', wMm: 500, hMm: 800, dMm: 150 },
];
export const lbSize = (id: string) => LB_SIZES.find((s) => s.id === id) || LB_SIZES[0];
export const sizesOf = (k: LBKind) => LB_SIZES.filter((s) => s.kind === k);
export const LB_BLEED_MM = 5;

export const LB_MATERIALS: { id: string; kind: LBKind[]; name: string; note: string; order: string; gloss: boolean }[] = [
  { id: 'mica-hut', kind: ['round', 'wall'], name: 'Mica hút nổi', note: 'Mặt mica trắng sữa in UV, chữ & logo hút nổi 5–10mm — đẹp, bền ngoài trời', order: 'Hộp đèn mica hút nổi', gloss: true },
  { id: 'mica-phang', kind: ['round', 'wall', 'stand'], name: 'Mica phẳng in UV', note: 'Mặt mica phẳng in UV trực tiếp — rẻ hơn hút nổi, giao nhanh', order: 'Hộp đèn mica hút nổi', gloss: true },
  { id: 'bat', kind: ['wall', 'stand'], name: 'Bạt căng xuyên sáng', note: 'Bạt hiflex xuyên sáng căng khung nhôm/sắt — thay mặt dễ, giá tốt', order: 'Hộp đèn bạt căng 2 mặt', gloss: false },
];
export const materialsOf = (k: LBKind) => LB_MATERIALS.filter((m) => m.kind.includes(k));
export const lbMaterial = (id: string) => LB_MATERIALS.find((m) => m.id === id) || LB_MATERIALS[0];
export const LB_LIGHTS: { id: LBLight; name: string; color: string }[] = [
  { id: 'white', name: 'LED trắng 6500K', color: '#FFFFFF' },
  { id: 'warm', name: 'LED vàng ấm 3000K', color: '#FFE4B8' },
];

export interface LBFont { id: string; name: string; family: string; weight: number; upper: boolean }
export const LB_FONTS: LBFont[] = [
  { id: 'bvp', name: 'Be Vietnam', family: 'Be Vietnam Pro', weight: 800, upper: true },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weight: 800, upper: true },
  { id: 'oswald', name: 'Oswald', family: 'Oswald', weight: 700, upper: true },
  { id: 'baloo', name: 'Baloo', family: 'Baloo 2', weight: 800, upper: false },
  { id: 'playfair', name: 'Playfair', family: 'Playfair Display', weight: 800, upper: false },
  { id: 'lobster', name: 'Lobster', family: 'Lobster', weight: 400, upper: false },
  { id: 'brush', name: 'Bút lông', family: 'Mansalva', weight: 400, upper: false },
  { id: 'bungee', name: 'Bungee', family: 'Bungee', weight: 400, upper: true },
];
export const lbFont = (id: string) => LB_FONTS.find((f) => f.id === id) || LB_FONTS[0];
const BODY = 'Be Vietnam Pro';
// chỉ font có TTF ở /public/fonts → file in outline chữ được
export const LB_FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;800&family=Montserrat:wght@800&family=Oswald:wght@700&family=Baloo+2:wght@800&family=Playfair+Display:wght@800&family=Lobster&family=Mansalva&family=Bungee&display=swap');`;

export function useLBFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-lb-fonts') as HTMLLinkElement | null;
    const sheet = new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) {
        link = document.createElement('link'); link.id = 'mivy-lb-fonts'; link.rel = 'stylesheet';
        link.href = LB_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link);
      }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    const probe = [...LB_FONTS.map((f) => `${f.weight} 60px "${f.family}"`), `600 40px "${BODY}"`];
    sheet.then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ỐẾỀẦ ăâêôơưđ Aa 0123')))).catch(() => null).then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

// bg: nền mặt đèn · fg: chữ chính · acc: màu nhấn · onAcc: chữ trên nền nhấn · sub: chữ phụ · frame: màu khung
export interface LBPalette { id: string; name: string; bg: string; fg: string; acc: string; onAcc: string; sub: string; frame: string; acc2?: string }
export const LB_PALETTES: LBPalette[] = [
  { id: 'coffee', name: 'Nâu cà phê', bg: '#3B2416', fg: '#FFF3E0', acc: '#E8A54B', onAcc: '#2B170C', sub: '#F2D3A8', frame: '#1C1C1C' },
  { id: 'cream', name: 'Kem · đỏ', bg: '#FFF6E6', fg: '#4A2C17', acc: '#C0392B', onAcc: '#FFFFFF', sub: '#7A5236', frame: '#2A2A2A' },
  { id: 'pink', name: 'Hồng spa', bg: '#FCE7EC', fg: '#8E2C4F', acc: '#C99A2E', onAcc: '#FFFFFF', sub: '#A2506E', frame: '#E8E8E8' },
  { id: 'barber', name: 'Barber', bg: '#FFFFFF', fg: '#1C2A5A', acc: '#C8102E', onAcc: '#FFFFFF', sub: '#1C2A5A', frame: '#1C1C1C', acc2: '#1C2A5A' },
  { id: 'pharma', name: 'Xanh nhà thuốc', bg: '#0E8A4E', fg: '#FFFFFF', acc: '#FFFFFF', onAcc: '#0E8A4E', sub: '#E3FFF0', frame: '#E8E8E8' },
  { id: 'pho', name: 'Đỏ phở', bg: '#B71C1C', fg: '#FFE082', acc: '#FFE082', onAcc: '#8E1414', sub: '#FFF3D6', frame: '#1C1C1C' },
  { id: 'tea', name: 'Trà sữa', bg: '#F6E7CF', fg: '#5B3A29', acc: '#4E9F6E', onAcc: '#FFFFFF', sub: '#7B5A46', frame: '#F2F2F2' },
  { id: 'navy', name: 'Navy · cam', bg: '#14213D', fg: '#FFFFFF', acc: '#FCA311', onAcc: '#14213D', sub: '#C9D3E6', frame: '#1C1C1C' },
  { id: 'black', name: 'Đen · vàng', bg: '#121212', fg: '#FFFFFF', acc: '#F5C518', onAcc: '#121212', sub: '#D8D8D8', frame: '#1C1C1C' },
  { id: 'yellow', name: 'Vàng bánh mì', bg: '#FFD23F', fg: '#2A1A0A', acc: '#D7263D', onAcc: '#FFFFFF', sub: '#5A3A12', frame: '#1C1C1C' },
  { id: 'inkpaper', name: 'Giấy dó mực', bg: '#F3EBDA', fg: '#1E1A17', acc: '#A8262B', onAcc: '#FFFFFF', sub: '#5A4C3E', frame: '#2A2A2A' },
  { id: 'tileblue', name: 'Gạch bông xanh', bg: '#F4EEE0', fg: '#1F4E79', acc: '#1F4E79', onAcc: '#FFFFFF', sub: '#4A5F7A', frame: '#2A2A2A', acc2: '#D9A441' },
  { id: 'retro70', name: 'Retro 70s', bg: '#F3E6CF', fg: '#3A2418', acc: '#E8603C', onAcc: '#FFFFFF', sub: '#7A5236', frame: '#2A2A2A', acc2: '#F2B33D' },
  { id: 'candy', name: 'Kẹo ngọt', bg: '#FDE7EE', fg: '#5B2340', acc: '#E2557A', onAcc: '#FFFFFF', sub: '#8A4A68', frame: '#E8E8E8', acc2: '#F29E1F' },
  { id: 'mint', name: 'Bạc hà', bg: '#E6F6EF', fg: '#0F4D3D', acc: '#17876B', onAcc: '#FFFFFF', sub: '#3F6F61', frame: '#E8E8E8' },
  { id: 'ocean', name: 'Biển đêm', bg: '#0E2F4A', fg: '#FFFFFF', acc: '#F2B544', onAcc: '#0E2F4A', sub: '#BFD3E3', frame: '#1C1C1C' },
  { id: 'coral', name: 'San hô', bg: '#FFF1EC', fg: '#5A1E12', acc: '#E8553A', onAcc: '#FFFFFF', sub: '#8A5A4C', frame: '#2A2A2A' },
  { id: 'lavender', name: 'Oải hương', bg: '#F1ECF9', fg: '#3A2B5C', acc: '#7D5BB8', onAcc: '#FFFFFF', sub: '#6B5C8A', frame: '#E8E8E8' },
];
export const lbPalette = (id: string) => LB_PALETTES.find((p) => p.id === id) || LB_PALETTES[0];

export type LBIndustry = 'cafe' | 'spa' | 'toc' | 'thuoc' | 'pho' | 'trasua' | 'banhmi';
export const LB_INDUSTRIES: { id: LBIndustry; name: string }[] = [
  { id: 'cafe', name: 'Cà phê' }, { id: 'spa', name: 'Spa · nail' }, { id: 'toc', name: 'Cắt tóc' }, { id: 'thuoc', name: 'Nhà thuốc' },
  { id: 'pho', name: 'Phở · quán ăn' }, { id: 'trasua', name: 'Trà sữa' }, { id: 'banhmi', name: 'Bánh mì' },
];

export type LBData = Record<string, string>;
const SAMPLES: Record<LBIndustry, LBData> = {
  cafe: { brand: 'An Khang', category: 'Cà phê', tagline: 'Rang xay nguyên chất', hotline: '0909 123 456', extra: 'Mở cửa 6:00 – 22:00\nWifi miễn phí' },
  spa: { brand: 'Thu Hà', category: 'Spa & Nail', tagline: 'Chăm sóc da chuẩn y khoa', hotline: '0938 222 333', extra: 'Gội đầu dưỡng sinh\nNail · Mi · Facial' },
  toc: { brand: 'Quốc Bảo', category: 'Cắt tóc nam', tagline: 'Cắt · Gội · Cạo mặt', hotline: '0912 456 789', extra: 'Cắt tóc · Gội đầu\nCạo mặt · Ráy tai' },
  thuoc: { brand: 'Gia Khánh', category: 'Nhà thuốc', tagline: 'Dược sĩ tư vấn tận tâm', hotline: '028 3822 1234', extra: 'Thuốc theo đơn\nThực phẩm chức năng' },
  pho: { brand: 'Bà Tư', category: 'Phở bò', tagline: 'Gia truyền Nam Định', hotline: '0903 777 888', extra: 'Phở tái · Phở chín\nPhở đặc biệt' },
  trasua: { brand: 'Mây', category: 'Trà sữa', tagline: 'Trân châu nấu mỗi ngày', hotline: '0977 456 123', extra: 'Trà sữa · Trà trái cây\nSữa tươi trân châu' },
  banhmi: { brand: 'Cô Ba', category: 'Bánh mì', tagline: 'Nóng giòn mỗi sáng', hotline: '0905 321 654', extra: 'Bánh mì thịt · Xíu mại\nỐp la · Chả cá' },
};
export const sampleData = (ind: LBIndustry): LBData => ({ ...SAMPLES[ind] });
export interface LBField { key: string; label: string; ph?: string; multiline?: boolean; half?: boolean }
export const LB_FIELDS: LBField[] = [
  { key: 'brand', label: 'Tên quán (to nhất)', ph: 'An Khang', half: true },
  { key: 'category', label: 'Ngành (CÀ PHÊ, SPA, NHÀ THUỐC…)', ph: 'Cà phê', half: true },
  { key: 'tagline', label: 'Câu phụ', ph: 'Rang xay nguyên chất' },
  { key: 'hotline', label: 'Hotline', ph: '0909 123 456', half: true },
  { key: 'extra', label: 'Dịch vụ / giờ mở cửa (mặt sau, hộp đứng — mỗi dòng 1 ý)', ph: 'Mở cửa 6:00 – 22:00', multiline: true },
];

export type LBDeco = 'plain' | 'dots' | 'stripes' | 'double' | 'enso' | 'tile' | 'retro' | 'cute';
/** phong cách = hoạ tiết riêng (vành/dải trang trí) + font + màu */
export const LB_STYLES: { id: LBDeco; name: string }[] = [
  { id: 'enso', name: 'Thư pháp' }, { id: 'tile', name: 'Gạch bông' }, { id: 'retro', name: 'Retro 70s' }, { id: 'cute', name: 'Dễ thương' },
];
const heartD = (x: number, y: number, s2: number) => `M${x} ${y + s2 * 0.35}C${x - s2 * 0.9} ${y - s2 * 0.2} ${x - s2 * 0.45} ${y - s2 * 0.85} ${x} ${y - s2 * 0.35}C${x + s2 * 0.45} ${y - s2 * 0.85} ${x + s2 * 0.9} ${y - s2 * 0.2} ${x} ${y + s2 * 0.35}Z`;
const tileD = (x: number, y: number, t: number) => { const m = t / 2; return `M${x} ${y}h${t}v${t}h${-t}Z M${x + m} ${y + t * 0.13}L${x + t * 0.87} ${y + m}L${x + m} ${y + t * 0.87}L${x + t * 0.13} ${y + m}Z`; };
/** dải trang trí ngang (mặt chữ nhật) trong [x0..x1] × [y..y+h] */
function styleStrip(deco: LBDeco, p: LBPalette, x0: number, x1: number, y: number, h: number, key: string): ReactNode[] {
  const out: ReactNode[] = [], w = x1 - x0, a2 = p.acc2 || p.acc;
  if (deco === 'tile') {
    const t = h * 0.9, n = Math.max(3, Math.floor(w / (t * 1.12))), gx = (w - n * t) / Math.max(1, n - 1);
    for (let i = 0; i < n; i++) { const x = x0 + i * (t + gx); out.push(<path key={`${key}t${i}`} fillRule="evenodd" d={tileD(x, y + h * 0.05, t)} fill={p.acc} />, <circle key={`${key}d${i}`} cx={x + t / 2} cy={y + h * 0.05 + t / 2} r={t * 0.13} fill={a2} />); }
  } else if (deco === 'retro') {
    [p.acc, a2, p.fg].forEach((c, i) => out.push(<rect key={`${key}r${i}`} x={x0} y={y + i * h * 0.36} width={w} height={h * 0.24} fill={c} />));
  } else if (deco === 'cute') {
    const rr = h * 0.28, n = Math.max(4, Math.floor(w / (rr * 2))), xs = x0 + (w - n * rr * 2) / 2; let d = `M${xs} ${y + h * 0.65}`;
    for (let i = 0; i < n; i++) d += `a${rr} ${rr} 0 0 1 ${rr * 2} 0`;
    out.push(<path key={`${key}sc`} d={d} fill="none" stroke={p.acc} strokeWidth={h * 0.14} strokeLinecap="round" />);
  } else if (deco === 'enso') {
    out.push(<path key={`${key}br`} d={`M${x0} ${y + h * 0.6}Q${x0 + w * 0.3} ${y + h * 0.2} ${x0 + w * 0.55} ${y + h * 0.5}T${x1} ${y + h * 0.45}`} fill="none" stroke={p.fg} strokeWidth={h * 0.22} strokeLinecap="round" />);
    out.push(<rect key={`${key}seal`} x={x1 - h * 0.9} y={y + h * 0.75} width={h * 0.7} height={h * 0.7} fill={p.acc} />);
  }
  return out;
}
const STYLE_DECOS: LBDeco[] = ['enso', 'tile', 'retro', 'cute'];
export interface LBLayout { id: string; kind: LBKind; name: string }
export const LB_LAYOUTS: LBLayout[] = [
  { id: 'ring', kind: 'round', name: 'Vành màu' },
  { id: 'icon', kind: 'round', name: 'Biểu tượng lớn' },
  { id: 'split', kind: 'round', name: 'Chia đôi' },
  { id: 'left', kind: 'wall', name: 'Logo trái' },
  { id: 'center', kind: 'wall', name: 'Giữa + dải hotline' },
  { id: 'band', kind: 'wall', name: 'Dải ngành trên' },
  { id: 'stack', kind: 'stand', name: 'Xếp dọc' },
  { id: 'half', kind: 'stand', name: 'Nửa trên màu' },
];

export interface LBSpec {
  kind: LBKind; layout: string; palette: string; font: string; industry: LBIndustry; deco: LBDeco;
  size: string; material: string; light: LBLight; back: LBBack;
}
export interface LBTemplate { id: string; name: string; spec: LBSpec }
const T = (id: string, name: string, kind: LBKind, layout: string, palette: string, font: string, industry: LBIndustry, deco: LBDeco = 'plain'): LBTemplate => ({
  id, name,
  spec: { kind, layout, palette, font, industry, deco, size: sizesOf(kind)[kind === 'round' ? 1 : 0].id, material: kind === 'stand' ? 'bat' : 'mica-hut', light: 'white', back: 'same' },
});
export const LB_TEMPLATES: LBTemplate[] = [
  T('r-cafe', 'Cà phê · vành vàng', 'round', 'ring', 'coffee', 'lobster', 'cafe', 'dots'),
  T('r-toc', 'Cắt tóc · sọc barber', 'round', 'ring', 'barber', 'oswald', 'toc', 'stripes'),
  T('r-spa', 'Spa · hoa sen', 'round', 'icon', 'pink', 'playfair', 'spa', 'double'),
  T('r-thuoc', 'Nhà thuốc · chữ thập', 'round', 'split', 'pharma', 'bvp', 'thuoc'),
  T('r-trasua', 'Trà sữa · ly trân châu', 'round', 'icon', 'tea', 'baloo', 'trasua', 'dots'),
  T('r-pho', 'Phở · chia đôi đỏ', 'round', 'split', 'pho', 'montserrat', 'pho'),
  T('w-pho', 'Phở bò · dải ngành', 'wall', 'band', 'pho', 'montserrat', 'pho'),
  T('w-cafe', 'Cà phê · logo trái', 'wall', 'left', 'coffee', 'lobster', 'cafe'),
  T('w-thuoc', 'Nhà thuốc · giữa', 'wall', 'center', 'pharma', 'bvp', 'thuoc'),
  T('w-banhmi', 'Bánh mì · logo trái', 'wall', 'left', 'yellow', 'baloo', 'banhmi'),
  T('s-trasua', 'Trà sữa · xếp dọc', 'stand', 'stack', 'tea', 'baloo', 'trasua', 'dots'),
  T('s-toc', 'Cắt tóc · nửa trên', 'stand', 'half', 'navy', 'oswald', 'toc'),
  T('s-cafe', 'Cà phê · xếp dọc', 'stand', 'stack', 'black', 'montserrat', 'cafe'),
  T('r-banhmi', 'Bánh mì · vành vàng', 'round', 'ring', 'yellow', 'baloo', 'banhmi', 'dots'),
  T('r-cafe-cream', 'Cà phê · kem chia đôi', 'round', 'split', 'cream', 'playfair', 'cafe'),
  T('r-toc-navy', 'Cắt tóc · navy biểu tượng', 'round', 'icon', 'navy', 'oswald', 'toc', 'double'),
  T('r-spa-black', 'Spa · đen vành', 'round', 'ring', 'black', 'playfair', 'spa', 'double'),
  T('w-spa', 'Spa · logo trái hồng', 'wall', 'left', 'pink', 'playfair', 'spa'),
  T('w-toc', 'Cắt tóc · sọc barber', 'wall', 'band', 'barber', 'oswald', 'toc', 'stripes'),
  T('w-trasua', 'Trà sữa · dải ngành', 'wall', 'band', 'tea', 'baloo', 'trasua', 'dots'),
  T('w-cafe-black', 'Cà phê · đen giữa', 'wall', 'center', 'black', 'montserrat', 'cafe'),
  T('w-pho-cream', 'Phở · kem logo trái', 'wall', 'left', 'cream', 'playfair', 'pho'),
  T('s-thuoc', 'Nhà thuốc · xếp dọc', 'stand', 'stack', 'pharma', 'bvp', 'thuoc'),
  T('s-pho', 'Phở · nửa trên', 'stand', 'half', 'pho', 'montserrat', 'pho'),
  T('s-spa', 'Spa · xếp dọc hồng', 'stand', 'stack', 'pink', 'playfair', 'spa', 'double'),
  T('s-banhmi', 'Bánh mì · nửa trên', 'stand', 'half', 'yellow', 'baloo', 'banhmi'),
  T('s-toc-barber', 'Cắt tóc · xếp dọc sọc', 'stand', 'stack', 'barber', 'oswald', 'toc', 'stripes'),
  T('st-enso-tra', 'Thư pháp · quán trà', 'round', 'icon', 'inkpaper', 'brush', 'cafe', 'enso'),
  T('st-tile-pho', 'Gạch bông · phở', 'round', 'icon', 'tileblue', 'playfair', 'pho', 'tile'),
  T('st-retro-toc', 'Retro · tiệm tóc', 'round', 'icon', 'retro70', 'bungee', 'toc', 'retro'),
  T('st-cute-trasua', 'Dễ thương · trà sữa', 'round', 'icon', 'candy', 'baloo', 'trasua', 'cute'),
  T('st-enso-spa', 'Thư pháp · spa', 'wall', 'center', 'inkpaper', 'brush', 'spa', 'enso'),
  T('st-tile-banhmi', 'Gạch bông · bánh mì', 'wall', 'center', 'tileblue', 'playfair', 'banhmi', 'tile'),
  T('st-retro-cafe', 'Retro · cà phê', 'stand', 'stack', 'retro70', 'bungee', 'cafe', 'retro'),
  T('st-cute-banhmi', 'Dễ thương · tiệm bánh', 'stand', 'stack', 'candy', 'baloo', 'banhmi', 'cute'),
  T('st-tile-cafe', 'Gạch bông · cà phê', 'round', 'icon', 'tileblue', 'playfair', 'cafe', 'tile'),
  T('st-enso-pho', 'Thư pháp · phở', 'stand', 'stack', 'inkpaper', 'brush', 'pho', 'enso'),
  T('st-tile-spa', 'Gạch bông · spa', 'round', 'icon', 'tileblue', 'playfair', 'spa', 'tile'),
  T('st-retro-banhmi', 'Retro · bánh mì', 'wall', 'center', 'retro70', 'bungee', 'banhmi', 'retro'),
  T('st-cute-cafe', 'Dễ thương · cà phê', 'round', 'icon', 'candy', 'baloo', 'cafe', 'cute'),
  T('st-enso-toc', 'Thư pháp · tiệm tóc', 'round', 'icon', 'inkpaper', 'brush', 'toc', 'enso'),
  T('st-tile-trasua', 'Gạch bông · trà sữa', 'stand', 'stack', 'tileblue', 'playfair', 'trasua', 'tile'),
  T('st-retro-pho', 'Retro · phở', 'round', 'icon', 'retro70', 'bungee', 'pho', 'retro'),
  T('st-cute-spa', 'Dễ thương · spa', 'wall', 'center', 'candy', 'baloo', 'spa', 'cute'),
  T('m60-r-trasua-mint-0', 'Trà sữa · vành bạc hà', 'round', 'ring', 'mint', 'baloo', 'trasua', 'dots'),
  T('m60-r-cafe-ocean-1', 'Cà phê · biển đêm', 'round', 'icon', 'ocean', 'playfair', 'cafe', 'double'),
  T('m60-r-banhmi-coral-2', 'Bánh mì · san hô', 'round', 'split', 'coral', 'montserrat', 'banhmi', 'plain'),
  T('m60-r-spa-lavender-3', 'Spa · thư pháp tím', 'round', 'ring', 'lavender', 'playfair', 'spa', 'enso'),
  T('m60-r-thuoc-mint-4', 'Nhà thuốc · bạc hà', 'round', 'icon', 'mint', 'bvp', 'thuoc', 'plain'),
  T('m60-r-toc-ocean-5', 'Cắt tóc · biển đêm', 'round', 'ring', 'ocean', 'oswald', 'toc', 'stripes'),
  T('m60-w-pho-coral-6', 'Phở · gạch bông san hô', 'wall', 'left', 'coral', 'baloo', 'pho', 'tile'),
  T('m60-w-spa-lavender-7', 'Spa · oải hương', 'wall', 'center', 'lavender', 'playfair', 'spa', 'plain'),
  T('m60-w-cafe-ocean-8', 'Cà phê · retro biển', 'wall', 'band', 'ocean', 'montserrat', 'cafe', 'retro'),
  T('m60-w-trasua-mint-9', 'Trà sữa · dễ thương', 'wall', 'left', 'mint', 'baloo', 'trasua', 'cute'),
  T('m60-w-banhmi-coral-10', 'Bánh mì · chấm san hô', 'wall', 'center', 'coral', 'oswald', 'banhmi', 'dots'),
  T('m60-w-thuoc-mint-11', 'Nhà thuốc · dải bạc hà', 'wall', 'band', 'mint', 'bvp', 'thuoc', 'plain'),
  T('m60-s-toc-ocean-12', 'Cắt tóc · đứng biển', 'stand', 'stack', 'ocean', 'playfair', 'toc', 'plain'),
  T('m60-s-trasua-coral-13', 'Trà sữa · nửa san hô', 'stand', 'half', 'coral', 'baloo', 'trasua', 'cute'),
  T('m60-s-spa-lavender-14', 'Spa · gạch bông tím', 'stand', 'stack', 'lavender', 'playfair', 'spa', 'tile'),
  T('m60-s-pho-mint-15', 'Phở · retro bạc hà', 'stand', 'half', 'mint', 'montserrat', 'pho', 'retro'),
  T('m76-r-banhmi-yellow-0', 'Bánh mì · vành vàng', 'round', 'ring', 'yellow', 'baloo', 'banhmi', 'dots'),
  T('m76-r-spa-lavender-1', 'Nail · chia đôi tím', 'round', 'split', 'lavender', 'playfair', 'spa', 'double'),
  T('m76-r-toc-navy-2', 'Barber · chia đôi navy', 'round', 'split', 'navy', 'oswald', 'toc', 'stripes'),
  T('m76-r-cafe-black-3', 'Cà phê · biểu tượng đen', 'round', 'icon', 'black', 'montserrat', 'cafe', 'plain'),
  T('m76-r-trasua-coral-4', 'Trà sữa · vành san hô', 'round', 'ring', 'coral', 'baloo', 'trasua', 'cute'),
  T('m76-r-pho-tileblue-5', 'Phở · vành gạch bông', 'round', 'ring', 'tileblue', 'playfair', 'pho', 'tile'),
  T('m76-w-trasua-candy-6', 'Trà sữa · dải kẹo ngọt', 'wall', 'band', 'candy', 'baloo', 'trasua', 'cute'),
  T('m76-w-toc-navy-7', 'Cắt tóc · logo trái navy', 'wall', 'left', 'navy', 'oswald', 'toc', 'stripes'),
  T('m76-w-spa-lavender-8', 'Spa · dải tím', 'wall', 'band', 'lavender', 'playfair', 'spa', 'double'),
  T('m76-w-banhmi-retro70-9', 'Bánh mì · logo trái retro', 'wall', 'left', 'retro70', 'bungee', 'banhmi', 'retro'),
  T('m76-w-cafe-ocean-10', 'Cà phê · giữa xanh biển', 'wall', 'center', 'ocean', 'lobster', 'cafe', 'plain'),
  T('m76-w-pho-yellow-11', 'Phở · giữa vàng', 'wall', 'center', 'yellow', 'montserrat', 'pho', 'plain'),
  T('m76-s-banhmi-yellow-12', 'Bánh mì · xếp dọc vàng', 'stand', 'stack', 'yellow', 'baloo', 'banhmi', 'dots'),
  T('m76-s-thuoc-pharma-13', 'Nhà thuốc · nửa trên xanh', 'stand', 'half', 'pharma', 'bvp', 'thuoc', 'plain'),
  T('m76-s-cafe-inkpaper-14', 'Cà phê · nửa trên thư pháp', 'stand', 'half', 'inkpaper', 'brush', 'cafe', 'enso'),
  T('m76-s-toc-barber-15', 'Cắt tóc · nửa trên barber', 'stand', 'half', 'barber', 'oswald', 'toc', 'stripes'),
  T('m92-w-thuoc-mint-11-tea-1', 'Nhà thuốc · dải trà sữa', 'wall', 'band', 'tea', 'bvp', 'thuoc', 'plain'),
  T('m92-s-trasua-coral-13-lavender-2', 'Trà sữa · nửa oải hương', 'stand', 'half', 'lavender', 'baloo', 'trasua', 'cute'),
  T('m92-w-toc-candy-3', 'Cắt tóc · sọc kẹo ngọt', 'wall', 'band', 'candy', 'oswald', 'toc', 'stripes'),
  T('m92-r-thuoc-mint-4-pink-4', 'Nhà thuốc · hồng spa', 'round', 'icon', 'pink', 'bvp', 'thuoc', 'plain'),
  T('m92-r-toc-tea-5', 'Cắt tóc · sọc trà sữa', 'round', 'ring', 'tea', 'oswald', 'toc', 'stripes'),
  T('m92-s-toc-barber-15-pink-6', 'Cắt tóc · nửa trên hồng spa', 'stand', 'half', 'pink', 'oswald', 'toc', 'stripes'),
  T('m92-w-spa-lavender-7-mint-7', 'Spa · bạc hà', 'wall', 'center', 'mint', 'playfair', 'spa', 'plain'),
  T('m92-r-toc-coffee-8', 'Cắt tóc · sọc nâu cà phê', 'round', 'ring', 'coffee', 'oswald', 'toc', 'stripes'),
  T('m92-w-trasua-candy-6-tileblue-9', 'Trà sữa · dải gạch bông xanh', 'wall', 'band', 'tileblue', 'baloo', 'trasua', 'cute'),
  T('m92-r-trasua-mint-0-yellow-10', 'Trà sữa · vành vàng bánh mì', 'round', 'ring', 'yellow', 'baloo', 'trasua', 'dots'),
  T('m92-w-pho-coral-6-barber-11', 'Phở · gạch bông barber', 'wall', 'left', 'barber', 'baloo', 'pho', 'tile'),
  T('m92-w-banhmi-coral-10-ocean-12', 'Bánh mì · chấm biển đêm', 'wall', 'center', 'ocean', 'oswald', 'banhmi', 'dots'),
  T('m92-r-trasua-coral-4-black-13', 'Trà sữa · vành đen · vàng', 'round', 'ring', 'black', 'baloo', 'trasua', 'cute'),
  T('m92-r-banhmi-coral-2-coffee-14', 'Bánh mì · nâu cà phê', 'round', 'split', 'coffee', 'montserrat', 'banhmi', 'plain'),
  T('m92-w-trasua-inkpaper-15', 'Giấy dó mực · dải ngành', 'wall', 'band', 'inkpaper', 'baloo', 'trasua', 'dots'),
  T('m92-s-trasua-lavender-16', 'Oải hương · xếp dọc', 'stand', 'stack', 'lavender', 'baloo', 'trasua', 'dots'),
  T('m108-w-banhmi-coral-10-ocean-12-tea-1', 'Bánh mì · chấm trà sữa', 'wall', 'center', 'tea', 'oswald', 'banhmi', 'dots'),
  T('m108-w-trasua-candy-6-tileblue-9-navy-2', 'Trà sữa · dải navy · cam', 'wall', 'band', 'navy', 'baloo', 'trasua', 'cute'),
  T('m108-r-trasua-mint-0-yellow-10-retro70-3', 'Trà sữa · vành retro 70s', 'round', 'ring', 'retro70', 'baloo', 'trasua', 'dots'),
  T('m108-w-banhmi-coral-10-ocean-12-candy-4', 'Bánh mì · chấm kẹo ngọt', 'wall', 'center', 'candy', 'oswald', 'banhmi', 'dots'),
  T('m108-r-trasua-barber-5', 'Barber · đèn ly trân châu', 'round', 'icon', 'barber', 'baloo', 'trasua', 'dots'),
  T('m108-w-trasua-candy-6-pink-6', 'Trà sữa · dải hồng spa', 'wall', 'band', 'pink', 'baloo', 'trasua', 'cute'),
  T('m108-r-thuoc-mint-4-pink-4-navy-7', 'Nhà thuốc · navy · cam', 'round', 'icon', 'navy', 'bvp', 'thuoc', 'plain'),
  T('m108-s-pho-mint-15-candy-8', 'Phở · retro kẹo ngọt', 'stand', 'half', 'candy', 'montserrat', 'pho', 'retro'),
  T('m108-s-pho-mint-15-pho-9', 'Phở · retro đỏ phở', 'stand', 'half', 'pho', 'montserrat', 'pho', 'retro'),
  T('m108-w-trasua-candy-6-retro70-10', 'Trà sữa · dải retro 70s', 'wall', 'band', 'retro70', 'baloo', 'trasua', 'cute'),
  T('m108-w-toc-candy-3-pink-11', 'Cắt tóc · sọc hồng spa', 'wall', 'band', 'pink', 'oswald', 'toc', 'stripes'),
  T('m108-w-trasua-inkpaper-15-candy-12', 'Tiệm kẹo · dải kẹo ngọt', 'wall', 'band', 'candy', 'baloo', 'trasua', 'dots'),
  T('m108-s-trasua-coral-13-lavender-2-pharma-13', 'Trà sữa · nửa xanh nhà thuốc', 'stand', 'half', 'pharma', 'baloo', 'trasua', 'cute'),
  T('m108-w-thuoc-mint-11-tea-1-barber-14', 'Nhà thuốc · dải sọc đỏ', 'wall', 'band', 'barber', 'bvp', 'thuoc', 'plain'),
  T('m108-w-trasua-candy-6-coffee-15', 'Trà sữa · dải nâu cà phê', 'wall', 'band', 'coffee', 'baloo', 'trasua', 'cute'),
  T('m108-w-spa-lavender-7-navy-16', 'Spa · navy · cam', 'wall', 'center', 'navy', 'playfair', 'spa', 'plain'),
  T('m124-s-pho-mint-15-candy-8-ocean-1', 'Phở · retro biển đêm', 'stand', 'half', 'ocean', 'montserrat', 'pho', 'retro'),
  T('m124-s-pho-mint-15-candy-8-tea-2', 'Phở · retro trà sữa', 'stand', 'half', 'tea', 'montserrat', 'pho', 'retro'),
  T('m124-w-banhmi-coral-10-ocean-12-candy-4-barber-3', 'Bánh mì · chấm barber', 'wall', 'center', 'barber', 'oswald', 'banhmi', 'dots'),
  T('m124-r-trasua-mint-0-pink-4', 'Trà sữa · vành hồng spa', 'round', 'ring', 'pink', 'baloo', 'trasua', 'dots'),
  T('m124-r-thuoc-mint-4-pink-4-navy-7-tileblue-5', 'Nhà thuốc · gạch bông xanh', 'round', 'icon', 'tileblue', 'bvp', 'thuoc', 'plain'),
  T('m124-w-spa-lavender-7-mint-7-tileblue-6', 'Spa · gạch bông xanh', 'wall', 'center', 'tileblue', 'playfair', 'spa', 'plain'),
  T('m124-s-pho-mint-15-candy-8-pharma-7', 'Phở · retro xanh nhà thuốc', 'stand', 'half', 'pharma', 'montserrat', 'pho', 'retro'),
  T('m124-w-trasua-inkpaper-15-candy-12-barber-8', 'Tiệm kẹo · dải sọc đỏ', 'wall', 'band', 'barber', 'baloo', 'trasua', 'dots'),
  T('m124-r-trasua-coral-4-ocean-9', 'Trà sữa · vành biển đêm', 'round', 'ring', 'ocean', 'baloo', 'trasua', 'cute'),
  T('m124-r-trasua-coral-4-pho-10', 'Trà sữa · vành đỏ phở', 'round', 'ring', 'pho', 'baloo', 'trasua', 'cute'),
  T('m124-s-toc-barber-15-pink-6-coral-11', 'Cắt tóc · nửa trên san hô', 'stand', 'half', 'coral', 'oswald', 'toc', 'stripes'),
  T('m124-r-toc-tea-5-retro70-12', 'Cắt tóc · sọc retro 70s', 'round', 'ring', 'retro70', 'oswald', 'toc', 'stripes'),
  T('m124-w-trasua-candy-6-tileblue-9-navy-2-pharma-13', 'Trà sữa · dải xanh nhà thuốc', 'wall', 'band', 'pharma', 'baloo', 'trasua', 'cute'),
  T('m124-w-banhmi-coral-10-ocean-12-tea-1-pho-14', 'Bánh mì · chấm đỏ phở', 'wall', 'center', 'pho', 'oswald', 'banhmi', 'dots'),
  T('m124-s-trasua-coral-13-lavender-2-pharma-13-mint-15', 'Trà sữa · nửa bạc hà', 'stand', 'half', 'mint', 'baloo', 'trasua', 'cute'),
  T('m124-s-toc-barber-15-yellow-16', 'Cắt tóc · nửa trên vàng bánh mì', 'stand', 'half', 'yellow', 'oswald', 'toc', 'stripes'),
  T('m140-s-toc-barber-15-pink-6-coral-11-pharma-1', 'Cắt tóc · nửa trên xanh nhà thuốc', 'stand', 'half', 'pharma', 'oswald', 'toc', 'stripes'),
  T('m140-s-pho-mint-15-candy-8-lavender-2', 'Phở · retro oải hương', 'stand', 'half', 'lavender', 'montserrat', 'pho', 'retro'),
  T('m140-r-trasua-coral-4-ocean-9-tea-3', 'Trà sữa · vành trà sữa', 'round', 'ring', 'tea', 'baloo', 'trasua', 'cute'),
  T('m140-w-trasua-candy-6-retro70-10-pho-4', 'Trà sữa · dải đỏ phở', 'wall', 'band', 'pho', 'baloo', 'trasua', 'cute'),
  T('m140-w-trasua-candy-6-tileblue-9-navy-2-pharma-13-barber-5', 'Trà sữa · dải barber', 'wall', 'band', 'barber', 'baloo', 'trasua', 'cute'),
  T('m140-r-toc-tea-5-retro70-12-coral-6', 'Cắt tóc · sọc san hô', 'round', 'ring', 'coral', 'oswald', 'toc', 'stripes'),
  T('m140-r-banhmi-coral-2-coffee-14-cream-7', 'Bánh mì · kem · đỏ', 'round', 'split', 'cream', 'montserrat', 'banhmi', 'plain'),
  T('m140-s-trasua-coral-13-lavender-2-pharma-13-mint-15-pink-8', 'Trà sữa · nửa hồng spa', 'stand', 'half', 'pink', 'baloo', 'trasua', 'cute'),
  T('m140-w-spa-lavender-7-mint-7-tileblue-6-ocean-9', 'Spa · biển đêm', 'wall', 'center', 'ocean', 'playfair', 'spa', 'plain'),
  T('m140-w-banhmi-coral-10-pink-10', 'Bánh mì · chấm hồng spa', 'wall', 'center', 'pink', 'oswald', 'banhmi', 'dots'),
  T('m140-w-spa-lavender-7-mint-7-tileblue-6-pharma-11', 'Spa · xanh nhà thuốc', 'wall', 'center', 'pharma', 'playfair', 'spa', 'plain'),
  T('m140-w-spa-lavender-7-mint-7-tileblue-6-retro70-12', 'Spa · retro 70s', 'wall', 'center', 'retro70', 'playfair', 'spa', 'plain'),
  T('m140-r-trasua-coral-4-black-13-navy-13', 'Trà sữa · vành navy · cam', 'round', 'ring', 'navy', 'baloo', 'trasua', 'cute'),
  T('m140-s-trasua-coral-13-lavender-2-pharma-13-mint-15-yellow-14', 'Trà sữa · nửa vàng bánh mì', 'stand', 'half', 'yellow', 'baloo', 'trasua', 'cute'),
  T('m140-s-toc-barber-15-yellow-16-retro70-15', 'Cắt tóc · nửa trên retro 70s', 'stand', 'half', 'retro70', 'oswald', 'toc', 'stripes'),
  T('m140-w-banhmi-coral-10-ocean-12-tea-1-pho-14-pharma-16', 'Bánh mì · chấm xanh nhà thuốc', 'wall', 'center', 'pharma', 'oswald', 'banhmi', 'dots'),
  T('m156-w-thuoc-mint-11-navy-1', 'Nhà thuốc · dải navy · cam', 'wall', 'band', 'navy', 'bvp', 'thuoc', 'plain'),
  T('m156-s-toc-barber-15-pink-6-inkpaper-2', 'Cắt tóc · nửa trên giấy dó mực', 'stand', 'half', 'inkpaper', 'oswald', 'toc', 'stripes'),
  T('m156-s-trasua-coral-13-lavender-2-pharma-13-mint-15-navy-3', 'Trà sữa · nửa navy · cam', 'stand', 'half', 'navy', 'baloo', 'trasua', 'cute'),
  T('m156-w-trasua-navy-4', 'Navy · cam · dải ngành', 'wall', 'band', 'navy', 'baloo', 'trasua', 'dots'),
  T('m156-r-trasua-coral-4-pho-10-candy-5', 'Trà sữa · vành kẹo ngọt', 'round', 'ring', 'candy', 'baloo', 'trasua', 'cute'),
  T('m156-r-thuoc-mint-4-retro70-6', 'Nhà thuốc · retro 70s', 'round', 'icon', 'retro70', 'bvp', 'thuoc', 'plain'),
  T('m156-r-thuoc-mint-4-pink-4-navy-7-barber-7', 'Nhà thuốc · barber', 'round', 'icon', 'barber', 'bvp', 'thuoc', 'plain'),
  T('m156-r-banhmi-coral-2-coffee-14-pink-8', 'Bánh mì · hồng spa', 'round', 'split', 'pink', 'montserrat', 'banhmi', 'plain'),
  T('m156-r-trasua-mint-0-tileblue-9', 'Trà sữa · vành gạch bông xanh', 'round', 'ring', 'tileblue', 'baloo', 'trasua', 'dots'),
  T('m156-w-banhmi-coral-10-pink-10-black-10', 'Bánh mì · chấm đen · vàng', 'wall', 'center', 'black', 'oswald', 'banhmi', 'dots'),
  T('m156-r-banhmi-coral-2-coffee-14-cream-7-tileblue-11', 'Bánh mì · gạch bông xanh', 'round', 'split', 'tileblue', 'montserrat', 'banhmi', 'plain'),
  T('m156-r-thuoc-mint-4-pink-4-navy-7-tileblue-5-cream-12', 'Nhà thuốc · kem · đỏ', 'round', 'icon', 'cream', 'bvp', 'thuoc', 'plain'),
  T('m156-w-banhmi-coral-10-ocean-12-tea-1-pho-14-inkpaper-13', 'Bánh mì · chấm giấy dó mực', 'wall', 'center', 'inkpaper', 'oswald', 'banhmi', 'dots'),
  T('m156-r-toc-tea-5-retro70-12-coral-6-black-14', 'Cắt tóc · sọc đen · vàng', 'round', 'ring', 'black', 'oswald', 'toc', 'stripes'),
  T('m156-w-banhmi-coral-10-ocean-12-tea-1-coffee-15', 'Bánh mì · chấm nâu cà phê', 'wall', 'center', 'coffee', 'oswald', 'banhmi', 'dots'),
  T('m156-w-trasua-inkpaper-15-candy-12-mint-16', 'Tiệm kẹo · dải bạc hà', 'wall', 'band', 'mint', 'baloo', 'trasua', 'dots'),
  T('m172-s-pho-mint-15-candy-8-lavender-2-black-1', 'Phở · retro đen · vàng', 'stand', 'half', 'black', 'montserrat', 'pho', 'retro'),
  T('m172-w-pho-coral-6-barber-11-pharma-2', 'Phở · gạch bông xanh nhà thuốc', 'wall', 'left', 'pharma', 'baloo', 'pho', 'tile'),
  T('m172-r-banhmi-coral-2-coffee-14-yellow-3', 'Bánh mì · vàng bánh mì', 'round', 'split', 'yellow', 'montserrat', 'banhmi', 'plain'),
  T('m172-s-toc-barber-15-pink-6-coral-11-pho-4', 'Cắt tóc · nửa trên đỏ phở', 'stand', 'half', 'pho', 'oswald', 'toc', 'stripes'),
  T('m172-w-banhmi-coral-10-pink-10-retro70-5', 'Bánh mì · chấm retro 70s', 'wall', 'center', 'retro70', 'oswald', 'banhmi', 'dots'),
  T('m172-s-pho-mint-15-candy-8-tea-2-coffee-6', 'Phở · retro nâu cà phê', 'stand', 'half', 'coffee', 'montserrat', 'pho', 'retro'),
  T('m172-w-banhmi-coral-10-ocean-12-navy-7', 'Bánh mì · chấm navy · cam', 'wall', 'center', 'navy', 'oswald', 'banhmi', 'dots'),
  T('m172-w-trasua-candy-6-coffee-15-cream-8', 'Trà sữa · dải kem · đỏ', 'wall', 'band', 'cream', 'baloo', 'trasua', 'cute'),
  T('m172-r-trasua-coral-4-black-13-lavender-9', 'Trà sữa · vành oải hương', 'round', 'ring', 'lavender', 'baloo', 'trasua', 'cute'),
  T('m172-w-trasua-candy-6-tileblue-9-navy-2-yellow-10', 'Trà sữa · dải vàng bánh mì', 'wall', 'band', 'yellow', 'baloo', 'trasua', 'cute'),
  T('m172-r-trasua-mint-0-tileblue-9-inkpaper-11', 'Trà sữa · vành giấy dó mực', 'round', 'ring', 'inkpaper', 'baloo', 'trasua', 'dots'),
  T('m172-r-banhmi-coral-2-coffee-14-cream-7-inkpaper-12', 'Bánh mì · giấy dó mực', 'round', 'split', 'inkpaper', 'montserrat', 'banhmi', 'plain'),
  T('m172-r-trasua-candy-13', 'Kẹo ngọt · ly trân châu', 'round', 'icon', 'candy', 'baloo', 'trasua', 'dots'),
  T('m172-w-spa-lavender-7-mint-7-tileblue-6-ocean-9-coffee-14', 'Spa · nâu cà phê', 'wall', 'center', 'coffee', 'playfair', 'spa', 'plain'),
  T('m172-w-thuoc-mint-11-candy-15', 'Nhà thuốc · dải kẹo ngọt', 'wall', 'band', 'candy', 'bvp', 'thuoc', 'plain'),
  T('m172-s-trasua-coral-13-lavender-2-black-16', 'Trà sữa · nửa đen · vàng', 'stand', 'half', 'black', 'baloo', 'trasua', 'cute'),
];
export const templatesOf = (k: LBKind) => LB_TEMPLATES.filter((t) => t.spec.kind === k);

// ---------- đo chữ ----------
let mctx: CanvasRenderingContext2D | null = null;
function measureW(text: string, fam: string, wt: number, size: number, ls: number): number {
  const n = [...text].length;
  if (typeof document === 'undefined') return n * size * 0.6 + ls * size * Math.max(0, n - 1);
  mctx ??= document.createElement('canvas').getContext('2d');
  if (!mctx) return n * size * 0.6;
  mctx.font = `${wt} 100px "${fam}"`;
  return mctx.measureText(text).width * (size / 100) + ls * size * Math.max(0, n - 1);
}
function wrap(text: string, maxW: number, fam: string, wt: number, size: number, ls: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    let cur = '';
    for (const w of words) {
      const t = cur ? `${cur} ${w}` : w;
      if (!cur || measureW(t, fam, wt, size, ls) <= maxW) cur = t; else { out.push(cur); cur = w; }
    }
    if (cur) out.push(cur);
  }
  if (out.length === 2) { // cân 2 dòng cho đều (tránh 1 từ mồ côi)
    const words = out.join(' ').split(' ');
    let best = out, bw = Math.max(...out.map((l) => measureW(l, fam, wt, size, ls)));
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      const w = Math.max(measureW(a, fam, wt, size, ls), measureW(b, fam, wt, size, ls));
      if (w <= maxW && w < bw - 0.5) { best = [a, b]; bw = w; }
    }
    return best;
  }
  return out;
}
const vn = (s: string, up: boolean) => (up ? s.toLocaleUpperCase('vi') : s);
// làm tối màu (t = 0..1)
const shade = (hex: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');

// ---------- xếp khối dọc, tự co cho vừa vùng (rect hoặc tròn) ----------
interface TextItem { t: 'text'; key: string; text: string; fam: string; wt: number; size: number; min: number; maxLines: number; ls: number; color: string; upper: boolean }
interface PillItem { t: 'pill'; key: string; text: string; fam: string; wt: number; size: number; min: number; ls: number; color: string; fill: string; upper: boolean }
interface PhoneItem { t: 'phone'; key: string; text: string; fam: string; wt: number; size: number; min: number; color: string }
interface IconItem { t: 'icon'; h: number; color: string; acc: string }
interface GapItem { t: 'gap'; h: number }
type Item = TextItem | PillItem | PhoneItem | IconItem | GapItem;

interface PText { t: 'text'; key: string; line: string; x: number; base: number; size: number; fam: string; wt: number; ls: number; color: string; anchor: 'middle' | 'start' }
interface PPill { t: 'pill'; x: number; y: number; w: number; h: number; fill: string }
interface PPhone { t: 'phoneIcon'; x: number; y: number; s: number; color: string }
interface PIcon { t: 'icon'; cx: number; cy: number; s: number; color: string; acc: string }
type Placed = PText | PPill | PPhone | PIcon;

interface Area { x: number; y: number; w: number; h: number; circle?: { cx: number; cy: number; r: number }; align: 'center' | 'start' }
const LH = 1.24, ASC = 1.0;

// bề rộng cho phép của 1 dải [y0,y1] trong vùng (tròn: dây cung hẹp nhất trong dải)
function widthAt(a: Area, y0: number, y1: number): number {
  if (!a.circle) return a.w;
  const { cy, r } = a.circle;
  const d = Math.max(Math.abs(y0 - cy), Math.abs(y1 - cy));
  if (d >= r) return 0;
  return Math.min(a.w, 2 * Math.sqrt(r * r - d * d));
}

function layout(items: Item[], a: Area): Placed[] {
  let best: Placed[] = [];
  for (let k = 1; k > 0.28; k *= 0.95) {
    const out: Placed[] = [];
    // 1) cỡ chữ + xuống dòng
    const wrapW = a.circle ? a.w * 0.84 : a.w;
    const sized = items.map((it) => {
      if (it.t === 'text') {
        let size = Math.max(it.min, it.size * k);
        const txt = vn(it.text, it.upper);
        // ưu tiên 1 dòng: chỉ hơi dài (≤ 30%) thì co chữ cho vừa 1 dòng thay vì xuống dòng
        const one = measureW(txt, it.fam, it.wt, size, it.ls);
        if (one > wrapW && one * 0.7 <= wrapW) size = Math.max(it.min, (size * wrapW) / one * 0.985);
        let lines = wrap(txt, wrapW, it.fam, it.wt, size, it.ls);
        const widest = () => Math.max(...lines.map((l) => measureW(l, it.fam, it.wt, size, it.ls)));
        // quá số dòng / 1 từ vẫn tràn → co tiếp (tối đa xuống 60% cỡ tối thiểu)
        for (let g = 0; g < 40 && (lines.length > it.maxLines || widest() > wrapW) && size > it.min * 0.6; g++) {
          size *= 0.94; lines = wrap(txt, wrapW, it.fam, it.wt, size, it.ls);
        }
        if (lines.length > it.maxLines) { // vẫn dư → cắt "…" dòng cuối cho gọn trong khung
          lines = lines.slice(0, it.maxLines);
          let last = lines[lines.length - 1];
          while (last.includes(' ') && measureW(`${last}…`, it.fam, it.wt, size, it.ls) > wrapW) last = last.slice(0, last.lastIndexOf(' '));
          lines[lines.length - 1] = `${last}…`;
        }
        return { it, size, lines, h: lines.length * size * LH };
      }
      if (it.t === 'pill') {
        const txt = vn(it.text, it.upper); let size = Math.max(it.min, it.size * k);
        const w = measureW(txt, it.fam, it.wt, size, it.ls) + size * 1.6;
        if (w > wrapW) size = Math.max(it.min * 0.6, (size * wrapW) / w);
        return { it, size, lines: [txt], h: size * 1.9 };
      }
      if (it.t === 'phone') {
        let size = Math.max(it.min, it.size * k);
        const w = measureW(it.text, it.fam, it.wt, size, 0.02) + size * 1.25;
        if (w > wrapW) size = Math.max(it.min * 0.6, (size * wrapW) / w);
        return { it, size, lines: [it.text], h: size * LH };
      }
      if (it.t === 'icon') return { it, size: 0, lines: [], h: it.h * k };
      return { it, size: 0, lines: [], h: it.h * k };
    }).filter((s) => !(s.it.t === 'text' || s.it.t === 'pill' || s.it.t === 'phone') || s.lines.some((l) => l.trim()));
    const total = sized.reduce((t, s) => t + s.h, 0);
    if (total > a.h) { best = []; continue; }
    let y = a.y + (a.h - total) / 2;
    let ok = true;
    const cx = a.align === 'center' ? a.x + a.w / 2 : a.x;
    for (const s of sized) {
      const it = s.it;
      if (it.t === 'gap') { y += s.h; continue; }
      if (it.t === 'icon') {
        const sz = s.h;
        if (widthAt(a, y, y + sz) < sz) ok = false;
        out.push({ t: 'icon', cx: a.align === 'center' ? cx : a.x + sz / 2, cy: y + sz / 2, s: sz, color: it.color, acc: it.acc });
        y += sz; continue;
      }
      if (it.t === 'pill') {
        const tw = measureW(s.lines[0], it.fam, it.wt, s.size, it.ls);
        const pw = tw + s.size * 1.6, ph = s.size * 1.6, py = y + s.size * 0.15;
        if (pw > widthAt(a, py, py + ph)) ok = false;
        const px = a.align === 'center' ? cx - pw / 2 : a.x;
        out.push({ t: 'pill', x: px, y: py, w: pw, h: ph, fill: it.fill });
        out.push({ t: 'text', key: it.key, line: s.lines[0], x: a.align === 'center' ? cx : px + s.size * 0.8, base: py + ph / 2 + s.size * 0.36, size: s.size, fam: it.fam, wt: it.wt, ls: it.ls, color: it.color, anchor: a.align === 'center' ? 'middle' : 'start' });
        y += s.h; continue;
      }
      if (it.t === 'phone') {
        const tw = measureW(it.text, it.fam, it.wt, s.size, 0.02);
        const icon = s.size * 0.95, gap = s.size * 0.3, full = icon + gap + tw;
        if (full > widthAt(a, y, y + s.h)) ok = false;
        const x0 = a.align === 'center' ? cx - full / 2 : a.x;
        out.push({ t: 'phoneIcon', x: x0, y: y + (s.h - icon) / 2 + s.size * 0.02, s: icon, color: it.color });
        out.push({ t: 'text', key: it.key, line: it.text, x: x0 + icon + gap, base: y + s.size * ASC, size: s.size, fam: it.fam, wt: it.wt, ls: 0.02, color: it.color, anchor: 'start' });
        y += s.h; continue;
      }
      for (const line of s.lines) {
        const lw = measureW(line, it.fam, it.wt, s.size, it.ls);
        if (lw > widthAt(a, y + s.size * 0.02, y + s.size * LH * 0.98)) ok = false;
        out.push({ t: 'text', key: it.key, line, x: cx, base: y + s.size * ASC, size: s.size, fam: it.fam, wt: it.wt, ls: it.ls, color: it.color, anchor: a.align === 'center' ? 'middle' : 'start' });
        y += s.size * LH;
      }
    }
    best = out;
    if (ok) return out;
  }
  return best;
}

// ---------- biểu tượng ngành (vẽ code) ----------
function IndustryIcon({ id, cx, cy, s, color, acc }: { id: LBIndustry; cx: number; cy: number; s: number; color: string; acc: string }) {
  const k = s / 100;
  const sw = 6;
  const tf = `translate(${cx - s / 2} ${cy - s / 2}) scale(${k})`;
  const common = { fill: 'none', stroke: color, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  let body: ReactNode;
  switch (id) {
    case 'cafe':
      body = <>
        <path d="M22 44 h46 v14 a23 23 0 0 1 -46 0 z" fill={color} />
        <path d="M68 50 h6 a10 10 0 0 1 0 20 h-8" {...common} />
        <path d="M14 86 h66" {...common} />
        <path d="M34 34 c-5 -6 5 -10 0 -18 M46 34 c-5 -6 5 -10 0 -18 M58 34 c-5 -6 5 -10 0 -18" {...common} stroke={acc} strokeWidth={4.5} />
      </>; break;
    case 'spa':
      body = <>
        <path d="M50 22 c12 14 12 34 0 50 c-12 -16 -12 -36 0 -50 z" fill={color} />
        <path d="M50 72 c-8 -16 -24 -26 -38 -24 c2 16 18 26 38 24 z" fill={color} opacity={0.85} />
        <path d="M50 72 c8 -16 24 -26 38 -24 c-2 16 -18 26 -38 24 z" fill={color} opacity={0.85} />
        <path d="M18 82 q32 10 64 0" {...common} stroke={acc} strokeWidth={4.5} />
      </>; break;
    case 'toc':
      body = <>
        <circle cx="30" cy="74" r="11" {...common} />
        <circle cx="70" cy="74" r="11" {...common} />
        <path d="M38 66 L72 16 M62 66 L28 16" {...common} strokeWidth={7} />
        <circle cx="50" cy="45" r="4" fill={acc} />
      </>; break;
    case 'thuoc':
      body = <>
        <path d="M38 14 h24 v24 h24 v24 h-24 v24 h-24 v-24 h-24 v-24 h24 z" fill={color} />
        <circle cx="50" cy="50" r="9" fill={acc === color ? 'none' : acc} />
      </>; break;
    case 'pho':
      body = <>
        <path d="M14 50 h72 a36 32 0 0 1 -72 0 z" fill={color} />
        <path d="M40 82 h20" {...common} />
        <path d="M58 46 L86 14 M66 46 L92 20" {...common} stroke={acc} strokeWidth={4.5} />
        <path d="M30 38 c-4 -5 4 -9 0 -15 M44 38 c-4 -5 4 -9 0 -15" {...common} strokeWidth={4} />
      </>; break;
    case 'trasua':
      body = <>
        <path d="M30 36 h40 l-5 52 h-30 z" fill={color} />
        <path d="M27 36 h46 a23 14 0 0 0 -46 0 z" fill={color} opacity={0.85} />
        <path d="M54 24 L64 6" {...common} stroke={acc} strokeWidth={5} />
        {[[41, 78], [50, 80], [59, 78], [45, 70], [55, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.6" fill={acc} />)}
      </>; break;
    case 'banhmi':
      body = <>
        <path d="M12 64 C12 44 40 32 70 30 C86 29 92 38 88 48 C82 64 52 76 26 76 C17 76 12 72 12 64 z" fill={color} />
        <path d="M30 56 l10 -10 M46 52 l10 -10 M62 46 l10 -10" {...common} stroke={acc} strokeWidth={4.5} />
      </>; break;
  }
  return <g transform={tf}>{body}</g>;
}

// tai nghe điện thoại (biểu tượng hotline)
function PhoneIcon({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s / 24})`}>
      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" fill={color} />
    </g>
  );
}

// ---------- vẽ 1 mặt ----------
export interface LBFaceProps {
  spec: LBSpec; data: LBData; logo?: string; face?: 'front' | 'back'; mode?: LBMode; cut?: boolean; style?: CSSProperties;
}

export function LightboxSvg({ spec, data, logo, face = 'front', mode = 'preview', cut = false, style }: LBFaceProps) {
  const sz = lbSize(spec.size);
  const W = sz.wMm, H = sz.hMm, M = Math.min(W, H);
  const p = lbPalette(spec.palette), f = lbFont(spec.font);
  const round = spec.kind === 'round';
  const b = mode === 'print' ? LB_BLEED_MM : 0;
  const vb = `${-b} ${-b} ${W + b * 2} ${H + b * 2}`;
  const uid = `lb-${spec.kind}-${spec.layout}-${face}-${mode}`;
  const info = face === 'back' && spec.back === 'info';
  const brand = data.brand || '', cat = data.category || '', tag = data.tagline || '', hot = data.hotline || '', extra = (data.extra || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 4);

  const T = (key: string, text: string, size: number, min: number, o: Partial<TextItem> = {}): TextItem =>
    ({ t: 'text', key, text, fam: f.family, wt: f.weight, size, min, maxLines: 2, ls: f.upper ? 0.02 : 0, color: p.fg, upper: f.upper, ...o });
  const S = (key: string, text: string, size: number, min: number, o: Partial<TextItem> = {}): TextItem =>
    ({ t: 'text', key, text, fam: BODY, wt: 600, size, min, maxLines: 2, ls: 0.02, color: p.sub, upper: false, ...o });
  const K = (key: string, text: string, size: number, min: number, color: string): TextItem =>
    ({ t: 'text', key, text, fam: BODY, wt: 800, size, min, maxLines: 1, ls: 0.14, color, upper: true });
  const PH = (size: number, min: number, color: string): PhoneItem => ({ t: 'phone', key: 'hotline', text: hot, fam: BODY, wt: 800, size, min, color });
  const PILL = (size: number, min: number, fill: string, color: string): PillItem =>
    ({ t: 'pill', key: 'category', text: cat, fam: BODY, wt: 800, size, min, ls: 0.12, color, fill, upper: true });
  const IC = (h: number, color = p.fg, acc = p.acc): IconItem => ({ t: 'icon', h, color, acc });
  const G = (h: number): GapItem => ({ t: 'gap', h });

  const bgEls: ReactNode[] = [];
  const placed: Placed[] = [];
  const frameDeco: ReactNode[] = [];

  if (round) {
    const r = W / 2, cx = W / 2, cy = H / 2;
    bgEls.push(<circle key="bg" cx={cx} cy={cy} r={r + b} fill={p.bg} />);
    const band = M * 0.085;
    if (info) {
      bgEls.push(<circle key="rl" cx={cx} cy={cy} r={r - M * 0.04} fill="none" stroke={p.acc} strokeWidth={M * 0.012} />);
      const ri = r - M * 0.08;
      placed.push(...layout([
        K('category', cat, M * 0.06, M * 0.028, p.acc), G(M * 0.015),
        T('brand', brand, M * 0.13, M * 0.05, { maxLines: 2 }), G(M * 0.02),
        ...extra.map((e, i) => S(`extra${i}`, e, M * 0.052, M * 0.026, { maxLines: 1 })), G(M * 0.03),
        PH(M * 0.075, M * 0.035, p.fg),
      ], { x: cx - ri, y: cy - ri, w: ri * 2, h: ri * 2, circle: { cx, cy, r: ri }, align: 'center' }));
    } else if (spec.layout === 'ring') {
      // vành màu ngoài (chấm / sọc barber / trơn) + nội dung trong vòng
      if (spec.deco === 'stripes') {
        const n = 64;
        bgEls.push(
          <defs key="d"><clipPath id={`${uid}-ring`}><path d={`M${cx - r - b} ${cy} a${r + b} ${r + b} 0 1 0 ${(r + b) * 2} 0 a${r + b} ${r + b} 0 1 0 ${-(r + b) * 2} 0 z M${cx - r + band} ${cy} a${r - band} ${r - band} 0 1 1 ${(r - band) * 2} 0 a${r - band} ${r - band} 0 1 1 ${-(r - band) * 2} 0 z`} fillRule="evenodd" clipRule="evenodd" /></clipPath></defs>,
          <g key="st" clipPath={`url(#${uid}-ring)`}>
            <circle cx={cx} cy={cy} r={r + b} fill="#FFFFFF" />
            {Array.from({ length: n }, (_, i) => {
              // sọc xéo kiểu cột barber: đỏ · trắng · xanh · trắng, mép ngoài lệch góc so với mép trong
              const step = (Math.PI * 2) / n, a0 = i * step, a1 = a0 + step, tw = step * 1.6;
              const R1 = r - band - 2, R2 = r + b + 2;
              const pt = (a: number, R: number) => `${(cx + Math.cos(a) * R).toFixed(2)} ${(cy + Math.sin(a) * R).toFixed(2)}`;
              const col = [p.acc, '#FFFFFF', p.acc2 || p.fg, '#FFFFFF'][i % 4];
              return <path key={i} d={`M${pt(a0, R1)} L${pt(a0 + tw, R2)} L${pt(a1 + tw, R2)} L${pt(a1, R1)} z`} fill={col} />;
            })}
          </g>,
        );
      } else {
        bgEls.push(<circle key="band" cx={cx} cy={cy} r={r - band / 2} fill="none" stroke={p.acc} strokeWidth={band + b * 2} />);
        if (spec.deco === 'dots') {
          const n = 36;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            bgEls.push(<circle key={`dt${i}`} cx={cx + Math.cos(a) * (r - band / 2)} cy={cy + Math.sin(a) * (r - band / 2)} r={band * 0.13} fill={p.onAcc} />);
          }
        }
      }
      bgEls.push(<circle key="in" cx={cx} cy={cy} r={r - band - M * 0.008} fill="none" stroke={p.acc} strokeWidth={M * 0.006} />);
      const ri = r - band - M * 0.035;
      placed.push(...layout([
        IC(M * 0.17), G(M * 0.01),
        T('brand', brand, M * 0.15, M * 0.06, { maxLines: 2 }), G(M * 0.012),
        PILL(M * 0.05, M * 0.026, p.acc, p.onAcc), G(M * 0.02),
        PH(M * 0.055, M * 0.03, p.sub),
      ], { x: cx - ri, y: cy - ri, w: ri * 2, h: ri * 2, circle: { cx, cy, r: ri }, align: 'center' }));
    } else if (spec.layout === 'icon') {
      bgEls.push(<circle key="r1" cx={cx} cy={cy} r={r - M * 0.03} fill="none" stroke={p.acc} strokeWidth={M * 0.012} />);
      if (spec.deco === 'double') bgEls.push(<circle key="r2" cx={cx} cy={cy} r={r - M * 0.055} fill="none" stroke={p.acc} strokeWidth={M * 0.005} />);
      if (spec.deco === 'dots') for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; bgEls.push(<circle key={`dt${i}`} cx={cx + Math.cos(a) * (r - M * 0.045)} cy={cy + Math.sin(a) * (r - M * 0.045)} r={M * 0.006} fill={p.acc} />); }
      if (STYLE_DECOS.includes(spec.deco)) bgEls.length = 0, bgEls.push(<circle key="bg" cx={cx} cy={cy} r={r + b} fill={p.bg} />);
      const a2 = p.acc2 || p.acc, Rr = r - M * 0.045;
      if (spec.deco === 'enso') {
        const a0 = -1.2, a1 = a0 + Math.PI * 1.74, P = (a: number) => `${(cx + Rr * Math.cos(a)).toFixed(2)} ${(cy + Rr * Math.sin(a)).toFixed(2)}`;
        bgEls.push(<path key="enso" d={`M${P(a0)}A${Rr} ${Rr} 0 1 1 ${P(a1)}`} fill="none" stroke={p.fg} strokeWidth={M * 0.032} strokeLinecap="round" />);
        const q = M * 0.055, sa = -1.2 - 0.13 * Math.PI;
        bgEls.push(<rect key="seal" x={cx + Rr * Math.cos(sa) - q / 2} y={cy + Rr * Math.sin(sa) - q / 2} width={q} height={q} fill={p.acc} />);
      } else if (spec.deco === 'tile') {
        const n = 26, t = M * 0.05;
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * Rr, y = cy + Math.sin(a) * Rr; bgEls.push(<g key={`tl${i}`} transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`}><path fillRule="evenodd" d={tileD(x - t / 2, y - t / 2, t)} fill={p.acc} /><circle cx={x} cy={y} r={t * 0.13} fill={a2} /></g>); }
      } else if (spec.deco === 'retro') {
        [p.acc, a2, p.fg].forEach((c, i) => bgEls.push(<circle key={`rr${i}`} cx={cx} cy={cy} r={r - M * (0.02 + i * 0.022)} fill="none" stroke={c} strokeWidth={M * 0.016} />));
      } else if (spec.deco === 'cute') {
        const n = 30, rr = (Math.PI * Rr) / n; let d = '';
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; d += `M${cx + Math.cos(a) * Rr + rr} ${cy + Math.sin(a) * Rr}a${rr} ${rr} 0 1 0 ${-rr * 2} 0a${rr} ${rr} 0 1 0 ${rr * 2} 0`; }
        bgEls.push(<path key="sc" d={d} fill={p.acc} opacity={0.9} />);
      }
      const ri = r - M * 0.075;
      placed.push(...layout([
        IC(M * 0.28, p.acc, p.fg), G(M * 0.01),
        T('category', cat, M * 0.12, M * 0.05, { maxLines: 1, color: p.fg }),
        T('brand', brand, M * 0.085, M * 0.04, { maxLines: 2, color: p.sub }), G(M * 0.015),
        PH(M * 0.05, M * 0.028, p.fg),
      ], { x: cx - ri, y: cy - ri, w: ri * 2, h: ri * 2, circle: { cx, cy, r: ri }, align: 'center' }));
    } else { // split: nửa trên màu nhấn (icon + ngành), nửa dưới (tên + hotline)
      const mid = cy + M * 0.02;
      bgEls.push(
        <defs key="d"><clipPath id={`${uid}-c`}><circle cx={cx} cy={cy} r={r + b} /></clipPath></defs>,
        <rect key="top" x={-b} y={-b} width={W + b * 2} height={mid + b} fill={p.acc === '#FFFFFF' ? shade(p.bg, 0.22) : p.acc} clipPath={`url(#${uid}-c)`} />,
        <line key="ln" x1={cx - r} x2={cx + r} y1={mid} y2={mid} stroke={p.fg} strokeWidth={M * 0.006} opacity={0.5} />,
      );
      const topCol = p.acc === '#FFFFFF' ? '#FFFFFF' : p.onAcc;
      const ri = r - M * 0.06;
      placed.push(...layout([
        IC(M * 0.2, topCol, topCol === p.fg ? p.acc : p.bg), G(M * 0.01),
        T('category', cat, M * 0.1, M * 0.045, { maxLines: 1, color: topCol, fam: BODY, wt: 800, upper: true, ls: 0.06 }),
      ], { x: cx - ri, y: cy - ri, w: ri * 2, h: mid - (cy - ri) - M * 0.03, circle: { cx, cy, r: ri }, align: 'center' }));
      placed.push(...layout([
        T('brand', brand, M * 0.12, M * 0.05, { maxLines: 2 }), G(M * 0.015),
        PH(M * 0.055, M * 0.03, p.sub),
      ], { x: cx - ri, y: mid + M * 0.03, w: ri * 2, h: cy + ri - mid - M * 0.03, circle: { cx, cy, r: ri }, align: 'center' }));
    }
  } else if (spec.kind === 'wall') {
    bgEls.push(<rect key="bg" x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={p.bg} />);
    const pad = H * 0.08;
    if (spec.layout === 'left') {
      const d = H * 0.7, bx = pad + d / 2, by = H / 2;
      bgEls.push(<circle key="badge" cx={bx} cy={by} r={d / 2} fill={p.acc} />);
      bgEls.push(<circle key="badge2" cx={bx} cy={by} r={d / 2 - H * 0.025} fill="none" stroke={p.onAcc} strokeWidth={H * 0.006} opacity={0.6} />);
      placed.push({ t: 'icon', cx: bx, cy: by, s: d * 0.6, color: p.onAcc, acc: p.bg });
      const x0 = pad + d + H * 0.08;
      placed.push(...layout([
        K('category', cat, H * 0.09, H * 0.04, p.acc), G(H * 0.01),
        T('brand', brand, H * 0.26, H * 0.09, { maxLines: 2 }), G(H * 0.015),
        S('tagline', tag, H * 0.065, H * 0.035, { maxLines: 1 }), G(H * 0.03),
        PH(H * 0.08, H * 0.04, p.fg),
      ], { x: x0, y: pad, w: W - x0 - pad, h: H - pad * 2, align: 'start' }));
    } else if (spec.layout === 'center') {
      const bandH = H * 0.2;
      bgEls.push(<rect key="band" x={-b} y={H - bandH} width={W + b * 2} height={bandH + b} fill={p.acc === '#FFFFFF' ? p.fg : p.acc} opacity={p.acc === '#FFFFFF' ? 0.16 : 1} />);
      if (STYLE_DECOS.includes(spec.deco)) bgEls.push(...styleStrip(spec.deco, p, pad, W - pad, pad * 0.5, H * 0.1, 'ws'));
      else bgEls.push(<rect key="fr" x={pad * 0.6} y={pad * 0.6} width={W - pad * 1.2} height={H - bandH - pad * 0.9} fill="none" stroke={p.acc} strokeWidth={H * 0.008} rx={H * 0.02} />);
      const bandCol = p.acc === '#FFFFFF' ? p.fg : p.onAcc;
      const wTop = STYLE_DECOS.includes(spec.deco) ? H * 0.12 : 0;
      placed.push(...layout([
        IC(H * 0.14, p.acc, p.fg), G(H * 0.01),
        K('category', cat, H * 0.075, H * 0.035, p.acc),
        T('brand', brand, H * 0.22, H * 0.08, { maxLines: 2 }),
        S('tagline', tag, H * 0.058, H * 0.03, { maxLines: 1 }),
      ], { x: pad * 1.2, y: pad + wTop, w: W - pad * 2.4, h: H - bandH - pad * 1.4 - wTop, align: 'center' }));
      placed.push(...layout([PH(bandH * 0.48, H * 0.04, bandCol)], { x: pad, y: H - bandH, w: W - pad * 2, h: bandH, align: 'center' }));
    } else { // band: dải ngành trên
      const bandH = H * 0.3;
      bgEls.push(<rect key="band" x={-b} y={-b} width={W + b * 2} height={bandH + b} fill={p.acc} />);
      bgEls.push(<rect key="ln" x={-b} y={bandH} width={W + b * 2} height={H * 0.012} fill={p.fg} opacity={0.35} />);
      const ic = bandH * 0.7;
      placed.push({ t: 'icon', cx: pad + ic / 2, cy: bandH / 2, s: ic, color: p.onAcc, acc: p.bg });
      placed.push({ t: 'icon', cx: W - pad - ic / 2, cy: bandH / 2, s: ic, color: p.onAcc, acc: p.bg });
      placed.push(...layout([K('category', cat, bandH * 0.52, H * 0.05, p.onAcc)], { x: pad * 2 + ic, y: 0, w: W - pad * 4 - ic * 2, h: bandH, align: 'center' }));
      placed.push(...layout([
        T('brand', brand, H * 0.24, H * 0.08, { maxLines: 2 }), G(H * 0.015),
        S('tagline', tag, H * 0.065, H * 0.03, { maxLines: 1 }), G(H * 0.025),
        PH(H * 0.08, H * 0.04, p.fg),
      ], { x: pad, y: bandH + pad * 0.6, w: W - pad * 2, h: H - bandH - pad * 1.2, align: 'center' }));
    }
  } else { // stand (dọc)
    bgEls.push(<rect key="bg" x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={p.bg} />);
    const pad = W * 0.08;
    const bandH = H * 0.13;
    const bandCol = p.acc === '#FFFFFF' ? p.fg : p.onAcc;
    bgEls.push(<rect key="hb" x={-b} y={H - bandH} width={W + b * 2} height={bandH + b} fill={p.acc} />);
    if (info) {
      placed.push(...layout([
        K('category', cat, W * 0.07, W * 0.035, p.acc), G(W * 0.02),
        T('brand', brand, W * 0.17, W * 0.07, { maxLines: 2 }), G(W * 0.04),
        ...extra.map((e, i) => S(`extra${i}`, e, W * 0.065, W * 0.035, { maxLines: 2, color: p.fg })),
      ], { x: pad, y: pad, w: W - pad * 2, h: H - bandH - pad * 2, align: 'center' }));
    } else if (spec.layout === 'half') {
      const topH = H * 0.46;
      bgEls.push(<rect key="top" x={-b} y={-b} width={W + b * 2} height={topH + b} fill={p.acc} />);
      bgEls.push(<path key="wave" d={`M${-b} ${topH} Q${W * 0.25} ${topH + H * 0.04} ${W / 2} ${topH} T${W + b} ${topH} V${topH - 1} H${-b} z`} fill={p.acc} />);
      placed.push(...layout([
        IC(W * 0.3, p.onAcc, p.bg), G(W * 0.02),
        T('brand', brand, W * 0.18, W * 0.07, { maxLines: 2, color: p.onAcc }),
      ], { x: pad, y: pad, w: W - pad * 2, h: topH - pad * 1.3, align: 'center' }));
      placed.push(...layout([
        K('category', cat, W * 0.09, W * 0.04, p.fg), G(W * 0.025),
        ...extra.map((e, i) => S(`extra${i}`, e, W * 0.06, W * 0.032, { maxLines: 1 })),
      ], { x: pad, y: topH + H * 0.05, w: W - pad * 2, h: H - bandH - topH - H * 0.08, align: 'center' }));
    } else { // stack
      if (spec.deco === 'dots') for (let i = 0; i < 9; i++) bgEls.push(<circle key={`dt${i}`} cx={pad + (i * (W - pad * 2)) / 8} cy={pad * 0.6} r={W * 0.008} fill={p.acc} />);
      const sTop = STYLE_DECOS.includes(spec.deco) ? W * 0.12 : 0;
      if (sTop) bgEls.push(...styleStrip(spec.deco, p, pad, W - pad, pad * 0.6, W * 0.09, 'ss'));
      placed.push(...layout([
        IC(W * 0.3, p.acc, p.fg), G(W * 0.02),
        K('category', cat, W * 0.085, W * 0.04, p.acc),
        T('brand', brand, W * 0.19, W * 0.07, { maxLines: 2 }), G(W * 0.02),
        S('tagline', tag, W * 0.055, W * 0.03, { maxLines: 2 }), G(W * 0.04),
        ...extra.map((e, i) => S(`extra${i}`, e, W * 0.058, W * 0.03, { maxLines: 1, color: p.fg })),
      ], { x: pad, y: pad + sTop, w: W - pad * 2, h: H - bandH - pad * 1.6 - sTop, align: 'center' }));
    }
    placed.push(...layout([PH(bandH * 0.42, W * 0.04, bandCol)], { x: pad, y: H - bandH, w: W - pad * 2, h: bandH, align: 'center' }));
  }

  // khung viền (chỉ khi xem phẳng)
  if (mode === 'preview') {
    if (round) frameDeco.push(<circle key="fr" cx={W / 2} cy={H / 2} r={W / 2 - M * 0.006} fill="none" stroke={p.frame} strokeWidth={M * 0.014} />);
    else frameDeco.push(<rect key="fr" x={M * 0.008} y={M * 0.008} width={W - M * 0.016} height={H - M * 0.016} fill="none" stroke={p.frame} strokeWidth={M * 0.018} rx={M * 0.012} />);
  }

  const content = (
    <>
      {bgEls}
      {placed.map((e, i) => {
        if (e.t === 'pill') return <rect key={i} x={e.x} y={e.y} width={e.w} height={e.h} rx={e.h / 2} fill={e.fill} />;
        if (e.t === 'phoneIcon') return <PhoneIcon key={i} x={e.x} y={e.y} s={e.s} color={e.color} />;
        if (e.t === 'icon') {
          if (logo) return <image key={i} href={logo} x={e.cx - e.s / 2} y={e.cy - e.s / 2} width={e.s} height={e.s} preserveAspectRatio="xMidYMid meet" data-lb-logo="1" />;
          return <IndustryIcon key={i} id={spec.industry} cx={e.cx} cy={e.cy} s={e.s} color={e.color} acc={e.acc} />;
        }
        return null;
      })}
      {placed.map((e, i) => e.t === 'text' ? (
        <text key={`t${i}`} x={e.x} y={e.base} textAnchor={e.anchor} fontFamily={`"${e.fam}"`} fontWeight={e.wt} fontSize={e.size} letterSpacing={e.ls * e.size} fill={e.color}
          data-lb-text={e.key} data-lb-size={e.size.toFixed(2)} style={{ fontKerning: 'normal' }}>{e.line}</text>
      ) : null)}
      {frameDeco}
    </>
  );

  return (
    <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" style={style} preserveAspectRatio="xMidYMid meet" width={mode === 'print' ? `${W + b * 2}mm` : undefined} height={mode === 'print' ? `${H + b * 2}mm` : undefined}>
      {round && mode !== 'print' ? (
        <>
          <defs><clipPath id={`${uid}-face`}><circle cx={W / 2} cy={H / 2} r={W / 2} /></clipPath></defs>
          <g clipPath={`url(#${uid}-face)`}>{content}</g>
        </>
      ) : <g id="In">{content}</g>}
      {cut && (
        <g id="CutContour" fill="none" stroke="#EC008C" strokeWidth={0.5}>
          {round ? <circle cx={W / 2} cy={H / 2} r={W / 2} /> : <rect x={0} y={0} width={W} height={H} />}
        </g>
      )}
    </svg>
  );
}
