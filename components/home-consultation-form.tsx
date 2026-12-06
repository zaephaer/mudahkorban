'use client';

import { useId, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { submitLead } from '@/app/actions/lead';
import { calculateAvailableMonths, generateDynamicTenureOptions } from '@/lib/installment-calculator';
import { BAYARAN_PENUH, MAX_CATATAN, MAX_NAMA, PAKEJ_MINAT, normaliseMyPhone } from '@/lib/lead-input';

const fieldClass =
  'w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';
const labelClass = 'mb-1 block text-xs font-bold text-on-surface';

export function HomeConsultationForm() {
  const id = useId();
  const maxAvailableMonths = calculateAvailableMonths(new Date(), 'mei');
  const dynamicOptions = generateDynamicTenureOptions(maxAvailableMonths);

  const [formFullName, setFormFullName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPackage, setFormPackage] = useState('Gred A');
  // Must equal one of the <option> values below, or the select shows one plan and sends another.
  const [formPlan, setFormPlan] = useState(
    maxAvailableMonths > 0 ? `Ansuran ${maxAvailableMonths} Bulan` : BAYARAN_PENUH,
  );
  const [formNotes, setFormNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [submittedPhone, setSubmittedPhone] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const phoneRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!normaliseMyPhone(formPhone)) {
      setPhoneError('Sila masukkan nombor telefon Malaysia yang sah, cth. 012-3456789.');
      phoneRef.current?.focus();
      return;
    }
    setPhoneError(null);

    startTransition(async () => {
      const result = await submitLead({
        namaPenuh: formFullName,
        noTelefon: formPhone,
        pakejPilihan: formPackage,
        pelanBayaran: formPlan,
        catatan: formNotes,
        persetujuanPdpa: consent,
        laman: honeypot,
      });
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      setSubmittedPhone(formPhone);
    });
  };

  const resetForm = () => {
    setSubmittedPhone(null);
    setFormFullName('');
    setFormPhone('');
    setFormNotes('');
    setConsent(false);
  };

  return (
    <div
      id="section-daftar"
      className="mx-auto max-w-3xl scroll-mt-36 rounded-3xl border border-outline-variant/30 bg-surface-container-low p-6 shadow-sm md:scroll-mt-44 md:p-10"
    >
      <div className="mb-6 space-y-2 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed/50 px-3 py-1 text-xs font-bold text-primary">
          <span className="material-symbols-outlined text-sm" aria-hidden="true">edit_calendar</span>
          Daftar Minat &amp; Konsultasi Percuma
        </div>
        <h3 className="font-display text-xl font-extrabold text-on-surface md:text-2xl">
          Berminat Menyertai Korban 1448H?
        </h3>
        <p className="mx-auto max-w-lg text-xs text-on-surface-variant">
          Tinggalkan maklumat anda untuk kami bantu memperincikan pemilihan pakej lembu dan skim ansuran yang bersesuaian.
        </p>
      </div>

      {submittedPhone ? (
        <div
          role="status"
          className="space-y-3 rounded-2xl border border-primary/30 bg-surface-container-lowest p-6 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-fixed text-primary">
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">check_circle</span>
          </div>
          <h4 className="text-base font-bold text-on-surface">Permohonan Berjaya Diterima!</h4>
          <p className="mx-auto max-w-md text-xs text-on-surface-variant">
            Terima kasih <strong>{formFullName}</strong>. Pegawai perkhidmatan pelanggan PIJV akan
            menghubungi anda melalui nombor <strong>{submittedPhone}</strong> dalam tempoh 24 jam.
          </p>
          <button type="button" onClick={resetForm} className="mt-2 text-xs font-bold text-primary hover:underline">
            Hantar borang lain &rarr;
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot: off-screen and skipped by keyboard and screen readers; bots tend to fill it. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor={`${id}-laman`}>Laman web</label>
            <input
              id={`${id}-laman`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor={`${id}-nama`} className={labelClass}>Nama Penuh Anda</label>
              <input
                id={`${id}-nama`}
                type="text"
                autoComplete="name"
                maxLength={MAX_NAMA}
                value={formFullName}
                onChange={(e) => setFormFullName(e.target.value)}
                placeholder="Contoh: Muhammad Hariz"
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label htmlFor={`${id}-telefon`} className={labelClass}>Nombor Telefon (WhatsApp)</label>
              <input
                ref={phoneRef}
                id={`${id}-telefon`}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={formPhone}
                onChange={(e) => {
                  setFormPhone(e.target.value);
                  if (phoneError) setPhoneError(null);
                }}
                placeholder="Contoh: 012-3456789"
                aria-invalid={phoneError ? true : undefined}
                aria-describedby={phoneError ? `${id}-telefon-ralat` : undefined}
                className={`${fieldClass} ${phoneError ? 'border-error ring-1 ring-error' : ''}`}
                required
              />
              {phoneError && (
                <p id={`${id}-telefon-ralat`} className="mt-1 text-xs font-semibold text-error">
                  {phoneError}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor={`${id}-pakej`} className={labelClass}>Pilihan Pakej Lembu</label>
              <select
                id={`${id}-pakej`}
                value={formPackage}
                onChange={(e) => setFormPackage(e.target.value)}
                className={fieldClass}
              >
                {PAKEJ_MINAT.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-pelan`} className={labelClass}>Pelan Kaedah Bayaran</label>
              <select
                id={`${id}-pelan`}
                value={formPlan}
                onChange={(e) => setFormPlan(e.target.value)}
                className={fieldClass}
              >
                {dynamicOptions.map((opt) => (
                  <option key={opt.months} value={`Ansuran ${opt.months} Bulan`}>
                    Skim Ansuran {opt.months} Bulan {opt.isMax ? '(Maksimum Fleksibel ke 17 Mei 2027)' : ''}
                  </option>
                ))}
                <option value={BAYARAN_PENUH}>Bayaran Penuh Sekali Gus (FPX)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor={`${id}-catatan`} className={labelClass}>Catatan / Keperluan Khas (Pilihan)</label>
            <textarea
              id={`${id}-catatan`}
              rows={2}
              maxLength={MAX_CATATAN}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Contoh: Ingin tahu pilihan agihan daging atau perlukan bantuan lafaz wakalah..."
              className={`${fieldClass} resize-none`}
            />
          </div>

          <div className="flex items-start gap-2.5">
            <input
              id={`${id}-pdpa`}
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
              required
            />
            <label htmlFor={`${id}-pdpa`} className="text-xs text-on-surface-variant">
              Saya bersetuju nama dan nombor telefon saya digunakan oleh PIJ Ventures untuk menghubungi
              saya berkenaan Program Korban, seperti dalam{' '}
              <Link href="/notis-pdpa" target="_blank" className="font-semibold text-primary hover:underline">
                Notis PDPA
              </Link>
              .
            </label>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-error/10 px-3.5 py-2.5 text-xs font-semibold text-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-xs font-extrabold text-on-primary shadow-md transition-all hover:scale-[1.01] hover:bg-primary-container disabled:cursor-wait disabled:opacity-70 disabled:hover:scale-100"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              {isPending ? 'progress_activity' : 'send'}
            </span>
            {isPending ? 'Menghantar...' : 'Hantar Pendaftaran Minat'}
          </button>
        </form>
      )}
    </div>
  );
}
