// chụp thumbnail mẫu (nút template) từ vị trí `from` → ghép 1 ảnh. node _tplshots.mjs <url> <testid> <from> <out> [cols]
import { chromium } from '@playwright/test'; import fs from 'node:fs';
const [url, tid, from, out, cols = '5'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
await p.goto(url); await p.waitForTimeout(8000);
const t = p.getByTestId(tid); const n = await t.count(); const shots = [];
for (let i = +from; i < n; i++) { await t.nth(i).scrollIntoViewIfNeeded(); await p.waitForTimeout(150); shots.push((await t.nth(i).screenshot()).toString('base64')); }
await p.setViewportSize({ width: 1600, height: 900 });
await p.setContent(`<body style="margin:0;background:#E7E5E0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px;padding:10px">${shots.map((s) => `<img src="data:image/png;base64,${s}" style="width:100%">`).join('')}</body>`);
await p.waitForTimeout(500); fs.writeFileSync(out, await p.screenshot({ type: 'jpeg', quality: 82, fullPage: true })); await b.close(); console.log('ok', n, shots.length);
