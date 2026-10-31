import Link from 'next/link';
import { MudahKorbanLogo } from './mudah-korban-logo';

const FOOTER_LINKS = [
  { href: '/', label: 'Laman Utama' },
  { href: '/pakej-korban', label: 'Pakej Korban' },
  { href: '/cara-korban', label: 'Cara Korban' },
  { href: '/tentang-kami', label: 'Tentang Kami' },
  { href: '/soalan-lazim', label: 'Soalan Lazim' },
  { href: '/hubungi-kami', label: 'Hubungi Kami' },
  { href: '/tempahan-saya', label: 'Status Tempahan Saya' },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-on-primary-fixed/10 bg-on-primary-fixed text-primary-fixed">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <MudahKorbanLogo variant="dark" size="sm" />
            <p className="text-xs leading-relaxed text-primary-fixed/80">
              Platform tempahan Korban &amp; Qurban rasmi PIJ Ventures. Kandungan penuh
              (teks BM rasmi) sedang menunggu serahan daripada Pasukan Pemasaran PIJ &mdash;
              lihat WBS&nbsp;2.7.
            </p>
          </div>

          {/* Col 2: Quick links */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-secondary-container">
              Pautan Pantas
            </h3>
            <ul className="space-y-2 text-xs text-primary-fixed/90">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Programs + contact (placeholder, pending Marketing handoff) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-secondary-container">
              Hubungi Kami
            </h3>
            <ul className="space-y-2.5 text-xs leading-relaxed text-primary-fixed/90">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-primary-fixed shrink-0">call</span>
                <a
                  href="https://wa.me/60196362640"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp: +60 19-636 2640 (Cik Nurul)
                </a>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-primary-fixed shrink-0">call</span>
                <a href="tel:+6072173333" className="hover:text-white transition-colors">
                  Pejabat: 07-217 3333
                </a>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined mt-0.5 text-sm text-primary-fixed shrink-0">location_on</span>
                <span>
                  <strong className="font-semibold text-white">Pusat Ternakan:</strong> Tapak Projek Pertanian Moden,
                  Padang Hijau Kluang. Temujanji lawatan dialukan.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined mt-0.5 text-sm text-primary-fixed shrink-0">apartment</span>
                <span>
                  <strong className="font-semibold text-white">Pejabat:</strong> No 14-01, Jalan Cenderasari 3, Taman
                  Perbadanan Islam, Larkin, 80350 Johor Bahru, Johor Darul Ta&apos;zim.
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Payment trust badges */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-secondary-container">
              Gerbang Transaksi Rasmi
            </h3>
            <p className="text-xs text-primary-fixed/70">
              Transaksi dilindungi sambungan selamat SSL 256-bit dan gerbang berlesen Bank Negara Malaysia.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1">
              {['FPX', 'BayarCash', 'DuitNow'].map((gateway) => (
                <div
                  key={gateway}
                  className="rounded-lg bg-white/10 px-2 py-1.5 text-center text-[11px] font-bold text-white"
                >
                  {gateway}
                </div>
              ))}
            </div>
            <a
              href="https://wa.me/60196362640"
              target="_blank"
              rel="noreferrer"
              className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
            >
              <span className="material-symbols-outlined text-base">chat</span>
              WhatsApp Khidmat Pelanggan
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-2 border-t border-white/15 pt-6 text-[11px] text-primary-fixed/70 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} PIJ Ventures Sdn. Bhd. (Anak Syarikat PIJ Holdings Sdn. Bhd.). Hak cipta terpelihara.</p>
          <div className="flex items-center gap-4">
            <Link href="/notis-pdpa" className="hover:text-white transition-colors">
              Notis PDPA
            </Link>
            <p>Mudah Korban &mdash; dibina untuk memudahkan ibadah korban anda.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
