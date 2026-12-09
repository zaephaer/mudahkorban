import { permanentRedirect } from 'next/navigation';
import { gredBySlug } from '@/lib/gred';

// Old booking URL: /katalog is now the single catalogue + booking flow. Only the whitelisted
// gred and jenis values are carried over, so nothing else from the old URL is reflected.
export default async function PakejKorbanPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { gred, jenis } = await searchParams;
  const params = new URLSearchParams();
  if (typeof gred === 'string' && gredBySlug(gred)) params.set('gred', gred);
  if (jenis === 'bahagian' || jenis === 'seekor') params.set('jenis', jenis);
  const query = params.toString();
  permanentRedirect(query ? `/katalog?${query}` : '/katalog');
}
