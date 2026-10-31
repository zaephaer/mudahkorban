import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminBookingLedger } from '@/components/admin-booking-ledger';
import { AdminDashboardMock } from '@/components/admin-dashboard-mock';
import { listBookings } from '@/lib/admin-bookings';
import { requireAdmin } from '@/lib/require-admin';

export const metadata: Metadata = {
  title: 'Portal Admin',
  description: 'Portal Admin Mudah Korban — Lejar Tempahan sebenar; tab lain masih paparan contoh.',
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string; status?: string; page?: string }>;
}) {
  if (!(await requireAdmin())) redirect('/');

  const sp = await searchParams;
  const q = sp.q ?? '';
  const status = sp.status ?? '';
  const ledger = await listBookings({ q, status, page: Number(sp.page) || 1 });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <AdminDashboardMock
        initialTab={sp.tab === 'tempahan' ? 'tempahan' : 'kpi'}
        tempahanSlot={<AdminBookingLedger {...ledger} q={q} status={status} />}
      />
    </div>
  );
}
