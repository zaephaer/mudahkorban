// Content ported from the AI Studio prototype's full FAQ section
// (components/home-faq.tsx) — same 21 questions, search, category filter
// and accordion also shown on the homepage.
import type { Metadata } from 'next';
import { HomeFaq } from '@/components/home-faq';

export const metadata: Metadata = {
  title: 'Soalan Lazim',
  description: 'Soalan lazim mengenai Korban Barakah, Korban Prihatin, pembayaran, dan e-sijil.',
};

export default function SoalanLazimPage() {
  return (
    <div className="py-16">
      <h1 className="sr-only">Soalan Lazim (FAQ)</h1>
      <HomeFaq />
    </div>
  );
}
