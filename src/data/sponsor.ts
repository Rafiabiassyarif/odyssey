/**
 * Sponsor / iklan di peta jelajah 3D (mis. warung Le Minerale, baliho merek).
 * Diatur admin lewat tab "Sponsor" lalu disimpan server di DATA_DIR/sponsor.json.
 * File ini dipakai bersama oleh server (validasi) dan klien (render).
 */

export type SponsorJenis = 'warung' | 'baliho';

export interface SponsorDef {
  /** sp_xxxxxx — dibuat otomatis */
  id: string;
  /** Nama merek, tampil di papan (maks 40 huruf) */
  nama: string;
  /** Kalimat pendek di bawah logo (boleh kosong, maks 60 huruf) */
  slogan: string;
  aktif: boolean;
  jenis: SponsorJenis;
  /** Warna utama merek, format #RRGGBB */
  warna: string;
  /** Nama file logo hasil unggah (kosong = papan teks saja) */
  logo: string;
  /** Indeks SPONSOR_SLOTS — lokasi di pulau */
  slot: number;
  /** Nomor stage tempat sponsor tampil. Kosong = semua stage. */
  stages: number[];
}

export interface SponsorData {
  version: 1;
  updatedAt: string;
  sponsors: SponsorDef[];
}

export const MAX_SPONSORS = 12;
export const MAX_SPONSOR_STAGE_NUMBER = 200;
export const SPONSOR_LOGO_FILE_RE = /^sp_[a-z0-9]{6,32}\.(png|jpg|webp)$/;
export const SPONSOR_LOGO_MAX_BYTES = 2 * 1024 * 1024;

export interface SponsorSlot {
  label: string;
  x: number;
  z: number;
}

/**
 * Lokasi pilihan. Posisi persis dicek lagi saat stage dibuka: kalau titik ini
 * menabrak bangunan atau keluar pulau, sponsor digeser ke titik aman terdekat.
 */
export const SPONSOR_SLOTS: ReadonlyArray<SponsorSlot> = [
  { label: 'Pantai titik awal (selatan)', x: -43, z: -10 },
  { label: 'Pantai titik awal (utara)', x: -42, z: 20 },
  { label: 'Jalur barat', x: -22, z: -22 },
  { label: 'Simpang tengah', x: -4, z: -8 },
  { label: 'Jalan menuju situs ikonik', x: 0, z: 18 },
  { label: 'Jalur timur', x: 20, z: -14 },
  { label: 'Depan gerbang bos', x: 34, z: -16 },
  { label: 'Taman timur', x: 30, z: 20 },
];

export const SPONSOR_JENIS_LABEL: Record<SponsorJenis, string> = {
  warung: 'Warung (kios + logo)',
  baliho: 'Baliho / papan iklan',
};

export function createEmptySponsorData(): SponsorData {
  return { version: 1, updatedAt: '', sponsors: [] };
}

export function newSponsorId(): string {
  const rand = Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  return `sp_${rand}`;
}

const cleanText = (v: unknown, max: number): string =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f\u007f<>]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max)
    : '';

const cleanColor = (v: unknown): string =>
  typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : '#1E88E5';

/** Membersihkan data dari server/admin. Entri rusak dibuang, bukan dilempar error. */
export function sanitizeSponsorData(raw: unknown): SponsorData {
  const out = createEmptySponsorData();
  if (!raw || typeof raw !== 'object') return out;
  const obj = raw as Record<string, unknown>;
  out.updatedAt = typeof obj.updatedAt === 'string' ? obj.updatedAt.slice(0, 40) : '';
  const list = Array.isArray(obj.sponsors) ? obj.sponsors : [];
  const seen = new Set<string>();
  for (const item of list) {
    if (out.sponsors.length >= MAX_SPONSORS) break;
    if (!item || typeof item !== 'object') continue;
    const s = item as Record<string, unknown>;
    const id = typeof s.id === 'string' && /^sp_[a-z0-9]{4,32}$/.test(s.id) ? s.id : '';
    if (!id || seen.has(id)) continue;
    const nama = cleanText(s.nama, 40);
    if (!nama) continue;
    seen.add(id);
    const slotNum = typeof s.slot === 'number' && Number.isFinite(s.slot) ? Math.round(s.slot) : 0;
    const stages = Array.isArray(s.stages)
      ? Array.from(
          new Set(
            s.stages
              .filter((n): n is number => typeof n === 'number' && Number.isInteger(n))
              .filter((n) => n >= 1 && n <= MAX_SPONSOR_STAGE_NUMBER)
          )
        ).sort((a, b) => a - b)
      : [];
    out.sponsors.push({
      id,
      nama,
      slogan: cleanText(s.slogan, 60),
      aktif: s.aktif !== false,
      jenis: s.jenis === 'baliho' ? 'baliho' : 'warung',
      warna: cleanColor(s.warna),
      logo: typeof s.logo === 'string' && SPONSOR_LOGO_FILE_RE.test(s.logo) ? s.logo : '',
      slot: Math.min(Math.max(slotNum, 0), SPONSOR_SLOTS.length - 1),
      stages,
    });
  }
  return out;
}

export function sponsorLogoUrl(file: string): string {
  return SPONSOR_LOGO_FILE_RE.test(file) ? `/api/sponsor-logo/${file}` : '';
}

/** Sponsor aktif untuk satu stage, sesuai urutan daftar admin. */
export function sponsorsForStage(data: SponsorData, stage: number): SponsorDef[] {
  return data.sponsors.filter((s) => s.aktif && (s.stages.length === 0 || s.stages.includes(stage)));
}
