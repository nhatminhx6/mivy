'use client';
// Sticker + móc khoá mica: ghép HÌNH (ảnh tách nền / hình 3D) + CHỮ → dò đường cắt theo hình (die-cut) bằng code.
// Đường cắt = viền alpha nở ra `border` mm (khoảng cách Euclid chính xác) → lấp lỗ → dò biên → làm mượt.
// Xuất SVG đúng mm, 2 lớp: "In" (hình + nền) và "CutContour" (đường cắt, spot 100% Magenta chuẩn RIP) — máy cắt decal/laser đọc thẳng.
import { useId, type CSSProperties } from 'react';
import { nameFont } from './card-engine';

export type CutKind = 'sticker' | 'keychain';
export type CutShape = 'diecut' | 'circle' | 'rounded' | 'heart' | 'oval' | 'label' | 'arch' | 'scallop' | 'burst';
export type TextPos = 'below' | 'above' | 'side' | 'over' | 'only';
export type Material = 'clear' | 'white';

export const CUT_SHAPES: { id: CutShape; name: string }[] = [
  { id: 'diecut', name: 'Cắt theo hình' },
  { id: 'circle', name: 'Tròn' },
  { id: 'rounded', name: 'Vuông bo góc' },
  { id: 'heart', name: 'Trái tim' },
  { id: 'oval', name: 'Bầu dục' },
  { id: 'label', name: 'Nhãn ngang' },
  { id: 'arch', name: 'Vòm' },
  { id: 'scallop', name: 'Viền sò' },
  { id: 'burst', name: 'Nổ sao' },
];
export const TEXT_POS: { id: TextPos; name: string }[] = [
  { id: 'below', name: 'Chữ dưới hình' },
  { id: 'above', name: 'Chữ trên hình' },
  { id: 'side', name: 'Chữ cạnh hình' },
  { id: 'over', name: 'Chữ đè lên hình' },
  { id: 'only', name: 'Chỉ chữ' },
];
export const STICKER_SIZES = [30, 40, 50, 60, 80, 100];
export const KEYCHAIN_SIZES = [40, 50, 60, 70];
export const EDGE_COLORS = ['#FFFFFF', '#FFE4EE', '#FFF1C2', '#DDEEFF', '#E9E1FF', '#111827', '#F43F5E', '#2C78DC'];
export const TEXT_COLORS = ['#111827', '#FFFFFF', '#E3437A', '#2C78DC', '#E58F00', '#7446D6', '#B08D57', '#DC2626', '#0F766E'];
export const STROKE_COLORS = ['', '#FFFFFF', '#111827'];

export interface CutSpec {
  kind: CutKind; shape: CutShape; sizeMm: number; borderMm: number; edge: string;
  text: string; font: string; textColor: string; textStroke: string; textPos: TextPos; material: Material;
}

export const ICONS_3D = [
  'red_heart', 'birthday_cake', 'party_popper', 'wrapped_gift', 'teddy_bear', 'ring', 'crown', 'gem_stone', 'glowing_star', 'sparkles', 'lotion_bottle',
  'bubble_tea', 'hot_beverage', 'pizza', 'hamburger', 'fire', 'rocket', 'airplane', 'video_game', 'camera', 'potted_plant',
  'house', 'trophy', 'thumbs_up', 'light_bulb', 'robot', 'dress', 'lipstick', 'high_heeled_shoe', 'handbag', 't_shirt',
  'running_shoe', 'shopping_bags', 'money_bag', 'delivery_truck', 'beach_with_umbrella', 'artist_palette', 'alarm_clock', 'laptop',
  'package', 'megaphone', 'calendar', 'check_mark_button', 'shopping_cart', 'pill', 'brain', 'mobile_phone',
];
export const icon3d = (id: string) => `/illustrations/fluent3d/${id}.png`;

export interface CutPreset { id: string; kind: CutKind; niche: string; name: string; icon: string | null; spec: Partial<CutSpec> }
// nhóm ngành để lọc mẫu (chip trong studio) — chỉ hiện nhóm có mẫu của loại đang xem
export const CUT_NICHES: { id: string; name: string }[] = [
  { id: 'fnb', name: 'Đồ ăn · uống' }, { id: 'beauty', name: 'Mỹ phẩm · nước hoa' }, { id: 'shop', name: 'Shop online' },
  { id: 'party', name: 'Cưới · sinh nhật' }, { id: 'baby', name: 'Mẹ & bé' }, { id: 'school', name: 'Học sinh' },
  { id: 'event', name: 'Sự kiện' }, { id: 'holiday', name: 'Lễ Tết' },
  { id: 'name', name: 'Tên riêng' }, { id: 'couple', name: 'Cặp đôi' }, { id: 'fun', name: 'Sở thích' }, { id: 'brand', name: 'Quà shop · sự kiện' },
];
export const CUT_PRESETS: CutPreset[] = [
  { id: 'thanks', kind: 'sticker', niche: 'shop', name: 'Tem cảm ơn', icon: 'red_heart', spec: { shape: 'circle', edge: '#FFE4EE', text: 'Cảm ơn bạn\nđã ủng hộ!', font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'bday', kind: 'sticker', niche: 'party', name: 'Sinh nhật', icon: 'birthday_cake', spec: { shape: 'diecut', edge: '#FFFFFF', text: 'Happy Birthday', font: 'lobster', textColor: '#E3437A', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'married', kind: 'sticker', niche: 'party', name: 'Đám cưới', icon: 'ring', spec: { shape: 'diecut', edge: '#FFFFFF', text: 'Just Married', font: 'greatvibes', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'boba', kind: 'sticker', niche: 'fnb', name: 'Trà sữa', icon: 'bubble_tea', spec: { shape: 'diecut', edge: '#FFFFFF', text: 'Trà sữa nè!', font: 'baloo', textColor: '#7446D6', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'coffee', kind: 'sticker', niche: 'fnb', name: 'Cà phê', icon: 'hot_beverage', spec: { shape: 'rounded', edge: '#FFF1C2', text: 'Cà phê\nsữa đá', font: 'baloo', textColor: '#7C3F00', textStroke: '', textPos: 'below' } },
  { id: 'hot', kind: 'sticker', niche: 'shop', name: 'Hot', icon: 'fire', spec: { shape: 'diecut', edge: '#FFFFFF', text: 'HOT', font: 'bungee', textColor: '#DC2626', textStroke: '#FFFFFF', textPos: 'over' } },
  { id: 'handmade', kind: 'sticker', niche: 'shop', name: 'Handmade', icon: 'sparkles', spec: { shape: 'circle', edge: '#E9E1FF', text: 'Handmade\nwith love', font: 'dancing', textColor: '#7446D6', textStroke: '', textPos: 'below' } },
  { id: 'baby', kind: 'sticker', niche: 'baby', name: 'Chữ tròn', icon: null, spec: { shape: 'diecut', edge: '#FFFFFF', text: 'Bé yêu\ncủa mẹ', font: 'lobster', textColor: '#2C78DC', textStroke: '', textPos: 'only' } },
  { id: 'queen', kind: 'sticker', niche: 'beauty', name: 'Queen', icon: 'crown', spec: { shape: 'heart', edge: '#FFE4EE', text: 'Queen', font: 'greatvibes', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'ship', kind: 'sticker', niche: 'shop', name: 'Đã đóng gói', icon: 'delivery_truck', spec: { shape: 'rounded', edge: '#DDEEFF', text: 'Đóng gói\ncẩn thận', font: 'montserrat', textColor: '#2C78DC', textStroke: '', textPos: 'below' } },
  // --- Tem nước hoa chiết: mỗi mẫu một bố cục (sang, tối giản, hợp chai chiết) ---
  { id: 'perfume-script', kind: 'sticker', niche: 'beauty', name: 'Nước hoa · script', icon: null, spec: { shape: 'circle', edge: '#FFF1C2', text: 'Rose Blanc\n10ml', font: 'greatvibes', textColor: '#B08D57', textStroke: '', textPos: 'only' } },
  { id: 'perfume-bottle', kind: 'sticker', niche: 'beauty', name: 'Nước hoa · chai', icon: 'lotion_bottle', spec: { shape: 'rounded', edge: '#FFFFFF', text: 'Eau de Nuit\n10ml', font: 'cormorant', textColor: '#111827', textStroke: '', textPos: 'below' } },
  { id: 'perfume-noir', kind: 'sticker', niche: 'beauty', name: 'Nước hoa · noir', icon: null, spec: { shape: 'rounded', edge: '#111827', text: 'NOIR\n50ml', font: 'playfair', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'perfume-gem', kind: 'sticker', niche: 'beauty', name: 'Nước hoa · đá quý', icon: 'gem_stone', spec: { shape: 'circle', edge: '#FFE4EE', text: 'Velvet\nBloom', font: 'allura', textColor: '#B4234A', textStroke: '', textPos: 'below' } },
  { id: 'perfume-seal', kind: 'sticker', niche: 'beauty', name: 'Niêm phong chiết', icon: 'glowing_star', spec: { shape: 'circle', edge: '#E9E1FF', text: 'Nước hoa\nchiết · 10ml', font: 'montserrat', textColor: '#7446D6', textStroke: '', textPos: 'below' } },
  { id: 'perfume-sparkle', kind: 'sticker', niche: 'beauty', name: 'Nước hoa · lấp lánh', icon: 'sparkles', spec: { shape: 'diecut', edge: '#FFFFFF', text: 'Floral', font: 'dancing', textColor: '#E3437A', textStroke: '#FFFFFF', textPos: 'over' } },
  // --- Tem nhãn F&B (quán ăn, cà phê, tiệm bánh): dán ly, nhãn hộp, logo, niêm phong ---
  { id: 'fnb-cup-seal', kind: 'sticker', niche: 'fnb', name: 'Niêm phong ly', icon: 'glowing_star', spec: { shape: 'circle', edge: '#FFF1C2', text: 'Đã niêm phong\nan toàn', font: 'montserrat', textColor: '#B45309', textStroke: '', textPos: 'below' } },
  { id: 'fnb-box', kind: 'sticker', niche: 'fnb', name: 'Nhãn hộp cơm', icon: 'hamburger', spec: { shape: 'rounded', edge: '#DDEEFF', text: 'Cơm nhà\nngon mỗi ngày', font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'below' } },
  { id: 'fnb-pizza', kind: 'sticker', niche: 'fnb', name: 'Món nóng giòn', icon: 'pizza', spec: { shape: 'diecut', edge: '#FFFFFF', text: 'Nóng giòn', font: 'bungee', textColor: '#DC2626', textStroke: '#FFFFFF', textPos: 'over' } },
  { id: 'fnb-bakery', kind: 'sticker', niche: 'fnb', name: 'Tiệm bánh', icon: 'birthday_cake', spec: { shape: 'diecut', edge: '#FFE4EE', text: 'Fresh Bakery', font: 'dancing', textColor: '#E3437A', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'fnb-logo-badge', kind: 'sticker', niche: 'fnb', name: 'Logo quán', icon: null, spec: { shape: 'circle', edge: '#111827', text: 'COFFEE\n& TEA', font: 'montserrat', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'fnb-thanks-order', kind: 'sticker', niche: 'fnb', name: 'Cảm ơn đặt món', icon: 'shopping_bags', spec: { shape: 'rounded', edge: '#E9E1FF', text: 'Cảm ơn\nđã đặt món', font: 'baloo', textColor: '#7446D6', textStroke: '', textPos: 'below' } },
  { id: 'k-bear', kind: 'keychain', niche: 'name', name: 'Tên + gấu', icon: 'teddy_bear', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: 'Bảo Anh', font: 'lobster', textColor: '#E3437A', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'k-couple', kind: 'keychain', niche: 'couple', name: 'Cặp đôi', icon: 'red_heart', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: 'Khang & Vy', font: 'greatvibes', textColor: '#B4234A', textStroke: '#FFFFFF', textPos: 'over' } },
  { id: 'k-boba', kind: 'keychain', niche: 'fun', name: 'Trà sữa', icon: 'bubble_tea', spec: { shape: 'diecut', material: 'white', edge: '#FFFFFF', text: 'Boba', font: 'baloo', textColor: '#7446D6', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'k-star', kind: 'keychain', niche: 'fun', name: 'Lucky', icon: 'glowing_star', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: 'LUCKY', font: 'bungee', textColor: '#E58F00', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'k-gem', kind: 'keychain', niche: 'name', name: 'Tròn', icon: 'gem_stone', spec: { shape: 'circle', material: 'white', edge: '#DDEEFF', text: 'Ngọc', font: 'dancing', textColor: '#2C78DC', textStroke: '', textPos: 'below' } },
  { id: 'k-heart', kind: 'keychain', niche: 'name', name: 'Trái tim', icon: 'teddy_bear', spec: { shape: 'heart', material: 'white', edge: '#FFE4EE', text: 'Bé Na', font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'k-rocket', kind: 'keychain', niche: 'fun', name: 'Tên lửa', icon: 'rocket', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: 'To the moon', font: 'montserrat', textColor: '#2C78DC', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'k-game', kind: 'keychain', niche: 'fun', name: 'Gamer', icon: 'video_game', spec: { shape: 'rounded', material: 'white', edge: '#111827', text: 'GAMER', font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'below' } },
  // --- Kho mở rộng (11/2026): mỗi mẫu khác bố cục — hình cắt × vị trí chữ × font ---
  { id: 'fnb-boba-arch', kind: 'sticker', niche: 'fnb', name: "Trà sữa · vòm", icon: 'bubble_tea', spec: { shape: 'arch', edge: '#F3E8FF', text: "Trà sữa\nnhà làm", font: 'baloo', textColor: '#7446D6', textStroke: '', textPos: 'above' } },
  { id: 'fnb-coffee-label', kind: 'sticker', niche: 'fnb', name: "Cà phê · nhãn ngang", icon: 'hot_beverage', spec: { shape: 'label', edge: '#FFF1C2', text: "Cà phê\nmuối", font: 'montserrat', textColor: '#7C3F00', textStroke: '', textPos: 'side' } },
  { id: 'fnb-coffee-stamp', kind: 'sticker', niche: 'fnb', name: "Con dấu cà phê", icon: null, spec: { shape: 'scallop', edge: '#7C3F00', text: "BREW\nDAILY", font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'fnb-bakery-oval', kind: 'sticker', niche: 'fnb', name: "Tiệm bánh · bầu dục", icon: 'birthday_cake', spec: { shape: 'oval', edge: '#FFE4EE', text: "Tiệm bánh\nThu Hà", font: 'dancing', textColor: '#B4234A', textStroke: '', textPos: 'side' } },
  { id: 'fnb-snack-burst', kind: 'sticker', niche: 'fnb', name: "Ăn vặt cay", icon: 'fire', spec: { shape: 'burst', edge: '#FFF1C2', text: "CAY!", font: 'bungee', textColor: '#DC2626', textStroke: '#FFFFFF', textPos: 'over' } },
  { id: 'fnb-burger', kind: 'sticker', niche: 'fnb', name: "Ăn vặt", icon: 'hamburger', spec: { shape: 'diecut', edge: '#FFFFFF', text: "Ăn vặt", font: 'lobster', textColor: '#E58F00', textStroke: '#FFFFFF', textPos: 'above' } },
  { id: 'fnb-pizza-circle', kind: 'sticker', niche: 'fnb', name: "Pizza lò củi", icon: 'pizza', spec: { shape: 'circle', edge: '#FFF7ED', text: "Pizza\nlò củi", font: 'playfair', textColor: '#DC2626', textStroke: '', textPos: 'below' } },
  { id: 'fnb-hsd', kind: 'sticker', niche: 'fnb', name: "Nhãn NSX/HSD", icon: null, spec: { shape: 'label', edge: '#FFFFFF', text: "NSX: __/__/__\nHSD: __/__/__", font: 'montserrat', textColor: '#111827', textStroke: '', textPos: 'only' } },
  { id: 'fnb-less-sugar', kind: 'sticker', niche: 'fnb', name: "Ít đường ít đá", icon: null, spec: { shape: 'rounded', edge: '#DDEEFF', text: "ÍT ĐƯỜNG\nÍT ĐÁ", font: 'bungee', textColor: '#2C78DC', textStroke: '', textPos: 'only' } },
  { id: 'fnb-takeaway', kind: 'sticker', niche: 'fnb', name: "Mang đi", icon: 'shopping_bags', spec: { shape: 'arch', edge: '#FFFFFF', text: "Mang đi\nvui vẻ", font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'fnb-topping-heart', kind: 'sticker', niche: 'fnb', name: "Full topping", icon: 'bubble_tea', spec: { shape: 'heart', edge: '#E9E1FF', text: "Topping", font: 'baloo', textColor: '#7446D6', textStroke: '', textPos: 'below' } },
  { id: 'beauty-lip-arch', kind: 'sticker', niche: 'beauty', name: "Son handmade", icon: 'lipstick', spec: { shape: 'arch', edge: '#FFE4EE', text: "Son\nhandmade", font: 'cormorant', textColor: '#B4234A', textStroke: '', textPos: 'below' } },
  { id: 'beauty-serum-label', kind: 'sticker', niche: 'beauty', name: "Serum · nhãn ngang", icon: 'lotion_bottle', spec: { shape: 'label', edge: '#F5EFE6', text: "Serum\nphục hồi", font: 'playfair', textColor: '#111827', textStroke: '', textPos: 'side' } },
  { id: 'beauty-organic', kind: 'sticker', niche: 'beauty', name: "Organic · viền sò", icon: 'potted_plant', spec: { shape: 'scallop', edge: '#FFF7ED', text: "Organic", font: 'allura', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'beauty-maison', kind: 'sticker', niche: 'beauty', name: "Maison · bầu dục", icon: null, spec: { shape: 'oval', edge: '#111827', text: "Maison\nThu Hà", font: 'greatvibes', textColor: '#E8C77E', textStroke: '', textPos: 'only' } },
  { id: 'beauty-boutique', kind: 'sticker', niche: 'beauty', name: "Boutique", icon: 'dress', spec: { shape: 'diecut', edge: '#FFFFFF', text: "Boutique", font: 'playfair', textColor: '#111827', textStroke: '#FFFFFF', textPos: 'above' } },
  { id: 'beauty-new-burst', kind: 'sticker', niche: 'beauty', name: "Hàng mới về", icon: 'gem_stone', spec: { shape: 'burst', edge: '#E9E1FF', text: "NEW", font: 'bungee', textColor: '#7446D6', textStroke: '#FFFFFF', textPos: 'over' } },
  { id: 'beauty-heel', kind: 'sticker', niche: 'beauty', name: "Gu sang", icon: 'high_heeled_shoe', spec: { shape: 'circle', edge: '#FFFFFF', text: "Gu sang", font: 'alexbrush', textColor: '#B4234A', textStroke: '', textPos: 'below' } },
  { id: 'beauty-soap', kind: 'sticker', niche: 'beauty', name: "Xà phòng thiên nhiên", icon: 'sparkles', spec: { shape: 'rounded', edge: '#FFF1C2', text: "Xà phòng\nthiên nhiên", font: 'cormorant', textColor: '#7C3F00', textStroke: '', textPos: 'above' } },
  { id: 'perfume-oud-arch', kind: 'sticker', niche: 'beauty', name: "Nước hoa · vòm", icon: null, spec: { shape: 'arch', edge: '#3B2A1A', text: "Oud\nWood\n5ml", font: 'cormorant', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'shop-5star', kind: 'sticker', niche: 'shop', name: "Đánh giá 5 sao", icon: 'glowing_star', spec: { shape: 'burst', edge: '#FFF1C2', text: "5 sao\nnha!", font: 'baloo', textColor: '#E58F00', textStroke: '', textPos: 'below' } },
  { id: 'shop-freeship', kind: 'sticker', niche: 'shop', name: "Freeship", icon: 'delivery_truck', spec: { shape: 'label', edge: '#FFFFFF', text: "FREESHIP", font: 'bungee', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'shop-fragile', kind: 'sticker', niche: 'shop', name: "Hàng dễ vỡ", icon: null, spec: { shape: 'label', edge: '#DC2626', text: "HÀNG DỄ VỠ\nNhẹ tay giúp shop", font: 'montserrat', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'shop-thanks-oval', kind: 'sticker', niche: 'shop', name: "Thank you · bầu dục", icon: 'red_heart', spec: { shape: 'oval', edge: '#FFFFFF', text: "Thank\nyou!", font: 'lobster', textColor: '#E3437A', textStroke: '', textPos: 'side' } },
  { id: 'shop-checked', kind: 'sticker', niche: 'shop', name: "Đã kiểm hàng", icon: 'package', spec: { shape: 'arch', edge: '#FFF1C2', text: "Đã kiểm\nhàng", font: 'montserrat', textColor: '#7C3F00', textStroke: '', textPos: 'below' } },
  { id: 'shop-sale', kind: 'sticker', niche: 'shop', name: "Sale 50%", icon: null, spec: { shape: 'burst', edge: '#DC2626', text: "SALE\n50%", font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'shop-rebuy', kind: 'sticker', niche: 'shop', name: "Mua lần 2", icon: 'shopping_cart', spec: { shape: 'circle', edge: '#F3E8FF', text: "Mua lần 2\ngiảm 10%", font: 'baloo', textColor: '#7446D6', textStroke: '', textPos: 'above' } },
  { id: 'shop-review', kind: 'sticker', niche: 'shop', name: "Review nhận quà", icon: 'thumbs_up', spec: { shape: 'rounded', edge: '#DDEEFF', text: "Review\nnhận quà", font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'shop-unbox', kind: 'sticker', niche: 'shop', name: "Quay video mở hàng", icon: 'wrapped_gift', spec: { shape: 'scallop', edge: '#FFE4EE', text: "Quay video\nkhi mở hàng", font: 'montserrat', textColor: '#B4234A', textStroke: '', textPos: 'below' } },
  { id: 'shop-genuine', kind: 'sticker', niche: 'shop', name: "Chính hãng", icon: 'check_mark_button', spec: { shape: 'diecut', edge: '#FFFFFF', text: "Chính\nhãng", font: 'montserrat', textColor: '#111827', textStroke: '#FFFFFF', textPos: 'side' } },
  { id: 'shop-love-heart', kind: 'sticker', niche: 'shop', name: "Made with love", icon: null, spec: { shape: 'heart', edge: '#E3437A', text: "Made\nwith love", font: 'dancing', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'shop-logo', kind: 'sticker', niche: 'shop', name: "Logo shop", icon: 'shopping_bags', spec: { shape: 'circle', edge: '#FFFFFF', text: "Gia Khánh\nStore", font: 'playfair', textColor: '#111827', textStroke: '', textPos: 'below' } },
  { id: 'wed-arch', kind: 'sticker', niche: 'party', name: "Cưới · vòm tên", icon: 'ring', spec: { shape: 'arch', edge: '#FFFFFF', text: "Quốc Bảo\n& Thu Hà", font: 'greatvibes', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'wed-date', kind: 'sticker', niche: 'party', name: "Save the date", icon: null, spec: { shape: 'oval', edge: '#FFF7F0', text: "Save the date\n12.12.2026", font: 'cormorant', textColor: '#B4234A', textStroke: '', textPos: 'only' } },
  { id: 'wed-heart', kind: 'sticker', niche: 'party', name: "Tim tên cưới", icon: null, spec: { shape: 'heart', edge: '#B4234A', text: "B & H", font: 'greatvibes', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'wed-thanks', kind: 'sticker', niche: 'party', name: "Cảm ơn khách cưới", icon: 'red_heart', spec: { shape: 'scallop', edge: '#FFE4EE', text: "Thank you", font: 'alexbrush', textColor: '#B4234A', textStroke: '', textPos: 'above' } },
  { id: 'wed-gift', kind: 'sticker', niche: 'party', name: "Quà cưới", icon: 'wrapped_gift', spec: { shape: 'label', edge: '#FFF7F0', text: "Quà cưới\nBảo & Hà", font: 'playfair', textColor: '#B4234A', textStroke: '', textPos: 'side' } },
  { id: 'bday-burst', kind: 'sticker', niche: 'party', name: "Sinh nhật · nổ sao", icon: 'party_popper', spec: { shape: 'burst', edge: '#FFF1C2', text: "Sinh nhật\nvui vẻ!", font: 'baloo', textColor: '#E58F00', textStroke: '', textPos: 'below' } },
  { id: 'bday-name', kind: 'sticker', niche: 'party', name: "Bé Su 3 tuổi", icon: 'birthday_cake', spec: { shape: 'diecut', edge: '#FFFFFF', text: "Bé Su\n3 tuổi", font: 'lobster', textColor: '#2C78DC', textStroke: '#FFFFFF', textPos: 'above' } },
  { id: 'bday-oval', kind: 'sticker', niche: 'party', name: "Happy Birthday · bầu dục", icon: 'party_popper', spec: { shape: 'oval', edge: '#F3E8FF', text: "Happy\nBirthday", font: 'dancing', textColor: '#7446D6', textStroke: '', textPos: 'side' } },
  { id: 'month-circle', kind: 'sticker', niche: 'party', name: "Đầy tháng bé", icon: 'teddy_bear', spec: { shape: 'circle', edge: '#DDEEFF', text: "Đầy tháng\nbé Bin", font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'below' } },
  { id: 'month-scallop', kind: 'sticker', niche: 'party', name: "Mừng đầy tháng", icon: null, spec: { shape: 'scallop', edge: '#FFE4EE', text: "Mừng\nđầy tháng", font: 'lobster', textColor: '#E3437A', textStroke: '', textPos: 'only' } },
  { id: 'bday-queen', kind: 'sticker', niche: 'party', name: "Birthday Queen", icon: 'crown', spec: { shape: 'arch', edge: '#111827', text: "Birthday\nQueen", font: 'greatvibes', textColor: '#E8C77E', textStroke: '', textPos: 'below' } },
  { id: 'baby-bear-arch', kind: 'sticker', niche: 'baby', name: "Tên bé · vòm", icon: 'teddy_bear', spec: { shape: 'arch', edge: '#FFE4EE', text: "Bé Na", font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'baby-bottle', kind: 'sticker', niche: 'baby', name: "Nhãn bình sữa", icon: 'teddy_bear', spec: { shape: 'label', edge: '#DDEEFF', text: "Bình sữa\ncủa Bin", font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'baby-love', kind: 'sticker', niche: 'baby', name: "Con yêu", icon: null, spec: { shape: 'heart', edge: '#E3437A', text: "Con yêu", font: 'lobster', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'baby-good', kind: 'sticker', niche: 'baby', name: "Ngoan quá", icon: 'glowing_star', spec: { shape: 'scallop', edge: '#FFF1C2', text: "Ngoan\nquá!", font: 'baloo', textColor: '#E58F00', textStroke: '', textPos: 'above' } },
  { id: 'baby-medicine', kind: 'sticker', niche: 'baby', name: "Thuốc của bé", icon: 'pill', spec: { shape: 'rounded', edge: '#FFFFFF', text: "Thuốc\ncủa bé", font: 'montserrat', textColor: '#DC2626', textStroke: '', textPos: 'side' } },
  { id: 'baby-shop', kind: 'sticker', niche: 'baby', name: "Shop mẹ & bé", icon: 'teddy_bear', spec: { shape: 'oval', edge: '#FFFFFF', text: "Mẹ & Bé\nGia Khánh", font: 'baloo', textColor: '#7446D6', textStroke: '', textPos: 'side' } },
  { id: 'baby-great', kind: 'sticker', niche: 'baby', name: "Giỏi lắm", icon: 'thumbs_up', spec: { shape: 'burst', edge: '#DDEEFF', text: "Giỏi\nlắm!", font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'below' } },
  { id: 'school-name', kind: 'sticker', niche: 'school', name: "Nhãn vở chữ", icon: null, spec: { shape: 'label', edge: '#FFFFFF', text: "Lê Gia Khánh\nLớp 3A", font: 'montserrat', textColor: '#111827', textStroke: '', textPos: 'only' } },
  { id: 'school-name-rocket', kind: 'sticker', niche: 'school', name: "Nhãn vở tên lửa", icon: 'rocket', spec: { shape: 'label', edge: '#DDEEFF', text: "Thu Hà\nLớp 5B", font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'school-subject', kind: 'sticker', niche: 'school', name: "Nhãn môn học", icon: 'light_bulb', spec: { shape: 'oval', edge: '#FFF1C2', text: "Vở\nToán", font: 'baloo', textColor: '#E58F00', textStroke: '', textPos: 'side' } },
  { id: 'school-ten', kind: 'sticker', niche: 'school', name: "Điểm 10", icon: 'glowing_star', spec: { shape: 'burst', edge: '#FFF1C2', text: "10", font: 'bungee', textColor: '#DC2626', textStroke: '#FFFFFF', textPos: 'over' } },
  { id: 'school-smart', kind: 'sticker', niche: 'school', name: "Học giỏi", icon: 'brain', spec: { shape: 'circle', edge: '#F3E8FF', text: "Học giỏi", font: 'baloo', textColor: '#7446D6', textStroke: '', textPos: 'below' } },
  { id: 'school-gamer', kind: 'sticker', niche: 'school', name: "Tên · game", icon: 'video_game', spec: { shape: 'arch', edge: '#2C78DC', text: "Quốc Bảo", font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'below' } },
  { id: 'school-art', kind: 'sticker', niche: 'school', name: "Lớp vẽ", icon: 'artist_palette', spec: { shape: 'diecut', edge: '#FFFFFF', text: "Lớp vẽ\nThu Hà", font: 'lobster', textColor: '#E3437A', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'school-ontime', kind: 'sticker', niche: 'school', name: "Đúng giờ", icon: 'alarm_clock', spec: { shape: 'rounded', edge: '#FFFFFF', text: "Đúng giờ\nnha!", font: 'baloo', textColor: '#DC2626', textStroke: '', textPos: 'above' } },
  { id: 'event-open', kind: 'sticker', niche: 'event', name: "Khai trương", icon: 'megaphone', spec: { shape: 'burst', edge: '#FFF1C2', text: "Khai\ntrương", font: 'bungee', textColor: '#DC2626', textStroke: '', textPos: 'below' } },
  { id: 'event-grand', kind: 'sticker', niche: 'event', name: "Grand Opening", icon: 'party_popper', spec: { shape: 'label', edge: '#111827', text: "GRAND\nOPENING", font: 'montserrat', textColor: '#FFFFFF', textStroke: '', textPos: 'side' } },
  { id: 'event-winner', kind: 'sticker', niche: 'event', name: "Winner", icon: 'trophy', spec: { shape: 'scallop', edge: '#FFFFFF', text: "Winner", font: 'playfair', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'event-date', kind: 'sticker', niche: 'event', name: "Hẹn ngày", icon: 'calendar', spec: { shape: 'oval', edge: '#FFFFFF', text: "Hẹn bạn\n20.12", font: 'montserrat', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'event-vip', kind: 'sticker', niche: 'event', name: "VIP", icon: null, spec: { shape: 'circle', edge: '#111827', text: "VIP", font: 'bungee', textColor: '#E8C77E', textStroke: '', textPos: 'only' } },
  { id: 'event-launch', kind: 'sticker', niche: 'event', name: "Ra mắt", icon: 'rocket', spec: { shape: 'arch', edge: '#E9E1FF', text: "Ra mắt", font: 'baloo', textColor: '#7446D6', textStroke: '', textPos: 'above' } },
  { id: 'event-gift', kind: 'sticker', niche: 'event', name: "Quà tặng", icon: 'wrapped_gift', spec: { shape: 'diecut', edge: '#FFFFFF', text: "Quà\ntặng", font: 'lobster', textColor: '#DC2626', textStroke: '#FFFFFF', textPos: 'side' } },
  { id: 'tet-burst', kind: 'sticker', niche: 'holiday', name: "Tết an khang", icon: null, spec: { shape: 'burst', edge: '#C8102E', text: "Tết\nan khang", font: 'lobster', textColor: '#FFE08A', textStroke: '', textPos: 'only' } },
  { id: 'tet-lixi', kind: 'sticker', niche: 'holiday', name: "Lì xì", icon: 'money_bag', spec: { shape: 'arch', edge: '#C8102E', text: "Lì xì\nmay mắn", font: 'baloo', textColor: '#FFE08A', textStroke: '', textPos: 'below' } },
  { id: 'tet-wish', kind: 'sticker', niche: 'holiday', name: "Vạn sự như ý", icon: 'glowing_star', spec: { shape: 'scallop', edge: '#FFF1C2', text: "Vạn sự\nnhư ý", font: 'playfair', textColor: '#C8102E', textStroke: '', textPos: 'above' } },
  { id: 'mid-autumn', kind: 'sticker', niche: 'holiday', name: "Trung Thu đoàn viên", icon: null, spec: { shape: 'circle', edge: '#1E2A5A', text: "Trung Thu\nđoàn viên", font: 'dancing', textColor: '#FFE08A', textStroke: '', textPos: 'only' } },
  { id: 'mid-autumn-box', kind: 'sticker', niche: 'holiday', name: "Hộp bánh Trung Thu", icon: 'glowing_star', spec: { shape: 'oval', edge: '#FFF1C2', text: "Bánh\nTrung Thu", font: 'cormorant', textColor: '#7C3F00', textStroke: '', textPos: 'side' } },
  { id: 'noel-label', kind: 'sticker', niche: 'holiday', name: "Merry Christmas", icon: 'wrapped_gift', spec: { shape: 'label', edge: '#FFFFFF', text: "Merry\nChristmas", font: 'greatvibes', textColor: '#C8102E', textStroke: '', textPos: 'side' } },
  { id: 'noel-heart', kind: 'sticker', niche: 'holiday', name: "Noel ấm áp", icon: null, spec: { shape: 'heart', edge: '#C8102E', text: "Noel\nấm áp", font: 'lobster', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'baby-fullmonth', kind: 'sticker', niche: 'baby', name: "Đầy tháng", icon: 'teddy_bear', spec: { shape: 'circle', edge: '#FFE4EE', text: "Đầy tháng\nBé Na", font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'baby-firstbday', kind: 'sticker', niche: 'baby', name: "Thôi nôi", icon: 'birthday_cake', spec: { shape: 'scallop', edge: '#FFF1C2', text: "Mừng bé\n1 tuổi", font: 'baloo', textColor: '#E58F00', textStroke: '', textPos: 'below' } },
  { id: 'baby-clothes', kind: 'sticker', niche: 'baby', name: "Nhãn quần áo bé", icon: null, spec: { shape: 'rounded', edge: '#FFFFFF', text: "Đồ của\nBé Bin", font: 'montserrat', textColor: '#2C78DC', textStroke: '', textPos: 'only' } },
  { id: 'baby-thanks', kind: 'sticker', niche: 'baby', name: "Cảm ơn mẹ bỉm", icon: 'red_heart', spec: { shape: 'circle', edge: '#FFE4EE', text: "Cảm ơn\nmẹ nhé!", font: 'lobster', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'baby-sleep', kind: 'sticker', niche: 'baby', name: "Bé đang ngủ", icon: 'glowing_star', spec: { shape: 'arch', edge: '#1E2A5A', text: "Bé đang\nngủ", font: 'baloo', textColor: '#FFE08A', textStroke: '', textPos: 'below' } },
  { id: 'baby-milk', kind: 'sticker', niche: 'baby', name: "Sữa mẹ", icon: 'calendar', spec: { shape: 'label', edge: '#DDEEFF', text: "Sữa mẹ\nNgày ___", font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'school-book', kind: 'sticker', niche: 'school', name: "Nhãn sách giáo khoa", icon: null, spec: { shape: 'label', edge: '#DDEEFF', text: "Sách Tiếng Việt\nLớp 2", font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'only' } },
  { id: 'school-star', kind: 'sticker', niche: 'school', name: "Bé ngoan", icon: 'glowing_star', spec: { shape: 'burst', edge: '#FFE4EE', text: "Bé\nngoan", font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'school-teacher', kind: 'sticker', niche: 'school', name: "Tri ân thầy cô", icon: 'red_heart', spec: { shape: 'heart', edge: '#DC2626', text: "Tri ân\nthầy cô", font: 'lobster', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'school-reward', kind: 'sticker', niche: 'school', name: "Phần thưởng", icon: 'trophy', spec: { shape: 'scallop', edge: '#FFF1C2', text: "Phần\nthưởng", font: 'bungee', textColor: '#B45309', textStroke: '', textPos: 'below' } },
  { id: 'school-lunch', kind: 'sticker', niche: 'school', name: "Hộp cơm", icon: 'house', spec: { shape: 'rounded', edge: '#FFFFFF', text: "Hộp cơm\nGia Khánh", font: 'baloo', textColor: '#16A34A', textStroke: '', textPos: 'side' } },
  { id: 'school-laptop', kind: 'sticker', niche: 'school', name: "Lớp tin học", icon: 'laptop', spec: { shape: 'oval', edge: '#E9E1FF', text: "Lớp\ntin học", font: 'montserrat', textColor: '#7446D6', textStroke: '', textPos: 'side' } },
  { id: 'event-sale', kind: 'sticker', niche: 'event', name: "Đại tiệc giảm giá", icon: 'fire', spec: { shape: 'burst', edge: '#111827', text: "SALE\nOFF", font: 'bungee', textColor: '#FDE047', textStroke: '', textPos: 'only' } },
  { id: 'event-workshop', kind: 'sticker', niche: 'event', name: "Workshop", icon: 'light_bulb', spec: { shape: 'label', edge: '#FFFFFF', text: "WORKSHOP\n20.12", font: 'montserrat', textColor: '#111827', textStroke: '', textPos: 'side' } },
  { id: 'event-thanks', kind: 'sticker', niche: 'event', name: "Cảm ơn đã đến", icon: 'red_heart', spec: { shape: 'circle', edge: '#FFFFFF', text: "Cảm ơn\nbạn đã đến", font: 'lobster', textColor: '#DC2626', textStroke: '', textPos: 'below' } },
  { id: 'event-checkin', kind: 'sticker', niche: 'event', name: "Check-in", icon: 'camera', spec: { shape: 'arch', edge: '#2C78DC', text: "Check-in\nnha!", font: 'baloo', textColor: '#FFFFFF', textStroke: '', textPos: 'below' } },
  { id: 'event-team', kind: 'sticker', niche: 'event', name: "Team building", icon: 'trophy', spec: { shape: 'rounded', edge: '#16A34A', text: "TEAM\nBUILDING", font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'event-anniv', kind: 'sticker', niche: 'event', name: "Kỷ niệm thành lập", icon: 'crown', spec: { shape: 'scallop', edge: '#111827', text: "5 năm\nđồng hành", font: 'playfair', textColor: '#E8C77E', textStroke: '', textPos: 'below' } },
  { id: 'tet-horse', kind: 'sticker', niche: 'holiday', name: "Xuân an lành", icon: null, spec: { shape: 'circle', edge: '#C8102E', text: "Xuân\nan lành", font: 'lobster', textColor: '#FFE08A', textStroke: '', textPos: 'only' } },
  { id: 'tet-gift', kind: 'sticker', niche: 'holiday', name: "Quà Tết", icon: 'wrapped_gift', spec: { shape: 'label', edge: '#FFF1C2', text: "Quà Tết\nAn Khang", font: 'playfair', textColor: '#C8102E', textStroke: '', textPos: 'side' } },
  { id: 'valentine', kind: 'sticker', niche: 'holiday', name: "Valentine", icon: 'red_heart', spec: { shape: 'heart', edge: '#FFE4EE', text: "Happy\nValentine", font: 'greatvibes', textColor: '#C8102E', textStroke: '', textPos: 'only' } },
  { id: 'women-day', kind: 'sticker', niche: 'holiday', name: "Ngày phụ nữ", icon: 'sparkles', spec: { shape: 'heart', edge: '#E3437A', text: "Mừng\n8/3", font: 'lobster', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'halloween', kind: 'sticker', niche: 'holiday', name: "Halloween", icon: 'fire', spec: { shape: 'burst', edge: '#111827', text: "HALLO\nWEEN", font: 'bungee', textColor: '#F97316', textStroke: '', textPos: 'only' } },
  { id: 'noel-gift', kind: 'sticker', niche: 'holiday', name: "Quà Giáng Sinh", icon: null, spec: { shape: 'scallop', edge: '#14532D', text: "Merry\nXmas", font: 'lobster', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'k-name-label', kind: 'keychain', niche: 'name', name: "Tên · nhãn ngang", icon: null, spec: { shape: 'label', material: 'white', edge: '#FFE4EE', text: "Thu Hà", font: 'greatvibes', textColor: '#B4234A', textStroke: '', textPos: 'only' } },
  { id: 'k-cake-arch', kind: 'keychain', niche: 'name', name: "Tên · vòm bánh", icon: 'birthday_cake', spec: { shape: 'arch', material: 'white', edge: '#FFFFFF', text: "Bé Su", font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'k-scallop', kind: 'keychain', niche: 'name', name: "Tên · viền sò", icon: 'glowing_star', spec: { shape: 'scallop', material: 'white', edge: '#FFF1C2', text: "Gia Khánh", font: 'baloo', textColor: '#E58F00', textStroke: '', textPos: 'below' } },
  { id: 'k-robot', kind: 'keychain', niche: 'name', name: "Tên · robot", icon: 'robot', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: "Gia\nKhánh", font: 'baloo', textColor: '#2C78DC', textStroke: '#FFFFFF', textPos: 'side' } },
  { id: 'k-ring', kind: 'keychain', niche: 'couple', name: "Cặp đôi · nhẫn", icon: 'ring', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: "Bảo & Hà", font: 'greatvibes', textColor: '#B08D57', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'k-couple-heart', kind: 'keychain', niche: 'couple', name: "Cặp đôi · tim chữ", icon: null, spec: { shape: 'heart', material: 'white', edge: '#E3437A', text: "B + H", font: 'lobster', textColor: '#FFFFFF', textStroke: '', textPos: 'only' } },
  { id: 'k-love-date', kind: 'keychain', niche: 'couple', name: "Ngày yêu", icon: 'red_heart', spec: { shape: 'label', material: 'white', edge: '#FFFFFF', text: "14.02\n2026", font: 'montserrat', textColor: '#B4234A', textStroke: '', textPos: 'side' } },
  { id: 'k-travel', kind: 'keychain', niche: 'fun', name: "Travel", icon: 'airplane', spec: { shape: 'oval', material: 'white', edge: '#DDEEFF', text: "Travel", font: 'lobster', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'k-hot', kind: 'keychain', niche: 'fun', name: "Hot · nổ sao", icon: 'fire', spec: { shape: 'burst', material: 'white', edge: '#FFF1C2', text: "HOT", font: 'bungee', textColor: '#DC2626', textStroke: '#FFFFFF', textPos: 'over' } },
  { id: 'k-camera', kind: 'keychain', niche: 'fun', name: "Máy ảnh", icon: 'camera', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: "Say cheese", font: 'dancing', textColor: '#111827', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'k-coffee', kind: 'keychain', niche: 'fun', name: "Coffee lover", icon: 'hot_beverage', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: "Coffee\nlover", font: 'lobster', textColor: '#7C3F00', textStroke: '#FFFFFF', textPos: 'above' } },
  { id: 'k-plant', kind: 'keychain', niche: 'fun', name: "Plant mom", icon: 'potted_plant', spec: { shape: 'rounded', material: 'white', edge: '#FFF1C2', text: "Plant\nmom", font: 'dancing', textColor: '#7C3F00', textStroke: '', textPos: 'above' } },
  { id: 'k-run', kind: 'keychain', niche: 'fun', name: "Chạy bộ", icon: 'running_shoe', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: "Run!", font: 'bungee', textColor: '#E58F00', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'k-shop', kind: 'keychain', niche: 'brand', name: "Logo shop", icon: 'shopping_bags', spec: { shape: 'circle', material: 'white', edge: '#FFFFFF', text: "Thu Hà\nShop", font: 'playfair', textColor: '#111827', textStroke: '', textPos: 'below' } },
  { id: 'k-thanks', kind: 'keychain', niche: 'brand', name: "Tri ân khách", icon: 'wrapped_gift', spec: { shape: 'arch', material: 'white', edge: '#FFFFFF', text: "Tri ân\nkhách hàng", font: 'montserrat', textColor: '#DC2626', textStroke: '', textPos: 'below' } },
  { id: 'k-team', kind: 'keychain', niche: 'brand', name: "Team", icon: 'trophy', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: "Team\nA1", font: 'bungee', textColor: '#B08D57', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'm198-freeship', kind: 'sticker', niche: 'shop', name: 'Freeship', icon: 'delivery_truck', spec: { shape: 'rounded', edge: '#DDEEFF', text: 'FREESHIP', font: 'bungee', textColor: '#2C78DC', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'm198-sale', kind: 'sticker', niche: 'shop', name: 'Sale nổ', icon: 'fire', spec: { shape: 'burst', edge: '#F43F5E', text: 'SALE\n50%', font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'over' } },
  { id: 'm198-new', kind: 'sticker', niche: 'shop', name: 'Hàng mới về', icon: 'sparkles', spec: { shape: 'scallop', edge: '#FFF1C2', text: 'Hàng mới về', font: 'baloo', textColor: '#E58F00', textStroke: '', textPos: 'below' } },
  { id: 'm198-fragile', kind: 'sticker', niche: 'shop', name: 'Hàng dễ vỡ', icon: 'package', spec: { shape: 'label', edge: '#111827', text: 'DỄ VỠ\nNhẹ tay giúp shop', font: 'montserrat', textColor: '#FFFFFF', textStroke: '', textPos: 'side' } },
  { id: 'm198-review', kind: 'sticker', niche: 'shop', name: 'Xin đánh giá 5 sao', icon: 'glowing_star', spec: { shape: 'circle', edge: '#FFF1C2', text: 'Đánh giá 5 sao\ngiúp shop nha!', font: 'baloo', textColor: '#E58F00', textStroke: '', textPos: 'below' } },
  { id: 'm198-gift', kind: 'sticker', niche: 'shop', name: 'Quà tặng kèm', icon: 'wrapped_gift', spec: { shape: 'heart', edge: '#FFE4EE', text: 'Quà tặng\ndành riêng bạn', font: 'dancing', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'm198-authentic', kind: 'sticker', niche: 'shop', name: 'Chính hãng', icon: 'check_mark_button', spec: { shape: 'scallop', edge: '#E9E1FF', text: 'CHÍNH HÃNG\n100%', font: 'montserrat', textColor: '#7446D6', textStroke: '', textPos: 'below' } },
  { id: 'm198-unbox', kind: 'sticker', niche: 'shop', name: 'Quay video khi mở hàng', icon: 'camera', spec: { shape: 'rounded', edge: '#FFFFFF', text: 'Quay video\nkhi mở hàng nhé', font: 'baloo', textColor: '#DC2626', textStroke: '', textPos: 'side' } },
  { id: 'm198-cod', kind: 'sticker', niche: 'shop', name: 'Kiểm hàng trước', icon: 'shopping_bags', spec: { shape: 'oval', edge: '#DDEEFF', text: 'Được kiểm hàng', font: 'montserrat', textColor: '#0F766E', textStroke: '', textPos: 'below' } },
  { id: 'm198-milktea-cute', kind: 'sticker', niche: 'fnb', name: 'Trà sữa · trân châu', icon: 'bubble_tea', spec: { shape: 'arch', edge: '#FFE4EE', text: 'Thêm trân châu\nthêm yêu đời', font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'm198-coffee-morning', kind: 'sticker', niche: 'fnb', name: 'Cà phê buổi sáng', icon: 'hot_beverage', spec: { shape: 'circle', edge: '#111827', text: 'Good morning', font: 'lobster', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'm198-burger', kind: 'sticker', niche: 'fnb', name: 'Burger nóng', icon: 'hamburger', spec: { shape: 'burst', edge: '#FFF1C2', text: 'Nóng hổi\nvừa thổi vừa ăn', font: 'bungee', textColor: '#DC2626', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'm198-pizza-slice', kind: 'sticker', niche: 'fnb', name: 'Pizza · niêm hộp', icon: 'pizza', spec: { shape: 'label', edge: '#FFFFFF', text: 'Niêm phong\nđảm bảo vệ sinh', font: 'montserrat', textColor: '#DC2626', textStroke: '', textPos: 'side' } },
  { id: 'm198-cake-bday', kind: 'sticker', niche: 'fnb', name: 'Bánh kem · nến', icon: 'birthday_cake', spec: { shape: 'scallop', edge: '#FFE4EE', text: 'Bánh nhà làm', font: 'dancing', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'm198-spicy', kind: 'sticker', niche: 'fnb', name: 'Độ cay', icon: 'fire', spec: { shape: 'circle', edge: '#F43F5E', text: 'CAY', font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'over' } },
  { id: 'm198-veggie', kind: 'sticker', niche: 'fnb', name: 'Món chay', icon: 'potted_plant', spec: { shape: 'oval', edge: '#FFFFFF', text: 'Món chay', font: 'playfair', textColor: '#0F766E', textStroke: '', textPos: 'side' } },
  { id: 'm198-takeaway', kind: 'sticker', niche: 'fnb', name: 'Mang đi', icon: 'shopping_bags', spec: { shape: 'rounded', edge: '#111827', text: 'TAKE AWAY', font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'below' } },
  { id: 'm198-hotline', kind: 'sticker', niche: 'fnb', name: 'Hotline đặt món', icon: 'mobile_phone', spec: { shape: 'label', edge: '#FFF1C2', text: 'Đặt món\n0909 123 456', font: 'montserrat', textColor: '#E58F00', textStroke: '', textPos: 'side' } },
  { id: 'm198-skincare', kind: 'sticker', niche: 'beauty', name: 'Skincare', icon: 'lotion_bottle', spec: { shape: 'arch', edge: '#E9E1FF', text: 'Glow every day', font: 'greatvibes', textColor: '#7446D6', textStroke: '', textPos: 'below' } },
  { id: 'm198-lipstick', kind: 'sticker', niche: 'beauty', name: 'Son môi', icon: 'lipstick', spec: { shape: 'heart', edge: '#FFE4EE', text: 'Kiss me', font: 'lobster', textColor: '#DC2626', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'm198-nail', kind: 'sticker', niche: 'beauty', name: 'Tiệm nail', icon: 'gem_stone', spec: { shape: 'scallop', edge: '#FFFFFF', text: 'Nail · Mi · Gội', font: 'cormorant', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'm198-fashion', kind: 'sticker', niche: 'shop', name: 'Shop thời trang', icon: 'dress', spec: { shape: 'oval', edge: '#111827', text: 'New Collection', font: 'playfair', textColor: '#FFFFFF', textStroke: '', textPos: 'below' } },
  { id: 'm198-shoes', kind: 'sticker', niche: 'shop', name: 'Shop giày', icon: 'running_shoe', spec: { shape: 'rounded', edge: '#DDEEFF', text: 'Bước chân\ntự tin', font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'm198-k-shop', kind: 'keychain', niche: 'brand', name: 'Móc khoá quà shop', icon: 'shopping_bags', spec: { shape: 'diecut', material: 'clear', edge: '#FFFFFF', text: 'Thank you', font: 'lobster', textColor: '#E3437A', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'm201-open', kind: 'sticker', niche: 'shop', name: 'Đang mở cửa', icon: 'house', spec: { shape: 'rounded', edge: '#0F766E', text: 'OPEN\nMở cửa 7h–22h', font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'below' } },
  { id: 'm201-wifi', kind: 'sticker', niche: 'fnb', name: 'Wifi quán', icon: 'mobile_phone', spec: { shape: 'label', edge: '#FFFFFF', text: 'Wifi: ankhang\nPass: 12345678', font: 'montserrat', textColor: '#111827', textStroke: '', textPos: 'side' } },
  { id: 'm201-qrpay', kind: 'sticker', niche: 'shop', name: 'Quét mã thanh toán', icon: 'money_bag', spec: { shape: 'rounded', edge: '#DDEEFF', text: 'Quét mã\nchuyển khoản', font: 'montserrat', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'm201-bestseller', kind: 'sticker', niche: 'fnb', name: 'Món bán chạy', icon: 'trophy', spec: { shape: 'burst', edge: '#FFF1C2', text: 'BEST\nSELLER', font: 'bungee', textColor: '#E58F00', textStroke: '#FFFFFF', textPos: 'over' } },
  { id: 'm201-limited', kind: 'sticker', niche: 'shop', name: 'Số lượng có hạn', icon: 'alarm_clock', spec: { shape: 'circle', edge: '#F43F5E', text: 'Số lượng\ncó hạn', font: 'baloo', textColor: '#FFFFFF', textStroke: '', textPos: 'over' } },
  { id: 'm201-combo', kind: 'sticker', niche: 'fnb', name: 'Combo tiết kiệm', icon: 'hamburger', spec: { shape: 'scallop', edge: '#FFE4EE', text: 'COMBO\ntiết kiệm', font: 'bungee', textColor: '#DC2626', textStroke: '', textPos: 'below' } },
  { id: 'm201-icecold', kind: 'sticker', niche: 'fnb', name: 'Uống lạnh ngon hơn', icon: 'bubble_tea', spec: { shape: 'oval', edge: '#DDEEFF', text: 'Uống lạnh\nngon hơn', font: 'baloo', textColor: '#2C78DC', textStroke: '', textPos: 'side' } },
  { id: 'm201-shake', kind: 'sticker', niche: 'fnb', name: 'Lắc đều trước khi uống', icon: 'sparkles', spec: { shape: 'rounded', edge: '#E9E1FF', text: 'Lắc đều\ntrước khi uống', font: 'baloo', textColor: '#7446D6', textStroke: '', textPos: 'below' } },
  { id: 'm201-expiry', kind: 'sticker', niche: 'fnb', name: 'Hạn dùng', icon: 'calendar', spec: { shape: 'label', edge: '#FFFFFF', text: 'NSX: ....../......\nHSD: ....../......', font: 'montserrat', textColor: '#111827', textStroke: '', textPos: 'only' } },
  { id: 'm201-homemade', kind: 'sticker', niche: 'fnb', name: 'Nhà làm', icon: 'house', spec: { shape: 'scallop', edge: '#FFF1C2', text: 'Homemade\nwith love', font: 'dancing', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'm201-nosugar', kind: 'sticker', niche: 'fnb', name: 'Ít đường', icon: 'check_mark_button', spec: { shape: 'circle', edge: '#FFFFFF', text: 'Ít ngọt', font: 'baloo', textColor: '#0F766E', textStroke: '', textPos: 'below' } },
  { id: 'm201-member', kind: 'sticker', niche: 'shop', name: 'Thành viên thân thiết', icon: 'crown', spec: { shape: 'arch', edge: '#111827', text: 'VIP\nMember', font: 'playfair', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'm201-follow', kind: 'sticker', niche: 'shop', name: 'Follow shop', icon: 'thumbs_up', spec: { shape: 'rounded', edge: '#FFE4EE', text: 'Follow shop\nnhận voucher', font: 'baloo', textColor: '#E3437A', textStroke: '', textPos: 'side' } },
  { id: 'm201-voucher', kind: 'sticker', niche: 'shop', name: 'Voucher lần sau', icon: 'wrapped_gift', spec: { shape: 'label', edge: '#FFF1C2', text: 'Giảm 10%\ncho lần sau', font: 'montserrat', textColor: '#DC2626', textStroke: '', textPos: 'side' } },
  { id: 'm201-handle', kind: 'sticker', niche: 'shop', name: 'Hàng tự tay gói', icon: 'package', spec: { shape: 'heart', edge: '#FFFFFF', text: 'Gói bằng cả\ntrái tim', font: 'dancing', textColor: '#E3437A', textStroke: '', textPos: 'below' } },
  { id: 'm201-eco', kind: 'sticker', niche: 'shop', name: 'Bao bì xanh', icon: 'potted_plant', spec: { shape: 'circle', edge: '#FFFFFF', text: 'Bao bì\nthân thiện', font: 'montserrat', textColor: '#0F766E', textStroke: '', textPos: 'below' } },
  { id: 'm201-perfume-mini', kind: 'sticker', niche: 'beauty', name: 'Nước hoa chiết 10ml', icon: 'lotion_bottle', spec: { shape: 'oval', edge: '#111827', text: 'Chiết 10ml', font: 'cormorant', textColor: '#FFFFFF', textStroke: '', textPos: 'below' } },
  { id: 'm201-spa', kind: 'sticker', niche: 'beauty', name: 'Spa thư giãn', icon: 'sparkles', spec: { shape: 'arch', edge: '#FFE4EE', text: 'Relax & Glow', font: 'greatvibes', textColor: '#B08D57', textStroke: '', textPos: 'below' } },
  { id: 'm201-organic', kind: 'sticker', niche: 'beauty', name: 'Thiên nhiên', icon: 'potted_plant', spec: { shape: 'scallop', edge: '#FFFFFF', text: 'Organic\n100% tự nhiên', font: 'playfair', textColor: '#0F766E', textStroke: '', textPos: 'below' } },
  { id: 'm201-bakery-fresh', kind: 'sticker', niche: 'fnb', name: 'Bánh mới ra lò', icon: 'birthday_cake', spec: { shape: 'burst', edge: '#FFF1C2', text: 'Mới ra lò', font: 'lobster', textColor: '#E58F00', textStroke: '#FFFFFF', textPos: 'below' } },
  { id: 'm201-pizza-hot', kind: 'sticker', niche: 'fnb', name: 'Giao nóng 30 phút', icon: 'delivery_truck', spec: { shape: 'rounded', edge: '#F43F5E', text: 'Giao nóng\n30 phút', font: 'bungee', textColor: '#FFFFFF', textStroke: '', textPos: 'side' } },
  { id: 'm201-coffee-bean', kind: 'sticker', niche: 'fnb', name: 'Cà phê rang xay', icon: 'hot_beverage', spec: { shape: 'label', edge: '#111827', text: 'Rang mộc\nxay tại quán', font: 'playfair', textColor: '#B08D57', textStroke: '', textPos: 'side' } },
  { id: 'm201-tech', kind: 'sticker', niche: 'shop', name: 'Shop điện thoại', icon: 'laptop', spec: { shape: 'rounded', edge: '#111827', text: 'Bảo hành\n12 tháng', font: 'montserrat', textColor: '#FFFFFF', textStroke: '', textPos: 'side' } },
  { id: 'm201-k-cafe', kind: 'keychain', niche: 'brand', name: 'Móc khoá quán cà phê', icon: 'hot_beverage', spec: { shape: 'diecut', material: 'white', edge: '#FFFFFF', text: 'Coffee\nlover', font: 'lobster', textColor: '#B08D57', textStroke: '#FFFFFF', textPos: 'below' } },
];

export function defaultCutSpec(kind: CutKind): CutSpec {
  return {
    kind, shape: 'diecut', sizeMm: kind === 'keychain' ? 50 : 50, borderMm: kind === 'keychain' ? 2.5 : 2.5, edge: '#FFFFFF',
    text: '', font: 'baloo', textColor: '#111827', textStroke: '', textPos: 'below', material: 'clear',
  };
}

// ---------- hằng số in ----------
const PXMM = 12;          // độ phân giải ảnh in ≈ 305dpi
const HOLE_R = 2.2;       // lỗ xỏ khoen Ø4.4mm
const TAB_R = 5;          // tai móc khoá quanh lỗ
const MARGIN = 15;        // lề quanh đường cắt trong SVG (0.1mm)

export interface CutResult {
  w: number; h: number;        // khung SVG (đơn vị 0.1mm), đã gồm lề
  d: string;                   // đường cắt
  art: { href: string; x: number; y: number; w: number; h: number };
  hole?: { cx: number; cy: number; r: number };
  fill: string;
  trimW: number; trimH: number; // kích thước thành phẩm (mm)
}

// ---------- ghép hình + chữ ----------
function composeArt(spec: CutSpec, img: HTMLImageElement | null, boxW: number, boxH: number): HTMLCanvasElement {
  const f = nameFont(spec.font);
  const lines = (spec.text || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const useImg = !!img && spec.textPos !== 'only';
  const M = Math.round(Math.max(boxW, boxH) * 0.1); // chừa chỗ cho đuôi chữ viết tay, sau đó cắt gọn
  const c = document.createElement('canvas');
  c.width = Math.ceil(boxW + M * 2); c.height = Math.ceil(boxH + M * 2);
  const ctx = c.getContext('2d')!;
  ctx.translate(M, M);
  const fontStr = (size: number) => `${f.weight} ${size}px "${f.family}"`;
  const lineW = (l: string, size: number) => {
    ctx.font = fontStr(size);
    const m = ctx.measureText(l);
    return Math.max(m.width, (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0));
  };
  const strokeW = (size: number) => (spec.textStroke ? size * 0.2 : 0);
  const fitSize = (maxW: number, maxSize: number) => {
    let s = maxSize;
    for (let g = 0; g < 50 && Math.max(...lines.map((l) => lineW(l, s))) + strokeW(s) > maxW; g++) s *= 0.95;
    return s;
  };
  const LH = 1.12;
  const drawLines = (cx: number, top: number, size: number) => {
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = fontStr(size);
    lines.forEach((l, i) => {
      const y = top + size * LH * i + size * 0.86;
      if (spec.textStroke) { ctx.lineJoin = 'round'; ctx.lineWidth = strokeW(size); ctx.strokeStyle = spec.textStroke; ctx.strokeText(l, cx, y); }
      ctx.fillStyle = spec.textColor; ctx.fillText(l, cx, y);
    });
  };
  if (useImg && lines.length && spec.textPos === 'side') {
    // hình bên trái, chữ bên phải (hợp nhãn ngang / bầu dục)
    const iw = img!.naturalWidth || 1, ih = img!.naturalHeight || 1;
    const sc = Math.min((boxW * 0.36) / iw, boxH / ih);
    const dw = iw * sc, dh = ih * sc, gap = boxW * 0.04;
    ctx.drawImage(img!, 0, (boxH - dh) / 2, dw, dh);
    const rest = boxW - dw - gap;
    const size = fitSize(rest, Math.min(boxH / (lines.length * LH), rest * 0.42, dh * 0.62 / Math.max(1, lines.length * 0.75)));
    drawLines(dw + gap + rest / 2, (boxH - size * LH * lines.length) / 2, size);
  } else if (useImg && lines.length && spec.textPos === 'above') {
    const textH = boxH * Math.min(0.42, 0.22 + 0.1 * (lines.length - 1));
    const size = fitSize(boxW, textH / (lines.length * LH));
    const tH = size * LH * lines.length;
    drawLines(boxW / 2, 0, size);
    const iw = img!.naturalWidth || 1, ih = img!.naturalHeight || 1;
    const sc = Math.min(boxW / iw, (boxH - tH) / ih);
    const dw = iw * sc, dh = ih * sc;
    ctx.drawImage(img!, (boxW - dw) / 2, tH + size * 0.06, dw, dh);
  } else if (useImg) {
    const below = lines.length > 0 && spec.textPos === 'below';
    const textH = below ? boxH * Math.min(0.42, 0.22 + 0.1 * (lines.length - 1)) : 0;
    const iw = img!.naturalWidth || 1, ih = img!.naturalHeight || 1;
    const sc = Math.min(boxW / iw, (boxH - textH) / ih);
    const dw = iw * sc, dh = ih * sc, ix = (boxW - dw) / 2, iy = below ? 0 : (boxH - dh) / 2;
    ctx.drawImage(img!, ix, iy, dw, dh);
    if (below) {
      const size = fitSize(boxW, textH / (lines.length * LH));
      drawLines(boxW / 2, iy + dh + size * 0.04, size);
    } else if (lines.length) {
      const size = fitSize(boxW * 0.98, Math.min(dh * 0.34, boxW * 0.3) / Math.max(1, lines.length * 0.8));
      drawLines(boxW / 2, iy + dh - size * LH * lines.length - size * 0.02, size);
    }
  } else if (lines.length) {
    const size = fitSize(boxW, Math.min(boxH / (lines.length * LH), boxW * 0.42));
    drawLines(boxW / 2, (boxH - size * LH * lines.length) / 2, size);
  }
  return c;
}

export function trimAlpha(c: HTMLCanvasElement): HTMLCanvasElement {
  const { width: w, height: h } = c;
  const a = c.getContext('2d')!.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (a[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const out = document.createElement('canvas');
  if (x1 < 0) { out.width = out.height = 1; return out; }
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext('2d')!.drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

// ---------- hình học mặt nạ ----------
// Khoảng cách Euclid bình phương tới pixel === target (Felzenszwalb–Huttenlocher, O(n))
function edt(src: Uint8Array, w: number, h: number, target: number): Float64Array {
  const INF = 1e20, n = Math.max(w, h);
  const g = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = src[i] === target ? 0 : INF;
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const pass = (len: number) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; pass(h); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; pass(w); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
  return g;
}

// nở r rồi "đóng" khe hẹp hơn 2c (nở thêm c, co lại c) → hình liền một khối
function closeMask(m: Uint8Array, w: number, h: number, r: number, c: number): Uint8Array {
  const out = edt(m, w, h, 1);
  const R2 = (r + c) * (r + c);
  const dil = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) dil[i] = out[i] <= R2 ? 1 : 0;
  const inn = edt(dil, w, h, 0);
  const C2 = c * c;
  const res = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) res[i] = dil[i] && inn[i] > C2 ? 1 : 0;
  return res;
}

function fillHoles(m: Uint8Array, w: number, h: number) {
  const seen = new Uint8Array(w * h);
  const q: number[] = [];
  const push = (i: number) => { if (!m[i] && !seen[i]) { seen[i] = 1; q.push(i); } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (q.length) {
    const i = q.pop()!, x = i % w;
    if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < w * (h - 1)) push(i + w);
  }
  for (let i = 0; i < w * h; i++) if (!m[i] && !seen[i]) m[i] = 1;
}

// các mảng rời: trả về nhãn mảng lớn nhất + diện tích các mảng
function components(m: Uint8Array, w: number, h: number) {
  const lab = new Int32Array(w * h);
  const sizes: number[] = [0];
  for (let s = 0; s < w * h; s++) {
    if (!m[s] || lab[s]) continue;
    const id = sizes.length; let n = 0;
    const q = [s]; lab[s] = id;
    while (q.length) {
      const i = q.pop()!, x = i % w; n++;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && m[j] && !lab[j]) { lab[j] = id; q.push(j); }
      }
    }
    sizes.push(n);
  }
  let best = 1;
  for (let i = 2; i < sizes.length; i++) if (sizes[i] > sizes[best]) best = i;
  return { lab, sizes, best };
}

function keepOnly(m: Uint8Array, lab: Int32Array, id: number) { for (let i = 0; i < m.length; i++) m[i] = lab[i] === id ? 1 : 0; }

// bao lồi (monotone chain) — phương án cuối khi hình rời quá xa nhau
function hullMask(m: Uint8Array, w: number, h: number): Uint8Array {
  const pts: [number, number][] = [];
  for (let y = 0; y < h; y++) { let l = -1, r = -1; for (let x = 0; x < w; x++) if (m[y * w + x]) { if (l < 0) l = x; r = x; } if (l >= 0) { pts.push([l, y]); if (r !== l) pts.push([r, y]); } }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: number[][] = [], upper: number[][] = [];
  for (const p of pts) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.beginPath(); hull.forEach(([x, y], i) => (i ? ctx.lineTo(x + 0.5, y + 0.5) : ctx.moveTo(x + 0.5, y + 0.5))); ctx.closePath(); ctx.fill();
  const a = ctx.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = a[i * 4 + 3] > 100 || m[i] ? 1 : 0;
  return out;
}

// dò biên ngoài (Moore neighbour) → danh sách điểm [x0,y0,x1,y1,…]
const DX = [-1, -1, 0, 1, 1, 1, 0, -1], DY = [0, -1, -1, -1, 0, 1, 1, 1];
function traceOuter(m: Uint8Array, w: number, h: number): number[] {
  let start = -1;
  for (let i = 0; i < w * h; i++) if (m[i]) { start = i; break; }
  if (start < 0) return [];
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] === 1;
  const sx = start % w, sy = (start / w) | 0;
  const pts = [sx, sy];
  let x = sx, y = sy, back = 0; // vào từ phía tây
  for (let guard = 0; guard < w * h * 2; guard++) {
    let moved = false;
    for (let k = 1; k <= 8; k++) {
      const d = (back + k) % 8, nx = x + DX[d], ny = y + DY[d];
      if (on(nx, ny)) {
        const pd = (back + k + 7) % 8;
        const bx = x + DX[pd] - nx, by = y + DY[pd] - ny;
        x = nx; y = ny;
        back = DX.findIndex((v, i) => v === bx && DY[i] === by);
        if (back < 0) back = 0;
        moved = true; break;
      }
    }
    if (!moved || (x === sx && y === sy)) break;
    pts.push(x, y);
  }
  return pts;
}

function simplify(pts: number[], eps: number): number[] {
  const n = pts.length / 2;
  if (n < 4) return pts;
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
  const stack: [number, number][] = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const ax = pts[a * 2], ay = pts[a * 2 + 1], bx = pts[b * 2], by = pts[b * 2 + 1];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    let far = -1, fd = 0;
    for (let i = a + 1; i < b; i++) {
      const dd = Math.abs((bx - ax) * (ay - pts[i * 2 + 1]) - (ax - pts[i * 2]) * (by - ay)) / len;
      if (dd > fd) { fd = dd; far = i; }
    }
    if (fd > eps && far > 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i * 2], pts[i * 2 + 1]);
  return out;
}

function chaikin(pts: number[], iters: number): number[] {
  let p = pts;
  for (let it = 0; it < iters; it++) {
    const n = p.length / 2, out: number[] = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const x0 = p[i * 2], y0 = p[i * 2 + 1], x1 = p[j * 2], y1 = p[j * 2 + 1];
      out.push(0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1, 0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1);
    }
    p = out;
  }
  return p;
}

// điểm cao nhất của hình quanh trục giữa (để gắn tai móc khoá)
function topNearCenter(c: HTMLCanvasElement): { x: number; y: number } {
  const { width: w, height: h } = c;
  const a = c.getContext('2d')!.getImageData(0, 0, w, h).data;
  const x0 = Math.floor(w * 0.32), x1 = Math.ceil(w * 0.68);
  for (let y = 0; y < h; y++) {
    let sum = 0, n = 0;
    for (let x = x0; x <= x1; x++) if (a[(y * w + x) * 4 + 3] > 40) { sum += x; n++; }
    if (n > 0) return { x: sum / n, y };
  }
  return { x: w / 2, y: 0 };
}

const f1 = (v: number) => Math.round(v * 10) / 10;

// ---------- dựng sticker / móc khoá ----------
// Bế viền theo hình: nở viền trắng quanh hình/chữ → gộp thành 1 khối → dò đường cắt mượt.
// P = số px ảnh trên 1mm; sizeMm = cạnh dài nhất của đường cắt; tab = chừa tai móc khoá (trả lỗ xỏ).
export function diecutFromArt(art: HTMLCanvasElement, o: { sizeMm: number; borderMm: number; edge: string; P: number; tab?: boolean }): CutResult {
  const P = o.P, b = Math.max(1, o.borderMm);
  const cmm = Math.max(2, b * 1.5);
  const pad = Math.ceil((b + cmm + 1.5) * P);
  const tab = o.tab ? Math.ceil(TAB_R * 2 * P) : 0;
  const W = art.width + pad * 2, H = art.height + pad * 2 + tab;
  const ax = pad, ay = pad + tab;
  const g = Math.min(1, 440 / Math.max(W, H));
  const gw = Math.ceil(W * g), gh = Math.ceil(H * g);
  const mc = document.createElement('canvas'); mc.width = gw; mc.height = gh;
  const mx = mc.getContext('2d', { willReadFrequently: true })!;
  mx.drawImage(art, ax * g, ay * g, art.width * g, art.height * g);
  let hole: { cx: number; cy: number; r: number } | undefined;
  if (o.tab) {
    const top = topNearCenter(art);
    const hx = ax + top.x, hy = ay + top.y - (TAB_R - 1.4) * P;
    hole = { cx: hx, cy: hy, r: HOLE_R * P };
    mx.fillStyle = '#000';
    mx.beginPath(); mx.arc(hx * g, hy * g, Math.max(2.6, TAB_R - b) * P * g, 0, Math.PI * 2); mx.fill();
    mx.fillRect((hx - 2 * P) * g, hy * g, 4 * P * g, (ay + top.y - hy + 1.5 * P) * g);
  }
  const px = mx.getImageData(0, 0, gw, gh).data;
  const base = new Uint8Array(gw * gh);
  for (let i = 0; i < gw * gh; i++) base[i] = px[i * 4 + 3] > 24 ? 1 : 0;
  const r = b * P * g;
  let c = cmm * P * g;
  let mask: Uint8Array = base;
  for (let attempt = 0; attempt < 3; attempt++) {
    mask = closeMask(base, gw, gh, r, c);
    fillHoles(mask, gw, gh);
    const { lab, sizes, best } = components(mask, gw, gh);
    const big = sizes.filter((s, i) => i > 0 && i !== best && s > sizes[best] * 0.02).length;
    if (!big) { keepOnly(mask, lab, best); break; }
    if (attempt < 2) { c *= 2; continue; }
    mask = hullMask(mask, gw, gh);
  }
  let pts = traceOuter(mask, gw, gh);
  pts = chaikin(simplify(pts, 0.6), 3).map((v) => v / g);
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
  for (let i = 0; i < pts.length; i += 2) { bx0 = Math.min(bx0, pts[i]); bx1 = Math.max(bx1, pts[i]); by0 = Math.min(by0, pts[i + 1]); by1 = Math.max(by1, pts[i + 1]); }
  const s = (o.sizeMm * 10) / Math.max(bx1 - bx0, by1 - by0);
  const T = (v: number, off: number) => (v - off) * s + MARGIN;
  let d = '';
  for (let i = 0; i < pts.length; i += 2) d += `${i ? 'L' : 'M'}${f1(T(pts[i], bx0))} ${f1(T(pts[i + 1], by0))}`;
  d += 'Z';
  return {
    w: (bx1 - bx0) * s + MARGIN * 2, h: (by1 - by0) * s + MARGIN * 2, d, fill: o.edge,
    art: { href: art.toDataURL('image/png'), x: T(ax, bx0), y: T(ay, by0), w: art.width * s, h: art.height * s },
    hole: hole && { cx: T(hole.cx, bx0), cy: T(hole.cy, by0), r: hole.r * s },
    trimW: Math.round(((bx1 - bx0) * s) / 10), trimH: Math.round(((by1 - by0) * s) / 10),
  };
}

// P = px/mm của ảnh raster bên trong. Mặc định PXMM (≈305dpi, cho file in);
// ảnh mẫu nhỏ ở lưới "Chọn mẫu" truyền P thấp → vẽ nhanh, nhẹ hơn nhiều (toạ độ SVG không đổi).
export function buildCut(spec: CutSpec, img: HTMLImageElement | null, P: number = PXMM): CutResult {
  const isKey = spec.kind === 'keychain';
  if (spec.shape === 'diecut') {
    const b = Math.max(1, spec.borderMm);
    const content = Math.max(12, spec.sizeMm - b * 2) * P;
    const art = trimAlpha(composeArt(spec, img, content, content));
    return diecutFromArt(art, { sizeMm: spec.sizeMm, borderMm: spec.borderMm, edge: spec.edge, P, tab: isKey });
  }

  // hình cố định — vẽ theo đơn vị 0.1mm; S = cạnh dài nhất
  const S = spec.sizeMm * 10;
  const g = fixedShape(spec.shape, S);
  let box = g.box;
  let hole: CutResult['hole'];
  if (isKey) {
    // lỗ ở giữa mép trên; tim: đỉnh thùy trái (chỗ lõm giữa quá sâu). Viền sò / nổ sao: hạ lỗ cho vành mica quanh lỗ nằm trong vòng lõm.
    let hy = (HOLE_R + 2.6) * 10;
    if (g.inner) hy = Math.max(hy, g.H / 2 - (g.inner - (HOLE_R + 1.9) * 10));
    hole = { cx: spec.shape === 'heart' ? S * 0.25 : g.W / 2, cy: hy, r: HOLE_R * 10 };
    const top = hy + HOLE_R * 10 + 18;
    if (box.y < top) box = { ...box, y: top, h: box.h - (top - box.y) };
  }
  const art = trimAlpha(composeArt(spec, img, (box.w / 10) * P, (box.h / 10) * P));
  const k = Math.min(box.w / art.width, box.h / art.height);
  const aw = art.width * k, ah = art.height * k;
  const d = g.path(MARGIN, MARGIN);
  return {
    w: g.W + MARGIN * 2, h: g.H + MARGIN * 2, d, fill: spec.edge,
    art: { href: art.toDataURL('image/png'), x: MARGIN + box.x + (box.w - aw) / 2, y: MARGIN + box.y + (box.h - ah) / 2, w: aw, h: ah },
    hole: hole && { cx: MARGIN + hole.cx, cy: MARGIN + hole.cy, r: hole.r },
    trimW: Math.round(g.W / 10), trimH: Math.round(g.H / 10),
  };
}

// Hình cố định: khung W×H, ô nội dung, đường cắt (1 nét kín), bán kính vòng lõm (sò/nổ sao) để đặt lỗ khoen.
function fixedShape(shape: CutShape, S: number) {
  type Box = { x: number; y: number; w: number; h: number };
  const ring = (ox: number, oy: number, n: number, fn: (i: number, cx: number, cy: number) => string, start: string) => {
    let d = start;
    for (let i = 0; i < n; i++) d += fn(i, ox + S / 2, oy + S / 2);
    return d + 'Z';
  };
  const pol = (cx: number, cy: number, r: number, a: number) => `${f1(cx + r * Math.cos(a))} ${f1(cy + r * Math.sin(a))}`;
  const rrect = (ox: number, oy: number, W: number, H: number, rr: number) =>
    `M${f1(ox + rr)} ${f1(oy)}H${f1(ox + W - rr)}Q${f1(ox + W)} ${f1(oy)} ${f1(ox + W)} ${f1(oy + rr)}V${f1(oy + H - rr)}Q${f1(ox + W)} ${f1(oy + H)} ${f1(ox + W - rr)} ${f1(oy + H)}H${f1(ox + rr)}Q${f1(ox)} ${f1(oy + H)} ${f1(ox)} ${f1(oy + H - rr)}V${f1(oy + rr)}Q${f1(ox)} ${f1(oy)} ${f1(ox + rr)} ${f1(oy)}Z`;
  const R = S / 2;
  let W = S, H = S, inner = 0, box: Box, path: (ox: number, oy: number) => string;
  switch (shape) {
    case 'rounded':
      box = { x: S * 0.1, y: S * 0.1, w: S * 0.8, h: S * 0.8 };
      path = (ox, oy) => rrect(ox, oy, S, S, S * 0.14);
      break;
    case 'heart':
      H = S * 0.95;
      box = { x: S * 0.2, y: S * 0.25, w: S * 0.6, h: S * 0.5 };
      path = (ox, oy) => {
        const X = (v: number) => f1(ox + v * S), Y = (v: number) => f1(oy + v * S);
        return `M${X(0.5)} ${Y(0.24)}C${X(0.5)} ${Y(0.1)} ${X(0.38)} ${Y(0)} ${X(0.25)} ${Y(0)}C${X(0.1)} ${Y(0)} ${X(0)} ${Y(0.12)} ${X(0)} ${Y(0.29)}C${X(0)} ${Y(0.56)} ${X(0.28)} ${Y(0.76)} ${X(0.5)} ${Y(0.95)}C${X(0.72)} ${Y(0.76)} ${X(1)} ${Y(0.56)} ${X(1)} ${Y(0.29)}C${X(1)} ${Y(0.12)} ${X(0.9)} ${Y(0)} ${X(0.75)} ${Y(0)}C${X(0.62)} ${Y(0)} ${X(0.5)} ${Y(0.1)} ${X(0.5)} ${Y(0.24)}Z`;
      };
      break;
    case 'oval': {
      H = S * 0.68; const ry = H / 2;
      box = { x: S * 0.18, y: H / 2 - S * 0.23, w: S * 0.64, h: S * 0.46 };
      path = (ox, oy) => `M${f1(ox)} ${f1(oy + ry)}A${R} ${f1(ry)} 0 1 0 ${f1(ox + S)} ${f1(oy + ry)}A${R} ${f1(ry)} 0 1 0 ${f1(ox)} ${f1(oy + ry)}Z`;
      break;
    }
    case 'label':
      H = S * 0.6;
      box = { x: S * 0.08, y: S * 0.08, w: S * 0.84, h: H - S * 0.16 };
      path = (ox, oy) => rrect(ox, oy, S, H, S * 0.1);
      break;
    case 'arch': {
      W = S * 0.76; const r = W / 2, rb = S * 0.06;
      box = { x: W * 0.12, y: S * 0.2, w: W * 0.76, h: S * 0.7 };
      path = (ox, oy) => `M${f1(ox)} ${f1(oy + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(ox + W)} ${f1(oy + r)}V${f1(oy + S - rb)}Q${f1(ox + W)} ${f1(oy + S)} ${f1(ox + W - rb)} ${f1(oy + S)}H${f1(ox + rb)}Q${f1(ox)} ${f1(oy + S)} ${f1(ox)} ${f1(oy + S - rb)}Z`;
      break;
    }
    case 'scallop': {
      // 16 vỏ sò: cung lồi nối các điểm trên vòng rc, đỉnh cung chạm R ở 4 phía
      const N = 16, t = Math.PI / N, rc = R / (Math.cos(t) + 0.268 * 2 * Math.sin(t));
      const c = 2 * rc * Math.sin(t), ar = c * 0.6;
      inner = rc;
      box = { x: S * 0.19, y: S * 0.19, w: S * 0.62, h: S * 0.62 };
      path = (ox, oy) => ring(ox, oy, N, (i, cx, cy) => `A${f1(ar)} ${f1(ar)} 0 0 1 ${pol(cx, cy, rc, (i + 1.5) * 2 * t)}`, `M${pol(ox + R, oy + R, rc, t)}`);
      break;
    }
    case 'burst': {
      // nổ sao 20 cánh bo tròn (bezier bậc 2) — đỉnh chạm R ở 4 phía
      const N = 20, t = Math.PI / N, ri = R * 0.83, rq = (R - 0.5 * ri * Math.cos(t)) / 0.5;
      inner = ri;
      box = { x: S * 0.2, y: S * 0.2, w: S * 0.6, h: S * 0.6 };
      path = (ox, oy) => ring(ox, oy, N, (i, cx, cy) => `Q${pol(cx, cy, rq, (i + 1) * 2 * t)} ${pol(cx, cy, ri, (i + 1) * 2 * t + t)}`, `M${pol(ox + R, oy + R, ri, t)}`);
      break;
    }
    default: // circle
      box = { x: S * 0.17, y: S * 0.17, w: S * 0.66, h: S * 0.66 };
      path = (ox, oy) => `M${ox} ${oy + R}A${R} ${R} 0 1 0 ${ox + S} ${oy + R}A${R} ${R} 0 1 0 ${ox} ${oy + R}Z`;
  }
  return { W, H, box, path, inner };
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
}

// ---------- SVG: mockup (xem) / file cắt (gửi xưởng) / tờ nhiều con ----------
const RING_R = 95;
// Màu spot "CutContour" chuẩn ngành in–cắt = 100% Magenta (hiển thị #EC008C). RIP nhận là đường cắt.
const CUTCONTOUR = '#EC008C';
// Bleed die-cut: nền in tràn RA NGOÀI đường cắt (lệch dao không lòi mép trắng). Đơn vị SVG = 0.1mm,
// stroke canh giữa path nên bề rộng = 2× lượng tràn. 1.5mm tràn → stroke 30 đơn vị.
const BLEED_MM = 1.5;
const BLEED_STROKE = BLEED_MM * 2 * 10;

export function CutoutSvg({ res, spec, mode, style }: { res: CutResult; spec: CutSpec; mode: 'mockup' | 'cut'; style?: CSSProperties }) {
  const uid = useId().replace(/:/g, '');
  const hm = `${uid}-hole`;
  const clear = spec.kind === 'keychain' && spec.material === 'clear';
  const holeMask = res.hole && (
    <mask id={hm} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={res.w + 4000} height={res.h + 4000}>
      <rect x={-2000} y={-2000} width={res.w + 4000} height={res.h + 4000} fill="#fff" />
      <circle cx={res.hole.cx} cy={res.hole.cy} r={res.hole.r} fill="#000" />
    </mask>
  );
  if (mode === 'cut') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${f1(res.w)} ${f1(res.h)}`} width={`${f1(res.w / 10)}mm`} height={`${f1(res.h / 10)}mm`} style={style}>
        <defs>{holeMask}</defs>
        <g id="In" mask={res.hole ? `url(#${hm})` : undefined}>
          {/* nền + bleed: stroke cùng màu nền để in tràn ra ngoài đường cắt ~1.5mm (die-cut không lòi mép) */}
          <path d={res.d} fill={clear ? 'none' : res.fill}
            stroke={clear ? undefined : res.fill} strokeWidth={clear ? undefined : BLEED_STROKE}
            strokeLinejoin="round" strokeLinecap="round" />
          <image href={res.art.href} x={f1(res.art.x)} y={f1(res.art.y)} width={f1(res.art.w)} height={f1(res.art.h)} />
        </g>
        {/* Lớp cắt theo chuẩn CutContour: tên lớp "CutContour" + màu spot 100%% Magenta (#EC008C) —
            RIP/máy bế (Roland VersaWorks, Caldera, Onyx…) nhận đây là đường cắt, không in ra. */}
        <g id="CutContour" data-name="CutContour" fill="none" stroke={CUTCONTOUR} strokeWidth={1}>
          <title>CutContour</title>
          <path d={res.d} />
          {res.hole && <circle cx={f1(res.hole.cx)} cy={f1(res.hole.cy)} r={f1(res.hole.r)} />}
        </g>
      </svg>
    );
  }
  const isKey = spec.kind === 'keychain' && !!res.hole;
  const top = isKey ? RING_R * 2 + 120 : 40;
  const vb = `${-60} ${-top} ${res.w + 120} ${res.h + top + 90}`;
  const ring = isKey && res.hole ? { cx: res.hole.cx, cy: res.hole.cy - RING_R * 0.82 } : null;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={vb} style={style} data-cut-mockup="1">
      <defs>
        {holeMask}
        <filter id={`${uid}-sh`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#0f172a" floodOpacity="0.22" />
        </filter>
        <linearGradient id={`${uid}-acr`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#eef4fb" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b949e" /><stop offset="0.45" stopColor="#f1f5f9" /><stop offset="1" stopColor="#7c8590" />
        </linearGradient>
        <linearGradient id={`${uid}-gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ring && (
        <g fill="none" stroke={`url(#${uid}-metal)`} strokeLinecap="round">
          <ellipse cx={ring.cx} cy={ring.cy - RING_R - 34} rx={16} ry={26} strokeWidth={9} />
          <ellipse cx={ring.cx} cy={ring.cy - RING_R - 80} rx={16} ry={26} strokeWidth={9} transform={`rotate(90 ${ring.cx} ${ring.cy - RING_R - 80})`} />
          <circle cx={ring.cx} cy={ring.cy} r={RING_R} strokeWidth={14} />
        </g>
      )}
      <g mask={res.hole ? `url(#${hm})` : undefined}>
        <path d={res.d} fill={clear ? `url(#${uid}-acr)` : res.fill} filter={`url(#${uid}-sh)`} />
        <image href={res.art.href} x={res.art.x} y={res.art.y} width={res.art.w} height={res.art.h} />
        <path d={res.d} fill={`url(#${uid}-gloss)`} opacity={spec.kind === 'keychain' ? 1 : 0.6} />
        <path d={res.d} fill="none" stroke={clear ? '#ffffff' : '#0f172a'} strokeOpacity={clear ? 0.95 : 0.08} strokeWidth={clear ? 7 : 3} />
        {clear && <path d={res.d} fill="none" stroke="#0f172a" strokeOpacity={0.14} strokeWidth={2} />}
      </g>
      {res.hole && <circle cx={res.hole.cx} cy={res.hole.cy} r={res.hole.r} fill="none" stroke="#0f172a" strokeOpacity={0.18} strokeWidth={2} />}
      {ring && (
        <path d={`M${ring.cx + RING_R * Math.cos(1.1)} ${ring.cy + RING_R * Math.sin(1.1)} A${RING_R} ${RING_R} 0 0 1 ${ring.cx + RING_R * Math.cos(2.04)} ${ring.cy + RING_R * Math.sin(2.04)}`}
          fill="none" stroke={`url(#${uid}-metal)`} strokeWidth={14} strokeLinecap="round" />
      )}
    </svg>
  );
}

// Xếp nhiều con lên tờ (decal A4 / mica A4) — khoảng cách 4mm giữa các đường cắt, lề 8mm
export const SHEETS = [
  { id: 'a4', name: 'Tờ A4', wMm: 210, hMm: 297 },
  { id: 'a5', name: 'Tờ A5', wMm: 148, hMm: 210 },
];
export function sheetFit(res: CutResult, sheet: { wMm: number; hMm: number }, gapMm = 4, marginMm = 8) {
  const pw = res.w - MARGIN * 2, ph = res.h - MARGIN * 2;
  const cols = Math.max(0, Math.floor((sheet.wMm * 10 - marginMm * 20 + gapMm * 10) / (pw + gapMm * 10)));
  const rows = Math.max(0, Math.floor((sheet.hMm * 10 - marginMm * 20 + gapMm * 10) / (ph + gapMm * 10)));
  return { cols, rows, n: cols * rows, pw, ph, gap: gapMm * 10, margin: marginMm * 10 };
}

export function SheetSvg({ res, spec, sheet }: { res: CutResult; spec: CutSpec; sheet: { wMm: number; hMm: number } }) {
  const uid = useId().replace(/:/g, '');
  const fit = sheetFit(res, sheet);
  const clear = spec.kind === 'keychain' && spec.material === 'clear';
  const W = sheet.wMm * 10, H = sheet.hMm * 10;
  const offX = (W - (fit.cols * fit.pw + (fit.cols - 1) * fit.gap)) / 2 - MARGIN;
  const offY = (H - (fit.rows * fit.ph + (fit.rows - 1) * fit.gap)) / 2 - MARGIN;
  const cells = Array.from({ length: fit.n }, (_, i) => ({ x: offX + (i % fit.cols) * (fit.pw + fit.gap), y: offY + Math.floor(i / fit.cols) * (fit.ph + fit.gap) }));
  const hm = `${uid}-h`;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" viewBox={`0 0 ${W} ${H}`} width={`${sheet.wMm}mm`} height={`${sheet.hMm}mm`}>
      <defs>
        {res.hole && (
          <mask id={hm} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={res.w + 4000} height={res.h + 4000}>
            <rect x={-2000} y={-2000} width={res.w + 4000} height={res.h + 4000} fill="#fff" />
            <circle cx={res.hole.cx} cy={res.hole.cy} r={res.hole.r} fill="#000" />
          </mask>
        )}
        <g id={`${uid}-p`} mask={res.hole ? `url(#${hm})` : undefined}>
          <path d={res.d} fill={clear ? 'none' : res.fill} />
          <image href={res.art.href} x={f1(res.art.x)} y={f1(res.art.y)} width={f1(res.art.w)} height={f1(res.art.h)} />
        </g>
        <g id={`${uid}-c`}>
          <path d={res.d} />
          {res.hole && <circle cx={f1(res.hole.cx)} cy={f1(res.hole.cy)} r={f1(res.hole.r)} />}
        </g>
      </defs>
      <g id="In">{cells.map((c, i) => <use key={i} href={`#${uid}-p`} x={f1(c.x)} y={f1(c.y)} />)}</g>
      {/* Lớp cắt sheet dùng CHUNG chuẩn CutContour (spot 100% Magenta #EC008C) như bản đơn lẻ — RIP máy cắt đọc thẳng */}
      <g id="CutContour" data-name="CutContour" fill="none" stroke={CUTCONTOUR} strokeWidth={1}>
        <title>CutContour</title>
        {cells.map((c, i) => <use key={i} href={`#${uid}-c`} x={f1(c.x)} y={f1(c.y)} />)}
      </g>
    </svg>
  );
}
