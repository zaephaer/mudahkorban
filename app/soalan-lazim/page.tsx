// NOTE (WBS 2.7): Placeholder Q&A — pending final FAQ content from PIJ
// Marketing / operations team. Answers here are drafted from the WBS 1.2
// schema assumptions and docs/API_CONTRACT.md so the page is structurally
// complete; verify accuracy before launch.
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Soalan Lazim',
  description: 'Soalan lazim mengenai Korban Barakah, Korban Prihatin, pembayaran, dan e-sijil.',
};

const KATEGORI = [
  {
    nama: 'Umum',
    soalan: [
      {
        q: 'Apakah itu Mudah Korban?',
        a: 'Mudah Korban ialah platform tempahan Korban & Qurban rasmi PIJ Manufacturing yang membolehkan anda menempah, membuat pembayaran, dan menyemak status ibadah korban secara dalam talian.',
      },
      {
        q: 'Siapa yang layak menempah?',
        a: 'Korban Barakah terbuka kepada orang ramai. Korban Prihatin pula khusus untuk kakitangan PIJ Manufacturing sahaja.',
      },
    ],
  },
  {
    nama: 'Korban Barakah',
    soalan: [
      {
        q: 'Apakah perbezaan antara gred Super, A, A+, dan B?',
        a: 'Setiap gred mewakili julat berat ternakan dan harga yang berbeza. Butiran penuh dipaparkan semasa langkah pemilihan pakej pada borang tempahan.',
      },
      {
        q: 'Bolehkah satu tempahan mempunyai lebih daripada satu peserta?',
        a: 'Ya, satu tempahan boleh merangkumi beberapa peserta korban mengikut bilangan bahagian yang dipilih.',
      },
      {
        q: 'Apakah pilihan agihan daging yang disediakan?',
        a: 'Anda boleh memilih agihan separuh (50/50), dibawa balik sepenuhnya, atau diamanahkan sepenuhnya kepada pihak pengurusan.',
      },
    ],
  },
  {
    nama: 'Korban Prihatin',
    soalan: [
      {
        q: 'Berapakah caj bulanan Korban Prihatin?',
        a: 'RM60 sebulan, dipotong terus daripada gaji selama 10 bulan berturut-turut.',
      },
      {
        q: 'Perlukah saya memilih gred atau bahagian?',
        a: 'Tidak. Korban Prihatin adalah penyertaan tetap tanpa pilihan gred atau bahagian.',
      },
    ],
  },
  {
    nama: 'Pembayaran & E-Sijil',
    soalan: [
      {
        q: 'Apakah kaedah pembayaran yang disokong?',
        a: 'Kaedah pembayaran (FPX, kad, atau e-dompet) sedang dalam proses pemilihan — maklumat lanjut akan dikemas kini di sini sebaik sahaja disahkan (rujuk WBS 6.1).',
      },
      {
        q: 'Bilakah saya akan menerima e-sijil?',
        a: 'E-sijil akan dijana secara automatik dan boleh dimuat turun melalui portal pelanggan sebaik sahaja ibadah korban anda selesai.',
      },
    ],
  },
];

export default function SoalanLazimPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <span className="text-sm font-semibold uppercase tracking-wide text-primary">Soalan Lazim</span>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-on-primary-fixed">
        Ada soalan? Kami ada jawapannya.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-on-surface/70">
        Tidak jumpa jawapan yang anda cari?{' '}
        <Link href="/hubungi-kami" className="font-medium text-primary underline underline-offset-2">
          Hubungi kami
        </Link>{' '}
        dan kami akan bantu secepat mungkin.
      </p>

      <div className="mt-12 space-y-10">
        {KATEGORI.map((kategori) => (
          <section key={kategori.nama}>
            <h2 className="text-lg font-semibold text-on-primary-fixed">{kategori.nama}</h2>
            <div className="mt-4 divide-y divide-on-primary-fixed/10 rounded-xl border border-on-primary-fixed/10 bg-white">
              {kategori.soalan.map((item) => (
                <details key={item.q} className="group px-5 py-4 open:bg-primary-fixed/50">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-on-primary-fixed marker:content-none">
                    {item.q}
                    <span
                      aria-hidden
                      className="shrink-0 text-primary transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-on-surface/70">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
