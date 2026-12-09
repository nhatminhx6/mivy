'use client';
// Tranh thư pháp sơn thuỷ: chọn tranh (tranh gen sẵn + tranh cổ public domain) → gõ câu thơ/câu chúc → chữ thư pháp
// cột dọc (hoặc dòng ngang) + lạc khoản + ấn son tự xếp vào khoảng trống của tranh → chọn khổ → tải file in / gửi yêu cầu in.

import { useRef, useState, type RefObject } from 'react';
import { Download, FileDown, Loader2, AlertTriangle } from 'lucide-react';
import {
  TP_ARTS, TP_CATS, TP_FONTS, TP_FONT_CSS, TP_INKS, ThuPhapSvg, defaultTPData, tpArt, tpDims, tpDpi, tpPrintDims, tpLand, tpSrc, tpThumb, tpWidths, useTPFonts,
  type TPArt, type TPData, type TPSeal, type TPSpec,
} from '@/lib/thuphap-engine';
import { selfContainedSvg, svgToCanvas, svgToPng } from '@/lib/svg-export';
import { downloadBlob } from '@/lib/html-export';
import { CollapsibleSection } from '@/components/CollapsibleSection';
import { PageHeader } from '@/components/PageHeader';
import { PrintRequest } from '@/components/PrintRequest';
import { useMauDeepLink } from '@/lib/use-mau-deeplink';

const FIRST: TPSpec = { art: TP_ARTS[0].id, widthCm: 120, font: 'kolker', ink: 'den', dir: 'doc', seal: 'am', showText: true, scale: 1, dx: 0, dy: 0 };
const SEALS: { id: TPSeal; name: string }[] = [
  { id: 'am', name: 'Ấn vuông đỏ' }, { id: 'duong', name: 'Ấn viền' }, { id: 'tron', name: 'Ấn tròn' }, { id: 'none', name: 'Không ấn' },
];
const PAGE = 24;
const TEMPLATES = TP_ARTS.map((a) => ({ id: a.id, name: a.name }));

// slug nhẹ (không kéo image-utils → thư viện tách nền nặng)
const slugify = (s: string, fb: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || fb;
const dpiFor = (maxMm: number, cap: number, maxPx: number) => Math.max(60, Math.min(cap, Math.floor((maxPx * 25.4) / maxMm)));
async function renderPrint(el: SVGSVGElement, wMm: number, hMm: number, dpi: number) {
  return svgToCanvas(await selfContainedSvg(el, TP_FONT_CSS, { outline: true }), Math.round((wMm / 25.4) * dpi), Math.round((hMm / 25.4) * dpi), '#ffffff');
}
async function printPdf(el: SVGSVGElement, wMm: number, hMm: number): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: [wMm, hMm], orientation: wMm >= hMm ? 'landscape' : 'portrait', compress: true });
  const c = await renderPrint(el, wMm, hMm, dpiFor(Math.max(wMm, hMm), 150, 8000));
  pdf.addImage(c.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, wMm, hMm, undefined, 'FAST');
  return pdf.output('blob');
}
const toBlob = (c: HTMLCanvasElement, type = 'image/jpeg', q = 0.9) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Không tạo được ảnh'))), type, q));

export default function ThuPhapPage() {
  const ready = useTPFonts();
  const [spec, setSpec] = useState<TPSpec>(FIRST);
  const [data, setData] = useState<TPData>(defaultTPData());
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [showPrint, setShowPrint] = useState(false);
  const [cat, setCat] = useState('all');
  const [orient, setOrient] = useState<'all' | 'land' | 'port'>('all');
  const [limit, setLimit] = useState(PAGE);
  const shown = TP_ARTS.filter((a) => (cat === 'all' || a.cat === cat) && (orient === 'all' || (orient === 'land') === tpLand(a)));
  const faceRef = useRef<HTMLDivElement | null>(null);
  const printRef = useRef<HTMLDivElement | null>(null);

  const set = (p: Partial<TPSpec>) => setSpec((s) => ({ ...s, ...p }));
  const setField = (k: keyof TPData, v: string) => { setDirty(true); setData((d) => ({ ...d, [k]: v })); };
  const pickArt = (a: TPArt) => {
    set({ art: a.id, dx: 0, dy: 0, scale: 1, showText: true });
    if (!dirty) setData((d) => ({ ...d, ...a.text }));
  };
  useMauDeepLink(TEMPLATES, (t) => pickArt(tpArt(t.id)));

  const art = tpArt(spec.art);
  const dims = tpDims(spec);
  const pd = tpPrintDims(spec);
  const dpi = tpDpi(spec);
  const slug = slugify(`tranh-thu-phap-${data.title || art.name}`, 'tranh-thu-phap');
  const pdfName = `${slug}-${dims.name}cm-file-in.pdf`;
  const chip = (on: boolean) => `rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${on ? 'border-indigo-400 bg-indigo-500/15 text-mv-fg' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`;

  const run = async (key: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(key);
    try { await fn(); } catch (e) { alert('Lỗi tạo file: ' + ((e as Error)?.message || e)); } finally { setBusy(''); }
  };
  const svgOf = (r: RefObject<HTMLDivElement | null>) => {
    const el = r.current?.querySelector('svg') as SVGSVGElement | null;
    if (!el) throw new Error('Chưa dựng xong tranh, thử lại nhé.');
    return el;
  };
  const downloadPdf = () => run('pdf', async () => downloadBlob(await printPdf(svgOf(printRef), pd.wMm, pd.hMm), pdfName));
  const downloadJpg = () => run('jpg', async () => {
    const c = await renderPrint(svgOf(printRef), pd.wMm, pd.hMm, dpiFor(Math.max(pd.wMm, pd.hMm), 150, 7000));
    downloadBlob(await toBlob(c, 'image/jpeg', 0.93), `${slug}-${dims.name}cm-file-in.jpg`);
  });
  const downloadShot = () => run('shot', async () => downloadBlob(await svgToPng(svgOf(faceRef), TP_FONT_CSS, 2000), `${slug}-xem-truoc.png`));
  const makeFiles = async () => {
    const [file, preview] = await Promise.all([printPdf(svgOf(printRef), pd.wMm, pd.hMm), svgToPng(svgOf(faceRef), TP_FONT_CSS, 1200)]);
    return { file, fileName: pdfName, preview };
  };
  const orderTitle = `Tranh thư pháp ${dims.name}cm · ${art.name}`;
  const lowDpi = dpi < 70;

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Tranh thư pháp sơn thuỷ" sub="Chọn tranh sơn thuỷ thuỷ mặc, gõ câu thơ hay lời chúc — chữ thư pháp, lạc khoản và ấn son tự xếp vào khoảng trống của tranh. In lụa, giấy mỹ thuật hoặc canvas, đóng khung treo phòng khách." />

      {!ready ? (
        <div className="h-60 flex items-center justify-center gap-2 text-sm text-slate-400"><Loader2 className="w-4 h-4 animate-spin" /> Đang tải font thư pháp…</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] gap-6 items-start">
          <div className="space-y-4 min-w-0">
            <CollapsibleSection title={`1 · Chọn tranh (${TP_ARTS.length} mẫu)`}>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5" data-testid="tp-cats">
                  {[{ id: 'all', name: 'Tất cả' }, ...TP_CATS].map((c) => {
                    const n = c.id === 'all' ? TP_ARTS.length : TP_ARTS.filter((a) => a.cat === c.id).length;
                    if (!n) return null;
                    return <button key={c.id} type="button" onClick={() => { setCat(c.id); setLimit(PAGE); }} className={chip(cat === c.id)}>{c.name} <span className="opacity-60">{n}</span></button>;
                  })}
                </div>
                <div className="flex gap-1.5" data-testid="tp-orient">
                  {([['all', 'Mọi chiều'], ['land', 'Tranh ngang'], ['port', 'Tranh dọc']] as const).map(([k, n]) => <button key={k} type="button" onClick={() => { setOrient(k); setLimit(PAGE); }} className={chip(orient === k)}>{n}</button>)}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
                  {shown.slice(0, limit).map((a) => {
                    const on = spec.art === a.id;
                    return (
                      <button key={a.id} type="button" onClick={() => pickArt(a)} data-testid="tp-tpl" data-art={a.id} title={a.title || a.name}
                        className={`rounded-xl border p-1.5 text-left transition-all ${on ? 'border-indigo-400 ring-2 ring-indigo-400/40' : 'border-mv-hair hover:border-mv-hair-strong'}`}>
                        <div className="rounded-md overflow-hidden bg-[#EDE6DA] aspect-[4/3] grid place-items-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={tpThumb(a)} alt={a.name} loading="lazy" className="max-w-full max-h-full object-contain" />
                        </div>
                        <div className="text-[11px] font-medium text-slate-300 mt-1.5 px-0.5 truncate">{a.name}</div>
                      </button>
                    );
                  })}
                </div>
                {shown.length > limit && (
                  <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="mv-btn mv-btn-ghost w-full !justify-center !text-xs" data-testid="tp-more">Xem thêm ({shown.length - limit} mẫu)</button>
                )}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title="2 · Chữ thư pháp">
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input type="checkbox" checked={spec.showText} onChange={(e) => set({ showText: e.target.checked })} data-testid="tp-show-text" /> Đề chữ lên tranh
                </label>
                {spec.showText && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1"><span className="text-xs font-medium text-slate-400">Tựa đề (chữ to)</span>
                      <input className="mv-input" value={data.title} onChange={(e) => setField('title', e.target.value)} placeholder="Non nước hữu tình" data-testid="tp-field-title" /></label>
                    <label className="space-y-1"><span className="text-xs font-medium text-slate-400">Lạc khoản (năm · người đề)</span>
                      <input className="mv-input" value={data.sign} onChange={(e) => setField('sign', e.target.value)} placeholder="Xuân Bính Ngọ 2026" data-testid="tp-field-sign" /></label>
                    <label className="space-y-1 sm:col-span-2"><span className="text-xs font-medium text-slate-400">Câu thơ / lời chúc (mỗi dòng 1 câu)</span>
                      <textarea className="mv-input min-h-[72px]" value={data.poem} onChange={(e) => setField('poem', e.target.value)} placeholder={'Thuận buồm xuôi gió\nVạn sự hanh thông'} data-testid="tp-field-poem" /></label>
                    <label className="space-y-1"><span className="text-xs font-medium text-slate-400">Chữ trong ấn (1–4 chữ)</span>
                      <input className="mv-input" value={data.sealText} onChange={(e) => setField('sealText', e.target.value)} placeholder="An Lạc" data-testid="tp-field-seal" /></label>
                  </div>
                )}
                {spec.showText && (
                  <>
                    <div className="space-y-1.5">
                      <div className="text-xs font-medium text-slate-400">Cách viết</div>
                      <div className="flex gap-1.5" data-testid="tp-dir">
                        <button type="button" onClick={() => set({ dir: 'doc' })} className={chip(spec.dir === 'doc')}>Cột dọc (kiểu cổ)</button>
                        <button type="button" onClick={() => set({ dir: 'ngang' })} className={chip(spec.dir === 'ngang')}>Dòng ngang</button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-xs font-medium text-slate-400">Kiểu chữ</div>
                      <div className="flex flex-wrap gap-1.5" data-testid="tp-fonts">
                        {TP_FONTS.map((f) => <button key={f.id} type="button" onClick={() => set({ font: f.id })} className={chip(spec.font === f.id)} style={{ fontFamily: `"${f.family}"`, fontSize: 15 }}>{f.name}</button>)}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-6">
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-slate-400">Màu mực</div>
                        <div className="flex gap-1.5" data-testid="tp-inks">
                          {TP_INKS.map((i) => <button key={i.id} type="button" onClick={() => set({ ink: i.id })} className={`${chip(spec.ink === i.id)} inline-flex items-center gap-1.5`}><span className="w-3 h-3 rounded-full" style={{ background: i.c }} />{i.name}</button>)}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-slate-400">Ấn son</div>
                        <div className="flex flex-wrap gap-1.5" data-testid="tp-seals">
                          {SEALS.map((s) => <button key={s.id} type="button" onClick={() => set({ seal: s.id })} className={chip(spec.seal === s.id)}>{s.name}</button>)}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-[11px] text-slate-400">
                      <label className="space-y-0.5">Cỡ chữ<input type="range" min={0.5} max={1} step={0.02} value={spec.scale} onChange={(e) => set({ scale: +e.target.value })} className="w-full" data-testid="tp-scale" /></label>
                      <label className="space-y-0.5">Dời ngang<input type="range" min={-0.5} max={0.5} step={0.01} value={spec.dx} onChange={(e) => set({ dx: +e.target.value })} className="w-full" data-testid="tp-dx" /></label>
                      <label className="space-y-0.5">Dời dọc<input type="range" min={-0.1} max={0.6} step={0.01} value={spec.dy} onChange={(e) => set({ dy: +e.target.value })} className="w-full" data-testid="tp-dy" /></label>
                    </div>
                  </>
                )}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title="3 · Khổ tranh">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-400">Chiều ngang (chiều cao theo đúng tỉ lệ tranh)</div>
                <div className="flex flex-wrap gap-1.5" data-testid="tp-sizes">
                  {tpWidths(art).map((w) => { const d = tpDims({ ...spec, widthCm: w }); return <button key={w} type="button" onClick={() => set({ widthCm: w })} className={chip(dims.name === d.name)}>{d.name} cm</button>; })}
                </div>
                {lowDpi && (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800 flex gap-2 mt-2" data-testid="tp-dpi-warn">
                    <AlertTriangle className="w-4 h-4 shrink-0" /> Tranh này in khổ {dims.name} cm chỉ đạt ~{dpi} dpi — nhìn gần sẽ hơi mềm nét. Nên chọn khổ nhỏ hơn.
                  </div>
                )}
              </div>
            </CollapsibleSection>
          </div>

          {/* Xem trước ghim */}
          <div className="lg:sticky lg:top-4 self-start glass-card p-4 rounded-2xl space-y-3 hover:!transform-none border border-indigo-500/40 ring-1 ring-indigo-500/25 bg-indigo-500/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-mv-fg">Xem trước</span>
              <div className="flex gap-1.5 text-[11px]">
                <button type="button" onClick={() => setShowPrint(false)} className={chip(!showPrint)}>Treo tường</button>
                <button type="button" onClick={() => setShowPrint(true)} className={chip(showPrint)} data-testid="tp-show-print">File in</button>
              </div>
            </div>
            {!showPrint ? (
              <div className="rounded-lg bg-[linear-gradient(180deg,#E9E3D8,#DCD4C6)] px-5 py-8" data-testid="tp-face">
                <div className="p-[6px] bg-[#2A211B] shadow-[0_14px_28px_-10px_rgba(0,0,0,0.55)] rounded-[2px]">
                  <div ref={faceRef} style={{ aspectRatio: `${dims.W} / ${dims.H}` }}>
                    <ThuPhapSvg spec={spec} data={data} style={{ width: '100%', height: '100%', display: 'block' }} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-md overflow-hidden border border-mv-hair bg-white"><ThuPhapSvg spec={spec} data={data} mode="print" style={{ width: '100%', display: 'block' }} /></div>
            )}
            <div className="text-[11px] text-slate-400 text-center">{dims.name} cm · file in {Math.round(pd.wMm / 10)}×{Math.round(pd.hMm / 10)} cm (có lề xén 3mm) · ~{dpi} dpi</div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button type="button" onClick={downloadShot} className="mv-btn mv-btn-ghost !flex justify-center !py-2.5 !text-xs" data-testid="tp-shot">
                {busy === 'shot' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} Ảnh xem
              </button>
              <button type="button" onClick={downloadPdf} className="mv-btn mv-btn-primary !flex justify-center !py-2.5 !text-xs" data-testid="tp-pdf">
                {busy === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />} PDF in
              </button>
              <button type="button" onClick={downloadJpg} className="mv-btn mv-btn-ghost !flex justify-center !py-2.5 !text-xs" data-testid="tp-jpg">
                {busy === 'jpg' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />} Ảnh file in
              </button>
            </div>
            <PrintRequest product="thuphap" title={orderTitle} defaultMaterial="In lụa / giấy mỹ thuật + khung gỗ" design={{ spec, data, art: { id: art.id, title: art.title || art.name, credit: art.credit, full: art.full || null } }} makeFiles={makeFiles} />
            <p className="text-[11px] leading-relaxed text-slate-500">
              Chữ được chuyển thành nét vẽ trong file in (xưởng không cần cài font).{art.credit ? ` Tranh nền: ${art.credit}${art.title ? ` — “${art.title}”` : ''}, tranh cổ hết bản quyền.` : ''}
            </p>
          </div>
        </div>
      )}

      {/* bản ẩn: file in dùng ảnh nét cao */}
      {ready && (
        <div aria-hidden style={{ position: 'fixed', left: -100000, top: 0, width: 800, pointerEvents: 'none' }}>
          <div ref={printRef} data-testid="tp-print"><ThuPhapSvg spec={spec} data={data} mode="print" hd style={{ width: '100%', display: 'block' }} /></div>
        </div>
      )}
      <link rel="preload" as="image" href={tpSrc(art, true)} />
    </div>
  );
}
