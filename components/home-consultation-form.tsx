'use client';

import { useState } from 'react';
import { calculateAvailableMonths, generateDynamicTenureOptions } from '@/lib/installment-calculator';

export function HomeConsultationForm() {
  const maxAvailableMonths = calculateAvailableMonths(new Date(), 'mei');
  const dynamicOptions = generateDynamicTenureOptions(maxAvailableMonths);

  const [formFullName, setFormFullName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPackage, setFormPackage] = useState('Gred A (Brahman Cross)');
  const [formPlan, setFormPlan] = useState(`Ansuran ${maxAvailableMonths} Bulan (Maksimum Fleksibel)`);
  const [formNotes, setFormNotes] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  return (
    <div
      id="section-daftar"
      className="mx-auto max-w-3xl scroll-mt-36 rounded-3xl border border-outline-variant/30 bg-surface-container-low p-6 shadow-sm md:scroll-mt-44 md:p-10"
    >
      <div className="mb-6 space-y-2 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed/50 px-3 py-1 text-xs font-bold text-primary">
          <span className="material-symbols-outlined text-sm">edit_calendar</span>
          Daftar Minat &amp; Konsultasi Percuma
        </div>
        <h3 className="font-display text-xl font-extrabold text-on-surface md:text-2xl">
          Berminat Menyertai Korban 1448H?
        </h3>
        <p className="mx-auto max-w-lg text-xs text-on-surface-variant">
          Tinggalkan maklumat anda untuk kami bantu memperincikan pemilihan baka lembu dan skim
          simpanan ansuran yang bersesuaian.
        </p>
      </div>

      {formSubmitted ? (
        <div className="space-y-3 rounded-2xl border border-primary/30 bg-surface-container-lowest p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-fixed text-primary">
            <span className="material-symbols-outlined text-2xl">check_circle</span>
          </div>
          <h4 className="text-base font-bold text-on-surface">Permohonan Berjaya Diterima!</h4>
          <p className="mx-auto max-w-md text-xs text-on-surface-variant">
            Terima kasih <strong>{formFullName}</strong>. Pegawai perkhidmatan pelanggan PIJM akan
            menghubungi anda melalui nombor <strong>{formPhone}</strong> dalam tempoh 24 jam.
          </p>
          <button onClick={() => setFormSubmitted(false)} className="mt-2 text-xs font-bold text-primary hover:underline">
            Hantar borang lain &rarr;
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-on-surface">Nama Penuh Anda</label>
              <input
                type="text"
                value={formFullName}
                onChange={(e) => setFormFullName(e.target.value)}
                placeholder="Contoh: Muhammad Hariz"
                className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-on-surface">Nombor Telefon (WhatsApp)</label>
              <input
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="Contoh: 012-3456789"
                className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-on-surface">Pilihan Pakej Lembu</label>
              <select
                value={formPackage}
                onChange={(e) => setFormPackage(e.target.value)}
                className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="Gred Super A (Limousin Cross)">Gred Super A (Limousin Cross) — RM1,800</option>
                <option value="Gred A (Brahman Cross)">Gred A (Brahman Cross) — RM1,400</option>
                <option value="Gred B (Tempatan KK)">Gred B (Tempatan KK) — RM850</option>
                <option value="1 Ekor Penuh Korporat">1 Ekor Penuh Korporat (7 Bahagian)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-on-surface">Pelan Kaedah Bayaran</label>
              <select
                value={formPlan}
                onChange={(e) => setFormPlan(e.target.value)}
                className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {dynamicOptions.map((opt) => (
                  <option key={opt.months} value={`Ansuran ${opt.months} Bulan`}>
                    Skim Ansuran {opt.months} Bulan {opt.isMax ? '(Maksimum Fleksibel ke 17 Mei 2027)' : ''}
                  </option>
                ))}
                <option value="Bayaran Penuh 100%">Bayaran Penuh Sekali Gus (FPX)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-on-surface">Catatan / Keperluan Khas (Pilihan)</label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Contoh: Ingin ambil 1/3 daging di ladang Senai atau perlukan bantuan lafaz wakalah..."
              className="w-full resize-none rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-xs font-extrabold text-on-primary shadow-md transition-all hover:scale-[1.01] hover:bg-primary-container"
          >
            <span className="material-symbols-outlined text-lg">send</span>
            Hantar Pendaftaran Minat
          </button>
        </form>
      )}
    </div>
  );
}
