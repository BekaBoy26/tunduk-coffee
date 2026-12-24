import MyBookings from '@/components/pages/my-bookings';
import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export const dynamic = 'force-dynamic';

export default function BookingsPage() {
  return <MyBookings />;
}

