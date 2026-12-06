import Link from 'next/link';
import { AdminLeadContactButton } from '@/components/admin-lead-contact-button';
import { toWhatsAppNumber, type LeadFilter, type listLeads } from '@/lib/admin-leads';

type Leads = Awaited<ReturnType<typeof listLeads>>;

const FILTERS: { id: LeadFilter; label: string }[] = [
  { id: 'baru', label: 'Belum dihubungi' },
  { id: 'dihubungi', label: 'Sudah dihubungi' },
  { id: 'semua', label: 'Semua' },
];

const dateFmt = new Intl.DateTimeFormat('ms-MY', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Kuala_Lumpur',
});

export function AdminLeadList({ rows, total, page, pageCount, filter }: Leads & { filter: LeadFilter }) {
  const href = (f: LeadFilter, p = 1) => `/admin?tab=minat&minat=${f}&mpage=${p}`;

  return (
    <div className="space-y-4 rounded-3xl border border-outline-variant/30 bg-surface p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Tapis pendaftaran minat" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Link
              key={f.id}
              href={href(f.id)}
              aria-current={filter === f.id ? 'page' : undefined}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                filter === f.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-on-surface-variant">{total} rekod</p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-outline-variant/50 p-10 text-center">
          <span className="material-symbols-outlined text-3xl text-on-surface-variant" aria-hidden="true">
            inbox
          </span>
          <p className="mt-2 text-sm font-semibold text-on-surface">
            {filter === 'baru' ? 'Tiada pendaftaran minat yang menunggu.' : 'Tiada rekod.'}
          </p>
          <p className="text-xs text-on-surface-variant">
            Borang &ldquo;Daftar Minat &amp; Konsultasi&rdquo; di laman utama dan Hubungi Kami akan muncul di sini.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-outline-variant/30">
          {rows.map((lead) => {
            const waText = encodeURIComponent(
              `Assalamualaikum ${lead.namaPenuh}, ini dari Mudah Korban PIJ Ventures berkenaan pendaftaran minat Korban 1448H anda.`,
            );
            return (
              <li key={lead.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-bold text-on-surface">{lead.namaPenuh}</p>
                  <p className="text-xs text-on-surface-variant">
                    <a
                      href={`https://wa.me/${toWhatsAppNumber(lead.noTelefon)}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-primary hover:underline"
                    >
                      {lead.noTelefon} · WhatsApp
                    </a>
                    {' · '}
                    {lead.pakejPilihan} · {lead.pelanBayaran}
                  </p>
                  {lead.catatan && (
                    <p className="whitespace-pre-line break-words rounded-lg bg-surface-container-low px-3 py-2 text-xs text-on-surface">
                      {lead.catatan}
                    </p>
                  )}
                  <p className="text-xs text-on-surface-variant">
                    Dihantar {dateFmt.format(lead.createdAt)}
                    {lead.dihubungiPada &&
                      ` · Dihubungi ${dateFmt.format(lead.dihubungiPada)} oleh ${lead.dihubungiOleh ?? '-'}`}
                  </p>
                </div>
                <AdminLeadContactButton leadId={lead.id} contacted={lead.dihubungiPada !== null} />
              </li>
            );
          })}
        </ul>
      )}

      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-3 text-xs">
          {page > 1 && (
            <Link href={href(filter, page - 1)} className="font-bold text-primary hover:underline">
              &larr; Sebelum
            </Link>
          )}
          <span className="text-on-surface-variant">
            Halaman {page} / {pageCount}
          </span>
          {page < pageCount && (
            <Link href={href(filter, page + 1)} className="font-bold text-primary hover:underline">
              Seterusnya &rarr;
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
