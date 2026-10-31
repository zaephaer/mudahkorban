'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { advanceBookingStatus, cancelBooking } from '@/app/actions/admin-booking';

type Result = { ok: true } | { ok: false; error: { message: string } };

export function AdminBookingActions({
  bookingId,
  nextLabel,
  canCancel,
}: {
  bookingId: string;
  nextLabel: string | null;
  canCancel: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<Result>) {
    setError(null);
    startTransition(async () => {
      const res = await action();
      if (!res.ok) setError(res.error.message);
      router.refresh();
    });
  }

  function onCancel() {
    const sure = window.confirm(
      'Batalkan tempahan ini? Bahagian akan dilepaskan semula. Pemulangan wang perlu diuruskan secara manual.',
    );
    if (sure) run(() => cancelBooking(bookingId));
  }

  if (!nextLabel && !canCancel) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {nextLabel && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => advanceBookingStatus(bookingId))}
            className="rounded-lg bg-primary px-3.5 py-2 text-xs font-bold text-on-primary disabled:opacity-50"
          >
            Majukan ke &ldquo;{nextLabel}&rdquo;
          </button>
        )}
        {canCancel && (
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className="rounded-lg border border-error/40 px-3.5 py-2 text-xs font-bold text-error disabled:opacity-50"
          >
            Batalkan Tempahan
          </button>
        )}
      </div>
      {error && <p className="text-xs font-semibold text-error">{error}</p>}
    </div>
  );
}
