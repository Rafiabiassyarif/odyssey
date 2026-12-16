/**
 * Developer-only bulk workflow engine & automatic audio quality checks for Studio Suara.
 * Strictly imported only by src/dev/VoiceStudioPage.tsx (NEVER bundled into student build).
 */
import type { SupertonicVoiceCode } from './supertonicHelper';

export interface BulkRowLike {
  id_audio: string;
  stage: string;
  nama_karakter: string;
  kode_suara: SupertonicVoiceCode;
  teks: string;
  teks_baca: string;
  catatan: string;
}

export interface BulkClipLike {
  sizeBytes: number;
  durationSec: number;
  genTimeMs: number;
  speed: number;
  voiceCode: SupertonicVoiceCode;
  peakLevel: number;
  rawPeakLevel?: number;
  rmsLevel?: number;
  rawClippedRatio?: number;
  spokenText?: string;
  needsReview?: boolean;
  reviewReasons?: string[];
  needsRegen: boolean;
}

export interface QualityCheckResult {
  needsReview: boolean;
  reasons: string[];
}

export interface FailedJobItem {
  id_audio: string;
  stage: string;
  nama_karakter: string;
  reason: string;
}

export const MAX_INSTALL_BATCH_SIZE = 20;

export function getRowSpokenText(row: Pick<BulkRowLike, 'teks' | 'teks_baca'>): string {
  return (row.teks_baca || row.teks).trim();
}

export function compareStageOrder(stageA: string, stageB: string): number {
  const rank = (s: string): number => {
    const m = s.match(/^stage0*(\d+)$/i);
    if (m) return Number(m[1]);
    if (s.toLowerCase() === 'umum') return 999;
    return 1000;
  };
  const ra = rank(stageA);
  const rb = rank(stageB);
  if (ra !== rb) return ra - rb;
  return stageA.localeCompare(stageB);
}

export function formatEtaIndonesian(totalSeconds: number): string {
  const sec = Math.max(0, Math.round(totalSeconds));
  if (sec < 60) return `~${sec} detik`;
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const remSec = sec % 60;
  if (hours > 0) {
    return minutes > 0 ? `~${hours} jam ${minutes} menit` : `~${hours} jam`;
  }
  return remSec > 0 ? `~${minutes} menit ${remSec} detik` : `~${minutes} menit`;
}

/**
 * Automatic quality inspection ("Perlu Didengar"):
 * Flags clips that are nearly silent, distorted/clipped, or unusually short/long relative to text length.
 */
export function assessClipQuality(params: {
  spokenText: string;
  durationSec: number;
  speed: number;
  rawPeakLevel: number;
  peakLevel: number;
  rmsLevel?: number;
  rawClippedRatio?: number;
}): QualityCheckResult {
  const reasons: string[] = [];
  const safeSpeed = Math.max(0.5, Math.min(2.0, params.speed || 1.0));
  const cleanText = params.spokenText.trim();
  const charCount = cleanText.replace(/\s+/g, '').length;

  // 1. Nearly silent
  const silentByPeak = params.rawPeakLevel < 0.015;
  const silentByRms = typeof params.rmsLevel === 'number' && params.rmsLevel < 0.004;
  if (silentByPeak || silentByRms) {
    reasons.push('Hampir tidak bersuara');
  }

  // 2. Clipped / distorted ("pecah")
  const clippedRaw =
    typeof params.rawClippedRatio === 'number' && params.rawClippedRatio > 0.005;
  const clippedOut = params.peakLevel >= 0.975;
  if (clippedRaw || clippedOut) {
    reasons.push('Suara pecah / clipping');
  }

  // 3. Duration too short compared to text length
  const minExpectedSec = charCount >= 12 ? Math.max(0.5, charCount / (28 * safeSpeed)) : 0.35;
  if (params.durationSec < minExpectedSec) {
    reasons.push(
      `Durasi terlalu pendek (${params.durationSec.toFixed(1)}s untuk ${charCount} huruf)`
    );
  }

  // 4. Duration too long compared to text length
  const maxExpectedSec = Math.max(4.5, (charCount / 4.2 + 2.5) / safeSpeed);
  if (params.durationSec > maxExpectedSec) {
    reasons.push(
      `Durasi terlalu panjang (${params.durationSec.toFixed(1)}s untuk ${charCount} huruf)`
    );
  }

  return {
    needsReview: reasons.length > 0,
    reasons,
  };
}

/**
 * Returns true if an existing generated clip still matches the row's current teks_baca, kode_suara, and speed.
 */
export function isClipStillMatching(
  clip: BulkClipLike | undefined,
  row: Pick<BulkRowLike, 'teks' | 'teks_baca' | 'kode_suara'>,
  effectiveSpeed: number
): boolean {
  if (!clip) return false;
  if (clip.needsRegen) return false;
  if (clip.voiceCode !== row.kode_suara) return false;
  if (Math.abs(clip.speed - effectiveSpeed) > 0.005) return false;
  const currentSpoken = getRowSpokenText(row);
  if (typeof clip.spokenText === 'string' && clip.spokenText !== currentSpoken) {
    return false;
  }
  return true;
}

/**
 * Computes which rows need generation vs which can be skipped, plus estimated duration.
 */
export function planGenerationQueue<T extends BulkRowLike>(params: {
  candidateRows: T[];
  clips: Record<string, BulkClipLike | undefined>;
  installedIds: Set<string>;
  editedRowIds: Set<string>;
  regenRequiredIds?: Set<string>;
  getRowSpeed: (row: T) => number;
  forceRegenerateAll: boolean;
  avgSecPerRow: number;
  sortByStage?: boolean;
}): {
  toGenerate: T[];
  skippedCount: number;
  totalCandidates: number;
  estimatedSec: number;
} {
  const ordered = params.sortByStage
    ? [...params.candidateRows].sort((a, b) => compareStageOrder(a.stage, b.stage))
    : [...params.candidateRows];

  const toGenerate: T[] = [];
  let skippedCount = 0;

  for (const row of ordered) {
    if (params.forceRegenerateAll) {
      toGenerate.push(row);
      continue;
    }

    const clip = params.clips[row.id_audio];
    const speed = params.getRowSpeed(row);
    const clipMatches = isClipStillMatching(clip, row, speed);
    const needsRevisionRegen = Boolean(params.regenRequiredIds?.has(row.id_audio));
    const installedUnmodified =
      !clip &&
      params.installedIds.has(row.id_audio) &&
      !params.editedRowIds.has(row.id_audio) &&
      !needsRevisionRegen;

    if (clipMatches || installedUnmodified) {
      skippedCount += 1;
    } else {
      toGenerate.push(row);
    }
  }

  return {
    toGenerate,
    skippedCount,
    totalCandidates: ordered.length,
    estimatedSec: Math.round(toGenerate.length * Math.max(0.4, params.avgSecPerRow)),
  };
}

/**
 * Evaluates bulk approval eligibility:
 * Approves ONLY rows whose MP3 already exists, is up to date, and is NOT flagged "Perlu Didengar" or "Perlu dibuat ulang".
 */
export function computeBulkApproval<T extends BulkRowLike>(params: {
  targetRows: T[];
  clips: Record<string, BulkClipLike | undefined>;
  getRowSpeed: (row: T) => number;
}): {
  approvableIds: string[];
  approvedCount: number;
  skippedTotal: number;
  skippedMissing: number;
  skippedNeedsReview: number;
  skippedNeedsRegen: number;
} {
  const approvableIds: string[] = [];
  let skippedMissing = 0;
  let skippedNeedsReview = 0;
  let skippedNeedsRegen = 0;

  for (const row of params.targetRows) {
    const clip = params.clips[row.id_audio];
    if (!clip) {
      skippedMissing += 1;
      continue;
    }
    const speed = params.getRowSpeed(row);
    if (clip.needsRegen || !isClipStillMatching(clip, row, speed)) {
      skippedNeedsRegen += 1;
      continue;
    }
    if (clip.needsReview) {
      skippedNeedsReview += 1;
      continue;
    }
    approvableIds.push(row.id_audio);
  }

  return {
    approvableIds,
    approvedCount: approvableIds.length,
    skippedTotal: skippedMissing + skippedNeedsReview + skippedNeedsRegen,
    skippedMissing,
    skippedNeedsReview,
    skippedNeedsRegen,
  };
}

export interface BulkGenerationProgress {
  completed: number;
  total: number;
  succeeded: number;
  failedCount: number;
  currentRow: BulkRowLike | null;
  etaSec: number;
  retrying: boolean;
  paused: boolean;
}

export interface BulkGenerationResult {
  completed: number;
  succeeded: number;
  failed: FailedJobItem[];
  cancelled: boolean;
}

/**
 * Runs sequential generation with pause/resume, cancel, 1x automatic retry on failure,
 * and rolling ETA estimation.
 */
export async function runBulkGenerationQueue<T extends BulkRowLike>(params: {
  rows: T[];
  generateOne: (row: T) => Promise<{ genTimeMs: number }>;
  isCancelled: () => boolean;
  isPaused: () => boolean;
  waitWhilePaused: () => Promise<void>;
  initialAvgSecPerRow: number;
  onProgress: (progress: BulkGenerationProgress) => void;
}): Promise<BulkGenerationResult> {
  const total = params.rows.length;
  let completed = 0;
  let succeeded = 0;
  const failed: FailedJobItem[] = [];
  const sampleDurationsSec: number[] = [];

  const getAvgSec = () => {
    if (sampleDurationsSec.length === 0) return Math.max(0.4, params.initialAvgSecPerRow);
    const window = sampleDurationsSec.slice(-10);
    return window.reduce((a, b) => a + b, 0) / window.length;
  };

  for (let i = 0; i < total; i++) {
    if (params.isCancelled()) {
      return { completed, succeeded, failed, cancelled: true };
    }

    if (params.isPaused()) {
      params.onProgress({
        completed,
        total,
        succeeded,
        failedCount: failed.length,
        currentRow: params.rows[i],
        etaSec: Math.round((total - completed) * getAvgSec()),
        retrying: false,
        paused: true,
      });
      await params.waitWhilePaused();
      if (params.isCancelled()) {
        return { completed, succeeded, failed, cancelled: true };
      }
    }

    const row = params.rows[i];
    params.onProgress({
      completed,
      total,
      succeeded,
      failedCount: failed.length,
      currentRow: row,
      etaSec: Math.round((total - completed) * getAvgSec()),
      retrying: false,
      paused: false,
    });

    const t0 = Date.now();
    let rowSucceeded = false;
    let lastError = '';

    // Attempt 1 + automatic 1x retry (Requirement 6)
    for (let attempt = 1; attempt <= 2; attempt++) {
      if (params.isCancelled()) {
        return { completed, succeeded, failed, cancelled: true };
      }
      if (attempt === 2) {
        params.onProgress({
          completed,
          total,
          succeeded,
          failedCount: failed.length,
          currentRow: row,
          etaSec: Math.round((total - completed) * getAvgSec()),
          retrying: true,
          paused: false,
        });
      }
      try {
        const res = await params.generateOne(row);
        const sec = Math.max(0.05, (res?.genTimeMs || Date.now() - t0) / 1000);
        sampleDurationsSec.push(sec);
        rowSucceeded = true;
        break;
      } catch (err) {
        lastError = err instanceof Error ? err.message : 'Gagal membuat audio';
      }
    }

    completed += 1;
    if (rowSucceeded) {
      succeeded += 1;
    } else {
      failed.push({
        id_audio: row.id_audio,
        stage: row.stage,
        nama_karakter: row.nama_karakter,
        reason: lastError || 'Gagal setelah 2 percobaan',
      });
    }

    params.onProgress({
      completed,
      total,
      succeeded,
      failedCount: failed.length,
      currentRow: row,
      etaSec: Math.round((total - completed) * getAvgSec()),
      retrying: false,
      paused: params.isPaused(),
    });
  }

  return { completed, succeeded, failed, cancelled: false };
}

export function chunkInstallIds(
  ids: string[],
  maxPerBatch: number = MAX_INSTALL_BATCH_SIZE
): string[][] {
  const safeMax = Math.max(1, Math.min(MAX_INSTALL_BATCH_SIZE, maxPerBatch));
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += safeMax) {
    chunks.push(ids.slice(i, i + safeMax));
  }
  return chunks;
}

export interface ChunkInstallProgress {
  batchIndex: number;
  batchTotal: number;
  processedFiles: number;
  totalFiles: number;
  installedCount: number;
  failedCount: number;
}

export interface ChunkInstallResult {
  installed: string[];
  failed: Array<{ id_audio: string; reason: string }>;
  batchCount: number;
  aborted?: boolean;
}

/**
 * Uploads MP3 files in batches of at most 20 files per request.
 * Partial failures keep succeeded files intact and return exact failed IDs for retry.
 */
export async function runChunkedProjectInstall(params: {
  ids: string[];
  maxPerBatch?: number;
  sendBatch: (batchIds: string[]) => Promise<{
    installed: string[];
    failed: Array<{ id_audio: string; reason: string }>;
    abort?: boolean;
  }>;
  onProgress?: (progress: ChunkInstallProgress) => void;
}): Promise<ChunkInstallResult> {
  const chunks = chunkInstallIds(params.ids, params.maxPerBatch ?? MAX_INSTALL_BATCH_SIZE);
  const installed: string[] = [];
  const failed: Array<{ id_audio: string; reason: string }> = [];
  let processedFiles = 0;
  let aborted = false;

  for (let i = 0; i < chunks.length; i++) {
    const batch = chunks[i];
    params.onProgress?.({
      batchIndex: i + 1,
      batchTotal: chunks.length,
      processedFiles,
      totalFiles: params.ids.length,
      installedCount: installed.length,
      failedCount: failed.length,
    });

    try {
      const res = await params.sendBatch(batch);
      installed.push(...res.installed);
      failed.push(...res.failed);
      if (res.abort) {
        aborted = true;
        break;
      }
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Gagal mengirim batch ke server';
      for (const id of batch) {
        failed.push({ id_audio: id, reason });
      }
    }

    processedFiles += batch.length;
    params.onProgress?.({
      batchIndex: i + 1,
      batchTotal: chunks.length,
      processedFiles,
      totalFiles: params.ids.length,
      installedCount: installed.length,
      failedCount: failed.length,
    });
  }

  return {
    installed,
    failed,
    batchCount: chunks.length,
    aborted,
  };
}
