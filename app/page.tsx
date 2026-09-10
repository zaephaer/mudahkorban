// NOTE (WBS 2.7): Copy on this page is placeholder text written to hold the
// layout together. Swap it for approved BM copy once PIJ Marketing hands
// over the real content — see docs/API_CONTRACT.md and the Detailed Task
// List row for WBS 2.7.
import Image from 'next/image';
import Link from 'next/link';
import { calculateAvailableMonths } from '@/lib/installment-calculator';
import { WORKFLOW_STEPS } from '@/lib/home-content';
import { HomeFaq } from '@/components/home-faq';
import { HomeConsultationForm } from '@/components/home-consultation-form';

// Hero, pakej and gallery photos are the same placeholder stock photos the
// AI Studio prototype uses — swap for real PIJM photography before launch.
const FARM_IMAGE =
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

const GALERI = [
  {
    src: FARM_IMAGE,
    tag: 'Senai-Kulai',
    tagIcon: 'pin_drop',
    tagClass: 'bg-black/70',
    title: 'Kompleks Ladang PIJM',
    desc: 'Kandang moden 50 ekar dilengkapi sistem palung makanan automatik & peredaran udara bersih.',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlJG9hqXgyp051qqR1txM0FQVAxvMOCXn5TuqDMKPwmqoWVi9dww0niUOlg1czsQXPGt7kV7V9e5TwWEF3QuYhF7qQO1GfntPX6nWlq3gaH6AGdXdYlyjhtYhFXY69WyugAol9oBTKGBihaXF-y8xSTnGQp7MX7Mv6vplxYui27TlYTAreL6HWf8z3Hq9I26sGaZS-M4xVQu_1r9uqekzKxgM2UyD3Hzb5s4HuKcL5H0TAhlabFfyk',
    tag: 'Gred Super A',
    tagIcon: 'star',
    tagClass: 'bg-primary/90',
    title: 'Ternakan Sado & Sihat',
    desc: 'Baka Limousin & Charolais dengan berat 480kg-520kg dijaga mengikut piawaian Syariah.',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCAMAuxIiOAJBIR_ZTJbGqz8KIjGSZvJaccb0cEejPBfTdDLVwTz6v9SQ-JihWLNpwPrCtlL83FIZ8xqW3GXmZmmXEcMgvhXdoLA2bZunbswPmfbiUi4tkGajhTkq6X3S-mbQ2xKCtXKCqMEpfrPZZFOxsqdCBUEUjbiAIqmo8SIvAPWPAZf7gZMyG6xJB4wXOXiNSNjkQ5OKYLGmIgB6Yy7_JeIOmVY-DOC5tqJ3jGpQjDOm2bFD09',
    tag: 'Veterinar DVS',
    tagIcon: 'verified',
    tagClass: 'bg-secondary-container text-on-secondary-container',
    title: 'Tagging RFID Telinga',
    desc: 'Saringan kesihatan teliti dan suntikan vaksinasi FMD berdaftar di bawah DVS Negeri Johor.',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDEIhiPjXtbT51WOXNXbk1L5WOzEbGOP-PARSuiwhnWmg-tQeSWoaPtm1xvOmn_MaT9O1ha4F35edmxb0VJ_lEwg6INhndn3Du6SSsOW5WC2Si5TSb-LLfwYWab4vwGN_r_MosENpd1T1ioPuTBJ7YBUA8KBwpcZspTxYA6x76Wlc25lZUWphJgEgyUqWe56f_MQxN-gP7jnBeFV0VWxgZimJzs7GPYMcaqJm8OTnaTYSmeHKM3iNSU',
    tag: 'Agihan MAIJ',
    tagIcon: 'volunteer_activism',
    tagClass: 'bg-primary',
    title: 'Agihan Asnaf Telus',
    desc: 'Daging korban diagihkan terus kepada keluarga asnaf dan fakir miskin berdaftar MAIJ.',
  },
];

const NILAI_TAMBAH = [
  {
    icon: 'health_and_safety',
    title: 'Piawaian Veterinar DVS',
    desc: 'Semua ternakan menjalani saringan kesihatan teliti, suntikan vaksinasi FMD, dan dipantau oleh pegawai perubatan veterinar bertauliah.',
  },
  {
    icon: 'pin',
    title: 'Tag RFID Lembu Unik',
    desc: 'Peserta mengetahui nombor tag sebenar telinga lembu yang bakal disembelih. Tiada percampuran kuota atau ketidakpastian bahagian.',
  },
  {
    icon: 'verified',
    title: 'e-Sijil & Video Bukti',
    desc: 'Sijil rasmi disahkan lengkap dengan rekod digital, gambar sembelihan serta kod verifikasi unik boleh dicetak terus dari portal.',
  },
  {
    icon: 'diversity_1',
    title: 'Agihan Asnaf Bersasar',
    desc: 'Kerjasama dengan Majlis Agama Islam Negeri Johor (MAIJ) memastikan agihan daging korban sampai kepada fakir miskin yang berhak.',
  },
];

export default function HomePage() {
  const maxAvailableMonths = calculateAvailableMonths(new Date(), 'mei');

  return (
    <div className="space-y-16 pb-16">
      {/* Section 1: Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="relative flex min-h-[540px] items-center overflow-hidden rounded-3xl border border-on-primary-fixed/10 bg-primary shadow-xl">
          <div className="absolute inset-0 z-0">
            <Image
              src={FARM_IMAGE}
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

      {/* Credibility badges strip */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5 shadow-xs md:p-6">
          <div className="grid grid-cols-2 gap-4 divide-y divide-outline-variant/20 md:grid-cols-4 md:divide-x md:divide-y-0">
            {[
              { icon: 'shield', title: 'Pematuhan Syariah', desc: 'Lafaz Wakalah JAKIM & MAIJ' },
              { icon: 'tag', title: 'Tag RFID Individu', desc: 'Pemeriksaan Kesihatan DVS' },
              { icon: 'ac_unit', title: 'Rantaian Sejuk DVS', desc: 'Pek Higienik -18°C Suhu Terkawal' },
              {
                icon: 'event_repeat',
                title: 'Pelan Ansuran Fleksibel',
                desc: `Kiraan Berundur ke 17 Mei 2027 (Hingga ${maxAvailableMonths} Bulan)`,
              },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3 pt-2 md:px-3 md:pt-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-on-surface">{item.title}</h4>
                  <p className="text-[11px] text-on-surface-variant">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Pakej bahagian lembu */}
      <section
        id="pakej"
        className="mx-auto max-w-6xl scroll-mt-36 space-y-6 px-4 sm:px-6 md:scroll-mt-44 lg:px-8"
      >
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

      {/* Section 3: 8 Langkah Mudah Pengurusan Korban */}
      <section
        id="section-langkah"
        className="mx-auto max-w-6xl scroll-mt-36 space-y-6 px-4 sm:px-6 md:scroll-mt-44 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-1 text-xs font-bold uppercase tracking-wider text-secondary">Aliran Kerja Digital</div>
          <h2 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
            8 Langkah Mudah Pengurusan Korban
          </h2>
          <p className="mt-2 text-xs text-on-surface-variant md:text-sm">
            Dari pemilihan ternakan hingga penerimaan e-Sijil rasmi, setiap proses diuruskan secara
            sistematik berpandu piawaian Syariah.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.step}
              className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 shadow-xs transition-colors hover:border-primary/40 hover:shadow-sm"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-container font-mono text-xs font-bold text-primary">
                    {step.step}
                  </span>
                  <span className="material-symbols-outlined text-2xl text-primary">{step.icon}</span>
                </div>
                <h4 className="font-display text-sm font-bold text-on-surface">{step.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant">{step.desc}</p>
              </div>
              <div className="pt-2 text-[11px] font-bold text-secondary">{step.tag}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Bento nilai tambah PIJM */}
      <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-1 text-xs font-bold uppercase tracking-wider text-secondary">Kelebihan Eksklusif PIJM</div>
          <h2 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
            Ketelusan Ibadah Tanpa Keraguan
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {NILAI_TAMBAH.map((item) => (
            <div key={item.title} className="space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
                <span className="material-symbols-outlined text-2xl">{item.icon}</span>
              </div>
              <h3 className="font-display text-base font-bold text-on-surface">{item.title}</h3>
              <p className="text-xs leading-relaxed text-on-surface-variant">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section: Galeri & Soalan Lazim */}
      <section
        id="section-faq"
        className="mx-auto max-w-6xl scroll-mt-36 space-y-8 px-4 sm:px-6 md:scroll-mt-44 lg:px-8"
      >
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-secondary/20 bg-secondary-container/20 px-3.5 py-1.5 text-xs font-bold text-secondary">
            <span className="material-symbols-outlined text-sm">photo_library</span>
            Galeri &amp; Kemusykilan
          </div>
          <h2 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
            Galeri Operasi &amp; FAQ Korban 1448H
          </h2>
          <p className="text-xs text-on-surface-variant md:text-sm">
            Saksikan fasiliti penternakan moden kami di Kulai-Senai, piawaian kesihatan DVS, serta
            jawapan kepada soalan lazim ibadah korban.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GALERI.map((item) => (
            <div
              key={item.title}
              className="group overflow-hidden rounded-2xl border border-outline-variant/30 bg-surface-container-low shadow-xs transition-all hover:border-primary/40"
            >
              <div className="relative h-44 overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  className={`absolute left-2.5 top-2.5 flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md ${item.tagClass}`}
                >
                  <span className="material-symbols-outlined text-xs">{item.tagIcon}</span>
                  {item.tag}
                </span>
              </div>
              <div className="space-y-1 p-3.5">
                <h4 className="text-xs font-bold text-on-surface">{item.title}</h4>
                <p className="text-[11px] leading-relaxed text-on-surface-variant">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <HomeFaq />
      </section>

      {/* Section: Hubungi & borang daftar minat */}
      <section
        id="section-hubungi"
        className="mx-auto max-w-6xl scroll-mt-36 space-y-8 px-4 sm:px-6 md:scroll-mt-44 lg:px-8"
      >
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
            <span className="material-symbols-outlined text-sm">support_agent</span>
            Hubungi &amp; Konsultasi Rasmi
          </div>
          <h2 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
            Hubungi Pengurusan Mudah Korban
          </h2>
          <p className="text-xs text-on-surface-variant md:text-sm">
            Perlukan bantuan pemilihan bahagian lembu, kuota korporat, atau pelan ansuran fleksibel?
            Hubungi pegawai kami atau hantarkan borang di bawah.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5">
            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
                <span className="material-symbols-outlined text-2xl">chat</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">Talian WhatsApp Korban</h4>
                <p className="mt-0.5 font-mono text-xs font-bold text-primary">+60 19-778 1448</p>
                <div className="mt-1 text-[11px] text-on-surface-variant">
                  Aktif setiap hari (Balasan segera oleh pegawai bertugas)
                </div>
              </div>
            </div>
            <a
              href="https://wa.me/60197781448?text=Salam%20PIJM,%20saya%20ingin%20bertanya%20mengenai%20Pakej%20Korban%201448H"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 pt-2 text-xs font-bold text-primary transition-colors hover:text-primary-container"
            >
              <span>Sembang WhatsApp Sekarang</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </a>
          </div>

          <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5">
            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
                <span className="material-symbols-outlined text-2xl">location_on</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">Pusat Ternakan &amp; Pejabat</h4>
                <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
                  Kompleks Ternakan Ruminan PIJM, Mukim Senai-Kulai, 81400 Johor
                </p>
                <div className="mt-1 text-[11px] text-on-surface-variant">Waktu: Isnin – Ahad (8.30 pagi – 5.30 petang)</div>
              </div>
            </div>
            <div className="flex items-center gap-1 pt-2 text-[11px] font-bold text-secondary">
              <span className="material-symbols-outlined text-xs">verified</span>
              Lawatan Kandang &amp; Lembu Dialu-alukan
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5">
            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
                <span className="material-symbols-outlined text-2xl">mail</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">Emel &amp; Pertanyaan Korporat</h4>
                <a href="mailto:korban@pijmfg.com" className="mt-0.5 block font-mono text-xs text-primary hover:underline">
                  korban@pijmfg.com
                </a>
                <div className="mt-1 text-[11px] text-on-surface-variant">Talian Meja Bantuan: +60 7-598 1448</div>
              </div>
            </div>
            <div className="pt-2 text-[11px] font-medium text-primary">Invois rasmi &amp; e-Sijil disediakan</div>
          </div>
        </div>

        <HomeConsultationForm />
      </section>
    </div>
  );
}
