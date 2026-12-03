// QC deep-link trang SEO /mau → studio: mở /studio/<route>?mau=<id> (mẫu KHÔNG phải mặc định)
// và kiểm nút mẫu đó đang ở trạng thái "được chọn" (class/aria khác hẳn các nút còn lại).
import { test, expect } from '@playwright/test';
import INDEX from '../src/lib/template-index.json';

type Mau = { slug: string; route: string; id: string; name: string };
const byRoute = new Map<string, Mau[]>();
for (const m of INDEX as Mau[]) (byRoute.get(m.route) || byRoute.set(m.route, []).get(m.route)!).push(m);

test.describe.configure({ mode: 'parallel' });

for (const [route, list] of byRoute) {
  const target = list[Math.min(2, list.length - 1)];
  test(`deep-link ${route} → ${target.id}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto(`/studio/${route}?mau=${encodeURIComponent(target.id)}`);
    const btns = page.locator('button[data-testid$="-tpl"], button[data-testid="cut-preset"]');
    await expect(btns.first()).toBeVisible({ timeout: 30_000 });
    // chờ hook chọn mẫu chạy xong (bản click có thể đợi font/canvas)
    await page.waitForTimeout(2500);
    const info = await btns.evaluateAll((els) =>
      els.map((e) => ({ sig: `${e.className}|${e.getAttribute('aria-pressed')}|${e.getAttribute('data-active')}`, mau: e.getAttribute('data-mau'), text: (e.textContent || '').trim() })),
    );
    // nút "được chọn" = nút có chữ ký class/aria xuất hiện đúng 1 lần
    const count = new Map<string, number>();
    info.forEach((i) => count.set(i.sig, (count.get(i.sig) || 0) + 1));
    const active = info.filter((i) => count.get(i.sig) === 1);
    expect(active.length, `không xác định được nút đang chọn ở ${route}`).toBeGreaterThanOrEqual(1);
    const hit = active.some((a) => a.mau === target.id || a.text.includes(target.name));
    expect(hit, `${route}: đang chọn "${active.map((a) => a.text.slice(-30)).join(' / ')}" thay vì "${target.name}"`).toBe(true);
  });
}
