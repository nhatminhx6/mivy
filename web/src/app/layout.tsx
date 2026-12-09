import type { Metadata, Viewport } from 'next';
import './fonts.css';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mivy.vn';

export const viewport: Viewport = {
  themeColor: '#07090e',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Mivy — Thiết kế & đặt in online, xuất file in chuẩn miễn phí',
    template: '%s | Mivy Studio',
  },
  description:
    'Tự thiết kế thiệp cưới, sticker, tem nhãn, hộp giấy, card visit… online miễn phí rồi xuất file in chuẩn (tràn lề, vạch cắt, CMYK, chữ outline) và gửi yêu cầu in. Nhận cả đơn lẻ, số lượng ít, báo giá nhanh qua Zalo.',
  keywords: [
    'thiết kế online miễn phí',
    'xuất file in chuẩn',
    'đặt in online',
    'in theo yêu cầu',
    'in số lượng ít',
    'thiết kế thiệp cưới online',
    'in sticker tem nhãn',
    'thiết kế bao bì hộp giấy',
    'file in chuẩn bleed cmyk',
    'xưởng in tphcm',
  ],
  authors: [{ name: 'Mivy Team', url: siteUrl }],
  creator: 'Mivy',
  publisher: 'Mivy Studio',
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: siteUrl,
    siteName: 'Mivy Studio',
    title: 'Mivy — Thiết kế & đặt in online, xuất file in chuẩn miễn phí',
    description:
      'Thiết kế thiệp cưới, sticker, tem nhãn, bao bì, card visit… online miễn phí, xuất file in chuẩn rồi gửi yêu cầu in. Nhận cả đơn lẻ.',
    images: [
      {
        url: `${siteUrl}/og?t=${encodeURIComponent('Thiết kế & đặt in online')}&s=${encodeURIComponent('Xuất file in chuẩn miễn phí · nhận cả đơn lẻ')}`,
        width: 1200,
        height: 630,
        alt: 'Mivy — Thiết kế & đặt in online, xuất file in chuẩn miễn phí',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mivy — Thiết kế & đặt in online, xuất file in chuẩn miễn phí',
    description:
      'Thiết kế thiệp cưới, sticker, tem nhãn, bao bì… online miễn phí, xuất file in chuẩn rồi gửi yêu cầu in.',
    images: [`${siteUrl}/og?t=${encodeURIComponent('Thiết kế & đặt in online')}&s=${encodeURIComponent('Xuất file in chuẩn miễn phí · nhận cả đơn lẻ')}`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: 'Mivy Studio',
        description: 'Thiết kế & đặt in online, xuất file in chuẩn miễn phí',
        inLanguage: 'vi-VN',
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${siteUrl}/#software`,
        name: 'Mivy Studio',
        applicationCategory: 'DesignApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'VND',
        },
        description:
          'Công cụ thiết kế online miễn phí cho dân in: thiệp, sticker, tem nhãn, bao bì, card visit… xuất file in chuẩn (tràn lề, vạch cắt, CMYK) rồi đặt in, nhận cả đơn lẻ.',
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${siteUrl}/#business`,
        name: 'Mivy — Thiết kế & đặt in',
        url: siteUrl,
        description:
          'Dịch vụ in ấn theo yêu cầu: thiệp cưới, sticker, tem nhãn, bao bì, card visit, menu… Tự thiết kế miễn phí, file in chuẩn, nhận cả đơn lẻ số lượng ít. Giao hàng toàn quốc.',
        areaServed: [
          { '@type': 'City', name: 'Thành phố Hồ Chí Minh' },
          { '@type': 'Country', name: 'Việt Nam' },
        ],
        priceRange: '₫',
        knowsLanguage: 'vi',
      },
    ],
  };

  return (
    <html lang="vi">
      <head>
        {/* Font tự host (src/app/fonts.css) thay cho Google Fonts <link> chặn render; giữ nguyên tên
            family vì engine canvas/SVG gọi 'Be Vietnam Pro' theo tên (next/font sẽ đổi tên → vỡ chữ). */}
        <link rel="preload" href="/fonts/gf/BeVietnamPro-400-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/gf/BeVietnamPro-400-vietnamese.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-mv-bg text-mv-fg min-h-screen selection:bg-mv-accent selection:text-white">
        {children}
      </body>
    </html>
  );
}
