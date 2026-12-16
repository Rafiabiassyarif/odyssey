import type { CultureSceneDefinition } from './types';

/**
 * Stage 13 — Suku Dayak Kenyah & Suku Kutai (Kalimantan Timur)
 *
 * Penekanan budaya penting:
 * - Menjelaskan secara tegas dan hormat bahwa Kalimantan Timur dihuni Suku Dayak Kenyah
 *   dan Suku Kutai sebagai DUA SUKU BERBEDA dengan warisan budaya masing-masing:
 *   1) Suku Dayak Kenyah — Rumah Lamin berukir kuning-hitam-putih & patung Blontang,
 *      busana Ta'a & Sapei Sapaq berhiaskan manik-manik, serta alat musik petik Sape.
 *   2) Suku Kutai — Warisan Kerajaan Kutai di tepian Sungai Mahakam, Jembatan Kutai
 *      Kartanegara di Tenggarong, pelestarian Pesut Mahakam, serta kuliner Nasi Bekepor.
 * - Jembatan Kutai Kartanegara menggunakan model jembatan lengkung kuning-emas khusus —
 *   BUKAN model Jembatan Ampera Palembang.
 * - PERLU_DICEK: Penyebutan istilah patung kayu "Blontang" di halaman Rumah Lamin (variasi
 *   ejaan antar sub-suku Dayak di Kaltim seperti Belontang/Blontang) serta sapaan populer
 *   "Selamat datang di Tanah Etam!" (etam = kita bersama dalam bahasa Kutai).
 *
 * Pemeran suara bebas bentrok:
 * - Ibu Dayang (Pemandu Rumah Lamin, Busana Kenyah & Sape, perempuan, F1)
 * - Kak Reza Kutai (Pemandu Jembatan Kutai Kartanegara & Tepian Mahakam, laki-laki, M1)
 * - Mak Ida Kutai (Juru Masak Nasi Bekepor Khas Kutai, perempuan, F4)
 *
 * Aksi unik khas Stage 13:
 * - petik_sape — Memetik Sape (alat musik petik khas Dayak Kenyah) mengikuti nada
 */
export const STAGE_13_KENYAH_KUTAI_SCENE: CultureSceneDefinition = {
  level: 13,
  sceneId: 'stage_13_kenyah_kutai_kaltim',
  siteName: 'Rumah Lamin Dayak Kenyah & Budaya Kutai',
  province: 'Kalimantan Timur',
  guideName: 'Kak Reza Kutai',
  guideGender: 'male',
  monumentSiteName: 'Jembatan Kutai Kartanegara & Tepian Mahakam',
  monumentGuideName: 'Ibu Dayang',
  monumentGuideGender: 'female',
  attireId: 'kenyah_taa_sapei_sapaq',
  dishId: 'nasi_bekepor',
  proximityAudioId: 's13_sapa_dekat',
  proximityGreeting:
    'Selamat datang di Kalimantan Timur! Ayo mengenal budaya Suku Dayak Kenyah di Rumah Lamin dan Suku Kutai di Tepian Mahakam bersama Kak Reza!',
  proximityBubble: 'Halo Tanah Etam!',
  selesaiAudioId: 's13_penutup_kuis',
  selesaiBubble: 'Hebat Sekali!',
  selesaiTeks:
    'Terima kasih sudah belajar menghormati keberagaman Suku Dayak Kenyah dan Suku Kutai di Kalimantan Timur, mengenal Rumah Lamin, Jembatan Kutai Kartanegara, memetik Sape mengikuti nada, dan memasak Nasi Bekepor!',
  stops: [
    { id: 'tangga', label: 'Ukiran Lamin' },
    { id: 'kolong', label: 'Patung Blontang' },
    { id: 'ukiran', label: 'Balai Panjang' },
    { id: 'situs', label: 'Jembatan Kukar' },
    { id: 'busana', label: "Ta'a & Sapei Sapaq" },
    { id: 'aksi_khas', label: 'Petik Sape' },
    { id: 'kuliner', label: 'Nasi Bekepor' },
  ],
  waypoints: {
    salam: {
      guideLocal: [-1.5, 0, 5.6],
      guideLookAtLocal: [0.3, 0, 6.2],
      playerLocal: [1.1, 0, 6.5],
      playerLookAtLocal: [-1.3, 0, 5.6],
    },
    tangga: {
      guideLocal: [-2.6, 0, 4.8],
      guideLookAtLocal: [0, 3.8, 0.9],
      playerLocal: [1.2, 0, 5.2],
      playerLookAtLocal: [0, 3.8, 0.9],
    },
    kolong: {
      guideLocal: [-1.8, 0, 5.2],
      guideLookAtLocal: [-3.1, 2.2, 3.3],
      playerLocal: [1.4, 0, 5.3],
      playerLookAtLocal: [3.1, 2.2, 3.3],
    },
    ukiran: {
      guideLocal: [-2.4, 0, 4.7],
      guideLookAtLocal: [0, 2.2, 1.5],
      playerLocal: [1.2, 0, 5.0],
      playerLookAtLocal: [0, 2.2, 1.5],
    },
    situs: {
      anchor: 'monument',
      guideLocal: [-2.4, 0, 5.5],
      guideLookAtLocal: [0, 2.6, 0],
      playerLocal: [1.4, 0, 6.0],
      playerLookAtLocal: [0, 2.6, 0],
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
      guideLocal: [-1.5, 0, 5.3],
      guideLookAtLocal: [0.9, 0, 5.9],
      playerLocal: [1.0, 0, 6.0],
      playerLookAtLocal: [-1.4, 1.2, 5.3],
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
      guideLocal: [-1.4, 0, 5.5],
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
      posLocal: [0.8, 3.15, 10.5],
      lookLocal: [0, 3.7, 0.8],
    },
    kolong: {
      posLocal: [0.5, 2.6, 10.6],
      lookLocal: [0, 2.3, 3.0],
    },
    ukiran: {
      posLocal: [0.7, 2.4, 9.6],
      lookLocal: [0, 2.1, 1.2],
    },
    situs: {
      anchor: 'monument',
      posLocal: [0.8, 3.25, 12.2],
      lookLocal: [0, 2.6, 0],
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
    // 1. Salam & Penjelasan Tegas Dua Suku Berbeda di Kalimantan Timur (Dayak Kenyah & Kutai)
    {
      id: 's13_salam_1',
      pembicara: 'Kak Reza Kutai',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Halo sahabat Nusantara! Saya Kak Reza dari Kalimantan Timur. Di provinsi ini hidup berdampingan dua suku berbeda yang sama-sama kaya budaya: Suku Dayak Kenyah dengan Rumah Lamin dan Sape, serta Suku Kutai dengan warisan Sungai Mahakam dan Nasi Bekepor!',
      audioId: 's13_salam_1',
      emosi: 'happy',
      gerak: 'melambai',
      titikTujuan: 'salam',
      sasaranKamera: 'percakapan',
      objekDisorot: null,
      bubble: 'Dayak Kenyah & Kutai!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'paham_dua_suku_kaltim',
            label: 'Oh, jadi Suku Dayak Kenyah dan Suku Kutai di Kalimantan Timur itu dua suku yang berbeda ya, Kak!',
            voiceKeywords: ['beda', 'dua', 'suku', 'kenyah', 'kutai'],
            benar: true,
            balasanPemandu:
              'Betul sekali, Nak! Suku Dayak Kenyah terkenal dengan Rumah Lamin, busana Ta\'a dan Sapei Sapaq, serta musik Sape. Sedangkan Suku Kutai tinggal di sepanjang Sungai Mahakam dengan tradisi kerajaan dan Nasi Bekepor.',
            audioIdBalasan: 's13_balas_dua_suku',
            emosiBalasan: 'proud',
            gerakBalasan: 'tertawa',
            bubbleBalasan: 'Pintar Sekali!',
          },
          {
            id: 'tanya_warna_lamin',
            label: 'Ukiran warna kuning, hitam, dan putih di Rumah Lamin terlihat mencolok sekali!',
            voiceKeywords: ['ukiran', 'kuning', 'hitam', 'putih', 'lamin'],
            benar: true,
            balasanPemandu:
              'Pengamatanmu tajam! Warna kuning, hitam, dan putih pada ukiran Rumah Lamin memang menjadi ciri khas indah seni hias Suku Dayak Kenyah.',
            audioIdBalasan: 's13_balas_warna',
            emosiBalasan: 'happy',
            gerakBalasan: 'menunjuk',
            bubbleBalasan: 'Ciri Khas Lamin!',
          },
        ],
      },
    },
    // 2. Ukiran Kuning-Hitam-Putih Rumah Lamin
    {
      id: 's13_ukiran_lamin',
      pembicara: 'Kak Reza Kutai',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Perhatikan dinding depan Rumah Lamin! Ukiran bergaya sulur dan motif enggang berwarna kuning, hitam, dan putih ini melambangkan kewibawaan, keteduhan, serta kesucian hati masyarakat Dayak Kenyah.',
      audioId: 's13_ukiran_lamin',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'tangga',
      sasaranKamera: 'tangga',
      objekDisorot: 'ukiran_lamin',
      perhentian: 'tangga',
      bubble: 'Ukiran Kuning-Hitam-Putih',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'ukiran_lamin',
        judulAksi: 'Amati Ukiran Khas Rumah Lamin',
        labelTombol: 'Sentuh Ukiran Lamin',
        petunjukSingkat: 'Sentuh deretan ukiran warna kuning, hitam, dan putih pada dinding depan Rumah Lamin.',
        targetKetukan: 1,
        hasilSingkat: 'Ukiran kuning, hitam, dan putih menjadi identitas seni khas Rumah Lamin Suku Dayak Kenyah!',
      },
    },
    // 3. Patung Blontang di Halaman Rumah Lamin
    {
      id: 's13_patung_blontang',
      pembicara: 'Kak Reza Kutai',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Di halaman depan berdiri sepasang tiang kayu berukir tinggi bernama Blontang. Bagi masyarakat Dayak di Kalimantan Timur, patung kayu berukir ini dihormati sebagai simbol penjaga kampung dan warisan leluhur.',
      audioId: 's13_patung_blontang',
      emosi: 'warm',
      gerak: 'menjelaskan',
      titikTujuan: 'kolong',
      sasaranKamera: 'kolong',
      objekDisorot: 'patung_blontang',
      perhentian: 'kolong',
      bubble: 'Patung Kayu Blontang',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'patung_blontang',
        judulAksi: 'Amati Patung Kayu Blontang',
        labelTombol: 'Sentuh Patung Blontang',
        petunjukSingkat: 'Sentuh tiang kayu berukir Blontang di halaman depan Rumah Lamin sebanyak 2 kali.',
        targetKetukan: 2,
        labelProgres: 'Patung diamati',
        hasilSingkat: 'Patung kayu Blontang berdiri megah di halaman depan sebagai simbol penghormatan tradisi Rumah Lamin!',
      },
    },
    // 4. Balai Panjang Rumah Lamin
    {
      id: 's13_balai_panjang',
      pembicara: 'Kak Reza Kutai',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Tangga kayu ini membawa kita ke Balai Panjang di atas panggung Rumah Lamin. Ruang panjang yang lapang ini dipakai warga Dayak Kenyah untuk bermusyawarah, menari, dan menjamu tamu dengan ramah.',
      audioId: 's13_balai_panjang',
      emosi: 'warm',
      gerak: 'menunjuk',
      titikTujuan: 'ukiran',
      sasaranKamera: 'ukiran',
      objekDisorot: 'balai_panjang_lamin',
      perhentian: 'ukiran',
      bubble: 'Balai Panjang Lamin',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'balai_panjang_lamin',
        judulAksi: 'Amati Balai Panjang Rumah Lamin',
        labelTombol: 'Sentuh Balai Panjang',
        petunjukSingkat: 'Sentuh lantai panggung dan tangga menuju Balai Panjang Rumah Lamin.',
        targetKetukan: 1,
        hasilSingkat: 'Balai Panjang Rumah Lamin mempersatukan keluarga besar dalam semangat kebersamaan dan musyawarah!',
      },
    },
    // 5. Jembatan Kutai Kartanegara & Tepian Mahakam — Ibu Dayang
    {
      id: 's13_jembatan_kukar_intro',
      pembicara: 'Ibu Dayang',
      pembicaraRole: 'monument_guide',
      genderPembicara: 'female',
      teks: 'Selamat datang di Tenggarong, tepian Sungai Mahakam! Saya Ibu Dayang. Di belakang kita berdiri Jembatan Kutai Kartanegara berlengkung baja kuning emas yang menghubungkan wilayah bersejarah Kutai.',
      audioId: 's13_jembatan_kukar_intro',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'situs',
      sasaranKamera: 'situs',
      objekDisorot: null,
      perhentian: 'situs',
      bubble: 'Jembatan Kukar & Mahakam',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'tanya_kerajaan_kutai',
            label: 'Di tepian Sungai Mahakam ini dulu berdiri Kerajaan Kutai yang sangat tua di Indonesia ya, Bu?',
            voiceKeywords: ['kerajaan', 'kutai', 'tua', 'mahakam', 'sejarah'],
            benar: true,
            balasanPemandu:
              'Betul sekali! Kerajaan Kutai Martadipura dikenal sebagai kerajaan Hindu tertua di Nusantara dari abad ke-4 Masehi, dibuktikan oleh prasasti Yupa. Suku Kutai bangga menjaga sejarah panjang ini!',
            audioIdBalasan: 's13_balas_kerajaan',
            emosiBalasan: 'proud',
            gerakBalasan: 'menjelaskan',
            bubbleBalasan: 'Sejarah Kerajaan Kutai!',
          },
          {
            id: 'tanya_pesut_mahakam',
            label: 'Katanya di Sungai Mahakam juga hidup lumba-lumba air tawar yang langka, Bu?',
            voiceKeywords: ['pesut', 'mahakam', 'lumba', 'langka', 'sungai'],
            benar: true,
            balasanPemandu:
              'Benar! Namanya Pesut Mahakam, mamalia air tawar yang sangat langka dan dilindungi. Menjaga Sungai Mahakam tetap bersih membantu melindungi habitat Pesut Mahakam!',
            audioIdBalasan: 's13_balas_pesut',
            emosiBalasan: 'happy',
            gerakBalasan: 'mengangguk',
            bubbleBalasan: 'Lestarikan Pesut Mahakam!',
          },
        ],
      },
    },
    // 6. Sanggar Busana — Ta'a & Sapei Sapaq (Suku Dayak Kenyah)
    {
      id: 's13_busana_intro',
      pembicara: 'Kak Reza Kutai',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Sekarang ayo ke Sanggar Busana Kalimantan Timur! Kamu akan mencoba busana khas Suku Dayak Kenyah: Sapei Sapaq untuk putra dan Ta'a untuk putri serta hijab, dari beludru hitam berhiaskan manik warna-warni.",
      audioId: 's13_busana_intro',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'sanggar',
      sasaranKamera: 'sanggar',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: "Ta'a & Sapei Sapaq!",
      aksiPemain: { tipe: 'pasang_pakaian_adat', attireId: 'kenyah_taa_sapei_sapaq' },
    },
    {
      id: 's13_cermin',
      pembicara: 'Kak Reza Kutai',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Keren sekali! Kilau manik-manik kuning, merah, dan putih di atas beludru hitam sangat memukau dan sudah tersimpan di Lemari Nusantara. Sekarang ayo kita memetik alat musik Sape bersama Kak Reza!",
      audioId: 's13_cermin',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'cermin',
      sasaranKamera: 'cermin',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Indah Memukau!',
      aksiPemain: { tipe: 'pamer_cermin', attireId: 'kenyah_taa_sapei_sapaq' },
    },
    // 7. Aksi Unik Stage 13 — Memetik Sape Mengikuti Nada!
    {
      id: 's13_aksi_petik_sape',
      pembicara: 'Kak Reza Kutai',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Ini Sape, alat musik petik kayu berukir khas Suku Dayak Kenyah yang suaranya lembut seperti gemericik sungai. Ayo petik senar Sape yang menyala secara berurutan mengikuti nada melodinya!',
      audioId: 's13_aksi_petik_sape',
      emosi: 'excited',
      gerak: 'menjelaskan',
      titikTujuan: 'aksi_khas',
      sasaranKamera: 'aksi_khas',
      objekDisorot: null,
      perhentian: 'aksi_khas',
      bubble: 'Ayo Petik Sape!',
      aksiPemain: {
        tipe: 'petik_sape',
        judulAksi: 'Memetik Sape Khas Dayak Kenyah',
        petunjukSingkat:
          'Ikuti senar Sape yang menyala keemasan sebanyak 6 nada dengan sentuhan, klik mouse, atau tombol angka 1–5 / Spasi!',
        polaNada: [0, 2, 3, 4, 3, 2],
        balasanPujian:
          'Lembut dan merdu sekali petikan Sapemu! Alunan musik Dayak Kenyah ini sering mengiringi tarian penyambutan tamu. Sekarang yuk cicipi Nasi Bekepor khas Suku Kutai di warung Mak Ida!',
        audioIdPujian: 's13_sape_pujian',
      },
    },
    // 8. Sapaan Daerah + Warung Nasi Bekepor Khas Kutai (Mak Ida Kutai)
    {
      id: 's13_warung_sapa',
      pembicara: 'Mak Ida Kutai',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Selamat datang di Tanah Etam, Nak! Saya Mak Ida dari Suku Kutai. Kata etam dalam bahasa Kutai berarti kita bersama. Yuk balas sapaan hangat ini sebelum memasak Nasi Bekepor khas Kutai!',
      audioId: 's13_warung_sapa',
      emosi: 'warm',
      gerak: 'memberi_salam',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Salam Tanah Etam!',
      aksiPemain: {
        tipe: 'sapaan_daerah',
        frasa: 'Selamat datang di Tanah Etam!',
        arti: 'Selamat datang di tanah kita bersama (kata etam = kita dalam bahasa Kutai)',
        balasanPujian:
          'Terima kasih, Nak! Ayo kita masak Nasi Bekepor, hidangan nasi harum daun kemangi dan ikan asin gabus yang dulu menjadi sajian istimewa di Kutai!',
        audioIdPujian: 's13_sapaan_pujian',
        dishId: 'nasi_bekepor',
      },
    },
    {
      id: 's13_warung_masak',
      pembicara: 'Mak Ida Kutai',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Sentuh bahan Nasi Bekepor di meja: beras pulen, potongan ikan asin gabus goreng, daun kemangi segar, minyak sayur dan jeruk nipis, serta Sambal Raja yang tidak pedas untuk anak. Lalu aduk merata bersama Mak Ida!',
      audioId: 's13_warung_masak',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: 'Masak Nasi Bekepor!',
      aksiPemain: { tipe: 'masak_makanan_khas', dishId: 'nasi_bekepor' },
    },
    {
      id: 's13_warung_cerita',
      pembicara: 'Mak Ida Kutai',
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: 'Harum sekali daun kemangi dan jeruk nipis pada Nasi Bekepor buatanmu! Hidangan kebanggaan Suku Kutai ini sudah tersimpan lengkap di Buku Rasa Nusantara.',
      audioId: 's13_warung_cerita',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'warung_cicip',
      sasaranKamera: 'warung_cicip',
      objekDisorot: null,
      cicipAktif: true,
      perhentian: 'kuliner',
      bubble: 'Nasi Bekepor Siap!',
      aksiPemain: { tipe: 'cerita_kuliner', dishId: 'nasi_bekepor' },
    },
    // 9. Kuis Penutup Stage 13
    {
      id: 's13_kuis_intro',
      pembicara: 'Kak Reza Kutai',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Luar biasa perjalananmu mengenal Suku Dayak Kenyah dan Suku Kutai di Kalimantan Timur! Ayo tutup kunjungan hari ini dengan kuis singkat bersama Kak Reza.',
      audioId: 's13_kuis_intro',
      emosi: 'happy',
      gerak: 'tertawa',
      titikTujuan: 'kuis',
      sasaranKamera: 'kuis',
      objekDisorot: null,
      bubble: 'Siap Kuis Kaltim?',
      aksiPemain: { tipe: 'mulai_kuis', labelTombol: 'Mulai Kuis Kalimantan Timur' },
    },
  ],
};
