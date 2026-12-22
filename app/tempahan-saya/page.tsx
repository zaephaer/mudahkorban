import Link from 'next/link';
import { listMyBookings } from '@/app/actions/booking';
import { formatRM, labelTempahan } from '@/lib/harga';
import { ringkasanTempahan } from '@/lib/ringkasan-tempahan';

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
  const ringkasan = ringkasanTempahan(
    bookings.map((b) => ({
      jenisTempahan: b.jenisTempahan,
      jumlahBahagian: b.jumlahBahagian,
      jumlahHarga: Number(b.jumlahHarga),
      status: b.status,
    })),
  );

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
          <section
            aria-labelledby="ringkasan-tajuk"
            className="mb-6 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5"
          >
            <h2 id="ringkasan-tajuk" className="font-display text-sm font-bold text-on-surface">
              Jumlah Tempahan Aktif
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-[1fr_1fr_auto]">
              <div>
                <dt className="text-xs text-on-surface-variant">Bahagian</dt>
                <dd className="font-display text-2xl font-extrabold text-on-surface">{ringkasan.bahagian}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Ekor</dt>
                <dd className="font-display text-2xl font-extrabold text-on-surface">{ringkasan.ekor}</dd>
              </div>
              <div className="col-span-2 border-t border-outline-variant/40 pt-3 sm:col-span-1 sm:border-t-0 sm:pt-0 sm:text-right">
                <dt className="text-xs text-on-surface-variant">Jumlah Harga</dt>
                <dd className="font-display text-2xl font-extrabold text-primary">{formatRM(ringkasan.jumlahHarga)}</dd>
              </div>
            </dl>
            {ringkasan.dibatalkan > 0 && (
              <p className="mt-3 text-xs text-on-surface-variant">
                Tidak termasuk {ringkasan.dibatalkan} tempahan yang dibatalkan.
              </p>
            )}
          </section>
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
