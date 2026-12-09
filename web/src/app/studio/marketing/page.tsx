'use client';

import { useEffect, useRef, useState } from 'react';
import { CollapsibleSection } from '@/components/CollapsibleSection';
import { createPortal } from 'react-dom';
import { Sparkles, Download, Copy, FileText, RefreshCw, Upload, Check, Layers, Image as ImageIcon, Maximize2, Eye, X, ChevronLeft, ChevronRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { AssetInfo, AspectRatio, IndustryId, MarketingState, PosterKind, ThemeId, OutputLanguage, FactItem } from '@/types';
import { POSTER_THEMES, drawIndustryPoster, ensurePosterFontsReady } from '@/lib/design-engine';
import { marketingZip } from '@/lib/marketing-zip';
import { balancedPages, resolveStorySource, clampStoryPageInState, normalizePointList } from '@/lib/balanced-pages';
import { IndustryForm } from '@/components/marketing/IndustryForm';
import { makeIndustryCopy } from '@/lib/industry-concepts';
import { STICKER_PRESETS, getPreset, findStickerPlace, measureTextBlocks, type StickerPlace } from '@/lib/sticker-engine';
import { SEASON_PRESETS, getSeason } from '@/lib/season-engine';
import { SEASON_MOTIFS, SEASON_VARIANTS, motifIconSvg, seasonMotifOf } from '@/lib/season-decor';
import { FONT_PRESETS } from '@/lib/brand-presets';
import { StickerCorner } from '@/types';
import { CATEGORIES } from '@/lib/template-catalog';
import { CATEGORY_SAMPLES } from '@/lib/category-samples';
import { loadBrand } from '@/lib/brand-presets';
import { DraftController } from '@/lib/draft-controller';
import { PageHeader } from '@/components/PageHeader';
import { TemplateHtmlPreview, TemplateHtmlPreviewHandle } from '@/components/TemplateHtmlPreview';
import { AD_LAYOUTS, AD_BACKGROUNDS, AdContent } from '@/lib/ad-skins';
import { buildAdTemplate, AD_SKIN_CSS, AD_SIZES } from '@/lib/ad-poster';
import { AsyncButton } from '@/components/AsyncButton';
import { Mockup3DView, PreviewTabs, type Mockup3DHandle } from '@/components/Mockup3D';
import { renderHtmlToPng } from '@/lib/html-export';
import { PrintRequest, type PrintFiles } from '@/components/PrintRequest';
import { posterPrintSize, defaultScene, type PosterScene, type FrameColor } from '@/lib/poster-3d';

// skin groups cho băng chọn phong cách
const SKIN_GROUPS = Array.from(new Set(AD_LAYOUTS.map((s) => s.group)));
const BG_GROUPS = Array.from(new Set(AD_BACKGROUNDS.filter((b) => b.id !== 'none').map((b) => b.group)));

// Nền gen sẵn ĐÚNG NỘI DUNG theo từng ngành (offline, 1 lần) — chọn tức thì, không gọi AI mỗi lần.
// Danh sách ảnh THỰC TẾ đã gen theo từng ngành (gen sẵn offline, không gọi AI mỗi lần).
const BG_TEN = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
const BG_FILES: Record<string, string[]> = {
  recruitment: BG_TEN, education: BG_TEN, event: BG_TEN, food: BG_TEN,
  beauty: BG_TEN, property: BG_TEN, travel: BG_TEN, retail: BG_TEN,
  fitness: BG_TEN, technology: BG_TEN, personal: BG_TEN, service: BG_TEN,
};
const INDUSTRY_BACKGROUNDS: Record<string, string[]> = Object.fromEntries(
  Object.entries(BG_FILES).map(([k, arr]) => [k, arr.map((s) => `/backgrounds/${k}/${s}.jpg`)])
);
const bgsFor = (categoryId?: string): string[] =>
  INDUSTRY_BACKGROUNDS[categoryId || 'retail'] || INDUSTRY_BACKGROUNDS.retail;

// Mặc định = DU LỊCH (bán hàng/dịch vụ), KHÔNG focus tuyển dụng.
const DEFAULT_SAMPLE = CATEGORY_SAMPLES['travel'];
const DEFAULT_MARKETING: MarketingState = {
  industry: 'service',
  categoryId: 'travel',
  bgUrl: '/backgrounds/travel/a.jpg',
  name: DEFAULT_SAMPLE.name,
  goal: DEFAULT_SAMPLE.goal,
  details: DEFAULT_SAMPLE.details,
  brand: DEFAULT_SAMPLE.brand,
  offer: DEFAULT_SAMPLE.offer,
  aspect: '4:5',
  theme: 'tech_dark',
  layoutMode: 'full_photo',
  selected: 'launch',
  outputLanguage: 'preserve',
  storyPage: 0,
  storyPerPage: 3,
  facts: [],
  copies: DEFAULT_SAMPLE.copies,
};

export default function MarketingStudioPage() {
  const [state, setState] = useState<MarketingState>(DEFAULT_MARKETING);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [step, setStep] = useState(2); // 1 chọn ngành (đã bỏ) · 2 màn edit duy nhất
  const [devFill, setDevFill] = useState(true); // DEV: tự điền nội dung mẫu, tắt để nhập tay
  const [copied, setCopied] = useState(false);
  const [previewKind, setPreviewKind] = useState<PosterKind | null>(null);
  const [htmlFull, setHtmlFull] = useState(false); // xem skin toàn màn hình
  const [cuttingIdx, setCuttingIdx] = useState<number | null>(null); // đang tách nền ảnh sản phẩm thứ idx
  const [noiDungOpen, setNoiDungOpen] = useState(true); // thu/mở khối Nội dung
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [htmlStyleId, setHtmlStyleId] = useState<string>('minimal_light');
  const [stickerPlace, setStickerPlace] = useState<StickerPlace | null>(null); // luôn render bằng skin (đã bỏ canvas cũ)
  const [htmlSizeId, setHtmlSizeId] = useState<string>('feed45'); // khổ xuất: 4:5 / 1:1 / 9:16 / 16:9
  // Xem thành phẩm in (poster treo quán) bằng 3D — mặc định vẫn là bản thiết kế phẳng (sản phẩm chính là ảnh đăng mạng)
  const [previewTab, setPreviewTab] = useState<'3d' | 'flat'>('flat');
  const [posterScene, setPosterScene] = useState<PosterScene | null>(null); // null = tự chọn theo khổ
  const [posterFrame, setPosterFrame] = useState<FrameColor>('black');
  const view3d = useRef<Mockup3DHandle | null>(null);
  const [htmlBgId, setHtmlBgId] = useState<string>('none'); // màu nền áp lên bố cục (tách riêng)
  const [bgGroup, setBgGroup] = useState<string>('Trung tính');
  const [styleGroup, setStyleGroup] = useState<string>('Tất cả');
  const [editTab, setEditTab] = useState<'content' | 'design'>('content'); // tab cột trái
  const htmlPreviewRef = useRef<TemplateHtmlPreviewHandle | null>(null);

  const canvasLaunchRef = useRef<HTMLCanvasElement | null>(null);
  const canvasStoryRef = useRef<HTMLCanvasElement | null>(null);
  const canvasActionRef = useRef<HTMLCanvasElement | null>(null);

  const assetRef = useRef<AssetInfo | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

  const openPreview = (kind: PosterKind) => {
    const canvasMap: Record<PosterKind, HTMLCanvasElement | null> = {
      launch: canvasLaunchRef.current,
      story: canvasStoryRef.current,
      action: canvasActionRef.current,
    };
    const c = canvasMap[kind];
    if (c) {
      setPreviewUrl(c.toDataURL('image/png'));
    }
    setPreviewKind(kind);
  };

  const handlePrevPreview = () => {
    if (!previewKind) return;
    const order: PosterKind[] = ['launch', 'story', 'action'];
    const curIdx = order.indexOf(previewKind);
    const prevIdx = (curIdx - 1 + order.length) % order.length;
    openPreview(order[prevIdx]);
  };

  const handleNextPreview = () => {
    if (!previewKind) return;
    const order: PosterKind[] = ['launch', 'story', 'action'];
    const curIdx = order.indexOf(previewKind);
    const nextIdx = (curIdx + 1) % order.length;
    openPreview(order[nextIdx]);
  };

  useEffect(() => {
    if (!previewKind) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewKind(null);
      if (e.key === 'ArrowLeft') handlePrevPreview();
      if (e.key === 'ArrowRight') handleNextPreview();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewKind]);

  // Khởi tạo shared production controller quản lý persistence và concurrency
  const controllerRef = useRef<DraftController | null>(null);
  const getController = () => {
    if (!controllerRef.current || controllerRef.current.isDisposed) {
      controllerRef.current = new DraftController({
        initialState: state,
        onStateChange: (next) => setState(next),
        onStatusText: (text) => setStatusText(text),
      });
    }
    return controllerRef.current;
  };

  // Mỗi lần tải trang là BẮT ĐẦU MỚI (không nhớ phiên cũ) — chỉ nạp Brand Kit.
  useEffect(() => {
    const controller = getController();
    const b = loadBrand();
    if (b) {
      controller.setBrandKit(b);
    }
    return () => {
      controller.dispose();
    };
  }, []);

  // Save state on change
  const saveState = (newState: MarketingState) => {
    getController().saveState(clampStoryPageInState(newState));
  };

  const changeCategory = (categoryId: string) => {
    getController().changeCategory(categoryId);
  };

  const toDataUrl = (b: Blob) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(b); });

  // Thêm ảnh sản phẩm — GIỮ NGUYÊN ảnh (không auto tách nền)
  const addProductRaw = async (file: File) => {
    const cur = getController().getState();
    if ((cur.products?.length ?? 0) >= 3) return;
    const dataUrl = await toDataUrl(file);
    const s = getController().getState();
    saveState({ ...s, products: [...(s.products || []), dataUrl].slice(0, 3) });
  };

  // Tách nền 1 ảnh sản phẩm khi user BẤM nút (WASM, client-side)
  const cutoutProductAt = async (idx: number) => {
    const cur = getController().getState();
    const src = cur.products?.[idx];
    if (!src || cuttingIdx != null) return;
    setCuttingIdx(idx);
    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const blob = await removeBackground(await (await fetch(src)).blob());
      const dataUrl = await toDataUrl(blob);
      const s = getController().getState();
      const next = [...(s.products || [])];
      next[idx] = dataUrl;
      saveState({ ...s, products: next });
    } catch {
      /* tách lỗi → giữ ảnh gốc */
    } finally {
      setCuttingIdx(null);
    }
  };

  // DEV: điền sẵn toàn bộ nội dung mẫu cho ngành đang chọn
  const EMPTY_COPY = { headline: '', subline: '', cta: '', caption: '', points: [] };
  const catOf = (s: MarketingState) => s.categoryId || (s.industry === 'general' ? 'retail' : s.industry);
  const applySample = (base: MarketingState) => {
    const smp = CATEGORY_SAMPLES[catOf(base)];
    if (!smp) return base;
    return { ...base, name: smp.name, brand: smp.brand, offer: smp.offer, details: smp.details, goal: smp.goal, copies: smp.copies, industryFields: smp.fields ? { ...smp.fields } : {} };
  };
  const clearSample = (base: MarketingState) => ({
    ...base, name: '', offer: '', details: '', industryFields: {},
    copies: { launch: { ...EMPTY_COPY }, story: { ...EMPTY_COPY }, action: { ...EMPTY_COPY } },
  });
  // Sticker sale: chọn preset / sửa chữ / đổi góc
  const setStickerPreset = (presetId: string) => {
    if (presetId === 'none') { saveState({ ...state, sticker: { preset: 'none', text: '', corner: state.sticker?.corner || 'tr' } }); return; }
    const p = getPreset(presetId);
    saveState({ ...state, sticker: { preset: presetId, text: p?.defaultText || '', corner: state.sticker?.corner || 'tr' } });
  };
  const setStickerText = (text: string) => saveState({ ...state, sticker: { preset: state.sticker?.preset || 'none', text, corner: state.sticker?.corner || 'tr' } });
  const setStickerCorner = (corner: StickerCorner) => saveState({ ...state, sticker: { preset: state.sticker?.preset || 'none', text: state.sticker?.text || '', corner } });
  const setSeason = (seasonId: string) => saveState({ ...state, season: seasonId });
  const setSeasonStyle = (v: string) => saveState({ ...state, seasonStyle: v });
  const setDecor = (p: Pick<MarketingState, 'seasonC1' | 'seasonC2' | 'seasonMotif'>) => saveState({ ...state, ...p });
  const decorOpts = { variant: state.seasonStyle, c1: state.seasonC1, c2: state.seasonC2, motif: state.seasonMotif };
  const setFont = (id: string) => saveState({ ...state, headingFontId: id === 'default' ? undefined : id, bodyFontId: id === 'default' ? undefined : id });
  const setBorder = (v: number) => saveState({ ...state, borderWidth: v });
  const setRadius = (v: number) => saveState({ ...state, borderRadius: v });
  const setBorderColor = (c?: string) => saveState({ ...state, borderColor: c });

  const toggleDevFill = () => {
    const next = !devFill;
    setDevFill(next);
    saveState(next ? applySample(state) : clearSample(state));
  };

  // Vào bước 2 hoặc đổi ngành: nếu bật DEV fill và form còn trống thì tự điền mẫu
  useEffect(() => {
    if (!devFill || step !== 2) return;
    if (!state.name && CATEGORY_SAMPLES[catOf(state)]) {
      saveState(applySample(state));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, state.categoryId, devFill]);

  // Helper to load asset (image uploaded)
  const loadAsset = async (url: string): Promise<AssetInfo | null> => {
    if (!url) return null;
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = im.width;
          c.height = im.height;
          const ctx = c.getContext('2d');
          if (!ctx) {
            resolve({ im, l: 0, t: 0, w: im.width, h: im.height });
            return;
          }
          ctx.drawImage(im, 0, 0);
          const d = ctx.getImageData(0, 0, c.width, c.height).data;
          let l = c.width, t = c.height, r = 0, b = 0;
          for (let y = 0; y < c.height; y++) {
            for (let z = 0; z < c.width; z++) {
              if (d[(y * c.width + z) * 4 + 3] > 8) {
                l = Math.min(l, z);
                r = Math.max(r, z);
                t = Math.min(t, y);
                b = Math.max(b, y);
              }
            }
          }
          if (r >= l && b >= t) {
            resolve({ im, l, t, w: r - l + 1, h: b - t + 1 });
          } else {
            resolve({ im, l: 0, t: 0, w: im.width, h: im.height });
          }
        } catch (e) {
          resolve({ im, l: 0, t: 0, w: im.width, h: im.height });
        }
      };
      im.onerror = () => resolve(null);
      im.src = url;
    });
  };

  // Helper to load background image
  const loadBgImg = async (url: string): Promise<HTMLImageElement | null> => {
    if (!url) return null;
    return new Promise((resolve) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = url;
    });
  };

  const renderVersion = useRef(0);

  // Render all 3 canvases
  const renderAllCanvases = async () => {
    const version = ++renderVersion.current;
    await ensurePosterFontsReady(state);
    const assetUrl = state.cutout || state.image || '';
    const [asset, bgImg, logoImg] = await Promise.all([
      loadAsset(assetUrl),
      loadBgImg(state.backgroundImage || state.bgUrl || ''),
      loadBgImg(state.brandKit?.logo || ''),
    ]);
    if (version !== renderVersion.current) return;
    assetRef.current = asset;
    bgImgRef.current = bgImg;

    if (canvasLaunchRef.current) {
      drawIndustryPoster(canvasLaunchRef.current, state, 'launch', state.copies.launch, asset, bgImg, logoImg);
    }
    if (canvasStoryRef.current) {
      drawIndustryPoster(canvasStoryRef.current, state, 'story', state.copies.story, asset, bgImg, logoImg);
    }
    if (canvasActionRef.current) {
      drawIndustryPoster(canvasActionRef.current, state, 'action', state.copies.action, asset, bgImg, logoImg);
    }
  };

  // Giữ closure MỚI NHẤT của renderAllCanvases — tránh effect font dùng state cũ lúc mount (gây reset preview).
  const renderAllRef = useRef(renderAllCanvases);
  renderAllRef.current = renderAllCanvases;

  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts) return;
    let active = true;
    const onFontReady = () => {
      if (active) renderAllRef.current();
    };
    document.fonts.ready.then(onFontReady);
    if ('addEventListener' in document.fonts) {
      document.fonts.addEventListener('loadingdone', onFontReady);
      return () => {
        active = false;
        document.fonts.removeEventListener('loadingdone', onFontReady);
      };
    }
    return () => {
      active = false;
    };
  }, []);

  const [factsExpanded, setFactsExpanded] = useState(false);

  // Helper to extract facts from details
  const extractFactsFromDetails = (details: string, offer?: string): FactItem[] => {
    const facts: FactItem[] = [];
    const seen = new Set<string>();
    const lines = (details || '').split(/\n+/).map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const clean = line.replace(/^[\s\-\*\•\d\.\+\)]+/, '').trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        facts.push({
          id: `fact_${facts.length + 1}`,
          source_excerpt: line,
          text: clean,
          selected: true,
        });
      }
    }
    if (offer && offer.trim()) {
      const off = offer.trim();
      if (!seen.has(off.toLowerCase())) {
        seen.add(off.toLowerCase());
        facts.push({
          id: `fact_${facts.length + 1}`,
          source_excerpt: offer,
          text: `Đãi ngộ: ${off}`,
          selected: true,
        });
      }
    }
    return facts;
  };

  const currentFacts: FactItem[] = state.facts && state.facts.length > 0
    ? state.facts
    : extractFactsFromDetails(state.details, state.offer);

  const checkFactInPoster = (factText: string): boolean => {
    if (!factText) return false;
    const clean = factText.toLowerCase();
    const resolvedStoryPts = resolveStorySource(state, state.copies.story).items;
    const searchCorpus = [
      state.copies.launch.headline,
      state.copies.launch.subline,
      ...(state.copies.launch.points || []),
      state.copies.launch.caption,
      state.copies.story.headline,
      state.copies.story.subline,
      ...resolvedStoryPts,
      state.copies.story.caption,
      state.copies.action.headline,
      state.copies.action.subline,
      ...(state.copies.action.points || []),
      state.copies.action.caption,
    ].join(' ').toLowerCase();

    if (searchCorpus.includes(clean)) return true;
    const keywords = clean.split(/\s+/).filter((w) => w.length >= 4);
    if (keywords.length > 0) {
      const matchCount = keywords.filter((kw) => searchCorpus.includes(kw)).length;
      return matchCount >= Math.min(2, keywords.length);
    }
    return false;
  };

  const handleToggleFact = (idx: number, checked: boolean) => {
    const updated = [...currentFacts];
    updated[idx] = { ...updated[idx], selected: checked };
    saveState({ ...state, facts: updated });
  };

  const handleEditFactText = (idx: number, newText: string) => {
    const updated = [...currentFacts];
    updated[idx] = { ...updated[idx], text: newText };
    saveState({ ...state, facts: updated });
  };

  const handleSyncFactsToStory = () => {
    const selectedPoints = currentFacts.filter((f) => f.selected).map((f) => f.text);
    if (selectedPoints.length === 0) return;
    const updatedCopies = { ...state.copies };
    updatedCopies.story = {
      ...updatedCopies.story,
      points: selectedPoints,
      pointsEdited: true,
    };
    saveState({ ...state, copies: updatedCopies, storyPage: 0, facts: currentFacts });
  };

  // Trigger render on visual state changes (step: vẽ lại khi canvas vừa mount ở bước 3)
  useEffect(() => {
    renderAllCanvases();
  }, [step, state.selected, state.conceptId, state.industryFields, state.mainImageFit, state.mainImageZoom, state.mainImageX, state.mainImageY, state.backgroundImage, state.backgroundDim, state.backgroundBlur, state.backgroundX, state.backgroundY, state.templateId, state.categoryId, state.brand, state.offer, state.details, state.facts, state.storyPerPage, state.theme, state.aspect, state.copies, state.image, state.cutout, state.bgUrl, state.industry, state.layoutMode, state.storyPage, state.outputLanguage, state.brandKit, state.sticker, state.season, state.seasonStyle, state.seasonC1, state.seasonC2, state.seasonMotif, state.headingFontId, state.bodyFontId, state.borderWidth, state.borderRadius, state.borderColor]);

  // Dựng nội dung 100% bằng CODE từ data có sẵn — KHÔNG gọi AI realtime (đúng kiến trúc Mivy).
  // Trả về state đã có copies + nền mặc định. Dùng chung cho nút "Tiếp" (bước 1) và "Tạo lại" (bước 2).
  const buildContentState = (): MarketingState => {
    const cat = catOf(state);
    const facts = state.facts && state.facts.length > 0
      ? state.facts
      : extractFactsFromDetails(state.details, state.offer);

    // Copies: ưu tiên nội dung sẵn có (mẫu/đã sửa tay). Nếu trống → dựng local từ field ngành / name-offer-details.
    let copies = state.copies;
    if (!copies?.launch?.headline) {
      const auto = makeIndustryCopy(cat, state.industryFields || {});
      const base = auto.headline ? auto : {
        headline: state.name || state.brand || 'Tiêu đề của anh',
        subline: state.offer || '',
        cta: 'Liên hệ ngay',
        caption: state.details || '',
        points: (state.details || '').split(/\r?\n|\r/).map((s) => s.trim()).filter(Boolean).slice(0, 3),
      };
      copies = { launch: { ...base }, story: { ...base }, action: { ...base } };
    }

    const updatedState: MarketingState = { ...state, facts, storyPage: 0, copies };

    // Nền dùng template có sẵn. Chưa chọn nền nào thì gán mặc định của ngành.
    if (!state.image && !state.backgroundImage && !state.bgUrl) {
      updatedState.bgUrl = bgsFor(cat)[0] || '/backgrounds/recruitment/a.jpg';
    }
    return updatedState;
  };

  // Bước 1 → bước 2 (gộp): dựng sẵn nội dung + nền để preview không trống/đen.
  const goToCompose = () => {
    saveState(buildContentState());
    setStep(2);
  };

  // Handle Form Submission (dựng lại nội dung)
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setStatusText('Đang dựng nội dung…');

    try {
      saveState(buildContentState());
      setStatusText('');
      setStep(2); // đang ở bước gộp — giữ nguyên
    } catch (err: any) {
      alert(err.message || 'Chưa dựng được nội dung. Anh thử lại nhé.');
    } finally {
      setIsGenerating(false);
      setStatusText('');
    }
  };

  // Handle Visual AI Refresh
  // Đổi nền = xoay vòng qua ảnh có sẵn CỦA NGÀNH hiện tại (không gọi AI).
  const handleRefreshBg = () => {
    const bgs = bgsFor(state.categoryId);
    const cur = bgs.indexOf(state.bgUrl || '');
    const next = bgs[(cur + 1) % bgs.length] || bgs[0];
    saveState({ ...state, bgUrl: next, backgroundImage: '', templateId: state.templateId || 'editorial' });
  };

  // Handle Image Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      saveState({ ...state, image: url, cutout: '', mainImageZoom:100, mainImageX:50, mainImageY:50, templateId: state.templateId || 'editorial' });
    };
    reader.readAsDataURL(file);
  };

  const prepareExport = async () => {
    const snapshot = structuredClone(state);
    const storySource = typeof balancedPages !== 'undefined' && (balancedPages as any).snapshotStory
      ? (balancedPages as any).snapshotStory(snapshot)
      : null;
    await (typeof ensurePosterFontsReady !== 'undefined' ? ensurePosterFontsReady(snapshot) : document.fonts.ready);
    const assetUrl = snapshot.cutout || snapshot.image || '';
    const bgUrl = snapshot.backgroundImage || snapshot.bgUrl || '';
    const [asset, bgImg, logoImg] = await Promise.all([
      loadAsset(assetUrl),
      loadBgImg(bgUrl),
      loadBgImg(snapshot.brandKit?.logo || ''),
    ]);
    if (assetUrl && !asset) throw new Error('Không thể tải ảnh chính. Vui lòng kiểm tra lại.');
    if (bgUrl && !bgImg) throw new Error('Không thể tải ảnh nền. Vui lòng kiểm tra lại.');

    const draw = (kind: PosterKind, page: number = 0, aspect: AspectRatio = snapshot.aspect) => {
      const c = document.createElement('canvas');
      drawIndustryPoster(c, { ...snapshot, aspect, storyPage: page }, kind, snapshot.copies[kind], asset, bgImg, logoImg, 2);
      return c;
    };
    return { snapshot, storySource, asset, bgImg, draw };
  };

  // Khổ xuất cho từng sàn (tên file dễ nhận biết)
  const EXPORT_SIZES: { aspect: AspectRatio; label: string }[] = [
    { aspect: '4:5', label: 'post-1080x1350' },   // FB/IG feed
    { aspect: '9:16', label: 'story-reels-1080x1920' }, // Story/Reels/TikTok
    { aspect: '1:1', label: 'vuong-1080x1080' },  // Shopee/vuông
  ];

  // #1 Xuất poster đang chọn ở CẢ 3 khổ trong 1 file ZIP
  const handleDownloadAllSizes = async () => {
    try {
      setStatusText('Đang xuất đủ 3 khổ...');
      const { snapshot, storySource, draw } = await prepareExport();
      const targetPage = snapshot.selected === 'story' && storySource ? storySource.pageIndex : (snapshot.storyPage || 0);
      const files = [];
      for (const { aspect, label } of EXPORT_SIZES) {
        const c = draw(snapshot.selected, targetPage, aspect);
        const blob = await new Promise<Blob | null>((r) => c.toBlob(r));
        if (!blob) throw new Error(`Lỗi xuất khổ ${aspect}.`);
        files.push({ name: `mivy-${snapshot.selected}-${label}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
      }
      files.push({
        name: 'caption.txt',
        data: new TextEncoder().encode(snapshot.copies[snapshot.selected]?.caption || ''),
      });
      const zipBlob = marketingZip(files);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mivy-${snapshot.selected}-du-kho.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusText('Đã xuất đủ 3 khổ (post · story · vuông).');
    } catch (err: any) {
      setStatusText(err.message || 'Lỗi xuất đủ khổ.');
    }
  };

  // Download single PNG
  const handleDownloadSingle = async (overrideKind?: PosterKind | React.MouseEvent) => {
    try {
      if (htmlStyleId && htmlPreviewRef.current) {
        setStatusText('Đang xuất mẫu thiết kế...');
        await htmlPreviewRef.current.exportPng();
        setStatusText('Đã tạo PNG và gửi yêu cầu tải xuống.');
        return;
      }
      setStatusText('Đang xử lý ảnh...');
      const { snapshot, storySource, draw } = await prepareExport();
      const kind: PosterKind = (typeof overrideKind === 'string' && (overrideKind === 'launch' || overrideKind === 'story' || overrideKind === 'action'))
        ? overrideKind
        : snapshot.selected;
      const targetPage = kind === 'story' && storySource ? storySource.pageIndex : (snapshot.storyPage || 0);
      const canvas = draw(kind, targetPage);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r));
      if (!blob) throw new Error('Không thể tạo ảnh PNG.');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mivy-${kind}-${snapshot.aspect.replace(':', 'x')}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusText('Đã tạo PNG và gửi yêu cầu tải xuống.');
    } catch (err: any) {
      setStatusText(err.message || 'Lỗi tải ảnh.');
    }
  };

  // Download all posters + carousel pages in ZIP
  const handleDownloadZip = async () => {
    try {
      setStatusText('Đang tạo bộ ảnh ZIP...');
      const { snapshot, draw } = await prepareExport();
      const files = [];

      // 1. Launch Hero
      const canvasLaunch = draw('launch');
      const blobLaunch = await new Promise<Blob | null>((r) => canvasLaunch.toBlob(r));
      if (!blobLaunch) throw new Error('Lỗi xuất ảnh Hero.');
      files.push({
        name: '01-hero-poster.png',
        data: new Uint8Array(await blobLaunch.arrayBuffer()),
      });
      files.push({
        name: '01-hero-caption.txt',
        data: new TextEncoder().encode(snapshot.copies.launch.caption || ''),
      });

      // 2. Story Carousel
      const allStoryPoints = snapshot.copies.story.points
        ? (balancedPages as any).resolveStorySource(snapshot, snapshot.copies.story).items
        : (balancedPages as any).resolveStorySource(snapshot, snapshot.copies.story).items;
      const storyPerPage = snapshot.storyPerPage || 3;
      const totalStoryPages = (balancedPages as any).resolveStorySource(snapshot, snapshot.copies.story).totalPages;

      for (let p = 0; p < totalStoryPages; p++) {
        const canvasStory = draw('story', p);
        const blobStory = await new Promise<Blob | null>((r) => canvasStory.toBlob(r));
        if (!blobStory) throw new Error(`Lỗi xuất ảnh Story trang ${p + 1}.`);
        const pageSuffix = totalStoryPages > 1 ? `-page${p + 1}` : '';
        files.push({
          name: `02-story${pageSuffix}-poster.png`,
          data: new Uint8Array(await blobStory.arrayBuffer()),
        });
      }
      files.push({
        name: '02-story-caption.txt',
        data: new TextEncoder().encode(snapshot.copies.story.caption || ''),
      });

      // 3. Action Poster
      const canvasAction = draw('action');
      const blobAction = await new Promise<Blob | null>((r) => canvasAction.toBlob(r));
      if (!blobAction) throw new Error('Lỗi xuất ảnh Action.');
      files.push({
        name: '03-action-poster.png',
        data: new Uint8Array(await blobAction.arrayBuffer()),
      });
      files.push({
        name: '03-action-caption.txt',
        data: new TextEncoder().encode(snapshot.copies.action.caption || ''),
      });

      // 4. Manifest.json and Source.txt
      const totalFacts = (snapshot.facts && snapshot.facts.length > 0)
        ? snapshot.facts.length
        : extractFactsFromDetails(snapshot.details, snapshot.offer).length;

      const manifest = {
        industry: snapshot.industry,
        output_language: snapshot.outputLanguage || 'preserve',
        aspect: snapshot.aspect,
        total_facts: totalFacts,
        story_carousel_pages: totalStoryPages,
        created_at: new Date().toISOString(),
      };
      files.push({
        name: 'manifest.json',
        data: new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
      });

      const sourceContent = `VỊ TRÍ: ${snapshot.name}\nTHƯƠNG HIỆU: ${snapshot.brand}\nĐÃI NGỘ: ${snapshot.offer}\nNGÔN NGỮ: ${snapshot.outputLanguage || 'preserve'}\n\nNỘI DUNG NGUỒN:\n${snapshot.details}`;
      files.push({
        name: 'source.txt',
        data: new TextEncoder().encode(sourceContent),
      });

      const zipBlob = marketingZip(files);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mivy-marketing-pack-${snapshot.aspect.replace(':', 'x')}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusText('Đã tạo ZIP và gửi yêu cầu tải xuống.');
    } catch (err: any) {
      setStatusText(err.message || 'Lỗi kết xuất ZIP.');
    }
  };

  // Copy caption
  const handleCopyCaption = async () => {
    const text = state.copies[state.selected]?.caption || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  };

  const currentCopy = state.copies[state.selected];
  const adContent: AdContent = {
    eyebrow: state.offer || currentCopy?.cta ? (state.offer || '') : '',
    headline: currentCopy?.headline,
    subhead: currentCopy?.subline,
    cta: currentCopy?.cta,
    points: currentCopy?.points,
    brand: state.brand,
    image: state.image || state.cutout || state.bgUrl,
    priceOld: state.priceOld,
    priceNew: state.priceNew,
    bgImage: state.backgroundImage || state.bgUrl,
    products: (state.products && state.products.length)
      ? state.products
      : (state.cutout ? [state.cutout] : state.image ? [state.image] : []),
    imgZoom: state.mainImageZoom,
    imgX: state.mainImageX,
    imgY: state.mainImageY,
    bgDim: state.backgroundDim,
    bgBlur: state.backgroundBlur,
    bgX: state.backgroundX,
    bgY: state.backgroundY,
  };
  const htmlFrameOpts = { borderWidth: state.borderWidth, borderColor: state.borderColor, borderRadius: state.borderRadius };
  // Sticker sale: render poster KHÔNG sticker → đo chữ → tìm chỗ trống gần góc đã chọn (không đè chữ/nút)
  const stickerOn = !!state.sticker && state.sticker.preset !== 'none';
  const baseTplForSticker = htmlStyleId && stickerOn ? buildAdTemplate(adContent, htmlStyleId, state.season, decorOpts, htmlFrameOpts, htmlSizeId, htmlBgId) : null;
  const stickerKey = baseTplForSticker ? `${baseTplForSticker.w}x${baseTplForSticker.h}|${state.sticker?.preset}|${state.sticker?.text}|${state.sticker?.corner}|${baseTplForSticker.html}` : '';
  useEffect(() => {
    if (!baseTplForSticker) { setStickerPlace(null); return; }
    const t = setTimeout(() => {
      const blocks = measureTextBlocks(baseTplForSticker.html, baseTplForSticker.w, baseTplForSticker.h);
      const pl = findStickerPlace(state.sticker!, baseTplForSticker.w, baseTplForSticker.h, blocks);
      setStickerPlace((old) => (JSON.stringify(old) === JSON.stringify(pl) ? old : pl));
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stickerKey]);
  const activeHtmlTemplate = htmlStyleId ? buildAdTemplate(adContent, htmlStyleId, state.season, decorOpts, htmlFrameOpts, htmlSizeId, htmlBgId, stickerOn ? { ...state.sticker!, place: stickerPlace } : undefined) : null;
  // 3D: xuất đúng template HTML đang hiện ra PNG → texture → poster treo tường / dán / giá đứng
  const scene3d: PosterScene = posterScene ?? (activeHtmlTemplate ? defaultScene(activeHtmlTemplate.w, activeHtmlTemplate.h) : 'frame');
  const print3d = activeHtmlTemplate ? posterPrintSize(activeHtmlTemplate.w, activeHtmlTemplate.h) : null;
  const tplKey = (() => {
    if (!activeHtmlTemplate) return '';
    const str = activeHtmlTemplate.html + activeHtmlTemplate.css;
    let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return `${activeHtmlTemplate.id}|${activeHtmlTemplate.w}x${activeHtmlTemplate.h}|${h}`;
  })();
  const build3d = async () => {
    const t = activeHtmlTemplate;
    if (!t) throw new Error('Chưa có poster');
    const blob = await renderHtmlToPng({ w: t.w, h: t.h, css: t.css, html: t.html }, 1.25);
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const { posterBuilder } = await import('@/lib/poster-3d');
    const ps = posterPrintSize(t.w, t.h);
    return posterBuilder({ art: c, wMm: ps.wMm, hMm: ps.hMm, scene: scene3d, frame: posterFrame });
  };
  // Đặt in poster: file in = PDF đúng khổ thật (≈150dpi, lề tràn 3mm + vạch cắt); ảnh xem trước = ảnh chụp 3D
  const posterMaterial = scene3d === 'frame' ? 'Poster + khung' : scene3d === 'tape' ? 'Poster giấy ảnh bóng' : 'Poster formex/ dán tường';
  const makePosterFiles = async (): Promise<PrintFiles> => {
    const t = activeHtmlTemplate;
    if (!t) throw new Error('Chưa có poster');
    const ps = posterPrintSize(t.w, t.h);
    const targetW = (ps.wMm / 25.4) * 150;
    const scale = Math.max(1, Math.min(3, targetW / t.w));
    const png = await renderHtmlToPng({ w: t.w, h: t.h, css: t.css, html: t.html }, scale);
    const dataUrl = await new Promise<string>((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result as string); fr.onerror = () => rej(fr.error); fr.readAsDataURL(png); });
    const { pdfFromImage } = await import('@/lib/print-export');
    const file = await pdfFromImage(dataUrl, t.w * scale, t.h * scale, { wMm: ps.wMm, hMm: ps.hMm }, 3);
    const toJpeg = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Không tạo được ảnh'))), 'image/jpeg', 0.88));
    let preview: Blob;
    try {
      const wide = t.w > t.h;
      let c = await view3d.current?.snapshot(1200, wide ? 900 : 1500);
      if (!c) { // tab 3D chưa mở → dựng 3D ngoài màn hình bằng cùng builder
        const core = await import('@/lib/mockup3d');
        c = await core.snapshot(await build3d(), 1200, wide ? 900 : 1500);
      }
      preview = await toJpeg(c);
    } catch {
      const bmp = await createImageBitmap(png);
      const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
      preview = await toJpeg(c);
    }
    return { file, fileName: `mivy-poster-${htmlStyleId || 'in'}-${ps.wMm / 10}x${ps.hMm / 10}cm.pdf`, preview };
  };
  // hook cho QC: chạy makeFiles thật (không cần đăng nhập)
  if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') (window as unknown as { __posterPrint?: (withData?: boolean) => Promise<{ fileType: string; fileSize: number; fileName: string; previewType: string; previewSize: number; head: string; b64?: string }> }).__posterPrint = async (withData?: boolean) => {
    const f = await makePosterFiles();
    const b64 = withData ? await new Promise<string>((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(f.file); }) : undefined;
    return { fileType: f.file.type, fileSize: f.file.size, fileName: f.fileName, previewType: f.preview.type, previewSize: f.preview.size, head: await f.file.slice(0, 5).text(), b64 };
  };
  const isProductLayout = AD_LAYOUTS.find((s) => s.id === htmlStyleId)?.layout === 'product';
  const styleList = styleGroup === 'Tất cả' ? AD_LAYOUTS : AD_LAYOUTS.filter((s) => s.group === styleGroup);
  const bgList = AD_BACKGROUNDS.filter((b) => b.id === 'none' || b.group === bgGroup);
  const posterNames: Record<PosterKind, string> = {
    launch: '1. Poster Chính (Hero)',
    story: '2. Tiêu Chí (Story)',
    action: '3. Kết Nối & CV (Action)',
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Tạo quảng cáo"
        sub="Chọn ngành, điền nội dung, chọn bố cục · màu · hình nền · khổ — xuất poster/banner mọi sàn."
      />

      <div className="space-y-8">
      {/* Một màn duy nhất: chọn ngành + soạn + thiết kế + tải (đã bỏ bước chọn mẫu) */}
      {step === 2 && (
      <div className="max-w-5xl mx-auto space-y-5">
        <style dangerouslySetInnerHTML={{ __html: AD_SKIN_CSS }} />

        {/* ===== Ngành mẫu — chỉ nạp nội dung mồi + bộ ảnh nền (phụ trợ, gọn) ===== */}
        <div className="flex items-center gap-2 flex-wrap text-xs px-1">
          <span className="text-slate-400">Ngành mẫu:</span>
          <select
            value={state.categoryId || (state.industry === 'general' ? 'retail' : state.industry)}
            onChange={(e) => changeCategory(e.target.value)}
            className="mv-input !w-auto !px-2.5 !py-1 !text-xs font-semibold text-mv-fg">
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <span className="text-slate-500">— nạp nội dung mồi + bộ ảnh nền. Thiết kế chọn bên dưới.</span>
        </div>

        {/* ===== 1 · BỐ CỤC ===== */}
        <CollapsibleSection title="1 · Bố cục">
          <p className="text-[11px] text-slate-400 mb-2">Chọn vibe — nội dung anh điền tự khoác lên, giữ nguyên chữ.</p>
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            <button type="button" onClick={() => setStyleGroup('Tất cả')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${styleGroup === 'Tất cả' ? 'bg-indigo-500/15 border-indigo-500/50 text-mv-fg' : 'border-mv-hair text-slate-400 hover:text-mv-fg'}`}>Tất cả</button>
            {SKIN_GROUPS.map((g) => (
              <button key={g} type="button" onClick={() => setStyleGroup(g)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${styleGroup === g ? 'bg-indigo-500/15 border-indigo-500/50 text-mv-fg' : 'border-mv-hair text-slate-400 hover:text-mv-fg'}`}>{g}</button>
            ))}
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {styleList.map((s) => {
              const tpl = buildAdTemplate(adContent, s.id, state.season, decorOpts)!;
              const w = 72; const sc = w / tpl.w;
              return (
                <button key={s.id} type="button" onClick={() => setHtmlStyleId(s.id)} title={s.name} data-testid="skin-btn" data-mau={s.id}
                  className={`shrink-0 rounded-lg overflow-hidden border bg-black/40 relative transition-colors ${htmlStyleId === s.id ? 'border-indigo-500 ring-2 ring-indigo-500/50' : 'border-mv-hair hover:border-white/30'}`}
                  style={{ width: w, height: Math.round(tpl.h * sc) }}>
                  <div style={{ width: tpl.w, height: tpl.h, transform: `scale(${sc})`, transformOrigin: 'top left', pointerEvents: 'none' }} dangerouslySetInnerHTML={{ __html: tpl.html }} />
                </button>
              );
            })}
          </div>
        </CollapsibleSection>

        {/* ===== 2 · MÀU NỀN ===== */}
        <CollapsibleSection title="2 · Màu nền">
          <p className="text-[11px] text-slate-400 mb-2">Áp lên bố cục đang chọn — đổi màu không đổi layout.</p>
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {BG_GROUPS.map((g) => (
              <button key={g} type="button" onClick={() => setBgGroup(g)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${bgGroup === g ? 'bg-indigo-500/15 border-indigo-500/50 text-mv-fg' : 'border-mv-hair text-slate-400 hover:text-mv-fg'}`}>{g}</button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {bgList.map((b) => (
              <button key={b.id} type="button" onClick={() => setHtmlBgId(b.id)} title={b.name}
                className={`shrink-0 w-11 h-11 rounded-lg border relative transition-colors ${htmlBgId === b.id ? 'border-indigo-500 ring-2 ring-indigo-500/50' : 'border-mv-hair hover:border-mv-hair-strong'}`}
                style={{ background: b.css || 'repeating-linear-gradient(45deg,#2a2a33 0 6px,#33333d 6px 12px)' }}>
                {b.id === 'none' && <span className="absolute inset-0 flex items-center justify-center text-[9px] text-slate-300">mẫu</span>}
              </button>
            ))}
          </div>
        </CollapsibleSection>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] gap-6 items-start">
        {/* CỘT PHẢI (order-2): preview ghim — vừa khít 1 màn, không cuộn riêng */}
        <div className="lg:sticky lg:top-4 self-start space-y-3 lg:order-2 lg:max-h-[calc(100vh-7.5rem)]">
          {/* THANH TẢI — trên cùng, nổi bật */}
          <div className="glass-card p-4 rounded-2xl space-y-3 hover:!transform-none border border-indigo-500/40 ring-1 ring-indigo-500/25 bg-indigo-500/[0.06]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400">Đang chỉnh sửa</span>
                <h3 className="text-sm font-bold text-mv-fg leading-tight">{posterNames[state.selected]}</h3>
              </div>
              <span className="text-[10px] font-semibold text-indigo-200 bg-indigo-500/15 border border-indigo-500/30 px-2 py-1 rounded-full">PNG · {AD_SIZES.find((s) => s.id === htmlSizeId)?.w}×{AD_SIZES.find((s) => s.id === htmlSizeId)?.h}</span>
            </div>
            {/* Chọn khổ — 1 thiết kế xuất mọi sàn */}
            <div className="flex flex-wrap gap-1.5">
              {AD_SIZES.map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setHtmlSizeId(sz.id)}
                  title={sz.hint}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${htmlSizeId === sz.id ? 'border-indigo-500 bg-indigo-500/20 text-mv-fg' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`}
                >
                  {sz.name}
                </button>
              ))}
            </div>
            <AsyncButton
              onClick={handleDownloadSingle}
              loadingText="Đang xuất ảnh…"
              className="mv-btn mv-btn-primary w-full !flex justify-center !py-3 !text-sm disabled:opacity-70"
            >
              <Download className="w-4 h-4" />
              <span>Tải ảnh PNG</span>
            </AsyncButton>
            {activeHtmlTemplate && print3d && (
              <PrintRequest product="poster" title={`Poster ${print3d.label} · ${posterMaterial}`} defaultMaterial={posterMaterial}
                design={{ style: htmlStyleId, size: htmlSizeId, bg: htmlBgId, scene: scene3d, frame: posterFrame, content: adContent }} makeFiles={makePosterFiles} />
            )}
          </div>

          <div className="glass-panel rounded-2xl p-3 border border-mv-hair space-y-2.5">
            {activeHtmlTemplate && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">{previewTab === '3d' ? `Bản in poster ${print3d?.label}` : 'Ảnh đăng mạng'}</span>
                <PreviewTabs value={previewTab} onChange={setPreviewTab} />
              </div>
            )}
            {previewTab !== '3d' && <Mockup3DView hidden ref={view3d} build={build3d} rebuildKey={`${tplKey}|${scene3d}|${posterFrame}`} refitKey={`${scene3d}|${htmlSizeId}`} debounce={700} className={`rounded-xl w-full ${activeHtmlTemplate.w > activeHtmlTemplate.h ? 'aspect-[4/3]' : 'aspect-[4/5] max-h-[42vh]'}`} />}
            {previewTab === '3d' && activeHtmlTemplate && (
              <div className="space-y-2" data-testid="poster-3d">
                <Mockup3DView ref={view3d} build={build3d} rebuildKey={`${tplKey}|${scene3d}|${posterFrame}`} refitKey={`${scene3d}|${htmlSizeId}`} debounce={700} className={`rounded-xl w-full ${activeHtmlTemplate.w > activeHtmlTemplate.h ? 'aspect-[4/3]' : 'aspect-[4/5] max-h-[42vh]'}`} />
                <div className="flex flex-wrap items-center gap-1.5">
                  {([['frame', 'Khung treo tường'], ['tape', 'Dán băng keo'], ['stand', 'Giá đứng']] as [PosterScene, string][]).map(([id, name]) => (
                    <button key={id} type="button" onClick={() => setPosterScene(id)} data-testid={`poster-scene-${id}`}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${scene3d === id ? 'border-indigo-500 bg-indigo-500/20 text-mv-fg' : 'border-mv-hair text-slate-300 hover:border-mv-hair-strong'}`}>{name}</button>
                  ))}
                  {scene3d === 'frame' && ([['black', 'Đen'], ['oak', 'Gỗ sồi'], ['white', 'Trắng']] as [FrameColor, string][]).map(([id, name]) => (
                    <button key={id} type="button" onClick={() => setPosterFrame(id)} data-testid={`poster-frame-${id}`}
                      className={`text-[11px] px-2 py-1 rounded-lg border transition-colors ${posterFrame === id ? 'border-amber-400/70 bg-amber-400/15 text-mv-fg' : 'border-mv-hair text-slate-400 hover:border-mv-hair-strong'}`}>{name}</button>
                  ))}
                  <button type="button" data-testid="poster-3d-png" className="ml-auto text-[11px] px-2.5 py-1 rounded-lg border border-mv-hair text-slate-300 hover:border-mv-hair-strong"
                    onClick={async () => {
                      const wide = (activeHtmlTemplate?.w ?? 1) > (activeHtmlTemplate?.h ?? 1);
                      const c = await view3d.current?.snapshot(1600, wide ? 1200 : 2000);
                      if (!c) return;
                      const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `mivy-poster-3d-${htmlStyleId}.png`; a.click();
                    }}>Tải ảnh 3D</button>
                </div>
              </div>
            )}
            {/* Poster đang chọn — TO, lấp đầy cột (tab 3D: ẩn nhưng vẫn giữ để xuất PNG) */}
            <div
              onClick={() => { if (activeHtmlTemplate) setHtmlFull(true); else openPreview(state.selected); }}
              className={`group relative rounded-xl overflow-hidden cursor-pointer bg-black/60 !border-indigo-500 ring-1 ring-indigo-500/40 border ${previewTab === '3d' && activeHtmlTemplate ? 'hidden' : ''}`}
              title="Bấm để xem toàn màn hình"
            >
              {activeHtmlTemplate && (
                <>
                  <div className="py-2">
                    <TemplateHtmlPreview ref={htmlPreviewRef} template={activeHtmlTemplate} content={{}} noFill maxHeightVh={38} />
                  </div>
                  <button type="button"
                    onClick={(e) => { e.stopPropagation(); setHtmlFull(true); }}
                    className="absolute top-2 right-2 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/60 backdrop-blur text-white text-[11px] font-semibold border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Xem toàn màn hình">
                    <Maximize2 className="w-3.5 h-3.5" /> Phóng to
                  </button>
                </>
              )}
              <canvas
                ref={state.selected === 'launch' ? canvasLaunchRef : state.selected === 'story' ? canvasStoryRef : canvasActionRef}
                style={{
                  letterSpacing: 'normal',
                  wordSpacing: 'normal',
                  WebkitFontSmoothing: 'subpixel-antialiased',
                  textRendering: 'geometricPrecision',
                }}
                className={`w-full h-auto max-h-[40vh] object-contain block mx-auto ${activeHtmlTemplate ? 'hidden' : ''}`}
              />
              {!activeHtmlTemplate && (
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Maximize2 className="w-6 h-6" />
                </div>
              )}
              <span className="absolute bottom-1.5 left-1.5 text-[11px] font-bold text-white bg-black/65 px-2 py-0.5 rounded">{activeHtmlTemplate ? activeHtmlTemplate.title : posterNames[state.selected]}</span>
            </div>
            {/* Chọn poster trong bộ (3 nội dung) */}
            <div className="grid grid-cols-3 gap-2">
              {(['launch', 'story', 'action'] as PosterKind[]).map((kind) => (
                <button key={kind} type="button" onClick={() => saveState({ ...state, selected: kind })}
                  className={`rounded-lg px-2 py-2 text-[11px] font-semibold border transition-colors ${state.selected === kind ? 'bg-indigo-500/15 border-indigo-500/50 text-mv-fg' : 'border-mv-hair text-slate-400 hover:text-mv-fg hover:border-mv-hair-strong'}`}>
                  {posterNames[kind].split('.')[0]}. {posterNames[kind].split('(')[1]?.replace(')', '') || ['Hero', 'Tiêu chí', 'Kết nối'][['launch', 'story', 'action'].indexOf(kind)]}
                </button>
              ))}
            </div>
          </div>

          {/* Carousel phân trang — chỉ Story */}
          {state.selected === 'story' && (() => {
              const storyResolved = resolveStorySource(state, state.copies.story);
              const totalStoryPoints = storyResolved.items.length;
              const totalStoryPages = storyResolved.totalPages;
              const currentStoryPage = storyResolved.pageIndex;
              if (totalStoryPages <= 1) return null;
              return (
                <div className="glass-card flex items-center justify-between !p-3 !rounded-xl hover:!transform-none">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-mv-fg">Carousel Phân Trang:</span>
                    <span className="text-xs text-slate-300">
                      Trang {currentStoryPage + 1} / {totalStoryPages} · ({totalStoryPoints} yêu cầu chuyên môn)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentStoryPage <= 0}
                      onClick={() => saveState({ ...state, storyPage: Math.max(0, currentStoryPage - 1) })}
                      className="mv-btn mv-btn-ghost !p-1.5 disabled:opacity-40"
                      title="Trang trước"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-mono font-bold text-mv-fg px-2">
                      {currentStoryPage + 1} / {totalStoryPages}
                    </span>
                    <button
                      type="button"
                      disabled={currentStoryPage >= totalStoryPages - 1}
                      onClick={() => saveState({ ...state, storyPage: Math.min(totalStoryPages - 1, currentStoryPage + 1) })}
                      className="mv-btn mv-btn-ghost !p-1.5 disabled:opacity-40"
                      title="Trang sau"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })()}
        </div>

        {/* CỘT TRÁI (order-1): tool (cuộn bình thường) */}
        <div className="space-y-6 min-w-0 lg:order-1">
          {/* Tinh chỉnh hiển thị */}
      <div className="glass-card p-6 rounded-2xl space-y-5 hover:!transform-none mv-fade">
        <div className="flex items-start justify-between flex-wrap gap-2">
          <div>
            <h1 className="mv-h1 !text-xl">Tuỳ chỉnh &amp; Tải poster</h1>
            <p className="mv-sub !mt-0.5 !text-xs">Chỉnh kiểu, chữ, khung, trang trí — preview cập nhật ngay.</p>
          </div>
          <a href="/studio/marketing/review" className="mv-btn mv-btn-ghost !px-3 !py-1.5 !text-xs">
            Xem bộ mẫu kiểm tra
          </a>
        </div>

        {/* Tab chuyển nhóm cho gọn */}
        <div className="mv-seg w-full">
          <button type="button" onClick={() => setEditTab('content')} data-active={editTab === 'content'} className="mv-seg-btn flex-1 !justify-center !text-xs">📝 Nội dung</button>
          <button type="button" onClick={() => setEditTab('design')} data-active={editTab === 'design'} className="mv-seg-btn flex-1 !justify-center !text-xs">🎨 Thiết kế &amp; Trang trí</button>
        </div>
      </div>

      {editTab === 'design' && (
      <CollapsibleSection tone="card" title="🎨 Thiết kế & Trang trí">
      <div className="space-y-4 mv-fade">
        {/* Nhóm điều khiển có nhãn cho dễ tìm */}
        <div className="space-y-2.5 border-t border-mv-hair pt-4">
          {/* ===== Nhóm 1: KIỂU (layout + theme) — chỉ cho bản canvas ===== */}
          {!htmlStyleId && !state.conceptId && (
          <>
          <div className="flex items-start gap-3 flex-wrap">
            <span className="mv-label w-24 shrink-0 pt-3">Kiểu</span>
            <div className="mv-seg">
              <button
                type="button"
                onClick={() => saveState({ ...state, layoutMode: 'full_photo', templateId: undefined })}
                data-active={!!(state.layoutMode === 'full_photo' || (!state.layoutMode && (state.image || state.cutout)))}
                className="mv-seg-btn inline-flex items-center gap-1.5 !text-xs"
                title="Ảnh tràn viền 100% điện ảnh và đè chữ lên ảnh"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Ảnh Tràn Viền</span>
              </button>
              <button
                type="button"
                onClick={() => saveState({ ...state, layoutMode: 'matrix', templateId: undefined })}
                data-active={!!(state.layoutMode === 'matrix' || (!state.layoutMode && !state.image && !state.cutout))}
                className="mv-seg-btn inline-flex items-center gap-1.5 !text-xs"
                title="Bảng ma trận JD 4 cột chi tiết"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Bảng Ma Trận</span>
              </button>
            </div>
          </div>
          <div className="flex items-start gap-3 flex-wrap">
            <span className="mv-label w-24 shrink-0 pt-2">Phong cách</span>
            <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
              {Object.values(POSTER_THEMES).map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => saveState({ ...state, theme: th.id })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${state.theme === th.id ? 'bg-indigo-500/15 border-indigo-500/50 text-mv-fg' : 'border-mv-hair text-slate-400 hover:text-mv-fg hover:border-mv-hair-strong'}`}
                >
                  {th.name}
                </button>
              ))}
            </div>
          </div>
          </>
          )}

          {/* ===== Nhóm 2: NỀN & KHỔ ===== */}
          <div className="flex items-start gap-3 flex-wrap">
            <span className="mv-label w-24 shrink-0 pt-3">Nền &amp; khổ</span>
            <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleRefreshBg}
            className="mv-btn mv-btn-ghost !gap-1.5 !px-3 !py-2 !text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Đổi nền</span>
          </button>
          {(state.bgUrl || state.backgroundImage) && (
            <button
              type="button"
              onClick={() => saveState({ ...state, bgUrl: '', backgroundImage: '' })}
              title="Gỡ ảnh nền — dùng nền đặc theo phong cách"
              className="mv-btn mv-btn-ghost !gap-1.5 !px-3 !py-2 !text-xs !text-rose-300 hover:!text-rose-200 hover:!border-rose-500/40"
            >
              <X className="w-3.5 h-3.5" />
              <span>Bỏ nền</span>
            </button>
          )}
          {!htmlStyleId && (
          <select
            value={state.aspect}
            onChange={(e) => saveState({ ...state, aspect: e.target.value as AspectRatio })}
            className="mv-input !w-auto !py-2 !px-3 !text-xs font-semibold"
          >
            <option value="1:1">Vuông 1:1 (1080×1080)</option>
            <option value="4:5">Dọc 4:5 (1080×1350)</option>
            <option value="9:16">Story 9:16 (1080×1920)</option>
          </select>
          )}
            </div>
          </div>

          {/* ===== Nhóm 3: CHỮ & KHUNG ===== */}
          <div className="flex items-start gap-3 flex-wrap">
            <span className="mv-label w-24 shrink-0 pt-3">Chữ &amp; khung</span>
            <div className="flex items-center gap-2 flex-wrap">
          {/* Font chữ — chỉ cho bản canvas (skin có font riêng) */}
          {!htmlStyleId && (
          <select
            value={state.headingFontId || 'default'}
            onChange={(e) => setFont(e.target.value)}
            title="Đổi font chữ poster"
            className="mv-input !w-auto !py-2 !px-3 !text-xs font-semibold"
          >
            <option value="default">🔤 Font: Mặc định</option>
            {FONT_PRESETS.map((f) => <option key={f.id} value={f.id}>🔤 {f.name}</option>)}
          </select>
          )}

          {/* Viền + Bo góc (slider) */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-[11px] bg-ink/[0.03] border border-mv-hair text-[11px] font-semibold text-slate-200">
            <span>Viền</span>
            <input type="range" min={0} max={24} value={state.borderWidth ?? 0}
              onChange={(e) => setBorder(Number(e.target.value))}
              className="w-20 accent-indigo-500 cursor-pointer" />
            <span className="w-6 text-right text-slate-400">{state.borderWidth ?? 0}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-[11px] bg-ink/[0.03] border border-mv-hair text-[11px] font-semibold text-slate-200">
            <span>Bo góc</span>
            <input type="range" min={0} max={80} value={state.borderRadius ?? 0}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-20 accent-indigo-500 cursor-pointer" />
            <span className="w-6 text-right text-slate-400">{state.borderRadius ?? 0}</span>
          </div>

          {/* Màu viền */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-[11px] bg-ink/[0.03] border border-mv-hair text-[11px] font-semibold text-slate-200">
            <span>Màu viền</span>
            <input type="color" value={state.borderColor || '#ffffff'}
              onChange={(e) => setBorderColor(e.target.value)}
              title="Chọn màu viền"
              className="w-7 h-6 rounded cursor-pointer bg-transparent border border-mv-hair p-0" />
            {state.borderColor && (
              <button type="button" onClick={() => setBorderColor(undefined)} title="Về màu mặc định"
                className="text-slate-400 hover:text-mv-fg">↺</button>
            )}
          </div>
            </div>
          </div>

          {/* ===== Nhóm 4: TRANG TRÍ ===== */}
          {/* Dịp: chọn dịp (dropdown) → tinh chỉnh kiểu / hình / màu trong 1 khối gọn */}
          {(() => {
            const cur = getSeason(state.season);
            const on = !!cur && cur.id !== 'none';
            const c1 = state.seasonC1 || cur?.c1 || '#000000', c2 = state.seasonC2 || cur?.c2 || '#ffffff';
            const motif = state.seasonMotif || seasonMotifOf(state.season);
            const swatch = (val: string, key: 'seasonC1' | 'seasonC2', title: string) => (
              <label title={title} className="relative w-8 h-8 rounded-lg cursor-pointer border border-mv-hair hover:border-mv-hair-strong transition-colors" style={{ background: val }}>
                <input type="color" value={val} onChange={(e) => setDecor({ [key]: e.target.value })} aria-label={title} data-testid={key === 'seasonC1' ? 'decor-c1' : 'decor-c2'} className="absolute inset-0 opacity-0 cursor-pointer" />
              </label>
            );
            return (
              <div className="flex items-start gap-3 flex-wrap">
                <span className="mv-label w-24 shrink-0 pt-3">Dịp</span>
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full shrink-0 border border-mv-hair" style={{ background: on ? `linear-gradient(135deg, ${c1}, ${c2})` : 'rgba(255,255,255,0.05)' }} />
                    <select value={state.season || 'none'} onChange={(e) => setSeason(e.target.value)} data-testid="season-select"
                      title="Trang trí theo dịp" className="mv-input !w-auto !py-2 !px-3 !text-xs font-semibold">
                      {SEASON_PRESETS.map((s) => <option key={s.id} value={s.id}>{s.id === 'none' ? 'Không trang trí' : s.label}</option>)}
                    </select>
                    {on && (
                      <select value={state.seasonStyle || 'corner'} onChange={(e) => setSeasonStyle(e.target.value)} data-testid="season-style"
                        title="Kiểu trang trí" className="mv-input !w-auto !py-2 !px-3 !text-xs font-semibold">
                        {SEASON_VARIANTS.map((v) => <option key={v.id} value={v.id}>Kiểu: {v.label}</option>)}
                      </select>
                    )}
                  </div>
                  {on && (
                    <div className="flex items-center gap-x-5 gap-y-3 flex-wrap" data-testid="decor-custom">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-500 mr-1">Hình</span>
                        {SEASON_MOTIFS.map((m) => (
                          <button key={m.id} type="button" title={m.label} aria-label={m.label} data-active={motif === m.id}
                            onClick={() => setDecor({ seasonMotif: m.id === seasonMotifOf(state.season) ? undefined : m.id })}
                            className={`w-8 h-8 p-1.5 rounded-lg border transition-colors ${motif === m.id ? 'border-indigo-400 bg-indigo-500/15' : 'border-mv-hair hover:border-mv-hair-strong'}`}
                            dangerouslySetInnerHTML={{ __html: motifIconSvg(m.id, c1) }} />
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-500 mr-1">Màu</span>
                        {swatch(c1, 'seasonC1', 'Màu chính')}
                        {swatch(c2, 'seasonC2', 'Màu phụ')}
                        {(state.seasonC1 || state.seasonC2) && (
                          <button type="button" onClick={() => setDecor({ seasonC1: undefined, seasonC2: undefined })} className="text-[11px] text-slate-400 hover:text-mv-fg underline ml-1">Màu theo dịp</button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Sticker sale — dán SVG lên poster */}
          {(
          <div className="flex items-start gap-3 flex-wrap">
            <span className="mv-label w-24 shrink-0 pt-3">Sticker</span>
            <div className="flex items-center gap-2 flex-wrap">
          {/* Sticker sale */}
          <select
            value={state.sticker?.preset || 'none'}
            onChange={(e) => setStickerPreset(e.target.value)}
            title="Dán sticker sale lên poster" data-testid="sticker-select"
            className="mv-input !w-auto !py-2 !px-3 !text-xs font-semibold"
          >
            {STICKER_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.id === 'none' ? '🏷️ Sticker: Không' : `🏷️ ${p.label}`}</option>)}
          </select>
          {state.sticker && state.sticker.preset !== 'none' && (
            <>
              <input
                type="text"
                value={state.sticker.text}
                onChange={(e) => setStickerText(e.target.value)}
                placeholder="Chữ trên sticker"
                className="mv-input !w-40 !py-2 !px-3 !text-xs"
              />
              <div className="mv-seg">
                {(['tl', 'tr'] as StickerCorner[]).map((c) => (
                  <button key={c} type="button" onClick={() => setStickerCorner(c)}
                    title={{ tl: 'Trên trái', tr: 'Trên phải', bl: 'Dưới trái', br: 'Dưới phải' }[c]}
                    data-active={state.sticker?.corner === c}
                    className="mv-seg-btn !px-2.5 !py-1 !text-xs">
                    {{ tl: '↖', tr: '↗', bl: '↙', br: '↘' }[c]}
                  </button>
                ))}
              </div>
            </>
          )}
            </div>
          </div>
          )}
        </div>
      </div>
      </CollapsibleSection>
          )}

          {editTab === 'content' && (<>
          <CollapsibleSection tone="card" title={<span className="inline-flex items-center gap-1.5"><ImageIcon className="w-4 h-4 text-indigo-300" /> Chữ hiển thị trên ảnh</span>}>
            <div className="grid grid-cols-1 gap-6">
              {/* Left: Poster Typography Controls */}
              <div className="space-y-4 text-xs">
                <div>
                  <label className="mv-label block mb-1.5">Tiêu đề Poster</label>
                  <input
                    type="text"
                    value={currentCopy.headline}
                    onChange={(e) => {
                      const updated = { ...state.copies };
                      updated[state.selected] = { ...updated[state.selected], headline: e.target.value };
                      saveState({ ...state, copies: updated });
                    }}
                    className="mv-input"
                  />
                </div>

                <div>
                  <label className="mv-label block mb-1.5">Thông điệp phụ / Slogan</label>
                  <input
                    type="text"
                    value={currentCopy.subline}
                    onChange={(e) => {
                      const updated = { ...state.copies };
                      updated[state.selected] = { ...updated[state.selected], subline: e.target.value };
                      saveState({ ...state, copies: updated });
                    }}
                    className="mv-input"
                  />
                </div>

                <div>
                  <label className="mv-label block mb-1.5">Nút kêu gọi (CTA)</label>
                  <input
                    type="text"
                    value={currentCopy.cta}
                    onChange={(e) => {
                      const updated = { ...state.copies };
                      updated[state.selected] = { ...updated[state.selected], cta: e.target.value };
                      saveState({ ...state, copies: updated });
                    }}
                    className="mv-input"
                  />
                </div>

                {state.selected !== 'launch' && (
                  <div>
                    <label className="mv-label block mb-1.5">
                      Các tiêu chí (mỗi dòng một ý)
                    </label>
                    <textarea
                      rows={4}
                      value={(state.selected === 'story' ? resolveStorySource(state, currentCopy).items : (currentCopy.points || [])).join('\n')}
                      onChange={(e) => {
                        const updated = { ...state.copies };
                        updated[state.selected] = {
                          ...updated[state.selected],
                          pointsEdited: true,
                          points: normalizePointList(e.target.value),
                        };
                        saveState({ ...state, copies: updated });
                      }}
                      className="mv-input font-sans leading-relaxed"
                    />
                  </div>
                )}
              </div>
            </div>
          </CollapsibleSection>
        <div className="glass-card p-6 rounded-2xl space-y-5 hover:!transform-none">
          <div className="flex items-center justify-between border-b border-mv-hair pb-4">
            <button type="button" onClick={() => setNoiDungOpen((o) => !o)} className="text-base font-bold text-mv-fg flex items-center gap-2">
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${noiDungOpen ? '' : '-rotate-90'}`} />
              <span>3 · Nội dung</span>
            </button>
            <div className="flex items-center gap-2">
              <button type="button" onClick={toggleDevFill}
                title="DEV: tự điền nội dung mẫu / xoá trắng"
                className={`mv-btn mv-btn-ghost !px-2.5 !py-1 !text-xs ${devFill ? '!border-indigo-500/60 !text-indigo-200 !bg-indigo-500/10' : '!text-slate-400'}`}>
                {devFill ? '⚡ Fill mẫu: BẬT' : '⚡ Fill mẫu: TẮT'}
              </button>
              <select
                value={state.categoryId || (state.industry === 'general' ? 'retail' : state.industry)}
                onChange={(e) => { changeCategory(e.target.value); }}
                className="mv-input !w-auto !px-2.5 !py-1 !text-xs font-semibold"
              >
                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          {noiDungOpen && <>
          <form onSubmit={handleGenerate} className="space-y-4 text-xs">
            <IndustryForm state={state} onChange={saveState} />
            <div>
              <label className="mv-label block mb-1.5">Ngôn ngữ nội dung</label>
              <select
                value={state.outputLanguage || 'preserve'}
                onChange={(e) => saveState({ ...state, outputLanguage: e.target.value as OutputLanguage })}
                className="mv-input font-semibold"
              >
                <option value="preserve">Giữ nguyên ngôn ngữ gốc (Mặc định)</option>
                <option value="vi">Tiếng Việt</option>
                <option value="en">English (Toàn bộ nhãn & CTA tiếng Anh)</option>
              </select>
            </div>

            {!state.conceptId && (
            <div>
              <label className="mv-label block mb-1.5">Vị trí / Tên sản phẩm</label>
              <input
                type="text"
                required
                value={state.name}
                onChange={(e) => saveState({ ...state, name: e.target.value })}
                placeholder="VD: Senior Backend Engineer"
                className="mv-input"
              />
            </div>
            )}

            <div>
              <label className="mv-label block mb-1.5">Tên thương hiệu / Brand</label>
              <input
                type="text"
                value={state.brand}
                onChange={(e) => saveState({ ...state, brand: e.target.value })}
                placeholder="VD: Mivy Studio"
                className="mv-input"
              />
            </div>

            {!state.conceptId && (
              <>
            <div>
              <label className="mv-label block mb-1.5">Đãi ngộ / Ưu đãi then chốt</label>
              <input
                type="text"
                value={state.offer}
                onChange={(e) => saveState({ ...state, offer: e.target.value })}
                placeholder="VD: Lương 25 - 35 triệu"
                className="mv-input"
              />
            </div>

            <div>
              <label className="mv-label block mb-1.5">Mô tả chi tiết / Nội dung JD</label>
              <textarea
                rows={5}
                required
                value={state.details}
                onChange={(e) => saveState({ ...state, details: e.target.value })}
                placeholder="Dán nội dung JD hoặc yêu cầu công việc tại đây..."
                className="mv-input leading-relaxed font-sans"
              />
            </div>
              </>
            )}

            <div className="space-y-4">
              <div className="glass-card p-4 space-y-2.5 hover:!transform-none">
                <p className="font-bold text-mv-fg">4 · Ảnh nền</p>
                <p className="text-slate-400">Chọn nền mẫu có sẵn, hoặc tải ảnh của anh (sẽ tự làm mờ cho chữ nổi).</p>
                <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                  {bgsFor(state.categoryId).map((url, i) => (
                    <button key={url} type="button" title={`Nền ${i + 1}`}
                      onClick={() => saveState({ ...state, bgUrl: url, backgroundImage: '' })}
                      className={`shrink-0 w-[72px] h-[72px] rounded-lg overflow-hidden border-2 transition-all ${state.bgUrl === url && !state.backgroundImage ? 'border-indigo-500' : 'border-mv-hair hover:border-mv-hair-strong'}`}>
                      <img src={url} alt={`Nền ${i + 1}`} className="w-full h-full object-cover"
                        onError={(e) => { const b = e.currentTarget.closest('button'); if (b) b.style.display = 'none'; }} />
                    </button>
                  ))}
                </div>
                <label className="mv-btn mv-btn-ghost !flex w-full justify-center !py-2 !text-xs">Tải ảnh nền
                  <input aria-label="Tải ảnh nền" type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => {
                    const file=e.target.files?.[0]; if(!file) return;
                    const reader=new FileReader(); reader.onload=()=>saveState({...state,backgroundImage:reader.result as string,backgroundDim: state.backgroundDim ?? 45, backgroundBlur: state.backgroundBlur ?? 8, templateId:state.templateId || 'editorial'});reader.readAsDataURL(file);e.target.value='';
                  }} />
                </label>
                {(state.backgroundImage || state.bgUrl) && <>
                  <details>
                    <summary className="text-[11px] text-slate-400 cursor-pointer select-none py-1 hover:text-slate-200">⚙ Chỉnh nền (độ tối · mờ · vị trí)</summary>
                    <div className="space-y-2.5 pt-2">
                      <label className="block text-slate-300 font-medium">Độ tối {state.backgroundDim ?? 35}%<input aria-label="Độ tối ảnh nền" className="w-full accent-indigo-500 cursor-pointer" type="range" min="0" max="85" value={state.backgroundDim ?? 35} onChange={e=>saveState({...state,backgroundDim:Number(e.target.value)})}/></label>
                      <label className="block text-slate-300 font-medium">Độ mờ {state.backgroundBlur ?? 0}<input aria-label="Độ mờ ảnh nền" className="w-full accent-indigo-500 cursor-pointer" type="range" min="0" max="24" value={state.backgroundBlur ?? 0} onChange={e=>saveState({...state,backgroundBlur:Number(e.target.value)})}/></label>
                      <label className="block text-slate-300 font-medium">Vị trí ngang<input aria-label="Vị trí ngang ảnh nền" className="w-full accent-indigo-500 cursor-pointer" type="range" min="0" max="100" value={state.backgroundX ?? 50} onChange={e=>saveState({...state,backgroundX:Number(e.target.value)})}/></label>
                      <label className="block text-slate-300 font-medium">Vị trí dọc<input aria-label="Vị trí dọc ảnh nền" className="w-full accent-indigo-500 cursor-pointer" type="range" min="0" max="100" value={state.backgroundY ?? 50} onChange={e=>saveState({...state,backgroundY:Number(e.target.value)})}/></label>
                    </div>
                  </details>
                  <button type="button" className="mv-btn mv-btn-ghost !px-3 !py-1.5 !text-xs !text-rose-300" onClick={()=>saveState({...state,backgroundImage:'',bgUrl:''})}>Gỡ ảnh nền</button>
                </>}
              </div>
              {!isProductLayout && <div className="glass-card p-4 space-y-2.5 hover:!transform-none">
                <p className="font-bold text-mv-fg">Ảnh chính</p>
                <p className="text-slate-400">Sản phẩm, nhân vật hoặc hình minh họa nổi bật.</p>
                {state.image && <div className="mv-hover-zoom rounded-lg"><img src={state.cutout || state.image} alt="Ảnh chính của anh" className="w-full h-32 object-contain rounded-lg" /></div>}
                <label className="mv-btn mv-btn-ghost !flex w-full justify-center !py-2 !text-xs">Tải ảnh chính<input aria-label="Tải ảnh chính" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="sr-only" /></label>
                {(state.image || state.bgUrl || state.backgroundImage) && <details>
                  <summary className="text-[11px] text-slate-400 cursor-pointer select-none py-1 hover:text-slate-200">⚙ Chỉnh ảnh (phóng to · dịch · cách đặt)</summary>
                  <div className="space-y-2.5 pt-2">
                  <label className="block text-slate-300 font-medium">Cách đặt ảnh
                    <select aria-label="Cách đặt ảnh chính" value={state.mainImageFit || (state.templateId === 'spotlight' ? 'contain' : 'cover')} onChange={e=>saveState({...state,mainImageFit:e.target.value as 'cover'|'contain',mainImageZoom:100,templateId:state.templateId || 'editorial'})} className="mv-input mt-1">
                      <option value="cover">Lấp đầy khung — cắt phần dư</option>
                      <option value="contain">Giữ toàn ảnh — không cắt</option>
                    </select>
                  </label>
                  <label className="block text-slate-300 font-medium">Phóng to {((state.mainImageZoom ?? 100) - 100 > 0 ? '+' : '')}{(state.mainImageZoom ?? 100) - 100}<input aria-label="Phóng to ảnh chính" className="w-full accent-indigo-500 cursor-pointer" type="range" min="-100" max="100" value={(state.mainImageZoom ?? 100) - 100} onChange={e=>saveState({...state,mainImageZoom:100 + Number(e.target.value)})}/></label>
                  <label className="block text-slate-300 font-medium">Dịch ảnh ngang<input aria-label="Dịch ảnh chính ngang" className="w-full accent-indigo-500 cursor-pointer" type="range" min="0" max="100" value={state.mainImageX ?? 50} onChange={e=>saveState({...state,mainImageX:Number(e.target.value)})}/></label>
                  <label className="block text-slate-300 font-medium">Dịch ảnh dọc<input aria-label="Dịch ảnh chính dọc" className="w-full accent-indigo-500 cursor-pointer" type="range" min="0" max="100" value={state.mainImageY ?? 50} onChange={e=>saveState({...state,mainImageY:Number(e.target.value)})}/></label>
                  <button type="button" className="mv-btn mv-btn-ghost !px-3 !py-1.5 !text-xs" onClick={()=>saveState({...state,mainImageZoom:100,mainImageX:50,mainImageY:50})}>Đặt lại vị trí ảnh</button>
                  </div>
                </details>}
                {state.image && <div className="flex flex-wrap gap-3">
                  <button type="button" className="mv-btn mv-btn-ghost !px-3 !py-1.5 !text-xs" onClick={()=>saveState({...state,backgroundImage:state.image,image:'',cutout:'',templateId:state.templateId || 'editorial'})}>Chuyển ảnh này làm nền</button>
                  <button type="button" className="mv-btn mv-btn-ghost !px-3 !py-1.5 !text-xs !text-rose-300" onClick={()=>saveState({...state,image:'',cutout:''})}>Gỡ ảnh chính</button>
                </div>}
              </div>}

              {/* Ảnh sản phẩm (combo) + giá — CHỈ cho bố cục "Sản phẩm" */}
              {isProductLayout && <div className="glass-card p-4 space-y-2.5 hover:!transform-none">
                <p className="font-bold text-mv-fg">Ảnh sản phẩm (combo · tối đa 3)</p>
                <p className="text-slate-400">Cho bố cục “Sản phẩm”: nền riêng + sản phẩm nổi ở giữa. Nên dùng ảnh tách nền (PNG trong suốt).</p>
                {(state.products?.length ?? 0) > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {state.products!.map((p, i) => (
                      <div key={i} className="relative rounded-lg bg-ink/[0.04] border border-mv-hair p-1 flex flex-col gap-1">
                        <img src={p} alt={`Sản phẩm ${i + 1}`} className="w-full h-20 object-contain" />
                        <button type="button" aria-label={`Gỡ sản phẩm ${i + 1}`}
                          onClick={() => saveState({ ...state, products: state.products!.filter((_, j) => j !== i) })}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-[13px] leading-none flex items-center justify-center">×</button>
                        <button type="button" aria-label={`Tách nền sản phẩm ${i + 1}`}
                          disabled={cuttingIdx != null}
                          onClick={() => cutoutProductAt(i)}
                          className={`w-full text-[10px] py-1 rounded-md border border-mv-hair text-slate-200 hover:border-indigo-400 ${cuttingIdx != null ? 'opacity-60 pointer-events-none' : ''}`}>
                          {cuttingIdx === i ? '⏳ Đang tách…' : '✂ Tách nền'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {(state.products?.length ?? 0) < 3 && (
                  <label className="mv-btn mv-btn-ghost !flex w-full justify-center !py-2 !text-xs">
                    + Thêm ảnh sản phẩm
                    <input aria-label="Thêm ảnh sản phẩm" type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) addProductRaw(f); e.target.value = ''; }} />
                  </label>
                )}
                <p className="text-[10px] text-slate-500">Up ảnh thường cũng được. Muốn sản phẩm nổi trên nền thì bấm <b>✂ Tách nền</b> trên ảnh.</p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="block text-[11px] text-slate-400">Giá gốc<input value={state.priceOld || ''} onChange={e => saveState({ ...state, priceOld: e.target.value })} placeholder="580K" className="mv-input mt-1 !py-1.5 !text-xs" /></label>
                  <label className="block text-[11px] text-slate-400">Giá sale<input value={state.priceNew || ''} onChange={e => saveState({ ...state, priceNew: e.target.value })} placeholder="419K" className="mv-input mt-1 !py-1.5 !text-xs" /></label>
                </div>
                {(state.products?.length ?? 0) > 0 && <details className="border-t border-mv-hair mt-1 pt-1">
                  <summary className="text-[11px] text-slate-400 cursor-pointer select-none py-1 hover:text-slate-200">⚙ Chỉnh vị trí sản phẩm</summary>
                  <div className="space-y-2.5 pt-2">
                  <label className="block text-[11px] text-slate-300">Phóng to {((state.mainImageZoom ?? 100) - 100 > 0 ? '+' : '')}{(state.mainImageZoom ?? 100) - 100}<input aria-label="Phóng to ảnh chính" className="w-full accent-indigo-500 cursor-pointer" type="range" min="-100" max="100" value={(state.mainImageZoom ?? 100) - 100} onChange={e=>saveState({...state,mainImageZoom:100 + Number(e.target.value)})}/></label>
                  <label className="block text-[11px] text-slate-300">Dịch ngang<input aria-label="Dịch ảnh chính ngang" className="w-full accent-indigo-500 cursor-pointer" type="range" min="0" max="100" value={state.mainImageX ?? 50} onChange={e=>saveState({...state,mainImageX:Number(e.target.value)})}/></label>
                  <label className="block text-[11px] text-slate-300">Dịch dọc<input aria-label="Dịch ảnh chính dọc" className="w-full accent-indigo-500 cursor-pointer" type="range" min="0" max="100" value={state.mainImageY ?? 50} onChange={e=>saveState({...state,mainImageY:Number(e.target.value)})}/></label>
                  <button type="button" className="mv-btn mv-btn-ghost !px-3 !py-1.5 !text-xs" onClick={()=>saveState({...state,mainImageZoom:100,mainImageX:50,mainImageY:50})}>Đặt lại vị trí</button>
                  </div>
                </details>}
              </div>}
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="mv-btn mv-btn-primary w-full !flex justify-center !py-3 !text-sm disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Đang viết nội dung AI…' : '✦ Tạo Lại Bằng AI'}</span>
            </button>

            {statusText && (
              <p className="text-center text-xs text-mv-fg animate-pulse font-medium">
                {statusText}
              </p>
            )}
          </form>

          {/* Facts Review & Verification Section */}
          <div className="pt-3 border-t border-mv-hair">
            <button
              type="button"
              onClick={() => setFactsExpanded(!factsExpanded)}
              className="w-full py-2 flex items-center justify-between text-left hover:text-mv-fg transition-colors text-slate-300"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-mv-fg" />
                <span className="text-xs font-bold">Đối Chiếu Facts Nguồn</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200 font-semibold">
                  {currentFacts.length} ý
                </span>
              </div>
              <div className="flex items-center gap-1 text-slate-400 text-xs">
                <span>{factsExpanded ? 'Thu gọn' : 'Chi tiết'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${factsExpanded ? 'rotate-180' : ''}`} />
              </div>
            </button>

            {factsExpanded && (
              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Trích xuất từ nguồn (chống bịa fact):</span>
                  <button
                    type="button"
                    onClick={handleSyncFactsToStory}
                    className="mv-btn mv-btn-ghost !px-2.5 !py-1 !text-[11px]"
                  >
                    Đồng bộ vào Tiêu Chí
                  </button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1 mv-stagger">
                  {currentFacts.map((fact, fIdx) => {
                    const isIncluded = checkFactInPoster(fact.text);
                    return (
                      <div key={fact.id} className="glass-card !p-2.5 space-y-1.5 hover:!transform-none">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={fact.selected}
                              onChange={(e) => handleToggleFact(fIdx, e.target.checked)}
                              className="rounded border-mv-hair text-mv-fg focus:ring-0 w-3 h-3"
                            />
                            <span className="text-[10px] font-mono text-slate-400">#{fact.id}</span>
                          </label>
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-medium ${
                            isIncluded
                              ? 'bg-indigo-500/15 text-indigo-200 border border-indigo-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}>
                            {isIncluded ? '✓ Đã vào poster' : '⚠ Chưa vào poster'}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={fact.text}
                          onChange={(e) => handleEditFactText(fIdx, e.target.value)}
                          className="mv-input !px-2 !py-1 !text-xs"
                        />
                        <p className="text-[9px] text-slate-500 truncate" title={fact.source_excerpt}>
                          Gốc: {fact.source_excerpt}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          </>}
        </div>
          </>)}
        </div>
      </div>
      </div>
      )}

      {/* Fullscreen xem skin (HTML) */}
      {htmlFull && activeHtmlTemplate && typeof document !== 'undefined' && createPortal((
        <div
          className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
          onClick={() => setHtmlFull(false)}
        >
          <button type="button" onClick={() => setHtmlFull(false)}
            className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-3 py-2 rounded-lg bg-ink/[0.05] hover:bg-ink/[0.08] text-mv-fg text-sm font-semibold border border-mv-hair">
            <X className="w-4 h-4" /> Đóng
          </button>
          <div onClick={(e) => e.stopPropagation()} className="max-h-[92vh] overflow-auto rounded-xl shadow-2xl">
            <TemplateHtmlPreview template={activeHtmlTemplate} content={{}} noFill maxHeightVh={90} />
          </div>
        </div>
      ), document.body)}

      {/* Lightbox Fullscreen Preview Modal */}
      {previewKind && previewUrl && typeof document !== 'undefined' && createPortal((
        <div
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setPreviewKind(null)}
        >
          {/* Modal Header */}
          <div
            className="w-full max-w-5xl flex items-center justify-between pb-3 border-b border-mv-hair"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-mv-fg">
                Xem Trước Poster
              </span>
              <h2 className="text-lg font-bold text-mv-fg">
                {posterNames[previewKind]}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleDownloadSingle(previewKind)}
                className="mv-btn mv-btn-primary !px-4 !py-2 !text-xs"
              >
                <Download className="w-4 h-4" />
                <span>Tải ảnh PNG</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewKind(null)}
                className="mv-btn mv-btn-ghost !p-2"
                title="Đóng (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Central Image View with Navigation */}
          <div
            className="relative flex-1 w-full flex items-center justify-center my-3 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Prev Button */}
            <button
              type="button"
              onClick={handlePrevPreview}
              className="absolute left-2 sm:left-4 z-10 p-3 rounded-full bg-black/60 hover:bg-indigo-400 hover:text-white text-white border border-white/20 backdrop-blur transition-all shadow-xl"
              title="Mẫu trước (Phím ←)"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Poster High-Res Rendered Image */}
            <div key={previewKind} className="mv-hover-zoom mv-fade rounded-2xl shadow-2xl inline-flex">
              <img
                src={previewUrl}
                alt={posterNames[previewKind]}
                className="max-h-[80vh] w-auto max-w-[72vw] object-contain rounded-2xl border border-mv-hair ring-1 ring-mv-hair select-none"
              />
            </div>

            {/* Next Button */}
            <button
              type="button"
              onClick={handleNextPreview}
              className="absolute right-2 sm:right-4 z-10 p-3 rounded-full bg-black/60 hover:bg-indigo-400 hover:text-white text-white border border-white/20 backdrop-blur transition-all shadow-xl"
              title="Mẫu tiếp theo (Phím →)"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Bottom Thumbnails Strip */}
          <div
            className="flex items-center gap-3 bg-black/60 border border-mv-hair px-4 py-2 rounded-2xl backdrop-blur"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mv-seg">
            {(['launch', 'story', 'action'] as PosterKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => openPreview(k)}
                data-active={previewKind === k}
                className="mv-seg-btn !text-xs"
              >
                {posterNames[k]}
              </button>
            ))}
            </div>
            <span className="text-[11px] text-slate-500 border-l border-mv-hair pl-3">
              Dùng phím ← / → để chuyển mẫu · Esc để đóng
            </span>
          </div>
        </div>
      ), document.body)}
      </div>
    </div>
  );
}
