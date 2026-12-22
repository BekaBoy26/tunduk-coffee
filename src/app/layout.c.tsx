'use client';

import { NextIntlClientProvider } from 'next-intl';
import type { AbstractIntlMessages } from 'next-intl';

export default function ClientLayout({ children, locale, messages }: { children: React.ReactNode; locale: string; messages: AbstractIntlMessages }) {
  return <NextIntlClientProvider locale={locale} messages={messages}>{children}</NextIntlClientProvider>;
}
