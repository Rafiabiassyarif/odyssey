import type { IndonesiaRegionId } from '../types/game';
import type { GhostKind } from '../three/buildGhost3D';
import type { MobTemplate } from '../three/buildMob3D';
import { LEVELS } from './levels';
import { contentStageOf } from './stageContent';

/**
 * Hantu cerita rakyat tiap daerah, tampil sebagai musuh lapangan versi kartun lucu.
 * Kunci stage = stage bawaan 1–20 (stage tambahan admin memakai stage contohnya,
 * selama daerahnya sama; kalau beda daerah, pakai daftar per daerah).
 */
export interface HantuDaerah {
  kind: GhostKind;
  name: string;
  tint?: number;
  scale?: number;
}

const POCONG: HantuDaerah = { kind: 'hantu_pocong', name: 'Pocong' };
const KUNTILANAK: HantuDaerah = { kind: 'hantu_kuntilanak', name: 'Kuntilanak' };
const TUYUL: HantuDaerah = { kind: 'hantu_tuyul', name: 'Tuyul', scale: 0.95 };
const GENDERUWO: HantuDaerah = { kind: 'hantu_genderuwo', name: 'Genderuwo' };
const BANASPATI: HantuDaerah = { kind: 'hantu_banaspati', name: 'Banaspati' };
const LEYAK: HantuDaerah = { kind: 'hantu_leyak', name: 'Leyak' };
const SELAQ: HantuDaerah = { kind: 'hantu_leyak', name: 'Selaq', tint: 0x7c2d12 };
const KUYANG: HantuDaerah = { kind: 'hantu_leyak', name: 'Kuyang', tint: 0x0f172a };
const BEGU_GANJANG: HantuDaerah = { kind: 'hantu_begu_ganjang', name: 'Begu Ganjang' };
const ORANG_BUNIAN: HantuDaerah = { kind: 'hantu_begu_ganjang', name: 'Orang Bunian', tint: 0x166534, scale: 0.78 };
const HANTU_BURONG: HantuDaerah = { kind: 'hantu_kuntilanak', name: 'Hantu Burong', tint: 0xe7e5e4 };
const SI_MANIS: HantuDaerah = { kind: 'hantu_kuntilanak', name: 'Si Manis Jembatan Ancol', tint: 0xfbcfe8 };
const WEWE_GOMBEL: HantuDaerah = { kind: 'hantu_kuntilanak', name: 'Wewe Gombel', tint: 0x78716c };
const PARAKANG: HantuDaerah = { kind: 'hantu_genderuwo', name: 'Parakang', tint: 0x7c2d12 };
const POPPO: HantuDaerah = { kind: 'hantu_banaspati', name: 'Poppo', tint: 0xef4444 };
const SUANGGI: HantuDaerah = { kind: 'hantu_suanggi', name: 'Suanggi' };
const SUANGGI_HUTAN: HantuDaerah = { kind: 'hantu_suanggi', name: 'Suanggi Hutan', tint: 0x14532d };

export const HANTU_PER_STAGE: Record<number, HantuDaerah[]> = {
  1: [HANTU_BURONG, POCONG], // Aceh
  2: [BEGU_GANJANG, POCONG], // Batak
  3: [ORANG_BUNIAN, KUNTILANAK], // Minangkabau
  4: [ORANG_BUNIAN, POCONG], // Melayu Palembang
  5: [SI_MANIS, POCONG, KUNTILANAK], // Betawi & Sunda
  6: [POCONG, WEWE_GOMBEL, TUYUL], // Jawa Tengah & DIY
  7: [GENDERUWO, BANASPATI, TUYUL], // Jawa Timur
  8: [LEYAK, BANASPATI], // Bali
  9: [SELAQ, BANASPATI], // Lombok (Sasak)
  10: [SUANGGI, SUANGGI_HUTAN], // NTT
  11: [KUNTILANAK, KUYANG], // Kalimantan Barat (Pontianak)
  12: [KUYANG, KUNTILANAK], // Banjar
  13: [KUYANG, KUNTILANAK], // Kutai & Dayak
  14: [PARAKANG, POPPO], // Bugis & Makassar
  15: [PARAKANG, POPPO], // Toraja
  16: [PARAKANG, POPPO], // Minahasa
  17: [SUANGGI, SUANGGI_HUTAN], // Maluku
  18: [SUANGGI, SUANGGI_HUTAN], // Papua Barat Daya
  19: [SUANGGI, SUANGGI_HUTAN], // Papua Pegunungan
  20: [SUANGGI, SUANGGI_HUTAN], // Papua Selatan
};

export const HANTU_PER_DAERAH: Record<IndonesiaRegionId, HantuDaerah[]> = {
  sumatra: [BEGU_GANJANG, ORANG_BUNIAN, POCONG],
  jawa: [POCONG, KUNTILANAK, TUYUL, GENDERUWO],
  bali_nusra: [LEYAK, BANASPATI, SUANGGI],
  kalimantan: [KUNTILANAK, KUYANG],
  sulawesi: [PARAKANG, POPPO],
  maluku_papua: [SUANGGI, SUANGGI_HUTAN],
};

export function getHantuDaerah(levelNumber: number, regionId: IndonesiaRegionId): HantuDaerah[] {
  const stage = contentStageOf(levelNumber);
  const perStage = HANTU_PER_STAGE[stage];
  if (perStage && LEVELS[stage - 1]?.regionId === regionId) return perStage;
  return HANTU_PER_DAERAH[regionId] ?? HANTU_PER_DAERAH.jawa;
}

/** Selipkan hantu daerah ke daftar musuh pulau (urutan 2, 5, 8) supaya pasti muncul. */
export function withHantuDaerah(
  roster: MobTemplate[],
  levelNumber: number,
  regionId: IndonesiaRegionId
): MobTemplate[] {
  const hantu = getHantuDaerah(levelNumber, regionId);
  if (!hantu.length) return roster;
  const coinScale = 12 + Math.floor(levelNumber * 1.5);
  const ghosts: MobTemplate[] = [0, 1, 2].map((i) => {
    const h = hantu[i % hantu.length];
    return {
      archetype: h.kind,
      name: h.name,
      category: 'Hantu Nusantara',
      rewardCoins: coinScale + 7,
      atkBuff: 9,
      patrolRadius: 10,
      speed: h.kind === 'hantu_tuyul' ? 5.6 : 4.9,
      aggroRange: 11,
      scale: h.scale ?? 1,
      tint: h.tint,
    };
  });
  const out = [...roster];
  [1, 4, 7].forEach((pos, i) => out.splice(Math.min(pos, out.length), 0, ghosts[i]));
  return out;
}

/**
 * Suara tantangan tiap hantu (teks tetap, tanpa nama lokasi, supaya cocok dengan MP3
 * di public/audio/umum/hantu_<slug>.mp3 — naskahnya terdaftar di public/audio/naskah.csv).
 */
export interface HantuSuara {
  slug: string;
  name: string;
  gender: 'male' | 'female';
  line: string;
}

export const HANTU_SUARA: HantuSuara[] = [
  { slug: 'pocong', name: 'Pocong', gender: 'male', line: 'Hihihi! Aku Pocong dari cerita rakyat Jawa. Aku cuma bisa melompat, tapi soalku melompat lebih tinggi. Berani jawab?' },
  { slug: 'kuntilanak', name: 'Kuntilanak', gender: 'female', line: 'Hihihihi! Aku Kuntilanak dari cerita Pontianak. Jangan lari dulu, jawab soalku dengan tenang ya!' },
  { slug: 'tuyul', name: 'Tuyul', gender: 'male', line: 'Hehehe! Aku Tuyul si kecil dari cerita Jawa. Koinmu aman kalau kamu bisa jawab soalku!' },
  { slug: 'genderuwo', name: 'Genderuwo', gender: 'male', line: 'Huahaha! Aku Genderuwo penunggu pohon besar dari cerita Jawa. Badanku besar, tapi otakmu harus lebih besar!' },
  { slug: 'banaspati', name: 'Banaspati', gender: 'male', line: 'Wusss! Aku Banaspati si bola api dari cerita Jawa. Tenang, apiku cuma panas kalau kamu salah jawab!' },
  { slug: 'leyak', name: 'Leyak', gender: 'female', line: 'Hihihi! Aku Leyak dari cerita rakyat Bali. Kepalaku bisa terbang, tapi jawabanmu harus mendarat dengan tepat!' },
  { slug: 'selaq', name: 'Selaq', gender: 'female', line: 'Hihihi! Aku Selaq dari cerita rakyat Lombok. Malam ini aku menjaga jalan, jawab dulu soalku!' },
  { slug: 'kuyang', name: 'Kuyang', gender: 'female', line: 'Hihihi! Aku Kuyang dari cerita rakyat Kalimantan. Aku melayang pelan, kamu jawab soalku pelan-pelan saja!' },
  { slug: 'begu_ganjang', name: 'Begu Ganjang', gender: 'male', line: 'Hohoho! Aku Begu Ganjang dari cerita Batak. Makin kamu lihat, aku makin tinggi. Kalahkan aku dengan jawabanmu!' },
  { slug: 'orang_bunian', name: 'Orang Bunian', gender: 'male', line: 'Ssst! Aku Orang Bunian penghuni hutan Sumatra. Kampungku tersembunyi, temukan jawabannya kalau mau lewat!' },
  { slug: 'hantu_burong', name: 'Hantu Burong', gender: 'female', line: 'Kuk kuk kuk! Aku Hantu Burong dari cerita rakyat Aceh. Suaraku seperti burung malam, jawab soalku sebelum aku terbang!' },
  { slug: 'si_manis', name: 'Si Manis Jembatan Ancol', gender: 'female', line: 'Hihihi! Aku Si Manis dari Jembatan Ancol, Betawi. Senyumku manis, soalku juga manis. Ayo jawab!' },
  { slug: 'wewe_gombel', name: 'Wewe Gombel', gender: 'female', line: 'Hihihi! Aku Wewe Gombel dari cerita Semarang. Anak yang rajin belajar pasti bisa melewatiku!' },
  { slug: 'parakang', name: 'Parakang', gender: 'male', line: 'Hehehe! Aku Parakang dari cerita rakyat Bugis dan Makassar. Tunjukkan kepintaranmu kalau mau lewat!' },
  { slug: 'poppo', name: 'Poppo', gender: 'female', line: 'Hihihi! Aku Poppo si penerbang malam dari cerita Sulawesi. Jawab soalku sebelum aku melayang pergi!' },
  { slug: 'suanggi', name: 'Suanggi', gender: 'male', line: 'Huuu huuu! Aku Suanggi dari cerita rakyat Maluku dan Papua. Mataku tajam seperti burung hantu, otakmu juga harus tajam!' },
  { slug: 'suanggi_hutan', name: 'Suanggi Hutan', gender: 'male', line: 'Huuu! Aku Suanggi Hutan penjaga rimba timur. Jawab soalku, baru kamu boleh lewat!' },
];

export function getHantuSuara(name: string): HantuSuara | undefined {
  return HANTU_SUARA.find((h) => h.name === name);
}

export function getHantuAudioId(name: string): string {
  const h = getHantuSuara(name);
  return h ? `umum/hantu_${h.slug}` : '';
}
