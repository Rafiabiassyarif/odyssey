import type { ArcId } from '../types/game';
import { getActiveSeenStoriesStorageKey } from '../utils/adminRuntime';
import { BUILTIN_STAGE_TOTAL, contentStageOf } from './stageContent';
import { LEVELS } from './levels';

export type StorySpeakerType = 'narrator' | 'mentor' | 'hero' | 'boss';

export interface StoryDialogueLine {
  speaker: string;
  role: string;
  speakerType: StorySpeakerType;
  text: string;
  /** Fixed audio ID matching public/audio/naskah.csv (hero lines resolve _putra/_putri at runtime). */
  audioId?: string;
  /** Stage number (1..20) for stage briefings; undefined/0 for chapter prologues. */
  stageLevel?: number;
}

export interface StoryChapter {
  arcId: ArcId;
  chapterNum: number;
  chapterCode: string;
  title: string;
  subtitle: string;
  relicName: string;
  relicColor: string;
  relicLore: string;
  unlockLevel: number;
  clearLevel: number;
  synopsis: string;
  prologueLines: StoryDialogueLine[];
}

export interface StageStory {
  level: number;
  episodeTitle: string;
  tabletTitle: string;
  tabletInscription: string;
  briefingLines: StoryDialogueLine[];
  victoryEpilogue: string;
}

export const GRAND_SAGA = {
  title: 'Legenda Empat Cakra Ilmu Nusantara',
  tagline: 'Ketika Kabut Lupa menyelimuti kepulauan, hanya pelayar cendekia yang mampu menyalakan kembali mercusuar pengetahuan.',
  overview:
    'Berabad-abad silam, Kepulauan Nusantara dijaga oleh Empat Cakra Ilmu yang memancarkan cahaya kebijaksanaan dari Menara Puncak Cakrawala. Namun, Kaisar Cakrawala Nusantara mematahkan keseimbangan itu dan menyerahkan keempat Cakra kepada para Jenderal Bajak Laut serta Penjaga Kuno. Sebagai Pelajar Nusantara terpilih, kapal Phinisi Cakrawala kini berada di bawah komandomu untuk merebut kembali keempat Cakra dan memulihkan terang ilmu di seluruh kepulauan.',
};

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    arcId: 'pantai_cakrawala',
    chapterNum: 1,
    chapterCode: 'BAB I',
    title: 'Kebangkitan di Pesisir Sumatra',
    subtitle: 'Aceh, Danau Toba, Ranah Minang, Sungai Musi & Sunda Kelapa',
    relicName: 'Cakra Bahari',
    relicColor: '#38BDF8',
    relicLore: 'Kompas kristal biru tua yang memandu kapal Phinisi menembus ombak badai dan kabut pelabuhan.',
    unlockLevel: 1,
    clearLevel: 5,
    synopsis:
      'Armada Korsair Merah memblokade Selat Malaka dan memadamkan mercusuar Sabang di ujung barat Sumatra. Perjalananmu dimulai dari Aceh, menyusuri Danau Toba, Ranah Minang, dan Sungai Musi, lalu menyeberang ke Sunda Kelapa untuk menghadapi Jenderal Bara Sunda Kelapa yang menyembunyikan Cakra Bahari.',
    prologueLines: [
      {
        speaker: 'Tambo Nusantara',
        role: 'Prolog Bab I',
        speakerType: 'narrator',
        text: 'Kabut kelabu turun menyelimuti Nusantara. Empat Cakra Pengetahuan telah dipecah dan disembunyikan di empat wilayah besar. Petualanganmu dimulai dari Pulau Sumatra di ujung barat.',
      },
      {
        speaker: 'Teuku Bahri',
        role: 'Navigator Sabang',
        speakerType: 'mentor',
        text: 'Syukurlah kau tiba tepat waktu di Sabang, {hero}! Kapal Phinisi Cakrawala sudah siap berlayar, tetapi armada Kapten Karang Sabang menutup jalur Selat Malaka di pesisir Sumatra.',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Jangan khawatir, Teuku Bahri! Dengan bekal ilmu dan keberanian, aku akan menyalakan kembali mercusuar dan merebut Cakra Bahari!',
      },
      {
        speaker: 'Teuku Bahri',
        role: 'Navigator Sabang',
        speakerType: 'mentor',
        text: 'Perhatikan Pilar Kristal Cahaya dan Prasasti Kuno di setiap pulau. Kumpulkan petunjuk, kalahkan perompak patroli, lalu tantang penjaga gerbang!',
      },
    ],
  },
  {
    arcId: 'gurun_aksara',
    chapterNum: 2,
    chapterCode: 'BAB II',
    title: 'Gulungan Aksara Jawa, Bali & Nusa Tenggara',
    subtitle: 'Candi Agung, Lautan Pasir Bromo & Sabana Komodo',
    relicName: 'Cakra Aksara',
    relicColor: '#F59E0B',
    relicLore: 'Lempeng emas berukir aksara purba yang membuka segel perpustakaan dan menguraikan teka-teki logika.',
    unlockLevel: 6,
    clearLevel: 10,
    synopsis:
      'Usai membebaskan pesisir Sumatra, peta bintang mengarahkan Phinisi ke Jawa, Bali, dan Nusa Tenggara. Kabut menyelimuti candi dan sabana, sementara Raja Sabana Komodo menyegel Cakra Aksara di timur kepulauan.',
    prologueLines: [
      {
        speaker: 'Tambo Nusantara',
        role: 'Prolog Bab II',
        speakerType: 'narrator',
        text: 'Dengan Cakra Bahari bersinar di haluan, Phinisi menembus arus selatan dan berlabuh di pesisir selatan Pulau Jawa.',
      },
      {
        speaker: 'Pak Hasan',
        role: 'Penjaga Arsip Kuno',
        speakerType: 'mentor',
        text: 'Selamat datang di tanah Jawa dan Nusa Tenggara, {hero}. Sejak Raja Sabana Komodo membangkitkan penjaga batu candi, semua gulungan lontar ilmu terkunci rapat.',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Teka-teki dan angin pegunungan tidak akan menghentikanku. Aku akan menyusuri candi, lautan pasir Bromo, hingga sabana Pulau Komodo!',
      },
    ],
  },
  {
    arcId: 'kota_kanal',
    chapterNum: 3,
    chapterCode: 'BAB III',
    title: 'Arus Sungai Kalimantan & Layar Sulawesi',
    subtitle: 'Kapuas, Pasar Terapung, Mahakam, Makassar & Toraja',
    relicName: 'Cakra Samudra',
    relicColor: '#60A5FA',
    relicLore: 'Kemudi perunggu berukir motif Dayak dan Bugis yang mampu membaca arus sungai besar dan angin laut Selat Makassar.',
    unlockLevel: 11,
    clearLevel: 15,
    synopsis:
      'Kabut Lupa menutup sungai-sungai besar Kalimantan dan pelabuhan Sulawesi. Perahu jukung tak bisa ke pasar, kapal phinisi tak bisa berlayar. Dari Sungai Kapuas hingga dataran tinggi Tana Toraja, kau harus memulihkan jalur air dan merebut Cakra Samudra dari Laksamana Awan Tongkonan.',
    prologueLines: [
      {
        speaker: 'Tambo Nusantara',
        role: 'Prolog Bab III',
        speakerType: 'narrator',
        text: 'Dua Cakra telah menyatu. Phinisi berlayar ke utara, menuju Pulau Kalimantan yang dibelah sungai-sungai raksasa, lalu ke Pulau Sulawesi di seberang Selat Makassar.',
      },
      {
        speaker: 'Pak Galih',
        role: 'Tetua Rumah Betang',
        speakerType: 'mentor',
        text: '{hero}, sejak Kabut Lupa turun di Sungai Kapuas, perahu warga tersesat dan Tugu Khatulistiwa di Pontianak tidak lagi bersinar!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Ayo kita pulihkan jalur sungai Kalimantan dan pelabuhan Sulawesi, lalu rebut kembali Cakra Samudra!',
      },
    ],
  },
  {
    arcId: 'benteng_awan',
    chapterNum: 4,
    chapterCode: 'BAB IV',
    title: 'Fajar di Ujung Timur Nusantara',
    subtitle: 'Bunaken, Kepulauan Rempah, Raja Ampat, Baliem & Merauke',
    relicName: 'Cakra Langit',
    relicColor: '#FACC15',
    relicLore: 'Mahkota cahaya fajar yang pertama kali menyala di ufuk timur Indonesia, penyatu seluruh ilmu dari Sabang sampai Merauke.',
    unlockLevel: 16,
    clearLevel: 20,
    synopsis:
      'Matahari Indonesia terbit pertama kali di timur, tetapi Kabut Lupa menahannya. Dari taman laut Bunaken, Kepulauan Rempah Maluku, Raja Ampat, hingga Lembah Baliem, kau berlayar menuju Merauke untuk ujian terakhir melawan Kaisar Cakrawala Nusantara.',
    prologueLines: [
      {
        speaker: 'Tambo Nusantara',
        role: 'Prolog Bab IV',
        speakerType: 'narrator',
        text: 'Tiga Cakra bersinar di haluan. Phinisi kini menuju wilayah timur: Sulawesi Utara, Kepulauan Maluku, dan Tanah Papua, tempat fajar Nusantara menyingsing.',
      },
      {
        speaker: 'Kak Kirana',
        role: 'Pemain Kolintang Minahasa',
        speakerType: 'mentor',
        text: 'Selamat datang di Manado, {hero}! Kaisar Cakrawala menunggu di Merauke, ujung timur Nusantara, dijaga para panglima dari Maluku sampai Pegunungan Jayawijaya.',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Inilah babak terakhir. Dari Sabang sampai Merauke, aku akan membuktikan bahwa ilmu yang tulus lebih kuat dari segala kekuasaan!',
      },
    ],
  },
];

export const STAGE_STORIES: Record<number, StageStory> = {
  1: {
    level: 1,
    episodeTitle: 'Pelayaran Pertama dari Titik Nol',
    tabletTitle: 'Prasasti Tugu Kilometer Nol',
    tabletInscription:
      '“Dari titik paling barat inilah langkah menyusuri Nusantara dimulai. Siapa pun yang berani bertanya, lautan akan menjadi ruang kelasnya.”',
    briefingLines: [
      {
        speaker: 'Teuku Bahri',
        role: 'Navigator Sabang',
        speakerType: 'mentor',
        text: 'Selamat datang di Pulau Weh, Sabang, {hero}! Di sini berdiri Tugu Kilometer Nol Indonesia. Jelajahi pulau, nyalakan Pilar Kristal, dan ambil peti perbekalan sebelum berlayar.',
      },
      {
        speaker: 'Kapten Karang Sabang',
        role: 'Penjaga Titik Nol Barat',
        speakerType: 'boss',
        text: 'Hahaha! Pelajar baru ingin melewati perairan Sabang? Kalahkan dulu anak buahku di pantai, lalu hadapi aku di Gerbang Bos!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Tantangan diterima, Kapten Karang Sabang! Aku tidak akan gentar!',
      },
    ],
    victoryEpilogue:
      'Kapten Karang Sabang menurunkan pedangnya dengan hormat. Mercusuar Sabang menyala lagi, dan warga Aceh bersorak melepas Phinisimu menuju Danau Toba di Sumatra Utara.',
  },
  2: {
    level: 2,
    episodeTitle: 'Riak Kabut di Danau Toba',
    tabletTitle: 'Catatan Penenun Ulos',
    tabletInscription:
      '“Benang ulos ditenun helai demi helai. Begitu pula ilmu: dirajut sedikit demi sedikit setiap hari.”',
    briefingLines: [
      {
        speaker: 'Inang Sari',
        role: 'Penenun Ulos Toba',
        speakerType: 'mentor',
        text: 'Horas, {hero}! Kepiting Baja Samosir memutus tali perahu nelayan di tepi Danau Toba. Tanpa perahu, warga tak bisa menyeberang ke Pulau Samosir.',
      },
      {
        speaker: 'Kepiting Baja Samosir',
        role: 'Penguasa Tepian Toba',
        speakerType: 'boss',
        text: 'KLAK-KLAK! Cangkang bajaku tak tertembus, kecuali jawabanmu benar-benar akurat!',
      },
    ],
    victoryEpilogue:
      'Kepiting Baja Samosir mundur ke dasar danau. Perahu-perahu kembali menyeberang ke Samosir, dan Inang Sari menghadiahkan sehelai ulos sebagai bekal menuju Ranah Minang.',
  },
  3: {
    level: 3,
    episodeTitle: 'Gonjong Rumah Gadang & Ombak Padang',
    tabletTitle: 'Tambo Ranah Minang',
    tabletInscription:
      '“Alam takambang jadi guru: alam yang terbentang luas adalah guru bagi yang mau belajar.”',
    briefingLines: [
      {
        speaker: 'Datuak Raka',
        role: 'Penjaga Rumah Gadang',
        speakerType: 'mentor',
        text: 'Korsair Ombak Padang menjarah kompas para nelayan di pantai barat Sumatra, {hero}. Hati-hati dengan perompak yang berpatroli di sekitar pohon kelapa.',
      },
      {
        speaker: 'Korsair Ombak Padang',
        role: 'Perompak Pantai Barat',
        speakerType: 'boss',
        text: 'Kalau kau memang secerdas kabarnya, buktikan di hadapanku di ujung pantai!',
      },
    ],
    victoryEpilogue:
      'Seluruh kompas nelayan kembali ke pemiliknya. Korsair Ombak Padang mengaku kalah dan membocorkan bahwa Golem Batu menjaga tepian Sungai Musi di Palembang.',
  },
  4: {
    level: 4,
    episodeTitle: 'Gema Batu Sriwijaya di Sungai Musi',
    tabletTitle: 'Prasasti Tepian Musi',
    tabletInscription:
      '“Sriwijaya pernah menjadi pusat belajar para musafir dari negeri jauh. Ilmu membuat sebuah negeri dihormati dunia.”',
    briefingLines: [
      {
        speaker: 'Nenek Lintang',
        role: 'Perajin Songket Musi',
        speakerType: 'mentor',
        text: 'Lihat Jembatan Ampera di atas Sungai Musi itu, {hero}. Golem Batu Sriwijaya terbangun karena Kabut Lupa dan menghalangi perahu menuju pasar.',
      },
      {
        speaker: 'Golem Batu Sriwijaya',
        role: 'Penjaga Sungai Musi',
        speakerType: 'boss',
        text: 'GRRRM... Hanya yang mengenal kejayaan Sriwijaya yang boleh melintasi Sungai Musi!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Aku akan menenangkan Golem Batu Sriwijaya dan membuka kembali jalur Sungai Musi, Nenek Lintang!',
      },
    ],
    victoryEpilogue:
      'Batu-batu Golem kembali tenang di tepian sungai. Perahu ketek berlalu-lalang lagi di bawah Jembatan Ampera, dan arah angin menunjuk ke Selat Sunda menuju Pulau Jawa.',
  },
  5: {
    level: 5,
    episodeTitle: 'Duel di Pelabuhan Sunda Kelapa',
    tabletTitle: 'Tugu Pelabuhan Sunda Kelapa',
    tabletInscription:
      '“Pelabuhan tua ini sudah ramai sejak zaman kerajaan. Nakhoda hebat memadukan keberanian hati dan kejernihan akal.”',
    briefingLines: [
      {
        speaker: 'Kang Bima',
        role: 'Musisi Angklung',
        speakerType: 'mentor',
        text: 'Wilujeng sumping, {hero}! Jenderal Bara Sunda Kelapa menyandera Cakra Bahari di pelabuhan tua Jakarta. Kumpulkan kekuatan dari musuh pulau sebelum duel!',
      },
      {
        speaker: 'Jenderal Bara Sunda Kelapa',
        role: 'Bos Gerbang Pulau Jawa',
        speakerType: 'boss',
        text: 'Akhirnya kau sampai, pelayar cilik! Hanya yang lolos seluruh ujian pengetahuanku yang pantas menyentuh Cakra Bahari!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Untuk seluruh warga Sumatra dan Jawa, aku akan merebut kembali Cakra Bahari!',
      },
    ],
    victoryEpilogue:
      'CAKRA BAHARI DIPEROLEH! Sinar biru memancar ke langit dan melenyapkan kabut dari pesisir Sumatra hingga Sunda Kelapa. Iringan angklung Parahyangan mengantar Phinisimu menyusuri Pulau Jawa, Bali, dan Nusa Tenggara!',
  },
  6: {
    level: 6,
    episodeTitle: 'Teka-Teki Relief Borobudur',
    tabletTitle: 'Prasasti Relief Candi Jawa',
    tabletInscription:
      '“Di tanah subur di kaki gunung, huruf dan angka adalah pelita yang menuntun langkah pelajar.”',
    briefingLines: [
      {
        speaker: 'Pak Hasan',
        role: 'Kurator Batik & Candi',
        speakerType: 'mentor',
        text: 'Candi Borobudur menyimpan ribuan panel relief yang bercerita, {hero}. Ksatria Batu Candi tak akan membuka pelataran sebelum kita lolos ujian logika.',
      },
      {
        speaker: 'Ksatria Batu Candi',
        role: 'Penjaga Relief Kuno',
        speakerType: 'boss',
        text: 'Langkahmu berhenti di sini! Jawab setiap tantanganku atau mundurlah dari pelataran candi!',
      },
    ],
    victoryEpilogue:
      'Ksatria Batu Candi kembali diam seperti arca. Pak Hasan membekalimu selembar batik Yogyakarta, dan jalur menuju Lautan Pasir Gunung Bromo kini aman dilalui.',
  },
  7: {
    level: 7,
    episodeTitle: 'Kabut Pagi Lautan Pasir Bromo',
    tabletTitle: 'Prasasti Kaldera Tengger',
    tabletInscription:
      '“Satu ilmu yang diamalkan membawa manfaat lebih luas daripada lautan pasir di kaki gunung.”',
    briefingLines: [
      {
        speaker: 'Ning Nadya',
        role: 'Pemandu Kaldera Tengger',
        speakerType: 'mentor',
        text: 'Kalajengking Kaldera Bromo menghalangi jalur warga Tengger melintasi lautan pasir, {hero}. Waspadai pengawalnya di sekitar lereng!',
      },
      {
        speaker: 'Kalajengking Kaldera Bromo',
        role: 'Pengawal Lautan Pasir',
        speakerType: 'boss',
        text: 'SSSKK! Pasir kaldera ini wilayahku. Satu jawaban salah, kau tersesat di lautan pasir!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Aku akan membuka kembali jalur kaldera Bromo untuk warga Tengger!',
      },
    ],
    victoryEpilogue:
      'Jalur Lautan Pasir Bromo kembali tenang. Dari Surabaya, Kota Pahlawan, Ning Nadya mengantarmu ke kapal yang berlayar menuju Pulau Dewata, Bali.',
  },
  8: {
    level: 8,
    episodeTitle: 'Lontar Ilmu di Tebing Uluwatu',
    tabletTitle: 'Lontar Pustaka Pulau Dewata',
    tabletInscription:
      '“Lontar adalah daun yang menyimpan ilmu ratusan tahun. Buku membawa pikiran melampaui batas ruang dan zaman.”',
    briefingLines: [
      {
        speaker: 'Bli Darto',
        role: 'Seniman Ukir Bali',
        speakerType: 'mentor',
        text: 'Om Swastiastu, {hero}! Dari sanggar ukir di Ubud kami menjaga naskah lontar kuno. Barong Gapura Karang kini menutup jalan ke Pura Uluwatu di atas tebing.',
      },
      {
        speaker: 'Barong Gapura Karang',
        role: 'Penjaga Tebing Uluwatu',
        speakerType: 'boss',
        text: 'Hanya pemilik nalar sejernih fajar yang boleh membaca lontar purba. Bersiaplah menjawab!',
      },
    ],
    victoryEpilogue:
      'Barong Gapura Karang menunduk takzim dan membuka kotak lontar. Matahari terbenam di Uluwatu menerangi petunjuk berikutnya: Pulau Lombok dan Gunung Rinjani.',
  },
  9: {
    level: 9,
    episodeTitle: 'Angin Kencang di Lereng Rinjani',
    tabletTitle: 'Prasasti Desa Sade',
    tabletInscription:
      '“Ketika badai mengaburkan pandangan, ketenangan pikiran adalah lentera yang tak pernah padam.”',
    briefingLines: [
      {
        speaker: 'Kak Dimas',
        role: 'Pemandu Desa Sade',
        speakerType: 'mentor',
        text: 'Korsair Angin Rinjani merampas kunci kompas pelayaran menuju NTT dari desa Sasak kami, {hero}! Mereka bersembunyi di lereng Gunung Rinjani.',
      },
      {
        speaker: 'Korsair Angin Rinjani',
        role: 'Pemburu Pusaka Sasak',
        speakerType: 'boss',
        text: 'Pusaka lereng Rinjani ini milikku! Jangan harap kau bisa merebut kuncinya!',
      },
    ],
    victoryEpilogue:
      'Kunci kompas kembali ke Desa Sade. Di seberang selat timur, perbukitan sabana Pulau Komodo menanti pertarungan penentu.',
  },
  10: {
    level: 10,
    episodeTitle: 'Raja Sabana & Cakra Aksara',
    tabletTitle: 'Prasasti Sabana Komodo',
    tabletInscription:
      '“Aksara mengikat kebijaksanaan agar tak lekang oleh angin sabana maupun deburan waktu.”',
    briefingLines: [
      {
        speaker: 'Mama Ratna',
        role: 'Penenun Ikat NTT',
        speakerType: 'mentor',
        text: 'Di puncak bukit sabana Taman Nasional Komodo menanti Raja Sabana Komodo, penjaga Cakra Aksara, {hero}. Pastikan ramuan dan fokusmu sudah siap!',
      },
      {
        speaker: 'Raja Sabana Komodo',
        role: 'Bos Utama Bali & Nusa Tenggara',
        speakerType: 'boss',
        text: 'Selamat datang di jantung sabana Komodo! Tunjukkan ketajaman ilmumu sebelum berlayar ke Kalimantan!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Cakra Aksara harus kembali menerangi Nusantara. Mari kita mulai ujian ini!',
      },
    ],
    victoryEpilogue:
      'CAKRA AKSARA DIPEROLEH! Langit Nusa Tenggara cerah seketika. Dari dermaga Labuan Bajo, Phinisimu berlayar ke utara menuju Pulau Kalimantan dan Sulawesi!',
  },
  11: {
    level: 11,
    episodeTitle: 'Tugu Khatulistiwa di Tepi Kapuas',
    tabletTitle: 'Prasasti Rumah Betang',
    tabletInscription:
      '“Rumah betang dihuni banyak keluarga di bawah satu atap. Hidup rukun dan saling membantu membuat kampung kuat.”',
    briefingLines: [
      {
        speaker: 'Pak Galih',
        role: 'Tetua Rumah Betang',
        speakerType: 'mentor',
        text: 'Sungai Kapuas adalah sungai terpanjang di Indonesia, {hero}. Otomaton Tugu Khatulistiwa mengunci jalur perahu di Pontianak, tepat di garis khatulistiwa!',
      },
      {
        speaker: 'Otomaton Tugu Khatulistiwa',
        role: 'Penjaga Sungai Kapuas',
        speakerType: 'boss',
        text: 'BIP-BIP! GARIS LINTANG NOL DERAJAT TERKUNCI. HANYA PELAJAR YANG TELITI BOLEH LEWAT.',
      },
    ],
    victoryEpilogue:
      'Lampu Otomaton Tugu Khatulistiwa berubah biru damai. Perahu-perahu kembali hilir mudik di Sungai Kapuas, dan warga rumah betang mengantarmu ke selatan menuju Banjarmasin.',
  },
  12: {
    level: 12,
    episodeTitle: 'Subuh di Pasar Terapung',
    tabletTitle: 'Catatan Pedagang Jukung',
    tabletInscription:
      '“Di atas sungai, jukung-jukung bertemu dan saling menukar hasil bumi. Jujur dalam berdagang membawa berkah.”',
    briefingLines: [
      {
        speaker: 'Acil Tiara',
        role: 'Perajin Kain Sasirangan',
        speakerType: 'mentor',
        text: 'Pasar terapung di Banjarmasin biasanya ramai sejak subuh, {hero}. Tapi Laksamana Arus Barito membuat arus sungai kacau sampai jukung pedagang terbalik!',
      },
      {
        speaker: 'Laksamana Arus Barito',
        role: 'Pengawal Pasar Terapung',
        speakerType: 'boss',
        text: 'Arus Sungai Barito tunduk padaku! Jawab dengan tepat, atau perahumu ikut hanyut!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Aku akan menenangkan arus sungai supaya pasar terapung ramai kembali!',
      },
    ],
    victoryEpilogue:
      'Laksamana Arus Barito memberi salam hormat. Jukung-jukung kembali berjajar penuh sayur dan buah, dan Acil Tiara menghadiahkan kain sasirangan untuk perjalananmu ke Sungai Mahakam.',
  },
  13: {
    level: 13,
    episodeTitle: 'Pesut Mahakam yang Hilang',
    tabletTitle: 'Jurnal Peneliti Rimba',
    tabletInscription:
      '“Hutan Kalimantan adalah paru-paru dunia. Menjaga alam berarti menjaga masa depan kita sendiri.”',
    briefingLines: [
      {
        speaker: 'Kak Fajar',
        role: 'Peneliti Rimba Kalimantan',
        speakerType: 'mentor',
        text: 'Pesut Mahakam, lumba-lumba air tawar langka, bersembunyi karena Kronos Penjaga Mahakam mengacaukan musim sungai, {hero}! Jawab dengan sigap untuk mematahkan ritmenya!',
      },
      {
        speaker: 'Kronos Penjaga Mahakam',
        role: 'Bos Utama Pulau Kalimantan',
        speakerType: 'boss',
        text: 'TIK-TOK! Kecepatan berpikirmu akan diuji melawan detak waktuku!',
      },
    ],
    victoryEpilogue:
      'Musim sungai kembali normal dan kawanan pesut muncul lagi di permukaan Sungai Mahakam. Dari Samarinda, Phinisimu menyeberangi Selat Makassar menuju Pulau Sulawesi.',
  },
  14: {
    level: 14,
    episodeTitle: 'Adu Layar di Pelabuhan Makassar',
    tabletTitle: 'Piagam Galangan Phinisi',
    tabletInscription:
      '“Kapal phinisi dibuat tanpa gambar rancangan, hanya dengan ilmu yang diwariskan turun-temurun. Teori dan praktik harus berpadu.”',
    briefingLines: [
      {
        speaker: 'Daeng Ayu',
        role: 'Ahli Kapal Phinisi',
        speakerType: 'mentor',
        text: 'Kapal Phinisi-mu lahir dari tradisi pelaut Bugis dan Makassar, {hero}. Ksatria Layar Phinisi, juara galangan kami, terkena Kabut Lupa. Sadarkan dia lewat duel kehormatan!',
      },
      {
        speaker: 'Ksatria Layar Phinisi',
        role: 'Juara Galangan Makassar',
        speakerType: 'boss',
        text: 'Tunjukkan bahwa ilmumu bukan sekadar hafalan! Mari beradu ketangkasan di dermaga Makassar!',
      },
    ],
    victoryEpilogue:
      'Kabut sirna dari layar Ksatria Layar Phinisi. Para tukang galangan memperkuat tiang kapalmu, dan senja di Pantai Losari mengantar perjalananmu ke dataran tinggi Tana Toraja.',
  },
  15: {
    level: 15,
    episodeTitle: 'Tongkonan & Cakra Samudra',
    tabletTitle: "Ukiran Pa'ssura Tongkonan",
    tabletInscription:
      "“Setiap ukiran pa'ssura punya makna. Begitu pula setiap pelajaran: tidak ada yang sia-sia bila dipahami.”",
    briefingLines: [
      {
        speaker: 'Pong Surya',
        role: "Pengukir Pa'ssura Toraja",
        speakerType: 'mentor',
        text: 'Lihat atap rumah adat Tongkonan yang melengkung seperti perahu, {hero}. Laksamana Awan Tongkonan menyimpan Cakra Samudra di puncak lembah. Seluruh warga menitipkan harapan padamu!',
      },
      {
        speaker: 'Laksamana Awan Tongkonan',
        role: 'Penjaga Lembah Toraja',
        speakerType: 'boss',
        text: 'Hebat kau bisa mendaki sampai ke sini! Kalahkan aku, dan jalur menuju wilayah timur Nusantara akan terbuka!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Bersiaplah, Laksamana! Cakra Samudra akan bersatu dengan dua Cakra lainnya!',
      },
    ],
    victoryEpilogue:
      'CAKRA SAMUDRA DIPEROLEH! Tiga Cakra bersinar bersama di haluan. Phinisi Cakrawala mengembangkan layar penuh menuju wilayah timur: Sulawesi Utara, Maluku, dan Papua!',
  },
  16: {
    level: 16,
    episodeTitle: 'Nada Kolintang di Taman Laut Bunaken',
    tabletTitle: 'Prasasti Taman Laut Bunaken',
    tabletInscription:
      '“Terumbu karang tumbuh sangat lambat tetapi menghidupi ribuan makhluk. Jagalah laut, maka laut menjaga kita.”',
    briefingLines: [
      {
        speaker: 'Kak Kirana',
        role: 'Pemain Kolintang Minahasa',
        speakerType: 'mentor',
        text: 'Taman Laut Bunaken punya terumbu karang yang sangat indah, {hero}, tetapi Golem Karang Bunaken membuat ikan-ikan ketakutan. Kita tenangkan dia dengan ilmu!',
      },
      {
        speaker: 'Golem Karang Bunaken',
        role: 'Bos Utama Pulau Sulawesi',
        speakerType: 'boss',
        text: 'Hanya penjaga laut yang berpengetahuan yang boleh menyelam di perairan Bunaken!',
      },
    ],
    victoryEpilogue:
      'Karang-karang Bunaken bersinar warna-warni dan ikan kembali berenang tenang. Iringan kolintang Minahasa melepas Phinisimu menuju Kepulauan Rempah di Maluku.',
  },
  17: {
    level: 17,
    episodeTitle: 'Harum Pala dan Cengkih Maluku',
    tabletTitle: 'Catatan Penjaga Rempah',
    tabletInscription:
      '“Dahulu bangsa-bangsa berlayar jauh demi pala dan cengkih Maluku. Kekayaan negeri harus dijaga dengan ilmu dan persatuan.”',
    briefingLines: [
      {
        speaker: 'Bung Angkasa',
        role: 'Penjaga Rempah Maluku',
        speakerType: 'mentor',
        text: 'Ambon dan Ternate adalah gerbang Kepulauan Rempah, {hero}. Valkyrie Kepulauan Rempah mencuri bibit pala dan cengkih. Pertahankan kombo jawaban benar untuk mengejarnya!',
      },
      {
        speaker: 'Valkyrie Kepulauan Rempah',
        role: 'Penjaga Laut Banda',
        speakerType: 'boss',
        text: 'Mari kita lihat apakah kecerdasanmu mampu mengejar angin Laut Banda!',
      },
    ],
    victoryEpilogue:
      'Bibit pala dan cengkih kembali ke kebun warga. Harum rempah memenuhi udara Maluku, dan angin timur membawa Phinisimu ke gugusan karst Raja Ampat.',
  },
  18: {
    level: 18,
    episodeTitle: 'Sasi Laut di Raja Ampat',
    tabletTitle: 'Papan Sasi Kampung',
    tabletInscription:
      '“Sasi adalah aturan adat untuk tidak mengambil hasil laut sebelum waktunya. Alam yang dijaga akan memberi lebih banyak.”',
    briefingLines: [
      {
        speaker: 'Mama Mentari',
        role: 'Penjaga Sasi Laut',
        speakerType: 'mentor',
        text: 'Raja Ampat adalah rumah bagi terumbu karang dan burung cenderawasih, {hero}. Otomaton Cenderawasih merusak papan sasi, sehingga laut dijarah sebelum waktunya!',
      },
      {
        speaker: 'Otomaton Cenderawasih',
        role: 'Pelindung Gugusan Raja Ampat',
        speakerType: 'boss',
        text: 'BZZT! SISTEM PENJAGA GUGUSAN PULAU AKTIF. BUKTIKAN KAU LAYAK MENJAGA LAUT INI.',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Perjalanan dari Sumatra, Jawa, Nusa Tenggara, Kalimantan, hingga Sulawesi telah melatihku untuk momen ini!',
      },
    ],
    victoryEpilogue:
      'Papan sasi kembali berdiri dan laut Raja Ampat jernih seperti kaca. Burung cenderawasih menari di dahan, menunjuk jalan ke pedalaman Papua: Lembah Baliem.',
  },
  19: {
    level: 19,
    episodeTitle: 'Noken di Lembah Baliem',
    tabletTitle: 'Sumpah Lembah Baliem',
    tabletInscription:
      '“Noken dirajut dengan sabar dan dipakai untuk membawa bekal bersama. Kekuatan sejati ada pada kesabaran dan kebersamaan.”',
    briefingLines: [
      {
        speaker: 'Bapak Wijaya',
        role: 'Perajin Noken Lembah Baliem',
        speakerType: 'mentor',
        text: 'Aku sudah menyaksikan perjuanganmu, {hero}. Di balik Lembah Baliem menjulang Pegunungan Jayawijaya yang puncaknya bersalju. Panglima Salju Jayawijaya adalah penjaga terakhir sebelum Merauke.',
      },
      {
        speaker: 'Panglima Salju Jayawijaya',
        role: 'Penjaga Atap Nusantara',
        speakerType: 'boss',
        text: 'Tidak ada yang pernah melewati puncak bersaljuku! Keluarkan seluruh kekuatan belajarmu sekarang!',
      },
    ],
    victoryEpilogue:
      'Badai salju mereda menjadi hujan cahaya emas. Panglima Salju Jayawijaya membuka jalan turun menuju dataran Merauke, tempat Kaisar Cakrawala Nusantara menunggu.',
  },
  20: {
    level: 20,
    episodeTitle: 'Dari Sabang sampai Merauke',
    tabletTitle: 'Prasasti Tugu Kembar Sabang–Merauke',
    tabletInscription:
      '“Ketika Empat Cakra Ilmu bersatu kembali, tidak ada kegelapan yang mampu menahan masa depan generasi Nusantara. Bhinneka Tunggal Ika.”',
    briefingLines: [
      {
        speaker: 'Dewan Budaya Nusantara',
        role: 'Penjaga Bhinneka Tunggal Ika',
        speakerType: 'mentor',
        text: 'Inilah Merauke, ujung timur Nusantara, {hero}. Kau sudah menyeberang dari Sabang sampai ke sini. Tiga Cakra bersinar di sisimu, dan Cakra Langit menanti.',
      },
      {
        speaker: 'Kaisar Cakrawala Nusantara',
        role: 'Bos Akhir Sabang–Merauke',
        speakerType: 'boss',
        text: 'Selamat datang, penjelajah 19 daerah! Aku menyegel Empat Cakra demi mencari satu pelajar sejati yang pantas mewarisinya. Buktikan bahwa kaulah orangnya!',
      },
      {
        speaker: '{hero}',
        role: 'Pelajar Nusantara',
        speakerType: 'hero',
        text: 'Ilmu bukan untuk disimpan sendiri, ilmu adalah cahaya bagi semua! Ayo kita tuntaskan petualangan ini!',
      },
    ],
    victoryEpilogue:
      'EMPAT CAKRA ILMU BERSATU! Cahaya emas memancar dari Merauke sampai Sabang, menyapu seluruh Kabut Lupa di Nusantara. Namamu kini terukir abadi sebagai Legenda Pelajar Nusantara!',
  },
};

function loadSeenSet(): Set<string> {
  try {
    const raw = localStorage.getItem(getActiveSeenStoriesStorageKey());
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr) : new Set();
  } catch {
    return new Set();
  }
}

export function hasSeenStory(storyKey: string): boolean {
  return loadSeenSet().has(storyKey);
}

export function markStorySeen(storyKey: string): void {
  try {
    const set = loadSeenSet();
    set.add(storyKey);
    localStorage.setItem(getActiveSeenStoriesStorageKey(), JSON.stringify([...set]));
  } catch {
    // ignore storage quota issues
  }
}

// Assign fixed, deterministic audioId to every prologue & stage story line once on module load
STORY_CHAPTERS.forEach((chapter) => {
  const babTag = String(chapter.chapterNum).padStart(2, '0');
  chapter.prologueLines.forEach((line, idx) => {
    line.audioId = `umum/prolog_bab${babTag}_${String(idx + 1).padStart(2, '0')}`;
  });
});

Object.values(STAGE_STORIES).forEach((story) => {
  const stTag = String(story.level).padStart(2, '0');
  story.briefingLines.forEach((line, idx) => {
    line.audioId = `stage${stTag}/s${stTag}_cerita_${String(idx + 1).padStart(2, '0')}`;
    line.stageLevel = story.level;
  });
});

export function personalizeLines(lines: StoryDialogueLine[], heroName: string): StoryDialogueLine[] {
  const cleanHero = heroName.trim() || 'Pelajar';
  return lines.map((line) => ({
    ...line,
    speaker: line.speaker.replaceAll('{hero}', cleanHero),
    text: line.text.replaceAll('{hero}', cleanHero),
  }));
}

const customStoryCache = new Map<string, StageStory>();

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Stage tambahan buatan admin memakai cerita stage contohnya, tetapi nama pemandu (NPC)
 * dan bos diganti dengan isian admin. Baris yang teksnya berubah tidak memakai rekaman
 * suara stage contoh (rekaman itu masih menyebut nama lama).
 */
function adaptStoryForCustomStage(base: StageStory, levelNumber: number): StageStory {
  const level = LEVELS[levelNumber - 1];
  const template = level?.templateStage ? LEVELS[level.templateStage - 1] : undefined;
  if (!level || !template) return base;

  const cacheKey = [
    levelNumber,
    template.level,
    level.npcName,
    level.npcRole,
    level.bossName,
    level.bossTitle,
  ].join('|');
  const cached = customStoryCache.get(cacheKey);
  if (cached) return cached;

  // Nama inti pemandu contoh (mis. "Nadya" dari "Ning Nadya") ditulis dengan sapaan
  // berbeda di cerita ("Kak Nadya"), jadi ganti sapaan + nama inti sekaligus.
  const mentorCore = template.npcName.trim().split(/\s+/).pop() ?? '';
  const mentorPattern = mentorCore
    ? new RegExp(`(?:\\b[A-Z][A-Za-z]*\\.?\\s+)?\\b${escapeRegExp(mentorCore)}\\b`, 'g')
    : null;
  const bossPattern = template.bossName.trim()
    ? new RegExp(escapeRegExp(template.bossName.trim()), 'g')
    : null;

  const swapNames = (text: string): string => {
    let out = text;
    if (bossPattern) out = out.replace(bossPattern, level.bossName);
    if (mentorPattern) out = out.replace(mentorPattern, level.npcName);
    return out;
  };

  const briefingLines = base.briefingLines.map((line) => {
    let speaker = line.speaker;
    let role = line.role;
    if (line.speakerType === 'mentor') {
      speaker = level.npcName;
      role = level.npcRole;
    } else if (line.speakerType === 'boss') {
      speaker = level.bossName;
      role = level.bossTitle;
    }
    const text = swapNames(line.text);
    const textChanged = text !== line.text;
    return {
      ...line,
      speaker,
      role,
      text,
      stageLevel: levelNumber,
      audioId: textChanged ? undefined : line.audioId,
    };
  });

  const adapted: StageStory = {
    ...base,
    level: levelNumber,
    episodeTitle: level.name,
    tabletInscription: swapNames(base.tabletInscription),
    briefingLines,
    victoryEpilogue: swapNames(base.victoryEpilogue),
  };
  customStoryCache.set(cacheKey, adapted);
  return adapted;
}

export function getStageStory(levelNumber: number): StageStory {
  const base = STAGE_STORIES[contentStageOf(levelNumber)] ?? STAGE_STORIES[1];
  if (levelNumber > BUILTIN_STAGE_TOTAL) return adaptStoryForCustomStage(base, levelNumber);
  return base;
}

export function getChapterForArc(arcId: ArcId): StoryChapter {
  return STORY_CHAPTERS.find((c) => c.arcId === arcId) ?? STORY_CHAPTERS[0];
}
