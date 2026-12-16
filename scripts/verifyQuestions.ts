import {
  buildBattleQuestions,
  generateDynamicMathQuestion,
  getAllCurriculumQuestions,
  getGradesForTier,
  getSubjectsForTier,
  resetBattleQuestionHistory,
  shuffleWithCorrect,
  type TaggedQuestion,
} from '../src/data/curriculum';
import { getAllCulturalQuestions } from '../src/data/cultureIndonesia';
import { getAllLandmarkQuestions } from '../src/data/indonesiaLandmarks';
import { shuffleQuestionOptions } from '../src/utils/quizShuffle';
import type { GradeLevel, QuestionItem, SchoolTier } from '../src/types/game';

let totalChecked = 0;
const failures: string[] = [];

function assertQuestionValid(q: QuestionItem, source: string): void {
  totalChecked += 1;

  if (!Array.isArray(q.options) || q.options.length !== 4) {
    failures.push(`[${source}] ${q.id}: jumlah pilihan bukan 4 (${q.options?.length})`);
    return;
  }

  const trimmed = q.options.map((o) => o.trim());
  if (trimmed.some((o) => o.length === 0)) {
    failures.push(`[${source}] ${q.id}: ada pilihan kosong`);
  }

  const distinct = new Set(trimmed);
  if (distinct.size !== 4) {
    failures.push(`[${source}] ${q.id}: pilihan duplikat -> ${JSON.stringify(q.options)}`);
  }

  if (trimmed.some((o) => o.includes('*'))) {
    failures.push(`[${source}] ${q.id}: ditemukan tanda '*' pada pilihan -> ${JSON.stringify(q.options)}`);
  }

  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) {
    failures.push(`[${source}] ${q.id}: correctIndex tidak valid (${q.correctIndex})`);
    return;
  }

  const originalAnswer = q.options[q.correctIndex];
  const shuffled = shuffleQuestionOptions(q);
  const shuffledAnswer = shuffled.options[shuffled.correctIndex];

  if (shuffledAnswer !== originalAnswer) {
    failures.push(
      `[${source}] ${q.id}: correctIndex rusak setelah diacak (asli="${originalAnswer}", baru="${shuffledAnswer}")`
    );
  }

  const shuffledSet = new Set(shuffled.options);
  if (shuffledSet.size !== 4 || !q.options.every((opt) => shuffledSet.has(opt))) {
    failures.push(`[${source}] ${q.id}: isi pilihan berubah setelah diacak`);
  }
}

// 1. Check all static curriculum questions
const curriculumBank = getAllCurriculumQuestions();
const allCurriculumList: Array<{ subject: string; q: TaggedQuestion }> = [];
const idToTagged = new Map<string, TaggedQuestion>();
for (const [subject, list] of Object.entries(curriculumBank)) {
  for (const q of list) {
    allCurriculumList.push({ subject, q });
    idToTagged.set(q.id, q);
    assertQuestionValid(q, `curriculum:${subject}`);
  }
}

// 2. Check all cultural questions (40)
const culturalQuestions = getAllCulturalQuestions();
for (const q of culturalQuestions) {
  assertQuestionValid(q, 'cultureIndonesia');
}

// 3. Check all landmark review questions (80)
const landmarkQuestions = getAllLandmarkQuestions();
for (const q of landmarkQuestions) {
  assertQuestionValid(q, 'indonesiaLandmarks');
}

// 4. Explicitly test the 3-4-5 Pythagoras duplicate-distractor regression in shuffleWithCorrect
for (let i = 0; i < 200; i++) {
  const pyth = shuffleWithCorrect('5 cm', ['7 cm', '4 cm', '7 cm']);
  assertQuestionValid(
    {
      id: `regression-pyth-345-${i}`,
      question: 'Segitiga siku-siku 3 cm dan 4 cm',
      options: pyth.options,
      correctIndex: pyth.correctIndex,
      explanation: 'c = 5 cm',
      difficulty: 1,
      topic: 'Pythagoras',
    },
    'regression:pyth-345'
  );
  if (pyth.options[pyth.correctIndex] !== '5 cm') {
    failures.push(`[regression:pyth-345] correctIndex tidak menunjuk "5 cm"`);
  }
  if (!pyth.options.every((opt) => /^\d+\s+cm$/.test(opt))) {
    failures.push(`[regression:pyth-345] satuan pengecoh tidak seragam: ${JSON.stringify(pyth.options)}`);
  }
}

// 5. Check dynamic math generator across all grades 4..9 and difficulties 1..4
const allGrades: GradeLevel[] = [4, 5, 6, 7, 8, 9];
const allDifficulties: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];
const dynamicTopicsByGradeDiff = new Map<string, Set<string>>();

for (const grade of allGrades) {
  for (const diff of allDifficulties) {
    const key = `${grade}-${diff}`;
    dynamicTopicsByGradeDiff.set(key, new Set());
    for (let i = 0; i < 50; i++) {
      const q = generateDynamicMathQuestion(grade, diff, i);
      dynamicTopicsByGradeDiff.get(key)!.add(q.topic);
      assertQuestionValid(q, `dynamic-math:kelas${grade}-diff${diff}`);
    }
  }
}

// 6. Check strict grade ceiling + no duplicates in battle + unseen priority across consecutive battles
const tiers: SchoolTier[] = ['SD', 'SMP'];
let gradeCeilingChecks = 0;
let antiRepeatChecks = 0;

for (const tier of tiers) {
  const grades = getGradesForTier(tier);
  const subjects = getSubjectsForTier(tier);
  for (const grade of grades) {
    for (const subjectInfo of subjects) {
      resetBattleQuestionHistory();
      const subject = subjectInfo.id;
      const eligiblePool = curriculumBank[subject].filter((q) => {
        const sameTierGrades: GradeLevel[] = grade <= 6 ? [4, 5, 6] : [7, 8, 9];
        const allowedGrades = sameTierGrades.filter((g) => g <= grade);
        return q.grades.some((g) => allowedGrades.includes(g)) && Math.min(...q.grades) <= grade;
      });

      const battle1 = buildBattleQuestions(grade, subject, 2, 10);
      gradeCeilingChecks += 1;

      const seenInBattle1 = new Set<string>();
      for (const q of battle1) {
        assertQuestionValid(q, `battle1:${subject}:k${grade}`);
        const baseId = q.id.replace(/-r\d+$/, '');
        const tagged = idToTagged.get(baseId);
        if (tagged) {
          // Strict grade ceiling check: never from a strictly higher grade
          if (Math.min(...tagged.grades) > grade) {
            failures.push(
              `[grade-ceiling] Kelas ${grade} (${subject}) mendapat soal kelas lebih tinggi: ${tagged.id} (grades=${JSON.stringify(tagged.grades)})`
            );
          }
          // Duplicate check within one battle while other curated questions exist
          if (seenInBattle1.has(baseId) && seenInBattle1.size < eligiblePool.length) {
            failures.push(
              `[no-repeat-in-battle] Kelas ${grade} (${subject}) mengulang ${baseId} padahal masih ada soal lain`
            );
          }
          seenInBattle1.add(baseId);
        }
      }

      // Battle 2: if unseen curated questions remain, battle 2 should prioritize them before repeating battle 1
      const unseenRemaining = eligiblePool.filter((q) => !seenInBattle1.has(q.id));
      if (unseenRemaining.length > 0) {
        antiRepeatChecks += 1;
        const battle2 = buildBattleQuestions(grade, subject, 2, Math.min(6, unseenRemaining.length));
        const battle2CuratedIds = battle2
          .map((q) => q.id.replace(/-r\d+$/, ''))
          .filter((id) => idToTagged.has(id));
        const repeatedTooEarly = battle2CuratedIds.filter((id) => seenInBattle1.has(id));
        if (repeatedTooEarly.length > 0) {
          failures.push(
            `[prefer-unseen] Kelas ${grade} (${subject}) mengulang ${repeatedTooEarly.join(', ')} di pertarungan ke-2 padahal masih ada ${unseenRemaining.length} soal belum muncul`
          );
        }
      }
    }
  }
}

// 7. 10,000-shuffle uniformity distribution test
const TRIALS = 10_000;
const counts = [0, 0, 0, 0];
const sampleLandmark = landmarkQuestions[0];
const expectedAnswer = sampleLandmark.options[sampleLandmark.correctIndex];

for (let t = 0; t < TRIALS; t++) {
  const shuffled = shuffleQuestionOptions(sampleLandmark);
  if (shuffled.options[shuffled.correctIndex] !== expectedAnswer) {
    failures.push(`[10k-shuffle] Iterasi ${t}: jawaban benar tidak cocok setelah diacak`);
    break;
  }
  counts[shuffled.correctIndex] += 1;
}

const expectedPerSlot = TRIALS / 4;
const chiSquare = counts.reduce((acc, c) => acc + ((c - expectedPerSlot) ** 2) / expectedPerSlot, 0);
const percentages = counts.map((c) => (c / TRIALS) * 100);

// Chi-square critical value for df=3 at p=0.001 is 16.266
if (chiSquare >= 16.27 || percentages.some((p) => p < 23 || p > 27)) {
  failures.push(
    `[10k-shuffle] Distribusi tidak merata: counts=${JSON.stringify(counts)}, chi²=${chiSquare.toFixed(2)}`
  );
}

// Print report
console.log('=== LAPORAN PEMERIKSAAN SISTEM SOAL ODYSSEY PELAJAR NUSANTARA ===');
console.log(`Soal kurikulum statis : ${allCurriculumList.length} soal (8 mata pelajaran)`);
console.log(`Soal budaya daerah    : ${culturalQuestions.length} soal`);
console.log(`Soal rumah adat/ikonik: ${landmarkQuestions.length} soal`);
console.log(`Soal matematika dinamis: ${allGrades.length * allDifficulties.length * 50} sampel (kelas 4-9, diff 1-4)`);
console.log(`Total soal diperiksa  : ${totalChecked} soal`);
console.log(`Cek batas kelas       : ${gradeCeilingChecks} kombinasi jenjang-kelas-mapel`);
console.log(`Cek prioritas belum muncul: ${antiRepeatChecks} skenario pertarungan beruntun`);
console.log('');
console.log(`Uji sebaran ${TRIALS.toLocaleString('id-ID')}x pengacakan posisi jawaban benar:`);
console.log(`  Posisi A (0): ${counts[0]} (${percentages[0].toFixed(2)}%)`);
console.log(`  Posisi B (1): ${counts[1]} (${percentages[1].toFixed(2)}%)`);
console.log(`  Posisi C (2): ${counts[2]} (${percentages[2].toFixed(2)}%)`);
console.log(`  Posisi D (3): ${counts[3]} (${percentages[3].toFixed(2)}%)`);
console.log(`  Chi-square (χ²): ${chiSquare.toFixed(3)} (batas seragam < 16.27)`);
console.log('');

if (failures.length > 0) {
  console.error(`GAGAL: Ditemukan ${failures.length} masalah:`);
  for (const f of failures.slice(0, 20)) {
    console.error(`  - ${f}`);
  }
  process.exit(1);
}

console.log('HASIL: SEMUA PEMERIKSAAN LULUS (0 kesalahan).');
