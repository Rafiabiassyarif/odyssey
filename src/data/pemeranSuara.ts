/**
 * Daftar Pemeran Suara — Sumber Kebenaran Tunggal (Single Source of Truth)
 *
 * Seluruh karakter di Odyssey Pelajar Nusantara didaftarkan secara eksplisit
 * dengan jenis kelamin, peran, usia, kode suara Supertonic (M1-M5 / F1-F5),
 * dan kecepatan baca default.
 *
 * Aturan konsistensi:
 * 1. Jenis kelamin SELALU ditulis tegas — tidak pernah menebak dari nama.
 * 2. Karakter yang tampil dalam satu adegan memakai kode suara yang berbeda:
 *    - Pemain Putra (Bima/Raka): M3 | Pemain Putri (Laras/Alya/Kirana/Nisa): F3
 *    - Narator (Tambo Nusantara): F2
 *    - Bos laki-laki: M4 / M5 | Bos perempuan (Valkyrie): F5
 *    - Pemandu utama: laki-laki merata di M1 / M2 / M4; perempuan merata di F1 / F2 / F4 / F5
 *    - Dalam satu stage, pemandu utama, pemandu situs, juru masak, sahabat, mentor, dan bos memakai kode suara berbeda selama jumlah suara mencukupi
 *    - Sahabat NPC: M1 / M2 (laki-laki) dan F1 / F2 / F4 (perempuan)
 * 3. Satu bos memakai satu kode suara yang sama di semua adegan (termasuk alias
 *    nama di naskah cerita dan arena pertempuran).
 */

import type { BodyStyle } from '../types/game';

export type SupertonicVoiceCode =
  | 'M1'
  | 'M2'
  | 'M3'
  | 'M4'
  | 'M5'
  | 'F1'
  | 'F2'
  | 'F3'
  | 'F4'
  | 'F5';

export type JenisKelaminPemeran = 'laki-laki' | 'perempuan';
export type UsiaPemeran = 'anak' | 'dewasa' | 'lansia';
export type PeranPemeran =
  | 'pemain'
  | 'sahabat'
  | 'pemandu'
  | 'juru_masak'
  | 'mentor'
  | 'bos'
  | 'musuh'
  | 'narator';

export interface PemeranSuara {
  id: string;
  nama: string;
  /** Nama lain karakter yang sama di naskah cerita atau adegan lain */
  alias?: string[];
  jenisKelamin: JenisKelaminPemeran;
  peran: PeranPemeran;
  usia: UsiaPemeran;
  kodeSuara: SupertonicVoiceCode;
  kecepatan: number;
  /** Stage utama kemunculan (0 = lintas stage / umum) */
  stageUtama?: number;
  catatan?: string;
}

export const ALL_SUPERTONIC_VOICE_CODES: SupertonicVoiceCode[] = [
  'M1',
  'M2',
  'M3',
  'M4',
  'M5',
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
];

export const MALE_VOICE_CODES: SupertonicVoiceCode[] = ['M1', 'M2', 'M3', 'M4', 'M5'];
export const FEMALE_VOICE_CODES: SupertonicVoiceCode[] = ['F1', 'F2', 'F3', 'F4', 'F5'];

export const DAFTAR_PEMERAN_SUARA: PemeranSuara[] = [
  // =========================================================================
  // 1. PEMAIN (PUTRA & PUTRI — selalu M3 & F3)
  // =========================================================================
  {
    id: 'pemain_putra',
    nama: 'Pemain Putra',
    alias: ['{hero}_putra', 'Bima (Pemain)', 'Raka (Pemain)'],
    jenisKelamin: 'laki-laki',
    peran: 'pemain',
    usia: 'anak',
    kodeSuara: 'M3',
    kecepatan: 1.06,
    stageUtama: 0,
    catatan: 'Dipakai saat pemain memilih karakter putra (Bima SD / Raka SMP).',
  },
  {
    id: 'pemain_putri',
    nama: 'Pemain Putri',
    alias: ['{hero}_putri', 'Laras (Pemain)', 'Alya (Pemain)', 'Kirana (Pemain)', 'Nisa (Pemain)'],
    jenisKelamin: 'perempuan',
    peran: 'pemain',
    usia: 'anak',
    kodeSuara: 'F3',
    kecepatan: 1.06,
    stageUtama: 0,
    catatan: 'Dipakai saat pemain memilih karakter putri (Laras, Alya, Kirana, Nisa).',
  },

  // =========================================================================
  // 2. SAHABAT / REKAN NPC (berbeda dari M3/F3 pemain dan M4/M5/F5 bos)
  // =========================================================================
  {
    id: 'sahabat_bima',
    nama: 'Bima',
    jenisKelamin: 'laki-laki',
    peran: 'sahabat',
    usia: 'anak',
    kodeSuara: 'M2',
    kecepatan: 1.05,
    stageUtama: 0,
    catatan: 'Sahabat putra SD saat tampil sebagai rekan NPC.',
  },
  {
    id: 'sahabat_raka',
    nama: 'Raka',
    jenisKelamin: 'laki-laki',
    peran: 'sahabat',
    usia: 'anak',
    kodeSuara: 'M1',
    kecepatan: 1.04,
    stageUtama: 0,
    catatan: 'Sahabat putra SMP saat tampil sebagai rekan NPC.',
  },
  {
    id: 'sahabat_laras',
    nama: 'Laras',
    jenisKelamin: 'perempuan',
    peran: 'sahabat',
    usia: 'anak',
    kodeSuara: 'F2',
    kecepatan: 1.05,
    stageUtama: 0,
    catatan: 'Sahabat putri SD saat tampil sebagai rekan NPC.',
  },
  {
    id: 'sahabat_alya',
    nama: 'Alya',
    jenisKelamin: 'perempuan',
    peran: 'sahabat',
    usia: 'anak',
    kodeSuara: 'F4',
    kecepatan: 1.04,
    stageUtama: 0,
    catatan: 'Sahabat putri berhijab SD saat tampil sebagai rekan NPC.',
  },
  {
    id: 'sahabat_kirana',
    nama: 'Kirana',
    jenisKelamin: 'perempuan',
    peran: 'sahabat',
    usia: 'anak',
    kodeSuara: 'F4',
    kecepatan: 1.04,
    stageUtama: 0,
    catatan: 'Sahabat putri SMP saat tampil sebagai rekan NPC.',
  },
  {
    id: 'sahabat_nisa',
    nama: 'Nisa',
    jenisKelamin: 'perempuan',
    peran: 'sahabat',
    usia: 'anak',
    kodeSuara: 'F1',
    kecepatan: 1.03,
    stageUtama: 0,
    catatan: 'Sahabat putri berhijab SMP saat tampil sebagai rekan NPC.',
  },

  // =========================================================================
  // 3. NARATOR UTAMA
  // =========================================================================
  {
    id: 'narator_tambo',
    nama: 'Tambo Nusantara',
    alias: ['Pemandu Nusantara', 'Narator'],
    jenisKelamin: 'perempuan',
    peran: 'narator',
    usia: 'dewasa',
    kodeSuara: 'F2',
    kecepatan: 0.99,
    stageUtama: 0,
    catatan: 'Narator pembuka bab dan pengantar ensiklopedia budaya.',
  },

  // =========================================================================
  // 4. PEMERAN ADEGAN HIDUP STAGE 1 (ACEH)
  // =========================================================================
  {
    id: 's01_cut_meutia_sari',
    nama: 'Cut Meutia Sari',
    jenisKelamin: 'perempuan',
    peran: 'pemandu',
    usia: 'dewasa',
    kodeSuara: 'F1',
    kecepatan: 1.03,
    stageUtama: 1,
    catatan: 'Pemandu Rumoh Aceh & Sanggar Busana Aceh.',
  },
  {
    id: 's01_bang_teuku_hasbi',
    nama: 'Bang Teuku Hasbi',
    jenisKelamin: 'laki-laki',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'M2',
    kecepatan: 1.04,
    stageUtama: 1,
    catatan: 'Juru masak Mie Aceh di Dapur Aceh.',
  },
  {
    id: 's01_teuku_iskandar',
    nama: 'Teuku Iskandar',
    jenisKelamin: 'laki-laki',
    peran: 'pemandu',
    usia: 'dewasa',
    kodeSuara: 'M1',
    kecepatan: 1.02,
    stageUtama: 1,
    catatan: 'Pemandu Masjid Raya Baiturrahman.',
  },
  // Juru masak & pemandu pendamping adegan hidup Stage 2–13 (kode suara unik di dalam setiap stage)
  {
    id: 's02_inang_tiurma',
    nama: 'Inang Tiurma',
    jenisKelamin: 'perempuan',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'F1',
    kecepatan: 1.02,
    stageUtama: 2,
    catatan: 'Juru masak Arsik Ikan Mas di Dapur Danau Toba (F1, berbeda dari Boru Nainggolan F2, Alya F4, Inang Sari F5).',
  },
  {
    id: 's03_uda_rizal',
    nama: 'Uda Rizal',
    jenisKelamin: 'laki-laki',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 1.03,
    stageUtama: 3,
    catatan: 'Juru masak Rendang di Dapur Minang (M4, berbeda dari Raka M1, Datuak Marajo M2, Korsair M5).',
  },
  {
    id: 's04_cek_ros',
    nama: 'Cek Ros',
    jenisKelamin: 'perempuan',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'F1',
    kecepatan: 1.03,
    stageUtama: 4,
    catatan: 'Juru masak Pempek di Warung Sungai Musi (F1, berbeda dari Cek Ayu F2, Kirana F4, Nenek Lintang F5).',
  },
  // Pemandu pendamping & juru masak adegan hidup Stage 5–7 (tanpa bentrok kode suara satu adegan)
  {
    id: 's05_teh_neng',
    nama: 'Teh Neng',
    jenisKelamin: 'perempuan',
    peran: 'pemandu',
    usia: 'dewasa',
    kodeSuara: 'F2',
    kecepatan: 1.02,
    stageUtama: 5,
    catatan: 'Pemandu budaya Sunda & Imah Badak Heuay (F2, berbeda dari Mpok Rina F4 & Nisa F1).',
  },
  {
    id: 's05_bang_udin',
    nama: 'Bang Udin',
    jenisKelamin: 'laki-laki',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'M1',
    kecepatan: 1.03,
    stageUtama: 5,
    catatan: 'Juru masak Kerak Telor Betawi (M1, berbeda dari Bang Suryo M2, Mang Asep M4, Jenderal Bara M5).',
  },
  {
    id: 's05_mang_asep',
    nama: 'Mang Asep',
    jenisKelamin: 'laki-laki',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 1.02,
    stageUtama: 5,
    catatan: 'Juru masak Nasi Timbel Sunda (M4, berbeda dari Bang Udin M1, Bang Suryo M2, Jenderal Bara M5).',
  },
  {
    id: 's06_mbok_wati',
    nama: 'Mbok Wati',
    jenisKelamin: 'perempuan',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'F1',
    kecepatan: 1.0,
    stageUtama: 6,
    catatan: 'Juru masak Gudeg Yogyakarta (F1, berbeda dari Ibu Sekar F5 & Laras F2).',
  },
  {
    id: 's07_cak_slamet',
    nama: 'Cak Slamet',
    jenisKelamin: 'laki-laki',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'M1',
    kecepatan: 1.03,
    stageUtama: 7,
    catatan: 'Juru masak Rawon Jawa Timur (M1, berbeda dari Cak Hendro M4 & Kalajengking Kaldera Bromo M5).',
  },
  // Juru masak adegan hidup Stage 8–10 (tanpa bentrok kode suara satu adegan)
  {
    id: 's08_bli_komang',
    nama: 'Bli Komang',
    jenisKelamin: 'laki-laki',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 1.02,
    stageUtama: 8,
    catatan: 'Juru masak Sate Lilit Bali (M4, berbeda dari Raka M1, I Made Arya M2, Barong Gapura Karang M5).',
  },
  {
    id: 's09_inaq_sari',
    nama: 'Inaq Sari',
    jenisKelamin: 'perempuan',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'F2',
    kecepatan: 1.01,
    stageUtama: 9,
    catatan: 'Juru masak Plecing Kangkung Sasak Lombok (F2, berbeda dari Baiq Lestari F1 & Kirana F4).',
  },
  {
    id: 's10_mama_marta',
    nama: 'Mama Marta',
    jenisKelamin: 'perempuan',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'F2',
    kecepatan: 1.0,
    stageUtama: 10,
    catatan: 'Juru masak Jagung Bose NTT (F2, berbeda dari Nisa F1, Mama Fransiska F4, Mama Ratna F5).',
  },
  // Juru masak adegan hidup Stage 11–13 (tanpa bentrok kode suara satu adegan)
  {
    id: 's11_mak_siti_sambas',
    nama: 'Mak Siti Sambas',
    jenisKelamin: 'perempuan',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'F1',
    kecepatan: 1.01,
    stageUtama: 11,
    catatan: 'Juru masak Bubur Pedas Kalimantan Barat (F1, berbeda dari Laras F2 & Ibu Maria Dayak F4).',
  },
  {
    id: 's12_acil_halimah',
    nama: 'Acil Halimah',
    jenisKelamin: 'perempuan',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'F1',
    kecepatan: 1.02,
    stageUtama: 12,
    catatan: 'Juru masak Soto Banjar (F1, berbeda dari Acil Tiara F2, Alya F4, Acil Rahmah F5).',
  },
  {
    id: 's13_mak_ida_kutai',
    nama: 'Mak Ida Kutai',
    jenisKelamin: 'perempuan',
    peran: 'juru_masak',
    usia: 'dewasa',
    kodeSuara: 'F4',
    kecepatan: 1.01,
    stageUtama: 13,
    catatan: 'Juru masak Nasi Bekepor Kutai (F4, berbeda dari Ibu Dayang F1 & Kak Reza Kutai M4).',
  },

  // =========================================================================
  // 5. MENTOR STAGE 1 – 20 (termasuk alias naskah cerita)
  // =========================================================================
  {
    id: 'mentor_s01_teuku_bahri',
    nama: 'Teuku Bahri',
    alias: ['Pak Bahri'],
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 1.02,
    stageUtama: 1,
  },
  {
    id: 'mentor_s02_inang_sari',
    nama: 'Inang Sari',
    alias: ['Bu Sari'],
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'F5',
    kecepatan: 1.02,
    stageUtama: 2,
  },
  {
    id: 'mentor_s03_datuak_raka',
    nama: 'Datuak Raka',
    alias: ['Kak Raka'],
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M2',
    kecepatan: 1.02,
    stageUtama: 3,
  },
  {
    id: 'mentor_s04_nenek_lintang',
    nama: 'Nenek Lintang',
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'lansia',
    kodeSuara: 'F5',
    kecepatan: 0.96,
    stageUtama: 4,
  },
  {
    id: 'mentor_s05_kang_bima',
    nama: 'Kang Bima',
    alias: ['Kapten Bima'],
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M2',
    kecepatan: 1.03,
    stageUtama: 5,
  },
  {
    id: 'mentor_s06_pak_hasan',
    nama: 'Pak Hasan',
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M2',
    kecepatan: 1.0,
    stageUtama: 6,
  },
  {
    id: 'mentor_s07_ning_nadya',
    nama: 'Ning Nadya',
    alias: ['Kak Nadya'],
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'F1',
    kecepatan: 1.03,
    stageUtama: 7,
  },
  {
    id: 'mentor_s08_bli_darto',
    nama: 'Bli Darto',
    alias: ['Prof. Darto'],
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M2',
    kecepatan: 1.01,
    stageUtama: 8,
  },
  {
    id: 'mentor_s09_kak_dimas',
    nama: 'Kak Dimas',
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M2',
    kecepatan: 1.04,
    stageUtama: 9,
  },
  {
    id: 'mentor_s10_mama_ratna',
    nama: 'Mama Ratna',
    alias: ['Ibu Ratna'],
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'F5',
    kecepatan: 1.0,
    stageUtama: 10,
  },
  {
    id: 'mentor_s11_pak_galih',
    nama: 'Pak Galih',
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M1',
    kecepatan: 1.01,
    stageUtama: 11,
  },
  {
    id: 'mentor_s12_acil_tiara',
    nama: 'Acil Tiara',
    alias: ['Bu Tiara'],
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'F2',
    kecepatan: 1.02,
    stageUtama: 12,
  },
  {
    id: 'mentor_s13_kak_fajar',
    nama: 'Kak Fajar',
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M2',
    kecepatan: 1.03,
    stageUtama: 13,
  },
  {
    id: 'mentor_s14_daeng_ayu',
    nama: 'Daeng Ayu',
    alias: ['Dr. Ayu'],
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'F5',
    kecepatan: 1.01,
    stageUtama: 14,
  },
  {
    id: 'mentor_s15_pong_surya',
    nama: 'Pong Surya',
    alias: ['Wali Kota Surya'],
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M2',
    kecepatan: 1.0,
    stageUtama: 15,
  },
  {
    id: 'mentor_s16_kak_kirana',
    nama: 'Kak Kirana',
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'F5',
    kecepatan: 1.03,
    stageUtama: 16,
  },
  {
    id: 'mentor_s17_bung_angkasa',
    nama: 'Bung Angkasa',
    alias: ['Pak Angkasa'],
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'M1',
    kecepatan: 1.02,
    stageUtama: 17,
  },
  {
    id: 'mentor_s18_mama_mentari',
    nama: 'Mama Mentari',
    alias: ['Bu Mentari'],
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'dewasa',
    kodeSuara: 'F4',
    kecepatan: 1.0,
    stageUtama: 18,
  },
  {
    id: 'mentor_s19_bapak_wijaya',
    nama: 'Bapak Wijaya',
    alias: ['Guru Besar Wijaya'],
    jenisKelamin: 'laki-laki',
    peran: 'mentor',
    usia: 'lansia',
    kodeSuara: 'M1',
    kecepatan: 0.96,
    stageUtama: 19,
  },
  {
    id: 'mentor_s20_dewan_budaya',
    nama: 'Dewan Budaya Nusantara',
    alias: ['Dewan Bintang Nusantara'],
    jenisKelamin: 'perempuan',
    peran: 'mentor',
    usia: 'lansia',
    kodeSuara: 'F4',
    kecepatan: 0.98,
    stageUtama: 20,
  },

  // =========================================================================
  // 6. BOS STAGE 1 – 20 (SATU KODE TETAP DI SEMUA ADEGAN + ALIAS CERITA)
  // =========================================================================
  {
    id: 'boss_s01_kapten_karang',
    nama: 'Kapten Karang Sabang',
    alias: ['Kapten Karang'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.96,
    stageUtama: 1,
  },
  {
    id: 'boss_s02_kepiting_baja',
    nama: 'Kepiting Baja Samosir',
    alias: ['Kepiting Baja Raksasa'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.95,
    stageUtama: 2,
  },
  {
    id: 'boss_s03_korsair_ombak',
    nama: 'Korsair Ombak Padang',
    alias: ['Korsair Ombak'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.97,
    stageUtama: 3,
  },
  {
    id: 'boss_s04_golem_sriwijaya',
    nama: 'Golem Batu Sriwijaya',
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.93,
    stageUtama: 4,
  },
  {
    id: 'boss_s05_jenderal_bara',
    nama: 'Jenderal Bara Sunda Kelapa',
    alias: ['Jenderal Bara Teluk'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.96,
    stageUtama: 5,
  },
  {
    id: 'boss_s06_ksatria_candi',
    nama: 'Ksatria Batu Candi',
    alias: ['Penjaga Gerbang Pasir'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.95,
    stageUtama: 6,
  },
  {
    id: 'boss_s07_kalajengking_bromo',
    nama: 'Kalajengking Kaldera Bromo',
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.96,
    stageUtama: 7,
  },
  {
    id: 'boss_s08_sphinx_karang',
    nama: 'Barong Gapura Karang',
    alias: ['Sphinx Gapura Karang', 'Sphinx Teka-Teki'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.95,
    stageUtama: 8,
  },
  {
    id: 'boss_s09_korsair_rinjani',
    nama: 'Korsair Angin Rinjani',
    alias: ['Korsair Badai Pasir'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.97,
    stageUtama: 9,
  },
  {
    id: 'boss_s10_raja_komodo',
    nama: 'Raja Sabana Komodo',
    alias: ['Farao Logika Emas'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.95,
    stageUtama: 10,
  },
  {
    id: 'boss_s11_otomaton_khatulistiwa',
    nama: 'Otomaton Tugu Khatulistiwa',
    alias: ['Otomaton Galangan'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.96,
    stageUtama: 11,
  },
  {
    id: 'boss_s12_laksamana_barito',
    nama: 'Laksamana Arus Barito',
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.96,
    stageUtama: 12,
  },
  {
    id: 'boss_s13_kronos_mahakam',
    nama: 'Kronos Penjaga Mahakam',
    alias: ['Kronos Mesin Roda'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.95,
    stageUtama: 13,
  },
  {
    id: 'boss_s14_ksatria_phinisi',
    nama: 'Ksatria Layar Phinisi',
    alias: ['Ksatria Kubah Kaca'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.96,
    stageUtama: 14,
  },
  {
    id: 'boss_s15_laksamana_tongkonan',
    nama: 'Laksamana Awan Tongkonan',
    alias: ['Laksamana Besar Samudra'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.96,
    stageUtama: 15,
  },
  {
    id: 'boss_s16_golem_bunaken',
    nama: 'Golem Karang Bunaken',
    alias: ['Golem Kristal Awan'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.94,
    stageUtama: 16,
  },
  {
    id: 'boss_s17_valkyrie_rempah',
    nama: 'Valkyrie Kepulauan Rempah',
    alias: ['Valkyrie Angin Timur'],
    jenisKelamin: 'perempuan',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'F5',
    kecepatan: 0.98,
    stageUtama: 17,
  },
  {
    id: 'boss_s18_otomaton_cenderawasih',
    nama: 'Otomaton Cenderawasih',
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.96,
    stageUtama: 18,
  },
  {
    id: 'boss_s19_panglima_jayawijaya',
    nama: 'Panglima Salju Jayawijaya',
    alias: ['Panglima Halilintar'],
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.95,
    stageUtama: 19,
  },
  {
    id: 'boss_s20_kaisar_cakrawala',
    nama: 'Kaisar Cakrawala Nusantara',
    jenisKelamin: 'laki-laki',
    peran: 'bos',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.94,
    stageUtama: 20,
  },

  // =========================================================================
  // 7. MUSUH LAPANGAN (HADANG EKSPLORASI)
  // =========================================================================
  {
    id: 'musuh_perompak',
    nama: 'Penjahat Perompak',
    alias: [
      'Perompak Pantai',
      'Kroko Perompak Timur',
      'Penyamun Gurun',
      'Pengintai Perompak Pasir',
      'Perompak Dermaga',
      'Bajak Laut Kanal',
      'Kapten Kecil Penjarah',
      'Perompak Awan',
    ],
    jenisKelamin: 'laki-laki',
    peran: 'musuh',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.98,
    stageUtama: 0,
  },
  {
    id: 'musuh_monster',
    nama: 'Monster Pulau',
    alias: [
      'Kepiting Karang Raksasa',
      'Kepiting Capit Emas',
      'Golem Batu Kuno',
      'Kepiting Baja Kanal',
      'Automaton Penjaga Jembatan',
      'Golem Batu Dermaga',
      'Naga Awan Liar',
      'Golem Marmer Langit',
      'Wyvern Badai Biru',
      'Penjaga Pilar Emas',
      'Naga Penjaga Puncak',
    ],
    jenisKelamin: 'laki-laki',
    peran: 'musuh',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.94,
    stageUtama: 0,
  },
  {
    id: 'musuh_hantu_putra',
    nama: 'Hantu Nusantara (Putra)',
    alias: [
      'Pocong',
      'Tuyul',
      'Genderuwo',
      'Banaspati',
      'Begu Ganjang',
      'Orang Bunian',
      'Parakang',
      'Suanggi',
      'Suanggi Hutan',
    ],
    jenisKelamin: 'laki-laki',
    peran: 'musuh',
    usia: 'dewasa',
    kodeSuara: 'M5',
    kecepatan: 0.92,
    stageUtama: 0,
    catatan: 'Hantu cerita rakyat Nusantara (versi lucu untuk anak).',
  },
  {
    id: 'musuh_hantu_putri',
    nama: 'Hantu Nusantara (Putri)',
    alias: [
      'Kuntilanak',
      'Leyak',
      'Selaq',
      'Kuyang',
      'Hantu Burong',
      'Si Manis Jembatan Ancol',
      'Wewe Gombel',
      'Poppo',
    ],
    jenisKelamin: 'perempuan',
    peran: 'musuh',
    usia: 'dewasa',
    kodeSuara: 'F5',
    kecepatan: 0.92,
    stageUtama: 0,
    catatan: 'Hantu cerita rakyat Nusantara (versi lucu untuk anak).',
  },
  {
    id: 'musuh_hewan',
    nama: 'Hewan Liar',
    alias: [
      'Babi Hutan Liar',
      'Monyet Bajak Laut',
      'Babi Rimba Bertaring',
      'Monyet Penjaga Kelapa',
      'Kalajengking Gurun',
      'Ular Kobra Pasir',
      'Kalajengking Sengat Emas',
      'Kobra Penjaga Oasis',
      'Babi Hutan Sabana',
      'Monyet Pencuri Pasar',
      'Ular Air Pelabuhan',
      'Monyet Petir Langit',
      'Kalajengking Kristal',
    ],
    jenisKelamin: 'laki-laki',
    peran: 'musuh',
    usia: 'dewasa',
    kodeSuara: 'M4',
    kecepatan: 0.99,
    stageUtama: 0,
  },

  // =========================================================================
  // 8. PEMANDU RUMAH ADAT & LANDMARK STAGE 2 – 20
  // Distribusi pemandu utama:
  //   Laki-laki (9): M1 (S02, S09, S15), M2 (S04, S11, S17), M4 (S07, S13, S19)
  //   Perempuan (11): F1 (S01, S14), F2 (S03, S08, S20), F4 (S05, S10, S16), F5 (S06, S12, S18)
  // Tanpa kode suara sama pada dua stage berurutan & tanpa bentrok di dalam satu stage.
  // =========================================================================
  { id: 'pemandu_s02_boru_nainggolan', nama: 'Boru Nainggolan', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.02, stageUtama: 2, catatan: 'Pemandu situs ikonik Danau Toba (F2).' },
  { id: 'pemandu_s02_opung_mangapul', nama: 'Opung Mangapul', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'lansia', kodeSuara: 'M1', kecepatan: 0.96, stageUtama: 2, catatan: 'Pemandu utama Rumah Bolon Batak (M1).' },
  { id: 'pemandu_s03_uni_rahma', nama: 'Uni Rahma', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.02, stageUtama: 3, catatan: 'Pemandu utama Rumah Gadang Minangkabau (F2).' },
  { id: 'pemandu_s03_datuak_marajo', nama: 'Datuak Marajo', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'lansia', kodeSuara: 'M2', kecepatan: 0.97, stageUtama: 3, catatan: 'Pemandu situs ikonik Jam Gadang (M2).' },
  { id: 'pemandu_s04_cek_ayu', nama: 'Cek Ayu', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.03, stageUtama: 4, catatan: 'Pemandu situs ikonik Jembatan Ampera (F2).' },
  { id: 'pemandu_s04_mang_hendra', nama: 'Mang Hendra', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.02, stageUtama: 4, catatan: 'Pemandu utama Rumah Limas Palembang (M2).' },
  { id: 'pemandu_s05_mpok_rina', nama: 'Mpok Rina', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F4', kecepatan: 1.03, stageUtama: 5, catatan: 'Pemandu utama Rumah Kebaya Betawi (F4).' },
  { id: 'pemandu_s05_bang_suryo', nama: 'Bang Suryo', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.02, stageUtama: 5, catatan: 'Pemandu situs ikonik Monas (M2).' },
  { id: 'pemandu_s06_ibu_sekar', nama: 'Ibu Sekar', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F5', kecepatan: 1.0, stageUtama: 6, catatan: 'Pemandu utama Rumah Joglo Yogyakarta (F5).' },
  { id: 'pemandu_s06_mas_bagus', nama: 'Mas Bagus', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M1', kecepatan: 1.02, stageUtama: 6, catatan: 'Pemandu situs ikonik Candi Borobudur & Prambanan (M1).' },
  { id: 'pemandu_s07_cak_hendro', nama: 'Cak Hendro', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M4', kecepatan: 1.02, stageUtama: 7, catatan: 'Pemandu utama Rumah Joglo Situbondo Jawa Timur (M4).' },
  { id: 'pemandu_s07_ning_kartika', nama: 'Ning Kartika', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.02, stageUtama: 7, catatan: 'Pemandu situs ikonik Gunung Bromo (F2).' },
  { id: 'pemandu_s08_ni_luh_ayu', nama: 'Ni Luh Ayu', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.02, stageUtama: 8, catatan: 'Pemandu utama Bale Adat Bali (F2).' },
  { id: 'pemandu_s08_i_made_arya', nama: 'I Made Arya', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.02, stageUtama: 8, catatan: 'Pemandu situs ikonik Pura Ulun Danu Beratan (M2).' },
  { id: 'pemandu_s09_baiq_lestari', nama: 'Baiq Lestari', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F1', kecepatan: 1.02, stageUtama: 9, catatan: 'Pemandu situs ikonik Gunung Rinjani (F1).' },
  { id: 'pemandu_s09_lalu_pratama', nama: 'Lalu Pratama', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M1', kecepatan: 1.02, stageUtama: 9, catatan: 'Pemandu utama Bale Lumbung Sasak Lombok (M1).' },
  { id: 'pemandu_s10_mama_fransiska', nama: 'Mama Fransiska', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F4', kecepatan: 1.01, stageUtama: 10, catatan: 'Pemandu utama Mbaru Niang Wae Rebo NTT (F4).' },
  { id: 'pemandu_s10_bapak_yohanes', nama: 'Bapak Yohanes', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M1', kecepatan: 1.0, stageUtama: 10, catatan: 'Pemandu situs ikonik Pulau Komodo (M1).' },
  { id: 'pemandu_s11_ibu_maria_dayak', nama: 'Ibu Maria Dayak', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F4', kecepatan: 1.01, stageUtama: 11, catatan: 'Pemandu situs ikonik Tugu Khatulistiwa (F4).' },
  { id: 'pemandu_s11_pak_antonius', nama: 'Pak Antonius', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.0, stageUtama: 11, catatan: 'Pemandu utama Rumah Betang Dayak Kalimantan Barat (M2).' },
  { id: 'pemandu_s12_acil_rahmah', nama: 'Acil Rahmah', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F5', kecepatan: 1.01, stageUtama: 12, catatan: 'Pemandu utama Rumah Bubungan Tinggi Banjar (F5).' },
  { id: 'pemandu_s12_paman_zainal', nama: 'Paman Zainal', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M1', kecepatan: 1.01, stageUtama: 12, catatan: 'Pemandu situs ikonik Pasar Terapung Lok Baintan (M1).' },
  { id: 'pemandu_s13_ibu_dayang', nama: 'Ibu Dayang', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F1', kecepatan: 1.01, stageUtama: 13, catatan: 'Pemandu situs ikonik Sungai Mahakam & Pesut (F1).' },
  { id: 'pemandu_s13_kak_reza_kutai', nama: 'Kak Reza Kutai', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M4', kecepatan: 1.03, stageUtama: 13, catatan: 'Pemandu utama Rumah Lamin Kalimantan Timur (M4).' },
  { id: 'pemandu_s14_daeng_rina', nama: 'Daeng Rina', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F1', kecepatan: 1.02, stageUtama: 14, catatan: 'Pemandu utama Rumah Balla Lompoa Bugis-Makassar (F1).' },
  { id: 'pemandu_s14_daeng_baso', nama: 'Daeng Baso', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.02, stageUtama: 14, catatan: 'Pemandu situs ikonik Pantai Losari & Kapal Phinisi (M2).' },
  { id: 'juru_masak_s14_daeng_halima', nama: 'Daeng Halima', jenisKelamin: 'perempuan', peran: 'juru_masak', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.02, stageUtama: 14, catatan: 'Juru Masak Coto Makassar (F2, berbeda dari Daeng Rina F1, Kirana F4, Daeng Ayu F5).' },
  { id: 'pemandu_s15_indo_melati', nama: "Indo' Melati", jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.01, stageUtama: 15, catatan: 'Pemandu situs ikonik Kete Kesu Toraja (F2).' },
  { id: 'pemandu_s15_pong_rante', nama: 'Pong Rante', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M1', kecepatan: 1.01, stageUtama: 15, catatan: 'Pemandu utama Tongkonan Tana Toraja (M1).' },
  { id: 'juru_masak_s15_indo_rara', nama: "Indo' Rara", jenisKelamin: 'perempuan', peran: 'juru_masak', usia: 'dewasa', kodeSuara: 'F4', kecepatan: 1.01, stageUtama: 15, catatan: "Juru Masak Pa'piong Toraja (F4, berbeda dari Nisa F1 & Indo' Melati F2)." },
  { id: 'pemandu_s16_ibu_meiske', nama: 'Ibu Meiske', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F4', kecepatan: 1.02, stageUtama: 16, catatan: 'Pemandu utama Rumah Walewangko Minahasa (F4).' },
  { id: 'pemandu_s16_bung_andre', nama: 'Bung Andre', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.03, stageUtama: 16, catatan: 'Pemandu situs ikonik Taman Laut Bunaken (M2).' },
  { id: 'juru_masak_s16_oma_olly', nama: 'Oma Olly', jenisKelamin: 'perempuan', peran: 'juru_masak', usia: 'lansia', kodeSuara: 'F1', kecepatan: 1.01, stageUtama: 16, catatan: 'Juru Masak Tinutuan Minahasa (F1, berbeda dari Laras F2, Ibu Meiske F4, Kak Kirana F5).' },
  { id: 'pemandu_s17_usi_martha', nama: 'Usi Martha', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F1', kecepatan: 1.02, stageUtama: 17, catatan: 'Pemandu situs ikonik Benteng Belgica Banda Neira (F1).' },
  { id: 'pemandu_s17_bung_pieter', nama: 'Bung Pieter', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.02, stageUtama: 17, catatan: 'Pemandu utama Rumah Baileo Maluku (M2).' },
  { id: 'juru_masak_s17_mama_tita', nama: 'Mama Tita', jenisKelamin: 'perempuan', peran: 'juru_masak', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.01, stageUtama: 17, catatan: 'Juru Masak Papeda & Ikan Kuah Kuning Maluku (F2, berbeda dari Usi Martha F1, Alya F4, Valkyrie F5).' },
  { id: 'pemandu_s18_mama_yuliana', nama: 'Mama Yuliana', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F5', kecepatan: 1.01, stageUtama: 18, catatan: 'Pemandu utama Perkampungan Pesisir Raja Ampat (F5).' },
  { id: 'pemandu_s18_bapak_lukas', nama: 'Bapak Lukas', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.0, stageUtama: 18, catatan: 'Pemandu situs ikonik Pulau Wayag Raja Ampat (M2).' },
  { id: 'juru_masak_s18_bapak_karel', nama: 'Bapak Karel', jenisKelamin: 'laki-laki', peran: 'juru_masak', usia: 'dewasa', kodeSuara: 'M4', kecepatan: 1.01, stageUtama: 18, catatan: 'Juru Masak Ikan Bakar & Olahan Sagu Raja Ampat (M4, berbeda dari Raka M1, Bapak Lukas M2, Otomaton M5).' },
  { id: 'pemandu_s19_mama_ester', nama: 'Mama Ester', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F1', kecepatan: 1.01, stageUtama: 19, catatan: 'Pemandu situs ikonik Puncak Jaya / Jayawijaya (F1).' },
  { id: 'pemandu_s19_bapak_silas', nama: 'Bapak Silas', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M4', kecepatan: 1.0, stageUtama: 19, catatan: 'Pemandu utama Honai Lembah Baliem (M4).' },
  { id: 'juru_masak_s19_mama_tabita', nama: 'Mama Tabita', jenisKelamin: 'perempuan', peran: 'juru_masak', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.0, stageUtama: 19, catatan: 'Juru Masak Bakar Batu Ubi Lembah Baliem (F2, berbeda dari Mama Ester F1 & Kirana F4).' },
  { id: 'pemandu_s20_mama_yosefa', nama: 'Mama Yosefa', jenisKelamin: 'perempuan', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'F2', kecepatan: 1.01, stageUtama: 20, catatan: 'Pemandu utama Rumah Bujang Jew Asmat & Merauke (F2).' },
  { id: 'pemandu_s20_bapak_hendrik', nama: 'Bapak Hendrik', jenisKelamin: 'laki-laki', peran: 'pemandu', usia: 'dewasa', kodeSuara: 'M1', kecepatan: 1.0, stageUtama: 20, catatan: 'Pemandu situs ikonik Tugu 0 Km Merauke (M1).' },
  { id: 'juru_masak_s20_bapak_yakob', nama: 'Bapak Yakob', jenisKelamin: 'laki-laki', peran: 'juru_masak', usia: 'dewasa', kodeSuara: 'M2', kecepatan: 1.0, stageUtama: 20, catatan: 'Juru Masak Sagu Lempeng Merauke (M2, berbeda dari Bapak Hendrik M1 & Kaisar M5).' },
];

// Indeks cepat case-insensitive untuk nama utama dan semua alias
const PEMERAN_BY_NORMALIZED_NAME = new Map<string, PemeranSuara>();
const PEMERAN_BY_ID = new Map<string, PemeranSuara>();

function normalizeNama(nama: string): string {
  return nama.trim().toLowerCase().replace(/\s+/g, ' ');
}

for (const pemeran of DAFTAR_PEMERAN_SUARA) {
  PEMERAN_BY_ID.set(pemeran.id, pemeran);
  PEMERAN_BY_NORMALIZED_NAME.set(normalizeNama(pemeran.nama), pemeran);
  if (pemeran.alias) {
    for (const a of pemeran.alias) {
      PEMERAN_BY_NORMALIZED_NAME.set(normalizeNama(a), pemeran);
    }
  }
}

/**
 * Cari data pemeran berdasarkan nama (termasuk alias cerita/bos) atau ID.
 * Mendukung pencocokan tepat maupun nama dengan keterangan dalam kurung,
 * misalnya "Cut Meutia Sari (Pemandu Rumoh Aceh)".
 */
export function cariPemeranSuara(namaAtauId?: string | null): PemeranSuara | undefined {
  if (!namaAtauId) return undefined;
  const raw = namaAtauId.trim();
  if (!raw) return undefined;

  const byId = PEMERAN_BY_ID.get(raw);
  if (byId) return byId;

  const norm = normalizeNama(raw);
  const direct = PEMERAN_BY_NORMALIZED_NAME.get(norm);
  if (direct) return direct;

  // Coba hilangkan bagian dalam tanda kurung: "Cut Meutia Sari (Pemandu)" -> "Cut Meutia Sari"
  const withoutParens = norm.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  if (withoutParens && withoutParens !== norm) {
    const cleanMatch = PEMERAN_BY_NORMALIZED_NAME.get(withoutParens);
    if (cleanMatch) return cleanMatch;
  }

  // Coba hilangkan prefix peran umum bila ada: "Pemandu Budaya Aceh · Cut Meutia Sari"
  if (norm.includes('·')) {
    for (const part of norm.split('·')) {
      const m = PEMERAN_BY_NORMALIZED_NAME.get(part.trim());
      if (m) return m;
    }
  }

  return undefined;
}

/**
 * Ambil jenis kelamin tegas dari daftar pemeran (tidak menebak dari nama).
 */
export function getGenderPemeran(nama?: string | null): 'male' | 'female' | undefined {
  const p = cariPemeranSuara(nama);
  if (!p) return undefined;
  return p.jenisKelamin === 'laki-laki' ? 'male' : 'female';
}

/**
 * Ambil kode suara Supertonic (M1-M5 / F1-F5) untuk karakter dari daftar pemeran.
 */
export function getKodeSuaraPemeran(nama?: string | null): SupertonicVoiceCode | undefined {
  return cariPemeranSuara(nama)?.kodeSuara;
}

/**
 * Ambil kecepatan default untuk karakter dari daftar pemeran.
 */
export function getKecepatanPemeran(nama?: string | null): number {
  return cariPemeranSuara(nama)?.kecepatan ?? 1.02;
}

/**
 * Tentukan akhiran audio pemain ('_putra' atau '_putri') berdasarkan karakter pemain yang dipilih.
 * - Bima (SD) & Raka (SMP): bodyStyle === 'putra' -> '_putra'
 * - Laras, Alya (SD) & Kirana, Nisa (SMP): bodyStyle === 'putri' | 'hijab' -> '_putri'
 */
export function getPlayerAudioSuffix(bodyStyle?: BodyStyle | null): '_putra' | '_putri' {
  return bodyStyle === 'putra' ? '_putra' : '_putri';
}

/**
 * Resolve audioId pemain secara otomatis menjadi versi `_putra` atau `_putri`.
 */
export function resolvePlayerAudioId(
  baseAudioId: string,
  bodyStyle?: BodyStyle | null,
): string {
  const clean = baseAudioId.replace(/_(putra|putri)$/, '');
  return `${clean}${getPlayerAudioSuffix(bodyStyle)}`;
}

/**
 * Ambil jenis kelamin suara pemain ('male' | 'female') berdasarkan karakter yang dipilih.
 */
export function getPlayerVoiceGender(bodyStyle?: BodyStyle | null): 'male' | 'female' {
  return bodyStyle === 'putra' ? 'male' : 'female';
}

/**
 * Ambil nama kanonis pemeran dari daftar (berguna untuk menyatukan alias di naskah & UI Pemeran).
 */
export function getNamaKanonisPemeran(nama: string): string {
  return cariPemeranSuara(nama)?.nama ?? nama;
}

export interface PemeranOverrideEntry {
  kodeSuara?: SupertonicVoiceCode;
  kecepatan?: number;
}

export type PemeranOverrideMap = Record<string, PemeranOverrideEntry>;

const VALID_VOICE_CODE_SET = new Set<string>(ALL_SUPERTONIC_VOICE_CODES);

const DEFAULT_PEMERAN_SNAPSHOT = new Map<
  string,
  { kodeSuara: SupertonicVoiceCode; kecepatan: number }
>();
for (const pemeran of DAFTAR_PEMERAN_SUARA) {
  DEFAULT_PEMERAN_SNAPSHOT.set(pemeran.id, {
    kodeSuara: pemeran.kodeSuara,
    kecepatan: pemeran.kecepatan,
  });
}

const pemeranListeners = new Set<() => void>();

export function subscribePemeranSuara(listener: () => void): () => void {
  pemeranListeners.add(listener);
  return () => {
    pemeranListeners.delete(listener);
  };
}

export function getDefaultPemeranEntry(
  id: string
): { kodeSuara: SupertonicVoiceCode; kecepatan: number } | undefined {
  return DEFAULT_PEMERAN_SNAPSHOT.get(id);
}

/**
 * Terapkan override pemeran-suara.json di atas bawaan src/data/pemeranSuara.ts.
 * Dapat dipanggil ulang kapan saja saat admin menyimpan perubahan atau saat aplikasi dimuat.
 */
export function applyPemeranSuaraOverrides(overrides: PemeranOverrideMap | null | undefined): void {
  const safeMap = overrides && typeof overrides === 'object' ? overrides : {};
  for (const pemeran of DAFTAR_PEMERAN_SUARA) {
    const def = DEFAULT_PEMERAN_SNAPSHOT.get(pemeran.id);
    if (!def) continue;
    const ov = safeMap[pemeran.id];
    const nextCode =
      ov && typeof ov.kodeSuara === 'string' && VALID_VOICE_CODE_SET.has(ov.kodeSuara)
        ? (ov.kodeSuara as SupertonicVoiceCode)
        : def.kodeSuara;
    const nextSpeed =
      ov && typeof ov.kecepatan === 'number' && Number.isFinite(ov.kecepatan)
        ? Math.max(0.75, Math.min(1.4, Number(ov.kecepatan.toFixed(2))))
        : def.kecepatan;
    pemeran.kodeSuara = nextCode;
    pemeran.kecepatan = nextSpeed;
  }
  pemeranListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Abaikan error listener
    }
  });
}

/**
 * Ambil peta override saat ini (hanya entri yang berbeda dari nilai bawaan).
 */
export function getCurrentPemeranOverrides(): PemeranOverrideMap {
  const out: PemeranOverrideMap = {};
  for (const pemeran of DAFTAR_PEMERAN_SUARA) {
    const def = DEFAULT_PEMERAN_SNAPSHOT.get(pemeran.id);
    if (!def) continue;
    if (pemeran.kodeSuara !== def.kodeSuara || Math.abs(pemeran.kecepatan - def.kecepatan) > 0.001) {
      out[pemeran.id] = {
        kodeSuara: pemeran.kodeSuara,
        kecepatan: Number(pemeran.kecepatan.toFixed(2)),
      };
    }
  }
  return out;
}

/**
 * Muat override pemeran-suara.json dari server tanpa memerlukan login admin.
 */
export async function loadPemeranSuaraOverridesFromServer(): Promise<PemeranOverrideMap> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return {};
  try {
    const res = await fetch('/api/pemeran-suara', { cache: 'no-store' });
    if (!res.ok) return {};
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return {};
    const data = (await res.json()) as { overrides?: PemeranOverrideMap };
    const overrides = data?.overrides && typeof data.overrides === 'object' ? data.overrides : {};
    applyPemeranSuaraOverrides(overrides);
    return overrides;
  } catch {
    return {};
  }
}

