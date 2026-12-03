// Khung chung cho trang /mau (nav + footer gọn), server component.
import Link from 'next/link';

export function MauShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 glass-panel border-b border-mv-hair px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-mv-accent text-white font-extrabold text-lg">M</span>
            <span className="text-lg font-black tracking-tight text-mv-fg">mivy</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/mau" className="text-mv-muted hover:text-mv-fg">Kho mẫu</Link>
            <Link href="/in" className="text-mv-muted hover:text-mv-fg hidden sm:inline">Sản phẩm in</Link>
            <Link href="/studio/print-custom" className="mv-btn mv-btn-primary">Gửi yêu cầu in</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 px-4 sm:px-6 py-8 sm:py-12">{children}</main>
      <footer className="border-t border-mv-hair px-6 py-6 text-center text-sm text-mv-muted">
        Mivy — thiết kế miễn phí, xuất file in chuẩn, nhận in cả đơn lẻ.
      </footer>
    </div>
  );
}

export function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-mv-muted mb-5 flex flex-wrap gap-1.5">
      {items.map((it, i) => (
        <span key={i} className="flex gap-1.5">
          {i > 0 && <span aria-hidden>›</span>}
          {it.href ? <Link href={it.href} className="hover:text-mv-fg hover:underline">{it.name}</Link> : <span className="text-mv-fg">{it.name}</span>}
        </span>
      ))}
    </nav>
  );
}

export const breadcrumbLd = (site: string, items: { name: string; href?: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    ...(it.href ? { item: `${site}${it.href}` } : {}),
  })),
});
