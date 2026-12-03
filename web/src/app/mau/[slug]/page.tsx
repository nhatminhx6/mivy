// Trang SEO cho TỪNG mẫu (vd /mau/sticker-tem-cam-on): SSR chữ thật + schema, nút mở studio chọn sẵn mẫu.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MAU, getMau, mauOfRoute, mauStudioHref, mauTitle } from '@/lib/mau';
import { ogImageUrl, studioProduct } from '@/lib/studioSeo';
import { MauShell, Crumbs, breadcrumbLd } from '@/components/MauShell';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mivy.vn').replace(/\/$/, '');

export const dynamicParams = false;
export function generateStaticParams() {
  return MAU.map((m) => ({ slug: m.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const m = getMau(params.slug);
  if (!m) return {};
  const p = studioProduct(m.route);
  const url = `${SITE}/mau/${m.slug}`;
  const title = `Mẫu ${p.name.toLowerCase()} “${m.name}” — thiết kế miễn phí, file in chuẩn`;
  const description = `Mẫu ${p.name.toLowerCase()} ${m.name}: sửa chữ, thêm logo/ảnh online miễn phí, xuất file in chuẩn (tràn lề, vạch cắt, CMYK) rồi gửi yêu cầu in. Nhận cả đơn lẻ, giao TP.HCM & toàn quốc.`;
  const og = ogImageUrl(mauTitle(m), `Mẫu ${p.name.toLowerCase()} · sửa online miễn phí`);
  return {
    title,
    description,
    keywords: [`mẫu ${p.name.toLowerCase()}`, `mẫu ${p.name.toLowerCase()} ${m.name.toLowerCase()}`, ...p.keywords.slice(0, 6)],
    alternates: { canonical: url },
    openGraph: { title: `${mauTitle(m)} | Mivy`, description, url, type: 'website', siteName: 'Mivy', locale: 'vi_VN', images: [{ url: og, width: 1200, height: 630, alt: mauTitle(m) }] },
    twitter: { card: 'summary_large_image', title: `${mauTitle(m)} | Mivy`, description, images: [og] },
  };
}

export default function MauPage({ params }: { params: { slug: string } }) {
  const m = getMau(params.slug);
  if (!m) notFound();
  const p = studioProduct(m.route);
  const pl = p.name.toLowerCase();
  const siblings = mauOfRoute(m.route).filter((x) => x.slug !== m.slug);
  const crumbs = [
    { name: 'Trang chủ', href: '/' },
    { name: 'Kho mẫu', href: '/mau' },
    { name: p.name, href: `/studio/${m.route}` },
    { name: m.name },
  ];
  const ld = [
    breadcrumbLd(SITE, crumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: mauTitle(m),
      url: `${SITE}/mau/${m.slug}`,
      inLanguage: 'vi-VN',
      isAccessibleForFree: true,
      genre: `Mẫu ${pl}`,
      image: ogImageUrl(mauTitle(m), `Mẫu ${pl} · sửa online miễn phí`),
      publisher: { '@id': `${SITE}/#business` },
    },
  ];

  return (
    <MauShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="max-w-3xl mx-auto text-mv-fg">
        <Crumbs items={crumbs} />
        <div className="mv-label mb-2">Mẫu {pl}</div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight mb-4">
          Mẫu {pl} “{m.name}”
        </h1>
        <p className="text-mv-muted text-lg leading-relaxed mb-7">
          {p.blurb} Mẫu <b className="text-mv-fg">{m.name}</b> dựng sẵn bố cục, màu và font. Anh/chị chỉ cần sửa chữ, thêm logo hoặc ảnh,
          xem trước 3D rồi tải file in chuẩn hoặc gửi yêu cầu in luôn.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mb-10">
          <Link href={mauStudioHref(m)} className="mv-btn mv-btn-primary !px-7 !py-3.5 !text-[15px] justify-center">
            Dùng mẫu này — miễn phí →
          </Link>
          <Link href="/studio/print-custom" className="mv-btn mv-btn-ghost !px-7 !py-3.5 !text-[15px] justify-center">
            Có file sẵn? Gửi yêu cầu in
          </Link>
        </div>

        <section className="grid sm:grid-cols-2 gap-6 mb-10">
          <div className="glass-card p-6">
            <h2 className="font-bold mb-3">File in xuất ra đã chuẩn</h2>
            <ul className="space-y-1.5 text-mv-muted text-[15px]">
              <li>✓ Đúng khổ thành phẩm, tràn lề (bleed) 2–3mm</li>
              <li>✓ Vạch cắt / đường bế cho xưởng</li>
              <li>✓ Hệ màu CMYK, ảnh ≥ 300 DPI</li>
              <li>✓ Chữ đã outline — không lỗi font khi in</li>
            </ul>
          </div>
          <div className="glass-card p-6">
            <h2 className="font-bold mb-3">Đặt in qua Mivy</h2>
            <ol className="space-y-1.5 text-mv-muted text-[15px] list-decimal pl-5">
              <li>Sửa mẫu, bấm “Gửi yêu cầu in”</li>
              <li>Nhận báo giá qua Zalo, cọc</li>
              <li>Duyệt bản in mẫu rồi mới in lô</li>
              <li>Giao tận nơi — nhận cả đơn lẻ, số lượng ít</li>
            </ol>
          </div>
        </section>

        {siblings.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-extrabold mb-4">Mẫu {pl} khác</h2>
            <div className="flex flex-wrap gap-2">
              {siblings.map((s) => (
                <Link key={s.slug} href={`/mau/${s.slug}`} className="text-sm font-semibold px-3 py-1.5 rounded-lg bg-mv-accent-soft text-mv-accent hover:underline">
                  {s.name}
                </Link>
              ))}
            </div>
          </section>
        )}
        <p className="text-sm text-mv-muted">
          Xem thêm: <Link href={`/studio/${m.route}`} className="text-mv-accent font-semibold hover:underline">Thiết kế {pl} online</Link> ·{' '}
          <Link href="/mau" className="text-mv-accent font-semibold hover:underline">Toàn bộ kho mẫu</Link>
        </p>
      </article>
    </MauShell>
  );
}
