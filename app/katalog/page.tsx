import type { Metadata } from 'next';
import { auth } from '@/auth';
import { KatalogTempahan } from '@/components/katalog-tempahan';
import { gredBySlug } from '@/lib/gred';
import { getKatalog } from '@/lib/katalog';

// Live prices and stock, plus the signed-in state: never bake this at build time.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Katalog & Tempahan Korban',
  description:
    'Pilih gred lembu Korban Barakah 1448H, semak harga sebahagian atau seekor serta status stok, dan buat tempahan anda.',
};

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  // URL contract: ?gred=<slug>&jenis=bahagian|seekor. Unknown gred is dropped; unknown jenis = bahagian.
  const gred = typeof params.gred === 'string' ? gredBySlug(params.gred)?.slug : undefined;
  const jenis = params.jenis === 'seekor' ? 'SEEKOR' : 'BAHAGIAN';

  const [gredList, session] = await Promise.all([getKatalog('1448H'), auth()]);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-8 max-w-3xl">
        <div className="mb-1 text-xs font-bold uppercase tracking-wider text-secondary">Halaman Tempahan</div>
        <h1 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
          Katalog &amp; Tempahan Korban Barakah 1448H
        </h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Pilih gred dan jenis tempahan — sebahagian (1/7) atau seekor lembu penuh. Hanya pilihan yang masih
          tersedia dipaparkan.
        </p>
      </div>

      {gredList.length === 0 ? (
        <p className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          Tiada pakej tersedia buat masa ini.
        </p>
      ) : (
        <KatalogTempahan gredList={gredList} gred={gred} jenis={jenis} signedIn={Boolean(session?.user?.id)} />
      )}
    </div>
  );
}
