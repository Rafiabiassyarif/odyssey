import {
  BUILTIN_STAGE_COUNT,
  customStageNumber,
  sanitizeKontenTambahan,
  type CustomCharacterDef,
  type CustomStageDef,
} from '../data/kontenTambahan';
import { STUDENT_VARIANTS, type StudentCharacterId, type StudentVariant } from '../data/characters';
import { LEVELS } from '../data/levels';
import type { BodyStyle, IndonesiaRegionId, LevelConfig, SchoolTier } from '../types/game';

/**
 * Memasang stage & karakter buatan admin ke data game (LEVELS, STUDENT_VARIANTS).
 * Dipanggil sekali di main.tsx sebelum React menggambar layar pertama, sehingga
 * semua layar membaca daftar yang sudah lengkap.
 */

const REGION_NAMES: Record<IndonesiaRegionId, string> = {
  sumatra: 'Pulau Sumatra',
  jawa: 'Pulau Jawa',
  bali_nusra: 'Bali & Nusa Tenggara',
  kalimantan: 'Pulau Kalimantan',
  sulawesi: 'Pulau Sulawesi',
  maluku_papua: 'Maluku & Papua',
};

const BASE_BY_TIER: Record<SchoolTier, Record<BodyStyle, StudentCharacterId>> = {
  SD: { putra: 'sd_bima', putri: 'sd_laras', hijab: 'sd_alya' },
  SMP: { putra: 'smp_raka', putri: 'smp_kirana', hijab: 'smp_nisa' },
};

const BUILTIN_VARIANT_COUNT = STUDENT_VARIANTS.length;
let customStageDefs: CustomStageDef[] = [];
let customCharacterDefs: CustomCharacterDef[] = [];

export function customStageToLevel(def: CustomStageDef, index: number): LevelConfig {
  const template = LEVELS[Math.min(Math.max(def.templateStage, 1), BUILTIN_STAGE_COUNT) - 1];
  return {
    level: customStageNumber(index),
    name: def.name,
    regionId: def.regionId,
    regionName: REGION_NAMES[def.regionId],
    provinceLabel: def.provinceLabel,
    arcId: template.arcId,
    arcName: template.arcName,
    arenaImage: template.arenaImage,
    mapX: def.mapX,
    mapY: def.mapY,
    bossName: def.bossName,
    bossTitle: def.bossTitle,
    bossArchetype: def.bossArchetype,
    bossPrimaryColor: def.bossPrimaryColor,
    bossAccentColor: def.bossAccentColor,
    bossHp: def.bossHp,
    bossAttack: def.bossAttack,
    bossQuoteStart: def.bossQuoteStart,
    bossQuoteDefeat: def.bossQuoteDefeat,
    npcName: def.npcName,
    npcRole: def.npcRole,
    rewardCoins: def.rewardCoins,
    rewardXp: def.rewardXp,
    difficulty: def.difficulty,
    templateStage: template.level,
  };
}

export function customCharacterToVariant(def: CustomCharacterDef): StudentVariant {
  return {
    id: def.id,
    baseId: BASE_BY_TIER[def.tier][def.bodyStyle],
    tier: def.tier,
    bodyStyle: def.bodyStyle,
    name: def.name,
    origin: def.origin,
    tagline: def.tagline,
    skinTone: def.skinTone,
    hairColor: def.hairColor,
    accessory: def.accessory,
    accent: def.accent,
    kenneyModel: def.kenneyModel,
  };
}

export function applyKontenTambahan(raw: unknown): void {
  const clean = sanitizeKontenTambahan(raw);
  customStageDefs = clean.stages;
  customCharacterDefs = clean.characters;
  LEVELS.splice(BUILTIN_STAGE_COUNT, LEVELS.length - BUILTIN_STAGE_COUNT, ...clean.stages.map(customStageToLevel));
  STUDENT_VARIANTS.splice(
    BUILTIN_VARIANT_COUNT,
    STUDENT_VARIANTS.length - BUILTIN_VARIANT_COUNT,
    ...clean.characters.map(customCharacterToVariant)
  );
}

/** Ambil konten tambahan dari server (maks ~2,5 detik). Gagal = game tetap jalan dengan 20 stage bawaan. */
export async function loadKontenTambahan(): Promise<void> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 2500);
  try {
    const res = await fetch('/api/konten-tambahan', { cache: 'no-store', signal: ctrl.signal });
    if (!res.ok) return;
    applyKontenTambahan(await res.json());
  } catch {
    // Server tidak terjangkau: pakai konten bawaan saja.
  } finally {
    window.clearTimeout(timer);
  }
}

/** Jumlah stage yang bisa dimainkan (20 bawaan + tambahan admin). */
export function getTotalStages(): number {
  return LEVELS.length;
}

/**
 * Nomor stage bawaan yang isinya (budaya, cerita, pulau 3D, suara, soal pengalaman)
 * dipakai oleh `level`. Stage 1-20 mengembalikan dirinya sendiri.
 */
export function contentStageOf(level: number): number {
  if (level <= BUILTIN_STAGE_COUNT) return level;
  const cfg = LEVELS[level - 1];
  return cfg?.templateStage ?? ((level - 1) % BUILTIN_STAGE_COUNT) + 1;
}

export function getCustomStageDefs(): CustomStageDef[] {
  return customStageDefs;
}

export function getCustomCharacterDefs(): CustomCharacterDef[] {
  return customCharacterDefs;
}
