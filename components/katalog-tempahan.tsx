'use client';

import { useOptimistic, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookingForm, jenisTersedia } from '@/components/booking-form';
import { GredGambar } from '@/components/gred-gambar';
import { formatRM, type Jenis } from '@/lib/harga';
import type { KatalogGred } from '@/lib/katalog';
import { JUALAN_DITUTUP_LABEL, STATUS_STOK_LABEL } from '@/lib/stok';

const JENIS_LABEL: Record<Jenis, string> = { BAHAGIAN: 'Bahagian', SEEKOR: 'Seekor' };

function hrefKatalog(gred: string | undefined, jenis: Jenis) {
  const params = new URLSearchParams();
  if (gred) params.set('gred', gred);
  params.set('jenis', jenis.toLowerCase());
  return `/katalog?${params.toString()}`;
}

// Public catalogue with filters, plus the booking section for the grade chosen in the URL
// (/katalog?gred=<slug>&jenis=bahagian|seekor#tempah). The URL is the only source of truth for
// the selection; useOptimistic shows a new filter at once while the server re-renders.
export function KatalogTempahan({
  gredList,
  gred,
  jenis,
  signedIn,
}: {
  gredList: KatalogGred[];
  gred?: string;
  jenis: Jenis;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [tapisan, setTapisan] = useOptimistic({ gred, jenis });

  function tukarTapisan(baru: { gred: string | undefined; jenis: Jenis }) {
    startTransition(() => {
      setTapisan(baru);
      router.replace(hrefKatalog(baru.gred, baru.jenis), { scroll: false });
    });
  }

  const dipilih = gredList.find((g) => g.slug === tapisan.gred);
  // Sold-out or closed grades stay listed (greyed out) so customers can see them, but are
  // sorted after the grades still available and cannot be booked.
  const hasil = gredList
    .filter((g) => !tapisan.gred || g.slug === tapisan.gred)
    .sort((a, b) => Number(!jenisTersedia(a, tapisan.jenis)) - Number(!jenisTersedia(b, tapisan.jenis)));

  const chipClass = (aktif: boolean) =>
    `rounded-full border px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
      aktif
        ? 'border-primary bg-primary text-on-primary shadow-xs'
        : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
    }`;

  return (
    <div className="space-y-10">
      <section
        aria-label="Penapis katalog"
        className="flex flex-col gap-4 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div>
          <p id="tapis-gred" className="mb-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
            Gred
          </p>
          <div role="group" aria-labelledby="tapis-gred" className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={!tapisan.gred}
              onClick={() => tukarTapisan({ gred: undefined, jenis: tapisan.jenis })}
              className={chipClass(!tapisan.gred)}
            >
              Semua
            </button>
            {gredList.map((g) => (
              <button
                key={g.slug}
                type="button"
                aria-pressed={tapisan.gred === g.slug}
                onClick={() => tukarTapisan({ gred: g.slug, jenis: tapisan.jenis })}
                className={chipClass(tapisan.gred === g.slug)}
              >
                {g.namaGred}
              </button>
            ))}
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
            Jenis Tempahan
          </legend>
          <div className="inline-flex rounded-full border border-outline-variant/40 bg-surface-container-lowest p-1">
            {(['BAHAGIAN', 'SEEKOR'] as const).map((j) => (
              <label
                key={j}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary/40 ${
                  tapisan.jenis === j ? 'bg-primary text-on-primary shadow-xs' : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <input
                  type="radio"
                  name="tapis-jenis"
                  value={j}
                  checked={tapisan.jenis === j}
                  onChange={() => tukarTapisan({ gred: tapisan.gred, jenis: j })}
                  className="sr-only"
                />
                {j === 'BAHAGIAN' ? 'Bahagian (1/7)' : 'Seekor'}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section aria-label="Pilihan gred" aria-busy={isPending}>
        {hasil.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant/50 bg-surface-container-lowest px-6 py-12 text-center">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
              filter_alt_off
            </span>
            <p className="text-sm font-semibold text-on-surface">Tiada pakej tersedia buat masa ini.</p>
          </div>
        ) : (
          <ul
            className={`grid grid-cols-1 gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-4 ${
              isPending ? 'opacity-60' : ''
            }`}
          >
            {hasil.map((g) => (
              <li key={g.slug}>
                <KadGred gred={g} jenis={tapisan.jenis} dipilih={dipilih?.slug === g.slug} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {dipilih && (
        <section
          id="tempah"
          aria-labelledby="tempah-tajuk"
          className="scroll-mt-24 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 shadow-sm sm:p-6"
        >
          <div className="mb-6 flex flex-col gap-1 border-b border-outline-variant/30 pb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">Tempahan Anda</span>
            <h2 id="tempah-tajuk" className="font-display text-xl font-extrabold text-on-surface md:text-2xl">
              {dipilih.namaGred} · {JENIS_LABEL[tapisan.jenis]}
            </h2>
          </div>

          {signedIn ? (
            <div className="mx-auto max-w-2xl">
              <BookingForm key={dipilih.slug + tapisan.jenis} gred={dipilih} jenis={tapisan.jenis} />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span className="material-symbols-outlined text-4xl text-primary" aria-hidden="true">
                lock_person
              </span>
              <p className="max-w-md text-sm text-on-surface-variant">
                Anda perlu log masuk untuk membuat tempahan. Pilihan gred dan jenis anda akan dikekalkan.
              </p>
              <Link
                href={`/log-masuk?callbackUrl=${encodeURIComponent(`${hrefKatalog(dipilih.slug, tapisan.jenis)}#tempah`)}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  login
                </span>
                Log masuk untuk menempah
              </Link>
              <p className="text-xs text-on-surface-variant">
                Belum ada akaun?{' '}
                <Link href="/daftar" className="font-bold text-primary hover:underline">
                  Daftar
                </Link>
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function KadGred({ gred, jenis, dipilih }: { gred: KatalogGred; jenis: Jenis; dipilih: boolean }) {
  const status = jenis === 'SEEKOR' ? gred.stok.statusSeekor : gred.stok.statusBahagian;
  const tersedia = jenisTersedia(gred, jenis);
  const tidakDitawarkan = jenis === 'SEEKOR' && gred.hargaEkor === null;
  const separa = tersedia && jenis === 'BAHAGIAN' ? gred.stok.lembuSeparaDitempah : null;
  const labelTiada = gred.stok.ditutup ? JUALAN_DITUTUP_LABEL : STATUS_STOK_LABEL.STOK_HABIS;
  const labelStatus = tersedia
    ? `${JENIS_LABEL[jenis]} ${STATUS_STOK_LABEL[status]}`
    : tidakDitawarkan
      ? 'Seekor Tidak Ditawarkan'
      : labelTiada;

  return (
    <article
      aria-disabled={!tersedia || undefined}
      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl shadow-sm transition-shadow ${
        tersedia ? 'bg-surface-container-lowest hover:shadow-md' : 'bg-surface-container-low'
      } ${
        dipilih ? 'border-2 border-primary ring-2 ring-primary/20 shadow-md' : 'border border-outline-variant/30'
      }`}
    >
      <div className={`relative ${tersedia ? '' : 'opacity-60 grayscale'}`}>
        <GredGambar
          src={gred.gambar}
          alt={`Lembu ${gred.namaGred}`}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        />
        <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-on-primary shadow-xs">
          {gred.namaGred}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-3">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              tersedia ? 'bg-primary/10 text-primary' : 'bg-error-container text-on-error-container'
            }`}
          >
            <span className="material-symbols-outlined text-sm" aria-hidden="true">
              {tersedia ? 'check_circle' : 'block'}
            </span>
            {labelStatus}
          </span>
          {gred.beratMinKg != null && gred.beratMaxKg != null && (
            <span className="text-[11px] font-semibold text-on-surface-variant">
              {gred.beratMinKg}–{gred.beratMaxKg} kg
            </span>
          )}
        </div>

        <div className="mb-2 flex items-baseline justify-between px-1">
          <span className="text-xs font-semibold text-on-surface-variant">Harga 1 Ekor:</span>
          <span className="font-display text-base font-bold whitespace-nowrap text-on-surface">
            {gred.hargaEkor === null ? 'Tidak ditawarkan' : formatRM(gred.hargaEkor)}
          </span>
        </div>
        <div className="mb-3 flex flex-col items-start gap-0.5 rounded-xl bg-surface-container-low p-3">
          <span className="text-xs font-semibold text-on-surface-variant">Harga 1 Bahagian:</span>
          <span className="font-display text-xl font-extrabold whitespace-nowrap text-primary">
            {formatRM(gred.hargaBahagian)}
          </span>
        </div>

        {separa && (
          <p className="mb-3 flex items-center gap-1.5 px-1 text-xs font-semibold text-secondary">
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              groups
            </span>
            Bahagian Telah Ditempah: {separa.terjual}/{separa.maksimum}
          </p>
        )}

        {tersedia ? (
          <Link
            href={`${hrefKatalog(gred.slug, jenis)}#tempah`}
            aria-label={`Tempah ${gred.namaGred} secara ${JENIS_LABEL[jenis].toLowerCase()}`}
            className="mt-auto w-full rounded-lg bg-primary px-2 py-2.5 text-center text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
          >
            Tempah
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="mt-auto w-full cursor-not-allowed rounded-lg border border-outline-variant/40 bg-surface-container px-2 py-2.5 text-center text-xs font-bold text-on-surface-variant"
          >
            {tidakDitawarkan ? 'Tidak Ditawarkan' : labelTiada}
          </span>
        )}
      </div>
    </article>
  );
}
