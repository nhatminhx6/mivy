// Gom MỌI mẫu của các engine (lib/*-engine.tsx: *_TEMPLATES, CUT_PRESETS) thành 1 file JSON tĩnh
// cho trang SEO /mau/[slug]. Engine là 'use client' nên server component không import trực tiếp được
// → đọc mã nguồn bằng regex. Chạy tự động trước `next build` (prebuild) — thêm mẫu là có trang.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const LIB = path.join(ROOT, 'src/lib');
const STUDIO = path.join(ROOT, 'src/app/studio');
const OUT = path.join(LIB, 'template-index.json');

const slugify = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// khối `export const NAME = [ ... ];` (đóng bằng `];` đầu dòng)
function block(src, name) {
  const i = src.indexOf(`export const ${name}`);
  if (i < 0) return '';
  const j = src.indexOf('\n];', i);
  return src.slice(i, j < 0 ? undefined : j);
}
const ITEM = /\{\s*id:\s*'([^']+)',\s*(?:kind:\s*'([^']+)',\s*)?(?:name|label):\s*'([^']+)'/g;
// dạng helper: T('id', 'Tên hiển thị', ...) — chỉ nhận khi đối số 2 trông như TÊN (có dấu cách/hoa/dấu),
// bỏ T('grand', 'red', ...) vì đối số 2 là id bảng màu.
const HELPER = /\bT\(\s*'([a-z0-9-]+)',\s*'([^']+)'/g;
const looksLikeName = (s) => /[\sA-ZÀ-ỹ·]/.test(s);

const out = [];
const seen = new Set();
const push = (route, id, name) => {
  if (!fs.existsSync(path.join(STUDIO, route))) return;
  let slug = `${route}-${slugify(name)}`;
  if (seen.has(slug)) slug = `${slug}-${slugify(id)}`;
  if (seen.has(slug)) return;
  seen.add(slug);
  out.push({ slug, route, id, name });
};

for (const f of fs.readdirSync(LIB).filter((f) => /-engine\.tsx?$/.test(f)).sort()) {
  const src = fs.readFileSync(path.join(LIB, f), 'utf8');
  if (f.startsWith('cutout-')) {
    for (const m of block(src, 'CUT_PRESETS').matchAll(ITEM)) push(m[2] || 'sticker', m[1], m[3]);
    continue;
  }
  const route = f.replace(/-engine\.tsx?$/, '');
  const v = src.match(/^export const ([A-Z0-9_]+_TEMPLATES)\b/m)?.[1];
  if (!v) continue;
  const b = block(src, v);
  for (const m of b.matchAll(ITEM)) push(route, m[1], m[3]);
  for (const m of b.matchAll(HELPER)) if (looksLikeName(m[2])) push(route, m[1], m[2]);
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{') + '\n');
console.log(`[gen-template-index] ${out.length} mẫu → ${path.relative(ROOT, OUT)}`);
