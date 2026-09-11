import { RegisterForm } from '@/components/register-form';

export default function DaftarPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 shadow-sm sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-on-surface">Daftar Akaun</h1>
        <p className="mt-1 mb-6 text-sm text-on-surface-variant">
          Cipta akaun untuk membuat tempahan Korban Barakah.
        </p>
        <RegisterForm />
      </div>
    </div>
  );
}
