import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = { title: 'Тундук Coffee', description: 'Кофейня в Бишкеке' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
