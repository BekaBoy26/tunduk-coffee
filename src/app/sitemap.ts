import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site-url';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return ['ru', 'ky'].map(locale => ({ url: `${base}/${locale}`, alternates: { languages: { ru: `${base}/ru`, ky: `${base}/ky` } } }));
}
