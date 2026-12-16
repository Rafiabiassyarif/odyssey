import type { CultureSceneDefinition } from './types';

/**
 * Stage 12 — Suku Banjar (Kalimantan Selatan)
 *
 * Penekanan budaya penting:
 * - Rumah Bubungan Tinggi: rumah panggung khas Suku Banjar dengan atap tengah menjulang
 *   tinggi dan curam, hiasan silang di puncak, ruang sayap kiri-kanan (anjung), dan teras
 *   depan bertingkat (palatar). BUKAN rumah panjang Betang/Radakng.
 * - Pasar Terapung & Menara Pandang Siring Banjarmasin: kehidupan sungai dengan perahu
 *   kayu jukung yang membawa hasil kebun & kue tradisional. BUKAN model Tugu Khatulistiwa.
 * - Busana adat Baamar Galung Pancar Matahari (dengan Laung untuk putra & mahkota ramah hijab).
 * - Kuliner Soto Banjar berkuah harum kayu manis dan cengkeh bersama Acil Halimah.
 * - PERLU_DICEK: Ejaan frasa sapaan ramah bahasa Banjar untuk siswa SD–SMP
 *   ("Apa habar, sanak?", "Ulun handak manukar...", "Tarima kasih, Acil!") serta ringkasan
 *   penamaan bagian rumah (Atap Bubungan Tinggi, Anjung, Palatar).
 *
 * Pemeran suara bebas bentrok:
 * - Acil Rahmah (Pemandu Rumah Bubungan Tinggi & Sanggar Busana, perempuan, F4)
 * - Paman Zainal (Pemandu Pasar Terapung & Menara Pandang Siring, laki-laki, M1)
 * - Acil Halimah (Juru Masak Soto Banjar, perempuan, F1)
 *
 * Aksi unik khas Stage 12:
 * - belanja_perahu_banjar — Berbelanja dari perahu jukung sambil menyapa penjual dengan bahasa Banjar
 */
export const STAGE_12_BANJAR_SCENE: CultureSceneDefinition = {
  level: 12,
  sceneId: 'stage_12_banjar_kalsel',
  siteName: 'Rumah Bubungan Tinggi Banjar',
  province: 'Kalimantan Selatan',
  guideName: 'Acil Rahmah',
  guideGender: 'female',
  monumentSiteName: 'Pasar Terapung & Menara Pandang Siring',
  monumentGuideName: 'Paman Zainal',
  monumentGuideGender: 'male',
  attireId: 'banjar_baamar_galung',
  dishId: 'soto_banjar',
  proximityAudioId: 's12_sapa_dekat',
  proximityGreeting:
    'Apa habar, sanak? Selamat datang di Kalimantan Selatan! Ayo mengenal Rumah Bubungan Tinggi dan Pasar Terapung bersama Acil Rahmah!',
  proximityBubble: 'Apa Habar, Sanak?',
  selesaiAudioId: 's12_penutup_kuis',
  selesaiBubble: 'Bungas Banar!',
  selesaiTeks:
    'Terima kasih sudah belajar menghormati arsitektur Rumah Bubungan Tinggi Suku Banjar, berbelanja ramah dari perahu jukung di Pasar Terapung, mengenakan Baamar Galung Pancar Matahari, dan memasak Soto Banjar!',
  stops: [
    { id: 'tangga', label: 'Atap Bubungan Tinggi' },
    { id: 'kolong', label: 'Anjung Kiri-Kanan' },
    { id: 'ukiran', label: 'Teras Palatar' },
    { id: 'situs', label: 'Pasar Terapung' },
    { id: 'aksi_khas', label: 'Belanja Perahu' },
    { id: 'busana', label: 'Baamar Galung' },
    { id: 'kuliner', label: 'Soto Banjar' },
  ],
  waypoints: {
    salam: {
      guideLocal: [-1.5, 0, 5.5],
      guideLookAtLocal: [0.3, 0, 6.1],
      playerLocal: [1.1, 0, 6.4],
      playerLookAtLocal: [-1.3, 0, 5.5],
    },
    tangga: {
      guideLocal: [-2.6, 0, 5.0],
      guideLookAtLocal: [0, 5.4, 0],
      playerLocal: [1.3, 0, 5.4],
      playerLookAtLocal: [0, 5.4, 0],
    },
    kolong: {
      guideLocal: [-2.8, 0, 4.5],
      guideLookAtLocal: [2.4, 2.4, 0],
      playerLocal: [1.2, 0, 4.9],
      playerLookAtLocal: [-2.4, 2.4, 0],
    },
    ukiran: {
      guideLocal: [-2.2, 0, 4.8],
      guideLookAtLocal: [0, 1.5, 3.0],
      playerLocal: [1.2, 0, 5.2],
      playerLookAtLocal: [0, 1.5, 3.0],
    },
    situs: {
      anchor: 'monument',
      guideLocal: [-2.4, 0, 5.4],
      guideLookAtLocal: [0.2, 1.6, 0],
      playerLocal: [1.3, 0, 5.9],
      playerLookAtLocal: [0, 1.8, 0],
    },
    aksi_khas: {
      anchor: 'monument',
      guideLocal: [-2.3, 0, 5.2],
      guideLookAtLocal: [0, 0.8, 1.2],
      playerLocal: [1.2, 0, 5.6],
      playerLookAtLocal: [0, 0.8, 1.2],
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
      posLocal: [1.0, 3.5, 11.4],
      lookLocal: [0, 4.6, 0],
    },
    kolong: {
      posLocal: [0.8, 2.5, 10.2],
      lookLocal: [0, 2.4, 0.2],
    },
    ukiran: {
      posLocal: [0.7, 2.3, 9.2],
      lookLocal: [0, 1.6, 2.6],
    },
    situs: {
      anchor: 'monument',
      posLocal: [0.9, 3.3, 11.4],
      lookLocal: [0.2, 2.0, -0.4],
    },
    aksi_khas: {
      anchor: 'monument',
      posLocal: [0.4, 3.0, 10.2],
      lookLocal: [0, 0.8, 1.0],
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
    // 1. Salam di Depan Rumah Bubungan Tinggi Banjar
    {
      id: 's12_salam_1',
      pembicara: 'Acil Rahmah',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Apa habar, sanak? Saya Acil Rahmah dari Kalimantan Selatan! Di belakang kita berdiri Rumah Bubungan Tinggi, rumah adat kebanggaan Suku Banjar yang atap tengahnya menjulang tinggi dan anggun.',
      audioId: 's12_salam_1',
      emosi: 'happy',
      gerak: 'melambai',
      titikTujuan: 'salam',
      sasaranKamera: 'percakapan',
      objekDisorot: null,
      bubble: 'Apa Habar, Sanak?',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'sapa_balik_banjar',
            label: 'Kabar baik, Acil Rahmah! Atap Rumah Bubungan Tinggi memang tinggi sekali ya!',
            voiceKeywords: ['kabar', 'baik', 'acil', 'atap', 'tinggi'],
            benar: true,
            balasanPemandu:
              'Wah, ramah sekali! Atap yang tinggi dan curam itu membantu air hujan cepat turun dan menjaga udara di dalam rumah tetap sejuk di tepi sungai.',
            audioIdBalasan: 's12_balas_atap',
            emosiBalasan: 'proud',
            gerakBalasan: 'tertawa',
            bubbleBalasan: 'Ramah Sekali!',
          },
          {
            id: 'tanya_panggilan_acil',
            label: 'Acil itu panggilan sopan dalam bahasa Banjar untuk bibi atau tante ya?',
            voiceKeywords: ['acil', 'panggilan', 'bibi', 'tante', 'banjar'],
            benar: true,
            balasanPemandu:
              'Betul sekali, Nak! Di masyarakat Banjar, kita menyapa perempuan yang lebih tua dengan ramah memakai panggilan Acil, dan laki-laki dengan Paman.',
            audioIdBalasan: 's12_balas_acil',
            emosiBalasan: 'happy',
            gerakBalasan: 'mengangguk',
            bubbleBalasan: 'Pintar Sekali!',
          },
        ],
      },
    },
    // 2. Atap Bubungan Tinggi yang Curam
    {
      id: 's12_atap_bubungan',
      pembicara: 'Acil Rahmah',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Coba perhatikan bagian paling khas rumah ini: atap tengahnya menjulang tajam ke atas dengan hiasan kayu bersilang di puncaknya! Itulah sebabnya rumah adat Banjar ini dinamakan Rumah Bubungan Tinggi.',
      audioId: 's12_atap_bubungan',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'tangga',
      sasaranKamera: 'tangga',
      objekDisorot: 'atap_bubungan_tinggi',
      perhentian: 'tangga',
      bubble: 'Atap Bubungan Tinggi',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'atap_bubungan_tinggi',
        judulAksi: 'Amati Atap Bubungan Tinggi',
        labelTombol: 'Sentuh Atap Bubungan Tinggi',
        petunjukSingkat: 'Sentuh atap curam yang menjulang tinggi di bagian tengah rumah adat Banjar.',
        targetKetukan: 1,
        hasilSingkat: 'Atap Bubungan Tinggi yang curam mengalirkan hujan deras dengan cepat dan memberi sirkulasi udara sejuk!',
      },
    },
    // 3. Ruang Sayap Kiri-Kanan (Anjung)
    {
      id: 's12_anjung_banjar',
      pembicara: 'Acil Rahmah',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Di sisi kiri dan kanan ruang utama terdapat ruang sayap bernama Anjung. Kedua Anjung yang seimbang ini memberi ruang istirahat bagi keluarga sekaligus membuat bentuk rumah tampak gagah.',
      audioId: 's12_anjung_banjar',
      emosi: 'warm',
      gerak: 'menjelaskan',
      titikTujuan: 'kolong',
      sasaranKamera: 'kolong',
      objekDisorot: 'anjung_banjar',
      perhentian: 'kolong',
      bubble: 'Anjung Kiri & Kanan',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'anjung_banjar',
        judulAksi: 'Periksa Ruang Sayap Anjung',
        labelTombol: 'Sentuh Anjung Banjar',
        petunjukSingkat: 'Sentuh ruang sayap kiri atau kanan (Anjung) Rumah Bubungan Tinggi sebanyak 2 kali.',
        targetKetukan: 2,
        labelProgres: 'Sisi Anjung diamati',
        hasilSingkat: 'Anjung kiri dan kanan yang simetris membuat Rumah Bubungan Tinggi terlihat seimbang dan lapang!',
      },
    },
    // 4. Teras Depan Palatar
    {
      id: 's12_palatar_banjar',
      pembicara: 'Acil Rahmah',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Bagian depan ini adalah Palatar, teras kayu bertingkat tempat keluarga Banjar menyambut tamu dengan sopan. Karena banyak rumah Banjar berdiri dekat sungai, pondasinya dibangun di atas tiang panggung.',
      audioId: 's12_palatar_banjar',
      emosi: 'warm',
      gerak: 'menunjuk',
      titikTujuan: 'ukiran',
      sasaranKamera: 'ukiran',
      objekDisorot: 'palatar_banjar',
      perhentian: 'ukiran',
      bubble: 'Teras Palatar Ramah',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'palatar_banjar',
        judulAksi: 'Amati Teras Depan Palatar',
        labelTombol: 'Sentuh Palatar Banjar',
        petunjukSingkat: 'Sentuh teras kayu Palatar di bagian depan Rumah Bubungan Tinggi.',
        targetKetukan: 1,
        hasilSingkat: 'Palatar menjadi beranda hangat tempat tuan rumah Banjar menyapa dan menjamu tamu!',
      },
    },
    // 5. Pasar Terapung & Menara Pandang Siring Banjarmasin — Paman Zainal
    {
      id: 's12_pasar_terapung_intro',
      pembicara: 'Paman Zainal',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'male',
      teks: 'Selamat pagi di Pasar Terapung dan Menara Pandang Siring, Banjarmasin! Saya Paman Zainal. Di Kota Seribu Sungai ini, banyak pedagang berjualan hasil kebun dan kue tradisional di atas perahu kayu yang disebut jukung!',
      audioId: 's12_pasar_terapung_intro',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'situs',
      sasaranKamera: 'situs',
      objekDisorot: null,
      perhentian: 'situs',
      bubble: 'Kota Seribu Sungai!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'tanya_topi_tanggui',
            label: 'Topi lebar dari daun nipah yang dipakai penjual di perahu jukung itu namanya apa, Paman?',
            voiceKeywords: ['topi', 'lebar', 'tanggui', 'perahu', 'jukung'],
            benar: true,
            balasanPemandu:
              'Itu namanya Tanggui! Tanggui melindungi para Acil penjual dari terik matahari pagi maupun gerimis saat mendayung perahu jukung di sungai.',
            audioIdBalasan: 's12_balas_tanggui',
            emosiBalasan: 'happy',
            gerakBalasan: 'menjelaskan',
            bubbleBalasan: 'Topi Tanggui!',
          },
          {
            id: 'tanya_menara_siring',
            label: 'Menara biru keemasan di tepi sungai itu Menara Pandang Siring ya, Paman?',
            voiceKeywords: ['menara', 'siring', 'pandang', 'sungai', 'tepi'],
            benar: true,
            balasanPemandu:
              'Benar sekali! Dari atas Menara Pandang Siring, pengunjung bisa melihat pemandangan Sungai Martapura dan ramainya perahu jukung di Pasar Terapung.',
            audioIdBalasan: 's12_balas_menara',
            emosiBalasan: 'proud',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Menara Pandang Siring!',
          },
        ],
      },
    },
    // 6. Aksi Unik Stage 12 — Berbelanja dari Perahu Jukung dengan Bahasa Banjar!
    {
      id: 's12_aksi_belanja_perahu',
      pembicara: 'Paman Zainal',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'male',
      teks: 'Lihat, tiga perahu jukung merapat ke tepian! Ayo berbelanja tiga barang lokal dari perahu sambil menyapa para Acil penjual dengan bahasa Banjar yang sopan.',
      audioId: 's12_aksi_belanja_perahu',
      emosi: 'excited',
      gerak: 'melambai',
      titikTujuan: 'aksi_khas',
      sasaranKamera: 'aksi_khas',
      objekDisorot: null,
      perhentian: 'aksi_khas',
      bubble: 'Belanja di Jukung!',
      aksiPemain: {
        tipe: 'belanja_perahu_banjar',
        judulAksi: 'Berbelanja dari Perahu Jukung Pasar Terapung',
        petunjukSingkat:
          'Pilih 3 perahu jukung untuk menyapa penjual dalam bahasa Banjar dan membeli buah, sayur, serta kue tradisional (sentuh, mouse, atau tombol 1–3 / Spasi).',
        barangList: [
          {
            id: 'limau_banjar',
            nama: 'Jeruk Limau Banjar',
            sapaanBanjar: 'Permisi Acil, ulun handak manukar limau Banjar!',
            artiSapaan: 'Permisi Bibi, saya ingin membeli jeruk Banjar!',
            balasanPenjual: 'Inggih Nak, ini limau manis segar dari kebun! Tarima kasih banyak!',
            warnaHex: '#f97316',
          },
          {
            id: 'sayur_sungai',
            nama: 'Sayur Segar Kebun',
            sapaanBanjar: 'Apa habar Acil? Ulun handak manukar sayur segar!',
            artiSapaan: 'Apa kabar Bibi? Saya ingin membeli sayur segar!',
            balasanPenjual: 'Kabar baik, Nak! Sayurnya baru dipetik pagi ini, silakan dibawa!',
            warnaHex: '#16a34a',
          },
          {
            id: 'wadai_banjar',
            nama: 'Wadai (Kue Tradisional Banjar)',
            sapaanBanjar: 'Tarima kasih Acil, ulun manukar wadai Banjar sagan keluarga!',
            artiSapaan: 'Terima kasih Bibi, saya beli kue Banjar untuk keluarga!',
            balasanPenjual: 'Sama-sama, Nak! Wadai Banjar ini hangat dan manis, selamat menikmati!',
            warnaHex: '#eab308',
          },
        ],
        balasanPujian:
          'Ramah dan sopan sekali caramu berbelanja di Pasar Terapung! Para Acil sangat senang disapa dengan bahasa Banjar. Yuk kembali ke Sanggar Busana bersama Acil Rahmah!',
        audioIdPujian: 's12_belanja_pujian',
      },
    },
    // 7. Sanggar Busana — Baamar Galung Pancar Matahari
    {
      id: 's12_busana_intro',
      pembicara: 'Acil Rahmah',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Ayo ke Sanggar Busana Kalimantan Selatan! Di sini kamu bisa mencoba busana adat Baamar Galung Pancar Matahari yang berkilau kuning keemasan dan hijau khas kebesaran Banjar.',
      audioId: 's12_busana_intro',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'sanggar',
      sasaranKamera: 'sanggar',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Baamar Galung!',
      aksiPemain: { tipe: 'pasang_pakaian_adat', attireId: 'banjar_baamar_galung' },
    },
    {
      id: 's12_cermin',
      pembicara: 'Acil Rahmah',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Bungas banar — indah sekali penampilanmu! Busana Baamar Galung Pancar Matahari sudah tersimpan di Lemari Nusantara. Sekarang ayo mencicipi Soto Banjar harum di warung Acil Halimah!',
      audioId: 's12_cermin',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'cermin',
      sasaranKamera: 'cermin',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Bungas Banar!',
      aksiPemain: { tipe: 'pamer_cermin', attireId: 'banjar_baamar_galung' },
    },
    // 8. Sapaan Daerah + Warung Soto Banjar (Acil Halimah)
    {
      id: 's12_warung_sapa',
      pembicara: 'Acil Halimah',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Apa habar, sanak? Saya Acil Halimah, juru masak Soto Banjar! Sebelum memasak kuah harum rempah, yuk coba balas sapaan ramah bahasa Banjar ini!',
      audioId: 's12_warung_sapa',
      emosi: 'warm',
      gerak: 'memberi_salam',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Apa Habar, Sanak?',
      aksiPemain: {
        tipe: 'sapaan_daerah',
        frasa: 'Apa habar, sanak?',
        arti: 'Apa kabar, saudara/sahabat? (Sapaan ramah khas Suku Banjar)',
        balasanPujian:
          'Alhamdulillah kabar baik, Nak! Ayo kita masak Soto Banjar hangat dengan aroma kayu manis, cengkeh, dan perkedel kentang yang lezat!',
        audioIdPujian: 's12_sapaan_pujian',
        dishId: 'soto_banjar',
      },
    },
    {
      id: 's12_warung_masak',
      pembicara: 'Acil Halimah',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Sentuh bahan Soto Banjar di meja: ayam kampung suwir, rempah kayu manis dan cengkeh, ketupat dan soun, perkedel kentang, serta jeruk nipis. Lalu aduk kuahnya bersama Acil Halimah!',
      audioId: 's12_warung_masak',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Masak Soto Banjar!',
      aksiPemain: { tipe: 'masak_makanan_khas', dishId: 'soto_banjar' },
    },
    {
      id: 's12_warung_cerita',
      pembicara: 'Acil Halimah',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Nyaman banar — enak sekali Soto Banjar buatanmu! Wangi rempah kayu manis dan cengkehnya khas Kalimantan Selatan dan resepnya sudah tersimpan di Buku Rasa Nusantara.',
      audioId: 's12_warung_cerita',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'warung_cicip',
      sasaranKamera: 'warung_cicip',
      objekDisorot: null,
      cicipAktif: true,
      perhentian: 'kuliner',
      bubble: 'Nyaman Banar!',
      aksiPemain: { tipe: 'cerita_kuliner', dishId: 'soto_banjar' },
    },
    // 9. Kuis Penutup Stage 12
    {
      id: 's12_kuis_intro',
      pembicara: 'Acil Rahmah',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Seru sekali belajar budaya Suku Banjar di Kalimantan Selatan hari ini! Ayo tutup perjalanan kita dengan kuis singkat bersama Acil Rahmah.',
      audioId: 's12_kuis_intro',
      emosi: 'happy',
      gerak: 'tertawa',
      titikTujuan: 'kuis',
      sasaranKamera: 'kuis',
      objekDisorot: null,
      bubble: 'Siap Kuis Banjar?',
      aksiPemain: { tipe: 'mulai_kuis', labelTombol: 'Mulai Kuis Budaya Banjar' },
    },
  ],
};
