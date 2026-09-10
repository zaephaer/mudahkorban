// NOTE (WBS 2.7): Placeholder copy — pending final process wording from
// PIJ Marketing. Step order matches the booking flow defined in
// docs/API_CONTRACT.md (§3 Korban Barakah, §4 Korban Prihatin).
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import banner from '../../images/cara-korban-banner.jpg';

export const metadata: Metadata = {
  title: 'Cara Korban',
  description: 'Langkah demi langkah proses tempahan Korban Barakah dan Korban Prihatin.',
};

const BARAKAH_LANGKAH = [
  {
    tajuk: 'Pilih Gred & Bahagian',
    teks: 'Pilih gred ternakan (Super / A / A+ / B) dan bilangan bahagian yang anda mahu sertai.',
  },
  {
    tajuk: 'Isi Butiran Peserta',
    teks: 'Lengkapkan nama peserta korban dan niat korban bagi setiap bahagian.',
  },
  {
    tajuk: 'Pilih Agihan Daging',
    teks: 'Tentukan pilihan agihan — separuh, penuh dibawa balik, atau diamanahkan sepenuhnya.',
  },
  {
    tajuk: 'Semak & Sahkan Tempahan',
    teks: 'Semak ringkasan tempahan dan jumlah bayaran sebelum meneruskan ke pembayaran.',
  },
  {
    tajuk: 'Buat Pembayaran',
    teks: 'Bayar sekaligus atau ansuran melalui kaedah pembayaran yang disediakan.',
  },
  {
    tajuk: 'Terima Pengesahan & E-Sijil',
    teks: 'Dapatkan invois, kemas kini status di portal, dan e-sijil selepas ibadah korban selesai.',
  },
];

const PRIHATIN_LANGKAH = [
  {
    tajuk: 'Sahkan Kelayakan',
    teks: 'Penyertaan terbuka kepada kakitangan PIJ Manufacturing sahaja.',
  },
  {
    tajuk: 'Daftar Penyertaan',
    teks: 'Isi borang pendaftaran ringkas — tiada pilihan gred atau bahagian diperlukan.',
  },
  {
    tajuk: 'Potongan Gaji Automatik',
    teks: 'RM60 sebulan dipotong terus daripada gaji selama 10 bulan.',
  },
  {
    tajuk: 'Semakan Status',
    teks: 'Semak status penyertaan dan jadual potongan melalui portal anda pada bila-bila masa.',
  },
];

function Langkah({ items }: { items: { tajuk: string; teks: string }[] }) {
  return (
    <ol className="mt-8 space-y-6">
      {items.map((item, i) => (
        <li key={item.tajuk} className="flex gap-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
            {i + 1}
          </span>
          <div>
            <h3 className="font-semibold text-on-primary-fixed">{item.tajuk}</h3>
            <p className="mt-1 text-sm leading-relaxed text-on-surface/70">{item.teks}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function CaraKorbanPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <span className="text-sm font-semibold uppercase tracking-wide text-primary">Cara Korban</span>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-on-primary-fixed">
        Bagaimana proses tempahan berfungsi
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-surface/70">
        Proses berbeza sedikit bergantung kepada pakej yang anda pilih. Ikuti
        langkah di bawah mengikut pakej yang berkaitan.
      </p>

      <div className="mt-10 overflow-hidden rounded-2xl">
        <Image
          src={banner}
          alt="Ternakan korban di ladang PIJ Manufacturing"
          sizes="(min-width: 1024px) 56rem, 100vw"
          className="h-auto w-full"
        />
      </div>

      <section className="mt-14 rounded-2xl border border-on-primary-fixed/10 bg-white p-8">
        <h2 className="text-2xl font-semibold text-on-primary-fixed">Korban Barakah</h2>
        <p className="mt-1 text-sm text-on-surface/60">Terbuka kepada orang ramai</p>
        <Langkah items={BARAKAH_LANGKAH} />
      </section>

      <section className="mt-10 rounded-2xl border border-on-primary-fixed/10 bg-white p-8">
        <h2 className="text-2xl font-semibold text-on-primary-fixed">Korban Prihatin</h2>
        <p className="mt-1 text-sm text-on-surface/60">Khusus kakitangan PIJ Manufacturing</p>
        <Langkah items={PRIHATIN_LANGKAH} />
      </section>

      <div className="mt-14 flex flex-col items-center gap-4 rounded-2xl bg-primary-fixed px-8 py-10 text-center">
        <h2 className="text-xl font-semibold text-on-primary-fixed">Ada soalan sebelum menempah?</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/soalan-lazim"
            className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-on-primary-fixed-variant"
          >
            Soalan Lazim
          </Link>
          <Link
            href="/hubungi-kami"
            className="rounded-full border border-primary/30 px-6 py-3 text-sm font-semibold text-on-primary-fixed-variant hover:bg-white"
          >
            Hubungi Kami
          </Link>
        </div>
      </div>
    </div>
  );
}
