import AdminDashboard from '@/components/pages/admin-dashboard';
import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export const dynamic = 'force-dynamic';

export default function AdminPage() {
  return <AdminDashboard />;
}

