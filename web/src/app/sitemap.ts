import { MetadataRoute } from 'next';
import { NICHE_SLUGS } from '@/lib/landingNiches';
import { STUDIO_SEO_SLUGS } from '@/lib/studioSeo';
import { MAU } from '@/lib/mau';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mivy.vn').replace(/\/$/, '');
  // Không ghi lastModified = lúc build: ngày nào cũng "mới" → Google coi là nhiễu và bỏ qua.

  const landingPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/in`,
      changeFrequency: 'weekly' as const,
      priority: 0.88,
    },
    ...NICHE_SLUGS.map((slug) => ({
      url: `${baseUrl}/in/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
  ];

  // Mọi trang sản phẩm /studio/* (nguồn: product-catalog qua studioSeo).
  const studioPages: MetadataRoute.Sitemap = STUDIO_SEO_SLUGS.map((slug) => ({
    url: `${baseUrl}/studio/${slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.72,
  }));

  return [
    {
      url: baseUrl,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/mau`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pricing`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...landingPages,
    ...studioPages,
    ...MAU.map((m) => ({
      url: `${baseUrl}/mau/${m.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
