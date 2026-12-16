import type { TraditionalDishId } from '../types/game';
import type { VoiceGender } from '../utils/voice';

export type DishIngredientId =
  // Stage 1 — Mie Aceh (preserved original IDs!)
  | 'bumbu_rempah'
  | 'daging_sapi'
  | 'mi_kuning'
  | 'sayur_segar'
  | 'pelengkap_aceh'
  // Stage 2 — Arsik Ikan Mas
  | 'ikan_mas'
  | 'andaliman'
  | 'asam_cikala'
  | 'kunyit_bawang_batak'
  | 'kacang_serai'
  // Stage 3 — Rendang Minangkabau
  | 'daging_rendang'
  | 'santan_kelapa'
  | 'cabai_bawang_minang'
  | 'serai_daun_kunyit'
  | 'lengkuas_rempah'
  // Stage 4 — Pempek Palembang
  | 'ikan_giling'
  | 'tepung_sagu'
  | 'telur_isian'
  | 'gula_aren_asam'
  | 'bawang_timun'
  // Stage 5A — Kerak Telor Betawi
  | 'beras_ketan'
  | 'telur_bebek'
  | 'serundeng_kelapa'
  | 'ebi_sangrai'
  | 'bawang_goreng_betawi'
  // Stage 5B — Nasi Timbel Sunda
  | 'nasi_pulen_sunda'
  | 'daun_pisang_sunda'
  | 'lauk_ayam_tempe'
  | 'lalapan_segar'
  | 'sambal_terasi_sunda'
  // Stage 6 — Gudeg Yogyakarta
  | 'nangka_muda'
  | 'gula_jawa'
  | 'santan_gudeg'
  | 'daun_jati_rempah'
  | 'krecek_telur_pindang'
  // Stage 7 — Rawon Jawa Timur
  | 'daging_sapi_rawon'
  | 'kluwek_hitam'
  | 'bawang_rempah_rawon'
  | 'daun_jeruk_serai'
  | 'tauge_telur_asin'
  // Stage 8 — Sate Lilit Bali
  | 'ikan_cincang_bali'
  | 'kelapa_parut_bali'
  | 'base_genep_bali'
  | 'batang_serai_bali'
  | 'daun_jeruk_bali'
  // Stage 9 — Plecing Kangkung Lombok
  | 'kangkung_lombok'
  | 'tomat_cabai_lombok'
  | 'terasi_lombok'
  | 'tauge_kacang_lombok'
  | 'jeruk_limau_lombok'
  // Stage 10 — Jagung Bose NTT
  | 'jagung_tumbuk_ntt'
  | 'kacang_merah_ntt'
  | 'santan_kelapa_ntt'
  | 'labu_kuning_ntt'
  | 'garam_daun_bawang_ntt'
  // Stage 11 — Bubur Pedas Kalimantan Barat
  | 'beras_sangrai_kalbar'
  | 'daun_kesum_kalbar'
  | 'sayur_pakis_kangkung'
  | 'kacang_teri_kalbar'
  | 'bumbu_kelapa_kalbar'
  // Stage 12 — Soto Banjar Kalimantan Selatan
  | 'ayam_suwir_banjar'
  | 'rempah_kayu_manis_banjar'
  | 'ketupat_soun_banjar'
  | 'perkedel_telur_banjar'
  | 'jeruk_nipis_banjar'
  // Stage 13 — Nasi Bekepor Kutai Kalimantan Timur
  | 'beras_pulen_kutai'
  | 'ikan_asin_gabus_kutai'
  | 'daun_kemangi_kutai'
  | 'minyak_jeruk_kutai'
  | 'sambal_raja_kutai'
  // Stage 14 — Coto Makassar Sulawesi Selatan
  | 'daging_coto_makassar'
  | 'kacang_tanah_coto'
  | 'bumbu_rempah_coto'
  | 'ketupat_buras_coto'
  | 'bawang_jeruk_coto'
  // Stage 15 — Pa'piong Toraja Sulawesi Selatan
  | 'ayam_ikan_papiong'
  | 'daun_miana_toraja'
  | 'kelapa_parut_toraja'
  | 'bumbu_serai_toraja'
  | 'ruas_bambu_toraja'
  // Stage 16 — Tinutuan (Bubur Manado) Sulawesi Utara
  | 'labu_kuning_tinutuan'
  | 'jagung_manis_tinutuan'
  | 'bayam_kangkung_tinutuan'
  | 'daun_kemangi_tinutuan'
  | 'cakalang_sambal_tinutuan'
  // Stage 17 — Papeda & Ikan Kuah Kuning Maluku
  | 'tepung_sagu_maluku'
  | 'ikan_tongkol_maluku'
  | 'kunyit_jahe_maluku'
  | 'daun_kemangi_maluku'
  | 'jeruk_nipis_maluku'
  // Stage 18 — Ikan Bakar & Sagu Raja Ampat
  | 'ikan_karang_raja_ampat'
  | 'sagu_bakar_raja_ampat'
  | 'kunyit_jeruk_raja_ampat'
  | 'bawang_tomat_raja_ampat'
  | 'kelapa_parut_raja_ampat'
  // Stage 19 — Bakar Batu (Barapen) & Ubi Hipere Lembah Baliem
  | 'ubi_jalar_hipere'
  | 'daun_ubi_labu_baliem'
  | 'sayur_pakis_baliem'
  | 'jagung_rebus_baliem'
  | 'batu_kali_daun_pisang'
  // Stage 20 — Sagu Lempeng & Papeda Sagu Papua Selatan
  | 'tepung_sagu_asmat_marind'
  | 'kelapa_parut_merauke'
  | 'ikan_kuah_asam_papua'
  | 'cetakan_forno_sagu'
  | 'gula_aren_merauke';

/** Backward-compatible alias for Stage 1 callers */
export type AcehIngredientId = DishIngredientId;

export type CookingStepId = 'ulek_bumbu' | 'tumis_daging' | 'masukkan_mi' | 'sajikan';

export type DishCardSvgKind =
  | 'mie_aceh_card'
  | 'arsik_card'
  | 'rendang_card'
  | 'pempek_card'
  | 'kerak_telor_card'
  | 'nasi_timbel_card'
  | 'gudeg_card'
  | 'rawon_card'
  | 'sate_lilit_card'
  | 'plecing_kangkung_card'
  | 'jagung_bose_card'
  | 'bubur_pedas_card'
  | 'soto_banjar_card'
  | 'nasi_bekepor_card'
  | 'coto_makassar_card'
  | 'papiong_card'
  | 'tinutuan_card'
  | 'papeda_card'
  | 'ikan_bakar_raja_ampat_card'
  | 'bakar_batu_card'
  | 'sagu_lempeng_card';

export interface DishIngredientSpec {
  id: DishIngredientId;
  name: string;
  shortLabel: string;
  badgeColor: string;
  /** Audio ID for chef explaining this ingredient when touched (1–2 short sentences) */
  audioId: string;
  /** Short friendly explanation (1–2 sentences) when student taps the 3D ingredient */
  aromaTasteSentence: string;
  catatanVerifikasi?: 'PERLU_DICEK';
  catatanDetail?: string;
}

export interface CookingStepSpec {
  id: CookingStepId;
  order: 1 | 2 | 3 | 4;
  title: string;
  actionButtonLabel: string;
  tapsNeeded: number;
  /** Key ingredients highlighted on the 3D table during this step */
  featuredIngredients: DishIngredientId[];
  /** Audio ID for chef instruction before student performs the step */
  audioId: string;
  guidePrompt: string;
  /** Audio ID for chef praise immediately after the step completes */
  doneAudioId: string;
  donePraise: string;
  soundCue: 'grind' | 'sizzle' | 'boil' | 'serve';
  illustrationKind: 'ulekan' | 'tumis' | 'rebus_mi' | 'sajikan';
  /** Optional short visual cue text shown in the cooking step progress bar */
  visualCue?: string;
  /** Optional live color-stage badge (used for Rendang stirring progression until dark brown!) */
  colorStageLabel?: string;
  colorStageHex?: string;
}

export interface CulinaryDishEntry {
  id: TraditionalDishId;
  stageLevel: number;
  name: string;
  warungName: string;
  originRegion: string;
  province: string;
  tribeName: string;
  languageName: string;
  chefName: string;
  chefRole: string;
  chefGender: VoiceGender;
  greetingPhrase: string;
  greetingMeaning: string;
  shortSummary: string;
  culturalStory: string;
  storyAudioId: string;
  cardIllustrationKind: DishCardSvgKind;
  /** Optional custom visual progression title (e.g. Rendang stirring color tracker) */
  colorProgressionTitle?: string;
  ingredients: DishIngredientSpec[];
  cookingSteps: CookingStepSpec[];
  catatanVerifikasi?: 'PERLU_DICEK';
  catatanDetail?: string;
}

export const CULINARY_BOOK_CATALOG: Record<TraditionalDishId, CulinaryDishEntry> = {
  // =========================================================================
  // STAGE 1 — MIE ACEH (BANG TEUKU HASBI) — PRESERVED ORIGINAL STAGE 1 AUDIO IDS
  // =========================================================================
  mie_aceh: {
    id: 'mie_aceh',
    stageLevel: 1,
    name: 'Mie Aceh',
    warungName: 'Warung Mie Aceh',
    originRegion: 'Banda Aceh',
    province: 'Aceh',
    tribeName: 'Suku Aceh',
    languageName: 'Bahasa Aceh',
    chefName: 'Bang Teuku Hasbi',
    chefRole: 'Juru Masak Warung Mie Aceh',
    chefGender: 'male',
    greetingPhrase: 'Peue haba?',
    greetingMeaning: 'Apa kabar?',
    shortSummary:
      'Mi kuning tebal dimasak bersama rempah kari hangat, daging sapi, emping melinjo, dan acar bawang merah segar.',
    culturalStory:
      'Mie Aceh lahir dari perpaduan budaya lokal Aceh dengan pengaruh rempah para pedagang dari India, Arab, dan Tionghoa di pesisir Sumatra. Di Aceh, hidangan ini biasa dinikmati hangat bersama keluarga atau teman di kedai sambil berbincang santai.',
    storyAudioId: 's01_mie_cerita_asal',
    cardIllustrationKind: 'mie_aceh_card',
    ingredients: [
      {
        id: 'bumbu_rempah',
        name: 'Bumbu Rempah Aceh',
        shortLabel: 'Bumbu Rempah',
        badgeColor: '#EA580C',
        audioId: 's01_ing_bumbu',
        aromaTasteSentence:
          'Ini Bumbu Rempah Aceh dari cabai merah, kunyit, jintan, dan kapulaga yang aromanya harum hangat.',
      },
      {
        id: 'daging_sapi',
        name: 'Potongan Daging Sapi',
        shortLabel: 'Daging Sapi',
        badgeColor: '#991B1B',
        audioId: 's01_ing_daging',
        aromaTasteSentence:
          'Ini potongan daging sapi segar yang membuat kuah Mie Aceh terasa gurih dan mantap.',
      },
      {
        id: 'mi_kuning',
        name: 'Mi Kuning Tebal',
        shortLabel: 'Mi Kuning',
        badgeColor: '#FACC15',
        audioId: 's01_ing_mi',
        aromaTasteSentence:
          'Ini mi kuning tebal khas Mie Aceh yang kenyal dan mudah menyerap bumbu rempah.',
      },
      {
        id: 'sayur_segar',
        name: 'Kol & Tauge Segar',
        shortLabel: 'Sayur Segar',
        badgeColor: '#22C55E',
        audioId: 's01_ing_sayur',
        aromaTasteSentence:
          'Ini irisan kol dan tauge segar yang memberi rasa renyah seimbang di setiap suapan.',
      },
      {
        id: 'pelengkap_aceh',
        name: 'Emping, Acar & Jeruk Nipis',
        shortLabel: 'Pelengkap',
        badgeColor: '#F43F5E',
        audioId: 's01_ing_pelengkap',
        aromaTasteSentence:
          'Ini emping melinjo, acar bawang merah, dan jeruk nipis yang memberi rasa gurih serta segar.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Ulek Bumbu Rempah',
        actionButtonLabel: 'Ulek Bumbu',
        tapsNeeded: 2,
        featuredIngredients: ['bumbu_rempah'],
        audioId: 's01_cook_step1',
        guidePrompt:
          'Langkah pertama, sentuh bahan di meja untuk mencium aromanya, lalu tekan Ulek Bumbu sampai bumbu rempah halus!',
        doneAudioId: 's01_cook_step1_done',
        donePraise: 'Harum sekali! Bumbu rempah Aceh sudah halus dan siap ditumis.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Tumis Bumbu & Daging',
        actionButtonLabel: 'Tumis di Wajan',
        tapsNeeded: 2,
        featuredIngredients: ['daging_sapi', 'bumbu_rempah'],
        audioId: 's01_cook_step2',
        guidePrompt:
          'Langkah kedua, kita tumis bumbu rempah bersama potongan daging sapi di wajan panas. Tekan Tumis di Wajan supaya harum!',
        doneAudioId: 's01_cook_step2_done',
        donePraise: 'Wah, dengar desisnya! Warna tumisan berubah merah keemasan dan harum sekali.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Masukkan Mi & Kaldu',
        actionButtonLabel: 'Aduk Mi & Kaldu',
        tapsNeeded: 2,
        featuredIngredients: ['mi_kuning', 'sayur_segar'],
        audioId: 's01_cook_step3',
        guidePrompt:
          'Langkah ketiga, masukkan mi kuning tebal, kol, tauge, dan kaldu hangat. Tekan Aduk Mi dan Kaldu sampai mendidih merata!',
        doneAudioId: 's01_cook_step3_done',
        donePraise: 'Mantap! Kuah rempahnya mendidih dan meresap ke dalam mi kuning tebal.',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan dengan Emping & Acar',
        actionButtonLabel: 'Sajikan ke Piring',
        tapsNeeded: 1,
        featuredIngredients: ['pelengkap_aceh'],
        audioId: 's01_cook_step4',
        guidePrompt:
          'Langkah terakhir, sajikan Mie Aceh hangat ke piring lengkap dengan emping, acar bawang merah, dan jeruk nipis!',
        doneAudioId: 's01_cook_step4_done',
        donePraise: 'Selesai! Sepiring Mie Aceh hangat dan wangi siap kamu cicipi.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
      },
    ],
  },

  // =========================================================================
  // STAGE 2 — ARSIK IKAN MAS (INANG TIURMA — DANAU TOBA, BATAK)
  // =========================================================================
  arsik_ikan_mas: {
    id: 'arsik_ikan_mas',
    stageLevel: 2,
    name: 'Arsik Ikan Mas',
    warungName: 'Dapur Arsik Danau Toba',
    originRegion: 'Danau Toba & Pulau Samosir',
    province: 'Sumatra Utara',
    tribeName: 'Suku Batak',
    languageName: 'Bahasa Batak',
    chefName: 'Inang Tiurma',
    chefRole: 'Juru Masak Dapur Danau Toba',
    chefGender: 'female',
    greetingPhrase: 'Horas!',
    greetingMeaning: 'Salam sejahtera dan sehat selalu!',
    shortSummary:
      'Ikan mas segar dimasak perlahan bersama bumbu kuning, andaliman, asam cikala, dan kacang panjang hingga bumbunya meresap.',
    culturalStory:
      'Bagi masyarakat Batak, Arsik Ikan Mas bukan sekadar masakan lezat, tetapi juga hidangan penuh doa dan kasih sayang yang sering disajikan saat menyambut tamu atau perayaan keluarga.',
    storyAudioId: 's02_kuliner_cerita',
    cardIllustrationKind: 'arsik_card',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Tradisi menyajikan Arsik Ikan Mas dalam acara adat Batak (misalnya mangupa) disederhanakan ramah anak SD-SMP.',
    ingredients: [
      {
        id: 'ikan_mas',
        name: 'Ikan Mas Segar',
        shortLabel: 'Ikan Mas',
        badgeColor: '#F59E0B',
        audioId: 's02_ing_ikan_mas',
        aromaTasteSentence:
          'Ini ikan mas segar khas perairan Danau Toba yang dagingnya lembut dan gurih.',
      },
      {
        id: 'andaliman',
        name: 'Andaliman (Merica Batak)',
        shortLabel: 'Andaliman',
        badgeColor: '#16A34A',
        audioId: 's02_ing_andaliman',
        aromaTasteSentence:
          'Ini andaliman, rempah khas tanah Batak beraroma jeruk yang memberi sensasi getir segar.',
      },
      {
        id: 'asam_cikala',
        name: 'Asam Cikala (Kecombrang)',
        shortLabel: 'Asam Cikala',
        badgeColor: '#EC4899',
        audioId: 's02_ing_asam_cikala',
        aromaTasteSentence:
          'Ini asam cikala dari buah kecombrang yang memberi rasa asam segar dan wangi harum.',
        catatanVerifikasi: 'PERLU_DICEK',
        catatanDetail: 'Penjelasan asam cikala sebagai buah kecombrang/patikala khas kuliner Batak.',
      },
      {
        id: 'kunyit_bawang_batak',
        name: 'Kunyit & Bawang Batak',
        shortLabel: 'Kunyit & Lokio',
        badgeColor: '#EAB308',
        audioId: 's02_ing_kunyit_lokio',
        aromaTasteSentence:
          'Kunyit memberi warna kuning cerah pada Arsik, dipadukan bawang Batak atau lokio yang harum.',
      },
      {
        id: 'kacang_serai',
        name: 'Kacang Panjang & Serai',
        shortLabel: 'Kacang & Serai',
        badgeColor: '#22C55E',
        audioId: 's02_ing_kacang_serai',
        aromaTasteSentence:
          'Serai dialaskan di dasar wajan supaya ikan tidak lengket, bersama kacang panjang segar.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Haluskan Bumbu Kuning & Andaliman',
        actionButtonLabel: 'Ulek Bumbu Kuning',
        tapsNeeded: 2,
        featuredIngredients: ['andaliman', 'kunyit_bawang_batak'],
        audioId: 's02_cook_step1',
        guidePrompt:
          'Langkah pertama, sentuh bahan di meja untuk mengenalnya, lalu tekan Ulek Bumbu Kuning sampai halus dan harum!',
        doneAudioId: 's02_cook_step1_done',
        donePraise: 'Harum sekali! Aroma jeruk dari andaliman dan kunyit langsung terasa.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Tata Serai & Ikan Mas di Wajan',
        actionButtonLabel: 'Tata Ikan & Bumbu',
        tapsNeeded: 2,
        featuredIngredients: ['ikan_mas', 'kacang_serai'],
        audioId: 's02_cook_step2',
        guidePrompt:
          'Langkah kedua, alasi wajan dengan batang serai lalu tata ikan mas dan lumuri bumbu kuning sampai merata!',
        doneAudioId: 's02_cook_step2_done',
        donePraise: 'Rapi sekali! Alas serai membuat ikan mas matang merata tanpa gosong.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Masak Perlahan dengan Asam Cikala',
        actionButtonLabel: 'Masak Hingga Meresap',
        tapsNeeded: 2,
        featuredIngredients: ['asam_cikala', 'kacang_serai'],
        audioId: 's02_cook_step3',
        guidePrompt:
          'Langkah ketiga, masukkan asam cikala dan kacang panjang lalu masak perlahan sampai kuah kuningnya meresap!',
        doneAudioId: 's02_cook_step3_done',
        donePraise: 'Wah, kuah kuningnya mengental indah dan meresap ke seluruh ikan mas!',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Arsik Ikan Mas Hangat',
        actionButtonLabel: 'Sajikan ke Piring',
        tapsNeeded: 1,
        featuredIngredients: ['ikan_mas', 'kacang_serai'],
        audioId: 's02_cook_step4',
        guidePrompt:
          'Langkah terakhir, angkat Arsik Ikan Mas dengan hati-hati dan sajikan hangat bersama kacang panjang!',
        doneAudioId: 's02_cook_step4_done',
        donePraise: 'Horas! Arsik Ikan Mas buatanmu siap dicicipi. Ayo rasakan kelezatannya!',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
      },
    ],
  },

  // =========================================================================
  // STAGE 3 — RENDANG MINANGKABAU (UDA RIZAL — RANAH MINANG)
  // Aksi khas: Mengaduk rendang sampai warnanya berubah cokelat tua!
  // =========================================================================
  rendang_minang: {
    id: 'rendang_minang',
    stageLevel: 3,
    name: 'Rendang Minangkabau',
    warungName: 'Dapur Rendang Ranah Minang',
    originRegion: 'Ranah Minang',
    province: 'Sumatra Barat',
    tribeName: 'Suku Minangkabau',
    languageName: 'Bahasa Minangkabau',
    chefName: 'Uda Rizal',
    chefRole: 'Juru Masak Dapur Minang',
    chefGender: 'male',
    greetingPhrase: 'Salamaik datang!',
    greetingMeaning: 'Selamat datang!',
    shortSummary:
      'Daging sapi dimasak perlahan bersama santan kental dan aneka rempah sambil terus diaduk hingga berubah warna menjadi cokelat tua.',
    culturalStory:
      'Rendang mengajarkan kesabaran, ketelitian, dan kebersamaan masyarakat Minangkabau. Karena dimasak perlahan sampai bumbunya kering cokelat tua, rendang awet dibawa merantau dan dikenal hingga seluruh dunia.',
    storyAudioId: 's03_kuliner_cerita',
    cardIllustrationKind: 'rendang_card',
    colorProgressionTitle: 'Perubahan Warna Rendang di Kuali',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Tahapan warna memasak rendang (santan -> gulai -> kalio -> rendang cokelat tua) dan kisah bekal merantau.',
    ingredients: [
      {
        id: 'daging_rendang',
        name: 'Potongan Daging Sapi',
        shortLabel: 'Daging Sapi',
        badgeColor: '#991B1B',
        audioId: 's03_ing_daging',
        aromaTasteSentence:
          'Ini potongan daging sapi pilihan yang empuk saat dimasak perlahan bersama santan dan rempah.',
      },
      {
        id: 'santan_kelapa',
        name: 'Santan Kelapa Kental',
        shortLabel: 'Santan Kelapa',
        badgeColor: '#FEF3C7',
        audioId: 's03_ing_santan',
        aromaTasteSentence:
          'Ini santan kelapa segar yang membuat kuah rendang gurih dan mengental saat diaduk lama.',
      },
      {
        id: 'cabai_bawang_minang',
        name: 'Cabai Merah & Bawang',
        shortLabel: 'Cabai & Bawang',
        badgeColor: '#DC2626',
        audioId: 's03_ing_cabai_bawang',
        aromaTasteSentence:
          'Cabai merah, bawang merah, dan bawang putih halus memberi warna hangat dan rasa rempah yang mantap.',
      },
      {
        id: 'serai_daun_kunyit',
        name: 'Serai & Daun Kunyit',
        shortLabel: 'Daun Kunyit',
        badgeColor: '#16A34A',
        audioId: 's03_ing_daun_kunyit',
        aromaTasteSentence:
          'Daun kunyit, daun jeruk, dan serai membuat aroma rendang harum semerbak sampai halaman.',
      },
      {
        id: 'lengkuas_rempah',
        name: 'Lengkuas, Jahe & Rempah',
        shortLabel: 'Lengkuas & Rempah',
        badgeColor: '#B45309',
        audioId: 's03_ing_lengkuas',
        aromaTasteSentence:
          'Lengkuas, jahe, dan aneka rempah kering melengkapi cita rasa rendang supaya kaya rasa.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Aduk Santan & Bumbu (Tahap Gulai)',
        actionButtonLabel: 'Aduk Santan Perlahan',
        tapsNeeded: 2,
        featuredIngredients: ['santan_kelapa', 'cabai_bawang_minang'],
        audioId: 's03_cook_step1',
        guidePrompt:
          'Langkah pertama, aduk santan kelapa, bumbu cabai, dan daun kunyit perlahan supaya santan tidak pecah!',
        doneAudioId: 's03_cook_step1_done',
        donePraise: 'Bagus! Kuah santan krem mulai berubah menjadi warna jingga gulai yang harum.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Tahap 1 · Santan Krem -> Gulai Jingga',
        colorStageHex: '#EA580C',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Masukkan Daging & Aduk (Tahap Kalio)',
        actionButtonLabel: 'Aduk Jadi Kalio',
        tapsNeeded: 3,
        featuredIngredients: ['daging_rendang', 'serai_daun_kunyit'],
        audioId: 's03_cook_step2',
        guidePrompt:
          'Langkah kedua, masukkan daging sapi dan aduk terus sampai kuah mengental cokelat kemerahan menjadi kalio!',
        doneAudioId: 's03_cook_step2_done',
        donePraise: 'Hebat! Kuahnya sudah mengental jadi kalio cokelat muda yang wangi sekali.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Tahap 2 · Mengental -> Kalio Cokelat Muda',
        colorStageHex: '#9A3412',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Aduk Terus Sampai Cokelat Tua!',
        actionButtonLabel: 'Aduk Hingga Cokelat Tua',
        tapsNeeded: 4,
        featuredIngredients: ['lengkuas_rempah', 'daging_rendang'],
        audioId: 's03_cook_step3',
        guidePrompt:
          'Ini rahasia rendang sejati! Terus aduk dengan sabar sampai warnanya berubah menjadi cokelat tua dan bumbunya menyatu!',
        doneAudioId: 's03_cook_step3_done',
        donePraise:
          'Rancak bana! Lihat warnanya sudah berubah cokelat tua pekat dan aromanya luar biasa!',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Tahap 3 · Matang Sempurna -> Rendang Cokelat Tua!',
        colorStageHex: '#3B1606',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Rendang Cokelat Tua',
        actionButtonLabel: 'Sajikan ke Piring',
        tapsNeeded: 1,
        featuredIngredients: ['daging_rendang'],
        audioId: 's03_cook_step4',
        guidePrompt: 'Langkah terakhir, sajikan Rendang cokelat tua buatanmu ke piring hangat!',
        doneAudioId: 's03_cook_step4_done',
        donePraise: 'Rendang Minangkabau siap dinikmati! Ayo cicipi hasil kesabaranmu memasak.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Selesai · Rendang Cokelat Tua Siap Disajikan',
        colorStageHex: '#3B1606',
      },
    ],
  },

  // =========================================================================
  // STAGE 4 — PEMPEK PALEMBANG (CEK ROS — SUNGAI MUSI, PALEMBANG)
  // =========================================================================
  pempek_palembang: {
    id: 'pempek_palembang',
    stageLevel: 4,
    name: 'Pempek Palembang',
    warungName: 'Warung Pempek Sungai Musi',
    originRegion: 'Palembang, Sungai Musi',
    province: 'Sumatra Selatan',
    tribeName: 'Suku Melayu Palembang',
    languageName: 'Bahasa Melayu Palembang',
    chefName: 'Cek Ros',
    chefRole: 'Juru Masak Warung Pempek',
    chefGender: 'female',
    greetingPhrase: 'Apo kabar?',
    greetingMeaning: 'Apa kabar?',
    shortSummary:
      'Olahan ikan giling dan tepung sagu yang kenyal gurih, disajikan bersama kuah cuko gula aren dan potongan mentimun segar.',
    culturalStory:
      'Palembang terkenal dengan kekayaan ikan dari Sungai Musi. Warga mengolah ikan segar bersama tepung sagu menjadi Pempek yang kenyal, lalu menyajikannya dengan kuah cuko asam-manis yang menyegarkan.',
    storyAudioId: 's04_kuliner_cerita',
    cardIllustrationKind: 'pempek_card',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Ringkasan asal-usul Pempek yang dikaitkan dengan kekayaan ikan Sungai Musi tanpa mengarang detail sejarah yang belum diverifikasi.',
    ingredients: [
      {
        id: 'ikan_giling',
        name: 'Ikan Giling Segar',
        shortLabel: 'Ikan Giling',
        badgeColor: '#38BDF8',
        audioId: 's04_ing_ikan_giling',
        aromaTasteSentence:
          'Pempek asli memakai ikan giling segar seperti ikan tenggiri atau gabus supaya rasanya gurih alami.',
      },
      {
        id: 'tepung_sagu',
        name: 'Tepung Sagu / Tapioka',
        shortLabel: 'Tepung Sagu',
        badgeColor: '#F8FAFC',
        audioId: 's04_ing_tepung_sagu',
        aromaTasteSentence:
          'Tepung sagu diuleni perlahan bersama ikan giling agar tekstur pempek kenyal lembut dan tidak keras.',
      },
      {
        id: 'telur_isian',
        name: 'Telur Isian Kapal Selam',
        shortLabel: 'Telur',
        badgeColor: '#FACC15',
        audioId: 's04_ing_telur',
        aromaTasteSentence:
          'Telur menjadi isian istimewa untuk Pempek Kapal Selam yang bentuknya seperti kantung bundar.',
      },
      {
        id: 'gula_aren_asam',
        name: 'Gula Aren & Asam Jawa',
        shortLabel: 'Bahan Cuko',
        badgeColor: '#78350F',
        audioId: 's04_ing_cuko',
        aromaTasteSentence:
          'Gula aren hitam dan asam jawa dimasak menjadi kuah cuko yang manis, asam, dan segar khas Palembang.',
      },
      {
        id: 'bawang_timun',
        name: 'Bawang Putih & Mentimun',
        shortLabel: 'Timun Segar',
        badgeColor: '#22C55E',
        audioId: 's04_ing_timun',
        aromaTasteSentence:
          'Bawang putih mengharumkan kuah cuko, sedangkan potongan mentimun segar membuat makan pempek makin nikmat.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Aduk Adonan Ikan & Sagu',
        actionButtonLabel: 'Aduk Adonan Pempek',
        tapsNeeded: 2,
        featuredIngredients: ['ikan_giling', 'tepung_sagu'],
        audioId: 's04_cook_step1',
        guidePrompt:
          'Langkah pertama, aduk ikan giling segar dengan tepung sagu perlahan sampai adonan lembut dan bisa dibentuk!',
        doneAudioId: 's04_cook_step1_done',
        donePraise: 'Pas sekali! Adonan pempeknya lembut dan siap dibentuk.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Bentuk Pempek & Masak Cuko',
        actionButtonLabel: 'Bentuk & Masak Cuko',
        tapsNeeded: 2,
        featuredIngredients: ['telur_isian', 'gula_aren_asam'],
        audioId: 's04_cook_step2',
        guidePrompt:
          'Langkah kedua, bentuk Pempek Lenjer dan Kapal Selam isi telur, sambil memasak kuah cuko gula aren!',
        doneAudioId: 's04_cook_step2_done',
        donePraise: 'Rapi nian! Bentuk pempeknya cantik dan aroma kuah cuko gula arennya wangi sekali.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Rebus & Goreng Hingga Keemasan',
        actionButtonLabel: 'Rebus & Goreng Pempek',
        tapsNeeded: 2,
        featuredIngredients: ['ikan_giling', 'telur_isian'],
        audioId: 's04_cook_step3',
        guidePrompt:
          'Langkah ketiga, rebus pempek sampai mengapung lalu goreng sebentar hingga kulit luarnya kuning keemasan!',
        doneAudioId: 's04_cook_step3_done',
        donePraise: 'Wah, pempeknya mengembang kenyal dan berwarna kuning keemasan!',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan dengan Kuah Cuko & Timun',
        actionButtonLabel: 'Sajikan Pempek & Cuko',
        tapsNeeded: 1,
        featuredIngredients: ['gula_aren_asam', 'bawang_timun'],
        audioId: 's04_cook_step4',
        guidePrompt:
          'Langkah terakhir, potong pempek hangat lalu sajikan bersama kuah cuko dan potongan mentimun segar!',
        doneAudioId: 's04_cook_step4_done',
        donePraise: 'Pempek Palembang siap disantap! Ayo cicipi gurihnya pempek dan segarnya cuko.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
      },
    ],
  },

  // =========================================================================
  // STAGE 5A — KERAK TELOR BETAWI (BANG UDIN)
  // =========================================================================
  kerak_telor: {
    id: 'kerak_telor',
    stageLevel: 5,
    name: 'Kerak Telor Betawi',
    warungName: 'Angkringan Kerak Telor Betawi',
    originRegion: 'Jakarta',
    province: 'DKI Jakarta',
    tribeName: 'Suku Betawi',
    languageName: 'Bahasa Betawi',
    chefName: 'Bang Udin',
    chefRole: 'Juru Masak Kerak Telor Betawi',
    chefGender: 'male',
    greetingPhrase: 'Apa kabar, Bang dan Mpok?',
    greetingMeaning: 'Sapaan ramah khas Betawi',
    shortSummary:
      'Makanan tradisional Betawi dari beras ketan dan telur yang dimasak di atas tungku arang, lalu dibalik di atas bara hingga garing harum bertabur serundeng kelapa.',
    culturalStory:
      'Kerak Telor dimasak tanpa minyak goreng di wajan cekung di atas bara arang. Setelah adonan ketan dan telur setengah matang, juru masak membalik wajan menghadap bara agar permukaannya renyah dan harum!',
    storyAudioId: 's05_kerak_story',
    cardIllustrationKind: 'kerak_telor_card',
    colorProgressionTitle: 'Matangnya Kerak Telor di Atas Bara',
    ingredients: [
      {
        id: 'beras_ketan',
        name: 'Beras Ketan Putih',
        shortLabel: 'Beras Ketan',
        badgeColor: '#FDE68A',
        audioId: 's05_kerak_ing_ketan',
        aromaTasteSentence:
          'Beras ketan yang sudah direndam menjadi dasar Kerak Telor. Saat dipanaskan di wajan, ketan berubah lembut sekaligus garing di tepiannya.',
      },
      {
        id: 'telur_bebek',
        name: 'Telur Bebek / Ayam',
        shortLabel: 'Telur',
        badgeColor: '#FBBF24',
        audioId: 's05_kerak_ing_telur',
        aromaTasteSentence:
          'Telur dikocok bersama bumbu dan ketan hingga menyatu gurih. Telur bebek sering dipilih karena rasanya makin kaya dan lembut.',
      },
      {
        id: 'serundeng_kelapa',
        name: 'Serundeng Kelapa Sangrai',
        shortLabel: 'Serundeng',
        badgeColor: '#D97706',
        audioId: 's05_kerak_ing_serundeng',
        aromaTasteSentence:
          'Serundeng dibuat dari kelapa parut sangrai berbumbu manis gurih. Taburan ini memberi wangi khas Kerak Telor Betawi!',
      },
      {
        id: 'ebi_sangrai',
        name: 'Ebi Halus & Bumbu',
        shortLabel: 'Ebi & Bumbu',
        badgeColor: '#EA580C',
        audioId: 's05_kerak_ing_ebi',
        aromaTasteSentence:
          'Ebi udang kering sangrai bersama merica dan jahe halus membuat aroma Kerak Telor makin sedap tanpa perlu banyak minyak.',
      },
      {
        id: 'bawang_goreng_betawi',
        name: 'Bawang Merah Goreng',
        shortLabel: 'Bawang Goreng',
        badgeColor: '#92400E',
        audioId: 's05_kerak_ing_bawang',
        aromaTasteSentence:
          'Bawang goreng renyah ditaburkan paling akhir di atas Kerak Telor hangat supaya makin wangi saat disantap!',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Masak Ketan di Wajan Arang',
        actionButtonLabel: 'Tuang Ketan & Air',
        tapsNeeded: 2,
        featuredIngredients: ['beras_ketan'],
        audioId: 's05_kerak_step1',
        guidePrompt:
          'Langkah pertama, tuang beras ketan dan sedikit air ke wajan di atas bara arang sampai setengah matang!',
        doneAudioId: 's05_kerak_step1_done',
        donePraise: 'Pas banget! Ketannya sudah mulai harum dan lengket rapi di wajan.',
        soundCue: 'boil',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Ketan Putih Hangat',
        colorStageHex: '#FEF3C7',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Campur Telur, Ebi & Serundeng',
        actionButtonLabel: 'Aduk Telur & Bumbu',
        tapsNeeded: 2,
        featuredIngredients: ['telur_bebek', 'ebi_sangrai', 'serundeng_kelapa'],
        audioId: 's05_kerak_step2',
        guidePrompt:
          'Langkah kedua, masukkan telur, ebi halus, dan sebagian serundeng lalu ratakan tipis di seluruh permukaan wajan!',
        doneAudioId: 's05_kerak_step2_done',
        donePraise: 'Mantap! Adonan telur dan ketannya rata sekali di wajan.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Kuning Telur Gurih',
        colorStageHex: '#FBBF24',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Panggang di Atas Bara Arang',
        actionButtonLabel: 'Matangkan di Atas Bara',
        tapsNeeded: 2,
        featuredIngredients: ['telur_bebek', 'serundeng_kelapa'],
        audioId: 's05_kerak_step3',
        guidePrompt:
          'Langkah ketiga, panaskan permukaan kerak menghadap bara arang agar matang merata dan harum menggoda!',
        doneAudioId: 's05_kerak_step3_done',
        donePraise: 'Wah, permukaannya kecokelatan renyah dan tidak gosong sama sekali!',
        soundCue: 'sizzle',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Keemasan Renyah',
        colorStageHex: '#D97706',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Taburi Serundeng & Bawang Goreng',
        actionButtonLabel: 'Sajikan Kerak Telor',
        tapsNeeded: 1,
        featuredIngredients: ['serundeng_kelapa', 'bawang_goreng_betawi'],
        audioId: 's05_kerak_step4',
        guidePrompt:
          'Langkah terakhir, angkat Kerak Telor ke piring beralas daun lalu taburi serundeng kelapa dan bawang goreng!',
        doneAudioId: 's05_kerak_step4_done',
        donePraise: 'Kerak Telor Betawi siap dinikmati! Gurih, hangat, dan wangi arang tradisional.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Kerak Telor Siap Santap',
        colorStageHex: '#B45309',
      },
    ],
  },

  // =========================================================================
  // STAGE 5B — NASI TIMBEL SUNDA (MANG ASEP)
  // =========================================================================
  nasi_timbel: {
    id: 'nasi_timbel',
    stageLevel: 5,
    name: 'Nasi Timbel Sunda',
    warungName: 'Saung Nasi Timbel Sunda',
    originRegion: 'Jawa Barat (Tanah Sunda)',
    province: 'Jawa Barat',
    tribeName: 'Suku Sunda',
    languageName: 'Bahasa Sunda',
    chefName: 'Mang Asep',
    chefRole: 'Juru Masak Nasi Timbel Sunda',
    chefGender: 'male',
    greetingPhrase: 'Sampurasun!',
    greetingMeaning: 'Permisi / Salam hormat khas Sunda',
    shortSummary:
      'Nasi hangat khas Sunda yang dibungkus daun pisang hingga beraroma wangi, disajikan bersama lauk goreng, lalapan segar, dan sambal.',
    culturalStory:
      'Dahulu Nasi Timbel menjadi bekal para petani Sunda ke sawah karena bungkusan daun pisang menjaga nasi tetap hangat, pulen, dan harum alami. Berbeda dengan Kerak Telor Betawi, Nasi Timbel menonjolkan kesegaran lalapan dan wangi daun pisang.',
    storyAudioId: 's05_timbel_story',
    cardIllustrationKind: 'nasi_timbel_card',
    ingredients: [
      {
        id: 'nasi_pulen_sunda',
        name: 'Nasi Putih Pulen Hangat',
        shortLabel: 'Nasi Pulen',
        badgeColor: '#F8FAFC',
        audioId: 's05_timbel_ing_nasi',
        aromaTasteSentence:
          'Nasi putih hangat dan pulen menjadi inti Nasi Timbel. Panas nasi membuat aroma wangi daun pisang keluar alami.',
      },
      {
        id: 'daun_pisang_sunda',
        name: 'Daun Pisang Segar',
        shortLabel: 'Daun Pisang',
        badgeColor: '#22C55E',
        audioId: 's05_timbel_ing_daun',
        aromaTasteSentence:
          'Daun pisang bersih dilayukan sebentar di atas api agar lentur saat membungkus nasi dan memberi aroma harum khas Sunda.',
      },
      {
        id: 'lauk_ayam_tempe',
        name: 'Ayam Goreng, Tahu & Tempe',
        shortLabel: 'Lauk Gurih',
        badgeColor: '#D97706',
        audioId: 's05_timbel_ing_lauk',
        aromaTasteSentence:
          'Ayam goreng berbumbu kuning bersama tahu dan tempe goreng melengkapi gizi dan rasa gurih Nasi Timbel.',
      },
      {
        id: 'lalapan_segar',
        name: 'Lalapan Sayur Segar',
        shortLabel: 'Lalapan',
        badgeColor: '#4ADE80',
        audioId: 's05_timbel_ing_lalapan',
        aromaTasteSentence:
          'Kemangi, mentimun, dan selada segar yang disebut lalapan adalah ciri khas kuliner Sunda yang menyegarkan.',
      },
      {
        id: 'sambal_terasi_sunda',
        name: 'Sambal Khas Sunda',
        shortLabel: 'Sambal',
        badgeColor: '#EF4444',
        audioId: 's05_timbel_ing_sambal',
        aromaTasteSentence:
          'Sambal dadak dari tomat segar, cabai, dan sedikit terasi melengkapi Nasi Timbel dengan rasa pedas segar secukupnya.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Siapkan Daun Pisang Harum',
        actionButtonLabel: 'Layukan Daun Pisang',
        tapsNeeded: 2,
        featuredIngredients: ['daun_pisang_sunda'],
        audioId: 's05_timbel_step1',
        guidePrompt:
          'Langkah pertama, bersihkan dan layukan daun pisang sebentar di atas panas api supaya lentur dan tidak robek!',
        doneAudioId: 's05_timbel_step1_done',
        donePraise: 'Sae pisan! Daun pisangnya sudah lentur dan harum segar.',
        soundCue: 'sizzle',
        illustrationKind: 'ulekan',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Bungkus Nasi Hangat Jadi Timbel',
        actionButtonLabel: 'Gulung Nasi Timbel',
        tapsNeeded: 2,
        featuredIngredients: ['nasi_pulen_sunda', 'daun_pisang_sunda'],
        audioId: 's05_timbel_step2',
        guidePrompt:
          'Langkah kedua, letakkan nasi hangat di atas daun pisang lalu gulung padat dan lipat kedua ujungnya dengan rapi!',
        doneAudioId: 's05_timbel_step2_done',
        donePraise: 'Rapi sekali! Gulungan Nasi Timbelmu padat dan wangi daun pisang.',
        soundCue: 'grind',
        illustrationKind: 'tumis',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Siapkan Lauk & Lalapan Segar',
        actionButtonLabel: 'Susun Lauk & Lalapan',
        tapsNeeded: 2,
        featuredIngredients: ['lauk_ayam_tempe', 'lalapan_segar'],
        audioId: 's05_timbel_step3',
        guidePrompt:
          'Langkah ketiga, susun ayam goreng, tahu, tempe, dan lalapan kemangi serta mentimun segar di piring anyaman!',
        doneAudioId: 's05_timbel_step3_done',
        donePraise: 'Segar dan menggugah selera! Warna hijau lalapan terlihat cantik sekali.',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Nasi Timbel Lengkap',
        actionButtonLabel: 'Sajikan Nasi Timbel',
        tapsNeeded: 1,
        featuredIngredients: ['nasi_pulen_sunda', 'sambal_terasi_sunda'],
        audioId: 's05_timbel_step4',
        guidePrompt:
          'Langkah terakhir, letakkan bungkusan Nasi Timbel hangat bersama sambal segar di piring anyaman bambu!',
        doneAudioId: 's05_timbel_step4_done',
        donePraise: 'Nasi Timbel Sunda siap disantap! Harum daun pisang dan segar lalapannya luar biasa.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
      },
    ],
  },

  // =========================================================================
  // STAGE 6 — GUDEG YOGYAKARTA (MBOK WATI)
  // =========================================================================
  gudeg_jogja: {
    id: 'gudeg_jogja',
    stageLevel: 6,
    name: 'Gudeg Yogyakarta',
    warungName: 'Dapur Gudeg Yogyakarta',
    originRegion: 'Yogyakarta',
    province: 'DI Yogyakarta',
    tribeName: 'Suku Jawa',
    languageName: 'Bahasa Jawa',
    chefName: 'Mbok Wati',
    chefRole: 'Juru Masak Gudeg Yogyakarta',
    chefGender: 'female',
    greetingPhrase: 'Sugeng rawuh!',
    greetingMeaning: 'Selamat datang! (Bahasa Jawa)',
    shortSummary:
      'Masakan nangka muda khas Yogyakarta yang dimasak perlahan bersama gula jawa, santan, dan daun jati hingga berwarna cokelat kemerahan dan bercita rasa manis gurih.',
    culturalStory:
      'Memasak Gudeg membutuhkan kesabaran tinggi karena nangka muda dimasak perlahan berjam-jam dengan api kecil. Daun jati memberi warna cokelat kemerahan alami, lalu disantap bersama kuah santan areh, sambal krecek, dan telur pindang.',
    storyAudioId: 's06_dish_story',
    cardIllustrationKind: 'gudeg_card',
    colorProgressionTitle: 'Perubahan Warna Gudeg Saat Dimasak Perlahan',
    ingredients: [
      {
        id: 'nangka_muda',
        name: 'Nangka Muda (Gori)',
        shortLabel: 'Nangka Muda',
        badgeColor: '#FDE68A',
        audioId: 's06_ing_nangka',
        aromaTasteSentence:
          'Nangka muda atau gori dipotong kecil-kecil sebagai bahan utama Gudeg. Saat dimasak lama, teksturnya menjadi sangat empuk dan menyerap bumbu.',
      },
      {
        id: 'gula_jawa',
        name: 'Gula Jawa (Gula Merah)',
        shortLabel: 'Gula Jawa',
        badgeColor: '#B45309',
        audioId: 's06_ing_gula',
        aromaTasteSentence:
          'Gula jawa memberi rasa manis lembut khas Gudeg Yogyakarta sekaligus memperkaya warna cokelat hangatnya.',
      },
      {
        id: 'santan_gudeg',
        name: 'Santan Kelapa & Kuah Areh',
        shortLabel: 'Santan & Areh',
        badgeColor: '#FEF9C3',
        audioId: 's06_ing_santan',
        aromaTasteSentence:
          'Santan kelapa dimasak sampai kental menjadi areh yang gurih lembut untuk menyeimbangkan rasa manis Gudeg.',
      },
      {
        id: 'daun_jati_rempah',
        name: 'Daun Jati, Salam & Lengkuas',
        shortLabel: 'Daun Jati & Rempah',
        badgeColor: '#9A3412',
        audioId: 's06_ing_daunjati',
        aromaTasteSentence:
          'Daun jati muda memberi warna merah kecokelatan alami pada Gudeg, sedangkan daun salam, lengkuas, dan ketumbar membuat aromanya harum.',
      },
      {
        id: 'krecek_telur_pindang',
        name: 'Telur Pindang & Krecek',
        shortLabel: 'Telur & Krecek',
        badgeColor: '#EA580C',
        audioId: 's06_ing_pelengkap',
        aromaTasteSentence:
          'Telur pindang berbumbu cokelat dan sambal goreng krecek melengkapi Gudeg agar rasanya perpaduan manis, gurih, dan sedikit pedas.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Haluskan Bumbu & Tata Daun Jati',
        actionButtonLabel: 'Haluskan Bumbu Gudeg',
        tapsNeeded: 2,
        featuredIngredients: ['daun_jati_rempah', 'gula_jawa'],
        audioId: 's06_cook_step1',
        guidePrompt:
          'Langkah pertama, haluskan bawang, kemiri, dan ketumbar lalu tata daun jati di dasar kuali bersama nangka muda!',
        doneAudioId: 's06_cook_step1_done',
        donePraise: 'Rapi sekali! Daun jati dan bumbu halusnya sudah wangi semerbak.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Nangka Muda Krem',
        colorStageHex: '#FDE68A',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Tuang Santan & Gula Jawa',
        actionButtonLabel: 'Tuang Santan & Gula',
        tapsNeeded: 2,
        featuredIngredients: ['nangka_muda', 'gula_jawa', 'santan_gudeg'],
        audioId: 's06_cook_step2',
        guidePrompt:
          'Langkah kedua, tuangkan santan kelapa dan gula jawa ke dalam kuali lalu masak perlahan dengan api kecil!',
        doneAudioId: 's06_cook_step2_done',
        donePraise: 'Bagus! Kuah santannya mulai menyatu dengan gula jawa menjadi kuning kecokelatan.',
        soundCue: 'boil',
        illustrationKind: 'tumis',
        colorStageLabel: 'Cokelat Muda Hangat',
        colorStageHex: '#D97706',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Masak Perlahan Hingga Cokelat Kemerahan',
        actionButtonLabel: 'Ungkep Gudeg Sabar',
        tapsNeeded: 3,
        featuredIngredients: ['nangka_muda', 'daun_jati_rempah'],
        audioId: 's06_cook_step3',
        guidePrompt:
          'Langkah ketiga, masak Gudeg dengan sabar sampai kuah menyusut dan warna nangka berubah cokelat kemerahan empuk!',
        doneAudioId: 's06_cook_step3_done',
        donePraise: 'Alhamdulillah, sabar sekali kamu! Warna Gudegnya sudah cokelat kemerahan dan empuk.',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Cokelat Kemerahan Empuk',
        colorStageHex: '#9A3412',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan dengan Kuah Areh, Krecek & Telur',
        actionButtonLabel: 'Sajikan Gudeg Jogja',
        tapsNeeded: 1,
        featuredIngredients: ['santan_gudeg', 'krecek_telur_pindang'],
        audioId: 's06_cook_step4',
        guidePrompt:
          'Langkah terakhir, sajikan Gudeg hangat di atas nasi dengan siraman areh gurih, telur pindang, dan krecek!',
        doneAudioId: 's06_cook_step4_done',
        donePraise: 'Gudeg Yogyakarta siap dinikmati! Manis lembutnya berpadu pas dengan areh dan krecek.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Gudeg Siap Santap',
        colorStageHex: '#7C2D12',
      },
    ],
  },

  // =========================================================================
  // STAGE 7 — RAWON JAWA TIMUR (CAK SLAMET)
  // =========================================================================
  rawon_jatim: {
    id: 'rawon_jatim',
    stageLevel: 7,
    name: 'Rawon Jawa Timur',
    warungName: 'Warung Rawon Jawa Timur',
    originRegion: 'Jawa Timur',
    province: 'Jawa Timur',
    tribeName: 'Masyarakat Jawa Timur',
    languageName: 'Bahasa Jawa Timuran',
    chefName: 'Cak Slamet',
    chefRole: 'Juru Masak Rawon Jawa Timur',
    chefGender: 'male',
    greetingPhrase: 'Piye kabare, Rek?',
    greetingMeaning: 'Apa kabar, teman? (Sapaan akrab Jawa Timur)',
    shortSummary:
      'Sup daging sapi berkuah hitam pekat khas Jawa Timur yang mendapat warna alami dan aroma gurih dari buah kluwek, disajikan bersama tauge pendek dan telur asin.',
    culturalStory:
      'Warna hitam pekat kuah Rawon bukan dari kecap atau pewarna buatan, melainkan dari daging biji buah kluwek yang sudah melalui proses pengolahan dan fermentasi aman. Rawon adalah salah satu sup tradisional tertua dan paling dibanggakan di Jawa Timur!',
    storyAudioId: 's07_dish_story',
    cardIllustrationKind: 'rawon_card',
    colorProgressionTitle: 'Perubahan Warna Kuah Rawon Berkat Kluwek',
    ingredients: [
      {
        id: 'daging_sapi_rawon',
        name: 'Daging Sapi Sandung Lamur',
        shortLabel: 'Daging Sapi',
        badgeColor: '#B91C1C',
        audioId: 's07_ing_daging',
        aromaTasteSentence:
          'Potongan daging sapi direbus perlahan sampai empuk sehingga kaldunya gurih dan menyerap bumbu hitam kluwek.',
      },
      {
        id: 'kluwek_hitam',
        name: 'Buah Kluwek Hitam',
        shortLabel: 'Kluwek',
        badgeColor: '#1C1917',
        audioId: 's07_ing_kluwek',
        aromaTasteSentence:
          'Inilah rahasia Rawon: biji buah kluwek yang telah diolah dan difermentasi aman! Kluwek memberi warna hitam pekat alami dan rasa gurih khas.',
      },
      {
        id: 'bawang_rempah_rawon',
        name: 'Bawang, Kemiri & Ketumbar',
        shortLabel: 'Bumbu Rempah',
        badgeColor: '#F59E0B',
        audioId: 's07_ing_rempah',
        aromaTasteSentence:
          'Bawang merah, bawang putih, kemiri, dan ketumbar dihaluskan bersama kluwek untuk menciptakan kaldu Rawon yang harum sedap.',
      },
      {
        id: 'daun_jeruk_serai',
        name: 'Daun Jeruk & Serai',
        shortLabel: 'Daun Jeruk & Serai',
        badgeColor: '#22C55E',
        audioId: 's07_ing_serai',
        aromaTasteSentence:
          'Daun jeruk purut, serai, dan lengkuas memberi wangi segar yang menyeimbangkan kekayaan rasa kuah hitam Rawon.',
      },
      {
        id: 'tauge_telur_asin',
        name: 'Tauge Pendek & Telur Asin',
        shortLabel: 'Tauge & Telur Asin',
        badgeColor: '#FDE047',
        audioId: 's07_ing_pelengkap',
        aromaTasteSentence:
          'Tauge pendek segar yang renyah dan telur asin gurih adalah pasangan setia semangkuk Rawon hangat di Jawa Timur!',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Haluskan Kluwek & Bumbu Rempah',
        actionButtonLabel: 'Ulek Kluwek & Bumbu',
        tapsNeeded: 2,
        featuredIngredients: ['kluwek_hitam', 'bawang_rempah_rawon'],
        audioId: 's07_cook_step1',
        guidePrompt:
          'Langkah pertama, ulek daging kluwek hitam bersama bawang merah, bawang putih, dan kemiri sampai halus merata!',
        doneAudioId: 's07_cook_step1_done',
        donePraise: 'Jos tenan! Bumbu kluweknya halus dan langsung berwarna hitam pekat harum.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Pasta Bumbu Kluwek',
        colorStageHex: '#44403C',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Tumis Bumbu Kluwek, Serai & Daun Jeruk',
        actionButtonLabel: 'Tumis Bumbu Harum',
        tapsNeeded: 2,
        featuredIngredients: ['kluwek_hitam', 'daun_jeruk_serai'],
        audioId: 's07_cook_step2',
        guidePrompt:
          'Langkah kedua, tumis bumbu kluwek halus bersama daun jeruk dan serai hingga aroma gurihnya keluar!',
        doneAudioId: 's07_cook_step2_done',
        donePraise: 'Wah, wangi kluwek dan daun jeruknya langsung bikin lapar!',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Tumisan Cokelat Gelap',
        colorStageHex: '#292524',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Didihkan Bersama Daging Sapi Hingga Pekat',
        actionButtonLabel: 'Rebus Kuah Rawon',
        tapsNeeded: 2,
        featuredIngredients: ['daging_sapi_rawon', 'kluwek_hitam'],
        audioId: 's07_cook_step3',
        guidePrompt:
          'Langkah ketiga, masukkan tumisan kluwek ke panci rebusan daging sapi hingga kuah berubah hitam pekat dan daging empuk!',
        doneAudioId: 's07_cook_step3_done',
        donePraise: 'Sempurna! Kuah Rawon sudah hitam pekat alami dan daging sapinya empuk sekali.',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Kuah Hitam Pekat Kluwek',
        colorStageHex: '#18120F',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan dengan Tauge Pendek & Telur Asin',
        actionButtonLabel: 'Sajikan Rawon Hangat',
        tapsNeeded: 1,
        featuredIngredients: ['daging_sapi_rawon', 'tauge_telur_asin'],
        audioId: 's07_cook_step4',
        guidePrompt:
          'Langkah terakhir, tuang Rawon hangat ke mangkuk lalu lengkapi dengan tauge pendek segar dan telur asin!',
        doneAudioId: 's07_cook_step4_done',
        donePraise: 'Rawon Jawa Timur siap dinikmati! Gurih, hangat, dan penuh cerita rempah Nusantara.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Rawon Siap Santap',
        colorStageHex: '#0F0B0A',
      },
    ],
  },

  // =========================================================================
  // STAGE 8 — SATE LILIT BALI (BLI KOMANG)
  // =========================================================================
  sate_lilit: {
    id: 'sate_lilit',
    stageLevel: 8,
    name: 'Sate Lilit Bali',
    warungName: 'Dapur Sate Lilit Bali',
    originRegion: 'Bali',
    province: 'Bali',
    tribeName: 'Suku Bali',
    languageName: 'Bahasa Bali',
    chefName: 'Bli Komang',
    chefRole: 'Juru Masak Sate Lilit Bali',
    chefGender: 'male',
    greetingPhrase: 'Om Swastiastu!',
    greetingMeaning: 'Semoga dalam keadaan selamat dan sejahtera (Salam hormat Bali)',
    shortSummary:
      'Sate khas Bali dari daging ikan atau ayam cincang, kelapa parut, dan bumbu base genep yang dililitkan pada batang serai lalu dipanggang harum.',
    culturalStory:
      'Berbeda dari sate lain yang ditusuk potongan daging, Sate Lilit Bali dibuat dengan melilitkan adonan ikan atau ayam cincang berbumbu pada batang serai atau bambu pipih. Melilit bersama-sama melambangkan persatuan dan kerukunan warga Bali.',
    storyAudioId: 's08_dish_story',
    cardIllustrationKind: 'sate_lilit_card',
    colorProgressionTitle: 'Pematangan Sate Lilit di Atas Bara',
    ingredients: [
      {
        id: 'ikan_cincang_bali',
        name: 'Ikan Laut / Ayam Cincang Halus',
        shortLabel: 'Ikan Cincang',
        badgeColor: '#F97316',
        audioId: 's08_ing_ikan',
        aromaTasteSentence:
          'Ikan laut segar atau daging ayam dicincang halus agar mudah menyatu dengan kelapa parut dan menempel rapi di batang serai.',
      },
      {
        id: 'kelapa_parut_bali',
        name: 'Kelapa Parut Muda',
        shortLabel: 'Kelapa Parut',
        badgeColor: '#FEF9C3',
        audioId: 's08_ing_kelapa',
        aromaTasteSentence:
          'Kelapa parut membuat tekstur Sate Lilit empuk, lembut, dan mengeluarkan wangi gurih saat dipanggang di atas bara.',
      },
      {
        id: 'base_genep_bali',
        name: 'Bumbu Base Genep Bali',
        shortLabel: 'Base Genep',
        badgeColor: '#EAB308',
        audioId: 's08_ing_basegenep',
        aromaTasteSentence:
          'Base Genep adalah racikan bumbu lengkap khas Bali dari kunyit, jahe, lengkuas, kencur, serai, dan bawang yang harum sekali!',
      },
      {
        id: 'batang_serai_bali',
        name: 'Batang Serai Segar',
        shortLabel: 'Batang Serai',
        badgeColor: '#84CC16',
        audioId: 's08_ing_serai',
        aromaTasteSentence:
          'Batang serai dipakai sebagai tusuk Sate Lilit! Saat dibakar, sari wangi serai meresap langsung dari bagian dalam sate.',
      },
      {
        id: 'daun_jeruk_bali',
        name: 'Irisan Daun Jeruk Purut',
        shortLabel: 'Daun Jeruk',
        badgeColor: '#22C55E',
        audioId: 's08_ing_daunjeruk',
        aromaTasteSentence:
          'Irisan halus daun jeruk purut menambah kesegaran wangi di setiap gigitan Sate Lilit Bali.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Haluskan Bumbu Base Genep',
        actionButtonLabel: 'Ulek Base Genep',
        tapsNeeded: 2,
        featuredIngredients: ['base_genep_bali', 'daun_jeruk_bali'],
        audioId: 's08_cook_step1',
        guidePrompt:
          'Langkah pertama, haluskan rempah kunyit, lengkuas, kencur, dan bawang menjadi bumbu Base Genep Bali yang harum!',
        doneAudioId: 's08_cook_step1_done',
        donePraise: 'Harum sekali! Warna kuning keemasan Base Genep Bali sudah siap dicampur.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Adonan Bumbu Base Genep',
        colorStageHex: '#EAB308',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Aduk Ikan Cincang, Kelapa & Bumbu',
        actionButtonLabel: 'Aduk Adonan Sate',
        tapsNeeded: 2,
        featuredIngredients: ['ikan_cincang_bali', 'kelapa_parut_bali'],
        audioId: 's08_cook_step2',
        guidePrompt:
          'Langkah kedua, aduk ikan cincang, kelapa parut, daun jeruk, dan bumbu Base Genep sampai menyatu lembut!',
        doneAudioId: 's08_cook_step2_done',
        donePraise: 'Pas sekali! Adonan Sate Lilit sudah lembut dan harum rempah.',
        soundCue: 'grind',
        illustrationKind: 'tumis',
        colorStageLabel: 'Adonan Siap Dililit',
        colorStageHex: '#F59E0B',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Lilitkan di Batang Serai & Panggang',
        actionButtonLabel: 'Lilit & Panggang Sate',
        tapsNeeded: 2,
        featuredIngredients: ['batang_serai_bali', 'ikan_cincang_bali'],
        audioId: 's08_cook_step3',
        guidePrompt:
          'Langkah ketiga, lilitkan adonan pada batang serai dengan rapi lalu panggang di atas bara sampai kuning kecokelatan!',
        doneAudioId: 's08_cook_step3_done',
        donePraise: 'Wah, aroma serai dan kelapa panggangnya harum semerbak sampai halaman!',
        soundCue: 'sizzle',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Sate Panggang Keemasan',
        colorStageHex: '#D97706',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Sate Lilit Bali Hangat',
        actionButtonLabel: 'Sajikan Sate Lilit',
        tapsNeeded: 1,
        featuredIngredients: ['batang_serai_bali', 'daun_jeruk_bali'],
        audioId: 's08_cook_step4',
        guidePrompt:
          'Langkah terakhir, susun Sate Lilit Bali hangat di atas piring beralas daun pisang!',
        doneAudioId: 's08_cook_step4_done',
        donePraise: 'Suksma! Sate Lilit Bali buatanmu siap dinikmati bersama teman dan keluarga.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Sate Lilit Siap Santap',
        colorStageHex: '#B45309',
      },
    ],
  },

  // =========================================================================
  // STAGE 9 — PLECING KANGKUNG LOMBOK (INAQ SARI)
  // =========================================================================
  plecing_kangkung: {
    id: 'plecing_kangkung',
    stageLevel: 9,
    name: 'Plecing Kangkung Lombok',
    warungName: 'Warung Plecing Kangkung Sasak',
    originRegion: 'Lombok',
    province: 'Nusa Tenggara Barat',
    tribeName: 'Suku Sasak',
    languageName: 'Bahasa Sasak',
    chefName: 'Inaq Sari',
    chefRole: 'Juru Masak Plecing Kangkung Lombok',
    chefGender: 'female',
    greetingPhrase: 'Berembe kabar?',
    greetingMeaning: 'Apa kabar? (Sapaan ramah Bahasa Sasak)',
    shortSummary:
      'Kangkung air khas Lombok yang renyah dan hijau segar, disajikan bersama sambal tomat segar, tauge, kacang tanah goreng, dan perasan jeruk limau.',
    culturalStory:
      'Kangkung Lombok tumbuh subur di aliran sungai berair jernih sekitar kaki Gunung Rinjani sehingga batangnya besar, renyah, dan segar. Inilah sebabnya Plecing Kangkung menjadi sayur kebanggaan Suku Sasak di Pulau Lombok.',
    storyAudioId: 's09_dish_story',
    cardIllustrationKind: 'plecing_kangkung_card',
    colorProgressionTitle: 'Kesegaran Plecing Kangkung Lombok',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Versi sambal Plecing Kangkung ramah anak (pedas ringan dengan tomat segar dan sedikit terasi bakar Lombok).',
    ingredients: [
      {
        id: 'kangkung_lombok',
        name: 'Kangkung Air Khas Lombok',
        shortLabel: 'Kangkung Lombok',
        badgeColor: '#16A34A',
        audioId: 's09_ing_kangkung',
        aromaTasteSentence:
          'Kangkung Lombok terkenal batangnya tebal dan renyah karena tumbuh di air sungai pegunungan yang jernih.',
      },
      {
        id: 'tomat_cabai_lombok',
        name: 'Tomat Segar & Cabai Merah',
        shortLabel: 'Tomat & Cabai',
        badgeColor: '#EF4444',
        audioId: 's09_ing_tomat',
        aromaTasteSentence:
          'Tomat merah segar dan cabai secukupnya memberi warna merah cerah dan rasa segar gurih pada sambal plecing.',
      },
      {
        id: 'terasi_lombok',
        name: 'Terasi Bakar Khas Lombok',
        shortLabel: 'Terasi Lombok',
        badgeColor: '#92400E',
        audioId: 's09_ing_terasi',
        aromaTasteSentence:
          'Sedikit terasi bakar khas Lombok memberi aroma gurih yang membuat sambal plecing berbeda dari sambal daerah lain.',
      },
      {
        id: 'tauge_kacang_lombok',
        name: 'Tauge & Kacang Tanah Goreng',
        shortLabel: 'Tauge & Kacang',
        badgeColor: '#F59E0B',
        audioId: 's09_ing_kacang',
        aromaTasteSentence:
          'Tauge rebus dan taburan kacang tanah goreng menambah tekstur renyah gurih di atas kangkung hijau.',
      },
      {
        id: 'jeruk_limau_lombok',
        name: 'Perasan Jeruk Limau Segar',
        shortLabel: 'Jeruk Limau',
        badgeColor: '#84CC16',
        audioId: 's09_ing_limau',
        aromaTasteSentence:
          'Perasan jeruk limau di tahap akhir membuat aroma Plecing Kangkung langsung harum dan menyegarkan!',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Ulek Sambal Tomat & Terasi Bakar',
        actionButtonLabel: 'Ulek Sambal Plecing',
        tapsNeeded: 2,
        featuredIngredients: ['tomat_cabai_lombok', 'terasi_lombok'],
        audioId: 's09_cook_step1',
        guidePrompt:
          'Langkah pertama, ulek tomat segar, sedikit cabai, dan terasi bakar Lombok sampai halus dan harum!',
        doneAudioId: 's09_cook_step1_done',
        donePraise: 'Segar sekali aromanya! Sambal plecing berwarna merah cerah dan siap dipakai.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Sambal Tomat Merah Cerah',
        colorStageHex: '#EF4444',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Rebus Kangkung Lombok Sebentar',
        actionButtonLabel: 'Rebus Kangkung Renyah',
        tapsNeeded: 2,
        featuredIngredients: ['kangkung_lombok'],
        audioId: 's09_cook_step2',
        guidePrompt:
          'Langkah kedua, rebus kangkung Lombok sebentar saja di air mendidih agar warnanya tetap hijau cerah dan renyah!',
        doneAudioId: 's09_cook_step2_done',
        donePraise: 'Pintar sekali! Kangkungnya hijau segar, tidak layu, dan renyah.',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Kangkung Hijau Renyah',
        colorStageHex: '#16A34A',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Siram Sambal & Peras Jeruk Limau',
        actionButtonLabel: 'Siram Sambal & Limau',
        tapsNeeded: 2,
        featuredIngredients: ['tomat_cabai_lombok', 'jeruk_limau_lombok'],
        audioId: 's09_cook_step3',
        guidePrompt:
          'Langkah ketiga, tata kangkung dan tauge lalu siram sambal plecing serta peras jeruk limau segar di atasnya!',
        doneAudioId: 's09_cook_step3_done',
        donePraise: 'Wah, harum jeruk limau langsung menyegarkan seluruh dapur!',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Berpadu Sambal & Limau',
        colorStageHex: '#EA580C',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Taburi Kacang Goreng & Sajikan',
        actionButtonLabel: 'Sajikan Plecing Kangkung',
        tapsNeeded: 1,
        featuredIngredients: ['kangkung_lombok', 'tauge_kacang_lombok'],
        audioId: 's09_cook_step4',
        guidePrompt:
          'Langkah terakhir, taburi kacang tanah goreng renyah lalu sajikan Plecing Kangkung Lombok di piring!',
        doneAudioId: 's09_cook_step4_done',
        donePraise: 'Plecing Kangkung Lombok siap disantap! Segar, renyah, dan menyehatkan.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Plecing Kangkung Siap Santap',
        colorStageHex: '#15803D',
      },
    ],
  },

  // =========================================================================
  // STAGE 10 — JAGUNG BOSE NTT (MAMA MARTA)
  // =========================================================================
  jagung_bose: {
    id: 'jagung_bose',
    stageLevel: 10,
    name: 'Jagung Bose Khas NTT',
    warungName: 'Dapur Jagung Bose NTT',
    originRegion: 'Nusa Tenggara Timur',
    province: 'Nusa Tenggara Timur',
    tribeName: 'Masyarakat Nusa Tenggara Timur',
    languageName: 'Bahasa Daerah NTT & Indonesia',
    chefName: 'Mama Marta',
    chefRole: 'Juru Masak Jagung Bose NTT',
    chefGender: 'female',
    greetingPhrase: 'Tabe, selamat datang!',
    greetingMeaning: 'Salam sopan dan hormat di Nusa Tenggara Timur',
    shortSummary:
      'Olahan jagung tumbuk empuk khas Nusa Tenggara Timur yang dimasak bersama kacang merah, labu kuning, dan santan kelapa gurih hangat.',
    culturalStory:
      'Di banyak wilayah Nusa Tenggara Timur yang beriklim kering dan berbukit sabana, jagung adalah hasil bumi yang sangat berharga. Jagung Bose dimasak perlahan bersama kacang merah dan santan menjadi hidangan pokok yang mengenyangkan dan menghangatkan keluarga.',
    storyAudioId: 's10_dish_story',
    cardIllustrationKind: 'jagung_bose_card',
    colorProgressionTitle: 'Matangnya Jagung Bose Lembut & Gurih',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Variasi isi Jagung Bose di berbagai pulau NTT (kacang merah, kacang tanah, dan labu kuning).',
    ingredients: [
      {
        id: 'jagung_tumbuk_ntt',
        name: 'Jagung Putih / Kuning Tumbuk',
        shortLabel: 'Jagung Tumbuk',
        badgeColor: '#FACC15',
        audioId: 's10_ing_jagung',
        aromaTasteSentence:
          'Jagung kering ditumbuk untuk melepaskan kulit arinya lalu direndam agar empuk dan pulen saat dimasak menjadi Jagung Bose.',
      },
      {
        id: 'kacang_merah_ntt',
        name: 'Kacang Merah Segar',
        shortLabel: 'Kacang Merah',
        badgeColor: '#B91C1C',
        audioId: 's10_ing_kacang',
        aromaTasteSentence:
          'Kacang merah memberi warna cantik, rasa gurih alami, dan sumber protein bergizi di dalam semangkuk Jagung Bose.',
      },
      {
        id: 'santan_kelapa_ntt',
        name: 'Santan Kelapa Gurih',
        shortLabel: 'Santan Kelapa',
        badgeColor: '#FEF9C3',
        audioId: 's10_ing_santan',
        aromaTasteSentence:
          'Santan kelapa dimasak bersama jagung hingga mengental lembut dan memberi rasa gurih hangat yang disukai anak-anak.',
      },
      {
        id: 'labu_kuning_ntt',
        name: 'Potongan Labu Kuning',
        shortLabel: 'Labu Kuning',
        badgeColor: '#F97316',
        audioId: 's10_ing_labu',
        aromaTasteSentence:
          'Potongan labu kuning memberi rasa manis alami yang lembut dan warna keemasan pada kuah Jagung Bose.',
      },
      {
        id: 'garam_daun_bawang_ntt',
        name: 'Garam Laut & Daun Bawang',
        shortLabel: 'Bumbu Gurih',
        badgeColor: '#22C55E',
        audioId: 's10_ing_bumbu',
        aromaTasteSentence:
          'Sejumput garam dan taburan daun bawang atau bawang goreng menyeimbangkan rasa manis jagung dan gurih santan.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Cuci & Rebus Jagung Tumbuk',
        actionButtonLabel: 'Rebus Jagung Tumbuk',
        tapsNeeded: 2,
        featuredIngredients: ['jagung_tumbuk_ntt'],
        audioId: 's10_cook_step1',
        guidePrompt:
          'Langkah pertama, rebus jagung yang sudah ditumbuk dan direndam sampai butirannya mulai mekar dan empuk!',
        doneAudioId: 's10_cook_step1_done',
        donePraise: 'Bagus! Butiran jagungnya mulai mekar lembut dan harum.',
        soundCue: 'boil',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Jagung Rebus Hangat',
        colorStageHex: '#FDE047',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Masukkan Kacang Merah & Labu Kuning',
        actionButtonLabel: 'Tambah Kacang & Labu',
        tapsNeeded: 2,
        featuredIngredients: ['kacang_merah_ntt', 'labu_kuning_ntt'],
        audioId: 's10_cook_step2',
        guidePrompt:
          'Langkah kedua, masukkan kacang merah dan potongan labu kuning lalu masak perlahan sampai semuanya empuk!',
        doneAudioId: 's10_cook_step2_done',
        donePraise: 'Cantik sekali warnanya! Perpaduan kuning jagung, merah kacang, dan jingga labu.',
        soundCue: 'boil',
        illustrationKind: 'tumis',
        colorStageLabel: 'Jagung, Kacang & Labu Empuk',
        colorStageHex: '#F59E0B',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Tuang Santan Kelapa & Aduk Perlahan',
        actionButtonLabel: 'Aduk Santan Gurih',
        tapsNeeded: 2,
        featuredIngredients: ['santan_kelapa_ntt', 'garam_daun_bawang_ntt'],
        audioId: 's10_cook_step3',
        guidePrompt:
          'Langkah ketiga, tuangkan santan kelapa dan sejumput garam, lalu aduk perlahan sampai kuahnya kental lembut!',
        doneAudioId: 's10_cook_step3_done',
        donePraise: 'Harum dan lembut sekali! Kuah santan menyatu sempurna dengan jagung.',
        soundCue: 'sizzle',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Kuah Santan Kental Lembut',
        colorStageHex: '#FBBF24',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Jagung Bose Hangat',
        actionButtonLabel: 'Sajikan Jagung Bose',
        tapsNeeded: 1,
        featuredIngredients: ['jagung_tumbuk_ntt', 'kacang_merah_ntt'],
        audioId: 's10_cook_step4',
        guidePrompt:
          'Langkah terakhir, tuang Jagung Bose hangat ke mangkuk untuk dinikmati bersama!',
        doneAudioId: 's10_cook_step4_done',
        donePraise: 'Jagung Bose khas NTT siap dinikmati! Gurih, lembut, dan penuh kehangatan keluarga.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Jagung Bose Siap Santap',
        colorStageHex: '#D97706',
      },
    ],
  },

  // =========================================================================
  // STAGE 11 — BUBUR PEDAS KALIMANTAN BARAT (MAK SITI SAMBAS)
  // =========================================================================
  bubur_pedas: {
    id: 'bubur_pedas',
    stageLevel: 11,
    name: 'Bubur Pedas Kalimantan Barat',
    warungName: 'Dapur Bubur Pedas Kalbar',
    originRegion: 'Sambas & Pontianak, Kalimantan Barat',
    province: 'Kalimantan Barat',
    tribeName: 'Masyarakat Kalimantan Barat',
    languageName: 'Bahasa Dayak & Melayu Kalbar',
    chefName: 'Mak Siti Sambas',
    chefRole: 'Juru Masak Bubur Pedas Kalbar',
    chefGender: 'female',
    greetingPhrase: 'Adil ka\' talino!',
    greetingMeaning: 'Adil kepada sesama manusia (Salam persaudaraan Dayak Kalbar)',
    shortSummary:
      'Bubur gurih kaya sayuran dan rempah dari beras sangrai tumbuk khas Kalimantan Barat dengan aroma unik daun kesum serta taburan kacang tanah dan teri renyah.',
    culturalStory:
      'Meski bernama Bubur Pedas, rasa utamanya justru hangat, gurih, dan segar dari aneka sayuran serta daun kesum khas Kalimantan Barat! Kata "pedas" berasal dari kekayaan rempah-rempah penghangat tubuh yang dulu disajikan saat berkumpul bersama keluarga.',
    storyAudioId: 's11_dish_story',
    cardIllustrationKind: 'bubur_pedas_card',
    colorProgressionTitle: 'Matangnya Bubur Pedas Kaya Sayur & Rempah',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Bubur Pedas dikenal luas di Kalimantan Barat (berakar dari tradisi Melayu Sambas dan dinikmati lintas suku di Kalbar); versi di sini ramah anak tanpa cabai berlebihan.',
    ingredients: [
      {
        id: 'beras_sangrai_kalbar',
        name: 'Beras Sangrai Tumbuk Halus',
        shortLabel: 'Beras Sangrai',
        badgeColor: '#D97706',
        audioId: 's11_ing_beras',
        aromaTasteSentence:
          'Beras dicuci lalu disangrai bersama kelapa parut hingga kecokelatan dan ditumbuk halus agar buburnya harum dan gurih.',
      },
      {
        id: 'daun_kesum_kalbar',
        name: 'Daun Kesum Segar',
        shortLabel: 'Daun Kesum',
        badgeColor: '#15803D',
        audioId: 's11_ing_kesum',
        aromaTasteSentence:
          'Daun kesum adalah rempah daun khas Kalimantan Barat yang aromanya segar dan menjadi ciri utama Bubur Pedas.',
      },
      {
        id: 'sayur_pakis_kangkung',
        name: 'Sayur Pakis, Kangkung & Jagung',
        shortLabel: 'Aneka Sayur',
        badgeColor: '#22C55E',
        audioId: 's11_ing_sayur',
        aromaTasteSentence:
          'Bubur Pedas penuh sayuran bergizi seperti daun pakis, kangkung, wortel, dan jagung manis yang segar.',
      },
      {
        id: 'bumbu_kelapa_kalbar',
        name: 'Bumbu Rempah & Kelapa Sangrai',
        shortLabel: 'Rempah Hangat',
        badgeColor: '#B45309',
        audioId: 's11_ing_rempah',
        aromaTasteSentence:
          'Bawang merah, bawang putih, lada sedikit, serai, dan kelapa sangrai memberi rasa hangat gurih tanpa terlalu pedas.',
      },
      {
        id: 'kacang_teri_kalbar',
        name: 'Kacang Tanah Goreng & Teri Renyah',
        shortLabel: 'Kacang & Teri',
        badgeColor: '#F59E0B',
        audioId: 's11_ing_topping',
        aromaTasteSentence:
          'Taburan kacang tanah goreng, ikan teri renyah, dan perasan jeruk sambas membuat setiap suapan makin nikmat.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Sangrai & Haluskan Beras Rempah',
        actionButtonLabel: 'Tumbuk Beras Sangrai',
        tapsNeeded: 2,
        featuredIngredients: ['beras_sangrai_kalbar', 'bumbu_kelapa_kalbar'],
        audioId: 's11_cook_step1',
        guidePrompt:
          'Langkah pertama, tumbuk beras sangrai kelapa bersama bumbu rempah hangat sampai harum!',
        doneAudioId: 's11_cook_step1_done',
        donePraise: 'Harum sekali aroma beras dan kelapa sangrainya!',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Beras Sangrai Harum',
        colorStageHex: '#D97706',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Masak Bubur Kaldu Hingga Mengental',
        actionButtonLabel: 'Aduk Bubur Hangat',
        tapsNeeded: 2,
        featuredIngredients: ['beras_sangrai_kalbar'],
        audioId: 's11_cook_step2',
        guidePrompt:
          'Langkah kedua, masak beras sangrai tumbuk di dalam kaldu hangat sambil diaduk rata sampai mengental lembut!',
        doneAudioId: 's11_cook_step2_done',
        donePraise: 'Bagus! Buburnya lembut kecokelatan dan tidak menggumpal.',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Bubur Rempah Lembut',
        colorStageHex: '#92400E',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Masukkan Aneka Sayur & Daun Kesum',
        actionButtonLabel: 'Masukkan Sayur & Kesum',
        tapsNeeded: 2,
        featuredIngredients: ['sayur_pakis_kangkung', 'daun_kesum_kalbar'],
        audioId: 's11_cook_step3',
        guidePrompt:
          'Langkah ketiga, masukkan sayur pakis, kangkung, dan irisan daun kesum segar supaya warnanya hijau cerah dan wangi!',
        doneAudioId: 's11_cook_step3_done',
        donePraise: 'Wah, aroma daun kesum langsung membuat dapur wangi sekali!',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Bubur Kaya Sayur Hijau',
        colorStageHex: '#15803D',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Taburi Kacang Goreng & Sajikan',
        actionButtonLabel: 'Sajikan Bubur Pedas',
        tapsNeeded: 1,
        featuredIngredients: ['kacang_teri_kalbar', 'daun_kesum_kalbar'],
        audioId: 's11_cook_step4',
        guidePrompt:
          'Langkah terakhir, taburkan kacang tanah goreng dan ikan teri renyah di atas Bubur Pedas lalu sajikan hangat!',
        doneAudioId: 's11_cook_step4_done',
        donePraise: 'Bubur Pedas khas Kalimantan Barat siap dinikmati! Gurih, hangat, dan penuh sayuran bergizi.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Bubur Pedas Siap Santap',
        colorStageHex: '#78350F',
      },
    ],
  },

  // =========================================================================
  // STAGE 12 — SOTO BANJAR KALIMANTAN SELATAN (ACIL HALIMAH)
  // =========================================================================
  soto_banjar: {
    id: 'soto_banjar',
    stageLevel: 12,
    name: 'Soto Banjar Kalimantan Selatan',
    warungName: 'Warung Soto Banjar Siring',
    originRegion: 'Banjarmasin, Kalimantan Selatan',
    province: 'Kalimantan Selatan',
    tribeName: 'Suku Banjar',
    languageName: 'Bahasa Banjar',
    chefName: 'Acil Halimah',
    chefRole: 'Juru Masak Soto Banjar',
    chefGender: 'female',
    greetingPhrase: 'Apa habar, sanak?',
    greetingMeaning: 'Apa kabar, saudara/teman? (Sapaan ramah bahasa Banjar)',
    shortSummary:
      'Soto ayam berkuah hangat harum kayu manis, cengkih, dan kapulaga khas Banjarmasin yang disajikan dengan ketupat, soun, perkedel kentang, dan telur rebus.',
    culturalStory:
      'Soto Banjar adalah hidangan kebanggaan masyarakat Kalimantan Selatan yang tidak memakai kunyit, melainkan harum rempah kayu manis, cengkih, bunga lawang, dan kapulaga. Soto ini biasanya dinikmati hangat bersama ketupat di tepian Sungai Martapura.',
    storyAudioId: 's12_dish_story',
    cardIllustrationKind: 'soto_banjar_card',
    colorProgressionTitle: 'Harumnya Kuah Rempah Soto Banjar',
    ingredients: [
      {
        id: 'ayam_suwir_banjar',
        name: 'Daging Ayam Kampung Suwir',
        shortLabel: 'Ayam Suwir',
        badgeColor: '#F59E0B',
        audioId: 's12_ing_ayam',
        aromaTasteSentence:
          'Ayam direbus perlahan untuk menghasilkan kaldu gurih alami, lalu dagingnya disuwir lembut di atas mangkuk.',
      },
      {
        id: 'rempah_kayu_manis_banjar',
        name: 'Kayu Manis, Cengkih & Kapulaga',
        shortLabel: 'Rempah Banjar',
        badgeColor: '#92400E',
        audioId: 's12_ing_rempah',
        aromaTasteSentence:
          'Kayu manis, cengkih, pala, dan kapulaga adalah rahasia aroma wangi khas Soto Banjar yang lembut dan menghangatkan.',
      },
      {
        id: 'ketupat_soun_banjar',
        name: 'Ketupat Lembut & Soun',
        shortLabel: 'Ketupat & Soun',
        badgeColor: '#FEF3C7',
        audioId: 's12_ing_ketupat',
        aromaTasteSentence:
          'Soto Banjar sangat pas disantap bersama potongan ketupat lembut dan soun bening yang menyerap kuah kaldu.',
      },
      {
        id: 'perkedel_telur_banjar',
        name: 'Perkedel Kentang & Telur Rebus',
        shortLabel: 'Perkedel & Telur',
        badgeColor: '#D97706',
        audioId: 's12_ing_perkedel',
        aromaTasteSentence:
          'Perkedel kentang yang lembut dan irisan telur bebek atau ayam rebus membuat semangkuk Soto Banjar makin lengkap.',
      },
      {
        id: 'jeruk_nipis_banjar',
        name: 'Jeruk Nipis & Bawang Goreng',
        shortLabel: 'Jeruk & Bawang',
        badgeColor: '#84CC16',
        audioId: 's12_ing_pelengkap',
        aromaTasteSentence:
          'Perasan jeruk nipis segar dan taburan bawang goreng renyah menambah kesegaran kuah Soto Banjar.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Siapkan Rempah Kayu Manis & Bawang',
        actionButtonLabel: 'Haluskan Bumbu Soto',
        tapsNeeded: 2,
        featuredIngredients: ['rempah_kayu_manis_banjar'],
        audioId: 's12_cook_step1',
        guidePrompt:
          'Langkah pertama, haluskan bawang dan siapkan kayu manis, cengkih, serta kapulaga khas Soto Banjar!',
        doneAudioId: 's12_cook_step1_done',
        donePraise: 'Wangi sekali aroma kayu manis dan kapulaganya!',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Bumbu Rempah Harum',
        colorStageHex: '#B45309',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Tumis Bumbu & Rebus Kaldu Ayam',
        actionButtonLabel: 'Rebus Kaldu Rempah',
        tapsNeeded: 2,
        featuredIngredients: ['ayam_suwir_banjar', 'rempah_kayu_manis_banjar'],
        audioId: 's12_cook_step2',
        guidePrompt:
          'Langkah kedua, masukkan bumbu tumis dan rempah utuh ke dalam rebusan kaldu ayam sampai harum!',
        doneAudioId: 's12_cook_step2_done',
        donePraise: 'Nyaman banar! Kuah kaldunya bening keemasan dan wangi.',
        soundCue: 'boil',
        illustrationKind: 'tumis',
        colorStageLabel: 'Kaldu Ayam Keemasan',
        colorStageHex: '#F59E0B',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Tata Ketupat, Soun, Ayam & Perkedel',
        actionButtonLabel: 'Tata Isian Soto',
        tapsNeeded: 2,
        featuredIngredients: ['ketupat_soun_banjar', 'perkedel_telur_banjar'],
        audioId: 's12_cook_step3',
        guidePrompt:
          'Langkah ketiga, tata potongan ketupat, soun, ayam suwir, perkedel kentang, dan telur rebus di dalam mangkuk!',
        doneAudioId: 's12_cook_step3_done',
        donePraise: 'Rapi dan menggugah selera sekali susunan isiannya!',
        soundCue: 'sizzle',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Mangkuk Soto Lengkap',
        colorStageHex: '#EAB308',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Siram Kuah Panas & Peras Jeruk Nipis',
        actionButtonLabel: 'Sajikan Soto Banjar',
        tapsNeeded: 1,
        featuredIngredients: ['jeruk_nipis_banjar', 'ayam_suwir_banjar'],
        audioId: 's12_cook_step4',
        guidePrompt:
          'Langkah terakhir, siram kuah rempah panas, taburi bawang goreng, dan beri perasan jeruk nipis segar!',
        doneAudioId: 's12_cook_step4_done',
        donePraise: 'Soto Banjar siap disajikan! Hangat, harum rempah, dan nyaman banar!',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Soto Banjar Siap Santap',
        colorStageHex: '#CA8A04',
      },
    ],
  },

  // =========================================================================
  // STAGE 13 — NASI BEKEPOR KUTAI KALIMANTAN TIMUR (MAK IDA KUTAI)
  // =========================================================================
  nasi_bekepor: {
    id: 'nasi_bekepor',
    stageLevel: 13,
    name: 'Nasi Bekepor Khas Kutai',
    warungName: 'Dapur Nasi Bekepor Kutai',
    originRegion: 'Kutai Kartanegara, Kalimantan Timur',
    province: 'Kalimantan Timur',
    tribeName: 'Suku Kutai',
    languageName: 'Bahasa Kutai & Dayak Kenyah',
    chefName: 'Mak Ida Kutai',
    chefRole: 'Juru Masak Nasi Bekepor Kutai',
    chefGender: 'female',
    greetingPhrase: 'Selamat datang di Tanah Etam!',
    greetingMeaning: 'Selamat datang di tanah kita (Ungkapan hangat khas Kalimantan Timur)',
    shortSummary:
      'Nasi hangat harum khas Kerajaan Kutai yang diaduk dengan ikan asin gabus, daun kemangi segar, minyak sayur, perasan jeruk nipis, serta disajikan bersama Sambal Raja ramah anak.',
    culturalStory:
      'Nasi Bekepor dahulu merupakan hidangan istimewa keluarga Kesultanan Kutai Kartanegara. Nama "bekepor" berasal dari cara memasaknya di dalam panci logam khusus (kenceng) yang diputar perlahan di atas bara agar nasinya pulen dan harum merata.',
    storyAudioId: 's13_dish_story',
    cardIllustrationKind: 'nasi_bekepor_card',
    colorProgressionTitle: 'Matangnya Nasi Bekepor Harum Kemangi',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Asal istilah "bekepor" (memutar panci kenceng di atas bara) serta penyajian Sambal Raja ramah anak sebagai pelengkap Nasi Bekepor Kutai.',
    ingredients: [
      {
        id: 'beras_pulen_kutai',
        name: 'Beras Pulen Hangat',
        shortLabel: 'Beras Pulen',
        badgeColor: '#F8FAFC',
        audioId: 's13_ing_beras',
        aromaTasteSentence:
          'Beras pulen dimasak hingga matang harum lalu dicampur bumbu dan lauk khas Kutai selagi hangat.',
      },
      {
        id: 'ikan_asin_gabus_kutai',
        name: 'Ikan Asin Gabus Suwir',
        shortLabel: 'Ikan Asin Gabus',
        badgeColor: '#D97706',
        audioId: 's13_ing_ikan',
        aromaTasteSentence:
          'Potongan kecil ikan asin gabus goreng memberi rasa gurih nikmat yang meresap ke seluruh butiran Nasi Bekepor.',
      },
      {
        id: 'daun_kemangi_kutai',
        name: 'Daun Kemangi & Daun Pandan',
        shortLabel: 'Daun Kemangi',
        badgeColor: '#16A34A',
        audioId: 's13_ing_kemangi',
        aromaTasteSentence:
          'Daun kemangi segar yang diaduk ke nasi hangat membuat aroma Nasi Bekepor sangat wangi dan menyegarkan.',
      },
      {
        id: 'minyak_jeruk_kutai',
        name: 'Minyak Sayur & Jeruk Nipis',
        shortLabel: 'Minyak & Jeruk',
        badgeColor: '#FACC15',
        audioId: 's13_ing_minyak',
        aromaTasteSentence:
          'Sedikit minyak sayur bersih dan perasan jeruk nipis membuat nasi berkilau pulen, gurih, dan segar.',
      },
      {
        id: 'sambal_raja_kutai',
        name: 'Sambal Raja Ramah Anak & Kacang Panjang',
        shortLabel: 'Sambal Raja',
        badgeColor: '#EF4444',
        audioId: 's13_ing_sambal',
        aromaTasteSentence:
          'Sambal Raja khas Kutai berisi potongan kacang panjang, terung, bawang merah, dan telur puyuh dengan rasa pedas manis ringan.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Cuci Beras & Masak di Panci Kenceng',
        actionButtonLabel: 'Masak Beras Pulen',
        tapsNeeded: 2,
        featuredIngredients: ['beras_pulen_kutai', 'daun_kemangi_kutai'],
        audioId: 's13_cook_step1',
        guidePrompt:
          'Langkah pertama, masak beras pulen bersama daun pandan di dalam panci hingga setengah matang dan harum!',
        doneAudioId: 's13_cook_step1_done',
        donePraise: 'Bagus! Nasinya mulai mekar harum sekali.',
        soundCue: 'boil',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Nasi Pulen Hangat',
        colorStageHex: '#FEF3C7',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Campur Ikan Asin Gabus & Minyak Sayur',
        actionButtonLabel: 'Aduk Ikan Gabus',
        tapsNeeded: 2,
        featuredIngredients: ['ikan_asin_gabus_kutai', 'minyak_jeruk_kutai'],
        audioId: 's13_cook_step2',
        guidePrompt:
          'Langkah kedua, masukkan suwiran ikan asin gabus goreng dan sedikit minyak sayur lalu aduk rata di nasi hangat!',
        doneAudioId: 's13_cook_step2_done',
        donePraise: 'Gurih sekali! Butiran nasi berkilau dan wangi ikan goreng.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Nasi Gurih Berkilau',
        colorStageHex: '#FDE047',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Taburi Daun Kemangi & Peras Jeruk Nipis',
        actionButtonLabel: 'Aduk Kemangi & Jeruk',
        tapsNeeded: 2,
        featuredIngredients: ['daun_kemangi_kutai', 'minyak_jeruk_kutai'],
        audioId: 's13_cook_step3',
        guidePrompt:
          'Langkah ketiga, masukkan daun kemangi segar dan perasan jeruk nipis sambil memutar panci pelan agar aromanya meresap!',
        doneAudioId: 's13_cook_step3_done',
        donePraise: 'Wangi daun kemangi dan jeruk nipisnya segar luar biasa!',
        soundCue: 'sizzle',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Harum Kemangi Segar',
        colorStageHex: '#22C55E',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Nasi Bekepor & Sambal Raja',
        actionButtonLabel: 'Sajikan Nasi Bekepor',
        tapsNeeded: 1,
        featuredIngredients: ['beras_pulen_kutai', 'sambal_raja_kutai'],
        audioId: 's13_cook_step4',
        guidePrompt:
          'Langkah terakhir, sajikan Nasi Bekepor hangat di piring bersama Sambal Raja dan sayuran khas Kutai!',
        doneAudioId: 's13_cook_step4_done',
        donePraise: 'Nasi Bekepor khas Kutai siap dinikmati! Pulen, harum kemangi, dan penuh cita rasa Nusantara.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Nasi Bekepor Siap Santap',
        colorStageHex: '#15803D',
      },
    ],
  },

  // =========================================================================
  // STAGE 14 — COTO MAKASSAR SULAWESI SELATAN (DAENG HALIMA)
  // =========================================================================
  coto_makassar: {
    id: 'coto_makassar',
    stageLevel: 14,
    name: 'Coto Makassar Khas Sulawesi Selatan',
    warungName: 'Warung Coto Makassar Losari',
    originRegion: 'Makassar & Gowa, Sulawesi Selatan',
    province: 'Sulawesi Selatan',
    tribeName: 'Suku Bugis & Suku Makassar',
    languageName: 'Bahasa Bugis & Bahasa Makassar',
    chefName: 'Daeng Halima',
    chefRole: 'Juru Masak Coto Makassar',
    chefGender: 'female',
    greetingPhrase: 'Aga kareba?',
    greetingMeaning: 'Apa kabar? (Sapaan ramah Bahasa Bugis)',
    shortSummary:
      'Sup daging sapi berkuah cokelat gurih yang kental dari kacang tanah sangrai dan aneka rempah wangi, disajikan bersama ketupat atau buras serta bawang goreng.',
    culturalStory:
      'Coto Makassar merupakan salah satu kuliner bersejarah dari Sulawesi Selatan yang dahulu disajikan dalam jamuan adat. Keunikan kuahnya berasal dari air tajin cucian beras serta kacang tanah sangrai tumbuk dan rempah lengkap seperti ketumbar, jintan, serta serai.',
    storyAudioId: 's14_dish_story',
    cardIllustrationKind: 'coto_makassar_card',
    colorProgressionTitle: 'Gurih Pekatnya Kuah Kacang Coto Makassar',
    ingredients: [
      {
        id: 'daging_coto_makassar',
        name: 'Daging Sapi Rebus Empuk',
        shortLabel: 'Daging Sapi',
        badgeColor: '#991B1B',
        audioId: 's14_ing_daging',
        aromaTasteSentence:
          'Potongan daging sapi direbus perlahan bersama serai dan lengkuas hingga empuk dan menghasilkan kaldu gurih.',
      },
      {
        id: 'kacang_tanah_coto',
        name: 'Kacang Tanah Sangrai Tumbuk',
        shortLabel: 'Kacang Sangrai',
        badgeColor: '#D97706',
        audioId: 's14_ing_kacang',
        aromaTasteSentence:
          'Kacang tanah sangrai yang dihaluskan menjadi rahasia kuah Coto Makassar agar kental, gurih, dan harum khas.',
      },
      {
        id: 'bumbu_rempah_coto',
        name: 'Rempah Ketumbar, Jintan & Lengkuas',
        shortLabel: 'Rempah Coto',
        badgeColor: '#B45309',
        audioId: 's14_ing_rempah',
        aromaTasteSentence:
          'Perpaduan ketumbar, jintan, kemiri, bawang merah, dan lengkuas memberi aroma rempah Nusantara yang hangat.',
      },
      {
        id: 'ketupat_buras_coto',
        name: 'Ketupat & Buras Hangat',
        shortLabel: 'Ketupat & Buras',
        badgeColor: '#FEF3C7',
        audioId: 's14_ing_ketupat',
        aromaTasteSentence:
          'Coto Makassar nikmat disantap bersama ketupat atau buras (lontong bersantan bungkus daun pisang khas Bugis-Makassar).',
      },
      {
        id: 'bawang_jeruk_coto',
        name: 'Bawang Goreng, Daun Bawang & Jeruk Nipis',
        shortLabel: 'Jeruk & Bawang',
        badgeColor: '#84CC16',
        audioId: 's14_ing_pelengkap',
        aromaTasteSentence:
          'Taburan bawang goreng renyah, irisan daun bawang, dan perasan jeruk nipis membuat semangkuk Coto makin segar.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Sangrai & Haluskan Kacang serta Rempah',
        actionButtonLabel: 'Haluskan Kacang & Rempah',
        tapsNeeded: 2,
        featuredIngredients: ['kacang_tanah_coto', 'bumbu_rempah_coto'],
        audioId: 's14_cook_step1',
        guidePrompt:
          'Langkah pertama, haluskan kacang tanah sangrai bersama rempah ketumbar, jintan, dan lengkuas sampai harum!',
        doneAudioId: 's14_cook_step1_done',
        donePraise: 'Harum sekali aroma kacang sangrai dan rempahnya!',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Bumbu Kacang Harum',
        colorStageHex: '#D97706',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Tumis Bumbu & Masukkan Daging Rebus',
        actionButtonLabel: 'Tumis Bumbu & Daging',
        tapsNeeded: 2,
        featuredIngredients: ['daging_coto_makassar', 'bumbu_rempah_coto'],
        audioId: 's14_cook_step2',
        guidePrompt:
          'Langkah kedua, tumis bumbu halus lalu masukkan potongan daging sapi empuk ke dalam kuah kaldu!',
        doneAudioId: 's14_cook_step2_done',
        donePraise: 'Mantap! Daging sapinya meresap sempurna dengan bumbu Coto.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Kaldu Daging Berbumbu',
        colorStageHex: '#9A3412',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Aduk Kacang Sangrai Hingga Kuah Mengental',
        actionButtonLabel: 'Aduk Kuah Kacang Coto',
        tapsNeeded: 2,
        featuredIngredients: ['kacang_tanah_coto', 'ketupat_buras_coto'],
        audioId: 's14_cook_step3',
        guidePrompt:
          'Langkah ketiga, tuang kacang tanah tumbuk dan didihkan pelan hingga kuah Coto berubah cokelat kental gurih!',
        doneAudioId: 's14_cook_step3_done',
        donePraise: 'Wah, kuah Coto Makassar-nya kental keemasan dan harum sekali!',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Kuah Kacang Pekat Gurih',
        colorStageHex: '#78350F',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan dengan Ketupat, Buras & Jeruk Nipis',
        actionButtonLabel: 'Sajikan Coto Makassar',
        tapsNeeded: 1,
        featuredIngredients: ['ketupat_buras_coto', 'bawang_jeruk_coto'],
        audioId: 's14_cook_step4',
        guidePrompt:
          'Langkah terakhir, tuang Coto Makassar hangat ke mangkuk bersama ketupat, buras, bawang goreng, dan jeruk nipis!',
        doneAudioId: 's14_cook_step4_done',
        donePraise: 'Coto Makassar siap disantap! Gurih hangatnya membuat badan segar bertenaga.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Coto Makassar Siap Santap',
        colorStageHex: '#5C2D16',
      },
    ],
  },

  // =========================================================================
  // STAGE 15 — PA'PIONG TORAJA SULAWESI SELATAN (INDO' RARA)
  // =========================================================================
  papiong_toraja: {
    id: 'papiong_toraja',
    stageLevel: 15,
    name: "Pa'piong Khas Tana Toraja",
    warungName: "Dapur Bambu Pa'piong Toraja",
    originRegion: 'Tana Toraja & Toraja Utara, Sulawesi Selatan',
    province: 'Sulawesi Selatan',
    tribeName: 'Suku Toraja',
    languageName: 'Bahasa Toraja',
    chefName: "Indo' Rara",
    chefRole: "Juru Masak Pa'piong Toraja",
    chefGender: 'female',
    greetingPhrase: "Salama'!",
    greetingMeaning: 'Salam sejahtera / selamat datang! (Ungkapan Bahasa Toraja)',
    shortSummary:
      "Masakan khas Tana Toraja yang dimasak secara tradisional di dalam ruas bambu muda bersama daun miana, kelapa parut berbumbu, serai, serta potongan ayam atau ikan yang harum.",
    culturalStory:
      "Nama Pa'piong berasal dari cara memasaknya yaitu memasukkan bahan masakan ke dalam ruas bambu hijau (piongan) yang dilapisi daun pisang lalu dibakar perlahan di atas bara api. Uap panas di dalam bambu membuat bumbu daun miana dan rempah meresap sangat wangi!",
    storyAudioId: 's15_dish_story',
    cardIllustrationKind: 'papiong_card',
    colorProgressionTitle: "Matangnya Pa'piong Harum di Dalam Ruas Bambu",
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      "Verifikasi sapaan pembuka Bahasa Toraja (\"Salama'!\") sebagai pengganti \"Kurre sumanga!\" yang berarti terima kasih; serta variasi isi Pa'piong ramah seluruh siswa Indonesia (ayam atau ikan dengan daun miana & kelapa parut).",
    ingredients: [
      {
        id: 'ayam_ikan_papiong',
        name: 'Potongan Ayam Kampung / Ikan Segar',
        shortLabel: 'Ayam / Ikan',
        badgeColor: '#F59E0B',
        audioId: 's15_ing_protein',
        aromaTasteSentence:
          "Potongan daging ayam atau ikan segar menjadi bahan utama Pa'piong yang empuk dan gurih setelah dikukus alami di dalam bambu.",
      },
      {
        id: 'daun_miana_toraja',
        name: 'Daun Miana (Daun Bulu) Segar',
        shortLabel: 'Daun Miana',
        badgeColor: '#7C3AED',
        audioId: 's15_ing_miana',
        aromaTasteSentence:
          "Daun miana berwarna ungu kemerahan memberi aroma wangi lembut sekaligus membantu membuat bumbu Pa'piong makin sedap.",
      },
      {
        id: 'kelapa_parut_toraja',
        name: 'Kelapa Parut Setengah Tua',
        shortLabel: 'Kelapa Parut',
        badgeColor: '#FEFCE8',
        audioId: 's15_ing_kelapa',
        aromaTasteSentence:
          'Kelapa parut dicampur bumbu halus untuk membalut potongan ayam atau ikan agar rasanya gurih lembut.',
      },
      {
        id: 'bumbu_serai_toraja',
        name: 'Bumbu Serai, Lengkuas & Bawang',
        shortLabel: 'Serai & Bumbu',
        badgeColor: '#65A30D',
        audioId: 's15_ing_bumbu',
        aromaTasteSentence:
          'Serai, bawang merah, bawang putih, jahe, dan lengkuas yang diiris segar memberi keharuman pegunungan Toraja.',
      },
      {
        id: 'ruas_bambu_toraja',
        name: 'Ruas Bambu Muda & Daun Pisang',
        shortLabel: 'Ruas Bambu',
        badgeColor: '#16A34A',
        audioId: 's15_ing_bambu',
        aromaTasteSentence:
          'Ruas bambu hijau yang dilapisi daun pisang menjadi wadah masak alami sehingga panas merata tanpa minyak berlebih.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Campur Kelapa Parut, Serai & Bumbu',
        actionButtonLabel: 'Aduk Bumbu Kelapa',
        tapsNeeded: 2,
        featuredIngredients: ['kelapa_parut_toraja', 'bumbu_serai_toraja'],
        audioId: 's15_cook_step1',
        guidePrompt:
          'Langkah pertama, aduk kelapa parut bersama irisan serai, jahe, lengkuas, dan bawang merah sampai wangi!',
        doneAudioId: 's15_cook_step1_done',
        donePraise: 'Harum sekali campuran kelapa dan serainya!',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Kelapa Berbumbu Serai',
        colorStageHex: '#FDE047',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Padukan Ayam/Ikan & Daun Miana',
        actionButtonLabel: 'Campur Miana & Lauk',
        tapsNeeded: 2,
        featuredIngredients: ['ayam_ikan_papiong', 'daun_miana_toraja'],
        audioId: 's15_cook_step2',
        guidePrompt:
          'Langkah kedua, aduk rata potongan ayam atau ikan bersama daun miana ungu dan kelapa berbumbu!',
        doneAudioId: 's15_cook_step2_done',
        donePraise: 'Cantik sekali paduan daun miana dan bumbu kelapanya!',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Isian Miana Berbumbu',
        colorStageHex: '#9333EA',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Masukkan ke Ruas Bambu & Bakar Perlahan',
        actionButtonLabel: 'Masak di Ruas Bambu',
        tapsNeeded: 2,
        featuredIngredients: ['ruas_bambu_toraja', 'ayam_ikan_papiong'],
        audioId: 's15_cook_step3',
        guidePrompt:
          'Langkah ketiga, masukkan seluruh adonan ke dalam ruas bambu berdaun pisang lalu panggang di atas bara api!',
        doneAudioId: 's15_cook_step3_done',
        donePraise: 'Wah, uap bambu yang harum sudah keluar menandakan Pa\'piong hampir matang!',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Matang Harum dalam Bambu',
        colorStageHex: '#15803D',
      },
      {
        id: 'sajikan',
        order: 4,
        title: "Keluarkan & Sajikan Pa'piong Hangat",
        actionButtonLabel: "Sajikan Pa'piong",
        tapsNeeded: 1,
        featuredIngredients: ['ruas_bambu_toraja', 'daun_miana_toraja'],
        audioId: 's15_cook_step4',
        guidePrompt:
          "Langkah terakhir, belah bambu perlahan dan sajikan Pa'piong hangat di piring beralas daun pisang!",
        doneAudioId: 's15_cook_step4_done',
        donePraise: "Kurre sumanga — terima kasih sudah membantu memasak! Pa'piong khas Toraja siap dinikmati dengan aroma daun miana dan bambu yang harum.",
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: "Pa'piong Siap Santap",
        colorStageHex: '#65A30D',
      },
    ],
  },

  // =========================================================================
  // STAGE 16 — TINUTUAN (BUBUR MANADO) SULAWESI UTARA (OMA OLLY)
  // =========================================================================
  tinutuan_manado: {
    id: 'tinutuan_manado',
    stageLevel: 16,
    name: 'Tinutuan (Bubur Manado) Minahasa',
    warungName: 'Dapur Tinutuan Minahasa',
    originRegion: 'Manado & Minahasa, Sulawesi Utara',
    province: 'Sulawesi Utara',
    tribeName: 'Suku Minahasa',
    languageName: 'Bahasa Minahasa & Melayu Manado',
    chefName: 'Oma Olly',
    chefRole: 'Juru Masak Tinutuan Minahasa',
    chefGender: 'female',
    greetingPhrase: 'Sitou timou tumou tou!',
    greetingMeaning: 'Manusia hidup untuk memanusiakan / menolong sesama! (Falsafah Minahasa)',
    shortSummary:
      'Bubur sehat khas Sulawesi Utara berwarna kuning cerah dari labu kuning, beras, jagung manis, bayam, kangkung, dan kemangi wangi yang sering dinikmati bersama ikan cakalang.',
    culturalStory:
      'Tinutuan sudah lama menjadi menu sarapan sehat kebanggaan masyarakat Manado dan Minahasa karena memadukan banyak sayuran segar dan umbi-umbian bergizi dalam satu mangkuk hangat penuh kebersamaan.',
    storyAudioId: 's16_dish_story',
    cardIllustrationKind: 'tinutuan_card',
    colorProgressionTitle: 'Warna Cerah Sayuran Tinutuan Manado',
    ingredients: [
      {
        id: 'labu_kuning_tinutuan',
        name: 'Labu Kuning (Sambiki) & Beras',
        shortLabel: 'Labu Kuning',
        badgeColor: '#F59E0B',
        audioId: 's16_ing_labu',
        aromaTasteSentence:
          'Labu kuning lembut dimasak bersama beras dan serai hingga hancur alami, membuat warna Tinutuan kuning cerah dan manis alami.',
      },
      {
        id: 'jagung_manis_tinutuan',
        name: 'Jagung Manis Pipil Segar',
        shortLabel: 'Jagung Manis',
        badgeColor: '#FACC15',
        audioId: 's16_ing_jagung',
        aromaTasteSentence:
          'Butiran jagung manis memberi rasa segar dan tekstur renyah menyenangkan di setiap sendok bubur.',
      },
      {
        id: 'bayam_kangkung_tinutuan',
        name: 'Bayam, Kangkung & Daun Gedi',
        shortLabel: 'Bayam & Kangkung',
        badgeColor: '#16A34A',
        audioId: 's16_ing_sayur',
        aromaTasteSentence:
          'Sayuran hijau seperti bayam, kangkung, dan daun gedi dimasukkan paling akhir agar warnanya tetap hijau segar dan kaya vitamin.',
      },
      {
        id: 'daun_kemangi_tinutuan',
        name: 'Daun Kemangi & Bawang Goreng',
        shortLabel: 'Daun Kemangi',
        badgeColor: '#22C55E',
        audioId: 's16_ing_kemangi',
        aromaTasteSentence:
          'Daun kemangi segar membuat aroma Tinutuan langsung semerbak wangi menggugah selera.',
      },
      {
        id: 'cakalang_sambal_tinutuan',
        name: 'Ikan Cakalang Suwir & Sambal Roa Ramah Anak',
        shortLabel: 'Cakalang Suwir',
        badgeColor: '#EA580C',
        audioId: 's16_ing_cakalang',
        aromaTasteSentence:
          'Suwiran ikan cakalang asap yang gurih melengkapi Tinutuan sebagai sumber protein sehat dari laut Sulawesi Utara.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Rebus Beras, Serai & Labu Kuning',
        actionButtonLabel: 'Masak Bubur Labu',
        tapsNeeded: 2,
        featuredIngredients: ['labu_kuning_tinutuan'],
        audioId: 's16_cook_step1',
        guidePrompt:
          'Langkah pertama, rebus beras bersama potongan labu kuning dan serai memar sampai lembut berwarna keemasan!',
        doneAudioId: 's16_cook_step1_done',
        donePraise: 'Cantik sekali! Labu kuningnya menyatu membuat bubur berwarna emas cerah.',
        soundCue: 'boil',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Bubur Labu Keemasan',
        colorStageHex: '#F59E0B',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Masukkan Jagung Manis Pipil',
        actionButtonLabel: 'Aduk Jagung Manis',
        tapsNeeded: 2,
        featuredIngredients: ['jagung_manis_tinutuan', 'labu_kuning_tinutuan'],
        audioId: 's16_cook_step2',
        guidePrompt:
          'Langkah kedua, tuangkan butiran jagung manis pipil lalu aduk rata hingga matang manis!',
        doneAudioId: 's16_cook_step2_done',
        donePraise: 'Bagus! Butiran jagung kuningnya berkilau manis di dalam bubur.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Bubur Jagung Kuning Cerah',
        colorStageHex: '#FACC15',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Tambahkan Bayam, Kangkung & Kemangi',
        actionButtonLabel: 'Masukkan Sayur Hijau',
        tapsNeeded: 2,
        featuredIngredients: ['bayam_kangkung_tinutuan', 'daun_kemangi_tinutuan'],
        audioId: 's16_cook_step3',
        guidePrompt:
          'Langkah ketiga, masukkan bayam, kangkung, dan daun kemangi segar lalu aduk sebentar saja supaya tetap hijau segar!',
        doneAudioId: 's16_cook_step3_done',
        donePraise: 'Wangi daun kemangi dan hijaunya sayuran tampak segar sekali!',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Bubur Penuh Sayur Segar',
        colorStageHex: '#22C55E',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Tinutuan dengan Ikan Cakalang',
        actionButtonLabel: 'Sajikan Tinutuan',
        tapsNeeded: 1,
        featuredIngredients: ['cakalang_sambal_tinutuan', 'daun_kemangi_tinutuan'],
        audioId: 's16_cook_step4',
        guidePrompt:
          'Langkah terakhir, tuang Tinutuan hangat ke mangkuk dan lengkapi dengan suwiran ikan cakalang gurih!',
        doneAudioId: 's16_cook_step4_done',
        donePraise: 'Tinutuan Manado siap dinikmati! Hangat, bergizi tinggi, dan penuh rasa syukur.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Tinutuan Siap Santap',
        colorStageHex: '#84CC16',
      },
    ],
  },
  papeda_ikan_kuah_kuning: {
    id: 'papeda_ikan_kuah_kuning',
    stageLevel: 17,
    name: 'Papeda & Ikan Kuah Kuning',
    warungName: 'Warung Papeda Maluku',
    originRegion: 'Ambon & Ternate, Maluku',
    province: 'Maluku & Maluku Utara',
    tribeName: 'Suku Ambon & Masyarakat Maluku',
    languageName: 'Bahasa Melayu Ambon & Bahasa Maluku',
    chefName: 'Mama Tita',
    chefRole: 'Juru Masak Papeda Maluku',
    chefGender: 'female',
    greetingPhrase: 'Ale rasa beta rasa!',
    greetingMeaning: 'Apa yang kamu rasa, aku pun ikut merasakannya (falsafah persaudaraan Maluku)!',
    shortSummary:
      'Bubur sagu bening bertekstur kenyal lembut khas Maluku yang digulung memakai dua garpu (gata-gata), lalu disantap bersama ikan tongkol kuah kuning segar berbumbu kunyit, kemangi, dan jeruk nipis.',
    culturalStory:
      'Pohon sagu di Kepulauan Maluku sejak dahulu menjadi sumber pangan pokok yang menjaga ketahanan pangan masyarakat pulau. Menyiapkan Papeda dan Ikan Kuah Kuning adalah momen berkumpul penuh syukur bersama keluarga besar.',
    storyAudioId: 's17_dish_story',
    cardIllustrationKind: 'papeda_card',
    colorProgressionTitle: 'Warna Bening Sagu & Emas Kuah Kuning Maluku',
    ingredients: [
      {
        id: 'tepung_sagu_maluku',
        name: 'Tepung Sagu Murni Maluku',
        shortLabel: 'Tepung Sagu',
        badgeColor: '#F8FAFC',
        audioId: 's17_ing_sagu',
        aromaTasteSentence:
          'Tepung sagu yang dilarutkan dengan air lalu disiram air mendidih perlahan berubah dari putih keruh menjadi bening kenyal lembut.',
      },
      {
        id: 'ikan_tongkol_maluku',
        name: 'Ikan Tongkol / Kakap Segar Laut Maluku',
        shortLabel: 'Ikan Tongkol',
        badgeColor: '#0EA5E9',
        audioId: 's17_ing_ikan',
        aromaTasteSentence:
          'Ikan segar dari laut biru Maluku memberi rasa manis gurih alami tanpa bau amis.',
      },
      {
        id: 'kunyit_jahe_maluku',
        name: 'Kunyit, Jahe, Serai & Kemiri',
        shortLabel: 'Bumbu Kuah Kuning',
        badgeColor: '#FACC15',
        audioId: 's17_ing_kunyit',
        aromaTasteSentence:
          'Kunyit kuning cerah, jahe hangat, dan serai menciptakan kuah kuning keemasan yang harum dan menyegarkan.',
      },
      {
        id: 'daun_kemangi_maluku',
        name: 'Daun Kemangi & Daun Bawang',
        shortLabel: 'Daun Kemangi',
        badgeColor: '#16A34A',
        audioId: 's17_ing_kemangi',
        aromaTasteSentence:
          'Daun kemangi segar dimasukkan menjelang matang agar aroma kuah kuning makin wangi menggugah selera.',
      },
      {
        id: 'jeruk_nipis_maluku',
        name: 'Perasan Jeruk Nipis Segar',
        shortLabel: 'Jeruk Nipis',
        badgeColor: '#84CC16',
        audioId: 's17_ing_jeruk',
        aromaTasteSentence:
          'Sedikit perasan jeruk nipis membuat ikan kuah kuning terasa segar dan seimbang dengan lembutnya Papeda.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Haluskan Kunyit & Bumbu Kuah Kuning',
        actionButtonLabel: 'Ulek Kunyit Kuah Kuning',
        tapsNeeded: 2,
        featuredIngredients: ['kunyit_jahe_maluku', 'jeruk_nipis_maluku'],
        audioId: 's17_cook_step1',
        guidePrompt:
          'Langkah pertama, haluskan kunyit, jahe, bawang, dan serai supaya kuah ikan berwarna kuning keemasan!',
        doneAudioId: 's17_cook_step1_done',
        donePraise: 'Harum sekali! Warna kuning cerah kunyit sudah siap dimasak bersama ikan.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Bumbu Kuah Kuning Cerah',
        colorStageHex: '#EAB308',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Masak Ikan Tongkol Kuah Kuning',
        actionButtonLabel: 'Masak Ikan Kuah Kuning',
        tapsNeeded: 2,
        featuredIngredients: ['ikan_tongkol_maluku', 'daun_kemangi_maluku'],
        audioId: 's17_cook_step2',
        guidePrompt:
          'Langkah kedua, didihkan bumbu kuah kuning lalu masukkan potongan ikan tongkol segar dan daun kemangi wangi!',
        doneAudioId: 's17_cook_step2_done',
        donePraise: 'Mantap! Kuah kuning keemasan dan kemangi wangi berpadu sempurna.',
        soundCue: 'boil',
        illustrationKind: 'tumis',
        colorStageLabel: 'Kuah Kuning Mendidih Harum',
        colorStageHex: '#F59E0B',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Siram Sagu dengan Air Panas & Aduk',
        actionButtonLabel: 'Aduk Sagu Papeda',
        tapsNeeded: 2,
        featuredIngredients: ['tepung_sagu_maluku'],
        audioId: 's17_cook_step3',
        guidePrompt:
          'Langkah ketiga, tuang air mendidih perlahan ke larutan tepung sagu sambil terus diaduk sampai berubah bening kenyal!',
        doneAudioId: 's17_cook_step3_done',
        donePraise: 'Hebat! Papeda berubah menjadi bening lembut tanpa menggumpal.',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Papeda Bening Lembut',
        colorStageHex: '#E2E8F0',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Gulung Papeda & Siram Kuah Kuning',
        actionButtonLabel: 'Sajikan Papeda Hangat',
        tapsNeeded: 1,
        featuredIngredients: ['tepung_sagu_maluku', 'ikan_tongkol_maluku', 'jeruk_nipis_maluku'],
        audioId: 's17_cook_step4',
        guidePrompt:
          'Langkah terakhir, gulung Papeda ke piring lalu siram kuah kuning hangat dan letakkan ikan tongkol di atasnya!',
        doneAudioId: 's17_cook_step4_done',
        donePraise: 'Papeda & Ikan Kuah Kuning Maluku siap dinikmati! Segar, hangat, dan penuh syukur.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Papeda Kuah Kuning Siap Santap',
        colorStageHex: '#FACC15',
      },
    ],
  },
  ikan_bakar_sagu_raja_ampat: {
    id: 'ikan_bakar_sagu_raja_ampat',
    stageLevel: 18,
    name: 'Ikan Bakar & Olahan Sagu Raja Ampat',
    warungName: 'Warung Pesisir Raja Ampat',
    originRegion: 'Raja Ampat, Papua Barat Daya',
    province: 'Papua Barat Daya',
    tribeName: 'Suku Maya, Matbat, Betew & Biak',
    languageName: 'Bahasa Melayu Papua & Bahasa Daerah Raja Ampat',
    chefName: 'Bapak Karel',
    chefRole: 'Juru Masak Pesisir Raja Ampat',
    chefGender: 'male',
    greetingPhrase: 'Selamat datang di laut biru Raja Ampat!',
    greetingMeaning: 'Sapaan hangat ramah dari masyarakat pesisir kepulauan Raja Ampat.',
    shortSummary:
      'Ikan laut segar hasil tangkapan ramah lingkungan yang dibumbui kunyit dan jeruk lalu dibakar harum di atas bara kelapa, disajikan dengan sagu bakar gurih.',
    culturalStory:
      'Nelayan Raja Ampat menjaga terumbu karang dengan adat Sasi — melarang menangkap ikan di kawasan tertentu pada waktu tertentu agar laut terus lestari untuk generasi mendatang.',
    storyAudioId: 's18_dish_story',
    cardIllustrationKind: 'ikan_bakar_raja_ampat_card',
    colorProgressionTitle: 'Warna Segar Ikan Bakar Pesisir & Sagu',
    ingredients: [
      {
        id: 'ikan_karang_raja_ampat',
        name: 'Ikan Kakap / Kuwe Segar Pesisir',
        shortLabel: 'Ikan Pesisir',
        badgeColor: '#0284C7',
        audioId: 's18_ing_ikan',
        aromaTasteSentence:
          'Ikan segar tangkapan nelayan pesisir dibersihkan rapi agar dagingnya lembut dan gurih saat dibakar.',
      },
      {
        id: 'kunyit_jeruk_raja_ampat',
        name: 'Olesan Kunyit, Bawang & Jeruk Nipis',
        shortLabel: 'Bumbu Oles',
        badgeColor: '#F59E0B',
        audioId: 's18_ing_bumbu',
        aromaTasteSentence:
          'Lumuran kunyit, bawang putih, dan jeruk nipis membuat aroma ikan bakar sedap dan bebas amis.',
      },
      {
        id: 'sagu_bakar_raja_ampat',
        name: 'Sagu Bakar / Sagu Lempeng Pesisir',
        shortLabel: 'Sagu Bakar',
        badgeColor: '#E2E8F0',
        audioId: 's18_ing_sagu',
        aromaTasteSentence:
          'Sagu bakar renyah menjadi sumber energi utama pendamping ikan bakar di pulau-pulau pesisir.',
      },
      {
        id: 'kelapa_parut_raja_ampat',
        name: 'Kelapa Parut Gurih untuk Sagu',
        shortLabel: 'Kelapa Parut',
        badgeColor: '#FDE68A',
        audioId: 's18_ing_kelapa',
        aromaTasteSentence:
          'Kelapa parut muda memberi rasa gurih manis alami saat dipanggang bersama tepung sagu.',
      },
      {
        id: 'bawang_tomat_raja_ampat',
        name: 'Dabu-dabu Tomat Segar Tidak Pedas',
        shortLabel: 'Tomat & Bawang',
        badgeColor: '#EF4444',
        audioId: 's18_ing_tomat',
        aromaTasteSentence:
          'Irisan tomat segar, bawang merah, dan jeruk nipis menghadirkan rasa segar ramah anak untuk menyiram ikan bakar.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Racik Bumbu Oles Kunyit & Jeruk',
        actionButtonLabel: 'Racik Bumbu Ikan',
        tapsNeeded: 2,
        featuredIngredients: ['kunyit_jeruk_raja_ampat', 'bawang_tomat_raja_ampat'],
        audioId: 's18_cook_step1',
        guidePrompt:
          'Langkah pertama, haluskan kunyit, bawang, dan perasan jeruk nipis untuk melumuri ikan segar!',
        doneAudioId: 's18_cook_step1_done',
        donePraise: 'Sip! Bumbu kuning cerah siap meresap ke daging ikan.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Bumbu Oles Kuning Segar',
        colorStageHex: '#F59E0B',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Bakar Ikan di Atas Bara Kelapa',
        actionButtonLabel: 'Bakar Ikan Pesisir',
        tapsNeeded: 2,
        featuredIngredients: ['ikan_karang_raja_ampat', 'kunyit_jeruk_raja_ampat'],
        audioId: 's18_cook_step2',
        guidePrompt:
          'Langkah kedua, bakar ikan perlahan di atas bara tempurung kelapa sambil diolesi bumbu sampai kecokelatan harum!',
        doneAudioId: 's18_cook_step2_done',
        donePraise: 'Harum asap bakaran kelapa dan ikannya menggoda selera sekali!',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Ikan Bakar Kecokelatan Harum',
        colorStageHex: '#B45309',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Panggang Sagu Kelapa Pesisir',
        actionButtonLabel: 'Panggang Sagu Kelapa',
        tapsNeeded: 2,
        featuredIngredients: ['sagu_bakar_raja_ampat', 'kelapa_parut_raja_ampat'],
        audioId: 's18_cook_step3',
        guidePrompt:
          'Langkah ketiga, panggang adonan tepung sagu dan kelapa parut hingga matang renyah di bagian luar!',
        doneAudioId: 's18_cook_step3_done',
        donePraise: 'Bagus! Sagu kelapa pesisir matang harum dan renyah.',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Sagu Bakar Matang Renyah',
        colorStageHex: '#FDE68A',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Ikan Bakar dengan Tomat Segar',
        actionButtonLabel: 'Sajikan Ikan Bakar',
        tapsNeeded: 1,
        featuredIngredients: ['ikan_karang_raja_ampat', 'sagu_bakar_raja_ampat', 'bawang_tomat_raja_ampat'],
        audioId: 's18_cook_step4',
        guidePrompt:
          'Langkah terakhir, tata ikan bakar bersama sagu kelapa hangat dan taburi irisan tomat segar!',
        doneAudioId: 's18_cook_step4_done',
        donePraise: 'Ikan Bakar & Sagu Raja Ampat siap dinikmati bersama! Segar dari laut biru Timur.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Hidangan Pesisir Siap Santap',
        colorStageHex: '#0EA5E9',
      },
    ],
  },
  bakar_batu_ubi: {
    id: 'bakar_batu_ubi',
    stageLevel: 19,
    name: 'Bakar Batu (Barapen) & Ubi Hipere',
    warungName: 'Dapur Bakar Batu Baliem',
    originRegion: 'Lembah Baliem, Papua Pegunungan',
    province: 'Papua Pegunungan',
    tribeName: 'Suku Dani & Suku Lani',
    languageName: 'Bahasa Dani & Bahasa Lani',
    chefName: 'Mama Tabita',
    chefRole: 'Juru Masak Lembah Baliem',
    chefGender: 'female',
    greetingPhrase: 'Wa wa wa!',
    greetingMeaning: 'Ungkapan rasa syukur, hormat, dan ucapan terima kasih yang tulus khas Suku Dani!',
    shortSummary:
      'Tradisi memasak bersama menggunakan batu kali panas alami yang disusun berlapis bersama daun pisang, ubi jalar (hipere), daun ubi, pakis, dan jagung manis tanpa minyak goreng.',
    culturalStory:
      'Bakar Batu (dikenal juga sebagai Barapen) adalah pesta kebersamaan masyarakat Pegunungan Tengah Papua untuk merayakan syukur panen, menyambut tamu, atau mempererat perdamaian antarkampung.',
    storyAudioId: 's19_dish_story',
    cardIllustrationKind: 'bakar_batu_card',
    colorProgressionTitle: 'Lapisan Ubi Hangat & Sayur Bakar Batu',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Dalam tradisi asli Bakar Batu Lembah Baliem, acara adat tertentu juga menyertakan daging. Di versi pelajar SD-SMP ini difokuskan pada ubi hipere dan sayuran bergizi agar aman dan ramah bagi seluruh siswa.',
    ingredients: [
      {
        id: 'ubi_jalar_hipere',
        name: 'Ubi Jalar Lembah Baliem (Hipere)',
        shortLabel: 'Ubi Hipere',
        badgeColor: '#A855F7',
        audioId: 's19_ing_ubi',
        aromaTasteSentence:
          'Ubi jalar (hipere) yang manis alami dan mengenyangkan adalah makanan pokok kebanggaan masyarakat Lembah Baliem.',
      },
      {
        id: 'daun_ubi_labu_baliem',
        name: 'Daun Ubi & Pucuk Labu Segar',
        shortLabel: 'Daun Ubi',
        badgeColor: '#16A34A',
        audioId: 's19_ing_daun',
        aromaTasteSentence:
          'Daun ubi segar yang dikukus di atas batu panas terasa lembut, manis alami, dan kaya serat.',
      },
      {
        id: 'sayur_pakis_baliem',
        name: 'Sayur Pakis Pegunungan',
        shortLabel: 'Sayur Pakis',
        badgeColor: '#22C55E',
        audioId: 's19_ing_pakis',
        aromaTasteSentence:
          'Batang dan pucuk pakis pegunungan memberi tekstur renyah segar saat matang oleh uap panas.',
      },
      {
        id: 'jagung_rebus_baliem',
        name: 'Jagung Manis Utuh',
        shortLabel: 'Jagung Manis',
        badgeColor: '#FACC15',
        audioId: 's19_ing_jagung',
        aromaTasteSentence:
          'Jagung manis yang dimasak tertutup di antara dedaunan mengeluarkan aroma harum alami pegunungan.',
      },
      {
        id: 'batu_kali_daun_pisang',
        name: 'Batu Kali Panas & Daun Pisang Pelapis',
        shortLabel: 'Batu & Daun Pisang',
        badgeColor: '#78716C',
        audioId: 's19_ing_batu',
        aromaTasteSentence:
          'Batu sungai yang dipanaskan di kayu bakar menyimpan panas merata, sementara daun pisang menjaga makanan tetap bersih dan harum.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Alasi Cekungan dengan Daun Pisang & Batu',
        actionButtonLabel: 'Susun Batu Panas',
        tapsNeeded: 2,
        featuredIngredients: ['batu_kali_daun_pisang'],
        audioId: 's19_cook_step1',
        guidePrompt:
          'Langkah pertama, lapisi cekungan tanah bersih dengan daun pisang hijau lalu susun batu kali panas dengan penjepit kayu!',
        doneAudioId: 's19_cook_step1_done',
        donePraise: 'Bagus! Batu panas sudah tersusun rapi di atas alas daun pisang.',
        soundCue: 'sizzle',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Alas Batu Panas & Daun Hijau',
        colorStageHex: '#78716C',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Masukkan Ubi Hipere & Jagung Manis',
        actionButtonLabel: 'Susun Ubi & Jagung',
        tapsNeeded: 2,
        featuredIngredients: ['ubi_jalar_hipere', 'jagung_rebus_baliem'],
        audioId: 's19_cook_step2',
        guidePrompt:
          'Langkah kedua, letakkan ubi jalar hipere dan jagung manis di atas lapisan daun pelindung di atas batu panas!',
        doneAudioId: 's19_cook_step2_done',
        donePraise: 'Mantap! Ubi hipere dan jagung mulai terpanggang uap hangat.',
        soundCue: 'boil',
        illustrationKind: 'tumis',
        colorStageLabel: 'Lapisan Ubi & Jagung Hangat',
        colorStageHex: '#A855F7',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Lapisi Sayur Pakis & Daun Ubi',
        actionButtonLabel: 'Tutup Sayur & Daun',
        tapsNeeded: 2,
        featuredIngredients: ['daun_ubi_labu_baliem', 'sayur_pakis_baliem'],
        audioId: 's19_cook_step3',
        guidePrompt:
          'Langkah ketiga, susun daun ubi dan sayur pakis di atasnya lalu tutup rapat dengan daun pisang agar uap panas mematangkan semua bahan!',
        doneAudioId: 's19_cook_step3_done',
        donePraise: 'Wangi aroma daun pisang dan ubi matang mengepul harum sekali!',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Uap Harum Sayur & Ubi Matang',
        colorStageHex: '#22C55E',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Buka Penutup Daun & Bagikan Bersama',
        actionButtonLabel: 'Sajikan Ubi Bakar Batu',
        tapsNeeded: 1,
        featuredIngredients: ['ubi_jalar_hipere', 'daun_ubi_labu_baliem', 'jagung_rebus_baliem'],
        audioId: 's19_cook_step4',
        guidePrompt:
          'Langkah terakhir, buka daun penutup dengan hati-hati dan sajikan ubi hipere serta sayuran hangat untuk dinikmati bersama!',
        doneAudioId: 's19_cook_step4_done',
        donePraise: 'Wa wa wa! Hidangan Bakar Batu siap dibagikan penuh kebersamaan.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Hidangan Bakar Batu Siap Santap',
        colorStageHex: '#F59E0B',
      },
    ],
  },
  sagu_lempeng_papua: {
    id: 'sagu_lempeng_papua',
    stageLevel: 20,
    name: 'Sagu Lempeng & Papeda Sagu Papua Selatan',
    warungName: 'Warung Sagu Merauke & Asmat',
    originRegion: 'Merauke & Asmat, Papua Selatan',
    province: 'Papua Selatan',
    tribeName: 'Suku Asmat & Suku Marind',
    languageName: 'Bahasa Asmat, Bahasa Marind & Melayu Papua',
    chefName: 'Bapak Yakob',
    chefRole: 'Juru Masak Sagu Papua Selatan',
    chefGender: 'male',
    greetingPhrase: 'Selamat datang di ujung timur Nusantara!',
    greetingMeaning: 'Sapaan ramah penuh syukur dari masyarakat Merauke dan Asmat di Papua Selatan.',
    shortSummary:
      'Kue pipih sagu panggang dari cetakan tanah liat (forno) yang renyah di luar serta kenyal gurih berpadu kelapa parut dan gula aren, disajikan bersama kuah ikan asam segar.',
    culturalStory:
      'Bagi Suku Asmat yang hidup di pesisir sungai dan Suku Marind di dataran Merauke, pohon sagu bukan sekadar makanan, melainkan simbol kehidupan yang menjaga persaudaraan warga.',
    storyAudioId: 's20_dish_story',
    cardIllustrationKind: 'sagu_lempeng_card',
    colorProgressionTitle: 'Warna Panggang Sagu Lempeng Papua Selatan',
    ingredients: [
      {
        id: 'tepung_sagu_asmat_marind',
        name: 'Tepung Sagu Segar Papua Selatan',
        shortLabel: 'Tepung Sagu',
        badgeColor: '#F8FAFC',
        audioId: 's20_ing_sagu',
        aromaTasteSentence:
          'Tepung sagu alami yang diayak halus menghasilkan tekstur sagu lempeng yang padat, kenyal, dan mengenyangkan.',
      },
      {
        id: 'kelapa_parut_merauke',
        name: 'Kelapa Parut Segar',
        shortLabel: 'Kelapa Parut',
        badgeColor: '#FEF3C7',
        audioId: 's20_ing_kelapa',
        aromaTasteSentence:
          'Kelapa parut memberi rasa gurih alami yang berpadu pas dengan aroma panggang sagu.',
      },
      {
        id: 'gula_aren_merauke',
        name: 'Gula Merah / Gula Kelapa Halus',
        shortLabel: 'Gula Merah',
        badgeColor: '#B45309',
        audioId: 's20_ing_gula',
        aromaTasteSentence:
          'Tambahan sedikit gula merah memberi rasa manis hangat dan warna cokelat keemasan pada sagu lempeng.',
      },
      {
        id: 'cetakan_forno_sagu',
        name: 'Cetakan Tanah Liat (Forno) Tradisional',
        shortLabel: 'Cetakan Forno',
        badgeColor: '#C2410C',
        audioId: 's20_ing_forno',
        aromaTasteSentence:
          'Cetakan tanah liat forno yang dipanaskan merata membuat sagu lempeng matang kering tanpa minyak.',
      },
      {
        id: 'ikan_kuah_asam_papua',
        name: 'Ikan Kuah Asam Segar Pendamping',
        shortLabel: 'Kuah Ikan Segar',
        badgeColor: '#0EA5E9',
        audioId: 's20_ing_ikan',
        aromaTasteSentence:
          'Sagu lempeng juga sering dicelupkan ke kuah ikan segar hangat agar terasa gurih dan lembut.',
      },
    ],
    cookingSteps: [
      {
        id: 'ulek_bumbu',
        order: 1,
        title: 'Ayak Tepung Sagu & Campur Kelapa',
        actionButtonLabel: 'Ayak Sagu & Kelapa',
        tapsNeeded: 2,
        featuredIngredients: ['tepung_sagu_asmat_marind', 'kelapa_parut_merauke'],
        audioId: 's20_cook_step1',
        guidePrompt:
          'Langkah pertama, ayak tepung sagu bersih lalu aduk rata bersama kelapa parut segar dan sejumput gula merah!',
        doneAudioId: 's20_cook_step1_done',
        donePraise: 'Bagus! Campuran tepung sagu dan kelapa terasa ringan dan harum.',
        soundCue: 'grind',
        illustrationKind: 'ulekan',
        colorStageLabel: 'Adonan Sagu Kelapa Halus',
        colorStageHex: '#F5F5F4',
      },
      {
        id: 'tumis_daging',
        order: 2,
        title: 'Panaskan Cetakan Forno & Tuang Sagu',
        actionButtonLabel: 'Tuang ke Forno',
        tapsNeeded: 2,
        featuredIngredients: ['cetakan_forno_sagu', 'gula_aren_merauke'],
        audioId: 's20_cook_step2',
        guidePrompt:
          'Langkah kedua, tuang adonan sagu ke dalam cetakan forno panas hingga padat dan mulai mengeluarkan aroma manis panggang!',
        doneAudioId: 's20_cook_step2_done',
        donePraise: 'Harum sekali! Sagu lempeng mulai mengeras renyah berwarna cokelat muda.',
        soundCue: 'sizzle',
        illustrationKind: 'tumis',
        colorStageLabel: 'Sagu Lempeng Mulai Panggang',
        colorStageHex: '#D97706',
      },
      {
        id: 'masukkan_mi',
        order: 3,
        title: 'Masak Kuah Ikan Segar Pendamping',
        actionButtonLabel: 'Masak Kuah Ikan',
        tapsNeeded: 2,
        featuredIngredients: ['ikan_kuah_asam_papua'],
        audioId: 's20_cook_step3',
        guidePrompt:
          'Langkah ketiga, rebus kuah ikan segar dengan serai dan daun kemangi untuk teman menyantap sagu hangat!',
        doneAudioId: 's20_cook_step3_done',
        donePraise: 'Kuah ikannya bening wangi dan gurih sekali!',
        soundCue: 'boil',
        illustrationKind: 'rebus_mi',
        colorStageLabel: 'Kuah Ikan Harum Segar',
        colorStageHex: '#0EA5E9',
      },
      {
        id: 'sajikan',
        order: 4,
        title: 'Sajikan Sagu Lempeng & Kuah Ikan Hangat',
        actionButtonLabel: 'Sajikan Sagu Lempeng',
        tapsNeeded: 1,
        featuredIngredients: ['tepung_sagu_asmat_marind', 'cetakan_forno_sagu', 'ikan_kuah_asam_papua'],
        audioId: 's20_cook_step4',
        guidePrompt:
          'Langkah terakhir, angkat sagu lempeng dari cetakan forno dan sajikan hangat bersama kuah ikan segar!',
        doneAudioId: 's20_cook_step4_done',
        donePraise: 'Sagu Lempeng Papua Selatan siap disantap! Gurih, awet mengenyangkan, dan penuh syukur.',
        soundCue: 'serve',
        illustrationKind: 'sajikan',
        colorStageLabel: 'Sagu Lempeng Siap Santap',
        colorStageHex: '#B45309',
      },
    ],
  },
};

export const ALL_CULINARY_DISHES: CulinaryDishEntry[] = Object.values(CULINARY_BOOK_CATALOG);

export function getCulinaryDishById(id: TraditionalDishId | null | undefined): CulinaryDishEntry | null {
  if (!id) return null;
  return CULINARY_BOOK_CATALOG[id] ?? null;
}

export const getCulinaryDishEntry = getCulinaryDishById;
