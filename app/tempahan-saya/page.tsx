import Link from 'next/link';
import { listMyBookings } from '@/app/actions/booking';
import { labelTempahan } from '@/lib/harga';

const STATUS_LABEL: Record<string, string> = {
  DITERIMA: 'Diterima',
  BAYARAN_DITERIMA: 'Bayaran Diterima',
  PENYEDIAAN_TERNAKAN: 'Penyediaan Ternakan',
  HARI_KORBAN: 'Hari Korban',
  SELESAI: 'Selesai',
  DIBATALKAN: 'Dibatalkan',
};

export default async function TempahanSayaPage() {
  const result = await listMyBookings();
  const bookings = result.ok ? result.data : [];

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">Tempahan Saya</h1>
        <Link
          href="/katalog"
          className="rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-on-primary hover:bg-primary-container"
        >
          Tempah Baharu
        </Link>
      </div>

      {bookings.length === 0 ? (
        <p className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          Belum ada tempahan lagi.
        </p>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Link
              key={b.id}
              href={`/tempahan-saya/${b.id}`}
              className="flex items-center justify-between rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-4 transition-colors hover:bg-surface-container-low"
            >
              <div>
                <p className="font-display text-sm font-bold text-on-surface">{b.noTempahan}</p>
                <p className="text-xs text-on-surface-variant">
                  {b.pakej.namaGred} &middot; {labelTempahan(b.jenisTempahan, b.jumlahBahagian)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-sm font-extrabold text-primary">
                  RM {Number(b.jumlahHarga).toLocaleString('ms-MY')}
                </p>
                <p className="text-[11px] font-semibold text-on-surface-variant">
                  {STATUS_LABEL[b.status] ?? b.status}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
