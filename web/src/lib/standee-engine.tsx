'use client';
// Standee (poster dọc khổ lớn): 1 engine SVG = BỐ CỤC × BẢNG MÀU × FONT → nhiều mẫu, render code 100%.
// Đơn vị: 2px = 1mm (60×160cm → 1200×3200). Xuất PDF in đúng khổ + bleed 10mm (khổ lớn nhìn xa, dpi thấp).

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

const U = 2; // px / mm

export interface STSize { id: string; name: string; wMm: number; hMm: number; dpi: number }
export const ST_SIZES: STSize[] = [
  { id: '60x160', name: '60 × 160 cm (cuốn)', wMm: 600, hMm: 1600, dpi: 100 },
  { id: '80x180', name: '80 × 180 cm', wMm: 800, hMm: 1800, dpi: 100 },
  { id: '60x160x', name: '60 × 160 cm (chữ X)', wMm: 600, hMm: 1600, dpi: 100 },
];
export const stSize = (id: string) => ST_SIZES.find((s) => s.id === id) || ST_SIZES[0];
export const ST_BLEED_MM = 10;

export interface STFont { id: string; name: string; family: string; weight: number; serif?: boolean }
export const ST_FONTS: STFont[] = [
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weight: 900 },
  { id: 'archivo', name: 'Archivo', family: 'Archivo', weight: 800 },
  { id: 'bvp', name: 'Be Vietnam', family: 'Be Vietnam Pro', weight: 800 },
  { id: 'playfair', name: 'Playfair', family: 'Playfair Display', weight: 800, serif: true },
  { id: 'brush', name: 'Bút lông', family: 'Mansalva', weight: 400 },
  { id: 'baloo', name: 'Baloo', family: 'Baloo 2', weight: 800 },
  { id: 'bungee', name: 'Bungee', family: 'Bungee', weight: 400 },
];
export const stFont = (id: string) => ST_FONTS.find((f) => f.id === id) || ST_FONTS[0];
const BODY = 'Be Vietnam Pro';

export const ST_FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Montserrat:wght@700;900&family=Archivo:wght@600;800&family=Playfair+Display:wght@700;800&family=Baloo+2:wght@800&family=Bungee&family=Mansalva&display=swap');`;

export function useSTFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-st-fonts') as HTMLLinkElement | null;
    const sheet = new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) {
        link = document.createElement('link'); link.id = 'mivy-st-fonts'; link.rel = 'stylesheet';
        link.href = ST_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link);
      }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    const probe = [...ST_FONTS.map((f) => `${f.weight} 60px "${f.family}"`), `600 40px "${BODY}"`];
    sheet.then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ăâêôơưđ Aa 0123')))).catch(() => null).then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

export interface STPalette { id: string; name: string; paper: string; ink: string; sub: string; accent: string; accent2: string; onAccent: string }
export const ST_PALETTES: STPalette[] = [
  { id: 'navy', name: 'Navy', paper: '#F6F8FC', ink: '#16233B', sub: '#4E5E7A', accent: '#1F3A68', accent2: '#C8A24A', onAccent: '#FFFFFF' },
  { id: 'indigo', name: 'Indigo', paper: '#F5F5FF', ink: '#1E1B38', sub: '#5A5781', accent: '#4F46E5', accent2: '#F59E0B', onAccent: '#FFFFFF' },
  { id: 'red', name: 'Đỏ sale', paper: '#FFF7F3', ink: '#3A1512', sub: '#7A4B40', accent: '#D7263D', accent2: '#FFC43D', onAccent: '#FFFFFF' },
  { id: 'teal', name: 'Xanh ngọc', paper: '#F1FAF8', ink: '#0C2F2B', sub: '#49706A', accent: '#0F766E', accent2: '#F2A541', onAccent: '#FFFFFF' },
  { id: 'forest', name: 'Rừng', paper: '#F3FAF4', ink: '#13261C', sub: '#4C6B57', accent: '#1F4D3A', accent2: '#E4A32B', onAccent: '#FFFFFF' },
  { id: 'clay', name: 'Đất nung', paper: '#FFF8F4', ink: '#2E1A12', sub: '#7A584A', accent: '#B4553A', accent2: '#2E7D6B', onAccent: '#FFFFFF' },
  { id: 'purple', name: 'Tím', paper: '#FAF5FF', ink: '#2A1446', sub: '#6A5684', accent: '#7C3AED', accent2: '#FBBF24', onAccent: '#FFFFFF' },
  { id: 'dark', name: 'Đen vàng', paper: '#15181E', ink: '#F4F2EC', sub: '#AEB2BC', accent: '#C8A24A', accent2: '#C8A24A', onAccent: '#15181D' },
  { id: 'mint', name: 'Bạc hà', paper: '#F1FAF6', ink: '#123D33', sub: '#4A7468', accent: '#17876B', accent2: '#FFC857', onAccent: '#FFFFFF' },
  { id: 'coral', name: 'San hô', paper: '#FFF4EF', ink: '#4A1A10', sub: '#8A5A4C', accent: '#E8553A', accent2: '#2E6F8E', onAccent: '#FFFFFF' },
  { id: 'mustard', name: 'Mù tạt', paper: '#FFF8E6', ink: '#3A2A08', sub: '#6E5A30', accent: '#C98F0E', accent2: '#7A2E16', onAccent: '#FFFFFF' },
  { id: 'lavender', name: 'Oải hương', paper: '#F7F4FD', ink: '#2B2050', sub: '#6E6590', accent: '#7B62B8', accent2: '#F2B8CD', onAccent: '#FFFFFF' },
];
export const stPalette = (id: string) => ST_PALETTES.find((p) => p.id === id) || ST_PALETTES[0];

export interface STLayout { id: string; name: string }
export const ST_LAYOUTS: STLayout[] = [
  { id: 'promo', name: 'Khuyến mãi' },
  { id: 'grand', name: 'Khai trương' },
  { id: 'service', name: 'Dịch vụ' },
  { id: 'event', name: 'Sự kiện' },
  { id: 'badge', name: 'Huy hiệu nổ sao' },
  { id: 'frame', name: 'Khung viền thanh lịch' },
  { id: 'diagonal', name: 'Mảng chéo' },
  { id: 'thuphap', name: 'Thư pháp' },
  { id: 'tile', name: 'Gạch bông' },
  { id: 'retro', name: 'Retro 70s' },
  { id: 'cute', name: 'Dễ thương' },
];
export const ST_STYLES = [
  { id: 'modern', name: 'Hiện đại', layouts: ['promo', 'grand', 'service', 'event', 'badge', 'frame', 'diagonal'] },
  { id: 'thuphap', name: 'Thư pháp', layouts: ['thuphap'] },
  { id: 'tile', name: 'Đông Dương', layouts: ['tile'] },
  { id: 'retro', name: 'Retro', layouts: ['retro'] },
  { id: 'cute', name: 'Dễ thương', layouts: ['cute'] },
];

export interface STSpec { layout: string; palette: string; font: string; size: string }
export interface STTemplate { id: string; name: string; spec: Omit<STSpec, 'size'> }
const PICKS: Record<string, string[]> = {
  promo: ['red', 'indigo', 'navy', 'purple', 'clay', 'teal', 'coral', 'mustard', 'forest', 'lavender', 'dark', 'mint'],
  grand: ['red', 'navy', 'clay', 'dark', 'purple', 'forest', 'mint', 'coral', 'indigo', 'teal', 'mustard', 'lavender'],
  service: ['navy', 'teal', 'forest', 'indigo', 'clay', 'purple', 'lavender', 'mint', 'dark', 'coral', 'red', 'mustard'],
  event: ['dark', 'navy', 'purple', 'teal', 'red', 'indigo', 'lavender', 'mustard', 'mint', 'forest', 'clay', 'coral'],
  badge: ['red', 'purple', 'clay', 'navy', 'coral', 'mint', 'teal', 'dark', 'forest', 'mustard', 'indigo', 'lavender'],
  frame: ['dark', 'forest', 'navy', 'clay', 'lavender', 'mint', 'coral', 'indigo', 'purple', 'mustard', 'red', 'teal'],
  diagonal: ['indigo', 'teal', 'red', 'navy', 'mustard', 'coral', 'purple', 'clay', 'forest', 'dark', 'mint', 'lavender'],
  thuphap: ['red', 'clay', 'navy', 'mint', 'coral', 'forest', 'purple', 'indigo', 'dark', 'lavender', 'teal', 'mustard'],
  tile: ['navy', 'red', 'teal', 'mustard', 'purple', 'clay', 'dark', 'indigo', 'mint', 'forest', 'coral', 'lavender'],
  retro: ['red', 'teal', 'purple', 'coral', 'forest', 'clay', 'mustard', 'mint', 'indigo', 'dark', 'navy', 'lavender'],
  cute: ['purple', 'teal', 'red', 'lavender', 'dark', 'indigo', 'mint', 'clay', 'forest', 'navy', 'coral', 'mustard'],
};
const FONT_OF: Record<string, string> = { promo: 'montserrat', grand: 'montserrat', service: 'bvp', event: 'playfair', badge: 'montserrat', frame: 'playfair', diagonal: 'montserrat', thuphap: 'brush', tile: 'playfair', retro: 'bungee', cute: 'baloo' };
export const ST_TEMPLATES: STTemplate[] = ST_LAYOUTS.flatMap((l) =>
  (PICKS[l.id] || []).map((palette) => ({ id: `${l.id}-${palette}`, name: `${l.name} · ${stPalette(palette).name}`, spec: { layout: l.id, palette, font: FONT_OF[l.id] || 'bvp' } })),
).concat([
  { id: 'grand-dark-playfair', name: 'Khai trương · Đen vàng · chữ Playfair', spec: { layout: 'grand', palette: 'dark', font: 'playfair' } },
  { id: 'grand-dark-bvp', name: 'Khai trương · Đen vàng · chữ Be Vietnam', spec: { layout: 'grand', palette: 'dark', font: 'bvp' } },
  { id: 'service-purple-montserrat', name: 'Dịch vụ · Tím · chữ Montserrat', spec: { layout: 'service', palette: 'purple', font: 'montserrat' } },
  { id: 'service-navy-playfair', name: 'Dịch vụ · Navy · chữ Playfair', spec: { layout: 'service', palette: 'navy', font: 'playfair' } },
  { id: 'grand-navy-bvp', name: 'Khai trương · Navy · chữ Be Vietnam', spec: { layout: 'grand', palette: 'navy', font: 'bvp' } },
  { id: 'badge-lavender-baloo', name: 'Huy hiệu nổ sao · Oải hương · chữ Baloo', spec: { layout: 'badge', palette: 'lavender', font: 'baloo' } },
  { id: 'grand-teal-playfair', name: 'Khai trương · Xanh ngọc · chữ Playfair', spec: { layout: 'grand', palette: 'teal', font: 'playfair' } },
  { id: 'service-dark-archivo', name: 'Dịch vụ · Đen vàng · chữ Archivo', spec: { layout: 'service', palette: 'dark', font: 'archivo' } },
  { id: 'badge-teal-bvp', name: 'Huy hiệu nổ sao · Xanh ngọc · chữ Be Vietnam', spec: { layout: 'badge', palette: 'teal', font: 'bvp' } },
  { id: 'grand-mint-archivo', name: 'Khai trương · Bạc hà · chữ Archivo', spec: { layout: 'grand', palette: 'mint', font: 'archivo' } },
  { id: 'service-dark-montserrat', name: 'Dịch vụ · Đen vàng · chữ Montserrat', spec: { layout: 'service', palette: 'dark', font: 'montserrat' } },
  { id: 'diagonal-purple-baloo', name: 'Mảng chéo · Tím · chữ Baloo', spec: { layout: 'diagonal', palette: 'purple', font: 'baloo' } },
  { id: 'event-teal-bvp', name: 'Sự kiện · Xanh ngọc · chữ Be Vietnam', spec: { layout: 'event', palette: 'teal', font: 'bvp' } },
  { id: 'grand-clay-playfair', name: 'Khai trương · Đất nung · chữ Playfair', spec: { layout: 'grand', palette: 'clay', font: 'playfair' } },
  { id: 'frame-teal-montserrat', name: 'Khung viền thanh lịch · Xanh ngọc · chữ Montserrat', spec: { layout: 'frame', palette: 'teal', font: 'montserrat' } },
  { id: 'grand-mustard-baloo', name: 'Khai trương · Mù tạt · chữ Baloo', spec: { layout: 'grand', palette: 'mustard', font: 'baloo' } },
  { id: 'diagonal-clay-playfair', name: 'Mảng chéo · Đất nung · chữ Playfair', spec: { layout: 'diagonal', palette: 'clay', font: 'playfair' } },
  { id: 'promo-mustard-archivo', name: 'Khuyến mãi · Mù tạt · chữ Archivo', spec: { layout: 'promo', palette: 'mustard', font: 'archivo' } },
  { id: 'promo-teal-bvp', name: 'Khuyến mãi · Xanh ngọc · chữ Be Vietnam', spec: { layout: 'promo', palette: 'teal', font: 'bvp' } },
  { id: 'grand-navy-baloo', name: 'Khai trương · Navy · chữ Baloo', spec: { layout: 'grand', palette: 'navy', font: 'baloo' } },
  { id: 'promo-lavender-bvp', name: 'Khuyến mãi · Oải hương · chữ Be Vietnam', spec: { layout: 'promo', palette: 'lavender', font: 'bvp' } },
  { id: 'service-mint-montserrat', name: 'Dịch vụ · Bạc hà · chữ Montserrat', spec: { layout: 'service', palette: 'mint', font: 'montserrat' } },
  { id: 'diagonal-indigo-baloo', name: 'Mảng chéo · Indigo · chữ Baloo', spec: { layout: 'diagonal', palette: 'indigo', font: 'baloo' } },
  { id: 'badge-coral-playfair', name: 'Huy hiệu nổ sao · San hô · chữ Playfair', spec: { layout: 'badge', palette: 'coral', font: 'playfair' } },
  { id: 'promo-indigo-bvp', name: 'Khuyến mãi · Indigo · chữ Be Vietnam', spec: { layout: 'promo', palette: 'indigo', font: 'bvp' } },
  { id: 'event-clay-montserrat', name: 'Sự kiện · Đất nung · chữ Montserrat', spec: { layout: 'event', palette: 'clay', font: 'montserrat' } },
  { id: 'promo-lavender-archivo', name: 'Khuyến mãi · Oải hương · chữ Archivo', spec: { layout: 'promo', palette: 'lavender', font: 'archivo' } },
  { id: 'diagonal-lavender-baloo', name: 'Mảng chéo · Oải hương · chữ Baloo', spec: { layout: 'diagonal', palette: 'lavender', font: 'baloo' } },
  { id: 'promo-red-archivo', name: 'Khuyến mãi · Đỏ sale · chữ Archivo', spec: { layout: 'promo', palette: 'red', font: 'archivo' } },
  { id: 'promo-mint-archivo', name: 'Khuyến mãi · Bạc hà · chữ Archivo', spec: { layout: 'promo', palette: 'mint', font: 'archivo' } },
  { id: 'badge-clay-bvp', name: 'Huy hiệu nổ sao · Đất nung · chữ Be Vietnam', spec: { layout: 'badge', palette: 'clay', font: 'bvp' } },
  { id: 'badge-coral-baloo', name: 'Huy hiệu nổ sao · San hô · chữ Baloo', spec: { layout: 'badge', palette: 'coral', font: 'baloo' } },
  { id: 'grand-red-baloo', name: 'Khai trương · Đỏ sale · chữ Baloo', spec: { layout: 'grand', palette: 'red', font: 'baloo' } },
  { id: 'diagonal-mustard-baloo', name: 'Mảng chéo · Mù tạt · chữ Baloo', spec: { layout: 'diagonal', palette: 'mustard', font: 'baloo' } },
  { id: 'promo-coral-playfair', name: 'Khuyến mãi · San hô · chữ Playfair', spec: { layout: 'promo', palette: 'coral', font: 'playfair' } },
  { id: 'event-purple-bvp', name: 'Sự kiện · Tím · chữ Be Vietnam', spec: { layout: 'event', palette: 'purple', font: 'bvp' } },
  { id: 'frame-mint-baloo', name: 'Khung viền thanh lịch · Bạc hà · chữ Baloo', spec: { layout: 'frame', palette: 'mint', font: 'baloo' } },
  { id: 'promo-red-bvp', name: 'Khuyến mãi · Đỏ sale · chữ Be Vietnam', spec: { layout: 'promo', palette: 'red', font: 'bvp' } },
  { id: 'event-navy-bvp', name: 'Sự kiện · Navy · chữ Be Vietnam', spec: { layout: 'event', palette: 'navy', font: 'bvp' } },
  { id: 'service-indigo-baloo', name: 'Dịch vụ · Indigo · chữ Baloo', spec: { layout: 'service', palette: 'indigo', font: 'baloo' } },
  { id: 'grand-lavender-bvp', name: 'Khai trương · Oải hương · chữ Be Vietnam', spec: { layout: 'grand', palette: 'lavender', font: 'bvp' } },
  { id: 'frame-red-bvp', name: 'Khung viền thanh lịch · Đỏ sale · chữ Be Vietnam', spec: { layout: 'frame', palette: 'red', font: 'bvp' } },
  { id: 'grand-purple-baloo', name: 'Khai trương · Tím · chữ Baloo', spec: { layout: 'grand', palette: 'purple', font: 'baloo' } },
  { id: 'service-navy-montserrat', name: 'Dịch vụ · Navy · chữ Montserrat', spec: { layout: 'service', palette: 'navy', font: 'montserrat' } },
  { id: 'service-purple-baloo', name: 'Dịch vụ · Tím · chữ Baloo', spec: { layout: 'service', palette: 'purple', font: 'baloo' } },
  { id: 'service-purple-playfair', name: 'Dịch vụ · Tím · chữ Playfair', spec: { layout: 'service', palette: 'purple', font: 'playfair' } },
  { id: 'promo-dark-baloo', name: 'Khuyến mãi · Đen vàng · chữ Baloo', spec: { layout: 'promo', palette: 'dark', font: 'baloo' } },
  { id: 'service-mint-playfair', name: 'Dịch vụ · Bạc hà · chữ Playfair', spec: { layout: 'service', palette: 'mint', font: 'playfair' } },
  { id: 'promo-navy-bvp', name: 'Khuyến mãi · Navy · chữ Be Vietnam', spec: { layout: 'promo', palette: 'navy', font: 'bvp' } },
  { id: 'frame-purple-archivo', name: 'Khung viền thanh lịch · Tím · chữ Archivo', spec: { layout: 'frame', palette: 'purple', font: 'archivo' } },
  { id: 'badge-coral-archivo', name: 'Huy hiệu nổ sao · San hô · chữ Archivo', spec: { layout: 'badge', palette: 'coral', font: 'archivo' } },
  { id: 'promo-forest-playfair', name: 'Khuyến mãi · Rừng · chữ Playfair', spec: { layout: 'promo', palette: 'forest', font: 'playfair' } },
  { id: 'frame-indigo-archivo', name: 'Khung viền thanh lịch · Indigo · chữ Archivo', spec: { layout: 'frame', palette: 'indigo', font: 'archivo' } },
  { id: 'promo-coral-bvp', name: 'Khuyến mãi · San hô · chữ Be Vietnam', spec: { layout: 'promo', palette: 'coral', font: 'bvp' } },
  { id: 'service-red-montserrat', name: 'Dịch vụ · Đỏ sale · chữ Montserrat', spec: { layout: 'service', palette: 'red', font: 'montserrat' } },
  { id: 'service-mustard-baloo', name: 'Dịch vụ · Mù tạt · chữ Baloo', spec: { layout: 'service', palette: 'mustard', font: 'baloo' } },
  { id: 'service-forest-montserrat', name: 'Dịch vụ · Rừng · chữ Montserrat', spec: { layout: 'service', palette: 'forest', font: 'montserrat' } },
  { id: 'service-clay-montserrat', name: 'Dịch vụ · Đất nung · chữ Montserrat', spec: { layout: 'service', palette: 'clay', font: 'montserrat' } },
  { id: 'badge-dark-playfair', name: 'Huy hiệu nổ sao · Đen vàng · chữ Playfair', spec: { layout: 'badge', palette: 'dark', font: 'playfair' } },
  { id: 'grand-teal-baloo', name: 'Khai trương · Xanh ngọc · chữ Baloo', spec: { layout: 'grand', palette: 'teal', font: 'baloo' } },
  { id: 'frame-clay-baloo', name: 'Khung viền thanh lịch · Đất nung · chữ Baloo', spec: { layout: 'frame', palette: 'clay', font: 'baloo' } },
  { id: 'service-indigo-playfair', name: 'Dịch vụ · Indigo · chữ Playfair', spec: { layout: 'service', palette: 'indigo', font: 'playfair' } },
  { id: 'event-lavender-montserrat', name: 'Sự kiện · Oải hương · chữ Montserrat', spec: { layout: 'event', palette: 'lavender', font: 'montserrat' } },
  { id: 'badge-mint-baloo', name: 'Huy hiệu nổ sao · Bạc hà · chữ Baloo', spec: { layout: 'badge', palette: 'mint', font: 'baloo' } },
  { id: 'diagonal-purple-archivo', name: 'Mảng chéo · Tím · chữ Archivo', spec: { layout: 'diagonal', palette: 'purple', font: 'archivo' } },
  { id: 'frame-purple-baloo', name: 'Khung viền thanh lịch · Tím · chữ Baloo', spec: { layout: 'frame', palette: 'purple', font: 'baloo' } },
  { id: 'diagonal-coral-playfair', name: 'Mảng chéo · San hô · chữ Playfair', spec: { layout: 'diagonal', palette: 'coral', font: 'playfair' } },
  { id: 'grand-forest-bvp', name: 'Khai trương · Rừng · chữ Be Vietnam', spec: { layout: 'grand', palette: 'forest', font: 'bvp' } },
  { id: 'service-lavender-baloo', name: 'Dịch vụ · Oải hương · chữ Baloo', spec: { layout: 'service', palette: 'lavender', font: 'baloo' } },
  { id: 'service-mustard-archivo', name: 'Dịch vụ · Mù tạt · chữ Archivo', spec: { layout: 'service', palette: 'mustard', font: 'archivo' } },
  { id: 'diagonal-navy-archivo', name: 'Mảng chéo · Navy · chữ Archivo', spec: { layout: 'diagonal', palette: 'navy', font: 'archivo' } },
  { id: 'event-purple-baloo', name: 'Sự kiện · Tím · chữ Baloo', spec: { layout: 'event', palette: 'purple', font: 'baloo' } },
]);

export type STData = Record<string, string>;
export interface STField { key: string; label: string; ph?: string; multiline?: boolean }
export const ST_FIELDS: STField[] = [
  { key: 'brand', label: 'Thương hiệu / logo chữ', ph: 'AN KHANG SPA' },
  { key: 'eyebrow', label: 'Dòng nhỏ trên', ph: 'ƯU ĐÃI THÁNG 12' },
  { key: 'title', label: 'Tiêu đề lớn', ph: 'Chăm sóc da chuẩn spa' },
  { key: 'highlight', label: 'Điểm nhấn (to nhất)', ph: 'GIẢM 30%' },
  { key: 'subtitle', label: 'Dòng phụ', ph: 'Áp dụng đến hết 31/12' },
  { key: 'bullets', label: 'Gạch đầu dòng (mỗi dòng 1 ý)', ph: 'Liệu trình 60 phút\nTặng mặt nạ cao cấp\nĐặt lịch tặng voucher', multiline: true },
  { key: 'phone', label: 'Điện thoại', ph: '0909 123 456' },
  { key: 'website', label: 'Website / fanpage', ph: 'ankhang.vn' },
  { key: 'address', label: 'Địa chỉ', ph: '12 Nguyễn Huệ, Q.1, TP.HCM' },
];
export const defaultSTData = (): STData => ({
  brand: 'AN KHANG SPA', eyebrow: 'ƯU ĐÃI THÁNG 12', title: 'Chăm sóc da chuẩn spa',
  highlight: 'GIẢM 30%', subtitle: 'Áp dụng đến hết 31/12',
  bullets: 'Liệu trình 60 phút\nTặng mặt nạ cao cấp\nĐặt lịch tặng voucher',
  phone: '0909 123 456', website: 'ankhang.vn', address: '12 Nguyễn Huệ, Q.1, TP.HCM',
});

// ---- tiện ích chữ ----
const fit = (text: string, maxPx: number, size: number, factor = 0.58) => {
  const w = (text || '').length * size * factor;
  return w > maxPx ? Math.max(size * 0.45, maxPx / ((text || '').length * factor)) : size;
};
// xuống dòng theo số kí tự tối đa/dòng
const wrap = (text: string, maxChars: number): string[] => {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = []; let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
};

export function StandeeSvg({ spec, data, bleed = false, style }: { spec: STSpec; data: STData; bleed?: boolean; style?: CSSProperties }) {
  const sz = stSize(spec.size);
  const W = sz.wMm * U, H = sz.hMm * U;
  const b = bleed ? ST_BLEED_MM * U : 0;
  const p = stPalette(spec.palette);
  const f = stFont(spec.font);
  const disp = `"${f.family}"`;
  const dark = p.id === 'dark';
  const pad = W * 0.1;
  const cx = W / 2;
  const bullets = (data.bullets || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 6);

  const contact = [data.phone, data.website, data.address].filter(Boolean) as string[];
  const vb = `${-b} ${-b} ${W + b * 2} ${H + b * 2}`;

  const bg = <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={dark ? p.paper : p.paper} />;

  // footer liên hệ (dải accent dưới cùng) — dùng chung
  const Footer = ({ y }: { y: number }) => (
    <g>
      <rect x={-b} y={y} width={W + b * 2} height={H + b - y} fill={p.accent} />
      <g textAnchor="middle" fill={p.onAccent}>
        {data.brand && <text x={cx} y={y + H * 0.04} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 52)} letterSpacing={1}>{data.brand}</text>}
        <g fontFamily={`"${BODY}"`} fontWeight={600} fontSize={30}>
          {contact.map((c, i) => <text key={i} x={cx} y={y + H * 0.065 + i * 44}>{c}</text>)}
        </g>
      </g>
    </g>
  );

  const Bullets = ({ x, y, gap = 62, size = 34, color }: { x: number; y: number; gap?: number; size?: number; color: string }) => (
    <g fontFamily={`"${BODY}"`} fontWeight={600} fontSize={size} fill={color}>
      {bullets.map((bl, i) => (
        <g key={i} transform={`translate(${x} ${y + i * gap})`}>
          <circle cx={size * 0.4} cy={-size * 0.32} r={size * 0.26} fill={p.accent2} />
          <path d={`M${size * 0.25} ${-size * 0.34} l${size * 0.11} ${size * 0.13} l${size * 0.22} ${-size * 0.26}`} stroke={dark ? '#15181D' : '#1b1b1b'} strokeWidth={size * 0.08} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={size * 1.1} y={0}>{bl}</text>
        </g>
      ))}
    </g>
  );

  let body: ReactNode;

  if (spec.layout === 'promo') {
    const hl = wrap(data.highlight || '', 7);
    const hs = hl.length > 1 ? W * 0.19 : W * 0.27; // điểm nhấn: 1 dòng thì to, nhiều dòng thì nhỏ lại cho vừa
    const titleLines = wrap(data.title || '', 16);
    body = (
      <>
        {bg}
        <rect x={-b} y={-b} width={W + b * 2} height={H * 0.14 + b} fill={p.accent} />
        <text x={cx} y={H * 0.09} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 54)} fill={p.onAccent} letterSpacing={2}>{data.brand}</text>
        {data.eyebrow && <text x={cx} y={H * 0.19} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={38} fill={p.sub} letterSpacing={3}>{(data.eyebrow || '').toUpperCase()}</text>}
        {titleLines.map((ln, i) => (
          <text key={i} x={cx} y={H * 0.25 + i * 56} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.86, 56)} fill={p.ink}>{ln}</text>
        ))}
        {/* điểm nhấn khổng lồ — bám dải trên, không đè dòng phụ */}
        {hl.map((ln, i) => (
          <text key={i} x={cx} y={H * 0.4 + i * (hs * 1.05)} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.9, hs)} fill={p.accent}>{ln}</text>
        ))}
        {data.subtitle && <text x={cx} y={H * 0.55} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={40} fill={p.ink}>{data.subtitle}</text>}
        <g transform={`translate(0 ${H * 0.62})`}><Bullets x={pad} y={0} color={p.ink} /></g>
        <Footer y={H * 0.82} />
      </>
    );
  } else if (spec.layout === 'grand') {
    const hl = wrap(data.highlight || 'KHAI TRƯƠNG', 9);
    body = (
      <>
        {bg}
        <rect x={-b} y={-b} width={W + b * 2} height={H * 0.5 + b} fill={p.accent} />
        {data.eyebrow && <text x={cx} y={H * 0.1} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={40} fill={p.onAccent} letterSpacing={3} opacity={0.9}>{(data.eyebrow || '').toUpperCase()}</text>}
        {hl.map((ln, i) => (
          <text key={i} x={cx} y={H * 0.2 + i * (W * 0.19)} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.8, W * 0.2, 0.68)} fill={p.onAccent}>{ln}</text>
        ))}
        {data.brand && <text x={cx} y={H * 0.46} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.84, 56)} fill={p.accent2} letterSpacing={1}>{data.brand}</text>}
        {wrap(data.title || '', 18).map((ln, i) => (
          <text key={i} x={cx} y={H * 0.58 + i * 52} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.86, 52)} fill={p.ink}>{ln}</text>
        ))}
        {data.subtitle && <text x={cx} y={H * 0.68} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={40} fill={p.accent}>{data.subtitle}</text>}
        <g transform={`translate(0 ${H * 0.72})`}><Bullets x={pad} y={0} color={p.ink} /></g>
        <Footer y={H * 0.86} />
      </>
    );
  } else if (spec.layout === 'service') {
    body = (
      <>
        {bg}
        <rect x={-b} y={-b} width={W + b * 2} height={H * 0.12 + b} fill={p.accent} />
        <text x={cx} y={H * 0.08} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 56)} fill={p.onAccent} letterSpacing={2}>{data.brand}</text>
        {data.eyebrow && <text x={cx} y={H * 0.18} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={36} fill={p.accent} letterSpacing={3}>{(data.eyebrow || '').toUpperCase()}</text>}
        {wrap(data.title || '', 16).map((ln, i) => (
          <text key={i} x={cx} y={H * 0.24 + i * 60} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.86, 60)} fill={p.ink}>{ln}</text>
        ))}
        {data.subtitle && <text x={cx} y={H * 0.37} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={600} fontSize={38} fill={p.sub}>{data.subtitle}</text>}
        <line x1={pad} y1={H * 0.42} x2={W - pad} y2={H * 0.42} stroke={p.accent2} strokeWidth={5} />
        <g transform={`translate(0 ${H * 0.48})`}><Bullets x={pad} y={0} gap={84} size={42} color={p.ink} /></g>
        {data.highlight && <text x={cx} y={H * 0.8} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.highlight, W * 0.9, W * 0.16)} fill={p.accent}>{data.highlight}</text>}
        <Footer y={H * 0.86} />
      </>
    );
  } else if (spec.layout === 'badge') {
    const R = W * 0.3, cy = H * 0.43, n = 24;
    const burst = Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2; const r = i % 2 ? R * 0.88 : R; return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`; }).join('') + 'Z';
    const hl = wrap(data.highlight || '', 8);
    return (
      <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" style={style} preserveAspectRatio="xMidYMid meet">
        {bg}
        <rect x={-b} y={-b} width={W + b * 2} height={H * 0.09 + b} fill={p.accent} />
        <text x={cx} y={H * 0.062} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 48)} fill={p.onAccent} letterSpacing={2}>{data.brand}</text>
        {data.eyebrow && <text x={cx} y={H * 0.14} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={36} fill={p.sub} letterSpacing={3}>{(data.eyebrow || '').toUpperCase()}</text>}
        {wrap(data.title || '', 13).slice(0, 2).map((ln, i) => <text key={i} x={cx} y={H * 0.195 + i * 76} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.84, 76, 0.64)} fill={p.ink}>{ln}</text>)}
        <path d={burst} fill={p.accent} />
        <circle cx={cx} cy={cy} r={R * 0.78} fill="none" stroke={p.onAccent} strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />
        {hl.map((ln, i) => <text key={i} x={cx} y={cy + (i - (hl.length - 1) / 2) * R * 0.42 + R * 0.13} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, R * 1.4, hl.length > 1 ? R * 0.38 : R * 0.48, 0.68)} fill={p.onAccent}>{ln}</text>)}
        {data.subtitle && <text x={cx} y={H * 0.65} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={fit(data.subtitle, W * 0.86, 38)} fill={p.ink}>{data.subtitle}</text>}
        <g transform={`translate(0 ${H * 0.7})`}><Bullets x={pad} y={0} gap={54} size={32} color={p.ink} /></g>
        <Footer y={H * 0.86} />
      </svg>
    );
  } else if (spec.layout === 'frame') {
    const ink = dark ? p.ink : p.ink, m1 = W * 0.05, m2 = W * 0.065;
    return (
      <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" style={style} preserveAspectRatio="xMidYMid meet">
        {bg}
        <rect x={m1} y={m1} width={W - m1 * 2} height={H - m1 * 2} fill="none" stroke={p.accent2} strokeWidth={6} />
        <rect x={m2} y={m2} width={W - m2 * 2} height={H - m2 * 2} fill="none" stroke={p.accent2} strokeWidth={2} />
        <g textAnchor="middle">
          {data.brand && <text x={cx} y={H * 0.1} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.7, 46)} fill={p.accent} letterSpacing={3}>{data.brand}</text>}
          {data.eyebrow && <text x={cx} y={H * 0.17} fontFamily={`"${BODY}"`} fontWeight={700} fontSize={32} fill={p.sub} letterSpacing={4}>{(data.eyebrow || '').toUpperCase()}</text>}
          {wrap(data.title || '', 14).slice(0, 3).map((ln, i) => <text key={i} x={cx} y={H * 0.26 + i * 74} fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.78, 74)} fill={ink}>{ln}</text>)}
          <path d={`M${cx - 16} ${H * 0.45}l16 -16l16 16l-16 16z`} fill={p.accent2} />
          <line x1={cx - W * 0.25} y1={H * 0.45} x2={cx - 30} y2={H * 0.45} stroke={p.accent2} strokeWidth={3} />
          <line x1={cx + 30} y1={H * 0.45} x2={cx + W * 0.25} y2={H * 0.45} stroke={p.accent2} strokeWidth={3} />
          {data.highlight && <text x={cx} y={H * 0.56} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.highlight, W * 0.78, W * 0.15, 0.68)} fill={p.accent}>{data.highlight}</text>}
          {data.subtitle && <text x={cx} y={H * 0.62} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(data.subtitle, W * 0.78, 36)} fill={p.sub}>{data.subtitle}</text>}
          <g fontFamily={`"${BODY}"`} fontWeight={600} fontSize={34} fill={ink}>{bullets.slice(0, 4).map((bl, i) => <text key={i} x={cx} y={H * 0.69 + i * 50}>{bl}</text>)}</g>
          <g fontFamily={`"${BODY}"`} fontWeight={600} fontSize={28} fill={p.sub}>{contact.map((c, i) => <text key={i} x={cx} y={H * 0.86 + i * 40}>{c}</text>)}</g>
        </g>
      </svg>
    );
  } else if (spec.layout === 'diagonal') {
    const dy = H * 0.42;
    return (
      <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" style={style} preserveAspectRatio="xMidYMid meet">
        {bg}
        <path d={`M${-b} ${-b} H${W + b} V${dy - H * 0.06} L${-b} ${dy + H * 0.04} Z`} fill={p.accent} />
        <path d={`M${-b} ${dy + H * 0.05} L${W + b} ${dy - H * 0.05} V${dy - H * 0.035} L${-b} ${dy + H * 0.065} Z`} fill={p.accent2} />
        <text x={pad} y={H * 0.08} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 44)} fill={p.onAccent} letterSpacing={2}>{data.brand}</text>
        {data.eyebrow && <text x={pad} y={H * 0.15} fontFamily={`"${BODY}"`} fontWeight={700} fontSize={34} fill={p.onAccent} letterSpacing={3} opacity={0.85}>{(data.eyebrow || '').toUpperCase()}</text>}
        {wrap(data.title || '', 13).slice(0, 3).map((ln, i) => <text key={i} x={pad} y={H * 0.23 + i * 76} fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.8, 76)} fill={p.onAccent}>{ln}</text>)}
        {data.highlight && <text x={pad} y={H * 0.56} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.highlight, W * 0.78, W * 0.17, 0.68)} fill={p.accent}>{data.highlight}</text>}
        {data.subtitle && <text x={pad} y={H * 0.62} fontFamily={`"${BODY}"`} fontWeight={700} fontSize={fit(data.subtitle, W * 0.8, 38)} fill={p.ink}>{data.subtitle}</text>}
        <g transform={`translate(0 ${H * 0.68})`}><Bullets x={pad} y={0} gap={56} size={34} color={p.ink} /></g>
        <Footer y={H * 0.86} />
      </svg>
    );
  } else if (spec.layout === 'event') {
    body = (
      <>
        {bg}
        {dark ? null : <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={p.accent} />}
        {(() => {
          const ink = dark ? p.ink : p.onAccent;
          const subc = dark ? p.sub : p.onAccent;
          return (
            <>
              {data.eyebrow && <text x={cx} y={H * 0.14} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={40} fill={p.accent2} letterSpacing={4}>{(data.eyebrow || '').toUpperCase()}</text>}
              <line x1={cx - W * 0.16} y1={H * 0.17} x2={cx + W * 0.16} y2={H * 0.17} stroke={p.accent2} strokeWidth={4} />
              {wrap(data.title || '', 14).map((ln, i) => (
                <text key={i} x={cx} y={H * 0.26 + i * 70} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.86, 72)} fill={ink}>{ln}</text>
              ))}
              {data.highlight && <text x={cx} y={H * 0.5} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.highlight, W * 0.88, W * 0.18)} fill={p.accent2}>{data.highlight}</text>}
              {data.subtitle && <text x={cx} y={H * 0.6} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={44} fill={ink}>{data.subtitle}</text>}
              <g transform={`translate(0 ${H * 0.66})`}>
                <g fontFamily={`"${BODY}"`} fontWeight={600} fontSize={36} fill={subc} textAnchor="middle">
                  {bullets.map((bl, i) => <text key={i} x={cx} y={i * 56}>{bl}</text>)}
                </g>
              </g>
              <g textAnchor="middle">
                {data.brand && <text x={cx} y={H * 0.9} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 52)} fill={ink} letterSpacing={1}>{data.brand}</text>}
                <g fontFamily={`"${BODY}"`} fontWeight={600} fontSize={30} fill={subc}>
                  {contact.map((c, i) => <text key={i} x={cx} y={H * 0.93 + i * 42}>{c}</text>)}
                </g>
              </g>
            </>
          );
        })()}
      </>
    );
  } else if (spec.layout === 'thuphap') { // thư pháp: ensō + mộc đỏ, nền giấy dó
    const paper = '#F4ECDD', ink = '#1E1A16', sub = '#6B5E50';
    const r = W * 0.34, ey = H * 0.3;
    const hl = wrap(data.highlight || '', 9);
    const hs = hl.length > 1 ? W * 0.14 : W * 0.19;
    const sealS = W * 0.11, sealX = W - pad - sealS, sealY = H * 0.7;
    body = (
      <>
        <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={paper} />
        <rect x={-b} y={-b} width={W * 0.035 + b} height={H + b * 2} fill={p.accent} />
        <rect x={W - W * 0.035} y={-b} width={W * 0.035 + b} height={H + b * 2} fill={p.accent} />
        {data.brand && <text x={cx} y={H * 0.055} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={800} fontSize={fit(data.brand, W * 0.7, 40)} fill={ink} letterSpacing={8}>{data.brand.toUpperCase()}</text>}
        {data.eyebrow && <text x={cx} y={H * 0.1} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={fit(data.eyebrow, W * 0.7, 34)} fill={p.accent} letterSpacing={4}>{data.eyebrow.toUpperCase()}</text>}
        <circle cx={cx} cy={ey} r={r} fill="none" stroke={ink} strokeWidth={W * 0.035} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * r * 0.86} ${2 * Math.PI * r}`} transform={`rotate(-70 ${cx} ${ey})`} opacity={0.9} />
        <circle cx={cx} cy={ey} r={r - W * 0.03} fill="none" stroke={ink} strokeWidth={W * 0.008} strokeDasharray={`${2 * Math.PI * r * 0.3} ${2 * Math.PI * r}`} transform={`rotate(150 ${cx} ${ey})`} opacity={0.5} />
        {hl.map((ln, i) => (
          <text key={i} x={cx} y={ey + hs * 0.35 - (hl.length - 1) * hs * 0.5 + i * hs} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, r * 1.3, hs, 0.62)} fill={p.accent}>{ln}</text>
        ))}
        {wrap(data.title || '', 16).slice(0, 3).map((ln, i) => (
          <text key={i} x={cx} y={H * 0.5 + i * 92} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.82, 84, 0.5)} fill={ink}>{ln}</text>
        ))}
        {data.subtitle && <text x={cx} y={H * 0.6} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(data.subtitle, W * 0.8, 38)} fill={sub}>{data.subtitle}</text>}
        <path d={`M${cx - W * 0.2} ${H * 0.615} q ${W * 0.2} -18 ${W * 0.4} 0`} stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
        <g fontFamily={`"${BODY}"`} fontWeight={600} fontSize={34} fill={ink}>
          {bullets.map((bl, i) => (
            <g key={i}>
              <path d={`M${pad} ${H * 0.66 + i * 62 - 12} q 18 -8 40 0`} stroke={p.accent} strokeWidth={9} fill="none" strokeLinecap="round" />
              <text x={pad + 60} y={H * 0.66 + i * 62}>{bl}</text>
            </g>
          ))}
        </g>
        <g transform={`rotate(-5 ${sealX + sealS / 2} ${sealY + sealS / 2})`}>
          <rect x={sealX} y={sealY} width={sealS} height={sealS} rx={10} fill="#A8262B" />
          <rect x={sealX + 10} y={sealY + 10} width={sealS - 20} height={sealS - 20} rx={6} fill="none" stroke={paper} strokeWidth={4} />
          <text x={sealX + sealS / 2} y={sealY + sealS * 0.7} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={sealS * 0.58} fill={paper}>{((data.brand || 'A').trim()[0] || 'A').toUpperCase()}</text>
        </g>
        <path d={`M${pad * 0.6} ${H * 0.84} C ${W * 0.3} ${H * 0.832}, ${W * 0.6} ${H * 0.846}, ${W - pad * 0.6} ${H * 0.836}`} stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
        <g textAnchor="middle">
          {data.brand && <text x={cx} y={H * 0.885} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 70, 0.5)} fill={ink}>{data.brand}</text>}
          <g fontFamily={`"${BODY}"`} fontWeight={600} fontSize={30} fill={sub}>
            {contact.map((c, i) => <text key={i} x={cx} y={H * 0.915 + i * 42}>{c}</text>)}
          </g>
        </g>
      </>
    );
  } else if (spec.layout === 'tile') { // gạch bông Đông Dương
    const paper = '#F7F3EA', s = W / 6;
    const cell = (x: number, y: number, k: string) => (
      <g key={k}>
        <rect x={x} y={y} width={s} height={s} fill={p.accent} />
        {[[0, 0], [s, 0], [0, s], [s, s]].map(([dx, dy], j) => <circle key={j} cx={x + dx} cy={y + dy} r={s * 0.36} fill={paper} />)}
        <path d={`M${x + s / 2} ${y + s * 0.2} L${x + s * 0.8} ${y + s / 2} L${x + s / 2} ${y + s * 0.8} L${x + s * 0.2} ${y + s / 2} Z`} fill={p.accent2} />
        <circle cx={x + s / 2} cy={y + s / 2} r={s * 0.08} fill={p.accent} />
        {[[0.5, 0.06], [0.5, 0.94], [0.06, 0.5], [0.94, 0.5]].map(([dx, dy], j) => <circle key={'d' + j} cx={x + s * dx} cy={y + s * dy} r={s * 0.05} fill={p.accent} />)}
      </g>
    );
    const rows = (y0: number, n: number, k: string) => Array.from({ length: n * 8 }, (_, i) => cell(-s + (i % 8) * s, y0 + Math.floor(i / 8) * s, k + i));
    const topH = s * 1.5, botY = H - s * 1.3;
    const hl = wrap(data.highlight || '', 8);
    const hs = hl.length > 1 ? W * 0.15 : W * 0.2;
    const plW = W * 0.74, plH = s * 0.8;
    body = (
      <>
        <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={paper} />
        <clipPath id="st-tile-clip"><rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} /></clipPath>
        <g clipPath="url(#st-tile-clip)">{rows(topH - s * 2, 2, 't')}{rows(botY, 2, 'b')}</g>
        <rect x={-b} y={topH} width={W + b * 2} height={14} fill={p.ink} />
        <rect x={-b} y={botY - 14} width={W + b * 2} height={14} fill={p.ink} />
        <rect x={cx - plW / 2} y={topH - plH / 2} width={plW} height={plH} rx={plH / 2} fill={paper} stroke={p.ink} strokeWidth={8} />
        {data.brand && <text x={cx} y={topH + 20} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, plW * 0.84, 60)} fill={p.accent} letterSpacing={2}>{data.brand}</text>}
        <rect x={pad * 0.5} y={topH + s * 0.6} width={W - pad} height={botY - topH - s * 0.9} rx={8} fill="none" stroke={p.accent} strokeWidth={4} />
        {data.eyebrow && <text x={cx} y={H * 0.2} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={fit(data.eyebrow, W * 0.7, 36)} fill={p.sub} letterSpacing={5}>{data.eyebrow.toUpperCase()}</text>}
        {wrap(data.title || '', 16).slice(0, 3).map((ln, i) => (
          <text key={i} x={cx} y={H * 0.26 + i * 74} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.8, 70)} fill={p.ink}>{ln}</text>
        ))}
        <g transform={`translate(${cx} ${H * 0.335})`}>
          <line x1={-W * 0.22} x2={-W * 0.04} y1={0} y2={0} stroke={p.accent} strokeWidth={4} />
          <line x1={W * 0.04} x2={W * 0.22} y1={0} y2={0} stroke={p.accent} strokeWidth={4} />
          <path d="M0 -18 L18 0 L0 18 L-18 0 Z" fill={p.accent2} />
        </g>
        {hl.map((ln, i) => (
          <text key={i} x={cx} y={H * 0.43 + i * hs * 1.02} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.8, hs)} fill={p.accent}>{ln}</text>
        ))}
        {data.subtitle && <text x={cx} y={H * 0.54} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={fit(data.subtitle, W * 0.76, 40)} fill={p.ink}>{data.subtitle}</text>}
        <g transform={`translate(0 ${H * 0.6})`}><Bullets x={pad * 1.1} y={0} color={p.ink} /></g>
        <g textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={600} fontSize={32} fill={p.ink}>
          {contact.map((c, i) => <text key={i} x={cx} y={botY - s * 0.45 - (contact.length - 1 - i) * 46}>{c}</text>)}
        </g>
      </>
    );
  } else if (spec.layout === 'retro') { // retro 70s: cầu vồng + caro
    const paper = '#FFF1D6', ay = H * 0.3, sw = W * 0.055;
    const arcs = [p.accent, p.accent2, p.ink];
    const hl = wrap(data.highlight || '', 7);
    const hs = hl.length > 1 ? W * 0.1 : W * 0.13;
    const cs = W / 12;
    const ray = (a: number) => { const R = W * 1.2, d = 5 * Math.PI / 180; return `M${cx} ${ay} L${cx + R * Math.cos(a - d)} ${ay + R * Math.sin(a - d)} L${cx + R * Math.cos(a + d)} ${ay + R * Math.sin(a + d)} Z`; };
    body = (
      <>
        <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={paper} />
        <g opacity={0.16}>{Array.from({ length: 18 }, (_, i) => <path key={i} d={ray((i * 20 * Math.PI) / 180)} fill={p.accent} />)}</g>
        {data.brand && <text x={cx} y={H * 0.05} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 50, 0.82)} fill={p.ink}>{data.brand}</text>}
        {data.eyebrow && (
          <g>
            <rect x={cx - W * 0.33} y={H * 0.068} width={W * 0.66} height={60} rx={30} fill={p.ink} />
            <text x={cx} y={H * 0.068 + 42} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={800} fontSize={fit(data.eyebrow, W * 0.58, 30)} fill={paper} letterSpacing={3}>{data.eyebrow.toUpperCase()}</text>
          </g>
        )}
        {arcs.map((c, i) => { const rr = W * 0.44 - i * sw; return <path key={i} d={`M${cx - rr} ${ay} A ${rr} ${rr} 0 0 1 ${cx + rr} ${ay} V ${H * 0.36} H ${cx + rr - sw} V ${ay} A ${rr - sw} ${rr - sw} 0 0 0 ${cx - rr + sw} ${ay} V ${H * 0.36} H ${cx - rr} Z`} fill={c} />; })}
        {hl.map((ln, i) => (
          <text key={i} x={cx} y={ay - W * 0.02 - (hl.length - 1 - i) * hs} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.42, hs, 0.82)} fill={p.accent} stroke={p.ink} strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">{ln}</text>
        ))}
        {wrap(data.title || '', 15).slice(0, 3).map((ln, i) => (
          <text key={i} x={cx} y={H * 0.41 + i * 66} textAnchor="middle" fontFamily={`"Archivo"`} fontWeight={800} fontSize={fit(ln, W * 0.84, 62, 0.6)} fill={p.ink}>{ln.toUpperCase()}</text>
        ))}
        {data.subtitle && (
          <g>
            <rect x={pad} y={H * 0.505} width={W - pad * 2} height={70} rx={8} fill={p.accent} />
            <text x={cx} y={H * 0.505 + 48} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={800} fontSize={fit(data.subtitle, W * 0.72, 36)} fill={p.onAccent}>{data.subtitle}</text>
          </g>
        )}
        <g transform={`translate(0 ${H * 0.6})`}><Bullets x={pad} y={0} color={p.ink} /></g>
        {Array.from({ length: 24 }, (_, i) => { const r0 = Math.floor(i / 12), c0 = i % 12; return (r0 + c0) % 2 ? null : <rect key={i} x={c0 * cs} y={H * 0.86 - cs + r0 * cs / 2} width={cs} height={cs / 2} fill={p.ink} />; })}
        <Footer y={H * 0.86} />
      </>
    );
  } else if (spec.layout === 'cute') { // dễ thương: mây + mèo + lấp lánh
    const paper = '#FFF7F9', cy0 = H * 0.2, r = W * 0.11;
    const sparkle = (x: number, y: number, s: number, c: string, k: string) => <path key={k} d={`M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s} Z`} fill={c} />;
    const scallop = (y: number, up: boolean) => Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-W / 16 + i * W / 7.6} cy={y} r={W / 13} fill={p.accent} />).concat(up ? [] : []);
    const hl = wrap(data.highlight || '', 9);
    const hs = hl.length > 1 ? W * 0.11 : W * 0.15;
    const hy = H * 0.465;
    body = (
      <>
        <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={paper} />
        <rect x={-b} y={-b} width={W + b * 2} height={H * 0.075 + b} fill={p.accent} />
        {scallop(H * 0.075, false)}
        {data.brand && <text x={cx} y={H * 0.052} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.brand, W * 0.8, 58, 0.56)} fill={p.onAccent}>{data.brand}</text>}
        {sparkle(W * 0.14, H * 0.16, 34, p.accent2, 's1')}{sparkle(W * 0.86, H * 0.2, 44, p.accent, 's2')}{sparkle(W * 0.08, H * 0.48, 26, p.accent, 's3')}{sparkle(W * 0.92, H * 0.56, 30, p.accent2, 's4')}{sparkle(W * 0.9, H * 0.74, 22, p.accent, 's5')}
        <g stroke={p.ink} strokeWidth={10} strokeLinejoin="round">
          <path d={`M${cx - r * 0.95} ${cy0 - r * 0.2} L${cx - r * 0.78} ${cy0 - r * 1.25} L${cx - r * 0.2} ${cy0 - r * 0.85} Z`} fill="#FFFFFF" />
          <path d={`M${cx + r * 0.95} ${cy0 - r * 0.2} L${cx + r * 0.78} ${cy0 - r * 1.25} L${cx + r * 0.2} ${cy0 - r * 0.85} Z`} fill="#FFFFFF" />
          <ellipse cx={cx} cy={cy0} rx={r * 1.12} ry={r * 0.95} fill="#FFFFFF" />
        </g>
        <circle cx={cx - r * 0.42} cy={cy0 - 6} r={14} fill={p.ink} /><circle cx={cx + r * 0.42} cy={cy0 - 6} r={14} fill={p.ink} />
        <ellipse cx={cx - r * 0.72} cy={cy0 + r * 0.32} rx={22} ry={12} fill={p.accent} opacity={0.5} /><ellipse cx={cx + r * 0.72} cy={cy0 + r * 0.32} rx={22} ry={12} fill={p.accent} opacity={0.5} />
        <path d={`M${cx - 16} ${cy0 + 26} q 16 18 32 0`} stroke={p.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
        {data.eyebrow && (
          <g>
            <rect x={cx - W * 0.32} y={H * 0.27} width={W * 0.64} height={64} rx={32} fill={p.accent2} />
            <text x={cx} y={H * 0.27 + 44} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.eyebrow, W * 0.56, 34, 0.56)} fill={p.ink}>{data.eyebrow}</text>
          </g>
        )}
        {wrap(data.title || '', 16).slice(0, 3).map((ln, i) => (
          <text key={i} x={cx} y={H * 0.335 + i * 90} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.84, 72, 0.56)} fill={p.ink}>{ln}</text>
        ))}
        <rect x={pad * 0.6} y={hy - hs * 0.95} width={W - pad * 1.2} height={hs * (hl.length + 0.35)} rx={hs * 0.5} fill="#FFFFFF" stroke={p.accent} strokeWidth={8} strokeDasharray="26 18" strokeLinecap="round" />
        {hl.map((ln, i) => (
          <text key={i} x={cx} y={hy + i * hs} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(ln, W * 0.76, hs, 0.56)} fill={p.accent}>{ln}</text>
        ))}
        {data.subtitle && <text x={cx} y={H * 0.575} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={700} fontSize={fit(data.subtitle, W * 0.8, 38)} fill={p.sub}>{data.subtitle}</text>}
        <g transform={`translate(0 ${H * 0.63})`}><Bullets x={pad} y={0} color={p.ink} /></g>
        {Array.from({ length: 9 }, (_, i) => <circle key={'f' + i} cx={-W / 16 + i * W / 7.6} cy={H * 0.86} r={W / 13} fill={p.accent} />)}
        <Footer y={H * 0.86} />
      </>
    );
  }

  return (
    <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" style={style} preserveAspectRatio="xMidYMid meet">{body}</svg>
  );
}
