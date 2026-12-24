export function siteUrl() {
  const fallback = 'https://tunduk-coffee.vercel.app';
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || fallback);
    if (!['http:', 'https:'].includes(url.protocol)) return fallback;
    return url.origin;
  } catch {
    return fallback;
  }
}
