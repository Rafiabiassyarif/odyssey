import type { GradeLevel, SubjectId } from '../types/game.ts';
import {
  buildQuestionContentFingerprint,
  normalizePlainText,
  type BankSoalCheckReport,
  type StatusPemeriksaanHitungan,
} from './bankSoalValidation.ts';
import { generateDynamicMathQuestion, getSubjectById } from './curriculum.ts';
import {
  ACUAN_CP_LABEL,
  PETA_KURIKULUM_BY_KODE,
  getFaseUntukKelas,
  type PetaKurikulumItem,
} from './petaKurikulum.ts';

export const ARTI_TINGKAT_KESULITAN: Record<
  1 | 2 | 3 | 4,
  { nama: string; ringkas: string; penjelasan: string }
> = {
  1: {
    nama: 'Mengingat',
    ringkas: 'Tingkat 1 — Mengingat',
    penjelasan:
      'Mengingat fakta, istilah, lambang, atau aturan dasar sesuai materi kelas ini.',
  },
  2: {
    nama: 'Memahami',
    ringkas: 'Tingkat 2 — Memahami',
    penjelasan:
      'Menjelaskan arti, membedakan konsep, atau memilih contoh yang tepat sesuai materi kelas ini.',
  },
  3: {
    nama: 'Menerapkan',
    ringkas: 'Tingkat 3 — Menerapkan',
    penjelasan:
      'Menggunakan konsep atau langkah penyelesaian pada situasi nyata sehari-hari sesuai materi kelas ini.',
  },
  4: {
    nama: 'Menalar',
    ringkas: 'Tingkat 4 — Menalar',
    penjelasan:
      'Menganalisis, membandingkan, atau menyelesaikan persoalan bertahap dengan tetap memakai materi kelas ini (BUKAN materi kelas yang lebih tinggi).',
  },
};

export interface AutoMathSpec {
  kelas: GradeLevel;
  tingkat: 1 | 2 | 3 | 4;
  kodePeta: string;
  topikGenerator: string;
  contohPola: string;
}

/**
 * Pemetaan ketat semua kombinasi (kelas 4-9, tingkat 1-4) yang benar-benar didukung oleh
 * generateDynamicMathQuestion di src/data/curriculum.ts. Topik yang tidak punya pembuat
 * otomatis TIDAK pernah ditawarkan.
 */
export const AUTO_MATH_SPECS: readonly AutoMathSpec[] = [
  // Kelas 4
  {
    kelas: 4,
    tingkat: 1,
    kodePeta: 'B-K4-MTK-01',
    topikGenerator: 'Perkalian Bilangan',
    contohPola: 'Perkalian bilangan satu angka dan dua angka',
  },
  {
    kelas: 4,
    tingkat: 2,
    kodePeta: 'B-K4-MTK-01',
    topikGenerator: 'Perkalian Bilangan',
    contohPola: 'Perkalian bilangan cacah menengah',
  },
  {
    kelas: 4,
    tingkat: 3,
    kodePeta: 'B-K4-MTK-01',
    topikGenerator: 'Operasi Hitung Campuran',
    contohPola: 'Penjumlahan dan perkalian berurutan sesuai aturan operasi',
  },
  {
    kelas: 4,
    tingkat: 4,
    kodePeta: 'B-K4-MTK-01',
    topikGenerator: 'Perkalian Dua Angka',
    contohPola: 'Perkalian dua bilangan dua angka',
  },
  // Kelas 5
  {
    kelas: 5,
    tingkat: 1,
    kodePeta: 'C-K5-MTK-06',
    topikGenerator: 'Volume Balok',
    contohPola: 'Menghitung volume balok (p × l × t) bilangan sederhana',
  },
  {
    kelas: 5,
    tingkat: 2,
    kodePeta: 'C-K5-MTK-06',
    topikGenerator: 'Volume Balok',
    contohPola: 'Menghitung volume balok ukuran menengah',
  },
  {
    kelas: 5,
    tingkat: 3,
    kodePeta: 'C-K5-MTK-06',
    topikGenerator: 'Mencari Tinggi Balok',
    contohPola: 'Menentukan tinggi balok jika volume, panjang, dan lebar diketahui',
  },
  {
    kelas: 5,
    tingkat: 4,
    kodePeta: 'C-K5-MTK-06',
    topikGenerator: 'Volume Gabungan',
    contohPola: 'Menghitung gabungan volume kubus dan balok',
  },
  // Kelas 6
  {
    kelas: 6,
    tingkat: 1,
    kodePeta: 'C-K6-MTK-04',
    topikGenerator: 'Jarak & Kecepatan',
    contohPola: 'Menghitung jarak tempuh dari kecepatan dan waktu',
  },
  {
    kelas: 6,
    tingkat: 2,
    kodePeta: 'C-K6-MTK-04',
    topikGenerator: 'Kecepatan Rata-Rata',
    contohPola: 'Menghitung kecepatan rata-rata dari jarak dan waktu',
  },
  {
    kelas: 6,
    tingkat: 3,
    kodePeta: 'C-K6-MTK-02',
    topikGenerator: 'Persentase & Diskon',
    contohPola: 'Menghitung harga setelah diskon persentase',
  },
  {
    kelas: 6,
    tingkat: 4,
    kodePeta: 'C-K6-MTK-04',
    topikGenerator: 'Skala Peta',
    contohPola: 'Menghitung jarak sebenarnya (km) dari jarak peta (cm) dan skala',
  },
  // Kelas 7
  {
    kelas: 7,
    tingkat: 1,
    kodePeta: 'D-K7-MTK-03',
    topikGenerator: 'Aljabar PLSV',
    contohPola: 'Menentukan nilai x pada persamaan ax + b = c',
  },
  {
    kelas: 7,
    tingkat: 2,
    kodePeta: 'D-K7-MTK-03',
    topikGenerator: 'Aljabar PLSV',
    contohPola: 'Menentukan nilai x pada persamaan ax − b = c',
  },
  {
    kelas: 7,
    tingkat: 3,
    kodePeta: 'D-K7-MTK-03',
    topikGenerator: 'PLSV Dua Ruas',
    contohPola: 'Menentukan nilai x pada persamaan linear dengan variabel di dua ruas',
  },
  {
    kelas: 7,
    tingkat: 4,
    kodePeta: 'D-K7-MTK-03',
    topikGenerator: 'PLSV Bertingkat',
    contohPola: 'Menentukan nilai bentuk aljabar dari persamaan linear bertanda kurung',
  },
  // Kelas 8
  {
    kelas: 8,
    tingkat: 1,
    kodePeta: 'D-K8-MTK-04',
    topikGenerator: 'Teorema Pythagoras',
    contohPola: 'Menentukan sisi miring segitiga siku-siku (tripel dasar)',
  },
  {
    kelas: 8,
    tingkat: 2,
    kodePeta: 'D-K8-MTK-04',
    topikGenerator: 'Teorema Pythagoras',
    contohPola: 'Menentukan sisi miring segitiga siku-siku kelipatan tripel',
  },
  {
    kelas: 8,
    tingkat: 3,
    kodePeta: 'D-K8-MTK-04',
    topikGenerator: 'Pythagoras (Sisi Penyiku)',
    contohPola: 'Menentukan panjang sisi penyiku dari sisi miring dan sisi alas',
  },
  {
    kelas: 8,
    tingkat: 4,
    kodePeta: 'D-K8-MTK-03',
    topikGenerator: 'SPLDV',
    contohPola: 'Menyelesaikan sistem persamaan linear dua variabel (x dan y)',
  },
  // Kelas 9
  {
    kelas: 9,
    tingkat: 1,
    kodePeta: 'D-K9-MTK-02',
    topikGenerator: 'Persamaan Kuadrat',
    contohPola: 'Menentukan akar positif persamaan kuadrat monik sederhana',
  },
  {
    kelas: 9,
    tingkat: 2,
    kodePeta: 'D-K9-MTK-02',
    topikGenerator: 'Persamaan Kuadrat',
    contohPola: 'Menentukan jumlah kedua akar persamaan kuadrat (−b/a)',
  },
  {
    kelas: 9,
    tingkat: 3,
    kodePeta: 'D-K9-MTK-02',
    topikGenerator: 'Persamaan Kuadrat',
    contohPola: 'Menentukan hasil kali akar persamaan kuadrat dengan koefisien a > 1',
  },
  {
    kelas: 9,
    tingkat: 4,
    kodePeta: 'D-K9-MTK-02',
    topikGenerator: 'Diskriminan Kuadrat',
    contohPola: 'Menghitung nilai diskriminan D = b² − 4ac',
  },
];

export function getAutoMathSpec(
  kelas: GradeLevel,
  tingkat: 1 | 2 | 3 | 4
): AutoMathSpec | null {
  return AUTO_MATH_SPECS.find((s) => s.kelas === kelas && s.tingkat === tingkat) ?? null;
}

function defaultShortExampleForMath(spec: AutoMathSpec): string {
  switch (spec.kodePeta) {
    case 'B-K4-MTK-01':
      return 'Contoh: pada 4 + 3 × 2, hitung 3 × 2 = 6 dulu, lalu 4 + 6 = 10.';
    case 'C-K5-MTK-06':
      return 'Contoh: balok 4 cm × 3 cm × 2 cm memiliki volume 4 × 3 × 2 = 24 cm³.';
    case 'C-K6-MTK-04':
      return 'Contoh: kecepatan 50 km/jam selama 2 jam menempuh jarak 50 × 2 = 100 km.';
    case 'C-K6-MTK-02':
      return 'Contoh: diskon 10% dari Rp50.000 adalah Rp5.000, sehingga harga bayarnya Rp45.000.';
    case 'D-K7-MTK-03':
      return 'Contoh: jika 2x + 4 = 10, maka 2x = 6 sehingga x = 3.';
    case 'D-K8-MTK-04':
      return 'Contoh: pada segitiga siku-siku dengan sisi 3 cm dan 4 cm, sisi miringnya √(9 + 16) = 5 cm.';
    case 'D-K8-MTK-03':
      return 'Contoh: jika x + y = 7 dan x − y = 1, jumlahkan kedua persamaan: 2x = 8 sehingga x = 4 dan y = 3.';
    case 'D-K9-MTK-02':
      return 'Contoh: pada x² − 5x + 6 = 0, faktornya (x − 2)(x − 3) = 0 sehingga akarnya 2 dan 3.';
    default:
      return 'Contoh: periksa kembali setiap langkah hitungan secara berurutan.';
  }
}

export interface GeneratedAutoMathCandidate {
  kodePeta: string;
  kelas: GradeLevel;
  mataPelajaran: 'matematika';
  topik: string;
  tingkat: 1 | 2 | 3 | 4;
  pertanyaan: string;
  pilihan: [string, string, string, string];
  indeksBenar: 0 | 1 | 2 | 3;
  penjelasan: string;
  contohSingkat: string;
}

export function generateAutoMathCandidates(
  kelas: GradeLevel,
  tingkat: 1 | 2 | 3 | 4,
  jumlah: number,
  petaLookup?: Record<string, PetaKurikulumItem>
): { spec: AutoMathSpec; candidates: GeneratedAutoMathCandidate[] } {
  const spec = getAutoMathSpec(kelas, tingkat);
  if (!spec) {
    throw new Error(`Belum ada pembuat matematika otomatis untuk Kelas ${kelas} Tingkat ${tingkat}.`);
  }

  const targetCount = Math.max(1, Math.min(40, Math.floor(jumlah)));
  const petaRow =
    (petaLookup && Object.prototype.hasOwnProperty.call(petaLookup, spec.kodePeta)
      ? petaLookup[spec.kodePeta]
      : undefined) ??
    (Object.prototype.hasOwnProperty.call(PETA_KURIKULUM_BY_KODE, spec.kodePeta)
      ? PETA_KURIKULUM_BY_KODE[spec.kodePeta]
      : undefined);

  const mappedTopic = petaRow?.topik ?? spec.topikGenerator;
  const candidates: GeneratedAutoMathCandidate[] = [];
  const seenStems = new Set<string>();
  const maxAttempts = Math.max(targetCount * 10, 80);

  for (let attempt = 0; attempt < maxAttempts && candidates.length < targetCount; attempt++) {
    const q = generateDynamicMathQuestion(kelas, tingkat, attempt);
    const stemKey = normalizePlainText(q.question).toLowerCase();
    if (seenStems.has(stemKey)) continue;
    seenStems.add(stemKey);

    const opts = q.options.map((o) => normalizePlainText(o));
    if (opts.length !== 4 || new Set(opts.map((o) => o.toLowerCase())).size !== 4) {
      continue;
    }

    candidates.push({
      kodePeta: spec.kodePeta,
      kelas,
      mataPelajaran: 'matematika',
      topik: mappedTopic,
      tingkat,
      pertanyaan: normalizePlainText(q.question),
      pilihan: opts as [string, string, string, string],
      indeksBenar: q.correctIndex as 0 | 1 | 2 | 3,
      penjelasan: normalizePlainText(q.explanation),
      contohSingkat: normalizePlainText(q.shortExample) || defaultShortExampleForMath(spec),
    });
  }

  return { spec, candidates };
}

// =========================================================================
// SAFE ARITHMETIC PARSER & EVALUATOR (TANPA eval / new Function)
// =========================================================================

type ArithToken =
  | { type: 'num'; value: number }
  | { type: 'op'; value: '+' | '-' | '*' | '/' }
  | { type: 'lparen' }
  | { type: 'rparen' };

/**
 * Mengubah angka format Indonesia (mis. "1.250", "12.500,5", "3,5", "45") menjadi number.
 */
export function parseLocaleNumberToken(raw: string): number | null {
  const s = raw.trim().replace(/\s+/g, '');
  if (!s) return null;

  // Format ribuan titik + desimal koma: 1.250.000,5
  if (/^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    const normalized = s.replace(/\./g, '').replace(',', '.');
    const n = Number(normalized);
    return Number.isFinite(n) ? n : null;
  }
  // Format desimal koma tanpa ribuan: 3,5 atau 0,25
  if (/^[+-]?\d+,\d+$/.test(s)) {
    const n = Number(s.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }
  // Format standar: 1234 atau 3.5
  if (/^[+-]?\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function tokenizeArithmeticExpression(expr: string): ArithToken[] | null {
  const clean = expr
    .trim()
    .replace(/[−–—]/g, '-')
    .replace(/[×✕]/g, '*')
    .replace(/[÷]/g, '/');

  if (!clean || clean.length > 140) return null;

  const tokens: ArithToken[] = [];
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch >= '0' && ch <= '9') {
      let end = i;
      while (end < clean.length && /[0-9.,]/.test(clean[end])) {
        end += 1;
      }
      const numStr = clean.slice(i, end);
      const parsed = parseLocaleNumberToken(numStr);
      if (parsed === null) return null;
      tokens.push({ type: 'num', value: parsed });
      i = end;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }

    // Izinkan ':' sebagai pembagian atau 'x'/'X' sebagai perkalian jika berada di antara angka/kurung
    if (ch === ':') {
      tokens.push({ type: 'op', value: '/' });
      i += 1;
      continue;
    }
    if (ch === 'x' || ch === 'X') {
      const prev = tokens[tokens.length - 1];
      if (prev && (prev.type === 'num' || prev.type === 'rparen')) {
        tokens.push({ type: 'op', value: '*' });
        i += 1;
        continue;
      }
      return null;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i += 1;
      continue;
    }

    // Karakter tak dikenal -> bukan ekspresi aritmetika murni
    return null;
  }

  if (tokens.length < 3 || tokens.length > 64) return null;
  const hasOperator = tokens.some((t) => t.type === 'op');
  const numCount = tokens.filter((t) => t.type === 'num').length;
  if (!hasOperator || numCount < 2) return null;

  return tokens;
}

/**
 * Mengevaluasi ekspresi aritmetika sederhana (+, -, *, /, kurung) dengan parser rekursif
 * yang aman. TIDAK PERNAH memakai eval atau new Function.
 */
export function evaluateSimpleArithmeticSafe(expr: string): number | null {
  const tokens = tokenizeArithmeticExpression(expr);
  if (!tokens) return null;

  let pos = 0;
  let depth = 0;
  const MAX_DEPTH = 16;

  const peek = (): ArithToken | undefined => tokens[pos];

  const parseExpression = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;
    while (true) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        pos += 1;
        const right = parseTerm();
        if (right === null) return null;
        left = tok.value === '+' ? left + right : left - right;
        if (!Number.isFinite(left)) return null;
      } else {
        break;
      }
    }
    return left;
  };

  const parseTerm = (): number | null => {
    let left = parseUnary();
    if (left === null) return null;
    while (true) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        pos += 1;
        const right = parseUnary();
        if (right === null) return null;
        if (tok.value === '/') {
          if (Math.abs(right) < 1e-12) return null;
          left = left / right;
        } else {
          left = left * right;
        }
        if (!Number.isFinite(left)) return null;
      } else {
        break;
      }
    }
    return left;
  };

  const parseUnary = (): number | null => {
    const tok = peek();
    if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
      pos += 1;
      const operand = parseUnary();
      if (operand === null) return null;
      return tok.value === '-' ? -operand : operand;
    }
    return parsePrimary();
  };

  const parsePrimary = (): number | null => {
    const tok = peek();
    if (!tok) return null;
    if (tok.type === 'num') {
      pos += 1;
      return tok.value;
    }
    if (tok.type === 'lparen') {
      depth += 1;
      if (depth > MAX_DEPTH) return null;
      pos += 1;
      const val = parseExpression();
      const close = peek();
      if (val === null || !close || close.type !== 'rparen') return null;
      pos += 1;
      depth -= 1;
      return val;
    }
    return null;
  };

  const result = parseExpression();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) {
    return null;
  }
  return Math.round(result * 1e9) / 1e9;
}

function formatComputedNumber(n: number): string {
  if (Number.isInteger(n)) return n.toLocaleString('id-ID');
  return String(Math.round(n * 1e4) / 1e4).replace('.', ',');
}

/**
 * Mengambil nilai angka tunggal dari teks pilihan jawaban bila jawaban jelas berupa angka
 * (mis. "48", "Rp120.000", "x = 5", "-12", "3,5", "1.250 cm").
 * Mengembalikan null bila pilihan berupa pecahan ("3/4"), rentang, atau teks non-angka.
 */
function extractNumericAnswerFromOption(optionText: string): number | null {
  const clean = optionText.trim();
  if (!clean) return null;

  // Jangan keliru membaca pecahan (mis. "3/4"), rasio ("1:500"), atau operasi
  if (/\d\s*[/×÷+]\s*\d/.test(clean) || /\d\s*:\s*\d/.test(clean)) {
    return null;
  }

  // Pola "x = 5" atau "D = 16" atau "nilai = -4"
  const eqMatch = clean.match(/^[a-zA-Z]{1,4}\s*=\s*([+-]?\d[\d.,]*)$/);
  if (eqMatch) {
    return parseLocaleNumberToken(eqMatch[1]);
  }

  // Pola angka tunggal dengan opsional awalan "Rp" atau satuan singkat di belakang
  const strippedCurrency = clean.replace(/^Rp\.?\s*/i, '');
  const singleMatch = strippedCurrency.match(
    /^([+-]?\d{1,3}(?:\.\d{3})+(?:,\d+)?|[+-]?\d+(?:[.,]\d+)?)(?:\s*(?:%|cm³|cm²|cm|mm|m|km|kg|g|liter|jam|menit|detik|buah|orang|siswa|derajat|°))?$/i
  );
  if (!singleMatch) return null;
  return parseLocaleNumberToken(singleMatch[1]);
}

function tryEvaluateSimpleLinearEquation(question: string): { exprLabel: string; value: number } | null {
  const q = question.replace(/[−–—]/g, '-');
  // Pastikan pertanyaan memang menanyakan nilai variabel (bukan nilai ekspresi lain seperti 2x+1)
  if (!/\b(?:nilai\s+x|berapa\s+x|x\s+adalah|tentukan\s+x)\b/i.test(q)) {
    return null;
  }
  if (/\bnilai\s+(?:\d+\s*x|x\s*[+-])/i.test(q)) {
    return null;
  }

  // Bentuk: ax + b = cx + d  (mis. "5x + 3 = 2x + 15")
  const twoSide = q.match(
    /([+-]?\d*)\s*x\s*([+-]\s*\d+)\s*=\s*([+-]?\d*)\s*x\s*([+-]\s*\d+)/i
  );
  if (twoSide) {
    const parseCoef = (s: string) => {
      const t = s.replace(/\s+/g, '');
      if (t === '' || t === '+') return 1;
      if (t === '-') return -1;
      return Number(t);
    };
    const a = parseCoef(twoSide[1]);
    const b = Number(twoSide[2].replace(/\s+/g, ''));
    const c = parseCoef(twoSide[3]);
    const d = Number(twoSide[4].replace(/\s+/g, ''));
    if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && Number.isFinite(d) && a !== c) {
      const x = (d - b) / (a - c);
      if (Number.isFinite(x)) {
        return { exprLabel: twoSide[0].trim(), value: Math.round(x * 1e9) / 1e9 };
      }
    }
  }

  // Bentuk: ax + b = c  (mis. "3x + 5 = 20" atau "4x - 7 = 17")
  const oneSide = q.match(/(?:^|[^\d])([+-]?\d*)\s*x\s*([+-]\s*\d+)\s*=\s*([+-]?\d+)(?!\s*x)/i);
  if (oneSide) {
    const parseCoef = (s: string) => {
      const t = s.replace(/\s+/g, '');
      if (t === '' || t === '+') return 1;
      if (t === '-') return -1;
      return Number(t);
    };
    const a = parseCoef(oneSide[1]);
    const b = Number(oneSide[2].replace(/\s+/g, ''));
    const c = Number(oneSide[3].replace(/\s+/g, ''));
    if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && a !== 0) {
      const x = (c - b) / a;
      if (Number.isFinite(x)) {
        return { exprLabel: `${a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${c}`, value: Math.round(x * 1e9) / 1e9 };
      }
    }
  }

  return null;
}

function tryEvaluateSimplePercentOf(question: string): { exprLabel: string; value: number } | null {
  // Hanya pola langsung seperti "Berapakah 20% dari 150.000?" (bukan soal cerita diskon yang meminta sisa harga)
  if (/\b(?:diskon|potongan|sisa|setelah|bayar|harus dibayar|kembalian|untung|rugi)\b/i.test(question)) {
    return null;
  }
  const m = question.match(
    /(\d+(?:[.,]\d+)?)\s*%\s+dari\s+(?:Rp\.?\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)/i
  );
  if (!m) return null;
  const pct = parseLocaleNumberToken(m[1]);
  const base = parseLocaleNumberToken(m[2]);
  if (pct === null || base === null) return null;
  const val = Math.round(((pct / 100) * base) * 1e9) / 1e9;
  return { exprLabel: `${m[1]}% dari ${m[2]}`, value: val };
}

function tryExtractDirectArithmeticExpression(question: string): { exprLabel: string; value: number } | null {
  const q = question.trim();

  // Jangan keliru menangkap persamaan aljabar/kuadrat, pecahan soal cerita, atau satuan km/jam
  if (/\b(?:km\/jam|m\/s|diskon|skala|volume|luas|keliling|sisi miring|pythagoras|kuadrat|diskriminan|x²)\b/i.test(q)) {
    return null;
  }

  // Pola 1: "Hasil dari <ekspresi> adalah ..." / "Berapakah <ekspresi>?" / "Hitunglah <ekspresi>"
  const prefixMatch = q.match(
    /(?:hasil\s+dari|nilai\s+dari|hitunglah|berapakah\s+hasil\s+dari|berapakah|berapa\s+hasil\s+dari|berapa)\s+([0-9.,()\s+\-*/×÷:xX−–—]+?)(?:\s*(?:adalah|=|\?|\.{2,}|$))/i
  );
  if (prefixMatch) {
    const candidateExpr = prefixMatch[1].trim().replace(/[.,]+$/, '');
    const val = evaluateSimpleArithmeticSafe(candidateExpr);
    if (val !== null) {
      return { exprLabel: candidateExpr, value: val };
    }
  }

  // Pola 2: Langsung "<ekspresi> = ..." atau "<ekspresi> = ?"
  const eqMatch = q.match(
    /(?:^|[:\s])([0-9(][0-9.,()\s+\-*/×÷:xX−–—]*[0-9)])\s*=\s*(?:\.{2,}|\?|$)/
  );
  if (eqMatch) {
    const candidateExpr = eqMatch[1].trim();
    const val = evaluateSimpleArithmeticSafe(candidateExpr);
    if (val !== null) {
      return { exprLabel: candidateExpr, value: val };
    }
  }

  return null;
}

export function checkArithmeticQuestion(q: {
  pertanyaan: string;
  pilihan: readonly [string, string, string, string];
  indeksBenar: 0 | 1 | 2 | 3;
  mataPelajaran: SubjectId;
}): {
  statusHitungan: StatusPemeriksaanHitungan;
  catatanHitungan: string;
  tandaMerah: string[];
} {
  // Pemeriksaan hitungan otomatis difokuskan pada soal hitungan sederhana
  const match =
    tryExtractDirectArithmeticExpression(q.pertanyaan) ??
    (q.mataPelajaran === 'matematika'
      ? tryEvaluateSimplePercentOf(q.pertanyaan) ?? tryEvaluateSimpleLinearEquation(q.pertanyaan)
      : null);

  if (!match) {
    return {
      statusHitungan: 'manusia',
      catatanHitungan: 'Harus diperiksa manusia',
      tandaMerah: [],
    };
  }

  const selectedOption = q.pilihan[q.indeksBenar] ?? '';
  const selectedNumber = extractNumericAnswerFromOption(selectedOption);
  if (selectedNumber === null) {
    return {
      statusHitungan: 'manusia',
      catatanHitungan: 'Harus diperiksa manusia (jawaban terpilih bukan angka tunggal)',
      tandaMerah: [],
    };
  }

  const diff = Math.abs(match.value - selectedNumber);
  if (diff <= 1e-6) {
    return {
      statusHitungan: 'cocok',
      catatanHitungan: `Hitungan sesuai kode (${match.exprLabel} = ${formatComputedNumber(match.value)})`,
      tandaMerah: [],
    };
  }

  const msg = `Tanda merah hitungan: hasil hitungan kode untuk "${match.exprLabel}" adalah ${formatComputedNumber(match.value)}, tetapi jawaban yang ditandai benar adalah "${selectedOption}".`;
  return {
    statusHitungan: 'berbeda',
    catatanHitungan: msg,
    tandaMerah: [msg],
  };
}

// =========================================================================
// DETEKSI DUPLIKAT & SOAL SANGAT MIRIP
// =========================================================================

const STOPWORDS_ID_EN = new Set([
  'yang',
  'dan',
  'di',
  'ke',
  'dari',
  'pada',
  'untuk',
  'dengan',
  'adalah',
  'ialah',
  'merupakan',
  'dalam',
  'oleh',
  'sebagai',
  'atau',
  'ini',
  'itu',
  'tersebut',
  'berikut',
  'manakah',
  'apakah',
  'berapakah',
  'berapa',
  'apa',
  'siapa',
  'dimana',
  'kapan',
  'mengapa',
  'bagaimana',
  'the',
  'is',
  'are',
  'of',
  'to',
  'in',
  'a',
  'an',
  'for',
  'and',
  'or',
  'which',
  'what',
]);

function normalizeTextForCompare(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeaningfulTokens(text: string): string[] {
  const norm = normalizeTextForCompare(text);
  if (!norm) return [];
  return norm
    .split(' ')
    .filter((w) => w.length >= 2 && !STOPWORDS_ID_EN.has(w));
}

function extractNumberSignature(text: string): string {
  const matches = text.match(/\d+(?:[.,]\d+)?/g);
  if (!matches || matches.length === 0) return '';
  return matches.map((m) => m.replace(/[.,]/g, '')).join('|');
}

function diceSimilarity(tokensA: string[], tokensB: string[]): number {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let overlap = 0;
  for (const t of setA) {
    if (setB.has(t)) overlap += 1;
  }
  return (2 * overlap) / (setA.size + setB.size);
}

export interface DuplicatePoolEntry {
  id: string;
  kelas: GradeLevel;
  mataPelajaran: SubjectId;
  pertanyaan: string;
  pilihan: readonly string[];
  indeksBenar: number;
  fingerprint: string;
  normalizedStem: string;
  tokens: string[];
  numberSig: string;
  normalizedCorrectOption: string;
}

export function createDuplicatePoolEntry(item: {
  id: string;
  kelas: GradeLevel;
  mataPelajaran: SubjectId;
  pertanyaan: string;
  pilihan: readonly string[];
  indeksBenar: number;
}): DuplicatePoolEntry {
  return {
    id: item.id,
    kelas: item.kelas,
    mataPelajaran: item.mataPelajaran,
    pertanyaan: item.pertanyaan,
    pilihan: item.pilihan,
    indeksBenar: item.indeksBenar,
    fingerprint: buildQuestionContentFingerprint(item),
    normalizedStem: normalizeTextForCompare(item.pertanyaan),
    tokens: extractMeaningfulTokens(item.pertanyaan),
    numberSig: extractNumberSignature(item.pertanyaan),
    normalizedCorrectOption: normalizeTextForCompare(item.pilihan[item.indeksBenar] ?? ''),
  };
}

export function findDuplicateOrNearDuplicate(
  candidate: DuplicatePoolEntry,
  pool: readonly DuplicatePoolEntry[]
): { isDuplicate: false } | { isDuplicate: true; kind: 'sama_persis' | 'mirip'; matchedId: string; reason: string } {
  for (const existing of pool) {
    if (existing.fingerprint === candidate.fingerprint) {
      return {
        isDuplicate: true,
        kind: 'sama_persis',
        matchedId: existing.id,
        reason: `Soal sama persis dengan soal yang sudah ada (${existing.id}).`,
      };
    }

    if (existing.kelas !== candidate.kelas || existing.mataPelajaran !== candidate.mataPelajaran) {
      continue;
    }

    if (existing.normalizedStem && existing.normalizedStem === candidate.normalizedStem) {
      return {
        isDuplicate: true,
        kind: 'sama_persis',
        matchedId: existing.id,
        reason: `Teks pertanyaan sama persis dengan soal yang sudah ada (${existing.id}).`,
      };
    }

    // Jika keduanya memuat angka yang berbeda (mis. 12 × 4 vs 15 × 6), jangan anggap duplikat
    if (candidate.numberSig && existing.numberSig && candidate.numberSig !== existing.numberSig) {
      continue;
    }

    if (candidate.tokens.length >= 4 && existing.tokens.length >= 4) {
      const sim = diceSimilarity(candidate.tokens, existing.tokens);
      if (sim >= 0.85) {
        return {
          isDuplicate: true,
          kind: 'mirip',
          matchedId: existing.id,
          reason: `Pertanyaan sangat mirip (${Math.round(sim * 100)}%) dengan soal yang sudah ada (${existing.id}).`,
        };
      }
      if (
        sim >= 0.74 &&
        candidate.normalizedCorrectOption.length >= 3 &&
        candidate.normalizedCorrectOption === existing.normalizedCorrectOption
      ) {
        return {
          isDuplicate: true,
          kind: 'mirip',
          matchedId: existing.id,
          reason: `Pertanyaan dan jawaban benar sangat mirip dengan soal yang sudah ada (${existing.id}).`,
        };
      }
    }
  }

  return { isDuplicate: false };
}

// =========================================================================
// ANALISIS KUALITAS (TANDA KUNING + TANDA MERAH HITUNGAN)
// =========================================================================

export interface QuestionRequestContext {
  kelas?: GradeLevel;
  mataPelajaran?: SubjectId;
  allowedKodePeta?: string[];
  allowedTopics?: string[];
}

function explanationMentionsCorrectAnswer(explanation: string, correctOption: string): boolean {
  const normExp = normalizeTextForCompare(explanation);
  const normAns = normalizeTextForCompare(correctOption);
  if (!normExp || !normAns) return false;

  if (normExp.includes(normAns)) return true;

  // Cek angka penting pada jawaban benar (mis. "Rp120.000" -> "120000" atau "120 000")
  const rawNums = correctOption.match(/\d+(?:[.,]\d+)*/g);
  if (rawNums && rawNums.length > 0) {
    const compactExp = explanation.replace(/\./g, '').toLowerCase();
    const allNumsFound = rawNums.every((n) => {
      const compactNum = n.replace(/\./g, '').toLowerCase();
      return compactExp.includes(compactNum);
    });
    if (allNumsFound) return true;
  }

  // Cek kemunculan kata kunci bermakna dari jawaban benar di penjelasan
  const ansTokens = extractMeaningfulTokens(correctOption).filter((w) => w.length >= 3);
  if (ansTokens.length === 0) return false;
  let matched = 0;
  for (const tok of ansTokens) {
    if (normExp.includes(tok)) matched += 1;
  }
  return matched / ansTokens.length >= 0.6;
}

export function analyzeQuestionQuality(
  q: {
    kelas: GradeLevel;
    mataPelajaran: SubjectId;
    kodePeta: string;
    topik: string;
    pertanyaan: string;
    pilihan: readonly [string, string, string, string];
    indeksBenar: 0 | 1 | 2 | 3;
    penjelasan: string;
  },
  context?: QuestionRequestContext
): BankSoalCheckReport {
  const tandaKuning: string[] = [];

  // 1. Jawaban benar jauh lebih panjang dari 3 pilihan lain
  const correctOpt = q.pilihan[q.indeksBenar] ?? '';
  const correctLen = correctOpt.trim().length;
  const otherLens = q.pilihan
    .filter((_, idx) => idx !== q.indeksBenar)
    .map((o) => o.trim().length);
  const avgOtherLen = (otherLens[0] + otherLens[1] + otherLens[2]) / 3;
  const maxOtherLen = Math.max(...otherLens);

  if (
    (correctLen >= 22 && correctLen > avgOtherLen * 1.55 && correctLen - maxOtherLen >= 10) ||
    (correctLen >= 18 && maxOtherLen > 0 && correctLen >= maxOtherLen * 1.75)
  ) {
    tandaKuning.push(
      `Jawaban benar (${correctLen} huruf) jauh lebih panjang dari 3 pilihan lain (rata-rata ${Math.round(avgOtherLen)} huruf). Sebaiknya panjang pilihan diseimbangkan.`
    );
  }

  // 2. Kelas, mata pelajaran, atau topik tidak cocok dengan yang diminta
  if (context) {
    if (context.kelas && q.kelas !== context.kelas) {
      tandaKuning.push(
        `Kelas pada soal (Kelas ${q.kelas}) berbeda dari kelas yang diminta (Kelas ${context.kelas}).`
      );
    }
    if (context.mataPelajaran && q.mataPelajaran !== context.mataPelajaran) {
      tandaKuning.push(
        `Mata pelajaran pada soal (${q.mataPelajaran}) berbeda dari yang diminta (${context.mataPelajaran}).`
      );
    }
    const allowedKodes = (context.allowedKodePeta ?? []).map((k) => k.trim().toLowerCase()).filter(Boolean);
    const allowedTopics = (context.allowedTopics ?? []).map((t) => normalizeTextForCompare(t)).filter(Boolean);
    if (allowedKodes.length > 0 || allowedTopics.length > 0) {
      const kodeMatches =
        Boolean(q.kodePeta) && allowedKodes.includes(q.kodePeta.trim().toLowerCase());
      const normTopic = normalizeTextForCompare(q.topik);
      const topicMatches =
        Boolean(normTopic) &&
        allowedTopics.some((t) => t === normTopic || t.includes(normTopic) || normTopic.includes(t));
      if (!kodeMatches && !topicMatches) {
        tandaKuning.push(
          `Topik/kode peta pada soal ("${q.topik}"${q.kodePeta ? ` / ${q.kodePeta}` : ''}) tidak cocok dengan topik yang diminta.`
        );
      }
    }
  }

  // 3. Penjelasan tidak menyebut isi jawaban benar
  if (!explanationMentionsCorrectAnswer(q.penjelasan, correctOpt)) {
    tandaKuning.push(
      'Penjelasan belum menyebut isi jawaban benar secara jelas. Sebaiknya perjelas alasan jawaban benar.'
    );
  }

  // 4. Pemeriksaan hitungan sederhana dengan kode aman (tanpa eval)
  const arith = checkArithmeticQuestion(q);

  return {
    statusHitungan: arith.statusHitungan,
    catatanHitungan: arith.catatanHitungan,
    tandaKuning,
    tandaMerah: arith.tandaMerah,
  };
}

// =========================================================================
// PEMBUAT TEKS PERMINTAAN SOAL UNTUK AI DI LUAR GAME (TANPA DATA SISWA)
// =========================================================================

export interface ExternalPromptParams {
  kelas: GradeLevel;
  mataPelajaran: SubjectId;
  selectedPeta: PetaKurikulumItem[];
  totalCount: 10 | 20 | 40;
  distribution: Record<1 | 2 | 3 | 4, number>;
  existingQuestions: Array<{ pertanyaan: string; topik: string; tingkat: 1 | 2 | 3 | 4 }>;
}

export function buildExternalAiPrompt(params: ExternalPromptParams): string {
  const { kelas, mataPelajaran, selectedPeta, totalCount, distribution, existingQuestions } = params;
  const fase = getFaseUntukKelas(kelas);
  const jenjang = kelas <= 6 ? 'SD' : 'SMP';
  const subjectInfo = getSubjectById(mataPelajaran);
  const firstPeta = selectedPeta[0];

  const topikLines = selectedPeta.map((item, idx) => {
    const lines = [
      `${idx + 1}. Kode Peta: ${item.kode}`,
      `   - Elemen CP: ${item.elemenCp}`,
      `   - Topik: ${item.topik}`,
      `   - Tujuan Pembelajaran: ${item.tujuanPembelajaran}`,
    ];
    if (item.teksCpResmi.trim().length > 0) {
      lines.push(`   - Teks CP Resmi: ${item.teksCpResmi.trim()}`);
    }
    return lines.join('\n');
  });

  const existingPreview = existingQuestions.slice(0, 40);
  const existingLines =
    existingPreview.length > 0
      ? existingPreview.map(
          (q, idx) => `${idx + 1}. [T${q.tingkat} · ${q.topik}] ${q.pertanyaan}`
        )
      : ['(Belum ada soal sebelumnya untuk topik yang dipilih.)'];

  const languageRule =
    mataPelajaran === 'bahasa_inggris'
      ? `Bahasa soal dan 4 pilihan jawaban boleh berbahasa Inggris yang sederhana sesuai usia siswa ${jenjang} Kelas ${kelas}, tetapi field "penjelasan" dan "contohSingkat" WAJIB berbahasa Indonesia yang ramah, sederhana, dan sopan.`
      : `Semua teks (pertanyaan, 4 pilihan jawaban, penjelasan, dan contoh singkat) WAJIB berbahasa Indonesia yang sederhana, ramah, sopan, dan sesuai usia siswa ${jenjang} Kelas ${kelas}.`;

  const exampleJson = JSON.stringify(
    [
      {
        kodePeta: firstPeta?.kode ?? '',
        kelas,
        mataPelajaran,
        topik: firstPeta?.topik ?? 'Nama Topik',
        tingkat: 1,
        pertanyaan: 'Tulis pertanyaan jelas di sini tanpa tag HTML?',
        pilihan: [
          'Pilihan jawaban A dengan panjang seimbang',
          'Pilihan jawaban B dengan panjang seimbang',
          'Pilihan jawaban C dengan panjang seimbang',
          'Pilihan jawaban D dengan panjang seimbang',
        ],
        indeksBenar: 0,
        penjelasan:
          'Jelaskan dengan ramah mengapa pilihan A benar dan sebutkan kembali isi jawaban benarnya.',
        contohSingkat: 'Tulis satu contoh singkat yang dekat dengan kehidupan siswa di Indonesia.',
      },
    ],
    null,
    2
  );

  return [
    `Anda adalah guru dan penyusun soal ${jenjang} di Indonesia (${ACUAN_CP_LABEL}).`,
    `Tolong buatkan tepat ${totalCount} soal pilihan ganda baru dalam format JSON murni sesuai spesifikasi berikut.`,
    '',
    '=== IDENTITAS MATERI ===',
    `- Fase: Fase ${fase}`,
    `- Jenjang / Kelas: ${jenjang} Kelas ${kelas}`,
    `- Mata Pelajaran: ${subjectInfo.name} (nilai field mataPelajaran: "${mataPelajaran}")`,
    `- Total Soal Diminta: ${totalCount} soal`,
    '',
    '=== PEMBAGIAN TINGKAT KESULITAN ===',
    `- Tingkat 1 (${ARTI_TINGKAT_KESULITAN[1].nama}): ${distribution[1]} soal — ${ARTI_TINGKAT_KESULITAN[1].penjelasan}`,
    `- Tingkat 2 (${ARTI_TINGKAT_KESULITAN[2].nama}): ${distribution[2]} soal — ${ARTI_TINGKAT_KESULITAN[2].penjelasan}`,
    `- Tingkat 3 (${ARTI_TINGKAT_KESULITAN[3].nama}): ${distribution[3]} soal — ${ARTI_TINGKAT_KESULITAN[3].penjelasan}`,
    `- Tingkat 4 (${ARTI_TINGKAT_KESULITAN[4].nama}): ${distribution[4]} soal — ${ARTI_TINGKAT_KESULITAN[4].penjelasan}`,
    '',
    '=== TOPIK & PETA KURIKULUM YANG DIMINTA ===',
    ...topikLines,
    '',
    '=== ATURAN MUTU SOAL (WAJIB DIPATUHI) ===',
    `1. ${languageRule}`,
    '2. Setiap soal memiliki tepat 4 pilihan jawaban yang berbeda dan tepat 1 jawaban benar (indeksBenar: 0 untuk A, 1 untuk B, 2 untuk C, 3 untuk D). Buat 3 pengecoh dari kesalahan umum siswa, dan usahakan panjang keempat pilihan seimbang.',
    '3. DILARANG memakai pilihan "Semua benar", "Semua salah", "A dan B benar", atau sejenisnya. DILARANG membuat soal yang bergantung pada gambar, tabel visual, atau diagram yang tidak ditulis di teks.',
    '4. Field "penjelasan" wajib menyebut isi jawaban benar dan menjelaskan alasannya secara singkat. Field "contohSingkat" wajib berisi 1 contoh singkat yang mudah dipahami siswa.',
    '5. Gunakan konteks kehidupan Indonesia yang beragam (nama anak, daerah, aktivitas) dengan penuh hormat, tanpa stereotip suku, agama, daerah, atau gender.',
    '6. Hindari fakta yang mudah berubah dari waktu ke waktu (misalnya jumlah provinsi terbaru, nama pejabat yang sedang menjabat, atau harga pasar saat ini).',
    '7. Semua teks harus berupa teks biasa (plain text). DILARANG menyisipkan tag HTML seperti <b>, <i>, <br>, atau <script>.',
    '',
    '=== DAFTAR SOAL YANG SUDAH ADA (JANGAN DIULANG ATAU DIPARAFRASA SAMA) ===',
    ...existingLines,
    '',
    '=== FORMAT KELUARAN JSON ===',
    'Balas HANYA dengan array JSON yang valid (boleh di dalam blok ```json ... ```). Jangan menambahkan catatan panjang di luar JSON.',
    'Pastikan setiap objek memiliki kunci persis seperti contoh berikut:',
    '```json',
    exampleJson,
    '```',
  ].join('\n');
}
