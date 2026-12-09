'use client';
// Biển báo · biển chỉ dẫn nội bộ: 1 engine SVG (đơn vị mm) = LOẠI BIỂN × PHONG CÁCH × KHỔ × VẬT LIỆU.
// Pictogram vẽ bằng code (hình người tối giản kiểu ISO, KHÔNG chép thương hiệu nào). Chữ đo bằng canvas (font thật)
// → tự co / xuống dòng cho vừa vùng an toàn (tránh ốc pát). Biển an toàn giữ màu quy ước: thoát hiểm xanh lá,
// PCCC đỏ, cấm = vòng đỏ gạch chéo.
// Chế độ vẽ:
//  - 'preview': xem trước (giả vật liệu: mica bóng, alu, decal dạ quang, nắp ốc pát)
//  - 'tex'    : nguồn texture 3D (không lề xén, không ốc)
//  - 'print'  : FILE IN–CẮT đúng khổ + lề xén: lớp In, CutContour (đường cắt), Khoan (lỗ ốc / lỗ treo)
//  - 'pdf'    : chỉ lớp In + lề xén (PDF in, vạch cắt do svgsToPrintPdf vẽ)

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { qrPath } from './flyer-qr';

export const SB_BLEED_MM = 3;
export type SBMode = 'preview' | 'tex' | 'print' | 'pdf';
export type SBMaterial = 'mica' | 'alu' | 'glow' | 'flag';
export type SBArrow = 'trái' | 'phải' | 'lên' | 'xuống';

export interface SBSize { id: string; name: string; wMm: number; hMm: number }
export const SB_SIZES: SBSize[] = [
  { id: '20x20', name: '20 × 20 cm', wMm: 200, hMm: 200 },
  { id: '30x15', name: '30 × 15 cm', wMm: 300, hMm: 150 },
  { id: '30x20', name: '30 × 20 cm', wMm: 300, hMm: 200 },
  { id: '15x15', name: '15 × 15 cm', wMm: 150, hMm: 150 },
];
export const sbSize = (id: string) => SB_SIZES.find((s) => s.id === id) || SB_SIZES[0];

export const SB_MATERIALS: { id: SBMaterial; name: string; note: string }[] = [
  { id: 'mica', name: 'Mica in UV', note: 'Mica 3mm in UV, bóng — gắn 4 ốc pát inox' },
  { id: 'alu', name: 'Alu in UV', note: 'Tấm alu 3mm in UV, mờ — gắn ốc pát hoặc băng keo 2 mặt' },
  { id: 'glow', name: 'Decal dạ quang', note: 'Phát sáng xanh khi mất điện — hợp biển thoát hiểm, dán trực tiếp' },
  { id: 'flag', name: 'Treo cờ 2 mặt', note: 'Biển vuông góc tường, in 2 mặt, nhìn từ xa trong hành lang' },
];
export const sbMaterial = (id: string) => SB_MATERIALS.find((m) => m.id === id) || SB_MATERIALS[0];

// ---------- phong cách ----------
export interface SBStyle {
  id: string; name: string; group: string;
  bg: string; fg: string; sub: string; pic: string; accent: string;
  tile?: string; tileFg?: string; tileShape?: 'round' | 'circle';
  border: 'none' | 'line' | 'double' | 'dashed' | 'tile' | 'retro' | 'cute' | 'brush' | 'bold'; borderColor: string;
  acc2?: string; acc3?: string; pad?: number; // pad: lề an toàn cộng thêm cho viền hoạ tiết dày
  title: { family: string; weight: number; upper: boolean; track: number };
  body: { family: string; weight: number };
  radius: number;
}
const BVP = 'Be Vietnam Pro';
export const SB_STYLES: SBStyle[] = [
  { id: 'office', name: 'Văn phòng tối giản', group: 'Văn phòng', bg: '#FFFFFF', fg: '#1B2B4B', sub: '#5B6B85', pic: '#1B2B4B', accent: '#2F6FED', border: 'line', borderColor: '#CFD6E2',
    title: { family: BVP, weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 4 },
  { id: 'office-dark', name: 'Văn phòng tối', group: 'Văn phòng', bg: '#23272E', fg: '#FFFFFF', sub: '#B9C0CB', pic: '#FFFFFF', accent: '#F2B33D', border: 'none', borderColor: '#3A404A',
    title: { family: 'Montserrat', weight: 800, upper: true, track: 0.04 }, body: { family: BVP, weight: 600 }, radius: 4 },
  { id: 'hotel', name: 'Khách sạn đen vàng', group: 'Khách sạn', bg: '#141414', fg: '#E3C98A', sub: '#B7A375', pic: '#DDBF73', accent: '#DDBF73', border: 'double', borderColor: '#B8975A',
    title: { family: 'Cormorant Garamond', weight: 700, upper: true, track: 0.08 }, body: { family: BVP, weight: 600 }, radius: 2 },
  { id: 'hotel-navy', name: 'Khách sạn navy vàng', group: 'Khách sạn', bg: '#16233F', fg: '#EBD49A', sub: '#B9AE8C', pic: '#E2C27A', accent: '#E2C27A', border: 'double', borderColor: '#B89A5E',
    title: { family: 'Cormorant Garamond', weight: 700, upper: true, track: 0.08 }, body: { family: BVP, weight: 600 }, radius: 2 },
  { id: 'cafe', name: 'Cà phê kraft', group: 'Cà phê', bg: '#C9A375', fg: '#3A2515', sub: '#5A3E28', pic: '#3A2515', accent: '#3A2515', tile: '#F1E3CC', tileFg: '#3A2515', tileShape: 'circle', border: 'dashed', borderColor: '#5A3E28',
    title: { family: 'Baloo 2', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 9 },
  { id: 'cafe-green', name: 'Cà phê xanh rêu', group: 'Cà phê', bg: '#22402F', fg: '#F2E7CF', sub: '#C9BFA6', pic: '#F2E7CF', accent: '#E5B85C', tile: '#2F5640', tileFg: '#F2E7CF', tileShape: 'circle', border: 'dashed', borderColor: '#8FA28F',
    title: { family: 'Baloo 2', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 9 },
  { id: 'clinic', name: 'Bệnh viện xanh ngọc', group: 'Y tế', bg: '#FFFFFF', fg: '#0F3D48', sub: '#4A6B73', pic: '#FFFFFF', accent: '#0E8C8C', tile: '#0E8C8C', tileFg: '#FFFFFF', tileShape: 'round', border: 'none', borderColor: '#D3E5E6',
    title: { family: 'Montserrat', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 6 },
  { id: 'clinic-blue', name: 'Phòng khám xanh dương', group: 'Y tế', bg: '#F5F9FF', fg: '#0E2E5C', sub: '#4A5F80', pic: '#FFFFFF', accent: '#1E64C8', tile: '#1E64C8', tileFg: '#FFFFFF', tileShape: 'round', border: 'none', borderColor: '#D6E2F3',
    title: { family: 'Montserrat', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 6 },
  { id: 'tile-blue', name: 'Gạch bông xanh', group: 'Đông Dương', bg: '#F7F3EA', fg: '#1B2433', sub: '#5B6475', pic: '#1F4E8C', accent: '#1F4E8C', tile: '#1F4E8C', tileFg: '#FFFFFF', tileShape: 'round', border: 'tile', borderColor: '#1F4E8C', pad: 6,
    title: { family: 'Playfair Display', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 2 },
  { id: 'tile-red', name: 'Gạch bông đỏ', group: 'Đông Dương', bg: '#FBF5EC', fg: '#2A1814', sub: '#6E5650', pic: '#B03A2E', accent: '#B03A2E', tile: '#B03A2E', tileFg: '#FFFFFF', tileShape: 'round', border: 'tile', borderColor: '#B03A2E', pad: 6,
    title: { family: 'Playfair Display', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 2 },
  { id: 'retro', name: 'Retro 70s cam', group: 'Retro', bg: '#F4E9D3', fg: '#3A2418', sub: '#7A5A44', pic: '#3A2418', accent: '#E0662B', acc2: '#E8A928', acc3: '#7A3B1E', tile: '#E0662B', tileFg: '#FFF6EA', tileShape: 'circle', border: 'retro', borderColor: '#3A2418', pad: 3,
    title: { family: 'Bungee', weight: 400, upper: true, track: 0 }, body: { family: BVP, weight: 600 }, radius: 10 },
  { id: 'retro-teal', name: 'Retro 70s ngọc', group: 'Retro', bg: '#F3EBD8', fg: '#1F2E2E', sub: '#5B6B66', pic: '#1F2E2E', accent: '#E36A3A', acc2: '#F2B33D', acc3: '#2F7A78', tile: '#2F7A78', tileFg: '#FFF6EA', tileShape: 'circle', border: 'retro', borderColor: '#1F2E2E', pad: 3,
    title: { family: 'Bungee', weight: 400, upper: true, track: 0 }, body: { family: BVP, weight: 600 }, radius: 10 },
  { id: 'cute-pink', name: 'Dễ thương hồng', group: 'Dễ thương', bg: '#FFF1F4', fg: '#4A2B3A', sub: '#8A6676', pic: '#4A2B3A', accent: '#F27BA0', acc2: '#FFC94A', acc3: '#7CC6E8', tile: '#F27BA0', tileFg: '#FFFFFF', tileShape: 'circle', border: 'cute', borderColor: '#F27BA0',
    title: { family: 'Baloo 2', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 14 },
  { id: 'cute-mint', name: 'Dễ thương bạc hà', group: 'Dễ thương', bg: '#EEFAF5', fg: '#1F3B35', sub: '#5E7E76', pic: '#1F3B35', accent: '#36B391', acc2: '#FFB86B', acc3: '#9C8CF0', tile: '#36B391', tileFg: '#FFFFFF', tileShape: 'circle', border: 'cute', borderColor: '#36B391',
    title: { family: 'Baloo 2', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 14 },
  { id: 'zen', name: 'Thiền · giấy dó', group: 'Thiền · Spa', bg: '#F4ECDD', fg: '#1E1A16', sub: '#6B5E50', pic: '#1E1A16', accent: '#A8262B', border: 'brush', borderColor: '#1E1A16', pad: 3,
    title: { family: 'Mansalva', weight: 400, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 3 },
  { id: 'zen-dark', name: 'Spa tối · mực', group: 'Thiền · Spa', bg: '#1F1D1A', fg: '#EFE6D2', sub: '#B8AD98', pic: '#EFE6D2', accent: '#C0392B', border: 'brush', borderColor: '#EFE6D2', pad: 3,
    title: { family: 'Mansalva', weight: 400, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 3 },
  { id: 'industrial', name: 'Công nghiệp vàng', group: 'Công nghiệp', bg: '#FFD21F', fg: '#111111', sub: '#222222', pic: '#111111', accent: '#111111', border: 'bold', borderColor: '#111111', pad: 5,
    title: { family: 'Montserrat', weight: 800, upper: true, track: 0.02 }, body: { family: BVP, weight: 600 }, radius: 1 },
  { id: 'industrial-dark', name: 'Xưởng tối', group: 'Công nghiệp', bg: '#1A1A1A', fg: '#FFD21F', sub: '#E8E2C8', pic: '#FFD21F', accent: '#FFD21F', border: 'bold', borderColor: '#FFD21F', pad: 5,
    title: { family: 'Montserrat', weight: 800, upper: true, track: 0.02 }, body: { family: BVP, weight: 600 }, radius: 1 },
  { id: 'tile-green', name: 'Gạch bông xanh lá', group: 'Đông Dương', bg: '#F5F2E8', fg: '#1C2A22', sub: '#56655C', pic: '#2E6B4F', accent: '#2E6B4F', tile: '#2E6B4F', tileFg: '#FFFFFF', tileShape: 'round', border: 'tile', borderColor: '#2E6B4F', pad: 6,
    title: { family: 'Playfair Display', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 2 },
  { id: 'cute-lavender', name: 'Dễ thương tím', group: 'Dễ thương', bg: '#F5F0FF', fg: '#352A52', sub: '#6E6390', pic: '#352A52', accent: '#8E6FE0', acc2: '#FFB86B', acc3: '#F27BA0', tile: '#8E6FE0', tileFg: '#FFFFFF', tileShape: 'circle', border: 'cute', borderColor: '#8E6FE0',
    title: { family: 'Baloo 2', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 14 },
  { id: 'cafe-terra', name: 'Cà phê đất nung', group: 'Cà phê', bg: '#B5573A', fg: '#FFF3E6', sub: '#F4D9C6', pic: '#FFF3E6', accent: '#FFE0A3', tile: '#8E3F28', tileFg: '#FFF3E6', tileShape: 'circle', border: 'dashed', borderColor: '#F4D9C6',
    title: { family: 'Baloo 2', weight: 800, upper: false, track: 0 }, body: { family: BVP, weight: 600 }, radius: 9 },
  { id: 'hotel-wine', name: 'Sang trọng đỏ rượu', group: 'Khách sạn', bg: '#4A1420', fg: '#EED7A1', sub: '#C9AE84', pic: '#E7C987', accent: '#E7C987', border: 'double', borderColor: '#C2A064',
    title: { family: 'Cormorant Garamond', weight: 700, upper: true, track: 0.08 }, body: { family: BVP, weight: 600 }, radius: 2 },
];
export const sbStyle = (id: string) => SB_STYLES.find((s) => s.id === id) || SB_STYLES[0];
// chỉ font có TTF ở /public/fonts → file in outline được
export const SB_FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;800&family=Montserrat:wght@800&family=Cormorant+Garamond:wght@700&family=Baloo+2:wght@800&family=Playfair+Display:wght@800&family=Bungee&family=Mansalva&display=swap');`;

export function useSBFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-sb-fonts') as HTMLLinkElement | null;
    const sheet = new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) {
        link = document.createElement('link'); link.id = 'mivy-sb-fonts'; link.rel = 'stylesheet';
        link.href = SB_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link);
      }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    const probe = [`800 60px "${BVP}"`, `600 40px "${BVP}"`, '800 60px "Montserrat"', '700 60px "Cormorant Garamond"', '800 60px "Baloo 2"', '800 60px "Playfair Display"', '400 60px "Bungee"', '400 60px "Mansalva"'];
    sheet.then(() => Promise.all(probe.map((p) => document.fonts.load(p, 'ẮÂÊÔƠƯĐ ỐẾỀẦ ăâêôơưđ Aa 0123')))).catch(() => null).then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

// ---------- loại biển ----------
export type SBKind = 'info' | 'exit' | 'fire' | 'prohibit';
export type SBPic = 'man' | 'woman' | 'mw' | 'run' | 'nosmoke' | 'fire' | 'camera' | 'wifi' | 'arrow' | 'quiet' | 'wash' | 'staff' | 'shoes' | 'clock' | 'none';
export interface SBSign { id: string; name: string; pic: SBPic; kind: SBKind; title: string; en: string; sub?: string; number?: string; ssid?: string; pass?: string; arrow?: SBArrow }
export const SB_SIGNS: SBSign[] = [
  { id: 'wc', name: 'WC chung', pic: 'mw', kind: 'info', title: 'Nhà vệ sinh', en: 'Toilet' },
  { id: 'wc-nam', name: 'WC nam', pic: 'man', kind: 'info', title: 'Nhà vệ sinh nam', en: 'Men' },
  { id: 'wc-nu', name: 'WC nữ', pic: 'woman', kind: 'info', title: 'Nhà vệ sinh nữ', en: 'Women' },
  { id: 'exit', name: 'Lối thoát hiểm', pic: 'run', kind: 'exit', title: 'Lối thoát hiểm', en: 'EXIT', arrow: 'phải' },
  { id: 'nosmoke', name: 'Cấm hút thuốc', pic: 'nosmoke', kind: 'prohibit', title: 'Cấm hút thuốc', en: 'No smoking' },
  { id: 'fire', name: 'Bình chữa cháy', pic: 'fire', kind: 'fire', title: 'Bình chữa cháy', en: 'Fire extinguisher' },
  { id: 'camera', name: 'Khu vực camera', pic: 'camera', kind: 'info', title: 'Khu vực có camera giám sát', en: 'CCTV in operation' },
  { id: 'wifi', name: 'Wifi', pic: 'wifi', kind: 'info', title: 'Wifi miễn phí', en: 'Free Wi-Fi', ssid: 'AnKhang_Guest', pass: 'xinchao2027' },
  { id: 'direction', name: 'Chỉ hướng', pic: 'arrow', kind: 'info', title: 'Chỉ dẫn', en: 'Directions', sub: 'Phòng họp | trái | Meeting room\nLễ tân | phải | Reception\nThang máy | lên | Elevator' },
  { id: 'quiet', name: 'Giữ im lặng', pic: 'quiet', kind: 'info', title: 'Vui lòng giữ im lặng', en: 'Please keep quiet' },
  { id: 'wash', name: 'Rửa tay', pic: 'wash', kind: 'info', title: 'Vui lòng rửa tay', en: 'Please wash your hands' },
  { id: 'staff', name: 'Khu vực nhân viên', pic: 'staff', kind: 'info', title: 'Khu vực nhân viên', en: 'Staff only' },
  { id: 'shoes', name: 'Cởi giày', pic: 'shoes', kind: 'info', title: 'Vui lòng cởi giày', en: 'Please remove your shoes' },
  { id: 'hours', name: 'Giờ mở cửa', pic: 'clock', kind: 'info', title: 'Giờ mở cửa', en: 'Opening hours', sub: 'Thứ 2 – Thứ 6 | 8:00 – 21:00\nThứ 7 – Chủ nhật | 7:00 – 22:00' },
  { id: 'room', name: 'Số phòng · tầng', pic: 'none', kind: 'info', title: 'Phòng họp', en: 'Meeting room', number: '201' },
];
export const sbSign = (id: string) => SB_SIGNS.find((s) => s.id === id) || SB_SIGNS[0];

/** dữ liệu khách sửa cho từng biển (đè lên mặc định) */
export type SBEdit = Partial<Pick<SBSign, 'title' | 'en' | 'sub' | 'number' | 'ssid' | 'pass' | 'arrow'>>;
export type SBData = Record<string, SBEdit>;
export const signData = (id: string, data: SBData): SBSign => ({ ...sbSign(id), ...(data[id] || {}) });

export interface SBSpec { style: string; size: string; material: SBMaterial; sign: string; bilingual: boolean; set: string[] }
export interface SBTemplate { id: string; name: string; spec: Omit<SBSpec, 'set' | 'bilingual'> }
const T = (id: string, name: string, style: string, sign: string, size: string, material: SBMaterial): SBTemplate => ({ id, name, spec: { style, sign, size, material } });
export const SB_TEMPLATES: SBTemplate[] = [
  T('office-wc', 'Văn phòng · WC', 'office', 'wc', '20x20', 'mica'),
  T('office-dark-room', 'Văn phòng tối · Phòng họp', 'office-dark', 'room', '30x15', 'alu'),
  T('hotel-wc', 'Khách sạn đen vàng · WC', 'hotel', 'wc', '15x15', 'mica'),
  T('hotel-dir', 'Khách sạn navy · Chỉ hướng', 'hotel-navy', 'direction', '30x20', 'mica'),
  T('cafe-wifi', 'Cà phê kraft · Wifi', 'cafe', 'wifi', '20x20', 'mica'),
  T('cafe-hours', 'Cà phê xanh · Giờ mở cửa', 'cafe-green', 'hours', '30x20', 'alu'),
  T('clinic-wash', 'Bệnh viện · Rửa tay', 'clinic', 'wash', '20x20', 'alu'),
  T('clinic-quiet', 'Phòng khám · Giữ im lặng', 'clinic-blue', 'quiet', '30x15', 'mica'),
  T('exit-glow', 'Lối thoát hiểm dạ quang', 'office', 'exit', '30x15', 'glow'),
  T('nosmoke', 'Cấm hút thuốc', 'office', 'nosmoke', '20x20', 'mica'),
  T('flag-wc', 'Treo cờ 2 mặt · WC', 'office', 'wc', '15x15', 'flag'),
  T('homestay-shoes', 'Homestay · Cởi giày', 'cafe', 'shoes', '30x15', 'mica'),
  T('office-dark-wc', 'Văn phòng tối · WC', 'office-dark', 'wc', '20x20', 'mica'),
  T('office-staff', 'Văn phòng · Phòng nhân viên', 'office', 'staff', '30x15', 'mica'),
  T('office-camera', 'Văn phòng · Camera giám sát', 'office-dark', 'camera', '20x20', 'alu'),
  T('office-fire', 'Bình chữa cháy', 'office', 'fire', '20x20', 'glow'),
  T('hotel-room', 'Khách sạn · Số phòng', 'hotel', 'room', '30x15', 'mica'),
  T('hotel-navy-wifi', 'Khách sạn navy · Wifi', 'hotel-navy', 'wifi', '20x20', 'mica'),
  T('hotel-quiet', 'Khách sạn · Giữ im lặng', 'hotel', 'quiet', '30x15', 'alu'),
  T('cafe-wc', 'Cà phê kraft · WC', 'cafe', 'wc', '15x15', 'flag'),
  T('cafe-green-shoes', 'Cà phê xanh · Cởi giày', 'cafe-green', 'shoes', '30x15', 'mica'),
  T('cafe-dir', 'Cà phê · Chỉ hướng', 'cafe', 'direction', '30x20', 'mica'),
  T('clinic-blue-wc', 'Phòng khám · WC', 'clinic-blue', 'wc', '20x20', 'mica'),
  T('clinic-staff', 'Bệnh viện · Khu nhân viên', 'clinic', 'staff', '30x15', 'alu'),
  T('clinic-hours', 'Phòng khám · Giờ làm việc', 'clinic-blue', 'hours', '30x20', 'mica'),
  T('hotel-navy-exit', 'Khách sạn · Thoát hiểm', 'hotel-navy', 'exit', '30x15', 'glow'),
  T('dd-wc', 'Đông Dương · WC', 'tile-blue', 'wc', '20x20', 'mica'),
  T('dd-hours', 'Đông Dương đỏ · Giờ mở cửa', 'tile-red', 'hours', '30x20', 'alu'),
  T('retro-wifi', 'Retro · Wifi', 'retro', 'wifi', '20x20', 'mica'),
  T('retro-dir', 'Retro ngọc · Chỉ hướng', 'retro-teal', 'direction', '30x20', 'mica'),
  T('cute-wc', 'Dễ thương · WC', 'cute-pink', 'wc', '15x15', 'mica'),
  T('cute-shoes', 'Dễ thương · Cởi giày', 'cute-mint', 'shoes', '30x15', 'alu'),
  T('zen-quiet', 'Thiền · Giữ im lặng', 'zen', 'quiet', '30x15', 'mica'),
  T('zen-room', 'Spa tối · Số phòng', 'zen-dark', 'room', '30x15', 'mica'),
  T('ind-staff', 'Công nghiệp · Khu nhân viên', 'industrial', 'staff', '30x15', 'alu'),
  T('ind-nosmoke', 'Xưởng tối · Cấm hút thuốc', 'industrial-dark', 'nosmoke', '20x20', 'alu'),
  T('dd-wifi', 'Gạch bông · Wifi', 'tile-blue', 'wifi', '20x20', 'mica'),
  T('retro-hours', 'Retro · Giờ mở cửa', 'retro', 'hours', '30x20', 'alu'),
  T('cute-wifi', 'Dễ thương · Wifi', 'cute-pink', 'wifi', '20x20', 'mica'),
  T('zen-wc', 'Spa · Nhà vệ sinh', 'zen', 'wc', '15x15', 'mica'),
  T('dd-red-shoes', 'Gạch bông đỏ · Cởi giày', 'tile-red', 'shoes', '30x15', 'mica'),
  T('retro-teal-wc', 'Retro ngọc · WC', 'retro-teal', 'wc', '20x20', 'mica'),
  T('cute-mint-hours', 'Dễ thương mint · Giờ mở cửa', 'cute-mint', 'hours', '30x20', 'mica'),
  T('zen-dark-wifi', 'Spa tối · Wifi', 'zen-dark', 'wifi', '20x20', 'alu'),
  T('m60-wifi', 'Gạch bông lá · Wifi', 'tile-green', 'wifi', '20x20', 'mica'),
  T('m60-hours', 'Gạch bông lá · Giờ mở cửa', 'tile-green', 'hours', '30x20', 'alu'),
  T('m60-camera', 'Gạch bông lá · Camera', 'tile-green', 'camera', '20x20', 'mica'),
  T('m60-wc', 'Dễ thương tím · WC', 'cute-lavender', 'wc', '15x15', 'mica'),
  T('m60-hours2', 'Dễ thương tím · Giờ mở cửa', 'cute-lavender', 'hours', '30x20', 'mica'),
  T('m60-wifi2', 'Dễ thương tím · Wifi', 'cute-lavender', 'wifi', '20x20', 'mica'),
  T('m60-wifi3', 'Đất nung · Wifi', 'cafe-terra', 'wifi', '20x20', 'mica'),
  T('m60-hours3', 'Đất nung · Giờ mở cửa', 'cafe-terra', 'hours', '30x20', 'alu'),
  T('m60-dir', 'Đất nung · Chỉ hướng', 'cafe-terra', 'direction', '30x20', 'mica'),
  T('m60-wc2', 'Đỏ rượu · WC', 'hotel-wine', 'wc', '15x15', 'mica'),
  T('m60-staff', 'Đỏ rượu · Nhân viên', 'hotel-wine', 'staff', '30x15', 'alu'),
  T('m60-wifi4', 'Đỏ rượu · Wifi', 'hotel-wine', 'wifi', '20x20', 'mica'),
  T('m60-camera2', 'Retro · Camera', 'retro', 'camera', '20x20', 'mica'),
  T('m60-nosmoke', 'Dễ thương hồng · Cấm hút thuốc', 'cute-pink', 'nosmoke', '20x20', 'mica'),
  T('m60-staff2', 'Cà phê xanh · Nhân viên', 'cafe-green', 'staff', '30x15', 'mica'),
  T('m60-camera3', 'Xưởng tối · Camera', 'industrial-dark', 'camera', '20x20', 'alu'),
  T('m76-quiet-cafe-1', 'Giữ im lặng · Cà phê kraft', 'cafe', 'quiet', '30x15', 'alu'),
  T('m76-nosmoke-retro-2', 'Cấm hút thuốc · Retro 70s cam', 'retro', 'nosmoke', '20x20', 'alu'),
  T('m76-exit-cute-mint-3', 'Lối thoát hiểm · Dễ thương bạc hà', 'cute-mint', 'exit', '30x15', 'glow'),
  T('m76-fire-zen-dark-4', 'Bình chữa cháy · Spa tối · mực', 'zen-dark', 'fire', '20x20', 'glow'),
  T('m76-shoes-office-5', 'Cởi giày · Văn phòng tối giản', 'office', 'shoes', '30x15', 'mica'),
  T('m76-wash-cafe-terra-6', 'Rửa tay · Cà phê đất nung', 'cafe-terra', 'wash', '20x20', 'alu'),
  T('m76-wc-clinic-7', 'WC chung · Bệnh viện xanh ngọc', 'clinic', 'wc', '15x15', 'mica'),
  T('m76-camera-zen-8', 'Khu vực camera · Thiền · giấy dó', 'zen', 'camera', '20x20', 'mica'),
  T('m76-hours-clinic-9', 'Giờ mở cửa · Bệnh viện xanh ngọc', 'clinic', 'hours', '30x20', 'mica'),
  T('m76-room-tile-green-10', 'Số phòng · tầng · Gạch bông xanh lá', 'tile-green', 'room', '30x15', 'alu'),
  T('m76-direction-zen-11', 'Chỉ hướng · Thiền · giấy dó', 'zen', 'direction', '30x20', 'mica'),
  T('m76-staff-retro-12', 'Khu vực nhân viên · Retro 70s cam', 'retro', 'staff', '30x15', 'alu'),
  T('m76-wifi-retro-teal-13', 'Wifi · Retro 70s ngọc', 'retro-teal', 'wifi', '20x20', 'mica'),
  T('m76-quiet-retro-teal-14', 'Giữ im lặng · Retro 70s ngọc', 'retro-teal', 'quiet', '30x15', 'mica'),
  T('m76-nosmoke-zen-15', 'Cấm hút thuốc · Thiền · giấy dó', 'zen', 'nosmoke', '20x20', 'mica'),
  T('m76-exit-cute-pink-16', 'Lối thoát hiểm · Dễ thương hồng', 'cute-pink', 'exit', '30x15', 'glow'),
  T('m92-nosmoke-retro-2-industrial-1', 'Cấm hút thuốc · Công nghiệp vàng', 'industrial', 'nosmoke', '20x20', 'alu'),
  T('m92-dd-red-shoes-cute-mint-2', 'Dễ thương bạc hà · Cởi giày', 'cute-mint', 'shoes', '30x15', 'mica'),
  T('m92-nosmoke-retro-2-zen-dark-3', 'Cấm hút thuốc · Spa tối · mực', 'zen-dark', 'nosmoke', '20x20', 'alu'),
  T('m92-exit-cute-pink-16-cafe-terra-4', 'Lối thoát hiểm · Cà phê đất nung', 'cafe-terra', 'exit', '30x15', 'glow'),
  T('m92-wc-cafe-terra-5', 'Cà phê đất nung · WC', 'cafe-terra', 'wc', '15x15', 'mica'),
  T('m92-hours2-office-6', 'Văn phòng tối giản · Giờ mở cửa', 'office', 'hours', '30x20', 'mica'),
  T('m92-office-dark-room-retro-7', 'Retro 70s cam · Phòng họp', 'retro', 'room', '30x15', 'alu'),
  T('m92-exit-cute-pink-16-zen-8', 'Lối thoát hiểm · Thiền · giấy dó', 'zen', 'exit', '30x15', 'glow'),
  T('m92-wifi-retro-teal-13-zen-dark-9', 'Wifi · Spa tối · mực', 'zen-dark', 'wifi', '20x20', 'mica'),
  T('m92-wc-clinic-7-cafe-green-10', 'WC chung · Cà phê xanh rêu', 'cafe-green', 'wc', '15x15', 'mica'),
  T('m92-exit-cute-mint-3-industrial-11', 'Lối thoát hiểm · Công nghiệp vàng', 'industrial', 'exit', '30x15', 'glow'),
  T('m92-direction-zen-11-tile-red-12', 'Chỉ hướng · Gạch bông đỏ', 'tile-red', 'direction', '30x20', 'mica'),
  T('m92-nosmoke-retro-2-hotel-13', 'Cấm hút thuốc · Khách sạn đen vàng', 'hotel', 'nosmoke', '20x20', 'alu'),
  T('m92-fire-zen-dark-4-industrial-14', 'Bình chữa cháy · Công nghiệp vàng', 'industrial', 'fire', '20x20', 'glow'),
  T('m92-wash-cafe-terra-6-retro-teal-15', 'Rửa tay · Retro 70s ngọc', 'retro-teal', 'wash', '20x20', 'alu'),
  T('m92-quiet-cafe-1-cute-mint-16', 'Giữ im lặng · Dễ thương bạc hà', 'cute-mint', 'quiet', '30x15', 'alu'),
  T('m108-direction-zen-11-tile-red-12-retro-1', 'Chỉ hướng · Retro 70s cam', 'retro', 'direction', '30x20', 'mica'),
  T('m108-wc-clinic-7-tile-green-2', 'WC chung · Gạch bông xanh lá', 'tile-green', 'wc', '15x15', 'mica'),
  T('m108-exit-cute-mint-3-cafe-green-3', 'Lối thoát hiểm · Cà phê xanh rêu', 'cafe-green', 'exit', '30x15', 'glow'),
  T('m108-office-dark-room-clinic-4', 'Bệnh viện xanh ngọc · Phòng họp', 'clinic', 'room', '30x15', 'alu'),
  T('m108-exit-cute-mint-3-industrial-11-clinic-blue-5', 'Lối thoát hiểm · Phòng khám xanh dương', 'clinic-blue', 'exit', '30x15', 'glow'),
  T('m108-nosmoke-retro-2-industrial-1-cafe-terra-6', 'Cấm hút thuốc · Cà phê đất nung', 'cafe-terra', 'nosmoke', '20x20', 'alu'),
  T('m108-exit-cute-mint-3-office-dark-7', 'Lối thoát hiểm · Văn phòng tối', 'office-dark', 'exit', '30x15', 'glow'),
  T('m108-hotel-wc-retro-teal-8', 'Retro 70s ngọc · WC', 'retro-teal', 'wc', '15x15', 'mica'),
  T('m108-wc-clinic-7-office-dark-9', 'WC chung · Văn phòng tối', 'office-dark', 'wc', '15x15', 'mica'),
  T('m108-nosmoke-retro-2-industrial-1-cute-pink-10', 'Cấm hút thuốc · Dễ thương hồng', 'cute-pink', 'nosmoke', '20x20', 'alu'),
  T('m108-nosmoke-retro-2-zen-dark-3-office-11', 'Cấm hút thuốc · Văn phòng tối giản', 'office', 'nosmoke', '20x20', 'alu'),
  T('m108-hours-clinic-9-retro-teal-12', 'Giờ mở cửa · Retro 70s ngọc', 'retro-teal', 'hours', '30x20', 'mica'),
  T('m108-direction-zen-11-tile-green-13', 'Chỉ hướng · Gạch bông xanh lá', 'tile-green', 'direction', '30x20', 'mica'),
  T('m108-direction-zen-11-zen-dark-14', 'Chỉ hướng · Spa tối · mực', 'zen-dark', 'direction', '30x20', 'mica'),
  T('m108-cafe-wc-cute-mint-15', 'Dễ thương bạc hà · WC', 'cute-mint', 'wc', '15x15', 'flag'),
  T('m108-office-dark-room-tile-red-16', 'Gạch bông đỏ · Phòng họp', 'tile-red', 'room', '30x15', 'alu'),
  T('m140-office-dark-room-clinic-4-cafe-1', 'Cà phê kraft · Phòng họp', 'cafe', 'room', '30x15', 'alu'),
  T('m140-wash-cafe-terra-6-retro-teal-15-cute-lavender-2', 'Rửa tay · Dễ thương tím', 'cute-lavender', 'wash', '20x20', 'alu'),
  T('m140-exit-cute-mint-3-office-dark-7-retro-teal-3', 'Lối thoát hiểm · Retro 70s ngọc', 'retro-teal', 'exit', '30x15', 'glow'),
  T('m140-office-dark-room-retro-7-retro-teal-4', 'Retro 70s ngọc · Phòng họp', 'retro-teal', 'room', '30x15', 'alu'),
  T('m140-hours-clinic-9-retro-5', 'Giờ mở cửa · Retro 70s cam', 'retro', 'hours', '30x20', 'mica'),
  T('m140-camera3-tile-red-6', 'Gạch bông đỏ · Camera', 'tile-red', 'camera', '20x20', 'alu'),
  T('m140-cafe-wc-cute-mint-15-tile-red-7', 'Gạch bông đỏ · WC', 'tile-red', 'wc', '15x15', 'flag'),
  T('m140-wash-cafe-terra-6-tile-red-8', 'Rửa tay · Gạch bông đỏ', 'tile-red', 'wash', '20x20', 'alu'),
  T('m140-nosmoke-retro-2-zen-dark-3-office-11-cute-mint-9', 'Cấm hút thuốc · Dễ thương bạc hà', 'cute-mint', 'nosmoke', '20x20', 'alu'),
  T('m140-cafe-wc-cute-mint-15-clinic-blue-10', 'Phòng khám xanh dương · WC', 'clinic-blue', 'wc', '15x15', 'flag'),
  T('m140-hotel-wc-retro-teal-8-industrial-11', 'Công nghiệp vàng · WC', 'industrial', 'wc', '15x15', 'mica'),
  T('m140-wc-clinic-7-office-dark-9-hotel-navy-12', 'WC chung · Khách sạn navy vàng', 'hotel-navy', 'wc', '15x15', 'mica'),
  T('m140-nosmoke-retro-2-industrial-1-cafe-13', 'Cấm hút thuốc · Cà phê kraft', 'cafe', 'nosmoke', '20x20', 'alu'),
  T('m140-office-dark-room-clinic-4-zen-dark-14', 'Spa tối · mực · Phòng họp', 'zen-dark', 'room', '30x15', 'alu'),
  T('m140-fire-zen-dark-4-retro-teal-15', 'Bình chữa cháy · Retro 70s ngọc', 'retro-teal', 'fire', '20x20', 'glow'),
  T('m140-office-dark-room-tile-red-16-cafe-terra-16', 'Cà phê đất nung · Phòng họp', 'cafe-terra', 'room', '30x15', 'alu'),
  T('m156-wash-cafe-terra-6-retro-teal-15-cute-lavender-2-hotel-navy-1', 'Rửa tay · Khách sạn navy vàng', 'hotel-navy', 'wash', '20x20', 'alu'),
  T('m156-wc-clinic-7-office-dark-9-hotel-navy-12-clinic-blue-2', 'WC chung · Phòng khám xanh dương', 'clinic-blue', 'wc', '15x15', 'mica'),
  T('m156-fire-zen-dark-4-industrial-14-cute-lavender-3', 'Bình chữa cháy · Dễ thương tím', 'cute-lavender', 'fire', '20x20', 'glow'),
  T('m156-camera3-tile-red-6-retro-teal-4', 'Retro 70s ngọc · Camera', 'retro-teal', 'camera', '20x20', 'alu'),
  T('m156-camera3-tile-red-6-hotel-wine-5', 'Sang trọng đỏ rượu · Camera', 'hotel-wine', 'camera', '20x20', 'alu'),
  T('m156-office-dark-room-tile-red-16-cafe-terra-16-tile-blue-6', 'Gạch bông xanh · Phòng họp', 'tile-blue', 'room', '30x15', 'alu'),
  T('m156-hours-clinic-9-retro-5-zen-dark-7', 'Giờ mở cửa · Spa tối · mực', 'zen-dark', 'hours', '30x20', 'mica'),
  T('m156-camera3-tile-red-6-retro-8', 'Retro 70s cam · Camera', 'retro', 'camera', '20x20', 'alu'),
  T('m156-nosmoke-retro-2-zen-dark-3-office-11-clinic-blue-9', 'Cấm hút thuốc · Phòng khám xanh dương', 'clinic-blue', 'nosmoke', '20x20', 'alu'),
  T('m156-office-dark-room-clinic-4-zen-dark-14-industrial-dark-10', 'Xưởng tối · Phòng họp', 'industrial-dark', 'room', '30x15', 'alu'),
  T('m156-nosmoke-retro-2-hotel-13-hotel-navy-11', 'Cấm hút thuốc · Khách sạn navy vàng', 'hotel-navy', 'nosmoke', '20x20', 'alu'),
  T('m156-exit-cute-pink-16-zen-8-hotel-wine-12', 'Lối thoát hiểm · Sang trọng đỏ rượu', 'hotel-wine', 'exit', '30x15', 'glow'),
  T('m156-fire-zen-dark-4-retro-teal-15-tile-blue-13', 'Bình chữa cháy · Gạch bông xanh', 'tile-blue', 'fire', '20x20', 'glow'),
  T('m156-office-dark-room-tile-red-16-cafe-terra-16-zen-14', 'Thiền · giấy dó · Phòng họp', 'zen', 'room', '30x15', 'alu'),
  T('m156-nosmoke-retro-15', 'Retro 70s cam · Cấm hút thuốc', 'retro', 'nosmoke', '20x20', 'mica'),
  T('m156-dd-red-shoes-hotel-16', 'Khách sạn đen vàng · Cởi giày', 'hotel', 'shoes', '30x15', 'mica'),
  T('m172-camera3-tile-red-6-retro-teal-4-zen-dark-1', 'Spa tối · mực · Camera', 'zen-dark', 'camera', '20x20', 'alu'),
  T('m172-cafe-wc-cute-mint-15-clinic-blue-10-zen-2', 'Thiền · giấy dó · WC', 'zen', 'wc', '15x15', 'flag'),
  T('m172-cafe-wc-industrial-dark-3', 'Xưởng tối · WC', 'industrial-dark', 'wc', '15x15', 'flag'),
  T('m172-hotel-wc-retro-4', 'Retro 70s cam · WC', 'retro', 'wc', '15x15', 'mica'),
  T('m172-wash-cafe-terra-6-retro-5', 'Rửa tay · Retro 70s cam', 'retro', 'wash', '20x20', 'alu'),
  T('m172-exit-cute-mint-3-office-dark-7-cafe-6', 'Lối thoát hiểm · Cà phê kraft', 'cafe', 'exit', '30x15', 'glow'),
  T('m172-office-dark-room-clinic-4-zen-dark-14-industrial-dark-10-cafe-green-7', 'Cà phê xanh rêu · Phòng họp', 'cafe-green', 'room', '30x15', 'alu'),
  T('m172-direction-zen-11-cute-pink-8', 'Chỉ hướng · Dễ thương hồng', 'cute-pink', 'direction', '30x20', 'mica'),
  T('m172-wash-cafe-terra-6-retro-teal-15-cute-lavender-2-hotel-navy-1-industrial-9', 'Rửa tay · Công nghiệp vàng', 'industrial', 'wash', '20x20', 'alu'),
  T('m172-hours-clinic-9-tile-blue-10', 'Giờ mở cửa · Gạch bông xanh', 'tile-blue', 'hours', '30x20', 'mica'),
  T('m172-fire-zen-dark-4-retro-teal-15-hotel-11', 'Bình chữa cháy · Khách sạn đen vàng', 'hotel', 'fire', '20x20', 'glow'),
  T('m172-camera3-tile-red-6-retro-teal-4-industrial-12', 'Công nghiệp vàng · Camera', 'industrial', 'camera', '20x20', 'alu'),
  T('m172-nosmoke-retro-2-zen-dark-3-office-11-cute-mint-9-office-dark-13', 'Cấm hút thuốc · Văn phòng tối', 'office-dark', 'nosmoke', '20x20', 'alu'),
  T('m172-office-dark-room-clinic-4-zen-dark-14-cute-mint-14', 'Dễ thương bạc hà · Phòng họp', 'cute-mint', 'room', '30x15', 'alu'),
  T('m172-exit-cute-mint-3-tile-red-15', 'Lối thoát hiểm · Gạch bông đỏ', 'tile-red', 'exit', '30x15', 'glow'),
  T('m172-hours-clinic-9-retro-5-zen-dark-7-tile-red-16', 'Giờ mở cửa · Gạch bông đỏ', 'tile-red', 'hours', '30x20', 'mica'),
  T('m189-fire-zen-dark-4-retro-teal-15-hotel-11-cafe-terra-1', 'Bình chữa cháy · Cà phê đất nung', 'cafe-terra', 'fire', '20x20', 'glow'),
  T('m189-cafe-wc-cute-mint-15-tile-red-7-cute-pink-2', 'Dễ thương hồng · WC', 'cute-pink', 'wc', '15x15', 'flag'),
  T('m189-hours2-office-dark-3', 'Văn phòng tối · Giờ mở cửa', 'office-dark', 'hours', '30x20', 'mica'),
  T('m189-camera3-tile-red-6-retro-teal-4-industrial-12-zen-4', 'Thiền · giấy dó · Camera', 'zen', 'camera', '20x20', 'alu'),
  T('m189-exit-cute-mint-3-office-dark-7-cafe-6-zen-dark-5', 'Lối thoát hiểm · Spa tối · mực', 'zen-dark', 'exit', '30x15', 'glow'),
  T('m189-wash-cafe-terra-6-retro-teal-15-cute-lavender-2-hotel-navy-1-office-dark-6', 'Rửa tay · Văn phòng tối', 'office-dark', 'wash', '20x20', 'alu'),
  T('m189-office-dark-room-clinic-4-zen-dark-14-cute-mint-14-cute-pink-7', 'Dễ thương hồng · Phòng họp', 'cute-pink', 'room', '30x15', 'alu'),
  T('m189-office-dark-room-clinic-4-cafe-1-hotel-wine-8', 'Sang trọng đỏ rượu · Phòng họp', 'hotel-wine', 'room', '30x15', 'alu'),
  T('m189-direction-zen-11-tile-red-12-retro-1-clinic-9', 'Chỉ hướng · Bệnh viện xanh ngọc', 'clinic', 'direction', '30x20', 'mica'),
  T('m189-hours-clinic-9-retro-teal-12-hotel-10', 'Giờ mở cửa · Khách sạn đen vàng', 'hotel', 'hours', '30x20', 'mica'),
  T('m189-wifi-retro-teal-13-industrial-11', 'Wifi · Công nghiệp vàng', 'industrial', 'wifi', '20x20', 'mica'),
  T('m189-cafe-wc-cute-mint-15-clinic-blue-10-zen-2-tile-green-12', 'Gạch bông xanh lá · WC', 'tile-green', 'wc', '15x15', 'flag'),
  T('m189-direction-zen-11-tile-red-12-retro-1-cafe-green-13', 'Chỉ hướng · Cà phê xanh rêu', 'cafe-green', 'direction', '30x20', 'mica'),
  T('m189-camera3-tile-red-6-retro-teal-4-industrial-12-cafe-terra-14', 'Cà phê đất nung · Camera', 'cafe-terra', 'camera', '20x20', 'alu'),
  T('m189-nosmoke-retro-2-zen-dark-3-cafe-green-15', 'Cấm hút thuốc · Cà phê xanh rêu', 'cafe-green', 'nosmoke', '20x20', 'alu'),
  T('m189-cafe-wc-cute-mint-15-clinic-blue-10-zen-2-tile-blue-16', 'Gạch bông xanh · WC', 'tile-blue', 'wc', '15x15', 'flag'),
  T('m189-nosmoke-retro-2-hotel-13-tile-blue-17', 'Cấm hút thuốc · Gạch bông xanh', 'tile-blue', 'nosmoke', '20x20', 'alu'),
  T('m189-camera3-tile-red-6-retro-teal-4-industrial-12-office-18', 'Văn phòng tối giản · Camera', 'office', 'camera', '20x20', 'alu'),
  T('m189-cafe-wc-cute-mint-15-hotel-navy-19', 'Khách sạn navy vàng · WC', 'hotel-navy', 'wc', '15x15', 'flag'),
  T('m189-hours-clinic-9-tile-blue-10-hotel-wine-20', 'Giờ mở cửa · Sang trọng đỏ rượu', 'hotel-wine', 'hours', '30x20', 'mica'),
  T('m189-wash-cafe-terra-6-retro-teal-15-cafe-21', 'Rửa tay · Cà phê kraft', 'cafe', 'wash', '20x20', 'alu'),
  T('m189-hours-clinic-9-retro-5-zen-dark-7-industrial-22', 'Giờ mở cửa · Công nghiệp vàng', 'industrial', 'hours', '30x20', 'mica'),
  T('m189-hours-clinic-9-tile-blue-10-cute-pink-23', 'Giờ mở cửa · Dễ thương hồng', 'cute-pink', 'hours', '30x20', 'mica'),
  T('m189-camera3-tile-red-6-retro-teal-4-zen-dark-1-tile-blue-24', 'Gạch bông xanh · Camera', 'tile-blue', 'camera', '20x20', 'alu'),
  T('m202-office-direction', 'Văn phòng tối giản · Chỉ hướng', 'office', 'direction', '30x20', 'mica'),
  T('m202-cafe-green-wifi', 'Cà phê xanh rêu · Wifi', 'cafe-green', 'wifi', '20x20', 'mica'),
  T('m202-tile-red-wifi', 'Gạch bông đỏ · Wifi', 'tile-red', 'wifi', '20x20', 'mica'),
  T('m202-industrial-room', 'Công nghiệp vàng · Số phòng · tầng', 'industrial', 'room', '30x15', 'alu'),
  T('m202-office-quiet', 'Văn phòng tối giản · Giữ im lặng', 'office', 'quiet', '30x15', 'alu'),
  T('m202-cute-pink-wash', 'Dễ thương hồng · Rửa tay', 'cute-pink', 'wash', '20x20', 'alu'),
  T('m202-industrial-dark-staff', 'Xưởng tối · Khu vực nhân viên', 'industrial-dark', 'staff', '30x15', 'alu'),
  T('m202-industrial-dark-hours', 'Xưởng tối · Giờ mở cửa', 'industrial-dark', 'hours', '30x20', 'mica'),
  T('m202-cute-mint-wash', 'Dễ thương bạc hà · Rửa tay', 'cute-mint', 'wash', '20x20', 'alu'),
  T('m202-hotel-navy-shoes', 'Khách sạn navy vàng · Cởi giày', 'hotel-navy', 'shoes', '30x15', 'mica'),
  T('m202-office-wifi', 'Văn phòng tối giản · Wifi', 'office', 'wifi', '20x20', 'mica'),
  T('m202-tile-red-nosmoke', 'Gạch bông đỏ · Cấm hút thuốc', 'tile-red', 'nosmoke', '20x20', 'alu'),
  T('m202-hotel-wine-direction', 'Sang trọng đỏ rượu · Chỉ hướng', 'hotel-wine', 'direction', '30x20', 'mica'),
  T('m202-office-dark-fire', 'Văn phòng tối · Bình chữa cháy', 'office-dark', 'fire', '20x20', 'glow'),
  T('m202-office-dark-wifi', 'Văn phòng tối · Wifi', 'office-dark', 'wifi', '20x20', 'mica'),
  T('m202-hotel-wine-fire', 'Sang trọng đỏ rượu · Bình chữa cháy', 'hotel-wine', 'fire', '20x20', 'glow'),
  T('m202-tile-red-fire', 'Gạch bông đỏ · Bình chữa cháy', 'tile-red', 'fire', '20x20', 'glow'),
  T('m202-clinic-blue-room', 'Phòng khám xanh dương · Số phòng · tầng', 'clinic-blue', 'room', '30x15', 'alu'),
  T('m202-cute-mint-direction', 'Dễ thương bạc hà · Chỉ hướng', 'cute-mint', 'direction', '30x20', 'mica'),
  T('m202-zen-staff', 'Thiền · giấy dó · Khu vực nhân viên', 'zen', 'staff', '30x15', 'mica'),
  T('m202-retro-fire', 'Retro 70s cam · Bình chữa cháy', 'retro', 'fire', '20x20', 'glow'),
  T('m202-hotel-direction', 'Khách sạn đen vàng · Chỉ hướng', 'hotel', 'direction', '30x20', 'mica'),
  T('m202-cute-mint-staff', 'Dễ thương bạc hà · Khu vực nhân viên', 'cute-mint', 'staff', '30x15', 'alu'),
  T('m202-hotel-wine-quiet', 'Sang trọng đỏ rượu · Giữ im lặng', 'hotel-wine', 'quiet', '30x15', 'mica'),
];
export const defaultSBSpec = (): SBSpec => ({ ...SB_TEMPLATES[0].spec, bilingual: true, set: ['wc', 'exit', 'nosmoke', 'wifi'] });

// ---------- lỗ ốc / vùng an toàn ----------
export interface SBHole { x: number; y: number; d: number }
export interface SBGeom { W: number; H: number; r: number; holes: SBHole[]; capD: number; safe: { l: number; t: number; r: number; b: number } }
export function sbGeom(size: string, material: SBMaterial, style: string): SBGeom {
  const s = sbSize(size); const W = s.wMm, H = s.hMm;
  const r = sbStyle(style).radius;
  let holes: SBHole[] = []; let capD = 0; let safe = { l: 9, t: 9, r: 9, b: 9 };
  if (material === 'mica' || material === 'alu') {
    const ins = Math.min(W, H) <= 150 ? 10 : 12; capD = Math.min(W, H) <= 150 ? 10 : 12;
    holes = [[ins, ins], [W - ins, ins], [ins, H - ins], [W - ins, H - ins]].map(([x, y]) => ({ x, y, d: 5 }));
    const m = ins + capD / 2 + 3;
    // ốc chỉ chiếm 4 góc → 2 cạnh dài vẫn dùng được, nhưng giữ đều cho gọn
    safe = { l: m, t: Math.min(m, 13), r: m, b: Math.min(m, 13) };
  } else if (material === 'flag') {
    holes = [{ x: W * 0.22, y: 7, d: 4 }, { x: W * 0.78, y: 7, d: 4 }];
    safe = { l: 9, t: 15, r: 9, b: 9 };
  }
  const pad = sbStyle(style).pad || 0;
  if (pad) safe = { l: safe.l + pad, t: safe.t + pad, r: safe.r + pad, b: safe.b + pad };
  return { W, H, r, holes, capD, safe };
}

// ---------- đo chữ ----------
let ctx: CanvasRenderingContext2D | null = null;
export function measure(text: string, family: string, weight: number, size: number, track = 0): number {
  if (typeof document === 'undefined') return text.length * size * 0.56;
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return text.length * size * 0.56;
  ctx.font = `${weight} 100px "${family}"`;
  return (ctx.measureText(text).width / 100) * size + Math.max(0, text.length - 1) * track * size;
}
const up = (t: string, u: boolean) => (u ? t.toLocaleUpperCase('vi') : t);
/** bọc chữ ≤ maxLines dòng, cân dòng; trả cỡ chữ lớn nhất vừa maxW */
function fitText(text: string, f: { family: string; weight: number; upper?: boolean; track?: number }, maxW: number, maxSize: number, minSize: number, maxLines: number): { lines: string[]; size: number } {
  const t = up((text || '').trim().replace(/\s+/g, ' '), !!f.upper);
  if (!t) return { lines: [], size: maxSize };
  const words = t.split(' ');
  const W = (s: string, sz: number) => measure(s, f.family, f.weight, sz, f.track || 0);
  const wrap = (sz: number, n: number): string[] | null => {
    // thử chia cân bằng thành k dòng (k = 1..n), chọn cách có dòng dài nhất ngắn nhất
    let best: string[] | null = null, bestW = Infinity;
    const rec = (start: number, k: number, acc: string[]) => {
      if (k === 1) {
        const line = words.slice(start).join(' '); const lines = [...acc, line];
        // tránh dòng chỉ 1 chữ ngắn ("Vui / lòng giữ / im lặng") khi còn đủ chữ để chia đều
        if (lines.length > 1 && words.length >= lines.length * 2 && lines.some((l) => !l.includes(' '))) return;
        const mw = Math.max(...lines.map((l) => W(l, sz)));
        if (mw < bestW) { bestW = mw; best = lines; }
        return;
      }
      for (let e = start + 1; e <= words.length - k + 1; e++) rec(e, k - 1, [...acc, words.slice(start, e).join(' ')]);
    };
    for (let k = 1; k <= Math.min(n, words.length); k++) {
      if (words.length > 14 && k > 2) break; // tránh bùng tổ hợp
      bestW = Infinity; best = null; rec(0, k, []);
      if (best && bestW <= maxW) return best;
    }
    return null;
  };
  for (let sz = maxSize; sz >= minSize; sz *= 0.95) {
    const lines = wrap(sz, maxLines);
    if (lines) return { lines, size: sz };
  }
  // vẫn không vừa: cỡ nhỏ nhất, co ngang bằng cách cắt chữ
  const sz = minSize;
  const lines = wrap(sz, maxLines) || [t];
  return { lines: lines.map((l) => { let s = l; while (s.length > 3 && W(s, sz) > maxW) s = s.slice(0, -2).trimEnd() + '…'; return s; }), size: sz };
}

// ---------- pictogram (hộp 100×100) ----------
const ARROW_ROT: Record<SBArrow, number> = { phải: 0, xuống: 90, trái: 180, lên: -90 };
function Pictogram({ pic, x, y, s, color, accent, arrow = 'phải' }: { pic: SBPic; x: number; y: number; s: number; color: string; accent: string; arrow?: SBArrow }) {
  const k = s / 100;
  const man = (dx = 0, sc = 1) => (
    <g transform={`translate(${dx} 0) translate(50 50) scale(${sc}) translate(-50 -50)`}>
      <circle cx={50} cy={13} r={9.5} fill={color} />
      <path fill={color} d="M33 27 H67 Q73 27 73 33 V60 Q73 64 69 64 Q65 64 65 60 V38 H63 V93 Q63 98 58 98 Q53 98 53 93 V62 H47 V93 Q47 98 42 98 Q37 98 37 93 V38 H35 V60 Q35 64 31 64 Q27 64 27 60 V33 Q27 27 33 27 Z" />
    </g>
  );
  const woman = (dx = 0, sc = 1) => (
    <g transform={`translate(${dx} 0) translate(50 50) scale(${sc}) translate(-50 -50)`}>
      <circle cx={50} cy={13} r={9.5} fill={color} />
      <path fill={color} d="M39 27 H61 Q67 27 68.5 33 L75 58 Q76 63 71.5 63.5 Q68 64 67 60 L61.5 40 L72 72 H28 L38.5 40 L33 60 Q32 64 28.5 63.5 Q24 63 25 58 L31.5 33 Q33 27 39 27 Z" />
      <rect x={39} y={70} width={9} height={28} rx={4.5} fill={color} />
      <rect x={52} y={70} width={9} height={28} rx={4.5} fill={color} />
    </g>
  );
  let body: ReactNode = null;
  switch (pic) {
    case 'man': body = man(); break;
    case 'woman': body = woman(); break;
    case 'mw': body = (<>{man(-24, 0.86)}<rect x={48.6} y={6} width={2.8} height={88} rx={1.4} fill={color} />{woman(24, 0.86)}</>); break;
    case 'run': body = (
      <g>
        {/* cửa */}
        <path d="M66 4 H96 V96 H86 V14 H66 Z" fill={color} />
        {/* người chạy */}
        <circle cx={52} cy={14} r={9} fill={color} />
        <g stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M46 29 L36 58" />
          <path d="M45 33 L58 42 L70 36" />
          <path d="M44 33 L30 40 L18 34" />
          <path d="M36 58 L52 70 L50 90" />
          <path d="M36 58 L24 74 L8 76" />
        </g>
      </g>
    ); break;
    case 'nosmoke': body = (
      <g>
        <circle cx={50} cy={50} r={46} fill="#FFFFFF" />
        <rect x={16} y={54} width={54} height={13} fill="#1A1A1A" />
        <rect x={70} y={54} width={12} height={13} fill="#C9C9C9" />
        <path d="M24 48 C18 40 30 36 24 26 C20 18 28 14 26 8" stroke="#1A1A1A" strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={50} cy={50} r={42} fill="none" stroke="#D52B1E" strokeWidth={9} />
        <path d="M21 21 L79 79" stroke="#D52B1E" strokeWidth={9} strokeLinecap="butt" />
      </g>
    ); break;
    case 'fire': body = (
      <g fill={color}>
        <rect x={34} y={34} width={30} height={60} rx={11} />
        <rect x={42} y={23} width={14} height={13} rx={2} />
        <path d="M43 24 L36 13 H66 V19 H50 Z" />
        <path d="M56 28 C72 28 80 40 78 62 L80 74" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M74 72 L86 72 L84 82 L76 82 Z" />
      </g>
    ); break;
    case 'camera': body = (
      <g fill={color}>
        <g transform="rotate(-16 46 40)">
          <rect x={14} y={28} width={58} height={26} rx={5} />
          <rect x={6} y={32} width={10} height={18} rx={2} />
          <circle cx={11} cy={41} r={3.5} fill={accent} />
        </g>
        <path d="M60 52 L68 74" stroke={color} strokeWidth={8} strokeLinecap="round" />
        <rect x={56} y={72} width={30} height={9} rx={2} />
        <path d="M20 72 A30 30 0 0 0 40 86" stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
      </g>
    ); break;
    case 'wifi': body = (
      <g stroke={color} strokeWidth={10} fill="none" strokeLinecap="round">
        <path d="M14 42 A52 52 0 0 1 86 42" />
        <path d="M27 57 A33 33 0 0 1 73 57" />
        <path d="M39 71 A16 16 0 0 1 61 71" />
        <circle cx={50} cy={84} r={6} fill={color} stroke="none" />
      </g>
    ); break;
    case 'arrow': body = <path transform={`rotate(${ARROW_ROT[arrow]} 50 50)`} d="M8 40 H56 V18 L94 50 L56 82 V60 H8 Z" fill={color} />; break;
    case 'quiet': body = (
      <g>
        <path d="M10 36 H28 L52 16 V84 L28 64 H10 Z" fill={color} />
        <g stroke={color} strokeWidth={8} strokeLinecap="round"><path d="M64 36 L88 64" /><path d="M88 36 L64 64" /></g>
      </g>
    ); break;
    case 'wash': body = (
      <g fill={color}>
        <rect x={34} y={6} width={14} height={8} rx={2} />
        <rect x={38} y={12} width={6} height={8} />
        <path d="M14 20 H60 Q74 20 74 34 V40 H62 V34 Q62 31 59 31 H14 Z" />
        <path d="M68 46 Q72 52 68 56 Q64 52 68 46 Z" />
        <path d="M60 54 Q64 60 60 64 Q56 60 60 54 Z" />
        <path d="M74 56 Q78 62 74 66 Q70 62 74 56 Z" />
        <path d="M22 66 H78 Q78 94 50 94 Q22 94 22 66 Z" />
        <path d="M30 66 V58 M40 66 V56 M50 66 V55 M60 66 V56 M70 66 V58" stroke={color} strokeWidth={6} strokeLinecap="round" />
      </g>
    ); break;
    case 'staff': body = (
      <g>
        {man(-14, 0.92)}
        <rect x={60} y={58} width={32} height={28} rx={4} fill={color} />
        <path d="M67 58 V49 A9 9 0 0 1 85 49 V58" stroke={color} strokeWidth={5.5} fill="none" />
        <circle cx={76} cy={70} r={4} fill={accent} />
      </g>
    ); break;
    case 'shoes': body = (
      <g>
        <path d="M14 66 L18 42 Q20 35 27 37 L41 43 Q47 47 54 48 L76 53 Q90 57 90 67 V74 H14 Z" fill={color} />
        <rect x={14} y={74} width={76} height={5} fill={color} opacity={0.75} />
        <circle cx={50} cy={50} r={43} fill="none" stroke="#D52B1E" strokeWidth={7} />
        <path d="M20 20 L80 80" stroke="#D52B1E" strokeWidth={7} />
      </g>
    ); break;
    case 'clock': body = (
      <g>
        <circle cx={50} cy={50} r={40} fill="none" stroke={color} strokeWidth={8} />
        <path d="M50 50 V26 M50 50 L66 60" stroke={color} strokeWidth={7} strokeLinecap="round" />
        <circle cx={50} cy={50} r={5} fill={color} />
      </g>
    ); break;
    default: body = null;
  }
  return <g data-pic="1"><g transform={`translate(${x} ${y}) scale(${k})`}>{body}</g></g>;
}

// ---------- biển ----------
const GLOW = '#E6F7C4';
const EXIT_GREEN = '#00843D', FIRE_RED = '#D52B1E';

interface TextRun { x: number; y: number; size: number; text: string; family: string; weight: number; fill: string; anchor: 'start' | 'middle' | 'end'; track?: number; role?: string }

export function SignboardSvg({ spec, data, signId, mode = 'preview', style: css, side = 'front' }: {
  spec: SBSpec; data: SBData; signId?: string; mode?: SBMode; style?: CSSProperties; side?: 'front' | 'back';
}) {
  const st = sbStyle(spec.style);
  const g = sbGeom(spec.size, spec.material, spec.style);
  const { W, H } = g;
  const sg = signData(signId || spec.sign, data);
  const glow = spec.material === 'glow';
  const paint = (c: string) => (glow && c.toUpperCase() === '#FFFFFF' ? GLOW : c);
  const bil = spec.bilingual;
  const b = mode === 'print' || mode === 'pdf' ? SB_BLEED_MM : 0;

  // màu theo loại biển (biển an toàn giữ màu quy ước)
  let bg = st.bg, fg = st.fg, sub = st.sub, pic = st.pic, tile = st.tile, tileFg = st.tileFg;
  let border = st.border;
  if (sg.kind === 'exit') { bg = EXIT_GREEN; fg = '#FFFFFF'; sub = '#FFFFFF'; pic = '#FFFFFF'; tile = undefined; border = 'none'; }
  if (sg.kind === 'fire') { bg = FIRE_RED; fg = '#FFFFFF'; sub = '#FFFFFF'; pic = '#FFFFFF'; tile = undefined; border = 'none'; }
  if (sg.kind === 'prohibit') { tile = undefined; }
  bg = paint(bg); fg = paint(fg); sub = paint(sub); pic = paint(pic); tile = tile && paint(tile); tileFg = tileFg && paint(tileFg);
  const picColor = tile ? (tileFg || '#FFFFFF') : pic;

  const L = g.safe.l, Tp = g.safe.t, R = W - g.safe.r, B = H - g.safe.b;
  const aw = R - L, ah = B - Tp;
  const wide = W / H >= 1.35;
  const safety = sg.kind === 'exit' || sg.kind === 'fire';
  // biển an toàn: chữ không chân đậm cho dễ đọc từ xa (không theo font trang trí của phong cách)
  const titleF = safety ? { family: BVP, weight: 800, upper: true, track: 0.02 } : { family: st.title.family, weight: st.title.weight, upper: st.title.upper, track: st.title.track };
  const bodyF = { family: st.body.family, weight: st.body.weight };
  const runs: TextRun[] = [];
  const extra: ReactNode[] = [];
  let kid = 0; const nk = (p: string) => `${p}${kid++}`; // key duy nhất (nhiều hàng chung toạ độ x)

  // khối chữ: tiêu đề + tiếng Anh (+ dòng phụ). Trả chiều cao, đặt tại (x, yTop) với neo
  const textBlock = (x0: number, x1: number, yTop: number, yBot: number, anchor: 'start' | 'middle', title: string, en: string, opts: { maxTitle?: number; lines?: number } = {}) => {
    const maxW = x1 - x0, maxH = yBot - yTop;
    let scale = 1;
    for (let it = 0; it < 14; it++) {
      const mt = Math.min(opts.maxTitle ?? 999, maxH * (opts.lines === 1 ? 0.58 : 0.42), maxW * 0.3) * scale;
      const tf = fitText(title, titleF, maxW, mt, Math.max(3.2, mt * 0.3), opts.lines ?? 3);
      const ef = bil && en ? fitText(en, { ...bodyF, upper: sg.kind === 'exit' }, maxW, Math.max(3, tf.size * 0.56), 3, 2) : { lines: [], size: 0 };
      const lh = 1.16, gap = tf.size * 0.3;
      const hT = tf.lines.length * tf.size * lh, hE = ef.lines.length ? gap + ef.lines.length * ef.size * 1.2 : 0;
      const total = hT + hE;
      if (total <= maxH || it === 13) {
        const y0 = yTop + (maxH - total) / 2;
        const ax = anchor === 'middle' ? (x0 + x1) / 2 : x0;
        tf.lines.forEach((l, i) => runs.push({ x: ax, y: y0 + tf.size * 0.86 + i * tf.size * lh, size: tf.size, text: l, family: titleF.family, weight: titleF.weight, fill: fg, anchor, track: titleF.track, role: 'title' }));
        ef.lines.forEach((l, j) => runs.push({ x: ax, y: y0 + hT + gap + ef.size * 0.86 + j * ef.size * 1.2, size: ef.size, text: l, family: bodyF.family, weight: bodyF.weight, fill: sub, anchor, role: 'en' }));
        return total;
      }
      scale *= 0.92;
    }
    return 0;
  };

  // pictogram có ô nền (bệnh viện / cà phê) hoặc trơn
  const picBox = (x: number, y: number, s: number, p: SBPic = sg.pic, arrow?: SBArrow) => {
    if (tile && p !== 'none') {
      extra.push(st.tileShape === 'circle'
        ? <circle key={nk('t')} cx={x + s / 2} cy={y + s / 2} r={s / 2} fill={tile} data-pic="1" />
        : <rect key={nk('t')} x={x} y={y} width={s} height={s} rx={s * 0.16} fill={tile} data-pic="1" />);
      const ins = s * 0.18;
      extra.push(<Pictogram key={nk('p')} pic={p} x={x + ins} y={y + ins} s={s - ins * 2} color={picColor} accent={st.accent} arrow={arrow} />);
    } else extra.push(<Pictogram key={nk('p')} pic={p} x={x} y={y} s={s} color={picColor} accent={sg.kind === 'info' ? st.accent : '#FFFFFF'} arrow={arrow} />);
  };

  if (sg.id === 'room') {
    const num = (sg.number || '').trim();
    // màu số phòng: tile/accent nếu đủ tương phản với nền, không thì dùng màu chữ chính
    const lumOf = (h: string) => { const v = h.replace('#', ''); const c = [0, 2, 4].map((i) => { const x = parseInt(v.slice(i, i + 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const crOf = (a: string, b: string) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const numFill = [tile, st.accent, fg].find((c) => c && /^#[0-9a-f]{6}$/i.test(c) && /^#[0-9a-f]{6}$/i.test(bg) && crOf(c, bg) >= 3) || fg;
    if (wide) {
      const nf = fitText(num, { family: titleF.family, weight: titleF.weight }, aw * 0.42, ah * 0.86, 8, 1);
      const nx = L + aw * 0.21;
      runs.push({ x: nx, y: Tp + ah / 2 + nf.size * 0.36, size: nf.size, text: nf.lines[0] || '', family: titleF.family, weight: titleF.weight, fill: numFill, anchor: 'middle', role: 'number' });
      extra.push(<rect key="div" x={L + aw * 0.44} y={Tp + ah * 0.12} width={0.8} height={ah * 0.76} fill={sub} opacity={0.6} />);
      textBlock(L + aw * 0.5, R, Tp, B, 'start', sg.title, sg.en, { lines: 2 });
    } else {
      const nf = fitText(num, { family: titleF.family, weight: titleF.weight }, aw * 0.86, ah * 0.46, 8, 1);
      runs.push({ x: (L + R) / 2, y: Tp + nf.size * 0.82, size: nf.size, text: nf.lines[0] || '', family: titleF.family, weight: titleF.weight, fill: numFill, anchor: 'middle', role: 'number' });
      extra.push(<rect key="div" x={L + aw * 0.3} y={Tp + nf.size * 0.98} width={aw * 0.4} height={0.8} fill={st.accent} />);
      textBlock(L, R, Tp + nf.size * 1.08, B, 'middle', sg.title, sg.en, { lines: 2 });
    }
  } else if (sg.id === 'direction') {
    const rows = (sg.sub || '').split('\n').map((l) => l.split('|').map((s) => s.trim())).filter((r) => r[0]).slice(0, 4);
    const n = Math.max(1, rows.length);
    const rh = ah / n;
    // cỡ chữ đồng đều giữa các hàng: lấy cỡ nhỏ nhất vừa mọi hàng
    const asz = Math.min(rh * 0.62, aw * 0.2);
    const tMax = Math.min(...rows.map(([name]) => fitText(name, titleF, aw - asz - aw * 0.05, rh * 0.42, 3.2, 1).size));
    rows.forEach(([name, dir, en], i) => {
      const y0 = Tp + i * rh;
      const as = Math.min(rh * 0.62, aw * 0.2);
      const arrow = (['trái', 'phải', 'lên', 'xuống'].includes(dir) ? dir : 'phải') as SBArrow;
      const left = arrow !== 'phải';
      const ax = left ? L : R - as;
      picBox(ax, y0 + (rh - as) / 2, as, 'arrow', arrow);
      const tx0 = left ? L + as + aw * 0.05 : L, tx1 = left ? R : R - as - aw * 0.05;
      const tf = fitText(name, titleF, tx1 - tx0, tMax, 3.2, 1);
      const ef = bil && en ? fitText(en, bodyF, tx1 - tx0, tf.size * 0.55, 2.6, 1) : { lines: [], size: 0 };
      const hT = tf.size, hE = ef.lines.length ? ef.size * 1.3 : 0;
      const yb = y0 + (rh - hT - hE) / 2 + tf.size * 0.82;
      const anchor = left ? 'start' : 'end';
      const xx = left ? tx0 : tx1;
      runs.push({ x: xx, y: yb, size: tf.size, text: tf.lines[0] || '', family: titleF.family, weight: titleF.weight, fill: fg, anchor, track: titleF.track, role: 'title' });
      if (ef.lines.length) runs.push({ x: xx, y: yb + ef.size * 1.3, size: ef.size, text: ef.lines[0], family: bodyF.family, weight: bodyF.weight, fill: sub, anchor, role: 'en' });
      if (i < n - 1) extra.push(<rect key={`ln${i}`} x={L} y={y0 + rh - 0.3} width={aw} height={0.6} fill={sub} opacity={0.35} />);
    });
  } else if (sg.id === 'wifi') {
    const payload = `WIFI:T:WPA;S:${esc(sg.ssid || '')};P:${esc(sg.pass || '')};;`;
    const q = qrPath(payload);
    const infoLines = [`Wifi: ${sg.ssid || ''}`, `Mật khẩu: ${sg.pass || ''}`];
    const qrBox = (x: number, y: number, s: number) => {
      const pad = s * 0.06;
      extra.push(<rect key="qrbg" x={x} y={y} width={s} height={s} rx={s * 0.05} fill="#FFFFFF" data-pic="1" />);
      extra.push(<path key="qr" d={q.d} fill="#111111" transform={`translate(${x + pad} ${y + pad}) scale(${(s - pad * 2) / q.n})`} data-qr={payload} />);
    };
    if (wide) {
      const qs = Math.min(ah, aw * 0.36);
      qrBox(R - qs, Tp + (ah - qs) / 2, qs);
      const x1 = R - qs - aw * 0.05;
      const ps = Math.min(ah * 0.3, (x1 - L) * 0.22);
      picBox(L, Tp, ps);
      textBlock(L + ps + aw * 0.03, x1, Tp, Tp + ps, 'start', sg.title, bil ? sg.en : '', { lines: 2 });
      infoBlock(L, x1, Tp + ps + ah * 0.06, B, infoLines);
    } else {
      const qs = Math.min(aw * 0.5, ah * 0.42);
      const ps = Math.min(ah * 0.19, aw * 0.2);
      picBox(L, Tp, ps);
      textBlock(L + ps + aw * 0.04, R, Tp, Tp + ps, 'start', sg.title, bil ? sg.en : '', { lines: 1 });
      qrBox((L + R) / 2 - qs / 2, Tp + ps + ah * 0.05, qs);
      infoBlock(L, R, Tp + ps + ah * 0.05 + qs + ah * 0.04, B, infoLines, 'middle');
    }
  } else if (sg.id === 'hours') {
    const rows = (sg.sub || '').split('\n').map((l) => l.split('|').map((s) => s.trim())).filter((r) => r[0]).slice(0, 4);
    const ps = Math.min(ah * 0.26, aw * 0.2);
    picBox(L, Tp, ps);
    textBlock(L + ps + aw * 0.04, R, Tp, Tp + ps, 'start', sg.title, bil ? sg.en : '', { lines: 1 });
    const y0 = Tp + ps + ah * 0.08, rh = (B - y0) / Math.max(1, rows.length);
    if (!wide) {
      // biển vuông: mỗi hàng 2 dòng (ngày nhỏ, giờ to) cho dễ đọc
      const lf = rows.map(([a]) => fitText(a, bodyF, aw, rh * 0.26, 2.8, 1));
      const tfz = rows.map(([, t]) => fitText(t || '', { family: titleF.family, weight: titleF.weight }, aw, rh * 0.4, 3, 1));
      const ls = Math.min(...lf.map((f) => f.size)), ts = Math.min(...tfz.map((f) => f.size));
      rows.forEach((_, i) => {
        const top = y0 + i * rh + (rh - ls * 1.15 - ts) / 2;
        runs.push({ x: L, y: top + ls * 0.86, size: ls, text: lf[i].lines[0] || '', family: bodyF.family, weight: bodyF.weight, fill: sub, anchor: 'start', role: 'row' });
        runs.push({ x: L, y: top + ls * 1.15 + ts * 0.86, size: ts, text: tfz[i].lines[0] || '', family: titleF.family, weight: titleF.weight, fill: fg, anchor: 'start', role: 'row' });
        if (i < rows.length - 1) extra.push(<rect key={`hr${i}`} x={L} y={y0 + (i + 1) * rh - 0.3} width={aw} height={0.6} fill={sub} opacity={0.3} />);
      });
    } else rows.forEach(([a, t], i) => {
      const size = Math.min(rh * 0.5, 999);
      const fa = fitText(a, bodyF, aw * 0.56, size, 3, 1), ft = fitText(t || '', { family: titleF.family, weight: titleF.weight }, aw * 0.42, size, 3, 1);
      const sz = Math.min(fa.size, ft.size);
      const yb = y0 + i * rh + rh / 2 + sz * 0.36;
      runs.push({ x: L, y: yb, size: sz, text: fa.lines[0] || '', family: bodyF.family, weight: bodyF.weight, fill: sub, anchor: 'start', role: 'row' });
      runs.push({ x: R, y: yb, size: sz, text: ft.lines[0] || '', family: titleF.family, weight: titleF.weight, fill: fg, anchor: 'end', role: 'row' });
      if (i < rows.length - 1) extra.push(<rect key={`hr${i}`} x={L} y={y0 + (i + 1) * rh - 0.3} width={aw} height={0.6} fill={sub} opacity={0.3} />);
    });
  } else if (sg.kind === 'exit') {
    const arrow = (sg.arrow || 'phải') as SBArrow;
    if (wide) {
      const s = Math.min(ah, aw * 0.3);
      const arrowLeft = arrow === 'trái';
      const ax = arrowLeft ? L : R - s * 0.8;
      extra.push(<Pictogram key="ar" pic="arrow" x={ax} y={Tp + (ah - s * 0.8) / 2} s={s * 0.8} color={picColor} accent="#fff" arrow={arrow} />);
      const px = arrowLeft ? L + s * 0.86 : L;
      picBox(px, Tp + (ah - s) / 2, s, 'run');
      const tx0 = px + s + aw * 0.04, tx1 = arrowLeft ? R : R - s * 0.8 - aw * 0.04;
      textBlock(tx0, tx1, Tp, B, 'start', sg.title, sg.en, { lines: 2 });
    } else {
      const s = Math.min(aw * 0.5, ah * 0.48);
      picBox(L + aw * 0.12, Tp, s, 'run');
      extra.push(<Pictogram key="ar" pic="arrow" x={R - s * 0.62} y={Tp + s * 0.2} s={s * 0.6} color={picColor} accent="#fff" arrow={arrow} />);
      textBlock(L, R, Tp + s + ah * 0.05, B, 'middle', sg.title, sg.en, { lines: 2 });
    }
  } else {
    // bố cục chung: pictogram + tiêu đề (+ tiếng Anh)
    if (wide) {
      const s = Math.min(ah * 0.94, aw * 0.36);
      picBox(L, Tp + (ah - s) / 2, s);
      textBlock(L + s + aw * 0.06, R, Tp, B, 'start', sg.title, sg.en, { lines: 3 });
    } else {
      const s = Math.min(aw * 0.56, ah * 0.5);
      picBox((L + R) / 2 - s / 2, Tp + ah * 0.02, s);
      textBlock(L, R, Tp + ah * 0.02 + s + ah * 0.05, B, 'middle', sg.title, sg.en, { lines: 2 });
    }
  }

  function infoBlock(x0: number, x1: number, y0: number, y1: number, lines: string[], anchor: 'start' | 'middle' = 'start') {
    const n = lines.length; const rh = (y1 - y0) / n;
    const fits = lines.map((l) => fitText(l, bodyF, x1 - x0, Math.min(rh * 0.62, 14), 2.6, 1));
    const sz = Math.min(...fits.map((f) => f.size));
    lines.forEach((_, i) => {
      runs.push({ x: anchor === 'middle' ? (x0 + x1) / 2 : x0, y: y0 + i * rh + rh / 2 + sz * 0.36, size: sz, text: fits[i].lines[0] || '', family: bodyF.family, weight: i === 0 ? 800 : bodyF.weight, fill: i === 0 ? fg : sub, anchor, role: 'info' });
    });
  }

  // viền trang trí
  const deco: ReactNode[] = [];
  const bi = Math.min(W, H) * 0.035;
  if (border === 'line') deco.push(<rect key="b1" x={bi} y={bi} width={W - bi * 2} height={H - bi * 2} rx={Math.max(0, st.radius - bi / 2)} fill="none" stroke={paint(st.borderColor)} strokeWidth={0.8} />);
  if (border === 'double') {
    deco.push(<rect key="b1" x={bi} y={bi} width={W - bi * 2} height={H - bi * 2} fill="none" stroke={paint(st.borderColor)} strokeWidth={0.9} />);
    deco.push(<rect key="b2" x={bi + 2} y={bi + 2} width={W - bi * 2 - 4} height={H - bi * 2 - 4} fill="none" stroke={paint(st.borderColor)} strokeWidth={0.4} />);
  }
  if (border === 'tile') {
    // dải gạch bông quanh mép: ô chia hết 50mm → khớp mọi khổ, tràn ra lề xén
    const s = 50 / Math.max(4, Math.round(50 / (Math.min(W, H) * 0.058))), c = paint(st.borderColor), bw = s;
    const cells: ReactNode[] = [];
    for (let y = -s; y < H + s; y += s) for (let x = -s; x < W + s; x += s) {
      if (x >= bw - 0.01 && x <= W - bw - s + 0.01 && y >= bw - 0.01 && y <= H - bw - s + 0.01) continue;
      const cx = x + s / 2, cy = y + s / 2, r = s * 0.24, d = s * 0.3;
      cells.push(
        <g key={`tc${x.toFixed(1)}-${y.toFixed(1)}`}>
          {[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a} ${cx} ${cy})`} d={`M${x} ${y} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + r} Z`} fill={c} />)}
          <path d={`M${cx} ${cy - d} L${cx + d} ${cy} L${cx} ${cy + d} L${cx - d} ${cy} Z`} fill={c} />
          <circle cx={cx} cy={cy} r={s * 0.12} fill={bg} />
          <circle cx={cx} cy={cy} r={s * 0.05} fill={c} />
        </g>,
      );
    }
    deco.push(<g key="tile">{cells}</g>);
    deco.push(<rect key="tb1" x={bw} y={bw} width={W - bw * 2} height={H - bw * 2} fill="none" stroke={c} strokeWidth={0.9} />);
    deco.push(<rect key="tb2" x={bw + 1.6} y={bw + 1.6} width={W - bw * 2 - 3.2} height={H - bw * 2 - 3.2} fill="none" stroke={c} strokeWidth={0.35} />);
  }
  if (border === 'retro') {
    const sw = Math.min(W, H) * 0.022, cols = [st.accent, st.acc2 || st.accent, st.acc3 || st.fg].map(paint);
    cols.forEach((c, i) => {
      deco.push(<rect key={`rt${i}`} x={-b} y={-b + i * sw} width={W + b * 2} height={sw} fill={c} />);
      deco.push(<rect key={`rb${i}`} x={-b} y={H + b - (i + 1) * sw} width={W + b * 2} height={sw} fill={c} />);
    });
    const fi = sw * 3 + b * 0 + 1.6;
    deco.push(<rect key="rf" x={bi} y={fi} width={W - bi * 2} height={H - fi * 2} rx={st.radius * 0.6} fill="none" stroke={paint(st.borderColor)} strokeWidth={0.9} />);
  }
  if (border === 'cute') {
    const c2 = paint(st.acc2 || st.accent), c3 = paint(st.acc3 || st.accent), m = bi * 0.5;
    deco.push(<rect key="cb" x={bi} y={bi} width={W - bi * 2} height={H - bi * 2} rx={Math.max(2, st.radius - bi / 2)} fill="none" stroke={paint(st.borderColor)} strokeWidth={0.9} strokeDasharray="2.6 2" />);
    ([[0.32, m, 1.3, c2], [0.5, m, 0.9, c3], [0.68, m, 1.3, paint(st.accent)], [0.36, H - m, 1.1, c3], [0.64, H - m, 1.4, c2]] as [number, number, number, string][])
      .forEach(([fx, y, r, c], i) => deco.push(<circle key={`cd${i}`} cx={W * fx} cy={y} r={r} fill={c} />));
    const sp = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;
    deco.push(<path key="cs1" d={sp(m, H * 0.5, 1.8)} fill={c2} />);
    deco.push(<path key="cs2" d={sp(W - m, H * 0.5, 1.8)} fill={c3} />);
  }
  if (border === 'brush') {
    // nét bút lông chạy ngang đỉnh (đậm → khô) + ấn son vuông ở giữa đáy
    const c = paint(st.borderColor), m = Math.min(W, H), y = m * 0.05, ss = m * 0.065;
    deco.push(<path key="bs1" d={`M${W * 0.2} ${y + m * 0.006} C${W * 0.35} ${y - m * 0.012} ${W * 0.6} ${y - m * 0.006} ${W * 0.8} ${y + m * 0.004}`} stroke={c} strokeWidth={m * 0.022} strokeLinecap="round" fill="none" opacity={0.88} />);
    deco.push(<path key="bs2" d={`M${W * 0.5} ${y + m * 0.004} C${W * 0.62} ${y - m * 0.004} ${W * 0.74} ${y + m * 0.002} ${W * 0.84} ${y + m * 0.01}`} stroke={c} strokeWidth={m * 0.008} strokeLinecap="round" fill="none" opacity={0.5} />);
    deco.push(<circle key="bs3" cx={W * 0.2} cy={y + m * 0.006} r={m * 0.014} fill={c} opacity={0.88} />);
    const sx = W / 2 - ss / 2, sy = H - m * 0.035 - ss, ac = paint(st.accent);
    deco.push(<rect key="seal" x={sx} y={sy} width={ss} height={ss} rx={ss * 0.1} fill={ac} />);
    deco.push(<rect key="seal2" x={sx + ss * 0.1} y={sy + ss * 0.1} width={ss * 0.8} height={ss * 0.8} rx={ss * 0.06} fill="none" stroke={bg} strokeWidth={ss * 0.05} />);
    deco.push(<path key="sealg" d={`M${sx + ss * 0.28} ${sy + ss * 0.34} H${sx + ss * 0.72} M${sx + ss * 0.28} ${sy + ss * 0.62} H${sx + ss * 0.72} M${sx + ss * 0.5} ${sy + ss * 0.24} V${sy + ss * 0.78}`} stroke={bg} strokeWidth={ss * 0.08} strokeLinecap="round" />);
  }
  if (border === 'bold') {
    const c = paint(st.borderColor), hb = Math.min(W, H) * 0.05, y0 = H - hb;
    deco.push(<rect key="bb" x={bi} y={bi} width={W - bi * 2} height={H - bi - hb - 1.5} fill="none" stroke={c} strokeWidth={Math.min(W, H) * 0.012} />);
    const step = hb * 2.2, dh = hb + b, w = step / 2, stripes: ReactNode[] = [];
    for (let x = -b - dh - step, k = 0; x < W + b + step; x += step, k++)
      stripes.push(<path key={`hz${k}`} d={`M${x} ${H + b} L${x + dh} ${y0} L${x + dh + w} ${y0} L${x + w} ${H + b} Z`} fill={c} />);
    deco.push(<g key="hz">{stripes}</g>);
  }
  if (border === 'dashed') deco.push(<rect key="b1" x={bi} y={bi} width={W - bi * 2} height={H - bi * 2} rx={Math.max(0, st.radius - bi / 2)} fill="none" stroke={paint(st.borderColor)} strokeWidth={0.8} strokeDasharray="3 2.2" opacity={0.75} />);

  const textEls = runs.map((r, i) => (
    <text key={i} x={r.x} y={r.y} fontFamily={`"${r.family}"`} fontWeight={r.weight} fontSize={r.size} fill={r.fill} textAnchor={r.anchor}
      letterSpacing={r.track ? r.size * r.track : undefined} data-role={r.role}>{r.text}</text>
  ));

  const content = (
    <>
      {deco}
      {extra}
      {textEls}
    </>
  );

  // mặt sau biển treo cờ: in lại y hệt; mũi tên chỉ hướng giữ nguyên (2 phía người đi đều đọc được)
  const bgRect = <rect x={-b} y={-b} width={W + b * 2} height={H + b * 2} rx={b ? 0 : st.radius} fill={bg} data-bg="1" />;
  const vb = `${-b} ${-b} ${W + b * 2} ${H + b * 2}`;

  if (mode === 'print' || mode === 'pdf') {
    const cut = `M${st.radius} 0 H${W - st.radius} A${st.radius} ${st.radius} 0 0 1 ${W} ${st.radius} V${H - st.radius} A${st.radius} ${st.radius} 0 0 1 ${W - st.radius} ${H} H${st.radius} A${st.radius} ${st.radius} 0 0 1 0 ${H - st.radius} V${st.radius} A${st.radius} ${st.radius} 0 0 1 ${st.radius} 0 Z`;
    return (
      <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" width={`${W + b * 2}mm`} height={`${H + b * 2}mm`} style={css} data-side={side}>
        <g id="In">{bgRect}{content}</g>
        {mode === 'print' && (
          <>
            <g id="CutContour"><path d={cut} fill="none" stroke="#FF00FF" strokeWidth={0.25} /></g>
            {g.holes.length > 0 && <g id="Khoan">{g.holes.map((h, i) => <circle key={i} cx={h.x} cy={h.y} r={h.d / 2} fill="none" stroke="#00A0FF" strokeWidth={0.25} />)}</g>}
          </>
        )}
      </svg>
    );
  }

  const gid = `sb-${spec.style}-${spec.material}-${sg.id}`;
  return (
    <svg viewBox={vb} xmlns="http://www.w3.org/2000/svg" style={css} preserveAspectRatio="xMidYMid meet" data-sign={sg.id}>
      {bgRect}
      {content}
      {mode === 'preview' && (
        <>
          {spec.material === 'mica' && (
            <>
              <defs><linearGradient id={`${gid}-gl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0.25" stopColor="#fff" stopOpacity="0" /><stop offset="0.36" stopColor="#fff" stopOpacity="0.22" /><stop offset="0.46" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
              <rect x={0} y={0} width={W} height={H} rx={st.radius} fill={`url(#${gid}-gl)`} pointerEvents="none" />
            </>
          )}
          {g.holes.map((h, i) => (
            spec.material === 'flag'
              ? <circle key={i} cx={h.x} cy={h.y} r={h.d / 2} fill="#9AA0A8" />
              : <g key={i}>
                <circle cx={h.x} cy={h.y} r={g.capD / 2} fill="#D9DDE2" stroke="#9AA0A8" strokeWidth={0.5} />
                <circle cx={h.x - g.capD * 0.12} cy={h.y - g.capD * 0.12} r={g.capD * 0.22} fill="#FFFFFF" opacity={0.75} />
              </g>
          ))}
        </>
      )}
    </svg>
  );
}

const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
export const wifiPayload = (ssid: string, pass: string) => `WIFI:T:WPA;S:${esc(ssid)};P:${esc(pass)};;`;
