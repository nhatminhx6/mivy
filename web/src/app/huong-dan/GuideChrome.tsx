// Khung chung (nav + footer) cho mục /huong-dan — server component, cùng style landing /in.
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function GuideHeader() {
  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-mv-hair px-6 py-3.5">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-mv-accent text-white font-extrabold text-lg">M</span>
          <span className="text-lg font-black tracking-tight text-mv-fg">mivy</span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/huong-dan" className="hidden sm:inline text-sm font-semibold text-slate-400 hover:text-mv-fg transition-colors">Hướng dẫn</Link>
          <Link href="/in" className="hidden sm:inline text-sm font-semibold text-slate-400 hover:text-mv-fg transition-colors">Dịch vụ in</Link>
          <Link href="/studio" className="mv-btn mv-btn-primary">Vào Studio <ArrowRight className="w-4 h-4" /></Link>
        </nav>
      </div>
    </header>
  );
}

export function GuideFooter() {
  return (
    <footer className="border-t border-mv-hair py-8 px-6 text-sm text-slate-500">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid place-items-center w-6 h-6 rounded-md bg-mv-accent text-white font-extrabold text-xs">M</span>
          <span className="font-bold text-mv-fg">mivy</span>
          <span>· web thiết kế miễn phí + dịch vụ in</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/huong-dan" className="hover:text-mv-fg transition-colors">Hướng dẫn</Link>
          <Link href="/in" className="hover:text-mv-fg transition-colors">Dịch vụ in</Link>
          <Link href="/studio/print-custom" className="hover:text-mv-fg transition-colors">Đặt in theo yêu cầu</Link>
          <p>© {new Date().getFullYear()} Mivy</p>
        </div>
      </div>
    </footer>
  );
}
