import Link from 'next/link';
import { STATUS_LABEL } from '@/lib/booking-status';
import { labelTempahan } from '@/lib/harga';
import type { listBookings } from '@/lib/admin-bookings';

type Ledger = Awaited<ReturnType<typeof listBookings>>;

export function AdminBookingLedger({
  rows,
  total,
  page,
  pageCount,
  q,
  status,
}: Ledger & { q: string; status: string }) {
  const pageHref = (p: number) => {
    const sp = new URLSearchParams({ tab: 'tempahan', page: String(p) });
    if (q) sp.set('q', q);
    if (status) sp.set('status', status);
    return `/admin?${sp.toString()}`;
  };

  return (
    <div className="space-y-4 rounded-3xl border border-outline-variant/30 bg-surface p-5 shadow-sm">
      <form method="get" action="/admin" className="flex flex-col gap-2 sm:flex-row">
        <input type="hidden" name="tab" value="tempahan" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Cari no. tempahan, nama atau emel…"
          className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
        />
        <select
          name="status"
          defaultValue={status}
          className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
        >
          <option value="">Semua status</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-on-primary">
          Cari
        </button>
      </form>

      <p className="text-xs text-on-surface-variant">{total} tempahan</p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead>
            <tr className="border-b border-outline-variant/30 text-[11px] uppercase text-on-surface-variant">
              <th className="py-2 pr-3">No. Tempahan</th>
              <th className="py-2 pr-3">Pelanggan</th>
              <th className="py-2 pr-3">Pakej</th>
              <th className="py-2 pr-3">Jenis</th>
              <th className="py-2 pr-3">Jumlah</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2">Tarikh</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-on-surface-variant">
                  Tiada tempahan dijumpai.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-outline-variant/20">
                <td className="py-2.5 pr-3 font-mono font-bold text-primary">
                  <Link href={`/admin/tempahan/${r.id}`} className="hover:underline">
                    {r.noTempahan}
                  </Link>
                </td>
                <td className="py-2.5 pr-3">
                  <div className="font-semibold text-on-surface">{r.user.namaPenuh}</div>
                  <div className="text-on-surface-variant">{r.user.emel}</div>
                </td>
                <td className="py-2.5 pr-3">{r.pakej.namaGred}</td>
                <td className="py-2.5 pr-3">{labelTempahan(r.jenisTempahan, r.jumlahBahagian)}</td>
                <td className="py-2.5 pr-3">RM {Number(r.jumlahHarga).toLocaleString('ms-MY')}</td>
                <td className="py-2.5 pr-3 font-bold">{STATUS_LABEL[r.status]}</td>
                <td className="py-2.5">{r.createdAt.toLocaleDateString('ms-MY')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs">
        {page > 1 ? (
          <Link href={pageHref(page - 1)} className="font-bold text-primary hover:underline">
            &larr; Sebelumnya
          </Link>
        ) : (
          <span />
        )}
        <span className="text-on-surface-variant">
          Halaman {page} / {pageCount}
        </span>
        {page < pageCount ? (
          <Link href={pageHref(page + 1)} className="font-bold text-primary hover:underline">
            Seterusnya &rarr;
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
