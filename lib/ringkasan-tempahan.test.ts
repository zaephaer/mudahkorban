import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jumlahKumpulan, ringkasanTempahan } from './ringkasan-tempahan.ts';

test('cancelled bookings are left out of every total', () => {
  assert.deepEqual(
    ringkasanTempahan([
      { jenisTempahan: 'SEEKOR', jumlahBahagian: 7, jumlahHarga: 7818, status: 'DIBATALKAN' },
      { jenisTempahan: 'BAHAGIAN', jumlahBahagian: 2, jumlahHarga: 1782, status: 'HARI_KORBAN' },
      { jenisTempahan: 'BAHAGIAN', jumlahBahagian: 6, jumlahHarga: 8094, status: 'DIBATALKAN' },
    ]),
    { bahagian: 2, ekor: 0, jumlahHarga: 1782, dibatalkan: 2 }
  );
});

test('a Seekor counts as 1 ekor and not as 7 bahagian', () => {
  assert.deepEqual(
    ringkasanTempahan([
      { jenisTempahan: 'SEEKOR', jumlahBahagian: 7, jumlahHarga: 7818, status: 'BAYARAN_DITERIMA' },
      { jenisTempahan: 'SEEKOR', jumlahBahagian: 7, jumlahHarga: 5655, status: 'SELESAI' },
      { jenisTempahan: 'BAHAGIAN', jumlahBahagian: 3, jumlahHarga: 2919, status: 'DITERIMA' },
    ]),
    { bahagian: 3, ekor: 2, jumlahHarga: 16392, dibatalkan: 0 }
  );
});

test('prices with sen add up exactly', () => {
  const b = (jumlahHarga: number) =>
    ({ jenisTempahan: 'BAHAGIAN', jumlahBahagian: 1, jumlahHarga, status: 'DITERIMA' }) as const;
  assert.equal(ringkasanTempahan([b(0.1), b(0.2)]).jumlahHarga, 0.3);
});

test('no bookings gives zeros', () => {
  assert.deepEqual(ringkasanTempahan([]), { bahagian: 0, ekor: 0, jumlahHarga: 0, dibatalkan: 0 });
});

test('admin totals add up all customers, count each Seekor booking as 1 ekor and skip cancelled', () => {
  assert.deepEqual(
    jumlahKumpulan([
      { pakejId: 'b', jenisTempahan: 'BAHAGIAN', status: 'DITERIMA', bilangan: 2, jumlahBahagian: 5, jumlahHarga: 4455 },
      { pakejId: 'b', jenisTempahan: 'SEEKOR', status: 'BAYARAN_DITERIMA', bilangan: 3, jumlahBahagian: 21, jumlahHarga: 16965 },
      { pakejId: 'a', jenisTempahan: 'BAHAGIAN', status: 'SELESAI', bilangan: 1, jumlahBahagian: 1, jumlahHarga: 973.5 },
      { pakejId: 'a', jenisTempahan: 'SEEKOR', status: 'DIBATALKAN', bilangan: 4, jumlahBahagian: 28, jumlahHarga: 24928 },
    ]),
    { tempahan: 6, bahagian: 6, ekor: 3, jumlahHarga: 22393.5, menungguBayaran: 2, dibatalkan: 4 }
  );
});

test('admin totals with no bookings are zeros', () => {
  assert.deepEqual(jumlahKumpulan([]), {
    tempahan: 0,
    bahagian: 0,
    ekor: 0,
    jumlahHarga: 0,
    menungguBayaran: 0,
    dibatalkan: 0,
  });
});
