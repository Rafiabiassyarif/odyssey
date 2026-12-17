import type { StageIslandConfig } from '../data/pengaturanPulau';
import type { AdminDashboardTab } from './AdminDashboard';
import type { StudioTab } from '../dev/VoiceStudioPage';
import { getTotalStages } from '../data/stageContent';

export type BankSoalSubTab = 'soal' | 'buat' | 'peta';
export type BuatSoalSubTab = 'matematika' | 'ai' | 'draf';

export interface AdminNavState {
  tab: AdminDashboardTab;
  bankSoalSubTab: BankSoalSubTab;
  buatSoalSubTab: BuatSoalSubTab;
  voiceSubTab: StudioTab;
  islandStage: number;
}

export interface NaskahRowDraftPatch {
  kode_suara?: string;
  teks_baca?: string;
  catatan?: string;
}

export interface NaskahDraftStorage {
  edits: Record<string, NaskahRowDraftPatch>;
  updatedAt: number;
}

const KEY_SESSION_ACTIVE = 'odyssey_admin_session_active_v1';
const KEY_NAV_STATE = 'odyssey_admin_nav_v1';
const KEY_REVIEWER_NAME = 'odyssey_admin_reviewer_v1';
const KEY_ISLAND_DRAFTS = 'odyssey_admin_island_draft_v1';
const KEY_BUAT_SOAL_JSON = 'odyssey_admin_buat_soal_json_v1';
const KEY_NASKAH_DRAFTS = 'odyssey_admin_naskah_draft_v1';

const VALID_TABS: AdminDashboardTab[] = ['uji', 'pulau', 'buat', 'sponsor', 'suara', 'bank_soal', 'perlu_dicek'];
const VALID_BANK_SUBS: BankSoalSubTab[] = ['soal', 'buat', 'peta'];
const VALID_BUAT_SUBS: BuatSoalSubTab[] = ['matematika', 'ai', 'draf'];
const VALID_VOICE_SUBS: StudioTab[] = ['kalimat', 'pemeran', 'sementara'];

const DEFAULT_NAV_STATE: AdminNavState = {
  tab: 'uji',
  bankSoalSubTab: 'soal',
  buatSoalSubTab: 'matematika',
  voiceSubTab: 'kalimat',
  islandStage: 1,
};

function getSessionStorageSafe(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function isAdminSessionMarkedActive(): boolean {
  const ss = getSessionStorageSafe();
  if (!ss) return false;
  return ss.getItem(KEY_SESSION_ACTIVE) === '1';
}

export function setAdminSessionMarkedActive(active: boolean): void {
  const ss = getSessionStorageSafe();
  if (!ss) return;
  try {
    if (active) {
      ss.setItem(KEY_SESSION_ACTIVE, '1');
    } else {
      ss.removeItem(KEY_SESSION_ACTIVE);
    }
  } catch {
    // Abaikan jika penyimpanan sesi dibatasi browser
  }
}

export function loadAdminNavState(): AdminNavState {
  const ss = getSessionStorageSafe();
  if (!ss) return { ...DEFAULT_NAV_STATE };
  try {
    const raw = ss.getItem(KEY_NAV_STATE);
    if (!raw) return { ...DEFAULT_NAV_STATE };
    const parsed = JSON.parse(raw) as Partial<AdminNavState>;
    const tab = VALID_TABS.includes(parsed.tab as AdminDashboardTab)
      ? (parsed.tab as AdminDashboardTab)
      : DEFAULT_NAV_STATE.tab;
    const bankSoalSubTab = VALID_BANK_SUBS.includes(parsed.bankSoalSubTab as BankSoalSubTab)
      ? (parsed.bankSoalSubTab as BankSoalSubTab)
      : DEFAULT_NAV_STATE.bankSoalSubTab;
    const buatSoalSubTab = VALID_BUAT_SUBS.includes(parsed.buatSoalSubTab as BuatSoalSubTab)
      ? (parsed.buatSoalSubTab as BuatSoalSubTab)
      : DEFAULT_NAV_STATE.buatSoalSubTab;
    const voiceSubTab = VALID_VOICE_SUBS.includes(parsed.voiceSubTab as StudioTab)
      ? (parsed.voiceSubTab as StudioTab)
      : DEFAULT_NAV_STATE.voiceSubTab;
    const rawStage = Number(parsed.islandStage);
    const islandStage =
      Number.isInteger(rawStage) && rawStage >= 1 && rawStage <= getTotalStages() ? rawStage : 1;
    return {
      tab,
      bankSoalSubTab,
      buatSoalSubTab,
      voiceSubTab,
      islandStage,
    };
  } catch {
    return { ...DEFAULT_NAV_STATE };
  }
}

export function saveAdminNavState(partial: Partial<AdminNavState>): AdminNavState {
  const current = loadAdminNavState();
  const next: AdminNavState = {
    ...current,
    ...partial,
  };
  const ss = getSessionStorageSafe();
  if (ss) {
    try {
      ss.setItem(KEY_NAV_STATE, JSON.stringify(next));
    } catch {
      // Abaikan gangguan kuota
    }
  }
  return next;
}

export function loadAdminReviewerName(): string {
  const ss = getSessionStorageSafe();
  if (!ss) return '';
  try {
    return ss.getItem(KEY_REVIEWER_NAME) ?? '';
  } catch {
    return '';
  }
}

export function saveAdminReviewerName(name: string): void {
  const ss = getSessionStorageSafe();
  if (!ss) return;
  try {
    ss.setItem(KEY_REVIEWER_NAME, name);
  } catch {
    // Abaikan gangguan kuota
  }
}

export function loadIslandDraftsFromSession(): Record<number, StageIslandConfig> | null {
  const ss = getSessionStorageSafe();
  if (!ss) return null;
  try {
    const raw = ss.getItem(KEY_ISLAND_DRAFTS);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, StageIslandConfig>;
    if (!parsed || typeof parsed !== 'object') return null;
    const out: Record<number, StageIslandConfig> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const n = Number(k);
      if (Number.isInteger(n) && n >= 1 && n <= getTotalStages() && v && typeof v === 'object') {
        out[n] = v;
      }
    }
    return Object.keys(out).length > 0 ? out : null;
  } catch {
    return null;
  }
}

export function saveIslandDraftsToSession(
  stages: Record<number, StageIslandConfig> | null
): void {
  const ss = getSessionStorageSafe();
  if (!ss) return;
  try {
    if (!stages || Object.keys(stages).length === 0) {
      ss.removeItem(KEY_ISLAND_DRAFTS);
    } else {
      ss.setItem(KEY_ISLAND_DRAFTS, JSON.stringify(stages));
    }
  } catch {
    // Abaikan gangguan kuota
  }
}

export function clearIslandDraftsInSession(): void {
  saveIslandDraftsToSession(null);
}

export function loadBuatSoalJsonDraft(): string {
  const ss = getSessionStorageSafe();
  if (!ss) return '';
  try {
    return ss.getItem(KEY_BUAT_SOAL_JSON) ?? '';
  } catch {
    return '';
  }
}

export function saveBuatSoalJsonDraft(text: string): void {
  const ss = getSessionStorageSafe();
  if (!ss) return;
  try {
    if (!text.trim()) {
      ss.removeItem(KEY_BUAT_SOAL_JSON);
    } else {
      ss.setItem(KEY_BUAT_SOAL_JSON, text);
    }
  } catch {
    // Abaikan gangguan kuota
  }
}

export function clearBuatSoalJsonDraft(): void {
  const ss = getSessionStorageSafe();
  if (!ss) return;
  try {
    ss.removeItem(KEY_BUAT_SOAL_JSON);
  } catch {
    // Abaikan
  }
}

export function loadNaskahDraftsFromSession(): NaskahDraftStorage | null {
  const ss = getSessionStorageSafe();
  if (!ss) return null;
  try {
    const raw = ss.getItem(KEY_NASKAH_DRAFTS);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as NaskahDraftStorage;
    if (!parsed || typeof parsed !== 'object' || !parsed.edits) return null;
    if (Object.keys(parsed.edits).length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveNaskahDraftsToSession(
  edits: Record<string, NaskahRowDraftPatch>
): void {
  const ss = getSessionStorageSafe();
  if (!ss) return;
  try {
    if (Object.keys(edits).length === 0) {
      ss.removeItem(KEY_NASKAH_DRAFTS);
    } else {
      const payload: NaskahDraftStorage = {
        edits,
        updatedAt: Date.now(),
      };
      ss.setItem(KEY_NASKAH_DRAFTS, JSON.stringify(payload));
    }
  } catch {
    // Abaikan gangguan kuota
  }
}

export function clearNaskahDraftsInSession(): void {
  const ss = getSessionStorageSafe();
  if (!ss) return;
  try {
    ss.removeItem(KEY_NASKAH_DRAFTS);
  } catch {
    // Abaikan
  }
}

export function clearAllAdminSessionDrafts(): void {
  clearIslandDraftsInSession();
  clearBuatSoalJsonDraft();
  clearNaskahDraftsInSession();
}
