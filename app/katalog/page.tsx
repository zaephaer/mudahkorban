import type { Metadata } from 'next';
import { KatalogLembuMock } from '@/components/katalog-lembu-mock';

export const metadata: Metadata = {
  title: 'Katalog Lembu',
  description: 'Mockup sementara katalog pilihan lembu bertag individu — data contoh, belum bersambung ke pangkalan data sebenar.',
};

export default function KatalogPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <KatalogLembuMock />
    </div>
  );
}
