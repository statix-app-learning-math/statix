export const NILAI: number[] = [4, 5, 6, 7, 8, 9, 10];
export const FREKUENSI: number[] = [2, 5, 8, 12, 9, 6, 3];

export const N: number = FREKUENSI.reduce((total, value) => total + value, 0);

export const MEAN: number = NILAI.reduce(
  (total, nilai, index) => total + nilai * FREKUENSI[index],
  0,
) / N;

export const MEDIAN: number = 7;
export const MODUS: number = 7;

const jumlahKuadratSelisih: number = NILAI.reduce((total, nilai, index) => {
  const selisih = nilai - MEAN;
  return total + FREKUENSI[index] * selisih * selisih;
}, 0);

// Simpangan baku (s) menggunakan pembagi N.
export const S: number = Math.sqrt(jumlahKuadratSelisih / N);

// Koefisien kemiringan Pearson: K = (mean - modus) / s
export const K: number = (MEAN - MODUS) / S;

export function isClose(
  value: number,
  target: number,
  tolerance: number = 0.01,
): boolean {
  return Math.abs(value - target) <= tolerance;
}

// Tolerances used by the Mini Game checks.
export const TOLERANCE: number = 0.01;
export const K_TOLERANCE: number = 0.01;
export const K_CURVE_TOLERANCE: number = 0.02;
export const POSITION_TOLERANCE: number = 0.1;

// Clamp K to the range used when drawing the curve.
export function clampK(value: number): number {
  return Math.min(0.6, Math.max(-0.6, value));
}

// Format a number with an Indonesian decimal comma.
export function formatStat(value: number, decimals: number = 2): string {
  return value.toFixed(decimals).replace(".", ",");
}
