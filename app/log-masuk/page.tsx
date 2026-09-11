import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';
import { signIn } from '@/auth';

const inputClass =
  'w-full rounded-lg border border-outline-variant/40 bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

export default async function LogMasukPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const { callbackUrl, error } = await searchParams;

  async function login(formData: FormData) {
    'use server';
    const email = String(formData.get('emel') ?? '');
    const password = String(formData.get('password') ?? '');
    try {
      await signIn('credentials', {
        email,
        password,
        redirectTo: callbackUrl || '/tempahan-saya',
      });
    } catch (err) {
      if (err instanceof AuthError) {
        const params = new URLSearchParams({ error: '1' });
        if (callbackUrl) params.set('callbackUrl', callbackUrl);
        redirect(`/log-masuk?${params.toString()}`);
      }
      throw err;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 shadow-sm sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-on-surface">Log Masuk</h1>
        <p className="mt-1 mb-6 text-sm text-on-surface-variant">
          Log masuk untuk membuat atau menyemak tempahan Korban anda.
        </p>

        <form action={login} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-on-surface">Emel</label>
            <input type="email" name="emel" required className={inputClass} placeholder="nama@emel.com" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-on-surface">Kata Laluan</label>
            <input type="password" name="password" required className={inputClass} placeholder="Kata laluan" />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
              Emel atau kata laluan salah.
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
          >
            Log Masuk
          </button>

          <p className="text-center text-xs text-on-surface-variant">
            Belum ada akaun?{' '}
            <Link href="/daftar" className="font-bold text-primary hover:underline">
              Daftar
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
