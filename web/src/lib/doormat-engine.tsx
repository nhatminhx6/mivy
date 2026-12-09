'use client';
// Thảm chùi chân in logo: 1 engine SVG = BỐ CỤC × BẢNG MÀU × FONT × CHẤT LIỆU (nỉ đế cao su in kỹ thuật số đủ màu /
// cao su đúc logo 1 màu nổi / xơ dừa in 1 màu mực tối) × KHỔ (40×60, 60×90, 90×150, tuỳ chỉnh) → render code 100%.
// Đơn vị vẽ: 1 = 1mm. Vùng in = thảm trừ viền cao su (25mm; xơ dừa 20mm). Chữ đo bằng font thật (canvas), xếp theo
// khung chữ THẬT của từng dòng (gồm dấu tiếng Việt chồng) → không đè nhau, không lòi khỏi vùng in.

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';

// ---------- khổ ----------
export type DmSizeId = '40x60' | '60x90' | '90x150' | 'custom';
export const DM_SIZES: { id: DmSizeId; name: string; wMm: number; hMm: number }[] = [
  { id: '40x60', name: '40 × 60 cm', wMm: 600, hMm: 400 },
  { id: '60x90', name: '60 × 90 cm', wMm: 900, hMm: 600 },
  { id: '90x150', name: '90 × 150 cm', wMm: 1500, hMm: 900 },
  { id: 'custom', name: 'Tuỳ chỉnh', wMm: 800, hMm: 500 },
];
export const DM_BLEED_MM = 5; // phần in lấn dưới viền cao su (xưởng ép viền đè lên)

// ---------- chất liệu ----------
export type DmMaterial = 'felt' | 'rubber' | 'coir';
export const DM_MATERIALS: { id: DmMaterial; name: string; note: string; border: number; order: string }[] = [
  { id: 'felt', name: 'Nỉ đế cao su in kỹ thuật số', note: 'Mặt nỉ nylon, in đủ màu, viền cao su đen — phổ biến nhất', border: 25, order: 'Thảm nỉ đế cao su' },
  { id: 'rubber', name: 'Cao su đúc logo 1 màu', note: 'Logo + chữ đúc nổi 1 màu trên nền cao su — bền, chịu mưa', border: 25, order: 'Thảm cao su in logo 60×90' },
  { id: 'coir', name: 'Xơ dừa in 1 màu', note: 'Sợi xơ dừa thô, chỉ in được mực tối (đen, nâu, đỏ đô, xanh rêu)', border: 20, order: 'Thảm xơ dừa in 1 màu' },
];
export const dmMaterial = (id: string) => DM_MATERIALS.find((m) => m.id === id) || DM_MATERIALS[0];

// nền cao su (đúc) + mực 1 màu
export const DM_RUBBER_BASES = [
  { id: 'black', name: 'Đen', hex: '#232427' },
  { id: 'grey', name: 'Xám than', hex: '#4A4E55' },
  { id: 'brown', name: 'Nâu', hex: '#4E3527' },
  { id: 'red', name: 'Đỏ đô', hex: '#6E1F22' },
];
export const DM_RUBBER_INKS = [
  { id: 'grey', name: 'Xám bạc', hex: '#A9AEB6' },
  { id: 'yellow', name: 'Vàng', hex: '#E9B53A' },
  { id: 'red', name: 'Đỏ', hex: '#C8342C' },
  { id: 'white', name: 'Trắng ngà', hex: '#EDE7DA' },
  { id: 'blue', name: 'Xanh dương', hex: '#3F78C4' },
];
export const DM_COIR_INKS = [
  { id: 'black', name: 'Đen', hex: '#1E1A17' },
  { id: 'brown', name: 'Nâu sẫm', hex: '#3A2214' },
  { id: 'wine', name: 'Đỏ đô', hex: '#5E1418' },
  { id: 'green', name: 'Xanh rêu', hex: '#23361F' },
];
export const DM_COIR_BG = '#B98552';

// ---------- ngành + chữ mẫu ----------
export type DmPurpose = 'shop' | 'office' | 'hotel' | 'restaurant' | 'spa' | 'home';
export const DM_PURPOSES: { id: DmPurpose; name: string }[] = [
  { id: 'shop', name: 'Cửa hàng' },
  { id: 'office', name: 'Văn phòng' },
  { id: 'hotel', name: 'Khách sạn' },
  { id: 'restaurant', name: 'Nhà hàng' },
  { id: 'spa', name: 'Spa · salon' },
  { id: 'home', name: 'Nhà riêng' },
];
export type DmData = Record<string, string>;
export const DM_SAMPLES: Record<DmPurpose, DmData> = {
  shop: { welcome: 'WELCOME', brand: 'AN KHANG STORE', tagline: 'Thời trang · Phụ kiện', hours: 'Mở cửa 8:00 – 22:00', note: 'Cảm ơn quý khách', wifi: 'Wifi: AnKhang · 12345678' },
  office: { welcome: 'XIN CHÀO', brand: 'CÔNG TY TNHH AN KHANG', tagline: 'Tầng 5 · 12 Nguyễn Huệ, Q.1', hours: 'Thứ 2 – Thứ 7 · 8:00 – 17:30', note: 'Vui lòng giữ trật tự', wifi: 'Wifi: AnKhang-Guest · ankhang2026' },
  hotel: { welcome: 'Chào mừng quý khách', brand: 'THU HÀ HOTEL', tagline: 'Boutique · Đà Lạt', hours: 'Lễ tân 24/7', note: 'Chúc quý khách kỳ nghỉ vui vẻ', wifi: 'Wifi: ThuHa-Hotel · welcome88' },
  restaurant: { welcome: 'WELCOME', brand: 'BẾP AN KHANG', tagline: 'Món Việt nhà làm', hours: '10:00 – 22:00 mỗi ngày', note: 'Đặt bàn: 0909 123 456', wifi: 'Wifi: BepAnKhang · ngonnhanha' },
  spa: { welcome: 'Vui lòng cởi giày', brand: 'THU HÀ SPA', tagline: 'Thư giãn · Chăm sóc da', hours: '9:00 – 21:00', note: 'Cảm ơn quý khách', wifi: 'Wifi: ThuHa-Spa · thugian123' },
  home: { welcome: 'Chào mừng về nhà', brand: 'Nhà Quốc Bảo', tagline: 'Bình an · Hạnh phúc', hours: '', note: 'Vui lòng cởi giày', wifi: '' },
};
export const DM_FIELDS: { key: string; label: string; ph?: string; half?: boolean }[] = [
  { key: 'welcome', label: 'Lời chào lớn (WELCOME / XIN CHÀO / Vui lòng cởi giày…)' },
  { key: 'brand', label: 'Tên shop / công ty / gia đình' },
  { key: 'tagline', label: 'Dòng phụ', half: true },
  { key: 'hours', label: 'Giờ mở cửa', half: true },
  { key: 'note', label: 'Lời nhắn', half: true },
  { key: 'wifi', label: 'Wifi', half: true },
];

// ---------- màu (nỉ in đủ màu) ----------
export interface DmPalette { id: string; name: string; bg: string; ink: string; accent: string; soft: string }
export const DM_PALETTES: DmPalette[] = [
  { id: 'noir', name: 'Đen ánh vàng', bg: '#1C1C1E', ink: '#F4EBD9', accent: '#D4A84A', soft: '#2C2B2D' },
  { id: 'navy', name: 'Navy', bg: '#1E2F52', ink: '#FFFFFF', accent: '#E8B94A', soft: '#26396A' },
  { id: 'wine', name: 'Đỏ đô', bg: '#6B1D24', ink: '#FBEFDC', accent: '#E3B45C', soft: '#7C2830' },
  { id: 'moss', name: 'Xanh rêu', bg: '#2F4A33', ink: '#F3EEDD', accent: '#D8B46A', soft: '#3A5A3E' },
  { id: 'cream', name: 'Kem nâu', bg: '#EFE4D0', ink: '#3B2618', accent: '#9A5B2E', soft: '#E2D2B6' },
  { id: 'grey', name: 'Xám cam', bg: '#3A3D44', ink: '#F5F5F2', accent: '#F28C38', soft: '#464A52' },
  { id: 'blush', name: 'Hồng pastel', bg: '#F4DCD6', ink: '#5A2E2E', accent: '#C2606A', soft: '#EBC9C1' },
  { id: 'inkpaper', name: 'Giấy dó · mực son', bg: '#F3EBDA', ink: '#1E1A17', accent: '#A8262B', soft: '#EADFC8' },
  { id: 'tileblue', name: 'Gạch bông lam', bg: '#F4EEE0', ink: '#1F4E79', accent: '#D9A441', soft: '#ECE3CF' },
  { id: 'retro70', name: 'Retro 70s', bg: '#F3E6CF', ink: '#3A2418', accent: '#E8603C', soft: '#EBD9B8' },
  { id: 'candy', name: 'Kẹo hồng', bg: '#FDE7EE', ink: '#5B2340', accent: '#E2557A', soft: '#F9D3E0' },
  { id: 'teal', name: 'Xanh ngọc', bg: '#0F5C59', ink: '#F2FAF7', accent: '#F2C35B', soft: '#156B67' },
  { id: 'coral', name: 'San hô', bg: '#C9472F', ink: '#FFF4EC', accent: '#FFD27A', soft: '#B23C26' },
  { id: 'ocean', name: 'Biển sâu', bg: '#0E3B5C', ink: '#FFFFFF', accent: '#F2B544', soft: '#164A70' },
  { id: 'mustard', name: 'Mù tạt', bg: '#D99A1C', ink: '#2B1B05', accent: '#FFF4D6', soft: '#C98A12' },
  { id: 'sage', name: 'Xanh sage', bg: '#5B7A4E', ink: '#F4EFDF', accent: '#E3C27E', soft: '#4F6B44' },
];
export const dmPalette = (id: string) => DM_PALETTES.find((p) => p.id === id) || DM_PALETTES[0];

// ---------- font ----------
export interface DmFont { id: string; name: string; family: string; weight: number }
export const DM_FONTS: DmFont[] = [
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weight: 800 },
  { id: 'oswald', name: 'Oswald (cao)', family: 'Oswald', weight: 700 },
  { id: 'playfair', name: 'Playfair (sang)', family: 'Playfair Display', weight: 800 },
  { id: 'baloo', name: 'Baloo (tròn)', family: 'Baloo 2', weight: 800 },
  { id: 'bvp', name: 'Be Vietnam', family: 'Be Vietnam Pro', weight: 800 },
  { id: 'brush', name: 'Bút lông', family: 'Mansalva', weight: 400 },
  { id: 'bungee', name: 'Bungee', family: 'Bungee', weight: 400 },
];
export const dmFont = (id: string) => DM_FONTS.find((f) => f.id === id) || DM_FONTS[0];
const BODY = 'Be Vietnam Pro';
const SCRIPT = 'Great Vibes';
export const DM_FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;800&family=Montserrat:wght@800&family=Oswald:wght@700&family=Playfair+Display:wght@800&family=Baloo+2:wght@800&family=Great+Vibes&family=Mansalva&family=Bungee&display=swap');`;

export function useDmFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-dm-fonts') as HTMLLinkElement | null;
    const sheet = new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) {
        link = document.createElement('link'); link.id = 'mivy-dm-fonts'; link.rel = 'stylesheet';
        link.href = DM_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link);
      }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    const probe = ['800 40px "Montserrat"', '700 40px "Oswald"', '800 40px "Playfair Display"', '800 40px "Baloo 2"', '800 40px "Be Vietnam Pro"', '600 40px "Be Vietnam Pro"', '400 40px "Great Vibes"', '400 40px "Mansalva"', '400 40px "Bungee"'];
    sheet.then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ăâêôơưđ Ầ Ộ Aa 0123 ·–')))).catch(() => null).then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

// ---------- spec + mẫu ----------
export type DmLayout = 'classic' | 'logo' | 'stripe' | 'pattern' | 'home' | 'notice' | 'enso' | 'tile' | 'retro' | 'cute';
export const DM_LAYOUTS: { id: DmLayout; name: string }[] = [
  { id: 'classic', name: 'Khung cổ điển' },
  { id: 'logo', name: 'Logo + chữ' },
  { id: 'stripe', name: 'Dải màu' },
  { id: 'pattern', name: 'Hoạ tiết + nhãn' },
  { id: 'home', name: 'Chữ viết tay (nhà riêng)' },
  { id: 'notice', name: 'Lời nhắn + biểu tượng' },
  { id: 'enso', name: 'Vòng thư pháp' },
  { id: 'tile', name: 'Viền gạch bông' },
  { id: 'retro', name: 'Sọc retro 70s' },
  { id: 'cute', name: 'Viền mây chấm bi' },
];
export const DM_STYLES: { id: string; name: string; layout: DmLayout }[] = [
  { id: 'thuphap', name: 'Thư pháp', layout: 'enso' }, { id: 'gachbong', name: 'Gạch bông', layout: 'tile' },
  { id: 'retro', name: 'Retro 70s', layout: 'retro' }, { id: 'cute', name: 'Dễ thương', layout: 'cute' },
];
export type DmPattern = 'dots' | 'diag' | 'check' | 'leaf';
export interface DmSpec {
  size: DmSizeId; wCm: number; hCm: number;
  material: DmMaterial; layout: DmLayout; palette: string; font: string;
  purpose: DmPurpose; rubberBase: string; rubberInk: string; coirInk: string; pattern: DmPattern;
}
export interface DmTemplate { id: string; name: string; spec: Partial<DmSpec> & { layout: DmLayout; purpose: DmPurpose } }
export const DM_TEMPLATES: DmTemplate[] = [
  { id: 'st-enso-spa', name: 'Spa · thư pháp', spec: { material: 'felt', layout: 'enso', palette: 'inkpaper', font: 'brush', purpose: 'spa' } },
  { id: 'st-enso-home', name: 'Nhà riêng · thư pháp', spec: { material: 'felt', layout: 'enso', palette: 'inkpaper', font: 'brush', purpose: 'home' } },
  { id: 'st-tile-rest', name: 'Nhà hàng · gạch bông', spec: { material: 'felt', layout: 'tile', palette: 'tileblue', font: 'oswald', purpose: 'restaurant' } },
  { id: 'st-tile-hotel', name: 'Homestay · gạch bông', spec: { material: 'felt', layout: 'tile', palette: 'tileblue', font: 'playfair', purpose: 'hotel' } },
  { id: 'st-retro-shop', name: 'Cửa hàng · retro', spec: { material: 'felt', layout: 'retro', palette: 'retro70', font: 'bungee', purpose: 'shop' } },
  { id: 'st-retro-rest', name: 'Quán ăn · retro', spec: { material: 'felt', layout: 'retro', palette: 'retro70', font: 'bungee', purpose: 'restaurant' } },
  { id: 'st-cute-home', name: 'Nhà riêng · chấm bi', spec: { material: 'felt', layout: 'cute', palette: 'candy', font: 'baloo', purpose: 'home' } },
  { id: 'st-cute-shop', name: 'Tiệm nhỏ · chấm bi', spec: { material: 'felt', layout: 'cute', palette: 'candy', font: 'baloo', purpose: 'shop' } },
  { id: 'st-enso-hotel', name: 'Homestay · thư pháp', spec: { material: 'felt', layout: 'enso', palette: 'inkpaper', font: 'brush', purpose: 'hotel' } },
  { id: 'st-cute-spa', name: 'Spa · chấm bi', spec: { material: 'felt', layout: 'cute', palette: 'candy', font: 'baloo', purpose: 'spa' } },
  { id: 'shop-classic', name: 'Cửa hàng · khung vàng', spec: { material: 'felt', layout: 'classic', palette: 'noir', font: 'playfair', purpose: 'shop' } },
  { id: 'shop-logo', name: 'Cửa hàng · logo', spec: { material: 'felt', layout: 'logo', palette: 'navy', font: 'montserrat', purpose: 'shop' } },
  { id: 'office-stripe', name: 'Văn phòng · dải màu', spec: { material: 'felt', layout: 'stripe', palette: 'navy', font: 'bvp', purpose: 'office' } },
  { id: 'hotel-classic', name: 'Khách sạn · đỏ đô', spec: { material: 'felt', layout: 'classic', palette: 'wine', font: 'playfair', purpose: 'hotel' } },
  { id: 'rest-pattern', name: 'Nhà hàng · hoạ tiết', spec: { material: 'felt', layout: 'pattern', palette: 'cream', font: 'baloo', purpose: 'restaurant', pattern: 'check' } },
  { id: 'spa-notice', name: 'Spa · cởi giày', spec: { material: 'felt', layout: 'notice', palette: 'moss', font: 'bvp', purpose: 'spa' } },
  { id: 'home-script', name: 'Nhà riêng · viết tay', spec: { material: 'felt', layout: 'home', palette: 'blush', font: 'playfair', purpose: 'home' } },
  { id: 'cafe-stripe', name: 'Quán · xanh ngọc', spec: { material: 'felt', layout: 'stripe', palette: 'teal', font: 'oswald', purpose: 'restaurant' } },
  { id: 'rubber-logo', name: 'Cao su đúc · logo', spec: { material: 'rubber', layout: 'logo', palette: 'noir', font: 'montserrat', purpose: 'office', rubberBase: 'black', rubberInk: 'grey' } },
  { id: 'rubber-classic', name: 'Cao su đúc · WELCOME', spec: { material: 'rubber', layout: 'classic', palette: 'noir', font: 'oswald', purpose: 'shop', rubberBase: 'grey', rubberInk: 'yellow' } },
  { id: 'coir-home', name: 'Xơ dừa · nhà riêng', spec: { material: 'coir', layout: 'home', palette: 'cream', font: 'playfair', purpose: 'home', coirInk: 'black' } },
  { id: 'coir-pattern', name: 'Xơ dừa · hoạ tiết lá', spec: { material: 'coir', layout: 'pattern', palette: 'cream', font: 'montserrat', purpose: 'shop', coirInk: 'brown', pattern: 'leaf' } },
  { id: 'shop-stripe', name: 'Cửa hàng · dải đỏ đô', spec: { material: 'felt', layout: 'stripe', palette: 'wine', font: 'oswald', purpose: 'shop' } },
  { id: 'shop-pattern', name: 'Cửa hàng · chấm bi', spec: { material: 'felt', layout: 'pattern', palette: 'teal', font: 'baloo', purpose: 'shop', pattern: 'dots' } },
  { id: 'office-logo', name: 'Văn phòng · logo xám', spec: { material: 'felt', layout: 'logo', palette: 'grey', font: 'montserrat', purpose: 'office' } },
  { id: 'office-notice', name: 'Văn phòng · lau chân', spec: { material: 'felt', layout: 'notice', palette: 'navy', font: 'bvp', purpose: 'office' } },
  { id: 'hotel-logo', name: 'Khách sạn · logo đen', spec: { material: 'felt', layout: 'logo', palette: 'noir', font: 'playfair', purpose: 'hotel' } },
  { id: 'hotel-stripe', name: 'Resort · xanh rêu', spec: { material: 'felt', layout: 'stripe', palette: 'moss', font: 'playfair', purpose: 'hotel' } },
  { id: 'rest-classic', name: 'Nhà hàng · khung kem', spec: { material: 'felt', layout: 'classic', palette: 'cream', font: 'playfair', purpose: 'restaurant' } },
  { id: 'spa-pattern', name: 'Spa · hoạ tiết lá', spec: { material: 'felt', layout: 'pattern', palette: 'moss', font: 'bvp', purpose: 'spa', pattern: 'leaf' } },
  { id: 'spa-home', name: 'Spa · hồng phấn', spec: { material: 'felt', layout: 'home', palette: 'blush', font: 'playfair', purpose: 'spa' } },
  { id: 'home-pattern', name: 'Nhà riêng · sọc chéo', spec: { material: 'felt', layout: 'pattern', palette: 'navy', font: 'baloo', purpose: 'home', pattern: 'diag' } },
  { id: 'rubber-stripe', name: 'Cao su đúc · dải đỏ', spec: { material: 'rubber', layout: 'stripe', palette: 'noir', font: 'oswald', purpose: 'restaurant', rubberBase: 'black', rubberInk: 'red' } },
  { id: 'rubber-notice', name: 'Cao su đúc · lau chân', spec: { material: 'rubber', layout: 'notice', palette: 'noir', font: 'bvp', purpose: 'office', rubberBase: 'brown', rubberInk: 'white' } },
  { id: 'coir-classic', name: 'Xơ dừa · WELCOME', spec: { material: 'coir', layout: 'classic', palette: 'cream', font: 'oswald', purpose: 'shop', coirInk: 'black' } },
  { id: 'coir-notice', name: 'Xơ dừa · spa đỏ đô', spec: { material: 'coir', layout: 'notice', palette: 'cream', font: 'playfair', purpose: 'spa', coirInk: 'wine' } },
  { id: 'st-tile-shop', name: 'Cửa hàng · gạch bông', spec: { material: 'felt', layout: 'tile', palette: 'tileblue', font: 'playfair', purpose: 'shop' } },
  { id: 'st-retro-home', name: 'Nhà riêng · retro', spec: { material: 'felt', layout: 'retro', palette: 'retro70', font: 'bungee', purpose: 'home' } },
  { id: 'st-enso-rest', name: 'Nhà hàng · thư pháp', spec: { material: 'felt', layout: 'enso', palette: 'inkpaper', font: 'brush', purpose: 'restaurant' } },
  { id: 'st-cute-hotel', name: 'Homestay · chấm bi', spec: { material: 'felt', layout: 'cute', palette: 'candy', font: 'baloo', purpose: 'hotel' } },
  { id: 'st-enso-office', name: 'Văn phòng · thư pháp', spec: { material: 'felt', layout: 'enso', palette: 'inkpaper', font: 'brush', purpose: 'office' } },
  { id: 'st-tile-spa', name: 'Spa · gạch bông', spec: { material: 'felt', layout: 'tile', palette: 'tileblue', font: 'playfair', purpose: 'spa' } },
  { id: 'st-retro-office', name: 'Văn phòng · retro', spec: { material: 'felt', layout: 'retro', palette: 'retro70', font: 'bungee', purpose: 'office' } },
  { id: 'st-cute-rest', name: 'Nhà hàng · chấm bi', spec: { material: 'felt', layout: 'cute', palette: 'candy', font: 'baloo', purpose: 'restaurant' } },
  { id: 'm60-shop-classic-coral', name: 'Cửa hàng · san hô', spec: { material: 'felt', layout: 'classic', palette: 'coral', font: 'montserrat', purpose: 'shop' } },
  { id: 'm60-shop-stripe-ocean', name: 'Cửa hàng · sọc biển', spec: { material: 'felt', layout: 'stripe', palette: 'ocean', font: 'oswald', purpose: 'shop' } },
  { id: 'm60-office-logo-ocean', name: 'Văn phòng · logo biển', spec: { material: 'felt', layout: 'logo', palette: 'ocean', font: 'montserrat', purpose: 'office' } },
  { id: 'm60-office-classic-sage', name: 'Văn phòng · sage', spec: { material: 'felt', layout: 'classic', palette: 'sage', font: 'playfair', purpose: 'office' } },
  { id: 'm60-hotel-pattern-ocean', name: 'Khách sạn · hoa văn biển', spec: { material: 'felt', layout: 'pattern', palette: 'ocean', font: 'playfair', purpose: 'hotel' } },
  { id: 'm60-hotel-logo-mustard', name: 'Khách sạn · mù tạt', spec: { material: 'felt', layout: 'logo', palette: 'mustard', font: 'playfair', purpose: 'hotel' } },
  { id: 'm60-restaurant-stripe-mustard', name: 'Nhà hàng · sọc mù tạt', spec: { material: 'felt', layout: 'stripe', palette: 'mustard', font: 'oswald', purpose: 'restaurant' } },
  { id: 'm60-restaurant-tile-coral', name: 'Nhà hàng · gạch bông san hô', spec: { material: 'felt', layout: 'tile', palette: 'coral', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm60-spa-enso-sage', name: 'Spa · thư pháp sage', spec: { material: 'felt', layout: 'enso', palette: 'sage', font: 'brush', purpose: 'spa' } },
  { id: 'm60-spa-pattern-coral', name: 'Spa · hoa văn san hô', spec: { material: 'felt', layout: 'pattern', palette: 'coral', font: 'playfair', purpose: 'spa' } },
  { id: 'm60-home-home-sage', name: 'Nhà riêng · sage', spec: { material: 'felt', layout: 'home', palette: 'sage', font: 'playfair', purpose: 'home' } },
  { id: 'm60-home-cute-mustard', name: 'Nhà riêng · dễ thương', spec: { material: 'felt', layout: 'cute', palette: 'mustard', font: 'baloo', purpose: 'home' } },
  { id: 'm60-shop-retro-mustard', name: 'Cửa hàng · retro mù tạt', spec: { material: 'felt', layout: 'retro', palette: 'mustard', font: 'bungee', purpose: 'shop' } },
  { id: 'm60-home-notice-ocean', name: 'Nhà riêng · nhắc nhở biển', spec: { material: 'felt', layout: 'notice', palette: 'ocean', font: 'montserrat', purpose: 'home' } },
  { id: 'm60-restaurant-enso-coral', name: 'Quán ăn · thư pháp san hô', spec: { material: 'felt', layout: 'enso', palette: 'coral', font: 'brush', purpose: 'restaurant' } },
  { id: 'm60-hotel-tile-sage', name: 'Homestay · gạch bông sage', spec: { material: 'felt', layout: 'tile', palette: 'sage', font: 'playfair', purpose: 'hotel' } },
  { id: 'm76-shop-classic-wine-0', name: 'Shop · cổ điển đỏ rượu', spec: { material: 'coir', layout: 'classic', palette: 'wine', font: 'playfair', purpose: 'shop' } },
  { id: 'm76-restaurant-cute-blush-1', name: 'Quán ăn · dễ thương hồng phấn', spec: { material: 'felt', layout: 'cute', palette: 'blush', font: 'baloo', purpose: 'restaurant' } },
  { id: 'm76-spa-enso-moss-2', name: 'Spa · thư pháp rêu', spec: { material: 'rubber', layout: 'enso', palette: 'moss', font: 'brush', purpose: 'spa' } },
  { id: 'm76-hotel-home-retro70-3', name: 'Homestay · tổ ấm retro', spec: { material: 'coir', layout: 'home', palette: 'retro70', font: 'playfair', purpose: 'hotel' } },
  { id: 'm76-office-logo-coral-4', name: 'Văn phòng · logo san hô', spec: { material: 'felt', layout: 'logo', palette: 'coral', font: 'montserrat', purpose: 'office' } },
  { id: 'm76-shop-notice-coral-5', name: 'Shop · lời nhắn san hô', spec: { material: 'rubber', layout: 'notice', palette: 'coral', font: 'bvp', purpose: 'shop' } },
  { id: 'm76-restaurant-pattern-ocean-6', name: 'Quán ăn · hoạ tiết biển', spec: { material: 'coir', layout: 'pattern', palette: 'ocean', font: 'montserrat', purpose: 'restaurant' } },
  { id: 'm76-spa-retro-coral-7', name: 'Spa · retro san hô', spec: { material: 'felt', layout: 'retro', palette: 'coral', font: 'bungee', purpose: 'spa' } },
  { id: 'm76-shop-stripe-wine-8', name: 'Shop · sọc đỏ rượu', spec: { material: 'rubber', layout: 'stripe', palette: 'wine', font: 'oswald', purpose: 'shop' } },
  { id: 'm76-restaurant-tile-wine-9', name: 'Quán ăn · gạch bông đỏ rượu', spec: { material: 'coir', layout: 'tile', palette: 'wine', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm76-spa-classic-ocean-10', name: 'Spa · cổ điển biển', spec: { material: 'felt', layout: 'classic', palette: 'ocean', font: 'playfair', purpose: 'spa' } },
  { id: 'm76-hotel-cute-blush-11', name: 'Homestay · dễ thương hồng phấn', spec: { material: 'rubber', layout: 'cute', palette: 'blush', font: 'baloo', purpose: 'hotel' } },
  { id: 'm76-office-enso-noir-12', name: 'Văn phòng · thư pháp đen', spec: { material: 'coir', layout: 'enso', palette: 'noir', font: 'brush', purpose: 'office' } },
  { id: 'm76-shop-home-wine-13', name: 'Shop · tổ ấm đỏ rượu', spec: { material: 'felt', layout: 'home', palette: 'wine', font: 'playfair', purpose: 'shop' } },
  { id: 'm76-restaurant-logo-wine-14', name: 'Quán ăn · logo đỏ rượu', spec: { material: 'rubber', layout: 'logo', palette: 'wine', font: 'montserrat', purpose: 'restaurant' } },
  { id: 'm76-spa-notice-tileblue-15', name: 'Spa · lời nhắn gạch xanh', spec: { material: 'coir', layout: 'notice', palette: 'tileblue', font: 'bvp', purpose: 'spa' } },
  { id: 'm108-enso-retro70-1', name: 'Văn phòng · Retro 70s', spec: { material: 'coir', layout: 'enso', palette: 'retro70', font: 'brush', purpose: 'office' } },
  { id: 'm108-classic-blush-2', name: 'Xơ dừa · Hồng pastel', spec: { material: 'coir', layout: 'classic', palette: 'blush', font: 'oswald', purpose: 'shop', coirInk: 'black' } },
  { id: 'm108-pattern-tileblue-3', name: 'Quán ăn · Gạch bông lam', spec: { material: 'coir', layout: 'pattern', palette: 'tileblue', font: 'montserrat', purpose: 'restaurant' } },
  { id: 'm108-cute-mustard-4', name: 'Spa · Mù tạt', spec: { material: 'felt', layout: 'cute', palette: 'mustard', font: 'baloo', purpose: 'spa' } },
  { id: 'm108-logo-blush-5', name: 'Văn phòng · Hồng pastel', spec: { material: 'felt', layout: 'logo', palette: 'blush', font: 'montserrat', purpose: 'office' } },
  { id: 'm108-home-tileblue-6', name: 'Nhà riêng · Gạch bông lam', spec: { material: 'felt', layout: 'home', palette: 'tileblue', font: 'playfair', purpose: 'home' } },
  { id: 'm108-tile-sage-7', name: 'Cửa hàng · Xanh sage', spec: { material: 'felt', layout: 'tile', palette: 'sage', font: 'playfair', purpose: 'shop' } },
  { id: 'm108-retro-inkpaper-8', name: 'Cửa hàng · Giấy dó · mực son', spec: { material: 'felt', layout: 'retro', palette: 'inkpaper', font: 'bungee', purpose: 'shop' } },
  { id: 'm108-stripe-candy-9', name: 'Cửa hàng · Kẹo hồng', spec: { material: 'felt', layout: 'stripe', palette: 'candy', font: 'oswald', purpose: 'shop' } },
  { id: 'm108-notice-sage-10', name: 'Shop · Xanh sage', spec: { material: 'rubber', layout: 'notice', palette: 'sage', font: 'bvp', purpose: 'shop' } },
  { id: 'm108-enso-wine-11', name: 'Quán ăn · Đỏ đô', spec: { material: 'felt', layout: 'enso', palette: 'wine', font: 'brush', purpose: 'restaurant' } },
  { id: 'm108-classic-cream-12', name: 'Spa · Kem nâu', spec: { material: 'felt', layout: 'classic', palette: 'cream', font: 'playfair', purpose: 'spa' } },
  { id: 'm108-pattern-sage-13', name: 'Quán ăn · Xanh sage', spec: { material: 'coir', layout: 'pattern', palette: 'sage', font: 'montserrat', purpose: 'restaurant' } },
  { id: 'm108-cute-mustard-14', name: 'Tiệm nhỏ · Mù tạt', spec: { material: 'felt', layout: 'cute', palette: 'mustard', font: 'baloo', purpose: 'shop' } },
  { id: 'm108-logo-inkpaper-15', name: 'Văn phòng · Giấy dó · mực son', spec: { material: 'felt', layout: 'logo', palette: 'inkpaper', font: 'montserrat', purpose: 'office' } },
  { id: 'm108-home-sage-16', name: 'Nhà riêng · Xanh sage', spec: { material: 'felt', layout: 'home', palette: 'sage', font: 'playfair', purpose: 'home' } },
  { id: 'm92-hotel-cute-mustard', name: 'Khách sạn · mù tạt (viền mây chấm bi)', spec: { material: 'rubber', layout: 'cute', palette: 'mustard', font: 'baloo', purpose: 'hotel' } },
  { id: 'm92-office-notice-grey', name: 'Văn phòng · xám cam', spec: { material: 'felt', layout: 'notice', palette: 'grey', font: 'bvp', purpose: 'office' } },
  { id: 'm92-spa-pattern-sage', name: 'Spa · salon · xanh sage', spec: { material: 'coir', layout: 'pattern', palette: 'sage', font: 'montserrat', purpose: 'spa' } },
  { id: 'm92-restaurant-classic-teal', name: 'Nhà hàng · xanh ngọc', spec: { material: 'coir', layout: 'classic', palette: 'teal', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm92-office-tile-sage', name: 'Văn phòng · xanh sage', spec: { material: 'coir', layout: 'tile', palette: 'sage', font: 'playfair', purpose: 'office' } },
  { id: 'm92-spa-logo-moss', name: 'Spa · salon · xanh rêu', spec: { material: 'felt', layout: 'logo', palette: 'moss', font: 'montserrat', purpose: 'spa' } },
  { id: 'm92-hotel-retro-coral', name: 'Khách sạn · san hô', spec: { material: 'felt', layout: 'retro', palette: 'coral', font: 'bungee', purpose: 'hotel' } },
  { id: 'm92-restaurant-enso-sage', name: 'Nhà hàng · xanh sage', spec: { material: 'felt', layout: 'enso', palette: 'sage', font: 'brush', purpose: 'restaurant' } },
  { id: 'm92-home-stripe-moss', name: 'Nhà riêng · xanh rêu', spec: { material: 'felt', layout: 'stripe', palette: 'moss', font: 'oswald', purpose: 'home' } },
  { id: 'm92-home-home-mustard', name: 'Nhà riêng · mù tạt', spec: { material: 'felt', layout: 'home', palette: 'mustard', font: 'playfair', purpose: 'home' } },
  { id: 'm92-office-cute-candy', name: 'Văn phòng · kẹo hồng', spec: { material: 'rubber', layout: 'cute', palette: 'candy', font: 'baloo', purpose: 'office' } },
  { id: 'm92-office-notice-ocean', name: 'Văn phòng · biển sâu', spec: { material: 'coir', layout: 'notice', palette: 'ocean', font: 'playfair', purpose: 'office', coirInk: 'wine' } },
  { id: 'm92-home-pattern-ocean', name: 'Nhà riêng · biển sâu', spec: { material: 'felt', layout: 'pattern', palette: 'ocean', font: 'playfair', purpose: 'home' } },
  { id: 'm92-spa-classic-moss', name: 'Spa · salon · xanh rêu (khung cổ điển)', spec: { material: 'felt', layout: 'classic', palette: 'moss', font: 'playfair', purpose: 'spa' } },
  { id: 'm92-hotel-tile-wine', name: 'Khách sạn · đỏ đô (viền gạch bông)', spec: { material: 'felt', layout: 'tile', palette: 'wine', font: 'playfair', purpose: 'hotel' } },
  { id: 'm92-hotel-logo-teal', name: 'Khách sạn · xanh ngọc', spec: { material: 'felt', layout: 'logo', palette: 'teal', font: 'playfair', purpose: 'hotel' } },
  { id: 'm124-hotel-stripe-noir-1', name: 'Resort · đen ánh vàng', spec: { material: 'felt', layout: 'stripe', palette: 'noir', font: 'playfair', purpose: 'hotel' } },
  { id: 'm124-restaurant-enso-sage-ocean-2', name: 'Nhà hàng · biển sâu', spec: { material: 'felt', layout: 'enso', palette: 'ocean', font: 'brush', purpose: 'restaurant' } },
  { id: 'm124-hotel-stripe-inkpaper-3', name: 'Resort · giấy dó · mực son', spec: { material: 'felt', layout: 'stripe', palette: 'inkpaper', font: 'playfair', purpose: 'hotel' } },
  { id: 'm124-stripe-candy-9-noir-4', name: 'Cửa hàng · Đen ánh vàng', spec: { material: 'felt', layout: 'stripe', palette: 'noir', font: 'oswald', purpose: 'shop' } },
  { id: 'm124-notice-sage-10-tileblue-5', name: 'Shop · Gạch bông lam', spec: { material: 'rubber', layout: 'notice', palette: 'tileblue', font: 'bvp', purpose: 'shop' } },
  { id: 'm124-office-cute-candy-coral-7', name: 'Văn phòng · san hô', spec: { material: 'rubber', layout: 'cute', palette: 'coral', font: 'baloo', purpose: 'office' } },
  { id: 'm124-restaurant-tile-coral-navy-8', name: 'Nhà hàng · gạch bông navy', spec: { material: 'felt', layout: 'tile', palette: 'navy', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm124-restaurant-classic-teal-blush-9', name: 'Nhà hàng · hồng pastel', spec: { material: 'coir', layout: 'classic', palette: 'blush', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm124-hotel-classic-candy-10', name: 'Khách sạn · kẹo hồng', spec: { material: 'felt', layout: 'classic', palette: 'candy', font: 'playfair', purpose: 'hotel' } },
  { id: 'm124-shop-classic-coral-teal-11', name: 'Cửa hàng · xanh ngọc', spec: { material: 'felt', layout: 'classic', palette: 'teal', font: 'montserrat', purpose: 'shop' } },
  { id: 'm124-spa-classic-moss-wine-12', name: 'Spa · salon · đỏ đô (khung cổ điển)', spec: { material: 'felt', layout: 'classic', palette: 'wine', font: 'playfair', purpose: 'spa' } },
  { id: 'm124-cute-mustard-4-teal-14', name: 'Spa · Xanh ngọc', spec: { material: 'felt', layout: 'cute', palette: 'teal', font: 'baloo', purpose: 'spa' } },
  { id: 'm124-spa-pattern-coral-inkpaper-15', name: 'Spa · hoa văn giấy dó · mực son', spec: { material: 'felt', layout: 'pattern', palette: 'inkpaper', font: 'playfair', purpose: 'spa' } },
  { id: 'm124-shop-notice-coral-5-moss-16', name: 'Shop · lời nhắn xanh rêu', spec: { material: 'rubber', layout: 'notice', palette: 'moss', font: 'bvp', purpose: 'shop' } },
  { id: 'm140-retro-inkpaper-8-coral-1', name: 'Cửa hàng · San hô', spec: { material: 'felt', layout: 'retro', palette: 'coral', font: 'bungee', purpose: 'shop' } },
  { id: 'm140-spa-classic-moss-wine-12-retro70-2', name: 'Spa · salon · retro 70s (khung cổ điển)', spec: { material: 'felt', layout: 'classic', palette: 'retro70', font: 'playfair', purpose: 'spa' } },
  { id: 'm140-restaurant-enso-sage-mustard-3', name: 'Nhà hàng · mù tạt', spec: { material: 'felt', layout: 'enso', palette: 'mustard', font: 'brush', purpose: 'restaurant' } },
  { id: 'm140-shop-notice-coral-5-moss-16-wine-4', name: 'Shop · lời nhắn đỏ đô', spec: { material: 'rubber', layout: 'notice', palette: 'wine', font: 'bvp', purpose: 'shop' } },
  { id: 'm140-shop-classic-coral-noir-5', name: 'Cửa hàng · đen ánh vàng', spec: { material: 'felt', layout: 'classic', palette: 'noir', font: 'montserrat', purpose: 'shop' } },
  { id: 'm140-cute-mustard-4-teal-14-grey-6', name: 'Spa · Xám than', spec: { material: 'felt', layout: 'cute', palette: 'grey', font: 'baloo', purpose: 'spa' } },
  { id: 'm140-cute-mustard-14-inkpaper-7', name: 'Tiệm nhỏ · Giấy dó · mực son', spec: { material: 'felt', layout: 'cute', palette: 'inkpaper', font: 'baloo', purpose: 'shop' } },
  { id: 'm140-office-cute-candy-coral-7-retro70-8', name: 'Văn phòng · retro 70s', spec: { material: 'rubber', layout: 'cute', palette: 'retro70', font: 'baloo', purpose: 'office' } },
  { id: 'm140-restaurant-enso-sage-retro70-9', name: 'Nhà hàng · retro 70s', spec: { material: 'felt', layout: 'enso', palette: 'retro70', font: 'brush', purpose: 'restaurant' } },
  { id: 'm140-hotel-tile-wine-coral-10', name: 'Khách sạn · san hô (viền gạch bông)', spec: { material: 'felt', layout: 'tile', palette: 'coral', font: 'playfair', purpose: 'hotel' } },
  { id: 'm140-office-notice-ocean-blush-11', name: 'Văn phòng · hồng pastel', spec: { material: 'coir', layout: 'notice', palette: 'blush', font: 'playfair', purpose: 'office', coirInk: 'wine' } },
  { id: 'm140-hotel-stripe-coral-12', name: 'Resort · san hô', spec: { material: 'felt', layout: 'stripe', palette: 'coral', font: 'playfair', purpose: 'hotel' } },
  { id: 'm140-office-cute-candy-coral-7-tileblue-13', name: 'Văn phòng · gạch bông lam', spec: { material: 'rubber', layout: 'cute', palette: 'tileblue', font: 'baloo', purpose: 'office' } },
  { id: 'm140-office-cute-candy-grey-14', name: 'Văn phòng · xám than', spec: { material: 'rubber', layout: 'cute', palette: 'grey', font: 'baloo', purpose: 'office' } },
  { id: 'm140-pattern-sage-13-noir-15', name: 'Quán ăn · Đen ánh vàng', spec: { material: 'coir', layout: 'pattern', palette: 'noir', font: 'montserrat', purpose: 'restaurant' } },
  { id: 'm140-shop-notice-coral-5-moss-16-retro70-16', name: 'Shop · lời nhắn retro 70s', spec: { material: 'rubber', layout: 'notice', palette: 'retro70', font: 'bvp', purpose: 'shop' } },
  { id: 'm156-home-tileblue-6-moss-1', name: 'Nhà riêng · Xanh rêu', spec: { material: 'felt', layout: 'home', palette: 'moss', font: 'playfair', purpose: 'home' } },
  { id: 'm156-hotel-stripe-inkpaper-3-wine-2', name: 'Resort · đỏ đô', spec: { material: 'felt', layout: 'stripe', palette: 'wine', font: 'playfair', purpose: 'hotel' } },
  { id: 'm156-restaurant-classic-teal-coral-3', name: 'Nhà hàng · san hô', spec: { material: 'coir', layout: 'classic', palette: 'coral', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm156-restaurant-tile-coral-navy-8-mustard-4', name: 'Nhà hàng · gạch bông mù tạt', spec: { material: 'felt', layout: 'tile', palette: 'mustard', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm156-spa-logo-moss-teal-5', name: 'Spa · salon · xanh ngọc', spec: { material: 'felt', layout: 'logo', palette: 'teal', font: 'montserrat', purpose: 'spa' } },
  { id: 'm156-shop-stripe-coral-6', name: 'Cửa hàng · dải san hô', spec: { material: 'felt', layout: 'stripe', palette: 'coral', font: 'oswald', purpose: 'shop' } },
  { id: 'm156-office-notice-ocean-navy-7', name: 'Văn phòng · navy', spec: { material: 'coir', layout: 'notice', palette: 'navy', font: 'playfair', purpose: 'office', coirInk: 'wine' } },
  { id: 'm156-shop-notice-coral-5-moss-16-wine-4-candy-8', name: 'Shop · lời nhắn kẹo hồng', spec: { material: 'rubber', layout: 'notice', palette: 'candy', font: 'bvp', purpose: 'shop' } },
  { id: 'm156-spa-classic-moss-grey-9', name: 'Spa · salon · xám than (khung cổ điển)', spec: { material: 'felt', layout: 'classic', palette: 'grey', font: 'playfair', purpose: 'spa' } },
  { id: 'm156-spa-pattern-coral-blush-10', name: 'Spa · hoa văn hồng pastel', spec: { material: 'felt', layout: 'pattern', palette: 'blush', font: 'playfair', purpose: 'spa' } },
  { id: 'm156-cute-mustard-4-noir-11', name: 'Spa · Đen ánh vàng', spec: { material: 'felt', layout: 'cute', palette: 'noir', font: 'baloo', purpose: 'spa' } },
  { id: 'm156-spa-pattern-sage-ocean-12', name: 'Spa · salon · biển sâu', spec: { material: 'coir', layout: 'pattern', palette: 'ocean', font: 'montserrat', purpose: 'spa' } },
  { id: 'm156-cute-mustard-4-teal-14-coral-13', name: 'Spa · San hô', spec: { material: 'felt', layout: 'cute', palette: 'coral', font: 'baloo', purpose: 'spa' } },
  { id: 'm156-restaurant-enso-sage-mustard-3-tileblue-14', name: 'Nhà hàng · gạch bông lam', spec: { material: 'felt', layout: 'enso', palette: 'tileblue', font: 'brush', purpose: 'restaurant' } },
  { id: 'm156-spa-classic-moss-wine-12-sage-15', name: 'Spa · salon · xanh sage (khung cổ điển)', spec: { material: 'felt', layout: 'classic', palette: 'sage', font: 'playfair', purpose: 'spa' } },
  { id: 'm156-restaurant-enso-sage-ocean-2-cream-16', name: 'Nhà hàng · kem nâu', spec: { material: 'felt', layout: 'enso', palette: 'cream', font: 'brush', purpose: 'restaurant' } },
  { id: 'm172-restaurant-tile-coral-navy-8-mustard-4-noir-1', name: 'Nhà hàng · gạch bông đen ánh vàng', spec: { material: 'felt', layout: 'tile', palette: 'noir', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm172-enso-retro70-1-navy-2', name: 'Văn phòng · Navy', spec: { material: 'coir', layout: 'enso', palette: 'navy', font: 'brush', purpose: 'office' } },
  { id: 'm172-hotel-tile-wine-inkpaper-3', name: 'Khách sạn · giấy dó · mực son (viền gạch bông)', spec: { material: 'felt', layout: 'tile', palette: 'inkpaper', font: 'playfair', purpose: 'hotel' } },
  { id: 'm172-pattern-sage-13-noir-15-candy-4', name: 'Quán ăn · Kẹo hồng', spec: { material: 'coir', layout: 'pattern', palette: 'candy', font: 'montserrat', purpose: 'restaurant' } },
  { id: 'm172-hotel-cute-mustard-cream-5', name: 'Khách sạn · kem nâu (viền mây chấm bi)', spec: { material: 'rubber', layout: 'cute', palette: 'cream', font: 'baloo', purpose: 'hotel', rubberBase: 'black', rubberInk: 'white' } },
  { id: 'm172-restaurant-tile-coral-navy-8-mustard-4-moss-6', name: 'Nhà hàng · gạch bông xanh rêu', spec: { material: 'felt', layout: 'tile', palette: 'moss', font: 'playfair', purpose: 'restaurant' } },
  { id: 'm172-restaurant-enso-sage-retro70-9-moss-7', name: 'Nhà hàng · xanh rêu', spec: { material: 'felt', layout: 'enso', palette: 'moss', font: 'brush', purpose: 'restaurant' } },
  { id: 'm172-home-tileblue-6-teal-8', name: 'Nhà riêng · Xanh ngọc', spec: { material: 'felt', layout: 'home', palette: 'teal', font: 'playfair', purpose: 'home' } },
  { id: 'm172-home-pattern-ocean-retro70-9', name: 'Nhà riêng · retro 70s', spec: { material: 'felt', layout: 'pattern', palette: 'retro70', font: 'playfair', purpose: 'home' } },
  { id: 'm172-spa-pattern-sage-grey-10', name: 'Spa · salon · xám than', spec: { material: 'coir', layout: 'pattern', palette: 'grey', font: 'montserrat', purpose: 'spa' } },
  { id: 'm172-classic-blush-2-candy-11', name: 'Xơ dừa · Kẹo hồng', spec: { material: 'coir', layout: 'classic', palette: 'candy', font: 'oswald', purpose: 'shop', coirInk: 'black' } },
  { id: 'm172-hotel-classic-candy-10-grey-12', name: 'Khách sạn · xám than', spec: { material: 'felt', layout: 'classic', palette: 'grey', font: 'playfair', purpose: 'hotel' } },
  { id: 'm172-office-cute-candy-noir-13', name: 'Văn phòng · đen ánh vàng', spec: { material: 'rubber', layout: 'cute', palette: 'noir', font: 'baloo', purpose: 'office', rubberBase: 'black', rubberInk: 'yellow' } },
  { id: 'm172-cute-mustard-14-inkpaper-7-ocean-14', name: 'Tiệm nhỏ · Biển sâu', spec: { material: 'felt', layout: 'cute', palette: 'ocean', font: 'baloo', purpose: 'shop' } },
  { id: 'm172-shop-classic-coral-noir-5-ocean-15', name: 'Cửa hàng · biển sâu', spec: { material: 'felt', layout: 'classic', palette: 'ocean', font: 'montserrat', purpose: 'shop' } },
  { id: 'm172-spa-pattern-sage-retro70-16', name: 'Spa · salon · retro 70s', spec: { material: 'coir', layout: 'pattern', palette: 'retro70', font: 'montserrat', purpose: 'spa' } },
  { 'id':'m194-shop-stripe-ocean-pegreyoswaldshop','name':'Cửa hàng · xám cam','spec':{'material':'felt','layout':'stripe','palette':'grey','font':'oswald','purpose':'shop'} },
  { 'id':'m194-hotel-cute-mustard-etro70baloohotel','name':'Khách sạn · retro 70s','spec':{'material':'rubber','layout':'cute','palette':'retro70','font':'baloo','purpose':'hotel'} },
  { 'id':'m194-office-stripe-ipewinebvpoffice','name':'Văn phòng · đỏ đô','spec':{'material':'felt','layout':'stripe','palette':'wine','font':'bvp','purpose':'office'} },
  { 'id':'m194-spa-home-emossplayfairspa','name':'Spa · xanh rêu','spec':{'material':'felt','layout':'home','palette':'moss','font':'playfair','purpose':'spa'} },
  { 'id':'m194-st-cute-shop-utegreybalooshop','name':'Tiệm nhỏ · xám cam','spec':{'material':'felt','layout':'cute','palette':'grey','font':'baloo','purpose':'shop'} },
  { 'id':'m194-restaurant-tile-coral-ayfairrestaurant','name':'Nhà hàng · retro 70s','spec':{'material':'felt','layout':'tile','palette':'retro70','font':'playfair','purpose':'restaurant'} },
  { 'id':'m194-enso-retro70-1-coralbrushoffice','name':'Văn phòng · san hô','spec':{'material':'coir','layout':'enso','palette':'coral','font':'brush','purpose':'office'} },
  { 'id':'m194-hotel-cute-mustard-cream-5-ohotelblackwhite','name':'Khách sạn · retro 70s','spec':{'material':'rubber','layout':'cute','palette':'retro70','font':'baloo','purpose':'hotel','rubberBase':'black','rubberInk':'white'} },
  { 'id':'m194-hotel-classic-lueplayfairhotel','name':'Khách sạn · gạch bông lam','spec':{'material':'felt','layout':'classic','palette':'tileblue','font':'playfair','purpose':'hotel'} },
  { 'id':'m194-shop-home-wine-13-tardplayfairshop','name':'Shop · mù tạt','spec':{'material':'felt','layout':'home','palette':'mustard','font':'playfair','purpose':'shop'} },
  { 'id':'m194-office-cute-candy-oceanbaloooffice','name':'Văn phòng · biển sâu','spec':{'material':'rubber','layout':'cute','palette':'ocean','font':'baloo','purpose':'office'} },
  { 'id':'m194-spa-pattern-sage-ocean-12-ralmontserratspa','name':'Spa · san hô','spec':{'material':'coir','layout':'pattern','palette':'coral','font':'montserrat','purpose':'spa'} },
  { 'id':'m194-cute-mustard-4-noir-11-cutemossbaloospa','name':'Spa · xanh rêu','spec':{'material':'felt','layout':'cute','palette':'moss','font':'baloo','purpose':'spa'} },
  { 'id':'m194-hotel-cute-blush-11-eoceanbaloohotel','name':'Homestay · biển sâu','spec':{'material':'rubber','layout':'cute','palette':'ocean','font':'baloo','purpose':'hotel'} },
  { 'id':'m194-shop-retro-mustard-ronoirbungeeshop','name':'Cửa hàng · đen ánh vàng','spec':{'material':'felt','layout':'retro','palette':'noir','font':'bungee','purpose':'shop'} },
  { 'id':'m194-office-enso-noir-12-paperbrushoffice','name':'Văn phòng · giấy dó · mực son','spec':{'material':'coir','layout':'enso','palette':'inkpaper','font':'brush','purpose':'office'} },
  { 'id':'m194-office-notice-ocean-ayfairofficewine','name':'Văn phòng · kẹo hồng','spec':{'material':'coir','layout':'notice','palette':'candy','font':'playfair','purpose':'office','coirInk':'wine'} },
  { 'id':'m194-office-tile-sage-ssplayfairoffice','name':'Văn phòng · xanh rêu','spec':{'material':'coir','layout':'tile','palette':'moss','font':'playfair','purpose':'office'} },
  { 'id':'m194-shop-classic-coral-noir-5-ocea-ssmontserratshop','name':'Cửa hàng · xanh rêu','spec':{'material':'felt','layout':'classic','palette':'moss','font':'montserrat','purpose':'shop'} },
  { 'id':'m194-coir-pattern-ratshopbrownleaf','name':'Xơ dừa · san hô','spec':{'material':'coir','layout':'pattern','palette':'coral','font':'montserrat','purpose':'shop','coirInk':'brown','pattern':'leaf'} },
  { 'id':'m194-shop-logo-rdmontserratshop','name':'Cửa hàng · mù tạt','spec':{'material':'felt','layout':'logo','palette':'mustard','font':'montserrat','purpose':'shop'} },
  { 'id':'m194-st-cute-spa-eretro70baloospa','name':'Spa · retro 70s','spec':{'material':'felt','layout':'cute','palette':'retro70','font':'baloo','purpose':'spa'} },
  { 'id':'m194-hotel-stripe-noir-1-reyplayfairhotel','name':'Resort · xám cam','spec':{'material':'felt','layout':'stripe','palette':'grey','font':'playfair','purpose':'hotel'} },
  { 'id':'m194-shop-logo-almontserratshop','name':'Cửa hàng · xanh ngọc','spec':{'material':'felt','layout':'logo','palette':'teal','font':'montserrat','purpose':'shop'} },
];
export const defaultDmSpec = (): DmSpec => ({
  size: '60x90', wCm: 80, hCm: 50, material: 'felt', layout: 'classic', palette: 'noir', font: 'playfair', purpose: 'shop',
  rubberBase: 'black', rubberInk: 'grey', coirInk: 'black', pattern: 'dots',
});
export const applyTpl = (s: DmSpec, t: DmTemplate): DmSpec => ({ ...s, ...t.spec });

/** khổ thảm thật (mm) — luôn ngang (rộng ≥ sâu) */
export function dmDims(spec: DmSpec): { W: number; H: number; B: number; pW: number; pH: number } {
  let W: number, H: number;
  if (spec.size === 'custom') {
    W = Math.round(Math.min(2000, Math.max(300, (spec.wCm || 80) * 10)));
    H = Math.round(Math.min(1500, Math.max(300, (spec.hCm || 50) * 10)));
  } else { const s = DM_SIZES.find((x) => x.id === spec.size) || DM_SIZES[1]; W = s.wMm; H = s.hMm; }
  const B = dmMaterial(spec.material).border;
  return { W, H, B, pW: W - B * 2, pH: H - B * 2 };
}

// ---------- đo chữ ----------
interface M { w: number; asc: number; desc: number } // ở 100px
let mctx: CanvasRenderingContext2D | null = null;
const mcache = new Map<string, M>();
export function measure(text: string, family: string, weight: number): M {
  const key = `${weight}|${family}|${text}`;
  const hit = mcache.get(key); if (hit) return hit;
  let r: M = { w: text.length * 58, asc: 78, desc: 22 };
  if (typeof document !== 'undefined') {
    mctx ??= document.createElement('canvas').getContext('2d');
    if (mctx) {
      mctx.font = `${weight} 100px "${family}"`;
      const t = mctx.measureText(text || ' ');
      r = { w: t.width, asc: Math.max(70, t.actualBoundingBoxAscent || 72), desc: Math.max(4, t.actualBoundingBoxDescent || 18) };
    }
  }
  if (mcache.size > 4000) mcache.clear();
  mcache.set(key, r);
  return r;
}
const f1 = (n: number) => Math.round(n * 10) / 10;
/** chữ "đục" trên mảng mực ở bản 1 màu = không in mực (giấy/cao su nền lộ ra) */
export const NOINK = '#FFFFFF';

interface LineIn { text: string; family: string; weight: number; maxS: number; minS?: number; fill: string; role: string; ls?: number; wrap?: boolean; upper?: boolean }
interface LineOut { text: string; family: string; weight: number; s: number; fill: string; role: string; ls: number; asc: number; desc: number; w: number }
const lsW = (t: string, s: number, ls: number) => ls * s * Math.max(0, t.length - 1);
const FLOOR = 16; // chữ chính trên thảm không nhỏ hơn 16mm

/** chia n dòng cân bằng theo bề rộng (thử mọi điểm ngắt giữa các từ) */
function splitN(t: string, n: number, family: string, weight: number): string[] | null {
  const words = t.split(/\s+/).filter(Boolean);
  if (words.length < n) return null;
  const wOf = (a: number, b: number) => measure(words.slice(a, b).join(' '), family, weight).w;
  let best: number[] | null = null, bw = Infinity;
  const rec = (start: number, k: number, cuts: number[]) => {
    if (k === 1) { const cs = [...cuts, words.length]; let mx = 0, p = start === 0 ? 0 : 0; p = 0; for (const c of cs) { mx = Math.max(mx, wOf(p, c)); p = c; } if (mx < bw) { bw = mx; best = cs; } return; }
    for (let i = start + 1; i <= words.length - k + 1; i++) rec(i, k - 1, [...cuts, i]);
  };
  rec(0, n, []);
  if (!best) return null;
  const out: string[] = []; let p = 0;
  for (const c of best as number[]) { out.push(words.slice(p, c).join(' ')); p = c; }
  return out;
}
/** xếp chồng các dòng trong khung w×h: cỡ chữ lớn nhất ≤ maxS vừa bề ngang; tổng cao vượt h thì thu nhỏ đều */
function stack(lines: LineIn[], w: number, h: number, gapK = 0.3): { out: LineOut[]; total: number } {
  const expanded: LineIn[] = [];
  const fitW = (t: string, ln: LineIn) => w / (measure(t, ln.family, ln.weight).w / 100 + (ln.ls || 0) * Math.max(0, t.length - 1));
  for (const ln of lines) {
    const t = (ln.upper ? ln.text.toUpperCase() : ln.text).trim();
    if (!t) continue;
    const s1 = Math.min(ln.maxS, fitW(t, ln));
    // dòng chính: quá nhỏ thì bẻ 2–3 dòng cân bằng (dòng phụ có sàn riêng → rút gọn "…" ở dưới)
    const want = Math.min(ln.maxS * 0.62, FLOOR * 1.25);
    if (!ln.minS && (ln.wrap || s1 < FLOOR) && s1 < want) {
      let best: string[] = [t], bestS = s1;
      for (const n of [2, 3]) {
        const parts = splitN(t, n, ln.family, ln.weight);
        if (!parts) break;
        const sN = Math.min(ln.maxS * (n === 2 ? 0.8 : 0.66), ...parts.map((x) => fitW(x, ln)));
        if (sN > bestS * 1.15) { best = parts; bestS = sN; }
        if (bestS >= want) break;
      }
      if (best.length > 1) { best.forEach((x) => expanded.push({ ...ln, text: x, upper: false, maxS: bestS })); continue; }
    }
    expanded.push({ ...ln, text: t, upper: false, maxS: s1 });
  }
  const out: LineOut[] = expanded.map((ln) => {
    const m = measure(ln.text, ln.family, ln.weight);
    const ls = ln.ls || 0;
    return { text: ln.text, family: ln.family, weight: ln.weight, s: ln.maxS, fill: ln.fill, role: ln.role, ls, asc: m.asc / 100, desc: m.desc / 100, w: m.w / 100 };
  });
  const tot = (arr: LineOut[] = out) => arr.reduce((a, l, i) => a + l.s * (l.asc + l.desc) + (i ? gapK * Math.min(l.s, arr[i - 1].s) : 0), 0);
  const floorOf = (i: number) => expanded[i].minS ?? FLOOR;
  const capOf = (l: LineOut) => w / (l.w + l.ls * Math.max(0, l.text.length - 1)); // cỡ lớn nhất còn vừa bề ngang
  let total = tot();
  if (total > h && total > 0) { const k = h / total; out.forEach((l) => { l.s *= k; }); total = tot(); }
  // chữ phụ không nhỏ hơn sàn: nâng lại về sàn, quá rộng thì rút gọn "…"
  for (let i = 0; i < out.length; i++) {
    const l = out[i], mn = expanded[i].minS;
    if (!mn || l.s >= mn) continue;
    l.s = mn;
    if (l.w * mn + lsW(l.text, mn, l.ls) <= w) continue;
    const words = l.text.split(/\s+/);
    while (words.length > 1) {
      words.pop();
      const t2 = words.join(' ').replace(/[·,–-]$/, '').trim() + '…';
      const m2 = measure(t2, l.family, l.weight);
      if ((m2.w / 100) * mn + lsW(t2, mn, l.ls) <= w) { l.text = t2; l.w = m2.w / 100; l.asc = m2.asc / 100; l.desc = m2.desc / 100; break; }
    }
  }
  // vẫn cao quá: thu nhỏ dòng chính (không có sàn riêng) nhưng không dưới FLOOR; còn tràn thì bỏ bớt dòng phụ từ dưới lên
  total = tot();
  if (total > h) {
    const flex = out.map((_, i) => !expanded[i].minS);
    const fixedH = tot(out.map((l, i) => (flex[i] ? { ...l, s: 0 } : l)));
    const flexH = total - fixedH;
    if (flexH > 0) { const k = Math.max(0, (h - fixedH) / flexH); out.forEach((l, i) => { if (flex[i]) l.s = Math.min(capOf(l), Math.max(FLOOR, l.s * k)); }); }
    total = tot();
    for (let i = out.length - 1; i >= 0 && total > h; i--) {
      if (!expanded[i].minS) continue;
      out.splice(i, 1); expanded.splice(i, 1); total = tot();
    }
    if (total > h) { const k = h / total; out.forEach((l, i) => { l.s = Math.min(capOf(l), Math.max(floorOf(i) * 0.9, l.s * k)); }); total = tot(); }
  }
  return { out, total };
}

/** vẽ chồng dòng: căn giữa theo cx (hoặc trái tại x), đỉnh khối = y (hoặc căn giữa trong [y, y+h]) */
function Stack({ lines, x, y, w, h, align = 'middle', valign = 'middle', gapK = 0.3 }: {
  lines: LineIn[]; x: number; y: number; w: number; h: number; align?: 'start' | 'middle'; valign?: 'top' | 'middle'; gapK?: number;
}) {
  const { out, total } = stack(lines, w, h, gapK);
  let yy = valign === 'middle' ? y + (h - total) / 2 : y;
  const ax = align === 'middle' ? x + w / 2 : x;
  return (
    <>
      {out.map((l, i) => {
        if (i) yy += gapK * Math.min(l.s, out[i - 1].s);
        const base = yy + l.asc * l.s;
        yy = base + l.desc * l.s;
        return (
          <text key={i} x={f1(ax)} y={f1(base)} textAnchor={align} fontFamily={`'${l.family}'`} fontWeight={l.weight} fontSize={f1(l.s)}
            letterSpacing={l.ls ? f1(l.ls * l.s) : undefined} fill={l.fill} data-role={l.role}
            data-asc={f1(l.asc * l.s)} data-desc={f1(l.desc * l.s)}>{l.text}</text>
        );
      })}
    </>
  );
}

// ---------- hình vẽ code (ô 100×100) ----------
type IconKind = 'shoe' | 'leaf';
function Icon({ kind, x, y, s, c }: { kind: IconKind; x: number; y: number; s: number; c: string }) {
  const tr = `translate(${f1(x - s / 2)} ${f1(y - s / 2)}) scale(${f1(s / 100 * 1000) / 1000})`;
  let el: ReactNode = null;
  switch (kind) {
    // giày thể thao 1 màu: thân + đế tách bằng khe (không dùng màu phụ → in được 1 màu)
    case 'shoe': el = <g fill={c}><path d="M8 70 L10 40 Q11 34 17 36 L31 42 Q37 44 41 38 L47 29 Q51 24 56 28 L62 36 Q73 50 90 56 Q97 59 97 66 V70 Z" /><path d="M5 75 H98 V79 Q98 84 93 84 H10 Q5 84 5 79 Z" /></g>; break;
    // cành lá 1 màu: cuống + 5 lá
    case 'leaf': el = <g fill={c}><path d="M49 96 C47 70 50 40 52 6" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
      {[[50, 10, 0], [43, 30, -38], [58, 42, 38], [42, 58, -42], [57, 72, 40]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx="7" ry="15" transform={`rotate(${a} ${x} ${y})`} />)}</g>; break;
  }
  return <g transform={tr} data-role="icon">{el}</g>;
}

function initials(brand: string) {
  const skip = new Set(['CÔNG', 'TY', 'TNHH', 'CP', 'NHÀ', 'HÀNG', 'QUÁN', 'BẾP', 'CỬA', 'THE']);
  const w = (brand || '').toUpperCase().split(/\s+/).filter((x) => x && !skip.has(x));
  const src = w.length ? w : (brand || 'M').toUpperCase().split(/\s+/).filter(Boolean);
  return src.slice(0, 2).map((x) => x[0]).join('') || 'A';
}

// ---------- hoạ tiết nền ----------
function Pattern({ kind, w, h, c, id }: { kind: DmPattern; w: number; h: number; c: string; id: string }) {
  const t = Math.max(40, Math.min(w, h) / 7);
  let cell: ReactNode;
  if (kind === 'dots') cell = <circle cx={t / 2} cy={t / 2} r={t * 0.12} fill={c} />;
  else if (kind === 'diag') cell = <path d={`M0 ${t} L${t} 0 M${-t / 4} ${t / 4} L${t / 4} ${-t / 4} M${t * 0.75} ${t * 1.25} L${t * 1.25} ${t * 0.75}`} stroke={c} strokeWidth={t * 0.1} />;
  else if (kind === 'check') cell = <><rect width={t / 2} height={t / 2} fill={c} /><rect x={t / 2} y={t / 2} width={t / 2} height={t / 2} fill={c} /></>;
  else cell = <path d={`M${t / 2} ${t * 0.14} C${t * 0.78} ${t * 0.3} ${t * 0.78} ${t * 0.62} ${t / 2} ${t * 0.86} C${t * 0.22} ${t * 0.62} ${t * 0.22} ${t * 0.3} ${t / 2} ${t * 0.14} Z`} fill={c} transform={`rotate(25 ${t / 2} ${t / 2})`} />;
  return (
    <>
      <defs><pattern id={id} width={t} height={t} patternUnits="userSpaceOnUse">{cell}</pattern></defs>
      <rect width={w} height={h} fill={`url(#${id})`} data-role="pattern" />
    </>
  );
}

// ---------- màu theo chất liệu ----------
export interface DmCols { bg: string | null; ink: string; accent: string; soft: string; one: boolean; light: boolean }
function hexL(hex: string) { const s = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
export function dmInk(spec: DmSpec): string {
  if (spec.material === 'rubber') return (DM_RUBBER_INKS.find((x) => x.id === spec.rubberInk) || DM_RUBBER_INKS[0]).hex;
  return (DM_COIR_INKS.find((x) => x.id === spec.coirInk) || DM_COIR_INKS[0]).hex;
}
export function dmRubberBase(spec: DmSpec): string { return (DM_RUBBER_BASES.find((x) => x.id === spec.rubberBase) || DM_RUBBER_BASES[0]).hex; }
export type DmMode = 'preview' | 'print' | 'tex' | 'mask';
function colsOf(spec: DmSpec, mode: DmMode): DmCols {
  if (spec.material === 'felt') {
    const p = dmPalette(spec.palette);
    return { bg: p.bg, ink: p.ink, accent: p.accent, soft: p.soft, one: false, light: hexL(p.bg) > 0.6 };
  }
  if (mode === 'mask') return { bg: '#000000', ink: '#FFFFFF', accent: '#FFFFFF', soft: '#FFFFFF', one: true, light: false };
  const ink = spec.material === 'rubber' && mode === 'print' ? '#000000' : dmInk(spec); // khuôn đúc: đen = phần nổi
  // print: không in nền (khuôn/ mực 1 màu); tex xơ dừa: nền trắng để nhân (multiply) lên vân xơ dừa trong 3D
  const bg = mode === 'print' ? null
    : mode === 'tex' ? (spec.material === 'rubber' ? dmRubberBase(spec) : '#FFFFFF')
    : spec.material === 'rubber' ? dmRubberBase(spec) : DM_COIR_BG;
  return { bg, ink, accent: ink, soft: ink, one: true, light: spec.material === 'coir' };
}

// ---------- vẽ nội dung vùng in (toạ độ vùng in: 0..pW × 0..pH) ----------
function Content({ spec, data, logo, logoMask, mode, pW, pH }: {
  spec: DmSpec; data: DmData; logo?: string; logoMask?: { href: string; w: number; h: number } | null; mode: DmMode; pW: number; pH: number;
}) {
  const uid = useId().replace(/:/g, '');
  const c = colsOf(spec, mode);
  const f = dmFont(spec.font);
  const pad = Math.min(pW, pH) * 0.075;
  const iW = pW - pad * 2, iH = pH - pad * 2;
  const minS = Math.max(14, Math.min(pW, pH) * 0.035); // chữ phụ ≥ 14mm (nhìn từ trên xuống vẫn đọc được)
  const big = Math.min(pH * 0.3, 260);
  const D = data;
  const emblem = (cx: number, cy: number, s: number) => {
    const r = s / 2;
    if (logo || logoMask) {
      if (c.one && logoMask) {
        const k = Math.min(s / logoMask.w, s / logoMask.h);
        const w = logoMask.w * k, h = logoMask.h * k;
        return (
          <g data-role="logo">
            <defs><mask id={`lm${uid}`} maskUnits="userSpaceOnUse" x={cx - w / 2} y={cy - h / 2} width={w} height={h}><image href={logoMask.href} x={cx - w / 2} y={cy - h / 2} width={w} height={h} preserveAspectRatio="xMidYMid meet" /></mask></defs>
            <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} fill={c.accent} mask={`url(#lm${uid})`} />
          </g>
        );
      }
      if (!c.one && logo) return <image data-role="logo" href={logo} x={cx - r} y={cy - r} width={s} height={s} preserveAspectRatio="xMidYMid meet" />;
    }
    const ini = initials(D.brand);
    const m = measure(ini, f.family, f.weight);
    const ts = Math.min(s * 0.42, (s * 0.62) / (m.w / 100));
    return (
      <g data-role="emblem">
        <circle cx={cx} cy={cy} r={r - s * 0.04} fill="none" stroke={c.accent} strokeWidth={s * 0.06} />
        <circle cx={cx} cy={cy} r={r - s * 0.13} fill="none" stroke={c.accent} strokeWidth={s * 0.018} />
        <text x={f1(cx)} y={f1(cy + (m.asc - m.desc) / 200 * ts)} textAnchor="middle" fontFamily={`'${f.family}'`} fontWeight={f.weight} fontSize={f1(ts)} fill={c.accent}
          data-role="initials" data-asc={f1(m.asc / 100 * ts)} data-desc={f1(m.desc / 100 * ts)}>{ini}</text>
      </g>
    );
  };
  const small = (k: string, fill = c.ink, mx = minS * 1.5): LineIn => ({ text: D[k] || '', family: BODY, weight: 600, maxS: mx, minS, fill, role: k });
  const info = [D.hours, D.wifi].filter(Boolean).join('   ·   ');
  let body: ReactNode;

  if (spec.layout === 'classic') {
    const fr = pad * 0.45;
    body = (
      <>
        <rect x={fr} y={fr} width={pW - fr * 2} height={pH - fr * 2} rx={pad * 0.35} fill="none" stroke={c.accent} strokeWidth={Math.max(6, pad * 0.12)} data-role="frame" />
        <rect x={fr * 1.7} y={fr * 1.7} width={pW - fr * 3.4} height={pH - fr * 3.4} rx={pad * 0.25} fill="none" stroke={c.accent} strokeWidth={Math.max(3, pad * 0.04)} />
        <Stack x={pad * 1.25} y={pad * 1.2} w={pW - pad * 2.5} h={pH - pad * 2.4} lines={[
          { text: D.welcome || '', family: f.family, weight: f.weight, maxS: big, fill: c.accent, role: 'welcome', ls: 0.06, wrap: true },
          { text: D.brand || '', family: f.family, weight: f.weight, maxS: big * 0.42, fill: c.ink, role: 'brand', ls: 0.04, wrap: true },
          small('tagline'),
          { text: info || D.note || '', family: BODY, weight: 600, maxS: minS * 1.35, minS, fill: c.ink, role: 'info' },
        ]} gapK={0.55} />
      </>
    );
  } else if (spec.layout === 'logo') {
    const es = Math.min(iH * 0.82, iW * 0.36);
    const tx = pad + es + pad * 0.8;
    body = (
      <>
        {emblem(pad + es / 2, pH / 2, es)}
        <line x1={tx - pad * 0.4} y1={pH / 2 - es * 0.42} x2={tx - pad * 0.4} y2={pH / 2 + es * 0.42} stroke={c.accent} strokeWidth={Math.max(4, pad * 0.06)} />
        <Stack x={tx} y={pad} w={pW - tx - pad} h={iH} align="start" lines={[
          { text: D.welcome || '', family: BODY, weight: 800, maxS: big * 0.36, fill: c.accent, role: 'welcome', ls: 0.12, upper: true },
          { text: D.brand || '', family: f.family, weight: f.weight, maxS: big * 0.6, fill: c.ink, role: 'brand', wrap: true },
          small('tagline'),
          { text: D.hours || '', family: BODY, weight: 600, maxS: minS * 1.3, minS, fill: c.ink, role: 'hours' },
        ]} gapK={0.5} />
      </>
    );
  } else if (spec.layout === 'stripe') {
    const bh = pH * 0.22;
    const onBand = c.one ? (c.bg ?? NOINK) : (hexL(c.accent) > 0.6 ? '#1E1E1E' : '#FFFFFF');
    body = (
      <>
        <rect x={0} y={0} width={pW} height={bh} fill={c.accent} data-role="band" />
        <rect x={0} y={pH - bh * 0.62} width={pW} height={bh * 0.62} fill={c.accent} data-role="band" />
        <Stack x={pad} y={bh * 0.14} w={iW} h={bh * 0.72} lines={[{ text: D.welcome || '', family: f.family, weight: f.weight, maxS: bh * 0.7, fill: onBand, role: 'welcome', ls: 0.08, upper: true }]} />
        <Stack x={pad} y={pH - bh * 0.62 + bh * 0.12} w={iW} h={bh * 0.38} lines={[{ text: info || D.note || '', family: BODY, weight: 600, maxS: minS * 1.4, minS, fill: onBand, role: 'info' }]} />
        <Stack x={pad} y={bh + pad * 0.5} w={iW} h={pH - bh * 1.62 - pad} lines={[
          { text: D.brand || '', family: f.family, weight: f.weight, maxS: big * 0.62, fill: c.ink, role: 'brand', wrap: true },
          small('tagline'),
        ]} gapK={0.5} />
      </>
    );
  } else if (spec.layout === 'pattern') {
    const lw = Math.min(iW * 0.78, pW - pad * 2), lh = Math.min(iH * 0.66, pH - pad * 2);
    const lx = (pW - lw) / 2, ly = (pH - lh) / 2;
    const gap = Math.max(10, lh * 0.05);
    body = (
      <>
        <defs><mask id={`ko${uid}`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={pW + 40} height={pH + 40}>
          <rect x={-20} y={-20} width={pW + 40} height={pH + 40} fill="#FFFFFF" />
          <rect x={lx - gap} y={ly - gap} width={lw + gap * 2} height={lh + gap * 2} rx={lh * 0.16} fill="#000000" />
        </mask></defs>
        <g mask={`url(#ko${uid})`}><Pattern kind={spec.pattern} w={pW} h={pH} c={c.one ? c.ink : c.soft} id={`pt${uid}`} /></g>
        <rect x={lx} y={ly} width={lw} height={lh} rx={lh * 0.14} fill={c.one ? 'none' : c.bg!} stroke={c.accent} strokeWidth={Math.max(6, lh * 0.03)} data-role="label" />
        <Stack x={lx + lh * 0.14} y={ly + lh * 0.1} w={lw - lh * 0.28} h={lh * 0.8} lines={[
          { text: D.welcome || '', family: BODY, weight: 800, maxS: lh * 0.16, fill: c.accent, role: 'welcome', ls: 0.14, upper: true },
          { text: D.brand || '', family: f.family, weight: f.weight, maxS: lh * 0.34, fill: c.ink, role: 'brand', wrap: true },
          { text: D.hours || D.tagline || '', family: BODY, weight: 600, maxS: Math.max(minS, lh * 0.09), minS, fill: c.ink, role: 'hours' },
        ]} gapK={0.48} />
      </>
    );
  } else if (spec.layout === 'home') {
    const ic = Math.min(iH * 0.32, iW * 0.14);
    body = (
      <>
        <Icon kind="leaf" x={pad + ic * 0.5} y={pH / 2} s={ic} c={c.accent} />
        <Icon kind="leaf" x={pW - pad - ic * 0.5} y={pH / 2} s={ic} c={c.accent} />
        <Stack x={pad + ic * 1.15} y={pad * 0.9} w={pW - pad * 2 - ic * 2.3} h={pH - pad * 1.8} lines={[
          { text: D.welcome || '', family: BODY, weight: 800, maxS: big * 0.2, fill: c.accent, role: 'welcome', ls: 0.16, upper: true },
          { text: D.brand || '', family: SCRIPT, weight: 400, maxS: big * 1.0, fill: c.ink, role: 'brand', wrap: (D.brand || '').length > 20 },
          { text: D.tagline || '', family: BODY, weight: 600, maxS: minS * 1.4, minS, fill: c.ink, role: 'tagline', ls: 0.1 },
          { text: D.note || '', family: BODY, weight: 600, maxS: minS * 1.25, minS, fill: c.accent, role: 'note' },
        ]} gapK={0.42} />
      </>
    );
  } else if (spec.layout === 'enso' || spec.layout === 'tile' || spec.layout === 'retro' || spec.layout === 'cute') {
    const L = spec.layout;
    const c2 = c.one ? c.accent : '#F2B33D', c3 = c.one ? c.ink : '#2E8C83';
    const deco: ReactNode[] = [];
    let box = { x: pad, y: pad, w: iW, h: iH };
    const lines: LineIn[] = [
      { text: D.welcome || '', family: BODY, weight: 800, maxS: big * 0.26, fill: c.accent, role: 'welcome', ls: 0.14, upper: true },
      { text: D.brand || '', family: f.family, weight: f.weight, maxS: big * 0.62, fill: c.ink, role: 'brand', wrap: true },
      small('tagline'),
      { text: info || D.note || '', family: BODY, weight: 600, maxS: minS * 1.3, minS, fill: c.ink, role: 'info' },
    ];
    let align: 'start' | undefined;
    if (L === 'enso') {
      const D2 = Math.min(iH * 0.86, iW * 0.36), R = D2 * 0.44, cx = pad + D2 / 2, cy = pH / 2, a0 = -1.2, a1 = a0 + Math.PI * 1.74;
      const Pt = (a: number) => `${f1(cx + R * Math.cos(a))} ${f1(cy + R * Math.sin(a))}`;
      deco.push(<path key="en" d={`M${Pt(a0)}A${f1(R)} ${f1(R)} 0 1 1 ${Pt(a1)}`} fill="none" stroke={c.ink} strokeWidth={f1(R * 0.13)} strokeLinecap="round" data-role="deco" />);
      deco.push(<g key="em">{emblem(cx, cy, R * 1.05)}</g>);
      deco.push(<rect key="seal" x={f1(cx + R * 0.6)} y={f1(cy + R * 0.55)} width={f1(R * 0.3)} height={f1(R * 0.3)} rx={f1(R * 0.04)} fill={c.accent} data-role="deco" />);
      const tx = pad + D2 + pad * 0.6;
      box = { x: tx, y: pad, w: pW - tx - pad, h: iH }; align = 'start';
      lines[0] = { ...lines[0], fill: c.accent };
    } else if (L === 'tile') {
      const t = Math.min(pH * 0.13, pW / 9), n = Math.ceil(pW / t);
      for (const yy of [0, pH - t]) for (let i = 0; i < n; i++) {
        const x = i * t, mx = x + t / 2, my = yy + t / 2, r = t * 0.38;
        deco.push(<g key={`t${yy}-${i}`} data-role="deco"><path fillRule="evenodd" d={`M${f1(x)} ${f1(yy)}h${f1(t + 0.5)}v${f1(t)}h${f1(-(t + 0.5))}Z M${f1(mx)} ${f1(my - r)}L${f1(mx + r)} ${f1(my)}L${f1(mx)} ${f1(my + r)}L${f1(mx - r)} ${f1(my)}Z`} fill={c.ink} /><circle cx={f1(mx)} cy={f1(my)} r={f1(t * 0.12)} fill={c.accent} /></g>);
      }
      box = { x: pad, y: t + pad * 0.5, w: iW, h: pH - t * 2 - pad };
    } else if (L === 'retro') {
      const sh = pH * 0.045;
      [c.accent, c2, c3].forEach((col, i) => deco.push(<rect key={`r${i}`} x={0} y={f1(pH - pad * 0.6 - (3 - i) * sh * 1.35)} width={pW} height={f1(sh)} fill={col} data-role="deco" />));
      const R = Math.min(pH * 0.3, pW * 0.14), sx = pW - pad - R, base = pH - pad * 0.6 - 3 * sh * 1.35 - sh * 0.3;
      [c.accent, c2, c3].forEach((col, i) => { const r = R * (1 - i * 0.3); deco.push(<path key={`a${i}`} d={`M${f1(sx - r)} ${f1(base)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(sx + r)} ${f1(base)}Z`} fill={col} data-role="deco" />); });
      box = { x: pad, y: pad, w: iW - R * 2 - pad * 0.5, h: base - pad * 1.3 }; align = 'start';
    } else {
      const g = Math.min(pW, pH) * 0.11;
      for (let yy = g / 2, j = 0; yy < pH; yy += g, j++) for (let x = j % 2 ? g : g / 2; x < pW; x += g) deco.push(<circle key={`d${j}-${Math.round(x)}`} cx={f1(x)} cy={f1(yy)} r={f1(g * 0.1)} fill={c.one ? c.ink : c.soft} data-role="deco" />);
      const sr = pH * 0.06, n = Math.ceil(pW / (2 * sr)), yb = pH - sr * 1.4;
      let d2 = `M0 ${f1(pH + 10)}L0 ${f1(yb)}`;
      for (let i = 0; i < n; i++) d2 += `A${f1(sr)} ${f1(sr)} 0 0 1 ${f1((i + 1) * 2 * sr)} ${f1(yb)}`;
      d2 += `L${f1(pW + 10)} ${f1(pH + 10)}Z`;
      deco.push(<path key="sc" d={d2} fill={c.accent} data-role="deco" />);
      box = { x: pad, y: pad, w: iW, h: yb - sr - pad * 1.2 };
    }
    body = (
      <>
        {deco}
        <Stack x={box.x} y={box.y} w={box.w} h={box.h} align={align} lines={lines} gapK={0.48} />
      </>
    );
  } else { // notice
    const ic = Math.min(iH * 0.62, iW * 0.26);
    const tx = pad + ic + pad * 0.7;
    body = (
      <>
        <circle cx={pad + ic / 2} cy={pH * 0.46} r={ic / 2} fill={c.one ? 'none' : c.soft} stroke={c.accent} strokeWidth={Math.max(5, ic * 0.04)} />
        <Icon kind="shoe" x={pad + ic / 2} y={pH * 0.46} s={ic * 0.62} c={c.accent} />
        <Stack x={tx} y={pad} w={pW - tx - pad} h={iH * 0.8} align="start" lines={[
          { text: D.welcome || '', family: f.family, weight: f.weight, maxS: big * 0.42, fill: c.accent, role: 'welcome', wrap: true, upper: true },
          { text: D.brand || '', family: f.family, weight: f.weight, maxS: big * 0.3, fill: c.ink, role: 'brand', ls: 0.05, wrap: true },
          small('tagline'),
        ]} gapK={0.48} />
        <Stack x={pad} y={pH - pad - iH * 0.16} w={iW} h={iH * 0.16} lines={[{ text: info || D.note || '', family: BODY, weight: 600, maxS: minS * 1.3, minS, fill: c.ink, role: 'info' }]} />
      </>
    );
  }
  return (
    <>
      {c.bg ? <rect x={-DM_BLEED_MM} y={-DM_BLEED_MM} width={pW + DM_BLEED_MM * 2} height={pH + DM_BLEED_MM * 2} fill={c.bg} data-role="bg" /> : null}
      {body}
    </>
  );
}

export interface DmSvgProps {
  spec: DmSpec; data: DmData; logo?: string; logoMask?: { href: string; w: number; h: number } | null;
  mode?: DmMode; bleed?: boolean; style?: CSSProperties;
}
/** preview: cả tấm thảm (viền + vùng in, giả chất liệu). print/tex/mask: CHỈ vùng in (print có lề lấn viền). */
export function DoormatSvg({ spec, data, logo, logoMask, mode = 'preview', bleed = false, style }: DmSvgProps) {
  const uid = useId().replace(/:/g, '');
  const { W, H, B, pW, pH } = dmDims(spec);
  if (mode !== 'preview') {
    const b = mode === 'print' && bleed ? DM_BLEED_MM : 0;
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${-b} ${-b} ${pW + b * 2} ${pH + b * 2}`} width={`${pW + b * 2}mm`} height={`${pH + b * 2}mm`} style={style} data-mat-mode={mode} data-pw={pW} data-ph={pH}>
        <clipPath id={`cl${uid}`}><rect x={-b} y={-b} width={pW + b * 2} height={pH + b * 2} /></clipPath>
        <g id="In" clipPath={`url(#cl${uid})`}><Content spec={spec} data={data} logo={logo} logoMask={logoMask} mode={mode} pW={pW} pH={pH} /></g>
      </svg>
    );
  }
  const r = Math.min(30, B * 1.2);
  const border = spec.material === 'rubber' ? dmRubberBase(spec) : spec.material === 'coir' ? '#2A2622' : '#1F1F21';
  const coir = spec.material === 'coir';
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} style={style} data-mat-mode="preview" data-pw={pW} data-ph={pH} data-b={B}>
      <defs>
        <filter id={`fz${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={coir ? 0.09 : 0.6} numOctaves={coir ? 3 : 2} seed={4} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.22 0" />
        </filter>
        <clipPath id={`pc${uid}`}><rect x={B} y={B} width={pW} height={pH} rx={Math.max(4, r - B)} /></clipPath>
      </defs>
      <rect x={0} y={0} width={W} height={H} rx={r} fill={border} data-role="border" />
      {spec.material === 'rubber' && <rect x={B * 0.35} y={B * 0.35} width={W - B * 0.7} height={H - B * 0.7} rx={r * 0.8} fill="none" stroke="#FFFFFF14" strokeWidth={3} />}
      <g clipPath={`url(#pc${uid})`}>
        <g transform={`translate(${B} ${B})`} data-role="print-area">
          <Content spec={spec} data={data} logo={logo} logoMask={logoMask} mode="preview" pW={pW} pH={pH} />
        </g>
        <rect x={B} y={B} width={pW} height={pH} filter={`url(#fz${uid})`} data-role="texture" pointerEvents="none" />
      </g>
    </svg>
  );
}
