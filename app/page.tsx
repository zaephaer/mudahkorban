// NOTE (WBS 2.7): Copy on this page is placeholder text written to hold the
// layout together. Swap it for approved BM copy once PIJ Marketing hands
// over the real content — see docs/API_CONTRACT.md and the Detailed Task
// List row for WBS 2.7.
import Image from 'next/image';
import Link from 'next/link';

// Hero & pakej card photos are the same placeholder stock photos the AI
// Studio prototype uses — swap for real PIJM photography before launch.
const HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAhhsHHyehmp5c-hxDtbEmJODXQW7F2Ks9ir8piJVkJH2kV2njmh89ray_9sfAfz-b81ia3WkZmZ7NM7Zfif995NtMH41p7Uw_WPsojixhNYKfoHZgQ2kwL9uT7HKYXAosVwGZdBiO0a_0qmQISXKu5fJwumfzN1DLKyAEmDihKuFWucP5dpD10h7l8jcgLrENX51cJv-AAUu3Cc_3GbXNSfKc5IYmHHua93nY7obwIsvQOTgpR2RLw';

const PAKEJ_GRED = [
  {
    slug: 'super-a',
    label: 'Gred Super A (Sado)',
    nama: 'Limousin / Charolais Cross',
    berat: '480 - 520 kg',
    penerangan:
      'Kategori premium bersaiz besar dengan nisbah daging padat optimum. Pilihan istimewa untuk kariah masjid dan syarikat.',
    ciri: ['Purata Daging Bersih: ±185 kg Net', '1/7 Bahagian: ±26.4 kg Daging & Tulang', 'Skim Ansuran: Dari RM180 / bln (10x)'],
    harga: 'RM 1,800',
    popular: false,
    gambar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAbmi-LhnnbYfFTlBXc5TdrNWZStzlRfbTqA6zrRLTvNZS3aXB65H1x5n7FtwE2dNzJWksNlPTozvdEG_zeWJdjwlz5k7eqoMSku_RgbN224OC6B4zBy1vU_SE14ASnaxpk_LMk20HGu5FWeu_fnMZdn__N2tSWDOo-048_6O_sdlpBnQrjt-BCpQQTdeAiybKvL1dEkJm5ip0RyP9exrE_M2smge2sDCnDVz2ZN77iq8GAU_IiABBK',
  },
  {
    slug: 'a',
    label: 'Gred A (Sederhana Besar)',
    nama: 'Brahman Cross / Sahiwal',
    berat: '380 - 410 kg',
    penerangan:
      'Standard paling seimbang dan digemari peserta korban keluarga. Daging pejal bermutu tinggi dengan lemak terkawal.',
    ciri: ['Purata Daging Bersih: ±135 kg Net', '1/7 Bahagian: ±19.2 kg Daging & Tulang', 'Skim Ansuran: Dari RM140 / bln (10x)'],
    harga: 'RM 1,400',
    popular: true,
    gambar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBpCdK4F0Sf_McYZyJFe0mI3dQQ4lNxKvi2MHK7UIElSBDZOKP67FT8Ef05Gvcy2KPFxYDI7olroNKkdHe3stWULtaS-tvzQojhbLN8CqxtFJO3cissntYx8BuxzJbmb2g_ysN8RuE4afFgul6qrU32Oj7FT3xV6rRGReyMl79u4rQ9YYTWT5jz1vL1dhhSotmqopOdELlt_3x_Y1D4klEDTjD8Z-S79ZkL2gT3GdnJSIR310NcZsEb',
  },
  {
    slug: 'b',
    label: 'Gred B (Tempatan KK)',
    nama: 'Lembu Tempatan Kedah-Kelantan',
    berat: '290 - 320 kg',
    penerangan:
      'Kompak, padat dan lasak. Pakej ekonomi khas yang sesuai untuk penyertaan sedekah penuh kepada asnaf dan anak yatim.',
    ciri: ['Purata Daging Bersih: ±95 kg Net', '1/7 Bahagian: ±13.5 kg Daging & Tulang', 'Skim Ansuran: Dari RM85 / bln (10x)'],
    harga: 'RM 850',
    popular: false,
    gambar:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDWBWnp70B4AS-y849hA5zVC0g0M09ngJndaQJBvHRDoLDU5eLDjYOQfDtCeG_1rDYRdWni6qku9RtVE8aQb0IcSLR6GPVVBmie2JOjargGldgThgVGBTWNgzBxVAvAy7Cw2tklcsjV2GPb26DPJJ9SBsd0y6oUw2je--BY0Gk7NRWIs-0lTN7BvBmguP-lSTDUWRARrnxQr9SLekFjY4NBJ9oIM1BBv0WqPjtIFOxDgbMqfntpJjcR',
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
      {/* Section 1: Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="relative flex min-h-[540px] items-center overflow-hidden rounded-3xl border border-on-primary-fixed/10 bg-primary shadow-xl">
          <div className="absolute inset-0 z-0">
            <Image
              src={HERO_IMAGE}
              alt="Ladang Ternakan PIJM Senai"
              fill
              sizes="100vw"
              className="object-cover object-center opacity-30 mix-blend-luminosity"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#002113] via-[#005438]/90 to-transparent" />
          </div>

          <div className="relative z-10 max-w-4xl space-y-6 p-6 text-on-primary md:p-12 lg:p-16">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary-container/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-on-secondary-container shadow-xs backdrop-blur-md">
              <span className="material-symbols-outlined text-sm">verified_user</span>
              Sistem Pengurusan Ibadah Korban Johor 1448H &middot; Sasaran 17 Mei 2027
            </div>

            <h1 className="text-balance font-display text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
              Ibadah Korban Mudah, Telus &amp; Patuh Syariah Bersama PIJM
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-primary-fixed/90 md:text-base">
              Pilih lembu bertag individu mengikut baka dan timbangan sebenar, laksanakan akad
              wakalah digital, dan pantau status sembelihan rantaian sejuk DVS terus dari ladang
              ternakan berpusat Kulai-Senai.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/pakej-korban"
                className="flex items-center gap-2 rounded-xl bg-secondary-container px-6 py-3.5 text-sm font-extrabold text-on-secondary-container shadow-lg transition-colors hover:bg-secondary-fixed"
              >
                <span className="material-symbols-outlined text-lg">sell</span>
                Lihat Katalog Lembu Bertag
              </Link>
              <a
                href="#pakej"
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-surface-container-lowest/15 px-5 py-3.5 text-sm font-bold text-on-primary backdrop-blur-md transition-colors hover:bg-surface-container-lowest/25"
              >
                Pakej Korban 1448H
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </a>
            </div>

            <div className="grid max-w-2xl grid-cols-2 gap-3 border-t border-white/15 pt-6 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-black/20 p-3 backdrop-blur-md">
                <div className="text-xl font-black text-secondary-fixed md:text-2xl">1,420 / 1,800</div>
                <div className="text-[11px] text-primary-fixed/80">Bahagian Telah Diakad</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/20 p-3 backdrop-blur-md">
                <div className="text-xl font-black text-primary-fixed md:text-2xl">98.4%</div>
                <div className="text-[11px] text-primary-fixed/80">Ketelusan Agihan Asnaf</div>
              </div>
              <div className="col-span-2 rounded-xl border border-white/10 bg-black/20 p-3 backdrop-blur-md sm:col-span-1">
                <div className="text-xl font-black text-secondary-container md:text-2xl">78.8%</div>
                <div className="text-[11px] text-primary-fixed/80">Kuota Lembu Ladang</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Pakej bahagian lembu */}
      <section id="pakej" className="mx-auto max-w-6xl scroll-mt-36 space-y-6 px-4 py-20 sm:px-6 md:scroll-mt-44 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-secondary">
              Pilihan Pakej Korban 1448H
            </div>
            <h2 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
              Pakej Bahagian Lembu Patuh Syariah
            </h2>
          </div>
          <Link
            href="/pakej-korban"
            className="group flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-container"
          >
            <span>Buka Katalog Lembu Lengkap</span>
            <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PAKEJ_GRED.map((gred) => (
            <div
              key={gred.slug}
              className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md ${
                gred.popular ? 'border-2 border-secondary ring-2 ring-secondary/20 shadow-md' : 'border border-outline-variant/30'
              }`}
            >
              {gred.popular && (
                <div className="absolute right-0 top-0 z-20 rounded-bl-xl bg-secondary px-3 py-1 text-[11px] font-extrabold uppercase text-on-secondary shadow-xs">
                  Paling Popular 1448H
                </div>
              )}

              <div>
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={gred.gambar}
                    alt={gred.label}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-on-primary shadow-xs">
                    {gred.label}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-md bg-black/60 px-2 py-0.5 font-mono text-[11px] text-white backdrop-blur-md">
                    {gred.berat}
                  </span>
                </div>

                <div className="space-y-3 p-5">
                  <h3 className="font-display text-lg font-bold text-on-surface">{gred.nama}</h3>
                  <p className="text-xs text-on-surface-variant">{gred.penerangan}</p>

                  <div className="space-y-1.5 pt-2 text-xs font-medium text-on-surface">
                    {gred.ciri.map((item) => (
                      <div key={item} className="flex items-center gap-2">
                        <span
                          className={`material-symbols-outlined text-base ${gred.popular ? 'text-secondary' : 'text-primary'}`}
                        >
                          check_circle
                        </span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div
                  className={`mb-4 flex items-baseline justify-between rounded-xl p-3 ${
                    gred.popular ? 'border border-secondary/20 bg-secondary-fixed/40' : 'bg-surface-container-low'
                  }`}
                >
                  <span className="text-xs font-semibold text-on-surface-variant">Harga 1 Bahagian:</span>
                  <span className={`font-display text-xl font-extrabold ${gred.popular ? 'text-secondary' : 'text-primary'}`}>
                    {gred.harga}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/pakej-korban?gred=${gred.slug}`}
                    className="w-full rounded-lg border border-outline-variant/30 bg-surface-container px-2 py-2.5 text-center text-xs font-bold text-primary hover:bg-surface-container-high"
                  >
                    Pilih Lembu Tag
                  </Link>
                  <Link
                    href={`/pakej-korban?gred=${gred.slug}`}
                    className={`w-full rounded-lg px-2 py-2.5 text-center text-xs font-bold shadow-xs ${
                      gred.popular
                        ? 'bg-secondary text-on-secondary hover:bg-secondary/90'
                        : 'bg-primary text-on-primary hover:bg-primary-container'
                    }`}
                  >
                    Pilih Bahagian
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-6 md:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-secondary-fixed">
              <span className="material-symbols-outlined text-2xl">apartment</span>
            </div>
            <div>
              <h4 className="text-sm font-bold text-on-surface">Pakej Korban Korporat &amp; 1 Ekor Lembu Penuh</h4>
              <p className="mt-0.5 text-xs text-on-surface-variant">
                Ingin menempah 7 bahagian (1 ekor lembu penuh) bagi kariah surau atau CSR syarikat?
                Dapatkan sebut harga rasmi dan penghantaran trak berpeti sejuk terus ke lokasi anda.
              </p>
            </div>
          </div>
          <a
            href="https://wa.me/60197781448?text=Saya%20berminat%20dengan%20Pakej%201%20Ekor%20Penuh%20Korporat"
            target="_blank"
            rel="noreferrer"
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
          >
            <span className="material-symbols-outlined text-base">chat</span>
            Hubungi Bahagian Korporat PIJM
          </a>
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
