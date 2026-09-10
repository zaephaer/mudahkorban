// NOTE (WBS 2.7): Copy on this page is placeholder text written to hold the
// layout together. Swap it for approved BM copy once PIJ Marketing hands
// over the real content — see docs/API_CONTRACT.md and the Detailed Task
// List row for WBS 2.7.
import Image from 'next/image';
import Link from 'next/link';
import farmHero from '../images/farm-hero.jpg';
import cattleBarakah from '../images/cattle-barakah.png';
import cattlePrihatin from '../images/cattle-prihatin.png';

const PAKEJ = [
  {
    nama: 'Korban Barakah',
    untuk: 'Terbuka kepada orang ramai',
    penerangan:
      'Pilih gred bahagian korban anda, tentukan pilihan agihan daging, dan buat pembayaran secara sekaligus atau ansuran.',
    ciri: [
      'Pilihan Gred Super / A / A+ / B',
      'Agihan fleksibel: 50/50, penuh, atau amanah',
      'E-sijil rasmi selepas selesai',
    ],
    gambar: cattleBarakah,
  },
  {
    nama: 'Korban Prihatin',
    untuk: 'Khusus kakitangan PIJ Manufacturing',
    penerangan:
      'Penyertaan korban khas untuk kakitangan PIJM dengan potongan gaji RM60 sebulan selama 10 bulan.',
    ciri: [
      'RM60 x 10 bulan (potongan gaji)',
      'Tiada bahagian/gred untuk dipilih',
      'Proses pendaftaran ringkas',
    ],
    gambar: cattlePrihatin,
  },
];

const LANGKAH = [
  { tajuk: 'Pilih Pakej', teks: 'Pilih Korban Barakah atau Korban Prihatin mengikut kelayakan anda.' },
  { tajuk: 'Lengkapkan Butiran', teks: 'Isikan maklumat peserta dan pilihan agihan daging korban.' },
  { tajuk: 'Buat Pembayaran', teks: 'Bayar sekaligus atau secara ansuran mengikut pakej yang dipilih.' },
  { tajuk: 'Terima Pengesahan', teks: 'Dapatkan resit, invois, dan kemas kini status melalui portal anda.' },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-b from-primary-fixed to-background">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div className="flex flex-col items-start gap-6">
            <span className="rounded-full bg-primary-fixed px-4 py-1 text-sm font-medium text-on-primary-fixed-variant">
              Program Korban &amp; Qurban PIJ Manufacturing
            </span>
            <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-on-primary-fixed sm:text-5xl">
              Tempah ibadah korban anda dengan mudah, telus, dan dipercayai.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-on-surface/70">
              Mudah Korban membantu anda menunaikan ibadah korban tanpa kerumitan
              &mdash; daripada pemilihan pakej sehingga e-sijil, semuanya dalam
              satu platform.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="#pakej"
                className="rounded-full bg-primary px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-on-primary-fixed-variant"
              >
                Lihat Pakej Korban
              </Link>
              <Link
                href="/cara-korban"
                className="rounded-full border border-primary/30 px-6 py-3 text-center text-sm font-semibold text-on-primary-fixed-variant transition-colors hover:bg-primary-fixed"
              >
                Bagaimana Ia Berfungsi
              </Link>
            </div>
          </div>
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl shadow-sm">
            <Image
              src={farmHero}
              alt="Ternakan korban di ladang PIJ Manufacturing"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section id="pakej" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-on-primary-fixed">Pakej Korban</h2>
          <p className="mt-3 text-on-surface/70">
            Dua pilihan penyertaan mengikut kelayakan dan keperluan anda.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {PAKEJ.map((pakej) => (
            <div
              key={pakej.nama}
              className="flex flex-col overflow-hidden rounded-2xl border border-on-primary-fixed/10 bg-white shadow-sm"
            >
              <Image
                src={pakej.gambar}
                alt={pakej.nama}
                sizes="(min-width: 640px) 50vw, 100vw"
                className="h-auto w-full"
              />
              <div className="flex flex-1 flex-col p-8">
                <h3 className="text-xl font-semibold text-on-primary-fixed">{pakej.nama}</h3>
                <p className="mt-1 text-sm font-medium text-secondary">{pakej.untuk}</p>
                <p className="mt-4 text-sm leading-relaxed text-on-surface/70">{pakej.penerangan}</p>
                <ul className="mt-6 space-y-2 text-sm text-on-surface/80">
                  {pakej.ciri.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span aria-hidden className="mt-1 text-primary">
                        &#10003;
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/cara-korban"
                  className="mt-8 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-on-primary-fixed-variant"
                >
                  Ketahui lebih lanjut
                  <span aria-hidden>&rarr;</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-on-primary-fixed/[.03]">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-on-primary-fixed">Proses Ringkas, 4 Langkah</h2>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {LANGKAH.map((langkah, i) => (
              <div key={langkah.tajuk}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold text-on-primary-fixed">{langkah.tajuk}</h3>
                <p className="mt-2 text-sm leading-relaxed text-on-surface/70">{langkah.teks}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 rounded-2xl bg-primary px-8 py-14 text-center text-white">
          <h2 className="text-2xl font-bold sm:text-3xl">Sedia untuk menunaikan ibadah korban anda?</h2>
          <p className="max-w-xl text-primary-fixed/90">
            Semak Soalan Lazim atau hubungi kami jika anda memerlukan bantuan
            sebelum membuat tempahan.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/soalan-lazim"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-on-primary-fixed-variant hover:bg-primary-fixed"
            >
              Soalan Lazim
            </Link>
            <Link
              href="/hubungi-kami"
              className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
