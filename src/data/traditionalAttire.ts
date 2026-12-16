import type { BodyStyle, TraditionalAttireId } from '../types/game';

export type AttireBodyZone = 'kepala' | 'badan' | 'pinggang';

export type TraditionalAttirePartId =
  // Stage 1 — Aceh (Ulee Balang: Linto Baro & Daro Baro)
  | 'kupiah_meukeutop'
  | 'baju_meukasah'
  | 'ija_krong'
  | 'rencong_tersarung'
  | 'patam_dhoe'
  | 'patam_dhoe_hijab'
  | 'baju_kurung_aceh'
  | 'ija_songket_aceh'
  | 'keureusang'
  // Stage 2 — Batak (Kain Ulos)
  | 'talitali_batak'
  | 'sortali_batak'
  | 'sortali_batak_hijab'
  | 'baju_adat_batak'
  | 'ulos_selempang'
  | 'sarung_ulos'
  // Stage 3 — Minangkabau (Bundo Kanduang & Busana Penghulu)
  | 'saluak_penghulu'
  | 'tingkuluak_tanduk'
  | 'tingkuluak_tanduk_hijab'
  | 'baju_penghulu'
  | 'baju_kurung_basiba'
  | 'salempang_minang'
  | 'songket_minang'
  | 'keris_penghulu_tersarung'
  // Stage 4 — Melayu Palembang (Aesan Gede & Songket)
  | 'tanjak_palembang'
  | 'mahkota_aesan_gede'
  | 'mahkota_aesan_gede_hijab'
  | 'baju_beludru_palembang'
  | 'songket_palembang'
  | 'selempang_pending_palembang'
  | 'teratai_emas_palembang'
  // Stage 5 — Betawi (Sadariah & Kebaya Encim)
  | 'peci_betawi'
  | 'baju_sadariah_betawi'
  | 'sarung_cukin_betawi'
  | 'hiasan_rambut_betawi'
  | 'hiasan_hijab_betawi'
  | 'kebaya_encim_betawi'
  | 'kain_batik_betawi'
  // Stage 5 — Sunda (Pangsi & Kebaya Sunda)
  | 'iket_sunda'
  | 'baju_pangsi_sunda'
  | 'sabuk_sarung_sunda'
  | 'hiasan_sanggul_sunda'
  | 'hiasan_hijab_sunda'
  | 'kebaya_sunda'
  | 'kain_batik_sunda'
  // Stage 6 — Jawa (Surjan/Beskap & Kebaya Batik)
  | 'blangkon_jawa'
  | 'baju_surjan_jawa'
  | 'jarik_batik_jawa'
  | 'keris_jawa_tersarung'
  | 'sanggul_melati_jawa'
  | 'hiasan_hijab_jawa'
  | 'kebaya_batik_jawa'
  | 'selendang_batik_jawa'
  // Stage 7 — Madura (Pesa'an & Kebaya Rancongan)
  | 'odheng_madura'
  | 'baju_pesaan_madura'
  | 'sarung_gomboran_madura'
  | 'hiasan_rambut_madura'
  | 'hiasan_hijab_madura'
  | 'kebaya_rancongan_madura'
  | 'kain_batik_madura'
  // Stage 8 — Bali (Udeng, Kebaya Bali, Kamen & Selendang)
  | 'udeng_bali'
  | 'baju_safari_bali'
  | 'kamen_saput_bali'
  | 'hiasan_kepala_bali'
  | 'hiasan_hijab_bali'
  | 'kebaya_bali'
  | 'kamen_selendang_bali'
  // Stage 9 — Sasak Lombok (Pegon, Lambung & Kain Songket Sasak)
  | 'sapuk_sasak'
  | 'baju_pegon_sasak'
  | 'kain_songket_sasak'
  | 'hiasan_kepala_sasak'
  | 'hiasan_hijab_sasak'
  | 'baju_lambung_sasak'
  // Stage 10 — NTT (Topi Ti'i Langga Rote & Tenun Ikat Manggarai/Sumba/NTT)
  | 'topi_tiilangga_rote'
  | 'kemeja_tenun_ntt'
  | 'sarung_tenun_ntt'
  | 'hiasan_tiilangga_putri'
  | 'hiasan_hijab_ntt'
  | 'baju_tenun_ntt'
  // Stage 11 — Dayak Kalbar (King Baba & King Bibinge)
  | 'ikat_kepala_king_baba'
  | 'rompi_king_baba'
  | 'kain_lilit_king_baba'
  | 'mahkota_king_bibinge'
  | 'mahkota_hijab_dayak'
  | 'baju_king_bibinge'
  | 'rok_king_bibinge'
  // Stage 12 — Banjar Kalsel (Baamar Galung Pancar Matahari)
  | 'laung_banjar'
  | 'baju_baamar_putra'
  | 'kain_tapih_banjar'
  | 'mahkota_baamar_galung'
  | 'mahkota_hijab_banjar'
  | 'baju_baamar_putri'
  // Stage 13 — Dayak Kenyah Kaltim (Ta'a & Sapei Sapaq)
  | 'lavung_kenyah'
  | 'rompi_sapei_sapaq'
  | 'kain_sapei_sapaq'
  | 'daa_manik_kenyah'
  | 'daa_hijab_kenyah'
  | 'baju_taa_kenyah'
  | 'rok_taa_kenyah'
  // Stage 14 — Bugis & Makassar Sulawesi Selatan (Baju Bodo & Jas Tutu')
  | 'songkok_recca_bugis'
  | 'jas_tutu_bugis'
  | 'lipa_sabbe_bugis'
  | 'bando_baju_bodo'
  | 'hiasan_hijab_bugis'
  | 'baju_bodo_bugis'
  // Stage 15 — Toraja Sulawesi Selatan (Baju Pokko & Seppa Tallung Buku)
  | 'passapu_toraja'
  | 'seppa_tallung_buku_atas'
  | 'seppa_tallung_buku_bawah'
  | 'saqpi_toraja'
  | 'saqpi_hijab_toraja'
  | 'baju_pokko_toraja'
  | 'kandaure_toraja'
  | 'kain_tenun_toraja'
  // Stage 16 — Minahasa Sulawesi Utara (Baju Karai, Kebaya Minahasa & Kain Bentenan)
  | 'topi_porong_minahasa'
  | 'baju_karai_minahasa'
  | 'kain_bentenan_minahasa'
  | 'mahkota_manguni_minahasa'
  | 'mahkota_hijab_minahasa'
  | 'kebaya_minahasa'
  // Stage 17 — Maluku & Maluku Utara (Baju Cele, Kebaya Putih & Kain Salele)
  | 'destar_maluku'
  | 'baju_cele_maluku'
  | 'kain_salele_maluku'
  | 'kebaya_putih_maluku'
  | 'hiasan_kepala_maluku'
  | 'hiasan_hijab_maluku'
  // Stage 18 — Raja Ampat Papua Barat Daya (Busana Pesisir & Mahkota Cenderawasih)
  | 'mahkota_cenderawasih_raja_ampat'
  | 'mahkota_hijab_raja_ampat'
  | 'baju_tenun_rumbai_raja_ampat'
  | 'rok_rumbai_raja_ampat'
  // Stage 19 — Lembah Baliem Papua Pegunungan (Busana Sopan Pelajar & Tas Noken UNESCO)
  | 'hiasan_baliem_noken'
  | 'hiasan_hijab_baliem'
  | 'baju_tenun_baliem'
  | 'tas_noken_baliem'
  // Stage 20 — Merauke & Asmat Papua Selatan (Busana Ukiran Suku Asmat & Suku Marind)
  | 'mahkota_asmat_marind'
  | 'mahkota_hijab_asmat_marind'
  | 'baju_ukir_asmat_marind'
  | 'kain_rumbai_asmat_marind';

/** Backward-compatible alias for Stage 1 callers */
export type AcehAttirePartId = TraditionalAttirePartId;

export interface AttirePartSpec {
  id: TraditionalAttirePartId;
  name: string;
  targetZone: AttireBodyZone;
  targetZoneLabel: string;
  /** Audio ID for guide introducing this part (1–2 short sentences) */
  audioId: string;
  /** Friendly 1–2 sentence intro spoken by the regional guide */
  introText: string;
  /** Warm praise spoken right after fitting */
  fittedPraise: string;
  /** Gentle hint if student taps/drops on a different body zone */
  wrongZoneHint: string;
  /** Optional verification flag per cultural accuracy rules */
  catatanVerifikasi?: 'PERLU_DICEK';
  catatanDetail?: string;
}

export interface TraditionalAttireCatalogEntry {
  id: Exclude<TraditionalAttireId, 'none'>;
  stageLevel: number;
  collectionName: string;
  variantNames: Record<BodyStyle, string>;
  province: string;
  tribeName: string;
  shortDescription: string;
  accentHex: string;
  /** Optional override speaker name (e.g. Teh Neng for Sunda attire in Stage 5) */
  guideSpeakerName?: string;
  partsByStyle: Record<BodyStyle, AttirePartSpec[]>;
  mirrorPraise: Record<BodyStyle, string>;
  mirrorAudioPrefix: string;
}

export const TRADITIONAL_ATTIRE_CATALOG: Record<
  Exclude<TraditionalAttireId, 'none'>,
  TraditionalAttireCatalogEntry
> = {
  // =========================================================================
  // STAGE 1 — ACEH (ULEE BALANG: LINTO BARO & DARO BARO) — UNCHANGED AUDIO IDS
  // =========================================================================
  aceh_ulee_balang: {
    id: 'aceh_ulee_balang',
    stageLevel: 1,
    collectionName: 'Pakaian Adat Aceh (Ulee Balang)',
    variantNames: {
      putra: 'Ulee Balang — Linto Baro (Putra)',
      putri: 'Ulee Balang — Daro Baro (Putri)',
      hijab: 'Ulee Balang — Daro Baro Berhijab',
    },
    province: 'Aceh',
    tribeName: 'Suku Aceh',
    shortDescription:
      'Busana kebesaran tradisional Aceh bernuansa hitam, merah marun, dan sulaman benang emas kasab yang anggun serta sopan.',
    accentHex: '#F59E0B',
    mirrorAudioPrefix: 's01_mirror_praise',
    mirrorPraise: {
      putra:
        'Wah, gagah dan rapi sekali kamu mengenakan pakaian adat Aceh Ulee Balang Linto Baro! Busana ini sudah tersimpan di Lemari Nusantara milikmu.',
      putri:
        'Wah, anggun dan rapi sekali kamu mengenakan pakaian adat Aceh Ulee Balang Daro Baro! Busana ini sudah tersimpan di Lemari Nusantara milikmu.',
      hijab:
        'Wah, anggun dan serasi sekali kamu mengenakan pakaian adat Aceh Ulee Balang Daro Baro berhijab! Busana ini sudah tersimpan di Lemari Nusantara milikmu.',
    },
    partsByStyle: {
      putra: [
        {
          id: 'kupiah_meukeutop',
          name: 'Kupiah Meukeutop',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's01_attire_putra_kupiah',
          introText:
            'Ini Kupiah Meukeutop, penutup kepala bersulam khas Aceh. Biasanya dipakai di kepala saat upacara adat dan acara resmi.',
          fittedPraise: 'Pas sekali! Kupiah Meukeutop terlihat rapi di kepalamu.',
          wrongZoneHint:
            'Belum tepat, tidak apa-apa! Kupiah Meukeutop itu penutup kepala, coba pasang di bagian kepala ya.',
        },
        {
          id: 'baju_meukasah',
          name: 'Baju Meukasah',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's01_attire_putra_meukasah',
          introText:
            'Ini Baju Meukasah, baju lengan panjang bersulam benang emas untuk bagian badan. Dikenakan pada upacara adat dan perayaan besar Aceh.',
          fittedPraise: 'Bagus! Sulaman emas Baju Meukasah tampak berkilau di badanmu.',
          wrongZoneHint:
            'Hampir pas! Baju Meukasah dipakai di bagian badan, yuk arahkan ke badan karaktermu.',
        },
        {
          id: 'ija_krong',
          name: 'Ija Krong',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's01_attire_putra_ijakrong',
          introText:
            'Ini Ija Krong, kain sarung tenun songket Aceh yang dililitkan di pinggang. Biasanya dikenakan bersama Baju Meukasah saat acara adat.',
          fittedPraise: 'Rapi sekali! Kain tenun Ija Krong melilit pas di pinggangmu.',
          wrongZoneHint: 'Coba geser sedikit lagi ya! Ija Krong dililitkan di bagian pinggang.',
        },
        {
          id: 'rencong_tersarung',
          name: 'Rencong Tersarung',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's01_attire_putra_rencong',
          introText:
            'Ini Rencong yang tersarung rapi sebagai pelengkap busana adat di pinggang, bukan untuk menyerang. Dikenakan saat upacara resmi sebagai tanda kehormatan.',
          fittedPraise: 'Lengkap sudah! Rencong tersarung melengkapi busana adatmu dengan sopan.',
          wrongZoneHint:
            'Tidak apa-apa, coba lagi! Rencong tersarung ini diselipkan rapi di bagian pinggang.',
        },
      ],
      putri: [
        {
          id: 'patam_dhoe',
          name: 'Patam Dhoe',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's01_attire_putri_patamdhoe',
          introText:
            'Ini Patam Dhoe, hiasan mahkota dahi emas khas Aceh yang dipasang di kepala. Biasanya dikenakan saat upacara adat dan penyambutan tamu kehormatan.',
          fittedPraise: 'Anggun sekali! Patam Dhoe berkilau indah di kepalamu.',
          wrongZoneHint:
            'Belum pas, tidak apa-apa! Patam Dhoe adalah mahkota dahi, coba pasang di bagian kepala ya.',
        },
        {
          id: 'baju_kurung_aceh',
          name: 'Baju Kurung Aceh',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's01_attire_putri_bajukurung',
          introText:
            'Ini Baju Kurung Aceh berlengan panjang dengan sulaman emas untuk bagian badan. Dikenakan pada upacara adat dan hari raya masyarakat Aceh.',
          fittedPraise: 'Anggun sekali! Baju Kurung Aceh pas di badanmu.',
          wrongZoneHint: 'Yuk coba lagi! Baju Kurung Aceh dikenakan di bagian badan karaktermu.',
        },
        {
          id: 'ija_songket_aceh',
          name: 'Ija Songket',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's01_attire_putri_ijasongket',
          introText:
            'Ini Ija Songket, kain tenun bermotif emas Aceh yang dililitkan di pinggang. Dipakai melengkapi Baju Kurung saat upacara adat.',
          fittedPraise: 'Indah sekali! Kain Ija Songket melilit rapi di pinggangmu.',
          wrongZoneHint: 'Hampir tepat! Kain Ija Songket dililitkan di bagian pinggang ya.',
        },
        {
          id: 'keureusang',
          name: 'Bros Keureusang',
          targetZone: 'badan',
          targetZoneLabel: 'Dada / Badan',
          audioId: 's01_attire_putri_keureusang',
          introText:
            'Ini Bros Keureusang, perhiasan emas khas Aceh yang disematkan di dada bagian badan. Dipakai sebagai pelengkap busana adat pada acara resmi.',
          fittedPraise: 'Lengkap sudah! Bros Keureusang berkilau indah di bajumu.',
          wrongZoneHint:
            'Tidak apa-apa, coba arahkan ke bagian badan ya! Bros Keureusang disematkan di dada.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Bentuk dan penamaan hiasan dada Keureusang / Kerosang untuk siswa SD-SMP.',
        },
      ],
      hijab: [
        {
          id: 'patam_dhoe_hijab',
          name: 'Patam Dhoe',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Hijab)',
          audioId: 's01_attire_hijab_patamdhoe',
          introText:
            'Ini Patam Dhoe, hiasan mahkota dahi emas yang dipasang rapi di atas hijab di kepala. Dikenakan saat upacara adat dan penyambutan tamu penting.',
          fittedPraise: 'Serasi sekali! Patam Dhoe terpasang rapi di atas hijabmu.',
          wrongZoneHint:
            'Belum pas, tidak apa-apa! Patam Dhoe dipasang rapi di atas hijab di bagian kepala.',
        },
        {
          id: 'baju_kurung_aceh',
          name: 'Baju Kurung Aceh',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's01_attire_hijab_bajukurung',
          introText:
            'Ini Baju Kurung Aceh lengan panjang bersulam benang emas untuk bagian badan. Dikenakan pada upacara adat dan perayaan budaya Aceh.',
          fittedPraise: 'Anggun sekali! Baju Kurung Aceh tampak rapi dan sopan di badanmu.',
          wrongZoneHint: 'Coba lagi ya! Baju Kurung Aceh dipakai di bagian badan karaktermu.',
        },
        {
          id: 'ija_songket_aceh',
          name: 'Ija Songket',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's01_attire_hijab_ijasongket',
          introText:
            'Ini Ija Songket, kain tenun benang emas khas Aceh yang dililitkan di pinggang. Dipakai bersama Baju Kurung pada upacara adat.',
          fittedPraise: 'Indah sekali! Kain Ija Songket melilit rapi di pinggangmu.',
          wrongZoneHint: 'Yuk arahkan ke pinggang! Kain Ija Songket dililitkan di bagian pinggang.',
        },
        {
          id: 'keureusang',
          name: 'Bros Keureusang',
          targetZone: 'badan',
          targetZoneLabel: 'Dada / Badan',
          audioId: 's01_attire_hijab_keureusang',
          introText:
            'Ini Bros Keureusang, bros emas khas Aceh yang disematkan di dada bagian badan. Dipakai melengkapi busana adat saat acara resmi.',
          fittedPraise: 'Lengkap sudah! Bros Keureusang membuat busana adatmu semakin anggun.',
          wrongZoneHint:
            'Belum tepat, tidak apa-apa! Bros Keureusang disematkan di dada pada bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Bentuk dan penamaan hiasan dada Keureusang / Kerosang untuk siswa SD-SMP.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 2 — SUKU BATAK, DANAU TOBA (KAIN ULOS)
  // =========================================================================
  batak_ulos: {
    id: 'batak_ulos',
    stageLevel: 2,
    collectionName: 'Pakaian Adat Batak (Kain Ulos)',
    variantNames: {
      putra: 'Busana Kain Ulos Batak (Putra)',
      putri: 'Busana Sortali & Kain Ulos (Putri)',
      hijab: 'Busana Sortali & Ulos Berhijab',
    },
    province: 'Sumatra Utara',
    tribeName: 'Suku Batak',
    shortDescription:
      'Busana adat Suku Batak dengan kain tenun Ulos berwarna merah, hitam, dan benang emas yang melambangkan kehangatan kasih dan doa restu.',
    accentHex: '#DC2626',
    mirrorAudioPrefix: 's02_mirror_praise',
    mirrorPraise: {
      putra:
        'Horas! Gagah sekali kamu memakai Kain Ulos Batak! Busana Ulos ini sudah tersimpan di Lemari Nusantara milikmu.',
      putri:
        'Horas! Anggun sekali kamu memakai Sortali dan Kain Ulos! Busana Ulos ini sudah tersimpan di Lemari Nusantara milikmu.',
      hijab:
        'Horas! Serasi dan anggun sekali Sortali serta Kain Ulos dengan hijabmu! Busana ini sudah tersimpan di Lemari Nusantara milikmu.',
    },
    partsByStyle: {
      putra: [
        {
          id: 'talitali_batak',
          name: 'Talitali Batak',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's02_attire_putra_talitali',
          introText:
            'Ini Talitali, ikat kepala tenun merah-emas khas Batak untuk bagian kepala. Dipakai dengan penuh wibawa saat upacara adat.',
          fittedPraise: 'Horas! Talitali terpasang gagah di kepalamu.',
          wrongZoneHint:
            'Belum pas, tidak apa-apa! Talitali adalah ikat kepala adat Batak, coba pasang di bagian kepala ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Penamaan ikat kepala pria Batak Toba: Talitali / Detar (beragam antar sub-etnis Batak).',
        },
        {
          id: 'baju_adat_batak',
          name: 'Baju Adat Batak',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's02_attire_putra_baju',
          introText:
            'Ini Baju Adat Batak berlengan panjang untuk bagian badan. Warna gelap berhias garis merah-emasnya tampak rapi dan sopan.',
          fittedPraise: 'Rapi sekali! Baju Adat Batak sangat cocok untukmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Adat Batak dipakai di bagian badan karaktermu.',
        },
        {
          id: 'ulos_selempang',
          name: 'Ulos Selempang',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Badan',
          audioId: 's02_attire_putra_ulosbahu',
          introText:
            'Ini Kain Ulos Selempang yang disampirkan di bahu pada bagian badan. Bagi orang Batak, Ulos melambangkan kehangatan kasih dan doa restu.',
          fittedPraise: 'Indah sekali! Kain Ulos di bahumu membawa semangat kehangatan.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Ulos Selempang disampirkan di bahu bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Penyebutan umum Ulos selempang bahu (Hoba-hoba / Hande-hande) untuk siswa SD-SMP.',
        },
        {
          id: 'sarung_ulos',
          name: 'Sarung Kain Ulos',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's02_attire_putra_sarung',
          introText:
            'Terakhir, ini Sarung Kain Ulos yang dililitkan di pinggang. Tenunan merah, hitam, dan emasnya melengkapi busana adat Batak.',
          fittedPraise: 'Lengkap sudah busana Kain Ulos! Ayo lihat penampilanmu di cermin besar.',
          wrongZoneHint: 'Hampir pas! Sarung Kain Ulos dililitkan di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'sortali_batak',
          name: 'Sortali Batak',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's02_attire_putri_sortali',
          introText:
            'Ini Sortali, ikat kepala merah berhias emas khas Batak untuk bagian kepala. Dipakai saat penyambutan tamu dan acara adat.',
          fittedPraise: 'Cantik sekali! Sortali merah-emas terpasang rapi di kepalamu.',
          wrongZoneHint: 'Belum pas, tidak apa-apa! Sortali dipasang di bagian kepala ya.',
        },
        {
          id: 'baju_adat_batak',
          name: 'Baju Adat Batak',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's02_attire_putri_baju',
          introText:
            'Ini Baju Adat Batak berlengan panjang untuk bagian badan. Potongannya rapi dengan sentuhan tenun merah dan emas.',
          fittedPraise: 'Rapi sekali! Baju adat ini sangat serasi untukmu.',
          wrongZoneHint: 'Yuk coba lagi! Baju Adat Batak dipakai di bagian badan karaktermu.',
        },
        {
          id: 'ulos_selempang',
          name: 'Ulos Selempang',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Badan',
          audioId: 's02_attire_putri_ulosbahu',
          introText:
            'Ini Kain Ulos Selempang yang disampirkan di bahu pada bagian badan. Bagi orang Batak, Ulos melambangkan kehangatan kasih dan doa restu.',
          fittedPraise: 'Indah sekali! Kain Ulos di bahumu tampak sangat anggun.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Ulos Selempang disampirkan di bahu bagian badan.',
        },
        {
          id: 'sarung_ulos',
          name: 'Sarung Kain Ulos',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's02_attire_putri_sarung',
          introText:
            'Terakhir, ini Sarung Kain Ulos yang dililitkan di pinggang. Tenunan merah, hitam, dan emasnya melengkapi busana adat Batak.',
          fittedPraise: 'Lengkap sudah busana Kain Ulos! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir tepat! Sarung Kain Ulos dililitkan di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'sortali_batak_hijab',
          name: 'Sortali di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Hijab)',
          audioId: 's02_attire_hijab_sortali',
          introText:
            'Ini Sortali merah-emas yang dipasang rapi di atas hijab di bagian kepala. Hijabmu tetap tertutup sopan dan tampak anggun.',
          fittedPraise: 'Horas! Hijabmu tampak sangat anggun dan serasi dengan Sortali.',
          wrongZoneHint:
            'Belum pas, tidak apa-apa! Sortali dipasang rapi di atas hijab di bagian kepala ya.',
        },
        {
          id: 'baju_adat_batak',
          name: 'Baju Adat Batak',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's02_attire_hijab_baju',
          introText:
            'Ini Baju Adat Batak berlengan panjang untuk bagian badan. Potongannya sopan dengan sentuhan tenun merah dan emas.',
          fittedPraise: 'Rapi sekali! Baju adat ini sangat serasi untukmu.',
          wrongZoneHint: 'Yuk coba lagi! Baju Adat Batak dipakai di bagian badan karaktermu.',
        },
        {
          id: 'ulos_selempang',
          name: 'Ulos Selempang',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Badan',
          audioId: 's02_attire_hijab_ulosbahu',
          introText:
            'Ini Kain Ulos Selempang yang disampirkan di bahu pada bagian badan. Bagi orang Batak, Ulos melambangkan kehangatan kasih dan doa restu.',
          fittedPraise: 'Indah sekali! Kain Ulos di bahumu tampak sangat anggun.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Ulos Selempang disampirkan di bahu bagian badan.',
        },
        {
          id: 'sarung_ulos',
          name: 'Sarung Kain Ulos',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's02_attire_hijab_sarung',
          introText:
            'Terakhir, ini Sarung Kain Ulos yang dililitkan di pinggang. Tenunan merah, hitam, dan emasnya melengkapi busana adat Batak.',
          fittedPraise: 'Lengkap sudah busana Kain Ulos! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir tepat! Sarung Kain Ulos dililitkan di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 3 — SUKU MINANGKABAU (BUNDO KANDUANG & BUSANA PENGHULU)
  // =========================================================================
  minang_bundo_penghulu: {
    id: 'minang_bundo_penghulu',
    stageLevel: 3,
    collectionName: 'Pakaian Adat Minangkabau (Bundo Kanduang & Penghulu)',
    variantNames: {
      putra: 'Busana Penghulu Minangkabau (Putra)',
      putri: 'Busana Bundo Kanduang (Putri)',
      hijab: 'Busana Bundo Kanduang Berhijab',
    },
    province: 'Sumatra Barat',
    tribeName: 'Suku Minangkabau',
    shortDescription:
      'Busana adat Minangkabau dengan penutup kepala Saluak untuk Penghulu dan Tingkuluak Tanduk menyerupai atap Gonjong untuk Bundo Kanduang.',
    accentHex: '#D97706',
    mirrorAudioPrefix: 's03_mirror_praise',
    mirrorPraise: {
      putra:
        'Rancak bana! Gagah dan bijak sekali kamu memakai Busana Penghulu! Busana ini sudah tersimpan di Lemari Nusantara milikmu.',
      putri:
        'Rancak bana! Anggun sekali kamu memakai busana Bundo Kanduang! Busana ini sudah tersimpan di Lemari Nusantara milikmu.',
      hijab:
        'Rancak bana! Serasi dan anggun sekali Tingkuluak Tanduk di atas hijabmu! Busana Bundo Kanduang ini sudah tersimpan di Lemari Nusantara milikmu.',
    },
    partsByStyle: {
      putra: [
        {
          id: 'saluak_penghulu',
          name: 'Saluak Penghulu',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's03_attire_putra_saluak',
          introText:
            'Ini Saluak atau Deta, penutup kepala berlipat milik Penghulu Minangkabau untuk bagian kepala. Lipatannya melambangkan pikiran yang tenang dan bijak.',
          fittedPraise: 'Rancak bana! Saluak Penghulu tampak sangat berwibawa di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Saluak adalah penutup kepala, coba pasang di kepala ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Istilah Saluak / Deta Penghulu dan makna lipatannya di berbagai nagari Minangkabau.',
        },
        {
          id: 'baju_penghulu',
          name: 'Baju Hitam Penghulu',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's03_attire_putra_baju',
          introText:
            'Ini Baju Hitam Penghulu berlengan panjang untuk bagian badan. Warna hitam berhias benang emasnya melambangkan kepemimpinan yang kokoh.',
          fittedPraise: 'Rapi sekali! Baju Penghulu ini sangat gagah saat kamu kenakan.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Hitam Penghulu dipakai di bagian badan karaktermu.',
        },
        {
          id: 'songket_minang',
          name: 'Songket Minang',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's03_attire_putra_songket',
          introText:
            'Ini Kain Songket tenun khas Minangkabau yang dililitkan di pinggang. Benang emasnya menampilkan keindahan kerajinan Ranah Minang.',
          fittedPraise: 'Indah sekali! Kain songket terpasang rapi di pinggangmu.',
          wrongZoneHint: 'Hampir pas! Kain Songket Minang dililitkan di bagian pinggang ya.',
        },
        {
          id: 'keris_penghulu_tersarung',
          name: 'Cawek & Keris Tersarung',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's03_attire_putra_keris',
          introText:
            'Terakhir, ini ikat pinggang Cawek dengan keris tersarung rapi untuk bagian pinggang. Keris adat ini lambang kebijaksanaan, bukan untuk bertarung.',
          fittedPraise: 'Lengkap sudah Busana Penghulu! Ayo lihat penampilanmu di cermin besar.',
          wrongZoneHint: 'Tidak apa-apa, coba lagi! Cawek dan keris tersarung dipasang di bagian pinggang.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Istilah ikat pinggang Cawek dan tata letak keris Penghulu Minangkabau.',
        },
      ],
      putri: [
        {
          id: 'tingkuluak_tanduk',
          name: 'Tingkuluak Tanduk',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's03_attire_putri_tingkuluak',
          introText:
            'Ini Tingkuluak Tanduk untuk bagian kepala. Bentuknya melengkung runcing menyerupai atap Gonjong Rumah Gadang.',
          fittedPraise: 'Rancak bana! Tingkuluak Tanduk terlihat sangat anggun di kepalamu.',
          wrongZoneHint: 'Belum pas, tidak apa-apa! Tingkuluak Tanduk dipasang di bagian kepala ya.',
        },
        {
          id: 'baju_kurung_basiba',
          name: 'Baju Kurung Basiba',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's03_attire_putri_basiba',
          introText:
            'Ini Baju Kurung Basiba berlengan panjang untuk bagian badan. Potongannya longgar, sopan, dan dihiasi sulaman benang emas.',
          fittedPraise: 'Anggun sekali! Baju Kurung Basiba sangat pas di badanmu.',
          wrongZoneHint: 'Yuk coba lagi! Baju Kurung Basiba dipakai di bagian badan karaktermu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Penamaan Baju Kurung Basiba sebagai busana khas perempuan Minangkabau.',
        },
        {
          id: 'salempang_minang',
          name: 'Salempang Songket',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Badan',
          audioId: 's03_attire_putri_salempang',
          introText:
            'Ini Salempang Songket yang disampirkan di bahu pada bagian badan. Selendang ini melambangkan kasih sayang Bundo Kanduang.',
          fittedPraise: 'Cantik sekali! Salempang songket memperindah busanamu.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Salempang Songket disampirkan di bahu bagian badan.',
        },
        {
          id: 'songket_minang',
          name: 'Songket Minang',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's03_attire_putri_songket',
          introText:
            'Terakhir, ini Kain Songket tenun Minangkabau yang dililitkan di pinggang. Motif emasnya ditenun rapi oleh perajin Ranah Minang.',
          fittedPraise: 'Lengkap sudah busana Bundo Kanduang! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir tepat! Kain Songket Minang dililitkan di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'tingkuluak_tanduk_hijab',
          name: 'Tingkuluak di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Hijab)',
          audioId: 's03_attire_hijab_tingkuluak',
          introText:
            'Ini Tingkuluak Tanduk yang dipasang rapi di atas hijab di bagian kepala. Hijabmu tetap tertutup sopan dan tampak anggun seperti atap Gonjong.',
          fittedPraise: 'Rancak bana! Hijabmu sangat serasi dengan Tingkuluak Tanduk.',
          wrongZoneHint:
            'Belum pas, tidak apa-apa! Tingkuluak Tanduk dipasang di atas hijab di bagian kepala ya.',
        },
        {
          id: 'baju_kurung_basiba',
          name: 'Baju Kurung Basiba',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's03_attire_hijab_basiba',
          introText:
            'Ini Baju Kurung Basiba berlengan panjang untuk bagian badan. Potongannya longgar, sopan, dan dihiasi sulaman benang emas.',
          fittedPraise: 'Anggun sekali! Baju Kurung Basiba sangat pas di badanmu.',
          wrongZoneHint: 'Yuk coba lagi! Baju Kurung Basiba dipakai di bagian badan karaktermu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Penamaan Baju Kurung Basiba sebagai busana khas perempuan Minangkabau.',
        },
        {
          id: 'salempang_minang',
          name: 'Salempang Songket',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Badan',
          audioId: 's03_attire_hijab_salempang',
          introText:
            'Ini Salempang Songket yang disampirkan di bahu pada bagian badan. Selendang ini melambangkan kasih sayang Bundo Kanduang.',
          fittedPraise: 'Cantik sekali! Salempang songket memperindah busanamu.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Salempang Songket disampirkan di bahu bagian badan.',
        },
        {
          id: 'songket_minang',
          name: 'Songket Minang',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's03_attire_hijab_songket',
          introText:
            'Terakhir, ini Kain Songket tenun Minangkabau yang dililitkan di pinggang. Motif emasnya ditenun rapi oleh perajin Ranah Minang.',
          fittedPraise: 'Lengkap sudah busana Bundo Kanduang! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir tepat! Kain Songket Minang dililitkan di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 4 — MELAYU PALEMBANG (AESAN GEDE & SONGKET)
  // =========================================================================
  palembang_aesan_gede: {
    id: 'palembang_aesan_gede',
    stageLevel: 4,
    collectionName: 'Pakaian Adat Palembang (Aesan Gede & Songket)',
    variantNames: {
      putra: 'Aesan Gede & Tanjak Songket (Putra)',
      putri: 'Aesan Gede & Songket Palembang (Putri)',
      hijab: 'Aesan Gede & Songket Berhijab',
    },
    province: 'Sumatra Selatan',
    tribeName: 'Suku Melayu Palembang',
    shortDescription:
      'Busana kebesaran khas Palembang berwarna merah marun dan keemasan dengan tenun Songket benang emas yang megah dan sopan.',
    accentHex: '#B91C1C',
    mirrorAudioPrefix: 's04_mirror_praise',
    mirrorPraise: {
      putra:
        'Gagah nian! Megah sekali kamu memakai Tanjak dan Songket Palembang! Busana ini sudah tersimpan di Lemari Nusantara milikmu.',
      putri:
        'Cantik dan anggun sekali kamu memakai Aesan Gede dan Songket Palembang! Busana ini sudah tersimpan di Lemari Nusantara milikmu.',
      hijab:
        'Serasi dan anggun sekali Aesan Gede dengan hijabmu! Busana Songket Palembang ini sudah tersimpan di Lemari Nusantara milikmu.',
    },
    partsByStyle: {
      putra: [
        {
          id: 'tanjak_palembang',
          name: 'Tanjak Palembang',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's04_attire_putra_tanjak',
          introText:
            'Ini Tanjak Palembang dari kain songket merah-emas untuk bagian kepala. Tanjak melambangkan kehormatan dan kebanggaan Melayu Palembang.',
          fittedPraise: 'Gagah sekali! Tanjak songket terpasang mantap di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Tanjak Palembang dipasang di bagian kepala ya.',
        },
        {
          id: 'baju_beludru_palembang',
          name: 'Baju Beludru Merah Emas',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's04_attire_putra_baju',
          introText:
            'Ini Baju Beludru berlengan panjang warna merah-emas untuk bagian badan. Sulaman emasnya menjadi ciri khas busana adat Palembang.',
          fittedPraise: 'Rapi sekali! Kilau emas di baju beludru tampak sangat megah.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Beludru Palembang dipakai di bagian badan karaktermu.',
        },
        {
          id: 'songket_palembang',
          name: 'Kain Songket Palembang',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's04_attire_putra_songket',
          introText:
            'Ini Kain Songket Palembang yang dililitkan di pinggang. Kain tenun benang emas ini dibuat dengan ketekunan tinggi oleh penenun Palembang.',
          fittedPraise: 'Indah sekali! Kain Songket Palembang terpasang sangat rapi.',
          wrongZoneHint: 'Hampir pas! Kain Songket Palembang dililitkan di bagian pinggang ya.',
        },
        {
          id: 'selempang_pending_palembang',
          name: 'Pending Emas',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's04_attire_putra_pending',
          introText:
            'Terakhir, ini ikat pinggang Pending emas untuk bagian pinggang. Pending menjaga kain songket tetap rapi dan berkilau.',
          fittedPraise: 'Lengkap sudah busana kebesaran Palembang! Ayo lihat dirimu di cermin besar.',
          wrongZoneHint: 'Coba arahkan ke pinggang ya! Pending emas dipakai di bagian pinggang.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Penamaan dan kelengkapan hiasan Pending pada versi busana pelajar Aesan Gede.',
        },
      ],
      putri: [
        {
          id: 'mahkota_aesan_gede',
          name: 'Mahkota Aesan Gede',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's04_attire_putri_mahkota',
          introText:
            'Ini Mahkota Aesan Gede berwarna emas untuk bagian kepala. Hiasan berkilau ini menjadi simbol keanggunan budaya Palembang.',
          fittedPraise: 'Cantik sekali! Mahkota Aesan Gede tampak berkilau anggun.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Mahkota Aesan Gede dipasang di bagian kepala ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Istilah mahkota Karsuhun / Bungo Cempako pada tata rias Aesan Gede Palembang.',
        },
        {
          id: 'baju_beludru_palembang',
          name: 'Baju Kurung Beludru',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's04_attire_putri_baju',
          introText:
            'Ini Baju Kurung Beludru berlengan panjang untuk bagian badan. Potongannya sopan dengan hiasan benang emas yang menawan.',
          fittedPraise: 'Rapi sekali! Baju Kurung Beludru sangat cocok untukmu.',
          wrongZoneHint: 'Yuk coba lagi! Baju Kurung Beludru dipakai di bagian badan karaktermu.',
        },
        {
          id: 'teratai_emas_palembang',
          name: 'Teratai Emas Bahu',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Dada',
          audioId: 's04_attire_putri_teratai',
          introText:
            'Ini hiasan Teratai Emas yang melingkar di bahu pada bagian badan. Ornamen emas ini memperindah busana Aesan Gede.',
          fittedPraise: 'Indah sekali! Teratai Emas berkilau serasi di bahumu.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Teratai Emas dipasang di bahu bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Penamaan penutup bahu Teratai Dada pada busana Aesan Gede Palembang.',
        },
        {
          id: 'songket_palembang',
          name: 'Kain Songket Palembang',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's04_attire_putri_songket',
          introText:
            'Terakhir, ini Kain Songket Palembang yang dililitkan di pinggang. Kain tenun benang emas ini dibuat dengan ketekunan tinggi oleh penenun Palembang.',
          fittedPraise: 'Lengkap sudah busana Aesan Gede & Songket! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Songket Palembang dililitkan di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'mahkota_aesan_gede_hijab',
          name: 'Mahkota di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Hijab)',
          audioId: 's04_attire_hijab_mahkota',
          introText:
            'Ini Mahkota Aesan Gede yang dipasang rapi di atas hijab di bagian kepala. Hijabmu tetap terjaga sopan dan berkilau indah.',
          fittedPraise: 'Anggun sekali! Hijabmu tampak sangat serasi dengan Mahkota Aesan Gede.',
          wrongZoneHint:
            'Belum pas, tidak apa-apa! Mahkota Aesan Gede dipasang rapi di atas hijab di bagian kepala ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Adaptasi rapi Mahkota Aesan Gede di atas hijab untuk pelajar SD-SMP.',
        },
        {
          id: 'baju_beludru_palembang',
          name: 'Baju Kurung Beludru',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's04_attire_hijab_baju',
          introText:
            'Ini Baju Kurung Beludru berlengan panjang untuk bagian badan. Potongannya sopan dengan hiasan benang emas yang menawan.',
          fittedPraise: 'Rapi sekali! Baju Kurung Beludru sangat cocok untukmu.',
          wrongZoneHint: 'Yuk coba lagi! Baju Kurung Beludru dipakai di bagian badan karaktermu.',
        },
        {
          id: 'teratai_emas_palembang',
          name: 'Teratai Emas Bahu',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Dada',
          audioId: 's04_attire_hijab_teratai',
          introText:
            'Ini hiasan Teratai Emas yang melingkar di bahu pada bagian badan. Ornamen emas ini memperindah busana Aesan Gede.',
          fittedPraise: 'Indah sekali! Teratai Emas berkilau serasi di bahumu.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Teratai Emas dipasang di bahu bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Penamaan penutup bahu Teratai Dada pada busana Aesan Gede Palembang.',
        },
        {
          id: 'songket_palembang',
          name: 'Kain Songket Palembang',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's04_attire_hijab_songket',
          introText:
            'Terakhir, ini Kain Songket Palembang yang dililitkan di pinggang. Kain tenun benang emas ini dibuat dengan ketekunan tinggi oleh penenun Palembang.',
          fittedPraise: 'Lengkap sudah busana Aesan Gede & Songket! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Songket Palembang dililitkan di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 5A — BETAWI (BAJU SADARIAH & KEBAYA ENCIM) — MPOK RINA
  // =========================================================================
  betawi_kebaya_encim: {
    id: 'betawi_kebaya_encim',
    stageLevel: 5,
    collectionName: 'Pakaian Adat Betawi (Sadariah & Kebaya Encim)',
    variantNames: {
      putra: 'Baju Sadariah & Peci Betawi (Putra)',
      putri: 'Kebaya Encim Betawi (Putri)',
      hijab: 'Kebaya Encim Betawi Berhijab',
    },
    province: 'DKI Jakarta',
    tribeName: 'Suku Betawi',
    shortDescription:
      'Busana khas Betawi yang sopan dan ceria: Baju Sadariah dengan sarung cukin untuk putra, serta Kebaya Encim bersulam cerah untuk putri.',
    accentHex: '#F43F5E',
    guideSpeakerName: 'Mpok Rina',
    mirrorAudioPrefix: 's05_betawi_mirror_praise',
    mirrorPraise: {
      putra:
        'Cakep bener! Kamu gagah dan rapi memakai Baju Sadariah dan Peci Betawi. Busana khas Betawi ini sudah tersimpan di Lemari Nusantara!',
      putri:
        'Anggun bener! Kamu cantik dan rapi memakai Kebaya Encim Betawi. Busana khas Betawi ini sudah tersimpan di Lemari Nusantara!',
      hijab:
        'Anggun dan serasi sekali! Kamu rapi memakai Kebaya Encim Betawi dengan hijab yang sopan. Busana Betawi ini sudah tersimpan di Lemari Nusantara!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'peci_betawi',
          name: 'Peci Hitam Betawi',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's05_betawi_putra_peci',
          introText:
            'Ini Peci Hitam yang sering dipakai kaum pria Betawi bersama Baju Sadariah. Pasang di bagian kepala supaya makin rapi.',
          fittedPraise: 'Mantap! Peci Betawi terlihat rapi sekali di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Peci dipakai di bagian kepala ya.',
        },
        {
          id: 'baju_sadariah_betawi',
          name: 'Baju Sadariah Putih',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's05_betawi_putra_sadariah',
          introText:
            'Ini Baju Sadariah, baju koko lengan panjang berwarna cerah yang menjadi busana khas pria Betawi. Pasang di bagian badan.',
          fittedPraise: 'Rapi sekali! Baju Sadariah pas membalut badanmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Sadariah dipakai di bagian badan.',
        },
        {
          id: 'sarung_cukin_betawi',
          name: 'Kain Sarung & Cukin Betawi',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's05_betawi_putra_sarung',
          introText:
            'Terakhir, ini Kain Sarung dan cukin khas Betawi untuk bagian pinggang. Motif kotak-kotak atau batiknya memberi kesan hangat dan ramah.',
          fittedPraise: 'Keren sekali! Busana Betawi kamu sudah lengkap, ayo berkaca di cermin!',
          wrongZoneHint: 'Hampir pas! Kain sarung Betawi dipasang di bagian pinggang ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Istilah cukin atau sarung selempang pada setelan harian Baju Sadariah Betawi.',
        },
      ],
      putri: [
        {
          id: 'hiasan_rambut_betawi',
          name: 'Hiasan Rambut & Selendang Kepala Betawi',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's05_betawi_putri_kepala',
          introText:
            'Ini hiasan sanggul kecil yang rapi untuk melengkapi Kebaya Encim Betawi. Pasang di bagian kepala ya.',
          fittedPraise: 'Manis dan rapi sekali hiasan kepalamu!',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan ini dipasang di bagian kepala.',
        },
        {
          id: 'kebaya_encim_betawi',
          name: 'Kebaya Encim Bersulam',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's05_betawi_putri_kebaya',
          introText:
            'Ini Kebaya Encim Betawi berwarna cerah dengan bordir bunga di tepinya. Pasang di bagian badan karaktermu.',
          fittedPraise: 'Anggun sekali! Bordir Kebaya Encim terlihat indah di badanmu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Kebaya Encim dipakai di bagian badan ya.',
        },
        {
          id: 'kain_batik_betawi',
          name: 'Kain Batik Betawi',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's05_betawi_putri_kain',
          introText:
            'Terakhir, ini Kain Batik Betawi bermotif cerah untuk bagian pinggang. Paduan ini adalah kebanggaan masyarakat Betawi.',
          fittedPraise: 'Cantik dan lengkap sekali busana Betawimu! Ayo berkaca di cermin.',
          wrongZoneHint: 'Yuk coba ke pinggang! Kain Batik Betawi dililitkan di bagian pinggang.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_betawi',
          name: 'Selendang & Hiasan Hijab Betawi',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's05_betawi_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi! Kita tambahkan hiasan kecil serasi di atas hijab untuk melengkapi Kebaya Encim Betawi.',
          fittedPraise: 'Serasi dan sopan sekali! Hiasannya manis di atas hijabmu.',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'kebaya_encim_betawi',
          name: 'Kebaya Encim Lengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's05_betawi_hijab_kebaya',
          introText:
            'Ini Kebaya Encim berlengan panjang dengan bordir bunga khas Betawi. Pasang di bagian badan karaktermu.',
          fittedPraise: 'Indah dan rapi sekali Kebaya Encim Betawi di badanmu!',
          wrongZoneHint: 'Yuk arahkan ke badan! Kebaya Encim dipakai di bagian badan.',
        },
        {
          id: 'kain_batik_betawi',
          name: 'Kain Batik Betawi',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's05_betawi_hijab_kain',
          introText:
            'Terakhir, ini Kain Batik Betawi untuk bagian pinggang. Warnanya cerah dan memadukan budaya pesisir Jakarta.',
          fittedPraise: 'Lengkap sudah busana Kebaya Encim Betawi berhijab! Ayo berkaca di cermin.',
          wrongZoneHint: 'Hampir pas! Kain Batik Betawi dipasang di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 5B — SUNDA (BAJU PANGSI & KEBAYA SUNDA) — TEH NENG
  // =========================================================================
  sunda_kebaya_pangsi: {
    id: 'sunda_kebaya_pangsi',
    stageLevel: 5,
    collectionName: 'Pakaian Adat Sunda (Pangsi & Kebaya Sunda)',
    variantNames: {
      putra: 'Baju Pangsi & Iket Sunda (Putra)',
      putri: 'Kebaya Sunda & Kain Batik (Putri)',
      hijab: 'Kebaya Sunda Berhijab',
    },
    province: 'Jawa Barat',
    tribeName: 'Suku Sunda',
    shortDescription:
      'Busana khas Suku Sunda yang bersahaja dan anggun: Baju Pangsi dengan Iket kepala untuk putra, serta Kebaya Sunda lembut untuk putri.',
    accentHex: '#10B981',
    guideSpeakerName: 'Teh Neng',
    mirrorAudioPrefix: 's05_sunda_mirror_praise',
    mirrorPraise: {
      putra:
        'Sae pisan! Kamu terlihat gagah dan bersahaja memakai Baju Pangsi dan Iket Sunda. Busana Sunda ini juga tersimpan di Lemari Nusantara!',
      putri:
        'Geulis pisan! Kamu anggun sekali memakai Kebaya Sunda dan kain batik. Busana Sunda ini juga tersimpan di Lemari Nusantara!',
      hijab:
        'Sae dan anggun sekali! Kamu rapi memakai Kebaya Sunda dengan hijab yang terjaga. Busana Sunda ini juga tersimpan di Lemari Nusantara!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'iket_sunda',
          name: 'Iket Kepala Sunda',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's05_sunda_putra_iket',
          introText:
            'Ini Iket Sunda, kain ikat kepala tradisional dari Jawa Barat. Pasang di bagian kepala karaktermu ya.',
          fittedPraise: 'Rapi pisan! Iket Sunda pas sekali di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Iket Sunda itu penutup kepala, pasang di kepala ya.',
        },
        {
          id: 'baju_pangsi_sunda',
          name: 'Baju Pangsi Sunda',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's05_sunda_putra_pangsi',
          introText:
            'Ini Baju Pangsi berwarna gelap yang nyaman dan sopan khas pria Sunda. Pasang di bagian badan ya.',
          fittedPraise: 'Gagah dan nyaman sekali Baju Pangsi Sunda di badanmu!',
          wrongZoneHint: 'Yuk coba arahkan ke badan! Baju Pangsi dipakai di bagian badan.',
        },
        {
          id: 'sabuk_sarung_sunda',
          name: 'Kain Sarung & Sabuk Sunda',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's05_sunda_putra_sarung',
          introText:
            'Terakhir, ini kain sarung batik Sunda yang dililit rapi di pinggang sebagai pelengkap Baju Pangsi.',
          fittedPraise: 'Lengkap sudah busana Sundamu! Ayo lihat pantulanmu di cermin.',
          wrongZoneHint: 'Hampir tepat! Kain sarung ini dililitkan di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'hiasan_sanggul_sunda',
          name: 'Hiasan Rambut Melati Sunda',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's05_sunda_putri_kepala',
          introText:
            'Ini hiasan sanggul berhiaskan bunga melati putih yang lembut khas Sunda. Pasang di bagian kepala ya.',
          fittedPraise: 'Manis dan rapi sekali hiasan melati di kepalamu!',
          wrongZoneHint: 'Coba pasang di bagian kepala ya!',
        },
        {
          id: 'kebaya_sunda',
          name: 'Kebaya Sunda Lembut',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's05_sunda_putri_kebaya',
          introText:
            'Ini Kebaya Sunda berwarna lembut yang anggun dan ramah. Berbeda dengan Kebaya Encim Betawi, potongannya sederhana dan halus. Pasang di badan.',
          fittedPraise: 'Anggun sekali! Kebaya Sunda terlihat cocok di badanmu.',
          wrongZoneHint: 'Belum tepat! Kebaya Sunda dipakai di bagian badan karaktermu.',
        },
        {
          id: 'kain_batik_sunda',
          name: 'Kain Batik Priangan Sunda',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's05_sunda_putri_kain',
          introText:
            'Terakhir, ini Kain Batik khas Jawa Barat untuk bagian pinggang. Motif flora lembutnya mencerminkan alam pegunungan Sunda.',
          fittedPraise: 'Lengkap dan anggun sekali busana Sundamu! Ayo berkaca di cermin.',
          wrongZoneHint: 'Yuk coba ke pinggang! Kain batik ini dipakai di bagian pinggang.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_sunda',
          name: 'Hiasan Melati Hijab Sunda',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's05_sunda_hijab_kepala',
          introText:
            'Hijabmu tetap tertutup rapi! Kita pasang hiasan melati kecil di atas hijab agar serasi dengan Kebaya Sunda.',
          fittedPraise: 'Lembut dan serasi sekali di atas hijabmu!',
          wrongZoneHint: 'Coba arahkan ke bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'kebaya_sunda',
          name: 'Kebaya Sunda Lengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's05_sunda_hijab_kebaya',
          introText:
            'Ini Kebaya Sunda berlengan panjang berwarna lembut dan sopan. Pasang di bagian badan karaktermu ya.',
          fittedPraise: 'Anggun sekali! Kebaya Sunda pas sekali di badanmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Kebaya Sunda dipakai di bagian badan.',
        },
        {
          id: 'kain_batik_sunda',
          name: 'Kain Batik Priangan Sunda',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's05_sunda_hijab_kain',
          introText:
            'Terakhir, ini Kain Batik Sunda yang dililitkan di pinggang. Paduan ini berbeda dengan Betawi dan menjadi ciri khas Jawa Barat.',
          fittedPraise: 'Lengkap sudah busana Kebaya Sunda berhijab! Ayo berkaca di cermin.',
          wrongZoneHint: 'Hampir pas! Kain batik Sunda dipasang di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 6 — JAWA YOGYAKARTA (SURJAN / BESKAP & KEBAYA BATIK) — IBU SEKAR
  // =========================================================================
  jawa_surjan_kebaya: {
    id: 'jawa_surjan_kebaya',
    stageLevel: 6,
    collectionName: 'Pakaian Adat Jawa (Surjan, Beskap & Kebaya Batik)',
    variantNames: {
      putra: 'Surjan Lurik, Blangkon & Jarik Batik (Putra)',
      putri: 'Kebaya Batik Jawa & Jarik (Putri)',
      hijab: 'Kebaya Batik Jawa Berhijab',
    },
    province: 'DI Yogyakarta & Jawa Tengah',
    tribeName: 'Suku Jawa',
    shortDescription:
      'Busana tradisional Jawa yang santun dan penuh makna: Surjan lurik serta Blangkon untuk putra, Kebaya dan Kain Jarik Batik untuk putri.',
    accentHex: '#D97706',
    guideSpeakerName: 'Ibu Sekar',
    mirrorAudioPrefix: 's06_mirror_praise',
    mirrorPraise: {
      putra:
        'Wah, gagah dan santun sekali kamu memakai Surjan Lurik, Blangkon, dan Jarik Batik Jawa! Busana ini sudah tersimpan di Lemari Nusantara.',
      putri:
        'Wah, anggun dan bersahaja sekali kamu memakai Kebaya dan Jarik Batik Jawa! Busana ini sudah tersimpan di Lemari Nusantara.',
      hijab:
        'Wah, anggun dan serasi sekali kamu memakai Kebaya Batik Jawa dengan hijab rapi! Busana ini sudah tersimpan di Lemari Nusantara.',
    },
    partsByStyle: {
      putra: [
        {
          id: 'blangkon_jawa',
          name: 'Blangkon Yogyakarta',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's06_attire_putra_blangkon',
          introText:
            'Ini Blangkon, tutup kepala tradisional Jawa yang terbuat dari kain batik lipat. Pasang di bagian kepala ya.',
          fittedPraise: 'Rapi sekali! Blangkon Yogyakarta pas di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Blangkon dipakai di bagian kepala ya.',
        },
        {
          id: 'baju_surjan_jawa',
          name: 'Baju Surjan Lurik',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's06_attire_putra_surjan',
          introText:
            'Ini Baju Surjan bermotif garis lurik khas Yogyakarta yang melambangkan kesederhanaan dan keteguhan. Pasang di bagian badan.',
          fittedPraise: 'Gagah dan santun sekali Baju Surjan di badanmu!',
          wrongZoneHint: 'Yuk coba arahkan ke badan! Baju Surjan dipakai di bagian badan.',
        },
        {
          id: 'jarik_batik_jawa',
          name: 'Kain Jarik Batik Jawa',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's06_attire_putra_jarik',
          introText:
            'Ini Kain Jarik Batik bermotif klasik cokelat sogan yang dililitkan di pinggang. Pasang di bagian pinggang ya.',
          fittedPraise: 'Pas sekali! Kain Jarik Batik terlihat sangat rapi.',
          wrongZoneHint: 'Coba arahkan ke pinggang ya! Kain Jarik dipakai di bagian pinggang.',
        },
        {
          id: 'keris_jawa_tersarung',
          name: 'Keris Tersarung (Hiasan Adat)',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's06_attire_putra_keris',
          introText:
            'Terakhir, ini Keris yang tersarung rapi sebagai kelengkapan adat di pinggang. Dalam busana Jawa, keris melambangkan kebijaksanaan.',
          fittedPraise: 'Lengkap sudah busana Jawa milikmu! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Keris tersarung diselipkan di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'sanggul_melati_jawa',
          name: 'Hiasan Rambut & Melati Jawa',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's06_attire_putri_kepala',
          introText:
            'Ini hiasan sanggul kecil dengan ronce melati khas busana Jawa. Pasang di bagian kepala ya.',
          fittedPraise: 'Anggun sekali hiasan melati di kepalamu!',
          wrongZoneHint: 'Belum tepat! Hiasan kepala dipasang di bagian kepala ya.',
        },
        {
          id: 'kebaya_batik_jawa',
          name: 'Kebaya Jawa Klasik',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's06_attire_putri_kebaya',
          introText:
            'Ini Kebaya Jawa berlengan panjang yang sopan dan anggun. Pasang di bagian badan karaktermu ya.',
          fittedPraise: 'Rapi dan anggun sekali Kebaya Jawa di badanmu!',
          wrongZoneHint: 'Yuk coba arahkan ke badan! Kebaya dipakai di bagian badan.',
        },
        {
          id: 'selendang_batik_jawa',
          name: 'Selendang Batik Bahu',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Badan',
          audioId: 's06_attire_putri_selendang',
          introText:
            'Ini Selendang Batik yang disampirkan lembut di bahu bagian badan sebagai pelengkap Kebaya Jawa.',
          fittedPraise: 'Cantik sekali! Selendang Batik menambah keanggunan busanamu.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Selendang disampirkan di bahu bagian badan.',
        },
        {
          id: 'jarik_batik_jawa',
          name: 'Kain Jarik Batik Jawa',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's06_attire_putri_jarik',
          introText:
            'Terakhir, ini Kain Jarik Batik berwarna cokelat sogan yang dililit rapi di pinggang.',
          fittedPraise: 'Lengkap sudah busana Kebaya Batik Jawa! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Jarik Batik dipasang di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_jawa',
          name: 'Hiasan Melati di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's06_attire_hijab_kepala',
          introText:
            'Hijabmu tetap tertutup dengan sopan! Kita tambahkan hiasan melati kecil di atas hijab agar serasi dengan Kebaya Jawa.',
          fittedPraise: 'Sopan dan manis sekali hiasan melati di atas hijabmu!',
          wrongZoneHint: 'Coba arahkan ke bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'kebaya_batik_jawa',
          name: 'Kebaya Jawa Lengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's06_attire_hijab_kebaya',
          introText:
            'Ini Kebaya Jawa berlengan panjang yang lembut dan sopan untuk bagian badan.',
          fittedPraise: 'Anggun sekali Kebaya Jawa di badanmu!',
          wrongZoneHint: 'Yuk coba arahkan ke badan! Kebaya dipakai di bagian badan.',
        },
        {
          id: 'selendang_batik_jawa',
          name: 'Selendang Batik Bahu',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Badan',
          audioId: 's06_attire_hijab_selendang',
          introText:
            'Ini Selendang Batik yang disampirkan di bahu pada bagian badan agar serasi dengan kain jarikmu.',
          fittedPraise: 'Serasi sekali! Selendang Batik terlihat sangat indah.',
          wrongZoneHint: 'Coba arahkan ke badan ya! Selendang dipasang di bahu bagian badan.',
        },
        {
          id: 'jarik_batik_jawa',
          name: 'Kain Jarik Batik Jawa',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's06_attire_hijab_jarik',
          introText:
            'Terakhir, ini Kain Jarik Batik bermotif klasik Yogyakarta untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Kebaya Batik Jawa berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Jarik Batik dililitkan di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 7 — MADURA (PESA'AN & KEBAYA RANCONGAN) — CAK HENDRO
  // =========================================================================
  madura_pesaan_rancongan: {
    id: 'madura_pesaan_rancongan',
    stageLevel: 7,
    collectionName: "Pakaian Adat Madura (Pesa'an & Kebaya Rancongan)",
    variantNames: {
      putra: "Baju Pesa'an & Odheng Madura (Putra)",
      putri: 'Kebaya Rancongan & Batik Madura (Putri)',
      hijab: 'Kebaya Rancongan Madura Berhijab',
    },
    province: 'Jawa Timur (Pulau Madura)',
    tribeName: 'Suku Madura',
    shortDescription:
      "Busana khas Suku Madura yang tegas dan berani: Baju Pesa'an hitam dengan kaus garis merah-putih dan Odheng untuk putra, serta Kebaya Rancongan dan Batik Madura cerah untuk putri.",
    accentHex: '#DC2626',
    guideSpeakerName: 'Cak Hendro',
    mirrorAudioPrefix: 's07_mirror_praise',
    mirrorPraise: {
      putra:
        "Mantap sekali, Rek! Kamu terlihat gagah dan berani memakai Baju Pesa'an dan Odheng Madura. Busana ini sudah tersimpan di Lemari Nusantara!",
      putri:
        'Anggun dan cerah sekali! Kamu rapi memakai Kebaya Rancongan dan Batik Madura. Busana ini sudah tersimpan di Lemari Nusantara!',
      hijab:
        'Anggun dan serasi sekali! Kamu rapi memakai Kebaya Rancongan Madura dengan hijab yang terjaga. Busana ini sudah tersimpan di Lemari Nusantara!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'odheng_madura',
          name: 'Odheng Kepala Madura',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's07_attire_putra_odheng',
          introText:
            'Ini Odheng, ikat kepala tradisional khas pria Madura yang dibuat dari kain batik bermotif tegas. Pasang di bagian kepala ya.',
          fittedPraise: 'Gagah sekali! Odheng Madura pas di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Odheng adalah ikat kepala, pasang di kepala ya.',
        },
        {
          id: 'baju_pesaan_madura',
          name: "Baju Pesa'an & Kaus Garis Merah-Putih",
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's07_attire_putra_pesaan',
          introText:
            "Ini Baju Pesa'an hitam longgar dengan dalaman kaus garis merah-putih khas Madura. Warna tegasnya melambangkan keberanian dan keteguhan hati.",
          fittedPraise: "Keren sekali! Baju Pesa'an Madura terlihat gagah di badanmu.",
          wrongZoneHint: "Yuk coba arahkan ke badan! Baju Pesa'an dipakai di bagian badan.",
        },
        {
          id: 'sarung_gomboran_madura',
          name: 'Celana Gomboran & Sarung Madura',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's07_attire_putra_sarung',
          introText:
            'Terakhir, ini sarung dan celana longgar khas Madura untuk bagian pinggang. Modelnya nyaman untuk bergerak lincah.',
          fittedPraise: "Lengkap sudah busana Pesa'an Madura! Ayo berkaca di cermin besar.",
          wrongZoneHint: 'Hampir pas! Sarung dan celana adat Madura dipasang di bagian pinggang ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: "Penamaan celana longgar Gomboran sebagai pasangan Baju Pesa'an Madura.",
        },
      ],
      putri: [
        {
          id: 'hiasan_rambut_madura',
          name: 'Hiasan Rambut Adat Madura',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's07_attire_putri_kepala',
          introText:
            'Ini hiasan sanggul rapi beraksen emas khas busana putri Madura. Pasang di bagian kepala ya.',
          fittedPraise: 'Cantik dan rapi sekali hiasan di kepalamu!',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan ini dipasang di bagian kepala.',
        },
        {
          id: 'kebaya_rancongan_madura',
          name: 'Kebaya Rancongan Madura',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's07_attire_putri_kebaya',
          introText:
            'Ini Kebaya Rancongan berwarna cerah yang merupakan busana tradisional perempuan Madura. Pasang di bagian badan ya.',
          fittedPraise: 'Anggun sekali Kebaya Rancongan di badanmu!',
          wrongZoneHint: 'Yuk coba arahkan ke badan! Kebaya Rancongan dipakai di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Detail bentuk potongan Kebaya Rancongan khas perempuan Madura.',
        },
        {
          id: 'kain_batik_madura',
          name: 'Kain Batik Madura Cerah',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's07_attire_putri_kain',
          introText:
            'Terakhir, ini Kain Batik Madura yang terkenal dengan warna merah, kuning, atau biru yang berani dan tegas. Pasang di pinggang ya.',
          fittedPraise: 'Lengkap dan indah sekali busana Madura milikmu! Ayo berkaca di cermin.',
          wrongZoneHint: 'Hampir pas! Kain Batik Madura dililitkan di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_madura',
          name: 'Hiasan Emas di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's07_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi! Kita pasang hiasan emas kecil di atas hijab agar serasi dengan Kebaya Rancongan Madura.',
          fittedPraise: 'Serasi dan anggun sekali di atas hijabmu!',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'kebaya_rancongan_madura',
          name: 'Kebaya Rancongan Lengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's07_attire_hijab_kebaya',
          introText:
            'Ini Kebaya Rancongan berlengan panjang berwarna cerah khas Suku Madura. Pasang di bagian badan ya.',
          fittedPraise: 'Indah dan rapi sekali Kebaya Rancongan di badanmu!',
          wrongZoneHint: 'Yuk arahkan ke badan! Kebaya Rancongan dipakai di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Detail bentuk potongan Kebaya Rancongan khas perempuan Madura.',
        },
        {
          id: 'kain_batik_madura',
          name: 'Kain Batik Madura Cerah',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's07_attire_hijab_kain',
          introText:
            'Terakhir, ini Kain Batik Madura bermotif tegas untuk bagian pinggang. Batik Madura adalah kebanggaan pengrajin Pulau Madura.',
          fittedPraise: 'Lengkap sudah busana Madura berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Batik Madura dililitkan di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 8 — BALI (UDENG, KEBAYA BALI, KAMEN & SELENDANG) — NI LUH AYU
  // =========================================================================
  bali_kebaya_udeng: {
    id: 'bali_kebaya_udeng',
    stageLevel: 8,
    collectionName: 'Pakaian Adat Bali (Udeng, Kebaya Bali & Kamen)',
    variantNames: {
      putra: 'Udeng, Baju Safari & Kamen Saput Bali (Putra)',
      putri: 'Kebaya Bali, Selendang & Kamen (Putri)',
      hijab: 'Kebaya Bali & Kamen Berhijab',
    },
    province: 'Bali',
    tribeName: 'Suku Bali',
    shortDescription:
      'Busana adat Bali yang rapi dan sopan: Udeng, baju safari, dan kain kamen serta saput untuk putra; Kebaya Bali, selendang pinggang, dan kain kamen untuk putri.',
    accentHex: '#F59E0B',
    guideSpeakerName: 'Ni Luh Ayu',
    mirrorAudioPrefix: 's08_mirror_praise',
    mirrorPraise: {
      putra:
        'Becik pisan! Gagah dan rapi sekali kamu mengenakan Udeng dan Kain Kamen Bali. Busana adat Bali ini sudah tersimpan di Lemari Nusantara milikmu!',
      putri:
        'Jegeg dan anggun sekali kamu memakai Kebaya Bali dengan selendang pinggang dan kamen! Busana adat Bali ini sudah tersimpan di Lemari Nusantara milikmu!',
      hijab:
        'Rapi dan anggun sekali! Kebaya Bali, selendang, dan kamen sangat serasi dengan hijabmu. Busana adat Bali ini sudah tersimpan di Lemari Nusantara milikmu!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'udeng_bali',
          name: 'Udeng Bali',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's08_attire_putra_udeng',
          introText:
            'Ini Udeng, ikat kepala khas pria Bali yang melambangkan fokus pikiran yang tenang dan sopan. Pasang di bagian kepala ya.',
          fittedPraise: 'Rapi sekali! Udeng Bali terpasang gagah di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Udeng adalah ikat kepala khas Bali, coba pasang di kepala ya.',
        },
        {
          id: 'baju_safari_bali',
          name: 'Baju Safari / Kemeja Adat Bali',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's08_attire_putra_baju',
          introText:
            'Ini baju safari putih bersih yang biasa dipakai pria Bali saat acara adat atau berkunjung ke pura dengan sopan. Pasang di bagian badan.',
          fittedPraise: 'Bersih dan rapi! Baju adat Bali sangat cocok untukmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju safari adat Bali dipakai di bagian badan.',
        },
        {
          id: 'kamen_saput_bali',
          name: 'Kain Kamen & Saput Bali',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's08_attire_putra_kamen',
          introText:
            'Terakhir, ini Kain Kamen dan Saput bermotif tradisional Bali yang dililitkan rapi di pinggang. Kain ini penting saat berkunjung ke tempat adat di Bali.',
          fittedPraise: 'Lengkap sudah busana adat Balimu! Ayo lihat penampilanmu di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Kamen dan Saput dililitkan rapi di bagian pinggang ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Variasi pemakaian saput dan umpal untuk siswa putra pada busana adat madya Bali.',
        },
      ],
      putri: [
        {
          id: 'hiasan_kepala_bali',
          name: 'Hiasan Rambut Bunga Bali',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's08_attire_putri_kepala',
          introText:
            'Ini hiasan sanggul sederhana dengan bunga kamboja yang biasa melengkapi Kebaya Bali. Pasang di bagian kepala ya.',
          fittedPraise: 'Manis dan anggun sekali hiasan bunga Balimu!',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan bunga dipasang di bagian kepala.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Penamaan dan bentuk sederhana hiasan rambut bunga kamboja pada kebaya harian anak Bali.',
        },
        {
          id: 'kebaya_bali',
          name: 'Kebaya Bali Cerah',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's08_attire_putri_kebaya',
          introText:
            'Ini Kebaya Bali berlengan panjang yang sopan dan nyaman. Di Bali, kebaya sering dipadukan dengan selendang di pinggang.',
          fittedPraise: 'Anggun sekali! Kebaya Bali terlihat sangat rapi di badanmu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Kebaya Bali dipakai di bagian badan ya.',
        },
        {
          id: 'kamen_selendang_bali',
          name: 'Kain Kamen & Selendang Pinggang',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's08_attire_putri_kamen',
          introText:
            'Terakhir, ini Kain Kamen bermotif tradisional Bali beserta selendang pengikat di pinggang. Selendang pinggang adalah tanda kerapian dan rasa hormat.',
          fittedPraise: 'Lengkap sudah busana adat Balimu! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Yuk coba arahkan ke pinggang! Kain Kamen dan selendang dipasang di pinggang.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_bali',
          name: 'Hiasan Bunga Serasi di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's08_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga sopan! Kita sematkan hiasan bunga kecil khas Bali dengan rapi di sisi hijab pada bagian kepala.',
          fittedPraise: 'Serasi dan manis sekali hiasan kecil di atas hijabmu!',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Adaptasi ramah hijab untuk hiasan sederhana busana adat Bali pelajar.',
        },
        {
          id: 'kebaya_bali',
          name: 'Kebaya Bali Lengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's08_attire_hijab_kebaya',
          introText:
            'Ini Kebaya Bali berlengan panjang yang rapi dan sopan untuk bagian badan.',
          fittedPraise: 'Anggun sekali! Kebaya Bali tampak sangat serasi untukmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Kebaya Bali dipakai di bagian badan.',
        },
        {
          id: 'kamen_selendang_bali',
          name: 'Kain Kamen & Selendang Pinggang',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's08_attire_hijab_kamen',
          introText:
            'Terakhir, ini Kain Kamen dan selendang pinggang khas Bali untuk bagian pinggang. Saat mengunjungi tempat suci di Bali, kain dan selendang selalu dipakai dengan hormat.',
          fittedPraise: 'Lengkap sudah busana adat Bali berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Kamen dan selendang dililitkan di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 9 — SASAK, LOMBOK (PEGON, LAMBUNG & SONGKET SASAK) — BAIQ LESTARI
  // =========================================================================
  sasak_lambung_pegon: {
    id: 'sasak_lambung_pegon',
    stageLevel: 9,
    collectionName: 'Pakaian Adat Sasak Lombok (Pegon, Lambung & Songket)',
    variantNames: {
      putra: 'Baju Pegon, Sapuk & Songket Sasak (Putra)',
      putri: 'Baju Lambung & Kain Songket Sasak (Putri)',
      hijab: 'Baju Lambung & Songket Sasak Berhijab',
    },
    province: 'Nusa Tenggara Barat',
    tribeName: 'Suku Sasak',
    shortDescription:
      'Busana tradisional Suku Sasak di Pulau Lombok: Baju Pegon dengan ikat kepala Sapuk untuk putra, serta Baju Lambung hitam berhias tenun Songket Sasak untuk putri.',
    accentHex: '#10B981',
    guideSpeakerName: 'Lalu Pratama',
    mirrorAudioPrefix: 's09_mirror_praise',
    mirrorPraise: {
      putra:
        'Solah gati! Gagah dan berwibawa sekali kamu mengenakan Baju Pegon, Sapuk, dan Songket Sasak. Busana Suku Sasak ini sudah tersimpan di Lemari Nusantara!',
      putri:
        'Solah gati! Anggun sekali kamu memakai Baju Lambung dan tenun Songket khas Suku Sasak. Busana Suku Sasak ini sudah tersimpan di Lemari Nusantara!',
      hijab:
        'Solah dan serasi sekali! Baju Lambung dan Songket Sasak tampak sangat anggun dengan hijabmu. Busana Sasak ini sudah tersimpan di Lemari Nusantara!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'sapuk_sasak',
          name: 'Sapuk (Ikat Kepala Sasak)',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's09_attire_putra_sapuk',
          introText:
            'Ini Sapuk, ikat kepala khas pria Suku Sasak di Lombok yang dilipat rapi. Pasang di bagian kepala ya.',
          fittedPraise: 'Mantap! Sapuk Sasak terpasang gagah di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Sapuk adalah ikat kepala Suku Sasak, coba pasang di kepala ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Detail bentuk lipatan Sapuk khas pria Suku Sasak Lombok untuk anak pelajar.',
        },
        {
          id: 'baju_pegon_sasak',
          name: 'Baju Pegon Sasak',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's09_attire_putra_pegon',
          introText:
            'Ini Baju Pegon, jas adat berwarna gelap yang rapi milik pria Suku Sasak. Pasang di bagian badan karaktermu.',
          fittedPraise: 'Rapi sekali! Baju Pegon tampak sangat berwibawa di badanmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Pegon dipakai di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Detail potongan jas Pegon adat Sasak Lombok.',
        },
        {
          id: 'kain_songket_sasak',
          name: 'Kain Tenun Songket Sasak',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's09_attire_putra_songket',
          introText:
            'Terakhir, ini Kain Tenun Songket Sasak buatan penenun Lombok yang dililitkan di pinggang. Motif geometrisnya kaya warna dan dikerjakan dengan sabar.',
          fittedPraise: 'Lengkap sudah busana adat Sasakmu! Ayo lihat penampilanmu di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Songket Sasak dililitkan di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'hiasan_kepala_sasak',
          name: 'Hiasan Sanggul & Bunga Sasak',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's09_attire_putri_kepala',
          introText:
            'Ini hiasan sanggul sederhana yang rapi untuk melengkapi Baju Lambung Suku Sasak. Pasang di bagian kepala ya.',
          fittedPraise: 'Manis dan rapi sekali hiasan kepalamu!',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan ini dipasang di bagian kepala.',
        },
        {
          id: 'baju_lambung_sasak',
          name: 'Baju Lambung Sasak',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's09_attire_putri_lambung',
          introText:
            'Ini Baju Lambung berwarna hitam berhias tepian keemasan, busana tradisional perempuan Suku Sasak di Lombok. Pasang di bagian badan ya.',
          fittedPraise: 'Anggun sekali! Baju Lambung khas Sasak terlihat sangat pas di badanmu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Baju Lambung dipakai di bagian badan ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Variasi lengan panjang sopan pada Baju Lambung Suku Sasak untuk pelajar SD-SMP.',
        },
        {
          id: 'kain_songket_sasak',
          name: 'Kain Tenun Songket & Selendang Sasak',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's09_attire_putri_songket',
          introText:
            'Terakhir, ini Kain Tenun Songket khas Lombok beserta selendang pinggang untuk bagian pinggang. Banyak gadis Sasak belajar menenun kain indah ini sejak muda.',
          fittedPraise: 'Lengkap sudah busana Suku Sasakmu! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Yuk arahkan ke pinggang! Kain Songket Sasak dililitkan di pinggang.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_sasak',
          name: 'Hiasan Serasi di Atas Hijab Sasak',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's09_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi dan sopan! Kita tambahkan hiasan kecil serasi di atas hijab untuk melengkapi Baju Lambung Sasak.',
          fittedPraise: 'Serasi dan sopan sekali hiasan di atas hijabmu!',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'baju_lambung_sasak',
          name: 'Baju Lambung Lengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's09_attire_hijab_lambung',
          introText:
            'Ini Baju Lambung hitam berlengan panjang dengan tepi keemasan khas Suku Sasak Lombok. Pasang di bagian badan ya.',
          fittedPraise: 'Anggun sekali! Baju Lambung ini sangat cocok untukmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Lambung dipakai di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail: 'Adaptasi lengan panjang sopan pada Baju Lambung Sasak untuk pelajar berhijab.',
        },
        {
          id: 'kain_songket_sasak',
          name: 'Kain Tenun Songket Sasak',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's09_attire_hijab_songket',
          introText:
            'Terakhir, ini Kain Tenun Songket khas Lombok untuk bagian pinggang. Motif tenunnya menjadi kebanggaan warga Sasak.',
          fittedPraise: 'Lengkap sudah busana Suku Sasak berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Songket Sasak dililitkan di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 10 — NTT: MANGGARAI, SUMBA & ROTE (TENUN IKAT & TOPI TI'I LANGGA)
  // =========================================================================
  ntt_tenun_tiilangga: {
    id: 'ntt_tenun_tiilangga',
    stageLevel: 10,
    collectionName: 'Busana NTT (Tenun Ikat & Topi Ti\'i Langga Rote)',
    variantNames: {
      putra: 'Topi Ti\'i Langga Rote & Tenun Ikat NTT (Putra)',
      putri: 'Hiasan & Kain Tenun Ikat NTT (Putri)',
      hijab: 'Tenun Ikat NTT & Topi Ti\'i Langga Berhijab',
    },
    province: 'Nusa Tenggara Timur',
    tribeName: 'Suku Manggarai, Sumba & Rote',
    shortDescription:
      'Memperkenalkan keragaman busana Nusa Tenggara Timur: Topi Ti\'i Langga berbahan daun lontar yang berasal dari Pulau Rote dipadukan dengan kain Tenun Ikat kebanggaan wilayah NTT seperti Sumba dan Manggarai.',
    accentHex: '#EA580C',
    guideSpeakerName: 'Mama Fransiska',
    mirrorAudioPrefix: 's10_mirror_praise',
    mirrorPraise: {
      putra:
        'Luar biasa! Gagah sekali kamu mengenakan Topi Ti\'i Langga dari Rote dan kain Tenun Ikat NTT. Busana NTT ini sudah tersimpan di Lemari Nusantara!',
      putri:
        'Indah dan anggun sekali kamu memakai kain Tenun Ikat khas NTT bersama hiasan khas Rote! Busana ini sudah tersimpan di Lemari Nusantara!',
      hijab:
        'Serasi dan anggun sekali! Kain Tenun Ikat NTT dan hiasan khas Rote tampak sangat rapi dengan hijabmu. Busana ini sudah tersimpan di Lemari Nusantara!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'topi_tiilangga_rote',
          name: 'Topi Ti\'i Langga (Khas Pulau Rote)',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's10_attire_putra_tiilangga',
          introText:
            'Ini Topi Ti\'i Langga dari anyaman daun lontar yang berasal dari Suku Rote di NTT. Bentuk tanduknya yang menjulang khas sekali, pasang di bagian kepala ya!',
          fittedPraise: 'Gagah sekali! Topi Ti\'i Langga khas Rote pas sekali di kepalamu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Topi Ti\'i Langga adalah topi khas Rote, pasang di kepala ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Pemaduan Topi Ti\'i Langga khas Pulau Rote dengan Tenun Ikat NTT (Sumba/Manggarai) dalam satu setelan perwakilan provinsi; dijelaskan asal pulaunya secara terpisah.',
        },
        {
          id: 'kemeja_tenun_ntt',
          name: 'Baju & Selempang Tenun Ikat NTT',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's10_attire_putra_baju',
          introText:
            'Ini kemeja rapi berhias selempang Tenun Ikat khas Nusa Tenggara Timur seperti dari Sumba dan Flores. Pasang di bagian badan.',
          fittedPraise: 'Keren sekali! Selempang Tenun Ikat terlihat sangat gagah di bahumu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju dan selempang tenun dipakai di bagian badan.',
        },
        {
          id: 'sarung_tenun_ntt',
          name: 'Kain Sarung Tenun Ikat NTT',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's10_attire_putra_sarung',
          introText:
            'Terakhir, ini kain sarung Tenun Ikat bermotif alam dan garis khas pengrajin NTT untuk bagian pinggang. Tiap suku di Sumba, Manggarai, dan Rote punya motif tenun yang berbeda!',
          fittedPraise: 'Lengkap sudah busana perwakilan NTT! Ayo lihat penampilanmu di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain sarung Tenun Ikat dililitkan di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'hiasan_tiilangga_putri',
          name: 'Hiasan Kepala & Mini Ti\'i Langga Rote',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's10_attire_putri_kepala',
          introText:
            'Ini hiasan kepala berbahan anyaman lontar yang terinspirasi dari Topi Ti\'i Langga Pulau Rote. Pasang di bagian kepala ya.',
          fittedPraise: 'Cantik dan unik sekali hiasan anyaman lontar di kepalamu!',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan ini dipasang di bagian kepala.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Pemakaian hiasan terinspirasi Ti\'i Langga (Rote) dipadukan dengan Tenun Ikat NTT untuk pelajar putri.',
        },
        {
          id: 'baju_tenun_ntt',
          name: 'Baju & Selendang Tenun Ikat NTT',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's10_attire_putri_baju',
          introText:
            'Ini baju berlengan panjang dengan selendang Tenun Ikat khas Nusa Tenggara Timur. Kain tenun ikat dibuat dengan mengikat dan mewarnai benang sebelum ditenun.',
          fittedPraise: 'Anggun sekali! Selendang Tenun Ikat NTT tampak indah di badanmu.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Baju dan selendang tenun dipakai di bagian badan ya.',
        },
        {
          id: 'sarung_tenun_ntt',
          name: 'Kain Sarung Tenun Ikat NTT',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's10_attire_putri_sarung',
          introText:
            'Terakhir, ini kain sarung Tenun Ikat NTT untuk bagian pinggang. Warna merah tanah, biru nila, dan kremnya sangat hangat dan khas.',
          fittedPraise: 'Lengkap sudah busana Tenun Ikat NTT! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Yuk arahkan ke pinggang! Kain sarung Tenun Ikat dililitkan di pinggang.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_ntt',
          name: 'Hiasan Lontar Rote di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's10_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi dan sopan! Kita pasangkan hiasan anyaman daun lontar khas Pulau Rote di atas hijab pada bagian kepala.',
          fittedPraise: 'Serasi dan anggun sekali hiasan lontar di atas hijabmu!',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi ramah hijab untuk hiasan anyaman lontar khas Rote bersama Tenun Ikat NTT.',
        },
        {
          id: 'baju_tenun_ntt',
          name: 'Baju & Selendang Tenun Ikat NTT',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's10_attire_hijab_baju',
          introText:
            'Ini baju berlengan panjang dengan selendang Tenun Ikat khas NTT untuk bagian badan.',
          fittedPraise: 'Indah sekali! Selendang Tenun Ikat sangat cocok dengan hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju dan selendang tenun dipakai di bagian badan.',
        },
        {
          id: 'sarung_tenun_ntt',
          name: 'Kain Sarung Tenun Ikat NTT',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's10_attire_hijab_sarung',
          introText:
            'Terakhir, ini kain sarung Tenun Ikat NTT untuk bagian pinggang. Kain ini melambangkan ketekunan para penenun di Sumba, Manggarai, dan Rote.',
          fittedPraise: 'Lengkap sudah busana Tenun Ikat NTT berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain sarung Tenun Ikat dililitkan di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 11 — DAYAK KALIMANTAN BARAT (KING BABA & KING BIBINGE)
  // =========================================================================
  dayak_king_baba_bibinge: {
    id: 'dayak_king_baba_bibinge',
    stageLevel: 11,
    province: 'Kalimantan Barat',
    tribeName: 'Suku Dayak',
    guideSpeakerName: 'Pak Antonius',
    collectionName: 'King Baba & King Bibinge (Dayak Kalbar)',
    shortDescription:
      'Busana adat Suku Dayak Kalimantan Barat: King Baba untuk putra dan King Bibinge untuk putri dengan rompi bermotif manik, hiasan bulu enggang, dan paduan baju sopan berlengan panjang untuk pelajar.',
    accentHex: '#dc2626',
    mirrorAudioPrefix: 's11_cermin_pujian',
    variantNames: {
      putra: 'King Baba · Putra Dayak Kalbar',
      putri: 'King Bibinge · Putri Dayak Kalbar',
      hijab: 'King Bibinge Berhijab · Dayak Kalbar',
    },
    mirrorPraise: {
      putra:
        'Adil ka\' talino! Kamu terlihat sangat gagah mengenakan King Baba khas Suku Dayak Kalimantan Barat!',
      putri:
        'Anggun sekali! King Bibinge dengan manik warna-warni khas Dayak Kalimantan Barat tampak indah di badanmu!',
      hijab:
        'Rapi dan mempesona! Paduan King Bibinge dan hijabmu terlihat amat serasi dan penuh hormat!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'ikat_kepala_king_baba',
          name: 'Ikat Kepala Manik & Bulu Enggang',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's11_attire_putra_kepala',
          introText:
            'Ini ikat kepala berhias manik-manik dan replika bulu burung enggang khas King Baba Dayak Kalimantan Barat. Pasang di bagian kepala ya.',
          fittedPraise: 'Gagah sekali! Ikat kepala King Baba terpasang rapi di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Ikat kepala ini dipakai di bagian kepala.',
        },
        {
          id: 'rompi_king_baba',
          name: 'Rompi King Baba Berlengan Sopan',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's11_attire_putra_baju',
          introText:
            'Ini rompi King Baba bermotif Dayak Kalimantan Barat yang secara tradisional dibuat dari serat kulit kayu kapuo, dipadukan kaus dalam rapi untuk pelajar. Pasang di bagian badan.',
          fittedPraise: 'Mantap! Motif merah dan emas pada rompi King Baba tampak sangat berwibawa.',
          wrongZoneHint: 'Yuk arahkan ke badan! Rompi King Baba dipakai di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi busana pelajar SD–SMP dengan baju dalam lengan panjang rapi di balik rompi King Baba (secara tradisional memakai serat kulit kayu kapuo).',
        },
        {
          id: 'kain_lilit_king_baba',
          name: 'Kain Lilit Bermotif Dayak Kalbar',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's11_attire_putra_kain',
          introText:
            'Terakhir, ini kain lilit bermotif tenun Dayak Kalimantan Barat untuk bagian pinggang agar lengkap dan sopan.',
          fittedPraise: 'Lengkap sudah busana King Baba! Ayo lihat penampilanmu di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain lilit Dayak dipasang di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'mahkota_king_bibinge',
          name: 'Ikat Kepala Manik King Bibinge',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's11_attire_putri_kepala',
          introText:
            'Ini hiasan kepala manik berwarna merah, kuning, dan putih dengan hiasan bulu halus khas King Bibinge. Pasang di bagian kepala.',
          fittedPraise: 'Indah sekali! Hiasan kepala King Bibinge tampak bersinar di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan kepala ini dipakai di kepala.',
        },
        {
          id: 'baju_king_bibinge',
          name: 'Baju & Rompi Manik King Bibinge',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's11_attire_putri_baju',
          introText:
            'Ini rompi manik King Bibinge khas Dayak Kalimantan Barat dengan baju dalam sopan berlengan panjang. Pasang di bagian badan.',
          fittedPraise: 'Anggun sekali! Rangkaian manik King Bibinge terlihat sangat rapi.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Rompi King Bibinge dipasang di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi baju dalam berlengan panjang yang sopan bagi pelajar SD–SMP untuk busana King Bibinge.',
        },
        {
          id: 'rok_king_bibinge',
          name: 'Kain Rok Bermotif Dayak Kalbar',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's11_attire_putri_rok',
          introText:
            'Terakhir, ini kain rok panjang bermotif tenun ikat dan manik Dayak Kalimantan Barat untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana King Bibinge! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Yuk arahkan ke pinggang! Kain rok dipakai di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'mahkota_hijab_dayak',
          name: 'Hiasan Manik Dayak di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's11_attire_hijab_kepala',
          introText:
            'Hijabmu tetap tertutup rapi! Kita pasangkan ikat kepala manik khas King Bibinge di atas hijab pada bagian kepala.',
          fittedPraise: 'Serasi dan anggun sekali hiasan manik Dayak di atas hijabmu!',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi ramah hijab untuk hiasan kepala manik King Bibinge Kalimantan Barat.',
        },
        {
          id: 'baju_king_bibinge',
          name: 'Baju & Rompi Manik King Bibinge',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's11_attire_hijab_baju',
          introText:
            'Ini baju berlengan panjang berhias rompi manik King Bibinge untuk bagian badan.',
          fittedPraise: 'Indah sekali! Rompi manik King Bibinge tampak sangat serasi dengan hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju dan rompi dipakai di bagian badan.',
        },
        {
          id: 'rok_king_bibinge',
          name: 'Kain Rok Bermotif Dayak Kalbar',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's11_attire_hijab_rok',
          introText:
            'Terakhir, ini kain rok panjang bermotif Dayak Kalimantan Barat untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana King Bibinge berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain rok dipakai di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 12 — SUKU BANJAR KALIMANTAN SELATAN (BAAMAR GALUNG PANCAR MATAHARI)
  // =========================================================================
  banjar_baamar_galung: {
    id: 'banjar_baamar_galung',
    stageLevel: 12,
    province: 'Kalimantan Selatan',
    tribeName: 'Suku Banjar',
    guideSpeakerName: 'Acil Rahmah',
    collectionName: 'Baamar Galung Pancar Matahari (Banjar)',
    shortDescription:
      'Busana kebesaran adat Suku Banjar di Kalimantan Selatan berwarna kuning keemasan dan hijau berhias mahkota pancar matahari serta kain tradisional Banjar.',
    accentHex: '#eab308',
    mirrorAudioPrefix: 's12_cermin_pujian',
    variantNames: {
      putra: 'Baamar Galung & Laung · Putra Banjar',
      putri: 'Baamar Galung Pancar Matahari · Putri Banjar',
      hijab: 'Baamar Galung Berhijab · Suku Banjar',
    },
    mirrorPraise: {
      putra:
        'Bungas banar! Kamu terlihat gagah dan berwibawa memakai busana kebesaran Banjar dan ikat kepala Laung!',
      putri:
        'Bungas banar! Busana Baamar Galung Pancar Matahari berkilau indah dan anggun sekali di badanmu!',
      hijab:
        'Bungas banar! Busana Baamar Galung Pancar Matahari sangat rapi, sopan, dan bercahaya bersama hijabmu!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'laung_banjar',
          name: 'Laung (Ikat Kepala Khas Banjar)',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's12_attire_putra_kepala',
          introText:
            'Ini Laung, ikat kepala segitiga runcing khas Suku Banjar berwarna kuning keemasan. Pasang di bagian kepala ya.',
          fittedPraise: 'Gagah sekali! Laung khas Banjar terpasang pas di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Laung dipakai di bagian kepala.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penyesuaian Laung Banjar berhias emas untuk setelan putra pendamping Baamar Galung Pancar Matahari bagi pelajar.',
        },
        {
          id: 'baju_baamar_putra',
          name: 'Baju Kebesaran Banjar Berlengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's12_attire_putra_baju',
          introText:
            'Ini baju kebesaran Banjar berwarna kuning keemasan dan marun berhias sulaman berkilau. Pasang di bagian badan.',
          fittedPraise: 'Bungas! Kilau benang emasnya tampak berwibawa seperti bangsawan Banjar.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju kebesaran Banjar dipakai di bagian badan.',
        },
        {
          id: 'kain_tapih_banjar',
          name: 'Kain Tapih & Sasirangan Banjar',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's12_attire_putra_kain',
          introText:
            'Terakhir, ini kain tapih bermotif khas Kalimantan Selatan untuk dililitkan rapi di bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana adat Banjar! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain tapih dipakai di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'mahkota_baamar_galung',
          name: 'Mahkota Amar Galung Pancar Matahari',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's12_attire_putri_kepala',
          introText:
            'Ini Mahkota Amar Galung yang berkilau keemasan seperti pancaran sinar matahari pagi. Pasang di bagian kepala ya.',
          fittedPraise: 'Bercahaya indah sekali Mahkota Amar Galung di kepalamu!',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Mahkota Amar Galung dipasang di kepala.',
        },
        {
          id: 'baju_baamar_putri',
          name: 'Baju Baamar Galung & Kalung Emas',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's12_attire_putri_baju',
          introText:
            'Ini baju panjang Baamar Galung Pancar Matahari berwarna kuning emas dan merah marun yang anggun. Pasang di bagian badan.',
          fittedPraise: 'Anggun sekali! Warna emas dan marunnya memancarkan keanggunan budaya Banjar.',
          wrongZoneHint: 'Belum tepat, tidak apa-apa! Baju Baamar Galung dipakai di bagian badan.',
        },
        {
          id: 'kain_tapih_banjar',
          name: 'Kain Tapih & Sasirangan Banjar',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's12_attire_putri_kain',
          introText:
            'Terakhir, ini kain tapih panjang khas Banjar untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Baamar Galung Pancar Matahari! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Yuk arahkan ke pinggang! Kain tapih dipakai di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'mahkota_hijab_banjar',
          name: 'Mahkota Amar Galung di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's12_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi dan sopan! Kita pasangkan Mahkota Amar Galung keemasan tepat di atas hijab pada bagian kepala.',
          fittedPraise: 'Bungas banar! Mahkota Amar Galung tampak anggun sekali di atas hijabmu.',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi ramah hijab untuk Mahkota Amar Galung Pancar Matahari Banjar.',
        },
        {
          id: 'baju_baamar_putri',
          name: 'Baju Baamar Galung & Kalung Emas',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's12_attire_hijab_baju',
          introText:
            'Ini baju panjang Baamar Galung Pancar Matahari berwarna kuning emas dan marun untuk bagian badan.',
          fittedPraise: 'Indah sekali! Baju Baamar Galung sangat serasi dengan hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Baamar Galung dipakai di bagian badan.',
        },
        {
          id: 'kain_tapih_banjar',
          name: 'Kain Tapih & Sasirangan Banjar',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's12_attire_hijab_kain',
          introText:
            'Terakhir, ini kain tapih panjang khas Kalimantan Selatan untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Baamar Galung berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain tapih dipakai di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 13 — SUKU DAYAK KENYAH KALIMANTAN TIMUR (TA'A & SAPEI SAPAQ)
  // =========================================================================
  kenyah_taa_sapei_sapaq: {
    id: 'kenyah_taa_sapei_sapaq',
    stageLevel: 13,
    province: 'Kalimantan Timur',
    tribeName: 'Suku Dayak Kenyah',
    guideSpeakerName: 'Kak Reza Kutai',
    collectionName: "Ta'a & Sapei Sapaq (Dayak Kenyah)",
    shortDescription:
      "Busana adat Suku Dayak Kenyah di Kalimantan Timur: Sapei Sapaq untuk putra dan Ta'a untuk putri dari kain beludru hitam yang kaya sulaman manik kuning, putih, merah, dan hijau.",
    accentHex: '#facc15',
    mirrorAudioPrefix: 's13_cermin_pujian',
    variantNames: {
      putra: 'Sapei Sapaq · Putra Dayak Kenyah',
      putri: "Ta'a · Putri Dayak Kenyah",
      hijab: "Ta'a Berhijab · Dayak Kenyah",
    },
    mirrorPraise: {
      putra:
        'Luar biasa! Sapei Sapaq bermotif manik kuning, hitam, dan putih khas Dayak Kenyah terlihat sangat gagah di badanmu!',
      putri:
        "Indah sekali! Busana Ta'a beludru hitam bermanik warna-warni khas Dayak Kenyah tampak amat anggun!",
      hijab:
        "Anggun dan rapi sekali! Paduan busana Ta'a Dayak Kenyah dengan hijabmu terlihat sangat serasi!",
    },
    partsByStyle: {
      putra: [
        {
          id: 'lavung_kenyah',
          name: 'Lavung (Topi Manik Dayak Kenyah)',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's13_attire_putra_kepala',
          introText:
            'Ini Lavung, penutup kepala anyaman dan manik khas Suku Dayak Kenyah berhias bulu enggang tiruan. Pasang di bagian kepala.',
          fittedPraise: 'Keren sekali! Lavung Dayak Kenyah terpasang gagah di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Lavung dipakai di bagian kepala.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penamaan penutup kepala putra Dayak Kenyah ("Lavung" / "Tapung") bervariasi antar sub-suku Kenyah.',
        },
        {
          id: 'rompi_sapei_sapaq',
          name: 'Rompi Sapei Sapaq Bermanik Kenyah',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's13_attire_putra_baju',
          introText:
            'Ini rompi beludru hitam Sapei Sapaq yang dihiasi sulaman manik motif lengkung berwarna kuning, putih, dan merah khas Dayak Kenyah. Pasang di bagian badan.',
          fittedPraise: 'Gagah sekali! Sulaman manik Sapei Sapaq tampak berkilau rapi.',
          wrongZoneHint: 'Yuk arahkan ke badan! Rompi Sapei Sapaq dipakai di bagian badan.',
        },
        {
          id: 'kain_sapei_sapaq',
          name: 'Kain Bawahan Sapei Sapaq',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's13_attire_putra_kain',
          introText:
            'Terakhir, ini kain lilit Sapei Sapaq bermotif manik Dayak Kenyah yang sopan untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Sapei Sapaq! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Sapei Sapaq dipakai di bagian pinggang ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi celana panjang/kain lilit sopan bagi siswa SD–SMP untuk bagian bawah Sapei Sapaq.',
        },
      ],
      putri: [
        {
          id: 'daa_manik_kenyah',
          name: "Da'a (Ikat Kepala Manik Dayak Kenyah)",
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's13_attire_putri_kepala',
          introText:
            "Ini Da'a, ikat kepala anyaman pandan dan manik-manik kuning, putih, merah khas Dayak Kenyah. Pasang di bagian kepala ya.",
          fittedPraise: "Cantik sekali! Da'a manik Kenyah terpasang anggun di kepalamu.",
          wrongZoneHint: "Coba arahkan ke kepala ya! Da'a dipakai di bagian kepala.",
        },
        {
          id: 'baju_taa_kenyah',
          name: "Atasan Ta'a Beludru Hitam Bermanik",
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's13_attire_putri_baju',
          introText:
            "Ini atasan Ta'a berbahan beludru hitam dengan hiasan manik cerah motif Dayak Kenyah serta lengan sopan untuk pelajar. Pasang di bagian badan.",
          fittedPraise: "Anggun sekali! Manik kuning dan putih di atas beludru hitam Ta'a tampak menawan.",
          wrongZoneHint: "Belum tepat, tidak apa-apa! Atasan Ta'a dipasang di bagian badan ya.",
        },
        {
          id: 'rok_taa_kenyah',
          name: "Rok Panjang Ta'a Bermanik Kenyah",
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's13_attire_putri_rok',
          introText:
            "Terakhir, ini rok panjang Ta'a beludru hitam dengan pinggiran motif lengkung khas Dayak Kenyah untuk bagian pinggang.",
          fittedPraise: "Lengkap sudah busana Ta'a Dayak Kenyah! Ayo berkaca di cermin besar.",
          wrongZoneHint: "Yuk arahkan ke pinggang! Rok Ta'a dipakai di bagian pinggang ya.",
        },
      ],
      hijab: [
        {
          id: 'daa_hijab_kenyah',
          name: "Da'a Manik Kenyah di Atas Hijab",
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's13_attire_hijab_kepala',
          introText:
            "Hijabmu tetap tertutup rapi! Kita pasangkan ikat kepala manik Da'a khas Dayak Kenyah di atas hijab pada bagian kepala.",
          fittedPraise: "Serasi sekali! Da'a bermanik cerah tampak indah di atas hijabmu.",
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            "Adaptasi ramah hijab untuk ikat kepala Da'a dan atasan Ta'a Dayak Kenyah.",
        },
        {
          id: 'baju_taa_kenyah',
          name: "Atasan Ta'a Beludru Hitam Bermanik",
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's13_attire_hijab_baju',
          introText:
            "Ini atasan Ta'a berlengan panjang berhias manik warna kuning, hitam, dan putih khas Dayak Kenyah untuk bagian badan.",
          fittedPraise: "Indah sekali! Atasan Ta'a tampak sangat anggun bersama hijabmu.",
          wrongZoneHint: "Yuk arahkan ke badan! Atasan Ta'a dipakai di bagian badan.",
        },
        {
          id: 'rok_taa_kenyah',
          name: "Rok Panjang Ta'a Bermanik Kenyah",
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's13_attire_hijab_rok',
          introText:
            "Terakhir, ini rok panjang Ta'a bermotif Dayak Kenyah untuk bagian pinggang.",
          fittedPraise: "Lengkap sudah busana Ta'a berhijab! Ayo berkaca di cermin besar.",
          wrongZoneHint: "Hampir pas! Rok Ta'a dipakai di bagian pinggang ya.",
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 14 — BUGIS & MAKASSAR SULAWESI SELATAN (BAJU BODO & JAS TUTU')
  // =========================================================================
  bugis_baju_bodo_jas_tutu: {
    id: 'bugis_baju_bodo_jas_tutu',
    stageLevel: 14,
    province: 'Sulawesi Selatan',
    tribeName: 'Suku Bugis & Suku Makassar',
    guideSpeakerName: 'Daeng Rina',
    collectionName: "Baju Bodo & Jas Tutu' (Bugis & Makassar)",
    shortDescription:
      "Busana adat terhormat dari Sulawesi Selatan: Baju Bodo yang anggun (dengan manset lengan panjang sopan untuk pelajar) serta Jas Tutu' dan Songkok Recca yang berwibawa dipadu sarung sutra Lipa Sabbe.",
    accentHex: '#0284c7',
    mirrorAudioPrefix: 's14_cermin_pujian',
    variantNames: {
      putra: "Jas Tutu' & Songkok Recca · Bugis-Makassar",
      putri: 'Baju Bodo & Lipa Sabbe · Putri',
      hijab: 'Baju Bodo Berhijab & Lipa Sabbe',
    },
    mirrorPraise: {
      putra:
        "Keren sekali! Jas Tutu' hitam keemasan dan Songkok Recca tenunan serat lontar khas Sulawesi Selatan tampak sangat gagah di badanmu!",
      putri:
        'Anggun sekali! Baju Bodo berwarna cerah dengan sarung sutra Lipa Sabbe memancarkan pesona budaya Bugis dan Makassar!',
      hijab:
        'Sopan dan anggun sekali! Baju Bodo berlengan dalaman panjang berpadu rapi dengan hijab dan sarung sutra Lipa Sabbe!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'songkok_recca_bugis',
          name: 'Songkok Recca (Peci To Bone)',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's14_attire_putra_kepala',
          introText:
            'Ini Songkok Recca atau Peci To Bone, peci anyaman serat pelepah daun lontar berhias benang emas khas Bugis-Makassar. Pasang di bagian kepala.',
          fittedPraise: 'Berwibawa sekali! Songkok Recca terpasang mantap di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Songkok Recca dipakai di bagian kepala.',
        },
        {
          id: 'jas_tutu_bugis',
          name: "Jas Tutu' Kerah Tinggi",
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's14_attire_putra_baju',
          introText:
            "Ini Jas Tutu', jas tertutup berkerah tinggi berlengan panjang berwarna gelap dengan kancing emas khas Sulawesi Selatan. Pasang di bagian badan.",
          fittedPraise: "Rapi sekali! Jas Tutu' tampak gagah dan berwibawa.",
          wrongZoneHint: "Yuk arahkan ke badan! Jas Tutu' dipakai di bagian badan.",
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            "Penyesuaian kancing emas dan rantai saku pada Jas Tutu' versi seragam pelajar SD-SMP.",
        },
        {
          id: 'lipa_sabbe_bugis',
          name: 'Sarung Sutra Lipa Sabbe',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's14_attire_putra_kain',
          introText:
            'Terakhir, ini sarung tenun sutra Lipa Sabbe bermotif kotak-kotak cerah untuk dililitkan di bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana adat Sulawesi Selatan! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Lipa Sabbe dipakai di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'bando_baju_bodo',
          name: 'Bando Emas & Hiasan Sanggul Bugis-Makassar',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's14_attire_putri_kepala',
          introText:
            'Ini hiasan kepala Bando Emas khas Sulawesi Selatan untuk melengkapi Baju Bodo. Pasang di bagian kepala ya.',
          fittedPraise: 'Anggun sekali! Bando keemasan terlihat manis di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan kepala dipasang di kepala.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penamaan sederhana hiasan kepala Baju Bodo (Bando / Patonro / Pinang Goyang) untuk pelajar.',
        },
        {
          id: 'baju_bodo_bugis',
          name: 'Baju Bodo Cerah Berlengan Sopan',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's14_attire_putri_baju',
          introText:
            'Ini Baju Bodo berwarna merah cerah dengan dalaman lengan panjang sopan untuk pelajar serta kalung emas. Pasang di bagian badan.',
          fittedPraise: 'Cantik sekali! Warna cerah Baju Bodo terlihat sangat anggun.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Bodo dipakai di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi Baju Bodo dengan manset lengan panjang sopan bagi siswa SD-SMP; warna Baju Bodo secara tradisional juga mencerminkan usia/status pemakai.',
        },
        {
          id: 'lipa_sabbe_bugis',
          name: 'Sarung Sutra Lipa Sabbe',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's14_attire_putri_kain',
          introText:
            'Terakhir, ini sarung sutra tenun Lipa Sabbe khas Sulawesi Selatan untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Baju Bodo & Lipa Sabbe! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Lipa Sabbe dipakai di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_bugis',
          name: 'Bando Emas di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's14_attire_hijab_kepala',
          introText:
            'Hijabmu tetap tertutup rapi! Kita pasangkan hiasan bando keemasan khas Sulawesi Selatan di atas hijab pada bagian kepala.',
          fittedPraise: 'Anggun dan serasi sekali hiasan keemasannya di atas hijabmu!',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi ramah hijab untuk hiasan kepala Baju Bodo Sulawesi Selatan.',
        },
        {
          id: 'baju_bodo_bugis',
          name: 'Baju Bodo Berlengan Panjang Sopan',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's14_attire_hijab_baju',
          introText:
            'Ini Baju Bodo merah cerah dipadukan dalaman lengan panjang yang sopan dan serasi dengan hijab untuk bagian badan.',
          fittedPraise: 'Indah sekali! Baju Bodo tampak sangat anggun dan sopan bersama hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Bodo dipakai di bagian badan.',
        },
        {
          id: 'lipa_sabbe_bugis',
          name: 'Sarung Sutra Lipa Sabbe',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's14_attire_hijab_kain',
          introText:
            'Terakhir, ini sarung tenun sutra Lipa Sabbe khas Sulawesi Selatan untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Baju Bodo berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Lipa Sabbe dipakai di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 15 — SUKU TORAJA SULAWESI SELATAN (BAJU POKKO & SEPPA TALLUNG BUKU)
  // =========================================================================
  toraja_pokko_seppa: {
    id: 'toraja_pokko_seppa',
    stageLevel: 15,
    province: 'Sulawesi Selatan',
    tribeName: 'Suku Toraja',
    guideSpeakerName: 'Pong Rante',
    collectionName: 'Baju Pokko & Seppa Tallung Buku (Toraja)',
    shortDescription:
      'Busana adat Suku Toraja yang kaya warna cerah dan manik-manik Kandaure: Baju Pokko untuk putri dan Seppa Tallung Buku beserta ikat kepala Passapu untuk putra.',
    accentHex: '#2563eb',
    mirrorAudioPrefix: 's15_cermin_pujian',
    variantNames: {
      putra: 'Seppa Tallung Buku & Passapu · Putra Toraja',
      putri: 'Baju Pokko & Kandaure · Putri Toraja',
      hijab: 'Baju Pokko Berhijab & Kandaure · Toraja',
    },
    mirrorPraise: {
      putra:
        'Hebat sekali! Seppa Tallung Buku dan ikat kepala Passapu khas Suku Toraja membuatmu tampak gagah dan santun!',
      putri:
        'Indah sekali! Baju Pokko cerah dan hiasan manik Kandaure khas Toraja berkilau anggun di badanmu!',
      hijab:
        'Serasi dan sopan sekali! Baju Pokko dengan manset panjang, hijab, dan manik Kandaure tampak memukau!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'passapu_toraja',
          name: 'Passapu (Ikat Kepala Khas Toraja)',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's15_attire_putra_kepala',
          introText:
            'Ini Passapu, ikat kepala kain tenun bermotif khas Toraja dengan lipatan menjulang rapi. Pasang di bagian kepala.',
          fittedPraise: 'Mantap! Passapu khas Toraja terpasang gagah di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Passapu dipakai di bagian kepala.',
        },
        {
          id: 'seppa_tallung_buku_atas',
          name: 'Baju Seppa Tallung Buku',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's15_attire_putra_baju',
          introText:
            'Ini atasan Seppa Tallung Buku berwarna kuning-merah dengan sulaman motif Toraja dan lengan sopan. Pasang di bagian badan.',
          fittedPraise: 'Gagah sekali! Atasan Seppa Tallung Buku tampak cerah dan berwibawa.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Seppa Tallung Buku dipakai di bagian badan.',
        },
        {
          id: 'seppa_tallung_buku_bawah',
          name: 'Kain & Celana Seppa Tallung Buku',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's15_attire_putra_kain',
          introText:
            'Terakhir, ini kain lilit dan celana panjang sopan setelan Seppa Tallung Buku untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Seppa Tallung Buku! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Seppa Tallung Buku dipakai di bagian pinggang ya.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi celana panjang sopan untuk siswa SD-SMP pada Seppa Tallung Buku (secara tradisional sebatas lutut/tiga ruas buku).',
        },
      ],
      putri: [
        {
          id: 'saqpi_toraja',
          name: "Saqpi' (Ikat Kepala Manik Toraja)",
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's15_attire_putri_kepala',
          introText:
            "Ini Saqpi', ikat kepala hias berwarna kuning emas dan manik khas Suku Toraja. Pasang di bagian kepala ya.",
          fittedPraise: "Cantik sekali! Hiasan Saqpi' Toraja tampak manis di kepalamu.",
          wrongZoneHint: "Coba arahkan ke kepala ya! Saqpi' dipakai di bagian kepala.",
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            "Ejaan dan bentuk hiasan kepala putri Toraja (Saqpi' / Tali Banna) dapat bervariasi antar wilayah adat Toraja.",
        },
        {
          id: 'baju_pokko_toraja',
          name: 'Baju Pokko Cerah Berlengan Sopan',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's15_attire_putri_baju',
          introText:
            'Ini Baju Pokko khas Suku Toraja berwarna kuning cerah dengan dalaman lengan panjang sopan untuk pelajar. Pasang di bagian badan.',
          fittedPraise: 'Anggun sekali! Warna cerah Baju Pokko sangat serasi untukmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Pokko dipakai di bagian badan.',
        },
        {
          id: 'kandaure_toraja',
          name: 'Hiasan Manik Kandaure',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Dada',
          audioId: 's15_attire_putri_kandaure',
          introText:
            'Ini Kandaure, hiasan dada berjuntai dari ribuan manik-manik berpola geometris khas Toraja. Pasang di bagian badan ya.',
          fittedPraise: 'Berkilau indah sekali anyaman manik Kandaure di bahumu!',
          wrongZoneHint: 'Coba arahkan ke badan ya! Kandaure dipakai melingkar di bahu dan dada.',
        },
        {
          id: 'kain_tenun_toraja',
          name: 'Kain Tenun Khas Toraja',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's15_attire_putri_kain',
          introText:
            'Terakhir, ini kain tenun bermotif Pa\'ssura khas Tana Toraja untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Baju Pokko & Kandaure! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain tenun Toraja dipakai di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'saqpi_hijab_toraja',
          name: "Saqpi' Manik di Atas Hijab",
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's15_attire_hijab_kepala',
          introText:
            "Hijabmu tetap tertutup rapi! Kita pasangkan hiasan ikat kepala Saqpi' khas Toraja di atas hijab pada bagian kepala.",
          fittedPraise: "Serasi sekali! Hiasan Saqpi' tampak indah di atas hijabmu.",
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            "Adaptasi ramah hijab untuk hiasan kepala Saqpi' dan Baju Pokko Suku Toraja.",
        },
        {
          id: 'baju_pokko_toraja',
          name: 'Baju Pokko Cerah Berlengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's15_attire_hijab_baju',
          introText:
            'Ini Baju Pokko kuning cerah dengan dalaman lengan panjang sopan untuk bagian badan.',
          fittedPraise: 'Indah sekali! Baju Pokko sangat serasi bersama hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Pokko dipakai di bagian badan.',
        },
        {
          id: 'kandaure_toraja',
          name: 'Hiasan Manik Kandaure',
          targetZone: 'badan',
          targetZoneLabel: 'Bahu / Dada',
          audioId: 's15_attire_hijab_kandaure',
          introText:
            'Ini Kandaure, hiasan manik-manik khas Toraja yang melingkar rapi di bahu bagian badan.',
          fittedPraise: 'Berkilau menawan sekali anyaman manik Kandaure-nya!',
          wrongZoneHint: 'Coba arahkan ke badan ya! Kandaure dipakai di bagian badan.',
        },
        {
          id: 'kain_tenun_toraja',
          name: 'Kain Tenun Khas Toraja',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's15_attire_hijab_kain',
          introText:
            'Terakhir, ini kain tenun khas Toraja untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Baju Pokko berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain tenun Toraja dipakai di bagian pinggang ya.',
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 16 — SUKU MINAHASA SULAWESI UTARA (BAJU KARAI, KEBAYA & KAIN BENTENAN)
  // =========================================================================
  minahasa_baju_karai_kebaya: {
    id: 'minahasa_baju_karai_kebaya',
    stageLevel: 16,
    province: 'Sulawesi Utara',
    tribeName: 'Suku Minahasa',
    guideSpeakerName: 'Ibu Meiske',
    collectionName: 'Busana Adat Minahasa (Baju Karai & Kebaya Minahasa)',
    shortDescription:
      'Busana adat Suku Minahasa dari Sulawesi Utara: Baju Karai lengan panjang untuk putra dan Kebaya Minahasa anggun untuk putri serta hijab, dipadu Kain Tenun Bentenan.',
    accentHex: '#38bdf8',
    mirrorAudioPrefix: 's16_cermin_pujian',
    variantNames: {
      putra: 'Baju Karai & Tenun Bentenan · Putra Minahasa',
      putri: 'Kebaya Minahasa & Tenun Bentenan · Putri',
      hijab: 'Kebaya Minahasa Berhijab & Tenun Bentenan',
    },
    mirrorPraise: {
      putra:
        'Mantap sekali! Baju Karai dan kain tenun Bentenan khas Suku Minahasa tampak rapi dan gagah di badanmu!',
      putri:
        'Anggun sekali! Kebaya Minahasa berhias motif burung Manguni dan kain tenun Bentenan terlihat sangat menawan!',
      hijab:
        'Rapi, sopan, dan indah sekali! Kebaya Minahasa dan Kain Bentenan tampak sangat serasi dengan hijabmu!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'topi_porong_minahasa',
          name: 'Ikat Kepala Adat Minahasa',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's16_attire_putra_kepala',
          introText:
            'Ini ikat kepala adat Minahasa bermotif kain Bentenan dan hiasan emas. Pasang di bagian kepala ya.',
          fittedPraise: 'Keren sekali! Ikat kepala Minahasa terpasang rapi di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Ikat kepala dipasang di kepala.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penamaan dan bentuk penutup kepala putra Minahasa harian/adat (berbeda dari topi upacara prajurit Kabasaran).',
        },
        {
          id: 'baju_karai_minahasa',
          name: 'Baju Karai Lengan Panjang',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's16_attire_putra_baju',
          introText:
            'Ini Baju Karai, atasan tradisional khas Suku Minahasa yang sopan dan berhias garis tenun. Pasang di bagian badan.',
          fittedPraise: 'Rapi sekali! Baju Karai terasa nyaman dan gagah.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Karai dipakai di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi Baju Karai Minahasa lengan panjang dengan hiasan tenun untuk pelajar (perlu dibedakan dari Laku Tepu yang merupakan busana Sangihe-Talaud).',
        },
        {
          id: 'kain_bentenan_minahasa',
          name: 'Kain Tenun Bentenan Minahasa',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's16_attire_putra_kain',
          introText:
            'Terakhir, ini Kain Tenun Bentenan warisan leluhur Minahasa untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana adat Minahasa! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Bentenan dipakai di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'mahkota_manguni_minahasa',
          name: 'Hiasan Kepala Adat Minahasa',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's16_attire_putri_kepala',
          introText:
            'Ini hiasan kepala keemasan khas Minahasa dengan motif burung Manguni yang bijaksana. Pasang di bagian kepala.',
          fittedPraise: 'Anggun sekali! Hiasan kepala Minahasa tampak manis di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan kepala dipasang di kepala.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penyesuaian sederhana mahkota hias pengantin/penari Minahasa untuk pelajar SD-SMP.',
        },
        {
          id: 'kebaya_minahasa',
          name: 'Kebaya Minahasa Bersulam',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's16_attire_putri_baju',
          introText:
            'Ini Kebaya Minahasa berwarna putih-biru cerah berlengan panjang sopan dengan selendang Bentenan. Pasang di bagian badan.',
          fittedPraise: 'Cantik sekali! Kebaya Minahasa tampak sangat rapi dan anggun.',
          wrongZoneHint: 'Yuk arahkan ke badan! Kebaya Minahasa dipakai di bagian badan.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penggunaan Kebaya Minahasa dipadukan Kain Bentenan bagi putri Minahasa (memastikan tidak tertukar dengan Laku Tepu dari Sangihe-Talaud).',
        },
        {
          id: 'kain_bentenan_minahasa',
          name: 'Kain Tenun Bentenan Minahasa',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's16_attire_putri_kain',
          introText:
            'Terakhir, ini Kain Tenun Bentenan bermotif geometris khas Sulawesi Utara untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana adat Minahasa! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Bentenan dipakai di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'mahkota_hijab_minahasa',
          name: 'Hiasan Kepala Minahasa di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's16_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi! Kita pasangkan hiasan kepala keemasan khas Minahasa tepat di atas hijab pada bagian kepala.',
          fittedPraise: 'Serasi dan sopan sekali! Hiasannya tampak anggun di atas hijabmu.',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi ramah hijab untuk hiasan kepala Kebaya Minahasa.',
        },
        {
          id: 'kebaya_minahasa',
          name: 'Kebaya Minahasa Bersulam',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's16_attire_hijab_baju',
          introText:
            'Ini Kebaya Minahasa berlengan panjang sopan berwarna cerah untuk bagian badan.',
          fittedPraise: 'Indah sekali! Kebaya Minahasa sangat serasi bersama hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Kebaya Minahasa dipakai di bagian badan.',
        },
        {
          id: 'kain_bentenan_minahasa',
          name: 'Kain Tenun Bentenan Minahasa',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's16_attire_hijab_kain',
          introText:
            'Terakhir, ini Kain Tenun Bentenan khas Sulawesi Utara untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Minahasa berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Bentenan dipakai di bagian pinggang ya.',
        },
      ],
    },
  },
  maluku_baju_cele: {
    id: 'maluku_baju_cele',
    stageLevel: 17,
    province: 'Maluku & Maluku Utara',
    tribeName: 'Suku Ambon & Masyarakat Maluku',
    guideSpeakerName: 'Bung Pieter',
    collectionName: 'Baju Cele & Kain Salele Maluku',
    shortDescription:
      'Busana adat khas Maluku berupa atasan motif kotak-kotak cerah merah keemasan (Baju Cele) yang serasi dipadukan dengan Kain Salele atau Kebaya Putih Dansa.',
    accentHex: '#b91c1c',
    mirrorAudioPrefix: 's17_cermin_pujian',
    variantNames: {
      putra: 'Baju Cele & Kain Salele · Putra Maluku',
      putri: 'Baju Cele & Kebaya Putih · Putri Maluku',
      hijab: 'Baju Cele Berhijab & Kain Salele Maluku',
    },
    mirrorPraise: {
      putra:
        'Wah, Baju Cele merah keemasan dan Kain Salele Maluku tampak gagah dan berseri di cermin!',
      putri:
        'Cantik sekali! Baju Cele merah bermotif kotak emas dan Kain Salele tampak anggun di cermin!',
      hijab:
        'Rapi, sopan, dan berseri sekali! Baju Cele berlapis renda putih sangat serasi dengan hijabmu!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'destar_maluku',
          name: 'Destar / Ikat Kepala Adat Maluku',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's17_attire_putra_kepala',
          introText:
            'Ini destar ikat kepala khas Maluku berwarna merah marun dan emas. Ayo pasang di bagian kepala.',
          fittedPraise: 'Keren! Destar adat Maluku terpasang rapi di kepalamu.',
          wrongZoneHint: 'Ups, destar dipasang di kepala ya. Arahkan ke bagian kepala!',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penyesuaian sederhana ikat kepala/topi jas buka Baju Cele putra untuk siswa SD-SMP.',
        },
        {
          id: 'baju_cele_maluku',
          name: 'Baju Cele & Jas Adat Maluku',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's17_attire_putra_baju',
          introText:
            'Sekarang pasangkan Baju Cele bermotif kotak-kotak merah cerah berbenang emas khas Maluku di bagian badan.',
          fittedPraise: 'Mantap! Motif kotak-kotak cerah Baju Cele terlihat gagah sekali.',
          wrongZoneHint: 'Bukan di situ, Baju Cele dipakai di bagian badan ya!',
        },
        {
          id: 'kain_salele_maluku',
          name: 'Kain Salele Lipit Maluku',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's17_attire_putra_kain',
          introText:
            'Terakhir, pasangkan Kain Salele tenun Maluku di bagian pinggang agar lengkap dan rapi.',
          fittedPraise: 'Lengkap sudah busana Baju Cele Maluku! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Salele dipakai di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'hiasan_kepala_maluku',
          name: 'Konde & Hiasan Sisir Emas Maluku',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's17_attire_putri_kepala',
          introText:
            'Ini hiasan sanggul kecil keemasan yang biasa melengkapi Baju Cele putri Maluku. Pasang di bagian kepala.',
          fittedPraise: 'Anggun sekali! Hiasan kepala Maluku tampak berkilau manis.',
          wrongZoneHint: 'Coba arahkan ke kepala ya! Hiasan ini dipasang di kepala.',
        },
        {
          id: 'baju_cele_maluku',
          name: 'Baju Cele Kebaya Merah Kotak Maluku',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's17_attire_putri_baju',
          introText:
            'Ini Baju Cele khas Maluku berwarna merah cerah bermotif kotak emas berlengan panjang sopan. Pasang di bagian badan.',
          fittedPraise: 'Cantik sekali! Baju Cele tampak cerah dan sangat rapi.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Cele dipakai di bagian badan.',
        },
        {
          id: 'kain_salele_maluku',
          name: 'Kain Salele & Kebaya Putih Lensa',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's17_attire_putri_kain',
          introText:
            'Terakhir, ini Kain Salele lipit khas Kepulauan Maluku untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah Baju Cele Maluku! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Salele dipakai di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_maluku',
          name: 'Mahkota Sisir Emas di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's17_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi! Kita pasangkan hiasan kepala keemasan khas Maluku tepat di atas hijab di bagian kepala.',
          fittedPraise: 'Serasi dan sopan sekali! Hiasannya tampak manis di atas hijabmu.',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'kebaya_putih_maluku',
          name: 'Baju Cele & Lapisan Renda Putih Maluku',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's17_attire_hijab_baju',
          introText:
            'Ini Baju Cele berlengan panjang sopan berpadu renda putih khas Maluku untuk bagian badan.',
          fittedPraise: 'Indah sekali! Baju Cele Maluku sangat serasi bersama hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan! Baju Cele dipakai di bagian badan.',
        },
        {
          id: 'kain_salele_maluku',
          name: 'Kain Salele Lipit Maluku',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's17_attire_hijab_kain',
          introText:
            'Terakhir, ini Kain Salele tenun khas Maluku untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Baju Cele berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Hampir pas! Kain Salele dipakai di bagian pinggang ya.',
        },
      ],
    },
  },
  papua_raja_ampat_rumbai: {
    id: 'papua_raja_ampat_rumbai',
    stageLevel: 18,
    province: 'Papua Barat Daya',
    tribeName: 'Suku Maya, Matbat, Betew & Biak',
    guideSpeakerName: 'Mama Yuliana',
    collectionName: 'Busana Pesisir Raja Ampat & Mahkota Hias',
    shortDescription:
      'Penyesuaian busana pelajar SD–SMP yang sopan bermotif pesisir Raja Ampat, dipadukan hiasan anyaman sagu dan mahkota replika terinspirasi keindahan Cenderawasih.',
    accentHex: '#0284c7',
    mirrorAudioPrefix: 's18_cermin_pujian',
    variantNames: {
      putra: 'Tunik Pesisir & Mahkota Sagu · Putra Raja Ampat',
      putri: 'Tunik Pesisir & Manik · Putri Raja Ampat',
      hijab: 'Busana Pesisir Berhijab Raja Ampat',
    },
    mirrorPraise: {
      putra:
        'Keren sekali! Busana pesisir Raja Ampat dan mahkota hiasnya tampak gagah dan penuh hormat di cermin!',
      putri:
        'Anggun sekali! Tunik pesisir, kalung manik, dan mahkota sagu Raja Ampat tampak serasi di cermin!',
      hijab:
        'Rapi dan sopan sekali! Busana pesisir Raja Ampat berpadu indah dengan hijabmu!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'mahkota_cenderawasih_raja_ampat',
          name: 'Mahkota Hias Anyaman Sagu & Replika Bulu',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's18_attire_putra_kepala',
          introText:
            'Ini mahkota hias anyaman serat sagu dengan hiasan replika warna kuning keemasan. Ayo pasang di bagian kepala.',
          fittedPraise: 'Gagah sekali! Mahkota hias pesisir terpasang rapi di kepalamu.',
          wrongZoneHint: 'Ups, mahkota hias dipasang di kepala ya!',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi busana pesisir Raja Ampat (Suku Maya/Matbat/Betew/Biak) yang sopan bagi pelajar SD-SMP dengan replika hiasan kepala.',
        },
        {
          id: 'baju_tenun_rumbai_raja_ampat',
          name: 'Tunik Lengan Panjang Motif Pesisir',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's18_attire_putra_baju',
          introText:
            'Sekarang pasangkan atasan tunik berlengan panjang sopan dengan selempang manik pesisir Raja Ampat di bagian badan.',
          fittedPraise: 'Rapi sekali! Motif ombak dan karang pesisir tampak cerah di badanmu.',
          wrongZoneHint: 'Atasan tunik ini dipakai di bagian badan ya!',
        },
        {
          id: 'rok_rumbai_raja_ampat',
          name: 'Kain Lilit & Rumbai Serat Sagu Sopan',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's18_attire_putra_kain',
          introText:
            'Terakhir, pasangkan kain lilit bermotif laut Raja Ampat beraksen rumbai anyaman serat sagu di bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana adat pesisir Raja Ampat! Ayo berkaca di cermin.',
          wrongZoneHint: 'Kain lilit beraksen rumbai dipasang di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'mahkota_cenderawasih_raja_ampat',
          name: 'Mahkota Hias Pesisir Raja Ampat',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's18_attire_putri_kepala',
          introText:
            'Ini mahkota hias anyaman halus bermotif laut Raja Ampat. Ayo pasangkan di bagian kepala.',
          fittedPraise: 'Indah sekali! Mahkota hias pesisir tampak anggun di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya!',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penamaan dan pola mahkota hias pesisir suku Maya/Matbat/Betew/Biak Raja Ampat untuk siswa.',
        },
        {
          id: 'baju_tenun_rumbai_raja_ampat',
          name: 'Tunik Sopan & Kalung Manik Pesisir',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's18_attire_putri_baju',
          introText:
            'Ini atasan tunik berlengan panjang sopan berhias kalung manik pesisir warna-warni. Pasang di bagian badan.',
          fittedPraise: 'Manis sekali! Tunik dan manik-manik pesisir terlihat serasi.',
          wrongZoneHint: 'Yuk arahkan ke badan!',
        },
        {
          id: 'rok_rumbai_raja_ampat',
          name: 'Kain Lilit & Rumbai Serat Sagu Sopan',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's18_attire_putri_kain',
          introText:
            'Terakhir, pasangkan kain lilit berhias rumbai anyaman sagu yang rapi di bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana pesisir Raja Ampat! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Kain lilit ini dipakai di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'mahkota_hijab_raja_ampat',
          name: 'Mahkota Hias Pesisir di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's18_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi! Kita pasangkan mahkota hias pesisir Raja Ampat tepat di atas hijab di bagian kepala.',
          fittedPraise: 'Serasi dan sopan sekali! Mahkotanya berkilau manis di atas hijabmu.',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'baju_tenun_rumbai_raja_ampat',
          name: 'Tunik Sopan & Manik Pesisir Raja Ampat',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's18_attire_hijab_baju',
          introText:
            'Ini atasan tunik berlengan panjang sopan berhias manik pesisir untuk bagian badan.',
          fittedPraise: 'Cantik sekali! Tunik pesisir sangat serasi bersama hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan!',
        },
        {
          id: 'rok_rumbai_raja_ampat',
          name: 'Kain Lilit & Rumbai Serat Sagu',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's18_attire_hijab_kain',
          introText:
            'Terakhir, ini kain lilit bermotif laut Raja Ampat beraksen anyaman sagu untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Raja Ampat berhijab! Ayo berkaca di cermin.',
          wrongZoneHint: 'Hampir pas! Kain lilit dipakai di bagian pinggang ya.',
        },
      ],
    },
  },
  papua_baliem_noken: {
    id: 'papua_baliem_noken',
    stageLevel: 19,
    province: 'Papua Pegunungan',
    tribeName: 'Suku Dani & Suku Lani',
    guideSpeakerName: 'Bapak Silas',
    collectionName: 'Busana Pegunungan Lembah Baliem & Tas Noken',
    shortDescription:
      'Penyesuaian busana pelajar SD–SMP yang hangat dan sopan untuk Pegunungan Tengah Papua, dilengkapi tas anyaman Noken warisan budaya dunia UNESCO.',
    accentHex: '#15803d',
    mirrorAudioPrefix: 's19_cermin_pujian',
    variantNames: {
      putra: 'Tunik Hangat & Tas Noken · Putra Baliem',
      putri: 'Tunik Hangat & Tas Noken · Putri Baliem',
      hijab: 'Tunik Hangat Berhijab & Tas Noken Baliem',
    },
    mirrorPraise: {
      putra:
        'Wa wa wa! Busana pegunungan yang hangat dan tas Noken anyaman tangan tampak rapi dan berwibawa di cermin!',
      putri:
        'Wa wa wa! Tunik pegunungan yang hangat, ikat anyaman, dan Tas Noken UNESCO tampak manis sekali di cermin!',
      hijab:
        'Wa wa wa! Busana pegunungan yang sopan, Tas Noken, dan hijabmu tampak hangat serta serasi sekali!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'hiasan_baliem_noken',
          name: 'Ikat Kepala Anyaman Serat Alam Baliem',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's19_attire_putra_kepala',
          introText:
            'Ini ikat kepala anyaman serat alam khas pegunungan Lembah Baliem. Ayo pasang di bagian kepala.',
          fittedPraise: 'Keren! Ikat kepala anyaman Baliem terpasang rapi.',
          wrongZoneHint: 'Ikat kepala ini dipasang di kepala ya!',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi busana pelajar SD-SMP untuk Suku Dani & Suku Lani dengan atasan sopan dan Tas Noken UNESCO (tanpa pakaian terbuka).',
        },
        {
          id: 'baju_tenun_baliem',
          name: 'Tunik Hangat & Selempang Manik Pegunungan',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's19_attire_putra_baju',
          introText:
            'Di Lembah Baliem udaranya sejuk sekali! Pasang tunik berlengan panjang hangat berhias manik adat di bagian badan.',
          fittedPraise: 'Mantap! Tunik hangat dan manik adat Baliem pas sekali di badanmu.',
          wrongZoneHint: 'Tunik hangat ini dipakai di bagian badan ya!',
        },
        {
          id: 'tas_noken_baliem',
          name: 'Tas Noken Anyaman & Kain Lilit Sopan',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang & Bahu',
          audioId: 's19_attire_putra_kain',
          introText:
            'Terakhir, pasangkan kain lilit hangat beserta tas Noken anyaman tangan yang diakui UNESCO!',
          fittedPraise: 'Lengkap sudah busana Lembah Baliem dengan Noken! Ayo berkaca di cermin.',
          wrongZoneHint: 'Pasangkan tas Noken dan kain lilit di bagian pinggang ya!',
        },
      ],
      putri: [
        {
          id: 'hiasan_baliem_noken',
          name: 'Ikat Kepala Anyaman & Manik Baliem',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's19_attire_putri_kepala',
          introText:
            'Ini ikat kepala anyaman khas Lembah Baliem yang dihiasi manik sederhana. Ayo pasang di kepala.',
          fittedPraise: 'Anggun sekali! Ikat kepala anyaman Baliem tampak manis di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya!',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi sopan untuk siswi SD-SMP mengenakan tunik hangat dan Tas Noken khas Lembah Baliem.',
        },
        {
          id: 'baju_tenun_baliem',
          name: 'Tunik Hangat Lembah Baliem',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's19_attire_putri_baju',
          introText:
            'Ini tunik berlengan panjang hangat berhias manik pegunungan untuk menjaga tubuh dari hawa sejuk Baliem. Pasang di badan.',
          fittedPraise: 'Rapi sekali! Tunik pegunungan ini terasa hangat dan sopan.',
          wrongZoneHint: 'Yuk arahkan ke badan!',
        },
        {
          id: 'tas_noken_baliem',
          name: 'Tas Noken Anyaman & Kain Rumbai Sopan',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang & Bahu',
          audioId: 's19_attire_putri_kain',
          introText:
            'Terakhir, pasangkan kain sopan beraksen serat alam bersama tas Noken anyaman khas mama-mama Papua!',
          fittedPraise: 'Lengkap sudah busana Baliem dan Noken! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Pasangkan kain dan tas Noken di bagian pinggang ya!',
        },
      ],
      hijab: [
        {
          id: 'hiasan_hijab_baliem',
          name: 'Ikat Kepala Anyaman Baliem di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's19_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi! Kita pasangkan ikat kepala anyaman Lembah Baliem tepat di atas hijab di bagian kepala.',
          fittedPraise: 'Serasi dan sopan sekali! Ikat anyaman Baliem tampak manis di atas hijabmu.',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'baju_tenun_baliem',
          name: 'Tunik Hangat Lembah Baliem',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's19_attire_hijab_baju',
          introText:
            'Ini tunik berlengan panjang hangat berhias manik pegunungan untuk bagian badan.',
          fittedPraise: 'Cantik sekali! Tunik hangat Baliem sangat serasi bersama hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan!',
        },
        {
          id: 'tas_noken_baliem',
          name: 'Tas Noken Anyaman & Kain Sopan',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang & Bahu',
          audioId: 's19_attire_hijab_kain',
          introText:
            'Terakhir, ini tas Noken anyaman UNESCO beserta kain lilit hangat di bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Baliem berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Pasangkan tas Noken dan kain lilit di bagian pinggang ya.',
        },
      ],
    },
  },
  papua_asmat_marind: {
    id: 'papua_asmat_marind',
    stageLevel: 20,
    province: 'Papua Selatan',
    tribeName: 'Suku Asmat & Suku Marind',
    guideSpeakerName: 'Mama Yosefa',
    collectionName: 'Busana Ukiran Suku Asmat & Suku Marind',
    shortDescription:
      'Penyesuaian busana pelajar SD–SMP bermotif tiga warna suci Suku Asmat (merah tanah oker, putih kapur, hitam arang) dan rumbai sagu rapi dari pesisir Marind Merauke.',
    accentHex: '#b91c1c',
    mirrorAudioPrefix: 's20_cermin_pujian',
    variantNames: {
      putra: 'Tunik Ukiran Asmat & Rumbai Marind · Putra',
      putri: 'Tunik Ukiran Asmat & Rumbai Marind · Putri',
      hijab: 'Tunik Ukiran Asmat & Rumbai Marind · Hijab',
    },
    mirrorPraise: {
      putra:
        'Luar biasa! Motif ukiran merah-putih-hitam khas Asmat dan rumbai sagu Merauke tampak megah di cermin!',
      putri:
        'Indah sekali! Motif tiga warna Asmat, kalung biji alam, dan rumbai Marind tampak anggun di cermin!',
      hijab:
        'Serasi dan bermartabat sekali! Busana motif ukiran Asmat dan rumbai Marind tampak megah bersama hijabmu!',
    },
    partsByStyle: {
      putra: [
        {
          id: 'mahkota_asmat_marind',
          name: 'Mahkota Anyaman Tiga Warna Asmat-Marind',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's20_attire_putra_kepala',
          introText:
            'Ini mahkota anyaman bermotif tiga warna khas Suku Asmat dan Suku Marind: merah tanah oker, putih kapur, dan hitam arang. Pasang di kepala!',
          fittedPraise: 'Gagah sekali! Mahkota anyaman tiga warna terpasang mantap di kepalamu.',
          wrongZoneHint: 'Mahkota ini dipasang di bagian kepala ya!',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Penyesuaian sederhana busana sopan bagi siswa SD-SMP dengan memadukan unsur motif ukiran Suku Asmat dan anyaman Suku Marind Merauke.',
        },
        {
          id: 'baju_ukir_asmat_marind',
          name: 'Tunik Sopan Motif Ukiran Asmat',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's20_attire_putra_baju',
          introText:
            'Sekarang pasangkan atasan tunik berlengan panjang sopan dengan motif garis ukiran Suku Asmat di bagian badan.',
          fittedPraise: 'Mantap! Garis ukiran merah-putih-hitamnya tampak tegas dan penuh makna.',
          wrongZoneHint: 'Atasan tunik motif ukiran ini dipakai di bagian badan ya!',
        },
        {
          id: 'kain_rumbai_asmat_marind',
          name: 'Kain Lilit & Rumbai Anyaman Sagu Marind',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's20_attire_putra_kain',
          introText:
            'Terakhir, pasangkan kain lilit berhias rumbai anyaman serat sagu khas pesisir Marind di bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Papua Selatan! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Kain lilit berhias rumbai dipasang di bagian pinggang ya.',
        },
      ],
      putri: [
        {
          id: 'mahkota_asmat_marind',
          name: 'Mahkota Anyaman Asmat & Marind',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala',
          audioId: 's20_attire_putri_kepala',
          introText:
            'Ini mahkota anyaman halus tiga warna khas Suku Asmat dan Suku Marind Merauke. Pasang di kepala.',
          fittedPraise: 'Indah sekali! Mahkota anyamannya tampak serasi di kepalamu.',
          wrongZoneHint: 'Coba arahkan ke kepala ya!',
          catatanVerifikasi: 'PERLU_DICEK',
          catatanDetail:
            'Adaptasi sopan hiasan kepala dan motif Asmat-Marind untuk siswi SD-SMP.',
        },
        {
          id: 'baju_ukir_asmat_marind',
          name: 'Tunik Sopan Motif Ukiran & Kalung Biji',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's20_attire_putri_baju',
          introText:
            'Ini atasan tunik berlengan panjang sopan bermotif ukiran tiga warna Asmat lengkap dengan hiasan kalung biji alam. Pasang di badan.',
          fittedPraise: 'Cantik sekali! Tunik bermotif ukiran Asmat tampak cerah dan rapi.',
          wrongZoneHint: 'Yuk arahkan ke badan!',
        },
        {
          id: 'kain_rumbai_asmat_marind',
          name: 'Kain Lilit & Rumbai Sagu Marind',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's20_attire_putri_kain',
          introText:
            'Terakhir, pasangkan kain lilit berhias rumbai serat sagu khas Marind di bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Suku Asmat dan Marind! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Kain lilit ini dipakai di bagian pinggang ya.',
        },
      ],
      hijab: [
        {
          id: 'mahkota_hijab_asmat_marind',
          name: 'Mahkota Anyaman Tiga Warna di Atas Hijab',
          targetZone: 'kepala',
          targetZoneLabel: 'Kepala (Di Atas Hijab)',
          audioId: 's20_attire_hijab_kepala',
          introText:
            'Hijabmu tetap terjaga rapi! Kita pasangkan mahkota anyaman tiga warna Asmat-Marind tepat di atas hijab di bagian kepala.',
          fittedPraise: 'Serasi dan sopan sekali! Mahkota anyamannya tampak megah di atas hijabmu.',
          wrongZoneHint: 'Coba pasang di bagian kepala ya, tepat di atas hijabmu.',
        },
        {
          id: 'baju_ukir_asmat_marind',
          name: 'Tunik Sopan Motif Ukiran Asmat',
          targetZone: 'badan',
          targetZoneLabel: 'Badan',
          audioId: 's20_attire_hijab_baju',
          introText:
            'Ini tunik berlengan panjang sopan bermotif ukiran tiga warna Suku Asmat untuk bagian badan.',
          fittedPraise: 'Indah sekali! Tunik motif ukiran sangat serasi bersama hijabmu.',
          wrongZoneHint: 'Yuk arahkan ke badan!',
        },
        {
          id: 'kain_rumbai_asmat_marind',
          name: 'Kain Lilit & Rumbai Sagu Marind',
          targetZone: 'pinggang',
          targetZoneLabel: 'Pinggang',
          audioId: 's20_attire_hijab_kain',
          introText:
            'Terakhir, ini kain lilit berhias rumbai serat sagu khas Marind untuk bagian pinggang.',
          fittedPraise: 'Lengkap sudah busana Papua Selatan berhijab! Ayo berkaca di cermin besar.',
          wrongZoneHint: 'Kain lilit dipakai di bagian pinggang ya.',
        },
      ],
    },
  },
};

export const ALL_TRADITIONAL_ATTIRES: TraditionalAttireCatalogEntry[] = Object.values(
  TRADITIONAL_ATTIRE_CATALOG
);

export const ATTIRE_ZONE_LABELS: Record<AttireBodyZone, string> = {
  kepala: 'Kepala',
  badan: 'Badan',
  pinggang: 'Pinggang',
};

export function getTraditionalAttireEntry(
  id: TraditionalAttireId | null | undefined
): TraditionalAttireCatalogEntry | null {
  if (!id || id === 'none') return null;
  return TRADITIONAL_ATTIRE_CATALOG[id] ?? null;
}

/** Backward-compatible alias used by LiveCultureScene */
export const getTraditionalAttireById = getTraditionalAttireEntry;

export function getAttirePartsForStyle(
  attireId: TraditionalAttireId | null | undefined,
  bodyStyle: BodyStyle
): AttirePartSpec[] {
  const entry = getTraditionalAttireEntry(attireId);
  if (!entry) return [];
  return entry.partsByStyle[bodyStyle] ?? entry.partsByStyle.putra;
}
