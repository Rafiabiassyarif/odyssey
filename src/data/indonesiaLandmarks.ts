import type { IndonesiaRegionId, QuestionItem } from '../types/game';
import type { VoiceGender } from '../utils/voice';
import { getStageCulture } from './cultureIndonesia';
import { contentStageOf } from './stageContent';

export type TraditionalHouseArchetype =
  | 'rumoh_aceh'
  | 'rumah_bolon'
  | 'rumah_gadang'
  | 'rumah_limas'
  | 'rumah_kebaya_badak_heuay'
  | 'rumah_joglo'
  | 'tanean_lanjang'
  | 'bale_bali'
  | 'bale_lumbung'
  | 'mbaru_niang'
  | 'rumah_radakng'
  | 'rumah_bubungan_tinggi'
  | 'rumah_lamin'
  | 'gapura_bali'
  | 'rumah_betang'
  | 'balla_lompoa'
  | 'rumah_tongkonan'
  | 'rumah_walewangko'
  | 'rumah_honai'
  | 'rumah_baileo'
  | 'rumah_jew_asmat';

export type IconicMonumentArchetype =
  | 'baiturrahman_dome'
  | 'batu_parsidangan'
  | 'jam_gadang'
  | 'jembatan_ampera'
  | 'monas'
  | 'candi_borobudur'
  | 'gapura_bajang_ratu'
  | 'pura_uluwatu'
  | 'pura_meru_rinjani'
  | 'pulau_komodo'
  | 'pura_meru'
  | 'tugu_khatulistiwa'
  | 'pasar_terapung_siring'
  | 'jembatan_kutai_kartanegara'
  | 'monumen_phinisi'
  | 'phinisi_rotterdam'
  | 'kete_kesu_tongkonan'
  | 'taman_laut_bunaken'
  | 'karst_cenderawasih'
  | 'gong_perdamaian_maluku'
  | 'puncak_jayawijaya'
  | 'tugu_merauke_kapsul';

export interface LandmarkInsightBlock {
  heading: string;
  body: string;
}

export interface IslandLandmarkSite {
  id: string;
  kind: 'traditional_house' | 'iconic_landmark';
  level: number;
  regionId: IndonesiaRegionId;
  name: string;
  subtitle: string;
  province: string;
  archetype: TraditionalHouseArchetype | IconicMonumentArchetype;
  accentHex: number;
  guideName: string;
  guideRole: string;
  guideGender: VoiceGender;
  guideAttireName: string;
  guideGreeting: string;
  guideSpeechSummary: string;
  insights: LandmarkInsightBlock[];
  reviewQuestions: QuestionItem[];
  catatanVerifikasi?: 'PERLU_DICEK';
  catatanDetail?: string;
}

interface StageMonumentSeed {
  monumentName: string;
  monumentSubtitle: string;
  monumentArchetype: IconicMonumentArchetype;
  houseArchetype: TraditionalHouseArchetype;
  accentHex: number;
  houseGuideName: string;
  houseGuideRole: string;
  houseGuideGender: VoiceGender;
  monumentGuideName: string;
  monumentGuideRole: string;
  monumentGuideGender: VoiceGender;
  houseHistory: string;
  houseArchitecture: string;
  houseFact: string;
  houseQuestions: QuestionItem[];
  monumentHistory: string;
  monumentArchitecture: string;
  monumentFact: string;
  monumentQuestions: QuestionItem[];
  catatanVerifikasi?: 'PERLU_DICEK';
  catatanDetail?: string;
}

const STAGE_LANDMARK_SEEDS: Record<number, StageMonumentSeed> = {
  // === SUMATRA ===
  1: {
    monumentName: 'Masjid Raya Baiturrahman & Tugu 0 KM Sabang',
    monumentSubtitle: 'Ikon Sejarah & Titik Awal Barat Indonesia',
    monumentArchetype: 'baiturrahman_dome',
    houseArchetype: 'rumoh_aceh',
    accentHex: 0x10b981,
    houseGuideName: 'Cut Meutia Sari',
    houseGuideRole: 'Pemandu Rumoh Aceh',
    houseGuideGender: 'female',
    monumentGuideName: 'Teuku Iskandar',
    monumentGuideRole: 'Juru Sejarah Baiturrahman',
    monumentGuideGender: 'male',
    houseHistory:
      'Rumoh Aceh merupakan rumah panggung warisan Kesultanan Aceh yang dirancang agar masyarakat aman dari banjir dan hewan liar sekaligus mempererat kekeluargaan.',
    houseArchitecture:
      'Ditopang tiang kayu kuat dengan kolong tinggi, dinding berukir motif flora Islami, serta tangga depan berjumlah ganjil sebagai tanda keramahan.',
    houseFact:
      'Arah bangunan Rumoh Aceh selalu membujur dari Timur ke Barat sehingga bagian depan mengarah ke kiblat dan terhindar dari terik angin kencang.',
    houseQuestions: [
      {
        id: 'lm-1-h1',
        question: 'Mengapa Rumoh Aceh dibangun berbentuk rumah panggung dengan kolong tinggi?',
        options: [
          'Agar aman dari banjir, hewan liar, serta menjaga sirkulasi udara sejuk',
          'Supaya bisa dipindahkan melintasi lautan',
          'Karena tidak tersedia batu di Sumatra',
          'Untuk menyimpan kapal layar besar',
        ],
        correctIndex: 0,
        explanation: 'Konstruksi panggung Rumoh Aceh melindungi penghuni dari banjir dan membuat rumah tetap sejuk.',
        difficulty: 1,
        topic: 'Wawasan Rumoh Aceh',
      },
      {
        id: 'lm-1-h2',
        question: 'Bagaimana arah membujur tradisional bangunan Rumoh Aceh?',
        options: ['Timur ke Barat', 'Utara ke Selatan saja', 'Melintang diagonal', 'Berputar setiap tahun'],
        correctIndex: 0,
        explanation: 'Rumoh Aceh selalu membujur Timur–Barat sesuai adat dan arah kiblat masyarakat Aceh.',
        difficulty: 1,
        topic: 'Arsitektur Rumoh Aceh',
      },
    ],
    monumentHistory:
      'Masjid Raya Baiturrahman berdiri megah sejak era Sultan Iskandar Muda di Banda Aceh, sementara Tugu Nol Kilometer Sabang menandai titik paling barat Nusantara.',
    monumentArchitecture:
      'Dikenal dengan tujuh kubah hitam anggun, dinding marmer putih, kolam pantul air yang menenangkan, dan 12 payung elektrik raksasa di pelatarannya.',
    monumentFact:
      'Bangunan Masjid Raya Baiturrahman tetap berdiri kokoh saat tsunami 2004 sehingga menjadi simbol keteguhan dan persatuan rakyat Aceh.',
    monumentQuestions: [
      {
        id: 'lm-1-m1',
        question: 'Apa ciri khas arsitektur paling mencolok dari Masjid Raya Baiturrahman di Banda Aceh?',
        options: [
          'Kubah hitam megah dengan dinding putih dan payung raksasa di pelataran',
          'Atap melengkung runcing seperti tanduk kerbau',
          'Menara jam besar dari kayu ulin',
          'Gapura batu bata merah terbelah dua',
        ],
        correctIndex: 0,
        explanation: 'Masjid Raya Baiturrahman terkenal dengan kubah hitam kontras, dinding putih bersih, dan kolam pantulnya.',
        difficulty: 1,
        topic: 'Ikon Aceh · Baiturrahman',
      },
      {
        id: 'lm-1-m2',
        question: 'Tugu Nol Kilometer yang menandai ujung paling barat wilayah Indonesia terletak di...',
        options: ['Sabang, Pulau Weh (Aceh)', 'Bukittinggi', 'Pontianak', 'Merauke'],
        correctIndex: 0,
        explanation: 'Tugu Nol Kilometer Indonesia berada di Sabang, Pulau Weh, Provinsi Aceh.',
        difficulty: 1,
        topic: 'Ikon Geografi Nusantara',
      },
    ],
  },
  2: {
    monumentName: 'Batu Parsidangan Samosir & Danau Toba',
    monumentSubtitle: 'Situs Musyawarah Kuno di Tengah Danau Vulkanik',
    monumentArchetype: 'batu_parsidangan',
    houseArchetype: 'rumah_bolon',
    accentHex: 0x059669,
    houseGuideName: 'Opung Mangapul',
    houseGuideRole: 'Pemandu Rumah Bolon',
    houseGuideGender: 'male',
    monumentGuideName: 'Boru Nainggolan',
    monumentGuideRole: 'Penjaga Situs Danau Toba',
    monumentGuideGender: 'female',
    houseHistory:
      'Rumah Bolon adalah rumah adat tradisional Suku Batak di Sumatra Utara yang dahulu menjadi tempat tinggal raja dan pusat musyawarah kampung.',
    houseArchitecture:
      'Memiliki atap pelana melengkung menjulang di kedua ujung, dinding kayu miring berhias ukiran Gorga berwarna merah-putih-hitam, dan pintu masuk rendah.',
    houseFact:
      'Pintu masuk Rumah Bolon dibuat agak rendah agar setiap tamu menundukkan kepala sebagai wujud sopan santun dan saling menghormati.',
    houseQuestions: [
      {
        id: 'lm-2-h1',
        question: 'Apa makna filosofis pintu masuk Rumah Bolon yang dibuat agak rendah?',
        options: [
          'Agar setiap tamu menunduk sebagai wujud sopan santun kepada tuan rumah',
          'Untuk menghemat bahan kayu bangunan',
          'Supaya tidak terlihat dari Danau Toba',
          'Agar hanya anak-anak yang bisa masuk',
        ],
        correctIndex: 0,
        explanation: 'Menunduk saat memasuki Rumah Bolon melambangkan kerendahan hati dan penghormatan.',
        difficulty: 1,
        topic: 'Wawasan Rumah Bolon',
      },
      {
        id: 'lm-2-h2',
        question: 'Ukiran tradisional khas Batak berwarna merah, putih, dan hitam pada dinding Rumah Bolon disebut...',
        options: ['Gorga', 'Pa\'ssura', 'Kawung', 'Mega Mendung'],
        correctIndex: 0,
        explanation: 'Gorga adalah seni ukir dan lukis khas Batak yang menghiasi fasad Rumah Bolon.',
        difficulty: 1,
        topic: 'Arsitektur Batak',
      },
    ],
    monumentHistory:
      'Batu Parsidangan di Huta Siallagan, Pulau Samosir merupakan situs meja dan kursi batu kuno tempat para tetua Batak bermusyawarah menegakkan hukum adat.',
    monumentArchitecture:
      'Tersusun melingkar dari bongkahan batu vulkanik andesit di bawah naungan pohon hariara yang teduh menghadap panorama Danau Toba.',
    monumentFact:
      'Danau Toba terbentuk dari letusan supervulkan purba sekitar 74.000 tahun lalu dan kini menjadi UNESCO Global Geopark kebanggaan Indonesia.',
    monumentQuestions: [
      {
        id: 'lm-2-m1',
        question: 'Apa fungsi utama Situs Batu Parsidangan di Pulau Samosir pada masa lalu?',
        options: [
          'Tempat rapat dan musyawarah adat masyarakat Batak',
          'Dermaga kapal perang kolonial',
          'Menara pengawas pelabuhan',
          'Gudang penyimpanan rempah pala',
        ],
        correctIndex: 0,
        explanation: 'Batu Parsidangan menjadi ruang musyawarah dan peradilan adat tradisional di Huta Siallagan.',
        difficulty: 1,
        topic: 'Situs Danau Toba',
      },
      {
        id: 'lm-2-m2',
        question: 'Pulau vulkanik terkenal yang terletak tepat di tengah Danau Toba adalah...',
        options: ['Pulau Samosir', 'Pulau Komodo', 'Pulau Weh', 'Pulau Bunaken'],
        correctIndex: 0,
        explanation: 'Pulau Samosir berada di tengah kaldera Danau Toba, Sumatra Utara.',
        difficulty: 1,
        topic: 'Geografi Sumatra Utara',
      },
    ],
  },
  3: {
    monumentName: 'Jam Gadang Bukittinggi',
    monumentSubtitle: 'Menara Jam Ikonik Jantung Ranah Minang',
    monumentArchetype: 'jam_gadang',
    houseArchetype: 'rumah_gadang',
    accentHex: 0xd97706,
    houseGuideName: 'Uni Rahma',
    houseGuideRole: 'Pemandu Rumah Gadang',
    houseGuideGender: 'female',
    monumentGuideName: 'Datuak Marajo',
    monumentGuideRole: 'Kurator Jam Gadang',
    monumentGuideGender: 'male',
    houseHistory:
      'Rumah Gadang adalah rumah adat besar milik kaum matrilineal Minangkabau yang digunakan untuk musyawarah adat, upacara, dan tempat tinggal keluarga besar.',
    houseArchitecture:
      'Atapnya melengkung runcing ke langit disebut Gonjong, dibangun tanpa paku besi melainkan pasak kayu sehingga lentur meredam getaran gempa.',
    houseFact:
      'Di halaman depan Rumah Gadang selalu berdiri Rangkiang, yaitu lumbung padi kecil beratap gonjong yang melambangkan ketahanan pangan warga.',
    houseQuestions: [
      {
        id: 'lm-3-h1',
        question: 'Apa sebutan atap melengkung runcing menyerupai tanduk kerbau pada Rumah Gadang?',
        options: ['Gonjong', 'Joglo', 'Meru', 'Honai'],
        correctIndex: 0,
        explanation: 'Atap melengkung runcing khas Rumah Gadang Minangkabau disebut Gonjong.',
        difficulty: 1,
        topic: 'Arsitektur Rumah Gadang',
      },
      {
        id: 'lm-3-h2',
        question: 'Mengapa konstruksi tradisional Rumah Gadang tahan terhadap guncangan gempa?',
        options: [
          'Sambungannya memakai pasak kayu lentur tanpa paku besi dan tiang beralas batu datar',
          'Dibangun seluruhnya dari baja tahan karat',
          'Atapnya terbuat dari beton tebal',
          'Fondasinya ditanam di bawah laut',
        ],
        correctIndex: 0,
        explanation: 'Pasak kayu dan tiang yang bertumpu di atas batu sandi membuat struktur Rumah Gadang fleksibel saat gempa.',
        difficulty: 1,
        topic: 'Teknologi Tradisional Minang',
      },
    ],
    monumentHistory:
      'Jam Gadang selesai dibangun pada tahun 1926 di pusat Kota Bukittinggi, Sumatra Barat, dengan mesin jam mekanik langka yang konon hanya ada dua di dunia bersama Big Ben London.',
    monumentArchitecture:
      'Menara putih setinggi 26 meter dengan empat sisi jam berdiameter 80 cm dan puncak atap bergaya Gonjong Minangkabau yang anggun.',
    monumentFact:
      'Uniknya, angka empat Romawi pada Jam Gadang ditulis "IIII" alih-alih "IV", dan menjadi titik kumpul favorit wisatawan di Sumatra Barat.',
    monumentQuestions: [
      {
        id: 'lm-3-m1',
        question: 'Di kota manakah Menara Jam Gadang yang ikonik berada?',
        options: ['Bukittinggi, Sumatra Barat', 'Palembang, Sumatra Selatan', 'Medan, Sumatra Utara', 'Pontianak, Kalimantan Barat'],
        correctIndex: 0,
        explanation: 'Jam Gadang merupakan ikon kebanggaan Kota Bukittinggi di Provinsi Sumatra Barat.',
        difficulty: 1,
        topic: 'Ikon Sumatra Barat',
      },
      {
        id: 'lm-3-m2',
        question: 'Bagaimana keunikan penulisan angka Romawi empat pada papan jam Jam Gadang?',
        options: ['Ditulis "IIII"', 'Ditulis angka Arab 4', 'Tidak memiliki angka empat', 'Ditulis terbalik'],
        correctIndex: 0,
        explanation: 'Jam Gadang terkenal karena memakai simbol "IIII" untuk angka empat, bukan "IV".',
        difficulty: 1,
        topic: 'Fakta Unik Jam Gadang',
      },
    ],
  },
  4: {
    monumentName: 'Jembatan Ampera Sungai Musi',
    monumentSubtitle: 'Jembatan Merah Kebanggaan Bumi Sriwijaya',
    monumentArchetype: 'jembatan_ampera',
    houseArchetype: 'rumah_limas',
    accentHex: 0xdc2626,
    houseGuideName: 'Mang Hendra',
    houseGuideRole: 'Pemandu Rumah Limas',
    houseGuideGender: 'male',
    monumentGuideName: 'Cek Ayu',
    monumentGuideRole: 'Sejarawan Sungai Musi',
    monumentGuideGender: 'female',
    houseHistory:
      'Rumah Limas adalah rumah adat kebesaran Palembang yang mencerminkan tata krama dan strata musyawarah masyarakat Melayu Sumatra Selatan sejak era Sriwijaya.',
    houseArchitecture:
      'Berbentuk limas bertingkat dengan lantai berundak lima tahap yang disebut Bengkilas serta ukiran kayu tembesu dan hiasan atap simbar.',
    houseFact:
      'Rumah Limas Palembang sangat ikonik hingga gambarnya diabadikan pada uang kertas pecahan Rp10.000 Indonesia!',
    houseQuestions: [
      {
        id: 'lm-4-h1',
        question: 'Apa nama lantai bertingkat khas pada bagian dalam Rumah Limas Palembang?',
        options: ['Bengkilas', 'Pendopo', 'Tongkonan', 'Soko Guru'],
        correctIndex: 0,
        explanation: 'Bengkilas adalah tingkatan lantai pada Rumah Limas yang dipakai saat acara adat dan menerima tamu.',
        difficulty: 1,
        topic: 'Arsitektur Rumah Limas',
      },
      {
        id: 'lm-4-h2',
        question: 'Rumah Limas berasal dari provinsi mana di Pulau Sumatra?',
        options: ['Sumatra Selatan (Palembang)', 'Aceh', 'Sumatra Utara', 'Bengkulu'],
        correctIndex: 0,
        explanation: 'Rumah Limas adalah rumah adat ikonik dari Palembang, Sumatra Selatan.',
        difficulty: 1,
        topic: 'Budaya Sumatra Selatan',
      },
    ],
    monumentHistory:
      'Jembatan Ampera (Amanat Penderitaan Rakyat) diresmikan tahun 1965 untuk menghubungkan wilayah Seberang Ulu dan Seberang Ilir yang dipisahkan Sungai Musi.',
    monumentArchitecture:
      'Memiliki dua menara baja kembar berwarna merah cerah setinggi 63 meter yang dahulu bagian tengahnya bisa diangkat agar kapal besar melintas.',
    monumentFact:
      'Saat malam tiba, lampu-lampu Jembatan Ampera memantul indah di permukaan Sungai Musi bersama perahu wisata Palembang.',
    monumentQuestions: [
      {
        id: 'lm-4-m1',
        question: 'Sungai besar apakah yang dilintasi oleh Jembatan Ampera di Palembang?',
        options: ['Sungai Musi', 'Sungai Kapuas', 'Sungai Mahakam', 'Sungai Bengawan Solo'],
        correctIndex: 0,
        explanation: 'Jembatan Ampera berdiri megah melintasi Sungai Musi di jantung Kota Palembang.',
        difficulty: 1,
        topic: 'Ikon Sumatra Selatan',
      },
      {
        id: 'lm-4-m2',
        question: 'Apa kepanjangan dari nama "AMPERA" pada jembatan ikonik Palembang tersebut?',
        options: [
          'Amanat Penderitaan Rakyat',
          'Angkatan Maritim Pelabuhan Raya',
          'Arsitektur Melayu Perairan Agung',
          'Aliran Musi Pelayaran Nusantara',
        ],
        correctIndex: 0,
        explanation: 'Ampera merupakan akronim dari "Amanat Penderitaan Rakyat" yang diresmikan tahun 1965.',
        difficulty: 1,
        topic: 'Sejarah Jembatan Ampera',
      },
    ],
  },

  // === JAWA ===
  5: {
    monumentName: 'Monumen Nasional (Monas)',
    monumentSubtitle: 'Tugu Perjuangan & Lidah Api Emas Kemerdekaan',
    monumentArchetype: 'monas',
    houseArchetype: 'rumah_kebaya_badak_heuay',
    accentHex: 0xf59e0b,
    houseGuideName: 'Mpok Rina',
    houseGuideRole: 'Pemandu Rumah Kebaya Betawi & Imah Badak Heuay Sunda',
    houseGuideGender: 'female',
    monumentGuideName: 'Bang Suryo',
    monumentGuideRole: 'Pemandu Monumen Nasional',
    monumentGuideGender: 'male',
    houseHistory:
      'Di Stage 5 kita mengenal dua rumah adat berbeda yang bertetangga: Rumah Kebaya milik Suku Betawi di Jakarta dan Imah Badak Heuay milik Suku Sunda di Jawa Barat.',
    houseArchitecture:
      'Rumah Kebaya beratap pelana terlipat dengan teras depan luas dan ornamen segitiga Gigi Balang. Imah Badak Heuay berbentuk rumah panggung rendah dengan atap depan menjorok seperti mulut menguap.',
    houseFact:
      'Betawi dan Sunda adalah dua budaya yang berbeda dengan bahasa, rumah adat, pakaian, dan makanan khas masing-masing, namun hidup berdampingan dengan rukun.',
    houseQuestions: [
      {
        id: 'lm-5-h1',
        question: 'Ornamen ukiran kayu berderet segitiga di tepian atap Rumah Kebaya Betawi disebut...',
        options: ['Gigi Balang', 'Gonjong', 'Candi Bentar', 'Kandaure'],
        correctIndex: 0,
        explanation: 'Gigi Balang adalah ornamen khas Betawi yang melambangkan kejujuran dan ketekunan.',
        difficulty: 2,
        topic: 'Arsitektur Betawi',
      },
      {
        id: 'lm-5-h2',
        question: 'Mengapa teras depan Rumah Kebaya dibuat sangat luas dan terbuka?',
        options: [
          'Sebagai ruang silaturahmi hangat menyambut tetangga dan tamu',
          'Untuk landasan pesawat kecil',
          'Agar air hujan masuk ke ruang tidur',
          'Karena tidak memiliki ruang tengah',
        ],
        correctIndex: 0,
        explanation: 'Teras luas Rumah Kebaya mencerminkan budaya Betawi yang ramah dan gemar bersilaturahmi.',
        difficulty: 2,
        topic: 'Budaya Betawi',
      },
    ],
    monumentHistory:
      'Monumen Nasional (Monas) mulai dibangun tahun 1961 atas gagasan Presiden Soekarno untuk mengenang perjuangan kemerdekaan bangsa Indonesia.',
    monumentArchitecture:
      'Tugu obelisk berlapis marmer setinggi 132 meter dengan pelataran cawan yang luas dan patung Lidah Api Kemerdekaan berlapis lembaran emas murni di puncaknya.',
    monumentFact:
      'Di bagian dasar Monas terdapat Museum Sejarah Nasional dengan 51 diorama perjuangan bangsa serta Ruang Kemerdekaan tempat teks Proklamasi disimpan.',
    monumentQuestions: [
      {
        id: 'lm-5-m1',
        question: 'Apa yang berada di puncak tertinggi Tugu Monumen Nasional (Monas)?',
        options: [
          'Lidah Api Kemerdekaan berlapis emas',
          'Atap melengkung perahu',
          'Jam mekanik empat sisi',
          'Stupa lonceng batu andesit',
        ],
        correctIndex: 0,
        explanation: 'Puncak Monas dimahkotai Lidah Api Kemerdekaan berlapis emas sebagai simbol semangat tak pernah padam.',
        difficulty: 2,
        topic: 'Ikon Jakarta · Monas',
      },
      {
        id: 'lm-5-m2',
        question: 'Berapakah tinggi keseluruhan Tugu Monas di Jakarta Pusat?',
        options: ['132 meter', '32 meter', '63 meter', '250 meter'],
        correctIndex: 0,
        explanation: 'Tinggi Monumen Nasional adalah 132 meter dari dasar hingga ujung lidah api emas.',
        difficulty: 2,
        topic: 'Fakta Monumen Nasional',
      },
    ],
  },
  6: {
    monumentName: 'Candi Borobudur',
    monumentSubtitle: 'Candi Buddha Terbesar di Dunia · Warisan UNESCO',
    monumentArchetype: 'candi_borobudur',
    houseArchetype: 'rumah_joglo',
    accentHex: 0xd97706,
    houseGuideName: 'Ibu Sekar',
    houseGuideRole: 'Pemandu Pendopo Joglo',
    houseGuideGender: 'female',
    monumentGuideName: 'Mas Bagus',
    monumentGuideRole: 'Arkeolog Candi Borobudur',
    monumentGuideGender: 'male',
    houseHistory:
      'Rumah Joglo adalah rumah adat ikonik masyarakat Jawa di Yogyakarta dan Jawa Tengah yang memadukan estetika kayu jati dan ketenangan ruang.',
    houseArchitecture:
      'Ditopang empat tiang utama di tengah yang disebut Soko Guru, beratap tajug tinggi menjulang di pusat, serta memiliki serambi terbuka bernama Pendopo.',
    houseFact:
      'Empat tiang Soko Guru melambangkan empat penjuru mata angin dan keseimbangan hidup manusia dengan alam serta sesama.',
    houseQuestions: [
      {
        id: 'lm-6-h1',
        question: 'Empat tiang kayu jati utama yang menopang atap tengah Rumah Joglo disebut...',
        options: ['Soko Guru', 'Tulak Somba', 'Gigi Balang', 'Bengkilas'],
        correctIndex: 0,
        explanation: 'Soko Guru adalah empat pilar utama penyangga struktur atap puncak Rumah Joglo.',
        difficulty: 2,
        topic: 'Arsitektur Rumah Joglo',
      },
      {
        id: 'lm-6-h2',
        question: 'Bagian depan Rumah Joglo yang terbuka luas untuk menerima tamu dan pentas seni disebut...',
        options: ['Pendopo', 'Rangkiang', 'Bale Lumbung', 'Honai'],
        correctIndex: 0,
        explanation: 'Pendopo adalah ruang terbuka di bagian depan Rumah Joglo untuk pertemuan dan kesenian.',
        difficulty: 2,
        topic: 'Wawasan Rumah Joglo',
      },
    ],
    monumentHistory:
      'Candi Borobudur dibangun pada abad ke-8 hingga ke-9 Masehi oleh Wangsa Syailendra di Magelang, Jawa Tengah, dan diakui UNESCO sebagai Warisan Dunia.',
    monumentArchitecture:
      'Tersusun dari jutaan blok batu andesit tanpa semen (sistem saling kunci), terbagi atas tiga tingkatan filosofis: Kamadhatu, Rupadhatu, dan Arupadhatu.',
    monumentFact:
      'Candi Borobudur memiliki 2.672 panel relief cerita kehidupan serta 72 stupa berlubang yang mengelilingi satu stupa induk megah di puncaknya.',
    monumentQuestions: [
      {
        id: 'lm-6-m1',
        question: 'Bagaimana para arsitek kuno menyatukan blok batu andesit Candi Borobudur tanpa semen modern?',
        options: [
          'Menggunakan sistem pahatan batu saling mengunci (interlocking)',
          'Direkatkan dengan lem resin plastik',
          'Diikat menggunakan kawat baja',
          'Dicetak langsung dengan beton cair',
        ],
        correctIndex: 0,
        explanation: 'Blok batu vulkanik Candi Borobudur dipahat presisi agar saling mengunci kuat tanpa semen.',
        difficulty: 2,
        topic: 'Arsitektur Borobudur',
      },
      {
        id: 'lm-6-m2',
        question: 'Tiga tingkatan filosofis Candi Borobudur dari bawah ke atas adalah...',
        options: [
          'Kamadhatu, Rupadhatu, dan Arupadhatu',
          'Pendopo, Pringgitan, dan Dalem',
          'Ulu, Tengah, dan Ilir',
          'Sabang, Toba, dan Merauke',
        ],
        correctIndex: 0,
        explanation: 'Borobudur melambangkan perjalanan batin melalui Kamadhatu, Rupadhatu, dan Arupadhatu.',
        difficulty: 2,
        topic: 'Wawasan Candi Borobudur',
      },
    ],
  },
  7: {
    monumentName: 'Gapura Bajang Ratu Majapahit & Gunung Bromo',
    monumentSubtitle: 'Gapura Bata Merah Majapahit dengan Latar Gunung Bromo',
    monumentArchetype: 'gapura_bajang_ratu',
    houseArchetype: 'tanean_lanjang',
    accentHex: 0xea580c,
    houseGuideName: 'Cak Hendro',
    houseGuideRole: 'Pemandu Tanean Lanjang & Budaya Jawa Timur',
    houseGuideGender: 'male',
    monumentGuideName: 'Ning Kartika',
    monumentGuideRole: 'Sejarawan Majapahit & Kawasan Bromo',
    monumentGuideGender: 'female',
    houseHistory:
      'Tanean Lanjang adalah permukiman tradisional Suku Madura di Jawa Timur. Jawa Timur sendiri memiliki beragam budaya berbeda: masyarakat Jawa Timur, Suku Tengger di kawasan Bromo, dan Suku Madura.',
    houseArchitecture:
      'Tanean Lanjang tersusun dari deretan rumah keluarga yang menghadap satu halaman panjang bersama, dilengkapi bangunan langgar keluarga di ujung halaman.',
    houseFact:
      'Dalam tradisi Tanean Lanjang Madura, rumah anak-anak dibangun berjajar menghadap halaman bersama sebagai simbol ikatan kekeluargaan yang rukun.',
    houseQuestions: [
      {
        id: 'lm-7-h1',
        question: 'Permukiman tradisional khas Madura di Jawa Timur dengan deretan rumah menghadap satu halaman panjang disebut...',
        options: ['Tanean Lanjang', 'Rumah Honai', 'Rumah Lamin', 'Bale Lumbung'],
        correctIndex: 0,
        explanation: 'Tanean Lanjang berarti halaman panjang tempat keluarga besar Madura hidup berdampingan.',
        difficulty: 2,
        topic: 'Budaya Jawa Timur & Madura',
      },
      {
        id: 'lm-7-h2',
        question: 'Nilai utama yang tercermin dari tata ruang halaman bersama pada Tanean Lanjang adalah...',
        options: [
          'Kerukunan dan kebersamaan keluarga besar',
          'Persaingan antar tetangga',
          'Isolasi dari masyarakat',
          'Kehidupan di atas air laut',
        ],
        correctIndex: 0,
        explanation: 'Halaman bersama Tanean Lanjang menumbuhkan gotong royong dan keakraban keluarga.',
        difficulty: 2,
        topic: 'Wawasan Arsitektur',
      },
    ],
    monumentHistory:
      'Candi Bajang Ratu di Trowulan, Mojokerto adalah gapura paduraksa megah peninggalan Kerajaan Majapahit abad ke-14 yang terkenal dengan semboyan Bhinneka Tunggal Ika.',
    monumentArchitecture:
      'Dibangun dari bata merah halus yang digosok presisi hingga menyatu rapat setinggi 16,5 meter dengan atap bertingkat ramping menyerupai mahkota.',
    monumentFact:
      'Semboyan negara Indonesia "Bhinneka Tunggal Ika" berasal dari Kitab Sutasoma karya Mpu Tantular pada masa keemasan Kerajaan Majapahit di Jawa Timur!',
    monumentQuestions: [
      {
        id: 'lm-7-m1',
        question: 'Candi Bajang Ratu di Trowulan, Jawa Timur merupakan peninggalan bersejarah dari kerajaan...',
        options: ['Kerajaan Majapahit', 'Kerajaan Sriwijaya', 'Kerajaan Kutai', 'Kesultanan Ternate'],
        correctIndex: 0,
        explanation: 'Candi Bajang Ratu adalah gapura paduraksa megah peninggalan Kerajaan Majapahit di Mojokerto.',
        difficulty: 2,
        topic: 'Sejarah Jawa Timur',
      },
      {
        id: 'lm-7-m2',
        question: 'Bahan bangunan utama penyusun Candi Bajang Ratu Majapahit adalah...',
        options: ['Bata merah presisi tinggi', 'Bambu anyaman', 'Es dan salju', 'Kaca patri'],
        correctIndex: 0,
        explanation: 'Arsitektur Majapahit di Trowulan terkenal menggunakan bata merah yang digosok hingga merekat rapat.',
        difficulty: 2,
        topic: 'Arsitektur Majapahit',
      },
    ],
  },

  // === BALI & NUSA TENGGARA ===
  8: {
    monumentName: 'Pura Luhur Uluwatu Bali',
    monumentSubtitle: 'Pura Tepi Tebing Samudra Hindia',
    monumentArchetype: 'pura_uluwatu',
    houseArchetype: 'bale_bali',
    accentHex: 0xf97316,
    houseGuideName: 'Ni Luh Ayu',
    houseGuideRole: 'Pemandu Bale Bali',
    houseGuideGender: 'female',
    monumentGuideName: 'I Made Arya',
    monumentGuideRole: 'Pemandu Pura Uluwatu',
    monumentGuideGender: 'male',
    houseHistory:
      'Bale Bali adalah bangunan paviliun tradisional tempat tinggal dan berkumpul keluarga di Bali. Sementara Candi Bentar di bagian depan adalah gapura masuk pekarangan, bukan rumah tinggal.',
    houseArchitecture:
      'Bale Bali bertiang kayu ukir dengan atap limas sejuk yang menghadap halaman tengah (natah), sedangkan Candi Bentar berbentuk gerbang terbelah dua simetris di pintu masuk pekarangan.',
    houseFact:
      'Tata ruang rumah tradisional Bali berpedoman pada falsafah Tri Hita Karana yang menjaga keharmonisan manusia, alam, dan Sang Pencipta.',
    houseQuestions: [
      {
        id: 'lm-8-h1',
        question: 'Apa perbedaan utama antara Bale Bali dan Candi Bentar di pekarangan tradisional Bali?',
        options: [
          'Bale Bali adalah bangunan rumah/paviliun, sedangkan Candi Bentar adalah gapura masuk',
          'Candi Bentar adalah tempat memasak, sedangkan Bale Bali adalah perahu',
          'Keduanya sama-sama menara jam',
          'Bale Bali hanya dipakai di puncak gunung bersalju',
        ],
        correctIndex: 0,
        explanation: 'Candi Bentar adalah gapura terbelah dua sebagai gerbang masuk pekarangan, bukan rumah; bangunannya disebut Bale Bali.',
        difficulty: 2,
        topic: 'Arsitektur Bali',
      },
      {
        id: 'lm-8-h2',
        question: 'Bagaimana cara berkunjung dengan sopan saat memasuki kawasan Pura Uluwatu di Bali?',
        options: [
          'Memakai kain kamen dan selendang di pinggang, berbicara tenang, dan menjaga kebersihan',
          'Berteriak keras di dekat area suci',
          'Memanjat pagar batu pura untuk berfoto',
          'Membuang sampah di tepi tebing',
        ],
        correctIndex: 0,
        explanation: 'Pengunjung pura menghormati tempat ibadah dengan mengenakan kamen dan selendang serta menjaga ketenangan dan kebersihan.',
        difficulty: 2,
        topic: 'Etika Berkunjung · Bali',
      },
    ],
    monumentHistory:
      'Pura Luhur Uluwatu berdiri di atas tebing batu kapur tinggi yang menghadap langsung ke Samudra Hindia dan merupakan tempat ibadah yang sangat dihormati masyarakat Bali.',
    monumentArchitecture:
      'Dilengkapi tembok batu karang pesisir, gerbang ukiran halus, dan pelinggih Meru beratap ijuk hitam bertingkat ganjil di tepi tebing laut.',
    monumentFact:
      'Pengunjung yang datang ke Pura Uluwatu selalu diajak berpakaian sopan, mengenakan kain kamen dan selendang pinggang, serta menghormati batas area ibadah.',
    monumentQuestions: [
      {
        id: 'lm-8-m1',
        question: 'Perlengkapan apa yang biasa dikenakan pengunjung sebagai tanda sopan saat memasuki kawasan pura di Bali?',
        options: ['Kain kamen dan selendang di pinggang', 'Helm baja', 'Jaket salju', 'Sepatu roda'],
        correctIndex: 0,
        explanation: 'Memakai kamen dan selendang di pinggang merupakan bentuk penghormatan saat berkunjung ke pura di Bali.',
        difficulty: 2,
        topic: 'Ikon Bali · Pura Uluwatu',
      },
      {
        id: 'lm-8-m2',
        question: 'Di mana letak unik Pura Luhur Uluwatu yang membuatnya terkenal di seluruh dunia?',
        options: [
          'Di atas tebing karang tinggi yang menghadap Samudra Hindia',
          'Di tengah Danau Toba',
          'Di puncak bersalju Papua',
          'Di atas Sungai Kapuas',
        ],
        correctIndex: 0,
        explanation: 'Pura Luhur Uluwatu bertengger megah di tepi tebing karang tinggi yang menghadap Samudra Hindia.',
        difficulty: 2,
        topic: 'Wawasan Pura Uluwatu',
      },
    ],
  },
  9: {
    monumentName: 'Pura Meru Cakranegara & Gunung Rinjani',
    monumentSubtitle: 'Monumen Kerukunan Lombok Berlatar Rinjani',
    monumentArchetype: 'pura_meru_rinjani',
    houseArchetype: 'bale_lumbung',
    accentHex: 0xf59e0b,
    houseGuideName: 'Lalu Pratama',
    houseGuideRole: 'Pemandu Bale Lumbung Sasak',
    houseGuideGender: 'male',
    monumentGuideName: 'Baiq Lestari',
    monumentGuideRole: 'Pemandu Sejarah Lombok',
    monumentGuideGender: 'female',
    houseHistory:
      'Bale Lumbung adalah lumbung padi panggung tradisional Suku Sasak di Pulau Lombok yang juga menjadi simbol arsitektur kebanggaan Nusa Tenggara Barat.',
    houseArchitecture:
      'Atapnya menjulang tinggi melengkung dari alang-alang tebal, berdinding anyaman bambu (bedek), dan bertiang kayu panggung dengan piringan bundar penahan tikus.',
    houseFact:
      'Bentuk atap alang-alang melengkung tinggi pada Bale Lumbung membuat simpanan padi tetap kering dan udara di bawah kolongnya terasa sejuk.',
    houseQuestions: [
      {
        id: 'lm-9-h1',
        question: 'Apa nama lumbung panggung beratap alang-alang tinggi melengkung khas Suku Sasak di Lombok?',
        options: ['Bale Lumbung', 'Candi Bentar', 'Rumah Gadang', 'Rumah Betang'],
        correctIndex: 0,
        explanation: 'Bale Lumbung adalah bangunan lumbung panggung khas Suku Sasak di Pulau Lombok, NTB.',
        difficulty: 2,
        topic: 'Arsitektur Sasak',
      },
      {
        id: 'lm-9-h2',
        question: 'Bahan alami apa yang dipakai untuk atap tinggi melengkung pada Bale Lumbung Sasak?',
        options: ['Alang-alang kering tebal', 'Lembaran kaca', 'Baja tahan karat', 'Batu marmer'],
        correctIndex: 0,
        explanation: 'Atap Bale Lumbung dianyam dari alang-alang tebal agar ruangan sejuk dan air hujan cepat mengalir.',
        difficulty: 2,
        topic: 'Wawasan Suku Sasak',
      },
    ],
    monumentHistory:
      'Pura Meru di Cakranegara, Mataram dibangun tahun 1720 sebagai simbol kerukunan dan sejarah Pulau Lombok, dengan latar megahnya Gunung Rinjani di kejauhan.',
    monumentArchitecture:
      'Memiliki tiga menara Meru bertingkat di pelataran batu yang tertata rapi, sementara di belakangnya menjulang puncak Gunung Rinjani.',
    monumentFact:
      'Gunung Rinjani di Pulau Lombok adalah salah satu gunung berapi tertinggi di Indonesia dengan Danau Segara Anak di kalderanya.',
    monumentQuestions: [
      {
        id: 'lm-9-m1',
        question: 'Gunung megah yang menjadi latar indah Pulau Lombok dan memiliki Danau Segara Anak adalah...',
        options: ['Gunung Rinjani', 'Gunung Merapi', 'Gunung Kerinci', 'Gunung Bromo'],
        correctIndex: 0,
        explanation: 'Gunung Rinjani menjulang di Pulau Lombok, NTB, dengan Danau Segara Anak di dalam kalderanya.',
        difficulty: 2,
        topic: 'Ikon Nusa Tenggara Barat',
      },
      {
        id: 'lm-9-m2',
        question: 'Pura Meru Cakranegara yang bersejarah di Pulau Lombok terletak di kota...',
        options: ['Mataram', 'Denpasar', 'Kupang', 'Makassar'],
        correctIndex: 0,
        explanation: 'Pura Meru Cakranegara berdiri di Kota Mataram, Provinsi Nusa Tenggara Barat.',
        difficulty: 2,
        topic: 'Sejarah Lombok',
      },
    ],
  },
  10: {
    monumentName: 'Kawasan Pulau Komodo',
    monumentSubtitle: 'Habitat Alami Komodo · Warisan Dunia UNESCO NTT',
    monumentArchetype: 'pulau_komodo',
    houseArchetype: 'mbaru_niang',
    accentHex: 0xea580c,
    houseGuideName: 'Mama Fransiska',
    houseGuideRole: 'Pemandu Mbaru Niang Wae Rebo',
    houseGuideGender: 'female',
    monumentGuideName: 'Bapak Yohanes',
    monumentGuideRole: 'Penjaga Taman Nasional Komodo',
    monumentGuideGender: 'male',
    houseHistory:
      'Mbaru Niang di Desa Wae Rebo, Flores, NTT adalah tujuh rumah adat kerucut tinggi milik Suku Manggarai yang mendapat penghargaan pelestarian budaya UNESCO.',
    houseArchitecture:
      'Berbentuk kerucut raksasa setinggi 15 meter beratap daun lontar dan ijuk dengan lima lantai di dalamnya untuk ruang keluarga, gudang pangan, hingga ruang persembahan.',
    houseFact:
      'Hanya terdapat tujuh rumah Mbaru Niang di Wae Rebo sebagai penghormatan kepada tujuh arah gunung yang menjaga desa pegunungan tersebut.',
    houseQuestions: [
      {
        id: 'lm-10-h1',
        question: 'Rumah adat berbentuk kerucut lima lantai yang tersohor di Desa Wae Rebo, Flores (NTT) bernama...',
        options: ['Mbaru Niang', 'Rumah Joglo', 'Rumah Bolon', 'Rumah Limas'],
        correctIndex: 0,
        explanation: 'Mbaru Niang di Wae Rebo berbentuk kerucut tinggi lima tingkat dan meraih penghargaan UNESCO.',
        difficulty: 2,
        topic: 'Arsitektur NTT · Wae Rebo',
      },
      {
        id: 'lm-10-h2',
        question: 'Berapa jumlah rumah adat Mbaru Niang yang dijaga turun-temurun di Kampung Wae Rebo?',
        options: ['7 rumah', '2 rumah', '50 rumah', '100 rumah'],
        correctIndex: 0,
        explanation: 'Secara adat, Kampung Wae Rebo selalu mempertahankan tepat 7 rumah Mbaru Niang.',
        difficulty: 2,
        topic: 'Wawasan Suku Manggarai',
      },
    ],
    monumentHistory:
      'Taman Nasional Komodo di Nusa Tenggara Timur ditetapkan sebagai Situs Warisan Dunia UNESCO sejak 1991 untuk melindungi kadal raksasa purba Komodo (Varanus komodoensis).',
    monumentArchitecture:
      'Gerbang konservasi batu alam dan menara pandang sabana di Labuan Bajo–Pulau Komodo dirancang menyatu dengan perbukitan tropis serta pantai berpasir merah muda (Pink Beach).',
    monumentFact:
      'Komodo adalah spesies kadal terbesar yang masih hidup di Bumi dan hanya hidup secara alami di kepulauan Nusa Tenggara Timur, Indonesia!',
    monumentQuestions: [
      {
        id: 'lm-10-m1',
        question: 'Mengapa Taman Nasional Komodo di NTT ditetapkan sebagai Situs Warisan Dunia UNESCO?',
        options: [
          'Satu-satunya habitat alami kadal raksasa purba Komodo di dunia',
          'Memiliki gedung pencakar langit terbanyak',
          'Tempat salju abadi di khatulistiwa',
          'Pusat tambang batubara terbesar',
        ],
        correctIndex: 0,
        explanation: 'Taman Nasional Komodo melindungi satwa endemik langka Komodo serta keindahan laut Flores.',
        difficulty: 2,
        topic: 'Ikon NTT · Pulau Komodo',
      },
      {
        id: 'lm-10-m2',
        question: 'Kota pelabuhan pintu gerbang utama wisatawan menuju Taman Nasional Komodo di Flores adalah...',
        options: ['Labuan Bajo', 'Sabang', 'Banjarmasin', 'Manado'],
        correctIndex: 0,
        explanation: 'Labuan Bajo di Manggarai Barat, NTT merupakan gerbang utama menuju Pulau Komodo.',
        difficulty: 2,
        topic: 'Geografi NTT',
      },
    ],
  },

  // === KALIMANTAN ===
  11: {
    monumentName: 'Tugu Khatulistiwa Pontianak',
    monumentSubtitle: 'Titik Nol Derajat Lintang Bumi di Kalimantan Barat',
    monumentArchetype: 'tugu_khatulistiwa',
    houseArchetype: 'rumah_radakng',
    accentHex: 0x22c55e,
    houseGuideName: 'Pak Antonius',
    houseGuideRole: 'Pemandu Rumah Panjang Radakng',
    houseGuideGender: 'male',
    monumentGuideName: 'Ibu Maria Dayak',
    monumentGuideRole: 'Pemandu Tugu Khatulistiwa',
    monumentGuideGender: 'female',
    houseHistory:
      'Rumah Panjang (Radakng / Betang) adalah rumah adat komunal Suku Dayak di Kalimantan yang mampu menampung puluhan keluarga hidup berdampingan dengan damai.',
    houseArchitecture:
      'Berdiri di atas tiang kayu ulin (kayu besi Kalimantan) yang anti-lapuk, lengkap dengan tangga kayu berukir serta patung burung Enggang penjaga.',
    houseFact:
      'Rumah Radakng di Pontianak memiliki panjang hingga 138 meter dan menjadi simbol persatuan, musyawarah, serta keamanan bersama masyarakat Dayak.',
    houseQuestions: [
      {
        id: 'lm-11-h1',
        question: 'Jenis kayu legendaris Kalimantan yang sangat keras dan tahan air untuk tiang Rumah Betang/Radakng adalah...',
        options: ['Kayu Ulin (Kayu Besi)', 'Kayu Balsa', 'Pohon Pisang', 'Bambu Tipis'],
        correctIndex: 0,
        explanation: 'Kayu Ulin khas Kalimantan terkenal sangat kuat dan makin keras jika terkena air.',
        difficulty: 3,
        topic: 'Arsitektur Rumah Betang',
      },
      {
        id: 'lm-11-h2',
        question: 'Burung khas rimba Kalimantan yang sering diukir pada ornamen Rumah Panjang Dayak adalah...',
        options: ['Burung Enggang (Rangkong)', 'Burung Cenderawasih', 'Burung Jalak Bali', 'Burung Maleo'],
        correctIndex: 0,
        explanation: 'Burung Enggang melambangkan kebijaksanaan, kepemimpinan, dan persatuan bagi Suku Dayak.',
        difficulty: 3,
        topic: 'Simbol Budaya Dayak',
      },
    ],
    monumentHistory:
      'Tugu Khatulistiwa pertama kali dibangun tahun 1928 di Pontianak, Kalimantan Barat, tepat di atas garis lintang 0° yang membelah belahan bumi utara dan selatan.',
    monumentArchitecture:
      'Terdiri dari empat tonggak kayu belian (ulin) dengan lingkaran penunjuk arah lintang dan anak panah keemasan yang mengarah ke jalur garis khatulistiwa.',
    monumentFact:
      'Setiap tanggal 21–23 Maret dan 21–23 September, terjadi fenomena Kulminasi Matahari di Tugu Khatulistiwa: bayangan benda hilang seketika tepat di tengah hari!',
    monumentQuestions: [
      {
        id: 'lm-11-m1',
        question: 'Fenomena alam unik apa yang terjadi dua kali setahun di Tugu Khatulistiwa Pontianak saat matahari tepat di atas kepala?',
        options: [
          'Hari Tanpa Bayangan (Kulminasi Matahari)',
          'Turunnya hujan salju',
          'Air laut surut total selama sebulan',
          'Aurora kutub utara',
        ],
        correctIndex: 0,
        explanation: 'Saat titik kulminasi matahari di garis 0°, bayangan tugu dan benda tegak menghilang sejenak.',
        difficulty: 3,
        topic: 'Ikon Kalimantan Barat',
      },
      {
        id: 'lm-11-m2',
        question: 'Di kota manakah Tugu Khatulistiwa berdiri tepat di garis 0° lintang Bumi?',
        options: ['Pontianak, Kalimantan Barat', 'Banjarmasin', 'Samarinda', 'Balikpapan'],
        correctIndex: 0,
        explanation: 'Kota Pontianak di Kalimantan Barat dijuluki Kota Khatulistiwa karena dilintasi garis 0°.',
        difficulty: 3,
        topic: 'Geografi Kalimantan',
      },
    ],
  },
  12: {
    monumentName: 'Menara Pandang & Pasar Terapung Siring Banjarmasin',
    monumentSubtitle: 'Ikon Kota Seribu Sungai di Kalimantan Selatan',
    monumentArchetype: 'pasar_terapung_siring',
    houseArchetype: 'rumah_bubungan_tinggi',
    accentHex: 0x0ea5e9,
    houseGuideName: 'Acil Rahmah',
    houseGuideRole: 'Pemandu Rumah Bubungan Tinggi',
    houseGuideGender: 'female',
    monumentGuideName: 'Paman Zainal',
    monumentGuideRole: 'Pemandu Sungai Martapura',
    monumentGuideGender: 'male',
    houseHistory:
      'Rumah Bubungan Tinggi adalah rumah adat bangsawan dan ikon arsitektur Kesultanan Banjar di Kalimantan Selatan yang menghadap sungai.',
    houseArchitecture:
      'Memiliki atap pelana utama yang sangat curam menjulang tinggi dengan dua sayap anjung di kiri dan kanan menyerupai rentangan tangan terbuka.',
    houseFact:
      'Bentuk atap curam Bubungan Tinggi membantu mengalirkan hujan tropis Kalimantan dengan sangat cepat sekaligus memberi ruang udara sejuk di dalam rumah.',
    houseQuestions: [
      {
        id: 'lm-12-h1',
        question: 'Ciri arsitektur paling menonjol dari Rumah Bubungan Tinggi khas Suku Banjar adalah...',
        options: [
          'Atap tengah yang sangat curam menjulang dengan sayap anjung di kiri-kanan',
          'Bentuk bundar tanpa jendela',
          'Terbuat seluruhnya dari batu karang',
          'Memiliki kubah hitam tujuh buah',
        ],
        correctIndex: 0,
        explanation: 'Bubungan atap yang sangat tinggi dan curam menjadi ciri khas utama rumah adat Banjar.',
        difficulty: 3,
        topic: 'Arsitektur Banjar',
      },
      {
        id: 'lm-12-h2',
        question: 'Rumah Bubungan Tinggi merupakan rumah adat khas dari provinsi...',
        options: ['Kalimantan Selatan', 'Kalimantan Utara', 'Sulawesi Selatan', 'Maluku'],
        correctIndex: 0,
        explanation: 'Rumah Bubungan Tinggi adalah warisan arsitektur Kesultanan Banjar di Kalimantan Selatan.',
        difficulty: 3,
        topic: 'Budaya Kalimantan Selatan',
      },
    ],
    monumentHistory:
      'Pasar Terapung di Sungai Martapura dan Barito telah hidup ratusan tahun sebagai pusat niaga pagi masyarakat Banjar di atas perahu kayu jukung.',
    monumentArchitecture:
      'Menara Pandang Siring berdiri di tepian Sungai Martapura dengan balkon melingkar agar pengunjung bisa menyaksikan lalu-lalang perahu jukung dan patung Bekantan.',
    monumentFact:
      'Banjarmasin dijuluki "Kota Seribu Sungai" karena jaringan sungai alami menjadi jalur transportasi, budaya, dan perdagangan warga sejak dahulu.',
    monumentQuestions: [
      {
        id: 'lm-12-m1',
        question: 'Apa nama perahu kayu tradisional yang digunakan para pedagang di Pasar Terapung Banjarmasin?',
        options: ['Perahu Jukung', 'Kapal Phinisi', 'Perahu Kora-Kora', 'Gondola'],
        correctIndex: 0,
        explanation: 'Pedagang Pasar Terapung Banjarmasin menjajakan hasil kebun menggunakan perahu Jukung.',
        difficulty: 3,
        topic: 'Ikon Kalimantan Selatan',
      },
      {
        id: 'lm-12-m2',
        question: 'Satwa endemik Kalimantan berhidung panjang yang menjadi patung maskot di Siring Banjarmasin adalah...',
        options: ['Bekantan', 'Komodo', 'Cenderawasih', 'Anoa'],
        correctIndex: 0,
        explanation: 'Bekantan adalah primata endemik hutan bakau dan tepian sungai Kalimantan yang menjadi maskot Banjarmasin.',
        difficulty: 3,
        topic: 'Fauna & Ikon Kalimantan',
      },
    ],
  },
  13: {
    monumentName: 'Jembatan Kutai Kartanegara & Tepian Mahakam',
    monumentSubtitle: 'Gerbang Sejarah Kerajaan Tertua di Indonesia',
    monumentArchetype: 'jembatan_kutai_kartanegara',
    houseArchetype: 'rumah_lamin',
    accentHex: 0x3b82f6,
    houseGuideName: 'Kak Reza Kutai',
    houseGuideRole: 'Pemandu Rumah Lamin Kaltim',
    houseGuideGender: 'male',
    monumentGuideName: 'Ibu Dayang',
    monumentGuideRole: 'Kurator Sejarah Mahakam',
    monumentGuideGender: 'female',
    houseHistory:
      'Rumah Lamin adalah rumah adat megah Suku Dayak Kenyah di Kalimantan Timur yang menjadi pusat kehidupan sosial, seni tari, dan musyawarah kampung.',
    houseArchitecture:
      'Panjangnya dapat mencapai puluhan hingga ratusan meter, dihiasi ukiran motif pakis dan naga berwarna kuning-hitam-merah-putih serta patung totem Blontang di halaman.',
    houseFact:
      'Warna ukiran Rumah Lamin punya arti mendalam: kuning melambangkan kewibawaan, merah keberanian, biru kesetiaan, dan putih kebersihan hati.',
    houseQuestions: [
      {
        id: 'lm-13-h1',
        question: 'Apa nama rumah adat memanjang khas Suku Dayak di Kalimantan Timur yang penuh ukiran warna cerah?',
        options: ['Rumah Lamin', 'Rumah Joglo', 'Rumah Honai', 'Rumah Baileo'],
        correctIndex: 0,
        explanation: 'Rumah Lamin adalah rumah adat kebanggaan masyarakat Dayak di Kalimantan Timur.',
        difficulty: 3,
        topic: 'Arsitektur Kalimantan Timur',
      },
      {
        id: 'lm-13-h2',
        question: 'Patung kayu berukir yang berdiri di halaman Rumah Lamin sebagai lambang penjaga kampung disebut...',
        options: ['Blontang', 'Candi Bentar', 'Soko Guru', 'Stupa'],
        correctIndex: 0,
        explanation: 'Patung Blontang terbuat dari kayu ulin berukir yang berdiri tegak di depan Rumah Lamin.',
        difficulty: 3,
        topic: 'Wawasan Rumah Lamin',
      },
    ],
    monumentHistory:
      'Tepian Sungai Mahakam di Kutai Kartanegara merupakan wilayah Kerajaan Kutai (abad ke-4 M), kerajaan Hindu tertua yang tercatat dalam sejarah Indonesia lewat Prasasti Yupa.',
    monumentArchitecture:
      'Jembatan lengkung baja Kutai Kartanegara membentang anggun melintasi Sungai Mahakam menuju Tenggarong dan Museum Mulawarman.',
    monumentFact:
      'Sungai Mahakam juga menjadi habitat mamalia air tawar langka Pesut Mahakam yang kini dilindungi secara ketat.',
    monumentQuestions: [
      {
        id: 'lm-13-m1',
        question: 'Kerajaan tertua di Indonesia yang berdiri di tepian Sungai Mahakam, Kalimantan Timur adalah...',
        options: ['Kerajaan Kutai', 'Kerajaan Majapahit', 'Kerajaan Demak', 'Kerajaan Mataram'],
        correctIndex: 0,
        explanation: 'Kerajaan Kutai di Kalimantan Timur adalah kerajaan tertua di Indonesia dengan bukti Prasasti Yupa.',
        difficulty: 3,
        topic: 'Sejarah Kalimantan Timur',
      },
      {
        id: 'lm-13-m2',
        question: 'Mamalia air tawar langka yang hidup di perairan Sungai Mahakam Kalimantan Timur adalah...',
        options: ['Pesut Mahakam', 'Paus Biru', 'Komodo', 'Burung Maleo'],
        correctIndex: 0,
        explanation: 'Pesut Mahakam adalah lumba-lumba air tawar endemik yang hanya hidup di Sungai Mahakam.',
        difficulty: 3,
        topic: 'Konservasi Mahakam',
      },
    ],
  },

  // === SULAWESI ===
  14: {
    monumentName: 'Kapal Phinisi & Benteng Rotterdam',
    monumentSubtitle: 'Warisan Bahari & Sejarah Suku Bugis dan Suku Makassar',
    monumentArchetype: 'phinisi_rotterdam',
    houseArchetype: 'balla_lompoa',
    accentHex: 0x0284c7,
    houseGuideName: 'Daeng Rina',
    houseGuideRole: 'Pemandu Balla Lompoa',
    houseGuideGender: 'female',
    monumentGuideName: 'Daeng Baso',
    monumentGuideRole: 'Nahkoda Phinisi & Benteng Rotterdam',
    monumentGuideGender: 'male',
    houseHistory:
      'Balla Lompoa adalah rumah panggung kayu kebesaran Kerajaan Gowa milik masyarakat Makassar di Sulawesi Selatan yang juga serumpun arsitektur panggung ber-Timpa Laja dengan rumah adat Suku Bugis (Bola Ugi) — dua suku berbeda yang hidup berdampingan rukun.',
    houseArchitecture:
      'Dibangun dari kayu ulin dan jati dengan tiga tingkat ruang kosmologis (kolong, badan rumah, dan loteng) serta atap pelana berhias Timpa Laja bersusun.',
    houseFact:
      'Jumlah susunan bubungan segitiga Timpa Laja pada rumah adat Bugis-Makassar secara tradisional menunjukkan kedudukan adat pemilik rumah.',
    houseQuestions: [
      {
        id: 'lm-14-h1',
        question: 'Apa nama rumah panggung kebesaran warisan Kerajaan Gowa di Sulawesi Selatan?',
        options: ['Balla Lompoa', 'Rumah Honai', 'Rumah Limas', 'Rumah Bolon'],
        correctIndex: 0,
        explanation: 'Balla Lompoa (yang berarti Rumah Besar) adalah istana adat kayu Kerajaan Gowa di Sulawesi Selatan.',
        difficulty: 3,
        topic: 'Arsitektur Bugis-Makassar',
      },
      {
        id: 'lm-14-h2',
        question: 'Hiasan susunan segitiga bertingkat pada bagian depan atap rumah adat Bugis-Makassar disebut...',
        options: ['Timpa Laja', 'Gigi Balang', 'Gonjong', 'Meru'],
        correctIndex: 0,
        explanation: 'Timpa Laja adalah susunan bidang segitiga di puncak fasad rumah tradisional Bugis-Makassar.',
        difficulty: 3,
        topic: 'Wawasan Balla Lompoa',
      },
    ],
    monumentHistory:
      'Kapal Layar Phinisi adalah mahakarya pelayaran Suku Bugis-Makassar dan Konjo dari Bulukumba yang seni pembuatannya diakui UNESCO sebagai Warisan Budaya Takbenda Dunia tahun 2017.',
    monumentArchitecture:
      'Ciri khas Phinisi adalah dua tiang layar utama tinggi dan tujuh helai layar megah yang melambangkan nenek moyang Indonesia mengarungi tujuh samudra besar.',
    monumentFact:
      'Pembuatan kapal Phinisi secara tradisional tidak memakai gambar cetak biru modern, melainkan perhitungan turun-temurun yang diwariskan para panrita lopi (ahli pembuat kapal).',
    monumentQuestions: [
      {
        id: 'lm-14-m1',
        question: 'Berapa jumlah tiang utama dan helai layar pada kapal layar tradisional Phinisi?',
        options: ['2 tiang utama dan 7 layar', '1 tiang dan 1 layar', '5 tiang dan 12 layar', 'Tanpa tiang layar'],
        correctIndex: 0,
        explanation: 'Kapal Phinisi terkenal dengan 2 tiang utama dan 7 layar yang melambangkan tujuh samudra.',
        difficulty: 3,
        topic: 'Ikon Sulawesi · Phinisi',
      },
      {
        id: 'lm-14-m2',
        question: 'Ahli pembuat kapal Phinisi tradisional di Sulawesi Selatan disebut...',
        options: ['Panrita Lopi', 'Soko Guru', 'Dalang', 'Pecalang'],
        correctIndex: 0,
        explanation: 'Panrita Lopi adalah sebutan kehormatan bagi maestro pembuat kapal Phinisi di Bulukumba.',
        difficulty: 3,
        topic: 'Warisan UNESCO Phinisi',
      },
    ],
  },
  15: {
    monumentName: 'Kompleks Adat Kete Kesu Tana Toraja',
    monumentSubtitle: 'Deretan Tongkonan & Lumbung Alang Sura',
    monumentArchetype: 'kete_kesu_tongkonan',
    houseArchetype: 'rumah_tongkonan',
    accentHex: 0x2563eb,
    houseGuideName: 'Pong Rante',
    houseGuideRole: 'Pemandu Rumah Tongkonan',
    houseGuideGender: 'male',
    monumentGuideName: "Indo' Melati",
    monumentGuideRole: 'Pemandu Kete Kesu',
    monumentGuideGender: 'female',
    houseHistory:
      'Rumah Tongkonan berasal dari kata "tongkon" (duduk bersama), berfungsi sebagai pusat kehidupan adat, keluarga, dan silsilah leluhur Suku Toraja.',
    houseArchitecture:
      'Atap bambu berlapis melengkung tajam seperti perahu yang menjulang tinggi ke langit, ditopang tiang depan Tulak Somba dan dihiasi ukiran empat warna Pa\'ssura.',
    houseFact:
      'Setiap Rumah Tongkonan selalu dibangun menghadap ke Utara dan berhadapan langsung dengan deretan lumbung padi Alang Sura di seberangnya.',
    houseQuestions: [
      {
        id: 'lm-15-h1',
        question: 'Ke arah mata angin manakah bagian depan Rumah Tongkonan Toraja selalu menghadap?',
        options: ['Utara', 'Barat Daya', 'Tenggara', 'Acak sesuai jalan'],
        correctIndex: 0,
        explanation: 'Rumah Tongkonan selalu menghadap ke Utara sebagai arah sakral dalam kepercayaan tradisional Toraja.',
        difficulty: 3,
        topic: 'Arsitektur Tongkonan',
      },
      {
        id: 'lm-15-h2',
        question: 'Kata "tongkon" yang menjadi asal nama Rumah Tongkonan memiliki arti...',
        options: ['Duduk bersama untuk bermusyawarah', 'Berlayar di lautan luas', 'Mendaki puncak gunung', 'Menanam padi'],
        correctIndex: 0,
        explanation: 'Tongkonan berarti tempat duduk bersama keluarga besar Suku Toraja untuk bermusyawarah.',
        difficulty: 3,
        topic: 'Wawasan Tana Toraja',
      },
    ],
    monumentHistory:
      'Kete Kesu di Toraja Utara adalah desa adat berusia ratusan tahun yang masuk daftar tentatif Warisan Dunia UNESCO karena keutuhan kompleks Tongkonan dan lumbung Alang.',
    monumentArchitecture:
      'Deretan Tongkonan dan Alang Sura berjajar rapi sejajar dengan dinding berukir motif Pa\'ssura (merah, kuning, hitam, putih) dari pewarna alami.',
    monumentFact:
      'Bangunan lumbung padi kembaran Tongkonan di seberang halaman Kete Kesu disebut Alang Sura, dengan tiang batang pohon palem licin agar tikus tidak bisa memanjat!',
    monumentQuestions: [
      {
        id: 'lm-15-m1',
        question: 'Apa nama lumbung padi adat yang selalu berdiri berhadapan dengan Rumah Tongkonan di Kete Kesu?',
        options: ['Alang Sura', 'Rangkiang', 'Bale Lumbung', 'Pendopo'],
        correctIndex: 0,
        explanation: 'Alang Sura adalah lumbung padi khas Toraja yang bentuk atapnya menyerupai miniatur Tongkonan.',
        difficulty: 3,
        topic: 'Ikon Toraja · Kete Kesu',
      },
      {
        id: 'lm-15-m2',
        question: 'Seni ukir kayu empat warna alam (merah, kuning, hitam, putih) pada dinding Tongkonan disebut...',
        options: ['Pa\'ssura', 'Gorga', 'Ulos', 'Gigi Balang'],
        correctIndex: 0,
        explanation: 'Pa\'ssura adalah seni ukiran filosofis Suku Toraja yang menghiasi Tongkonan dan Alang.',
        difficulty: 3,
        topic: 'Seni Ukir Toraja',
      },
    ],
  },
  16: {
    monumentName: 'Taman Laut Bunaken',
    monumentSubtitle: 'Surga Terumbu Karang Teluk Manado, Sulawesi Utara',
    monumentArchetype: 'taman_laut_bunaken',
    houseArchetype: 'rumah_walewangko',
    accentHex: 0x38bdf8,
    houseGuideName: 'Ibu Meiske',
    houseGuideRole: 'Pemandu Rumah Walewangko',
    houseGuideGender: 'female',
    monumentGuideName: 'Bung Andre',
    monumentGuideRole: 'Penjaga Taman Laut Bunaken',
    monumentGuideGender: 'male',
    houseHistory:
      'Walewangko adalah rumah panggung kayu tradisional Suku Minahasa di Sulawesi Utara yang dirancang kuat menghadapi gempa dan hujan pesisir.',
    houseArchitecture:
      'Ciri khasnya adalah sepasang tangga kembar di sisi kiri dan kanan serambi depan (setup) yang melambangkan keterbukaan menyambut tamu dari segala arah.',
    houseFact:
      'Desa Woloan di Minahasa terkenal hingga mancanegara sebagai pusat perajin rumah panggung kayu knock-down (bongkar-pasang) khas Walewangko!',
    houseQuestions: [
      {
        id: 'lm-16-h1',
        question: 'Apa ciri unik tangga depan pada rumah adat Walewangko khas Suku Minahasa?',
        options: [
          'Memiliki dua tangga kembar simetris di kiri dan kanan',
          'Menggunakan lift batu andesit',
          'Tidak memiliki tangga sama sekali',
          'Dibangun di puncak menara jam',
        ],
        correctIndex: 0,
        explanation: 'Sepasang tangga kembar kiri-kanan di serambi depan adalah ciri khas rumah adat Walewangko Minahasa.',
        difficulty: 4,
        topic: 'Arsitektur Minahasa',
      },
      {
        id: 'lm-16-h2',
        question: 'Keunggulan unik rumah panggung kayu Woloan dari Minahasa adalah...',
        options: [
          'Dapat dibongkar pasang (knock-down) dan tahan guncangan gempa',
          'Terbuat dari es padat',
          'Hanya bertahan satu minggu',
          'Dibuat dari pasir laut',
        ],
        correctIndex: 0,
        explanation: 'Rumah panggung tradisional Minahasa dari Desa Woloan terkenal dengan teknik kayu bongkar-pasang.',
        difficulty: 4,
        topic: 'Wawasan Walewangko',
      },
    ],
    monumentHistory:
      'Taman Nasional Bunaken di Teluk Manado diresmikan tahun 1991 untuk melestarikan dinding karang vertikal terdalam dan ratusan spesies ikan tropis, sementara Bukit Kasih menjadi monumen kerukunan umat beragama.',
    monumentArchitecture:
      'Di puncak Bukit Kasih Kanonang berdiri Tugu Toleransi setinggi 22 meter berbentuk segi lima yang dikelilingi lima rumah ibadah berdampingan rukun.',
    monumentFact:
      'Perairan Taman Laut Bunaken memiliki hampir 400 spesies terumbu karang yang menjadi bagian Segitiga Terumbu Karang Dunia (Coral Triangle)!',
    monumentQuestions: [
      {
        id: 'lm-16-m1',
        question: 'Taman Nasional Bunaken di Sulawesi Utara terkenal ke seluruh dunia berkat kekayaan...',
        options: [
          'Terumbu karang dan keanekaragaman biota lautnya',
          'Gurun pasir terluas di Asia',
          'Salju abadi di puncak gunung',
          'Candi batu bata merah',
        ],
        correctIndex: 0,
        explanation: 'Bunaken di Teluk Manado adalah salah satu surga terumbu karang terindah di dunia.',
        difficulty: 4,
        topic: 'Ikon Sulawesi Utara',
      },
      {
        id: 'lm-16-m2',
        question: 'Monumen terkenal di Minahasa tempat lima rumah ibadah berdiri berdampingan sebagai simbol toleransi adalah...',
        options: ['Bukit Kasih Kanonang', 'Tugu Khatulistiwa', 'Jam Gadang', 'Candi Bajang Ratu'],
        correctIndex: 0,
        explanation: 'Bukit Kasih di Minahasa melambangkan persaudaraan dan toleransi masyarakat Sulawesi Utara.',
        difficulty: 4,
        topic: 'Wawasan Minahasa',
      },
    ],
  },

  // === MALUKU & PAPUA ===
  17: {
    monumentName: 'Gong Perdamaian Dunia & Benteng Rempah Maluku',
    monumentSubtitle: 'Simbol Persaudaraan Pela Gandong Kepulauan Rempah',
    monumentArchetype: 'gong_perdamaian_maluku',
    houseArchetype: 'rumah_baileo',
    accentHex: 0xeab308,
    houseGuideName: 'Bung Pieter',
    houseGuideRole: 'Pemandu Rumah Baileo Maluku',
    houseGuideGender: 'male',
    monumentGuideName: 'Usi Martha',
    monumentGuideRole: 'Pemandu Gong Perdamaian Ambon',
    monumentGuideGender: 'female',
    houseHistory:
      'Rumah Baileo adalah balai adat kebesaran masyarakat Maluku yang digunakan untuk musyawarah negeri (desa), upacara adat, dan melestarikan persaudaraan Pela Gandong.',
    houseArchitecture:
      'Bangunan panggung kayu yang sengaja dibuat terbuka tanpa dinding penutup agar seluruh warga dapat melihat dan terlibat dalam keterbukaan musyawarah.',
    houseFact:
      'Di dekat pelataran atau pintu masuk Rumah Baileo biasanya terdapat batu suci Pamali, tiang-tiang penyangga berukir, serta atap berpelana pelindung musyawarah negeri.',
    houseQuestions: [
      {
        id: 'lm-17-h1',
        question: 'Mengapa Rumah Baileo khas Maluku dirancang terbuka tanpa dinding penutup penuh?',
        options: [
          'Melambangkan keterbukaan, kejujuran, dan kebersamaan warga dalam musyawarah',
          'Karena masyarakat Maluku lupa memasang dinding',
          'Agar hanya digunakan saat musim dingin',
          'Untuk menampung perahu besar di dalamnya',
        ],
        correctIndex: 0,
        explanation: 'Desain terbuka Rumah Baileo mencerminkan keterbukaan dan persaudaraan seluruh warga Maluku.',
        difficulty: 4,
        topic: 'Arsitektur Rumah Baileo',
      },
      {
        id: 'lm-17-h2',
        question: 'Ikatan persaudaraan adat antar negeri (desa) di Maluku yang dijaga melalui Rumah Baileo disebut...',
        options: ['Pela Gandong', 'Subak', 'Tanean Lanjang', 'Tri Hita Karana'],
        correctIndex: 0,
        explanation: 'Pela Gandong adalah tradisi ikatan persaudaraan sejati masyarakat Maluku.',
        difficulty: 4,
        topic: 'Budaya Maluku',
      },
    ],
    monumentHistory:
      'Gong Perdamaian Dunia di pusat Kota Ambon diresmikan tahun 2009 sebagai pengingat persaudaraan abadi masyarakat Maluku dan sejarah Maluku sebagai Kepulauan Rempah dunia (Ambon hingga Ternate & Tidore).',
    monumentArchitecture:
      'Sebuah gong perunggu raksasa berdiameter sekitar 2 meter yang digantung di pelataran terbuka berhias simbol persahabatan negara-negara di dunia.',
    monumentFact:
      'Pada masa perdagangan bahari Nusantara, rempah cengkih dan pala yang berasal dari Kepulauan Maluku dan Maluku Utara (Ternate, Tidore, Banda, Ambon) sangat dicari di seluruh dunia!',
    monumentQuestions: [
      {
        id: 'lm-17-m1',
        question: 'Dua rempah bernilai tinggi asli Maluku & Maluku Utara yang dahulu membuat Nusantara dijuluki Kepulauan Rempah adalah...',
        options: ['Cengkih dan Pala', 'Gandum dan Apel', 'Kopi dan Kakao', 'Teh dan Kurma'],
        correctIndex: 0,
        explanation: 'Cengkih dan pala merupakan rempah asli Kepulauan Maluku yang tersohor di seluruh dunia.',
        difficulty: 4,
        topic: 'Sejarah Kepulauan Rempah',
      },
      {
        id: 'lm-17-m2',
        question: 'Monumen persaudaraan berupa gong perunggu besar yang berdiri di pusat Kota Ambon bernama...',
        options: ['Gong Perdamaian Dunia', 'Monumen Nasional', 'Jam Gadang', 'Tugu Khatulistiwa'],
        correctIndex: 0,
        explanation: 'Gong Perdamaian Dunia di Ambon menjadi ikon kerukunan dan kedamaian masyarakat Maluku.',
        difficulty: 4,
        topic: 'Ikon Maluku · Ambon',
      },
    ],
  },
  18: {
    monumentName: 'Gugusan Karst Wayag & Piaynemo Raja Ampat',
    monumentSubtitle: 'Permata Terumbu Karang Dunia di Papua Barat Daya',
    monumentArchetype: 'karst_cenderawasih',
    // PERLU_DICEK: Mod Aki Aksa (Rumah Kaki Seribu) adalah rumah adat Suku Arfak di Pegunungan Arfak (Papua Barat), bukan rumah adat suku pesisir/kepulauan Raja Ampat (Suku Maya/Matbat/Betew/Biak). Placeholder model tetap rumah_betang sambil menunggu verifikasi rumah adat Raja Ampat (mis. rumah panggung pesisir/para-para).
    houseArchetype: 'rumah_betang',
    accentHex: 0x06b6d4,
    houseGuideName: 'Mama Yuliana',
    houseGuideRole: 'Pemandu Budaya Raja Ampat',
    houseGuideGender: 'female',
    monumentGuideName: 'Bapak Lukas',
    monumentGuideRole: 'Penjaga Geopark Raja Ampat',
    monumentGuideGender: 'male',
    houseHistory:
      'Masyarakat pesisir dan kepulauan Raja Ampat (Papua Barat Daya) yang terdiri dari Suku Maya, Matbat, Betew, dan Biak memiliki tradisi permukiman pesisir yang berbeda dari rumah adat Mod Aki Aksa milik Suku Arfak di Pegunungan Arfak, Papua Barat.',
    houseArchitecture:
      'Permukiman tradisional warga di pesisir dan kepulauan Raja Ampat umumnya berupa rumah panggung kayu di tepi teluk atau di atas perairan dangkal dengan atap daun sagu yang sejuk dan dekat dengan tambatan perahu.',
    catatanVerifikasi: 'PERLU_DICEK',
    catatanDetail:
      'Verifikasi nama dan arsitektur spesifik rumah tradisional suku pesisir Raja Ampat (Maya/Matbat/Betew/Biak) sebelum model 3D khusus dibuat (bukan Mod Aki Aksa dari Pegunungan Arfak).',
    houseFact:
      'Suku asli Raja Ampat (seperti Suku Maya dan Matbat) menjaga keharmonisan darat dan laut dengan tradisi Sasi Laut — kearifan lokal menutup panen sementara agar karang dan ikan pulih.',
    houseQuestions: [
      {
        id: 'lm-18-h1',
        question: 'Suku mana yang sebenarnya memiliki rumah adat tradisional Mod Aki Aksa (Rumah Kaki Seribu) di Pegunungan Papua Barat?',
        options: [
          'Suku Arfak di Pegunungan Arfak, bukan suku pesisir Raja Ampat',
          'Suku Minahasa di Sulawesi Utara',
          'Suku Banjar di Kalimantan Selatan',
          'Suku Sasak di Pulau Lombok',
        ],
        correctIndex: 0,
        explanation: 'Mod Aki Aksa adalah rumah adat Suku Arfak di Pegunungan Arfak (Papua Barat), berbeda dengan budaya kepulauan Raja Ampat di Papua Barat Daya.',
        difficulty: 4,
        topic: 'Ketepatan Budaya Papua Barat & Papua Barat Daya',
      },
      {
        id: 'lm-18-h2',
        question: 'Kearifan lokal masyarakat Raja Ampat (Suku Maya, Matbat, dan Biak) untuk menutup sementara wilayah tangkapan agar ikan dan karang lestari disebut...',
        options: ['Sasi Laut', 'Subak', 'Mapalus', 'Pela Gandong'],
        correctIndex: 0,
        explanation: 'Tradisi Sasi Laut menjaga kelestarian ikan, teripang, lola, dan terumbu karang di perairan Raja Ampat.',
        difficulty: 4,
        topic: 'Kearifan Lokal Raja Ampat',
      },
    ],
    monumentHistory:
      'Raja Ampat di Papua Barat Daya terdiri atas empat pulau utama (Waigeo, Misool, Salawati, Batanta) beserta gugusan karst Wayag dan Piaynemo yang diakui sebagai UNESCO Global Geopark.',
    monumentArchitecture:
      'Formasi pulau batu gamping (karst) hijau zamrud tropis di atas laguna biru toska jernih dilengkapi tangga dan anjungan kayu pandang Piaynemo yang dijelajahi dengan perahu.',
    monumentFact:
      'Raja Ampat menyimpan lebih dari 75% spesies karang dunia serta menjadi habitat Burung Cenderawasih Merah (Paradisaea rubra) yang wajib diamati dari jauh tanpa mengganggu.',
    monumentQuestions: [
      {
        id: 'lm-18-m1',
        question: 'Empat pulau utama yang melatarbelakangi nama "Raja Ampat" adalah...',
        options: [
          'Waigeo, Misool, Salawati, dan Batanta',
          'Sumatra, Jawa, Bali, dan Lombok',
          'Samosir, Bunaken, Komodo, dan Rote',
          'Ternate, Tidore, Ambon, dan Seram',
        ],
        correctIndex: 0,
        explanation: 'Nama Raja Ampat berasal dari empat pulau utamanya: Waigeo, Misool, Salawati, dan Batanta.',
        difficulty: 4,
        topic: 'Ikon Papua Barat Daya · Raja Ampat',
      },
      {
        id: 'lm-18-m2',
        question: 'Bagaimana sikap pelajar yang bijak saat mengamati Burung Cenderawasih di hutan pulau Raja Ampat?',
        options: [
          'Mengamati dengan tenang dari jarak jauh dan tidak berisik agar burung tidak terganggu',
          'Mengejar dan menyentuh bulunya',
          'Memberi makanan kemasan di semak hutan',
          'Menyalakan suara keras di dekat sarangnya',
        ],
        correctIndex: 0,
        explanation: 'Burung Cenderawasih satwa liar yang dilindungi sehingga harus diamati dari kejauhan dengan tenang.',
        difficulty: 4,
        topic: 'Konservasi Alam Raja Ampat',
      },
    ],
  },
  19: {
    monumentName: 'Puncak Jaya (Carstensz) & Lembah Baliem',
    monumentSubtitle: 'Atap Tertinggi Indonesia & Lembah Subur Papua Pegunungan',
    monumentArchetype: 'puncak_jayawijaya',
    houseArchetype: 'rumah_honai',
    accentHex: 0x8b5cf6,
    houseGuideName: 'Bapak Silas',
    houseGuideRole: 'Pemandu Rumah Honai Lembah Baliem',
    houseGuideGender: 'male',
    monumentGuideName: 'Mama Ester',
    monumentGuideRole: 'Pemandu Pegunungan Jayawijaya',
    monumentGuideGender: 'female',
    houseHistory:
      'Rumah Honai adalah rumah adat bundar milik Suku Dani dan masyarakat serumpun seperti Suku Lani di Lembah Baliem dan Papua Pegunungan yang dibangun bergotong royong.',
    houseArchitecture:
      'Berbentuk silinder bundar dengan atap kubah jerami/ilalang tebal, dinding kayu rapat melingkar, satu pintu rendah tanpa jendela, dan perapian hangat di bagian dalam.',
    houseFact:
      'Bentuk melingkar tanpa sudut tajam membuat angin dingin pegunungan mengalir mulus melewati bangunan dan menjaga kehangatan ruang Honai pada malam hari.',
    houseQuestions: [
      {
        id: 'lm-19-h1',
        question: 'Mengapa Rumah Honai di Lembah Baliem dibuat tanpa jendela dan berpintu rendah?',
        options: [
          'Agar hawa dingin pegunungan tidak masuk dan panas perapian tetap hangat di dalam',
          'Karena di Papua tidak ada cahaya matahari',
          'Agar tidak terlihat burung Cenderawasih',
          'Supaya bisa berubah menjadi perahu',
        ],
        correctIndex: 0,
        explanation: 'Desain bundar tanpa jendela dan atap jerami tebal menjaga kehangatan saat malam dingin di Papua Pegunungan.',
        difficulty: 4,
        topic: 'Arsitektur Rumah Honai',
      },
      {
        id: 'lm-19-h2',
        question: 'Tas rajutan tradisional dari serat kulit kayu khas Papua Pegunungan yang diakui UNESCO dan disandang di kepala atau bahu adalah...',
        options: ['Noken', 'Ulos', 'Lipa Sabbe', 'Sasirangan'],
        correctIndex: 0,
        explanation: 'Noken melambangkan ketekunan, keharmonisan keluarga, dan warisan budaya takbenda UNESCO dari Papua.',
        difficulty: 4,
        topic: 'Budaya Suku Dani & Lani',
      },
    ],
    monumentHistory:
      'Puncak Jaya (Piramida Carstensz) di Pegunungan Jayawijaya, Papua Tengah memiliki ketinggian 4.884 meter dpl—puncak tertinggi di Indonesia dan salah satu Seven Summits dunia!',
    monumentArchitecture:
      'Tebing puncak batu gamping menjulang menembus awan dengan hamparan salju tropis yang sangat langka di dekat garis khatulistiwa.',
    monumentFact:
      'Karena pemanasan global, lapisan gletser salju di Puncak Jaya terus menyusut—mengingatkan pelajar Nusantara pentingnya menjaga hutan dan iklim Bumi.',
    monumentQuestions: [
      {
        id: 'lm-19-m1',
        question: 'Berapakah ketinggian Puncak Jaya (Carstensz), gunung tertinggi di Indonesia?',
        options: ['4.884 meter di atas permukaan laut', '1.200 meter', '2.500 meter', '8.848 meter'],
        correctIndex: 0,
        explanation: 'Puncak Jaya di Pegunungan Jayawijaya Papua mencapai 4.884 mdpl dan termasuk Seven Summits dunia.',
        difficulty: 4,
        topic: 'Ikon Papua · Jayawijaya',
      },
      {
        id: 'lm-19-m2',
        question: 'Keunikan alam langka apa yang terdapat di puncak Pegunungan Jayawijaya meski Indonesia berada di daerah tropis?',
        options: ['Terdapat salju/gletser tropis', 'Terdapat gurun es laut', 'Tidak pernah turun hujan', 'Suhu puncak selalu 45°C'],
        correctIndex: 0,
        explanation: 'Ketinggian ekstrem hampir 5 km membuat Puncak Jayawijaya memiliki gletser salju di wilayah tropis.',
        difficulty: 4,
        topic: 'Geografi Papua',
      },
    ],
  },
  20: {
    monumentName: 'Tugu Nol Kilometer Merauke & Kapsul Waktu',
    monumentSubtitle: 'Titik Ujung Timur Nusantara · Sabang sampai Merauke',
    monumentArchetype: 'tugu_merauke_kapsul',
    houseArchetype: 'rumah_jew_asmat',
    accentHex: 0xeab308,
    houseGuideName: 'Mama Yosefa',
    houseGuideRole: 'Pemandu Rumah Jew Asmat & Budaya Marind',
    houseGuideGender: 'female',
    monumentGuideName: 'Bapak Hendrik',
    monumentGuideRole: 'Penjaga Tugu 0 KM & Kapsul Waktu Merauke',
    monumentGuideGender: 'male',
    houseHistory:
      'Di Papua Selatan hidup beragam suku yang berbeda dan sama-sama bermartabat, antara lain Suku Asmat (tersohor akan seni ukir kayu dan Rumah Jew) serta Suku Marind (suku asli wilayah dataran Merauke).',
    houseArchitecture:
      'Rumah Jew milik Suku Asmat dibangun memanjang di atas tiang kayu tepi sungai tanpa paku logam—disambung kuat dengan ikatan rotan hutan, beratap daun sagu, serta ruang musyawarah bersama.',
    houseFact:
      'Suku Asmat dikenal dunia lewat ukiran kayu tameng dan perahu, sedangkan Suku Marind di Merauke memiliki tradisi Tarian Gatsi serta menjaga dataran sabana timur Nusantara.',
    houseQuestions: [
      {
        id: 'lm-20-h1',
        question: 'Apa nama rumah adat panggung panjang pusat musyawarah dan seni ukir Suku Asmat di Papua Selatan?',
        options: ['Rumah Jew', 'Rumah Gadang', 'Rumah Joglo', 'Rumah Limas'],
        correctIndex: 0,
        explanation: 'Rumah Jew adalah rumah adat komunal Suku Asmat yang dibangun dengan ikatan rotan di tepi sungai.',
        difficulty: 4,
        topic: 'Arsitektur Suku Asmat',
      },
      {
        id: 'lm-20-h2',
        question: 'Pengikat alami apa yang digunakan untuk menyambung rangka kayu Rumah Jew Asmat tanpa paku besi?',
        options: ['Akar dan rotan hutan', 'Kabel baja', 'Semen beton', 'Paku baja'],
        correctIndex: 0,
        explanation: 'Masyarakat Asmat menggunakan rotan dan akar alami yang kuat untuk mengikat konstruksi Rumah Jew.',
        difficulty: 4,
        topic: 'Wawasan Rumah Jew',
      },
    ],
    monumentHistory:
      'Monumen Kapsul Waktu dan Tugu Nol Kilometer Merauke di wilayah adat Suku Marind, Papua Selatan menjadi pasangan ujung timur dari Tugu 0 KM Sabang di ujung barat Indonesia.',
    monumentArchitecture:
      'Monumen Kapsul Waktu berbentuk gerbang huruf "A" megah berwarna putih-emas yang menaungi kapsul penyimpanan impian pelajar Indonesia serta tugu 0 KM penanda ujung timur Nusantara.',
    monumentFact:
      'Di dalam Monumen Kapsul Waktu Merauke tersimpan impian anak-anak Indonesia dari seluruh provinsi untuk dibuka pada tahun 2085—saat Indonesia berusia 140 tahun!',
    monumentQuestions: [
      {
        id: 'lm-20-m1',
        question: 'Monumen berbentuk huruf "A" di Merauke yang menyimpan impian anak-anak Indonesia hingga tahun 2085 bernama...',
        options: ['Monumen Kapsul Waktu', 'Jam Gadang', 'Tugu Khatulistiwa', 'Jembatan Ampera'],
        correctIndex: 0,
        explanation: 'Monumen Kapsul Waktu di Merauke menyimpan mimpi pelajar se-Indonesia untuk dibuka tahun 2085.',
        difficulty: 4,
        topic: 'Ikon Papua Selatan · Merauke',
      },
      {
        id: 'lm-20-m2',
        question: 'Suku Asmat dan Suku Marind di Papua Selatan adalah...',
        options: [
          'Dua suku yang berbeda namun sama-sama kaya budaya di Papua Selatan',
          'Nama dua jenis makanan laut',
          'Satu suku yang berasal dari Pulau Jawa',
          'Nama kerajaan di Kalimantan',
        ],
        correctIndex: 0,
        explanation: 'Suku Asmat terkenal dengan Rumah Jew dan seni ukir kayu, sedangkan Suku Marind merupakan suku asli Merauke.',
        difficulty: 4,
        topic: 'Keragaman Suku Papua Selatan',
      },
    ],
  },
};

/**
 * Returns the 2 visitable 3D Indonesian cultural & iconic sites for any Stage (1–20):
 * 1) Bangunan Adat Khas (Rumah Adat)
 * 2) Bangunan / Tempat Ikonik Indonesia
 * Each site includes a dressed traditional-attire Guide (male or female with matched voice),
 * structured cultural insights, and a tailored review quiz challenge.
 */
export function getStageLandmarkSites(levelNum: number): {
  traditionalHouse: IslandLandmarkSite;
  iconicLandmark: IslandLandmarkSite;
} {
  const seed = STAGE_LANDMARK_SEEDS[contentStageOf(levelNum)] ?? STAGE_LANDMARK_SEEDS[1];
  const culture = getStageCulture(levelNum);

  const traditionalHouse: IslandLandmarkSite = {
    id: `house-${levelNum}`,
    kind: 'traditional_house',
    level: levelNum,
    regionId: culture.regionId,
    name: culture.traditionalHouse,
    subtitle: `Bangunan Adat · ${culture.tribeName}`,
    province: culture.locationTitle,
    archetype: seed.houseArchetype,
    accentHex: seed.accentHex,
    guideName: seed.houseGuideName,
    guideRole: seed.houseGuideRole,
    guideGender: seed.houseGuideGender,
    guideAttireName: culture.traditionalClothing,
    guideGreeting: `${culture.greetingPhrase} Selamat datang di ${culture.traditionalHouse}! Saya ${seed.houseGuideName}, mengenakan pakaian adat ${culture.traditionalClothing}. Mari pelajari rahasia arsitektur leluhur ${culture.tribeName}!`,
    guideSpeechSummary: `${culture.traditionalHouse}. ${seed.houseHistory} ${seed.houseArchitecture} Fakta menariknya, ${seed.houseFact}`,
    insights: [
      { heading: 'Sejarah & Makna Adat', body: seed.houseHistory },
      { heading: 'Keunikan Arsitektur', body: seed.houseArchitecture },
      { heading: 'Fakta Menarik', body: seed.houseFact },
    ],
    reviewQuestions: seed.houseQuestions,
    catatanVerifikasi: seed.catatanVerifikasi,
    catatanDetail: seed.catatanDetail,
  };

  const iconicLandmark: IslandLandmarkSite = {
    id: `monument-${levelNum}`,
    kind: 'iconic_landmark',
    level: levelNum,
    regionId: culture.regionId,
    name: seed.monumentName,
    subtitle: seed.monumentSubtitle,
    province: culture.locationTitle,
    archetype: seed.monumentArchetype,
    accentHex: seed.accentHex,
    guideName: seed.monumentGuideName,
    guideRole: seed.monumentGuideRole,
    guideGender: seed.monumentGuideGender,
    guideAttireName: culture.traditionalClothing,
    guideGreeting: `${culture.greetingPhrase} Selamat berkunjung di ${seed.monumentName}! Saya ${seed.monumentGuideName} siap membagikan wawasan sejarah tempat ikonik kebanggaan ${culture.regionName} ini.`,
    guideSpeechSummary: `${seed.monumentName}. ${seed.monumentHistory} ${seed.monumentArchitecture} Menariknya, ${seed.monumentFact}`,
    insights: [
      { heading: 'Sejarah & Kebanggaan', body: seed.monumentHistory },
      { heading: 'Ciri Khas Bangunan / Tempat', body: seed.monumentArchitecture },
      { heading: 'Fakta Ikonik Indonesia', body: seed.monumentFact },
    ],
    reviewQuestions: seed.monumentQuestions,
  };

  return { traditionalHouse, iconicLandmark };
}

export function getAllLandmarkQuestions(): QuestionItem[] {
  return Object.values(STAGE_LANDMARK_SEEDS).flatMap((seed) => [
    ...seed.houseQuestions,
    ...seed.monumentQuestions,
  ]);
}

