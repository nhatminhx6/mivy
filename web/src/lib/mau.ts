// Kho mẫu cho trang SEO /mau/[slug]. Dữ liệu sinh bởi scripts/gen-template-index.mjs (chạy ở prebuild).
import INDEX from './template-index.json';
import { studioProduct } from './studioSeo';

export type Mau = { slug: string; route: string; id: string; name: string };

export const MAU: Mau[] = INDEX as Mau[];
const BY_SLUG = new Map(MAU.map((m) => [m.slug, m]));

export const getMau = (slug: string) => BY_SLUG.get(slug);
export const mauOfRoute = (route: string) => MAU.filter((m) => m.route === route);
/** Link mở studio đã chọn sẵn mẫu (?mau=<id>; studio nào chưa hỗ trợ thì mở mẫu mặc định). */
export const mauStudioHref = (m: Mau) => `/studio/${m.route}?mau=${encodeURIComponent(m.id)}`;
/** Tiêu đề hiển thị: "Sticker · Tem cảm ơn". */
export const mauTitle = (m: Mau) => `${studioProduct(m.route).name} · ${m.name}`;

/** Các route có mẫu, theo thứ tự xuất hiện, kèm tên sản phẩm. */
export function mauGroups(): { route: string; name: string; items: Mau[] }[] {
  const g = new Map<string, Mau[]>();
  for (const m of MAU) (g.get(m.route) || g.set(m.route, []).get(m.route)!).push(m);
  return Array.from(g, ([route, items]) => ({ route, name: studioProduct(route).name, items }))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
}
