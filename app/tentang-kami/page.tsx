// NOTE (WBS 2.7): Placeholder copy — pending real "Tentang Kami" content
// from PIJ Marketing (company background, program history, milestones).
import type { Metadata } from 'next';
import Image from 'next/image';
import banner from '../../images/tentang-kami-banner.jpg';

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
      <span className="text-sm font-semibold uppercase tracking-wide text-primary">Tentang Kami</span>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-on-primary-fixed">
        Mudah Korban, oleh PIJ Manufacturing
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-on-surface/70">
        Mudah Korban ialah platform tempahan Korban &amp; Qurban rasmi PIJ
        Manufacturing, dibina untuk memudahkan orang ramai dan kakitangan PIJM
        menunaikan ibadah korban dengan yakin dan tanpa kerumitan. Kandungan
        penuh mengenai latar belakang syarikat dan sejarah program akan
        dikemas kini sebaik sahaja diterima daripada Pasukan Pemasaran PIJ.
      </p>

      <div className="mt-10 overflow-hidden rounded-2xl">
        <Image
          src={banner}
          alt="Ternakan korban di ladang PIJ Manufacturing"
          sizes="(min-width: 1024px) 56rem, 100vw"
          className="h-auto w-full"
        />
      </div>

      <div className="mt-14 grid gap-8 sm:grid-cols-3">
        {NILAI.map((nilai) => (
          <div key={nilai.tajuk} className="rounded-xl border border-on-primary-fixed/10 bg-white p-6">
            <h2 className="text-lg font-semibold text-on-primary-fixed">{nilai.tajuk}</h2>
            <p className="mt-2 text-sm leading-relaxed text-on-surface/70">{nilai.teks}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 rounded-2xl bg-primary-fixed p-8">
        <h2 className="text-xl font-semibold text-on-primary-fixed">Program Kami</h2>
        <dl className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="font-medium text-on-primary-fixed-variant">Korban Barakah</dt>
            <dd className="mt-1 text-sm text-on-surface/70">
              Terbuka kepada orang ramai — pilih gred, bahagian, dan agihan
              mengikut keperluan anda.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-on-primary-fixed-variant">Korban Prihatin</dt>
            <dd className="mt-1 text-sm text-on-surface/70">
              Khusus untuk kakitangan PIJ Manufacturing melalui potongan gaji
              bulanan.
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
