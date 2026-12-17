export type SchoolTier = 'SD' | 'SMP';

export type GradeLevel = 4 | 5 | 6 | 7 | 8 | 9;

export type SubjectId =
  | 'matematika'
  | 'ipas'
  | 'ipa'
  | 'ips'
  | 'bahasa_indonesia'
  | 'pancasila'
  | 'bahasa_inggris'
  | 'informatika';

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  tiers: SchoolTier[];
  description: string;
  accentColor: string;
  studyTips: string[];
}

export type BodyStyle = 'putra' | 'putri' | 'hijab';
export type HairStyle = 'spiky' | 'bob' | 'ponytail' | 'curly' | 'neat' | 'twin';
export type HeadgearId =
  | 'none'
  | 'school_cap'
  | 'straw_hat'
  | 'captain_bandana'
  | 'smart_glasses'
  | 'explorer_headphones'
  | 'scholar_crown';

export type BackGearId =
  | 'school_bag'
  | 'explorer_pack'
  | 'ocean_cape'
  | 'wind_scarf'
  | 'origami_wings'
  | 'gold_mantle';

export type WeaponId =
  | 'wooden_ruler'
  | 'compass_pen'
  | 'knowledge_tome'
  | 'star_staff'
  | 'light_bow'
  | 'nusantara_blade';

export type TraditionalAttireId =
  | 'none'
  | 'aceh_ulee_balang'
  | 'batak_ulos'
  | 'minang_bundo_penghulu'
  | 'palembang_aesan_gede'
  | 'betawi_kebaya_encim'
  | 'sunda_kebaya_pangsi'
  | 'jawa_surjan_kebaya'
  | 'madura_pesaan_rancongan'
  | 'bali_kebaya_udeng'
  | 'sasak_lambung_pegon'
  | 'ntt_tenun_tiilangga'
  | 'dayak_king_baba_bibinge'
  | 'banjar_baamar_galung'
  | 'kenyah_taa_sapei_sapaq'
  | 'bugis_baju_bodo_jas_tutu'
  | 'toraja_pokko_seppa'
  | 'minahasa_baju_karai_kebaya'
  | 'maluku_baju_cele'
  | 'papua_raja_ampat_rumbai'
  | 'papua_baliem_noken'
  | 'papua_asmat_marind';
export type TraditionalDishId =
  | 'mie_aceh'
  | 'arsik_ikan_mas'
  | 'rendang_minang'
  | 'pempek_palembang'
  | 'kerak_telor'
  | 'nasi_timbel'
  | 'gudeg_jogja'
  | 'rawon_jatim'
  | 'sate_lilit'
  | 'plecing_kangkung'
  | 'jagung_bose'
  | 'bubur_pedas'
  | 'soto_banjar'
  | 'nasi_bekepor'
  | 'coto_makassar'
  | 'papiong_toraja'
  | 'tinutuan_manado'
  | 'papeda_ikan_kuah_kuning'
  | 'ikan_bakar_sagu_raja_ampat'
  | 'bakar_batu_ubi'
  | 'sagu_lempeng_papua';

export interface CharacterCustomization {
  bodyStyle: BodyStyle;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  headgear: HeadgearId;
  backGear: BackGearId;
  weapon: WeaponId;
  /** Optional traditional outfit worn from Lemari Nusantara (backward compatible with saved profiles). */
  traditionalAttire?: TraditionalAttireId;
  /** Free cosmetic accessory that comes with a character variant (only shown when headgear is 'none'). */
  accessory?: CharacterAccessoryId;
  /** Selected named character variant (see STUDENT_VARIANTS). */
  characterVariant?: string;
}

export type CharacterAccessoryId = 'none' | 'peci' | 'ikat_kepala' | 'bunga' | 'kacamata' | 'pita';

export interface CustomizationItem<T extends string> {
  id: T;
  name: string;
  description: string;
  cost: number;
  bonusLabel?: string;
}

export type ArcId = 'pantai_cakrawala' | 'gurun_aksara' | 'kota_kanal' | 'benteng_awan';

export type IndonesiaRegionId =
  | 'sumatra'
  | 'jawa'
  | 'bali_nusra'
  | 'kalimantan'
  | 'sulawesi'
  | 'maluku_papua';

export type BossArchetype =
  | 'corsair_captain'
  | 'reef_crab_mech'
  | 'sand_golem'
  | 'logic_sphinx'
  | 'canal_automaton'
  | 'tide_admiral'
  | 'cloud_valkyrie'
  | 'sky_emperor'
  // Bos hantu cerita rakyat Nusantara (model di src/three/buildGhost3D.ts)
  | 'hantu_pocong'
  | 'hantu_kuntilanak'
  | 'hantu_tuyul'
  | 'hantu_genderuwo'
  | 'hantu_banaspati'
  | 'hantu_leyak'
  | 'hantu_begu_ganjang'
  | 'hantu_suanggi';

export interface LevelConfig {
  level: number;
  name: string;
  regionId: IndonesiaRegionId;
  regionName: string;
  provinceLabel: string;
  arcId: ArcId;
  arcName: string;
  arenaImage: string;
  mapX: number; // world X coordinate on 3D Indonesia map (-40..40)
  mapY: number; // world Z coordinate on 3D Indonesia map (-16..18)
  bossName: string;
  bossTitle: string;
  bossArchetype: BossArchetype;
  bossPrimaryColor: string;
  bossAccentColor: string;
  bossHp: number;
  bossAttack: number;
  bossQuoteStart: string;
  bossQuoteDefeat: string;
  npcName: string;
  npcRole: string;
  rewardCoins: number;
  rewardXp: number;
  difficulty: 1 | 2 | 3 | 4;
  /** Stage tambahan buatan admin: nomor stage bawaan (1-20) yang dipakai sebagai contoh isi. */
  templateStage?: number;
}

export interface QuestionItem {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  shortExample?: string;
  difficulty: 1 | 2 | 3 | 4;
  topic: string;
  isCulturalBonus?: boolean;
  isStageExperience?: boolean;
}

export type BattleTimerMode = 'santai' | 'tantangan';

export interface WrongQuestionEntry {
  id: string;
  question: QuestionItem;
  sourceLevel: number;
  /** Mapel saat soal salah dijawab; soal mapel lain tidak diulang di pertarungan mapel ini. */
  subjectId?: SubjectId;
  wrongCount: number;
  correctStreak: number;
  updatedAt: number;
}

export interface TopicMasteryRecord {
  topic: string;
  subjectId?: SubjectId;
  correct: number;
  attempts: number;
  lastUpdated: number;
}

export interface SpokenGreetingEntry {
  level: number;
  phrase: string;
  meaning: string;
  languageName: string;
  guideName: string;
  guideGender: 'male' | 'female';
  audioId?: string;
  unlockedAt: number;
}

export interface LearningProgressData {
  culturalActivityStages: number[];
  visitedStages: number[];
  spokenGreetings: Record<number, SpokenGreetingEntry>;
  topicMastery: Record<string, TopicMasteryRecord>;
  wrongQueue: WrongQuestionEntry[];
}

export interface LevelProgress {
  completed: boolean;
  stars: 0 | 1 | 2 | 3;
  bestScore: number;
  bestAccuracy: number;
}

export type ConsumableItemId =
  | 'hp_potion'
  | 'sp_elixir'
  | 'exp_scroll'
  | 'hp_crystal'
  | 'sp_gem'
  | 'exp_tome';

export interface PlayerInventory {
  hp_potion: number;
  sp_elixir: number;
  exp_scroll: number;
}

export interface PlayerUpgrades {
  bonusMaxHp: number;
  bonusMaxSp: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  schoolName: string;
  tier: SchoolTier;
  grade: GradeLevel;
  subject: SubjectId;
  coins: number;
  xp: number;
  totalScore: number;
  totalCorrect: number;
  totalAnswered: number;
  highestLevelUnlocked: number;
  completedLevels: Record<number, LevelProgress>;
  unlockedItems: string[];
  customization: CharacterCustomization;
  inventory?: PlayerInventory;
  upgrades?: PlayerUpgrades;
  discoveredCultures?: number[];
  /** Unlocked regional traditional attires stored in Lemari Nusantara. */
  wardrobeAttires?: TraditionalAttireId[];
  /** Unlocked regional dishes stored in Buku Rasa Nusantara. */
  culinaryBookDishes?: TraditionalDishId[];
  /** Battle timer preference: 'santai' (default, no countdown) or 'tantangan' (timed). */
  battleTimerMode?: BattleTimerMode;
  /** Persistent learning progress, spaced review queue, passport stamps, and topic mastery. */
  learningProgress?: LearningProgressData;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  schoolName: string;
  tier: SchoolTier;
  grade: GradeLevel;
  subject: SubjectId;
  highestLevel: number;
  totalStars: number;
  accuracy: number;
  score: number;
  customization: CharacterCustomization;
  updatedAt: string;
}

export type GameScreen =
  | 'SETUP'
  | 'WORLD_MAP'
  | 'EXPLORATION'
  | 'BATTLE'
  | 'CUSTOMIZE'
  | 'LEADERBOARD';

export interface ExplorationBonus {
  bonusCoins: number;
  bonusPotions: number;
  bonusSpElixirs?: number;
  atkBuffPercent: number;
  healedByNpc: boolean;
  cultureCompleted?: boolean;
  bossHpBonusPercent?: number;
}

export interface BattleResultPayload {
  levelNumber: number;
  won: boolean;
  stars: 0 | 1 | 2 | 3;
  scoreEarned: number;
  coinsEarned: number;
  xpEarned: number;
  correctCount: number;
  answeredCount: number;
  accuracy: number;
  remainingInventory?: PlayerInventory;
}

