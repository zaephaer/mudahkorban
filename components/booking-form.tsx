'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createBooking, initiatePayment } from '@/app/actions/booking';

type Pakej = {
  id: string;
  namaGred: string;
  beratMinKg: number | null;
  beratMaxKg: number | null;
  harga: string;
  ansuranBulanan: string | null;
  bilanganBulanAnsuran: number;
};

type Peserta = { namaPeserta: string; untukSiapa: string };

const AGIHAN_OPTIONS = [
  { value: 'AMBIL_SENDIRI', label: 'Ambil 1/3 bahagian daging sendiri' },
  { value: 'AGIH_SAUDARA', label: 'Agihkan kepada sanak saudara/jiran' },
  { value: 'SERAH_ASNAF', label: 'Serahkan 100% kepada asnaf (MAIJ)' },
];

const inputClass =
  'w-full rounded-lg border border-outline-variant/40 bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

export function BookingForm({ pakejList }: { pakejList: Pakej[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [pakejId, setPakejId] = useState(pakejList[0]?.id ?? '');
  const [jumlahBahagian, setJumlahBahagian] = useState(1);
  const [pilihanAgihan, setPilihanAgihan] = useState(AGIHAN_OPTIONS[0].value);
  const [peserta, setPeserta] = useState<Peserta[]>([{ namaPeserta: '', untukSiapa: '' }]);

  const pakej = pakejList.find((p) => p.id === pakejId);
  const jumlahHarga = pakej ? Number(pakej.harga) * jumlahBahagian : 0;

  function updatePeserta(index: number, field: keyof Peserta, value: string) {
    setPeserta((prev) => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)));
  }

  function submit() {
    setError(null);
    if (!pakejId) {
      setError('Sila pilih gred pakej.');
      return;
    }
    if (peserta.some((p) => !p.namaPeserta.trim())) {
      setError('Sila lengkapkan nama setiap peserta.');
      return;
    }

    startTransition(async () => {
      const bookingResult = await createBooking({
        pakejId,
        jumlahBahagian,
        pilihanAgihan,
        peserta: peserta.map((p) => ({ namaPeserta: p.namaPeserta, untukSiapa: p.untukSiapa || undefined })),
      });

      if (!bookingResult.ok) {
        setError(bookingResult.error.message);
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

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 font-display text-lg font-bold text-on-surface">1. Pilih Gred Pakej</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {pakejList.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPakejId(p.id)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                pakejId === p.id
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                  : 'border-outline-variant/30 bg-surface-container-lowest hover:bg-surface-container-low'
              }`}
            >
              <p className="font-display text-sm font-bold text-on-surface">{p.namaGred}</p>
              {p.beratMinKg != null && p.beratMaxKg != null && (
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  {p.beratMinKg}-{p.beratMaxKg} kg
                </p>
              )}
              <p className="mt-2 font-display text-lg font-extrabold text-primary">
                RM {Number(p.harga).toLocaleString('ms-MY')}
              </p>
              <p className="text-[11px] text-on-surface-variant">per bahagian</p>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold text-on-surface">2. Bilangan Bahagian</h2>
        <input
          type="number"
          min={1}
          max={7}
          value={jumlahBahagian}
          onChange={(e) => setJumlahBahagian(Math.max(1, Math.min(7, Number(e.target.value) || 1)))}
          className={`${inputClass} max-w-32`}
        />
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold text-on-surface">3. Nama Peserta</h2>
        <div className="space-y-3">
          {peserta.map((p, i) => (
            <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                placeholder="Nama peserta"
                value={p.namaPeserta}
                onChange={(e) => updatePeserta(i, 'namaPeserta', e.target.value)}
                className={inputClass}
              />
              <input
                placeholder="Untuk siapa (pilihan)"
                value={p.untukSiapa}
                onChange={(e) => updatePeserta(i, 'untukSiapa', e.target.value)}
                className={inputClass}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-3 text-xs font-bold">
          <button
            type="button"
            onClick={() => setPeserta((prev) => [...prev, { namaPeserta: '', untukSiapa: '' }])}
            className="text-primary hover:underline"
          >
            + Tambah Peserta
          </button>
          {peserta.length > 1 && (
            <button
              type="button"
              onClick={() => setPeserta((prev) => prev.slice(0, -1))}
              className="text-on-surface-variant hover:underline"
            >
              Buang Peserta Terakhir
            </button>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold text-on-surface">4. Pilihan Agihan Daging</h2>
        <div className="space-y-2">
          {AGIHAN_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 rounded-lg border border-outline-variant/30 bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface has-checked:border-primary has-checked:bg-primary/5"
            >
              <input
                type="radio"
                name="pilihanAgihan"
                value={opt.value}
                checked={pilihanAgihan === opt.value}
                onChange={() => setPilihanAgihan(opt.value)}
              />
              {opt.label}
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-outline-variant/30 bg-surface-container-low p-4">
        <h2 className="mb-2 font-display text-lg font-bold text-on-surface">Ringkasan</h2>
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-on-surface-variant">
            {pakej?.namaGred ?? '-'} &times; {jumlahBahagian} bahagian
          </span>
          <span className="font-display text-xl font-extrabold text-primary">
            RM {jumlahHarga.toLocaleString('ms-MY')}
          </span>
        </div>
      </section>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">{error}</p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={isPending}
        className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {isPending ? 'Memproses tempahan...' : 'Sahkan Tempahan & Bayar'}
      </button>
    </div>
  );
}
