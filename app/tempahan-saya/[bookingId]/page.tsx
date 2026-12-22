import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBooking } from '@/app/actions/booking';
import { labelAgihan } from '@/lib/booking-input';
import { labelTempahan } from '@/lib/harga';

const STATUS_LABEL: Record<string, string> = {
  DITERIMA: 'Diterima',
  BAYARAN_DITERIMA: 'Bayaran Diterima',
  PENYEDIAAN_TERNAKAN: 'Penyediaan Ternakan',
  HARI_KORBAN: 'Hari Korban',
  SELESAI: 'Selesai',
  DIBATALKAN: 'Dibatalkan',
};

const STATUS_ORDER = [
  'DITERIMA',
  'BAYARAN_DITERIMA',
  'PENYEDIAAN_TERNAKAN',
  'HARI_KORBAN',
  'SELESAI',
];

export default async function TempahanDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const result = await getBooking(bookingId);

  if (!result.ok) notFound();
  const booking = result.data;
  const currentStep = STATUS_ORDER.indexOf(booking.status);

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6">
      <Link href="/tempahan-saya" className="mb-4 inline-block text-xs font-bold text-primary hover:underline">
        &larr; Kembali ke Tempahan Saya
      </Link>

      <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 sm:p-8">
        {booking.status === 'DIBATALKAN' ? (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-error-container px-3 py-2 text-sm font-semibold text-on-error-container">
            <span className="material-symbols-outlined text-base" aria-hidden="true">cancel</span>
            Tempahan ini telah dibatalkan
          </div>
        ) : (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">
            <span className="material-symbols-outlined text-base" aria-hidden="true">check_circle</span>
            Tempahan berjaya disahkan
          </div>
        )}

        <h1 className="font-display text-2xl font-extrabold text-on-surface">{booking.noTempahan}</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          {booking.pakej.namaGred} &middot; {labelTempahan(booking.jenisTempahan, booking.jumlahBahagian)}
        </p>

        <div className="mt-5 flex items-baseline justify-between rounded-xl bg-surface-container-low p-4">
          <span className="text-xs font-semibold text-on-surface-variant">Jumlah</span>
          <span className="font-display text-xl font-extrabold text-primary">
            RM {Number(booking.jumlahHarga).toLocaleString('ms-MY')}
          </span>
        </div>

        <div className="mt-6">
          <h2 className="mb-3 text-xs font-bold uppercase text-on-surface-variant">Status Tempahan</h2>
          <div className="flex flex-wrap gap-2">
            {STATUS_ORDER.map((status, i) => (
              <span
                key={status}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  i <= currentStep
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                {STATUS_LABEL[status]}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="mb-3 text-xs font-bold uppercase text-on-surface-variant">Peserta</h2>
          <div className="space-y-2">
            {booking.peserta.map((p) => (
              <div key={p.id} className="rounded-lg border border-outline-variant/30 px-3.5 py-2.5 text-sm">
                <p className="font-semibold text-on-surface">{p.namaPeserta}</p>
                {p.untukSiapa && <p className="text-xs text-on-surface-variant">{p.untukSiapa}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="mb-3 text-xs font-bold uppercase text-on-surface-variant">Pilihan Agihan Daging</h2>
          <p className="rounded-lg border border-outline-variant/30 px-3.5 py-2.5 text-sm font-semibold text-on-surface">
            {labelAgihan(booking.pilihanAgihan)}
          </p>
        </div>

        <div className="mt-6">
          <h2 className="mb-3 text-xs font-bold uppercase text-on-surface-variant">Bayaran</h2>
          <div className="space-y-2">
            {booking.payments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-lg border border-outline-variant/30 px-3.5 py-2.5 text-sm"
              >
                <span className="text-on-surface-variant">{p.kaedahBayaran}</span>
                <span className="font-semibold text-on-surface">RM {Number(p.jumlah).toLocaleString('ms-MY')}</span>
                <span className="font-bold text-primary">{p.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
