import type { ArcId } from '../types/game.ts';
import { LEVELS } from './levels.ts';
import { getTotalStages } from './stageContent.ts';
import { getExplorationPlayableRadius } from './islandCoastMath.ts';

export interface ChestItemConfig {
  coins: number; // 0..100
  hpPotion: number; // 0..3
  spElixir: number; // 0..3
  atkBuff: number; // 0..20 (%)
}

export interface StageIslandConfig {
  stage: number; // 1..20
  jumlahPeti: number; // 0..8, bawaan 4
  peti: ChestItemConfig[]; // selalu berisi 8 slot (aktif = slice(0, jumlahPeti))
  pengaliKoinMusuh: number; // 0.5..2.0, bawaan 1.0
  jumlahMusuh: number; // 0..20, bawaan 8
  tingkatAwal: 1 | 2 | 3 | 4; // bawaan dari level.difficulty
  makinSulitAktif: boolean; // bawaan false
  naikSetiapMusuh: number; // 1..5, bawaan 3
  musuhKuatTahapTerakhir: boolean; // bawaan false
  bonusHpBosPerTahap: number; // 0..10 (%), bawaan 0
}

export interface PengaturanPulauFileData {
  version: 1;
  updatedAt: string;
  stages: Record<number, StageIslandConfig>;
}

export type IslandPresetId = 'mudah' | 'sedang' | 'sulit';

export interface IslandKeepoutZone {
  id: string;
  label: string;
  x: number;
  z: number;
  radius: number;
}

export interface PlacedChestPoint {
  id: number;
  x: number;
  z: number;
  color: number;
  label: string;
  coins: number;
  hpPotion: number;
  spElixir: number;
  atkBuff: number;
}

export interface PlacedMobPoint {
  id: number;
  x: number;
  z: number;
}

export interface IslandSpawnLayout {
  chests: PlacedChestPoint[];
  mobs: PlacedMobPoint[];
}

export interface DifficultyStepModifiers {
  tahap: number; // 0..3
  questionDifficulty: 1 | 2 | 3 | 4;
  wrongHpLoss: number; // 14, 17, 20, 23
  wrongHpLossEmpati: number; // 7, 9, 10, 12
  mobSpeedMultiplier: number; // 1.00, 1.05, 1.10, 1.15
  mobCoinMultiplier: number; // pengaliKoinMusuh * (1 + tahap * 0.15)
  requiredHits: 1 | 2; // 2 jika musuhKuatTahapTerakhir && tahap === 3
  bossHpBonusPercent: number; // tahap * bonusHpBosPerTahap
}

export interface DifficultyProjectionRow {
  musuhKe: number;
  tahap: number;
  tingkatSoal: 1 | 2 | 3 | 4;
  hpHilangSalah: number;
  butuhBenar: 1 | 2;
  perkiraanKoin: number;
  bonusKecepatanPersen: number;
}

export const MAX_DIFFICULTY_TAHAP = 3;
export const MAX_CHESTS_PER_STAGE = 8;
export const MAX_MOBS_PER_STAGE = 20;
export const MAX_CONCURRENT_CHASERS = 2;
export const MIN_MOB_SPACING_METERS = 8.0;

export const DEFAULT_CHEST_METADATA: ReadonlyArray<{
  label: string;
  color: number;
  defaultPos?: [number, number];
  defaultItems: ChestItemConfig;
}> = [
  {
    label: 'Peti Perbekalan Barat',
    color: 0xf59e0b,
    defaultPos: [-34, -24],
    defaultItems: { coins: 25, hpPotion: 1, spElixir: 0, atkBuff: 0 },
  },
  {
    label: 'Peti Jimat Selatan',
    color: 0x38bdf8,
    defaultPos: [-8, 34],
    defaultItems: { coins: 20, hpPotion: 0, spElixir: 1, atkBuff: 10 },
  },
  {
    label: 'Peti Pusaka Utara',
    color: 0xa855f7,
    defaultPos: [14, -34],
    defaultItems: { coins: 30, hpPotion: 0, spElixir: 1, atkBuff: 10 },
  },
  {
    label: 'Peti Penjelajah Timur',
    color: 0x10b981,
    defaultPos: [28, 26],
    defaultItems: { coins: 25, hpPotion: 1, spElixir: 0, atkBuff: 5 },
  },
  {
    label: 'Peti Rantau Barat Laut',
    color: 0xf97316,
    defaultItems: { coins: 25, hpPotion: 1, spElixir: 0, atkBuff: 5 },
  },
  {
    label: 'Peti Pelita Selatan',
    color: 0x22d3ee,
    defaultItems: { coins: 25, hpPotion: 0, spElixir: 1, atkBuff: 5 },
  },
  {
    label: 'Peti Cendekia Timur Laut',
    color: 0xc084fc,
    defaultItems: { coins: 30, hpPotion: 0, spElixir: 1, atkBuff: 10 },
  },
  {
    label: 'Peti Pesona Tenggara',
    color: 0x34d399,
    defaultItems: { coins: 25, hpPotion: 1, spElixir: 0, atkBuff: 5 },
  },
];

// 8 koordinat musuh bawaan (100% sama dengan game saat ini)
export const DEFAULT_MOB_SPAWN_COORDS: ReadonlyArray<[number, number]> = [
  [-28, 26],
  [-12, -22],
  [2, 16],
  [10, -14],
  [24, -22],
  [22, 16],
  [-4, 28],
  [30, -2],
];

// Koordinat tetap bangunan, pemandu, situs, prasasti, pilar, bos, dan titik awal pemain
// (harus sama persis dengan konstanta di src/components/Exploration3D.tsx)
const HOUSE_ROT_Y = 0.35;
const COS_H = Math.cos(HOUSE_ROT_Y);
const SIN_H = Math.sin(HOUSE_ROT_Y);
const HOUSE_X = -18;
const HOUSE_Z = 11;
const SANGGAR_WORLD_X = HOUSE_X + 7.6 * COS_H + 1.8 * SIN_H;
const SANGGAR_WORLD_Z = HOUSE_Z - 7.6 * SIN_H + 1.8 * COS_H;
const WARUNG_WORLD_X = HOUSE_X + -7.4 * COS_H + 2.0 * SIN_H;
const WARUNG_WORLD_Z = HOUSE_Z - -7.4 * SIN_H + 2.0 * COS_H;
const SEC_GUIDE_WORLD_X = HOUSE_X + 2.8 * COS_H + 5.4 * SIN_H;
const SEC_GUIDE_WORLD_Z = HOUSE_Z - 2.8 * SIN_H + 5.4 * COS_H;

export const ISLAND_FIXED_LANDMARKS = {
  spawn: { x: -50, z: 4 },
  boss: { x: 48, z: 0 },
  traditionalHouse: { x: HOUSE_X, z: HOUSE_Z },
  traditionalGuide: { x: -13.6, z: 15.2 },
  iconicLandmark: { x: 12, z: 24 },
  iconicGuide: { x: 7.4, z: 20.4 },
  mentorNpc: { x: -26, z: -8 },
  friendNpc: { x: -36, z: 12 },
  loreTablet: { x: -12, z: -14 },
  checkpoints: [
    { id: 0, x: -32, z: -2 },
    { id: 1, x: 0, z: 5 },
    { id: 2, x: 30, z: 6 },
  ],
} as const;

export const ISLAND_KEEPOUT_ZONES: ReadonlyArray<IslandKeepoutZone> = [
  { id: 'spawn', label: 'Titik Awal Pemain', x: -50, z: 4, radius: 9.5 },
  { id: 'boss', label: 'Area Bos', x: 48, z: 0, radius: 11.0 },
  { id: 'house', label: 'Rumah Adat', x: HOUSE_X, z: HOUSE_Z, radius: 9.5 },
  { id: 'sanggar', label: 'Sanggar Busana', x: SANGGAR_WORLD_X, z: SANGGAR_WORLD_Z, radius: 5.8 },
  { id: 'warung', label: 'Warung Kuliner', x: WARUNG_WORLD_X, z: WARUNG_WORLD_Z, radius: 5.8 },
  { id: 'house_guide', label: 'Pemandu Rumah Adat', x: -13.6, z: 15.2, radius: 5.5 },
  { id: 'sec_guide', label: 'Pemandu Pendamping', x: SEC_GUIDE_WORLD_X, z: SEC_GUIDE_WORLD_Z, radius: 5.5 },
  { id: 'iconic', label: 'Situs Ikonik', x: 12, z: 24, radius: 9.5 },
  { id: 'iconic_guide', label: 'Pemandu Situs Ikonik', x: 7.4, z: 20.4, radius: 5.5 },
  { id: 'mentor', label: 'Pemandu Daerah', x: -26, z: -8, radius: 6.2 },
  { id: 'friend', label: 'Sahabat Pelajar', x: -36, z: 12, radius: 6.2 },
  { id: 'tablet', label: 'Prasasti Kuno', x: -12, z: -14, radius: 5.5 },
  { id: 'cp0', label: 'Pilar Barat', x: -32, z: -2, radius: 5.8 },
  { id: 'cp1', label: 'Pilar Tengah', x: 0, z: 5, radius: 5.8 },
  { id: 'cp2', label: 'Pilar Timur', x: 30, z: 6, radius: 5.8 },
];

export function getStageDefaultDifficulty(stageNumber: number): 1 | 2 | 3 | 4 {
  const found = LEVELS.find((l) => l.level === stageNumber);
  return found ? found.difficulty : 1;
}

export function createDefaultChestSlots(): ChestItemConfig[] {
  return DEFAULT_CHEST_METADATA.map((meta) => ({ ...meta.defaultItems }));
}

/**
 * Nilai bawaan Stage 1-20: 100% sama dengan perilaku game sebelum fitur Pengaturan Pulau.
 */
export function createDefaultStageIslandConfig(stageNumber: number): StageIslandConfig {
  const stage = Math.max(1, Math.min(getTotalStages(), Math.round(stageNumber) || 1));
  return {
    stage,
    jumlahPeti: 4,
    peti: createDefaultChestSlots(),
    pengaliKoinMusuh: 1.0,
    jumlahMusuh: 8,
    tingkatAwal: getStageDefaultDifficulty(stage),
    makinSulitAktif: false,
    naikSetiapMusuh: 3,
    musuhKuatTahapTerakhir: false,
    bonusHpBosPerTahap: 0,
  };
}

export function createDefaultAllStagesIslandConfig(): Record<number, StageIslandConfig> {
  const map: Record<number, StageIslandConfig> = {};
  for (let s = 1; s <= getTotalStages(); s++) {
    map[s] = createDefaultStageIslandConfig(s);
  }
  return map;
}

export function createPresetStageIslandConfig(
  stageNumber: number,
  preset: IslandPresetId
): StageIslandConfig {
  const base = createDefaultStageIslandConfig(stageNumber);
  const defaultDiff = getStageDefaultDifficulty(base.stage);
  if (preset === 'mudah') {
    return {
      ...base,
      jumlahPeti: 6,
      peti: base.peti.map((c, idx) => ({
        coins: Math.min(100, c.coins + 10),
        hpPotion: idx % 2 === 0 ? Math.min(3, Math.max(1, c.hpPotion)) : c.hpPotion,
        spElixir: idx % 2 === 1 ? Math.min(3, Math.max(1, c.spElixir)) : c.spElixir,
        atkBuff: Math.min(20, c.atkBuff + 5),
      })),
      pengaliKoinMusuh: 1.3,
      jumlahMusuh: 5,
      tingkatAwal: Math.max(1, defaultDiff - 1) as 1 | 2 | 3 | 4,
      makinSulitAktif: false,
      naikSetiapMusuh: 4,
      musuhKuatTahapTerakhir: false,
      bonusHpBosPerTahap: 0,
    };
  }
  if (preset === 'sedang') {
    return {
      ...base,
      jumlahPeti: 4,
      pengaliKoinMusuh: 1.1,
      jumlahMusuh: 10,
      tingkatAwal: defaultDiff,
      makinSulitAktif: true,
      naikSetiapMusuh: 3,
      musuhKuatTahapTerakhir: false,
      bonusHpBosPerTahap: 5,
    };
  }
  // preset === 'sulit'
  return {
    ...base,
    jumlahPeti: 3,
    pengaliKoinMusuh: 1.5,
    jumlahMusuh: 15,
    tingkatAwal: Math.min(4, Math.max(2, defaultDiff)) as 1 | 2 | 3 | 4,
    makinSulitAktif: true,
    naikSetiapMusuh: 3,
    musuhKuatTahapTerakhir: true,
    bonusHpBosPerTahap: 8,
  };
}

export function isStageIslandConfigDefault(config: StageIslandConfig): boolean {
  const def = createDefaultStageIslandConfig(config.stage);
  if (
    config.jumlahPeti !== def.jumlahPeti ||
    Math.abs(config.pengaliKoinMusuh - def.pengaliKoinMusuh) > 0.001 ||
    config.jumlahMusuh !== def.jumlahMusuh ||
    config.tingkatAwal !== def.tingkatAwal ||
    config.makinSulitAktif !== def.makinSulitAktif ||
    config.naikSetiapMusuh !== def.naikSetiapMusuh ||
    config.musuhKuatTahapTerakhir !== def.musuhKuatTahapTerakhir ||
    config.bonusHpBosPerTahap !== def.bonusHpBosPerTahap
  ) {
    return false;
  }
  for (let i = 0; i < MAX_CHESTS_PER_STAGE; i++) {
    const a = config.peti[i];
    const b = def.peti[i];
    if (
      !a ||
      a.coins !== b.coins ||
      a.hpPotion !== b.hpPotion ||
      a.spElixir !== b.spElixir ||
      a.atkBuff !== b.atkBuff
    ) {
      return false;
    }
  }
  return true;
}

export type IslandConfigValidationResult =
  | { ok: true; data: StageIslandConfig }
  | { ok: false; error: string };

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

/**
 * Validasi ketat pengaturan satu stage (dipakai di server sebelum simpan dan di klien saat memuat).
 */
export function validateStageIslandConfig(
  stageNumber: number,
  raw: unknown
): IslandConfigValidationResult {
  if (!Number.isInteger(stageNumber) || stageNumber < 1 || stageNumber > getTotalStages()) {
    return { ok: false, error: `Nomor stage harus antara 1 sampai ${getTotalStages()}.` };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: `Data pengaturan Stage ${stageNumber} tidak valid.` };
  }
  const obj = raw as Record<string, unknown>;

  if (!isFiniteNumber(obj.jumlahPeti) || !Number.isInteger(obj.jumlahPeti) || obj.jumlahPeti < 0 || obj.jumlahPeti > 8) {
    return { ok: false, error: `Jumlah peti Stage ${stageNumber} harus bilangan bulat 0 sampai 8.` };
  }

  if (!isFiniteNumber(obj.pengaliKoinMusuh) || obj.pengaliKoinMusuh < 0.5 || obj.pengaliKoinMusuh > 2.0) {
    return { ok: false, error: `Pengali koin musuh Stage ${stageNumber} harus antara 0.5 sampai 2.0.` };
  }

  if (!isFiniteNumber(obj.jumlahMusuh) || !Number.isInteger(obj.jumlahMusuh) || obj.jumlahMusuh < 0 || obj.jumlahMusuh > 20) {
    return { ok: false, error: `Jumlah musuh Stage ${stageNumber} harus bilangan bulat 0 sampai 20.` };
  }

  if (!isFiniteNumber(obj.tingkatAwal) || !Number.isInteger(obj.tingkatAwal) || obj.tingkatAwal < 1 || obj.tingkatAwal > 4) {
    return { ok: false, error: `Tingkat soal awal Stage ${stageNumber} harus 1 sampai 4.` };
  }

  if (typeof obj.makinSulitAktif !== 'boolean') {
    return { ok: false, error: `Status makin sulit Stage ${stageNumber} harus berupa benar/salah.` };
  }

  if (
    !isFiniteNumber(obj.naikSetiapMusuh) ||
    !Number.isInteger(obj.naikSetiapMusuh) ||
    obj.naikSetiapMusuh < 1 ||
    obj.naikSetiapMusuh > 5
  ) {
    return { ok: false, error: `Pengaturan naik setiap berapa musuh Stage ${stageNumber} harus 1 sampai 5.` };
  }

  if (typeof obj.musuhKuatTahapTerakhir !== 'boolean') {
    return { ok: false, error: `Status musuh kuat tahap terakhir Stage ${stageNumber} harus berupa benar/salah.` };
  }

  if (
    !isFiniteNumber(obj.bonusHpBosPerTahap) ||
    !Number.isInteger(obj.bonusHpBosPerTahap) ||
    obj.bonusHpBosPerTahap < 0 ||
    obj.bonusHpBosPerTahap > 10
  ) {
    return { ok: false, error: `Bonus HP bos per tahap Stage ${stageNumber} harus 0 sampai 10%.` };
  }

  if (!Array.isArray(obj.peti) || obj.peti.length < obj.jumlahPeti || obj.peti.length > MAX_CHESTS_PER_STAGE) {
    return {
      ok: false,
      error: `Daftar isi peti Stage ${stageNumber} harus berisi minimal sesuai jumlah peti dan maksimal 8 slot.`,
    };
  }

  const defaultSlots = createDefaultChestSlots();
  const normalizedChests: ChestItemConfig[] = [];
  for (let i = 0; i < MAX_CHESTS_PER_STAGE; i++) {
    const slot = obj.peti[i];
    if (slot === undefined) {
      normalizedChests.push({ ...defaultSlots[i] });
      continue;
    }
    if (!slot || typeof slot !== 'object' || Array.isArray(slot)) {
      return { ok: false, error: `Data peti #${i + 1} di Stage ${stageNumber} tidak valid.` };
    }
    const c = slot as Record<string, unknown>;
    if (!isFiniteNumber(c.coins) || !Number.isInteger(c.coins) || c.coins < 0 || c.coins > 100) {
      return { ok: false, error: `Koin peti #${i + 1} di Stage ${stageNumber} harus 0 sampai 100.` };
    }
    if (!isFiniteNumber(c.hpPotion) || !Number.isInteger(c.hpPotion) || c.hpPotion < 0 || c.hpPotion > 3) {
      return { ok: false, error: `Ramuan HP peti #${i + 1} di Stage ${stageNumber} harus 0 sampai 3.` };
    }
    if (!isFiniteNumber(c.spElixir) || !Number.isInteger(c.spElixir) || c.spElixir < 0 || c.spElixir > 3) {
      return { ok: false, error: `Eliksir SP peti #${i + 1} di Stage ${stageNumber} harus 0 sampai 3.` };
    }
    if (!isFiniteNumber(c.atkBuff) || !Number.isInteger(c.atkBuff) || c.atkBuff < 0 || c.atkBuff > 20) {
      return { ok: false, error: `Bonus ATK peti #${i + 1} di Stage ${stageNumber} harus 0 sampai 20%.` };
    }
    normalizedChests.push({
      coins: c.coins,
      hpPotion: c.hpPotion,
      spElixir: c.spElixir,
      atkBuff: c.atkBuff,
    });
  }

  return {
    ok: true,
    data: {
      stage: stageNumber,
      jumlahPeti: obj.jumlahPeti,
      peti: normalizedChests,
      pengaliKoinMusuh: Math.round(obj.pengaliKoinMusuh * 100) / 100,
      jumlahMusuh: obj.jumlahMusuh,
      tingkatAwal: obj.tingkatAwal as 1 | 2 | 3 | 4,
      makinSulitAktif: obj.makinSulitAktif,
      naikSetiapMusuh: obj.naikSetiapMusuh,
      musuhKuatTahapTerakhir: obj.musuhKuatTahapTerakhir,
      bonusHpBosPerTahap: obj.bonusHpBosPerTahap,
    },
  };
}

/**
 * Sanitasi aman saat membaca file atau respons API; jika rusak, kembali ke nilai bawaan.
 */
export function sanitizePengaturanPulauMap(rawStages: unknown): Record<number, StageIslandConfig> {
  const out = createDefaultAllStagesIslandConfig();
  if (!rawStages || typeof rawStages !== 'object' || Array.isArray(rawStages)) {
    return out;
  }
  const src = rawStages as Record<string, unknown>;
  for (let s = 1; s <= getTotalStages(); s++) {
    const candidate = src[String(s)];
    if (!candidate) continue;
    const validated = validateStageIslandConfig(s, candidate);
    if (validated.ok) {
      out[s] = validated.data;
    }
  }
  return out;
}

/**
 * Menghitung pengubah tingkat kesulitan pada tahap berjalan (0..3).
 */
export function computeDifficultyModifiers(
  tahapInput: number,
  config: StageIslandConfig
): DifficultyStepModifiers {
  const tahap = Math.max(0, Math.min(MAX_DIFFICULTY_TAHAP, Math.floor(tahapInput)));
  const questionDifficulty = Math.min(4, Math.max(1, config.tingkatAwal + tahap)) as 1 | 2 | 3 | 4;
  const wrongHpLoss = 14 + tahap * 3;
  const wrongHpLossEmpati = Math.max(1, Math.round(wrongHpLoss / 2));
  const mobSpeedMultiplier = 1 + tahap * 0.05;
  const mobCoinMultiplier = config.pengaliKoinMusuh * (1 + tahap * 0.15);
  const requiredHits: 1 | 2 =
    config.musuhKuatTahapTerakhir && tahap >= MAX_DIFFICULTY_TAHAP ? 2 : 1;
  const bossHpBonusPercent = tahap * config.bonusHpBosPerTahap;

  return {
    tahap,
    questionDifficulty,
    wrongHpLoss,
    wrongHpLossEmpati,
    mobSpeedMultiplier,
    mobCoinMultiplier,
    requiredHits,
    bossHpBonusPercent,
  };
}

export interface DifficultyProgressState {
  tahap: number;
  defeatedSinceStep: number;
  consecutiveWrong: number;
  totalDefeated: number;
}

export function createInitialDifficultyProgress(): DifficultyProgressState {
  return {
    tahap: 0,
    defeatedSinceStep: 0,
    consecutiveWrong: 0,
    totalDefeated: 0,
  };
}

/**
 * Memperbarui tahap saat musuh berhasil dikalahkan.
 */
export function advanceDifficultyOnMobDefeat(
  state: DifficultyProgressState,
  config: StageIslandConfig
): { next: DifficultyProgressState; steppedUp: boolean } {
  const totalDefeated = state.totalDefeated + 1;
  if (!config.makinSulitAktif) {
    return {
      next: {
        tahap: 0,
        defeatedSinceStep: 0,
        consecutiveWrong: 0,
        totalDefeated,
      },
      steppedUp: false,
    };
  }
  const nextSince = state.defeatedSinceStep + 1;
  if (nextSince >= config.naikSetiapMusuh) {
    if (state.tahap < MAX_DIFFICULTY_TAHAP) {
      return {
        next: {
          tahap: state.tahap + 1,
          defeatedSinceStep: 0,
          consecutiveWrong: 0,
          totalDefeated,
        },
        steppedUp: true,
      };
    }
    return {
      next: {
        tahap: state.tahap,
        defeatedSinceStep: 0,
        consecutiveWrong: 0,
        totalDefeated,
      },
      steppedUp: false,
    };
  }
  return {
    next: {
      tahap: state.tahap,
      defeatedSinceStep: nextSince,
      consecutiveWrong: 0,
      totalDefeated,
    },
    steppedUp: false,
  };
}

/**
 * Memperbarui tahap saat siswa menjawab salah (turun 1 tahap bila salah 2 kali berturut-turut, minimal 0).
 */
export function updateDifficultyOnWrongAnswer(
  state: DifficultyProgressState
): { next: DifficultyProgressState; steppedDown: boolean } {
  const nextWrong = state.consecutiveWrong + 1;
  if (nextWrong >= 2) {
    if (state.tahap > 0) {
      return {
        next: {
          tahap: state.tahap - 1,
          defeatedSinceStep: 0,
          consecutiveWrong: 0,
          totalDefeated: state.totalDefeated,
        },
        steppedDown: true,
      };
    }
    return {
      next: {
        ...state,
        consecutiveWrong: 0,
      },
      steppedDown: false,
    };
  }
  return {
    next: {
      ...state,
      consecutiveWrong: nextWrong,
    },
    steppedDown: false,
  };
}

/**
 * Membangun tabel proyeksi musuh 1..N untuk pratinjau halaman Admin.
 */
export function buildDifficultyProjectionRows(
  config: StageIslandConfig,
  baseMobCoinsByIndex: number[]
): DifficultyProjectionRow[] {
  const rows: DifficultyProjectionRow[] = [];
  let prog = createInitialDifficultyProgress();
  for (let i = 0; i < config.jumlahMusuh; i++) {
    const mods = computeDifficultyModifiers(prog.tahap, config);
    const baseCoins =
      baseMobCoinsByIndex.length > 0
        ? baseMobCoinsByIndex[i % baseMobCoinsByIndex.length]
        : 22;
    rows.push({
      musuhKe: i + 1,
      tahap: mods.tahap,
      tingkatSoal: mods.questionDifficulty,
      hpHilangSalah: mods.wrongHpLoss,
      butuhBenar: mods.requiredHits,
      perkiraanKoin: Math.max(0, Math.round(baseCoins * mods.mobCoinMultiplier)),
      bonusKecepatanPersen: Math.round((mods.mobSpeedMultiplier - 1) * 100),
    });
    prog = advanceDifficultyOnMobDefeat(prog, config).next;
  }
  return rows;
}

/**
 * Menghitung berapa soal yang dibutuhkan per tingkat kesulitan (1..4) berdasarkan proyeksi stage
 * (memperhitungkan musuh kuat 2-jawaban di tahap 3).
 */
export function computeRequiredQuestionsByDifficulty(
  config: StageIslandConfig
): Record<1 | 2 | 3 | 4, number> {
  const counts: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let prog = createInitialDifficultyProgress();
  for (let i = 0; i < config.jumlahMusuh; i++) {
    const mods = computeDifficultyModifiers(prog.tahap, config);
    counts[mods.questionDifficulty] += mods.requiredHits;
    prog = advanceDifficultyOnMobDefeat(prog, config).next;
  }
  return counts;
}

// =========================================================================
// SAFE DETERMINISTIC SPAWN PLACEMENT (Strictly inland, obstacle-free, >= 8m mob spacing)
// =========================================================================

function isPointInsideSafeIsland(x: number, z: number, arcId: ArcId, coastMargin = 4.2): boolean {
  const r = Math.hypot(x, z);
  const angle = Math.atan2(z, x);
  const maxR = getExplorationPlayableRadius(angle, arcId) - coastMargin;
  return r <= maxR;
}

function isPointClearOfKeepouts(x: number, z: number, extraPadding = 0): boolean {
  for (let i = 0; i < ISLAND_KEEPOUT_ZONES.length; i++) {
    const zone = ISLAND_KEEPOUT_ZONES[i];
    const minDist = zone.radius + extraPadding;
    const dx = x - zone.x;
    const dz = z - zone.z;
    if (dx * dx + dz * dz < minDist * minDist) {
      return false;
    }
  }
  return true;
}

// Cache candidate grid points per arcId so repeated calls (slider dragging in Admin) stay instant
const CANDIDATE_GRID_CACHE = new Map<ArcId, Array<[number, number]>>();

function getSafeGridCandidates(arcId: ArcId): Array<[number, number]> {
  const cached = CANDIDATE_GRID_CACHE.get(arcId);
  if (cached) return cached;

  const pts: Array<[number, number]> = [];
  // Fine deterministic 3m lattice covering the full organic island interior
  for (let gx = -54; gx <= 54; gx += 3) {
    for (let gz = -48; gz <= 48; gz += 3) {
      if (!isPointInsideSafeIsland(gx, gz, arcId, 4.4)) continue;
      if (!isPointClearOfKeepouts(gx, gz, 0.35)) continue;
      pts.push([gx, gz]);
    }
  }
  CANDIDATE_GRID_CACHE.set(arcId, pts);
  return pts;
}

function pickFarthestSafePoint(
  candidates: ReadonlyArray<[number, number]>,
  mustAvoidPoints: ReadonlyArray<{ x: number; z: number; minDist: number }>,
  spreadFromPoints: ReadonlyArray<{ x: number; z: number }>
): [number, number] | null {
  let bestPt: [number, number] | null = null;
  let bestScore = -1;

  for (let i = 0; i < candidates.length; i++) {
    const [cx, cz] = candidates[i];
    let valid = true;
    for (let j = 0; j < mustAvoidPoints.length; j++) {
      const a = mustAvoidPoints[j];
      const dx = cx - a.x;
      const dz = cz - a.z;
      if (dx * dx + dz * dz < a.minDist * a.minDist) {
        valid = false;
        break;
      }
    }
    if (!valid) continue;

    // Maximize minimum distance to existing spread points so placements distribute naturally across the island
    let minSpreadSq = Number.POSITIVE_INFINITY;
    for (let j = 0; j < spreadFromPoints.length; j++) {
      const sp = spreadFromPoints[j];
      const dx = cx - sp.x;
      const dz = cz - sp.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minSpreadSq) minSpreadSq = dSq;
    }
    const score = Number.isFinite(minSpreadSq) ? minSpreadSq : 10000 - Math.hypot(cx, cz);
    if (score > bestScore) {
      bestScore = score;
      bestPt = [cx, cz];
    }
  }
  return bestPt;
}

/**
 * Menghitung posisi aman untuk peti (0..8) dan musuh (0..20) sesuai bentuk pulau tiap ArcId.
 * - Peti 1..4 dan Musuh 1..8 memakai koordinat bawaan persis agar bawaan 100% identik dengan game saat ini.
 * - Peti tambahan (5..8) dan Musuh tambahan (9..20) ditempatkan di daratan aman, jauh dari semua bangunan/pemandu/pilar/bos/spawn,
 *   dan jarak antar musuh dijamin >= 8 meter.
 */
export function computeIslandSpawnLayout(
  arcId: ArcId,
  config: StageIslandConfig
): IslandSpawnLayout {
  const chestCount = Math.max(0, Math.min(MAX_CHESTS_PER_STAGE, Math.round(config.jumlahPeti)));
  const mobCount = Math.max(0, Math.min(MAX_MOBS_PER_STAGE, Math.round(config.jumlahMusuh)));
  const candidates = getSafeGridCandidates(arcId);

  const chests: PlacedChestPoint[] = [];
  const mobs: PlacedMobPoint[] = [];

  // 1. Place default mobs first (up to min(mobCount, 8)) so default coords never drift
  const defaultMobLimit = Math.min(mobCount, DEFAULT_MOB_SPAWN_COORDS.length);
  for (let i = 0; i < defaultMobLimit; i++) {
    const [mx, mz] = DEFAULT_MOB_SPAWN_COORDS[i];
    mobs.push({ id: i, x: mx, z: mz });
  }

  // 2. Place chests (first 4 exact default coords, extra 5..8 chosen via farthest safe point)
  for (let i = 0; i < chestCount; i++) {
    const meta = DEFAULT_CHEST_METADATA[i];
    const items = config.peti[i] ?? meta.defaultItems;
    if (meta.defaultPos) {
      chests.push({
        id: i,
        x: meta.defaultPos[0],
        z: meta.defaultPos[1],
        color: meta.color,
        label: meta.label,
        coins: items.coins,
        hpPotion: items.hpPotion,
        spElixir: items.spElixir,
        atkBuff: items.atkBuff,
      });
      continue;
    }

    const avoid: Array<{ x: number; z: number; minDist: number }> = [
      ...chests.map((c) => ({ x: c.x, z: c.z, minDist: 9.0 })),
      ...mobs.map((m) => ({ x: m.x, z: m.z, minDist: 4.5 })),
    ];
    const picked =
      pickFarthestSafePoint(candidates, avoid, chests) ??
      pickFarthestSafePoint(
        candidates,
        chests.map((c) => ({ x: c.x, z: c.z, minDist: 6.0 })),
        chests
      );
    if (picked) {
      chests.push({
        id: i,
        x: picked[0],
        z: picked[1],
        color: meta.color,
        label: meta.label,
        coins: items.coins,
        hpPotion: items.hpPotion,
        spElixir: items.spElixir,
        atkBuff: items.atkBuff,
      });
    }
  }

  // 3. Place extra mobs (9..20) with strict >= 8.0m spacing from EVERY other mob & clear of chests/keepouts
  for (let i = defaultMobLimit; i < mobCount; i++) {
    const avoidWithChests: Array<{ x: number; z: number; minDist: number }> = [
      ...mobs.map((m) => ({ x: m.x, z: m.z, minDist: MIN_MOB_SPACING_METERS + 0.5 })),
      ...chests.map((c) => ({ x: c.x, z: c.z, minDist: 4.2 })),
    ];
    let picked = pickFarthestSafePoint(candidates, avoidWithChests, mobs);
    if (!picked) {
      // Fallback: still enforce strict >= 8.05m mob-to-mob spacing and inland + keepout safety
      const avoidMobsOnly = mobs.map((m) => ({ x: m.x, z: m.z, minDist: MIN_MOB_SPACING_METERS + 0.05 }));
      picked = pickFarthestSafePoint(candidates, avoidMobsOnly, mobs);
    }
    if (picked) {
      mobs.push({ id: i, x: picked[0], z: picked[1] });
    }
  }

  return { chests, mobs };
}

/**
 * Menempatkan sponsor (warung / baliho) di daratan aman. Titik pilihan admin dipakai
 * bila aman; kalau tidak, dipilih titik kisi aman terdekat yang tidak menabrak
 * bangunan, peti, atau sponsor lain.
 */
export function resolveSponsorPlacements(
  arcId: ArcId,
  preferred: ReadonlyArray<{ x: number; z: number }>,
  avoid: ReadonlyArray<{ x: number; z: number; radius?: number }>
): Array<{ x: number; z: number } | null> {
  // Titik tanpa radius (peti) butuh jarak 4.2; collider berradius butuh radius + tapak sponsor (~4.6)
  const SPONSOR_CLEAR = 4.2;
  const SPONSOR_FOOTPRINT = 4.6;
  const taken: Array<{ x: number; z: number }> = [];
  const isFree = (x: number, z: number): boolean => {
    if (!isPointInsideSafeIsland(x, z, arcId, 5.0)) return false;
    if (!isPointClearOfKeepouts(x, z, 2.2)) return false;
    for (const a of avoid) {
      const clear = a.radius !== undefined ? a.radius + SPONSOR_FOOTPRINT : SPONSOR_CLEAR;
      if ((x - a.x) ** 2 + (z - a.z) ** 2 < clear * clear) return false;
    }
    for (const t of taken) {
      if ((x - t.x) ** 2 + (z - t.z) ** 2 < 8 * 8) return false;
    }
    return true;
  };
  const candidates = getSafeGridCandidates(arcId);
  return preferred.map((p) => {
    let pick: { x: number; z: number } | null = isFree(p.x, p.z) ? { x: p.x, z: p.z } : null;
    if (!pick) {
      let best = Number.POSITIVE_INFINITY;
      for (const [cx, cz] of candidates) {
        const d = (cx - p.x) ** 2 + (cz - p.z) ** 2;
        if (d < best && isFree(cx, cz)) {
          best = d;
          pick = { x: cx, z: cz };
        }
      }
    }
    if (pick) taken.push(pick);
    return pick;
  });
}
