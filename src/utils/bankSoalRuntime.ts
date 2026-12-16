import type { GradeLevel, QuestionItem, SubjectId } from '../types/game.ts';
import {
  SMP_PANCASILA_MIN_APPROVED,
  type BankSoalItem,
} from '../data/bankSoalValidation.ts';

export interface RuntimeApprovedQuestion extends QuestionItem {
  grades: GradeLevel[];
  subjectId: SubjectId;
  kodePeta?: string;
}

interface PublicBankSoalResponse {
  questions?: BankSoalItem[];
  disabledBuiltinIds?: string[];
  updatedAt?: string;
}

interface PublicAvailabilityResponse {
  approvedCounts?: Record<string, number>;
  disabledBuiltinIds?: string[];
  updatedAt?: string;
}

// Runtime cache of approved questions fetched from /api/bank-soal (never contains Draf/Nonaktif)
const approvedBySubject = new Map<SubjectId, RuntimeApprovedQuestion[]>();
const approvedById = new Map<string, RuntimeApprovedQuestion>();
let disabledBuiltinIds = new Set<string>();
let approvedCounts: Record<string, number> = {};
let availabilityLoaded = false;
let runtimeVersion = 0;

const listeners = new Set<() => void>();

function notifyListeners(): void {
  runtimeVersion += 1;
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  }
}

export function subscribeBankSoalRuntime(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getBankSoalRuntimeVersion(): number {
  return runtimeVersion;
}

export function convertBankSoalItemToRuntimeQuestion(
  item: BankSoalItem
): RuntimeApprovedQuestion | null {
  if (!item || item.status !== 'Disetujui') return null;
  if (!Array.isArray(item.pilihan) || item.pilihan.length !== 4) return null;
  const idx = Number(item.indeksBenar);
  if (!Number.isInteger(idx) || idx < 0 || idx > 3) return null;
  const grade = Number(item.kelas) as GradeLevel;
  if (![4, 5, 6, 7, 8, 9].includes(grade)) return null;
  const diff = Number(item.tingkat);
  const difficulty: 1 | 2 | 3 | 4 =
    diff === 1 || diff === 2 || diff === 3 || diff === 4 ? diff : 1;

  return {
    id: item.id,
    question: item.pertanyaan,
    options: [item.pilihan[0], item.pilihan[1], item.pilihan[2], item.pilihan[3]],
    correctIndex: idx,
    explanation: item.penjelasan,
    shortExample: item.contohSingkat || undefined,
    difficulty,
    topic: item.topik,
    grades: [grade],
    subjectId: item.mataPelajaran,
    kodePeta: item.kodePeta || undefined,
  };
}

export function getRuntimeApprovedQuestionsForSubject(
  subject: SubjectId
): RuntimeApprovedQuestion[] {
  return approvedBySubject.get(subject) ?? [];
}

export function getRuntimeApprovedQuestionById(id: string): RuntimeApprovedQuestion | undefined {
  return approvedById.get(id);
}

export function isBuiltinQuestionDisabled(id: string): boolean {
  return disabledBuiltinIds.has(id);
}

export function getDisabledBuiltinIds(): ReadonlySet<string> {
  return disabledBuiltinIds;
}

export function getApprovedCountForGradeSubject(
  grade: GradeLevel,
  subject: SubjectId
): number {
  return approvedCounts[`${grade}:${subject}`] ?? 0;
}

/**
 * Siswa SMP baru boleh memilih mata pelajaran Pendidikan Pancasila
 * jika sudah ada minimal 20 soal Disetujui untuk kelasnya (7, 8, atau 9).
 */
export function isSmpPancasilaUnlocked(grade?: GradeLevel): boolean {
  if (grade !== 7 && grade !== 8 && grade !== 9) {
    return false;
  }
  return getApprovedCountForGradeSubject(grade, 'pancasila') >= SMP_PANCASILA_MIN_APPROVED;
}

export function hasLoadedBankSoalAvailability(): boolean {
  return availabilityLoaded;
}

/**
 * Replaces the cached approved list for a specific subject (and updates global disabled IDs).
 */
export function applyApprovedBankSoalResponse(
  subject: SubjectId,
  questions: BankSoalItem[],
  nextDisabledIds?: string[]
): void {
  const prevForSubject = approvedBySubject.get(subject) ?? [];
  for (const prev of prevForSubject) {
    approvedById.delete(prev.id);
  }

  const converted: RuntimeApprovedQuestion[] = [];
  const seenIds = new Set<string>();
  for (const raw of questions) {
    const q = convertBankSoalItemToRuntimeQuestion(raw);
    if (!q || q.subjectId !== subject || seenIds.has(q.id)) continue;
    seenIds.add(q.id);
    converted.push(q);
    approvedById.set(q.id, q);
  }
  approvedBySubject.set(subject, converted);

  if (Array.isArray(nextDisabledIds)) {
    disabledBuiltinIds = new Set(
      nextDisabledIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
    );
  }

  notifyListeners();
}

export function resetBankSoalRuntimeCache(): void {
  approvedBySubject.clear();
  approvedById.clear();
  disabledBuiltinIds = new Set<string>();
  approvedCounts = {};
  availabilityLoaded = false;
  notifyListeners();
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T | null> {
  if (typeof fetch !== 'function') return null;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer =
    controller && typeof setTimeout === 'function'
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller?.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

/**
 * Loads numeric approved question counts per (kelas, mapel) and disabled built-in IDs.
 * Falls back cleanly to built-in defaults if server is unreachable.
 */
export async function loadBankSoalAvailability(): Promise<void> {
  const data = await fetchJsonWithTimeout<PublicAvailabilityResponse>('/api/bank-soal/ketersediaan');
  if (!data || typeof data !== 'object') return;

  const nextCounts: Record<string, number> = {};
  if (data.approvedCounts && typeof data.approvedCounts === 'object') {
    for (const [key, val] of Object.entries(data.approvedCounts)) {
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        nextCounts[key] = Math.floor(val);
      }
    }
  }
  approvedCounts = nextCounts;

  if (Array.isArray(data.disabledBuiltinIds)) {
    disabledBuiltinIds = new Set(
      data.disabledBuiltinIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
    );
  }
  availabilityLoaded = true;
  notifyListeners();
}

/**
 * Loads approved additional questions for a student's grade & subject before entering a stage.
 * Always falls back gracefully to built-in questions if the server fails or times out.
 */
export async function loadApprovedBankSoalForStage(
  grade: GradeLevel,
  subject: SubjectId
): Promise<boolean> {
  const url = `/api/bank-soal?kelas=${encodeURIComponent(String(grade))}&mapel=${encodeURIComponent(subject)}`;
  const data = await fetchJsonWithTimeout<PublicBankSoalResponse>(url);
  if (!data || typeof data !== 'object') {
    return false;
  }

  const list = Array.isArray(data.questions) ? data.questions : [];
  applyApprovedBankSoalResponse(subject, list, data.disabledBuiltinIds);
  return true;
}
