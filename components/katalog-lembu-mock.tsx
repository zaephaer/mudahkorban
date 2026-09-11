'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

type ShareStatus = 'available' | 'taken' | 'prihatin';

interface Share {
  shareNumber: number;
  status: ShareStatus;
  holderName?: string;
}

interface Cattle {
  id: string;
  tag: string;
  name: string;
  breed: string;
  grade: string;
  subGrade: string;
  farmLocation: string;
  pricePerShare: number;
  estimatedWeight: string;
  age: string;
  netMeat: string;
  image: string;
  dvsCertNumber: string;
  healthStatus: string;
  note?: string;
  shares: Share[];
}

interface CartItem {
  cattleId: string;
  cattleTag: string;
  shareNumber: number;
  breed: string;
  grade: string;
  price: number;
}

// Mock catalog data — ported from the AI Studio prototype (data.ts). Real tagged-cattle
// inventory requires the Admin Portal (WBS 12, not built) to pre-register each animal.
const CATTLE_LIST: Cattle[] = [
  {
    id: 'MY-A014',
    tag: 'Tag #MY-A014',
    name: 'Lembu Brahman Cross #MY-A014',
    breed: 'Brahman Cross',
    grade: 'Gred A',
    subGrade: 'Sederhana Besar',
    farmLocation: 'PIJM Senai Farm Yard 3',
    pricePerShare: 1400,
    estimatedWeight: '380 - 410 kg',
    age: '2 Tahun 4 Bln',
    netMeat: '±135 kg Net',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCAMAuxIiOAJBIR_ZTJbGqz8KIjGSZvJaccb0cEejPBfTdDLVwTz6v9SQ-JihWLNpwPrCtlL83FIZ8xqW3GXmZmmXEcMgvhXdoLA2bZunbswPmfbiUi4tkGajhTkq6X3S-mbQ2xKCtXKCqMEpfrPZZFOxsqdCBUEUjbiAIqmo8SIvAPWPAZf7gZMyG6xJB4wXOXiNSNjkQ5OKYLGmIgB6Yy7_JeIOmVY-DOC5tqJ3jGpQjDOm2bFD09',
    dvsCertNumber: 'DVS-JHR-8821',
    healthStatus: 'Vet DVS Disahkan & Vaksinasi FMD',
    shares: [
      { shareNumber: 1, status: 'taken', holderName: 'Hj. Ariffin (Muar)' },
      { shareNumber: 2, status: 'taken', holderName: 'Pn. Salwani (JB)' },
      { shareNumber: 3, status: 'taken', holderName: 'En. Zakir (Kulai)' },
      { shareNumber: 4, status: 'taken', holderName: 'Faridah Bt. Osman' },
      { shareNumber: 5, status: 'available' },
      { shareNumber: 6, status: 'available' },
      { shareNumber: 7, status: 'available' },
    ],
  },
  {
    id: 'MY-SA003',
    tag: 'Tag #MY-SA003',
    name: 'Lembu Limousin Cross #MY-SA003',
    breed: 'Limousin Cross',
    grade: 'Gred Super A',
    subGrade: 'Premium Sado',
    farmLocation: 'PIJM Senai Stud 1',
    pricePerShare: 1800,
    estimatedWeight: '480 - 520 kg',
    age: '2 Tahun 8 Bln',
    netMeat: '±185 kg Net',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAlJG9hqXgyp051qqR1txM0FQVAxvMOCXn5TuqDMKPwmqoWVi9dww0niUOlg1czsQXPGt7kV7V9e5TwWEF3QuYhF7qQO1GfntPX6nWlq3gaH6AGdXdYlyjhtYhFXY69WyugAol9oBTKGBihaXF-y8xSTnGQp7MX7Mv6vplxYui27TlYTAreL6HWf8z3Hq9I26sGaZS-M4xVQu_1r9uqekzKxgM2UyD3Hzb5s4HuKcL5H0TAhlabFfyk',
    dvsCertNumber: 'DVS-JHR-8910',
    healthStatus: 'Kesihatan Optimum & Sijil Kesihatan DVS',
    shares: [
      { shareNumber: 1, status: 'taken', holderName: "Dato' Razif (KL)" },
      { shareNumber: 2, status: 'available' },
      { shareNumber: 3, status: 'available' },
      { shareNumber: 4, status: 'available' },
      { shareNumber: 5, status: 'available' },
      { shareNumber: 6, status: 'available' },
      { shareNumber: 7, status: 'available' },
    ],
  },
  {
    id: 'MY-B007',
    tag: 'Tag #MY-B007',
    name: 'Lembu Tempatan KK Cross #MY-B007',
    breed: 'Tempatan KK Cross',
    grade: 'Gred B',
    subGrade: 'Tempatan Padat',
    farmLocation: 'PIJM Mukim Kulai',
    pricePerShare: 850,
    estimatedWeight: '290 - 320 kg',
    age: '2 Tahun 1 Bln',
    netMeat: '±95 kg Net',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDEIhiPjXtbT51WOXNXbk1L5WOzEbGOP-PARSuiwhnWmg-tQeSWoaPtm1xvOmn_MaT9O1ha4F35edmxb0VJ_lEwg6INhndn3Du6SSsOW5WC2Si5TSb-LLfwYWab4vwGN_r_MosENpd1T1ioPuTBJ7YBUA8KBwpcZspTxYA6x76Wlc25lZUWphJgEgyUqWe56f_MQxN-gP7jnBeFV0VWxgZimJzs7GPYMcaqJm8OTnaTYSmeHKM3iNSU',
    dvsCertNumber: 'DVS-JHR-7721',
    healthStatus: 'Korban Prihatin 100% Sedekah Asnaf',
    note: '5 bahagian telah dikhaskan & dibiayai di bawah Peruntukan Dana Korban Prihatin Asnaf PIJM.',
    shares: [
      { shareNumber: 1, status: 'prihatin', holderName: 'Prihatin MAIJ' },
      { shareNumber: 2, status: 'prihatin', holderName: 'Prihatin MAIJ' },
      { shareNumber: 3, status: 'prihatin', holderName: 'Prihatin MAIJ' },
      { shareNumber: 4, status: 'prihatin', holderName: 'Prihatin MAIJ' },
      { shareNumber: 5, status: 'prihatin', holderName: 'Prihatin MAIJ' },
      { shareNumber: 6, status: 'available' },
      { shareNumber: 7, status: 'available' },
    ],
  },
];

const GRADE_PILLS = ['Semua', 'Gred Super A', 'Gred A', 'Gred B'];

function formatTimer(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function KatalogLembuMock() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGrade, setFilterGrade] = useState('Semua');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [timerSeconds, setTimerSeconds] = useState(900);

  useEffect(() => {
    if (cart.length === 0) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 900));
    }, 1000);
    return () => clearInterval(interval);
  }, [cart.length]);

  function toggleSlot(cattle: Cattle, shareNumber: number) {
    const exists = cart.some((c) => c.cattleId === cattle.id && c.shareNumber === shareNumber);
    if (exists) {
      setCart((prev) => prev.filter((c) => !(c.cattleId === cattle.id && c.shareNumber === shareNumber)));
    } else {
      setCart((prev) => [
        ...prev,
        {
          cattleId: cattle.id,
          cattleTag: cattle.tag,
          shareNumber,
          breed: cattle.breed,
          grade: cattle.grade,
          price: cattle.pricePerShare,
        },
      ]);
    }
  }

  const filteredCattle = CATTLE_LIST.filter((c) => {
    const matchesGrade = filterGrade === 'Semua' || c.grade === filterGrade;
    const matchesSearch =
      c.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGrade && matchesSearch;
  });

  const cartTotal = cart.reduce((acc, item) => acc + item.price, 0);

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        <span className="material-symbols-outlined text-lg text-amber-600">construction</span>
        <p>
          <strong>Mockup sementara.</strong> Ternakan &amp; slot di bawah adalah data contoh
          (static) untuk pratonton reka bentuk sahaja. Katalog pilih-lembu-individu sebenar
          perlukan Admin Portal (WBS 12, belum dibina) untuk pra-daftar setiap ekor + tag RFID
          sebenar. Butang &quot;Teruskan&quot; di bawah membawa anda ke borang tempahan sebenar
          (`/pakej-korban`), bukan proses checkout untuk slot spesifik ini.
        </p>
      </div>

      {/* Header & Filter Strip */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-6 shadow-xs md:flex-row md:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-secondary">
            <span>Katalog Rasmi</span>
            <span>&bull;</span>
            <span>Musim 1448H</span>
            <span>&bull;</span>
            <span className="font-mono text-primary">DVS Johor Feedlot</span>
          </div>
          <h1 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
            Pilihan Lembu Bertag Individu
          </h1>
          <p className="max-w-xl text-xs text-on-surface-variant">
            Pilih ternakan sebenar dengan jaminan rupa baka, rekod kesihatan veterinar, dan slot
            7-bahagian telus.
          </p>
        </div>

        <div className="relative min-w-[260px]">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari No. Tag (#MY-A014) atau baka..."
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest py-2.5 pl-10 pr-4 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Grade Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {GRADE_PILLS.map((grade) => (
          <button
            key={grade}
            type="button"
            onClick={() => setFilterGrade(grade)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              filterGrade === grade
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {grade === 'Semua' ? 'Semua Gred Lembu' : grade}
          </button>
        ))}
      </div>

      {/* Main Grid: Cattle Cards + Sticky Cart */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {filteredCattle.length === 0 ? (
            <div className="space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-12 text-center">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant">search_off</span>
              <p className="text-sm font-bold text-on-surface">Tiada lembu ditemui untuk carian ini.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterGrade('Semua');
                }}
                className="text-xs font-bold text-primary hover:underline"
              >
                Tetapkan semula carian
              </button>
            </div>
          ) : (
            filteredCattle.map((cattle) => {
              const availableCount = cattle.shares.filter((s) => s.status === 'available').length;
              return (
                <div
                  key={cattle.id}
                  className="space-y-4 overflow-hidden rounded-2xl border border-outline-variant/30 bg-surface-container-lowest shadow-xs transition-all hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/20 px-5 pb-2 pt-4">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-lg bg-primary px-3 py-1 font-mono text-xs font-bold text-on-primary">
                        {cattle.tag}
                      </span>
                      <span className="text-xs font-bold text-on-surface">
                        {cattle.grade} &middot; {cattle.subGrade}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                      <span className="material-symbols-outlined text-sm">verified</span>
                      <span>{cattle.dvsCertNumber}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 items-center gap-5 px-5 pt-0 sm:grid-cols-12">
                    <div className="relative h-48 overflow-hidden rounded-xl sm:col-span-5 sm:h-52">
                      <Image
                        src={cattle.image}
                        alt={cattle.name}
                        fill
                        sizes="(min-width: 640px) 20rem, 100vw"
                        className="object-cover"
                      />
                      <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-md">
                        {cattle.farmLocation}
                      </span>
                    </div>

                    <div className="space-y-3 sm:col-span-7">
                      <div>
                        <h3 className="font-display text-lg font-bold text-on-surface">{cattle.name}</h3>
                        <p className="text-xs font-medium text-on-surface-variant">
                          Baka: {cattle.breed} &middot; Umur: {cattle.age}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-xl bg-surface-container-low p-3 text-xs">
                        <div>
                          <span className="block text-[11px] text-on-surface-variant">Anggaran Berat:</span>
                          <span className="font-bold text-on-surface">{cattle.estimatedWeight}</span>
                        </div>
                        <div>
                          <span className="block text-[11px] text-on-surface-variant">Daging Bersih:</span>
                          <span className="font-bold text-on-surface">{cattle.netMeat}</span>
                        </div>
                        <div>
                          <span className="block text-[11px] text-on-surface-variant">Harga 1 Bahagian:</span>
                          <span className="font-display text-sm font-extrabold text-primary">
                            RM {cattle.pricePerShare.toLocaleString('ms-MY')}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] text-on-surface-variant">Status Kesihatan:</span>
                          <span className="block truncate text-[11px] font-bold text-secondary">
                            {cattle.healthStatus}
                          </span>
                        </div>
                      </div>

                      {cattle.note && (
                        <p className="rounded-lg bg-secondary-fixed/30 p-2 text-[11px] font-medium italic text-secondary">
                          &bull; {cattle.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-outline-variant/20 px-5 pb-5 pt-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-on-surface">
                        <span className="material-symbols-outlined text-base text-primary">pie_chart</span>
                        <span>Pilih Bahagian Slot (1 hingga 7):</span>
                      </div>
                      <span className="text-[11px] font-semibold text-on-surface-variant">
                        {availableCount > 0 ? (
                          <span className="font-bold text-primary">{availableCount} Bahagian Kosong</span>
                        ) : (
                          <span className="font-bold text-error">Semua Bahagian Telah Diambil</span>
                        )}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
                      {cattle.shares.map((slot) => {
                        const isInCart = cart.some(
                          (c) => c.cattleId === cattle.id && c.shareNumber === slot.shareNumber,
                        );

                        if (slot.status === 'taken') {
                          return (
                            <div
                              key={slot.shareNumber}
                              title={`Telah ditempah: ${slot.holderName ?? 'Peserta'}`}
                              className="cursor-not-allowed rounded-xl border border-outline-variant/20 bg-surface-container p-2.5 text-center opacity-60"
                            >
                              <div className="text-[11px] font-bold text-on-surface-variant">
                                Bahagian #{slot.shareNumber}
                              </div>
                              <div className="mt-0.5 truncate text-[10px] text-on-surface-variant">
                                {slot.holderName ?? 'Ditempah'}
                              </div>
                              <span className="mt-1 inline-block rounded bg-surface-container-highest px-1.5 py-0.5 text-[9px] font-bold text-on-surface-variant">
                                Diambil
                              </span>
                            </div>
                          );
                        }

                        if (slot.status === 'prihatin') {
                          return (
                            <div
                              key={slot.shareNumber}
                              title="Bahagian diperuntukkan untuk Korban Prihatin Asnaf MAIJ"
                              className="cursor-not-allowed rounded-xl border border-secondary/20 bg-secondary-fixed/20 p-2.5 text-center"
                            >
                              <div className="text-[11px] font-bold text-secondary">
                                Bahagian #{slot.shareNumber}
                              </div>
                              <div className="mt-0.5 truncate text-[10px] text-secondary">Asnaf MAIJ</div>
                              <span className="mt-1 inline-block rounded bg-secondary-fixed px-1.5 py-0.5 text-[9px] font-bold text-secondary">
                                Prihatin
                              </span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={slot.shareNumber}
                            type="button"
                            onClick={() => toggleSlot(cattle, slot.shareNumber)}
                            className={`rounded-xl border p-2.5 text-center transition-all ${
                              isInCart
                                ? 'border-primary bg-primary text-on-primary shadow-sm ring-2 ring-primary/30'
                                : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface hover:border-primary hover:bg-surface-container-low'
                            }`}
                          >
                            <div className={`text-[11px] font-bold ${isInCart ? 'text-on-primary' : 'text-primary'}`}>
                              Bahagian #{slot.shareNumber}
                            </div>
                            <div className="mt-0.5 text-[10px] font-semibold">RM {cattle.pricePerShare}</div>
                            <span
                              className={`mt-1 inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                isInCart
                                  ? 'bg-secondary-container text-on-secondary-container'
                                  : 'bg-primary-fixed/60 text-primary'
                              }`}
                            >
                              {isInCart ? 'Dipilih ✓' : 'Kosong +'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Cart */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
          <div className="space-y-4 rounded-2xl border-2 border-primary/20 bg-surface-container-lowest p-5 shadow-md">
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xl text-primary">shopping_cart</span>
                <h3 className="font-display text-base font-bold text-on-surface">Pilihan Bahagian Anda</h3>
              </div>
              <span className="rounded-full bg-primary-fixed/60 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                {cart.length} Bahagian
              </span>
            </div>

            {cart.length > 0 && (
              <div className="flex items-center justify-between rounded-xl border border-secondary/30 bg-secondary-fixed/40 p-2.5 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-secondary">
                  <span className="material-symbols-outlined text-base">timer</span>
                  <span>Kunci Bahagian:</span>
                </div>
                <span className="font-mono text-sm font-bold text-secondary">{formatTimer(timerSeconds)}</span>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="space-y-2 py-8 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-3xl opacity-40">tab_unselected</span>
                <p className="text-xs">
                  Belum ada bahagian dipilih. Sila klik mana-mana butang{' '}
                  <strong>&quot;Kosong +&quot;</strong> pada kad lembu di sebelah kiri.
                </p>
              </div>
            ) : (
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={`${item.cattleId}-${item.shareNumber}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-outline-variant/30 bg-surface-container-low p-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-bold text-on-surface">
                        <span className="font-mono text-primary">{item.cattleTag}</span>
                        <span>&middot;</span>
                        <span>Bahagian #{item.shareNumber}</span>
                      </div>
                      <div className="text-[11px] text-on-surface-variant">
                        {item.breed} ({item.grade})
                      </div>
                      <div className="mt-0.5 font-display font-bold text-primary">
                        RM {item.price.toLocaleString('ms-MY')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCart((prev) =>
                          prev.filter((c) => !(c.cattleId === item.cattleId && c.shareNumber === item.shareNumber)),
                        )
                      }
                      className="rounded-lg p-1 text-error transition-colors hover:bg-error-container/30"
                      title="Lepaskan Kunci"
                    >
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <div className="space-y-2 border-t border-outline-variant/20 pt-3 text-xs">
                <div className="flex justify-between text-on-surface-variant">
                  <span>Subjumlah ({cart.length} Bahagian):</span>
                  <span className="font-bold text-on-surface">RM {cartTotal.toLocaleString('ms-MY')}</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-outline-variant/20 pt-2">
                  <span className="text-sm font-bold text-on-surface">Jumlah Keseluruhan:</span>
                  <span className="font-display text-xl font-extrabold text-primary">
                    RM {cartTotal.toLocaleString('ms-MY')}
                  </span>
                </div>

                <div className="space-y-2 pt-2">
                  <Link
                    href="/pakej-korban"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-secondary py-3 text-xs font-extrabold text-on-secondary shadow-md transition-all hover:bg-secondary/90"
                  >
                    <span>Teruskan ke Borang Tempahan Sebenar</span>
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="w-full py-2 text-center text-xs text-on-surface-variant transition-colors hover:text-error"
                  >
                    Kosongkan Semua Pilihan
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-lg bg-surface-container p-2.5 text-center text-[10px] leading-tight text-on-surface-variant">
              Bahagian akan dilepaskan semula sekiranya transaksi bayaran pertama tidak dilengkapkan
              sebelum tamat tempoh 15 minit.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
