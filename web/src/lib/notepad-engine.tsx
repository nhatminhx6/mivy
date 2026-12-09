'use client';
// Giấy note in logo: giấy note dán (sticky, cả dáng bế), sổ note xé (có bìa), hộp giấy note vuông (in 4 mặt hông), bộ sticky
// bìa cứng (nhiều cỡ + flag). 1 engine SVG = LOẠI × BỐ CỤC × MÀU × FONT × KẺ DÒNG → render code 100%, chữ đo thật + tự co.
// Đơn vị: 10 = 1mm. Màu giấy note là GIẤY (không in nền) — bản in chỉ có mực.

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';
import { printPageDims, drawPrintPage } from './print-export';
import { selfContainedSvg, svgToCanvas } from './svg-export';

const U = 10; // đơn vị / mm
export const NP_BLEED_MM = 2;

// ---------- loại ----------
export type NPKind = 'sticky' | 'pad' | 'cube' | 'set';
export const NP_KINDS: { id: NPKind; name: string; sub: string }[] = [
  { id: 'sticky', name: 'Giấy note dán', sub: 'Sticky 76×76, 76×51, bế hình' },
  { id: 'pad', name: 'Sổ note xé', sub: 'A6 / A5 · gáy keo · có bìa' },
  { id: 'cube', name: 'Hộp note vuông', sub: '9×9×9 cm · in 4 mặt hông' },
  { id: 'set', name: 'Bộ sticky bìa cứng', sub: 'Nhiều cỡ + flag đánh dấu' },
];

// ---------- dáng giấy note dán ----------
export type NPShape = 'sq' | 'rect' | 'circle' | 'bubble' | 'shirt' | 'house';
export const NP_SHAPES: { id: NPShape; name: string; wMm: number; hMm: number }[] = [
  { id: 'sq', name: 'Vuông 76×76', wMm: 76, hMm: 76 },
  { id: 'rect', name: 'Chữ nhật 76×51', wMm: 76, hMm: 51 },
  { id: 'circle', name: 'Tròn Ø76', wMm: 76, hMm: 76 },
  { id: 'bubble', name: 'Bong bóng chat', wMm: 76, hMm: 68 },
  { id: 'shirt', name: 'Hình áo', wMm: 76, hMm: 72 },
  { id: 'house', name: 'Hình ngôi nhà', wMm: 76, hMm: 76 },
];
export const npShape = (id: NPShape) => NP_SHAPES.find((s) => s.id === id) || NP_SHAPES[0];

export const NP_PAD_SIZES: { id: 'a6' | 'a5'; name: string; wMm: number; hMm: number }[] = [
  { id: 'a6', name: 'A6 105×148', wMm: 105, hMm: 148 },
  { id: 'a5', name: 'A5 148×210', wMm: 148, hMm: 210 },
];
export const CUBE_MM = 90;
export const SET = { wMm: 90, hMm: 120, spineMm: 4 }; // bìa bộ sticky (gập đôi)
export const SET_PADS = [{ id: 'big', wMm: 76, hMm: 51 }, { id: 'small', wMm: 51, hMm: 38 }] as const;
export const FLAG = { wMm: 12, hMm: 44, gapMm: 3, n: 5 };

// ---------- màu giấy (giấy note = giấy màu, không in) ----------
export const NP_PAPERS: { id: string; name: string; hex: string }[] = [
  { id: 'yellow', name: 'Vàng cổ điển', hex: '#FFF0A3' },
  { id: 'pink', name: 'Hồng', hex: '#FFD6DF' },
  { id: 'mint', name: 'Xanh mint', hex: '#D2F2E3' },
  { id: 'blue', name: 'Xanh dương', hex: '#D3E7FF' },
  { id: 'orange', name: 'Cam đào', hex: '#FFDDB8' },
  { id: 'white', name: 'Trắng', hex: '#FFFFFF' },
];
export const npPaper = (id: string) => NP_PAPERS.find((p) => p.id === id) || NP_PAPERS[0];
export const FLAG_COLORS = ['#FF8A80', '#FFD54F', '#81C784', '#64B5F6', '#BA68C8'];

// ---------- màu mực ----------
export interface NPPalette { id: string; name: string; ink: string; accent: string; soft: string }
export const NP_PALETTES: NPPalette[] = [
  { id: 'navy', name: 'Navy', ink: '#1F3A68', accent: '#3B6FD8', soft: '#E7EEF9' },
  { id: 'bank', name: 'Đỏ đô', ink: '#9E1B32', accent: '#D4A23A', soft: '#F8E7EA' },
  { id: 'green', name: 'Xanh lá', ink: '#1E6B47', accent: '#5FB36A', soft: '#E4F2E8' },
  { id: 'orange', name: 'Cam', ink: '#C2410C', accent: '#F59E0B', soft: '#FDEEDD' },
  { id: 'purple', name: 'Tím', ink: '#5B2C83', accent: '#B07CE8', soft: '#F1E8F8' },
  { id: 'black', name: 'Đen vàng', ink: '#1C1C1C', accent: '#C8A24A', soft: '#F1EEE6' },
  { id: 'teal', name: 'Xanh ngọc', ink: '#0F6E6E', accent: '#2BB3A3', soft: '#E0F2F0' },
  { id: 'coffee', name: 'Nâu cà phê', ink: '#5A3420', accent: '#C98A4B', soft: '#F4E9DD' },
  { id: 'rose', name: 'Hồng đất', ink: '#A23B5E', accent: '#E58FA9', soft: '#FBE7EE' },
  { id: 'inkred', name: 'Mực tàu · Son', ink: '#1E1A17', accent: '#A8262B', soft: '#F3EBDA' },
  { id: 'tile', name: 'Gạch bông lam', ink: '#1F4E79', accent: '#D9A441', soft: '#E6EDF5' },
  { id: 'retro', name: 'Retro cam', ink: '#E8603C', accent: '#2E8C83', soft: '#FBE6D8' },
  { id: 'candy', name: 'Kẹo hồng', ink: '#E2557A', accent: '#FFB84C', soft: '#FFE6EE' },
  { id: 'mustard', name: 'Vàng mù tạt', ink: '#7A5A0E', accent: '#D9A21B', soft: '#FBF1D6' },
  { id: 'lavender', name: 'Tím lavender', ink: '#4A3A8C', accent: '#8E6FE0', soft: '#EFEAFB' },
  { id: 'olive', name: 'Xanh ô liu', ink: '#3F4A26', accent: '#7D8F3A', soft: '#EEF1E2' },
  { id: 'coral', name: 'San hô', ink: '#8C3524', accent: '#E0684E', soft: '#FCEAE4' },
];
export const npPalette = (id: string) => NP_PALETTES.find((p) => p.id === id) || NP_PALETTES[0];

// ---------- font (đều có TTF trong /public/fonts → outline được) ----------
export interface NPFont { id: string; name: string; family: string; weight: number }
export const NP_FONTS: NPFont[] = [
  { id: 'bvp', name: 'Be Vietnam', family: 'Be Vietnam Pro', weight: 800 },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weight: 800 },
  { id: 'oswald', name: 'Oswald', family: 'Oswald', weight: 700 },
  { id: 'playfair', name: 'Playfair', family: 'Playfair Display', weight: 800 },
  { id: 'brush', name: 'Bút lông', family: 'Mansalva', weight: 400 },
  { id: 'bungee', name: 'Bungee', family: 'Bungee', weight: 400 },
  { id: 'baloo', name: 'Baloo', family: 'Baloo 2', weight: 800 },
];
export const npFont = (id: string) => NP_FONTS.find((f) => f.id === id) || NP_FONTS[0];
const BODY = 'Be Vietnam Pro';
const BW = 600;
const HAND = 'Dancing Script';
const q = (f: string) => `'${f}'`; // luôn bọc tên font trong nháy (tên có số/khoảng trắng)

export const NP_FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;800&family=Montserrat:wght@800&family=Oswald:wght@700&family=Playfair+Display:wght@800&family=Dancing+Script:wght@700&family=Mansalva&family=Bungee&family=Baloo+2:wght@800&display=swap');`;

export function useNPFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-np-fonts') as HTMLLinkElement | null;
    const sheet = new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) {
        link = document.createElement('link'); link.id = 'mivy-np-fonts'; link.rel = 'stylesheet';
        link.href = NP_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link);
      }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    const probe = [...NP_FONTS.map((f) => `${f.weight} 40px "${f.family}"`), `${BW} 40px "${BODY}"`, `700 40px "${HAND}"`];
    sheet
      .then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ăâêôơưđ Aa 0123'))))
      .catch(() => null)
      .then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

// ---------- bố cục, kẻ dòng, mẫu ----------
export type NPLayout = 'band' | 'corner' | 'todo' | 'minimal' | 'pattern' | 'bold' | 'brush' | 'tile' | 'retro' | 'cute';
export const NP_LAYOUTS: { id: NPLayout; name: string }[] = [
  { id: 'band', name: 'Dải màu đầu' },
  { id: 'corner', name: 'Logo góc' },
  { id: 'todo', name: 'To-do' },
  { id: 'minimal', name: 'Tối giản' },
  { id: 'pattern', name: 'Viền chấm' },
  { id: 'bold', name: 'Logo chìm' },
  { id: 'brush', name: 'Thư pháp' },
  { id: 'tile', name: 'Gạch bông' },
  { id: 'retro', name: 'Retro' },
  { id: 'cute', name: 'Dễ thương' },
];
export const NP_STYLES: { id: string; name: string; layouts: NPLayout[] }[] = [
  { id: 'classic', name: 'Văn phòng', layouts: ['band', 'corner', 'todo', 'minimal', 'pattern', 'bold'] },
  { id: 'brush', name: 'Thư pháp', layouts: ['brush'] },
  { id: 'tile', name: 'Gạch bông', layouts: ['tile'] },
  { id: 'retro', name: 'Retro', layouts: ['retro'] },
  { id: 'cute', name: 'Dễ thương', layouts: ['cute'] },
];
export type NPRuling = 'lines' | 'dots' | 'check' | 'grid' | 'blank';
export const NP_RULINGS: { id: NPRuling; name: string }[] = [
  { id: 'lines', name: 'Kẻ ngang' }, { id: 'dots', name: 'Chấm' }, { id: 'check', name: 'Checklist' }, { id: 'grid', name: 'Ô ly' }, { id: 'blank', name: 'Trơn' },
];

export interface NPSpec {
  kind: NPKind; layout: NPLayout; palette: string; font: string;
  paper: string; shape: NPShape; padSize: 'a6' | 'a5'; ruling: NPRuling; sheets: 50 | 100;
}
export type NPData = Record<string, string>;

const SAMPLES: Record<string, NPData> = {
  office: { brand: 'CÔNG TY AN KHANG', slogan: 'Giải pháp văn phòng trọn gói', website: 'ankhang.vn', hotline: '1900 6868', header: 'Ghi chú', event: '' },
  bank: { brand: 'AN KHANG BANK', slogan: 'Đồng hành cùng mọi kế hoạch', website: 'ankhangbank.vn', hotline: '1800 9999', header: 'Memo', event: '' },
  land: { brand: 'GIA KHÁNH LAND', slogan: 'Kiến tạo không gian sống', website: 'giakhanhland.vn', hotline: '0909 868 868', header: 'Ghi chú', event: '' },
  school: { brand: 'TRƯỜNG THCS AN KHANG', slogan: 'Học tốt – Chăm ngoan', website: 'thcsankhang.edu.vn', hotline: '028 3822 1234', header: 'Ghi nhớ', event: '' },
  event: { brand: 'HỘI NGHỊ KHÁCH HÀNG 2027', slogan: 'Cùng nhau vươn xa', website: 'ankhang.vn', hotline: '1900 6868', header: 'Ghi chú', event: 'TP.HCM · 15.01.2027' },
  shop: { brand: 'THU HÀ STORE', slogan: 'Cảm ơn bạn đã ủng hộ!', website: 'thuhastore.vn', hotline: '0938 456 789', header: 'To-do', event: '' },
  spa: { brand: 'THU HÀ SPA', slogan: 'Thư giãn mỗi ngày', website: 'thuhaspa.vn', hotline: '0912 345 678', header: 'Lịch hẹn', event: '' },
  tech: { brand: 'QUỐC BẢO TECH', slogan: 'Công nghệ cho mọi nhà', website: 'quocbaotech.vn', hotline: '1900 1234', header: 'To-do', event: '' },
  cafe: { brand: 'CÀ PHÊ BẢO AN', slogan: 'Một tách – Một ngày vui', website: 'cafebaoan.vn', hotline: '0933 888 999', header: 'Ghi chú', event: '' },
  clinic: { brand: 'NHA KHOA GIA KHÁNH', slogan: 'Nụ cười khoẻ mỗi ngày', website: 'nhakhoagiakhanh.vn', hotline: '028 3777 8888', header: 'Lịch hẹn', event: '' },
};

export interface NPTemplate { id: string; name: string; sample: string; spec: Pick<NPSpec, 'layout' | 'palette' | 'font' | 'paper' | 'ruling'> }
export const NP_TEMPLATES: NPTemplate[] = [
  { id: 'office-band', name: 'Văn phòng · Navy', sample: 'office', spec: { layout: 'band', palette: 'navy', font: 'bvp', paper: 'yellow', ruling: 'lines' } },
  { id: 'bank-corner', name: 'Ngân hàng · Đỏ đô', sample: 'bank', spec: { layout: 'corner', palette: 'bank', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'shop-todo', name: 'To-do · Cam', sample: 'shop', spec: { layout: 'todo', palette: 'orange', font: 'montserrat', paper: 'orange', ruling: 'check' } },
  { id: 'land-bold', name: 'Bất động sản · Đen vàng', sample: 'land', spec: { layout: 'bold', palette: 'black', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'school-pattern', name: 'Trường học · Xanh lá', sample: 'school', spec: { layout: 'pattern', palette: 'green', font: 'bvp', paper: 'mint', ruling: 'grid' } },
  { id: 'event-band', name: 'Hội nghị · Xanh ngọc', sample: 'event', spec: { layout: 'band', palette: 'teal', font: 'oswald', paper: 'white', ruling: 'dots' } },
  { id: 'office-minimal', name: 'Tối giản · Navy', sample: 'office', spec: { layout: 'minimal', palette: 'navy', font: 'montserrat', paper: 'blue', ruling: 'dots' } },
  { id: 'spa-pattern', name: 'Spa · Tím', sample: 'spa', spec: { layout: 'pattern', palette: 'purple', font: 'playfair', paper: 'pink', ruling: 'lines' } },
  { id: 'tech-todo', name: 'To-do · Xanh ngọc', sample: 'tech', spec: { layout: 'todo', palette: 'teal', font: 'oswald', paper: 'mint', ruling: 'check' } },
  { id: 'bank-bold', name: 'Logo chìm · Navy', sample: 'bank', spec: { layout: 'bold', palette: 'navy', font: 'bvp', paper: 'white', ruling: 'grid' } },
  { id: 'land-corner', name: 'Logo góc · Xanh lá', sample: 'land', spec: { layout: 'corner', palette: 'green', font: 'montserrat', paper: 'yellow', ruling: 'lines' } },
  { id: 'shop-minimal', name: 'Tối giản · Đen', sample: 'shop', spec: { layout: 'minimal', palette: 'black', font: 'oswald', paper: 'white', ruling: 'blank' } },
  { id: 'office-corner', name: 'Văn phòng · Logo góc tím', sample: 'office', spec: { layout: 'corner', palette: 'purple', font: 'bvp', paper: 'white', ruling: 'grid' } },
  { id: 'office-todo', name: 'Văn phòng · To-do navy', sample: 'office', spec: { layout: 'todo', palette: 'navy', font: 'montserrat', paper: 'yellow', ruling: 'check' } },
  { id: 'bank-band', name: 'Ngân hàng · Dải đỏ đô', sample: 'bank', spec: { layout: 'band', palette: 'bank', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'land-band', name: 'Bất động sản · Dải đen vàng', sample: 'land', spec: { layout: 'band', palette: 'black', font: 'playfair', paper: 'white', ruling: 'dots' } },
  { id: 'school-band', name: 'Trường học · Dải cam', sample: 'school', spec: { layout: 'band', palette: 'orange', font: 'bvp', paper: 'yellow', ruling: 'lines' } },
  { id: 'school-todo', name: 'Trường học · To-do xanh lá', sample: 'school', spec: { layout: 'todo', palette: 'green', font: 'bvp', paper: 'mint', ruling: 'check' } },
  { id: 'event-minimal', name: 'Hội nghị · Tối giản đen', sample: 'event', spec: { layout: 'minimal', palette: 'black', font: 'oswald', paper: 'white', ruling: 'dots' } },
  { id: 'event-corner', name: 'Hội nghị · Logo góc navy', sample: 'event', spec: { layout: 'corner', palette: 'navy', font: 'montserrat', paper: 'blue', ruling: 'lines' } },
  { id: 'spa-minimal', name: 'Spa · Tối giản tím', sample: 'spa', spec: { layout: 'minimal', palette: 'purple', font: 'playfair', paper: 'pink', ruling: 'blank' } },
  { id: 'spa-band', name: 'Spa · Dải xanh ngọc', sample: 'spa', spec: { layout: 'band', palette: 'teal', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'tech-bold', name: 'Công nghệ · Logo chìm cam', sample: 'tech', spec: { layout: 'bold', palette: 'orange', font: 'montserrat', paper: 'white', ruling: 'grid' } },
  { id: 'shop-pattern', name: 'Shop · Viền chấm cam', sample: 'shop', spec: { layout: 'pattern', palette: 'orange', font: 'montserrat', paper: 'pink', ruling: 'lines' } },
  { id: 'cafe-band', name: 'Cà phê · Dải nâu', sample: 'cafe', spec: { layout: 'band', palette: 'coffee', font: 'playfair', paper: 'orange', ruling: 'lines' } },
  { id: 'cafe-pattern', name: 'Cà phê · Viền chấm nâu', sample: 'cafe', spec: { layout: 'pattern', palette: 'coffee', font: 'oswald', paper: 'white', ruling: 'dots' } },
  { id: 'cafe-minimal', name: 'Cà phê · Tối giản', sample: 'cafe', spec: { layout: 'minimal', palette: 'coffee', font: 'montserrat', paper: 'yellow', ruling: 'blank' } },
  { id: 'clinic-corner', name: 'Nha khoa · Logo góc xanh ngọc', sample: 'clinic', spec: { layout: 'corner', palette: 'teal', font: 'bvp', paper: 'white', ruling: 'lines' } },
  { id: 'clinic-todo', name: 'Nha khoa · Lịch hẹn', sample: 'clinic', spec: { layout: 'todo', palette: 'teal', font: 'montserrat', paper: 'mint', ruling: 'check' } },
  { id: 'clinic-band', name: 'Phòng khám · Dải navy', sample: 'clinic', spec: { layout: 'band', palette: 'navy', font: 'bvp', paper: 'blue', ruling: 'grid' } },
  { id: 'spa-rose-corner', name: 'Spa · Logo góc hồng đất', sample: 'spa', spec: { layout: 'corner', palette: 'rose', font: 'playfair', paper: 'pink', ruling: 'dots' } },
  { id: 'shop-rose-band', name: 'Shop · Dải hồng đất', sample: 'shop', spec: { layout: 'band', palette: 'rose', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'shop-rose-todo', name: 'Shop · To-do hồng', sample: 'shop', spec: { layout: 'todo', palette: 'rose', font: 'bvp', paper: 'pink', ruling: 'check' } },
  { id: 'tech-minimal', name: 'Công nghệ · Tối giản xanh ngọc', sample: 'tech', spec: { layout: 'minimal', palette: 'teal', font: 'oswald', paper: 'white', ruling: 'grid' } },
  { id: 'land-pattern', name: 'Bất động sản · Viền chấm đen vàng', sample: 'land', spec: { layout: 'pattern', palette: 'black', font: 'playfair', paper: 'yellow', ruling: 'blank' } },
  { id: 'bank-todo', name: 'Ngân hàng · To-do đỏ đô', sample: 'bank', spec: { layout: 'todo', palette: 'bank', font: 'montserrat', paper: 'white', ruling: 'check' } },
  { id: 'cafe-brush', name: 'Thư pháp · Mực tàu', sample: 'cafe', spec: { layout: 'brush', palette: 'inkred', font: 'brush', paper: 'white', ruling: 'lines' } },
  { id: 'spa-brush', name: 'Thư pháp · Giấy vàng', sample: 'spa', spec: { layout: 'brush', palette: 'inkred', font: 'brush', paper: 'yellow', ruling: 'blank' } },
  { id: 'cafe-tile', name: 'Gạch bông · Xanh lam', sample: 'cafe', spec: { layout: 'tile', palette: 'tile', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'land-tile', name: 'Gạch bông · Đỏ đô', sample: 'land', spec: { layout: 'tile', palette: 'bank', font: 'playfair', paper: 'orange', ruling: 'dots' } },
  { id: 'shop-retro', name: 'Retro 70s · Cam', sample: 'shop', spec: { layout: 'retro', palette: 'retro', font: 'bungee', paper: 'white', ruling: 'lines' } },
  { id: 'tech-retro', name: 'Retro 70s · Xanh ngọc', sample: 'tech', spec: { layout: 'retro', palette: 'teal', font: 'bungee', paper: 'yellow', ruling: 'grid' } },
  { id: 'shop-cute', name: 'Dễ thương · Mèo hồng', sample: 'shop', spec: { layout: 'cute', palette: 'candy', font: 'baloo', paper: 'pink', ruling: 'check' } },
  { id: 'school-cute', name: 'Dễ thương · Mèo mint', sample: 'school', spec: { layout: 'cute', palette: 'teal', font: 'baloo', paper: 'mint', ruling: 'lines' } },
  { id: 'm60-milktea-cute', name: 'Trà sữa · Dễ thương vàng', sample: 'shop', spec: { layout: 'cute', palette: 'mustard', font: 'baloo', paper: 'yellow', ruling: 'check' } },
  { id: 'm60-bakery-band', name: 'Tiệm bánh · Dải mù tạt', sample: 'cafe', spec: { layout: 'band', palette: 'mustard', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm60-honey-minimal', name: 'Mật ong · Tối giản', sample: 'shop', spec: { layout: 'minimal', palette: 'mustard', font: 'montserrat', paper: 'yellow', ruling: 'blank' } },
  { id: 'm60-nail-corner', name: 'Tiệm nail · Lavender góc', sample: 'spa', spec: { layout: 'corner', palette: 'lavender', font: 'playfair', paper: 'white', ruling: 'dots' } },
  { id: 'm60-candle-pattern', name: 'Nến thơm · Viền chấm tím', sample: 'shop', spec: { layout: 'pattern', palette: 'lavender', font: 'bvp', paper: 'pink', ruling: 'blank' } },
  { id: 'm60-flower-cute', name: 'Tiệm hoa · Mèo tím', sample: 'shop', spec: { layout: 'cute', palette: 'lavender', font: 'baloo', paper: 'white', ruling: 'lines' } },
  { id: 'm60-farm-band', name: 'Nông sản · Dải ô liu', sample: 'shop', spec: { layout: 'band', palette: 'olive', font: 'bvp', paper: 'mint', ruling: 'lines' } },
  { id: 'm60-tea-brush', name: 'Trà quán · Thư pháp ô liu', sample: 'cafe', spec: { layout: 'brush', palette: 'olive', font: 'brush', paper: 'white', ruling: 'blank' } },
  { id: 'm60-organic-todo', name: 'Organic · To-do ô liu', sample: 'shop', spec: { layout: 'todo', palette: 'olive', font: 'montserrat', paper: 'white', ruling: 'check' } },
  { id: 'm60-seafood-corner', name: 'Hải sản · Logo góc san hô', sample: 'shop', spec: { layout: 'corner', palette: 'coral', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm60-cosme-minimal', name: 'Mỹ phẩm · Tối giản san hô', sample: 'spa', spec: { layout: 'minimal', palette: 'coral', font: 'playfair', paper: 'pink', ruling: 'blank' } },
  { id: 'm60-fruit-retro', name: 'Trái cây · Retro san hô', sample: 'shop', spec: { layout: 'retro', palette: 'coral', font: 'bungee', paper: 'orange', ruling: 'lines' } },
  { id: 'm60-pharma-band', name: 'Nhà thuốc · Dải xanh lá', sample: 'clinic', spec: { layout: 'band', palette: 'green', font: 'bvp', paper: 'white', ruling: 'check' } },
  { id: 'm60-fashion-bold', name: 'Thời trang · Đen đậm', sample: 'shop', spec: { layout: 'bold', palette: 'black', font: 'oswald', paper: 'white', ruling: 'blank' } },
  { id: 'm60-print-tile', name: 'Xưởng in · Gạch bông tím', sample: 'tech', spec: { layout: 'tile', palette: 'purple', font: 'playfair', paper: 'white', ruling: 'grid' } },
  { id: 'm60-cafe-retro', name: 'Cà phê · Retro nâu', sample: 'cafe', spec: { layout: 'retro', palette: 'coffee', font: 'bungee', paper: 'yellow', ruling: 'dots' } },
  { id: 'm76-tile-inkred-1', name: 'Xưởng in · Mực tàu · Son', sample: 'tech', spec: { layout: 'tile', palette: 'inkred', font: 'playfair', paper: 'white', ruling: 'grid' } },
  { id: 'm76-corner-candy-2', name: 'Ngân hàng · Kẹo hồng', sample: 'bank', spec: { layout: 'corner', palette: 'candy', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm76-bold-retro-3', name: 'Thời trang · Retro', sample: 'shop', spec: { layout: 'bold', palette: 'retro', font: 'oswald', paper: 'white', ruling: 'blank' } },
  { id: 'm76-cute-retro-4', name: 'Dễ thương · Retro', sample: 'shop', spec: { layout: 'cute', palette: 'retro', font: 'baloo', paper: 'pink', ruling: 'check' } },
  { id: 'm76-retro-coffee-5', name: 'Retro 70s · Nâu cà phê', sample: 'shop', spec: { layout: 'retro', palette: 'coffee', font: 'bungee', paper: 'white', ruling: 'lines' } },
  { id: 'm76-band-purple-6', name: 'Tiệm bánh · Tím', sample: 'cafe', spec: { layout: 'band', palette: 'purple', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm76-todo-lavender-7', name: 'To-do · Tím lavender', sample: 'shop', spec: { layout: 'todo', palette: 'lavender', font: 'montserrat', paper: 'orange', ruling: 'check' } },
  { id: 'm76-pattern-coral-8', name: 'Trường học · San hô', sample: 'school', spec: { layout: 'pattern', palette: 'coral', font: 'bvp', paper: 'mint', ruling: 'grid' } },
  { id: 'm76-brush-retro-9', name: 'Thư pháp · Retro', sample: 'spa', spec: { layout: 'brush', palette: 'retro', font: 'brush', paper: 'yellow', ruling: 'blank' } },
  { id: 'm76-minimal-coffee-10', name: 'Hội nghị · Nâu cà phê', sample: 'event', spec: { layout: 'minimal', palette: 'coffee', font: 'oswald', paper: 'white', ruling: 'dots' } },
  { id: 'm76-tile-navy-11', name: 'Xưởng in · Navy', sample: 'tech', spec: { layout: 'tile', palette: 'navy', font: 'playfair', paper: 'white', ruling: 'grid' } },
  { id: 'm76-corner-coffee-12', name: 'Văn phòng · Nâu cà phê', sample: 'office', spec: { layout: 'corner', palette: 'coffee', font: 'bvp', paper: 'white', ruling: 'grid' } },
  { id: 'm76-bold-orange-13', name: 'Logo chìm · Cam', sample: 'bank', spec: { layout: 'bold', palette: 'orange', font: 'bvp', paper: 'white', ruling: 'grid' } },
  { id: 'm76-cute-inkred-14', name: 'Dễ thương · Mực tàu · Son', sample: 'shop', spec: { layout: 'cute', palette: 'inkred', font: 'baloo', paper: 'pink', ruling: 'check' } },
  { id: 'm76-retro-retro-15', name: 'Cà phê · Retro', sample: 'cafe', spec: { layout: 'retro', palette: 'retro', font: 'bungee', paper: 'yellow', ruling: 'dots' } },
  { id: 'm76-band-rose-16', name: 'Spa · Hồng đất', sample: 'spa', spec: { layout: 'band', palette: 'rose', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm108-brush-tile-1', name: 'Thư pháp · Gạch bông', sample: 'spa', spec: { layout: 'brush', palette: 'tile', font: 'brush', paper: 'yellow', ruling: 'blank' } },
  { id: 'm108-band-navy-2', name: 'Spa · Navy', sample: 'spa', spec: { layout: 'band', palette: 'navy', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm108-pattern-rose-3', name: 'Trường học · Hồng đất', sample: 'school', spec: { layout: 'pattern', palette: 'rose', font: 'bvp', paper: 'mint', ruling: 'grid' } },
  { id: 'm108-bold-green-4', name: 'Thời trang · Xanh lá', sample: 'shop', spec: { layout: 'bold', palette: 'green', font: 'oswald', paper: 'white', ruling: 'blank' } },
  { id: 'm108-cute-rose-5', name: 'Dễ thương · Hồng đất', sample: 'shop', spec: { layout: 'cute', palette: 'rose', font: 'baloo', paper: 'pink', ruling: 'check' } },
  { id: 'm108-corner-green-6', name: 'Ngân hàng · Xanh lá', sample: 'bank', spec: { layout: 'corner', palette: 'green', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm108-todo-coral-7', name: 'Nha khoa · San hô', sample: 'clinic', spec: { layout: 'todo', palette: 'coral', font: 'montserrat', paper: 'mint', ruling: 'check' } },
  { id: 'm108-retro-orange-8', name: 'Quán ăn retro · Cam', sample: 'shop', spec: { layout: 'retro', palette: 'orange', font: 'bungee', paper: 'white', ruling: 'lines' } },
  { id: 'm108-tile-retro-9', name: 'Xưởng in · Retro', sample: 'tech', spec: { layout: 'tile', palette: 'retro', font: 'playfair', paper: 'white', ruling: 'grid' } },
  { id: 'm108-minimal-teal-10', name: 'Tối giản · Xanh ngọc', sample: 'office', spec: { layout: 'minimal', palette: 'teal', font: 'montserrat', paper: 'blue', ruling: 'dots' } },
  { id: 'm108-brush-coffee-11', name: 'Trà quán · Nâu cà phê', sample: 'cafe', spec: { layout: 'brush', palette: 'coffee', font: 'brush', paper: 'white', ruling: 'blank' } },
  { id: 'm108-band-teal-12', name: 'Văn phòng · Xanh ngọc', sample: 'office', spec: { layout: 'band', palette: 'teal', font: 'bvp', paper: 'yellow', ruling: 'lines' } },
  { id: 'm108-pattern-teal-13', name: 'Spa · Xanh ngọc', sample: 'spa', spec: { layout: 'pattern', palette: 'teal', font: 'playfair', paper: 'pink', ruling: 'lines' } },
  { id: 'm108-bold-coffee-14', name: 'Thời trang · Nâu cà phê', sample: 'shop', spec: { layout: 'bold', palette: 'coffee', font: 'oswald', paper: 'white', ruling: 'blank' } },
  { id: 'm108-cute-navy-15', name: 'Dễ thương · Navy', sample: 'shop', spec: { layout: 'cute', palette: 'navy', font: 'baloo', paper: 'pink', ruling: 'check' } },
  { id: 'm108-corner-lavender-16', name: 'Văn phòng · Tím lavender', sample: 'office', spec: { layout: 'corner', palette: 'lavender', font: 'bvp', paper: 'white', ruling: 'grid' } },
  { id: 'm92-pattern-mustard-1', name: 'Spa · Vàng mù tạt', sample: 'spa', spec: { layout: 'pattern', palette: 'mustard', font: 'playfair', paper: 'pink', ruling: 'lines' } },
  { id: 'm92-tile-green-2', name: 'Gạch bông · Xanh lá', sample: 'cafe', spec: { layout: 'tile', palette: 'green', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm92-minimal-tile-3', name: 'Tối giản · Gạch bông', sample: 'office', spec: { layout: 'minimal', palette: 'tile', font: 'montserrat', paper: 'blue', ruling: 'dots' } },
  { id: 'm92-brush-rose-4', name: 'Thư pháp · Hồng đất', sample: 'spa', spec: { layout: 'brush', palette: 'rose', font: 'brush', paper: 'white', ruling: 'blank' } },
  { id: 'm92-bold-navy-5', name: 'Thời trang · Navy', sample: 'shop', spec: { layout: 'bold', palette: 'navy', font: 'oswald', paper: 'white', ruling: 'blank' } },
  { id: 'm92-retro-candy-6', name: 'Retro 70s · Kẹo hồng', sample: 'shop', spec: { layout: 'retro', palette: 'candy', font: 'bungee', paper: 'white', ruling: 'lines' } },
  { id: 'm92-todo-coffee-7', name: 'Nha khoa · Nâu cà phê', sample: 'clinic', spec: { layout: 'todo', palette: 'coffee', font: 'montserrat', paper: 'mint', ruling: 'check' } },
  { id: 'm92-band-orange-8', name: 'Tiệm bánh · Cam', sample: 'cafe', spec: { layout: 'band', palette: 'orange', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm92-cute-bank-9', name: 'Dễ thương · Đỏ đô', sample: 'shop', spec: { layout: 'cute', palette: 'bank', font: 'baloo', paper: 'pink', ruling: 'check' } },
  { id: 'm92-corner-navy-10', name: 'Ngân hàng · Navy', sample: 'bank', spec: { layout: 'corner', palette: 'navy', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm92-pattern-retro-11', name: 'Trường học · Retro', sample: 'school', spec: { layout: 'pattern', palette: 'retro', font: 'bvp', paper: 'mint', ruling: 'grid' } },
  { id: 'm92-tile-black-12', name: 'Xưởng in · Đen vàng', sample: 'tech', spec: { layout: 'tile', palette: 'black', font: 'playfair', paper: 'white', ruling: 'grid' } },
  { id: 'm92-minimal-bank-13', name: 'Hội nghị · Đỏ đô', sample: 'event', spec: { layout: 'minimal', palette: 'bank', font: 'oswald', paper: 'white', ruling: 'dots' } },
  { id: 'm92-brush-olive-14', name: 'Thư pháp · Xanh ô liu', sample: 'spa', spec: { layout: 'brush', palette: 'olive', font: 'brush', paper: 'yellow', ruling: 'blank' } },
  { id: 'm92-bold-candy-15', name: 'Thời trang · Kẹo hồng', sample: 'shop', spec: { layout: 'bold', palette: 'candy', font: 'oswald', paper: 'white', ruling: 'blank' } },
  { id: 'm92-retro-coral-16', name: 'Cà phê · San hô', sample: 'cafe', spec: { layout: 'retro', palette: 'coral', font: 'bungee', paper: 'yellow', ruling: 'dots' } },
  { id: 'm124-clinic-corner-navy-1', name: 'Nha khoa · Logo góc navy', sample: 'clinic', spec: { layout: 'corner', palette: 'navy', font: 'bvp', paper: 'white', ruling: 'lines' } },
  { id: 'm124-corner-candy-2-orange-2', name: 'Ngân hàng · Cam đào', sample: 'bank', spec: { layout: 'corner', palette: 'orange', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm124-clinic-corner-green-3', name: 'Nha khoa · Logo góc xanh lá', sample: 'clinic', spec: { layout: 'corner', palette: 'green', font: 'bvp', paper: 'white', ruling: 'lines' } },
  { id: 'm124-fruit-retro-teal-4', name: 'Trái cây · Retro xanh ngọc', sample: 'shop', spec: { layout: 'retro', palette: 'teal', font: 'bungee', paper: 'orange', ruling: 'lines' } },
  { id: 'm124-minimal-teal-10-rose-5', name: 'Tối giản · Hồng đất', sample: 'office', spec: { layout: 'minimal', palette: 'rose', font: 'montserrat', paper: 'blue', ruling: 'dots' } },
  { id: 'm124-school-pattern-bank-6', name: 'Trường học · Đỏ đô', sample: 'school', spec: { layout: 'pattern', palette: 'bank', font: 'bvp', paper: 'mint', ruling: 'grid' } },
  { id: 'm124-land-pattern-tile-7', name: 'Bất động sản · Viền chấm gạch bông lam', sample: 'land', spec: { layout: 'pattern', palette: 'tile', font: 'playfair', paper: 'yellow', ruling: 'blank' } },
  { id: 'm124-band-rose-16-retro-8', name: 'Spa · Retro cam', sample: 'spa', spec: { layout: 'band', palette: 'retro', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm124-land-bold-purple-9', name: 'Bất động sản · Tím', sample: 'land', spec: { layout: 'bold', palette: 'purple', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm124-brush-rose-4-bank-10', name: 'Thư pháp · Đỏ đô', sample: 'spa', spec: { layout: 'brush', palette: 'bank', font: 'brush', paper: 'yellow', ruling: 'blank' } },
  { id: 'm124-office-todo-black-11', name: 'Văn phòng · To-do đen vàng', sample: 'office', spec: { layout: 'todo', palette: 'black', font: 'montserrat', paper: 'yellow', ruling: 'check' } },
  { id: 'm124-tech-todo-olive-12', name: 'To-do · Xanh ô liu', sample: 'tech', spec: { layout: 'todo', palette: 'olive', font: 'oswald', paper: 'mint', ruling: 'check' } },
  { id: 'm124-todo-coffee-7-tile-13', name: 'Nha khoa · Gạch bông lam', sample: 'clinic', spec: { layout: 'todo', palette: 'tile', font: 'montserrat', paper: 'mint', ruling: 'check' } },
  { id: 'm124-shop-rose-band-inkred-14', name: 'Shop · Dải mực tàu · Son', sample: 'shop', spec: { layout: 'band', palette: 'inkred', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm124-land-bold-teal-15', name: 'Bất động sản · Xanh ngọc', sample: 'land', spec: { layout: 'bold', palette: 'teal', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm124-bank-todo-candy-16', name: 'Ngân hàng · To-do kẹo hồng', sample: 'bank', spec: { layout: 'todo', palette: 'candy', font: 'montserrat', paper: 'white', ruling: 'check' } },
  { id: 'm140-bank-todo-candy-16-retro-1', name: 'Ngân hàng · To-do retro cam', sample: 'bank', spec: { layout: 'todo', palette: 'retro', font: 'montserrat', paper: 'white', ruling: 'check' } },
  { id: 'm140-office-todo-black-11-orange-2', name: 'Văn phòng · To-do cam đào', sample: 'office', spec: { layout: 'todo', palette: 'orange', font: 'montserrat', paper: 'yellow', ruling: 'check' } },
  { id: 'm140-tech-todo-rose-3', name: 'To-do · Hồng đất', sample: 'tech', spec: { layout: 'todo', palette: 'rose', font: 'oswald', paper: 'mint', ruling: 'check' } },
  { id: 'm140-shop-rose-band-inkred-14-teal-4', name: 'Shop · Dải xanh ngọc', sample: 'shop', spec: { layout: 'band', palette: 'teal', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm140-office-minimal-bank-5', name: 'Tối giản · Đỏ đô', sample: 'office', spec: { layout: 'minimal', palette: 'bank', font: 'montserrat', paper: 'blue', ruling: 'dots' } },
  { id: 'm140-corner-navy-10-purple-6', name: 'Ngân hàng · Tím', sample: 'bank', spec: { layout: 'corner', palette: 'purple', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm140-todo-coffee-7-tile-13-bank-7', name: 'Nha khoa · Đỏ đô', sample: 'clinic', spec: { layout: 'todo', palette: 'bank', font: 'montserrat', paper: 'mint', ruling: 'check' } },
  { id: 'm140-brush-olive-14-teal-8', name: 'Thư pháp · Xanh ngọc', sample: 'spa', spec: { layout: 'brush', palette: 'teal', font: 'brush', paper: 'yellow', ruling: 'blank' } },
  { id: 'm140-spa-band-olive-9', name: 'Spa · Dải xanh ô liu', sample: 'spa', spec: { layout: 'band', palette: 'olive', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm140-tech-todo-olive-12-coral-10', name: 'To-do · San hô', sample: 'tech', spec: { layout: 'todo', palette: 'coral', font: 'oswald', paper: 'mint', ruling: 'check' } },
  { id: 'm140-land-bold-teal-15-retro-11', name: 'Bất động sản · Retro cam', sample: 'land', spec: { layout: 'bold', palette: 'retro', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm140-office-corner-tile-12', name: 'Văn phòng · Logo góc gạch bông lam', sample: 'office', spec: { layout: 'corner', palette: 'tile', font: 'bvp', paper: 'white', ruling: 'grid' } },
  { id: 'm140-seafood-corner-green-13', name: 'Hải sản · Logo góc xanh lá', sample: 'shop', spec: { layout: 'corner', palette: 'green', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm140-event-band-orange-14', name: 'Hội nghị · Cam đào', sample: 'event', spec: { layout: 'band', palette: 'orange', font: 'oswald', paper: 'white', ruling: 'dots' } },
  { id: 'm140-land-band-orange-15', name: 'Bất động sản · Dải cam đào', sample: 'land', spec: { layout: 'band', palette: 'orange', font: 'playfair', paper: 'white', ruling: 'dots' } },
  { id: 'm140-pattern-mustard-1-candy-16', name: 'Spa · Kẹo hồng', sample: 'spa', spec: { layout: 'pattern', palette: 'candy', font: 'playfair', paper: 'pink', ruling: 'lines' } },
  { id: 'm156-fruit-retro-navy-1', name: 'Trái cây · Retro navy', sample: 'shop', spec: { layout: 'retro', palette: 'navy', font: 'bungee', paper: 'orange', ruling: 'lines' } },
  { id: 'm156-land-bold-teal-15-orange-2', name: 'Bất động sản · Cam đào', sample: 'land', spec: { layout: 'bold', palette: 'orange', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm156-corner-green-6-inkred-3', name: 'Ngân hàng · Mực tàu · Son', sample: 'bank', spec: { layout: 'corner', palette: 'inkred', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm156-land-bold-teal-15-navy-4', name: 'Bất động sản · Navy', sample: 'land', spec: { layout: 'bold', palette: 'navy', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm156-brush-rose-4-bank-10-candy-5', name: 'Thư pháp · Kẹo hồng', sample: 'spa', spec: { layout: 'brush', palette: 'candy', font: 'brush', paper: 'white', ruling: 'blank' } },
  { id: 'm156-land-pattern-tile-7-lavender-6', name: 'Bất động sản · Viền chấm tím lavender', sample: 'land', spec: { layout: 'pattern', palette: 'lavender', font: 'playfair', paper: 'yellow', ruling: 'blank' } },
  { id: 'm156-clinic-corner-navy-1-purple-7', name: 'Nha khoa · Logo góc tím', sample: 'clinic', spec: { layout: 'corner', palette: 'purple', font: 'bvp', paper: 'white', ruling: 'lines' } },
  { id: 'm156-band-purple-6-teal-8', name: 'Tiệm bánh · Xanh ngọc', sample: 'cafe', spec: { layout: 'band', palette: 'teal', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm156-office-corner-bank-9', name: 'Văn phòng · Logo góc đỏ đô', sample: 'office', spec: { layout: 'corner', palette: 'bank', font: 'bvp', paper: 'white', ruling: 'grid' } },
  { id: 'm156-clinic-corner-black-10', name: 'Nha khoa · Logo góc đen vàng', sample: 'clinic', spec: { layout: 'corner', palette: 'black', font: 'bvp', paper: 'white', ruling: 'lines' } },
  { id: 'm156-school-todo-olive-11', name: 'Trường học · To-do xanh ô liu', sample: 'school', spec: { layout: 'todo', palette: 'olive', font: 'bvp', paper: 'mint', ruling: 'check' } },
  { id: 'm156-tech-todo-olive-12-coral-10-black-12', name: 'To-do · Đen vàng', sample: 'tech', spec: { layout: 'todo', palette: 'black', font: 'oswald', paper: 'mint', ruling: 'check' } },
  { id: 'm156-tile-navy-11-lavender-13', name: 'Xưởng in · Tím lavender', sample: 'tech', spec: { layout: 'tile', palette: 'lavender', font: 'playfair', paper: 'white', ruling: 'grid' } },
  { id: 'm156-seafood-corner-bank-14', name: 'Hải sản · Logo góc đỏ đô', sample: 'shop', spec: { layout: 'corner', palette: 'bank', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm156-bank-todo-candy-16-retro-1-orange-15', name: 'Ngân hàng · To-do cam đào', sample: 'bank', spec: { layout: 'todo', palette: 'orange', font: 'montserrat', paper: 'white', ruling: 'check' } },
  { id: 'm156-corner-coffee-12-candy-16', name: 'Văn phòng · Kẹo hồng', sample: 'office', spec: { layout: 'corner', palette: 'candy', font: 'bvp', paper: 'white', ruling: 'grid' } },
  { id: 'm172-tech-todo-olive-12-coral-10-black-12-retro-1', name: 'To-do · Retro cam', sample: 'tech', spec: { layout: 'todo', palette: 'retro', font: 'oswald', paper: 'mint', ruling: 'check' } },
  { id: 'm172-tile-black-12-mustard-2', name: 'Xưởng in · Vàng mù tạt', sample: 'tech', spec: { layout: 'tile', palette: 'mustard', font: 'playfair', paper: 'white', ruling: 'grid' } },
  { id: 'm172-bank-band-candy-3', name: 'Ngân hàng · Dải kẹo hồng', sample: 'bank', spec: { layout: 'band', palette: 'candy', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm172-brush-coffee-11-orange-4', name: 'Trà quán · Cam đào', sample: 'cafe', spec: { layout: 'brush', palette: 'orange', font: 'brush', paper: 'white', ruling: 'blank' } },
  { id: 'm172-brush-olive-14-coral-5', name: 'Thư pháp · San hô', sample: 'spa', spec: { layout: 'brush', palette: 'coral', font: 'brush', paper: 'yellow', ruling: 'blank' } },
  { id: 'm172-spa-band-olive-9-tile-6', name: 'Spa · Dải gạch bông lam', sample: 'spa', spec: { layout: 'band', palette: 'tile', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm172-bank-band-mustard-7', name: 'Ngân hàng · Dải vàng mù tạt', sample: 'bank', spec: { layout: 'band', palette: 'mustard', font: 'playfair', paper: 'white', ruling: 'lines' } },
  { id: 'm172-tech-todo-olive-12-candy-8', name: 'To-do · Kẹo hồng', sample: 'tech', spec: { layout: 'todo', palette: 'candy', font: 'oswald', paper: 'mint', ruling: 'check' } },
  { id: 'm172-bank-todo-candy-16-retro-1-rose-9', name: 'Ngân hàng · To-do hồng đất', sample: 'bank', spec: { layout: 'todo', palette: 'rose', font: 'montserrat', paper: 'white', ruling: 'check' } },
  { id: 'm172-office-todo-black-11-purple-10', name: 'Văn phòng · To-do tím', sample: 'office', spec: { layout: 'todo', palette: 'purple', font: 'montserrat', paper: 'yellow', ruling: 'check' } },
  { id: 'm172-event-band-tile-11', name: 'Hội nghị · Gạch bông lam', sample: 'event', spec: { layout: 'band', palette: 'tile', font: 'oswald', paper: 'white', ruling: 'dots' } },
  { id: 'm172-corner-candy-2-orange-2-coffee-12', name: 'Ngân hàng · Nâu cà phê', sample: 'bank', spec: { layout: 'corner', palette: 'coffee', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm172-todo-coffee-7-tile-13-bank-7-retro-13', name: 'Nha khoa · Retro cam', sample: 'clinic', spec: { layout: 'todo', palette: 'retro', font: 'montserrat', paper: 'mint', ruling: 'check' } },
  { id: 'm172-seafood-corner-green-13-tile-14', name: 'Hải sản · Logo góc gạch bông lam', sample: 'shop', spec: { layout: 'corner', palette: 'tile', font: 'montserrat', paper: 'white', ruling: 'lines' } },
  { id: 'm172-spa-rose-corner-orange-15', name: 'Spa · Logo góc cam đào', sample: 'spa', spec: { layout: 'corner', palette: 'orange', font: 'playfair', paper: 'pink', ruling: 'dots' } },
  { id: 'm172-spa-band-purple-16', name: 'Spa · Dải tím', sample: 'spa', spec: { layout: 'band', palette: 'purple', font: 'playfair', paper: 'white', ruling: 'lines' } },
];
export const npSample = (id: string): NPData => ({ ...(SAMPLES[id] || SAMPLES.office), logo: '' });
export const defaultNPData = (): NPData => npSample('office');

export interface NPField { key: string; label: string; ph?: string; half?: boolean }
export const NP_FIELDS: NPField[] = [
  { key: 'brand', label: 'Tên thương hiệu / đơn vị', ph: 'CÔNG TY AN KHANG' },
  { key: 'slogan', label: 'Slogan', ph: 'Giải pháp văn phòng trọn gói' },
  { key: 'header', label: 'Tiêu đề trang', ph: 'Ghi chú / To-do / Memo', half: true },
  { key: 'event', label: 'Dòng sự kiện (tuỳ chọn)', ph: 'TP.HCM · 15.01.2027', half: true },
  { key: 'website', label: 'Website', ph: 'ankhang.vn', half: true },
  { key: 'hotline', label: 'Hotline', ph: '1900 6868', half: true },
];

// ---------- đo chữ ----------
let mctx: CanvasRenderingContext2D | null = null;
export function textW(t: string, family: string, weight: number, size: number, ls = 0): number {
  const s = t || '';
  const extra = ls * Math.max(0, [...s].length - 1);
  if (typeof document === 'undefined') return s.length * size * 0.55 + extra;
  if (!mctx) mctx = document.createElement('canvas').getContext('2d');
  if (!mctx) return s.length * size * 0.55 + extra;
  mctx.font = `${weight} ${size}px "${family}"`;
  return mctx.measureText(s).width + extra;
}
const fitSize = (t: string, fam: string, wt: number, size: number, maxW: number, min = size * 0.5, ls = 0) => {
  const w = textW(t, fam, wt, size, ls);
  return w <= maxW ? size : Math.max(min, (size * maxW) / w);
};
const clip = (t: string, fam: string, wt: number, size: number, maxW: number, ls = 0) => {
  if (textW(t, fam, wt, size, ls) <= maxW) return t;
  let s = t;
  while (s.length > 1 && textW(s + '…', fam, wt, size, ls) > maxW) s = s.slice(0, -1);
  return s.trimEnd() + '…';
};
// tách 2 dòng cân đối
const split2 = (t: string, fam: string, wt: number): string[] => {
  const ws = t.split(/\s+/).filter(Boolean);
  if (ws.length < 2) return [t];
  let best: string[] = [t], bw = Infinity;
  for (let i = 1; i < ws.length; i++) {
    const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' ');
    const m = Math.max(textW(a, fam, wt, 100), textW(b, fam, wt, 100));
    if (m < bw) { bw = m; best = [a, b]; }
  }
  return best;
};
// tên thương hiệu: 1 dòng nếu đủ to, không thì 2 dòng cân
function brandLines(t: string, fam: string, wt: number, size: number, maxW: number, min: number): { lines: string[]; size: number } {
  const s1 = fitSize(t, fam, wt, size, maxW, 0) * 0.985; // chừa sai số đo → không bị cắt '…' oan
  if (s1 >= size * 0.78 || !t.includes(' ')) return { lines: [clip(t, fam, wt, Math.max(min, s1), maxW)], size: Math.max(min, s1) };
  const ls = split2(t, fam, wt);
  const s2 = Math.min(size * 0.9, ...ls.map((l) => fitSize(l, fam, wt, size, maxW, 0))) * 0.985;
  if (s2 >= s1 * 1.05 || s1 < min) return { lines: ls.map((l) => clip(l, fam, wt, Math.max(min, s2), maxW)), size: Math.max(min, s2) };
  return { lines: [clip(t, fam, wt, Math.max(min, s1), maxW)], size: Math.max(min, s1) };
}
export const initials = (name: string) => {
  const skip = new Set(['CÔNG', 'TY', 'TNHH', 'CTY', 'CỔ', 'PHẦN', 'TRƯỜNG', 'THCS', 'THPT', 'TIỂU', 'HỌC', 'HỘI', 'NGHỊ', 'KHÁCH', 'HÀNG', 'SHOP', 'STORE', 'NHÀ']);
  const ws = (name || '').toUpperCase().split(/\s+/).filter((w) => w && !skip.has(w) && !/^\d+$/.test(w));
  const pick = (ws.length ? ws : (name || 'M').toUpperCase().split(/\s+/)).slice(0, 2);
  return pick.map((w) => w[0]).join('') || 'M';
};

// ---------- khung dáng (đơn vị = U) ----------
interface Box { x: number; y: number; w: number; h: number }
export function shapePath(shape: NPShape, W: number, H: number): string {
  const f = (x: number, y: number) => `${(x * W).toFixed(1)} ${(y * H).toFixed(1)}`;
  switch (shape) {
    case 'circle': return `M ${W / 2} 0 A ${W / 2} ${H / 2} 0 1 1 ${W / 2} ${H} A ${W / 2} ${H / 2} 0 1 1 ${W / 2} 0 Z`;
    case 'bubble': {
      const bh = H * 0.82, r = 8 * U;
      return `M ${r} 0 H ${W - r} Q ${W} 0 ${W} ${r} V ${bh - r} Q ${W} ${bh} ${W - r} ${bh} H ${W * 0.36} L ${W * 0.13} ${H} L ${W * 0.2} ${bh} H ${r} Q 0 ${bh} 0 ${bh - r} V ${r} Q 0 0 ${r} 0 Z`;
    }
    case 'shirt':
      return `M ${f(0.32, 0)} Q ${f(0.5, 0.16)} ${f(0.68, 0)} L ${f(1, 0.17)} L ${f(0.89, 0.38)} L ${f(0.8, 0.32)} L ${f(0.8, 1)} L ${f(0.2, 1)} L ${f(0.2, 0.32)} L ${f(0.11, 0.38)} L ${f(0, 0.17)} Z`;
    case 'house':
      return `M ${f(0.5, 0)} L ${f(1, 0.4)} L ${f(0.9, 0.4)} L ${f(0.9, 1)} L ${f(0.1, 1)} L ${f(0.1, 0.4)} L ${f(0, 0.4)} Z`;
    default: {
      const r = 0.8 * U;
      return `M ${r} 0 H ${W - r} Q ${W} 0 ${W} ${r} V ${H - r} Q ${W} ${H} ${W - r} ${H} H ${r} Q 0 ${H} 0 ${H - r} V ${r} Q 0 0 ${r} 0 Z`;
    }
  }
}
function safeBox(shape: NPShape, W: number, H: number, pad: number): Box {
  const fr = (x0: number, y0: number, x1: number, y1: number): Box => ({ x: x0 * W, y: y0 * H, w: (x1 - x0) * W, h: (y1 - y0) * H });
  switch (shape) {
    case 'circle': return fr(0.17, 0.15, 0.83, 0.86);
    case 'bubble': return { x: pad, y: pad, w: W - pad * 2, h: H * 0.82 - pad * 2 };
    case 'shirt': return fr(0.25, 0.2, 0.75, 0.95);
    case 'house': return fr(0.16, 0.36, 0.84, 0.95);
    default: return { x: pad, y: pad, w: W - pad * 2, h: H - pad * 2 };
  }
}

// ---------- phần tử dùng chung ----------
function Badge({ cx, cy, r, data, pal, font, invert = false }: { cx: number; cy: number; r: number; data: NPData; pal: NPPalette; font: NPFont; invert?: boolean }) {
  const id = useId().replace(/:/g, '');
  const fill = invert ? '#FFFFFF' : pal.ink;
  const tc = invert ? pal.ink : '#FFFFFF';
  if (data.logo) {
    return (
      <g>
        <clipPath id={`lg${id}`}><circle cx={cx} cy={cy} r={r} /></clipPath>
        <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" />
        <image href={data.logo} x={cx - r * 0.86} y={cy - r * 0.86} width={r * 1.72} height={r * 1.72} preserveAspectRatio="xMidYMid meet" clipPath={`url(#lg${id})`} />
      </g>
    );
  }
  const ini = initials(data.brand || '');
  const fs = fitSize(ini, font.family, font.weight, r * 0.95, r * 1.45);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <circle cx={cx} cy={cy} r={r * 0.82} fill="none" stroke={invert ? pal.accent : pal.accent} strokeWidth={r * 0.06} />
      <text x={cx} y={cy + fs * 0.35} textAnchor="middle" fontFamily={q(font.family)} fontWeight={font.weight} fontSize={fs} fill={tc} data-deco="1">{ini}</text>
    </g>
  );
}

function Ruling({ box, ruling, sp, color }: { box: Box; ruling: NPRuling; sp: number; color: string }) {
  const out: ReactNode[] = [];
  if (ruling === 'blank' || box.h < sp * 1.2) return null;
  if (ruling === 'lines') {
    for (let y = box.y + sp; y <= box.y + box.h + 0.5; y += sp) out.push(<line key={y} x1={box.x} x2={box.x + box.w} y1={y} y2={y} stroke={color} strokeWidth={0.22 * U} strokeOpacity={0.55} />);
  } else if (ruling === 'check') {
    const bs = sp * 0.5;
    for (let y = box.y + sp; y <= box.y + box.h + 0.5; y += sp) {
      out.push(<rect key={`b${y}`} x={box.x} y={y - bs - sp * 0.12} width={bs} height={bs} rx={bs * 0.18} fill="none" stroke={color} strokeWidth={0.26 * U} strokeOpacity={0.75} />);
      out.push(<line key={`l${y}`} x1={box.x + bs * 1.6} x2={box.x + box.w} y1={y} y2={y} stroke={color} strokeWidth={0.2 * U} strokeOpacity={0.45} />);
    }
  } else if (ruling === 'dots') {
    const s = sp * 0.72;
    for (let y = box.y + s * 0.5; y <= box.y + box.h; y += s) for (let x = box.x + s * 0.5; x <= box.x + box.w; x += s) out.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={0.28 * U} fill={color} fillOpacity={0.5} />);
  } else if (ruling === 'grid') {
    const s = sp * 0.72;
    for (let y = box.y; y <= box.y + box.h + 0.5; y += s) out.push(<line key={`h${y}`} x1={box.x} x2={box.x + box.w} y1={y} y2={y} stroke={color} strokeWidth={0.14 * U} strokeOpacity={0.4} />);
    for (let x = box.x; x <= box.x + box.w + 0.5; x += s) out.push(<line key={`v${x}`} x1={x} x2={x} y1={box.y} y2={box.y + box.h} stroke={color} strokeWidth={0.14 * U} strokeOpacity={0.4} />);
  }
  return <g data-ruling="1">{out}</g>;
}

// ---------- TỜ GIẤY NOTE (sticky / trang sổ / tờ hộp) ----------
export interface NoteSheetProps {
  spec: NPSpec; data: NPData; wMm: number; hMm: number; shape?: NPShape;
  paperHex?: string;      // màu giấy (chỉ để xem; in = không in nền)
  bleed?: boolean; print?: boolean; // print: không vẽ giấy, thêm CutContour (sticky bế)
  hand?: string[];        // chữ viết tay mẫu (chỉ cho texture 3D)
  compact?: boolean;      // bỏ slogan (tờ nhỏ trong bộ sticky)
  style?: CSSProperties;
  width?: number; height?: number; // khi lồng trong SVG khác
}
export function NoteSheetSvg({ spec, data, wMm, hMm, shape = 'sq', paperHex = '#FFFFFF', bleed = false, print = false, hand, compact, style, width, height }: NoteSheetProps) {
  const id = useId().replace(/:/g, '');
  const W = wMm * U, H = hMm * U;
  const b = bleed ? NP_BLEED_MM * U : 0;
  const pal = npPalette(spec.palette), font = npFont(spec.font);
  const d = shapePath(shape, W, H);
  const k = Math.max(0.55, Math.min(2.2, Math.min(wMm, hMm * 1.25) / 70));
  const pad = 4.2 * U * Math.min(1.4, Math.max(0.7, k));
  const S = safeBox(shape, W, H, pad);
  const L = spec.layout;
  const els: ReactNode[] = [];
  const bg: ReactNode[] = [];
  const txt = (x: number, y: number, t: string, o: { size: number; fam?: string; wt?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; ls?: number; deco?: boolean; key?: string; op?: number }) => (
    <text key={o.key || `${x}-${y}-${t}`} x={x} y={y} textAnchor={o.anchor || 'start'} fontFamily={q(o.fam || BODY)} fontWeight={o.wt || BW} fontSize={o.size}
      fill={o.fill || pal.ink} letterSpacing={o.ls || 0} opacity={o.op} data-deco={o.deco ? '1' : undefined}>{t}</text>
  );

  const brand = (data.brand || '').trim();
  const slogan = compact ? '' : (data.slogan || '').trim();
  const foot = [data.website, data.hotline].map((s) => (s || '').trim()).filter(Boolean).join('  ·  ');
  const headerLbl = (data.header || '').trim();
  const minTxt = 1.7 * U;

  // ---- vùng đầu (header) ----
  let top = S.y; // con trỏ y
  const STY = L === 'brush' || L === 'tile' || L === 'retro' || L === 'cute';
  const over: ReactNode[] = []; // hoạ tiết vẽ đè lên kẻ dòng
  const stripY = S.y + 3.2 * U * Math.min(1.3, k); // đáy dải trang trí trên (tile/retro)
  if (L === 'tile') {
    const c = stripY + b, n = Math.ceil((W + 2 * b) / c) + 1;
    const ph = paperHex;
    for (let i = 0; i < n; i++) {
      const x = -b + i * c, y = -b;
      bg.push(<g key={`tl${i}`}><rect x={x} y={y} width={c} height={c} fill={pal.ink} />
        {[[0, 0], [c, 0], [0, c], [c, c]].map(([dx, dy], j) => <circle key={j} cx={x + dx} cy={y + dy} r={c * 0.3} fill={ph} />)}
        <path d={`M ${x + c / 2} ${y + c * 0.2} L ${x + c * 0.8} ${y + c / 2} L ${x + c / 2} ${y + c * 0.8} L ${x + c * 0.2} ${y + c / 2} Z`} fill={pal.accent} /></g>);
    }
    bg.push(<rect key="tl-l" x={-b} y={stripY + 0.5 * U} width={W + 2 * b} height={0.35 * U} fill={pal.ink} />);
    top = stripY + 1.6 * U * k;
  } else if (L === 'retro') {
    const sh = (stripY + b) / 3;
    [pal.ink, '#F2B33D', pal.accent].forEach((cl, i) => bg.push(<rect key={`rs${i}`} x={-b} y={-b + i * sh} width={W + 2 * b} height={sh * 0.8} fill={cl} />));
    top = stripY + 1.6 * U * k;
  } else if (L === 'cute') {
    const n = Math.max(8, Math.round(W / (6 * U)));
    for (let i = 0; i <= n; i++) bg.push(<circle key={`cd${i}`} cx={(i + (i % 2 ? 0.5 : 0)) * W / n} cy={i % 2 ? S.y * 0.45 : S.y * 0.2} r={0.9 * U * Math.min(1.3, k)} fill={i % 3 === 0 ? pal.accent : pal.ink} fillOpacity={0.55} />);
  }
  const headH = Math.min((S.y + S.h - top) * (L === 'todo' ? 0.3 : 0.26), 22 * U * k);
  const brandSize0 = Math.min(5.2 * U * k, headH * 0.42);
  const footSize = Math.max(minTxt, Math.min(2.3 * U * k, S.h * 0.06));
  const footH = foot ? footSize * 1.9 : 0;

  if (L === 'band' || L === 'corner' || L === 'pattern' || L === 'bold' || L === 'todo' || STY) {
    const onBand = L === 'band';
    if (onBand) bg.push(<rect key="band" x={-b} y={-b} width={W + b * 2} height={S.y + headH + b} fill={pal.ink} />);
    if (L === 'pattern') {
      const n = Math.max(10, Math.round((W + H) / (5.5 * U)));
      for (let i = 0; i < n * 2; i++) {
        const t = i / (n * 2);
        const per = 2 * (W + H), p = t * per;
        const [x, y] = p < W ? [p, 0] : p < W + H ? [W, p - W] : p < 2 * W + H ? [W - (p - W - H), H] : [0, H - (p - 2 * W - H)];
        bg.push(<circle key={`pd${i}`} cx={x} cy={y} r={1.4 * U * Math.min(1.3, k)} fill={i % 2 ? pal.accent : pal.ink} fillOpacity={0.85} />);
      }
    }
    const fg = onBand ? '#FFFFFF' : pal.ink;
    const useBadge = L !== 'todo' && headH > 9 * U;
    const r = useBadge ? Math.min(headH * 0.36, 7.5 * U * k) : 0;
    const tx = useBadge ? S.x + r * 2 + (L === 'brush' ? r * 0.4 : 0) + 2.2 * U * k : S.x;
    const tw = S.x + S.w - tx;
    if (L === 'todo') {
      const lbl = headerLbl || 'To-do';
      const ls = fitSize(lbl, font.family, font.weight, Math.min(7 * U * k, headH * 0.55), S.w * 0.95, minTxt);
      els.push(txt(S.x, top + ls * 0.95, clip(lbl, font.family, font.weight, ls, S.w), { size: ls, fam: font.family, wt: font.weight, key: 'todo' }));
      const bs = Math.max(minTxt, Math.min(2.4 * U * k, headH * 0.22));
      if (brand) els.push(txt(S.x, top + ls * 0.95 + bs * 1.55, clip(brand, BODY, 800, bs, S.w, 0.3 * U), { size: bs, wt: 800, fill: pal.accent, ls: 0.3 * U, key: 'tb' }));
      bg.push(<line key="tl" x1={S.x} x2={S.x + S.w} y1={top + headH - 1.2 * U} y2={top + headH - 1.2 * U} stroke={pal.accent} strokeWidth={0.5 * U} />);
    } else {
      if (useBadge && L === 'cute' && !data.logo) {
        const cx = S.x + r, cy = top + headH * 0.52, e = r * 0.92;
        bg.push(<g key="cat">
          <path d={`M ${cx - e * 0.92} ${cy - e * 0.2} L ${cx - e * 0.78} ${cy - e * 1.05} L ${cx - e * 0.28} ${cy - e * 0.72} Z M ${cx + e * 0.92} ${cy - e * 0.2} L ${cx + e * 0.78} ${cy - e * 1.05} L ${cx + e * 0.28} ${cy - e * 0.72} Z`} fill={pal.ink} />
          <ellipse cx={cx} cy={cy} rx={e} ry={e * 0.82} fill={pal.ink} />
          <circle cx={cx - e * 0.36} cy={cy - e * 0.08} r={e * 0.11} fill="#FFFFFF" /><circle cx={cx + e * 0.36} cy={cy - e * 0.08} r={e * 0.11} fill="#FFFFFF" />
          <circle cx={cx - e * 0.58} cy={cy + e * 0.24} r={e * 0.13} fill={pal.accent} /><circle cx={cx + e * 0.58} cy={cy + e * 0.24} r={e * 0.13} fill={pal.accent} />
          <path d={`M ${cx - e * 0.18} ${cy + e * 0.18} q ${e * 0.09} ${e * 0.13} ${e * 0.18} 0 q ${e * 0.09} ${e * 0.13} ${e * 0.18} 0`} stroke="#FFFFFF" strokeWidth={e * 0.07} fill="none" strokeLinecap="round" />
        </g>);
      } else if (useBadge) els.push(<g key="badge"><Badge cx={S.x + r} cy={top + headH * 0.48} r={r} data={data} pal={pal} font={font} invert={onBand} /></g>);
      if (useBadge && L === 'brush') {
        const er = r * 1.28, C = 2 * Math.PI * er;
        bg.push(<circle key="enso" cx={S.x + r} cy={top + headH * 0.48} r={er} fill="none" stroke={pal.accent} strokeWidth={r * 0.16} strokeLinecap="round" strokeDasharray={`${C * 0.84} ${C}`} transform={`rotate(-58 ${S.x + r} ${top + headH * 0.48})`} opacity={0.9} />);
      }
      const bl0 = brandLines(brand || ' ', font.family, font.weight, brandSize0, tw, minTxt);
      const sl = slogan ? Math.max(minTxt, Math.min(2.4 * U * k, bl0.size * 0.55)) : 0;
      // 2 dòng phải lọt chiều cao dải đầu
      const room = headH * 0.92 - (slogan ? sl * 1.5 : 0);
      const fitH = Math.max(minTxt, Math.min(bl0.size, room / (bl0.lines.length * 1.08)));
      const bl = fitH < bl0.size ? brandLines(brand || ' ', font.family, font.weight, fitH, tw, minTxt) : bl0;
      const blockH = bl.lines.length * bl.size * 1.08 + (slogan ? sl * 1.5 : 0);
      let y = top + headH * 0.48 - blockH / 2 + bl.size * 0.86;
      bl.lines.forEach((ln, i) => { els.push(txt(tx, y + i * bl.size * 1.08, ln, { size: bl.size, fam: font.family, wt: font.weight, fill: fg, key: `br${i}` })); });
      y += (bl.lines.length - 1) * bl.size * 1.08;
      if (slogan) els.push(txt(tx, y + sl * 1.45, clip(slogan, BODY, BW, sl, tw), { size: sl, fill: onBand ? '#FFFFFF' : pal.accent, key: 'sl', op: onBand ? 0.9 : 1 }));
      if (L === 'brush') {
        const y0 = top + headH - 0.9 * U, x0 = S.x, x1 = S.x + S.w, t = 1.1 * U * Math.min(1.3, k);
        bg.push(<path key="hl" d={`M ${x0} ${y0} Q ${x0 + S.w * 0.3} ${y0 - t * 0.9} ${x1 - S.w * 0.08} ${y0 - t * 0.2} L ${x1} ${y0 + t * 0.15} Q ${x0 + S.w * 0.45} ${y0 + t * 0.7} ${x0 + t} ${y0 + t * 0.55} Z`} fill={pal.ink} />);
      } else if (L === 'retro') {
        [pal.ink, '#F2B33D', pal.accent].forEach((cl, i) => bg.push(<line key={`hl${i}`} x1={S.x} x2={S.x + S.w} y1={top + headH - 1.6 * U + i * 0.7 * U} y2={top + headH - 1.6 * U + i * 0.7 * U} stroke={cl} strokeWidth={0.4 * U} />));
      } else if (L === 'cute') {
        const y0 = top + headH - 0.6 * U, n = Math.max(6, Math.round(S.w / (2.4 * U)));
        bg.push(<path key="hl" d={Array.from({ length: n }, (_, i) => `${i ? 'L' : 'M'} ${S.x + i * S.w / (n - 1)} ${y0 + (i % 2 ? -0.5 : 0.5) * U}`).join(' ')} stroke={pal.accent} strokeWidth={0.4 * U} fill="none" strokeLinejoin="round" />);
      } else if (!onBand) bg.push(<line key="hl" x1={S.x} x2={S.x + S.w} y1={top + headH - 0.6 * U} y2={top + headH - 0.6 * U} stroke={pal.accent} strokeWidth={0.4 * U} />);
    }
    top += headH + 1.4 * U * k;
  } else {
    // tối giản: tiêu đề trang nhỏ trên cùng
    if (headerLbl) {
      const hs = Math.max(minTxt, Math.min(3 * U * k, S.h * 0.08));
      els.push(txt(S.x, top + hs, clip(headerLbl.toUpperCase(), BODY, 800, hs, S.w * 0.7, 0.6 * U), { size: hs, wt: 800, ls: 0.6 * U, key: 'mh' }));
      top += hs * 2;
    }
  }

  // ---- logo chìm (bold) ----
  const midH = S.y + S.h - footH - top;
  if (L === 'bold' && midH > 10 * U) {
    const r = Math.min(S.w, midH) * 0.36;
    const cx = S.x + S.w / 2, cy = top + midH / 2;
    if (data.logo) bg.push(<image key="wm" href={data.logo} x={cx - r} y={cy - r} width={r * 2} height={r * 2} opacity={0.08} preserveAspectRatio="xMidYMid meet" />);
    else {
      const ini = initials(brand);
      const fs = fitSize(ini, font.family, font.weight, r * 1.2, r * 1.8);
      bg.push(<circle key="wmc" cx={cx} cy={cy} r={r} fill={pal.accent} fillOpacity={0.1} />);
      els.push(txt(cx, cy + fs * 0.36, ini, { size: fs, fam: font.family, wt: font.weight, fill: pal.ink, anchor: 'middle', deco: true, key: 'wmt', op: 0.08 }));
    }
  }

  // ---- kẻ dòng ----
  const sp = Math.max(4.6 * U, Math.min(7.5 * U, 6.4 * U * Math.min(1.25, k)));
  const rBox: Box = { x: S.x, y: top, w: S.w, h: Math.max(0, midH - 1 * U) };
  bg.push(<Ruling key="rul" box={rBox} ruling={spec.ruling} sp={sp} color={pal.ink} />);
  if (STY && rBox.h > 12 * U) {
    const cs = Math.min(S.w * 0.2, rBox.h * 0.32, 14 * U * k);
    const cx = S.x + S.w - cs * 0.62, cy = rBox.y + rBox.h - cs * 0.62;
    if (L === 'brush') {
      const sz = cs * 0.72;
      over.push(<g key="seal"><rect x={cx - sz / 2} y={cy - sz / 2} width={sz} height={sz} rx={sz * 0.08} fill={pal.accent} />
        <rect x={cx - sz * 0.38} y={cy - sz * 0.38} width={sz * 0.76} height={sz * 0.76} fill="none" stroke="#FFFFFF" strokeWidth={sz * 0.05} />
        <path d={`M ${cx - sz * 0.22} ${cy - sz * 0.12} H ${cx + sz * 0.22} M ${cx} ${cy - sz * 0.26} V ${cy + sz * 0.26} M ${cx - sz * 0.22} ${cy + sz * 0.14} H ${cx + sz * 0.22}`} stroke="#FFFFFF" strokeWidth={sz * 0.07} /></g>);
    } else if (L === 'tile') {
      const sz = cs * 0.5;
      over.push(<g key="dia"><path d={`M ${cx} ${cy - sz} L ${cx + sz} ${cy} L ${cx} ${cy + sz} L ${cx - sz} ${cy} Z`} fill={pal.ink} />
        <path d={`M ${cx} ${cy - sz * 0.55} L ${cx + sz * 0.55} ${cy} L ${cx} ${cy + sz * 0.55} L ${cx - sz * 0.55} ${cy} Z`} fill={pal.accent} />
        <circle cx={cx} cy={cy} r={sz * 0.16} fill={pal.ink} /></g>);
    } else if (L === 'retro') {
      const R = cs * 0.6, by = cy + R * 0.45;
      over.push(<g key="rb">{[pal.ink, '#F2B33D', pal.accent].map((cl, i) => <path key={i} d={`M ${cx - R + i * R * 0.24} ${by} A ${R - i * R * 0.24} ${R - i * R * 0.24} 0 0 1 ${cx + R - i * R * 0.24} ${by}`} stroke={cl} strokeWidth={R * 0.2} fill="none" />)}</g>);
    } else if (L === 'cute') {
      const st = (x: number, y: number, r: number, cl: string, key: string) => <path key={key} d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`} fill={cl} />;
      over.push(st(cx, cy, cs * 0.34, pal.accent, 'st1'), st(cx - cs * 0.5, cy - cs * 0.32, cs * 0.18, pal.ink, 'st2'));
    }
  }

  // ---- chữ viết tay mẫu (3D) ----
  if (hand?.length && spec.ruling !== 'blank') {
    const hs = sp * 0.62;
    hand.forEach((h, i) => {
      const y = top + sp * (i + 1) - sp * 0.16;
      if (y > top + rBox.h) return;
      const x0 = S.x + (spec.ruling === 'check' ? sp * 0.95 : sp * 0.2);
      els.push(<text key={`hd${i}`} x={x0} y={y} fontFamily={q(HAND)} fontWeight={700} fontSize={hs} fill="#24408E" data-deco="1">{clip(h, HAND, 700, hs, S.x + S.w - x0)}</text>);
    });
    if (spec.ruling === 'check') bg.push(<path key="tick" d={`M ${S.x + sp * 0.08} ${top + sp * 0.74} l ${sp * 0.14} ${sp * 0.16} l ${sp * 0.3} ${-sp * 0.42}`} stroke="#24408E" strokeWidth={0.5 * U} fill="none" strokeLinecap="round" />);
  }

  // ---- chân trang ----
  if (foot) {
    let ft = foot;
    if (data.event && L !== 'minimal' && !compact) ft = `${data.event.trim()}  ·  ${foot}`;
    const fs = fitSize(ft, BODY, BW, footSize, S.w, minTxt);
    const fy = S.y + S.h - footSize * 0.35;
    if (L === 'minimal') {
      const r = Math.min(footSize * 1.3, 4.2 * U * k);
      const tw = S.w - r * 2 - 1.6 * U;
      const fs2 = fitSize(foot, BODY, BW, footSize, tw, minTxt);
      els.push(<g key="mb"><Badge cx={S.x + S.w - r} cy={fy - r * 0.55} r={r} data={data} pal={pal} font={font} /></g>);
      els.push(txt(S.x, fy, clip(foot, BODY, BW, fs2, tw), { size: fs2, key: 'ft' }));
      if (brand) {
        const bs = Math.max(minTxt, Math.min(fs2 * 1.25, 3 * U * k));
        if (fy - fs2 * 1.5 - bs > top) els.push(txt(S.x, fy - fs2 * 1.5, clip(brand, font.family, font.weight, bs, tw), { size: bs, fam: font.family, wt: font.weight, key: 'mbn' }));
      }
    } else {
      els.push(txt(S.x + S.w / 2, fy, clip(ft, BODY, BW, fs, S.w), { size: fs, anchor: 'middle', fill: pal.ink, key: 'ft', op: 0.85 }));
    }
  }

  const vb = `${-b} ${-b} ${W + b * 2} ${H + b * 2}`;
  return (
    <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" style={style} width={width} height={height} data-safe={`${S.x} ${S.y} ${S.w} ${S.h}`} data-shape={shape} data-w={wMm} data-h={hMm}>
      <defs>
        <mask id={`m${id}`}><path d={d} fill="#fff" stroke="#fff" strokeWidth={b * 2} /></mask>
      </defs>
      {!print && <path d={d} fill={paperHex} />}
      <g mask={`url(#m${id})`}>{bg}{over}</g>
      <path data-np-shape="1" d={d} fill="none" stroke="none" />
      <g data-content="1">{els}</g>
      {print && (
        <g id="CutContour"><path d={d} fill="none" stroke="#FF00FF" strokeWidth={0.25 * U} /></g>
      )}
    </svg>
  );
}

// ---------- BÌA (sổ note xé / mặt trước bộ sticky) ----------
function CoverArt({ spec, data, W, H, b }: { spec: NPSpec; data: NPData; W: number; H: number; b: number }) {
  const pal = npPalette(spec.palette), font = npFont(spec.font);
  const k = Math.min(W, H * 0.75) / (100 * U);
  const dark = spec.layout !== 'minimal' && spec.layout !== 'pattern';
  const bgc = dark ? pal.ink : pal.soft;
  const fg = dark ? '#FFFFFF' : pal.ink;
  const brand = (data.brand || '').trim();
  const pad = 9 * U * Math.max(0.7, k);
  const tw = W - pad * 2;
  const r = Math.min(W, H) * 0.17;
  const cy = H * 0.36;
  const bl = brandLines(brand || ' ', font.family, font.weight, 9 * U * k, tw, 2 * U);
  const sl = (data.slogan || '').trim();
  const ss = Math.max(2 * U, Math.min(3.6 * U * k, bl.size * 0.5));
  const lbl = (data.header || 'Ghi chú').toUpperCase();
  const foot = [data.website, data.hotline].filter((s) => (s || '').trim()).join('  ·  ');
  const fs = fitSize(foot, BODY, BW, 2.8 * U * k, tw, 1.8 * U);
  let y = cy + r + bl.size * 1.5;
  const els: ReactNode[] = [];
  bl.lines.forEach((ln, i) => { els.push(<text key={`cb${i}`} x={W / 2} y={y + i * bl.size * 1.1} textAnchor="middle" fontFamily={q(font.family)} fontWeight={font.weight} fontSize={bl.size} fill={fg}>{ln}</text>); });
  y += (bl.lines.length - 1) * bl.size * 1.1;
  const ly = Math.max(H * 0.72, y + (sl ? ss * 1.8 : 0) + Math.max(2 * U, 2.6 * U * k) * 2.2);
  if (sl) els.push(<text key="cs" x={W / 2} y={y + ss * 1.8} textAnchor="middle" fontFamily={q(BODY)} fontWeight={BW} fontSize={ss} fill={dark ? pal.accent : pal.accent}>{clip(sl, BODY, BW, ss, tw)}</text>);
  return (
    <g>
      <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} fill={bgc} />
      {spec.layout === 'pattern' && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i % 7) * W / 6} cy={i < 7 ? -U : H + U} r={4 * U * k} fill={pal.accent} fillOpacity={0.35} />)}
      {spec.layout === 'band' && <rect x={-b} y={H * 0.78} width={W + b * 2} height={H * 0.22 + b} fill={pal.accent} />}
      {spec.layout === 'bold' && <circle cx={W / 2} cy={cy} r={r * 2.2} fill="#FFFFFF" fillOpacity={0.06} />}
      <rect x={pad * 0.5} y={pad * 0.5} width={W - pad} height={H - pad} rx={2 * U} fill="none" stroke={pal.accent} strokeWidth={0.5 * U} strokeOpacity={0.7} />
      <Badge cx={W / 2} cy={cy} r={r} data={data} pal={pal} font={font} invert={dark} />
      {els}
      <text x={W / 2} y={ly} textAnchor="middle" fontFamily={q(BODY)} fontWeight={800} fontSize={Math.max(2 * U, 2.6 * U * k)} letterSpacing={1.2 * U * k} fill={fg} opacity={0.8}>{clip(lbl, BODY, 800, Math.max(2 * U, 2.6 * U * k), tw, 1.2 * U * k)}</text>
      {foot && <text x={W / 2} y={H - pad * 0.95} textAnchor="middle" fontFamily={q(BODY)} fontWeight={BW} fontSize={fs} fill={spec.layout === 'band' ? '#FFFFFF' : fg}>{clip(foot, BODY, BW, fs, tw)}</text>}
    </g>
  );
}

export function PadCoverSvg({ spec, data, wMm, hMm, bleed = false, style }: { spec: NPSpec; data: NPData; wMm: number; hMm: number; bleed?: boolean; style?: CSSProperties }) {
  const W = wMm * U, H = hMm * U, b = bleed ? NP_BLEED_MM * U : 0;
  return (
    <svg viewBox={`${-b} ${-b} ${W + b * 2} ${H + b * 2}`} xmlns="http://www.w3.org/2000/svg" style={style} data-safe={`${0} ${0} ${W} ${H}`}>
      <CoverArt spec={spec} data={data} W={W} H={H} b={b} />
    </svg>
  );
}

// ---------- HỘP NOTE VUÔNG: dải in 4 mặt hông (360×90mm) ----------
function CubeWrapArt({ spec, data, b }: { spec: NPSpec; data: NPData; b: number }) {
  const pal = npPalette(spec.palette), font = npFont(spec.font);
  const F = CUBE_MM * U, Wt = F * 4;
  const dark = spec.layout === 'band' || spec.layout === 'bold' || spec.layout === 'todo';
  const bgc = dark ? pal.ink : pal.soft, fg = dark ? '#FFFFFF' : pal.ink;
  const pad = 9 * U, tw = F - pad * 2;
  const brand = (data.brand || '').trim();
  const els: ReactNode[] = [];
  // mặt 1: logo + tên
  const r = 15 * U;
  els.push(<g key="b0"><Badge cx={F / 2} cy={F * 0.36} r={r} data={data} pal={pal} font={font} invert={dark} /></g>);
  const bl = brandLines(brand || ' ', font.family, font.weight, 8.5 * U, tw, 2.4 * U);
  bl.lines.forEach((ln, i) => els.push(<text key={`c0${i}`} x={F / 2} y={F * 0.36 + r + bl.size * 1.35 + i * bl.size * 1.1} textAnchor="middle" fontFamily={q(font.family)} fontWeight={font.weight} fontSize={bl.size} fill={fg}>{ln}</text>));
  // mặt 2: slogan lớn
  const sl = (data.slogan || brand).trim();
  const sls = split2(sl, font.family, font.weight);
  const ss = Math.min(9 * U, ...sls.map((l) => fitSize(l, font.family, font.weight, 9 * U, tw, 2.4 * U)));
  sls.forEach((ln, i) => els.push(<text key={`c1${i}`} x={F * 1.5} y={F / 2 - (sls.length - 1) * ss * 0.6 + ss * 0.35 + i * ss * 1.2} textAnchor="middle" fontFamily={q(font.family)} fontWeight={font.weight} fontSize={ss} fill={fg}>{ln}</text>));
  // mặt 3: chữ viết tắt lớn + website
  const ini = initials(brand);
  const is = fitSize(ini, font.family, font.weight, 34 * U, tw);
  els.push(<text key="c2" x={F * 2.5} y={F * 0.56} textAnchor="middle" fontFamily={q(font.family)} fontWeight={font.weight} fontSize={is} fill={pal.accent}>{ini}</text>);
  const web = (data.website || '').trim();
  if (web) { const ws = fitSize(web, BODY, 800, 5 * U, tw, 2 * U); els.push(<text key="c2w" x={F * 2.5} y={F * 0.8} textAnchor="middle" fontFamily={q(BODY)} fontWeight={800} fontSize={ws} fill={fg}>{web}</text>); }
  // mặt 4: hotline + sự kiện
  const hl = (data.hotline || '').trim();
  const ev = (data.event || data.header || '').trim();
  if (ev) { const es = fitSize(ev, BODY, 800, 6 * U, tw, 2 * U, 0.6 * U); els.push(<text key="c3e" x={F * 3.5} y={F * 0.38} textAnchor="middle" fontFamily={q(BODY)} fontWeight={800} fontSize={es} fill={pal.accent} letterSpacing={0.6 * U}>{clip(ev.toUpperCase(), BODY, 800, es, tw, 0.6 * U)}</text>); }
  if (hl) { const hs = fitSize(hl, font.family, font.weight, 10 * U, tw, 2.4 * U); els.push(<text key="c3h" x={F * 3.5} y={F * 0.6} textAnchor="middle" fontFamily={q(font.family)} fontWeight={font.weight} fontSize={hs} fill={fg}>{hl}</text>); }
  return (
    <g>
      <rect x={-b} y={-b} width={Wt + b * 2} height={F + b * 2} fill={bgc} />
      {/* sọc chéo liền mạch qua 4 mặt */}
      {Array.from({ length: 28 }, (_, i) => (
        <path key={`s${i}`} d={`M ${i * 15 * U - 40 * U} ${F + b} L ${i * 15 * U + 10 * U} ${F * 0.8}`} stroke={pal.accent} strokeWidth={2.2 * U} strokeOpacity={dark ? 0.35 : 0.5} />
      ))}
      <rect x={-b} y={F * 0.9} width={Wt + b * 2} height={F * 0.1 + b} fill={pal.accent} />
      {els}
    </g>
  );
}
export function CubeSideSvg({ spec, data, side, bleed = false, style }: { spec: NPSpec; data: NPData; side: number; bleed?: boolean; style?: CSSProperties }) {
  const F = CUBE_MM * U, b = bleed ? NP_BLEED_MM * U : 0;
  const pad = 9 * U;
  return (
    <svg viewBox={`${side * F - b} ${-b} ${F + b * 2} ${F + b * 2}`} xmlns="http://www.w3.org/2000/svg" style={style} data-safe={`${side * F + pad * 0.5} ${pad * 0.5} ${F - pad} ${F - pad}`} data-side={side}>
      <CubeWrapArt spec={spec} data={data} b={b} />
    </svg>
  );
}
export function CubeWrapSvg({ spec, data, style }: { spec: NPSpec; data: NPData; style?: CSSProperties }) {
  const F = CUBE_MM * U;
  return (
    <svg viewBox={`0 0 ${F * 4} ${F}`} xmlns="http://www.w3.org/2000/svg" style={style}>
      <CubeWrapArt spec={spec} data={data} b={0} />
      {[1, 2, 3].map((i) => <line key={i} x1={i * F} x2={i * F} y1={0} y2={F} stroke="#FF00FF" strokeWidth={0.4 * U} strokeDasharray={`${2 * U} ${1.5 * U}`} />)}
    </svg>
  );
}

// ---------- BỘ STICKY BÌA CỨNG ----------
export function SetCoverSvg({ spec, data, bleed = false, style }: { spec: NPSpec; data: NPData; bleed?: boolean; style?: CSSProperties }) {
  const W = SET.wMm * U, H = SET.hMm * U, sp = SET.spineMm * U, b = bleed ? NP_BLEED_MM * U : 0;
  const pal = npPalette(spec.palette);
  const Wt = W * 2 + sp;
  const foot = [data.brand, data.website, data.hotline].filter((s) => (s || '').trim()).join('  ·  ');
  const fs = fitSize(foot, BODY, BW, 2.4 * U, W - 16 * U, 1.7 * U);
  const dark = spec.layout !== 'minimal' && spec.layout !== 'pattern';
  return (
    <svg viewBox={`${-b} ${-b} ${Wt + b * 2} ${H + b * 2}`} xmlns="http://www.w3.org/2000/svg" style={style} data-safe={`0 0 ${Wt} ${H}`}>
      <rect x={-b} y={-b} width={Wt + b * 2} height={H + b * 2} fill={dark ? pal.ink : pal.soft} />
      <rect x={W} y={-b} width={sp} height={H + b * 2} fill={pal.accent} />
      <g transform={`translate(${W + sp} 0)`}><CoverArt spec={spec} data={data} W={W} H={H} b={0} /></g>
      <text x={W / 2} y={H - 10 * U} textAnchor="middle" fontFamily={q(BODY)} fontWeight={BW} fontSize={fs} fill={dark ? '#FFFFFF' : pal.ink} opacity={0.85}>{clip(foot, BODY, BW, fs, W - 16 * U)}</text>
      {bleed && <line x1={W} x2={W} y1={-b} y2={H + b} stroke="#FF00FF" strokeWidth={0.3 * U} strokeDasharray={`${2 * U} ${1.5 * U}`} data-fold="1" />}
      {bleed && <line x1={W + sp} x2={W + sp} y1={-b} y2={H + b} stroke="#FF00FF" strokeWidth={0.3 * U} strokeDasharray={`${2 * U} ${1.5 * U}`} data-fold="1" />}
    </svg>
  );
}
// mặt trong bìa (mở phẳng): nền + chỗ dán sticky (xem trước) — withPads=false cho texture 3D
export function SetInsideSvg({ spec, data, withPads = true, style }: { spec: NPSpec; data: NPData; withPads?: boolean; style?: CSSProperties }) {
  const W = SET.wMm * U, H = SET.hMm * U, sp = SET.spineMm * U;
  const pal = npPalette(spec.palette), font = npFont(spec.font);
  const Wt = W * 2 + sp;
  const brand = (data.brand || '').trim();
  const bs = fitSize(brand, font.family, font.weight, 4.4 * U, W - 20 * U, 2 * U);
  const paper = npPaper(spec.paper).hex;
  const [big, small] = SET_PADS;
  return (
    <svg viewBox={`0 0 ${Wt} ${H}`} xmlns="http://www.w3.org/2000/svg" style={style}>
      <rect x={0} y={0} width={Wt} height={H} fill="#FBFAF7" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={W * 0.1 + i * W * 0.1} cy={H * 0.94} r={1.1 * U} fill={pal.accent} fillOpacity={0.45} />)}
      <rect x={W} y={0} width={sp} height={H} fill={pal.soft} />
      <text x={W / 2} y={H * 0.1} textAnchor="middle" fontFamily={q(font.family)} fontWeight={font.weight} fontSize={bs} fill={pal.ink}>{clip(brand, font.family, font.weight, bs, W - 20 * U)}</text>
      {withPads && (
        <>
          {Array.from({ length: FLAG.n }, (_, i) => (
            <g key={`f${i}`} transform={`translate(${W * 0.14} ${H * 0.2 + i * (FLAG.wMm + FLAG.gapMm) * U * 0.82})`}>
              <rect width={FLAG.hMm * U * 1.4} height={FLAG.wMm * U * 0.8} rx={0.6 * U} fill="#FFFFFF" stroke="#DDD" strokeWidth={0.2 * U} />
              <rect width={FLAG.hMm * U * 0.34} height={FLAG.wMm * U * 0.8} rx={0.6 * U} fill={FLAG_COLORS[i]} />
            </g>
          ))}
          <g transform={`translate(${W + sp + (W - big.wMm * U) / 2} ${H * 0.16})`}>
            <NoteSheetSvg spec={spec} data={data} wMm={big.wMm} hMm={big.hMm} shape="rect" paperHex={paper} compact width={big.wMm * U} height={big.hMm * U} />
          </g>
          <g transform={`translate(${W + sp + (W - small.wMm * U) / 2} ${H * 0.16 + big.hMm * U + 8 * U})`}>
            <NoteSheetSvg spec={spec} data={data} wMm={small.wMm} hMm={small.hMm} shape="rect" paperHex={npPaper('pink').hex} compact width={small.wMm * U} height={small.hMm * U} />
          </g>
        </>
      )}
    </svg>
  );
}
// tờ flag đánh dấu (5 dải màu, đầu dải in màu, thân trong/ trắng có tên nhỏ)
export function FlagsSvg({ spec, data, bleed = false, style }: { spec: NPSpec; data: NPData; bleed?: boolean; style?: CSSProperties }) {
  const fw = FLAG.wMm * U, fh = FLAG.hMm * U, g = FLAG.gapMm * U, b = bleed ? NP_BLEED_MM * U : 0;
  const Wt = FLAG.n * fw + (FLAG.n - 1) * g;
  const pal = npPalette(spec.palette);
  const t = (data.brand || '').trim();
  const fs = Math.max(1.7 * U, fitSize(t, BODY, 800, 2.6 * U, fh * 0.62, 1.7 * U));
  return (
    <svg viewBox={`${-b} ${-b} ${Wt + b * 2} ${fh + b * 2}`} xmlns="http://www.w3.org/2000/svg" style={style} data-safe={`0 0 ${Wt} ${fh}`}>
      {Array.from({ length: FLAG.n }, (_, i) => (
        <g key={i} transform={`translate(${i * (fw + g)} 0)`}>
          <rect width={fw} height={fh} fill="#FFFFFF" stroke="#E2E2E2" strokeWidth={0.15 * U} />
          <rect width={fw} height={fh * 0.24} fill={FLAG_COLORS[i]} />
          <text transform={`translate(${fw * 0.62} ${fh * 0.94}) rotate(-90)`} fontFamily={q(BODY)} fontWeight={800} fontSize={fs} fill={pal.ink} opacity={0.55}>{clip(t, BODY, 800, fs, fh * 0.64)}</text>
        </g>
      ))}
    </svg>
  );
}

// ---------- PDF nhiều trang, mỗi trang khổ riêng (lề xén + vạch cắt) ----------
export interface NPPdfPage { el: SVGSVGElement; trim: { wMm: number; hMm: number }; bleed: number; dpi?: number }
export async function npPdf(pages: NPPdfPage[], fontCss: string): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  let pdf: InstanceType<typeof jsPDF> | null = null;
  for (const pg of pages) {
    const { pageW, pageH } = printPageDims(pg.trim, pg.bleed);
    const orientation = pageW >= pageH ? 'landscape' : 'portrait';
    if (!pdf) pdf = new jsPDF({ unit: 'mm', format: [pageW, pageH], orientation, compress: true });
    else pdf.addPage([pageW, pageH], orientation);
    const dpi = pg.dpi || 300;
    const wMm = pg.trim.wMm + pg.bleed * 2, hMm = pg.trim.hMm + pg.bleed * 2;
    const outW = Math.round((wMm / 25.4) * dpi), outH = Math.round((hMm / 25.4) * dpi);
    const c = await svgToCanvas(await selfContainedSvg(pg.el, fontCss, { outline: true }), outW, outH, '#ffffff');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    drawPrintPage(pdf as any, c.toDataURL('image/jpeg', 0.92), outW, outH, pg.trim, pg.bleed);
  }
  return pdf!.output('blob');
}

// kích thước tờ chính theo loại
export function mainSheetDims(spec: NPSpec): { wMm: number; hMm: number; shape: NPShape } {
  if (spec.kind === 'sticky') { const s = npShape(spec.shape); return { wMm: s.wMm, hMm: s.hMm, shape: s.id }; }
  if (spec.kind === 'pad') { const s = NP_PAD_SIZES.find((p) => p.id === spec.padSize) || NP_PAD_SIZES[0]; return { wMm: s.wMm, hMm: s.hMm, shape: 'rect' }; }
  if (spec.kind === 'cube') return { wMm: CUBE_MM, hMm: CUBE_MM, shape: 'rect' };
  return { wMm: SET_PADS[0].wMm, hMm: SET_PADS[0].hMm, shape: 'rect' };
}
// màu giấy tờ chính (pad/cube: trắng; sticky/set: theo chọn)
export const mainPaper = (spec: NPSpec) => (spec.kind === 'pad' || spec.kind === 'cube' ? '#FFFFFF' : npPaper(spec.paper).hex);
export const HAND_SAMPLE = ['Gọi lại khách 3h chiều', 'Gửi báo giá cho chị Thu Hà', 'Họp nhóm thứ Sáu', 'Mua mực in'];
