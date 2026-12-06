import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminBookingLedger } from '@/components/admin-booking-ledger';
import { AdminDashboardMock } from '@/components/admin-dashboard-mock';
import { AdminLeadList } from '@/components/admin-lead-list';
import { listBookings } from '@/lib/admin-bookings';
import { listLeads, parseLeadFilter } from '@/lib/admin-leads';
import { requireAdmin } from '@/lib/require-admin';

export const metadata: Metadata = {
  title: 'Portal Admin',
  description: 'Portal Admin Mudah Korban — Lejar Tempahan sebenar; tab lain masih paparan contoh.',
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    q?: string;
    status?: string;
    page?: string;
    minat?: string;
    mpage?: string;
  }>;
}) {
  if (!(await requireAdmin())) redirect('/');

  const sp = await searchParams;
  const q = sp.q ?? '';
  const status = sp.status ?? '';
  const minatFilter = parseLeadFilter(sp.minat);
  const [ledger, leads] = await Promise.all([
    listBookings({ q, status, page: Number(sp.page) || 1 }),
    listLeads({ filter: minatFilter, page: Number(sp.mpage) || 1 }),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <AdminDashboardMock
        initialTab={sp.tab === 'tempahan' || sp.tab === 'minat' ? sp.tab : 'kpi'}
        tempahanSlot={<AdminBookingLedger {...ledger} q={q} status={status} />}
        minatSlot={<AdminLeadList {...leads} filter={minatFilter} />}
        minatBaru={leads.belumDihubungi}
      />
    </div>
  );
}
