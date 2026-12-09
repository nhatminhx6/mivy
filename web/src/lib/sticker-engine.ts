import { MarketingState, StickerCorner } from '@/types';
import { qcBox } from './qc-capture';

// Kho sticker sale gen sẵn (vector, render bằng code — KHÔNG gọi AI).
// Mỗi preset: hình + màu cố định, text cho sửa.
export type StickerShape = 'burst' | 'ribbon' | 'pill' | 'tag';

export interface StickerPreset {
  id: string;
  label: string;      // tên hiển thị ở UI
  defaultText: string;
  shape: StickerShape;
  bg: string;
  fg: string;
  accent?: string;    // viền/điểm nhấn
}

export const STICKER_PRESETS: StickerPreset[] = [
  { id: 'none', label: 'Không dán', defaultText: '', shape: 'pill', bg: '', fg: '' },
  { id: 'sale-burst', label: 'Giảm giá (ngôi sao)', defaultText: 'GIẢM\n50%', shape: 'burst', bg: '#ef4444', fg: '#ffffff', accent: '#fde047' },
  { id: 'flash', label: 'Flash Sale', defaultText: '⚡ FLASH SALE', shape: 'ribbon', bg: '#f59e0b', fg: '#1f2937', accent: '#fff7ed' },
  { id: 'freeship', label: 'Freeship', defaultText: 'FREESHIP', shape: 'pill', bg: '#10b981', fg: '#042f2e', accent: '#a7f3d0' },
  { id: 'combo', label: 'Mua 1 tặng 1', defaultText: 'MUA 1\nTẶNG 1', shape: 'tag', bg: '#8b5cf6', fg: '#ffffff', accent: '#ede9fe' },
  { id: 'new', label: 'Hàng mới', defaultText: 'NEW', shape: 'burst', bg: '#0ea5e9', fg: '#ffffff', accent: '#e0f2fe' },
  { id: 'hot', label: 'Bán chạy', defaultText: '🔥 HOT', shape: 'ribbon', bg: '#dc2626', fg: '#fff7ed', accent: '#fee2e2' },
  { id: 'sale-30', label: 'Giảm 30%', defaultText: 'GIẢM\n30%', shape: 'burst', bg: '#e11d48', fg: '#ffffff', accent: '#fecdd3' },
  { id: 'sale-70', label: 'Giảm 70%', defaultText: 'GIẢM\n70%', shape: 'burst', bg: '#7c3aed', fg: '#ffffff', accent: '#fde047' },
  { id: 'sale-100k', label: 'Giảm 100K', defaultText: '-100K', shape: 'tag', bg: '#dc2626', fg: '#ffffff', accent: '#fee2e2' },
  { id: 'dong-gia', label: 'Đồng giá', defaultText: 'ĐỒNG GIÁ\n99K', shape: 'burst', bg: '#f97316', fg: '#ffffff', accent: '#ffedd5' },
  { id: 'xa-kho', label: 'Xả kho', defaultText: 'XẢ KHO', shape: 'ribbon', bg: '#111827', fg: '#fde047', accent: '#374151' },
  { id: 'thanh-ly', label: 'Thanh lý', defaultText: 'THANH LÝ', shape: 'tag', bg: '#b45309', fg: '#ffffff', accent: '#fef3c7' },
  { id: 'best-seller', label: 'Best seller', defaultText: 'BEST\nSELLER', shape: 'burst', bg: '#ca8a04', fg: '#1f2937', accent: '#fef08a' },
  { id: 'chinh-hang', label: 'Chính hãng', defaultText: '✓ CHÍNH HÃNG', shape: 'pill', bg: '#1d4ed8', fg: '#ffffff', accent: '#bfdbfe' },
  { id: 'handmade', label: 'Handmade', defaultText: 'HANDMADE', shape: 'pill', bg: '#92400e', fg: '#fffbeb', accent: '#fde68a' },
  { id: 'organic', label: 'Organic', defaultText: '🌿 ORGANIC', shape: 'pill', bg: '#15803d', fg: '#ffffff', accent: '#bbf7d0' },
  { id: 'gift', label: 'Quà tặng', defaultText: '🎁 CÓ QUÀ', shape: 'tag', bg: '#db2777', fg: '#ffffff', accent: '#fbcfe8' },
  { id: 'limited', label: 'Số lượng có hạn', defaultText: 'LIMITED', shape: 'ribbon', bg: '#7f1d1d', fg: '#fef2f2', accent: '#fecaca' },
  { id: 'pre-order', label: 'Đặt trước', defaultText: 'PRE-ORDER', shape: 'pill', bg: '#0f766e', fg: '#ffffff', accent: '#99f6e4' },
  { id: 'sold-out', label: 'Sắp hết', defaultText: 'SẮP HẾT', shape: 'ribbon', bg: '#ea580c', fg: '#ffffff', accent: '#fed7aa' },
  { id: 'tra-gop', label: 'Trả góp 0%', defaultText: 'TRẢ GÓP\n0%', shape: 'burst', bg: '#0369a1', fg: '#ffffff', accent: '#bae6fd' },
  { id: 'bao-hanh', label: 'Bảo hành', defaultText: 'BẢO HÀNH\n12 THÁNG', shape: 'tag', bg: '#334155', fg: '#ffffff', accent: '#cbd5e1' },
  { id: 'doi-tra', label: 'Đổi trả 7 ngày', defaultText: 'ĐỔI TRẢ 7 NGÀY', shape: 'pill', bg: '#4f46e5', fg: '#ffffff', accent: '#c7d2fe' },
  { id: 'cod', label: 'Ship COD', defaultText: 'SHIP COD', shape: 'pill', bg: '#0d9488', fg: '#ffffff', accent: '#ccfbf1' },
  { id: 'giao-2h', label: 'Giao 2H', defaultText: '🚀 GIAO 2H', shape: 'ribbon', bg: '#2563eb', fg: '#ffffff', accent: '#dbeafe' },
  { id: 'mua2-giam', label: 'Mua 2 giảm 10%', defaultText: 'MUA 2\nGIẢM 10%', shape: 'tag', bg: '#9333ea', fg: '#ffffff', accent: '#f3e8ff' },
  { id: 'combo-tiet-kiem', label: 'Combo tiết kiệm', defaultText: 'COMBO\nTIẾT KIỆM', shape: 'burst', bg: '#16a34a', fg: '#ffffff', accent: '#dcfce7' },
  { id: 'tang-kem', label: 'Tặng kèm', defaultText: '+ TẶNG KÈM', shape: 'pill', bg: '#be123c', fg: '#ffffff', accent: '#ffe4e6' },
  { id: 'voucher', label: 'Voucher', defaultText: 'VOUCHER\n50K', shape: 'tag', bg: '#f59e0b', fg: '#1f2937', accent: '#fffbeb' },
  { id: 'hoan-xu', label: 'Hoàn xu', defaultText: 'HOÀN XU 15%', shape: 'pill', bg: '#ea580c', fg: '#ffffff', accent: '#ffedd5' },
  { id: 'gio-vang', label: 'Giờ vàng', defaultText: '⏰ GIỜ VÀNG', shape: 'ribbon', bg: '#a16207', fg: '#fffbeb', accent: '#fde68a' },
  { id: 'deal-soc', label: 'Deal sốc', defaultText: 'DEAL\nSỐC', shape: 'burst', bg: '#ef4444', fg: '#fde047', accent: '#fef9c3' },
  { id: 'gia-tot', label: 'Giá tốt', defaultText: 'GIÁ TỐT', shape: 'tag', bg: '#059669', fg: '#ffffff', accent: '#d1fae5' },
  { id: 'moi-ve', label: 'Mới về', defaultText: 'MỚI VỀ', shape: 'burst', bg: '#0891b2', fg: '#ffffff', accent: '#cffafe' },
  { id: 'trend', label: 'Trending', defaultText: 'TRENDING', shape: 'ribbon', bg: '#c026d3', fg: '#ffffff', accent: '#fae8ff' },
  { id: 'top1', label: 'Top 1', defaultText: 'TOP 1', shape: 'burst', bg: '#1e3a8a', fg: '#fde047', accent: '#dbeafe' },
  { id: 'yeu-thich', label: 'Yêu thích', defaultText: '♥ YÊU THÍCH', shape: 'pill', bg: '#e11d48', fg: '#ffffff', accent: '#ffe4e6' },
  { id: 'eco', label: 'Thân thiện môi trường', defaultText: '♻ ECO', shape: 'pill', bg: '#3f6212', fg: '#f7fee7', accent: '#d9f99d' },
  { id: 'vegan', label: 'Thuần chay', defaultText: 'VEGAN', shape: 'tag', bg: '#4d7c0f', fg: '#ffffff', accent: '#ecfccb' },
  { id: 'made-vn', label: 'Made in Vietnam', defaultText: 'MADE IN\nVIỆT NAM', shape: 'burst', bg: '#da251d', fg: '#ffcd00', accent: '#fef08a' },
  { id: 'member', label: 'Thành viên', defaultText: 'MEMBER\n-10%', shape: 'tag', bg: '#0f172a', fg: '#fbbf24', accent: '#334155' },
  { id: 'online-only', label: 'Chỉ có online', defaultText: 'ONLINE ONLY', shape: 'ribbon', bg: '#6d28d9', fg: '#ffffff', accent: '#ede9fe' },
  { id: 'last-day', label: 'Ngày cuối', defaultText: 'NGÀY CUỐI', shape: 'ribbon', bg: '#b91c1c', fg: '#ffffff', accent: '#fee2e2' },
  { id: 'khai-truong', label: 'Khai trương', defaultText: 'KHAI\nTRƯƠNG', shape: 'burst', bg: '#c8102e', fg: '#ffd23f', accent: '#fff3c4' },
  { id: 'mua-3-tang-1', label: 'Mua 3 tặng 1', defaultText: 'MUA 3\nTẶNG 1', shape: 'tag', bg: '#0f766e', fg: '#ffffff', accent: '#ccfbf1' },
  { id: 'giam-50k', label: 'Giảm 50K', defaultText: '-50K', shape: 'burst', bg: '#e8553a', fg: '#ffffff', accent: '#ffd9cc' },
  { id: 'free-size', label: 'Free size', defaultText: 'FREE SIZE', shape: 'pill', bg: '#7d5bb8', fg: '#ffffff', accent: '#e0d5f2' },
  { id: 'tuoi-moi-ngay', label: 'Tươi mỗi ngày', defaultText: '🌱 TƯƠI MỖI NGÀY', shape: 'ribbon', bg: '#17876b', fg: '#ffffff', accent: '#c6e8da' },
  { id: 'nha-lam', label: 'Nhà làm', defaultText: 'NHÀ LÀM', shape: 'tag', bg: '#8e5a2b', fg: '#fff6e8', accent: '#f3dcc0' },
  { id: 'khong-dau-mau', label: 'Không phẩm màu', defaultText: 'KHÔNG\nPHẨM MÀU', shape: 'burst', bg: '#3f6212', fg: '#f7fee7', accent: '#d9f99d' },
  { id: 'xuat-khau', label: 'Hàng xuất khẩu', defaultText: 'HÀNG\nXUẤT KHẨU', shape: 'tag', bg: '#0e3b5c', fg: '#f2b544', accent: '#cfe0ee' },
  { id: 'cuoi-tuan', label: 'Sale cuối tuần', defaultText: 'SALE CUỐI TUẦN', shape: 'ribbon', bg: '#d99a1c', fg: '#2b1b05', accent: '#fff6de' },
  { id: 'black-friday', label: 'Black Friday', defaultText: 'BLACK\nFRIDAY', shape: 'burst', bg: '#111111', fg: '#fde047', accent: '#3f3f46' },
  { id: 'sale-tet', label: 'Sale Tết', defaultText: '🧧 SALE TẾT', shape: 'ribbon', bg: '#b5121b', fg: '#ffd66b', accent: '#ffe4a8' },
  { id: 'sinh-vien', label: 'Ưu đãi sinh viên', defaultText: 'SINH VIÊN\n-15%', shape: 'tag', bg: '#2563eb', fg: '#ffffff', accent: '#dbeafe' },
  { id: 'nguyen-chat', label: '100% nguyên chất', defaultText: '100%\nNGUYÊN CHẤT', shape: 'burst', bg: '#7a2e16', fg: '#fff1e2', accent: '#f2c38a' },
  { id: 'qua-tang-kem', label: 'Quà tặng kèm', defaultText: '🎁 QUÀ TẶNG KÈM', shape: 'pill', bg: '#be185d', fg: '#ffffff', accent: '#fce7f3' },
  { id: 'hang-co-san', label: 'Có sẵn', defaultText: '✓ CÓ SẴN', shape: 'pill', bg: '#15803d', fg: '#ffffff', accent: '#bbf7d0' },
  { id: 'mien-phi-goi', label: 'Gói quà miễn phí', defaultText: 'GÓI QUÀ\nMIỄN PHÍ', shape: 'tag', bg: '#e05780', fg: '#ffffff', accent: '#ffdde4' },
];

export function getPreset(id?: string): StickerPreset | undefined {
  return STICKER_PRESETS.find((p) => p.id === id);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// vị trí tâm theo góc chọn
function anchor(corner: StickerCorner, W: number, H: number, m: number) {
  switch (corner) {
    case 'tl': return { x: m, y: m };
    case 'bl': return { x: m, y: H - m };
    case 'br': return { x: W - m, y: H - m };
    default: return { x: W - m, y: m }; // tr
  }
}

function drawLines(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, size: number, color: string, maxW = Infinity, maxH = Infinity) {
  const lines = text.split('\n');
  ctx.fillStyle = color;
  ctx.font = `900 ${size}px Montserrat, system-ui, sans-serif`;
  // co chữ cho vừa hình (dòng dài nhất ≤ maxW, tổng cao ≤ maxH)
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const k = Math.min(1, maxW / widest, maxH / (lines.length * size * 1.05));
  if (k < 1) { size *= k; ctx.font = `900 ${size}px Montserrat, system-ui, sans-serif`; }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lh = size * 1.05;
  const startY = cy - ((lines.length - 1) * lh) / 2;
  lines.forEach((ln, i) => ctx.fillText(ln, cx, startY + i * lh));
}

/**
 * Vẽ sticker sale lên trên poster (overlay sau cùng). An toàn với mọi layout.
 */
export function drawSaleSticker(canvas: HTMLCanvasElement, marketing: MarketingState) {
  const cfg = marketing.sticker;
  if (!cfg || !cfg.preset || cfg.preset === 'none') return;
  // (qcBox import ở đầu file)
  const preset = getPreset(cfg.preset);
  if (!preset) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const _sc = canvas.width / 1080; // ctx đã scale ở entry → dùng toạ độ logic
  const W = canvas.width / _sc;
  const H = canvas.height / _sc;
  const text = (cfg.text ?? preset.defaultText) || preset.defaultText;
  const S = Math.round(W * 0.2); // kích thước cơ bản ~ 216px khi W=1080
  const margin = Math.round(W * 0.055);
  // QC: ghi box vùng sticker (quanh góc đặt) để audit đè CTA/nội dung
  { const a = anchor(cfg.corner, W, H, margin + S * 0.5); qcBox('sticker', a.x - S * 0.75, a.y - S * 0.75, S * 1.5, S * 1.5, cfg.preset); }

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;

  if (preset.shape === 'burst') {
    // huy hiệu ngôi sao (zig-zag tròn)
    const p = anchor(cfg.corner, W, H, margin + S * 0.5);
    const r = S * 0.56;
    const spikes = 16;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (Math.PI * i) / spikes;
      const rad = i % 2 === 0 ? r : r * 0.82;
      const px = p.x + Math.cos(ang) * rad;
      const py = p.y + Math.sin(ang) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = preset.bg;
    ctx.fill();
    if (preset.accent) {
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = Math.max(4, S * 0.03);
      ctx.strokeStyle = preset.accent;
      ctx.stroke();
    }
    ctx.shadowColor = 'transparent';
    const fs = text.includes('\n') ? S * 0.26 : S * 0.2;
    drawLines(ctx, text, p.x, p.y, fs, preset.fg, r * 1.3, r * 1.2);
  } else if (preset.shape === 'ribbon') {
    // dải chéo ở góc
    const diag = S * 1.7;
    const corner = cfg.corner;
    ctx.save();
    // dịch về góc tương ứng
    if (corner === 'tr') { ctx.translate(W, 0); ctx.rotate(Math.PI / 2); }
    else if (corner === 'br') { ctx.translate(W, H); ctx.rotate(Math.PI); }
    else if (corner === 'bl') { ctx.translate(0, H); ctx.rotate(-Math.PI / 2); }
    // mặc định tl: không xoay
    const band = S * 0.42;
    const off = diag * 0.62;
    ctx.beginPath();
    ctx.moveTo(off, 0);
    ctx.lineTo(diag, 0);
    ctx.lineTo(0, diag);
    ctx.lineTo(0, off);
    ctx.closePath();
    ctx.fillStyle = preset.bg;
    ctx.fill();
    // text dọc theo dải
    ctx.shadowColor = 'transparent';
    const c = (off + diag) / 2; // đường giữa dải: x + y = c
    ctx.translate(c / 2, c / 2);
    ctx.rotate(-Math.PI / 4); // chữ chạy DỌC theo dải
    drawLines(ctx, text.replace('\n', ' '), 0, 0, Math.min(band * 0.5, S * 0.17), preset.fg, c * Math.SQRT2 * 0.78, (diag - off) / Math.SQRT2 * 0.7);
    ctx.restore();
  } else if (preset.shape === 'tag') {
    // thẻ bo góc có lỗ treo
    const w = S * 1.25;
    const hgt = S * 0.95;
    const p = anchor(cfg.corner, W, H, margin);
    let x = p.x, y = p.y;
    if (cfg.corner === 'tr' || cfg.corner === 'br') x = p.x - w;
    if (cfg.corner === 'bl' || cfg.corner === 'br') y = p.y - hgt;
    roundRect(ctx, x, y, w, hgt, 22);
    ctx.fillStyle = preset.bg;
    ctx.fill();
    if (preset.accent) {
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 5;
      ctx.strokeStyle = preset.accent;
      roundRect(ctx, x + 10, y + 10, w - 20, hgt - 20, 16);
      ctx.stroke();
    }
    ctx.shadowColor = 'transparent';
    const fs = text.includes('\n') ? hgt * 0.3 : hgt * 0.34;
    drawLines(ctx, text, x + w / 2, y + hgt / 2, fs, preset.fg, w - 44, hgt - 40);
  } else {
    // pill
    ctx.font = `900 ${S * 0.2}px Montserrat, system-ui, sans-serif`;
    const t = text.replace('\n', ' ');
    const tw = ctx.measureText(t).width;
    const padX = S * 0.22;
    const w = tw + padX * 2;
    const hgt = S * 0.46;
    const p = anchor(cfg.corner, W, H, margin);
    let x = p.x, y = p.y;
    if (cfg.corner === 'tr' || cfg.corner === 'br') x = p.x - w;
    if (cfg.corner === 'bl' || cfg.corner === 'br') y = p.y - hgt;
    roundRect(ctx, x, y, w, hgt, hgt / 2);
    ctx.fillStyle = preset.bg;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    drawLines(ctx, t, x + w / 2, y + hgt / 2, S * 0.2, preset.fg);
  }

  ctx.restore();
}

// ===== Bản SVG cho poster HTML (cùng hình/màu với bản canvas) =====
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT = "Montserrat, 'Be Vietnam Pro', system-ui, sans-serif";
// chữ nhiều dòng căn giữa (cx,cy); dòng dài quá maxW thì ép textLength cho vừa
function svgLines(text: string, cx: number, cy: number, size: number, color: string, maxW: number, maxH: number): string {
  const lines = text.split('\n');
  size *= Math.min(1, maxH / (lines.length * size * 1.05));
  const lh = size * 1.05; const y0 = cy - ((lines.length - 1) * lh) / 2;
  return lines.map((l, i) => {
    const fit = Array.from(l).length * size * 0.7 > maxW ? ` textLength="${maxW.toFixed(1)}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<text x="${cx.toFixed(1)}" y="${(y0 + i * lh).toFixed(1)}" fill="${color}" font-family="${FONT}" font-weight="900" font-size="${size.toFixed(1)}" text-anchor="middle" dominant-baseline="central"${fit}>${esc(l)}</text>`;
  }).join('');
}
type TopCorner = 'tl' | 'tr';
export interface StickerPlace { corner: TopCorner; shape: StickerShape; x: number; y: number }
export interface StickerCfgLite { preset?: string; text?: string; corner?: StickerCorner; place?: StickerPlace | null }
interface Box { x: number; y: number; w: number; h: number }
const dims = (W: number, H: number) => ({ S: Math.round(Math.min(W, H * 1.1) * 0.2), m: Math.round(Math.min(W, H) * 0.055) });
const topCorner = (c?: StickerCorner): TopCorner => (c === 'tl' || c === 'bl' ? 'tl' : 'tr');
const stickerText = (cfg: StickerCfgLite, p: StickerPreset) => (cfg.text || p.defaultText).toUpperCase();
// khung bao của sticker khi đặt sát góc (toạ độ poster)
function naturalBox(shape: StickerShape, text: string, corner: TopCorner, W: number, H: number): Box {
  const { S, m } = dims(W, H);
  if (shape === 'burst') { const r = S * 0.56, cx = corner === 'tl' ? m + S * 0.5 : W - m - S * 0.5, cy = m + S * 0.5; return { x: cx - r, y: cy - r, w: r * 2, h: r * 2 }; }
  if (shape === 'ribbon') { const d = S * 1.7; return { x: corner === 'tl' ? 0 : W - d, y: 0, w: d, h: d }; }
  if (shape === 'tag') { const w = S * 1.25, h = S * 0.95; return { x: corner === 'tl' ? m : W - m - w, y: m, w, h }; }
  const t = text.replace('\n', ' '); const w = Array.from(t).length * S * 0.2 * 0.7 + S * 0.44, h = S * 0.46;
  return { x: corner === 'tl' ? m : W - m - w, y: m, w, h };
}
const hit = (a: Box, b: Box, pad: number) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
/**
 * Tìm chỗ dán sticker KHÔNG đè chữ/nút của poster: gần góc đã chọn nhất (ưu tiên), rồi góc trên còn lại.
 * `blocks` = khung các phần tử có chữ (toạ độ poster). Dải chéo kẹt góc → đổi sang nhãn nếu cả 2 góc đều vướng.
 */
export function findStickerPlace(cfg: StickerCfgLite, W: number, H: number, blocks: Box[]): StickerPlace | null {
  const p = cfg.preset ? getPreset(cfg.preset) : undefined; if (!p || p.id === 'none') return null;
  const text = stickerText(cfg, p); const pref = topCorner(cfg.corner); const corners: TopCorner[] = pref === 'tl' ? ['tl', 'tr'] : ['tr', 'tl'];
  let shape = p.shape;
  if (shape === 'ribbon') {
    const { S } = dims(W, H); const d = S * 1.7, off = d * 0.62;
    for (const c of corners) {
      // dải = vùng off ≤ x+y ≤ d (toạ độ tính từ góc)
      const ok = blocks.every((b) => { const x0 = c === 'tl' ? b.x : W - (b.x + b.w), x1 = x0 + b.w; return !(x0 + b.y <= d + 6 && x1 + b.y + b.h >= off - 6); });
      if (ok) return { corner: c, shape, x: 0, y: 0 };
    }
    shape = 'tag';
  }
  const { m } = dims(W, H); const step = 10; let best: { s: number; pl: StickerPlace } | null = null;
  corners.forEach((c, ci) => {
    const nb = naturalBox(shape, text, c, W, H);
    for (let dy = 0; nb.y + dy + nb.h <= H * 0.8; dy += step) {
      for (let dx = 0; dx <= W * 0.55; dx += step) {
        const x = c === 'tl' ? nb.x + dx : nb.x - dx; if (x < m * 0.5 || x + nb.w > W - m * 0.5) continue;
        const score = dx + dy + ci * W * 0.35; if (best && score >= best.s) continue;
        const bx = { x, y: nb.y + dy, w: nb.w, h: nb.h };
        if (blocks.some((b) => hit(bx, b, 8))) continue;
        best = { s: score, pl: { corner: c, shape, x, y: nb.y + dy } };
      }
    }
  });
  return best ? (best as { pl: StickerPlace }).pl : null;
}
/** Sticker sale dạng SVG phủ toàn poster (position:absolute). Trả '' nếu không dán. */
export function renderStickerSvg(cfg: StickerCfgLite | undefined, W: number, H: number): string {
  if (!cfg || !cfg.preset || cfg.preset === 'none') return '';
  const p = getPreset(cfg.preset); if (!p) return '';
  // poster HTML luôn có nút CTA ở dưới → chỉ dán 2 góc trên; `place` (tự tìm chỗ trống) đè lên góc/hình mặc định
  const corner = cfg.place?.corner || topCorner(cfg.corner);
  const shape = cfg.place?.shape || p.shape;
  const text = stickerText(cfg, p);
  const { S } = dims(W, H);
  const sh = `filter="url(#stk-sh)"`;
  const nb = naturalBox(shape, text, corner, W, H);
  let body = '';
  if (shape === 'burst') {
    const r = nb.w / 2, ax = nb.x + r, ay = nb.y + r; const n = 16;
    const pts = Array.from({ length: n * 2 }, (_, i) => { const ang = (Math.PI * i) / n, rad = i % 2 ? r * 0.82 : r; return `${(ax + Math.cos(ang) * rad).toFixed(1)},${(ay + Math.sin(ang) * rad).toFixed(1)}`; }).join(' ');
    body = `<polygon points="${pts}" fill="${p.bg}" ${sh}/>` + (p.accent ? `<polygon points="${pts}" fill="none" stroke="${p.accent}" stroke-width="${Math.max(4, S * 0.03)}"/>` : '')
      + svgLines(text, ax, ay, text.includes('\n') ? S * 0.26 : S * 0.2, p.fg, r * 1.3, r * 1.2);
  } else if (shape === 'ribbon') {
    const diag = S * 1.7, off = diag * 0.62, c = (off + diag) / 2;
    const rot = corner === 'tl' ? '' : `translate(${W},0) rotate(90)`;
    body = `<g transform="${rot}"><polygon points="${off},0 ${diag},0 0,${diag} 0,${off}" fill="${p.bg}" ${sh}/>`
      + `<g transform="translate(${c / 2},${c / 2}) rotate(-45)">${svgLines(text.replace('\n', ' '), 0, 0, S * 0.17, p.fg, c * Math.SQRT2 * 0.78, ((diag - off) / Math.SQRT2) * 0.7)}</g></g>`;
  } else if (shape === 'tag') {
    const { x, y, w, h } = nb;
    body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${p.bg}" ${sh}/>` + (p.accent ? `<rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="16" fill="none" stroke="${p.accent}" stroke-width="5"/>` : '')
      + svgLines(shape !== p.shape ? text.replace(/ (?=\S+$)/, '\n') : text, x + w / 2, y + h / 2, text.includes('\n') ? h * 0.3 : h * 0.34, p.fg, w - 44, h - 40);
  } else {
    const t = text.replace('\n', ' '); const { x, y, w, h } = nb;
    body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${p.bg}" ${sh}/>` + svgLines(t, x + w / 2, y + h / 2, S * 0.2, p.fg, w - S * 0.3, h * 0.7);
  }
  if (cfg.place && shape !== 'ribbon') body = `<g transform="translate(${(cfg.place.x - nb.x).toFixed(1)},${(cfg.place.y - nb.y).toFixed(1)})">${body}</g>`;
  return `<svg data-sticker="${p.id}" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;left:0;top:0;pointer-events:none;z-index:50"><defs><filter id="stk-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="9" flood-opacity="0.35"/></filter></defs>${body}</svg>`;
}

/** Đo khung các phần tử có chữ của poster HTML (render ẩn ngoài màn hình) → toạ độ poster. Chỉ chạy ở trình duyệt. */
export function measureTextBlocks(html: string, W: number, H: number): Box[] {
  const host = document.createElement('div');
  host.style.cssText = `position:fixed;left:${-W - 2000}px;top:0;width:${W}px;height:${H}px;overflow:hidden;visibility:hidden;pointer-events:none`;
  host.innerHTML = html; document.body.appendChild(host);
  const hr = host.getBoundingClientRect(); const out: Box[] = [];
  host.querySelectorAll('*').forEach((e) => {
    if (e.closest('svg[data-sticker]')) return;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent || '').trim().length > 0)) return;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
    out.push({ x: r.left - hr.left, y: r.top - hr.top, w: r.width, h: r.height });
  });
  host.remove(); return out;
}
