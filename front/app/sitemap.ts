import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://tunduk-coffee.vercel.app';
  return ['ru', 'ky'].map(locale => ({ url: `${base}/${locale}`, alternates: { languages: { ru: `${base}/ru`, ky: `${base}/ky` } } }));
}
