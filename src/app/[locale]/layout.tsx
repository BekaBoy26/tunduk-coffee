import type { Metadata } from 'next';
import ClientLayout from '../layout.c';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { siteUrl } from '@/lib/site-url';
import '../global.css'


type LocaleProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LocaleProps): Promise<Metadata> {
  const { locale } = await params;
  const ky = locale === 'ky';
  const title = 'Tunduk Coffee';
  const description = ky ? 'Жаңы куурулган кофе, ысык токочтор жана кайра келгиң келген жай.' : 'Кофе свежей обжарки, горячая выпечка и место, куда хочется вернуться. Забронируйте столик в Тундук Coffee.';
  return { metadataBase: new URL(siteUrl()), title, description, alternates: { canonical: `/${locale}`, languages: { ru: '/ru', ky: '/ky' } }, openGraph: { title, description, url: `/${locale}`, siteName: title, locale: ky ? 'ky_KG' : 'ru_KG', alternateLocale: ky ? 'ru_KG' : 'ky_KG', type: 'website' }, twitter: { card: 'summary', title, description } };
}

export default async function LocaleLayout({ children, params }: React.PropsWithChildren<LocaleProps>) {
  const { locale } = await params;
  if (!['ru', 'ky'].includes(locale)) notFound();
  const messages = await getMessages();
  return <div lang={locale}><ClientLayout locale={locale} messages={messages}>{children}</ClientLayout></div>;
}
