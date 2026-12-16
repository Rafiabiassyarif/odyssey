import type { CultureSceneDefinition } from './types';

/**
 * Stage 14 — Suku Bugis & Suku Makassar (Sulawesi Selatan)
 *
 * Penekanan budaya penting:
 * - Menegaskan bahwa Suku Bugis dan Suku Makassar adalah DUA SUKU BERBEDA di Sulawesi
 *   Selatan yang hidup berdampingan dengan bahasa masing-masing (Bahasa Bugis dan Bahasa
 *   Makassar) serta sejarah bahari yang sama-sama gemilang.
 * - Rumah Adat Balla Lompoa: rumah panggung kayu besar berdenah persegi dengan atap pelana,
 *   tangga berteras peneduh di depan, dan hiasan segitiga bertingkat Timpa Laja.
 * - Situs Ikonik: Kapal Phinisi (perahu kayu tradisional dua tiang dengan tujuh layar
 *   yang diwarisi pengrajin perahu Sulawesi Selatan) dan Benteng Rotterdam (benteng batu
 *   pesisir Makassar).
 * - Busana adat: Baju Bodo (lengan panjang sopan untuk pelajar & ramah hijab) serta Jas Tutu'
 *   dan Songkok Recca dengan sarung sutera Lipa Sabbe.
 * - Kuliner: Coto Makassar berkuah kacang tanah sangrai dan rempah bersama Daeng Halima.
 * - PERLU_DICEK: Detail sapaan lintas bahasa Bugis ("Aga kareba?") & Makassar ("Kareba baji"),
 *   serta rincian historis silsilah penamaan Balla Lompoa Gowa dan jumlah tingkatan Timpa Laja
 *   menurut status sosial bangsawan.
 *
 * Pemeran suara bebas bentrok:
 * - Daeng Rina (Pemandu Balla Lompoa & Sanggar Busana, perempuan, F4)
 * - Daeng Baso (Pemandu Kapal Phinisi & Benteng Rotterdam, laki-laki, M2)
 * - Daeng Halima (Juru Masak Coto Makassar, perempuan, F1)
 *
 * Aksi unik khas Stage 14:
 * - layar_phinisi — Memasang layar secara bertahap pada kapal Phinisi lalu berlayar sebentar
 */
export const STAGE_14_BUGIS_MAKASSAR_SCENE: CultureSceneDefinition = {
  level: 14,
  sceneId: 'stage_14_bugis_makassar_sulsel',
  siteName: 'Balla Lompoa & Budaya Bugis-Makassar',
  province: 'Sulawesi Selatan',
  guideName: 'Daeng Rina',
  guideGender: 'female',
  monumentSiteName: 'Kapal Phinisi & Benteng Rotterdam',
  monumentGuideName: 'Daeng Baso',
  monumentGuideGender: 'male',
  attireId: 'bugis_baju_bodo_jas_tutu',
  dishId: 'coto_makassar',
  proximityAudioId: 's14_sapa_dekat',
  proximityGreeting:
    'Aga kareba? Selamat datang di Sulawesi Selatan! Ayo mengenal kebudayaan Suku Bugis dan Suku Makassar di Balla Lompoa dan Pelabuhan Makassar bersama Daeng Rina!',
  proximityBubble: 'Aga Kareba!',
  selesaiAudioId: 's14_penutup_kuis',
  selesaiBubble: 'Ewako Nusantara!',
  selesaiTeks:
    'Terima kasih sudah belajar menghormati Suku Bugis dan Suku Makassar sebagai dua suku berbeda di Sulawesi Selatan, mengamati Balla Lompoa, mengibarkan layar Kapal Phinisi di dekat Benteng Rotterdam, mencoba Baju Bodo dan Jas Tutu\', dan memasak Coto Makassar!',
  stops: [
    { id: 'tangga', label: 'Tangga Balla Lompoa' },
    { id: 'kolong', label: 'Timpa Laja' },
    { id: 'ukiran', label: 'Badan Panggung' },
    { id: 'situs', label: 'Phinisi & Rotterdam' },
    { id: 'aksi_khas', label: 'Layar Phinisi' },
    { id: 'busana', label: 'Baju Bodo & Jas Tutu\'' },
    { id: 'kuliner', label: 'Coto Makassar' },
  ],
  waypoints: {
    salam: {
      guideLocal: [-1.5, 0, 5.5],
      guideLookAtLocal: [0.3, 0, 6.1],
      playerLocal: [1.1, 0, 6.4],
      playerLookAtLocal: [-1.3, 0, 5.5],
    },
    tangga: {
      guideLocal: [-2.2, 0, 4.9],
      guideLookAtLocal: [0, 1.4, 3.2],
      playerLocal: [1.2, 0, 5.2],
      playerLookAtLocal: [0, 1.4, 3.2],
    },
    kolong: {
      guideLocal: [-2.5, 0, 4.9],
      guideLookAtLocal: [0, 4.6, 1.8],
      playerLocal: [1.3, 0, 5.3],
      playerLookAtLocal: [0, 4.6, 1.8],
    },
    ukiran: {
      guideLocal: [-2.4, 0, 4.7],
      guideLookAtLocal: [0, 2.5, 0.8],
      playerLocal: [1.2, 0, 5.1],
      playerLookAtLocal: [0, 2.5, 0.8],
    },
    situs: {
      anchor: 'monument',
      guideLocal: [-2.4, 0, 5.4],
      guideLookAtLocal: [0.2, 2.1, 0],
      playerLocal: [1.3, 0, 5.9],
      playerLookAtLocal: [0, 2.1, 0],
    },
    aksi_khas: {
      anchor: 'monument',
      guideLocal: [-2.2, 0, 5.1],
      guideLookAtLocal: [0.3, 2.2, 1.2],
      playerLocal: [1.2, 0, 5.6],
      playerLookAtLocal: [0.3, 2.2, 1.2],
    },
    sanggar: {
      guideLocal: [5.55, 0, 3.25],
      guideLookAtLocal: [7.6, 0, 1.85],
      playerLocal: [7.6, 0.18, 1.85],
      playerLookAtLocal: [7.9, 1.1, 0.45],
    },
    cermin: {
      guideLocal: [5.55, 0, 3.35],
      guideLookAtLocal: [7.6, 0, 1.85],
      playerLocal: [7.6, 0.18, 1.85],
      playerLookAtLocal: [7.9, 1.1, 0.45],
    },
    warung: {
      guideLocal: [-5.1, 0, 4.6],
      guideLookAtLocal: [-7.4, 0, 2.2],
      playerLocal: [-7.0, 0, 3.7],
      playerLookAtLocal: [-7.5, 1.25, 1.5],
    },
    warung_cicip: {
      guideLocal: [-5.0, 0, 4.6],
      guideLookAtLocal: [-7.4, 0, 2.2],
      playerLocal: [-6.8, 0, 3.5],
      playerLookAtLocal: [-7.3, 1.2, 1.6],
    },
    kuis: {
      guideLocal: [-1.4, 0, 5.4],
      guideLookAtLocal: [0.6, 0, 6.1],
      playerLocal: [1.0, 0, 6.2],
      playerLookAtLocal: [-1.4, 1.1, 5.4],
    },
  },
  cameraShots: {
    percakapan: {
      posLocal: [0.4, 2.55, 10.8],
      lookLocal: [-0.2, 1.7, 4.7],
    },
    tangga: {
      posLocal: [0.8, 2.4, 9.6],
      lookLocal: [0, 1.7, 2.6],
    },
    kolong: {
      posLocal: [1.0, 3.35, 11.0],
      lookLocal: [0, 4.4, 1.4],
    },
    ukiran: {
      posLocal: [0.8, 2.6, 10.0],
      lookLocal: [0, 2.4, 0.6],
    },
    situs: {
      anchor: 'monument',
      posLocal: [0.9, 3.35, 11.6],
      lookLocal: [0, 2.1, -0.2],
    },
    aksi_khas: {
      anchor: 'monument',
      posLocal: [0.6, 3.1, 10.6],
      lookLocal: [0.2, 2.1, 1.0],
    },
    sanggar: {
      posLocal: [8.45, 2.15, 6.25],
      lookLocal: [7.6, 1.2, 1.7],
    },
    cermin: {
      posLocal: [8.35, 1.8, 5.15],
      lookLocal: [7.6, 1.15, 1.55],
    },
    warung: {
      posLocal: [-5.8, 2.35, 6.95],
      lookLocal: [-7.4, 1.35, 1.9],
    },
    warung_cicip: {
      posLocal: [-5.6, 2.05, 6.0],
      lookLocal: [-7.2, 1.25, 2.0],
    },
    kuis: {
      posLocal: [0.2, 2.45, 10.2],
      lookLocal: [-0.2, 1.45, 5.3],
    },
  },
  steps: [
    // 1. Salam & Penegasan Bugis dan Makassar adalah Dua Suku Berbeda
    {
      id: 's14_salam_1',
      pembicara: 'Daeng Rina',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Aga kareba? Saya Daeng Rina dari Sulawesi Selatan! Di provinsi ini hidup berdampingan dua suku besar yang berbeda namun saling menghormati: Suku Bugis dan Suku Makassar, masing-masing dengan bahasa daerahnya sendiri.',
      audioId: 's14_salam_1',
      emosi: 'happy',
      gerak: 'melambai',
      titikTujuan: 'salam',
      sasaranKamera: 'percakapan',
      objekDisorot: null,
      bubble: 'Bugis & Makassar!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'paham_dua_suku_sulsel',
            label: 'Jadi Suku Bugis dan Suku Makassar itu dua suku berbeda di Sulawesi Selatan ya, Daeng!',
            voiceKeywords: ['beda', 'dua', 'suku', 'bugis', 'makassar'],
            benar: true,
            balasanPemandu:
              'Betul sekali, Nak! Keduanya memiliki bahasa Bugis dan bahasa Makassar yang berbeda, namun berbagi semangat maritim yang tangguh serta budaya saling menghormati.',
            audioIdBalasan: 's14_balas_dua_suku',
            emosiBalasan: 'proud',
            gerakBalasan: 'tertawa',
            bubbleBalasan: 'Pintar Sekali!',
          },
          {
            id: 'tanya_balla_lompoa',
            label: 'Rumah panggung kayu besar di belakang itu Balla Lompoa ya, Daeng?',
            voiceKeywords: ['balla', 'lompoa', 'rumah', 'panggung', 'besar'],
            benar: true,
            balasanPemandu:
              'Benar, Nak! Balla Lompoa berarti Rumah Besar dalam bahasa Makassar. Rumah bersejarah dari Kabupaten Gowa ini dibangun di atas tiang kayu ulin yang kokoh.',
            audioIdBalasan: 's14_balas_balla',
            emosiBalasan: 'happy',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Rumah Besar Gowa!',
          },
        ],
      },
    },
    // 2. Tangga & Teras Penyambutan Balla Lompoa
    {
      id: 's14_tangga_balla',
      pembicara: 'Daeng Rina',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Ayo naik lewat tangga kayu berteras ini! Di budaya Bugis dan Makassar, teras depan menjadi tempat menyapa tamu dengan ramah dan sopan sebelum masuk ke ruang utama.',
      audioId: 's14_tangga_balla',
      emosi: 'warm',
      gerak: 'menunjuk',
      titikTujuan: 'tangga',
      sasaranKamera: 'tangga',
      objekDisorot: 'tangga_balla_lompoa',
      perhentian: 'tangga',
      bubble: 'Tangga Penyambutan',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'tangga_balla_lompoa',
        judulAksi: 'Naiki Tangga Depan Balla Lompoa',
        labelTombol: 'Sentuh Tangga Balla Lompoa',
        petunjukSingkat: 'Sentuh tangga kayu berteras di bagian depan Balla Lompoa sebanyak 3 kali untuk melangkah naik.',
        targetKetukan: 3,
        labelProgres: 'Anak tangga dinaiki',
        hasilSingkat: 'Tangga beratap ini menyambut tamu dengan teduh sebelum memasuki ruang utama Balla Lompoa!',
      },
    },
    // 3. Hiasan Segitiga Timpa Laja
    {
      id: 's14_timpa_laja',
      pembicara: 'Daeng Rina',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Lihat bagian segitiga atap pelana di atas sana! Papan segitiga bertingkat warna putih dan emas itu disebut Timpa Laja, ciri khas indah rumah adat Bugis dan Makassar.',
      audioId: 's14_timpa_laja',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'kolong',
      sasaranKamera: 'kolong',
      objekDisorot: 'timpa_laja',
      perhentian: 'kolong',
      bubble: 'Hiasan Timpa Laja',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'timpa_laja',
        judulAksi: 'Amati Segitiga Atap Timpa Laja',
        labelTombol: 'Sentuh Timpa Laja',
        petunjukSingkat: 'Sentuh hiasan segitiga bertingkat Timpa Laja di bagian atas atap pelana Balla Lompoa.',
        targetKetukan: 1,
        hasilSingkat: 'Timpa Laja menjadi penanda kehormatan dan sirkulasi udara di bawah atap pelana Balla Lompoa!',
      },
    },
    // 4. Badan Panggung Kayu Balla Lompoa
    {
      id: 's14_badan_balla',
      pembicara: 'Daeng Rina',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Sekarang amati badan rumah dan kolong tiang kayunya! Seperti rumah panggung Nusantara lainnya, kolong Balla Lompoa melindungi penghuni dari genangan air sekaligus memberi ruang sejuk untuk menenun sarung sutera.',
      audioId: 's14_badan_balla',
      emosi: 'warm',
      gerak: 'menjelaskan',
      titikTujuan: 'ukiran',
      sasaranKamera: 'ukiran',
      objekDisorot: 'badan_balla_lompoa',
      perhentian: 'ukiran',
      bubble: 'Panggung Kayu Kokoh',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'badan_balla_lompoa',
        judulAksi: 'Periksa Badan Panggung Balla Lompoa',
        labelTombol: 'Sentuh Badan Balla Lompoa',
        petunjukSingkat: 'Sentuh dinding kayu dan tiang kolong Balla Lompoa.',
        targetKetukan: 1,
        hasilSingkat: 'Tiang kayu kokoh menjaga Balla Lompoa tetap tegak, sejuk, dan aman di tepi pesisir!',
      },
    },
    // 5. Kapal Phinisi & Benteng Rotterdam — Daeng Baso
    {
      id: 's14_phinisi_rotterdam_intro',
      pembicara: 'Daeng Baso',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'male',
      teks: 'Selamat datang di tepi pantai Makassar! Saya Daeng Baso. Di belakang kita berdiri Benteng Rotterdam yang bersejarah dan Kapal Phinisi berlayar tujuh buatan pengrajin perahu Sulawesi Selatan yang mendunia!',
      audioId: 's14_phinisi_rotterdam_intro',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'situs',
      sasaranKamera: 'situs',
      objekDisorot: null,
      perhentian: 'situs',
      bubble: 'Phinisi & Rotterdam!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'tanya_kapal_phinisi',
            label: 'Mengapa Kapal Phinisi memakai dua tiang utama dan tujuh helai layar, Daeng Baso?',
            voiceKeywords: ['phinisi', 'dua', 'tiang', 'tujuh', 'layar'],
            benar: true,
            balasanPemandu:
              'Tepat sekali, Nak! Dua tiang melambangkan dua kalimat syahadat dan keyakinan, sedangkan tujuh layar melambangkan luasnya tujuh samudra yang siap diarungi pelaut Bugis-Makassar.',
            audioIdBalasan: 's14_balas_phinisi',
            emosiBalasan: 'proud',
            gerakBalasan: 'menjelaskan',
            bubbleBalasan: '2 Tiang 7 Layar!',
          },
          {
            id: 'tanya_benteng_rotterdam',
            label: 'Bangunan batu bercat krem dan beratap genteng merah di belakang kapal itu Benteng Rotterdam ya?',
            voiceKeywords: ['benteng', 'rotterdam', 'batu', 'atap', 'makassar'],
            benar: true,
            balasanPemandu:
              'Benar! Benteng peninggalan masa Kerajaan Gowa yang kemudian bernama Fort Rotterdam ini kini dirawat sebagai saksi sejarah Kota Makassar.',
            audioIdBalasan: 's14_balas_rotterdam',
            emosiBalasan: 'happy',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Benteng Rotterdam!',
          },
        ],
      },
    },
    // 6. Aksi Unik Stage 14 — Memasang Layar Kapal Phinisi & Berlayar Sebentar
    {
      id: 's14_aksi_layar_phinisi',
      pembicara: 'Daeng Baso',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'male',
      teks: 'Sebelum kapal berangkat, ayo bantu Daeng Baso memasang ketujuh layar Phinisi pada dua tiangnya secara bertahap, lalu berlayar sebentar mengarungi ombak Makassar!',
      audioId: 's14_aksi_layar_phinisi',
      emosi: 'excited',
      gerak: 'melambai',
      titikTujuan: 'aksi_khas',
      sasaranKamera: 'aksi_khas',
      objekDisorot: null,
      perhentian: 'aksi_khas',
      bubble: 'Kibarkan Layar Phinisi!',
      aksiPemain: {
        tipe: 'layar_phinisi',
        judulAksi: 'Kibarkan Layar Kapal Phinisi',
        petunjukSingkat:
          'Ikuti 3 tahap memasang layar pada 2 tiang Phinisi lalu berlayar sebentar (sentuh, klik mouse, atau tombol angka 1–3 / Spasi).',
        tahapList: [
          {
            id: 'pasang_layar_utama',
            judul: '1. Naikkan Layar Utama di Dua Tiang',
            keterangan: 'Layar agung dan layar belakang mulai terkembang di kedua tiang kayu ulin.',
            labelTombol: 'Naikkan Layar Utama',
          },
          {
            id: 'pasang_tujuh_layar',
            judul: '2. Kembangkan Layar Atas & Tiga Layar Depan',
            keterangan: 'Ketujuh helai layar Phinisi kini lengkap mengembang menampung angin laut.',
            labelTombol: 'Lengkapi 7 Layar',
          },
          {
            id: 'berlayar_makassar',
            judul: '3. Berlayar Mengarungi Ombak Makassar!',
            keterangan: 'Kapal Phinisi melaju gagah meninggalkan dermaga Benteng Rotterdam!',
            labelTombol: 'Berlayar Sekarang!',
          },
        ],
        balasanPujian:
          'Ewako — hebat sekali! Ketujuh layar Phinisi terkembang gagah di Laut Makassar. Sekarang ayo kembali ke Sanggar Busana bersama Daeng Rina!',
        audioIdPujian: 's14_phinisi_pujian',
      },
    },
    // 7. Sanggar Busana — Baju Bodo & Jas Tutu'
    {
      id: 's14_busana_intro',
      pembicara: 'Daeng Rina',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: "Ayo ke Sanggar Busana Sulawesi Selatan! Kamu akan memakai Baju Bodo atau Jas Tutu' lengkap dengan Songkok Recca keemasan dan sarung sutera tenun Lipa Sabbe yang indah.",
      audioId: 's14_busana_intro',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'sanggar',
      sasaranKamera: 'sanggar',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Baju Bodo & Jas Tutu\'!',
      aksiPemain: { tipe: 'pasang_pakaian_adat', attireId: 'bugis_baju_bodo_jas_tutu' },
    },
    {
      id: 's14_cermin',
      pembicara: 'Daeng Rina',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Makanja ladde — bagus dan anggun sekali! Busana Bugis-Makassar beserta kain sutera Lipa Sabbe sudah tersimpan di Lemari Nusantara. Ayo cicipi Coto Makassar hangat di warung Daeng Halima!',
      audioId: 's14_cermin',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'cermin',
      sasaranKamera: 'cermin',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Anggun Sekali!',
      aksiPemain: { tipe: 'pamer_cermin', attireId: 'bugis_baju_bodo_jas_tutu' },
    },
    // 8. Sapaan Daerah + Warung Coto Makassar (Daeng Halima)
    {
      id: 's14_warung_sapa',
      pembicara: 'Daeng Halima',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Aga kareba, Nak? Saya Daeng Halima, juru masak Coto Makassar! Sebelum kita memasak kuah kacang tanah yang gurih, yuk jawab sapaan ramah bahasa Bugis ini bersama!',
      audioId: 's14_warung_sapa',
      emosi: 'warm',
      gerak: 'memberi_salam',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Aga Kareba?',
      aksiPemain: {
        tipe: 'sapaan_daerah',
        frasa: 'Aga kareba?',
        arti: 'Apa kabar? (Sapaan ramah khas Suku Bugis)',
        balasanPujian:
          'Alhamdulillah kabar baik, Nak! Sekarang ayo kita masak Coto Makassar berkuah kacang sangrai dan rempah hangat!',
        audioIdPujian: 's14_sapaan_pujian',
        dishId: 'coto_makassar',
      },
    },
    {
      id: 's14_warung_masak',
      pembicara: 'Daeng Halima',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Sentuh bahan Coto Makassar di meja: daging sapi empuk, kacang tanah sangrai halus, bumbu rempah ketumbar dan serai, ketupat atau buras, serta bawang goreng dan jeruk nipis. Lalu aduk merata bersama Daeng Halima!',
      audioId: 's14_warung_masak',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Masak Coto Makassar!',
      aksiPemain: { tipe: 'masak_makanan_khas', dishId: 'coto_makassar' },
    },
    {
      id: 's14_warung_cerita',
      pembicara: 'Daeng Halima',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Nyaman sekali Coto Makassar buatanmu! Kuah kacangnya kental gurih dan resep lengkapnya sudah tersimpan rapi di Buku Rasa Nusantara.',
      audioId: 's14_warung_cerita',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'warung_cicip',
      sasaranKamera: 'warung_cicip',
      objekDisorot: null,
      cicipAktif: true,
      perhentian: 'kuliner',
      bubble: 'Gurih Mantap!',
      aksiPemain: { tipe: 'cerita_kuliner', dishId: 'coto_makassar' },
    },
    // 9. Kuis Penutup Stage 14
    {
      id: 's14_kuis_intro',
      pembicara: 'Daeng Rina',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Seru sekali belajar budaya Suku Bugis dan Suku Makassar di Sulawesi Selatan hari ini! Ayo tutup perjalanan kita dengan kuis singkat bersama Daeng Rina.',
      audioId: 's14_kuis_intro',
      emosi: 'happy',
      gerak: 'tertawa',
      titikTujuan: 'kuis',
      sasaranKamera: 'kuis',
      objekDisorot: null,
      bubble: 'Siap Kuis Bugis-Makassar?',
      aksiPemain: { tipe: 'mulai_kuis', labelTombol: 'Mulai Kuis Bugis & Makassar' },
    },
  ],
};
