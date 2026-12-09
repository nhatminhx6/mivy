import { test, expect, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// QC Tranh thư pháp: mọi tranh × (cột dọc / dòng ngang) × mọi font — chữ nằm trong mặt tranh, không chữ nào đè nhau,
// không quá nhỏ, ấn son có mặt; file in đúng khổ (mặt + lề xén 3mm + lề vạch 10mm); PDF tải được; không lỗi trang.
const OUT = process.env.QC_OUT || path.join(__dirname, '..', '..', 'output', 'thuphap', 'qc');
fs.mkdirSync(OUT, { recursive: true });

async function checkText(page: Page, label: string) {
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    const svg = document.querySelector('[data-testid="tp-face"] svg') as SVGSVGElement;
    const vb = svg.viewBox.baseVal;
    const ts = Array.from(svg.querySelectorAll('[data-tp-text] text')).filter((t) => (t.textContent || '').trim()).map((t) => {
      const b = (t as SVGTextElement).getBBox();
      return { s: t.textContent || '', x: b.x, y: b.y, w: b.width, h: b.height, seal: !!t.closest('[filter*="seal"]') };
    });
    if (!ts.length) out.push('không có chữ');
    for (const t of ts) {
      if (t.x < vb.x || t.y < vb.y || t.x + t.w > vb.x + vb.width || t.y + t.h > vb.y + vb.height) out.push(`lòi ngoài: ${t.s}`);
      if (!t.seal && t.h < 6) out.push(`chữ quá nhỏ: ${t.s} (${t.h.toFixed(1)}mm)`);
    }
    // đè nhau: so hộp thu gọn (bỏ đệm trên/dưới của font viết tay)
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const A = ts[i], B = ts[j];
      if (A.seal && B.seal) continue;
      const ka = A.h * 0.25, kb = B.h * 0.25;
      const ix = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
      const iy = Math.min(A.y + A.h - ka, B.y + B.h - kb) - Math.max(A.y + ka, B.y + kb);
      if (ix > 1 && iy > 1) out.push(`đè: "${A.s}" × "${B.s}" (${ix.toFixed(1)}×${iy.toFixed(1)}mm)`);
    }
    return out;
  });
  expect(bad, label).toEqual([]);
}

test('Tranh thư pháp: tranh × kiểu viết × font, file in, PDF', async ({ page }) => {
  test.setTimeout(900_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1500, height: 1000 });
  await page.goto('/studio/thuphap');
  await page.getByTestId('tp-tpl').first().waitFor({ timeout: 60_000 });
  // kho lớn, chia nhóm: mỗi nhóm có mẫu; rải QC trong từng nhóm (tối đa 6 tranh/nhóm, cả ngang lẫn dọc)
  const cats = page.getByTestId('tp-cats').getByRole('button');
  const nc = await cats.count();
  expect(nc).toBeGreaterThanOrEqual(9);
  let total = 0;
  for (let c = 1; c < nc; c++) {
    await cats.nth(c).click();
    const tpl = page.getByTestId('tp-tpl');
    const n = await tpl.count();
    expect(n, `nhóm ${c} rỗng`).toBeGreaterThan(0);
    const picks = Array.from(new Set([0, 1, Math.floor(n / 3), Math.floor(n / 2), Math.floor((2 * n) / 3), n - 1])).filter((i) => i < n);
    for (const i of picks) {
      await tpl.nth(i).click();
      const id = await tpl.nth(i).getAttribute('data-art');
      await page.locator(`[data-testid="tp-face"] image[data-tp-art="${id}"]`).waitFor();
      const ok = await page.evaluate(async () => { const im = document.querySelector('[data-testid="tp-face"] image') as SVGImageElement; const u = im.getAttribute('href')!; const r = await fetch(u); return r.ok; });
      expect(ok, `ảnh tranh ${id} không tải được`).toBe(true);
      for (const dir of ['Cột dọc (kiểu cổ)', 'Dòng ngang']) {
        await page.getByTestId('tp-dir').getByRole('button', { name: dir }).click();
        await page.waitForTimeout(120);
        await checkText(page, `${id} · ${dir}`);
        const seal = await page.locator('[data-testid="tp-face"] [filter*="seal"]').count();
        expect(seal, `${id}: thiếu ấn son`).toBeGreaterThan(0);
      }
      await page.getByTestId('tp-dir').getByRole('button', { name: 'Cột dọc (kiểu cổ)' }).click();
      await page.getByTestId('tp-face').screenshot({ path: path.join(OUT, `${c}-${id}.png`) });
      total++;
    }
  }
  expect(total).toBeGreaterThan(40);
  await cats.first().click();
  await expect(page.getByTestId('tp-more')).toBeVisible();
  await page.getByTestId('tp-orient').getByRole('button', { name: 'Tranh dọc' }).click();
  expect(await page.getByTestId('tp-tpl').count()).toBeGreaterThan(10);
  await page.getByTestId('tp-orient').getByRole('button', { name: 'Mọi chiều' }).click();

  // mọi font trên tranh đầu, cả 2 kiểu viết
  await page.getByTestId('tp-tpl').first().click();
  const fonts = page.getByTestId('tp-fonts').getByRole('button');
  for (let f = 0; f < await fonts.count(); f++) {
    await fonts.nth(f).click();
    for (const dir of ['Cột dọc (kiểu cổ)', 'Dòng ngang']) {
      await page.getByTestId('tp-dir').getByRole('button', { name: dir }).click();
      await page.waitForTimeout(150);
      await checkText(page, `font ${f} · ${dir}`);
    }
  }

  // chữ dài + nhiều dòng vẫn vừa
  await page.getByTestId('tp-field-poem').fill('Công cha như núi Thái Sơn\nNghĩa mẹ như nước trong nguồn chảy ra\nMột lòng thờ mẹ kính cha\nCho tròn chữ hiếu mới là đạo con');
  for (const dir of ['Cột dọc (kiểu cổ)', 'Dòng ngang']) {
    await page.getByTestId('tp-dir').getByRole('button', { name: dir }).click();
    await page.waitForTimeout(150);
    await checkText(page, `thơ dài · ${dir}`);
    await page.getByTestId('tp-face').screenshot({ path: path.join(OUT, `tho-dai-${dir === 'Dòng ngang' ? 'ngang' : 'doc'}.png`) });
  }

  // file in: khổ 120cm → viewBox = W + 2×(3+10)
  await page.getByTestId('tp-sizes').getByRole('button').nth(2).click();
  const vb = await page.evaluate(() => { const v = (document.querySelector('[data-testid="tp-print"] svg') as SVGSVGElement).viewBox.baseVal; return { w: v.width, h: v.height }; });
  expect(Math.round(vb.w)).toBe(1200 + 26);

  const dl = page.waitForEvent('download', { timeout: 120_000 });
  await page.getByTestId('tp-pdf').click();
  const d = await dl;
  const p = path.join(OUT, d.suggestedFilename());
  await d.saveAs(p);
  expect(fs.statSync(p).size).toBeGreaterThan(200_000);

  expect(errors, 'lỗi trang').toEqual([]);
});
