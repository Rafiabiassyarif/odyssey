import type { GradeLevel, QuestionItem, SchoolTier, SubjectId, SubjectInfo } from '../types/game.ts';
import { fisherYatesShuffle, shuffleQuestionOptions } from '../utils/quizShuffle.ts';
import {
  getRuntimeApprovedQuestionById,
  getRuntimeApprovedQuestionsForSubject,
  isBuiltinQuestionDisabled,
  isSmpPancasilaUnlocked,
} from '../utils/bankSoalRuntime.ts';
import { SOAL_TAMBAHAN_MATEMATIKA } from './soalTambahan/matematika.ts';
import { SOAL_TAMBAHAN_IPAS } from './soalTambahan/ipas.ts';
import { SOAL_TAMBAHAN_IPA } from './soalTambahan/ipa.ts';
import { SOAL_TAMBAHAN_IPS } from './soalTambahan/ips.ts';
import { SOAL_TAMBAHAN_BAHASA_INDONESIA } from './soalTambahan/bahasaIndonesia.ts';
import { SOAL_TAMBAHAN_PANCASILA } from './soalTambahan/pancasila.ts';
import { SOAL_TAMBAHAN_BAHASA_INGGRIS } from './soalTambahan/bahasaInggris.ts';
import { SOAL_TAMBAHAN_INFORMATIKA } from './soalTambahan/informatika.ts';

export const SUBJECTS: SubjectInfo[] = [
  {
    id: 'matematika',
    name: 'Matematika',
    shortName: 'Matematika',
    tiers: ['SD', 'SMP'],
    description: 'Berhitung, pecahan, geometri, aljabar, logika, dan pemecahan masalah.',
    accentColor: '#F59E0B',
    studyTips: [
      'Kerjakan operasi di dalam tanda kurung terlebih dahulu, lalu perkalian/pembagian sebelum penjumlahan/pengurangan.',
      'Untuk soal cerita, tuliskan angka yang diketahui dan tanyakan satuan akhirnya agar tidak tertukar.',
      'Cek kembali jawabanmu dengan memasukkan hasil ke persamaan awal!',
    ],
  },
  {
    id: 'ipas',
    name: 'IPAS (Alam & Sosial)',
    shortName: 'IPAS',
    tiers: ['SD'],
    description: 'Sains alam, tubuh manusia, tata surya, geografi, dan sejarah Indonesia.',
    accentColor: '#10B981',
    studyTips: [
      'Ingat urutan planet dari Matahari: Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, Neptunus.',
      'Fotosintesis membutuhkan cahaya matahari, air, dan karbon dioksida untuk menghasilkan oksigen dan glukosa.',
      'Kenali perbedaan sumber daya alam yang dapat diperbarui dan tidak dapat diperbarui.',
    ],
  },
  {
    id: 'ipa',
    name: 'IPA (Fisika & Biologi)',
    shortName: 'IPA',
    tiers: ['SMP'],
    description: 'Mekanika, listrik, optik, klasifikasi makhluk hidup, genetika, dan ekologi.',
    accentColor: '#10B981',
    studyTips: [
      'Hukum II Newton: F = m × a, dan Hukum Ohm: V = I × R — hafalkan satuan SI masing-masing!',
      'Dalam pewarisan sifat, huruf kapital menunjukkan sifat dominan dan huruf kecil menunjukkan resesif.',
      'Perhatikan perbedaan perubahan fisika (tidak membentuk zat baru) dan perubahan kimia (membentuk zat baru).',
    ],
  },
  {
    id: 'ips',
    name: 'IPS (Sejarah & Geografi)',
    shortName: 'IPS',
    tiers: ['SMP'],
    description: 'Geografi dunia, ASEAN, ekonomi, interaksi sosial, dan sejarah kemerdekaan.',
    accentColor: '#0EA5E9',
    studyTips: [
      'Hukum permintaan: jika harga naik maka jumlah barang yang diminta cenderung turun (ceteris paribus).',
      'ASEAN didirikan pada 8 Agustus 1967 di Bangkok oleh 5 negara pendiri termasuk Indonesia.',
      'Bedakan faktor pendorong dan penghambat interaksi sosial serta perubahan sosial budaya.',
    ],
  },
  {
    id: 'bahasa_indonesia',
    name: 'Bahasa Indonesia',
    shortName: 'B. Indonesia',
    tiers: ['SD', 'SMP'],
    description: 'Pemahaman bacaan, tata bahasa baku, majas, struktur teks, dan kosakata.',
    accentColor: '#EF4444',
    studyTips: [
      'Ide pokok biasanya terdapat pada kalimat utama di awal (deduktif) atau akhir (induktif) paragraf.',
      'Perhatikan kata baku sesuai KBBI: praktik, risiko, apotek, sistem, kreativitas.',
      'Majas personifikasi memberikan sifat manusia kepada benda mati, sedangkan hiperbola melebih-lebihkan.',
    ],
  },
  {
    id: 'pancasila',
    name: 'Pendidikan Pancasila',
    shortName: 'Pancasila',
    tiers: ['SD', 'SMP'],
    description: 'Nilai-nilai Pancasila, hak dan kewajiban, musyawarah, serta persatuan bangsa.',
    accentColor: '#DC2626',
    studyTips: [
      'Lambang sila Pancasila: 1 Bintang, 2 Rantai, 3 Pohon Beringin, 4 Kepala Banteng, 5 Padi dan Kapas.',
      'Kewajiban harus dilaksanakan dengan penuh tanggung jawab seimbang dengan hak yang diterima.',
      'Musyawarah mengutamakan mufakat dan menghargai pendapat setiap peserta rapat.',
    ],
  },
  {
    id: 'bahasa_inggris',
    name: 'Bahasa Inggris',
    shortName: 'B. Inggris',
    tiers: ['SD', 'SMP'],
    description: 'Vocabulary, grammar, tenses, reading comprehension, dan percakapan sehari-hari.',
    accentColor: '#3B82F6',
    studyTips: [
      'Pada Simple Present Tense, subjek He/She/It selalu menambahkan -s/-es pada kata kerja (e.g., She reads).',
      'Simple Past Tense menggunakan Verb-2 untuk kejadian yang sudah selesai di masa lampau.',
      'Passive Voice selalu memiliki pola: to be (is/am/are/was/were) + Verb-3 (past participle).',
    ],
  },
  {
    id: 'informatika',
    name: 'Informatika',
    shortName: 'Informatika',
    tiers: ['SMP'],
    description: 'Berpikir komputasional, algoritma, sistem biner, jaringan, dan keamanan digital.',
    accentColor: '#8B5CF6',
    studyTips: [
      '4 pilar Berpikir Komputasional: Dekomposisi, Pengenalan Pola, Abstraksi, dan Algoritma.',
      'Bilangan biner menggunakan basis 2 (hanya angka 0 dan 1), dengan nilai tempat pangkat 2 (1, 2, 4, 8, 16...).',
      'Jaga keamanan siber: gunakan kata sandi kuat, autentikasi dua faktor, dan hindari tautan phishing.',
    ],
  },
];

export function getSubjectsForTier(
  tier: SchoolTier,
  options?: { grade?: GradeLevel; includeUnavailable?: boolean }
): SubjectInfo[] {
  return SUBJECTS.filter((s) => {
    if (!s.tiers.includes(tier)) return false;
    if (tier === 'SMP' && s.id === 'pancasila' && !options?.includeUnavailable) {
      return isSmpPancasilaUnlocked(options?.grade);
    }
    return true;
  });
}

export function getSubjectById(id: SubjectId): SubjectInfo {
  return SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
}

export function getGradesForTier(tier: SchoolTier): GradeLevel[] {
  return tier === 'SD' ? [4, 5, 6] : [7, 8, 9];
}

// ============================================================================
// CURATED CURRICULUM QUESTION BANK (BY TIER + SUBJECT, WITH GRADE TAGS)
// ============================================================================

export interface TaggedQuestion extends QuestionItem {
  grades: GradeLevel[];
}

const BASE_QUESTION_BANK: Record<SubjectId, TaggedQuestion[]> = {
  matematika: [
    // --- SD 4, 5, 6 ---
    {
      id: 'mtk-sd-1',
      grades: [4, 5],
      difficulty: 1,
      topic: 'Pecahan Senilai',
      question: 'Pecahan yang senilai dengan 2/3 adalah ...',
      options: ['4/9', '6/9', '4/8', '5/6'],
      correctIndex: 1,
      explanation: 'Kalikan pembilang dan penyebut dengan 3: (2×3)/(3×3) = 6/9.',
    },
    {
      id: 'mtk-sd-2',
      grades: [4, 5],
      difficulty: 1,
      topic: 'Bangun Datar',
      question: 'Sebuah persegi memiliki panjang sisi 12 cm. Berapakah keliling persegi tersebut?',
      options: ['36 cm', '48 cm', '144 cm', '24 cm'],
      correctIndex: 1,
      explanation: 'Keliling persegi = 4 × sisi = 4 × 12 cm = 48 cm.',
    },
    {
      id: 'mtk-sd-3',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'FPB & KPK',
      question: 'KPK (Kelipatan Persekutuan Terkecil) dari 6 dan 8 adalah ...',
      options: ['12', '16', '24', '48'],
      correctIndex: 2,
      explanation: 'Kelipatan 6: 6, 12, 18, 24. Kelipatan 8: 8, 16, 24. KPK terkecilnya adalah 24.',
    },
    {
      id: 'mtk-sd-4',
      grades: [4, 5, 6],
      difficulty: 2,
      topic: 'FPB & KPK',
      question: 'FPB (Faktor Persekutuan Terbesar) dari 18 dan 24 adalah ...',
      options: ['3', '6', '8', '12'],
      correctIndex: 1,
      explanation: '18 = 2 × 3², 24 = 2³ × 3. FPB mengambil pangkat terkecil yang sama: 2 × 3 = 6.',
    },
    {
      id: 'mtk-sd-5',
      grades: [4, 5],
      difficulty: 2,
      topic: 'Sudut',
      question: 'Besar sudut siku-siku adalah ...',
      options: ['45°', '60°', '90°', '180°'],
      correctIndex: 2,
      explanation: 'Sudut siku-siku memiliki besar tepat 90 derajat.',
    },
    {
      id: 'mtk-sd-6',
      grades: [5, 6],
      difficulty: 2,
      topic: 'Kecepatan',
      question: 'Sebuah kapal layar menempuh jarak 120 km dalam waktu 3 jam. Berapakah kecepatan rata-ratanya?',
      options: ['30 km/jam', '40 km/jam', '45 km/jam', '60 km/jam'],
      correctIndex: 1,
      explanation: 'Kecepatan = Jarak ÷ Waktu = 120 km ÷ 3 jam = 40 km/jam.',
    },
    {
      id: 'mtk-sd-7',
      grades: [5, 6],
      difficulty: 2,
      topic: 'Volume Bangun Ruang',
      question: 'Sebuah akuarium berbentuk balok berukuran panjang 10 cm, lebar 6 cm, dan tinggi 5 cm. Volumenya adalah ...',
      options: ['210 cm³', '300 cm³', '150 cm³', '600 cm³'],
      correctIndex: 1,
      explanation: 'Volume balok = p × l × t = 10 × 6 × 5 = 300 cm³.',
    },
    {
      id: 'mtk-sd-8',
      grades: [5, 6],
      difficulty: 3,
      topic: 'Persentase',
      question: 'Bentuk persen dari pecahan 3/5 adalah ...',
      options: ['30%', '45%', '60%', '75%'],
      correctIndex: 2,
      explanation: '3/5 × 100% = 300% ÷ 5 = 60%.',
    },
    {
      id: 'mtk-sd-9',
      grades: [6],
      difficulty: 3,
      topic: 'Lingkaran',
      question: 'Keliling lingkaran dengan jari-jari 7 cm (π = 22/7) adalah ...',
      options: ['22 cm', '44 cm', '88 cm', '154 cm'],
      correctIndex: 1,
      explanation: 'Keliling = 2 × π × r = 2 × (22/7) × 7 = 44 cm.',
    },
    {
      id: 'mtk-sd-10',
      grades: [5, 6],
      difficulty: 3,
      topic: 'Statistika Dasar',
      question: 'Nilai ulangan Rina adalah 80, 85, 90, dan 85. Berapakah nilai rata-rata (mean) Rina?',
      options: ['82', '84', '85', '86'],
      correctIndex: 2,
      explanation: 'Jumlah nilai = 80 + 85 + 90 + 85 = 340. Rata-rata = 340 ÷ 4 = 85.',
    },
    {
      id: 'mtk-sd-11',
      grades: [4, 5, 6],
      difficulty: 2,
      topic: 'Luas Segitiga',
      question: 'Sebuah segitiga memiliki alas 14 cm dan tinggi 8 cm. Berapakah luasnya?',
      options: ['56 cm²', '112 cm²', '44 cm²', '64 cm²'],
      correctIndex: 0,
      explanation: 'Luas segitiga = ½ × alas × tinggi = ½ × 14 × 8 = 56 cm².',
    },
    {
      id: 'mtk-sd-12',
      grades: [6],
      difficulty: 4,
      topic: 'Skala Peta',
      question: 'Jarak dua pulau pada peta berskala 1 : 500.000 adalah 4 cm. Berapa km jarak sebenarnya?',
      options: ['2 km', '20 km', '200 km', '50 km'],
      correctIndex: 1,
      explanation: 'Jarak sebenarnya = 4 × 500.000 cm = 2.000.000 cm = 20 km.',
    },
    // --- Tambahan 30 Soal Baru Matematika Kelas 4 SD (grades: [4]) ---
    {
      id: 'mtk-sd4-new-1',
      grades: [4],
      difficulty: 1,
      topic: 'Nilai Tempat',
      question: 'Angka 7 pada bilangan 4.725 menempati nilai tempat ...',
      options: ['Ribuan', 'Ratusan', 'Puluhan', 'Satuan'],
      correctIndex: 1,
      explanation: 'Pada bilangan 4.725: 4 ribuan, 7 ratusan, 2 puluhan, dan 5 satuan.',
    },
    {
      id: 'mtk-sd4-new-2',
      grades: [4],
      difficulty: 1,
      topic: 'Penjumlahan Bilangan',
      question: 'Hasil dari 1.245 + 632 adalah ...',
      options: ['1.877', '1.867', '1.777', '1.977'],
      correctIndex: 0,
      explanation: 'Jumlahkan tiap nilai tempat: 1.200 + 600 = 1.800 dan 45 + 32 = 77, jadi 1.877.',
    },
    {
      id: 'mtk-sd4-new-3',
      grades: [4],
      difficulty: 1,
      topic: 'Pengurangan Bilangan',
      question: 'Hasil dari 2.580 - 1.340 adalah ...',
      options: ['1.140', '1.220', '1.240', '1.340'],
      correctIndex: 2,
      explanation: 'Kurangkan tiap nilai tempat: 2.500 - 1.300 = 1.200 dan 80 - 40 = 40, jadi 1.240.',
    },
    {
      id: 'mtk-sd4-new-4',
      grades: [4],
      difficulty: 1,
      topic: 'Pembagian Dasar',
      question: 'Hasil dari 72 ÷ 8 adalah ...',
      options: ['7', '8', '9', '10'],
      correctIndex: 2,
      explanation: 'Karena 9 × 8 = 72, maka 72 ÷ 8 = 9.',
    },
    {
      id: 'mtk-sd4-new-5',
      grades: [4],
      difficulty: 1,
      topic: 'Membandingkan Pecahan',
      question: 'Tanda perbandingan yang tepat untuk 3/7 ... 5/7 adalah ...',
      options: ['>', '<', '=', '≥'],
      correctIndex: 1,
      explanation: 'Penyebutnya sama yaitu 7. Karena 3 lebih kecil dari 5, maka 3/7 < 5/7.',
    },
    {
      id: 'mtk-sd4-new-6',
      grades: [4],
      difficulty: 1,
      topic: 'Satuan Panjang',
      question: 'Panjang pita Rina 3 meter. Jika diubah ke sentimeter, panjangnya menjadi ...',
      options: ['30 cm', '300 cm', '3.000 cm', '300 mm'],
      correctIndex: 1,
      explanation: '1 meter = 100 cm, sehingga 3 meter = 3 × 100 cm = 300 cm.',
    },
    {
      id: 'mtk-sd4-new-7',
      grades: [4],
      difficulty: 1,
      topic: 'Satuan Waktu',
      question: 'Lama waktu 2 jam sama dengan ...',
      options: ['60 menit', '90 menit', '120 menit', '180 menit'],
      correctIndex: 2,
      explanation: '1 jam = 60 menit, jadi 2 jam = 2 × 60 menit = 120 menit.',
    },
    {
      id: 'mtk-sd4-new-8',
      grades: [4],
      difficulty: 1,
      topic: 'Bangun Datar',
      question: 'Banyak sisi yang dimiliki bangun datar segi lima adalah ...',
      options: ['4 sisi', '5 sisi', '6 sisi', '8 sisi'],
      correctIndex: 1,
      explanation: 'Bangun datar segi lima selalu memiliki 5 sisi dan 5 sudut.',
    },
    {
      id: 'mtk-sd4-new-9',
      grades: [4],
      difficulty: 2,
      topic: 'Penjumlahan Pecahan',
      question: 'Hasil dari 2/9 + 5/9 adalah ...',
      options: ['7/18', '7/9', '3/9', '10/9'],
      correctIndex: 1,
      explanation: 'Penyebut sudah sama (9), cukup jumlahkan pembilangnya: 2 + 5 = 7, jadi 7/9.',
    },
    {
      id: 'mtk-sd4-new-10',
      grades: [4],
      difficulty: 2,
      topic: 'Pengurangan Pecahan',
      question: 'Ibu memotong semangka menjadi 8 bagian sama besar. Adik memakan 3 bagian. Sisa semangka Ibu adalah ...',
      options: ['3/8', '4/8', '5/8', '6/8'],
      correctIndex: 2,
      explanation: 'Semangka utuh adalah 8/8. Setelah dimakan 3/8, sisanya 8/8 - 3/8 = 5/8.',
    },
    {
      id: 'mtk-sd4-new-11',
      grades: [4],
      difficulty: 2,
      topic: 'Pecahan Desimal',
      question: 'Bentuk desimal dari pecahan 7/10 adalah ...',
      options: ['0,07', '0,7', '7,0', '1,7'],
      correctIndex: 1,
      explanation: 'Pecahan persepuluhan memiliki satu angka di belakang koma, jadi 7/10 = 0,7.',
    },
    {
      id: 'mtk-sd4-new-12',
      grades: [4],
      difficulty: 2,
      topic: 'Keliling Persegi Panjang',
      question: 'Sebuah buku tulis berbentuk persegi panjang dengan panjang 20 cm dan lebar 15 cm. Keliling buku tulis itu adalah ...',
      options: ['35 cm', '70 cm', '150 cm', '300 cm'],
      correctIndex: 1,
      explanation: 'Keliling = 2 × (panjang + lebar) = 2 × (20 + 15) = 2 × 35 = 70 cm.',
    },
    {
      id: 'mtk-sd4-new-13',
      grades: [4],
      difficulty: 2,
      topic: 'Luas Persegi Panjang',
      question: 'Sebuah kartu pos berukuran panjang 15 cm dan lebar 10 cm. Luas kartu pos tersebut adalah ...',
      options: ['25 cm²', '50 cm²', '150 cm²', '250 cm²'],
      correctIndex: 2,
      explanation: 'Luas persegi panjang = panjang × lebar = 15 × 10 = 150 cm².',
    },
    {
      id: 'mtk-sd4-new-14',
      grades: [4],
      difficulty: 2,
      topic: 'Pola Bilangan',
      question: 'Bilangan berikutnya pada pola 4, 8, 12, 16, ... adalah ...',
      options: ['18', '20', '22', '24'],
      correctIndex: 1,
      explanation: 'Setiap bilangan bertambah 4 dari bilangan sebelumnya, jadi 16 + 4 = 20.',
    },
    {
      id: 'mtk-sd4-new-15',
      grades: [4],
      difficulty: 2,
      topic: 'Satuan Berat',
      question: 'Ibu membeli 2 kg gula pasir dan 500 gram tepung terigu. Jumlah berat belanjaan Ibu seluruhnya adalah ...',
      options: ['700 gram', '1.500 gram', '2.500 gram', '3.000 gram'],
      correctIndex: 2,
      explanation: '2 kg = 2.000 gram. Ditambah 500 gram hasilnya 2.500 gram.',
    },
    {
      id: 'mtk-sd4-new-16',
      grades: [4],
      difficulty: 2,
      topic: 'Jenis Sudut',
      question: 'Sudut yang besarnya lebih kecil dari 90° disebut sudut ...',
      options: ['Lancip', 'Siku-siku', 'Tumpul', 'Lurus'],
      correctIndex: 0,
      explanation: 'Sudut lancip besarnya kurang dari 90°, sedangkan sudut tumpul lebih dari 90°.',
    },
    {
      id: 'mtk-sd4-new-17',
      grades: [4],
      difficulty: 3,
      topic: 'Perkalian Bersusun',
      question: 'Hasil dari 36 × 14 adalah ...',
      options: ['464', '494', '504', '514'],
      correctIndex: 2,
      explanation: '36 × 10 = 360 dan 36 × 4 = 144. Jumlahkan keduanya: 360 + 144 = 504.',
    },
    {
      id: 'mtk-sd4-new-18',
      grades: [4],
      difficulty: 3,
      topic: 'Pembagian Bilangan',
      question: 'Pak Tani memanen 144 buah mangga dan memasukkannya sama banyak ke dalam 6 keranjang. Isi setiap keranjang adalah ...',
      options: ['22 buah', '24 buah', '26 buah', '28 buah'],
      correctIndex: 1,
      explanation: '144 ÷ 6 = 24 buah, karena 24 × 6 = 144.',
    },
    {
      id: 'mtk-sd4-new-19',
      grades: [4],
      difficulty: 3,
      topic: 'Pecahan & Persen',
      question: 'Bentuk persen dari pecahan 1/4 adalah ...',
      options: ['20%', '25%', '40%', '50%'],
      correctIndex: 1,
      explanation: 'Kalikan pembilang dan penyebut dengan 25: 1/4 = 25/100 = 25%.',
    },
    {
      id: 'mtk-sd4-new-20',
      grades: [4],
      difficulty: 3,
      topic: 'Volume Cairan',
      question: 'Sebuah galon kecil berisi 4 liter air. Air itu dituang ke gelas yang masing-masing memuat 250 ml. Banyak gelas yang terisi penuh adalah ...',
      options: ['8 gelas', '12 gelas', '16 gelas', '20 gelas'],
      correctIndex: 2,
      explanation: '4 liter = 4.000 ml. Banyak gelas = 4.000 ÷ 250 = 16 gelas.',
    },
    {
      id: 'mtk-sd4-new-21',
      grades: [4],
      difficulty: 3,
      topic: 'Faktor Bilangan',
      question: 'Semua faktor dari bilangan 12 adalah ...',
      options: ['1, 2, 3, 4, 6, 12', '1, 2, 3, 6, 12', '2, 3, 4, 6, 12', '1, 2, 4, 6, 8, 12'],
      correctIndex: 0,
      explanation: 'Bilangan yang habis membagi 12 adalah 1, 2, 3, 4, 6, dan 12.',
    },
    {
      id: 'mtk-sd4-new-22',
      grades: [4],
      difficulty: 3,
      topic: 'Piktogram',
      question: 'Pada piktogram perpustakaan, 1 gambar buku mewakili 5 buku. Jika kelas 4 meminjam 6 gambar buku, banyak buku yang dipinjam adalah ...',
      options: ['11 buku', '25 buku', '30 buku', '35 buku'],
      correctIndex: 2,
      explanation: '6 gambar × 5 buku per gambar = 30 buku.',
    },
    {
      id: 'mtk-sd4-new-23',
      grades: [4],
      difficulty: 3,
      topic: 'Keliling Persegi',
      question: 'Keliling sebuah taman berbentuk persegi adalah 64 meter. Panjang satu sisi taman tersebut adalah ...',
      options: ['14 meter', '16 meter', '18 meter', '32 meter'],
      correctIndex: 1,
      explanation: 'Persegi memiliki 4 sisi sama panjang, jadi panjang satu sisi = 64 ÷ 4 = 16 meter.',
    },
    {
      id: 'mtk-sd4-new-24',
      grades: [4],
      difficulty: 4,
      topic: 'Operasi Hitung Campuran',
      question: 'Hasil dari 48 + 12 × 5 adalah ...',
      options: ['300', '108', '98', '118'],
      correctIndex: 1,
      explanation: 'Kerjakan perkalian dulu: 12 × 5 = 60, lalu jumlahkan 48 + 60 = 108.',
    },
    {
      id: 'mtk-sd4-new-25',
      grades: [4],
      difficulty: 4,
      topic: 'Soal Cerita Uang',
      question: 'Dina membeli 3 buku tulis seharga Rp4.500 per buku dan 1 pensil seharga Rp2.500. Jika ia membayar Rp20.000, kembaliannya adalah ...',
      options: ['Rp3.500', 'Rp4.000', 'Rp4.500', 'Rp5.000'],
      correctIndex: 1,
      explanation: 'Total belanja = (3 × Rp4.500) + Rp2.500 = Rp13.500 + Rp2.500 = Rp16.000. Kembalian = Rp20.000 - Rp16.000 = Rp4.000.',
    },
    {
      id: 'mtk-sd4-new-26',
      grades: [4],
      difficulty: 4,
      topic: 'Luas Persegi',
      question: 'Keliling sebuah papan catur berbentuk persegi adalah 36 cm. Berapakah luas papan catur tersebut?',
      options: ['72 cm²', '81 cm²', '90 cm²', '144 cm²'],
      correctIndex: 1,
      explanation: 'Panjang sisi = 36 ÷ 4 = 9 cm. Jadi luasnya = 9 × 9 = 81 cm².',
    },
    {
      id: 'mtk-sd4-new-27',
      grades: [4],
      difficulty: 4,
      topic: 'Pola Bilangan',
      question: 'Perhatikan pola bilangan: 3, 6, 10, 15, 21, ... Bilangan selanjutnya adalah ...',
      options: ['26', '27', '28', '29'],
      correctIndex: 2,
      explanation: 'Selisihnya bertambah 1 tiap langkah (+3, +4, +5, +6), jadi langkah berikutnya +7: 21 + 7 = 28.',
    },
    {
      id: 'mtk-sd4-new-28',
      grades: [4],
      difficulty: 4,
      topic: 'Kelipatan Persekutuan',
      question: 'Lampu A menyala setiap 4 detik dan Lampu B menyala setiap 6 detik. Jika menyala bersama pada detik ke-0, keduanya menyala bersama lagi pada detik ke- ...',
      options: ['10', '12', '18', '24'],
      correctIndex: 1,
      explanation: 'Kelipatan 4 adalah 4, 8, 12 dan kelipatan 6 adalah 6, 12. Jadi keduanya menyala bersama lagi di detik ke-12.',
    },
    {
      id: 'mtk-sd4-new-29',
      grades: [4],
      difficulty: 4,
      topic: 'Mengurutkan Desimal',
      question: 'Urutan bilangan 0,45; 0,8; 0,25; 0,6 dari yang terkecil ke terbesar adalah ...',
      options: ['0,25; 0,45; 0,6; 0,8', '0,6; 0,8; 0,25; 0,45', '0,25; 0,6; 0,45; 0,8', '0,8; 0,6; 0,45; 0,25'],
      correctIndex: 0,
      explanation: 'Samakan menjadi dua angka di belakang koma: 0,25; 0,45; 0,60; 0,80.',
    },
    {
      id: 'mtk-sd4-new-30',
      grades: [4],
      difficulty: 4,
      topic: 'Lama Waktu',
      question: 'Budi mulai belajar pukul 15.40 dan selesai pukul 17.15. Berapa lama Budi belajar?',
      options: ['1 jam 25 menit', '1 jam 35 menit', '1 jam 45 menit', '2 jam 25 menit'],
      correctIndex: 1,
      explanation: 'Dari 15.40 ke 16.40 adalah 1 jam, lalu ke 17.15 adalah 35 menit. Totalnya 1 jam 35 menit.',
    },

    // --- SMP 7, 8, 9 ---
    {
      id: 'mtk-smp-1',
      grades: [7, 8],
      difficulty: 1,
      topic: 'Bilangan Bulat',
      question: 'Hasil dari (-15) + 8 × (-3) adalah ...',
      options: ['21', '-39', '-9', '39'],
      correctIndex: 1,
      explanation: 'Kerjakan perkalian dulu: 8 × (-3) = -24. Lalu (-15) + (-24) = -39.',
    },
    {
      id: 'mtk-smp-2',
      grades: [7, 8],
      difficulty: 1,
      topic: 'PLSV',
      question: 'Nilai x yang memenuhi persamaan 3x - 7 = 14 adalah ...',
      options: ['5', '6', '7', '8'],
      correctIndex: 2,
      explanation: '3x = 14 + 7 = 21, sehingga x = 21 ÷ 3 = 7.',
    },
    {
      id: 'mtk-smp-3',
      grades: [7, 8],
      difficulty: 2,
      topic: 'Perbandingan',
      question: 'Perbandingan kelereng Andi dan Budi adalah 3 : 5. Jika jumlah kelereng mereka 64 butir, banyak kelereng Budi adalah ...',
      options: ['24 butir', '32 butir', '40 butir', '48 butir'],
      correctIndex: 2,
      explanation: 'Kelereng Budi = 5/(3+5) × 64 = 5/8 × 64 = 40 butir.',
    },
    {
      id: 'mtk-smp-4',
      grades: [8, 9],
      difficulty: 2,
      topic: 'Pythagoras',
      question: 'Sebuah segitiga siku-siku memiliki sisi tegak 6 cm dan 8 cm. Panjang sisi miring (hipotenusa) adalah ...',
      options: ['9 cm', '10 cm', '12 cm', '14 cm'],
      correctIndex: 1,
      explanation: 'c = √(6² + 8²) = √(36 + 64) = √100 = 10 cm.',
    },
    {
      id: 'mtk-smp-5',
      grades: [8, 9],
      difficulty: 3,
      topic: 'SPLDV',
      question: 'Diketahui x + y = 10 dan x - y = 4. Berapakah nilai x × y?',
      options: ['16', '21', '24', '25'],
      correctIndex: 1,
      explanation: 'Jumlahkan kedua persamaan: 2x = 14 → x = 7, maka y = 3. Jadi x × y = 21.',
    },
    {
      id: 'mtk-smp-6',
      grades: [8, 9],
      difficulty: 3,
      topic: 'Gradien Garis',
      question: 'Gradien (kemiringan) garis dengan persamaan y = 4x - 9 adalah ...',
      options: ['-9', '4', '-4', '9/4'],
      correctIndex: 1,
      explanation: 'Pada bentuk y = mx + c, koefisien x adalah gradien m. Jadi m = 4.',
    },
    {
      id: 'mtk-smp-7',
      grades: [9],
      difficulty: 3,
      topic: 'Persamaan Kuadrat',
      question: 'Akar-akar persamaan kuadrat x² - 5x + 6 = 0 adalah ...',
      options: ['x = 1 dan x = 6', 'x = 2 dan x = 3', 'x = -2 dan x = -3', 'x = -1 dan x = 6'],
      correctIndex: 1,
      explanation: 'Difaktorkan menjadi (x - 2)(x - 3) = 0, sehingga x = 2 atau x = 3.',
    },
    {
      id: 'mtk-smp-8',
      grades: [9],
      difficulty: 3,
      topic: 'Perpangkatan',
      question: 'Hasil dari 2³ × 2⁴ ÷ 2⁵ adalah ...',
      options: ['2', '4', '8', '16'],
      correctIndex: 1,
      explanation: '2^(3 + 4 - 5) = 2² = 4.',
    },
    {
      id: 'mtk-smp-9',
      grades: [8, 9],
      difficulty: 2,
      topic: 'Peluang',
      question: 'Sebuah dadu bersisi enam dilempar sekali. Peluang munculnya mata dadu bilangan genap adalah ...',
      options: ['1/6', '1/3', '1/2', '2/3'],
      correctIndex: 2,
      explanation: 'Mata dadu genap ada 3 yaitu {2, 4, 6} dari 6 kemungkinan. Peluang = 3/6 = 1/2.',
    },
    {
      id: 'mtk-smp-10',
      grades: [9],
      difficulty: 4,
      topic: 'Transformasi Geometri',
      question: 'Titik A(3, -5) dicerminkan terhadap sumbu-X. Bayangan titik A adalah ...',
      options: ['(-3, -5)', '(3, 5)', '(-3, 5)', '(-5, 3)'],
      correctIndex: 1,
      explanation: 'Refleksi terhadap sumbu-X mengubah (x, y) menjadi (x, -y), sehingga (3, -5) → (3, 5).',
    },
    {
      id: 'mtk-smp-11',
      grades: [7, 8, 9],
      difficulty: 2,
      topic: 'Aritmetika Sosial',
      question: 'Sebuah buku seharga Rp80.000 mendapat diskon 25%. Berapakah harga yang harus dibayar?',
      options: ['Rp55.000', 'Rp60.000', 'Rp65.000', 'Rp70.000'],
      correctIndex: 1,
      explanation: 'Diskon 25% × 80.000 = Rp20.000. Harga bayar = 80.000 - 20.000 = Rp60.000.',
    },
    {
      id: 'mtk-smp-12',
      grades: [9],
      difficulty: 4,
      topic: 'Bangun Ruang Sisi Lengkung',
      question: 'Volume tabung dengan jari-jari 7 cm dan tinggi 10 cm (π = 22/7) adalah ...',
      options: ['440 cm³', '770 cm³', '1.540 cm³', '3.080 cm³'],
      correctIndex: 2,
      explanation: 'V = π × r² × t = (22/7) × 7 × 7 × 10 = 154 × 10 = 1.540 cm³.',
    },
  ],

  ipas: [
    {
      id: 'ipas-1',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Fotosintesis',
      question: 'Bagian tumbuhan yang berfungsi utama sebagai tempat berlangsungnya fotosintesis adalah ...',
      options: ['Akar', 'Batang', 'Daun', 'Biji'],
      correctIndex: 2,
      explanation: 'Daun mengandung klorofil (zat hijau daun) yang menangkap cahaya matahari untuk fotosintesis.',
    },
    {
      id: 'ipas-2',
      grades: [4, 5],
      difficulty: 1,
      topic: 'Wujud Benda',
      question: 'Perubahan wujud benda dari cair menjadi gas disebut ...',
      options: ['Membeku', 'Mencair', 'Menguap', 'Mengembun'],
      correctIndex: 2,
      explanation: 'Menguap adalah perubahan wujud dari cair ke gas, seperti air mendidih menjadi uap.',
    },
    {
      id: 'ipas-3',
      grades: [4, 5],
      difficulty: 1,
      topic: 'Gaya',
      question: 'Gaya yang menyebabkan buah kelapa jatuh ke tanah adalah gaya ...',
      options: ['Gaya gesek', 'Gaya gravitasi', 'Gaya magnet', 'Gaya pegas'],
      correctIndex: 1,
      explanation: 'Gaya gravitasi bumi menarik semua benda menuju pusat bumi.',
    },
    {
      id: 'ipas-4',
      grades: [4, 5, 6],
      difficulty: 2,
      topic: 'Ekosistem',
      question: 'Dalam rantai makanan: Padi → Tikus → Ular → Elang. Peran Ular adalah sebagai ...',
      options: ['Produsen', 'Konsumen tingkat I', 'Konsumen tingkat II', 'Pengurai'],
      correctIndex: 2,
      explanation: 'Padi produsen, Tikus konsumen I, Ular memakan tikus sehingga menjadi konsumen tingkat II.',
    },
    {
      id: 'ipas-5',
      grades: [5, 6],
      difficulty: 2,
      topic: 'Organ Pernapasan',
      question: 'Pertukaran oksigen dan karbon dioksida di dalam paru-paru terjadi pada bagian ...',
      options: ['Trakea', 'Bronkus', 'Alveolus', 'Laring'],
      correctIndex: 2,
      explanation: 'Alveolus adalah gelembung halus paru-paru tempat difusi oksigen dan karbon dioksida.',
    },
    {
      id: 'ipas-6',
      grades: [5, 6],
      difficulty: 2,
      topic: 'Sifat Cahaya',
      question: 'Pensil yang dicelupkan ke dalam gelas berisi air tampak patah karena sifat cahaya yang dapat ...',
      options: ['Dipantulkan', 'Dibiaskan', 'Diuraikan', 'Menembus benda bening'],
      correctIndex: 1,
      explanation: 'Pembiasan (refraksi) terjadi saat cahaya melewati dua medium berbeda kerapatan (udara dan air).',
    },
    {
      id: 'ipas-7',
      grades: [6],
      difficulty: 2,
      topic: 'Tata Surya',
      question: 'Planet terbesar dalam tata surya kita adalah ...',
      options: ['Saturnus', 'Jupiter', 'Neptunus', 'Mars'],
      correctIndex: 1,
      explanation: 'Jupiter merupakan planet raksasa gas dengan diameter terbesar di tata surya.',
    },
    {
      id: 'ipas-8',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Geografi Indonesia',
      question: 'Indonesia disebut negara maritim karena sebagian besar wilayahnya berupa ...',
      options: ['Pegunungan salju', 'Gurun pasir', 'Perairan dan lautan', 'Padang rumput'],
      correctIndex: 2,
      explanation: 'Dua pertiga wilayah Indonesia berupa lautan yang menghubungkan ribuan pulau.',
    },
    {
      id: 'ipas-9',
      grades: [5, 6],
      difficulty: 3,
      topic: 'Sejarah Kemerdekaan',
      question: 'Teks Proklamasi Kemerdekaan Indonesia dibacakan pada tanggal 17 Agustus 1945 oleh ...',
      options: ['Ir. Soekarno didampingi Drs. Moh. Hatta', 'Jenderal Sudirman', 'Ki Hajar Dewantara', 'Bung Tomo'],
      correctIndex: 0,
      explanation: 'Ir. Soekarno membacakan teks Proklamasi atas nama bangsa Indonesia didampingi Drs. Moh. Hatta.',
    },
    {
      id: 'ipas-10',
      grades: [6],
      difficulty: 3,
      topic: 'Rotasi Bumi',
      question: 'Salah satu akibat dari rotasi Bumi (perputaran Bumi pada porosnya) adalah ...',
      options: ['Pergantian musim', 'Terjadinya siang dan malam', 'Gerhana bulan', 'Perubahan rasi bintang'],
      correctIndex: 1,
      explanation: 'Rotasi Bumi selama 24 jam menyebabkan pergantian siang dan malam serta perbedaan zona waktu.',
    },
    {
      id: 'ipas-11',
      grades: [4, 5],
      difficulty: 2,
      topic: 'Sumber Energi',
      question: 'Contoh sumber energi alternatif yang ramah lingkungan dan dapat diperbarui adalah ...',
      options: ['Batu bara', 'Minyak bumi', 'Tenaga surya (matahari)', 'Gas alam'],
      correctIndex: 2,
      explanation: 'Energi surya, angin, dan air tersedia melimpah dan dapat diperbarui secara alami.',
    },
    {
      id: 'ipas-12',
      grades: [5, 6],
      difficulty: 3,
      topic: 'Sistem Pencernaan',
      question: 'Enzim amilase yang mengubah zat tepung menjadi gula sederhana terdapat pada ...',
      options: ['Air liur di mulut', 'Kerongkongan', 'Usus besar', 'Hati'],
      correctIndex: 0,
      explanation: 'Kelenjar ludah di mulut menghasilkan enzim ptialin/amilase untuk mencerna amilum.',
    },
    {
      id: 'ipas-13',
      grades: [4, 5, 6],
      difficulty: 3,
      topic: 'Keragaman Budaya',
      question: 'Rumah adat Tongkonan berasal dari provinsi ...',
      options: ['Sumatera Barat', 'Sulawesi Selatan', 'Bali', 'Papua'],
      correctIndex: 1,
      explanation: 'Tongkonan adalah rumah adat tradisional suku Toraja di Sulawesi Selatan.',
    },
    {
      id: 'ipas-14',
      grades: [6],
      difficulty: 4,
      topic: 'Listrik',
      question: 'Pada rangkaian listrik paralel, jika satu lampu padam maka lampu lainnya akan ...',
      options: ['Ikut padam semua', 'Tetap menyala', 'Meledak', 'Menjadi redup lalu mati'],
      correctIndex: 1,
      explanation: 'Rangkaian paralel memiliki cabang arus sendiri-sendiri sehingga lampu lain tetap dialiri listrik.',
    },
    {
      id: 'ipas-15',
      grades: [4, 5, 6],
      difficulty: 4,
      topic: 'Adaptasi Hewan',
      question: 'Kemampuan bunglon mengubah warna kulitnya sesuai lingkungan sekitar disebut ...',
      options: ['Autotomi', 'Mimikri', 'Ekolokasi', 'Hibernasi'],
      correctIndex: 1,
      explanation: 'Mimikri adalah kemampuan mengubah warna kulit untuk menyamar dari pemangsa.',
    },
  ],

  ipa: [
    {
      id: 'ipa-1',
      grades: [7, 8],
      difficulty: 1,
      topic: 'Besaran & Satuan',
      question: 'Satuan Sistem Internasional (SI) untuk kuat arus listrik adalah ...',
      options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
      correctIndex: 1,
      explanation: 'Kuat arus listrik merupakan besaran pokok dengan satuan SI Ampere (A).',
    },
    {
      id: 'ipa-2',
      grades: [7],
      difficulty: 1,
      topic: 'Klasifikasi Makhluk Hidup',
      question: 'Urutan takson dari tingkat tertinggi ke terendah pada hewan adalah ...',
      options: [
        'Kingdom – Filum – Kelas – Ordo – Famili – Genus – Spesies',
        'Spesies – Genus – Famili – Ordo – Kelas – Filum – Kingdom',
        'Kingdom – Kelas – Filum – Ordo – Genus – Famili – Spesies',
        'Kingdom – Ordo – Kelas – Filum – Famili – Genus – Spesies',
      ],
      correctIndex: 0,
      explanation: 'Urutan takson hewan dimulai dari Kingdom, Filum, Kelas, Ordo, Famili, Genus, hingga Spesies.',
    },
    {
      id: 'ipa-3',
      grades: [7, 8],
      difficulty: 2,
      topic: 'Perubahan Zat',
      question: 'Manakah peristiwa berikut yang termasuk perubahan kimia?',
      options: ['Es batu mencair', 'Besi berkarat', 'Kapur barus menyublim', 'Gula larut dalam air'],
      correctIndex: 1,
      explanation: 'Besi berkarat (oksidasi) menghasilkan zat baru berupa karat besi (Fe₂O₃).',
    },
    {
      id: 'ipa-4',
      grades: [8, 9],
      difficulty: 2,
      topic: 'Hukum Newton',
      question: 'Benda bermassa 4 kg didorong dengan percepatan 3 m/s². Berapakah besar gaya yang bekerja?',
      options: ['7 N', '12 N', '1,3 N', '24 N'],
      correctIndex: 1,
      explanation: 'Menurut Hukum II Newton: F = m × a = 4 kg × 3 m/s² = 12 Newton.',
    },
    {
      id: 'ipa-5',
      grades: [8],
      difficulty: 2,
      topic: 'Usaha & Energi',
      question: 'Seorang siswa mendorong meja dengan gaya 40 N sehingga berpindah sejauh 3 meter. Berapakah usahanya?',
      options: ['120 Joule', '43 Joule', '80 Joule', '150 Joule'],
      correctIndex: 0,
      explanation: 'Usaha W = F × s = 40 N × 3 m = 120 Joule.',
    },
    {
      id: 'ipa-6',
      grades: [8, 9],
      difficulty: 2,
      topic: 'Gelombang',
      question: 'Gelombang yang arah getarnya tegak lurus terhadap arah rambatnya disebut gelombang ...',
      options: ['Longitudinal', 'Transversal', 'Mekanik', 'Infrasonik'],
      correctIndex: 1,
      explanation: 'Contoh gelombang transversal adalah gelombang tali dan gelombang cahaya.',
    },
    {
      id: 'ipa-7',
      grades: [7, 8],
      difficulty: 2,
      topic: 'Organel Sel',
      question: 'Organel sel yang berfungsi sebagai tempat respirasi sel dan penghasil energi (ATP) adalah ...',
      options: ['Ribosom', 'Mitokondria', 'Vakuola', 'Lisosom'],
      correctIndex: 1,
      explanation: 'Mitokondria dijuluki "powerhouse of the cell" karena menghasilkan energi ATP.',
    },
    {
      id: 'ipa-8',
      grades: [9],
      difficulty: 3,
      topic: 'Listrik Dinamis',
      question: 'Sebuah hambatan 6 Ω dialiri arus listrik 2 A. Berapakah beda potensial (tegangan) pada ujung-ujung hambatan?',
      options: ['3 Volt', '8 Volt', '12 Volt', '18 Volt'],
      correctIndex: 2,
      explanation: 'Hukum Ohm: V = I × R = 2 A × 6 Ω = 12 Volt.',
    },
    {
      id: 'ipa-9',
      grades: [9],
      difficulty: 3,
      topic: 'Pewarisan Sifat',
      question: 'Persilangan bunga merah dominan (MM) dengan bunga putih resesif (mm) menghasilkan keturunan F1 bergenotipe ...',
      options: ['100% MM (merah)', '100% Mm (merah)', '50% MM dan 50% mm', '100% mm (putih)'],
      correctIndex: 1,
      explanation: 'Gamet M bertemu gamet m menghasilkan 100% heterozigot Mm dengan fenotipe merah.',
    },
    {
      id: 'ipa-10',
      grades: [9],
      difficulty: 3,
      topic: 'Bioteknologi',
      question: 'Mikroorganisme yang berperan dalam pembuatan tempe secara fermentasi adalah ...',
      options: ['Saccharomyces cerevisiae', 'Rhizopus oryzae', 'Lactobacillus bulgaricus', 'Acetobacter xylinum'],
      correctIndex: 1,
      explanation: 'Jamur Rhizopus oryzae memfermentasi kedelai membentuk miselium putih pada tempe.',
    },
    {
      id: 'ipa-11',
      grades: [7, 8, 9],
      difficulty: 3,
      topic: 'Suhu & Kalor',
      question: 'Suhu 25°C jika dikonversi ke skala Kelvin (K) adalah ...',
      options: ['248 K', '273 K', '298 K', '310 K'],
      correctIndex: 2,
      explanation: 'T(K) = T(°C) + 273 = 25 + 273 = 298 K.',
    },
    {
      id: 'ipa-12',
      grades: [8, 9],
      difficulty: 4,
      topic: 'Tekanan Hidrostatis',
      question: 'Faktor yang TIDAK memengaruhi besar tekanan hidrostatis di dalam zat cair adalah ...',
      options: ['Massa jenis zat cair', 'Percepatan gravitasi', 'Kedalaman zat cair', 'Bentuk wadah penampung'],
      correctIndex: 3,
      explanation: 'Tekanan hidrostatis P = ρ × g × h hanya bergantung pada massa jenis, gravitasi, dan kedalaman.',
    },
    {
      id: 'ipa-13',
      grades: [9],
      difficulty: 4,
      topic: 'Daya Listrik',
      question: 'Lampu berdaya 20 Watt dinyalakan selama 5 jam. Berapa energi listrik yang terpakai?',
      options: ['100 Wh', '4 Wh', '25 Wh', '200 Wh'],
      correctIndex: 0,
      explanation: 'Energi W = P × t = 20 Watt × 5 jam = 100 Wh (0,1 kWh).',
    },
  ],

  ips: [
    {
      id: 'ips-1',
      grades: [7, 8, 9],
      difficulty: 1,
      topic: 'Letak Geografis',
      question: 'Secara geografis, Indonesia terletak di antara dua samudra yaitu ...',
      options: ['Hindia dan Atlantik', 'Hindia dan Pasifik', 'Pasifik dan Arktik', 'Atlantik dan Pasifik'],
      correctIndex: 1,
      explanation: 'Indonesia berada di posisi silang antara Benua Asia-Australia serta Samudra Hindia dan Pasifik.',
    },
    {
      id: 'ips-2',
      grades: [7, 8],
      difficulty: 1,
      topic: 'Interaksi Sosial',
      question: 'Syarat utama terjadinya interaksi sosial adalah adanya kontak sosial dan ...',
      options: ['Persaingan', 'Komunikasi', 'Konflik', 'Akulturasi'],
      correctIndex: 1,
      explanation: 'Interaksi sosial hanya terjadi apabila ada kontak sosial dan komunikasi timbal balik.',
    },
    {
      id: 'ips-3',
      grades: [7, 8],
      difficulty: 2,
      topic: 'Ekonomi Dasar',
      question: 'Kondisi ketika kebutuhan manusia tidak terbatas sementara alat pemuas kebutuhan terbatas disebut ...',
      options: ['Inflasi', 'Kelangkaan', 'Distribusi', 'Monopoli'],
      correctIndex: 1,
      explanation: 'Kelangkaan (scarcity) adalah masalah pokok ekonomi yang menuntut manusia menentukan skala prioritas.',
    },
    {
      id: 'ips-4',
      grades: [8],
      difficulty: 2,
      topic: 'ASEAN',
      question: 'Lima negara pendiri ASEAN berdasarkan Deklarasi Bangkok 1967 adalah Indonesia, Malaysia, Singapura, Thailand, dan ...',
      options: ['Vietnam', 'Filipina', 'Brunei Darussalam', 'Myanmar'],
      correctIndex: 1,
      explanation: 'Filipina (diwakili Narciso Ramos) adalah salah satu dari 5 negara pendiri ASEAN.',
    },
    {
      id: 'ips-5',
      grades: [8, 9],
      difficulty: 2,
      topic: 'Sejarah Pergerakan Nasional',
      question: 'Organisasi pergerakan nasional modern pertama di Indonesia yang berdiri 20 Mei 1908 adalah ...',
      options: ['Sarekat Islam', 'Budi Utomo', 'Indische Partij', 'Perhimpunan Indonesia'],
      correctIndex: 1,
      explanation: 'Budi Utomo didirikan oleh dr. Sutomo dan mahasiswa STOVIA; tanggal 20 Mei diperingati sebagai Hari Kebangkitan Nasional.',
    },
    {
      id: 'ips-6',
      grades: [8, 9],
      difficulty: 2,
      topic: 'Sumpah Pemuda',
      question: 'Kongres Pemuda II yang melahirkan ikrar Sumpah Pemuda berlangsung pada tanggal ...',
      options: ['17 Agustus 1945', '28 Oktober 1928', '10 November 1945', '1 Juni 1945'],
      correctIndex: 1,
      explanation: 'Sumpah Pemuda diikrarkan pada 28 Oktober 1928 di Jakarta sebagai tonggak persatuan bangsa.',
    },
    {
      id: 'ips-7',
      grades: [9],
      difficulty: 3,
      topic: 'Geografi Dunia',
      question: 'Benua terluas di permukaan Bumi adalah Benua ...',
      options: ['Afrika', 'Amerika', 'Asia', 'Eropa'],
      correctIndex: 2,
      explanation: 'Benua Asia memiliki luas sekitar 44 juta km², mencakup hampir 30% daratan Bumi.',
    },
    {
      id: 'ips-8',
      grades: [9],
      difficulty: 3,
      topic: 'Perdagangan Internasional',
      question: 'Kegiatan menjual barang atau jasa dari dalam negeri ke luar negeri disebut ...',
      options: ['Impor', 'Ekspor', 'Barter', 'Subsidi'],
      correctIndex: 1,
      explanation: 'Ekspor mendatangkan devisa bagi negara, sedangkan impor adalah pembelian barang dari luar negeri.',
    },
    {
      id: 'ips-9',
      grades: [7, 8, 9],
      difficulty: 3,
      topic: 'Hukum Permintaan',
      question: 'Menurut hukum permintaan, apabila harga suatu barang turun (ceteris paribus), maka jumlah barang yang diminta akan ...',
      options: ['Menurun', 'Meningkat', 'Tetap tidak berubah', 'Hilang dari pasar'],
      correctIndex: 1,
      explanation: 'Harga dan jumlah permintaan berbanding terbalik: saat harga lebih murah, minat beli meningkat.',
    },
    {
      id: 'ips-10',
      grades: [9],
      difficulty: 3,
      topic: 'Perubahan Sosial',
      question: 'Percampuran dua kebudayaan atau lebih yang menghasilkan kebudayaan baru tanpa menghilangkan unsur asli disebut ...',
      options: ['Asimilasi', 'Akulturasi', 'Difusi', 'Globalisasi'],
      correctIndex: 1,
      explanation: 'Akulturasi memadukan unsur budaya baru sambil mempertahankan ciri khas budaya lama, contohnya Menara Kudus.',
    },
    {
      id: 'ips-11',
      grades: [8, 9],
      difficulty: 4,
      topic: 'Ekonomi Kreatif',
      question: 'Berikut yang merupakan keunggulan ekonomi maritim Indonesia adalah ...',
      options: ['Industri transportasi laut, perikanan, dan wisata bahari', 'Pertanian gandum subtropis', 'Pertambangan es kutub', 'Hutan tundra'],
      correctIndex: 0,
      explanation: 'Sebagai negara kepulauan terbesar, Indonesia unggul pada sektor perikanan, pelayaran, dan wisata bahari.',
    },
    {
      id: 'ips-12',
      grades: [9],
      difficulty: 4,
      topic: 'Sejarah Kemerdekaan',
      question: 'Tujuan para pemuda membawa Soekarno dan Hatta ke Rengasdengklok pada 16 Agustus 1945 adalah ...',
      options: [
        'Menunggu persetujuan Jepang',
        'Menjauhkan keduanya dari pengaruh Jepang agar segera memproklamasikan kemerdekaan',
        'Memindahkan ibu kota negara',
        'Menyusun naskah UUD 1945',
      ],
      correctIndex: 1,
      explanation: 'Golongan muda ingin proklamasi dilakukan secepatnya atas kekuatan bangsa sendiri tanpa campur tangan Jepang.',
    },
  ],

  bahasa_indonesia: [
    {
      id: 'bindo-1',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Sinonim',
      question: 'Persamaan kata (sinonim) dari kata "gigih" adalah ...',
      options: ['Malas', 'Tekun dan ulet', 'Ragu-ragu', 'Cepat menyerah'],
      correctIndex: 1,
      explanation: 'Gigih berarti tetap teguh pada pendirian dan bersemangat ulet dalam berusaha.',
    },
    {
      id: 'bindo-2',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Antonim',
      question: 'Lawan kata (antonim) dari kata "hemat" adalah ...',
      options: ['Cermat', 'Boros', 'Sederhana', 'Teliti'],
      correctIndex: 1,
      explanation: 'Boros adalah kebalikan dari hemat dalam menggunakan uang atau sumber daya.',
    },
    {
      id: 'bindo-3',
      grades: [4, 5, 6],
      difficulty: 2,
      topic: 'Pantun',
      question: 'Baris ketiga dan keempat dalam sebuah pantun disebut ...',
      options: ['Sampiran', 'Isi', 'Judul', 'Rima'],
      correctIndex: 1,
      explanation: 'Pantun terdiri dari 4 baris bersajak a-b-a-b: baris 1–2 sampiran, baris 3–4 adalah isi/pesan.',
    },
    {
      id: 'bindo-4',
      grades: [4, 5, 6, 7],
      difficulty: 2,
      topic: 'Majas',
      question: 'Kalimat "Angin malam berbisik lembut di telingaku" menggunakan majas ...',
      options: ['Hiperbola', 'Personifikasi', 'Metafora', 'Ironi'],
      correctIndex: 1,
      explanation: 'Personifikasi mengumpamakan benda mati (angin) seolah-olah bisa berbuat seperti manusia (berbisik).',
    },
    {
      id: 'bindo-5',
      grades: [5, 6, 7, 8, 9],
      difficulty: 2,
      topic: 'Kata Baku',
      question: 'Manakah penulisan kata baku yang benar sesuai KBBI?',
      options: ['Apotik', 'Resiko', 'Praktik', 'Aktifitas'],
      correctIndex: 2,
      explanation: 'Bentuk baku yang tepat adalah praktik (bukan praktek), apotek, risiko, dan aktivitas.',
    },
    {
      id: 'bindo-6',
      grades: [4, 5, 6, 7],
      difficulty: 2,
      topic: 'Kalimat Utama',
      question: 'Paragraf yang kalimat utamanya terletak di awal paragraf disebut paragraf ...',
      options: ['Induktif', 'Deduktif', 'Campuran', 'Naratif'],
      correctIndex: 1,
      explanation: 'Deduktif berarti gagasan utama berada di awal, diikuti kalimat-kalimat penjelas.',
    },
    {
      id: 'bindo-7',
      grades: [7, 8, 9],
      difficulty: 2,
      topic: 'Teks Berita',
      question: 'Unsur berita ADIKSIMBA (5W+1H) meliputi Apa, Di mana, Kapan, Siapa, Mengapa, dan ...',
      options: ['Berapa', 'Bagaimana', 'Bilamana', 'Bukti'],
      correctIndex: 1,
      explanation: 'Huruf BA pada ADIKSIMBA adalah Bagaimana (How), menjelaskan proses terjadinya peristiwa.',
    },
    {
      id: 'bindo-8',
      grades: [7, 8, 9],
      difficulty: 3,
      topic: 'Teks Persuasi',
      question: 'Tujuan utama dari teks persuasi adalah ...',
      options: [
        'Menceritakan kisah fantasi masa lampau',
        'Mengajak atau memengaruhi pembaca agar mengikuti saran penulis',
        'Menjelaskan langkah-langkah resep masakan',
        'Menggambarkan bentuk fisik suatu objek',
      ],
      correctIndex: 1,
      explanation: 'Teks persuasi berisi ajakan halus yang didukung argumen dan fakta agar pembaca terdorong bertindak.',
    },
    {
      id: 'bindo-9',
      grades: [6, 7, 8, 9],
      difficulty: 3,
      topic: 'Kalimat Efektif',
      question: 'Manakah kalimat berikut yang paling efektif (tidak boros kata)?',
      options: [
        'Para siswa-siswa sedang belajar di perpustakaan.',
        'Semua murid-murid berkumpul di lapangan.',
        'Para siswa sedang belajar di perpustakaan.',
        'Dia sangat rajin sekali membaca buku.',
      ],
      correctIndex: 2,
      explanation: 'Kata "para" sudah bermakna jamak sehingga tidak perlu mengulang kata "siswa-siswa".',
    },
    {
      id: 'bindo-10',
      grades: [5, 6, 7, 8, 9],
      difficulty: 3,
      topic: 'Imbuhan',
      question: 'Kata dasar "sapu" jika mendapat awalan me- akan luluh menjadi ...',
      options: ['Mensapu', 'Menyapu', 'Mesapu', 'Mengsapu'],
      correctIndex: 1,
      explanation: 'Hukum K-T-S-P: huruf awal s pada "sapu" luluh menjadi meny- saat bertemu awalan me-.',
    },
    {
      id: 'bindo-11',
      grades: [8, 9],
      difficulty: 3,
      topic: 'Struktur Teks',
      question: 'Bagian teks laporan percobaan yang memuat ringkasan hasil akhir pembuktian hipotesis disebut ...',
      options: ['Alat dan Bahan', 'Langkah Kerja', 'Simpulan', 'Orientasi'],
      correctIndex: 2,
      explanation: 'Simpulan merangkum temuan utama percobaan secara ringkas dan objektif.',
    },
    {
      id: 'bindo-12',
      grades: [4, 5, 6, 7, 8, 9],
      difficulty: 4,
      topic: 'Ejaan PUEBI/EYD',
      question: 'Penggunaan kata depan "di" yang TEPAT terdapat pada kalimat ...',
      options: [
        'Buku itu di baca oleh Raka.',
        'Kami berlibur dipantai bersama keluarga.',
        'Rina menyimpan tasnya di atas meja.',
        'Surat tersebut di tulis dengan rapi.',
      ],
      correctIndex: 2,
      explanation: 'Kata depan "di" penunjuk tempat ditulis terpisah ("di atas"), sedangkan awalan kata kerja disambung ("dibaca", "ditulis").',
    },
  ],

  pancasila: [
    {
      id: 'pkn-1',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Lambang Pancasila',
      question: 'Lambang sila ketiga Pancasila "Persatuan Indonesia" adalah ...',
      options: ['Bintang emas', 'Rantai baja', 'Pohon beringin', 'Kepala banteng'],
      correctIndex: 2,
      explanation: 'Pohon beringin melambangkan tempat berteduh dan persatuan seluruh rakyat Indonesia.',
    },
    {
      id: 'pkn-2',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Semboyan Negara',
      question: 'Arti dari semboyan negara Indonesia "Bhinneka Tunggal Ika" adalah ...',
      options: [
        'Bersatu kita teguh',
        'Berbeda-beda tetapi tetap satu jua',
        'Satu nusa satu bangsa',
        'Maju tak gentar',
      ],
      correctIndex: 1,
      explanation: 'Meskipun terdiri atas beragam suku, agama, dan budaya, bangsa Indonesia tetap satu kesatuan.',
    },
    {
      id: 'pkn-3',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Pengamalan Sila',
      question: 'Menghormati teman yang sedang beribadah sesuai agamanya merupakan pengamalan Pancasila sila ke- ...',
      options: ['Satu', 'Dua', 'Tiga', 'Lima'],
      correctIndex: 0,
      explanation: 'Sila pertama "Ketuhanan Yang Maha Esa" mengajarkan toleransi dan kebebasan beribadah.',
    },
    {
      id: 'pkn-4',
      grades: [4, 5, 6],
      difficulty: 2,
      topic: 'Musyawarah',
      question: 'Memilih ketua kelas melalui diskusi bersama dengan menghargai pendapat semua teman sesuai dengan sila ke- ...',
      options: ['Dua', 'Tiga', 'Empat', 'Lima'],
      correctIndex: 2,
      explanation: 'Sila keempat (Kepala Banteng) menekankan musyawarah untuk mencapai mufakat.',
    },
    {
      id: 'pkn-5',
      grades: [4, 5, 6],
      difficulty: 2,
      topic: 'Hak & Kewajiban',
      question: 'Manakah yang merupakan contoh KEWAJIBAN siswa di sekolah?',
      options: [
        'Mendapatkan nilai ulangan',
        'Menggunakan perpustakaan sekolah',
        'Menaati tata tertib dan menjaga kebersihan kelas',
        'Memperoleh bimbingan guru',
      ],
      correctIndex: 2,
      explanation: 'Kewajiban adalah sesuatu yang harus dilaksanakan dengan penuh tanggung jawab, seperti menaati tata tertib.',
    },
    {
      id: 'pkn-6',
      grades: [5, 6],
      difficulty: 2,
      topic: 'Gotong Royong',
      question: 'Manfaat utama budaya gotong royong di lingkungan masyarakat adalah ...',
      options: [
        'Pekerjaan berat menjadi ringan dan mempererat persaudaraan',
        'Menimbulkan persaingan antarwarga',
        'Membuat pekerjaan selesai lebih lama',
        'Hanya menguntungkan satu orang saja',
      ],
      correctIndex: 0,
      explanation: 'Gotong royong membangun rasa kebersamaan, solidaritas, dan meringankan pekerjaan bersama.',
    },
    {
      id: 'pkn-7',
      grades: [5, 6],
      difficulty: 3,
      topic: 'Lambang Sila Kelima',
      question: 'Padi dan kapas pada perisai Garuda Pancasila melambangkan ...',
      options: ['Keberanian dan kekuatan', 'Pangan dan sandang (kesejahteraan sosial)', 'Persatuan budaya', 'Kebijaksanaan pemimpin'],
      correctIndex: 1,
      explanation: 'Padi (pangan) dan kapas (sandang) adalah kebutuhan pokok yang melambangkan keadilan sosial bagi seluruh rakyat.',
    },
    {
      id: 'pkn-8',
      grades: [5, 6],
      difficulty: 3,
      topic: 'Norma Masyarakat',
      question: 'Aturan yang bersumber dari pemerintah dan bersifat tegas serta memaksa disebut norma ...',
      options: ['Norma kesopanan', 'Norma kesusilaan', 'Norma hukum', 'Norma adat'],
      correctIndex: 2,
      explanation: 'Norma hukum dibuat oleh lembaga berwenang dan memiliki sanksi tegas yang mengikat semua warga.',
    },
    {
      id: 'pkn-9',
      grades: [4, 5, 6],
      difficulty: 3,
      topic: 'Hari Lahir Pancasila',
      question: 'Hari Lahir Pancasila diperingati setiap tanggal ...',
      options: ['1 Juni', '17 Agustus', '1 Oktober', '28 Oktober'],
      correctIndex: 0,
      explanation: 'Pada 1 Juni 1945, Ir. Soekarno menyampaikan gagasan dasar negara Pancasila dalam sidang BPUPKI.',
    },
    {
      id: 'pkn-10',
      grades: [6],
      difficulty: 4,
      topic: 'Keputusan Bersama',
      question: 'Apabila dalam musyawarah tidak tercapai kata mufakat, cara demokratis berikutnya untuk mengambil keputusan adalah ...',
      options: ['Memaksakan kehendak ketua', 'Pemungutan suara terbanyak (voting)', 'Membubarkan rapat selamanya', 'Mengundi tanpa diskusi'],
      correctIndex: 1,
      explanation: 'Voting dilakukan secara adil bila musyawarah mufakat belum tercapai, dan hasilnya wajib dihormati bersama.',
    },
  ],

  bahasa_inggris: [
    {
      id: 'eng-1',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Daily Vocabulary',
      question: 'What is the English word for "Perpustakaan"?',
      options: ['Laboratory', 'Library', 'Canteen', 'Classroom'],
      correctIndex: 1,
      explanation: '"Library" artinya perpustakaan, tempat membaca dan meminjam buku.',
    },
    {
      id: 'eng-2',
      grades: [4, 5, 6, 7],
      difficulty: 1,
      topic: 'Simple Present',
      question: 'She ___ to school by bicycle every morning.',
      options: ['go', 'goes', 'going', 'went'],
      correctIndex: 1,
      explanation: 'Untuk subjek tunggal orang ketiga (He/She/It) pada Simple Present, kata kerja "go" menjadi "goes".',
    },
    {
      id: 'eng-3',
      grades: [4, 5, 6],
      difficulty: 1,
      topic: 'Telling Time',
      question: '"It is half past seven" means ...',
      options: ['06:30', '07:15', '07:30', '07:45'],
      correctIndex: 2,
      explanation: '"Half past seven" berarti lewat 30 menit dari pukul 7, yaitu 07:30.',
    },
    {
      id: 'eng-4',
      grades: [4, 5, 6, 7],
      difficulty: 2,
      topic: 'Pronouns & To Be',
      question: 'My friends and I ___ ready for the adventure.',
      options: ['is', 'am', 'are', 'was'],
      correctIndex: 2,
      explanation: '"My friends and I" adalah subjek jamak (We), sehingga menggunakan to be "are".',
    },
    {
      id: 'eng-5',
      grades: [5, 6, 7, 8],
      difficulty: 2,
      topic: 'Simple Past Tense',
      question: 'Yesterday, Budi ___ a great book about Indonesian islands.',
      options: ['reads', 'readed', 'read', 'reading'],
      correctIndex: 2,
      explanation: 'Bentuk lampau (Verb-2) dari "read" tetap ditulis "read" (dibaca "red").',
    },
    {
      id: 'eng-6',
      grades: [6, 7, 8],
      difficulty: 2,
      topic: 'Degrees of Comparison',
      question: 'Mount Semeru is ___ than Mount Bromo.',
      options: ['high', 'higher', 'highest', 'more high'],
      correctIndex: 1,
      explanation: 'Perbandingan dua hal (comparative) dengan kata sifat pendek menambahkan -er: "higher than".',
    },
    {
      id: 'eng-7',
      grades: [7, 8, 9],
      difficulty: 2,
      topic: 'Present Continuous',
      question: 'Look! The students ___ a science experiment right now.',
      options: ['do', 'are doing', 'did', 'have done'],
      correctIndex: 1,
      explanation: 'Keterangan waktu "Look!" dan "right now" menandakan Present Continuous (are + V-ing).',
    },
    {
      id: 'eng-8',
      grades: [7, 8, 9],
      difficulty: 3,
      topic: 'Text Genres',
      question: 'What is the main social function of a Narrative Text (such as folklore or fairy tales)?',
      options: [
        'To entertain or amuse the readers',
        'To describe how to make something step by step',
        'To announce a school meeting',
        'To report scientific facts objectively',
      ],
      correctIndex: 0,
      explanation: 'Narrative text bertujuan menghibur pembaca dan biasanya mengandung pesan moral.',
    },
    {
      id: 'eng-9',
      grades: [8, 9],
      difficulty: 3,
      topic: 'Passive Voice',
      question: 'Change into Passive Voice: "The chef cooks fried rice."',
      options: [
        'Fried rice is cooked by the chef.',
        'Fried rice was cooking by the chef.',
        'Fried rice cooked the chef.',
        'Fried rice are cooked by the chef.',
      ],
      correctIndex: 0,
      explanation: 'Simple Present Passive menggunakan pola: is/am/are + Verb-3 → "Fried rice is cooked by the chef."',
    },
    {
      id: 'eng-10',
      grades: [8, 9],
      difficulty: 3,
      topic: 'Conjunctions',
      question: 'We kept studying hard ___ the exam was challenging.',
      options: ['because', 'although', 'so that', 'therefore'],
      correctIndex: 1,
      explanation: '"Although" (meskipun) menghubungkan dua klausa yang berlawanan makna.',
    },
    {
      id: 'eng-11',
      grades: [9],
      difficulty: 4,
      topic: 'Conditional Sentence',
      question: 'If you study consistently, you ___ great results.',
      options: ['will achieve', 'achieved', 'would achieved', 'achieving'],
      correctIndex: 0,
      explanation: 'Conditional Type 1: If + Simple Present, Subject + will + Verb-1.',
    },
    {
      id: 'eng-12',
      grades: [4, 5, 6, 7, 8, 9],
      difficulty: 3,
      topic: 'Vocabulary',
      question: 'Which word is a synonym for "brave"?',
      options: ['Scared', 'Courageous', 'Quiet', 'Lazy'],
      correctIndex: 1,
      explanation: '"Courageous" sama artinya dengan "brave", yaitu berani.',
    },
  ],

  informatika: [
    {
      id: 'inf-1',
      grades: [7, 8, 9],
      difficulty: 1,
      topic: 'Berpikir Komputasional',
      question: 'Memecah masalah besar dan kompleks menjadi bagian-bagian kecil agar lebih mudah diselesaikan disebut ...',
      options: ['Abstraksi', 'Dekomposisi', 'Pengenalan pola', 'Kompilasi'],
      correctIndex: 1,
      explanation: 'Dekomposisi adalah teknik memecah masalah besar menjadi sub-masalah kecil yang terkelola.',
    },
    {
      id: 'inf-2',
      grades: [7, 8, 9],
      difficulty: 1,
      topic: 'Perangkat Keras',
      question: 'Komponen komputer yang berfungsi sebagai otak pemroses seluruh instruksi adalah ...',
      options: ['Monitor', 'CPU (Processor)', 'Keyboard', 'Printer'],
      correctIndex: 1,
      explanation: 'CPU (Central Processing Unit) mengeksekusi perhitungan aritmetika, logika, dan kontrol instruksi.',
    },
    {
      id: 'inf-3',
      grades: [7, 8, 9],
      difficulty: 2,
      topic: 'Sistem Bilangan Biner',
      question: 'Berapakah nilai desimal dari bilangan biner 1010₂?',
      options: ['8', '10', '12', '14'],
      correctIndex: 1,
      explanation: '1010₂ = (1×8) + (0×4) + (1×2) + (0×1) = 8 + 2 = 10.',
    },
    {
      id: 'inf-4',
      grades: [7, 8, 9],
      difficulty: 2,
      topic: 'Sistem Bilangan Biner',
      question: 'Bilangan desimal 13 jika diubah ke dalam bilangan biner adalah ...',
      options: ['1100₂', '1101₂', '1011₂', '1110₂'],
      correctIndex: 1,
      explanation: '8 + 4 + 0 + 1 = 13 → 1101₂.',
    },
    {
      id: 'inf-5',
      grades: [7, 8],
      difficulty: 2,
      topic: 'Algoritma & Flowchart',
      question: 'Dalam diagram alir (flowchart), simbol belah ketupat (diamond) digunakan untuk menyatakan ...',
      options: ['Mulai atau Selesai', 'Proses perhitungan', 'Keputusan / percabangan (if-else)', 'Input dan Output'],
      correctIndex: 2,
      explanation: 'Simbol belah ketupat menandakan kondisi logika (Ya/Tidak) untuk menentukan alur berikutnya.',
    },
    {
      id: 'inf-6',
      grades: [8, 9],
      difficulty: 2,
      topic: 'Struktur Data',
      question: 'Struktur data tumpukan (Stack) bekerja menggunakan prinsip ...',
      options: ['FIFO (First In First Out)', 'LIFO (Last In First Out)', 'Random Access', 'Sorting Tree'],
      correctIndex: 1,
      explanation: 'Pada Stack, data yang terakhir masuk adalah yang pertama keluar (Last In First Out), seperti tumpukan piring.',
    },
    {
      id: 'inf-7',
      grades: [8, 9],
      difficulty: 3,
      topic: 'Jaringan Komputer',
      question: 'Protokol yang digunakan untuk mengamankan pertukaran data terenkripsi pada situs web adalah ...',
      options: ['HTTP', 'HTTPS', 'FTP', 'HTML'],
      correctIndex: 1,
      explanation: 'HTTPS (Hypertext Transfer Protocol Secure) menambahkan lapisan enkripsi TLS/SSL agar data aman.',
    },
    {
      id: 'inf-8',
      grades: [7, 8, 9],
      difficulty: 2,
      topic: 'Keamanan Siber',
      question: 'Upaya penipuan digital dengan menyamar sebagai lembaga resmi untuk mencuri kata sandi atau OTP disebut ...',
      options: ['Debugging', 'Phishing', 'Rendering', 'Caching'],
      correctIndex: 1,
      explanation: 'Phishing memancing korban mengklik tautan palsu atau membagikan data rahasia.',
    },
    {
      id: 'inf-9',
      grades: [8, 9],
      difficulty: 3,
      topic: 'Logika Boolean',
      question: 'Hasil dari operasi logika (TRUE AND FALSE) OR TRUE adalah ...',
      options: ['TRUE', 'FALSE', 'NULL', 'ERROR'],
      correctIndex: 0,
      explanation: '(TRUE AND FALSE) bernilai FALSE. Kemudian FALSE OR TRUE menghasilkan TRUE.',
    },
    {
      id: 'inf-10',
      grades: [9],
      difficulty: 3,
      topic: 'Struktur Data',
      question: 'Struktur data yang paling cocok memodelkan rute peta antar-pulau dengan simpul (node) dan sisi (edge) adalah ...',
      options: ['Graph (Graf)', 'Array 1D', 'Boolean', 'Integer'],
      correctIndex: 0,
      explanation: 'Graf merepresentasikan hubungan titik (pulau/kota) dan lintasan penghubungnya secara efisien.',
    },
    {
      id: 'inf-11',
      grades: [8, 9],
      difficulty: 4,
      topic: 'Kompleksitas & Pencarian',
      question: 'Untuk mencari angka pada daftar yang SUDAH terurut dengan jauh lebih cepat daripada mengecek satu per satu, digunakan metode ...',
      options: ['Linear Search', 'Binary Search', 'Random Search', 'Bubble Copy'],
      correctIndex: 1,
      explanation: 'Binary Search membagi ruang pencarian menjadi dua di setiap langkah sehingga sangat cepat.',
    },
    {
      id: 'inf-12',
      grades: [7, 8, 9],
      difficulty: 3,
      topic: 'Penyimpanan Data',
      question: 'Berapa bit yang terdapat dalam 1 Byte?',
      options: ['4 bit', '8 bit', '16 bit', '1024 bit'],
      correctIndex: 1,
      explanation: '1 Byte terdiri atas 8 bit (binary digits).',
    },
  ],
};

// Bank soal bawaan = soal inti di atas + soal tambahan per mapel (src/data/soalTambahan/*).
const QUESTION_BANK: Record<SubjectId, TaggedQuestion[]> = {
  ...BASE_QUESTION_BANK,
  matematika: [...BASE_QUESTION_BANK.matematika, ...SOAL_TAMBAHAN_MATEMATIKA],
  ipas: [...BASE_QUESTION_BANK.ipas, ...SOAL_TAMBAHAN_IPAS],
  ipa: [...BASE_QUESTION_BANK.ipa, ...SOAL_TAMBAHAN_IPA],
  ips: [...BASE_QUESTION_BANK.ips, ...SOAL_TAMBAHAN_IPS],
  bahasa_indonesia: [...BASE_QUESTION_BANK.bahasa_indonesia, ...SOAL_TAMBAHAN_BAHASA_INDONESIA],
  pancasila: [...BASE_QUESTION_BANK.pancasila, ...SOAL_TAMBAHAN_PANCASILA],
  bahasa_inggris: [...BASE_QUESTION_BANK.bahasa_inggris, ...SOAL_TAMBAHAN_BAHASA_INGGRIS],
  informatika: [...BASE_QUESTION_BANK.informatika, ...SOAL_TAMBAHAN_INFORMATIKA],
};

// ============================================================================
// DYNAMIC MATH & LOGIC GENERATOR (ENSURES FRESH QUESTIONS ACROSS ALL 20 LEVELS)
// ============================================================================

function buildPlausibleFallbackDistractor(correct: string, existing: Set<string>, attempt: number): string {
  // Handle pair answers like "3 dan 5" or "-2 dan 4"
  const pairMatch = correct.match(/^(-?\d+)\s+dan\s+(-?\d+)$/);
  if (pairMatch) {
    const a = Number(pairMatch[1]);
    const b = Number(pairMatch[2]);
    const offsets: Array<[number, number]> = [
      [0, 1],
      [1, 0],
      [-1, 1],
      [1, -1],
      [0, -1],
      [2, 1],
      [-1, -1],
      [2, 0],
      [0, 2],
    ];
    for (let k = 0; k < offsets.length; k++) {
      const [da, db] = offsets[(attempt + k) % offsets.length];
      const na = a + da;
      const nb = b + db;
      const candidate = `${na} dan ${nb}`;
      if (!existing.has(candidate)) return candidate;
    }
  }

  // Handle numeric answers with optional prefix/unit (e.g., "5 cm", "300 cm³", "Rp40.000", "-12")
  const unitMatch = correct.match(/^([^\d-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (unitMatch) {
    const prefix = unitMatch[1];
    const rawNum = unitMatch[2];
    const suffix = unitMatch[3];
    const usesThousandDots = /^\d{1,3}(?:\.\d{3})+$/.test(rawNum);
    const num = usesThousandDots ? Number(rawNum.replace(/\./g, '')) : Number(rawNum);

    if (Number.isFinite(num)) {
      const step = Math.abs(num) >= 1000 ? 100 : Math.abs(num) >= 100 ? 10 : Math.abs(num) >= 20 ? 2 : 1;
      const deltas = [1, -1, 2, -2, 3, -3, 4, 5, 6, 8, 10, 12];
      const keepPositive = num > 0 && suffix.trim().length > 0;

      for (let k = 0; k < deltas.length; k++) {
        const delta = deltas[(attempt + k) % deltas.length] * step;
        const val = num + delta;
        if (keepPositive && val <= 0) continue;
        const formatted = usesThousandDots ? val.toLocaleString('id-ID') : `${val}`;
        const candidate = `${prefix}${formatted}${suffix}`;
        if (!existing.has(candidate)) return candidate;
      }

      let extra = Math.abs(num) + step * (attempt + 4);
      while (existing.has(`${prefix}${usesThousandDots ? extra.toLocaleString('id-ID') : extra}${suffix}`)) {
        extra += step;
      }
      return `${prefix}${usesThousandDots ? extra.toLocaleString('id-ID') : extra}${suffix}`;
    }
  }

  // Final safe fallback without ever appending '*'
  let n = attempt + 2;
  while (existing.has(`${n}`)) {
    n += 1;
  }
  return `${n}`;
}

export function shuffleWithCorrect(
  correct: string,
  distractors: string[],
  rng: () => number = Math.random
): { options: [string, string, string, string]; correctIndex: number } {
  const cleanCorrect = correct.trim();
  const used = new Set<string>([cleanCorrect]);
  const uniqueDistractors: string[] = [];

  for (const d of distractors) {
    const cleaned = d.trim();
    if (cleaned.length > 0 && !used.has(cleaned)) {
      used.add(cleaned);
      uniqueDistractors.push(cleaned);
      if (uniqueDistractors.length === 3) break;
    }
  }

  let fallbackAttempt = 0;
  while (uniqueDistractors.length < 3) {
    const candidate = buildPlausibleFallbackDistractor(cleanCorrect, used, fallbackAttempt);
    fallbackAttempt += 1;
    if (!used.has(candidate)) {
      used.add(candidate);
      uniqueDistractors.push(candidate);
    }
  }

  const tagged = [
    { text: cleanCorrect, isCorrect: true },
    ...uniqueDistractors.map((text) => ({ text, isCorrect: false })),
  ];
  const shuffled = fisherYatesShuffle(tagged, rng);
  return {
    options: shuffled.map((item) => item.text) as [string, string, string, string],
    correctIndex: shuffled.findIndex((item) => item.isCorrect),
  };
}

function randInt(min: number, max: number, rng: () => number = Math.random): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function generateDynamicMathQuestion(
  grade: GradeLevel,
  difficulty: 1 | 2 | 3 | 4,
  seedIndex: number,
  rng: () => number = Math.random
): QuestionItem {
  const id = `dyn-mtk-${grade}-${difficulty}-${Date.now()}-${seedIndex}`;

  if (grade === 4) {
    if (difficulty === 1) {
      const a = randInt(12, 24, rng);
      const b = randInt(3, 6, rng);
      const ans = a * b;
      const { options, correctIndex } = shuffleWithCorrect(
        `${ans}`,
        [`${ans + b}`, `${ans - b}`, `${ans + 10}`, `${ans - 6}`],
        rng
      );
      return {
        id,
        topic: 'Perkalian Bilangan',
        difficulty,
        question: `Hasil dari ${a} × ${b} adalah ...`,
        options,
        correctIndex,
        explanation: `${a} dikalikan ${b} sama dengan ${ans}.`,
      };
    }
    if (difficulty === 2) {
      const a = randInt(22, 48, rng);
      const b = randInt(4, 9, rng);
      const ans = a * b;
      const { options, correctIndex } = shuffleWithCorrect(
        `${ans}`,
        [`${ans + b}`, `${ans - a}`, `${ans + 10}`, `${ans - b}`],
        rng
      );
      return {
        id,
        topic: 'Perkalian Bilangan',
        difficulty,
        question: `Hasil dari ${a} × ${b} adalah ...`,
        options,
        correctIndex,
        explanation: `${a} × ${b} = ${ans}.`,
      };
    }
    if (difficulty === 3) {
      const a = randInt(12, 25, rng);
      const b = randInt(4, 8, rng);
      const c = randInt(15, 45, rng);
      const ans = a * b + c;
      const { options, correctIndex } = shuffleWithCorrect(
        `${ans}`,
        [`${(a + c) * b}`, `${ans + 10}`, `${ans - b}`, `${ans + b}`],
        rng
      );
      return {
        id,
        topic: 'Operasi Hitung Campuran',
        difficulty,
        question: `Hasil dari ${c} + ${a} × ${b} adalah ...`,
        options,
        correctIndex,
        explanation: `Kerjakan perkalian dahulu: ${a} × ${b} = ${a * b}, lalu ditambah ${c} hasilnya ${ans}.`,
      };
    }
    // difficulty === 4
    const a = randInt(14, 28, rng);
    const b = randInt(12, 19, rng);
    const ans = a * b;
    const { options, correctIndex } = shuffleWithCorrect(
      `${ans}`,
      [`${ans + a}`, `${ans - b}`, `${ans + 12}`, `${ans - 10}`],
      rng
    );
    return {
      id,
      topic: 'Perkalian Dua Angka',
      difficulty,
      question: `Hasil dari ${a} × ${b} adalah ...`,
      options,
      correctIndex,
      explanation: `Uraikan ${a} × ${b} = (${a} × 10) + (${a} × ${b - 10}) = ${a * 10} + ${a * (b - 10)} = ${ans}.`,
    };
  }

  if (grade === 5) {
    if (difficulty === 1) {
      const p = randInt(4, 8, rng);
      const l = randInt(3, 6, rng);
      const t = randInt(2, 5, rng);
      const vol = p * l * t;
      const { options, correctIndex } = shuffleWithCorrect(
        `${vol} cm³`,
        [`${vol + p * l} cm³`, `${Math.max(12, vol - l * t)} cm³`, `${(p + l + t) * 4} cm³`, `${vol + 12} cm³`],
        rng
      );
      return {
        id,
        topic: 'Volume Balok',
        difficulty,
        question: `Sebuah kotak berbentuk balok memiliki panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm. Berapakah volumenya?`,
        options,
        correctIndex,
        explanation: `Volume balok = p × l × t = ${p} × ${l} × ${t} = ${vol} cm³.`,
      };
    }
    if (difficulty === 2) {
      const p = randInt(9, 15, rng);
      const l = randInt(6, 10, rng);
      const t = randInt(4, 8, rng);
      const vol = p * l * t;
      const { options, correctIndex } = shuffleWithCorrect(
        `${vol} cm³`,
        [`${vol + p * l} cm³`, `${Math.max(20, vol - l * t)} cm³`, `${vol + 24} cm³`, `${vol - 18} cm³`],
        rng
      );
      return {
        id,
        topic: 'Volume Balok',
        difficulty,
        question: `Sebuah peti berbentuk balok berukuran panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm. Berapakah volumenya?`,
        options,
        correctIndex,
        explanation: `Volume balok = ${p} × ${l} × ${t} = ${vol} cm³.`,
      };
    }
    if (difficulty === 3) {
      const p = randInt(8, 15, rng);
      const l = randInt(5, 10, rng);
      const t = randInt(4, 9, rng);
      const vol = p * l * t;
      const { options, correctIndex } = shuffleWithCorrect(
        `${t} cm`,
        [`${t + 2} cm`, `${Math.max(1, t - 1)} cm`, `${t + 3} cm`, `${t + 1} cm`],
        rng
      );
      return {
        id,
        topic: 'Mencari Tinggi Balok',
        difficulty,
        question: `Sebuah akuarium balok bervolume ${vol} cm³ dengan panjang ${p} cm dan lebar ${l} cm. Berapakah tingginya?`,
        options,
        correctIndex,
        explanation: `Tinggi = Volume ÷ (p × l) = ${vol} ÷ (${p} × ${l}) = ${vol} ÷ ${p * l} = ${t} cm.`,
      };
    }
    // difficulty === 4: Volume gabungan dua balok
    const p1 = randInt(8, 12, rng);
    const l1 = randInt(5, 8, rng);
    const t1 = randInt(4, 7, rng);
    const s2 = randInt(4, 6, rng);
    const v1 = p1 * l1 * t1;
    const v2 = s2 * s2 * s2;
    const total = v1 + v2;
    const { options, correctIndex } = shuffleWithCorrect(
      `${total} cm³`,
      [`${v1 - v2} cm³`, `${total + s2 * s2} cm³`, `${total - p1 * l1} cm³`, `${total + 36} cm³`],
      rng
    );
    return {
      id,
      topic: 'Volume Gabungan',
      difficulty,
      question: `Sebuah balok berukuran ${p1} cm × ${l1} cm × ${t1} cm digabung dengan kubus bersisi ${s2} cm. Jumlah volume keduanya adalah ...`,
      options,
      correctIndex,
      explanation: `Volume balok = ${v1} cm³ dan volume kubus = ${s2}³ = ${v2} cm³. Jumlahnya ${v1} + ${v2} = ${total} cm³.`,
    };
  }

  if (grade === 6) {
    if (difficulty === 1) {
      const speed = randInt(3, 6, rng) * 10;
      const hours = randInt(2, 4, rng);
      const dist = speed * hours;
      const { options, correctIndex } = shuffleWithCorrect(
        `${dist} km`,
        [`${dist + speed} km`, `${Math.max(20, dist - speed / 2)} km`, `${speed + hours} km`, `${dist + 20} km`],
        rng
      );
      return {
        id,
        topic: 'Jarak & Kecepatan',
        difficulty,
        question: `Kapal ekspedisi melaju dengan kecepatan ${speed} km/jam selama ${hours} jam. Berapa km jarak yang ditempuh?`,
        options,
        correctIndex,
        explanation: `Jarak = Kecepatan × Waktu = ${speed} × ${hours} = ${dist} km.`,
      };
    }
    if (difficulty === 2) {
      const speed = randInt(4, 8, rng) * 10 + 5;
      const hours = randInt(3, 6, rng);
      const dist = speed * hours;
      const { options, correctIndex } = shuffleWithCorrect(
        `${speed} km/jam`,
        [`${speed + 5} km/jam`, `${speed - 5} km/jam`, `${speed + 10} km/jam`, `${speed - 10} km/jam`],
        rng
      );
      return {
        id,
        topic: 'Kecepatan Rata-Rata',
        difficulty,
        question: `Sebuah bus menempuh jarak ${dist} km dalam waktu ${hours} jam. Kecepatan rata-rata bus tersebut adalah ...`,
        options,
        correctIndex,
        explanation: `Kecepatan = Jarak ÷ Waktu = ${dist} ÷ ${hours} = ${speed} km/jam.`,
      };
    }
    if (difficulty === 3) {
      const discountChoices = [10, 15, 20, 25, 30];
      const pct = discountChoices[randInt(0, discountChoices.length - 1, rng)];
      const baseThousands = randInt(4, 12, rng) * 20; // Rp80.000 .. Rp240.000
      const price = baseThousands * 1000;
      const discount = (price * pct) / 100;
      const finalPrice = price - discount;
      const fmt = (v: number) => `Rp${v.toLocaleString('id-ID')}`;
      const { options, correctIndex } = shuffleWithCorrect(
        fmt(finalPrice),
        [fmt(discount), fmt(finalPrice + 10000), fmt(Math.max(10000, finalPrice - 10000)), fmt(finalPrice + 5000)],
        rng
      );
      return {
        id,
        topic: 'Persentase & Diskon',
        difficulty,
        question: `Sebuah tas seharga ${fmt(price)} mendapat diskon ${pct}%. Harga yang harus dibayar adalah ...`,
        options,
        correctIndex,
        explanation: `Diskon = ${pct}% × ${fmt(price)} = ${fmt(discount)}. Harga bayar = ${fmt(price)} - ${fmt(discount)} = ${fmt(finalPrice)}.`,
      };
    }
    // difficulty === 4: Skala peta
    const scaleFactor = randInt(2, 8, rng); // 200.000 .. 800.000
    const scale = scaleFactor * 100000;
    const mapCm = randInt(4, 12, rng);
    const actualKm = mapCm * scaleFactor;
    const { options, correctIndex } = shuffleWithCorrect(
      `${actualKm} km`,
      [`${actualKm * 10} km`, `${Math.max(1, actualKm - scaleFactor)} km`, `${actualKm + scaleFactor} km`, `${mapCm + scaleFactor} km`],
      rng
    );
    return {
      id,
      topic: 'Skala Peta',
      difficulty,
      question: `Pada peta berskala 1 : ${scale.toLocaleString('id-ID')}, jarak dua kota adalah ${mapCm} cm. Jarak sebenarnya kedua kota itu adalah ...`,
      options,
      correctIndex,
      explanation: `Jarak sebenarnya = ${mapCm} × ${scale.toLocaleString('id-ID')} cm = ${(mapCm * scale).toLocaleString('id-ID')} cm = ${actualKm} km.`,
    };
  }

  if (grade === 7) {
    if (difficulty === 1) {
      const x = randInt(2, 9, rng);
      const coef = randInt(2, 5, rng);
      const add = randInt(3, 12, rng);
      const rhs = coef * x + add;
      const { options, correctIndex } = shuffleWithCorrect(`${x}`, [`${x + 1}`, `${x - 1}`, `${x + 2}`, `${x + 3}`], rng);
      return {
        id,
        topic: 'Aljabar PLSV',
        difficulty,
        question: `Tentukan nilai x yang memenuhi persamaan ${coef}x + ${add} = ${rhs}!`,
        options,
        correctIndex,
        explanation: `${coef}x = ${rhs} - ${add} = ${rhs - add}, maka x = ${rhs - add} ÷ ${coef} = ${x}.`,
      };
    }
    if (difficulty === 2) {
      const x = randInt(4, 12, rng);
      const coef = randInt(3, 8, rng);
      const sub = randInt(5, 19, rng);
      const rhs = coef * x - sub;
      const { options, correctIndex } = shuffleWithCorrect(`${x}`, [`${x + 1}`, `${x - 1}`, `${x + 2}`, `${x - 2}`], rng);
      return {
        id,
        topic: 'Aljabar PLSV',
        difficulty,
        question: `Nilai x yang memenuhi persamaan ${coef}x - ${sub} = ${rhs} adalah ...`,
        options,
        correctIndex,
        explanation: `${coef}x = ${rhs} + ${sub} = ${rhs + sub}, maka x = ${rhs + sub} ÷ ${coef} = ${x}.`,
      };
    }
    if (difficulty === 3) {
      const x = randInt(3, 11, rng);
      const c2 = randInt(2, 5, rng);
      const diff = randInt(2, 4, rng);
      const c1 = c2 + diff;
      const b1 = randInt(3, 12, rng);
      const b2 = diff * x + b1;
      const { options, correctIndex } = shuffleWithCorrect(`${x}`, [`${x + 1}`, `${x - 1}`, `${x + 2}`, `${x + 3}`], rng);
      return {
        id,
        topic: 'PLSV Dua Ruas',
        difficulty,
        question: `Tentukan nilai x yang memenuhi ${c1}x + ${b1} = ${c2}x + ${b2}!`,
        options,
        correctIndex,
        explanation: `(${c1} - ${c2})x = ${b2} - ${b1} → ${diff}x = ${b2 - b1}, sehingga x = ${x}.`,
      };
    }
    // difficulty === 4: PLSV tanda kurung dengan hasil bisa negatif atau positif
    const x = randInt(4, 12, rng);
    const a = randInt(2, 5, rng);
    const k = randInt(2, 6, rng);
    const add = randInt(4, 15, rng);
    const rhs = a * (x - k) + add;
    const { options, correctIndex } = shuffleWithCorrect(`${x}`, [`${x - 1}`, `${x + 1}`, `${x + 2}`, `${x - 2}`], rng);
    return {
      id,
      topic: 'PLSV Bertingkat',
      difficulty,
      question: `Nilai x yang memenuhi ${a}(x - ${k}) + ${add} = ${rhs} adalah ...`,
      options,
      correctIndex,
      explanation: `${a}(x - ${k}) = ${rhs} - ${add} = ${rhs - add}, maka x - ${k} = ${(rhs - add) / a}, sehingga x = ${x}.`,
    };
  }

  if (grade === 8) {
    if (difficulty === 1) {
      const triples: Array<[number, number, number]> = [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
      ];
      const [a, b, c] = triples[randInt(0, triples.length - 1, rng)];
      const { options, correctIndex } = shuffleWithCorrect(
        `${c} cm`,
        [`${c + 1} cm`, `${c + 2} cm`, `${c - 1} cm`, `${a + b} cm`, `${c + 3} cm`],
        rng
      );
      return {
        id,
        topic: 'Teorema Pythagoras',
        difficulty,
        question: `Segitiga siku-siku memiliki sisi penyiku ${a} cm dan ${b} cm. Berapa panjang sisi miringnya?`,
        options,
        correctIndex,
        explanation: `c = √(${a}² + ${b}²) = √(${a * a} + ${b * b}) = √${c * c} = ${c} cm.`,
      };
    }
    if (difficulty === 2) {
      const triples: Array<[number, number, number]> = [
        [9, 12, 15],
        [8, 15, 17],
        [7, 24, 25],
        [12, 16, 20],
      ];
      const [a, b, c] = triples[randInt(0, triples.length - 1, rng)];
      const { options, correctIndex } = shuffleWithCorrect(
        `${c} cm`,
        [`${c + 2} cm`, `${c - 2} cm`, `${c + 1} cm`, `${a + b - 2} cm`],
        rng
      );
      return {
        id,
        topic: 'Teorema Pythagoras',
        difficulty,
        question: `Segitiga siku-siku memiliki sisi penyiku ${a} cm dan ${b} cm. Panjang hipotenusanya adalah ...`,
        options,
        correctIndex,
        explanation: `c = √(${a}² + ${b}²) = √(${a * a} + ${b * b}) = √${c * c} = ${c} cm.`,
      };
    }
    if (difficulty === 3) {
      const triples: Array<[number, number, number]> = [
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
        [8, 15, 17],
        [7, 24, 25],
      ];
      const [a, b, c] = triples[randInt(0, triples.length - 1, rng)];
      const { options, correctIndex } = shuffleWithCorrect(
        `${b} cm`,
        [`${b + 2} cm`, `${Math.max(2, b - 2)} cm`, `${c - a} cm`, `${b + 1} cm`, `${b + 3} cm`],
        rng
      );
      return {
        id,
        topic: 'Pythagoras (Sisi Penyiku)',
        difficulty,
        question: `Segitiga siku-siku memiliki sisi miring ${c} cm dan salah satu sisi penyiku ${a} cm. Panjang sisi penyiku lainnya adalah ...`,
        options,
        correctIndex,
        explanation: `b = √(${c}² - ${a}²) = √(${c * c} - ${a * a}) = √${b * b} = ${b} cm.`,
      };
    }
    // difficulty === 4: SPLDV
    const x = randInt(5, 12, rng);
    const y = randInt(2, x - 1, rng);
    const sum = x + y;
    const diff = x - y;
    const prod = x * y;
    const { options, correctIndex } = shuffleWithCorrect(
      `${prod}`,
      [`${prod + x}`, `${Math.max(2, prod - y)}`, `${sum + diff}`, `${prod + 6}`],
      rng
    );
    return {
      id,
      topic: 'SPLDV',
      difficulty,
      question: `Diketahui x + y = ${sum} dan x - y = ${diff}. Nilai dari x × y adalah ...`,
      options,
      correctIndex,
      explanation: `Jumlahkan kedua persamaan: 2x = ${sum + diff} → x = ${x}, maka y = ${y}. Jadi x × y = ${prod}.`,
    };
  }

  // Grade 9: Persamaan Kuadrat & Perpangkatan (skala difficulty 1-4)
  if (difficulty === 1) {
    const r1 = randInt(1, 4, rng);
    const r2 = r1 + randInt(1, 3, rng);
    const bCoef = r1 + r2;
    const cCoef = r1 * r2;
    const { options, correctIndex } = shuffleWithCorrect(
      `${r1} dan ${r2}`,
      [`${r1} dan ${r2 + 1}`, `-${r1} dan -${r2}`, `${r1 + 1} dan ${r2 + 1}`, `${r1} dan -${r2}`],
      rng
    );
    return {
      id,
      topic: 'Persamaan Kuadrat',
      difficulty,
      question: `Akar-akar persamaan kuadrat x² - ${bCoef}x + ${cCoef} = 0 adalah ...`,
      options,
      correctIndex,
      explanation: `Cari dua bilangan berjumlah ${bCoef} dan hasil kalinya ${cCoef}, yaitu ${r1} dan ${r2}: (x - ${r1})(x - ${r2}) = 0.`,
    };
  }

  if (difficulty === 2) {
    const r1 = randInt(3, 7, rng);
    const r2 = r1 + randInt(2, 5, rng);
    const bCoef = r1 + r2;
    const cCoef = r1 * r2;
    const { options, correctIndex } = shuffleWithCorrect(
      `${r1} dan ${r2}`,
      [`-${r1} dan -${r2}`, `${r1 - 1} dan ${r2 + 1}`, `${r1} dan ${r2 + 2}`, `${r1 + 1} dan ${r2}`],
      rng
    );
    return {
      id,
      topic: 'Persamaan Kuadrat',
      difficulty,
      question: `Akar-akar persamaan kuadrat x² - ${bCoef}x + ${cCoef} = 0 adalah ...`,
      options,
      correctIndex,
      explanation: `Faktorkan menjadi (x - ${r1})(x - ${r2}) = 0, sehingga akar-akarnya ${r1} dan ${r2}.`,
    };
  }

  if (difficulty === 3) {
    // (x - pos)(x + neg) = x² + (neg - pos)x - pos*neg = 0 -> akar pos dan -neg
    const pos = randInt(2, 6, rng);
    const neg = pos + randInt(1, 4, rng);
    const mid = neg - pos; // > 0
    const constTerm = pos * neg;
    const { options, correctIndex } = shuffleWithCorrect(
      `${pos} dan -${neg}`,
      [`-${pos} dan ${neg}`, `${pos} dan ${neg}`, `-${pos} dan -${neg}`, `${pos + 1} dan -${neg}`],
      rng
    );
    return {
      id,
      topic: 'Persamaan Kuadrat',
      difficulty,
      question: `Akar-akar persamaan kuadrat x² + ${mid}x - ${constTerm} = 0 adalah ...`,
      options,
      correctIndex,
      explanation: `Faktorkan menjadi (x - ${pos})(x + ${neg}) = 0, sehingga x = ${pos} atau x = -${neg}.`,
    };
  }

  // difficulty === 4: Diskriminan persamaan kuadrat ax² + bx + c = 0
  const a = randInt(1, 3, rng);
  const b = randInt(4, 9, rng);
  const c = randInt(1, 5, rng);
  const disc = b * b - 4 * a * c;
  const { options, correctIndex } = shuffleWithCorrect(
    `${disc}`,
    [`${b * b + 4 * a * c}`, `${disc + 4 * a}`, `${disc - 4}`, `${b * 2 - 4 * a * c}`],
    rng
  );
  return {
    id,
    topic: 'Diskriminan Kuadrat',
    difficulty,
    question: `Nilai diskriminan (D = b² - 4ac) dari persamaan ${a === 1 ? '' : a}x² + ${b}x + ${c} = 0 adalah ...`,
    options,
    correctIndex,
    explanation: `D = ${b}² - 4(${a})(${c}) = ${b * b} - ${4 * a * c} = ${disc}.`,
  };
}

// ============================================================================
// SESSION QUESTION HISTORY (ANTI-REPEAT ACROSS BATTLES)
// ============================================================================

const recentlySeenByKey = new Map<string, string[]>();

export function resetBattleQuestionHistory(): void {
  recentlySeenByKey.clear();
}

export function getAllCurriculumQuestions(): Record<SubjectId, TaggedQuestion[]> {
  return QUESTION_BANK;
}

/**
 * Menggabungkan soal bawaan yang aktif (tidak dinonaktifkan) dengan soal tambahan
 * berstatus Disetujui dari Bank Soal server untuk satu mata pelajaran.
 */
export function getMergedQuestionsForSubject(subject: SubjectId): TaggedQuestion[] {
  const builtin = QUESTION_BANK[subject] ?? QUESTION_BANK.matematika;
  const activeBuiltin = builtin.filter((q) => !isBuiltinQuestionDisabled(q.id));
  const approvedExtra = getRuntimeApprovedQuestionsForSubject(subject);
  if (approvedExtra.length === 0) {
    return activeBuiltin;
  }

  const seenIds = new Set(activeBuiltin.map((q) => q.id));
  const merged: TaggedQuestion[] = [...activeBuiltin];
  for (const extra of approvedExtra) {
    if (!seenIds.has(extra.id)) {
      seenIds.add(extra.id);
      merged.push({
        id: extra.id,
        question: extra.question,
        options: [...extra.options] as [string, string, string, string],
        correctIndex: extra.correctIndex,
        explanation: extra.explanation,
        shortExample: extra.shortExample,
        difficulty: extra.difficulty,
        topic: extra.topic,
        grades: extra.grades,
      });
    }
  }
  return merged;
}

/**
 * Mencari soal aktif berdasarkan ID di gabungan soal bawaan dan Bank Soal Disetujui.
 */
export function getMergedQuestionById(id: string): TaggedQuestion | undefined {
  const extra = getRuntimeApprovedQuestionById(id);
  if (extra) {
    return {
      id: extra.id,
      question: extra.question,
      options: [...extra.options] as [string, string, string, string],
      correctIndex: extra.correctIndex,
      explanation: extra.explanation,
      shortExample: extra.shortExample,
      difficulty: extra.difficulty,
      topic: extra.topic,
      grades: extra.grades,
    };
  }
  if (isBuiltinQuestionDisabled(id)) return undefined;
  for (const list of Object.values(QUESTION_BANK)) {
    const found = list.find((q) => q.id === id);
    if (found) return found;
  }
  return undefined;
}

function getEligibleQuestionsForGrade(
  allForSubject: TaggedQuestion[],
  grade: GradeLevel
): { exactGrade: TaggedQuestion[]; lowerSameTier: TaggedQuestion[] } {
  const sameTierGrades: GradeLevel[] = grade <= 6 ? [4, 5, 6] : [7, 8, 9];
  const lowerGrades = sameTierGrades.filter((g) => g < grade);

  // Exact grade match: grade is explicitly supported
  const exactGrade = allForSubject.filter((q) => q.grades.includes(grade));

  // Strictly lower grades in the SAME tier ONLY — NEVER include higher-grade-only questions
  const lowerSameTier = allForSubject
    .filter(
      (q) =>
        !q.grades.includes(grade) &&
        q.grades.some((g) => lowerGrades.includes(g)) &&
        Math.min(...q.grades) < grade
    )
    .sort((a, b) => {
      // Prefer the closest lower grade first (e.g. Grade 6 -> Grade 5 before Grade 4)
      const maxLowerA = Math.max(...a.grades.filter((g) => lowerGrades.includes(g)));
      const maxLowerB = Math.max(...b.grades.filter((g) => lowerGrades.includes(g)));
      return maxLowerB - maxLowerA;
    });

  return { exactGrade, lowerSameTier };
}

function splitAndOrderByRecency(
  pool: TaggedQuestion[],
  seenOrder: string[],
  levelDifficulty: 1 | 2 | 3 | 4,
  rng: () => number
): { unseen: TaggedQuestion[]; seen: TaggedQuestion[] } {
  const seenSet = new Set(seenOrder);
  const unseen = pool
    .filter((q) => !seenSet.has(q.id))
    .map((q) => ({ q, score: Math.abs(q.difficulty - levelDifficulty) + rng() * 1.4 }))
    .sort((a, b) => a.score - b.score)
    .map((entry) => entry.q);

  // Seen questions ordered oldest-seen first with slight difficulty preference
  const seen = pool
    .filter((q) => seenSet.has(q.id))
    .sort((a, b) => {
      const idxA = seenOrder.indexOf(a.id);
      const idxB = seenOrder.indexOf(b.id);
      if (idxA !== idxB) return idxA - idxB;
      return Math.abs(a.difficulty - levelDifficulty) - Math.abs(b.difficulty - levelDifficulty);
    });

  return { unseen, seen };
}

/**
 * Build a balanced, shuffled battle deck of questions for a given grade, subject, and level.
 * - Never selects questions exclusively from a higher grade than the student's grade.
 * - Prioritizes unseen exact-grade questions, then unseen lower same-tier questions,
 *   and only repeats seen questions once all unseen eligible questions have been exhausted.
 * - Avoids duplicates within one battle while other eligible questions exist.
 * - Always shuffles answer options and updates correctIndex.
 */
export function buildBattleQuestions(
  grade: GradeLevel,
  subject: SubjectId,
  levelDifficulty: 1 | 2 | 3 | 4,
  count = 10,
  options?: { excludeIds?: Iterable<string>; rng?: () => number; recordHistory?: boolean }
): QuestionItem[] {
  const rng = options?.rng ?? Math.random;
  const recordHistory = options?.recordHistory ?? true;
  const mergedForSubject = getMergedQuestionsForSubject(subject);
  let { exactGrade, lowerSameTier } = getEligibleQuestionsForGrade(mergedForSubject, grade);
  // Safe fallback to built-in questions ONLY if all active questions were somehow disabled
  if (exactGrade.length === 0 && lowerSameTier.length === 0) {
    const fallbackBuiltin = QUESTION_BANK[subject] ?? QUESTION_BANK.matematika;
    ({ exactGrade, lowerSameTier } = getEligibleQuestionsForGrade(fallbackBuiltin, grade));
  }
  // Mapel ini belum punya soal sama sekali untuk jenjang ini (mis. Pancasila SMP saat bank soal
  // server gagal dimuat): pinjam soal mapel lain yang sejenjang agar deck pertarungan tidak kosong.
  if (exactGrade.length === 0 && lowerSameTier.length === 0) {
    const borrowOrder: SubjectId[] = ['ips', 'ipas', 'bahasa_indonesia', 'matematika'];
    const candidates = [
      ...borrowOrder.filter((id) => id !== subject && QUESTION_BANK[id]),
      ...(Object.keys(QUESTION_BANK) as SubjectId[]).filter((id) => id !== subject && !borrowOrder.includes(id)),
    ];
    for (const alt of candidates) {
      const pool = getEligibleQuestionsForGrade(getMergedQuestionsForSubject(alt), grade);
      if (pool.exactGrade.length > 0 || pool.lowerSameTier.length > 0) {
        ({ exactGrade, lowerSameTier } = pool);
        break;
      }
    }
  }
  const historyKey = `${grade}:${subject}`;
  const prevSeen = recentlySeenByKey.get(historyKey) ?? [];
  const externalExcluded = new Set<string>(options?.excludeIds ?? []);

  // Combine history order with any explicit excludeIds placed at the end (most recent)
  const combinedSeenOrder = [
    ...prevSeen.filter((id) => !externalExcluded.has(id)),
    ...Array.from(externalExcluded),
  ];

  // 4-tier priority:
  // 1) Unseen exact-grade -> 2) Unseen lower same-tier -> 3) Seen exact-grade (oldest first) -> 4) Seen lower same-tier (oldest first)
  const exactOrdered = splitAndOrderByRecency(exactGrade, combinedSeenOrder, levelDifficulty, rng);
  const lowerOrdered = splitAndOrderByRecency(lowerSameTier, combinedSeenOrder, levelDifficulty, rng);
  const orderedPool: TaggedQuestion[] = [
    ...exactOrdered.unseen,
    ...lowerOrdered.unseen,
    ...exactOrdered.seen,
    ...lowerOrdered.seen,
  ];

  const result: QuestionItem[] = [];
  const usedBaseIdsInBattle = new Set<string>();
  const usedQuestionTextsInBattle = new Set<string>();
  const newlyPickedBaseIds: string[] = [];
  let poolIndex = 0;

  const takeNextUniqueCurated = (): TaggedQuestion | null => {
    while (poolIndex < orderedPool.length) {
      const candidate = orderedPool[poolIndex++];
      if (!usedBaseIdsInBattle.has(candidate.id)) {
        usedBaseIdsInBattle.add(candidate.id);
        usedQuestionTextsInBattle.add(candidate.question);
        newlyPickedBaseIds.push(candidate.id);
        return candidate;
      }
    }
    return null;
  };

  const generateUniqueDynamicMath = (slotIndex: number): QuestionItem => {
    let q = generateDynamicMathQuestion(grade, levelDifficulty, slotIndex, rng);
    for (let retry = 0; retry < 12; retry++) {
      if (!usedQuestionTextsInBattle.has(q.question)) break;
      q = generateDynamicMathQuestion(grade, levelDifficulty, slotIndex * 100 + retry + 1, rng);
    }
    usedQuestionTextsInBattle.add(q.question);
    return q;
  };

  // Recycle pool only after EVERY eligible curated question has been used once in this battle
  let recycleOrder: TaggedQuestion[] = [];
  let recycleCursor = 0;

  for (let i = 0; i < count; i++) {
    if (subject === 'matematika' && i % 2 === 1) {
      result.push(generateUniqueDynamicMath(i));
      continue;
    }

    const nextCurated = takeNextUniqueCurated();
    if (nextCurated) {
      result.push(shuffleQuestionOptions(nextCurated, rng));
    } else if (subject === 'matematika') {
      result.push(generateUniqueDynamicMath(i));
    } else if (orderedPool.length > 0) {
      if (recycleCursor === 0 || recycleCursor >= recycleOrder.length) {
        recycleOrder = fisherYatesShuffle(orderedPool, rng);
        recycleCursor = 0;
      }
      const recycled = recycleOrder[recycleCursor++];
      result.push(shuffleQuestionOptions({ ...recycled, id: `${recycled.id}-r${i}` }, rng));
    }
  }

  // Update session history so subsequent battles prioritize questions not shown recently
  if (recordHistory && newlyPickedBaseIds.length > 0) {
    const updatedHistory = [
      ...prevSeen.filter((id) => !newlyPickedBaseIds.includes(id)),
      ...newlyPickedBaseIds,
    ];
    // Cap history size cleanly at total eligible pool size
    const maxHistory = Math.max(orderedPool.length, 1);
    recentlySeenByKey.set(historyKey, updatedHistory.slice(-maxHistory));
  }

  return result;
}

