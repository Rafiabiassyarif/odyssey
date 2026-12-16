import type { GuideGesture } from '../../three/buildTraditionalNpc3D';
import type { TraditionalAttireId, TraditionalDishId } from '../../types/game';
import type { VoiceEmotionTone, VoiceGender } from '../../utils/voice';

/**
 * Generalized interactive traditional-house part IDs across Stages 1–4.
 * Stage 1 (Rumoh Aceh): tangga, kolong, ukiran
 * Stage 2 (Rumah Bolon): pintu_rendah, gorga, tiang_bolon
 * Stage 3 (Rumah Gadang): rangkiang, pasak_kayu, atap_gonjong
 * Stage 4 (Rumah Limas): tangga_limas, lantai_bertingkat, atap_limas
 */
export type CultureHousePartId =
  | 'tangga'
  | 'kolong'
  | 'ukiran'
  | 'pintu_rendah'
  | 'gorga'
  | 'tiang_bolon'
  | 'rangkiang'
  | 'pasak_kayu'
  | 'atap_gonjong'
  | 'tangga_limas'
  | 'lantai_bertingkat'
  | 'atap_limas'
  // Stage 5 — Rumah Kebaya Betawi & Imah Badak Heuay Sunda
  | 'teras_kebaya'
  | 'gigi_balang'
  | 'atap_badak_heuay'
  // Stage 6 — Rumah Joglo Yogyakarta
  | 'pendopo_joglo'
  | 'soko_guru'
  | 'atap_tajug'
  // Stage 7 — Tanean Lanjang Madura
  | 'halaman_tanean'
  | 'deretan_rumah'
  | 'langgar_tanean'
  // Stage 8 — Bale Bali & Gapura Candi Bentar
  | 'candi_bentar_bali'
  | 'bale_bali_utama'
  | 'halaman_natah'
  // Stage 9 — Bale Lumbung Sasak Lombok
  | 'atap_lumbung'
  | 'tiang_lumbung'
  | 'ruang_padi'
  // Stage 10 — Mbaru Niang Wae Rebo (Manggarai, NTT)
  | 'atap_mbaru_niang'
  | 'ruang_lima_tingkat'
  | 'pelataran_wae_rebo'
  // Stage 11 — Rumah Radakng Dayak Kalimantan Barat
  | 'tangga_radakng'
  | 'serambi_radakng'
  | 'tiang_ulin_radakng'
  // Stage 12 — Rumah Bubungan Tinggi Banjar Kalimantan Selatan
  | 'atap_bubungan_tinggi'
  | 'anjung_banjar'
  | 'palatar_banjar'
  // Stage 13 — Rumah Lamin Dayak Kenyah Kalimantan Timur
  | 'ukiran_lamin'
  | 'patung_blontang'
  | 'balai_panjang_lamin'
  // Stage 14 — Balla Lompoa (Bugis & Makassar, Sulawesi Selatan)
  | 'tangga_balla_lompoa'
  | 'timpa_laja'
  | 'badan_balla_lompoa'
  // Stage 15 — Rumah Tongkonan (Toraja, Sulawesi Selatan)
  | 'atap_tongkonan'
  | 'ukiran_passura'
  | 'tiang_tulak_somba'
  // Stage 16 — Rumah Walewangko (Minahasa, Sulawesi Utara)
  | 'dua_tangga_walewangko'
  | 'serambi_walewangko'
  | 'tiang_walewangko'
  // Stage 17 — Rumah Baileo (Ambon & Ternate, Maluku & Maluku Utara)
  | 'batu_pamali_baileo'
  | 'tiang_balai_baileo'
  | 'atap_baileo'
  // Stage 19 — Rumah Honai (Suku Dani & Suku Lani, Lembah Baliem, Papua Pegunungan)
  | 'atap_jerami_honai'
  | 'dinding_bundar_honai'
  | 'pintu_rendah_honai'
  // Stage 20 — Rumah Jew (Suku Asmat, Papua Selatan)
  | 'tiang_ikat_rotan_jew'
  | 'ruang_musyawarah_jew'
  | 'ukiran_tameng_jew';

export type CultureStopId =
  | 'tangga'
  | 'kolong'
  | 'ukiran'
  | 'situs'
  | 'busana'
  | 'aksi_khas'
  | 'kuliner';

export type CultureWaypointId =
  | 'salam'
  | 'tangga'
  | 'kolong'
  | 'kolong_berteduh'
  | 'ukiran'
  | 'situs'
  | 'sanggar'
  | 'cermin'
  | 'aksi_khas'
  | 'warung'
  | 'warung_cicip'
  | 'kuis';

export type CultureCameraTargetId =
  | 'percakapan'
  | 'tangga'
  | 'kolong'
  | 'ukiran'
  | 'ukiran_dekat'
  | 'situs'
  | 'sanggar'
  | 'cermin'
  | 'aksi_khas'
  | 'warung'
  | 'warung_cicip'
  | 'kuis';

export interface CultureReplyOption {
  id: string;
  label: string;
  voiceKeywords: string[];
  /** Optional correctness indicator for gentle comprehension checks (never deducts HP). */
  benar?: boolean;
  /** Unique guide response text for this choice (max 2 short sentences). */
  balasanPemandu: string;
  audioIdBalasan: string;
  emosiBalasan: VoiceEmotionTone;
  gerakBalasan: GuideGesture;
  bubbleBalasan: string;
}

export interface SongketMotifSlotSpec {
  id: string;
  name: string;
  meaning: string;
  symbolKind: 'pucuk_rebung' | 'bintang' | 'bungo' | 'lepus';
  accentColor: string;
  catatanVerifikasi?: 'PERLU_DICEK';
}

export type CulturePlayerAction =
  | {
      tipe: 'lanjut';
      labelTombol?: string;
    }
  | {
      tipe: 'pilih_balasan';
      pilihan: CultureReplyOption[];
    }
  | {
      tipe: 'interaksi_tangga';
      jumlahAnakTangga: number;
      petunjukSingkat: string;
    }
  | {
      tipe: 'interaksi_kolong';
      petunjukSingkat: string;
    }
  | {
      tipe: 'interaksi_ukiran';
      petunjukSingkat: string;
    }
  | {
      tipe: 'interaksi_rumah';
      partId: CultureHousePartId;
      judulAksi: string;
      labelTombol: string;
      petunjukSingkat: string;
      /** Optional multi-tap count (defaults to 1 tap/click/key press) */
      targetKetukan?: number;
      /** Optional label shown after each tap */
      labelProgres?: string;
      /** Optional feedback note shown right after completing the interaction */
      hasilSingkat?: string;
    }
  | {
      tipe: 'pasang_pakaian_adat';
      attireId: Exclude<TraditionalAttireId, 'none'>;
    }
  | {
      tipe: 'pamer_cermin';
      attireId: Exclude<TraditionalAttireId, 'none'>;
    }
  | {
      tipe: 'tari_tortor';
      judulAksi: string;
      petunjukSingkat: string;
      targetKetukan: number;
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'susun_songket';
      judulAksi: string;
      petunjukSingkat: string;
      motifList: SongketMotifSlotSpec[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'balik_kerak_telor';
      judulAksi: string;
      petunjukSingkat: string;
      targetBalikan: number;
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'main_angklung';
      judulAksi: string;
      petunjukSingkat: string;
      targetNada: number;
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'membatik_canting';
      judulAksi: string;
      petunjukSingkat: string;
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'gerak_relief';
      judulAksi: string;
      petunjukSingkat: string;
      panelList: { id: string; judul: string; kisah: string; motifKind: 'perahu' | 'pohon_kalpataru' | 'musyawarah' }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'kenal_kluwek';
      judulAksi: string;
      petunjukSingkat: string;
      tahapList: { id: string; judul: string; penjelasan: string; warnaHex: string; labelTombol: string }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'tari_bali';
      judulAksi: string;
      petunjukSingkat: string;
      gerakList: { id: string; nama: string; petunjuk: string; poseMata: 'tengah' | 'kanan' | 'kiri'; poseTangan: 'agem' | 'lentik' | 'salam' }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'tenun_irama';
      judulAksi: string;
      petunjukSingkat: string;
      targetKetukan: number;
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'main_sasando';
      judulAksi: string;
      petunjukSingkat: string;
      targetPetikan: number;
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'bayangan_khatulistiwa';
      judulAksi: string;
      petunjukSingkat: string;
      waktuList: { id: string; jam: string; sudutMatahari: number; panjangBayangan: number; penjelasan: string }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'belanja_perahu_banjar';
      judulAksi: string;
      petunjukSingkat: string;
      barangList: { id: string; nama: string; sapaanBanjar: string; artiSapaan: string; balasanPenjual: string; warnaHex: string }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'petik_sape';
      judulAksi: string;
      petunjukSingkat: string;
      polaNada: number[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'layar_phinisi';
      judulAksi: string;
      petunjukSingkat: string;
      tahapList: { id: string; judul: string; keterangan: string; labelTombol: string }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'warna_passura';
      judulAksi: string;
      petunjukSingkat: string;
      bidangList: { id: string; nama: string; makna: string; warnaHex: string; namaWarna: string }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'observasi_bunaken';
      judulAksi: string;
      petunjukSingkat: string;
      biotaList: { id: string; nama: string; ciriSingkat: string; pesanRamahKarang: string; warnaHex: string }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'papeda_rempah_maluku';
      judulAksi: string;
      petunjukSingkat: string;
      langkahGulungTarget: number;
      rempahList: {
        id: string;
        nama: string;
        asalPulau: string;
        aroma: string;
        manfaat: string;
        warnaHex: string;
      }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'perahu_cenderawasih_raja_ampat';
      judulAksi: string;
      petunjukSingkat: string;
      posList: {
        id: string;
        nama: string;
        temuan: string;
        aturanAlam: string;
        warnaHex: string;
      }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'bakar_batu_baliem';
      judulAksi: string;
      petunjukSingkat: string;
      lapisanList: {
        id: string;
        nama: string;
        peran: string;
        warnaHex: string;
      }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'ukir_asmat';
      judulAksi: string;
      petunjukSingkat: string;
      motifList: {
        id: string;
        nama: string;
        asalSuku: string;
        bentukVisual: 'ombak' | 'perahu' | 'akar';
        makna: string;
        warnaHex: string;
        catatanVerifikasi?: 'PERLU_DICEK';
      }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'sapaan_pulau_nusantara';
      judulAksi: string;
      petunjukSingkat: string;
      wilayahList: {
        id: string;
        pulau: string;
        namaPemandu: string;
        genderPemandu: VoiceGender;
        suku: string;
        sapaanDaerah: string;
        artiSapaan: string;
        kalimatUtuh: string;
        audioIdSapaan: string;
        warnaHex: string;
      }[];
      balasanPujian: string;
      audioIdPujian: string;
    }
  | {
      tipe: 'sapaan_daerah';
      frasa: string;
      arti: string;
      balasanPujian: string;
      audioIdPujian: string;
      dishId: TraditionalDishId;
    }
  | {
      tipe: 'masak_makanan_khas';
      dishId: TraditionalDishId;
    }
  | {
      tipe: 'cerita_kuliner';
      dishId: TraditionalDishId;
    }
  | {
      tipe: 'mulai_kuis';
      labelTombol: string;
    };

export interface CultureSceneStep {
  id: string;
  pembicara: string;
  /** Optional role override so 3D engine knows whether house guide, secondary guide, monument guide, or chef is speaking */
  pembicaraRole?: 'house_guide' | 'secondary_guide' | 'monument_guide' | 'chef';
  /** Optional speaker gender override when a different character speaks */
  genderPembicara?: VoiceGender;
  teks: string;
  audioId: string;
  emosi: VoiceEmotionTone;
  gerak: GuideGesture;
  titikTujuan: CultureWaypointId;
  sasaranKamera: CultureCameraTargetId;
  objekDisorot: CultureHousePartId | null;
  aksiPemain: CulturePlayerAction;
  /** Optional short 3D emotion bubble text above the active speaker */
  bubble?: string;
  /** Optional weather / visual scene states for this step */
  hujanAktif?: boolean;
  ukiranDiperbesar?: boolean;
  /** Optional tasting state for culinary scene (shows plated dish, student tasting expression & warm steam) */
  cicipAktif?: boolean;
  /** Optional milestone tag shown as visual tour progress */
  perhentian?: CultureStopId;
}

export interface CultureWaypointCoords {
  /** Coordinate anchor: 'house' (default, relative to traditional house) or 'monument' (relative to iconic landmark) */
  anchor?: 'house' | 'monument';
  /** Guide position in local coordinates relative to the anchored landmark group */
  guideLocal: [number, number, number];
  /** Player position in local coordinates relative to the anchored landmark group */
  playerLocal: [number, number, number];
  /** Local point the guide should face once arrived (defaults to player position if omitted) */
  guideLookAtLocal?: [number, number, number];
  /** Local point the player should face once arrived (defaults to guide position if omitted) */
  playerLookAtLocal?: [number, number, number];
  /** Optional position for secondary guide (e.g. Sunda guide conversing with Betawi guide in Stage 5) */
  secondaryGuideLocal?: [number, number, number];
  secondaryGuideLookAtLocal?: [number, number, number];
}

export interface CultureCameraShot {
  /** Coordinate anchor: 'house' (default) or 'monument' */
  anchor?: 'house' | 'monument';
  /** Camera position in local coordinates relative to the anchored landmark group */
  posLocal: [number, number, number];
  /** Camera look-at target in local coordinates relative to the anchored landmark group */
  lookLocal: [number, number, number];
}

export interface CultureSceneDefinition {
  level: number;
  sceneId: string;
  siteName: string;
  province: string;
  guideName: string;
  guideGender: VoiceGender;
  /** Optional co-host guide standing beside the primary house guide (e.g. Teh Neng Sunda alongside Mpok Rina Betawi) */
  secondaryGuideName?: string;
  secondaryGuideGender?: VoiceGender;
  secondaryGuideAccentHex?: number;
  /** Optional iconic landmark guide who greets the student at the situs ikonik stop */
  monumentSiteName?: string;
  monumentGuideName?: string;
  monumentGuideGender?: VoiceGender;
  /** Traditional attire & dish featured in this stage's live experience */
  attireId: Exclude<TraditionalAttireId, 'none'>;
  dishId: TraditionalDishId;
  /** Optional extra attires/dishes visited in the same stage (e.g. Stage 5 visits both Betawi & Sunda) */
  extraAttireIds?: Exclude<TraditionalAttireId, 'none'>[];
  extraDishIds?: TraditionalDishId[];
  /** Optional greeting audio ID when walking near the house guide (defaults to s01_sapa_dekat for Stage 1) */
  proximityAudioId: string;
  proximityGreeting: string;
  proximityBubble: string;
  /** Audio ID & closing message spoken after finishing the live oral quiz */
  selesaiAudioId: string;
  selesaiBubble: string;
  selesaiTeks: string;
  stops: { id: CultureStopId; label: string }[];
  waypoints: Partial<Record<CultureWaypointId, CultureWaypointCoords>> &
    Pick<
      Record<CultureWaypointId, CultureWaypointCoords>,
      'salam' | 'tangga' | 'kolong' | 'ukiran' | 'sanggar' | 'cermin' | 'warung' | 'warung_cicip' | 'kuis'
    >;
  cameraShots: Partial<Record<CultureCameraTargetId, CultureCameraShot>> &
    Pick<
      Record<CultureCameraTargetId, CultureCameraShot>,
      'percakapan' | 'tangga' | 'kolong' | 'ukiran' | 'sanggar' | 'cermin' | 'warung' | 'warung_cicip' | 'kuis'
    >;
  /** Internal cultural verification flag & notes (shown ONLY on Admin page, never on student screens) */
  catatanVerifikasi?: 'PERLU_DICEK';
  catatanDetail?: string;
  steps: CultureSceneStep[];
}
