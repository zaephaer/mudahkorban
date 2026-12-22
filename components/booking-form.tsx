'use client';

import { useId, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createBooking, initiatePayment } from '@/app/actions/booking';
import { AGIHAN_OPTIONS, MAX_PESERTA, type PilihanAgihan } from '@/lib/booking-input';
import {
  BAHAGIAN_SEEKOR,
  MAX_BAHAGIAN_TEMPAHAN,
  formatRM,
  kiraJumlahHarga,
  penjimatanSeekor,
  type Jenis,
} from '@/lib/harga';
import type { KatalogGred } from '@/lib/katalog';

type Peserta = { namaPeserta: string; untukSiapa: string };

const inputClass =
  'w-full rounded-lg border border-outline-variant/40 bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

const stepperButtonClass =
  'flex h-11 w-11 items-center justify-center rounded-lg border border-outline-variant/40 bg-surface text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-40';

function hrefTempah(slug: string, jenis: Jenis) {
  const params = new URLSearchParams({ gred: slug, jenis: jenis.toLowerCase() });
  return `/katalog?${params.toString()}#tempah`;
}

export function jenisTersedia(gred: KatalogGred, jenis: Jenis): boolean {
  if (jenis === 'SEEKOR') return gred.hargaEkor !== null && gred.stok.statusSeekor === 'MASIH_TERSEDIA';
  return gred.stok.statusBahagian === 'MASIH_TERSEDIA';
}

// Booking form for one grade. The grade and type come from the URL (/katalog?gred=..&jenis=..);
// the parent remounts this component (key) when either changes, so local state starts fresh.
export function BookingForm({ gred, jenis }: { gred: KatalogGred; jenis: Jenis }) {
  const router = useRouter();
  const ids = useId();
  const [isPending, startTransition] = useTransition();
  const [isSwitching, startSwitch] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const maxBahagian = gred.stok.maxBahagian;
  const [bahagianDipilih, setBahagianDipilih] = useState(1);
  const [pilihanAgihan, setPilihanAgihan] = useState<PilihanAgihan>(AGIHAN_OPTIONS[0].value);
  const [peserta, setPeserta] = useState<Peserta[]>([{ namaPeserta: '', untukSiapa: '' }]);

  const isSeekor = jenis === 'SEEKOR';
  // Clamped again at render: a router.refresh() after STOK_HABIS can lower maxBahagian.
  const jumlahBahagian = isSeekor ? BAHAGIAN_SEEKOR : Math.min(bahagianDipilih, maxBahagian);
  const maxPeserta = Math.min(MAX_PESERTA, jumlahBahagian);
  // Trimmed at render for the same reason, so the rows shown and submitted never exceed the
  // "Maksimum x peserta" line. State keeps any extra rows only until the next edit.
  const pesertaAktif = peserta.slice(0, maxPeserta);
  const jumlahHarga = kiraJumlahHarga(jenis, gred.hargaBahagian, gred.hargaEkor, jumlahBahagian);
  const tersedia = jenisTersedia(gred, jenis);
  const seekorTersedia = jenisTersedia(gred, 'SEEKOR');
  const bahagianTersedia = jenisTersedia(gred, 'BAHAGIAN');

  function tukarJenis(baru: Jenis) {
    if (baru === jenis) return;
    startSwitch(() => {
      router.replace(hrefTempah(gred.slug, baru), { scroll: false });
    });
  }

  function tukarBahagian(n: number) {
    const baru = Math.max(1, Math.min(maxBahagian, n));
    setBahagianDipilih(baru);
    // A booking cannot hold more peserta than bahagian (D4): drop the extra rows.
    setPeserta((prev) => (prev.length > baru ? prev.slice(0, baru) : prev));
  }

  function updatePeserta(index: number, field: keyof Peserta, value: string) {
    setPeserta((prev) => prev.slice(0, maxPeserta).map((p, i) => (i === index ? { ...p, [field]: value } : p)));
  }

  function submit() {
    setError(null);
    if (pesertaAktif.some((p) => !p.namaPeserta.trim())) {
      setError('Sila lengkapkan nama setiap peserta.');
      return;
    }

    startTransition(async () => {
      const bookingResult = await createBooking({
        pakejId: gred.pakejId,
        jenisTempahan: jenis,
        jumlahBahagian,
        pilihanAgihan,
        peserta: pesertaAktif.map((p) => ({ namaPeserta: p.namaPeserta, untukSiapa: p.untukSiapa || undefined })),
      });

      if (!bookingResult.ok) {
        setError(bookingResult.error.message);
        // Stock changed since the page loaded: re-fetch so the badges and limits are current.
        if (['STOK_HABIS', 'JUALAN_DITUTUP'].includes(bookingResult.error.code)) router.refresh();
        return;
      }

      const paymentResult = await initiatePayment(bookingResult.data.bookingId);
      if (!paymentResult.ok) {
        setError(paymentResult.error.message);
        return;
      }

      router.push(`/tempahan-saya/${bookingResult.data.bookingId}`);
    });
  }

  const pilihanJenis: { value: Jenis; label: string; ada: boolean }[] = [
    { value: 'BAHAGIAN', label: 'Bahagian (1/7)', ada: bahagianTersedia },
    { value: 'SEEKOR', label: 'Seekor', ada: seekorTersedia },
  ];

  return (
    <div className="space-y-7" aria-busy={isSwitching || isPending}>
      <fieldset>
        <legend className="mb-3 font-display text-base font-bold text-on-surface">1. Jenis Tempahan</legend>
        <div className="grid grid-cols-2 gap-2">
          {pilihanJenis.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary/40 ${
                jenis === opt.value
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant/40 bg-surface text-on-surface hover:bg-surface-container-low'
              } ${!opt.ada ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              <input
                type="radio"
                name={`${ids}-jenis`}
                value={opt.value}
                checked={jenis === opt.value}
                disabled={!opt.ada || isPending}
                onChange={() => tukarJenis(opt.value)}
                className="sr-only"
              />
              {opt.label}
              {!opt.ada && <span className="text-[11px] font-semibold">({gred.stok.ditutup ? 'Jualan Ditutup' : 'Stok Habis'})</span>}
            </label>
          ))}
        </div>
      </fieldset>

      {!tersedia ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant"
        >
          <span className="material-symbols-outlined text-lg text-error" aria-hidden="true">
            block
          </span>
          {isSeekor && gred.hargaEkor === null
            ? `Tempahan seekor tidak ditawarkan bagi ${gred.namaGred}.`
            : gred.stok.ditutup
              ? `Jualan ${gred.namaGred} telah ditutup.`
              : `Stok ${isSeekor ? 'seekor' : 'bahagian'} ${gred.namaGred} telah habis.`}
        </p>
      ) : (
        <>
          <section aria-labelledby={`${ids}-bahagian`}>
            <h3 id={`${ids}-bahagian`} className="mb-3 font-display text-base font-bold text-on-surface">
              2. Bilangan Bahagian
            </h3>
            {isSeekor ? (
              <p className="flex items-center gap-2 rounded-xl bg-surface-container-low px-4 py-3 text-sm font-semibold text-on-surface">
                <span className="material-symbols-outlined text-lg text-primary" aria-hidden="true">
                  check_circle
                </span>
                1 ekor (7 bahagian)
              </p>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => tukarBahagian(jumlahBahagian - 1)}
                    disabled={jumlahBahagian <= 1 || isPending}
                    aria-label="Kurangkan bahagian"
                    className={stepperButtonClass}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <output
                    aria-live="polite"
                    className="min-w-24 text-center font-display text-lg font-extrabold text-on-surface"
                  >
                    {jumlahBahagian} bahagian
                  </output>
                  <button
                    type="button"
                    onClick={() => tukarBahagian(jumlahBahagian + 1)}
                    disabled={jumlahBahagian >= maxBahagian || isPending}
                    aria-label="Tambah bahagian"
                    className={stepperButtonClass}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      add
                    </span>
                  </button>
                </div>
                <p className="mt-2 text-xs text-on-surface-variant">
                  {maxBahagian < MAX_BAHAGIAN_TEMPAHAN
                    ? 'Bilangan maksimum dihadkan oleh stok semasa.'
                    : `Maksimum ${MAX_BAHAGIAN_TEMPAHAN} bahagian bagi satu tempahan.`}
                </p>
                {gred.hargaEkor !== null && seekorTersedia && (
                  <Link
                    href={hrefTempah(gred.slug, 'SEEKOR')}
                    replace
                    scroll={false}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-secondary-fixed/50 px-3 py-2 text-xs font-bold text-on-secondary-fixed-variant transition-colors hover:bg-secondary-fixed"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      sell
                    </span>
                    {`Untuk 7 bahagian, pilih Seekor — lebih jimat ${formatRM(penjimatanSeekor(gred.hargaBahagian, gred.hargaEkor))}`}
                  </Link>
                )}
              </>
            )}
          </section>

          <section aria-labelledby={`${ids}-peserta`}>
            <h3 id={`${ids}-peserta`} className="mb-1 font-display text-base font-bold text-on-surface">
              3. Nama Peserta
            </h3>
            <p className="mb-3 text-xs text-on-surface-variant">
              Maksimum {maxPeserta} peserta bagi {jumlahBahagian} bahagian.
            </p>
            <div className="space-y-3">
              {pesertaAktif.map((p, i) => (
                <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${ids}-nama-${i}`} className="mb-1 block text-xs font-semibold text-on-surface">
                      Nama peserta {i + 1}
                    </label>
                    <input
                      id={`${ids}-nama-${i}`}
                      placeholder="Nama penuh"
                      value={p.namaPeserta}
                      onChange={(e) => updatePeserta(i, 'namaPeserta', e.target.value)}
                      required
                      maxLength={100}
                      autoComplete="off"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${ids}-untuk-${i}`} className="mb-1 block text-xs font-semibold text-on-surface">
                      Untuk siapa (pilihan)
                    </label>
                    <input
                      id={`${ids}-untuk-${i}`}
                      placeholder="Cth: arwah bapa"
                      value={p.untukSiapa}
                      onChange={(e) => updatePeserta(i, 'untukSiapa', e.target.value)}
                      maxLength={100}
                      autoComplete="off"
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => setPeserta((prev) => [...prev.slice(0, maxPeserta), { namaPeserta: '', untukSiapa: '' }])}
                disabled={pesertaAktif.length >= maxPeserta || isPending}
                className="inline-flex items-center gap-1 text-primary hover:underline disabled:cursor-not-allowed disabled:text-on-surface-variant/50 disabled:no-underline"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  person_add
                </span>
                Tambah Peserta
              </button>
              {pesertaAktif.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPeserta((prev) => prev.slice(0, Math.min(prev.length, maxPeserta) - 1))}
                  disabled={isPending}
                  className="text-on-surface-variant hover:underline"
                >
                  Buang Peserta Terakhir
                </button>
              )}
            </div>
          </section>

          <fieldset>
            <legend className="mb-3 font-display text-base font-bold text-on-surface">4. Pilihan Agihan Daging</legend>
            <div className="space-y-2">
              {AGIHAN_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-outline-variant/30 bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface has-checked:border-primary has-checked:bg-primary/5"
                >
                  <input
                    type="radio"
                    name={`${ids}-agihan`}
                    value={opt.value}
                    checked={pilihanAgihan === opt.value}
                    onChange={() => setPilihanAgihan(opt.value)}
                    className="accent-primary"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>

          <section
            aria-labelledby={`${ids}-ringkasan`}
            className="rounded-xl border border-outline-variant/30 bg-surface-container-low p-4"
          >
            <h3 id={`${ids}-ringkasan`} className="mb-2 font-display text-base font-bold text-on-surface">
              Ringkasan
            </h3>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm text-on-surface-variant">
                {isSeekor
                  ? `${gred.namaGred} · Seekor (7 bahagian)`
                  : `${gred.namaGred} · ${jumlahBahagian} bahagian`}
              </span>
              <span className="font-display text-xl font-extrabold text-primary">
                {jumlahHarga === null ? '-' : formatRM(jumlahHarga)}
              </span>
            </div>
          </section>

          <button
            type="button"
            onClick={submit}
            disabled={isPending || isSwitching}
            className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container disabled:opacity-60"
          >
            {isPending ? 'Memproses tempahan...' : 'Sahkan Tempahan & Bayar'}
          </button>
        </>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-error-container px-3 py-2 text-sm font-semibold text-on-error-container"
        >
          {error}
        </p>
      )}
    </div>
  );
}
