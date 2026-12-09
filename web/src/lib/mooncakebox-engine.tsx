'use client';

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';

export const MC_FONT_CSS = "@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600&family=Playfair+Display:wght@800&display=swap');";
export function useMCFonts() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    const families = [
      ['Be Vietnam Pro', 'BeVietnamPro-600', '600'],
      ['Playfair Display', 'PlayfairDisplay-800', '800'],
      ['Mansalva', 'Mansalva-400', '400'],
      ['Bungee', 'Bungee-400', '400'],
      ['Baloo 2', 'Baloo2-800', '800'],
    ];
    Promise.allSettled(families.map(async ([family, file, weight]) => {
      const face = await new FontFace(family, `url(/fonts/${file}.ttf)`, {weight}).load();
      if (active) document.fonts.add(face);
      return face;
    })).then(() => {
      if (!active) return;
      setReady(true);
    });
    return () => { active = false; };
  }, []);
  return ready;
}
export const MC_FOILS = [
  { id: 'none', name: 'Không ép kim', color: '' },
  { id: 'gold', name: 'Nhũ vàng', color: '#e8c77b' },
  { id: 'silver', name: 'Nhũ bạc', color: '#e3e9ee' },
] as const;

export const MC_PALETTES = [
  { id: 'ruby', name: 'Đỏ son', paper: '#782b38', ink: '#fff0cf', accent: '#e1ae6a', tray: '#451820' },
  { id: 'navy', name: 'Xanh đêm', paper: '#1e324c', ink: '#edf2f4', accent: '#e1be7b', tray: '#142133' },
  { id: 'jade', name: 'Xanh ngọc', paper: '#214d44', ink: '#f0e8cf', accent: '#d4b681', tray: '#163129' },
  { id: 'amber', name: 'Cam đất', paper: '#9a4a24', ink: '#fff1dc', accent: '#f2c27b', tray: '#5e2a12' },
  { id: 'plum', name: 'Tím mận', paper: '#4a2346', ink: '#f6e9f0', accent: '#e2b6d0', tray: '#2c1229' },
  { id: 'cream', name: 'Kem ngà', paper: '#f4ead6', ink: '#5a2e1c', accent: '#a5462c', tray: '#d9c6a3' },
  { id: 'noir', name: 'Đen tuyền', paper: '#1b1918', ink: '#efe4cc', accent: '#d4a24c', tray: '#3a2f22' },
  { id: 'terra', name: 'Cam đất', paper: '#b4452a', ink: '#fff1dc', accent: '#f3c66b', tray: '#6e2514' },
  { id: 'kraft', name: 'Giấy kraft', paper: '#c9a77d', ink: '#3a2616', accent: '#8c2d1f', tray: '#5b3c22' },
  { id: 'inkpaper', name: 'Giấy dó mực', paper: '#f3ebda', ink: '#1e1a17', accent: '#1e1a17', tray: '#cdbf9f' },
  { id: 'tileblue', name: 'Gạch bông xanh', paper: '#f4eee0', ink: '#1f4e79', accent: '#1f4e79', tray: '#c9bfa6' },
  { id: 'retro70', name: 'Retro 70s', paper: '#f3e6cf', ink: '#3a2418', accent: '#e8603c', tray: '#8a4a2a' },
  { id: 'candy', name: 'Kẹo ngọt', paper: '#fde7ee', ink: '#5b2340', accent: '#e2557a', tray: '#e9b3c4' },
  { id: 'sage', name: 'Xanh sage', paper: '#4F6B4A', ink: '#F4EFDF', accent: '#E3C27E', tray: '#2F4230' },
  { id: 'ocean', name: 'Biển đêm', paper: '#0E3B5C', ink: '#F1EADB', accent: '#E2B66B', tray: '#082840' },
  { id: 'rose', name: 'Hồng đào', paper: '#B5566A', ink: '#FFF1EC', accent: '#F6D39A', tray: '#7A2E40' },
  { id: 'mustard', name: 'Vàng nghệ', paper: '#C98B1C', ink: '#3A220A', accent: '#7A2E16', tray: '#6B4510' },
] as const;

export const MC_THEMES = [
  { id: 'moon', name: 'Trăng rằm' },
  { id: 'lantern', name: 'Đèn lồng' },
  { id: 'rabbit', name: 'Thỏ ngọc' },
  { id: 'cloud', name: 'Mây cát tường' },
  { id: 'lotus', name: 'Hoa sen' },
  { id: 'carp', name: 'Cá chép ngắm trăng' },
  { id: 'drum', name: 'Trống đồng' },
  { id: 'bold', name: 'Chữ lớn tối giản' },
  { id: 'palace', name: 'Hoa văn cung đình' },
  { id: 'bunny', name: 'Thỏ ngắm trăng' },
  { id: 'diagonal', name: 'Khối màu chéo' },
  { id: 'kraft', name: 'Nhãn kraft mộc' },
  { id: 'window', name: 'Cửa sổ trăng' },
  { id: 'wave', name: 'Sóng trăng' },
  { id: 'enso', name: 'Thư pháp' },
  { id: 'tile', name: 'Gạch bông' },
  { id: 'retro', name: 'Retro 70s' },
  { id: 'cute', name: 'Dễ thương' },
] as const;
/** phong cách = bố cục riêng (hình + font + màu) */
export const MC_STYLES = [
  { id: 'enso', name: 'Thư pháp' }, { id: 'tile', name: 'Gạch bông' }, { id: 'retro', name: 'Retro 70s' }, { id: 'cute', name: 'Dễ thương' },
] as const;

export interface MCSpec {
  count: 4 | 6;
  theme: typeof MC_THEMES[number]['id'];
  palette: typeof MC_PALETTES[number]['id'];
  foil: typeof MC_FOILS[number]['id'];
}
export type MCData = Record<'title' | 'sub' | 'brand', string>;
export const MC_FIELDS = [
  {key:'title', label:'Tiêu đề'}, {key:'sub', label:'Lời chúc'}, {key:'brand', label:'Tên thương hiệu'},
] as const;
export const MC_TEMPLATES: {id: string; name: string; spec: MCSpec; data: MCData}[] = [
  {id:'trang-ram', name:'Trăng rằm', spec:{count:4,theme:'moon',palette:'navy',foil:'gold'}, data:{title:'Trung Thu Đoàn Viên',sub:'Gửi nhau một mùa trăng ấm áp',brand:'QUỐC BẢO'}},
  {id:'hoi-den', name:'Hội đèn', spec:{count:6,theme:'lantern',palette:'ruby',foil:'gold'}, data:{title:'Hội Trăng Rằm',sub:'Thắp đèn đón mùa sum họp',brand:'THU HÀ'}},
  {id:'tho-ngoc', name:'Thỏ ngọc', spec:{count:4,theme:'rabbit',palette:'jade',foil:'silver'}, data:{title:'Ánh Trăng Ngọc',sub:'Mùa trăng tròn, lòng an vui',brand:'BẢO NGỌC'}},
  {id:'may-cat-tuong', name:'Mây cát tường', spec:{count:4,theme:'cloud',palette:'ruby',foil:'gold'}, data:{title:'Trăng Vàng Phú Quý',sub:'Kính chúc an khang, vạn sự như ý',brand:'GIA KHÁNH BAKERY'}},
  {id:'sen-vang', name:'Sen vàng', spec:{count:6,theme:'lotus',palette:'jade',foil:'gold'}, data:{title:'Sen Vàng Đón Trăng',sub:'Hương sen thanh, tình thân trọn vẹn',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'ca-chep', name:'Cá chép ngắm trăng', spec:{count:4,theme:'carp',palette:'navy',foil:'gold'}, data:{title:'Lý Ngư Vọng Nguyệt',sub:'Chúc mùa trăng thăng tiến, hanh thông',brand:'THU HÀ'}},
  {id:'trong-dong', name:'Trống đồng', spec:{count:6,theme:'drum',palette:'amber',foil:'gold'}, data:{title:'Trung Thu Hồn Việt',sub:'Gìn giữ nếp xưa, sum vầy hôm nay',brand:'BẢO AN FOODS'}},
  {id:'tim-man', name:'Đêm trăng tím', spec:{count:4,theme:'moon',palette:'plum',foil:'silver'}, data:{title:'Đêm Trăng Thương Nhớ',sub:'Gửi chút ngọt ngào đến người thương',brand:'QUỐC BẢO'}},
  {id:'kem-ngoc', name:'Kem thanh nhã', spec:{count:4,theme:'lotus',palette:'cream',foil:'none'}, data:{title:'Trăng Thu Thanh Nhã',sub:'Bánh nhà làm, trao tay người thân',brand:'NHÀ AN'}},
  {id:'den-cam', name:'Đèn lồng cam', spec:{count:6,theme:'lantern',palette:'amber',foil:'none'}, data:{title:'Rước Đèn Tháng Tám',sub:'Tuổi thơ rộn ràng dưới ánh trăng',brand:'GIA KHÁNH'}},
  {id:'tho-kem', name:'Thỏ ngọc kem', spec:{count:4,theme:'rabbit',palette:'cream',foil:'none'}, data:{title:'Thỏ Ngọc Đón Trăng',sub:'Ngọt lành như mùa đoàn viên',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'may-tim', name:'Mây tím', spec:{count:6,theme:'cloud',palette:'plum',foil:'gold'}, data:{title:'Hoa Đăng Rằm Tháng Tám',sub:'Kính tặng quý đối tác mùa trăng an lành',brand:'BẢO AN GROUP'}},
  {id:'chep-ngoc', name:'Cá chép xanh ngọc', spec:{count:6,theme:'carp',palette:'jade',foil:'silver'}, data:{title:'Vượt Vũ Môn',sub:'Chúc quý khách một năm bứt phá',brand:'QUỐC BẢO'}},
  {id:'trang-ruby', name:'Trăng đỏ son', spec:{count:6,theme:'moon',palette:'ruby',foil:'gold'}, data:{title:'Trăng Tròn Sum Vầy',sub:'Mùa trăng đoàn viên, gia đình an vui',brand:'AN KHANG BAKERY'}},
  {id:'trang-jade', name:'Trăng ngọc bích', spec:{count:4,theme:'moon',palette:'jade',foil:'gold'}, data:{title:'Nguyệt Quang Ngọc Bích',sub:'Ánh trăng thanh, lòng người an',brand:'BẢO NGỌC'}},
  {id:'den-navy', name:'Đèn lồng navy', spec:{count:4,theme:'lantern',palette:'navy',foil:'gold'}, data:{title:'Đêm Hội Hoa Đăng',sub:'Lung linh ánh đèn, rộn ràng tuổi thơ',brand:'GIA KHÁNH'}},
  {id:'den-jade', name:'Đèn lồng ngọc', spec:{count:6,theme:'lantern',palette:'jade',foil:'silver'}, data:{title:'Rằm Tháng Tám',sub:'Đèn sáng, trăng tròn, nhà sum họp',brand:'THU HÀ'}},
  {id:'tho-navy', name:'Thỏ ngọc navy', spec:{count:6,theme:'rabbit',palette:'navy',foil:'silver'}, data:{title:'Thỏ Ngọc Cung Trăng',sub:'Gửi niềm vui đến bé yêu',brand:'AN KHANG KIDS'}},
  {id:'tho-plum', name:'Thỏ ngọc tím', spec:{count:4,theme:'rabbit',palette:'plum',foil:'gold'}, data:{title:'Trăng Ngọt Ngào',sub:'Chút ngọt lành cho người thương',brand:'QUỐC BẢO'}},
  {id:'may-navy', name:'Mây navy ánh kim', spec:{count:4,theme:'cloud',palette:'navy',foil:'gold'}, data:{title:'Cát Tường Như Ý',sub:'Kính chúc quý đối tác vạn sự hanh thông',brand:'AN KHANG GROUP'}},
  {id:'may-kem', name:'Mây kem tối giản', spec:{count:6,theme:'cloud',palette:'cream',foil:'none'}, data:{title:'Trăng Thu Bình An',sub:'Bánh ngon nhà làm, quà biếu chân thành',brand:'NHÀ AN'}},
  {id:'sen-ruby', name:'Sen đỏ son', spec:{count:4,theme:'lotus',palette:'ruby',foil:'gold'}, data:{title:'Sen Hồng Đón Nguyệt',sub:'Hương sen tinh khiết, quà biếu sang trọng',brand:'BẢO AN FOODS'}},
  {id:'sen-plum', name:'Sen tím', spec:{count:6,theme:'lotus',palette:'plum',foil:'silver'}, data:{title:'Sen Tím Vọng Trăng',sub:'Mùa trăng thanh nhã, tình thân vẹn tròn',brand:'THU HÀ'}},
  {id:'chep-ruby', name:'Cá chép đỏ', spec:{count:6,theme:'carp',palette:'ruby',foil:'gold'}, data:{title:'Cá Chép Hoá Rồng',sub:'Chúc mùa trăng phát đạt, thịnh vượng',brand:'GIA KHÁNH'}},
  {id:'chep-amber', name:'Cá chép hổ phách', spec:{count:4,theme:'carp',palette:'amber',foil:'gold'}, data:{title:'Lý Ngư Vọng Nguyệt',sub:'Chúc một năm hanh thông, may mắn',brand:'QUỐC BẢO'}},
  {id:'trong-ruby', name:'Trống đồng đỏ', spec:{count:4,theme:'drum',palette:'ruby',foil:'gold'}, data:{title:'Hồn Việt Mùa Trăng',sub:'Nếp xưa còn mãi, sum vầy hôm nay',brand:'AN KHANG'}},
  {id:'trong-navy', name:'Trống đồng navy', spec:{count:6,theme:'drum',palette:'navy',foil:'gold'}, data:{title:'Trung Thu Truyền Thống',sub:'Gìn giữ hương vị bánh cổ truyền',brand:'BẢO AN FOODS'}},
  {id:'chu-lon-den', name:'Chữ lớn nền đen', spec:{count:4,theme:'bold',palette:'noir',foil:'gold'}, data:{title:'Mùa Trăng Sum Vầy',sub:'Bánh nướng · Bánh dẻo truyền thống',brand:'NHÀ BÁNH AN NHIÊN'}},
  {id:'cung-dinh', name:'Cung đình', spec:{count:6,theme:'palace',palette:'plum',foil:'gold'}, data:{title:'Ngự Nguyệt Cung Đình',sub:'Tinh hoa bánh trung thu cung đình',brand:'HOÀNG GIA BẢO'}},
  {id:'tho-ngam-trang', name:'Thỏ ngắm trăng', spec:{count:4,theme:'bunny',palette:'navy',foil:'silver'}, data:{title:'Thỏ Ngọc Ngắm Trăng',sub:'Quà trăng ngọt ngào cho cả nhà',brand:'THU HÀ BAKERY'}},
  {id:'khoi-cheo', name:'Khối màu chéo', spec:{count:6,theme:'diagonal',palette:'terra',foil:'gold'}, data:{title:'Trung Thu Rực Rỡ',sub:'Vị bánh mới · Hộp quà hiện đại',brand:'GIA KHÁNH'}},
  {id:'kraft-moc', name:'Kraft mộc', spec:{count:4,theme:'kraft',palette:'kraft',foil:'none'}, data:{title:'Bánh Trung Thu Nhà Làm',sub:'Mộc mạc · Ít ngọt · Không chất bảo quản',brand:'BẾP NHÀ THU HÀ'}},
  {id:'cua-so-trang', name:'Cửa sổ trăng', spec:{count:4,theme:'window',palette:'ruby',foil:'silver'}, data:{title:'Nguyệt Viên Hội Ngộ',sub:'Trăng tròn bên khung cửa nhà mình',brand:'QUỐC BẢO'}},
  {id:'song-trang', name:'Sóng trăng', spec:{count:6,theme:'wave',palette:'navy',foil:'gold'}, data:{title:'Trăng Soi Mặt Nước',sub:'Một hộp bánh, trọn mùa đoàn viên',brand:'NGỌC LAN'}},
  {id:'st-enso-den', name:'Thư pháp · trăng mực', spec:{count:4,theme:'enso',palette:'inkpaper',foil:'none'}, data:{title:'Nguyệt Viên',sub:'Một vầng trăng — trọn chữ đoàn viên',brand:'TRÀ QUÁN GIA KHÁNH'}},
  {id:'st-enso-vang', name:'Thư pháp · nhũ vàng', spec:{count:6,theme:'enso',palette:'noir',foil:'gold'}, data:{title:'Trăng Thu',sub:'Kính chúc an khang, vạn sự như ý',brand:'BẢO AN FOODS'}},
  {id:'st-tile-xanh', name:'Gạch bông · xanh', spec:{count:4,theme:'tile',palette:'tileblue',foil:'none'}, data:{title:'Trung Thu Sài Gòn Xưa',sub:'Bánh nướng nhà làm theo công thức cũ',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'st-tile-do', name:'Gạch bông · đỏ son', spec:{count:6,theme:'tile',palette:'ruby',foil:'gold'}, data:{title:'Hương Vị Ngày Xưa',sub:'Gửi tặng mùa trăng ấm áp',brand:'GIA KHÁNH BAKERY'}},
  {id:'st-retro-kem', name:'Retro · kem cam', spec:{count:4,theme:'retro',palette:'retro70',foil:'none'}, data:{title:'Trăng Tròn',sub:'Vui hết nấc mùa trăng',brand:'QUỐC BẢO BAKERY'}},
  {id:'st-retro-navy', name:'Retro · navy', spec:{count:6,theme:'retro',palette:'navy',foil:'gold'}, data:{title:'Rằm Tháng Tám',sub:'Groovy · ngọt ngào · đoàn viên',brand:'AN KHANG'}},
  {id:'st-cute-hong', name:'Dễ thương · hồng', spec:{count:4,theme:'cute',palette:'candy',foil:'none'}, data:{title:'Trăng Ơi Trăng',sub:'Bánh ngọt cho bé yêu mùa trăng',brand:'TIỆM BÁNH BẢO NGỌC'}},
  {id:'st-cute-kem', name:'Dễ thương · kem', spec:{count:6,theme:'cute',palette:'cream',foil:'none'}, data:{title:'Thỏ Con Đón Trăng',sub:'Quà trăng xinh xắn cho cả nhà',brand:'NHÀ AN'}},
  {id:'st-cute-jade', name:'Dễ thương · ngọc bích', spec:{count:4,theme:'cute',palette:'jade',foil:'gold'}, data:{title:'Thỏ Ngọc Ngắm Trăng',sub:'Hộp bánh xinh cho mùa đoàn viên',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'chu-lon-kem', name:'Chữ lớn nền kem', spec:{count:6,theme:'bold',palette:'cream',foil:'none'}, data:{title:'Đoàn Viên Ấm Áp',sub:'Gửi trao yêu thương mùa trăng',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m60-moon-sage', name:'Trăng sage', spec:{count:4,theme:'moon',palette:'sage',foil:'gold'}, data:{title:'Trăng Thanh Gió Mát',sub:'Mùa trăng an yên',brand:'AN NHIÊN'}},
  {id:'m60-lantern-ocean', name:'Đèn lồng biển đêm', spec:{count:6,theme:'lantern',palette:'ocean',foil:'gold'}, data:{title:'Đèn Hoa Rực Rỡ',sub:'Rước đèn đón trăng',brand:'QUỐC BẢO'}},
  {id:'m60-rabbit-rose', name:'Thỏ hồng đào', spec:{count:4,theme:'rabbit',palette:'rose',foil:'gold'}, data:{title:'Thỏ Ngọc Hái Trăng',sub:'Ngọt ngào mùa trăng',brand:'BẢO NGỌC BAKERY'}},
  {id:'m60-cloud-mustard', name:'Mây vàng nghệ', spec:{count:4,theme:'cloud',palette:'mustard',foil:'none'}, data:{title:'Trăng Vàng Cát Tường',sub:'Phúc lộc đầy nhà',brand:'GIA KHÁNH'}},
  {id:'m60-lotus-ocean', name:'Sen biển đêm', spec:{count:6,theme:'lotus',palette:'ocean',foil:'silver'}, data:{title:'Sen Nở Đêm Rằm',sub:'Thanh tao đón trăng',brand:'THU HÀ'}},
  {id:'m60-carp-sage', name:'Cá chép sage', spec:{count:4,theme:'carp',palette:'sage',foil:'gold'}, data:{title:'Cá Chép Vượt Vũ Môn',sub:'Chúc mùa trăng hanh thông',brand:'AN KHANG'}},
  {id:'m60-drum-rose', name:'Trống hồng', spec:{count:6,theme:'drum',palette:'rose',foil:'gold'}, data:{title:'Trống Lân Rộn Ràng',sub:'Vui đêm phá cỗ',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'m60-bold-mustard', name:'Chữ lớn vàng nghệ', spec:{count:4,theme:'bold',palette:'mustard',foil:'none'}, data:{title:'TRUNG THU',sub:'Đậm vị – Đủ đầy',brand:'QUỐC BẢO'}},
  {id:'m60-palace-ocean', name:'Cung trăng biển', spec:{count:4,theme:'palace',palette:'ocean',foil:'gold'}, data:{title:'Cung Quảng Hằng Nga',sub:'Tinh hoa bánh cổ truyền',brand:'BẢO NGỌC'}},
  {id:'m60-bunny-sage', name:'Thỏ con sage', spec:{count:4,theme:'bunny',palette:'sage',foil:'silver'}, data:{title:'Thỏ Con Ngắm Trăng',sub:'Món quà mùa trăng',brand:'AN NHIÊN'}},
  {id:'m60-window-rose', name:'Cửa sổ hồng', spec:{count:6,theme:'window',palette:'rose',foil:'gold'}, data:{title:'Ô Cửa Ánh Trăng',sub:'Sum vầy bên nhau',brand:'GIA KHÁNH'}},
  {id:'m60-wave-ocean', name:'Sóng biển đêm', spec:{count:4,theme:'wave',palette:'ocean',foil:'silver'}, data:{title:'Trăng Trên Sóng Nước',sub:'An vui trọn mùa',brand:'THU HÀ'}},
  {id:'m60-enso-sage', name:'Thư pháp sage', spec:{count:4,theme:'enso',palette:'sage',foil:'none'}, data:{title:'Nguyệt Viên',sub:'Trăng tròn – Người đủ',brand:'AN KHANG'}},
  {id:'m60-tile-mustard', name:'Gạch bông xanh sage', spec:{count:6,theme:'tile',palette:'sage',foil:'gold'}, data:{title:'Trung Thu Xưa',sub:'Vị bánh nhà làm',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m60-retro-rose', name:'Retro hồng đào', spec:{count:4,theme:'retro',palette:'rose',foil:'none'}, data:{title:'Trăng Rằm 1990',sub:'Ký ức tuổi thơ',brand:'QUỐC BẢO'}},
  {id:'m60-cute-mustard', name:'Dễ thương vàng nghệ', spec:{count:4,theme:'cute',palette:'mustard',foil:'none'}, data:{title:'Bánh Trăng Xinh',sub:'Ngọt ngào cho bé',brand:'BẢO NGỌC'}},
  {id:'m76-bold-ruby-1', name:'Chữ lớn tối giản · Đỏ son', spec:{count:4,theme:'bold',palette:'ruby',foil:'gold'}, data:{title:'Mùa Trăng Sum Vầy',sub:'Bánh nướng · Bánh dẻo truyền thống',brand:'NHÀ BÁNH AN NHIÊN'}},
  {id:'m76-bunny-ocean-2', name:'Thỏ ngắm trăng · Biển đêm', spec:{count:4,theme:'bunny',palette:'ocean',foil:'silver'}, data:{title:'Thỏ Con Ngắm Trăng',sub:'Món quà mùa trăng',brand:'AN NHIÊN'}},
  {id:'m76-carp-mustard-3', name:'Cá chép ngắm trăng · Vàng nghệ', spec:{count:4,theme:'carp',palette:'mustard',foil:'gold'}, data:{title:'Lý Ngư Vọng Nguyệt',sub:'Chúc một năm hanh thông, may mắn',brand:'QUỐC BẢO'}},
  {id:'m76-cloud-tileblue-4', name:'Mây cát tường · Gạch bông xanh', spec:{count:6,theme:'cloud',palette:'tileblue',foil:'none'}, data:{title:'Trăng Thu Bình An',sub:'Bánh ngon nhà làm, quà biếu chân thành',brand:'NHÀ AN'}},
  {id:'m76-cute-tileblue-5', name:'Dễ thương · Gạch bông xanh', spec:{count:6,theme:'cute',palette:'tileblue',foil:'none'}, data:{title:'Thỏ Con Đón Trăng',sub:'Quà trăng xinh xắn cho cả nhà',brand:'NHÀ AN'}},
  {id:'m76-diagonal-amber-6', name:'Khối màu chéo · Cam đất', spec:{count:6,theme:'diagonal',palette:'amber',foil:'gold'}, data:{title:'Trung Thu Rực Rỡ',sub:'Vị bánh mới · Hộp quà hiện đại',brand:'GIA KHÁNH'}},
  {id:'m76-drum-retro70-7', name:'Trống đồng · Xanh đêm', spec:{count:6,theme:'drum',palette:'navy',foil:'gold'}, data:{title:'Trung Thu Hồn Việt',sub:'Gìn giữ nếp xưa, sum vầy hôm nay',brand:'BẢO AN FOODS'}},
  {id:'m76-enso-ruby-8', name:'Thư pháp · Đỏ son', spec:{count:4,theme:'enso',palette:'ruby',foil:'none'}, data:{title:'Nguyệt Viên',sub:'Trăng tròn – Người đủ',brand:'AN KHANG'}},
  {id:'m76-kraft-jade-9', name:'Nhãn kraft mộc · Xanh ngọc', spec:{count:4,theme:'kraft',palette:'jade',foil:'none'}, data:{title:'Bánh Trung Thu Nhà Làm',sub:'Mộc mạc · Ít ngọt · Không chất bảo quản',brand:'BẾP NHÀ THU HÀ'}},
  {id:'m76-lantern-navy-10', name:'Đèn lồng · Xanh đêm', spec:{count:6,theme:'lantern',palette:'navy',foil:'none'}, data:{title:'Rước Đèn Tháng Tám',sub:'Tuổi thơ rộn ràng dưới ánh trăng',brand:'GIA KHÁNH'}},
  {id:'m76-lotus-ruby-11', name:'Hoa sen · Đỏ son', spec:{count:6,theme:'lotus',palette:'ruby',foil:'gold'}, data:{title:'Sen Vàng Đón Trăng',sub:'Hương sen thanh, tình thân trọn vẹn',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m76-moon-terra-12', name:'Trăng rằm · Cam đất', spec:{count:4,theme:'moon',palette:'terra',foil:'gold'}, data:{title:'Trăng Thanh Gió Mát',sub:'Mùa trăng an yên',brand:'AN NHIÊN'}},
  {id:'m76-palace-retro70-13', name:'Hoa văn cung đình · Xanh ngọc', spec:{count:6,theme:'palace',palette:'jade',foil:'gold'}, data:{title:'Ngự Nguyệt Cung Đình',sub:'Tinh hoa bánh trung thu cung đình',brand:'HOÀNG GIA BẢO'}},
  {id:'m76-rabbit-inkpaper-14', name:'Thỏ ngọc · Biển đêm', spec:{count:4,theme:'rabbit',palette:'ocean',foil:'silver'}, data:{title:'Ánh Trăng Ngọc',sub:'Mùa trăng tròn, lòng an vui',brand:'BẢO NGỌC'}},
  {id:'m76-retro-sage-15', name:'Retro 70s · Xanh sage', spec:{count:4,theme:'retro',palette:'sage',foil:'none'}, data:{title:'Trăng Tròn',sub:'Vui hết nấc mùa trăng',brand:'QUỐC BẢO BAKERY'}},
  {id:'m76-tile-plum-16', name:'Gạch bông · Tím mận', spec:{count:4,theme:'tile',palette:'plum',foil:'none'}, data:{title:'Trung Thu Sài Gòn Xưa',sub:'Bánh nướng nhà làm theo công thức cũ',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'m92-drum-retro70-1', name:'Trống đồng · đỏ son', spec:{count:6,theme:'drum',palette:'ruby',foil:'gold'}, data:{title:'Trung Thu Hồn Việt',sub:'Gìn giữ nếp xưa, sum vầy hôm nay',brand:'BẢO AN FOODS'}},
  {id:'m92-lantern-jade-2', name:'Đèn lồng · xanh ngọc', spec:{count:6,theme:'lantern',palette:'jade',foil:'none'}, data:{title:'Rước Đèn Tháng Tám',sub:'Tuổi thơ rộn ràng dưới ánh trăng',brand:'GIA KHÁNH'}},
  {id:'m92-wave-ruby-3', name:'Sóng · đỏ son', spec:{count:4,theme:'wave',palette:'ruby',foil:'silver'}, data:{title:'Trăng Trên Sóng Nước',sub:'An vui trọn mùa',brand:'THU HÀ'}},
  {id:'m92-retro-cream-4', name:'Retro · kem ngà', spec:{count:4,theme:'retro',palette:'cream',foil:'none'}, data:{title:'Trăng Rằm 1990',sub:'Ký ức tuổi thơ',brand:'QUỐC BẢO'}},
  {id:'m92-kraft-navy-5', name:'Nhãn kraft mộc · xanh đêm', spec:{count:4,theme:'kraft',palette:'navy',foil:'none'}, data:{title:'Bánh Trung Thu Nhà Làm',sub:'Mộc mạc · Ít ngọt · Không chất bảo quản',brand:'BẾP NHÀ THU HÀ'}},
  {id:'m92-moon-noir-6', name:'Trăng rằm · đen tuyền', spec:{count:4,theme:'moon',palette:'noir',foil:'gold'}, data:{title:'Trăng Thanh Gió Mát',sub:'Mùa trăng an yên',brand:'AN NHIÊN'}},
  {id:'m92-diagonal-sage-7', name:'Khối màu chéo · xanh sage', spec:{count:6,theme:'diagonal',palette:'sage',foil:'gold'}, data:{title:'Trung Thu Rực Rỡ',sub:'Vị bánh mới · Hộp quà hiện đại',brand:'GIA KHÁNH'}},
  {id:'m92-lotus-jade-8', name:'Hoa sen · xanh ngọc', spec:{count:6,theme:'lotus',palette:'jade',foil:'gold'}, data:{title:'Sen Vàng Đón Trăng',sub:'Hương sen thanh, tình thân trọn vẹn',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m92-carp-amber-9', name:'Cá chép · cam đất', spec:{count:4,theme:'carp',palette:'amber',foil:'gold'}, data:{title:'Cá Chép Vượt Vũ Môn',sub:'Chúc mùa trăng hanh thông',brand:'AN KHANG'}},
  {id:'m92-carp-kraft-10', name:'Cá chép · xanh sage', spec:{count:4,theme:'carp',palette:'sage',foil:'none'}, data:{title:'Cá Chép Vượt Vũ Môn',sub:'Chúc mùa trăng hanh thông',brand:'AN KHANG'}},
  {id:'m92-enso-ocean-11', name:'Thư pháp · biển đêm', spec:{count:4,theme:'enso',palette:'ocean',foil:'none'}, data:{title:'Nguyệt Viên',sub:'Trăng tròn – Người đủ',brand:'AN KHANG'}},
  {id:'m92-drum-noir-12', name:'Trống đồng · đen tuyền', spec:{count:6,theme:'drum',palette:'noir',foil:'gold'}, data:{title:'Trung Thu Hồn Việt',sub:'Gìn giữ nếp xưa, sum vầy hôm nay',brand:'BẢO AN FOODS'}},
  {id:'m92-cute-rose-13', name:'Dễ thương · hồng đào', spec:{count:6,theme:'cute',palette:'rose',foil:'none'}, data:{title:'Thỏ Con Đón Trăng',sub:'Quà trăng xinh xắn cho cả nhà',brand:'NHÀ AN'}},
  {id:'m92-bold-jade-14', name:'Chữ lớn · xanh ngọc', spec:{count:4,theme:'bold',palette:'jade',foil:'none'}, data:{title:'TRUNG THU',sub:'Đậm vị – Đủ đầy',brand:'QUỐC BẢO'}},
  {id:'m92-retro-kraft-15', name:'Retro 70s · giấy kraft', spec:{count:4,theme:'retro',palette:'kraft',foil:'none'}, data:{title:'Trăng Tròn',sub:'Vui hết nấc mùa trăng',brand:'QUỐC BẢO BAKERY'}},
  {id:'m92-wave-kraft-16', name:'Sóng · xanh đêm', spec:{count:4,theme:'wave',palette:'navy',foil:'silver'}, data:{title:'Trăng Trên Sóng Nước',sub:'An vui trọn mùa',brand:'THU HÀ'}},
  {id:'m108-carp-candy-1', name:'Cá chép · hồng đào', spec:{count:4,theme:'carp',palette:'rose',foil:'none'}, data:{title:'Cá Chép Vượt Vũ Môn',sub:'Chúc mùa trăng hanh thông',brand:'AN KHANG'}},
  {id:'m108-enso-candy-2', name:'Thư pháp · xanh đêm', spec:{count:6,theme:'enso',palette:'navy',foil:'none'}, data:{title:'Trăng Thu',sub:'Kính chúc an khang, vạn sự như ý',brand:'BẢO AN FOODS'}},
  {id:'m108-drum-jade-3', name:'Trống đồng · xanh ngọc', spec:{count:4,theme:'drum',palette:'jade',foil:'gold'}, data:{title:'Hồn Việt Mùa Trăng',sub:'Nếp xưa còn mãi, sum vầy hôm nay',brand:'AN KHANG'}},
  {id:'m108-retro-noir-4', name:'Retro · đen tuyền', spec:{count:4,theme:'retro',palette:'noir',foil:'none'}, data:{title:'Trăng Tròn',sub:'Vui hết nấc mùa trăng',brand:'QUỐC BẢO BAKERY'}},
  {id:'m108-carp-noir-5', name:'Cá chép hoá rồng · đen tuyền', spec:{count:6,theme:'carp',palette:'noir',foil:'gold'}, data:{title:'Cá Chép Hoá Rồng',sub:'Chúc mùa trăng phát đạt, thịnh vượng',brand:'GIA KHÁNH'}},
  {id:'m108-wave-tileblue-6', name:'Sóng · hồng đào', spec:{count:4,theme:'wave',palette:'rose',foil:'none'}, data:{title:'Trăng Trên Sóng Nước',sub:'An vui trọn mùa',brand:'THU HÀ'}},
  {id:'m108-moon-tileblue-7', name:'Trăng tròn · cam đất', spec:{count:6,theme:'moon',palette:'amber',foil:'none'}, data:{title:'Trăng Tròn Sum Vầy',sub:'Mùa trăng đoàn viên, gia đình an vui',brand:'AN KHANG BAKERY'}},
  {id:'m108-bold-navy-8', name:'Chữ lớn · xanh đêm', spec:{count:4,theme:'bold',palette:'navy',foil:'gold'}, data:{title:'Mùa Trăng Sum Vầy',sub:'Bánh nướng · Bánh dẻo truyền thống',brand:'NHÀ BÁNH AN NHIÊN'}},
  {id:'m108-lotus-retro70-9', name:'Sen vàng · xanh đêm', spec:{count:6,theme:'lotus',palette:'navy',foil:'none'}, data:{title:'Sen Vàng Đón Trăng',sub:'Hương sen thanh, tình thân trọn vẹn',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m108-cute-terra-10', name:'Dễ thương · cam đất', spec:{count:4,theme:'cute',palette:'terra',foil:'gold'}, data:{title:'Thỏ Ngọc Ngắm Trăng',sub:'Hộp bánh xinh cho mùa đoàn viên',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'m108-drum-mustard-11', name:'Trống đồng · biển đêm', spec:{count:4,theme:'drum',palette:'ocean',foil:'gold'}, data:{title:'Hồn Việt Mùa Trăng',sub:'Nếp xưa còn mãi, sum vầy hôm nay',brand:'AN KHANG'}},
  {id:'m108-bunny-amber-12', name:'Thỏ ngắm trăng · cam đất', spec:{count:4,theme:'bunny',palette:'amber',foil:'silver'}, data:{title:'Thỏ Con Ngắm Trăng',sub:'Món quà mùa trăng',brand:'AN NHIÊN'}},
  {id:'m108-bold-terra-13', name:'Chữ lớn · cam đất', spec:{count:6,theme:'bold',palette:'terra',foil:'none'}, data:{title:'Đoàn Viên Ấm Áp',sub:'Gửi trao yêu thương mùa trăng',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m108-cute-ocean-14', name:'Dễ thương · biển đêm', spec:{count:6,theme:'cute',palette:'ocean',foil:'none'}, data:{title:'Thỏ Con Đón Trăng',sub:'Quà trăng xinh xắn cho cả nhà',brand:'NHÀ AN'}},
  {id:'m108-kraft-ruby-15', name:'Nhãn kraft mộc · đỏ son', spec:{count:4,theme:'kraft',palette:'ruby',foil:'none'}, data:{title:'Bánh Trung Thu Nhà Làm',sub:'Mộc mạc · Ít ngọt · Không chất bảo quản',brand:'BẾP NHÀ THU HÀ'}},
  {id:'m108-lantern-cream-16', name:'Đèn lồng · tím mận', spec:{count:6,theme:'lantern',palette:'plum',foil:'none'}, data:{title:'Đèn Hoa Rực Rỡ',sub:'Rước đèn đón trăng',brand:'QUỐC BẢO'}},
  {id:'m140-retro-ruby-1', name:'Retro · đỏ son', spec:{count:4,theme:'retro',palette:'ruby',foil:'gold'}, data:{title:'Trăng Rằm 1990',sub:'Ký ức tuổi thơ',brand:'QUỐC BẢO'}},
  {id:'m140-cute-navy-2', name:'Dễ thương · xanh đêm', spec:{count:6,theme:'cute',palette:'navy',foil:'gold'}, data:{title:'Thỏ Con Đón Trăng',sub:'Quà trăng xinh xắn cho cả nhà',brand:'NHÀ AN'}},
  {id:'m140-wave-sage-3', name:'Sóng trăng · xanh sage', spec:{count:6,theme:'wave',palette:'sage',foil:'gold'}, data:{title:'Trăng Soi Mặt Nước',sub:'Một hộp bánh, trọn mùa đoàn viên',brand:'NGỌC LAN'}},
  {id:'m140-window-sage-4', name:'Cửa sổ trăng · xanh sage', spec:{count:4,theme:'window',palette:'sage',foil:'gold'}, data:{title:'Nguyệt Viên Hội Ngộ',sub:'Trăng tròn bên khung cửa nhà mình',brand:'QUỐC BẢO'}},
  {id:'m140-cloud-terra-5', name:'Mây cát tường · cam đất', spec:{count:4,theme:'cloud',palette:'terra',foil:'gold'}, data:{title:'Trăng Vàng Phú Quý',sub:'Kính chúc an khang, vạn sự như ý',brand:'GIA KHÁNH BAKERY'}},
  {id:'m140-retro-terra-6', name:'Retro 70s · cam đất', spec:{count:4,theme:'retro',palette:'terra',foil:'gold'}, data:{title:'Trăng Tròn',sub:'Vui hết nấc mùa trăng',brand:'QUỐC BẢO BAKERY'}},
  {id:'m140-kraft-retro70-7', name:'Nhãn kraft mộc · retro 70s', spec:{count:4,theme:'kraft',palette:'retro70',foil:'none'}, data:{title:'Bánh Trung Thu Nhà Làm',sub:'Mộc mạc · Ít ngọt · Không chất bảo quản',brand:'BẾP NHÀ THU HÀ'}},
  {id:'m140-kraft-noir-8', name:'Nhãn kraft mộc · đen tuyền', spec:{count:4,theme:'kraft',palette:'noir',foil:'gold'}, data:{title:'Bánh Trung Thu Nhà Làm',sub:'Mộc mạc · Ít ngọt · Không chất bảo quản',brand:'BẾP NHÀ THU HÀ'}},
  {id:'m140-retro-tileblue-9', name:'Retro 70s · gạch bông xanh', spec:{count:4,theme:'retro',palette:'tileblue',foil:'none'}, data:{title:'Trăng Tròn',sub:'Vui hết nấc mùa trăng',brand:'QUỐC BẢO BAKERY'}},
  {id:'m140-rabbit-ruby-10', name:'Thỏ ngọc kem · đỏ son', spec:{count:4,theme:'rabbit',palette:'ruby',foil:'gold'}, data:{title:'Thỏ Ngọc Đón Trăng',sub:'Ngọt lành như mùa đoàn viên',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'m140-bunny-tileblue-11', name:'Thỏ con sage · gạch bông xanh', spec:{count:4,theme:'bunny',palette:'tileblue',foil:'none'}, data:{title:'Thỏ Con Ngắm Trăng',sub:'Món quà mùa trăng',brand:'AN NHIÊN'}},
  {id:'m140-bunny-jade-12', name:'Thỏ ngắm trăng · xanh ngọc', spec:{count:4,theme:'bunny',palette:'jade',foil:'gold'}, data:{title:'Thỏ Ngọc Ngắm Trăng',sub:'Quà trăng ngọt ngào cho cả nhà',brand:'THU HÀ BAKERY'}},
  {id:'m140-cloud-rose-13', name:'Mây navy ánh kim · hồng đào', spec:{count:4,theme:'cloud',palette:'rose',foil:'none'}, data:{title:'Cát Tường Như Ý',sub:'Kính chúc quý đối tác vạn sự hanh thông',brand:'AN KHANG GROUP'}},
  {id:'m140-bold-candy-14', name:'Chữ lớn vàng nghệ · kẹo ngọt', spec:{count:4,theme:'bold',palette:'candy',foil:'none'}, data:{title:'TRUNG THU',sub:'Đậm vị – Đủ đầy',brand:'QUỐC BẢO'}},
  {id:'m140-lotus-sage-15', name:'Sen biển đêm · xanh sage', spec:{count:6,theme:'lotus',palette:'sage',foil:'gold'}, data:{title:'Sen Nở Đêm Rằm',sub:'Thanh tao đón trăng',brand:'THU HÀ'}},
  {id:'m140-bold-rose-16', name:'Chữ lớn nền kem · hồng đào', spec:{count:6,theme:'bold',palette:'rose',foil:'none'}, data:{title:'Đoàn Viên Ấm Áp',sub:'Gửi trao yêu thương mùa trăng',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m156-wave-plum-1', name:'Sóng trăng · tím mận', spec:{count:6,theme:'wave',palette:'plum',foil:'gold'}, data:{title:'Trăng Soi Mặt Nước',sub:'Một hộp bánh, trọn mùa đoàn viên',brand:'NGỌC LAN'}},
  {id:'m156-bold-retro70-2', name:'Chữ lớn nền đen · retro 70s', spec:{count:4,theme:'bold',palette:'retro70',foil:'none'}, data:{title:'Mùa Trăng Sum Vầy',sub:'Bánh nướng · Bánh dẻo truyền thống',brand:'NHÀ BÁNH AN NHIÊN'}},
  {id:'m156-cloud-noir-3', name:'Mây cát tường · đen tuyền', spec:{count:4,theme:'cloud',palette:'noir',foil:'gold'}, data:{title:'Trăng Vàng Phú Quý',sub:'Kính chúc an khang, vạn sự như ý',brand:'GIA KHÁNH BAKERY'}},
  {id:'m156-diagonal-tileblue-4', name:'Khối màu chéo · gạch bông xanh', spec:{count:6,theme:'diagonal',palette:'tileblue',foil:'none'}, data:{title:'Trung Thu Rực Rỡ',sub:'Vị bánh mới · Hộp quà hiện đại',brand:'GIA KHÁNH'}},
  {id:'m156-drum-terra-5', name:'Trống đồng · cam đất', spec:{count:6,theme:'drum',palette:'terra',foil:'gold'}, data:{title:'Trung Thu Hồn Việt',sub:'Gìn giữ nếp xưa, sum vầy hôm nay',brand:'BẢO AN FOODS'}},
  {id:'m156-rabbit-mustard-6', name:'Thỏ ngọc · vàng nghệ', spec:{count:4,theme:'rabbit',palette:'mustard',foil:'none'}, data:{title:'Ánh Trăng Ngọc',sub:'Mùa trăng tròn, lòng an vui',brand:'BẢO NGỌC'}},
  {id:'m156-rabbit-tileblue-7', name:'Thỏ hồng đào · gạch bông xanh', spec:{count:4,theme:'rabbit',palette:'tileblue',foil:'none'}, data:{title:'Thỏ Ngọc Hái Trăng',sub:'Ngọt ngào mùa trăng',brand:'BẢO NGỌC BAKERY'}},
  {id:'m156-bunny-mustard-8', name:'Thỏ ngắm trăng · tím mận', spec:{count:4,theme:'bunny',palette:'plum',foil:'none'}, data:{title:'Thỏ Con Ngắm Trăng',sub:'Món quà mùa trăng',brand:'AN NHIÊN'}},
  {id:'m156-tile-jade-9', name:'Gạch bông xanh sage · xanh ngọc', spec:{count:6,theme:'tile',palette:'jade',foil:'gold'}, data:{title:'Trung Thu Xưa',sub:'Vị bánh nhà làm',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m156-rabbit-amber-10', name:'Thỏ ngọc kem · cam đất', spec:{count:4,theme:'rabbit',palette:'amber',foil:'gold'}, data:{title:'Thỏ Ngọc Đón Trăng',sub:'Ngọt lành như mùa đoàn viên',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'m156-cloud-sage-11', name:'Mây tím · xanh sage', spec:{count:6,theme:'cloud',palette:'sage',foil:'gold'}, data:{title:'Hoa Đăng Rằm Tháng Tám',sub:'Kính tặng quý đối tác mùa trăng an lành',brand:'BẢO AN GROUP'}},
  {id:'m156-rabbit-kraft-12', name:'Thỏ hồng đào · giấy kraft', spec:{count:4,theme:'rabbit',palette:'kraft',foil:'none'}, data:{title:'Thỏ Ngọc Hái Trăng',sub:'Ngọt ngào mùa trăng',brand:'BẢO NGỌC BAKERY'}},
  {id:'m156-bold-sage-13', name:'Chữ lớn · xanh sage', spec:{count:4,theme:'bold',palette:'sage',foil:'gold'}, data:{title:'Mùa Trăng Sum Vầy',sub:'Bánh nướng · Bánh dẻo truyền thống',brand:'NHÀ BÁNH AN NHIÊN'}},
  {id:'m156-carp-plum-14', name:'Cá chép · tím mận', spec:{count:4,theme:'carp',palette:'plum',foil:'gold'}, data:{title:'Cá Chép Vượt Vũ Môn',sub:'Chúc mùa trăng hanh thông',brand:'AN KHANG'}},
  {id:'m156-cute-plum-15', name:'Dễ thương · tím mận', spec:{count:4,theme:'cute',palette:'plum',foil:'gold'}, data:{title:'Trăng Ơi Trăng',sub:'Bánh ngọt cho bé yêu mùa trăng',brand:'TIỆM BÁNH BẢO NGỌC'}},
  {id:'m156-kraft-tileblue-16', name:'Nhãn kraft mộc · gạch bông xanh', spec:{count:4,theme:'kraft',palette:'tileblue',foil:'none'}, data:{title:'Bánh Trung Thu Nhà Làm',sub:'Mộc mạc · Ít ngọt · Không chất bảo quản',brand:'BẾP NHÀ THU HÀ'}},
  {id:'m172-retro-candy-1', name:'Retro · kẹo ngọt', spec:{count:4,theme:'retro',palette:'candy',foil:'none'}, data:{title:'Trăng Rằm 1990',sub:'Ký ức tuổi thơ',brand:'QUỐC BẢO'}},
  {id:'m172-drum-sage-2', name:'Trống đồng · xanh sage', spec:{count:4,theme:'drum',palette:'sage',foil:'gold'}, data:{title:'Hồn Việt Mùa Trăng',sub:'Nếp xưa còn mãi, sum vầy hôm nay',brand:'AN KHANG'}},
  {id:'m172-kraft-plum-3', name:'Nhãn kraft mộc · tím mận', spec:{count:4,theme:'kraft',palette:'plum',foil:'gold'}, data:{title:'Bánh Trung Thu Nhà Làm',sub:'Mộc mạc · Ít ngọt · Không chất bảo quản',brand:'BẾP NHÀ THU HÀ'}},
  {id:'m172-bold-tileblue-4', name:'Chữ lớn nền kem · gạch bông xanh', spec:{count:6,theme:'bold',palette:'tileblue',foil:'none'}, data:{title:'Đoàn Viên Ấm Áp',sub:'Gửi trao yêu thương mùa trăng',brand:'TIỆM BÁNH AN NHIÊN'}},
  {id:'m172-tile-kraft-5', name:'Gạch bông · giấy kraft', spec:{count:4,theme:'tile',palette:'kraft',foil:'none'}, data:{title:'Trung Thu Sài Gòn Xưa',sub:'Bánh nướng nhà làm theo công thức cũ',brand:'TIỆM BÁNH THU HÀ'}},
  {id:'m172-window-plum-6', name:'Cửa sổ hồng · tím mận', spec:{count:6,theme:'window',palette:'plum',foil:'gold'}, data:{title:'Ô Cửa Ánh Trăng',sub:'Sum vầy bên nhau',brand:'GIA KHÁNH'}},
  {id:'m172-palace-tileblue-7', name:'Cung trăng biển · gạch bông xanh', spec:{count:4,theme:'palace',palette:'tileblue',foil:'none'}, data:{title:'Cung Quảng Hằng Nga',sub:'Tinh hoa bánh cổ truyền',brand:'BẢO NGỌC'}},
  {id:'m172-lotus-terra-8', name:'Sen tím · cam đất', spec:{count:6,theme:'lotus',palette:'terra',foil:'gold'}, data:{title:'Sen Tím Vọng Trăng',sub:'Mùa trăng thanh nhã, tình thân vẹn tròn',brand:'THU HÀ'}},
  {id:'m172-bold-ocean-9', name:'Chữ lớn · biển đêm', spec:{count:4,theme:'bold',palette:'ocean',foil:'gold'}, data:{title:'Mùa Trăng Sum Vầy',sub:'Bánh nướng · Bánh dẻo truyền thống',brand:'NHÀ BÁNH AN NHIÊN'}},
  {id:'m172-bold-plum-10', name:'Chữ lớn vàng nghệ · tím mận', spec:{count:4,theme:'bold',palette:'plum',foil:'gold'}, data:{title:'TRUNG THU',sub:'Đậm vị – Đủ đầy',brand:'QUỐC BẢO'}},
  {id:'m172-carp-terra-11', name:'Cá chép xanh ngọc · cam đất', spec:{count:6,theme:'carp',palette:'terra',foil:'gold'}, data:{title:'Vượt Vũ Môn',sub:'Chúc quý khách một năm bứt phá',brand:'QUỐC BẢO'}},
  {id:'m172-bold-kraft-12', name:'Chữ lớn nền đen · giấy kraft', spec:{count:4,theme:'bold',palette:'kraft',foil:'none'}, data:{title:'Mùa Trăng Sum Vầy',sub:'Bánh nướng · Bánh dẻo truyền thống',brand:'NHÀ BÁNH AN NHIÊN'}},
  {id:'m172-cloud-retro70-13', name:'Mây tím · retro 70s', spec:{count:6,theme:'cloud',palette:'retro70',foil:'none'}, data:{title:'Hoa Đăng Rằm Tháng Tám',sub:'Kính tặng quý đối tác mùa trăng an lành',brand:'BẢO AN GROUP'}},
  {id:'m172-enso-terra-14', name:'Thư pháp · cam đất', spec:{count:4,theme:'enso',palette:'terra',foil:'gold'}, data:{title:'Nguyệt Viên',sub:'Trăng tròn – Người đủ',brand:'AN KHANG'}},
  {id:'m172-lantern-sage-15', name:'Đèn lồng cam · xanh sage', spec:{count:6,theme:'lantern',palette:'sage',foil:'gold'}, data:{title:'Rước Đèn Tháng Tám',sub:'Tuổi thơ rộn ràng dưới ánh trăng',brand:'GIA KHÁNH'}},
  {id:'m172-cloud-candy-16', name:'Mây cát tường · kẹo ngọt', spec:{count:4,theme:'cloud',palette:'candy',foil:'none'}, data:{title:'Trăng Vàng Phú Quý',sub:'Kính chúc an khang, vạn sự như ý',brand:'GIA KHÁNH BAKERY'}},
  { 'id':'m193-st-tile-do-tileblue','name':'Gạch bông · Gạch bông xanh','spec':{'count':6,'theme':'tile','palette':'tileblue','foil':'gold'},'data':{'title':'Hương Vị Ngày Xưa','sub':'Gửi tặng mùa trăng ấm áp','brand':'GIA KHÁNH BAKERY'} },
  { 'id':'m193-bunny-jade-12-amber','name':'Thỏ ngắm trăng · Cam đất','spec':{'count':4,'theme':'bunny','palette':'amber','foil':'gold'},'data':{'title':'Thỏ Ngọc Ngắm Trăng','sub':'Quà trăng ngọt ngào cho cả nhà','brand':'THU HÀ BAKERY'} },
  { 'id':'m193-den-cam-ocean','name':'Đèn lồng cam · Biển đêm','spec':{'count':6,'theme':'lantern','palette':'ocean','foil':'none'},'data':{'title':'Rước Đèn Tháng Tám','sub':'Tuổi thơ rộn ràng dưới ánh trăng','brand':'GIA KHÁNH'} },
  { 'id':'m193-trang-jade-ruby','name':'Trăng ngọc bích · Đỏ son','spec':{'count':4,'theme':'moon','palette':'ruby','foil':'gold'},'data':{'title':'Nguyệt Quang Ngọc Bích','sub':'Ánh trăng thanh, lòng người an','brand':'BẢO NGỌC'} },
  { 'id':'m193-hoi-den-jade','name':'Hội đèn · Xanh ngọc','spec':{'count':6,'theme':'lantern','palette':'jade','foil':'gold'},'data':{'title':'Hội Trăng Rằm','sub':'Thắp đèn đón mùa sum họp','brand':'THU HÀ'} },
  { 'id':'m193-retro-tileblue-9-navy','name':'Retro 70s · Xanh đêm','spec':{'count':4,'theme':'retro','palette':'navy','foil':'none'},'data':{'title':'Trăng Tròn','sub':'Vui hết nấc mùa trăng','brand':'QUỐC BẢO BAKERY'} },
  { 'id':'m193-trang-ruby-plum','name':'Trăng đỏ son · Tím mận','spec':{'count':6,'theme':'moon','palette':'plum','foil':'gold'},'data':{'title':'Trăng Tròn Sum Vầy','sub':'Mùa trăng đoàn viên, gia đình an vui','brand':'AN KHANG BAKERY'} },
  { 'id':'m193-diagonal-sage-7-noir','name':'Khối màu chéo · Đen tuyền','spec':{'count':6,'theme':'diagonal','palette':'noir','foil':'gold'},'data':{'title':'Trung Thu Rực Rỡ','sub':'Vị bánh mới · Hộp quà hiện đại','brand':'GIA KHÁNH'} },
  { 'id':'m193-cloud-retro70-13-jade','name':'Mây tím · Xanh ngọc','spec':{'count':6,'theme':'cloud','palette':'jade','foil':'none'},'data':{'title':'Hoa Đăng Rằm Tháng Tám','sub':'Kính tặng quý đối tác mùa trăng an lành','brand':'BẢO AN GROUP'} },
  { 'id':'m193-cute-navy-2-cream','name':'Dễ thương · Kem ngà','spec':{'count':6,'theme':'cute','palette':'cream','foil':'gold'},'data':{'title':'Thỏ Con Đón Trăng','sub':'Quà trăng xinh xắn cho cả nhà','brand':'NHÀ AN'} },
  { 'id':'m193-enso-ruby-8-terra','name':'Thư pháp · Cam đất','spec':{'count':4,'theme':'enso','palette':'terra','foil':'none'},'data':{'title':'Nguyệt Viên','sub':'Trăng tròn – Người đủ','brand':'AN KHANG'} },
  { 'id':'m193-cloud-sage-11-noir','name':'Mây tím · Đen tuyền','spec':{'count':6,'theme':'cloud','palette':'noir','foil':'gold'},'data':{'title':'Hoa Đăng Rằm Tháng Tám','sub':'Kính tặng quý đối tác mùa trăng an lành','brand':'BẢO AN GROUP'} },
  { 'id':'m193-chep-ruby-amber','name':'Cá chép đỏ · Cam đất','spec':{'count':6,'theme':'carp','palette':'amber','foil':'gold'},'data':{'title':'Cá Chép Hoá Rồng','sub':'Chúc mùa trăng phát đạt, thịnh vượng','brand':'GIA KHÁNH'} },
  { 'id':'m193-bold-ruby-1-terra','name':'Chữ lớn tối giản · Cam đất','spec':{'count':4,'theme':'bold','palette':'terra','foil':'gold'},'data':{'title':'Mùa Trăng Sum Vầy','sub':'Bánh nướng · Bánh dẻo truyền thống','brand':'NHÀ BÁNH AN NHIÊN'} },
  { 'id':'m193-ca-chep-rose','name':'Cá chép ngắm trăng · Hồng đào','spec':{'count':4,'theme':'carp','palette':'rose','foil':'gold'},'data':{'title':'Lý Ngư Vọng Nguyệt','sub':'Chúc mùa trăng thăng tiến, hanh thông','brand':'THU HÀ'} },
  { 'id':'m193-carp-candy-1-kraft','name':'Cá chép · Giấy kraft','spec':{'count':4,'theme':'carp','palette':'kraft','foil':'none'},'data':{'title':'Cá Chép Vượt Vũ Môn','sub':'Chúc mùa trăng hanh thông','brand':'AN KHANG'} },
  { 'id':'m193-rabbit-tileblue-7-navy','name':'Thỏ hồng đào · Xanh đêm','spec':{'count':4,'theme':'rabbit','palette':'navy','foil':'none'},'data':{'title':'Thỏ Ngọc Hái Trăng','sub':'Ngọt ngào mùa trăng','brand':'BẢO NGỌC BAKERY'} },
  { 'id':'m193-palace-tileblue-7-jade','name':'Cung trăng biển · Xanh ngọc','spec':{'count':4,'theme':'palace','palette':'jade','foil':'none'},'data':{'title':'Cung Quảng Hằng Nga','sub':'Tinh hoa bánh cổ truyền','brand':'BẢO NGỌC'} },
  { 'id':'m193-drum-noir-12-mustard','name':'Trống đồng · Vàng nghệ','spec':{'count':6,'theme':'drum','palette':'mustard','foil':'gold'},'data':{'title':'Trung Thu Hồn Việt','sub':'Gìn giữ nếp xưa, sum vầy hôm nay','brand':'BẢO AN FOODS'} },
  { 'id':'m193-retro-kraft-15-mustard','name':'Retro 70s · Vàng nghệ','spec':{'count':4,'theme':'retro','palette':'mustard','foil':'none'},'data':{'title':'Trăng Tròn','sub':'Vui hết nấc mùa trăng','brand':'QUỐC BẢO BAKERY'} },
  { 'id':'m193-tho-ngam-trang-mustard','name':'Thỏ ngắm trăng · Vàng nghệ','spec':{'count':4,'theme':'bunny','palette':'mustard','foil':'silver'},'data':{'title':'Thỏ Ngọc Ngắm Trăng','sub':'Quà trăng ngọt ngào cho cả nhà','brand':'THU HÀ BAKERY'} },
  { 'id':'m193-tho-ngoc-cream','name':'Thỏ ngọc · Kem ngà','spec':{'count':4,'theme':'rabbit','palette':'cream','foil':'silver'},'data':{'title':'Ánh Trăng Ngọc','sub':'Mùa trăng tròn, lòng an vui','brand':'BẢO NGỌC'} },
  { 'id':'m193-tho-ngoc-kraft','name':'Thỏ ngọc · Giấy kraft','spec':{'count':4,'theme':'rabbit','palette':'kraft','foil':'silver'},'data':{'title':'Ánh Trăng Ngọc','sub':'Mùa trăng tròn, lòng an vui','brand':'BẢO NGỌC'} },
  { 'id':'m193-palace-retro70-13-ocean','name':'Hoa văn cung đình · Biển đêm','spec':{'count':6,'theme':'palace','palette':'ocean','foil':'gold'},'data':{'title':'Ngự Nguyệt Cung Đình','sub':'Tinh hoa bánh trung thu cung đình','brand':'HOÀNG GIA BẢO'} },
];

export const mcPalette = (spec: MCSpec) => MC_PALETTES.find((item) => item.id === spec.palette) ?? MC_PALETTES[0];
export const mcSize = (spec: MCSpec) => ({ w: spec.count === 6 ? 290 : 205, d: 205, h: 65, lid: 28, cols: spec.count === 6 ? 3 : 2 });
const BLEED = 3;
const TURN = 14;
const DISPLAY = "'Playfair Display'";
const BRUSH = "'Mansalva'", BUNGEE = "'Bungee'", BALOO = "'Baloo 2'";
const BODY = "'Be Vietnam Pro'";

let measureContext: CanvasRenderingContext2D | null = null;
function fit(text: string, max: number, size: number, weight: number, font: string) {
  if (!measureContext && typeof document !== 'undefined') measureContext = document.createElement('canvas').getContext('2d');
  const ctx = measureContext;
  if (ctx) ctx.font = `${weight} ${size}px ${font}`;
  const width = ctx?.measureText(text).width ?? Array.from(text).length * size * .62;
  return Math.min(size, size * max / Math.max(1, width));
}

function Ornament({theme, color}: {theme: MCSpec['theme']; color: string}) {
  if (theme === 'lantern') return (
    <g stroke={color} fill="none" strokeWidth="1.45">
      {[-28,0,28].map((x, index) => <g key={x} transform={`translate(${x} ${index === 1 ? 0 : 8})`}>
        <path d="M0 -25V-14 M-6 -14H6 M-6 14H6 M0 14V23 M-3 20V25 M3 20V25" />
        <ellipse rx="12" ry="14" /><ellipse rx="6" ry="14" />
      </g>)}
    </g>
  );
  if (theme === 'cloud') return (
    <g fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round">
      <circle r="20" strokeWidth=".6" />
      {[[-26, 6, 1], [22, -4, -1]].map(([x, y, d], i) => <g key={i} transform={`translate(${x} ${y}) scale(${d} 1)`}>
        <path d="M-14 6Q-18 -2 -10 -4Q-8 -12 0 -10Q6 -16 12 -9Q20 -8 18 0Q22 6 14 8H-12Q-16 8 -14 6Z" fill={color} fillOpacity=".12" />
        <path d="M-6 2Q-2 -2 2 2Q6 6 10 2" /><path d="M-2 -4Q2 -8 6 -4" />
      </g>)}
      <path d="M-40 18H-16 M16 18H40" strokeWidth=".7" />
    </g>
  );
  if (theme === 'lotus') return (
    <g stroke={color} strokeWidth="1.3" fill="none" strokeLinejoin="round">
      <circle cy="-6" r="22" strokeWidth=".55" />
      <path d="M0 14Q-6 0 0 -16Q6 0 0 14Z" fill={color} fillOpacity=".2" />
      <path d="M0 14Q-15 6 -15 -10Q-6 -4 0 14Z" /><path d="M0 14Q15 6 15 -10Q6 -4 0 14Z" />
      <path d="M0 14Q-24 12 -27 -2Q-14 0 0 14Z" /><path d="M0 14Q24 12 27 -2Q14 0 0 14Z" />
      <path d="M-34 20Q-17 14 0 20Q17 14 34 20" strokeWidth="1" /><path d="M-26 24Q-13 20 0 24Q13 20 26 24" strokeWidth=".6" />
    </g>
  );
  if (theme === 'carp') return (
    <g stroke={color} strokeWidth="1.2" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="18" cy="-12" r="13" fill={color} fillOpacity=".18" />
      <path d="M-30 12Q-18 -6 2 2Q12 6 18 2Q14 10 2 10Q-12 12 -30 12Z" fill={color} fillOpacity=".15" />
      <path d="M-30 12L-38 4M-30 12L-38 20" /><path d="M-14 4Q-10 -2 -4 4" /><path d="M-6 10L-2 16" />
      <circle cx="11" cy="4" r="1" fill={color} />
      <path d="M-42 24Q-32 18 -22 24T-2 24T18 24T38 24" strokeWidth=".9" />
    </g>
  );
  if (theme === 'drum') return (
    <g stroke={color} fill="none">
      <circle r="26" strokeWidth="1.4" /><circle r="21" strokeWidth=".6" /><circle r="14" strokeWidth=".6" /><circle r="7" strokeWidth=".6" />
      <path d={Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `M0 0L${(Math.cos(a) * 6.5).toFixed(2)} ${(Math.sin(a) * 6.5).toFixed(2)}`; }).join('')} strokeWidth="1" />
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <path key={i} d={`M${(Math.cos(a) * 15.5).toFixed(2)} ${(Math.sin(a) * 15.5).toFixed(2)}L${(Math.cos(a) * 19.5).toFixed(2)} ${(Math.sin(a) * 19.5).toFixed(2)}`} strokeWidth=".9" />; })}
      {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.3; return <path key={i} d={`M${(Math.cos(a) * 23.5).toFixed(2)} ${(Math.sin(a) * 23.5).toFixed(2)}l3 -1.5l-1 3z`} fill={color} stroke="none" />; })}
    </g>
  );
  if (theme === 'rabbit') return (
    <g fill={color}>
      <circle cx="3" cy="-3" r="25" fill="none" stroke={color} strokeWidth="1.5" />
      <ellipse cx="1" cy="13" rx="13" ry="8" /><circle cx="10" cy="5" r="8" />
      <ellipse cx="7" cy="-8" rx="3" ry="10" transform="rotate(-23 7 -8)" />
      <ellipse cx="14" cy="-8" rx="3" ry="10" transform="rotate(12 14 -8)" />
      <circle cx="-13" cy="11" r="4" />
      <path d="M-33 21H-22 M26 -14H36 M32 -19V-9" fill="none" stroke={color} />
    </g>
  );
  return <g fill={color}>
    <circle r="23" fill="none" stroke={color} strokeWidth=".55" /><circle r="19" fill="none" stroke={color} strokeWidth="1.45" />
    <path d="M-42 12Q-35 5-26 12T-7 12 M8 17Q15 9 23 17T42 17 M-38-14H-26 M-32-20V-8 M28-14H38 M33-19V-9" fill="none" stroke={color} strokeWidth="1.4" />
  </g>;
}

// mây tường vân (khung 190×56, gốc ở giữa)
const CLOUD_D = 'M-90 20 C-90 -10 -55 -18 -42 0 C-40 -38 10 -44 18 -8 C30 -30 72 -22 70 8 C92 8 98 28 84 36 L-84 36 C-96 34 -98 24 -90 20 Z';
const CLOUD_CURL = 'M-42 0 C-30 12 -12 8 -14 -6 C-16 -16 -30 -14 -28 -4 M18 -8 C26 6 46 4 44 -10';
function Cloud({x,y,s,stroke,fill='none',flip=false}: {x:number; y:number; s:number; stroke:string; fill?:string; flip?:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={stroke} strokeWidth={1.3/s} strokeLinecap="round" strokeLinejoin="round">
    <path d={CLOUD_D} fill={fill} /><path d={CLOUD_CURL} fill="none" />
  </g>;
}
// trăng khuyết: đĩa trăng + đĩa "khoét" lệch
const Crescent = ({x,y,r,color,knock}: {x:number; y:number; r:number; color:string; knock:string}) =>
  <g><circle cx={x} cy={y} r={r} fill={color} /><circle cx={x+r*.42} cy={y-r*.28} r={r*.86} fill={knock} /></g>;
// chia tiêu đề thành 2 dòng cân nhau
function twoLines(text: string): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return [text];
  let best = 1, diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (d < diff) { diff = d; best = i; }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}
// hoa văn chữ "hồi" (meander) chạy dọc 1 cạnh dài len, cao 8
function meander(len: number) {
  const n = Math.max(1, Math.floor(len / 8)), off = (len - n * 8) / 2;
  let d = `M0 0H${len} M0 8H${len}`;
  for (let i = 0; i < n; i++) { const x = off + i * 8; d += ` M${x+1} 7V1H${x+7}V6H${x+3}V3H${x+5}`; }
  return d;
}
type Layers = {bg?: ReactNode; acc: ReactNode; ink: ReactNode; logo?: [number, number, number]};

function LidArt({spec,data,logo,w,h,mode}: {spec:MCSpec; data:MCData; logo?:string; w:number; h:number; mode:'preview'|'print'|'foil'}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const palette = mcPalette(spec);
  const foil = MC_FOILS.find((item) => item.id === spec.foil);
  const metal = spec.foil !== 'none';
  const accent = mode === 'foil' ? '#000000' : foil?.color || palette.accent;
  const knock = mode === 'foil' ? '#ffffff' : palette.paper;   // màu "khoét" trong lớp ép kim
  const ink = palette.ink;
  const cx = w/2;
  const title = (y:number, size:number, max=w*.78, x=cx, anchor:'middle'|'start'='middle', fill=accent, fam=DISPLAY, wt=800) =>
    <text x={x} y={y} textAnchor={anchor} fontFamily={fam} fontWeight={wt} fill={fill} fontSize={fit(data.title,max,size,wt,fam)}>{data.title}</text>;
  const body = (txt:string, y:number, size:number, max=w*.78, x=cx, anchor:'middle'|'start'|'end'='middle', fill: string = ink) =>
    <text x={x} y={y} textAnchor={anchor} fontFamily={BODY} fontWeight="600" fill={fill} fontSize={fit(txt,max,size,600,BODY)}>{txt}</text>;
  const T = spec.theme;
  let L: Layers;
  if (T === 'cloud') {
    const r = h*.19;
    L = {
      acc: <>
        <rect x="7" y="7" width={w-14} height={h-14} rx="2" stroke={accent} strokeWidth=".8" fill="none" />
        <circle cx={cx} cy={h*.35} r={r} fill={accent} />
        <Cloud x={cx-r*.55} y={h*.47} s={.36} stroke={accent} fill={knock} />
        <Cloud x={cx+r*.75} y={h*.41} s={.3} stroke={accent} fill={knock} flip />
        <Cloud x={24} y={22} s={.14} stroke={accent} />
        <Cloud x={w-24} y={h-26} s={.14} stroke={accent} flip />
        <path d={`M${cx-w*.18} ${h*.635}H${cx+w*.18}`} stroke={accent} strokeWidth=".5" />
        {title(h*.72, 20)}
      </>,
      ink: <>{body(data.sub, h*.8, 6)}{body(data.brand, h*.89, 5)}</>,
      logo: [14, h-38, 18],
    };
  } else if (T === 'bold') {
    const lines = twoLines(data.title);
    const size = Math.min(...lines.map((ln) => fit(ln, w*.82, 34, 800, DISPLAY)));
    const x = w*.09, y0 = h*.5;
    L = {
      acc: <>
        <Crescent x={w-h*.19} y={h*.2} r={h*.09} color={accent} knock={knock} />
        <rect x={x} y={h*.31} width={18} height={1.4} fill={accent} />
        {lines.map((ln, i) => <text key={i} x={x} y={y0+i*size*1.08} fontFamily={DISPLAY} fontWeight="800" fontSize={size} fill={accent}>{ln}</text>)}
        <rect x={x} y={h-30} width={w-2*x} height=".5" fill={accent} />
      </>,
      ink: <>
        <text x={x} y={h*.27} fontFamily={BODY} fontWeight="600" fontSize={5} fill={ink} letterSpacing="1.6">TẾT TRUNG THU</text>
        {body(data.sub, y0+(lines.length-1)*size*1.08+12, 6.5, w*.82, x, 'start')}
        {body(data.brand, h-19, 5.5, w*.5, x, 'start')}
      </>,
      logo: [w-x-18, h-48, 16],
    };
  } else if (T === 'palace') {
    const b0 = 9, bw = 8, mx = cx, my = h*.4;
    const petals = Array.from({length:8}, (_, i) => <path key={i} transform={`rotate(${i*45})`} d="M0 -9 Q6 -17 0 -25 Q-6 -17 0 -9Z" />);
    const cw = Math.min(w*.72, 150), cy = h*.655;
    L = {
      acc: <>
        <rect x="5" y="5" width={w-10} height={h-10} fill="none" stroke={accent} strokeWidth=".6" />
        <g fill="none" stroke={accent} strokeWidth=".7">
          <path transform={`translate(${b0+bw} ${b0})`} d={meander(w-2*(b0+bw))} />
          <path transform={`translate(${w-b0-bw} ${h-b0}) rotate(180)`} d={meander(w-2*(b0+bw))} />
          <path transform={`translate(${b0} ${h-b0-bw}) rotate(-90)`} d={meander(h-2*(b0+bw))} />
          <path transform={`translate(${w-b0} ${b0+bw}) rotate(90)`} d={meander(h-2*(b0+bw))} />
        </g>
        {[[b0,b0],[w-b0-bw,b0],[b0,h-b0-bw],[w-b0-bw,h-b0-bw]].map(([x,y]) => <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={bw} height={bw} fill={accent} />
          <rect x={x+bw/2-1.6} y={y+bw/2-1.6} width="3.2" height="3.2" transform={`rotate(45 ${x+bw/2} ${y+bw/2})`} fill={knock} />
        </g>)}
        <g transform={`translate(${mx} ${my})`} fill={accent}>
          <circle r="34" fill="none" stroke={accent} strokeWidth="1.3" />
          <circle r="30" fill="none" stroke={accent} strokeWidth=".45" />
          {petals}
          <circle r="5.5" />
          <circle r="7.5" fill="none" stroke={accent} strokeWidth=".5" />
        </g>
        <path d={`M${cx-cw/2} ${cy}L${cx-cw/2+8} ${cy-11}H${cx+cw/2-8}L${cx+cw/2} ${cy}L${cx+cw/2-8} ${cy+11}H${cx-cw/2+8}Z`} fill="none" stroke={accent} strokeWidth=".9" />
        {title(cy+5.5, 15, cw-22)}
      </>,
      ink: <>{body(data.sub, h*.775, 5.5, w*.7)}{body(data.brand, h*.84, 5, w*.7)}</>,
      logo: [cx-9, h*.4-9, 18],
    };
  } else if (T === 'bunny') {
    const mx = w*.68, my = h*.36, mr = h*.17;
    const hill = `M0 ${h*.74} Q${w*.3} ${h*.66} ${w*.55} ${h*.72} T${w} ${h*.7} V${h} H0Z`;
    const sx = (t:number) => t*w, sy = (t:number) => h*.05 + 4*h*.09*t*(1-t);
    const lanterns = [.1, .24, .38].map((t) => [sx(t), sy(t)] as const);
    L = {
      bg: <path d={hill} fill={palette.tray} />,
      acc: <>
        <circle cx={mx} cy={my} r={mr} fill={accent} />
        <circle cx={mx} cy={my} r={mr+4} fill="none" stroke={accent} strokeWidth=".5" />
        <path d={`M0 ${h*.05} Q${w/2} ${h*.23} ${w} ${h*.05}`} fill="none" stroke={accent} strokeWidth=".5" />
        {lanterns.map(([x,y], i) => <g key={i} transform={`translate(${x} ${y+9+i*2})`} fill={accent}>
          <path d={`M0 ${-9-i*2}V-6`} stroke={accent} strokeWidth=".5" />
          <rect x="-2.5" y="-7" width="5" height="1.6" /><ellipse rx="6" ry="6.5" /><rect x="-2.5" y="5.5" width="5" height="1.6" />
          <path d="M-1 7V12 M1 7V12" stroke={accent} strokeWidth=".5" />
        </g>)}
        <g transform={`translate(${w*.25} ${h*.695})`} fill={accent}>
          <ellipse cx="0" cy="-9" rx="14" ry="10" />
          <circle cx="11" cy="-20" r="7.5" />
          <ellipse cx="9" cy="-34" rx="2.6" ry="10" transform="rotate(-14 9 -34)" />
          <ellipse cx="15" cy="-33" rx="2.6" ry="10" transform="rotate(16 15 -33)" />
          <circle cx="-14" cy="-6" r="3.6" />
          <ellipse cx="9" cy="-1" rx="5" ry="2.2" />
          <circle cx="14" cy="-21" r="1" fill={knock} />
        </g>
        {[[w*.12,h*.42],[w*.42,h*.3],[w*.9,h*.62]].map(([x,y]) => <path key={x} d={`M${x} ${y-3}V${y+3}M${x-3} ${y}H${x+3}`} stroke={accent} strokeWidth=".5" />)}
        {title(h*.85, 17, w*.84)}
      </>,
      ink: <>{body(data.sub, h*.915, 5.5, w*.8)}{body(data.brand, h*.965, 4.4, w*.8)}</>,
      logo: [w-28, h*.62, 16],
    };
  } else if (T === 'diagonal') {
    const y1 = h*.86, y2 = h*.56;
    const x = w*.09;
    L = {
      bg: <path d={`M0 ${y1}L${w} ${y2}V${h}H0Z`} fill={palette.tray} />,
      acc: <>
        <path d={`M0 ${y1-4}L${w} ${y2-4}`} stroke={accent} strokeWidth="1.4" />
        {[22,32,42,52].map((r) => <path key={r} d={`M${w-r} ${h}A${r} ${r} 0 0 1 ${w} ${h-r}`} fill="none" stroke={accent} strokeWidth=".7" />)}
        <Crescent x={w-x-h*.07} y={h*.17} r={h*.07} color={accent} knock={knock} />
        {title(h*.42, 24, w*.82, x, 'start')}
      </>,
      ink: <>
        <rect x={x} y={h*.135} width="10" height=".8" fill={ink} />
        {body(data.brand, h*.175, 5.5, w*.5, x, 'start')}
        {body(data.sub, h*.5, 6.5, w*.8, x, 'start')}
      </>,
      logo: [x, h*.2, 16],
    };
  } else if (T === 'kraft') {
    const lw = Math.min(w*.76, 160), lh = h*.3, lx = cx-lw/2, ly = h*.38;
    const tray = palette.tray;
    L = {
      bg: <>
        <rect x={lx} y={ly} width={lw} height={lh} rx="3" fill="#fbf4e7" />
      </>,
      acc: <>
        <rect x={lx+3} y={ly+3} width={lw-6} height={lh-6} rx="2" fill="none" stroke={accent} strokeWidth=".6" strokeDasharray="2.2 1.4" />
        <g fill="none" stroke={accent} strokeWidth=".9" strokeLinecap="round">
          <path d={`M18 ${h*.3} C30 ${h*.2} 46 ${h*.13} 66 ${h*.1}`} />
          {[0,1,2,3].map((i) => { const t = .2+i*.2, px = 18+48*t, py = h*.3-(h*.2)*t; return <g key={i}>
            <ellipse cx={px+4} cy={py-5} rx="2.4" ry="5" transform={`rotate(40 ${px+4} ${py-5})`} fill={accent} stroke="none" />
            <ellipse cx={px+5} cy={py+2} rx="2.2" ry="4.6" transform={`rotate(120 ${px+5} ${py+2})`} fill={accent} stroke="none" />
          </g>; })}
        </g>
        <circle cx={w-34} cy={h*.18} r="14" fill="none" stroke={accent} strokeWidth=".9" />
        <circle cx={w-34} cy={h*.18} r="10" fill="none" stroke={accent} strokeWidth=".4" strokeDasharray="1 1.2" />
        <g transform={`translate(${lx+lw-14} ${ly+lh-6})`}>
          <rect x="-12" y="-12" width="24" height="24" rx="1.5" fill={accent} />
          <text y="-1.5" textAnchor="middle" fontFamily={BODY} fontWeight="600" fontSize="5.6" fill={knock}>TRUNG</text>
          <text y="6.5" textAnchor="middle" fontFamily={BODY} fontWeight="600" fontSize="5.6" fill={knock}>THU</text>
        </g>
      </>,
      ink: <>
        {mode !== 'foil' && <text x={cx} y={ly+lh*.5} textAnchor="middle" fontFamily={DISPLAY} fontWeight="800" fill={tray} fontSize={fit(data.title, lw-20, 15, 800, DISPLAY)}>{data.title}</text>}
        {body(data.sub, ly+lh*.72, 5, lw-40, cx, 'middle', tray)}
        {body(data.brand, h*.82, 6.5, w*.7)}
      </>,
      logo: [cx-9, h*.13, 18],
    };
  } else if (T === 'window') {
    const r = Math.min(h*.33, w*.4), gy = h*.42;
    L = {
      bg: <circle cx={cx} cy={gy} r={r} fill={palette.tray} />,
      acc: <>
        <circle cx={cx} cy={gy} r={r+3} fill="none" stroke={accent} strokeWidth="1.3" />
        <circle cx={cx} cy={gy} r={r+6.5} fill="none" stroke={accent} strokeWidth=".45" />
        <circle cx={cx+r*.32} cy={gy-r*.36} r={r*.24} fill={accent} />
        <Cloud x={cx-r*.18} y={gy+r*.5} s={r*.0055} stroke={accent} fill={palette.tray} />
        <g fill="none" stroke={accent} strokeWidth="1" strokeLinecap="round">
          <path d={`M${cx-r*.98} ${gy-r*.1} C${cx-r*.6} ${gy-r*.2} ${cx-r*.4} ${gy-r*.5} ${cx-r*.1} ${gy-r*.62}`} />
          <path d={`M${cx-r*.62} ${gy-r*.2} C${cx-r*.55} ${gy-r*.4} ${cx-r*.6} ${gy-r*.55} ${cx-r*.52} ${gy-r*.7}`} />
        </g>
        {[[-.82,-.2],[-.6,-.36],[-.36,-.5],[-.16,-.6],[-.53,-.66],[-.45,-.3]].map(([a,b]) => <circle key={`${a}${b}`} cx={cx+r*a} cy={gy+r*b} r="2.3" fill={accent} />)}
        {title(gy+r+19, 17, w*.84)}
      </>,
      ink: <>{body(data.sub, gy+r+27, 5.5, w*.8)}{body(data.brand, h-8, 4.6, w*.8)}</>,
      logo: [12, 12, 16],
    };
  } else if (T === 'enso') {
    // vòng ensō lớn = trăng, chữ lông dọc giữa, ấn son
    const R = h*.27, my = h*.4, a0 = -1.2, a1 = a0 + Math.PI*1.74;
    const P = (a:number) => `${(cx + R*Math.cos(a)).toFixed(2)} ${(my + R*Math.sin(a)).toFixed(2)}`;
    L = {
      acc: <>
        <path d={`M${P(a0)}A${R} ${R} 0 1 1 ${P(a1)}`} fill="none" stroke={accent} strokeWidth={R*.13} strokeLinecap="round" />
        {title(h*.78, 22, w*.8, cx, 'middle', accent, BRUSH, 400)}
      </>,
      ink: <>
        <rect x={cx + R*.62} y={my + R*.55} width={R*.3} height={R*.3} fill="#a8262b" />
        {body(data.sub, h*.86, 5.5, w*.78)}{body(data.brand, h*.1, 5, w*.6)}
      </>,
      logo: [cx-10, my-10, 20],
    };
  } else if (T === 'tile') {
    // viền gạch bông 4 cạnh, ô giữa nền giấy
    const t = 15, tiles: ReactNode[] = [];
    const tileAt = (x:number, y:number, k:string) => tiles.push(<g key={k}>
      <path fillRule="evenodd" d={`M${x} ${y}h${t}v${t}h${-t}Z M${x+t/2} ${y+t*.13}L${x+t*.87} ${y+t/2}L${x+t/2} ${y+t*.87}L${x+t*.13} ${y+t/2}Z`} />
      <circle cx={x+t/2} cy={y+t/2} r={t*.12} />
    </g>);
    const nx = Math.floor((w-12)/t), ny = Math.floor((h-12)/t), ox = (w - nx*t)/2, oy = (h - ny*t)/2;
    for (let i = 0; i < nx; i++) { tileAt(ox+i*t, oy, `t${i}`); tileAt(ox+i*t, oy+(ny-1)*t, `b${i}`); }
    for (let j = 1; j < ny-1; j++) { tileAt(ox, oy+j*t, `l${j}`); tileAt(ox+(nx-1)*t, oy+j*t, `r${j}`); }
    L = {
      acc: <>
        {tiles}
        <circle cx={cx} cy={h*.36} r={h*.12} fill="none" stroke={accent} strokeWidth="1.2" />
        <circle cx={cx} cy={h*.36} r={h*.08} />
        {title(h*.62, 17, w-2*t-44)}
      </>,
      ink: <>{body(data.sub, h*.71, 5.5, w-2*t-24)}{body(data.brand, h*.79, 5, w-2*t-24)}</>,
      logo: [cx-9, h*.36-9, 18],
    };
  } else if (T === 'retro') {
    // mặt trăng sọc 70s lặn sau đường chân trời + chữ Bungee
    const R = h*.25, by = h*.5;
    L = {
      acc: <>
        {[0,1,2,3].map((i) => <rect key={i} x={0} y={h*.06 + i*5} width={w} height={2.6} />)}
        {[0,1,2].map((i) => { const r = R - i*R*.28; return <path key={`a${i}`} d={`M${cx-r} ${by}A${r} ${r} 0 0 1 ${cx+r} ${by}`} fill="none" stroke={accent} strokeWidth={R*.13} />; })}
        <rect x={cx-R*1.2} y={by+3} width={R*2.4} height={2} />
        {title(h*.66, 19, w*.82, cx, 'middle', accent, BUNGEE, 400)}
        {[0,1,2,3].map((i) => <rect key={`f${i}`} x={0} y={h - h*.06 - i*5 - 2.6} width={w} height={2.6} />)}
      </>,
      ink: <>{body(data.sub, h*.74, 6, w*.8)}{body(data.brand, h*.81, 5, w*.6)}</>,
      logo: [cx-9, by-R*.7, 18],
    };
  } else if (T === 'cute') {
    // trăng cười + thỏ tai dài + sao, mép vỏ sò, chữ tròn
    const mr = h*.14, my = h*.36, rr = 5, n = Math.floor((w-16)/(rr*2)), x0 = (w - n*rr*2)/2;
    let sc = `M${x0} 14`; for (let i = 0; i < n; i++) sc += `a${rr} ${rr} 0 0 0 ${rr*2} 0`;
    let sc2 = `M${x0} ${h-14}`; for (let i = 0; i < n; i++) sc2 += `a${rr} ${rr} 0 0 1 ${rr*2} 0`;
    const star = (x:number, y:number, r:number, k:string) => <path key={k} d={Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5, q=i%2?r*.45:r; return `${i?'L':'M'}${(x+Math.cos(a)*q).toFixed(2)} ${(y+Math.sin(a)*q).toFixed(2)}`;}).join('')+'Z'} />;
    L = {
      acc: <>
        <path d={sc} fill="none" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        <path d={sc2} fill="none" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx={cx} cy={my} r={mr} />
        {star(cx - mr*2, my - mr*.6, 5, 's1')}{star(cx + mr*2.1, my - mr*.3, 4, 's2')}{star(cx + mr*1.6, my + mr*.9, 3, 's3')}
        {title(h*.7, 18, w*.8, cx, 'middle', accent, BALOO, 800)}
      </>,
      ink: <>
        <circle cx={cx - mr*.35} cy={my - mr*.1} r={mr*.09} fill={palette.paper} />
        <circle cx={cx + mr*.35} cy={my - mr*.1} r={mr*.09} fill={palette.paper} />
        <path d={`M${cx - mr*.3} ${my + mr*.25}Q${cx} ${my + mr*.5} ${cx + mr*.3} ${my + mr*.25}`} fill="none" stroke={palette.paper} strokeWidth={mr*.08} strokeLinecap="round" />
        {body(data.sub, h*.78, 6, w*.78)}{body(data.brand, h*.85, 5, w*.6)}
      </>,
      logo: [14, h-40, 16],
    };
  } else if (T === 'wave') {
    const R = 11, y0 = h*.74;
    const rows: ReactNode[] = [];
    for (let j = 0; y0 + j*R*.55 < h + R; j++) for (let i = -1; i*2*R < w + 2*R; i++) {
      const x = i*2*R + (j%2 ? R : 0), y = y0 + j*R*.55;
      rows.push(<g key={`${i}-${j}`}>
        <path d={`M${x-R} ${y}A${R} ${R} 0 0 1 ${x+R} ${y}Z`} fill={knock} stroke={accent} strokeWidth=".7" />
        <path d={`M${x-R*.66} ${y}A${R*.66} ${R*.66} 0 0 1 ${x+R*.66} ${y} M${x-R*.33} ${y}A${R*.33} ${R*.33} 0 0 1 ${x+R*.33} ${y}`} fill="none" stroke={accent} strokeWidth=".55" />
      </g>);
    }
    L = {
      acc: <>
        <circle cx={cx} cy={h*.28} r={h*.13} fill={accent} />
        <circle cx={cx} cy={h*.28} r={h*.13+4} fill="none" stroke={accent} strokeWidth=".5" />
        <defs><clipPath id={`wv${uid}`}><rect width={w} height={h} /></clipPath></defs>
        <g clipPath={`url(#wv${uid})`}>{rows}</g>
        {title(h*.54, 20, w*.84)}
      </>,
      ink: <>{body(data.brand, h*.09, 5, w*.6)}{body(data.sub, h*.62, 6, w*.8)}</>,
      logo: [12, 12, 16],
    };
  } else {
    L = {
      acc: <>
        <rect x="8" y="8" width={w-16} height={h-16} rx="4" stroke={accent} strokeWidth=".7" fill="none" />
        <rect x="12" y="12" width={w-24} height={h-24} rx="3" stroke={accent} strokeWidth=".45" fill="none" />
        <g transform={`translate(${w/2} ${h*.38})`}><Ornament theme={T} color={accent} /></g>
        {title(h*.64, 19)}
      </>,
      ink: <>{body(data.sub, h*.74, 5)}{body(data.brand, h*.86, 5)}</>,
      logo: [w/2-12, 17, 24],
    };
  }
  const [lx, ly, ls] = L.logo ?? [w/2-12, 17, 24];
  return <>
    {mode !== 'foil' && <><rect width={w} height={h} fill={palette.paper} />{L.bg}</>}
    {(mode === 'preview' || (mode === 'foil' ? metal : !metal)) && <g fill={accent}>{L.acc}</g>}
    {mode !== 'foil' && <g>{L.ink}{logo && <image href={logo} x={lx} y={ly} width={ls} height={ls} />}</g>}
  </>;
}

type SheetProps = {spec:MCSpec; data:MCData; logo?:string; style?:CSSProperties};
export function MooncakeLid({spec,data,logo,style}:SheetProps) {
  const {w,d} = mcSize(spec);
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${w} ${d}`} style={style}>
    <LidArt spec={spec} data={data} logo={logo} w={w} h={d} mode="preview" />
  </svg>;
}

export function MooncakeWrap({spec,data,logo,part='lid',style}:SheetProps & {part?:'lid'|'base'|'foil'|'tray'}) {
  const {w,d,h,lid,cols} = mcSize(spec);
  const palette = mcPalette(spec);
  const opening = 74;
  const trayH = d - 12, trayW = w - 12;
  if (part === 'tray') return <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${w} ${d}`} width={`${w}mm`} height={`${d}mm`} style={style}>
    <g id="CutContour" fill="none" stroke="#EC008C" strokeWidth=".35">
      <rect x="6" y="6" width={trayW} height={trayH} rx="3" />
      {Array.from({length:spec.count}, (_, i) => <rect key={i} x={6+(i%cols+.5)*trayW/cols-opening/2} y={6+(Math.floor(i/cols)+.5)*trayH/2-opening/2} width={opening} height={opening} rx="8" />)}
    </g>
  </svg>;
  const wall = part === 'base' ? h : lid;
  const inset = wall + TURN;
  const x = inset + BLEED, y = x, X = x+w, Y = y+d;
  const cut = `M${x} ${BLEED}H${X}V${y}H${X+inset}V${Y}H${X}V${Y+inset}H${x}V${Y}H${BLEED}V${y}H${x}Z`;
  const W = X+x, H = Y+y;
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={`${W}mm`} height={`${H}mm`} style={style}>
    <g id={part === 'foil' ? 'Foil' : 'In'}>
      {part !== 'foil' && <path d={cut} fill={part === 'base' ? palette.tray : palette.paper} stroke={part === 'base' ? palette.tray : palette.paper} strokeWidth={2*BLEED} strokeLinejoin="round" />}
      {part !== 'base' && <g transform={`translate(${x} ${y})`}><LidArt spec={spec} data={data} logo={logo} w={w} h={d} mode={part === 'foil' ? 'foil' : 'print'} /></g>}
    </g>
    {part !== 'foil' && <>
      <g id="CutContour"><path d={cut} fill="none" stroke="#EC008C" strokeWidth=".35" /></g>
      <g id="Fold" stroke="#00A0E3" strokeWidth=".35" strokeDasharray="2 1.2" fill="none">
        <rect x={x} y={y} width={w} height={d} />
        <path d={`M${x} ${y-wall}H${X} M${x} ${Y+wall}H${X} M${x-wall} ${y}V${Y} M${X+wall} ${y}V${Y}`} />
      </g>
    </>}
  </svg>;
}
