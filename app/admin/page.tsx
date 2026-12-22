import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminBookingLedger } from '@/components/admin-booking-ledger';
import { AdminDashboardMock } from '@/components/admin-dashboard-mock';
import { AdminLeadList } from '@/components/admin-lead-list';
import { AdminRingkasanTempahan } from '@/components/admin-ringkasan-tempahan';
import { AdminStokTernakan } from '@/components/admin-stok-ternakan';
import { listBookings, ringkasanSemuaTempahan } from '@/lib/admin-bookings';
import { listLeads, parseLeadFilter } from '@/lib/admin-leads';
import { listStokTernakan } from '@/lib/admin-stok';
import { requireAdmin } from '@/lib/require-admin';

export const metadata: Metadata = {
  title: 'Portal Admin',
  description: 'Portal Admin Mudah Korban — Lejar Tempahan, Minat Konsultasi dan Stok & Ternakan sebenar; tab lain masih paparan contoh.',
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
  const [ledger, ringkasan, leads, stok] = await Promise.all([
    listBookings({ q, status, page: Number(sp.page) || 1 }),
    ringkasanSemuaTempahan('1448H'),
    listLeads({ filter: minatFilter, page: Number(sp.mpage) || 1 }),
    listStokTernakan('1448H'),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <AdminDashboardMock
        initialTab={sp.tab === 'tempahan' || sp.tab === 'minat' || sp.tab === 'ternakan' ? sp.tab : 'kpi'}
        tempahanSlot={
          <div className="space-y-6">
            <AdminRingkasanTempahan {...ringkasan} />
            <AdminBookingLedger {...ledger} q={q} status={status} />
          </div>
        }
        minatSlot={<AdminLeadList {...leads} filter={minatFilter} />}
        ternakanSlot={<AdminStokTernakan gred={stok} />}
        minatBaru={leads.belumDihubungi}
      />
    </div>
  );
}
