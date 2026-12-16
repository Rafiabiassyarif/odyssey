import type { CultureSceneDefinition } from './types';

/**
 * Stage 16 — Suku Minahasa (Sulawesi Utara)
 *
 * Penekanan budaya penting:
 * - Rumah Adat Walewangko: rumah panggung kayu Minahasa dengan ciri sangat khas berupa
 *   DUA TANGGA SIMETRIS di kiri dan kanan bagian depan yang menuju serambi terbuka luas.
 * - Situs Ikonik: Taman Laut Bunaken — taman laut jernih di Sulawesi Utara dengan beragam
 *   terumbu karang berwarna-warni, penyu hijau, dan ikan karang yang harus dijaga tanpa
 *   disentuh atau diinjak saat berwisata.
 * - Busana adat: Baju Karai untuk putra dan Kebaya Minahasa untuk putri & hijab, dipadukan
 *   dengan Kain Tenun Bentenan khas Minahasa (dengan catatan PERLU_DICEK agar jelas berbeda
 *   dari Laku Tepu Sangihe-Talaud).
 * - Kuliner: Tinutuan (Bubur Manado) penuh sayur labu kuning, jagung manis, bayam, kangkung,
 *   kemangi, serta ikan cakalang suwir bersama Oma Olly.
 * - Semboyan persaudaraan Minahasa oleh Dr. Sam Ratulangi: "Sitou timou tumou tou"
 *   (Manusia hidup untuk memanusiakan / membantu manusia lain).
 * - PERLU_DICEK: Detail penggunaan terminologi Baju Karai vs busana adat Minahasa kontemporer
 *   dan istilah "Topi Porong" pada kepala adat putra.
 *
 * Pemeran suara bebas bentrok:
 * - Ibu Meiske (Pemandu Rumah Walewangko & Sanggar Busana, perempuan, F1)
 * - Bung Andre (Pemandu Taman Laut Bunaken, laki-laki, M2)
 * - Oma Olly (Juru Masak Tinutuan Bubur Manado, perempuan, F4)
 *
 * Aksi unik khas Stage 16:
 * - observasi_bunaken — Mengamati biota laut Bunaken sambil menjaga jarak aman agar tidak menyentuh terumbu karang
 */
export const STAGE_16_MINAHASA_SCENE: CultureSceneDefinition = {
  level: 16,
  sceneId: 'stage_16_minahasa_sulut',
  siteName: 'Rumah Adat Walewangko Minahasa',
  province: 'Sulawesi Utara',
  guideName: 'Ibu Meiske',
  guideGender: 'female',
  monumentSiteName: 'Taman Laut Bunaken',
  monumentGuideName: 'Bung Andre',
  monumentGuideGender: 'male',
  attireId: 'minahasa_baju_karai_kebaya',
  dishId: 'tinutuan_manado',
  proximityAudioId: 's16_sapa_dekat',
  proximityGreeting:
    'Tabea! Selamat datang di Tanah Minahasa, Sulawesi Utara! Ayo mengenal Rumah Adat Walewangko bertangga dua dan Taman Laut Bunaken bersama Ibu Meiske!',
  proximityBubble: 'Tabea, Sahabat!',
  selesaiAudioId: 's16_penutup_kuis',
  selesaiBubble: 'Mapalus Minahasa!',
  selesaiTeks:
    'Terima kasih sudah belajar budaya Suku Minahasa di Sulawesi Utara, menaiki dua tangga kembar Walewangko, mengamati Taman Laut Bunaken tanpa menyentuh terumbu karang, mencoba Baju Karai dan Kebaya Minahasa, serta memasak Tinutuan!',
  stops: [
    { id: 'tangga', label: 'Dua Tangga Kembar' },
    { id: 'kolong', label: 'Serambi Terbuka' },
    { id: 'ukiran', label: 'Tiang Panggung' },
    { id: 'situs', label: 'Taman Laut Bunaken' },
    { id: 'aksi_khas', label: 'Amati Biota Laut' },
    { id: 'busana', label: 'Karai & Bentenan' },
    { id: 'kuliner', label: 'Bubur Tinutuan' },
  ],
  waypoints: {
    salam: {
      guideLocal: [-1.5, 0, 5.5],
      guideLookAtLocal: [0.3, 0, 6.1],
      playerLocal: [1.1, 0, 6.4],
      playerLookAtLocal: [-1.3, 0, 5.5],
    },
    tangga: {
      guideLocal: [-2.4, 0, 5.0],
      guideLookAtLocal: [-1.75, 1.3, 3.2],
      playerLocal: [1.75, 0, 5.2],
      playerLookAtLocal: [1.75, 1.3, 3.2],
    },
    kolong: {
      guideLocal: [-2.2, 0, 4.8],
      guideLookAtLocal: [0, 2.3, 1.5],
      playerLocal: [1.2, 0, 5.1],
      playerLookAtLocal: [0, 2.3, 1.5],
    },
    ukiran: {
      guideLocal: [-2.4, 0, 4.9],
      guideLookAtLocal: [0, 1.1, 1.4],
      playerLocal: [1.2, 0, 5.2],
      playerLookAtLocal: [0, 1.1, 1.4],
    },
    situs: {
      anchor: 'monument',
      guideLocal: [-2.4, 0, 5.4],
      guideLookAtLocal: [0, 1.8, 0.2],
      playerLocal: [1.3, 0, 5.9],
      playerLookAtLocal: [0, 1.8, 0.2],
    },
    aksi_khas: {
      anchor: 'monument',
      guideLocal: [-2.2, 0, 5.1],
      guideLookAtLocal: [0, 1.8, 0.4],
      playerLocal: [1.2, 0, 5.6],
      playerLookAtLocal: [0, 1.8, 0.4],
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
      posLocal: [0.6, 2.55, 10.2],
      lookLocal: [0, 1.6, 2.9],
    },
    kolong: {
      posLocal: [0.8, 2.75, 9.8],
      lookLocal: [0, 2.35, 1.2],
    },
    ukiran: {
      posLocal: [0.7, 2.15, 9.4],
      lookLocal: [0, 1.15, 1.3],
    },
    situs: {
      anchor: 'monument',
      posLocal: [0.9, 3.35, 11.4],
      lookLocal: [0, 1.65, 0],
    },
    aksi_khas: {
      anchor: 'monument',
      posLocal: [0.5, 3.0, 10.4],
      lookLocal: [0, 1.6, 0.2],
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
    // 1. Salam di Depan Rumah Walewangko Minahasa
    {
      id: 's16_salam_1',
      pembicara: 'Ibu Meiske',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Tabea — salam hormat dari Sulawesi Utara! Saya Ibu Meiske dari Suku Minahasa. Di belakang kita berdiri Rumah Adat Walewangko yang terkenal dengan budaya kebersamaan dan gotong royong Mapalus.',
      audioId: 's16_salam_1',
      emosi: 'happy',
      gerak: 'melambai',
      titikTujuan: 'salam',
      sasaranKamera: 'percakapan',
      objekDisorot: null,
      bubble: 'Tabea, Sahabat!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'tanya_tangga_dua',
            label: 'Mengapa Rumah Walewangko di belakang Ibu mempunyai dua tangga di sisi kiri dan kanan?',
            voiceKeywords: ['dua', 'tangga', 'kiri', 'kanan', 'walewangko'],
            benar: true,
            balasanPemandu:
              'Pertanyaan bagus! Dua tangga simetris di bagian depan memang ciri khas Walewangko: tangga di kiri untuk naik dan tangga di kanan untuk turun dengan tertib dan ramah!',
            audioIdBalasan: 's16_balas_tangga',
            emosiBalasan: 'proud',
            gerakBalasan: 'tertawa',
            bubbleBalasan: 'Ciri Khas Walewangko!',
          },
          {
            id: 'tanya_mapalus',
            label: 'Apa arti semangat gotong royong Mapalus dalam tradisi Minahasa, Bu Meiske?',
            voiceKeywords: ['mapalus', 'gotong', 'royong', 'minahasa', 'bantu'],
            benar: true,
            balasanPemandu:
              'Mapalus adalah tradisi tolong-menolong warga Minahasa dalam bekerja bersama, membangun rumah, dan menjaga lingkungan supaya semuanya menjadi ringan!',
            audioIdBalasan: 's16_balas_mapalus',
            emosiBalasan: 'happy',
            gerakBalasan: 'mengangguk',
            bubbleBalasan: 'Semangat Mapalus!',
          },
        ],
      },
    },
    // 2. Dua Tangga Kembar Simetris Walewangko
    {
      id: 's16_dua_tangga',
      pembicara: 'Ibu Meiske',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Ayo perhatikan kedua tangga kembar di kiri dan kanan depan Walewangko! Sentuh tangganya untuk mencoba naik menuju serambi terbuka rumah panggung Minahasa.',
      audioId: 's16_dua_tangga',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'tangga',
      sasaranKamera: 'tangga',
      objekDisorot: 'dua_tangga_walewangko',
      perhentian: 'tangga',
      bubble: 'Dua Tangga Simetris!',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'dua_tangga_walewangko',
        judulAksi: 'Naiki Dua Tangga Kembar Walewangko',
        labelTombol: 'Sentuh Tangga Kembar Walewangko',
        petunjukSingkat: 'Sentuh salah satu dari dua tangga simetris di bagian depan Rumah Walewangko sebanyak 3 kali.',
        targetKetukan: 3,
        labelProgres: 'Anak tangga dinaiki',
        hasilSingkat: 'Dua tangga simetris di depan mengatur tamu yang datang dan pulang dengan rapi serta saling menghormati!',
      },
    },
    // 3. Serambi Terbuka Walewangko
    {
      id: 's16_serambi_walewangko',
      pembicara: 'Ibu Meiske',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Setelah menaiki tangga, kita tiba di serambi depan yang luas! Serambi Walewangko menjadi ruang berkumpul keluarga, menerima tamu dengan sopan, dan memainkan musik kayu Kolintang.',
      audioId: 's16_serambi_walewangko',
      emosi: 'warm',
      gerak: 'menjelaskan',
      titikTujuan: 'kolong',
      sasaranKamera: 'kolong',
      objekDisorot: 'serambi_walewangko',
      perhentian: 'kolong',
      bubble: 'Serambi Luas Ramah',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'serambi_walewangko',
        judulAksi: 'Amati Serambi Depan Walewangko',
        labelTombol: 'Sentuh Serambi Walewangko',
        petunjukSingkat: 'Sentuh beranda dan serambi kayu di depan Rumah Adat Walewangko.',
        targetKetukan: 1,
        hasilSingkat: 'Serambi terbuka Walewangko melambangkan keramahan warga Minahasa menyambut tamu dari berbagai daerah!',
      },
    },
    // 4. Tiang Panggung Walewangko
    {
      id: 's16_tiang_walewangko',
      pembicara: 'Ibu Meiske',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Lihat tiang kayu kokoh di bawah lantai rumah panggung ini! Tiang panggung Walewangko melindungi rumah dari lembap tanah dan menjaga sirkulasi udara agar ruangan tetap sejuk.',
      audioId: 's16_tiang_walewangko',
      emosi: 'warm',
      gerak: 'menunjuk',
      titikTujuan: 'ukiran',
      sasaranKamera: 'ukiran',
      objekDisorot: 'tiang_walewangko',
      perhentian: 'ukiran',
      bubble: 'Tiang Kayu Kokoh',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'tiang_walewangko',
        judulAksi: 'Periksa Tiang Panggung Walewangko',
        labelTombol: 'Sentuh Tiang Walewangko',
        petunjukSingkat: 'Sentuh tiang-tiang kayu penyangga panggung Rumah Adat Walewangko.',
        targetKetukan: 1,
        hasilSingkat: 'Tiang kayu panggung membuat Walewangko kuat, sejuk, dan selaras dengan alam Sulawesi Utara!',
      },
    },
    // 5. Taman Laut Bunaken — Bung Andre
    {
      id: 's16_bunaken_intro',
      pembicara: 'Bung Andre',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'male',
      teks: 'Selamat datang di Taman Laut Bunaken, Sulawesi Utara! Saya Bung Andre. Perairan biru jernih ini terkenal di dunia karena ratusan jenis terumbu karang warna-warni, penyu hijau, dan ikan karang yang indah!',
      audioId: 's16_bunaken_intro',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'situs',
      sasaranKamera: 'situs',
      objekDisorot: null,
      perhentian: 'situs',
      bubble: 'Taman Laut Bunaken!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'tanya_jaga_karang',
            label: 'Bagaimana cara menjaga terumbu karang Bunaken agar tetap sehat saat berwisata, Bung Andre?',
            voiceKeywords: ['jaga', 'terumbu', 'karang', 'jangan', 'sentuh'],
            benar: true,
            balasanPemandu:
              'Aturan utamanya sederhana: nikmati keindahannya dari jarak aman tanpa pernah menyentuh, mematahkan, atau menginjak terumbu karang, serta jangan membuang sampah ke laut!',
            audioIdBalasan: 's16_balas_karang',
            emosiBalasan: 'proud',
            gerakBalasan: 'menjelaskan',
            bubbleBalasan: 'Jangan Sentuh Karang!',
          },
          {
            id: 'tanya_penyu_bunaken',
            label: 'Di perairan jernih Bunaken juga ada penyu hijau dan ikan karang ya, Bung?',
            voiceKeywords: ['penyu', 'hijau', 'ikan', 'karang', 'bunaken'],
            benar: true,
            balasanPemandu:
              'Betul sekali! Penyu hijau dan ratusan ikan hias laut hidup tenang di antara karang sehat Taman Laut Bunaken.',
            audioIdBalasan: 's16_balas_penyu',
            emosiBalasan: 'happy',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Penyu Hijau Bunaken!',
          },
        ],
      },
    },
    // 6. Aksi Unik Stage 16 — Mengamati Biota Taman Laut Bunaken dengan Jarak Aman
    {
      id: 's16_aksi_observasi_bunaken',
      pembicara: 'Bung Andre',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'male',
      teks: 'Ayo amati tiga penghuni Taman Laut Bunaken dari pelampung pemantau! Ingat aturan ramah alamnya: cukup amati dengan tenang tanpa menyentuh atau menginjak terumbu karang.',
      audioId: 's16_aksi_observasi_bunaken',
      emosi: 'excited',
      gerak: 'menjelaskan',
      titikTujuan: 'aksi_khas',
      sasaranKamera: 'aksi_khas',
      objekDisorot: null,
      perhentian: 'aksi_khas',
      bubble: 'Amati Tanpa Menyentuh!',
      aksiPemain: {
        tipe: 'observasi_bunaken',
        judulAksi: 'Pengamatan Ramah Alam di Taman Laut Bunaken',
        petunjukSingkat:
          'Pilih 3 penghuni laut Bunaken untuk diamati dari jarak aman tanpa menyentuh terumbu karang (sentuh, klik mouse, atau tombol 1–3 / Spasi).',
        biotaList: [
          {
            id: 'penyu_hijau',
            nama: 'Penyu Hijau Bunaken',
            ciriSingkat: 'Berenang tenang di dekat permukaan air jernih mencari lamun.',
            pesanRamahKarang: 'Tetap mengapung tenang di jarak aman, jangan mengejar atau menyentuh cangkang penyu!',
            warnaHex: '#15803d',
          },
          {
            id: 'ikan_karang',
            nama: 'Ikan Kupu-Kupu Karang',
            ciriSingkat: 'Ikan kuning-biru lincah yang menjaga keseimbangan ekosistem terumbu karang.',
            pesanRamahKarang: 'Amati gerakannya dari atas tanpa menyentuh karang tempat ikan berteduh!',
            warnaHex: '#eab308',
          },
          {
            id: 'karang_cabang',
            nama: 'Terumbu Karang Bercabang',
            ciriSingkat: 'Hewan laut mungil pembentuk rumah warna-warni bagi ribuan biota Bunaken.',
            pesanRamahKarang: 'Terumbu karang sangat rapuh! Jangan menginjak atau mematahkannya agar laut tetap lestari.',
            warnaHex: '#f43f5e',
          },
        ],
        balasanPujian:
          'Hebat sekali kepedulianmu menjaga kelestarian Taman Laut Bunaken! Sekarang ayo kembali ke Sanggar Busana Sulawesi Utara bersama Ibu Meiske!',
        audioIdPujian: 's16_bunaken_pujian',
      },
    },
    // 7. Sanggar Busana — Baju Karai, Kebaya Minahasa & Kain Bentenan
    {
      id: 's16_busana_intro',
      pembicara: 'Ibu Meiske',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Ayo ke Sanggar Busana Sulawesi Utara! Di sini tersedia Baju Karai untuk putra serta Kebaya Minahasa anggun untuk putri dan hijab, dipadukan dengan Kain Tenun Bentenan khas Minahasa.',
      audioId: 's16_busana_intro',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'sanggar',
      sasaranKamera: 'sanggar',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Karai & Bentenan!',
      aksiPemain: { tipe: 'pasang_pakaian_adat', attireId: 'minahasa_baju_karai_kebaya' },
    },
    {
      id: 's16_cermin',
      pembicara: 'Ibu Meiske',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Bagus sekali penampilanmu! Busana Minahasa lengkap dengan Kain Tenun Bentenan sudah tersimpan di Lemari Nusantara. Ayo kita memasak Tinutuan hangat bersama Oma Olly!',
      audioId: 's16_cermin',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'cermin',
      sasaranKamera: 'cermin',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Anggun & Rapi!',
      aksiPemain: { tipe: 'pamer_cermin', attireId: 'minahasa_baju_karai_kebaya' },
    },
    // 8. Sapaan Daerah + Warung Tinutuan (Oma Olly)
    {
      id: 's16_warung_sapa',
      pembicara: 'Oma Olly',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Tabea, Nak! Saya Oma Olly dari Manado, Sulawesi Utara. Sebelum kita memasak bubur sayur Tinutuan, ayo ucapkan semboyan kebanggaan Minahasa dari tokoh pahlawan Sam Ratulangi ini bersama!',
      audioId: 's16_warung_sapa',
      emosi: 'warm',
      gerak: 'memberi_salam',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Sitou Timou Tumou Tou!',
      aksiPemain: {
        tipe: 'sapaan_daerah',
        frasa: 'Sitou timou tumou tou!',
        arti: 'Manusia hidup untuk memanusiakan / menolong orang lain (filosofi tokoh Minahasa Dr. Sam Ratulangi)',
        balasanPujian:
          'Luar biasa semangatmu! Sekarang ayo masak Tinutuan atau Bubur Manado yang sehat penuh sayur kuning keemasan bersama Oma Olly!',
        audioIdPujian: 's16_sapaan_pujian',
        dishId: 'tinutuan_manado',
      },
    },
    {
      id: 's16_warung_masak',
      pembicara: 'Oma Olly',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Sentuh bahan Tinutuan di meja: labu kuning manis, pipilan jagung manis, sayur bayam dan kangkung, daun kemangi harum, serta suwiran ikan cakalang dengan sambal lembut. Lalu aduk merata bersama Oma Olly!',
      audioId: 's16_warung_masak',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Masak Tinutuan!',
      aksiPemain: { tipe: 'masak_makanan_khas', dishId: 'tinutuan_manado' },
    },
    {
      id: 's16_warung_cerita',
      pembicara: 'Oma Olly',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Sedap dan sehat sekali Tinutuan buatanmu! Warna kuning keemasan dari labu dan jagung bercampur harum kemangi kini sudah tersimpan di Buku Rasa Nusantara.',
      audioId: 's16_warung_cerita',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'warung_cicip',
      sasaranKamera: 'warung_cicip',
      objekDisorot: null,
      cicipAktif: true,
      perhentian: 'kuliner',
      bubble: 'Sehat & Lezat!',
      aksiPemain: { tipe: 'cerita_kuliner', dishId: 'tinutuan_manado' },
    },
    // 9. Kuis Penutup Stage 16
    {
      id: 's16_kuis_intro',
      pembicara: 'Ibu Meiske',
      pembicaraRole: 'house_guide',
      genderPembicara: 'female',
      teks: 'Hebat sekali perjalananmu mengenal Suku Minahasa di Sulawesi Utara hari ini! Ayo tutup petualangan kita dengan kuis singkat bersama Ibu Meiske.',
      audioId: 's16_kuis_intro',
      emosi: 'happy',
      gerak: 'tertawa',
      titikTujuan: 'kuis',
      sasaranKamera: 'kuis',
      objekDisorot: null,
      bubble: 'Siap Kuis Minahasa?',
      aksiPemain: { tipe: 'mulai_kuis', labelTombol: 'Mulai Kuis Budaya Minahasa' },
    },
  ],
};
