import type { Metadata } from 'next';
import { Lora, Nunito_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import '../globals.css';

const display = Lora({ subsets: ['cyrillic', 'latin'], variable: '--font-display', display: 'swap' });
const body = Nunito_Sans({ subsets: ['cyrillic', 'latin'], variable: '--font-body', display: 'swap' });

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const ky = params.locale === 'ky';
  const title = ky ? 'Түндүк Coffee — Бишкектеги кофекана' : 'Тундук Coffee — кофейня в Бишкеке';
  const description = ky ? 'Жаңы куурулган кофе, ысык токочтор жана кайра келгиң келген жай.' : 'Кофе свежей обжарки, горячая выпечка и место, куда хочется вернуться. Забронируйте столик в Тундук Coffee.';
  return { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://tunduk-coffee.vercel.app'), title, description, alternates: { canonical: `/${params.locale}`, languages: { ru: '/ru', ky: '/ky' } }, openGraph: { title, description, locale: ky ? 'ky_KG' : 'ru_KG', type: 'website' } };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  if (!['ru', 'ky'].includes(params.locale)) notFound();
  const messages = await getMessages();
  return <html lang={params.locale}><body className={`${display.variable} ${body.variable}`}><NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider></body></html>;
}
