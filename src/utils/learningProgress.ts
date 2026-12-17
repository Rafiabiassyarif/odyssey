import type {
  BattleTimerMode,
  BodyStyle,
  GradeLevel,
  LearningProgressData,
  PlayerProfile,
  QuestionItem,
  SchoolTier,
  SpokenGreetingEntry,
  SubjectId,
  TopicMasteryRecord,
  WrongQuestionEntry,
} from '../types/game';
import { getStageCulture } from '../data/cultureIndonesia';
import { getStageLandmarkSites } from '../data/indonesiaLandmarks';
import { DEFAULT_CUSTOMIZATION, STARTER_UNLOCKED_ITEMS } from '../data/customization';
import { DEFAULT_INVENTORY, DEFAULT_UPGRADES } from '../data/itemsAndSkills';
import { getGradesForTier, getMergedQuestionById, getSubjectsForTier } from '../data/curriculum';
import { isBuiltinQuestionDisabled } from './bankSoalRuntime';
import { shuffleQuestionOptions } from './quizShuffle';
import { isAdminModeActive } from './adminRuntime';
import { contentStageOf, getTotalStages } from '../data/stageContent';

export const PROFILE_STORAGE_KEY = 'odyssey_pelajar_profile_v1';
export const SEEN_STORIES_STORAGE_KEY = 'petualangan_nusantara_seen_stories_v1';
export const LIVE_CULTURE_STORAGE_KEY = 'odyssey_live_culture_progress_v1';
export const ACTIVE_PLAY_BREAK_MS = 30 * 60 * 1000;

export function createEmptyLearningProgress(): LearningProgressData {
  return {
    culturalActivityStages: [],
    visitedStages: [],
    spokenGreetings: {},
    topicMastery: {},
    wrongQueue: [],
  };
}

/**
 * Batas atas nomor stage untuk validasi/sanitasi data simpanan. Sengaja longgar (min. 500,
 * sama dengan normalizeSavedProfile) supaya progres stage tambahan (21+) tidak terhapus
 * ketika konten tambahan gagal dimuat dan getTotalStages() sementara kembali ke 20.
 */
function stageUpperBound(): number {
  return Math.max(getTotalStages(), 500);
}

function sanitizeCountMap<T extends object>(raw: unknown, defaults: T): T {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...defaults };
  const out = { ...defaults } as Record<string, number>;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0) out[k] = Math.min(v, 9999);
  }
  return out as T;
}

export function getNormalizedLearningProgress(profile: PlayerProfile): LearningProgressData {
  const lp = profile.learningProgress;
  const completedStages = Object.entries(profile.completedLevels ?? {})
    .filter(([, p]) => p?.completed)
    .map(([k]) => Number(k))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= stageUpperBound());

  const culturalSet = new Set<number>([
    ...(lp?.culturalActivityStages ?? []),
    ...(profile.discoveredCultures ?? []),
  ]);

  const visitedSet = new Set<number>([
    ...(lp?.visitedStages ?? []),
    ...(profile.discoveredCultures ?? []),
    ...completedStages,
  ]);

  return {
    culturalActivityStages: Array.from(culturalSet).sort((a, b) => a - b),
    visitedStages: Array.from(visitedSet).sort((a, b) => a - b),
    spokenGreetings: lp?.spokenGreetings ? { ...lp.spokenGreetings } : {},
    topicMastery: lp?.topicMastery ? { ...lp.topicMastery } : {},
    wrongQueue: Array.isArray(lp?.wrongQueue) ? lp.wrongQueue : [],
  };
}

export function getBattleTimerMode(profile: PlayerProfile | null | undefined): BattleTimerMode {
  return profile?.battleTimerMode === 'tantangan' ? 'tantangan' : 'santai';
}

/**
 * Checks whether the player can challenge the stage boss:
 * - Already won this stage before -> unlocked
 * - Completed at least 1 cultural activity at this stage -> unlocked
 */
export function canChallengeStageBoss(
  profile: PlayerProfile,
  levelNumber: number,
  sessionCulturalDone = false
): boolean {
  if (isAdminModeActive()) return true;
  if (sessionCulturalDone) return true;
  if (profile.completedLevels?.[levelNumber]?.completed) return true;
  if (profile.discoveredCultures?.includes(levelNumber)) return true;
  if (profile.learningProgress?.culturalActivityStages?.includes(levelNumber)) return true;
  return false;
}

export function markStageVisited(profile: PlayerProfile, levelNumber: number): PlayerProfile {
  const lp = getNormalizedLearningProgress(profile);
  if (lp.visitedStages.includes(levelNumber)) {
    return profile.learningProgress ? profile : { ...profile, learningProgress: lp };
  }
  return {
    ...profile,
    learningProgress: {
      ...lp,
      visitedStages: [...lp.visitedStages, levelNumber].sort((a, b) => a - b),
    },
  };
}

export function markCulturalActivityDone(profile: PlayerProfile, levelNumber: number): PlayerProfile {
  const lp = getNormalizedLearningProgress(profile);
  const discoveredSet = new Set<number>([...(profile.discoveredCultures ?? []), levelNumber]);
  const culturalSet = new Set<number>([...lp.culturalActivityStages, levelNumber]);
  const visitedSet = new Set<number>([...lp.visitedStages, levelNumber]);

  return {
    ...profile,
    discoveredCultures: Array.from(discoveredSet).sort((a, b) => a - b),
    learningProgress: {
      ...lp,
      culturalActivityStages: Array.from(culturalSet).sort((a, b) => a - b),
      visitedStages: Array.from(visitedSet).sort((a, b) => a - b),
    },
  };
}

export function recordSpokenGreeting(
  profile: PlayerProfile,
  levelNumber: number,
  custom?: { phrase?: string; meaning?: string; audioId?: string }
): PlayerProfile {
  const lp = getNormalizedLearningProgress(profile);
  const culture = getStageCulture(levelNumber);
  const sites = getStageLandmarkSites(levelNumber);
  const stTag = String(contentStageOf(levelNumber)).padStart(2, '0');

  const rawPhrase = (custom?.phrase ?? culture.greetingPhrase).trim();
  const cleanPhrase =
    rawPhrase && !rawPhrase.includes('PERLU_DICEK') ? rawPhrase : culture.greetingPhrase;
  const cleanMeaning = (custom?.meaning ?? culture.greetingMeaning).trim();

  const existing = lp.spokenGreetings[levelNumber];
  const entry: SpokenGreetingEntry = {
    level: levelNumber,
    phrase: cleanPhrase,
    meaning: cleanMeaning,
    languageName: culture.languageName,
    guideName: sites.traditionalHouse.guideName,
    guideGender: sites.traditionalHouse.guideGender,
    audioId: custom?.audioId ?? existing?.audioId ?? `stage${stTag}/s${stTag}_atlas_sapaan`,
    unlockedAt: existing?.unlockedAt ?? Date.now(),
  };

  return {
    ...profile,
    learningProgress: {
      ...lp,
      visitedStages: lp.visitedStages.includes(levelNumber)
        ? lp.visitedStages
        : [...lp.visitedStages, levelNumber].sort((a, b) => a - b),
      spokenGreetings: {
        ...lp.spokenGreetings,
        [levelNumber]: entry,
      },
    },
  };
}

/**
 * Records topic mastery AND updates the spaced-review wrong queue:
 * - Wrong answer: adds/resets `correctStreak` to 0 so the question returns in later stages/battles.
 * - Right answer: increments `correctStreak`; removes from queue once answered correctly 2 times!
 */
export function recordQuestionOutcome(
  profile: PlayerProfile,
  question: QuestionItem,
  isCorrect: boolean,
  stageLevel: number
): PlayerProfile {
  const lp = getNormalizedLearningProgress(profile);
  const topicKey = question.topic.trim() || 'Umum';
  const prevTopic = lp.topicMastery[topicKey];

  const updatedTopic: TopicMasteryRecord = {
    topic: topicKey,
    subjectId: prevTopic?.subjectId ?? (question.isCulturalBonus ? undefined : profile.subject),
    correct: (prevTopic?.correct ?? 0) + (isCorrect ? 1 : 0),
    attempts: (prevTopic?.attempts ?? 0) + 1,
    lastUpdated: Date.now(),
  };

  // Soal daur ulang memakai id `${id}-r${n}`; simpan dengan id asli agar tidak tercatat ganda.
  const strippedId = question.id.replace(/-r\d+$/, '');
  const canonicalId =
    strippedId !== question.id && getMergedQuestionById(strippedId) ? strippedId : question.id;
  const nextQueue = [...lp.wrongQueue];
  const existingIdx = nextQueue.findIndex((item) => item.id === canonicalId);

  if (isCorrect) {
    if (existingIdx >= 0) {
      const nextStreak = nextQueue[existingIdx].correctStreak + 1;
      if (nextStreak >= 2) {
        nextQueue.splice(existingIdx, 1);
      } else {
        nextQueue[existingIdx] = {
          ...nextQueue[existingIdx],
          correctStreak: nextStreak,
          updatedAt: Date.now(),
        };
      }
    }
  } else {
    const cleanQuestion: QuestionItem = {
      id: canonicalId,
      question: question.question,
      options: [...question.options] as [string, string, string, string],
      correctIndex: question.correctIndex,
      explanation: question.explanation,
      shortExample: question.shortExample,
      difficulty: question.difficulty,
      topic: question.topic,
      isCulturalBonus: question.isCulturalBonus,
      isStageExperience: question.isStageExperience,
    };

    if (existingIdx >= 0) {
      nextQueue[existingIdx] = {
        ...nextQueue[existingIdx],
        question: cleanQuestion,
        sourceLevel: stageLevel,
        subjectId: question.isCulturalBonus || question.isStageExperience ? undefined : profile.subject,
        wrongCount: nextQueue[existingIdx].wrongCount + 1,
        correctStreak: 0,
        updatedAt: Date.now(),
      };
    } else {
      nextQueue.push({
        id: canonicalId,
        question: cleanQuestion,
        sourceLevel: stageLevel,
        subjectId: question.isCulturalBonus || question.isStageExperience ? undefined : profile.subject,
        wrongCount: 1,
        correctStreak: 0,
        updatedAt: Date.now(),
      });
    }
  }

  return {
    ...profile,
    learningProgress: {
      ...lp,
      visitedStages: lp.visitedStages.includes(stageLevel)
        ? lp.visitedStages
        : [...lp.visitedStages, stageLevel].sort((a, b) => a - b),
      topicMastery: {
        ...lp.topicMastery,
        [topicKey]: updatedTopic,
      },
      wrongQueue: nextQueue.slice(-40),
    },
  };
}

/**
 * Selects up to `limit` queued wrong questions to practice again (preferring items from earlier stages).
 */
export function pickReviewQuestionsForStage(
  profile: PlayerProfile,
  currentLevel: number,
  limit = 3
): Array<{ question: QuestionItem; correctStreak: number }> {
  const queue = (profile.learningProgress?.wrongQueue ?? []).filter(
    (entry) =>
      !isBuiltinQuestionDisabled(entry.id) && (!entry.subjectId || entry.subjectId === profile.subject)
  );
  if (queue.length === 0) return [];

  const fromOtherStages = queue.filter((q) => q.sourceLevel !== currentLevel);
  const fromSameStage = queue.filter((q) => q.sourceLevel === currentLevel);
  const ordered = [
    ...fromOtherStages.sort((a, b) => a.updatedAt - b.updatedAt),
    ...fromSameStage.sort((a, b) => a.updatedAt - b.updatedAt),
  ];

  return ordered.slice(0, limit).map((entry) => {
    const latestFromBank = getMergedQuestionById(entry.id);
    const resolvedQuestion: QuestionItem = latestFromBank
      ? {
          ...entry.question,
          question: latestFromBank.question,
          options: [...latestFromBank.options] as [string, string, string, string],
          correctIndex: latestFromBank.correctIndex,
          explanation: latestFromBank.explanation,
          shortExample: latestFromBank.shortExample,
          difficulty: latestFromBank.difficulty,
          topic: latestFromBank.topic,
        }
      : entry.question;
    return {
      question: shuffleQuestionOptions(resolvedQuestion),
      correctStreak: entry.correctStreak,
    };
  });
}

/**
 * Produces a gentle regional guide explanation and 1 short concrete example (no AI calls, zero invented facts).
 */
export function buildWrongAnswerGuidance(
  question: QuestionItem,
  stageLevel?: number
): {
  guideName: string;
  gentleIntro: string;
  explanation: string;
  correctAnswer: string;
  shortExample: string;
} {
  const sites = getStageLandmarkSites(stageLevel ?? 1);
  const guideName = sites.traditionalHouse.guideName;
  const correctAnswer = question.options[question.correctIndex] ?? '';
  const topicLower = question.topic.toLowerCase();

  let shortExample = question.shortExample ?? '';

  if (!shortExample) {
    if (topicLower.includes('pecahan') || topicLower.includes('desimal') || topicLower.includes('persen')) {
      shortExample =
        'Jika 1 kue dibagi 4 bagian sama besar lalu diambil 1 potong, nilainya adalah 1/4 atau 25%.';
    } else if (topicLower.includes('fpb') || topicLower.includes('kpk') || topicLower.includes('kelipatan') || topicLower.includes('faktor')) {
      shortExample =
        'Kelipatan 4 adalah 4, 8, 12, 16; kelipatan 6 adalah 6, 12, 18. Jadi KPK dari 4 dan 6 adalah 12.';
    } else if (topicLower.includes('persegi') || topicLower.includes('segitiga') || topicLower.includes('lingkaran') || topicLower.includes('bangun') || topicLower.includes('balok') || topicLower.includes('volume')) {
      shortExample =
        'Persegi dengan sisi 5 cm memiliki keliling 4 × 5 = 20 cm dan luas 5 × 5 = 25 cm².';
    } else if (topicLower.includes('kecepatan') || topicLower.includes('jarak') || topicLower.includes('waktu') || topicLower.includes('skala')) {
      shortExample =
        'Jika sepeda melaju 20 km dalam 2 jam, kecepatannya adalah 20 : 2 = 10 km/jam.';
    } else if (topicLower.includes('plsv') || topicLower.includes('aljabar') || topicLower.includes('spldv') || topicLower.includes('kuadrat') || topicLower.includes('gradien')) {
      shortExample =
        'Pada x + 4 = 10, kita kurangi kedua ruas dengan 4 sehingga diperoleh x = 6.';
    } else if (topicLower.includes('pythagoras')) {
      shortExample =
        'Pada segitiga siku-siku dengan sisi siku 3 cm dan 4 cm, sisi miringnya adalah √(3² + 4²) = 5 cm.';
    } else if (topicLower.includes('penjumlahan') || topicLower.includes('pengurangan') || topicLower.includes('perkalian') || topicLower.includes('pembagian') || topicLower.includes('bilangan') || topicLower.includes('hitung') || topicLower.includes('pangkat')) {
      shortExample =
        'Pada operasi campuran seperti 4 + 3 × 2, hitung perkalian dulu (3 × 2 = 6), lalu jumlahkan (4 + 6 = 10).';
    } else if (topicLower.includes('sudut')) {
      shortExample =
        'Sudut 90° disebut sudut siku-siku, lebih kecil dari 90° disebut lancip, dan di antara 90°–180° disebut tumpul.';
    } else if (topicLower.includes('tense') || topicLower.includes('vocabulary') || topicLower.includes('pronoun') || topicLower.includes('grammar') || topicLower.includes('conditional') || topicLower.includes('passive') || topicLower.includes('conjunction') || topicLower.includes('comparison') || topicLower.includes('telling time') || topicLower.includes('text')) {
      shortExample =
        'Dalam Simple Present, subjek tunggal memakai akhiran -s: "She reads a book every morning."';
    } else if (topicLower.includes('kalimat') || topicLower.includes('ejaan') || topicLower.includes('kata baku') || topicLower.includes('sinonim') || topicLower.includes('antonim') || topicLower.includes('majas') || topicLower.includes('pantun') || topicLower.includes('imbuhan') || topicLower.includes('teks')) {
      shortExample =
        'Kata baku yang sesuai KBBI misalnya "apotek" (bukan "apotik") dan "praktik" (bukan "praktek").';
    } else if (topicLower.includes('pancasila') || topicLower.includes('sila') || topicLower.includes('gotong royong') || topicLower.includes('musyawarah') || topicLower.includes('hak') || topicLower.includes('norma') || topicLower.includes('semboyan')) {
      shortExample =
        'Musyawarah di kelas saat memilih ketua kelas mencerminkan sila ke-4 Pancasila.';
    } else if (topicLower.includes('fotosintesis') || topicLower.includes('ekosistem') || topicLower.includes('makhluk') || topicLower.includes('pernapasan') || topicLower.includes('pencernaan') || topicLower.includes('adaptasi') || topicLower.includes('sel') || topicLower.includes('sifat')) {
      shortExample =
        'Tumbuhan hijau melakukan fotosintesis pada daun dengan bantuan cahaya matahari, air, dan karbon dioksida.';
    } else if (topicLower.includes('listrik') || topicLower.includes('cahaya') || topicLower.includes('gaya') || topicLower.includes('newton') || topicLower.includes('energi') || topicLower.includes('kalor') || topicLower.includes('gelombang') || topicLower.includes('tekanan') || topicLower.includes('besaran') || topicLower.includes('tata surya') || topicLower.includes('rotasi')) {
      shortExample =
        'Bola yang diam akan bergerak ketika didorong karena gaya dapat mengubah keadaan gerak benda.';
    } else if (topicLower.includes('biner') || topicLower.includes('algoritma') || topicLower.includes('boolean') || topicLower.includes('komputasional') || topicLower.includes('jaringan') || topicLower.includes('siber') || topicLower.includes('data')) {
      shortExample =
        'Algoritma sederhana membuat teh: siapkan gelas, tuang air panas, celupkan teh, lalu aduk.';
    } else if (topicLower.includes('budaya') || topicLower.includes('kuliner') || topicLower.includes('busana') || topicLower.includes('sapaan') || topicLower.includes('rumah')) {
      shortExample = `Ingat ciri khasnya: "${correctAnswer}" merupakan bagian penting dari topik ${question.topic}.`;
    } else {
      shortExample = `Pegang kata kuncinya: pada topik ${question.topic}, jawaban yang tepat adalah "${correctAnswer}".`;
    }
  }

  return {
    guideName,
    gentleIntro: `Tidak apa-apa, yuk kita pelajari pelan-pelan bersama ${guideName}:`,
    explanation: question.explanation,
    correctAnswer,
    shortExample,
  };
}

/**
 * Classifies topics into mastered vs needs practice from persistent device records.
 */
export function summarizeLearningReport(profile: PlayerProfile): {
  masteredTopics: TopicMasteryRecord[];
  practiceTopics: TopicMasteryRecord[];
  visitedStages: number[];
  wrongQueueCount: number;
} {
  const lp = getNormalizedLearningProgress(profile);
  const pendingTopics = new Set(lp.wrongQueue.map((item) => item.question.topic));
  const allTopics = Object.values(lp.topicMastery).filter((t) => t.attempts > 0);

  const masteredTopics: TopicMasteryRecord[] = [];
  const practiceTopics: TopicMasteryRecord[] = [];

  allTopics.forEach((rec) => {
    const pct = rec.attempts > 0 ? rec.correct / rec.attempts : 0;
    const hasPendingWrong = pendingTopics.has(rec.topic);
    if (!hasPendingWrong && rec.correct >= 2 && pct >= 0.75) {
      masteredTopics.push(rec);
    } else {
      practiceTopics.push(rec);
    }
  });

  masteredTopics.sort((a, b) => b.correct / b.attempts - a.correct / a.attempts || b.correct - a.correct);
  practiceTopics.sort((a, b) => a.correct / a.attempts - b.correct / b.attempts || b.attempts - a.attempts);

  return {
    masteredTopics,
    practiceTopics,
    visitedStages: lp.visitedStages,
    wrongQueueCount: lp.wrongQueue.length,
  };
}

export interface ProgressBackupFile {
  format: 'odyssey_pelajar_backup';
  version: 1;
  exportedAt: string;
  profile: PlayerProfile;
  seenStories?: string[];
  liveCultureProgress?: Record<string, unknown>;
}

export function createProgressBackupPayload(profile: PlayerProfile): ProgressBackupFile {
  let seenStories: string[] = [];
  let liveCultureProgress: Record<string, unknown> = {};

  try {
    const rawStories = window.localStorage.getItem(SEEN_STORIES_STORAGE_KEY);
    if (rawStories) {
      const parsed = JSON.parse(rawStories);
      if (Array.isArray(parsed)) {
        seenStories = parsed.filter((s): s is string => typeof s === 'string');
      }
    }
  } catch {
    // ignore storage read error
  }

  try {
    const rawCulture = window.localStorage.getItem(LIVE_CULTURE_STORAGE_KEY);
    if (rawCulture) {
      const parsed = JSON.parse(rawCulture);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        liveCultureProgress = parsed as Record<string, unknown>;
      }
    }
  } catch {
    // ignore storage read error
  }

  return {
    format: 'odyssey_pelajar_backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    seenStories,
    liveCultureProgress,
  };
}

const VALID_BODY_STYLES: BodyStyle[] = ['putra', 'putri', 'hijab'];
const VALID_TIERS: SchoolTier[] = ['SD', 'SMP'];

function isFiniteNonNegInt(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && Number.isInteger(val) && val >= 0;
}

export interface ImportValidationResult {
  ok: true;
  data: ProgressBackupFile;
}

export interface ImportValidationError {
  ok: false;
  error: string;
}

/**
 * Strictly validates an imported JSON backup file before updating profile or localStorage.
 */
export function validateProgressBackupJson(rawText: string): ImportValidationResult | ImportValidationError {
  if (!rawText || rawText.length > 2_000_000) {
    return { ok: false, error: 'Ukuran file tidak sesuai atau kosong. Pastikan memilih file progres yang benar.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Isi file bukan format JSON yang sah. Pilih file backup dari Odyssey Pelajar.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Struktur file progres tidak dikenali.' };
  }

  const root = parsed as Record<string, unknown>;
  if (root.format !== 'odyssey_pelajar_backup' || root.version !== 1) {
    return { ok: false, error: 'Format atau versi file progres tidak cocok dengan Odyssey Pelajar Nusantara.' };
  }

  if (!root.profile || typeof root.profile !== 'object' || Array.isArray(root.profile)) {
    return { ok: false, error: 'Data profil pelajar tidak ditemukan di dalam file.' };
  }

  const p = root.profile as Record<string, unknown>;
  if (typeof p.name !== 'string' || p.name.trim().length < 2 || p.name.trim().length > 40) {
    return { ok: false, error: 'Nama pelajar pada file tidak valid (harus 2–40 huruf).' };
  }
  if (!VALID_TIERS.includes(p.tier as SchoolTier)) {
    return { ok: false, error: 'Jenjang sekolah pada file harus SD atau SMP.' };
  }
  const tier = p.tier as SchoolTier;
  const allowedGrades = getGradesForTier(tier);
  if (!allowedGrades.includes(p.grade as GradeLevel)) {
    return { ok: false, error: `Kelas pada file tidak sesuai dengan jenjang ${tier}.` };
  }
  const allowedSubjects = getSubjectsForTier(tier, { includeUnavailable: true }).map((s) => s.id);
  if (!allowedSubjects.includes(p.subject as SubjectId)) {
    return { ok: false, error: 'Mata pelajaran pada file tidak dikenal untuk jenjang ini.' };
  }

  if (
    !isFiniteNonNegInt(p.coins) ||
    !isFiniteNonNegInt(p.xp) ||
    !isFiniteNonNegInt(p.totalScore) ||
    !isFiniteNonNegInt(p.totalCorrect) ||
    !isFiniteNonNegInt(p.totalAnswered) ||
    p.totalCorrect > p.totalAnswered
  ) {
    return { ok: false, error: 'Angka skor, koin, EXP, atau jawaban pada file tidak valid.' };
  }

  if (
    typeof p.highestLevelUnlocked !== 'number' ||
    !Number.isInteger(p.highestLevelUnlocked) ||
    p.highestLevelUnlocked < 1 ||
    p.highestLevelUnlocked > stageUpperBound()
  ) {
    return { ok: false, error: 'Stage terbuka tertinggi pada file tidak valid.' };
  }

  if (!p.customization || typeof p.customization !== 'object' || Array.isArray(p.customization)) {
    return { ok: false, error: 'Data tampilan karakter pada file tidak lengkap.' };
  }
  const cust = p.customization as Record<string, unknown>;
  if (!VALID_BODY_STYLES.includes(cust.bodyStyle as BodyStyle)) {
    return { ok: false, error: 'Pilihan karakter (putra/putri/hijab) pada file tidak valid.' };
  }

  if (!p.completedLevels || typeof p.completedLevels !== 'object' || Array.isArray(p.completedLevels)) {
    return { ok: false, error: 'Daftar progres stage pada file tidak lengkap.' };
  }
  for (const [lvlKey, lvlVal] of Object.entries(p.completedLevels as Record<string, unknown>)) {
    const lvlNum = Number(lvlKey);
    if (!Number.isInteger(lvlNum) || lvlNum < 1 || lvlNum > stageUpperBound()) {
      return { ok: false, error: 'Nomor stage pada daftar progres tidak valid.' };
    }
    if (!lvlVal || typeof lvlVal !== 'object' || Array.isArray(lvlVal)) {
      return { ok: false, error: `Data progres stage ${lvlNum} rusak.` };
    }
    const lvObj = lvlVal as Record<string, unknown>;
    if (
      typeof lvObj.completed !== 'boolean' ||
      typeof lvObj.stars !== 'number' ||
      ![0, 1, 2, 3].includes(lvObj.stars) ||
      !isFiniteNonNegInt(lvObj.bestScore) ||
      !isFiniteNonNegInt(lvObj.bestAccuracy) ||
      lvObj.bestAccuracy > 100
    ) {
      return { ok: false, error: `Detail bintang atau nilai pada stage ${lvlNum} tidak valid.` };
    }
  }

  const sanitizedProfile: PlayerProfile = {
    id:
      typeof p.id === 'string' && p.id.trim().length > 0
        ? p.id.trim().slice(0, 64)
        : `pelajar_${Date.now().toString(36)}`,
    name: p.name.trim().slice(0, 28),
    schoolName:
      typeof p.schoolName === 'string' && p.schoolName.trim().length > 0
        ? p.schoolName.trim().slice(0, 40)
        : tier === 'SD'
        ? 'SD Nusantara'
        : 'SMP Nusantara',
    tier,
    grade: p.grade as GradeLevel,
    subject: p.subject as SubjectId,
    coins: p.coins,
    xp: p.xp,
    totalScore: p.totalScore,
    totalCorrect: p.totalCorrect,
    totalAnswered: p.totalAnswered,
    highestLevelUnlocked: p.highestLevelUnlocked,
    completedLevels: p.completedLevels as PlayerProfile['completedLevels'],
    unlockedItems: Array.isArray(p.unlockedItems)
      ? p.unlockedItems.filter((item): item is string => typeof item === 'string')
      : [...STARTER_UNLOCKED_ITEMS],
    customization: {
      ...DEFAULT_CUSTOMIZATION,
      ...(cust as unknown as PlayerProfile['customization']),
      bodyStyle: cust.bodyStyle as BodyStyle,
    },
    inventory: sanitizeCountMap(p.inventory, DEFAULT_INVENTORY),
    upgrades: sanitizeCountMap(p.upgrades, DEFAULT_UPGRADES),
    discoveredCultures: Array.isArray(p.discoveredCultures)
      ? p.discoveredCultures.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= stageUpperBound())
      : [],
    wardrobeAttires: Array.isArray(p.wardrobeAttires)
      ? p.wardrobeAttires.filter((a): a is NonNullable<PlayerProfile['wardrobeAttires']>[number] => typeof a === 'string')
      : [],
    culinaryBookDishes: Array.isArray(p.culinaryBookDishes)
      ? p.culinaryBookDishes.filter((d): d is NonNullable<PlayerProfile['culinaryBookDishes']>[number] => typeof d === 'string')
      : [],
    battleTimerMode: p.battleTimerMode === 'tantangan' ? 'tantangan' : 'santai',
    learningProgress:
      p.learningProgress && typeof p.learningProgress === 'object' && !Array.isArray(p.learningProgress)
        ? sanitizeLearningProgress(p.learningProgress as Record<string, unknown>)
        : createEmptyLearningProgress(),
  };

  sanitizedProfile.learningProgress = getNormalizedLearningProgress(sanitizedProfile);

  const seenStories = Array.isArray(root.seenStories)
    ? root.seenStories.filter((s): s is string => typeof s === 'string')
    : undefined;

  const liveCultureProgress =
    root.liveCultureProgress &&
    typeof root.liveCultureProgress === 'object' &&
    !Array.isArray(root.liveCultureProgress)
      ? (root.liveCultureProgress as Record<string, unknown>)
      : undefined;

  return {
    ok: true,
    data: {
      format: 'odyssey_pelajar_backup',
      version: 1,
      exportedAt: typeof root.exportedAt === 'string' ? root.exportedAt : new Date().toISOString(),
      profile: sanitizedProfile,
      seenStories,
      liveCultureProgress,
    },
  };
}

export function sanitizeLearningProgress(raw: Record<string, unknown>): LearningProgressData {
  const culturalActivityStages = Array.isArray(raw.culturalActivityStages)
    ? raw.culturalActivityStages.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= stageUpperBound())
    : [];
  const visitedStages = Array.isArray(raw.visitedStages)
    ? raw.visitedStages.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= stageUpperBound())
    : [];

  const spokenGreetings: Record<number, SpokenGreetingEntry> = {};
  if (raw.spokenGreetings && typeof raw.spokenGreetings === 'object' && !Array.isArray(raw.spokenGreetings)) {
    for (const [k, v] of Object.entries(raw.spokenGreetings as Record<string, unknown>)) {
      const lvl = Number(k);
      if (Number.isInteger(lvl) && lvl >= 1 && lvl <= stageUpperBound() && v && typeof v === 'object' && !Array.isArray(v)) {
        const entry = v as Record<string, unknown>;
        if (typeof entry.phrase === 'string' && typeof entry.meaning === 'string') {
          spokenGreetings[lvl] = {
            level: lvl,
            phrase: entry.phrase,
            meaning: entry.meaning,
            languageName: typeof entry.languageName === 'string' ? entry.languageName : 'Bahasa Daerah',
            guideName: typeof entry.guideName === 'string' ? entry.guideName : 'Pemandu Daerah',
            guideGender: entry.guideGender === 'male' ? 'male' : 'female',
            audioId: typeof entry.audioId === 'string' ? entry.audioId : undefined,
            unlockedAt: typeof entry.unlockedAt === 'number' ? entry.unlockedAt : Date.now(),
          };
        }
      }
    }
  }

  const topicMastery: Record<string, TopicMasteryRecord> = {};
  if (raw.topicMastery && typeof raw.topicMastery === 'object' && !Array.isArray(raw.topicMastery)) {
    for (const [k, v] of Object.entries(raw.topicMastery as Record<string, unknown>)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const rec = v as Record<string, unknown>;
        if (
          typeof rec.topic === 'string' &&
          isFiniteNonNegInt(rec.correct) &&
          isFiniteNonNegInt(rec.attempts) &&
          rec.correct <= rec.attempts
        ) {
          topicMastery[k] = {
            topic: rec.topic,
            subjectId: typeof rec.subjectId === 'string' ? (rec.subjectId as SubjectId) : undefined,
            correct: rec.correct,
            attempts: rec.attempts,
            lastUpdated: typeof rec.lastUpdated === 'number' ? rec.lastUpdated : Date.now(),
          };
        }
      }
    }
  }

  const wrongQueue: WrongQuestionEntry[] = [];
  if (Array.isArray(raw.wrongQueue)) {
    for (const item of raw.wrongQueue) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const entry = item as Record<string, unknown>;
      const q = entry.question as Record<string, unknown> | undefined;
      if (
        typeof entry.id === 'string' &&
        q &&
        typeof q === 'object' &&
        typeof q.question === 'string' &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        q.options.every((opt) => typeof opt === 'string') &&
        typeof q.correctIndex === 'number' &&
        Number.isInteger(q.correctIndex) &&
        q.correctIndex >= 0 &&
        q.correctIndex <= 3 &&
        typeof q.explanation === 'string' &&
        typeof q.topic === 'string'
      ) {
        wrongQueue.push({
          id: entry.id,
          question: {
            id: typeof q.id === 'string' ? q.id : entry.id,
            question: q.question,
            options: [...q.options] as [string, string, string, string],
            correctIndex: q.correctIndex,
            explanation: q.explanation,
            shortExample: typeof q.shortExample === 'string' ? q.shortExample : undefined,
            difficulty: [1, 2, 3, 4].includes(Number(q.difficulty))
              ? (Number(q.difficulty) as 1 | 2 | 3 | 4)
              : 1,
            topic: q.topic,
            isCulturalBonus: Boolean(q.isCulturalBonus),
            isStageExperience: Boolean(q.isStageExperience),
          },
          sourceLevel:
            typeof entry.sourceLevel === 'number' && entry.sourceLevel >= 1 && entry.sourceLevel <= stageUpperBound()
              ? entry.sourceLevel
              : 1,
          ...(typeof entry.subjectId === 'string' && entry.subjectId
            ? { subjectId: entry.subjectId as SubjectId }
            : {}),
          wrongCount: isFiniteNonNegInt(entry.wrongCount) ? Math.max(1, entry.wrongCount) : 1,
          correctStreak: entry.correctStreak === 1 ? 1 : 0,
          updatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : Date.now(),
        });
      }
    }
  }

  return {
    culturalActivityStages,
    visitedStages,
    spokenGreetings,
    topicMastery,
    wrongQueue,
  };
}
