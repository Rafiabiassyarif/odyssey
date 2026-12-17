import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { GradeLevel, SubjectId } from './src/types/game.ts';
import {
  ACUAN_CP_LABEL,
  PETA_KURIKULUM_BY_KODE,
  isMapelCocokUntukKelas,
  mergePetaKurikulum,
  type PetaKurikulumFileData,
  type PetaKurikulumOverride,
} from './src/data/petaKurikulum.ts';
import {
  VALID_GRADES,
  VALID_STATUS_SOAL,
  VALID_SUBJECT_IDS,
  buildQuestionContentFingerprint,
  parsePastedJsonWithLocation,
  sanitizeBankSoalCheckReport,
  validateBankSoalInput,
  validatePetaKurikulumPatch,
  validateReviewerName,
  type BankSoalFileData,
  type BankSoalImportMode,
  type BankSoalImportRejectedItem,
  type BankSoalItem,
  type StatusSoal,
} from './src/data/bankSoalValidation.ts';
import {
  analyzeQuestionQuality,
  createDuplicatePoolEntry,
  findDuplicateOrNearDuplicate,
  generateAutoMathCandidates,
  getAutoMathSpec,
  type DuplicatePoolEntry,
  type QuestionRequestContext,
} from './src/data/bankSoalChecker.ts';
import { getAllCurriculumQuestions } from './src/data/curriculum.ts';
import {
  createDefaultAllStagesIslandConfig,
  sanitizePengaturanPulauMap,
  validateStageIslandConfig,
  type PengaturanPulauFileData,
  type StageIslandConfig,
} from './src/data/pengaturanPulau.ts';
import {
  BUILTIN_STAGE_COUNT,
  createEmptyKontenTambahan,
  sanitizeKontenTambahan,
  validateKontenTambahan,
  type KontenTambahanData,
} from './src/data/kontenTambahan.ts';
import { STUDENT_VARIANTS } from './src/data/characters.ts';
import { applyKontenTambahan } from './src/utils/kontenTambahanRuntime.ts';
import {
  SPONSOR_LOGO_FILE_RE,
  SPONSOR_LOGO_MAX_BYTES,
  sanitizeSponsorData,
  type SponsorData,
} from './src/data/sponsor.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// `npm start` menjalankan `tsx server.ts --production` (bisa di Windows maupun Linux tanpa set NODE_ENV manual)
if (process.argv.includes('--production')) process.env.NODE_ENV = 'production';
const IS_PROD = process.env.NODE_ENV === 'production';

// Persistent admin/game data directory (defaults to <project>/data when DATA_DIR is empty)
const HAS_EXPLICIT_DATA_DIR = Boolean(
  process.env.DATA_DIR && process.env.DATA_DIR.trim().length > 0
);
const DATA_DIR = HAS_EXPLICIT_DATA_DIR
  ? path.resolve(process.env.DATA_DIR!.trim())
  : path.resolve(__dirname, 'data');

const DATA_AUDIO_DIR = path.resolve(DATA_DIR, 'audio');
const DATA_NASKAH_FILE = path.resolve(DATA_DIR, 'naskah.csv');
const DATA_PEMERAN_FILE = path.resolve(DATA_DIR, 'pemeran-suara.json');
const DATA_BANK_SOAL_FILE = path.resolve(DATA_DIR, 'bank-soal.json');
const DATA_PETA_KURIKULUM_FILE = path.resolve(DATA_DIR, 'peta-kurikulum.json');
const DATA_PENGATURAN_PULAU_FILE = path.resolve(DATA_DIR, 'pengaturan-pulau.json');
const DATA_KONTEN_TAMBAHAN_FILE = path.resolve(DATA_DIR, 'konten-tambahan.json');
const DATA_SPONSOR_FILE = path.resolve(DATA_DIR, 'sponsor.json');
const DATA_SPONSOR_LOGO_DIR = path.resolve(DATA_DIR, 'sponsor-logo');
const DATA_RIWAYAT_DIR = path.resolve(DATA_DIR, 'riwayat');
const DATA_ADMIN_SESSIONS_FILE = HAS_EXPLICIT_DATA_DIR
  ? path.resolve(DATA_DIR, '.admin-sessions.json')
  : path.resolve(os.tmpdir(), 'odyssey-pelajar-admin-sessions.json');
const LEADERBOARD_FILE = path.resolve(DATA_DIR, 'leaderboard.json');

// Built-in audio directory: public/audio in development, dist/audio in production build
const BUILTIN_AUDIO_DIR = IS_PROD
  ? path.resolve(__dirname, 'dist', 'audio')
  : path.resolve(__dirname, 'public', 'audio');

const VALID_AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a']);
const VALID_AUDIO_ID_RE = /^(stage(0[1-9]|1\d|20)|umum)\/[a-z0-9_-]+$/;
const VALID_VOICE_CODES = new Set(['M1', 'M2', 'M3', 'M4', 'M5', 'F1', 'F2', 'F3', 'F4', 'F5']);
const MAX_MP3_BYTES = 2 * 1024 * 1024;
const MAX_UPLOAD_FILES_PER_REQUEST = 20;

const SESSION_COOKIE_NAME = 'odyssey_admin_session';
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 jam
const LOGIN_MAX_FAILURES = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 menit

interface AdminSessionRecord {
  expiresAt: number;
  embedded: boolean;
}

const adminSessions = new Map<string, AdminSessionRecord>();
const loginFailuresByIp = new Map<string, number[]>();

// =========================================================================
// SECURITY HELPERS (Timing-safe auth, cookies, rate-limiting, Origin, atomic writes)
// =========================================================================

function timingSafeEqualStr(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getAdminAuthConfig():
  | { configured: true; username: string; password: string }
  | { configured: false } {
  const username = process.env.ADMIN_USERNAME ?? '';
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!username.trim() || !password) {
    return { configured: false };
  }
  if (IS_PROD && password.length < 12) {
    return { configured: false };
  }
  return { configured: true, username, password };
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

function loadAdminSessionsFromDisk(): void {
  try {
    if (!fs.existsSync(DATA_ADMIN_SESSIONS_FILE)) return;
    const raw = fs.readFileSync(DATA_ADMIN_SESSIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, { expiresAt?: unknown; embedded?: unknown }>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
    const now = Date.now();
    for (const [tokenHash, rec] of Object.entries(parsed)) {
      if (!/^[a-f0-9]{64}$/.test(tokenHash)) continue;
      if (typeof rec?.expiresAt === 'number' && rec.expiresAt > now) {
        adminSessions.set(tokenHash, {
          expiresAt: rec.expiresAt,
          embedded: Boolean(rec.embedded),
        });
      }
    }
  } catch {
    // Abaikan jika file sesi belum ada atau tidak terbaca
  }
}

function saveAdminSessionsToDisk(): void {
  try {
    const now = Date.now();
    const active: Record<string, AdminSessionRecord> = {};
    for (const [tokenHash, rec] of adminSessions.entries()) {
      if (rec.expiresAt > now) {
        active[tokenHash] = rec;
      } else {
        adminSessions.delete(tokenHash);
      }
    }
    writeFileAtomic(DATA_ADMIN_SESSIONS_FILE, JSON.stringify(active, null, 2), 0o600);
  } catch {
    // Abaikan secara aman jika sistem berkas hanya-baca
  }
}

loadAdminSessionsFromDisk();

function getValidAdminSession(
  req: express.Request
): { tokenHash: string; record: AdminSessionRecord } | null {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token || token.length < 32) return null;
  const tokenHash = hashSessionToken(token);
  let session = adminSessions.get(tokenHash);
  if (!session) {
    loadAdminSessionsFromDisk();
    session = adminSessions.get(tokenHash);
  }
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    adminSessions.delete(tokenHash);
    saveAdminSessionsToDisk();
    return null;
  }
  return { tokenHash, record: session };
}

function getValidAdminSessionToken(req: express.Request): string | null {
  return getValidAdminSession(req)?.tokenHash ?? null;
}

function isEmbeddedCookieContext(req: express.Request): boolean {
  if (req.body && typeof req.body === 'object' && (req.body as { embedded?: unknown }).embedded === true) {
    return true;
  }
  const secFetchSite = (req.get('sec-fetch-site') || '').toLowerCase();
  const secFetchDest = (req.get('sec-fetch-dest') || '').toLowerCase();
  return secFetchSite === 'cross-site' || secFetchDest === 'iframe';
}

function setAdminSessionCookie(res: express.Response, token: string, embedded: boolean): void {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  const sameSitePart = embedded ? 'SameSite=None; Partitioned' : 'SameSite=Strict';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Secure; ${sameSitePart}; Path=/; Max-Age=${maxAgeSec}`
  );
}

function clearAdminSessionCookie(res: express.Response, embedded: boolean): void {
  const sameSitePart = embedded ? 'SameSite=None; Partitioned' : 'SameSite=Strict';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; ${sameSitePart}; Path=/; Max-Age=0`
  );
}

function getClientIp(req: express.Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function pruneLoginFailures(ip: string, now: number): number[] {
  const arr = loginFailuresByIp.get(ip);
  if (!arr) return [];
  const recent = arr.filter((ts) => now - ts < LOGIN_WINDOW_MS);
  if (recent.length === 0) {
    loginFailuresByIp.delete(ip);
  } else {
    loginFailuresByIp.set(ip, recent);
  }
  return recent;
}

function recordLoginFailure(ip: string): void {
  const now = Date.now();
  const recent = pruneLoginFailures(ip, now);
  recent.push(now);
  loginFailuresByIp.set(ip, recent);
  // Periodic memory cleanup if many distinct IPs hit login
  if (loginFailuresByIp.size > 1000) {
    for (const key of loginFailuresByIp.keys()) {
      pruneLoginFailures(key, now);
    }
  }
}

function isAllowedOrigin(req: express.Request): boolean {
  const originHeader = req.get('origin');
  if (!originHeader) return false;
  let parsedOrigin: string;
  try {
    parsedOrigin = new URL(originHeader).origin;
  } catch {
    return false;
  }

  const allowed = new Set<string>();
  const host = req.get('host');
  if (host) {
    allowed.add(`${req.protocol}://${host}`);
    if (req.secure) {
      allowed.add(`https://${host}`);
    }
    if (host.startsWith('localhost:') || host.startsWith('127.0.0.1:') || host === 'localhost' || host === '127.0.0.1') {
      allowed.add(`http://${host}`);
      allowed.add(`https://${host}`);
    }
  }

  if (req.app.get('trust proxy')) {
    const fwdHost = (req.get('x-forwarded-host') || '').split(',')[0].trim();
    const fwdProto = (req.get('x-forwarded-proto') || '').split(',')[0].trim() || 'https';
    if (fwdHost) {
      allowed.add(`${fwdProto}://${fwdHost}`);
    }
  }

  if (process.env.APP_URL) {
    try {
      allowed.add(new URL(process.env.APP_URL).origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }

  return allowed.has(parsedOrigin);
}

function requireSameOrigin(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ error: 'Permintaan ditolak: Origin tidak cocok dengan alamat game.' });
    return;
  }
  next();
}

function requireAdminSession(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (!getValidAdminSessionToken(req)) {
    res.status(401).json({ error: 'Sesi admin tidak sah.' });
    return;
  }
  next();
}

function writeFileAtomic(targetPath: string, data: Buffer | string, mode?: number): void {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(
    dir,
    `.${path.basename(targetPath)}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`
  );
  try {
    if (typeof data === 'string') {
      fs.writeFileSync(tmpPath, data, mode ? { encoding: 'utf8', mode } : 'utf8');
    } else {
      fs.writeFileSync(tmpPath, data, mode ? { mode } : undefined);
    }
    if (mode) {
      try {
        fs.chmodSync(tmpPath, mode);
      } catch {
        // Abaikan jika platform tidak mendukung chmod
      }
    }
    fs.renameSync(tmpPath, targetPath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore cleanup errors
    }
    throw err;
  }
}

const MAX_VERSION_BACKUPS_PER_FILE = 20;

/**
 * Menyimpan salinan versi sebelumnya ke DATA_DIR/riwayat sebelum menimpa berkas utama secara atomik.
 */
function writeFileAtomicWithBackup(targetPath: string, data: string, backupPrefix: string): void {
  if (fs.existsSync(targetPath)) {
    try {
      const prevContent = fs.readFileSync(targetPath, 'utf8');
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFileName = `${backupPrefix}.${stamp}.${crypto.randomBytes(2).toString('hex')}.json`;
      const backupPath = path.resolve(DATA_RIWAYAT_DIR, backupFileName);
      if (backupPath.startsWith(DATA_RIWAYAT_DIR + path.sep)) {
        writeFileAtomic(backupPath, prevContent);
      }
      // Pangkas salinan lama agar folder riwayat tetap rapi
      const existingBackups = fs
        .readdirSync(DATA_RIWAYAT_DIR)
        .filter((name) => name.startsWith(`${backupPrefix}.`) && name.endsWith('.json'))
        .sort();
      if (existingBackups.length > MAX_VERSION_BACKUPS_PER_FILE) {
        const toDelete = existingBackups.slice(0, existingBackups.length - MAX_VERSION_BACKUPS_PER_FILE);
        for (const oldName of toDelete) {
          const oldPath = path.resolve(DATA_RIWAYAT_DIR, oldName);
          if (oldPath.startsWith(DATA_RIWAYAT_DIR + path.sep)) {
            try {
              fs.unlinkSync(oldPath);
            } catch {
              // Abaikan kesalahan hapus berkas lama
            }
          }
        }
      }
    } catch {
      // Tetap lanjutkan penulisan utama bila salinan riwayat gagal dibuat
    }
  }
  writeFileAtomic(targetPath, data);
}

// =========================================================================
// BANK SOAL & PETA KURIKULUM PERSISTENT STORES
// =========================================================================

const BUILTIN_QUESTION_IDS = new Set<string>();
const BUILTIN_QUESTION_FINGERPRINTS = new Set<string>();
const BUILTIN_DUPLICATE_POOL: DuplicatePoolEntry[] = [];

(() => {
  const builtinBank = getAllCurriculumQuestions();
  for (const [subjectId, list] of Object.entries(builtinBank)) {
    for (const q of list) {
      BUILTIN_QUESTION_IDS.add(q.id);
      for (const g of q.grades) {
        BUILTIN_QUESTION_FINGERPRINTS.add(
          buildQuestionContentFingerprint({
            kelas: g,
            mataPelajaran: subjectId,
            pertanyaan: q.question,
            pilihan: q.options,
          })
        );
        BUILTIN_DUPLICATE_POOL.push(
          createDuplicatePoolEntry({
            id: q.id,
            kelas: g,
            mataPelajaran: subjectId as SubjectId,
            pertanyaan: q.question,
            pilihan: q.options,
            indeksBenar: q.correctIndex,
          })
        );
      }
    }
  }
})();

const MAPEL_SHORT_CODE: Record<SubjectId, string> = {
  matematika: 'mtk',
  ipas: 'ipas',
  ipa: 'ipa',
  ips: 'ips',
  bahasa_indonesia: 'bin',
  pancasila: 'pp',
  bahasa_inggris: 'big',
  informatika: 'inf',
};

function generateUniqueBankSoalId(
  kelas: GradeLevel,
  mataPelajaran: SubjectId,
  usedIds: Set<string>
): string {
  const shortCode = MAPEL_SHORT_CODE[mataPelajaran] ?? 'soal';
  for (let attempt = 0; attempt < 20; attempt++) {
    const candidate = `bs_${kelas}_${shortCode}_${Date.now().toString(36)}_${crypto
      .randomBytes(2)
      .toString('hex')}`;
    if (!BUILTIN_QUESTION_IDS.has(candidate) && !usedIds.has(candidate)) {
      usedIds.add(candidate);
      return candidate;
    }
  }
  const fallback = `bs_${kelas}_${shortCode}_${crypto.randomBytes(6).toString('hex')}`;
  usedIds.add(fallback);
  return fallback;
}

function createEmptyBankSoalData(): BankSoalFileData {
  return {
    version: 1,
    updatedAt: '',
    disabledBuiltinIds: [],
    questions: [],
  };
}

/**
 * File data JSON rusak (gagal di-parse): simpan salinannya sebagai <file>.corrupt-<waktu> dan
 * catat keras di log, supaya isi lama tidak hilang diam-diam saat penyimpanan berikutnya menimpa file.
 */
function quarantineCorruptFile(filePath: string, err: unknown): void {
  try {
    if (!fs.existsSync(filePath)) return;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const target = `${filePath}.corrupt-${stamp}`;
    fs.copyFileSync(filePath, target);
    console.error(`[DATA RUSAK] ${filePath} tidak bisa dibaca; salinan disimpan di ${target}.`, err);
  } catch (copyErr) {
    console.error(`[DATA RUSAK] ${filePath} tidak bisa dibaca dan gagal disalin.`, err, copyErr);
  }
}

function loadBankSoalFromDisk(): BankSoalFileData {
  try {
    if (!fs.existsSync(DATA_BANK_SOAL_FILE)) {
      return createEmptyBankSoalData();
    }
    const raw = fs.readFileSync(DATA_BANK_SOAL_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<BankSoalFileData>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyBankSoalData();
    }
    const disabledBuiltinIds = Array.isArray(parsed.disabledBuiltinIds)
      ? Array.from(
          new Set(
            parsed.disabledBuiltinIds.filter(
              (id): id is string => typeof id === 'string' && BUILTIN_QUESTION_IDS.has(id)
            )
          )
        )
      : [];

    const questions: BankSoalItem[] = [];
    const seenIds = new Set<string>();
    if (Array.isArray(parsed.questions)) {
      for (const rawItem of parsed.questions) {
        const res = validateBankSoalInput(rawItem, { allowCustomId: true });
        if (!res.ok) continue;
        const rawObj = rawItem as unknown as Record<string, unknown>;
        const id =
          res.data.id && !BUILTIN_QUESTION_IDS.has(res.data.id) && !seenIds.has(res.data.id)
            ? res.data.id
            : generateUniqueBankSoalId(res.data.kelas, res.data.mataPelajaran, seenIds);
        seenIds.add(id);
        const reviewerCheck =
          typeof rawObj.diperiksaOleh === 'string' && rawObj.diperiksaOleh.trim()
            ? validateReviewerName(rawObj.diperiksaOleh)
            : null;
        const disetujuiPada =
          typeof rawObj.disetujuiPada === 'string' && rawObj.disetujuiPada.trim()
            ? rawObj.disetujuiPada.trim()
            : undefined;
        const pemeriksaan = sanitizeBankSoalCheckReport(rawObj.pemeriksaan);

        questions.push({
          id,
          kodePeta: res.data.kodePeta,
          kelas: res.data.kelas,
          mataPelajaran: res.data.mataPelajaran,
          topik: res.data.topik,
          tingkat: res.data.tingkat,
          pertanyaan: res.data.pertanyaan,
          pilihan: res.data.pilihan,
          indeksBenar: res.data.indeksBenar,
          penjelasan: res.data.penjelasan,
          contohSingkat: res.data.contohSingkat,
          status: res.data.status,
          asal: res.data.asal,
          diubahPada:
            typeof rawObj.diubahPada === 'string' && rawObj.diubahPada
              ? rawObj.diubahPada
              : new Date().toISOString(),
          ...(reviewerCheck && reviewerCheck.ok ? { diperiksaOleh: reviewerCheck.value } : {}),
          ...(disetujuiPada ? { disetujuiPada } : {}),
          ...(pemeriksaan ? { pemeriksaan } : {}),
        });
      }
    }

    return {
      version: 1,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      disabledBuiltinIds,
      questions,
    };
  } catch (err) {
    quarantineCorruptFile(DATA_BANK_SOAL_FILE, err);
    return createEmptyBankSoalData();
  }
}

function saveBankSoalToDisk(data: BankSoalFileData): void {
  data.updatedAt = new Date().toISOString();
  writeFileAtomicWithBackup(DATA_BANK_SOAL_FILE, JSON.stringify(data, null, 2), 'bank-soal');
}

function createEmptyPetaKurikulumData(): PetaKurikulumFileData {
  return {
    version: 1,
    updatedAt: '',
    overrides: {},
  };
}

function loadPetaKurikulumFromDisk(): PetaKurikulumFileData {
  try {
    if (!fs.existsSync(DATA_PETA_KURIKULUM_FILE)) {
      return createEmptyPetaKurikulumData();
    }
    const raw = fs.readFileSync(DATA_PETA_KURIKULUM_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PetaKurikulumFileData>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyPetaKurikulumData();
    }
    const overrides: Record<string, PetaKurikulumOverride> = {};
    if (parsed.overrides && typeof parsed.overrides === 'object' && !Array.isArray(parsed.overrides)) {
      for (const [kode, val] of Object.entries(parsed.overrides)) {
        if (!Object.prototype.hasOwnProperty.call(PETA_KURIKULUM_BY_KODE, kode)) continue;
        const checked = validatePetaKurikulumPatch(val);
        if (!checked.ok) continue;
        const rawObj = val as Record<string, unknown>;
        const reviewerCheck =
          typeof rawObj.diperiksaOleh === 'string' && rawObj.diperiksaOleh.trim()
            ? validateReviewerName(rawObj.diperiksaOleh)
            : null;
        overrides[kode] = {
          ...checked.data,
          ...(reviewerCheck && reviewerCheck.ok ? { diperiksaOleh: reviewerCheck.value } : {}),
          diubahPada:
            typeof rawObj.diubahPada === 'string' && rawObj.diubahPada
              ? rawObj.diubahPada
              : undefined,
        };
      }
    }
    return {
      version: 1,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      overrides,
    };
  } catch {
    return createEmptyPetaKurikulumData();
  }
}

function savePetaKurikulumToDisk(data: PetaKurikulumFileData): void {
  data.updatedAt = new Date().toISOString();
  writeFileAtomicWithBackup(
    DATA_PETA_KURIKULUM_FILE,
    JSON.stringify(data, null, 2),
    'peta-kurikulum'
  );
}

function createDefaultPengaturanPulauData(): PengaturanPulauFileData {
  return {
    version: 1,
    updatedAt: '',
    stages: createDefaultAllStagesIslandConfig(),
  };
}

function loadKontenTambahanFromDisk(): KontenTambahanData {
  try {
    if (!fs.existsSync(DATA_KONTEN_TAMBAHAN_FILE)) return createEmptyKontenTambahan();
    const parsed = JSON.parse(fs.readFileSync(DATA_KONTEN_TAMBAHAN_FILE, 'utf8')) as Partial<KontenTambahanData>;
    const clean = sanitizeKontenTambahan(parsed);
    return {
      version: 1,
      updatedAt: typeof parsed?.updatedAt === 'string' ? parsed.updatedAt : '',
      stages: clean.stages,
      characters: clean.characters,
    };
  } catch (err) {
    quarantineCorruptFile(DATA_KONTEN_TAMBAHAN_FILE, err);
    return createEmptyKontenTambahan();
  }
}

const kontenTambahanStore: KontenTambahanData = loadKontenTambahanFromDisk();
const BUILTIN_CHARACTER_IDS: ReadonlySet<string> = new Set(STUDENT_VARIANTS.map((v) => v.id));
// Pasang stage tambahan ke LEVELS server supaya Pengaturan Pulau & validasi mengenal stage 21+.
applyKontenTambahan(kontenTambahanStore);

// =========================================================================
// SPONSOR / IKLAN DI PETA (warung & baliho merek)
// =========================================================================

function loadSponsorFromDisk(): SponsorData {
  try {
    if (!fs.existsSync(DATA_SPONSOR_FILE)) return sanitizeSponsorData(null);
    return sanitizeSponsorData(JSON.parse(fs.readFileSync(DATA_SPONSOR_FILE, 'utf8')));
  } catch (err) {
    quarantineCorruptFile(DATA_SPONSOR_FILE, err);
    return sanitizeSponsorData(null);
  }
}

let sponsorStore: SponsorData = loadSponsorFromDisk();

/** Hapus logo yang sudah tidak dipakai sponsor mana pun (hanya file berpola sp_*.ext). */
function pruneUnusedSponsorLogos(keep: ReadonlySet<string>, minAgeMs: number): void {
  try {
    if (!fs.existsSync(DATA_SPONSOR_LOGO_DIR)) return;
    const now = Date.now();
    for (const name of fs.readdirSync(DATA_SPONSOR_LOGO_DIR)) {
      if (!SPONSOR_LOGO_FILE_RE.test(name) || keep.has(name)) continue;
      const full = path.join(DATA_SPONSOR_LOGO_DIR, name);
      // Logo yang baru diunggah (belum sempat disimpan) dibiarkan dulu.
      if (now - fs.statSync(full).mtimeMs < minAgeMs) continue;
      fs.unlinkSync(full);
    }
  } catch (err) {
    console.warn('Gagal merapikan logo sponsor:', err);
  }
}

/** Cek tanda tangan file supaya yang diunggah benar-benar gambar PNG/JPEG/WebP. */
function detectSponsorImageExt(buf: Buffer): 'png' | 'jpg' | 'webp' | null {
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Jumlah stage yang bisa dimainkan: 20 bawaan + stage tambahan admin. */
function getTotalStageCount(): number {
  return BUILTIN_STAGE_COUNT + kontenTambahanStore.stages.length;
}

function loadPengaturanPulauFromDisk(): PengaturanPulauFileData {
  try {
    if (!fs.existsSync(DATA_PENGATURAN_PULAU_FILE)) {
      return createDefaultPengaturanPulauData();
    }
    const raw = fs.readFileSync(DATA_PENGATURAN_PULAU_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PengaturanPulauFileData>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createDefaultPengaturanPulauData();
    }
    return {
      version: 1,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      stages: sanitizePengaturanPulauMap(parsed.stages),
    };
  } catch (err) {
    quarantineCorruptFile(DATA_PENGATURAN_PULAU_FILE, err);
    return createDefaultPengaturanPulauData();
  }
}

function savePengaturanPulauToDisk(data: PengaturanPulauFileData): void {
  data.updatedAt = new Date().toISOString();
  writeFileAtomicWithBackup(
    DATA_PENGATURAN_PULAU_FILE,
    JSON.stringify(data, null, 2),
    'pengaturan-pulau'
  );
}

const bankSoalStore: BankSoalFileData = loadBankSoalFromDisk();
const petaKurikulumStore: PetaKurikulumFileData = loadPetaKurikulumFromDisk();
const pengaturanPulauStore: PengaturanPulauFileData = loadPengaturanPulauFromDisk();


function isSameBankSoalRecord(a: BankSoalItem, b: Omit<BankSoalItem, 'id' | 'diubahPada'>): boolean {
  return (
    a.kodePeta === b.kodePeta &&
    a.kelas === b.kelas &&
    a.mataPelajaran === b.mataPelajaran &&
    a.topik === b.topik &&
    a.tingkat === b.tingkat &&
    a.pertanyaan === b.pertanyaan &&
    a.pilihan[0] === b.pilihan[0] &&
    a.pilihan[1] === b.pilihan[1] &&
    a.pilihan[2] === b.pilihan[2] &&
    a.pilihan[3] === b.pilihan[3] &&
    a.indeksBenar === b.indeksBenar &&
    a.penjelasan === b.penjelasan &&
    a.contohSingkat === b.contohSingkat &&
    a.status === b.status
  );
}

// =========================================================================
// MP3 BINARY VALIDATOR & NASKAH CSV PARSER
// =========================================================================

const MPEG1_L3_BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const MPEG2_L3_BITRATES = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
const MPEG1_SAMPLE_RATES = [44100, 48000, 32000];
const MPEG2_SAMPLE_RATES = [22050, 24000, 16000];
const MPEG25_SAMPLE_RATES = [11025, 12000, 8000];

function parseMpegLayer3FrameLength(buf: Buffer, offset: number): number | null {
  if (offset < 0 || offset + 4 > buf.length) return null;
  const b0 = buf[offset];
  const b1 = buf[offset + 1];
  const b2 = buf[offset + 2];
  if (b0 !== 0xff || (b1 & 0xe0) !== 0xe0) return null;

  const versionBits = (b1 >> 3) & 0x03; // 00=2.5, 01=reserved, 10=2, 11=1
  const layerBits = (b1 >> 1) & 0x03;   // 01=Layer III (MP3)
  if (versionBits === 0x01 || layerBits !== 0x01) return null;

  const bitrateIdx = (b2 >> 4) & 0x0f;
  const sampleRateIdx = (b2 >> 2) & 0x03;
  const padding = (b2 >> 1) & 0x01;
  if (bitrateIdx === 0 || bitrateIdx === 15 || sampleRateIdx === 3) return null;

  const isMpeg1 = versionBits === 0x03;
  const bitrateKbps = isMpeg1 ? MPEG1_L3_BITRATES[bitrateIdx] : MPEG2_L3_BITRATES[bitrateIdx];
  const sampleRate =
    versionBits === 0x03
      ? MPEG1_SAMPLE_RATES[sampleRateIdx]
      : versionBits === 0x02
      ? MPEG2_SAMPLE_RATES[sampleRateIdx]
      : MPEG25_SAMPLE_RATES[sampleRateIdx];

  if (!bitrateKbps || !sampleRate) return null;

  const coeff = isMpeg1 ? 144 : 72;
  const frameLen = Math.floor((coeff * bitrateKbps * 1000) / sampleRate) + padding;
  if (frameLen < 24) return null;
  return frameLen;
}

function isValidMp3Buffer(buf: Buffer): boolean {
  if (buf.length < 128 || buf.length > MAX_MP3_BYTES) return false;

  let startOffset = 0;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    // ID3v2 header
    if (buf.length < 10) return false;
    if (buf[3] === 0xff || buf[4] === 0xff) return false;
    if ((buf[6] & 0x80) || (buf[7] & 0x80) || (buf[8] & 0x80) || (buf[9] & 0x80)) return false;
    const tagSize =
      ((buf[6] & 0x7f) << 21) |
      ((buf[7] & 0x7f) << 14) |
      ((buf[8] & 0x7f) << 7) |
      (buf[9] & 0x7f);
    const hasFooter = (buf[5] & 0x10) !== 0;
    startOffset = 10 + tagSize + (hasFooter ? 10 : 0);
    if (startOffset + 4 > buf.length) return false;
  }

  const scanLimit = Math.min(buf.length - 4, startOffset + 4096);
  for (let i = startOffset; i <= scanLimit; i++) {
    const frameLen = parseMpegLayer3FrameLength(buf, i);
    if (frameLen !== null) {
      const nextOffset = i + frameLen;
      // If there's room for a second MPEG frame, verify frame sync continuity
      if (nextOffset + 4 <= buf.length) {
        if (parseMpegLayer3FrameLength(buf, nextOffset) !== null) {
          return true;
        }
      } else if (nextOffset <= buf.length + 16) {
        // Valid single-frame MP3
        return true;
      }
    }
  }

  return false;
}

function getActiveNaskahPath(): string | null {
  if (fs.existsSync(DATA_NASKAH_FILE)) return DATA_NASKAH_FILE;
  const builtin = path.join(BUILTIN_AUDIO_DIR, 'naskah.csv');
  if (fs.existsSync(builtin)) return builtin;
  const fallbackPublic = path.resolve(__dirname, 'public', 'audio', 'naskah.csv');
  if (fs.existsSync(fallbackPublic)) return fallbackPublic;
  return null;
}

function extractValidAudioIdsFromCsvText(csvText: string): Set<string> {
  const ids = new Set<string>();
  const lines = csvText.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    let id = '';
    if (line.startsWith('"')) {
      const endQuote = line.indexOf('"', 1);
      if (endQuote > 1) id = line.slice(1, endQuote).trim();
    } else {
      const commaIdx = line.indexOf(',');
      id = (commaIdx >= 0 ? line.slice(0, commaIdx) : line).trim();
    }
    if (id && VALID_AUDIO_ID_RE.test(id)) {
      ids.add(id);
    }
  }
  return ids;
}

function getValidNaskahAudioIds(): Set<string> {
  const naskahPath = getActiveNaskahPath();
  if (!naskahPath) return new Set();
  try {
    const text = fs.readFileSync(naskahPath, 'utf8');
    return extractValidAudioIdsFromCsvText(text);
  } catch {
    return new Set();
  }
}

// =========================================================================
// AUDIO DIRECTORY SCANNING (DATA_DIR first, then BUILTIN_AUDIO_DIR)
// =========================================================================

function scanFolderAudioMap(baseDir: string, folderName: string, outMap: Map<string, number>): void {
  const safeFolder = folderName.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeFolder) return;
  const resolvedBase = path.resolve(baseDir);
  const targetDir = path.resolve(resolvedBase, safeFolder);
  if (!targetDir.startsWith(resolvedBase + path.sep)) return;
  try {
    if (!fs.existsSync(targetDir)) return;
    const entries = fs.readdirSync(targetDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (!VALID_AUDIO_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
      const fullPath = path.join(targetDir, entry.name);
      const stat = fs.statSync(fullPath);
      const rel = `${safeFolder}/${entry.name}`;
      outMap.set(rel, Math.floor(stat.mtimeMs));
    }
  } catch {
    // ignore unreadable dir
  }
}

function listAllSubfolders(baseDir: string): string[] {
  try {
    if (!fs.existsSync(baseDir)) return [];
    return fs
      .readdirSync(baseDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
  } catch {
    return [];
  }
}

function collectAudioIndexForFolders(folders: string[]): { files: string[]; versions: Record<string, number> } {
  const versionMap = new Map<string, number>();
  // Built-in first, then DATA_DIR overrides
  for (const folder of folders) {
    scanFolderAudioMap(BUILTIN_AUDIO_DIR, folder, versionMap);
  }
  for (const folder of folders) {
    scanFolderAudioMap(DATA_AUDIO_DIR, folder, versionMap);
  }
  const files = Array.from(versionMap.keys()).sort();
  const versions: Record<string, number> = {};
  for (const f of files) {
    const v = versionMap.get(f);
    if (typeof v === 'number') {
      versions[f.toLowerCase()] = v;
    }
  }
  return { files, versions };
}

// =========================================================================
// LEADERBOARD PERSISTENCE (unchanged behavior, stored in DATA_DIR)
// =========================================================================

interface CustomizationData {
  bodyStyle: 'putra' | 'putri' | 'hijab';
  skinTone: string;
  hairStyle: 'spiky' | 'bob' | 'ponytail' | 'curly' | 'neat' | 'twin';
  hairColor: string;
  headgear: string;
  backGear: string;
  weapon: string;
}

interface StoredLeaderboardEntry {
  id: string;
  name: string;
  schoolName: string;
  tier: 'SD' | 'SMP';
  grade: number;
  subject: string;
  highestLevel: number;
  totalStars: number;
  accuracy: number;
  score: number;
  customization: CustomizationData;
  updatedAt: string;
}

const INITIAL_SEED: StoredLeaderboardEntry[] = [
  {
    id: 'seed-1',
    name: 'Alya Rahmawati',
    schoolName: 'SMPN 1 Yogyakarta',
    tier: 'SMP',
    grade: 9,
    subject: 'matematika',
    highestLevel: 20,
    totalStars: 56,
    accuracy: 95,
    score: 14850,
    customization: {
      bodyStyle: 'hijab',
      skinTone: '#EBC09D',
      hairStyle: 'neat',
      hairColor: '#1E2430',
      headgear: 'scholar_crown',
      backGear: 'gold_mantle',
      weapon: 'nusantara_blade',
    },
    updatedAt: '2026-12-05T14:20:00.000Z',
  },
  {
    id: 'seed-2',
    name: 'Raka Mahendra',
    schoolName: 'SDN Menteng 01 Jakarta',
    tier: 'SD',
    grade: 6,
    subject: 'ipas',
    highestLevel: 18,
    totalStars: 49,
    accuracy: 92,
    score: 12940,
    customization: {
      bodyStyle: 'putra',
      skinTone: '#D49B6A',
      hairStyle: 'spiky',
      hairColor: '#1E2430',
      headgear: 'straw_hat',
      backGear: 'ocean_cape',
      weapon: 'star_staff',
    },
    updatedAt: '2026-12-05T13:15:00.000Z',
  },
  {
    id: 'seed-3',
    name: 'Nadia Putri Lestari',
    schoolName: 'SMPN 5 Bandung',
    tier: 'SMP',
    grade: 8,
    subject: 'ipa',
    highestLevel: 16,
    totalStars: 44,
    accuracy: 89,
    score: 11220,
    customization: {
      bodyStyle: 'putri',
      skinTone: '#F7D7C4',
      hairStyle: 'ponytail',
      hairColor: '#4A2C1D',
      headgear: 'smart_glasses',
      backGear: 'origami_wings',
      weapon: 'knowledge_tome',
    },
    updatedAt: '2026-12-05T11:40:00.000Z',
  },
  {
    id: 'seed-4',
    name: 'Bagas Prakoso',
    schoolName: 'SDN 03 Surabaya',
    tier: 'SD',
    grade: 5,
    subject: 'matematika',
    highestLevel: 14,
    totalStars: 38,
    accuracy: 88,
    score: 9480,
    customization: {
      bodyStyle: 'putra',
      skinTone: '#EBC09D',
      hairStyle: 'curly',
      hairColor: '#1E2430',
      headgear: 'captain_bandana',
      backGear: 'explorer_pack',
      weapon: 'compass_pen',
    },
    updatedAt: '2026-12-05T10:05:00.000Z',
  },
  {
    id: 'seed-5',
    name: 'Kirana Salsabila',
    schoolName: 'SMPN 2 Semarang',
    tier: 'SMP',
    grade: 7,
    subject: 'informatika',
    highestLevel: 12,
    totalStars: 33,
    accuracy: 91,
    score: 8360,
    customization: {
      bodyStyle: 'hijab',
      skinTone: '#F7D7C4',
      hairStyle: 'bob',
      hairColor: '#1E2430',
      headgear: 'explorer_headphones',
      backGear: 'wind_scarf',
      weapon: 'light_bow',
    },
    updatedAt: '2026-12-05T09:12:00.000Z',
  },
  {
    id: 'seed-6',
    name: 'Dimas Aditya',
    schoolName: 'SDN 07 Denpasar',
    tier: 'SD',
    grade: 4,
    subject: 'pancasila',
    highestLevel: 9,
    totalStars: 25,
    accuracy: 86,
    score: 6150,
    customization: {
      bodyStyle: 'putra',
      skinTone: '#D49B6A',
      hairStyle: 'neat',
      hairColor: '#1E2430',
      headgear: 'school_cap',
      backGear: 'school_bag',
      weapon: 'wooden_ruler',
    },
    updatedAt: '2026-12-04T19:30:00.000Z',
  },
  {
    id: 'seed-7',
    name: 'Zahra Aulia',
    schoolName: 'SMPN 4 Makassar',
    tier: 'SMP',
    grade: 9,
    subject: 'bahasa_inggris',
    highestLevel: 11,
    totalStars: 30,
    accuracy: 87,
    score: 7420,
    customization: {
      bodyStyle: 'putri',
      skinTone: '#A66E43',
      hairStyle: 'twin',
      hairColor: '#1E2430',
      headgear: 'straw_hat',
      backGear: 'wind_scarf',
      weapon: 'compass_pen',
    },
    updatedAt: '2026-12-04T16:10:00.000Z',
  },
];

function loadEntries(): StoredLeaderboardEntry[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LEADERBOARD_FILE)) {
      writeFileAtomic(LEADERBOARD_FILE, JSON.stringify(INITIAL_SEED, null, 2));
      return [...INITIAL_SEED];
    }
    const raw = fs.readFileSync(LEADERBOARD_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to initial seed in memory
  }
  return [...INITIAL_SEED];
}

function saveEntries(entries: StoredLeaderboardEntry[]): void {
  try {
    writeFileAtomic(LEADERBOARD_FILE, JSON.stringify(entries, null, 2));
  } catch {
    // Ignore read-only filesystem errors gracefully
  }
}

let leaderboardStore: StoredLeaderboardEntry[] = loadEntries();

// Batas kiriman peringkat: per IP (jendela 10 menit) + jeda minimum per id pelajar.
const LEADERBOARD_WINDOW_MS = 10 * 60 * 1000;
// Satu sekolah sering berbagi 1 IP (NAT): batas per IP harus cukup untuk satu kelas.
const LEADERBOARD_MAX_POSTS_PER_WINDOW = 300;
const LEADERBOARD_MIN_INTERVAL_PER_ID_MS = 2000;
const leaderboardPostsByIp = new Map<string, number[]>();
const leaderboardLastPostById = new Map<string, number>();
// Kunci publik pengganti id pelajar: id asli tidak pernah dikirim ke klien lain,
// sehingga entri orang lain tidak bisa ditimpa hanya dengan menyalin id-nya.
function leaderboardPublicKey(id: string): string {
  return crypto.createHash('sha256').update(`odyssey-lb:${id}`).digest('hex').slice(0, 24);
}

// Batas kenaikan skor wajar: satu pertarungan bos paling banyak ~10 ribu poin dan butuh > 1 menit.
const LEADERBOARD_SCORE_BURST = 20000;
const LEADERBOARD_SCORE_PER_SECOND = 250;

const RESERVED_LEADERBOARD_ID = /^(admin|test|tes|uji|audit|dev|demo)([_-]|$)/i;

function allowLeaderboardPost(ip: string, id: string, now: number): boolean {
  const recent = (leaderboardPostsByIp.get(ip) ?? []).filter((t) => now - t < LEADERBOARD_WINDOW_MS);
  if (recent.length >= LEADERBOARD_MAX_POSTS_PER_WINDOW) {
    leaderboardPostsByIp.set(ip, recent);
    return false;
  }
  const lastForId = leaderboardLastPostById.get(id) ?? 0;
  if (now - lastForId < LEADERBOARD_MIN_INTERVAL_PER_ID_MS) return false;
  recent.push(now);
  leaderboardPostsByIp.set(ip, recent);
  leaderboardLastPostById.set(id, now);
  if (leaderboardPostsByIp.size > 5000) leaderboardPostsByIp.clear();
  if (leaderboardLastPostById.size > 5000) leaderboardLastPostById.clear();
  return true;
}

function cleanLeaderboardText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

const VALID_SUBJECTS = new Set([
  'matematika',
  'ipas',
  'ipa',
  'ips',
  'bahasa_indonesia',
  'pancasila',
  'bahasa_inggris',
  'informatika',
]);

function resolveTrustProxySetting(): boolean | number | string {
  const raw = process.env.TRUST_PROXY?.trim();
  if (raw) {
    if (raw.toLowerCase() === 'false' || raw === '0') return false;
    if (raw.toLowerCase() === 'true') return true;
    const asNum = Number(raw);
    if (Number.isInteger(asNum) && asNum > 0) return asNum;
    return raw;
  }
  // Standard single reverse proxy in hosted cloud runtimes (Cloud Run, Render, Fly, Railway, Vercel)
  if (
    process.env.K_SERVICE ||
    process.env.CLOUD_RUN_SERVICE ||
    process.env.RENDER ||
    process.env.FLY_APP_NAME ||
    process.env.RAILWAY_ENVIRONMENT ||
    process.env.VERCEL ||
    process.env.APP_URL
  ) {
    return 1;
  }
  return false;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', resolveTrustProxySetting());

  const defaultJsonParser = express.json({ limit: '64kb' });
  app.use((req, res, next) => {
    if (
      req.path === '/api/admin/install-audio' ||
      req.path === '/api/admin/save-naskah' ||
      req.path === '/api/admin/save-pemeran' ||
      req.path === '/api/admin/bank-soal/impor' ||
      req.path === '/api/admin/bank-soal/buat-batch' ||
      req.path === '/api/admin/bank-soal/massal' ||
      req.path === '/api/admin/peta-kurikulum/massal' ||
      req.path === '/api/admin/pengaturan-pulau' ||
      req.path === '/api/admin/pengaturan-pulau/massal' ||
      // Rute di bawah ini punya parser sendiri dengan batas lebih besar (logo sponsor, konten tambahan).
      req.path === '/api/admin/konten-tambahan' ||
      req.path === '/api/admin/sponsor' ||
      req.path === '/api/admin/sponsor-logo'
    ) {
      next();
      return;
    }
    defaultJsonParser(req, res, next);
  });

  // Serve Blender 3D character GLB models with cache headers
  app.use(
    '/model',
    express.static(path.resolve(__dirname, 'model'), {
      maxAge: '1h',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.glb')) {
          res.setHeader('Content-Type', 'model/gltf-binary');
        }
      },
    })
  );

  // Serve naskah.csv: DATA_DIR/naskah.csv first, then built-in public/audio or dist/audio
  app.get('/audio/naskah.csv', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const activeNaskah = getActiveNaskahPath();
    if (!activeNaskah) {
      res.status(404).json({ error: 'naskah.csv tidak ditemukan.' });
      return;
    }
    res.sendFile(activeNaskah);
  });

  // Serve audio files: DATA_DIR/audio first, then built-in public/audio (dev) or dist/audio (prod)
  const audioStaticOptions = {
    etag: true,
    lastModified: true,
    setHeaders: (res: express.Response) => {
      res.setHeader('Cache-Control', 'no-cache');
    },
  };
  app.use('/audio', express.static(DATA_AUDIO_DIR, audioStaticOptions));
  app.use('/audio', express.static(BUILTIN_AUDIO_DIR, audioStaticOptions));

  // GET /api/pemeran-suara — Public read of pemeran-suara.json overrides (no login needed for students)
  app.get('/api/pemeran-suara', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (fs.existsSync(DATA_PEMERAN_FILE)) {
        const raw = fs.readFileSync(DATA_PEMERAN_FILE, 'utf8');
        const parsed = JSON.parse(raw) as {
          overrides?: Record<string, { kodeSuara?: string; kecepatan?: number }>;
          updatedAt?: number;
        };
        if (parsed && typeof parsed === 'object' && parsed.overrides && typeof parsed.overrides === 'object') {
          res.json({
            overrides: parsed.overrides,
            updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
          });
          return;
        }
      }
    } catch {
      // Fallback to empty overrides if file unreadable
    }
    res.json({ overrides: {}, updatedAt: 0 });
  });

  // GET /api/konten-tambahan — Stage & karakter buatan admin (publik, dibaca saat game dibuka)
  app.get('/api/konten-tambahan', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(kontenTambahanStore);
  });

  // GET /api/sponsor — Sponsor aktif untuk peta jelajah (publik)
  app.get('/api/sponsor', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      version: 1,
      updatedAt: sponsorStore.updatedAt,
      sponsors: sponsorStore.sponsors.filter((s) => s.aktif),
    });
  });

  // GET /api/sponsor-logo/:file — Gambar logo sponsor (nama file unik, aman di-cache)
  app.get('/api/sponsor-logo/:file', (req, res) => {
    const file = String(req.params.file ?? '');
    if (!SPONSOR_LOGO_FILE_RE.test(file)) {
      res.status(404).end();
      return;
    }
    const full = path.join(DATA_SPONSOR_LOGO_DIR, file);
    if (!fs.existsSync(full)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(full);
  });

  // GET /api/pengaturan-pulau — Public read of saved island settings for students (falls back safely to defaults)
  app.get('/api/pengaturan-pulau', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      res.json({
        version: 1,
        updatedAt: pengaturanPulauStore.updatedAt,
        stages: pengaturanPulauStore.stages,
      });
    } catch {
      res.json(createDefaultPengaturanPulauData());
    }
  });

  // GET /api/leaderboard
  app.get('/api/leaderboard', (req, res) => {
    const tierFilter = typeof req.query.tier === 'string' ? req.query.tier.toUpperCase() : 'ALL';
    const subjectFilter = typeof req.query.subject === 'string' ? req.query.subject : 'ALL';

    let items = [...leaderboardStore];
    if (tierFilter === 'SD' || tierFilter === 'SMP') {
      items = items.filter((item) => item.tier === tierFilter);
    }
    if (subjectFilter !== 'ALL' && VALID_SUBJECTS.has(subjectFilter)) {
      items = items.filter((item) => item.subject === subjectFilter);
    }

    items.sort((a, b) => b.score - a.score || b.highestLevel - a.highestLevel || b.accuracy - a.accuracy);
    res.json({
      entries: items.slice(0, 50).map(({ id, ...rest }) => ({ ...rest, id: leaderboardPublicKey(id) })),
    });
  });

  // POST /api/leaderboard (upsert student score & character build)
  app.post('/api/leaderboard', requireSameOrigin, (req, res) => {
    const body = req.body ?? {};
    const id = typeof body.id === 'string' ? body.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) : '';
    const name = cleanLeaderboardText(body.name, 28);
    const schoolName = cleanLeaderboardText(body.schoolName, 40) || 'Sekolah Nusantara';
    const tier = body.tier === 'SMP' ? 'SMP' : 'SD';
    const gradeNum = Number(body.grade);
    const grade = Number.isInteger(gradeNum) && gradeNum >= 4 && gradeNum <= 9 ? gradeNum : tier === 'SD' ? 4 : 7;
    const subject = typeof body.subject === 'string' && VALID_SUBJECTS.has(body.subject) ? body.subject : 'matematika';

    if (!id || id.length < 6 || name.length < 2 || !/[\p{L}\p{N}]/u.test(name)) {
      res.status(400).json({ error: 'Data pelajar tidak valid.' });
      return;
    }
    if (RESERVED_LEADERBOARD_ID.test(id)) {
      // Profil admin / uji coba tidak pernah masuk papan peringkat global.
      res.json({ ok: true, skipped: true });
      return;
    }
    if (!allowLeaderboardPost(getClientIp(req), id, Date.now())) {
      res.status(429).json({ error: 'Terlalu sering mengirim skor. Coba lagi sebentar lagi.' });
      return;
    }

    const numbers = [body.highestLevel, body.totalStars, body.accuracy, body.score]
      .filter((v) => v !== undefined && v !== null)
      .map(Number);
    if (numbers.some((n) => !Number.isFinite(n) || n < 0)) {
      res.status(400).json({ error: 'Angka skor tidak valid.' });
      return;
    }

    const highestLevel = Math.max(1, Math.min(getTotalStageCount(), Math.round(Number(body.highestLevel) || 1)));
    // Bintang maksimal 3 per stage yang sudah diselesaikan.
    const totalStars = Math.max(0, Math.min(highestLevel * 3, Math.round(Number(body.totalStars) || 0)));
    const accuracy = Math.max(0, Math.min(100, Math.round(Number(body.accuracy) || 0)));
    const requestedScore = Math.max(0, Math.min(999999, Math.round(Number(body.score) || 0)));
    const previousEntry = leaderboardStore.find((e) => e.id === id);
    let scoreCap: number;
    if (previousEntry) {
      const prevTime = Date.parse(previousEntry.updatedAt);
      const elapsedSec = Number.isFinite(prevTime) ? Math.max(0, (Date.now() - prevTime) / 1000) : 0;
      scoreCap = previousEntry.score + LEADERBOARD_SCORE_BURST + Math.round(elapsedSec * LEADERBOARD_SCORE_PER_SECOND);
    } else {
      scoreCap = LEADERBOARD_SCORE_BURST * (highestLevel + 1);
    }
    const score = Math.min(requestedScore, scoreCap);

    if (score === 0 && totalStars === 0) {
      // Profil baru tanpa kemajuan belum dimasukkan ke papan peringkat.
      res.json({ ok: true, skipped: true });
      return;
    }

    const rawCustom = body.customization && typeof body.customization === 'object' ? body.customization : {};
    const customization: CustomizationData = {
      bodyStyle:
        rawCustom.bodyStyle === 'putri' || rawCustom.bodyStyle === 'hijab' ? rawCustom.bodyStyle : 'putra',
      skinTone: typeof rawCustom.skinTone === 'string' ? rawCustom.skinTone.slice(0, 16) : '#EBC09D',
      hairStyle:
        ['spiky', 'bob', 'ponytail', 'curly', 'neat', 'twin'].includes(rawCustom.hairStyle)
          ? rawCustom.hairStyle
          : 'spiky',
      hairColor: typeof rawCustom.hairColor === 'string' ? rawCustom.hairColor.slice(0, 16) : '#1E2430',
      headgear: typeof rawCustom.headgear === 'string' ? rawCustom.headgear.slice(0, 32) : 'school_cap',
      backGear: typeof rawCustom.backGear === 'string' ? rawCustom.backGear.slice(0, 32) : 'school_bag',
      weapon: typeof rawCustom.weapon === 'string' ? rawCustom.weapon.slice(0, 32) : 'wooden_ruler',
    };

    const nextEntry: StoredLeaderboardEntry = {
      id,
      name,
      schoolName: schoolName || (tier === 'SD' ? 'SD Nusantara' : 'SMP Nusantara'),
      tier,
      grade,
      subject,
      highestLevel,
      totalStars,
      accuracy,
      score,
      customization,
      updatedAt: new Date().toISOString(),
    };

    const existingIdx = leaderboardStore.findIndex((e) => e.id === id);
    if (existingIdx >= 0) {
      leaderboardStore[existingIdx] = nextEntry;
    } else {
      leaderboardStore.push(nextEntry);
    }

    leaderboardStore.sort((a, b) => b.score - a.score || b.highestLevel - a.highestLevel);
    if (leaderboardStore.length > 120) {
      leaderboardStore = leaderboardStore.slice(0, 120);
    }
    saveEntries(leaderboardStore);

    res.json({ ok: true, entry: { ...nextEntry, id: leaderboardPublicKey(id) } });
  });

  // GET /api/audio-index — Merges DATA_DIR/audio (priority) and built-in audio with mtime versions
  app.get('/api/audio-index', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const rawStage = typeof req.query.stage === 'string' ? req.query.stage.trim().toLowerCase() : '';

    if (rawStage === 'all') {
      const folderSet = new Set<string>([
        ...listAllSubfolders(BUILTIN_AUDIO_DIR),
        ...listAllSubfolders(DATA_AUDIO_DIR),
      ]);
      const folders = Array.from(folderSet).sort();
      const { files, versions } = collectAudioIndexForFolders(folders);
      res.json({ stage: 'all', files, versions });
      return;
    }

    const stageMatch = /^stage\d{2}$/.test(rawStage) || rawStage === 'umum' ? rawStage : '';
    const folders: string[] = [];
    if (stageMatch) folders.push(stageMatch);
    if (stageMatch !== 'umum') folders.push('umum');
    folders.push('musik', 'suasana');

    const { files, versions } = collectAudioIndexForFolders(folders);
    res.json({ stage: stageMatch || 'none', files, versions });
  });

  // GET /api/bank-soal/ketersediaan — Public numeric counts of Disetujui questions per (kelas, mapel)
  app.get('/api/bank-soal/ketersediaan', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const approvedCounts: Record<string, number> = {};
    for (const q of bankSoalStore.questions) {
      if (q.status !== 'Disetujui') continue;
      const key = `${q.kelas}:${q.mataPelajaran}`;
      approvedCounts[key] = (approvedCounts[key] ?? 0) + 1;
    }
    res.json({
      approvedCounts,
      disabledBuiltinIds: bankSoalStore.disabledBuiltinIds,
      updatedAt: bankSoalStore.updatedAt,
    });
  });

  // GET /api/bank-soal?kelas=..&mapel=.. — Public endpoint returning ONLY Disetujui questions (never Draf/Nonaktif)
  app.get('/api/bank-soal', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const kelasNum = Number(req.query.kelas);
    const mapelRaw = typeof req.query.mapel === 'string' ? req.query.mapel.trim() : '';

    if (!Number.isInteger(kelasNum) || !VALID_GRADES.includes(kelasNum as GradeLevel)) {
      res.status(400).json({ error: 'Parameter kelas harus berupa angka 4 sampai 9.' });
      return;
    }
    const kelas = kelasNum as GradeLevel;
    if (!VALID_SUBJECT_IDS.includes(mapelRaw as SubjectId)) {
      res.status(400).json({ error: 'Parameter mapel tidak dikenal.' });
      return;
    }
    const mapel = mapelRaw as SubjectId;
    if (!isMapelCocokUntukKelas(kelas, mapel)) {
      res.status(400).json({ error: 'Mata pelajaran tidak sesuai dengan jenjang kelas yang dipilih.' });
      return;
    }

    const isSd = kelas <= 6;
    const approvedQuestions = bankSoalStore.questions.filter((q) => {
      if (q.status !== 'Disetujui') return false;
      if (q.mataPelajaran !== mapel) return false;
      const qIsSd = q.kelas <= 6;
      if (qIsSd !== isSd) return false;
      // Jangan pernah kirim soal dari kelas lebih tinggi
      return q.kelas <= kelas;
    });

    res.json({
      kelas,
      mapel,
      questions: approvedQuestions,
      disabledBuiltinIds: bankSoalStore.disabledBuiltinIds,
      updatedAt: bankSoalStore.updatedAt,
    });
  });

  // =========================================================================
  // ADMIN AUTH & PROTECTED /api/admin/* ROUTES (works in BOTH dev & production)
  // =========================================================================

  // GET /api/admin/login — Reports whether admin credentials are configured and if current cookie is active
  app.get('/api/admin/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = getAdminAuthConfig();
    if (!cfg.configured) {
      res.json({ configured: false, authenticated: false, error: 'Admin belum diatur' });
      return;
    }
    res.json({
      configured: true,
      authenticated: Boolean(getValidAdminSessionToken(req)),
    });
  });

  // POST /api/admin/login — Authenticates admin with timing-safe comparison & per-IP rate limiting
  app.post('/api/admin/login', requireSameOrigin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = getAdminAuthConfig();
    if (!cfg.configured) {
      res.status(503).json({ error: 'Admin belum diatur' });
      return;
    }

    const clientIp = getClientIp(req);
    const recentFailures = pruneLoginFailures(clientIp, Date.now());
    if (recentFailures.length >= LOGIN_MAX_FAILURES) {
      res.status(429).json({
        error: 'Terlalu banyak percobaan gagal. Silakan coba lagi setelah 15 menit.',
      });
      return;
    }

    const submittedUser = typeof req.body?.username === 'string' ? req.body.username : '';
    const submittedPass = typeof req.body?.password === 'string' ? req.body.password : '';

    const userMatch = timingSafeEqualStr(submittedUser, cfg.username);
    const passMatch = timingSafeEqualStr(submittedPass, cfg.password);

    if (!(userMatch && passMatch)) {
      recordLoginFailure(clientIp);
      res.status(401).json({ error: 'Username atau password salah' });
      return;
    }

    loginFailuresByIp.delete(clientIp);
    const token = crypto.randomBytes(32).toString('hex');
    const embedded = isEmbeddedCookieContext(req);
    adminSessions.set(hashSessionToken(token), {
      expiresAt: Date.now() + SESSION_TTL_MS,
      embedded,
    });
    saveAdminSessionsToDisk();
    setAdminSessionCookie(res, token, embedded);
    res.json({ ok: true, expiresInSec: Math.floor(SESSION_TTL_MS / 1000) });
  });

  // Gate ALL other /api/admin/* endpoints with session verification (returns 401 without valid session)
  app.use('/api/admin', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    requireAdminSession(req, res, next);
  });

  // Origin check for all state-changing /api/admin/* endpoints
  app.use('/api/admin', (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
      requireSameOrigin(req, res, next);
      return;
    }
    next();
  });

  // GET /api/admin/session — Verifies active session (401 without valid session)
  app.get('/api/admin/session', (_req, res) => {
    res.json({ ok: true, authenticated: true });
  });

  // POST /api/admin/logout — Invalidates session on server and clears cookie
  app.post('/api/admin/logout', (req, res) => {
    const session = getValidAdminSession(req);
    const embedded = session ? session.record.embedded : isEmbeddedCookieContext(req);
    if (session) {
      adminSessions.delete(session.tokenHash);
      saveAdminSessionsToDisk();
    }
    clearAdminSessionCookie(res, embedded);
    res.json({ ok: true });
  });

  // Protected WASM files for onnxruntime-web (Supertonic 3 runs in admin browser, works in dev & prod build)
  const ortProdDir = path.resolve(__dirname, 'dist', '_ort_wasm');
  const ortDevDir = path.resolve(__dirname, 'node_modules', 'onnxruntime-web', 'dist');
  app.use('/api/admin/ort-wasm', (req, res, next) => {
    const activeOrtDir = fs.existsSync(ortProdDir) ? ortProdDir : ortDevDir;
    if (!fs.existsSync(activeOrtDir)) {
      res.status(404).json({ error: 'Berkas WASM ONNX Runtime tidak ditemukan.' });
      return;
    }
    express.static(activeOrtDir, {
      setHeaders: (resp, filePath) => {
        if (filePath.endsWith('.wasm')) {
          resp.setHeader('Content-Type', 'application/wasm');
        } else if (filePath.endsWith('.mjs') || filePath.endsWith('.js')) {
          resp.setHeader('Content-Type', 'text/javascript; charset=utf-8');
        }
      },
    })(req, res, next);
  });

  // POST /api/admin/save-naskah — Saves updated naskah.csv atomically into DATA_DIR/naskah.csv
  app.post('/api/admin/save-naskah', express.json({ limit: '4mb' }), (req, res) => {
    try {
      const csv = typeof req.body?.csv === 'string' ? req.body.csv : '';
      if (!csv.trim().startsWith('id_audio,')) {
        res.status(400).json({ error: 'Format CSV tidak valid (harus diawali header id_audio,...).' });
        return;
      }
      const extractedIds = extractValidAudioIdsFromCsvText(csv);
      if (extractedIds.size === 0) {
        res.status(400).json({ error: 'CSV tidak memiliki baris id_audio yang valid.' });
        return;
      }
      writeFileAtomic(DATA_NASKAH_FILE, csv);
      res.json({ ok: true, bytes: Buffer.byteLength(csv, 'utf8'), rows: extractedIds.size });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan naskah.csv.',
      });
    }
  });

  // POST /api/admin/save-pemeran — Saves cast voice overrides atomically into DATA_DIR/pemeran-suara.json
  app.post('/api/admin/save-pemeran', express.json({ limit: '512kb' }), (req, res) => {
    try {
      const rawOverrides = req.body?.overrides;
      if (!rawOverrides || typeof rawOverrides !== 'object' || Array.isArray(rawOverrides)) {
        res.status(400).json({ error: 'Format pemeran-suara.json tidak valid.' });
        return;
      }

      const sanitized: Record<string, { kodeSuara?: string; kecepatan?: number }> = {};
      for (const [id, val] of Object.entries(rawOverrides as Record<string, unknown>)) {
        if (!/^[a-z0-9_:\- .]{1,80}$/i.test(id)) continue;
        if (!val || typeof val !== 'object' || Array.isArray(val)) continue;
        const entry = val as Record<string, unknown>;
        const out: { kodeSuara?: string; kecepatan?: number } = {};
        if (typeof entry.kodeSuara === 'string' && VALID_VOICE_CODES.has(entry.kodeSuara)) {
          out.kodeSuara = entry.kodeSuara;
        }
        if (
          typeof entry.kecepatan === 'number' &&
          Number.isFinite(entry.kecepatan) &&
          entry.kecepatan >= 0.5 &&
          entry.kecepatan <= 2.0
        ) {
          out.kecepatan = Math.round(entry.kecepatan * 100) / 100;
        }
        if (out.kodeSuara || typeof out.kecepatan === 'number') {
          sanitized[id] = out;
        }
      }

      const payload = {
        version: 1,
        updatedAt: Date.now(),
        overrides: sanitized,
      };
      writeFileAtomic(DATA_PEMERAN_FILE, JSON.stringify(payload, null, 2));
      res.json({ ok: true, count: Object.keys(sanitized).length, updatedAt: payload.updatedAt });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan pemeran-suara.json.',
      });
    }
  });

  // POST /api/admin/install-audio — Validates & atomically writes MP3s into DATA_DIR/audio/<stage>/<id>.mp3
  app.post('/api/admin/install-audio', express.json({ limit: '60mb' }), (req, res) => {
    try {
      const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
      if (rawItems.length === 0) {
        res.status(400).json({ error: 'Tidak ada file audio yang dikirim untuk dipasang.' });
        return;
      }
      if (rawItems.length > MAX_UPLOAD_FILES_PER_REQUEST) {
        res.status(400).json({
          error: `Maksimal ${MAX_UPLOAD_FILES_PER_REQUEST} file per permintaan.`,
        });
        return;
      }

      const validNaskahIds = getValidNaskahAudioIds();
      const installed: string[] = [];
      const rejected: Array<{ id_audio: string; reason: string }> = [];

      for (const item of rawItems) {
        const rawId = typeof item?.id_audio === 'string' ? item.id_audio.trim() : '';
        const rawB64 = typeof item?.base64Mp3 === 'string' ? item.base64Mp3.trim() : '';

        if (!VALID_AUDIO_ID_RE.test(rawId)) {
          rejected.push({
            id_audio: rawId || '(kosong)',
            reason: 'id_audio tidak valid atau di luar folder yang diizinkan.',
          });
          continue;
        }

        if (!validNaskahIds.has(rawId)) {
          rejected.push({
            id_audio: rawId,
            reason: 'id_audio tidak terdaftar di naskah.csv.',
          });
          continue;
        }

        const targetPath = path.resolve(DATA_AUDIO_DIR, `${rawId}.mp3`);
        const targetDir = path.dirname(targetPath);
        if (
          !targetPath.startsWith(DATA_AUDIO_DIR + path.sep) ||
          !targetDir.startsWith(DATA_AUDIO_DIR + path.sep)
        ) {
          rejected.push({ id_audio: rawId, reason: 'Jalur file berada di luar folder audio.' });
          continue;
        }

        const cleanB64 = rawB64.replace(/^data:audio\/mpeg;base64,/, '');
        const buf = Buffer.from(cleanB64, 'base64');
        if (buf.length < 128 || buf.length > MAX_MP3_BYTES) {
          rejected.push({ id_audio: rawId, reason: 'Ukuran MP3 harus antara 128 B dan 2 MB.' });
          continue;
        }

        if (!isValidMp3Buffer(buf)) {
          rejected.push({ id_audio: rawId, reason: 'Isi file bukan berkas MP3 yang sah.' });
          continue;
        }

        writeFileAtomic(targetPath, buf);
        installed.push(`${rawId}.mp3`);
      }

      if (installed.length === 0 && rejected.length > 0) {
        res.status(400).json({
          ok: false,
          installedCount: 0,
          installed,
          rejected,
          error: rejected[0].reason,
        });
        return;
      }

      res.json({
        ok: true,
        installedCount: installed.length,
        installed,
        rejected,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memasang file MP3.',
      });
    }
  });

  // =========================================================================
  // ADMIN BANK SOAL & PETA KURIKULUM ROUTES (protected by session + Origin)
  // =========================================================================

  // GET /api/admin/bank-soal — Full admin Bank Soal data (Draf, Disetujui, Nonaktif + disabledBuiltinIds)
  app.get('/api/admin/bank-soal', (_req, res) => {
    res.json({
      version: bankSoalStore.version,
      updatedAt: bankSoalStore.updatedAt,
      disabledBuiltinIds: bankSoalStore.disabledBuiltinIds,
      questions: bankSoalStore.questions,
    });
  });

  // POST /api/admin/bank-soal — Create a new additional question (validated server-side)
  app.post('/api/admin/bank-soal', (req, res) => {
    try {
      const validated = validateBankSoalInput(req.body, {
        forcedAsal: 'Manual',
        allowCustomId: false,
      });
      if (!validated.ok) {
        res.status(400).json({ error: validated.error });
        return;
      }

      const draft = validated.data;
      if (draft.kodePeta) {
        const petaRow = Object.prototype.hasOwnProperty.call(PETA_KURIKULUM_BY_KODE, draft.kodePeta)
          ? PETA_KURIKULUM_BY_KODE[draft.kodePeta]
          : undefined;
        if (!petaRow) {
          res.status(400).json({ error: `Kode peta kurikulum "${draft.kodePeta}" tidak ditemukan.` });
          return;
        }
        if (petaRow.kelas !== draft.kelas || petaRow.mataPelajaran !== draft.mataPelajaran) {
          res.status(400).json({
            error: `Kode peta "${draft.kodePeta}" tidak cocok dengan Kelas ${draft.kelas} dan mata pelajaran yang dipilih.`,
          });
          return;
        }
      }

      let diperiksaOleh: string | undefined;
      let disetujuiPada: string | undefined;
      if (draft.status === 'Disetujui') {
        const rawPemeriksa = req.body?.pemeriksa ?? req.body?.diperiksaOleh;
        if (typeof rawPemeriksa === 'string' && rawPemeriksa.trim()) {
          const rev = validateReviewerName(rawPemeriksa);
          if (!rev.ok) {
            res.status(400).json({ error: rev.error });
            return;
          }
          diperiksaOleh = rev.value;
          disetujuiPada = new Date().toISOString();
        }
      }

      const pemeriksaan = analyzeQuestionQuality(draft);
      const usedIds = new Set(bankSoalStore.questions.map((q) => q.id));
      const newQuestion: BankSoalItem = {
        id: generateUniqueBankSoalId(draft.kelas, draft.mataPelajaran, usedIds),
        kodePeta: draft.kodePeta,
        kelas: draft.kelas,
        mataPelajaran: draft.mataPelajaran,
        topik: draft.topik,
        tingkat: draft.tingkat,
        pertanyaan: draft.pertanyaan,
        pilihan: draft.pilihan,
        indeksBenar: draft.indeksBenar,
        penjelasan: draft.penjelasan,
        contohSingkat: draft.contohSingkat,
        status: draft.status,
        asal: 'Manual',
        diubahPada: new Date().toISOString(),
        pemeriksaan,
        ...(diperiksaOleh ? { diperiksaOleh, disetujuiPada } : {}),
      };

      bankSoalStore.questions.unshift(newQuestion);
      saveBankSoalToDisk(bankSoalStore);
      res.status(201).json({
        ok: true,
        question: newQuestion,
        updatedAt: bankSoalStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan soal baru.',
      });
    }
  });

  // PUT /api/admin/bank-soal/:id — Edit an additional question (ID never changes; built-in questions are read-only)
  app.put('/api/admin/bank-soal/:id', (req, res) => {
    try {
      const targetId = String(req.params.id || '').trim();
      if (!targetId) {
        res.status(400).json({ error: 'ID soal tidak valid.' });
        return;
      }
      if (BUILTIN_QUESTION_IDS.has(targetId)) {
        res.status(403).json({
          error: 'Soal bawaan tidak dapat diubah isinya. Anda hanya dapat menonaktifkannya.',
        });
        return;
      }

      const idx = bankSoalStore.questions.findIndex((q) => q.id === targetId);
      if (idx < 0) {
        res.status(404).json({ error: 'Soal tambahan tidak ditemukan.' });
        return;
      }

      const existing = bankSoalStore.questions[idx];
      const validated = validateBankSoalInput(req.body, {
        forcedAsal: existing.asal,
        allowCustomId: false,
      });
      if (!validated.ok) {
        res.status(400).json({ error: validated.error });
        return;
      }

      const draft = validated.data;
      if (draft.kodePeta) {
        const petaRow = Object.prototype.hasOwnProperty.call(PETA_KURIKULUM_BY_KODE, draft.kodePeta)
          ? PETA_KURIKULUM_BY_KODE[draft.kodePeta]
          : undefined;
        if (!petaRow) {
          res.status(400).json({ error: `Kode peta kurikulum "${draft.kodePeta}" tidak ditemukan.` });
          return;
        }
        if (petaRow.kelas !== draft.kelas || petaRow.mataPelajaran !== draft.mataPelajaran) {
          res.status(400).json({
            error: `Kode peta "${draft.kodePeta}" tidak cocok dengan Kelas ${draft.kelas} dan mata pelajaran yang dipilih.`,
          });
          return;
        }
      }

      let diperiksaOleh = existing.diperiksaOleh;
      let disetujuiPada = existing.disetujuiPada;
      if (draft.status === 'Disetujui') {
        const rawPemeriksa = req.body?.pemeriksa ?? req.body?.diperiksaOleh;
        if (typeof rawPemeriksa === 'string' && rawPemeriksa.trim()) {
          const rev = validateReviewerName(rawPemeriksa);
          if (!rev.ok) {
            res.status(400).json({ error: rev.error });
            return;
          }
          diperiksaOleh = rev.value;
          disetujuiPada = new Date().toISOString();
        }
      }

      const pemeriksaan = analyzeQuestionQuality(draft);
      const updatedQuestion: BankSoalItem = {
        ...existing,
        id: existing.id, // ID soal lama tidak pernah diubah
        kodePeta: draft.kodePeta,
        kelas: draft.kelas,
        mataPelajaran: draft.mataPelajaran,
        topik: draft.topik,
        tingkat: draft.tingkat,
        pertanyaan: draft.pertanyaan,
        pilihan: draft.pilihan,
        indeksBenar: draft.indeksBenar,
        penjelasan: draft.penjelasan,
        contohSingkat: draft.contohSingkat,
        status: draft.status,
        diubahPada: new Date().toISOString(),
        pemeriksaan,
        ...(diperiksaOleh ? { diperiksaOleh } : {}),
        ...(disetujuiPada ? { disetujuiPada } : {}),
      };

      bankSoalStore.questions[idx] = updatedQuestion;
      saveBankSoalToDisk(bankSoalStore);
      res.json({
        ok: true,
        question: updatedQuestion,
        updatedAt: bankSoalStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memperbarui soal.',
      });
    }
  });

  // PATCH /api/admin/bank-soal/:id/status — Update status of an additional question or disable/enable a built-in question
  app.patch('/api/admin/bank-soal/:id/status', (req, res) => {
    try {
      const targetId = String(req.params.id || '').trim();
      const rawStatus = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
      if (!VALID_STATUS_SOAL.includes(rawStatus as StatusSoal)) {
        res.status(400).json({ error: 'Status soal harus Draf, Disetujui, atau Nonaktif.' });
        return;
      }
      const nextStatus = rawStatus as StatusSoal;

      if (BUILTIN_QUESTION_IDS.has(targetId)) {
        if (nextStatus === 'Draf') {
          res.status(400).json({
            error: 'Soal bawaan hanya dapat diatur menjadi Disetujui (aktif) atau Nonaktif.',
          });
          return;
        }
        const disabledSet = new Set(bankSoalStore.disabledBuiltinIds);
        if (nextStatus === 'Nonaktif') {
          disabledSet.add(targetId);
        } else {
          disabledSet.delete(targetId);
        }
        bankSoalStore.disabledBuiltinIds = Array.from(disabledSet).sort();
        saveBankSoalToDisk(bankSoalStore);
        res.json({
          ok: true,
          isBuiltin: true,
          id: targetId,
          status: nextStatus,
          disabledBuiltinIds: bankSoalStore.disabledBuiltinIds,
          updatedAt: bankSoalStore.updatedAt,
        });
        return;
      }

      const idx = bankSoalStore.questions.findIndex((q) => q.id === targetId);
      if (idx < 0) {
        res.status(404).json({ error: 'Soal tidak ditemukan.' });
        return;
      }

      const existing = bankSoalStore.questions[idx];
      const nowIso = new Date().toISOString();
      let diperiksaOleh = existing.diperiksaOleh;
      let disetujuiPada = existing.disetujuiPada;

      if (nextStatus === 'Disetujui') {
        const rev = validateReviewerName(req.body?.pemeriksa ?? req.body?.diperiksaOleh);
        if (!rev.ok) {
          res.status(400).json({ error: rev.error });
          return;
        }
        diperiksaOleh = rev.value;
        disetujuiPada = nowIso;
      }

      bankSoalStore.questions[idx] = {
        ...existing,
        status: nextStatus,
        diubahPada: nowIso,
        ...(diperiksaOleh ? { diperiksaOleh } : {}),
        ...(disetujuiPada ? { disetujuiPada } : {}),
      };
      saveBankSoalToDisk(bankSoalStore);
      res.json({
        ok: true,
        isBuiltin: false,
        question: bankSoalStore.questions[idx],
        updatedAt: bankSoalStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal mengubah status soal.',
      });
    }
  });

  // DELETE /api/admin/bank-soal/:id — Discard/delete an additional question (built-in questions cannot be deleted)
  app.delete('/api/admin/bank-soal/:id', (req, res) => {
    try {
      const targetId = String(req.params.id || '').trim();
      if (!targetId) {
        res.status(400).json({ error: 'ID soal tidak valid.' });
        return;
      }
      if (BUILTIN_QUESTION_IDS.has(targetId)) {
        res.status(403).json({
          error: 'Soal bawaan tidak dapat dibuang. Anda hanya dapat menonaktifkannya.',
        });
        return;
      }
      const idx = bankSoalStore.questions.findIndex((q) => q.id === targetId);
      if (idx < 0) {
        res.status(404).json({ error: 'Soal tambahan tidak ditemukan.' });
        return;
      }
      const [removed] = bankSoalStore.questions.splice(idx, 1);
      saveBankSoalToDisk(bankSoalStore);
      res.json({
        ok: true,
        deletedId: removed.id,
        updatedAt: bankSoalStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal membuang soal.',
      });
    }
  });

  // POST /api/admin/bank-soal/massal — Bulk actions (setujui, jadikan_draf, nonaktifkan, ubah_tingkat, hapus, pulihkan)
  app.post(
    '/api/admin/bank-soal/massal',
    express.json({ limit: '2mb' }),
    (req, res) => {
      try {
        const body = req.body as {
          ids?: unknown;
          aksi?: unknown;
          nilai?: unknown;
          pemeriksa?: unknown;
          diperiksaOleh?: unknown;
        } | null;

        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          res.status(400).json({ error: 'Format permintaan aksi massal tidak valid.' });
          return;
        }

        const rawAksi = typeof body.aksi === 'string' ? body.aksi.trim() : '';
        const ALLOWED_AKSI = new Set([
          'setujui',
          'jadikan_draf',
          'nonaktifkan',
          'ubah_tingkat',
          'hapus',
          'pulihkan',
        ]);
        if (!ALLOWED_AKSI.has(rawAksi)) {
          res.status(400).json({
            error: `Aksi massal "${rawAksi || '(kosong)'}" tidak dikenal.`,
          });
          return;
        }

        if (!Array.isArray(body.ids)) {
          res.status(400).json({ error: 'Daftar ID soal harus berupa array.' });
          return;
        }
        if (body.ids.length === 0) {
          res.status(400).json({ error: 'Minimal satu ID soal harus dipilih.' });
          return;
        }
        if (body.ids.length > 1000) {
          res.status(400).json({
            error:
              'Maksimal 1000 soal per satu aksi massal. Silakan persempit filter terlebih dahulu.',
          });
          return;
        }

        // Validate nilai upfront for ubah_tingkat & pulihkan
        let nextTingkat: 1 | 2 | 3 | 4 | null = null;
        if (rawAksi === 'ubah_tingkat') {
          const parsedTingkat = Number(body.nilai);
          if (!Number.isInteger(parsedTingkat) || parsedTingkat < 1 || parsedTingkat > 4) {
            res.status(400).json({ error: 'Nilai tingkat kesulitan harus 1, 2, 3, atau 4.' });
            return;
          }
          nextTingkat = parsedTingkat as 1 | 2 | 3 | 4;
        }

        type UndoSnapshot = {
          id: string;
          isBuiltin: boolean;
          status: StatusSoal;
          tingkat?: 1 | 2 | 3 | 4;
          diperiksaOleh?: string;
          disetujuiPada?: string;
        };

        const restoreMap = new Map<string, UndoSnapshot>();
        if (rawAksi === 'pulihkan') {
          if (!Array.isArray(body.nilai) || body.nilai.length === 0 || body.nilai.length > 1000) {
            res.status(400).json({ error: 'Data pemulihan (nilai) tidak valid.' });
            return;
          }
          for (const rawSnap of body.nilai) {
            if (!rawSnap || typeof rawSnap !== 'object' || Array.isArray(rawSnap)) continue;
            const s = rawSnap as Record<string, unknown>;
            const sid = typeof s.id === 'string' ? s.id.trim() : '';
            const st = typeof s.status === 'string' ? (s.status.trim() as StatusSoal) : null;
            if (!sid || !st || !VALID_STATUS_SOAL.includes(st)) continue;
            const tNum = s.tingkat !== undefined ? Number(s.tingkat) : undefined;
            const validT =
              tNum !== undefined && Number.isInteger(tNum) && tNum >= 1 && tNum <= 4
                ? (tNum as 1 | 2 | 3 | 4)
                : undefined;
            restoreMap.set(sid, {
              id: sid,
              isBuiltin: Boolean(s.isBuiltin),
              status: st,
              ...(validT ? { tingkat: validT } : {}),
              ...(typeof s.diperiksaOleh === 'string' && s.diperiksaOleh.trim()
                ? { diperiksaOleh: s.diperiksaOleh.trim() }
                : {}),
              ...(typeof s.disetujuiPada === 'string' && s.disetujuiPada.trim()
                ? { disetujuiPada: s.disetujuiPada.trim() }
                : {}),
            });
          }
        }

        // Read file once from disk, apply all changes in memory, then save once atomically
        const working = loadBankSoalFromDisk();
        const disabledSet = new Set(working.disabledBuiltinIds);
        const customById = new Map<string, number>();
        working.questions.forEach((q, idx) => customById.set(q.id, idx));

        const reviewerResult =
          rawAksi === 'setujui'
            ? validateReviewerName(body.pemeriksa ?? body.diperiksaOleh ?? body.nilai)
            : null;

        const nowIso = new Date().toISOString();
        const seenIds = new Set<string>();
        const berhasil: string[] = [];
        const dilewati: Array<{ id: string; alasan: string }> = [];
        const sebelum: UndoSnapshot[] = [];
        const deletedIds = new Set<string>();

        for (const rawId of body.ids) {
          const targetId = typeof rawId === 'string' ? rawId.trim() : '';
          if (!targetId) {
            dilewati.push({ id: '(kosong)', alasan: 'ID soal kosong atau tidak valid.' });
            continue;
          }
          if (seenIds.has(targetId)) {
            continue;
          }
          seenIds.add(targetId);

          const isBuiltin = BUILTIN_QUESTION_IDS.has(targetId);
          const customIdx = customById.get(targetId);
          const existing = customIdx !== undefined ? working.questions[customIdx] : undefined;

          if (!isBuiltin && !existing) {
            dilewati.push({ id: targetId, alasan: 'Soal tidak ditemukan.' });
            continue;
          }

          if (rawAksi === 'hapus') {
            if (isBuiltin) {
              dilewati.push({
                id: targetId,
                alasan: 'Soal bawaan hanya bisa dinonaktifkan',
              });
              continue;
            }
            deletedIds.add(targetId);
            berhasil.push(targetId);
            continue;
          }

          if (rawAksi === 'setujui') {
            if (isBuiltin) {
              if (!disabledSet.has(targetId)) {
                dilewati.push({ id: targetId, alasan: 'Soal bawaan sudah berstatus Disetujui.' });
                continue;
              }
              sebelum.push({ id: targetId, isBuiltin: true, status: 'Nonaktif' });
              disabledSet.delete(targetId);
              berhasil.push(targetId);
              continue;
            }
            if (!existing || customIdx === undefined) continue;
            if (!reviewerResult || !reviewerResult.ok) {
              dilewati.push({
                id: targetId,
                alasan:
                  reviewerResult && !reviewerResult.ok
                    ? reviewerResult.error
                    : 'Nama pemeriksa wajib diisi sebelum menyetujui soal.',
              });
              continue;
            }
            if (existing.status === 'Disetujui') {
              dilewati.push({ id: targetId, alasan: 'Soal sudah berstatus Disetujui.' });
              continue;
            }
            const validated = validateBankSoalInput(existing, { allowCustomId: true });
            if (!validated.ok) {
              dilewati.push({ id: targetId, alasan: validated.error });
              continue;
            }
            const quality = analyzeQuestionQuality(existing);
            if (
              quality.statusHitungan === 'berbeda' ||
              existing.pemeriksaan?.statusHitungan === 'berbeda'
            ) {
              dilewati.push({
                id: targetId,
                alasan:
                  'Hasil pemeriksaan hitungan berbeda dari kunci jawaban. Perbaiki soal terlebih dahulu.',
              });
              continue;
            }
            sebelum.push({
              id: targetId,
              isBuiltin: false,
              status: existing.status,
              tingkat: existing.tingkat,
              ...(existing.diperiksaOleh ? { diperiksaOleh: existing.diperiksaOleh } : {}),
              ...(existing.disetujuiPada ? { disetujuiPada: existing.disetujuiPada } : {}),
            });
            working.questions[customIdx] = {
              ...existing,
              status: 'Disetujui',
              diperiksaOleh: reviewerResult.value,
              disetujuiPada: nowIso,
              diubahPada: nowIso,
              pemeriksaan: quality,
            };
            berhasil.push(targetId);
            continue;
          }

          if (rawAksi === 'jadikan_draf') {
            if (isBuiltin) {
              dilewati.push({
                id: targetId,
                alasan: 'Soal bawaan hanya dapat berstatus Disetujui atau Nonaktif.',
              });
              continue;
            }
            if (!existing || customIdx === undefined) continue;
            if (existing.status === 'Draf') {
              dilewati.push({ id: targetId, alasan: 'Soal sudah berstatus Draf.' });
              continue;
            }
            sebelum.push({
              id: targetId,
              isBuiltin: false,
              status: existing.status,
              tingkat: existing.tingkat,
              ...(existing.diperiksaOleh ? { diperiksaOleh: existing.diperiksaOleh } : {}),
              ...(existing.disetujuiPada ? { disetujuiPada: existing.disetujuiPada } : {}),
            });
            working.questions[customIdx] = {
              ...existing,
              status: 'Draf',
              diubahPada: nowIso,
            };
            berhasil.push(targetId);
            continue;
          }

          if (rawAksi === 'nonaktifkan') {
            if (isBuiltin) {
              if (disabledSet.has(targetId)) {
                dilewati.push({ id: targetId, alasan: 'Soal bawaan sudah berstatus Nonaktif.' });
                continue;
              }
              sebelum.push({ id: targetId, isBuiltin: true, status: 'Disetujui' });
              disabledSet.add(targetId);
              berhasil.push(targetId);
              continue;
            }
            if (!existing || customIdx === undefined) continue;
            if (existing.status === 'Nonaktif') {
              dilewati.push({ id: targetId, alasan: 'Soal sudah berstatus Nonaktif.' });
              continue;
            }
            sebelum.push({
              id: targetId,
              isBuiltin: false,
              status: existing.status,
              tingkat: existing.tingkat,
              ...(existing.diperiksaOleh ? { diperiksaOleh: existing.diperiksaOleh } : {}),
              ...(existing.disetujuiPada ? { disetujuiPada: existing.disetujuiPada } : {}),
            });
            working.questions[customIdx] = {
              ...existing,
              status: 'Nonaktif',
              diubahPada: nowIso,
            };
            berhasil.push(targetId);
            continue;
          }

          if (rawAksi === 'ubah_tingkat' && nextTingkat !== null) {
            if (isBuiltin) {
              dilewati.push({
                id: targetId,
                alasan: 'Tingkat kesulitan soal bawaan tidak dapat diubah.',
              });
              continue;
            }
            if (!existing || customIdx === undefined) continue;
            if (existing.tingkat === nextTingkat) {
              dilewati.push({
                id: targetId,
                alasan: `Tingkat kesulitan soal sudah Tingkat ${nextTingkat}.`,
              });
              continue;
            }
            const candidate = { ...existing, tingkat: nextTingkat };
            const validated = validateBankSoalInput(candidate, { allowCustomId: true });
            if (!validated.ok) {
              dilewati.push({ id: targetId, alasan: validated.error });
              continue;
            }
            sebelum.push({
              id: targetId,
              isBuiltin: false,
              status: existing.status,
              tingkat: existing.tingkat,
              ...(existing.diperiksaOleh ? { diperiksaOleh: existing.diperiksaOleh } : {}),
              ...(existing.disetujuiPada ? { disetujuiPada: existing.disetujuiPada } : {}),
            });
            working.questions[customIdx] = {
              ...existing,
              tingkat: nextTingkat,
              diubahPada: nowIso,
            };
            berhasil.push(targetId);
            continue;
          }

          if (rawAksi === 'pulihkan') {
            const snap = restoreMap.get(targetId);
            if (!snap) {
              dilewati.push({ id: targetId, alasan: 'Data nilai sebelumnya tidak ditemukan.' });
              continue;
            }
            if (isBuiltin) {
              if (snap.status === 'Nonaktif') {
                disabledSet.add(targetId);
              } else {
                disabledSet.delete(targetId);
              }
              berhasil.push(targetId);
              continue;
            }
            if (!existing || customIdx === undefined) continue;
            const restored: BankSoalItem = {
              ...existing,
              status: snap.status,
              tingkat: snap.tingkat ?? existing.tingkat,
              diubahPada: nowIso,
            };
            if (snap.diperiksaOleh) {
              restored.diperiksaOleh = snap.diperiksaOleh;
            } else {
              delete restored.diperiksaOleh;
            }
            if (snap.disetujuiPada) {
              restored.disetujuiPada = snap.disetujuiPada;
            } else {
              delete restored.disetujuiPada;
            }
            working.questions[customIdx] = restored;
            berhasil.push(targetId);
          }
        }

        if (deletedIds.size > 0) {
          working.questions = working.questions.filter((q) => !deletedIds.has(q.id));
        }
        working.disabledBuiltinIds = Array.from(disabledSet).sort();

        if (berhasil.length > 0) {
          bankSoalStore.questions = working.questions;
          bankSoalStore.disabledBuiltinIds = working.disabledBuiltinIds;
          saveBankSoalToDisk(bankSoalStore);
        }

        res.json({
          ok: true,
          aksi: rawAksi,
          berhasil,
          dilewati,
          sebelum,
          disabledBuiltinIds: bankSoalStore.disabledBuiltinIds,
          questions: bankSoalStore.questions,
          updatedAt: bankSoalStore.updatedAt,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Gagal menjalankan aksi massal Bank Soal.',
        });
      }
    }
  );

  // POST /api/admin/bank-soal/buat-otomatis — Generate Math draft questions using existing code generator
  app.post('/api/admin/bank-soal/buat-otomatis', (req, res) => {
    try {
      const kelasNum = Number(req.body?.kelas);
      const tingkatNum = Number(req.body?.tingkat);
      const jumlahNum = Number(req.body?.jumlah);

      if (!Number.isInteger(kelasNum) || !VALID_GRADES.includes(kelasNum as GradeLevel)) {
        res.status(400).json({ error: 'Kelas harus berupa angka 4 sampai 9.' });
        return;
      }
      if (!Number.isInteger(tingkatNum) || tingkatNum < 1 || tingkatNum > 4) {
        res.status(400).json({ error: 'Tingkat kesulitan harus bernilai 1, 2, 3, atau 4.' });
        return;
      }
      if (!Number.isInteger(jumlahNum) || jumlahNum < 1 || jumlahNum > 40) {
        res.status(400).json({ error: 'Jumlah soal otomatis harus antara 1 sampai 40.' });
        return;
      }

      const kelas = kelasNum as GradeLevel;
      const tingkat = tingkatNum as 1 | 2 | 3 | 4;
      const spec = getAutoMathSpec(kelas, tingkat);
      if (!spec) {
        res.status(400).json({
          error: `Belum ada pembuat matematika otomatis untuk Kelas ${kelas} Tingkat ${tingkat}.`,
        });
        return;
      }

      const mergedPeta = mergePetaKurikulum(petaKurikulumStore.overrides);
      const petaLookup: Record<string, (typeof mergedPeta)[number]> = {};
      for (const row of mergedPeta) {
        petaLookup[row.kode] = row;
      }

      const { candidates } = generateAutoMathCandidates(kelas, tingkat, jumlahNum, petaLookup);

      const duplicatePool: DuplicatePoolEntry[] = [
        ...BUILTIN_DUPLICATE_POOL,
        ...bankSoalStore.questions.map((q) => createDuplicatePoolEntry(q)),
      ];
      const usedIds = new Set<string>(bankSoalStore.questions.map((q) => q.id));
      const nowIso = new Date().toISOString();
      const created: BankSoalItem[] = [];
      let skippedDuplicates = 0;

      for (const cand of candidates) {
        const validated = validateBankSoalInput(cand, {
          forcedStatus: 'Draf',
          forcedAsal: 'Matematika Otomatis',
          allowCustomId: false,
        });
        if (!validated.ok) continue;

        const draft = validated.data;
        const poolEntry = createDuplicatePoolEntry({
          id: '(baru)',
          kelas: draft.kelas,
          mataPelajaran: draft.mataPelajaran,
          pertanyaan: draft.pertanyaan,
          pilihan: draft.pilihan,
          indeksBenar: draft.indeksBenar,
        });
        const dup = findDuplicateOrNearDuplicate(poolEntry, duplicatePool);
        if (dup.isDuplicate) {
          skippedDuplicates += 1;
          continue;
        }

        const pemeriksaan = analyzeQuestionQuality(draft, {
          kelas,
          mataPelajaran: 'matematika',
          allowedKodePeta: [spec.kodePeta],
          allowedTopics: [draft.topik],
        });

        const assignedId = generateUniqueBankSoalId(draft.kelas, draft.mataPelajaran, usedIds);
        const item: BankSoalItem = {
          id: assignedId,
          kodePeta: draft.kodePeta,
          kelas: draft.kelas,
          mataPelajaran: draft.mataPelajaran,
          topik: draft.topik,
          tingkat: draft.tingkat,
          pertanyaan: draft.pertanyaan,
          pilihan: draft.pilihan,
          indeksBenar: draft.indeksBenar,
          penjelasan: draft.penjelasan,
          contohSingkat: draft.contohSingkat,
          status: 'Draf',
          asal: 'Matematika Otomatis',
          diubahPada: nowIso,
          pemeriksaan,
        };
        created.push(item);
        duplicatePool.push({ ...poolEntry, id: assignedId });
      }

      if (created.length > 0) {
        bankSoalStore.questions = [...created, ...bankSoalStore.questions];
        saveBankSoalToDisk(bankSoalStore);
      }

      res.status(201).json({
        ok: true,
        spec,
        created,
        skippedDuplicates,
        updatedAt: bankSoalStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal membuat soal matematika otomatis.',
      });
    }
  });

  // POST /api/admin/bank-soal/buat-batch — Parse pasted external-AI JSON, run strict validations + near-duplicate + safe arithmetic check, and save as Draf
  app.post('/api/admin/bank-soal/buat-batch', express.json({ limit: '4mb' }), (req, res) => {
    try {
      const dryRun = req.body?.dryRun !== false;
      const rawText = typeof req.body?.rawText === 'string' ? req.body.rawText : undefined;

      let parsedPayload: unknown = req.body?.payload;
      let strippedFence = false;
      if (rawText !== undefined) {
        const parsedRes = parsePastedJsonWithLocation(rawText);
        if (!parsedRes.ok) {
          res.status(400).json({
            ok: false,
            error: parsedRes.error,
            syntaxError: {
              line: parsedRes.line,
              column: parsedRes.column,
              snippet: parsedRes.snippet,
            },
          });
          return;
        }
        parsedPayload = parsedRes.data;
        strippedFence = parsedRes.strippedFence;
      }

      let rawList: unknown[] | null = null;
      if (Array.isArray(parsedPayload)) {
        rawList = parsedPayload;
      } else if (parsedPayload && typeof parsedPayload === 'object') {
        const obj = parsedPayload as Record<string, unknown>;
        if (Array.isArray(obj.questions)) rawList = obj.questions;
        else if (Array.isArray(obj.soal)) rawList = obj.soal;
      }

      if (!rawList || rawList.length === 0) {
        res.status(400).json({
          ok: false,
          error:
            'JSON berhasil dibaca, tetapi tidak berisi daftar soal. Pastikan formatnya berupa array [...] atau objek { "questions": [...] }.',
        });
        return;
      }

      if (rawList.length > 200) {
        res.status(400).json({
          ok: false,
          error: 'Maksimal 200 soal dalam satu kali tempel hasil.',
        });
        return;
      }

      // Sanitasi konteks permintaan opsional (untuk tanda kuning ketidakcocokan kelas/topik)
      let requestContext: QuestionRequestContext | undefined;
      const rawCtx = req.body?.requestContext;
      if (rawCtx && typeof rawCtx === 'object' && !Array.isArray(rawCtx)) {
        const ctxObj = rawCtx as Record<string, unknown>;
        const ctxKelasNum = Number(ctxObj.kelas);
        const ctxMapel = typeof ctxObj.mataPelajaran === 'string' ? ctxObj.mataPelajaran.trim() : '';
        requestContext = {
          kelas:
            Number.isInteger(ctxKelasNum) && VALID_GRADES.includes(ctxKelasNum as GradeLevel)
              ? (ctxKelasNum as GradeLevel)
              : undefined,
          mataPelajaran: VALID_SUBJECT_IDS.includes(ctxMapel as SubjectId)
            ? (ctxMapel as SubjectId)
            : undefined,
          allowedKodePeta: Array.isArray(ctxObj.allowedKodePeta)
            ? ctxObj.allowedKodePeta.filter((x): x is string => typeof x === 'string').slice(0, 50)
            : undefined,
          allowedTopics: Array.isArray(ctxObj.allowedTopics)
            ? ctxObj.allowedTopics.filter((x): x is string => typeof x === 'string').slice(0, 50)
            : undefined,
        };
      }

      const duplicatePool: DuplicatePoolEntry[] = [
        ...BUILTIN_DUPLICATE_POOL,
        ...bankSoalStore.questions.map((q) => createDuplicatePoolEntry(q)),
      ];
      const usedIds = new Set<string>(bankSoalStore.questions.map((q) => q.id));
      const nowIso = new Date().toISOString();

      const acceptedItems: BankSoalItem[] = [];
      const rejected: Array<{
        index: number;
        pertanyaan?: string;
        jenis: 'validasi' | 'duplikat';
        alasan: string;
      }> = [];
      let countDuplikat = 0;
      let countKuning = 0;
      let countMerah = 0;

      for (let i = 0; i < rawList.length; i++) {
        const rawItem = rawList[i];
        const rawObj =
          rawItem && typeof rawItem === 'object' && !Array.isArray(rawItem)
            ? (rawItem as Record<string, unknown>)
            : null;
        const previewPertanyaan =
          rawObj && typeof rawObj.pertanyaan === 'string'
            ? rawObj.pertanyaan.trim().slice(0, 90)
            : undefined;

        const validated = validateBankSoalInput(rawItem, {
          forcedStatus: 'Draf',
          forcedAsal: 'Bantuan AI Luar',
          allowCustomId: false,
        });
        if (!validated.ok) {
          rejected.push({
            index: i + 1,
            pertanyaan: previewPertanyaan,
            jenis: 'validasi',
            alasan: validated.error,
          });
          continue;
        }

        const draft = validated.data;

        if (draft.kodePeta) {
          const petaRow = Object.prototype.hasOwnProperty.call(
            PETA_KURIKULUM_BY_KODE,
            draft.kodePeta
          )
            ? PETA_KURIKULUM_BY_KODE[draft.kodePeta]
            : undefined;
          if (!petaRow) {
            rejected.push({
              index: i + 1,
              pertanyaan: draft.pertanyaan.slice(0, 90),
              jenis: 'validasi',
              alasan: `Kode peta kurikulum "${draft.kodePeta}" tidak ditemukan.`,
            });
            continue;
          }
          if (petaRow.kelas !== draft.kelas || petaRow.mataPelajaran !== draft.mataPelajaran) {
            rejected.push({
              index: i + 1,
              pertanyaan: draft.pertanyaan.slice(0, 90),
              jenis: 'validasi',
              alasan: `Kode peta "${draft.kodePeta}" tidak cocok dengan Kelas ${draft.kelas} / ${draft.mataPelajaran}.`,
            });
            continue;
          }
        }

        const poolEntry = createDuplicatePoolEntry({
          id: `soal ke-${i + 1} pada kiriman ini`,
          kelas: draft.kelas,
          mataPelajaran: draft.mataPelajaran,
          pertanyaan: draft.pertanyaan,
          pilihan: draft.pilihan,
          indeksBenar: draft.indeksBenar,
        });
        const dup = findDuplicateOrNearDuplicate(poolEntry, duplicatePool);
        if (dup.isDuplicate) {
          countDuplikat += 1;
          rejected.push({
            index: i + 1,
            pertanyaan: draft.pertanyaan.slice(0, 90),
            jenis: 'duplikat',
            alasan: dup.reason,
          });
          continue;
        }

        const pemeriksaan = analyzeQuestionQuality(draft, requestContext);
        if (pemeriksaan.tandaKuning.length > 0) countKuning += 1;
        if (pemeriksaan.tandaMerah.length > 0) countMerah += 1;

        const assignedId = dryRun
          ? `pratinjau_${i + 1}`
          : generateUniqueBankSoalId(draft.kelas, draft.mataPelajaran, usedIds);

        const item: BankSoalItem = {
          id: assignedId,
          kodePeta: draft.kodePeta,
          kelas: draft.kelas,
          mataPelajaran: draft.mataPelajaran,
          topik: draft.topik,
          tingkat: draft.tingkat,
          pertanyaan: draft.pertanyaan,
          pilihan: draft.pilihan,
          indeksBenar: draft.indeksBenar,
          penjelasan: draft.penjelasan,
          contohSingkat: draft.contohSingkat,
          status: 'Draf',
          asal: 'Bantuan AI Luar',
          diubahPada: nowIso,
          pemeriksaan,
        };

        acceptedItems.push(item);
        duplicatePool.push({
          ...poolEntry,
          id: dryRun ? `soal ke-${i + 1} pada kiriman ini` : assignedId,
        });
      }

      const summary = {
        total: rawList.length,
        siapSimpan: acceptedItems.length,
        duplikat: countDuplikat,
        ditolak: rejected.length,
        tandaKuning: countKuning,
        tandaMerah: countMerah,
      };

      if (!dryRun && acceptedItems.length > 0) {
        bankSoalStore.questions = [...acceptedItems, ...bankSoalStore.questions];
        saveBankSoalToDisk(bankSoalStore);
      }

      res.status(dryRun ? 200 : 201).json({
        ok: true,
        dryRun,
        strippedFence,
        summary,
        items: acceptedItems,
        rejected: rejected.slice(0, 100),
        updatedAt: bankSoalStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal memproses hasil tempel soal.',
      });
    }
  });

  // POST /api/admin/bank-soal/impor — Dry-run preview and commit JSON import / backup restore
  app.post('/api/admin/bank-soal/impor', express.json({ limit: '8mb' }), (req, res) => {
    try {
      const dryRun = req.body?.dryRun !== false;
      const mode: BankSoalImportMode =
        req.body?.mode === 'pulihkan_cadangan' ? 'pulihkan_cadangan' : 'impor_luar';
      const payload = req.body?.payload;

      let rawList: unknown[] | null = null;
      let rawDisabledBuiltinIds: string[] = [];

      if (Array.isArray(payload)) {
        rawList = payload;
      } else if (payload && typeof payload === 'object') {
        const obj = payload as Record<string, unknown>;
        if (Array.isArray(obj.questions)) {
          rawList = obj.questions;
        }
        if (Array.isArray(obj.disabledBuiltinIds)) {
          rawDisabledBuiltinIds = Array.from(
            new Set(
              obj.disabledBuiltinIds.filter(
                (id): id is string => typeof id === 'string' && BUILTIN_QUESTION_IDS.has(id)
              )
            )
          );
        }
      }

      if (!rawList) {
        res.status(400).json({
          error: 'Format JSON tidak dikenali. Gunakan array soal atau berkas ekspor Bank Soal ({ questions: [...] }).',
        });
        return;
      }

      if (rawList.length > 5000) {
        res.status(400).json({
          error: 'Maksimal 5000 soal dalam satu kali impor JSON.',
        });
        return;
      }

      const existingById = new Map<string, BankSoalItem>(
        bankSoalStore.questions.map((q) => [q.id, q])
      );
      const usedIds = new Set<string>(bankSoalStore.questions.map((q) => q.id));
      const existingFingerprints = new Set<string>(BUILTIN_QUESTION_FINGERPRINTS);
      for (const q of bankSoalStore.questions) {
        existingFingerprints.add(buildQuestionContentFingerprint(q));
      }

      const toInsert: BankSoalItem[] = [];
      const toUpdate = new Map<string, BankSoalItem>();
      const rejected: BankSoalImportRejectedItem[] = [];
      let countBaru = 0;
      let countSama = 0;
      let countDiperbarui = 0;
      const nowIso = new Date().toISOString();

      for (let i = 0; i < rawList.length; i++) {
        const rawItem = rawList[i];
        const rawObj =
          rawItem && typeof rawItem === 'object' && !Array.isArray(rawItem)
            ? (rawItem as Record<string, unknown>)
            : null;
        const previewPertanyaan =
          rawObj && typeof rawObj.pertanyaan === 'string'
            ? rawObj.pertanyaan.trim().slice(0, 80)
            : undefined;
        const previewId =
          rawObj && typeof rawObj.id === 'string' ? rawObj.id.trim().slice(0, 80) : undefined;

        const validated = validateBankSoalInput(rawItem, {
          allowCustomId: true,
          // Impor dari luar SELALU masuk sebagai Draf, kecuali mode Pulihkan Cadangan
          forcedStatus: mode === 'impor_luar' ? 'Draf' : undefined,
          forcedAsal: mode === 'impor_luar' ? 'Impor JSON' : undefined,
        });

        if (!validated.ok) {
          rejected.push({
            index: i + 1,
            id: previewId,
            pertanyaan: previewPertanyaan,
            alasan: validated.error,
          });
          continue;
        }

        const draft = validated.data;
        if (draft.kodePeta) {
          const petaRow = Object.prototype.hasOwnProperty.call(
            PETA_KURIKULUM_BY_KODE,
            draft.kodePeta
          )
            ? PETA_KURIKULUM_BY_KODE[draft.kodePeta]
            : undefined;
          if (!petaRow) {
            rejected.push({
              index: i + 1,
              id: draft.id,
              pertanyaan: draft.pertanyaan.slice(0, 80),
              alasan: `Kode peta kurikulum "${draft.kodePeta}" tidak ditemukan.`,
            });
            continue;
          }
          if (petaRow.kelas !== draft.kelas || petaRow.mataPelajaran !== draft.mataPelajaran) {
            rejected.push({
              index: i + 1,
              id: draft.id,
              pertanyaan: draft.pertanyaan.slice(0, 80),
              alasan: `Kode peta "${draft.kodePeta}" tidak cocok dengan Kelas ${draft.kelas} / ${draft.mataPelajaran}.`,
            });
            continue;
          }
        }

        if (draft.id && BUILTIN_QUESTION_IDS.has(draft.id)) {
          rejected.push({
            index: i + 1,
            id: draft.id,
            pertanyaan: draft.pertanyaan.slice(0, 80),
            alasan: 'ID bentrok dengan soal bawaan game.',
          });
          continue;
        }

        const fingerprint = buildQuestionContentFingerprint(draft);
        const existingMatchById = draft.id ? existingById.get(draft.id) : undefined;

        if (existingMatchById) {
          if (mode === 'pulihkan_cadangan') {
            const candidateFields: Omit<BankSoalItem, 'id' | 'diubahPada'> = {
              kodePeta: draft.kodePeta,
              kelas: draft.kelas,
              mataPelajaran: draft.mataPelajaran,
              topik: draft.topik,
              tingkat: draft.tingkat,
              pertanyaan: draft.pertanyaan,
              pilihan: draft.pilihan,
              indeksBenar: draft.indeksBenar,
              penjelasan: draft.penjelasan,
              contohSingkat: draft.contohSingkat,
              status: draft.status,
              asal: draft.asal === 'Manual' ? existingMatchById.asal : draft.asal,
            };
            if (isSameBankSoalRecord(existingMatchById, candidateFields)) {
              countSama += 1;
            } else {
              countDiperbarui += 1;
              toUpdate.set(existingMatchById.id, {
                ...candidateFields,
                id: existingMatchById.id,
                diubahPada: nowIso,
              });
              existingFingerprints.add(fingerprint);
            }
          } else {
            // Impor luar: jika isi sama -> sama; jika ID kebetulan bentrok dengan soal berbeda -> buat ID baru agar ID lama tetap aman
            if (existingFingerprints.has(fingerprint)) {
              countSama += 1;
            } else {
              const freshId = generateUniqueBankSoalId(draft.kelas, draft.mataPelajaran, usedIds);
              countBaru += 1;
              existingFingerprints.add(fingerprint);
              toInsert.push({
                id: freshId,
                kodePeta: draft.kodePeta,
                kelas: draft.kelas,
                mataPelajaran: draft.mataPelajaran,
                topik: draft.topik,
                tingkat: draft.tingkat,
                pertanyaan: draft.pertanyaan,
                pilihan: draft.pilihan,
                indeksBenar: draft.indeksBenar,
                penjelasan: draft.penjelasan,
                contohSingkat: draft.contohSingkat,
                status: 'Draf',
                asal: 'Impor JSON',
                diubahPada: nowIso,
              });
            }
          }
          continue;
        }

        if (existingFingerprints.has(fingerprint)) {
          countSama += 1;
          continue;
        }

        const assignedId =
          draft.id && !usedIds.has(draft.id)
            ? (usedIds.add(draft.id), draft.id)
            : generateUniqueBankSoalId(draft.kelas, draft.mataPelajaran, usedIds);

        countBaru += 1;
        existingFingerprints.add(fingerprint);
        toInsert.push({
          id: assignedId,
          kodePeta: draft.kodePeta,
          kelas: draft.kelas,
          mataPelajaran: draft.mataPelajaran,
          topik: draft.topik,
          tingkat: draft.tingkat,
          pertanyaan: draft.pertanyaan,
          pilihan: draft.pilihan,
          indeksBenar: draft.indeksBenar,
          penjelasan: draft.penjelasan,
          contohSingkat: draft.contohSingkat,
          status: mode === 'impor_luar' ? 'Draf' : draft.status,
          asal: mode === 'impor_luar' ? 'Impor JSON' : draft.asal || 'Pulihkan Cadangan',
          diubahPada: nowIso,
        });
      }

      const summary = {
        total: rawList.length,
        baru: countBaru,
        sama: countSama,
        diperbarui: countDiperbarui,
        ditolak: rejected.length,
      };

      if (!dryRun) {
        if (toUpdate.size > 0) {
          bankSoalStore.questions = bankSoalStore.questions.map((q) => toUpdate.get(q.id) ?? q);
        }
        if (toInsert.length > 0) {
          bankSoalStore.questions = [...toInsert, ...bankSoalStore.questions];
        }
        if (mode === 'pulihkan_cadangan' && rawDisabledBuiltinIds.length > 0) {
          const mergedDisabled = new Set([
            ...bankSoalStore.disabledBuiltinIds,
            ...rawDisabledBuiltinIds,
          ]);
          bankSoalStore.disabledBuiltinIds = Array.from(mergedDisabled).sort();
        }
        if (
          toInsert.length > 0 ||
          toUpdate.size > 0 ||
          (mode === 'pulihkan_cadangan' && rawDisabledBuiltinIds.length > 0)
        ) {
          saveBankSoalToDisk(bankSoalStore);
        }
      }

      res.json({
        ok: true,
        dryRun,
        mode,
        summary,
        rejected: rejected.slice(0, 100),
        disabledBuiltinCount: mode === 'pulihkan_cadangan' ? rawDisabledBuiltinIds.length : 0,
        updatedAt: bankSoalStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memproses impor JSON Bank Soal.',
      });
    }
  });

  // GET /api/admin/peta-kurikulum — Returns merged curriculum map (base + admin overrides)
  app.get('/api/admin/peta-kurikulum', (_req, res) => {
    res.json({
      version: petaKurikulumStore.version,
      updatedAt: petaKurikulumStore.updatedAt,
      acuan: ACUAN_CP_LABEL,
      overrides: petaKurikulumStore.overrides,
      items: mergePetaKurikulum(petaKurikulumStore.overrides),
    });
  });

  // PUT /api/admin/peta-kurikulum/massal — Bulk update verification status for Peta Kurikulum
  app.put(
    '/api/admin/peta-kurikulum/massal',
    express.json({ limit: '1mb' }),
    (req, res) => {
      try {
        const body = req.body as {
          kodeList?: unknown;
          status?: unknown;
          pemeriksa?: unknown;
          diperiksaOleh?: unknown;
          nilai?: unknown;
        } | null;

        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          res.status(400).json({ error: 'Format permintaan aksi massal peta kurikulum tidak valid.' });
          return;
        }

        if (!Array.isArray(body.kodeList)) {
          res.status(400).json({ error: 'kodeList harus berupa array.' });
          return;
        }
        if (body.kodeList.length === 0) {
          res.status(400).json({ error: 'Minimal satu kode peta kurikulum harus dipilih.' });
          return;
        }
        if (body.kodeList.length > 1000) {
          res.status(400).json({
            error:
              'Maksimal 1000 baris peta kurikulum per satu aksi massal. Silakan persempit filter terlebih dahulu.',
          });
          return;
        }

        const rawStatus = typeof body.status === 'string' ? body.status.trim() : '';
        const isRestore = rawStatus === 'pulihkan';
        if (rawStatus !== 'Sudah dicek' && rawStatus !== 'Perlu dicek guru' && !isRestore) {
          res.status(400).json({
            error: 'Status peta kurikulum harus "Sudah dicek" atau "Perlu dicek guru".',
          });
          return;
        }

        let reviewerNameClean: string | undefined;
        if (rawStatus === 'Sudah dicek') {
          const rev = validateReviewerName(body.pemeriksa ?? body.diperiksaOleh);
          if (!rev.ok) {
            res.status(400).json({ error: rev.error });
            return;
          }
          reviewerNameClean = rev.value;
        }

        type PetaUndoSnapshot = {
          kode: string;
          status: 'Perlu dicek guru' | 'Sudah dicek';
          diperiksaOleh?: string;
        };

        const restoreMap = new Map<string, PetaUndoSnapshot>();
        if (isRestore) {
          if (!Array.isArray(body.nilai) || body.nilai.length === 0 || body.nilai.length > 1000) {
            res.status(400).json({ error: 'Data pemulihan peta kurikulum tidak valid.' });
            return;
          }
          for (const rawSnap of body.nilai) {
            if (!rawSnap || typeof rawSnap !== 'object' || Array.isArray(rawSnap)) continue;
            const s = rawSnap as Record<string, unknown>;
            const kode = typeof s.kode === 'string' ? s.kode.trim() : '';
            const st =
              s.status === 'Sudah dicek' || s.status === 'Perlu dicek guru' ? s.status : null;
            if (!kode || !st) continue;
            restoreMap.set(kode, {
              kode,
              status: st,
              ...(typeof s.diperiksaOleh === 'string' && s.diperiksaOleh.trim()
                ? { diperiksaOleh: s.diperiksaOleh.trim() }
                : {}),
            });
          }
        }

        // Read once, mutate all, write once atomically
        const working = loadPetaKurikulumFromDisk();
        const nowIso = new Date().toISOString();
        const seen = new Set<string>();
        const berhasil: string[] = [];
        const dilewati: Array<{ id: string; alasan: string }> = [];
        const sebelum: PetaUndoSnapshot[] = [];

        for (const rawKode of body.kodeList) {
          const kode = typeof rawKode === 'string' ? rawKode.trim() : '';
          if (!kode) {
            dilewati.push({ id: '(kosong)', alasan: 'Kode peta kurikulum kosong.' });
            continue;
          }
          if (seen.has(kode)) continue;
          seen.add(kode);

          const baseItem = Object.prototype.hasOwnProperty.call(PETA_KURIKULUM_BY_KODE, kode)
            ? PETA_KURIKULUM_BY_KODE[kode]
            : undefined;
          if (!baseItem) {
            dilewati.push({ id: kode, alasan: `Kode "${kode}" tidak ditemukan.` });
            continue;
          }

          const existingOverride = Object.prototype.hasOwnProperty.call(working.overrides, kode)
            ? working.overrides[kode]
            : undefined;
          const currentStatus = existingOverride?.status ?? baseItem.status;
          const currentReviewer = existingOverride?.diperiksaOleh;

          if (isRestore) {
            const snap = restoreMap.get(kode);
            if (!snap) {
              dilewati.push({ id: kode, alasan: 'Data nilai sebelumnya tidak ditemukan.' });
              continue;
            }
            const nextOverride: PetaKurikulumOverride = {
              ...(existingOverride ?? {}),
              status: snap.status,
              diubahPada: nowIso,
            };
            if (snap.diperiksaOleh) {
              nextOverride.diperiksaOleh = snap.diperiksaOleh;
            } else {
              delete nextOverride.diperiksaOleh;
            }
            working.overrides[kode] = nextOverride;
            berhasil.push(kode);
            continue;
          }

          if (
            currentStatus === rawStatus &&
            (rawStatus !== 'Sudah dicek' || currentReviewer === reviewerNameClean)
          ) {
            dilewati.push({ id: kode, alasan: `Baris sudah berstatus "${rawStatus}".` });
            continue;
          }

          sebelum.push({
            kode,
            status: currentStatus,
            ...(currentReviewer ? { diperiksaOleh: currentReviewer } : {}),
          });

          const nextOverride: PetaKurikulumOverride = {
            ...(existingOverride ?? {}),
            status: rawStatus as 'Perlu dicek guru' | 'Sudah dicek',
            diubahPada: nowIso,
          };
          if (rawStatus === 'Sudah dicek' && reviewerNameClean) {
            nextOverride.diperiksaOleh = reviewerNameClean;
          } else if (rawStatus === 'Perlu dicek guru') {
            delete nextOverride.diperiksaOleh;
          }
          working.overrides[kode] = nextOverride;
          berhasil.push(kode);
        }

        if (berhasil.length > 0) {
          petaKurikulumStore.overrides = working.overrides;
          savePetaKurikulumToDisk(petaKurikulumStore);
        }

        res.json({
          ok: true,
          berhasil,
          dilewati,
          sebelum,
          items: mergePetaKurikulum(petaKurikulumStore.overrides),
          updatedAt: petaKurikulumStore.updatedAt,
        });
      } catch (err) {
        res.status(500).json({
          error:
            err instanceof Error
              ? err.message
              : 'Gagal menjalankan aksi massal Peta Kurikulum.',
        });
      }
    }
  );

  // PUT /api/admin/peta-kurikulum/:kode — Update topic/objective/CP text/status for a curriculum map row
  app.put('/api/admin/peta-kurikulum/:kode', (req, res) => {
    try {
      const kode = String(req.params.kode || '').trim();
      const baseItem = Object.prototype.hasOwnProperty.call(PETA_KURIKULUM_BY_KODE, kode)
        ? PETA_KURIKULUM_BY_KODE[kode]
        : undefined;
      if (!baseItem) {
        res.status(404).json({ error: `Kode peta kurikulum "${kode}" tidak ditemukan.` });
        return;
      }

      const validated = validatePetaKurikulumPatch(req.body);
      if (!validated.ok) {
        res.status(400).json({ error: validated.error });
        return;
      }

      const nowIso = new Date().toISOString();
      petaKurikulumStore.overrides[kode] = {
        ...validated.data,
        diubahPada: nowIso,
      };
      savePetaKurikulumToDisk(petaKurikulumStore);

      const mergedItem = {
        ...baseItem,
        ...petaKurikulumStore.overrides[kode],
      };

      res.json({
        ok: true,
        item: mergedItem,
        updatedAt: petaKurikulumStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan perubahan peta kurikulum.',
      });
    }
  });

  // GET /api/admin/pengaturan-pulau — Returns current island settings for Stage 1-20
  app.get('/api/admin/pengaturan-pulau', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      version: pengaturanPulauStore.version,
      updatedAt: pengaturanPulauStore.updatedAt,
      stages: pengaturanPulauStore.stages,
    });
  });

  // PUT /api/admin/pengaturan-pulau — Validates and saves Stage 1-20 island settings atomically
  app.put(
    '/api/admin/pengaturan-pulau',
    express.json({ limit: '512kb' }),
    (req, res) => {
      try {
        const body = req.body as { stages?: unknown } | null;
        if (!body || typeof body !== 'object' || !body.stages || typeof body.stages !== 'object' || Array.isArray(body.stages)) {
          res.status(400).json({ error: 'Format data pengaturan pulau tidak valid.' });
          return;
        }
        const rawStages = body.stages as Record<string, unknown>;
        const nextStages: Record<number, StageIslandConfig> = {
          ...pengaturanPulauStore.stages,
        };
        const keys = Object.keys(rawStages);
        if (keys.length === 0) {
          res.status(400).json({ error: 'Minimal satu stage harus dikirim untuk disimpan.' });
          return;
        }
        for (const key of keys) {
          const stageNum = Number(key);
          if (!Number.isInteger(stageNum) || stageNum < 1 || stageNum > getTotalStageCount()) {
            res.status(400).json({ error: `Nomor stage "${key}" tidak valid (harus 1 sampai ${getTotalStageCount()}).` });
            return;
          }
          const checked = validateStageIslandConfig(stageNum, rawStages[key]);
          if (!checked.ok) {
            res.status(400).json({ error: checked.error });
            return;
          }
          nextStages[stageNum] = checked.data;
        }

        pengaturanPulauStore.stages = nextStages;
        savePengaturanPulauToDisk(pengaturanPulauStore);
        res.json({
          ok: true,
          version: pengaturanPulauStore.version,
          updatedAt: pengaturanPulauStore.updatedAt,
          stages: pengaturanPulauStore.stages,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan pulau.',
        });
      }
    }
  );

  // PUT /api/admin/pengaturan-pulau/massal — Validates and saves multiple stages in a single atomic write
  app.put(
    '/api/admin/pengaturan-pulau/massal',
    express.json({ limit: '1mb' }),
    (req, res) => {
      try {
        const body = req.body as {
          stages?: unknown;
          pengaturan?: unknown;
        } | null;

        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          res.status(400).json({ error: 'Format permintaan aksi massal pengaturan pulau tidak valid.' });
          return;
        }

        if (!Array.isArray(body.stages)) {
          res.status(400).json({ error: 'Daftar stages harus berupa array nomor stage.' });
          return;
        }
        if (body.stages.length === 0) {
          res.status(400).json({ error: 'Minimal satu stage harus dipilih.' });
          return;
        }
        if (body.stages.length > 1000) {
          res.status(400).json({
            error: 'Maksimal 1000 item per satu aksi massal.',
          });
          return;
        }

        if (
          !body.pengaturan ||
          typeof body.pengaturan !== 'object' ||
          Array.isArray(body.pengaturan)
        ) {
          res.status(400).json({ error: 'Objek pengaturan tidak valid.' });
          return;
        }

        const rawPengaturan = body.pengaturan as Record<string, unknown>;
        const isSingleConfig =
          typeof rawPengaturan.jumlahMusuh === 'number' ||
          typeof rawPengaturan.jumlahPeti === 'number';

        const working = loadPengaturanPulauFromDisk();
        const nextStages: Record<number, StageIslandConfig> = { ...working.stages };
        const seen = new Set<number>();
        const berhasil: number[] = [];
        const dilewati: Array<{ id: string; alasan: string }> = [];

        for (const rawStage of body.stages) {
          const stageNum = Number(rawStage);
          if (!Number.isInteger(stageNum) || stageNum < 1 || stageNum > getTotalStageCount()) {
            dilewati.push({
              id: String(rawStage),
              alasan: `Nomor stage tidak valid (harus 1 sampai ${getTotalStageCount()}).`,
            });
            continue;
          }
          if (seen.has(stageNum)) continue;
          seen.add(stageNum);

          const stageInput = isSingleConfig
            ? { ...rawPengaturan, stage: stageNum }
            : Object.prototype.hasOwnProperty.call(rawPengaturan, String(stageNum))
              ? rawPengaturan[String(stageNum)]
              : null;

          if (!stageInput) {
            dilewati.push({
              id: `Stage ${stageNum}`,
              alasan: 'Data pengaturan untuk stage ini tidak ditemukan dalam permintaan.',
            });
            continue;
          }

          const checked = validateStageIslandConfig(stageNum, stageInput);
          if (!checked.ok) {
            dilewati.push({ id: `Stage ${stageNum}`, alasan: checked.error });
            continue;
          }
          nextStages[stageNum] = checked.data;
          berhasil.push(stageNum);
        }

        if (berhasil.length === 0) {
          res.status(400).json({
            error: dilewati[0]?.alasan || 'Tidak ada stage valid untuk disimpan.',
            berhasil,
            dilewati,
          });
          return;
        }

        pengaturanPulauStore.stages = nextStages;
        savePengaturanPulauToDisk(pengaturanPulauStore);

        res.json({
          ok: true,
          berhasil,
          dilewati,
          version: pengaturanPulauStore.version,
          updatedAt: pengaturanPulauStore.updatedAt,
          stages: pengaturanPulauStore.stages,
        });
      } catch (err) {
        res.status(500).json({
          error:
            err instanceof Error
              ? err.message
              : 'Gagal menyimpan pengaturan pulau secara massal.',
        });
      }
    }
  );

  // PUT /api/admin/pengaturan-pulau/:stage — Validates and saves a single stage config atomically
  app.put('/api/admin/pengaturan-pulau/:stage', (req, res) => {
    try {
      const stageNum = Number(req.params.stage);
      if (!Number.isInteger(stageNum) || stageNum < 1 || stageNum > getTotalStageCount()) {
        res.status(400).json({ error: `Nomor stage harus antara 1 sampai ${getTotalStageCount()}.` });
        return;
      }
      const checked = validateStageIslandConfig(stageNum, req.body);
      if (!checked.ok) {
        res.status(400).json({ error: checked.error });
        return;
      }
      pengaturanPulauStore.stages[stageNum] = checked.data;
      savePengaturanPulauToDisk(pengaturanPulauStore);
      res.json({
        ok: true,
        stage: checked.data,
        updatedAt: pengaturanPulauStore.updatedAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan stage.',
      });
    }
  });

  // GET /api/admin/konten-tambahan — Data stage & karakter tambahan untuk editor admin
  app.get('/api/admin/konten-tambahan', (_req, res) => {
    res.json(kontenTambahanStore);
  });

  // PUT /api/admin/konten-tambahan — Menyimpan seluruh daftar stage & karakter tambahan
  app.put('/api/admin/konten-tambahan', express.json({ limit: '512kb' }), (req, res) => {
    try {
      const checked = validateKontenTambahan(req.body, BUILTIN_CHARACTER_IDS);
      if (!checked.ok) {
        res.status(400).json({ error: checked.error });
        return;
      }
      // Nomor stage dikunci: stage lama hanya boleh dihapus dari ujung belakang dan tidak boleh ditukar urutannya.
      const prevIds = kontenTambahanStore.stages.map((s) => s.id);
      const nextIds = checked.data.stages.map((s) => s.id);
      const keptPrefix = prevIds.slice(0, Math.min(prevIds.length, nextIds.length));
      const orderBroken = keptPrefix.some((pid, i) => nextIds[i] !== pid);
      const removedMiddle = nextIds.length < prevIds.length && prevIds.slice(0, nextIds.length).some((pid, i) => nextIds[i] !== pid);
      if (orderBroken || removedMiddle) {
        res.status(400).json({ error: 'Urutan stage tidak boleh diubah. Hapus hanya stage paling akhir.' });
        return;
      }
      kontenTambahanStore.stages = checked.data.stages;
      kontenTambahanStore.characters = checked.data.characters;
      kontenTambahanStore.updatedAt = new Date().toISOString();
      applyKontenTambahan(kontenTambahanStore);
      writeFileAtomicWithBackup(
        DATA_KONTEN_TAMBAHAN_FILE,
        JSON.stringify(kontenTambahanStore, null, 2),
        'konten-tambahan'
      );
      res.json({ ok: true, ...kontenTambahanStore });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan konten tambahan.' });
    }
  });

  // GET /api/admin/sponsor — Semua sponsor (termasuk yang nonaktif) untuk editor admin
  app.get('/api/admin/sponsor', (_req, res) => {
    res.json(sponsorStore);
  });

  // PUT /api/admin/sponsor — Simpan seluruh daftar sponsor
  app.put('/api/admin/sponsor', express.json({ limit: '256kb' }), (req, res) => {
    try {
      const clean = sanitizeSponsorData(req.body);
      // Logo harus benar-benar ada di server.
      for (const s of clean.sponsors) {
        if (s.logo && !fs.existsSync(path.join(DATA_SPONSOR_LOGO_DIR, s.logo))) s.logo = '';
      }
      clean.updatedAt = new Date().toISOString();
      writeFileAtomicWithBackup(DATA_SPONSOR_FILE, JSON.stringify(clean, null, 2), 'sponsor');
      sponsorStore = clean;
      pruneUnusedSponsorLogos(new Set(clean.sponsors.map((s) => s.logo).filter(Boolean)), 60 * 60 * 1000);
      res.json({ ok: true, ...sponsorStore });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan sponsor.' });
    }
  });

  // POST /api/admin/sponsor-logo — Unggah logo (data URL base64 PNG/JPEG/WebP, maks 2 MB)
  app.post('/api/admin/sponsor-logo', express.json({ limit: '4mb' }), (req, res) => {
    try {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Format logo harus PNG, JPG, atau WebP.' });
        return;
      }
      const buf = Buffer.from(match[2], 'base64');
      if (buf.length === 0 || buf.length > SPONSOR_LOGO_MAX_BYTES) {
        res.status(400).json({ error: 'Ukuran logo maksimal 2 MB.' });
        return;
      }
      const ext = detectSponsorImageExt(buf);
      if (!ext) {
        res.status(400).json({ error: 'Isi file bukan gambar PNG/JPG/WebP yang sah.' });
        return;
      }
      fs.mkdirSync(DATA_SPONSOR_LOGO_DIR, { recursive: true });
      const file = `sp_${crypto.randomBytes(9).toString('hex')}.${ext}`;
      fs.writeFileSync(path.join(DATA_SPONSOR_LOGO_DIR, file), buf);
      res.json({ ok: true, file });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengunggah logo.' });
    }
  });

  // Catch-all for unknown /api/admin/* endpoints (already behind requireAdminSession)
  app.all('/api/admin/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint admin tidak ditemukan.' });
  });

  // =========================================================================
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC DIST
  // =========================================================================

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    // Block unauthenticated public access to internal admin WASM folder
    app.use('/_ort_wasm', (_req, res) => {
      res.status(404).end();
    });
    // File hasil build ber-hash: boleh di-cache lama. index.html selalu dicek ulang supaya
    // pemain dapat versi baru setelah deploy (bukan chunk lama yang sudah dihapus).
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    // Chunk/API yang tidak ada harus 404, jangan dibalas index.html (memicu error MIME di browser).
    app.use(['/assets', '/api'], (_req, res) => {
      res.status(404).json({ error: 'Tidak ditemukan.' });
    });
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Error body (terlalu besar / JSON rusak) dibalas JSON yang jelas, bukan halaman HTML bawaan Express.
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const status = Number(err?.status || err?.statusCode) || 500;
    const message =
      err?.type === 'entity.too.large'
        ? 'Data terlalu besar.'
        : status >= 400 && status < 500
          ? 'Permintaan tidak valid.'
          : 'Terjadi kesalahan server.';
    if (status >= 500) console.error('[server] error', req.method, req.path, err);
    res.status(status).json({ error: message });
  });

  // HOST=127.0.0.1 di server yang dibelakangi reverse proxy (nginx) supaya port tidak terbuka ke luar.
  const HOST = process.env.HOST?.trim() || '0.0.0.0';
  httpServer.listen(PORT, HOST, () => {
    console.log(`Odyssey Pelajar Nusantara server running on http://localhost:${PORT}`);
  });
}

startServer();
