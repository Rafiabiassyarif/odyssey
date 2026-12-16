/**
 * Developer-only "Studio Suara" page for generating pre-recorded MP3 (mono 64 kbps)
 * audio files from public/audio/naskah.csv using Supertonic 3 (ONNX Runtime Web).
 *
 * STRICTLY DEV-ONLY: imported only behind `import.meta.env.DEV` so neither this page,
 * nor Supertonic, onnxruntime-web, fft.js, @breezystack/lamejs, jszip, audioClipDb,
 * or voiceStudioBulk is ever bundled into the production student build.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cpu,
  Download,
  Ear,
  FolderUp,
  HardDrive,
  Layers,
  Loader2,
  Mic,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Users,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  DAFTAR_PEMERAN_SUARA,
  applyPemeranSuaraOverrides,
  cariPemeranSuara,
  getCurrentPemeranOverrides,
  getKecepatanPemeran,
  loadPemeranSuaraOverridesFromServer,
  type PemeranOverrideMap,
  type PemeranSuara,
} from '../data/pemeranSuara';
import {
  AUDIO_REGEN_REVISION_ID,
  AUDIO_REGEN_REVISION_MS,
  formatAudioRegenTooltip,
  getAudioRegenInfo,
} from '../data/audioRegenRequired';
import { voiceEngine } from '../utils/voice';
import {
  clearAllClipsFromDb,
  loadAllSavedClips,
  markClipsNeedsRegenInDb,
  saveClipToDb,
} from './audioClipDb';
import { encodeMonoMp364kbps } from './mp3Encoder';
import {
  clearSupertonicBrowserCache,
  isSupertonicCached,
  loadSupertonicTTS,
  loadVoiceStyleByCode,
  VOICE_CODES,
  type ModelLoadProgress,
  type SupertonicVoiceCode,
  type TextToSpeech,
} from './supertonicHelper';
import {
  MAX_INSTALL_BATCH_SIZE,
  assessClipQuality,
  computeBulkApproval,
  formatEtaIndonesian,
  getRowSpokenText,
  isClipStillMatching,
  planGenerationQueue,
  runBulkGenerationQueue,
  runChunkedProjectInstall,
  type BulkGenerationProgress,
  type ChunkInstallProgress,
  type FailedJobItem,
} from './voiceStudioBulk';

import type { AdminToastInput } from '../admin/AdminDashboard';
import {
  clearNaskahDraftsInSession,
  loadNaskahDraftsFromSession,
  saveNaskahDraftsToSession,
  type NaskahRowDraftPatch,
} from '../admin/AdminSessionDrafts';
import {
  AdminBulkActionBar,
  AdminBulkReasonModal,
  AdminSelectAllBanner,
  BULK_UNDO_DURATION_MS,
  MAX_BULK_ITEMS,
  buildBulkExampleLines,
  type BulkSkippedEntry,
} from '../admin/AdminBulkUi';
import {
  ADMIN_FOCUS_RING,
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminButton,
  AdminCard,
  AdminConfirmDialog,
  AdminPaginationBar,
  AdminStatusLabel,
} from '../admin/AdminUi';

export type StudioTab = 'kalimat' | 'pemeran' | 'sementara';

interface VoiceStudioPageProps {
  onBack: () => void;
  embeddedInAdmin?: boolean;
  initialSubTab?: StudioTab;
  onSubTabChange?: (tab: StudioTab) => void;
  focusCharacterQuery?: string;
  focusSeq?: number;
  onDirtyNaskahCountChange?: (count: number) => void;
  onPushToast?: (toast: AdminToastInput) => void;
  onAuthExpired?: () => void;
}

interface NaskahRow {
  id_audio: string;
  stage: string;
  nama_karakter: string;
  jenis_suara: string;
  kode_suara: SupertonicVoiceCode;
  emosi: string;
  catatan: string;
  teks: string;
  teks_baca: string;
}

interface GeneratedClip {
  blob: Blob;
  bytes: Uint8Array;
  objectUrl: string;
  sizeBytes: number;
  durationSec: number;
  genTimeMs: number;
  speed: number;
  voiceCode: SupertonicVoiceCode;
  peakLevel: number;
  rawPeakLevel: number;
  rmsLevel?: number;
  rawClippedRatio?: number;
  spokenText?: string;
  needsReview: boolean;
  reviewReasons: string[];
  isTemporary: boolean;
  needsRegen: boolean;
}

interface PendingGenPlan {
  label: string;
  scope: 'all_stages' | 'filtered' | 'retry_failed';
  toGenerate: NaskahRow[];
  skippedCount: number;
  totalCandidates: number;
  estimatedSec: number;
}

interface PendingApproveAllConfirm {
  totalRows: number;
  approvedCount: number;
  skippedTotal: number;
  skippedMissing: number;
  skippedNeedsReview: number;
  skippedNeedsRegen: number;
  approvableIds: string[];
}

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

const DEV_STUDIO_PREFS_KEY = 'odyssey_dev_voice_studio_v1';
const DEV_STUDIO_SESSION_KEY = 'odyssey_dev_voice_studio_session_v1';
const DEFAULT_AUDITION_SENTENCE =
  'Halo, selamat datang di perjalanan budaya Nusantara. Mari kita belajar bersama dengan gembira!';

interface SavedStudioPrefs {
  approvedIds: string[];
  speeds: Record<string, number>;
  castSpeeds?: Record<string, number>;
  failedGenerations?: FailedJobItem[];
  regenRevisionId?: string;
  regenClearedIds?: string[];
}

interface InterruptedSessionMarker {
  running: boolean;
  label: string;
  stageFilter: string;
  updatedAt: number;
}

function loadStudioPrefs(): SavedStudioPrefs {
  try {
    const raw = window.localStorage.getItem(DEV_STUDIO_PREFS_KEY);
    if (!raw) {
      return {
        approvedIds: [],
        speeds: {},
        castSpeeds: {},
        failedGenerations: [],
        regenRevisionId: AUDIO_REGEN_REVISION_ID,
        regenClearedIds: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedStudioPrefs>;
    const sameRevision = parsed.regenRevisionId === AUDIO_REGEN_REVISION_ID;
    return {
      approvedIds: Array.isArray(parsed.approvedIds) ? parsed.approvedIds : [],
      speeds: parsed.speeds && typeof parsed.speeds === 'object' ? parsed.speeds : {},
      castSpeeds:
        parsed.castSpeeds && typeof parsed.castSpeeds === 'object' ? parsed.castSpeeds : {},
      failedGenerations: Array.isArray(parsed.failedGenerations) ? parsed.failedGenerations : [],
      regenRevisionId: AUDIO_REGEN_REVISION_ID,
      regenClearedIds:
        sameRevision && Array.isArray(parsed.regenClearedIds) ? parsed.regenClearedIds : [],
    };
  } catch {
    return {
      approvedIds: [],
      speeds: {},
      castSpeeds: {},
      failedGenerations: [],
      regenRevisionId: AUDIO_REGEN_REVISION_ID,
      regenClearedIds: [],
    };
  }
}

function saveStudioPrefs(prefs: SavedStudioPrefs) {
  try {
    window.localStorage.setItem(DEV_STUDIO_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore quota error
  }
}

function loadInterruptedSession(): InterruptedSessionMarker | null {
  try {
    const raw = window.localStorage.getItem(DEV_STUDIO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as InterruptedSessionMarker;
    return parsed && parsed.running ? parsed : null;
  } catch {
    return null;
  }
}

function saveInterruptedSession(marker: InterruptedSessionMarker | null) {
  try {
    if (!marker) {
      window.localStorage.removeItem(DEV_STUDIO_SESSION_KEY);
    } else {
      window.localStorage.setItem(DEV_STUDIO_SESSION_KEY, JSON.stringify(marker));
    }
  } catch {
    // ignore
  }
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"' && csvText[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && csvText[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim().length > 0)) rows.push(row);
  }
  return rows;
}

function csvEscape(value: string): string {
  const clean = value.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (/[",]/.test(clean)) return `"${clean.replace(/"/g, '""')}"`;
  return clean;
}

function serializeNaskahCsv(rows: NaskahRow[]): string {
  const header = 'id_audio,stage,nama_karakter,jenis_suara,kode_suara,emosi,catatan,teks,teks_baca';
  const lines = rows.map((r) =>
    [
      csvEscape(r.id_audio),
      csvEscape(r.stage),
      csvEscape(r.nama_karakter),
      csvEscape(r.jenis_suara),
      csvEscape(r.kode_suara),
      csvEscape(r.emosi),
      csvEscape(r.catatan),
      csvEscape(r.teks),
      csvEscape(r.teks_baca),
    ].join(',')
  );
  return `${header}\n${lines.join('\n')}\n`;
}

function normalizeVoiceCode(raw: string | undefined, jenisSuara: string): SupertonicVoiceCode {
  const upper = (raw ?? '').trim().toUpperCase();
  if ((VOICE_CODES as readonly string[]).includes(upper)) {
    return upper as SupertonicVoiceCode;
  }
  return jenisSuara.includes('perempuan') ? 'F1' : 'M1';
}

function isRowHumanRecorded(row: NaskahRow): boolean {
  return (
    row.catatan.toUpperCase().includes('REKAM_MANUSIA') ||
    row.teks.toUpperCase().includes('REKAM_MANUSIA')
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatStageLabel(stage: string): string {
  const m = stage.match(/^stage0*(\d+)$/i);
  if (m) return `Stage ${Number(m[1])}`;
  if (stage.toLowerCase() === 'umum') return 'Umum';
  return stage.toUpperCase();
}

function uint8ToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(bytes.length, i + chunkSize));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export const VoiceStudioPage: React.FC<VoiceStudioPageProps> = ({
  onBack,
  embeddedInAdmin = false,
  initialSubTab,
  onSubTabChange,
  focusCharacterQuery,
  focusSeq,
  onDirtyNaskahCountChange,
  onPushToast,
  onAuthExpired,
}) => {
  const [activeTab, setActiveTabState] = useState<StudioTab>(initialSubTab ?? 'kalimat');
  const setActiveTab = useCallback(
    (next: StudioTab) => {
      setActiveTabState(next);
      onSubTabChange?.(next);
    },
    [onSubTabChange]
  );

  const [rows, setRows] = useState<NaskahRow[]>([]);
  const [loadingCsv, setLoadingCsv] = useState(true);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [dirtyCsv, setDirtyCsv] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [editedRowIds, setEditedRowIds] = useState<Set<string>>(() => new Set());
  const naskahDraftEditsRef = useRef<Record<string, NaskahRowDraftPatch>>(
    loadNaskahDraftsFromSession()?.edits ?? {}
  );
  const recordNaskahRowDraft = useCallback(
    (idAudio: string, patch: NaskahRowDraftPatch) => {
      const next = {
        ...naskahDraftEditsRef.current,
        [idAudio]: {
          ...(naskahDraftEditsRef.current[idAudio] ?? {}),
          ...patch,
        },
      };
      naskahDraftEditsRef.current = next;
      saveNaskahDraftsToSession(next);
      onDirtyNaskahCountChange?.(Object.keys(next).length);
    },
    [onDirtyNaskahCountChange]
  );
  const clearNaskahDrafts = useCallback(() => {
    naskahDraftEditsRef.current = {};
    clearNaskahDraftsInSession();
    onDirtyNaskahCountChange?.(0);
  }, [onDirtyNaskahCountChange]);
  const [pemeranVersion, setPemeranVersion] = useState(0);

  // Installed MP3 index on disk (DATA_DIR/audio + built-in)
  const [installedIds, setInstalledIds] = useState<Set<string>>(() => new Set());
  const [installedVersions, setInstalledVersions] = useState<Record<string, number>>({});
  const [installing, setInstalling] = useState(false);
  const [installProgress, setInstallProgress] = useState<ChunkInstallProgress | null>(null);
  const [failedInstalls, setFailedInstalls] = useState<
    Array<{ id_audio: string; reason: string }>
  >([]);
  const [zipRestoring, setZipRestoring] = useState(false);
  const zipRestoreInputRef = useRef<HTMLInputElement | null>(null);

  // Model state (NEVER auto-loaded!)
  const [modelCached, setModelCached] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState<ModelLoadProgress | null>(null);
  const [modelError, setModelError] = useState<string | null>(null);
  const [backend, setBackend] = useState<'webgpu' | 'wasm' | null>(null);
  const ttsRef = useRef<TextToSpeech | null>(null);

  // Synthesis & bulk controls
  const [totalSteps, setTotalSteps] = useState<number>(5);
  const [clips, setClips] = useState<Record<string, GeneratedClip>>({});
  const [restoredFromDbCount, setRestoredFromDbCount] = useState<number>(0);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  // Bulk generation state (Requirements 1-7)
  const [forceRegenerateAll, setForceRegenerateAll] = useState<boolean>(false);
  const [includeTempInBatch, setIncludeTempInBatch] = useState<boolean>(true);
  const [pendingGenPlan, setPendingGenPlan] = useState<PendingGenPlan | null>(null);
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchPaused, setBatchPaused] = useState(false);
  const [batchLabel, setBatchLabel] = useState<string>('');
  const [batchProgress, setBatchProgress] = useState<BulkGenerationProgress | null>(null);
  const [batchStatus, setBatchStatus] = useState<string | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [interruptedBanner, setInterruptedBanner] = useState<InterruptedSessionMarker | null>(
    () => loadInterruptedSession()
  );

  const cancelBatchRef = useRef(false);
  const pauseBatchRef = useRef(false);
  const pauseResolversRef = useRef<Array<() => void>>([]);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  // Approval, row selection, & per-row/per-character speed
  const initialPrefs = useMemo(() => loadStudioPrefs(), []);
  const [approvedIds, setApprovedIds] = useState<Set<string>>(
    () => new Set(initialPrefs.approvedIds)
  );
  const [speeds, setSpeeds] = useState<Record<string, number>>(() => initialPrefs.speeds);
  const [castSpeeds, setCastSpeeds] = useState<Record<string, number>>(
    () => initialPrefs.castSpeeds ?? {}
  );
  const [failedGenerations, setFailedGenerations] = useState<FailedJobItem[]>(
    () => initialPrefs.failedGenerations ?? []
  );
  const [regenClearedIds, setRegenClearedIds] = useState<Set<string>>(
    () => new Set(initialPrefs.regenClearedIds ?? [])
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [approvalFeedback, setApprovalFeedback] = useState<string | null>(null);
  const [pendingApproveAllConfirm, setPendingApproveAllConfirm] =
    useState<PendingApproveAllConfirm | null>(null);
  const selectAllCheckboxRef = useRef<HTMLInputElement | null>(null);

  // Filters
  const [stageFilter, setStageFilter] = useState<string>('stage01');
  const [statusFilter, setStatusFilter] = useState<string>('semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zipOnlyApproved, setZipOnlyApproved] = useState<boolean>(false);
  const [zipBuilding, setZipBuilding] = useState<boolean>(false);

  // Pemeran tab controls + Audition state
  const [castSearch, setCastSearch] = useState<string>('');
  const [castGenderFilter, setCastGenderFilter] = useState<'semua' | 'laki-laki' | 'perempuan'>(
    'semua'
  );
  const [auditionSentence, setAuditionSentence] = useState<string>(DEFAULT_AUDITION_SENTENCE);
  const [auditioningCode, setAuditioningCode] = useState<SupertonicVoiceCode | null>(null);
  const auditionCacheRef = useRef<Map<string, string>>(new Map());

  // Active preview audio playback
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Stage 1 3-sentence benchmark results
  const [benchmarkResults, setBenchmarkResults] = useState<
    Array<{
      id: string;
      text: string;
      genTimeMs: number;
      sizeBytes: number;
      durationSec: number;
      peakLevel: number;
    }>
  >([]);

  // Mode Admin UI polish states (disclosure, compact rows, pagination, confirm dialogs)
  const [advancedOpen, setAdvancedOpen] = useState<boolean>(false);
  const [expandedSentenceIds, setExpandedSentenceIds] = useState<Record<string, boolean>>({});
  const [kalimatPage, setKalimatPage] = useState<number>(1);
  const [kalimatPageSize, setKalimatPageSize] = useState<number>(25);
  const [pemeranPage, setPemeranPage] = useState<number>(1);
  const [pemeranPageSize, setPemeranPageSize] = useState<number>(25);
  const [sementaraPage, setSementaraPage] = useState<number>(1);
  const [sementaraPageSize, setSementaraPageSize] = useState<number>(25);
  const [pendingApproveStageConfirm, setPendingApproveStageConfirm] = useState<
    (PendingApproveAllConfirm & { label: string }) | null
  >(null);
  const [confirmClearTarget, setConfirmClearTarget] = useState<'cache' | 'clips' | null>(null);

  // Wake Lock management (Requirement 7)
  const acquireWakeLock = useCallback(async () => {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      if (!nav.wakeLock || wakeLockRef.current) return;
      const sentinel = await nav.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      setWakeLockActive(true);
    } catch {
      setWakeLockActive(false);
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    const sentinel = wakeLockRef.current;
    wakeLockRef.current = null;
    setWakeLockActive(false);
    if (sentinel && !sentinel.released) {
      try {
        await sentinel.release();
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && batchRunning && !pauseBatchRef.current) {
        void acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [acquireWakeLock, batchRunning]);

  const refreshInstalledIndex = useCallback(async () => {
    try {
      const res = await fetch('/api/audio-index?stage=all', { cache: 'no-store' });
      if (!res.ok) return;
      const payload = (await res.json()) as {
        files?: string[];
        versions?: Record<string, number>;
      };
      const next = new Set<string>();
      for (const file of payload.files ?? []) {
        const normalized = file.replace(/^\/+/, '').replace(/\.mp3$/i, '');
        if (normalized) next.add(normalized);
      }
      setInstalledIds(next);

      const nextVersions: Record<string, number> = {};
      if (payload.versions && typeof payload.versions === 'object') {
        for (const [k, v] of Object.entries(payload.versions)) {
          if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
            const norm = k.replace(/^\/+/, '').replace(/\.mp3$/i, '');
            nextVersions[norm] = Math.round(v);
          }
        }
      }
      setInstalledVersions(nextVersions);
    } catch {
      // ignore fetch error
    }
  }, []);

  useEffect(() => {
    if (initialSubTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab, focusSeq]);

  useEffect(() => {
    if (focusCharacterQuery !== undefined && (focusSeq ?? 0) > 0) {
      setActiveTab('pemeran');
      setCastSearch(focusCharacterQuery);
    }
  }, [focusCharacterQuery, focusSeq]);

  const reloadNaskahFromServer = useCallback(async (): Promise<NaskahRow[]> => {
    const res = await fetch('/audio/naskah.csv', { cache: 'no-store' });
    if (!res.ok) throw new Error(`Gagal memuat /audio/naskah.csv (HTTP ${res.status})`);
    const csvText = await res.text();
    const parsed = parseCsvRows(csvText);
    if (parsed.length < 2) {
      throw new Error('File naskah.csv kosong.');
    }

    const headers = parsed[0].map((h) => h.trim().toLowerCase());
    const idx = (name: string) => headers.indexOf(name);

    return parsed.slice(1).map((cols) => {
      const get = (name: string, fallbackIdx = -1) => {
        const i = idx(name);
        if (i >= 0) return cols[i] ?? '';
        return fallbackIdx >= 0 ? cols[fallbackIdx] ?? '' : '';
      };
      const jenis = get('jenis_suara', 3);
      const teks = get('teks', 7);
      const teksBaca = get('teks_baca', 8) || teks;
      return {
        id_audio: get('id_audio', 0),
        stage: get('stage', 1),
        nama_karakter: get('nama_karakter', 2),
        jenis_suara: jenis,
        kode_suara: normalizeVoiceCode(get('kode_suara', 4), jenis),
        emosi: get('emosi', 5) || 'warm',
        catatan: get('catatan', 6),
        teks,
        teks_baca: teksBaca,
      };
    });
  }, []);

  // Load naskah.csv, pemeran-suara.json, installed index, browser cache status, and saved IndexedDB clips on mount
  useEffect(() => {
    let cancelled = false;
    setLoadingCsv(true);

    Promise.all([
      reloadNaskahFromServer(),
      loadPemeranSuaraOverridesFromServer(),
      isSupertonicCached(),
      loadAllSavedClips(),
      refreshInstalledIndex(),
    ])
      .then(([loaded, serverOverrides, cached, savedRecords]) => {
        if (cancelled) return;
        setModelCached(cached);
        setPemeranVersion((v) => v + 1);

        if (serverOverrides && Object.keys(serverOverrides).length > 0) {
          setCastSpeeds((prev) => {
            const next = { ...prev };
            for (const [pemeranId, ov] of Object.entries(serverOverrides)) {
              if (typeof ov?.kecepatan === 'number' && Number.isFinite(ov.kecepatan)) {
                next[pemeranId] = ov.kecepatan;
              }
            }
            return next;
          });
        }

        // Pulihkan perubahan naskah.csv yang belum disimpan dari sessionStorage jika ada
        const savedDraft = loadNaskahDraftsFromSession();
        let mergedRows = loaded;
        if (savedDraft && Object.keys(savedDraft.edits).length > 0) {
          const restoredIds: string[] = [];
          mergedRows = loaded.map((r) => {
            const patch = savedDraft.edits[r.id_audio];
            if (!patch) return r;
            restoredIds.push(r.id_audio);
            return {
              ...r,
              kode_suara: (patch.kode_suara as SupertonicVoiceCode) ?? r.kode_suara,
              teks_baca: patch.teks_baca !== undefined ? patch.teks_baca : r.teks_baca,
              catatan: patch.catatan !== undefined ? patch.catatan : r.catatan,
            };
          });
          if (restoredIds.length > 0) {
            setEditedRowIds(new Set(restoredIds));
            setDirtyCsv(true);
            onDirtyNaskahCountChange?.(restoredIds.length);
            onPushToast?.({
              tone: 'info',
              text: `${restoredIds.length} perubahan naskah.csv yang belum disimpan berhasil dipulihkan dari sesi sebelumnya.`,
            });
          }
        }
        setRows(mergedRows);
        const rowById = new Map(mergedRows.map((r) => [r.id_audio, r]));

        if (savedRecords.length > 0) {
          const restored: Record<string, GeneratedClip> = {};
          for (const rec of savedRecords) {
            const bytes = new Uint8Array(rec.bytes);
            const blob = new Blob([bytes], { type: 'audio/mpeg' });
            const objectUrl = URL.createObjectURL(blob);
            const matchedRow = rowById.get(rec.id_audio);
            const spokenForCheck =
              rec.spokenText ?? (matchedRow ? getRowSpokenText(matchedRow) : '');
            const quality =
              typeof rec.needsReview === 'boolean' && Array.isArray(rec.reviewReasons)
                ? { needsReview: rec.needsReview, reasons: rec.reviewReasons }
                : assessClipQuality({
                    spokenText: spokenForCheck,
                    durationSec: rec.durationSec,
                    speed: rec.speed,
                    rawPeakLevel: rec.rawPeakLevel ?? rec.peakLevel,
                    peakLevel: rec.peakLevel,
                    rmsLevel: rec.rmsLevel,
                    rawClippedRatio: rec.rawClippedRatio,
                  });

            restored[rec.id_audio] = {
              blob,
              bytes,
              objectUrl,
              sizeBytes: rec.sizeBytes,
              durationSec: rec.durationSec,
              genTimeMs: rec.genTimeMs,
              speed: rec.speed,
              voiceCode: rec.voiceCode,
              peakLevel: rec.peakLevel,
              rawPeakLevel: rec.rawPeakLevel ?? rec.peakLevel,
              rmsLevel: rec.rmsLevel,
              rawClippedRatio: rec.rawClippedRatio,
              spokenText: rec.spokenText,
              needsReview: quality.needsReview,
              reviewReasons: quality.reasons,
              isTemporary: Boolean(rec.isTemporary),
              needsRegen: Boolean(rec.needsRegen),
            };
          }
          setClips(restored);
          setRestoredFromDbCount(savedRecords.length);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCsvError(err instanceof Error ? err.message : 'Gagal memuat naskah.csv');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCsv(false);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshInstalledIndex, reloadNaskahFromServer]);

  // Persist approvals, speeds, regen clears, and failed queue locally
  useEffect(() => {
    saveStudioPrefs({
      approvedIds: Array.from(approvedIds),
      speeds,
      castSpeeds,
      failedGenerations,
      regenRevisionId: AUDIO_REGEN_REVISION_ID,
      regenClearedIds: Array.from(regenClearedIds),
    });
  }, [approvedIds, castSpeeds, failedGenerations, regenClearedIds, speeds]);

  // Cleanup audio object URLs, Wake Lock & active player on unmount
  useEffect(() => {
    return () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
      Object.values(clips).forEach((clip) => URL.revokeObjectURL(clip.objectUrl));
      auditionCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      void releaseWakeLock();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getEffectiveRowSpeed = useCallback(
    (row: NaskahRow): number => {
      if (typeof speeds[row.id_audio] === 'number') return speeds[row.id_audio];
      const pemeran = cariPemeranSuara(row.nama_karakter);
      if (pemeran && typeof castSpeeds[pemeran.id] === 'number') {
        return castSpeeds[pemeran.id];
      }
      return getKecepatanPemeran(row.nama_karakter);
    },
    [castSpeeds, speeds]
  );

  // Average observed seconds per sentence for realistic ETA previews (Requirement 3)
  const observedAvgSecPerRow = useMemo(() => {
    const times = Object.values(clips)
      .map((c) => c.genTimeMs)
      .filter((ms) => ms > 100 && ms < 60000);
    if (times.length > 0) {
      const avgMs = times.reduce((a, b) => a + b, 0) / times.length;
      return avgMs / 1000;
    }
    return backend === 'webgpu' ? 1.8 : 3.4;
  }, [backend, clips]);

  // Requirement 3 (earlier): Detect any character using more than one kode_suara across all rows
  const voiceConflicts = useMemo(() => {
    const byChar = new Map<
      string,
      { displayName: string; codes: Set<SupertonicVoiceCode>; ids: string[] }
    >();
    rows.forEach((r) => {
      const key = r.nama_karakter.trim().toLowerCase();
      if (!key) return;
      const entry = byChar.get(key) ?? {
        displayName: r.nama_karakter.trim(),
        codes: new Set<SupertonicVoiceCode>(),
        ids: [],
      };
      entry.codes.add(r.kode_suara);
      entry.ids.push(r.id_audio);
      byChar.set(key, entry);
    });

    const conflicts: Array<{
      character: string;
      codes: SupertonicVoiceCode[];
      rowCount: number;
    }> = [];

    byChar.forEach((entry) => {
      if (entry.codes.size > 1) {
        conflicts.push({
          character: entry.displayName,
          codes: Array.from(entry.codes),
          rowCount: entry.ids.length,
        });
      }
    });
    return conflicts;
  }, [rows]);

  const conflictCharSet = useMemo(
    () => new Set(voiceConflicts.map((c) => c.character.toLowerCase())),
    [voiceConflicts]
  );

  // Per-stage counts (Requirement 12 / 14)
  const stageStats = useMemo(() => {
    const map = new Map<
      string,
      { stage: string; total: number; installed: number; generated: number; approved: number }
    >();
    for (const r of rows) {
      const st = r.stage || 'umum';
      const entry = map.get(st) ?? {
        stage: st,
        total: 0,
        installed: 0,
        generated: 0,
        approved: 0,
      };
      entry.total += 1;
      if (installedIds.has(r.id_audio)) entry.installed += 1;
      if (clips[r.id_audio]) entry.generated += 1;
      if (approvedIds.has(r.id_audio)) entry.approved += 1;
      map.set(st, entry);
    }
    return Array.from(map.values()).sort((a, b) => a.stage.localeCompare(b.stage));
  }, [approvedIds, clips, installedIds, rows]);

  const stageOptions = useMemo(() => stageStats.map((s) => s.stage), [stageStats]);

  const activeStageSummary = useMemo(() => {
    if (stageFilter === 'semua') {
      const installed = rows.filter((r) => installedIds.has(r.id_audio)).length;
      return `Semua Stage: ${installed} dari ${rows.length}`;
    }
    const st = stageStats.find((s) => s.stage === stageFilter);
    if (!st) return `${formatStageLabel(stageFilter)}: 0 dari 0`;
    return `${formatStageLabel(st.stage)}: ${st.installed} dari ${st.total}`;
  }, [installedIds, rows, stageFilter, stageStats]);

  const temporaryRows = useMemo(() => rows.filter(isRowHumanRecorded), [rows]);

  const isRowStale = useCallback(
    (row: NaskahRow): boolean => {
      const clip = clips[row.id_audio];
      if (clip) {
        return clip.needsRegen || !isClipStillMatching(clip, row, getEffectiveRowSpeed(row));
      }
      if (editedRowIds.has(row.id_audio)) return true;
      const regenInfo = getAudioRegenInfo(row.id_audio);
      if (!regenInfo) return false;
      if (regenClearedIds.has(row.id_audio)) return false;
      const installedVer = installedVersions[row.id_audio] ?? 0;
      if (installedIds.has(row.id_audio) && installedVer >= AUDIO_REGEN_REVISION_MS) {
        return false;
      }
      return true;
    },
    [clips, editedRowIds, getEffectiveRowSpeed, installedIds, installedVersions, regenClearedIds]
  );

  const regenRequiredIds = useMemo(() => {
    const out = new Set<string>();
    for (const r of rows) {
      if (isRowStale(r)) out.add(r.id_audio);
    }
    return out;
  }, [isRowStale, rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (stageFilter !== 'semua' && row.stage !== stageFilter) return false;
      const isTemp = isRowHumanRecorded(row);
      const clip = clips[row.id_audio];
      const hasClip = Boolean(clip);
      const stale = isRowStale(row);
      const isApproved = approvedIds.has(row.id_audio);
      const isInstalled = installedIds.has(row.id_audio);

      if (statusFilter === 'utama' && isTemp) return false;
      if (statusFilter === 'sementara' && !isTemp) return false;
      if (statusFilter === 'sudah_dibuat' && !hasClip) return false;
      if (statusFilter === 'belum_dibuat' && hasClip) return false;
      if (statusFilter === 'perlu_didengar' && !clip?.needsReview) return false;
      if (statusFilter === 'perlu_ulang' && !stale) return false;
      if (statusFilter === 'disetujui' && !isApproved) return false;
      if (statusFilter === 'terpasang' && !isInstalled) return false;

      if (q) {
        const hay =
          `${row.id_audio} ${row.nama_karakter} ${row.kode_suara} ${row.teks} ${row.teks_baca}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [approvedIds, clips, installedIds, isRowStale, rows, searchQuery, stageFilter, statusFilter]);

  // Select-all checkbox sync (Requirement 9)
  const visibleSelectedCount = useMemo(
    () => filteredRows.filter((r) => selectedIds.has(r.id_audio)).length,
    [filteredRows, selectedIds]
  );
  const allVisibleSelected =
    filteredRows.length > 0 && visibleSelectedCount === filteredRows.length;
  const someVisibleSelected =
    visibleSelectedCount > 0 && visibleSelectedCount < filteredRows.length;

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate = someVisibleSelected;
    }
  }, [someVisibleSelected]);

  const handleToggleSelectAllVisible = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        filteredRows.forEach((r) => next.delete(r.id_audio));
      } else {
        filteredRows.forEach((r) => next.add(r.id_audio));
      }
      return next;
    });
  }, [allVisibleSelected, filteredRows]);

  const handleToggleRowSelected = useCallback((idAudio: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(idAudio)) next.delete(idAudio);
      else next.add(idAudio);
      return next;
    });
  }, []);

  // Build Cast (Pemeran) list merging DAFTAR_PEMERAN_SUARA with live naskah.csv counts & codes
  const castItems = useMemo(() => {
    const countsByKey = new Map<
      string,
      {
        rowIds: string[];
        codes: Set<SupertonicVoiceCode>;
        generatedCount: number;
        needsRegenCount: number;
        installedCount: number;
      }
    >();

    for (const r of rows) {
      const pemeran = cariPemeranSuara(r.nama_karakter);
      const key = pemeran ? pemeran.id : `custom:${r.nama_karakter.trim().toLowerCase()}`;
      const stat = countsByKey.get(key) ?? {
        rowIds: [],
        codes: new Set<SupertonicVoiceCode>(),
        generatedCount: 0,
        needsRegenCount: 0,
        installedCount: 0,
      };
      stat.rowIds.push(r.id_audio);
      stat.codes.add(r.kode_suara);
      const clip = clips[r.id_audio];
      if (clip) {
        stat.generatedCount += 1;
      }
      if (isRowStale(r)) stat.needsRegenCount += 1;
      if (installedIds.has(r.id_audio)) stat.installedCount += 1;
      countsByKey.set(key, stat);
    }

    const items: Array<{
      pemeran: PemeranSuara;
      currentCode: SupertonicVoiceCode;
      hasCodeConflict: boolean;
      currentSpeed: number;
      rowIds: string[];
      generatedCount: number;
      needsRegenCount: number;
      installedCount: number;
    }> = [];

    for (const p of DAFTAR_PEMERAN_SUARA) {
      const stat = countsByKey.get(p.id);
      const codes = stat ? Array.from(stat.codes) : [p.kodeSuara];
      const currentCode = codes[0] ?? p.kodeSuara;
      const currentSpeed = castSpeeds[p.id] ?? p.kecepatan;
      items.push({
        pemeran: p,
        currentCode,
        hasCodeConflict: codes.length > 1,
        currentSpeed,
        rowIds: stat?.rowIds ?? [],
        generatedCount: stat?.generatedCount ?? 0,
        needsRegenCount: stat?.needsRegenCount ?? 0,
        installedCount: stat?.installedCount ?? 0,
      });
    }

    countsByKey.forEach((stat, key) => {
      if (!key.startsWith('custom:')) return;
      const sampleRow = rows.find((r) => r.id_audio === stat.rowIds[0]);
      if (!sampleRow) return;
      const isFemale = sampleRow.jenis_suara.includes('perempuan');
      const fallback: PemeranSuara = {
        id: key,
        nama: sampleRow.nama_karakter,
        jenisKelamin: isFemale ? 'perempuan' : 'laki-laki',
        peran: 'pemandu',
        usia: 'dewasa',
        kodeSuara: sampleRow.kode_suara,
        kecepatan: 1.0,
      };
      const codes = Array.from(stat.codes);
      items.push({
        pemeran: fallback,
        currentCode: codes[0] ?? sampleRow.kode_suara,
        hasCodeConflict: codes.length > 1,
        currentSpeed: castSpeeds[key] ?? 1.0,
        rowIds: stat.rowIds,
        generatedCount: stat.generatedCount,
        needsRegenCount: stat.needsRegenCount,
        installedCount: stat.installedCount,
      });
    });

    return items;
  }, [castSpeeds, clips, installedIds, isRowStale, pemeranVersion, rows]);

  const filteredCastItems = useMemo(() => {
    const q = castSearch.trim().toLowerCase();
    return castItems.filter((item) => {
      if (castGenderFilter !== 'semua' && item.pemeran.jenisKelamin !== castGenderFilter) {
        return false;
      }
      if (!q) return true;
      const hay =
        `${item.pemeran.nama} ${(item.pemeran.alias ?? []).join(' ')} ${item.pemeran.peran} ${item.currentCode}`.toLowerCase();
      return hay.includes(q);
    });
  }, [castGenderFilter, castItems, castSearch]);

  const handleLoadModel = useCallback(async () => {
    if (modelLoading) return;
    setModelLoading(true);
    setModelError(null);
    try {
      const res = await loadSupertonicTTS((progress) => {
        setModelProgress(progress);
      });
      ttsRef.current = res.tts;
      setBackend(res.backend);
      setModelCached(true);
    } catch (err) {
      setModelError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat model Supertonic 3. Periksa koneksi internet dan coba lagi.'
      );
    } finally {
      setModelLoading(false);
    }
  }, [modelLoading]);

  const handleClearCache = useCallback(async () => {
    await clearSupertonicBrowserCache();
    setModelCached(false);
    setSaveMessage('Cache model Supertonic 3 di browser sudah dihapus.');
  }, []);

  const handleClearSavedClips = useCallback(async () => {
    await clearAllClipsFromDb();
    Object.values(clips).forEach((clip) => URL.revokeObjectURL(clip.objectUrl));
    setClips({});
    setRestoredFromDbCount(0);
    setSaveMessage('Semua klip MP3 tersimpan di IndexedDB sudah dihapus.');
  }, [clips]);

  const stopPreviewAudio = useCallback(() => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    setPlayingId(null);
  }, []);

  const playUrl = useCallback(
    (idKey: string, url: string) => {
      if (playingId === idKey) {
        stopPreviewAudio();
        return;
      }
      stopPreviewAudio();
      const el = new Audio(url);
      el.onended = () => setPlayingId(null);
      el.onerror = () => setPlayingId(null);
      audioPlayerRef.current = el;
      setPlayingId(idKey);
      el.play().catch(() => setPlayingId(null));
    },
    [playingId, stopPreviewAudio]
  );

  const handlePlayClip = useCallback(
    (idAudio: string) => {
      const clip = clips[idAudio];
      if (clip) {
        playUrl(idAudio, clip.objectUrl);
        return;
      }
      if (installedIds.has(idAudio)) {
        const ver = installedVersions[idAudio] || Date.now();
        playUrl(idAudio, `/audio/${idAudio}.mp3?v=${ver}`);
      }
    },
    [clips, installedIds, installedVersions, playUrl]
  );

  // Generates 1 row, inspects quality (Req 8), and flushes IMMEDIATELY to IndexedDB (Req 5)
  const generateRowClip = useCallback(
    async (row: NaskahRow): Promise<GeneratedClip> => {
      const tts = ttsRef.current;
      if (!tts) {
        const msg = 'Klik "Muat Model" terlebih dahulu sebelum membuat suara.';
        setModelError(msg);
        throw new Error(msg);
      }

      const isTemporary = isRowHumanRecorded(row);
      setGeneratingId(row.id_audio);
      try {
        const style = await loadVoiceStyleByCode(row.kode_suara);
        const speed = getEffectiveRowSpeed(row);
        const spokenText = getRowSpokenText(row);

        const t0 = performance.now();
        // Language is ALWAYS 'id' inside TextToSpeech.call()
        const { wav } = await tts.call(spokenText, style, totalSteps, speed, 0.25);
        const mp3 = encodeMonoMp364kbps(wav, tts.sampleRate);
        const genTimeMs = Math.round(performance.now() - t0);

        const quality = assessClipQuality({
          spokenText,
          durationSec: mp3.durationSec,
          speed,
          rawPeakLevel: mp3.rawPeakLevel,
          peakLevel: mp3.peakLevel,
          rmsLevel: mp3.rmsLevel,
          rawClippedRatio: mp3.rawClippedRatio,
        });

        const objectUrl = URL.createObjectURL(mp3.blob);
        const nextClip: GeneratedClip = {
          blob: mp3.blob,
          bytes: mp3.bytes,
          objectUrl,
          sizeBytes: mp3.sizeBytes,
          durationSec: mp3.durationSec,
          genTimeMs,
          speed,
          voiceCode: row.kode_suara,
          peakLevel: mp3.peakLevel,
          rawPeakLevel: mp3.rawPeakLevel,
          rmsLevel: mp3.rmsLevel,
          rawClippedRatio: mp3.rawClippedRatio,
          spokenText,
          needsReview: quality.needsReview,
          reviewReasons: quality.reasons,
          isTemporary,
          needsRegen: false,
        };

        // Flush immediately to IndexedDB BEFORE returning so reload mid-batch never loses a completed clip
        const bufferCopy = mp3.bytes.slice().buffer;
        await saveClipToDb({
          id_audio: row.id_audio,
          bytes: bufferCopy,
          sizeBytes: mp3.sizeBytes,
          durationSec: mp3.durationSec,
          genTimeMs,
          speed,
          voiceCode: row.kode_suara,
          peakLevel: mp3.peakLevel,
          rawPeakLevel: mp3.rawPeakLevel,
          rmsLevel: mp3.rmsLevel,
          rawClippedRatio: mp3.rawClippedRatio,
          spokenText,
          needsReview: quality.needsReview,
          reviewReasons: quality.reasons,
          isTemporary,
          needsRegen: false,
          createdAt: Date.now(),
        });

        setClips((prev) => {
          const old = prev[row.id_audio];
          if (old) URL.revokeObjectURL(old.objectUrl);
          return { ...prev, [row.id_audio]: nextClip };
        });

        setEditedRowIds((prev) => {
          if (!prev.has(row.id_audio)) return prev;
          const next = new Set(prev);
          next.delete(row.id_audio);
          return next;
        });

        setRegenClearedIds((prev) => {
          if (prev.has(row.id_audio)) return prev;
          const next = new Set(prev);
          next.add(row.id_audio);
          return next;
        });

        // If previously failed, remove from failed list once succeeded
        setFailedGenerations((prev) =>
          prev.some((f) => f.id_audio === row.id_audio)
            ? prev.filter((f) => f.id_audio !== row.id_audio)
            : prev
        );

        return nextClip;
      } finally {
        setGeneratingId((curr) => (curr === row.id_audio ? null : curr));
      }
    },
    [getEffectiveRowSpeed, totalSteps]
  );

  // Pause / Resume / Stop helpers (Requirement 4)
  const waitWhilePaused = useCallback(() => {
    if (!pauseBatchRef.current) return Promise.resolve();
    return new Promise<void>((resolve) => {
      pauseResolversRef.current.push(resolve);
    });
  }, []);

  const releasePauseWaiters = useCallback(() => {
    const waiters = pauseResolversRef.current.splice(0, pauseResolversRef.current.length);
    waiters.forEach((fn) => fn());
  }, []);

  const handlePauseBatch = useCallback(() => {
    if (!batchRunning || pauseBatchRef.current) return;
    pauseBatchRef.current = true;
    setBatchPaused(true);
    setBatchStatus('Menjeda proses setelah kalimat saat ini selesai...');
    void releaseWakeLock();
  }, [batchRunning, releaseWakeLock]);

  const handleResumeBatch = useCallback(() => {
    if (!batchRunning || !pauseBatchRef.current) return;
    pauseBatchRef.current = false;
    setBatchPaused(false);
    setBatchStatus('Melanjutkan pembuatan suara...');
    void acquireWakeLock();
    releasePauseWaiters();
  }, [acquireWakeLock, batchRunning, releasePauseWaiters]);

  const handleStopBatch = useCallback(() => {
    cancelBatchRef.current = true;
    pauseBatchRef.current = false;
    setBatchPaused(false);
    releasePauseWaiters();
    void releaseWakeLock();
  }, [releasePauseWaiters, releaseWakeLock]);

  // Execute a confirmed bulk generation queue (Reqs 1-7)
  const executeGenerationPlan = useCallback(
    async (plan: PendingGenPlan) => {
      if (!ttsRef.current || batchRunning) return;
      setPendingGenPlan(null);
      setInterruptedBanner(null);

      if (plan.toGenerate.length === 0) {
        setBatchStatus(
          `Semua ${plan.totalCandidates} kalimat sudah punya MP3 yang sesuai (${plan.skippedCount} dilewati).`
        );
        return;
      }

      cancelBatchRef.current = false;
      pauseBatchRef.current = false;
      setBatchPaused(false);
      setBatchRunning(true);
      setBatchLabel(plan.label);
      setBatchStatus(null);

      saveInterruptedSession({
        running: true,
        label: plan.label,
        stageFilter,
        updatedAt: Date.now(),
      });
      await acquireWakeLock();

      try {
        const result = await runBulkGenerationQueue({
          rows: plan.toGenerate,
          generateOne: async (row) => {
            const clip = await generateRowClip(row);
            return { genTimeMs: clip.genTimeMs };
          },
          isCancelled: () => cancelBatchRef.current,
          isPaused: () => pauseBatchRef.current,
          waitWhilePaused,
          initialAvgSecPerRow: observedAvgSecPerRow,
          onProgress: (prog) => {
            setBatchProgress(prog);
          },
        });

        if (result.failed.length > 0) {
          setFailedGenerations((prev) => {
            const byId = new Map(prev.map((f) => [f.id_audio, f]));
            result.failed.forEach((f) => byId.set(f.id_audio, f));
            return Array.from(byId.values());
          });
        }

        if (result.cancelled) {
          setBatchStatus(
            `Proses dihentikan setelah ${result.completed}/${plan.toGenerate.length} kalimat (${result.succeeded} berhasil disimpan di IndexedDB, ${result.failed.length} gagal). Jalankan lagi kapan saja untuk melanjutkan sisa kalimat.`
          );
        } else {
          setBatchStatus(
            `${plan.label} selesai: ${result.succeeded} MP3 dibuat (${plan.skippedCount} sudah sesuai dilewati, ${result.failed.length} gagal). Semua hasil tersimpan otomatis di IndexedDB.`
          );
        }
      } finally {
        setBatchRunning(false);
        setBatchPaused(false);
        pauseBatchRef.current = false;
        releasePauseWaiters();
        saveInterruptedSession(null);
        await releaseWakeLock();
      }
    },
    [
      acquireWakeLock,
      batchRunning,
      generateRowClip,
      observedAvgSecPerRow,
      releasePauseWaiters,
      releaseWakeLock,
      stageFilter,
      waitWhilePaused,
    ]
  );

  // Requirement 1 & 3: Prepare pre-run summary for "Buat Semua Stage"
  const handlePrepareAllStages = useCallback(() => {
    if (!ttsRef.current || batchRunning) return;
    const candidates = includeTempInBatch
      ? rows
      : rows.filter((r) => !isRowHumanRecorded(r));

    const plan = planGenerationQueue({
      candidateRows: candidates,
      clips,
      installedIds,
      editedRowIds,
      regenRequiredIds,
      getRowSpeed: getEffectiveRowSpeed,
      forceRegenerateAll,
      avgSecPerRow: observedAvgSecPerRow,
      sortByStage: true,
    });

    if (plan.toGenerate.length === 0) {
      setPendingGenPlan(null);
      setBatchStatus(
        `Semua ${plan.totalCandidates} kalimat Stage 1–20 & Umum sudah punya MP3 yang sesuai (${plan.skippedCount} dilewati). Centang "Buat ulang semuanya" jika ingin membuat ulang.`
      );
      return;
    }

    setPendingGenPlan({
      label: 'Buat Semua Stage (Stage 1–20 & Umum)',
      scope: 'all_stages',
      ...plan,
    });
  }, [
    batchRunning,
    clips,
    editedRowIds,
    forceRegenerateAll,
    getEffectiveRowSpeed,
    includeTempInBatch,
    installedIds,
    observedAvgSecPerRow,
    regenRequiredIds,
    rows,
  ]);

  // Requirement 1 & 3: Prepare pre-run summary for "Buat Semua (Filter Aktif)"
  const handlePrepareFilteredBatch = useCallback(() => {
    if (!ttsRef.current || batchRunning) return;
    const candidates = includeTempInBatch
      ? filteredRows
      : filteredRows.filter((r) => !isRowHumanRecorded(r));

    if (candidates.length === 0) {
      setPendingGenPlan(null);
      setBatchStatus('Tidak ada kalimat yang cocok pada filter saat ini.');
      return;
    }

    const plan = planGenerationQueue({
      candidateRows: candidates,
      clips,
      installedIds,
      editedRowIds,
      regenRequiredIds,
      getRowSpeed: getEffectiveRowSpeed,
      forceRegenerateAll,
      avgSecPerRow: observedAvgSecPerRow,
      sortByStage: false,
    });

    if (plan.toGenerate.length === 0) {
      setPendingGenPlan(null);
      setBatchStatus(
        `Semua ${plan.totalCandidates} kalimat pada filter aktif sudah punya MP3 yang sesuai (${plan.skippedCount} dilewati). Centang "Buat ulang semuanya" jika ingin membuat ulang.`
      );
      return;
    }

    setPendingGenPlan({
      label: `Buat Semua (Filter Aktif · ${
        stageFilter === 'semua' ? 'Semua Stage' : formatStageLabel(stageFilter)
      })`,
      scope: 'filtered',
      ...plan,
    });
  }, [
    batchRunning,
    clips,
    editedRowIds,
    filteredRows,
    forceRegenerateAll,
    getEffectiveRowSpeed,
    includeTempInBatch,
    installedIds,
    observedAvgSecPerRow,
    regenRequiredIds,
    stageFilter,
  ]);

  // Requirement 6: Retry failed sentences
  const handleRetryFailedGenerations = useCallback(() => {
    if (!ttsRef.current || batchRunning || failedGenerations.length === 0) return;
    const failedIdSet = new Set(failedGenerations.map((f) => f.id_audio));
    const targetRows = rows.filter((r) => failedIdSet.has(r.id_audio));
    if (targetRows.length === 0) {
      setFailedGenerations([]);
      return;
    }
    void executeGenerationPlan({
      label: `Ulangi yang Gagal (${targetRows.length} kalimat)`,
      scope: 'retry_failed',
      toGenerate: targetRows,
      skippedCount: 0,
      totalCandidates: targetRows.length,
      estimatedSec: Math.round(targetRows.length * Math.max(0.4, observedAvgSecPerRow)),
    });
  }, [batchRunning, executeGenerationPlan, failedGenerations, observedAvgSecPerRow, rows]);

  // Requirement 10, 11, 12: Bulk approval handlers
  const applyBulkApproval = useCallback(
    (label: string, targetRows: NaskahRow[]) => {
      const result = computeBulkApproval({
        targetRows,
        clips,
        getRowSpeed: getEffectiveRowSpeed,
      });

      if (result.approvableIds.length > 0) {
        setApprovedIds((prev) => {
          const next = new Set(prev);
          result.approvableIds.forEach((id) => next.add(id));
          return next;
        });
      }

      const skipDetailParts = [
        result.skippedMissing > 0 ? `${result.skippedMissing} belum dibuat MP3` : null,
        result.skippedNeedsReview > 0 ? `${result.skippedNeedsReview} Perlu Didengar` : null,
        result.skippedNeedsRegen > 0 ? `${result.skippedNeedsRegen} Perlu dibuat ulang` : null,
      ].filter(Boolean);

      setApprovalFeedback(
        `${label}: ${result.approvedCount} disetujui, ${result.skippedTotal} dilewati${
          skipDetailParts.length > 0 ? ` (${skipDetailParts.join(', ')})` : ''
        }.`
      );
    },
    [clips, getEffectiveRowSpeed]
  );

  const handleApproveSelected = useCallback(() => {
    const selectedRows = rows.filter((r) => selectedIds.has(r.id_audio));
    if (selectedRows.length === 0) {
      setApprovalFeedback('Belum ada baris yang dicentang. Centang baris terlebih dahulu.');
      return;
    }
    applyBulkApproval('Setujui yang Dipilih', selectedRows);
  }, [applyBulkApproval, rows, selectedIds]);

  const handleRequestApproveCurrentStage = useCallback(() => {
    const targetRows =
      stageFilter === 'semua'
        ? filteredRows
        : rows.filter((r) => r.stage === stageFilter);
    const label =
      stageFilter === 'semua'
        ? 'Setujui Semua di Filter Ini'
        : `Setujui Semua di ${formatStageLabel(stageFilter)}`;
    const preview = computeBulkApproval({
      targetRows,
      clips,
      getRowSpeed: getEffectiveRowSpeed,
    });
    setPendingApproveStageConfirm({
      label,
      totalRows: targetRows.length,
      approvedCount: preview.approvedCount,
      skippedTotal: preview.skippedTotal,
      skippedMissing: preview.skippedMissing,
      skippedNeedsReview: preview.skippedNeedsReview,
      skippedNeedsRegen: preview.skippedNeedsRegen,
      approvableIds: preview.approvableIds,
    });
  }, [clips, filteredRows, getEffectiveRowSpeed, rows, stageFilter]);

  const handleConfirmApproveCurrentStage = useCallback(() => {
    if (!pendingApproveStageConfirm) return;
    const snap = pendingApproveStageConfirm;
    setPendingApproveStageConfirm(null);

    if (snap.approvableIds.length > 0) {
      setApprovedIds((prev) => {
        const next = new Set(prev);
        snap.approvableIds.forEach((id) => next.add(id));
        return next;
      });
    }

    const skipDetailParts = [
      snap.skippedMissing > 0 ? `${snap.skippedMissing} belum dibuat MP3` : null,
      snap.skippedNeedsReview > 0 ? `${snap.skippedNeedsReview} Perlu Didengar` : null,
      snap.skippedNeedsRegen > 0 ? `${snap.skippedNeedsRegen} Perlu dibuat ulang` : null,
    ].filter(Boolean);

    const msg = `${snap.label}: ${snap.approvedCount} disetujui, ${snap.skippedTotal} dilewati${
      skipDetailParts.length > 0 ? ` (${skipDetailParts.join(', ')})` : ''
    }.`;
    setApprovalFeedback(msg);
    onPushToast?.({ tone: 'ok', text: msg });
  }, [onPushToast, pendingApproveStageConfirm]);

  const handleRequestApproveAllStages = useCallback(() => {
    const preview = computeBulkApproval({
      targetRows: rows,
      clips,
      getRowSpeed: getEffectiveRowSpeed,
    });
    setPendingApproveAllConfirm({
      totalRows: rows.length,
      approvedCount: preview.approvedCount,
      skippedTotal: preview.skippedTotal,
      skippedMissing: preview.skippedMissing,
      skippedNeedsReview: preview.skippedNeedsReview,
      skippedNeedsRegen: preview.skippedNeedsRegen,
      approvableIds: preview.approvableIds,
    });
  }, [clips, getEffectiveRowSpeed, rows]);

  const handleConfirmApproveAllStages = useCallback(() => {
    if (!pendingApproveAllConfirm) return;
    const snap = pendingApproveAllConfirm;
    setPendingApproveAllConfirm(null);

    if (snap.approvableIds.length > 0) {
      setApprovedIds((prev) => {
        const next = new Set(prev);
        snap.approvableIds.forEach((id) => next.add(id));
        return next;
      });
    }

    const skipDetailParts = [
      snap.skippedMissing > 0 ? `${snap.skippedMissing} belum dibuat MP3` : null,
      snap.skippedNeedsReview > 0 ? `${snap.skippedNeedsReview} Perlu Didengar` : null,
      snap.skippedNeedsRegen > 0 ? `${snap.skippedNeedsRegen} Perlu dibuat ulang` : null,
    ].filter(Boolean);

    const msg = `Setujui Semua Stage: ${snap.approvedCount} disetujui, ${snap.skippedTotal} dilewati${
      skipDetailParts.length > 0 ? ` (${skipDetailParts.join(', ')})` : ''
    }.`;
    setApprovalFeedback(msg);
    onPushToast?.({ tone: 'ok', text: msg });
  }, [onPushToast, pendingApproveAllConfirm]);

  const handleRevokeApproval = useCallback(() => {
    const targetIds =
      selectedIds.size > 0
        ? Array.from(selectedIds)
        : filteredRows.map((r) => r.id_audio);

    let removedCount = 0;
    setApprovedIds((prev) => {
      const next = new Set(prev);
      for (const id of targetIds) {
        if (next.delete(id)) removedCount += 1;
      }
      return next;
    });

    const scopeText = selectedIds.size > 0 ? 'dari baris yang dipilih' : 'dari baris yang tampil';
    setApprovalFeedback(
      `Batalkan Persetujuan: ${removedCount} persetujuan dibatalkan ${scopeText}.`
    );
  }, [filteredRows, selectedIds]);

  // Audition any of the 10 voices (M1-M5, F1-F5)
  const handleAuditionVoice = useCallback(
    async (code: SupertonicVoiceCode) => {
      const key = `audition:${code}:${auditionSentence.trim()}`;
      const cachedUrl = auditionCacheRef.current.get(key);
      if (cachedUrl) {
        playUrl(`audition:${code}`, cachedUrl);
        return;
      }
      const tts = ttsRef.current;
      if (!tts) {
        setModelError('Klik "Muat Model" terlebih dahulu untuk mencoba suara M1-M5 dan F1-F5.');
        return;
      }
      setAuditioningCode(code);
      try {
        const style = await loadVoiceStyleByCode(code);
        const { wav } = await tts.call(
          auditionSentence.trim() || DEFAULT_AUDITION_SENTENCE,
          style,
          totalSteps,
          1.0,
          0.2
        );
        const mp3 = encodeMonoMp364kbps(wav, tts.sampleRate);
        const url = URL.createObjectURL(mp3.blob);
        auditionCacheRef.current.set(key, url);
        playUrl(`audition:${code}`, url);
      } catch (err) {
        setModelError(err instanceof Error ? err.message : `Gagal mencoba suara ${code}.`);
      } finally {
        setAuditioningCode(null);
      }
    },
    [auditionSentence, playUrl, totalSteps]
  );

  const savePemeranOverridesToServer = useCallback(
    async (overrides: PemeranOverrideMap): Promise<boolean> => {
      try {
        const res = await fetch('/api/admin/save-pemeran', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ overrides }),
        });
        if (res.status === 401) {
          onAuthExpired?.();
          return false;
        }
        return res.ok;
      } catch {
        return false;
      }
    },
    [onAuthExpired]
  );

  // Update a character's voice code or speed across ALL their rows & mark existing clips "Perlu dibuat ulang"
  const handleUpdateCastMember = useCallback(
    (
      pemeran: PemeranSuara,
      updates: { kodeSuara?: SupertonicVoiceCode; kecepatan?: number }
    ) => {
      const matchingRowIds: string[] = [];

      setRows((prev) =>
        prev.map((r) => {
          const found = cariPemeranSuara(r.nama_karakter);
          const isMatch = found
            ? found.id === pemeran.id
            : r.nama_karakter.trim().toLowerCase() === pemeran.nama.trim().toLowerCase();
          if (!isMatch) return r;
          matchingRowIds.push(r.id_audio);
          return updates.kodeSuara ? { ...r, kode_suara: updates.kodeSuara } : r;
        })
      );

      if (matchingRowIds.length > 0) {
        setEditedRowIds((prev) => {
          const next = new Set(prev);
          matchingRowIds.forEach((id) => next.add(id));
          return next;
        });
      }

      if (updates.kodeSuara) {
        for (const id of matchingRowIds) {
          recordNaskahRowDraft(id, { kode_suara: updates.kodeSuara });
        }
        setDirtyCsv(true);
      }

      if (typeof updates.kecepatan === 'number') {
        const nextSpeed = updates.kecepatan;
        setCastSpeeds((prev) => ({ ...prev, [pemeran.id]: nextSpeed }));
        setSpeeds((prev) => {
          const next = { ...prev };
          for (const id of matchingRowIds) {
            next[id] = nextSpeed;
          }
          return next;
        });
      }

      // Perbarui daftar pemeran aktif & simpan ke DATA_DIR/pemeran-suara.json
      if (!pemeran.id.startsWith('custom:')) {
        const mergedOverrides: PemeranOverrideMap = {
          ...getCurrentPemeranOverrides(),
          [pemeran.id]: {
            kodeSuara: updates.kodeSuara ?? pemeran.kodeSuara,
            kecepatan:
              typeof updates.kecepatan === 'number' ? updates.kecepatan : pemeran.kecepatan,
          },
        };
        applyPemeranSuaraOverrides(mergedOverrides);
        voiceEngine.clearCharacterVoiceLocks();
        setPemeranVersion((v) => v + 1);
        void savePemeranOverridesToServer(getCurrentPemeranOverrides());
      }

      const staleIds: string[] = [];
      setClips((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const id of matchingRowIds) {
          const clip = next[id];
          if (clip) {
            next[id] = { ...clip, needsRegen: true };
            staleIds.push(id);
            changed = true;
          }
        }
        return changed ? next : prev;
      });

      if (staleIds.length > 0) {
        void markClipsNeedsRegenInDb(staleIds);
        setApprovedIds((prev) => {
          const next = new Set(prev);
          staleIds.forEach((id) => next.delete(id));
          return next;
        });
      }

      const changeSummary = [
        updates.kodeSuara ? `kode suara → ${updates.kodeSuara}` : null,
        typeof updates.kecepatan === 'number'
          ? `kecepatan → ${updates.kecepatan.toFixed(2)}×`
          : null,
      ]
        .filter(Boolean)
        .join(', ');

      setSaveMessage(
        `${pemeran.nama}: ${changeSummary} diterapkan ke ${matchingRowIds.length} kalimat dan disimpan ke pemeran-suara.json.${
          staleIds.length > 0
            ? ` ${staleIds.length} klip lama ditandai "Perlu dibuat ulang".`
            : ''
        }`
      );
    },
    [savePemeranOverridesToServer]
  );

  const handleTest3Stage1 = useCallback(async () => {
    if (!ttsRef.current || batchRunning) return;
    const candidates = rows.filter((r) => r.stage === 'stage01').slice(0, 3);
    if (candidates.length === 0) return;

    cancelBatchRef.current = false;
    setBatchRunning(true);
    setBenchmarkResults([]);
    const results: Array<{
      id: string;
      text: string;
      genTimeMs: number;
      sizeBytes: number;
      durationSec: number;
      peakLevel: number;
    }> = [];

    try {
      for (let i = 0; i < candidates.length; i++) {
        if (cancelBatchRef.current) break;
        const row = candidates[i];
        setBatchStatus(`Menguji kalimat ${i + 1}/${candidates.length}: ${row.id_audio}`);
        const clip = await generateRowClip(row);
        results.push({
          id: row.id_audio,
          text: row.teks,
          genTimeMs: clip.genTimeMs,
          sizeBytes: clip.sizeBytes,
          durationSec: clip.durationSec,
          peakLevel: clip.peakLevel,
        });
        setBenchmarkResults([...results]);
      }
      setBatchStatus(
        'Uji 3 kalimat Stage 1 selesai! Volume sudah dinormalisasi ke 0.90 tanpa clipping dan tersimpan di IndexedDB.'
      );
    } catch (err) {
      setBatchStatus(err instanceof Error ? err.message : 'Gagal saat uji 3 kalimat.');
    } finally {
      setBatchRunning(false);
    }
  }, [batchRunning, generateRowClip, rows]);

  const handleUnifyCharacterVoice = useCallback(
    (characterName: string, targetCode: SupertonicVoiceCode) => {
      const pemeran = cariPemeranSuara(characterName);
      if (pemeran) {
        handleUpdateCastMember(pemeran, { kodeSuara: targetCode });
        return;
      }
      const key = characterName.trim().toLowerCase();
      setRows((prev) =>
        prev.map((r) =>
          r.nama_karakter.trim().toLowerCase() === key ? { ...r, kode_suara: targetCode } : r
        )
      );
      setDirtyCsv(true);
    },
    [handleUpdateCastMember]
  );

  const handleSaveNaskahCsv = useCallback(async () => {
    const csvContent = serializeNaskahCsv(rows);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/admin/save-naskah', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvContent }),
      });
      if (res.status === 401) {
        onAuthExpired?.();
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await savePemeranOverridesToServer(getCurrentPemeranOverrides());
      setDirtyCsv(false);
      clearNaskahDrafts();
      const okMsg = 'Perubahan naskah.csv dan pemeran-suara.json berhasil disimpan di server!';
      setSaveMessage(okMsg);
      onPushToast?.({ tone: 'ok', text: okMsg });
    } catch {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'naskah.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      const errMsg =
        'Gagal menyimpan ke server. naskah.csv diunduh ke komputer sebagai cadangan.';
      setSaveMessage(errMsg);
      onPushToast?.({ tone: 'err', text: errMsg });
    }
  }, [clearNaskahDrafts, onAuthExpired, onPushToast, rows, savePemeranOverridesToServer]);

  // Requirements 13 & 14: Chunked install (<= 20 files per request), progress bar, partial-failure retry, auto-refresh counts
  const installClipsToProject = useCallback(
    async (idsToInstall: string[]) => {
      const rowById = new Map(rows.map((r) => [r.id_audio, r]));
      const validIds = idsToInstall.filter((id) => {
        const clip = clips[id];
        if (!clip) return false;
        const row = rowById.get(id);
        if (row && (clip.needsRegen || !isClipStillMatching(clip, row, getEffectiveRowSpeed(row)))) {
          return false;
        }
        return !clip.needsRegen;
      });

      if (validIds.length === 0) {
        setBatchStatus(
          'Belum ada klip "Disetujui" yang siap dipasang. Buat suara, setujui, lalu klik "Pasang ke Proyek".'
        );
        return;
      }

      setInstalling(true);
      setFailedInstalls([]);
      setInstallProgress({
        batchIndex: 0,
        batchTotal: Math.ceil(validIds.length / MAX_INSTALL_BATCH_SIZE),
        processedFiles: 0,
        totalFiles: validIds.length,
        installedCount: 0,
        failedCount: 0,
      });

      try {
        const result = await runChunkedProjectInstall({
          ids: validIds,
          maxPerBatch: MAX_INSTALL_BATCH_SIZE,
          sendBatch: async (batchIds) => {
            const itemsPayload = batchIds.map((id_audio) => ({
              id_audio,
              base64Mp3: uint8ToBase64(clips[id_audio].bytes),
            }));

            const res = await fetch('/api/admin/install-audio', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ items: itemsPayload }),
            });
            if (res.status === 401) {
              onAuthExpired?.();
              return {
                installed: [],
                failed: batchIds.map((id_audio) => ({
                  id_audio,
                  reason: 'Sesi admin berakhir. Silakan masuk kembali.',
                })),
                abort: true,
              };
            }
            const data = (await res.json().catch(() => ({}))) as {
              ok?: boolean;
              installed?: string[];
              rejected?: Array<{ id_audio: string; reason: string }>;
              error?: string;
            };

            if (!res.ok) {
              const failedFromBatch =
                data.rejected && data.rejected.length > 0
                  ? data.rejected
                  : batchIds.map((id_audio) => ({
                      id_audio,
                      reason: data.error ?? `HTTP ${res.status}`,
                    }));
              return { installed: [], failed: failedFromBatch };
            }

            return {
              installed: data.installed ?? [],
              failed: data.rejected ?? [],
            };
          },
          onProgress: (prog) => {
            setInstallProgress(prog);
          },
        });

        if (result.aborted) {
          return;
        }

        setFailedInstalls(result.failed);

        // Automatically refresh installed MP3 counts & mtime versions
        voiceEngine.invalidateAudioIndex();
        await refreshInstalledIndex();

        if (result.failed.length > 0) {
          setBatchStatus(
            `Pemasangan selesai sebagian (${result.batchCount} kiriman, maks ${MAX_INSTALL_BATCH_SIZE} file/kiriman): ${result.installed.length} MP3 tersimpan di server, ${result.failed.length} gagal dan bisa diulang.`
          );
        } else {
          setBatchStatus(
            `Berhasil memasang ${result.installed.length} file MP3 ke penyimpanan audio server (${result.batchCount} kiriman, maks ${MAX_INSTALL_BATCH_SIZE} file/kiriman). Jumlah "MP3 Terpasang" setiap stage sudah diperbarui otomatis.`
          );
        }
      } catch (err) {
        setBatchStatus(err instanceof Error ? err.message : 'Gagal memasang file MP3 ke server.');
      } finally {
        setInstalling(false);
      }
    },
    [clips, getEffectiveRowSpeed, onAuthExpired, refreshInstalledIndex, rows]
  );

  const handleInstallApprovedToProject = useCallback(() => {
    const approvedReady = rows
      .filter((r) => approvedIds.has(r.id_audio) && Boolean(clips[r.id_audio]) && !isRowStale(r))
      .map((r) => r.id_audio);
    void installClipsToProject(approvedReady);
  }, [approvedIds, clips, installClipsToProject, isRowStale, rows]);

  const handleRetryFailedInstalls = useCallback(() => {
    if (installing || failedInstalls.length === 0) return;
    const retryIds = failedInstalls.map((f) => f.id_audio.replace(/\.mp3$/i, ''));
    void installClipsToProject(retryIds);
  }, [failedInstalls, installClipsToProject, installing]);

  const handleDownloadAllZip = useCallback(async () => {
    const entries = Object.entries(clips).filter(([id]) =>
      zipOnlyApproved ? approvedIds.has(id) : true
    );
    if (entries.length === 0 && rows.length === 0) {
      setBatchStatus('Belum ada data naskah atau file MP3 yang siap dicadangkan.');
      return;
    }

    setZipBuilding(true);
    try {
      const zip = new JSZip();
      if (rows.length > 0) {
        zip.file('naskah.csv', serializeNaskahCsv(rows));
      }
      zip.file(
        'pemeran-suara.json',
        JSON.stringify(
          {
            updatedAt: new Date().toISOString(),
            overrides: getCurrentPemeranOverrides(),
          },
          null,
          2
        )
      );
      for (const [idAudio, clip] of entries) {
        const cleanPath = idAudio.replace(/^\/+/, '').replace(/\.mp3$/i, '') + '.mp3';
        zip.file(cleanPath, clip.bytes);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `odyssey_cadangan_suara_${entries.length}mp3.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setBatchStatus(
        `ZIP cadangan siap diunduh (naskah.csv, pemeran-suara.json, dan ${entries.length} file MP3 · ${formatBytes(zipBlob.size)}).`
      );
    } finally {
      setZipBuilding(false);
    }
  }, [approvedIds, clips, rows, zipOnlyApproved]);

  const handleRestoreFromZip = useCallback(
    async (file: File) => {
      setZipRestoring(true);
      setSaveMessage(null);
      setBatchStatus('Membaca isi file ZIP cadangan...');
      try {
        const zip = await JSZip.loadAsync(file);
        const entryNames = Object.keys(zip.files).filter(
          (name) => !zip.files[name].dir && !name.startsWith('__MACOSX/')
        );

        let restoredNaskah = false;
        let restoredPemeran = false;
        const zipEntryById = new Map<string, string>();
        const mp3Ids: string[] = [];

        const naskahName = entryNames.find((n) => /(^|\/)naskah\.csv$/i.test(n));
        if (naskahName) {
          const csvText = await zip.files[naskahName].async('string');
          const res = await fetch('/api/admin/save-naskah', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ csv: csvText }),
          });
          if (res.status === 401) {
            onAuthExpired?.();
            return;
          }
          if (!res.ok) {
            const errData = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(errData.error || `Gagal memasang naskah.csv (HTTP ${res.status})`);
          }
          restoredNaskah = true;
        }

        const pemeranName = entryNames.find((n) => /(^|\/)pemeran-suara\.json$/i.test(n));
        if (pemeranName) {
          const jsonText = await zip.files[pemeranName].async('string');
          const parsed = JSON.parse(jsonText) as
            | { overrides?: PemeranOverrideMap }
            | PemeranOverrideMap;
          const overrides =
            parsed && typeof parsed === 'object' && 'overrides' in parsed && parsed.overrides
              ? (parsed.overrides as PemeranOverrideMap)
              : (parsed as PemeranOverrideMap);
          const resPemeran = await fetch('/api/admin/save-pemeran', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ overrides }),
          });
          if (resPemeran.status === 401) {
            onAuthExpired?.();
            return;
          }
          if (resPemeran.ok) {
            applyPemeranSuaraOverrides(overrides);
            voiceEngine.clearCharacterVoiceLocks();
            setPemeranVersion((v) => v + 1);
            restoredPemeran = true;
          }
        }

        for (const name of entryNames) {
          const normalized = name.replace(/^\/+/, '').replace(/^(public\/)?audio\//i, '');
          if (!/^(stage\d{2}|umum)\/[a-z0-9_-]+\.mp3$/i.test(normalized)) continue;
          const idAudio = normalized.replace(/\.mp3$/i, '').toLowerCase();
          if (!zipEntryById.has(idAudio)) {
            zipEntryById.set(idAudio, name);
            mp3Ids.push(idAudio);
          }
        }

        let installedCount = 0;
        let failedCount = 0;
        const failedList: Array<{ id_audio: string; reason: string }> = [];

        if (mp3Ids.length > 0) {
          setInstalling(true);
          setFailedInstalls([]);
          setInstallProgress({
            batchIndex: 0,
            batchTotal: Math.ceil(mp3Ids.length / MAX_INSTALL_BATCH_SIZE),
            processedFiles: 0,
            totalFiles: mp3Ids.length,
            installedCount: 0,
            failedCount: 0,
          });
          try {
            const resInstall = await runChunkedProjectInstall({
              ids: mp3Ids,
              maxPerBatch: MAX_INSTALL_BATCH_SIZE,
              sendBatch: async (batchIds) => {
                // Ekstrak MP3 per kiriman (maks 20 file) agar memori browser tetap ringan untuk ZIP besar
                const itemsPayload = await Promise.all(
                  batchIds.map(async (id_audio) => {
                    const entryName = zipEntryById.get(id_audio)!;
                    const bytes = await zip.files[entryName].async('uint8array');
                    return {
                      id_audio,
                      base64Mp3: uint8ToBase64(bytes),
                    };
                  })
                );
                const res = await fetch('/api/admin/install-audio', {
                  method: 'POST',
                  credentials: 'same-origin',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ items: itemsPayload }),
                });
                if (res.status === 401) {
                  onAuthExpired?.();
                  return {
                    installed: [],
                    failed: batchIds.map((id_audio) => ({
                      id_audio,
                      reason: 'Sesi admin berakhir.',
                    })),
                    abort: true,
                  };
                }
                const data = (await res.json().catch(() => ({}))) as {
                  installed?: string[];
                  rejected?: Array<{ id_audio: string; reason: string }>;
                  error?: string;
                };
                if (!res.ok) {
                  return {
                    installed: [],
                    failed:
                      data.rejected && data.rejected.length > 0
                        ? data.rejected
                        : batchIds.map((id_audio) => ({
                            id_audio,
                            reason: data.error ?? `HTTP ${res.status}`,
                          })),
                  };
                }
                return {
                  installed: data.installed ?? [],
                  failed: data.rejected ?? [],
                };
              },
              onProgress: (prog) => setInstallProgress(prog),
            });
            if (resInstall.aborted) {
              return;
            }
            installedCount = resInstall.installed.length;
            failedCount = resInstall.failed.length;
            failedList.push(...resInstall.failed);
          } finally {
            setInstalling(false);
          }
        }

        if (failedList.length > 0) {
          setFailedInstalls(failedList);
        }

        if (restoredNaskah) {
          const reloaded = await reloadNaskahFromServer();
          setRows(reloaded);
          setDirtyCsv(false);
          clearNaskahDrafts();
        }
        if (restoredPemeran) {
          const freshOv = await loadPemeranSuaraOverridesFromServer();
          setCastSpeeds((prev) => {
            const next = { ...prev };
            for (const [id, ov] of Object.entries(freshOv)) {
              if (typeof ov?.kecepatan === 'number') next[id] = ov.kecepatan;
            }
            return next;
          });
          setPemeranVersion((v) => v + 1);
        }

        voiceEngine.invalidateAudioIndex();
        await refreshInstalledIndex();

        const parts = [
          restoredNaskah ? 'naskah.csv' : null,
          restoredPemeran ? 'pemeran-suara.json' : null,
          installedCount > 0 ? `${installedCount} file MP3` : null,
        ].filter(Boolean);

        setBatchStatus(
          parts.length > 0
            ? `Berhasil memulihkan dari ZIP: ${parts.join(', ')}.${
                failedCount > 0 ? ` (${failedCount} MP3 ditolak validasi).` : ''
              }`
            : 'Tidak ditemukan naskah.csv, pemeran-suara.json, atau file MP3 yang valid di dalam ZIP.'
        );
      } catch (err) {
        setBatchStatus(
          err instanceof Error ? err.message : 'Gagal membaca atau memasang file ZIP cadangan.'
        );
      } finally {
        setZipRestoring(false);
      }
    },
    [onAuthExpired, refreshInstalledIndex, reloadNaskahFromServer, savePemeranOverridesToServer]
  );

  const generatedCount = Object.keys(clips).length;
  const approvedReadyCount = useMemo(
    () =>
      rows.filter(
        (r) => approvedIds.has(r.id_audio) && Boolean(clips[r.id_audio]) && !isRowStale(r)
      ).length,
    [approvedIds, clips, isRowStale, rows]
  );
  const needsRegenCount = useMemo(() => rows.filter((r) => isRowStale(r)).length, [isRowStale, rows]);
  const needsReviewCount = useMemo(
    () => Object.values(clips).filter((c) => c.needsReview).length,
    [clips]
  );
  const tempCount = temporaryRows.length;
  const tempGeneratedCount = temporaryRows.filter((r) => Boolean(clips[r.id_audio])).length;
  const tempInstalledCount = temporaryRows.filter((r) => installedIds.has(r.id_audio)).length;

  const overallPercent = modelProgress
    ? Math.min(
        100,
        Math.round(
          (modelProgress.overallLoadedBytes / Math.max(1, modelProgress.overallTotalBytes)) * 100
        )
      )
    : 0;

  const batchPercent =
    batchProgress && batchProgress.total > 0
      ? Math.min(100, Math.round((batchProgress.completed / batchProgress.total) * 100))
      : 0;

  const installPercent =
    installProgress && installProgress.totalFiles > 0
      ? Math.min(100, Math.round((installProgress.processedFiles / installProgress.totalFiles) * 100))
      : 0;

  // Pagination resets when filters change
  useEffect(() => {
    setKalimatPage(1);
  }, [stageFilter, statusFilter, searchQuery, kalimatPageSize]);

  // Item 3: Kosongkan pilihan saat filter, stage, atau sub-tab berubah
  useEffect(() => {
    setSelectedIds(new Set());
  }, [stageFilter, statusFilter, searchQuery, activeTab]);

  useEffect(() => {
    setPemeranPage(1);
  }, [castSearch, castGenderFilter, pemeranPageSize]);

  useEffect(() => {
    setSementaraPage(1);
  }, [sementaraPageSize]);

  const pagedKalimatRows = useMemo(() => {
    const start = (kalimatPage - 1) * kalimatPageSize;
    return filteredRows.slice(start, start + kalimatPageSize);
  }, [filteredRows, kalimatPage, kalimatPageSize]);

  // Unified bulk selection state & actions for Suara Karakter (Items 17-21)
  type VoiceBulkAction =
    | 'buat_suara'
    | 'setujui'
    | 'batal_setujui'
    | 'ganti_pemeran'
    | 'atur_kecepatan'
    | 'unduh_zip';

  const [voiceBulkConfirm, setVoiceBulkConfirm] = useState<VoiceBulkAction | null>(null);
  const [voiceBulkBusy, setVoiceBulkBusy] = useState(false);
  const [bulkVoiceCode, setBulkVoiceCode] = useState<SupertonicVoiceCode>('F1');
  const [bulkSpeedValue, setBulkSpeedValue] = useState<number>(1.0);
  const [voiceBulkReasonModal, setVoiceBulkReasonModal] = useState<{
    title: string;
    summary: string;
    skipped: BulkSkippedEntry[];
  } | null>(null);

  const selectedFilteredKalimatRows = useMemo(
    () => filteredRows.filter((r) => selectedIds.has(r.id_audio)),
    [filteredRows, selectedIds]
  );

  const allKalimatOnPageSelected = useMemo(
    () => pagedKalimatRows.length > 0 && pagedKalimatRows.every((r) => selectedIds.has(r.id_audio)),
    [pagedKalimatRows, selectedIds]
  );

  const handleToggleSelectAllKalimatPage = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allKalimatOnPageSelected) {
        pagedKalimatRows.forEach((r) => next.delete(r.id_audio));
      } else {
        pagedKalimatRows.forEach((r) => next.add(r.id_audio));
      }
      return next;
    });
  }, [allKalimatOnPageSelected, pagedKalimatRows]);

  const handleSelectAllFilteredKalimat = useCallback(() => {
    if (filteredRows.length > MAX_BULK_ITEMS) {
      onPushToast?.({
        tone: 'err',
        text: `Terdapat ${filteredRows.length} kalimat (batas maksimal ${MAX_BULK_ITEMS}). Persempit filter stage atau status terlebih dahulu.`,
      });
      return;
    }
    setSelectedIds(new Set(filteredRows.map((r) => r.id_audio)));
  }, [filteredRows, onPushToast]);

  const saveNaskahRowsOnce = useCallback(
    async (nextRows: NaskahRow[]): Promise<boolean> => {
      const csvContent = serializeNaskahCsv(nextRows);
      const res = await fetch('/api/admin/save-naskah', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvContent }),
      });
      if (res.status === 401) {
        onAuthExpired?.();
        return false;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      setDirtyCsv(false);
      clearNaskahDrafts();
      return true;
    },
    [clearNaskahDrafts, onAuthExpired]
  );

  const handleOpenVoiceBulkAction = useCallback(
    (action: VoiceBulkAction) => {
      if (selectedFilteredKalimatRows.length === 0) return;
      if (selectedFilteredKalimatRows.length > MAX_BULK_ITEMS) {
        onPushToast?.({
          tone: 'err',
          text: `Maksimal ${MAX_BULK_ITEMS} kalimat per satu aksi massal. Persempit filter terlebih dahulu.`,
        });
        return;
      }
      if (action === 'buat_suara' && !backend) {
        onPushToast?.({
          tone: 'err',
          text: 'Muat model suara terlebih dahulu sebelum membuat suara.',
        });
        return;
      }
      setVoiceBulkConfirm(action);
    },
    [backend, onPushToast, selectedFilteredKalimatRows.length]
  );

  const handleExecuteVoiceBulkAction = useCallback(async () => {
    if (!voiceBulkConfirm) return;
    const targets = selectedFilteredKalimatRows;
    if (targets.length === 0) {
      setVoiceBulkConfirm(null);
      return;
    }

    const emitBulkResult = (
      title: string,
      okCount: number,
      skipped: BulkSkippedEntry[],
      undoAction?: () => void
    ) => {
      const summary = `${title}: ${okCount} berhasil, ${skipped.length} dilewati.`;
      const openReasons =
        skipped.length > 0
          ? () =>
              setVoiceBulkReasonModal({
                title: `Alasan Kalimat Dilewati (${title})`,
                summary,
                skipped,
              })
          : undefined;
      onPushToast?.({
        tone: okCount > 0 ? 'ok' : 'info',
        text: summary,
        durationMs: BULK_UNDO_DURATION_MS,
        actionLabel: undoAction ? 'Urungkan' : openReasons ? 'Lihat alasan' : undefined,
        onAction: undoAction ?? openReasons,
        secondaryActionLabel: undoAction && openReasons ? 'Lihat alasan' : undefined,
        onSecondaryAction: undoAction && openReasons ? openReasons : undefined,
        keepOpenOnSecondaryAction: true,
      });
    };

    if (voiceBulkConfirm === 'buat_suara') {
      const eligible: NaskahRow[] = [];
      const skipped: BulkSkippedEntry[] = [];
      for (const row of targets) {
        if (isRowHumanRecorded(row)) {
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: 'Ditandai rekaman manusia (REKAM_MANUSIA) sehingga tidak boleh ditimpa.',
          });
          continue;
        }
        eligible.push(row);
      }

      setVoiceBulkConfirm(null);
      setSelectedIds(new Set());

      if (eligible.length === 0) {
        emitBulkResult('Buat suara', 0, skipped);
        return;
      }

      if (skipped.length > 0) {
        const summary = `Memulai Buat suara untuk ${eligible.length} kalimat (${skipped.length} dilewati).`;
        onPushToast?.({
          tone: 'info',
          text: summary,
          durationMs: BULK_UNDO_DURATION_MS,
          actionLabel: 'Lihat alasan',
          onAction: () =>
            setVoiceBulkReasonModal({
              title: 'Kalimat Dilewati dari Buat Suara',
              summary,
              skipped,
            }),
        });
      }

      const plan: PendingGenPlan = {
        label: `Buat ${eligible.length} Kalimat Terpilih`,
        scope: 'filtered',
        toGenerate: eligible,
        skippedCount: skipped.length,
        totalCandidates: targets.length,
        estimatedSec: Math.max(1, Math.round(eligible.length * observedAvgSecPerRow)),
      };
      void executeGenerationPlan(plan);
      return;
    }

    if (voiceBulkConfirm === 'setujui') {
      const prevApproved = new Set(approvedIds);
      const nextApproved = new Set(approvedIds);
      const approvedNow: string[] = [];
      const skipped: BulkSkippedEntry[] = [];

      for (const row of targets) {
        const clip = clips[row.id_audio];
        if (!clip) {
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: 'Belum memiliki suara (MP3). Jalankan Buat suara terlebih dahulu.',
          });
          continue;
        }
        if (isRowStale(row)) {
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: 'Suara usang karena naskah, pemeran, atau kecepatan berubah. Buat ulang dulu.',
          });
          continue;
        }
        if (clip.needsReview) {
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: 'Ditandai "Perlu Didengar" — dengarkan dulu sebelum menyetujui.',
          });
          continue;
        }
        if (nextApproved.has(row.id_audio)) {
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: 'Kalimat sudah berstatus Disetujui.',
          });
          continue;
        }
        nextApproved.add(row.id_audio);
        approvedNow.push(row.id_audio);
      }

      if (approvedNow.length > 0) {
        setApprovedIds(nextApproved);
      }
      setVoiceBulkConfirm(null);
      setSelectedIds(new Set());
      emitBulkResult(
        'Setujui suara',
        approvedNow.length,
        skipped,
        approvedNow.length > 0
          ? () => {
              setApprovedIds(prevApproved);
              onPushToast?.({
                tone: 'ok',
                text: `Persetujuan untuk ${approvedNow.length} kalimat berhasil diurungkan.`,
              });
            }
          : undefined
      );
      return;
    }

    if (voiceBulkConfirm === 'batal_setujui') {
      const prevApproved = new Set(approvedIds);
      const nextApproved = new Set(approvedIds);
      const revokedNow: string[] = [];
      const skipped: BulkSkippedEntry[] = [];

      for (const row of targets) {
        if (!nextApproved.has(row.id_audio)) {
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: 'Kalimat belum berstatus Disetujui.',
          });
          continue;
        }
        nextApproved.delete(row.id_audio);
        revokedNow.push(row.id_audio);
      }

      if (revokedNow.length > 0) {
        setApprovedIds(nextApproved);
      }
      setVoiceBulkConfirm(null);
      setSelectedIds(new Set());
      emitBulkResult(
        'Batalkan persetujuan',
        revokedNow.length,
        skipped,
        revokedNow.length > 0
          ? () => {
              setApprovedIds(prevApproved);
              onPushToast?.({
                tone: 'ok',
                text: `Pembatalan persetujuan untuk ${revokedNow.length} kalimat diurungkan.`,
              });
            }
          : undefined
      );
      return;
    }

    if (voiceBulkConfirm === 'ganti_pemeran') {
      const prevRows = rows;
      const targetSet = new Set<string>();
      const changedIds: string[] = [];
      const skipped: BulkSkippedEntry[] = [];

      for (const row of targets) {
        if (row.kode_suara === bulkVoiceCode) {
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: `Kode suara sudah ${bulkVoiceCode}.`,
          });
          continue;
        }
        targetSet.add(row.id_audio);
        changedIds.push(row.id_audio);
      }

      if (changedIds.length === 0) {
        setVoiceBulkConfirm(null);
        setSelectedIds(new Set());
        emitBulkResult(`Ganti pemeran ke ${bulkVoiceCode}`, 0, skipped);
        return;
      }

      const nextRows = rows.map((r) =>
        targetSet.has(r.id_audio) ? { ...r, kode_suara: bulkVoiceCode } : r
      );

      setVoiceBulkBusy(true);
      try {
        const savedOk = await saveNaskahRowsOnce(nextRows);
        if (!savedOk) return;
        setRows(nextRows);
        setVoiceBulkConfirm(null);
        setSelectedIds(new Set());

        emitBulkResult(`Ganti pemeran ke ${bulkVoiceCode}`, changedIds.length, skipped, () => {
          void (async () => {
            try {
              const undoSaved = await saveNaskahRowsOnce(prevRows);
              if (!undoSaved) return;
              setRows(prevRows);
              onPushToast?.({
                tone: 'ok',
                text: `Kode suara ${changedIds.length} kalimat berhasil dikembalikan dan disimpan ke naskah.csv.`,
              });
            } catch {
              onPushToast?.({
                tone: 'err',
                text: 'Gagal menyimpan pemulihan kode suara ke naskah.csv.',
              });
            }
          })();
        });
      } catch {
        onPushToast?.({
          tone: 'err',
          text: 'Gagal menyimpan perubahan pemeran ke server (save-naskah).',
        });
      } finally {
        setVoiceBulkBusy(false);
      }
      return;
    }

    if (voiceBulkConfirm === 'atur_kecepatan') {
      const prevSpeeds = { ...speeds };
      const nextSpeeds = { ...speeds };
      const changedIds: string[] = [];
      const skipped: BulkSkippedEntry[] = [];

      for (const row of targets) {
        const curSpeed = getEffectiveRowSpeed(row);
        if (Math.abs(curSpeed - bulkSpeedValue) < 0.001) {
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: `Kecepatan kalimat sudah ${bulkSpeedValue.toFixed(2)}×.`,
          });
          continue;
        }
        nextSpeeds[row.id_audio] = bulkSpeedValue;
        changedIds.push(row.id_audio);
      }

      if (changedIds.length > 0) {
        setSpeeds(nextSpeeds);
        setEditedRowIds((prev) => {
          const next = new Set(prev);
          changedIds.forEach((id) => next.add(id));
          return next;
        });
      }

      setVoiceBulkConfirm(null);
      setSelectedIds(new Set());
      emitBulkResult(
        `Atur kecepatan ${bulkSpeedValue.toFixed(2)}×`,
        changedIds.length,
        skipped,
        changedIds.length > 0
          ? () => {
              setSpeeds(prevSpeeds);
              onPushToast?.({
                tone: 'ok',
                text: `Kecepatan ${changedIds.length} kalimat dikembalikan ke nilai sebelumnya.`,
              });
            }
          : undefined
      );
      return;
    }

    if (voiceBulkConfirm === 'unduh_zip') {
      setVoiceBulkBusy(true);
      try {
        const zip = new JSZip();
        let addedCount = 0;
        const skipped: BulkSkippedEntry[] = [];

        for (const row of targets) {
          const clip = clips[row.id_audio];
          const cleanPath = row.id_audio.replace(/^\/+/, '').replace(/\.mp3$/i, '') + '.mp3';
          if (clip && clip.bytes && clip.bytes.length > 0) {
            zip.file(cleanPath, clip.bytes);
            addedCount += 1;
            continue;
          }
          if (installedIds.has(row.id_audio)) {
            try {
              const resp = await fetch(`/audio/${cleanPath}`, {
                credentials: 'same-origin',
                cache: 'no-store',
              });
              if (resp.ok) {
                const buf = new Uint8Array(await resp.arrayBuffer());
                if (buf.length > 0) {
                  zip.file(cleanPath, buf);
                  addedCount += 1;
                  continue;
                }
              }
            } catch {
              // Fall through to skipped
            }
          }
          skipped.push({
            id: row.id_audio,
            label: row.nama_karakter,
            alasan: 'Belum memiliki file MP3 yang siap diunduh.',
          });
        }

        if (addedCount > 0) {
          const zipBlob = await zip.generateAsync({ type: 'blob' });
          const url = URL.createObjectURL(zipBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `odyssey_suara_terpilih_${addedCount}mp3.zip`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
        }

        setVoiceBulkConfirm(null);
        setSelectedIds(new Set());
        emitBulkResult('Unduh MP3 (ZIP)', addedCount, skipped);
      } catch {
        onPushToast?.({
          tone: 'err',
          text: 'Gagal membuat file ZIP MP3 terpilih.',
        });
      } finally {
        setVoiceBulkBusy(false);
      }
    }
  }, [
    approvedIds,
    bulkSpeedValue,
    bulkVoiceCode,
    clips,
    executeGenerationPlan,
    getEffectiveRowSpeed,
    installedIds,
    isRowStale,
    observedAvgSecPerRow,
    onPushToast,
    rows,
    saveNaskahRowsOnce,
    selectedFilteredKalimatRows,
    speeds,
    voiceBulkConfirm,
  ]);

  const pagedCastItems = useMemo(() => {
    const start = (pemeranPage - 1) * pemeranPageSize;
    return filteredCastItems.slice(start, start + pemeranPageSize);
  }, [filteredCastItems, pemeranPage, pemeranPageSize]);

  const pagedTemporaryRows = useMemo(() => {
    const start = (sementaraPage - 1) * sementaraPageSize;
    return temporaryRows.slice(start, start + sementaraPageSize);
  }, [temporaryRows, sementaraPage, sementaraPageSize]);

  const selectedStageStat = useMemo(() => {
    if (stageFilter === 'semua') {
      return {
        label: 'Semua Stage',
        installed: installedIds.size,
        total: rows.length,
      };
    }
    const found = stageStats.find((s) => s.stage === stageFilter);
    return {
      label: formatStageLabel(stageFilter),
      installed: found?.installed ?? 0,
      total: found?.total ?? 0,
    };
  }, [installedIds.size, rows.length, stageFilter, stageStats]);

  const selectedStagePercent =
    selectedStageStat.total > 0
      ? Math.min(100, Math.round((selectedStageStat.installed / selectedStageStat.total) * 100))
      : 0;

  const totalInstalledPercent =
    rows.length > 0 ? Math.min(100, Math.round((installedIds.size / rows.length) * 100)) : 0;

  const stageNavList = useMemo(() => ['semua', ...stageOptions], [stageOptions]);
  const currentStageNavIdx = Math.max(0, stageNavList.indexOf(stageFilter));

  const currentStageTargetCount = useMemo(
    () =>
      stageFilter === 'semua'
        ? filteredRows.length
        : rows.filter((r) => r.stage === stageFilter).length,
    [filteredRows.length, rows, stageFilter]
  );

  const toggleExpandSentence = (id: string) => {
    setExpandedSentenceIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderSentenceStatusBadge = (
    row: NaskahRow,
    clip: GeneratedClip | undefined,
    stale: boolean,
    isApproved: boolean,
    isInstalled: boolean,
    isTemp: boolean
  ) => {
    if (stale) {
      return <AdminStatusLabel tone="danger">Perlu ulang</AdminStatusLabel>;
    }
    if (clip?.needsReview) {
      return (
        <AdminStatusLabel tone="warning">
          <Ear className="h-3.5 w-3.5" />
          <span>Perlu didengar</span>
        </AdminStatusLabel>
      );
    }
    if (isInstalled) {
      return <AdminStatusLabel tone="success">Terpasang</AdminStatusLabel>;
    }
    if (isApproved) {
      return <AdminStatusLabel tone="success">Disetujui</AdminStatusLabel>;
    }
    if (clip) {
      return <AdminStatusLabel tone="gold">Dibuat</AdminStatusLabel>;
    }
    if (isTemp) {
      return <AdminStatusLabel tone="warning">Sementara</AdminStatusLabel>;
    }
    return <AdminStatusLabel tone="neutral">Belum dibuat</AdminStatusLabel>;
  };

  const renderSentenceDetailPanel = (
    row: NaskahRow,
    clip: GeneratedClip | undefined,
    stale: boolean,
    isTemp: boolean,
    hasConflict: boolean,
    rowSpeed: number
  ) => (
    <div className="space-y-3 border-t border-slate-800 pt-3 text-xs">
      <div>
        <label
          htmlFor={`teks-baca-${row.id_audio}`}
          className="mb-1 block font-bold text-amber-200"
        >
          Teks Pengucapan (teks_baca · subtitle asli di game tetap utuh)
        </label>
        <textarea
          id={`teks-baca-${row.id_audio}`}
          rows={2}
          value={row.teks_baca}
          onChange={(e) => {
            const val = e.target.value;
            setRows((prev) =>
              prev.map((item) =>
                item.id_audio === row.id_audio ? { ...item, teks_baca: val } : item
              )
            );
            recordNaskahRowDraft(row.id_audio, { teks_baca: val });
            setEditedRowIds((prev) => new Set(prev).add(row.id_audio));
            setDirtyCsv(true);
          }}
          className={ADMIN_TEXTAREA_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor={`voice-code-${row.id_audio}`}
            className="mb-1 block font-bold text-slate-200"
          >
            Kode Suara ({row.nama_karakter})
          </label>
          <select
            id={`voice-code-${row.id_audio}`}
            value={row.kode_suara}
            onChange={(e) => {
              const nextCode = e.target.value as SupertonicVoiceCode;
              const pemeran = cariPemeranSuara(row.nama_karakter);
              if (pemeran) {
                handleUpdateCastMember(pemeran, { kodeSuara: nextCode });
              } else {
                setRows((prev) =>
                  prev.map((item) =>
                    item.id_audio === row.id_audio ? { ...item, kode_suara: nextCode } : item
                  )
                );
                recordNaskahRowDraft(row.id_audio, { kode_suara: nextCode });
                setEditedRowIds((prev) => new Set(prev).add(row.id_audio));
                setDirtyCsv(true);
              }
            }}
            className={`${ADMIN_SELECT_CLASS} font-mono font-bold ${
              hasConflict ? 'border-rose-400 bg-rose-950 text-rose-100' : ''
            }`}
          >
            {VOICE_CODES.map((code) => (
              <option key={code} value={code} className="bg-slate-900">
                {code} ({code.startsWith('M') ? 'Laki-laki' : 'Perempuan'})
              </option>
            ))}
          </select>
          {hasConflict && (
            <p className="mt-1 text-xs font-semibold text-rose-300">
              Kode suara karakter ini belum seragam di semua kalimat.
            </p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor={`speed-${row.id_audio}`} className="font-bold text-slate-200">
              Kecepatan Bicara
            </label>
            <span className="font-mono font-bold text-amber-300">{rowSpeed.toFixed(2)}×</span>
          </div>
          <div className="flex min-h-[44px] lg:min-h-[40px] items-center rounded-xl border border-slate-700 bg-slate-950 px-3">
            <input
              id={`speed-${row.id_audio}`}
              aria-label={`Kecepatan bicara untuk ${row.id_audio}`}
              type="range"
              min={0.8}
              max={1.3}
              step={0.05}
              value={rowSpeed}
              onChange={(e) => {
                setSpeeds((prev) => ({
                  ...prev,
                  [row.id_audio]: Number(e.target.value),
                }));
                setEditedRowIds((prev) => new Set(prev).add(row.id_audio));
              }}
              className={`h-2 w-full cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
            />
          </div>
        </div>

        <div className="flex flex-col justify-end gap-2">
          <AdminButton
            variant="secondary"
            onClick={() => {
              const nextCatatan = isTemp ? '' : 'REKAM_MANUSIA';
              setRows((prev) =>
                prev.map((item) =>
                  item.id_audio === row.id_audio ? { ...item, catatan: nextCatatan } : item
                )
              );
              recordNaskahRowDraft(row.id_audio, { catatan: nextCatatan });
              setDirtyCsv(true);
            }}
          >
            {isTemp ? 'Lepas tanda REKAM_MANUSIA' : 'Tandai REKAM_MANUSIA'}
          </AdminButton>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-amber-200">{row.id_audio}.mp3</span>
          <span>·</span>
          <span>{formatStageLabel(row.stage)}</span>
          <span>·</span>
          <span>Emosi: {row.emosi}</span>
          {clip && (
            <>
              <span>·</span>
              <span className="font-mono">
                {clip.voiceCode} · {formatBytes(clip.sizeBytes)} · {clip.durationSec.toFixed(1)} dtk
                · peak {clip.peakLevel.toFixed(2)}
              </span>
            </>
          )}
        </div>

        {clip && !stale && (
          <AdminButton
            variant="secondary"
            disabled={installing}
            onClick={() => void installClipsToProject([row.id_audio])}
          >
            <FolderUp className="h-4 w-4" />
            <span>Pasang File Ini</span>
          </AdminButton>
        )}
      </div>

      {clip?.needsReview && clip.reviewReasons.length > 0 && (
        <div className="rounded-xl border border-amber-400/50 bg-amber-950/45 px-3 py-2 text-xs font-semibold text-amber-200">
          Catatan pemeriksaan audio: {clip.reviewReasons.join(' · ')}
        </div>
      )}

      {stale && (
        <div className="rounded-xl border border-rose-500/50 bg-rose-950/50 px-3 py-2 text-xs font-semibold text-rose-200">
          {(() => {
            const info = getAudioRegenInfo(row.id_audio);
            return info
              ? formatAudioRegenTooltip(info)
              : 'Teks pengucapan, kode suara, atau kecepatan berubah sehingga MP3 perlu dibuat ulang.';
          })()}
        </div>
      )}

      {isTemp && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-950/35 px-3 py-2 text-xs text-amber-200">
          Suara AI sementara. Nanti bisa diganti rekaman asli.
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070E1A] pb-24 text-slate-100">
      {/* Standalone dev header (hidden when embedded in AdminDashboard) */}
      {!embeddedInAdmin && (
        <header className="sticky top-0 z-30 border-b border-amber-400/25 bg-[#0A1324]/95 px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AdminButton
                variant="secondary"
                onClick={() => {
                  stopPreviewAudio();
                  onBack();
                }}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Kembali ke Game</span>
              </AdminButton>
              <h2 className="font-display text-lg font-black text-amber-300">
                Studio Suara &amp; Pemeran
              </h2>
            </div>
          </div>
        </header>
      )}

      <main className="mx-auto max-w-[1440px] space-y-5 p-4 sm:p-6">
        {/* Hidden file input for ZIP Restore */}
        <input
          ref={zipRestoreInputRef}
          type="file"
          aria-label="Pilih file ZIP cadangan suara"
          accept=".zip,application/zip"
          className="sr-only"
          onChange={(ev) => {
            const file = ev.target.files?.[0];
            ev.target.value = '';
            if (file) void handleRestoreFromZip(file);
          }}
        />

        {/* Interrupted Session Recovery Banner */}
        {interruptedBanner && !batchRunning && (
          <AdminCard accent="warning" className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm font-extrabold text-amber-200">
                Proses sebelumnya berhenti di tengah jalan ({interruptedBanner.label})
              </div>
              <p className="text-xs text-slate-200">
                {generatedCount} MP3 yang sudah selesai tetap aman di browser. Muat model lalu
                lanjutkan pembuatan — kalimat yang sudah selesai otomatis dilewati.
              </p>
            </div>
            <AdminButton
              variant="secondary"
              onClick={() => {
                saveInterruptedSession(null);
                setInterruptedBanner(null);
              }}
            >
              Tutup Info
            </AdminButton>
          </AdminCard>
        )}

        {/* ================= 1. ALUR 5 LANGKAH + PENGATURAN LANJUTAN ================= */}
        <AdminCard className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-amber-200 sm:text-lg">
                Alur Kerja Suara Karakter (5 Langkah)
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                🎤 Buat suara → setujui → pasang ke game.
              </p>
            </div>

            <AdminButton
              variant="secondary"
              aria-expanded={advancedOpen}
              onClick={() => setAdvancedOpen((v) => !v)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Pengaturan lanjutan</span>
              {advancedOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </AdminButton>
          </div>

          {/* 5 Step Workflow Strip */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {/* Step 1: Siapkan Model */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-700/80 bg-[#081121] p-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-200">1. Siapkan model</span>
                  <AdminStatusLabel
                    tone={backend ? 'success' : modelCached ? 'gold' : 'neutral'}
                  >
                    {backend
                      ? backend === 'webgpu'
                        ? 'WebGPU'
                        : 'WASM'
                      : modelCached
                        ? 'Cache'
                        : 'Belum'}
                  </AdminStatusLabel>
                </div>
                <p className="text-xs text-slate-300">
                  {backend
                    ? 'Model siap dipakai.'
                    : modelCached
                      ? 'Model tersimpan di cache browser.'
                      : 'Unduh model (~398 MB) sekali saja.'}
                </p>
              </div>
              <AdminButton
                variant={backend ? 'secondary' : 'primary'}
                fullWidth
                disabled={modelLoading}
                onClick={handleLoadModel}
              >
                {modelLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Cpu className="h-4 w-4" />
                )}
                <span>
                  {backend
                    ? 'Muat Ulang'
                    : modelCached
                      ? 'Muat dari Cache'
                      : 'Muat Model'}
                </span>
              </AdminButton>
            </div>

            {/* Step 2: Buat Suara */}
            <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-700/80 bg-[#081121] p-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-200">2. Buat suara</span>
                  <AdminStatusLabel tone={generatedCount > 0 ? 'gold' : 'neutral'}>
                    {generatedCount}/{rows.length}
                  </AdminStatusLabel>
                </div>
                <p className="text-xs text-slate-300">
                  Hasil MP3 disimpan otomatis di browser.
                </p>
              </div>
              <AdminButton
                variant="secondary"
                fullWidth
                disabled={!backend || batchRunning || filteredRows.length === 0}
                disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                onClick={handlePrepareFilteredBatch}
              >
                <Volume2 className="h-4 w-4" />
                <span>Buat Filter ({filteredRows.length})</span>
              </AdminButton>
            </div>

            {/* Step 3: Dengarkan dan Setujui */}
            <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-700/80 bg-[#081121] p-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-200">
                    3. Dengarkan &amp; setujui
                  </span>
                  <AdminStatusLabel tone={approvedReadyCount > 0 ? 'success' : 'neutral'}>
                    {approvedReadyCount} siap
                  </AdminStatusLabel>
                </div>
                <p className="text-xs text-slate-300">
                  {needsReviewCount > 0
                    ? `${needsReviewCount} kalimat perlu didengar dulu.`
                    : 'Putar dan setujui suara yang sudah pas.'}
                </p>
              </div>
              <AdminButton
                variant="secondary"
                fullWidth
                disabled={rows.length === 0}
                onClick={handleRequestApproveCurrentStage}
              >
                <Check className="h-4 w-4" />
                <span>Setujui Stage ({currentStageTargetCount})</span>
              </AdminButton>
            </div>

            {/* Step 4: Pasang ke Game */}
            <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-700/80 bg-[#081121] p-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-200">4. Pasang ke game</span>
                  <AdminStatusLabel
                    tone={
                      installedIds.size > 0 && installedIds.size === rows.length
                        ? 'success'
                        : installedIds.size > 0
                          ? 'gold'
                          : 'neutral'
                    }
                  >
                    {installedIds.size}/{rows.length}
                  </AdminStatusLabel>
                </div>
                <p className="text-xs text-slate-300">
                  Memasang suara yang disetujui untuk siswa.
                </p>
              </div>
              <AdminButton
                variant={approvedReadyCount > 0 ? 'primary' : 'secondary'}
                fullWidth
                disabled={installing || approvedReadyCount === 0}
                disabledReason="Setujui minimal 1 suara pada Langkah 3 terlebih dahulu"
                onClick={handleInstallApprovedToProject}
              >
                {installing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FolderUp className="h-4 w-4" />
                )}
                <span>Pasang ({approvedReadyCount})</span>
              </AdminButton>
            </div>

            {/* Step 5: Unduh Cadangan */}
            <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-700/80 bg-[#081121] p-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-200">5. Unduh cadangan</span>
                  <AdminStatusLabel tone="neutral">ZIP</AdminStatusLabel>
                </div>
                <p className="text-xs text-slate-300">
                  Simpan atau pulihkan naskah &amp; MP3 lewat ZIP.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <AdminButton
                  variant="secondary"
                  disabled={zipBuilding || rows.length === 0}
                  onClick={handleDownloadAllZip}
                  className="px-2"
                >
                  {zipBuilding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>Unduh</span>
                </AdminButton>
                <AdminButton
                  variant="secondary"
                  disabled={zipRestoring || installing}
                  onClick={() => zipRestoreInputRef.current?.click()}
                  className="px-2"
                >
                  {zipRestoring ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>Pulihkan</span>
                </AdminButton>
              </div>
            </div>
          </div>

          {/* Model loading progress & error */}
          {modelProgress && (
            <div className="space-y-1.5 rounded-xl border border-slate-700/80 bg-[#081121] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-amber-200">
                  {modelProgress.phase === 'downloading'
                    ? `${modelProgress.fromCache ? 'Membaca cache' : 'Mengunduh'} (${modelProgress.fileIndex}/${modelProgress.fileTotal}): ${modelProgress.fileName}`
                    : modelProgress.phase === 'initializing'
                      ? `Menyiapkan sesi ONNX (${modelProgress.fileIndex}/${modelProgress.fileTotal}): ${modelProgress.fileName}`
                      : `Model siap dipakai dengan ${modelProgress.backend?.toUpperCase()} · Bahasa terkunci: id`}
                </span>
                <span className="font-mono font-bold text-white">
                  {formatBytes(modelProgress.overallLoadedBytes)} /{' '}
                  {formatBytes(modelProgress.overallTotalBytes)} ({overallPercent}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-150"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>
          )}

          {modelError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/50 bg-rose-950/75 px-3.5 py-2.5 text-xs font-semibold text-rose-200"
            >
              {modelError}
            </div>
          )}

          {/* Pengaturan Lanjutan (Tertutup secara bawaan) */}
          {advancedOpen && (
            <div className="space-y-3 rounded-xl border border-slate-700/80 bg-[#081121] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-white">Pengaturan Lanjutan</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Model Supertonic 3 (HuggingFace commit aafc6e32) · MP3 mono 64 kbps ·
                    Normalisasi puncak 0.90 · Bahasa terkunci: id.
                    {restoredFromDbCount > 0 && (
                      <span> · {generatedCount} MP3 tersimpan di IndexedDB.</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="voice-denoising-steps"
                    className="mb-1 block font-bold text-slate-200"
                  >
                    Langkah Denoising
                  </label>
                  <select
                    id="voice-denoising-steps"
                    value={totalSteps}
                    onChange={(e) => setTotalSteps(Number(e.target.value))}
                    className={ADMIN_SELECT_CLASS}
                  >
                    {[3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={n} className="bg-slate-900">
                        {n} langkah
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200">
                  <input
                    type="checkbox"
                    checked={forceRegenerateAll}
                    onChange={(e) => setForceRegenerateAll(e.target.checked)}
                    disabled={batchRunning}
                    className="h-4 w-4 accent-amber-400"
                  />
                  <span>Buat ulang semuanya</span>
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200">
                  <input
                    type="checkbox"
                    checked={includeTempInBatch}
                    onChange={(e) => setIncludeTempInBatch(e.target.checked)}
                    disabled={batchRunning}
                    className="h-4 w-4 accent-amber-400"
                  />
                  <span>Sertakan SEMENTARA</span>
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200">
                  <input
                    type="checkbox"
                    checked={zipOnlyApproved}
                    onChange={(e) => setZipOnlyApproved(e.target.checked)}
                    className="h-4 w-4 accent-amber-400"
                  />
                  <span>ZIP hanya Disetujui</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <AdminButton
                  variant="secondary"
                  onClick={handleTest3Stage1}
                  disabled={!backend || batchRunning}
                  disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Uji 3 Kalimat Stage 1</span>
                </AdminButton>

                {modelCached && (
                  <AdminButton
                    variant="danger"
                    disabled={modelLoading}
                    onClick={() => setConfirmClearTarget('cache')}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Hapus Cache Model</span>
                  </AdminButton>
                )}

                {generatedCount > 0 && (
                  <AdminButton
                    variant="danger"
                    disabled={batchRunning}
                    onClick={() => setConfirmClearTarget('clips')}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Bersihkan Klip Browser ({generatedCount})</span>
                  </AdminButton>
                )}
              </div>

              {benchmarkResults.length > 0 && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-950/25 p-3 space-y-2">
                  <div className="font-extrabold text-amber-200">
                    Hasil Uji 3 Kalimat Stage 1 ({backend?.toUpperCase()})
                  </div>
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                    {benchmarkResults.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-700 bg-[#0A1324] p-3 space-y-2"
                      >
                        <div className="font-mono font-bold text-amber-200">{b.id}.mp3</div>
                        <p className="line-clamp-2 text-xs text-slate-300">{b.text}</p>
                        <div className="flex items-center justify-between font-mono text-xs text-emerald-300">
                          <span>{(b.genTimeMs / 1000).toFixed(2)} dtk</span>
                          <span>{formatBytes(b.sizeBytes)}</span>
                          <span>peak {b.peakLevel.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-400">
                            Durasi: {b.durationSec.toFixed(2)} dtk
                          </span>
                          <AdminButton variant="secondary" onClick={() => handlePlayClip(b.id)}>
                            <Play className="h-3.5 w-3.5" />
                            <span>{playingId === b.id ? 'Stop' : 'Putar'}</span>
                          </AdminButton>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </AdminCard>

        {/* ================= 2. PEMILIH STAGE TUNGGAL + BILAH KEMAJUAN ================= */}
        <AdminCard className="space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <label
                htmlFor="voice-unified-stage-select"
                className="text-sm font-extrabold text-amber-200 shrink-0"
              >
                Pilih Stage:
              </label>
              <div className="flex flex-1 items-center gap-1.5 min-w-[240px] max-w-md">
                <AdminButton
                  variant="secondary"
                  aria-label="Stage sebelumnya"
                  disabled={currentStageNavIdx <= 0}
                  disabledReason="Sudah di pilihan pertama"
                  onClick={() => {
                    const prev = stageNavList[Math.max(0, currentStageNavIdx - 1)];
                    setStageFilter(prev);
                    setActiveTab('kalimat');
                  }}
                  className="px-2.5 shrink-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </AdminButton>

                <select
                  id="voice-unified-stage-select"
                  value={stageFilter}
                  onChange={(e) => {
                    setStageFilter(e.target.value);
                    setActiveTab('kalimat');
                  }}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">
                    Semua Stage ({installedIds.size}/{rows.length} terpasang)
                  </option>
                  {stageOptions.map((st) => {
                    const stat = stageStats.find((s) => s.stage === st);
                    return (
                      <option key={st} value={st}>
                        {formatStageLabel(st)} ({stat?.installed ?? 0}/{stat?.total ?? 0} terpasang)
                      </option>
                    );
                  })}
                </select>

                <AdminButton
                  variant="secondary"
                  aria-label="Stage berikutnya"
                  disabled={currentStageNavIdx >= stageNavList.length - 1}
                  disabledReason="Sudah di pilihan terakhir"
                  onClick={() => {
                    const next =
                      stageNavList[Math.min(stageNavList.length - 1, currentStageNavIdx + 1)];
                    setStageFilter(next);
                    setActiveTab('kalimat');
                  }}
                  className="px-2.5 shrink-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </AdminButton>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <AdminStatusLabel tone="success">
                Total terpasang: {installedIds.size}/{rows.length} ({totalInstalledPercent}%)
              </AdminStatusLabel>
              <AdminButton variant="secondary" onClick={() => void refreshInstalledIndex()}>
                <RefreshCw className="h-4 w-4" />
                <span>Segarkan Status</span>
              </AdminButton>
            </div>
          </div>

          {/* Bilah Kemajuan Stage Terpilih */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-200">
                Kemajuan MP3 terpasang — {selectedStageStat.label}
              </span>
              <span className="font-mono font-bold text-amber-300">
                {selectedStageStat.installed}/{selectedStageStat.total} file ({selectedStagePercent}
                %)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-200"
                style={{ width: `${selectedStagePercent}%` }}
              />
            </div>
          </div>

          {/* Chunked Install Progress Bar & Partial Failure Retry */}
          {(installing || installProgress) && (
            <div className="space-y-1.5 rounded-xl border border-emerald-400/35 bg-[#07131E] p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-emerald-200">
                  {installing
                    ? `Memasang ke proyek (kiriman ${installProgress?.batchIndex ?? 0}/${installProgress?.batchTotal ?? 0}, maks ${MAX_INSTALL_BATCH_SIZE} file/kiriman)...`
                    : `Pemasangan selesai: ${installProgress?.installedCount ?? 0} berhasil, ${installProgress?.failedCount ?? 0} gagal.`}
                </span>
                <span className="font-mono font-bold text-white">
                  {installProgress?.processedFiles ?? 0}/{installProgress?.totalFiles ?? 0} file (
                  {installPercent}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-150"
                  style={{ width: `${installPercent}%` }}
                />
              </div>
            </div>
          )}

          {failedInstalls.length > 0 && !installing && (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-3 text-xs text-rose-100 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-rose-200">
                  {failedInstalls.length} file gagal dipasang (file lain yang berhasil tetap
                  tersimpan):
                </span>
                <AdminButton variant="primary" onClick={handleRetryFailedInstalls}>
                  <RotateCcw className="h-4 w-4" />
                  <span>Ulangi Pasang ({failedInstalls.length})</span>
                </AdminButton>
              </div>
              <ul className="max-h-24 list-disc space-y-0.5 overflow-y-auto pl-4 font-mono text-xs text-rose-200/90">
                {failedInstalls.map((f) => (
                  <li key={f.id_audio}>
                    {f.id_audio}: {f.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </AdminCard>

        {/* Character Voice Consistency Warning */}
        {voiceConflicts.length > 0 && (
          <AdminCard accent="warning" className="border-rose-400/70 bg-rose-950/40 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div className="flex-1 space-y-2">
                <h3 className="text-sm font-extrabold text-amber-200">
                  Peringatan Konsistensi Suara Karakter ({voiceConflicts.length} karakter tidak
                  seragam)
                </h3>
                <p className="text-xs text-rose-100">
                  Satu karakter = satu suara.
                </p>
                <div className="flex flex-wrap gap-2">
                  {voiceConflicts.map((c) => (
                    <div
                      key={c.character}
                      className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-400/50 bg-[#250B14] px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-white">{c.character}</span>
                      <span className="font-mono text-amber-300">({c.codes.join(' vs ')})</span>
                      {c.codes.map((code) => (
                        <AdminButton
                          key={code}
                          variant="primary"
                          onClick={() => handleUnifyCharacterVoice(c.character, code)}
                        >
                          Samakan ke {code}
                        </AdminButton>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </AdminCard>
        )}

        {/* Studio Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div role="tablist" aria-label="Bagian Suara Karakter" className="flex flex-wrap gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'kalimat'}
              onClick={() => setActiveTab('kalimat')}
              className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                activeTab === 'kalimat'
                  ? 'border-amber-300/80 bg-amber-400 text-slate-950'
                  : 'border-slate-700 bg-[#0D182B] text-slate-200 hover:border-amber-400/60 hover:text-white'
              }`}
            >
              <Volume2 className="h-4 w-4" />
              <span>Daftar Kalimat ({rows.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pemeran'}
              onClick={() => setActiveTab('pemeran')}
              className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                activeTab === 'pemeran'
                  ? 'border-amber-300/80 bg-amber-400 text-slate-950'
                  : 'border-slate-700 bg-[#0D182B] text-slate-200 hover:border-amber-400/60 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Pemeran ({castItems.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sementara'}
              onClick={() => setActiveTab('sementara')}
              className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                activeTab === 'sementara'
                  ? 'border-amber-300/80 bg-amber-400 text-slate-950'
                  : 'border-slate-700 bg-[#0D182B] text-slate-200 hover:border-amber-400/60 hover:text-white'
              }`}
            >
              <Mic className="h-4 w-4" />
              <span>Suara Sementara ({tempCount})</span>
            </button>
          </div>

          {(batchStatus || saveMessage) && (
            <div className="rounded-xl border border-amber-400/35 bg-[#0D192E] px-3.5 py-2 text-xs font-semibold text-amber-100">
              {batchStatus || saveMessage}
            </div>
          )}
        </div>

        {/* ==================== TAB 1: DAFTAR KALIMAT ==================== */}
        {activeTab === 'kalimat' && (
          <div className="space-y-4">
            <AdminCard className="space-y-4">
              {/* Filter Status & Pencarian (Stage dipilih melalui Pemilih Stage tunggal di atas) */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label
                    htmlFor="voice-status-filter"
                    className="mb-1 block text-xs font-bold text-slate-200"
                  >
                    Filter Status
                  </label>
                  <select
                    id="voice-status-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="semua">Semua Status ({filteredRows.length})</option>
                    <option value="utama">Kalimat Utama (Non-SEMENTARA)</option>
                    <option value="sementara">SEMENTARA (REKAM_MANUSIA)</option>
                    <option value="sudah_dibuat">Sudah Dibuat MP3</option>
                    <option value="belum_dibuat">Belum Dibuat MP3</option>
                    <option value="perlu_didengar">Perlu Didengar ({needsReviewCount})</option>
                    <option value="perlu_ulang">Perlu Dibuat Ulang ({needsRegenCount})</option>
                    <option value="disetujui">Sudah Disetujui</option>
                    <option value="terpasang">Sudah Terpasang di Proyek</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label
                    htmlFor="voice-search-input"
                    className="mb-1 block text-xs font-bold text-slate-200"
                  >
                    Cari Kalimat
                  </label>
                  <input
                    id="voice-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari karakter, kode suara, teks kalimat, atau ID audio..."
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Aksi Massal (berlaku untuk seluruh hasil filter, bukan hanya halaman aktif) */}
              <div className="space-y-2.5 rounded-xl border border-slate-700/80 bg-[#081121] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-200">
                    Aksi semua hasil filter:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <AdminStatusLabel tone="neutral">
                      Hasil filter: {filteredRows.length}
                    </AdminStatusLabel>
                    <AdminStatusLabel tone="gold">MP3: {generatedCount}</AdminStatusLabel>
                    {needsReviewCount > 0 && (
                      <AdminStatusLabel tone="warning">
                        Perlu didengar: {needsReviewCount}
                      </AdminStatusLabel>
                    )}
                    {needsRegenCount > 0 && (
                      <AdminStatusLabel tone="danger">
                        Perlu ulang: {needsRegenCount}
                      </AdminStatusLabel>
                    )}
                    <AdminStatusLabel tone="success">
                      Disetujui: {approvedIds.size}
                    </AdminStatusLabel>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <AdminButton
                    variant="primary"
                    onClick={handlePrepareFilteredBatch}
                    disabled={!backend || batchRunning || filteredRows.length === 0}
                    disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>Buat Semua Filter ({filteredRows.length})</span>
                  </AdminButton>

                  <AdminButton
                    variant="secondary"
                    onClick={handlePrepareAllStages}
                    disabled={!backend || batchRunning || rows.length === 0}
                    disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                  >
                    <Layers className="h-4 w-4" />
                    <span>Buat Semua Stage ({rows.length})</span>
                  </AdminButton>

                  {failedGenerations.length > 0 && !batchRunning && (
                    <AdminButton
                      variant="primary"
                      onClick={handleRetryFailedGenerations}
                      disabled={!backend}
                      disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Ulangi yang Gagal ({failedGenerations.length})</span>
                    </AdminButton>
                  )}
                </div>
              </div>

              {/* Pre-Run Confirmation Banner */}
              {pendingGenPlan && !batchRunning && (
                <div className="rounded-xl border border-amber-400/60 bg-amber-950/35 p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-sm font-extrabold text-amber-200">
                        Siap menjalankan: {pendingGenPlan.label}
                      </div>
                      <p className="text-slate-100">
                        Akan dibuat:{' '}
                        <strong className="font-mono text-amber-300">
                          {pendingGenPlan.toGenerate.length} kalimat
                        </strong>{' '}
                        · Dilewati (MP3 sudah ada &amp; sesuai):{' '}
                        <strong className="font-mono text-emerald-300">
                          {pendingGenPlan.skippedCount} kalimat
                        </strong>{' '}
                        · Perkiraan waktu:{' '}
                        <strong className="font-mono text-white">
                          {formatEtaIndonesian(pendingGenPlan.estimatedSec)}
                        </strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <AdminButton
                        variant="primary"
                        onClick={() => void executeGenerationPlan(pendingGenPlan)}
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>Mulai Buat ({pendingGenPlan.toGenerate.length})</span>
                      </AdminButton>
                      <AdminButton variant="secondary" onClick={() => setPendingGenPlan(null)}>
                        Batal
                      </AdminButton>
                    </div>
                  </div>
                </div>
              )}

              {/* Active Bulk Generation Progress */}
              {batchRunning && batchProgress && (
                <div className="space-y-2.5 rounded-xl border border-emerald-400/50 bg-[#071525] p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-emerald-300">
                          {batchPaused ? 'DIJEDA' : 'SEDANG MEMBUAT'}: {batchLabel}
                        </span>
                        {batchProgress.currentRow && (
                          <AdminStatusLabel tone="gold">
                            {formatStageLabel(batchProgress.currentRow.stage)} ·{' '}
                            {batchProgress.currentRow.id_audio}
                          </AdminStatusLabel>
                        )}
                        {batchProgress.retrying && (
                          <AdminStatusLabel tone="warning">Mencoba ulang 1×...</AdminStatusLabel>
                        )}
                        {wakeLockActive && (
                          <AdminStatusLabel tone="success">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>Layar tetap menyala</span>
                          </AdminStatusLabel>
                        )}
                      </div>
                      <div className="font-mono text-xs text-slate-300">
                        Kemajuan: {batchProgress.completed}/{batchProgress.total} ({batchPercent}%)
                        · Berhasil: {batchProgress.succeeded} · Gagal: {batchProgress.failedCount} ·
                        Sisa waktu:{' '}
                        <strong className="text-amber-200">
                          {batchPaused ? 'Dijeda' : formatEtaIndonesian(batchProgress.etaSec)}
                        </strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!batchPaused ? (
                        <AdminButton variant="secondary" onClick={handlePauseBatch}>
                          <Pause className="h-4 w-4" />
                          <span>Jeda</span>
                        </AdminButton>
                      ) : (
                        <AdminButton variant="primary" onClick={handleResumeBatch}>
                          <Play className="h-4 w-4 fill-current" />
                          <span>Lanjutkan</span>
                        </AdminButton>
                      )}
                      <AdminButton variant="danger" onClick={handleStopBatch}>
                        <Square className="h-4 w-4 fill-current" />
                        <span>Hentikan</span>
                      </AdminButton>
                    </div>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-150 ${
                        batchPaused ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${batchPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Failed Generation Log */}
              {failedGenerations.length > 0 && !batchRunning && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-400/50 bg-rose-950/45 p-3 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-rose-200">
                      Catatan Kalimat Gagal ({failedGenerations.length} — sudah dicoba ulang 1×):
                    </span>
                    <div className="flex items-center gap-2">
                      <AdminButton
                        variant="primary"
                        disabled={!backend}
                        disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                        onClick={handleRetryFailedGenerations}
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Ulangi yang Gagal</span>
                      </AdminButton>
                      <AdminButton variant="secondary" onClick={() => setFailedGenerations([])}>
                        Bersihkan Catatan
                      </AdminButton>
                    </div>
                  </div>
                  <ul className="max-h-24 list-disc space-y-0.5 overflow-y-auto pl-4 font-mono text-xs text-rose-100/90">
                    {failedGenerations.map((f) => (
                      <li key={f.id_audio}>
                        {f.id_audio} ({f.nama_karakter}): {f.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {approvalFeedback && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/45 px-3.5 py-2.5 text-xs font-semibold text-emerald-100">
                  <span>{approvalFeedback}</span>
                  <AdminButton variant="secondary" onClick={() => setApprovalFeedback(null)}>
                    Tutup
                  </AdminButton>
                </div>
              )}

              {/* Daftar Kalimat Ringkas (Tabel Sticky Header Desktop + Kartu Mobile) */}
              {loadingCsv ? (
                <div className="py-12 text-center text-sm text-slate-300">
                  Memuat public/audio/naskah.csv...
                </div>
              ) : csvError ? (
                <div role="alert" className="p-6 text-center text-sm text-rose-300">
                  {csvError}
                </div>
              ) : pagedKalimatRows.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#081121] px-4 py-10 text-center text-sm text-slate-300">
                  Tidak ada kalimat yang cocok dengan filter saat ini.
                </div>
              ) : (
                <>
                  <AdminSelectAllBanner
                    currentPageCount={pagedKalimatRows.length}
                    allOnPageSelected={allKalimatOnPageSelected}
                    selectedCount={selectedIds.size}
                    totalFilteredCount={filteredRows.length}
                    itemLabel="kalimat"
                    onSelectAllFiltered={handleSelectAllFilteredKalimat}
                    onClearSelection={() => setSelectedIds(new Set())}
                    onLimitExceeded={(total) =>
                      onPushToast?.({
                        tone: 'err',
                        text: `Terdapat ${total} kalimat hasil filter (batas maksimal ${MAX_BULK_ITEMS}). Persempit filter stage atau status terlebih dahulu.`,
                      })
                    }
                  />

                  {/* Desktop (md+): Baris ringkas expandable */}
                  <div className="hidden md:block max-h-[68vh] overflow-auto rounded-xl border border-slate-700/80">
                    <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
                      <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                        <tr>
                          <th className="w-11 px-3 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={allKalimatOnPageSelected}
                              onChange={handleToggleSelectAllKalimatPage}
                              aria-label="Pilih semua di halaman ini"
                              className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                            />
                          </th>
                          <th className="w-44 px-3 py-3 font-bold">Karakter &amp; Kode</th>
                          <th className="px-3 py-3 font-bold">Teks Kalimat</th>
                          <th className="w-36 px-3 py-3 font-bold">Status</th>
                          <th className="w-[340px] px-3 py-3 text-right font-bold">
                            Putar · Buat · Setujui
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 bg-[#081121]">
                        {pagedKalimatRows.map((row) => {
                          const isTemp = isRowHumanRecorded(row);
                          const clip = clips[row.id_audio];
                          const stale = isRowStale(row);
                          const isGen = generatingId === row.id_audio;
                          const isPlaying = playingId === row.id_audio;
                          const isApproved = approvedIds.has(row.id_audio);
                          const isInstalled = installedIds.has(row.id_audio);
                          const isSelected = selectedIds.has(row.id_audio);
                          const hasConflict = conflictCharSet.has(
                            row.nama_karakter.trim().toLowerCase()
                          );
                          const rowSpeed = getEffectiveRowSpeed(row);
                          const isExpanded = Boolean(expandedSentenceIds[row.id_audio]);

                          return (
                            <React.Fragment key={row.id_audio}>
                              <tr
                                onClick={() => toggleExpandSentence(row.id_audio)}
                                className={`cursor-pointer transition ${
                                  isExpanded
                                    ? 'bg-slate-900/90'
                                    : stale
                                      ? 'bg-rose-950/20 hover:bg-rose-950/30'
                                      : clip?.needsReview
                                        ? 'bg-amber-950/20 hover:bg-amber-950/30'
                                        : 'hover:bg-slate-900/60'
                                }`}
                              >
                                <td
                                  className="px-3 py-2.5 text-center"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => handleToggleRowSelected(row.id_audio)}
                                    aria-label={`Pilih ${row.id_audio}`}
                                    className="h-4 w-4 cursor-pointer accent-amber-400"
                                  />
                                </td>

                                <td className="px-3 py-2.5">
                                  <div className="font-bold text-white">{row.nama_karakter}</div>
                                  <div className="mt-0.5 flex items-center gap-1.5 text-xs">
                                    <span
                                      className={`font-mono font-bold ${
                                        hasConflict ? 'text-rose-300' : 'text-amber-300'
                                      }`}
                                    >
                                      {row.kode_suara}
                                    </span>
                                    <span className="text-slate-400">
                                      · {formatStageLabel(row.stage)}
                                    </span>
                                  </div>
                                </td>

                                <td className="px-3 py-2.5">
                                  <p className="line-clamp-2 text-sm text-slate-100 leading-snug">
                                    {row.teks}
                                  </p>
                                </td>

                                <td className="whitespace-nowrap px-3 py-2.5">
                                  {renderSentenceStatusBadge(
                                    row,
                                    clip,
                                    stale,
                                    isApproved,
                                    isInstalled,
                                    isTemp
                                  )}
                                </td>

                                <td
                                  className="whitespace-nowrap px-3 py-2 text-right"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="inline-flex items-center gap-1.5">
                                    <AdminButton
                                      variant={isPlaying ? 'danger' : 'secondary'}
                                      disabled={!clip && !isInstalled}
                                      disabledReason="Suara belum dibuat atau terpasang"
                                      onClick={() => handlePlayClip(row.id_audio)}
                                      className="px-2.5"
                                    >
                                      {isPlaying ? (
                                        <Square className="h-4 w-4 fill-current" />
                                      ) : (
                                        <Play className="h-4 w-4" />
                                      )}
                                      <span>{isPlaying ? 'Stop' : 'Putar'}</span>
                                    </AdminButton>

                                    <AdminButton
                                      variant="secondary"
                                      disabled={!backend || isGen || batchRunning}
                                      disabledReason={
                                        !backend ? 'Muat model terlebih dahulu' : undefined
                                      }
                                      onClick={() => {
                                        void generateRowClip(row).catch((err) => {
                                          const msg =
                                            err instanceof Error
                                              ? err.message
                                              : `Gagal membuat ${row.id_audio}`;
                                          setBatchStatus(msg);
                                          onPushToast?.({ tone: 'err', text: msg });
                                        });
                                      }}
                                      className="px-2.5"
                                    >
                                      {isGen ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <RefreshCw className="h-4 w-4" />
                                      )}
                                      <span>{stale ? 'Ulang*' : clip ? 'Ulang' : 'Buat'}</span>
                                    </AdminButton>

                                    <AdminButton
                                      variant={isApproved ? 'primary' : 'secondary'}
                                      aria-pressed={isApproved}
                                      disabled={!clip || stale}
                                      disabledReason={
                                        !clip
                                          ? 'Buat suara dulu sebelum menyetujui'
                                          : 'Suara perlu dibuat ulang dulu'
                                      }
                                      onClick={() => {
                                        setApprovedIds((prev) => {
                                          const next = new Set(prev);
                                          if (next.has(row.id_audio)) next.delete(row.id_audio);
                                          else next.add(row.id_audio);
                                          return next;
                                        });
                                      }}
                                      className="px-2.5"
                                    >
                                      {isApproved ? (
                                        <CheckCircle2 className="h-4 w-4" />
                                      ) : (
                                        <Check className="h-4 w-4" />
                                      )}
                                      <span>Setujui</span>
                                    </AdminButton>

                                    <AdminButton
                                      variant="ghost"
                                      aria-expanded={isExpanded}
                                      aria-label={
                                        isExpanded
                                          ? `Tutup detail ${row.id_audio}`
                                          : `Buka detail ${row.id_audio}`
                                      }
                                      onClick={() => toggleExpandSentence(row.id_audio)}
                                      className="px-2"
                                    >
                                      {isExpanded ? (
                                        <ChevronUp className="h-4 w-4 text-amber-300" />
                                      ) : (
                                        <ChevronDown className="h-4 w-4 text-slate-300" />
                                      )}
                                    </AdminButton>
                                  </div>
                                </td>
                              </tr>

                              {isExpanded && (
                                <tr className="bg-[#0B1528]">
                                  <td colSpan={5} className="px-4 py-3.5">
                                    {renderSentenceDetailPanel(
                                      row,
                                      clip,
                                      stale,
                                      isTemp,
                                      hasConflict,
                                      rowSpeed
                                    )}
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile (< md): Kartu Ringkas Expandable */}
                  <div className="space-y-3 md:hidden">
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#081121] px-3 py-2 text-xs font-bold text-slate-200">
                      <input
                        type="checkbox"
                        checked={allKalimatOnPageSelected}
                        onChange={handleToggleSelectAllKalimatPage}
                        aria-label="Pilih semua di halaman ini"
                        className={`h-5 w-5 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                      />
                      <span>Pilih semua di halaman ini ({pagedKalimatRows.length})</span>
                    </label>
                    {pagedKalimatRows.map((row) => {
                      const isTemp = isRowHumanRecorded(row);
                      const clip = clips[row.id_audio];
                      const stale = isRowStale(row);
                      const isGen = generatingId === row.id_audio;
                      const isPlaying = playingId === row.id_audio;
                      const isApproved = approvedIds.has(row.id_audio);
                      const isInstalled = installedIds.has(row.id_audio);
                      const isSelected = selectedIds.has(row.id_audio);
                      const hasConflict = conflictCharSet.has(
                        row.nama_karakter.trim().toLowerCase()
                      );
                      const rowSpeed = getEffectiveRowSpeed(row);
                      const isExpanded = Boolean(expandedSentenceIds[row.id_audio]);

                      return (
                        <article
                          key={row.id_audio}
                          className="rounded-xl border border-slate-700/80 bg-[#081121] p-3.5 space-y-3"
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleRowSelected(row.id_audio)}
                              aria-label={`Pilih ${row.id_audio}`}
                              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-amber-400"
                            />
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                  <span className="font-bold text-white">{row.nama_karakter}</span>
                                  <span className="font-mono font-bold text-amber-300">
                                    {row.kode_suara}
                                  </span>
                                </div>
                                {renderSentenceStatusBadge(
                                  row,
                                  clip,
                                  stale,
                                  isApproved,
                                  isInstalled,
                                  isTemp
                                )}
                              </div>
                              <p className="text-sm text-slate-100 leading-snug">{row.teks}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <AdminButton
                              variant={isPlaying ? 'danger' : 'secondary'}
                              disabled={!clip && !isInstalled}
                              disabledReason="Suara belum dibuat atau terpasang"
                              onClick={() => handlePlayClip(row.id_audio)}
                            >
                              {isPlaying ? (
                                <Square className="h-4 w-4 fill-current" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                              <span>{isPlaying ? 'Stop' : 'Putar'}</span>
                            </AdminButton>

                            <AdminButton
                              variant="secondary"
                              disabled={!backend || isGen || batchRunning}
                              disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                              onClick={() => {
                                void generateRowClip(row).catch((err) => {
                                  const msg =
                                    err instanceof Error
                                      ? err.message
                                      : `Gagal membuat ${row.id_audio}`;
                                  setBatchStatus(msg);
                                  onPushToast?.({ tone: 'err', text: msg });
                                });
                              }}
                            >
                              {isGen ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RefreshCw className="h-4 w-4" />
                              )}
                              <span>{stale ? 'Ulang*' : clip ? 'Buat Ulang' : 'Buat'}</span>
                            </AdminButton>

                            <AdminButton
                              variant={isApproved ? 'primary' : 'secondary'}
                              aria-pressed={isApproved}
                              disabled={!clip || stale}
                              disabledReason={
                                !clip
                                  ? 'Buat suara dulu sebelum menyetujui'
                                  : 'Suara perlu dibuat ulang dulu'
                              }
                              onClick={() => {
                                setApprovedIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(row.id_audio)) next.delete(row.id_audio);
                                  else next.add(row.id_audio);
                                  return next;
                                });
                              }}
                            >
                              {isApproved ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                <Check className="h-4 w-4" />
                              )}
                              <span>Setujui</span>
                            </AdminButton>

                            <AdminButton
                              variant="secondary"
                              aria-expanded={isExpanded}
                              onClick={() => toggleExpandSentence(row.id_audio)}
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="h-4 w-4" />
                                  <span>Tutup</span>
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="h-4 w-4" />
                                  <span>Detail</span>
                                </>
                              )}
                            </AdminButton>
                          </div>

                          {isExpanded &&
                            renderSentenceDetailPanel(
                              row,
                              clip,
                              stale,
                              isTemp,
                              hasConflict,
                              rowSpeed
                            )}
                        </article>
                      );
                    })}
                  </div>
                </>
              )}

              <AdminPaginationBar
                totalItems={filteredRows.length}
                page={kalimatPage}
                pageSize={kalimatPageSize}
                onPageChange={setKalimatPage}
                onPageSizeChange={setKalimatPageSize}
                itemLabel="kalimat"
                idPrefix="voice-kalimat"
              />
            </AdminCard>
          </div>
        )}

        {/* ==================== TAB 2: PEMERAN ==================== */}
        {activeTab === 'pemeran' && (
          <div className="space-y-4">
            <AdminCard className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-amber-200">
                    Uji Coba 10 Suara (M1–M5 Laki-laki · F1–F5 Perempuan)
                  </h3>
                  <p className="text-xs text-slate-300">
                    Dengar dan bandingkan suara dulu.
                  </p>
                </div>
                {!backend && (
                  <AdminStatusLabel tone="warning">
                    Muat model pada Langkah 1 dulu untuk mencoba suara
                  </AdminStatusLabel>
                )}
              </div>

              <div>
                <label
                  htmlFor="voice-audition-sentence"
                  className="mb-1 block text-xs font-bold text-slate-200"
                >
                  Kalimat Uji Coba Suara
                </label>
                <input
                  id="voice-audition-sentence"
                  type="text"
                  value={auditionSentence}
                  onChange={(e) => setAuditionSentence(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {VOICE_CODES.map((code) => {
                  const isMale = code.startsWith('M');
                  const isBusy = auditioningCode === code;
                  const isPlayingThis = playingId === `audition:${code}`;
                  return (
                    <AdminButton
                      key={code}
                      variant={isPlayingThis ? 'danger' : 'secondary'}
                      disabled={!backend || (auditioningCode !== null && !isBusy)}
                      disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                      onClick={() => void handleAuditionVoice(code)}
                      className="justify-between"
                    >
                      <span className="font-mono text-xs">
                        {code} · {isMale ? 'L' : 'P'}
                      </span>
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isPlayingThis ? (
                        <Square className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </AdminButton>
                  );
                })}
              </div>
            </AdminCard>

            <AdminCard className="space-y-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-amber-200">
                    Daftar Pemeran Suara ({filteredCastItems.length} karakter)
                  </h3>
                  <p className="text-xs text-slate-300">
                    Ubah di sini = semua kalimat karakter ikut berubah.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cast-gender-filter"
                      className="mb-1 block text-xs font-bold text-slate-200"
                    >
                      Jenis Kelamin
                    </label>
                    <select
                      id="cast-gender-filter"
                      value={castGenderFilter}
                      onChange={(e) =>
                        setCastGenderFilter(
                          e.target.value as 'semua' | 'laki-laki' | 'perempuan'
                        )
                      }
                      className={ADMIN_SELECT_CLASS}
                    >
                      <option value="semua">Semua Jenis Kelamin</option>
                      <option value="laki-laki">Laki-laki (M1–M5)</option>
                      <option value="perempuan">Perempuan (F1–F5)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="cast-search-input"
                      className="mb-1 block text-xs font-bold text-slate-200"
                    >
                      Cari Pemeran
                    </label>
                    <input
                      id="cast-search-input"
                      type="search"
                      value={castSearch}
                      onChange={(e) => setCastSearch(e.target.value)}
                      placeholder="Nama pemeran, peran, kode..."
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              {/* Desktop table with sticky header */}
              <div className="hidden md:block max-h-[68vh] overflow-auto rounded-xl border border-slate-700/80">
                <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
                  <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                    <tr>
                      <th className="px-3.5 py-3 font-bold">Nama Pemeran</th>
                      <th className="px-3 py-3 font-bold">Jenis Kelamin</th>
                      <th className="px-3 py-3 font-bold">Peran &amp; Usia</th>
                      <th className="px-3 py-3 font-bold">Kalimat &amp; Status</th>
                      <th className="px-3 py-3 font-bold">Kode Suara</th>
                      <th className="w-52 px-3 py-3 font-bold">Kecepatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 bg-[#081121]">
                    {pagedCastItems.map((item) => {
                      const { pemeran } = item;
                      return (
                        <tr key={pemeran.id} className="hover:bg-slate-900/60">
                          <td className="px-3.5 py-3 align-top">
                            <div className="text-sm font-bold text-white">{pemeran.nama}</div>
                            {pemeran.alias && pemeran.alias.length > 0 && (
                              <div className="mt-0.5 text-xs text-slate-400">
                                Alias: {pemeran.alias.join(', ')}
                              </div>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 align-top">
                            <AdminStatusLabel tone="neutral">
                              {pemeran.jenisKelamin === 'perempuan' ? 'Perempuan' : 'Laki-laki'}
                            </AdminStatusLabel>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 align-top text-slate-200">
                            <span className="capitalize">{pemeran.peran}</span>
                            <span className="mx-1 text-slate-500">·</span>
                            <span className="capitalize text-slate-400">{pemeran.usia}</span>
                          </td>
                          <td className="px-3 py-3 align-top font-mono text-xs">
                            <div className="text-slate-200">
                              {item.rowIds.length} kalimat · {item.installedCount} terpasang
                            </div>
                            <div className="text-slate-400">
                              {item.generatedCount} dibuat
                              {item.needsRegenCount > 0 && (
                                <span className="ml-1.5 font-bold text-rose-300">
                                  ({item.needsRegenCount} perlu ulang)
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 align-top">
                            <select
                              value={item.currentCode}
                              aria-label={`Kode suara untuk ${pemeran.nama}`}
                              onChange={(e) =>
                                handleUpdateCastMember(pemeran, {
                                  kodeSuara: e.target.value as SupertonicVoiceCode,
                                })
                              }
                              className={`${ADMIN_SELECT_CLASS} w-32 font-mono font-bold ${
                                item.hasCodeConflict
                                  ? 'border-rose-400 bg-rose-950 text-rose-100'
                                  : ''
                              }`}
                            >
                              {VOICE_CODES.map((code) => (
                                <option key={code} value={code} className="bg-slate-900">
                                  {code} ({code.startsWith('M') ? 'L' : 'P'})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-3 align-top">
                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                aria-label={`Kecepatan suara untuk ${pemeran.nama}`}
                                min={0.8}
                                max={1.3}
                                step={0.05}
                                value={item.currentSpeed}
                                onChange={(e) =>
                                  handleUpdateCastMember(pemeran, {
                                    kecepatan: Number(e.target.value),
                                  })
                                }
                                className={`h-2 flex-1 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                              />
                              <span className="w-12 text-right font-mono text-xs font-bold text-amber-300">
                                {item.currentSpeed.toFixed(2)}×
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile (< md) Cast Cards */}
              <div className="space-y-3 md:hidden">
                {pagedCastItems.map((item) => {
                  const { pemeran } = item;
                  return (
                    <article
                      key={pemeran.id}
                      className="rounded-xl border border-slate-700/80 bg-[#081121] p-3.5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-extrabold text-white">{pemeran.nama}</div>
                          <div className="text-xs text-slate-400 capitalize">
                            {pemeran.peran} · {pemeran.usia} ·{' '}
                            {pemeran.jenisKelamin === 'perempuan' ? 'Perempuan' : 'Laki-laki'}
                          </div>
                        </div>
                        <AdminStatusLabel tone="neutral">
                          {item.installedCount}/{item.rowIds.length} terpasang
                        </AdminStatusLabel>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`cast-code-m-${pemeran.id}`}
                            className="mb-1 block text-xs font-bold text-slate-300"
                          >
                            Kode Suara
                          </label>
                          <select
                            id={`cast-code-m-${pemeran.id}`}
                            value={item.currentCode}
                            onChange={(e) =>
                              handleUpdateCastMember(pemeran, {
                                kodeSuara: e.target.value as SupertonicVoiceCode,
                              })
                            }
                            className={`${ADMIN_SELECT_CLASS} font-mono font-bold`}
                          >
                            {VOICE_CODES.map((code) => (
                              <option key={code} value={code} className="bg-slate-900">
                                {code} ({code.startsWith('M') ? 'Laki-laki' : 'Perempuan'})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <label
                              htmlFor={`cast-speed-m-${pemeran.id}`}
                              className="font-bold text-slate-300"
                            >
                              Kecepatan
                            </label>
                            <span className="font-mono font-bold text-amber-300">
                              {item.currentSpeed.toFixed(2)}×
                            </span>
                          </div>
                          <div className="flex min-h-[44px] items-center rounded-xl border border-slate-700 bg-slate-950 px-3">
                            <input
                              id={`cast-speed-m-${pemeran.id}`}
                              aria-label={`Kecepatan suara untuk ${pemeran.nama}`}
                              type="range"
                              min={0.8}
                              max={1.3}
                              step={0.05}
                              value={item.currentSpeed}
                              onChange={(e) =>
                                handleUpdateCastMember(pemeran, {
                                  kecepatan: Number(e.target.value),
                                })
                              }
                              className={`h-2 w-full cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <AdminPaginationBar
                totalItems={filteredCastItems.length}
                page={pemeranPage}
                pageSize={pemeranPageSize}
                onPageChange={setPemeranPage}
                onPageSizeChange={setPemeranPageSize}
                itemLabel="pemeran"
                idPrefix="voice-pemeran"
              />
            </AdminCard>
          </div>
        )}

        {/* ==================== TAB 3: SUARA SEMENTARA ==================== */}
        {activeTab === 'sementara' && (
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-amber-200">
                  Daftar Suara Sementara (REKAM_MANUSIA · {tempCount} kalimat)
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  Bahasa daerah boleh pakai suara AI sementara.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AdminStatusLabel tone="warning">Total: {tempCount}</AdminStatusLabel>
                <AdminStatusLabel tone="gold">Dibuat: {tempGeneratedCount}</AdminStatusLabel>
                <AdminStatusLabel tone="success">Terpasang: {tempInstalledCount}</AdminStatusLabel>
              </div>
            </div>

            {pagedTemporaryRows.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#081121] px-4 py-10 text-center text-sm text-slate-300">
                Tidak ada kalimat bertanda REKAM_MANUSIA.
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden md:block max-h-[68vh] overflow-auto rounded-xl border border-slate-700/80">
                  <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                      <tr>
                        <th className="w-48 px-3.5 py-3 font-bold">Stage &amp; ID</th>
                        <th className="w-44 px-3 py-3 font-bold">Karakter &amp; Kode</th>
                        <th className="px-3 py-3 font-bold">Teks</th>
                        <th className="w-36 px-3 py-3 font-bold">Status</th>
                        <th className="w-56 px-3 py-3 text-right font-bold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-[#081121]">
                      {pagedTemporaryRows.map((row) => {
                        const clip = clips[row.id_audio];
                        const isInstalled = installedIds.has(row.id_audio);
                        const isGen = generatingId === row.id_audio;
                        const isPlaying = playingId === row.id_audio;
                        return (
                          <tr key={row.id_audio} className="hover:bg-slate-900/60">
                            <td className="px-3.5 py-3 align-top">
                              <div className="font-bold text-white">
                                {formatStageLabel(row.stage)}
                              </div>
                              <div className="font-mono text-xs text-slate-400">
                                {row.id_audio}.mp3
                              </div>
                            </td>
                            <td className="px-3 py-3 align-top">
                              <div className="font-bold text-white">{row.nama_karakter}</div>
                              <div className="font-mono text-xs text-amber-300">
                                {row.kode_suara}
                              </div>
                            </td>
                            <td className="px-3 py-3 align-top text-sm text-slate-200">
                              {row.teks}
                            </td>
                            <td className="px-3 py-3 align-top">
                              <AdminStatusLabel
                                tone={isInstalled ? 'success' : clip ? 'gold' : 'warning'}
                              >
                                {isInstalled
                                  ? 'Terpasang'
                                  : clip
                                    ? 'Klip AI siap'
                                    : 'Belum dibuat'}
                              </AdminStatusLabel>
                            </td>
                            <td className="px-3 py-2.5 text-right align-top">
                              <div className="inline-flex items-center gap-1.5">
                                <AdminButton
                                  variant={isPlaying ? 'danger' : 'secondary'}
                                  disabled={!clip && !isInstalled}
                                  disabledReason="Suara belum dibuat atau terpasang"
                                  onClick={() => handlePlayClip(row.id_audio)}
                                >
                                  {isPlaying ? (
                                    <Square className="h-4 w-4 fill-current" />
                                  ) : (
                                    <Play className="h-4 w-4" />
                                  )}
                                  <span>{isPlaying ? 'Stop' : 'Putar'}</span>
                                </AdminButton>

                                <AdminButton
                                  variant="secondary"
                                  disabled={!backend || isGen || batchRunning}
                                  disabledReason={
                                    !backend ? 'Muat model terlebih dahulu' : undefined
                                  }
                                  onClick={() => {
                                    void generateRowClip(row).catch((err) => {
                                      const msg =
                                        err instanceof Error
                                          ? err.message
                                          : `Gagal membuat ${row.id_audio}`;
                                      setBatchStatus(msg);
                                      onPushToast?.({ tone: 'err', text: msg });
                                    });
                                  }}
                                >
                                  {isGen ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <RefreshCw className="h-4 w-4" />
                                  )}
                                  <span>{clip ? 'Buat Ulang' : 'Buat'}</span>
                                </AdminButton>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile (< md) cards */}
                <div className="space-y-3 md:hidden">
                  {pagedTemporaryRows.map((row) => {
                    const clip = clips[row.id_audio];
                    const isInstalled = installedIds.has(row.id_audio);
                    const isGen = generatingId === row.id_audio;
                    const isPlaying = playingId === row.id_audio;
                    return (
                      <article
                        key={row.id_audio}
                        className="rounded-xl border border-slate-700/80 bg-[#081121] p-3.5 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs">
                            <span className="font-bold text-white">{row.nama_karakter}</span>
                            <span className="ml-1.5 font-mono text-amber-300">
                              {row.kode_suara}
                            </span>
                            <span className="ml-1.5 text-slate-400">
                              · {formatStageLabel(row.stage)}
                            </span>
                          </div>
                          <AdminStatusLabel
                            tone={isInstalled ? 'success' : clip ? 'gold' : 'warning'}
                          >
                            {isInstalled ? 'Terpasang' : clip ? 'Klip AI siap' : 'Belum dibuat'}
                          </AdminStatusLabel>
                        </div>
                        <p className="text-sm text-slate-100">{row.teks}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <AdminButton
                            variant={isPlaying ? 'danger' : 'secondary'}
                            disabled={!clip && !isInstalled}
                            disabledReason="Suara belum dibuat atau terpasang"
                            onClick={() => handlePlayClip(row.id_audio)}
                          >
                            {isPlaying ? (
                              <Square className="h-4 w-4 fill-current" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                            <span>{isPlaying ? 'Stop' : 'Putar'}</span>
                          </AdminButton>
                          <AdminButton
                            variant="secondary"
                            disabled={!backend || isGen || batchRunning}
                            disabledReason={!backend ? 'Muat model terlebih dahulu' : undefined}
                            onClick={() => {
                              void generateRowClip(row).catch((err) => {
                                const msg =
                                  err instanceof Error
                                    ? err.message
                                    : `Gagal membuat ${row.id_audio}`;
                                setBatchStatus(msg);
                                onPushToast?.({ tone: 'err', text: msg });
                              });
                            }}
                          >
                            {isGen ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <RefreshCw className="h-4 w-4" />
                            )}
                            <span>{clip ? 'Buat Ulang' : 'Buat'}</span>
                          </AdminButton>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}

            <AdminPaginationBar
              totalItems={temporaryRows.length}
              page={sementaraPage}
              pageSize={sementaraPageSize}
              onPageChange={setSementaraPage}
              onPageSizeChange={setSementaraPageSize}
              itemLabel="kalimat sementara"
              idPrefix="voice-sementara"
            />
          </AdminCard>
        )}
      </main>

      {/* ================= BILAH AKSI BAWAH MENEMPEL ================= */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-amber-400/30 bg-[#0A1324]/95 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            {dirtyCsv ? (
              <AdminStatusLabel tone="warning">
                naskah.csv belum disimpan (
                {Object.keys(loadNaskahDraftsFromSession()?.edits ?? {}).length} baris diubah)
              </AdminStatusLabel>
            ) : (
              <AdminStatusLabel tone="neutral">naskah.csv tersimpan</AdminStatusLabel>
            )}
            <span className="hidden sm:inline text-xs text-slate-300">
              {approvedReadyCount} suara disetujui siap dipasang
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AdminButton
              variant={dirtyCsv ? 'primary' : 'secondary'}
              disabled={rows.length === 0 || !dirtyCsv}
              disabledReason="Belum ada perubahan pada naskah.csv"
              onClick={handleSaveNaskahCsv}
            >
              <Save className="h-4 w-4" />
              <span>Simpan naskah.csv</span>
            </AdminButton>

            <AdminButton
              variant="primary"
              disabled={installing || approvedReadyCount === 0}
              disabledReason="Setujui minimal 1 suara yang sudah dibuat sebelum memasang"
              onClick={handleInstallApprovedToProject}
            >
              {installing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FolderUp className="h-4 w-4" />
              )}
              <span>Pasang ke Proyek ({approvedReadyCount})</span>
            </AdminButton>
          </div>
        </div>
      </div>

      {/* ================= DIALOG KONFIRMASI PERSETUJUAN MASSAL ================= */}
      <AdminConfirmDialog
        open={pendingApproveStageConfirm !== null}
        title={pendingApproveStageConfirm?.label ?? 'Setujui Semua di Stage Ini'}
        description={
          pendingApproveStageConfirm
            ? `Sebanyak ${pendingApproveStageConfirm.approvedCount} dari ${pendingApproveStageConfirm.totalRows} kalimat akan disetujui dan siap dipasang ke game siswa.`
            : ''
        }
        items={
          pendingApproveStageConfirm
            ? [
                `Akan disetujui: ${pendingApproveStageConfirm.approvedCount} kalimat`,
                `Dilewati: ${pendingApproveStageConfirm.skippedTotal} kalimat (${pendingApproveStageConfirm.skippedMissing} belum punya MP3, ${pendingApproveStageConfirm.skippedNeedsReview} Perlu Didengar, ${pendingApproveStageConfirm.skippedNeedsRegen} Perlu dibuat ulang)`,
              ]
            : undefined
        }
        confirmLabel={`Ya, Setujui (${pendingApproveStageConfirm?.approvedCount ?? 0})`}
        confirmVariant="primary"
        onConfirm={handleConfirmApproveCurrentStage}
        onCancel={() => setPendingApproveStageConfirm(null)}
      />

      <AdminConfirmDialog
        open={pendingApproveAllConfirm !== null}
        title="Setujui Semua Stage?"
        description={
          pendingApproveAllConfirm
            ? `Sebanyak ${pendingApproveAllConfirm.approvedCount} dari ${pendingApproveAllConfirm.totalRows} kalimat di seluruh stage akan disetujui.`
            : ''
        }
        items={
          pendingApproveAllConfirm
            ? [
                `Akan disetujui: ${pendingApproveAllConfirm.approvedCount} kalimat`,
                `Dilewati: ${pendingApproveAllConfirm.skippedTotal} kalimat (${pendingApproveAllConfirm.skippedMissing} belum punya MP3, ${pendingApproveAllConfirm.skippedNeedsReview} Perlu Didengar, ${pendingApproveAllConfirm.skippedNeedsRegen} Perlu dibuat ulang)`,
              ]
            : undefined
        }
        confirmLabel={`Ya, Setujui (${pendingApproveAllConfirm?.approvedCount ?? 0})`}
        confirmVariant="primary"
        onConfirm={handleConfirmApproveAllStages}
        onCancel={() => setPendingApproveAllConfirm(null)}
      />

      <AdminConfirmDialog
        open={confirmClearTarget !== null}
        title={
          confirmClearTarget === 'cache'
            ? 'Hapus cache model dari browser?'
            : 'Bersihkan semua klip MP3 di browser?'
        }
        description={
          confirmClearTarget === 'cache'
            ? 'Cache model (~398 MB) akan dihapus dari browser. Anda perlu mengunduh ulang saat memuat model lagi.'
            : `${generatedCount} klip MP3 sementara di IndexedDB browser akan dihapus. File yang sudah terpasang di proyek tidak terpengaruh.`
        }
        confirmLabel={confirmClearTarget === 'cache' ? 'Ya, Hapus Cache' : 'Ya, Bersihkan Klip'}
        confirmVariant="danger"
        onConfirm={() => {
          const target = confirmClearTarget;
          setConfirmClearTarget(null);
          if (target === 'cache') {
            void handleClearCache();
          } else if (target === 'clips') {
            void handleClearSavedClips();
          }
        }}
        onCancel={() => setConfirmClearTarget(null)}
      />

      {/* Bilah Aksi Massal Kalimat Terpilih (menempel di atas bilah simpan/pasang) */}
      {activeTab === 'kalimat' && (
        <AdminBulkActionBar
          selectedCount={selectedIds.size}
          itemLabel="kalimat"
          busy={voiceBulkBusy || batchRunning}
          bottomOffsetClass="bottom-[68px]"
          onClearSelection={() => setSelectedIds(new Set())}
          actions={[
            {
              id: 'voice-buat',
              label: 'Buat suara',
              icon: <Volume2 className="h-4 w-4" />,
              variant: 'primary',
              showOnMobile: true,
              disabled: !backend || batchRunning,
              disabledReason: !backend ? 'Muat model suara terlebih dahulu' : undefined,
              onClick: () => handleOpenVoiceBulkAction('buat_suara'),
            },
            {
              id: 'voice-setujui',
              label: 'Setujui',
              icon: <CheckCircle2 className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => handleOpenVoiceBulkAction('setujui'),
            },
            {
              id: 'voice-batal-setujui',
              label: 'Batalkan persetujuan',
              icon: <XCircle className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => handleOpenVoiceBulkAction('batal_setujui'),
            },
            {
              id: 'voice-pemeran',
              label: 'Ganti pemeran',
              icon: <Users className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => handleOpenVoiceBulkAction('ganti_pemeran'),
            },
            {
              id: 'voice-kecepatan',
              label: 'Atur kecepatan',
              icon: <SlidersHorizontal className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => handleOpenVoiceBulkAction('atur_kecepatan'),
            },
            {
              id: 'voice-zip',
              label: 'Unduh MP3 (ZIP)',
              icon: <Download className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => handleOpenVoiceBulkAction('unduh_zip'),
            },
          ]}
        />
      )}

      {/* Dialog Konfirmasi Aksi Massal Suara Karakter */}
      <AdminConfirmDialog
        open={voiceBulkConfirm !== null}
        title={
          voiceBulkConfirm === 'buat_suara'
            ? `Buat suara untuk ${selectedFilteredKalimatRows.length} kalimat terpilih?`
            : voiceBulkConfirm === 'setujui'
              ? `Setujui ${selectedFilteredKalimatRows.length} kalimat terpilih?`
              : voiceBulkConfirm === 'batal_setujui'
                ? `Batalkan persetujuan ${selectedFilteredKalimatRows.length} kalimat terpilih?`
                : voiceBulkConfirm === 'ganti_pemeran'
                  ? `Ganti pemeran untuk ${selectedFilteredKalimatRows.length} kalimat terpilih?`
                  : voiceBulkConfirm === 'atur_kecepatan'
                    ? `Atur kecepatan bicara untuk ${selectedFilteredKalimatRows.length} kalimat terpilih?`
                    : `Unduh MP3 (ZIP) untuk ${selectedFilteredKalimatRows.length} kalimat terpilih?`
        }
        description={
          voiceBulkConfirm === 'buat_suara'
            ? 'Pembuatan suara berjalan satu per satu dengan batang kemajuan dan tombol Hentikan. Kalimat bertanda REKAM_MANUSIA akan dilewati agar tidak tertimpa.'
            : voiceBulkConfirm === 'setujui'
              ? 'Hanya kalimat yang sudah memiliki suara (MP3) yang sesuai yang akan disetujui. Kalimat lain dilewati beserta alasannya.'
              : voiceBulkConfirm === 'batal_setujui'
                ? 'Kalimat yang sedang disetujui akan dicabut persetujuannya dan tidak ikut terpasang sampai disetujui lagi.'
                : voiceBulkConfirm === 'ganti_pemeran'
                  ? 'Kode suara semua kalimat terpilih akan diubah dan langsung disimpan satu kali ke naskah.csv.'
                  : voiceBulkConfirm === 'atur_kecepatan'
                    ? 'Kecepatan bicara baru akan diterapkan ke semua kalimat terpilih.'
                    : 'Semua file MP3 yang tersedia dari kalimat terpilih akan dikemas ke dalam satu file ZIP.'
        }
        items={buildBulkExampleLines(
          selectedFilteredKalimatRows.map((r) => ({
            id: r.id_audio,
            label: `${r.nama_karakter}: ${r.teks.slice(0, 60)}`,
          }))
        )}
        confirmLabel={
          voiceBulkConfirm === 'buat_suara'
            ? 'Mulai Buat Suara'
            : voiceBulkConfirm === 'setujui'
              ? 'Ya, Setujui'
              : voiceBulkConfirm === 'batal_setujui'
                ? 'Ya, Batalkan Persetujuan'
                : voiceBulkConfirm === 'ganti_pemeran'
                  ? `Simpan Pemeran (${bulkVoiceCode})`
                  : voiceBulkConfirm === 'atur_kecepatan'
                    ? `Terapkan (${bulkSpeedValue.toFixed(2)}×)`
                    : 'Unduh ZIP'
        }
        confirmVariant="primary"
        busy={voiceBulkBusy}
        onConfirm={() => void handleExecuteVoiceBulkAction()}
        onCancel={() => setVoiceBulkConfirm(null)}
      >
        {voiceBulkConfirm === 'ganti_pemeran' && (
          <div className="space-y-1.5">
            <label
              htmlFor="voice-bulk-actor-select"
              className="block text-xs font-bold text-slate-200"
            >
              Pilih kode suara pemeran baru
            </label>
            <select
              id="voice-bulk-actor-select"
              value={bulkVoiceCode}
              onChange={(e) => setBulkVoiceCode(e.target.value as SupertonicVoiceCode)}
              className={ADMIN_SELECT_CLASS}
            >
              {VOICE_CODES.map((code) => (
                <option key={code} value={code}>
                  {code} ({code.startsWith('M') ? 'Laki-laki' : 'Perempuan'})
                </option>
              ))}
            </select>
          </div>
        )}

        {voiceBulkConfirm === 'atur_kecepatan' && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="voice-bulk-speed-range"
                className="font-bold text-slate-200"
              >
                Kecepatan bicara baru
              </label>
              <span className="font-mono font-bold text-amber-300">
                {bulkSpeedValue.toFixed(2)}×
              </span>
            </div>
            <input
              id="voice-bulk-speed-range"
              type="range"
              min={0.8}
              max={1.3}
              step={0.05}
              value={bulkSpeedValue}
              onChange={(e) => setBulkSpeedValue(Number(e.target.value))}
              className={`h-2 w-full cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
            />
          </div>
        )}
      </AdminConfirmDialog>

      <AdminBulkReasonModal
        open={voiceBulkReasonModal !== null}
        title={voiceBulkReasonModal?.title}
        summaryText={voiceBulkReasonModal?.summary}
        skipped={voiceBulkReasonModal?.skipped ?? []}
        onClose={() => setVoiceBulkReasonModal(null)}
      />
    </div>
  );
};

export default VoiceStudioPage;
