import { test, expect, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// QC danh thiếp: mọi mẫu × nội dung thường/dài — chữ nằm trong thẻ (chừa lề an toàn 3mm), không dòng nào chồng dòng nào.
const OUT = process.env.QC_OUT || path.join(__dirname, '..', 'test-results', 'cardvisit');

async function audit(page: Page, label: string) {
  const bad = await page.locator('svg').evaluateAll((svgs) => {
    const errs: string[] = [];
    // 2 svg lớn nhất trong khung xem trước = mặt trước + mặt sau
    const big = svgs.filter((s) => (s as SVGSVGElement).getBoundingClientRect().width > 250) as SVGSVGElement[];
    for (const svg of big.slice(-2)) {
      const R = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
      const k = R.width / vb.width, safe = 30 * k; // 3mm lề an toàn, quy ra px màn hình
      // viewBox có thể gồm lề xén → khung thẻ thật = R (không bleed trong preview)
      const rs = [...svg.querySelectorAll('text')].filter((t) => (t.textContent || '').trim()).map((t) => {
        const b = t.getBoundingClientRect();
        return { t: t.textContent!.trim(), x: b.left, y: b.top, w: b.width, h: b.height };
      });
      for (const r of rs) {
        if (r.w < 2) continue;
        if (r.x < R.left + safe - 1 || r.x + r.w > R.right - safe + 1 || r.y < R.top + 2 || r.y + r.h > R.bottom - 2) errs.push(`ra lề: "${r.t}"`);
      }
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i], c = rs[j];
        const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
        // chữ cái mờ làm nền (monogram, 1 ký tự) được phép nằm dưới chữ khác
        if (ox > 2 && oy > a.h * 0.35 && oy > c.h * 0.35 && a.t.length > 2 && c.t.length > 2) errs.push(`chồng: "${a.t}" × "${c.t}"`);
      }
    }
    return errs;
  });
  expect(bad, label).toEqual([]);
}

test('Danh thiếp: mọi mẫu sạch, chữ dài không tràn', async ({ page }) => {
  test.setTimeout(240_000);
  fs.mkdirSync(OUT, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/cardvisit');
  const tpls = page.getByTestId('cv-tpl');
  await expect(tpls.first()).toBeVisible({ timeout: 60_000 });
  const n = await tpls.count();
  expect(n).toBeGreaterThanOrEqual(66);
  await page.getByTestId('tab-flat').click();
  for (let i = 0; i < n; i++) {
    await tpls.nth(i).click();
    await page.waitForTimeout(120);
    await audit(page, `mẫu ${i}`);
    if (i % 4 === 0 || i >= 48) await page.locator('svg').evaluateAll(() => 0).then(() => tpls.nth(i).screenshot({ path: path.join(OUT, `cv-${String(i).padStart(2, '0')}.png`) }));
    if (i >= 48) await page.getByTestId('cv-back').screenshot({ path: path.join(OUT, `cv-${String(i).padStart(2, '0')}-back.png`) });
  }
  const fill = async (k: string, v: string) => { const el = page.getByTestId(`cv-${k}`); if (await el.count()) await el.fill(v); };
  await fill('name', 'Nguyễn Trần Hoàng Gia Khánh');
  await fill('company', 'CÔNG TY TNHH THƯƠNG MẠI DỊCH VỤ AN KHANG');
  await fill('email', 'giakhanh.nguyen@ankhanggroup.com.vn');
  await fill('address', '68 Nguyễn Văn Linh, P. Tân Phong, Q.7, TP.HCM');
  for (let i = 0; i < n; i += (i >= 48 ? 1 : 4)) {
    await tpls.nth(i).click();
    await page.waitForTimeout(120);
    await audit(page, `chữ dài · mẫu ${i}`);
  }
});
