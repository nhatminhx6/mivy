// Trang tổng kho mẫu /mau — hub liên kết nội bộ tới mọi trang /mau/[slug] (Google bò theo đây).
import type { Metadata } from 'next';
import Link from 'next/link';
import { MAU, mauGroups } from '@/lib/mau';
import { ogImageUrl } from '@/lib/studioSeo';
import { MauShell, Crumbs, breadcrumbLd } from '@/components/MauShell';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mivy.vn').replace(/\/$/, '');
const TITLE = `Kho ${MAU.length}+ mẫu thiết kế in ấn miễn phí — sticker, thiệp, bao bì, menu…`;
const DESC = `Hơn ${MAU.length} mẫu thiết kế sẵn cho sticker, thiệp mời, tem nhãn, bao bì, menu, ly, áo… Chọn mẫu, sửa online miễn phí, xuất file in chuẩn rồi gửi yêu cầu in — nhận cả đơn lẻ.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE}/mau` },
  openGraph: {
    title: TITLE, description: DESC, url: `${SITE}/mau`, type: 'website', siteName: 'Mivy', locale: 'vi_VN',
    images: [{ url: ogImageUrl(`Kho ${MAU.length}+ mẫu thiết kế in`, 'Chọn mẫu · sửa online miễn phí · file in chuẩn'), width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC },
};

export default function MauIndex() {
  const groups = mauGroups();
  const crumbs = [{ name: 'Trang chủ', href: '/' }, { name: 'Kho mẫu' }];
  return (
    <MauShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(SITE, crumbs)) }} />
      <div className="max-w-6xl mx-auto text-mv-fg">
        <Crumbs items={crumbs} />
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">Kho {MAU.length}+ mẫu thiết kế in ấn</h1>
        <p className="text-mv-muted text-lg max-w-3xl mb-8">{DESC}</p>
        <nav aria-label="Nhảy tới sản phẩm" className="flex flex-wrap gap-2 mb-10">
          {groups.map((g) => (
            <a key={g.route} href={`#${g.route}`} className="text-sm font-semibold px-3 py-1.5 rounded-lg border border-mv-hair hover:bg-mv-accent-soft">
              {g.name} <span className="text-mv-muted">({g.items.length})</span>
            </a>
          ))}
        </nav>
        <div className="space-y-10">
          {groups.map((g) => (
            <section key={g.route} id={g.route} className="scroll-mt-24">
              <div className="flex items-baseline justify-between gap-3 mb-3">
                <h2 className="text-xl font-extrabold">Mẫu {g.name.toLowerCase()}</h2>
                <Link href={`/studio/${g.route}`} className="text-sm font-semibold text-mv-accent hover:underline shrink-0">Thiết kế {g.name.toLowerCase()} →</Link>
              </div>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((m) => (
                  <li key={m.slug}>
                    <Link href={`/mau/${m.slug}`} className="inline-block text-sm font-semibold px-3 py-1.5 rounded-lg bg-mv-accent-soft text-mv-accent hover:underline">{m.name}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </MauShell>
  );
}
