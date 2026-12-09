import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { GUIDES } from '@/lib/guides';
import { NICHES } from '@/lib/landingNiches';
import { GuideHeader, GuideFooter } from './GuideChrome';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mivy.vn').replace(/\/$/, '');
const TITLE = 'Hướng dẫn chuẩn bị file in — bleed, CMYK, sticker bế, thiệp cưới | Mivy';
const DESC =
  'Kiến thức in ấn dễ hiểu: file in chuẩn là gì, tràn lề (bleed), CMYK và RGB, chuẩn bị file sticker bế, kích thước thiệp cưới, in số lượng ít tại TP.HCM.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: ['hướng dẫn in ấn', 'chuẩn bị file in', ...GUIDES.flatMap((g) => g.keywords.slice(0, 2))],
  alternates: { canonical: `${siteUrl}/huong-dan` },
  openGraph: { type: 'website', locale: 'vi_VN', url: `${siteUrl}/huong-dan`, siteName: 'Mivy', title: TITLE, description: DESC },
};

export default function GuideIndexPage() {
  const listJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: GUIDES.map((g, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${siteUrl}/huong-dan/${g.slug}`,
      name: g.title,
    })),
  };

  return (
    <div className="flex flex-col min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }} />
      <GuideHeader />

      <main className="flex-1">
        <section className="pt-16 pb-10 px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ink/[0.03] border border-mv-hair text-slate-200 text-[13px] font-semibold mb-6">
              <BookOpen className="w-4 h-4 text-indigo-300" />
              <span>Hướng dẫn in ấn</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.1] mb-5 text-mv-fg">
              Làm file in đúng ngay lần đầu
            </h1>
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Những lỗi khiến xưởng trả file — thiếu tràn lề, sai hệ màu, ảnh mờ, đường bế sai — giải thích ngắn gọn, có ví dụ.
            </p>
          </div>
        </section>

        <section className="pb-16 px-6">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            {GUIDES.map((g) => (
              <Link key={g.slug} href={`/huong-dan/${g.slug}`} className="glass-card p-7 flex flex-col group">
                <h2 className="text-lg font-bold text-mv-fg mb-2 group-hover:text-indigo-300 transition-colors">{g.title}</h2>
                <p className="text-slate-400 text-sm leading-relaxed flex-1">{g.excerpt}</p>
                <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {g.readMinutes} phút đọc</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-indigo-300">Đọc <ArrowRight className="w-3.5 h-3.5" /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="pb-16 px-6">
          <div className="max-w-5xl mx-auto">
            <p className="text-center text-xs uppercase tracking-wider text-slate-500 mb-4">Cần in ngay</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {NICHES.map((n) => (
                <Link key={n.slug} href={`/in/${n.slug}`} className="px-4 py-2 rounded-full border border-mv-hair text-slate-300 text-sm hover:text-mv-fg hover:border-indigo-500/40 transition-colors">
                  {n.product}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <GuideFooter />
    </div>
  );
}
