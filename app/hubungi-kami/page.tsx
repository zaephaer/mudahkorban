// Content ported from the AI Studio prototype's "Hubungi & Konsultasi"
// section (contact cards + consultation form), same as shown on the homepage.
import type { Metadata } from 'next';
import { ContactCards } from '@/components/contact-cards';
import { HomeConsultationForm } from '@/components/home-consultation-form';

export const metadata: Metadata = {
  title: 'Hubungi Kami',
  description: 'Hubungi pasukan Mudah Korban PIJ Manufacturing untuk sebarang pertanyaan.',
};

export default function HubungiKamiPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-2 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
          <span className="material-symbols-outlined text-sm">support_agent</span>
          Hubungi &amp; Konsultasi Rasmi
        </div>
        <h1 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
          Hubungi Pengurusan Mudah Korban
        </h1>
        <p className="text-xs text-on-surface-variant md:text-sm">
          Perlukan bantuan pemilihan bahagian lembu, kuota korporat, atau pelan ansuran fleksibel?
          Hubungi pegawai kami atau hantarkan borang di bawah.
        </p>
      </div>

      <ContactCards />

      <HomeConsultationForm />
    </div>
  );
}
