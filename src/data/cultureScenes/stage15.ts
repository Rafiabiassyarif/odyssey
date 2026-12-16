import type { CultureSceneDefinition } from './types';

/**
 * Stage 15 — Suku Toraja (Tana Toraja, Sulawesi Selatan)
 *
 * Penekanan budaya penting:
 * - Rumah Tongkonan: mempertahankan model atap melengkung menyerupai perahu, ukiran
 *   geometris Pa'ssura berempat warna alam (merah, kuning, hitam, putih), dan tiang penyangga
 *   tinggi Tulak Somba di depan dan belakang.
 * - Situs Ikonik: Kompleks Adat Kete Kesu — deretan rumah Tongkonan yang berhadapan rapi
 *   dengan deretan lumbung padi Alang Sura di seberang halaman batu (BUKAN kapal Phinisi).
 * - Penyebutan tradisi Rambu Solo': disebut SINGKAT dan HORMAT sebagai tradisi gotong
 *   royong keluarga dan masyarakat untuk menghormati orang tua serta leluhur — TANPA
 *   penyebutan atau penggambaran jenazah maupun penyembelihan hewan.
 * - Kuliner: Pa'piong halal berbahan ayam atau ikan bersama daun miana dan kelapa parut
 *   yang dimasak dalam ruas bambu bersama Indo' Rara.
 * - PERLU_DICEK: Pemetaan makna simbolis keempat warna Pa'ssura (merah, kuning, hitam, putih)
 *   untuk siswa SD–SMP agar tetap ringkas namun akurat, serta ejaan sapaan "Kurre sumanga!"
 *   dan istilah "Alang Sura".
 *
 * Pemeran suara bebas bentrok:
 * - Indo' Melati (Pemandu Rumah Tongkonan & Sanggar Busana, perempuan, F1)
 * - Pong Rante (Pemandu Kompleks Adat Kete Kesu, laki-laki, M2)
 * - Indo' Rara (Juru Masak Pa'piong Bambu Toraja, perempuan, F4)
 *
 * Aksi unik khas Stage 15:
 * - warna_passura — Mewarnai 4 bidang ukiran geometris Pa'ssura Toraja (Merah, Kuning, Hitam, Putih)
 */
export const STAGE_15_TORAJA_SCENE: CultureSceneDefinition = {
  level: 15,
  sceneId: 'stage_15_toraja_sulsel',
  siteName: 'Rumah Adat Tongkonan Toraja',
  province: 'Sulawesi Selatan',
  guideName: 'Pong Rante',
  guideGender: 'male',
  monumentSiteName: 'Kompleks Adat Kete Kesu',
  monumentGuideName: "Indo' Melati",
  monumentGuideGender: 'female',
  attireId: 'toraja_pokko_seppa',
  dishId: 'papiong_toraja',
  catatanVerifikasi: 'PERLU_DICEK',
  catatanDetail:
    'Verifikasi sapaan pembuka khas Bahasa Toraja ("Salama\'!") sebagai pengganti "Kurre sumanga!" yang berarti terima kasih dan dipindahkan ke akhir kunjungan; serta makna ringkas 4 warna Pa\'ssura dan ejaan Alang Sura.',
  proximityAudioId: 's15_sapa_dekat',
  proximityGreeting:
    "Salama'! Selamat datang di dataran tinggi Tana Toraja! Ayo mengenal Rumah Tongkonan dan ukiran Pa'ssura bersama Pong Rante!",
  proximityBubble: "Salama'!",
  selesaiAudioId: 's15_penutup_kuis',
  selesaiBubble: 'Kurre Sumanga!',
  selesaiTeks:
    "Kurre sumanga — terima kasih sudah belajar menghormati budaya Suku Toraja, mengamati atap Tongkonan dan lumbung Alang Sura di Kete Kesu, mewarnai ukiran Pa'ssura, mengenakan Baju Pokko dan Seppa Tallung Buku, serta memasak Pa'piong bambu!",
  stops: [
    { id: 'tangga', label: 'Atap Tongkonan' },
    { id: 'ukiran', label: "Ukiran Pa'ssura" },
    { id: 'kolong', label: 'Tiang Tulak Somba' },
    { id: 'situs', label: 'Kete Kesu' },
    { id: 'aksi_khas', label: "Warna Pa'ssura" },
    { id: 'busana', label: 'Pokko & Seppa' },
    { id: 'kuliner', label: "Pa'piong Bambu" },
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
      guideLookAtLocal: [0, 5.1, 0],
      playerLocal: [1.3, 0, 5.4],
      playerLookAtLocal: [0, 5.1, 0],
    },
    ukiran: {
      guideLocal: [-2.0, 0, 4.7],
      guideLookAtLocal: [0, 2.85, 2.35],
      playerLocal: [1.2, 0, 5.0],
      playerLookAtLocal: [0, 2.85, 2.35],
    },
    kolong: {
      guideLocal: [-2.3, 0, 4.9],
      guideLookAtLocal: [0, 2.7, 3.15],
      playerLocal: [1.2, 0, 5.2],
      playerLookAtLocal: [0, 2.7, 3.15],
    },
    situs: {
      anchor: 'monument',
      guideLocal: [-2.4, 0, 5.4],
      guideLookAtLocal: [0, 2.2, 0],
      playerLocal: [1.3, 0, 5.9],
      playerLookAtLocal: [0, 2.2, 0],
    },
    aksi_khas: {
      guideLocal: [-1.5, 0, 5.2],
      guideLookAtLocal: [0.8, 0, 5.8],
      playerLocal: [1.0, 0, 5.9],
      playerLookAtLocal: [-1.3, 1.2, 5.2],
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
      posLocal: [1.0, 3.45, 11.2],
      lookLocal: [0, 4.7, 0],
    },
    ukiran: {
      posLocal: [0.6, 2.65, 8.8],
      lookLocal: [0, 2.85, 2.35],
    },
    kolong: {
      posLocal: [0.8, 2.6, 9.8],
      lookLocal: [0, 2.6, 3.0],
    },
    situs: {
      anchor: 'monument',
      posLocal: [0.9, 3.4, 11.6],
      lookLocal: [0, 2.0, -0.2],
    },
    aksi_khas: {
      posLocal: [0.2, 2.35, 9.7],
      lookLocal: [-0.2, 1.45, 5.2],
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
    // 1. Salam di Depan Rumah Tongkonan
    {
      id: 's15_salam_1',
      pembicara: 'Pong Rante',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Salama'! Saya Pong Rante dari Tana Toraja, Sulawesi Selatan. Di belakang kita berdiri Rumah Tongkonan, rumah keluarga besar Suku Toraja yang atapnya melengkung gagah seperti perahu.",
      audioId: 's15_salam_1',
      emosi: 'happy',
      gerak: 'melambai',
      titikTujuan: 'salam',
      sasaranKamera: 'percakapan',
      objekDisorot: null,
      bubble: "Salama'!",
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'tanya_arti_tongkonan',
            label: 'Apa arti kata Tongkonan itu, Pong Rante?',
            voiceKeywords: ['arti', 'tongkonan', 'duduk', 'keluarga', 'pong'],
            benar: true,
            balasanPemandu:
              "Tongkonan berasal dari kata tongkon yang berarti duduk bersama. Rumah ini menjadi pusat kebersamaan dan musyawarah keluarga besar Suku Toraja!",
            audioIdBalasan: 's15_balas_tongkonan',
            emosiBalasan: 'proud',
            gerakBalasan: 'tertawa',
            bubbleBalasan: 'Rumah Kebersamaan!',
          },
          {
            id: 'tanya_suku_toraja',
            label: 'Tana Toraja berada di pegunungan indah Sulawesi Selatan ya, Pong?',
            voiceKeywords: ['pegunungan', 'toraja', 'sulawesi', 'indah', 'sejuk'],
            benar: true,
            balasanPemandu:
              "Benar sekali, Nak! Udara sejuk lembah dan pegunungan Tana Toraja menjaga tradisi seni ukir, tenun, dan arsitektur Tongkonan tetap lestari.",
            audioIdBalasan: 's15_balas_pegunungan',
            emosiBalasan: 'happy',
            gerakBalasan: 'mengangguk',
            bubbleBalasan: 'Indahnya Toraja!',
          },
        ],
      },
    },
    // 2. Atap Tongkonan Melengkung Seperti Perahu
    {
      id: 's15_atap_tongkonan',
      pembicara: 'Pong Rante',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Perhatikan atap Tongkonan yang melengkung menjulang ke depan dan belakang! Bentuknya seperti haluan perahu, mengingatkan pada kisah pelayaran leluhur serta keteduhan rumah di pegunungan.',
      audioId: 's15_atap_tongkonan',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'tangga',
      sasaranKamera: 'tangga',
      objekDisorot: 'atap_tongkonan',
      perhentian: 'tangga',
      bubble: 'Atap Melengkung!',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'atap_tongkonan',
        judulAksi: 'Amati Atap Tongkonan',
        labelTombol: 'Sentuh Atap Tongkonan',
        petunjukSingkat: 'Sentuh atap Tongkonan yang melengkung gagah seperti perahu.',
        targetKetukan: 1,
        hasilSingkat: 'Atap Tongkonan yang melengkung curam melindungi rumah dari hujan pegunungan sekaligus menjadi ciri khas Toraja!',
      },
    },
    // 3. Ukiran Empat Warna Pa'ssura
    {
      id: 's15_ukiran_passura',
      pembicara: 'Pong Rante',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Sekarang lihat dinding kayu di depan rumah! Ukiran geometris berempat warna alami — merah, kuning, hitam, dan putih — ini disebut Pa'ssura, yang menyampaikan pesan kebaikan bagi keluarga.",
      audioId: 's15_ukiran_passura',
      emosi: 'warm',
      gerak: 'menjelaskan',
      titikTujuan: 'ukiran',
      sasaranKamera: 'ukiran',
      objekDisorot: 'ukiran_passura',
      ukiranDiperbesar: true,
      perhentian: 'ukiran',
      bubble: "Ukiran Pa'ssura",
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'ukiran_passura',
        judulAksi: "Periksa Ukiran Pa'ssura",
        labelTombol: "Sentuh Ukiran Pa'ssura",
        petunjukSingkat: "Sentuh panel ukiran Pa'ssura empat warna pada dinding depan Tongkonan.",
        targetKetukan: 1,
        hasilSingkat: "Ukiran Pa'ssura memadukan warna merah, kuning, hitam, dan putih yang indah serta sarat pesan budaya!",
      },
    },
    // 4. Tiang Tulak Somba
    {
      id: 's15_tiang_tulak_somba',
      pembicara: 'Pong Rante',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: 'Di ujung depan dan belakang berdiri tiang kayu tinggi bernama Tulak Somba. Tiang ini menopang ujung atap Tongkonan yang menjulang agar tetap kokoh dan seimbang.',
      audioId: 's15_tiang_tulak_somba',
      emosi: 'warm',
      gerak: 'menunjuk',
      titikTujuan: 'kolong',
      sasaranKamera: 'kolong',
      objekDisorot: 'tiang_tulak_somba',
      perhentian: 'kolong',
      bubble: 'Tiang Tulak Somba',
      aksiPemain: {
        tipe: 'interaksi_rumah',
        partId: 'tiang_tulak_somba',
        judulAksi: 'Amati Tiang Tulak Somba',
        labelTombol: 'Sentuh Tiang Tulak Somba',
        petunjukSingkat: 'Sentuh tiang kayu penyangga tinggi Tulak Somba di bagian depan Tongkonan.',
        targetKetukan: 1,
        hasilSingkat: 'Tiang Tulak Somba menopang ujung atap Tongkonan yang panjang agar kokoh diterpa angin pegunungan!',
      },
    },
    // 5. Kompleks Adat Kete Kesu — Indo' Melati (termasuk penyebutan hormat Rambu Solo')
    {
      id: 's15_kete_kesu_intro',
      pembicara: "Indo' Melati",
      pembicaraRole: 'monument_guide',
      genderPembicara: 'female',
      teks: "Selamat datang di Kompleks Adat Kete Kesu! Saya Indo' Melati. Lihat bagaimana barisan Rumah Tongkonan berdiri menghadap barisan lumbung padi Alang Sura yang lebih mungil di seberang halaman batu!",
      audioId: 's15_kete_kesu_intro',
      emosi: 'proud',
      gerak: 'menunjuk',
      titikTujuan: 'situs',
      sasaranKamera: 'situs',
      objekDisorot: null,
      perhentian: 'situs',
      bubble: 'Kompleks Kete Kesu!',
      aksiPemain: {
        tipe: 'pilih_balasan',
        pilihan: [
          {
            id: 'tanya_alang_sura',
            label: "Jadi bangunan kecil bertiang licin di seberang Tongkonan itu lumbung padi Alang Sura ya, Indo'?",
            voiceKeywords: ['alang', 'sura', 'lumbung', 'padi', 'kete'],
            benar: true,
            balasanPemandu:
              'Benar sekali! Tiang batang palem pada Alang Sura sengaja dibuat halus dan licin agar hasil panen padi keluarga tetap aman tersimpan di dalamnya.',
            audioIdBalasan: 's15_balas_alang',
            emosiBalasan: 'happy',
            gerakBalasan: 'menjelaskan',
            bubbleBalasan: 'Lumbung Alang Sura!',
          },
          {
            id: 'tanya_rambu_solo',
            label: "Apa makna gotong royong keluarga pada upacara adat Rambu Solo' di Toraja, Indo'?",
            voiceKeywords: ['rambu', 'solo', 'gotong', 'royong', 'hormat'],
            benar: true,
            balasanPemandu:
              "Rambu Solo' adalah tradisi penghormatan terakhir kepada orang tua dan sesepuh keluarga yang dilaksanakan bersama seluruh kerabat dengan semangat gotong royong, kerukunan, dan rasa hormat yang mendalam.",
            audioIdBalasan: 's15_balas_rambu',
            emosiBalasan: 'warm',
            gerakBalasan: 'mengangguk',
            bubbleBalasan: 'Gotong Royong Keluarga!',
          },
        ],
      },
    },
    // 6. Aksi Unik Stage 15 — Mewarnai 4 Bidang Ukiran Pa'ssura Toraja
    {
      id: 's15_aksi_warna_passura',
      pembicara: 'Pong Rante',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Sekarang ayo coba melukis panel ukiran Pa'ssura Toraja! Pilih dan isi keempat bidang ukirannya memakai empat warna alami khas Toraja: merah, kuning, hitam, dan putih.",
      audioId: 's15_aksi_warna_passura',
      emosi: 'excited',
      gerak: 'menjelaskan',
      titikTujuan: 'aksi_khas',
      sasaranKamera: 'aksi_khas',
      objekDisorot: null,
      perhentian: 'aksi_khas',
      bubble: "Warnai Pa'ssura!",
      aksiPemain: {
        tipe: 'warna_passura',
        judulAksi: "Mewarnai Empat Warna Ukiran Pa'ssura Toraja",
        petunjukSingkat:
          "Pilih 4 warna tradisional Toraja untuk mengisi panel ukiran Pa'ssura (sentuh, klik mouse, atau tombol angka 1–4 / Spasi).",
        bidangList: [
          {
            id: 'merah_tanah',
            nama: 'Motif Garis Kehidupan',
            makna: 'Warna merah tanah liat melambangkan semangat kehidupan dan keberanian dalam kebersamaan.',
            warnaHex: '#b91c1c',
            namaWarna: 'Merah Tanah',
          },
          {
            id: 'kuning_harapan',
            nama: 'Motif Sinar Matahari',
            makna: 'Warna kuning kunyit melambangkan harapan baik, sukacita, dan cahaya kebijaksanaan.',
            warnaHex: '#facc15',
            namaWarna: 'Kuning Kunyit',
          },
          {
            id: 'hitam_keteguhan',
            nama: 'Motif Lingkar Pelindung',
            makna: 'Warna hitam jelaga melambangkan keteguhan hati dan kehormatan tradisi leluhur.',
            warnaHex: '#18181b',
            namaWarna: 'Hitam Jelaga',
          },
          {
            id: 'putih_ketulusan',
            nama: 'Motif Bintang Ketulusan',
            makna: 'Warna putih kapur melambangkan kesucian niat, ketulusan, dan perdamaian hati.',
            warnaHex: '#f8fafc',
            namaWarna: 'Putih Kapur',
          },
        ],
        balasanPujian:
          "Bagus sekali perpaduan keempat warna Pa'ssuramu! Sekarang ayo mampir ke Sanggar Busana Tana Toraja untuk mencoba Baju Pokko dan Seppa Tallung Buku!",
        audioIdPujian: 's15_passura_pujian',
      },
    },
    // 7. Sanggar Busana — Baju Pokko & Seppa Tallung Buku
    {
      id: 's15_busana_intro',
      pembicara: 'Pong Rante',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Selamat datang di Sanggar Busana Tana Toraja! Kamu bisa mencoba Baju Pokko kuning dengan kalung manik Kandaure untuk putri dan hijab, atau Seppa Tallung Buku dengan ikat kepala Passapu untuk putra.",
      audioId: 's15_busana_intro',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'sanggar',
      sasaranKamera: 'sanggar',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Baju Pokko & Seppa!',
      aksiPemain: { tipe: 'pasang_pakaian_adat', attireId: 'toraja_pokko_seppa' },
    },
    {
      id: 's15_cermin',
      pembicara: 'Pong Rante',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Melo tangbara — indah sekali! Busana Baju Pokko dan Seppa Tallung Buku sudah tersimpan rapi di Lemari Nusantara. Ayo kita memasak Pa'piong halal di dapur bambu Indo' Rara!",
      audioId: 's15_cermin',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'cermin',
      sasaranKamera: 'cermin',
      objekDisorot: null,
      perhentian: 'busana',
      bubble: 'Indah Sekali!',
      aksiPemain: { tipe: 'pamer_cermin', attireId: 'toraja_pokko_seppa' },
    },
    // 8. Sapaan Daerah + Warung Pa'piong Toraja (Indo' Rara)
    {
      id: 's15_warung_sapa',
      pembicara: "Indo' Rara",
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: "Salama', Nak! Saya Indo' Rara, juru masak Pa'piong khas Toraja. Sebelum memasukkan bumbu dan ayam ke dalam ruas bambu hijau, ayo ucapkan sapaan ramah khas Toraja ini bersama!",
      audioId: 's15_warung_sapa',
      emosi: 'warm',
      gerak: 'memberi_salam',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: "Salama'!",
      aksiPemain: {
        tipe: 'sapaan_daerah',
        frasa: "Salama'!",
        arti: 'Salam sejahtera / selamat datang (sapaan ramah khas Toraja)',
        balasanPujian:
          "Salama', Nak! Ramah sekali sapaanmu. Ayo siapkan daging ayam atau ikan halal dengan daun miana dan kelapa parut untuk dimasak di dalam ruas bambu Pa'piong!",
        audioIdPujian: 's15_sapaan_pujian',
        dishId: 'papiong_toraja',
      },
    },
    {
      id: 's15_warung_masak',
      pembicara: "Indo' Rara",
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: "Sentuh bahan Pa'piong di meja: potongan ayam atau ikan halal, daun miana merah-hijau, kelapa parut segar, bumbu serai dan lengkuas, serta ruas bambu hijau. Lalu aduk dan panggang bersama Indo' Rara!",
      audioId: 's15_warung_masak',
      emosi: 'happy',
      gerak: 'menunjuk',
      titikTujuan: 'warung',
      sasaranKamera: 'warung',
      objekDisorot: null,
      perhentian: 'kuliner',
      bubble: "Masak Pa'piong!",
      aksiPemain: { tipe: 'masak_makanan_khas', dishId: 'papiong_toraja' },
    },
    {
      id: 's15_warung_cerita',
      pembicara: "Indo' Rara",
      pembicaraRole: 'chef',
      genderPembicara: 'female',
      teks: "Kurre sumanga, Nak! Harum sekali aroma daun miana dan bambu panggang pada Pa'piong buatanmu! Sajian halal kebanggaan Tana Toraja ini sudah tersimpan lengkap di Buku Rasa Nusantara.",
      audioId: 's15_warung_cerita',
      emosi: 'proud',
      gerak: 'tertawa',
      titikTujuan: 'warung_cicip',
      sasaranKamera: 'warung_cicip',
      objekDisorot: null,
      cicipAktif: true,
      perhentian: 'kuliner',
      bubble: 'Kurre Sumanga!',
      aksiPemain: { tipe: 'cerita_kuliner', dishId: 'papiong_toraja' },
    },
    // 9. Kuis Penutup Stage 15
    {
      id: 's15_kuis_intro',
      pembicara: 'Pong Rante',
      pembicaraRole: 'house_guide',
      genderPembicara: 'male',
      teks: "Kurre sumanga — terima kasih atas kunjunganmu mengenal Suku Toraja hari ini! Di akhir kunjungan, orang Toraja mengucapkan Kurre sumanga sebagai ungkapan terima kasih. Ayo tutup perjalanan di Tana Toraja dengan kuis singkat bersama Pong Rante.",
      audioId: 's15_kuis_intro',
      emosi: 'happy',
      gerak: 'tertawa',
      titikTujuan: 'kuis',
      sasaranKamera: 'kuis',
      objekDisorot: null,
      bubble: 'Kurre Sumanga!',
      aksiPemain: { tipe: 'mulai_kuis', labelTombol: 'Mulai Kuis Budaya Toraja' },
    },
  ],
};
