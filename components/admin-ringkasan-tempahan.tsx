import { formatRM } from '@/lib/harga';
import type { ringkasanSemuaTempahan } from '@/lib/admin-bookings';

type Ringkasan = Awaited<ReturnType<typeof ringkasanSemuaTempahan>>;

/** Totals across all customers, shown above the ledger. */
export function AdminRingkasanTempahan({ tahunProgram, jumlah, ikutGred }: Ringkasan) {
  const nota = [
    jumlah.menungguBayaran > 0 && `Termasuk ${jumlah.menungguBayaran} tempahan yang menunggu bayaran.`,
    jumlah.dibatalkan > 0 && `Tidak termasuk ${jumlah.dibatalkan} tempahan yang dibatalkan.`,
  ].filter(Boolean);

  return (
    <section
      aria-labelledby="ringkasan-semua-tajuk"
      className="space-y-4 rounded-3xl border border-outline-variant/30 bg-surface p-5 shadow-sm"
    >
      <div>
        <h2 id="ringkasan-semua-tajuk" className="font-display text-lg font-black text-on-surface">
          Jumlah Tempahan Semua Pelanggan
        </h2>
        <p className="text-xs text-on-surface-variant">Program {tahunProgram}, tempahan aktif sahaja.</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Angka label="Tempahan" nilai={String(jumlah.tempahan)} />
        <Angka label="Bahagian" nilai={String(jumlah.bahagian)} />
        <Angka label="Ekor (seekor penuh)" nilai={String(jumlah.ekor)} />
        <Angka label="Jumlah harga" nilai={formatRM(jumlah.jumlahHarga)} />
      </dl>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[440px] text-left text-sm">
          <caption className="sr-only">Jumlah tempahan aktif mengikut gred</caption>
          <thead>
            <tr className="border-b border-outline-variant/30 text-xs text-on-surface-variant">
              <th scope="col" className="py-2 pr-3">Gred</th>
              <th scope="col" className="py-2 pr-3 text-right">Tempahan</th>
              <th scope="col" className="py-2 pr-3 text-right">Bahagian</th>
              <th scope="col" className="py-2 pr-3 text-right">Ekor</th>
              <th scope="col" className="py-2 text-right">Jumlah harga</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/20 tabular-nums text-on-surface">
            {ikutGred.map((g) => (
              <tr key={g.pakejId}>
                <th scope="row" className="py-2 pr-3 font-semibold">{g.namaGred}</th>
                <td className="py-2 pr-3 text-right">{g.tempahan}</td>
                <td className="py-2 pr-3 text-right">{g.bahagian}</td>
                <td className="py-2 pr-3 text-right">{g.ekor}</td>
                <td className="whitespace-nowrap py-2 text-right font-semibold">{formatRM(g.jumlahHarga)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {nota.length > 0 && <p className="text-xs text-on-surface-variant">{nota.join(' ')}</p>}
    </section>
  );
}

function Angka({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="rounded-2xl bg-surface-container-low px-3.5 py-3">
      <dt className="text-xs font-semibold text-on-surface-variant">{label}</dt>
      <dd className="mt-1 font-display text-xl font-black tabular-nums text-on-surface sm:text-2xl">{nilai}</dd>
    </div>
  );
}
