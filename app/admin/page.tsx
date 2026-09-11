import type { Metadata } from 'next';
import { AdminDashboardMock } from '@/components/admin-dashboard-mock';

export const metadata: Metadata = {
  title: 'Portal Admin',
  description: 'Mockup sementara Portal Admin Mudah Korban — data contoh, belum bersambung ke pangkalan data sebenar.',
};

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <AdminDashboardMock />
    </div>
  );
}
