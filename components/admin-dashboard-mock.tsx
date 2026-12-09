'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';

const TABS = [
  { id: 'kpi', label: 'Papan Pemuka KPI', icon: 'dashboard', badge: 'Ringkasan' },
  { id: 'tempahan', label: 'Lejar Tempahan', icon: 'receipt_long' },
  { id: 'minat', label: 'Minat Konsultasi', icon: 'contact_phone' },
  { id: 'ternakan', label: 'Stok & Ternakan', icon: 'pets' },
  { id: 'prihatin', label: 'Korban Prihatin Staf', icon: 'badge', count: 2 },
  { id: 'h14', label: 'Polisi H-14 & Pemulangan', icon: 'assignment_return', count: 1 },
  { id: 'audit', label: 'Log Audit Syariah', icon: 'verified_user', badge: 'Integriti' },
] as const;

export type TabId = (typeof TABS)[number]['id'];

export function AdminDashboardMock({
  initialTab = 'kpi',
  tempahanSlot,
  minatSlot,
  ternakanSlot,
  minatBaru = 0,
}: {
  initialTab?: TabId;
  tempahanSlot?: ReactNode;
  minatSlot?: ReactNode;
  ternakanSlot?: ReactNode;
  /** Live count of leads not yet contacted, shown on the tab. */
  minatBaru?: number;
}) {
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        <span className="material-symbols-outlined text-lg text-amber-600">construction</span>
        <p>
          <strong>Data campuran.</strong> Tab <strong>Lejar Tempahan</strong>,{' '}
          <strong>Minat Konsultasi</strong> dan <strong>Stok &amp; Ternakan</strong> menggunakan data sebenar. Papan Pemuka KPI dan tab lain masih paparan visual dengan <strong>data contoh</strong>{' '}
          (static) — belum bersambung ke pangkalan data. Hanya admin boleh melihat halaman ini.
        </p>
      </div>

      {/* Top Admin Header Bar */}
      <div className="relative overflow-hidden rounded-3xl border border-primary-container/30 bg-primary p-6 text-on-primary shadow-xl md:p-8">
        <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-primary-container/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-secondary px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-on-secondary">
                Portal Pentadbir PIJV
              </span>
              <span className="flex items-center gap-1 rounded-full bg-surface/10 px-2.5 py-0.5 text-xs text-primary-fixed">
                <span className="h-2 w-2 rounded-full bg-secondary-container" />
                KPI & tab lain: Data Contoh
              </span>
            </div>
            <h1 className="font-display text-2xl font-black tracking-tight text-on-primary md:text-3xl">
              Pusat Kawalan Korban 1448H &amp; Lejar Veterinar DVS
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-primary-fixed md:text-sm">
              Pengurusan menyeluruh kutipan ansuran fleksibel, pematuhan polisi pembatalan H-14, log
              audit Syariah, dan penjejakan RFID ternakan.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 self-start rounded-xl bg-surface px-4 py-2.5 text-xs font-bold text-primary shadow-md transition-all hover:scale-[1.02] hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-base">storefront</span>
            Kembali ke Mod Peserta
          </Link>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-primary-container/40 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold shadow-sm transition-all ${
                activeTab === tab.id
                  ? 'bg-secondary font-extrabold text-on-secondary shadow-md ring-2 ring-secondary/50'
                  : 'bg-primary-container/40 text-on-primary hover:bg-primary-container'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <span className="material-symbols-outlined shrink-0 text-base">{tab.icon}</span>
                <span className="truncate">{tab.label}</span>
              </div>
              {tab.id === 'minat' && minatBaru > 0 && (
                <span
                  aria-label={`${minatBaru} belum dihubungi`}
                  className="shrink-0 rounded-full bg-error px-2 py-0.5 font-mono text-[10px] font-bold text-on-error"
                >
                  {minatBaru}
                </span>
              )}
              {'count' in tab && (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    activeTab === tab.id ? 'bg-on-secondary/20 text-on-secondary' : 'bg-surface/20 text-on-primary'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {'badge' in tab && (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                    activeTab === tab.id ? 'bg-on-secondary/20 text-on-secondary' : 'bg-surface/15 text-primary-fixed'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'kpi' ? (
        <KpiTab />
      ) : activeTab === 'tempahan' && tempahanSlot ? (
        tempahanSlot
      ) : activeTab === 'minat' && minatSlot ? (
        minatSlot
      ) : activeTab === 'ternakan' && ternakanSlot ? (
        ternakanSlot
      ) : (
        <PlaceholderTab label={TABS.find((t) => t.id === activeTab)!.label} />
      )}
    </div>
  );
}

function KpiTab() {
  return (
    <div className="space-y-6">
      <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
        Data contoh
      </span>
      {/* Key Metric Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Kutipan Terkumpul"
          icon="payments"
          iconClass="bg-primary/10 text-primary"
          value="RM 16,425"
          valueClass="text-primary"
          hint="Daripada nilai kontrak penuh RM 21,450"
        />
        <MetricCard
          label="Tempahan Aktif"
          icon="fact_check"
          iconClass="bg-secondary/20 text-secondary"
          value="3 Tempahan"
          valueClass="text-on-surface"
          hint="Melibatkan 12 bahagian lembu"
        />
        <MetricCard
          label="Baki Kuota Bahagian"
          icon="pie_chart"
          iconClass="bg-secondary-container text-on-secondary-container"
          value="10 Bahagian"
          valueClass="text-secondary"
          hint="Tersedia untuk pendaftaran musim 1448H"
        />
        <MetricCard
          label="Saringan Kesihatan DVS"
          icon="verified"
          iconClass="bg-primary-container text-on-primary-container"
          value="80% Lulus"
          valueClass="text-primary"
          hint="Disahkan bebas penyakit zoonotik & FMD"
        />
      </div>

      {/* Timeline + Notices */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-3xl border border-outline-variant/30 bg-surface p-6 shadow-sm lg:col-span-2">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-on-surface">
            <span className="material-symbols-outlined text-primary">event_available</span>
            Garis Masa Kritikal &amp; Sasaran Korban 1448H
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-4">
              <div className="mb-1 flex items-center justify-between text-xs text-on-surface-variant">
                <span>Sasaran Hari Raya Haji:</span>
                <span className="font-mono font-bold text-primary">17 Mei 2027</span>
              </div>
              <div className="font-mono text-xl font-extrabold text-on-surface">248 Hari Lagi</div>
              <p className="mt-1 text-[11px] text-on-surface-variant">
                Semua bayaran ansuran peserta mesti selesai 100% sebelum tarikh ini demi memenuhi syarat sah akad.
              </p>
            </div>

            <div className="rounded-2xl border border-error/20 bg-error-container/20 p-4">
              <div className="mb-1 flex items-center justify-between text-xs text-on-surface-variant">
                <span className="font-bold text-error">Tarikh Tutup H-14:</span>
                <span className="font-mono font-bold text-error">3 Mei 2027</span>
              </div>
              <div className="font-mono text-xl font-extrabold text-error">234 Hari Lagi</div>
              <p className="mt-1 text-[11px] text-on-surface-variant">
                Tarikh akhir jaminan pemulangan wang 100%. Selepas tarikh ini ternakan dikunci bagi karantina veterinar akhir.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-outline-variant/20 bg-surface-container p-4">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold">
              <span className="text-on-surface">Kemajuan Kutipan Berbanding Sasaran Keseluruhan</span>
              <span className="font-mono font-bold text-primary">76.5% Tercapai</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-surface-container-highest">
              <div className="h-3 rounded-full bg-primary" style={{ width: '76.5%' }} />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-outline-variant/30 bg-surface p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-on-surface">
            <span className="material-symbols-outlined text-secondary">notifications_active</span>
            Notis Sistem Terkini
          </h3>
          <div className="space-y-3">
            <div className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-3 text-xs">
              <div className="font-bold text-on-surface">Pemeriksaan Berkala Ladang Kluang 3</div>
              <p className="mt-0.5 text-on-surface-variant">
                Saringan berat berkala mendapati purata kenaikan 1.2kg/hari bagi baka Brahman Cross.
              </p>
              <span className="mt-1 block font-mono text-[10px] text-primary">Hari ini, 10:30 AM</span>
            </div>
            <div className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-3 text-xs">
              <div className="font-bold text-on-surface">Pengesahan Akad Wakalah Digital</div>
              <p className="mt-0.5 text-on-surface-variant">
                Semua rekod akad peserta diikat dengan cap masa kriptografi patuh Syariah.
              </p>
              <span className="mt-1 block font-mono text-[10px] text-primary">Semalam, 4:15 PM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  icon,
  iconClass,
  value,
  valueClass,
  hint,
}: {
  label: string;
  icon: string;
  iconClass: string;
  value: string;
  valueClass: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-outline-variant/30 bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconClass}`}>
          <span className="material-symbols-outlined text-lg">{icon}</span>
        </span>
      </div>
      <div className={`mt-3 font-mono text-2xl font-black ${valueClass}`}>{value}</div>
      <div className="mt-1 text-[11px] text-on-surface-variant">{hint}</div>
    </div>
  );
}

function PlaceholderTab({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-outline-variant/30 bg-surface p-16 text-center shadow-sm">
      <span className="material-symbols-outlined text-4xl text-outline">construction</span>
      <h2 className="font-display text-lg font-bold text-on-surface">{label} — akan dibina</h2>
      <p className="max-w-md text-sm text-on-surface-variant">
        Modul ini sebahagian daripada Admin Portal sebenar (WBS 12, belum bermula) — belum termasuk
        dalam mockup sementara ini.
      </p>
    </div>
  );
}
