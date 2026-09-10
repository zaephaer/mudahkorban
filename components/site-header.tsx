'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { MudahKorbanLogo } from './mudah-korban-logo';

const NAV_LINKS = [
  { href: '/', label: 'Utama', icon: 'home' },
  { href: '/pakej-korban', label: 'Pakej Korban', icon: 'sell' },
  { href: '/cara-korban', label: 'Cara Korban', icon: 'format_list_numbered' },
  { href: '/tentang-kami', label: 'Tentang Kami', icon: 'info' },
  { href: '/soalan-lazim', label: 'Soalan Lazim', icon: 'help_outline' },
  { href: '/hubungi-kami', label: 'Hubungi Kami', icon: 'contact_support' },
  { href: '/admin', label: 'Portal Admin', icon: 'admin_panel_settings' },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-xl supports-[backdrop-filter]:bg-surface/80 shadow-[0_2px_12px_rgba(7,111,76,0.08)]">
      {/* Top announcement bar */}
      <div className="bg-primary text-on-primary py-1.5 px-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 text-xs font-semibold">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-secondary-container animate-pulse" />
            <span className="truncate">
              Tarikh Akhir Tempahan: 3 Mei 2027 &middot; Hari Raya Haji: 17 Mei 2027
            </span>
          </div>
          <span className="hidden sm:flex items-center gap-1 text-[11px] text-primary-fixed shrink-0">
            <span className="material-symbols-outlined text-sm">verified</span>
            Patuh Syariah
          </span>
        </div>
      </div>

      {/* Brand bar */}
      <div className="border-b border-outline-variant/20 bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" onClick={() => setOpen(false)} className="shrink-0">
            <div className="hidden sm:block">
              <MudahKorbanLogo size="sm" />
            </div>
            <div className="sm:hidden">
              <MudahKorbanLogo size="sm" showSubtitle={false} />
            </div>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://wa.me/60197781448"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-outline-variant/30 bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-base text-primary">support_agent</span>
              Bantuan WhatsApp
            </a>

            <Link
              href="/tempahan-saya"
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                pathname === '/tempahan-saya'
                  ? 'bg-secondary text-on-secondary'
                  : 'border border-outline-variant/30 bg-surface-container-low text-primary hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-lg leading-none">receipt_long</span>
              Tempahan Saya
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-mudah-alih"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors lg:hidden ${
                open ? 'bg-secondary text-on-secondary' : 'bg-primary text-on-primary hover:bg-primary-container'
              }`}
            >
              <span className="material-symbols-outlined text-xl leading-none">{open ? 'close' : 'menu'}</span>
              {open ? 'Tutup' : 'Menu'}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop nav row */}
      <nav
        aria-label="Navigasi utama"
        className="hidden lg:block border-b border-outline-variant/30 bg-surface-container-lowest/95"
      >
        <div className="mx-auto flex h-12 max-w-6xl items-center gap-1.5 px-4 sm:px-6">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface hover:bg-surface-container-low hover:text-primary'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    active ? 'text-secondary-fixed' : 'text-on-surface-variant'
                  }`}
                >
                  {link.icon}
                </span>
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <nav
          id="menu-mudah-alih"
          aria-label="Navigasi mudah alih"
          className="lg:hidden border-t border-outline-variant/30 bg-surface px-4 py-4 shadow-lg"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active ? 'bg-primary text-on-primary' : 'text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-xl ${
                      active ? 'text-secondary-fixed' : 'text-primary'
                    }`}
                  >
                    {link.icon}
                  </span>
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/tempahan-saya"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-3 rounded-xl border border-outline-variant/30 bg-surface-container-low px-3.5 py-2.5 text-sm font-semibold text-primary hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-xl">receipt_long</span>
              Tempahan Saya
            </Link>
            <a
              href="https://wa.me/60197781448"
              target="_blank"
              rel="noreferrer"
              className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2.5 text-sm font-bold text-on-primary hover:bg-primary-container"
            >
              <span className="material-symbols-outlined text-base">chat</span>
              Bantuan WhatsApp
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
