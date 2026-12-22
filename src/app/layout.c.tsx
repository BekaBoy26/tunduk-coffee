'use client';

import { NextIntlClientProvider } from 'next-intl';
import type { AbstractIntlMessages } from 'next-intl';

export default function ClientLayout({ children, messages }: { children: React.ReactNode; messages: AbstractIntlMessages }) {
  return <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>;
}
