'use client';
// Hashtag cầm tay (bảng chữ bế viền chụp ảnh sự kiện): chữ bay + chữ đậm + hình trang trí, viền trắng ôm theo chữ.
// Mẫu = nội dung theo dịp × màu × bộ font; bế viền dùng chung engine sticker (diecutFromArt) → file cắt CutContour.

import { nameFont } from './card-engine';
import { diecutFromArt, icon3d, trimAlpha, type CutResult } from './cutout-engine';

export type HtRole = 'script' | 'bold' | 'small';
export interface HtLine { t: string; role: HtRole; c: 'a' | 'b'; s?: number }
export interface HtTemplate { id: string; occasion: string; name: string; lines: HtLine[]; deco: string | null; decoPos: 'right' | 'both'; palette: string; fontSet: string }
export interface HtSpec { tpl: string; texts: string[]; palette: string; fontSet: string; deco: string | null; widthMm: number }

export const HT_OCCASIONS = [
  { id: '2011', name: '20/11' }, { id: 'bday', name: 'Sinh nhật' }, { id: 'wedding', name: 'Đám cưới' },
  { id: 'grad', name: 'Tốt nghiệp' }, { id: 'open', name: 'Khai trương' }, { id: 'tet', name: 'Tết' },
  { id: 'baby', name: 'Đầy tháng · thôi nôi' }, { id: 'love', name: 'Valentine · kỷ niệm' }, { id: 'women', name: '8/3 · 20/10' },
  { id: 'season', name: 'Trung thu · Noel' }, { id: 'company', name: 'Công ty · team' },
];
export const HT_PALETTES = [
  { id: 'red', name: 'Đỏ – đen', a: '#D7263D', b: '#1F2329' },
  { id: 'pink', name: 'Hồng', a: '#E3437A', b: '#3B2A33' },
  { id: 'gold', name: 'Vàng đồng', a: '#B8862B', b: '#2A2118' },
  { id: 'navy', name: 'Xanh navy', a: '#2457C5', b: '#14213D' },
  { id: 'purple', name: 'Tím', a: '#7446D6', b: '#24183D' },
  { id: 'sky', name: 'Xanh baby', a: '#3B9BE8', b: '#1D3557' },
  { id: 'orange', name: 'Cam', a: '#F07B12', b: '#2B1D10' },
  { id: 'teal', name: 'Xanh ngọc', a: '#0F9488', b: '#123B37' },
  { id: 'blackgold', name: 'Đen – vàng', a: '#C9A13B', b: '#141414' },
  { id: 'sumi', name: 'Mực tàu – son', a: '#A8262B', b: '#1E1A17' },
  { id: 'retro', name: 'Retro 70s', a: '#E8603C', b: '#3A2418' },
  { id: 'candy', name: 'Kẹo hồng', a: '#E2557A', b: '#5B2340' },
];
export const HT_FONTSETS = [
  { id: 'f1', name: 'Bay bổng', script: 'greatvibes', bold: 'montserrat' },
  { id: 'f2', name: 'Mềm mại', script: 'dancing', bold: 'baloo' },
  { id: 'f3', name: 'Vui tươi', script: 'lobster', bold: 'bungee' },
  { id: 'f4', name: 'Sang trọng', script: 'alexbrush', bold: 'playfair' },
  { id: 'f5', name: 'Thư pháp', script: 'brush', bold: 'playfair' },
  { id: 'f6', name: 'Retro', script: 'bungee', bold: 'bungee' },
  { id: 'f7', name: 'Dễ thương', script: 'baloo', bold: 'baloo' },
];
/** phong cách = bộ font (chip lọc mẫu xuyên mọi dịp) */
export const HT_STYLES: { id: string; name: string; fontSet: string }[] = [
  { id: 'all', name: 'Tất cả', fontSet: '' }, { id: 'enso', name: 'Thư pháp', fontSet: 'f5' }, { id: 'retro', name: 'Retro', fontSet: 'f6' }, { id: 'cute', name: 'Dễ thương', fontSet: 'f7' },
];
export const HT_DECOS = ['red_heart', 'sparkles', 'birthday_cake', 'party_popper', 'ring', 'trophy', 'glowing_star', 'wrapped_gift', 'crown', 'teddy_bear', 'rocket', 'gem_stone', 'dress', 'camera', 'thumbs_up'];
export const HT_SIZES = [300, 400, 500, 600, 800]; // chiều ngang (mm)
export const HT_ROLE_LABEL: Record<HtRole, string> = { script: 'chữ bay', bold: 'chữ đậm', small: 'dòng nhỏ' };

export const HT_TEMPLATES: HtTemplate[] = [
  { id: 'tri-an', name: 'Tri ân + ngày', occasion: '2011', deco: 'red_heart', decoPos: 'both', palette: 'red', fontSet: 'f1', lines: [
    { t: 'Tri ân Thầy Cô', role: 'script', c: 'b' }, { t: 'Nhân ngày 20/11', role: 'bold', c: 'a' }, { t: 'Chúc thầy cô luôn vui vẻ, hạnh phúc', role: 'small', c: 'b' }] },
  { id: 'so-lon', name: 'Số lớn', occasion: '2011', deco: 'sparkles', decoPos: 'right', palette: 'red', fontSet: 'f4', lines: [
    { t: '20-11', role: 'bold', c: 'b', s: 1.35 }, { t: 'Tri Ân Thầy Cô', role: 'script', c: 'a' }] },
  { id: 'nha-giao', name: 'Nhà giáo Việt Nam', occasion: '2011', deco: 'red_heart', decoPos: 'right', palette: 'red', fontSet: 'f2', lines: [
    { t: 'Chúc mừng ngày', role: 'script', c: 'b', s: 0.8 }, { t: 'Nhà giáo Việt Nam 20/11', role: 'script', c: 'b' }, { t: 'Uống nước nhớ nguồn', role: 'small', c: 'a', s: 0.56 }] },
  { id: 'tp-tri-an', name: 'Thư pháp · Tri ân', occasion: '2011', deco: 'red_heart', decoPos: 'right', palette: 'sumi', fontSet: 'f5', lines: [
    { t: 'Tri ân', role: 'script', c: 'b', s: 1.2 }, { t: 'Thầy Cô 20/11', role: 'bold', c: 'a', s: 0.6 }] },
  { id: 'cam-on', name: 'Cảm ơn Thầy Cô', occasion: '2011', deco: 'red_heart', decoPos: 'right', palette: 'red', fontSet: 'f1', lines: [
    { t: 'Cảm ơn', role: 'script', c: 'a', s: 0.75 }, { t: 'Thầy Cô', role: 'script', c: 'b', s: 1.3 }] },
  { id: 'rt-bday', name: 'Retro · Happy Birthday', occasion: 'bday', deco: 'party_popper', decoPos: 'right', palette: 'retro', fontSet: 'f6', lines: [
    { t: 'Happy', role: 'script', c: 'a', s: 0.8 }, { t: 'Birthday', role: 'bold', c: 'b' }, { t: 'Thu Hà tròn 25', role: 'small', c: 'a', s: 0.42 }] },
  { id: 'happy-bday', name: 'Happy Birthday', occasion: 'bday', deco: 'birthday_cake', decoPos: 'right', palette: 'pink', fontSet: 'f3', lines: [
    { t: 'Happy', role: 'script', c: 'a' }, { t: 'Birthday', role: 'bold', c: 'b' }, { t: 'Bảo Anh tròn 18', role: 'small', c: 'a', s: 0.5 }] },
  { id: 'sn-vui-ve', name: 'Sinh nhật vui vẻ', occasion: 'bday', deco: 'party_popper', decoPos: 'both', palette: 'purple', fontSet: 'f2', lines: [
    { t: 'Sinh nhật', role: 'script', c: 'b' }, { t: 'Vui vẻ', role: 'bold', c: 'a', s: 1.1 }] },
  { id: 'just-married', name: 'Just Married', occasion: 'wedding', deco: 'ring', decoPos: 'right', palette: 'gold', fontSet: 'f4', lines: [
    { t: 'Just', role: 'script', c: 'b', s: 0.8 }, { t: 'Married', role: 'script', c: 'a', s: 1.25 }, { t: 'Quốc Bảo & Thu Hà', role: 'small', c: 'b', s: 0.45 }] },
  { id: 'hanh-phuc', name: 'Hạnh phúc', occasion: 'wedding', deco: 'red_heart', decoPos: 'both', palette: 'red', fontSet: 'f1', lines: [
    { t: 'Hạnh phúc', role: 'script', c: 'a', s: 1.1 }, { t: 'Trăm năm', role: 'bold', c: 'b', s: 0.7 }] },
  { id: 'rt-grad', name: 'Retro · Class of 2027', occasion: 'grad', deco: 'trophy', decoPos: 'right', palette: 'retro', fontSet: 'f6', lines: [
    { t: 'Class of', role: 'script', c: 'b', s: 0.6 }, { t: '2027', role: 'bold', c: 'a', s: 1.3 }] },
  { id: 'tan-cu-nhan', name: 'Tân cử nhân', occasion: 'grad', deco: 'trophy', decoPos: 'right', palette: 'navy', fontSet: 'f1', lines: [
    { t: 'Tân cử nhân', role: 'script', c: 'b', s: 1.25 }, { t: 'Graduation 2026', role: 'bold', c: 'a', s: 0.7 }] },
  { id: 'chuc-mung-tn', name: 'Chúc mừng tốt nghiệp', occasion: 'grad', deco: 'glowing_star', decoPos: 'both', palette: 'gold', fontSet: 'f3', lines: [
    { t: 'Chúc mừng', role: 'script', c: 'b', s: 0.8 }, { t: 'Tốt nghiệp', role: 'bold', c: 'a' }] },
  { id: 'tp-khai-truong', name: 'Thư pháp · Vạn sự như ý', occasion: 'open', deco: 'sparkles', decoPos: 'both', palette: 'sumi', fontSet: 'f5', lines: [
    { t: 'Vạn sự', role: 'script', c: 'b' }, { t: 'Như ý', role: 'script', c: 'a', s: 1.25 }, { t: 'Khai trương hồng phát', role: 'small', c: 'b', s: 0.45 }] },
  { id: 'khai-truong', name: 'Khai trương', occasion: 'open', deco: 'party_popper', decoPos: 'both', palette: 'red', fontSet: 'f3', lines: [
    { t: 'Khai trương', role: 'script', c: 'b', s: 0.85 }, { t: 'Hồng phát', role: 'bold', c: 'a', s: 1.15 }] },
  { id: 'tp-tet', name: 'Thư pháp · Xuân an', occasion: 'tet', deco: 'sparkles', decoPos: 'right', palette: 'sumi', fontSet: 'f5', lines: [
    { t: 'Xuân an lành', role: 'script', c: 'a', s: 1.1 }, { t: 'Tết 2027', role: 'bold', c: 'b', s: 0.6 }] },
  { id: 'tet', name: 'Chúc mừng năm mới', occasion: 'tet', deco: 'sparkles', decoPos: 'both', palette: 'red', fontSet: 'f2', lines: [
    { t: 'Chúc mừng', role: 'script', c: 'b', s: 0.8 }, { t: 'Năm mới 2027', role: 'bold', c: 'a' }, { t: 'An khang thịnh vượng', role: 'small', c: 'b', s: 0.5 }] },
  // ---- đầy tháng · thôi nôi
  { id: 'ct-baby', name: 'Dễ thương · Bé tròn 1 tuổi', occasion: 'baby', deco: 'teddy_bear', decoPos: 'both', palette: 'candy', fontSet: 'f7', lines: [
    { t: 'Bé Gia Khánh', role: 'script', c: 'b', s: 0.9 }, { t: 'Tròn 1 tuổi', role: 'bold', c: 'a', s: 0.8 }] },
  { id: 'day-thang', occasion: 'baby', name: 'Mừng đầy tháng', deco: 'teddy_bear', decoPos: 'right', palette: 'sky', fontSet: 'f2', lines: [
    { t: 'Mừng', role: 'script', c: 'b', s: 0.75 }, { t: 'Đầy Tháng', role: 'bold', c: 'a', s: 1.1 }, { t: 'Bé Gia Khánh', role: 'small', c: 'b', s: 0.5 }] },
  { id: 'thoi-noi', occasion: 'baby', name: 'Thôi nôi', deco: 'birthday_cake', decoPos: 'both', palette: 'pink', fontSet: 'f2', lines: [
    { t: 'Thôi Nôi', role: 'script', c: 'a', s: 1.2 }, { t: 'Bé Thu An · 1 tuổi', role: 'bold', c: 'b', s: 0.55 }] },
  { id: 'baby-hello', occasion: 'baby', name: 'Hello Baby', deco: 'sparkles', decoPos: 'right', palette: 'sky', fontSet: 'f3', lines: [
    { t: 'Hello', role: 'script', c: 'b', s: 0.85 }, { t: 'BABY', role: 'bold', c: 'a', s: 1.25 }] },
  // ---- cưới mở rộng
  { id: 'bride-to-be', occasion: 'wedding', name: 'Bride to be', deco: 'ring', decoPos: 'right', palette: 'pink', fontSet: 'f4', lines: [
    { t: 'Bride', role: 'script', c: 'a', s: 1.2 }, { t: 'TO BE', role: 'bold', c: 'b', s: 0.6 }] },
  { id: 'vu-quy', occasion: 'wedding', name: 'Lễ Vu Quy', deco: 'red_heart', decoPos: 'both', palette: 'red', fontSet: 'f4', lines: [
    { t: 'Lễ Vu Quy', role: 'script', c: 'a', s: 1.15 }, { t: 'Thu Hà & Quốc Bảo', role: 'small', c: 'b', s: 0.5 }] },
  { id: 'happy-wedding', occasion: 'wedding', name: 'Happy Wedding', deco: 'sparkles', decoPos: 'both', palette: 'blackgold', fontSet: 'f1', lines: [
    { t: 'Happy', role: 'script', c: 'b', s: 0.85 }, { t: 'WEDDING', role: 'bold', c: 'a', s: 1.1 }] },
  // ---- valentine · kỷ niệm
  { id: 'ct-love', name: 'Dễ thương · Yêu nhiều', occasion: 'love', deco: 'red_heart', decoPos: 'both', palette: 'candy', fontSet: 'f7', lines: [
    { t: 'Yêu nhiều', role: 'script', c: 'a', s: 1.1 }, { t: 'Mãi bên nhau', role: 'bold', c: 'b', s: 0.6 }] },
  { id: 'anniversary', occasion: 'love', name: 'Kỷ niệm ngày cưới', deco: 'red_heart', decoPos: 'right', palette: 'red', fontSet: 'f4', lines: [
    { t: 'Happy', role: 'script', c: 'b', s: 0.8 }, { t: 'Anniversary', role: 'script', c: 'a', s: 1.15 }, { t: '10 năm bên nhau', role: 'small', c: 'b', s: 0.5 }] },
  { id: 'valentine', occasion: 'love', name: 'Valentine', deco: 'red_heart', decoPos: 'both', palette: 'pink', fontSet: 'f1', lines: [
    { t: 'Happy', role: 'script', c: 'b', s: 0.8 }, { t: 'Valentine', role: 'script', c: 'a', s: 1.2 }] },
  { id: 'love-you', occasion: 'love', name: 'Love you', deco: 'gem_stone', decoPos: 'right', palette: 'purple', fontSet: 'f3', lines: [
    { t: 'Love you', role: 'script', c: 'a', s: 1.1 }, { t: 'TO THE MOON', role: 'bold', c: 'b', s: 0.55 }] },
  // ---- 8/3 · 20/10
  { id: '8-3', occasion: 'women', name: 'Quốc tế Phụ nữ', deco: 'dress', decoPos: 'right', palette: 'pink', fontSet: 'f2', lines: [
    { t: 'Happy', role: 'script', c: 'b', s: 0.8 }, { t: 'Women’s Day', role: 'script', c: 'a', s: 1.1 }, { t: '8 · 3', role: 'bold', c: 'b', s: 0.6 }] },
  { id: '20-10', occasion: 'women', name: 'Phụ nữ Việt Nam', deco: 'red_heart', decoPos: 'both', palette: 'purple', fontSet: 'f1', lines: [
    { t: 'Mừng ngày', role: 'script', c: 'b', s: 0.75 }, { t: 'Phụ nữ Việt Nam', role: 'script', c: 'a', s: 1.05 }, { t: '20 · 10', role: 'bold', c: 'b', s: 0.55 }] },
  // ---- trung thu · noel
  { id: 'trung-thu', occasion: 'season', name: 'Trung thu', deco: 'glowing_star', decoPos: 'both', palette: 'orange', fontSet: 'f2', lines: [
    { t: 'Vui Tết', role: 'script', c: 'b', s: 0.8 }, { t: 'Trung Thu', role: 'bold', c: 'a', s: 1.15 }] },
  { id: 'noel', occasion: 'season', name: 'Merry Christmas', deco: 'wrapped_gift', decoPos: 'both', palette: 'red', fontSet: 'f1', lines: [
    { t: 'Merry', role: 'script', c: 'b', s: 0.85 }, { t: 'Christmas', role: 'script', c: 'a', s: 1.2 }] },
  // ---- công ty · team
  { id: 'year-end', occasion: 'company', name: 'Year End Party', deco: 'party_popper', decoPos: 'both', palette: 'blackgold', fontSet: 'f3', lines: [
    { t: 'Year End', role: 'script', c: 'a', s: 1.05 }, { t: 'PARTY 2026', role: 'bold', c: 'b', s: 0.75 }] },
  { id: 'team-building', occasion: 'company', name: 'Team building', deco: 'rocket', decoPos: 'right', palette: 'teal', fontSet: 'f3', lines: [
    { t: 'Team', role: 'script', c: 'b', s: 0.85 }, { t: 'BUILDING', role: 'bold', c: 'a', s: 1.1 }, { t: 'Đoàn kết · Bứt phá', role: 'small', c: 'b', s: 0.5 }] },
  { id: 'sn-cong-ty', occasion: 'company', name: 'Sinh nhật công ty', deco: 'trophy', decoPos: 'right', palette: 'navy', fontSet: 'f4', lines: [
    { t: 'Happy', role: 'script', c: 'b', s: 0.8 }, { t: '10th Anniversary', role: 'bold', c: 'a', s: 0.85 }, { t: 'Cảm ơn hành trình cùng nhau', role: 'small', c: 'b', s: 0.5 }] },
  { id: 'khai-truong-2', occasion: 'open', name: 'Grand Opening', deco: 'sparkles', decoPos: 'both', palette: 'blackgold', fontSet: 'f4', lines: [
    { t: 'Grand', role: 'script', c: 'b', s: 0.85 }, { t: 'OPENING', role: 'bold', c: 'a', s: 1.1 }] },
  { id: 'tp-cuoi', name: 'Thư pháp · Hạnh phúc', occasion: 'wedding', deco: 'red_heart', decoPos: 'right', palette: 'sumi', fontSet: 'f5', lines: [
    { t: 'Hạnh phúc', role: 'script', c: 'b', s: 1.2 }, { t: 'Quốc Bảo & Thu Hà', role: 'bold', c: 'a', s: 0.55 }] },
  { id: 'rt-khai-truong', name: 'Retro · Grand Opening', occasion: 'open', deco: 'sparkles', decoPos: 'both', palette: 'retro', fontSet: 'f6', lines: [
    { t: 'Grand', role: 'script', c: 'a', s: 0.8 }, { t: 'Opening', role: 'bold', c: 'b' }, { t: 'An Khang Coffee', role: 'small', c: 'a', s: 0.42 }] },
  { id: 'ct-bday', name: 'Dễ thương · Sinh nhật bé', occasion: 'bday', deco: 'birthday_cake', decoPos: 'both', palette: 'candy', fontSet: 'f7', lines: [
    { t: 'Happy Birthday', role: 'script', c: 'b', s: 0.9 }, { t: 'Bảo Ngọc 5 tuổi', role: 'bold', c: 'a', s: 0.75 }] },
  { id: 'tp-tot-nghiep', name: 'Thư pháp · Tốt nghiệp', occasion: 'grad', deco: 'glowing_star', decoPos: 'right', palette: 'sumi', fontSet: 'f5', lines: [
    { t: 'Vững bước', role: 'script', c: 'b', s: 1.2 }, { t: 'Tốt nghiệp 2026', role: 'bold', c: 'a', s: 0.6 }] },
  { id: 'tp-hanh-phuc', occasion: 'wedding', name: 'Thư pháp · Hạnh phúc', deco: 'red_heart', decoPos: 'right', palette: 'sumi', fontSet: 'f5', lines: [
    { t: 'Hạnh phúc', role: 'script', c: 'b', s: 1.15 }, { t: 'Quốc Bảo & Thu Hà', role: 'small', c: 'a', s: 0.5 }] },
  { id: 'rt-grand-open', occasion: 'open', name: 'Retro · Grand Opening', deco: 'party_popper', decoPos: 'right', palette: 'retro', fontSet: 'f6', lines: [
    { t: 'Grand', role: 'script', c: 'a', s: 0.8 }, { t: 'OPENING', role: 'bold', c: 'b' }, { t: 'An Khang Coffee', role: 'small', c: 'a', s: 0.45 }] },
  { id: 'ct-sinh-nhat', occasion: 'bday', name: 'Dễ thương · Sinh nhật bé', deco: 'birthday_cake', decoPos: 'both', palette: 'candy', fontSet: 'f7', lines: [
    { t: 'Happy Birthday', role: 'script', c: 'b', s: 0.85 }, { t: 'Bé Bảo Ngọc', role: 'bold', c: 'a', s: 0.9 }] },
  { id: 'tp-tri-an-thay', occasion: '2011', name: 'Thư pháp · Ơn thầy', deco: 'sparkles', decoPos: 'right', palette: 'sumi', fontSet: 'f5', lines: [
    { t: 'Ơn thầy', role: 'script', c: 'b', s: 1.2 }, { t: 'Nghĩa nặng tình sâu', role: 'small', c: 'a', s: 0.5 }] },
];
export const htTpl = (id: string) => HT_TEMPLATES.find((t) => t.id === id) || HT_TEMPLATES[0];
export const htSpecFrom = (t: HtTemplate, widthMm = 500): HtSpec => ({ tpl: t.id, texts: t.lines.map((l) => l.t), palette: t.palette, fontSet: t.fontSet, deco: t.deco, widthMm });
export const htDecoUrl = (id: string) => icon3d(id);

// ghép chữ + hình trang trí lên canvas trong suốt; B = cỡ chữ gốc (px) → quyết định độ phân giải ảnh in
function compose(spec: HtSpec, deco: HTMLImageElement | null, B: number): HTMLCanvasElement {
  const t = htTpl(spec.tpl);
  const pal = HT_PALETTES.find((p) => p.id === spec.palette) || HT_PALETTES[0];
  const fs = HT_FONTSETS.find((f) => f.id === spec.fontSet) || HT_FONTSETS[0];
  const meas = document.createElement('canvas').getContext('2d')!;
  const rows = t.lines.map((l, i) => {
    const text = (spec.texts[i] ?? l.t).trim();
    const f = nameFont(l.role === 'bold' ? fs.bold : fs.script);
    const size = B * (l.s ?? (l.role === 'small' ? 0.38 : l.role === 'bold' ? 0.82 : 1)) * (l.role === 'bold' && f.id === 'bungee' ? 0.85 : 1);
    const str = l.role === 'bold' ? text.toUpperCase() : text;
    meas.font = `${f.weight} ${size}px "${f.family}"`;
    const m = meas.measureText(str);
    const w = Math.max(m.width, (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0));
    const asc = m.actualBoundingBoxAscent || size * 0.75, desc = m.actualBoundingBoxDescent || size * 0.2;
    return { str, f, size, w, asc, desc, color: l.c === 'a' ? pal.a : pal.b };
  }).filter((r) => r.str);
  const maxW = Math.max(B, ...rows.map((r) => r.w));
  const M = B * 1.2;
  const gap = B * 0.06;
  const totalH = rows.reduce((h, r) => h + r.asc + r.desc + gap, 0);
  const c = document.createElement('canvas');
  c.width = Math.ceil(maxW + M * 2); c.height = Math.ceil(totalH + M * 2);
  const ctx = c.getContext('2d')!;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const cx = c.width / 2;
  let y = M;
  rows.forEach((r) => {
    y += r.asc;
    ctx.font = `${r.f.weight} ${r.size}px "${r.f.family}"`; ctx.fillStyle = r.color;
    ctx.fillText(r.str, cx, y);
    y += r.desc + gap;
  });
  // hình trang trí bám góc dòng đầu (phải; "both" thêm bản nhỏ bên trái dòng cuối)
  if (deco && rows.length) {
    const r0 = rows[0], D = Math.max(B * 0.7, r0.asc * 1.15);
    const ar = (deco.naturalHeight || 1) / (deco.naturalWidth || 1);
    ctx.drawImage(deco, cx + r0.w / 2 - D * 0.08, M - D * 0.45, D, D * ar);
    if (spec.deco && htTpl(spec.tpl).decoPos === 'both') {
      const rl = rows[rows.length - 1], d2 = D * 0.7;
      ctx.drawImage(deco, cx - rl.w / 2 - d2 * 1.05, y - gap - rl.desc - rl.asc - d2 * 0.1, d2, d2 * ar);
    }
  }
  return trimAlpha(c);
}

// viền trắng ~2.2% bề ngang (50cm → 11mm), ảnh in ~150dpi (bảng cầm tay nhìn từ xa)
export function htBorderMm(widthMm: number) { return Math.min(14, Math.max(6, widthMm * 0.022)); }
export function buildHashtag(spec: HtSpec, deco: HTMLImageElement | null, quality: 'thumb' | 'full' = 'full'): CutResult {
  const B = quality === 'thumb' ? 70 : Math.min(420, Math.max(200, spec.widthMm * 0.55));
  const art = compose(spec, deco, B);
  const b = htBorderMm(spec.widthMm);
  const P = art.width / Math.max(50, spec.widthMm - b * 2);
  return diecutFromArt(art, { sizeMm: spec.widthMm, borderMm: b, edge: '#FFFFFF', P });
}
