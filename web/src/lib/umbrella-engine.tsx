'use client';
// Ô dù in logo: ô cầm tay 8 nan · ô gấp 3 · dù che quán 2m4 (có diềm). Render code 100%, đơn vị mm.
// Mỗi MÚI (gore) = tam giác cong THẬT tính từ bán kính vòm + số nan: tại độ dài s dọc theo nan (tính từ đỉnh),
// nửa bề rộng múi w(s) = (π/N)·Rs·sin(s/Rs) (vòm cầu bán kính Rs). Mép dưới võng lên giữa 2 nan (sc) như ô thật.
// In lụa 1–2 màu lên vải đã nhuộm: nền = màu vải (không in), chỉ in logo/chữ. Cùng 1 hình học → file in + 3D khớp nhau.

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

export const CUTCONTOUR = '#EC008C';

// ---------- loại ô + hình học ----------
export type UmbKind = 'hand' | 'fold' | 'patio';
export interface UmbGeo {
  kind: UmbKind; name: string; short: string; N: number;
  Rs: number;      // bán kính vòm cầu (mm)
  L: number;       // chiều dài nan / chiều dài múi theo nan (mm)
  Phi: number;     // góc vòm tại mép (rad)
  rho: number;     // bán kính ô khi mở (nhìn từ trên) — Ø = 2ρ
  sc: number;      // độ võng mép dưới giữa 2 nan (tỉ lệ L)
  margin: number;  // khoảng an toàn từ đường may vào trong (mm)
  allow: number;   // chừa đường may / lề cắt (mm)
  valH: number;    // cao diềm (dù quán), 0 = không diềm
  y0: number;      // vị trí tâm cụm logo theo L (0 = đỉnh)
}
function mkGeo(kind: UmbKind, name: string, short: string, Rs: number, rho: number, sc: number, margin: number, allow: number, valH: number, y0: number): UmbGeo {
  const Phi = Math.asin(rho / Rs);
  return { kind, name, short, N: 8, Rs, L: Rs * Phi, Phi, rho, sc, margin, allow, valH, y0 };
}
export const UMB_KINDS: UmbGeo[] = [
  mkGeo('hand', 'Ô cầm tay 8 nan · Ø100cm', 'Ô cầm tay', 550, 500, 0.045, 24, 10, 0, 0.6),
  mkGeo('fold', 'Ô gấp 3 · Ø95cm', 'Ô gấp 3', 700, 475, 0.04, 22, 10, 0, 0.6),
  mkGeo('patio', 'Dù che quán 2m4 · có diềm', 'Dù quán 2m4', 2000, 1200, 0.025, 60, 15, 200, 0.64),
];
export const umbGeo = (k: UmbKind) => UMB_KINDS.find((g) => g.kind === k) || UMB_KINDS[0];
export const UMB_MATERIAL: Record<UmbKind, string> = {
  hand: 'Ô cầm tay 8 nan in 1 múi', fold: 'Ô gấp 3 in logo', patio: 'Dù che quán 2m4 (sân vườn)',
};

/** nửa bề rộng múi tại độ dài s (mm) tính từ đỉnh */
export const goreW = (g: UmbGeo, s: number) => (Math.PI / g.N) * g.Rs * Math.sin(Math.min(s, g.L) / g.Rs);
/** mép dưới (võng lên giữa múi): độ dài theo u ∈ [0,1] ngang múi */
export const goreSB = (g: UmbGeo, u: number) => g.L * (1 - g.sc * Math.sin(Math.PI * u));
export const goreWMax = (g: UmbGeo) => goreW(g, Math.min(g.L, (Math.PI / 2) * g.Rs));
/** bề rộng 1 tấm diềm = dây cung giữa 2 đầu nan */
export const valW = (g: UmbGeo) => 2 * g.rho * Math.sin(Math.PI / g.N);
export const VAL_SCALLOP = 34;

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
/** đường viền múi, nới ra `off` mm (off = 0 → đường may) */
export function gorePath(g: UmbGeo, off = 0): string {
  const pts: [number, number][] = [];
  const n = 48;
  for (let i = 0; i <= n; i++) { const s = (g.L * i) / n; if (i === n) break; pts.push([-(goreW(g, s) + off), s]); }
  for (let i = 0; i <= 32; i++) {
    const u = i / 32, sb = goreSB(g, u);
    pts.push([(u - 0.5) * 2 * goreW(g, sb) + (u === 0 ? -off : u === 1 ? off : 0), sb + off]);
  }
  for (let i = n - 1; i >= 0; i--) { const s = (g.L * i) / n; pts.push([goreW(g, s) + off, s]); }
  const top = off > 0 ? `M${f1(-off)} ${f1(-off)} ` : '';
  const end = off > 0 ? ` L${f1(off)} ${f1(-off)}` : '';
  return `${top}${off > 0 ? 'L' : 'M'}${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(' L')}${end} Z`;
}
/** tấm diềm: trên thẳng, dưới 3 vỏ sò */
export function valPath(g: UmbGeo, off = 0): string {
  const W = valW(g), H = g.valH, k = 3, sw = W / k;
  let d = `M${f1(-off)} ${f1(-off)} L${f1(W + off)} ${f1(-off)} L${f1(W + off)} ${f1(H + off)}`;
  for (let i = k - 1; i >= 0; i--) {
    const x0 = sw * (i + 1), x1 = sw * i;
    d += ` Q${f1((x0 + x1) / 2)} ${f1(H + VAL_SCALLOP * 2 + off)} ${f1(i === 0 ? x1 - off : x1)} ${f1(H + off)}`;
  }
  return `${d} L${f1(-off)} ${f1(-off)} Z`;
}

// ---------- font ----------
export interface UmbFont { id: string; name: string; family: string; weight: number }
export const UMB_FONTS: UmbFont[] = [
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weight: 800 },
  { id: 'bvp', name: 'Be Vietnam', family: 'Be Vietnam Pro', weight: 800 },
  { id: 'oswald', name: 'Oswald', family: 'Oswald', weight: 700 },
  { id: 'playfair', name: 'Playfair', family: 'Playfair Display', weight: 800 },
  { id: 'baloo', name: 'Baloo', family: 'Baloo 2', weight: 800 },
  { id: 'brush', name: 'Bút lông', family: 'Mansalva', weight: 400 },
  { id: 'bungee', name: 'Bungee', family: 'Bungee', weight: 400 },
];
export const umbFont = (id: string) => UMB_FONTS.find((f) => f.id === id) || UMB_FONTS[0];
const BODY = 'Be Vietnam Pro';
export const UMB_FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;800&family=Montserrat:wght@800&family=Oswald:wght@700&family=Baloo+2:wght@800&family=Playfair+Display:wght@800&family=Mansalva&family=Bungee&display=swap');`;

export function useUmbFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-umb-fonts') as HTMLLinkElement | null;
    const sheet = new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) {
        link = document.createElement('link'); link.id = 'mivy-umb-fonts'; link.rel = 'stylesheet';
        link.href = UMB_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link);
      }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    const probe = ['800 40px "Montserrat"', '800 40px "Be Vietnam Pro"', '600 40px "Be Vietnam Pro"', '700 40px "Oswald"', '800 40px "Baloo 2"', '800 40px "Playfair Display"'];
    sheet.then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ăâêôơưđ Aa 0123')))).catch(() => null).then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

// ---------- màu vải + mực ----------
export interface UmbPalette { id: string; name: string; base: string; alt: string; ink: string; ink2: string }
export const UMB_PALETTES: UmbPalette[] = [
  { id: 'navy', name: 'Xanh navy', base: '#1E3A6E', alt: '#F4F3EF', ink: '#FFFFFF', ink2: '#E9B949' },
  { id: 'red', name: 'Đỏ', base: '#C21F2E', alt: '#F4F3EF', ink: '#FFFFFF', ink2: '#FFD54A' },
  { id: 'black', name: 'Đen', base: '#1B1C1F', alt: '#44464D', ink: '#FFFFFF', ink2: '#D4AF37' },
  { id: 'green', name: 'Xanh lá', base: '#1E7448', alt: '#F2F1EA', ink: '#FFFFFF', ink2: '#F4D35E' },
  { id: 'orange', name: 'Cam', base: '#EE7419', alt: '#FFFFFF', ink: '#FFFFFF', ink2: '#1B1C1F' },
  { id: 'sky', name: 'Xanh trời', base: '#2A87CF', alt: '#FFFFFF', ink: '#FFFFFF', ink2: '#FFE066' },
  { id: 'cream', name: 'Kem nâu', base: '#EFE5CF', alt: '#6B4A33', ink: '#5A3A22', ink2: '#B5653A' },
  { id: 'pink', name: 'Hồng', base: '#F3A6B8', alt: '#FFFFFF', ink: '#7A1F3D', ink2: '#FFFFFF' },
  { id: 'mint', name: 'Xanh mint', base: '#9DD8C8', alt: '#FFFFFF', ink: '#0F5C4C', ink2: '#FFFFFF' },
  { id: 'beige', name: 'Be', base: '#D9CBB0', alt: '#FFFFFF', ink: '#3B2F22', ink2: '#8C6A43' },
  { id: 'purple', name: 'Tím', base: '#5B2A86', alt: '#F3EEF8', ink: '#FFFFFF', ink2: '#F6C344' },
  { id: 'inkpaper', name: 'Giấy dó · mực son', base: '#F3EBDA', alt: '#1E1A17', ink: '#1E1A17', ink2: '#A8262B' },
  { id: 'tile', name: 'Gạch bông lam', base: '#1F4E79', alt: '#F4EDE0', ink: '#F4EDE0', ink2: '#D9A441' },
  { id: 'retro', name: 'Retro 70s', base: '#F3E6CF', alt: '#2E8C83', ink: '#E8603C', ink2: '#2E8C83' },
  { id: 'candy', name: 'Kẹo hồng', base: '#FBE3EA', alt: '#C23B63', ink: '#E2557A', ink2: '#F0A020' },
  { id: 'teal', name: 'Xanh ngọc', base: '#0F6E6A', alt: '#F4F3EF', ink: '#FFFFFF', ink2: '#F2C14E' },
  { id: 'coral', name: 'San hô', base: '#E8553A', alt: '#FFF4EC', ink: '#FFFFFF', ink2: '#2E3A59' },
  { id: 'mustard', name: 'Vàng mù tạt', base: '#D99A1C', alt: '#FFF6DE', ink: '#2B1B05', ink2: '#7A2E16' },
  { id: 'wine', name: 'Đỏ rượu', base: '#6E1A2C', alt: '#F6EEE6', ink: '#F6E7CF', ink2: '#D9B26F' },
];
export const umbPalette = (id: string) => UMB_PALETTES.find((p) => p.id === id) || UMB_PALETTES[0];
export const isDarkHex = (hex: string) => {
  const s = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
};
/** biến thể màu: múi màu chính / múi màu phụ (xen kẽ) → màu vải + mực tương phản */
export type UmbVariant = 'base' | 'alt';
export function variantColors(p: UmbPalette, v: UmbVariant, inks: 1 | 2): { fabric: string; ink: string; ink2: string } {
  if (v === 'base') return { fabric: p.base, ink: p.ink, ink2: inks === 2 ? p.ink2 : p.ink };
  // múi phụ: mực = màu vải chính (nếu tương phản) hoặc trắng/đen
  const ink = isDarkHex(p.alt) ? '#FFFFFF' : (isDarkHex(p.base) ? p.base : p.ink);
  return { fabric: p.alt, ink, ink2: ink };
}

// ---------- bố cục + mẫu ----------
export type UmbLayout = 'badge' | 'wordmark' | 'stack' | 'hotline' | 'brush' | 'tile' | 'retro' | 'cute';
export const UMB_LAYOUTS: { id: UmbLayout; name: string }[] = [
  { id: 'badge', name: 'Logo tròn + tên' },
  { id: 'wordmark', name: 'Tên thương hiệu to' },
  { id: 'stack', name: 'Logo + tên + hotline' },
  { id: 'hotline', name: 'Tên + hotline to' },
  { id: 'brush', name: 'Thư pháp' },
  { id: 'tile', name: 'Gạch bông' },
  { id: 'retro', name: 'Retro 70s' },
  { id: 'cute', name: 'Dễ thương' },
];
export const UMB_STYLES: { id: string; name: string; layouts: UmbLayout[] }[] = [
  { id: 'classic', name: 'Doanh nghiệp', layouts: ['badge', 'wordmark', 'stack', 'hotline'] },
  { id: 'brush', name: 'Thư pháp', layouts: ['brush'] },
  { id: 'tile', name: 'Gạch bông', layouts: ['tile'] },
  { id: 'retro', name: 'Retro', layouts: ['retro'] },
  { id: 'cute', name: 'Dễ thương', layouts: ['cute'] },
];
const STYLED = (l: UmbLayout) => l === 'brush' || l === 'tile' || l === 'retro' || l === 'cute';
export type UmbPanels = 1 | 2 | 4 | 8;
export const UMB_PANEL_OPTS: { n: UmbPanels; name: string }[] = [
  { n: 1, name: 'In 1 múi' }, { n: 2, name: 'In 2 múi đối diện' }, { n: 4, name: 'In 4 múi cách nhau' }, { n: 8, name: 'In cả 8 múi' },
];
/** múi nào được in (múi 0 = múi quay ra trước) */
export const printedPanels = (n: UmbPanels, N = 8): number[] =>
  n === 1 ? [0] : n === 2 ? [0, N / 2] : n === 4 ? [0, 2, 4, 6] : Array.from({ length: N }, (_, i) => i);

export interface UmbSpec { kind: UmbKind; layout: UmbLayout; palette: string; font: string; panels: UmbPanels; alternate: boolean; inks: 1 | 2 }
export type UmbData = Record<string, string>;
export interface UmbTemplate { id: string; name: string; spec: UmbSpec; data: UmbData }
const T = (id: string, name: string, spec: UmbSpec, data: UmbData): UmbTemplate => ({ id, name, spec, data });
export const UMB_TEMPLATES: UmbTemplate[] = [
  T('bank', 'Ngân hàng · navy xen trắng', { kind: 'hand', layout: 'badge', palette: 'navy', font: 'montserrat', panels: 2, alternate: true, inks: 2 },
    { brand: 'AN KHANG BANK', slogan: 'Đồng hành cùng bạn', phone: '1900 6868', valance: 'AN KHANG BANK · 1900 6868' }),
  T('insure', 'Bảo hiểm · đỏ', { kind: 'hand', layout: 'stack', palette: 'red', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'BẢO AN LIFE', slogan: 'Bảo vệ cả gia đình', phone: '1800 1234', valance: 'BẢO AN LIFE · 1800 1234' }),
  T('gift', 'Quà doanh nghiệp · đen', { kind: 'fold', layout: 'wordmark', palette: 'black', font: 'playfair', panels: 1, alternate: false, inks: 2 },
    { brand: 'Gia Khánh Group', slogan: 'Tri ân khách hàng 2027', phone: '', valance: 'Gia Khánh Group' }),
  T('coffee', 'Quán cà phê · dù kem nâu', { kind: 'patio', layout: 'badge', palette: 'cream', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'MỘC COFFEE', slogan: 'Cà phê rang xay', phone: '0909 123 456', valance: 'MỘC COFFEE · 0909 123 456' }),
  T('milktea', 'Trà sữa · dù hồng', { kind: 'patio', layout: 'wordmark', palette: 'pink', font: 'baloo', panels: 8, alternate: true, inks: 1 },
    { brand: 'Trà Sữa Thu Hà', slogan: 'Ngọt ngào mỗi ngày', phone: '0938 456 789', valance: 'Trà Sữa Thu Hà · 0938 456 789' }),
  T('run', 'Giải chạy · cam', { kind: 'hand', layout: 'wordmark', palette: 'orange', font: 'oswald', panels: 8, alternate: false, inks: 1 },
    { brand: 'RUN FOR GREEN 2027', slogan: 'Chạy vì môi trường', phone: '', valance: 'RUN FOR GREEN 2027' }),
  T('land', 'Bất động sản · navy', { kind: 'fold', layout: 'stack', palette: 'navy', font: 'montserrat', panels: 2, alternate: false, inks: 2 },
    { brand: 'AN KHANG LAND', slogan: 'Sống xanh ven sông', phone: '0909 888 999', valance: 'AN KHANG LAND · 0909 888 999' }),
  T('spa', 'Spa · mint xen trắng', { kind: 'hand', layout: 'badge', palette: 'mint', font: 'playfair', panels: 2, alternate: true, inks: 1 },
    { brand: 'Lotus Spa', slogan: 'Chạm vào thư giãn', phone: '0938 222 333', valance: 'Lotus Spa · 0938 222 333' }),
  T('beer', 'Quán bia · dù xanh lá', { kind: 'patio', layout: 'wordmark', palette: 'green', font: 'oswald', panels: 8, alternate: false, inks: 2 },
    { brand: 'BIA TƯƠI QUỐC BẢO', slogan: 'Mát lạnh mỗi ngày', phone: '0912 345 678', valance: 'BIA TƯƠI QUỐC BẢO · 0912 345 678' }),
  T('school', 'Trường học · xanh trời', { kind: 'fold', layout: 'stack', palette: 'sky', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'Trường Gia Khánh', slogan: 'Học vui – Học thật', phone: '028 3838 1234', valance: 'Trường Gia Khánh' }),
  T('seafood', 'Nhà hàng · dù đỏ xen trắng', { kind: 'patio', layout: 'hotline', palette: 'red', font: 'montserrat', panels: 4, alternate: true, inks: 2 },
    { brand: 'Hải Sản Biển Xanh', slogan: 'Tươi sống mỗi ngày', phone: '0912 345 678', valance: 'HẢI SẢN BIỂN XANH · 0912 345 678' }),
  T('minimal', 'Tối giản · be', { kind: 'hand', layout: 'wordmark', palette: 'beige', font: 'playfair', panels: 1, alternate: false, inks: 1 },
    { brand: 'Thu Hà Studio', slogan: 'thuhastudio.vn', phone: '', valance: 'Thu Hà Studio' }),
  T('pharma', 'Nhà thuốc · xanh trời xen trắng', { kind: 'hand', layout: 'stack', palette: 'sky', font: 'bvp', panels: 4, alternate: true, inks: 2 },
    { brand: 'NHÀ THUỐC AN TÂM', slogan: 'Tận tâm vì sức khoẻ', phone: '1800 6789', valance: 'NHÀ THUỐC AN TÂM · 1800 6789' }),
  T('wedding', 'Tiệc cưới · be', { kind: 'fold', layout: 'wordmark', palette: 'beige', font: 'playfair', panels: 2, alternate: false, inks: 1 },
    { brand: 'Quốc Bảo & Thu Hà', slogan: 'Cảm ơn đã đến chung vui', phone: '', valance: 'Quốc Bảo & Thu Hà' }),
  T('icecream', 'Kem · dù hồng xen kem', { kind: 'patio', layout: 'badge', palette: 'pink', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'KEM GIA KHÁNH', slogan: 'Mát lạnh tuổi thơ', phone: '0909 456 123', valance: 'KEM GIA KHÁNH · 0909 456 123' }),
  T('hotel', 'Khách sạn · đen', { kind: 'hand', layout: 'badge', palette: 'black', font: 'playfair', panels: 2, alternate: false, inks: 2 },
    { brand: 'AN NHIÊN HOTEL', slogan: 'Resort & Spa', phone: '0258 3838 999', valance: 'AN NHIÊN HOTEL' }),
  T('telco', 'Viễn thông · tím', { kind: 'hand', layout: 'hotline', palette: 'purple', font: 'montserrat', panels: 8, alternate: false, inks: 1 },
    { brand: 'AN KHANG MOBILE', slogan: 'Kết nối mọi nơi', phone: '1800 9090', valance: 'AN KHANG MOBILE · 1800 9090' }),
  T('cafe-fold', 'Cà phê · dù gấp cam', { kind: 'fold', layout: 'badge', palette: 'orange', font: 'oswald', panels: 4, alternate: true, inks: 2 },
    { brand: 'CÀ PHÊ PHỐ', slogan: 'Đậm vị Sài Gòn', phone: '0918 222 444', valance: 'CÀ PHÊ PHỐ' }),
  T('resort', 'Resort biển · mint', { kind: 'patio', layout: 'wordmark', palette: 'mint', font: 'playfair', panels: 8, alternate: true, inks: 1 },
    { brand: 'Biển Xanh Resort', slogan: 'Nghỉ dưỡng bên biển', phone: '0258 3666 777', valance: 'BIỂN XANH RESORT · 0258 3666 777' }),
  T('garage', 'Garage ô tô · đen vàng', { kind: 'patio', layout: 'hotline', palette: 'black', font: 'oswald', panels: 4, alternate: false, inks: 2 },
    { brand: 'AUTO QUỐC BẢO', slogan: 'Sửa chữa · bảo dưỡng', phone: '0909 777 888', valance: 'AUTO QUỐC BẢO · 0909 777 888' }),
  T('kids', 'Mầm non · xanh trời', { kind: 'fold', layout: 'stack', palette: 'sky', font: 'baloo', panels: 8, alternate: true, inks: 2 },
    { brand: 'Mầm Non Thu Hà', slogan: 'Vui chơi – Khám phá', phone: '028 3939 2468', valance: 'MẦM NON THU HÀ' }),
  T('hotel-2', 'Khách sạn · đen ánh kim', { kind: 'fold', layout: 'badge', palette: 'black', font: 'playfair', panels: 2, alternate: false, inks: 2 },
    { brand: 'SAO MAI HOTEL', slogan: 'Kỳ nghỉ trọn vẹn', phone: '0909 777 888', valance: 'SAO MAI HOTEL · 0909 777 888' }),
  T('pharma-fold', 'Nhà thuốc · gấp xanh lá', { kind: 'fold', layout: 'hotline', palette: 'green', font: 'bvp', panels: 4, alternate: true, inks: 2 },
    { brand: 'NHÀ THUỐC AN TÂM', slogan: 'Sức khoẻ cả nhà', phone: '1800 6060', valance: 'NHÀ THUỐC AN TÂM · 1800 6060' }),
  T('icecream-2', 'Kem · dù tím xen trắng', { kind: 'patio', layout: 'wordmark', palette: 'purple', font: 'baloo', panels: 8, alternate: true, inks: 1 },
    { brand: 'Kem Bảo Ngọc', slogan: 'Mát lạnh mùa hè', phone: '0938 111 222', valance: 'Kem Bảo Ngọc · 0938 111 222' }),
  T('juice', 'Nước ép · dù cam', { kind: 'patio', layout: 'badge', palette: 'orange', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'ÉP TƯƠI GIA KHÁNH', slogan: 'Trái cây tươi mỗi ngày', phone: '0909 333 444', valance: 'ÉP TƯƠI GIA KHÁNH · 0909 333 444' }),
  T('event-sky', 'Sự kiện · xanh trời', { kind: 'hand', layout: 'wordmark', palette: 'sky', font: 'montserrat', panels: 8, alternate: false, inks: 1 },
    { brand: 'AN KHANG FESTIVAL 2027', slogan: 'Mùa hè sôi động', phone: '', valance: 'AN KHANG FESTIVAL 2027' }),
  T('telecom', 'Viễn thông · đỏ xen trắng', { kind: 'hand', layout: 'hotline', palette: 'red', font: 'oswald', panels: 2, alternate: true, inks: 2 },
    { brand: 'AK MOBILE', slogan: 'Kết nối mọi miền', phone: '1800 1090', valance: 'AK MOBILE · 1800 1090' }),
  T('wedding-gift', 'Quà cưới · be', { kind: 'fold', layout: 'wordmark', palette: 'beige', font: 'playfair', panels: 1, alternate: false, inks: 1 },
    { brand: 'Quốc Bảo & Thu Hà', slogan: '20.12.2026 · Cảm ơn đã đến chung vui', phone: '', valance: 'Quốc Bảo & Thu Hà' }),
  T('resort-mint', 'Resort · dù mint', { kind: 'patio', layout: 'stack', palette: 'mint', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'GIA KHÁNH RESORT', slogan: 'Biển xanh · nắng vàng', phone: '0912 678 678', valance: 'GIA KHÁNH RESORT · 0912 678 678' }),
  T('brush-tea', 'Thư pháp · trà quán giấy dó', { kind: 'patio', layout: 'brush', palette: 'inkpaper', font: 'brush', panels: 4, alternate: false, inks: 2 },
    { brand: 'Trà An Nhiên', slogan: 'chậm lại · thưởng trà', phone: '', valance: 'TRÀ AN NHIÊN · 0909 868 686' }),
  T('brush-black', 'Thư pháp · đen vàng', { kind: 'fold', layout: 'brush', palette: 'black', font: 'brush', panels: 2, alternate: false, inks: 2 },
    { brand: 'Tâm An', slogan: 'vạn sự an', phone: '', valance: 'Tâm An' }),
  T('tile-cafe', 'Gạch bông · cà phê lam', { kind: 'patio', layout: 'tile', palette: 'tile', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'Sài Gòn Xưa', slogan: 'cà phê · gạch bông', phone: '', valance: 'CÀ PHÊ SÀI GÒN XƯA' }),
  T('tile-red', 'Gạch bông · đỏ xen kem', { kind: 'hand', layout: 'tile', palette: 'red', font: 'playfair', panels: 2, alternate: true, inks: 2 },
    { brand: 'Nhà Xưa', slogan: 'quán cơm gia đình', phone: '', valance: 'NHÀ XƯA' }),
  T('retro-cream', 'Retro 70s · kem cam', { kind: 'patio', layout: 'retro', palette: 'retro', font: 'bungee', panels: 4, alternate: true, inks: 2 },
    { brand: 'Groovy', slogan: 'kem · nước ép', phone: '', valance: 'GROOVY · 0912 345 678' }),
  T('retro-navy', 'Retro 70s · navy', { kind: 'hand', layout: 'retro', palette: 'navy', font: 'bungee', panels: 2, alternate: false, inks: 2 },
    { brand: 'Good Vibes', slogan: 'stay groovy', phone: '', valance: 'GOOD VIBES' }),
  T('cute-candy', 'Dễ thương · kẹo hồng', { kind: 'fold', layout: 'cute', palette: 'candy', font: 'baloo', panels: 4, alternate: false, inks: 2 },
    { brand: 'Meo Meo', slogan: 'trời mưa vẫn vui!', phone: '', valance: 'Meo Meo' }),
  T('cute-mint', 'Dễ thương · mint', { kind: 'hand', layout: 'cute', palette: 'mint', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'Bé Bông', slogan: 'đi học không ướt', phone: '', valance: 'Bé Bông' }),
  T('brush-red', 'Thư pháp · đỏ son', { kind: 'hand', layout: 'brush', palette: 'red', font: 'brush', panels: 2, alternate: true, inks: 1 },
    { brand: 'Trà An Nhiên', slogan: 'tĩnh tâm · thưởng trà', phone: '', valance: 'An Nhiên' }),
  T('tile-navy', 'Gạch bông · navy', { kind: 'fold', layout: 'tile', palette: 'navy', font: 'playfair', panels: 2, alternate: true, inks: 2 },
    { brand: 'Gạch Bông Café', slogan: 'Sài Gòn xưa', phone: '0909 135 246', valance: 'Gạch Bông' }),
  T('retro-orange', 'Retro 70s · cam', { kind: 'patio', layout: 'retro', palette: 'orange', font: 'bungee', panels: 4, alternate: true, inks: 2 },
    { brand: 'Groovy Store', slogan: 'good vibes only', phone: '', valance: 'Groovy' }),
  T('brush-green', 'Thư pháp · xanh lá', { kind: 'hand', layout: 'brush', palette: 'green', font: 'brush', panels: 2, alternate: false, inks: 2 },
    { brand: 'Trà Mộc', slogan: 'xanh mát · an lành', phone: '', valance: 'TRÀ MỘC · 0903 246 810' }),
  T('tile-purple', 'Gạch bông · tím', { kind: 'patio', layout: 'tile', palette: 'purple', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'Hoa Tím Homestay', slogan: 'Đà Lạt mộng mơ', phone: '0918 222 333', valance: 'HOA TÍM HOMESTAY' }),
  T('retro-sky', 'Retro 70s · xanh trời', { kind: 'fold', layout: 'retro', palette: 'sky', font: 'bungee', panels: 4, alternate: false, inks: 2 },
    { brand: 'Sunny Day', slogan: 'mưa nắng đều vui', phone: '', valance: 'SUNNY DAY' }),
  T('cute-pink', 'Dễ thương · hồng', { kind: 'hand', layout: 'cute', palette: 'pink', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'Thỏ Hồng', slogan: 'che mưa cho bé', phone: '', valance: 'Thỏ Hồng' }),
  T('m60-hand-badge-teal-0', 'Nhà thuốc · xanh ngọc xen trắng', { kind: 'hand', layout: 'badge', palette: 'teal', font: 'montserrat', panels: 2, alternate: true, inks: 2 },
    { brand: 'NHÀ THUỐC AN KHANG', slogan: 'Tận tâm vì sức khoẻ', phone: '1900 6868', valance: 'NHÀ THUỐC AN KHANG · 1900 6868' }),
  T('m60-hand-stack-coral-1', 'Trà sữa · dù cầm tay san hô', { kind: 'hand', layout: 'stack', palette: 'coral', font: 'baloo', panels: 4, alternate: false, inks: 2 },
    { brand: 'TRÀ SỮA BẢO NGỌC', slogan: 'Ngọt ngào mỗi ngày', phone: '0937 111 333', valance: 'TRÀ SỮA BẢO NGỌC · 0937 111 333' }),
  T('m60-fold-wordmark-wine-2', 'Quà tri ân · đỏ rượu', { kind: 'fold', layout: 'wordmark', palette: 'wine', font: 'playfair', panels: 1, alternate: false, inks: 2 },
    { brand: 'Thu Hà Jewelry', slogan: 'Tri ân khách hàng', phone: '0909 456 123', valance: 'Thu Hà Jewelry · 0909 456 123' }),
  T('m60-fold-hotline-mustard-3', 'Giao hàng · mù tạt', { kind: 'fold', layout: 'hotline', palette: 'mustard', font: 'oswald', panels: 2, alternate: false, inks: 2 },
    { brand: 'GIAO NHANH QUỐC BẢO', slogan: 'Giao trong 2 giờ', phone: '1900 2468', valance: 'GIAO NHANH QUỐC BẢO · 1900 2468' }),
  T('m60-patio-badge-coral-4', 'Quán ăn · dù sân san hô', { kind: 'patio', layout: 'badge', palette: 'coral', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'QUÁN NGON GIA KHÁNH', slogan: 'Cơm nhà – Ấm lòng', phone: '0938 456 789', valance: 'QUÁN NGON GIA KHÁNH · 0938 456 789' }),
  T('m60-patio-wordmark-teal-5', 'Quán nước · dù sân xanh ngọc', { kind: 'patio', layout: 'wordmark', palette: 'teal', font: 'montserrat', panels: 8, alternate: true, inks: 2 },
    { brand: 'NƯỚC MÍA AN KHANG', slogan: 'Mát lạnh mỗi ngày', phone: '0909 135 246', valance: 'NƯỚC MÍA AN KHANG · 0909 135 246' }),
  T('m60-patio-stack-mustard-6', 'Bánh mì · dù sân mù tạt', { kind: 'patio', layout: 'stack', palette: 'mustard', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'BÁNH MÌ CÔ HÀ', slogan: 'Nóng giòn mỗi sáng', phone: '0933 198 019', valance: 'BÁNH MÌ CÔ HÀ · 0933 198 019' }),
  T('m60-patio-hotline-wine-7', 'Quán nhậu · dù đỏ rượu', { kind: 'patio', layout: 'hotline', palette: 'wine', font: 'oswald', panels: 4, alternate: false, inks: 2 },
    { brand: 'NHẬU QUỐC BẢO', slogan: 'Bia lạnh – Mồi ngon', phone: '0938 222 111', valance: 'NHẬU QUỐC BẢO · 0938 222 111' }),
  T('m60-hand-wordmark-mustard-8', 'Mỹ phẩm · vàng xen kem', { kind: 'hand', layout: 'wordmark', palette: 'mustard', font: 'playfair', panels: 2, alternate: true, inks: 1 },
    { brand: 'BẢO NGỌC BEAUTY', slogan: 'Đẹp mỗi ngày', phone: '0909 789 123', valance: 'BẢO NGỌC BEAUTY · 0909 789 123' }),
  T('m60-fold-badge-teal-9', 'Ngân hàng · xanh ngọc', { kind: 'fold', layout: 'badge', palette: 'teal', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'AN KHANG FINANCE', slogan: 'Vay nhanh – Lãi thấp', phone: '1800 6868', valance: 'AN KHANG FINANCE · 1800 6868' }),
  T('m60-patio-brush-wine-10', 'Trà quán · thư pháp đỏ rượu', { kind: 'patio', layout: 'brush', palette: 'wine', font: 'brush', panels: 4, alternate: false, inks: 2 },
    { brand: 'TRÀ QUÁN AN NHIÊN', slogan: 'Thưởng trà – Tĩnh tâm', phone: '0909 246 135', valance: 'TRÀ QUÁN AN NHIÊN · 0909 246 135' }),
  T('m60-patio-tile-teal-11', 'Cà phê · gạch bông xanh ngọc', { kind: 'patio', layout: 'tile', palette: 'teal', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'CÀ PHÊ GẠCH BÔNG', slogan: 'Sài Gòn xưa', phone: '0966 135 579', valance: 'CÀ PHÊ GẠCH BÔNG · 0966 135 579' }),
  T('m60-patio-retro-mustard-12', 'Gà rán · retro mù tạt', { kind: 'patio', layout: 'retro', palette: 'mustard', font: 'bungee', panels: 4, alternate: true, inks: 2 },
    { brand: 'GÀ RÁN 1975', slogan: 'Giòn rụm – Nóng hổi', phone: '0938 777 555', valance: 'GÀ RÁN 1975 · 0938 777 555' }),
  T('m60-hand-cute-coral-13', 'Tiệm bánh · dễ thương san hô', { kind: 'hand', layout: 'cute', palette: 'coral', font: 'baloo', panels: 2, alternate: false, inks: 2 },
    { brand: 'TIỆM BÁNH MOCHI', slogan: 'Ngọt ngào cho bé', phone: '0918 246 357', valance: 'TIỆM BÁNH MOCHI · 0918 246 357' }),
  T('m60-fold-retro-coral-14', 'Shop thời trang · retro', { kind: 'fold', layout: 'retro', palette: 'coral', font: 'bungee', panels: 2, alternate: false, inks: 2 },
    { brand: 'THU HÀ FASHION', slogan: 'Mặc đẹp mỗi ngày', phone: '0909 864 975', valance: 'THU HÀ FASHION · 0909 864 975' }),
  T('m60-hand-tile-wine-15', 'Khách sạn · gạch bông đỏ rượu', { kind: 'hand', layout: 'tile', palette: 'wine', font: 'playfair', panels: 2, alternate: true, inks: 2 },
    { brand: 'KHÁCH SẠN GIA KHÁNH', slogan: 'Nghỉ dưỡng – Thư thái', phone: '028 3822 1234', valance: 'KHÁCH SẠN GIA KHÁNH · 028 3822 1234' }),
  T('m76-tile-wine-1', 'Gạch bông · Đỏ rượu', { kind: 'fold', layout: 'tile', palette: 'wine', font: 'playfair', panels: 2, alternate: true, inks: 2 },
    { brand: 'Gạch Bông Café', slogan: 'Sài Gòn xưa', phone: '0909 135 246', valance: 'Gạch Bông' }),
  T('m76-wordmark-teal-2', 'Quà doanh nghiệp · Xanh ngọc', { kind: 'fold', layout: 'wordmark', palette: 'teal', font: 'playfair', panels: 1, alternate: false, inks: 2 },
    { brand: 'Gia Khánh Group', slogan: 'Tri ân khách hàng 2027', phone: '', valance: 'Gia Khánh Group' }),
  T('m76-cute-black-3', 'Dễ thương · Đen', { kind: 'hand', layout: 'cute', palette: 'black', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'Bé Bông', slogan: 'đi học không ướt', phone: '', valance: 'Bé Bông' }),
  T('m76-retro-red-4', 'Retro 70s · Đỏ', { kind: 'patio', layout: 'retro', palette: 'red', font: 'bungee', panels: 4, alternate: true, inks: 2 },
    { brand: 'Groovy', slogan: 'kem · nước ép', phone: '', valance: 'GROOVY · 0912 345 678' }),
  T('m76-badge-candy-5', 'Khách sạn · Đỏ rượu', { kind: 'fold', layout: 'badge', palette: 'wine', font: 'playfair', panels: 2, alternate: false, inks: 2 },
    { brand: 'SAO MAI HOTEL', slogan: 'Kỳ nghỉ trọn vẹn', phone: '0909 777 888', valance: 'SAO MAI HOTEL · 0909 777 888' }),
  T('m76-hotline-candy-6', 'Viễn thông · Đỏ rượu', { kind: 'hand', layout: 'hotline', palette: 'wine', font: 'montserrat', panels: 8, alternate: false, inks: 1 },
    { brand: 'AN KHANG MOBILE', slogan: 'Kết nối mọi nơi', phone: '1800 9090', valance: 'AN KHANG MOBILE · 1800 9090' }),
  T('m76-brush-red-7', 'Trà quán · Đỏ', { kind: 'patio', layout: 'brush', palette: 'red', font: 'brush', panels: 4, alternate: false, inks: 2 },
    { brand: 'TRÀ QUÁN AN NHIÊN', slogan: 'Thưởng trà – Tĩnh tâm', phone: '0909 246 135', valance: 'TRÀ QUÁN AN NHIÊN · 0909 246 135' }),
  T('m76-stack-wine-8', 'Bảo hiểm · Đỏ rượu', { kind: 'hand', layout: 'stack', palette: 'wine', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'BẢO AN LIFE', slogan: 'Bảo vệ cả gia đình', phone: '1800 1234', valance: 'BẢO AN LIFE · 1800 1234' }),
  T('m76-tile-mint-9', 'Gạch bông · Xanh mint', { kind: 'patio', layout: 'tile', palette: 'mint', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'Sài Gòn Xưa', slogan: 'cà phê · gạch bông', phone: '', valance: 'CÀ PHÊ SÀI GÒN XƯA' }),
  T('m76-wordmark-purple-10', 'Quà cưới · Tím', { kind: 'fold', layout: 'wordmark', palette: 'purple', font: 'playfair', panels: 1, alternate: false, inks: 1 },
    { brand: 'Quốc Bảo & Thu Hà', slogan: '20.12.2026 · Cảm ơn đã đến chung vui', phone: '', valance: 'Quốc Bảo & Thu Hà' }),
  T('m76-cute-mint-11', 'Dễ thương · Xanh ngọc đậm', { kind: 'fold', layout: 'cute', palette: 'teal', font: 'baloo', panels: 4, alternate: false, inks: 2 },
    { brand: 'Meo Meo', slogan: 'trời mưa vẫn vui!', phone: '', valance: 'Meo Meo' }),
  T('m76-retro-tile-12', 'Retro 70s · Gạch bông', { kind: 'patio', layout: 'retro', palette: 'tile', font: 'bungee', panels: 4, alternate: true, inks: 2 },
    { brand: 'Groovy', slogan: 'kem · nước ép', phone: '', valance: 'GROOVY · 0912 345 678' }),
  T('m76-badge-cream-13', 'Khách sạn · Xanh ngọc', { kind: 'fold', layout: 'badge', palette: 'teal', font: 'playfair', panels: 2, alternate: false, inks: 2 },
    { brand: 'SAO MAI HOTEL', slogan: 'Kỳ nghỉ trọn vẹn', phone: '0909 777 888', valance: 'SAO MAI HOTEL · 0909 777 888' }),
  T('m76-hotline-coral-14', 'Viễn thông · San hô', { kind: 'hand', layout: 'hotline', palette: 'coral', font: 'oswald', panels: 2, alternate: true, inks: 2 },
    { brand: 'AK MOBILE', slogan: 'Kết nối mọi miền', phone: '1800 1090', valance: 'AK MOBILE · 1800 1090' }),
  T('m76-brush-navy-15', 'Trà quán · Xanh navy', { kind: 'patio', layout: 'brush', palette: 'navy', font: 'brush', panels: 4, alternate: false, inks: 2 },
    { brand: 'TRÀ QUÁN AN NHIÊN', slogan: 'Thưởng trà – Tĩnh tâm', phone: '0909 246 135', valance: 'TRÀ QUÁN AN NHIÊN · 0909 246 135' }),
  T('m76-stack-coral-16', 'Trường học · San hô', { kind: 'fold', layout: 'stack', palette: 'coral', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'Trường Gia Khánh', slogan: 'Học vui – Học thật', phone: '028 3838 1234', valance: 'Trường Gia Khánh' }),
  T('m108-cute-navy-1', 'Dễ thương · Xanh navy', { kind: 'fold', layout: 'cute', palette: 'navy', font: 'baloo', panels: 4, alternate: false, inks: 2 },
    { brand: 'Meo Meo', slogan: 'trời mưa vẫn vui!', phone: '', valance: 'Meo Meo' }),
  T('m108-badge-green-2', 'Nước ép · Xanh lá', { kind: 'patio', layout: 'badge', palette: 'green', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'ÉP TƯƠI GIA KHÁNH', slogan: 'Trái cây tươi mỗi ngày', phone: '0909 333 444', valance: 'ÉP TƯƠI GIA KHÁNH · 0909 333 444' }),
  T('m108-tile-red-3', 'Gạch bông · Đỏ', { kind: 'patio', layout: 'tile', palette: 'red', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'Hoa Tím Homestay', slogan: 'Đà Lạt mộng mơ', phone: '0918 222 333', valance: 'HOA TÍM HOMESTAY' }),
  T('m108-brush-retro-4', 'Thư pháp · Retro', { kind: 'patio', layout: 'brush', palette: 'retro', font: 'brush', panels: 4, alternate: false, inks: 2 },
    { brand: 'Trà An Nhiên', slogan: 'chậm lại · thưởng trà', phone: '', valance: 'TRÀ AN NHIÊN · 0909 868 686' }),
  T('m108-wordmark-purple-5', 'Tối giản · Tím', { kind: 'hand', layout: 'wordmark', palette: 'purple', font: 'playfair', panels: 1, alternate: false, inks: 1 },
    { brand: 'Thu Hà Studio', slogan: 'thuhastudio.vn', phone: '', valance: 'Thu Hà Studio' }),
  T('m108-hotline-green-6', 'Viễn thông · Xanh lá', { kind: 'hand', layout: 'hotline', palette: 'green', font: 'montserrat', panels: 8, alternate: false, inks: 1 },
    { brand: 'AN KHANG MOBILE', slogan: 'Kết nối mọi nơi', phone: '1800 9090', valance: 'AN KHANG MOBILE · 1800 9090' }),
  T('m108-retro-cream-7', 'Retro cầm tay · Kem nâu', { kind: 'hand', layout: 'retro', palette: 'cream', font: 'bungee', panels: 2, alternate: false, inks: 2 },
    { brand: 'Good Vibes', slogan: 'stay groovy', phone: '', valance: 'GOOD VIBES' }),
  T('m108-stack-purple-8', 'Resort · Tím', { kind: 'patio', layout: 'stack', palette: 'purple', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'GIA KHÁNH RESORT', slogan: 'Biển xanh · nắng vàng', phone: '0912 678 678', valance: 'GIA KHÁNH RESORT · 0912 678 678' }),
  T('m108-cute-sky-9', 'Dễ thương · Xanh trời', { kind: 'fold', layout: 'cute', palette: 'sky', font: 'baloo', panels: 4, alternate: false, inks: 2 },
    { brand: 'Meo Meo', slogan: 'trời mưa vẫn vui!', phone: '', valance: 'Meo Meo' }),
  T('m108-badge-coral-10', 'Khách sạn · San hô', { kind: 'hand', layout: 'badge', palette: 'coral', font: 'playfair', panels: 2, alternate: false, inks: 2 },
    { brand: 'AN NHIÊN HOTEL', slogan: 'Resort & Spa', phone: '0258 3838 999', valance: 'AN NHIÊN HOTEL' }),
  T('m108-tile-coral-11', 'Gạch bông gấp · San hô', { kind: 'fold', layout: 'tile', palette: 'coral', font: 'playfair', panels: 2, alternate: true, inks: 2 },
    { brand: 'Gạch Bông Café', slogan: 'Sài Gòn xưa', phone: '0909 135 246', valance: 'Gạch Bông' }),
  T('m108-brush-sky-12', 'Thư pháp · Xanh trời', { kind: 'patio', layout: 'brush', palette: 'sky', font: 'brush', panels: 4, alternate: false, inks: 2 },
    { brand: 'Trà An Nhiên', slogan: 'chậm lại · thưởng trà', phone: '', valance: 'TRÀ AN NHIÊN · 0909 868 686' }),
  T('m108-wordmark-sky-13', 'Quán bia · Xanh trời', { kind: 'patio', layout: 'wordmark', palette: 'sky', font: 'oswald', panels: 8, alternate: false, inks: 2 },
    { brand: 'BIA TƯƠI QUỐC BẢO', slogan: 'Mát lạnh mỗi ngày', phone: '0912 345 678', valance: 'BIA TƯƠI QUỐC BẢO · 0912 345 678' }),
  T('m108-hotline-coral-14', 'Quán nhậu · San hô', { kind: 'patio', layout: 'hotline', palette: 'coral', font: 'oswald', panels: 4, alternate: false, inks: 2 },
    { brand: 'NHẬU QUỐC BẢO', slogan: 'Bia lạnh – Mồi ngon', phone: '0938 222 111', valance: 'NHẬU QUỐC BẢO · 0938 222 111' }),
  T('m108-retro-mint-15', 'Retro 70s · Xanh mint', { kind: 'fold', layout: 'retro', palette: 'mint', font: 'bungee', panels: 4, alternate: false, inks: 2 },
    { brand: 'Sunny Day', slogan: 'mưa nắng đều vui', phone: '', valance: 'SUNNY DAY' }),
  T('m108-stack-navy-16', 'Bảo hiểm · Xanh navy', { kind: 'hand', layout: 'stack', palette: 'navy', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'BẢO AN LIFE', slogan: 'Bảo vệ cả gia đình', phone: '1800 1234', valance: 'BẢO AN LIFE · 1800 1234' }),
  T('m92-retro-green-1', 'Retro 70s · Xanh lá', { kind: 'fold', layout: 'retro', palette: 'green', font: 'bungee', panels: 4, alternate: false, inks: 2 },
    { brand: 'Sunny Day', slogan: 'mưa nắng đều vui', phone: '', valance: 'SUNNY DAY' }),
  T('m92-badge-pink-2', 'Ngân hàng · Hồng', { kind: 'hand', layout: 'badge', palette: 'pink', font: 'montserrat', panels: 2, alternate: true, inks: 2 },
    { brand: 'AN KHANG BANK', slogan: 'Đồng hành cùng bạn', phone: '1900 6868', valance: 'AN KHANG BANK · 1900 6868' }),
  T('m92-cute-mustard-3', 'Dễ thương · Vàng mù tạt', { kind: 'fold', layout: 'cute', palette: 'mustard', font: 'baloo', panels: 4, alternate: false, inks: 2 },
    { brand: 'Meo Meo', slogan: 'trời mưa vẫn vui!', phone: '', valance: 'Meo Meo' }),
  T('m92-wordmark-coral-4', 'Trà sữa · San hô', { kind: 'patio', layout: 'wordmark', palette: 'coral', font: 'baloo', panels: 8, alternate: true, inks: 1 },
    { brand: 'Trà Sữa Thu Hà', slogan: 'Ngọt ngào mỗi ngày', phone: '0938 456 789', valance: 'Trà Sữa Thu Hà · 0938 456 789' }),
  T('m92-hotline-navy-5', 'Viễn thông · Xanh navy', { kind: 'hand', layout: 'hotline', palette: 'navy', font: 'montserrat', panels: 8, alternate: false, inks: 1 },
    { brand: 'AN KHANG MOBILE', slogan: 'Kết nối mọi nơi', phone: '1800 9090', valance: 'AN KHANG MOBILE · 1800 9090' }),
  T('m92-stack-black-6', 'Bảo hiểm · Đen', { kind: 'hand', layout: 'stack', palette: 'black', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'BẢO AN LIFE', slogan: 'Bảo vệ cả gia đình', phone: '1800 1234', valance: 'BẢO AN LIFE · 1800 1234' }),
  T('m92-tile-mustard-7', 'Gạch bông · Vàng mù tạt', { kind: 'patio', layout: 'tile', palette: 'mustard', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'Hoa Tím Homestay', slogan: 'Đà Lạt mộng mơ', phone: '0918 222 333', valance: 'HOA TÍM HOMESTAY' }),
  T('m92-brush-mint-8', 'Trà quán · Xanh mint', { kind: 'patio', layout: 'brush', palette: 'mint', font: 'brush', panels: 4, alternate: false, inks: 2 },
    { brand: 'TRÀ QUÁN AN NHIÊN', slogan: 'Thưởng trà – Tĩnh tâm', phone: '0909 246 135', valance: 'TRÀ QUÁN AN NHIÊN · 0909 246 135' }),
  T('m92-retro-tile-9', 'Retro cầm tay · Gạch bông', { kind: 'hand', layout: 'retro', palette: 'tile', font: 'bungee', panels: 2, alternate: false, inks: 2 },
    { brand: 'Good Vibes', slogan: 'stay groovy', phone: '', valance: 'GOOD VIBES' }),
  T('m92-badge-retro-10', 'Spa · Retro', { kind: 'hand', layout: 'badge', palette: 'retro', font: 'playfair', panels: 2, alternate: true, inks: 1 },
    { brand: 'Lotus Spa', slogan: 'Chạm vào thư giãn', phone: '0938 222 333', valance: 'Lotus Spa · 0938 222 333' }),
  T('m92-cute-coral-11', 'Dễ thương · San hô', { kind: 'fold', layout: 'cute', palette: 'coral', font: 'baloo', panels: 4, alternate: false, inks: 2 },
    { brand: 'Meo Meo', slogan: 'trời mưa vẫn vui!', phone: '', valance: 'Meo Meo' }),
  T('m92-wordmark-red-12', 'Tiệc cưới · Đỏ', { kind: 'fold', layout: 'wordmark', palette: 'red', font: 'playfair', panels: 2, alternate: false, inks: 1 },
    { brand: 'Quốc Bảo & Thu Hà', slogan: 'Cảm ơn đã đến chung vui', phone: '', valance: 'Quốc Bảo & Thu Hà' }),
  T('m92-hotline-tile-13', 'Viễn thông · Gạch bông', { kind: 'hand', layout: 'hotline', palette: 'tile', font: 'montserrat', panels: 8, alternate: false, inks: 1 },
    { brand: 'AN KHANG MOBILE', slogan: 'Kết nối mọi nơi', phone: '1800 9090', valance: 'AN KHANG MOBILE · 1800 9090' }),
  T('m92-stack-navy-14', 'Bánh mì · Xanh navy', { kind: 'patio', layout: 'stack', palette: 'navy', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'BÁNH MÌ CÔ HÀ', slogan: 'Nóng giòn mỗi sáng', phone: '0933 198 019', valance: 'BÁNH MÌ CÔ HÀ · 0933 198 019' }),
  T('m92-tile-mint-15', 'Gạch bông gấp · Xanh mint', { kind: 'fold', layout: 'tile', palette: 'mint', font: 'playfair', panels: 2, alternate: true, inks: 2 },
    { brand: 'Gạch Bông Café', slogan: 'Sài Gòn xưa', phone: '0909 135 246', valance: 'Gạch Bông' }),
  T('m92-brush-mustard-16', 'Trà quán · Vàng mù tạt', { kind: 'patio', layout: 'brush', palette: 'mustard', font: 'brush', panels: 4, alternate: false, inks: 2 },
    { brand: 'TRÀ QUÁN AN NHIÊN', slogan: 'Thưởng trà – Tĩnh tâm', phone: '0909 246 135', valance: 'TRÀ QUÁN AN NHIÊN · 0909 246 135' }),
  // m188
  T('m188-badge-retro-10-pink-1', 'Spa · hồng xen trắng', { kind: 'hand', layout: 'badge', palette: 'pink', font: 'playfair', panels: 2, alternate: true, inks: 1 },
    { brand: 'Lotus Spa', slogan: 'Chạm vào thư giãn', phone: '0938 222 333', valance: 'Lotus Spa · 0938 222 333' }),
  T('m188-retro-cream-navy-2', 'Retro 70s · xanh navy xen trắng', { kind: 'patio', layout: 'retro', palette: 'navy', font: 'bungee', panels: 4, alternate: true, inks: 2 },
    { brand: 'Groovy', slogan: 'kem · nước ép', phone: '', valance: 'GROOVY · 0912 345 678' }),
  T('m188-wordmark-sky-13-mint-3', 'Quán bia · xanh mint', { kind: 'patio', layout: 'wordmark', palette: 'mint', font: 'oswald', panels: 8, alternate: false, inks: 2 },
    { brand: 'BIA TƯƠI QUỐC BẢO', slogan: 'Mát lạnh mỗi ngày', phone: '0912 345 678', valance: 'BIA TƯƠI QUỐC BẢO · 0912 345 678' }),
  T('m188-patio-stack-mustard-6-mint-4', 'Bánh mì · xanh mint xen trắng', { kind: 'patio', layout: 'stack', palette: 'mint', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'BÁNH MÌ CÔ HÀ', slogan: 'Nóng giòn mỗi sáng', phone: '0933 198 019', valance: 'BÁNH MÌ CÔ HÀ · 0933 198 019' }),
  T('m188-hand-badge-teal-0-beige-5', 'Nhà thuốc · be xen trắng', { kind: 'hand', layout: 'badge', palette: 'beige', font: 'montserrat', panels: 2, alternate: true, inks: 2 },
    { brand: 'NHÀ THUỐC AN KHANG', slogan: 'Tận tâm vì sức khoẻ', phone: '1900 6868', valance: 'NHÀ THUỐC AN KHANG · 1900 6868' }),
  T('m188-retro-navy-green-6', 'Retro 70s · xanh lá', { kind: 'hand', layout: 'retro', palette: 'green', font: 'bungee', panels: 2, alternate: false, inks: 2 },
    { brand: 'Good Vibes', slogan: 'stay groovy', phone: '', valance: 'GOOD VIBES' }),
  T('m188-wedding-navy-7', 'Tiệc cưới · xanh navy', { kind: 'fold', layout: 'wordmark', palette: 'navy', font: 'playfair', panels: 2, alternate: false, inks: 1 },
    { brand: 'Quốc Bảo & Thu Hà', slogan: 'Cảm ơn đã đến chung vui', phone: '', valance: 'Quốc Bảo & Thu Hà' }),
  T('m188-wordmark-sky-13-coral-8', 'Quán bia · san hô', { kind: 'patio', layout: 'wordmark', palette: 'coral', font: 'oswald', panels: 8, alternate: false, inks: 2 },
    { brand: 'BIA TƯƠI QUỐC BẢO', slogan: 'Mát lạnh mỗi ngày', phone: '0912 345 678', valance: 'BIA TƯƠI QUỐC BẢO · 0912 345 678' }),
  T('m188-stack-navy-16-teal-9', 'Bảo hiểm · xanh ngọc', { kind: 'hand', layout: 'stack', palette: 'teal', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'BẢO AN LIFE', slogan: 'Bảo vệ cả gia đình', phone: '1800 1234', valance: 'BẢO AN LIFE · 1800 1234' }),
  T('m188-tile-wine-1-inkpaper-10', 'Gạch bông · giấy dó · mực son xen trắng', { kind: 'fold', layout: 'tile', palette: 'inkpaper', font: 'playfair', panels: 2, alternate: true, inks: 2 },
    { brand: 'Gạch Bông Café', slogan: 'Sài Gòn xưa', phone: '0909 135 246', valance: 'Gạch Bông' }),
  T('m188-brush-green-tile-11', 'Thư pháp · gạch bông lam', { kind: 'hand', layout: 'brush', palette: 'tile', font: 'brush', panels: 2, alternate: false, inks: 2 },
    { brand: 'Trà Mộc', slogan: 'xanh mát · an lành', phone: '', valance: 'TRÀ MỘC · 0903 246 810' }),
  T('m188-school-cream-12', 'Trường học · kem nâu', { kind: 'fold', layout: 'stack', palette: 'cream', font: 'bvp', panels: 4, alternate: false, inks: 2 },
    { brand: 'Trường Gia Khánh', slogan: 'Học vui – Học thật', phone: '028 3838 1234', valance: 'Trường Gia Khánh' }),
  T('m188-land-sky-13', 'Bất động sản · xanh trời', { kind: 'fold', layout: 'stack', palette: 'sky', font: 'montserrat', panels: 2, alternate: false, inks: 2 },
    { brand: 'AN KHANG LAND', slogan: 'Sống xanh ven sông', phone: '0909 888 999', valance: 'AN KHANG LAND · 0909 888 999' }),
  T('m188-juice-purple-14', 'Nước ép · tím xen trắng', { kind: 'patio', layout: 'badge', palette: 'purple', font: 'baloo', panels: 4, alternate: true, inks: 2 },
    { brand: 'ÉP TƯƠI GIA KHÁNH', slogan: 'Trái cây tươi mỗi ngày', phone: '0909 333 444', valance: 'ÉP TƯƠI GIA KHÁNH · 0909 333 444' }),
  T('m188-retro-sky-wine-15', 'Retro 70s · đỏ rượu', { kind: 'fold', layout: 'retro', palette: 'wine', font: 'bungee', panels: 4, alternate: false, inks: 2 },
    { brand: 'Sunny Day', slogan: 'mưa nắng đều vui', phone: '', valance: 'SUNNY DAY' }),
  T('m188-retro-cream-beige-16', 'Retro 70s · be xen trắng', { kind: 'patio', layout: 'retro', palette: 'beige', font: 'bungee', panels: 4, alternate: true, inks: 2 },
    { brand: 'Groovy', slogan: 'kem · nước ép', phone: '', valance: 'GROOVY · 0912 345 678' }),
  T('m188-tile-coral-11-green-17', 'Gạch bông gấp · xanh lá xen trắng', { kind: 'fold', layout: 'tile', palette: 'green', font: 'playfair', panels: 2, alternate: true, inks: 2 },
    { brand: 'Gạch Bông Café', slogan: 'Sài Gòn xưa', phone: '0909 135 246', valance: 'Gạch Bông' }),
  T('m188-hotline-coral-14-pink-18', 'Viễn thông · hồng xen trắng', { kind: 'hand', layout: 'hotline', palette: 'pink', font: 'oswald', panels: 2, alternate: true, inks: 2 },
    { brand: 'AK MOBILE', slogan: 'Kết nối mọi miền', phone: '1800 1090', valance: 'AK MOBILE · 1800 1090' }),
  T('m188-bank-coral-19', 'Ngân hàng · san hô xen trắng', { kind: 'hand', layout: 'badge', palette: 'coral', font: 'montserrat', panels: 2, alternate: true, inks: 2 },
    { brand: 'AN KHANG BANK', slogan: 'Đồng hành cùng bạn', phone: '1900 6868', valance: 'AN KHANG BANK · 1900 6868' }),
  T('m188-retro-tile-9-mint-20', 'Retro cầm tay · xanh mint', { kind: 'hand', layout: 'retro', palette: 'mint', font: 'bungee', panels: 2, alternate: false, inks: 2 },
    { brand: 'Good Vibes', slogan: 'stay groovy', phone: '', valance: 'GOOD VIBES' }),
  T('m188-resort-mint-tile-21', 'Resort · gạch bông lam xen trắng', { kind: 'patio', layout: 'stack', palette: 'tile', font: 'playfair', panels: 4, alternate: true, inks: 2 },
    { brand: 'GIA KHÁNH RESORT', slogan: 'Biển xanh · nắng vàng', phone: '0912 678 678', valance: 'GIA KHÁNH RESORT · 0912 678 678' }),
  T('m188-badge-candy-5-sky-22', 'Khách sạn · xanh trời', { kind: 'fold', layout: 'badge', palette: 'sky', font: 'playfair', panels: 2, alternate: false, inks: 2 },
    { brand: 'SAO MAI HOTEL', slogan: 'Kỳ nghỉ trọn vẹn', phone: '0909 777 888', valance: 'SAO MAI HOTEL · 0909 777 888' }),
  T('m188-brush-black-mint-23', 'Thư pháp · xanh mint', { kind: 'fold', layout: 'brush', palette: 'mint', font: 'brush', panels: 2, alternate: false, inks: 2 },
    { brand: 'Tâm An', slogan: 'vạn sự an', phone: '', valance: 'Tâm An' }),
  T('m188-retro-green-1-candy-24', 'Retro 70s · kẹo hồng', { kind: 'fold', layout: 'retro', palette: 'candy', font: 'bungee', panels: 4, alternate: false, inks: 2 },
    { brand: 'Sunny Day', slogan: 'mưa nắng đều vui', phone: '', valance: 'SUNNY DAY' }),
  T('m193-hotline-coral-14-pink-18-tile', 'Viễn thông · gạch bông lam', {'kind':'hand','layout':'hotline','palette':'tile','font':'oswald','panels':2,'alternate':true,'inks':2},
    {'brand':'AK MOBILE','slogan':'Kết nối mọi miền','phone':'1800 1090','valance':'AK MOBILE · 1800 1090'}),
  T('m193-wordmark-sky-13-coral-8-candy', 'Quán bia · kẹo hồng', {'kind':'patio','layout':'wordmark','palette':'candy','font':'oswald','panels':8,'alternate':false,'inks':2},
    {'brand':'BIA TƯƠI QUỐC BẢO','slogan':'Mát lạnh mỗi ngày','phone':'0912 345 678','valance':'BIA TƯƠI QUỐC BẢO · 0912 345 678'}),
  T('m193-wordmark-sky-13-coral-8-orange', 'Quán bia · cam', {'kind':'patio','layout':'wordmark','palette':'orange','font':'oswald','panels':8,'alternate':false,'inks':2},
    {'brand':'BIA TƯƠI QUỐC BẢO','slogan':'Mát lạnh mỗi ngày','phone':'0912 345 678','valance':'BIA TƯƠI QUỐC BẢO · 0912 345 678'}),
  T('m193-hotline-green-6-black', 'Viễn thông · đen', {'kind':'hand','layout':'hotline','palette':'black','font':'montserrat','panels':8,'alternate':false,'inks':1},
    {'brand':'AN KHANG MOBILE','slogan':'Kết nối mọi nơi','phone':'1800 9090','valance':'AN KHANG MOBILE · 1800 9090'}),
  T('m193-resort-mint-tile-21-beige', 'Resort · be', {'kind':'patio','layout':'stack','palette':'beige','font':'playfair','panels':4,'alternate':true,'inks':2},
    {'brand':'GIA KHÁNH RESORT','slogan':'Biển xanh · nắng vàng','phone':'0912 678 678','valance':'GIA KHÁNH RESORT · 0912 678 678'}),
  T('m193-tile-mint-9-green', 'Gạch bông · xanh lá', {'kind':'patio','layout':'tile','palette':'green','font':'playfair','panels':4,'alternate':true,'inks':2},
    {'brand':'Sài Gòn Xưa','slogan':'cà phê · gạch bông','phone':'','valance':'CÀ PHÊ SÀI GÒN XƯA'}),
  T('m193-tile-navy-teal', 'Gạch bông · xanh ngọc', {'kind':'fold','layout':'tile','palette':'teal','font':'playfair','panels':2,'alternate':true,'inks':2},
    {'brand':'Gạch Bông Café','slogan':'Sài Gòn xưa','phone':'0909 135 246','valance':'Gạch Bông'}),
  T('m193-wordmark-coral-4-sky', 'Trà sữa · xanh trời', {'kind':'patio','layout':'wordmark','palette':'sky','font':'baloo','panels':8,'alternate':true,'inks':1},
    {'brand':'Trà Sữa Thu Hà','slogan':'Ngọt ngào mỗi ngày','phone':'0938 456 789','valance':'Trà Sữa Thu Hà · 0938 456 789'}),
  T('m193-retro-tile-9-mint-20-mustard', 'Retro cầm tay · vàng mù tạt', {'kind':'hand','layout':'retro','palette':'mustard','font':'bungee','panels':2,'alternate':false,'inks':2},
    {'brand':'Good Vibes','slogan':'stay groovy','phone':'','valance':'GOOD VIBES'}),
  T('m193-retro-sky-wine-15-teal', 'Retro 70s · xanh ngọc', {'kind':'fold','layout':'retro','palette':'teal','font':'bungee','panels':4,'alternate':false,'inks':2},
    {'brand':'Sunny Day','slogan':'mưa nắng đều vui','phone':'','valance':'SUNNY DAY'}),
  T('m193-badge-retro-10-black', 'Spa · đen', {'kind':'hand','layout':'badge','palette':'black','font':'playfair','panels':2,'alternate':true,'inks':1},
    {'brand':'Lotus Spa','slogan':'Chạm vào thư giãn','phone':'0938 222 333','valance':'Lotus Spa · 0938 222 333'}),
  T('m193-retro-tile-12-cream', 'Retro 70s · kem nâu', {'kind':'patio','layout':'retro','palette':'cream','font':'bungee','panels':4,'alternate':true,'inks':2},
    {'brand':'Groovy','slogan':'kem · nước ép','phone':'','valance':'GROOVY · 0912 345 678'}),
  T('m193-garage-retro', 'Garage ô tô · retro 70s', {'kind':'patio','layout':'hotline','palette':'retro','font':'oswald','panels':4,'alternate':false,'inks':2},
    {'brand':'AUTO QUỐC BẢO','slogan':'Sửa chữa · bảo dưỡng','phone':'0909 777 888','valance':'AUTO QUỐC BẢO · 0909 777 888'}),
  T('m193-bank-cream', 'Ngân hàng · kem nâu', {'kind':'hand','layout':'badge','palette':'cream','font':'montserrat','panels':2,'alternate':true,'inks':2},
    {'brand':'AN KHANG BANK','slogan':'Đồng hành cùng bạn','phone':'1900 6868','valance':'AN KHANG BANK · 1900 6868'}),
  T('m193-patio-tile-teal-11-inkpaper', 'Cà phê · giấy dó · mực son', {'kind':'patio','layout':'tile','palette':'inkpaper','font':'playfair','panels':4,'alternate':true,'inks':2},
    {'brand':'CÀ PHÊ GẠCH BÔNG','slogan':'Sài Gòn xưa','phone':'0966 135 579','valance':'CÀ PHÊ GẠCH BÔNG · 0966 135 579'}),
  T('m193-stack-navy-16-cream', 'Bảo hiểm · kem nâu', {'kind':'hand','layout':'stack','palette':'cream','font':'bvp','panels':4,'alternate':false,'inks':2},
    {'brand':'BẢO AN LIFE','slogan':'Bảo vệ cả gia đình','phone':'1800 1234','valance':'BẢO AN LIFE · 1800 1234'}),
  T('m193-stack-wine-8-mustard', 'Bảo hiểm · vàng mù tạt', {'kind':'hand','layout':'stack','palette':'mustard','font':'bvp','panels':4,'alternate':false,'inks':2},
    {'brand':'BẢO AN LIFE','slogan':'Bảo vệ cả gia đình','phone':'1800 1234','valance':'BẢO AN LIFE · 1800 1234'}),
  T('m193-hotel-candy', 'Khách sạn · kẹo hồng', {'kind':'hand','layout':'badge','palette':'candy','font':'playfair','panels':2,'alternate':false,'inks':2},
    {'brand':'AN NHIÊN HOTEL','slogan':'Resort & Spa','phone':'0258 3838 999','valance':'AN NHIÊN HOTEL'}),
  T('m193-badge-candy-5-sky-22-coral', 'Khách sạn · san hô', {'kind':'fold','layout':'badge','palette':'coral','font':'playfair','panels':2,'alternate':false,'inks':2},
    {'brand':'SAO MAI HOTEL','slogan':'Kỳ nghỉ trọn vẹn','phone':'0909 777 888','valance':'SAO MAI HOTEL · 0909 777 888'}),
  T('m193-juice-purple-14-mustard', 'Nước ép · vàng mù tạt', {'kind':'patio','layout':'badge','palette':'mustard','font':'baloo','panels':4,'alternate':true,'inks':2},
    {'brand':'ÉP TƯƠI GIA KHÁNH','slogan':'Trái cây tươi mỗi ngày','phone':'0909 333 444','valance':'ÉP TƯƠI GIA KHÁNH · 0909 333 444'}),
  T('m193-cafe-fold-coral', 'Cà phê · san hô', {'kind':'fold','layout':'badge','palette':'coral','font':'oswald','panels':4,'alternate':true,'inks':2},
    {'brand':'CÀ PHÊ PHỐ','slogan':'Đậm vị Sài Gòn','phone':'0918 222 444','valance':'CÀ PHÊ PHỐ'}),
  T('m193-brush-black-tile', 'Thư pháp · gạch bông lam', {'kind':'fold','layout':'brush','palette':'tile','font':'brush','panels':2,'alternate':false,'inks':2},
    {'brand':'Tâm An','slogan':'vạn sự an','phone':'','valance':'Tâm An'}),
  T('m193-cute-black-3-teal', 'Dễ thương · xanh ngọc', {'kind':'hand','layout':'cute','palette':'teal','font':'baloo','panels':4,'alternate':true,'inks':2},
    {'brand':'Bé Bông','slogan':'đi học không ướt','phone':'','valance':'Bé Bông'}),
  T('m193-hotel-green', 'Khách sạn · xanh lá', {'kind':'hand','layout':'badge','palette':'green','font':'playfair','panels':2,'alternate':false,'inks':2},
    {'brand':'AN NHIÊN HOTEL','slogan':'Resort & Spa','phone':'0258 3838 999','valance':'AN NHIÊN HOTEL'}),
  T('m197-brush-black-tile-navy', 'Thư pháp · xanh navy', {'kind':'fold','layout':'brush','palette':'navy','font':'brush','panels':2,'alternate':false,'inks':2},
    {'brand':'Tâm An','slogan':'vạn sự an','phone':'','valance':'Tâm An'}),
  T('m197-wordmark-red-12-black', 'Tiệc cưới · đen', {'kind':'fold','layout':'wordmark','palette':'black','font':'playfair','panels':2,'alternate':false,'inks':1},
    {'brand':'Quốc Bảo & Thu Hà','slogan':'Cảm ơn đã đến chung vui','phone':'','valance':'Quốc Bảo & Thu Hà'}),
  T('m197-hotline-coral-14-pink-18-tile-orange', 'Viễn thông · cam', {'kind':'hand','layout':'hotline','palette':'orange','font':'oswald','panels':2,'alternate':true,'inks':2},
    {'brand':'AK MOBILE','slogan':'Kết nối mọi miền','phone':'1800 1090','valance':'AK MOBILE · 1800 1090'}),
  T('m197-tile-purple-wine', 'Gạch bông · đỏ rượu', {'kind':'patio','layout':'tile','palette':'wine','font':'playfair','panels':4,'alternate':true,'inks':2},
    {'brand':'Hoa Tím Homestay','slogan':'Đà Lạt mộng mơ','phone':'0918 222 333','valance':'HOA TÍM HOMESTAY'}),
  T('m197-wordmark-sky-13-mint-3-retro', 'Quán bia · retro 70s', {'kind':'patio','layout':'wordmark','palette':'retro','font':'oswald','panels':8,'alternate':false,'inks':2},
    {'brand':'BIA TƯƠI QUỐC BẢO','slogan':'Mát lạnh mỗi ngày','phone':'0912 345 678','valance':'BIA TƯƠI QUỐC BẢO · 0912 345 678'}),
  T('m197-patio-wordmark-teal-5-cream', 'Quán nước · kem nâu', {'kind':'patio','layout':'wordmark','palette':'cream','font':'montserrat','panels':8,'alternate':true,'inks':2},
    {'brand':'NƯỚC MÍA AN KHANG','slogan':'Mát lạnh mỗi ngày','phone':'0909 135 246','valance':'NƯỚC MÍA AN KHANG · 0909 135 246'}),
  T('m197-patio-wordmark-teal-5-purple', 'Quán nước · tím', {'kind':'patio','layout':'wordmark','palette':'purple','font':'montserrat','panels':8,'alternate':true,'inks':2},
    {'brand':'NƯỚC MÍA AN KHANG','slogan':'Mát lạnh mỗi ngày','phone':'0909 135 246','valance':'NƯỚC MÍA AN KHANG · 0909 135 246'}),
  T('m197-retro-navy-inkpaper', 'Retro 70s · giấy dó · mực son', {'kind':'hand','layout':'retro','palette':'inkpaper','font':'bungee','panels':2,'alternate':false,'inks':2},
    {'brand':'Good Vibes','slogan':'stay groovy','phone':'','valance':'GOOD VIBES'}),
  T('m197-retro-tile-12-cream-inkpaper', 'Retro 70s · giấy dó · mực son', {'kind':'patio','layout':'retro','palette':'inkpaper','font':'bungee','panels':4,'alternate':true,'inks':2},
    {'brand':'Groovy','slogan':'kem · nước ép','phone':'','valance':'GROOVY · 0912 345 678'}),
  T('m197-hand-cute-coral-13-candy', 'Tiệm bánh · kẹo hồng', {'kind':'hand','layout':'cute','palette':'candy','font':'baloo','panels':2,'alternate':false,'inks':2},
    {'brand':'TIỆM BÁNH MOCHI','slogan':'Ngọt ngào cho bé','phone':'0918 246 357','valance':'TIỆM BÁNH MOCHI · 0918 246 357'}),
  T('m197-tile-red-beige', 'Gạch bông · be', {'kind':'hand','layout':'tile','palette':'beige','font':'playfair','panels':2,'alternate':true,'inks':2},
    {'brand':'Nhà Xưa','slogan':'quán cơm gia đình','phone':'','valance':'NHÀ XƯA'}),
  T('m197-juice-retro', 'Nước ép · retro 70s', {'kind':'patio','layout':'badge','palette':'retro','font':'baloo','panels':4,'alternate':true,'inks':2},
    {'brand':'ÉP TƯƠI GIA KHÁNH','slogan':'Trái cây tươi mỗi ngày','phone':'0909 333 444','valance':'ÉP TƯƠI GIA KHÁNH · 0909 333 444'}),
  T('m197-hotel-green-cream', 'Khách sạn · kem nâu', {'kind':'hand','layout':'badge','palette':'cream','font':'playfair','panels':2,'alternate':false,'inks':2},
    {'brand':'AN NHIÊN HOTEL','slogan':'Resort & Spa','phone':'0258 3838 999','valance':'AN NHIÊN HOTEL'}),
  T('m197-patio-stack-mustard-6-retro', 'Bánh mì · retro 70s', {'kind':'patio','layout':'stack','palette':'retro','font':'baloo','panels':4,'alternate':true,'inks':2},
    {'brand':'BÁNH MÌ CÔ HÀ','slogan':'Nóng giòn mỗi sáng','phone':'0933 198 019','valance':'BÁNH MÌ CÔ HÀ · 0933 198 019'}),
  T('m197-cute-coral-11-orange', 'Dễ thương · cam', {'kind':'fold','layout':'cute','palette':'orange','font':'baloo','panels':4,'alternate':false,'inks':2},
    {'brand':'Meo Meo','slogan':'trời mưa vẫn vui!','phone':'','valance':'Meo Meo'}),
  T('m197-garage-cream', 'Garage ô tô · kem nâu', {'kind':'patio','layout':'hotline','palette':'cream','font':'oswald','panels':4,'alternate':false,'inks':2},
    {'brand':'AUTO QUỐC BẢO','slogan':'Sửa chữa · bảo dưỡng','phone':'0909 777 888','valance':'AUTO QUỐC BẢO · 0909 777 888'}),
  T('m197-bank-coral-19-black', 'Ngân hàng · đen', {'kind':'hand','layout':'badge','palette':'black','font':'montserrat','panels':2,'alternate':true,'inks':2},
    {'brand':'AN KHANG BANK','slogan':'Đồng hành cùng bạn','phone':'1900 6868','valance':'AN KHANG BANK · 1900 6868'}),
  T('m197-patio-badge-coral-4-pink', 'Quán ăn · hồng', {'kind':'patio','layout':'badge','palette':'pink','font':'playfair','panels':4,'alternate':true,'inks':2},
    {'brand':'QUÁN NGON GIA KHÁNH','slogan':'Cơm nhà – Ấm lòng','phone':'0938 456 789','valance':'QUÁN NGON GIA KHÁNH · 0938 456 789'}),
  T('m197-wordmark-purple-10-retro', 'Quà cưới · retro 70s', {'kind':'fold','layout':'wordmark','palette':'retro','font':'playfair','panels':1,'alternate':false,'inks':1},
    {'brand':'Quốc Bảo & Thu Hà','slogan':'20.12.2026 · Cảm ơn đã đến chung vui','phone':'','valance':'Quốc Bảo & Thu Hà'}),
  T('m197-brush-green-candy', 'Thư pháp · kẹo hồng', {'kind':'hand','layout':'brush','palette':'candy','font':'brush','panels':2,'alternate':false,'inks':2},
    {'brand':'Trà Mộc','slogan':'xanh mát · an lành','phone':'','valance':'TRÀ MỘC · 0903 246 810'}),
  T('m197-badge-retro-10-pink-1-teal', 'Spa · xanh ngọc', {'kind':'hand','layout':'badge','palette':'teal','font':'playfair','panels':2,'alternate':true,'inks':1},
    {'brand':'Lotus Spa','slogan':'Chạm vào thư giãn','phone':'0938 222 333','valance':'Lotus Spa · 0938 222 333'}),
  T('m197-telecom-retro', 'Viễn thông · retro 70s', {'kind':'hand','layout':'hotline','palette':'retro','font':'oswald','panels':2,'alternate':true,'inks':2},
    {'brand':'AK MOBILE','slogan':'Kết nối mọi miền','phone':'1800 1090','valance':'AK MOBILE · 1800 1090'}),
  T('m197-cute-pink-purple', 'Dễ thương · tím', {'kind':'hand','layout':'cute','palette':'purple','font':'baloo','panels':4,'alternate':true,'inks':2},
    {'brand':'Thỏ Hồng','slogan':'che mưa cho bé','phone':'','valance':'Thỏ Hồng'}),
  T('m197-brush-black-pink', 'Thư pháp · hồng', {'kind':'fold','layout':'brush','palette':'pink','font':'brush','panels':2,'alternate':false,'inks':2},
    {'brand':'Tâm An','slogan':'vạn sự an','phone':'','valance':'Tâm An'}),
  T('m199-tile-mint-9-black', 'Gạch bông · đen', {'kind':'patio','layout':'tile','palette':'black','font':'playfair','panels':4,'alternate':true,'inks':2},
    {'brand':'Sài Gòn Xưa','slogan':'cà phê · gạch bông','phone':'','valance':'CÀ PHÊ SÀI GÒN XƯA'}),
  T('m199-hotline-tile-13-inkpaper', 'Viễn thông · giấy dó · mực son', {'kind':'hand','layout':'hotline','palette':'inkpaper','font':'montserrat','panels':8,'alternate':false,'inks':1},
    {'brand':'AN KHANG MOBILE','slogan':'Kết nối mọi nơi','phone':'1800 9090','valance':'AN KHANG MOBILE · 1800 9090'}),
  T('m199-telco-sky', 'Viễn thông · xanh trời', {'kind':'hand','layout':'hotline','palette':'sky','font':'montserrat','panels':8,'alternate':false,'inks':1},
    {'brand':'AN KHANG MOBILE','slogan':'Kết nối mọi nơi','phone':'1800 9090','valance':'AN KHANG MOBILE · 1800 9090'}),
  T('m199-event-sky-green', 'Sự kiện · xanh lá', {'kind':'hand','layout':'wordmark','palette':'green','font':'montserrat','panels':8,'alternate':false,'inks':1},
    {'brand':'AN KHANG FESTIVAL 2027','slogan':'Mùa hè sôi động','phone':'','valance':'AN KHANG FESTIVAL 2027'}),
  T('m199-retro-tile-12-wine', 'Retro 70s · đỏ rượu', {'kind':'patio','layout':'retro','palette':'wine','font':'bungee','panels':4,'alternate':true,'inks':2},
    {'brand':'Groovy','slogan':'kem · nước ép','phone':'','valance':'GROOVY · 0912 345 678'}),
  T('m199-cute-pink-navy', 'Dễ thương · xanh navy', {'kind':'hand','layout':'cute','palette':'navy','font':'baloo','panels':4,'alternate':true,'inks':2},
    {'brand':'Thỏ Hồng','slogan':'che mưa cho bé','phone':'','valance':'Thỏ Hồng'}),
  T('m199-cute-black-3-teal-sky', 'Dễ thương · xanh trời', {'kind':'hand','layout':'cute','palette':'sky','font':'baloo','panels':4,'alternate':true,'inks':2},
    {'brand':'Bé Bông','slogan':'đi học không ướt','phone':'','valance':'Bé Bông'}),
  T('m199-badge-cream-13-mustard', 'Khách sạn · vàng mù tạt', {'kind':'fold','layout':'badge','palette':'mustard','font':'playfair','panels':2,'alternate':false,'inks':2},
    {'brand':'SAO MAI HOTEL','slogan':'Kỳ nghỉ trọn vẹn','phone':'0909 777 888','valance':'SAO MAI HOTEL · 0909 777 888'}),
  T('m199-resort-mint-tile-21-coral', 'Resort · san hô', {'kind':'patio','layout':'stack','palette':'coral','font':'playfair','panels':4,'alternate':true,'inks':2},
    {'brand':'GIA KHÁNH RESORT','slogan':'Biển xanh · nắng vàng','phone':'0912 678 678','valance':'GIA KHÁNH RESORT · 0912 678 678'}),
  T('m199-telco-pink', 'Viễn thông · hồng', {'kind':'hand','layout':'hotline','palette':'pink','font':'montserrat','panels':8,'alternate':false,'inks':1},
    {'brand':'AN KHANG MOBILE','slogan':'Kết nối mọi nơi','phone':'1800 9090','valance':'AN KHANG MOBILE · 1800 9090'}),
  T('m199-hand-stack-coral-1-retro', 'Trà sữa · retro 70s', {'kind':'hand','layout':'stack','palette':'retro','font':'baloo','panels':4,'alternate':false,'inks':2},
    {'brand':'TRÀ SỮA BẢO NGỌC','slogan':'Ngọt ngào mỗi ngày','phone':'0937 111 333','valance':'TRÀ SỮA BẢO NGỌC · 0937 111 333'}),
  T('m199-badge-candy-5-sky-22-coral-pink', 'Khách sạn · hồng', {'kind':'fold','layout':'badge','palette':'pink','font':'playfair','panels':2,'alternate':false,'inks':2},
    {'brand':'SAO MAI HOTEL','slogan':'Kỳ nghỉ trọn vẹn','phone':'0909 777 888','valance':'SAO MAI HOTEL · 0909 777 888'}),
  T('m199-badge-retro-10-black-tile', 'Spa · gạch bông lam', {'kind':'hand','layout':'badge','palette':'tile','font':'playfair','panels':2,'alternate':true,'inks':1},
    {'brand':'Lotus Spa','slogan':'Chạm vào thư giãn','phone':'0938 222 333','valance':'Lotus Spa · 0938 222 333'}),
  T('m199-retro-cream-candy', 'Retro 70s · kẹo hồng', {'kind':'patio','layout':'retro','palette':'candy','font':'bungee','panels':4,'alternate':true,'inks':2},
    {'brand':'Groovy','slogan':'kem · nước ép','phone':'','valance':'GROOVY · 0912 345 678'}),
  T('m199-hand-wordmark-mustard-8-purple', 'Mỹ phẩm · tím', {'kind':'hand','layout':'wordmark','palette':'purple','font':'playfair','panels':2,'alternate':true,'inks':1},
    {'brand':'BẢO NGỌC BEAUTY','slogan':'Đẹp mỗi ngày','phone':'0909 789 123','valance':'BẢO NGỌC BEAUTY · 0909 789 123'}),
  T('m199-hotel-2-beige', 'Khách sạn · be', {'kind':'fold','layout':'badge','palette':'beige','font':'playfair','panels':2,'alternate':false,'inks':2},
    {'brand':'SAO MAI HOTEL','slogan':'Kỳ nghỉ trọn vẹn','phone':'0909 777 888','valance':'SAO MAI HOTEL · 0909 777 888'}),
  T('m199-brush-red-cream', 'Thư pháp · kem nâu', {'kind':'hand','layout':'brush','palette':'cream','font':'brush','panels':2,'alternate':true,'inks':1},
    {'brand':'Trà An Nhiên','slogan':'tĩnh tâm · thưởng trà','phone':'','valance':'An Nhiên'}),
  T('m199-hotel-wine', 'Khách sạn · đỏ rượu', {'kind':'hand','layout':'badge','palette':'wine','font':'playfair','panels':2,'alternate':false,'inks':2},
    {'brand':'AN NHIÊN HOTEL','slogan':'Resort & Spa','phone':'0258 3838 999','valance':'AN NHIÊN HOTEL'}),
  T('m199-hotline-coral-14-pink-18-tile-orange-inkpaper', 'Viễn thông · giấy dó · mực son', {'kind':'hand','layout':'hotline','palette':'inkpaper','font':'oswald','panels':2,'alternate':true,'inks':2},
    {'brand':'AK MOBILE','slogan':'Kết nối mọi miền','phone':'1800 1090','valance':'AK MOBILE · 1800 1090'}),
  T('m199-school-cream-12-retro', 'Trường học · retro 70s', {'kind':'fold','layout':'stack','palette':'retro','font':'bvp','panels':4,'alternate':false,'inks':2},
    {'brand':'Trường Gia Khánh','slogan':'Học vui – Học thật','phone':'028 3838 1234','valance':'Trường Gia Khánh'}),
  T('m199-brush-red-inkpaper', 'Thư pháp · giấy dó · mực son', {'kind':'hand','layout':'brush','palette':'inkpaper','font':'brush','panels':2,'alternate':true,'inks':1},
    {'brand':'Trà An Nhiên','slogan':'tĩnh tâm · thưởng trà','phone':'','valance':'An Nhiên'}),
  T('m199-badge-retro-10-pink-1-teal-purple', 'Spa · tím', {'kind':'hand','layout':'badge','palette':'purple','font':'playfair','panels':2,'alternate':true,'inks':1},
    {'brand':'Lotus Spa','slogan':'Chạm vào thư giãn','phone':'0938 222 333','valance':'Lotus Spa · 0938 222 333'}),
  T('m199-wordmark-sky-13-red', 'Quán bia · đỏ', {'kind':'patio','layout':'wordmark','palette':'red','font':'oswald','panels':8,'alternate':false,'inks':2},
    {'brand':'BIA TƯƠI QUỐC BẢO','slogan':'Mát lạnh mỗi ngày','phone':'0912 345 678','valance':'BIA TƯƠI QUỐC BẢO · 0912 345 678'}),
  T('m199-hand-wordmark-mustard-8-orange', 'Mỹ phẩm · cam', {'kind':'hand','layout':'wordmark','palette':'orange','font':'playfair','panels':2,'alternate':true,'inks':1},
    {'brand':'BẢO NGỌC BEAUTY','slogan':'Đẹp mỗi ngày','phone':'0909 789 123','valance':'BẢO NGỌC BEAUTY · 0909 789 123'}),
];
export const defaultUmbData = (): UmbData => ({ ...UMB_TEMPLATES[0].data });

export interface UmbField { key: string; label: string; ph?: string; patioOnly?: boolean }
export const UMB_FIELDS: UmbField[] = [
  { key: 'brand', label: 'Tên thương hiệu', ph: 'AN KHANG BANK' },
  { key: 'slogan', label: 'Slogan / dòng phụ', ph: 'Đồng hành cùng bạn' },
  { key: 'phone', label: 'Hotline', ph: '1900 6868' },
  { key: 'valance', label: 'Chữ trên diềm dù', ph: 'MỘC COFFEE · 0909 123 456', patioOnly: true },
];

// ---------- đo chữ ----------
let mctx: CanvasRenderingContext2D | null = null;
function textW(t: string, size: number, fam: string, wt: number): number {
  const s = t || '';
  if (typeof document === 'undefined') return s.length * size * 0.6;
  mctx ??= document.createElement('canvas').getContext('2d');
  if (!mctx) return s.length * size * 0.6;
  mctx.font = `${wt} ${size}px "${fam}"`;
  return mctx.measureText(s).width;
}
/** chia 2 dòng cân nhất */
function split2(text: string, size: number, fam: string, wt: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return [text.trim()];
  let best: string[] = [text], bw = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const w = Math.max(textW(a, size, fam, wt), textW(b, size, fam, wt));
    if (w < bw) { bw = w; best = [a, b]; }
  }
  return best;
}
export const initials = (brand: string) => {
  const w = (brand || '').trim().split(/\s+/).filter((x) => x.length > 0 && !/^[\d·•\-–]+$/.test(x));
  if (!w.length) return 'A';
  return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[1][0]).toUpperCase();
};

// ---------- cụm logo/chữ trong múi ----------
export interface UmbLogo { href: string; ar: number } // ar = rộng/cao
type Item =
  | { kind: 'logo'; y: number; h: number; w: number }
  | { kind: 'deco'; y: number; h: number; w: number }
  | { kind: 'text'; y: number; size: number; text: string; fam: string; wt: number; fill: string; w: number };

/** bề rộng khả dụng tại độ dài s (đã trừ vùng an toàn 2 bên) */
const availAt = (g: UmbGeo, s: number) => Math.max(0, 2 * (goreW(g, s) - g.margin));

function layoutArt(g: UmbGeo, spec: UmbSpec, data: UmbData, cols: { ink: string; ink2: string }, logo: UmbLogo | null): Item[] {
  const f = umbFont(spec.font);
  const y0 = g.L * g.y0;
  const A = availAt(g, y0);
  const brand = (data.brand || '').trim(), slogan = (data.slogan || '').trim(), phone = (data.phone || '').trim();
  const lay = spec.layout;
  const base = {
    logo: lay === 'badge' || STYLED(lay) ? 0.42 : lay === 'stack' ? 0.3 : 0,
    brand: lay === 'wordmark' ? 0.2 : lay === 'hotline' ? 0.12 : lay === 'badge' ? 0.14 : 0.13,
    slogan: lay === 'wordmark' ? 0.08 : 0.07,
    phone: lay === 'hotline' ? 0.16 : lay === 'stack' ? 0.095 : 0,
  };
  let k = g.kind === 'patio' ? 1.55 : 1; // dù quán: múi rất to → logo to hơn hẳn cho nhìn từ xa
  for (let it = 0; it < 60; it++) {
    const items: Item[] = [];
    const gap = A * 0.035 * k;
    let y = 0; // tạm tính từ 0, sau dời cho tâm cụm ở y0
    const pushText = (text: string, size: number, fam: string, wt: number, fill: string, maxLines: number) => {
      if (!text) return;
      let lines = [text];
      const w1 = textW(text, size, fam, wt);
      if (maxLines > 1 && w1 > A * 0.92) lines = split2(text, size, fam, wt);
      lines.forEach((ln, li) => {
        y += size * (li ? 0.98 : 0.78); // dòng sau chừa chỗ dấu tiếng Việt chồng (ữ, ằ…)
        items.push({ kind: 'text', y, size, text: ln, fam, wt, fill, w: textW(ln, size, fam, wt) });
        y += size * 0.3;
      });
      y += gap;
    };
    if (base.logo) {
      const h = A * base.logo * k;
      const w = logo ? Math.min(h * logo.ar, A * 0.9) : h;
      const hh = logo ? w / logo.ar : h;
      items.push({ kind: 'logo', y, h: hh, w }); y += hh + gap * 1.2;
    }
    pushText(brand, A * base.brand * k, f.family, f.weight, cols.ink, 2);
    if (lay === 'hotline' || lay === 'stack') {
      pushText(slogan, A * base.slogan * k, BODY, 600, cols.ink2, 2);
      if (phone) pushText(phone, A * base.phone * k, lay === 'hotline' ? 'Oswald' : f.family, lay === 'hotline' ? 700 : f.weight, cols.ink2, 1);
    } else {
      pushText(slogan, A * base.slogan * k, lay === 'retro' || lay === 'cute' || lay === 'brush' ? f.family : BODY, lay === 'brush' || lay === 'retro' ? f.weight : 600, cols.ink2, 2);
    }
    if (STYLED(lay)) { const h = A * 0.07 * k; items.push({ kind: 'deco', y, h, w: A * 0.55 * k }); y += h + gap; }
    const total = y - gap;
    const top = y0 - total / 2;
    // dời + kiểm tra vừa bề rộng múi tại mép trên từng phần tử
    let ok = true;
    for (const itm of items) {
      if (itm.kind === 'logo' || itm.kind === 'deco') {
        itm.y += top;
        if (itm.w > availAt(g, itm.y)) ok = false;
      } else {
        itm.y += top;
        const yTop = itm.y - itm.size * 0.78;
        if (itm.w > availAt(g, yTop)) ok = false;
      }
    }
    const last = items[items.length - 1];
    const bottom = last ? (last.kind !== 'text' ? last.y + last.h : last.y + last.size * 0.25) : y0;
    if (bottom > g.L * (1 - g.sc) - g.margin * 1.6) ok = false;
    if (ok || k < 0.3) return items;
    k *= 0.95;
  }
  return [];
}

/** cụm hình in trên 1 múi (toạ độ múi: đỉnh (0,0), trục y xuống theo nan) */
function PanelArt({ g, spec, data, cols, logo }: { g: UmbGeo; spec: UmbSpec; data: UmbData; cols: { ink: string; ink2: string }; logo: UmbLogo | null }) {
  const items = layoutArt(g, spec, data, cols, logo);
  const f = umbFont(spec.font);
  return (
    <g data-art="1">
      {items.map((it, i) => {
        if (it.kind === 'deco') {
          const w = it.w, h = it.h, y = it.y, I = cols.ink, I2 = cols.ink2, L = spec.layout;
          if (L === 'brush') return <path key={i} d={`M${f1(-w / 2)} ${f1(y + h * 0.6)}Q0 ${f1(y)} ${f1(w / 2)} ${f1(y + h * 0.4)}L${f1(w / 2)} ${f1(y + h * 0.75)}Q0 ${f1(y + h * 0.55)} ${f1(-w / 2)} ${f1(y + h)}Z`} fill={I} />;
          if (L === 'retro') return <g key={i}>{[I, I2, I].map((c, j) => <rect key={j} x={f1(-w / 2)} y={f1(y + (j * h) / 3)} width={f1(w)} height={f1((h / 3) * 0.7)} fill={c} />)}</g>;
          const n = L === 'tile' ? 5 : 7, st = w / n;
          return <g key={i}>{Array.from({ length: n }, (_, j) => { const x = -w / 2 + st * (j + 0.5), c = j % 2 ? I2 : I, yc = y + h / 2;
            return L === 'tile' ? <path key={j} d={`M${f1(x)} ${f1(y)}L${f1(x + h / 2)} ${f1(yc)}L${f1(x)} ${f1(y + h)}L${f1(x - h / 2)} ${f1(yc)}Z`} fill={c} />
              : <circle key={j} cx={f1(x)} cy={f1(yc + (j % 2 ? h * 0.25 : -h * 0.25))} r={f1(h * 0.22)} fill={I2} />; })}</g>;
        }
        if (it.kind === 'logo' && !logo && STYLED(spec.layout)) {
          const r = it.h / 2, cy = it.y + r, I = cols.ink, I2 = cols.ink2, L = spec.layout;
          if (L === 'brush') {
            const R = r * 0.86, C = 2 * Math.PI * R, ini = initials(data.brand), sz = Math.min(R * 0.9, (R * 1.35) / Math.max(0.1, textW(ini, 100, f.family, f.weight) / 100)), q = r * 0.4, sx = r * 0.5, sy = cy + r * 0.38;
            return <g key={i} data-logo="1">
              <circle cx={0} cy={f1(cy)} r={f1(R)} fill="none" stroke={I} strokeWidth={f1(R * 0.14)} strokeLinecap="round" strokeDasharray={`${f1(C * 0.84)} ${f1(C)}`} strokeDashoffset={f1(C * 0.16)} />
              <text x={0} y={f1(cy + sz * 0.34)} textAnchor="middle" fontFamily={`"${f.family}"`} fontWeight={f.weight} fontSize={f1(sz)} fill={I}>{ini}</text>
              <rect x={f1(sx)} y={f1(sy)} width={f1(q)} height={f1(q)} fill="none" stroke={I2} strokeWidth={f1(q * 0.12)} />
              <path d={`M${f1(sx + q * 0.26)} ${f1(sy + q * 0.38)}h${f1(q * 0.48)}M${f1(sx + q * 0.5)} ${f1(sy + q * 0.22)}v${f1(q * 0.56)}M${f1(sx + q * 0.26)} ${f1(sy + q * 0.64)}h${f1(q * 0.48)}`} stroke={I2} strokeWidth={f1(q * 0.09)} />
            </g>;
          }
          if (L === 'tile') {
            const D = (k2: number) => `M0 ${f1(cy - r * k2)}L${f1(r * k2)} ${f1(cy)}L0 ${f1(cy + r * k2)}L${f1(-r * k2)} ${f1(cy)}Z`;
            return <g key={i} data-logo="1">
              <path d={D(0.98)} fill={I} /><path d={D(0.62)} fill={I2} /><path d={D(0.32)} fill={I} />
              {[[0, -0.62], [0.62, 0], [0, 0.62], [-0.62, 0]].map(([dx, dy], j) => <circle key={j} cx={f1(r * dx * 0.5)} cy={f1(cy + r * dy * 0.5)} r={f1(r * 0.07)} fill={I} />)}
              <circle cx={0} cy={f1(cy)} r={f1(r * 0.1)} fill={I2} />
            </g>;
          }
          if (L === 'retro') {
            const by = cy + r * 0.72, sw = r * 0.24;
            return <g key={i} data-logo="1">
              {[I, I2, I].map((c, j) => { const rr = r * 1.0 - sw / 2 - j * sw * 1.12; return <path key={j} d={`M${f1(-rr)} ${f1(by)}A${f1(rr)} ${f1(rr)} 0 0 1 ${f1(rr)} ${f1(by)}`} fill="none" stroke={c} strokeWidth={f1(sw)} />; })}
              <circle cx={0} cy={f1(by)} r={f1(r * 0.22)} fill={I2} />
            </g>;
          }
          const e = r * 0.74, c2 = cy + r * 0.16, sw = e * 0.09;
          const star = (sx: number, sy: number, rr: number) => `M${f1(sx)} ${f1(sy - rr)}Q${f1(sx + rr * 0.18)} ${f1(sy - rr * 0.18)} ${f1(sx + rr)} ${f1(sy)}Q${f1(sx + rr * 0.18)} ${f1(sy + rr * 0.18)} ${f1(sx)} ${f1(sy + rr)}Q${f1(sx - rr * 0.18)} ${f1(sy + rr * 0.18)} ${f1(sx - rr)} ${f1(sy)}Q${f1(sx - rr * 0.18)} ${f1(sy - rr * 0.18)} ${f1(sx)} ${f1(sy - rr)}Z`;
          return <g key={i} data-logo="1">
            <path d={`M${f1(-e * 0.92)} ${f1(c2 - e * 0.2)}L${f1(-e * 0.78)} ${f1(c2 - e * 1.05)}L${f1(-e * 0.28)} ${f1(c2 - e * 0.72)}M${f1(e * 0.92)} ${f1(c2 - e * 0.2)}L${f1(e * 0.78)} ${f1(c2 - e * 1.05)}L${f1(e * 0.28)} ${f1(c2 - e * 0.72)}`} fill="none" stroke={I} strokeWidth={f1(sw)} strokeLinejoin="round" />
            <ellipse cx={0} cy={f1(c2)} rx={f1(e)} ry={f1(e * 0.82)} fill="none" stroke={I} strokeWidth={f1(sw)} />
            <circle cx={f1(-e * 0.36)} cy={f1(c2 - e * 0.06)} r={f1(e * 0.1)} fill={I} /><circle cx={f1(e * 0.36)} cy={f1(c2 - e * 0.06)} r={f1(e * 0.1)} fill={I} />
            <path d={`M${f1(-e * 0.18)} ${f1(c2 + e * 0.2)}q${f1(e * 0.09)} ${f1(e * 0.13)} ${f1(e * 0.18)} 0q${f1(e * 0.09)} ${f1(e * 0.13)} ${f1(e * 0.18)} 0`} stroke={I} strokeWidth={f1(sw * 0.7)} fill="none" strokeLinecap="round" />
            <ellipse cx={f1(-e * 0.58)} cy={f1(c2 + e * 0.26)} rx={f1(e * 0.15)} ry={f1(e * 0.1)} fill={I2} /><ellipse cx={f1(e * 0.58)} cy={f1(c2 + e * 0.26)} rx={f1(e * 0.15)} ry={f1(e * 0.1)} fill={I2} />
            <path d={star(-r * 0.8, c2 + e * 0.5, r * 0.14)} fill={I2} /><path d={star(r * 0.8, c2 + e * 0.4, r * 0.11)} fill={I2} />
          </g>;
        }
        if (it.kind === 'logo') {
          if (logo) return <image key={i} href={logo.href} x={f1(-it.w / 2)} y={f1(it.y)} width={f1(it.w)} height={f1(it.h)} preserveAspectRatio="xMidYMid meet" data-logo="1" />;
          const r = it.h / 2, cy = it.y + r, ini = initials(data.brand);
          const sz = Math.min(r * 0.95, (r * 1.5) / Math.max(1, textW(ini, 100, f.family, f.weight) / 100));
          return (
            <g key={i} data-logo="1">
              <circle cx={0} cy={f1(cy)} r={f1(r - r * 0.05)} fill="none" stroke={cols.ink} strokeWidth={f1(r * 0.07)} />
              <circle cx={0} cy={f1(cy)} r={f1(r * 0.8)} fill="none" stroke={cols.ink2} strokeWidth={f1(r * 0.025)} />
              <text x={0} y={f1(cy + sz * 0.36)} textAnchor="middle" fontFamily={`"${f.family}"`} fontWeight={f.weight} fontSize={f1(sz)} fill={cols.ink}>{ini}</text>
            </g>
          );
        }
        return <text key={i} x={0} y={f1(it.y)} textAnchor="middle" fontFamily={`"${it.fam}"`} fontWeight={it.wt} fontSize={f1(it.size)} fill={it.fill}>{it.text}</text>;
      })}
    </g>
  );
}

// ---------- 1 múi (xem trước / texture 3D / file in) ----------
export function GoreSvg({ spec, data, variant = 'base', logo, print = false, style, testid }: {
  spec: UmbSpec; data: UmbData; variant?: UmbVariant; logo: UmbLogo | null; print?: boolean; style?: CSSProperties; testid?: string;
}) {
  const g = umbGeo(spec.kind);
  const p = umbPalette(spec.palette);
  const cols = variantColors(p, variant, spec.inks);
  const W = goreWMax(g);
  const pad = print ? g.allow + 6 : 0;
  const legendH = print ? Math.max(80, g.L * 0.11) : 0;
  const vx = -W - pad, vy = -pad, vw = 2 * (W + pad), vh = g.L + pad * 2 + legendH;
  const geoAttrs = { 'data-rs': g.Rs, 'data-n': g.N, 'data-l': f1(g.L), 'data-margin': g.margin, 'data-sc': g.sc } as Record<string, string | number>;
  if (!print) {
    return (
      <svg viewBox={`${f1(-W)} 0 ${f1(2 * W)} ${f1(g.L)}`} xmlns="http://www.w3.org/2000/svg" style={style} data-testid={testid} {...geoAttrs}>
        <path d={gorePath(g)} fill={cols.fabric} />
        <PanelArt g={g} spec={spec} data={data} cols={cols} logo={logo} />
      </svg>
    );
  }
  const printed = printedPanels(spec.panels).filter((i) => (spec.alternate && i % 2 ? 'alt' : 'base') === variant);
  const fs = Math.max(7, Math.min(g.L * 0.018, (2 * (W + pad)) / 64));
  const inkList = Array.from(new Set([cols.ink, cols.ink2]));
  return (
    <svg viewBox={`${f1(vx)} ${f1(vy)} ${f1(vw)} ${f1(vh)}`} width={`${f1(vw)}mm`} height={`${f1(vh)}mm`} xmlns="http://www.w3.org/2000/svg" style={style} data-testid={testid} {...geoAttrs}>
      <rect x={f1(vx)} y={f1(vy)} width={f1(vw)} height={f1(vh)} fill="#FFFFFF" />
      <g id="Vai">
        <path d={gorePath(g, g.allow)} fill={cols.fabric} opacity={0.9} />
      </g>
      <g id="In">
        <PanelArt g={g} spec={spec} data={data} cols={cols} logo={logo} />
      </g>
      <g id="DuongMay" fill="none">
        <path d={gorePath(g)} stroke={isDarkHex(cols.fabric) ? '#FFFFFF' : '#1F2937'} strokeOpacity={0.8} strokeWidth={1.2} strokeDasharray="8 6" />
      </g>
      <g id="CutContour" fill="none">
        <path d={gorePath(g, g.allow)} stroke={CUTCONTOUR} strokeWidth={1} />
      </g>
      {/* mũi tên chỉ đỉnh ô */}
      <path d={`M0 ${f1(g.L * 0.08)} l${f1(-fs * 0.6)} ${f1(fs)} h${f1(fs * 1.2)} Z`} fill="#94A3B8" opacity={0.7} />
      <g fontFamily={`"${BODY}"`} fontWeight={600} fill="#334155" fontSize={f1(fs)}>
        <text x={f1(vx + 8)} y={f1(g.L + pad + fs * 1.6)}>{`${g.name} · múi dài ${Math.round(g.L)}mm · rộng ${Math.round(2 * W)}mm`}</text>
        <text x={f1(vx + 8)} y={f1(g.L + pad + fs * 3.0)}>{`In ${printed.length} múi (số ${printed.map((i) => i + 1).join(', ')}) · in lụa ${inkList.length} màu: ${inkList.join(' + ')}`}</text>
        <text x={f1(vx + 8)} y={f1(g.L + pad + fs * 4.4)}>{`Nền = màu vải ${cols.fabric} (không in) · nét đứt = đường may · nét hồng = đường cắt (chừa ${g.allow}mm)`}</text>
      </g>
    </svg>
  );
}

// ---------- diềm dù quán ----------
export function ValanceSvg({ spec, data, variant = 'base', print = false, style, testid }: {
  spec: UmbSpec; data: UmbData; variant?: UmbVariant; print?: boolean; style?: CSSProperties; testid?: string;
}) {
  const g = umbGeo(spec.kind);
  const p = umbPalette(spec.palette);
  const cols = variantColors(p, variant, spec.inks);
  const f = umbFont(spec.font);
  const W = valW(g), H = g.valH;
  const text = (data.valance || data.brand || '').trim();
  const maxW = W * 0.86;
  let size = H * 0.42;
  const tw = textW(text, size, f.family, f.weight);
  if (tw > maxW) size = (size * maxW) / tw;
  const pad = print ? g.allow + 6 : 0;
  const legendH = print ? 40 : 0;
  const vx = -pad, vy = -pad, vw = W + pad * 2, vh = H + VAL_SCALLOP + pad * 2 + legendH;
  const body = (
    <>
      <text x={f1(W / 2)} y={f1(H * 0.5 + size * 0.36)} textAnchor="middle" fontFamily={`"${f.family}"`} fontWeight={f.weight} fontSize={f1(size)} fill={cols.ink}>{text}</text>
    </>
  );
  if (!print) {
    return (
      <svg viewBox={`0 0 ${f1(W)} ${f1(H + VAL_SCALLOP)}`} xmlns="http://www.w3.org/2000/svg" style={style} data-testid={testid}>
        <path d={valPath(g)} fill={cols.fabric} />
        <line x1={0} y1={6} x2={f1(W)} y2={6} stroke={cols.ink} strokeOpacity={0.25} strokeWidth={2} />
        <g data-art="1">{body}</g>
      </svg>
    );
  }
  return (
    <svg viewBox={`${f1(vx)} ${f1(vy)} ${f1(vw)} ${f1(vh)}`} width={`${f1(vw)}mm`} height={`${f1(vh)}mm`} xmlns="http://www.w3.org/2000/svg" style={style} data-testid={testid}>
      <rect x={f1(vx)} y={f1(vy)} width={f1(vw)} height={f1(vh)} fill="#FFFFFF" />
      <g id="Vai"><path d={valPath(g, g.allow)} fill={cols.fabric} opacity={0.9} /></g>
      <g id="In"><g data-art="1">{body}</g></g>
      <g id="DuongMay" fill="none"><path d={valPath(g)} stroke={isDarkHex(cols.fabric) ? '#FFFFFF' : '#1F2937'} strokeOpacity={0.8} strokeWidth={1.2} strokeDasharray="8 6" /></g>
      <g id="CutContour" fill="none"><path d={valPath(g, g.allow)} stroke={CUTCONTOUR} strokeWidth={1} /></g>
      <text x={f1(vx + 8)} y={f1(H + VAL_SCALLOP + pad + 24)} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={12} fill="#334155">
        {`Diềm dù ${Math.round(W)}×${H}mm (+ vỏ sò ${VAL_SCALLOP}mm) · ${variant === 'base' ? 'diềm màu chính' : 'diềm màu phụ'} · nền là màu vải (không in)`}
      </text>
    </svg>
  );
}

// ---------- nhìn từ trên xuống (thumbnail mẫu + bản thiết kế) ----------
export function TopViewSvg({ spec, data, logo, logoAlt, style, testid }: {
  spec: UmbSpec; data: UmbData; logo: UmbLogo | null; logoAlt?: UmbLogo | null; style?: CSSProperties; testid?: string;
}) {
  const g = umbGeo(spec.kind);
  const p = umbPalette(spec.palette);
  const N = g.N, R = g.rho, dT = (2 * Math.PI) / N;
  const pr = new Set(printedPanels(spec.panels, N));
  const y0 = g.L * g.y0, r0 = g.Rs * Math.sin(y0 / g.Rs);
  const kx = (r0 * Math.tan(Math.PI / N)) / goreW(g, y0), ky = Math.cos(y0 / g.Rs);
  const pt = (a: number, r: number) => [r * Math.sin(a), r * Math.cos(a)] as const; // a = 0 → hướng xuống (múi trước)
  const uid = `tv${spec.kind}${spec.palette}${spec.panels}`;
  const panels: ReactNode[] = [];
  for (let k = 0; k < N; k++) {
    const a0 = k * dT - dT / 2, a1 = k * dT + dT / 2, am = k * dT;
    const [x0, y0p] = pt(a0, R), [x1, y1p] = pt(a1, R), [cxm, cym] = pt(am, R * Math.cos(Math.PI / N) * (1 - g.sc * 1.6));
    const d = `M0 0 L${f1(x0)} ${f1(y0p)} Q${f1(cxm)} ${f1(cym)} ${f1(x1)} ${f1(y1p)} Z`;
    const v: UmbVariant = spec.alternate && k % 2 ? 'alt' : 'base';
    const cols = variantColors(p, v, spec.inks);
    panels.push(
      <g key={k}>
        <clipPath id={`${uid}c${k}`}><path d={d} /></clipPath>
        <path d={d} fill={cols.fabric} stroke="rgba(0,0,0,0.18)" strokeWidth={R * 0.004} />
        {pr.has(k) && (
          <g clipPath={`url(#${uid}c${k})`}>
            <g transform={`rotate(${f1((-am * 180) / Math.PI)}) translate(0 ${f1(r0)}) scale(${kx.toFixed(4)} ${ky.toFixed(4)}) translate(0 ${f1(-y0)})`}>
              <PanelArt g={g} spec={spec} data={data} cols={cols} logo={v === 'alt' ? (logoAlt ?? logo) : logo} />
            </g>
          </g>
        )}
      </g>,
    );
  }
  const m = R * 0.08;
  return (
    <svg viewBox={`${f1(-R - m)} ${f1(-R - m)} ${f1(2 * (R + m))} ${f1(2 * (R + m))}`} xmlns="http://www.w3.org/2000/svg" style={style} data-testid={testid}>
      <circle cx={0} cy={0} r={f1(R * 1.02)} fill="rgba(15,23,42,0.07)" transform={`translate(${f1(R * 0.03)} ${f1(R * 0.04)})`} />
      {panels}
      <circle cx={0} cy={0} r={f1(R * (spec.kind === 'patio' ? 0.2 : 0.05))} fill={p.base} stroke="rgba(0,0,0,0.25)" strokeWidth={R * 0.006} />
      <circle cx={0} cy={0} r={f1(R * 0.025)} fill="#9CA3AF" />
    </svg>
  );
}

// ---------- logo khách: tô 1 màu mực (in lụa) ----------
export async function loadLogo(src: string): Promise<{ src: string; ar: number }> {
  const im = new Image(); im.src = src; await im.decode();
  return { src, ar: im.naturalWidth / Math.max(1, im.naturalHeight) };
}
const tintCache = new Map<string, Promise<string>>();
/** phần tối/đậm của logo → 1 màu mực, phần sáng/trong suốt → bỏ (vải lộ ra) */
export function tintLogo(src: string, hex: string, threshold = 200): Promise<string> {
  const key = `${hex}|${threshold}|${src.length}|${src.slice(-40)}`;
  if (!tintCache.has(key)) {
    tintCache.set(key, (async () => {
      const im = new Image(); im.src = src; await im.decode();
      const k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(im, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h), px = d.data;
      const s = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
      for (let i = 0; i < px.length; i += 4) {
        const l = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        const on = px[i + 3] > 110 && l < threshold;
        px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = on ? 255 : 0;
      }
      ctx.putImageData(d, 0, 0);
      return c.toDataURL('image/png');
    })());
  }
  return tintCache.get(key)!;
}
