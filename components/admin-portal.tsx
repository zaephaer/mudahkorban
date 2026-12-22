'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';

const TABS = [
  { id: 'tempahan', label: 'Lejar Tempahan', icon: 'receipt_long' },
  { id: 'minat', label: 'Minat Konsultasi', icon: 'contact_phone' },
  { id: 'ternakan', label: 'Stok & Ternakan', icon: 'pets' },
] as const;

export type TabId = (typeof TABS)[number]['id'];

export function AdminPortal({
  initialTab = 'tempahan',
  tempahanSlot,
  minatSlot,
  ternakanSlot,
  minatBaru = 0,
}: {
  initialTab?: TabId;
  tempahanSlot: ReactNode;
  minatSlot: ReactNode;
  ternakanSlot: ReactNode;
  /** Live count of leads not yet contacted, shown on the tab. */
  minatBaru?: number;
}) {
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Admin Header Bar */}
      <div className="relative overflow-hidden rounded-3xl border border-primary-container/30 bg-primary p-6 text-on-primary shadow-xl md:p-8">
        <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-primary-container/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-secondary px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-on-secondary">
                Portal Pentadbir PIJV
              </span>
            </div>
            <h1 className="font-display text-2xl font-black tracking-tight text-on-primary md:text-3xl">
              Portal Pentadbir Korban 1448H
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-primary-fixed md:text-sm">
              Urus tempahan, pertanyaan pelanggan, serta stok dan ternakan.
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
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'tempahan' ? tempahanSlot : activeTab === 'minat' ? minatSlot : ternakanSlot}
    </div>
  );
}
