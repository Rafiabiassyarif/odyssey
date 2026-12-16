import type { BodyStyle, CharacterAccessoryId, CharacterCustomization, SchoolTier } from '../types/game';

export type StudentCharacterId =
  | 'sd_bima'
  | 'sd_laras'
  | 'sd_alya'
  | 'smp_raka'
  | 'smp_kirana'
  | 'smp_nisa';

export type StudentAnimId =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'interact'
  | 'collect'
  | 'climb'
  | 'celebrate'
  | 'hurt'
  | 'face_happy'
  | 'face_surprised'
  | 'face_sad'
  | 'talk';

export interface StudentCharacterMeta {
  id: StudentCharacterId;
  name: string;
  tier: SchoolTier;
  bodyStyle: BodyStyle;
  uniformLabel: string;
  description: string;
  glbUrl: string;
  skinHex: string;
  hairHex: string;
  hairSheenHex: string;
  irisHex: string;
  pinHex?: string;
  pinStyle?: 'bars' | 'diamonds' | 'brooch';
  hairSilhouette: 'bima_spiky' | 'laras_bob' | 'raka_spiky' | 'kirana_long' | 'hijab';
}

export const STUDENT_ANIM_LOOP: Record<StudentAnimId, boolean> = {
  idle: true,
  walk: true,
  run: true,
  jump: false,
  interact: false,
  collect: false,
  climb: true,
  celebrate: false,
  hurt: false,
  face_happy: false,
  face_surprised: false,
  face_sad: false,
  talk: true,
};

export const STUDENT_CHARACTERS: Record<StudentCharacterId, StudentCharacterMeta> = {
  sd_bima: {
    id: 'sd_bima',
    name: 'Bima',
    tier: 'SD',
    bodyStyle: 'putra',
    uniformLabel: 'SD Putra · Putih Merah',
    description: 'Pelajar SD putra berseragam putih-merah dengan dasi merah.',
    glbUrl: '/model/sd_bima.glb',
    skinHex: '#fce5cb',
    hairHex: '#4b3242',
    hairSheenHex: '#866478',
    irisHex: '#d99263',
    hairSilhouette: 'bima_spiky',
  },
  sd_laras: {
    id: 'sd_laras',
    name: 'Laras',
    tier: 'SD',
    bodyStyle: 'putri',
    uniformLabel: 'SD Putri · Putih Merah',
    description: 'Pelajar SD putri berseragam putih-merah rok lipit dan jepit rambut emas.',
    glbUrl: '/model/sd_laras.glb',
    skinHex: '#ffe9d4',
    hairHex: '#553a4a',
    hairSheenHex: '#996d7e',
    irisHex: '#dd8e9d',
    pinHex: '#f9d678',
    pinStyle: 'bars',
    hairSilhouette: 'laras_bob',
  },
  sd_alya: {
    id: 'sd_alya',
    name: 'Alya',
    tier: 'SD',
    bodyStyle: 'hijab',
    uniformLabel: 'SD Hijab · Putih Merah',
    description: 'Pelajar SD berhijab putih dengan seragam lengan panjang dan rok merah panjang.',
    glbUrl: '/model/sd_alya.glb',
    skinHex: '#fce7d0',
    hairHex: '#4b3a4a',
    hairSheenHex: '#8a758c',
    irisHex: '#a68ac2',
    pinHex: '#b82e46',
    pinStyle: 'brooch',
    hairSilhouette: 'hijab',
  },
  smp_raka: {
    id: 'smp_raka',
    name: 'Raka',
    tier: 'SMP',
    bodyStyle: 'putra',
    uniformLabel: 'SMP Putra · Putih Biru',
    description: 'Pelajar SMP putra berseragam putih-biru dongker dengan dasi biru.',
    glbUrl: '/model/smp_raka.glb',
    skinHex: '#f9e0c6',
    hairHex: '#2d3352',
    hairSheenHex: '#656c91',
    irisHex: '#b38864',
    hairSilhouette: 'raka_spiky',
  },
  smp_kirana: {
    id: 'smp_kirana',
    name: 'Kirana',
    tier: 'SMP',
    bodyStyle: 'putri',
    uniformLabel: 'SMP Putri · Putih Biru',
    description: 'Pelajar SMP putri berseragam putih-biru dengan rambut panjang dan jepit perak.',
    glbUrl: '/model/smp_kirana.glb',
    skinHex: '#ffead4',
    hairHex: '#2e2c48',
    hairSheenHex: '#7c75a0',
    irisHex: '#9586c6',
    pinHex: '#f7e6ef',
    pinStyle: 'diamonds',
    hairSilhouette: 'kirana_long',
  },
  smp_nisa: {
    id: 'smp_nisa',
    name: 'Nisa',
    tier: 'SMP',
    bodyStyle: 'hijab',
    uniformLabel: 'SMP Hijab · Putih Biru',
    description: 'Pelajar SMP berhijab putih dengan seragam lengan panjang dan rok biru panjang.',
    glbUrl: '/model/smp_nisa.glb',
    skinHex: '#fbe4cd',
    hairHex: '#333046',
    hairSheenHex: '#716c88',
    irisHex: '#bd8c83',
    pinHex: '#263a6b',
    pinStyle: 'brooch',
    hairSilhouette: 'hijab',
  },
};

export function resolveStudentCharacterId(
  tier: SchoolTier,
  bodyStyle: BodyStyle
): StudentCharacterId {
  if (tier === 'SD') {
    if (bodyStyle === 'putri') return 'sd_laras';
    if (bodyStyle === 'hijab') return 'sd_alya';
    return 'sd_bima';
  }
  if (bodyStyle === 'putri') return 'smp_kirana';
  if (bodyStyle === 'hijab') return 'smp_nisa';
  return 'smp_raka';
}

export function getStudentCharacterMeta(
  tier: SchoolTier,
  bodyStyle: BodyStyle
): StudentCharacterMeta {
  return STUDENT_CHARACTERS[resolveStudentCharacterId(tier, bodyStyle)];
}

/* =========================================================================
   CHARACTER VARIANTS — 24 named students on Kenney Mini Characters (CC0) bodies,
   re-colored into the school uniform per instance, plus a regional accessory.
   ========================================================================= */

export type KenneyStudentModel =
  | 'female-a'
  | 'female-b'
  | 'female-c'
  | 'female-d'
  | 'female-e'
  | 'female-f'
  | 'male-a'
  | 'male-c'
  | 'male-d'
  | 'male-e'
  | 'male-f';

export interface StudentVariant {
  id: string;
  baseId: StudentCharacterId;
  tier: SchoolTier;
  bodyStyle: BodyStyle;
  name: string;
  origin: string;
  tagline: string;
  skinTone: string;
  hairColor: string;
  accessory: CharacterAccessoryId;
  /** Card accent color for the character picker UI. */
  accent: string;
  /** Kenney Mini Characters (CC0) body used for this student. */
  kenneyModel: KenneyStudentModel;
}

const SKIN_DEFAULT = '#EBC09D';
const HAIR_DEFAULT = '#1E2430';
const HIJAB_WHITE = '#F4F6FA';

type VariantRow = Omit<StudentVariant, 'tier' | 'baseId'>;

const SD_BASE: Record<BodyStyle, StudentCharacterId> = { putra: 'sd_bima', putri: 'sd_laras', hijab: 'sd_alya' };
const SMP_BASE: Record<BodyStyle, StudentCharacterId> = { putra: 'smp_raka', putri: 'smp_kirana', hijab: 'smp_nisa' };

const SD_ROWS: VariantRow[] = [
  // ---------------- SD · Putra
  { id: 'sd_bima', bodyStyle: 'putra', name: 'Bima', origin: 'Jawa Timur', tagline: 'Si lincah pemberani', skinTone: '#E3AE84', hairColor: HAIR_DEFAULT, accessory: 'none', accent: '#FF7A45', kenneyModel: 'male-f' },
  { id: 'sd_wayan', bodyStyle: 'putra', name: 'Wayan', origin: 'Bali', tagline: 'Jago menari & menabuh', skinTone: '#C98B5C', hairColor: HAIR_DEFAULT, accessory: 'ikat_kepala', accent: '#FFB020', kenneyModel: 'male-d' },
  { id: 'sd_tigor', bodyStyle: 'putra', name: 'Tigor', origin: 'Sumatera Utara', tagline: 'Kutu buku super teliti', skinTone: '#F1C7A4', hairColor: '#3A2418', accessory: 'none', accent: '#3DB2FF', kenneyModel: 'male-a' },
  { id: 'sd_dimas', bodyStyle: 'putra', name: 'Dimas', origin: 'Jawa Barat', tagline: 'Kapten upacara bendera', skinTone: '#DDA57A', hairColor: HAIR_DEFAULT, accessory: 'none', accent: '#E11D48', kenneyModel: 'male-c' },
  // ---------------- SD · Putri
  { id: 'sd_laras', bodyStyle: 'putri', name: 'Laras', origin: 'Jawa Tengah', tagline: 'Ramah & suka bernyanyi', skinTone: '#EDBF98', hairColor: HAIR_DEFAULT, accessory: 'none', accent: '#FF5C8A', kenneyModel: 'female-b' },
  { id: 'sd_ayu', bodyStyle: 'putri', name: 'Ayu', origin: 'Bali', tagline: 'Pecinta bunga kamboja', skinTone: '#CF9466', hairColor: HAIR_DEFAULT, accessory: 'bunga', accent: '#B66DFF', kenneyModel: 'female-e' },
  { id: 'sd_maria', bodyStyle: 'putri', name: 'Maria', origin: 'Nusa Tenggara Timur', tagline: 'Pelari tercepat di kelas', skinTone: '#9C653C', hairColor: '#3A2418', accessory: 'pita', accent: '#2BC48A', kenneyModel: 'female-a' },
  { id: 'sd_dayang', bodyStyle: 'putri', name: 'Dayang', origin: 'Kalimantan Barat', tagline: 'Pandai merangkai manik', skinTone: '#F3CDAA', hairColor: '#2B1B14', accessory: 'none', accent: '#F59E0B', kenneyModel: 'female-c' },
  // ---------------- SD · Hijab
  { id: 'sd_alya', bodyStyle: 'hijab', name: 'Alya', origin: 'Jawa Barat', tagline: 'Juara cerdas cermat', skinTone: '#EDBF98', hairColor: HIJAB_WHITE, accessory: 'none', accent: '#14B8A6', kenneyModel: 'female-f' },
  { id: 'sd_cutnadia', bodyStyle: 'hijab', name: 'Cut Nadia', origin: 'Aceh', tagline: 'Pemberani seperti pahlawan', skinTone: '#F3CDAA', hairColor: HIJAB_WHITE, accessory: 'none', accent: '#0EA5E9', kenneyModel: 'female-d' },
  { id: 'sd_siti', bodyStyle: 'hijab', name: 'Siti', origin: 'Betawi', tagline: 'Hobi membaca dongeng', skinTone: '#CF9466', hairColor: HIJAB_WHITE, accessory: 'kacamata', accent: '#F97316', kenneyModel: 'female-a' },
  { id: 'sd_nurul', bodyStyle: 'hijab', name: 'Nurul', origin: 'Lampung', tagline: 'Suka menanam sayur', skinTone: '#DDA57A', hairColor: HIJAB_WHITE, accessory: 'none', accent: '#84CC16', kenneyModel: 'female-c' },
];

const SMP_ROWS: VariantRow[] = [
  // ---------------- SMP · Putra
  { id: 'smp_raka', bodyStyle: 'putra', name: 'Raka', origin: 'Jakarta', tagline: 'Kapten tim robotik', skinTone: '#E3AE84', hairColor: HAIR_DEFAULT, accessory: 'none', accent: '#3B82F6', kenneyModel: 'male-d' },
  { id: 'smp_andi', bodyStyle: 'putra', name: 'Andi', origin: 'Sulawesi Selatan', tagline: 'Pelaut kecil dari Makassar', skinTone: '#C98B5C', hairColor: HAIR_DEFAULT, accessory: 'peci', accent: '#EF4444', kenneyModel: 'male-f' },
  { id: 'smp_yohan', bodyStyle: 'putra', name: 'Yohan', origin: 'Papua', tagline: 'Penjelajah hutan sejati', skinTone: '#8A5632', hairColor: '#15100E', accessory: 'ikat_kepala', accent: '#22C55E', kenneyModel: 'male-c' },
  { id: 'smp_bagas', bodyStyle: 'putra', name: 'Bagas', origin: 'Yogyakarta', tagline: 'Ilmuwan muda pantang menyerah', skinTone: '#EDBF98', hairColor: '#2B1B14', accessory: 'none', accent: '#0EA5E9', kenneyModel: 'male-e' },
  // ---------------- SMP · Putri
  { id: 'smp_kirana', bodyStyle: 'putri', name: 'Kirana', origin: 'Yogyakarta', tagline: 'Penulis puisi berbakat', skinTone: '#EDBF98', hairColor: HAIR_DEFAULT, accessory: 'none', accent: '#A855F7', kenneyModel: 'female-e' },
  { id: 'smp_sekar', bodyStyle: 'putri', name: 'Sekar', origin: 'Surakarta', tagline: 'Penari serimpi anggun', skinTone: '#CF9466', hairColor: '#3A2418', accessory: 'bunga', accent: '#EC4899', kenneyModel: 'female-b' },
  { id: 'smp_febi', bodyStyle: 'putri', name: 'Febi', origin: 'Sulawesi Utara', tagline: 'Ilmuwan cilik penasaran', skinTone: '#F3CDAA', hairColor: '#9A4A12', accessory: 'kacamata', accent: '#F59E0B', kenneyModel: 'female-c' },
  { id: 'smp_rara', bodyStyle: 'putri', name: 'Rara', origin: 'Maluku', tagline: 'Penyanyi suara emas', skinTone: '#9C653C', hairColor: '#15100E', accessory: 'pita', accent: '#F43F5E', kenneyModel: 'female-a' },
  // ---------------- SMP · Hijab
  { id: 'smp_nisa', bodyStyle: 'hijab', name: 'Nisa', origin: 'Kalimantan Selatan', tagline: 'Ketua OSIS bijaksana', skinTone: '#EDBF98', hairColor: HIJAB_WHITE, accessory: 'none', accent: '#06B6D4', kenneyModel: 'female-f' },
  { id: 'smp_zahra', bodyStyle: 'hijab', name: 'Zahra', origin: 'Sumatera Barat', tagline: 'Jago debat & pidato', skinTone: '#F3CDAA', hairColor: HIJAB_WHITE, accessory: 'none', accent: '#EAB308', kenneyModel: 'female-d' },
  { id: 'smp_ima', bodyStyle: 'hijab', name: 'Ima', origin: 'Nusa Tenggara Barat', tagline: 'Penenun songket kreatif', skinTone: '#CF9466', hairColor: HIJAB_WHITE, accessory: 'kacamata', accent: '#6366F1', kenneyModel: 'female-c' },
  { id: 'smp_fatma', bodyStyle: 'hijab', name: 'Fatma', origin: 'Gorontalo', tagline: 'Pemanah tepat sasaran', skinTone: '#DDA57A', hairColor: HIJAB_WHITE, accessory: 'none', accent: '#10B981', kenneyModel: 'female-a' },
];

/** 24 named students (12 per tier, 4 per body style), each on a Kenney body. */
export const STUDENT_VARIANTS: StudentVariant[] = [
  ...SD_ROWS.map((r) => ({ ...r, tier: 'SD' as SchoolTier, baseId: SD_BASE[r.bodyStyle] })),
  ...SMP_ROWS.map((r) => ({ ...r, tier: 'SMP' as SchoolTier, baseId: SMP_BASE[r.bodyStyle] })),
];

export function getVariantsForTier(tier: SchoolTier): StudentVariant[] {
  return STUDENT_VARIANTS.filter((v) => v.tier === tier);
}

/** Finds the variant a customization belongs to (falls back to the base character of the rig). */
export function resolveStudentVariant(
  tier: SchoolTier,
  custom: Pick<CharacterCustomization, 'bodyStyle' | 'characterVariant'>
): StudentVariant {
  const list = getVariantsForTier(tier);
  const byId = custom.characterVariant
    ? list.find((v) => v.id === custom.characterVariant && v.bodyStyle === custom.bodyStyle)
    : undefined;
  if (byId) return byId;
  const baseId = resolveStudentCharacterId(tier, custom.bodyStyle);
  return list.find((v) => v.id === baseId) ?? list[0];
}

/** Same variant slot (index within body style) when switching SD <-> SMP. */
export function mapVariantToTier(variantId: string | undefined, nextTier: SchoolTier): StudentVariant | undefined {
  const current = STUDENT_VARIANTS.find((v) => v.id === variantId);
  if (!current) return undefined;
  const sameStyleCurrent = STUDENT_VARIANTS.filter((v) => v.tier === current.tier && v.bodyStyle === current.bodyStyle);
  const slot = sameStyleCurrent.indexOf(current);
  const sameStyleNext = STUDENT_VARIANTS.filter((v) => v.tier === nextTier && v.bodyStyle === current.bodyStyle);
  return sameStyleNext[slot] ?? sameStyleNext[0];
}

export const CHARACTER_SKIN_DEFAULT = SKIN_DEFAULT;
export const CHARACTER_HAIR_DEFAULT = HAIR_DEFAULT;

/** Customization that dresses a body exactly like a named variant (keeps gear from `base`). */
export function variantCustomization(
  v: StudentVariant,
  base: CharacterCustomization
): CharacterCustomization {
  return {
    ...base,
    bodyStyle: v.bodyStyle,
    skinTone: v.skinTone,
    hairColor: v.hairColor,
    accessory: v.accessory,
    characterVariant: v.id,
  };
}

/**
 * Deterministic pick of `count` classmates from a tier, skipping `excludeId`,
 * spreading across body styles so a crowd never looks like clones.
 */
export function pickClassmateVariants(
  tier: SchoolTier,
  excludeId: string | undefined,
  count: number,
  seed = 0
): StudentVariant[] {
  const pool = getVariantsForTier(tier).filter((v) => v.id !== excludeId);
  if (pool.length === 0) return [];
  const out: StudentVariant[] = [];
  const step = 5; // coprime with 11/12 so consecutive picks hop body styles
  let i = Math.abs(seed) % pool.length;
  while (out.length < Math.min(count, pool.length)) {
    const v = pool[i % pool.length];
    if (!out.includes(v)) out.push(v);
    else i++;
    i += step;
  }
  return out;
}
