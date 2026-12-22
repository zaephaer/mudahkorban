'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';

const LALUAN_LOG_MASUK = ['/log-masuk', '/daftar'];

/**
 * Login and registration run in server actions, which set the session cookie without telling
 * SessionProvider. Leaving either page re-reads the session once, so the header shows the user
 * and "Log Keluar" straight away instead of after a manual refresh.
 */
export function SegarSesi() {
  const pathname = usePathname();
  const { update } = useSession();
  const sebelum = useRef(pathname);

  useEffect(() => {
    const dari = sebelum.current;
    sebelum.current = pathname;
    if (dari !== pathname && LALUAN_LOG_MASUK.includes(dari)) void update();
  }, [pathname, update]);

  return null;
}
