import Link from 'next/link';

const FOOTER_LINKS = [
  { href: '/tentang-kami', label: 'Tentang Kami' },
  { href: '/cara-korban', label: 'Cara Korban' },
  { href: '/soalan-lazim', label: 'Soalan Lazim' },
  { href: '/hubungi-kami', label: 'Hubungi Kami' },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-brand-900/10 bg-brand-900 text-brand-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="flex items-center gap-2 text-lg font-semibold text-white">
              <span
                aria-hidden
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold"
              >
                MK
              </span>
              Mudah Korban
            </span>
            <p className="mt-3 max-w-xs text-sm text-brand-100/80">
              Platform tempahan Korban &amp; Qurban rasmi PIJ Manufacturing. Kandungan
              penuh (teks BM rasmi) sedang menunggu serahan daripada Pasukan
              Pemasaran PIJ &mdash; lihat WBS&nbsp;2.7.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-200">
              Pautan Pantas
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-brand-100/90 hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-200">
              Program
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-brand-100/90">
              <li>Korban Barakah</li>
              <li>Korban Prihatin (Kakitangan PIJM)</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-200">
              Hubungi Kami
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-brand-100/90">
              <li>
                <a href="mailto:korban@pijmanufacturing.com.my" className="hover:text-white">
                  korban@pijmanufacturing.com.my
                </a>
              </li>
              <li>
                <a href="tel:+60000000000" className="hover:text-white">
                  +60 0-000 0000 <span className="text-brand-200/70">(placeholder)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-brand-100/70 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} PIJ Manufacturing. Hak cipta terpelihara.</p>
          <p>Mudah Korban &mdash; dibina untuk memudahkan ibadah korban anda.</p>
        </div>
      </div>
    </footer>
  );
}
