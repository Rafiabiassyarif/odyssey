import type { CultureSceneDefinition } from './types';

/**
 * Stage 11 — Suku Dayak (Kalimantan Barat)
 *
 * Penekanan budaya penting:
 * - Rumah Radakng: rumah panjang panggung khas Suku Dayak Kalimantan Barat bertiang
 *   kayu ulin tinggi dengan serambi luas (pante) dan tangga kayu bertakik yang menampung
 *   banyak keluarga secara rukun dan bergotong royong.
 * - Tugu Khatulistiwa Pontianak: percobaan interaktif bayangan yang hampir hilang saat
 *   matahari tepat berada di atas garis khatulistiwa (Kulminasi Matahari).
 * - Busana adat King Baba & King Bibinge (adaptasi lengan panjang & ramah hijab untuk pelajar).
 * - Kuliner Bubur Pedas Kalimantan Barat (dengan keterangan menghormati akar tradisi
 *   Melayu Sambas yang dinikmati lintas suku di Kalimantan Barat).
 * - PERLU_DICEK: Pemakaian potongan salam budaya Dayak "Adil ka' talino!" (dari ungkapan
 *   "Adil ka' talino, bacuramin ka' saruga, basengat ka' jubata") sebagai sapaan ramah
 *   pelajar, serta penyebutan bagian serambi panjang "Pante" pada Rumah Radakng.
 *
 * Pemeran suara bebas bentrok:
 * - Ibu Maria Dayak (Pemandu Rumah Radakng & Sanggar Busana, perempuan, F4)
 * - Pak Antonius (Pemandu Tugu Khatulistiwa Pontianak, laki-laki, M2)
 * - Mak Siti Sambas (Juru Masak Bubur Pedas, perempuan, F1)
 *
 * Aksi unik khas Stage 11:
 * - bayangan_khatulistiwa — Percobaan bayangan hampir hilang di Tugu Khatulistiwa
 */
export const STAGE_11_DAYAK_KALBAR_SCENE: CultureSceneDefinition = {
  level: 11,
  sceneId: 'stage_11_dayak_kalbar',
  siteName: 'Rumah Radakng Kalimantan Barat',
  province: 'Kalimantan Barat',
  guideName: 'Pak Antonius',
  guideGender: 'male',
  monumentSiteName: 'Tugu Khatulistiwa Pontianak',
  monumentGuideName: 'Ibu Maria Dayak',
  monumentGuideGender: 'female',
  attireId: 'dayak_king_baba_bibinge',
  dishId: 'bubur_pedas',
  proximityAudioId: 's11_sapa_dekat',
  proximityGreeting:
    "Adil ka' talino! Selamat datang di Kalimantan Barat. Ayo mengenal Rumah Radakng dan Tugu Khatulistiwa bersama Pak Antonius!",
  proximityBubble: "Adil ka' Talino!",
  selesaiAudioId: 's11_penutup_kuis',
  selesaiBubble: 'Hebat Sekali!',
  selesaiTeks:
    'Terima kasih sudah belajar menghormati kebersamaan di Rumah Radakng Suku Dayak, mencoba percobaan bayangan di Tugu Khatulistiwa, mengenakan King Baba dan King Bibinge, serta memasak Bubur Pedas Kalimantan Barat!',
  stops: [
    { id: 'tangga', label: 'Tangga Radakng' },
    { id: 'kolong', label: 'Tiang Kayu Ulin' },
    { id: 'ukiran', label: 'Serambi Panjang' },
    { id: 'situs', label: 'Tugu Khatulistiwa' },
    { id: 'aksi_khas', label: 'Uji Bayangan 0°' },
    { id: 'busana', label: 'King Baba & Bibinge' },
    { id: 'kuliner', label: 'Bubur Pedas' },
  ],
  waypoints: {
    salam: {
      guideLocal: [-1.6, 0, 5.6],
      guideLookAtLocal: [0.3, 0, 6.2],
      playerLocal: [1.1, 0, 6.5],
      playerLookAtLocal: [-1.4, 0, 5.6],
    },
    tangga: {
      guideLocal: [-2.4, 0, 4.7],
      guideLookAtLocal: [0, 1.3, 3.0],
      playerLocal: [1.2, 0, 5.0],
      playerLookAtLocal: [0, 1.3, 3.0],
    },
    kolong: {
      guideLocal: [-3.1, 0, 4.3],
      guideLookAtLocal: [0, 1.1, 1.4],
      playerLocal: [1.3, 0, 4.7],
      playerLookAtLocal: [0, 1.1, 1.4],
    },
    ukiran: {
      guideLocal: [-2.6, 0, 4.8],
      guideLookAtLocal: [0, 3.1, 0.8],
      playerLocal: [1.2, 0, 5.2],
      playerLookAtLocal: [0, 3.1, 0.8],
    },
    situs: {
      anchor: 'monument',
      guideLocal: [-2.3, 0, 5.4],
      guideLookAtLocal: [0.3, 0, 6.0],
      playerLocal: [1.3, 0, 6.0],
      playerLookAtLocal: [0, 2.8, 0],
    },
    aksi_khas: {
      anchor: 'monument',
      guideLocal: [-2.2, 0, 5.3],
      guideLookAtLocal: [0.2, 1.2, 0],
      playerLocal: [1.2, 0, 5.8],
      playerLookAtLocal: [0, 2.4, 0],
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
      guideLocal: [-1.5, 0, 5.5],
      guideLookAtLocal: [0.6, 0, 6.1],
      playerLocal: [1.0, 0, 6.2],
      playerLookAtLocal: [-1.4, 1.1, 5.5],
    },
  },
  cameraShots: {
    percakapan: {
      posLocal: [0.4, 2.55, 10.9],
      lookLocal: [-0.2, 1.7, 4.8],
    },
    tangga: {
      posLocal: [1.1, 2.35, 9.2],
      lookLocal: [0, 1.4, 2.8],
    },
    kolong: {
      posLocal: [0.8, 2.1, 9.6],
      lookLocal: [0, 1.2, 1.2],
    },
    ukiran: {
      posLocal: [0.6, 3.05, 10.6],
      lookLocal: [0, 3.0, 0.6],
    },
    situs: {
      anchor: 'monument',
      posLocal: [0.9, 3.1, 11.4],
      lookLocal: [0, 2.6, 0],
    },
    aksi_khas: {
      anchor: 'monument',
      posLocal: [0.6, 3.3, 10.8],
      lookLocal: [0, 2.4, 0],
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
      posLocal: [0.2, 2.45, 10.3],
      lookLocal: [-0.2, 1.45, 5.3],
    },
  },
  steps: [
    // 1. Salam di Depan Rumah Radakng Kalimantan Barat
    {
      id: 's11_salam_1',
      pembicara: 'Pak Antonius',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Adil ka' talino! Saya Pak Antonius dari Kalimantan Barat. Di belakang kita berdiri Rumah Radakng, rumah panjang panggung khas Suku Dayak yang menjadi tempat tinggal bersama banyak keluarga secara rukun!",
      audioId: 's11_salam_1',
      emosi: 'happy',
      gerak: 'melambai',
      titikTujuan: 'salam',
      sasaranKamera: 'percakapan',
      objekDisorot: null,
      bubble: "Adil ka' Talino!",
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'sapa_balik_kalbar',
            label: "Halo Pak Antonius! Wah, Rumah Radakng panjang sekali, apakah banyak keluarga tinggal bersama?",
            voiceKeywords: ['halo', 'panjang', 'keluarga', 'bersama', 'radakng'],
            benar: true,
            balasanPemandu:
              'Benar sekali, Nak! Satu Rumah Radakng bisa dihuni puluhan keluarga. Semua hidup rukun, saling menjaga, dan bermusyawarah di serambi panjangnya.',
            audioIdBalasan: 's11_balas_rukun',
            emosiBalasan: 'proud',
            gerakBalasan: 'tertawa',
            bubbleBalasan: 'Hidup Rukun!',
          },
          {
            id: 'tanya_kayu_radakng',
            label: 'Kenapa Rumah Radakng dibangun tinggi di atas tiang kayu yang kokoh, Pak?',
            voiceKeywords: ['tinggi', 'tiang', 'kayu', 'kokoh', 'kenapa'],
            benar: true,
            balasanPemandu:
              'Pertanyaan cerdas! Rumah panggung dari kayu ulin yang kuat melindungi warga dari luapan air sungai serta hewan hutan, dan membuat rumah tetap sejuk.',
            audioIdBalasan: 's11_balas_tiang',
            emosiBalasan: 'happy',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Cerdas Sekali!',
          },
        ],
      },
    },
    // 2. Tangga Kayu Bertakik Rumah Radakng
    {
      id: 's11_tangga_radakng',
      pembicara: 'Pak Antonius',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Untuk naik ke atas Rumah Radakng, warga memakai tangga kayu bertakik yang kokoh. Dahulu tangga juga bisa diangkat pada malam hari agar semua penghuni merasa aman.',
      audioId: 's11_tangga_radakng',
      emosi: 'warm',
      gerak: 'menunjuk',
      titikTujuan: 'tangga',
      sasaranKamera: 'tangga',
      objekDisorot: 'tangga_radakng',
      perhentian: 'tangga',
      bubble: 'Tangga Kayu Radakng',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'tangga_radakng',
        judulAksi: 'Periksa Tangga Kayu Rumah Radakng',
        labelTombol: 'Sentuh Tangga Radakng',
        petunjukSingkat: 'Sentuh tangga kayu bertakik di depan Rumah Radakng sebanyak 2 kali untuk mengamati pijakannya.',
        targetKetukan: 2,
        labelProgres: 'Anak tangga diamati',
        hasilSingkat: 'Tangga kayu kokoh menghubungkan halaman kampung dengan serambi tinggi Rumah Radakng!',
      },
    },
    // 3. Tiang Kayu Ulin Tinggi
    {
      id: 's11_tiang_ulin',
      pembicara: 'Pak Antonius',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Lihat deretan tiang gelap yang menopang seluruh rumah panjang ini! Tiang itu dibuat dari kayu ulin atau kayu besi khas Kalimantan yang terkenal sangat keras dan tahan air puluhan tahun.',
      audioId: 's11_tiang_ulin',
      emosi: 'proud',
      gerak: 'menjelaskan',
      titikTujuan: 'kolong',
      sasaranKamera: 'kolong',
      objekDisorot: 'tiang_ulin_radakng',
      perhentian: 'kolong',
      bubble: 'Kayu Ulin Kokoh!',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'tiang_ulin_radakng',
        judulAksi: 'Amati Tiang Kayu Ulin Rumah Radakng',
        labelTombol: 'Sentuh Tiang Kayu Ulin',
        petunjukSingkat: 'Sentuh deretan tiang kayu ulin tinggi di bawah Rumah Radakng.',
        targetKetukan: 1,
        hasilSingkat: 'Kayu ulin khas Kalimantan sangat kuat dan tahan lama menopang rumah panjang banyak keluarga!',
      },
    },
    // 4. Serambi / Pante Panjang
    {
      id: 's11_serambi_radakng',
      pembicara: 'Pak Antonius',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Di bagian atas depan ada serambi terbuka yang sangat panjang, disebut pante. Di sinilah warga Dayak berkumpul, menganyam rotan, bermusyawarah, dan menyambut tamu dengan hangat.',
      audioId: 's11_serambi_radakng',
      emosi: 'warm',
      gerak: 'menunjuk',
      titikTujuan: 'ukiran',
      sasaranKamera: 'ukiran',
      objekDisorot: 'serambi_radakng',
      perhentian: 'ukiran',
      bubble: 'Serambi Pante Luas',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'serambi_radakng',
        judulAksi: 'Amati Serambi Panjang Rumah Radakng',
        labelTombol: 'Sentuh Serambi Radakng',
        petunjukSingkat: 'Sentuh serambi terbuka yang membentang panjang di depan pintu-pintu keluarga Rumah Radakng.',
        targetKetukan: 1,
        hasilSingkat: 'Serambi panjang Rumah Radakng menjadi ruang kebersamaan, gotong royong, dan musyawarah warga!',
      },
    },
    // 5. Tugu Khatulistiwa Pontianak — Ibu Maria Dayak
    {
      id: 's11_tugu_intro',
      pembicara: 'Ibu Maria Dayak',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'female',
      teks: 'Selamat datang di Tugu Khatulistiwa Pontianak, Kalimantan Barat! Saya Ibu Maria. Tugu ini menandai garis lintang nol derajat yang membelah bumi menjadi bagian utara dan selatan.',
      audioId: 's11_tugu_intro',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'situs',
      sasaranKamera: 'situs',
      objekDisorot: null,
      perhentian: 'situs',
      bubble: 'Garis 0° Khatulistiwa!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'tanya_hari_tanpa_bayangan',
            label: 'Benarkah di Tugu Khatulistiwa bayangan benda bisa hampir hilang, Bu?',
            voiceKeywords: ['bayangan', 'hilang', 'benar', 'matahari', 'kulminasi'],
            benar: true,
            balasanPemandu:
              'Betul sekali! Dua kali dalam setahun, sekitar bulan Maret dan September saat tengah hari, matahari berada tepat di atas kepala kita sehingga bayangan tiang hampir tidak terlihat!',
            audioIdBalasan: 's11_balas_kulminasi',
            emosiBalasan: 'excited',
            gerakBalasan: 'menjelaskan',
            bubbleBalasan: 'Kulminasi Matahari!',
          },
          {
            id: 'tanya_lingkaran_tugu',
            label: 'Lingkaran emas dan anak panah di puncak tugu itu melambangkan apa, Bu?',
            voiceKeywords: ['lingkaran', 'emas', 'panah', 'puncak', 'tugu'],
            benar: true,
            balasanPemandu:
              'Lingkaran dan anak panah itu adalah penanda letak garis khatulistiwa di titik nol derajat serta arah mata angin. Yuk sekarang kita coba percobaan bayangannya!',
            audioIdBalasan: 's11_balas_panah',
            emosiBalasan: 'happy',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Ayo Coba Percobaan!',
          },
        ],
      },
    },
    // 6. Aksi Unik Stage 11 — Percobaan Bayangan Hampir Hilang di Khatulistiwa!
    {
      id: 's11_aksi_bayangan',
      pembicara: 'Ibu Maria Dayak',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'female',
      teks: 'Ayo amati posisi matahari dari pagi sampai tepat tengah hari di garis khatulistiwa! Geser waktu matahari secara berurutan dan perhatikan panjang bayangan tiang tugu.',
      audioId: 's11_aksi_bayangan',
      emosi: 'excited',
      gerak: 'menjelaskan',
      titikTujuan: 'aksi_khas',
      sasaranKamera: 'aksi_khas',
      objekDisorot: null,
      perhentian: 'aksi_khas',
      bubble: 'Uji Bayangan 0°!',
      aksiPemain: {
        tipe: 'bayangan_khatulistiwa',
        judulAksi: 'Percobaan Bayangan di Tugu Khatulistiwa',
        petunjukSingkat:
          'Pilih 3 waktu matahari secara berurutan (09.00, 11.00, dan 12.00) dengan sentuhan, mouse, atau tombol 1–3 / Spasi.',
        waktuList: [
          {
            id: 'pagi_09',
            jam: '09.00 WIB (Pagi)',
            sudutMatahari: 45,
            panjangBayangan: 86,
            penjelasan: 'Matahari masih condong di timur, sehingga bayangan tiang tugu tampak panjang ke arah barat.',
          },
          {
            id: 'jelang_siang_11',
            jam: '11.00 WIB (Menjelang Siang)',
            sudutMatahari: 74,
            panjangBayangan: 32,
            penjelasan: 'Matahari makin tinggi mendekati atas kepala, sehingga bayangan tiang mulai memendek cepat.',
          },
          {
            id: 'kulminasi_12',
            jam: '12.00 WIB (Kulminasi Matahari)',
            sudutMatahari: 90,
            panjangBayangan: 4,
            penjelasan:
              'Matahari tepat tegak lurus 90° di atas garis khatulistiwa! Bayangan tiang menyusut tepat di bawah alasnya hingga hampir hilang.',
          },
        ],
        balasanPujian:
          'Hebat sekali pengamatanmu! Kamu baru saja membuktikan fenomena Kulminasi Matahari di Tugu Khatulistiwa Pontianak. Sekarang ayo kembali ke Sanggar Busana bersama Pak Antonius!',
        audioIdPujian: 's11_bayangan_pujian',
      },
    },
    // 7. Sanggar Busana — King Baba & King Bibinge (adaptasi pelajar & ramah hijab)
    {
      id: 's11_busana_intro',
      pembicara: 'Pak Antonius',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Sekarang ayo ke Sanggar Busana Kalimantan Barat! Kamu bisa mencoba King Baba dan King Bibinge yang terinspirasi dari kerajinan serat kulit kayu kapuo dan manik-manik indah Suku Dayak, dengan potongan rapi dan sopan untuk pelajar.',
      audioId: 's11_busana_intro',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'sanggar',
      sasaranKamera: 'sanggar',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'King Baba & Bibinge!',
      aksiPemain: { tipe: 'pasang_pakaian_adat', attireId: 'dayak_king_baba_bibinge' },
    },
    {
      id: 's11_cermin',
      pembicara: 'Pak Antonius',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Gagah dan anggun sekali! Busana King Baba dan King Bibinge sudah tersimpan rapi di Lemari Nusantara. Sekarang yuk cicipi Bubur Pedas yang harum di warung Mak Siti Sambas!',
      audioId: 's11_cermin',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'cermin',
      sasaranKamera: 'cermin',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Gagah & Anggun!',
      aksiPemain: { tipe: 'pamer_cermin', attireId: 'dayak_king_baba_bibinge' },
    },
    // 8. Sapaan Daerah + Warung Bubur Pedas Kalimantan Barat (Mak Siti Sambas)
    {
      id: 's11_warung_sapa',
      pembicara: 'Mak Siti Sambas',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: "Adil ka' talino, Nak! Saya Mak Siti dari Sambas, Kalimantan Barat. Di Kalimantan Barat, berbagai suku hidup berdampingan dan menyukai Bubur Pedas yang kaya rempah dan sayur. Yuk balas sapaan ramah ini!",
      audioId: 's11_warung_sapa',
      emosi: 'warm',
      gerak: 'memberi_salam',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Salam Hangat Kalbar!',
      aksiPemain: {
        tipe: 'sapaan_daerah',
        frasa: "Adil ka' talino!",
        arti: 'Adil kepada sesama manusia (ungkapan salam ramah & nilai keadilan Suku Dayak)',
        balasanPujian:
          'Bagus sekali, Nak! Sekarang ayo kita masak Bubur Pedas Kalimantan Barat yang harum daun kesum dan tidak terlalu pedas agar nyaman untuk anak-anak!',
        audioIdPujian: 's11_sapaan_pujian',
        dishId: 'bubur_pedas',
      },
    },
    {
      id: 's11_warung_masak',
      pembicara: 'Mak Siti Sambas',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Sentuh bahan Bubur Pedas di meja: beras sangrai halus, daun kesum harum, sayur pakis dan kangkung, serta taburan kacang tanah dan teri. Lalu aduk pelan di kuali bersama Mak Siti!',
      audioId: 's11_warung_masak',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Masak Bubur Pedas!',
      aksiPemain: { tipe: 'masak_makanan_khas', dishId: 'bubur_pedas' },
    },
    {
      id: 's11_warung_cerita',
      pembicara: 'Mak Siti Sambas',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Harum sekali aroma daun kesumnya! Meski namanya Bubur Pedas, rasa utamanya gurih dari beras sangrai dan sayur segar. Resepnya sudah tersimpan di Buku Rasa Nusantara.',
      audioId: 's11_warung_cerita',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'warung_cicip',
      sasaranKamera: 'warung_cicip',
      objekDisorot: null,
      cicipAktif: true,
      perhentian: 'kuliner',
      bubble: 'Bubur Pedas Siap!',
      aksiPemain: { tipe: 'cerita_kuliner', dishId: 'bubur_pedas' },
    },
    // 9. Kuis Penutup Stage 11
    {
      id: 's11_kuis_intro',
      pembicara: 'Pak Antonius',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Luar biasa perjalananmu di Kalimantan Barat hari ini! Ayo tutup kunjungan di Rumah Radakng dan Tugu Khatulistiwa dengan kuis singkat bersama Pak Antonius.',
      audioId: 's11_kuis_intro',
      emosi: 'happy',
      gerak: 'tertawa',
      titikTujuan: 'kuis',
      sasaranKamera: 'kuis',
      objekDisorot: null,
      bubble: 'Siap Kuis Kalbar?',
      aksiPemain: { tipe: 'mulai_kuis', labelTombol: 'Mulai Kuis Kalimantan Barat' },
    },
  ],
};
