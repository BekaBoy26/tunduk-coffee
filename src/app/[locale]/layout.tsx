import type { Metadata } from 'next';
import ClientLayout from '../layout.c';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import '../global.css'


export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const ky = params.locale === 'ky';
  const title = ky ? 'Түндүк Coffee — Бишкектеги кофекана' : 'Тундук Coffee — кофейня в Бишкеке';
  const description = ky ? 'Жаңы куурулган кофе, ысык токочтор жана кайра келгиң келген жай.' : 'Кофе свежей обжарки, горячая выпечка и место, куда хочется вернуться. Забронируйте столик в Тундук Coffee.';
  return { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://tunduk-coffee.vercel.app'), title, description, alternates: { canonical: `/${params.locale}`, languages: { ru: '/ru', ky: '/ky' } }, openGraph: { title, description, locale: ky ? 'ky_KG' : 'ru_KG', type: 'website' } };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  if (!['ru', 'ky'].includes(params.locale)) notFound();
  const messages = await getMessages();
  return <div lang={params.locale}><ClientLayout locale={params.locale} messages={messages}>{children}</ClientLayout></div>;
}
