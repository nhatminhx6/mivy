'use client';
// Thiệp in (cưới, sinh nhật): chọn mẫu → điền nội dung → đổi màu/font/khổ → tải PNG hoặc file in PDF
// (300dpi, lề xén 3mm, vạch cắt) đưa thẳng cho xưởng. Mẫu = bố cục × màu × font, render code 100%.

import { useEffect, useRef, useState } from 'react';
import { Box, Download, FileDown, Loader2, Scissors, Upload, X } from 'lucide-react';
import {
  CARD_BLEED_MM, CARD_FIELDS, CARD_PHOTO_LAYOUTS, MULTI_PHOTO, artList, artSrc, CARD_FONT_CSS, CARD_KINDS, CARD_LAYOUTS, CARD_SIZES, CARD_TEMPLATES, WEDDING_STYLES, BIRTHDAY_STYLES, CardSvg, NAME_FONTS, CARD_FIRST, cardSlugBase,
  cardSize, defaultCardData, palettesFor, useCardFonts, type CardData, type CardKind, type CardSpec,
} from '@/lib/card-engine';
import { lunarLine } from '@/lib/lunar';
import { svgFileBlob, svgToJpeg, svgToPng, svgToPrintPdf } from '@/lib/svg-export';
import { downloadBlob } from '@/lib/html-export';
import { cutoutImage, scaleImage, slugify } from '@/lib/image-utils';
import { CollapsibleSection } from '@/components/CollapsibleSection';
import { PageHeader } from '@/components/PageHeader';
import { PrintRequest } from '@/components/PrintRequest';
import { Mockup3DView, PreviewTabs, type Mockup3DHandle } from '@/components/Mockup3D';

const FIRST = CARD_FIRST;

export default function CardsPage() {
  const ready = useCardFonts();
  const [spec, setSpec] = useState<CardSpec>(FIRST.wedding);
  const [datas, setDatas] = useState<Record<CardKind, CardData>>(() => Object.fromEntries(CARD_KINDS.map((k) => [k.id, defaultCardData(k.id)])) as Record<CardKind, CardData>);
  const [busy, setBusy] = useState('');
  const previewRef = useRef<HTMLDivElement | null>(null);
  const printRef = useRef<HTMLDivElement | null>(null);
  const view3d = useRef<Mockup3DHandle | null>(null);
  const [tab, setTab] = useState<'3d' | 'flat'>('flat');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const file2Ref = useRef<HTMLInputElement | null>(null);
  const slotRef = useRef('photo2');

  // ?kind=birthday mở thẳng thiệp sinh nhật
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get('kind') as CardKind | null;
    if (k && FIRST[k]) setSpec(FIRST[k]);
  }, []);

  const kind = spec.kind;
  const data = datas[kind];
  const set = (p: Partial<CardSpec>) => setSpec((s) => ({ ...s, ...p }));
  const setField = (key: string, v: string) => setDatas((ds) => {
    const d = { ...ds[kind], [key]: v };
    if (key === 'date' && kind === 'wedding') d.lunar = lunarLine(v);
    return { ...ds, [kind]: d };
  });
  const pickKind = (k: CardKind) => setSpec((s) => ({ ...FIRST[k], size: k === s.kind ? s.size : FIRST[k].size }));
  const [style, setStyle] = useState('all');
  const styleList = kind === 'wedding' ? WEDDING_STYLES : kind === 'birthday' ? BIRTHDAY_STYLES : [];
  const styleLayouts = styleList.find((x) => x.id === style)?.layouts;
  const templates = CARD_TEMPLATES.filter((t) => t.spec.kind === kind && (!styleLayouts || styleLayouts.includes(t.spec.layout)));
  const sz = cardSize(spec.size);
  const slug = slugify(cardSlugBase(kind, data), 'thiep');

  const run = async (key: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(key);
    try { await fn(); } catch (e) { alert('Lỗi tạo file: ' + ((e as Error)?.message || e)); } finally { setBusy(''); }
  };
  const downloadPng = () => run('png', async () => {
    const el = previewRef.current?.querySelector('svg'); if (!el) return;
    downloadBlob(await svgToPng(el, CARD_FONT_CSS, 2000), `${slug}.png`);
  });
  const downloadPdf = () => run('pdf', async () => {
    const el = printRef.current?.querySelector('svg'); if (!el) return;
    downloadBlob(await svgToPrintPdf(el, CARD_FONT_CSS, sz, CARD_BLEED_MM), `${slug}-${sz.id}cm-file-in.pdf`);
  });
  // File vector cho xưởng mở bằng AI/Corel: chữ đã outline (text→path) nên không cần font ở xưởng
  const downloadSvg = () => run('svg', async () => {
    const el = printRef.current?.querySelector('svg'); if (!el) return;
    downloadBlob(await svgFileBlob(el, CARD_FONT_CSS), `${slug}-${sz.id}cm-file-in.svg`);
  });

  // file gửi kèm đơn in: PDF in (có lề xén) + ảnh xem trước
  const makeFiles = async () => {
    const pdfEl = printRef.current?.querySelector('svg'), pvEl = previewRef.current?.querySelector('svg');
    if (!pdfEl || !pvEl) throw new Error('Chưa dựng xong thiệp, thử lại nhé.');
    const toJpeg = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Không tạo được ảnh'))), 'image/jpeg', 0.9));
    const preview3d = () => view3d.current ? view3d.current.snapshot(1200, 900).then(toJpeg) : Promise.reject(new Error('no 3d'));
    const [file, preview] = await Promise.all([
      svgToPrintPdf(pdfEl, CARD_FONT_CSS, sz, CARD_BLEED_MM),
      preview3d().catch(() => svgToJpeg(pvEl, CARD_FONT_CSS, 900)),
    ]);
    return { file, fileName: `${slug}-${sz.id}cm-file-in.pdf`, preview };
  };
  // 3D: thiệp cưới rút hé từ phong bì + dấu sáp; sinh nhật dựng đế gỗ + confetti
  const pal = palettesFor(kind).find((p) => p.id === spec.palette) || palettesFor(kind)[0];
  const ini = (n?: string) => (n || '').trim().split(/\s+/).pop()?.charAt(0).toUpperCase() || '';
  const initials = kind === 'wedding' ? [ini(data.groom), ini(data.bride)].filter(Boolean).join('&') || '♥' : ini(data.name);
  const build3d = () => import('@/lib/cards-3d').then((m) => m.cardsBuilder({
    el: previewRef.current?.querySelector('svg') as SVGSVGElement | null, wMm: sz.wMm, hMm: sz.hMm, kind,
    pal: { bg: pal.bg, panel: pal.panel, ink: pal.ink, accent: pal.accent, dark: pal.dark, extra: pal.extra }, initials, fontCss: CARD_FONT_CSS,
  }));
  const download3d = () => run('3d', async () => {
    if (!view3d.current) return;
    const c = await view3d.current.snapshot(1600, 1200, { watermark: true });
    const b = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));
    if (b) downloadBlob(b, `${slug}-3d.png`);
  });
  // dev: QC chụp 3D lớn ở góc mặc định
  if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') (window as unknown as { __cdSnap?: (w: number, h: number) => Promise<string> }).__cdSnap = async (w, h) => (await view3d.current!.snapshot(w, h)).toDataURL('image/png');

  // ảnh cưới của khách: thu nhỏ trong trình duyệt, tách nền tuỳ chọn (không gửi server)
  const onPhoto = (f?: File | null) => f && run('up', async () => setField('photo', await scaleImage(f, 1600)));
  const removeBg = () => data.photo && run('bg', async () => setField('photo', await cutoutImage(data.photo)));

  const orderTitle = `${CARD_KINDS.find((k) => k.id === kind)?.name} ${sz.name} · ${CARD_LAYOUTS.find((l) => l.id === spec.layout)?.name}`;

  const chip = (on: boolean) => `rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${on ? 'border-indigo-400 bg-indigo-500/15 text-mv-fg' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`;

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Thiệp" sub="Thiệp cưới, thiệp sinh nhật — chọn mẫu, điền thông tin, tải file in chuẩn (300dpi, lề xén, vạch cắt) gửi thẳng xưởng in." />

      <div className="mv-seg mb-5 max-w-2xl" role="tablist">
        {CARD_KINDS.map((k) => (
          <button key={k.id} type="button" onClick={() => pickKind(k.id)} data-active={kind === k.id} className="mv-seg-btn flex-1" data-testid="card-kind">{k.name}</button>
        ))}
      </div>

      {!ready ? (
        <div className="h-60 flex items-center justify-center gap-2 text-sm text-slate-400"><Loader2 className="w-4 h-4 animate-spin" /> Đang tải font…</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] gap-6 items-start">
          <div className="space-y-4 min-w-0">
            <CollapsibleSection title={`1 · Chọn mẫu (${templates.length})`}>
              {styleList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3" data-testid="card-styles">
                  {[{ id: 'all', name: 'Tất cả' }, ...styleList].map((x) => (
                    <button key={x.id} type="button" onClick={() => setStyle(x.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${style === x.id ? 'bg-indigo-500 text-white border-indigo-500' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`}>{x.name}</button>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
                {templates.map((t) => {
                  const on = spec.layout === t.spec.layout && spec.palette === t.spec.palette && spec.font === t.spec.font;
                  return (
                    <button key={t.id} type="button" onClick={() => { set(t.spec); if (t.art && !data.photo) setField('art', t.art); }} data-testid="card-tpl"
                      className={`rounded-xl border p-1.5 text-left transition-all ${on ? 'border-indigo-400 ring-2 ring-indigo-400/40' : 'border-mv-hair hover:border-mv-hair-strong'}`}>
                      <div className="rounded-lg overflow-hidden bg-ink/[0.04] shadow-sm" style={{ aspectRatio: `${sz.wMm} / ${sz.hMm}` }}>
                        <CardSvg spec={{ ...t.spec, size: spec.size }} data={t.art && !data.photo ? { ...data, art: t.art } : data} style={{ width: '100%', height: '100%', display: 'block' }} />
                      </div>
                      <div className="text-[11px] font-medium text-slate-300 mt-1.5 px-0.5 truncate">{t.name}</div>
                    </button>
                  );
                })}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title="2 · Nội dung">
              <div className="grid grid-cols-2 gap-3">
                {CARD_FIELDS[kind].map((f) => (
                  <label key={f.key} className={`block ${f.half ? 'col-span-2 sm:col-span-1' : 'col-span-2'}`}>
                    <span className="mv-label block mb-1.5">{f.label}{f.hint && <span className="normal-case font-normal text-slate-500"> · {f.hint}</span>}</span>
                    {f.type === 'multiline' ? (
                      <textarea className="mv-input min-h-[68px]" rows={3} value={data[f.key] || ''} onChange={(e) => setField(f.key, e.target.value)} placeholder={f.ph} data-testid={`card-${f.key}`} />
                    ) : (
                      <input className="mv-input" type={f.type === 'date' || f.type === 'time' ? f.type : 'text'} value={data[f.key] || ''} onChange={(e) => setField(f.key, e.target.value)} placeholder={f.ph} data-testid={`card-${f.key}`} />
                    )}
                  </label>
                ))}
              </div>
            </CollapsibleSection>

            {CARD_PHOTO_LAYOUTS.has(spec.layout) && (
              <CollapsibleSection title={kind === 'wedding' ? 'Hình cô dâu chú rể' : 'Ảnh / hình'}>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} data-testid="card-photo-file" />
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2" data-testid="card-art">
                  <button type="button" onClick={() => fileRef.current?.click()} title="Tải ảnh của mình"
                    className={`aspect-square rounded-lg border-2 border-dashed grid place-items-center text-[10px] text-slate-400 text-center p-1 ${data.photo ? 'border-mv-accent bg-mv-accent-soft' : 'border-mv-hair hover:border-mv-hair-strong'}`}>
                    {data.photo ? <img src={data.photo} alt="" className="w-full h-full object-cover rounded" /> : busy === 'up' ? <Loader2 className="w-4 h-4 animate-spin" /> : <span className="grid place-items-center gap-1"><Upload className="w-4 h-4" />Ảnh của mình</span>}
                  </button>
                  {artList(kind).map((a) => {
                    const on = !data.photo && (artList(kind).some((x) => x.id === data.art) ? data.art : artList(kind)[0].id) === a.id;
                    return (
                      <button key={a.id} type="button" onClick={() => { setField('photo', ''); setField('art', a.id); }} title={a.name}
                        className={`aspect-square rounded-lg border p-1 bg-white ${on ? 'border-mv-accent ring-2 ring-indigo-400/40' : 'border-mv-hair hover:border-mv-hair-strong'}`}>
                        <img src={artSrc(kind, a.id)} alt={a.name} className="w-full h-full object-contain" loading="lazy" />
                      </button>
                    );
                  })}
                </div>
                {data.photo && (
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <button type="button" onClick={removeBg} className="mv-btn mv-btn-ghost !text-xs" data-testid="card-photo-bg">{busy === 'bg' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Scissors className="w-3.5 h-3.5" />} Tách nền</button>
                    <button type="button" onClick={() => setField('photo', '')} className="mv-btn mv-btn-ghost !text-xs"><X className="w-3.5 h-3.5" /> Dùng hình mẫu</button>
                  </div>
                )}
                {MULTI_PHOTO[spec.layout] > 1 && (
                  <div className="mt-3">
                    <span className="mv-label block mb-1.5">Ảnh 2, ảnh 3 (để trống = dùng hình mẫu khác)</span>
                    <input ref={file2Ref} type="file" accept="image/*" className="hidden" data-testid="card-photo2-file"
                      onChange={(e) => { const f = e.target.files?.[0]; const k = slotRef.current; if (f) run('up', async () => setField(k, await scaleImage(f, 1600))); e.target.value = ''; }} />
                    <div className="flex gap-2">
                      {Array.from({ length: MULTI_PHOTO[spec.layout] - 1 }, (_, i) => `photo${i + 2}`).map((k, i) => (
                        <div key={k} className="relative w-20">
                          <button type="button" onClick={() => { slotRef.current = k; file2Ref.current?.click(); }} data-testid={`card-${k}`}
                            className={`w-20 aspect-square rounded-lg border-2 border-dashed grid place-items-center text-[10px] text-slate-400 ${data[k] ? 'border-mv-accent' : 'border-mv-hair hover:border-mv-hair-strong'}`}>
                            {data[k] ? <img src={data[k]} alt="" className="w-full h-full object-cover rounded" /> : <span className="grid place-items-center gap-1"><Upload className="w-4 h-4" />Ảnh {i + 2}</span>}
                          </button>
                          {data[k] && <button type="button" onClick={() => setField(k, '')} title="Bỏ ảnh" className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white border border-mv-hair grid place-items-center"><X className="w-3 h-3" /></button>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <p className="text-[11px] text-slate-500 mt-2">Ảnh xử lý ngay trên máy, không tải lên server. Mẫu <b>Hình cô dâu chú rể</b> đẹp nhất khi ảnh đã tách nền.</p>
              </CollapsibleSection>
            )}

            <CollapsibleSection title="3 · Màu, font & khổ">
              <div className="space-y-4">
                <div>
                  <div className="mv-label mb-1.5">Bảng màu</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" data-testid="card-palettes">
                    {palettesFor(kind).map((p) => (
                      <button key={p.id} type="button" onClick={() => set({ palette: p.id })} className={`flex items-center gap-2 ${chip(spec.palette === p.id)}`}>
                        <span className="relative w-6 h-6 rounded-full shrink-0 border border-mv-hair" style={{ background: p.bg }}>
                          <span className="absolute inset-[5px] rounded-full" style={{ background: p.accent }} />
                        </span>
                        <span className="truncate">{p.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mv-label mb-1.5">Font tên</div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5" data-testid="card-fonts">
                    {NAME_FONTS.map((f) => (
                      <button key={f.id} type="button" onClick={() => set({ font: f.id })} className={`${chip(spec.font === f.id)} !py-2 truncate`}
                        style={{ fontFamily: `"${f.family}"`, fontWeight: f.weight, fontSize: f.script ? 18 : 14 }}>
                        {kind === 'wedding' ? (data.bride || 'Thu Hà') : (data.name || 'Bảo Anh')}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mv-label mb-1.5">Khổ thiệp</div>
                  <div className="flex flex-wrap gap-1.5">
                    {CARD_SIZES.map((s) => <button key={s.id} type="button" onClick={() => set({ size: s.id })} className={chip(spec.size === s.id)} data-testid="card-size">{s.name}</button>)}
                  </div>
                </div>
              </div>
            </CollapsibleSection>
          </div>

          {/* Xem trước ghim + tải */}
          <div className="lg:sticky lg:top-4 self-start glass-card p-4 rounded-2xl space-y-3 hover:!transform-none border border-indigo-500/40 ring-1 ring-indigo-500/25 bg-indigo-500/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-mv-fg">Xem trước</span>
              <PreviewTabs value={tab} onChange={setTab} />
            </div>
            <Mockup3DView hidden={tab !== '3d'} ref={view3d} build={build3d} rebuildKey={JSON.stringify([spec, data])} refitKey={`${kind}|${spec.size}`} debounce={400} className="rounded-lg aspect-[4/3] w-full" />
            <div ref={previewRef} className={`mx-auto rounded-lg overflow-hidden shadow-[0_10px_30px_-10px_rgba(15,23,42,0.35)] ${tab === '3d' ? 'hidden' : ''}`} style={{ maxWidth: Math.round(380 * Math.min(1, sz.wMm / sz.hMm) * 1.2) }} data-testid="card-preview">
              <CardSvg spec={spec} data={data} style={{ width: '100%', display: 'block' }} />
            </div>
            <div className="text-[11px] text-slate-400 text-center">{sz.name} · in 300dpi · lề xén {CARD_BLEED_MM}mm mỗi cạnh</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <button type="button" onClick={download3d} disabled={tab !== '3d'} className="mv-btn mv-btn-ghost !flex justify-center !py-2.5 !text-xs disabled:opacity-40" data-testid="card-3d" title="Ảnh thành phẩm 3D (mở tab Thành phẩm 3D)">
                {busy === '3d' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Box className="w-3.5 h-3.5" />} Ảnh 3D
              </button>
              <button type="button" onClick={downloadPng} className="mv-btn mv-btn-ghost !flex justify-center !py-2.5 !text-xs" data-testid="card-png">
                {busy === 'png' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} PNG
              </button>
              <button type="button" onClick={downloadPdf} className="mv-btn mv-btn-primary !flex justify-center !py-2.5 !text-xs" data-testid="card-pdf">
                {busy === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />} PDF in
              </button>
              <button type="button" onClick={downloadSvg} className="mv-btn mv-btn-ghost !flex justify-center !py-2.5 !text-xs" data-testid="card-svg" title="File vector, chữ đã outline — xưởng mở bằng AI/Corel, không cần font">
                {busy === 'svg' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />} SVG vector
              </button>
            </div>
            <PrintRequest product="card" title={orderTitle} design={{ spec, data }} makeFiles={makeFiles} />
            <p className="text-[11px] leading-relaxed text-slate-500">Tự in: tải file in đúng khổ thật, nền tràn ra lề xén và có vạch cắt 4 góc — xưởng in thẳng. Hoặc gửi yêu cầu, Mivy in + giao tận nơi (TP.HCM).</p>
          </div>
        </div>
      )}

      {/* bản có lề xén (ẩn) để xuất PDF */}
      {ready && (
        <div ref={printRef} aria-hidden style={{ position: 'fixed', left: -100000, top: 0, width: 600, pointerEvents: 'none' }}>
          <CardSvg spec={spec} data={data} bleed style={{ width: '100%', display: 'block' }} />
        </div>
      )}
    </div>
  );
}
