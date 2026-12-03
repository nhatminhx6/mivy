'use client';
// Studio Tem nhãn: điền chữ 1 lần → engine đẻ biến thể (bố cục × bảng màu × cặp font) → chọn → tải file in
// (SVG đúng mm, bleed 2mm + CutContour) hoặc gửi yêu cầu in. Render bằng Satori ngay trên trình duyệt.

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Download, FileCode2, Loader2, Shuffle } from 'lucide-react';
import {
  DEFAULT_CONTENT, FONT_PAIRS, LABEL_ICONS, LABEL_LAYOUTS, labelPrintSvg, loadPalettes, randomSpecs, renderLabel, svgDataUrl,
  type LabelContent, type LabelOut, type LabelSpec, type Palette,
} from '@/lib/label-templates';
import { downloadBlob } from '@/lib/html-export';
import { slugify } from '@/lib/image-utils';
import { CollapsibleSection } from '@/components/CollapsibleSection';
import { PageHeader } from '@/components/PageHeader';
import { PrintRequest } from '@/components/PrintRequest';
import { Mockup3DView, PreviewTabs, type Mockup3DHandle } from '@/components/Mockup3D';

const SIZES = [40, 50, 60, 80, 100];
const SUGGEST_N = 12;
const PAL_N = 24;

async function svgToBlob(svg: string, outW: number, type: 'image/png' | 'image/jpeg', bg?: string): Promise<Blob> {
  const im = new Image();
  im.src = svgDataUrl(svg);
  await im.decode();
  const c = document.createElement('canvas');
  c.width = outW; c.height = Math.round((outW * im.naturalHeight) / im.naturalWidth);
  const g = c.getContext('2d')!;
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  g.drawImage(im, 0, 0, c.width, c.height);
  return await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('canvas'))), type, 0.92));
}

export function LabelStudio({ modeSwitch }: { modeSwitch?: ReactNode }) {
  const [palettes, setPalettes] = useState<Palette[] | null>(null);
  const [content, setContent] = useState<LabelContent>(DEFAULT_CONTENT);
  const [spec, setSpec] = useState<Omit<LabelSpec, 'content'> | null>(null);
  const [out, setOut] = useState<LabelOut | null>(null);
  const [outKey, setOutKey] = useState('');
  const [suggest, setSuggest] = useState<{ spec: LabelSpec; url: string }[]>([]);
  const [suggestSeed, setSuggestSeed] = useState(0);
  const [layoutThumbs, setLayoutThumbs] = useState<Record<string, string>>({});
  const [palPage, setPalPage] = useState(0);
  const [busy, setBusy] = useState('');
  const [tab, setTab] = useState<'3d' | 'flat'>('3d');
  const outRef = useRef(out); outRef.current = out;
  const view3d = useRef<Mockup3DHandle | null>(null);
  // tem dán lên hũ thuỷ tinh + hộp kraft + 1 con rời — đúng hình cắt, đúng cỡ mm
  const build3d = () => import('@/lib/label-tag-3d').then((m) => m.labelTagBuilder({ out: outRef.current }));
  // hook cho QC/soi ảnh (chỉ bản dev): chụp 3D ở góc mặc định
  if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') {
    (window as unknown as { __lbSnap?: (w: number, h: number) => Promise<string> }).__lbSnap = async (w, h) => (await view3d.current!.snapshot(w, h)).toDataURL('image/jpeg', 0.9);
  }

  // bảng màu + mẫu khởi đầu
  useEffect(() => {
    loadPalettes().then((p) => {
      setPalettes(p);
      setSpec({ layout: 'ring', palette: p[Math.floor(p.length * 0.37)], fonts: 'playfair', icon: 'sparkles', sizeMm: 50 });
    });
  }, []);

  const full: LabelSpec | null = spec && { ...spec, content };
  const key = JSON.stringify(full);
  const set = (p: Partial<Omit<LabelSpec, 'content'>>) => setSpec((s) => (s ? { ...s, ...p } : s));

  // dựng tem chính (trễ nhẹ cho gõ chữ mượt)
  useEffect(() => {
    if (!full) return;
    let on = true;
    const t = setTimeout(async () => { const o = await renderLabel(full); if (on) { setOut(o); setOutKey(key); } }, 120);
    return () => { on = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // lưới gợi ý: đổi khi xáo hoặc sửa chữ
  useEffect(() => {
    if (!palettes || !spec) return;
    let on = true;
    const t = setTimeout(async () => {
      let s = suggestSeed * 9301 + 49297;
      const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      const specs = randomSpecs(SUGGEST_N, { content, icon: spec.icon, sizeMm: spec.sizeMm }, palettes, rnd);
      const res: { spec: LabelSpec; url: string }[] = [];
      for (const sp of specs) { res.push({ spec: sp, url: svgDataUrl((await renderLabel(sp)).svg) }); if (on) setSuggest([...res]); }
    }, 400);
    return () => { on = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [palettes, suggestSeed, JSON.stringify(content), spec?.icon]);

  // ảnh mẫu cho từng bố cục (theo màu + font đang chọn)
  const thumbKey = spec ? JSON.stringify([spec.palette.id, spec.fonts, spec.icon, content]) : '';
  useEffect(() => {
    if (!spec) return;
    let on = true;
    const t = setTimeout(async () => {
      const o: Record<string, string> = {};
      for (const L of LABEL_LAYOUTS) { o[L.id] = svgDataUrl((await renderLabel({ ...spec, content, layout: L.id })).svg); if (on) setLayoutThumbs({ ...o }); }
    }, 500);
    return () => { on = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thumbKey]);

  const palShown = useMemo(() => {
    if (!palettes) return [];
    const start = (palPage * PAL_N * 7) % palettes.length; // nhảy cóc để mỗi trang khác hẳn nhau
    return Array.from({ length: PAL_N }, (_, i) => palettes[(start + i * 37) % palettes.length]);
  }, [palettes, palPage]);

  const run = async (k: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(k);
    try { await fn(); } catch (e) { alert('Lỗi: ' + ((e as Error)?.message || e)); } finally { setBusy(''); }
  };
  const slug = slugify(`tem-${content.brand}-${content.name}`, 'tem-nhan');
  const sizeTag = out ? `${out.trimW}x${out.trimH}mm` : '';
  const printSvg = () => labelPrintSvg(out!, spec!.palette);
  const downloadPng = () => run('png', async () => { downloadBlob(await svgToBlob(out!.svg, 1400, 'image/png'), `${slug}.png`); });
  const downloadCut = () => run('cut', async () => { downloadBlob(new Blob([printSvg()], { type: 'image/svg+xml' }), `${slug}-${sizeTag}-file-in.svg`); });
  const makeFiles = async () => {
    if (!out) throw new Error('Chưa dựng xong, thử lại nhé.');
    // ảnh gửi xưởng = ảnh thành phẩm 3D (lỗi thì quay về ảnh phẳng)
    const flat = () => svgToBlob(out.svg, 900, 'image/jpeg', '#ffffff');
    const preview = view3d.current
      ? await view3d.current.snapshot(1200, 1200).then((c) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('snapshot'))), 'image/jpeg', 0.9))).catch(flat)
      : await flat();
    return { file: new Blob([printSvg()], { type: 'image/svg+xml' }), fileName: `${slug}-${sizeTag}-file-in.svg`, preview };
  };

  const chip = (on: boolean) => `rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${on ? 'border-indigo-400 bg-indigo-500/15 text-mv-fg' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`;
  const card = (on: boolean) => `rounded-xl border p-1.5 text-left transition-all ${on ? 'border-indigo-400 ring-2 ring-indigo-400/40' : 'border-mv-hair hover:border-mv-hair-strong'}`;
  const field = (k: keyof LabelContent, label: string, ph: string) => (
    <label className="block">
      <span className="mv-label block mb-1">{label}</span>
      <input className="mv-input" value={content[k]} placeholder={ph} maxLength={k === 'name' ? 28 : 32} onChange={(e) => setContent((c) => ({ ...c, [k]: e.target.value }))} data-testid={`lb-${k}`} />
    </label>
  );
  const curLayout = LABEL_LAYOUTS.find((l) => l.id === spec?.layout);

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Tem nhãn" sub="Điền tên sản phẩm một lần, Mivy đẻ ra hàng trăm kiểu tem — chọn cái ưng, tải file in chuẩn (bleed + đường cắt) hoặc gửi in luôn." actions={modeSwitch} />
      {!spec || !palettes ? (
        <div className="h-60 flex items-center justify-center gap-2 text-sm text-slate-400"><Loader2 className="w-4 h-4 animate-spin" /> Đang tải mẫu…</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] gap-6 items-start">
          <div className="space-y-4 min-w-0">
            <CollapsibleSection title="1 · Nội dung tem">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {field('brand', 'Thương hiệu', 'VD: Mộc Hương')}
                {field('name', 'Tên sản phẩm (chữ to)', 'VD: Nến Sả Chanh')}
                {field('info', 'Thông tin phụ', 'VD: 180g · Sáp đậu nành')}
                {field('tag', 'Khẩu hiệu ngắn', 'VD: Handmade')}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title={`2 · Gợi ý mẫu (${SUGGEST_N})`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="flex-1 min-w-[180px] text-[11px] text-slate-500">Mỗi lần xáo là một bộ bố cục × màu × font mới, theo đúng chữ của anh.</p>
                <button type="button" onClick={() => setSuggestSeed((x) => x + 1)} className="mv-btn mv-btn-ghost !text-xs shrink-0" data-testid="lb-shuffle"><Shuffle className="w-3.5 h-3.5" /> Xáo mẫu khác</button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-6 gap-2.5" data-testid="lb-suggest">
                {Array.from({ length: SUGGEST_N }, (_, i) => suggest[i]).map((s, i) => (
                  <button key={i} type="button" disabled={!s} onClick={() => s && setSpec({ layout: s.spec.layout, palette: s.spec.palette, fonts: s.spec.fonts, icon: s.spec.icon, sizeMm: spec.sizeMm })} className={card(false)}>
                    <div className="aspect-square rounded-lg bg-[#EEF1F6] grid place-items-center overflow-hidden p-1.5">
                      {s ? <img src={s.url} alt="" className="max-w-full max-h-full drop-shadow-sm" /> : <Loader2 className="w-4 h-4 animate-spin text-slate-400" />}
                    </div>
                  </button>
                ))}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title={`3 · Bố cục (${LABEL_LAYOUTS.length})`}>
              <div className="grid grid-cols-4 xl:grid-cols-8 gap-2" data-testid="lb-layouts">
                {LABEL_LAYOUTS.map((L) => (
                  <button key={L.id} type="button" onClick={() => set({ layout: L.id })} className={card(spec.layout === L.id)} title={L.name}>
                    <div className="aspect-square rounded-lg bg-[#EEF1F6] grid place-items-center overflow-hidden p-1">
                      {layoutThumbs[L.id] ? <img src={layoutThumbs[L.id]} alt="" className="max-w-full max-h-full" /> : <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />}
                    </div>
                    <div className="text-[10px] font-medium text-slate-300 mt-1 px-0.5 truncate">{L.name}</div>
                  </button>
                ))}
              </div>
              {curLayout?.icon && (
                <div className="mt-3">
                  <div className="mv-label mb-1.5">Hình 3D</div>
                  <div className="flex flex-wrap gap-1.5">
                    {LABEL_ICONS.map((id) => (
                      <button key={id} type="button" onClick={() => set({ icon: id })} title={id}
                        className={`w-10 h-10 rounded-lg border p-1 ${spec.icon === id ? 'border-mv-accent bg-mv-accent-soft' : 'border-transparent hover:border-mv-hair-strong'}`}>
                        <img src={`/illustrations/fluent3d/${id}.png`} alt="" className="w-full h-full object-contain" loading="lazy" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </CollapsibleSection>

            <CollapsibleSection title={`4 · Bảng màu (${palettes.length})`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="flex-1 min-w-[180px] text-[11px] text-slate-500">Chỉ giữ bảng màu chữ đọc rõ khi in, đã loại màu neon chói.</p>
                <button type="button" onClick={() => setPalPage((x) => x + 1)} className="mv-btn mv-btn-ghost !text-xs shrink-0" data-testid="lb-palmore"><Shuffle className="w-3.5 h-3.5" /> Màu khác</button>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-8 xl:grid-cols-12 gap-2" data-testid="lb-palettes">
                {[spec.palette, ...palShown.filter((p) => p.id !== spec.palette.id)].slice(0, PAL_N).map((p) => (
                  <button key={p.id} type="button" onClick={() => set({ palette: p })} aria-label="Bảng màu"
                    className={`aspect-square rounded-lg overflow-hidden border-2 flex flex-col ${spec.palette.id === p.id ? 'border-mv-accent scale-105' : 'border-mv-hair hover:border-mv-hair-strong'}`}>
                    <span className="flex-[2] grid place-items-center text-[13px] font-bold" style={{ background: p.bg, color: p.ink }}>Aa</span>
                    <span className="flex-1" style={{ background: p.acc }} />
                  </button>
                ))}
              </div>
            </CollapsibleSection>

            <CollapsibleSection title="5 · Font & kích thước">
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5" data-testid="lb-fonts">
                  {FONT_PAIRS.map((f) => <button key={f.id} type="button" onClick={() => set({ fonts: f.id })} className={chip(spec.fonts === f.id)}>{f.name}</button>)}
                </div>
                <div>
                  <div className="mv-label mb-1.5">Cạnh dài</div>
                  <div className="flex flex-wrap gap-1.5" data-testid="lb-sizes">
                    {SIZES.map((n) => <button key={n} type="button" onClick={() => set({ sizeMm: n })} className={chip(spec.sizeMm === n)}>{n / 10} cm</button>)}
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
            {tab === '3d' && out && (
              <Mockup3DView ref={view3d} build={build3d} rebuildKey={outKey} refitKey={`${out.trimW}x${out.trimH}`} debounce={250} className="rounded-xl aspect-square w-full" />
            )}
            <div className={`rounded-xl bg-[#EEF1F6] aspect-square grid place-items-center overflow-hidden p-6 ${tab === '3d' && out ? 'hidden' : ''}`} data-testid="lb-preview" data-ready={out && outKey === key ? 1 : 0}>
              {out ? <img src={svgDataUrl(out.svg)} alt="Tem nhãn" className="max-w-full max-h-full drop-shadow-md" /> : <Loader2 className="w-5 h-5 animate-spin text-slate-400" />}
            </div>
            <div className="text-[11px] text-slate-400 text-center" data-testid="lb-dims">
              {out && <>Thành phẩm {out.trimW} × {out.trimH} mm · {out.layout.name} · bleed 2mm</>}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={downloadPng} disabled={!out} className="mv-btn mv-btn-ghost !flex justify-center !py-2.5 !text-xs" data-testid="lb-png">
                {busy === 'png' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} Ảnh PNG
              </button>
              <button type="button" onClick={downloadCut} disabled={!out} className="mv-btn mv-btn-primary !flex justify-center !py-2.5 !text-xs" data-testid="lb-svg">
                {busy === 'cut' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileCode2 className="w-3.5 h-3.5" />} File in (SVG)
              </button>
            </div>
            {out && <PrintRequest product="sticker" title={`Tem nhãn ${out.trimW}×${out.trimH}mm · ${out.layout.name}`} design={{ label: { ...spec, palette: spec.palette.id, content } }} makeFiles={makeFiles} />}
            <p className="text-[11px] leading-relaxed text-slate-500">File in đúng mm, chữ đã chuyển thành nét (xưởng không cần font). 2 lớp: <b>In</b> (tràn lề 2mm) và <b>CutContour</b> (đường cắt, spot Magenta chuẩn RIP).</p>
          </div>
        </div>
      )}
    </div>
  );
}
