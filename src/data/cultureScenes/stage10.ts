import type { CultureSceneDefinition } from './types';

/**
 * Stage 10 — Suku Manggarai, Suku Sumba, & Suku Rote (Nusa Tenggara Timur)
 *
 * Penekanan budaya penting:
 * - Menjelaskan secara tegas dan hormat bahwa Provinsi NTT dihuni banyak suku yang
 *   BERBEDA dengan kekhasan masing-masing pulau:
 *   1) Suku Manggarai (Pulau Flores) — Rumah adat Mbaru Niang Wae Rebo beratap kerucut 5 tingkat.
 *   2) Suku Sumba (Pulau Sumba) — Terkenal dengan kain Tenun Ikat Sumba yang bermotif kaya.
 *   3) Suku Rote (Pulau Rote) — Pemilik alat musik petik Sasando dan Topi Ti'i Langga.
 * - Mbaru Niang Wae Rebo adalah rumah kerucut tinggi 5 tingkat khas Manggarai — BUKAN Honai Papua.
 * - Kawasan Pulau Komodo dipandu petugas konservasi dari balik pagar kayu aman — BUKAN model Pura.
 * - PERLU_DICEK: Ringkasan fungsi 5 tingkat Mbaru Niang untuk siswa SD–SMP (tingkat hunian,
 *   simpan bahan pangan, benih, cadangan pangan, serta ruang adat/pusaka) serta pemakaian
 *   sapaan "Tabe!" yang dikenal luas sebagai sapaan sopan di banyak wilayah NTT.
 *
 * Pemeran suara bebas bentrok:
 * - Mama Fransiska (Pemandu Mbaru Niang, Tenun NTT & Sasando, perempuan, F1)
 * - Bapak Yohanes (Petugas Konservasi Kawasan Pulau Komodo, laki-laki, M1)
 * - Mama Marta (Juru Masak Jagung Bose NTT, perempuan, F4)
 *
 * Aksi unik khas Stage 10:
 * - main_sasando — Membunyikan 6 dawai Sasando khas Pulau Rote
 */
export const STAGE_10_NTT_SCENE: CultureSceneDefinition = {
  level: 10,
  sceneId: 'stage_10_ntt_manggarai_sumba_rote',
  siteName: 'Mbaru Niang Wae Rebo & Budaya NTT',
  province: 'Nusa Tenggara Timur',
  guideName: 'Mama Fransiska',
  guideGender: 'female',
  monumentSiteName: 'Kawasan Pulau Komodo',
  monumentGuideName: 'Bapak Yohanes',
  monumentGuideGender: 'male',
  attireId: 'ntt_tenun_tiilangga',
  dishId: 'jagung_bose',
  proximityAudioId: 's10_sapa_dekat',
  proximityGreeting:
    'Tabe! Selamat datang di Nusa Tenggara Timur. Ayo mengenal Mbaru Niang dan budaya NTT bersama Mama Fransiska!',
  proximityBubble: 'Tabe, Selamat Datang!',
  selesaiAudioId: 's10_penutup_kuis',
  selesaiBubble: 'Luar Biasa!',
  selesaiTeks:
    'Terima kasih sudah belajar menghormati keberagaman Suku Manggarai, Suku Sumba, dan Suku Rote di Nusa Tenggara Timur, mengamati Komodo dengan aman, memetik Sasando, dan memasak Jagung Bose!',
  stops: [
    { id: 'tangga', label: 'Atap Kerucut' },
    { id: 'kolong', label: 'Lima Tingkat' },
    { id: 'ukiran', label: 'Pelataran Wae Rebo' },
    { id: 'situs', label: 'Pulau Komodo' },
    { id: 'busana', label: "Tenun & Ti'i Langga" },
    { id: 'aksi_khas', label: 'Main Sasando' },
    { id: 'kuliner', label: 'Jagung Bose' },
  ],
  waypoints: {
    salam: {
      guideLocal: [-1.4, 0, 5.4],
      guideLookAtLocal: [0.3, 0, 6.0],
      playerLocal: [1.1, 0, 6.4],
      playerLookAtLocal: [-1.2, 0, 5.4],
    },
    tangga: {
      guideLocal: [-2.6, 0, 4.6],
      guideLookAtLocal: [0, 3.4, 0],
      playerLocal: [1.2, 0, 5.1],
      playerLookAtLocal: [0, 3.4, 0],
    },
    kolong: {
      guideLocal: [-2.4, 0, 4.1],
      guideLookAtLocal: [0, 1.7, 1.4],
      playerLocal: [1.1, 0, 4.6],
      playerLookAtLocal: [0, 1.7, 1.4],
    },
    ukiran: {
      guideLocal: [-2.2, 0, 4.5],
      guideLookAtLocal: [0, 0.3, 3.1],
      playerLocal: [1.1, 0, 4.9],
      playerLookAtLocal: [0, 0.3, 3.1],
    },
    situs: {
      anchor: 'monument',
      guideLocal: [-2.3, 0, 5.5],
      guideLookAtLocal: [0.3, 0, 6.1],
      playerLocal: [1.3, 0, 6.1],
      playerLookAtLocal: [0.2, 1.4, -0.8],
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
    aksi_khas: {
      guideLocal: [-1.5, 0, 5.2],
      guideLookAtLocal: [0.9, 0, 5.8],
      playerLocal: [1.0, 0, 5.9],
      playerLookAtLocal: [-1.4, 1.2, 5.2],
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
      posLocal: [0.4, 2.5, 10.6],
      lookLocal: [-0.2, 1.6, 4.7],
    },
    tangga: {
      posLocal: [0.9, 3.1, 10.2],
      lookLocal: [0, 3.3, 0.2],
    },
    kolong: {
      posLocal: [0.7, 2.35, 8.8],
      lookLocal: [0, 1.7, 1.3],
    },
    ukiran: {
      posLocal: [0.5, 2.45, 8.6],
      lookLocal: [0, 0.5, 3.0],
    },
    situs: {
      anchor: 'monument',
      posLocal: [0.8, 2.95, 11.4],
      lookLocal: [0.1, 1.6, -0.8],
    },
    sanggar: {
      posLocal: [8.45, 2.15, 6.25],
      lookLocal: [7.6, 1.2, 1.7],
    },
    cermin: {
      posLocal: [8.35, 1.8, 5.15],
      lookLocal: [7.6, 1.15, 1.55],
    },
    aksi_khas: {
      posLocal: [0.2, 2.35, 9.8],
      lookLocal: [-0.2, 1.45, 5.3],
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
    // 1. Salam & Penjelasan Tegas 3 Suku Berbeda di NTT (Manggarai, Sumba, Rote)
    {
      id: 's10_salam_1',
      pembicara: 'Mama Fransiska',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Tabe! Saya Mama Fransiska dari Nusa Tenggara Timur. Di NTT ada banyak suku berbeda di pulau yang berbeda, lho: Suku Manggarai di Flores, Suku Sumba di Pulau Sumba, dan Suku Rote di Pulau Rote!',
      audioId: 's10_salam_1',
      emosi: 'happy',
      gerak: 'melambai',
      titikTujuan: 'salam',
      sasaranKamera: 'percakapan',
      objekDisorot: null,
      bubble: 'Tabe! Kenali NTT!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'paham_tiga_suku',
            label: 'Tabe, Mama Fransiska! Jadi Manggarai, Sumba, dan Rote itu tiga suku yang berbeda ya!',
            voiceKeywords: ['tabe', 'beda', 'manggarai', 'sumba', 'rote'],
            benar: true,
            balasanPemandu:
              'Betul sekali, Nak! Manggarai terkenal dengan rumah Mbaru Niang, Sumba dengan Tenun Ikat yang indah, dan Rote dengan alat musik Sasando serta Topi Ti\'i Langga.',
            audioIdBalasan: 's10_balas_suku',
            emosiBalasan: 'proud',
            gerakBalasan: 'tertawa',
            bubbleBalasan: 'Pintar Sekali!',
          },
          {
            id: 'tanya_mbaru_niang',
            label: 'Rumah tinggi berbentuk kerucut di belakang Mama itu namanya apa?',
            voiceKeywords: ['rumah', 'kerucut', 'mbaru', 'niang', 'apa'],
            benar: true,
            balasanPemandu:
              'Ini Mbaru Niang, rumah adat Suku Manggarai di Desa Wae Rebo, Flores! Meski berbentuk kerucut, Mbaru Niang jauh lebih tinggi dan punya lima tingkat di dalamnya.',
            audioIdBalasan: 's10_balas_mbaru',
            emosiBalasan: 'happy',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Mbaru Niang!',
          },
        ],
      },
    },
    // 2. Atap Kerucut Tinggi Ijuk Mbaru Niang
    {
      id: 's10_atap_mbaru_niang',
      pembicara: 'Mama Fransiska',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Lihat atap kerucut Mbaru Niang yang menjulang tinggi hingga hampir menyentuh tanah! Atap berlapis daun lontar dan ijuk ini melindungi warga Wae Rebo dari angin gunung dan hujan deras.',
      audioId: 's10_atap_mbaru_niang',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'tangga',
      sasaranKamera: 'tangga',
      objekDisorot: 'atap_mbaru_niang',
      perhentian: 'tangga',
      bubble: 'Atap Kerucut Ijuk',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'atap_mbaru_niang',
        judulAksi: 'Amati Atap Kerucut Mbaru Niang',
        labelTombol: 'Sentuh Atap Mbaru Niang',
        petunjukSingkat: 'Sentuh atap kerucut tinggi berlapis ijuk gelap khas Mbaru Niang di Wae Rebo.',
        targetKetukan: 1,
        hasilSingkat: 'Atap kerucut tinggi Mbaru Niang khas Suku Manggarai (Flores) menjaga kehangatan di pegunungan Wae Rebo!',
      },
    },
    // 3. Ruang Lima Tingkat Mbaru Niang
    {
      id: 's10_ruang_lima_tingkat',
      pembicara: 'Mama Fransiska',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Di dalam satu Mbaru Niang ada lima tingkat ruang! Tingkat terbawah adalah tempat tinggal beberapa keluarga secara rukun, sedangkan tingkat di atasnya untuk menyimpan pangan, benih, hingga benda adat.',
      audioId: 's10_ruang_lima_tingkat',
      emosi: 'warm',
      gerak: 'menjelaskan',
      titikTujuan: 'kolong',
      sasaranKamera: 'kolong',
      objekDisorot: 'ruang_lima_tingkat',
      perhentian: 'kolong',
      bubble: 'Lima Tingkat Ruang!',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'ruang_lima_tingkat',
        judulAksi: 'Periksa Lima Tingkat Mbaru Niang',
        labelTombol: 'Sentuh Badan Mbaru Niang',
        petunjukSingkat: 'Sentuh badan rumah panggung Mbaru Niang sebanyak 2 kali untuk mengenal susunan lima tingkatnya.',
        targetKetukan: 2,
        labelProgres: 'Tingkat diamati',
        hasilSingkat: 'Lima tingkat Mbaru Niang menata tempat tinggal, lumbung pangan, dan ruang adat dalam satu atap kerucut!',
      },
    },
    // 4. Pelataran Batu Wae Rebo
    {
      id: 's10_pelataran_wae_rebo',
      pembicara: 'Mama Fransiska',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Di depan Mbaru Niang terbentang pelataran batu bersih khas Desa Wae Rebo. Di sini warga Manggarai menjemur biji kopi, menyambut tamu dengan ramah, dan bergotong royong merawat kampung.',
      audioId: 's10_pelataran_wae_rebo',
      emosi: 'warm',
      gerak: 'menunjuk',
      titikTujuan: 'ukiran',
      sasaranKamera: 'ukiran',
      objekDisorot: 'pelataran_wae_rebo',
      perhentian: 'ukiran',
      bubble: 'Pelataran Wae Rebo',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'pelataran_wae_rebo',
        judulAksi: 'Amati Pelataran Batu Wae Rebo',
        labelTombol: 'Sentuh Pelataran Wae Rebo',
        petunjukSingkat: 'Sentuh pelataran batu bersih di depan rumah adat Mbaru Niang.',
        targetKetukan: 1,
        hasilSingkat: 'Pelataran Desa Wae Rebo menjadi tempat warga Manggarai berkumpul dan menjemur hasil bumi!',
      },
    },
    // 5. Kawasan Pulau Komodo — Mengamati Komodo dengan Aman Bersama Petugas!
    {
      id: 's10_komodo_intro',
      pembicara: 'Bapak Yohanes',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'male',
      teks: 'Selamat datang di Kawasan Pulau Komodo, NTT! Saya Bapak Yohanes, petugas konservasi. Di balik pagar kayu pengaman di depan kita ada Komodo, kadal purba raksasa asli Indonesia yang dilindungi dunia.',
      audioId: 's10_komodo_intro',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'situs',
      sasaranKamera: 'situs',
      objekDisorot: null,
      perhentian: 'situs',
      bubble: 'Jaga Jarak Aman!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'aturan_komodo',
            label: 'Bagaimana cara mengamati Komodo dengan aman dan menghormati alam, Pak?',
            voiceKeywords: ['aman', 'aturan', 'komodo', 'alam', 'jarak'],
            benar: true,
            balasanPemandu:
              'Pertanyaan hebat! Kita selalu tetap di belakang pagar pengaman bersama petugas, menjaga jarak aman, tidak memberi makan atau menyentuh satwa liar, dan tidak membuang sampah.',
            audioIdBalasan: 's10_balas_aman',
            emosiBalasan: 'proud',
            gerakBalasan: 'menjelaskan',
            bubbleBalasan: 'Pecinta Alam Hebat!',
          },
          {
            id: 'savana_komodo',
            label: 'Bukit savana dan pohon lontar di Pulau Komodo terlihat khas sekali!',
            voiceKeywords: ['savana', 'bukit', 'lontar', 'khas', 'pulau'],
            benar: true,
            balasanPemandu:
              'Benar! Pulau Komodo punya padang savana kering dan pohon lontar yang menjadi habitat alami Komodo. Mari kita jaga kelestariannya agar Komodo tetap lestari untuk masa depan.',
            audioIdBalasan: 's10_balas_savana',
            emosiBalasan: 'happy',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Lestarikan Komodo!',
          },
        ],
      },
    },
    // 6. Busana Adat NTT — Topi Ti'i Langga (Rote) & Tenun Ikat (Sumba/Manggarai/NTT)
    {
      id: 's10_busana_intro',
      pembicara: 'Mama Fransiska',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: "Ayo ke Sanggar Busana NTT! Di sini kamu bisa mencoba kain Tenun Ikat yang terkenal dari Sumba dan daerah NTT, dipadukan dengan Topi Ti'i Langga dari daun lontar khas Pulau Rote. Ingat ya, setiap pulau di NTT punya ciri khasnya sendiri!",
      audioId: 's10_busana_intro',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'sanggar',
      sasaranKamera: 'sanggar',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: "Tenun & Ti'i Langga!",
      aksiPemain: { tipe: 'pasang_pakaian_adat', attireId: 'ntt_tenun_tiilangga' },
    },
    {
      id: 's10_cermin',
      pembicara: 'Mama Fransiska',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: "Gagah dan indah sekali! Busana Tenun Ikat NTT dan Topi Ti'i Langga sudah tersimpan di Lemari Nusantara. Sekarang yuk kita coba memetik alat musik Sasando dari Pulau Rote!",
      audioId: 's10_cermin',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'cermin',
      sasaranKamera: 'cermin',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Indah Sekali!',
      aksiPemain: { tipe: 'pamer_cermin', attireId: 'ntt_tenun_tiilangga' },
    },
    // 7. Aksi Unik NTT (Pulau Rote) — Membunyikan Sasando!
    {
      id: 's10_aksi_sasando',
      pembicara: 'Mama Fransiska',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Ini Sasando, alat musik petik tradisional Suku Rote yang wadah suaranya terbuat dari anyaman daun lontar melengkung. Ayo petik enam dawai Sasando untuk mendengarkan nadanya yang merdu!',
      audioId: 's10_aksi_sasando',
      emosi: 'excited',
      gerak: 'menjelaskan',
      titikTujuan: 'aksi_khas',
      sasaranKamera: 'aksi_khas',
      objekDisorot: null,
      perhentian: 'aksi_khas',
      bubble: 'Ayo Petik Sasando!',
      aksiPemain: {
        tipe: 'main_sasando',
        judulAksi: 'Membunyikan Sasando Khas Pulau Rote',
        petunjukSingkat:
          'Petik 6 dawai Sasando dengan sentuhan, klik mouse, atau tekan tombol angka 1 sampai 6 / Spasi!',
        targetPetikan: 6,
        balasanPujian:
          'Merdu sekali petikan Sasandomu! Suara dawai yang bergema di daun lontar khas Pulau Rote sungguh indah. Sekarang yuk ke dapur Mama Marta!',
        audioIdPujian: 's10_sasando_pujian',
      },
    },
    // 8. Sapaan Daerah + Memasak Jagung Bose khas NTT
    {
      id: 's10_warung_sapa',
      pembicara: 'Mama Marta',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Tabe, Nak! Saya Mama Marta. Di banyak daerah di Nusa Tenggara Timur, kata Tabe diucapkan sebagai sapaan ramah dan tanda hormat. Yuk coba balas sapaan Tabe ini!',
      audioId: 's10_warung_sapa',
      emosi: 'warm',
      gerak: 'memberi_salam',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Tabe, Mama Marta!',
      aksiPemain: {
        tipe: 'sapaan_daerah',
        frasa: 'Tabe!',
        arti: 'Halo / Permisi dengan hormat (Sapaan ramah di banyak wilayah NTT)',
        balasanPujian:
          'Tabe juga, Nak! Sopan sekali. Ayo kita masak Jagung Bose, hidangan jagung pulen dan kacang merah berkuah santan gurih khas NTT!',
        audioIdPujian: 's10_sapaan_pujian',
        dishId: 'jagung_bose',
      },
    },
    {
      id: 's10_warung_masak',
      pembicara: 'Mama Marta',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Sentuh bahan Jagung Bose di meja: jagung putih tumbuk, kacang merah, potongan labu kuning, dan santan gurih. Lalu aduk pelan bersama Mama Marta sampai pulen!',
      audioId: 's10_warung_masak',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Masak Jagung Bose!',
      aksiPemain: { tipe: 'masak_makanan_khas', dishId: 'jagung_bose' },
    },
    {
      id: 's10_warung_cerita',
      pembicara: 'Mama Marta',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Hangat dan gurih sekali Jagung Bose buatanmu! Makanan bergizi ini menjadi sumber tenaga masyarakat NTT dan resepnya sudah tersimpan di Buku Rasa Nusantara.',
      audioId: 's10_warung_cerita',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'warung_cicip',
      sasaranKamera: 'warung_cicip',
      objekDisorot: null,
      cicipAktif: true,
      perhentian: 'kuliner',
      bubble: 'Jagung Bose Siap!',
      aksiPemain: { tipe: 'cerita_kuliner', dishId: 'jagung_bose' },
    },
    // 9. Kuis Penutup
    {
      id: 's10_kuis_intro',
      pembicara: 'Mama Fransiska',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Hebat sekali perjalananmu mengenal Manggarai, Sumba, Rote, dan Pulau Komodo! Ayo tutup kunjungan di Nusa Tenggara Timur dengan kuis singkat bersama Mama Fransiska.',
      audioId: 's10_kuis_intro',
      emosi: 'happy',
      gerak: 'tertawa',
      titikTujuan: 'kuis',
      sasaranKamera: 'kuis',
      objekDisorot: null,
      bubble: 'Siap kuis NTT?',
      aksiPemain: { tipe: 'mulai_kuis', labelTombol: 'Mulai Kuis Budaya NTT' },
    },
  ],
};
