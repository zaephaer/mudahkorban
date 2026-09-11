import { notFound } from 'next/navigation';
import { getMyProfile } from '@/app/actions/profile';
import { ProfileForm } from '@/components/profile-form';

export const dynamic = 'force-dynamic';

export default async function ProfilPage() {
  const result = await getMyProfile();
  if (!result.ok) notFound();
  const user = result.data;

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">Profil Saya</h1>
      <p className="mt-1 mb-6 text-sm text-on-surface-variant">
        Kemaskini maklumat hubungan dan alamat anda.
      </p>

      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-on-surface-variant">No. Kad Pengenalan</p>
          <p className="font-semibold text-on-surface">{user.noKadPengenalan}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-on-surface-variant">Emel</p>
          <p className="font-semibold text-on-surface">{user.emel}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 sm:p-8">
        <ProfileForm
          profile={{
            namaPenuh: user.namaPenuh,
            noTelefon: user.noTelefon,
            alamatPenuh: user.alamatPenuh,
            negeri: user.negeri,
            bandarDaerah: user.bandarDaerah,
            poskod: user.poskod,
          }}
        />
      </div>
    </div>
  );
}
