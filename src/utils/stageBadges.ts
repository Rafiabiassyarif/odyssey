/**
 * Kid-friendly visual identity for each of the 20 stages: a big emoji "stamp",
 * a short name that fits on a sticker card, and the island accent colour.
 */
export interface StageBadge {
  emoji: string;
  shortName: string;
}

export const STAGE_BADGES: Record<number, StageBadge> = {
  1: { emoji: '🕌', shortName: 'Banda Aceh' },
  2: { emoji: '🏞️', shortName: 'Danau Toba' },
  3: { emoji: '🏠', shortName: 'Ranah Minang' },
  4: { emoji: '🌉', shortName: 'Sungai Musi' },
  5: { emoji: '⚓', shortName: 'Sunda Kelapa' },
  6: { emoji: '🛕', shortName: 'Yogyakarta' },
  7: { emoji: '🌋', shortName: 'Gunung Bromo' },
  8: { emoji: '🌺', shortName: 'Bali' },
  9: { emoji: '⛰️', shortName: 'Lombok' },
  10: { emoji: '🦎', shortName: 'Komodo' },
  11: { emoji: '🛶', shortName: 'Sungai Kapuas' },
  12: { emoji: '🍌', shortName: 'Pasar Terapung' },
  13: { emoji: '🐬', shortName: 'Mahakam' },
  14: { emoji: '⛵', shortName: 'Makassar' },
  15: { emoji: '🐃', shortName: 'Tana Toraja' },
  16: { emoji: '🐠', shortName: 'Bunaken' },
  17: { emoji: '🌶️', shortName: 'Ambon & Ternate' },
  18: { emoji: '🏝️', shortName: 'Raja Ampat' },
  19: { emoji: '🏔️', shortName: 'Lembah Baliem' },
  20: { emoji: '🦘', shortName: 'Merauke' },
};

export interface IslandStyle {
  /** Short label for chips, e.g. "Sumatra". */
  label: string;
  /** Solid accent colour (stamp circle / chip background). */
  color: string;
  /** Text colour that reads on `color`. */
  ink: string;
}

const ISLAND_STYLES: Record<string, IslandStyle> = {
  'Pulau Sumatra': { label: 'Sumatra', color: '#FF8A3D', ink: '#1A1240' },
  'Pulau Jawa': { label: 'Jawa', color: '#FF6B98', ink: '#1A1240' },
  'Bali & Nusa Tenggara': { label: 'Bali & NT', color: '#4CC9F0', ink: '#1A1240' },
  'Pulau Kalimantan': { label: 'Kalimantan', color: '#34D399', ink: '#1A1240' },
  'Pulau Sulawesi': { label: 'Sulawesi', color: '#B79CFF', ink: '#1A1240' },
  'Maluku & Papua': { label: 'Maluku & Papua', color: '#FFC93C', ink: '#1A1240' },
};

export const getStageBadge = (level: number, fallbackName = ''): StageBadge =>
  STAGE_BADGES[level] ?? { emoji: '📍', shortName: fallbackName.split(/[,—]/)[0].trim() };

export const getIslandStyle = (regionName: string): IslandStyle =>
  ISLAND_STYLES[regionName] ?? { label: regionName.replace(/^Pulau\s+/, ''), color: '#FFC93C', ink: '#1A1240' };
