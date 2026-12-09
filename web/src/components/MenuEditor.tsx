'use client';
// Trình sửa thực đơn dạng bảng: mục → món (tên, giá, mô tả, nhãn) với nút thêm / xoá / đổi thứ tự.
// Dữ liệu thật vẫn là chuỗi văn bản (engine đọc), nên vẫn giữ ô "dán nhanh" cho ai có sẵn menu từ Zalo/Excel.
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ClipboardPaste, Plus, Trash2 } from 'lucide-react';

export interface MEItem { name: string; prices: string[]; desc: string; en: string; tags: string[] }
export interface MESection { title: string; en: string; labels: string[]; items: MEItem[] }
export interface MEConfig {
  en?: boolean; // cột tên tiếng Anh
  desc?: boolean; // cột mô tả
  multiPrice?: boolean; // nhiều cỡ (M / L…) — đặt tên cỡ ở đầu mục
  tags: { id: string; label: string; hint?: string }[];
  parse: (text: string) => MESection[];
  serialize: (secs: MESection[]) => string;
}

const blankItem = (n: number): MEItem => ({ name: '', prices: Array(Math.max(1, n)).fill(''), desc: '', en: '', tags: [] });
const move = <T,>(a: T[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= a.length) return a; const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; return b; };

export function MenuEditor({ value, onChange, config, testId }: { value: string; onChange: (v: string) => void; config: MEConfig; testId: string }) {
  const [secs, setSecs] = useState<MESection[]>(() => config.parse(value));
  const last = useRef(value);
  const [paste, setPaste] = useState(false);
  // đổi từ ngoài (chọn loại quán khác, sửa ô văn bản) → nạp lại bảng
  useEffect(() => { if (value !== last.current) { last.current = value; setSecs(config.parse(value)); } }, [value, config]);
  const commit = (next: MESection[]) => { setSecs(next); const t = config.serialize(next); last.current = t; onChange(t); };
  const upSec = (si: number, f: (s: MESection) => MESection) => commit(secs.map((s, i) => (i === si ? f(s) : s)));
  const upItem = (si: number, ii: number, f: (it: MEItem) => MEItem) => upSec(si, (s) => ({ ...s, items: s.items.map((it, k) => (k === ii ? f(it) : it)) }));
  const nPrice = (s: MESection) => (config.multiPrice ? Math.max(1, s.labels.length) : 1);
  const priceLabel = (s: MESection, k: number) => (nPrice(s) > 1 ? `Giá ${s.labels[k] || k + 1}` : 'Giá');

  return (
    <div className="space-y-3" data-testid={`${testId}-editor`}>
      {secs.map((s, si) => (
        <div key={si} className="rounded-xl border border-mv-hair bg-white" data-testid={`${testId}-sec`}>
          <div className="flex items-center gap-1.5 p-2 border-b border-mv-hair bg-slate-50/60 rounded-t-xl">
            <input className="mv-input !py-1.5 !text-sm font-semibold !w-auto flex-1 min-w-0" value={s.title} placeholder="Tên mục (vd: Cà phê)"
              onChange={(e) => upSec(si, (x) => ({ ...x, title: e.target.value }))} data-testid={`${testId}-sec-title`} />
            {config.en && <input className="mv-input !py-1.5 !text-xs !w-28 sm:!w-36" value={s.en} placeholder="Tiếng Anh" onChange={(e) => upSec(si, (x) => ({ ...x, en: e.target.value }))} />}
            <IconBtn label="Lên" onClick={() => commit(move(secs, si, -1))} disabled={si === 0}><ArrowUp /></IconBtn>
            <IconBtn label="Xuống" onClick={() => commit(move(secs, si, 1))} disabled={si === secs.length - 1}><ArrowDown /></IconBtn>
            <IconBtn label="Xoá mục" danger onClick={() => { if (!s.items.some((x) => x.name) || confirm(`Xoá mục “${s.title || 'không tên'}” và ${s.items.length} món?`)) commit(secs.filter((_, i) => i !== si)); }}><Trash2 /></IconBtn>
          </div>
          {config.multiPrice && (
            <div className="flex items-center gap-1.5 px-2.5 pt-2 text-xs text-mv-muted-2 flex-wrap">
              <span>Cỡ:</span>
              {s.labels.length === 0 && <span className="italic">1 giá</span>}
              {s.labels.map((l, k) => (
                <input key={k} className="mv-input !py-1 !px-2 !text-xs !w-16" value={l} placeholder="M"
                  onChange={(e) => upSec(si, (x) => ({ ...x, labels: x.labels.map((y, j) => (j === k ? e.target.value : y)) }))} />
              ))}
              {s.labels.length < 3 && <button type="button" className="underline hover:text-mv-fg" onClick={() => upSec(si, (x) => { const labels = x.labels.length ? [...x.labels, ['S', 'M', 'L'][x.labels.length] || ''] : ['M', 'L']; return { ...x, labels, items: x.items.map((it) => ({ ...it, prices: [...it.prices, ...Array(Math.max(0, labels.length - it.prices.length)).fill('')] })) }; })}>+ thêm cỡ</button>}
              {s.labels.length > 0 && <button type="button" className="underline hover:text-mv-fg" onClick={() => upSec(si, (x) => { const labels = x.labels.length <= 2 ? [] : x.labels.slice(0, -1); const n = Math.max(1, labels.length); return { ...x, labels, items: x.items.map((it) => ({ ...it, prices: it.prices.slice(0, n) })) }; })}>− bớt cỡ</button>}
            </div>
          )}
          <div className="divide-y divide-mv-hair">
            {s.items.map((it, ii) => (
              <div key={ii} className="p-2 space-y-1.5" data-testid={`${testId}-item`}>
                <div className="flex items-center gap-1.5">
                  <input className="mv-input !py-1.5 !text-sm !w-auto flex-1 min-w-0" value={it.name} placeholder="Tên món"
                    onChange={(e) => upItem(si, ii, (x) => ({ ...x, name: e.target.value }))} data-testid={`${testId}-name`} />
                  {Array.from({ length: nPrice(s) }, (_, k) => (
                    <input key={k} className="mv-input !py-1.5 !text-sm !w-[72px] !px-2 text-right tabular-nums" value={it.prices[k] || ''} placeholder={priceLabel(s, k)} inputMode="decimal"
                      onChange={(e) => upItem(si, ii, (x) => { const p = [...x.prices]; while (p.length <= k) p.push(''); p[k] = e.target.value; return { ...x, prices: p }; })} data-testid={`${testId}-price`} />
                  ))}
                  <IconBtn label="Lên" onClick={() => upSec(si, (x) => ({ ...x, items: move(x.items, ii, -1) }))} disabled={ii === 0}><ArrowUp /></IconBtn>
                  <IconBtn label="Xuống" onClick={() => upSec(si, (x) => ({ ...x, items: move(x.items, ii, 1) }))} disabled={ii === s.items.length - 1}><ArrowDown /></IconBtn>
                  <IconBtn label="Xoá món" danger onClick={() => upSec(si, (x) => ({ ...x, items: x.items.filter((_, k) => k !== ii) }))} testId={`${testId}-del`}><Trash2 /></IconBtn>
                </div>
                {(config.desc || config.en || config.tags.length > 0) && (
                  <div className="flex items-center gap-1.5 flex-wrap pr-[100px] max-sm:pr-0">
                    {config.desc && <input className="mv-input !py-1 !text-xs !w-auto flex-1 min-w-[140px]" value={it.desc} placeholder="Mô tả ngắn (tuỳ chọn)" onChange={(e) => upItem(si, ii, (x) => ({ ...x, desc: e.target.value }))} />}
                    {config.en && <input className="mv-input !py-1 !text-xs !w-36" value={it.en} placeholder="Tên tiếng Anh" onChange={(e) => upItem(si, ii, (x) => ({ ...x, en: e.target.value }))} />}
                    {config.tags.map((t) => {
                      const on = it.tags.includes(t.id);
                      return (
                        <button key={t.id} type="button" title={t.hint} aria-pressed={on} data-tag={t.id}
                          onClick={() => upItem(si, ii, (x) => ({ ...x, tags: on ? x.tags.filter((y) => y !== t.id) : [...x.tags, t.id] }))}
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors ${on ? 'border-mv-accent bg-mv-accent text-white' : 'border-mv-hair text-mv-muted-2 hover:text-mv-fg'}`}>{t.label}</button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
          <button type="button" className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-mv-accent hover:bg-slate-50 rounded-b-xl border-t border-mv-hair"
            onClick={() => upSec(si, (x) => ({ ...x, items: [...x.items, blankItem(nPrice(x))] }))} data-testid={`${testId}-add-item`}>
            <Plus className="w-3.5 h-3.5" /> Thêm món
          </button>
        </div>
      ))}
      <button type="button" className="mv-btn mv-btn-ghost w-full !justify-center !text-sm" data-testid={`${testId}-add-sec`}
        onClick={() => commit([...secs, { title: '', en: '', labels: [], items: [blankItem(1)] }])}>
        <Plus className="w-4 h-4" /> Thêm mục mới
      </button>

      <div className="rounded-xl border border-dashed border-mv-hair">
        <button type="button" onClick={() => setPaste((v) => !v)} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-mv-muted-2 hover:text-mv-fg" data-testid={`${testId}-paste-toggle`} aria-expanded={paste}>
          <ClipboardPaste className="w-3.5 h-3.5" /> <span className="flex-1 text-left">Có sẵn menu? Dán nhanh cả danh sách</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${paste ? 'rotate-180' : ''}`} />
        </button>
        {paste && (
          <div className="px-3 pb-3 space-y-1.5">
            <textarea className="mv-input font-mono !text-xs min-h-[200px]" value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} data-testid={testId} />
            <p className="text-[11px] text-mv-muted-2">Mỗi dòng 1 món: <code>Tên món | Giá</code>. Dòng bắt đầu bằng <code>##</code> là tên mục. Sửa ở đây thì bảng phía trên tự cập nhật.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function IconBtn({ children, label, onClick, disabled, danger, testId }: { children: React.ReactElement<{ className?: string }>; label: string; onClick: () => void; disabled?: boolean; danger?: boolean; testId?: string }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} data-testid={testId}
      className={`shrink-0 grid place-items-center w-7 h-7 rounded-md text-mv-muted-2 disabled:opacity-25 disabled:pointer-events-none ${danger ? 'hover:text-red-600 hover:bg-red-50' : 'hover:text-mv-fg hover:bg-slate-100'}`}>
      <span className="[&>svg]:w-3.5 [&>svg]:h-3.5">{children}</span>
    </button>
  );
}
