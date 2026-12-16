import type { ConsumableItemId, PlayerInventory, PlayerUpgrades } from '../types/game';

export interface ShopConsumableItem {
  id: ConsumableItemId;
  name: string;
  shortTag: string;
  description: string;
  cost: number;
  kind: 'battle_consumable' | 'instant_exp' | 'permanent_upgrade';
  statType: 'HP' | 'SP' | 'EXP';
  value: number;
  accentClass: string;
}

export type SkillId =
  | 'basic_strike'
  | 'kilat_logika'
  | 'pusaran_nusantara'
  | 'perisai_pancasila'
  | 'hujan_meteor'
  | 'odyssey_finisher';

export interface CombatSkill {
  id: SkillId;
  name: string;
  subtitle: string;
  spCost: number;
  spGainOnHit: number;
  damageMultiplier: number;
  healHp: number;
  guardReduction: number; // 0..0.6 damage reduction on wrong answer
  timeLimitSec: number;
  vfxType: 'slash' | 'lightning' | 'vortex' | 'aegis' | 'meteor' | 'ultimate';
  vfxColorHex: number;
  badgeColor: string;
}

export const DEFAULT_INVENTORY: PlayerInventory = {
  hp_potion: 2,
  sp_elixir: 2,
  exp_scroll: 1,
};

export const DEFAULT_UPGRADES: PlayerUpgrades = {
  bonusMaxHp: 0,
  bonusMaxSp: 0,
};

export const SHOP_ITEMS: ShopConsumableItem[] = [
  {
    id: 'hp_potion',
    name: 'Ramuan HP Segar',
    shortTag: '+55 HP',
    description: 'Memulihkan +55 HP langsung saat bertarung melawan Bos tanpa menghabiskan giliran.',
    cost: 25,
    kind: 'battle_consumable',
    statType: 'HP',
    value: 55,
    accentClass: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/15',
  },
  {
    id: 'sp_elixir',
    name: 'Eliksir SP Fokus',
    shortTag: '+45 SP',
    description: 'Mengisi ulang +45 SP seketika agar kamu bisa langsung melancarkan Jurus Pamungkas.',
    cost: 30,
    kind: 'battle_consumable',
    statType: 'SP',
    value: 45,
    accentClass: 'text-sky-300 border-sky-400/35 bg-sky-500/15',
  },
  {
    id: 'exp_scroll',
    name: 'Jimat EXP 2×',
    shortTag: '2× EXP',
    description: 'Menggandakan perolehan EXP di pertarungan Bos (2× EXP) agar level karaktermu melesat cepat!',
    cost: 45,
    kind: 'battle_consumable',
    statType: 'EXP',
    value: 2,
    accentClass: 'text-amber-300 border-amber-400/35 bg-amber-500/15',
  },
  {
    id: 'hp_crystal',
    name: 'Kristal Vitalitas HP',
    shortTag: '+25 Max HP Permanen',
    description: 'Meningkatkan kapasitas Max HP karakter pelajarmu secara permanen sebesar +25 HP.',
    cost: 65,
    kind: 'permanent_upgrade',
    statType: 'HP',
    value: 25,
    accentClass: 'text-rose-300 border-rose-400/35 bg-rose-500/15',
  },
  {
    id: 'sp_gem',
    name: 'Permata Energi SP',
    shortTag: '+20 Max SP Permanen',
    description: 'Meningkatkan kapasitas Max SP karakter pelajarmu secara permanen sebesar +20 SP.',
    cost: 65,
    kind: 'permanent_upgrade',
    statType: 'SP',
    value: 20,
    accentClass: 'text-indigo-300 border-indigo-400/35 bg-indigo-500/15',
  },
  {
    id: 'exp_tome',
    name: 'Kitab Kebijaksanaan EXP',
    shortTag: '+250 EXP Instan',
    description: 'Langsung menambah +250 EXP untuk menaikkan Level Karakter (+HP, +SP, dan +ATK).',
    cost: 55,
    kind: 'instant_exp',
    statType: 'EXP',
    value: 250,
    accentClass: 'text-yellow-300 border-yellow-400/35 bg-yellow-500/15',
  },
];

export const COMBAT_SKILLS: CombatSkill[] = [
  {
    id: 'basic_strike',
    name: 'Tebasan Cerdas',
    subtitle: 'Serangan dasar · +20 SP saat benar',
    spCost: 0,
    spGainOnHit: 20,
    damageMultiplier: 1.0,
    healHp: 0,
    guardReduction: 0,
    timeLimitSec: 22,
    vfxType: 'slash',
    vfxColorHex: 0x38bdf8,
    badgeColor: 'sky',
  },
  {
    id: 'kilat_logika',
    name: 'Jurus Kilat Logika',
    subtitle: '1.55× DMG · Sabetan petir cepat',
    spCost: 20,
    spGainOnHit: 6,
    damageMultiplier: 1.55,
    healHp: 0,
    guardReduction: 0,
    timeLimitSec: 18,
    vfxType: 'lightning',
    vfxColorHex: 0x22d3ee,
    badgeColor: 'cyan',
  },
  {
    id: 'perisai_pancasila',
    name: 'Jurus Perisai Ilmu',
    subtitle: '0.8× DMG · Pulih +35 HP & Perisai 55%',
    spCost: 25,
    spGainOnHit: 10,
    damageMultiplier: 0.8,
    healHp: 35,
    guardReduction: 0.55,
    timeLimitSec: 20,
    vfxType: 'aegis',
    vfxColorHex: 0x34d399,
    badgeColor: 'emerald',
  },
  {
    id: 'pusaran_nusantara',
    name: 'Jurus Pusaran Nusantara',
    subtitle: '1.95× DMG · Topan api merah-emas',
    spCost: 35,
    spGainOnHit: 5,
    damageMultiplier: 1.95,
    healHp: 0,
    guardReduction: 0,
    timeLimitSec: 16,
    vfxType: 'vortex',
    vfxColorHex: 0xf97316,
    badgeColor: 'orange',
  },
  {
    id: 'hujan_meteor',
    name: 'Jurus Hujan Meteor',
    subtitle: '2.35× DMG · Hujan bintang galaksi',
    spCost: 50,
    spGainOnHit: 0,
    damageMultiplier: 2.35,
    healHp: 0,
    guardReduction: 0,
    timeLimitSec: 15,
    vfxType: 'meteor',
    vfxColorHex: 0xa855f7,
    badgeColor: 'purple',
  },
  {
    id: 'odyssey_finisher',
    name: 'Odyssey Nusantara Finisher',
    subtitle: '3.0× DMG · Jurus Pamungkas Sinar Emas!',
    spCost: 75,
    spGainOnHit: 0,
    damageMultiplier: 3.0,
    healHp: 15,
    guardReduction: 0,
    timeLimitSec: 16,
    vfxType: 'ultimate',
    vfxColorHex: 0xfacc15,
    badgeColor: 'amber',
  },
];

export interface HeroDerivedStats {
  heroLevel: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  xpPercent: number;
  maxHp: number;
  maxSp: number;
  atkBonusPercent: number;
}

/**
 * Computes Hero RPG Level, EXP progress bar, Max HP, Max SP, and ATK bonus from total XP + permanent upgrades.
 */
export function getHeroStats(
  xp: number,
  upgrades?: PlayerUpgrades,
  stageLevel = 1
): HeroDerivedStats {
  const safeXp = Math.max(0, xp || 0);
  // Progressive XP curve: Lv1->2 needs 200, Lv2->3 needs 280, etc.
  let level = 1;
  let remaining = safeXp;
  let req = 200;
  while (remaining >= req && level < 50) {
    remaining -= req;
    level += 1;
    req = 200 + (level - 1) * 80;
  }

  const bonusHp = upgrades?.bonusMaxHp ?? 0;
  const bonusSp = upgrades?.bonusMaxSp ?? 0;

  return {
    heroLevel: level,
    xpIntoLevel: remaining,
    xpForNextLevel: req,
    xpPercent: Math.min(100, Math.round((remaining / req) * 100)),
    maxHp: 110 + (level - 1) * 12 + Math.floor((stageLevel - 1) * 3) + bonusHp,
    maxSp: 80 + (level - 1) * 8 + bonusSp,
    atkBonusPercent: (level - 1) * 4,
  };
}
