'use client';
// Card visit / danh thiếp: 1 engine SVG = BỐ CỤC × BẢNG MÀU × FONT → hàng trăm mẫu, 0 AI realtime.
// Đơn vị thiết kế: 10 = 1mm (90×54mm → 900×540). Render code 100% → xuất PDF in 300dpi + bleed 2mm + vạch cắt.
// 2 mặt: mặt trước (tên + liên hệ) và mặt sau (thương hiệu). Khổ ngang chuẩn VN.

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

// ---------- khổ ----------
export interface CVSize { id: string; name: string; wMm: number; hMm: number }
export const CV_SIZES: CVSize[] = [
  { id: '90x54', name: '90 × 54 mm (chuẩn)', wMm: 90, hMm: 54 },
  { id: '90x50', name: '90 × 50 mm', wMm: 90, hMm: 50 },
  { id: '85x55', name: '85 × 55 mm', wMm: 85, hMm: 55 },
];
export const cvSize = (id: string) => CV_SIZES.find((s) => s.id === id) || CV_SIZES[0];
export const CV_BLEED_MM = 2;

// ---------- font (đều có subset tiếng Việt) ----------
export interface CVFont { id: string; name: string; family: string; weight: number; serif?: boolean; k?: number }
export const CV_FONTS: CVFont[] = [
  { id: 'bvp', name: 'Be Vietnam', family: 'Be Vietnam Pro', weight: 800 },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weight: 800 },
  { id: 'manrope', name: 'Manrope', family: 'Manrope', weight: 800 },
  { id: 'archivo', name: 'Archivo', family: 'Archivo', weight: 800 },
  { id: 'playfair', name: 'Playfair', family: 'Playfair Display', weight: 700, serif: true },
  { id: 'cormorant', name: 'Cormorant', family: 'Cormorant Garamond', weight: 700, serif: true },
  { id: 'brush', name: 'Bút lông', family: 'Mansalva', weight: 400, k: 0.52 },
  { id: 'baloo', name: 'Tròn dễ thương', family: 'Baloo 2', weight: 800, k: 0.56 },
  { id: 'bungee', name: 'Retro khối', family: 'Bungee', weight: 400, k: 0.8 },
];
export const cvFont = (id: string) => CV_FONTS.find((f) => f.id === id) || CV_FONTS[0];
const BODY = 'Be Vietnam Pro'; // font liên hệ: luôn sạch + đủ dấu tiếng Việt

export const CV_FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;800&family=Montserrat:wght@600;800&family=Manrope:wght@600;800&family=Archivo:wght@600;800&family=Playfair+Display:wght@700&family=Cormorant+Garamond:wght@600;700&family=Mansalva&family=Baloo+2:wght@800&family=Bungee&display=swap');`;

export function useCVFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-cv-fonts') as HTMLLinkElement | null;
    const sheet = new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) {
        link = document.createElement('link'); link.id = 'mivy-cv-fonts'; link.rel = 'stylesheet';
        link.href = CV_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link);
      }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    const probe = [...CV_FONTS.map((f) => `${f.weight} 40px "${f.family}"`), `500 40px "${BODY}"`];
    sheet
      .then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ăâêôơưđ Aa 0123'))))
      .catch(() => null)
      .then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

// ---------- bảng màu ----------
export interface CVPalette { id: string; name: string; paper: string; ink: string; sub: string; accent: string; onAccent: string; acc2?: string; acc3?: string }
export const CV_PALETTES: CVPalette[] = [
  { id: 'navy', name: 'Navy', paper: '#FFFFFF', ink: '#16233B', sub: '#5B6B85', accent: '#1F3A68', onAccent: '#FFFFFF' },
  { id: 'indigo', name: 'Indigo', paper: '#FFFFFF', ink: '#1E1B38', sub: '#64618A', accent: '#4F46E5', onAccent: '#FFFFFF' },
  { id: 'teal', name: 'Xanh ngọc', paper: '#FFFFFF', ink: '#0C2F2B', sub: '#4E7B74', accent: '#0F766E', onAccent: '#FFFFFF' },
  { id: 'burgundy', name: 'Đỏ rượu', paper: '#FFFFFF', ink: '#2E1115', sub: '#7A5054', accent: '#7C2230', onAccent: '#FFF7F2' },
  { id: 'forest', name: 'Rừng', paper: '#FFFFFF', ink: '#13261C', sub: '#52735F', accent: '#1F4D3A', onAccent: '#F3FBF5' },
  { id: 'clay', name: 'Đất nung', paper: '#FFFDFB', ink: '#2E1A12', sub: '#7D5B4C', accent: '#B4553A', onAccent: '#FFF6F1' },
  { id: 'slate', name: 'Ghi đá', paper: '#FFFFFF', ink: '#1E252F', sub: '#5E6773', accent: '#334155', onAccent: '#F8FAFC' },
  { id: 'gold', name: 'Đen vàng', paper: '#14171D', ink: '#F4F2EC', sub: '#AEB2BC', accent: '#C8A24A', onAccent: '#14171D' },
  { id: 'giay', name: 'Giấy dó · son', paper: '#F4ECDD', ink: '#1E1A16', sub: '#6B5E50', accent: '#A8262B', onAccent: '#FFF6EC' },
  { id: 'tram', name: 'Trầm', paper: '#EAE0CC', ink: '#2B2118', sub: '#6E5D4A', accent: '#7A2E1F', onAccent: '#FBF3E6' },
  { id: 'mucden', name: 'Mực tàu', paper: '#F8F6F1', ink: '#111111', sub: '#5A5752', accent: '#B8322B', onAccent: '#FFFFFF' },
  { id: 'tileblue', name: 'Gạch xanh', paper: '#F7F3EA', ink: '#1B2433', sub: '#5B6475', accent: '#1F4E8C', onAccent: '#FFFFFF' },
  { id: 'tilered', name: 'Gạch đỏ', paper: '#FBF5EC', ink: '#2A1814', sub: '#6E5650', accent: '#B03A2E', onAccent: '#FFFFFF' },
  { id: 'tileteal', name: 'Gạch ngọc', paper: '#F5F2E8', ink: '#13282A', sub: '#53696A', accent: '#1E6B6E', onAccent: '#FFFFFF' },
  { id: 'retro', name: 'Retro cam', paper: '#F4E9D3', ink: '#3A2418', sub: '#7A5A44', accent: '#E0662B', onAccent: '#FFF6EA', acc2: '#E8A928', acc3: '#7A3B1E' },
  { id: 'retroteal', name: 'Retro ngọc', paper: '#F3EBD8', ink: '#1F2E2E', sub: '#5B6B66', accent: '#E36A3A', onAccent: '#FFF6EA', acc2: '#F2B33D', acc3: '#2F7A78' },
  { id: 'retroberry', name: 'Retro dâu', paper: '#F6E8DC', ink: '#3B1D2A', sub: '#7D5866', accent: '#D9476B', onAccent: '#FFF4F0', acc2: '#F59E5B', acc3: '#5B2A6E' },
  { id: 'pinky', name: 'Hồng kẹo', paper: '#FFF1F4', ink: '#4A2B3A', sub: '#8A6676', accent: '#F27BA0', onAccent: '#FFFFFF', acc2: '#FFC94A', acc3: '#7CC6E8' },
  { id: 'mint', name: 'Bạc hà', paper: '#EEFAF5', ink: '#1F3B35', sub: '#5E7E76', accent: '#36B391', onAccent: '#FFFFFF', acc2: '#FFB86B', acc3: '#9C8CF0' },
  { id: 'sky', name: 'Trời xanh', paper: '#EEF5FF', ink: '#22324A', sub: '#62738C', accent: '#5B9BEA', onAccent: '#FFFFFF', acc2: '#FF9AB8', acc3: '#FFD25E' },
  { id: 'bvang', name: 'Vàng · đen', paper: '#FFE14D', ink: '#111111', sub: '#262626', accent: '#111111', onAccent: '#FFFFFF', acc2: '#FF5A36' },
  { id: 'bhong', name: 'Hồng · đen', paper: '#FF9BCB', ink: '#111111', sub: '#262626', accent: '#111111', onAccent: '#FFFFFF', acc2: '#3D5AFE' },
  { id: 'bcyan', name: 'Cyan · đen', paper: '#62E0E6', ink: '#111111', sub: '#262626', accent: '#111111', onAccent: '#FFFFFF', acc2: '#FFE14D' },
  { id: 'coral', name: 'San hô', paper: '#FFFFFF', ink: '#2B1B18', sub: '#7A5E58', accent: '#E8604C', onAccent: '#FFFFFF' },
  { id: 'mustard', name: 'Mù tạt', paper: '#FFFDF6', ink: '#2A2414', sub: '#6E644A', accent: '#C9971C', onAccent: '#FFFFFF' },
  { id: 'olive', name: 'Ô liu', paper: '#FBFAF4', ink: '#1F2617', sub: '#5E6650', accent: '#5D6B2F', onAccent: '#FFFFFF' },
  { id: 'giayxanh', name: 'Giấy dó · ngọc', paper: '#EEF0E6', ink: '#1A221D', sub: '#56615A', accent: '#2F6B55', onAccent: '#F3F7F1' },
  { id: 'tilemustard', name: 'Gạch vàng', paper: '#FBF6EA', ink: '#2A2418', sub: '#6B6350', accent: '#B9831A', onAccent: '#FFFFFF' },
  { id: 'retroolive', name: 'Retro ô liu', paper: '#F2ECD8', ink: '#2C2A18', sub: '#6A6448', accent: '#6E7A2A', onAccent: '#FBF6E6', acc2: '#E0A82B', acc3: '#B5532A' },
  { id: 'lavender', name: 'Oải hương', paper: '#F6F1FF', ink: '#352A4D', sub: '#776C8E', accent: '#9B7FE0', onAccent: '#FFFFFF', acc2: '#FFB4C8', acc3: '#7FD3C3' },
  { id: 'peach', name: 'Đào', paper: '#FFF4EC', ink: '#4A2E22', sub: '#8A6A5A', accent: '#F59A6B', onAccent: '#FFFFFF', acc2: '#7CC6A8', acc3: '#F27BA0' },
  { id: 'blime', name: 'Chanh · đen', paper: '#D7F25C', ink: '#111111', sub: '#262626', accent: '#111111', onAccent: '#FFFFFF', acc2: '#7B4DFF' },
  { id: 'kraftred', name: 'Kraft · mực đỏ', paper: '#CFAE7E', ink: '#3A1712', sub: '#5E3A2C', accent: '#B0281C', onAccent: '#F6EBDA' },
  { id: 'kraft', name: 'Giấy kraft', paper: '#CFAE7E', ink: '#2F2014', sub: '#56402C', accent: '#8E2F1E', onAccent: '#F6EBDA' },
  { id: 'kraftnavy', name: 'Kraft · mực xanh', paper: '#D8BF95', ink: '#262A33', sub: '#4F4A40', accent: '#2D4A6B', onAccent: '#F6EBDA' },
  { id: 'kraftink', name: 'Kraft · mực nâu', paper: '#C9A574', ink: '#2A1C10', sub: '#52402C', accent: '#3B2A1A', onAccent: '#F6EBDA' },
];
export const cvPalette = (id: string) => CV_PALETTES.find((p) => p.id === id) || CV_PALETTES[0];

// ---------- bố cục ----------
export interface CVLayout { id: string; name: string }
export const CV_LAYOUTS: CVLayout[] = [
  { id: 'leftbar', name: 'Dải bên trái' },
  { id: 'split', name: 'Chia nửa' },
  { id: 'centered', name: 'Căn giữa' },
  { id: 'minimal', name: 'Tối giản' },
  { id: 'corner', name: 'Góc màu' },
  { id: 'dark', name: 'Nền tối' },
  { id: 'rightband', name: 'Dải phải · logo tròn' },
  { id: 'wave', name: 'Sóng đáy' },
  { id: 'frame', name: 'Khung viền' },
  { id: 'diagonal', name: 'Mảng chéo' },
  { id: 'monogram', name: 'Chữ cái lớn' },
  { id: 'footer', name: 'Chân màu' },
  { id: 'thuphap', name: 'Thư pháp · ấn son' },
  { id: 'gachbong', name: 'Gạch bông' },
  { id: 'retro', name: 'Retro 70s' },
  { id: 'kawaii', name: 'Dễ thương' },
  { id: 'brutal', name: 'Khối đậm' },
  { id: 'kraft', name: 'Kraft · con dấu' },
];
// phong cách = nhóm bố cục khác hẳn nhau (không chỉ đổi màu) → hàng chip lọc
export const CV_STYLES: { id: string; name: string; layouts: string[] }[] = [
  { id: 'modern', name: 'Hiện đại', layouts: ['leftbar', 'split', 'centered', 'minimal', 'corner', 'dark', 'rightband', 'wave', 'frame', 'diagonal', 'monogram', 'footer'] },
  { id: 'thuphap', name: 'Thư pháp', layouts: ['thuphap'] },
  { id: 'gachbong', name: 'Gạch bông', layouts: ['gachbong'] },
  { id: 'retro', name: 'Retro', layouts: ['retro'] },
  { id: 'kawaii', name: 'Dễ thương', layouts: ['kawaii'] },
  { id: 'brutal', name: 'Khối đậm', layouts: ['brutal'] },
  { id: 'kraft', name: 'Kraft thủ công', layouts: ['kraft'] },
];
const STYLED = new Set(['thuphap', 'gachbong', 'retro', 'kawaii', 'brutal', 'kraft']);

export interface CVSpec { layout: string; palette: string; font: string; size: string }
export interface CVTemplate { id: string; name: string; spec: Omit<CVSpec, 'size'> }
const PICKS: Record<string, string[]> = {
  leftbar: ['navy', 'indigo', 'burgundy', 'teal', 'forest', 'clay', 'mustard', 'olive', 'gold', 'coral', 'slate'],
  split: ['indigo', 'navy', 'forest', 'clay', 'gold', 'coral', 'olive', 'teal', 'burgundy', 'mustard', 'slate'],
  centered: ['slate', 'navy', 'gold', 'teal', 'coral', 'burgundy', 'clay', 'mustard', 'indigo', 'forest', 'olive'],
  minimal: ['slate', 'navy', 'clay', 'burgundy', 'mustard', 'coral', 'gold', 'forest', 'indigo', 'teal', 'olive'],
  corner: ['teal', 'indigo', 'clay', 'forest', 'coral', 'mustard', 'navy', 'burgundy', 'olive', 'gold', 'slate'],
  dark: ['gold', 'navy', 'indigo', 'burgundy', 'teal', 'olive', 'forest', 'mustard', 'clay', 'coral', 'slate'],
  rightband: ['teal', 'burgundy', 'navy', 'gold', 'clay', 'olive', 'mustard', 'slate', 'indigo', 'forest', 'coral'],
  wave: ['indigo', 'teal', 'clay', 'navy', 'mustard', 'forest', 'slate', 'burgundy', 'olive', 'gold', 'coral'],
  frame: ['gold', 'burgundy', 'slate', 'forest', 'navy', 'teal', 'indigo', 'coral', 'clay', 'mustard', 'olive'],
  diagonal: ['navy', 'clay', 'indigo', 'teal', 'mustard', 'olive', 'burgundy', 'coral', 'forest', 'gold', 'slate'],
  monogram: ['slate', 'burgundy', 'forest', 'gold', 'olive', 'teal', 'coral', 'mustard', 'navy', 'indigo', 'clay'],
  footer: ['forest', 'navy', 'clay', 'indigo', 'olive', 'burgundy', 'coral', 'teal', 'mustard', 'gold', 'slate'],
  thuphap: ['giay', 'mucden', 'tram', 'giayxanh'],
  gachbong: ['tileblue', 'tilered', 'tileteal', 'tilemustard'],
  retro: ['retro', 'retroteal', 'retroberry', 'retroolive'],
  kawaii: ['pinky', 'mint', 'sky', 'lavender', 'peach'],
  brutal: ['bvang', 'bhong', 'bcyan', 'blime'],
  kraft: ['kraft', 'kraftnavy', 'kraftink', 'kraftred'],
};
const FONT_OF: Record<string, string> = { leftbar: 'bvp', split: 'montserrat', centered: 'playfair', minimal: 'manrope', corner: 'archivo', dark: 'playfair', rightband: 'montserrat', wave: 'bvp', frame: 'playfair', diagonal: 'archivo', monogram: 'playfair', footer: 'manrope', thuphap: 'brush', gachbong: 'playfair', retro: 'bungee', kawaii: 'baloo', brutal: 'archivo', kraft: 'cormorant' };
export const CV_TEMPLATES: CVTemplate[] = CV_LAYOUTS.flatMap((l) =>
  (PICKS[l.id] || []).map((palette) => ({
    id: `${l.id}-${palette}`,
    name: `${l.name} · ${cvPalette(palette).name}`,
    spec: { layout: l.id, palette, font: FONT_OF[l.id] || 'bvp' },
  })),).concat([
  { id: 'leftbar-navy-baloo', name: 'Dải bên trái · Navy · chữ Tròn dễ thương', spec: { layout: 'leftbar', palette: 'navy', font: 'baloo' } },
  { id: 'monogram-forest-manrope', name: 'Chữ cái lớn · Rừng · chữ Manrope', spec: { layout: 'monogram', palette: 'forest', font: 'manrope' } },
  { id: 'footer-burgundy-bvp', name: 'Chân màu · Đỏ rượu · chữ Be Vietnam', spec: { layout: 'footer', palette: 'burgundy', font: 'bvp' } },
  { id: 'minimal-clay-cormorant', name: 'Tối giản · Đất nung · chữ Cormorant', spec: { layout: 'minimal', palette: 'clay', font: 'cormorant' } },
  { id: 'diagonal-gold-bvp', name: 'Mảng chéo · Đen vàng · chữ Be Vietnam', spec: { layout: 'diagonal', palette: 'gold', font: 'bvp' } },
  { id: 'rightband-mustard-manrope', name: 'Dải phải · logo tròn · Mù tạt · chữ Manrope', spec: { layout: 'rightband', palette: 'mustard', font: 'manrope' } },
  { id: 'frame-navy-cormorant', name: 'Khung viền · Navy · chữ Cormorant', spec: { layout: 'frame', palette: 'navy', font: 'cormorant' } },
  { id: 'rightband-clay-manrope', name: 'Dải phải · logo tròn · Đất nung · chữ Manrope', spec: { layout: 'rightband', palette: 'clay', font: 'manrope' } },
  { id: 'centered-clay-archivo', name: 'Căn giữa · Đất nung · chữ Archivo', spec: { layout: 'centered', palette: 'clay', font: 'archivo' } },
  { id: 'centered-olive-manrope', name: 'Căn giữa · Ô liu · chữ Manrope', spec: { layout: 'centered', palette: 'olive', font: 'manrope' } },
  { id: 'leftbar-teal-manrope', name: 'Dải bên trái · Xanh ngọc · chữ Manrope', spec: { layout: 'leftbar', palette: 'teal', font: 'manrope' } },
  { id: 'frame-forest-cormorant', name: 'Khung viền · Rừng · chữ Cormorant', spec: { layout: 'frame', palette: 'forest', font: 'cormorant' } },
  { id: 'split-gold-cormorant', name: 'Chia nửa · Đen vàng · chữ Cormorant', spec: { layout: 'split', palette: 'gold', font: 'cormorant' } },
  { id: 'footer-olive-bvp', name: 'Chân màu · Ô liu · chữ Be Vietnam', spec: { layout: 'footer', palette: 'olive', font: 'bvp' } },
  { id: 'minimal-olive-montserrat', name: 'Tối giản · Ô liu · chữ Montserrat', spec: { layout: 'minimal', palette: 'olive', font: 'montserrat' } },
  { id: 'frame-navy-manrope', name: 'Khung viền · Navy · chữ Manrope', spec: { layout: 'frame', palette: 'navy', font: 'manrope' } },
  { id: 'leftbar-indigo-playfair', name: 'Dải bên trái · Indigo · chữ Playfair', spec: { layout: 'leftbar', palette: 'indigo', font: 'playfair' } },
  { id: 'centered-indigo-baloo', name: 'Căn giữa · Indigo · chữ Tròn dễ thương', spec: { layout: 'centered', palette: 'indigo', font: 'baloo' } },
  { id: 'wave-coral-archivo', name: 'Sóng đáy · San hô · chữ Archivo', spec: { layout: 'wave', palette: 'coral', font: 'archivo' } },
  { id: 'corner-coral-manrope', name: 'Góc màu · San hô · chữ Manrope', spec: { layout: 'corner', palette: 'coral', font: 'manrope' } },
  { id: 'corner-clay-manrope', name: 'Góc màu · Đất nung · chữ Manrope', spec: { layout: 'corner', palette: 'clay', font: 'manrope' } },
  { id: 'dark-indigo-manrope', name: 'Nền tối · Indigo · chữ Manrope', spec: { layout: 'dark', palette: 'indigo', font: 'manrope' } },
  { id: 'frame-coral-baloo', name: 'Khung viền · San hô · chữ Tròn dễ thương', spec: { layout: 'frame', palette: 'coral', font: 'baloo' } },
  { id: 'footer-slate-bvp', name: 'Chân màu · Ghi đá · chữ Be Vietnam', spec: { layout: 'footer', palette: 'slate', font: 'bvp' } },
  { id: 'footer-navy-baloo', name: 'Chân màu · Navy · chữ Tròn dễ thương', spec: { layout: 'footer', palette: 'navy', font: 'baloo' } },
  { id: 'centered-coral-manrope', name: 'Căn giữa · San hô · chữ Manrope', spec: { layout: 'centered', palette: 'coral', font: 'manrope' } },
  { id: 'minimal-slate-baloo', name: 'Tối giản · Ghi đá · chữ Tròn dễ thương', spec: { layout: 'minimal', palette: 'slate', font: 'baloo' } },
  { id: 'footer-teal-cormorant', name: 'Chân màu · Xanh ngọc · chữ Cormorant', spec: { layout: 'footer', palette: 'teal', font: 'cormorant' } },
  { id: 'leftbar-mustard-baloo', name: 'Dải bên trái · Mù tạt · chữ Tròn dễ thương', spec: { layout: 'leftbar', palette: 'mustard', font: 'baloo' } },
  { id: 'diagonal-indigo-montserrat', name: 'Mảng chéo · Indigo · chữ Montserrat', spec: { layout: 'diagonal', palette: 'indigo', font: 'montserrat' } },
  { id: 'frame-burgundy-manrope', name: 'Khung viền · Đỏ rượu · chữ Manrope', spec: { layout: 'frame', palette: 'burgundy', font: 'manrope' } },
  { id: 'wave-indigo-montserrat', name: 'Sóng đáy · Indigo · chữ Montserrat', spec: { layout: 'wave', palette: 'indigo', font: 'montserrat' } },
  { id: 'footer-indigo-baloo', name: 'Chân màu · Indigo · chữ Tròn dễ thương', spec: { layout: 'footer', palette: 'indigo', font: 'baloo' } },
  { id: 'leftbar-olive-baloo', name: 'Dải bên trái · Ô liu · chữ Tròn dễ thương', spec: { layout: 'leftbar', palette: 'olive', font: 'baloo' } },
  { id: 'frame-gold-archivo', name: 'Khung viền · Đen vàng · chữ Archivo', spec: { layout: 'frame', palette: 'gold', font: 'archivo' } },
  { id: 'frame-slate-baloo', name: 'Khung viền · Ghi đá · chữ Tròn dễ thương', spec: { layout: 'frame', palette: 'slate', font: 'baloo' } },
  { id: 'split-clay-bvp', name: 'Chia nửa · Đất nung · chữ Be Vietnam', spec: { layout: 'split', palette: 'clay', font: 'bvp' } },
  { id: 'footer-mustard-montserrat', name: 'Chân màu · Mù tạt · chữ Montserrat', spec: { layout: 'footer', palette: 'mustard', font: 'montserrat' } },
  { id: 'footer-indigo-cormorant', name: 'Chân màu · Indigo · chữ Cormorant', spec: { layout: 'footer', palette: 'indigo', font: 'cormorant' } },
  { id: 'diagonal-forest-baloo', name: 'Mảng chéo · Rừng · chữ Tròn dễ thương', spec: { layout: 'diagonal', palette: 'forest', font: 'baloo' } },
  { id: 'frame-clay-archivo', name: 'Khung viền · Đất nung · chữ Archivo', spec: { layout: 'frame', palette: 'clay', font: 'archivo' } },
  { id: 'footer-clay-cormorant', name: 'Chân màu · Đất nung · chữ Cormorant', spec: { layout: 'footer', palette: 'clay', font: 'cormorant' } },
  { id: 'minimal-clay-baloo', name: 'Tối giản · Đất nung · chữ Tròn dễ thương', spec: { layout: 'minimal', palette: 'clay', font: 'baloo' } },
  { id: 'split-olive-playfair', name: 'Chia nửa · Ô liu · chữ Playfair', spec: { layout: 'split', palette: 'olive', font: 'playfair' } },
  { id: 'rightband-olive-manrope', name: 'Dải phải · logo tròn · Ô liu · chữ Manrope', spec: { layout: 'rightband', palette: 'olive', font: 'manrope' } },
  { id: 'dark-coral-archivo', name: 'Nền tối · San hô · chữ Archivo', spec: { layout: 'dark', palette: 'coral', font: 'archivo' } },
  { id: 'corner-burgundy-montserrat', name: 'Góc màu · Đỏ rượu · chữ Montserrat', spec: { layout: 'corner', palette: 'burgundy', font: 'montserrat' } },
  { id: 'wave-slate-playfair', name: 'Sóng đáy · Ghi đá · chữ Playfair', spec: { layout: 'wave', palette: 'slate', font: 'playfair' } },
]);

// ---------- nội dung ----------
export type CVData = Record<string, string>;
export interface CVField { key: string; label: string; ph?: string; hint?: string; half?: boolean }
export const CV_FIELDS: CVField[] = [
  { key: 'name', label: 'Họ tên', ph: 'Quốc Bảo', half: true },
  { key: 'title', label: 'Chức danh', ph: 'Giám đốc kinh doanh', half: true },
  { key: 'company', label: 'Công ty / thương hiệu', ph: 'CÔNG TY TNHH AN KHANG' },
  { key: 'phone', label: 'Điện thoại', ph: '0909 123 456', half: true },
  { key: 'email', label: 'Email', ph: 'quocbao@ankhang.vn', half: true },
  { key: 'website', label: 'Website', ph: 'ankhang.vn', half: true },
  { key: 'address', label: 'Địa chỉ', ph: '12 Nguyễn Huệ, Q.1, TP.HCM', half: true },
  { key: 'slogan', label: 'Slogan (mặt sau)', ph: 'Tận tâm cho từng sản phẩm' },
];
export const defaultCVData = (): CVData => ({
  name: 'Quốc Bảo', title: 'Giám đốc kinh doanh', company: 'CÔNG TY TNHH AN KHANG',
  phone: '0909 123 456', email: 'quocbao@ankhang.vn', website: 'ankhang.vn',
  address: '12 Nguyễn Huệ, Q.1, TP.HCM', slogan: 'Tận tâm cho từng sản phẩm',
});

// ---------- tiện ích ----------
const initials = (s: string) => (s || '').trim().split(/\s+/).filter(Boolean).slice(-2).map((w) => w[0]?.toUpperCase() || '').join('') || 'M';
// co cỡ chữ cho vừa bề rộng (ước lượng ~0.58em/kí tự cho sans) → tên/công ty dài không tràn
const fit = (text: string, max: number, size: number, factor = 0.6) => {
  const w = (text || '').length * size * factor;
  return w > max ? Math.max(size * 0.5, (max / ((text || '').length * factor))) : size;
};

// icon liên hệ (stroke, 24×24) — vẽ nhỏ cạnh mỗi dòng
const ICONS: Record<string, string> = {
  phone: 'M6.5 4h3l1.5 4-2 1.3a12 12 0 005.7 5.7L16 17l4 1.5v3a1.5 1.5 0 01-1.6 1.5C10 23 1 14 1 5.6A1.5 1.5 0 012.5 4z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18',
  pin: 'M12 22s7-6.7 7-12A7 7 0 005 10c0 5.3 7 12 7 12zM12 7.5A2.5 2.5 0 1012 12.5 2.5 2.5 0 0012 7.5z',
};
function Ico({ type, x, y, s, color }: { type: string; x: number; y: number; s: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s / 24})`} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[type]} />
    </g>
  );
}


// ---------- hoạ tiết phong cách ----------
const rad = (a: number) => (a * Math.PI) / 180;
const arcD = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  `M${cx + r * Math.cos(rad(a0))} ${cy + r * Math.sin(rad(a0))} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${cx + r * Math.cos(rad(a1))} ${cy + r * Math.sin(rad(a1))}`;
// vòng ensō nét bút lông: 1 nét đậm + 1 nét khô lệch nhẹ
function Enso({ cx, cy, r, c }: { cx: number; cy: number; r: number; c: string }) {
  return (
    <g fill="none" stroke={c} strokeLinecap="round">
      <path d={arcD(cx, cy, r, -70, 245)} strokeWidth={r * 0.14} opacity={0.88} />
      <path d={arcD(cx + 3, cy - 2, r * 0.95, -40, 200)} strokeWidth={r * 0.04} opacity={0.35} />
      <circle cx={cx + r * Math.cos(rad(245))} cy={cy + r * Math.sin(rad(245))} r={r * 0.05} fill={c} stroke="none" opacity={0.7} />
    </g>
  );
}
// gạch bông: 4 góc phần tư + thoi giữa — vẽ trọn trong ô, không cần clipPath
function TileCell({ x, y, s, c, bg }: { x: number; y: number; s: number; c: string; bg: string }) {
  const r = s * 0.24, cx = x + s / 2, cy = y + s / 2, d = s * 0.3;
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} fill={bg} />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} transform={`rotate(${a} ${cx} ${cy})`} d={`M${x} ${y} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + r} Z`} fill={c} />
      ))}
      <path d={`M${cx} ${cy - d} L${cx + d} ${cy} L${cx} ${cy + d} L${cx - d} ${cy} Z`} fill={c} />
      <circle cx={cx} cy={cy} r={s * 0.12} fill={bg} />
      <circle cx={cx} cy={cy} r={s * 0.05} fill={c} />
      {[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy], i) => <circle key={i} cx={cx + dx * s * 0.4} cy={cy + dy * s * 0.4} r={s * 0.035} fill={c} />)}
      <rect x={x} y={y} width={s} height={s} fill="none" stroke={c} strokeWidth={1} opacity={0.3} />
    </g>
  );
}
function TileField({ x0, y0, x1, y1, s, c, bg }: { x0: number; y0: number; x1: number; y1: number; s: number; c: string; bg: string }) {
  const cells: ReactNode[] = [];
  for (let y = y0, j = 0; y < y1; y += s, j++) for (let x = x0, i = 0; x < x1; x += s, i++) cells.push(<TileCell key={`${i}-${j}`} x={x} y={y} s={s} c={c} bg={bg} />);
  return <g>{cells}</g>;
}
function Cat({ cx, cy, r, c, ink, blush }: { cx: number; cy: number; r: number; c: string; ink: string; blush: string }) {
  return (
    <g>
      <path d={`M${cx - r * 0.88} ${cy - r * 0.2} L${cx - r * 0.72} ${cy - r * 1.08} L${cx - r * 0.18} ${cy - r * 0.72} Z`} fill={c} />
      <path d={`M${cx + r * 0.88} ${cy - r * 0.2} L${cx + r * 0.72} ${cy - r * 1.08} L${cx + r * 0.18} ${cy - r * 0.72} Z`} fill={c} />
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.84} fill={c} />
      <circle cx={cx - r * 0.36} cy={cy - r * 0.06} r={r * 0.09} fill={ink} />
      <circle cx={cx + r * 0.36} cy={cy - r * 0.06} r={r * 0.09} fill={ink} />
      <ellipse cx={cx - r * 0.58} cy={cy + r * 0.22} rx={r * 0.15} ry={r * 0.09} fill={blush} opacity={0.75} />
      <ellipse cx={cx + r * 0.58} cy={cy + r * 0.22} rx={r * 0.15} ry={r * 0.09} fill={blush} opacity={0.75} />
      <path d={`M${cx - r * 0.14} ${cy + r * 0.12} q${r * 0.07} ${r * 0.11} ${r * 0.14} 0 q${r * 0.07} ${r * 0.11} ${r * 0.14} 0`} fill="none" stroke={ink} strokeWidth={r * 0.05} strokeLinecap="round" />
    </g>
  );
}
const sparkD = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;
const burstD = (cx: number, cy: number, r: number, n = 12, k = 0.72) =>
  Array.from({ length: n * 2 }, (_, i) => { const rr = i % 2 ? r * k : r, a = (Math.PI * i) / n - Math.PI / 2; return `${i ? 'L' : 'M'}${cx + rr * Math.cos(a)} ${cy + rr * Math.sin(a)}`; }).join(' ') + 'Z';
// đốm giấy kraft (cố định theo chỉ số → render ổn định)
const speck = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
function Stamp({ cx, cy, r, c, text, font, weight }: { cx: number; cy: number; r: number; c: string; text: string; font: string; weight: number }) {
  return (
    <g transform={`rotate(-12 ${cx} ${cy})`} opacity={0.85}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={c} strokeWidth={r * 0.06} />
      <circle cx={cx} cy={cy} r={r * 0.8} fill="none" stroke={c} strokeWidth={r * 0.025} />
      {Array.from({ length: 16 }, (_, i) => { const a = (Math.PI * 2 * i) / 16; return <circle key={i} cx={cx + r * 0.9 * Math.cos(a)} cy={cy + r * 0.9 * Math.sin(a)} r={r * 0.025} fill={c} />; })}
      <line x1={cx - r * 0.5} y1={cy + r * 0.34} x2={cx + r * 0.5} y2={cy + r * 0.34} stroke={c} strokeWidth={r * 0.03} />
      <line x1={cx - r * 0.5} y1={cy - r * 0.42} x2={cx + r * 0.5} y2={cy - r * 0.42} stroke={c} strokeWidth={r * 0.03} />
      <text x={cx} y={cy + r * 0.2} textAnchor="middle" fontFamily={font} fontWeight={weight} fontSize={r * 0.6} fill={c}>{text}</text>
    </g>
  );
}

// ---------- SVG danh thiếp ----------
export function CardVisitSvg({ spec, data, side = 'front', bleed = false, style }: {
  spec: CVSpec; data: CVData; side?: 'front' | 'back'; bleed?: boolean; style?: CSSProperties;
}) {
  const sz = cvSize(spec.size);
  const W = sz.wMm * 10, H = sz.hMm * 10;
  const b = bleed ? CV_BLEED_MM * 10 : 0;
  const p = cvPalette(spec.palette);
  const f = cvFont(spec.font);
  const disp = `"${f.family}"`;
  const vb = `${-b} ${-b} ${W + b * 2} ${H + b * 2}`;

  const contact = [
    data.phone && { t: 'phone', v: data.phone },
    data.email && { t: 'mail', v: data.email },
    data.website && { t: 'globe', v: data.website },
    data.address && { t: 'pin', v: data.address },
  ].filter(Boolean) as { t: string; v: string }[];

  // nền (tràn ra bleed): bg bao phủ cả vùng lề xén
  const bgRect = (fill: string) => <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={fill} />;

  const ContactList = ({ x, y, color, iconColor }: { x: number; y: number; color: string; iconColor: string }) => {
    const lh = Math.min(42, (H * 0.5) / Math.max(contact.length, 1));
    const fs = Math.min(21, lh * 0.52);
    return (
      <g fontFamily={`"${BODY}"`} fontWeight={500} fontSize={fs} fill={color}>
        {contact.map((c, i) => (
          <g key={c.t} transform={`translate(${x} ${y + i * lh})`}>
            <Ico type={c.t} x={0} y={-fs * 0.82} s={fs * 1.05} color={iconColor} />
            <text x={fs * 1.5} y={0}>{c.v}</text>
          </g>
        ))}
      </g>
    );
  };

  let body: ReactNode = null;
  const fitF = (t: string, max: number, size: number) => fit(t, max, size, f.k ?? 0.6);
  const Seal = ({ x, y, s }: { x: number; y: number; s: number }) => (
    <g>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.08} fill={p.accent} />
      <rect x={x + s * 0.08} y={y + s * 0.08} width={s * 0.84} height={s * 0.84} rx={s * 0.05} fill="none" stroke={p.onAccent} strokeWidth={s * 0.03} />
      <text x={x + s / 2} y={y + s * 0.66} textAnchor="middle" fontFamily={'"Mansalva"'} fontSize={s * 0.48} fill={p.onAccent}>{initials(data.name || data.company)}</text>
    </g>
  );

  if (side === 'back' && STYLED.has(spec.layout)) {
    // Mặt sau theo phong cách: giữ hoạ tiết mặt trước + tên công ty, slogan, website ở giữa
    const L = spec.layout, ini = initials(data.name || data.company);
    const c2 = p.acc2 || p.accent, c3 = p.acc3 || p.ink;
    let deco: ReactNode = null, txt = p.ink, txt2 = p.sub, panel: ReactNode = null, cy = H * 0.66, bg = p.paper;
    if (L === 'thuphap') {
      deco = <><Enso cx={W / 2} cy={H * 0.38} r={H * 0.24} c={p.ink} /><Seal x={W / 2 - H * 0.08} y={H * 0.3} s={H * 0.16} /></>;
      cy = H * 0.76;
    } else if (L === 'gachbong') {
      const s = (H + b * 2) / 4;
      deco = <TileField x0={-b} y0={-b} x1={W + b} y1={H + b} s={s} c={p.accent} bg={p.paper} />;
      panel = <><rect x={W * 0.14} y={H * 0.22} width={W * 0.72} height={H * 0.56} rx={10} fill={p.paper} stroke={p.accent} strokeWidth={5} /><rect x={W * 0.14 + 10} y={H * 0.22 + 10} width={W * 0.72 - 20} height={H * 0.56 - 20} rx={6} fill="none" stroke={p.accent} strokeWidth={1.5} /></>;
      cy = H * 0.46;
    } else if (L === 'retro') {
      const sw = H * 0.075;
      deco = <>{[p.accent, c2, c3].map((c, i) => <circle key={i} cx={W / 2} cy={H + b} r={H * 0.4 - i * sw * 1.15} fill="none" stroke={c} strokeWidth={sw} />)}<rect x={18} y={18} width={W - 36} height={H - 36} rx={26} fill="none" stroke={p.ink} strokeWidth={5} /></>;
      cy = H * 0.3;
    } else if (L === 'kawaii') {
      bg = p.accent; txt = p.onAccent; txt2 = p.onAccent;
      deco = <><circle cx={W * 0.1} cy={H * 0.18} r={14} fill={c2} /><circle cx={W * 0.9} cy={H * 0.84} r={18} fill={c3} /><circle cx={W * 0.86} cy={H * 0.14} r={9} fill={p.paper} opacity={0.6} /><path d={sparkD(W * 0.14, H * 0.8, 16)} fill={p.paper} /><Cat cx={W / 2} cy={H * 0.34} r={74} c={p.paper} ink={p.ink} blush={c2} /></>;
      cy = H * 0.7;
    } else if (L === 'brutal') {
      bg = '#111'; txt = p.paper; txt2 = '#FFFFFF';
      deco = <><path d={burstD(W * 0.82, H * 0.26, 62)} fill={p.paper} stroke="#FFFFFF" strokeWidth={4} /><rect x={20} y={20} width={W - 40} height={H - 40} fill="none" stroke={p.paper} strokeWidth={8} /></>;
      cy = H * 0.52;
    } else if (L === 'kraft') {
      deco = <>{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={speck(i + 3) * W} cy={speck(i + 51) * H} r={1 + speck(i + 9) * 2.2} fill={p.ink} opacity={0.12} />)}<rect x={22} y={22} width={W - 44} height={H - 44} fill="none" stroke={p.ink} strokeWidth={2} strokeDasharray="10 7" opacity={0.7} /><Stamp cx={W / 2} cy={H * 0.36} r={H * 0.19} c={p.accent} text={ini} font={disp} weight={f.weight} /></>;
      cy = H * 0.72;
    }
    const comp = L === 'retro' || L === 'brutal' ? (data.company || '').toUpperCase() : data.company || '';
    body = (
      <>
        {bgRect(bg)}
        {deco}
        {panel}
        <g textAnchor="middle">
          {comp && <text x={W / 2} y={cy} fontFamily={disp} fontWeight={f.weight} fontSize={fitF(comp, W * (panel ? 0.62 : 0.8), L === 'thuphap' ? 40 : 30)} fill={txt}>{comp}</text>}
          {data.slogan && <text x={W / 2} y={cy + 36} fontFamily={`"${BODY}"`} fontWeight={500} fontStyle="italic" fontSize={fit(data.slogan, W * (panel ? 0.6 : 0.78), 18)} fill={txt2} opacity={0.9}>{data.slogan}</text>}
          {data.website && <text x={W / 2} y={cy + 66} fontFamily={`"${BODY}"`} fontWeight={700} fontSize={16} fill={L === 'brutal' ? p.paper : L === 'kawaii' ? p.onAccent : p.accent} letterSpacing={1}>{data.website}</text>}
        </g>
      </>
    );
  } else if (side === 'back') {
    // Mặt sau: nền accent, initials + công ty + slogan + website — thương hiệu gọn
    const dark = p.id === 'gold';
    body = (
      <>
        {bgRect(dark ? p.paper : p.accent)}
        <g textAnchor="middle" fontFamily={disp}>
          <circle cx={W / 2} cy={H * 0.33} r={H * 0.13} fill="none" stroke={dark ? p.accent : p.onAccent} strokeWidth={3} opacity={0.9} />
          <text x={W / 2} y={H * 0.33 + H * 0.05} fontWeight={f.weight} fontSize={H * 0.13} fill={dark ? p.accent : p.onAccent}>{initials(data.name || data.company)}</text>
          <text x={W / 2} y={H * 0.62} fontWeight={f.weight} fontSize={fit(data.company || '', W * 0.82, 30)} fill={dark ? p.ink : p.onAccent}>{data.company}</text>
          {data.slogan && <text x={W / 2} y={H * 0.74} fontFamily={`"${BODY}"`} fontWeight={500} fontStyle="italic" fontSize={19} fill={dark ? p.sub : p.onAccent} opacity={0.85}>{data.slogan}</text>}
          {data.website && <text x={W / 2} y={H * 0.88} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={18} fill={dark ? p.accent : p.onAccent} letterSpacing={1}>{data.website}</text>}
        </g>
      </>
    );
  } else if (spec.layout === 'leftbar') {
    const barW = W * 0.34;
    body = (
      <>
        {bgRect(p.paper)}
        <rect x={-b} y={-b} width={barW + b} height={H + b * 2} fill={p.accent} />
        <g textAnchor="middle">
          <text x={barW / 2} y={H / 2 - 6} fontFamily={disp} fontWeight={f.weight} fontSize={barW * 0.42} fill={p.onAccent}>{initials(data.name || data.company)}</text>
          {data.company && <text x={barW / 2} y={H * 0.78} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(data.company, barW * 0.84, 14)} fill={p.onAccent} opacity={0.85}>{data.company}</text>}
        </g>
        <g transform={`translate(${barW + 40} ${H * 0.3})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W - barW - 70, 46)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={34} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={19} fill={p.accent} letterSpacing={0.5}>{data.title}</text>}
        </g>
        <ContactList x={barW + 40} y={H * 0.62} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'split') {
    const topH = H * 0.42;
    body = (
      <>
        {bgRect(p.paper)}
        <rect x={-b} y={-b} width={W + b * 2} height={topH + b} fill={p.accent} />
        <g transform={`translate(${W * 0.5} ${topH * 0.56})`} textAnchor="middle">
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.86, 44)} fill={p.onAccent}>{data.name}</text>
          {data.title && <text y={30} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={18} fill={p.onAccent} opacity={0.9}>{data.title}</text>}
        </g>
        {data.company && <text x={W * 0.5} y={topH + 46} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.company, W * 0.8, 24)} fill={p.ink}>{data.company}</text>}
        <ContactList x={W * 0.16} y={topH + 92} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'centered') {
    body = (
      <>
        {bgRect(p.paper)}
        <g textAnchor="middle" transform={`translate(${W / 2} 0)`}>
          <text y={H * 0.33} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.8, 48)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={H * 0.33 + 32} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={18} fill={p.accent} letterSpacing={2}>{(data.title || '').toUpperCase()}</text>}
          <line x1={-W * 0.14} y1={H * 0.49} x2={W * 0.14} y2={H * 0.49} stroke={p.accent} strokeWidth={2.5} />
          {data.company && <text y={H * 0.6} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.company, W * 0.72, 22)} fill={p.sub}>{data.company}</text>}
        </g>
        <g fontFamily={`"${BODY}"`} fontWeight={500} fontSize={16} fill={p.sub} textAnchor="middle">
          {[data.phone, data.email, data.website].filter(Boolean).map((v, i, a) => (
            <text key={i} x={W / 2} y={H * 0.76 + i * 26}>{v}</text>
          ))}
        </g>
      </>
    );
  } else if (spec.layout === 'minimal') {
    body = (
      <>
        {bgRect(p.paper)}
        <g transform={`translate(44 ${H * 0.34})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.7, 44)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={32} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={18} fill={p.sub}>{data.title}{data.company ? `, ${data.company}` : ''}</text>}
        </g>
        <rect x={44} y={H * 0.56} width={W * 0.08} height={6} fill={p.accent} />
        <ContactList x={44} y={H * 0.68} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'corner') {
    body = (
      <>
        {bgRect(p.paper)}
        <path d={`M${-b} ${-b} L${W * 0.42} ${-b} L${-b} ${H * 0.5} Z`} fill={p.accent} />
        <path d={`M${W + b} ${H + b} L${W * 0.58} ${H + b} L${W + b} ${H * 0.5} Z`} fill={p.accent} opacity={0.18} />
        <g transform={`translate(44 ${H * 0.4})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.72, 44)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={32} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={18} fill={p.accent}>{data.title}</text>}
          {data.company && <text y={60} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={16} fill={p.sub}>{data.company}</text>}
        </g>
        <ContactList x={44} y={H * 0.74} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'rightband') {
    const bw = W * 0.3, bx = W - bw;
    body = (
      <>
        {bgRect(p.paper)}
        <rect x={bx} y={-b} width={bw + b} height={H + b * 2} fill={p.accent} />
        <circle cx={bx + bw / 2} cy={H * 0.42} r={bw * 0.3} fill="none" stroke={p.onAccent} strokeWidth={3} />
        <text x={bx + bw / 2} y={H * 0.42 + bw * 0.11} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={bw * 0.3} fill={p.onAccent}>{initials(data.name || data.company)}</text>
        {data.company && <text x={bx + bw / 2} y={H * 0.8} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(data.company, bw * 0.84, 14)} fill={p.onAccent} opacity={0.9}>{data.company}</text>}
        <g transform={`translate(44 ${H * 0.3})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', bx - 80, 44)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={32} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={17} fill={p.accent} letterSpacing={1}>{(data.title || '').toUpperCase()}</text>}
        </g>
        <ContactList x={44} y={H * 0.6} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'wave') {
    const wy = H * 0.8;
    body = (
      <>
        {bgRect(p.paper)}
        <path d={`M${-b} ${wy} Q${W * 0.25} ${wy - 40} ${W * 0.5} ${wy} T${W + b} ${wy - 10} V${H + b} H${-b} Z`} fill={p.accent} />
        <path d={`M${-b} ${wy - 18} Q${W * 0.25} ${wy - 58} ${W * 0.5} ${wy - 18} T${W + b} ${wy - 28}`} fill="none" stroke={p.accent} strokeWidth={2} opacity={0.4} />
        <g transform={`translate(44 ${H * 0.24})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.7, 44)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={30} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={17} fill={p.accent}>{data.title}{data.company ? ` · ${data.company}` : ''}</text>}
        </g>
        <ContactList x={44} y={H * 0.46} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'frame') {
    const i1 = 22, i2 = 32;
    body = (
      <>
        {bgRect(p.paper)}
        <rect x={i1} y={i1} width={W - i1 * 2} height={H - i1 * 2} fill="none" stroke={p.accent} strokeWidth={3} />
        <rect x={i2} y={i2} width={W - i2 * 2} height={H - i2 * 2} fill="none" stroke={p.accent} strokeWidth={1} />
        <g textAnchor="middle">
          {data.company && <text x={W / 2} y={H * 0.25} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(data.company.toUpperCase(), W * 0.7, 15)} letterSpacing={3} fill={p.accent}>{data.company.toUpperCase()}</text>}
          <text x={W / 2} y={H * 0.45} fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.72, 46)} fill={p.ink}>{data.name}</text>
          {data.title && <text x={W / 2} y={H * 0.45 + 30} fontFamily={`"${BODY}"`} fontWeight={500} fontStyle="italic" fontSize={17} fill={p.sub}>{data.title}</text>}
          <path d={`M${W / 2 - 6} ${H * 0.62}l6 -6l6 6l-6 6z`} fill={p.accent} />
          <text x={W / 2} y={H * 0.76} fontFamily={`"${BODY}"`} fontWeight={500} fontSize={fit([data.phone, data.email].filter(Boolean).join('   ·   '), W * 0.8, 16, 0.55)} fill={p.sub}>{[data.phone, data.email].filter(Boolean).join('   ·   ')}</text>
          <text x={W / 2} y={H * 0.84} fontFamily={`"${BODY}"`} fontWeight={500} fontSize={fit([data.website, data.address].filter(Boolean).join('   ·   '), W * 0.8, 15, 0.55)} fill={p.sub}>{[data.website, data.address].filter(Boolean).join('   ·   ')}</text>
        </g>
      </>
    );
  } else if (spec.layout === 'diagonal') {
    body = (
      <>
        {bgRect(p.paper)}
        <path d={`M${W * 0.62} ${-b} H${W + b} V${H + b} H${W * 0.84} Z`} fill={p.accent} />
        <path d={`M${W * 0.56} ${-b} H${W * 0.6} L${W * 0.82} ${H + b} H${W * 0.78} Z`} fill={p.accent} opacity={0.35} />
        <text x={W * 0.9} y={H * 0.56} textAnchor="middle" fontFamily={disp} fontWeight={f.weight} fontSize={H * 0.16} fill={p.onAccent}>{initials(data.name || data.company)}</text>
        <g transform={`translate(44 ${H * 0.3})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.5, 44)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={30} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={17} fill={p.accent}>{data.title}</text>}
          {data.company && <text y={56} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(data.company, W * 0.5, 15)} fill={p.sub}>{data.company}</text>}
        </g>
        <ContactList x={44} y={H * 0.66} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'monogram') {
    const ini = initials(data.name || data.company).charAt(0);
    body = (
      <>
        {bgRect(p.paper)}
        <text x={W - 50} y={H * 0.78} textAnchor="end" fontFamily={disp} fontWeight={f.weight} fontSize={H * 0.72} fill={p.accent} opacity={0.12}>{ini}</text>
        <rect x={44} y={H * 0.16} width={46} height={4} fill={p.accent} />
        <g transform={`translate(44 ${H * 0.36})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.66, 46)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={30} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={17} fill={p.accent} letterSpacing={1}>{(data.title || '').toUpperCase()}</text>}
          {data.company && <text y={56} fontFamily={`"${BODY}"`} fontWeight={500} fontSize={fit(data.company, W * 0.6, 15)} fill={p.sub}>{data.company}</text>}
        </g>
        <ContactList x={44} y={H * 0.7} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'footer') {
    const fy = H * 0.66;
    const row = [data.phone, data.email, data.website].filter(Boolean).join('   |   ');
    body = (
      <>
        {bgRect(p.paper)}
        <rect x={-b} y={fy} width={W + b * 2} height={H - fy + b} fill={p.accent} />
        <rect x={-b} y={fy - 8} width={W + b * 2} height={3} fill={p.accent} opacity={0.5} />
        <g transform={`translate(44 ${H * 0.28})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.6, 44)} fill={p.ink}>{data.name}</text>
          {data.title && <text y={30} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={17} fill={p.accent}>{data.title}</text>}
        </g>
        {data.company && <text x={W - 44} y={H * 0.28} textAnchor="end" fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.company, W * 0.32, 18)} fill={p.sub}>{data.company}</text>}
        <text x={W / 2} y={fy + (H - fy) * 0.45} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(row, W * 0.86, 17, 0.55)} fill={p.onAccent}>{row}</text>
        {data.address && <text x={W / 2} y={fy + (H - fy) * 0.75} textAnchor="middle" fontFamily={`"${BODY}"`} fontWeight={500} fontSize={fit(data.address, W * 0.8, 15, 0.55)} fill={p.onAccent} opacity={0.9}>{data.address}</text>}
      </>
    );
  } else if (spec.layout === 'thuphap') {
    const ex = W * 0.78, ey = H * 0.42, er = H * 0.29, ss = er * 0.62;
    body = (
      <>
        {bgRect(p.paper)}
        <Enso cx={ex} cy={ey} r={er} c={p.ink} />
        <Seal x={ex - ss / 2} y={ey - ss / 2} s={ss} />
        <text x={44} y={H * 0.36} fontFamily={disp} fontWeight={f.weight} fontSize={fitF(data.name || '', W * 0.54, 66)} fill={p.ink}>{data.name}</text>
        {data.title && <text x={46} y={H * 0.36 + 42} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={18} fill={p.accent} letterSpacing={1}>{data.title}</text>}
        {data.company && <text x={46} y={H * 0.36 + 70} fontFamily={`"${BODY}"`} fontWeight={500} fontSize={fit(data.company, W * 0.52, 15)} fill={p.sub}>{data.company}</text>}
        <path d={`M44 ${H * 0.58} q60 -7 150 -2`} stroke={p.ink} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.75} />
        <ContactList x={46} y={H * 0.7} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'gachbong') {
    const sw = W * 0.24, s = (sw + b) / 2, x0 = sw + 40;
    body = (
      <>
        {bgRect(p.paper)}
        <TileField x0={-b} y0={-b} x1={sw} y1={H + b} s={s} c={p.accent} bg={p.paper} />
        <rect x={sw} y={-b} width={6} height={H + b * 2} fill={p.accent} />
        <rect x={sw + 12} y={-b} width={2} height={H + b * 2} fill={p.accent} opacity={0.6} />
        {data.company && <text x={x0} y={H * 0.2} fontFamily={`"${BODY}"`} fontWeight={700} fontSize={fit(data.company.toUpperCase(), W - x0 - 44, 14)} letterSpacing={2.5} fill={p.accent}>{data.company.toUpperCase()}</text>}
        <text x={x0} y={H * 0.42} fontFamily={disp} fontWeight={f.weight} fontSize={fitF(data.name || '', W - x0 - 50, 46)} fill={p.ink}>{data.name}</text>
        {data.title && <text x={x0} y={H * 0.42 + 32} fontFamily={`"${BODY}"`} fontWeight={500} fontStyle="italic" fontSize={18} fill={p.sub}>{data.title}</text>}
        {[0, 1, 2].map((i) => <path key={i} d={`M${x0 + 6 + i * 22} ${H * 0.565}l6 -6l6 6l-6 6z`} fill={p.accent} opacity={1 - i * 0.3} />)}
        <ContactList x={x0} y={H * 0.69} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'retro') {
    const c2 = p.acc2 || p.accent, c3 = p.acc3 || p.ink, rr = H * 0.5, sw = H * 0.075;
    body = (
      <>
        {bgRect(p.paper)}
        {[p.accent, c2, c3].map((c, i) => <circle key={i} cx={W + b} cy={H + b} r={rr - i * sw * 1.15} fill="none" stroke={c} strokeWidth={sw} />)}
        <circle cx={W + b} cy={H + b} r={rr - 3 * sw * 1.15 + sw * 0.2} fill={p.accent} opacity={0.18} />
        <rect x={18} y={18} width={W - 36} height={H - 36} rx={26} fill="none" stroke={p.ink} strokeWidth={5} />
        {data.company && <text x={46} y={H * 0.2} fontFamily={`"${BODY}"`} fontWeight={800} fontSize={fit(data.company.toUpperCase(), W * 0.62, 14)} letterSpacing={2} fill={c3}>{data.company.toUpperCase()}</text>}
        <text x={44} y={H * 0.38} fontFamily={disp} fontWeight={f.weight} fontSize={fitF((data.name || '').toUpperCase(), W * 0.6, 40)} fill={p.ink}>{(data.name || '').toUpperCase()}</text>
        {[p.accent, c2, c3].map((c, i) => <rect key={i} x={46} y={H * 0.44 + i * 9} width={150 - i * 30} height={6} rx={3} fill={c} />)}
        {data.title && <text x={46} y={H * 0.44 + 54} fontFamily={`"${BODY}"`} fontWeight={700} fontSize={18} fill={p.accent}>{data.title}</text>}
        <ContactList x={46} y={H * 0.7} color={p.sub} iconColor={c3} />
      </>
    );
  } else if (spec.layout === 'kawaii') {
    const c2 = p.acc2 || p.accent, c3 = p.acc3 || p.accent;
    const ttl = data.title || '';
    const tfs = fit(ttl, W * 0.5, 16, 0.56), pw = ttl.length * tfs * 0.56 + 34;
    const dots: [number, number, number, string][] = [[0.06, 0.1, 9, c2], [0.94, 0.88, 12, c3], [0.6, 0.08, 7, c3], [0.97, 0.52, 8, p.accent], [0.04, 0.93, 10, p.accent], [0.7, 0.94, 7, c2]];
    body = (
      <>
        {bgRect(p.paper)}
        <rect x={26} y={26} width={W - 52} height={H - 52} rx={44} fill="none" stroke={p.accent} strokeWidth={3} strokeDasharray="12 9" />
        {dots.map(([x, y, r, c], i) => <circle key={i} cx={W * x} cy={H * y} r={r} fill={c} opacity={0.85} />)}
        <Cat cx={W - 150} cy={H * 0.36} r={72} c={p.accent} ink={p.ink} blush={c2} />
        <path d={sparkD(W - 250, H * 0.2, 16)} fill={c2} />
        <path d={sparkD(W - 70, H * 0.64, 12)} fill={c3} />
        <text x={60} y={H * 0.37} fontFamily={disp} fontWeight={f.weight} fontSize={fitF(data.name || '', W * 0.56, 52)} fill={p.ink}>{data.name}</text>
        {ttl && <rect x={60} y={H * 0.37 + 16} width={pw} height={tfs + 16} rx={(tfs + 16) / 2} fill={p.accent} />}
        {ttl && <text x={60 + 17} y={H * 0.37 + 16 + tfs + 3} fontFamily={`"${BODY}"`} fontWeight={700} fontSize={tfs} fill={p.onAccent}>{ttl}</text>}
        {data.company && <text x={62} y={H * 0.37 + 16 + tfs + 44} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(data.company, W * 0.56, 15)} fill={p.sub}>{data.company}</text>}
        <ContactList x={62} y={H * 0.62} color={p.sub} iconColor={p.accent} />
      </>
    );
  } else if (spec.layout === 'brutal') {
    const c2 = p.acc2 || '#FF5A36', bx = 44, by = H * 0.12, bw = W * 0.62, bh = H * 0.27;
    const nm = (data.name || '').toUpperCase();
    body = (
      <>
        {bgRect(p.paper)}
        <rect x={20} y={20} width={W - 40} height={H - 40} fill="none" stroke="#111" strokeWidth={8} />
        <path d={burstD(W - 140, H * 0.32, 78)} fill={c2} stroke="#111" strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${W - 168} ${H * 0.32} h48 m-16 -16 l16 16 l-16 16`} stroke="#111" strokeWidth={8} fill="none" strokeLinecap="square" />
        <rect x={bx + 12} y={by + 12} width={bw} height={bh} fill="#111" />
        <rect x={bx} y={by} width={bw} height={bh} fill="#FFFFFF" stroke="#111" strokeWidth={5} />
        <text x={bx + 22} y={by + bh * 0.66} fontFamily={disp} fontWeight={f.weight} fontSize={fitF(nm, bw - 44, 56)} fill="#111">{nm}</text>
        {data.title && <text x={46} y={by + bh + 52} fontFamily={`"${BODY}"`} fontWeight={800} fontSize={18} fill="#111" letterSpacing={1.5}>{(data.title || '').toUpperCase()}</text>}
        {data.company && <text x={46} y={by + bh + 78} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={fit(data.company, W * 0.6, 15)} fill="#111">{data.company}</text>}
        <ContactList x={46} y={H * 0.66} color="#111" iconColor="#111" />
      </>
    );
  } else if (spec.layout === 'kraft') {
    const sr = H * 0.2;
    body = (
      <>
        {bgRect(p.paper)}
        {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={speck(i) * W} cy={speck(i + 99) * H} r={1 + speck(i + 7) * 2.2} fill={p.ink} opacity={0.12} />)}
        <rect x={22} y={22} width={W - 44} height={H - 44} fill="none" stroke={p.ink} strokeWidth={2} strokeDasharray="10 7" opacity={0.7} />
        <path d={`M${-b} ${H * 0.16} L${W * 0.2} ${-b}`} stroke={p.sub} strokeWidth={3} opacity={0.6} />
        <path d={`M${-b} ${H * 0.2} L${W * 0.24} ${-b}`} stroke={p.sub} strokeWidth={2} opacity={0.45} />
        <Stamp cx={W - 160} cy={H * 0.4} r={sr} c={p.accent} text={initials(data.name || data.company)} font={disp} weight={f.weight} />
        <text x={50} y={H * 0.38} fontFamily={disp} fontWeight={f.weight} fontSize={fitF(data.name || '', W * 0.56, 50)} fill={p.ink}>{data.name}</text>
        {data.title && <text x={52} y={H * 0.38 + 32} fontFamily={`"${BODY}"`} fontWeight={500} fontStyle="italic" fontSize={18} fill={p.sub}>{data.title}</text>}
        {data.company && <text x={52} y={H * 0.38 + 60} fontFamily={`"${BODY}"`} fontWeight={700} fontSize={fit(data.company.toUpperCase(), W * 0.54, 14)} letterSpacing={2} fill={p.accent}>{data.company.toUpperCase()}</text>}
        <line x1={52} y1={H * 0.6} x2={220} y2={H * 0.6} stroke={p.ink} strokeWidth={2} strokeDasharray="4 5" />
        <ContactList x={52} y={H * 0.7} color={p.ink} iconColor={p.accent} />
      </>
    );
  } else { // dark
    body = (
      <>
        {bgRect('#14171D')}
        <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill="none" stroke={p.accent} strokeWidth={2} opacity={0.5} transform="translate(0 0)" />
        <g transform={`translate(44 ${H * 0.36})`}>
          <text fontFamily={disp} fontWeight={f.weight} fontSize={fit(data.name || '', W * 0.72, 46)} fill="#F6F5F1">{data.name}</text>
          {data.title && <text y={34} fontFamily={`"${BODY}"`} fontWeight={600} fontSize={18} fill={p.accent} letterSpacing={1}>{(data.title || '').toUpperCase()}</text>}
          {data.company && <text y={62} fontFamily={`"${BODY}"`} fontWeight={500} fontSize={16} fill="#AEB2BC">{data.company}</text>}
        </g>
        <ContactList x={44} y={H * 0.74} color="#C7CAD2" iconColor={p.accent} />
      </>
    );
  }

  return (
    <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" style={style} preserveAspectRatio="xMidYMid meet">
      {body}
    </svg>
  );
}
