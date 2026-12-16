import type { GradeLevel, SchoolTier, SubjectId } from '../types/game';

/**
 * Peta Kurikulum Odyssey Pelajar Nusantara
 *
 * Acuan: Capaian Pembelajaran (CP) berdasarkan Keputusan Kepala BSKAP
 * Nomor 046/H/KR/2025.
 * - Kelas 4: Fase B
 * - Kelas 5–6: Fase C
 * - Kelas 7–9: Fase D
 *
 * Catatan penting:
 * CP ditetapkan per fase, bukan per kelas. Pembagian topik ke tiap kelas pada
 * berkas ini merupakan usulan awal sehingga seluruh baris bawaan diberi status
 * "Perlu dicek guru" dan kolom teks CP resmi dikosongkan agar admin/guru dapat
 * menempelkan teks resmi sebelum menandai baris sebagai "Sudah dicek".
 */

export const ACUAN_CP_LABEL = 'Keputusan Kepala BSKAP Nomor 046/H/KR/2025';

export type FaseKurikulum = 'B' | 'C' | 'D';

export type StatusPetaKurikulum = 'Perlu dicek guru' | 'Sudah dicek';

export interface PetaKurikulumItem {
  kode: string;
  fase: FaseKurikulum;
  kelas: GradeLevel;
  mataPelajaran: SubjectId;
  elemenCp: string;
  topik: string;
  tujuanPembelajaran: string;
  teksCpResmi: string;
  status: StatusPetaKurikulum;
  diperiksaOleh?: string;
  diubahPada?: string;
}

export interface PetaKurikulumOverride {
  elemenCp?: string;
  topik?: string;
  tujuanPembelajaran?: string;
  teksCpResmi?: string;
  status?: StatusPetaKurikulum;
  diperiksaOleh?: string;
  diubahPada?: string;
}

export interface PetaKurikulumFileData {
  version: 1;
  updatedAt: string;
  overrides: Record<string, PetaKurikulumOverride>;
}

export function getFaseUntukKelas(kelas: GradeLevel): FaseKurikulum {
  if (kelas === 4) return 'B';
  if (kelas === 5 || kelas === 6) return 'C';
  return 'D';
}

export function getJenjangUntukKelas(kelas: GradeLevel): SchoolTier {
  return kelas <= 6 ? 'SD' : 'SMP';
}

export const MAPEL_SD: SubjectId[] = [
  'matematika',
  'ipas',
  'bahasa_indonesia',
  'pancasila',
  'bahasa_inggris',
];

export const MAPEL_SMP: SubjectId[] = [
  'matematika',
  'ipa',
  'ips',
  'bahasa_indonesia',
  'pancasila',
  'bahasa_inggris',
  'informatika',
];

export function getMataPelajaranUntukKelas(kelas: GradeLevel): SubjectId[] {
  return kelas <= 6 ? [...MAPEL_SD] : [...MAPEL_SMP];
}

export function isMapelCocokUntukKelas(kelas: GradeLevel, mapel: SubjectId): boolean {
  return kelas <= 6 ? MAPEL_SD.includes(mapel) : MAPEL_SMP.includes(mapel);
}

type RawPetaSeed = [
  kode: string,
  kelas: GradeLevel,
  mataPelajaran: SubjectId,
  elemenCp: string,
  topik: string,
  tujuanPembelajaran: string,
];

const RAW_PETA_SEEDS: RawPetaSeed[] = [
  // =========================================================================
  // KELAS 4 (FASE B) — SD
  // =========================================================================
  // Matematika Kelas 4
  ['B-K4-MTK-01', 4, 'matematika', 'Bilangan', 'Nilai Tempat & Operasi Bilangan Cacah', 'Membaca, menulis, membandingkan nilai tempat, serta menyelesaikan operasi hitung bilangan cacah sampai 10.000.'],
  ['B-K4-MTK-02', 4, 'matematika', 'Bilangan', 'Pecahan Senilai & Membandingkan Pecahan', 'Mengenali pecahan senilai, membandingkan pecahan, serta menyelesaikan penjumlahan dan pengurangan pecahan sederhana.'],
  ['B-K4-MTK-03', 4, 'matematika', 'Bilangan', 'Pecahan Desimal & Persen Dasar', 'Mengenal bilangan desimal persepuluhan dan perseratusan serta menghubungkannya dengan persen sederhana.'],
  ['B-K4-MTK-04', 4, 'matematika', 'Aljabar', 'Pola Bilangan & Faktor Kelipatan', 'Mengidentifikasi pola bilangan sederhana, faktor bilangan, dan kelipatan persekutuan dalam masalah sehari-hari.'],
  ['B-K4-MTK-05', 4, 'matematika', 'Pengukuran', 'Satuan Panjang, Berat, Waktu & Volume', 'Mengukur dan mengonversi satuan baku panjang, berat, lama waktu, serta volume cairan.'],
  ['B-K4-MTK-06', 4, 'matematika', 'Geometri', 'Bangun Datar, Keliling, Luas & Sudut', 'Mengenali jenis sudut serta menghitung keliling dan luas persegi, persegi panjang, dan segitiga sederhana.'],
  ['B-K4-MTK-07', 4, 'matematika', 'Analisis Data dan Peluang', 'Piktogram & Diagram Batang', 'Membaca, menafsirkan, dan membandingkan data sederhana pada piktogram dan tabel.'],

  // IPAS Kelas 4
  ['B-K4-IPAS-01', 4, 'ipas', 'Pemahaman IPAS', 'Bagian Tubuh Tumbuhan & Fotosintesis', 'Menjelaskan fungsi bagian tubuh tumbuhan serta proses fotosintesis bagi kehidupan.'],
  ['B-K4-IPAS-02', 4, 'ipas', 'Pemahaman IPAS', 'Wujud Benda & Perubahannya', 'Mengidentifikasi sifat zat padat, cair, dan gas serta perubahan wujud benda di sekitar.'],
  ['B-K4-IPAS-03', 4, 'ipas', 'Pemahaman IPAS', 'Gaya & Sumber Energi', 'Menjelaskan pengaruh gaya terhadap gerak benda serta mengenal bentuk dan perubahan energi.'],
  ['B-K4-IPAS-04', 4, 'ipas', 'Pemahaman IPAS', 'Ekosistem & Adaptasi Makhluk Hidup', 'Mengenali hubungan makhluk hidup dalam ekosistem serta cara hewan dan tumbuhan beradaptasi.'],
  ['B-K4-IPAS-05', 4, 'ipas', 'Pemahaman IPAS', 'Geografi Lingkungan & Peta Indonesia', 'Mengenal kenampakan alam, bentang wilayah, dan unsur dasar peta lingkungan sekitar.'],
  ['B-K4-IPAS-06', 4, 'ipas', 'Keterampilan Proses', 'Keragaman Budaya & Kearifan Lokal', 'Mengamati dan menceritakan keragaman budaya serta kearifan lokal masyarakat di daerahnya.'],

  // Bahasa Indonesia Kelas 4
  ['B-K4-BIN-01', 4, 'bahasa_indonesia', 'Menyimak', 'Ide Pokok & Kalimat Utama', 'Menemukan ide pokok dan kalimat utama dari teks lisan maupun bacaan pendek.'],
  ['B-K4-BIN-02', 4, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Sinonim, Antonim & Kosakata Baru', 'Memahami makna kata baru, sinonim, dan antonim sesuai konteks kalimat.'],
  ['B-K4-BIN-03', 4, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Teks Narasi & Teks Informasi', 'Mengidentifikasi tokoh, alur, serta informasi penting pada teks cerita dan bacaan faktual.'],
  ['B-K4-BIN-04', 4, 'bahasa_indonesia', 'Berbicara dan Mempresentasikan', 'Pantun & Ungkapan Santun', 'Mengenal ciri pantun dan menyampaikan gagasan dengan bahasa yang ramah serta sopan.'],
  ['B-K4-BIN-05', 4, 'bahasa_indonesia', 'Menulis', 'Ejaan EYD & Tanda Baca Dasar', 'Menerapkan huruf kapital, tanda baca dasar, dan penulisan kalimat yang rapi.'],
  ['B-K4-BIN-06', 4, 'bahasa_indonesia', 'Menulis', 'Majas Sederhana & Paragraf Pendek', 'Mengenal gaya bahasa sederhana serta menyusun paragraf pendek yang runtut.'],

  // Pendidikan Pancasila Kelas 4
  ['B-K4-PP-01', 4, 'pancasila', 'Pancasila', 'Lambang & Makna Sila Pancasila', 'Mengenal simbol sila-sila Pancasila serta maknanya dalam kehidupan sehari-hari.'],
  ['B-K4-PP-02', 4, 'pancasila', 'Pancasila', 'Pengamalan Sila di Rumah & Sekolah', 'Menunjukkan contoh sikap sesuai nilai-nilai Pancasila di lingkungan keluarga dan sekolah.'],
  ['B-K4-PP-03', 4, 'pancasila', 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', 'Hak, Kewajiban & Aturan Bersama', 'Membedakan hak dan kewajiban sebagai anggota keluarga dan warga sekolah.'],
  ['B-K4-PP-04', 4, 'pancasila', 'Bhinneka Tunggal Ika', 'Semboyan Negara & Keragaman', 'Menghargai keragaman teman di sekolah berdasarkan semboyan Bhinneka Tunggal Ika.'],
  ['B-K4-PP-05', 4, 'pancasila', 'Negara Kesatuan Republik Indonesia', 'Musyawarah & Kerja Sama di Lingkungan', 'Mempraktikkan musyawarah sederhana dan kerja sama untuk menjaga kerukunan lingkungan.'],

  // Bahasa Inggris Kelas 4
  ['B-K4-BIG-01', 4, 'bahasa_inggris', 'Menyimak–Berbicara', 'Daily Vocabulary & Classroom Objects', 'Mengenali kosakata benda di kelas, keluarga, dan kegiatan harian sederhana.'],
  ['B-K4-BIG-02', 4, 'bahasa_inggris', 'Menyimak–Berbicara', 'Telling Time & Days', 'Menyebutkan waktu jam sederhana, nama hari, dan jadwal aktivitas sehari-hari.'],
  ['B-K4-BIG-03', 4, 'bahasa_inggris', 'Membaca–Memirsa', 'Pronouns & To Be', 'Menggunakan kata ganti subjek dan bentuk to be (am, is, are) dalam kalimat sederhana.'],
  ['B-K4-BIG-04', 4, 'bahasa_inggris', 'Membaca–Memirsa', 'Simple Present for Daily Routines', 'Memahami kalimat sederhana tentang kebiasaan sehari-hari dengan kata kerja dasar.'],
  ['B-K4-BIG-05', 4, 'bahasa_inggris', 'Menulis–Mempresentasikan', 'Short Descriptive Sentences', 'Menyusun kalimat deskriptif singkat mengenai diri sendiri, benda, atau hewan sekitar.'],

  // =========================================================================
  // KELAS 5 (FASE C) — SD
  // =========================================================================
  // Matematika Kelas 5
  ['C-K5-MTK-01', 5, 'matematika', 'Bilangan', 'Operasi Hitung Bilangan Cacah Besar', 'Menyelesaikan operasi hitung bilangan cacah sampai 1.000.000 termasuk soal cerita uang.'],
  ['C-K5-MTK-02', 5, 'matematika', 'Bilangan', 'KPK & FPB dalam Masalah Sehari-hari', 'Menentukan KPK dan FPB dua atau tiga bilangan serta menggunakannya dalam pemecahan masalah.'],
  ['C-K5-MTK-03', 5, 'matematika', 'Bilangan', 'Pecahan Campuran, Desimal & Persentase', 'Mengubah bentuk pecahan, desimal, dan persen serta menyelesaikan operasi hitung pecahan.'],
  ['C-K5-MTK-04', 5, 'matematika', 'Aljabar', 'Kecepatan, Jarak & Waktu Dasar', 'Menghubungkan jarak, waktu, dan kecepatan rata-rata dalam persoalan sederhana.'],
  ['C-K5-MTK-05', 5, 'matematika', 'Pengukuran', 'Sudut & Pengukuran Bangun Datar', 'Mengukur besar sudut serta menghitung keliling dan luas segitiga dan bangun datar gabungan.'],
  ['C-K5-MTK-06', 5, 'matematika', 'Geometri', 'Volume Bangun Ruang Kubus & Balok', 'Menentukan volume kubus dan balok serta mengenali jaring-jaring bangun ruang sederhana.'],
  ['C-K5-MTK-07', 5, 'matematika', 'Analisis Data dan Peluang', 'Statistika Dasar & Pengolahan Data', 'Menyajikan data dalam tabel atau diagram serta menghitung nilai rata-rata sederhana.'],

  // IPAS Kelas 5
  ['C-K5-IPAS-01', 5, 'ipas', 'Pemahaman IPAS', 'Sifat Cahaya & Bunyi', 'Menjelaskan sifat-sifat cahaya, bunyi, serta kaitannya dengan alat indra penglihatan dan pendengaran.'],
  ['C-K5-IPAS-02', 5, 'ipas', 'Pemahaman IPAS', 'Ekosistem & Rantai Makanan', 'Menganalisis hubungan antarmakhluk hidup dalam rantai makanan dan keseimbangan ekosistem.'],
  ['C-K5-IPAS-03', 5, 'ipas', 'Pemahaman IPAS', 'Organ Pernapasan & Sistem Pencernaan', 'Mengenal organ pernapasan dan pencernaan manusia beserta cara menjaga kesehatannya.'],
  ['C-K5-IPAS-04', 5, 'ipas', 'Pemahaman IPAS', 'Sumber Energi & Gaya di Sekitar', 'Mengidentifikasi sumber energi terbarukan dan tak terbarukan serta penerapannya sehari-hari.'],
  ['C-K5-IPAS-05', 5, 'ipas', 'Pemahaman IPAS', 'Geografi Indonesia & Kondisi Alam', 'Menjelaskan letak geografis, kekayaan alam, serta keragaman flora dan fauna Indonesia.'],
  ['C-K5-IPAS-06', 5, 'ipas', 'Keterampilan Proses', 'Sejarah Perjuangan & Warisan Budaya', 'Menelusuri peristiwa penting sejarah daerah dan menghargai warisan budaya Nusantara.'],

  // Bahasa Indonesia Kelas 5
  ['C-K5-BIN-01', 5, 'bahasa_indonesia', 'Menyimak', 'Ide Pokok & Ringkasan Teks', 'Menyimpulkan gagasan utama dan merangkum informasi penting dari teks yang disimak.'],
  ['C-K5-BIN-02', 5, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Kata Baku & Imbuhan', 'Membedakan kata baku dan tidak baku serta memahami makna awalan dan akhiran dalam kalimat.'],
  ['C-K5-BIN-03', 5, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Majas & Makna Kias', 'Mengidentifikasi majas personifikasi, metafora, dan hiperbola dalam teks sastra anak.'],
  ['C-K5-BIN-04', 5, 'bahasa_indonesia', 'Berbicara dan Mempresentasikan', 'Pantun & Diskusi Kelompok', 'Menyampaikan pantun nasihat serta mengemukakan pendapat dengan santun saat berdiskusi.'],
  ['C-K5-BIN-05', 5, 'bahasa_indonesia', 'Menulis', 'Teks Prosedur & Teks Eksplanasi', 'Menyusun langkah kerja yang jelas pada teks prosedur dan penjelasan sebab-akibat sederhana.'],
  ['C-K5-BIN-06', 5, 'bahasa_indonesia', 'Menulis', 'Ejaan EYD & Kalimat Efektif', 'Menggunakan ejaan bahasa Indonesia yang benar untuk menyunting kalimat agar mudah dipahami.'],

  // Pendidikan Pancasila Kelas 5
  ['C-K5-PP-01', 5, 'pancasila', 'Pancasila', 'Sejarah Hari Lahir Pancasila', 'Mengenal tokoh perumus serta latar belakang peristiwa lahirnya Pancasila.'],
  ['C-K5-PP-02', 5, 'pancasila', 'Pancasila', 'Pengamalan Nilai Pancasila Sehari-hari', 'Menerapkan nilai ketuhanan, kemanusiaan, persatuan, musyawarah, dan keadilan sosial.'],
  ['C-K5-PP-03', 5, 'pancasila', 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', 'Norma Masyarakat & Hak Kewajiban', 'Mengenal norma agama, kesusilaan, kesopanan, dan hukum beserta pelaksanaannya di masyarakat.'],
  ['C-K5-PP-04', 5, 'pancasila', 'Bhinneka Tunggal Ika', 'Gotong Royong & Keberagaman Budaya', 'Menumbuhkan semangat gotong royong dan saling menghormati antarbudaya di Indonesia.'],
  ['C-K5-PP-05', 5, 'pancasila', 'Negara Kesatuan Republik Indonesia', 'Musyawarah & Persatuan Bangsa', 'Menjelaskan pentingnya musyawarah mufakat untuk menjaga persatuan di lingkungan masyarakat.'],

  // Bahasa Inggris Kelas 5
  ['C-K5-BIG-01', 5, 'bahasa_inggris', 'Menyimak–Berbicara', 'Food, Hobbies & Daily Expressions', 'Menggunakan kosakata makanan, hobi, dan ungkapan permintaan sopan dalam percakapan singkat.'],
  ['C-K5-BIG-02', 5, 'bahasa_inggris', 'Menyimak–Berbicara', 'Simple Present & Telling Time', 'Menjelaskan rutinitas dan waktu kegiatan menggunakan Simple Present Tense.'],
  ['C-K5-BIG-03', 5, 'bahasa_inggris', 'Membaca–Memirsa', 'Simple Past Tense Dasar', 'Mengenali kata kerja lampau sederhana untuk memahami cerita pengalaman yang sudah terjadi.'],
  ['C-K5-BIG-04', 5, 'bahasa_inggris', 'Membaca–Memirsa', 'Pronouns & Short Functional Texts', 'Memahami pesan singkat, poster sederhana, dan penggunaan kata ganti yang tepat.'],
  ['C-K5-BIG-05', 5, 'bahasa_inggris', 'Menulis–Mempresentasikan', 'Short Paragraph about Experience', 'Menulis paragraf pendek tentang kegiatan di sekolah atau liburan bersama keluarga.'],

  // =========================================================================
  // KELAS 6 (FASE C) — SD
  // =========================================================================
  // Matematika Kelas 6
  ['C-K6-MTK-01', 6, 'matematika', 'Bilangan', 'Operasi Hitung Campuran & Bilangan Bulat', 'Menyelesaikan operasi hitung campuran bilangan cacah dan mengenal bilangan bulat positif-negatif.'],
  ['C-K6-MTK-02', 6, 'matematika', 'Bilangan', 'Pecahan, Desimal, Persentase & Rasio', 'Menyelesaikan masalah perbandingan, rasio sederhana, pecahan, dan persentase.'],
  ['C-K6-MTK-03', 6, 'matematika', 'Bilangan', 'Aplikasi FPB & KPK', 'Menerapkan konsep FPB dan KPK untuk memecahkan masalah pembagian dan jadwal berulang.'],
  ['C-K6-MTK-04', 6, 'matematika', 'Aljabar', 'Kecepatan & Skala Peta', 'Menghitung jarak sebenarnya, jarak pada peta, skala, serta kecepatan dalam soal cerita.'],
  ['C-K6-MTK-05', 6, 'matematika', 'Pengukuran', 'Keliling & Luas Lingkaran', 'Menggunakan nilai pi untuk menghitung keliling dan luas lingkaran serta gabungan bangun datar.'],
  ['C-K6-MTK-06', 6, 'matematika', 'Geometri', 'Volume & Sifat Bangun Ruang', 'Mengidentifikasi sifat bangun ruang serta menghitung volume prisma, tabung, dan balok.'],
  ['C-K6-MTK-07', 6, 'matematika', 'Analisis Data dan Peluang', 'Statistika Mean, Median & Modus', 'Menentukan rata-rata (mean), median, dan modus dari sekumpulan data sederhana.'],

  // IPAS Kelas 6
  ['C-K6-IPAS-01', 6, 'ipas', 'Pemahaman IPAS', 'Adaptasi Makhluk Hidup & Sistem Tubuh', 'Menjelaskan cara adaptasi tumbuhan dan hewan serta sistem gerak dan organ tubuh manusia.'],
  ['C-K6-IPAS-02', 6, 'ipas', 'Pemahaman IPAS', 'Listrik & Energi Alternatif', 'Mengenal rangkaian listrik sederhana, cara menghemat listrik, dan sumber energi alternatif.'],
  ['C-K6-IPAS-03', 6, 'ipas', 'Pemahaman IPAS', 'Tata Surya, Rotasi & Revolusi Bumi', 'Menjelaskan susunan planet tata surya serta dampak rotasi dan revolusi bumi.'],
  ['C-K6-IPAS-04', 6, 'ipas', 'Pemahaman IPAS', 'Geografi Indonesia & Pelestarian Alam', 'Menganalisis keterkaitan kondisi geografis Indonesia dengan pemanfaatan sumber daya alam.'],
  ['C-K6-IPAS-05', 6, 'ipas', 'Pemahaman IPAS', 'Sejarah Kemerdekaan Indonesia', 'Memahami peristiwa sekitar Proklamasi Kemerdekaan dan peran tokoh bangsa.'],
  ['C-K6-IPAS-06', 6, 'ipas', 'Keterampilan Proses', 'Keragaman Budaya & Kerja Sama ASEAN', 'Menyajikan informasi tentang keragaman budaya Indonesia dan hubungan dengan negara tetangga.'],

  // Bahasa Indonesia Kelas 6
  ['C-K6-BIN-01', 6, 'bahasa_indonesia', 'Menyimak', 'Gagasan Utama & Simpulan Bacaan', 'Menentukan gagasan utama, informasi tersirat, dan simpulan dari teks panjang.'],
  ['C-K6-BIN-02', 6, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Kata Baku, Imbuhan & Sinonim Antonim', 'Menganalisis pilihan kata baku, imbuhan, sinonim, dan antonim dalam bacaan informatif.'],
  ['C-K6-BIN-03', 6, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Teks Eksplanasi & Teks Biografi', 'Mengidentifikasi struktur dan fakta penting pada teks eksplanasi ilmiah dan biografi tokoh.'],
  ['C-K6-BIN-04', 6, 'bahasa_indonesia', 'Berbicara dan Mempresentasikan', 'Pidato Persuasif Sederhana & Pantun', 'Menyusun pesan pidato singkat yang santun serta memahami nilai moral dalam sastra.'],
  ['C-K6-BIN-05', 6, 'bahasa_indonesia', 'Menulis', 'Kalimat Efektif & Ejaan EYD', 'Menyunting kalimat agar hemat, logis, dan sesuai kaidah ejaan yang berlaku.'],
  ['C-K6-BIN-06', 6, 'bahasa_indonesia', 'Menulis', 'Majas & Menulis Teks Argumentasi Ringkas', 'Menggunakan gaya bahasa yang sesuai serta menulis pendapat disertai alasan yang jelas.'],

  // Pendidikan Pancasila Kelas 6
  ['C-K6-PP-01', 6, 'pancasila', 'Pancasila', 'Hubungan Antarsila Pancasila', 'Memahami keterkaitan kelima sila Pancasila sebagai satu kesatuan nilai yang utuh.'],
  ['C-K6-PP-02', 6, 'pancasila', 'Pancasila', 'Pengamalan Sila Kelima & Keadilan Sosial', 'Menunjukkan sikap adil, hemat, dan menghargai hasil karya orang lain sesuai sila kelima.'],
  ['C-K6-PP-03', 6, 'pancasila', 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', 'Norma, Hak & Kewajiban Warga', 'Menjelaskan keseimbangan pelaksanaan hak, kewajiban, dan kepatuhan pada norma masyarakat.'],
  ['C-K6-PP-04', 6, 'pancasila', 'Bhinneka Tunggal Ika', 'Keberagaman Budaya & Sikap Toleransi', 'Meneladani sikap toleransi dan menghormati perbedaan suku, agama, serta tradisi Nusantara.'],
  ['C-K6-PP-05', 6, 'pancasila', 'Negara Kesatuan Republik Indonesia', 'Keputusan Bersama & Menjaga NKRI', 'Melaksanakan keputusan musyawarah secara bertanggung jawab demi persatuan dan keutuhan NKRI.'],

  // Bahasa Inggris Kelas 6
  ['C-K6-BIG-01', 6, 'bahasa_inggris', 'Menyimak–Berbicara', 'Travel & Daily Vocabulary', 'Menggunakan kosakata perjalanan, tempat umum, dan percakapan sehari-hari.'],
  ['C-K6-BIG-02', 6, 'bahasa_inggris', 'Membaca–Memirsa', 'Simple Past Tense & Experiences', 'Memahami teks pengalaman masa lampau yang menggunakan kata kerja beraturan dan tak beraturan.'],
  ['C-K6-BIG-03', 6, 'bahasa_inggris', 'Membaca–Memirsa', 'Degrees of Comparison', 'Membandingkan benda, tempat, atau tokoh menggunakan bentuk comparative dan superlative.'],
  ['C-K6-BIG-04', 6, 'bahasa_inggris', 'Membaca–Memirsa', 'Simple Present & Announcements', 'Menggali informasi rinci dari pengumuman singkat, jadwal, dan label informasi.'],
  ['C-K6-BIG-05', 6, 'bahasa_inggris', 'Menulis–Mempresentasikan', 'Short Stories & Future Plans', 'Menyusun cerita pendek atau rencana kegiatan masa depan dengan kalimat sederhana yang runtut.'],

  // =========================================================================
  // KELAS 7 (FASE D) — SMP
  // =========================================================================
  // Matematika Kelas 7
  ['D-K7-MTK-01', 7, 'matematika', 'Bilangan', 'Bilangan Bulat & Bilangan Rasional', 'Melakukan operasi hitung bilangan bulat, pecahan, dan desimal dalam pemecahan masalah.'],
  ['D-K7-MTK-02', 7, 'matematika', 'Aljabar', 'Bentuk Aljabar & Operasi Sederhana', 'Menyederhanakan bentuk aljabar dan memodelkan kalimat matematika dari masalah kontekstual.'],
  ['D-K7-MTK-03', 7, 'matematika', 'Aljabar', 'Persamaan Linear Satu Variabel (PLSV)', 'Menyelesaikan persamaan dan pertidaksamaan linear satu variabel dalam kehidupan sehari-hari.'],
  ['D-K7-MTK-04', 7, 'matematika', 'Bilangan', 'Perbandingan & Rasio', 'Membedakan perbandingan senilai dan berbalik nilai serta menerapkannya pada skala.'],
  ['D-K7-MTK-05', 7, 'matematika', 'Bilangan', 'Aritmetika Sosial', 'Menghitung harga jual, beli, untung, rugi, diskon, pajak, dan bunga tunggal sederhana.'],
  ['D-K7-MTK-06', 7, 'matematika', 'Geometri', 'Garis, Sudut & Bangun Datar', 'Menentukan hubungan antarsudut pada garis sejajar serta keliling dan luas bangun datar.'],
  ['D-K7-MTK-07', 7, 'matematika', 'Analisis Data dan Peluang', 'Penyajian & Interpretasi Data', 'Mengumpulkan, menyajikan, dan menafsirkan data dalam diagram batang, garis, dan lingkaran.'],

  // IPA Kelas 7
  ['D-K7-IPA-01', 7, 'ipa', 'Pemahaman IPA', 'Besaran, Satuan & Pengukuran', 'Membedakan besaran pokok dan turunan serta membaca hasil pengukuran alat ukur baku.'],
  ['D-K7-IPA-02', 7, 'ipa', 'Pemahaman IPA', 'Zat & Perubahan Fisika Kimia', 'Membedakan sifat zat, perubahan fisika, dan perubahan kimia beserta contohnya.'],
  ['D-K7-IPA-03', 7, 'ipa', 'Pemahaman IPA', 'Suhu, Kalor & Pemuaian', 'Menjelaskan konsep suhu, perpindahan kalor, serta peristiwa pemuaian dalam kehidupan.'],
  ['D-K7-IPA-04', 7, 'ipa', 'Pemahaman IPA', 'Klasifikasi Makhluk Hidup & Organel Sel', 'Mengelompokkan makhluk hidup berdasarkan ciri serta mengenal fungsi organel sel dasar.'],
  ['D-K7-IPA-05', 7, 'ipa', 'Pemahaman IPA', 'Ekologi & Keanekaragaman Hayati', 'Menganalisis interaksi komponen biotik-abiotik dan upaya pelestarian lingkungan.'],
  ['D-K7-IPA-06', 7, 'ipa', 'Keterampilan Proses', 'Metode Ilmiah & Gerak Dasar', 'Merumuskan variabel percobaan sederhana dan menganalisis gerak lurus beraturan dasar.'],

  // IPS Kelas 7
  ['D-K7-IPS-01', 7, 'ips', 'Pemahaman Konsep', 'Letak Geografis & Konektivitas Wilayah', 'Menjelaskan letak astronomis dan geografis Indonesia serta pengaruhnya bagi masyarakat.'],
  ['D-K7-IPS-02', 7, 'ips', 'Pemahaman Konsep', 'Interaksi Sosial & Lembaga Sosial', 'Menganalisis syarat, bentuk interaksi sosial, dan peran lembaga sosial di masyarakat.'],
  ['D-K7-IPS-03', 7, 'ips', 'Pemahaman Konsep', 'Kebutuhan, Kelangkaan & Ekonomi Dasar', 'Memahami penyebab kelangkaan sumber daya dan skala prioritas dalam kegiatan ekonomi.'],
  ['D-K7-IPS-04', 7, 'ips', 'Pemahaman Konsep', 'Permintaan, Penawaran & Pasar', 'Menjelaskan hukum permintaan, penawaran, dan terbentuknya harga di pasar.'],
  ['D-K7-IPS-05', 7, 'ips', 'Pemahaman Konsep', 'Kehidupan Masyarakat Masa Praaksara & Kerajaan', 'Mengenal corak kehidupan masyarakat Nusantara pada masa lampau dan peninggalannya.'],
  ['D-K7-IPS-06', 7, 'ips', 'Keterampilan Proses', 'Keberagaman Sosial Budaya & Pelestarian', 'Menyajikan contoh pelestarian budaya dan pemberdayaan masyarakat lokal.'],

  // Bahasa Indonesia Kelas 7
  ['D-K7-BIN-01', 7, 'bahasa_indonesia', 'Menyimak', 'Teks Berita & Informasi Faktual', 'Mengidentifikasi unsur berita (ADiKSiMBa) serta membedakan fakta dan opini.'],
  ['D-K7-BIN-02', 7, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Teks Deskripsi & Struktur Teks', 'Menganalisis struktur, ciri kebahasaan, dan rincian objek pada teks deskripsi.'],
  ['D-K7-BIN-03', 7, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Teks Cerita Fantasi & Puisi Rakyat', 'Menelaah unsur intrinsik cerita serta nilai moral dalam pantun, syair, dan gurindam.'],
  ['D-K7-BIN-04', 7, 'bahasa_indonesia', 'Berbicara dan Mempresentasikan', 'Teks Persuasi & Tanggapan Santun', 'Menyampaikan ajakan atau tanggapan terhadap bacaan dengan argumen yang sopan.'],
  ['D-K7-BIN-05', 7, 'bahasa_indonesia', 'Menulis', 'Kata Baku, Imbuhan & Ejaan EYD', 'Menerapkan kata baku, kaidah imbuhan, dan ejaan yang tepat dalam penulisan paragraf.'],
  ['D-K7-BIN-06', 7, 'bahasa_indonesia', 'Menulis', 'Kalimat Efektif & Majas', 'Menyusun kalimat efektif dan memahami penggunaan majas dalam teks sastra maupun nonfiksi.'],

  // Pendidikan Pancasila Kelas 7 (SMP — Baru!)
  ['D-K7-PP-01', 7, 'pancasila', 'Pancasila', 'Sejarah Perumusan & Penetapan Pancasila', 'Memahami proses perumusan Pancasila dalam sidang BPUPKI hingga penetapannya oleh PPKI.'],
  ['D-K7-PP-02', 7, 'pancasila', 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', 'Norma, Keadilan & Pengesahan UUD 1945', 'Menjelaskan macam-macam norma, pentingnya keadilan, serta sejarah pengesahan UUD NRI Tahun 1945.'],
  ['D-K7-PP-03', 7, 'pancasila', 'Bhinneka Tunggal Ika', 'Keberagaman Suku, Agama, Ras & Antargolongan', 'Menganalisis faktor penyebab keberagaman masyarakat Indonesia dan sikap saling menghormati.'],
  ['D-K7-PP-04', 7, 'pancasila', 'Bhinneka Tunggal Ika', 'Kerja Sama & Gotong Royong dalam Kebinekaan', 'Menunjukkan bentuk kerja sama di lingkungan sekolah dan masyarakat sebagai wujud persatuan.'],
  ['D-K7-PP-05', 7, 'pancasila', 'Negara Kesatuan Republik Indonesia', 'Wilayah Negara Kesatuan Republik Indonesia', 'Mengenal batas wilayah, karakteristik daerah, dan makna kesatuan wilayah NKRI.'],

  // Bahasa Inggris Kelas 7
  ['D-K7-BIG-01', 7, 'bahasa_inggris', 'Menyimak–Berbicara', 'Greetings, Introductions & Daily Routines', 'Memahami ungkapan sapaan, perkenalan diri, dan percakapan rutin di lingkungan sekolah.'],
  ['D-K7-BIG-02', 7, 'bahasa_inggris', 'Membaca–Memirsa', 'Simple Present & Present Continuous', 'Membedakan penggunaan Simple Present dan Present Continuous dalam teks pendek.'],
  ['D-K7-BIG-03', 7, 'bahasa_inggris', 'Membaca–Memirsa', 'Pronouns, To Be & Descriptive Text', 'Mengidentifikasi informasi utama dari teks deskriptif tentang orang, tempat, atau benda.'],
  ['D-K7-BIG-04', 7, 'bahasa_inggris', 'Membaca–Memirsa', 'Simple Past & Text Genres Dasar', 'Mengenal ciri teks recount sederhana serta penggunaan bentuk lampau.'],
  ['D-K7-BIG-05', 7, 'bahasa_inggris', 'Menulis–Mempresentasikan', 'Short Functional Texts & Vocabulary', 'Menyusun pesan singkat, jadwal, dan kalimat perbandingan dasar dengan kosakata tepat.'],

  // Informatika Kelas 7
  ['D-K7-INF-01', 7, 'informatika', 'Berpikir Komputasional', 'Empat Pilar Berpikir Komputasional', 'Menerapkan dekomposisi, pengenalan pola, abstraksi, dan algoritma untuk masalah sederhana.'],
  ['D-K7-INF-02', 7, 'informatika', 'Literasi Digital', 'Sistem Komputer & Perangkat Keras', 'Mengenal fungsi perangkat masukan, pemroses, keluaran, dan media penyimpanan data.'],
  ['D-K7-INF-03', 7, 'informatika', 'Berpikir Komputasional', 'Sistem Bilangan Biner & Representasi Data', 'Mengonversi bilangan desimal sederhana ke biner dan memahami satuan penyimpanan data.'],
  ['D-K7-INF-04', 7, 'informatika', 'Algoritma dan Pemrograman', 'Algoritma Dasar & Flowchart', 'Membaca dan menyusun diagram alir (flowchart) untuk langkah penyelesaian masalah.'],
  ['D-K7-INF-05', 7, 'informatika', 'Analisis Data', 'Pengolahan & Penyimpanan Data Dasar', 'Mengelola berkas digital secara teratur dan mengelompokkan data sederhana dalam tabel.'],
  ['D-K7-INF-06', 7, 'informatika', 'Literasi Digital', 'Keamanan Siber & Etika Digital', 'Menjaga kata sandi, melindungi data pribadi, dan beretika santun di ruang digital.'],

  // =========================================================================
  // KELAS 8 (FASE D) — SMP
  // =========================================================================
  // Matematika Kelas 8
  ['D-K8-MTK-01', 8, 'matematika', 'Aljabar', 'Pola Bilangan, Relasi & Fungsi', 'Menentukan suku pola bilangan serta membedakan relasi dan fungsi pada himpunan.'],
  ['D-K8-MTK-02', 8, 'matematika', 'Aljabar', 'Gradien & Persamaan Garis Lurus', 'Menghitung gradien garis lurus dan menentukan persamaan garis dari titik atau grafik.'],
  ['D-K8-MTK-03', 8, 'matematika', 'Aljabar', 'Sistem Persamaan Linear Dua Variabel (SPLDV)', 'Menyelesaikan SPLDV dengan metode substitusi, eliminasi, atau grafik untuk soal kontekstual.'],
  ['D-K8-MTK-04', 8, 'matematika', 'Geometri', 'Teorema Pythagoras', 'Menggunakan Teorema Pythagoras dan tripel Pythagoras untuk menghitung panjang sisi segitiga siku-siku.'],
  ['D-K8-MTK-05', 8, 'matematika', 'Pengukuran', 'Lingkaran & Bangun Ruang Sisi Datar', 'Menghitung panjang busur, luas juring, serta luas permukaan dan volume prisma atau limas.'],
  ['D-K8-MTK-06', 8, 'matematika', 'Analisis Data dan Peluang', 'Statistika Ukuran Pemusatan Data', 'Menentukan mean, median, modus, dan jangkauan dari data tunggal maupun tabel frekuensi.'],
  ['D-K8-MTK-07', 8, 'matematika', 'Analisis Data dan Peluang', 'Peluang Empirik & Teoretik', 'Menghitung peluang sederhana suatu kejadian dalam percobaan dadu, koin, atau kartu.'],

  // IPA Kelas 8
  ['D-K8-IPA-01', 8, 'ipa', 'Pemahaman IPA', 'Sel, Jaringan & Sistem Organ Manusia', 'Menjelaskan struktur sel serta kerja sistem pencernaan, peredaran darah, pernapasan, dan ekskresi.'],
  ['D-K8-IPA-02', 8, 'ipa', 'Pemahaman IPA', 'Hukum Newton & Gerak Benda', 'Menerapkan Hukum I, II, dan III Newton untuk menganalisis hubungan gaya, massa, dan percepatan.'],
  ['D-K8-IPA-03', 8, 'ipa', 'Pemahaman IPA', 'Usaha, Energi & Pesawat Sederhana', 'Menghitung usaha, energi kinetik, energi potensial, dan keuntungan mekanis pesawat sederhana.'],
  ['D-K8-IPA-04', 8, 'ipa', 'Pemahaman IPA', 'Tekanan Zat & Tekanan Hidrostatis', 'Menganalisis tekanan zat padat, tekanan hidrostatis, Hukum Pascal, dan Hukum Archimedes.'],
  ['D-K8-IPA-05', 8, 'ipa', 'Pemahaman IPA', 'Getaran, Gelombang, Bunyi & Cahaya', 'Menghitung frekuensi, periode, cepat rambat gelombang, serta sifat pemantulan dan pembiasan cahaya.'],
  ['D-K8-IPA-06', 8, 'ipa', 'Keterampilan Proses', 'Unsur, Senyawa, Campuran & Pemisahan', 'Membedakan unsur, senyawa, dan campuran serta menentukan cara pemisahan campuran.'],

  // IPS Kelas 8
  ['D-K8-IPS-01', 8, 'ips', 'Pemahaman Konsep', 'Kerja Sama & Geografi Negara ASEAN', 'Mengenal karakteristik geografis serta bentuk kerja sama ekonomi dan budaya negara ASEAN.'],
  ['D-K8-IPS-02', 8, 'ips', 'Pemahaman Konsep', 'Mobilitas Sosial & Pluralitas Masyarakat', 'Menganalisis bentuk mobilitas sosial serta dinamika keberagaman masyarakat Indonesia.'],
  ['D-K8-IPS-03', 8, 'ips', 'Pemahaman Konsep', 'Perdagangan Antardaerah & Ekonomi Kreatif', 'Menjelaskan faktor pendorong perdagangan antarpulau dan potensi ekonomi kreatif daerah.'],
  ['D-K8-IPS-04', 8, 'ips', 'Pemahaman Konsep', 'Sejarah Pergerakan Nasional Indonesia', 'Memahami latar belakang lahirnya organisasi pergerakan nasional menuju kemerdekaan.'],
  ['D-K8-IPS-05', 8, 'ips', 'Pemahaman Konsep', 'Sumpah Pemuda & Persatuan Bangsa', 'Menjelaskan makna Kongres Pemuda II 1928 dalam memperkuat identitas kebangsaan Indonesia.'],
  ['D-K8-IPS-06', 8, 'ips', 'Keterampilan Proses', 'Ekonomi Maritim & Pengelolaan Sumber Daya', 'Menganalisis potensi kelautan dan peran pelaku ekonomi dalam pemerataan pembangunan.'],

  // Bahasa Indonesia Kelas 8
  ['D-K8-BIN-01', 8, 'bahasa_indonesia', 'Menyimak', 'Teks Berita & Artikel Ilmiah Populer', 'Menganalisis keakuratan informasi, fakta, dan opini dalam teks berita serta artikel populer.'],
  ['D-K8-BIN-02', 8, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Teks Laporan Hasil Observasi & Eksplanasi', 'Mengidentifikasi struktur dan ciri kebahasaan teks observasi serta teks eksplanasi.'],
  ['D-K8-BIN-03', 8, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Teks Persuasi, Iklan, Slogan & Poster', 'Menemukan pesan ajakan, sasaran, dan kaidah kebahasaan dalam teks persuasif.'],
  ['D-K8-BIN-04', 8, 'bahasa_indonesia', 'Berbicara dan Mempresentasikan', 'Teks Ulasan Karya & Diskusi', 'Menilai kelebihan serta kekurangan karya bacaan secara objektif dan sopan.'],
  ['D-K8-BIN-05', 8, 'bahasa_indonesia', 'Menulis', 'Kata Baku, Imbuhan & Kalimat Efektif', 'Menyunting kesalahan ejaan, kata tidak baku, dan struktur kalimat agar lebih efektif.'],
  ['D-K8-BIN-06', 8, 'bahasa_indonesia', 'Menulis', 'Struktur Teks & Puisi Modern', 'Mengenali unsur pembangun puisi modern serta menyusun teks eksposisi yang runtut.'],

  // Pendidikan Pancasila Kelas 8 (SMP — Baru!)
  ['D-K8-PP-01', 8, 'pancasila', 'Pancasila', 'Kedudukan & Fungsi Pancasila', 'Menjelaskan kedudukan Pancasila sebagai dasar negara, pandangan hidup, dan ideologi bangsa.'],
  ['D-K8-PP-02', 8, 'pancasila', 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', 'Tata Urutan Peraturan Perundang-undangan', 'Mengenal kedudukan UUD NRI Tahun 1945 serta hierarki peraturan perundang-undangan nasional.'],
  ['D-K8-PP-03', 8, 'pancasila', 'Bhinneka Tunggal Ika', 'Kebangkitan Nasional & Sumpah Pemuda', 'Meneladani semangat persatuan para pemuda dalam menjaga keharmonisan bangsa.'],
  ['D-K8-PP-04', 8, 'pancasila', 'Bhinneka Tunggal Ika', 'Pelestarian Budaya Daerah & Nasional', 'Menjelaskan peran generasi muda dalam melestarikan kearifan lokal di tengah perkembangan zaman.'],
  ['D-K8-PP-05', 8, 'pancasila', 'Negara Kesatuan Republik Indonesia', 'Komitmen Kebangsaan & Wawasan Nusantara', 'Menunjukkan perilaku cinta tanah air dan komitmen menjaga keutuhan NKRI.'],

  // Bahasa Inggris Kelas 8
  ['D-K8-BIG-01', 8, 'bahasa_inggris', 'Menyimak–Berbicara', 'Modals, Requests & Classroom Interaction', 'Menggunakan ungkapan kemampuan, keharusan, dan izin (can, must, should) secara tepat.'],
  ['D-K8-BIG-02', 8, 'bahasa_inggris', 'Membaca–Memirsa', 'Recount & Narrative Text Genres', 'Mengidentifikasi struktur orientasi, rangkaian peristiwa, dan pesan moral pada teks cerita.'],
  ['D-K8-BIG-03', 8, 'bahasa_inggris', 'Membaca–Memirsa', 'Degrees of Comparison & Conjunctions', 'Menggunakan tingkat perbandingan kata sifat dan kata hubung sebab-akibat maupun pertentangan.'],
  ['D-K8-BIG-04', 8, 'bahasa_inggris', 'Membaca–Memirsa', 'Passive Voice Dasar', 'Mengenali kalimat pasif pada Simple Present dan Simple Past dalam teks informasi.'],
  ['D-K8-BIG-05', 8, 'bahasa_inggris', 'Menulis–Mempresentasikan', 'Functional Texts & Vocabulary', 'Memahami kartu ucapan, pengumuman, serta menyusun paragraf pengalaman pribadi.'],

  // Informatika Kelas 8
  ['D-K8-INF-01', 8, 'informatika', 'Berpikir Komputasional', 'Struktur Data Dasar (Daftar, Antrean, Tumpukan)', 'Memahami representasi data terurut seperti tumpukan (stack) dan antrean (queue).'],
  ['D-K8-INF-02', 8, 'informatika', 'Berpikir Komputasional', 'Logika Boolean & Sistem Bilangan', 'Mengevaluasi operasi logika AND, OR, NOT serta mengonversi bilangan biner dan oktal.'],
  ['D-K8-INF-03', 8, 'informatika', 'Literasi Digital', 'Jaringan Komputer & Internet', 'Menjelaskan komponen jaringan lokal, internet, alamat IP dasar, dan cara kerja web.'],
  ['D-K8-INF-04', 8, 'informatika', 'Analisis Data', 'Analisis & Visualisasi Data Lembar Kerja', 'Menggunakan fungsi dasar pencarian, penyaringan, dan ringkasan data pada tabel.'],
  ['D-K8-INF-05', 8, 'informatika', 'Algoritma dan Pemrograman', 'Algoritma Pencarian & Pengurutan Sederhana', 'Membandingkan langkah pencarian berurutan dan biner serta pengurutan data sederhana.'],
  ['D-K8-INF-06', 8, 'informatika', 'Literasi Digital', 'Keamanan Siber & Verifikasi Informasi', 'Mengenali ancaman phishing, menjaga keamanan akun, serta memeriksa kebenaran informasi digital.'],

  // =========================================================================
  // KELAS 9 (FASE D) — SMP
  // =========================================================================
  // Matematika Kelas 9
  ['D-K9-MTK-01', 9, 'matematika', 'Bilangan', 'Perpangkatan & Bentuk Akar', 'Menerapkan sifat bilangan berpangkat bulat, notasi ilmiah, dan operasi bentuk akar.'],
  ['D-K9-MTK-02', 9, 'matematika', 'Aljabar', 'Persamaan & Fungsi Kuadrat', 'Menentukan akar persamaan kuadrat, nilai diskriminan, serta sifat grafik fungsi kuadrat.'],
  ['D-K9-MTK-03', 9, 'matematika', 'Aljabar', 'SPLDV & Aplikasi Aritmetika Lanjut', 'Memodelkan dan menyelesaikan masalah terapan yang melibatkan sistem persamaan dan gradien.'],
  ['D-K9-MTK-04', 9, 'matematika', 'Geometri', 'Transformasi Geometri', 'Menentukan bayangan titik dan bangun hasil translasi, refleksi, rotasi, dan dilatasi.'],
  ['D-K9-MTK-05', 9, 'matematika', 'Geometri', 'Kesebangunan & Kekongruenan', 'Menentukan panjang sisi atau besar sudut menggunakan syarat sebangun dan kongruen.'],
  ['D-K9-MTK-06', 9, 'matematika', 'Pengukuran', 'Bangun Ruang Sisi Lengkung', 'Menghitung luas permukaan dan volume tabung, kerucut, serta bola dalam masalah nyata.'],
  ['D-K9-MTK-07', 9, 'matematika', 'Analisis Data dan Peluang', 'Peluang & Interpretasi Data Lanjut', 'Menghitung frekuensi harapan dan peluang kejadian sederhana hingga majemuk dasar.'],

  // IPA Kelas 9
  ['D-K9-IPA-01', 9, 'ipa', 'Pemahaman IPA', 'Sistem Reproduksi & Pertumbuhan Makhluk Hidup', 'Memahami proses pertumbuhan, perkembangan, serta cara menjaga kesehatan organ tubuh.'],
  ['D-K9-IPA-02', 9, 'ipa', 'Pemahaman IPA', 'Pewarisan Sifat & Genetika Dasar', 'Menganalisis persilangan monohibrid dan dihibrid berdasarkan hukum Mendel.'],
  ['D-K9-IPA-03', 9, 'ipa', 'Pemahaman IPA', 'Bioteknologi Konvensional & Modern', 'Membedakan produk bioteknologi konvensional dan modern serta dampaknya bagi masyarakat.'],
  ['D-K9-IPA-04', 9, 'ipa', 'Pemahaman IPA', 'Listrik Dinamis, Hukum Ohm & Daya Listrik', 'Menghitung arus, tegangan, hambatan rangkaian seri-paralel, serta energi dan daya listrik.'],
  ['D-K9-IPA-05', 9, 'ipa', 'Pemahaman IPA', 'Kemagnetan & Induksi Elektromagnetik', 'Menjelaskan sifat magnet, prinsip elektromagnet, transformator, dan pemanfaatannya.'],
  ['D-K9-IPA-06', 9, 'ipa', 'Keterampilan Proses', 'Reaksi Kimia, Asam Basa & Isu Lingkungan', 'Mengidentifikasi sifat larutan asam-basa serta mengevaluasi solusi ramah lingkungan.'],

  // IPS Kelas 9
  ['D-K9-IPS-01', 9, 'ips', 'Pemahaman Konsep', 'Geografi Dunia & Interaksi Antarbenua', 'Mengenal kondisi geografis benua-benua di dunia serta hubungan antarnegara.'],
  ['D-K9-IPS-02', 9, 'ips', 'Pemahaman Konsep', 'Perubahan Sosial Budaya & Globalisasi', 'Menganalisis bentuk, faktor penyebab perubahan sosial, dan sikap bijak menghadapi globalisasi.'],
  ['D-K9-IPS-03', 9, 'ips', 'Pemahaman Konsep', 'Perdagangan Internasional & Ekonomi Kreatif', 'Menjelaskan manfaat ekspor-impor, keunggulan komparatif, dan peran ekonomi kreatif nasional.'],
  ['D-K9-IPS-04', 9, 'ips', 'Pemahaman Konsep', 'Sejarah Kemerdekaan & Mempertahankan Kedaulatan', 'Memahami peristiwa Proklamasi 1945 hingga perjuangan diplomasi dan fisik mempertahankan kemerdekaan.'],
  ['D-K9-IPS-05', 9, 'ips', 'Pemahaman Konsep', 'Perkembangan Masyarakat Indonesia Pascakemerdekaan', 'Mengenal dinamika pembangunan sosial, ekonomi, dan politik Indonesia dari masa ke masa.'],
  ['D-K9-IPS-06', 9, 'ips', 'Keterampilan Proses', 'Pembangunan Berkelanjutan & Kerja Sama Global', 'Merumuskan gagasan peran pelajar dalam pembangunan berkelanjutan dan literasi finansial.'],

  // Bahasa Indonesia Kelas 9
  ['D-K9-BIN-01', 9, 'bahasa_indonesia', 'Menyimak', 'Teks Diskusi & Teks Pidato Persuasif', 'Mengidentifikasi argumen pro-kontra dan gagasan utama dalam pidato maupun diskusi.'],
  ['D-K9-BIN-02', 9, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Teks Laporan Percobaan & Teks Rekon', 'Menelaah struktur, kejelasan data, dan kebahasaan pada teks laporan serta rekon.'],
  ['D-K9-BIN-03', 9, 'bahasa_indonesia', 'Membaca dan Memirsa', 'Teks Cerpen & Teks Tanggapan Kritis', 'Menganalisis konflik, sudut pandang, amanat cerpen, dan argumen teks tanggapan.'],
  ['D-K9-BIN-04', 9, 'bahasa_indonesia', 'Berbicara dan Mempresentasikan', 'Presentasi Argumen & Teks Persuasi', 'Menyampaikan gagasan berbasis bukti secara runtut, meyakinkan, dan menghargai lawan bicara.'],
  ['D-K9-BIN-05', 9, 'bahasa_indonesia', 'Menulis', 'Struktur Teks, Kohesi & Koherensi', 'Menyusun paragraf padu dengan konjungsi yang tepat antarbagian teks.'],
  ['D-K9-BIN-06', 9, 'bahasa_indonesia', 'Menulis', 'Kata Baku, Imbuhan, Kalimat Efektif & EYD', 'Menyunting naskah panjang sesuai kaidah KBBI dan ejaan bahasa Indonesia yang berlaku.'],

  // Pendidikan Pancasila Kelas 9 (SMP — Baru!)
  ['D-K9-PP-01', 9, 'pancasila', 'Pancasila', 'Dinamika Penerapan Pancasila dari Masa ke Masa', 'Menganalisis penerapan nilai-nilai Pancasila sebagai ideologi terbuka sesuai perkembangan zaman.'],
  ['D-K9-PP-02', 9, 'pancasila', 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', 'Kedaulatan Rakyat & Sistem Pemerintahan', 'Memahami makna Pembukaan UUD NRI Tahun 1945, kedaulatan rakyat, dan lembaga negara.'],
  ['D-K9-PP-03', 9, 'pancasila', 'Bhinneka Tunggal Ika', 'Harmoni dalam Keberagaman Sosial Budaya', 'Merumuskan upaya pencegahan konflik dan penguatan harmoni di tengah masyarakat majemuk.'],
  ['D-K9-PP-04', 9, 'pancasila', 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', 'Hak, Kewajiban Warga Negara & Demokrasi', 'Menjelaskan pelaksanaan hak dan kewajiban warga negara serta partisipasi demokratis yang santun.'],
  ['D-K9-PP-05', 9, 'pancasila', 'Negara Kesatuan Republik Indonesia', 'Bela Negara & Menjaga Keutuhan NKRI', 'Menunjukkan bentuk nyata bela negara yang sesuai dengan peran pelajar di era modern.'],

  // Bahasa Inggris Kelas 9
  ['D-K9-BIG-01', 9, 'bahasa_inggris', 'Menyimak–Berbicara', 'Expressions of Agreement, Hope & Wishes', 'Menggunakan ungkapan harapan, persetujuan, dan pujian secara alami dalam dialog.'],
  ['D-K9-BIG-02', 9, 'bahasa_inggris', 'Membaca–Memirsa', 'Procedure Text & Report Text', 'Menganalisis tujuan komunikatif, struktur, dan informasi rinci teks prosedur serta report.'],
  ['D-K9-BIG-03', 9, 'bahasa_inggris', 'Membaca–Memirsa', 'Passive Voice & Tenses Review', 'Memahami dan menyusun kalimat pasif serta membedakan bentuk waktu kata kerja dalam bacaan.'],
  ['D-K9-BIG-04', 9, 'bahasa_inggris', 'Membaca–Memirsa', 'Conditional Sentences & Conjunctions', 'Menggunakan kalimat pengandaian (if-clause) dan konjungsi kompleks dalam konteks tepat.'],
  ['D-K9-BIG-05', 9, 'bahasa_inggris', 'Menulis–Mempresentasikan', 'Narrative & Persuasive Reading Comprehension', 'Menarik kesimpulan, gagasan utama, dan kosakata kontekstual dari teks naratif maupun persuasif.'],

  // Informatika Kelas 9
  ['D-K9-INF-01', 9, 'informatika', 'Berpikir Komputasional', 'Pemodelan & Kompleksitas Masalah', 'Membandingkan efisiensi langkah algoritma pencarian dan pemecahan masalah terstruktur.'],
  ['D-K9-INF-02', 9, 'informatika', 'Berpikir Komputasional', 'Struktur Data Pohon, Graf & Logika Boolean', 'Mengenali konsep struktur data pohon atau graf sederhana serta ekspresi logika majemuk.'],
  ['D-K9-INF-03', 9, 'informatika', 'Analisis Data', 'Penyimpanan Data & Pengolahan Informasi', 'Memahami pengorganisasian basis data sederhana, ukuran berkas, dan komputasi awan.'],
  ['D-K9-INF-04', 9, 'informatika', 'Algoritma dan Pemrograman', 'Pemrograman Modular & Kontrol Alur', 'Merancang algoritma dengan percabangan, perulangan, dan pemecahan subprogram sederhana.'],
  ['D-K9-INF-05', 9, 'informatika', 'Literasi Digital', 'Keamanan Siber, Privasi & Enkripsi Dasar', 'Menjelaskan konsep enkripsi sederhana, autentikasi dua faktor, dan keamanan jaringan.'],
  ['D-K9-INF-06', 9, 'informatika', 'Literasi Digital', 'Dampak Sosial Informatika & Kewargaan Digital', 'Mengevaluasi manfaat, risiko teknologi digital, hak cipta, dan tanggung jawab bermedia.'],
];

export const PETA_KURIKULUM_BAWAAN: PetaKurikulumItem[] = RAW_PETA_SEEDS.map(
  ([kode, kelas, mataPelajaran, elemenCp, topik, tujuanPembelajaran]) => ({
    kode,
    fase: getFaseUntukKelas(kelas),
    kelas,
    mataPelajaran,
    elemenCp,
    topik,
    tujuanPembelajaran,
    teksCpResmi: '',
    status: 'Perlu dicek guru',
  })
);

export const PETA_KURIKULUM_BY_KODE: Record<string, PetaKurikulumItem> = Object.fromEntries(
  PETA_KURIKULUM_BAWAAN.map((item) => [item.kode, item])
);

export function mergePetaKurikulum(
  overrides?: Record<string, PetaKurikulumOverride> | null
): PetaKurikulumItem[] {
  if (!overrides || typeof overrides !== 'object') {
    return PETA_KURIKULUM_BAWAAN.map((item) => ({ ...item }));
  }
  return PETA_KURIKULUM_BAWAAN.map((base) => {
    const ov = overrides[base.kode];
    if (!ov || typeof ov !== 'object') {
      return { ...base };
    }
    return {
      ...base,
      elemenCp: typeof ov.elemenCp === 'string' && ov.elemenCp.trim() ? ov.elemenCp.trim() : base.elemenCp,
      topik: typeof ov.topik === 'string' && ov.topik.trim() ? ov.topik.trim() : base.topik,
      tujuanPembelajaran:
        typeof ov.tujuanPembelajaran === 'string' && ov.tujuanPembelajaran.trim()
          ? ov.tujuanPembelajaran.trim()
          : base.tujuanPembelajaran,
      teksCpResmi: typeof ov.teksCpResmi === 'string' ? ov.teksCpResmi.trim() : base.teksCpResmi,
      status: ov.status === 'Sudah dicek' ? 'Sudah dicek' : 'Perlu dicek guru',
      diperiksaOleh:
        typeof ov.diperiksaOleh === 'string' && ov.diperiksaOleh.trim()
          ? ov.diperiksaOleh.trim()
          : base.diperiksaOleh,
      diubahPada: typeof ov.diubahPada === 'string' ? ov.diubahPada : base.diubahPada,
    };
  });
}
