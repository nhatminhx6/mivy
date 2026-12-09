import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Clock, Lightbulb, Wand2 } from 'lucide-react';
import { GUIDES, GUIDE_SLUGS, getGuide, type GuideBlock } from '@/lib/guides';
import { GuideHeader, GuideFooter } from '../GuideChrome';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mivy.vn').replace(/\/$/, '');

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDE_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = getGuide(params.slug);
  if (!g) return {};
  const url = `${siteUrl}/huong-dan/${g.slug}`;
  return {
    title: g.metaTitle,
    description: g.metaDescription,
    keywords: g.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      locale: 'vi_VN',
      url,
      siteName: 'Mivy',
      title: g.metaTitle,
      description: g.metaDescription,
      publishedTime: g.published,
      modifiedTime: g.updated,
    },
    twitter: { card: 'summary_large_image', title: g.metaTitle, description: g.metaDescription },
  };
}

function Block({ b }: { b: GuideBlock }) {
  switch (b.type) {
    case 'p':
      return <p className="text-slate-300 leading-relaxed">{b.text}</p>;
    case 'ul':
      return (
        <ul className="list-disc pl-6 space-y-2 text-slate-300 leading-relaxed marker:text-indigo-300">
          {b.items.map((it) => <li key={it}>{it}</li>)}
        </ul>
      );
    case 'ol':
      return (
        <ol className="list-decimal pl-6 space-y-2 text-slate-300 leading-relaxed marker:text-indigo-300 marker:font-bold">
          {b.items.map((it) => <li key={it}>{it}</li>)}
        </ol>
      );
    case 'table':
      return (
        <div className="overflow-x-auto rounded-xl border border-mv-hair">
          <table className="w-full text-sm text-left">
            <thead className="bg-ink/[0.03]">
              <tr>{b.head.map((h, i) => <th key={i} className="px-4 py-3 font-semibold text-mv-fg">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-mv-hair">
              {b.rows.map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j} className="px-4 py-3 text-slate-400 align-top">{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'tip':
      return (
        <div className="flex gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-sm text-slate-300 leading-relaxed">
          <Lightbulb className="w-5 h-5 shrink-0 text-indigo-300 mt-0.5" />
          <p>{b.text}</p>
        </div>
      );
  }
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const g = getGuide(params.slug);
  if (!g) notFound();
  const url = `${siteUrl}/huong-dan/${g.slug}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: g.title,
      description: g.metaDescription,
      inLanguage: 'vi-VN',
      datePublished: g.published,
      dateModified: g.updated,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'Mivy', url: siteUrl },
      publisher: { '@type': 'Organization', name: 'Mivy', url: siteUrl },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: g.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Mivy', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Hướng dẫn', item: `${siteUrl}/huong-dan` },
        { '@type': 'ListItem', position: 3, name: g.title, item: url },
      ],
    },
  ];

  const others = GUIDES.filter((o) => o.slug !== g.slug).slice(0, 3);

  return (
    <div className="flex flex-col min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <GuideHeader />

      <main className="flex-1 px-6">
        <article className="max-w-3xl mx-auto pt-12 pb-16">
          <nav aria-label="breadcrumb" className="text-sm text-slate-500 mb-6">
            <Link href="/" className="hover:text-mv-fg">Mivy</Link>
            <span className="mx-2">/</span>
            <Link href="/huong-dan" className="hover:text-mv-fg">Hướng dẫn</Link>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight mb-4 text-mv-fg">{g.title}</h1>
          <p className="text-lg text-slate-400 leading-relaxed mb-4">{g.excerpt}</p>
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 mb-10">
            <Clock className="w-3.5 h-3.5" /> {g.readMinutes} phút đọc · cập nhật{' '}
            {new Date(g.updated).toLocaleDateString('vi-VN')}
          </p>

          <div className="space-y-10">
            {g.sections.map((s) => (
              <section key={s.h2} className="space-y-4">
                <h2 className="text-2xl font-extrabold text-mv-fg">{s.h2}</h2>
                {s.blocks.map((b, i) => <Block key={i} b={b} />)}
              </section>
            ))}
          </div>

          {/* CTA giữa bài → studio */}
          <div className="glass-card hover:!transform-none my-12 p-7 sm:p-8 text-center">
            <p className="text-slate-400 mb-4">Không muốn tự canh khổ, tràn lề, vạch cắt? Studio Mivy làm sẵn.</p>
            <Link href={g.cta.href} className="mv-btn mv-btn-primary !px-7 !py-3.5">
              <Wand2 className="w-5 h-5" /> {g.cta.label} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold text-mv-fg">Câu hỏi thường gặp</h2>
            {g.faqs.map((f) => (
              <div key={f.q} className="glass-card hover:!transform-none p-6">
                <h3 className="text-[15px] font-bold text-mv-fg mb-2">{f.q}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.a}</p>
              </div>
            ))}
          </section>

          <section className="mt-12">
            <h2 className="text-lg font-bold text-mv-fg mb-4">Liên quan</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {g.related.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="flex items-center justify-between gap-3 rounded-xl border border-mv-hair px-4 py-3 text-sm text-slate-300 hover:text-mv-fg hover:border-indigo-500/40 transition-colors">
                    {r.label} <ArrowRight className="w-4 h-4 shrink-0 text-indigo-300" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-12">
            <h2 className="text-lg font-bold text-mv-fg mb-4">Bài khác</h2>
            <ul className="space-y-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/huong-dan/${o.slug}`} className="text-indigo-300 hover:underline">{o.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>

      <GuideFooter />
    </div>
  );
}
