/**
 * Tarikh sasaran Hari Raya Haji / Aidiladha 1448H (dijangka 17 Mei 2027)
 */
export const TARGET_AIDILADHA_DATE = new Date(2027, 4, 17); // 17 Mei 2027 (Month index 4 = Mei)
export const TARGET_AIDILADHA_LABEL = '17 Mei 2027';
export const TARGET_CUTOFF_H14_DATE = '3 Mei 2027'; // 14 hari sebelum 17 Mei 2027

/** Tarikh akhir tempahan (ikut dokumen FAQ pelanggan, 30 Okt 2026). */
export const BOOKING_DEADLINE_DATE = new Date(2027, 4, 1); // 1 Mei 2027
export const BOOKING_DEADLINE_LABEL = '1 Mei 2027';

/** Bilangan hari kalendar dari `from` hingga `target` (0 pada hari itu, negatif selepasnya). */
export function daysUntil(target: Date, from: Date = new Date()): number {
  const day = 24 * 60 * 60 * 1000;
  const a = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  const b = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((a - b) / day);
}

export interface MonthOption {
  months: number;
  label: string;
  isMax?: boolean;
}

/**
 * Mengira bilangan bulan ke belakang (count-back) dari tarikh sasaran Aidiladha (17 Mei 2027)
 * ke tarikh semasa atau tarikh pendaftaran.
 *
 * @param fromDate Tarikh mula/semasa (lalai: tarikh sistem)
 * @param finishMonth Jika 'april', selesai sebulan sebelum korban. Jika 'mei', pusingan akhir pada Mei 2027 sebelum 17 Mei.
 */
export function calculateAvailableMonths(fromDate: Date = new Date(), finishMonth: 'april' | 'mei' = 'mei'): number {
  const targetYear = TARGET_AIDILADHA_DATE.getFullYear(); // 2027
  const targetMonth = finishMonth === 'april' ? 3 : 4; // 3 = April, 4 = Mei

  const currentYear = fromDate.getFullYear();
  const currentMonth = fromDate.getMonth();

  // Jumlah bulan antara tarikh semasa dan tarikh sasaran
  const diffMonths = (targetYear - currentYear) * 12 + (targetMonth - currentMonth);

  // Jika tarikh semasa sudah melepasi sasaran, minimum 1 bulan
  if (diffMonths <= 0) {
    return 1;
  }

  return Math.max(1, diffMonths);
}

/**
 * Menjana senarai pilihan ansuran dinamik berdasarkan baki bulan maksimum
 */
export function generateDynamicTenureOptions(maxMonths: number): MonthOption[] {
  if (maxMonths <= 1) {
    return [{ months: 1, label: '1 Bulan (Bayaran Penuh)', isMax: true }];
  }

  const options: MonthOption[] = [];

  // Pilihan Pertama: Maksimum Fleksibel ke Aidiladha
  options.push({
    months: maxMonths,
    label: `${maxMonths} Bulan (Maksimum)`,
    isMax: true,
  });

  // Pilihan Kedua: Pilihan pertengahan yang logik
  if (maxMonths >= 6) {
    const midMonths = Math.round(maxMonths * 0.6) >= 5 ? 6 : Math.round(maxMonths * 0.6);
    if (midMonths < maxMonths && midMonths > 2) {
      options.push({
        months: midMonths,
        label: `${midMonths} Bulan`,
      });
    }
  } else if (maxMonths >= 4) {
    options.push({
      months: Math.floor(maxMonths / 2),
      label: `${Math.floor(maxMonths / 2)} Bulan`,
    });
  }

  // Pilihan Ketiga: Pilihan tempoh pendek (cth: 3 bulan atau 2 bulan)
  const shortMonths = maxMonths > 4 ? 3 : 2;
  if (!options.some((o) => o.months === shortMonths) && shortMonths < maxMonths) {
    options.push({
      months: shortMonths,
      label: `${shortMonths} Bulan`,
    });
  }

  // Pastikan unik dan disusun menurun
  const uniqueMonths = Array.from(new Set(options.map((o) => o.months)));
  return uniqueMonths
    .sort((a, b) => b - a)
    .map((m) => {
      const matched = options.find((o) => o.months === m);
      return matched || { months: m, label: `${m} Bulan` };
    });
}

/**
 * Format jadual tarikh bagi setiap pusingan ansuran
 */
export function calculateInstallmentScheduleDates(
  startDate: Date,
  tenureMonths: number
): { round: number; dateLabel: string }[] {
  const schedule: { round: number; dateLabel: string }[] = [];
  const monthNames = [
    'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
    'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember',
  ];

  for (let i = 0; i < tenureMonths; i++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 12);
    const dateLabel = `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    schedule.push({
      round: i + 1,
      dateLabel,
    });
  }

  return schedule;
}
