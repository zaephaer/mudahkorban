// Totals across one customer's bookings, shown at the top of Tempahan Saya. Pure: no Prisma, no "@/" alias.
import type { Jenis } from './harga.ts';

export interface TempahanRingkas {
  jenisTempahan: Jenis;
  jumlahBahagian: number;
  jumlahHarga: number;
  status: string;
}

export interface RingkasanTempahan {
  bahagian: number; // from Bahagian bookings only; a Seekor is counted in ekor instead
  ekor: number;
  jumlahHarga: number; // RM, booked value: includes bookings still waiting for payment
  dibatalkan: number; // cancelled bookings, left out of the totals above
}

export function ringkasanTempahan(tempahan: readonly TempahanRingkas[]): RingkasanTempahan {
  const aktif = tempahan.filter((t) => t.status !== 'DIBATALKAN');
  let bahagian = 0;
  let ekor = 0;
  let sen = 0; // summed in sen so decimals stay exact
  for (const t of aktif) {
    if (t.jenisTempahan === 'SEEKOR') ekor += 1;
    else bahagian += t.jumlahBahagian;
    sen += Math.round(t.jumlahHarga * 100);
  }
  return { bahagian, ekor, jumlahHarga: sen / 100, dibatalkan: tempahan.length - aktif.length };
}
