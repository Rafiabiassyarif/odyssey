import * as THREE from 'three';
import type { IndonesiaRegionId } from '../types/game';
import type { VoiceGender } from '../utils/voice';
import { createContactShadow } from './engine';

export type GuideGesture =
  | 'diam'
  | 'berjalan'
  | 'melambai'
  | 'menunjuk'
  | 'menjelaskan'
  | 'mengangguk'
  | 'tertawa'
  | 'memberi_salam';

export interface TraditionalNpc3DRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  mouthMesh: THREE.Mesh;
  crystal: THREE.Mesh;
}

export type NpcHeaddressStyle =
  | 'aceh_ulee_balang'
  | 'batak_sortali'
  | 'minang_tingkuluak_saluak'
  | 'palembang_aesan_tanjak'
  | 'betawi_encim_peci'
  | 'sunda_melati_iket'
  | 'jawa_sanggul_blangkon'
  | 'madura_rancongan_odheng'
  | 'bali_gelungan_udeng'
  | 'sasak_bunga_sapuk'
  | 'ntt_tiilangga'
  | 'dayak_kalbar_enggang'
  | 'banjar_baamar_laung'
  | 'kenyah_daa_lavung'
  | 'bugis_bando_recca'
  | 'toraja_saqpi_passapu'
  | 'minahasa_manguni_porong'
  | 'maluku_sisir_destar'
  | 'papua_raja_ampat'
  | 'papua_baliem'
  | 'papua_asmat';

export type NpcAttireVariantKey = 'default' | 'sunda';

export interface StageNpcAttirePreset {
  tribeLabel: string;
  clothPattern: 'songket' | 'batik' | 'tenun' | 'dayak' | 'lipa' | 'cele' | 'rumbai';
  clothPrimary: string;
  clothSecondary: string;
  clothAccent: string;
  femaleTopHex: number;
  maleTopHex: number;
  sashHex: number;
  headdressStyle: NpcHeaddressStyle;
  /** Respectful sheathed waist ornament (male) / Keureusang chest brooch (female) */
  includeSheathedRencong?: boolean;
  includeKeureusangBrooch?: boolean;
  /** Modest Papua accessories (beaded necklace & optional Noken bag) over long-sleeved tunic */
  includePapuaBeadCollar?: boolean;
  includeNokenBag?: boolean;
  /** Toraja beaded Kandaure shoulder collar */
  includeKandaureCollar?: boolean;
  /** Betawi Cukin scarf around male collar */
  includeBetawiCukin?: boolean;
  /** Madura Pesa'an red-white inner shirt trim */
  includeMaduraStripes?: boolean;
  /** Javanese sheathed Keris tucked at back waist */
  includeSheathedKeris?: boolean;
}

/**
 * Per-stage ethnic attire registry for all Stages 1–20 so every guide matches
 * the exact regional traditional attire that students try on in that stage.
 */
export const STAGE_NPC_ATTIRE_PRESETS: Record<number, StageNpcAttirePreset> = {
  1: {
    tribeLabel: 'Suku Aceh · Ulee Balang',
    clothPattern: 'songket',
    clothPrimary: '#7f1d1d',
    clothSecondary: '#18181b',
    clothAccent: '#fbbf24',
    femaleTopHex: 0x065f46, // Deep Aceh emerald Baju Kurung + Patam Dhoe
    maleTopHex: 0x161722, // Royal Aceh black Baju Meukasah + Kupiah Meukeutop
    sashHex: 0xf59e0b,
    headdressStyle: 'aceh_ulee_balang',
    includeSheathedRencong: true,
    includeKeureusangBrooch: true,
  },
  2: {
    tribeLabel: 'Suku Batak · Ulos & Sortali',
    clothPattern: 'songket',
    clothPrimary: '#7f1d1d',
    clothSecondary: '#18181b',
    clothAccent: '#f59e0b',
    femaleTopHex: 0x991b1b, // Kebaya/Kurung merah maroon + selendang Ulos & Sortali
    maleTopHex: 0x1e1b24, // Jas/baju adat gelap + selendang Ulos & Talitali
    sashHex: 0x991b1b,
    headdressStyle: 'batak_sortali',
  },
  3: {
    tribeLabel: 'Suku Minangkabau · Bundo Kanduang & Penghulu',
    clothPattern: 'songket',
    clothPrimary: '#450a0a',
    clothSecondary: '#18181b',
    clothAccent: '#fbbf24',
    femaleTopHex: 0x881337, // Baju Kurung merah marun + Tingkuluak Tanduk
    maleTopHex: 0x18181b, // Baju Penghulu hitam berpinggir emas + Saluak
    sashHex: 0xfacc15,
    headdressStyle: 'minang_tingkuluak_saluak',
  },
  4: {
    tribeLabel: 'Palembang · Aesan Gede & Songket Lepus',
    clothPattern: 'songket',
    clothPrimary: '#991b1b',
    clothSecondary: '#7f1d1d',
    clothAccent: '#facc15',
    femaleTopHex: 0x9f1239, // Baju Kurung beludru merah + Mahkota Aesan Gede
    maleTopHex: 0x991b1b, // Baju beludru merah emas + Tanjak Palembang
    sashHex: 0xfbbf24,
    headdressStyle: 'palembang_aesan_tanjak',
  },
  5: {
    tribeLabel: 'Suku Betawi · Kebaya Encim & Baju Sadariah',
    clothPattern: 'batik',
    clothPrimary: '#9a3412',
    clothSecondary: '#f59e0b',
    clothAccent: '#fde047',
    femaleTopHex: 0xe11d48, // Kebaya Encim merah cerah bersulam + selendang
    maleTopHex: 0xf8fafc, // Baju Sadariah putih + Peci Betawi + Cukin
    sashHex: 0xdc2626,
    headdressStyle: 'betawi_encim_peci',
    includeBetawiCukin: true,
  },
  6: {
    tribeLabel: 'Suku Jawa Yogyakarta · Surjan Lurik & Kebaya Jawa',
    clothPattern: 'batik',
    clothPrimary: '#5c3317',
    clothSecondary: '#3b1f12',
    clothAccent: '#d4a359',
    femaleTopHex: 0x065f46, // Kebaya Jawa klasik hijau zamrud + Sanggul Melati
    maleTopHex: 0x4b3621, // Surjan Lurik cokelat tua + Blangkon Yogyakarta
    sashHex: 0xd97706,
    headdressStyle: 'jawa_sanggul_blangkon',
    includeSheathedKeris: true,
  },
  7: {
    tribeLabel: 'Suku Madura · Baju Pesa\'an & Kebaya Rancongan',
    clothPattern: 'batik',
    clothPrimary: '#7f1d1d',
    clothSecondary: '#dc2626',
    clothAccent: '#facc15',
    femaleTopHex: 0xdc2626, // Kebaya Rancongan merah cerah + Batik Madura
    maleTopHex: 0x18181b, // Baju Pesa'an hitam + kaus garis merah-putih + Odheng
    sashHex: 0xdc2626,
    headdressStyle: 'madura_rancongan_odheng',
    includeMaduraStripes: true,
  },
  8: {
    tribeLabel: 'Suku Bali · Kebaya Bali & Udeng Safari',
    clothPattern: 'tenun',
    clothPrimary: '#7c2d12',
    clothSecondary: '#1c1917',
    clothAccent: '#fbbf24',
    femaleTopHex: 0xea580c, // Kebaya Bali jingga cerah + Gelungan bunga
    maleTopHex: 0xf8fafc, // Baju Safari putih + Udeng Bali + Saput
    sashHex: 0xf59e0b,
    headdressStyle: 'bali_gelungan_udeng',
  },
  9: {
    tribeLabel: 'Suku Sasak Lombok · Baju Pegon, Sapuk & Lambung',
    clothPattern: 'tenun',
    clothPrimary: '#1e1b4b',
    clothSecondary: '#991b1b',
    clothAccent: '#fbbf24',
    femaleTopHex: 0x18181b, // Baju Lambung hitam berpinggir emas + Songket Sasak
    maleTopHex: 0x1e293b, // Baju Pegon gelap + Sapuk Sasak
    sashHex: 0xd97706,
    headdressStyle: 'sasak_bunga_sapuk',
  },
  10: {
    tribeLabel: 'NTT · Tenun Ikat & Topi Ti\'i Langga Rote',
    clothPattern: 'tenun',
    clothPrimary: '#7c2d12',
    clothSecondary: '#18181b',
    clothAccent: '#f59e0b',
    femaleTopHex: 0x9a3412, // Baju Tenun Ikat terakota + hiasan bulan sabit / mini Ti'i Langga
    maleTopHex: 0xfef3c7, // Kemeja adat krem + selempang Tenun Ikat + Topi Ti'i Langga
    sashHex: 0xb45309,
    headdressStyle: 'ntt_tiilangga',
  },
  11: {
    tribeLabel: 'Suku Dayak Kalbar · King Baba & King Bibinge',
    clothPattern: 'dayak',
    clothPrimary: '#451a03',
    clothSecondary: '#ef4444',
    clothAccent: '#facc15',
    femaleTopHex: 0x7c2d12, // Rompi manik King Bibinge berlengan sopan
    maleTopHex: 0x78350f, // Rompi King Baba berlengan sopan + bulu Enggang
    sashHex: 0xdc2626,
    headdressStyle: 'dayak_kalbar_enggang',
  },
  12: {
    tribeLabel: 'Suku Banjar · Baamar Galung & Laung',
    clothPattern: 'batik',
    clothPrimary: '#713f12',
    clothSecondary: '#991b1b',
    clothAccent: '#facc15',
    femaleTopHex: 0xca8a04, // Baju Baamar Galung kuning keemasan + Mahkota Pancar Matahari
    maleTopHex: 0x881337, // Baju Kebesaran Banjar marun-emas + Laung Banjar
    sashHex: 0xfacc15,
    headdressStyle: 'banjar_baamar_laung',
  },
  13: {
    tribeLabel: 'Suku Dayak Kenyah Kaltim · Ta\'a & Sapei Sapaq',
    clothPattern: 'dayak',
    clothPrimary: '#18181b',
    clothSecondary: '#10b981',
    clothAccent: '#facc15',
    femaleTopHex: 0x18181b, // Atasan Ta'a beludru hitam bermanik + Da'a
    maleTopHex: 0x18181b, // Rompi Sapei Sapaq beludru hitam bermanik + Lavung
    sashHex: 0x10b981,
    headdressStyle: 'kenyah_daa_lavung',
  },
  14: {
    tribeLabel: 'Suku Bugis-Makassar · Baju Bodo & Jas Tutu\'',
    clothPattern: 'lipa',
    clothPrimary: '#0f766e',
    clothSecondary: '#042f2e',
    clothAccent: '#fbbf24',
    femaleTopHex: 0xe11d48, // Baju Bodo cerah berlengan sopan + Bando Emas
    maleTopHex: 0x1e3a8a, // Jas Tutu' biru tua kerah tinggi + Songkok Recca
    sashHex: 0xfacc15,
    headdressStyle: 'bugis_bando_recca',
  },
  15: {
    tribeLabel: 'Suku Toraja · Baju Pokko & Seppa Tallung Buku',
    clothPattern: 'tenun',
    clothPrimary: '#18181b',
    clothSecondary: '#b91c1c',
    clothAccent: '#facc15',
    femaleTopHex: 0xeab308, // Baju Pokko kuning cerah berlengan sopan + Kandaure & Saqpi'
    maleTopHex: 0x18181b, // Baju Seppa Tallung Buku hitam berlis merah-emas + Passapu
    sashHex: 0xb91c1c,
    headdressStyle: 'toraja_saqpi_passapu',
    includeKandaureCollar: true,
  },
  16: {
    tribeLabel: 'Suku Minahasa · Baju Karai & Kebaya Bentenan',
    clothPattern: 'tenun',
    clothPrimary: '#1e3a8a',
    clothSecondary: '#b91c1c',
    clothAccent: '#fbbf24',
    femaleTopHex: 0xf8fafc, // Kebaya Minahasa putih bersulam + Tenun Bentenan + Mahkota Manguni
    maleTopHex: 0x991b1b, // Baju Karai merah lengan panjang + Ikat kepala Porong
    sashHex: 0xf59e0b,
    headdressStyle: 'minahasa_manguni_porong',
  },
  17: {
    tribeLabel: 'Maluku · Baju Cele & Kain Salele',
    clothPattern: 'cele',
    clothPrimary: '#b91c1c',
    clothSecondary: '#fef2f2',
    clothAccent: '#facc15',
    femaleTopHex: 0xf8fafc, // Kebaya Putih Lensa & Kain Cele merah kotak + Sisir Emas
    maleTopHex: 0xb91c1c, // Baju Cele merah kotak berlengan panjang + Destar Maluku
    sashHex: 0xfacc15,
    headdressStyle: 'maluku_sisir_destar',
  },
  18: {
    tribeLabel: 'Raja Ampat · Tunik Pesisir Sopan & Mahkota Sagu',
    clothPattern: 'rumbai',
    clothPrimary: '#b48342',
    clothSecondary: '#0e7490',
    clothAccent: '#f59e0b',
    femaleTopHex: 0x0e7490, // Tunik lengan panjang sopan motif pesisir biru laut
    maleTopHex: 0x155e75, // Tunik lengan panjang sopan motif pesisir biru tua
    sashHex: 0xf59e0b,
    headdressStyle: 'papua_raja_ampat',
    includePapuaBeadCollar: true,
  },
  19: {
    tribeLabel: 'Lembah Baliem · Tunik Hangat Sopan & Tas Noken',
    clothPattern: 'rumbai',
    clothPrimary: '#92400e',
    clothSecondary: '#451a03',
    clothAccent: '#f59e0b',
    femaleTopHex: 0x9a3412, // Tunik hangat lengan panjang sopan terakota + Tas Noken
    maleTopHex: 0x78350f, // Tunik hangat lengan panjang sopan cokelat tanah + Tas Noken
    sashHex: 0xd97706,
    headdressStyle: 'papua_baliem',
    includePapuaBeadCollar: true,
    includeNokenBag: true,
  },
  20: {
    tribeLabel: 'Asmat & Marind · Tunik Ukiran Sopan & Anyaman Sagu',
    clothPattern: 'rumbai',
    clothPrimary: '#7f1d1d',
    clothSecondary: '#18181b',
    clothAccent: '#f8fafc',
    femaleTopHex: 0x7f1d1d, // Tunik lengan panjang sopan motif ukiran Asmat merah tanah
    maleTopHex: 0x292524, // Tunik lengan panjang sopan motif ukiran Asmat gelap
    sashHex: 0xdc2626,
    headdressStyle: 'papua_asmat',
    includePapuaBeadCollar: true,
  },
};

/** Stage 5 secondary co-host preset: Suku Sunda (Teh Neng — Kebaya Sunda & Iket/Pangsi) */
export const STAGE_05_SUNDA_NPC_PRESET: StageNpcAttirePreset = {
  tribeLabel: 'Suku Sunda · Kebaya Sunda & Baju Pangsi',
  clothPattern: 'batik',
  clothPrimary: '#5c3317',
  clothSecondary: '#d97706',
  clothAccent: '#fef08a',
  femaleTopHex: 0x059669, // Kebaya Sunda hijau zamrud lembut + Melati Sunda
  maleTopHex: 0x1e293b, // Baju Pangsi gelap + Iket Sunda
  sashHex: 0xf59e0b,
  headdressStyle: 'sunda_melati_iket',
};

const clothTexCache = new Map<string, THREE.CanvasTexture>();

function getTraditionalClothTexture(
  pattern: 'songket' | 'batik' | 'tenun' | 'dayak' | 'lipa' | 'cele' | 'rumbai',
  primary: string,
  secondary: string,
  accent: string
): THREE.CanvasTexture {
  const key = `${pattern}-${primary}-${secondary}-${accent}`;
  const cached = clothTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 128, 128);

  if (pattern === 'songket' || pattern === 'tenun') {
    // Rich horizontal woven gold & geometric diamond bands
    ctx.fillStyle = secondary;
    for (let y = 0; y < 128; y += 32) {
      ctx.fillRect(0, y, 128, 8);
    }
    ctx.fillStyle = accent;
    for (let y = 16; y < 128; y += 32) {
      for (let x = 8; x < 128; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, y - 6);
        ctx.lineTo(x + 7, y);
        ctx.lineTo(x, y + 6);
        ctx.lineTo(x - 7, y);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (pattern === 'batik') {
    // Diagonal Batik Parang wave stripes + gold dots
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 6;
    for (let i = -128; i < 256; i += 22) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.stroke();
    }
    ctx.fillStyle = accent;
    for (let y = 8; y < 128; y += 16) {
      for (let x = 8; x < 128; x += 16) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'dayak') {
    // Vibrant Dayak beadwork geometric chevrons on dark velvet
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    for (let y = 14; y < 128; y += 28) {
      ctx.beginPath();
      for (let x = 0; x <= 128; x += 16) {
        ctx.lineTo(x, y + (x % 32 === 0 ? -6 : 6));
      }
      ctx.stroke();
    }
    ctx.fillStyle = secondary;
    for (let y = 26; y < 128; y += 28) {
      for (let x = 8; x < 128; x += 16) {
        ctx.fillRect(x - 3, y - 3, 6, 6);
      }
    }
  } else if (pattern === 'lipa' || pattern === 'cele') {
    // Bugis Lipa Sabbe silk plaid / Maluku Baju Cele red-white-gold plaid
    ctx.fillStyle = secondary;
    for (let x = 0; x < 128; x += 24) ctx.fillRect(x, 0, 6, 128);
    for (let y = 0; y < 128; y += 24) ctx.fillRect(0, y, 128, 6);
    ctx.fillStyle = accent;
    for (let x = 12; x < 128; x += 24) ctx.fillRect(x, 0, 2, 128);
    for (let y = 12; y < 128; y += 24) ctx.fillRect(0, y, 128, 2);
  } else {
    // Papua Rok Rumbai woven sago strands with woven waist band
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 3;
    for (let x = 3; x < 128; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + ((x % 12) - 6) * 0.25, 128);
      ctx.stroke();
    }
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 128, 14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  clothTexCache.set(key, tex);
  return tex;
}

/**
 * Builds a composite 12–18 part 3D Indonesian cultural character wearing authentic
 * stage-specific traditional attire (Pakaian Adat) matched to stage, culture variant, and gender.
 */
export function buildTraditionalNpc3D(
  regionId: IndonesiaRegionId,
  gender: VoiceGender,
  levelNum = 1,
  customTopHex?: number,
  variantKey: NpcAttireVariantKey = 'default'
): TraditionalNpc3DRig {
  const group = new THREE.Group();
  group.add(createContactShadow(0.88));

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const isFemale = gender === 'female';
  const isMaluku = regionId === 'maluku_papua' && levelNum === 17;

  // Regional skin tones, fabric textures, and gold metal trim
  const skinHex =
    regionId === 'maluku_papua' && !isMaluku
      ? 0x8d5836
      : regionId === 'bali_nusra' || regionId === 'sulawesi'
      ? 0xcf966a
      : 0xdfb188;

  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1518, roughness: 0.52 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.84 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.52 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.15 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.75 });

  // Resolve exact per-stage ethnic attire preset (including Stage 5 Sunda secondary guide)
  const stageAttirePreset: StageNpcAttirePreset | undefined =
    levelNum === 5 && variantKey === 'sunda'
      ? STAGE_05_SUNDA_NPC_PRESET
      : STAGE_NPC_ATTIRE_PRESETS[levelNum];

  let topMat: THREE.MeshStandardMaterial;
  let bottomMat: THREE.MeshStandardMaterial;
  let sashColor = 0xf59e0b;

  if (stageAttirePreset) {
    const stageClothTex = getTraditionalClothTexture(
      stageAttirePreset.clothPattern,
      stageAttirePreset.clothPrimary,
      stageAttirePreset.clothSecondary,
      stageAttirePreset.clothAccent
    );
    topMat = new THREE.MeshStandardMaterial({
      color: customTopHex ?? (isFemale ? stageAttirePreset.femaleTopHex : stageAttirePreset.maleTopHex),
      roughness: 0.54,
    });
    bottomMat = new THREE.MeshStandardMaterial({ map: stageClothTex, roughness: 0.52 });
    sashColor = stageAttirePreset.sashHex;
  } else {
    const fallbackTex = getTraditionalClothTexture('tenun', '#7c2d12', '#1c1917', '#fbbf24');
    topMat = new THREE.MeshStandardMaterial({
      color: customTopHex ?? (isFemale ? 0x0e7490 : 0x1e3a8a),
      roughness: 0.58,
    });
    bottomMat = new THREE.MeshStandardMaterial({ map: fallbackTex, roughness: 0.56 });
    sashColor = 0xf59e0b;
  }

  const sashMat = new THREE.MeshStandardMaterial({
    color: sashColor,
    roughness: 0.38,
    metalness: 0.35,
  });

  // 1. Articulated Legs & Feet / Sandals grounded at y = 0 (for walking & stepping gestures!)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.36, 0);
  const lFoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), darkMat);
  lFoot.position.set(0, -0.31, 0.03);
  lFoot.castShadow = true;
  leftLeg.add(lFoot);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.36, 0);
  const rFoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), darkMat);
  rFoot.position.set(0, -0.31, 0.03);
  rFoot.castShadow = true;
  rightLeg.add(rFoot);

  bodyGroup.add(leftLeg, rightLeg);

  // 2. Lower Garment (Jarik / Songket / Lipa Sabbe / Rok Rumbai / Celana Adat)
  const lower = new THREE.Mesh(
    new THREE.CylinderGeometry(isFemale ? 0.24 : 0.27, isFemale ? 0.42 : 0.38, 0.88, 16),
    bottomMat
  );
  lower.position.y = 0.52;
  lower.castShadow = true;
  lower.receiveShadow = true;
  bodyGroup.add(lower);

  // Ornamental gold hem trim at skirt/sarong base
  const hem = new THREE.Mesh(
    new THREE.TorusGeometry(isFemale ? 0.41 : 0.37, 0.025, 6, 20),
    goldMat
  );
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.12;
  bodyGroup.add(hem);

  // 3. Modest Upper Garment (Kebaya / Baju Bodo / Surjan / Ulee Balang / King Baba / Modest Papua Tunic)
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(
      isFemale ? 0.23 : 0.29,
      isFemale ? 0.26 : 0.27,
      0.66,
      14
    ),
    topMat
  );
  torso.position.y = 1.24;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Waist Sash / Obi / Sabuk Emas
  const waistSash = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.15, 14), sashMat);
  waistSash.position.y = 0.96;
  bodyGroup.add(waistSash);

  // Regional Chest / Shoulder / Waist Accents
  if (stageAttirePreset?.includePapuaBeadCollar) {
    // Papua beaded shell/seed collar worn respectfully over modest long-sleeved tunic
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 8, 18), whiteMat);
    collar.rotation.x = Math.PI / 2 + 0.12;
    collar.position.set(0, 1.5, 0.04);
    const beadRing = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.022, 6, 18), sashMat);
    beadRing.rotation.x = Math.PI / 2 + 0.16;
    beadRing.position.set(0, 1.44, 0.05);
    bodyGroup.add(collar, beadRing);

    if (stageAttirePreset.includeNokenBag) {
      // Woven highland Noken sling bag (Stage 19 Lembah Baliem)
      const noken = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.88 })
      );
      noken.scale.set(0.85, 1.15, 0.55);
      noken.position.set(0, 1.18, -0.32);
      bodyGroup.add(noken);
    }
  } else if (stageAttirePreset?.includeKandaureCollar && isFemale) {
    // Stage 15 Toraja beaded Kandaure shoulder drape over Baju Pokko
    const kandaure = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.22, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.42,
        side: THREE.DoubleSide,
      })
    );
    kandaure.position.set(0, 1.44, 0);
    const kandaureTrim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.024, 6, 18), goldMat);
    kandaureTrim.rotation.x = Math.PI / 2;
    kandaureTrim.position.y = 1.33;
    bodyGroup.add(kandaure, kandaureTrim);
  } else if (stageAttirePreset?.includeBetawiCukin && !isFemale) {
    // Stage 5 Betawi male red Cukin scarf draped around the neck over white Sadariah
    const cukinNeck = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 16), crimsonMat);
    cukinNeck.rotation.x = Math.PI / 2 + 0.14;
    cukinNeck.position.set(0, 1.52, 0.04);
    const cukinLeft = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.42, 0.045), crimsonMat);
    cukinLeft.position.set(-0.1, 1.28, 0.25);
    const cukinRight = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.42, 0.045), crimsonMat);
    cukinRight.position.set(0.1, 1.28, 0.25);
    bodyGroup.add(cukinNeck, cukinLeft, cukinRight);
  } else if (stageAttirePreset?.includeMaduraStripes && !isFemale) {
    // Stage 7 Madura Pesa'an iconic red-and-white horizontal striped inner shirt visible at chest
    for (let s = 0; s < 5; s++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.06, 0.04),
        s % 2 === 0 ? crimsonMat : whiteMat
      );
      stripe.position.set(0, 1.44 - s * 0.08, 0.265);
      bodyGroup.add(stripe);
    }
  } else {
    // Diagonal ceremonial Selendang / Ulos / Songket sash across chest
    const selendang = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.48), sashMat);
    selendang.position.set(0.03, 1.26, 0.02);
    selendang.rotation.z = isFemale ? 0.42 : -0.38;
    bodyGroup.add(selendang);

    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
    brooch.position.set(0, 1.44, 0.26);
    bodyGroup.add(brooch);

    // Stage 1 Aceh authentic accents: Keureusang gold chest brooch (female) & sheathed Rencong at waist (male)
    if (stageAttirePreset?.includeKeureusangBrooch && isFemale) {
      const keureusang = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldMat);
      keureusang.scale.set(1.1, 1.25, 0.42);
      keureusang.position.set(0, 1.32, 0.28);
      bodyGroup.add(keureusang);
    }
    if (stageAttirePreset?.includeSheathedRencong && !isFemale) {
      // Sheathed ornamental Rencong tucked respectfully at the front-left waist belt
      const rencongGroup = new THREE.Group();
      rencongGroup.position.set(-0.12, 0.96, 0.29);
      rencongGroup.rotation.z = -0.58;
      const sheath = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.3, 0.035),
        new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.5 })
      );
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.045, 0.045), goldMat);
      collar.position.y = 0.14;
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.036, 0.032), goldMat);
      hilt.position.set(0.035, 0.19, 0);
      rencongGroup.add(sheath, collar, hilt);
      bodyGroup.add(rencongGroup);
    }
    if (stageAttirePreset?.includeSheathedKeris && !isFemale) {
      // Stage 6 Yogyakarta sheathed ornamental Keris tucked respectfully at the rear waist
      const kerisGroup = new THREE.Group();
      kerisGroup.position.set(0.08, 0.98, -0.29);
      kerisGroup.rotation.z = 0.52;
      const warangka = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.34, 0.035),
        new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.48 })
      );
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), goldMat);
      hilt.position.set(0.02, 0.19, 0);
      kerisGroup.add(warangka, hilt);
      bodyGroup.add(kerisGroup);
    }
  }

  // 4. Articulated Left & Right Arms — ALL guides (including Papua) wear modest sleeved garments
  const sleeveMat = topMat;

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 1.48, 0);
  const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.38, 6, 10), sleeveMat);
  lUpper.position.y = -0.22;
  lUpper.castShadow = true;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), skinMat);
  lHand.position.y = -0.46;
  leftArm.add(lUpper, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 1.48, 0);
  const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.38, 6, 10), sleeveMat);
  rUpper.position.y = -0.22;
  rUpper.castShadow = true;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), skinMat);
  rHand.position.y = -0.46;
  rightArm.add(rUpper, rHand);

  bodyGroup.add(leftArm, rightArm);

  // 5. Head, Friendly Face & Authentic Stage-Specific Traditional Headdress!
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.62, 0);
  bodyGroup.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 10), skinMat);
  neck.position.y = 0.02;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), skinMat);
  head.position.y = 0.26;
  head.castShadow = true;
  headPivot.add(neck, head);

  // Friendly eyes + blush + smile
  [-0.095, 0.095].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
    eye.position.set(ex, 0.28, 0.245);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), whiteMat);
    glint.position.set(ex + 0.012, 0.295, 0.275);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), blushMat);
    cheek.scale.set(1.2, 0.65, 0.35);
    cheek.position.set(ex * 1.45, 0.21, 0.235);
    headPivot.add(eye, glint, cheek);
  });

  // Friendly animated mouth (moves cleanly while speaking, rests as a gentle smile when silent)
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.55 });
  const mouthMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.042, 4, 8), mouthMat);
  mouthMesh.rotation.z = Math.PI / 2;
  mouthMesh.position.set(0, 0.175, 0.264);
  mouthMesh.scale.set(1, 0.45, 0.65);
  headPivot.add(mouthMesh);

  // Base hair dome (skip for veiled Aceh female NPC; keep cleanly above forehead for others)
  const headdressStyle: NpcHeaddressStyle =
    stageAttirePreset?.headdressStyle ?? 'jawa_sanggul_blangkon';
  const isAcehFemaleVeil = headdressStyle === 'aceh_ulee_balang' && isFemale;
  if (!isAcehFemaleVeil) {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.292, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCap.position.set(0, 0.285, -0.025);
    hairCap.rotation.x = -0.32;
    headPivot.add(hairCap);
  }

  // Helper for rear hair bun (sanggul / konde)
  const addRearBun = (y = 0.26, z = -0.29, radius = 0.145) => {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), hairMat);
    bun.scale.set(1.12, 0.88, 0.9);
    bun.position.set(0, y, z);
    headPivot.add(bun);
    return bun;
  };

  // === STAGE-SPECIFIC TRADITIONAL HEADDRESSES (Pakaian Adat Kepala per Suku!) ===
  switch (headdressStyle) {
    case 'aceh_ulee_balang': {
      if (isFemale) {
        // Stage 1 Aceh Daro Baro: neat dark selendang/hijab veil with clean front+side face opening + golden Patam Dhoe!
        const veilMat = new THREE.MeshStandardMaterial({
          color: 0x111827,
          roughness: 0.65,
          side: THREE.DoubleSide,
        });
        const veilTop = new THREE.Mesh(
          new THREE.SphereGeometry(0.304, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
          veilMat
        );
        veilTop.position.set(0, 0.275, -0.025);
        veilTop.rotation.x = -0.28;

        const veilBack = new THREE.Mesh(
          new THREE.SphereGeometry(0.31, 18, 14, Math.PI * 0.88, Math.PI * 1.24, Math.PI * 0.14, Math.PI * 0.78),
          veilMat
        );
        veilBack.position.set(0, 0.26, -0.015);

        const veilDrape = new THREE.Mesh(
          new THREE.CylinderGeometry(0.282, 0.335, 0.34, 18, 1, true, Math.PI * 0.38, Math.PI * 1.24),
          veilMat
        );
        veilDrape.position.set(0, 0.06, -0.02);

        const veilNeck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.225, 0.14, 16),
          veilMat
        );
        veilNeck.position.set(0, -0.02, 0.0);

        const patamDhoe = new THREE.Mesh(
          new THREE.TorusGeometry(0.292, 0.028, 6, 18, Math.PI * 1.04),
          goldMat
        );
        patamDhoe.rotation.x = Math.PI / 2 - 0.18;
        patamDhoe.rotation.z = -Math.PI * 0.02;
        patamDhoe.position.set(0, 0.435, 0.025);
        const patamCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), goldMat);
        patamCrest.position.set(0, 0.475, 0.275);
        headPivot.add(veilTop, veilBack, veilDrape, veilNeck, patamDhoe, patamCrest);
      } else {
        // Stage 1 Aceh Linto Baro: Kupiah Meukeutop with wrapped songket Tengkulok band & golden crest
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.3, 16), crimsonMat);
        cap.position.y = 0.55;
        const greenBand = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.255, 0.075, 16),
          new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.55 })
        );
        greenBand.position.y = 0.57;
        const tengkulok = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.045, 8, 18), bottomMat);
        tengkulok.rotation.x = Math.PI / 2;
        tengkulok.position.y = 0.44;
        const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), goldMat);
        crest.position.set(0, 0.48, 0.285);
        headPivot.add(cap, greenBand, tengkulok, crest);
      }
      break;
    }

    case 'batak_sortali': {
      // Stage 2 Batak Toba: Sortali (red-gold beaded headband) for female & Talitali Ulos folded wrap for male
      const sortaliBand = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.044, 8, 20), crimsonMat);
      sortaliBand.rotation.x = Math.PI / 2;
      sortaliBand.position.y = 0.445;
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.292, 0.018, 6, 20), goldMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.position.y = 0.455;
      headPivot.add(sortaliBand, goldTrim);

      if (isFemale) {
        addRearBun(0.26, -0.29, 0.14);
        const frontOrnament = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.03), goldMat);
        frontOrnament.position.set(0, 0.46, 0.285);
        headPivot.add(frontOrnament);
      } else {
        // Folded Talitali / Bulang-bulang Ulos crown wrap
        const wrapTop = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.14, 16), bottomMat);
        wrapTop.position.y = 0.52;
        const sideFold = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 6), bottomMat);
        sideFold.position.set(0.2, 0.56, 0.06);
        sideFold.rotation.z = -0.45;
        headPivot.add(wrapTop, sideFold);
      }
      break;
    }

    case 'minang_tingkuluak_saluak': {
      if (isFemale) {
        // Stage 3 Minangkabau: Iconic curved Tingkuluak Tanduk (Buffalo-Horn Headdress)
        const hornCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.56, 0.66, 0),
          new THREE.Vector3(-0.26, 0.48, 0.04),
          new THREE.Vector3(0, 0.44, 0.06),
          new THREE.Vector3(0.26, 0.48, 0.04),
          new THREE.Vector3(0.56, 0.66, 0),
        ]);
        const tingkuluak = new THREE.Mesh(
          new THREE.TubeGeometry(hornCurve, 20, 0.085, 8, false),
          new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.45 })
        );
        const goldBand = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.03, 6, 18), goldMat);
        goldBand.rotation.x = Math.PI / 2;
        goldBand.position.y = 0.46;
        headPivot.add(tingkuluak, goldBand);
      } else {
        // Stage 3 Minangkabau Penghulu: Saluak / Deta folded dark songket cap
        const saluak = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.285, 0.2, 16),
          new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 })
        );
        saluak.position.y = 0.49;
        saluak.rotation.z = 0.12;
        const goldFold = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 18), goldMat);
        goldFold.rotation.x = Math.PI / 2;
        goldFold.position.y = 0.45;
        headPivot.add(saluak, goldFold);
      }
      break;
    }

    case 'palembang_aesan_tanjak': {
      if (isFemale) {
        // Stage 4 Palembang: Sparkling golden Mahkota Aesan Gede (tiered sunburst crown)
        addRearBun(0.25, -0.28, 0.14);
        const crownBase = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.038, 8, 20), goldMat);
        crownBase.rotation.x = Math.PI / 2;
        crownBase.position.y = 0.445;
        const crownDome = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.16, 14), goldMat);
        crownDome.position.y = 0.53;
        headPivot.add(crownBase, crownDome);
        for (let i = -2; i <= 2; i++) {
          const ray = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.24, 6), goldMat);
          ray.position.set(i * 0.095, 0.67 - Math.abs(i) * 0.025, 0.05);
          ray.rotation.z = -i * 0.24;
          headPivot.add(ray);
        }
      } else {
        // Stage 4 Palembang: Tanjak Songket (sculpted triangular folded royal cloth)
        const tanjakBase = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 18), bottomMat);
        tanjakBase.rotation.x = Math.PI / 2;
        tanjakBase.position.y = 0.445;
        const tanjakPeak = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 4), bottomMat);
        tanjakPeak.position.set(0.04, 0.62, 0.02);
        tanjakPeak.rotation.y = Math.PI / 4;
        tanjakPeak.rotation.z = -0.18;
        const goldPin = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), goldMat);
        goldPin.position.set(0, 0.48, 0.28);
        headPivot.add(tanjakBase, tanjakPeak, goldPin);
      }
      break;
    }

    case 'betawi_encim_peci': {
      if (isFemale) {
        // Stage 5 Betawi: Sanggul + Selendang kepala ringan + hiasan bunga cerah
        addRearBun(0.26, -0.29, 0.145);
        const selendangBand = new THREE.Mesh(
          new THREE.TorusGeometry(0.285, 0.032, 6, 18, Math.PI * 1.15),
          new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.55 })
        );
        selendangBand.rotation.x = Math.PI / 2 - 0.16;
        selendangBand.position.set(0, 0.44, -0.02);
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), goldMat);
        flower.position.set(0.16, 0.38, -0.22);
        headPivot.add(selendangBand, flower);
      } else {
        // Stage 5 Betawi: Classic Black Velvet Peci Betawi
        const peciMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 });
        const peci = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.275, 0.22, 18), peciMat);
        peci.scale.set(0.92, 1, 1.1);
        peci.position.set(0, 0.49, 0);
        headPivot.add(peci);
      }
      break;
    }

    case 'sunda_melati_iket': {
      if (isFemale) {
        // Stage 5 Sunda: Sanggul rapi + ronce Melati putih Sunda (white jasmine garland)
        addRearBun(0.26, -0.29, 0.15);
        const melatiCurve = new THREE.TorusGeometry(0.285, 0.024, 6, 18, Math.PI);
        const melatiBand = new THREE.Mesh(melatiCurve, whiteMat);
        melatiBand.rotation.x = Math.PI / 2 - 0.14;
        melatiBand.position.set(0, 0.43, 0.01);
        headPivot.add(melatiBand);
        for (let m = 0; m < 4; m++) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), whiteMat);
          bead.position.set(0.22, 0.26 - m * 0.065, -0.14);
          headPivot.add(bead);
        }
      } else {
        // Stage 5 Sunda: Iket Kepala Sunda (batik wrapped headband with side fold)
        const iketBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.048, 8, 18), bottomMat);
        iketBand.rotation.x = Math.PI / 2;
        iketBand.position.y = 0.445;
        const iketTop = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 6), bottomMat);
        iketTop.position.set(0, 0.55, 0.16);
        iketTop.rotation.x = 0.3;
        headPivot.add(iketBand, iketTop);
      }
      break;
    }

    case 'jawa_sanggul_blangkon': {
      if (isFemale) {
        // Stage 6 Yogyakarta: Sanggul Jawa + Cunduk Mentul emas + ronce Melati
        addRearBun(0.26, -0.3, 0.16);
        [-0.12, 0, 0.12].forEach((px) => {
          const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), goldMat);
          pin.position.set(px, 0.56, -0.05);
          pin.rotation.z = -px * 1.4;
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), goldMat);
          orb.position.set(px * 1.3, 0.68, -0.05);
          headPivot.add(pin, orb);
        });
      } else {
        // Stage 6 Yogyakarta: Blangkon Yogyakarta with batik dome & rear mondolan knot
        const blangkon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.27, 0.29, 0.18, 16),
          bottomMat
        );
        blangkon.position.y = 0.45;
        const mondolan = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bottomMat);
        mondolan.position.set(0, 0.38, -0.28);
        headPivot.add(blangkon, mondolan);
      }
      break;
    }

    case 'madura_rancongan_odheng': {
      if (isFemale) {
        // Stage 7 Madura: Sanggul rapi dengan tusuk konde & bunga emas Madura
        addRearBun(0.27, -0.29, 0.15);
        const sisir = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.075, 0.03), goldMat);
        sisir.position.set(0, 0.44, -0.22);
        const floral = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), crimsonMat);
        floral.position.set(0.14, 0.36, -0.24);
        headPivot.add(sisir, floral);
      } else {
        // Stage 7 Madura: Odheng Madura (triangular upright red-gold batik headband)
        const odhengRim = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.048, 8, 18), bottomMat);
        odhengRim.rotation.x = Math.PI / 2;
        odhengRim.position.y = 0.445;
        const odhengWing = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.28, 3), bottomMat);
        odhengWing.position.set(0, 0.58, 0.12);
        odhengWing.rotation.x = 0.16;
        headPivot.add(odhengRim, odhengWing);
      }
      break;
    }

    case 'bali_gelungan_udeng': {
      if (isFemale) {
        // Stage 8 Bali: Golden Gelungan floral ornament + white Frangipani (Kamboja)
        addRearBun(0.26, -0.29, 0.145);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 10), goldMat);
        crown.position.y = 0.63;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.032, 6, 18), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.455;
        const kamboja = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), whiteMat);
        kamboja.position.set(0.24, 0.36, 0.04);
        headPivot.add(crown, rim, kamboja);
      } else {
        // Stage 8 Bali: Knotted White Udeng Bali
        const udeng = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.055, 8, 18), whiteMat);
        udeng.rotation.x = Math.PI / 2;
        udeng.position.y = 0.445;
        const knot = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), whiteMat);
        knot.position.set(0, 0.56, 0.24);
        knot.rotation.x = 0.25;
        headPivot.add(udeng, knot);
      }
      break;
    }

    case 'sasak_bunga_sapuk': {
      if (isFemale) {
        // Stage 9 Sasak Lombok: Sleek rear bun + delicate Sasak gold floral pin (distinct from Bali Gelungan)
        addRearBun(0.25, -0.3, 0.15);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 6, 18), goldMat);
        band.rotation.x = Math.PI / 2;
        band.position.y = 0.44;
        const bunga = new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), goldMat);
        bunga.position.set(0.18, 0.38, -0.18);
        headPivot.add(band, bunga);
      } else {
        // Stage 9 Sasak Lombok: Sapuk (woven songket/batik headband with neat front-side tuck)
        const sapuk = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.05, 8, 18), bottomMat);
        sapuk.rotation.x = Math.PI / 2;
        sapuk.position.y = 0.45;
        const sapukFold = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.05), bottomMat);
        sapukFold.position.set(0.18, 0.53, 0.16);
        sapukFold.rotation.z = -0.3;
        headPivot.add(sapuk, sapukFold);
      }
      break;
    }

    case 'ntt_tiilangga': {
      const strawMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.78 });
      if (isFemale) {
        // Stage 10 NTT: Crescent forehead ornament + mini woven Ti'i Langga / hair bun (NO Bali crown!)
        addRearBun(0.26, -0.29, 0.145);
        const crescent = new THREE.Mesh(
          new THREE.TorusGeometry(0.18, 0.026, 6, 16, Math.PI),
          goldMat
        );
        crescent.rotation.z = Math.PI;
        crescent.position.set(0, 0.54, 0.14);
        const tenunBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 18), bottomMat);
        tenunBand.rotation.x = Math.PI / 2;
        tenunBand.position.y = 0.445;
        headPivot.add(crescent, tenunBand);
      } else {
        // Stage 10 NTT Rote: Wide-brimmed woven lontar Topi Ti'i Langga with protruding spire
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.06, 18), strawMat);
        brim.position.y = 0.46;
        const dome = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.28, 14), strawMat);
        dome.position.y = 0.62;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.46, 8), strawMat);
        spike.position.set(0.08, 0.76, 0.22);
        spike.rotation.x = 0.35;
        headPivot.add(brim, dome, spike);
      }
      break;
    }

    case 'dayak_kalbar_enggang': {
      // Stage 11 Dayak Kalbar: Beaded headband + white-and-black Enggang (hornbill) feathers
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.042, 8, 18), bottomMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.445;
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.016, 6, 18), goldMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.position.y = 0.455;
      headPivot.add(band, goldTrim);

      const featherCount = isFemale ? 3 : 5;
      for (let f = 0; f < featherCount; f++) {
        const t = (f / (featherCount - 1)) * 2 - 1;
        const feather = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.46, 0.015), whiteMat);
        feather.position.set(t * 0.2, 0.68, -0.05);
        feather.rotation.z = -t * 0.46;
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.12, 0.018), darkMat);
        tip.position.y = 0.16;
        feather.add(tip);
        headPivot.add(feather);
      }
      break;
    }

    case 'banjar_baamar_laung': {
      // Stage 12 Banjar (Kalimantan Selatan): NO Dayak hornbill feathers!
      if (isFemale) {
        // Mahkota Amar Galung Pancar Matahari (golden sunburst crown)
        addRearBun(0.26, -0.29, 0.145);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 8, 18), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.45;
        const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), crimsonMat);
        centerGem.position.set(0, 0.5, 0.28);
        headPivot.add(rim, centerGem);
        for (let r = -3; r <= 3; r++) {
          const sunRay = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.22, 5), goldMat);
          sunRay.position.set(r * 0.075, 0.64 - Math.abs(r) * 0.022, 0.04);
          sunRay.rotation.z = -r * 0.22;
          headPivot.add(sunRay);
        }
      } else {
        // Laung Banjar (folded golden-maroon triangular headband)
        const laungBase = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.048, 8, 18), goldMat);
        laungBase.rotation.x = Math.PI / 2;
        laungBase.position.y = 0.45;
        const laungCrest = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.3, 4), goldMat);
        laungCrest.position.set(0, 0.6, 0.06);
        laungCrest.rotation.y = Math.PI / 4;
        headPivot.add(laungBase, laungCrest);
      }
      break;
    }

    case 'kenyah_daa_lavung': {
      // Stage 13 Dayak Kenyah (Kaltim): Lavung cylindrical beaded cap (male) / Da'a beaded headband (female)
      if (isFemale) {
        const daa = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.285, 0.11, 18), bottomMat);
        daa.position.y = 0.46;
        const daaBead = new THREE.Mesh(new THREE.TorusGeometry(0.288, 0.018, 6, 18), goldMat);
        daaBead.rotation.x = Math.PI / 2;
        daaBead.position.y = 0.46;
        headPivot.add(daa, daaBead);
        [-0.1, 0, 0.1].forEach((fx) => {
          const plume = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.38, 0.014), whiteMat);
          plume.position.set(fx, 0.66, -0.06);
          plume.rotation.z = -fx * 1.6;
          headPivot.add(plume);
        });
      } else {
        const lavung = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.275, 0.2, 16), bottomMat);
        lavung.position.y = 0.51;
        const lavungRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 18), goldMat);
        lavungRim.rotation.x = Math.PI / 2;
        lavungRim.position.y = 0.44;
        headPivot.add(lavung, lavungRim);
        [-0.12, 0.12].forEach((fx) => {
          const plume = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.44, 0.014), whiteMat);
          plume.position.set(fx, 0.72, -0.05);
          plume.rotation.z = -fx * 1.4;
          const tip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.016), darkMat);
          tip.position.y = 0.16;
          plume.add(tip);
          headPivot.add(plume);
        });
      }
      break;
    }

    case 'bugis_bando_recca': {
      if (isFemale) {
        // Stage 14 Bugis-Makassar: Sanggul + Bando Emas
        addRearBun(0.28, -0.28, 0.15);
        const tiara = new THREE.Mesh(
          new THREE.TorusGeometry(0.28, 0.035, 8, 18, Math.PI),
          goldMat
        );
        tiara.position.set(0, 0.34, 0.04);
        headPivot.add(tiara);
      } else {
        // Stage 14 Bugis-Makassar: Golden woven Songkok Recca (To Bone)
        const recca = new THREE.Mesh(
          new THREE.CylinderGeometry(0.25, 0.27, 0.22, 16),
          new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.35, metalness: 0.55 })
        );
        recca.position.y = 0.5;
        const blackRim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.268, 0.275, 0.06, 16),
          new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 })
        );
        blackRim.position.y = 0.42;
        headPivot.add(recca, blackRim);
      }
      break;
    }

    case 'toraja_saqpi_passapu': {
      if (isFemale) {
        // Stage 15 Toraja: Beaded Saqpi' forehead band + neat bun
        addRearBun(0.27, -0.29, 0.145);
        const saqpi = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.038, 8, 18), crimsonMat);
        saqpi.rotation.x = Math.PI / 2;
        saqpi.position.y = 0.45;
        const goldBeads = new THREE.Mesh(new THREE.TorusGeometry(0.292, 0.018, 6, 18), goldMat);
        goldBeads.rotation.x = Math.PI / 2;
        goldBeads.position.y = 0.46;
        headPivot.add(saqpi, goldBeads);
      } else {
        // Stage 15 Toraja: Passapu (red-gold folded cloth headband with upright side wings)
        const passapu = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.046, 8, 18), crimsonMat);
        passapu.rotation.x = Math.PI / 2;
        passapu.position.y = 0.45;
        const leftWing = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), crimsonMat);
        leftWing.position.set(-0.22, 0.55, 0.04);
        leftWing.rotation.z = 0.52;
        const rightWing = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), crimsonMat);
        rightWing.position.set(0.22, 0.55, 0.04);
        rightWing.rotation.z = -0.52;
        const centerGold = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), goldMat);
        centerGold.position.set(0, 0.48, 0.285);
        headPivot.add(passapu, leftWing, rightWing, centerGold);
      }
      break;
    }

    case 'minahasa_manguni_porong': {
      if (isFemale) {
        // Stage 16 Minahasa: Golden Manguni diadem + sanggul
        addRearBun(0.27, -0.28, 0.14);
        const diadem = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 6, 18), goldMat);
        diadem.rotation.x = Math.PI / 2;
        diadem.position.y = 0.45;
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 5), goldMat);
        crest.position.set(0, 0.55, 0.22);
        headPivot.add(diadem, crest);
      } else {
        // Stage 16 Minahasa: Red-gold Porong headband with woven emblem
        const porong = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.045, 8, 18), crimsonMat);
        porong.rotation.x = Math.PI / 2;
        porong.position.y = 0.45;
        const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), goldMat);
        emblem.position.set(0, 0.5, 0.285);
        headPivot.add(porong, emblem);
      }
      break;
    }

    case 'maluku_sisir_destar': {
      if (isFemale) {
        // Stage 17 Maluku: Konde bun + golden Sisir Emas Maluku comb
        addRearBun(0.28, -0.28, 0.145);
        const comb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.085, 0.03), goldMat);
        comb.position.set(0, 0.43, -0.22);
        headPivot.add(comb);
      } else {
        // Stage 17 Maluku: Red Destar Maluku folded headband
        const destar = new THREE.Mesh(new THREE.TorusGeometry(0.278, 0.048, 8, 18), crimsonMat);
        destar.rotation.x = Math.PI / 2;
        destar.position.y = 0.445;
        const knot = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 6), crimsonMat);
        knot.position.set(0.18, 0.52, 0.12);
        knot.rotation.z = -0.35;
        headPivot.add(destar, knot);
      }
      break;
    }

    case 'papua_raja_ampat': {
      // Stage 18 Raja Ampat: Woven sago headband + replica golden Cenderawasih feather fan
      const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.042, 8, 18), sashMat);
      crownBand.rotation.x = Math.PI / 2;
      crownBand.position.y = 0.445;
      headPivot.add(crownBand);
      const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
      for (let f = 0; f < 7; f++) {
        const t = (f / 6) * 2 - 1;
        const plume = new THREE.Mesh(
          new THREE.ConeGeometry(0.042, 0.4, 6),
          f % 2 === 0 ? goldMat : orangeMat
        );
        plume.position.set(t * 0.25, 0.63, -0.02);
        plume.rotation.z = -t * 0.6;
        headPivot.add(plume);
      }
      break;
    }

    case 'papua_baliem': {
      // Stage 19 Lembah Baliem: Highland woven fiber headband + modest highland crest (distinct from coastal Cenderawasih)
      const fiberMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 });
      const headBand = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.046, 8, 18), fiberMat);
      headBand.rotation.x = Math.PI / 2;
      headBand.position.y = 0.45;
      const beadTrim = new THREE.Mesh(new THREE.TorusGeometry(0.292, 0.018, 6, 18), whiteMat);
      beadTrim.rotation.x = Math.PI / 2;
      beadTrim.position.y = 0.455;
      headPivot.add(headBand, beadTrim);
      [-0.08, 0, 0.08].forEach((px) => {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.26, 6), whiteMat);
        tuft.position.set(px, 0.6, -0.04);
        tuft.rotation.z = -px * 2.2;
        headPivot.add(tuft);
      });
      break;
    }

    case 'papua_asmat': {
      // Stage 20 Asmat & Marind: Tri-color (red, white, black) woven headband with carved-style plumes
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.284, 0.045, 8, 18), crimsonMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.45;
      const whiteTrim = new THREE.Mesh(new THREE.TorusGeometry(0.292, 0.018, 6, 18), whiteMat);
      whiteTrim.rotation.x = Math.PI / 2;
      whiteTrim.position.y = 0.46;
      headPivot.add(band, whiteTrim);
      for (let f = -2; f <= 2; f++) {
        const plumeMat = f % 2 === 0 ? whiteMat : darkMat;
        const plume = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.34, 6), plumeMat);
        plume.position.set(f * 0.11, 0.62, -0.03);
        plume.rotation.z = -f * 0.28;
        headPivot.add(plume);
      }
      break;
    }
  }

  // 6. Floating Cultural Guide Crystal Beacon above headdress
  const crystalHex = isFemale ? 0xf59e0b : 0x34d399;
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({
      color: crystalHex,
      emissive: crystalHex,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    })
  );
  crystal.position.y = 2.85;
  group.add(crystal);

  return { group, bodyGroup, headPivot, leftArm, rightArm, leftLeg, rightLeg, mouthMesh, crystal };
}

/**
 * Smoothly animates a 3D Traditional Attire NPC across 8 cultural gestures
 * plus audio-synced mouth movement (moves only while speaking, rests cleanly when silent).
 */
export function animateTraditionalNpc3D(
  rig: TraditionalNpc3DRig,
  elapsed: number,
  isTalking = false,
  gesture?: GuideGesture
) {
  const effectiveGesture: GuideGesture = gesture ?? (isTalking ? 'menjelaskan' : 'diam');

  // Reset secondary rotations smoothly
  rig.bodyGroup.rotation.x = 0;
  rig.bodyGroup.rotation.z = 0;
  rig.leftArm.rotation.y = 0;
  rig.rightArm.rotation.y = 0;
  rig.leftLeg.rotation.x = 0;
  rig.rightLeg.rotation.x = 0;

  const breathe = Math.sin(elapsed * 2.4) * 0.022;
  rig.bodyGroup.position.y = Math.max(0, breathe);

  switch (effectiveGesture) {
    case 'berjalan': {
      const stride = Math.sin(elapsed * 7.8);
      rig.bodyGroup.position.y = Math.abs(stride) * 0.08;
      rig.bodyGroup.rotation.z = stride * 0.045;
      rig.leftLeg.rotation.x = stride * 0.42;
      rig.rightLeg.rotation.x = -stride * 0.42;
      rig.leftArm.rotation.x = -stride * 0.48;
      rig.rightArm.rotation.x = stride * 0.48;
      rig.leftArm.rotation.z = 0.14;
      rig.rightArm.rotation.z = -0.14;
      rig.headPivot.rotation.x = 0.04 + Math.abs(stride) * 0.04;
      rig.headPivot.rotation.y = Math.sin(elapsed * 2.2) * 0.06;
      break;
    }

    case 'melambai': {
      // Friendly raised right-hand wave!
      rig.headPivot.rotation.x = Math.sin(elapsed * 2.8) * 0.06;
      rig.headPivot.rotation.y = Math.sin(elapsed * 2.1) * 0.1;
      rig.rightArm.rotation.z = -2.35 + Math.sin(elapsed * 8.5) * 0.34;
      rig.rightArm.rotation.x = -0.22;
      rig.leftArm.rotation.z = 0.22;
      rig.leftArm.rotation.x = -0.06;
      break;
    }

    case 'menunjuk': {
      // Extended right arm pointing clearly toward the architectural detail
      rig.bodyGroup.rotation.z = -0.04;
      rig.headPivot.rotation.x = -0.04;
      rig.headPivot.rotation.y = -0.22 + Math.sin(elapsed * 2.4) * 0.08;
      rig.rightArm.rotation.z = -1.18 + Math.sin(elapsed * 3.8) * 0.07;
      rig.rightArm.rotation.x = -0.68;
      rig.leftArm.rotation.z = 0.22;
      rig.leftArm.rotation.x = -0.18;
      break;
    }

    case 'menjelaskan': {
      // Warm storytelling open-hand gestures
      rig.headPivot.rotation.x = Math.sin(elapsed * 4.4) * 0.08;
      rig.headPivot.rotation.y = Math.sin(elapsed * 2.4) * 0.12;
      rig.rightArm.rotation.z = -0.68 + Math.sin(elapsed * 5.6) * 0.22;
      rig.rightArm.rotation.x = -0.42 + Math.cos(elapsed * 4.2) * 0.14;
      rig.leftArm.rotation.z = 0.56 + Math.cos(elapsed * 5.0) * 0.18;
      rig.leftArm.rotation.x = -0.36 + Math.sin(elapsed * 4.0) * 0.12;
      break;
    }

    case 'mengangguk': {
      // Warm affirming head nod with hands gently folded near waist
      rig.headPivot.rotation.x = 0.12 + Math.sin(elapsed * 6.2) * 0.16;
      rig.headPivot.rotation.y = Math.sin(elapsed * 1.6) * 0.05;
      rig.rightArm.rotation.z = -0.36;
      rig.rightArm.rotation.x = -0.45;
      rig.leftArm.rotation.z = 0.36;
      rig.leftArm.rotation.x = -0.45;
      break;
    }

    case 'tertawa': {
      // Joyful gentle laugh bounce & cheerful shoulders
      const bounce = Math.abs(Math.sin(elapsed * 9.0));
      rig.bodyGroup.position.y = bounce * 0.06;
      rig.headPivot.rotation.x = -0.06 + Math.sin(elapsed * 9.0) * 0.1;
      rig.headPivot.rotation.y = Math.sin(elapsed * 4.2) * 0.09;
      rig.rightArm.rotation.z = -0.58 - bounce * 0.18;
      rig.rightArm.rotation.x = -0.55;
      rig.leftArm.rotation.z = 0.58 + bounce * 0.18;
      rig.leftArm.rotation.x = -0.55;
      break;
    }

    case 'memberi_salam': {
      // Respectful Nusantara greeting: palms brought together at chest + gentle polite bow
      rig.bodyGroup.rotation.x = 0.1 + Math.sin(elapsed * 2.4) * 0.03;
      rig.headPivot.rotation.x = 0.14;
      rig.headPivot.rotation.y = 0;
      rig.rightArm.rotation.z = 0.42;
      rig.rightArm.rotation.x = -0.78;
      rig.leftArm.rotation.z = -0.42;
      rig.leftArm.rotation.x = -0.78;
      break;
    }

    case 'diam':
    default: {
      rig.headPivot.rotation.x = Math.sin(elapsed * 1.4) * 0.04;
      rig.headPivot.rotation.y = Math.sin(elapsed * 0.9) * 0.08;
      rig.rightArm.rotation.z = -0.18 + Math.sin(elapsed * 2.1) * 0.06;
      rig.rightArm.rotation.x = 0;
      rig.leftArm.rotation.z = 0.18 - Math.sin(elapsed * 2.1) * 0.06;
      rig.leftArm.rotation.x = 0;
      break;
    }
  }

  // Audio-synced mouth: opens rhythmically while voice plays, closes cleanly when voice ends
  if (isTalking) {
    const syllable = Math.abs(Math.sin(elapsed * 15.5) * 0.65 + Math.sin(elapsed * 23.0) * 0.35);
    rig.mouthMesh.scale.set(1.0 + syllable * 0.18, 0.55 + syllable * 1.55, 0.85);
  } else if (effectiveGesture === 'tertawa') {
    rig.mouthMesh.scale.set(1.18, 0.95, 0.8);
  } else {
    rig.mouthMesh.scale.set(1.0, 0.38, 0.65);
  }

  rig.crystal.rotation.y = elapsed * 2.3;
  rig.crystal.position.y = 2.85 + Math.sin(elapsed * 3.1) * 0.14;
}
