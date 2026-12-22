// Booking totals: one customer's (Tempahan Saya) and all customers' (admin). Pure: no Prisma, no "@/" alias.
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

// One row of the admin query: bookings already grouped by grade, type and status.
export interface KumpulanTempahan extends TempahanRingkas {
  pakejId: string;
  bilangan: number; // number of bookings in this group
}

export interface JumlahTempahan extends RingkasanTempahan {
  tempahan: number; // active bookings
  menungguBayaran: number; // active bookings not paid yet, included in the totals
}

export function jumlahKumpulan(kumpulan: readonly KumpulanTempahan[]): JumlahTempahan {
  const j: JumlahTempahan = {
    tempahan: 0,
    bahagian: 0,
    ekor: 0,
    jumlahHarga: 0,
    menungguBayaran: 0,
    dibatalkan: 0,
  };
  let sen = 0;
  for (const k of kumpulan) {
    if (k.status === 'DIBATALKAN') {
      j.dibatalkan += k.bilangan;
      continue;
    }
    j.tempahan += k.bilangan;
    if (k.status === 'DITERIMA') j.menungguBayaran += k.bilangan;
    if (k.jenisTempahan === 'SEEKOR') j.ekor += k.bilangan;
    else j.bahagian += k.jumlahBahagian;
    sen += Math.round(k.jumlahHarga * 100);
  }
  j.jumlahHarga = sen / 100;
  return j;
}
