'use client';
// Bấm vào bất kỳ hình xem trước nào (svg / ảnh / canvas lớn, không nằm trong nút) → mở xem to toàn màn hình.
// Gắn 1 lần ở layout studio, không phải sửa từng trang.
import { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

const MIN = 140; // nhỏ hơn = icon, bỏ qua
const SKIP = 'button, a, label, [role="button"], [role="dialog"], .cursor-pointer, input, select, textarea, nav, header, [role="tablist"], [data-no-zoom], [data-testid="mockup-3d"], [data-testid="image-lightbox"]';

function pick(t: EventTarget | null): Element | null {
  if (!(t instanceof Element)) return null;
  if (t.closest(SKIP)) return null;
  // lấy hình ngoài cùng (svg lồng svg → svg gốc)
  let el: Element | null = t.closest('svg, img, canvas');
  if (!el) return null;
  for (let p = el.parentElement?.closest('svg'); p; p = p.parentElement?.closest('svg')) el = p;
  if (el.closest(SKIP)) return null;
  const r = el.getBoundingClientRect();
  return r.width >= MIN && r.height >= MIN ? el : null;
}

export function ImageLightbox() {
  const [node, setNode] = useState<{ el: HTMLElement | SVGElement; ratio: number } | null>(null);
  const [zoom, setZoom] = useState(false);
  const holder = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let last: Element | null = null;
    const over = (e: MouseEvent) => {
      const el = pick(e.target);
      if (last && last !== el) (last as HTMLElement).style.cursor = '';
      if (el) (el as HTMLElement).style.cursor = 'zoom-in';
      last = el;
    };
    const click = (e: MouseEvent) => {
      const el = pick(e.target);
      if (!el) return;
      e.preventDefault(); e.stopPropagation();
      const r = el.getBoundingClientRect();
      let clone: HTMLElement | SVGElement;
      if (el instanceof HTMLCanvasElement) {
        const img = document.createElement('img');
        try { img.src = el.toDataURL('image/png'); } catch { return; }
        clone = img;
      } else {
        clone = el.cloneNode(true) as HTMLElement | SVGElement;
        if (clone instanceof SVGSVGElement && !clone.getAttribute('viewBox')) {
          const w = parseFloat(el.getAttribute('width') || '') || r.width, h = parseFloat(el.getAttribute('height') || '') || r.height;
          clone.setAttribute('viewBox', `0 0 ${w} ${h}`);
        }
      }
      clone.removeAttribute('id');
      clone.removeAttribute('class');
      clone.style.cssText = 'display:block;width:100%;height:100%;cursor:inherit';
      setZoom(false);
      setNode({ el: clone, ratio: r.width / r.height });
    };
    document.addEventListener('mouseover', over);
    document.addEventListener('click', click, true);
    return () => { document.removeEventListener('mouseover', over); document.removeEventListener('click', click, true); };
  }, []);

  useEffect(() => {
    if (!node) return;
    const h = holder.current;
    if (h) { h.innerHTML = ''; h.appendChild(node.el); }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setNode(null); };
    document.addEventListener('keydown', key);
    const ov = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ov; };
  }, [node]);

  if (!node) return null;
  // vừa khung 92vw × 86vh theo đúng tỉ lệ hình; phóng to = gấp 2.5, cuộn để xem chi tiết
  const fitW = `min(92vw, calc(86vh * ${node.ratio}))`;
  const w = zoom ? `calc(${fitW} * 2.5)` : fitW;
  return (
    <div className="fixed inset-0 z-[1000] backdrop-blur-sm flex flex-col" style={{ background: 'rgba(10,14,28,.88)' }} data-testid="image-lightbox" onClick={() => setNode(null)}>
      <div className="flex items-center justify-end gap-2 p-3 shrink-0">
        <button type="button" onClick={(e) => { e.stopPropagation(); setZoom((z) => !z); }} className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold px-3 py-1.5 hover:opacity-80" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }} data-testid="lightbox-zoom">
          {zoom ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />} {zoom ? 'Thu nhỏ' : 'Phóng to'}
        </button>
        <button type="button" onClick={() => setNode(null)} aria-label="Đóng" className="grid place-items-center w-9 h-9 rounded-full hover:opacity-80" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }} data-testid="lightbox-close"><X className="w-5 h-5" /></button>
      </div>
      <div className={`flex-1 min-h-0 overflow-auto flex ${zoom ? '' : 'items-center justify-center'} p-4 pt-0`}>
        <div ref={holder} onClick={(e) => { e.stopPropagation(); setZoom((z) => !z); }}
          className={`shrink-0 m-auto bg-white shadow-2xl rounded-sm ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
          style={{ width: w, aspectRatio: String(node.ratio) }} />
      </div>
      <p className="text-center text-[11px] pb-3 shrink-0" style={{ color: 'rgba(255,255,255,.6)' }}>Bấm hình để phóng to / thu nhỏ · Esc hoặc bấm nền để đóng</p>
    </div>
  );
}
