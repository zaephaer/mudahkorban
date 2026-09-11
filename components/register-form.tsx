'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { registerUser } from '@/app/actions/auth';

type State =
  | { ok: true; data: null }
  | { ok: false; error: { code: string; message: string } }
  | null;

async function action(_prevState: State, formData: FormData): Promise<State> {
  return registerUser(formData);
}

const inputClass =
  'w-full rounded-lg border border-outline-variant/40 bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-on-surface">Nama Penuh</label>
        <input name="namaPenuh" required className={inputClass} placeholder="Nama seperti dalam IC" />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-on-surface">No. Kad Pengenalan</label>
        <input name="noKadPengenalan" required className={inputClass} placeholder="cth. 900101-14-5678" />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-on-surface">No. Telefon</label>
        <input name="noTelefon" required className={inputClass} placeholder="cth. 0123456789" />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-on-surface">Emel</label>
        <input type="email" name="emel" required className={inputClass} placeholder="nama@emel.com" />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-on-surface">Kata Laluan</label>
        <input type="password" name="password" required minLength={8} className={inputClass} placeholder="Sekurang-kurangnya 8 aksara" />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-on-surface-variant">
        <input type="checkbox" name="persetujuanPdpa" required value="ya" className="mt-0.5" />
        <span>
          Saya bersetuju data peribadi saya diproses mengikut{' '}
          <Link href="/notis-pdpa" target="_blank" className="font-semibold text-primary hover:underline">
            Notis PDPA
          </Link>
          .
        </span>
      </label>

      {state && !state.ok && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
          {state.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container disabled:opacity-60"
      >
        {pending ? 'Memproses...' : 'Daftar Akaun'}
      </button>

      <p className="text-center text-xs text-on-surface-variant">
        Sudah ada akaun?{' '}
        <Link href="/log-masuk" className="font-bold text-primary hover:underline">
          Log Masuk
        </Link>
      </p>
    </form>
  );
}
