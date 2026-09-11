// NOTE (WBS 2.7): Placeholder copy — pending real "Tentang Kami" content
// from PIJ Marketing (company background, program history, milestones).
import type { Metadata } from 'next';
import Image from 'next/image';
import ladangShed from '../../images/WhatsApp Image 2026-09-09 at 4.50.09 PM.jpeg';
import ladangMakan from '../../images/WhatsApp Image 2026-09-09 at 4.50.22 PM.jpeg';

export const metadata: Metadata = {
  title: 'Tentang Kami',
  description:
    'Ketahui lebih lanjut tentang program Korban & Qurban PIJ Manufacturing dan misi Mudah Korban.',
};

const NILAI = [
  {
    tajuk: 'Telus',
    teks: 'Setiap tempahan direkodkan dan boleh disemak melalui portal pelanggan anda sendiri.',
  },
  {
    tajuk: 'Dipercayai',
    teks: 'Diselia terus oleh PIJ Manufacturing dengan proses agihan yang jelas dan bertanggungjawab.',
  },
  {
    tajuk: 'Mudah',
    teks: 'Dari tempahan sehingga e-sijil, semuanya boleh dilakukan dalam satu platform.',
  },
];

export default function TentangKamiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-1 text-xs font-bold uppercase tracking-wider text-primary">Tentang Kami</div>
      <h1 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
        Mudah Korban, oleh PIJ Manufacturing
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-on-surface-variant md:text-base">
        Mudah Korban ialah platform tempahan Korban &amp; Qurban rasmi PIJ
        Manufacturing, dibina untuk memudahkan orang ramai dan kakitangan PIJM
        menunaikan ibadah korban dengan yakin dan tanpa kerumitan. Kandungan
        penuh mengenai latar belakang syarikat dan sejarah program akan
        dikemas kini sebaik sahaja diterima daripada Pasukan Pemasaran PIJ.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-5">
        <div className="relative h-64 overflow-hidden rounded-2xl sm:col-span-3 sm:h-80">
          <Image
            src={ladangShed}
            alt="Bangsal ternakan korban di ladang PIJ Manufacturing"
            fill
            sizes="(min-width: 640px) 34rem, 100vw"
            className="object-cover"
          />
        </div>
        <div className="relative h-64 overflow-hidden rounded-2xl sm:col-span-2 sm:h-80">
          <Image
            src={ladangMakan}
            alt="Lembu bertag sedang diberi makan di ladang PIJ Manufacturing"
            fill
            sizes="(min-width: 640px) 22rem, 100vw"
            className="object-cover"
          />
        </div>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-3">
        {NILAI.map((nilai) => (
          <div
            key={nilai.tajuk}
            className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-6"
          >
            <h2 className="font-display text-lg font-bold text-on-surface">{nilai.tajuk}</h2>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">{nilai.teks}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-8">
        <h2 className="font-display text-xl font-extrabold text-on-surface">Program Kami</h2>
        <dl className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="font-display text-sm font-bold text-on-surface">Korban Barakah</dt>
            <dd className="mt-1 text-sm leading-relaxed text-on-surface-variant">
              Terbuka kepada orang ramai — pilih gred, bahagian, dan agihan
              mengikut keperluan anda.
            </dd>
          </div>
          <div>
            <dt className="font-display text-sm font-bold text-on-surface">Korban Prihatin</dt>
            <dd className="mt-1 text-sm leading-relaxed text-on-surface-variant">
              Khusus untuk kakitangan PIJ Manufacturing melalui potongan gaji
              bulanan.
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
