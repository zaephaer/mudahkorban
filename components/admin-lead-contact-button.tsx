'use client';

import { useState, useTransition } from 'react';
import { setLeadContacted } from '@/app/actions/lead';

export function AdminLeadContactButton({ leadId, contacted }: { leadId: string; contacted: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const res = await setLeadContacted(leadId, !contacted);
            if (!res.ok) setError(res.error.message);
          })
        }
        className={
          contacted
            ? 'rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-bold text-on-surface-variant hover:bg-surface-container disabled:opacity-50'
            : 'rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-on-primary hover:bg-primary-container disabled:opacity-50'
        }
      >
        {pending ? 'Menyimpan…' : contacted ? 'Tandakan belum dihubungi' : 'Tandakan sudah dihubungi'}
      </button>
      {error && (
        <p role="alert" className="text-xs font-semibold text-error">
          {error}
        </p>
      )}
    </div>
  );
}
