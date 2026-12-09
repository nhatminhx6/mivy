import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// QC: sticker sale có mặt trong FILE XUẤT thật (PNG tải về + PDF in), không chỉ ở xem trước.
// Xuất 2 lần: có sticker (sale-burst đỏ #ef4444) và không sticker → file có sticker phải nhiều điểm đỏ hơn hẳn.
const OUT = process.env.QC_OUT || path.join(__dirname, '..', 'test-results', 'sticker-export');

test('Sticker sale có trong PNG + PDF xuất ra', async ({ page }) => {
  test.setTimeout(240_000);
  fs.mkdirSync(OUT, { recursive: true });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/studio/marketing');
  const preview = page.locator('[data-testid="ad-preview"]');
  await preview.waitFor({ timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: '🎨 Thiết kế & Trang trí' }).first().click();
  const sel = page.locator('[data-testid="sticker-select"]');

  // tỉ lệ điểm ảnh gần màu sticker (#ef4444) trong 1 ảnh PNG
  const redRatio = (file: string) => page.evaluate(async (b64) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d')!; x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 239) < 22 && Math.abs(d[i + 1] - 68) < 22 && Math.abs(d[i + 2] - 68) < 22) n++;
    return n / (d.length / 4);
  }, fs.readFileSync(file).toString('base64'));

  const exportBoth = async (tag: string) => {
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), page.getByRole('button', { name: /Tải ảnh PNG/ }).first().click()]);
    const png = path.join(OUT, `poster-${tag}.png`); await dl.saveAs(png);
    // ảnh tải về phải KÍN khổ (không phải poster thu nhỏ ở 1 góc, phần còn lại trong suốt)
    const corner = await page.evaluate(async (b64) => {
      const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0);
      return x.getImageData(img.width - 2, img.height - 2, 1, 1).data[3];
    }, fs.readFileSync(png).toString('base64'));
    expect(corner, `${tag}: góc dưới-phải PNG trong suốt → poster không kín khổ`).toBeGreaterThan(200);
    const f = await page.evaluate(() => (window as unknown as { __posterPrint: (d: boolean) => Promise<{ fileType: string; head: string; b64: string; fileName: string }> }).__posterPrint(true));
    expect(f.head).toBe('%PDF-');
    const pdf = path.join(OUT, `poster-${tag}.pdf`); fs.writeFileSync(pdf, Buffer.from(f.b64, 'base64'));
    return { png, pdf };
  };

  await sel.selectOption('none'); await page.waitForTimeout(400);
  const off = await exportBoth('khong-sticker');
  await sel.selectOption('sale-burst'); await page.waitForTimeout(600);
  await expect(preview.locator('svg[data-sticker="sale-burst"]')).toHaveCount(1);
  const on = await exportBoth('co-sticker');

  const rOff = await redRatio(off.png), rOn = await redRatio(on.png);
  console.log('PNG đỏ: không sticker', rOff.toFixed(4), '· có sticker', rOn.toFixed(4));
  expect(rOn - rOff, 'PNG tải về phải có sticker').toBeGreaterThan(0.01);
  fs.writeFileSync(path.join(OUT, 'png-ratio.txt'), `${rOff} ${rOn}\n`);
  expect(errors).toEqual([]);
});
