import { LEVELS } from './levels.ts';

/** Jumlah stage bawaan yang punya isi lengkap (budaya, cerita, pulau 3D, suara). */
export const BUILTIN_STAGE_TOTAL = 20;

/**
 * Nomor stage bawaan yang isinya dipakai oleh `level`.
 * Stage 1-20 mengembalikan dirinya sendiri; stage tambahan admin (21+) mengembalikan pulau contohnya.
 */
export function contentStageOf(level: number): number {
  const n = Math.round(Number(level));
  if (!Number.isFinite(n) || n < 1) return 1;
  if (n <= BUILTIN_STAGE_TOTAL) return n;
  const template = LEVELS[n - 1]?.templateStage;
  if (template && template >= 1 && template <= BUILTIN_STAGE_TOTAL) return template;
  return ((n - 1) % BUILTIN_STAGE_TOTAL) + 1;
}

/** Jumlah stage yang bisa dimainkan: 20 bawaan + stage tambahan admin. */
export function getTotalStages(): number {
  return Math.max(BUILTIN_STAGE_TOTAL, LEVELS.length);
}
