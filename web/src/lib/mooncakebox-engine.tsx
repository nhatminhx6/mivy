'use client';

import { useEffect, useState, type CSSProperties } from 'react';

export const MC_FONT_CSS = "@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600&family=Playfair+Display:wght@800&display=swap');";
export function useMCFonts() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    const families = [
      ['Be Vietnam Pro', 'BeVietnamPro-600', '600'],
      ['Playfair Display', 'PlayfairDisplay-800', '800'],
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
] as const;

export const MC_THEMES = [
  { id: 'moon', name: 'Trăng rằm' },
  { id: 'lantern', name: 'Đèn lồng' },
  { id: 'rabbit', name: 'Thỏ ngọc' },
  { id: 'cloud', name: 'Mây cát tường' },
  { id: 'lotus', name: 'Hoa sen' },
  { id: 'carp', name: 'Cá chép ngắm trăng' },
  { id: 'drum', name: 'Trống đồng' },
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
];

export const mcPalette = (spec: MCSpec) => MC_PALETTES.find((item) => item.id === spec.palette) ?? MC_PALETTES[0];
export const mcSize = (spec: MCSpec) => ({ w: spec.count === 6 ? 290 : 205, d: 205, h: 65, lid: 28, cols: spec.count === 6 ? 3 : 2 });
const BLEED = 3;
const TURN = 14;
const DISPLAY = "'Playfair Display'";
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

function LidArt({spec,data,logo,w,h,mode}: {spec:MCSpec; data:MCData; logo?:string; w:number; h:number; mode:'preview'|'print'|'foil'}) {
  const palette = mcPalette(spec);
  const foil = MC_FOILS.find((item) => item.id === spec.foil);
  const metal = spec.foil !== 'none';
  const accent = mode === 'foil' ? '#000000' : foil?.color || palette.accent;
  return <>
    {mode !== 'foil' && <rect width={w} height={h} fill={palette.paper} />}
    {(mode === 'preview' || (mode === 'foil' ? metal : !metal)) && <g fill={accent}>
      <rect x="8" y="8" width={w-16} height={h-16} rx="4" stroke={accent} strokeWidth=".7" fill="none" />
      <rect x="12" y="12" width={w-24} height={h-24} rx="3" stroke={accent} strokeWidth=".45" fill="none" />
      <g transform={`translate(${w/2} ${h*.38})`}><Ornament theme={spec.theme} color={accent} /></g>
      <text x={w/2} y={h*.64} textAnchor="middle" fontFamily={DISPLAY} fontWeight="800" fontSize={fit(data.title,w*.78,19,800,DISPLAY)}>{data.title}</text>
    </g>}
    {mode !== 'foil' && <g fill={palette.ink} textAnchor="middle" fontFamily={BODY} fontWeight="600">
      <text x={w/2} y={h*.74} fontSize={fit(data.sub,w*.78,5,600,BODY)}>{data.sub}</text>
      <text x={w/2} y={h*.86} fontSize={fit(data.brand,w*.78,5,600,BODY)}>{data.brand}</text>
      {logo && <image href={logo} x={w/2-12} y={17} width={24} height={24} />}
    </g>}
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
