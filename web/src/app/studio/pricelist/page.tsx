'use client';
// Bảng giá / Menu: nhiều nhóm món, 2 cột giá, nhãn HOT/MỚI, dán thẳng từ Excel/ghi chú, 4 bố cục, tự co chữ/chia cột
// cho vừa khổ (kể cả A4 in 300dpi). Lấy logo/tên/liên hệ/màu từ bộ nhận diện. Render 100% bằng code.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AlertTriangle, Box, ClipboardPaste, Download, FileDown, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Mockup3DView, PreviewTabs, type Mockup3DHandle } from '@/components/Mockup3D';
import type { PL3DFrame, PL3DScene } from '@/lib/pricelist-3d';
import type { BrandKit } from '@/types';
import { contactLine, loadBrand } from '@/lib/brand-presets';
import { POSTER_THEMES, type PosterThemeId } from '@/lib/infographic-engine';
import { posterColorsFromBrand } from '@/lib/poster-engine';
import { ILLUSTRATIONS, illustrationUrl } from '@/lib/illustrations';
import { suggestMenuTitle } from '@/lib/copy-library';
import { downloadBlob, embedFontCss } from '@/lib/html-export';
import { PRINT_SIZES, exportPrintPdf } from '@/lib/print-export';
import { slugify } from '@/lib/image-utils';
import {
  FIT_STEPS, PL_ASPECTS, PL_FONT_CSS, PL_GU, PL_LAYOUTS, PriceBoard, fitStart, parsePriceText, serializePriceText,
  type PLAspect, type PLItem, type PLLayout, type PLSection, type PriceData,
} from '@/components/PriceBoard';
import { Scaled } from '@/components/BrandAssets';
import { CollapsibleSection } from '@/components/CollapsibleSection';
import { PageHeader } from '@/components/PageHeader';
import { PrintRequest } from '@/components/PrintRequest';

// Khổ thật cho 3D: để bàn (tờ ép plastic + kệ mica) / treo tường (tấm bồi trong khung)
const TABLE_MM: Record<PLAspect, [number, number]> = { A4: [210, 297], '4:5': [200, 250], '9:16': [180, 320], '1:1': [210, 210] };
const WALL_MM: Record<PLAspect, [number, number]> = { A4: [420, 594], '4:5': [400, 500], '9:16': [450, 800], '1:1': [500, 500] };
const FRAMES: { id: PL3DFrame; name: string }[] = [{ id: 'black', name: 'Khung nhôm đen' }, { id: 'oak', name: 'Khung gỗ sồi' }, { id: 'white', name: 'Khung trắng' }];

const PRESETS: { name: string; layout: PLLayout; theme: PosterThemeId; illus: string[]; data: PriceData }[] = [
  {
    name: 'Quán cà phê', layout: 'chalk', theme: 'orange', illus: ['hot_beverage', 'bubble_tea'],
    data: {
      title: 'Menu', subtitle: 'Cà phê · Trà · Bánh', note: 'Mang đi giảm 5k',
      sections: [
        { title: 'Cà phê', items: [
          { name: 'Cà phê đen đá', price: '25.000đ', desc: 'Pha phin truyền thống' }, { name: 'Cà phê sữa đá', price: '29.000đ', badge: 'hot' },
          { name: 'Bạc xỉu', price: '32.000đ' }, { name: 'Cà phê muối', price: '35.000đ', desc: 'Kem muối béo mặn', badge: 'new' },
        ] },
        { title: 'Trà & trà sữa', cols: ['M', 'L'], items: [
          { name: 'Trà đào cam sả', price: '35.000đ', price2: '42.000đ' }, { name: 'Trà sữa trân châu', price: '30.000đ', price2: '37.000đ', badge: 'hot' },
          { name: 'Trà vải lài', price: '35.000đ', price2: '42.000đ' }, { name: 'Matcha latte', price: '39.000đ', price2: '45.000đ' },
        ] },
        { title: 'Bánh', items: [{ name: 'Bánh mì chảo', price: '45.000đ' }, { name: 'Croissant bơ', price: '28.000đ' }, { name: 'Bánh flan', price: '18.000đ' }] },
      ],
    },
  },
  {
    name: 'Spa / Nail', layout: 'elegant', theme: 'pink', illus: [],
    data: {
      title: 'Bảng giá dịch vụ', subtitle: 'Nail · Mi · Spa', note: 'Đặt lịch trước để được ưu tiên',
      sections: [
        { title: 'Nail', items: [
          { name: 'Sơn gel trơn', price: '120.000đ' }, { name: 'Sơn gel + vẽ', price: '180.000đ', desc: 'Vẽ tối đa 4 ngón' },
          { name: 'Đắp bột', price: '250.000đ' }, { name: 'Tháo gel', price: '30.000đ' },
        ] },
        { title: 'Mi', items: [{ name: 'Nối mi classic', price: '200.000đ' }, { name: 'Nối mi volume', price: '350.000đ', badge: 'new' }, { name: 'Uốn mi', price: '150.000đ' }] },
        { title: 'Spa', items: [{ name: 'Gội đầu dưỡng sinh', price: '80.000đ', badge: 'hot' }, { name: 'Chăm sóc da cơ bản', price: '250.000đ' }] },
      ],
    },
  },
  {
    name: 'Bảng giá sỉ shop', layout: 'cards', theme: 'blue', illus: ['shopping_bags'],
    data: {
      title: 'Bảng giá sỉ', subtitle: 'Áp dụng từ 01/11 — số lượng có hạn', note: 'Sỉ từ 10 sản phẩm, được mix mẫu',
      sections: [
        { title: 'Áo', cols: ['Lẻ', 'Sỉ 10+'], items: [
          { name: 'Áo thun cotton', price: '99.000đ', price2: '79.000đ', badge: 'hot' }, { name: 'Áo polo', price: '159.000đ', price2: '129.000đ' },
          { name: 'Áo oversize', price: '129.000đ', price2: '105.000đ' },
        ] },
        { title: 'Quần', cols: ['Lẻ', 'Sỉ 10+'], items: [{ name: 'Quần jean nam', price: '249.000đ', price2: '199.000đ' }, { name: 'Quần short kaki', price: '149.000đ', price2: '119.000đ' }] },
        { title: 'Phụ kiện', cols: ['Lẻ', 'Sỉ 10+'], items: [{ name: 'Nón lưỡi trai', price: '79.000đ', price2: '59.000đ' }, { name: 'Túi tote canvas', price: '89.000đ', price2: '69.000đ', badge: 'new' }] },
      ],
    },
  },
  {
    name: 'Tiệm bánh', layout: 'menu', theme: 'red', illus: ['birthday_cake', 'wrapped_gift'],
    data: {
      title: 'Menu bánh', subtitle: 'Nướng mới mỗi sáng', note: 'Đặt bánh kem trước 1 ngày',
      sections: [
        { title: 'Bánh kem', cols: ['Size 16', 'Size 20'], items: [
          { name: 'Bánh kem dâu', price: '280.000đ', price2: '380.000đ' }, { name: 'Bánh kem socola', price: '300.000đ', price2: '400.000đ', badge: 'hot' },
          { name: 'Mousse chanh dây', price: '320.000đ', price2: '420.000đ', badge: 'new' },
        ] },
        { title: 'Bánh lẻ', items: [{ name: 'Bông lan trứng muối', price: '45.000đ', badge: 'hot' }, { name: 'Tiramisu ly', price: '39.000đ' }, { name: 'Bánh su kem', price: '50.000đ', desc: 'Hộp 10 cái' }] },
        { title: 'Đồ uống', items: [{ name: 'Trà đào', price: '30.000đ' }, { name: 'Sữa tươi trân châu', price: '35.000đ' }] },
      ],
    },
  },
  {
    name: 'Trà quán thư pháp', layout: 'enso', theme: 'red', illus: [],
    data: {
      title: 'Trà Thất', subtitle: 'Một chén trà · một khoảng lặng', note: 'Nước trà châm thêm miễn phí',
      sections: [
        { title: 'Trà', cols: ['Ấm nhỏ', 'Ấm lớn'], items: [
          { name: 'Trà Thái Nguyên', price: '45.000đ', price2: '70.000đ' }, { name: 'Trà sen Tây Hồ', price: '65.000đ', price2: '110.000đ', badge: 'hot' },
          { name: 'Trà ô long', price: '55.000đ', price2: '90.000đ' }, { name: 'Bạch trà', price: '75.000đ', price2: '120.000đ', badge: 'new' },
        ] },
        { title: 'Bánh trà', items: [
          { name: 'Bánh đậu xanh', price: '25.000đ', desc: 'Hải Dương, ít ngọt' }, { name: 'Chè lam', price: '20.000đ' }, { name: 'Mứt gừng', price: '20.000đ' },
        ] },
      ],
    },
  },
  {
    name: 'Cơm nhà gạch bông', layout: 'tile', theme: 'blue', illus: [],
    data: {
      title: 'Cơm Nhà Thu Hà', subtitle: 'Vị Sài Gòn xưa', note: 'Cơm thêm miễn phí',
      sections: [
        { title: 'Món mặn', items: [
          { name: 'Cá kho tộ', price: '69.000đ', badge: 'hot' }, { name: 'Thịt kho trứng', price: '59.000đ' },
          { name: 'Sườn ram mặn', price: '65.000đ' }, { name: 'Gà kho gừng', price: '62.000đ' },
        ] },
        { title: 'Canh & rau', items: [
          { name: 'Canh chua cá lóc', price: '79.000đ', desc: 'Nồi 2–3 người' }, { name: 'Canh khổ qua nhồi thịt', price: '55.000đ' }, { name: 'Rau muống xào tỏi', price: '35.000đ' },
        ] },
        { title: 'Nước', items: [{ name: 'Trà đá', price: '3.000đ' }, { name: 'Nước sâm', price: '15.000đ', badge: 'new' }] },
      ],
    },
  },
  {
    name: 'Diner retro', layout: 'retro', theme: 'orange', illus: [],
    data: {
      title: 'Quốc Bảo Diner', subtitle: 'Burger · khoai · milkshake', note: 'Have a groovy day!',
      sections: [
        { title: 'Burger', items: [
          { name: 'Burger bò khói', price: '79.000đ', badge: 'hot' }, { name: 'Burger gà giòn', price: '69.000đ' }, { name: 'Hotdog phô mai', price: '49.000đ' },
        ] },
        { title: 'Ăn kèm', items: [{ name: 'Khoai tây lốc xoáy', price: '35.000đ' }, { name: 'Hành tây chiên', price: '39.000đ', badge: 'new' }] },
        { title: 'Milkshake', cols: ['M', 'L'], items: [
          { name: 'Dâu', price: '45.000đ', price2: '55.000đ' }, { name: 'Socola', price: '45.000đ', price2: '55.000đ' }, { name: 'Vani', price: '42.000đ', price2: '52.000đ' },
        ] },
      ],
    },
  },
  {
    name: 'Tiệm chè dễ thương', layout: 'cute', theme: 'pink', illus: [],
    data: {
      title: 'Chè Bảo Ngọc', subtitle: 'Ngọt ngào mỗi ngày', note: 'Thêm topping 5.000đ',
      sections: [
        { title: 'Chè', items: [
          { name: 'Chè khúc bạch', price: '35.000đ', badge: 'hot' }, { name: 'Chè Thái sầu riêng', price: '39.000đ' },
          { name: 'Chè bưởi', price: '25.000đ' }, { name: 'Sương sa hạt lựu', price: '25.000đ', badge: 'new' },
        ] },
        { title: 'Tàu hũ & sữa chua', items: [{ name: 'Tàu hũ trân châu', price: '25.000đ' }, { name: 'Sữa chua nếp cẩm', price: '25.000đ' }] },
      ],
    },
  },
  {
    name: 'Bánh mì mộc', layout: 'kraft', theme: 'coffee', illus: [],
    data: { title: 'Bánh Mì', subtitle: 'Nướng lò mỗi sáng', note: 'Đặt trước 10 ổ giảm 10%', sections: [
      { title: 'Bánh mì kẹp', items: [{ name: 'Thịt nguội pa-tê', price: '25.000đ', badge: 'hot' }, { name: 'Xíu mại', price: '22.000đ' }, { name: 'Gà xé', price: '25.000đ' }, { name: 'Trứng ốp la', price: '18.000đ' }, { name: 'Chả cá', price: '22.000đ', badge: 'new' }] },
      { title: 'Bánh ngọt', items: [{ name: 'Bánh mì bơ tỏi', price: '15.000đ' }, { name: 'Bánh mì sữa', price: '12.000đ' }, { name: 'Bánh su kem (hộp 6)', price: '35.000đ' }] },
      { title: 'Uống kèm', items: [{ name: 'Sữa đậu nành', price: '10.000đ' }, { name: 'Cà phê sữa', price: '20.000đ' }] },
    ] },
  },
  {
    name: 'Cà phê rang xay', layout: 'kraft', theme: 'amber', illus: [],
    data: { title: 'Cà Phê Hạt', subtitle: 'Rang mộc · Xay tại chỗ', note: 'Miễn phí xay theo máy pha', sections: [
      { title: 'Hạt rang', cols: ['250g', '500g'], items: [{ name: 'Robusta Buôn Ma Thuột', price: '75.000đ', price2: '140.000đ', badge: 'hot' }, { name: 'Arabica Cầu Đất', price: '120.000đ', price2: '230.000đ' }, { name: 'Culi đậm', price: '85.000đ', price2: '160.000đ' }, { name: 'Phối blend nhà làm', price: '95.000đ', price2: '180.000đ', badge: 'new' }] },
      { title: 'Dụng cụ', items: [{ name: 'Phin nhôm', price: '35.000đ' }, { name: 'Phin inox cao cấp', price: '120.000đ' }, { name: 'Giấy lọc (100 tờ)', price: '45.000đ' }] },
    ] },
  },
  {
    name: 'Bar cocktail', layout: 'neon', theme: 'pink', illus: [],
    data: { title: 'Cocktails', subtitle: 'Happy hour 18h – 20h', note: 'Chỉ phục vụ khách trên 18 tuổi', sections: [
      { title: 'Signature', items: [{ name: 'Sài Gòn Sunset', price: '149.000đ', desc: 'Rum, chanh dây, sả', badge: 'hot' }, { name: 'Lotus Sour', price: '139.000đ', desc: 'Gin, trà sen, lòng trắng trứng' }, { name: 'Phố Đêm', price: '159.000đ', badge: 'new' }] },
      { title: 'Classic', items: [{ name: 'Mojito', price: '119.000đ' }, { name: 'Margarita', price: '129.000đ' }, { name: 'Negroni', price: '139.000đ' }, { name: 'Old Fashioned', price: '149.000đ' }] },
      { title: 'Bia', items: [{ name: 'Bia thủ công tap', price: '79.000đ' }, { name: 'Bia chai nhập', price: '65.000đ' }] },
    ] },
  },
  {
    name: 'Trà sữa đêm', layout: 'neon', theme: 'violet', illus: [],
    data: { title: 'Trà Sữa', subtitle: 'Mở cửa tới 23h', note: 'Thêm topping 8k', sections: [
      { title: 'Trà sữa', cols: ['M', 'L'], items: [{ name: 'Trà sữa trân châu đường đen', price: '35.000đ', price2: '42.000đ', badge: 'hot' }, { name: 'Trà sữa khoai môn', price: '35.000đ', price2: '42.000đ' }, { name: 'Trà sữa matcha', price: '38.000đ', price2: '45.000đ' }, { name: 'Sữa tươi kem cheese', price: '39.000đ', price2: '46.000đ', badge: 'new' }] },
      { title: 'Trà trái cây', cols: ['M', 'L'], items: [{ name: 'Trà đào', price: '32.000đ', price2: '39.000đ' }, { name: 'Trà vải', price: '32.000đ', price2: '39.000đ' }, { name: 'Trà chanh dây', price: '30.000đ', price2: '37.000đ' }] },
    ] },
  },
  {
    name: 'Quán ốc', layout: 'band', theme: 'red', illus: [],
    data: { title: 'Ốc Ngon', subtitle: 'Tươi sống mỗi ngày · Giá theo đĩa', note: 'Có phục vụ mang về', sections: [
      { title: 'Ốc', items: [{ name: 'Ốc hương rang muối ớt', price: '120.000đ', badge: 'hot' }, { name: 'Ốc len xào dừa', price: '85.000đ' }, { name: 'Ốc móng tay xào bơ tỏi', price: '95.000đ' }, { name: 'Ốc bươu nhồi thịt', price: '90.000đ' }] },
      { title: 'Nghêu · Sò', items: [{ name: 'Nghêu hấp sả', price: '65.000đ' }, { name: 'Sò điệp nướng mỡ hành', price: '110.000đ', badge: 'new' }, { name: 'Sò huyết cháy tỏi', price: '95.000đ' }] },
      { title: 'Ăn kèm', items: [{ name: 'Bánh mì', price: '5.000đ' }, { name: 'Rau muống xào tỏi', price: '45.000đ' }] },
    ] },
  },
  {
    name: 'Gà rán', layout: 'band', theme: 'orange', illus: [],
    data: { title: 'Gà Giòn', subtitle: 'Giòn rụm · Nóng hổi', note: 'Giao tận nơi bán kính 3km', sections: [
      { title: 'Gà rán', cols: ['1 miếng', '3 miếng'], items: [{ name: 'Gà rán truyền thống', price: '35.000đ', price2: '99.000đ', badge: 'hot' }, { name: 'Gà sốt cay Hàn', price: '39.000đ', price2: '109.000đ' }, { name: 'Gà mắm tỏi', price: '39.000đ', price2: '109.000đ', badge: 'new' }] },
      { title: 'Combo', items: [{ name: 'Combo 1 người', price: '69.000đ', desc: '2 miếng gà + khoai + nước' }, { name: 'Combo gia đình', price: '219.000đ', desc: '6 miếng gà + 2 khoai lớn + 4 nước' }] },
      { title: 'Món phụ', items: [{ name: 'Khoai tây chiên', price: '25.000đ' }, { name: 'Salad bắp cải', price: '20.000đ' }] },
    ] },
  },
  {
    name: 'Phở · Bún', layout: 'bold', theme: 'red', illus: [],
    data: { title: 'Phở Bò', subtitle: 'Nước dùng ninh 12 giờ', note: 'Thêm bánh / thêm thịt 15k', sections: [
      { title: 'Phở', cols: ['Thường', 'Đặc biệt'], items: [{ name: 'Phở tái', price: '50.000đ', price2: '65.000đ' }, { name: 'Phở tái nạm gầu', price: '55.000đ', price2: '70.000đ', badge: 'hot' }, { name: 'Phở bò viên', price: '50.000đ', price2: '65.000đ' }, { name: 'Phở gà', price: '45.000đ', price2: '60.000đ' }] },
      { title: 'Bún', cols: ['Thường', 'Đặc biệt'], items: [{ name: 'Bún bò Huế', price: '50.000đ', price2: '65.000đ' }, { name: 'Bún chả Hà Nội', price: '50.000đ', price2: '65.000đ', badge: 'new' }] },
      { title: 'Thêm', items: [{ name: 'Quẩy', price: '5.000đ' }, { name: 'Trứng chần', price: '8.000đ' }, { name: 'Trà đá', price: '3.000đ' }] },
    ] },
  },
  {
    name: 'Tiệm giặt sấy', layout: 'bold', theme: 'blue', illus: [],
    data: { title: 'Giặt Sấy', subtitle: 'Lấy trong ngày', note: 'Giao nhận miễn phí từ 5kg', sections: [
      { title: 'Giặt theo ký', items: [{ name: 'Giặt sấy gấp', price: '18.000đ/kg', badge: 'hot' }, { name: 'Giặt hấp đồ trắng', price: '25.000đ/kg' }, { name: 'Giặt nhanh 3 giờ', price: '28.000đ/kg', badge: 'new' }] },
      { title: 'Giặt riêng', items: [{ name: 'Chăn mền', price: '60.000đ' }, { name: 'Áo vest', price: '80.000đ' }, { name: 'Giày thể thao', price: '50.000đ' }, { name: 'Gấu bông lớn', price: '70.000đ' }] },
    ] },
  },
  {
    name: 'Bún bò Huế', layout: 'tile', theme: 'red', illus: [],
    data: { title: 'Bún Bò Huế', subtitle: 'Chuẩn vị cố đô', note: 'Thêm chả cua 15k', sections: [
      { title: 'Bún', cols: ['Nhỏ', 'Lớn'], items: [{ name: 'Bún bò tái', price: '40.000đ', price2: '50.000đ' }, { name: 'Bún bò giò heo', price: '45.000đ', price2: '55.000đ', badge: 'hot' }, { name: 'Bún bò đặc biệt', price: '55.000đ', price2: '65.000đ' }, { name: 'Bún bò chả cua', price: '45.000đ', price2: '55.000đ', badge: 'new' }] },
      { title: 'Ăn kèm', items: [{ name: 'Giò heo thêm', price: '20.000đ' }, { name: 'Huyết', price: '5.000đ' }, { name: 'Rau sống', price: 'Miễn phí' }] },
      { title: 'Uống', items: [{ name: 'Trà đá', price: '3.000đ' }, { name: 'Nước sâm', price: '12.000đ' }] },
    ] },
  },
  {
    name: 'Bánh xèo miền Tây', layout: 'retro', theme: 'orange', illus: [],
    data: { title: 'Bánh Xèo', subtitle: 'Giòn rụm · Đổ tại chỗ', note: 'Mở cửa 15h – 22h', sections: [
      { title: 'Bánh xèo', items: [{ name: 'Bánh xèo tôm thịt', price: '45.000đ', badge: 'hot' }, { name: 'Bánh xèo hải sản', price: '60.000đ' }, { name: 'Bánh xèo chay', price: '35.000đ' }, { name: 'Bánh khọt (10 cái)', price: '50.000đ', badge: 'new' }] },
      { title: 'Món thêm', items: [{ name: 'Gỏi cuốn (2 cuốn)', price: '20.000đ' }, { name: 'Chả giò (5 cuốn)', price: '35.000đ' }] },
      { title: 'Uống', items: [{ name: 'Nước mía', price: '15.000đ' }, { name: 'Sữa đậu nành', price: '12.000đ' }] },
    ] },
  },
  {
    name: 'Kem · sinh tố', layout: 'cute', theme: 'pink', illus: [],
    data: { title: 'Kem Tươi', subtitle: 'Mát lạnh mùa hè', note: 'Mua 5 tặng 1', sections: [
      { title: 'Kem ly', cols: ['1 viên', '2 viên'], items: [{ name: 'Kem dâu', price: '20.000đ', price2: '35.000đ' }, { name: 'Kem socola', price: '20.000đ', price2: '35.000đ' }, { name: 'Kem dừa sầu riêng', price: '25.000đ', price2: '45.000đ', badge: 'hot' }, { name: 'Kem matcha', price: '25.000đ', price2: '45.000đ' }] },
      { title: 'Sinh tố', items: [{ name: 'Sinh tố bơ', price: '35.000đ', badge: 'hot' }, { name: 'Sinh tố xoài', price: '30.000đ' }, { name: 'Sinh tố mãng cầu', price: '30.000đ', badge: 'new' }] },
    ] },
  },
  {
    name: 'Tiệm tóc nam', layout: 'bold', theme: 'ink', illus: [],
    data: { title: 'Barber', subtitle: 'Cắt · Gội · Cạo', note: 'Đặt lịch qua Zalo', sections: [
      { title: 'Cắt tóc', items: [{ name: 'Cắt tóc nam', price: '80.000đ', badge: 'hot' }, { name: 'Cắt + gội + sấy', price: '120.000đ' }, { name: 'Cắt cho bé', price: '60.000đ' }] },
      { title: 'Dịch vụ', items: [{ name: 'Cạo mặt khăn nóng', price: '50.000đ' }, { name: 'Uốn con sâu', price: '350.000đ', badge: 'new' }, { name: 'Nhuộm thời trang', price: '400.000đ' }, { name: 'Ráy tai', price: '40.000đ' }] },
    ] },
  },
  {
    name: 'Lẩu nướng', layout: 'chalk', theme: 'red', illus: ['fire', 'pizza'],
    data: { title: 'Lẩu Nướng', subtitle: 'Ăn thả ga', note: 'Phụ thu nước lẩu 30k', sections: [
      { title: 'Lẩu', cols: ['Nhỏ', 'Lớn'], items: [{ name: 'Lẩu Thái hải sản', price: '199.000đ', price2: '299.000đ', badge: 'hot' }, { name: 'Lẩu bò nhúng giấm', price: '219.000đ', price2: '319.000đ' }, { name: 'Lẩu nấm chay', price: '159.000đ', price2: '229.000đ' }] },
      { title: 'Nướng', items: [{ name: 'Ba chỉ bò Mỹ', price: '129.000đ' }, { name: 'Sườn heo nướng mật ong', price: '119.000đ', badge: 'new' }, { name: 'Mực nướng sa tế', price: '139.000đ' }, { name: 'Rau củ nướng', price: '49.000đ' }] },
    ] },
  },
  {
    name: 'Sushi', layout: 'enso', theme: 'ink', illus: [],
    data: { title: 'Sushi', subtitle: 'Tươi mỗi ngày', note: 'Combo trưa giảm 15%', sections: [
      { title: 'Sushi', cols: ['2 miếng', 'Đĩa 6'], items: [{ name: 'Cá hồi', price: '45.000đ', price2: '120.000đ', badge: 'hot' }, { name: 'Cá ngừ', price: '50.000đ', price2: '135.000đ' }, { name: 'Lươn nướng', price: '55.000đ', price2: '150.000đ' }] },
      { title: 'Maki', items: [{ name: 'California', price: '89.000đ' }, { name: 'Cuộn cá hồi bơ', price: '99.000đ', badge: 'new' }, { name: 'Cuộn tempura tôm', price: '109.000đ' }] },
      { title: 'Canh · Uống', items: [{ name: 'Súp miso', price: '25.000đ' }, { name: 'Trà xanh Nhật', price: '20.000đ' }] },
    ] },
  },
  {
    name: 'Nước ép', layout: 'cards', theme: 'amber', illus: ['bubble_tea'],
    data: { title: 'Nước Ép', subtitle: 'Tươi nguyên chất', note: 'Không đường theo yêu cầu', sections: [
      { title: 'Nước ép', cols: ['M', 'L'], items: [{ name: 'Cam vắt', price: '30.000đ', price2: '38.000đ', badge: 'hot' }, { name: 'Dưa hấu', price: '28.000đ', price2: '35.000đ' }, { name: 'Cà rốt táo', price: '32.000đ', price2: '40.000đ' }, { name: 'Thơm cần tây', price: '35.000đ', price2: '42.000đ', badge: 'new' }] },
      { title: 'Detox', items: [{ name: 'Xanh detox', price: '45.000đ' }, { name: 'Đỏ năng lượng', price: '45.000đ' }] },
    ] },
  },
  {
    name: 'Tiệm hoa', layout: 'elegant', theme: 'rose', illus: [],
    data: { title: 'Tiệm Hoa', subtitle: 'Giao hoa tận nơi', note: 'Thiệp viết tay miễn phí', sections: [
      { title: 'Bó hoa', items: [{ name: 'Bó hồng 10 bông', price: '250.000đ', badge: 'hot' }, { name: 'Bó hồng 20 bông', price: '450.000đ' }, { name: 'Bó hướng dương', price: '300.000đ' }, { name: 'Bó tulip', price: '550.000đ', badge: 'new' }] },
      { title: 'Lẵng · Kệ', items: [{ name: 'Lẵng khai trương', price: '800.000đ' }, { name: 'Kệ chúc mừng 2 tầng', price: '1.200.000đ' }, { name: 'Hộp hoa sáp', price: '350.000đ' }] },
    ] },
  },
  {
    name: 'Bò bít tết đường phố', layout: 'kraft', theme: 'coffee', illus: [],
    data: { title: 'Bít Tết', subtitle: 'Chảo gang nóng hổi', note: 'Thêm bánh mì 5k', sections: [
      { title: 'Bít tết', items: [{ name: 'Bò bít tết trứng', price: '59.000đ', badge: 'hot' }, { name: 'Bò + pa-tê + xúc xích', price: '75.000đ' }, { name: 'Thăn bò Úc 200g', price: '149.000đ', badge: 'new' }, { name: 'Gà áp chảo', price: '55.000đ' }] },
      { title: 'Món phụ', items: [{ name: 'Khoai tây chiên', price: '25.000đ' }, { name: 'Salad dầu giấm', price: '20.000đ' }, { name: 'Nước ngọt', price: '15.000đ' }] },
    ] },
  },
  {
    name: 'Karaoke', layout: 'neon', theme: 'violet', illus: [],
    data: { title: 'Karaoke', subtitle: 'Âm thanh chuẩn · Phòng cách âm', note: 'Giá đã gồm VAT', sections: [
      { title: 'Phòng', cols: ['Trước 18h', 'Sau 18h'], items: [{ name: 'Phòng nhỏ (6 người)', price: '99.000đ', price2: '149.000đ' }, { name: 'Phòng vừa (12 người)', price: '149.000đ', price2: '229.000đ', badge: 'hot' }, { name: 'Phòng VIP (20 người)', price: '249.000đ', price2: '359.000đ', badge: 'new' }] },
      { title: 'Đồ uống', items: [{ name: 'Bia lon', price: '25.000đ' }, { name: 'Nước ngọt', price: '15.000đ' }, { name: 'Đĩa trái cây', price: '99.000đ' }] },
    ] },
  },
  {
    name: 'Phòng gym', layout: 'band', theme: 'navy', illus: [],
    data: { title: 'Gym & Fitness', subtitle: 'Mở cửa 5h – 22h', note: 'Tặng 1 buổi PT khi đăng ký 6 tháng', sections: [
      { title: 'Gói tập', items: [{ name: 'Vé ngày', price: '50.000đ' }, { name: '1 tháng', price: '450.000đ', badge: 'hot' }, { name: '3 tháng', price: '1.200.000đ' }, { name: '12 tháng', price: '3.900.000đ', badge: 'new' }] },
      { title: 'Huấn luyện viên', cols: ['10 buổi', '20 buổi'], items: [{ name: 'PT 1 kèm 1', price: '2.500.000đ', price2: '4.500.000đ' }, { name: 'Yoga nhóm', price: '800.000đ', price2: '1.500.000đ' }] },
    ] },
  },
  {
    name: 'Bông lan trứng muối', layout: 'menu', theme: 'amber', illus: ['birthday_cake', 'wrapped_gift'],
    data: { title: 'Bông Lan', subtitle: 'Trứng muối · Chà bông', note: 'Đặt trước 1 ngày', sections: [
      { title: 'Bánh', cols: ['Hộp nhỏ', 'Hộp lớn'], items: [{ name: 'Bông lan trứng muối', price: '65.000đ', price2: '120.000đ', badge: 'hot' }, { name: 'Bông lan phô mai', price: '70.000đ', price2: '130.000đ' }, { name: 'Bông lan cuộn', price: '60.000đ', price2: '110.000đ', badge: 'new' }] },
      { title: 'Bánh khác', items: [{ name: 'Bánh flan (hộp 6)', price: '45.000đ' }, { name: 'Su kem (hộp 10)', price: '55.000đ' }, { name: 'Bánh bò thốt nốt', price: '35.000đ' }] },
    ] },
  },
];

const chip = (on: boolean) => `px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${on ? 'bg-mv-accent text-white border-mv-accent' : 'border-mv-hair text-slate-300 hover:text-mv-fg hover:border-mv-hair-strong'}`;

// Nạp font bảng giá (link Google Fonts) rồi chờ sẵn sàng — đo độ vừa khổ cần font thật.
function usePriceFonts(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    let link = document.getElementById('mivy-pl-fonts') as HTMLLinkElement | null;
    new Promise<void>((res) => {
      if (link?.sheet) return res();
      if (!link) { link = document.createElement('link'); link.id = 'mivy-pl-fonts'; link.rel = 'stylesheet'; link.href = PL_FONT_CSS.match(/url\('([^']+)'\)/)![1]; document.head.appendChild(link); }
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    })
      .then(() => Promise.all(['500 20px "Be Vietnam Pro"', '700 20px "Be Vietnam Pro"', '800 20px "Be Vietnam Pro"', '900 20px "Be Vietnam Pro"', '700 20px "Dancing Script"', '800 20px "Playfair Display"', '700 20px "Playfair Display"'].map((f) => document.fonts.load(f, 'Ắâ Aa'))))
      .catch(() => null)
      .then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, []);
  return ready;
}

export default function PriceListPage() {
  const fontsReady = usePriceFonts();
  const [kit, setKit] = useState<BrandKit | null>(null);
  const [data, setData] = useState<PriceData>(PRESETS[0].data);
  const [layout, setLayout] = useState<PLLayout>(PRESETS[0].layout);
  const [aspect, setAspect] = useState<PLAspect>('4:5');
  const [themeId, setThemeId] = useState<PosterThemeId | 'brand'>(PRESETS[0].theme);
  const [illus, setIllus] = useState<string[]>(PRESETS[0].illus);
  const [brandName, setBrandName] = useState('');
  const [contact, setContact] = useState('');
  const [mode, setMode] = useState<'form' | 'paste'>('form');
  const [pasteText, setPasteText] = useState('');
  const [titleIdx, setTitleIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [gu, setGu] = useState('all');
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const view3d = useRef<Mockup3DHandle | null>(null);
  const [tab, setTab] = useState<'3d' | 'flat'>('flat');
  const [scene3d, setScene3d] = useState<PL3DScene | null>(null); // null = tự theo khổ (A4 để bàn, còn lại treo tường)
  const [frame3d, setFrame3d] = useState<PL3DFrame>('black');

  useEffect(() => {
    const b = loadBrand();
    if (!b) return;
    setKit(b);
    setBrandName(b.name || '');
    setContact(contactLine(b.contact));
    if (b.name || b.logo) setThemeId('brand');
  }, []);

  const T = themeId === 'brand' && kit ? posterColorsFromBrand(kit) : (POSTER_THEMES.find((t) => t.id === themeId) || POSTER_THEMES[0]);
  const brand = { name: brandName.trim(), logo: kit?.logo, contact: contact.trim() };

  // ---------- tự vừa khổ: thử (cột, cỡ chữ) từ to → nhỏ, lấy mức đầu tiên không tràn ----------
  const fitKey = JSON.stringify([data, layout, aspect, illus, brand, fontsReady]);
  const [fitState, setFitState] = useState({ key: '', idx: 0, over: false });
  const idx = fitState.key === fitKey ? fitState.idx : fitStart(layout);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const over = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    if (over && idx < FIT_STEPS.length - 1) setFitState({ key: fitKey, idx: idx + 1, over: false });
    else if (fitState.key !== fitKey || fitState.idx !== idx || fitState.over !== over) setFitState({ key: fitKey, idx, over });
  });
  const overflow = fitState.key === fitKey && fitState.over;

  // ---------- sửa nội dung ----------
  const set = (patch: Partial<PriceData>) => setData((d) => ({ ...d, ...patch }));
  const setSec = (si: number, patch: Partial<PLSection>) => setData((d) => ({ ...d, sections: d.sections.map((s, i) => (i === si ? { ...s, ...patch } : s)) }));
  const setItem = (si: number, ii: number, patch: Partial<PLItem>) => setSec(si, { items: data.sections[si].items.map((it, i) => (i === ii ? { ...it, ...patch } : it)) });
  const loadPreset = (p: typeof PRESETS[number]) => { setData(p.data); setLayout(p.layout); setIllus(p.illus); if (!(kit && themeId === 'brand')) setThemeId(p.theme); };
  const openPaste = () => { setPasteText(serializePriceText(data.sections)); setMode('paste'); };
  const applyPaste = () => { const secs = parsePriceText(pasteText); if (secs.length) { set({ sections: secs }); setMode('form'); } };
  const toggleIllus = (id: string) => setIllus((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id].slice(-2)));

  const A = PL_ASPECTS.find((a) => a.id === aspect)!;
  const download = async () => {
    if (!nodeRef.current || busy) return;
    setBusy(true);
    try {
      const { toBlob } = await import('html-to-image');
      const b = await toBlob(nodeRef.current, { width: A.w, height: A.h, pixelRatio: 2, fontEmbedCSS: await embedFontCss(PL_FONT_CSS), cacheBust: false, style: { transform: 'none' } });
      if (b) downloadBlob(b, `${slugify(`${brand.name} ${data.title}`, 'bang-gia')}-${aspect === 'A4' ? 'a4-300dpi' : aspect.replace(':', 'x')}.png`);
    } finally { setBusy(false); }
  };

  // File in A4 thật: PDF 300dpi + lề tràn (bleed) + vạch cắt — xưởng in đúng khổ, xén không lẹm chữ.
  const downloadPdf = async () => {
    if (!nodeRef.current || busy) return;
    setBusy(true);
    try {
      const size = PRINT_SIZES.find((s) => s.id === 'a4')!;
      const b = await exportPrintPdf(nodeRef.current, {
        size, designW: A.w, designH: A.h, fontEmbedCSS: await embedFontCss(PL_FONT_CSS),
      });
      downloadBlob(b, `${slugify(`${brand.name} ${data.title}`, 'bang-gia')}-a4-file-in.pdf`);
    } finally { setBusy(false); }
  };

  const itemCount = data.sections.reduce((n, s) => n + s.items.length, 0);

  // Gửi yêu cầu in: A4 → PDF in (bleed + vạch cắt); khổ khác → PNG 2x. Xem trước = ảnh 3D (lỗi thì ảnh phẳng).
  const makeFiles = async () => {
    if (!nodeRef.current) throw new Error('Chưa dựng xong bảng giá');
    const fontEmbedCSS = await embedFontCss(PL_FONT_CSS);
    const base = slugify(`${brand.name} ${data.title}`, 'bang-gia');
    const { toBlob, toJpeg } = await import('html-to-image');
    let file: Blob, fileName: string;
    if (aspect === 'A4') {
      file = await exportPrintPdf(nodeRef.current, { size: PRINT_SIZES.find((x) => x.id === 'a4')!, designW: A.w, designH: A.h, fontEmbedCSS });
      fileName = `${base}-a4-file-in.pdf`;
    } else {
      const b = await toBlob(nodeRef.current, { width: A.w, height: A.h, pixelRatio: 2, fontEmbedCSS, cacheBust: false, style: { transform: 'none' } });
      if (!b) throw new Error('Không tạo được file');
      file = b; fileName = `${base}-${aspect.replace(':', 'x')}.png`;
    }
    const flat = async () => {
      const url = await toJpeg(nodeRef.current!, { width: A.w, height: A.h, pixelRatio: 1, quality: 0.88, fontEmbedCSS, cacheBust: false, style: { transform: 'none' } });
      return (await fetch(url)).blob();
    };
    const preview = view3d.current && tab === '3d'
      ? await view3d.current.snapshot(1200, 900).then((c) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('snap'))), 'image/jpeg', 0.9))).catch(flat)
      : await flat();
    return { file, fileName, preview };
  };

  // ---------- 3D: chụp đúng bản thiết kế (HTML) → canvas → texture ----------
  const scene = scene3d ?? (aspect === 'A4' ? 'table' : 'wall');
  const mm = (scene === 'table' ? TABLE_MM : WALL_MM)[aspect];
  const build3d = async () => {
    const [{ toCanvas }, css, m] = await Promise.all([import('html-to-image'), embedFontCss(PL_FONT_CSS), import('@/lib/pricelist-3d')]);
    const el = nodeRef.current;
    const k = Math.min(1, 1600 / A.h);
    const canvas = el ? await toCanvas(el, { width: A.w, height: A.h, canvasWidth: Math.round(A.w * k), canvasHeight: Math.round(A.h * k), pixelRatio: 1, fontEmbedCSS: css, cacheBust: false, style: { transform: 'none' } }) : null;
    return m.pricelistBuilder({ canvas, wMm: mm[0], hMm: mm[1], scene, frame: frame3d });
  };
  const download3d = async () => {
    if (!view3d.current || busy) return;
    setBusy(true);
    try {
      const c = await view3d.current.snapshot(1600, 1200, { watermark: true });
      const b = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));
      if (b) downloadBlob(b, `${slugify(`${brand.name} ${data.title}`, 'bang-gia')}-3d.png`);
    } finally { setBusy(false); }
  };
  if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') (window as unknown as { __plSnap?: (w: number, h: number) => Promise<string> }).__plSnap = async (w, h) => (await view3d.current!.snapshot(w, h)).toDataURL('image/png');

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Bảng giá / Menu" sub="Nhập hoặc dán danh sách món → chọn bố cục → tự co chữ cho vừa khổ. Tải ảnh đăng mạng hoặc A4 in 300dpi." />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] gap-6 items-start">
        <div className="space-y-4 min-w-0">
          <CollapsibleSection title="1 · Mẫu">
            <div className="flex flex-wrap gap-1.5 mb-3" data-testid="pl-gu">
              {[{ id: 'all', name: 'Tất cả' }, ...PL_GU].map((g) => (
                <button key={g.id} type="button" onClick={() => setGu(g.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${gu === g.id ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`}>{g.name}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESETS.filter((p) => gu === 'all' || PL_GU.find((g) => g.id === gu)?.layouts.includes(p.layout)).map((p) => <button key={p.name} type="button" data-mau={p.layout} onClick={() => loadPreset(p)} className={chip(data === p.data)}>{p.name}</button>)}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="2 · Bố cục, khổ & màu">
            <div className="mv-label mb-1.5">Bố cục</div>
            <div className="flex flex-wrap gap-1.5 mb-4">{PL_LAYOUTS.map((l) => <button key={l.id} type="button" onClick={() => setLayout(l.id)} className={chip(layout === l.id)}>{l.name}</button>)}</div>
            <div className="mv-label mb-1.5">Khổ</div>
            <div className="flex flex-wrap gap-1.5 mb-4">{PL_ASPECTS.map((a) => <button key={a.id} type="button" onClick={() => setAspect(a.id)} className={chip(aspect === a.id)}>{a.name}</button>)}</div>
            <div className="mv-label mb-1.5">Màu</div>
            <div className="flex flex-wrap gap-2 mb-4">
              {kit && (() => { const bc = posterColorsFromBrand(kit); return (
                <button type="button" onClick={() => setThemeId('brand')} className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border text-xs font-semibold ${themeId === 'brand' ? 'border-mv-accent bg-ink/[0.05] text-mv-fg' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`}>
                  <span className="w-5 h-5 rounded-full" style={{ background: bc.main, boxShadow: `inset 0 0 0 3px ${bc.soft}` }} />Thương hiệu
                </button>); })()}
              {POSTER_THEMES.map((t) => (
                <button key={t.id} type="button" onClick={() => setThemeId(t.id)} className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border text-xs font-semibold ${themeId === t.id ? 'border-mv-accent bg-ink/[0.05] text-mv-fg' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`}>
                  <span className="w-5 h-5 rounded-full" style={{ background: t.main, boxShadow: `inset 0 0 0 3px ${t.soft}` }} />{t.name}
                </button>
              ))}
            </div>
            {layout !== 'elegant' && (<>
              <div className="mv-label mb-1.5">Hình minh hoạ <span className="normal-case text-slate-500">(tối đa 2)</span></div>
              <div className="grid grid-cols-10 sm:grid-cols-12 gap-1 max-h-28 overflow-y-auto pr-1">
                {ILLUSTRATIONS.map((il) => (
                  <button key={il.id} type="button" title={il.name} onClick={() => toggleIllus(il.id)}
                    className={`aspect-square rounded-md border p-0.5 ${illus.includes(il.id) ? 'border-indigo-400 bg-indigo-500/20' : 'border-transparent hover:border-mv-hair-strong'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={illustrationUrl(il.id)} alt={il.name} className="w-full h-full object-contain" loading="lazy" />
                  </button>
                ))}
              </div>
            </>)}
          </CollapsibleSection>

          <CollapsibleSection title="3 · Nội dung" right={<span className="text-[11px] text-slate-400">{data.sections.length} nhóm · {itemCount} món</span>}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block"><span className="mv-label flex justify-between mb-1.5">Tiêu đề
                <button type="button" onClick={() => { const n = titleIdx + 1; setTitleIdx(n); set({ title: suggestMenuTitle(n) }); }} className="normal-case text-indigo-300 hover:text-indigo-200 inline-flex items-center gap-1"><Sparkles className="w-3 h-3" />Gợi ý</button></span>
                <input className="mv-input" value={data.title} onChange={(e) => set({ title: e.target.value })} data-testid="pl-title" /></label>
              <label className="block"><span className="mv-label block mb-1.5">Dòng phụ</span><input className="mv-input" value={data.subtitle || ''} onChange={(e) => set({ subtitle: e.target.value })} placeholder="VD: Cà phê · Trà · Bánh" /></label>
              <label className="block"><span className="mv-label block mb-1.5">Tên shop</span><input className="mv-input" value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Lấy từ bộ nhận diện" /></label>
              <label className="block"><span className="mv-label block mb-1.5">Liên hệ</span><input className="mv-input" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="SĐT · địa chỉ" /></label>
              <label className="block sm:col-span-2"><span className="mv-label block mb-1.5">Ghi chú cuối</span><input className="mv-input" value={data.note || ''} onChange={(e) => set({ note: e.target.value })} placeholder="VD: Giá đã gồm VAT" /></label>
            </div>

            <div className="mv-seg w-full mt-4 mb-3">
              <button type="button" onClick={() => setMode('form')} data-active={mode === 'form'} className="mv-seg-btn flex-1 !justify-center !text-xs">Từng món</button>
              <button type="button" onClick={openPaste} data-active={mode === 'paste'} className="mv-seg-btn flex-1 !justify-center !text-xs"><ClipboardPaste className="w-3.5 h-3.5" /> Dán nhanh từ Excel / ghi chú</button>
            </div>

            {mode === 'paste' ? (
              <div>
                <textarea rows={12} value={pasteText} onChange={(e) => setPasteText(e.target.value)} className="mv-input font-mono !text-xs leading-relaxed" data-testid="pl-paste"
                  placeholder={'# Cà phê\nCà phê sữa đá - 29k\nBạc xỉu | 32.000đ | Ít ngọt\n\n# Trà sữa | M | L\nTrà sữa trân châu | 30k | 37k'} />
                <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                  Dòng bắt đầu bằng <b>#</b> là tên nhóm (thêm <b>| M | L</b> nếu có 2 cột giá). Mỗi món 1 dòng: <b>Tên | Giá | Mô tả</b>, hoặc <b>Tên - 25k</b>, hoặc copy thẳng các cột từ Excel. Thêm <b>(hot)</b> / <b>(mới)</b> sau tên để gắn nhãn.
                </p>
                <button type="button" onClick={applyPaste} className="mv-btn mv-btn-primary !px-4 !py-2 !text-xs mt-2">Áp dụng</button>
              </div>
            ) : (
              <div className="space-y-3">
                {data.sections.map((sec, si) => (
                  <div key={si} className="rounded-xl border border-mv-hair p-3 space-y-2 bg-ink/[0.03]">
                    <div className="flex items-center gap-2">
                      <input className="mv-input flex-1 min-w-0 !font-bold" value={sec.title} onChange={(e) => setSec(si, { title: e.target.value })} placeholder="Tên nhóm" />
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-300 shrink-0">
                        <input type="checkbox" checked={!!sec.cols} onChange={(e) => setSec(si, { cols: e.target.checked ? ['M', 'L'] : undefined })} /> 2 cột giá
                      </label>
                      <button type="button" onClick={() => set({ sections: data.sections.filter((_, i) => i !== si) })} className="mv-btn mv-btn-ghost !p-2 !text-rose-300" title="Xoá nhóm"><Trash2 className="w-4 h-4" /></button>
                    </div>
                    {sec.cols && (
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">Tên cột:
                        {[0, 1].map((j) => <input key={j} className="mv-input !w-24 !py-1 !text-xs" value={sec.cols![j]} onChange={(e) => { const c = [...sec.cols!] as [string, string]; c[j] = e.target.value; setSec(si, { cols: c }); }} />)}
                      </div>
                    )}
                    {sec.items.map((it, ii) => (
                      <div key={ii} className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <input className="mv-input flex-1 min-w-0" value={it.name} onChange={(e) => setItem(si, ii, { name: e.target.value })} placeholder="Tên món" />
                          <input className="mv-input !w-24" value={it.price} onChange={(e) => setItem(si, ii, { price: e.target.value })} placeholder="Giá" />
                          {sec.cols && <input className="mv-input !w-24" value={it.price2 || ''} onChange={(e) => setItem(si, ii, { price2: e.target.value })} placeholder={sec.cols[1]} />}
                          <button type="button" onClick={() => setSec(si, { items: sec.items.filter((_, i) => i !== ii) })} className="mv-btn mv-btn-ghost !p-2 !text-rose-300" title="Xoá món"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                        <div className="flex items-center gap-1.5 pl-0.5">
                          <input className="mv-input flex-1 min-w-0 !py-1 !text-xs" value={it.desc || ''} onChange={(e) => setItem(si, ii, { desc: e.target.value })} placeholder="Mô tả (tuỳ chọn)" />
                          <input className="mv-input !w-24 !py-1 !text-xs" value={it.old || ''} onChange={(e) => setItem(si, ii, { old: e.target.value })} placeholder="Giá cũ" title="Giá cũ (gạch ngang)" />
                          <select className="mv-input !w-20 !py-1 !text-xs" value={it.badge || ''} onChange={(e) => setItem(si, ii, { badge: e.target.value as PLItem['badge'] })}>
                            <option value="">—</option><option value="hot">HOT</option><option value="new">MỚI</option>
                          </select>
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={() => setSec(si, { items: [...sec.items, { name: '', price: '' }] })} className="mv-btn mv-btn-ghost !px-3 !py-1.5 !text-xs"><Plus className="w-3.5 h-3.5" /> Thêm món</button>
                  </div>
                ))}
                <button type="button" onClick={() => set({ sections: [...data.sections, { title: 'Nhóm mới', items: [{ name: '', price: '' }] }] })} className="mv-btn mv-btn-ghost !px-3 !py-2 !text-xs"><Plus className="w-3.5 h-3.5" /> Thêm nhóm</button>
              </div>
            )}
          </CollapsibleSection>
        </div>

        {/* Xem trước ghim + tải */}
        <div className="lg:sticky lg:top-4 self-start space-y-3">
          <div className="glass-card p-4 rounded-2xl space-y-3 hover:!transform-none border border-indigo-500/40 ring-1 ring-indigo-500/25 bg-indigo-500/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-mv-fg flex items-center gap-2">Xem trước <PreviewTabs value={tab} onChange={setTab} /></span>
              <span className="text-[10px] font-semibold text-indigo-200 bg-indigo-500/15 border border-indigo-500/30 px-2 py-1 rounded-full">{aspect === 'A4' ? 'A4 · 2480×3508 · 300dpi' : `PNG · ${A.w * 2}×${A.h * 2}`}</span>
            </div>
            <button type="button" onClick={download} disabled={busy || !fontsReady} className="mv-btn mv-btn-primary w-full !flex justify-center !py-3 !text-sm disabled:opacity-60">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Tải ảnh PNG
            </button>
            <button type="button" onClick={download3d} disabled={busy || !fontsReady || tab !== '3d'} data-testid="pl-3d-png" title="Ảnh thành phẩm 3D (đăng mạng / gửi khách duyệt)" className="mv-btn mv-btn-ghost w-full !flex justify-center !py-2.5 !text-xs disabled:opacity-60">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Box className="w-4 h-4" />} Tải ảnh 3D
            </button>
            {aspect === 'A4' && (
              <button type="button" onClick={downloadPdf} disabled={busy || !fontsReady} data-testid="pl-pdf" title="PDF in chuẩn: đúng khổ A4, có lề tràn (bleed) + vạch cắt để xưởng xén không lẹm chữ" className="mv-btn mv-btn-ghost w-full !flex justify-center !py-2.5 !text-xs disabled:opacity-60">
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />} Tải PDF in (bleed + vạch cắt)
              </button>
            )}
            <PrintRequest product="pricelist" title={`${aspect === 'A4' ? 'Menu / bảng giá A4' : `Bảng giá ${aspect}`} — ${brand.name || data.title}`}
              defaultMaterial={scene === 'wall' ? 'Bảng có khung (nhôm/gỗ)' : 'Tờ A4 ép plastic'} design={{ data, layout, aspect, themeId }} makeFiles={makeFiles} />
            {overflow && (
              <div className="flex items-start gap-2 text-[11px] text-amber-200 bg-amber-400/10 border border-amber-400/30 rounded-lg px-2.5 py-2" data-testid="pl-overflow">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> Danh sách dài quá khổ này. Chọn khổ Story 9:16 hoặc A4, hoặc bớt món / mô tả.
              </div>
            )}
          </div>
          {tab !== '3d' && <Mockup3DView hidden ref={view3d} build={build3d} rebuildKey={JSON.stringify([fitKey, idx, themeId, scene, frame3d])} refitKey={`${aspect}|${scene}`} debounce={600} className="rounded-lg aspect-[4/5] w-full" />}
          {tab === '3d' && (
            <div className="glass-panel rounded-2xl p-3 border border-mv-hair space-y-2.5" data-testid="pl-3d">
              <Mockup3DView ref={view3d} build={build3d} rebuildKey={JSON.stringify([fitKey, idx, themeId, scene, frame3d])} refitKey={`${aspect}|${scene}`} debounce={600} className="rounded-lg aspect-[4/5] w-full" />
              <div className="flex flex-wrap gap-1.5" data-testid="pl-3d-scene">
                <button type="button" onClick={() => setScene3d('table')} className={chip(scene === 'table')}>Để bàn · kệ mica</button>
                <button type="button" onClick={() => setScene3d('wall')} className={chip(scene === 'wall')}>Treo tường · có khung</button>
              </div>
              {scene === 'wall' && (
                <div className="flex flex-wrap gap-1.5" data-testid="pl-3d-frame">
                  {FRAMES.map((f) => <button key={f.id} type="button" onClick={() => setFrame3d(f.id)} className={chip(frame3d === f.id)}>{f.name}</button>)}
                </div>
              )}
              <p className="text-[11px] text-slate-400">{scene === 'table' ? `Tờ ép plastic ${mm[0] / 10}×${mm[1] / 10} cm + kệ mica chữ L` : `Bảng treo ${mm[0] / 10}×${mm[1] / 10} cm trong khung`} · kéo để xoay</p>
            </div>
          )}
          {/* bản thiết kế phẳng: luôn dựng (đo tự vừa khổ + xuất file) — ở tab 3D thì đẩy ra ngoài màn hình */}
          <div className="glass-panel rounded-2xl p-3 border border-mv-hair" style={tab === '3d' ? { position: 'fixed', left: -100000, top: 0, width: 380 } : { maxWidth: aspect === '9:16' || aspect === 'A4' ? 360 : undefined, marginInline: 'auto' }}>
            <div className="rounded-xl overflow-hidden" data-testid="pl-preview">
              <Scaled w={A.w} h={A.h} nodeRef={(el) => { nodeRef.current = el; }}>
                <PriceBoard data={data} layout={layout} aspect={aspect} T={T} brand={brand} illus={layout === 'elegant' ? [] : illus} fit={FIT_STEPS[idx]} bodyRef={(el) => { bodyRef.current = el; }} />
              </Scaled>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
