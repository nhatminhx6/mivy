// Chụp ảnh preview THẬT cho từng trang /mau/[slug]: mở mỗi studio 1 lần, chụp hình thu nhỏ trong nút mẫu
// (đã là render code của mẫu đó) ở độ nét ×3 → public/mau/<slug>.jpg. Cần dev/prod server đang chạy.
//   node scripts/gen-mau-preview.mjs [baseURL=http://localhost:3009] [route...]
// Thêm mẫu mới → chạy lại (chỉ chụp ảnh còn thiếu; --force để chụp lại hết).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'public/mau');
const args = process.argv.slice(2);
const force = args.includes('--force');
const rest = args.filter((a) => a !== '--force');
const BASE = (rest[0] && rest[0].startsWith('http') ? rest.shift() : 'http://localhost:3009').replace(/\/$/, '');
const only = new Set(rest);

const INDEX = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/lib/template-index.json'), 'utf8'));
const byRoute = new Map();
for (const m of INDEX) (byRoute.get(m.route) || byRoute.set(m.route, []).get(m.route)).push(m);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 3 });
let shot = 0, miss = [];

async function doRoute(route, list) {
  const todo = list.filter((m) => force || !fs.existsSync(path.join(OUT, `${m.slug}.jpg`)));
  if (!todo.length) return;
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}/studio/${route}`, { waitUntil: 'domcontentloaded', timeout: 90_000 });
    const sel = 'button[data-testid$="-tpl"], button[data-testid="cut-preset"]';
    await page.waitForSelector(sel, { timeout: 60_000 });
    await page.waitForTimeout(2500); // font + thumbnail render
    const btns = page.locator(sel);
    const n = await btns.count();
    // map nút ↔ mẫu: ưu tiên data-mau, không có thì theo thứ tự mảng (studio render đủ list theo thứ tự)
    const maus = await btns.evaluateAll((els) => els.map((e) => e.getAttribute('data-mau')));
    for (const m of todo) {
      let i = maus.indexOf(m.id);
      if (i < 0 && n === list.length) i = list.indexOf(m);
      if (i < 0) { miss.push(m.slug); continue; }
      const b = btns.nth(i);
      await b.scrollIntoViewIfNeeded();
      // chụp phần hình (svg/canvas/img đầu tiên trong nút), không lấy chữ tên mẫu
      const art = b.locator('svg, canvas, img').first();
      const target = (await art.count()) ? art : b;
      await target.screenshot({ path: path.join(OUT, `${m.slug}.jpg`), type: 'jpeg', quality: 82 });
      shot++;
    }
  } catch (e) {
    console.warn(`[${route}] lỗi: ${String(e).split('\n')[0]}`);
    miss.push(...todo.map((m) => m.slug));
  } finally {
    await page.close();
  }
}

const routes = [...byRoute.keys()].filter((r) => !only.size || only.has(r));
const POOL = 3;
for (let i = 0; i < routes.length; i += POOL) {
  await Promise.all(routes.slice(i, i + POOL).map((r) => doRoute(r, byRoute.get(r))));
  process.stdout.write(`\r${Math.min(i + POOL, routes.length)}/${routes.length} route · ${shot} ảnh`);
}
await browser.close();
console.log(`\n[gen-mau-preview] chụp ${shot} ảnh → public/mau · thiếu ${miss.length}`);
if (miss.length) fs.writeFileSync(path.join(OUT, '_missing.txt'), miss.join('\n') + '\n');
