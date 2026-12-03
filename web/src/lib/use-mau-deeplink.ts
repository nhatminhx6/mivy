'use client';
// Deep-link từ trang SEO /mau/<slug>: studio mở với ?mau=<id mẫu> → chọn sẵn mẫu đó (chạy 1 lần khi mount).
import { useEffect } from 'react';

export function useMauDeepLink<T extends { id: string }>(list: readonly T[], pick: (t: T) => void) {
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('mau');
    const t = id ? list.find((x) => x.id === id) : undefined;
    if (t) pick(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Bản cho studio chọn mẫu bằng handler viết thẳng trong onClick: nút mẫu gắn `data-mau={t.id}`,
 *  hook chờ nút render (font/canvas có thể tải chậm) rồi bấm hộ đúng 1 lần. */
export function useMauClickDeepLink() {
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('mau');
    if (!id) return;
    let n = 0;
    const iv = window.setInterval(() => {
      const el = document.querySelector<HTMLElement>(`[data-mau="${CSS.escape(id)}"]`);
      if (el) { el.click(); window.clearInterval(iv); } else if (++n > 60) window.clearInterval(iv);
    }, 150);
    return () => window.clearInterval(iv);
  }, []);
}
