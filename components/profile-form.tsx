'use client';

import { useActionState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { updateProfile } from '@/app/actions/profile';

type State =
  | { ok: true; data: null }
  | { ok: false; error: { code: string; message: string } }
  | null;

async function action(_prevState: State, formData: FormData): Promise<State> {
  return updateProfile(formData);
}

const inputClass =
  'w-full rounded-lg border border-outline-variant/40 bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
const labelClass = 'mb-1.5 block text-xs font-semibold text-on-surface';

type Profile = {
  namaPenuh: string;
  noTelefon: string;
  alamatPenuh: string | null;
  negeri: string | null;
  bandarDaerah: string | null;
  poskod: string | null;
};

export function ProfileForm({ profile }: { profile: Profile }) {
  const { update } = useSession();
  const [state, formAction, pending] = useActionState(action, null);

  useEffect(() => {
    if (state?.ok) {
      const form = document.getElementById('profile-form') as HTMLFormElement | null;
      const namaInput = form?.elements.namedItem('namaPenuh') as HTMLInputElement | null;
      if (namaInput?.value) update({ name: namaInput.value });
    }
    // `update` is intentionally excluded — next-auth doesn't give it a stable
    // reference, and including it re-fires this on every render (infinite loop).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form id="profile-form" action={formAction} className="space-y-4">
      <div>
        <label className={labelClass}>Nama Penuh</label>
        <input name="namaPenuh" required defaultValue={profile.namaPenuh} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>No. Telefon</label>
        <input name="noTelefon" required defaultValue={profile.noTelefon} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Alamat Penuh</label>
        <textarea
          name="alamatPenuh"
          rows={2}
          defaultValue={profile.alamatPenuh ?? ''}
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Negeri</label>
          <input name="negeri" defaultValue={profile.negeri ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Bandar/Daerah</label>
          <input name="bandarDaerah" defaultValue={profile.bandarDaerah ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Poskod</label>
          <input name="poskod" defaultValue={profile.poskod ?? ''} className={inputClass} />
        </div>
      </div>

      {state && !state.ok && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
          {state.error.message}
        </p>
      )}
      {state?.ok && (
        <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">
          Profil berjaya dikemaskini.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container disabled:opacity-60 sm:w-auto"
      >
        {pending ? 'Menyimpan...' : 'Simpan Perubahan'}
      </button>
    </form>
  );
}
