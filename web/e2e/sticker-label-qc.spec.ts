import { test, expect, type Page } from '@playwright/test';

// QC Tem nhãn (engine Satori): mọi bố cục × cặp font × chữ ngắn/dài —
// nội dung không tràn khỏi tem, file in đúng mm + bleed 2mm, chữ đã thành nét, có lớp In + CutContour 1 nét liền.
const TEXTS = ['Nến Sả Chanh', 'Bánh Quy Bơ Hạnh Nhân Đặc Biệt', 'Trà'];

async function grabPrint(page: Page) {
  return page.evaluate(async () => {
    let blob: Blob | null = null;
    const orig = URL.createObjectURL;
    URL.createObjectURL = (b: Blob | MediaSource) => { blob = b as Blob; return orig(b); };
    (document.querySelector('[data-testid=lb-svg]') as HTMLButtonElement).click();
    for (let i = 0; i < 40 && !blob; i++) await new Promise((r) => setTimeout(r, 50));
    URL.createObjectURL = orig;
    return blob ? await (blob as Blob).text() : '';
  });
}

async function audit(page: Page, label: string) {
  await expect(page.locator('[data-testid="lb-preview"][data-ready="1"]')).toHaveCount(1, { timeout: 15_000 });
  // 1) artwork: mọi nét vẽ (trừ defs/mask/clip) nằm trong khung → không tràn/cụt
  const art = await page.locator('[data-testid="lb-preview"] img').evaluate((img: HTMLImageElement) => {
    const raw = decodeURIComponent(img.src.split(',')[1]);
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-99999px;top:0';
    host.innerHTML = raw;
    document.body.appendChild(host);
    const svg = host.querySelector('svg')!;
    const vb = svg.viewBox.baseVal;
    // đo vị trí đã render (tính cả transform xoay), quy về đơn vị viewBox
    svg.setAttribute('width', String(vb.width)); svg.setAttribute('height', String(vb.height));
    const sr = svg.getBoundingClientRect();
    let worst = 0;
    svg.querySelectorAll('path, image').forEach((el) => {
      if (el.closest('defs, mask, clipPath')) return;
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) return;
      worst = Math.max(worst, sr.left - b.left, sr.top - b.top, b.right - sr.right, b.bottom - sr.bottom);
    });
    // nền/ảnh phủ gần kín tem mà nằm SAU chữ trong thứ tự vẽ = che mất chữ
    const els = [...svg.querySelectorAll('path, image')].filter((el) => !el.closest('defs, mask, clipPath'));
    const firstPath = els.findIndex((el) => el.tagName === 'path' && el.getBoundingClientRect().width < sr.width * 0.8);
    const covers = els.some((el, i) => i > firstPath && el.tagName === 'image' && (() => { const b = el.getBoundingClientRect(); return b.width > sr.width * 0.9 && b.height > sr.height * 0.9; })());
    host.remove();
    return { worst, covers };
  });
  expect(art.worst, `${label}: nội dung tràn ${art.worst.toFixed(1)}px khỏi tem`).toBeLessThan(2);
  expect(art.covers, `${label}: nền/hình phủ đè lên chữ`).toBe(false);

  // 2) file in
  const txt = await grabPrint(page);
  const r = await page.evaluate(async (s) => {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-99999px;top:0';
    host.innerHTML = s;
    document.body.appendChild(host);
    const svg = host.querySelector('svg')!;
    const cut = svg.querySelector('#CutContour path') as SVGPathElement;
    const b = cut.getBBox(), vb = svg.viewBox.baseVal;
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    let decodes = true; try { await im.decode(); } catch { decodes = false; }
    const out = {
      w: parseFloat(svg.getAttribute('width')!), h: parseFloat(svg.getAttribute('height')!),
      cutW: b.width, cutH: b.height, bleedL: b.x - vb.x, bleedT: b.y - vb.y,
      subpaths: (cut.getAttribute('d')!.match(/M/g) || []).length,
      hasIn: !!svg.querySelector('#In'), hasText: !!svg.querySelector('text'), decodes,
    };
    host.remove();
    return out;
  }, txt);
  expect(r.decodes, `${label}: file in mở được`).toBe(true);
  expect(r.hasIn, `${label}: có lớp In`).toBe(true);
  expect(r.hasText, `${label}: chữ phải thành nét`).toBe(false);
  expect(r.subpaths, `${label}: đường cắt 1 nét liền`).toBe(1);
  expect(Math.abs(r.bleedL - 2), `${label}: bleed trái 2mm`).toBeLessThan(0.05);
  expect(Math.abs(r.bleedT - 2), `${label}: bleed trên 2mm`).toBeLessThan(0.05);
  expect(Math.abs(r.w - (r.cutW + 4)), `${label}: khổ file = cắt + 2×bleed`).toBeLessThan(0.1);
  expect(Math.abs(Math.max(r.cutW, r.cutH) - 50), `${label}: cạnh dài ${Math.max(r.cutW, r.cutH)}mm ≠ 50mm`).toBeLessThan(0.2);
}

test('tem nhãn: mọi bố cục × font × độ dài chữ', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/studio/sticker?mode=label');
  await expect(page.locator('[data-testid="lb-layouts"] button').first()).toBeVisible({ timeout: 30_000 });
  const layouts = page.locator('[data-testid="lb-layouts"] button');
  const fonts = page.locator('[data-testid="lb-fonts"] button');
  const nFonts = await fonts.count();
  let i = 0;
  const nLayouts = await layouts.count();
  expect(nLayouts).toBeGreaterThanOrEqual(14);
  for (let li = 0; li < nLayouts; li++) {
    await layouts.nth(li).click();
    for (const t of TEXTS) {
      await page.locator('[data-testid="lb-name"]').fill(t);
      await fonts.nth(i++ % nFonts).click();
      await audit(page, `${await layouts.nth(li).getAttribute('title')} · "${t}"`);
    }
  }
  // xáo gợi ý ra đủ 12 mẫu
  await page.locator('[data-testid="lb-shuffle"]').click();
  await expect(page.locator('[data-testid="lb-suggest"] img')).toHaveCount(12, { timeout: 30_000 });
});
