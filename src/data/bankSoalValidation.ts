import type { GradeLevel, SubjectId } from '../types/game.ts';
import { isMapelCocokUntukKelas, type StatusPetaKurikulum } from './petaKurikulum.ts';

export type StatusSoal = 'Draf' | 'Disetujui' | 'Nonaktif';

export type AsalSoal =
  | 'Manual'
  | 'Matematika Otomatis'
  | 'Bantuan AI Luar'
  | 'Impor JSON'
  | 'Pulihkan Cadangan'
  | 'Bawaan';

export type StatusPemeriksaanHitungan = 'cocok' | 'berbeda' | 'manusia';

export interface BankSoalCheckReport {
  statusHitungan: StatusPemeriksaanHitungan;
  catatanHitungan: string;
  tandaKuning: string[];
  tandaMerah: string[];
}

export type BankSoalImportMode = 'impor_luar' | 'pulihkan_cadangan';

export interface BankSoalImportSummary {
  total: number;
  baru: number;
  sama: number;
  diperbarui: number;
  ditolak: number;
}

export interface BankSoalImportRejectedItem {
  index: number;
  id?: string;
  pertanyaan?: string;
  alasan: string;
}

export interface BankSoalImportResponse {
  ok: boolean;
  dryRun: boolean;
  mode: BankSoalImportMode;
  summary: BankSoalImportSummary;
  rejected: BankSoalImportRejectedItem[];
  disabledBuiltinCount?: number;
  updatedAt?: string;
  error?: string;
}

export interface BankSoalItem {
  id: string;
  kodePeta: string;
  kelas: GradeLevel;
  mataPelajaran: SubjectId;
  topik: string;
  tingkat: 1 | 2 | 3 | 4;
  pertanyaan: string;
  pilihan: [string, string, string, string];
  indeksBenar: 0 | 1 | 2 | 3;
  penjelasan: string;
  contohSingkat: string;
  status: StatusSoal;
  asal: AsalSoal;
  diubahPada: string;
  diperiksaOleh?: string;
  disetujuiPada?: string;
  pemeriksaan?: BankSoalCheckReport;
}

export interface BankSoalFileData {
  version: 1;
  updatedAt: string;
  disabledBuiltinIds: string[];
  questions: BankSoalItem[];
}

export interface ValidatedBankSoalDraft {
  id?: string;
  kodePeta: string;
  kelas: GradeLevel;
  mataPelajaran: SubjectId;
  topik: string;
  tingkat: 1 | 2 | 3 | 4;
  pertanyaan: string;
  pilihan: [string, string, string, string];
  indeksBenar: 0 | 1 | 2 | 3;
  penjelasan: string;
  contohSingkat: string;
  status: StatusSoal;
  asal: AsalSoal;
}

export const SMP_PANCASILA_MIN_APPROVED = 20;
export const TARGET_SOAL_PER_KELAS_MAPEL = 60;

export const VALID_STATUS_SOAL: StatusSoal[] = ['Draf', 'Disetujui', 'Nonaktif'];
export const VALID_GRADES: GradeLevel[] = [4, 5, 6, 7, 8, 9];
export const VALID_SUBJECT_IDS: SubjectId[] = [
  'matematika',
  'ipas',
  'ipa',
  'ips',
  'bahasa_indonesia',
  'pancasila',
  'bahasa_inggris',
  'informatika',
];

// Detects HTML tags or script/comment markers while still allowing math comparisons like "2 < 5" or "x > 3".
const HTML_TAG_OR_SCRIPT_RE =
  /<\/?[a-z][a-z0-9]*(?:\s[^>]*)?>|<!--|-->|javascript\s*:/i;

/**
 * Angka ketat: hanya number asli atau string angka. null, "", true/false TIDAK dianggap 0/1,
 * supaya soal tanpa kunci jawaban tidak diam-diam berkunci opsi A.
 */
function strictNumber(raw: unknown): number {
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string' && /^\s*-?\d+\s*$/.test(raw)) return Number(raw);
  return Number.NaN;
}

export function containsHtmlMarkup(text: string): boolean {
  return HTML_TAG_OR_SCRIPT_RE.test(text);
}

export function normalizePlainText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\r\n/g, '\n').replace(/\u0000/g, '').trim();
}

export function validateBankSoalInput(
  raw: unknown,
  options?: {
    forcedStatus?: StatusSoal;
    forcedAsal?: AsalSoal;
    allowCustomId?: boolean;
  }
): { ok: true; data: ValidatedBankSoalDraft } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Data soal tidak valid.' };
  }

  const obj = raw as Record<string, unknown>;

  // 1. Kelas (4-9)
  const kelasNum = strictNumber(obj.kelas);
  if (!Number.isInteger(kelasNum) || !VALID_GRADES.includes(kelasNum as GradeLevel)) {
    return { ok: false, error: 'Kelas harus berupa angka bulat antara 4 sampai 9.' };
  }
  const kelas = kelasNum as GradeLevel;

  // 2. Mata pelajaran cocok dengan jenjang
  const mapelRaw = normalizePlainText(obj.mataPelajaran) as SubjectId;
  if (!VALID_SUBJECT_IDS.includes(mapelRaw)) {
    return { ok: false, error: 'Mata pelajaran tidak dikenal.' };
  }
  if (!isMapelCocokUntukKelas(kelas, mapelRaw)) {
    const jenjang = kelas <= 6 ? 'SD' : 'SMP';
    return {
      ok: false,
      error: `Mata pelajaran "${mapelRaw}" tidak sesuai untuk jenjang ${jenjang} (Kelas ${kelas}).`,
    };
  }

  // 3. Tingkat (1-4)
  const tingkatNum = strictNumber(obj.tingkat);
  if (!Number.isInteger(tingkatNum) || tingkatNum < 1 || tingkatNum > 4) {
    return { ok: false, error: 'Tingkat kesulitan harus bernilai 1, 2, 3, atau 4.' };
  }
  const tingkat = tingkatNum as 1 | 2 | 3 | 4;

  // 4. Kode peta kurikulum (opsional, maksimal 40 karakter aman)
  const kodePeta = normalizePlainText(obj.kodePeta);
  if (kodePeta.length > 40 || (kodePeta.length > 0 && !/^[A-Za-z0-9_-]+$/.test(kodePeta))) {
    return {
      ok: false,
      error: 'Kode peta kurikulum hanya boleh berisi huruf, angka, tanda hubung (-), atau garis bawah (_), maksimal 40 karakter.',
    };
  }

  // 5. Topik
  const topik = normalizePlainText(obj.topik);
  if (topik.length < 2 || topik.length > 100) {
    return { ok: false, error: 'Topik harus diisi (2 sampai 100 karakter).' };
  }
  if (containsHtmlMarkup(topik)) {
    return { ok: false, error: 'Topik harus berupa teks biasa, bukan HTML.' };
  }

  // 6. Pertanyaan
  const pertanyaan = normalizePlainText(obj.pertanyaan);
  if (pertanyaan.length < 8 || pertanyaan.length > 500) {
    return { ok: false, error: 'Pertanyaan harus diisi (8 sampai 500 karakter).' };
  }
  if (containsHtmlMarkup(pertanyaan)) {
    return { ok: false, error: 'Pertanyaan harus berupa teks biasa, bukan HTML.' };
  }

  // 7. Tepat 4 pilihan yang berbeda dan tidak kosong
  if (!Array.isArray(obj.pilihan) || obj.pilihan.length !== 4) {
    return { ok: false, error: 'Soal harus memiliki tepat 4 pilihan jawaban.' };
  }
  const pilihanClean: string[] = [];
  for (let i = 0; i < 4; i++) {
    const opt = normalizePlainText(obj.pilihan[i]);
    if (opt.length < 1 || opt.length > 180) {
      return {
        ok: false,
        error: `Pilihan ${['A', 'B', 'C', 'D'][i]} tidak boleh kosong dan maksimal 180 karakter.`,
      };
    }
    if (containsHtmlMarkup(opt)) {
      return {
        ok: false,
        error: `Pilihan ${['A', 'B', 'C', 'D'][i]} harus berupa teks biasa, bukan HTML.`,
      };
    }
    pilihanClean.push(opt);
  }
  const uniqueOpts = new Set(pilihanClean.map((p) => p.toLowerCase()));
  if (uniqueOpts.size !== 4) {
    return { ok: false, error: 'Keempat pilihan jawaban harus berbeda satu sama lain.' };
  }

  // 8. Indeks jawaban benar (0-3)
  const idxNum = strictNumber(obj.indeksBenar);
  if (!Number.isInteger(idxNum) || idxNum < 0 || idxNum > 3) {
    return { ok: false, error: 'Indeks jawaban benar harus bernilai 0, 1, 2, atau 3.' };
  }
  const indeksBenar = idxNum as 0 | 1 | 2 | 3;

  // 9. Penjelasan
  const penjelasan = normalizePlainText(obj.penjelasan);
  if (penjelasan.length < 8 || penjelasan.length > 800) {
    return { ok: false, error: 'Penjelasan harus diisi (8 sampai 800 karakter).' };
  }
  if (containsHtmlMarkup(penjelasan)) {
    return { ok: false, error: 'Penjelasan harus berupa teks biasa, bukan HTML.' };
  }

  // 10. Contoh singkat (opsional)
  const contohSingkat = normalizePlainText(obj.contohSingkat);
  if (contohSingkat.length > 400) {
    return { ok: false, error: 'Contoh singkat maksimal 400 karakter.' };
  }
  if (contohSingkat && containsHtmlMarkup(contohSingkat)) {
    return { ok: false, error: 'Contoh singkat harus berupa teks biasa, bukan HTML.' };
  }

  // 11. Status
  const rawStatus = normalizePlainText(obj.status) as StatusSoal;
  const status: StatusSoal = options?.forcedStatus
    ? options.forcedStatus
    : VALID_STATUS_SOAL.includes(rawStatus)
      ? rawStatus
      : 'Draf';

  // 12. Asal
  const rawAsal = normalizePlainText(obj.asal) as AsalSoal;
  const validAsal: AsalSoal[] = [
    'Manual',
    'Matematika Otomatis',
    'Bantuan AI Luar',
    'Impor JSON',
    'Pulihkan Cadangan',
  ];
  const asal: AsalSoal = options?.forcedAsal
    ? options.forcedAsal
    : validAsal.includes(rawAsal)
      ? rawAsal
      : 'Manual';

  // 13. Optional ID (validated if provided)
  let id: string | undefined;
  if (options?.allowCustomId && typeof obj.id === 'string' && obj.id.trim().length > 0) {
    const cleanId = obj.id.trim();
    if (!/^[A-Za-z0-9_-]{3,80}$/.test(cleanId)) {
      return {
        ok: false,
        error: 'ID soal hanya boleh berisi huruf, angka, tanda hubung (-), atau garis bawah (_) (3–80 karakter).',
      };
    }
    id = cleanId;
  }

  return {
    ok: true,
    data: {
      id,
      kodePeta,
      kelas,
      mataPelajaran: mapelRaw,
      topik,
      tingkat,
      pertanyaan,
      pilihan: pilihanClean as [string, string, string, string],
      indeksBenar,
      penjelasan,
      contohSingkat,
      status,
      asal,
    },
  };
}

export function validatePetaKurikulumPatch(
  raw: unknown
):
  | {
      ok: true;
      data: {
        elemenCp: string;
        topik: string;
        tujuanPembelajaran: string;
        teksCpResmi: string;
        status: StatusPetaKurikulum;
      };
    }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Data perubahan peta kurikulum tidak valid.' };
  }
  const obj = raw as Record<string, unknown>;
  const elemenCp = normalizePlainText(obj.elemenCp);
  const topik = normalizePlainText(obj.topik);
  const tujuanPembelajaran = normalizePlainText(obj.tujuanPembelajaran);
  const teksCpResmi = normalizePlainText(obj.teksCpResmi);
  const rawStatus = normalizePlainText(obj.status);

  if (elemenCp.length < 2 || elemenCp.length > 140) {
    return { ok: false, error: 'Elemen CP harus diisi (2 sampai 140 karakter).' };
  }
  if (topik.length < 2 || topik.length > 120) {
    return { ok: false, error: 'Topik harus diisi (2 sampai 120 karakter).' };
  }
  if (tujuanPembelajaran.length < 8 || tujuanPembelajaran.length > 400) {
    return { ok: false, error: 'Tujuan pembelajaran harus diisi (8 sampai 400 karakter).' };
  }
  if (teksCpResmi.length > 3000) {
    return { ok: false, error: 'Teks CP resmi maksimal 3000 karakter.' };
  }
  if (
    containsHtmlMarkup(elemenCp) ||
    containsHtmlMarkup(topik) ||
    containsHtmlMarkup(tujuanPembelajaran) ||
    containsHtmlMarkup(teksCpResmi)
  ) {
    return { ok: false, error: 'Isi peta kurikulum harus berupa teks biasa, bukan HTML.' };
  }

  const status: StatusPetaKurikulum =
    rawStatus === 'Sudah dicek' ? 'Sudah dicek' : 'Perlu dicek guru';

  return {
    ok: true,
    data: {
      elemenCp,
      topik,
      tujuanPembelajaran,
      teksCpResmi,
      status,
    },
  };
}

/**
 * Generates a normalized content signature used to detect duplicate questions during JSON import.
 */
export function buildQuestionContentFingerprint(q: {
  kelas: number;
  mataPelajaran: string;
  pertanyaan: string;
  pilihan: readonly string[];
}): string {
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  return [
    String(q.kelas),
    norm(q.mataPelajaran),
    norm(q.pertanyaan),
    ...q.pilihan.map(norm).sort(),
  ].join('||');
}

export function validateReviewerName(
  raw: unknown
): { ok: true; value: string } | { ok: false; error: string } {
  const clean = normalizePlainText(raw);
  if (clean.length < 2 || clean.length > 80) {
    return {
      ok: false,
      error: 'Nama pemeriksa wajib diisi (2 sampai 80 karakter) sebelum menyetujui soal.',
    };
  }
  if (containsHtmlMarkup(clean)) {
    return { ok: false, error: 'Nama pemeriksa harus berupa teks biasa, bukan HTML.' };
  }
  return { ok: true, value: clean };
}

export function sanitizeBankSoalCheckReport(raw: unknown): BankSoalCheckReport | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const statusRaw = obj.statusHitungan;
  const statusHitungan: StatusPemeriksaanHitungan =
    statusRaw === 'cocok' || statusRaw === 'berbeda' || statusRaw === 'manusia'
      ? statusRaw
      : 'manusia';
  const catatanHitungan =
    normalizePlainText(obj.catatanHitungan).slice(0, 300) || 'Harus diperiksa manusia';
  const cleanList = (v: unknown): string[] => {
    if (!Array.isArray(v)) return [];
    return v
      .map((item) => normalizePlainText(item).slice(0, 300))
      .filter((item) => item.length > 0 && !containsHtmlMarkup(item))
      .slice(0, 10);
  };
  return {
    statusHitungan,
    catatanHitungan: containsHtmlMarkup(catatanHitungan)
      ? 'Harus diperiksa manusia'
      : catatanHitungan,
    tandaKuning: cleanList(obj.tandaKuning),
    tandaMerah: cleanList(obj.tandaMerah),
  };
}

export type ParsedJsonLocationResult =
  | { ok: true; data: unknown; strippedFence: boolean }
  | {
      ok: false;
      error: string;
      line: number;
      column: number;
      snippet: string;
    };

function indexToLineColumn(text: string, charIndex: number): { line: number; column: number } {
  const safeIdx = Math.max(0, Math.min(text.length, charIndex));
  let line = 1;
  let lastNewline = -1;
  for (let i = 0; i < safeIdx; i++) {
    if (text[i] === '\n') {
      line += 1;
      lastNewline = i;
    }
  }
  return { line, column: safeIdx - lastNewline };
}

function buildLineSnippet(text: string, lineNumber: number): string {
  const lines = text.split('\n');
  const idx = Math.max(0, Math.min(lines.length - 1, lineNumber - 1));
  const target = (lines[idx] ?? '').trim();
  if (!target) return '(baris kosong)';
  return target.length > 110 ? `${target.slice(0, 110)}...` : target;
}

/**
 * Mengurai teks JSON hasil tempel admin, termasuk blok markdown ```json ... ```.
 * Jika JSON rusak, mengembalikan lokasi masalah (baris dan kolom pada teks asli)
 * dalam Bahasa Indonesia yang mudah dipahami tanpa menghapus isi teks tempel.
 */
export function parsePastedJsonWithLocation(rawText: string): ParsedJsonLocationResult {
  const normalizedOriginal = rawText.replace(/\r\n/g, '\n');
  if (!normalizedOriginal.trim()) {
    return {
      ok: false,
      error: 'Kotak "Tempel Hasil" masih kosong. Tempelkan hasil JSON terlebih dahulu.',
      line: 1,
      column: 1,
      snippet: '',
    };
  }

  let jsonCandidate = normalizedOriginal;
  let baseOffset = 0;
  let strippedFence = false;

  // Dukung blok markdown ```json ... ``` atau ``` ... ```
  const fenceRegex = /```(?:json)?[ \t]*\n([\s\S]*?)```/i;
  const fenceMatch = fenceRegex.exec(normalizedOriginal);
  if (fenceMatch && typeof fenceMatch.index === 'number') {
    const fullMatch = fenceMatch[0];
    const inner = fenceMatch[1];
    const innerRelIdx = fullMatch.indexOf(inner);
    jsonCandidate = inner;
    baseOffset = fenceMatch.index + Math.max(0, innerRelIdx);
    strippedFence = true;
  } else {
    // Jika pengguna hanya menempel bagian pembuka ```json tanpa penutup ```
    const openFenceOnly = /^\s*```(?:json)?[ \t]*\n/i.exec(normalizedOriginal);
    if (openFenceOnly) {
      baseOffset = openFenceOnly[0].length;
      jsonCandidate = normalizedOriginal.slice(baseOffset);
      strippedFence = true;
    }
  }

  try {
    const parsed: unknown = JSON.parse(jsonCandidate);
    return { ok: true, data: parsed, strippedFence };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);

    // 1. Cari format "line X column Y" (V8 Node 20/22 / Firefox / Safari)
    const lineColMatch = rawMsg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    // 2. Cari format "at position N" (V8 / Chromium / Node)
    const posMatch = rawMsg.match(/position\s+(\d+)/i);

    let line = 1;
    let column = 1;

    if (posMatch) {
      const localPos = Number(posMatch[1]);
      if (Number.isFinite(localPos)) {
        const lc = indexToLineColumn(normalizedOriginal, baseOffset + localPos);
        line = lc.line;
        column = lc.column;
      }
    } else if (lineColMatch) {
      const localLine = Number(lineColMatch[1]);
      const localCol = Number(lineColMatch[2]);
      const baseLoc = indexToLineColumn(normalizedOriginal, baseOffset);
      line = baseLoc.line + Math.max(0, localLine - 1);
      column = localLine === 1 ? baseLoc.column + Math.max(0, localCol - 1) : Math.max(1, localCol);
    } else {
      // Fallback: cari baris terakhir yang tidak kosong jika akhir berkas terpotong
      const trimmedEndIdx = Math.max(0, normalizedOriginal.trimEnd().length - 1);
      const lc = indexToLineColumn(normalizedOriginal, trimmedEndIdx);
      line = lc.line;
      column = lc.column;
    }

    const snippet = buildLineSnippet(normalizedOriginal, line);

    let hint = 'Periksa tanda koma, tanda kutip ganda ("), atau kurung kurawal/siku di sekitar lokasi ini.';
    if (/unexpected end of json|unterminated/i.test(rawMsg)) {
      hint = 'JSON tampak terpotong sebelum selesai (kurung penutup "]" atau "}" atau tanda kutip belum lengkap).';
    } else if (/expected ','|after array element|after property value/i.test(rawMsg)) {
      hint = 'Kemungkinan ada tanda koma (,) yang terlewat atau kurung penutup yang kurang.';
    } else if (/expected double-quoted property name|unexpected token ['}]/i.test(rawMsg)) {
      hint = 'Kemungkinan ada koma berlebih di akhir daftar (trailing comma) atau nama kunci tidak memakai tanda kutip ganda (").';
    } else if (/bad control character|unterminated string/i.test(rawMsg)) {
      hint = 'Ada tanda kutip yang belum ditutup atau baris baru di dalam teks JSON.';
    }

    return {
      ok: false,
      error: `Format JSON bermasalah di baris ${line}, kolom ${column}. ${hint}`,
      line,
      column,
      snippet,
    };
  }
}
