import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AdminBookingActions } from '@/components/admin-booking-actions';
import { getBookingDetail } from '@/lib/admin-bookings';
import { labelAgihan } from '@/lib/booking-input';
import { canCancel, nextStatus, STATUS_LABEL } from '@/lib/booking-status';
import { labelTempahan } from '@/lib/harga';
import { requireAdmin } from '@/lib/require-admin';

export const metadata = { title: 'Butiran Tempahan — Portal Admin' };

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  if (!(await requireAdmin())) redirect('/');

  const { bookingId } = await params;
  const detail = await getBookingDetail(bookingId);
  if (!detail) notFound();
  const { booking, audit } = detail;
  const next = nextStatus(booking.status);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/admin?tab=tempahan" className="mb-4 inline-block text-xs font-bold text-primary hover:underline">
        &larr; Kembali ke Lejar Tempahan
      </Link>

      <div className="space-y-6 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-on-surface">{booking.noTempahan}</h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              {booking.pakej.namaGred} &middot; {labelTempahan(booking.jenisTempahan, booking.jumlahBahagian)} &middot; RM{' '}
              {Number(booking.jumlahHarga).toLocaleString('ms-MY')}
            </p>
          </div>
          <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-on-primary">
            {STATUS_LABEL[booking.status]}
          </span>
        </div>

        <AdminBookingActions
          bookingId={booking.id}
          nextLabel={next ? STATUS_LABEL[next] : null}
          canCancel={canCancel(booking.status)}
        />

        <Section title="Pelanggan">
          <p className="text-sm font-semibold text-on-surface">{booking.user.namaPenuh}</p>
          <p className="text-xs text-on-surface-variant">
            {booking.user.emel} &middot; {booking.user.noTelefon}
          </p>
        </Section>

        <Section title="Peserta">
          {booking.peserta.map((p) => (
            <p key={p.id} className="text-sm text-on-surface">
              {p.namaPeserta}
              {p.untukSiapa ? <span className="text-on-surface-variant"> &middot; {p.untukSiapa}</span> : null}
            </p>
          ))}
        </Section>

        <Section title="Pilihan Agihan Daging">
          <p className="text-sm font-semibold text-on-surface">{labelAgihan(booking.pilihanAgihan)}</p>
        </Section>

        <Section title="Bayaran">
          {booking.payments.map((p) => (
            <p key={p.id} className="text-sm text-on-surface">
              {p.kaedahBayaran} &middot; RM {Number(p.jumlah).toLocaleString('ms-MY')} &middot;{' '}
              <span className="font-bold">{p.status}</span>
            </p>
          ))}
        </Section>

        <Section title="Peruntukan Ternakan">
          {booking.peruntukan.length === 0 && (
            <p className="text-xs text-on-surface-variant">Tiada (tempahan dibatalkan atau belum diperuntukkan).</p>
          )}
          {booking.peruntukan.map((p) => (
            <p key={p.id} className="text-sm text-on-surface">
              {p.bilanganBahagian} bahagian &middot; slot {p.ternakan.kodTernakan ?? p.ternakanId.slice(-6)} (
              {p.ternakan.status}, {p.ternakan.bahagianTerjual}/{p.ternakan.bahagianMaksimum})
            </p>
          ))}
        </Section>

        <Section title="Sejarah Audit">
          {audit.length === 0 && <p className="text-xs text-on-surface-variant">Belum ada tindakan admin.</p>}
          {audit.map((a) => (
            <p key={a.id} className="text-xs text-on-surface">
              <span className="font-mono">{a.createdAt.toLocaleString('ms-MY')}</span> &middot; {a.actorEmail}{' '}
              &middot; <span className="font-bold">{a.action}</span>
              {a.details ? <span className="font-mono text-on-surface-variant"> {JSON.stringify(a.details)}</span> : null}
            </p>
          ))}
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 text-xs font-bold uppercase text-on-surface-variant">{title}</h2>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}
