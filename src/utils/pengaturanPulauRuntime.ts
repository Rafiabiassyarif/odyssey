import {
  createDefaultAllStagesIslandConfig,
  createDefaultStageIslandConfig,
  sanitizePengaturanPulauMap,
  type StageIslandConfig,
} from '../data/pengaturanPulau';

let cachedStages: Record<number, StageIslandConfig> | null = null;
let cachedUpdatedAt = '';

/**
 * Memuat seluruh pengaturan pulau siswa dari server (`GET /api/pengaturan-pulau`).
 * Jika server gagal atau berkas rusak, selalu kembali ke nilai bawaan yang aman.
 */
export async function fetchAllPengaturanPulauForStudents(): Promise<{
  stages: Record<number, StageIslandConfig>;
  updatedAt: string;
}> {
  // Batas waktu supaya klik stage tidak macet selamanya kalau jaringan tersendat.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('/api/pengaturan-pulau', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      stages?: unknown;
      updatedAt?: unknown;
    };
    const sanitized = sanitizePengaturanPulauMap(json?.stages);
    cachedStages = sanitized;
    cachedUpdatedAt = typeof json?.updatedAt === 'string' ? json.updatedAt : '';
    return { stages: sanitized, updatedAt: cachedUpdatedAt };
  } catch {
    if (cachedStages) {
      return { stages: cachedStages, updatedAt: cachedUpdatedAt };
    }
    return {
      stages: createDefaultAllStagesIslandConfig(),
      updatedAt: '',
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Mengambil snapshot pengaturan pulau untuk satu stage tepat saat siswa masuk stage.
 * Nilai ini tidak berubah di tengah permainan.
 */
export async function fetchStageIslandConfigSnapshot(
  stageNumber: number
): Promise<StageIslandConfig> {
  const { stages } = await fetchAllPengaturanPulauForStudents();
  const cfg = stages[stageNumber] ?? createDefaultStageIslandConfig(stageNumber);
  return {
    ...cfg,
    peti: cfg.peti.map((c) => ({ ...c })),
  };
}
