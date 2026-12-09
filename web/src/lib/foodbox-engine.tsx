'use client';
// Hộp đồ ăn F&B (pizza · hộp cơm · burger · khay thuyền): 1 engine = LOẠI HỘP × MẪU (bảng màu + font + hình món ăn).
// Mỗi mặt in là 1 "Art" đơn vị mm → dùng CHUNG cho dàn khuôn bế (SVG/PDF gửi xưởng) và texture 3D (vẽ thẳng lên canvas).
// Khuôn bế dựng từ các tấm (đa giác) — đường CẮT = biên hợp các tấm (cạnh chỉ thuộc 1 tấm), đường GẤP = cạnh chung.
// Render code 100%, không gọi AI.

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

// ======================= LOẠI · KHỔ =======================
export type FbKind = 'pizza' | 'meal' | 'burger' | 'tray';
export const FB_KINDS: { id: FbKind; name: string }[] = [
  { id: 'pizza', name: 'Hộp pizza' },
  { id: 'meal', name: 'Hộp cơm · mang đi' },
  { id: 'burger', name: 'Hộp burger' },
  { id: 'tray', name: 'Khay thuyền · hộp chiên' },
];
export interface FbSize { id: string; kind: FbKind; name: string; w: number; d: number; h: number }
export const FB_SIZES: FbSize[] = [
  { id: 'pz-20', kind: 'pizza', name: 'Pizza 20cm (8")', w: 200, d: 200, h: 40 },
  { id: 'pz-25', kind: 'pizza', name: 'Pizza 25cm (10")', w: 250, d: 250, h: 40 },
  { id: 'pz-30', kind: 'pizza', name: 'Pizza 30cm (12")', w: 300, d: 300, h: 42 },
  { id: 'ml-s', kind: 'meal', name: 'Hộp 160×110×50', w: 160, d: 110, h: 50 },
  { id: 'ml-m', kind: 'meal', name: 'Hộp 180×125×55', w: 180, d: 125, h: 55 },
  { id: 'ml-l', kind: 'meal', name: 'Hộp 210×150×55', w: 210, d: 150, h: 55 },
  { id: 'bg-s', kind: 'burger', name: 'Burger 100×100×80', w: 100, d: 100, h: 80 },
  { id: 'bg-l', kind: 'burger', name: 'Burger 120×120×90', w: 120, d: 120, h: 90 },
  { id: 'tr-s', kind: 'tray', name: 'Khay 120×70×35', w: 120, d: 70, h: 35 },
  { id: 'tr-m', kind: 'tray', name: 'Khay 150×85×40', w: 150, d: 85, h: 40 },
  { id: 'tr-l', kind: 'tray', name: 'Khay 190×110×45', w: 190, d: 110, h: 45 },
];
export const fbSize = (id: string) => FB_SIZES.find((s) => s.id === id) || FB_SIZES[0];
export const fbSizesFor = (k: FbKind) => FB_SIZES.filter((s) => s.kind === k);
export const FB_BLEED = 3;

// ======================= FONT =======================
export interface FbFont { id: string; name: string; family: string; weight: number }
export const FB_FONTS: FbFont[] = [
  { id: 'lobster', name: 'Lobster', family: 'Lobster', weight: 400 },
  { id: 'baloo', name: 'Baloo', family: 'Baloo 2', weight: 800 },
  { id: 'oswald', name: 'Oswald', family: 'Oswald', weight: 700 },
  { id: 'playfair', name: 'Playfair', family: 'Playfair Display', weight: 800 },
  { id: 'bvp', name: 'Be Vietnam', family: 'Be Vietnam Pro', weight: 800 },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weight: 800 },
  { id: 'brush', name: 'Bút lông', family: 'Mansalva', weight: 400 },
  { id: 'bungee', name: 'Bungee', family: 'Bungee', weight: 400 },
];
export const fbFont = (id: string) => FB_FONTS.find((f) => f.id === id) || FB_FONTS[0];
const BODY = 'Be Vietnam Pro';
const SCRIPT = 'Dancing Script';
export const FB_FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Be+Vietnam+Pro:wght@600;800&family=Lobster&family=Oswald:wght@700&family=Playfair+Display:wght@800&family=Montserrat:wght@800&family=Dancing+Script:wght@700&family=Mansalva&family=Bungee&display=swap');`;

export function useFbFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-fb-fonts') as HTMLLinkElement | null;
    const sheet = new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) { link = document.createElement('link'); link.id = 'mivy-fb-fonts'; link.rel = 'stylesheet'; link.href = FB_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link); }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    const probe = [...FB_FONTS.map((f) => `${f.weight} 40px "${f.family}"`), `600 32px "${BODY}"`, `800 32px "${BODY}"`, `700 32px "${SCRIPT}"`];
    sheet.then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ăâêôơưđ ầốềộ Aa 0123')))).catch(() => null).then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

// ======================= MÀU · MẪU =======================
export interface FbPalette { id: string; name: string; bg: string; ink: string; accent: string; accent2: string; onAccent: string; kraft?: boolean }
export const KRAFT = '#C49A6C';
export const FB_PALETTES: FbPalette[] = [
  { id: 'tomato', name: 'Đỏ cà chua', bg: '#FFF8EC', ink: '#2B1A12', accent: '#D7262F', accent2: '#2E7D32', onAccent: '#FFFFFF' },
  { id: 'noir', name: 'Đen vàng', bg: '#18181B', ink: '#F6EEDB', accent: '#E3A72F', accent2: '#E3A72F', onAccent: '#18181B' },
  { id: 'kraft', name: 'Kraft nâu', bg: KRAFT, ink: '#3A2414', accent: '#3A2414', accent2: '#A3281F', onAccent: '#EBD7B8', kraft: true },
  { id: 'kraft-red', name: 'Kraft đỏ', bg: KRAFT, ink: '#2E1C10', accent: '#B3261E', accent2: '#2E1C10', onAccent: '#F6E7CF', kraft: true },
  { id: 'fresh', name: 'Xanh tươi', bg: '#FFFFFF', ink: '#173A26', accent: '#2F9E44', accent2: '#F08C00', onAccent: '#FFFFFF' },
  { id: 'sunny', name: 'Vàng nắng', bg: '#FFC93C', ink: '#3A1C0B', accent: '#D62828', accent2: '#3A1C0B', onAccent: '#FFF6E0' },
  { id: 'crimson', name: 'Đỏ trắng', bg: '#FFFFFF', ink: '#7F1414', accent: '#C8102E', accent2: '#1F1F1F', onAccent: '#FFFFFF' },
  { id: 'pastel', name: 'Hồng pastel', bg: '#FFE3EC', ink: '#5A2445', accent: '#C2559C', accent2: '#FF8FAB', onAccent: '#FFFFFF' },
  { id: 'olive', name: 'Ô liu', bg: '#F3F0E4', ink: '#28351A', accent: '#5E7F23', accent2: '#C0583A', onAccent: '#FFFFFF' },
  { id: 'navy', name: 'Navy kem', bg: '#FFF6E5', ink: '#13294B', accent: '#13294B', accent2: '#C8102E', onAccent: '#FFF6E5' },
  { id: 'retro', name: 'Retro cam', bg: '#F4E3C1', ink: '#3B1F0E', accent: '#E0662B', accent2: '#2E6E6A', onAccent: '#FFF6EA' },
  { id: 'matcha', name: 'Xanh matcha', bg: '#EAF1DE', ink: '#24361C', accent: '#5B7F2A', accent2: '#A8733E', onAccent: '#FFFFFF' },
  { id: 'ocean', name: 'Xanh biển', bg: '#EEF6FA', ink: '#0F2F45', accent: '#1A6FA3', accent2: '#F2A33A', onAccent: '#FFFFFF' },
  { id: 'black-red', name: 'Đen đỏ', bg: '#141414', ink: '#FFFFFF', accent: '#E02424', accent2: '#FFD23F', onAccent: '#FFFFFF' },
  { id: 'cream-brown', name: 'Kem nâu', bg: '#FBF3E4', ink: '#4A2C17', accent: '#8C4A21', accent2: '#D9A441', onAccent: '#FFF8EC' },
  { id: 'inkpaper', name: 'Giấy dó mực', bg: '#F3EBDA', ink: '#1E1A17', accent: '#A8262B', accent2: '#1E1A17', onAccent: '#F3EBDA' },
  { id: 'tileblue', name: 'Gạch bông xanh', bg: '#F4EEE0', ink: '#1F4E79', accent: '#1F4E79', accent2: '#D9A441', onAccent: '#F4EEE0' },
  { id: 'retro70', name: 'Retro 70s', bg: '#F3E6CF', ink: '#3A2418', accent: '#E8603C', accent2: '#F2B33D', onAccent: '#FFFFFF' },
  { id: 'candy', name: 'Kẹo ngọt', bg: '#FDE7EE', ink: '#5B2340', accent: '#E2557A', accent2: '#F29E1F', onAccent: '#FFFFFF' },
  { id: 'coral', name: 'San hô', bg: '#F27A5E', ink: '#FFF6EF', accent: '#2B2A4A', accent2: '#FFD23F', onAccent: '#FFFFFF' },
  { id: 'choco', name: 'Socola', bg: '#4A2C21', ink: '#F6E7D2', accent: '#E3A857', accent2: '#E3A857', onAccent: '#2A1810' },
  { id: 'lavender', name: 'Tím oải hương', bg: '#EAE3F6', ink: '#33264F', accent: '#7B5BC4', accent2: '#E2557A', onAccent: '#FFFFFF' },
  { id: 'mustard', name: 'Vàng mù tạt', bg: '#E9B949', ink: '#2B2116', accent: '#1F3A68', accent2: '#B5121B', onAccent: '#FFFFFF' },
];
/** phong cách = hoạ tiết riêng (viền + huy hiệu) + font + màu */
export const FB_STYLES: { id: string; name: string }[] = [
  { id: 'enso', name: 'Thư pháp' }, { id: 'tile', name: 'Gạch bông' }, { id: 'retro', name: 'Retro 70s' }, { id: 'cute', name: 'Dễ thương' },
];
export const fbPalette = (id: string) => FB_PALETTES.find((p) => p.id === id) || FB_PALETTES[0];

export type Motif = 'pizza' | 'bowl' | 'burger' | 'chicken' | 'banhmi' | 'salad' | 'boba' | 'cutlery';
export type Pattern = 'check' | 'stripes' | 'dots' | 'line' | 'none' | 'enso' | 'tile' | 'retro' | 'cute';
export type FbData = Record<string, string>;
export interface FbLook { id: string; name: string; kinds: FbKind[]; palette: string; font: string; motif: Motif; pattern: Pattern; data: FbData }

const D = (brand: string, tagline: string, note: string, website: string, hotline = '0909 123 456'): FbData => ({ brand, tagline, note, hotline, website });
export const FB_LOOKS: FbLook[] = [
  { id: 'pizza-y', name: 'Pizza Ý cổ điển', kinds: ['pizza', 'tray'], palette: 'tomato', font: 'lobster', motif: 'pizza', pattern: 'check', data: D('Pizza Gia Khánh', 'Đế mỏng · nướng lò củi', 'Ngon nóng hổi — giao tận nơi', 'pizzagiakhanh.vn') },
  { id: 'pizza-noir', name: 'Pizza đen vàng', kinds: ['pizza', 'burger', 'meal'], palette: 'noir', font: 'oswald', motif: 'pizza', pattern: 'line', data: D('BẢO PIZZA', 'Napoli style · Since 2019', 'Nóng giòn trong 30 phút', 'baopizza.vn') },
  { id: 'pizza-kraft', name: 'Pizza lò gạch kraft', kinds: ['pizza'], palette: 'kraft-red', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Gạch', 'Thủ công · nướng lò gạch', 'Ngon nhất khi còn nóng', 'pizzalogach.vn') },
  { id: 'com-tam', name: 'Cơm tấm Sài Gòn', kinds: ['meal', 'tray'], palette: 'kraft', font: 'baloo', motif: 'bowl', pattern: 'none', data: D('Cơm Tấm Thu Hà', 'Sườn nướng than hoa', 'Ngon nóng hổi — giao tận nơi', 'fb.com/comtamthuha') },
  { id: 'com-vp', name: 'Cơm văn phòng', kinds: ['meal', 'pizza'], palette: 'fresh', font: 'bvp', motif: 'cutlery', pattern: 'dots', data: D('CƠM NHÀ AN KHANG', 'Cơm văn phòng · đủ chất mỗi ngày', 'Đặt trước 10h — giao trưa', 'comnhaankhang.vn') },
  { id: 'burger', name: 'Burger bò nướng', kinds: ['burger', 'tray', 'meal'], palette: 'sunny', font: 'oswald', motif: 'burger', pattern: 'check', data: D('QUỐC BẢO BURGER', 'Bò nướng lửa hồng', 'Cắn là mê — giao nóng tận nơi', 'quocbaoburger.vn') },
  { id: 'ga-ran', name: 'Gà rán giòn', kinds: ['tray', 'burger', 'meal'], palette: 'crimson', font: 'baloo', motif: 'chicken', pattern: 'stripes', data: D('GÀ GIÒN AN KHANG', 'Giòn rụm từng miếng', 'Gà nóng giòn — giao tận nơi', 'gagionankhang.vn') },
  { id: 'banh-mi', name: 'Bánh mì Sài Gòn', kinds: ['tray', 'burger', 'meal'], palette: 'navy', font: 'lobster', motif: 'banhmi', pattern: 'line', data: D('Bánh Mì Bảo Ngọc', 'Giòn rụm · pate nhà làm', 'Nóng giòn mỗi sáng', 'banhmibaongoc.vn') },
  { id: 'healthy', name: 'Healthy · salad', kinds: ['meal', 'pizza', 'tray'], palette: 'olive', font: 'playfair', motif: 'salad', pattern: 'none', data: D('Green Bowl', 'Salad & cơm gạo lứt', 'Ăn lành — sống khoẻ', 'greenbowl.vn') },
  { id: 'an-vat', name: 'Trà sữa · ăn vặt', kinds: ['tray', 'meal', 'burger'], palette: 'pastel', font: 'baloo', motif: 'boba', pattern: 'dots', data: D('Tiệm Ăn Vặt Thu Hà', 'Trà sữa · bánh tráng · xiên que', 'Ăn là ghiền — ship tận nơi', 'fb.com/anvatthuha') },
  { id: 'kraft-min', name: 'Kraft tối giản', kinds: ['meal', 'pizza', 'burger', 'tray'], palette: 'kraft', font: 'montserrat', motif: 'cutlery', pattern: 'none', data: D('BẾP NHÀ GIA KHÁNH', 'Món ngon mỗi ngày', 'Cảm ơn bạn đã ủng hộ quán', 'bepnhagiakhanh.vn') },
  { id: 'pizza-retro', name: 'Pizza retro chấm bi', kinds: ['pizza', 'tray'], palette: 'retro', font: 'baloo', motif: 'pizza', pattern: 'dots', data: D('Pizza Phố Cổ', 'Đế dày · phô mai kéo sợi', 'Ngon nóng hổi — giao tận nơi', 'pizzaphoco.vn') },
  { id: 'pizza-fresh', name: 'Pizza rau củ tươi', kinds: ['pizza', 'meal'], palette: 'fresh', font: 'montserrat', motif: 'pizza', pattern: 'stripes', data: D('VEGGIE PIZZA', 'Rau củ tươi · đế nguyên cám', 'Ăn ngon mà vẫn nhẹ bụng', 'veggiepizza.vn') },
  { id: 'pho', name: 'Phở gia truyền', kinds: ['meal', 'tray'], palette: 'cream-brown', font: 'playfair', motif: 'bowl', pattern: 'line', data: D('Phở Gia Truyền Bảo An', 'Nước dùng ninh 12 giờ', 'Nóng hổi từng tô — giao tận nơi', 'phobaoan.vn') },
  { id: 'com-ga', name: 'Cơm gà Hội An', kinds: ['meal', 'tray'], palette: 'kraft-red', font: 'baloo', motif: 'chicken', pattern: 'none', data: D('Cơm Gà Thu Hà', 'Gà ta xé phay · cơm nghệ', 'Đậm vị phố Hội', 'fb.com/comgathuha') },
  { id: 'smash-burger', name: 'Smash burger đen đỏ', kinds: ['burger', 'tray'], palette: 'black-red', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'burger-retro', name: 'Burger retro caro', kinds: ['burger', 'meal'], palette: 'retro', font: 'lobster', motif: 'burger', pattern: 'check', data: D('Burger Nhà Gia Khánh', 'Bò Úc nướng than', 'Cắn là mê — giao nóng tận nơi', 'burgergiakhanh.vn') },
  { id: 'ga-ran-vang', name: 'Gà rán vàng nắng', kinds: ['tray', 'burger'], palette: 'sunny', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'banh-mi-kraft', name: 'Bánh mì kraft', kinds: ['tray', 'burger'], palette: 'kraft', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Cô Ba', 'Thịt nướng · pate gan', 'Giòn rụm mỗi sáng', 'fb.com/banhmicoba') },
  { id: 'eat-clean', name: 'Eat clean xanh matcha', kinds: ['meal', 'tray'], palette: 'matcha', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'poke', name: 'Poke bowl biển xanh', kinds: ['meal', 'pizza'], palette: 'ocean', font: 'bvp', motif: 'bowl', pattern: 'stripes', data: D('Poke Biển Xanh', 'Cá hồi · cơm trộn Hawaii', 'Tươi mát mỗi ngày', 'pokebienxanh.vn') },
  { id: 'matcha-house', name: 'Matcha · trà sữa', kinds: ['tray', 'meal'], palette: 'matcha', font: 'baloo', motif: 'boba', pattern: 'check', data: D('Matcha House', 'Trà xanh Uji · bánh ngọt', 'Thơm ngon từng ngụm', 'matchahouse.vn') },
  { id: 'an-vat-truong', name: 'Ăn vặt cổng trường', kinds: ['tray', 'burger'], palette: 'sunny', font: 'lobster', motif: 'boba', pattern: 'stripes', data: D('Ăn Vặt Cổng Trường', 'Bánh tráng · xiên que · trà tắc', 'Ăn là ghiền — ship tận nơi', 'fb.com/anvatcongtruong') },
  { id: 'bep-navy', name: 'Bếp nhà navy', kinds: ['meal', 'pizza'], palette: 'navy', font: 'playfair', motif: 'cutlery', pattern: 'line', data: D('Bếp Ông Bảo', 'Cơm nhà · canh nóng mỗi ngày', 'Đặt trước 10h — giao trưa', 'bepongbao.vn') },
  { id: 'golden-spoon', name: 'Nhà hàng đen vàng', kinds: ['meal', 'tray', 'burger'], palette: 'noir', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'xoi-24h', name: 'Xôi · bánh mì 24h', kinds: ['tray', 'meal'], palette: 'crimson', font: 'oswald', motif: 'banhmi', pattern: 'check', data: D('XÔI BÁNH MÌ 24H', 'Mở cửa cả ngày lẫn đêm', 'Nóng giòn mọi lúc', 'xoibanhmi24h.vn') },
];
FB_LOOKS.push(
  { id: 'st-enso-pho', name: 'Thư pháp · phở', kinds: ['meal', 'tray', 'pizza'], palette: 'inkpaper', font: 'brush', motif: 'bowl', pattern: 'enso', data: D('Phở Gia Truyền Thu Hà', 'Nước dùng ninh xương 12 giờ', 'Một tô phở — một tấm lòng', 'phothuha.vn') },
  { id: 'st-enso-kraft', name: 'Thư pháp · kraft', kinds: ['burger', 'tray', 'meal'], palette: 'kraft-red', font: 'brush', motif: 'cutlery', pattern: 'enso', data: D('Cơm Niêu Gia Khánh', 'Cơm niêu đất · cá kho tộ', 'Vị nhà xưa', 'comnieugiakhanh.vn') },
  { id: 'st-tile-banhmi', name: 'Gạch bông · bánh mì', kinds: ['tray', 'burger', 'meal'], palette: 'tileblue', font: 'playfair', motif: 'banhmi', pattern: 'tile', data: D('Bánh Mì Sài Gòn Xưa', 'Pate nhà làm · bơ trứng', 'Vị xưa giữa lòng phố', 'banhmisaigonxua.vn') },
  { id: 'st-tile-com', name: 'Gạch bông · cơm nhà', kinds: ['meal', 'pizza'], palette: 'tileblue', font: 'bvp', motif: 'bowl', pattern: 'tile', data: D('QUÁN XƯA AN KHANG', 'Cơm nhà · canh chua · cá kho', 'Như bữa cơm của má', 'quanxuaankhang.vn') },
  { id: 'st-retro-burger', name: 'Retro · burger', kinds: ['burger', 'tray', 'meal'], palette: 'retro70', font: 'bungee', motif: 'burger', pattern: 'retro', data: D('BURGER QUỐC BẢO', 'Since 1985 · nướng lửa', 'Ngon kiểu cũ — vui kiểu mới', 'burgerquocbao.vn') },
  { id: 'st-retro-pizza', name: 'Retro · pizza', kinds: ['pizza', 'tray'], palette: 'retro70', font: 'bungee', motif: 'pizza', pattern: 'retro', data: D('PIZZA 70S', 'Đế dày · phô mai kéo sợi', 'Groovy & nóng hổi', 'pizza70s.vn') },
  { id: 'st-cute-boba', name: 'Dễ thương · ăn vặt', kinds: ['tray', 'meal', 'burger'], palette: 'candy', font: 'baloo', motif: 'boba', pattern: 'cute', data: D('Tiệm Ăn Vặt Bảo Ngọc', 'Bánh tráng · trà sữa · xiên que', 'Ngọt ngào mỗi ngày', 'fb.com/anvatbaongoc') },
  { id: 'st-cute-pizza', name: 'Dễ thương · pizza', kinds: ['pizza', 'meal'], palette: 'candy', font: 'baloo', motif: 'pizza', pattern: 'cute', data: D('Pizza Bé Xinh', 'Pizza mini · nhiều vị', 'Một miếng là thương', 'pizzabexinh.vn') },
  { id: 'st-enso-chay', name: 'Thư pháp · cơm chay', kinds: ['meal', 'tray'], palette: 'inkpaper', font: 'brush', motif: 'bowl', pattern: 'enso', data: D('Cơm Chay An Nhiên', 'Thanh tịnh · tốt lành', 'Ăn chay — an lòng', 'comchayannhien.vn') },
  { id: 'st-retro-meal', name: 'Retro · cơm hộp', kinds: ['meal', 'tray', 'burger'], palette: 'retro70', font: 'bungee', motif: 'cutlery', pattern: 'retro', data: D('CƠM HỘP 1975', 'Cơm văn phòng · giao nhanh', 'Ngon như ngày xưa', 'comhop1975.vn') },
  { id: 'st-tile-pizza', name: 'Gạch bông · pizza', kinds: ['pizza', 'tray'], palette: 'tileblue', font: 'playfair', motif: 'pizza', pattern: 'tile', data: D('PIZZA SÀI GÒN', 'Đế mỏng · lò củi', 'Vị Ý giữa phố Sài Gòn', 'pizzasaigon.vn') },
  { id: 'st-enso-burger', name: 'Thư pháp · burger', kinds: ['burger', 'tray'], palette: 'inkpaper', font: 'brush', motif: 'burger', pattern: 'enso', data: D('Burger Gia Khánh', 'Bò nướng than · sốt nhà làm', 'Đậm vị — trọn tâm', 'burgergiakhanh.vn') },
  { id: 'st-cute-meal', name: 'Dễ thương · cơm trưa', kinds: ['meal', 'tray', 'burger'], palette: 'candy', font: 'baloo', motif: 'bowl', pattern: 'cute', data: D('Cơm Trưa Bảo Ngọc', 'Cơm nhà · đủ món mỗi ngày', 'Ăn no — học giỏi', 'comtruabaongoc.vn') },
  { id: 'st-retro-banhmi', name: 'Retro · bánh mì', kinds: ['tray', 'burger', 'meal'], palette: 'retro70', font: 'bungee', motif: 'banhmi', pattern: 'retro', data: D('BÁNH MÌ 1975', 'Pate gan · chả lụa', 'Giòn rụm như ngày xưa', 'banhmi1975.vn') },
  { id: 'st-enso-com', name: 'Thư pháp · cơm niêu kraft', kinds: ['meal', 'tray'], palette: 'kraft-red', font: 'brush', motif: 'bowl', pattern: 'enso', data: D('Cơm Niêu Thu Hà', 'Cơm cháy · cá kho tộ', 'Hương vị bếp củi', 'comnieuthuha.vn') },
  { id: 'st-tile-burger', name: 'Gạch bông · burger', kinds: ['burger', 'tray', 'meal'], palette: 'tileblue', font: 'oswald', motif: 'burger', pattern: 'tile', data: D('BURGER SÀI GÒN', 'Bò Úc · bánh mì nướng bơ', 'Ngon kiểu phố', 'burgersaigon.vn') },
  { id: 'st-retro-cutlery', name: 'Retro · cơm văn phòng', kinds: ['meal', 'tray'], palette: 'retro70', font: 'bungee', motif: 'cutlery', pattern: 'retro', data: D('CƠM 9 GIỜ', 'Giao nhanh 30 phút', 'No bụng — vui việc', 'com9gio.vn') },
  { id: 'st-cute-burger', name: 'Dễ thương · burger', kinds: ['burger', 'tray'], palette: 'candy', font: 'baloo', motif: 'burger', pattern: 'cute', data: D('Burger Bé Mèo', 'Burger mini · khoai chiên', 'Măm măm cả nhà', 'burgerbemeo.vn') },
);
FB_LOOKS.push(
  { id: 'pizza-coral', name: 'Pizza san hô', kinds: ['pizza','tray'], palette: 'coral', font: 'bungee', motif: 'pizza', pattern: 'dots', data: D('PIZZA BIỂN XANH', 'Hải sản tươi · đế giòn', 'Nóng hổi trong 30 phút', 'pizzabienxanh.vn') },
  { id: 'bun-thit-nuong', name: 'Bún thịt nướng', kinds: ['meal','tray'], palette: 'cream-brown', font: 'baloo', motif: 'bowl', pattern: 'stripes', data: D('Bún Thịt Nướng Thu Hà', 'Thịt nướng than hoa', 'Đậm đà vị Sài Gòn', 'fb.com/bunthuha') },
  { id: 'lau-hop', name: 'Lẩu mang về đen đỏ', kinds: ['meal'], palette: 'black-red', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'sushi-box', name: 'Sushi hộp', kinds: ['tray','meal'], palette: 'inkpaper', font: 'brush', motif: 'cutlery', pattern: 'enso', data: D('Sushi Gia Khánh', 'Cá hồi tươi · cơm dấm', 'Tươi trong ngày', 'sushigiakhanh.vn') },
  { id: 'dimsum', name: 'Dimsum đỏ vàng', kinds: ['tray','meal'], palette: 'crimson', font: 'playfair', motif: 'bowl', pattern: 'tile', data: D('DIMSUM PHỐ LỚN', 'Há cảo · xíu mại · bánh bao', 'Hấp nóng mỗi giờ', 'dimsumpholon.vn') },
  { id: 'banh-ngot-tim', name: 'Bánh ngọt tím', kinds: ['tray','burger'], palette: 'lavender', font: 'baloo', motif: 'cutlery', pattern: 'dots', data: D('Tiệm Bánh Mây Tím', 'Bánh nướng mỗi sáng', 'Ngọt ngào trao tay', 'banhmaytim.vn') },
  { id: 'ga-ran-socola', name: 'Gà rán socola', kinds: ['tray','burger','meal'], palette: 'choco', font: 'oswald', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG MẬT ONG', 'Da giòn · thịt mọng', 'Thơm lừng từng miếng', 'ganuongmatong.vn') },
  { id: 'burger-vang', name: 'Burger vàng navy', kinds: ['burger','tray'], palette: 'mustard', font: 'bungee', motif: 'burger', pattern: 'retro', data: D('BURGER PHỐ', 'Bò Úc · bánh mì bơ', 'Cắn là mê', 'burgerpho.vn') },
  { id: 'com-ga-xoi-mo', name: 'Cơm gà xối mỡ', kinds: ['meal','tray'], palette: 'sunny', font: 'baloo', motif: 'chicken', pattern: 'dots', data: D('CƠM GÀ XỐI MỠ 79', 'Gà giòn · cơm chiên', 'Ngon nóng giòn', 'comga79.vn') },
  { id: 'banh-mi-coral', name: 'Bánh mì san hô', kinds: ['tray','burger'], palette: 'coral', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'salad-tim', name: 'Salad tím', kinds: ['meal','pizza'], palette: 'lavender', font: 'montserrat', motif: 'salad', pattern: 'line', data: D('PURPLE BOWL', 'Salad · granola · sữa chua', 'Ăn lành mỗi ngày', 'purplebowl.vn') },
  { id: 'pizza-socola', name: 'Pizza nướng củi socola', kinds: ['pizza'], palette: 'choco', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'tra-sua-vang', name: 'Trà sữa vàng', kinds: ['tray','meal'], palette: 'mustard', font: 'baloo', motif: 'boba', pattern: 'cute', data: D('Trà Sữa Nắng', 'Trân châu nấu mỗi giờ', 'Một ngụm là nắng', 'trasuanang.vn') },
  { id: 'com-chay-sen', name: 'Cơm chay sen', kinds: ['meal','tray'], palette: 'olive', font: 'playfair', motif: 'salad', pattern: 'enso', data: D('Cơm Chay Sen Hồng', 'Rau củ hữu cơ', 'An lành mỗi bữa', 'comchaysenhong.vn') },
  { id: 'hai-san-bien', name: 'Hải sản biển xanh', kinds: ['meal','tray'], palette: 'ocean', font: 'oswald', motif: 'bowl', pattern: 'check', data: D('HẢI SẢN BIỂN ĐÔNG', 'Tôm cua ghẹ mỗi ngày', 'Tươi từ biển tới bàn', 'haisanbiendong.vn') },
  { id: 'banh-cuon', name: 'Bánh cuốn gạch bông', kinds: ['tray','meal'], palette: 'tileblue', font: 'playfair', motif: 'cutlery', pattern: 'tile', data: D('Bánh Cuốn Thanh Trì', 'Tráng tay mỏng tang', 'Vị Hà Nội xưa', 'banhcuonthanhtri.vn') },
);
FB_LOOKS.push(
  { id: 'm76-hu-tieu', name: 'Hủ tiếu Nam Vang', kinds: ['meal','tray'], palette: 'cream-brown', font: 'playfair', motif: 'bowl', pattern: 'line', data: D('Hủ Tiếu Nam Vang Bảo An', 'Nước lèo ngọt thanh', 'Nóng hổi mỗi sáng', 'fb.com/hutieubaoan') },
  { id: 'm76-bun-bo', name: 'Bún bò Huế', kinds: ['meal','tray'], palette: 'crimson', font: 'oswald', motif: 'bowl', pattern: 'stripes', data: D('BÚN BÒ HUẾ THU HÀ', 'Cay nồng chuẩn vị Huế', 'Ăn là nhớ', 'fb.com/bunbothuha') },
  { id: 'm76-com-chay', name: 'Cơm chay an lành', kinds: ['meal','tray'], palette: 'olive', font: 'playfair', motif: 'salad', pattern: 'none', data: D('Cơm Chay An Nhiên', 'Thuần chay · thanh đạm', 'Ăn lành mỗi ngày', 'comchayannhien.vn') },
  { id: 'm76-ga-nuong', name: 'Gà nướng mật ong', kinds: ['tray','meal','burger'], palette: 'mustard', font: 'bungee', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG GIA KHÁNH', 'Nướng mật ong · da giòn', 'Thơm lừng cả xóm', 'ganuonggiakhanh.vn') },
  { id: 'm76-banh-mi-heo-quay', name: 'Bánh mì heo quay', kinds: ['tray','burger'], palette: 'choco', font: 'lobster', motif: 'banhmi', pattern: 'dots', data: D('Bánh Mì Heo Quay Bảo Ngọc', 'Da giòn · nước sốt nhà làm', 'Giòn rụm mỗi ngày', 'fb.com/banhmibaongoc') },
  { id: 'm76-xoi', name: 'Xôi mặn sáng sớm', kinds: ['tray','meal'], palette: 'sunny', font: 'baloo', motif: 'banhmi', pattern: 'stripes', data: D('XÔI MẶN CÔ BA', 'Xôi gà · xôi pate · xôi thập cẩm', 'Mở từ 5h sáng', '0909 246 135') },
  { id: 'm76-com-ga-xoi-mo', name: 'Cơm gà xối mỡ', kinds: ['meal','tray'], palette: 'tomato', font: 'oswald', motif: 'chicken', pattern: 'line', data: D('CƠM GÀ XỐI MỠ Q.10', 'Gà giòn · cơm chiên', 'Nóng giòn tận nơi', 'fb.com/comgaq10') },
  { id: 'm76-mi-y', name: 'Mì Ý sốt bò bằm', kinds: ['meal','pizza'], palette: 'coral', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('Mì Ý Nhà Gia Khánh', 'Sốt bò bằm nấu 6 giờ', 'Đậm đà kiểu Ý', 'miygiakhanh.vn') },
  { id: 'm76-ga-ran-tim', name: 'Gà rán phô mai', kinds: ['tray','burger'], palette: 'lavender', font: 'baloo', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN PHÔ MAI', 'Phô mai kéo sợi', 'Giòn tan béo ngậy', 'garanphomai.vn') },
  { id: 'm76-trasua-coral', name: 'Trà sữa · ăn vặt san hô', kinds: ['tray','meal'], palette: 'coral', font: 'baloo', motif: 'boba', pattern: 'cute', data: D('Trà Sữa Mochi', 'Trà sữa · bánh tráng trộn', 'Vui miệng mỗi ngày', 'trasuamochi.vn') },
  { id: 'm76-com-nieu', name: 'Cơm niêu đất', kinds: ['meal','tray'], palette: 'kraft-red', font: 'brush', motif: 'bowl', pattern: 'enso', data: D('Cơm Niêu Bảo An', 'Cơm cháy niêu đất · cá kho tộ', 'Vị quê nhà', 'comnieubaoan.vn') },
  { id: 'm76-banh-cuon', name: 'Bánh cuốn nóng', kinds: ['meal','tray'], palette: 'tileblue', font: 'playfair', motif: 'bowl', pattern: 'tile', data: D('Bánh Cuốn Thu Hà', 'Tráng tay · nhân mộc nhĩ', 'Mỏng mềm nóng hổi', 'fb.com/banhcuonthuha') },
  { id: 'm76-pizza-mustard', name: 'Pizza vàng mù tạt', kinds: ['pizza','tray'], palette: 'mustard', font: 'oswald', motif: 'pizza', pattern: 'stripes', data: D('PIZZA QUỐC BẢO', 'Đế mỏng · phô mai Ý', 'Nóng hổi 30 phút', 'pizzaquocbao.vn') },
  { id: 'm76-burger-choco', name: 'Burger nâu socola', kinds: ['burger','tray'], palette: 'choco', font: 'bungee', motif: 'burger', pattern: 'retro', data: D('BURGER NHÀ LÀM', 'Bò xay tay · bánh nướng tại chỗ', 'Cắn là mê', 'burgernhalam.vn') },
  { id: 'm76-salad-ocean', name: 'Salad hải sản', kinds: ['meal','pizza'], palette: 'ocean', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('SALAD BIỂN XANH', 'Tôm · mực · rau tươi', 'Tươi mát mỗi ngày', 'saladbienxanh.vn') },
  { id: 'm76-com-vp-navy', name: 'Cơm văn phòng navy', kinds: ['meal','tray'], palette: 'navy', font: 'bvp', motif: 'cutlery', pattern: 'check', data: D('CƠM TRƯA AN KHANG', 'Đặt trước 10h · giao tận nơi', 'Đủ chất mỗi ngày', '0938 135 246') },
  { id: 'm92-pizza-socola-tileblue-1', name: 'Pizza nướng củi gạch bông xanh', kinds: ['pizza'], palette: 'tileblue', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm92-pizza-noir-ocean-2', name: 'Pizza xanh biển', kinds: ['pizza', 'burger', 'meal'], palette: 'ocean', font: 'oswald', motif: 'pizza', pattern: 'line', data: D('BẢO PIZZA', 'Napoli style · Since 2019', 'Nóng giòn trong 30 phút', 'baopizza.vn') },
  { id: 'm92-pizza-coral-navy-3', name: 'Pizza navy kem', kinds: ['pizza','tray'], palette: 'navy', font: 'bungee', motif: 'pizza', pattern: 'dots', data: D('PIZZA BIỂN XANH', 'Hải sản tươi · đế giòn', 'Nóng hổi trong 30 phút', 'pizzabienxanh.vn') },
  { id: 'm92-pizza-mustard-tileblue-4', name: 'Pizza gạch bông xanh', kinds: ['pizza','tray'], palette: 'tileblue', font: 'oswald', motif: 'pizza', pattern: 'stripes', data: D('PIZZA QUỐC BẢO', 'Đế mỏng · phô mai Ý', 'Nóng hổi 30 phút', 'pizzaquocbao.vn') },
  { id: 'm92-ga-ran-vang-inkpaper-5', name: 'Gà rán giấy dó mực', kinds: ['tray', 'burger'], palette: 'inkpaper', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm92-ga-ran-socola-black-red-6', name: 'Gà rán đen đỏ', kinds: ['tray','burger','meal'], palette: 'black-red', font: 'oswald', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG MẬT ONG', 'Da giòn · thịt mọng', 'Thơm lừng từng miếng', 'ganuongmatong.vn') },
  { id: 'm92-lau-hop-coral-7', name: 'Lẩu mang về san hô', kinds: ['meal'], palette: 'coral', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm92-pizza-coral-inkpaper-8', name: 'Pizza giấy dó mực', kinds: ['pizza','tray'], palette: 'inkpaper', font: 'bungee', motif: 'pizza', pattern: 'dots', data: D('PIZZA BIỂN XANH', 'Hải sản tươi · đế giòn', 'Nóng hổi trong 30 phút', 'pizzabienxanh.vn') },
  { id: 'm92-lau-hop-pastel-9', name: 'Lẩu mang về hồng pastel', kinds: ['meal'], palette: 'pastel', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm92-lau-hop-candy-10', name: 'Lẩu mang về kẹo ngọt', kinds: ['meal'], palette: 'candy', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm92-eat-clean-fresh-11', name: 'Eat clean xanh tươi', kinds: ['meal', 'tray'], palette: 'fresh', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm92-pizza-noir-retro70-12', name: 'Pizza retro 70s', kinds: ['pizza', 'burger', 'meal'], palette: 'retro70', font: 'oswald', motif: 'pizza', pattern: 'line', data: D('BẢO PIZZA', 'Napoli style · Since 2019', 'Nóng giòn trong 30 phút', 'baopizza.vn') },
  { id: 'm92-pizza-noir-black-red-13', name: 'Pizza đen đỏ', kinds: ['pizza', 'burger', 'meal'], palette: 'black-red', font: 'oswald', motif: 'pizza', pattern: 'line', data: D('BẢO PIZZA', 'Napoli style · Since 2019', 'Nóng giòn trong 30 phút', 'baopizza.vn') },
  { id: 'm92-ga-ran-socola-matcha-14', name: 'Gà rán xanh matcha', kinds: ['tray','burger','meal'], palette: 'matcha', font: 'oswald', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG MẬT ONG', 'Da giòn · thịt mọng', 'Thơm lừng từng miếng', 'ganuongmatong.vn') },
  { id: 'm92-pizza-coral-pastel-15', name: 'Pizza hồng pastel', kinds: ['pizza','tray'], palette: 'pastel', font: 'bungee', motif: 'pizza', pattern: 'dots', data: D('PIZZA BIỂN XANH', 'Hải sản tươi · đế giòn', 'Nóng hổi trong 30 phút', 'pizzabienxanh.vn') },
  { id: 'm92-pizza-noir-kraft-red-16', name: 'Pizza kraft đỏ', kinds: ['pizza', 'burger', 'meal'], palette: 'kraft-red', font: 'oswald', motif: 'pizza', pattern: 'line', data: D('BẢO PIZZA', 'Napoli style · Since 2019', 'Nóng giòn trong 30 phút', 'baopizza.vn') },
  { id: 'm108-lau-hop-pastel-9-kraft-red-1', name: 'Lẩu mang về kraft đỏ', kinds: ['meal'], palette: 'kraft-red', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm108-pizza-noir-black-red-13-kraft-2', name: 'Pizza kraft nâu', kinds: ['pizza', 'burger', 'meal'], palette: 'kraft', font: 'oswald', motif: 'pizza', pattern: 'line', data: D('BẢO PIZZA', 'Napoli style · Since 2019', 'Nóng giòn trong 30 phút', 'baopizza.vn') },
  { id: 'm108-eat-clean-fresh-11-cream-brown-3', name: 'Eat clean kem nâu', kinds: ['meal', 'tray'], palette: 'cream-brown', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm108-lau-hop-coral-7-olive-4', name: 'Lẩu mang về ô liu', kinds: ['meal'], palette: 'olive', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm108-ga-ran-socola-matcha-14-crimson-5', name: 'Gà rán đỏ trắng', kinds: ['tray','burger','meal'], palette: 'crimson', font: 'oswald', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG MẬT ONG', 'Da giòn · thịt mọng', 'Thơm lừng từng miếng', 'ganuongmatong.vn') },
  { id: 'm108-pizza-socola-tileblue-1-inkpaper-6', name: 'Pizza nướng củi giấy dó mực', kinds: ['pizza'], palette: 'inkpaper', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm108-banh-mi-coral-crimson-7', name: 'Bánh mì đỏ trắng', kinds: ['tray','burger'], palette: 'crimson', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm108-smash-burger-matcha-8', name: 'Smash burger xanh matcha', kinds: ['burger', 'tray'], palette: 'matcha', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm108-pizza-coral-pastel-15-choco-9', name: 'Pizza socola', kinds: ['pizza','tray'], palette: 'choco', font: 'bungee', motif: 'pizza', pattern: 'dots', data: D('PIZZA BIỂN XANH', 'Hải sản tươi · đế giòn', 'Nóng hổi trong 30 phút', 'pizzabienxanh.vn') },
  { id: 'm108-golden-spoon-olive-10', name: 'Nhà hàng ô liu', kinds: ['meal', 'tray', 'burger'], palette: 'olive', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm108-eat-clean-fresh-11-ocean-11', name: 'Eat clean xanh biển', kinds: ['meal', 'tray'], palette: 'ocean', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm108-pizza-coral-inkpaper-8-lavender-12', name: 'Pizza tím oải hương', kinds: ['pizza','tray'], palette: 'lavender', font: 'bungee', motif: 'pizza', pattern: 'dots', data: D('PIZZA BIỂN XANH', 'Hải sản tươi · đế giòn', 'Nóng hổi trong 30 phút', 'pizzabienxanh.vn') },
  { id: 'm108-pizza-noir-black-red-13-candy-13', name: 'Pizza kẹo ngọt', kinds: ['pizza', 'burger', 'meal'], palette: 'candy', font: 'oswald', motif: 'pizza', pattern: 'line', data: D('BẢO PIZZA', 'Napoli style · Since 2019', 'Nóng giòn trong 30 phút', 'baopizza.vn') },
  { id: 'm108-ga-ran-vang-inkpaper-5-lavender-14', name: 'Gà rán tím oải hương', kinds: ['tray', 'burger'], palette: 'lavender', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm108-ga-ran-vang-inkpaper-5-noir-15', name: 'Gà rán đen vàng', kinds: ['tray', 'burger'], palette: 'noir', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm108-lau-hop-noir-16', name: 'Lẩu mang về đen vàng', kinds: ['meal'], palette: 'noir', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm140-smash-burger-matcha-8-lavender-1', name: 'Smash burger tím oải hương', kinds: ['burger', 'tray'], palette: 'lavender', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm140-ga-ran-vang-inkpaper-5-lavender-14-kraft-red-2', name: 'Gà rán kraft đỏ', kinds: ['tray', 'burger'], palette: 'kraft-red', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm140-pizza-coral-pastel-15-crimson-3', name: 'Pizza đỏ trắng', kinds: ['pizza','tray'], palette: 'crimson', font: 'bungee', motif: 'pizza', pattern: 'dots', data: D('PIZZA BIỂN XANH', 'Hải sản tươi · đế giòn', 'Nóng hổi trong 30 phút', 'pizzabienxanh.vn') },
  { id: 'm140-banh-mi-coral-crimson-7-olive-4', name: 'Bánh mì ô liu', kinds: ['tray','burger'], palette: 'olive', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm140-ga-ran-socola-black-red-6-ocean-5', name: 'Gà rán xanh biển', kinds: ['tray','burger','meal'], palette: 'ocean', font: 'oswald', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG MẬT ONG', 'Da giòn · thịt mọng', 'Thơm lừng từng miếng', 'ganuongmatong.vn') },
  { id: 'm140-ga-ran-socola-black-red-6-navy-6', name: 'Gà rán navy kem', kinds: ['tray','burger','meal'], palette: 'navy', font: 'oswald', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG MẬT ONG', 'Da giòn · thịt mọng', 'Thơm lừng từng miếng', 'ganuongmatong.vn') },
  { id: 'm140-ga-ran-vang-inkpaper-5-lavender-14-retro70-7', name: 'Gà rán retro 70s', kinds: ['tray', 'burger'], palette: 'retro70', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm140-ga-ran-vang-inkpaper-5-noir-15-cream-brown-8', name: 'Gà rán kem nâu', kinds: ['tray', 'burger'], palette: 'cream-brown', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm140-pizza-socola-tileblue-1-black-red-9', name: 'Pizza nướng củi đen đỏ', kinds: ['pizza'], palette: 'black-red', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm140-lau-hop-coral-7-olive-4-tileblue-10', name: 'Lẩu mang về gạch bông xanh', kinds: ['meal'], palette: 'tileblue', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm140-lau-hop-noir-16-choco-11', name: 'Lẩu mang về socola', kinds: ['meal'], palette: 'choco', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm140-pizza-mustard-tileblue-4-sunny-12', name: 'Pizza vàng nắng', kinds: ['pizza','tray'], palette: 'sunny', font: 'oswald', motif: 'pizza', pattern: 'stripes', data: D('PIZZA QUỐC BẢO', 'Đế mỏng · phô mai Ý', 'Nóng hổi 30 phút', 'pizzaquocbao.vn') },
  { id: 'm140-eat-clean-fresh-11-ocean-11-tomato-13', name: 'Eat clean đỏ cà chua', kinds: ['meal', 'tray'], palette: 'tomato', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm140-banh-mi-coral-crimson-7-matcha-14', name: 'Bánh mì xanh matcha', kinds: ['tray','burger'], palette: 'matcha', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm140-ga-ran-vang-inkpaper-5-lavender-14-fresh-15', name: 'Gà rán xanh tươi', kinds: ['tray', 'burger'], palette: 'fresh', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm140-pizza-noir-black-red-13-kraft-2-matcha-16', name: 'Pizza xanh matcha', kinds: ['pizza', 'burger', 'meal'], palette: 'matcha', font: 'oswald', motif: 'pizza', pattern: 'line', data: D('BẢO PIZZA', 'Napoli style · Since 2019', 'Nóng giòn trong 30 phút', 'baopizza.vn') },
  { id: 'm156-lau-hop-noir-16-choco-11-matcha-1', name: 'Lẩu mang về xanh matcha', kinds: ['meal'], palette: 'matcha', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm156-smash-burger-matcha-8-tomato-2', name: 'Smash burger đỏ cà chua', kinds: ['burger', 'tray'], palette: 'tomato', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm156-eat-clean-fresh-11-ocean-11-tileblue-3', name: 'Eat clean gạch bông xanh', kinds: ['meal', 'tray'], palette: 'tileblue', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm156-pizza-socola-tileblue-1-black-red-9-ocean-4', name: 'Pizza nướng củi xanh biển', kinds: ['pizza'], palette: 'ocean', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm156-golden-spoon-olive-10-mustard-5', name: 'Nhà hàng vàng mù tạt', kinds: ['meal', 'tray', 'burger'], palette: 'mustard', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm156-eat-clean-fresh-11-ocean-11-tomato-13-black-red-6', name: 'Eat clean đen đỏ', kinds: ['meal', 'tray'], palette: 'black-red', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm156-pizza-mustard-tileblue-4-sunny-12-cream-brown-7', name: 'Pizza kem nâu', kinds: ['pizza','tray'], palette: 'cream-brown', font: 'oswald', motif: 'pizza', pattern: 'stripes', data: D('PIZZA QUỐC BẢO', 'Đế mỏng · phô mai Ý', 'Nóng hổi 30 phút', 'pizzaquocbao.vn') },
  { id: 'm156-ga-ran-socola-black-red-6-navy-6-olive-8', name: 'Gà rán ô liu', kinds: ['tray','burger','meal'], palette: 'olive', font: 'oswald', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG MẬT ONG', 'Da giòn · thịt mọng', 'Thơm lừng từng miếng', 'ganuongmatong.vn') },
  { id: 'm156-lau-hop-pastel-9-kraft-red-1-tomato-9', name: 'Lẩu mang về đỏ cà chua', kinds: ['meal'], palette: 'tomato', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm156-smash-burger-matcha-8-lavender-1-retro-10', name: 'Smash burger retro cam', kinds: ['burger', 'tray'], palette: 'retro', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm156-lau-hop-coral-7-olive-4-tileblue-10-navy-11', name: 'Lẩu mang về navy kem', kinds: ['meal'], palette: 'navy', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm156-ga-ran-socola-black-red-6-ocean-5-tileblue-12', name: 'Gà rán gạch bông xanh', kinds: ['tray','burger','meal'], palette: 'tileblue', font: 'oswald', motif: 'chicken', pattern: 'check', data: D('GÀ NƯỚNG MẬT ONG', 'Da giòn · thịt mọng', 'Thơm lừng từng miếng', 'ganuongmatong.vn') },
  { id: 'm156-banh-mi-coral-crimson-7-matcha-14-mustard-13', name: 'Bánh mì vàng mù tạt', kinds: ['tray','burger'], palette: 'mustard', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm156-ga-ran-vang-inkpaper-5-lavender-14-fresh-15-pastel-14', name: 'Gà rán hồng pastel', kinds: ['tray', 'burger'], palette: 'pastel', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm156-lau-hop-noir-16-choco-11-sunny-15', name: 'Lẩu mang về vàng nắng', kinds: ['meal'], palette: 'sunny', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm156-lau-hop-pastel-9-kraft-red-1-mustard-16', name: 'Lẩu mang về vàng mù tạt', kinds: ['meal'], palette: 'mustard', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm172-pizza-socola-kraft-red-1', name: 'Pizza nướng củi kraft đỏ', kinds: ['pizza'], palette: 'kraft-red', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm172-pizza-socola-tileblue-1-black-red-9-cream-brown-2', name: 'Pizza nướng củi kem nâu', kinds: ['pizza'], palette: 'cream-brown', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm172-eat-clean-mustard-3', name: 'Eat clean vàng mù tạt', kinds: ['meal', 'tray'], palette: 'mustard', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm172-banh-mi-coral-crimson-7-olive-4-tileblue-4', name: 'Bánh mì gạch bông xanh', kinds: ['tray','burger'], palette: 'tileblue', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm172-smash-burger-matcha-8-lavender-1-mustard-5', name: 'Smash burger vàng mù tạt', kinds: ['burger', 'tray'], palette: 'mustard', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm172-banh-mi-coral-crimson-7-black-red-6', name: 'Bánh mì đen đỏ', kinds: ['tray','burger'], palette: 'black-red', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm172-pizza-coral-olive-7', name: 'Pizza ô liu', kinds: ['pizza','tray'], palette: 'olive', font: 'bungee', motif: 'pizza', pattern: 'dots', data: D('PIZZA BIỂN XANH', 'Hải sản tươi · đế giòn', 'Nóng hổi trong 30 phút', 'pizzabienxanh.vn') },
  { id: 'm172-smash-burger-matcha-8-lavender-1-retro-10-candy-8', name: 'Smash burger kẹo ngọt', kinds: ['burger', 'tray'], palette: 'candy', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm172-ga-ran-vang-inkpaper-5-lavender-14-fresh-15-kraft-9', name: 'Gà rán kraft nâu', kinds: ['tray', 'burger'], palette: 'kraft', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm172-pizza-socola-tileblue-1-black-red-9-ocean-4-matcha-10', name: 'Pizza nướng củi xanh matcha', kinds: ['pizza'], palette: 'matcha', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm172-pizza-socola-tileblue-1-black-red-9-noir-11', name: 'Pizza nướng củi đen vàng', kinds: ['pizza'], palette: 'noir', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm172-golden-spoon-olive-10-black-red-12', name: 'Nhà hàng đen đỏ', kinds: ['meal', 'tray', 'burger'], palette: 'black-red', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm172-banh-mi-coral-crimson-7-matcha-14-fresh-13', name: 'Bánh mì xanh tươi', kinds: ['tray','burger'], palette: 'fresh', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm172-ga-ran-vang-inkpaper-5-lavender-14-kraft-red-2-coral-14', name: 'Gà rán san hô', kinds: ['tray', 'burger'], palette: 'coral', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm172-eat-clean-fresh-11-ocean-11-tomato-13-black-red-6-candy-15', name: 'Eat clean kẹo ngọt', kinds: ['meal', 'tray'], palette: 'candy', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm172-banh-mi-coral-lavender-16', name: 'Bánh mì tím oải hương', kinds: ['tray','burger'], palette: 'lavender', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm189-ga-ran-vang-inkpaper-5-lavender-14-retro70-7-tomato-1', name: 'Gà rán đỏ cà chua', kinds: ['tray', 'burger'], palette: 'tomato', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm189-golden-spoon-olive-10-black-red-12-sunny-2', name: 'Nhà hàng vàng nắng', kinds: ['meal', 'tray', 'burger'], palette: 'sunny', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm189-pizza-socola-tileblue-1-black-red-9-cream-brown-2-retro70-3', name: 'Pizza nướng củi retro 70s', kinds: ['pizza'], palette: 'retro70', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm189-smash-burger-matcha-8-lavender-1-retro-10-noir-4', name: 'Smash burger đen vàng', kinds: ['burger', 'tray'], palette: 'noir', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm189-pizza-mustard-tileblue-4-sunny-12-cream-brown-7-fresh-5', name: 'Pizza xanh tươi', kinds: ['pizza','tray'], palette: 'fresh', font: 'oswald', motif: 'pizza', pattern: 'stripes', data: D('PIZZA QUỐC BẢO', 'Đế mỏng · phô mai Ý', 'Nóng hổi 30 phút', 'pizzaquocbao.vn') },
  { id: 'm189-eat-clean-fresh-11-kraft-red-6', name: 'Eat clean kraft đỏ', kinds: ['meal', 'tray'], palette: 'kraft-red', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm189-pizza-socola-tileblue-1-black-red-9-ocean-4-olive-7', name: 'Pizza nướng củi ô liu', kinds: ['pizza'], palette: 'olive', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm189-golden-spoon-olive-10-black-red-12-choco-8', name: 'Nhà hàng socola', kinds: ['meal', 'tray', 'burger'], palette: 'choco', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm189-pizza-socola-tileblue-1-black-red-9-cream-brown-2-pastel-9', name: 'Pizza nướng củi hồng pastel', kinds: ['pizza'], palette: 'pastel', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm189-golden-spoon-olive-10-matcha-10', name: 'Nhà hàng xanh matcha', kinds: ['meal', 'tray', 'burger'], palette: 'matcha', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm189-golden-spoon-olive-10-black-red-12-navy-11', name: 'Nhà hàng navy kem', kinds: ['meal', 'tray', 'burger'], palette: 'navy', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm189-pizza-socola-tileblue-1-black-red-9-ocean-4-matcha-10-lavender-12', name: 'Pizza nướng củi tím oải hương', kinds: ['pizza'], palette: 'lavender', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm189-golden-spoon-olive-10-inkpaper-13', name: 'Nhà hàng giấy dó mực', kinds: ['meal', 'tray', 'burger'], palette: 'inkpaper', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm189-ga-ran-vang-inkpaper-5-lavender-14-retro70-7-mustard-14', name: 'Gà rán vàng mù tạt', kinds: ['tray', 'burger'], palette: 'mustard', font: 'bvp', motif: 'chicken', pattern: 'dots', data: D('GÀ RÁN XÓM', 'Giòn tan · sốt mắm tỏi', 'Gà nóng giòn — giao tận nơi', 'garanxom.vn') },
  { id: 'm189-pizza-socola-tileblue-1-black-red-9-ocean-4-matcha-10-fresh-15', name: 'Pizza nướng củi xanh tươi', kinds: ['pizza'], palette: 'fresh', font: 'playfair', motif: 'pizza', pattern: 'none', data: D('Pizza Lò Củi', 'Nướng củi 400°C', 'Thơm mùi khói', 'pizzalocui.vn') },
  { id: 'm189-golden-spoon-ocean-16', name: 'Nhà hàng xanh biển', kinds: ['meal', 'tray', 'burger'], palette: 'ocean', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm189-eat-clean-fresh-11-ocean-11-tomato-13-black-red-6-candy-15-lavender-17', name: 'Eat clean tím oải hương', kinds: ['meal', 'tray'], palette: 'lavender', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm189-banh-mi-coral-crimson-7-olive-4-tileblue-4-inkpaper-18', name: 'Bánh mì giấy dó mực', kinds: ['tray','burger'], palette: 'inkpaper', font: 'lobster', motif: 'banhmi', pattern: 'stripes', data: D('Bánh Mì Bà Năm', 'Pate nhà làm từ 1990', 'Nóng giòn mỗi sáng', 'fb.com/banhmibanam') },
  { id: 'm189-smash-burger-matcha-8-lavender-1-retro-10-ocean-19', name: 'Smash burger xanh biển', kinds: ['burger', 'tray'], palette: 'ocean', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm189-lau-hop-noir-16-choco-11-sunny-15-retro70-20', name: 'Lẩu mang về retro 70s', kinds: ['meal'], palette: 'retro70', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm189-golden-spoon-olive-10-black-red-12-retro70-21', name: 'Nhà hàng retro 70s', kinds: ['meal', 'tray', 'burger'], palette: 'retro70', font: 'playfair', motif: 'cutlery', pattern: 'none', data: D('THE GOLDEN SPOON', 'Fine dining · take away', 'Cảm ơn quý khách đã tin chọn', 'goldenspoon.vn') },
  { id: 'm189-lau-hop-coral-7-olive-4-tileblue-10-navy-11-cream-brown-22', name: 'Lẩu mang về kem nâu', kinds: ['meal'], palette: 'cream-brown', font: 'oswald', motif: 'bowl', pattern: 'line', data: D('LẨU NHÀ QUỐC BẢO', 'Lẩu mang về · đủ topping', 'Nóng sôi tận nhà', 'launhaquocbao.vn') },
  { id: 'm189-eat-clean-fresh-11-cream-brown-3-retro-23', name: 'Eat clean retro cam', kinds: ['meal', 'tray'], palette: 'retro', font: 'montserrat', motif: 'salad', pattern: 'dots', data: D('EAT CLEAN BẢO AN', 'Ít dầu · ít đường · đủ chất', 'Ăn lành — sống khoẻ', 'eatcleanbaoan.vn') },
  { id: 'm189-smash-burger-matcha-8-retro70-24', name: 'Smash burger retro 70s', kinds: ['burger', 'tray'], palette: 'retro70', font: 'oswald', motif: 'burger', pattern: 'stripes', data: D('SMASH BURGER Q.3', 'Ép giòn · sốt nhà làm', 'Mở đến 2h sáng', 'smashburger.vn') },
  { id: 'm202-burger-choco-fresh', name: 'Burger · xanh tươi', kinds: ['burger','tray'], palette: 'fresh', font: 'bungee', motif: 'burger', pattern: 'retro', data: {'brand':'BURGER NHÀ LÀM','tagline':'Bò xay tay · bánh nướng tại chỗ','note':'Cắn là mê','hotline':'0909 123 456','website':'burgernhalam.vn'} },
  { id: 'm202-banh-ngot-tim-black-red', name: 'Bánh ngọt · đen đỏ', kinds: ['tray','burger'], palette: 'black-red', font: 'baloo', motif: 'cutlery', pattern: 'dots', data: {'brand':'Tiệm Bánh Mây Tím','tagline':'Bánh nướng mỗi sáng','note':'Ngọt ngào trao tay','hotline':'0909 123 456','website':'banhmaytim.vn'} },
  { id: 'm202-eat-clean-fresh-11-cream-brown-choco', name: 'Eat clean · socola', kinds: ['meal','tray'], palette: 'choco', font: 'montserrat', motif: 'salad', pattern: 'dots', data: {'brand':'EAT CLEAN BẢO AN','tagline':'Ít dầu · ít đường · đủ chất','note':'Ăn lành — sống khoẻ','hotline':'0909 123 456','website':'eatcleanbaoan.vn'} },
  { id: 'm202-st-retro-meal-fresh', name: 'Retro · xanh tươi', kinds: ['meal','tray','burger'], palette: 'fresh', font: 'bungee', motif: 'cutlery', pattern: 'retro', data: {'brand':'CƠM HỘP 1975','tagline':'Cơm văn phòng · giao nhanh','note':'Ngon như ngày xưa','hotline':'0909 123 456','website':'comhop1975.vn'} },
  { id: 'm202-ga-ran-socola-kraft-red', name: 'Gà rán socola · kraft đỏ', kinds: ['tray','burger','meal'], palette: 'kraft-red', font: 'oswald', motif: 'chicken', pattern: 'check', data: {'brand':'GÀ NƯỚNG MẬT ONG','tagline':'Da giòn · thịt mọng','note':'Thơm lừng từng miếng','hotline':'0909 123 456','website':'ganuongmatong.vn'} },
  { id: 'm202-ga-ran-vang-inkpaper-5-lavende-olive', name: 'Gà rán · ô liu', kinds: ['tray','burger'], palette: 'olive', font: 'bvp', motif: 'chicken', pattern: 'dots', data: {'brand':'GÀ RÁN XÓM','tagline':'Giòn tan · sốt mắm tỏi','note':'Gà nóng giòn — giao tận nơi','hotline':'0909 123 456','website':'garanxom.vn'} },
  { id: 'm202-st-retro-pizza-candy', name: 'Retro · kẹo ngọt', kinds: ['pizza','tray'], palette: 'candy', font: 'bungee', motif: 'pizza', pattern: 'retro', data: {'brand':'PIZZA 70S','tagline':'Đế dày · phô mai kéo sợi','note':'Groovy & nóng hổi','hotline':'0909 123 456','website':'pizza70s.vn'} },
  { id: 'm202-st-retro-pizza-coral', name: 'Retro · san hô', kinds: ['pizza','tray'], palette: 'coral', font: 'bungee', motif: 'pizza', pattern: 'retro', data: {'brand':'PIZZA 70S','tagline':'Đế dày · phô mai kéo sợi','note':'Groovy & nóng hổi','hotline':'0909 123 456','website':'pizza70s.vn'} },
  { id: 'm202-pizza-mustard-candy', name: 'Pizza · kẹo ngọt', kinds: ['pizza','tray'], palette: 'candy', font: 'oswald', motif: 'pizza', pattern: 'stripes', data: {'brand':'PIZZA QUỐC BẢO','tagline':'Đế mỏng · phô mai Ý','note':'Nóng hổi 30 phút','hotline':'0909 123 456','website':'pizzaquocbao.vn'} },
  { id: 'm202-ga-ran-socola-matcha-14-noir', name: 'Gà rán · đen vàng', kinds: ['tray','burger','meal'], palette: 'noir', font: 'oswald', motif: 'chicken', pattern: 'check', data: {'brand':'GÀ NƯỚNG MẬT ONG','tagline':'Da giòn · thịt mọng','note':'Thơm lừng từng miếng','hotline':'0909 123 456','website':'ganuongmatong.vn'} },
  { id: 'm202-smash-burger-matcha-8-lavender-navy', name: 'Smash burger · navy kem', kinds: ['burger','tray'], palette: 'navy', font: 'oswald', motif: 'burger', pattern: 'stripes', data: {'brand':'SMASH BURGER Q.3','tagline':'Ép giòn · sốt nhà làm','note':'Mở đến 2h sáng','hotline':'0909 123 456','website':'smashburger.vn'} },
  { id: 'm202-ga-ran-vang-inkpaper-5-noir-15-ocean', name: 'Gà rán · xanh biển', kinds: ['tray','burger'], palette: 'ocean', font: 'bvp', motif: 'chicken', pattern: 'dots', data: {'brand':'GÀ RÁN XÓM','tagline':'Giòn tan · sốt mắm tỏi','note':'Gà nóng giòn — giao tận nơi','hotline':'0909 123 456','website':'garanxom.vn'} },
  { id: 'm202-poke-retro70', name: 'Poke bowl biển · retro 70s', kinds: ['meal','pizza'], palette: 'retro70', font: 'bvp', motif: 'bowl', pattern: 'stripes', data: {'brand':'Poke Biển Xanh','tagline':'Cá hồi · cơm trộn Hawaii','note':'Tươi mát mỗi ngày','hotline':'0909 123 456','website':'pokebienxanh.vn'} },
  { id: 'm202-golden-spoon-olive-10-black-re-candy', name: 'Nhà hàng socola · kẹo ngọt', kinds: ['meal','tray','burger'], palette: 'candy', font: 'playfair', motif: 'cutlery', pattern: 'none', data: {'brand':'THE GOLDEN SPOON','tagline':'Fine dining · take away','note':'Cảm ơn quý khách đã tin chọn','hotline':'0909 123 456','website':'goldenspoon.vn'} },
  { id: 'm202-golden-spoon-olive-10-black-re-kraft', name: 'Nhà hàng · kraft nâu', kinds: ['meal','tray','burger'], palette: 'kraft', font: 'playfair', motif: 'cutlery', pattern: 'none', data: {'brand':'THE GOLDEN SPOON','tagline':'Fine dining · take away','note':'Cảm ơn quý khách đã tin chọn','hotline':'0909 123 456','website':'goldenspoon.vn'} },
  { id: 'm202-smash-burger-matcha-8-lavender-coral', name: 'Smash burger · san hô', kinds: ['burger','tray'], palette: 'coral', font: 'oswald', motif: 'burger', pattern: 'stripes', data: {'brand':'SMASH BURGER Q.3','tagline':'Ép giòn · sốt nhà làm','note':'Mở đến 2h sáng','hotline':'0909 123 456','website':'smashburger.vn'} },
  { id: 'm202-ga-ran-socola-matcha-14-crimso-kraft', name: 'Gà rán · kraft nâu', kinds: ['tray','burger','meal'], palette: 'kraft', font: 'oswald', motif: 'chicken', pattern: 'check', data: {'brand':'GÀ NƯỚNG MẬT ONG','tagline':'Da giòn · thịt mọng','note':'Thơm lừng từng miếng','hotline':'0909 123 456','website':'ganuongmatong.vn'} },
  { id: 'm202-pizza-socola-kraft-red-1-mustard', name: 'Pizza nướng củi kraft · vàng mù tạt', kinds: ['pizza'], palette: 'mustard', font: 'playfair', motif: 'pizza', pattern: 'none', data: {'brand':'Pizza Lò Củi','tagline':'Nướng củi 400°C','note':'Thơm mùi khói','hotline':'0909 123 456','website':'pizzalocui.vn'} },
  { id: 'm202-pizza-retro-candy', name: 'Pizza · kẹo ngọt', kinds: ['pizza','tray'], palette: 'candy', font: 'baloo', motif: 'pizza', pattern: 'dots', data: {'brand':'Pizza Phố Cổ','tagline':'Đế dày · phô mai kéo sợi','note':'Ngon nóng hổi — giao tận nơi','hotline':'0909 123 456','website':'pizzaphoco.vn'} },
  { id: 'm202-pizza-mustard-tileblue-4-lavender', name: 'Pizza gạch bông · tím oải hương', kinds: ['pizza','tray'], palette: 'lavender', font: 'oswald', motif: 'pizza', pattern: 'stripes', data: {'brand':'PIZZA QUỐC BẢO','tagline':'Đế mỏng · phô mai Ý','note':'Nóng hổi 30 phút','hotline':'0909 123 456','website':'pizzaquocbao.vn'} },
  { id: 'm202-ga-ran-vang-inkpaper-5-lavende-tileblue', name: 'Gà rán · gạch bông xanh', kinds: ['tray','burger'], palette: 'tileblue', font: 'bvp', motif: 'chicken', pattern: 'dots', data: {'brand':'GÀ RÁN XÓM','tagline':'Giòn tan · sốt mắm tỏi','note':'Gà nóng giòn — giao tận nơi','hotline':'0909 123 456','website':'garanxom.vn'} },
  { id: 'm202-banh-mi-heo-quay-matcha', name: 'Bánh mì heo quay · xanh matcha', kinds: ['tray','burger'], palette: 'matcha', font: 'lobster', motif: 'banhmi', pattern: 'dots', data: {'brand':'Bánh Mì Heo Quay Bảo Ngọc','tagline':'Da giòn · nước sốt nhà làm','note':'Giòn rụm mỗi ngày','hotline':'0909 123 456','website':'fb.com/banhmibaongoc'} },
  { id: 'm202-matcha-house-fresh', name: 'Matcha · xanh tươi', kinds: ['tray','meal'], palette: 'fresh', font: 'baloo', motif: 'boba', pattern: 'check', data: {'brand':'Matcha House','tagline':'Trà xanh Uji · bánh ngọt','note':'Thơm ngon từng ngụm','hotline':'0909 123 456','website':'matchahouse.vn'} },
  { id: 'm202-st-retro-banhmi-lavender', name: 'Retro · tím oải hương', kinds: ['tray','burger','meal'], palette: 'lavender', font: 'bungee', motif: 'banhmi', pattern: 'retro', data: {'brand':'BÁNH MÌ 1975','tagline':'Pate gan · chả lụa','note':'Giòn rụm như ngày xưa','hotline':'0909 123 456','website':'banhmi1975.vn'} },
);
export const fbLook = (id: string) => FB_LOOKS.find((l) => l.id === id) || FB_LOOKS[0];
export const fbLooksFor = (k: FbKind) => FB_LOOKS.filter((l) => l.kinds.includes(k)).sort((a, b) => a.kinds.indexOf(k) - b.kinds.indexOf(k));

export interface FbSpec { kind: FbKind; look: string; palette: string; font: string; size: string }
export const fbSpecFor = (kind: FbKind, look?: FbLook): FbSpec => {
  const l = look && look.kinds.includes(kind) ? look : fbLooksFor(kind)[0];
  return { kind, look: l.id, palette: l.palette, font: l.font, size: fbSizesFor(kind)[kind === 'pizza' ? 1 : kind === 'tray' ? 1 : 0].id };
};

export interface FbField { key: string; label: string; ph?: string; half?: boolean }
export const FB_FIELDS: FbField[] = [
  { key: 'brand', label: 'Tên quán', ph: 'Pizza Gia Khánh' },
  { key: 'tagline', label: 'Câu giới thiệu', ph: 'Đế mỏng · nướng lò củi' },
  { key: 'note', label: 'Slogan in hông hộp', ph: 'Ngon nóng hổi — giao tận nơi' },
  { key: 'hotline', label: 'Hotline đặt hàng', ph: '0909 123 456', half: true },
  { key: 'website', label: 'Website / fanpage', ph: 'pizzagiakhanh.vn', half: true },
];

// ======================= HÌNH VẼ (đơn vị mm) =======================
export type Item =
  | { t: 'p'; d: string; fill?: string; stroke?: string; sw?: number; op?: number; eo?: boolean }
  | { t: 'x'; s: string; x: number; y: number; size: number; family: string; weight: number; color: string; op?: number; anchor?: 'start' | 'middle' | 'end'; ls?: number }
  | { t: 'img'; href: string; x: number; y: number; w: number; h: number; circle?: boolean };
export interface Art { w: number; h: number; bg: string | null; items: Item[] }

const r2 = (n: number) => Math.round(n * 100) / 100;
const circ = (cx: number, cy: number, r: number) => `M${r2(cx - r)} ${r2(cy)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0Z`;
const rect = (x: number, y: number, w: number, h: number) => `M${r2(x)} ${r2(y)}h${r2(w)}v${r2(h)}h${r2(-w)}Z`;
const rrect = (x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2);
  return `M${r2(x + r)} ${r2(y)}H${r2(x + w - r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x + w)} ${r2(y + r)}V${r2(y + h - r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x + w - r)} ${r2(y + h)}H${r2(x + r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x)} ${r2(y + h - r)}V${r2(y + r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x + r)} ${r2(y)}Z`;
};

let mctx: CanvasRenderingContext2D | null = null;
export function textW(s: string, family: string, weight: number, size: number) {
  if (typeof document === 'undefined') return s.length * size * 0.6;
  mctx ??= document.createElement('canvas').getContext('2d');
  if (!mctx) return s.length * size * 0.6;
  mctx.font = `${weight} ${size * 10}px "${family}"`;
  return mctx.measureText(s).width / 10;
}
// chữ tự co cho vừa bề ngang max (mm)
function T(s: string | undefined, x: number, y: number, size: number, max: number, family: string, weight: number, color: string,
  o: { op?: number; anchor?: 'start' | 'middle' | 'end'; ls?: number } = {}): Item[] {
  if (!s) return [];
  const w = textW(s, family, weight, size) + (o.ls || 0) * Math.max(0, s.length - 1);
  return [{ t: 'x', s, x, y, size: w > max ? (size * max) / w : size, family, weight, color, ...o }];
}
// tên quán: 1 dòng nếu vừa, chữ bị co quá nhiều thì tách 2 dòng cân nhau
function brandLines(s: string, family: string, weight: number, size: number, max: number): { lines: string[]; size: number } {
  const one = textW(s, family, weight, size);
  if (one <= max) return { lines: [s], size };
  const words = s.trim().split(/\s+/);
  if (words.length < 2 || one * 0.66 < max) return { lines: [s], size: (size * max) / one };
  let best = [s, ''], bestW = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const w = Math.max(textW(a, family, weight, size), textW(b, family, weight, size));
    if (w < bestW) { bestW = w; best = [a, b]; }
  }
  return { lines: best, size: Math.min(size, (size * max) / bestW) * 0.92 };
}

// ---- hình món ăn, vẽ trong hộp 100×100 → đặt ở tâm (cx,cy) cỡ s (mm). fg = màu hình, hole = màu khoét chi tiết ----
function icon(m: Motif, cx: number, cy: number, s: number, fg: string, hole: string): Item[] {
  const k = s / 100, X = (v: number) => r2(cx + (v - 50) * k), Y = (v: number) => r2(cy + (v - 50) * k);
  // đổi toạ độ path (lệnh TUYỆT ĐỐI M L Q C H V Z) từ hộp 100×100 sang mm
  const P = (pts: string) => {
    let cmd = 'M', i = 0;
    return (pts.match(/[A-Za-z]|-?[\d.]+/g) || []).map((tk) => {
      if (/[A-Za-z]/.test(tk)) { cmd = tk; i = 0; return tk; }
      const n = +tk, out = cmd === 'H' ? X(n) : cmd === 'V' ? Y(n) : i % 2 === 0 ? X(n) : Y(n);
      i++; return String(out);
    }).join(' ');
  };
  const C = (x: number, y: number, r: number) => circ(X(x), Y(y), r * k);
  const it: Item[] = [];
  const line = (pts: string, sw: number, color = fg) => it.push({ t: 'p', d: P(pts), stroke: color, sw: sw * k });
  switch (m) {
    case 'pizza':
      it.push({ t: 'p', d: P('M14 24 Q50 4 86 24 L50 96 Z'), fill: fg });
      line('M20 33 Q50 16 80 33', 3.2, hole);
      it.push({ t: 'p', d: C(42, 48, 6.5) + C(60, 56, 5.5) + C(49, 72, 5), fill: hole });
      it.push({ t: 'p', d: C(33, 42, 1.8) + C(56, 41, 1.8) + C(44, 60, 1.6) + C(63, 70, 1.4), fill: hole, op: 0.75 });
      break;
    case 'bowl':
      it.push({ t: 'p', d: P('M18 50 Q20 26 50 24 Q80 26 82 50 Z'), fill: fg });
      it.push({ t: 'p', d: P('M8 52 H92 Q90 84 50 90 Q10 84 8 52 Z'), fill: fg });
      it.push({ t: 'p', d: C(36, 40, 2) + C(48, 34, 2) + C(60, 40, 2) + C(42, 46, 1.6) + C(55, 46, 1.6) + C(68, 46, 1.6) + C(30, 47, 1.4), fill: hole });
      line('M8 57 H92', 2.4, hole);
      line('M62 22 L94 4', 3.6); line('M68 27 L97 13', 3.6);
      line('M30 18 Q26 12 30 6', 2.4); line('M42 16 Q38 10 42 4', 2.4);
      break;
    case 'burger':
      it.push({ t: 'p', d: P('M12 46 Q12 14 50 14 Q88 14 88 46 Z'), fill: fg });
      it.push({ t: 'p', d: C(36, 28, 1.6) + C(50, 23, 1.6) + C(63, 29, 1.6) + C(44, 36, 1.5) + C(58, 37, 1.5), fill: hole });
      line('M8 54' + Array.from({ length: 7 }, (_, i) => ` Q${14 + i * 12} 48 ${20 + i * 12} 54`).join(''), 4.6);
      it.push({ t: 'p', d: P('M10 60 H90 V72 H10 Z'), fill: fg });
      it.push({ t: 'p', d: P('M12 78 H88 Q88 92 74 92 H26 Q12 92 12 78 Z'), fill: fg });
      break;
    case 'chicken':
      it.push({ t: 'p', d: P('M34 70 C10 56 22 14 56 14 C90 16 92 56 64 70 C56 74 42 74 34 70 Z'), fill: fg });
      line('M42 72 L22 88', 9);
      it.push({ t: 'p', d: C(15, 86, 6.5) + C(21, 94, 6.5), fill: fg });
      it.push({ t: 'p', d: C(44, 30, 2.2) + C(60, 26, 2) + C(70, 42, 2.2) + C(52, 44, 2) + C(38, 50, 1.8) + C(60, 58, 1.8), fill: hole });
      break;
    case 'banhmi':
      it.push({ t: 'p', d: P('M6 62 Q6 42 30 37 L74 28 Q96 26 94 46 Q92 62 70 66 L24 72 Q6 74 6 62 Z'), fill: fg });
      line('M28 46 L36 62', 3.6, hole); line('M46 41 L54 58', 3.6, hole); line('M64 37 L72 53', 3.6, hole);
      line('M30 86 Q50 80 70 86', 2.6);
      break;
    case 'salad': {
      it.push({ t: 'p', d: P('M8 54 H92 Q90 86 50 92 Q10 86 8 54 Z'), fill: fg });
      const leaf = (x: number, y: number, a: number, l: number) => {
        const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
        const tx = x + ca * l, ty = y + sa * l, mx = x + ca * l * 0.5, my = y + sa * l * 0.5, wv = l * 0.34;
        it.push({ t: 'p', d: `M${X(x)} ${Y(y)}Q${X(mx + px * wv)} ${Y(my + py * wv)} ${X(tx)} ${Y(ty)}Q${X(mx - px * wv)} ${Y(my - py * wv)} ${X(x)} ${Y(y)}Z`, fill: fg });
        line(`M${x} ${y} L${mx + ca * l * 0.3} ${my + sa * l * 0.3}`, 1.6, hole);
      };
      leaf(30, 52, -2.2, 34); leaf(46, 52, -1.75, 40); leaf(60, 52, -1.25, 36); leaf(72, 52, -0.75, 26);
      it.push({ t: 'p', d: C(36, 62, 3) + C(64, 66, 3), fill: hole });
      line('M8 59 H92', 2.4, hole);
      break;
    }
    case 'boba':
      it.push({ t: 'p', d: P('M22 28 Q50 6 78 28 Z'), fill: fg });
      it.push({ t: 'p', d: P('M20 30 H80 V35 H20 Z'), fill: fg });
      it.push({ t: 'p', d: P('M24 38 H76 L68 94 H32 Z'), fill: fg });
      line('M56 18 L70 0', 5.4);
      line('M27 52 H73', 2.4, hole);
      it.push({ t: 'p', d: C(40, 84, 3.4) + C(50, 86, 3.4) + C(60, 84, 3.4) + C(45, 77, 3.2) + C(55, 77, 3.2), fill: hole });
      break;
    default: // cutlery: nĩa + dao
      it.push({ t: 'p', d: P('M24 8 V30 Q24 42 32 45 L31 94 H38 L37 45 Q45 42 45 30 V8 H41.5 V30 H37.5 V8 H33.5 V30 H29.5 V8 Z'), fill: fg });
      it.push({ t: 'p', d: P('M62 8 Q78 18 76 50 L70 52 L70 94 H63 Z'), fill: fg });
      break;
  }
  return it;
}

// điện thoại nhỏ (thay ký tự ☎ — không outline được)
function phoneIcon(cx: number, cy: number, s: number, color: string): Item {
  const k = s / 100, X = (v: number) => r2(cx + (v - 50) * k), Y = (v: number) => r2(cy + (v - 50) * k);
  const d = 'M30 10 Q20 10 17 22 Q14 50 42 78 Q70 100 82 87 L88 80 Q92 73 85 69 L73 61 Q67 57 63 63 L59 67 Q47 61 37 47 Q31 37 35 33 L39 29 Q43 25 39 19 L33 12 Q31 10 30 10 Z';
  return { t: 'p', d: d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_m, a, b) => `${X(+a)} ${Y(+b)}`), fill: color };
}

// ---- hoạ tiết viền / nền ----
function pattern(p: Pattern, w: number, h: number, pal: FbPalette, band: number, sides: 'all' | 'tb' | 'b'): Item[] {
  const it: Item[] = [];
  if (p === 'check') {
    const q = band / 2; let d = '';
    const rows = (y0: number) => { for (let i = 0; i * q < w; i++) for (let r = 0; r < 2; r++) if ((i + r) % 2 === 0) d += rect(i * q, y0 + r * q, q, q); };
    const cols = (x0: number) => { for (let j = 0; band + j * q < h - band; j++) for (let c = 0; c < 2; c++) if ((j + c) % 2 === 0) d += rect(x0 + c * q, band + j * q, q, Math.min(q, h - band - (band + j * q))); };
    if (sides !== 'b') rows(0);
    rows(h - band);
    if (sides === 'all') { cols(0); cols(w - band); }
    it.push({ t: 'p', d, fill: pal.accent });
  } else if (p === 'stripes') {
    const q = band * 0.55; let d = '';
    const strip = (y0: number) => { for (let i = 0; i * q < w; i += 2) d += rect(i * q, y0, q, band); };
    if (sides !== 'b') strip(0);
    strip(h - band);
    it.push({ t: 'p', d, fill: pal.accent });
  } else if (p === 'dots') {
    const g = Math.max(6, Math.min(w, h) * 0.07), r = g * 0.16; let d = '';
    for (let y = g / 2, row = 0; y < h; y += g * 0.87, row++) for (let x = (row % 2 ? g / 2 : 0) + g / 4; x < w; x += g) d += circ(x, y, r);
    it.push({ t: 'p', d, fill: pal.accent, op: 0.16 });
  } else if (p === 'tile') {
    // dải gạch bông: ô vuông khoét thoi + chấm vàng
    const t = band * 0.82, n = Math.max(3, Math.round(w / (band * 1.0))), gap = (w - n * t) / n; let d = '', dd = '';
    const row = (y: number) => { for (let i = 0; i < n; i++) { const x = gap / 2 + i * (t + gap), m2 = t / 2; d += rect(x, y, t, t) + `M${r2(x + m2)} ${r2(y + t * 0.14)}L${r2(x + t * 0.86)} ${r2(y + m2)}L${r2(x + m2)} ${r2(y + t * 0.86)}L${r2(x + t * 0.14)} ${r2(y + m2)}Z`; dd += circ(x + m2, y + m2, t * 0.13); } };
    if (sides !== 'b') row(band * 0.09);
    row(h - band * 0.91);
    it.push({ t: 'p', d, fill: pal.accent, eo: true });
    it.push({ t: 'p', d: dd, fill: pal.accent2 });
  } else if (p === 'retro') {
    // 3 sọc ngang 70s trên & dưới
    const sw = band * 0.24, cols = [pal.accent, pal.accent2, pal.ink];
    cols.forEach((col, i) => {
      let d = '';
      if (sides !== 'b') d += rect(0, band * 0.08 + i * sw * 1.25, w, sw);
      d += rect(0, h - band * 0.08 - (i + 1) * sw * 1.25 + sw * 0.25, w, sw);
      it.push({ t: 'p', d, fill: col });
    });
  } else if (p === 'cute') {
    // mép vỏ sò + tim nhỏ ở góc
    const r = band * 0.3, n = Math.max(4, Math.floor(w / (r * 2))), rr = w / n / 2; let d = '';
    const sc = (y: number, up: boolean) => { d += `M0 ${r2(y)}`; for (let i = 0; i < n; i++) d += `a${r2(rr)} ${r2(rr)} 0 0 ${up ? 1 : 0} ${r2(rr * 2)} 0`; };
    if (sides !== 'b') sc(band * 0.55, false);
    sc(h - band * 0.55, true);
    it.push({ t: 'p', d, stroke: pal.accent, sw: band * 0.09 });
    if (sides === 'all') {
      const hs = band * 0.95;
      const heart = (x: number, y: number, s2: number) => `M${r2(x)} ${r2(y + s2 * 0.35)}C${r2(x - s2 * 0.9)} ${r2(y - s2 * 0.2)} ${r2(x - s2 * 0.45)} ${r2(y - s2 * 0.85)} ${r2(x)} ${r2(y - s2 * 0.35)}C${r2(x + s2 * 0.45)} ${r2(y - s2 * 0.85)} ${r2(x + s2 * 0.9)} ${r2(y - s2 * 0.2)} ${r2(x)} ${r2(y + s2 * 0.35)}Z`;
      it.push({ t: 'p', d: heart(band * 1.2, band * 1.9, hs) + heart(w - band * 1.2, h - band * 1.9, hs), fill: pal.accent });
      it.push({ t: 'p', d: heart(w - band * 1.3, band * 1.9, hs * 0.8) + heart(band * 1.3, h - band * 1.9, hs * 0.8), fill: pal.accent2 });
    }
  } else if (p === 'line') {
    const i1 = band * 0.45, i2 = band * 0.75;
    if (sides === 'all') {
      it.push({ t: 'p', d: rect(i1, i1, w - 2 * i1, h - 2 * i1), stroke: pal.accent, sw: band * 0.12 });
      it.push({ t: 'p', d: rect(i2, i2, w - 2 * i2, h - 2 * i2), stroke: pal.accent, sw: band * 0.05 });
    } else {
      it.push({ t: 'p', d: `M0 ${r2(h - i1)}H${r2(w)}`, stroke: pal.accent, sw: band * 0.12 });
      if (sides === 'tb') it.push({ t: 'p', d: `M0 ${r2(i1)}H${r2(w)}`, stroke: pal.accent, sw: band * 0.12 });
    }
  }
  return it;
}

export interface Ctx { look: FbLook; pal: FbPalette; font: FbFont; data: FbData; logo?: string }

function badge(cx: number, cy: number, r: number, c: Ctx): Item[] {
  const { pal } = c;
  if (c.logo) {
    return [
      { t: 'p', d: circ(cx, cy, r), fill: '#FFFFFF' },
      { t: 'p', d: circ(cx, cy, r * 0.97), stroke: pal.accent, sw: r * 0.06 },
      { t: 'img', href: c.logo, x: cx - r * 0.84, y: cy - r * 0.84, w: r * 1.68, h: r * 1.68, circle: true },
    ];
  }
  if (c.look.pattern === 'enso') {
    const a0 = -1.2, a1 = a0 + Math.PI * 1.74, P = (a: number) => `${r2(cx + r * 0.92 * Math.cos(a))} ${r2(cy + r * 0.92 * Math.sin(a))}`, q = r * 0.32;
    return [
      { t: 'p', d: `M${P(a0)}A${r2(r * 0.92)} ${r2(r * 0.92)} 0 1 1 ${P(a1)}`, stroke: pal.ink, sw: r * 0.13 },
      ...icon(c.look.motif, cx, cy, r * 0.95, pal.ink, pal.bg),
      { t: 'p', d: rect(cx + r * 0.6, cy + r * 0.5, q, q), fill: pal.accent },
    ];
  }
  return [
    { t: 'p', d: circ(cx, cy, r), fill: pal.accent },
    { t: 'p', d: circ(cx, cy, r * 0.86), stroke: pal.onAccent, sw: r * 0.035, op: 0.7 },
    ...icon(c.look.motif, cx, cy + r * 0.02, r * 1.08, pal.onAccent, pal.accent),
  ];
}

function pill(cx: number, cy: number, s: string, size: number, max: number, c: Ctx): Item[] {
  const { pal } = c;
  const tsize = Math.min(size, (size * (max - size * 2.6)) / Math.max(1, textW(s, BODY, 800, size)));
  const tw = textW(s, BODY, 800, tsize);
  const ph = tsize * 2, pw = tw + tsize * 2.6 + ph * 0.5;
  const x0 = cx - pw / 2;
  return [
    { t: 'p', d: rrect(x0, cy - ph / 2, pw, ph, ph / 2), fill: pal.accent },
    phoneIcon(x0 + ph * 0.62, cy, tsize * 1.15, pal.onAccent),
    { t: 'x', s, x: x0 + ph * 0.62 + tsize * 0.95, y: cy + tsize * 0.36, size: tsize, family: BODY, weight: 800, color: pal.onAccent, anchor: 'start' },
  ];
}

const bgOf = (pal: FbPalette) => (pal.kraft ? null : pal.bg);

// MẶT CHÍNH (nắp hộp)
export function heroArt(w: number, h: number, c: Ctx): Art {
  const { pal, font, data, look } = c;
  const m = Math.min(w, h), it: Item[] = [];
  const band = m * 0.075;
  it.push(...pattern(look.pattern, w, h, pal, band, 'all'));
  const inset = look.pattern === 'check' || look.pattern === 'stripes' || look.pattern === 'tile' || look.pattern === 'retro' ? band : look.pattern === 'cute' ? band * 0.9 : look.pattern === 'line' ? band * 0.8 : m * 0.04;
  const wide = w / h > 1.3;
  const sizeB = font.family === 'Lobster' || font.family === 'Playfair Display' ? 0.13 : 0.115;
  if (!wide) {
    // xếp dọc: huy hiệu → tên → câu giới thiệu → gạch → slogan → hotline; quá cao thì co đều cả khối
    const noteColor = pal.accent2 === pal.ink ? pal.accent : pal.accent2;
    const maxW = w - 2 * inset - m * 0.1;
    const plan = (f: number) => {
      const r = m * 0.165 * f;
      const bl = brandLines(data.brand || '', font.family, font.weight, m * sizeB * f, maxW);
      let y = 2 * r + m * 0.04 * f + bl.size * 0.9;
      const brandY = y;
      y += (bl.lines.length - 1) * bl.size * 1.08 + bl.size * 0.38 + m * 0.05 * f;
      const tagY = y; y += m * 0.04 * f;
      const divY = y; y += m * 0.055 * f;
      const noteY = data.note ? y : y - m * 0.03 * f;
      const ps = m * 0.038 * f;
      const pillY = noteY + m * 0.04 * f + ps * 1.4;
      const total = data.hotline ? pillY + ps : noteY + m * 0.015;
      return { f, r, bl, brandY, tagY, divY, noteY, ps, pillY, total };
    };
    const avail = h - 2 * inset - m * 0.06;
    let L = plan(1);
    for (let f = 0.95; L.total > avail && f > 0.5; f -= 0.05) L = plan(f);
    const y0 = inset + m * 0.03 + Math.max(0, (avail - L.total) / 2);
    it.push(...badge(w / 2, y0 + L.r, L.r, c));
    L.bl.lines.forEach((ln, i) => it.push({ t: 'x', s: ln, x: w / 2, y: y0 + L.brandY + i * L.bl.size * 1.08, size: L.bl.size, family: font.family, weight: font.weight, color: pal.ink }));
    it.push(...T(data.tagline, w / 2, y0 + L.tagY, m * 0.045 * L.f, maxW - m * 0.02, BODY, 600, pal.ink, { op: 0.85 }));
    it.push({ t: 'p', d: `M${r2(w / 2 - m * 0.06)} ${r2(y0 + L.divY)}H${r2(w / 2 + m * 0.06)}`, stroke: pal.accent2, sw: m * 0.008 });
    it.push(...T(data.note, w / 2, y0 + L.noteY, m * 0.04 * L.f, maxW - m * 0.02, SCRIPT, 700, noteColor));
    if (data.hotline) it.push(...pill(w / 2, y0 + L.pillY, data.hotline, L.ps, w * 0.62, c));
  } else {
    const r = h * 0.25;
    const bx = inset + m * 0.06 + r;
    it.push(...badge(bx, h / 2, r, c));
    const x0 = bx + r + m * 0.08, maxW = w - inset - m * 0.06 - x0, cx = x0 + maxW / 2;
    const bl = brandLines(data.brand || '', font.family, font.weight, h * sizeB * 1.05, maxW);
    const blockH = bl.lines.length * bl.size * 1.08 + h * 0.36;
    let y = h / 2 - blockH / 2 + bl.size * 0.85;
    for (const ln of bl.lines) { it.push({ t: 'x', s: ln, x: cx, y, size: bl.size, family: font.family, weight: font.weight, color: pal.ink }); y += bl.size * 1.08; }
    it.push(...T(data.tagline, cx, y + h * 0.01, h * 0.055, maxW, BODY, 600, pal.ink, { op: 0.85 }));
    y += h * 0.1;
    it.push(...T(data.note, cx, y, h * 0.05, maxW, SCRIPT, 700, pal.accent2 === pal.ink ? pal.accent : pal.accent2));
    if (data.hotline) it.push(...pill(cx, Math.min(h - inset - h * 0.09, y + h * 0.13), data.hotline, h * 0.045, maxW, c));
  }
  return { w, h, bg: bgOf(pal), items: it };
}

// MẶT TRƯỚC (dải dài thấp)
export function bandArt(w: number, h: number, c: Ctx, top = 0): Art {
  const { pal, font, data, look } = c;
  const it: Item[] = [];
  const band = h * 0.16;
  const pat: Pattern = look.pattern === 'dots' || look.pattern === 'enso' ? 'none' : look.pattern;
  it.push(...pattern(pat, w, h, pal, band, 'b'));
  const usable = h - (pat === 'check' || pat === 'stripes' || pat === 'tile' || pat === 'retro' || pat === 'cute' ? band : 0) - top;
  const cy = top + usable / 2;
  if (w / h >= 3.2) {
    const r = usable * 0.3;
    it.push(...badge(h * 0.18 + r, cy, r, c));
    const x0 = h * 0.18 + 2 * r + h * 0.14;
    const right = data.hotline ? Math.min(textW(data.hotline, BODY, 800, usable * 0.2), w * 0.3) + usable * 0.5 : 0;
    const avail = w - x0 - right - h * 0.3;
    const bs = usable * 0.34, bw = textW(data.brand || '', font.family, font.weight, bs);
    // tên dài → 2 dòng (giữ chữ to), không thì 1 dòng
    const bl = brandLines(data.brand || '', font.family, font.weight, bs, avail);
    const two = bl.lines.length > 1 ? { lines: bl.lines, size: Math.min(bl.size, usable * 0.27) } : bl;
    two.lines.forEach((ln, i) => it.push(...T(ln, x0, cy + two.size * 0.35 + (i - (two.lines.length - 1) / 2) * two.size * 1.05, two.size, avail, font.family, font.weight, pal.ink, { anchor: 'start' })));
    // slogan ở giữa: chỉ khi còn chỗ (thiếu thì bỏ, ưu tiên tên quán to rõ)
    if (data.note && bw < avail && two.lines.length === 1) {
      const nx0 = x0 + bw + h * 0.25, nmax = w - nx0 - right - h * 0.2, ns = usable * 0.2;
      if (nmax > textW(data.note, SCRIPT, 700, ns) * 0.6) it.push(...T(data.note, nx0 + nmax / 2, cy + usable * 0.08, ns, nmax, SCRIPT, 700, pal.accent2 === pal.ink ? pal.accent : pal.accent2));
    }
    if (data.hotline) {
      const s = usable * 0.2, tw = Math.min(textW(data.hotline, BODY, 800, s), w * 0.3);
      it.push(phoneIcon(w - h * 0.22 - tw - s * 0.9, cy, s * 1.1, pal.accent));
      it.push(...T(data.hotline, w - h * 0.22, cy + s * 0.36, s, w * 0.3, BODY, 800, pal.ink, { anchor: 'end' }));
    }
  } else {
    it.push(...T(data.brand, w / 2, cy + usable * 0.02, usable * 0.3, w * 0.84, font.family, font.weight, pal.ink));
    if (data.hotline) it.push(...T(`Đặt hàng: ${data.hotline}`, w / 2, cy + usable * 0.3, usable * 0.13, w * 0.8, BODY, 800, pal.accent2 === pal.ink ? pal.accent : pal.accent2));
  }
  return { w, h, bg: bgOf(pal), items: it };
}

// MẶT HÔNG
export function sideArt(w: number, h: number, c: Ctx): Art {
  const { pal, font, data, look } = c;
  const it: Item[] = [];
  const m = Math.min(w, h);
  const band = m * 0.16;
  const pat: Pattern = look.pattern === 'enso' ? 'none' : look.pattern;
  it.push(...pattern(pat, w, h, pal, band, 'b'));
  const usable = h - (pat === 'check' || pat === 'stripes' || pat === 'tile' || pat === 'retro' || pat === 'cute' ? band : 0);
  const iconS = usable * 0.42;
  const tall = h > w * 0.75;
  if (tall) {
    it.push(...icon(look.motif, w / 2, usable * 0.32, iconS, pal.accent, pal.kraft ? KRAFT : pal.bg));
    const bl = brandLines(data.brand || '', font.family, font.weight, usable * 0.13, w * 0.84);
    bl.lines.forEach((ln, i) => it.push(...T(ln, w / 2, usable * 0.66 + i * bl.size * 1.05, bl.size, w * 0.84, font.family, font.weight, pal.ink)));
    it.push(...T(data.website, w / 2, usable * 0.66 + bl.lines.length * bl.size * 1.05 + usable * 0.06, usable * 0.07, w * 0.84, BODY, 600, pal.ink, { op: 0.8 }));
  } else {
    const bl = brandLines(data.brand || '', font.family, font.weight, usable * 0.28, w * 0.64);
    const bsz = bl.lines.length > 1 ? Math.min(bl.size, usable * 0.2) : bl.size;
    const tw = Math.min(w * 0.64, Math.max(...bl.lines.map((ln) => textW(ln, font.family, font.weight, bsz))));
    const gx = (w - (iconS + usable * 0.12 + tw)) / 2;
    it.push(...icon(look.motif, gx + iconS / 2, usable * 0.42, iconS, pal.accent, pal.kraft ? KRAFT : pal.bg));
    bl.lines.forEach((ln, i) => it.push(...T(ln, gx + iconS + usable * 0.12, usable * 0.42 + bsz * 0.35 + (i - (bl.lines.length - 1) / 2) * bsz * 1.05, bsz, w * 0.64, font.family, font.weight, pal.ink, { anchor: 'start' })));
    it.push(...T(data.website, w / 2, usable * 0.84, Math.min(usable * 0.12, bsz * 0.62), w * 0.8, BODY, 600, pal.ink, { op: 0.8 }));
  }
  return { w, h, bg: bgOf(pal), items: it };
}

// MẶT SAU
export function backArt(w: number, h: number, c: Ctx): Art {
  const { pal, data, look } = c;
  const it: Item[] = [];
  const band = h * 0.16;
  const pat: Pattern = look.pattern === 'dots' || look.pattern === 'enso' ? 'none' : look.pattern;
  it.push(...pattern(pat, w, h, pal, band, 'b'));
  const usable = h - (pat === 'check' || pat === 'stripes' || pat === 'tile' || pat === 'retro' || pat === 'cute' ? band : 0);
  it.push(...T(data.note || data.tagline, w / 2, usable * 0.5, usable * 0.26, w * 0.82, SCRIPT, 700, pal.accent2 === pal.ink ? pal.accent : pal.accent2));
  it.push(...T([data.website, data.hotline].filter(Boolean).join('  ·  '), w / 2, usable * 0.8, usable * 0.13, w * 0.82, BODY, 600, pal.ink, { op: 0.8 }));
  return { w, h, bg: bgOf(pal), items: it };
}

// ĐÁY / nắp gài: nền trơn + 1 dòng nhỏ
export function plainArt(w: number, h: number, c: Ctx, text?: string): Art {
  const it: Item[] = [];
  if (text) it.push(...T(text, w / 2, h / 2 + Math.min(w, h) * 0.04, Math.min(w, h) * 0.11, w * 0.7, BODY, 600, c.pal.ink, { op: 0.65 }));
  return { w, h, bg: bgOf(c.pal), items: it };
}

// ---- vẽ Art: SVG ----
let clipSeq = 0;
export function ArtG({ art }: { art: Art }) {
  const [pre] = useState(() => `fbc${++clipSeq}`);
  return (
    <>
      {art.bg && <rect x={0} y={0} width={art.w} height={art.h} fill={art.bg} />}
      {art.items.map((a, i) => {
        if (a.t === 'p') return <path key={i} d={a.d} fill={a.fill ?? 'none'} stroke={a.stroke} strokeWidth={a.sw} opacity={a.op} fillRule={a.eo ? 'evenodd' : undefined} strokeLinecap="round" strokeLinejoin="round" />;
        if (a.t === 'img') {
          const id = `${pre}-${i}`;
          return (
            <g key={i}>
              {a.circle && <clipPath id={id}><circle cx={a.x + a.w / 2} cy={a.y + a.h / 2} r={Math.min(a.w, a.h) / 2} /></clipPath>}
              <image href={a.href} x={a.x} y={a.y} width={a.w} height={a.h} preserveAspectRatio={a.circle ? 'xMidYMid slice' : 'xMidYMid meet'} clipPath={a.circle ? `url(#${id})` : undefined} />
            </g>
          );
        }
        return <text key={i} x={a.x} y={a.y} fontFamily={`"${a.family}"`} fontWeight={a.weight} fontSize={a.size} fill={a.color} opacity={a.op} textAnchor={a.anchor ?? 'middle'} letterSpacing={a.ls}>{a.s}</text>;
      })}
    </>
  );
}

// ---- vẽ Art: Canvas (texture 3D). k = px/mm; ảnh logo phải nạp sẵn (imgs) ----
export function drawArt(ctx: CanvasRenderingContext2D, art: Art, k: number, imgs: Map<string, HTMLImageElement>) {
  ctx.save(); ctx.scale(k, k);
  if (art.bg) { ctx.fillStyle = art.bg; ctx.fillRect(0, 0, art.w, art.h); }
  for (const a of art.items) {
    ctx.save();
    if (a.t === 'p') {
      ctx.globalAlpha = a.op ?? 1;
      const path = new Path2D(a.d);
      if (a.fill) { ctx.fillStyle = a.fill; ctx.fill(path, a.eo ? 'evenodd' : 'nonzero'); }
      if (a.stroke) { ctx.strokeStyle = a.stroke; ctx.lineWidth = a.sw ?? 0.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path); }
    } else if (a.t === 'img') {
      const im = imgs.get(a.href);
      if (im) {
        if (a.circle) { ctx.beginPath(); ctx.arc(a.x + a.w / 2, a.y + a.h / 2, Math.min(a.w, a.h) / 2, 0, Math.PI * 2); ctx.clip(); }
        const s = a.circle ? Math.max(a.w / im.width, a.h / im.height) : Math.min(a.w / im.width, a.h / im.height);
        const dw = im.width * s, dh = im.height * s;
        ctx.drawImage(im, a.x + (a.w - dw) / 2, a.y + (a.h - dh) / 2, dw, dh);
      }
    } else {
      ctx.globalAlpha = a.op ?? 1;
      ctx.font = `${a.weight} ${a.size}px "${a.family}"`;
      ctx.fillStyle = a.color; ctx.textAlign = a.anchor === 'start' ? 'left' : a.anchor === 'end' ? 'right' : 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(a.s, a.x, a.y);
    }
    ctx.restore();
  }
  ctx.restore();
}

// ======================= KHUÔN BẾ =======================
type Pt = [number, number];
interface Poly { pts: Pt[] }
export type Role = 'hero' | 'band' | 'bandSlot' | 'side' | 'back' | 'plain' | 'tuck';
export interface Panel { x: number; y: number; w: number; h: number; rot: 0 | 90 | 180 | -90; role: Role; clip?: Pt[] }
export interface Dieline { polys: Poly[]; panels: Panel[]; folds: [Pt, Pt][]; holes: string; W: number; H: number; ox: number; oy: number }

const R = (x: number, y: number, w: number, h: number): Poly => ({ pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] });
const Q = (...pts: Pt[]): Poly => ({ pts });

function slot(x: number, y: number, w: number, h: number) { return rrect(x, y, w, h, Math.min(w, h) / 2); }

function buildDie(kind: FbKind, s: FbSize): Omit<Dieline, 'W' | 'H' | 'ox' | 'oy'> {
  const W = s.w, Dd = s.d;
  const polys: Poly[] = [], panels: Panel[] = [], folds: [Pt, Pt][] = [];
  let holes = '';
  if (kind === 'pizza') {
    const H = s.h, ear = H - 8;
    polys.push(R(0, 0, W, Dd)); panels.push({ x: 0, y: 0, w: W, h: Dd, rot: 0, role: 'plain' });
    // thành trước (2 lớp, có tai khoá cài xuống đáy)
    polys.push(R(0, Dd, W, H)); panels.push({ x: 0, y: Dd, w: W, h: H, rot: 180, role: 'band' });
    polys.push(R(2, Dd + H, W - 4, H - 2));
    for (const fx of [0.25, 0.75]) { polys.push(R(W * fx - 12, Dd + 2 * H - 2, 24, 6)); holes += slot(W * fx - 13, Dd - 7, 26, 3); }
    // thành sau + nắp + lưỡi gài
    polys.push(R(0, -H, W, H)); panels.push({ x: 0, y: -H, w: W, h: H, rot: 0, role: 'back' });
    polys.push(R(0, -H - Dd, W, Dd)); panels.push({ x: 0, y: -H - Dd, w: W, h: Dd, rot: 180, role: 'hero' });
    const tH = H - 6, ty = -H - Dd;
    polys.push(Q([5, ty], [5, ty - tH + 8], [13, ty - tH], [W - 13, ty - tH], [W - 5, ty - tH + 8], [W - 5, ty]));
    panels.push({ x: 5, y: ty - tH, w: W - 10, h: tH, rot: 180, role: 'tuck' });
    // 2 hông (2 lớp, có lỗ thoát hơi)
    for (const sgn of [-1, 1] as const) {
      const x0 = sgn < 0 ? -H : W, xi = sgn < 0 ? -2 * H + 2 : W + H;
      polys.push(R(x0, 0, H, Dd)); panels.push({ x: x0, y: 0, w: H, h: Dd, rot: sgn < 0 ? -90 : 90, role: 'side' });
      polys.push(R(xi, 3, H - 2, Dd - 6));
      for (const fy of [0.3, 0.7]) {
        polys.push(R(sgn < 0 ? xi - 6 : xi + H - 2, Dd * fy - 12, 6, 24));
        holes += slot(sgn < 0 ? 4 : W - 7, Dd * fy - 13, 3, 26);
        holes += circ(x0 + H / 2, Dd * fy, 4);
      }
      // tai gấp ở 2 đầu thành sau / thành trước (cách hông 1.5mm)
      const ex = sgn < 0 ? 0 : W, eo = sgn < 0 ? -ear : ear;
      polys.push(Q([ex, -H], [ex + eo, -H + 8], [ex + eo, -1.5], [ex, -1.5]));
      polys.push(Q([ex, Dd + 1.5], [ex + eo, Dd + 1.5], [ex + eo, Dd + H - 8], [ex, Dd + H]));
      // tai chắn bụi 2 bên nắp
      polys.push(Q([ex, -H - 6], [ex + (sgn < 0 ? -(H - 6) : H - 6), -H - 16], [ex + (sgn < 0 ? -(H - 6) : H - 6), -H - Dd + 16], [ex, -H - Dd + 6]));
    }
  } else if (kind === 'meal') {
    const H = s.h;
    polys.push(R(0, 0, W, Dd)); panels.push({ x: 0, y: 0, w: W, h: Dd, rot: 0, role: 'plain' });
    polys.push(R(0, Dd, W, H)); panels.push({ x: 0, y: Dd, w: W, h: H, rot: 180, role: 'bandSlot' });
    polys.push(R(0, -H, W, H)); panels.push({ x: 0, y: -H, w: W, h: H, rot: 0, role: 'back' });
    polys.push(R(-H, 0, H, Dd)); panels.push({ x: -H, y: 0, w: H, h: Dd, rot: -90, role: 'side' });
    polys.push(R(W, 0, H, Dd)); panels.push({ x: W, y: 0, w: H, h: Dd, rot: 90, role: 'side' });
    // góc gấp vát (web corner) → hộp kín dầu, không cần keo góc
    for (const [cx, cy, sx, sy] of [[0, Dd, -1, 1], [W, Dd, 1, 1], [0, 0, -1, -1], [W, 0, 1, -1]] as const) {
      polys.push(R(sx < 0 ? cx - H : cx, sy < 0 ? cy - H : cy, H, H));
      folds.push([[cx, cy], [cx + sx * H, cy + sy * H]]);
    }
    polys.push(R(0, -H - Dd, W, Dd)); panels.push({ x: 0, y: -H - Dd, w: W, h: Dd, rot: 180, role: 'hero' });
    // lưỡi gài giữa nắp → cài vào khe trên thành trước
    const tH = 16, ty = -H - Dd, tw = Math.min(40, W * 0.24);
    polys.push(Q([W / 2 - tw / 2, ty], [W / 2 - tw / 2 + 3, ty - tH], [W / 2 + tw / 2 - 3, ty - tH], [W / 2 + tw / 2, ty]));
    panels.push({ x: W / 2 - tw / 2, y: ty - tH, w: tw, h: tH, rot: 180, role: 'tuck', clip: [[W / 2 - tw / 2, ty], [W / 2 - tw / 2 + 3, ty - tH], [W / 2 + tw / 2 - 3, ty - tH], [W / 2 + tw / 2, ty]] });
    for (const sgn of [-1, 1] as const) {
      const ex = sgn < 0 ? 0 : W, fw = sgn < 0 ? -(H - 14) : H - 14;
      polys.push(Q([ex, -H - 6], [ex + fw, -H - 14], [ex + fw, -H - Dd + 14], [ex, -H - Dd + 6]));
    }
    holes += slot(W / 2 - tw / 2 - 1, Dd + H - 13, tw + 2, 2.5);
  } else if (kind === 'burger') {
    const h = s.h / 2, B = W;
    // khay dưới
    polys.push(R(0, 0, B, B)); panels.push({ x: 0, y: 0, w: B, h: B, rot: 0, role: 'plain' });
    polys.push(R(0, B, B, h)); panels.push({ x: 0, y: B, w: B, h, rot: 180, role: 'band' });
    polys.push(R(-h, 0, h, B)); panels.push({ x: -h, y: 0, w: h, h: B, rot: -90, role: 'side' });
    polys.push(R(B, 0, h, B)); panels.push({ x: B, y: 0, w: h, h: B, rot: 90, role: 'side' });
    for (const [cx, sx] of [[0, -1], [B, 1]] as const) { polys.push(R(sx < 0 ? cx - h : cx, B, h, h)); folds.push([[cx, B], [cx + sx * h, B + h]]); }
    polys.push(R(0, -h, B, h)); panels.push({ x: 0, y: -h, w: B, h, rot: 0, role: 'back' });
    // tai dán thành sau khay dưới (cắt rời thành sau 1.5mm)
    for (const sgn of [-1, 1] as const) {
      const x1 = sgn < 0 ? -h + 1.5 : B + 1.5, x2 = sgn < 0 ? -1.5 : B + h - 1.5;
      polys.push(Q([x1, 0], [x1 + (sgn < 0 ? 3 : 0), -(h - 8)], [x2 - (sgn < 0 ? 0 : 3), -(h - 8)], [x2, 0]));
    }
    // khay nắp (lật ngược, nối bản lề ở thành sau)
    const ly = -2 * h - B;
    polys.push(R(0, -2 * h, B, h)); panels.push({ x: 0, y: -2 * h, w: B, h, rot: 180, role: 'plain' });
    polys.push(R(0, ly, B, B)); panels.push({ x: 0, y: ly, w: B, h: B, rot: 180, role: 'hero' });
    polys.push(R(0, ly - h, B, h)); panels.push({ x: 0, y: ly - h, w: B, h, rot: 180, role: 'band' });
    polys.push(Q([B / 2 - 14, ly - h], [B / 2 - 11, ly - h - 9], [B / 2 + 11, ly - h - 9], [B / 2 + 14, ly - h]));
    polys.push(R(-h, ly, h, B)); panels.push({ x: -h, y: ly, w: h, h: B, rot: 90, role: 'side' });
    polys.push(R(B, ly, h, B)); panels.push({ x: B, y: ly, w: h, h: B, rot: -90, role: 'side' });
    for (const [cx, sx] of [[0, -1], [B, 1]] as const) { polys.push(R(sx < 0 ? cx - h : cx, ly - h, h, h)); folds.push([[cx, ly], [cx + sx * h, ly - h]]); }
    for (const sgn of [-1, 1] as const) {
      const x1 = sgn < 0 ? -h + 1.5 : B + 1.5, x2 = sgn < 0 ? -1.5 : B + h - 1.5;
      polys.push(Q([x1, -2 * h], [x2, -2 * h], [x2 - (sgn < 0 ? 0 : 3), -2 * h + (h - 8)], [x1 + (sgn < 0 ? 3 : 0), -2 * h + (h - 8)]));
    }
    holes += slot(B / 2 - 12.5, B + h - 8, 25, 2.5);
  } else {
    // khay thuyền: thành loe ra ngoài
    const H = s.h, f = H * 0.32;
    polys.push(R(0, 0, W, Dd)); panels.push({ x: 0, y: 0, w: W, h: Dd, rot: 0, role: 'plain' });
    const front: Pt[] = [[0, Dd], [W, Dd], [W + f, Dd + H], [-f, Dd + H]];
    const back: Pt[] = [[0, 0], [-f, -H], [W + f, -H], [W, 0]];
    const left: Pt[] = [[0, 0], [0, Dd], [-H, Dd + f], [-H, -f]];
    const right: Pt[] = [[W, 0], [W + H, -f], [W + H, Dd + f], [W, Dd]];
    polys.push(Q(...front), Q(...back), Q(...left), Q(...right));
    panels.push({ x: -f, y: Dd, w: W + 2 * f, h: H, rot: 180, role: 'band', clip: front });
    panels.push({ x: -f, y: -H, w: W + 2 * f, h: H, rot: 0, role: 'back', clip: back });
    panels.push({ x: -H, y: -f, w: H, h: Dd + 2 * f, rot: -90, role: 'side', clip: left });
    panels.push({ x: W, y: -f, w: H, h: Dd + 2 * f, rot: 90, role: 'side', clip: right });
    for (const [cx, cy, sx, sy] of [[0, Dd, -1, 1], [W, Dd, 1, 1], [0, 0, -1, -1], [W, 0, 1, -1]] as const) {
      polys.push(Q([cx, cy], [cx + sx * f, cy + sy * H], [cx + sx * H, cy + sy * H], [cx + sx * H, cy + sy * f]));
      folds.push([[cx, cy], [cx + sx * H, cy + sy * H]]);
    }
  }
  return { polys, panels, folds, holes };
}

// biên hợp các tấm: tách cạnh tại mọi đỉnh nằm trên nó → cạnh xuất hiện 1 lần = CẮT, ≥2 lần = GẤP
const key = (p: Pt) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;
function splitEdges(polys: Poly[]) {
  const verts = polys.flatMap((p) => p.pts);
  const segs = new Map<string, { a: Pt; b: Pt; n: number }>();
  for (const pl of polys) {
    for (let i = 0; i < pl.pts.length; i++) {
      const a = pl.pts[i], b = pl.pts[(i + 1) % pl.pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
      if (L2 < 1e-6) continue;
      const ts = [0, 1];
      for (const v of verts) {
        const t = ((v[0] - a[0]) * dx + (v[1] - a[1]) * dy) / L2;
        if (t <= 1e-6 || t >= 1 - 1e-6) continue;
        const px = a[0] + dx * t, py = a[1] + dy * t;
        if (Math.hypot(px - v[0], py - v[1]) < 0.01) ts.push(t);
      }
      ts.sort((x, y) => x - y);
      for (let j = 0; j < ts.length - 1; j++) {
        if (ts[j + 1] - ts[j] < 1e-6) continue;
        const p: Pt = [a[0] + dx * ts[j], a[1] + dy * ts[j]], q: Pt = [a[0] + dx * ts[j + 1], a[1] + dy * ts[j + 1]];
        const k1 = key(p), k2 = key(q), kk = k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
        const e = segs.get(kk);
        if (e) e.n++; else segs.set(kk, { a: p, b: q, n: 1 });
      }
    }
  }
  return [...segs.values()];
}
function loops(segs: { a: Pt; b: Pt }[]): Pt[][] {
  const adj = new Map<string, { s: number; o: Pt }[]>();
  segs.forEach((s, i) => {
    for (const [p, o] of [[s.a, s.b], [s.b, s.a]] as const) { const k = key(p); if (!adj.has(k)) adj.set(k, []); adj.get(k)!.push({ s: i, o }); }
  });
  const used = new Set<number>(), out: Pt[][] = [];
  segs.forEach((s0, i0) => {
    if (used.has(i0)) return;
    used.add(i0);
    const loop: Pt[] = [s0.a]; let cur = s0.b;
    for (let guard = 0; guard < 5000 && key(cur) !== key(s0.a); guard++) {
      loop.push(cur);
      const nx = (adj.get(key(cur)) || []).find((e) => !used.has(e.s));
      if (!nx) break;
      used.add(nx.s); cur = nx.o;
    }
    out.push(loop);
  });
  return out;
}

export interface DieOut extends Dieline { cut: string; cutLoops: number; foldD: string; kindName: string }
export function fbDieline(spec: FbSpec): DieOut {
  const s = fbSize(spec.size);
  const base = buildDie(spec.kind, s);
  const all = base.polys.flatMap((p) => p.pts);
  const minX = Math.min(...all.map((p) => p[0])), minY = Math.min(...all.map((p) => p[1]));
  const maxX = Math.max(...all.map((p) => p[0])), maxY = Math.max(...all.map((p) => p[1]));
  const M = 12;
  const ox = M - minX, oy = M - minY;
  const segs = splitEdges(base.polys);
  const ls = loops(segs.filter((e) => e.n === 1));
  const cut = ls.map((l) => `M${l.map((p) => `${r2(p[0] + ox)} ${r2(p[1] + oy)}`).join('L')}Z`).join('');
  const foldD = [...segs.filter((e) => e.n > 1).map((e) => [e.a, e.b] as [Pt, Pt]), ...base.folds]
    .map(([a, b]) => `M${r2(a[0] + ox)} ${r2(a[1] + oy)}L${r2(b[0] + ox)} ${r2(b[1] + oy)}`).join('');
  return { ...base, W: maxX - minX + 2 * M, H: maxY - minY + 2 * M + 14, ox, oy, cut, cutLoops: ls.length, foldD, kindName: FB_KINDS.find((k) => k.id === spec.kind)!.name };
}

export function ctxOf(spec: FbSpec, data: FbData, logo?: string): Ctx {
  return { look: fbLook(spec.look), pal: fbPalette(spec.palette), font: fbFont(spec.font), data, logo };
}
export function artFor(role: Role, w: number, h: number, c: Ctx): Art {
  if (role === 'hero') return heroArt(w, h, c);
  if (role === 'band') return bandArt(w, h, c);
  if (role === 'bandSlot') return bandArt(w, h, c, 15); // hộp cơm: chừa 15mm trên cho lưỡi gài + khe
  if (role === 'side') return sideArt(w, h, c);
  if (role === 'back') return backArt(w, h, c);
  if (role === 'tuck') return plainArt(w, h, c);
  return plainArt(w, h, c);
}

const CUT = '#E6007E', FOLD = '#009FE3';

// Dàn khuôn bế: preview = hiện màu kraft dưới nền (bản in kraft KHÔNG in nền); labels = chú thích
export function FoodboxDieline({ spec, data, logo, preview = false, style }: { spec: FbSpec; data: FbData; logo?: string; preview?: boolean; style?: CSSProperties }) {
  const die = fbDieline(spec);
  const c = ctxOf(spec, data, logo);
  const [uid] = useState(() => `fbd${++clipSeq}`);
  const s = fbSize(spec.size);
  const sh = (p: Poly) => p.pts.map((q) => `${r2(q[0] + die.ox)},${r2(q[1] + die.oy)}`).join(' ');
  const shapes: ReactNode[] = die.polys.map((p, i) => <polygon key={i} points={sh(p)} />);
  const boardTxt = spec.kind === 'pizza' ? 'Carton sóng E' : c.pal.kraft ? 'Giấy kraft chống dầu' : 'Giấy Ivory tráng PE';
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${r2(die.W)} ${r2(die.H)}`} width={`${r2(die.W)}mm`} height={`${r2(die.H)}mm`} style={style} data-testid="fb-dieline">
      <defs>
        {die.panels.map((pn, i) => (
          <clipPath key={i} id={`${uid}-p${i}`}>
            {pn.clip ? <polygon points={pn.clip.map((q) => `${r2(q[0] + die.ox)},${r2(q[1] + die.oy)}`).join(' ')} /> : <rect x={pn.x + die.ox} y={pn.y + die.oy} width={pn.w} height={pn.h} />}
          </clipPath>
        ))}
      </defs>
      <rect x={0} y={0} width={die.W} height={die.H} fill="#FFFFFF" />
      {preview && c.pal.kraft && <g fill={KRAFT} opacity={0.55}>{shapes}</g>}
      <g id="In">
        {!c.pal.kraft && <g fill={c.pal.bg} stroke={c.pal.bg} strokeWidth={FB_BLEED * 2} strokeLinejoin="miter">{shapes}</g>}
        {die.panels.map((pn, i) => {
          const aw = pn.rot === 90 || pn.rot === -90 ? pn.h : pn.w, ah = pn.rot === 90 || pn.rot === -90 ? pn.w : pn.h;
          const art = artFor(pn.role, aw, ah, c);
          const cx = pn.x + die.ox + pn.w / 2, cy = pn.y + die.oy + pn.h / 2;
          return (
            <g key={i} clipPath={`url(#${uid}-p${i})`} data-panel={pn.role}>
              <rect data-panel-rect="1" x={pn.x + die.ox} y={pn.y + die.oy} width={pn.w} height={pn.h} fill="none" />
              <g transform={`translate(${r2(cx)} ${r2(cy)}) rotate(${pn.rot}) translate(${r2(-aw / 2)} ${r2(-ah / 2)})`}>
                <ArtG art={art} />
              </g>
            </g>
          );
        })}
      </g>
      <g id="Fold" fill="none" stroke={FOLD} strokeWidth={0.35} strokeDasharray="3 2"><path d={die.foldD} /></g>
      <g id="CutContour" fill="none" stroke={CUT} strokeWidth={0.35}>
        <path d={die.cut} data-cut="outer" />
        {die.holes && <path d={die.holes} transform={`translate(${r2(die.ox)} ${r2(die.oy)})`} data-cut="holes" />}
      </g>
      <g data-legend="1" fontFamily={`"${BODY}"`} fontWeight={600} fontSize={3.4} fill="#475569">
        <text x={12} y={die.H - 10}>{`${die.kindName} ${s.w}×${s.d}×${s.h}mm · ${boardTxt} · lề in ${FB_BLEED}mm`}</text>
        {c.pal.kraft && <text x={90} y={die.H - 4}>giấy kraft: không in nền</text>}
        <path d={`M12 ${r2(die.H - 5.2)}h10`} stroke={CUT} strokeWidth={0.5} />
        <text x={25} y={die.H - 4}>đường cắt</text>
        <path d={`M52 ${r2(die.H - 5.2)}h10`} stroke={FOLD} strokeWidth={0.5} strokeDasharray="3 2" />
        <text x={65} y={die.H - 4}>đường gấp</text>
      </g>
    </svg>
  );
}

// thumbnail mẫu: mặt nắp
export function HeroThumb({ spec, data, logo, style }: { spec: FbSpec; data: FbData; logo?: string; style?: CSSProperties }) {
  const w = 160, h = 120; // mọi loại hộp: thumbnail = mặt nắp chuẩn 4:3 (nhận diện mẫu)
  const art = heroArt(w, h, ctxOf(spec, data, logo));
  const pal = fbPalette(spec.palette);
  return (
    <svg viewBox={`0 0 ${r2(w)} ${r2(h)}`} style={style} preserveAspectRatio="xMidYMid meet">
      {pal.kraft && <rect width={w} height={h} fill={KRAFT} />}
      <ArtG art={art} />
    </svg>
  );
}
