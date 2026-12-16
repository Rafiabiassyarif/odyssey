import type {
  BackGearId,
  CharacterCustomization,
  CustomizationItem,
  HairStyle,
  HeadgearId,
  WeaponId,
} from '../types/game';

export const SKIN_TONES = [
  { id: '#F7D7C4', name: 'Cerah Hangat' },
  { id: '#EBC09D', name: 'Kuning Langsat' },
  { id: '#D49B6A', name: 'Sawo Matang' },
  { id: '#A66E43', name: 'Cokelat Eksotis' },
];

export const HAIR_COLORS = [
  { id: '#1E2430', name: 'Hitam Malam' },
  { id: '#4A2C1D', name: 'Cokelat Kopi' },
  { id: '#8C3B2B', name: 'Merah Marun' },
  { id: '#1D4ED8', name: 'Biru Samudra' },
  { id: '#B45309', name: 'Keemasan' },
  { id: '#0F766E', name: 'Toska Laut' },
];

export const HAIR_STYLES: { id: HairStyle; name: string }[] = [
  { id: 'spiky', name: 'Petualang Runcing' },
  { id: 'neat', name: 'Rapi Pelajar' },
  { id: 'bob', name: 'Bob Ceria' },
  { id: 'ponytail', name: 'Kuncir Kuda' },
  { id: 'curly', name: 'Ikal Dinamis' },
  { id: 'twin', name: 'Kuncir Dua' },
];

export const HEADGEAR_ITEMS: CustomizationItem<HeadgearId>[] = [
  {
    id: 'none',
    name: 'Tanpa Topi',
    description: 'Tampil kasual dengan gaya rambut pilihanmu.',
    cost: 0,
  },
  {
    id: 'school_cap',
    name: 'Topi Sekolah Resmi',
    description: 'Topi merah SD atau biru SMP dengan lencana Tut Wuri.',
    cost: 0,
  },
  {
    id: 'straw_hat',
    name: 'Topi Jerami Pelaut',
    description: 'Topi jerami ikonik pembawa semangat penjelajah samudra.',
    cost: 80,
    bonusLabel: '+5% Skor Kuis',
  },
  {
    id: 'captain_bandana',
    name: 'Bandana Kapten',
    description: 'Ikat kepala merah-emas tanda keberanian menghadapi bos.',
    cost: 120,
    bonusLabel: '+5% Damage',
  },
  {
    id: 'smart_glasses',
    name: 'Kacamata Cendekia',
    description: 'Kacamata fokus untuk membaca soal dengan lebih teliti.',
    cost: 160,
    bonusLabel: '+2 Detik Waktu Kritis',
  },
  {
    id: 'explorer_headphones',
    name: 'Headphone Navigator',
    description: 'Gaya futuristik bagi pelajar pemecah rekor.',
    cost: 240,
    bonusLabel: '+8% Isi Gauge',
  },
  {
    id: 'scholar_crown',
    name: 'Mahkota Bintang Nusantara',
    description: 'Mahkota emas eksklusif sang juara 20 pulau.',
    cost: 420,
    bonusLabel: '+10% Damage',
  },
];

export const BACK_GEAR_ITEMS: CustomizationItem<BackGearId>[] = [
  {
    id: 'school_bag',
    name: 'Ransel Sekolah',
    description: 'Tas ransel harian tempat menyimpan buku catatan.',
    cost: 0,
  },
  {
    id: 'explorer_pack',
    name: 'Tas Ekspedisi Peta',
    description: 'Dilengkapi gulungan peta kuno dan kompas petualang.',
    cost: 90,
  },
  {
    id: 'wind_scarf',
    name: 'Syal Angin Samudra',
    description: 'Syal panjang berkibar saat melancarkan jurus serangan.',
    cost: 150,
  },
  {
    id: 'ocean_cape',
    name: 'Jubah Kapten Samudra',
    description: 'Jubah gagah berkancing emas ala laksamana muda.',
    cost: 220,
  },
  {
    id: 'origami_wings',
    name: 'Sayap Kertas Origami',
    description: 'Sayap kreatif simbol imajinasi tanpa batas.',
    cost: 300,
  },
  {
    id: 'gold_mantle',
    name: 'Mantel Emas Cakrawala',
    description: 'Mantel legendaris pelindung pelaut dari ujung timur Nusantara.',
    cost: 460,
  },
];

export const WEAPON_ITEMS: CustomizationItem<WeaponId>[] = [
  {
    id: 'wooden_ruler',
    name: 'Pedang Penggaris Kayu',
    description: 'Senjata awal sederhana namun akurat menghalau musuh.',
    cost: 0,
    bonusLabel: 'ATK Dasar',
  },
  {
    id: 'compass_pen',
    name: 'Pena Kompas Emas',
    description: 'Pena berujung kompas yang memancarkan kilatan cahaya.',
    cost: 100,
    bonusLabel: '+6% ATK',
  },
  {
    id: 'knowledge_tome',
    name: 'Kitab Ilmu Bercahaya',
    description: 'Buku ensiklopedia ajaib pemanggil energi logika.',
    cost: 180,
    bonusLabel: '+10% ATK',
  },
  {
    id: 'light_bow',
    name: 'Busur Cahaya Fokus',
    description: 'Melepaskan panah ketepatan berkecepatan tinggi.',
    cost: 260,
    bonusLabel: '+14% ATK',
  },
  {
    id: 'star_staff',
    name: 'Tongkat Bintang Akademi',
    description: 'Tongkat berkristal biru peninggalan pelaut Nusantara.',
    cost: 350,
    bonusLabel: '+18% ATK',
  },
  {
    id: 'nusantara_blade',
    name: 'Pedang Cakrawala Emas',
    description: 'Senjata pamungkas sang penakluk 20 Bos Nusantara.',
    cost: 520,
    bonusLabel: '+24% ATK',
  },
];

export const DEFAULT_CUSTOMIZATION: CharacterCustomization = {
  bodyStyle: 'putra',
  skinTone: '#EBC09D',
  hairStyle: 'spiky',
  hairColor: '#1E2430',
  headgear: 'none',
  backGear: 'school_bag',
  weapon: 'wooden_ruler',
};

export const STARTER_UNLOCKED_ITEMS: string[] = [
  'headgear:none',
  'headgear:school_cap',
  'backGear:school_bag',
  'weapon:wooden_ruler',
];

export function getWeaponBonusMultiplier(weaponId: WeaponId): number {
  switch (weaponId) {
    case 'compass_pen':
      return 1.06;
    case 'knowledge_tome':
      return 1.1;
    case 'light_bow':
      return 1.14;
    case 'star_staff':
      return 1.18;
    case 'nusantara_blade':
      return 1.24;
    default:
      return 1.0;
  }
}

export function getHeadgearDamageBonus(headgearId: HeadgearId): number {
  if (headgearId === 'captain_bandana') return 1.05;
  if (headgearId === 'scholar_crown') return 1.1;
  return 1.0;
}
