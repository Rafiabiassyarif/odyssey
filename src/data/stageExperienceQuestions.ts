import type { PlayerProfile, QuestionItem } from '../types/game';
import { getStageCulture } from './cultureIndonesia';
import { CULINARY_BOOK_CATALOG } from './culinaryBook';
import { TRADITIONAL_ATTIRE_CATALOG } from './traditionalAttire';
import { getLiveCultureSceneForLevel } from './cultureScenes';
import { shuffleQuestionListOptions } from '../utils/quizShuffle';
import { contentStageOf } from './stageContent';

function containsNeedCheck(text?: string): boolean {
  return Boolean(text && text.includes('PERLU_DICEK'));
}

function getZoneLabel(zone: 'kepala' | 'badan' | 'pinggang'): string {
  if (zone === 'kepala') return 'Area Kepala';
  if (zone === 'badan') return 'Area Badan & Bahu';
  return 'Area Pinggang & Bawah';
}

/**
 * Generates stage-experience boss questions strictly grounded in verified stage content:
 * - Cooked dish & ingredients at Warung Nusantara
 * - Tried traditional attire & body parts at Sanggar Busana
 * - Practiced regional greeting at that stage
 * - Verified traditional house / interactive parts visited
 * Items marked PERLU_DICEK are excluded automatically.
 */
export function buildStageExperienceQuestions(
  stageLevel: number,
  profile?: PlayerProfile
): QuestionItem[] {
  // Stage tambahan admin memakai isi pulau contohnya.
  const levelNumber = contentStageOf(stageLevel);
  const out: QuestionItem[] = [];
  const culture = getStageCulture(levelNumber);
  const scene = getLiveCultureSceneForLevel(levelNumber);
  const diff: 1 | 2 | 3 | 4 = levelNumber <= 5 ? 1 : levelNumber <= 10 ? 2 : levelNumber <= 15 ? 3 : 4;

  // 1. Culinary ingredient & step experience at this stage (skip PERLU_DICEK entries)
  const allDishes = Object.values(CULINARY_BOOK_CATALOG);
  const stageDishes = allDishes.filter(
    (d) =>
      d.stageLevel === levelNumber &&
      d.catatanVerifikasi !== 'PERLU_DICEK' &&
      !containsNeedCheck(d.name) &&
      !containsNeedCheck(d.originRegion)
  );
  const preferredDish =
    stageDishes.find((d) => profile?.culinaryBookDishes?.includes(d.id)) ?? stageDishes[0];

  if (preferredDish && preferredDish.ingredients.length >= 2) {
    const firstVerifiedIng = preferredDish.ingredients.find(
      (ing) => ing.catatanVerifikasi !== 'PERLU_DICEK' && !containsNeedCheck(ing.name)
    );
    if (firstVerifiedIng) {
      const otherDishIngredients = allDishes
        .filter((d) => d.stageLevel !== levelNumber && d.catatanVerifikasi !== 'PERLU_DICEK')
        .flatMap((d) => d.ingredients)
        .filter(
          (ing) =>
            ing.catatanVerifikasi !== 'PERLU_DICEK' &&
            !preferredDish.ingredients.some((own) => own.name === ing.name)
        );

      const distractorNames = Array.from(new Set(otherDishIngredients.map((i) => i.name))).slice(0, 3);
      if (distractorNames.length === 3) {
        out.push({
          id: `exp-dish-${levelNumber}-${preferredDish.id}`,
          question: `Dalam pengalaman memasak di ${preferredDish.warungName} (Stage ${levelNumber}), salah satu bahan utama untuk membuat ${preferredDish.name} adalah...`,
          options: [
            firstVerifiedIng.name,
            distractorNames[0],
            distractorNames[1],
            distractorNames[2],
          ],
          correctIndex: 0,
          explanation: `${firstVerifiedIng.name} digunakan dalam ${preferredDish.name}: ${firstVerifiedIng.aromaTasteSentence}`,
          shortExample: `Di ${preferredDish.warungName}, bahan ${preferredDish.name} meliputi ${preferredDish.ingredients
            .slice(0, 3)
            .map((i) => i.name)
            .join(', ')}.`,
          difficulty: diff,
          topic: `Pengalaman Kuliner Stage ${levelNumber}`,
          isCulturalBonus: true,
          isStageExperience: true,
        });
      }
    }
  }

  // 2. Traditional attire part placement experience (skip PERLU_DICEK parts)
  const stageAttires = Object.values(TRADITIONAL_ATTIRE_CATALOG).filter(
    (a) => a.stageLevel === levelNumber
  );
  const preferredAttire =
    stageAttires.find((a) => profile?.wardrobeAttires?.includes(a.id)) ?? stageAttires[0];

  if (preferredAttire) {
    const bodyStyle = profile?.customization.bodyStyle ?? 'putra';
    const partsForStyle =
      preferredAttire.partsByStyle[bodyStyle] ?? preferredAttire.partsByStyle.putra ?? [];
    const verifiedPart = partsForStyle.find(
      (part) =>
        part.catatanVerifikasi !== 'PERLU_DICEK' &&
        !containsNeedCheck(part.name) &&
        !containsNeedCheck(part.fittedPraise)
    );
    if (verifiedPart) {
      const correctLabel = getZoneLabel(verifiedPart.targetZone);
      const allZones = [
        'Area Kepala',
        'Area Badan & Bahu',
        'Area Pinggang & Bawah',
        'Ujung Sepatu Kaca',
      ];
      const distractors = allZones.filter((z) => z !== correctLabel).slice(0, 3);
      out.push({
        id: `exp-attire-${levelNumber}-${preferredAttire.id}-${verifiedPart.id}`,
        question: `Saat memasang busana adat ${preferredAttire.collectionName} di Sanggar Busana Stage ${levelNumber}, bagian "${verifiedPart.name}" dikenakan pada...`,
        options: [correctLabel, distractors[0], distractors[1], distractors[2]],
        correctIndex: 0,
        explanation: verifiedPart.fittedPraise,
        shortExample: `Pada ${preferredAttire.collectionName}, ${verifiedPart.name} selalu dipasang di ${correctLabel.toLowerCase()}.`,
        difficulty: diff,
        topic: `Pengalaman Busana Stage ${levelNumber}`,
        isCulturalBonus: true,
        isStageExperience: true,
      });
    }
  }

  // 3. Regional greeting & meaning experience (skip PERLU_DICEK)
  if (
    !containsNeedCheck(culture.greetingPhrase) &&
    !containsNeedCheck(culture.greetingMeaning) &&
    !containsNeedCheck(culture.languageName)
  ) {
    const otherGreetings = [
      'Selamat tidur nyenyak',
      'Permisi mau meminjam pena',
      'Terima kasih atas bukunya',
      'Mari kita makan malam bersama',
    ].filter((g) => g.toLowerCase() !== culture.greetingMeaning.toLowerCase());

    out.push({
      id: `exp-greet-${levelNumber}`,
      question: `Di Stage ${levelNumber} (${culture.locationTitle}), sapaan ramah "${culture.greetingPhrase}" dalam ${culture.languageName} memiliki arti...`,
      options: [
        culture.greetingMeaning,
        otherGreetings[0],
        otherGreetings[1],
        otherGreetings[2],
      ],
      correctIndex: 0,
      explanation: `Sapaan "${culture.greetingPhrase}" digunakan masyarakat ${culture.tribeName} dan berarti "${culture.greetingMeaning}".`,
      shortExample: `Jika bertemu ${culture.tribeName}, kita bisa menyapa sopan dengan "${culture.greetingPhrase}".`,
      difficulty: diff,
      topic: `Sapaan Daerah Stage ${levelNumber}`,
      isCulturalBonus: true,
      isStageExperience: true,
    });
  }

  // 4. Verified traditional house stop check (skip Stage 18 PERLU_DICEK or flagged stops)
  if (
    scene &&
    !containsNeedCheck(scene.siteName) &&
    !containsNeedCheck(culture.traditionalHouse)
  ) {
    const otherHouses = [
      'Rumah Gadang',
      'Rumah Tongkonan',
      'Rumah Joglo',
      'Rumah Honai',
      'Rumah Lamin',
      'Rumah Bolon',
    ].filter((h) => !scene.siteName.toLowerCase().includes(h.toLowerCase()));

    out.push({
      id: `exp-house-${levelNumber}`,
      question: `Rumah adat atau situs budaya yang kamu kunjungi bersama pemandu ${scene.guideName} di Stage ${levelNumber} (${scene.province}) adalah...`,
      options: [scene.siteName, otherHouses[0], otherHouses[1], otherHouses[2]],
      correctIndex: 0,
      explanation: `Di Stage ${levelNumber} (${scene.province}), kita mengenal ${scene.siteName} bersama pemandu ${scene.guideName}.`,
      shortExample: `Setiap kali berkunjung ke ${scene.province} di Stage ${levelNumber}, pemandunya adalah ${scene.guideName} di ${scene.siteName}.`,
      difficulty: diff,
      topic: `Pengalaman Budaya Stage ${levelNumber}`,
      isCulturalBonus: true,
      isStageExperience: true,
    });
  }

  return shuffleQuestionListOptions(out);
}
