// Đếm số mẫu mỗi engine: cộng mọi export mảng tên *TEMPLATES / *PRESETS. Chạy: npx tsx scripts/count-templates.mts
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve('src/lib');
const rows: [string, number][] = [];
for (const f of fs.readdirSync(dir).filter((f) => /-engine\.tsx?$/.test(f))) {
  try {
    const m = await import(path.join(dir, f));
    const n = Object.entries(m).filter(([k, v]) => /(TEMPLATES|PRESETS|TPLS|LOOKS|SAMPLES)$/.test(k) && Array.isArray(v)).reduce((s, [, v]) => s + (v as unknown[]).length, 0);
    rows.push([f.replace(/-engine\.tsx?$/, ''), n]);
  } catch (e) { rows.push([f + ' (lỗi import)', -1]); }
}
rows.sort((a, b) => a[1] - b[1]);
console.log(rows.map(([k, n]) => `${n}\t${k}`).join('\n'));
