// NOTE (WBS 2.7): Contact details below are placeholders — replace with
// PIJ Manufacturing's real address/phone/hours once supplied. Deliberately
// no contact form here yet: there's no email-sending backend wired up
// (WBS 7.x, docs/API_CONTRACT.md §6) so a form here would silently go
// nowhere. mailto: is used instead until that's built.
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Hubungi Kami',
  description: 'Hubungi pasukan Mudah Korban PIJ Manufacturing untuk sebarang pertanyaan.',
};

const SALURAN = [
  {
    tajuk: 'E-mel',
    nilai: 'korban@pijmanufacturing.com.my',
    href: 'mailto:korban@pijmanufacturing.com.my',
    nota: 'placeholder',
  },
  {
    tajuk: 'Telefon',
    nilai: '+60 0-000 0000',
    href: 'tel:+60000000000',
    nota: 'placeholder',
  },
  {
    tajuk: 'Waktu Operasi',
    nilai: 'Isnin – Jumaat, 9:00 pagi – 6:00 petang',
    href: null,
    nota: 'placeholder',
  },
];

export default function HubungiKamiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <span className="text-sm font-semibold uppercase tracking-wide text-primary">Hubungi Kami</span>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-on-primary-fixed">
        Kami sedia membantu
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-surface/70">
        Ada pertanyaan mengenai tempahan, pembayaran, atau penyertaan Korban
        Prihatin? Hubungi kami melalui saluran di bawah.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {SALURAN.map((saluran) => (
          <div key={saluran.tajuk} className="rounded-xl border border-on-primary-fixed/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">
              {saluran.tajuk}
            </h2>
            {saluran.href ? (
              <a href={saluran.href} className="mt-2 block font-medium text-on-primary-fixed hover:text-primary">
                {saluran.nilai}
              </a>
            ) : (
              <p className="mt-2 font-medium text-on-primary-fixed">{saluran.nilai}</p>
            )}
            <p className="mt-1 text-xs text-on-surface/50">({saluran.nota})</p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl bg-primary-fixed p-8">
        <h2 className="text-xl font-semibold text-on-primary-fixed">Sebelum menghubungi kami</h2>
        <p className="mt-2 text-sm leading-relaxed text-on-surface/70">
          Banyak soalan biasa mengenai pakej, pembayaran, dan e-sijil telah
          dijawab di halaman{' '}
          <Link href="/soalan-lazim" className="font-medium text-primary underline underline-offset-2">
            Soalan Lazim
          </Link>
          . Semak dahulu — mungkin jawapan anda sudah tersedia di sana.
        </p>
      </div>
    </div>
  );
}
