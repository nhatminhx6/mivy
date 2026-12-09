import { test, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { auditFile, type FileAudit, type Verdict } from './print-audit-lib';

// AUDIT FILE IN: với MỌI studio, bấm từng nút tải file in (data-testid chứa pdf/svg/dieline), lưu file, rồi chấm bằng
// code: khổ = thành phẩm + bleed, vạch cắt, CMYK/RGB, chữ outline, DPI ảnh, TrimBox/BleedBox.
// Chạy:  npm run qc:print            (AUDIT_LABEL=before|after, AUDIT_ONLY=invitation,label để chạy vài studio)
// Kết quả: ../output/print-audit/results-<label>/<studio>.json + report.md (bảng trước/sau nếu có cả 2 nhãn).

const ROOT = path.join(__dirname, '..');
const OUT = process.env.AUDIT_OUT || path.join(ROOT, '..', 'output', 'print-audit');
const LABEL = process.env.AUDIT_LABEL || 'after';
const ONLY = (process.env.AUDIT_ONLY || '').split(',').filter(Boolean);
const STUDIO_DIR = path.join(ROOT, 'src', 'app', 'studio');
const SKIP = new Set(['sticker', 'keychain']); // cutout do session khác lo

// Ưu tiên báo cáo theo chiến lược: thiệp → tem nhãn → card → menu → còn lại
const PRIORITY = ['invitation', 'greeting', 'cards', 'label', 'seal', 'cardvisit', 'menubook', 'menuboard', 'pricelist'];

function studios() {
  const list: { name: string; ids: string[] }[] = [];
  for (const name of fs.readdirSync(STUDIO_DIR)) {
    const dir = path.join(STUDIO_DIR, name);
    if (!fs.statSync(dir).isDirectory() || SKIP.has(name)) continue;
    if (ONLY.length && !ONLY.includes(name)) continue;
    const ids = new Set<string>();
    const walk = (d: string) => fs.readdirSync(d).forEach((f) => {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) return walk(p);
      if (!/\.tsx?$/.test(f)) return;
      for (const m of fs.readFileSync(p, 'utf8').matchAll(/data-testid="([a-z0-9-]*(?:pdf|svg|dieline)[a-z0-9-]*)"/g)) ids.add(m[1]);
    });
    walk(dir);
    if (ids.size) list.push({ name, ids: Array.from(ids).sort() });
  }
  return list.sort((a, b) => {
    const pa = PRIORITY.indexOf(a.name), pb = PRIORITY.indexOf(b.name);
    return (pa < 0 ? 99 : pa) - (pb < 0 ? 99 : pb) || a.name.localeCompare(b.name);
  });
}

export interface Row { studio: string; id: string; file?: string; error?: string; audit?: FileAudit }

// mỗi studio 1 file JSON (worker song song không ghi đè nhau); chạy lẻ AUDIT_ONLY chỉ thay studio đó
function saveRows(studio: string, rows: Row[]) {
  const d = path.join(OUT, `results-${LABEL}`);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, `${studio}.json`), JSON.stringify(rows, null, 1));
  writeReport();
}

const ICON: Record<Verdict, string> = { ok: '✅', warn: '⚠️', fail: '❌', na: '·' };
const COLS: [keyof FileAudit, string][] = [['size', 'Khổ'], ['bleed', 'Bleed'], ['marks', 'Vạch cắt'], ['color', 'Màu'], ['text', 'Chữ outline'], ['dpi', 'DPI'], ['boxes', 'Trim/BleedBox']];

function load(label: string): Row[] {
  const d = path.join(OUT, `results-${label}`);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => f.endsWith('.json')).flatMap((f) => { try { return JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) as Row[]; } catch { return []; } });
}
const cell = (r?: Row, k?: keyof FileAudit) => {
  if (!r) return '';
  if (r.error) return '💥';
  const c = r.audit?.[k!] as { v: Verdict } | undefined;
  return c ? ICON[c.v] : '';
};
const score = (r?: Row) => (!r ? '' : r.error ? '💥' : COLS.filter(([k]) => (r.audit?.[k] as { v: Verdict }).v === 'ok' || (r.audit?.[k] as { v: Verdict }).v === 'na').length + '/' + COLS.length);

function writeReport() {
  const before = load('before'), after = load('after');
  const key = (r: Row) => `${r.studio}|${r.id}`;
  const bMap = new Map(before.map((r) => [key(r), r])), aMap = new Map(after.map((r) => [key(r), r]));
  const keys = Array.from(new Set([...before, ...after].map(key))).sort((x, y) => {
    const [sx] = x.split('|'), [sy] = y.split('|');
    const px = PRIORITY.indexOf(sx), py = PRIORITY.indexOf(sy);
    return (px < 0 ? 99 : px) - (py < 0 ? 99 : py) || x.localeCompare(y);
  });
  const L: string[] = [];
  L.push('# Audit file in — Mivy', '');
  L.push(`Cập nhật: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · chạy \`npm run qc:print\` (spec \`web/e2e/print-audit.spec.ts\`).`, '');
  L.push('Tiêu chí: **Khổ** = trang đúng thành phẩm + bleed (+ chỗ vạch cắt) · **Bleed** ≥ 2mm · **Vạch cắt** vector · **Màu** CMYK · **Chữ outline** (không còn text cần font trong vùng in) · **DPI** ảnh ≥ 300 (khổ > 45cm: 150, > 1m: 72) · **Trim/BleedBox** khai báo trong PDF. SVG là file vector phụ (chỉ chấm khổ mm, chữ outline, nét cắt, DPI).', '');
  L.push('✅ đạt · ⚠️ cần xem · ❌ lỗi · 💥 không tải được · · không áp dụng', '');
  const sum = (rows: Row[]) => {
    const pdf = rows.filter((r) => r.audit?.kind === 'pdf');
    const full = pdf.filter((r) => COLS.every(([k]) => ['ok', 'na'].includes((r.audit![k] as { v: Verdict }).v)));
    return `${rows.length} file (${pdf.length} PDF) · PDF đạt đủ 7 tiêu chí: **${full.length}/${pdf.length}** · lỗi tải: ${rows.filter((r) => r.error).length}`;
  };
  if (before.length) L.push(`- **Trước:** ${sum(before)}`);
  if (after.length) L.push(`- **Sau:** ${sum(after)}`);
  L.push('');
  const both = before.length && after.length;
  L.push(`| Studio | Nút | Thành phẩm | ${COLS.map(([, h]) => h).join(' | ')} | ${both ? 'Trước → Sau' : 'Điểm'} |`);
  L.push(`|---|---|---|${COLS.map(() => ':-:').join('|')}|:-:|`);
  for (const k of keys) {
    const b = bMap.get(k), a = aMap.get(k) || b;
    const [s, id] = k.split('|');
    const cells = COLS.map(([c]) => { const cb = cell(b, c), ca = cell(aMap.get(k), c); return both && b && aMap.get(k) && cb !== ca ? `${cb}→${ca}` : cell(a, c); });
    L.push(`| ${s} | \`${id}\` | ${a?.audit?.trim || ''} | ${cells.join(' | ')} | ${both ? `${score(b)} → ${score(aMap.get(k))}` : score(a)} |`);
  }
  L.push('', '## Chi tiết lỗi (bản mới nhất)', '');
  for (const k of keys) {
    const r = aMap.get(k) || bMap.get(k)!;
    if (r.error) { L.push(`- **${r.studio} \`${r.id}\`** 💥 ${r.error}`); continue; }
    const bad = COLS.filter(([c]) => ['fail', 'warn'].includes((r.audit![c] as { v: Verdict }).v)).map(([c, h]) => `${h}: ${(r.audit![c] as { note: string }).note}`);
    if (bad.length) L.push(`- **${r.studio} \`${r.id}\`** — ${bad.join(' · ')}`);
  }
  fs.writeFileSync(path.join(OUT, 'report.md'), L.join('\n') + '\n');
}

async function tryDownload(page: Page, id: string, dir: string): Promise<{ file?: string; error?: string }> {
  const btn = page.locator(`[data-testid="${id}"]`).first();
  if (!(await btn.count())) return { error: 'không thấy nút' };
  if (!(await btn.isVisible())) { await btn.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {}); }
  if (!(await btn.isVisible())) return { error: 'nút bị ẩn (tab/tuỳ chọn khác)' };
  if (await btn.isDisabled()) return { error: 'nút bị khoá' };
  const dialogs: string[] = [];
  const onDialog = (d: { message: () => string; dismiss: () => Promise<void> }) => { dialogs.push(d.message()); d.dismiss().catch(() => {}); };
  page.on('dialog', onDialog);
  try {
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 150_000 }), btn.click()]);
    const p = path.join(dir, `${id}__${dl.suggestedFilename()}`);
    await dl.saveAs(p);
    return { file: p };
  } catch (e) {
    return { error: dialogs[0] ? `alert: ${dialogs[0].slice(0, 120)}` : `không có file tải về (${String((e as Error).message).split('\n')[0].slice(0, 80)})` };
  } finally { page.off('dialog', onDialog); }
}

test.describe.configure({ mode: 'parallel' });

for (const s of studios()) {
  test(`file in: ${s.name}`, async ({ page }) => {
    test.setTimeout(30 * 60_000);
    await page.setViewportSize({ width: 1440, height: 1100 });
    const dir = path.join(OUT, 'files', LABEL, s.name);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const rows: Row[] = [];
    await page.goto(`/studio/${s.name}`, { timeout: 180_000 });
    // chờ studio dựng xong: nút tải đầu tiên xuất hiện
    await page.locator(s.ids.map((id) => `[data-testid="${id}"]`).join(',')).first().waitFor({ state: 'attached', timeout: 180_000 }).catch(() => {});
    await page.waitForTimeout(2500);
    for (const id of s.ids) {
      const r = await tryDownload(page, id, dir);
      const row: Row = { studio: s.name, id, file: r.file && path.relative(OUT, r.file), error: r.error };
      if (r.file) { try { row.audit = auditFile(r.file, fs.readFileSync(r.file)); } catch (e) { row.error = 'không đọc được file: ' + (e as Error).message; } }
      rows.push(row);
    }
    saveRows(s.name, rows);
  });
}
