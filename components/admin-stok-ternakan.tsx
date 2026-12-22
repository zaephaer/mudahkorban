'use client';

import { useId, useState, useTransition, type FormEvent } from 'react';
import { setJualanPakej, setKodTernakan, setStokPakej } from '@/app/actions/admin-stok';
import type { AdminStokGred } from '@/lib/admin-stok';
import { MAX_KOD } from '@/lib/kod-ternakan-input';
import { JUALAN_DITUTUP_LABEL, minimumStok, STATUS_STOK_LABEL, type StatusStok } from '@/lib/stok';

type Mesej = { jenis: 'ok' | 'ralat'; teks: string } | null;

const STATUS_TERNAKAN_LABEL: Record<string, string> = {
  DIBUKA: 'Dibuka',
  PENUH: 'Penuh',
  DIPERUNTUKKAN: 'Diperuntukkan',
  SELESAI: 'Selesai',
};

const STATUS_TERNAKAN_KELAS: Record<string, string> = {
  DIBUKA: 'bg-primary/10 text-primary',
  PENUH: 'bg-secondary-container text-on-secondary-container',
  DIPERUNTUKKAN: 'bg-primary text-on-primary',
  SELESAI: 'bg-surface-container-high text-on-surface-variant',
};

export function AdminStokTernakan({ gred }: { gred: AdminStokGred[] }) {
  if (gred.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-outline-variant/50 bg-surface p-10 text-center shadow-sm">
        <span className="material-symbols-outlined text-3xl text-on-surface-variant" aria-hidden="true">
          inventory_2
        </span>
        <p className="mt-2 text-sm font-semibold text-on-surface">Tiada pakej bagi tahun program ini.</p>
        <p className="text-xs text-on-surface-variant">Jalankan seed pakej untuk menambah gred.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {gred.map((g) => (
        <GredCard key={g.pakejId} gred={g} />
      ))}
    </div>
  );
}

function GredCard({ gred }: { gred: AdminStokGred }) {
  const { ringkasan } = gred;

  return (
    <section
      aria-labelledby={`gred-${gred.pakejId}`}
      className="space-y-5 rounded-3xl border border-outline-variant/30 bg-surface p-5 shadow-sm"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={`gred-${gred.pakejId}`} className="font-display text-lg font-black text-on-surface">
              {gred.namaGred}
            </h2>
            {!gred.aktif && (
              <span className="rounded-full bg-error-container px-2.5 py-0.5 text-xs font-bold text-on-error-container">
                {JUALAN_DITUTUP_LABEL}
              </span>
            )}
          </div>
          <p className="text-xs text-on-surface-variant">
            Stok semasa:{' '}
            <strong className="text-on-surface">
              {gred.stokEkor === null ? 'Tanpa had' : `${gred.stokEkor} ekor`}
            </strong>
          </p>
          <JualanButton pakejId={gred.pakejId} namaGred={gred.namaGred} aktif={gred.aktif} />
        </div>
        <StokForm pakejId={gred.pakejId} stokEkor={gred.stokEkor} bilanganTernakan={gred.bilanganTernakan} />
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="Lembu dibuka" value={String(gred.bilanganTernakan)} />
        <Stat label="Lembu penuh" value={String(gred.lembuPenuh)} />
        <Stat label="Bahagian terjual" value={String(gred.bahagianTerjual)} />
        <StatusStat label="Status Bahagian" ditutup={!gred.aktif} status={ringkasan.statusBahagian} baki={ringkasan.bahagianTersedia} unit="bahagian" />
        <StatusStat label="Status Seekor" ditutup={!gred.aktif} status={ringkasan.statusSeekor} baki={ringkasan.seekorTersedia} unit="ekor" />
      </dl>

      {gred.ternakan.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-outline-variant/50 p-6 text-center">
          <span className="material-symbols-outlined text-2xl text-on-surface-variant" aria-hidden="true">
            pets
          </span>
          <p className="mt-1 text-sm font-semibold text-on-surface">Belum ada lembu dibuka bagi gred ini.</p>
          <p className="text-xs text-on-surface-variant">Lembu dibuka secara automatik apabila tempahan pertama dibuat.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <caption className="sr-only">Lembu dibuka bagi {gred.namaGred}</caption>
            <thead>
              <tr className="border-b border-outline-variant/30 text-[11px] uppercase text-on-surface-variant">
                <th scope="col" className="py-2 pr-3">#</th>
                <th scope="col" className="py-2 pr-3">No. Tag</th>
                <th scope="col" className="py-2 pr-3">Bahagian</th>
                <th scope="col" className="py-2 pr-3">Status</th>
                <th scope="col" className="py-2 pr-3">Tempahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {gred.ternakan.map((t, i) => (
                <tr key={t.id} className="align-top">
                  <td className="py-3 pr-3 font-mono text-on-surface-variant">{i + 1}</td>
                  <td className="py-3 pr-3">
                    <KodForm ternakanId={t.id} kodTernakan={t.kodTernakan} nombor={i + 1} />
                  </td>
                  <td className="py-3 pr-3 font-mono font-bold text-on-surface">
                    {t.bahagianTerjual}/{t.bahagianMaksimum}
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        STATUS_TERNAKAN_KELAS[t.status] ?? 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {STATUS_TERNAKAN_LABEL[t.status] ?? t.status}
                    </span>
                  </td>
                  <td className="py-3 pr-3 font-mono text-on-surface">
                    {t.noTempahan.length === 0 ? (
                      <span className="text-on-surface-variant">-</span>
                    ) : (
                      <ul className="space-y-0.5">
                        {t.noTempahan.map((no) => (
                          <li key={no}>{no}</li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-container-low px-3.5 py-3">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{label}</dt>
      <dd className="mt-1 font-display text-xl font-black text-on-surface">{value}</dd>
    </div>
  );
}

function StatusStat({
  label,
  ditutup,
  status,
  baki,
  unit,
}: {
  label: string;
  ditutup: boolean;
  status: StatusStok;
  baki: number | null;
  unit: string;
}) {
  const habis = ditutup || status === 'STOK_HABIS';
  return (
    <div className="rounded-2xl bg-surface-container-low px-3.5 py-3">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{label}</dt>
      <dd className="mt-1">
        <span
          className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
            habis ? 'bg-error-container text-on-error-container' : 'bg-primary/10 text-primary'
          }`}
        >
          {ditutup ? JUALAN_DITUTUP_LABEL : STATUS_STOK_LABEL[status]}
        </span>
        <span className="mt-1 block text-xs text-on-surface-variant">
          {baki === null ? 'Tanpa had' : `${baki} ${unit} lagi`}
        </span>
      </dd>
    </div>
  );
}

function MesejInline({ id, mesej }: { id: string; mesej: Mesej }) {
  if (!mesej) return null;
  return mesej.jenis === 'ok' ? (
    <p id={id} role="status" className="text-xs font-semibold text-primary">
      {mesej.teks}
    </p>
  ) : (
    <p id={id} role="alert" className="text-xs font-semibold text-error">
      {mesej.teks}
    </p>
  );
}

function JualanButton({ pakejId, namaGred, aktif }: { pakejId: string; namaGred: string; aktif: boolean }) {
  const [pending, startTransition] = useTransition();
  const [mesej, setMesej] = useState<Mesej>(null);

  function onClick() {
    const sure = window.confirm(
      aktif
        ? `Tutup jualan ${namaGred}? Pelanggan tidak boleh membuat tempahan baharu bagi gred ini. Tempahan sedia ada tidak terjejas.`
        : `Buka semula jualan ${namaGred}? Pelanggan boleh membuat tempahan mengikut stok semasa.`,
    );
    if (!sure) return;
    startTransition(async () => {
      setMesej(null);
      const res = await setJualanPakej(pakejId, !aktif);
      setMesej(
        res.ok
          ? { jenis: 'ok', teks: aktif ? 'Jualan ditutup.' : 'Jualan dibuka semula.' }
          : { jenis: 'ralat', teks: res.error.message },
      );
    });
  }

  return (
    <div className="mt-3 space-y-1">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-label={`${aktif ? 'Tutup' : 'Buka'} jualan ${namaGred}`}
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold disabled:opacity-50 ${
          aktif
            ? 'border border-error/40 text-error hover:bg-error-container/40'
            : 'bg-primary text-on-primary hover:bg-primary-container'
        }`}
      >
        <span className="material-symbols-outlined text-base" aria-hidden="true">
          {aktif ? 'block' : 'storefront'}
        </span>
        {pending ? 'Menyimpan…' : aktif ? 'Tutup Jualan' : 'Buka Jualan'}
      </button>
      <MesejInline id={`jualan-${pakejId}`} mesej={mesej} />
    </div>
  );
}

function StokForm({
  pakejId,
  stokEkor,
  bilanganTernakan,
}: {
  pakejId: string;
  stokEkor: number | null;
  bilanganTernakan: number;
}) {
  const uid = useId();
  const inputId = `${uid}-stok`;
  const helperId = `${uid}-helper`;
  const mesejId = `${uid}-mesej`;
  const [pending, startTransition] = useTransition();
  const [mesej, setMesej] = useState<Mesej>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = String(new FormData(e.currentTarget).get('stok') ?? '');
    startTransition(async () => {
      setMesej(null);
      const res = await setStokPakej(pakejId, raw);
      setMesej(res.ok ? { jenis: 'ok', teks: 'Stok disimpan.' } : { jenis: 'ralat', teks: res.error.message });
    });
  }

  return (
    <form onSubmit={onSubmit} className="w-full space-y-1 lg:w-72">
      <label htmlFor={inputId} className="block text-xs font-bold text-on-surface">
        Stok (ekor)
      </label>
      <div className="flex gap-2">
        {/* Keyed on the stored value so it remounts with the server value after revalidation;
            keying only the input keeps the success/error message. */}
        <input
          key={stokEkor ?? ''}
          id={inputId}
          name="stok"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          defaultValue={stokEkor ?? ''}
          placeholder="Tanpa had"
          onChange={() => setMesej(null)}
          aria-describedby={mesej ? `${helperId} ${mesejId}` : helperId}
          aria-invalid={mesej?.jenis === 'ralat' || undefined}
          className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:bg-primary-container disabled:opacity-50"
        >
          {pending ? 'Menyimpan…' : 'Simpan'}
        </button>
      </div>
      <p id={helperId} className="text-[11px] text-on-surface-variant">
        Minimum {minimumStok(bilanganTernakan)} ekor
        {bilanganTernakan > 1 && ' (lembu telah dibuka)'}. Kosongkan untuk tanpa had.
      </p>
      <MesejInline id={mesejId} mesej={mesej} />
    </form>
  );
}

function KodForm({ ternakanId, kodTernakan, nombor }: { ternakanId: string; kodTernakan: string | null; nombor: number }) {
  const uid = useId();
  const inputId = `${uid}-kod`;
  const mesejId = `${uid}-mesej`;
  const [pending, startTransition] = useTransition();
  const [mesej, setMesej] = useState<Mesej>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = String(new FormData(e.currentTarget).get('kod') ?? '');
    startTransition(async () => {
      setMesej(null);
      const res = await setKodTernakan(ternakanId, raw);
      setMesej(res.ok ? { jenis: 'ok', teks: 'Disimpan.' } : { jenis: 'ralat', teks: res.error.message });
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-1">
      <label htmlFor={inputId} className="sr-only">
        No. tag lembu {nombor}
      </label>
      <div className="flex gap-2">
        <input
          key={kodTernakan ?? ''}
          id={inputId}
          name="kod"
          type="text"
          autoComplete="off"
          spellCheck={false}
          maxLength={MAX_KOD}
          defaultValue={kodTernakan ?? ''}
          placeholder="cth. COW-27-0456"
          onChange={() => setMesej(null)}
          aria-describedby={mesej ? mesejId : undefined}
          aria-invalid={mesej?.jenis === 'ralat' || undefined}
          className="w-40 rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 font-mono text-xs uppercase"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-primary px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/10 disabled:opacity-50"
        >
          {pending ? 'Menyimpan…' : 'Simpan'}
        </button>
      </div>
      <MesejInline id={mesejId} mesej={mesej} />
    </form>
  );
}
