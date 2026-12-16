import type { BodyStyle, LevelConfig, SchoolTier } from '../types/game';
import {
  resolveStudentCharacterId,
  STUDENT_CHARACTERS,
  type StudentCharacterId,
  type StudentCharacterMeta,
} from './characters';
import type { StageCultureProfile } from './cultureIndonesia';
import { getHantuAudioId, getHantuSuara } from './hantuNusantara';
import type { Student3DAnimMode } from '../three/buildStudent3D';
import type { AvatarPose } from '../components/StudentAvatar';
import {
  inferGenderFromBodyStyle,
  inferGenderFromName,
  type VoiceEmotionTone,
  type VoiceGender,
} from '../utils/voice';

export type EmotionBubbleKind =
  | 'warm'
  | 'happy'
  | 'excited'
  | 'worried'
  | 'proud'
  | 'surprised'
  | 'talking'
  | 'angry'
  | 'intimidated'
  | 'doubtful'
  | 'fierce';

export interface CompanionConfig {
  characterId: StudentCharacterId;
  meta: StudentCharacterMeta;
  personality: string;
  roleLabel: string;
  initialMood: EmotionBubbleKind;
  initialMoodLabel: string;
}

export interface EmotionalChoice {
  id: string;
  label: string;
  emotionTag: string;
  heroSpokenLine: string;
  /** Base audioId for player line (resolved to _putra / _putri at runtime). */
  heroAudioId?: string;
  voiceKeywords: string[];
  heroAnim: Student3DAnimMode;
  heroPose: AvatarPose;
  partnerAnim: Student3DAnimMode;
  partnerPose: AvatarPose;
  partnerEmotion: EmotionBubbleKind;
  partnerEmotionLabel: string;
  partnerVoiceEmotion: VoiceEmotionTone;
  partnerReply: string;
  /** Fixed audioId for partner/mentor reply line. */
  partnerReplyAudioId?: string;
  rewardSummary: string;
  rewardCoins: number;
  rewardHp: number;
  rewardSp: number;
  rewardAtkBuff: number;
  rewardPotion: number;
  bondGain: number;
}

export interface ExplorationConversation {
  kind: 'friend' | 'mentor';
  stageLevel: number;
  speakerName: string;
  speakerRole: string;
  speakerGender: VoiceGender;
  speakerAttire?: string;
  companionMeta?: StudentCharacterMeta;
  initialMood: EmotionBubbleKind;
  initialMoodLabel: string;
  initialPartnerAnim: Student3DAnimMode;
  initialPartnerPose: AvatarPose;
  initialVoiceEmotion: VoiceEmotionTone;
  openingLine: string;
  openingAudioId?: string;
  contextHint: string;
  choices: EmotionalChoice[];
}

export interface EnemyEmotionalStance {
  id: 'berani' | 'empati' | 'fokus';
  label: string;
  emotionTag: string;
  heroSpokenLine: string;
  heroAudioId?: string;
  voiceKeywords: string[];
  heroAnim: Student3DAnimMode;
  heroPose: AvatarPose;
  enemyReactionLine: string;
  enemyReactionAudioId?: string;
  enemyMood: EmotionBubbleKind;
  enemyMoodLabel: string;
  enemyVoiceEmotion: VoiceEmotionTone;
  effectSummary: string;
}

const PERSONALITY_MAP: Record<StudentCharacterId, { personality: string; roleLabel: string }> = {
  sd_bima: { personality: 'Pemberani & Ceria', roleLabel: 'Sahabat Pengintai SD' },
  sd_laras: { personality: 'Ramah & Teliti', roleLabel: 'Sahabat Pencatat SD' },
  sd_alya: { personality: 'Sabar & Penyemangat', roleLabel: 'Sahabat Budaya SD' },
  smp_raka: { personality: 'Tangguh & Setia Kawan', roleLabel: 'Sahabat Navigator SMP' },
  smp_kirana: { personality: 'Cerdas & Hangat', roleLabel: 'Sahabat Arsiparis SMP' },
  smp_nisa: { personality: 'Tenang & Empatik', roleLabel: 'Sahabat Diplomasi SMP' },
};

/**
 * Picks a distinct 3D classmate companion (from the 6 Blender student GLB models)
 * so the player meets a friendly schoolmate on every Indonesian island.
 */
export function pickIslandCompanion(
  playerTier: SchoolTier,
  playerBodyStyle: BodyStyle,
  levelNumber: number
): CompanionConfig {
  const playerId = resolveStudentCharacterId(playerTier, playerBodyStyle);
  const sameTierPool = (Object.keys(STUDENT_CHARACTERS) as StudentCharacterId[]).filter(
    (id) => id !== playerId && STUDENT_CHARACTERS[id].tier === playerTier
  );
  const otherTierPool = (Object.keys(STUDENT_CHARACTERS) as StudentCharacterId[]).filter(
    (id) => id !== playerId && STUDENT_CHARACTERS[id].tier !== playerTier
  );
  const combined = [...sameTierPool, ...otherTierPool];
  const chosenId = combined[(levelNumber - 1) % combined.length];
  const meta = STUDENT_CHARACTERS[chosenId];
  const p = PERSONALITY_MAP[chosenId];

  const moods: { kind: EmotionBubbleKind; label: string }[] = [
    { kind: 'worried', label: 'Agak Cemas' },
    { kind: 'excited', label: 'Bersemangat' },
    { kind: 'warm', label: 'Antusias & Rindu' },
    { kind: 'surprised', label: 'Kagum' },
  ];
  const m = moods[(levelNumber - 1) % moods.length];

  return {
    characterId: chosenId,
    meta,
    personality: p.personality,
    roleLabel: p.roleLabel,
    initialMood: m.kind,
    initialMoodLabel: m.label,
  };
}

/**
 * Builds a heartfelt, regionally-grounded voiced conversation with your 3D classmate friend.
 */
export function buildFriendConversation(
  playerName: string,
  companion: CompanionConfig,
  level: LevelConfig,
  culture: StageCultureProfile
): ExplorationConversation {
  const greet = culture.greetingPhrase;
  const moodIdx = (level.level - 1) % 3;

  const openingLine =
    moodIdx === 0
      ? `${greet}, ${playerName}! Syukurlah kamu sudah tiba di ${level.name}. Jujur aku agak gugup melihat ${level.bossName} di ujung timur, tapi melihat seragam sekolahmu membuat hatiku langsung tenang.`
      : moodIdx === 1
      ? `${greet}, ${playerName}! Aku baru saja melihat indahnya ${culture.traditionalClothing} dan mencium aroma ${culture.traditionalFood} khas ${culture.tribeName}. Rasanya bangga sekali bisa menjelajah Nusantara bersamamu!`
      : `Hei ${playerName}, ${greet}! Musuh-musuh di sekitar ${level.name} tadi sempat mengejarku. Tapi bersama sahabat seperjuangan sepertimu, aku yakin kita pasti bisa melindungi warisan ${culture.tribeName}!`;

  const initialAnim: Student3DAnimMode = moodIdx === 0 ? 'face_sad' : moodIdx === 1 ? 'face_happy' : 'face_surprised';
  const initialPose: AvatarPose = moodIdx === 0 ? 'sad' : moodIdx === 1 ? 'happy' : 'surprised';
  const initialVoice: VoiceEmotionTone = moodIdx === 0 ? 'worried' : moodIdx === 1 ? 'excited' : 'surprised';

  const stTag = String(level.level).padStart(2, '0');
  const folder = `stage${stTag}`;

  return {
    kind: 'friend',
    stageLevel: level.level,
    speakerName: companion.meta.name,
    speakerRole: `${companion.roleLabel} · ${companion.personality}`,
    speakerGender: inferGenderFromBodyStyle(companion.meta.bodyStyle),
    companionMeta: companion.meta,
    initialMood: companion.initialMood,
    initialMoodLabel: companion.initialMoodLabel,
    initialPartnerAnim: initialAnim,
    initialPartnerPose: initialPose,
    initialVoiceEmotion: initialVoice,
    openingLine,
    openingAudioId: `${folder}/s${stTag}_teman_buka`,
    contextHint: `Ucapkan pilihanmu lewat mikrofon atau klik balasan emosional untuk ${companion.meta.name}.`,
    choices: [
      {
        id: 'cheer',
        label: 'Beri Semangat Membara',
        emotionTag: 'Berani · Semangat',
        heroSpokenLine: `Tenang ${companion.meta.name}, jangan takut! Kita hadapi ${level.bossName} bersama dengan sekuat tenaga!`,
        heroAudioId: `${folder}/s${stTag}_teman_p1`,
        voiceKeywords: ['semangat', 'tenang', 'jangan takut', 'berani', 'bersama', 'maju', 'kuat', 'bisa'],
        heroAnim: 'celebrate',
        heroPose: 'determined',
        partnerAnim: 'celebrate',
        partnerPose: 'victory',
        partnerEmotion: 'excited',
        partnerEmotionLabel: 'Semangat Membara!',
        partnerVoiceEmotion: 'excited',
        partnerReply: `Wah, terima kasih ${playerName}! Mendengar suaramu yang penuh tekad membuat rasa takutku hilang seketika! Bawa semangat persahabatan kita ke arena Bos!`,
        partnerReplyAudioId: `${folder}/s${stTag}_teman_b1`,
        rewardSummary: '+12% ATK Semangat · +25 SP · Ikatan +1',
        rewardCoins: 15,
        rewardHp: 15,
        rewardSp: 25,
        rewardAtkBuff: 12,
        rewardPotion: 0,
        bondGain: 1,
      },
      {
        id: 'empathy',
        label: 'Hiburkan & Beri Empati',
        emotionTag: 'Hangat · Peduli',
        heroSpokenLine: `Wajar kok merasa gugup, ${companion.meta.name}. Istirahat sebentar ya, aku selalu siap menjagamu di pulau ini.`,
        heroAudioId: `${folder}/s${stTag}_teman_p2`,
        voiceKeywords: ['empati', 'hibur', 'istirahat', 'jaga', 'peduli', 'hangat', 'sabar', 'baik', 'terima kasih'],
        heroAnim: 'face_happy',
        heroPose: 'happy',
        partnerAnim: 'face_happy',
        partnerPose: 'happy',
        partnerEmotion: 'warm',
        partnerEmotionLabel: 'Hati Tersentuh',
        partnerVoiceEmotion: 'warm',
        partnerReply: `Hatiku hangat sekali mendengar kata-katamu, ${playerName}. Kamu benar-benar sahabat terbaik! Ambil bekal ramuan ini supaya tenagamu tetap penuh.`,
        partnerReplyAudioId: `${folder}/s${stTag}_teman_b2`,
        rewardSummary: '+50 HP Pulih · +1 Ramuan HP · Ikatan +1',
        rewardCoins: 10,
        rewardHp: 50,
        rewardSp: 15,
        rewardAtkBuff: 5,
        rewardPotion: 1,
        bondGain: 1,
      },
      {
        id: 'culture_greet',
        label: `Balas Sapaan "${greet}"`,
        emotionTag: 'Akrab · Bangga Budaya',
        heroSpokenLine: `${greet}, ${companion.meta.name}! Ayo kita cicipi cerita ${culture.traditionalFood} dan jaga budaya ${culture.tribeName} bersama!`,
        heroAudioId: `${folder}/s${stTag}_teman_p3`,
        voiceKeywords: [
          ...greet
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 3),
          'budaya',
          'sapaan',
          'halo',
          'salam',
          'akrab',
          'makanan',
          'seru',
        ],
        heroAnim: 'interact',
        heroPose: 'victory',
        partnerAnim: 'face_surprised',
        partnerPose: 'happy',
        partnerEmotion: 'proud',
        partnerEmotionLabel: 'Kagum & Bangga!',
        partnerVoiceEmotion: 'happy',
        partnerReply: `Haha, fasih banget kamu mengucapkan ${greet}! Penduduk ${culture.tribeName} pasti tersenyum bangga melihat kita menghormati bahasa daerah mereka!`,
        partnerReplyAudioId: `${folder}/s${stTag}_teman_b3`,
        rewardSummary: '+30 Koin · +20 SP · +8% ATK · Ikatan +1',
        rewardCoins: 30,
        rewardHp: 20,
        rewardSp: 20,
        rewardAtkBuff: 8,
        rewardPotion: 0,
        bondGain: 1,
      },
    ],
  };
}

/**
 * Builds an interactive voiced conversation with the local regional Mentor NPC.
 */
export function buildMentorConversation(
  playerName: string,
  level: LevelConfig,
  culture: StageCultureProfile,
  subjectShortName: string,
  studyTip: string
): ExplorationConversation {
  const greet = culture.greetingPhrase;

  const stTag = String(level.level).padStart(2, '0');
  const folder = `stage${stTag}`;

  return {
    kind: 'mentor',
    stageLevel: level.level,
    speakerName: level.npcName,
    speakerRole: `${level.npcRole} · ${culture.tribeName}`,
    speakerGender: inferGenderFromName(level.npcName),
    speakerAttire: culture.traditionalClothing,
    initialMood: 'warm',
    initialMoodLabel: 'Menyambut Hangat',
    initialPartnerAnim: 'talk',
    initialPartnerPose: 'happy',
    initialVoiceEmotion: 'warm',
    openingLine: `${greet}, Nak ${playerName}! Selamat datang di tanah ${culture.tribeName}, ${level.regionName}. Sebelum menantang ${level.bossName}, ingatlah kunci ${subjectShortName}: ${studyTip}`,
    openingAudioId: `${folder}/s${stTag}_mentor_buka`,
    contextHint: 'Balas sapaan mentor daerah dengan suara atau klik salah satu respons di bawah.',
    choices: [
      {
        id: 'respect',
        label: 'Ucapkan Terima Kasih & Hormat',
        emotionTag: 'Santun · Penuh Hormat',
        heroSpokenLine: `Terima kasih banyak, ${level.npcName}! Saya akan mengingat pesan ${subjectShortName} dan menghormati adat ${culture.tribeName}.`,
        heroAudioId: `${folder}/s${stTag}_mentor_p1`,
        voiceKeywords: ['terima kasih', 'hormat', 'siap', 'santun', 'mentor', 'ingat', 'pesan'],
        heroAnim: 'face_happy',
        heroPose: 'happy',
        partnerAnim: 'celebrate',
        partnerPose: 'happy',
        partnerEmotion: 'warm',
        partnerEmotionLabel: 'Sangat Terharu',
        partnerVoiceEmotion: 'warm',
        partnerReply: `Sungguh pelajar Nusantara yang berakhlak mulia! Terimalah pemulihan penuh HP dan SP agar langkahmu selalu mantap.`,
        partnerReplyAudioId: `${folder}/s${stTag}_mentor_b1`,
        rewardSummary: 'HP & SP Pulih 100% · +20 Koin · Ikatan +1',
        rewardCoins: 20,
        rewardHp: 999,
        rewardSp: 999,
        rewardAtkBuff: 5,
        rewardPotion: 0,
        bondGain: 1,
      },
      {
        id: 'curious_culture',
        label: 'Tanya Keunikan Adat Setempat',
        emotionTag: 'Ingin Tahu · Antusias',
        heroSpokenLine: `${level.npcName}, boleh ceritakan tentang ${culture.traditionalClothing} dan ${culture.traditionalFood} dari ${level.name}?`,
        heroAudioId: `${folder}/s${stTag}_mentor_p2`,
        voiceKeywords: ['tanya', 'cerita', 'adat', 'budaya', 'pakaian', 'makanan', 'unik', 'khas'],
        heroAnim: 'interact',
        heroPose: 'surprised',
        partnerAnim: 'talk',
        partnerPose: 'victory',
        partnerEmotion: 'proud',
        partnerEmotionLabel: 'Bangga Berbagi',
        partnerVoiceEmotion: 'proud',
        partnerReply: `Dengan senang hati! ${culture.traditionalClothing} adalah simbol kebanggaan kami, dan setelah menang nanti kamu wajib mencicipi ${culture.traditionalFood}. Kunjungi juga Anjungan Budaya di pulau ini ya!`,
        partnerReplyAudioId: `${folder}/s${stTag}_mentor_b2`,
        rewardSummary: 'HP & SP Pulih 100% · +10% ATK Wawasan · Ikatan +1',
        rewardCoins: 15,
        rewardHp: 999,
        rewardSp: 999,
        rewardAtkBuff: 10,
        rewardPotion: 0,
        bondGain: 1,
      },
    ],
  };
}

/**
 * Resolves the fixed audioId for a roaming field mob's encounter taunt.
 */
export function getMobEncounterTauntAudioId(category: string, mobName = ''): string {
  // Hantu: satu MP3 per hantu (umum/hantu_<slug>); bila belum direkam, dibacakan suara browser.
  if (category === 'Hantu Nusantara') return getHantuAudioId(mobName);
  if (category === 'Penjahat Perompak') return 'umum/musuh_hadang_perompak';
  if (category === 'Monster Pulau') return 'umum/musuh_hadang_monster';
  return 'umum/musuh_hadang_hewan';
}

/**
 * Generates an expressive voiced enemy taunt when a roaming field mob intercepts the hero.
 */
export function getMobEncounterTaunt(mobName: string, category: string, locationName: string): string {
  if (category === 'Hantu Nusantara') {
    return (
      getHantuSuara(mobName)?.line ??
      `Hihihi... Aku ${mobName}, hantu dari cerita rakyat ${locationName}! Jangan takut, jawab soalku dengan berani kalau mau lewat!`
    );
  }
  if (category === 'Penjahat Perompak') {
    return `Heh, pelajar berseragam! Berani sekali kamu melintasi ${locationName}! Tunjukkan kecerdasanmu kalau memang tangguh!`;
  }
  if (category === 'Monster Pulau') {
    return `Grrr! Aku ${mobName}, penjaga jalur ${locationName}! Hanya penjelajah berhati berani yang boleh lewat!`;
  }
  return `Graaa! ${mobName} menghadang langkahmu di ${locationName}! Jangan gentar, atur napas dan hadapi tantangan ini!`;
}

/**
 * Emotional stances available during a 3D Field Skirmish (clickable OR spoken via microphone).
 */
export function getFieldEnemyEmotionalStances(mobName: string): EnemyEmotionalStance[] {
  return [
    {
      id: 'berani',
      label: 'Tantang Berani',
      emotionTag: 'Tekad Membara',
      heroSpokenLine: `Aku tidak takut padamu, ${mobName}! Dengan ilmu dan keberanian, aku pasti menang!`,
      heroAudioId: 'umum/musuh_sikap_berani',
      voiceKeywords: ['berani', 'tidak takut', 'tantang', 'maju', 'menang', 'lawan', 'tekad'],
      heroAnim: 'celebrate',
      heroPose: 'determined',
      enemyReactionLine: `Ghh! Tatapan matamu tajam sekali... ${mobName} mulai gentar menghadapi keberanianmu!`,
      enemyReactionAudioId: 'umum/musuh_reaksi_berani',
      enemyMood: 'intimidated',
      enemyMoodLabel: 'Gentar!',
      enemyVoiceEmotion: 'surprised',
      effectSummary: 'Bonus +10 Koin & +4% ATK jika menang!',
    },
    {
      id: 'empati',
      label: 'Tenangkan dengan Empati',
      emotionTag: 'Tenang · Bijak',
      heroSpokenLine: `Tenanglah ${mobName}, aku datang dengan damai untuk belajar dan menjaga pulau ini!`,
      heroAudioId: 'umum/musuh_sikap_empati',
      voiceKeywords: ['tenang', 'damai', 'empati', 'sabar', 'baik', 'jangan marah', 'belajar'],
      heroAnim: 'face_happy',
      heroPose: 'happy',
      enemyReactionLine: `Hmm...? Suaramu begitu tenang. Amarah ${mobName} sedikit mereda dan ia tampak ragu menyerang keras.`,
      enemyReactionAudioId: 'umum/musuh_reaksi_empati',
      enemyMood: 'doubtful',
      enemyMoodLabel: 'Ragu-ragu',
      enemyVoiceEmotion: 'worried',
      effectSummary: 'Serangan balik musuh berkurang 50% (-7 HP saja).',
    },
    {
      id: 'fokus',
      label: 'Tarik Napas & Fokus',
      emotionTag: 'Percaya Diri',
      heroSpokenLine: `Tarik napas... aku pasti bisa menjawab tantangan ini dengan tenang dan tepat!`,
      heroAudioId: 'umum/musuh_sikap_fokus',
      voiceKeywords: ['fokus', 'napas', 'bisa', 'semangat', 'konsentrasi', 'percaya diri'],
      heroAnim: 'interact',
      heroPose: 'victory',
      enemyReactionLine: `Cih! Kamu tidak panik sedikit pun?! ${mobName} menggeram kesal melihat ketenanganmu!`,
      enemyReactionAudioId: 'umum/musuh_reaksi_fokus',
      enemyMood: 'angry',
      enemyMoodLabel: 'Geram!',
      enemyVoiceEmotion: 'angry',
      effectSummary: '+18 SP Fokus dipulihkan seketika!',
    },
  ];
}

/**
 * Emotional stances available during 3D Boss Battles (clickable OR spoken via microphone).
 */
export function getBossEmotionalStances(
  bossName: string,
  playerName: string,
  companionName: string,
  stageLevel?: number
): (Omit<EnemyEmotionalStance, 'id'> & { id: 'berani' | 'empati' | 'sahabat' })[] {
  const stTag = stageLevel ? String(stageLevel).padStart(2, '0') : '01';
  const folder = `stage${stTag}`;
  return [
    {
      id: 'berani',
      label: 'Kobarkan Tekad',
      emotionTag: 'Berani (+15% DMG)',
      heroSpokenLine: `${bossName}! Kami pelajar Nusantara tidak akan mundur selangkah pun!`,
      heroAudioId: `${folder}/s${stTag}_bos_sikap_berani`,
      voiceKeywords: ['berani', 'tekad', 'maju', 'serang', 'tidak mundur', 'semangat', 'kalahkan'],
      heroAnim: 'ultimate',
      heroPose: 'determined',
      enemyReactionLine: `Cih! Berani-beraninya pelajar kecil seperti ${playerName} menantangku! Rasakan amarahku!`,
      enemyReactionAudioId: `${folder}/s${stTag}_bos_reaksi_berani`,
      enemyMood: 'angry',
      enemyMoodLabel: 'Terpancing Emosi',
      enemyVoiceEmotion: 'angry',
      effectSummary: 'Serangan jurus berikutnya +15% DMG!',
    },
    {
      id: 'empati',
      label: 'Pahami & Tenangkan Bos',
      emotionTag: 'Empati (-35% DMG Bos)',
      heroSpokenLine: `${bossName}, aku tahu kamu sebenarnya hanya ingin menjaga pulau ini. Mari kita selesaikan dengan ilmu!`,
      heroAudioId: `${folder}/s${stTag}_bos_sikap_empati`,
      voiceKeywords: ['empati', 'tenang', 'damai', 'paham', 'jaga', 'ilmu', 'maaf', 'sabar'],
      heroAnim: 'face_happy',
      heroPose: 'happy',
      enemyReactionLine: `...Bagaimana kamu tahu itu, ${playerName}? Hmph... baiklah, serangan balasku tidak akan sekeras biasanya.`,
      enemyReactionAudioId: `${folder}/s${stTag}_bos_reaksi_empati`,
      enemyMood: 'doubtful',
      enemyMoodLabel: 'Hati Tersentuh',
      enemyVoiceEmotion: 'worried',
      effectSummary: 'Serangan balik Bos berkurang 35% di giliran ini!',
    },
    {
      id: 'sahabat',
      label: `Panggil ${companionName}`,
      emotionTag: 'Ikatan Teman (+25 HP/SP)',
      heroSpokenLine: `${companionName}! Pinjamkan semangat persahabatan kita untuk melawan ${bossName}!`,
      heroAudioId: `${folder}/s${stTag}_bos_sikap_sahabat`,
      voiceKeywords: ['teman', 'sahabat', 'tolong', 'bantu', 'dukungan', companionName.toLowerCase()],
      heroAnim: 'celebrate',
      heroPose: 'victory',
      enemyReactionLine: `Ayo ${playerName}, aku ${companionName} selalu mendukungmu dari tepi arena! Kamu pasti menang!`,
      enemyReactionAudioId: `${folder}/s${stTag}_bos_reaksi_sahabat`,
      enemyMood: 'warm',
      enemyMoodLabel: 'Sorakan Sahabat!',
      enemyVoiceEmotion: 'excited',
      effectSummary: '+25 HP & +20 SP dari dukungan suara sahabat (1×/laga)!',
    },
  ];
}
