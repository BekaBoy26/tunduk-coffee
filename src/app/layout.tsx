import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = { title: 'Tunduk Coffee', description: 'Кофейня в Бишкеке', icons: { icon: '/favicon.svg', shortcut: '/favicon.svg' } };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
