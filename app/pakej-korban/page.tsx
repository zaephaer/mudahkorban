import { listPakej } from '@/app/actions/booking';
import { BookingForm } from '@/components/booking-form';

// Live inventory + auth-gated — never bake this at build time.
export const dynamic = 'force-dynamic';

export default async function PakejKorbanPage() {
  const result = await listPakej('1448H');
  const pakejList = result.ok ? result.data : [];

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
          Tempahan Korban Barakah
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Pilih gred, isi butiran peserta, dan sahkan tempahan Korban 1448H anda.
        </p>
      </div>

      {pakejList.length === 0 ? (
        <p className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          Tiada pakej tersedia buat masa ini.
        </p>
      ) : (
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 sm:p-6">
          <BookingForm
            pakejList={pakejList.map((p) => ({
              id: p.id,
              namaGred: p.namaGred,
              beratMinKg: p.beratMinKg,
              beratMaxKg: p.beratMaxKg,
              harga: p.harga.toString(),
              ansuranBulanan: p.ansuranBulanan?.toString() ?? null,
              bilanganBulanAnsuran: p.bilanganBulanAnsuran,
            }))}
          />
        </div>
      )}
    </div>
  );
}
