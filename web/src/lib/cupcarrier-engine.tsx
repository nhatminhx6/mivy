'use client';
// Túi đựng ly trà sữa / cà phê mang đi: túi PE 1–2 ly (quai áo thun hoặc quai bấm lỗ, đáy xếp hông vừa đế ly Ø9–10cm),
// túi giấy kraft đựng 2–4 ly (có khay giấy cài ly), túi vải không dệt 2 ly (dùng lại).
// In flexo / lụa 1–2 màu mực đặc trên nền vật liệu (màng / giấy / vải KHÔNG phải mực) → mỗi bố cục chỉ dùng đúng số màu khách chọn.
// Engine SVG đơn vị mm (gốc trái-trên), render code 100% (0 AI). Chữ đo thật bằng canvas, co cho vừa vùng in.

import { useId, type CSSProperties, type ReactNode } from 'react';
import { TP_INKS, measure, tpInk, logoToMask, useTPFonts, TP_FONT_CSS, type TPLogo } from './tape-engine';
import { qrPath } from './flyer-qr';

export { logoToMask, useTPFonts as useCCFonts };
export const CC_FONT_CSS = TP_FONT_CSS;
export type CCLogo = TPLogo;
export const CC_INKS = TP_INKS;
export const ccInk = tpInk;

// ---------- loại túi & khổ ----------
export type CCKind = 'pe' | 'kraft' | 'fabric';
export const CC_KINDS: { id: CCKind; name: string; sub: string }[] = [
  { id: 'pe', name: 'Túi PE 1–2 ly', sub: 'Màng PE quai xách, đáy xếp hông vừa đế ly — rẻ, phổ biến nhất' },
  { id: 'kraft', name: 'Túi giấy kraft 2–4 ly', sub: 'Túi giấy đáy vuông quai dẹt + khay giấy cài ly — sang, thân thiện' },
  { id: 'fabric', name: 'Túi vải không dệt 2 ly', sub: 'Túi vải dùng lại nhiều lần, quai may — quà khách quen' },
];
/** w/h: mặt túi (mm); g: xếp hông đáy (tổng, PE/vải); d: chiều sâu đáy (kraft); cups: số ly */
export interface CCSize { id: string; kind: CCKind; name: string; w: number; h: number; g: number; d: number; cups: number }
export const CC_SIZES: CCSize[] = [
  { id: 'pe1', kind: 'pe', name: '1 ly · 15 × 30 cm (đáy 10)', w: 150, h: 300, g: 100, d: 0, cups: 1 },
  { id: 'pe2', kind: 'pe', name: '2 ly · 26 × 30 cm (đáy 10)', w: 260, h: 300, g: 100, d: 0, cups: 2 },
  { id: 'kraft2', kind: 'kraft', name: '2 ly · 21 × 11,5 × 12,5 cm', w: 210, h: 125, g: 0, d: 115, cups: 2 },
  { id: 'kraft4', kind: 'kraft', name: '4 ly · 22 × 22 × 12,5 cm', w: 220, h: 125, g: 0, d: 220, cups: 4 },
  { id: 'fab2', kind: 'fabric', name: '2 ly · 25 × 22 cm (đáy 10)', w: 250, h: 220, g: 100, d: 0, cups: 2 },
];
export const ccSize = (id: string) => CC_SIZES.find((s) => s.id === id) || CC_SIZES[0];
export const ccSizesOf = (k: CCKind) => CC_SIZES.filter((s) => s.kind === k);

export type CCHandle = 'tshirt' | 'slot';
export const CC_HANDLES: { id: CCHandle; name: string }[] = [
  { id: 'tshirt', name: 'Quai xách (miệng mở, ống hút ló ra)' },
  { id: 'slot', name: 'Quai bấm lỗ (miệng hàn kín)' },
];

// ---------- vật liệu nền (không phải mực) ----------
export interface CCMedia { id: string; kind: CCKind; name: string; hex: string; opacity: number; dark: boolean }
export const CC_MEDIA: CCMedia[] = [
  { id: 'clear', kind: 'pe', name: 'Màng trong', hex: '#EEF3F2', opacity: 0.3, dark: false },
  { id: 'milk', kind: 'pe', name: 'Trắng sữa', hex: '#F5F3EE', opacity: 0.86, dark: false },
  { id: 'pink', kind: 'pe', name: 'Hồng', hex: '#F4AFC6', opacity: 0.9, dark: false },
  { id: 'yellow', kind: 'pe', name: 'Vàng', hex: '#F6CD3C', opacity: 0.92, dark: false },
  { id: 'black', kind: 'pe', name: 'Đen', hex: '#1F1F22', opacity: 0.97, dark: true },
  { id: 'green', kind: 'pe', name: 'Xanh lá', hex: '#2F9E5E', opacity: 0.94, dark: true },
  { id: 'kraft', kind: 'kraft', name: 'Kraft nâu', hex: '#B68A5C', opacity: 1, dark: false },
  { id: 'kwhite', kind: 'kraft', name: 'Kraft trắng', hex: '#F2EDE3', opacity: 1, dark: false },
  { id: 'kblack', kind: 'kraft', name: 'Kraft đen', hex: '#2A2622', opacity: 1, dark: true },
  { id: 'cream', kind: 'fabric', name: 'Vải kem', hex: '#EFE6D2', opacity: 1, dark: false },
  { id: 'fnavy', kind: 'fabric', name: 'Vải navy', hex: '#22355C', opacity: 1, dark: true },
  { id: 'fred', kind: 'fabric', name: 'Vải đỏ', hex: '#C02A35', opacity: 1, dark: true },
  { id: 'fpink', kind: 'fabric', name: 'Vải hồng', hex: '#EBA9BD', opacity: 1, dark: false },
  { id: 'fgreen', kind: 'fabric', name: 'Vải xanh lá', hex: '#2E7D57', opacity: 1, dark: true },
  { id: 'fblack', kind: 'fabric', name: 'Vải đen', hex: '#222225', opacity: 1, dark: true },
];
export const ccMedia = (id: string) => CC_MEDIA.find((m) => m.id === id) || CC_MEDIA[1];
export const ccMediaOf = (k: CCKind) => CC_MEDIA.filter((m) => m.kind === k);

const lum = (hex: string) => { const s = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** mực gần màu nền → in ra khó đọc */
export const ccLowContrast = (inkId: string, mediaId: string) => Math.abs(lum(tpInk(inkId).hex) - lum(ccMedia(mediaId).hex)) < 0.22;

// ---------- font (đều có TTF → file in outline được) ----------
export interface CCFont { id: string; name: string; family: string; weight: number }
export const CC_FONTS: CCFont[] = [
  { id: 'baloo', name: 'Baloo', family: 'Baloo 2', weight: 800 },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weight: 800 },
  { id: 'bvp', name: 'Be Vietnam', family: 'Be Vietnam Pro', weight: 800 },
  { id: 'oswald', name: 'Oswald', family: 'Oswald', weight: 700 },
  { id: 'playfair', name: 'Playfair', family: 'Playfair Display', weight: 800 },
  { id: 'dancing', name: 'Dancing Script', family: 'Dancing Script', weight: 700 },
  { id: 'brush', name: 'Bút lông', family: 'Mansalva', weight: 400 },
  { id: 'bungee', name: 'Bungee', family: 'Bungee', weight: 400 },
];
export const ccFont = (id: string) => CC_FONTS.find((f) => f.id === id) || CC_FONTS[0];
const BODY = 'Be Vietnam Pro';

// ---------- đồ uống (icon vẽ code + màu nước 3D) ----------
export type CCDrink = 'tea' | 'coffee' | 'juice' | 'smoothie' | 'che';
export const CC_DRINKS: { id: CCDrink; name: string }[] = [
  { id: 'tea', name: 'Trà sữa' }, { id: 'coffee', name: 'Cà phê' }, { id: 'juice', name: 'Nước ép' },
  { id: 'smoothie', name: 'Sinh tố' }, { id: 'che', name: 'Chè' },
];

// ---------- bố cục & mẫu ----------
export interface CCLayout { id: string; name: string }
export const CC_LAYOUTS: CCLayout[] = [
  { id: 'classic', name: 'Logo + tên quán' },
  { id: 'cute', name: 'Icon to dễ thương' },
  { id: 'band', name: 'Dải màu khoét chữ' },
  { id: 'qr', name: 'QR đặt món' },
  { id: 'pattern', name: 'Hoạ tiết ly lặp' },
  { id: 'minimal', name: 'Tối giản' },
  { id: 'enso', name: 'Vòng thư pháp' },
  { id: 'tile', name: 'Viền gạch bông' },
  { id: 'retro', name: 'Mặt trời retro' },
];
export const CC_STYLES: { id: string; name: string; layout: string }[] = [
  { id: 'thuphap', name: 'Thư pháp', layout: 'enso' }, { id: 'gachbong', name: 'Gạch bông', layout: 'tile' },
  { id: 'retro', name: 'Retro 70s', layout: 'retro' }, { id: 'cute', name: 'Dễ thương', layout: 'cute' },
];
export const ccLayout = (id: string) => CC_LAYOUTS.find((l) => l.id === id) || CC_LAYOUTS[0];

export interface CCSpec { kind: CCKind; size: string; media: string; inks: string[]; font: string; layout: string; drink: CCDrink; handle: CCHandle; faces: 1 | 2 }
export type CCData = Record<string, string>;
export interface CCTemplate { id: string; name: string; spec: Pick<CCSpec, 'kind' | 'media' | 'inks' | 'font' | 'layout' | 'drink'>; data?: CCData }
export const CC_TEMPLATES: CCTemplate[] = [
  { id: 'tea-milk', name: 'Trà sữa · PE trắng sữa', spec: { kind: 'pe', media: 'milk', inks: ['brown', 'pink'], font: 'baloo', layout: 'classic', drink: 'tea' } },
  { id: 'tea-clear', name: 'Trà sữa · PE trong hồng', spec: { kind: 'pe', media: 'clear', inks: ['pink'], font: 'baloo', layout: 'cute', drink: 'tea' } },
  { id: 'tea-pink', name: 'Trà sữa · PE hồng', spec: { kind: 'pe', media: 'pink', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'tea' }, data: { brand: 'BẢO NGỌC TEA', tag: 'TRÀ SỮA · TOPPING' } },
  { id: 'coffee-black', name: 'Cà phê · PE đen', spec: { kind: 'pe', media: 'black', inks: ['white', 'yellow'], font: 'oswald', layout: 'classic', drink: 'coffee' }, data: { brand: 'QUỐC BẢO COFFEE', tag: 'CÀ PHÊ RANG XAY', slogan: 'Đậm vị — tỉnh cả ngày' } },
  { id: 'juice-yellow', name: 'Nước ép · PE vàng', spec: { kind: 'pe', media: 'yellow', inks: ['red', 'teal'], font: 'baloo', layout: 'cute', drink: 'juice' }, data: { brand: 'ÉP TƯƠI GIA KHÁNH', tag: 'NƯỚC ÉP · TRÁI CÂY', slogan: 'Tươi mỗi ngày — không đường' } },
  { id: 'coffee-qr', name: 'Cà phê · PE QR đặt món', spec: { kind: 'pe', media: 'milk', inks: ['navy'], font: 'bvp', layout: 'qr', drink: 'coffee' }, data: { brand: 'AN KHANG COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Quét mã — đặt món, giao tận nơi' } },
  { id: 'smoothie-green', name: 'Sinh tố · PE xanh lá', spec: { kind: 'pe', media: 'green', inks: ['white'], font: 'dancing', layout: 'minimal', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Mát lành từ trái cây' } },
  { id: 'kraft-coffee', name: 'Cà phê · kraft nâu', spec: { kind: 'kraft', media: 'kraft', inks: ['black'], font: 'oswald', layout: 'classic', drink: 'coffee' }, data: { brand: 'QUỐC BẢO COFFEE', tag: 'CÀ PHÊ MANG ĐI', slogan: 'Một ly — đủ năng lượng' } },
  { id: 'kraft-tea-pattern', name: 'Trà sữa · kraft trắng', spec: { kind: 'kraft', media: 'kwhite', inks: ['brown', 'pink'], font: 'baloo', layout: 'pattern', drink: 'tea' } },
  { id: 'kraft-qr', name: 'Sinh tố · kraft QR', spec: { kind: 'kraft', media: 'kraft', inks: ['brown'], font: 'montserrat', layout: 'qr', drink: 'smoothie' }, data: { brand: 'THU HÀ SMOOTHIE', tag: 'SINH TỐ · NƯỚC ÉP', slogan: 'Quét mã — đặt món nhanh' } },
  { id: 'fabric-che', name: 'Chè · vải kem', spec: { kind: 'fabric', media: 'cream', inks: ['red'], font: 'playfair', layout: 'classic', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · TÀU HŨ · SỮA CHUA', slogan: 'Ngọt thanh như vị nhà' } },
  { id: 'fabric-coffee', name: 'Cà phê · vải navy', spec: { kind: 'fabric', media: 'fnavy', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'coffee' }, data: { brand: 'GIA KHÁNH COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Mang theo — dùng lại nhiều lần' } },
  { id: 'tea-black', name: 'Trà sữa · PE đen', spec: { kind: 'pe', media: 'black', inks: ['pink', 'white'], font: 'baloo', layout: 'band', drink: 'tea' }, data: { brand: 'GÁC NHỎ TEA', tag: 'TRÀ SỮA · TRÀ TRÁI CÂY' } },
  { id: 'tea-qr', name: 'Trà sữa · PE QR', spec: { kind: 'pe', media: 'pink', inks: ['brown'], font: 'bvp', layout: 'qr', drink: 'tea' } },
  { id: 'coffee-clear', name: 'Cà phê · PE trong', spec: { kind: 'pe', media: 'clear', inks: ['brown'], font: 'oswald', layout: 'minimal', drink: 'coffee' }, data: { brand: 'QUỐC BẢO COFFEE', tag: 'CÀ PHÊ MANG ĐI', slogan: 'Đậm vị Sài Gòn' } },
  { id: 'juice-green', name: 'Nước ép · PE xanh lá', spec: { kind: 'pe', media: 'green', inks: ['yellow', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' }, data: { brand: 'ÉP TƯƠI GIA KHÁNH', tag: 'NƯỚC ÉP · DETOX' } },
  { id: 'che-milk', name: 'Chè · PE trắng sữa', spec: { kind: 'pe', media: 'milk', inks: ['red', 'teal'], font: 'playfair', layout: 'pattern', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · TÀU HŨ' } },
  { id: 'smoothie-yellow', name: 'Sinh tố · PE vàng', spec: { kind: 'pe', media: 'yellow', inks: ['brown'], font: 'dancing', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · SỮA CHUA' } },
  { id: 'kraft-black-coffee', name: 'Cà phê · kraft đen', spec: { kind: 'kraft', media: 'kblack', inks: ['white'], font: 'playfair', layout: 'minimal', drink: 'coffee' }, data: { brand: 'QUỐC BẢO COFFEE', tag: 'SPECIALTY · PHA TAY', slogan: 'Rang mộc mỗi tuần' } },
  { id: 'kraft-juice', name: 'Nước ép · kraft trắng', spec: { kind: 'kraft', media: 'kwhite', inks: ['teal', 'red'], font: 'baloo', layout: 'cute', drink: 'juice' }, data: { brand: 'ÉP TƯƠI GIA KHÁNH', tag: 'NƯỚC ÉP · TRÁI CÂY' } },
  { id: 'kraft-tea-band', name: 'Trà sữa · kraft dải', spec: { kind: 'kraft', media: 'kraft', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'tea' } },
  { id: 'fabric-tea-pink', name: 'Trà sữa · vải hồng', spec: { kind: 'fabric', media: 'fpink', inks: ['white'], font: 'baloo', layout: 'pattern', drink: 'tea' } },
  { id: 'fabric-red-che', name: 'Chè · vải đỏ', spec: { kind: 'fabric', media: 'fred', inks: ['yellow'], font: 'playfair', layout: 'classic', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · SỮA CHUA', slogan: 'Ngọt thanh như vị nhà' } },
  { id: 'fabric-green-smoothie', name: 'Sinh tố · vải xanh lá', spec: { kind: 'fabric', media: 'fgreen', inks: ['white'], font: 'dancing', layout: 'minimal', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · NƯỚC ÉP' } },
  { id: 'fabric-black-coffee', name: 'Cà phê · vải đen QR', spec: { kind: 'fabric', media: 'fblack', inks: ['white'], font: 'oswald', layout: 'qr', drink: 'coffee' }, data: { brand: 'GIA KHÁNH COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Quét mã — đặt món nhanh' } },
  { id: 'st-enso-tea', name: 'Thư pháp · trà quán', spec: { kind: 'pe', media: 'milk', inks: ['black', 'red'], font: 'brush', layout: 'enso', drink: 'tea' }, data: { brand: 'Trà quán An Nhiên', tag: 'TRÀ · BÁNH NGỌT', slogan: 'Chậm lại một chút' } },
  { id: 'st-enso-coffee', name: 'Thư pháp · kraft', spec: { kind: 'kraft', media: 'kraft', inks: ['black'], font: 'brush', layout: 'enso', drink: 'coffee' }, data: { brand: 'Cà phê Quốc Bảo', tag: 'CÀ PHÊ PHA PHIN', slogan: 'Pha chậm, uống thong thả' } },
  { id: 'st-tile-che', name: 'Gạch bông · chè', spec: { kind: 'pe', media: 'milk', inks: ['navy', 'yellow'], font: 'oswald', layout: 'tile', drink: 'che' }, data: { brand: 'CHÈ SÀI GÒN XƯA', tag: 'CHÈ · TÀU HŨ · SỮA CHUA', slogan: 'Vị ngọt của phố cũ' } },
  { id: 'st-tile-coffee', name: 'Gạch bông · vải kem', spec: { kind: 'fabric', media: 'cream', inks: ['navy'], font: 'playfair', layout: 'tile', drink: 'coffee' }, data: { brand: 'Cà phê Gạch Bông', tag: 'CÀ PHÊ · TRÀ', slogan: 'Góc nhỏ Sài Gòn' } },
  { id: 'st-retro-juice', name: 'Retro · nước ép', spec: { kind: 'pe', media: 'yellow', inks: ['red', 'brown'], font: 'bungee', layout: 'retro', drink: 'juice' }, data: { brand: 'GIA KHÁNH JUICE', tag: 'NƯỚC ÉP · TRÁI CÂY', slogan: 'Good vibes mỗi ngày' } },
  { id: 'st-retro-coffee', name: 'Retro · kraft trắng', spec: { kind: 'kraft', media: 'kwhite', inks: ['brown', 'red'], font: 'bungee', layout: 'retro', drink: 'coffee' }, data: { brand: 'QUỐC BẢO COFFEE', tag: 'CÀ PHÊ · SINCE 1975', slogan: 'Vị cà phê thời xưa' } },
  { id: 'st-cute-tea', name: 'Dễ thương · mochi', spec: { kind: 'pe', media: 'pink', inks: ['brown', 'white'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Mochi Tea', tag: 'TRÀ SỮA · TOPPING', slogan: 'Ngọt ngào mỗi ngụm' } },
  { id: 'st-cute-smoothie', name: 'Dễ thương · vải hồng', spec: { kind: 'fabric', media: 'fpink', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Bé Bơ Smoothie', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Mát lạnh cả ngày' } },
  { id: 'fabric-cream-tea', name: 'Trà sữa · vải kem', spec: { kind: 'fabric', media: 'cream', inks: ['brown'], font: 'bvp', layout: 'band', drink: 'tea' } },
  { id: 'st-enso-matcha', name: 'Thư pháp · matcha', spec: { kind: 'pe', media: 'milk', inks: ['black', 'red'], font: 'brush', layout: 'enso', drink: 'tea' }, data: { brand: 'Matcha Thu Hà', tag: 'MATCHA · TRÀ XANH', slogan: 'Tĩnh tâm từng ngụm' } },
  { id: 'st-tile-juice', name: 'Gạch bông · nước ép', spec: { kind: 'pe', media: 'yellow', inks: ['navy'], font: 'oswald', layout: 'tile', drink: 'juice' }, data: { brand: 'NƯỚC ÉP GẠCH BÔNG', tag: 'NƯỚC ÉP · TRÁI CÂY', slogan: 'Tươi mát kiểu Sài Gòn' } },
  { id: 'st-enso-kraft-tea', name: 'Thư pháp · trà kraft', spec: { kind: 'kraft', media: 'kraft', inks: ['black'], font: 'brush', layout: 'enso', drink: 'tea' }, data: { brand: 'Trà Quán Gia Khánh', tag: 'TRÀ SEN · TRÀ NHÀI', slogan: 'Một chén trà, một chữ an' } },
  { id: 'st-retro-tea', name: 'Retro · trà sữa', spec: { kind: 'pe', media: 'milk', inks: ['red', 'brown'], font: 'bungee', layout: 'retro', drink: 'tea' }, data: { brand: 'TRÀ SỮA 1985', tag: 'TRÀ SỮA · TOPPING', slogan: 'Vị xưa — vui mới' } },
  { id: 'st-cute-coffee', name: 'Dễ thương · cà phê kraft', spec: { kind: 'kraft', media: 'kwhite', inks: ['brown', 'red'], font: 'baloo', layout: 'cute', drink: 'coffee' }, data: { brand: 'Mèo Cà Phê', tag: 'CÀ PHÊ · BẠC XỈU', slogan: 'Meo một ly nha' } },
  { id: 'st-tile-tea', name: 'Gạch bông · trà vải kem', spec: { kind: 'fabric', media: 'cream', inks: ['navy'], font: 'oswald', layout: 'tile', drink: 'tea' }, data: { brand: 'TRÀ SÀI GÒN XƯA', tag: 'TRÀ ĐÁ · TRÀ CHANH', slogan: 'Mát lành vị phố' } },
  { id: 'st-enso-fabric', name: 'Thư pháp · túi vải kem', spec: { kind: 'fabric', media: 'cream', inks: ['black'], font: 'brush', layout: 'enso', drink: 'coffee' }, data: { brand: 'Cà Phê An Nhiên', tag: 'CÀ PHÊ PHIN', slogan: 'Chậm lại một chút' } },
  { id: 'st-retro-fabric', name: 'Retro · túi vải đen', spec: { kind: 'fabric', media: 'fblack', inks: ['white'], font: 'bungee', layout: 'retro', drink: 'juice' }, data: { brand: 'JUICE 1975', tag: 'NƯỚC ÉP · SINH TỐ', slogan: 'Tươi như ngày xưa' } },
  { id: 'st-cute-pe-milk', name: 'Dễ thương · trà sữa trắng', spec: { kind: 'pe', media: 'milk', inks: ['pink', 'brown'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Trà Sữa Mèo Mun', tag: 'TRÀ SỮA · TOPPING', slogan: 'Ngọt như mèo' } },
  { id: 'st-tile-kraft-coffee', name: 'Gạch bông · cà phê kraft', spec: { kind: 'kraft', media: 'kraft', inks: ['navy'], font: 'playfair', layout: 'tile', drink: 'coffee' }, data: { brand: 'Cà Phê Gạch Xưa', tag: 'CÀ PHÊ · TRÀ', slogan: 'Vị Sài Gòn xưa' } },
  { id: 'm60-clear-retro-juice', name: 'Nước ép · PE trong · mặt trời retro', spec: { kind: 'pe', media: 'clear', inks: ['red', 'brown'], font: 'bungee', layout: 'retro', drink: 'juice' } },
  { id: 'm60-pink-tile-tea', name: 'Trà sữa · PE hồng · gạch bông', spec: { kind: 'pe', media: 'pink', inks: ['navy'], font: 'oswald', layout: 'tile', drink: 'tea' } },
  { id: 'm60-black-enso-coffee', name: 'Cà phê · PE đen · thư pháp', spec: { kind: 'pe', media: 'black', inks: ['white', 'yellow'], font: 'brush', layout: 'enso', drink: 'coffee' } },
  { id: 'm60-yellow-band-juice', name: 'Nước ép · PE vàng · dải màu', spec: { kind: 'pe', media: 'yellow', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' } },
  { id: 'm60-milk-minimal-coffee', name: 'Cà phê · PE trắng sữa · tối giản', spec: { kind: 'pe', media: 'milk', inks: ['navy'], font: 'playfair', layout: 'minimal', drink: 'coffee' } },
  { id: 'm60-clear-pattern-coffee', name: 'Cà phê · PE trong · hoạ tiết', spec: { kind: 'pe', media: 'clear', inks: ['brown'], font: 'oswald', layout: 'pattern', drink: 'coffee' } },
  { id: 'm60-kblack-retro-coffee', name: 'Cà phê · kraft đen · mặt trời retro', spec: { kind: 'kraft', media: 'kblack', inks: ['yellow', 'white'], font: 'bungee', layout: 'retro', drink: 'coffee' } },
  { id: 'm60-kblack-enso-tea', name: 'Trà sữa · kraft đen · thư pháp', spec: { kind: 'kraft', media: 'kblack', inks: ['white'], font: 'brush', layout: 'enso', drink: 'tea' } },
  { id: 'm60-kwhite-tile-tea', name: 'Trà sữa · kraft trắng · gạch bông', spec: { kind: 'kraft', media: 'kwhite', inks: ['navy', 'red'], font: 'oswald', layout: 'tile', drink: 'tea' } },
  { id: 'm60-kraft-cute-che', name: 'Chè · kraft nâu · dễ thương', spec: { kind: 'kraft', media: 'kraft', inks: ['brown', 'red'], font: 'baloo', layout: 'cute', drink: 'che' } },
  { id: 'm60-fred-band-tea', name: 'Trà sữa · vải đỏ · dải màu', spec: { kind: 'fabric', media: 'fred', inks: ['white', 'yellow'], font: 'montserrat', layout: 'band', drink: 'tea' } },
  { id: 'm60-fnavy-tile-coffee', name: 'Cà phê · vải navy · gạch bông', spec: { kind: 'fabric', media: 'fnavy', inks: ['white', 'yellow'], font: 'oswald', layout: 'tile', drink: 'coffee' } },
  { id: 'm60-fpink-retro-juice', name: 'Nước ép · vải hồng · mặt trời retro', spec: { kind: 'fabric', media: 'fpink', inks: ['brown'], font: 'bungee', layout: 'retro', drink: 'juice' } },
  { id: 'm60-fblack-enso-tea', name: 'Trà sữa · vải đen · thư pháp', spec: { kind: 'fabric', media: 'fblack', inks: ['white'], font: 'brush', layout: 'enso', drink: 'tea' } },
  { id: 'm60-cream-cute-che', name: 'Chè · vải kem · dễ thương', spec: { kind: 'fabric', media: 'cream', inks: ['red', 'pink'], font: 'baloo', layout: 'cute', drink: 'che' } },
  { id: 'm60-pink-minimal-smoothie', name: 'Sinh tố · PE hồng · tối giản', spec: { kind: 'pe', media: 'pink', inks: ['brown'], font: 'dancing', layout: 'minimal', drink: 'smoothie' } },
  { id: 'm76-milk-band-blue-tea', name: 'Trà chanh · PE trắng · dải xanh', spec: { kind: 'pe', media: 'milk', inks: ['blue', 'red'], font: 'montserrat', layout: 'band', drink: 'juice' }, data: { brand: 'TRÀ CHANH GÓC PHỐ', tag: 'TRÀ CHANH · TRÀ TẮC' } },
  { id: 'm76-green-cute-matcha', name: 'Matcha · PE xanh lá · dễ thương', spec: { kind: 'pe', media: 'green', inks: ['white', 'yellow'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Matcha Bé Xanh', tag: 'MATCHA · LATTE', slogan: 'Xanh mát mỗi ngày' } },
  { id: 'm76-black-retro-tea', name: 'Trà sữa · PE đen · retro', spec: { kind: 'pe', media: 'black', inks: ['yellow', 'pink'], font: 'bungee', layout: 'retro', drink: 'tea' }, data: { brand: 'TRÀ SỮA 1995', tag: 'TRÀ SỮA · TRÂN CHÂU', slogan: 'Vị xưa — vui mới' } },
  { id: 'm76-clear-qr-tea', name: 'Trà sữa · PE trong · QR', spec: { kind: 'pe', media: 'clear', inks: ['teal'], font: 'bvp', layout: 'qr', drink: 'tea' }, data: { brand: 'TRÀ SỮA BẢO NGỌC', tag: 'GIAO TẬN NƠI', slogan: 'Quét mã — đặt món nhanh' } },
  { id: 'm76-yellow-classic-muoi', name: 'Cà phê muối · PE vàng · logo', spec: { kind: 'pe', media: 'yellow', inks: ['brown'], font: 'oswald', layout: 'classic', drink: 'coffee' }, data: { brand: 'CÀ PHÊ MUỐI AN KHANG', tag: 'CÀ PHÊ MUỐI · BẠC XỈU', slogan: 'Mặn mà vị Huế' } },
  { id: 'm76-pink-enso-che', name: 'Chè · PE hồng · thư pháp', spec: { kind: 'pe', media: 'pink', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'che' }, data: { brand: 'Chè Bà Ba', tag: 'CHÈ · SƯƠNG SA HỘT LỰU', slogan: 'Ngọt mát ngày hè' } },
  { id: 'm76-milk-tile-coffee', name: 'Cà phê · PE trắng · gạch bông đỏ', spec: { kind: 'pe', media: 'milk', inks: ['red', 'teal'], font: 'playfair', layout: 'tile', drink: 'coffee' }, data: { brand: 'Cà Phê Vợt Thu Hà', tag: 'CÀ PHÊ VỢT · TRÀ ĐÁ', slogan: 'Hương vị Sài Gòn xưa' } },
  { id: 'm76-green-pattern-juice', name: 'Nước mía · PE xanh lá · hoạ tiết', spec: { kind: 'pe', media: 'green', inks: ['yellow'], font: 'baloo', layout: 'pattern', drink: 'juice' }, data: { brand: 'NƯỚC MÍA SẦU RIÊNG', tag: 'NƯỚC MÍA · TẮC' } },
  { id: 'm76-kraft-retro-smoothie', name: 'Sinh tố · kraft nâu · retro', spec: { kind: 'kraft', media: 'kraft', inks: ['white', 'red'], font: 'bungee', layout: 'retro', drink: 'smoothie' }, data: { brand: 'SINH TỐ CÔ BA', tag: 'SINH TỐ · NƯỚC ÉP', slogan: 'Trái cây tươi mỗi sáng' } },
  { id: 'm76-kwhite-minimal-tea', name: 'Trà · kraft trắng · tối giản', spec: { kind: 'kraft', media: 'kwhite', inks: ['teal'], font: 'playfair', layout: 'minimal', drink: 'tea' }, data: { brand: 'Trà Nhà Gia Khánh', tag: 'TRÀ Ô LONG · TRÀ SEN', slogan: 'Một chén trà, một chút bình yên' } },
  { id: 'm76-kblack-qr-coffee', name: 'Cà phê · kraft đen · QR', spec: { kind: 'kraft', media: 'kblack', inks: ['yellow'], font: 'montserrat', layout: 'qr', drink: 'coffee' }, data: { brand: 'CÀ PHÊ ĐÊM QUỐC BẢO', tag: 'MỞ TỚI 2H SÁNG', slogan: 'Quét mã — gọi món giao ngay' } },
  { id: 'm76-kwhite-pattern-che', name: 'Chè · kraft trắng · hoạ tiết', spec: { kind: 'kraft', media: 'kwhite', inks: ['pink', 'brown'], font: 'baloo', layout: 'pattern', drink: 'che' }, data: { brand: 'CHÈ THÁI BẢO NGỌC', tag: 'CHÈ THÁI · SẦU RIÊNG' } },
  { id: 'm76-fgreen-tile-tea', name: 'Trà · vải xanh lá · gạch bông', spec: { kind: 'fabric', media: 'fgreen', inks: ['white', 'yellow'], font: 'oswald', layout: 'tile', drink: 'tea' }, data: { brand: 'TRÀ ĐÁ VỈA HÈ', tag: 'TRÀ ĐÁ · TRÀ CHANH', slogan: 'Ngồi chơi cho mát' } },
  { id: 'm76-fnavy-enso-coffee', name: 'Cà phê · vải navy · thư pháp', spec: { kind: 'fabric', media: 'fnavy', inks: ['white'], font: 'brush', layout: 'enso', drink: 'coffee' }, data: { brand: 'Phin Sáng An Khang', tag: 'CÀ PHÊ PHIN · SỮA ĐÁ', slogan: 'Pha chậm, uống thong thả' } },
  { id: 'm76-fred-cute-tea', name: 'Trà sữa · vải đỏ · dễ thương', spec: { kind: 'fabric', media: 'fred', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Trà Sữa Thỏ Con', tag: 'TRÀ SỮA · TOPPING', slogan: 'Ngọt ngào mỗi ngụm' } },
  { id: 'm76-cream-qr-smoothie', name: 'Sinh tố · vải kem · QR', spec: { kind: 'fabric', media: 'cream', inks: ['brown'], font: 'bvp', layout: 'qr', drink: 'smoothie' }, data: { brand: 'SINH TỐ GIA KHÁNH', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Quét mã — đặt món, giao tận nơi' } },
  { id: 'm92-retro-fnavy-1', name: 'Retro · vải navy', spec: { kind: 'fabric', media: 'fnavy', inks: ['white'], font: 'bungee', layout: 'retro', drink: 'juice' }, data: { brand: 'JUICE 1975', tag: 'NƯỚC ÉP · SINH TỐ', slogan: 'Tươi như ngày xưa' } },
  { id: 'm92-pattern-yellow-2', name: 'Cà phê · vàng · hoạ tiết ly lặp', spec: { kind: 'pe', media: 'yellow', inks: ['brown'], font: 'oswald', layout: 'pattern', drink: 'coffee' } },
  { id: 'm92-enso-clear-3', name: 'Chè · màng trong', spec: { kind: 'pe', media: 'clear', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'che' }, data: { brand: 'Chè Bà Ba', tag: 'CHÈ · SƯƠNG SA HỘT LỰU', slogan: 'Ngọt mát ngày hè' } },
  { id: 'm92-qr-yellow-4', name: 'Cà phê · vàng', spec: { kind: 'pe', media: 'yellow', inks: ['navy'], font: 'bvp', layout: 'qr', drink: 'coffee' }, data: { brand: 'AN KHANG COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Quét mã — đặt món, giao tận nơi' } },
  { id: 'm92-band-fpink-5', name: 'Trà sữa · vải hồng · dải màu khoét chữ', spec: { kind: 'fabric', media: 'fpink', inks: ['brown'], font: 'bvp', layout: 'band', drink: 'tea' } },
  { id: 'm92-cute-pink-6', name: 'Sinh tố · hồng', spec: { kind: 'pe', media: 'pink', inks: ['brown'], font: 'dancing', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · SỮA CHUA' } },
  { id: 'm92-tile-fred-7', name: 'Trà · vải đỏ', spec: { kind: 'fabric', media: 'fred', inks: ['white', 'yellow'], font: 'oswald', layout: 'tile', drink: 'tea' }, data: { brand: 'TRÀ ĐÁ VỈA HÈ', tag: 'TRÀ ĐÁ · TRÀ CHANH', slogan: 'Ngồi chơi cho mát' } },
  { id: 'm92-minimal-fblack-8', name: 'Sinh tố · vải đen', spec: { kind: 'fabric', media: 'fblack', inks: ['white'], font: 'dancing', layout: 'minimal', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · NƯỚC ÉP' } },
  { id: 'm92-classic-pink-9', name: 'Cà phê muối · hồng', spec: { kind: 'pe', media: 'pink', inks: ['brown'], font: 'oswald', layout: 'classic', drink: 'coffee' }, data: { brand: 'CÀ PHÊ MUỐI AN KHANG', tag: 'CÀ PHÊ MUỐI · BẠC XỈU', slogan: 'Mặn mà vị Huế' } },
  { id: 'm92-retro-fgreen-10', name: 'Retro · vải xanh lá', spec: { kind: 'fabric', media: 'fgreen', inks: ['white'], font: 'bungee', layout: 'retro', drink: 'juice' }, data: { brand: 'JUICE 1975', tag: 'NƯỚC ÉP · SINH TỐ', slogan: 'Tươi như ngày xưa' } },
  { id: 'm92-pattern-fnavy-11', name: 'Trà sữa · vải navy', spec: { kind: 'fabric', media: 'fnavy', inks: ['white'], font: 'baloo', layout: 'pattern', drink: 'tea' } },
  { id: 'm92-enso-fpink-12', name: 'Trà sữa · vải hồng · vòng thư pháp', spec: { kind: 'fabric', media: 'fpink', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'tea' } },
  { id: 'm92-qr-fpink-13', name: 'Cà phê · vải hồng', spec: { kind: 'fabric', media: 'fpink', inks: ['brown'], font: 'oswald', layout: 'qr', drink: 'coffee' }, data: { brand: 'GIA KHÁNH COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Quét mã — đặt món nhanh' } },
  { id: 'm92-band-fgreen-14', name: 'Trà sữa · vải xanh lá', spec: { kind: 'fabric', media: 'fgreen', inks: ['white', 'yellow'], font: 'montserrat', layout: 'band', drink: 'tea' } },
  { id: 'm92-cute-fblack-15', name: 'Dễ thương · vải đen', spec: { kind: 'fabric', media: 'fblack', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Bé Bơ Smoothie', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Mát lạnh cả ngày' } },
  { id: 'm92-tile-milk-16', name: 'Gạch bông · trắng sữa', spec: { kind: 'pe', media: 'milk', inks: ['navy'], font: 'oswald', layout: 'tile', drink: 'juice' }, data: { brand: 'NƯỚC ÉP GẠCH BÔNG', tag: 'NƯỚC ÉP · TRÁI CÂY', slogan: 'Tươi mát kiểu Sài Gòn' } },
  { id: 'm108-green-cute-matcha-fnavy-1', name: 'Matcha · vải navy · dễ thương', spec: { kind: 'fabric', media: 'fnavy', inks: ['white', 'yellow'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Matcha Bé Xanh', tag: 'MATCHA · LATTE', slogan: 'Xanh mát mỗi ngày' } },
  { id: 'm108-fnavy-tile-coffee-fred-2', name: 'Cà phê · vải đỏ · gạch bông', spec: { kind: 'fabric', media: 'fred', inks: ['white', 'yellow'], font: 'oswald', layout: 'tile', drink: 'coffee' } },
  { id: 'm108-retro-fgreen-10-fred-3', name: 'Retro · vải đỏ', spec: { kind: 'fabric', media: 'fred', inks: ['white'], font: 'bungee', layout: 'retro', drink: 'juice' }, data: { brand: 'JUICE 1975', tag: 'NƯỚC ÉP · SINH TỐ', slogan: 'Tươi như ngày xưa' } },
  { id: 'm108-minimal-fblack-8-kblack-4', name: 'Sinh tố · kraft đen', spec: { kind: 'kraft', media: 'kblack', inks: ['white'], font: 'dancing', layout: 'minimal', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · NƯỚC ÉP' } },
  { id: 'm108-fabric-che-yellow-5', name: 'Chè · vàng', spec: { kind: 'pe', media: 'yellow', inks: ['red'], font: 'playfair', layout: 'classic', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · TÀU HŨ · SỮA CHUA', slogan: 'Ngọt thanh như vị nhà' } },
  { id: 'm108-yellow-band-juice-clear-6', name: 'Nước ép · PE màng trong · dải màu', spec: { kind: 'pe', media: 'clear', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' } },
  { id: 'm108-fabric-black-coffee-fred-7', name: 'Cà phê · vải đỏ QR', spec: { kind: 'fabric', media: 'fred', inks: ['white'], font: 'oswald', layout: 'qr', drink: 'coffee' }, data: { brand: 'GIA KHÁNH COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Quét mã — đặt món nhanh' } },
  { id: 'm108-enso-fpink-12-clear-8', name: 'Trà sữa · màng trong · vòng thư pháp', spec: { kind: 'pe', media: 'clear', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'tea' } },
  { id: 'm108-fabric-coffee-fgreen-9', name: 'Cà phê · vải xanh lá', spec: { kind: 'fabric', media: 'fgreen', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'coffee' }, data: { brand: 'GIA KHÁNH COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Mang theo — dùng lại nhiều lần' } },
  { id: 'm108-st-cute-smoothie-yellow-10', name: 'Dễ thương · vàng', spec: { kind: 'pe', media: 'yellow', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Bé Bơ Smoothie', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Mát lạnh cả ngày' } },
  { id: 'm108-st-tile-coffee-kwhite-11', name: 'Gạch bông · kraft trắng', spec: { kind: 'kraft', media: 'kwhite', inks: ['navy'], font: 'playfair', layout: 'tile', drink: 'coffee' }, data: { brand: 'Cà phê Gạch Bông', tag: 'CÀ PHÊ · TRÀ', slogan: 'Góc nhỏ Sài Gòn' } },
  { id: 'm108-black-retro-tea-fnavy-12', name: 'Trà sữa · vải navy · retro', spec: { kind: 'fabric', media: 'fnavy', inks: ['yellow', 'pink'], font: 'bungee', layout: 'retro', drink: 'tea' }, data: { brand: 'TRÀ SỮA 1995', tag: 'TRÀ SỮA · TRÂN CHÂU', slogan: 'Vị xưa — vui mới' } },
  { id: 'm108-green-cute-matcha-fgreen-13', name: 'Matcha · vải xanh lá · dễ thương', spec: { kind: 'fabric', media: 'fgreen', inks: ['white', 'yellow'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Matcha Bé Xanh', tag: 'MATCHA · LATTE', slogan: 'Xanh mát mỗi ngày' } },
  { id: 'm108-fabric-coffee-green-14', name: 'Cà phê · xanh lá', spec: { kind: 'pe', media: 'green', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'coffee' }, data: { brand: 'GIA KHÁNH COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Mang theo — dùng lại nhiều lần' } },
  { id: 'm108-kblack-retro-coffee-black-15', name: 'Cà phê · đen · mặt trời retro', spec: { kind: 'pe', media: 'black', inks: ['yellow', 'white'], font: 'bungee', layout: 'retro', drink: 'coffee' } },
  { id: 'm108-fpink-retro-juice-cream-16', name: 'Nước ép · vải kem · mặt trời retro', spec: { kind: 'fabric', media: 'cream', inks: ['brown'], font: 'bungee', layout: 'retro', drink: 'juice' } },
  { id: 'm124-cream-cute-che-kraft-2', name: 'Chè · túi giấy kraft 2–4 ly · dễ thương', spec: { kind: 'fabric', media: 'kraft', inks: ['red', 'pink'], font: 'baloo', layout: 'cute', drink: 'che' } },
  { id: 'm124-cream-qr-smoothie-clear-3', name: 'Sinh tố · màng trong · QR', spec: { kind: 'fabric', media: 'clear', inks: ['brown'], font: 'bvp', layout: 'qr', drink: 'smoothie' }, data: { brand: 'SINH TỐ GIA KHÁNH', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Quét mã — đặt món, giao tận nơi' } },
  { id: 'm124-enso-fpink-12-clear-8-milk-4', name: 'Trà sữa · trắng sữa · vòng thư pháp', spec: { kind: 'pe', media: 'milk', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'tea' } },
  { id: 'm124-che-milk-kwhite-7', name: 'Chè · PE kraft trắng', spec: { kind: 'pe', media: 'kwhite', inks: ['red', 'teal'], font: 'playfair', layout: 'pattern', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · TÀU HŨ' } },
  { id: 'm124-fred-band-tea-fnavy-8', name: 'Trà sữa · vải navy · dải màu', spec: { kind: 'fabric', media: 'fnavy', inks: ['white', 'yellow'], font: 'montserrat', layout: 'band', drink: 'tea' } },
  { id: 'm124-st-tile-tea-fpink-9', name: 'Gạch bông · trà vải hồng', spec: { kind: 'fabric', media: 'fpink', inks: ['navy'], font: 'oswald', layout: 'tile', drink: 'tea' }, data: { brand: 'TRÀ SÀI GÒN XƯA', tag: 'TRÀ ĐÁ · TRÀ CHANH', slogan: 'Mát lành vị phố' } },
  { id: 'm124-yellow-band-juice-kwhite-10', name: 'Nước ép · PE kraft trắng · dải màu', spec: { kind: 'pe', media: 'kwhite', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' } },
  { id: 'm124-kblack-enso-tea-fgreen-11', name: 'Trà sữa · vải xanh lá · thư pháp', spec: { kind: 'kraft', media: 'fgreen', inks: ['white'], font: 'brush', layout: 'enso', drink: 'tea' } },
  { id: 'm124-fred-cute-tea-fblack-12', name: 'Trà sữa · vải đen · dễ thương', spec: { kind: 'fabric', media: 'fblack', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Trà Sữa Thỏ Con', tag: 'TRÀ SỮA · TOPPING', slogan: 'Ngọt ngào mỗi ngụm' } },
  { id: 'm124-pink-enso-che-milk-13', name: 'Chè · PE trắng sữa · thư pháp', spec: { kind: 'pe', media: 'milk', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'che' }, data: { brand: 'Chè Bà Ba', tag: 'CHÈ · SƯƠNG SA HỘT LỰU', slogan: 'Ngọt mát ngày hè' } },
  { id: 'm124-st-enso-fabric-fpink-14', name: 'Thư pháp · túi vải hồng', spec: { kind: 'fabric', media: 'fpink', inks: ['black'], font: 'brush', layout: 'enso', drink: 'coffee' }, data: { brand: 'Cà Phê An Nhiên', tag: 'CÀ PHÊ PHIN', slogan: 'Chậm lại một chút' } },
  { id: 'm124-kwhite-tile-tea-yellow-15', name: 'Trà sữa · vàng · gạch bông', spec: { kind: 'kraft', media: 'yellow', inks: ['navy', 'red'], font: 'oswald', layout: 'tile', drink: 'tea' } },
  { id: 'm124-fabric-che-milk-16', name: 'Chè · trắng sữa', spec: { kind: 'fabric', media: 'milk', inks: ['red'], font: 'playfair', layout: 'classic', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · TÀU HŨ · SỮA CHUA', slogan: 'Ngọt thanh như vị nhà' } },
  { id: 'm140-green-cute-matcha-fnavy-1', name: 'Matcha · PE vải navy · dễ thương', spec: { kind: 'pe', media: 'fnavy', inks: ['white', 'yellow'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Matcha Bé Xanh', tag: 'MATCHA · LATTE', slogan: 'Xanh mát mỗi ngày' } },
  { id: 'm140-cream-qr-smoothie-clear-3-pink-2', name: 'Sinh tố · hồng · QR', spec: { kind: 'fabric', media: 'pink', inks: ['brown'], font: 'bvp', layout: 'qr', drink: 'smoothie' }, data: { brand: 'SINH TỐ GIA KHÁNH', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Quét mã — đặt món, giao tận nơi' } },
  { id: 'm140-cream-qr-smoothie-clear-3-kraft-3', name: 'Sinh tố · túi giấy kraft 2–4 ly · QR', spec: { kind: 'fabric', media: 'kraft', inks: ['brown'], font: 'bvp', layout: 'qr', drink: 'smoothie' }, data: { brand: 'SINH TỐ GIA KHÁNH', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Quét mã — đặt món, giao tận nơi' } },
  { id: 'm140-pink-enso-che-milk-13-yellow-4', name: 'Chè · PE vàng · thư pháp', spec: { kind: 'pe', media: 'yellow', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'che' }, data: { brand: 'Chè Bà Ba', tag: 'CHÈ · SƯƠNG SA HỘT LỰU', slogan: 'Ngọt mát ngày hè' } },
  { id: 'm140-black-retro-tea-fnavy-5', name: 'Trà sữa · PE vải navy · retro', spec: { kind: 'pe', media: 'fnavy', inks: ['yellow', 'pink'], font: 'bungee', layout: 'retro', drink: 'tea' }, data: { brand: 'TRÀ SỮA 1995', tag: 'TRÀ SỮA · TRÂN CHÂU', slogan: 'Vị xưa — vui mới' } },
  { id: 'm140-yellow-band-juice-pink-6', name: 'Nước ép · PE hồng · dải màu', spec: { kind: 'pe', media: 'pink', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' } },
  { id: 'm140-pink-minimal-smoothie-fpink-7', name: 'Sinh tố · PE vải hồng · tối giản', spec: { kind: 'pe', media: 'fpink', inks: ['brown'], font: 'dancing', layout: 'minimal', drink: 'smoothie' } },
  { id: 'm140-kwhite-tile-tea-yellow-15-cream-8', name: 'Trà sữa · vải kem · gạch bông', spec: { kind: 'kraft', media: 'cream', inks: ['navy', 'red'], font: 'oswald', layout: 'tile', drink: 'tea' } },
  { id: 'm140-enso-clear-3-fpink-9', name: 'Chè · vải hồng', spec: { kind: 'pe', media: 'fpink', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'che' }, data: { brand: 'Chè Bà Ba', tag: 'CHÈ · SƯƠNG SA HỘT LỰU', slogan: 'Ngọt mát ngày hè' } },
  { id: 'm140-juice-green-fnavy-10', name: 'Nước ép · PE vải navy', spec: { kind: 'pe', media: 'fnavy', inks: ['yellow', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' }, data: { brand: 'ÉP TƯƠI GIA KHÁNH', tag: 'NƯỚC ÉP · DETOX' } },
  { id: 'm140-black-enso-coffee-green-11', name: 'Cà phê · PE xanh lá · thư pháp', spec: { kind: 'pe', media: 'green', inks: ['white', 'yellow'], font: 'brush', layout: 'enso', drink: 'coffee' } },
  { id: 'm140-fabric-black-coffee-green-12', name: 'Cà phê · xanh lá QR', spec: { kind: 'fabric', media: 'green', inks: ['white'], font: 'oswald', layout: 'qr', drink: 'coffee' }, data: { brand: 'GIA KHÁNH COFFEE', tag: 'CÀ PHÊ · TRÀ', slogan: 'Quét mã — đặt món nhanh' } },
  { id: 'm140-st-tile-coffee-kwhite-11-yellow-13', name: 'Gạch bông · vàng', spec: { kind: 'kraft', media: 'yellow', inks: ['navy'], font: 'playfair', layout: 'tile', drink: 'coffee' }, data: { brand: 'Cà phê Gạch Bông', tag: 'CÀ PHÊ · TRÀ', slogan: 'Góc nhỏ Sài Gòn' } },
  { id: 'm140-tea-pink-clear-14', name: 'Trà sữa · PE màng trong', spec: { kind: 'pe', media: 'clear', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'tea' }, data: { brand: 'BẢO NGỌC TEA', tag: 'TRÀ SỮA · TOPPING' } },
  { id: 'm140-minimal-fblack-8-black-15', name: 'Sinh tố · đen', spec: { kind: 'fabric', media: 'black', inks: ['white'], font: 'dancing', layout: 'minimal', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · NƯỚC ÉP' } },
  { id: 'm140-fabric-che-milk-16-kraft-16', name: 'Chè · túi giấy kraft 2–4 ly', spec: { kind: 'fabric', media: 'kraft', inks: ['red'], font: 'playfair', layout: 'classic', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · TÀU HŨ · SỮA CHUA', slogan: 'Ngọt thanh như vị nhà' } },
  { id: 'm156-fnavy-tile-coffee-fgreen-1', name: 'Cà phê · vải xanh lá · gạch bông', spec: { kind: 'fabric', media: 'fgreen', inks: ['white', 'yellow'], font: 'oswald', layout: 'tile', drink: 'coffee' } },
  { id: 'm156-cream-qr-smoothie-fpink-2', name: 'Sinh tố · vải hồng · QR', spec: { kind: 'fabric', media: 'fpink', inks: ['brown'], font: 'bvp', layout: 'qr', drink: 'smoothie' }, data: { brand: 'SINH TỐ GIA KHÁNH', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Quét mã — đặt món, giao tận nơi' } },
  { id: 'm156-pink-minimal-smoothie-fpink-7-kraft-3', name: 'Sinh tố · PE túi giấy kraft 2–4 ly · tối giản', spec: { kind: 'pe', media: 'kraft', inks: ['brown'], font: 'dancing', layout: 'minimal', drink: 'smoothie' } },
  { id: 'm156-pink-enso-che-milk-13-kraft-4', name: 'Chè · PE túi giấy kraft 2–4 ly · thư pháp', spec: { kind: 'pe', media: 'kraft', inks: ['brown'], font: 'brush', layout: 'enso', drink: 'che' }, data: { brand: 'Chè Bà Ba', tag: 'CHÈ · SƯƠNG SA HỘT LỰU', slogan: 'Ngọt mát ngày hè' } },
  { id: 'm156-yellow-band-juice-kwhite-10-milk-5', name: 'Nước ép · PE trắng sữa · dải màu', spec: { kind: 'pe', media: 'milk', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' } },
  { id: 'm156-black-retro-tea-fblack-6', name: 'Trà sữa · PE vải đen · retro', spec: { kind: 'pe', media: 'fblack', inks: ['yellow', 'pink'], font: 'bungee', layout: 'retro', drink: 'tea' }, data: { brand: 'TRÀ SỮA 1995', tag: 'TRÀ SỮA · TRÂN CHÂU', slogan: 'Vị xưa — vui mới' } },
  { id: 'm156-kraft-juice-fpink-7', name: 'Nước ép · vải hồng', spec: { kind: 'kraft', media: 'fpink', inks: ['teal', 'red'], font: 'baloo', layout: 'cute', drink: 'juice' }, data: { brand: 'ÉP TƯƠI GIA KHÁNH', tag: 'NƯỚC ÉP · TRÁI CÂY' } },
  { id: 'm156-fabric-red-che-fgreen-8', name: 'Chè · vải xanh lá', spec: { kind: 'fabric', media: 'fgreen', inks: ['yellow'], font: 'playfair', layout: 'classic', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · SỮA CHUA', slogan: 'Ngọt thanh như vị nhà' } },
  { id: 'm156-cream-cute-che-kraft-2-fpink-9', name: 'Chè · vải hồng · dễ thương', spec: { kind: 'fabric', media: 'fpink', inks: ['red', 'pink'], font: 'baloo', layout: 'cute', drink: 'che' } },
  { id: 'm156-kblack-qr-coffee-fblack-10', name: 'Cà phê · vải đen · QR', spec: { kind: 'kraft', media: 'fblack', inks: ['yellow'], font: 'montserrat', layout: 'qr', drink: 'coffee' }, data: { brand: 'CÀ PHÊ ĐÊM QUỐC BẢO', tag: 'MỞ TỚI 2H SÁNG', slogan: 'Quét mã — gọi món giao ngay' } },
  { id: 'm156-fabric-red-che-green-11', name: 'Chè · xanh lá', spec: { kind: 'fabric', media: 'green', inks: ['yellow'], font: 'playfair', layout: 'classic', drink: 'che' }, data: { brand: 'CHÈ AN KHANG', tag: 'CHÈ · SỮA CHUA', slogan: 'Ngọt thanh như vị nhà' } },
  { id: 'm156-minimal-fblack-8-fred-12', name: 'Sinh tố · vải đỏ', spec: { kind: 'fabric', media: 'fred', inks: ['white'], font: 'dancing', layout: 'minimal', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · NƯỚC ÉP' } },
  { id: 'm156-st-cute-smoothie-kwhite-13', name: 'Dễ thương · kraft trắng', spec: { kind: 'fabric', media: 'kwhite', inks: ['brown'], font: 'baloo', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Bé Bơ Smoothie', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Mát lạnh cả ngày' } },
  { id: 'm156-green-cute-matcha-fnavy-1-fblack-14', name: 'Matcha · PE vải đen · dễ thương', spec: { kind: 'pe', media: 'fblack', inks: ['white', 'yellow'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Matcha Bé Xanh', tag: 'MATCHA · LATTE', slogan: 'Xanh mát mỗi ngày' } },
  { id: 'm156-black-retro-tea-kblack-15', name: 'Trà sữa · PE kraft đen · retro', spec: { kind: 'pe', media: 'kblack', inks: ['yellow', 'pink'], font: 'bungee', layout: 'retro', drink: 'tea' }, data: { brand: 'TRÀ SỮA 1995', tag: 'TRÀ SỮA · TRÂN CHÂU', slogan: 'Vị xưa — vui mới' } },
  { id: 'm156-juice-green-fnavy-10-kblack-16', name: 'Nước ép · PE kraft đen', spec: { kind: 'pe', media: 'kblack', inks: ['yellow', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' }, data: { brand: 'ÉP TƯƠI GIA KHÁNH', tag: 'NƯỚC ÉP · DETOX' } },
  { id: 'm172-kblack-qr-coffee-fgreen-1', name: 'Cà phê · vải xanh lá · QR', spec: { kind: 'kraft', media: 'fgreen', inks: ['yellow'], font: 'montserrat', layout: 'qr', drink: 'coffee' }, data: { brand: 'CÀ PHÊ ĐÊM QUỐC BẢO', tag: 'MỞ TỚI 2H SÁNG', slogan: 'Quét mã — gọi món giao ngay' } },
  { id: 'm172-fnavy-tile-coffee-fred-2-green-2', name: 'Cà phê · xanh lá · gạch bông', spec: { kind: 'fabric', media: 'green', inks: ['white', 'yellow'], font: 'oswald', layout: 'tile', drink: 'coffee' } },
  { id: 'm172-cute-pink-6-fpink-3', name: 'Sinh tố · vải hồng', spec: { kind: 'pe', media: 'fpink', inks: ['brown'], font: 'dancing', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · SỮA CHUA' } },
  { id: 'm172-green-cute-matcha-fnavy-1-black-4', name: 'Matcha · đen · dễ thương', spec: { kind: 'fabric', media: 'black', inks: ['white', 'yellow'], font: 'baloo', layout: 'cute', drink: 'tea' }, data: { brand: 'Matcha Bé Xanh', tag: 'MATCHA · LATTE', slogan: 'Xanh mát mỗi ngày' } },
  { id: 'm172-fabric-tea-pink-milk-5', name: 'Trà sữa · trắng sữa', spec: { kind: 'fabric', media: 'milk', inks: ['brown', 'pink'], font: 'baloo', layout: 'pattern', drink: 'tea' } },
  { id: 'm172-retro-fgreen-10-fred-3-green-6', name: 'Retro · xanh lá', spec: { kind: 'fabric', media: 'green', inks: ['white'], font: 'bungee', layout: 'retro', drink: 'juice' }, data: { brand: 'JUICE 1975', tag: 'NƯỚC ÉP · SINH TỐ', slogan: 'Tươi như ngày xưa' } },
  { id: 'm172-tile-fred-7-black-7', name: 'Trà · đen', spec: { kind: 'fabric', media: 'black', inks: ['white', 'yellow'], font: 'oswald', layout: 'tile', drink: 'tea' }, data: { brand: 'TRÀ ĐÁ VỈA HÈ', tag: 'TRÀ ĐÁ · TRÀ CHANH', slogan: 'Ngồi chơi cho mát' } },
  { id: 'm172-coffee-black-fgreen-8', name: 'Cà phê · PE vải xanh lá', spec: { kind: 'pe', media: 'fgreen', inks: ['white', 'yellow'], font: 'oswald', layout: 'classic', drink: 'coffee' }, data: { brand: 'QUỐC BẢO COFFEE', tag: 'CÀ PHÊ RANG XAY', slogan: 'Đậm vị — tỉnh cả ngày' } },
  { id: 'm172-kblack-retro-coffee-black-15-fgreen-9', name: 'Cà phê · vải xanh lá · mặt trời retro', spec: { kind: 'pe', media: 'fgreen', inks: ['yellow', 'white'], font: 'bungee', layout: 'retro', drink: 'coffee' } },
  { id: 'm172-cream-cute-che-kraft-2-pink-10', name: 'Chè · hồng · dễ thương', spec: { kind: 'fabric', media: 'pink', inks: ['red', 'pink'], font: 'baloo', layout: 'cute', drink: 'che' } },
  { id: 'm172-cute-fblack-15-black-11', name: 'Dễ thương · đen', spec: { kind: 'fabric', media: 'black', inks: ['white'], font: 'baloo', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Bé Bơ Smoothie', tag: 'SINH TỐ · SỮA CHUA', slogan: 'Mát lạnh cả ngày' } },
  { id: 'm172-yellow-band-juice-kwhite-10-fpink-12', name: 'Nước ép · PE vải hồng · dải màu', spec: { kind: 'pe', media: 'fpink', inks: ['brown', 'white'], font: 'montserrat', layout: 'band', drink: 'juice' } },
  { id: 'm172-cute-pink-6-cream-13', name: 'Sinh tố · vải kem', spec: { kind: 'pe', media: 'cream', inks: ['brown'], font: 'dancing', layout: 'cute', drink: 'smoothie' }, data: { brand: 'Thu Hà Smoothie', tag: 'SINH TỐ · SỮA CHUA' } },
  { id: 'm172-tea-milk-yellow-14', name: 'Trà sữa · PE vàng', spec: { kind: 'pe', media: 'yellow', inks: ['brown', 'pink'], font: 'baloo', layout: 'classic', drink: 'tea' } },
  { id: 'm172-pink-minimal-smoothie-cream-15', name: 'Sinh tố · PE vải kem · tối giản', spec: { kind: 'pe', media: 'cream', inks: ['brown'], font: 'dancing', layout: 'minimal', drink: 'smoothie' } },
  { id: 'm172-milk-minimal-coffee-kraft-16', name: 'Cà phê · PE túi giấy kraft 2–4 ly · tối giản', spec: { kind: 'pe', media: 'kraft', inks: ['navy'], font: 'playfair', layout: 'minimal', drink: 'coffee' } },
  { 'id':'m194-enso-fpink-12-clear-8-rownbrushensotea','name':'Trà sữa · vải kem · mực nâu','spec':{'kind':'pe','media':'cream','inks':['brown'],'font':'brush','layout':'enso','drink':'tea'} },
  { 'id':'m194-fabric-tea-pink-kbaloopatterntea','name':'Trà sữa · vải hồng · mực đen','spec':{'kind':'fabric','media':'fpink','inks':['black'],'font':'baloo','layout':'pattern','drink':'tea'} },
  { 'id':'m194-fabric-black-coffee-green-12-owoswaldqrcoffee','name':'Cà phê · vải navy · mực trắng + vàng','spec':{'kind':'fabric','media':'fnavy','inks':['white','yellow'],'font':'oswald','layout':'qr','drink':'coffee'},'data':{'brand':'GIA KHÁNH COFFEE','tag':'CÀ PHÊ · TRÀ','slogan':'Quét mã — đặt món nhanh'} },
  { 'id':'m194-green-pattern-juice-aloopatternjuice','name':'Nước mía · vải hồng · mực nâu','spec':{'kind':'pe','media':'fpink','inks':['brown'],'font':'baloo','layout':'pattern','drink':'juice'},'data':{'brand':'NƯỚC MÍA SẦU RIÊNG','tag':'NƯỚC MÍA · TẮC'} },
  { 'id':'m194-green-cute-matcha-fnavy-1-blac-pinkbaloocutetea','name':'Matcha · vải navy · mực vàng + hồng','spec':{'kind':'fabric','media':'fnavy','inks':['yellow','pink'],'font':'baloo','layout':'cute','drink':'tea'},'data':{'brand':'Matcha Bé Xanh','tag':'MATCHA · LATTE','slogan':'Xanh mát mỗi ngày'} },
  { 'id':'m194-milk-tile-coffee-ayfairtilecoffee','name':'Cà phê · vàng · mực nâu','spec':{'kind':'pe','media':'yellow','inks':['brown'],'font':'playfair','layout':'tile','drink':'coffee'},'data':{'brand':'Cà Phê Vợt Thu Hà','tag':'CÀ PHÊ VỢT · TRÀ ĐÁ','slogan':'Hương vị Sài Gòn xưa'} },
  { 'id':'m194-cute-fblack-15-aloocutesmoothie','name':'Dễ thương · vải kem · mực nâu','spec':{'kind':'fabric','media':'cream','inks':['brown'],'font':'baloo','layout':'cute','drink':'smoothie'},'data':{'brand':'Bé Bơ Smoothie','tag':'SINH TỐ · SỮA CHUA','slogan':'Mát lạnh cả ngày'} },
  { 'id':'m194-fabric-tea-pink-nbaloopatterntea','name':'Trà sữa · vải hồng · mực nâu','spec':{'kind':'fabric','media':'fpink','inks':['brown'],'font':'baloo','layout':'pattern','drink':'tea'} },
  { 'id':'m194-pink-enso-che-hitebrushensoche','name':'Chè · hồng · mực nâu + trắng','spec':{'kind':'pe','media':'pink','inks':['brown','white'],'font':'brush','layout':'enso','drink':'che'},'data':{'brand':'Chè Bà Ba','tag':'CHÈ · SƯƠNG SA HỘT LỰU','slogan':'Ngọt mát ngày hè'} },
  { 'id':'m194-st-tile-che-lowoswaldtileche','name':'Gạch bông · vải đen · mực trắng + vàng','spec':{'kind':'pe','media':'fblack','inks':['white','yellow'],'font':'oswald','layout':'tile','drink':'che'},'data':{'brand':'CHÈ SÀI GÒN XƯA','tag':'CHÈ · TÀU HŨ · SỮA CHUA','slogan':'Vị ngọt của phố cũ'} },
  { 'id':'m194-kblack-retro-coffee-black-15-ungeeretrocoffee','name':'Cà phê · vàng · mực trắng','spec':{'kind':'pe','media':'yellow','inks':['white'],'font':'bungee','layout':'retro','drink':'coffee'} },
  { 'id':'m194-kblack-qr-coffee-fblack-10-ntserratqrcoffee','name':'Cà phê · kraft đen · mực trắng','spec':{'kind':'kraft','media':'kblack','inks':['white'],'font':'montserrat','layout':'qr','drink':'coffee'},'data':{'brand':'CÀ PHÊ ĐÊM QUỐC BẢO','tag':'MỞ TỚI 2H SÁNG','slogan':'Quét mã — gọi món giao ngay'} },
  { 'id':'m194-fabric-green-smoothie-gminimalsmoothie','name':'Sinh tố · vải hồng · mực nâu','spec':{'kind':'fabric','media':'fpink','inks':['brown'],'font':'dancing','layout':'minimal','drink':'smoothie'},'data':{'brand':'Thu Hà Smoothie','tag':'SINH TỐ · NƯỚC ÉP'} },
  { 'id':'m194-pink-minimal-smoothie-fpink-7-gminimalsmoothie','name':'Sinh tố · vàng · mực nâu + trắng','spec':{'kind':'pe','media':'yellow','inks':['brown','white'],'font':'dancing','layout':'minimal','drink':'smoothie'} },
  { 'id':'m194-juice-green-fnavy-10-tserratbandjuice','name':'Nước ép · vàng · mực nâu','spec':{'kind':'pe','media':'yellow','inks':['brown'],'font':'montserrat','layout':'band','drink':'juice'},'data':{'brand':'ÉP TƯƠI GIA KHÁNH','tag':'NƯỚC ÉP · DETOX'} },
  { 'id':'m194-fabric-coffee-fgreen-9-wbaloocutecoffee','name':'Cà phê · vải đỏ · mực trắng + vàng','spec':{'kind':'fabric','media':'fred','inks':['white','yellow'],'font':'baloo','layout':'cute','drink':'coffee'},'data':{'brand':'GIA KHÁNH COFFEE','tag':'CÀ PHÊ · TRÀ','slogan':'Mang theo — dùng lại nhiều lần'} },
  { 'id':'m194-fred-cute-tea-llowbaloocutetea','name':'Trà sữa · vải đỏ · mực vàng','spec':{'kind':'fabric','media':'fred','inks':['yellow'],'font':'baloo','layout':'cute','drink':'tea'},'data':{'brand':'Trà Sữa Thỏ Con','tag':'TRÀ SỮA · TOPPING','slogan':'Ngọt ngào mỗi ngụm'} },
  { 'id':'m194-black-retro-tea-kblack-15-wnbungeeretrotea','name':'Trà sữa · vàng · mực nâu','spec':{'kind':'pe','media':'yellow','inks':['brown'],'font':'bungee','layout':'retro','drink':'tea'},'data':{'brand':'TRÀ SỮA 1995','tag':'TRÀ SỮA · TRÂN CHÂU','slogan':'Vị xưa — vui mới'} },
  { 'id':'m194-st-enso-fabric-wbrushensocoffee','name':'Thư pháp · vải xanh lá · mực trắng + vàng','spec':{'kind':'fabric','media':'fgreen','inks':['white','yellow'],'font':'brush','layout':'enso','drink':'coffee'},'data':{'brand':'Cà Phê An Nhiên','tag':'CÀ PHÊ PHIN','slogan':'Chậm lại một chút'} },
  { 'id':'m194-che-milk-ayfairpatternche','name':'Chè · màng trong · mực nâu + trắng','spec':{'kind':'pe','media':'clear','inks':['brown','white'],'font':'playfair','layout':'pattern','drink':'che'},'data':{'brand':'CHÈ AN KHANG','tag':'CHÈ · TÀU HŨ'} },
  { 'id':'m194-kblack-enso-tea-fgreen-11-yredbrushensotea','name':'Trà sữa · vàng · mực xanh navy + đỏ','spec':{'kind':'kraft','media':'yellow','inks':['navy','red'],'font':'brush','layout':'enso','drink':'tea'} },
  { 'id':'m194-fblack-enso-tea-navybrushensotea','name':'Trà sữa · vải kem · mực xanh navy','spec':{'kind':'fabric','media':'cream','inks':['navy'],'font':'brush','layout':'enso','drink':'tea'} },
  { 'id':'m194-st-retro-tea-edbungeeretrotea','name':'Retro · trắng sữa · mực xanh dương + đỏ','spec':{'kind':'pe','media':'milk','inks':['blue','red'],'font':'bungee','layout':'retro','drink':'tea'},'data':{'brand':'TRÀ SỮA 1985','tag':'TRÀ SỮA · TOPPING','slogan':'Vị xưa — vui mới'} },
  { 'id':'m194-milk-minimal-coffee-kraft-16-airminimalcoffee','name':'Cà phê · đen · mực trắng + vàng','spec':{'kind':'pe','media':'black','inks':['white','yellow'],'font':'playfair','layout':'minimal','drink':'coffee'} },
];

export interface CCField { key: string; label: string; ph?: string; half?: boolean }
export const CC_FIELDS: CCField[] = [
  { key: 'brand', label: 'Tên quán', ph: 'TRÀ SỮA AN KHANG', half: true },
  { key: 'tag', label: 'Dòng nhỏ (món chính)', ph: 'TRÀ SỮA · TOPPING', half: true },
  { key: 'slogan', label: 'Slogan', ph: 'Ngon từng ngụm', half: true },
  { key: 'phone', label: 'Hotline / Zalo', ph: '0909 123 456', half: true },
  { key: 'social', label: 'Fanpage / website', ph: 'fb.com/trasuaankhang', half: true },
  { key: 'qr', label: 'Link đặt món (tạo mã QR)', ph: 'https://ankhang.vn/dat-mon', half: true },
];
export const defaultCCData = (): CCData => ({
  brand: 'TRÀ SỮA AN KHANG', tag: 'TRÀ SỮA · TOPPING', slogan: 'Ngon từng ngụm', phone: '0909 123 456',
  social: 'fb.com/trasuaankhang', qr: 'https://ankhang.vn/dat-mon',
});

// ---------- hình học 1 mặt túi (mm, gốc trái-trên, y xuống) ----------
export interface CCGeom {
  W: number; H: number;       // khổ 1 mặt trải phẳng (kể cả nửa xếp hông đáy / viền gấp miệng)
  body: number;               // chiều cao thân (đến nếp gấp đáy)
  top: number;                // y miệng túi trên file (kraft: dưới viền gấp)
  outline: string;            // đường cắt ngoài
  hole: string | null;        // lỗ quai bấm / miệng khoét
  folds: number[];            // nếp gấp ngang (y)
  seals: number[];            // đường hàn / may dọc (x)
  handles: { x: number; y: number; w: number; h: number }[]; // vị trí dán/may quai (kraft, vải)
  area: { x: number; y: number; w: number; h: number };      // vùng in an toàn
  mouth: { x: number; w: number; depth: number; r: number } | null; // khoét miệng quai áo thun
}
export function ccGeom(sz: CCSize, handle: CCHandle): CCGeom {
  const W = sz.w;
  if (sz.kind === 'pe') {
    const body = sz.h, H = body + sz.g / 2;
    if (handle === 'slot') {
      const hw = Math.min(W * 0.46, 96), hh = 24, hy = 26, hx = (W - hw) / 2, r = hh / 2;
      const hole = `M${hx + r} ${hy} H${hx + hw - r} A${r} ${r} 0 0 1 ${hx + hw - r} ${hy + hh} H${hx + r} A${r} ${r} 0 0 1 ${hx + r} ${hy} Z`;
      const top = hy + hh + 22;
      return { W, H, body, top: 0, outline: `M0 0 H${W} V${H} H0 Z`, hole, folds: [body], seals: [6, W - 6], handles: [], area: { x: 12, y: top, w: W - 24, h: body - 14 - top }, mouth: null };
    }
    const cw = W * 0.52, cx = (W - cw) / 2, r = cw / 2, depth = Math.round(body * 0.3);
    const outline = `M0 0 H${cx} V${depth - r} A${r} ${r} 0 0 0 ${cx + cw} ${depth - r} V0 H${W} V${H} H0 Z`;
    const top = depth + 16;
    return { W, H, body, top: 0, outline, hole: null, folds: [body], seals: [6, W - 6], handles: [], area: { x: 12, y: top, w: W - 24, h: body - 14 - top }, mouth: { x: cx, w: cw, depth, r } };
  }
  if (sz.kind === 'kraft') {
    const hem = 30, body = sz.h, H = hem + body + sz.d / 2;
    const hw = 22, hy = 0;
    return {
      W, H, body, top: hem, outline: `M0 0 H${W} V${H} H0 Z`, hole: null, folds: [hem, hem + body], seals: [],
      handles: [{ x: W * 0.3 - hw / 2, y: hy + 4, w: hw, h: hem - 8 }, { x: W * 0.7 - hw / 2, y: hy + 4, w: hw, h: hem - 8 }],
      area: { x: 12, y: hem + 12, w: W - 24, h: body - 24 }, mouth: null,
    };
  }
  // vải không dệt: thân + nửa đáy, quai may 2 bên miệng
  const body = sz.h, H = body + sz.g / 2, sw = 28;
  return {
    W, H, body, top: 0, outline: `M0 0 H${W} V${H} H0 Z`, hole: null, folds: [16, body], seals: [8, W - 8],
    handles: [{ x: W * 0.22 - sw / 2, y: 0, w: sw, h: 34 }, { x: W * 0.78 - sw / 2, y: 0, w: sw, h: 34 }],
    area: { x: 16, y: 40, w: W - 32, h: body - 40 - 16 }, mouth: null,
  };
}

// ---------- tiện ích chữ ----------
interface TS { fam: string; wt: number; ls?: number }
const fitSize = (t: string, f: number, ts: TS, maxW: number) => { const w = measure(t, f, ts); return w > maxW ? (f * maxW) / w : f; };
function split2(t: string): [string, string] {
  const w = (t || '').trim().split(/\s+/);
  if (w.length < 2) return [t || '', ''];
  let best = 1, bd = Infinity;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}
// chiều cao dòng theo hộp chữ thật của font (ascent/descent — khớp getBBox) → không font nào chồng dòng
const vmCache = new Map<string, { a: number; d: number }>();
let vctx: CanvasRenderingContext2D | null = null;
function vm(ts: TS): { a: number; d: number } {
  const key = `${ts.wt} ${ts.fam}`;
  if (vmCache.has(key)) return vmCache.get(key)!;
  let res = { a: 0.95, d: 0.27 };
  if (typeof document !== 'undefined') {
    vctx ??= document.createElement('canvas').getContext('2d');
    if (vctx) {
      vctx.font = `${ts.wt} 100px "${ts.fam}"`;
      const m = vctx.measureText('ẮẤỆg');
      if (m.fontBoundingBoxAscent) res = { a: m.fontBoundingBoxAscent / 100, d: m.fontBoundingBoxDescent / 100 };
      if (document.fonts?.check?.(`${ts.wt} 20px "${ts.fam}"`)) vmCache.set(key, res);
    }
  }
  return res;
}

interface Item { h: number; gap?: number; draw: (cx: number, top: number, k: number) => ReactNode }
function textItem(t: string, f: number, ts: TS, fill: string, maxW: number, key: string): Item | null {
  if (!t.trim()) return null;
  const s = fitSize(t, f, ts, maxW);
  const m = vm(ts);
  return {
    h: s * (m.a + m.d) * 1.02,
    draw: (cx, top, k) => <text key={key} x={cx} y={top + s * k * m.a} textAnchor="middle" fontFamily={`'${ts.fam}'`} fontWeight={ts.wt} fontSize={s * k} letterSpacing={ts.ls ? ts.ls * s * k : undefined} fill={fill} data-cct="1">{t}</text>,
  };
}
/** tên quán: 1 dòng nếu đủ to, không thì 2 dòng cân nhau */
function brandItems(t: string, f: number, ts: TS, fill: string, maxW: number, minRatio = 0.62): Item[] {
  const one = fitSize(t, f, ts, maxW);
  if (one >= f * minRatio || !/\s/.test(t.trim())) return [textItem(t, f, ts, fill, maxW, 'b0')].filter(Boolean) as Item[];
  const [a, b] = split2(t);
  const s = Math.min(fitSize(a, f, ts, maxW), fitSize(b, f, ts, maxW));
  return [textItem(a, s, ts, fill, maxW, 'b1'), textItem(b, s, ts, fill, maxW, 'b2')].filter(Boolean) as Item[];
}
const spacer = (h: number): Item => ({ h, draw: () => null });
const shape = (h: number, fn: (cx: number, top: number, k: number) => ReactNode): Item => ({ h, draw: fn });
type Area = CCGeom['area'];
function column(items: (Item | null)[], area: Area, align: 'center' | 'top' = 'center'): ReactNode {
  const its = items.filter(Boolean) as Item[];
  const total = its.reduce((a, it) => a + it.h + (it.gap ?? 0), 0);
  const k = total > area.h ? area.h / total : 1;
  let y = area.y + (align === 'center' ? (area.h - total * k) / 2 : 0);
  const cx = area.x + area.w / 2;
  return its.map((it, i) => { const n = <g key={i}>{it.draw(cx, y, k)}</g>; y += (it.h + (it.gap ?? 0)) * k; return n; });
}

// ---------- icon đồ uống (vẽ code, ô s×s góc trái-trên) — 1 màu mực, chi tiết khoét = lộ nền ----------
type Icon = (x: number, y: number, s: number, fill: string, hole: string) => ReactNode;
const P = (x: number, y: number, s: number) => (fx: number, fy: number) => `${(x + s * fx).toFixed(2)} ${(y + s * fy).toFixed(2)}`;
const icTea: Icon = (x, y, s, fill, hole) => {
  const p = P(x, y, s);
  return (
    <g>
      <path d={`M${p(0.62, 0.02)} L${p(0.7, 0.02)} L${p(0.56, 0.3)} L${p(0.5, 0.3)} Z`} fill={fill} />
      <path d={`M${p(0.22, 0.32)} C${p(0.24, 0.16)} ${p(0.76, 0.16)} ${p(0.78, 0.32)} Z`} fill={fill} />
      <rect x={x + s * 0.18} y={y + s * 0.31} width={s * 0.64} height={s * 0.06} rx={s * 0.02} fill={fill} />
      <path d={`M${p(0.22, 0.4)} L${p(0.78, 0.4)} L${p(0.7, 0.96)} L${p(0.3, 0.96)} Z`} fill={fill} />
      {[[0.38, 0.86], [0.5, 0.88], [0.62, 0.86], [0.44, 0.78], [0.56, 0.78]].map(([a, b], i) => <circle key={i} cx={x + s * a} cy={y + s * b} r={s * 0.045} fill={hole} />)}
      <rect x={x + s * 0.28} y={y + s * 0.5} width={s * 0.44} height={s * 0.035} fill={hole} />
    </g>
  );
};
const icCoffee: Icon = (x, y, s, fill, hole) => {
  const p = P(x, y, s);
  return (
    <g>
      {[0.38, 0.5, 0.62].map((cx, i) => <path key={i} d={`M${p(cx, 0.28)} C${p(cx - 0.06, 0.2)} ${p(cx + 0.06, 0.14)} ${p(cx, 0.04)}`} fill="none" stroke={fill} strokeWidth={s * 0.04} strokeLinecap="round" />)}
      <path d={`M${p(0.2, 0.42)} L${p(0.8, 0.42)} L${p(0.74, 0.34)} L${p(0.26, 0.34)} Z`} fill={fill} />
      <path d={`M${p(0.23, 0.46)} L${p(0.77, 0.46)} L${p(0.69, 0.96)} L${p(0.31, 0.96)} Z`} fill={fill} />
      <path d={`M${p(0.26, 0.6)} L${p(0.74, 0.6)} L${p(0.72, 0.76)} L${p(0.28, 0.76)} Z`} fill={hole} />
    </g>
  );
};
const icJuice: Icon = (x, y, s, fill, hole) => {
  const p = P(x, y, s);
  return (
    <g>
      <path d={`M${p(0.56, 0.04)} L${p(0.62, 0.06)} L${p(0.5, 0.36)} L${p(0.45, 0.34)} Z`} fill={fill} />
      <path d={`M${p(0.22, 0.32)} L${p(0.72, 0.32)} L${p(0.64, 0.96)} L${p(0.3, 0.96)} Z`} fill={fill} />
      <circle cx={x + s * 0.74} cy={y + s * 0.3} r={s * 0.16} fill={fill} />
      <circle cx={x + s * 0.74} cy={y + s * 0.3} r={s * 0.11} fill={hole} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return <line key={i} x1={x + s * 0.74} y1={y + s * 0.3} x2={x + s * (0.74 + Math.cos(a) * 0.11)} y2={y + s * (0.3 + Math.sin(a) * 0.11)} stroke={fill} strokeWidth={s * 0.02} />; })}
      <path d={`M${p(0.3, 0.5)} L${p(0.62, 0.5)}`} stroke={hole} strokeWidth={s * 0.04} />
    </g>
  );
};
const icSmoothie: Icon = (x, y, s, fill, hole) => {
  const p = P(x, y, s);
  return (
    <g>
      <path d={`M${p(0.46, 0.02)} L${p(0.52, 0.02)} L${p(0.52, 0.3)} L${p(0.46, 0.3)} Z`} fill={fill} />
      <path d={`M${p(0.22, 0.34)} C${p(0.2, 0.18)} ${p(0.8, 0.18)} ${p(0.78, 0.34)} Z`} fill={fill} />
      <path d={`M${p(0.24, 0.38)} L${p(0.76, 0.38)} L${p(0.68, 0.96)} L${p(0.32, 0.96)} Z`} fill={fill} />
      <path d={`M${p(0.5, 0.56)} C${p(0.38, 0.56)} ${p(0.36, 0.76)} ${p(0.5, 0.86)} C${p(0.64, 0.76)} ${p(0.62, 0.56)} ${p(0.5, 0.56)} Z`} fill={hole} />
      <path d={`M${p(0.44, 0.55)} L${p(0.5, 0.5)} L${p(0.56, 0.55)}`} fill="none" stroke={hole} strokeWidth={s * 0.03} />
    </g>
  );
};
const icChe: Icon = (x, y, s, fill, hole) => {
  const p = P(x, y, s);
  return (
    <g>
      <path d={`M${p(0.6, 0.06)} L${p(0.66, 0.08)} L${p(0.52, 0.46)} L${p(0.46, 0.44)} Z`} fill={fill} />
      <path d={`M${p(0.08, 0.46)} L${p(0.92, 0.46)} C${p(0.9, 0.78)} ${p(0.7, 0.9)} ${p(0.5, 0.9)} C${p(0.3, 0.9)} ${p(0.1, 0.78)} ${p(0.08, 0.46)} Z`} fill={fill} />
      <rect x={x + s * 0.36} y={y + s * 0.9} width={s * 0.28} height={s * 0.07} rx={s * 0.02} fill={fill} />
      {[[0.3, 0.56], [0.44, 0.6], [0.58, 0.56], [0.7, 0.6], [0.37, 0.68], [0.52, 0.7], [0.64, 0.68]].map(([a, b], i) => <circle key={i} cx={x + s * a} cy={y + s * b} r={s * 0.035} fill={hole} />)}
    </g>
  );
};
const icPhone = (x: number, y: number, s: number, fill: string) => (
  <path d={`M${x + s * 0.22} ${y + s * 0.08} L${x + s * 0.38} ${y + s * 0.08} L${x + s * 0.46} ${y + s * 0.3} L${x + s * 0.36} ${y + s * 0.4} C${x + s * 0.42} ${y + s * 0.54} ${x + s * 0.5} ${y + s * 0.62} ${x + s * 0.62} ${y + s * 0.66} L${x + s * 0.72} ${y + s * 0.56} L${x + s * 0.92} ${y + s * 0.64} L${x + s * 0.92} ${y + s * 0.8} C${x + s * 0.92} ${y + s * 0.9} ${x + s * 0.84} ${y + s * 0.94} ${x + s * 0.76} ${y + s * 0.92} C${x + s * 0.4} ${y + s * 0.84} ${x + s * 0.14} ${y + s * 0.58} ${x + s * 0.08} ${y + s * 0.22} C${x + s * 0.06} ${y + s * 0.14} ${x + s * 0.12} ${y + s * 0.08} ${x + s * 0.22} ${y + s * 0.08} Z`} fill={fill} />
);
const icGlobe = (x: number, y: number, s: number, fill: string) => (
  <g fill="none" stroke={fill} strokeWidth={s * 0.09}>
    <circle cx={x + s / 2} cy={y + s / 2} r={s * 0.4} />
    <ellipse cx={x + s / 2} cy={y + s / 2} rx={s * 0.17} ry={s * 0.4} />
    <path d={`M${x + s * 0.1} ${y + s / 2} H${x + s * 0.9}`} />
  </g>
);
export const CC_ICONS: Record<CCDrink, Icon> = { tea: icTea, coffee: icCoffee, juice: icJuice, smoothie: icSmoothie, che: icChe };

// ---------- vẽ 1 mặt ----------
interface Ctx { g: CCGeom; ink: (i: number) => string; bg: string; disp: TS; body: TS; bodyB: TS; data: CCData; logo: CCLogo | null; uid: string; drink: CCDrink; mediaDark: boolean }

function iconItem(c: Ctx, h: number, fill: string): Item {
  const fn = CC_ICONS[c.drink];
  return shape(h, (cx, top, k) => {
    const hh = h * k;
    if (!c.logo) return fn(cx - hh / 2, top, hh, fill, c.bg);
    let lh = hh, lw = (c.logo.w / c.logo.h) * lh;
    const maxW = c.g.area.w * 0.7;
    if (lw > maxW) { lw = maxW; lh = (c.logo.h / c.logo.w) * lw; }
    const x = cx - lw / 2, y = top + (hh - lh) / 2, id = `${c.uid}-lg`;
    return (
      <g>
        <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={lw} height={lh}><image href={c.logo.href} x={x} y={y} width={lw} height={lh} preserveAspectRatio="none" /></mask>
        <rect x={x} y={y} width={lw} height={lh} fill={fill} mask={`url(#${id})`} />
      </g>
    );
  });
}
function contactItems(parts: { icon: (x: number, y: number, s: number, f: string) => ReactNode; t: string }[], f: number, ts: TS, fill: string, maxW: number): Item[] {
  const ps = parts.filter((p) => p.t.trim());
  if (!ps.length) return [];
  const wOf = (p: { t: string }, s: number) => s * 1.25 + measure(p.t, s, ts);
  const gap = f * 1.3;
  const one = ps.reduce((a, p) => a + wOf(p, f), 0) + gap * (ps.length - 1);
  const rows = one <= maxW ? [ps] : ps.map((p) => [p]);
  const m = vm(ts);
  return rows.map((r, ri) => {
    const s = Math.min(f, ...r.map((p) => (wOf(p, f) > maxW ? (f * maxW) / wOf(p, f) : f)));
    const tw = r.reduce((a, p) => a + wOf(p, s), 0) + gap * (r.length - 1);
    return {
      h: Math.max(s * 1.15, s * (m.a + m.d) * 1.04),
      gap: ri < rows.length - 1 ? s * 0.12 : 0,
      draw: (cx, top, k) => {
        let x = cx - (tw * k) / 2;
        return r.map((p, i) => {
          const ss = s * k;
          const n = (
            <g key={i}>
              {p.icon(x, top + ss * 0.12, ss * 0.95, fill)}
              <text x={x + ss * 1.25} y={top + ss * Math.max(0.93, m.a)} fontFamily={`'${ts.fam}'`} fontWeight={ts.wt} fontSize={ss} fill={fill} data-cct="1">{p.t}</text>
            </g>
          );
          x += wOf(p, s) * k + gap * k;
          return n;
        });
      },
    } as Item;
  });
}
/** QR luôn "ô tối trên nền sáng": nền sáng + mực tối → vẽ ô bằng mực; nền tối + mực sáng → ô vuông mực, khoét ô QR lộ nền tối */
function qrItem(c: Ctx, side: number, text: string, fillIdx = 0): Item | null {
  if (!text.trim()) return null;
  const q = qrPath(text);
  const inkHex = c.ink(fillIdx);
  const inkLight = lum(inkHex) > lum(c.bg);
  return shape(side, (cx, top, k) => {
    const S = side * k, x = cx - S / 2, y = top, pad = S * 0.08, cell = (S - pad * 2) / q.n, id = `${c.uid}-qr${fillIdx}`;
    if (!inkLight) {
      return <g data-qr="1"><path d={q.d} transform={`translate(${x + pad} ${y + pad}) scale(${cell})`} fill={inkHex} /></g>;
    }
    return (
      <g data-qr="1">
        <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={S} height={S}>
          <rect x={x} y={y} width={S} height={S} fill="#fff" />
          <path d={q.d} transform={`translate(${x + pad} ${y + pad}) scale(${cell})`} fill="#000" />
        </mask>
        <rect x={x} y={y} width={S} height={S} rx={S * 0.04} fill={inkHex} mask={`url(#${id})`} />
      </g>
    );
  });
}

function face(c: Ctx, layout: string, back: boolean): ReactNode {
  const { g, ink, disp, body, bodyB, data } = c;
  const A = g.area, W = A.w;
  const big = Math.min(W * 0.16, A.h * 0.13);
  const contact = (f: number, fill = ink(1)) => contactItems([{ icon: icPhone, t: data.phone || '' }, { icon: icGlobe, t: data.social || '' }], f, body, fill, W);
  const tag = (f: number, fill = ink(1)) => textItem((data.tag || '').toUpperCase(), f, { ...bodyB, ls: 0.16 }, fill, W, 'tg');
  const divider = (w: number, fill = ink(1)) => shape(big * 0.16, (cx, top, k) => <rect x={cx - w / 2} y={top + big * 0.04 * k} width={w} height={Math.max(0.8, big * 0.05 * k)} rx={0.4} fill={fill} />);

  if (back) {
    // mặt sau: lời cảm ơn + QR đặt món + liên hệ
    return column([
      textItem('CẢM ƠN BẠN', big * 0.9, disp, ink(0), W, 'th1'),
      textItem('đã ghé quán!', big * 0.5, body, ink(1), W, 'th2'), spacer(big * 0.4),
      qrItem(c, Math.min(W * 0.42, A.h * 0.34), data.qr || '', 0),
      textItem(data.qr ? 'Quét mã — đặt món lần sau' : '', big * 0.26, body, ink(0), W, 'qrt'), spacer(big * 0.35),
      ...brandItems(data.brand || '', big * 0.48, disp, ink(0), W), ...contact(big * 0.26),
    ], A);
  }
  if (layout === 'cute') {
    return column([
      iconItem(c, big * 2.3, ink(0)), spacer(big * 0.35),
      ...brandItems(data.brand || '', big * 1.05, disp, ink(0), W),
      tag(big * 0.3), spacer(big * 0.35),
      textItem(data.slogan || '', big * 0.42, { fam: disp.fam === 'Dancing Script' ? disp.fam : BODY, wt: disp.fam === 'Dancing Script' ? 700 : 700 }, ink(1), W, 'sl'),
      spacer(big * 0.45), ...contact(big * 0.3, ink(0)),
    ], A);
  }
  if (layout === 'band') {
    const bandH = Math.min(A.h * 0.34, big * 2.6);
    const id = `${c.uid}-band`;
    const nm = brandItems(data.brand || '', big * 0.95, disp, '#000', W * 0.88);
    const tg = textItem((data.tag || '').toUpperCase(), big * 0.28, { ...bodyB, ls: 0.18 }, '#000', W * 0.88, 'tgb');
    const inBand = [...nm, tg].filter(Boolean) as Item[];
    const tot = inBand.reduce((a, it) => a + it.h, 0);
    const kb = tot > bandH * 0.84 ? (bandH * 0.84) / tot : 1;
    let yy = A.y + (bandH - tot * kb) / 2;
    const cx = A.x + W / 2;
    const textNodes = inBand.map((it, i) => { const n = <g key={i}>{it.draw(cx, yy, kb)}</g>; yy += it.h * kb; return n; });
    const rest = { x: A.x, y: A.y + bandH + big * 0.35, w: W, h: A.h - bandH - big * 0.35 };
    return (
      <>
        <mask id={id} maskUnits="userSpaceOnUse" x={A.x - 1} y={A.y - 1} width={W + 2} height={bandH + 2}>
          <rect x={A.x - 1} y={A.y - 1} width={W + 2} height={bandH + 2} fill="#fff" />
          <g fill="#000">{textNodes}</g>
        </mask>
        <rect x={A.x} y={A.y} width={W} height={bandH} rx={5} fill={ink(0)} mask={`url(#${id})`} />
        {column([
          iconItem(c, big * 1.5, ink(0)), spacer(big * 0.3),
          textItem(data.slogan || '', big * 0.42, bodyB, ink(0), W, 'sl'), spacer(big * 0.4),
          ...contact(big * 0.3, ink(1)),
        ], rest)}
      </>
    );
  }
  if (layout === 'qr') {
    return column([
      iconItem(c, big * 0.95, ink(0)), spacer(big * 0.25),
      ...brandItems(data.brand || '', big * 0.85, disp, ink(0), W), tag(big * 0.26, ink(0)), spacer(big * 0.35),
      qrItem(c, Math.min(W * 0.46, A.h * 0.3), data.qr || '', 0), spacer(big * 0.2),
      textItem(data.slogan || '', big * 0.32, bodyB, ink(0), W, 'sl'), spacer(big * 0.3),
      ...contact(big * 0.26, ink(0)),
    ], A);
  }
  if (layout === 'pattern') {
    // 2 hàng icon ly lặp trên/dưới (khoét chi tiết lộ nền) + tên giữa
    const n = Math.max(3, Math.min(7, Math.floor(W / (big * 1.1))));
    const row = (fill: string) => shape(big * 0.9, (cx, top, k) => {
      const s = big * 0.8 * k, step = W / n;
      return <g>{Array.from({ length: n }, (_, i) => <g key={i}>{CC_ICONS[c.drink](A.x + step * (i + 0.5) - s / 2, top, s, fill, c.bg)}</g>)}</g>;
    });
    return column([
      row(ink(1)), spacer(big * 0.5),
      ...brandItems(data.brand || '', big * 1.0, disp, ink(0), W), tag(big * 0.28, ink(0)), spacer(big * 0.3),
      textItem(data.slogan || '', big * 0.38, body, ink(0), W, 'sl'), spacer(big * 0.25),
      ...contact(big * 0.26, ink(0)), spacer(big * 0.5), row(ink(1)),
    ], A);
  }
  if (layout === 'minimal') {
    const fr = { x: A.x + 2, y: A.y, w: W - 4, h: A.h };
    const inner = { x: fr.x + W * 0.08, y: fr.y + A.h * 0.08, w: fr.w - W * 0.16, h: fr.h - A.h * 0.16 };
    return (
      <>
        <rect x={fr.x} y={fr.y} width={fr.w} height={fr.h} rx={3} fill="none" stroke={ink(0)} strokeWidth={0.9} />
        {column([
          iconItem(c, big * 1.0, ink(0)), spacer(big * 0.45),
          ...brandItems(data.brand || '', big * 1.0, disp, ink(0), inner.w), spacer(big * 0.2),
          tag(big * 0.24, ink(0)), spacer(big * 0.5),
          textItem(data.slogan || '', big * 0.34, body, ink(0), inner.w, 'sl'), spacer(big * 0.4),
          ...contactItems([{ icon: icPhone, t: data.phone || '' }], big * 0.26, body, ink(0), inner.w),
        ], inner)}
      </>
    );
  }
  if (layout === 'enso') {
    const D = Math.min(W * 0.5, A.h * 0.32);
    const ring = shape(D, (cx, top, k) => {
      const d = D * k, R = d * 0.44, cy = top + d / 2, a0 = -1.2, a1 = a0 + Math.PI * 1.74, sw = d * 0.06;
      const Pt = (a: number) => `${(cx + R * Math.cos(a)).toFixed(2)} ${(cy + R * Math.sin(a)).toFixed(2)}`;
      const s = d * 0.46, sz = d * 0.13;
      return (
        <g>
          <path d={`M${Pt(a0)}A${R} ${R} 0 1 1 ${Pt(a1)}`} fill="none" stroke={ink(0)} strokeWidth={sw} strokeLinecap="round" />
          {c.logo ? null : CC_ICONS[c.drink](cx - s / 2, cy - s / 2, s, ink(0), c.bg)}
          <rect x={cx + R * 0.55} y={cy + R * 0.55} width={sz} height={sz} rx={sz * 0.12} fill={ink(1)} />
        </g>
      );
    });
    return column([
      c.logo ? iconItem(c, big * 1.4, ink(0)) : ring, spacer(big * 0.35),
      ...brandItems(data.brand || '', big * 1.1, disp, ink(0), W), tag(big * 0.26, ink(1)), spacer(big * 0.35),
      textItem(data.slogan || '', big * 0.46, disp, ink(0), W, 'sl'), spacer(big * 0.4),
      ...contact(big * 0.26, ink(0)),
    ], A);
  }
  if (layout === 'tile') {
    const n = Math.max(4, Math.min(8, Math.floor(W / (big * 0.75))));
    const t = W / n;
    const row = shape(t, (cx, top, k) => {
      const tt = t * k, x0 = cx - (tt * n) / 2;
      return <g>{Array.from({ length: n }, (_, i) => {
        const x = x0 + i * tt, mx = x + tt / 2, my = top + tt / 2, r = tt * 0.36, q = tt * 0.12;
        return <g key={i}>
          <path fillRule="evenodd" d={`M${x + 0.3} ${top + 0.3}h${tt - 0.6}v${tt - 0.6}h${-(tt - 0.6)}Z M${mx} ${my - r}L${mx + r} ${my}L${mx} ${my + r}L${mx - r} ${my}Z`} fill={ink(0)} />
          <circle cx={mx} cy={my} r={q} fill={ink(1)} />
        </g>;
      })}</g>;
    });
    return column([
      row, spacer(big * 0.55), iconItem(c, big * 1.1, ink(0)), spacer(big * 0.3),
      ...brandItems(data.brand || '', big * 1.0, disp, ink(0), W), tag(big * 0.26, ink(0)), spacer(big * 0.3),
      textItem(data.slogan || '', big * 0.36, bodyB, ink(0), W, 'sl'), spacer(big * 0.3),
      ...contact(big * 0.26, ink(0)), spacer(big * 0.55), row,
    ], A);
  }
  if (layout === 'retro') {
    const H = Math.min(W * 0.36, A.h * 0.2);
    const sun = shape(H, (cx, top, k) => {
      const h = H * k, base = top + h, sw = h * 0.13;
      return <g>{[0, 1, 2].map((i) => { const r = h * (0.92 - i * 0.27); return <path key={i} d={`M${cx - r} ${base}A${r} ${r} 0 0 1 ${cx + r} ${base}`} fill="none" stroke={ink(i % 2)} strokeWidth={sw} />; })}</g>;
    });
    const stripes = shape(big * 0.75, (cx, top, k) => {
      const sh = big * 0.16 * k, w2 = W * k;
      return <g>{[0, 1, 2].map((i) => <rect key={i} x={cx - w2 / 2} y={top + i * sh * 1.45} width={w2} height={sh} rx={sh / 2} fill={ink(i % 2)} />)}</g>;
    });
    return column([
      sun, spacer(big * 0.3), stripes, spacer(big * 0.35),
      ...brandItems(data.brand || '', big * 0.95, disp, ink(0), W), tag(big * 0.26, ink(1)), spacer(big * 0.3),
      textItem(data.slogan || '', big * 0.38, bodyB, ink(0), W, 'sl'), spacer(big * 0.35),
      iconItem(c, big * 1.0, ink(1)), spacer(big * 0.3),
      ...contact(big * 0.26, ink(0)),
    ], A);
  }
  // classic
  return column([
    iconItem(c, big * 1.6, ink(0)), spacer(big * 0.35),
    ...brandItems(data.brand || '', big, disp, ink(0), W), tag(big * 0.3), spacer(big * 0.35),
    divider(W * 0.22), spacer(big * 0.3),
    textItem(data.slogan || '', big * 0.4, body, ink(0), W, 'sl'), spacer(big * 0.45),
    ...contact(big * 0.28),
  ], A);
}

// ---------- SVG ----------
/**
 * face: 1 mặt túi trên nền vật liệu (xem trước, thumbnail).
 * ink: chỉ lớp mực, nền trong suốt (texture 3D).
 * print: file in 1 mặt đúng khổ — nền tham khảo (không in) + In + CutContour (bao/lỗ quai/miệng) + Fold/Seal + vị trí quai + ghi chú.
 */
export type CCMode = 'face' | 'ink' | 'print' | 'tex';
export const CC_MARGIN = 14;

export function CupCarrierSvg({ spec, data, logo = null, side = 'front', mode = 'face', blank = false, style }: {
  spec: CCSpec; data: CCData; logo?: CCLogo | null; side?: 'front' | 'back'; mode?: CCMode; blank?: boolean; style?: CSSProperties;
}) {
  const uid = useId().replace(/[:]/g, '') + side[0] + mode[0];
  const sz = ccSize(spec.size);
  const g = ccGeom(sz, spec.handle);
  const med = ccMedia(spec.media);
  const fnt = ccFont(spec.font);
  const inks = spec.inks.length ? spec.inks : ['black'];
  const ink = (i: number) => tpInk(inks[Math.min(i, inks.length - 1, 1)]).hex;
  const c: Ctx = {
    g, ink, bg: med.hex, uid, logo, drink: spec.drink, mediaDark: med.dark, data,
    disp: { fam: fnt.family, wt: fnt.weight }, body: { fam: BODY, wt: 600 }, bodyB: { fam: BODY, wt: 800 },
  };
  const back = side === 'back';
  const clip = `${uid}-area`;
  const art = (
    <g id="In">
      <clipPath id={clip}><rect x={g.area.x - 0.5} y={g.area.y - 0.5} width={g.area.w + 1} height={g.area.h + 1} /></clipPath>
      <g clipPath={`url(#${clip})`}>{face(c, spec.layout, back)}</g>
    </g>
  );
  const area = `${g.area.x} ${g.area.y} ${g.area.w} ${g.area.h}`;
  const holeCut = `${uid}-cut`;
  const outlineWithHole = g.hole ? `${g.outline} ${g.hole}` : g.outline;

  if (mode === 'ink') {
    return <svg viewBox={`0 0 ${g.W} ${g.H}`} xmlns="http://www.w3.org/2000/svg" style={style} data-area={area}>{art}</svg>;
  }
  if (mode === 'print') {
    const M = CC_MARGIN;
    const nInk = Math.min(inks.length, 2);
    const kindName = CC_KINDS.find((k) => k.id === sz.kind)!.name;
    const note = `${kindName} ${sz.name} · mặt ${back ? 'sau' : 'trước'} · nền ${med.name.toLowerCase()} (không in) · ${nInk} màu mực: ${inks.slice(0, nInk).map((i) => tpInk(i).name).join(', ')}`;
    return (
      <svg viewBox={`${-M} ${-M} ${g.W + M * 2} ${g.H + M * 2}`} width={`${g.W + M * 2}mm`} height={`${g.H + M * 2}mm`} xmlns="http://www.w3.org/2000/svg" style={style} data-area={area}>
        <g id="NenThamKhao" opacity={med.opacity < 0.6 ? 0.35 : 0.5}><path d={outlineWithHole} fill={med.hex} fillRule="evenodd" /></g>
        {art}
        <g id="CutContour" fill="none" stroke="#EC008C" strokeWidth={0.35}>
          <path d={g.outline} />
          {g.hole && <path d={g.hole} />}
        </g>
        {g.folds.length > 0 && (
          <g id="Fold" stroke="#00A651" strokeWidth={0.35} strokeDasharray="1.5 1.5" fill="none">
            {g.folds.map((y) => <line key={y} x1={0} y1={y} x2={g.W} y2={y} />)}
          </g>
        )}
        {g.seals.length > 0 && (
          <g id="Seal" stroke="#0091D5" strokeWidth={0.35} strokeDasharray="4 2" fill="none">
            {g.seals.map((x) => <line key={x} x1={x} y1={g.mouth ? 0 : 0} x2={x} y2={g.H} />)}
          </g>
        )}
        {g.handles.length > 0 && (
          <g id="Quai" fill="none" stroke="#F7941D" strokeWidth={0.35} strokeDasharray="3 1.5">
            {g.handles.map((h, i) => <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} />)}
          </g>
        )}
        <rect x={g.area.x} y={g.area.y} width={g.area.w} height={g.area.h} fill="none" stroke="#9AA3AD" strokeWidth={0.25} strokeDasharray="2 2" data-safe="1" />
        <text x={0} y={-M * 0.42} fontFamily={`'${BODY}'`} fontWeight={600} fontSize={4} fill="#111">{note}</text>
        <text x={0} y={g.H + M * 0.62} fontFamily={`'${BODY}'`} fontWeight={600} fontSize={3.2} fill="#111">Hồng = đường cắt · Xanh lá chấm = nếp gấp (đáy{sz.kind === 'kraft' ? ', viền miệng' : ''}) · Xanh dương = hàn/may · Cam = vị trí quai · Xám = vùng in an toàn</text>
      </svg>
    );
  }
  // face: nền + mực, cắt theo hình túi (lỗ quai / miệng khoét trong suốt)
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} xmlns="http://www.w3.org/2000/svg" style={style} preserveAspectRatio="xMidYMid meet" data-area={area}>
      <clipPath id={holeCut}><path d={outlineWithHole} fillRule="evenodd" clipRule="evenodd" /></clipPath>
      <g clipPath={`url(#${holeCut})`}>
        <rect data-media="1" x={0} y={0} width={g.W} height={g.H} fill={med.hex} opacity={mode === 'tex' ? med.opacity : 1} />
        {g.folds.map((y) => <rect key={y} x={0} y={y - 0.6} width={g.W} height={1.2} fill={med.dark ? '#fff' : '#000'} opacity={0.08} />)}
        {g.handles.map((h, i) => <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} fill={med.dark ? '#fff' : '#000'} opacity={0.05} />)}
        {!blank && art}
      </g>
      {g.hole && <path d={g.hole} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={1.2} />}
    </svg>
  );
}

/** số màu mực thật sự dùng trong lớp In (bỏ mask/clip/defs; màu nền dùng khoét chi tiết không tính) — QC */
export function ccInkColors(svg: SVGSVGElement, bg: string): string[] {
  const set = new Set<string>();
  svg.querySelectorAll('#In *').forEach((el) => {
    if (el.closest('mask,clipPath,defs')) return;
    for (const a of ['fill', 'stroke']) {
      const v = el.getAttribute(a);
      if (v && v !== 'none' && !v.startsWith('url(') && v.toUpperCase() !== bg.toUpperCase()) set.add(v.toUpperCase());
    }
  });
  return [...set];
}
