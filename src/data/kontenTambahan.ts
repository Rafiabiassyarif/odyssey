import type {
  BodyStyle,
  BossArchetype,
  CharacterAccessoryId,
  IndonesiaRegionId,
  SchoolTier,
} from '../types/game';

/**
 * Konten Tambahan: stage dan karakter pelajar yang dibuat sendiri oleh admin
 * dari halaman Mode Admin. Disimpan server di DATA_DIR/konten-tambahan.json.
 *
 * Stage tambahan selalu bernomor 21, 22, ... sesuai urutan di daftar. Nomor
 * dikunci agar progres siswa tidak bergeser, sehingga yang boleh dihapus hanya
 * stage paling akhir. Setiap stage tambahan memakai "pulau contoh" (stage 1-20)
 * untuk pemandangan 3D, budaya, cerita, suara, dan soal pengalaman.
 */

export const BUILTIN_STAGE_COUNT = 20;
export const MAX_CUSTOM_STAGES = 20;
export const MAX_CUSTOM_CHARACTERS = 48;

export const CUSTOM_BOSS_ARCHETYPES: BossArchetype[] = [
  'corsair_captain',
  'reef_crab_mech',
  'sand_golem',
  'logic_sphinx',
  'canal_automaton',
  'tide_admiral',
  'cloud_valkyrie',
  'sky_emperor',
  'hantu_pocong',
  'hantu_kuntilanak',
  'hantu_tuyul',
  'hantu_genderuwo',
  'hantu_banaspati',
  'hantu_leyak',
  'hantu_begu_ganjang',
  'hantu_suanggi',
];

export const CUSTOM_REGION_IDS: IndonesiaRegionId[] = [
  'sumatra',
  'jawa',
  'bali_nusra',
  'kalimantan',
  'sulawesi',
  'maluku_papua',
];

export const CUSTOM_ACCESSORIES: CharacterAccessoryId[] = ['none', 'peci', 'ikat_kepala', 'bunga', 'kacamata', 'pita'];

export const CUSTOM_KENNEY_MODELS = [
  'female-a',
  'female-b',
  'female-c',
  'female-d',
  'female-e',
  'female-f',
  'male-a',
  'male-c',
  'male-d',
  'male-e',
  'male-f',
] as const;
export type CustomKenneyModel = (typeof CUSTOM_KENNEY_MODELS)[number];

export interface CustomStageDef {
  id: string;
  /** Stage bawaan (1-20) yang dipakai sebagai contoh pulau, budaya, cerita, dan suara. */
  templateStage: number;
  name: string;
  provinceLabel: string;
  regionId: IndonesiaRegionId;
  mapX: number;
  mapY: number;
  bossName: string;
  bossTitle: string;
  bossArchetype: BossArchetype;
  bossPrimaryColor: string;
  bossAccentColor: string;
  bossHp: number;
  bossAttack: number;
  bossQuoteStart: string;
  bossQuoteDefeat: string;
  npcName: string;
  npcRole: string;
  rewardCoins: number;
  rewardXp: number;
  difficulty: 1 | 2 | 3 | 4;
}

export interface CustomCharacterDef {
  id: string;
  tier: SchoolTier;
  bodyStyle: BodyStyle;
  name: string;
  origin: string;
  tagline: string;
  skinTone: string;
  hairColor: string;
  accessory: CharacterAccessoryId;
  accent: string;
  kenneyModel: CustomKenneyModel;
}

export interface KontenTambahanData {
  version: 1;
  updatedAt: string;
  stages: CustomStageDef[];
  characters: CustomCharacterDef[];
}

export function createEmptyKontenTambahan(): KontenTambahanData {
  return { version: 1, updatedAt: '', stages: [], characters: [] };
}

/** Nomor stage untuk stage tambahan ke-`index` (0-based). */
export function customStageNumber(index: number): number {
  return BUILTIN_STAGE_COUNT + 1 + index;
}

export const MAP_X_RANGE = { min: -40, max: 40 } as const;
export const MAP_Y_RANGE = { min: -16, max: 18 } as const;

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const ID_RE = /^[a-z0-9_-]{3,40}$/;

type Check<T> = { ok: true; data: T } | { ok: false; error: string };

function text(raw: unknown, label: string, min: number, max: number): Check<string> {
  if (typeof raw !== 'string') return { ok: false, error: `${label} harus diisi.` };
  const v = raw.replace(/\s+/g, ' ').trim();
  if (v.length < min) return { ok: false, error: `${label} minimal ${min} huruf.` };
  if (v.length > max) return { ok: false, error: `${label} maksimal ${max} huruf.` };
  return { ok: true, data: v };
}

function int(raw: unknown, label: string, min: number, max: number): Check<number> {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n) || !Number.isInteger(n)) return { ok: false, error: `${label} harus angka bulat.` };
  if (n < min || n > max) return { ok: false, error: `${label} harus ${min} sampai ${max}.` };
  return { ok: true, data: n };
}

function num(raw: unknown, label: string, min: number, max: number): Check<number> {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n)) return { ok: false, error: `${label} harus angka.` };
  if (n < min || n > max) return { ok: false, error: `${label} harus ${min} sampai ${max}.` };
  return { ok: true, data: Math.round(n * 10) / 10 };
}

function hex(raw: unknown, label: string): Check<string> {
  if (typeof raw !== 'string' || !HEX_RE.test(raw)) return { ok: false, error: `${label} harus warna seperti #FF9900.` };
  return { ok: true, data: raw.toUpperCase() };
}

function oneOf<T extends string>(raw: unknown, list: readonly T[], label: string): Check<T> {
  if (typeof raw === 'string' && (list as readonly string[]).includes(raw)) return { ok: true, data: raw as T };
  return { ok: false, error: `${label} tidak dikenal.` };
}

function id(raw: unknown, label: string): Check<string> {
  if (typeof raw !== 'string' || !ID_RE.test(raw)) return { ok: false, error: `Kode ${label} tidak valid.` };
  return { ok: true, data: raw };
}

export function validateCustomStage(raw: unknown, pos: number): Check<CustomStageDef> {
  const tag = `Stage ${customStageNumber(pos)}`;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: `${tag}: data rusak.` };
  const o = raw as Record<string, unknown>;
  const fields = {
    id: id(o.id, tag),
    templateStage: int(o.templateStage, `${tag}: pulau contoh`, 1, BUILTIN_STAGE_COUNT),
    name: text(o.name, `${tag}: nama stage`, 3, 60),
    provinceLabel: text(o.provinceLabel, `${tag}: daerah`, 3, 60),
    regionId: oneOf(o.regionId, CUSTOM_REGION_IDS, `${tag}: wilayah`),
    mapX: num(o.mapX, `${tag}: posisi kiri-kanan`, MAP_X_RANGE.min, MAP_X_RANGE.max),
    mapY: num(o.mapY, `${tag}: posisi atas-bawah`, MAP_Y_RANGE.min, MAP_Y_RANGE.max),
    bossName: text(o.bossName, `${tag}: nama bos`, 3, 40),
    bossTitle: text(o.bossTitle, `${tag}: gelar bos`, 3, 50),
    bossArchetype: oneOf(o.bossArchetype, CUSTOM_BOSS_ARCHETYPES, `${tag}: bentuk bos`),
    bossPrimaryColor: hex(o.bossPrimaryColor, `${tag}: warna bos`),
    bossAccentColor: hex(o.bossAccentColor, `${tag}: warna hiasan bos`),
    bossHp: int(o.bossHp, `${tag}: nyawa bos`, 60, 600),
    bossAttack: int(o.bossAttack, `${tag}: serangan bos`, 5, 60),
    bossQuoteStart: text(o.bossQuoteStart, `${tag}: kata bos saat mulai`, 3, 160),
    bossQuoteDefeat: text(o.bossQuoteDefeat, `${tag}: kata bos saat kalah`, 3, 160),
    npcName: text(o.npcName, `${tag}: nama pemandu`, 2, 40),
    npcRole: text(o.npcRole, `${tag}: peran pemandu`, 2, 50),
    rewardCoins: int(o.rewardCoins, `${tag}: hadiah koin`, 0, 1000),
    rewardXp: int(o.rewardXp, `${tag}: hadiah XP`, 0, 2000),
    difficulty: int(o.difficulty, `${tag}: tingkat sulit`, 1, 4),
  };
  for (const v of Object.values(fields)) if (!v.ok) return v as { ok: false; error: string };
  const d = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, (v as { data: unknown }).data]));
  return { ok: true, data: d as unknown as CustomStageDef };
}

export function validateCustomCharacter(raw: unknown, pos: number): Check<CustomCharacterDef> {
  const tag = `Karakter ${pos + 1}`;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: `${tag}: data rusak.` };
  const o = raw as Record<string, unknown>;
  const fields = {
    id: id(o.id, tag),
    tier: oneOf(o.tier, ['SD', 'SMP'] as const, `${tag}: jenjang`),
    bodyStyle: oneOf(o.bodyStyle, ['putra', 'putri', 'hijab'] as const, `${tag}: jenis`),
    name: text(o.name, `${tag}: nama`, 2, 20),
    origin: text(o.origin, `${tag}: asal daerah`, 2, 40),
    tagline: text(o.tagline, `${tag}: kalimat pendek`, 2, 50),
    skinTone: hex(o.skinTone, `${tag}: warna kulit`),
    hairColor: hex(o.hairColor, `${tag}: warna rambut`),
    accessory: oneOf(o.accessory, CUSTOM_ACCESSORIES, `${tag}: aksesori`),
    accent: hex(o.accent, `${tag}: warna kartu`),
    kenneyModel: oneOf(o.kenneyModel, CUSTOM_KENNEY_MODELS, `${tag}: bentuk badan`),
  };
  for (const v of Object.values(fields)) if (!v.ok) return v as { ok: false; error: string };
  const d = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, (v as { data: unknown }).data]));
  return { ok: true, data: d as unknown as CustomCharacterDef };
}

/** Memeriksa seluruh isi konten tambahan. `reservedCharacterIds` = id karakter bawaan. */
export function validateKontenTambahan(
  raw: unknown,
  reservedCharacterIds: ReadonlySet<string> = new Set()
): Check<{ stages: CustomStageDef[]; characters: CustomCharacterDef[] }> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'Format data tidak valid.' };
  const o = raw as Record<string, unknown>;
  const rawStages = Array.isArray(o.stages) ? o.stages : [];
  const rawChars = Array.isArray(o.characters) ? o.characters : [];
  if (rawStages.length > MAX_CUSTOM_STAGES) return { ok: false, error: `Maksimal ${MAX_CUSTOM_STAGES} stage tambahan.` };
  if (rawChars.length > MAX_CUSTOM_CHARACTERS) return { ok: false, error: `Maksimal ${MAX_CUSTOM_CHARACTERS} karakter tambahan.` };
  const stages: CustomStageDef[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < rawStages.length; i++) {
    const c = validateCustomStage(rawStages[i], i);
    if (!c.ok) return c;
    if (seen.has(c.data.id)) return { ok: false, error: `Kode stage ${c.data.id} dobel.` };
    seen.add(c.data.id);
    stages.push(c.data);
  }
  const characters: CustomCharacterDef[] = [];
  for (let i = 0; i < rawChars.length; i++) {
    const c = validateCustomCharacter(rawChars[i], i);
    if (!c.ok) return c;
    if (seen.has(c.data.id) || reservedCharacterIds.has(c.data.id)) {
      return { ok: false, error: `Kode karakter ${c.data.id} dobel.` };
    }
    seen.add(c.data.id);
    characters.push(c.data);
  }
  return { ok: true, data: { stages, characters } };
}

/** Membersihkan data dari disk/server tanpa membuang semuanya bila satu baris rusak. */
export function sanitizeKontenTambahan(raw: unknown): { stages: CustomStageDef[]; characters: CustomCharacterDef[] } {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const stages: CustomStageDef[] = [];
  if (Array.isArray(o.stages)) {
    // Stage dibaca berurutan; berhenti di baris rusak pertama agar nomor stage tetap urut.
    for (let i = 0; i < o.stages.length && stages.length < MAX_CUSTOM_STAGES; i++) {
      const c = validateCustomStage(o.stages[i], stages.length);
      if (!c.ok) break;
      stages.push(c.data);
    }
  }
  const characters: CustomCharacterDef[] = [];
  if (Array.isArray(o.characters)) {
    for (const row of o.characters) {
      if (characters.length >= MAX_CUSTOM_CHARACTERS) break;
      const c = validateCustomCharacter(row, characters.length);
      if (c.ok && !characters.some((x) => x.id === c.data.id)) characters.push(c.data);
    }
  }
  return { stages, characters };
}

export function newKontenId(prefix: 'cs' | 'cc'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${rand}`.slice(0, 40);
}
