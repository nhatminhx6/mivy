import { test, expect } from '@playwright/test';

// QC: sticker sale dán lên poster HTML — mọi mẫu hiện SVG, chữ nằm gọn trong hình, không tràn khỏi poster; 4 góc đều đúng chỗ.
const OUT = process.env.QC_OUT;

test('Sticker sale trên poster HTML', async ({ page }) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/marketing');
  const preview = page.locator('[data-testid="ad-preview"]');
  await preview.waitFor({ timeout: 30_000 });
  await page.getByRole('button', { name: '🎨 Thiết kế & Trang trí' }).first().click();
  const sel = page.locator('[data-testid="sticker-select"]');
  await expect(sel).toBeVisible();
  const ids = (await sel.locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))).filter((v) => v !== 'none');
  expect(ids.length).toBeGreaterThanOrEqual(43);

  const check = async (id: string, tag: string) => {
    const svg = preview.locator(`svg[data-sticker="${id}"]`).first();
    await expect(svg, `${tag}: chưa thấy sticker`).toHaveCount(1);
    const bad = await svg.evaluate((s) => {
      const sb = s.getBoundingClientRect(); const out: string[] = [];
      const shapes = [...s.querySelectorAll('polygon,rect')].map((e) => e.getBoundingClientRect());
      for (const t of s.querySelectorAll('text')) {
        const r = t.getBoundingClientRect();
        if (r.left < sb.left - 1 || r.right > sb.right + 1 || r.top < sb.top - 1 || r.bottom > sb.bottom + 1) out.push(`chữ "${t.textContent}" tràn poster`);
        const inShape = shapes.some((b) => r.left >= b.left - 2 && r.right <= b.right + 2 && r.top >= b.top - 2 && r.bottom <= b.bottom + 2);
        if (!inShape) out.push(`chữ "${t.textContent}" tràn khỏi hình`);
      }
      return out;
    });
    expect(bad, tag).toEqual([]);
  };

  for (const id of ids) {
    await sel.selectOption(id); await page.waitForTimeout(150);
    await check(id, id);
    if (OUT) await preview.screenshot({ path: `${OUT}/${id}.png` });
  }
  // Mọi mẫu poster × 4 dáng × 2 góc trên: sticker không đè chữ/nút của poster
  const overlaps: string[] = [];
  const skins = await page.locator('[data-testid=skin-btn]').evaluateAll((b) => b.map((x) => x.getAttribute('data-mau')!));
  for (const sk of skins) {
    await page.locator(`[data-testid=skin-btn][data-mau="${sk}"]`).click();
    for (const id of ['sale-burst', 'flash', 'freeship', 'combo']) {
      await sel.selectOption(id);
      for (const c of ['↖', '↗']) {
        await page.getByRole('button', { name: c, exact: true }).click(); await page.waitForTimeout(350);
        await check(id, `${sk} ${id} ${c}`);
        const hit = await preview.evaluate((root, id) => {
          const svg = root.querySelector(`svg[data-sticker="${id}"]`)!;
          const shapes = [...svg.querySelectorAll('polygon,rect')].map((e) => e.getBoundingClientRect());
          const els = [...root.querySelectorAll('*')].filter((e) => e.closest('svg[data-sticker]') === null && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 0));
          const hits: string[] = [];
          for (const e of els) {
            const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
            const ov = shapes.some((b) => Math.min(r.right, b.right) - Math.max(r.left, b.left) > 3 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 3);
            if (ov) hits.push(e.textContent!.trim().slice(0, 30));
          }
          return hits;
        }, id);
        if (hit.length) overlaps.push(`${sk} ${id} ${c}: ${hit.join(' | ')}`);
        if (OUT && id === 'combo') await preview.screenshot({ path: `${OUT}/skin-${sk}-${'↖↗'.indexOf(c)}.png` });
      }
    }
  }
  console.log('OVERLAPS', overlaps.length, '\n' + overlaps.join('\n'));
  expect(overlaps, 'sticker đè chữ/nút poster').toEqual([]);
  expect(errors).toEqual([]);
});
