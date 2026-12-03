import { test, expect, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// QC standee: mọi mẫu — chữ nằm trong khổ (lề an toàn 2%), không dòng nào chồng dòng nào.
const OUT = process.env.QC_OUT || path.join(__dirname, '..', 'test-results', 'standee');

async function audit(page: Page, label: string) {
  const bad = await page.locator('svg').evaluateAll((svgs) => {
    const errs: string[] = [];
    const svg = (svgs as SVGSVGElement[]).filter((s) => s.viewBox?.baseVal?.width > 1000).sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
    if (!svg) return ['không thấy bản xem trước'];
    const R = svg.getBoundingClientRect(), safe = R.width * 0.02;
    const rs = [...svg.querySelectorAll('text')].filter((t) => (t.textContent || '').trim()).map((t) => {
      const b = t.getBoundingClientRect();
      return { t: t.textContent!.trim(), x: b.left, y: b.top, w: b.width, h: b.height };
    }).filter((r) => r.w > 1);
    for (const r of rs) if (r.x < R.left + safe - 1 || r.x + r.w > R.right - safe + 1 || r.y < R.top || r.y + r.h > R.bottom) errs.push(`ra lề: "${r.t}"`);
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i], c = rs[j];
      const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
      if (ox > 2 && oy > a.h * 0.35 && oy > c.h * 0.35) errs.push(`chồng: "${a.t}" × "${c.t}"`);
    }
    return errs;
  });
  expect(bad, label).toEqual([]);
}

test('Standee: mọi mẫu sạch layout', async ({ page }) => {
  test.setTimeout(240_000);
  fs.mkdirSync(OUT, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/studio/standee');
  const tpls = page.getByTestId('st-tpl');
  await expect(tpls.first()).toBeVisible({ timeout: 60_000 });
  const flat = page.getByTestId('tab-flat');
  if (await flat.count()) await flat.click();
  const n = await tpls.count();
  expect(n).toBeGreaterThanOrEqual(48);
  for (let i = 0; i < n; i++) {
    await tpls.nth(i).click();
    await page.waitForTimeout(150);
    await audit(page, `mẫu ${i}`);
    await tpls.nth(i).screenshot({ path: path.join(OUT, `st-${String(i).padStart(2, '0')}.png`) });
  }
});
