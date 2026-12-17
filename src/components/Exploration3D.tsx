import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  Footprints,
  Heart,
  Home,
  Landmark,
  Lock,
  Mic,
  MicOff,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Volume2,
  Wind,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ExplorationBonus,
  LevelConfig,
  PlayerInventory,
  PlayerProfile,
  QuestionItem,
  TraditionalAttireId,
  TraditionalDishId,
} from '../types/game';
import type { AcehAttirePartId, AttireBodyZone } from '../data/traditionalAttire';
import { getCulinaryDishById, type AcehIngredientId } from '../data/culinaryBook';
import { buildBattleQuestions, getSubjectById } from '../data/curriculum';
import { shuffleQuestionOptions } from '../utils/quizShuffle';
import { DEFAULT_CUSTOMIZATION } from '../data/customization';
import { getVariantsForTier, pickClassmateVariants, variantCustomization } from '../data/characters';
import { DEFAULT_INVENTORY, getHeroStats } from '../data/itemsAndSkills';
import {
  bindSceneGraphicsQuality,
  createStudioContext,
  scheduleNextFrame,
  setupBiomeAtmosphere,
} from '../three/engine';
import { GRAPHICS_PRESETS, graphicsSettings } from '../utils/graphicsSettings';
import { animateStudent3D, buildStudent3D, type Student3DAnimMode } from '../three/buildStudent3D';
import { animateBoss3D, buildBoss3D } from '../three/buildBoss3D';
import {
  buildIslandBiome3D,
  buildTreasureChest3D,
  getExplorationPlayableRadius,
} from '../three/buildBiome3D';
import { buildRadarIslandPolygon } from '../three/islandGeometry';
import { buildSponsorStand3D, type SponsorStand3D } from '../three/buildSponsorStand3D';
import { getSponsorsForStage } from '../utils/sponsorRuntime';
import { SPONSOR_SLOTS } from '../data/sponsor';
import {
  animateMob3D,
  buildMob3D,
  getBiomeMobRoster,
  setMob3DLives,
  setMob3DLod,
  type Mob3DLodMode,
  type Mob3DRig,
  type MobTemplate,
} from '../three/buildMob3D';
import { getHantuSuara, withHantuDaerah } from '../data/hantuNusantara';
import {
  MAX_CONCURRENT_CHASERS,
  MAX_DIFFICULTY_TAHAP,
  advanceDifficultyOnMobDefeat,
  computeDifficultyModifiers,
  computeIslandSpawnLayout,
  resolveSponsorPlacements,
  createDefaultStageIslandConfig,
  createInitialDifficultyProgress,
  updateDifficultyOnWrongAnswer,
  type DifficultyProgressState,
  type StageIslandConfig,
} from '../data/pengaturanPulau';
import {
  buildCheckpointPillar3D,
  createVfx3DManager,
  updateCheckpointPillar3D,
  type CheckpointPillar3D,
  type Vfx3DManager,
} from '../three/vfx3D';
import { buildLoreTablet3D } from '../three/buildProps3D';
import {
  animateTraditionalNpc3D,
  buildTraditionalNpc3D,
  type GuideGesture,
  type TraditionalNpc3DRig,
} from '../three/buildTraditionalNpc3D';
import {
  buildIndonesianLandmark3D,
  type RumohAcehPartId,
} from '../three/buildIndonesianLandmarks3D';
import {
  buildSanggarBusana3D,
  SANGGAR_LOCAL_POS,
  SANGGAR_LOCAL_ROT_Y,
  type SanggarBusana3DController,
} from '../three/buildSanggarBusana3D';
import {
  buildWarungMieAceh3D,
  WARUNG_LOCAL_POS,
  WARUNG_LOCAL_ROT_Y,
  type WarungMieAceh3DController,
} from '../three/buildWarungMieAceh3D';
import { createEmotionBubble3D, type EmotionBubble3D } from '../three/emotionBubble3D';
import { getStageCulture } from '../data/cultureIndonesia';
import { getStageLandmarkSites } from '../data/indonesiaLandmarks';
import { getLiveCultureSceneForLevel } from '../data/cultureScenes';
import {
  buildFriendConversation,
  buildMentorConversation,
  getFieldEnemyEmotionalStances,
  getMobEncounterTaunt,
  getMobEncounterTauntAudioId,
  pickIslandCompanion,
  type EmotionalChoice,
  type EnemyEmotionalStance,
  type ExplorationConversation,
} from '../data/socialEmotions';
import { resolvePlayerAudioId } from '../data/pemeranSuara';
import {
  getStageStory,
  hasSeenStory,
  markStorySeen,
  personalizeLines,
} from '../data/story';
import { StoryCutsceneModal } from './StoryModal';
import { CulturalPavilionModal } from './CultureModal';
import { ExplorationDialogueModal } from './ExplorationDialogueModal';
import { DevVoiceSourceBadge } from './DevVoiceSourceBadge';
import {
  LiveCultureScene,
  type AttireInteractionEvent,
  type LiveCulture3DDirective,
  type WarungInteractionEvent,
} from './LiveCultureScene';
import { PlayerStatusHUD } from './PlayerStatusHUD';
import type { AvatarPose } from './StudentAvatar';
import { ConsoleInfoFeed } from './ConsoleInfoFeed';
import { ScreenVfxOverlay, type ScreenVfxEvent, type ScreenVfxKind } from './ScreenVfxOverlay';
import { createWorldAudio3D } from '../three/worldAudio3D';
import { soundFx } from '../utils/sound';
import { useCompactViewport } from '../utils/viewport';
import {
  buildWrongAnswerGuidance,
  canChallengeStageBoss,
  markCulturalActivityDone,
  markStageVisited,
  pickReviewQuestionsForStage,
  recordQuestionOutcome,
  recordSpokenGreeting,
} from '../utils/learningProgress';
import {
  inferGenderFromBodyStyle,
  inferGenderFromName,
  matchSpokenChoiceIndex,
  voiceEngine,
} from '../utils/voice';
import type { AdminTestFlags } from '../utils/adminRuntime';
import { contentStageOf } from '../data/stageContent';

interface Exploration3DProps {
  profile: PlayerProfile;
  level: LevelConfig;
  onEnterBossBattle: (bonus: ExplorationBonus) => void;
  onExitToMap: () => void;
  onDiscoverCulture?: (levelNum: number) => void;
  onUpdateProfile?: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  onOpenAudioSettings?: () => void;
  onLiveCultureActiveChange?: (active: boolean) => void;
  initialOpenLiveCulture?: boolean;
  adminTestFlags?: AdminTestFlags;
  islandConfig?: StageIslandConfig;
}

interface ChestConfig {
  id: number;
  pos: THREE.Vector3;
  color: number;
  coins: number;
  potion: number;
  spElixir: number;
  atkBuff: number;
  label: string;
}

const FRIEND_POS = new THREE.Vector3(-36, 0, 12);
const NPC_POS = new THREE.Vector3(-26, 0, -8);
const LORE_TABLET_POS = new THREE.Vector3(-12, 0, -14);
const TRADITIONAL_HOUSE_POS = new THREE.Vector3(-18, 0, 11);
const TRADITIONAL_GUIDE_POS = new THREE.Vector3(-13.6, 0, 15.2);
const ICONIC_LANDMARK_POS = new THREE.Vector3(12, 0, 24);
const ICONIC_GUIDE_POS = new THREE.Vector3(7.4, 0, 20.4);
const BOSS_POS = new THREE.Vector3(48, 0, 0);
const SPAWN_POS = new THREE.Vector3(-50, 0, 4);

const CHECKPOINT_CONFIGS: { id: number; name: string; pos: THREE.Vector3 }[] = [
  { id: 0, name: 'Pilar Jalur Barat', pos: new THREE.Vector3(-32, 0, -2) },
  { id: 1, name: 'Pilar Simpang Tengah', pos: new THREE.Vector3(0, 0, 5) },
  { id: 2, name: 'Pilar Gerbang Timur', pos: new THREE.Vector3(30, 0, 6) },
];

interface MobRuntime {
  id: number;
  template: MobTemplate;
  rig: Mob3DRig;
  home: THREE.Vector3;
  target: THREE.Vector3;
  defeated: boolean;
  waitTimer: number;
  state: 'patrol' | 'chase' | 'attack' | 'hurt';
  cooldown: number;
  remainingHits: number;
  maxHits: number;
}

interface RadarSnapshot {
  px: number;
  pz: number;
  yaw: number;
  mobs: { id: number; x: number; z: number; defeated: boolean; chasing: boolean }[];
}

interface ActiveSkirmish {
  mobId: number;
  template: MobTemplate;
  question: QuestionItem;
  answeredIndex: number | null;
  result: 'correct' | 'wrong' | null;
  tauntLine: string;
  enemyMoodLabel: string;
  usedStance: EnemyEmotionalStance | null;
  tahap: number;
  rewardCoins: number;
  wrongHpLoss: number;
  wrongHpLossEmpati: number;
  remainingHits: number;
  maxHits: number;
  phaseNote: string | null;
}

const _moveVec = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _toPlayer = new THREE.Vector3();
const _chefWorldPos = new THREE.Vector3();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _occRaycaster = new THREE.Raycaster();
const _occTarget = new THREE.Vector3();
const _occDir = new THREE.Vector3();
const _occHits: THREE.Intersection[] = [];
const _occBlockedMats = new Set<THREE.Material>();
const _occFadedMats = new Set<THREE.Material>();
const _occGuideCheckPos = new THREE.Vector3();

function isOcclusionExempt(obj: THREE.Object3D | null): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return true;
    if (cur.userData?.occlusionExempt) return true;
    cur = cur.parent;
  }
  return false;
}

function wrapAngleRad(angle: number): number {
  let r = (angle + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
}

function dampAngleRad(current: number, target: number, lambda: number, dt: number): number {
  return current + wrapAngleRad(target - current) * (1 - Math.exp(-lambda * dt));
}

/**
 * Computes an open 3/4 theatrical yaw for a speaking guide:
 * - Body angled ~45° from the player toward the active camera so the guide talks warmly to the player
 * - Face guaranteed clearly visible to the camera (never turning back or full profile away from camera)
 */
function computeGuideSpeakingYaw(
  guideX: number,
  guideZ: number,
  playerX: number,
  playerZ: number,
  camX: number,
  camZ: number
): number {
  const yawToPlayer = Math.atan2(playerX - guideX, playerZ - guideZ);
  const yawToCam = Math.atan2(camX - guideX, camZ - guideZ);
  const diff = wrapAngleRad(yawToCam - yawToPlayer);
  const absDiff = Math.abs(diff);
  const sign = diff >= 0 ? 1 : -1;

  if (absDiff <= Math.PI / 4) {
    return yawToPlayer + diff * 0.5;
  }

  let yaw = yawToPlayer + sign * (Math.PI / 4);
  const camErr = wrapAngleRad(yawToCam - yaw);
  const maxCamErr = (48 * Math.PI) / 180;
  if (Math.abs(camErr) > maxCamErr) {
    yaw = yawToCam - Math.sign(camErr) * maxCamErr;
  }
  return yaw;
}

export const Exploration3D: React.FC<Exploration3DProps> = ({
  profile,
  level,
  onEnterBossBattle,
  onExitToMap,
  onDiscoverCulture,
  onUpdateProfile,
  onOpenAudioSettings,
  onLiveCultureActiveChange,
  initialOpenLiveCulture = false,
  adminTestFlags,
  islandConfig,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Snapshot pengaturan pulau tepat saat masuk stage agar tidak pernah berubah di tengah permainan
  const stageConfigRef = useRef<StageIslandConfig>(
    islandConfig
      ? { ...islandConfig, peti: islandConfig.peti.map((c) => ({ ...c })) }
      : createDefaultStageIslandConfig(level.level)
  );
  const stageConfig = stageConfigRef.current;

  const spawnLayout = useMemo(
    () => computeIslandSpawnLayout(level.arcId, stageConfig),
    [level.arcId, stageConfig]
  );

  const chestConfigs = useMemo<ChestConfig[]>(
    () =>
      spawnLayout.chests.map((c) => ({
        id: c.id,
        pos: new THREE.Vector3(c.x, 0, c.z),
        color: c.color,
        coins: c.coins,
        potion: c.hpPotion,
        spElixir: c.spElixir,
        atkBuff: c.atkBuff,
        label: c.label,
      })),
    [spawnLayout]
  );

  const mobSpawnCoords = useMemo<[number, number][]>(
    () => spawnLayout.mobs.map((m) => [m.x, m.z]),
    [spawnLayout]
  );

  const heroStats = useMemo(
    () => getHeroStats(profile.xp, profile.upgrades, level.level),
    [profile.xp, profile.upgrades, level.level]
  );

  const stageCulture = useMemo(() => getStageCulture(level.level), [level.level]);
  const stageLandmarks = useMemo(() => getStageLandmarkSites(level.level), [level.level]);
  const heroGender = useMemo(
    () => inferGenderFromBodyStyle(profile.customization.bodyStyle),
    [profile.customization.bodyStyle]
  );
  const mentorGender = useMemo(() => inferGenderFromName(level.npcName), [level.npcName]);
  const companion = useMemo(
    () => pickIslandCompanion(profile.tier, profile.customization.bodyStyle, level.level),
    [profile.tier, profile.customization.bodyStyle, level.level]
  );

  const [fieldHp, setFieldHp] = useState<number>(heroStats.maxHp);
  const [fieldSp, setFieldSp] = useState<number>(heroStats.maxSp);
  const [fieldBag, setFieldBag] = useState<PlayerInventory>(() => ({
    ...(profile.inventory ?? DEFAULT_INVENTORY),
  }));
  const fieldBagRef = useRef(fieldBag);
  fieldBagRef.current = fieldBag;
  const fieldBagStartRef = useRef<PlayerInventory>(fieldBag);
  // Saat masuk arena bos, sisa tas dibawa lewat explorationBonus; jangan disinkronkan dua kali.
  const enteringBossBattleRef = useRef(false);
  const onUpdateProfileRef = useRef(onUpdateProfile);
  onUpdateProfileRef.current = onUpdateProfile;

  // Timeout yang tertunda dibatalkan saat keluar adegan agar tidak menyentuh rig/VFX yang sudah dibuang.
  const mountedRef = useRef(true);
  const pendingTimeoutsRef = useRef<Set<number>>(new Set());
  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      pendingTimeoutsRef.current.delete(id);
      if (mountedRef.current) fn();
    }, ms);
    pendingTimeoutsRef.current.add(id);
  }, []);
  useEffect(() => {
    mountedRef.current = true;
    const pending = pendingTimeoutsRef.current;
    return () => {
      mountedRef.current = false;
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
      // Keluar ke peta tanpa melawan bos: ramuan yang terpakai di lapangan tetap terpotong.
      if (enteringBossBattleRef.current) return;
      const bag = fieldBagRef.current;
      onUpdateProfileRef.current?.((prev) => {
        const inv = prev.inventory ?? DEFAULT_INVENTORY;
        const next = { ...inv };
        let changed = false;
        (Object.keys(bag) as (keyof PlayerInventory)[]).forEach((k) => {
          const cur = Number(inv[k]) || 0;
          const left = Math.max(0, Math.min(cur, Number(bag[k]) || 0));
          if (left !== cur) {
            next[k] = left;
            changed = true;
          }
        });
        return changed ? { ...prev, inventory: next } : prev;
      });
    };
  }, []);
  const [openedChests, setOpenedChests] = useState<number[]>([]);
  const [activatedCheckpoints, setActivatedCheckpoints] = useState<number[]>([]);
  const [npcTalked, setNpcTalked] = useState(false);
  const [friendTalked, setFriendTalked] = useState(false);
  const [bondCount, setBondCount] = useState(0);
  const [activeConversation, setActiveConversation] = useState<ExplorationConversation | null>(null);
  const [completedLandmarkIds, setCompletedLandmarkIds] = useState<string[]>([]);
  // Hadiah kuis wisata budaya dicatat terpisah: id rumah adat sudah ditandai sejak langkah 'salam'.
  const [liveQuizRewarded, setLiveQuizRewarded] = useState(false);
  const liveQuizRewardedRef = useRef(false);
  const [heroEmotionPose, setHeroEmotionPose] = useState<AvatarPose>('idle');
  const [skirmishListening, setSkirmishListening] = useState(false);
  const [skirmishMicNote, setSkirmishMicNote] = useState('');
  const [tabletFound, setTabletFound] = useState(false);
  const [tabletModalOpen, setTabletModalOpen] = useState(false);
  const [cultureModalOpen, setCultureModalOpen] = useState(false);
  const [bossGateModalOpen, setBossGateModalOpen] = useState(false);
  const [cultureCompleted, setCultureCompleted] = useState<boolean>(() =>
    canChallengeStageBoss(profile, level.level)
  );
  const stageStory = useMemo(() => getStageStory(level.level), [level.level]);
  const liveCultureScene = useMemo(() => getLiveCultureSceneForLevel(level.level), [level.level]);
  const [liveCultureOpen, setLiveCultureOpen] = useState(false);
  const [liveCultureStartSection, setLiveCultureStartSection] = useState<'house' | 'situs'>('house');
  const [nearLiveGuide, setNearLiveGuide] = useState(false);
  const [nearLiveGuideSection, setNearLiveGuideSection] = useState<'house' | 'situs'>('house');
  const [livePartTap, setLivePartTap] = useState<{ part: RumohAcehPartId; seq: number } | null>(null);
  const [liveAttireEvent, setLiveAttireEvent] = useState<AttireInteractionEvent | null>(null);
  const [liveWarungEvent, setLiveWarungEvent] = useState<WarungInteractionEvent | null>(null);
  const stageCutsceneLines = useMemo(
    () => personalizeLines(stageStory.briefingLines, profile.name),
    [stageStory, profile.name]
  );
  const [storyCutsceneOpen, setStoryCutsceneOpen] = useState<boolean>(() => {
    if (initialOpenLiveCulture) return false;
    const key = `stage_story_${level.level}`;
    return !hasSeenStory(key);
  });
  const isCompactViewport = useCompactViewport();
  const [tujuanOpen, setTujuanOpen] = useState(false);
  const tujuanMenuRef = useRef<HTMLDivElement | null>(null);
  const [joystickKnob, setJoystickKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const joystickVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joystickPointerIdRef = useRef<number | null>(null);
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);
  const jumpRequestRef = useRef<boolean>(false);

  const [defeatedMobIds, setDefeatedMobIds] = useState<number[]>([]);
  const [mobCoins, setMobCoins] = useState(0);
  const [mobAtkBuff, setMobAtkBuff] = useState(0);
  const [currentTahap, setCurrentTahap] = useState(0);
  const [isSprintingUI, setIsSprintingUI] = useState(false);
  const [screenVfx, setScreenVfx] = useState<ScreenVfxEvent | null>(null);
  const fieldPotionsUsedRef = useRef<number>(0);
  const difficultyProgressRef = useRef<DifficultyProgressState>(createInitialDifficultyProgress());
  const shownQuestionIdsRef = useRef<Set<string>>(new Set());
  const reviewQueueRef = useRef<QuestionItem[]>(
    pickReviewQuestionsForStage(profile, level.level, 3).map((r) => r.question)
  );
  const questionFetchCountRef = useRef(0);
  const isCompactViewportRef = useRef(isCompactViewport);
  useEffect(() => {
    isCompactViewportRef.current = isCompactViewport;
  }, [isCompactViewport]);

  const [skirmish, setSkirmish] = useState<ActiveSkirmish | null>(null);
  const [radar, setRadar] = useState<RadarSnapshot>(() => ({
    px: SPAWN_POS.x,
    pz: SPAWN_POS.z,
    yaw: Math.PI / 2,
    mobs: mobSpawnCoords.map(([x, z], i) => ({ id: i, x, z, defeated: false, chasing: false })),
  }));

  const [dialogTitle, setDialogTitle] = useState(
    `Stage ${String(level.level).padStart(2, '0')} · ${level.name} (${level.regionName})`
  );
  const [dialogBody, setDialogBody] = useState(
    `Kunjungi ${stageLandmarks.traditionalHouse.name} & ${stageLandmarks.iconicLandmark.name} bersama pemandu berpakaian adat, lalu tantang Bos di timur.`
  );

  // Ambil soal dinamis sesuai tahap kesulitan saat ini tanpa mengulang soal yang sudah tampil di stage ini
  const pickDynamicSkirmishQuestion = useCallback(
    (targetDifficulty: 1 | 2 | 3 | 4): QuestionItem => {
      const shown = shownQuestionIdsRef.current;
      const callIdx = questionFetchCountRef.current;
      questionFetchCountRef.current += 1;

      // Pertahankan fitur ulangan berkala untuk soal yang pernah salah
      if (callIdx === 0 || callIdx % 4 === 0) {
        const reviewCandidate = reviewQueueRef.current.find((rq) => !shown.has(rq.id));
        if (reviewCandidate) {
          shown.add(reviewCandidate.id);
          return reviewCandidate;
        }
      }

      const pool = buildBattleQuestions(profile.grade, profile.subject, targetDifficulty, 28);
      const unseen = pool.find((q) => !shown.has(q.id));
      if (unseen) {
        shown.add(unseen.id);
        return unseen;
      }

      // Jika semua soal di tingkat ini sudah pernah keluar, coba soal review yang belum keluar
      const fallbackReview = reviewQueueRef.current.find((rq) => !shown.has(rq.id));
      if (fallbackReview) {
        shown.add(fallbackReview.id);
        return fallbackReview;
      }

      // Jika semua soal benar-benar habis, acak ulang urutan pilihan agar tetap segar
      const recycled = pool[callIdx % Math.max(1, pool.length)];
      return shuffleQuestionOptions(recycled);
    },
    [profile.grade, profile.subject]
  );

  // Refs shared with 3D render loop so React state never tears down WebGL
  const keysRef = useRef<Record<string, boolean>>({});
  const sprintBtnRef = useRef<boolean>(false);
  const clickTargetRef = useRef<THREE.Vector3 | null>(null);
  const jumpVelocityRef = useRef<number>(0);
  const actionAnimRef = useRef<{ mode: Student3DAnimMode; timer: number }>({ mode: 'idle', timer: 0 });
  const friendAnimRef = useRef<{ mode: Student3DAnimMode; timer: number }>({
    mode: 'idle',
    timer: 0,
  });
  const openedChestsRef = useRef<Set<number>>(new Set());
  const activatedCheckpointsRef = useRef<Set<number>>(new Set());
  const respawnPosRef = useRef<THREE.Vector3>(SPAWN_POS.clone());
  const vfx3dRef = useRef<Vfx3DManager | null>(null);
  const heroBubbleRef = useRef<EmotionBubble3D | null>(null);
  const friendBubbleRef = useRef<EmotionBubble3D | null>(null);
  const mentorBubbleRef = useRef<EmotionBubble3D | null>(null);
  const houseGuideBubbleRef = useRef<EmotionBubble3D | null>(null);
  const secondaryGuideBubbleRef = useRef<EmotionBubble3D | null>(null);
  const chefBubbleRef = useRef<EmotionBubble3D | null>(null);
  const monumentGuideBubbleRef = useRef<EmotionBubble3D | null>(null);
  const enemyBubbleRef = useRef<EmotionBubble3D | null>(null);
  const npcTalkedRef = useRef<boolean>(false);
  const friendTalkedRef = useRef<boolean>(false);
  const friendProximityCooldownRef = useRef<number>(0);
  const npcProximityCooldownRef = useRef<number>(0);
  const houseProximityCooldownRef = useRef<number>(0);
  const monumentProximityCooldownRef = useRef<number>(0);
  const activeConversationRef = useRef<ExplorationConversation | null>(null);
  const liveCultureOpenRef = useRef<boolean>(false);
  const liveCultureDirectiveRef = useRef<LiveCulture3DDirective | null>(null);
  const liveBottomPanelPxRef = useRef<number>(0);
  const nearLiveGuideRef = useRef<boolean>(false);
  const liveGreetedThisApproachRef = useRef<boolean>(false);
  const liveTapSeqRef = useRef<number>(0);
  const liveAttireSeqRef = useRef<number>(0);
  const liveWarungSeqRef = useRef<number>(0);
  const sanggarRef = useRef<SanggarBusana3DController | null>(null);
  const equippedTraditionalAttireRef = useRef<TraditionalAttireId>(
    profile.customization.traditionalAttire ?? 'none'
  );
  const voiceSpeakingRef = useRef<boolean>(false);
  const tabletFoundRef = useRef<boolean>(false);
  const cultureCompletedRef = useRef<boolean>(cultureCompleted);
  const canChallengeBoss = canChallengeStageBoss(profile, level.level, cultureCompleted);
  const canChallengeBossRef = useRef<boolean>(canChallengeBoss);
  const bossGateCooldownRef = useRef<number>(0);
  // Popup jarak dekat baru boleh muncul lagi setelah pemain menjauh dulu (tidak muncul berulang saat diam).
  const friendArmedRef = useRef<boolean>(true);
  const npcArmedRef = useRef<boolean>(true);
  const bossGateArmedRef = useRef<boolean>(true);
  const storyPausedRef = useRef<boolean>(storyCutsceneOpen);
  const triggeredBossRef = useRef<boolean>(false);
  const mobCoinsRef = useRef<number>(0);
  const mobAtkBuffRef = useRef<number>(0);
  const skirmishRef = useRef<ActiveSkirmish | null>(null);
  const skirmishAnimRef = useRef<{ mode: 'none' | 'player_hit' | 'mob_hit'; timer: number }>({
    mode: 'none',
    timer: 0,
  });
  const mobsRuntimeRef = useRef<MobRuntime[]>([]);
  const playerPosRef = useRef<THREE.Vector3>(SPAWN_POS.clone());
  const graceCooldownRef = useRef<number>(0);

  const triggerScreenVfx = useCallback(
    (kind: ScreenVfxKind, title?: string, subtitle?: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setScreenVfx({ id, kind, title, subtitle });
      const duration = kind === 'checkpoint' || kind === 'skirmish_win' ? 1900 : 1050;
      later(() => {
        setScreenVfx((cur) => (cur?.id === id ? null : cur));
      }, duration);
    },
    [later]
  );

  const triggerScreenVfxRef = useRef(triggerScreenVfx);
  useEffect(() => {
    triggerScreenVfxRef.current = triggerScreenVfx;
  }, [triggerScreenVfx]);

  useEffect(() => {
    skirmishRef.current = skirmish;
  }, [skirmish]);

  useEffect(() => {
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  useEffect(() => {
    liveCultureOpenRef.current = liveCultureOpen;
    if (!liveCultureOpen) {
      liveCultureDirectiveRef.current = null;
    }
    onLiveCultureActiveChange?.(liveCultureOpen);
  }, [liveCultureOpen, onLiveCultureActiveChange]);

  useEffect(() => {
    return () => {
      onLiveCultureActiveChange?.(false);
    };
  }, [onLiveCultureActiveChange]);

  useEffect(() => {
    equippedTraditionalAttireRef.current = profile.customization.traditionalAttire ?? 'none';
  }, [profile.customization.traditionalAttire]);

  // Stage-scoped audio loading: only index/load audio for the currently played stage (Requirement 10)
  useEffect(() => {
    void voiceEngine.prepareStage(level.level);
  }, [level.level]);

  useEffect(() => {
    return voiceEngine.subscribeSpeaking((speaking) => {
      voiceSpeakingRef.current = speaking;
    });
  }, []);

  useEffect(() => {
    canChallengeBossRef.current = canChallengeBoss;
  }, [canChallengeBoss]);

  useEffect(() => {
    onUpdateProfile?.((prev) => markStageVisited(prev, level.level));
    // Only run when entering a stage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.level]);

  useEffect(() => {
    storyPausedRef.current =
      storyCutsceneOpen ||
      tabletModalOpen ||
      cultureModalOpen ||
      bossGateModalOpen ||
      Boolean(activeConversation);
  }, [storyCutsceneOpen, tabletModalOpen, cultureModalOpen, bossGateModalOpen, activeConversation]);

  const subjectInfo = getSubjectById(profile.subject);
  const studyTip = subjectInfo.studyTips[(level.level - 1) % subjectInfo.studyTips.length];

  const openFriendConversation = useCallback(() => {
    // Jangan menumpuk dialog di atas pertarungan atau dialog lain.
    if (skirmishRef.current || activeConversationRef.current) return;
    clickTargetRef.current = null;
    const conv = buildFriendConversation(profile.name, companion, level, stageCulture);
    setActiveConversation(conv);
    activeConversationRef.current = conv;
    friendAnimRef.current = { mode: conv.initialPartnerAnim, timer: 4.5 };
    actionAnimRef.current = { mode: 'talk', timer: 3.5 };
    friendBubbleRef.current?.show(conv.initialMood, conv.initialMoodLabel, 6);
    soundFx.emotionStinger(conv.initialMood === 'worried' ? 'worried' : 'happy');
    setDialogTitle(`Percakapan · ${companion.meta.name}`);
    setDialogBody(`Berbicaralah dengan ${companion.meta.name} lewat suara atau tombol emosi!`);
  }, [companion, level, profile.name, stageCulture]);

  const openMentorConversation = useCallback(() => {
    clickTargetRef.current = null;
    const conv = buildMentorConversation(
      profile.name,
      level,
      stageCulture,
      subjectInfo.shortName,
      studyTip
    );
    setActiveConversation(conv);
    activeConversationRef.current = conv;
    actionAnimRef.current = { mode: 'talk', timer: 3.5 };
    mentorBubbleRef.current?.show('warm', 'Selamat Datang!', 6);
    soundFx.emotionStinger('warm');
    setDialogTitle(`${level.npcName} · ${level.npcRole}`);
    setDialogBody(`Mentor ${stageCulture.tribeName} menyapamu dengan “${stageCulture.greetingPhrase}”!`);
  }, [level, profile.name, stageCulture, studyTip, subjectInfo.shortName]);

  const openLiveCultureScene = useCallback((section: 'house' | 'situs' = 'house') => {
    if (!liveCultureScene) return;
    if (skirmishRef.current || activeConversationRef.current) return;
    clickTargetRef.current = null;
    setNearLiveGuide(false);
    nearLiveGuideRef.current = false;
    setLiveCultureStartSection(section);
    setLiveCultureOpen(true);
    liveCultureOpenRef.current = true;
    soundFx.itemSparkle('gold');
    const fxPos = section === 'situs' ? ICONIC_LANDMARK_POS : TRADITIONAL_HOUSE_POS;
    vfx3dRef.current?.emit('item_gold', fxPos.x, 0.2, fxPos.z);
  }, [liveCultureScene]);

  const initialLiveCultureTriggeredRef = useRef(false);
  useEffect(() => {
    if (!initialOpenLiveCulture || !liveCultureScene || initialLiveCultureTriggeredRef.current) return;
    initialLiveCultureTriggeredRef.current = true;
    openLiveCultureScene('house');
  }, [initialOpenLiveCulture, liveCultureScene, openLiveCultureScene]);

  const handleExitLiveCultureScene = useCallback(() => {
    setLiveCultureOpen(false);
    liveCultureOpenRef.current = false;
    liveCultureDirectiveRef.current = null;
    liveBottomPanelPxRef.current = 0;
    jumpVelocityRef.current = 0;
    keysRef.current = {};
    voiceEngine.stopSpeaking();
    voiceEngine.stopListening();
    // Event ketukan lama jangan terbawa ke sanggar berikutnya.
    setLivePartTap(null);
    setLiveAttireEvent(null);
    setLiveWarungEvent(null);
    houseGuideBubbleRef.current?.show('warm', stageLandmarks.traditionalHouse.name, 0);
  }, [stageLandmarks.traditionalHouse.name]);

  const handleLiveBottomPanelHeight = useCallback((px: number) => {
    liveBottomPanelPxRef.current = px;
  }, []);

  const handleLiveCultureDirective = useCallback((directive: LiveCulture3DDirective) => {
    liveCultureDirectiveRef.current = directive;
    const bubbleMood =
      directive.emotion === 'proud'
        ? 'proud'
        : directive.emotion === 'excited' || directive.emotion === 'happy'
        ? 'happy'
        : 'warm';
    if (directive.chefBubbleText) {
      chefBubbleRef.current?.show(bubbleMood, directive.chefBubbleText, 4.5);
    } else if (directive.monumentBubbleText) {
      monumentGuideBubbleRef.current?.show(bubbleMood, directive.monumentBubbleText, 4.5);
    } else if (directive.secondaryGuideBubbleText) {
      secondaryGuideBubbleRef.current?.show(bubbleMood, directive.secondaryGuideBubbleText, 4.5);
    } else if (directive.bubbleText) {
      houseGuideBubbleRef.current?.show(bubbleMood, directive.bubbleText, 4.5);
    }
  }, []);

  const handleUnlockAndEquipAttire = useCallback(
    (attireId: Exclude<TraditionalAttireId, 'none'>, equipNow: boolean) => {
      equippedTraditionalAttireRef.current = equipNow ? attireId : 'none';
      cultureCompletedRef.current = true;
      setCultureCompleted(true);
      onUpdateProfile?.((prev) => {
        const existingWardrobe = prev.wardrobeAttires ?? [];
        const nextWardrobe = existingWardrobe.includes(attireId)
          ? existingWardrobe
          : [...existingWardrobe, attireId];
        return markCulturalActivityDone(
          {
            ...prev,
            wardrobeAttires: nextWardrobe,
            customization: {
              ...prev.customization,
              traditionalAttire: equipNow ? attireId : 'none',
            },
          },
          level.level
        );
      });
    },
    [level.level, onUpdateProfile]
  );

  const handleUnlockCulinaryDish = useCallback(
    (dishId: TraditionalDishId) => {
      cultureCompletedRef.current = true;
      setCultureCompleted(true);
      onUpdateProfile?.((prev) => {
        const existingDishes = prev.culinaryBookDishes ?? [];
        const basePrev = existingDishes.includes(dishId)
          ? prev
          : {
              ...prev,
              culinaryBookDishes: [...existingDishes, dishId],
            };
        return markCulturalActivityDone(basePrev, level.level);
      });
    },
    [level.level, onUpdateProfile]
  );

  const handleGreetingPracticed = useCallback(
    (stageNum: number, phrase: string, meaning: string, audioId?: string) => {
      cultureCompletedRef.current = true;
      setCultureCompleted(true);
      onUpdateProfile?.((prev) =>
        recordSpokenGreeting(markCulturalActivityDone(prev, stageNum), stageNum, {
          phrase,
          meaning,
          audioId,
        })
      );
    },
    [onUpdateProfile]
  );

  const handleTriggerWrongPartReturn = useCallback((partId: AcehAttirePartId) => {
    sanggarRef.current?.endDragWithReturn(partId);
  }, []);

  // Keyboard shortcut (Enter or F) to start chatting when standing near Rumah Adat or Situs Ikonik guide
  useEffect(() => {
    if (!nearLiveGuide || liveCultureOpen || !liveCultureScene) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key.toLowerCase() === 'f') {
        // Enter di tombol/kolom isian milik dialog lain jangan membuka Rumah Adat.
        const t = e.target as HTMLElement | null;
        if (t && t.closest('button, input, textarea, select, [role="dialog"]')) return;
        if (skirmishRef.current || activeConversationRef.current || storyPausedRef.current) return;
        e.preventDefault();
        openLiveCultureScene(nearLiveGuideSection);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [liveCultureOpen, liveCultureScene, nearLiveGuide, nearLiveGuideSection, openLiveCultureScene]);

  const openFriendConvRef = useRef(openFriendConversation);
  const openMentorConvRef = useRef(openMentorConversation);
  useEffect(() => {
    openFriendConvRef.current = openFriendConversation;
    openMentorConvRef.current = openMentorConversation;
  }, [openFriendConversation, openMentorConversation]);

  const handleSelectConversationChoice = useCallback(
    (choice: EmotionalChoice) => {
      const conv = activeConversationRef.current;
      if (!conv) return;

      const isFriend = conv.kind === 'friend';
      const alreadyGotReward = isFriend ? friendTalkedRef.current : npcTalkedRef.current;

      // Expressive 3D animations & floating 3D emotion bubbles on BOTH characters
      actionAnimRef.current = { mode: choice.heroAnim, timer: 2.6 };
      setHeroEmotionPose(choice.heroPose);
      later(() => setHeroEmotionPose('idle'), 3200);

      heroBubbleRef.current?.show(
        choice.partnerEmotion === 'warm' ? 'warm' : 'excited',
        choice.emotionTag.split('·')[0].trim(),
        4.2
      );

      if (isFriend) {
        friendAnimRef.current = { mode: choice.partnerAnim, timer: 3.5 };
        friendBubbleRef.current?.show(choice.partnerEmotion, choice.partnerEmotionLabel, 5.5);
        vfx3dRef.current?.emit('item_gold', FRIEND_POS.x, 0.2, FRIEND_POS.z);
      } else {
        mentorBubbleRef.current?.show(choice.partnerEmotion, choice.partnerEmotionLabel, 5.5);
        vfx3dRef.current?.emit('item_hp', NPC_POS.x, 0.2, NPC_POS.z);
      }

      soundFx.emotionStinger('bonded');
      setBondCount((b) => b + choice.bondGain);

        if (!alreadyGotReward) {
        if (isFriend) {
          friendTalkedRef.current = true;
          setFriendTalked(true);
        } else {
          npcTalkedRef.current = true;
          setNpcTalked(true);
          const stTag = String(contentStageOf(level.level)).padStart(2, '0');
          onUpdateProfile?.((prev) =>
            recordSpokenGreeting(prev, level.level, {
              phrase: stageCulture.greetingPhrase,
              meaning: stageCulture.greetingMeaning,
              audioId: `stage${stTag}/s${stTag}_atlas_sapaan`,
            })
          );
        }

        if (choice.rewardCoins > 0) {
          mobCoinsRef.current += choice.rewardCoins;
          setMobCoins(mobCoinsRef.current);
        }
        if (choice.rewardAtkBuff > 0) {
          mobAtkBuffRef.current = Math.min(60, mobAtkBuffRef.current + choice.rewardAtkBuff);
          setMobAtkBuff(mobAtkBuffRef.current);
        }
        if (choice.rewardHp > 0) {
          setFieldHp((h) => Math.min(heroStats.maxHp, h + choice.rewardHp));
        }
        if (choice.rewardSp > 0) {
          setFieldSp((s) => Math.min(heroStats.maxSp, s + choice.rewardSp));
        }
        if (choice.rewardPotion > 0) {
          setFieldBag((prev) => ({ ...prev, hp_potion: prev.hp_potion + choice.rewardPotion }));
        }

        triggerScreenVfx(
          isFriend ? 'item_gold' : 'item_hp',
          `IKATAN PERSAHABATAN · ${conv.speakerName.toUpperCase()}`,
          choice.rewardSummary
        );
      }

      setDialogTitle(`Ikatan Hangat · ${conv.speakerName}`);
      setDialogBody(`${choice.partnerEmotionLabel}! ${choice.rewardSummary}`);
    },
    [heroStats.maxHp, heroStats.maxSp, level.level, onUpdateProfile, stageCulture.greetingMeaning, stageCulture.greetingPhrase, triggerScreenVfx]
  );

  const handleCompleteCultureChallenge = useCallback(() => {
    cultureCompletedRef.current = true;
    setCultureCompleted(true);
    mobCoinsRef.current += 35;
    mobAtkBuffRef.current = Math.min(60, mobAtkBuffRef.current + 12);
    setMobCoins(mobCoinsRef.current);
    setMobAtkBuff(mobAtkBuffRef.current);
    setFieldSp((s) => Math.min(heroStats.maxSp, s + 25));
    actionAnimRef.current = { mode: 'celebrate', timer: 1.5 };
    vfx3dRef.current?.emit('item_gold', TRADITIONAL_HOUSE_POS.x, 0.2, TRADITIONAL_HOUSE_POS.z);
    triggerScreenVfx(
      'item_gold',
      `BUDAYA ${stageCulture.tribeName.toUpperCase()} DIKUASAI`,
      '+35 Koin · +12% ATK · +25 SP'
    );
    setDialogTitle(`Wawasan Budaya · ${stageCulture.tribeName}`);
    setDialogBody(
      `Mantap! Kamu mengenal bahasa ${stageCulture.languageName}, ${stageCulture.traditionalClothing}, dan ${stageCulture.traditionalFood} (+35 Koin · +12% ATK)!`
    );
    onUpdateProfile?.((prev) => markCulturalActivityDone(prev, level.level));
    onDiscoverCulture?.(level.level);
  }, [heroStats.maxSp, level.level, onDiscoverCulture, onUpdateProfile, stageCulture, triggerScreenVfx]);

  const handleVisitedLivePlace = useCallback(
    (place: 'house' | 'situs') => {
      const targetId =
        place === 'situs' ? stageLandmarks.iconicLandmark.id : stageLandmarks.traditionalHouse.id;
      setCompletedLandmarkIds((prev) => {
        if (prev.includes(targetId)) return prev;
        return [...prev, targetId];
      });
      if (place === 'situs') {
        monumentGuideBubbleRef.current?.show('proud', 'Situs Dikunjungi!', 5);
      } else {
        houseGuideBubbleRef.current?.show('proud', 'Rumah Adat Dikunjungi!', 5);
      }
    },
    [stageLandmarks.iconicLandmark.id, stageLandmarks.traditionalHouse.id]
  );

  const handleCompleteLiveCultureQuiz = useCallback(
    (correctCount: number, totalCount: number, visitedPlaces: { house: boolean; situs: boolean }) => {
      const houseId = stageLandmarks.traditionalHouse.id;
      const iconicId = stageLandmarks.iconicLandmark.id;
      if (liveQuizRewardedRef.current) return;
      liveQuizRewardedRef.current = true;
      setLiveQuizRewarded(true);
      setCompletedLandmarkIds((prev) => {
        const next = new Set(prev);
        if (visitedPlaces.house) next.add(houseId);
        if (visitedPlaces.situs) next.add(iconicId);
        return Array.from(next);
      });
      cultureCompletedRef.current = true;
      setCultureCompleted(true);
      mobCoinsRef.current += 40;
      mobAtkBuffRef.current = Math.min(60, mobAtkBuffRef.current + 10);
      setMobCoins(mobCoinsRef.current);
      setMobAtkBuff(mobAtkBuffRef.current);
      setFieldSp((s) => Math.min(heroStats.maxSp, s + 25));
      actionAnimRef.current = { mode: 'celebrate', timer: 1.8 };
      vfx3dRef.current?.emit('item_gold', TRADITIONAL_HOUSE_POS.x, 0.2, TRADITIONAL_HOUSE_POS.z);
      if (visitedPlaces.house) {
        houseGuideBubbleRef.current?.show('proud', 'Wawasan Tuntas!', 6);
      }
      if (visitedPlaces.situs) {
        monumentGuideBubbleRef.current?.show('proud', 'Situs Dikuasai!', 6);
      }
      soundFx.emotionStinger('bonded');
      triggerScreenVfx(
        'item_gold',
        `WISATA BUDAYA TUNTAS (${correctCount}/${totalCount})`,
        '+40 Koin · +10% ATK · +25 SP'
      );
      setDialogTitle(`Wawasan Situs · ${stageLandmarks.traditionalHouse.name}`);
      setDialogBody(
        `Hebat! Kunjungan budaya selesai (${correctCount}/${totalCount} benar). Bonus +40 Koin & +10% ATK aktif!`
      );
      onUpdateProfile?.((prev) => markCulturalActivityDone(prev, level.level));
      onDiscoverCulture?.(level.level);
    },
    [heroStats.maxSp, level.level, onDiscoverCulture, onUpdateProfile, stageLandmarks, triggerScreenVfx]
  );

  const computeTotals = useCallback(() => {
    let chestCoins = 0;
    let chestAtk = 0;
    chestConfigs.forEach((c) => {
      if (openedChestsRef.current.has(c.id)) {
        chestCoins += c.coins;
        chestAtk += c.atkBuff;
      }
    });
    const activeMods = computeDifficultyModifiers(difficultyProgressRef.current.tahap, stageConfig);
    return {
      bonusCoins: chestCoins + mobCoinsRef.current,
      // Selisih bersih tas lapangan: hadiah peti + percakapan dikurangi ramuan yang dipakai di lapangan.
      bonusPotions: fieldBagRef.current.hp_potion - fieldBagStartRef.current.hp_potion,
      bonusSpElixirs: fieldBagRef.current.sp_elixir - fieldBagStartRef.current.sp_elixir,
      atkBuffPercent: Math.min(60, chestAtk + mobAtkBuffRef.current),
      healedByNpc: npcTalkedRef.current,
      cultureCompleted: cultureCompletedRef.current,
      bossHpBonusPercent: activeMods.bossHpBonusPercent,
    };
  }, [chestConfigs, stageConfig]);

  const handleQuickHeal = useCallback(() => {
    if (fieldBag.hp_potion <= 0 || fieldHp >= heroStats.maxHp) return;
    soundFx.itemSparkle('hp');
    fieldPotionsUsedRef.current += 1;
    setFieldBag((prev) => ({ ...prev, hp_potion: Math.max(0, prev.hp_potion - 1) }));
    setFieldHp((h) => Math.min(heroStats.maxHp, h + 55));
    const p = playerPosRef.current;
    vfx3dRef.current?.emit('item_hp', p.x, p.y, p.z);
    actionAnimRef.current = { mode: 'face_happy', timer: 1.0 };
    triggerScreenVfx('item_hp');
    setDialogTitle('Ramuan HP Digunakan');
    setDialogBody('Darah pulih +55 HP! Energi vitalitas mengalir kembali.');
  }, [fieldBag.hp_potion, fieldHp, heroStats.maxHp, triggerScreenVfx]);

  const triggerBattle = useCallback(() => {
    // Bos tidak boleh dimulai di tengah pertarungan kecil (melewati skirmish).
    if (skirmishRef.current) return;
    if (!canChallengeBossRef.current) {
      soundFx.click();
      clickTargetRef.current = null;
      setDialogTitle('Gerbang Bos Terkunci');
      setDialogBody(
        `Yuk ikuti minimal 1 kegiatan budaya di ${stageCulture.locationTitle} dulu (Rumah Adat atau Budaya Daerah), baru kamu bisa menantang ${level.bossName}!`
      );
      setBossGateModalOpen(true);
      return;
    }
    if (triggeredBossRef.current) return;
    triggeredBossRef.current = true;
    soundFx.attackHit();
    enteringBossBattleRef.current = true;
    onEnterBossBattle(computeTotals());
  }, [computeTotals, level.bossName, onEnterBossBattle, stageCulture.locationTitle]);

  const triggerBattleRef = useRef(triggerBattle);
  useEffect(() => {
    triggerBattleRef.current = triggerBattle;
  }, [triggerBattle]);

  const startSkirmishWithMob = useCallback(
    (mob: MobRuntime) => {
      if (skirmishRef.current || mob.defeated) return;
      const mods = computeDifficultyModifiers(difficultyProgressRef.current.tahap, stageConfig);
      if (mods.requiredHits === 2) {
        if (mob.maxHits < 2) {
          mob.maxHits = 2;
          mob.remainingHits = 2;
        }
      } else {
        mob.maxHits = 1;
        mob.remainingHits = 1;
      }
      setMob3DLives(mob.rig, mob.remainingHits, mob.maxHits);

      const q = pickDynamicSkirmishQuestion(mods.questionDifficulty);
      const scaledCoins = Math.max(0, Math.round(mob.template.rewardCoins * mods.mobCoinMultiplier));
      clickTargetRef.current = null;
      soundFx.attackHit();
      soundFx.emotionStinger('angry');

      const tauntLine = getMobEncounterTaunt(mob.template.name, mob.template.category, level.name);
      voiceEngine.speak(tauntLine, {
        speakerId: mob.template.name,
        role: 'enemy',
        gender: getHantuSuara(mob.template.name)?.gender ?? 'male',
        emotion: 'angry',
        audioId: getMobEncounterTauntAudioId(mob.template.category, mob.template.name),
        browserFallback: mob.template.category === 'Hantu Nusantara',
        stageLevel: level.level,
      });
      enemyBubbleRef.current?.show('angry', 'Menghadang!', 5.5);
      heroBubbleRef.current?.show('surprised', 'Siaga!', 3.2);
      setHeroEmotionPose('surprised');
      setSkirmishMicNote('');
      setSkirmishListening(false);

      const next: ActiveSkirmish = {
        mobId: mob.id,
        template: mob.template,
        question: q,
        answeredIndex: null,
        result: null,
        tauntLine,
        enemyMoodLabel: mob.maxHits > 1 ? 'Musuh Kuat · Siaga Penuh' : 'Agresif & Geram',
        usedStance: null,
        tahap: mods.tahap,
        rewardCoins: scaledCoins,
        wrongHpLoss: mods.wrongHpLoss,
        wrongHpLossEmpati: mods.wrongHpLossEmpati,
        remainingHits: mob.remainingHits,
        maxHits: mob.maxHits,
        phaseNote: null,
      };
      skirmishRef.current = next;
      setSkirmish(next);
    },
    [level.level, level.name, pickDynamicSkirmishQuestion, stageConfig]
  );

  const startSkirmishRef = useRef(startSkirmishWithMob);
  useEffect(() => {
    startSkirmishRef.current = startSkirmishWithMob;
  }, [startSkirmishWithMob]);

  const handleSelectSkirmishStance = useCallback(
    (stance: EnemyEmotionalStance) => {
      const cur = skirmishRef.current;
      if (!cur || cur.result !== null || cur.usedStance) return;
      voiceEngine.stopListening();
      setSkirmishListening(false);
      setSkirmishMicNote('');

      soundFx.emotionStinger(
        stance.id === 'berani' ? 'proud' : stance.id === 'empati' ? 'warm' : 'excited'
      );
      setHeroEmotionPose(stance.heroPose);
      actionAnimRef.current = { mode: stance.heroAnim, timer: 1.6 };
      heroBubbleRef.current?.show(
        stance.id === 'empati' ? 'warm' : 'excited',
        stance.emotionTag.split('·')[0].trim(),
        3.5
      );
      enemyBubbleRef.current?.show(stance.enemyMood, stance.enemyMoodLabel, 5);

      if (stance.id === 'fokus') {
        setFieldSp((s) => Math.min(heroStats.maxSp, s + 18));
        triggerScreenVfx('item_sp');
      } else if (stance.id === 'berani') {
        triggerScreenVfx('item_atk');
      } else {
        triggerScreenVfx('item_hp');
      }

      voiceEngine.prefetch(stance.enemyReactionLine, {
        speakerId: cur.template.name,
        role: 'enemy',
        gender: getHantuSuara(cur.template.name)?.gender ?? 'male',
        emotion: stance.enemyVoiceEmotion,
        audioId: stance.enemyReactionAudioId,
        stageLevel: level.level,
      });
      voiceEngine.speak(stance.heroSpokenLine, {
        speakerId: profile.name,
        role: 'hero',
        gender: heroGender,
        emotion: stance.id === 'empati' ? 'warm' : 'excited',
        audioId: stance.heroAudioId
          ? resolvePlayerAudioId(stance.heroAudioId, profile.customization.bodyStyle)
          : undefined,
        stageLevel: level.level,
        onEnd: () => {
          if (skirmishRef.current?.mobId === cur.mobId && skirmishRef.current.result === null) {
            voiceEngine.speak(stance.enemyReactionLine, {
              speakerId: cur.template.name,
              role: 'enemy',
              gender: getHantuSuara(cur.template.name)?.gender ?? 'male',
              emotion: stance.enemyVoiceEmotion,
              audioId: stance.enemyReactionAudioId,
              stageLevel: level.level,
            });
          }
        },
      });

      const updated: ActiveSkirmish = {
        ...cur,
        tauntLine: stance.enemyReactionLine,
        enemyMoodLabel: stance.enemyMoodLabel,
        usedStance: stance,
      };
      skirmishRef.current = updated;
      setSkirmish(updated);
    },
    [heroGender, heroStats.maxSp, triggerScreenVfx]
  );

  const handleSkirmishMicStance = () => {
    const cur = skirmishRef.current;
    if (!cur || cur.result !== null || cur.usedStance) return;
    if (skirmishListening) {
      voiceEngine.stopListening();
      setSkirmishListening(false);
      return;
    }
    const stances = getFieldEnemyEmotionalStances(cur.template.name);
    setSkirmishMicNote('Mendengarkan... ucapkan "berani", "empati/tenang", atau "fokus"!');
    const started = voiceEngine.startListening({
      onInterim: (txt) => setSkirmishMicNote(`Terdengar: “${txt}”`),
      onFinal: (txt) => {
        setSkirmishListening(false);
        const idx = matchSpokenChoiceIndex(txt, stances);
        if (idx >= 0) {
          setSkirmishMicNote(`Sikap terpilih: ${stances[idx].label}`);
          handleSelectSkirmishStance(stances[idx]);
        } else {
          setSkirmishMicNote(`Suara “${txt}” belum cocok. Ucapkan "berani", "tenang", atau "fokus".`);
        }
      },
      onError: (msg) => {
        setSkirmishListening(false);
        setSkirmishMicNote(msg);
      },
      onEnd: () => setSkirmishListening(false),
    });
    if (started) setSkirmishListening(true);
  };

  const handleSkirmishAnswer = (optionIdx: number) => {
    if (!skirmish || skirmish.result !== null) return;
    voiceEngine.stopListening();
    setSkirmishListening(false);
    const isCorrect = optionIdx === skirmish.question.correctIndex;
    onUpdateProfile?.((prev) => recordQuestionOutcome(prev, skirmish.question, isCorrect, level.level));
    const mob = mobsRuntimeRef.current.find((m) => m.id === skirmish.mobId);
    const bonusCoinsFromBrave = skirmish.usedStance?.id === 'berani' ? 10 : 0;
    const bonusAtkFromBrave = skirmish.usedStance?.id === 'berani' ? 4 : 0;

    if (isCorrect) {
      // Jawaban benar mereset hitungan salah berturut-turut
      difficultyProgressRef.current = {
        ...difficultyProgressRef.current,
        consecutiveWrong: 0,
      };

      const nextRemainingHits = Math.max(0, skirmish.remainingHits - 1);
      if (mob && nextRemainingHits > 0) {
        // Musuh kuat tahap terakhir masih memiliki 1 nyawa tersisa -> lanjut ke soal kedua
        mob.remainingHits = nextRemainingHits;
        setMob3DLives(mob.rig, mob.remainingHits, mob.maxHits);
        mob.state = 'hurt';
        const mp = mob.rig.group.position;
        vfx3dRef.current?.emit('item_atk', mp.x, 0, mp.z);
        soundFx.attackHit();
        skirmishAnimRef.current = { mode: 'player_hit', timer: 0.75 };
        setHeroEmotionPose('victory');
        heroBubbleRef.current?.show('excited', 'Kena! 1 lagi!', 2.4);
        enemyBubbleRef.current?.show('intimidated', `Sisa ${nextRemainingHits} Nyawa!`, 2.4);

        const hitSnapshot: ActiveSkirmish = {
          ...skirmish,
          answeredIndex: optionIdx,
          result: 'correct',
          remainingHits: nextRemainingHits,
          phaseNote: `Serangan tepat! ${skirmish.template.name} masih kuat dan butuh 1 jawaban benar lagi.`,
        };
        skirmishRef.current = hitSnapshot;
        setSkirmish(hitSnapshot);

        later(() => {
          if (skirmishRef.current?.mobId !== skirmish.mobId) return;
          const mods = computeDifficultyModifiers(difficultyProgressRef.current.tahap, stageConfig);
          const nextQ = pickDynamicSkirmishQuestion(mods.questionDifficulty);
          const nextRound: ActiveSkirmish = {
            ...hitSnapshot,
            question: nextQ,
            answeredIndex: null,
            result: null,
            enemyMoodLabel: `Musuh Kuat · Sisa ${nextRemainingHits}/${hitSnapshot.maxHits} Nyawa`,
            phaseNote: 'Jawab 1 soal lagi untuk mengalahkan musuh kuat ini!',
          };
          skirmishAnimRef.current = { mode: 'none', timer: 0 };
          skirmishRef.current = nextRound;
          setSkirmish(nextRound);
        }, 850);
        return;
      }

      soundFx.criticalHit();
      skirmishAnimRef.current = { mode: 'player_hit', timer: 0.9 };
      setHeroEmotionPose('victory');
      heroBubbleRef.current?.show('excited', 'Berhasil!', 3.2);
      enemyBubbleRef.current?.show('intimidated', 'Kalah!', 2.5);
      voiceEngine.speak(`Berhasil! ${skirmish.template.name} berhasil kita kalahkan!`, {
        speakerId: profile.name,
        role: 'hero',
        gender: heroGender,
        emotion: 'excited',
        audioId: resolvePlayerAudioId('umum/musuh_menang', profile.customization.bodyStyle),
        stageLevel: level.level,
      });
      if (mob) {
        mob.remainingHits = 0;
        setMob3DLives(mob.rig, 0, 1);
        mob.state = 'hurt';
        const mp = mob.rig.group.position;
        vfx3dRef.current?.emit('item_atk', mp.x, 0, mp.z);
      }
      const winSnapshot: ActiveSkirmish = {
        ...skirmish,
        answeredIndex: optionIdx,
        result: 'correct',
        remainingHits: 0,
        phaseNote: null,
      };
      skirmishRef.current = winSnapshot;
      setSkirmish(winSnapshot);

      later(() => {
        if (mob) {
          const mp = mob.rig.group.position;
          vfx3dRef.current?.emit('skirmish_win', mp.x, 0, mp.z);
          mob.defeated = true;
          mob.rig.group.visible = false;
        }
        enemyBubbleRef.current?.hide();
        soundFx.skirmishWin();
        actionAnimRef.current = { mode: 'celebrate', timer: 1.5 };
        later(() => setHeroEmotionPose('idle'), 1600);
        const totalCoinsEarned = skirmish.rewardCoins + bonusCoinsFromBrave;
        const totalAtkEarned = skirmish.template.atkBuff + bonusAtkFromBrave;
        const { next: nextProg, steppedUp } = advanceDifficultyOnMobDefeat(
          difficultyProgressRef.current,
          stageConfig
        );
        difficultyProgressRef.current = nextProg;
        setCurrentTahap(nextProg.tahap);

        if (steppedUp) {
          const nextMods = computeDifficultyModifiers(nextProg.tahap, stageConfig);
          triggerScreenVfx(
            'skirmish_win',
            `TANTANGAN NAIK · TAHAP ${nextProg.tahap}/${MAX_DIFFICULTY_TAHAP}`,
            `Tantangan naik! Hadiahnya juga naik (+${Math.round((nextMods.mobCoinMultiplier - 1) * 100)}% koin)`
          );
          setDialogTitle(`Tantangan Naik ke Tahap ${nextProg.tahap}/${MAX_DIFFICULTY_TAHAP}!`);
          setDialogBody(
            `Tantangan naik! Hadiahnya juga naik. Kamu mendapat +${totalCoinsEarned} Koin Emas dan +${totalAtkEarned}% ATK.${
              nextMods.requiredHits === 2
                ? ' Musuh di tahap terakhir kini lebih tangguh dan butuh 2 jawaban benar!'
                : ''
            }`
          );
        } else {
          triggerScreenVfx(
            'skirmish_win',
            `${skirmish.template.name.toUpperCase()} DIKALAHKAN`,
            `+${totalCoinsEarned} KOIN · +${totalAtkEarned}% ATK`
          );
          setDialogTitle(`${skirmish.template.name} Dikalahkan!`);
          setDialogBody(
            `Serangan tepat! Kamu mendapat +${totalCoinsEarned} Koin Emas dan +${totalAtkEarned}% ATK untuk melawan Bos!`
          );
        }
        mobCoinsRef.current += totalCoinsEarned;
        mobAtkBuffRef.current = Math.min(55, mobAtkBuffRef.current + totalAtkEarned);
        setMobCoins(mobCoinsRef.current);
        setMobAtkBuff(mobAtkBuffRef.current);
        setDefeatedMobIds((prev) => (prev.includes(skirmish.mobId) ? prev : [...prev, skirmish.mobId]));
        skirmishAnimRef.current = { mode: 'none', timer: 0 };
        skirmishRef.current = null;
        setSkirmish(null);
      }, 950);
    } else {
      soundFx.wrongAnswer();
      skirmishAnimRef.current = { mode: 'mob_hit', timer: 0.9 };
      const rawDmg =
        skirmish.usedStance?.id === 'empati' ? skirmish.wrongHpLossEmpati : skirmish.wrongHpLoss;
      const dmg = adminTestFlags?.invincible ? 0 : rawDmg;
      // Invarian keamanan: HP jelajah tidak pernah turun di bawah 15
      setFieldHp((h) => Math.max(15, h - dmg));
      setHeroEmotionPose('hurt');
      heroBubbleRef.current?.show('worried', dmg === 0 ? 'Kebal!' : `Aduh -${dmg} HP!`, 2.6);
      enemyBubbleRef.current?.show('fierce', 'Haha! Kena!', 2.6);
      voiceEngine.speak('Heh, jawabanmu meleset! Rasakan seranganku!', {
        speakerId: skirmish.template.name,
        role: 'enemy',
        gender: getHantuSuara(skirmish.template.name)?.gender ?? 'male',
        emotion: 'angry',
        audioId: 'umum/musuh_salah',
        stageLevel: level.level,
      });
      if (mob) {
        mob.state = 'attack';
      }

      const { next: nextProg, steppedDown } = updateDifficultyOnWrongAnswer(
        difficultyProgressRef.current
      );
      difficultyProgressRef.current = nextProg;
      setCurrentTahap(nextProg.tahap);

      let stepNote: string | null = null;
      if (steppedDown) {
        stepNote = `Tenang, tantangan diturunkan ke Tahap ${nextProg.tahap}/${MAX_DIFFICULTY_TAHAP} supaya lebih nyaman. Kamu pasti bisa!`;
        setDialogTitle('Ritme Disesuaikan');
        setDialogBody(stepNote);
      }

      const wrongSnapshot: ActiveSkirmish = {
        ...skirmish,
        answeredIndex: optionIdx,
        result: 'wrong',
        phaseNote: stepNote,
      };
      skirmishRef.current = wrongSnapshot;
      setSkirmish(wrongSnapshot);
    }
  };

  const handleDismissWrongOrFlee = () => {
    if (!skirmish) return;
    soundFx.click();
    voiceEngine.stopSpeaking();
    voiceEngine.stopListening();
    setSkirmishListening(false);
    setHeroEmotionPose('idle');
    enemyBubbleRef.current?.hide();
    const mob = mobsRuntimeRef.current.find((m) => m.id === skirmish.mobId);
    if (mob) {
      mob.cooldown = 4.0;
      mob.state = 'patrol';
      if (fieldHp <= 20 && activatedCheckpointsRef.current.size > 0) {
        // Safely warp back to the latest ignited Crystal Light Pillar checkpoint
        playerPosRef.current.set(respawnPosRef.current.x - 2.6, 0, respawnPosRef.current.z + 2.6);
        setFieldHp((h) => Math.min(heroStats.maxHp, h + 25));
        vfx3dRef.current?.emit('checkpoint', playerPosRef.current.x, 0, playerPosRef.current.z);
        triggerScreenVfx('checkpoint', 'KEMBALI KE CHECKPOINT', '+25 HP Dipulihkan');
        soundFx.checkpoint();
      } else {
        // Gently push player away from mob so they can regroup or dodge
        _toPlayer.subVectors(playerPosRef.current, mob.rig.group.position);
        _toPlayer.y = 0;
        if (_toPlayer.lengthSq() < 0.01) _toPlayer.set(-1, 0, 0);
        _toPlayer.normalize().multiplyScalar(5.5);
        playerPosRef.current.add(_toPlayer);
      }
    }
    graceCooldownRef.current = 2.6;
    skirmishAnimRef.current = { mode: 'none', timer: 0 };
    skirmishRef.current = null;
    setSkirmish(null);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const ctx = createStudioContext(container, 50, 0.25, 420);
    const { sunLight } = setupBiomeAtmosphere(ctx.scene, level.arcId, 76, 0.0042, contentStageOf(level.level));

    // 1. Build Massive Open-World 3D Island (Radius 68!) with WebGPU TSL Materials
    const {
      oceanMesh,
      floatingProps,
      obstacles,
      rotatingProps = [],
      flickerFlames = [],
      decorativeProps = [],
      occludableProps = [],
    } = buildIslandBiome3D(
      ctx.scene,
      ctx.renderer,
      level.arcId,
      'exploration',
      ctx.isWebGpu,
      contentStageOf(level.level)
    );

    const unbindQuality = bindSceneGraphicsQuality(ctx, sunLight, decorativeProps);
    const unsubAutoDowngrade = graphicsSettings.onAutoDowngrade((_prev, next) => {
      const nextLabel = GRAPHICS_PRESETS[next].label;
      setDialogTitle('Grafis Disesuaikan Otomatis');
      setDialogBody(
        `Kualitas grafis diturunkan ke ${nextLabel} supaya gerakan tetap mulus di perangkatmu.`
      );
    });

    // 2. Build Converted 3D Anime Cel-Shaded Student Hero
    const playerRig = buildStudent3D(profile.tier, profile.customization);
    playerRig.group.userData.occlusionExempt = true;
    playerRig.attireZoneHitboxes.forEach((hz) => {
      hz.userData.occlusionExempt = true;
    });
    playerRig.group.position.copy(SPAWN_POS);
    playerPosRef.current.copy(SPAWN_POS);
    playerRig.group.rotation.y = Math.PI / 2;
    ctx.scene.add(playerRig.group);

    // Click destination ring
    const markerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.8, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    markerRing.rotation.x = -Math.PI / 2;
    markerRing.position.y = 0.06;
    markerRing.visible = false;
    ctx.scene.add(markerRing);

    // 3. Build Interactive 3D Treasure Chests (0-8 configured per stage)
    const chestObjects = chestConfigs.map((cfg) => {
      const chest = buildTreasureChest3D(cfg.color);
      chest.group.position.copy(cfg.pos);
      chest.group.rotation.y = cfg.id * 1.4 + 0.5;
      ctx.scene.add(chest.group);
      return { cfg, chest };
    });

    // 3b. Build 3 Composite 3D Crystal Light Pillar Checkpoints along the island trail
    const checkpointPillars: CheckpointPillar3D[] = CHECKPOINT_CONFIGS.map((cp) => {
      const pillar = buildCheckpointPillar3D(cp.id, cp.name, cp.pos);
      if (activatedCheckpointsRef.current.has(cp.id)) {
        pillar.activated = true;
        pillar.igniteProgress = 1;
      }
      ctx.scene.add(pillar.group);
      obstacles.push({ x: cp.pos.x, z: cp.pos.z, radius: 1.7 });
      return pillar;
    });

    // 3c. Mount Pooled 3D Elemental VFX Engine
    const vfx3d = createVfx3DManager(ctx.scene);
    vfx3dRef.current = vfx3d;

    // 4. Build 3D Regional Traditional-Attire Mentor NPC + 3D Schoolmate Companion Friend + Ancient Lore Stele
    const npc = buildTraditionalNpc3D(level.regionId, mentorGender, contentStageOf(level.level));
    npc.group.userData.occlusionExempt = true;
    npc.group.position.copy(NPC_POS);
    npc.group.rotation.y = 0.35;
    ctx.scene.add(npc.group);
    obstacles.push({ x: NPC_POS.x, z: NPC_POS.z, radius: 1.05 });

    // 4a. Build 3D Classmate Friend (Sahabat Pelajar) with Friendship Beacon Ring
    const friendBase = {
      ...DEFAULT_CUSTOMIZATION,
      bodyStyle: companion.meta.bodyStyle,
      headgear: 'none' as const,
      backGear: 'school_bag' as const,
      weapon: 'wooden_ruler' as const,
    };
    // Rotate through the named classmates of the companion's body style so each island has a new face
    const friendChoices = getVariantsForTier(companion.meta.tier).filter(
      (v) => v.bodyStyle === companion.meta.bodyStyle && v.id !== profile.customization.characterVariant
    );
    const friendVariant = friendChoices.length ? friendChoices[level.level % friendChoices.length] : undefined;
    const friendRig = buildStudent3D(
      companion.meta.tier,
      friendVariant ? variantCustomization(friendVariant, friendBase) : friendBase
    );
    friendRig.group.userData.occlusionExempt = true;
    friendRig.group.position.copy(FRIEND_POS);
    friendRig.group.rotation.y = -Math.PI * 0.65;
    ctx.scene.add(friendRig.group);
    obstacles.push({ x: FRIEND_POS.x, z: FRIEND_POS.z, radius: 1.05 });

    // 4a-bis. Ambient classmates hanging out near the landing beach (decor, no interaction)
    const CLASSMATE_SPOTS: [number, number, number][] = [
      [SPAWN_POS.x + 4.2, SPAWN_POS.z - 4.4, -0.6],
      [SPAWN_POS.x + 6.0, SPAWN_POS.z - 2.6, -1.9],
      [SPAWN_POS.x + 5.2, SPAWN_POS.z + 4.6, -2.4],
    ];
    const classmateRigs = pickClassmateVariants(
      profile.tier,
      profile.customization.characterVariant,
      CLASSMATE_SPOTS.length + 1,
      level.level * 3 + 1
    )
      .filter((v) => v.id !== friendVariant?.id)
      .slice(0, CLASSMATE_SPOTS.length)
      .map((v, i) => {
        const rig = buildStudent3D(
          profile.tier,
          variantCustomization(v, { ...DEFAULT_CUSTOMIZATION, headgear: 'none', weapon: 'wooden_ruler' })
        );
        const [x, z, ry] = CLASSMATE_SPOTS[i];
        rig.group.position.set(x, 0, z);
        rig.group.rotation.y = ry;
        rig.group.userData.occlusionExempt = true;
        ctx.scene.add(rig.group);
        obstacles.push({ x, z, radius: 0.9 });
        return rig;
      });

    const friendRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.075, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.78 })
    );
    friendRing.rotation.x = Math.PI / 2;
    friendRing.position.set(FRIEND_POS.x, 0.06, FRIEND_POS.z);
    ctx.scene.add(friendRing);

    // 4b. Mount 3D Floating Emotion Bubbles above Hero, Friend, Mentor, and Active Enemy
    const heroBubble = createEmotionBubble3D(2.25);
    playerRig.group.add(heroBubble.sprite);
    heroBubbleRef.current = heroBubble;

    const friendBubble = createEmotionBubble3D(2.45);
    friendRig.group.add(friendBubble.sprite);
    friendBubble.show(companion.initialMood, `${companion.meta.name}: ${companion.initialMoodLabel}`, 0);
    friendBubbleRef.current = friendBubble;

    const mentorBubble = createEmotionBubble3D(2.45);
    npc.group.add(mentorBubble.sprite);
    mentorBubble.show('warm', stageCulture.greetingPhrase, 0);
    mentorBubbleRef.current = mentorBubble;

    const enemyBubble = createEmotionBubble3D(2.45);
    ctx.scene.add(enemyBubble.sprite);
    enemyBubbleRef.current = enemyBubble;

    const loreTablet = buildLoreTablet3D(ctx.isWebGpu, 0x818cf8);
    loreTablet.group.position.copy(LORE_TABLET_POS);
    loreTablet.group.rotation.y = 0.45;
    ctx.scene.add(loreTablet.group);
    obstacles.push({ x: LORE_TABLET_POS.x, z: LORE_TABLET_POS.z, radius: 1.5 });

    // 4c. Build Authentic 3D Regional Traditional House (Bangunan Adat) + Traditional-Attire Guide
    const traditionalHouse3D = buildIndonesianLandmark3D(
      stageLandmarks.traditionalHouse.archetype,
      stageLandmarks.traditionalHouse.accentHex
    );
    traditionalHouse3D.group.position.copy(TRADITIONAL_HOUSE_POS);
    traditionalHouse3D.group.rotation.y = 0.35;
    ctx.scene.add(traditionalHouse3D.group);
    obstacles.push({
      x: TRADITIONAL_HOUSE_POS.x,
      z: TRADITIONAL_HOUSE_POS.z,
      radius: traditionalHouse3D.collisionRadius,
    });

    const houseGuideRig = buildTraditionalNpc3D(
      level.regionId,
      stageLandmarks.traditionalHouse.guideGender,
      contentStageOf(level.level)
    );
    houseGuideRig.group.userData.occlusionExempt = true;
    houseGuideRig.group.position.copy(TRADITIONAL_GUIDE_POS);
    houseGuideRig.group.rotation.y = -0.65;
    ctx.scene.add(houseGuideRig.group);
    obstacles.push({ x: TRADITIONAL_GUIDE_POS.x, z: TRADITIONAL_GUIDE_POS.z, radius: 1.0 });

    const houseGuideBubble = createEmotionBubble3D(2.55);
    houseGuideRig.group.add(houseGuideBubble.sprite);
    houseGuideBubble.show('warm', stageLandmarks.traditionalHouse.name, 0);
    houseGuideBubbleRef.current = houseGuideBubble;

    // 4c-1b. Optional Secondary Cultural Guide (e.g. Teh Neng from Sunda alongside Mpok Rina from Betawi in Stage 5!)
    let secondaryGuideRig: TraditionalNpc3DRig | null = null;
    let secondaryGuideBubble: EmotionBubble3D | null = null;
    const secondaryGuideHome = new THREE.Vector3();
    if (liveCultureScene?.secondaryGuideName) {
      secondaryGuideRig = buildTraditionalNpc3D(
        level.regionId,
        liveCultureScene.secondaryGuideGender ?? 'female',
        contentStageOf(level.level),
        liveCultureScene.secondaryGuideAccentHex ?? 0x10b981,
        contentStageOf(level.level) === 5 ? 'sunda' : 'default'
      );
      secondaryGuideRig.group.userData.occlusionExempt = true;
      const cosH0 = Math.cos(traditionalHouse3D.group.rotation.y);
      const sinH0 = Math.sin(traditionalHouse3D.group.rotation.y);
      const initSec = liveCultureScene.waypoints.salam?.secondaryGuideLocal ?? [2.8, 0, 5.4];
      secondaryGuideHome.set(
        TRADITIONAL_HOUSE_POS.x + initSec[0] * cosH0 + initSec[2] * sinH0,
        TRADITIONAL_HOUSE_POS.y + initSec[1],
        TRADITIONAL_HOUSE_POS.z - initSec[0] * sinH0 + initSec[2] * cosH0
      );
      secondaryGuideRig.group.position.copy(secondaryGuideHome);
      secondaryGuideRig.group.rotation.y = -0.35;
      ctx.scene.add(secondaryGuideRig.group);
      obstacles.push({ x: secondaryGuideHome.x, z: secondaryGuideHome.z, radius: 0.95 });

      secondaryGuideBubble = createEmotionBubble3D(2.55);
      secondaryGuideRig.group.add(secondaryGuideBubble.sprite);
      secondaryGuideBubble.show('warm', liveCultureScene.secondaryGuideName, 0);
      secondaryGuideBubbleRef.current = secondaryGuideBubble;
    }

    // 4c-2. Live Culture Sanggar Busana 3D pavilion & Warung 3D stall (swappable for multi-culture Stage 5!)
    let sanggarBusana: SanggarBusana3DController | null = null;
    let currentSanggarAttireId: Exclude<TraditionalAttireId, 'none'> | null = null;
    let warungMieAceh: WarungMieAceh3DController | null = null;
    let currentWarungDishId: TraditionalDishId | null = null;
    let chefBubble: EmotionBubble3D | null = null;

    const mountSanggarBusana = (attireId: Exclude<TraditionalAttireId, 'none'>) => {
      if (sanggarBusana) {
        traditionalHouse3D.group.remove(sanggarBusana.group);
      }
      sanggarBusana = buildSanggarBusana3D(profile.customization.bodyStyle, attireId);
      sanggarBusana.group.position.copy(SANGGAR_LOCAL_POS);
      sanggarBusana.group.rotation.y = SANGGAR_LOCAL_ROT_Y;
      traditionalHouse3D.group.add(sanggarBusana.group);
      sanggarRef.current = sanggarBusana;
      currentSanggarAttireId = attireId;
    };

    const mountWarungStall = (dishId: TraditionalDishId) => {
      if (warungMieAceh) {
        if (chefBubble) warungMieAceh.chefGroup.remove(chefBubble.sprite);
        traditionalHouse3D.group.remove(warungMieAceh.group);
      }
      warungMieAceh = buildWarungMieAceh3D(dishId);
      warungMieAceh.chefGroup.userData.occlusionExempt = true;
      warungMieAceh.group.position.copy(WARUNG_LOCAL_POS);
      warungMieAceh.group.rotation.y = WARUNG_LOCAL_ROT_Y;
      traditionalHouse3D.group.add(warungMieAceh.group);
      currentWarungDishId = dishId;

      const warungDish = getCulinaryDishById(dishId);
      if (!chefBubble) {
        chefBubble = createEmotionBubble3D(2.15);
        chefBubbleRef.current = chefBubble;
      }
      warungMieAceh.chefGroup.add(chefBubble.sprite);
      chefBubble.show('warm', warungDish?.warungName ?? 'Warung Nusantara', 0);
    };

    if (liveCultureScene) {
      mountSanggarBusana(liveCultureScene.attireId);
      mountWarungStall(liveCultureScene.dishId);

      const cosH = Math.cos(traditionalHouse3D.group.rotation.y);
      const sinH = Math.sin(traditionalHouse3D.group.rotation.y);
      obstacles.push({
        x: TRADITIONAL_HOUSE_POS.x + SANGGAR_LOCAL_POS.x * cosH + SANGGAR_LOCAL_POS.z * sinH,
        z: TRADITIONAL_HOUSE_POS.z - SANGGAR_LOCAL_POS.x * sinH + SANGGAR_LOCAL_POS.z * cosH,
        radius: 3.1,
      });
      obstacles.push({
        x: TRADITIONAL_HOUSE_POS.x + WARUNG_LOCAL_POS.x * cosH + WARUNG_LOCAL_POS.z * sinH,
        z: TRADITIONAL_HOUSE_POS.z - WARUNG_LOCAL_POS.x * sinH + WARUNG_LOCAL_POS.z * cosH,
        radius: 3.0,
      });
    }

    // 4c-3. Built-in Three.js Spatial World Audio (AudioListener + Audio + PositionalAudio)
    const kitchenWorldPos = liveCultureScene
      ? (() => {
          const cosH = Math.cos(traditionalHouse3D.group.rotation.y);
          const sinH = Math.sin(traditionalHouse3D.group.rotation.y);
          return new THREE.Vector3(
            TRADITIONAL_HOUSE_POS.x + WARUNG_LOCAL_POS.x * cosH + WARUNG_LOCAL_POS.z * sinH,
            1.4,
            TRADITIONAL_HOUSE_POS.z - WARUNG_LOCAL_POS.x * sinH + WARUNG_LOCAL_POS.z * cosH
          );
        })()
      : null;

    const worldAudio = createWorldAudio3D({
      camera: ctx.camera,
      scene: ctx.scene,
      stageLevel: level.level,
      shorePos: new THREE.Vector3(0, 0.5, 44),
      treesPos: new THREE.Vector3(-12, 4.5, 16),
      plazaPos: NPC_POS.clone().setY(1.6),
      kitchenPos: kitchenWorldPos,
    });

    // 4d. Build Authentic 3D Iconic Indonesian Monument/Landmark + Complementary-Gender Traditional-Attire Guide
    const iconicLandmark3D = buildIndonesianLandmark3D(
      stageLandmarks.iconicLandmark.archetype,
      stageLandmarks.iconicLandmark.accentHex
    );
    iconicLandmark3D.group.position.copy(ICONIC_LANDMARK_POS);
    iconicLandmark3D.group.rotation.y = -0.45;
    ctx.scene.add(iconicLandmark3D.group);
    obstacles.push({
      x: ICONIC_LANDMARK_POS.x,
      z: ICONIC_LANDMARK_POS.z,
      radius: iconicLandmark3D.collisionRadius,
    });

    const monumentGuideRig = buildTraditionalNpc3D(
      level.regionId,
      stageLandmarks.iconicLandmark.guideGender,
      contentStageOf(level.level)
    );
    monumentGuideRig.group.userData.occlusionExempt = true;
    monumentGuideRig.group.position.copy(ICONIC_GUIDE_POS);
    monumentGuideRig.group.rotation.y = -2.35;
    ctx.scene.add(monumentGuideRig.group);
    obstacles.push({ x: ICONIC_GUIDE_POS.x, z: ICONIC_GUIDE_POS.z, radius: 1.0 });

    const monumentGuideBubble = createEmotionBubble3D(2.55);
    monumentGuideRig.group.add(monumentGuideBubble.sprite);
    monumentGuideBubble.show('proud', stageLandmarks.iconicLandmark.name, 0);
    monumentGuideBubbleRef.current = monumentGuideBubble;

    // Separate occlusion lists: during culture scenes, traditional houses, iconic landmarks,
    // Sanggar Busana, and Warung are NEVER made transparent.
    const explorationOccludableRoots: THREE.Object3D[] = [
      ...occludableProps,
      traditionalHouse3D.group,
      iconicLandmark3D.group,
      loreTablet.group,
      ...checkpointPillars.map((p) => p.group),
    ];
    const cultureOccludableRoots: THREE.Object3D[] = [
      ...occludableProps,
      loreTablet.group,
      ...checkpointPillars.map((p) => p.group),
    ];

    // Precompute bounding boxes for decorative foliage/props so leaves closer than 3m from camera hide cleanly
    ctx.scene.updateMatrixWorld(true);
    const nearCamDecorSet = new Set<THREE.Object3D>();
    occludableProps.forEach((o) => nearCamDecorSet.add(o));
    decorativeProps.forEach((o) => nearCamDecorSet.add(o));
    const nearCamDecorItems: Array<{ obj: THREE.Object3D; box: THREE.Box3 }> = [];
    nearCamDecorSet.forEach((obj) => {
      if (
        obj === traditionalHouse3D.group ||
        obj === iconicLandmark3D.group ||
        obj === loreTablet.group
      ) {
        return;
      }
      const box = new THREE.Box3().setFromObject(obj);
      if (!box.isEmpty()) {
        nearCamDecorItems.push({ obj, box });
      }
    });
    const _nearCamPt = new THREE.Vector3();
    const _livePartnerPos = new THREE.Vector3();
    const _liveCamFwd = new THREE.Vector3();
    const _liveCamRight = new THREE.Vector3();
    const _liveUp = new THREE.Vector3(0, 1, 0);
    const _liveHeadTmp = new THREE.Vector3();

    const markBlockedMaterialsToTarget = (
      tx: number,
      ty: number,
      tz: number,
      roots: THREE.Object3D[]
    ) => {
      _occTarget.set(tx, ty, tz);
      _occDir.subVectors(_occTarget, ctx.camera.position);
      const dist = _occDir.length();
      if (dist < 0.7 || dist > 36) return;
      _occDir.multiplyScalar(1 / dist);
      _occRaycaster.camera = ctx.camera;
      _occRaycaster.set(ctx.camera.position, _occDir);
      _occRaycaster.near = 0.25;
      _occRaycaster.far = Math.max(0.3, dist - 0.55);
      _occHits.length = 0;
      _occRaycaster.intersectObjects(roots, true, _occHits);
      for (let i = 0; i < _occHits.length; i++) {
        const hitObj = _occHits[i].object;
        if (isOcclusionExempt(hitObj)) continue;
        const mesh = hitObj as THREE.Mesh;
        if (!mesh.material) continue;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (let m = 0; m < mats.length; m++) {
          const mat = mats[m];
          if (!mat) continue;
          const origOpacity =
            mat.userData.__occOrigSaved === true
              ? (mat.userData.__occOrigOpacity as number)
              : typeof mat.opacity === 'number'
              ? mat.opacity
              : 1;
          if (origOpacity < 0.2) continue;
          _occBlockedMats.add(mat);
        }
      }
    };

    // 4e. Sponsor peta (warung / baliho merek) dari admin — ditaruh di daratan aman
    const sponsorStands: SponsorStand3D[] = [];
    {
      const sponsors = getSponsorsForStage(level.level);
      if (sponsors.length > 0) {
        const placements = resolveSponsorPlacements(
          level.arcId,
          sponsors.map((sp) => SPONSOR_SLOTS[sp.slot] ?? SPONSOR_SLOTS[0]),
          [
            ...chestConfigs.map((c) => ({ x: c.pos.x, z: c.pos.z })),
            // Semua bangunan/NPC yang sudah berdiri (rumah adat, warung kuliner, monumen, dst.)
            ...obstacles.map((o) => ({ x: o.x, z: o.z, radius: o.radius })),
          ]
        );
        sponsors.forEach((sp, i) => {
          const at = placements[i];
          if (!at) return;
          const stand = buildSponsorStand3D(sp);
          stand.group.position.set(at.x, 0, at.z);
          // Dekat titik awal: hadap ke pemain yang baru mendarat; selain itu hadap ke tengah pulau
          const nearSpawn = Math.hypot(at.x - SPAWN_POS.x, at.z - SPAWN_POS.z) < 22;
          const faceX = nearSpawn ? SPAWN_POS.x : 0;
          const faceZ = nearSpawn ? SPAWN_POS.z : 0;
          const rotY = Math.atan2(faceX - at.x, faceZ - at.z);
          stand.group.rotation.y = rotY;
          ctx.scene.add(stand.group);
          const cosR = Math.cos(rotY);
          const sinR = Math.sin(rotY);
          for (const c of stand.colliders) {
            obstacles.push({ x: at.x + c.x * cosR + c.z * sinR, z: at.z - c.x * sinR + c.z * cosR, radius: c.radius });
          }
          sponsorStands.push(stand);
        });
      }
    }

    // 5. Build Roaming 3D Villains & Wild Beasts (0-20 configured per stage, wrapped across biome roster)
    const roster = withHantuDaerah(getBiomeMobRoster(level.arcId, level.level), level.level, level.regionId);
    const mobs: MobRuntime[] = mobSpawnCoords.map(([sx, sz], idx) => {
      const template = roster[idx % roster.length];
      const rig = buildMob3D(template.archetype, template.scale, template.tint);
      rig.group.position.set(sx, 0, sz);
      rig.group.rotation.y = idx * 1.1;
      ctx.scene.add(rig.group);
      return {
        id: idx,
        template,
        rig,
        home: new THREE.Vector3(sx, 0, sz),
        target: new THREE.Vector3(sx + 4, 0, sz - 3),
        defeated: false,
        waitTimer: (idx % 3) * 0.7,
        state: 'patrol',
        cooldown: 0,
        remainingHits: 1,
        maxHits: 1,
      };
    });
    mobsRuntimeRef.current = mobs;

    // Pre-allocated scratch buffers for 2-chaser limit & distant-mob LOD (zero per-frame GC)
    const activeChaserIds = new Set<number>();
    const eligibleChaserIds: number[] = [];
    const eligibleChaserDists: number[] = [];
    let mobFrameCounter = 0;
    let fpsSampleFrames = 0;
    let fpsSampleTime = 0;
    let adaptiveTightLod = false;

    // 6. Build Waiting 3D Level Boss + Glowing Red Boss Sanctuary Ring at East Gate
    const bossRig = buildBoss3D(level.bossArchetype, level.bossPrimaryColor, level.bossAccentColor);
    bossRig.group.position.copy(BOSS_POS);
    bossRig.group.rotation.y = -Math.PI / 2;
    ctx.scene.add(bossRig.group);

    const bossZoneRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.6, 0.18, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.8 })
    );
    bossZoneRing.rotation.x = Math.PI / 2;
    bossZoneRing.position.set(BOSS_POS.x, 0.08, BOSS_POS.z);
    ctx.scene.add(bossZoneRing);

    // Camera Orbit Yaw (drag mouse or Q/E)
    let camYaw = -Math.PI / 2 + 0.15; // Start looking East along the island road!
    let isDragging = false;
    let lastX = 0;
    let downX = 0;
    let downY = 0;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const _dragPlane = new THREE.Plane();
    const _dragPlaneNormal = new THREE.Vector3();
    const _dragWorldPt = new THREE.Vector3();
    let dragCandidatePartId: AcehAttirePartId | null = null;
    let isDraggingAttire = false;

    const findAttirePartFromHit = (obj: THREE.Object3D | null): AcehAttirePartId | null => {
      let cur = obj;
      while (cur) {
        const partId = cur.userData?.attirePartId as AcehAttirePartId | undefined;
        if (partId) return partId;
        cur = cur.parent;
      }
      return null;
    };

    const findAttireZoneFromHit = (obj: THREE.Object3D | null): AttireBodyZone | null => {
      let cur = obj;
      while (cur) {
        const zone = cur.userData?.attireZone as AttireBodyZone | undefined;
        if (zone) return zone;
        cur = cur.parent;
      }
      return null;
    };

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, ctx.camera);
    };

    const onPointerDown = (e: PointerEvent) => {
      worldAudio.unlock();
      // Klik kanan/tengah membuka menu konteks dan pointerup-nya hilang: abaikan.
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      lastX = e.clientX;
      downX = e.clientX;
      downY = e.clientY;
      dragCandidatePartId = null;
      isDraggingAttire = false;

      if (liveCultureOpenRef.current) {
        isDragging = false;
        if (sanggarBusana && liveCultureDirectiveRef.current?.activeDisplayPartId) {
          updatePointerNdc(e);
          const hits = raycaster.intersectObjects(sanggarBusana.displayPickRoots, true);
          for (let i = 0; i < hits.length; i++) {
            const partId = findAttirePartFromHit(hits[i].object);
            if (partId) {
              dragCandidatePartId = partId;
              _dragPlaneNormal.set(0, 0, 1).applyQuaternion(ctx.camera.quaternion);
              _dragPlane.setFromNormalAndCoplanarPoint(_dragPlaneNormal, hits[i].point);
              break;
            }
          }
        }
        return;
      }

      isDragging = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (liveCultureOpenRef.current) {
        if (sanggarBusana && dragCandidatePartId) {
          if (!isDraggingAttire && Math.hypot(e.clientX - downX, e.clientY - downY) > 8) {
            if (sanggarBusana.startDrag(dragCandidatePartId)) {
              isDraggingAttire = true;
            }
          }
          if (isDraggingAttire) {
            updatePointerNdc(e);
            if (raycaster.ray.intersectPlane(_dragPlane, _dragWorldPt)) {
              sanggarBusana.updateDragWorldPos(_dragWorldPt);
            }
          }
        }
        return;
      }

      if (!isDragging) return;
      if (e.pointerType === 'mouse' && (e.buttons & 1) === 0) {
        isDragging = false;
        return;
      }
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      camYaw -= dx * 0.0065;
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;

      if (liveCultureOpenRef.current && sanggarBusana && isDraggingAttire && dragCandidatePartId) {
        const droppedPartId = dragCandidatePartId;
        dragCandidatePartId = null;
        isDraggingAttire = false;

        updatePointerNdc(e);
        const zoneHits = raycaster.intersectObjects(playerRig.attireZoneHitboxes, true);
        let droppedZone: AttireBodyZone | null = null;
        for (let i = 0; i < zoneHits.length; i++) {
          const z = findAttireZoneFromHit(zoneHits[i].object);
          if (z) {
            droppedZone = z;
            break;
          }
        }
        if (droppedZone) {
          // Return piece cleanly if it isn't the active/matching zone; otherwise reset stand for fitted hide
          if (droppedPartId === liveCultureDirectiveRef.current?.activeDisplayPartId) {
            sanggarBusana.endDragWithReturn(droppedPartId);
          } else {
            sanggarBusana.endDragWithReturn(droppedPartId);
          }
          liveAttireSeqRef.current += 1;
          setLiveAttireEvent({
            kind: 'drop_on_zone',
            partId: droppedPartId,
            zone: droppedZone,
            seq: liveAttireSeqRef.current,
          });
        } else {
          // Released away from character -> glide slowly back to display stand
          sanggarBusana.endDragWithReturn(droppedPartId);
        }
        return;
      }

      dragCandidatePartId = null;
      isDraggingAttire = false;

      if (skirmishRef.current || storyPausedRef.current) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) <= 10) {
        updatePointerNdc(e);

        // During live 3D Rumoh Aceh, Sanggar Busana & Warung Mie Aceh tour, taps trigger displayed attire parts, character body zones, warung ingredients/wok, or house parts!
        if (liveCultureOpenRef.current) {
          if (warungMieAceh && (liveCultureDirectiveRef.current?.warungCookStage ?? 0) > 0) {
            const ingHits = raycaster.intersectObjects(warungMieAceh.ingredientPickRoots, true);
            for (let i = 0; i < ingHits.length; i++) {
              let obj: THREE.Object3D | null = ingHits[i].object;
              while (obj) {
                const ingredientId = obj.userData?.ingredientId as AcehIngredientId | undefined;
                if (ingredientId) {
                  liveWarungSeqRef.current += 1;
                  setLiveWarungEvent({
                    kind: 'tap_ingredient',
                    ingredientId,
                    seq: liveWarungSeqRef.current,
                  });
                  return;
                }
                obj = obj.parent;
              }
            }

            const cookHits = raycaster.intersectObjects(warungMieAceh.cookActionPickRoots, true);
            if (cookHits.length > 0) {
              liveWarungSeqRef.current += 1;
              setLiveWarungEvent({ kind: 'tap_cook_action', seq: liveWarungSeqRef.current });
              return;
            }
          }

          if (sanggarBusana && liveCultureDirectiveRef.current?.activeDisplayPartId) {
            const partHits = raycaster.intersectObjects(sanggarBusana.displayPickRoots, true);
            for (let i = 0; i < partHits.length; i++) {
              const partId = findAttirePartFromHit(partHits[i].object);
              if (partId) {
                liveAttireSeqRef.current += 1;
                setLiveAttireEvent({ kind: 'pick_part', partId, seq: liveAttireSeqRef.current });
                return;
              }
            }

            const zoneHits = raycaster.intersectObjects(playerRig.attireZoneHitboxes, true);
            for (let i = 0; i < zoneHits.length; i++) {
              const zone = findAttireZoneFromHit(zoneHits[i].object);
              if (zone) {
                liveAttireSeqRef.current += 1;
                setLiveAttireEvent({ kind: 'tap_zone', zone, seq: liveAttireSeqRef.current });
                return;
              }
            }
          }

          const roots = traditionalHouse3D.rumohAcehInteractive?.clickableRoots;
          if (roots && roots.length > 0) {
            const hits = raycaster.intersectObjects(roots, true);
            for (let i = 0; i < hits.length; i++) {
              let obj: THREE.Object3D | null = hits[i].object;
              while (obj) {
                const part = obj.userData?.culturePart as RumohAcehPartId | undefined;
                if (part) {
                  liveTapSeqRef.current += 1;
                  setLivePartTap({ part, seq: liveTapSeqRef.current });
                  return;
                }
                obj = obj.parent;
              }
            }
          }
          return;
        }

        const hitPt = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(_groundPlane, hitPt)) {
          const hitAng = Math.atan2(hitPt.z, hitPt.x);
          const maxR = getExplorationPlayableRadius(hitAng, level.arcId);
          const distFromCenter = Math.hypot(hitPt.x, hitPt.z);
          if (distFromCenter > maxR && distFromCenter > 0.01) {
            hitPt.multiplyScalar(maxR / distFromCenter);
          }
          hitPt.y = 0;
          clickTargetRef.current = hitPt;
          markerRing.position.set(hitPt.x, 0.06, hitPt.z);
          markerRing.visible = true;
          soundFx.step();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      worldAudio.unlock();
      if (storyPausedRef.current) return;
      // Tur budaya memakai Spasi untuk "Lanjut": jangan sampai karakter ikut melompat.
      if (liveCultureOpenRef.current && e.code === 'Space') return;
      // Slider/kolom isian (mis. pengaturan suara) pakai panah sendiri; jangan gerakkan karakter.
      const keyTarget = e.target as HTMLElement | null;
      if (keyTarget && keyTarget.closest('input, textarea, select, [role="dialog"]')) return;
      keysRef.current[e.code] = true;
      if (e.code === 'Space' && !skirmishRef.current && playerRig.group.position.y <= 0.02) {
        jumpVelocityRef.current = 5.4;
        soundFx.step();
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onPointerCancel = () => {
      isDragging = false;
    };

    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    ctx.camera.position.set(SPAWN_POS.x - 13, 8.5, SPAWN_POS.z + 5);

    const clock = new THREE.Clock();
    const _liveLookSmoothed = new THREE.Vector3(SPAWN_POS.x, 1.5, SPAWN_POS.z);
    let wasInLiveCulture = false;
    let liveViewOffsetSmoothed = 0;
    let liveViewOffsetActive = false;
    let lastWarungActionSeq = 0;
    let warungPulseTimer = 0;
    let wasTasting = false;
    let lastAppliedAttireSig = `${equippedTraditionalAttireRef.current}|ALL`;
    let disposed = false;
    let handleId = 0;
    let handleIsTimeout = false;
    let radarAccum = 0;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.06);
      const elapsed = clock.getElapsedTime();

      // Sync bone-locked traditional attire live (either Sanggar fitting preview OR equipped exploration outfit)
      const activeLiveDir = liveCultureOpenRef.current ? liveCultureDirectiveRef.current : null;
      const desiredAttireId: TraditionalAttireId | null =
        activeLiveDir &&
        activeLiveDir.attirePreviewId !== undefined &&
        activeLiveDir.attirePreviewId !== null
          ? activeLiveDir.attirePreviewId
          : equippedTraditionalAttireRef.current;
      const desiredPartsKey =
        activeLiveDir &&
        activeLiveDir.attirePreviewId !== undefined &&
        activeLiveDir.attirePreviewId !== null &&
        activeLiveDir.fittedPartIds
          ? activeLiveDir.fittedPartIds.join(',')
          : 'ALL';
      const nextAttireSig = `${desiredAttireId ?? 'none'}|${desiredPartsKey}`;
      if (nextAttireSig !== lastAppliedAttireSig) {
        lastAppliedAttireSig = nextAttireSig;
        playerRig.setAttirePreview(
          desiredAttireId,
          desiredPartsKey === 'ALL' ? undefined : activeLiveDir?.fittedPartIds
        );
      }

      if (graceCooldownRef.current > 0) {
        graceCooldownRef.current = Math.max(0, graceCooldownRef.current - delta);
      }

      // Cleanly land player outside front courtyard if exiting live 3D scene while inside kolong, on stairs, sanggar, or warung
      if (wasInLiveCulture && !liveCultureOpenRef.current) {
        wasInLiveCulture = false;
        wasTasting = false;
        liveViewOffsetSmoothed = 0;
        if (liveViewOffsetActive) {
          ctx.camera.clearViewOffset();
          liveViewOffsetActive = false;
        }
        const houseRotY = traditionalHouse3D.group.rotation.y;
        const cosH = Math.cos(houseRotY);
        const sinH = Math.sin(houseRotY);
        const dHouse = Math.hypot(
          playerRig.group.position.x - TRADITIONAL_HOUSE_POS.x,
          playerRig.group.position.z - TRADITIONAL_HOUSE_POS.z
        );
        const sanggarWorldX = TRADITIONAL_HOUSE_POS.x + SANGGAR_LOCAL_POS.x * cosH + SANGGAR_LOCAL_POS.z * sinH;
        const sanggarWorldZ = TRADITIONAL_HOUSE_POS.z - SANGGAR_LOCAL_POS.x * sinH + SANGGAR_LOCAL_POS.z * cosH;
        const dSanggar = Math.hypot(
          playerRig.group.position.x - sanggarWorldX,
          playerRig.group.position.z - sanggarWorldZ
        );
        const warungWorldX = TRADITIONAL_HOUSE_POS.x + WARUNG_LOCAL_POS.x * cosH + WARUNG_LOCAL_POS.z * sinH;
        const warungWorldZ = TRADITIONAL_HOUSE_POS.z - WARUNG_LOCAL_POS.x * sinH + WARUNG_LOCAL_POS.z * cosH;
        const dWarung = Math.hypot(
          playerRig.group.position.x - warungWorldX,
          playerRig.group.position.z - warungWorldZ
        );
        if (
          dHouse < traditionalHouse3D.collisionRadius + 1.2 ||
          dSanggar < 4.0 ||
          dWarung < 4.0 ||
          playerRig.group.position.y > 0.05
        ) {
          playerRig.group.position.set(
            TRADITIONAL_HOUSE_POS.x + -0.35 * cosH + 6.2 * sinH,
            0,
            TRADITIONAL_HOUSE_POS.z - -0.35 * sinH + 6.2 * cosH
          );
          playerPosRef.current.copy(playerRig.group.position);
          jumpVelocityRef.current = 0;
        }
      }

      // Sync player position back if pushed by flee
      if (playerRig.group.position.distanceToSquared(playerPosRef.current) > 4) {
        playerRig.group.position.x = playerPosRef.current.x;
        playerRig.group.position.z = playerPosRef.current.z;
      }

      const activeSkirmish = skirmishRef.current;

      if (activeSkirmish) {
        // CINEMATIC FIELD SKIRMISH CAMERA & ANIMATION
        const mob = mobs.find((m) => m.id === activeSkirmish.mobId);
        if (mob) {
          const px = playerRig.group.position.x;
          const pz = playerRig.group.position.z;
          const mx = mob.rig.group.position.x;
          const mz = mob.rig.group.position.z;

          // Face each other smoothly
          const heroFace = Math.atan2(mx - px, mz - pz);
          const mobFace = Math.atan2(px - mx, pz - mz);
          playerRig.group.rotation.y = THREE.MathUtils.damp(playerRig.group.rotation.y, heroFace, 10, delta);
          mob.rig.group.rotation.y = THREE.MathUtils.damp(mob.rig.group.rotation.y, mobFace, 10, delta);

          // Animate skirmish strike/hit
          const anim = skirmishAnimRef.current;
          if (anim.timer > 0) anim.timer = Math.max(0, anim.timer - delta);
          if (anim.mode === 'player_hit') {
            animateStudent3D(playerRig, elapsed, 'attack', 1);
            animateMob3D(mob.rig, elapsed, 'hurt', mob.id);
          } else if (anim.mode === 'mob_hit') {
            animateStudent3D(playerRig, elapsed, 'hurt', 1);
            animateMob3D(mob.rig, elapsed, 'attack', mob.id);
          } else {
            animateStudent3D(playerRig, elapsed, 'idle', 1);
            animateMob3D(mob.rig, elapsed, 'chase', mob.id);
          }

          // Dramatic angled over-the-shoulder skirmish shot
          const midX = (px + mx) * 0.5;
          const midZ = (pz + mz) * 0.5;
          const sideX = -(mz - pz);
          const sideZ = mx - px;
          const sideLen = Math.hypot(sideX, sideZ) || 1;
          _camDesired.set(midX + (sideX / sideLen) * 8.2, 4.4, midZ + (sideZ / sideLen) * 8.2);
          ctx.camera.position.x = THREE.MathUtils.damp(ctx.camera.position.x, _camDesired.x, 6, delta);
          ctx.camera.position.y = THREE.MathUtils.damp(ctx.camera.position.y, _camDesired.y, 6, delta);
          ctx.camera.position.z = THREE.MathUtils.damp(ctx.camera.position.z, _camDesired.z, 6, delta);
          _lookTarget.set(midX, 1.35, midZ);
          ctx.camera.lookAt(_lookTarget);
          enemyBubble.sprite.position.set(mx, 0, mz);
        }
      } else if (activeConversationRef.current) {
        // CINEMATIC TWO-SHOT CONVERSATION CAMERA WITH 3D FRIEND OR MENTOR
        const isFriendConv = activeConversationRef.current.kind === 'friend';
        const partnerPos = isFriendConv ? FRIEND_POS : NPC_POS;
        const px = playerRig.group.position.x;
        const pz = playerRig.group.position.z;

        const heroToPartner = Math.atan2(partnerPos.x - px, partnerPos.z - pz);
        playerRig.group.rotation.y = THREE.MathUtils.damp(playerRig.group.rotation.y, heroToPartner, 9, delta);
        if (isFriendConv) {
          const friendToHero = Math.atan2(px - FRIEND_POS.x, pz - FRIEND_POS.z);
          friendRig.group.rotation.y = THREE.MathUtils.damp(friendRig.group.rotation.y, friendToHero, 9, delta);
        }

        if (actionAnimRef.current.timer > 0) {
          actionAnimRef.current.timer = Math.max(0, actionAnimRef.current.timer - delta);
          animateStudent3D(playerRig, elapsed, actionAnimRef.current.mode, 1);
        } else {
          animateStudent3D(playerRig, elapsed, 'talk', 1);
        }

        const midX = (px + partnerPos.x) * 0.5;
        const midZ = (pz + partnerPos.z) * 0.5;
        _camDesired.set(midX + 3.4, 3.3, midZ + 6.8);
        ctx.camera.position.x = THREE.MathUtils.damp(ctx.camera.position.x, _camDesired.x, 5.5, delta);
        ctx.camera.position.y = THREE.MathUtils.damp(ctx.camera.position.y, _camDesired.y, 5.5, delta);
        ctx.camera.position.z = THREE.MathUtils.damp(ctx.camera.position.z, _camDesired.z, 5.5, delta);
        _lookTarget.set(midX, 1.45, midZ);
        ctx.camera.lookAt(_lookTarget);
      } else if (liveCultureOpenRef.current && liveCultureDirectiveRef.current) {
        // LIVE 3D CULTURAL SCENE (Stages 1–4): smooth camera, walking guide, iconic monument cut, climbing/dancing student!
        const dir = liveCultureDirectiveRef.current;
        const wp = dir.scene.waypoints[dir.waypointId] ?? dir.scene.waypoints.salam;
        const shot = dir.scene.cameraShots[dir.cameraTargetId] ?? dir.scene.cameraShots.percakapan;
        const houseRotY = traditionalHouse3D.group.rotation.y;
        const cosH = Math.cos(houseRotY);
        const sinH = Math.sin(houseRotY);
        const monRotY = iconicLandmark3D.group.rotation.y;
        const cosM = Math.cos(monRotY);
        const sinM = Math.sin(monRotY);

        const toHouseWorld = (lx: number, ly: number, lz: number, out: THREE.Vector3) => {
          out.set(
            TRADITIONAL_HOUSE_POS.x + lx * cosH + lz * sinH,
            TRADITIONAL_HOUSE_POS.y + ly,
            TRADITIONAL_HOUSE_POS.z - lx * sinH + lz * cosH
          );
        };
        const toMonumentWorld = (lx: number, ly: number, lz: number, out: THREE.Vector3) => {
          out.set(
            ICONIC_LANDMARK_POS.x + lx * cosM + lz * sinM,
            ICONIC_LANDMARK_POS.y + ly,
            ICONIC_LANDMARK_POS.z - lx * sinM + lz * cosM
          );
        };
        const toAnchorWorld = (
          anchor: 'house' | 'monument' | undefined,
          lx: number,
          ly: number,
          lz: number,
          out: THREE.Vector3
        ) => {
          if (anchor === 'monument') toMonumentWorld(lx, ly, lz, out);
          else toHouseWorld(lx, ly, lz, out);
        };

        // 1. Move 3D student avatar (either climbing Stage 1 stair rungs OR walking/visiting waypoints)
        if (
          dir.stairCount > 0 &&
          traditionalHouse3D.rumohAcehInteractive &&
          traditionalHouse3D.rumohAcehInteractive.rungLocalPositions.length > 0
        ) {
          const rungIdx = Math.min(
            dir.stairCount - 1,
            traditionalHouse3D.rumohAcehInteractive.rungLocalPositions.length - 1
          );
          const [rx, ry, rz] = traditionalHouse3D.rumohAcehInteractive.rungLocalPositions[rungIdx];
          toHouseWorld(rx, ry, rz, _moveVec);
          playerRig.group.position.x = THREE.MathUtils.damp(playerRig.group.position.x, _moveVec.x, 7.5, delta);
          playerRig.group.position.y = THREE.MathUtils.damp(playerRig.group.position.y, _moveVec.y, 7.5, delta);
          playerRig.group.position.z = THREE.MathUtils.damp(playerRig.group.position.z, _moveVec.z, 7.5, delta);
          const stairDist = Math.hypot(
            _moveVec.x - playerRig.group.position.x,
            _moveVec.y - playerRig.group.position.y,
            _moveVec.z - playerRig.group.position.z
          );
          toHouseWorld(0, 2.2, 1.5, _lookTarget);
          const faceStairAng = Math.atan2(
            _lookTarget.x - playerRig.group.position.x,
            _lookTarget.z - playerRig.group.position.z
          );
          playerRig.group.rotation.y = THREE.MathUtils.damp(playerRig.group.rotation.y, faceStairAng, 9, delta);
          animateStudent3D(playerRig, elapsed, stairDist > 0.14 ? 'walk' : 'idle', 1);
        } else {
          toAnchorWorld(wp.anchor, wp.playerLocal[0], wp.playerLocal[1], wp.playerLocal[2], _moveVec);
          const pDx = _moveVec.x - playerRig.group.position.x;
          const pDz = _moveVec.z - playerRig.group.position.z;
          const pDist = Math.hypot(pDx, pDz);
          playerRig.group.position.y = THREE.MathUtils.damp(playerRig.group.position.y, _moveVec.y, 8, delta);
          if (pDist > 12.5) {
            // Instant scenic travel cut between traditional house & distant iconic landmark
            playerRig.group.position.x = _moveVec.x;
            playerRig.group.position.z = _moveVec.z;
            animateStudent3D(playerRig, elapsed, 'idle', 1);
          } else if (pDist > 0.18) {
            const pStep = Math.min(pDist, 5.2 * delta);
            playerRig.group.position.x += (pDx / pDist) * pStep;
            playerRig.group.position.z += (pDz / pDist) * pStep;
            const walkAng = Math.atan2(pDx, pDz);
            playerRig.group.rotation.y = dampAngleRad(playerRig.group.rotation.y, walkAng, 9, delta);
            animateStudent3D(playerRig, elapsed, 'walk', 1);
          } else if (dir.mirrorSpinActive) {
            // Mirror celebration: student spins smoothly 360° in front of the large golden mirror!
            playerRig.group.rotation.y += delta * 2.15;
            animateStudent3D(playerRig, elapsed, 'celebrate', 1);
          } else {
            if (wp.playerLookAtLocal) {
              toAnchorWorld(
                wp.anchor,
                wp.playerLookAtLocal[0],
                wp.playerLookAtLocal[1],
                wp.playerLookAtLocal[2],
                _lookTarget
              );
            } else {
              _lookTarget.copy(
                wp.anchor === 'monument' ? monumentGuideRig.group.position : houseGuideRig.group.position
              );
            }
            const faceAng = Math.atan2(
              _lookTarget.x - playerRig.group.position.x,
              _lookTarget.z - playerRig.group.position.z
            );
            const swayOffset = dir.tortorDancing ? Math.sin(elapsed * 4.2) * 0.16 : 0;
            playerRig.group.rotation.y = dampAngleRad(playerRig.group.rotation.y, faceAng + swayOffset, 8, delta);
            animateStudent3D(
              playerRig,
              elapsed,
              dir.tortorDancing ? 'celebrate' : dir.tastingActive ? 'face_happy' : 'idle',
              1
            );
          }
        }
        playerPosRef.current.copy(playerRig.group.position);

        // 2. Smooth 3D conversation & architectural-focus camera (single shared WebGL camera!)
        toAnchorWorld(shot.anchor, shot.posLocal[0], shot.posLocal[1], shot.posLocal[2], _camDesired);
        toAnchorWorld(shot.anchor, shot.lookLocal[0], shot.lookLocal[1], shot.lookLocal[2], _lookTarget);

        // Adapt camera distance, horizontal framing & vertical view offset to screen aspect ratio and bottom panel height
        const viewW = Math.max(container.clientWidth, 320);
        const viewH = Math.max(container.clientHeight, 300);
        const viewAspect = viewW / viewH;

        const isChefShot = Boolean(
          warungMieAceh &&
            (dir.chefSpeaking ||
              (dir.warungCookStage ?? 0) > 0 ||
              dir.tastingActive ||
              dir.chefBubbleText)
        );
        const isMonShot = Boolean(wp.anchor === 'monument' || dir.monumentGuideSpeaking);
        const isSecShot = Boolean(
          secondaryGuideRig &&
            secondaryGuideRig.group.visible &&
            (dir.secondaryGuideSpeaking || dir.secondaryGuideBubbleText)
        );
        if (isChefShot && warungMieAceh) {
          warungMieAceh.chefGroup.getWorldPosition(_livePartnerPos);
        } else if (isMonShot) {
          _livePartnerPos.copy(monumentGuideRig.group.position);
        } else if (isSecShot && secondaryGuideRig) {
          _livePartnerPos.copy(secondaryGuideRig.group.position);
        } else {
          _livePartnerPos.copy(houseGuideRig.group.position);
        }

        if (viewAspect < 1.15) {
          const pairDistXZ = Math.hypot(
            playerRig.group.position.x - _livePartnerPos.x,
            playerRig.group.position.z - _livePartnerPos.z
          );
          const curDist = _camDesired.distanceTo(_lookTarget);
          if (curDist > 0.05) {
            const aspectPull = Math.min(1.82, Math.max(1.0, 1.12 / Math.max(viewAspect, 0.44)));
            let targetDist = curDist * aspectPull;

            // On portrait screens, pull back & gently center lookTarget when both player and guide stand together
            if (pairDistXZ < 7.5 && dir.stairCount === 0) {
              const midX = (playerRig.group.position.x + _livePartnerPos.x) * 0.5;
              const midZ = (playerRig.group.position.z + _livePartnerPos.z) * 0.5;
              const midY = Math.max(
                _lookTarget.y,
                Math.min(playerRig.group.position.y, _livePartnerPos.y) + 1.38
              );
              const centerBlend = THREE.MathUtils.clamp((1.0 - viewAspect) * 1.1, 0, 0.55);
              _lookTarget.x = THREE.MathUtils.lerp(_lookTarget.x, midX, centerBlend);
              _lookTarget.z = THREE.MathUtils.lerp(_lookTarget.z, midZ, centerBlend);
              _lookTarget.y = THREE.MathUtils.lerp(_lookTarget.y, midY, centerBlend * 0.65);

              _liveCamFwd.subVectors(_lookTarget, _camDesired).normalize();
              _liveCamRight.crossVectors(_liveCamFwd, _liveUp);
              if (_liveCamRight.lengthSq() > 0.0001) {
                _liveCamRight.normalize();
                _liveHeadTmp.set(
                  playerRig.group.position.x - _lookTarget.x,
                  0,
                  playerRig.group.position.z - _lookTarget.z
                );
                const pProj = Math.abs(_liveHeadTmp.dot(_liveCamRight));
                _liveHeadTmp.set(
                  _livePartnerPos.x - _lookTarget.x,
                  0,
                  _livePartnerPos.z - _lookTarget.z
                );
                const gProj = Math.abs(_liveHeadTmp.dot(_liveCamRight));
                const maxHalfSpan = Math.max(pProj, gProj) + 0.78;
                const halfTanV = Math.tan(THREE.MathUtils.degToRad(ctx.camera.fov * 0.5));
                const minDistH = maxHalfSpan / Math.max(0.08, halfTanV * viewAspect * 0.78);
                targetDist = Math.max(targetDist, minDistH);
              }
            }

            const clampedDist = Math.min(curDist + 7.5, targetDist);
            if (clampedDist > curDist + 0.05) {
              _liveCamFwd.subVectors(_camDesired, _lookTarget).normalize();
              _camDesired.copy(_lookTarget).addScaledVector(_liveCamFwd, clampedDist);
              _camDesired.y = Math.max(_camDesired.y, 1.75);
            }
          }
        }

        // Compute desired vertical view offset first so initial entry can snap cleanly too
        const measuredBottom =
          liveBottomPanelPxRef.current > 0
            ? liveBottomPanelPxRef.current
            : viewAspect < 1
            ? viewH * 0.34
            : 148;
        const topBarClearPx = 64;
        const desiredOffsetY = THREE.MathUtils.clamp(
          (measuredBottom - topBarClearPx) * 0.5,
          0,
          viewH * 0.36
        );

        if (!wasInLiveCulture) {
          wasInLiveCulture = true;
          if (ctx.camera.position.distanceTo(_camDesired) > 10) {
            ctx.camera.position.copy(_camDesired);
            _liveLookSmoothed.copy(_lookTarget);
            liveViewOffsetSmoothed = desiredOffsetY;
          } else {
            _liveLookSmoothed.set(
              playerRig.group.position.x,
              playerRig.group.position.y + 1.5,
              playerRig.group.position.z
            );
          }
        }
        ctx.camera.position.x = THREE.MathUtils.damp(ctx.camera.position.x, _camDesired.x, 4.8, delta);
        ctx.camera.position.y = THREE.MathUtils.damp(ctx.camera.position.y, _camDesired.y, 4.8, delta);
        ctx.camera.position.z = THREE.MathUtils.damp(ctx.camera.position.z, _camDesired.z, 4.8, delta);
        _liveLookSmoothed.x = THREE.MathUtils.damp(_liveLookSmoothed.x, _lookTarget.x, 5.2, delta);
        _liveLookSmoothed.y = THREE.MathUtils.damp(_liveLookSmoothed.y, _lookTarget.y, 5.2, delta);
        _liveLookSmoothed.z = THREE.MathUtils.damp(_liveLookSmoothed.z, _lookTarget.z, 5.2, delta);
        ctx.camera.lookAt(_liveLookSmoothed);

        // Shift frustum vertically so faces & focal objects sit centered in the clear area above the bottom dock panel
        liveViewOffsetSmoothed = THREE.MathUtils.damp(liveViewOffsetSmoothed, desiredOffsetY, 7, delta);
        ctx.camera.setViewOffset(viewW, viewH, 0, liveViewOffsetSmoothed, viewW, viewH);
        liveViewOffsetActive = true;
      } else if (storyPausedRef.current) {
        if (liveViewOffsetActive) {
          ctx.camera.clearViewOffset();
          liveViewOffsetActive = false;
          liveViewOffsetSmoothed = 0;
        }
        // Gentle idle while reading Story Cutscene or Ancient Lore Tablet
        animateStudent3D(playerRig, elapsed, 'idle', 1);
      } else {
        if (liveViewOffsetActive) {
          ctx.camera.clearViewOffset();
          liveViewOffsetActive = false;
          liveViewOffsetSmoothed = 0;
        }
        // FREE THIRD-PERSON OPEN-ISLAND EXPLORATION
        const keys = keysRef.current;
        if (keys['KeyQ']) camYaw += 1.9 * delta;
        if (keys['KeyE']) camYaw -= 1.9 * delta;

        if (jumpRequestRef.current) {
          jumpRequestRef.current = false;
          if (!skirmishRef.current && playerRig.group.position.y <= 0.02) {
            jumpVelocityRef.current = 5.4;
            soundFx.step();
          }
        }

        let inputX = joystickVecRef.current.x;
        let inputZ = joystickVecRef.current.y;
        if (keys['KeyW'] || keys['ArrowUp']) inputZ -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) inputZ += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;

        const inputMag = Math.hypot(inputX, inputZ);
        const moveScale = inputMag > 1 ? 1 : inputMag;
        const isSprinting = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || sprintBtnRef.current);
        const moveSpeed = isSprinting ? 17.5 : 11.2;
        let isMoving = false;

        if (inputMag > 0.05) {
          clickTargetRef.current = null;
          markerRing.visible = false;
          const sinY = Math.sin(camYaw);
          const cosY = Math.cos(camYaw);
          _moveVec.set(inputX * cosY + inputZ * sinY, 0, -inputX * sinY + inputZ * cosY).normalize();
          playerRig.group.position.x += _moveVec.x * moveSpeed * moveScale * delta;
          playerRig.group.position.z += _moveVec.z * moveSpeed * moveScale * delta;
          const targetRot = Math.atan2(_moveVec.x, _moveVec.z);
          playerRig.group.rotation.y = THREE.MathUtils.damp(playerRig.group.rotation.y, targetRot, 12, delta);
          isMoving = true;
        } else if (clickTargetRef.current) {
          _moveVec.subVectors(clickTargetRef.current, playerRig.group.position);
          _moveVec.y = 0;
          const dist = _moveVec.length();
          if (dist > 0.55) {
            _moveVec.normalize();
            playerRig.group.position.x += _moveVec.x * moveSpeed * delta;
            playerRig.group.position.z += _moveVec.z * moveSpeed * delta;
            const targetRot = Math.atan2(_moveVec.x, _moveVec.z);
            playerRig.group.rotation.y = THREE.MathUtils.damp(playerRig.group.rotation.y, targetRot, 12, delta);
            isMoving = true;
          } else {
            clickTargetRef.current = null;
            markerRing.visible = false;
          }
        }

        // Smooth obstacle collision sliding (trees, boulders, pillars, buildings)
        for (let i = 0; i < obstacles.length; i++) {
          const obs = obstacles[i];
          const dx = playerRig.group.position.x - obs.x;
          const dz = playerRig.group.position.z - obs.z;
          const minDist = obs.radius + 0.72;
          const distSq = dx * dx + dz * dz;
          if (distSq < minDist * minDist && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            playerRig.group.position.x = obs.x + (dx / dist) * minDist;
            playerRig.group.position.z = obs.z + (dz / dist) * minDist;
          }
        }

        // Keep hero inside the organic island coastline (curving along real beaches & bays)
        const pAng = Math.atan2(playerRig.group.position.z, playerRig.group.position.x);
        const maxPlayableR = getExplorationPlayableRadius(pAng, level.arcId);
        const radial = Math.hypot(playerRig.group.position.x, playerRig.group.position.z);
        if (radial > maxPlayableR && radial > 0.01) {
          playerRig.group.position.x *= maxPlayableR / radial;
          playerRig.group.position.z *= maxPlayableR / radial;
        }
        playerPosRef.current.copy(playerRig.group.position);

        // Smooth 3D Jump physics
        if (playerRig.group.position.y > 0 || jumpVelocityRef.current > 0) {
          playerRig.group.position.y += jumpVelocityRef.current * delta;
          jumpVelocityRef.current -= 23 * delta;
          if (playerRig.group.position.y <= 0) {
            playerRig.group.position.y = 0;
            jumpVelocityRef.current = 0;
          }
        }

        if (actionAnimRef.current.timer > 0) {
          actionAnimRef.current.timer = Math.max(0, actionAnimRef.current.timer - delta);
        }
        const isAirborne = playerRig.group.position.y > 0.06;
        const heroMode: Student3DAnimMode = isAirborne
          ? 'jump'
          : actionAnimRef.current.timer > 0 && !isMoving
          ? actionAnimRef.current.mode
          : isMoving
          ? isSprinting
            ? 'run'
            : 'walk'
          : 'idle';
        animateStudent3D(playerRig, elapsed, heroMode, isSprinting && isMoving ? 1.2 : 1);

        // Update Roaming 3D Wild Beasts & Pirate Villains (Max 2 concurrent chasers + dynamic speed + distant LOD!)
        const px = playerRig.group.position.x;
        const pz = playerRig.group.position.z;
        const camX = ctx.camera.position.x;
        const camZ = ctx.camera.position.z;
        const liveMods = computeDifficultyModifiers(difficultyProgressRef.current.tahap, stageConfig);
        const speedScale = liveMods.mobSpeedMultiplier;
        mobFrameCounter += 1;

        // Rolling FPS monitor so distant mobs switch to lightweight LOD automatically if FPS nears 30
        fpsSampleFrames += 1;
        fpsSampleTime += delta;
        if (fpsSampleTime >= 1.0) {
          const measuredFps = fpsSampleFrames / fpsSampleTime;
          if (measuredFps < 34) {
            adaptiveTightLod = true;
          } else if (measuredFps > 48) {
            adaptiveTightLod = false;
          }
          fpsSampleFrames = 0;
          fpsSampleTime = 0;
        }

        const useTightLod = isCompactViewportRef.current || mobs.length > 10 || adaptiveTightLod;
        const fullLodDistSq = useTightLod ? 17 * 17 : 28 * 28;
        const midLodDistSq = useTightLod ? 27 * 27 : 44 * 44;

        // Pass 1: pilih paling banyak 2 musuh terdekat yang memenuhi syarat kejar
        activeChaserIds.clear();
        eligibleChaserIds.length = 0;
        eligibleChaserDists.length = 0;
        if (graceCooldownRef.current <= 0) {
          for (let i = 0; i < mobs.length; i++) {
            const mob = mobs[i];
            if (mob.defeated || mob.cooldown > 0) continue;
            const mx = mob.rig.group.position.x;
            const mz = mob.rig.group.position.z;
            const distToPlayer = Math.hypot(px - mx, pz - mz);
            const distFromHome = Math.hypot(mx - mob.home.x, mz - mob.home.z);
            if (distToPlayer < mob.template.aggroRange && distFromHome < mob.template.patrolRadius + 12) {
              eligibleChaserIds.push(mob.id);
              eligibleChaserDists.push(distToPlayer);
            }
          }
          // Ambil maksimal MAX_CONCURRENT_CHASERS (2) musuh terdekat
          for (let pick = 0; pick < MAX_CONCURRENT_CHASERS && pick < eligibleChaserIds.length; pick++) {
            let bestIdx = -1;
            let bestDist = Number.POSITIVE_INFINITY;
            for (let k = 0; k < eligibleChaserIds.length; k++) {
              const cid = eligibleChaserIds[k];
              if (activeChaserIds.has(cid)) continue;
              if (eligibleChaserDists[k] < bestDist) {
                bestDist = eligibleChaserDists[k];
                bestIdx = k;
              }
            }
            if (bestIdx >= 0) {
              activeChaserIds.add(eligibleChaserIds[bestIdx]);
            }
          }
        }

        // Pass 2: gerak, batas pantai, nyawa musuh kuat di atas kepala, dan LOD jarak kamera
        for (let i = 0; i < mobs.length; i++) {
          const mob = mobs[i];
          if (mob.defeated) continue;
          if (mob.cooldown > 0) mob.cooldown = Math.max(0, mob.cooldown - delta);

          // Sinkronkan jumlah nyawa musuh kuat (tahap 3) secara otomatis
          if (liveMods.requiredHits === 2 && mob.maxHits < 2) {
            mob.maxHits = 2;
            mob.remainingHits = 2;
            setMob3DLives(mob.rig, 2, 2);
          } else if (liveMods.requiredHits === 1 && mob.maxHits > 1) {
            mob.maxHits = 1;
            mob.remainingHits = 1;
            setMob3DLives(mob.rig, 1, 1);
          }

          const mx = mob.rig.group.position.x;
          const mz = mob.rig.group.position.z;
          const distToPlayer = Math.hypot(px - mx, pz - mz);

          if (activeChaserIds.has(mob.id)) {
            mob.state = 'chase';
            _toPlayer.set(px - mx, 0, pz - mz);
            if (_toPlayer.lengthSq() > 0.01) {
              _toPlayer.normalize();
              const chaseSpeed = mob.template.speed * 1.42 * speedScale;
              mob.rig.group.position.x += _toPlayer.x * chaseSpeed * delta;
              mob.rig.group.position.z += _toPlayer.z * chaseSpeed * delta;
              const yaw = Math.atan2(_toPlayer.x, _toPlayer.z);
              mob.rig.group.rotation.y = THREE.MathUtils.damp(mob.rig.group.rotation.y, yaw, 9, delta);
            }

            // Trigger 3D Field Skirmish on contact!
            if (distToPlayer < 2.65) {
              startSkirmishRef.current(mob);
            }
          } else {
            mob.state = 'patrol';
            if (mob.waitTimer > 0) {
              mob.waitTimer -= delta;
            } else {
              _toPlayer.subVectors(mob.target, mob.rig.group.position);
              _toPlayer.y = 0;
              if (_toPlayer.length() < 0.8) {
                mob.waitTimer = 1.1 + ((i * 37) % 10) * 0.14;
                const randAng = Math.random() * Math.PI * 2;
                const randRad = 3 + Math.random() * (mob.template.patrolRadius - 3);
                mob.target.set(
                  mob.home.x + Math.cos(randAng) * randRad,
                  0,
                  mob.home.z + Math.sin(randAng) * randRad
                );
              } else {
                _toPlayer.normalize();
                mob.rig.group.position.x += _toPlayer.x * mob.template.speed * 0.72 * speedScale * delta;
                mob.rig.group.position.z += _toPlayer.z * mob.template.speed * 0.72 * speedScale * delta;
                const yaw = Math.atan2(_toPlayer.x, _toPlayer.z);
                mob.rig.group.rotation.y = THREE.MathUtils.damp(mob.rig.group.rotation.y, yaw, 6, delta);
              }
            }
          }

          // Clamp mob within organic island coastline
          const mAng = Math.atan2(mob.rig.group.position.z, mob.rig.group.position.x);
          const maxMobR = getExplorationPlayableRadius(mAng, level.arcId) - 1.5;
          const mr = Math.hypot(mob.rig.group.position.x, mob.rig.group.position.z);
          if (mr > maxMobR && mr > 0.01) {
            mob.rig.group.position.x *= maxMobR / mr;
            mob.rig.group.position.z *= maxMobR / mr;
          }

          // Distant-mob LOD: sederhanakan musuh yang jauh dari kamera tanpa mengurangi jumlahnya
          const cdx = mob.rig.group.position.x - camX;
          const cdz = mob.rig.group.position.z - camZ;
          const camDistSq = cdx * cdx + cdz * cdz;
          const nextLod: Mob3DLodMode =
            mob.state === 'chase' || camDistSq < fullLodDistSq
              ? 'full'
              : camDistSq < midLodDistSq
              ? 'mid'
              : 'simple';
          setMob3DLod(mob.rig, nextLod);

          if (mob.rig.livesGroup.visible) {
            mob.rig.livesGroup.lookAt(ctx.camera.position);
          }

          if (nextLod === 'full' || (nextLod === 'mid' && (mobFrameCounter + i) % 2 === 0) || (nextLod === 'simple' && (mobFrameCounter + i) % 3 === 0)) {
            animateMob3D(mob.rig, elapsed, mob.state, mob.id);
          }
        }

        // Proximity triggers: Chests (0-8), 3 Crystal Light Pillar Checkpoints, NPC Mentor, Boss Sanctuary
        chestObjects.forEach(({ cfg }) => {
          if (!openedChestsRef.current.has(cfg.id) && Math.hypot(px - cfg.pos.x, pz - cfg.pos.z) < 3.0) {
            openedChestsRef.current.add(cfg.id);
            setOpenedChests(Array.from(openedChestsRef.current));
            setFieldHp((h) => Math.min(heroStats.maxHp, h + 15));
            setFieldBag((prev) => ({
              ...prev,
              hp_potion: prev.hp_potion + cfg.potion,
              sp_elixir: prev.sp_elixir + cfg.spElixir,
            }));

            // Distinct elemental 3D + Screen VFX + collect animation per chest reward type
            actionAnimRef.current = { mode: 'collect', timer: 1.1 };
            if (cfg.spElixir > 0 && cfg.atkBuff >= 10) {
              soundFx.itemSparkle('atk');
              vfx3d.emit('item_atk', cfg.pos.x, 0, cfg.pos.z);
              triggerScreenVfxRef.current('item_atk');
            } else if (cfg.spElixir > 0) {
              soundFx.itemSparkle('sp');
              vfx3d.emit('item_sp', cfg.pos.x, 0, cfg.pos.z);
              triggerScreenVfxRef.current('item_sp');
            } else {
              soundFx.itemSparkle('gold');
              vfx3d.emit('item_gold', cfg.pos.x, 0, cfg.pos.z);
              if (cfg.potion > 0) vfx3d.emit('item_hp', px, 0, pz);
              triggerScreenVfxRef.current('item_gold');
            }

            setDialogTitle(`${cfg.label} Terbuka!`);
            const parts: string[] = [];
            if (cfg.coins > 0) parts.push(`+${cfg.coins} Koin`);
            if (cfg.potion > 0) parts.push(`+${cfg.potion} Ramuan HP`);
            if (cfg.spElixir > 0) parts.push(`+${cfg.spElixir} Eliksir SP`);
            if (cfg.atkBuff > 0) parts.push(`+${cfg.atkBuff}% ATK`);
            setDialogBody(
              parts.length > 0
                ? `Ditemukan ${parts.join(', ')} serta pemulihan +15 HP untuk bekal melawan Bos!`
                : 'Peti terbuka dan memulihkan +15 HP untuk bekal melawan Bos!'
            );
          }
        });

        // 3D Crystal Light Pillar Checkpoint ignition when hero approaches
        checkpointPillars.forEach((pillar) => {
          if (
            !activatedCheckpointsRef.current.has(pillar.id) &&
            Math.hypot(px - pillar.pos.x, pz - pillar.pos.z) < 4.4
          ) {
            activatedCheckpointsRef.current.add(pillar.id);
            pillar.activated = true;
            respawnPosRef.current.copy(pillar.pos);
            setActivatedCheckpoints(Array.from(activatedCheckpointsRef.current));
            setFieldHp((h) => Math.min(heroStats.maxHp, h + 35));
            setFieldSp((s) => Math.min(heroStats.maxSp, s + 35));
            soundFx.checkpoint();
            actionAnimRef.current = { mode: 'interact', timer: 1.0 };
            vfx3d.emit('checkpoint', pillar.pos.x, 0, pillar.pos.z);
            triggerScreenVfxRef.current(
              'checkpoint',
              `CHECKPOINT AKTIF · ${pillar.name.toUpperCase()}`,
              '+35 HP · +35 SP · Titik Kembali Disimpan'
            );
            setDialogTitle(`Checkpoint · ${pillar.name}`);
            setDialogBody('Pilar Kristal Cahaya menyala! +35 HP, +35 SP, dan titik kembali tersimpan.');
          }
        });

        if (friendProximityCooldownRef.current > 0) {
          friendProximityCooldownRef.current = Math.max(0, friendProximityCooldownRef.current - delta);
        }
        if (npcProximityCooldownRef.current > 0) {
          npcProximityCooldownRef.current = Math.max(0, npcProximityCooldownRef.current - delta);
        }
        if (houseProximityCooldownRef.current > 0) {
          houseProximityCooldownRef.current = Math.max(0, houseProximityCooldownRef.current - delta);
        }
        if (monumentProximityCooldownRef.current > 0) {
          monumentProximityCooldownRef.current = Math.max(0, monumentProximityCooldownRef.current - delta);
        }

        // Approach 3D Schoolmate Friend -> Opens Voiced Emotional Conversation!
        const distFriend = Math.hypot(px - FRIEND_POS.x, pz - FRIEND_POS.z);
        if (distFriend > 5) friendArmedRef.current = true;
        if (
          !activeConversationRef.current &&
          friendArmedRef.current &&
          friendProximityCooldownRef.current <= 0 &&
          distFriend < 3.6
        ) {
          friendProximityCooldownRef.current = 7.5;
          friendArmedRef.current = false;
          openFriendConvRef.current();
        }

        // Approach Regional Traditional-Attire Mentor NPC -> Opens Voiced Cultural & Study Conversation!
        const distNpc = Math.hypot(px - NPC_POS.x, pz - NPC_POS.z);
        if (distNpc > 5) npcArmedRef.current = true;
        if (
          !activeConversationRef.current &&
          npcArmedRef.current &&
          npcProximityCooldownRef.current <= 0 &&
          distNpc < 3.5
        ) {
          npcProximityCooldownRef.current = 7.5;
          npcArmedRef.current = false;
          openMentorConvRef.current();
        }

        // Approach 3D Regional Traditional House or Iconic Landmark -> NEVER auto-open modal! Guide waves, greets & shows manual "Ngobrol" button.
        if (liveCultureScene) {
          const distHouse = Math.hypot(px - TRADITIONAL_HOUSE_POS.x, pz - TRADITIONAL_HOUSE_POS.z);
          const distGuide = Math.hypot(px - TRADITIONAL_GUIDE_POS.x, pz - TRADITIONAL_GUIDE_POS.z);
          const distMonument = Math.hypot(px - ICONIC_LANDMARK_POS.x, pz - ICONIC_LANDMARK_POS.z);
          const distMonGuide = Math.hypot(px - ICONIC_GUIDE_POS.x, pz - ICONIC_GUIDE_POS.z);
          const nearMonument = distMonument < 6.0 || distMonGuide < 3.8;
          const nearHouse = distHouse < 7.6 || distGuide < 5.6;
          const inGreetZone =
            !activeConversationRef.current &&
            !liveCultureOpenRef.current &&
            (nearHouse || nearMonument);

          if (inGreetZone && !nearLiveGuideRef.current) {
            nearLiveGuideRef.current = true;
            setNearLiveGuide(true);
            setNearLiveGuideSection(nearMonument && !nearHouse ? 'situs' : 'house');
            houseGuideBubble.show('warm', liveCultureScene.proximityBubble, 5.5);
            if (liveCultureScene.monumentSiteName) {
              monumentGuideBubble.show('proud', liveCultureScene.monumentSiteName, 5.5);
            }
            if (!liveGreetedThisApproachRef.current) {
              liveGreetedThisApproachRef.current = true;
              voiceEngine.speak(liveCultureScene.proximityGreeting, {
                speakerId: liveCultureScene.guideName,
                role: 'guide',
                gender: liveCultureScene.guideGender,
                emotion: 'warm',
                audioId: liveCultureScene.proximityAudioId,
                stageLevel: level.level,
              });
            }
          } else if (
            !inGreetZone &&
            nearLiveGuideRef.current &&
            distHouse > 9.2 &&
            distGuide > 7.2 &&
            distMonument > 7.6 &&
            distMonGuide > 5.2
          ) {
            nearLiveGuideRef.current = false;
            liveGreetedThisApproachRef.current = false;
            setNearLiveGuide(false);
          }
        }

        if (
          !tabletFoundRef.current &&
          !skirmishRef.current &&
          !activeConversationRef.current &&
          Math.hypot(px - LORE_TABLET_POS.x, pz - LORE_TABLET_POS.z) < 3.5
        ) {
          tabletFoundRef.current = true;
          mobCoinsRef.current += 20;
          setMobCoins(mobCoinsRef.current);
          setTabletFound(true);
          setTabletModalOpen(true);
          clickTargetRef.current = null;
          soundFx.itemSparkle('sp');
          actionAnimRef.current = { mode: 'interact', timer: 1.1 };
          vfx3d.emit('item_sp', LORE_TABLET_POS.x, 0, LORE_TABLET_POS.z);
          triggerScreenVfxRef.current('item_sp', 'PRASASTI KUNO DITEMUKAN', '+20 Koin · Catatan Jurnal');
          setDialogTitle(stageStory.tabletTitle);
          setDialogBody(stageStory.tabletInscription);
          // Narator membacakan isi prasasti (sebelumnya hanya teks tanpa suara).
          voiceEngine.speak(`${stageStory.tabletTitle}. ${stageStory.tabletInscription}`, {
            speakerId: 'Tambo Nusantara',
            role: 'narrator',
            gender: 'female',
            emotion: 'warm',
            stageLevel: level.level,
          });
        }

        if (bossGateCooldownRef.current > 0) {
          bossGateCooldownRef.current = Math.max(0, bossGateCooldownRef.current - delta);
        }
        const distBoss = Math.hypot(px - BOSS_POS.x, pz - BOSS_POS.z);
        if (distBoss > 7.5) bossGateArmedRef.current = true;
        if (!triggeredBossRef.current && distBoss < 5.6) {
          if (canChallengeBossRef.current) {
            triggerBattleRef.current();
          } else if (bossGateCooldownRef.current <= 0 && bossGateArmedRef.current) {
            bossGateCooldownRef.current = 4.5;
            bossGateArmedRef.current = false;
            triggerBattleRef.current();
          }
        }

        // Third-Person Chase Camera
        const camDist = 13.5;
        const camHeight = 7.4;
        _camDesired.set(
          px + Math.sin(camYaw) * camDist,
          playerRig.group.position.y + camHeight,
          pz + Math.cos(camYaw) * camDist
        );
        ctx.camera.position.x = THREE.MathUtils.damp(ctx.camera.position.x, _camDesired.x, 6.5, delta);
        ctx.camera.position.y = THREE.MathUtils.damp(ctx.camera.position.y, _camDesired.y, 6.5, delta);
        ctx.camera.position.z = THREE.MathUtils.damp(ctx.camera.position.z, _camDesired.z, 6.5, delta);
        _lookTarget.set(px, playerRig.group.position.y + 1.5, pz);
        ctx.camera.lookAt(_lookTarget);
      }

      // Animate Boss, 4 Chests, NPC, Ocean & Floating Props every frame
      animateBoss3D(bossRig, elapsed, 'idle');

      chestObjects.forEach(({ cfg, chest }) => {
        if (openedChestsRef.current.has(cfg.id)) {
          chest.lidPivot.rotation.x = THREE.MathUtils.damp(chest.lidPivot.rotation.x, -1.65, 6, delta);
          chest.beacon.visible = false;
        } else {
          chest.beacon.rotation.y = elapsed * 2.2 + cfg.id;
          chest.beacon.position.y = 2.05 + Math.sin(elapsed * 3.5 + cfg.id) * 0.22;
        }
      });

      // Update interactive 3D Rumoh Aceh effects (highlights, climbed stairs, rain outside kolong, enlarged carving)
      if (traditionalHouse3D.rumohAcehInteractive) {
        const dir = liveCultureOpenRef.current ? liveCultureDirectiveRef.current : null;
        traditionalHouse3D.rumohAcehInteractive.update({
          elapsed,
          dt: delta,
          highlightPart: dir?.highlightPart ?? null,
          stairCount: dir?.stairCount ?? 0,
          rainActive: dir?.rainActive ?? false,
          ukiranZoomed: dir?.ukiranZoomed ?? false,
        });
      }

      // Synced audio playback state for world ducking, lip-sync & pause-aware body gestures
      const playbackState = voiceEngine.getPlaybackState();
      const activeVocalizing = playbackState.speaking && !playbackState.paused;
      const liveDir = liveCultureOpenRef.current ? liveCultureDirectiveRef.current : null;

      // Hot-swap 3D Sanggar Busana & Warung stalls when multi-culture stages change attire/dish (e.g. Stage 5 Betawi <-> Sunda)
      if (liveCultureScene && liveDir?.activeAttireId && liveDir.activeAttireId !== currentSanggarAttireId) {
        mountSanggarBusana(liveDir.activeAttireId);
      }
      if (liveCultureScene && liveDir?.activeDishId && liveDir.activeDishId !== currentWarungDishId) {
        mountWarungStall(liveDir.activeDishId);
      }

      // Update Sanggar Busana 3D display stands & slow return animations
      if (sanggarBusana) {
        const dir = liveDir;
        sanggarBusana.update({
          elapsed,
          dt: delta,
          activePartId: dir?.activeDisplayPartId ?? null,
          selectedPartId: dir?.selectedDisplayPartId ?? null,
          fittedPartIds: dir?.fittedPartIds ?? [],
        });
      }

      worldAudio.update({
        dt: delta,
        isCharacterSpeaking: activeVocalizing,
        rainActive: Boolean(liveDir?.rainActive),
        cookingActive: Boolean(
          (liveDir?.warungCookStage ?? 0) >= 1 && (liveDir?.warungCookStage ?? 0) <= 3
        ),
      });

      // Update Stage 1 Warung Mie Aceh 3D stall (wok steam, dynamic dish colors, touchable 3D ingredients, Bang Teuku Hasbi)
      if (warungMieAceh) {
        const dir = liveDir;
        const nextActionSeq = dir?.warungActionSeq ?? 0;
        if (nextActionSeq !== lastWarungActionSeq) {
          lastWarungActionSeq = nextActionSeq;
          warungPulseTimer = 0.85;
        }
        warungPulseTimer = Math.max(0, warungPulseTimer - delta);

        const isTastingNow = Boolean(dir?.tastingActive);
        if (isTastingNow && !wasTasting) {
          wasTasting = true;
          heroBubble.show('excited', 'Hmm, Enak!', 3.2);
        } else if (!isTastingNow) {
          wasTasting = false;
        }

        let chefTargetYaw: number | undefined = undefined;
        if (dir) {
          warungMieAceh.chefGroup.getWorldPosition(_chefWorldPos);
          const worldChefYaw = computeGuideSpeakingYaw(
            _chefWorldPos.x,
            _chefWorldPos.z,
            playerRig.group.position.x,
            playerRig.group.position.z,
            ctx.camera.position.x,
            ctx.camera.position.z
          );
          const warungWorldRotY = traditionalHouse3D.group.rotation.y + WARUNG_LOCAL_ROT_Y;
          // Keep chef comfortably behind the counter while opening ~45° toward player & camera
          chefTargetYaw = THREE.MathUtils.clamp(wrapAngleRad(worldChefYaw - warungWorldRotY), -0.85, 0.85);
        }

        warungMieAceh.update({
          elapsed,
          dt: delta,
          cookStage: dir?.warungCookStage ?? 0,
          enlargedIngredientId: dir?.enlargedIngredientId ?? null,
          featuredIngredients: dir?.featuredIngredients ?? [],
          actionPulseTimer: warungPulseTimer,
          tastingActive: isTastingNow,
          chefSpeaking: Boolean(dir?.chefSpeaking && activeVocalizing),
          chefGesture: playbackState.paused ? 'diam' : dir?.chefGesture ?? 'diam',
          chefTargetYaw,
        });
      }

      // Animate all 3 Traditional-Attire Indonesian NPCs (Mentor + Rumah Adat Guide + Iconic Landmark Guide)
      const isMentorTalking = activeConversationRef.current?.kind === 'mentor' && activeVocalizing;
      animateTraditionalNpc3D(npc, elapsed, isMentorTalking);

      const liveWp = liveDir
        ? liveDir.scene.waypoints[liveDir.waypointId] ?? liveDir.scene.waypoints.salam
        : null;
      const isMonumentLiveStep = Boolean(liveDir && liveWp?.anchor === 'monument');

      // Iconic Landmark Guide: hosts the student cleanly during live situs-ikonik stop, else stands at monument!
      if (isMonumentLiveStep && liveDir && liveWp) {
        const monRotY = iconicLandmark3D.group.rotation.y;
        const cosM = Math.cos(monRotY);
        const sinM = Math.sin(monRotY);
        const mgxTarget = ICONIC_LANDMARK_POS.x + liveWp.guideLocal[0] * cosM + liveWp.guideLocal[2] * sinM;
        const mgzTarget = ICONIC_LANDMARK_POS.z - liveWp.guideLocal[0] * sinM + liveWp.guideLocal[2] * cosM;
        const mDx = mgxTarget - monumentGuideRig.group.position.x;
        const mDz = mgzTarget - monumentGuideRig.group.position.z;
        const mDist = Math.hypot(mDx, mDz);
        let monGesture: GuideGesture = playbackState.paused ? 'diam' : liveDir.gesture;
        if (mDist > 0.14) {
          const mStep = Math.min(mDist, 4.3 * delta);
          monumentGuideRig.group.position.x += (mDx / mDist) * mStep;
          monumentGuideRig.group.position.z += (mDz / mDist) * mStep;
          monumentGuideRig.group.rotation.y = dampAngleRad(
            monumentGuideRig.group.rotation.y,
            Math.atan2(mDx, mDz),
            9,
            delta
          );
          monGesture = 'berjalan';
        } else {
          const shot = liveDir.scene.cameraShots[liveDir.cameraTargetId] ?? liveDir.scene.cameraShots.percakapan;
          const camWorldX = ICONIC_LANDMARK_POS.x + shot.posLocal[0] * cosM + shot.posLocal[2] * sinM;
          const camWorldZ = ICONIC_LANDMARK_POS.z - shot.posLocal[0] * sinM + shot.posLocal[2] * cosM;
          const openMonYaw = computeGuideSpeakingYaw(
            monumentGuideRig.group.position.x,
            monumentGuideRig.group.position.z,
            playerRig.group.position.x,
            playerRig.group.position.z,
            camWorldX,
            camWorldZ
          );
          monumentGuideRig.group.rotation.y = dampAngleRad(monumentGuideRig.group.rotation.y, openMonYaw, 7, delta);
        }
        animateTraditionalNpc3D(
          monumentGuideRig,
          elapsed + 2.6,
          activeVocalizing && Boolean(liveDir.monumentGuideSpeaking),
          monGesture
        );
      } else {
        const mHomeDx = ICONIC_GUIDE_POS.x - monumentGuideRig.group.position.x;
        const mHomeDz = ICONIC_GUIDE_POS.z - monumentGuideRig.group.position.z;
        const mHomeDist = Math.hypot(mHomeDx, mHomeDz);
        if (mHomeDist > 0.14) {
          const mStep = Math.min(mHomeDist, 4.2 * delta);
          monumentGuideRig.group.position.x += (mHomeDx / mHomeDist) * mStep;
          monumentGuideRig.group.position.z += (mHomeDz / mHomeDist) * mStep;
          monumentGuideRig.group.rotation.y = THREE.MathUtils.damp(
            monumentGuideRig.group.rotation.y,
            Math.atan2(mHomeDx, mHomeDz),
            8,
            delta
          );
          animateTraditionalNpc3D(monumentGuideRig, elapsed + 2.6, false, 'berjalan');
        } else {
          animateTraditionalNpc3D(monumentGuideRig, elapsed + 2.6, false);
        }
      }

      // Rumah Adat Guide: during LiveCultureScene (house/sanggar/warung/quiz steps), walks waypoints & performs 8 gestures!
      if (liveDir && liveWp && !isMonumentLiveStep) {
        const dir = liveDir;
        const wp = liveWp;
        const houseRotY = traditionalHouse3D.group.rotation.y;
        const cosH = Math.cos(houseRotY);
        const sinH = Math.sin(houseRotY);
        const gxTarget = TRADITIONAL_HOUSE_POS.x + wp.guideLocal[0] * cosH + wp.guideLocal[2] * sinH;
        const gzTarget = TRADITIONAL_HOUSE_POS.z - wp.guideLocal[0] * sinH + wp.guideLocal[2] * cosH;

        const gDx = gxTarget - houseGuideRig.group.position.x;
        const gDz = gzTarget - houseGuideRig.group.position.z;
        const gDist = Math.hypot(gDx, gDz);

        let guideGesture: GuideGesture = playbackState.paused ? 'diam' : dir.gesture;
        if (gDist > 0.14) {
          const gStep = Math.min(gDist, 4.3 * delta);
          houseGuideRig.group.position.x += (gDx / gDist) * gStep;
          houseGuideRig.group.position.z += (gDz / gDist) * gStep;
          const walkYaw = Math.atan2(gDx, gDz);
          houseGuideRig.group.rotation.y = dampAngleRad(houseGuideRig.group.rotation.y, walkYaw, 9, delta);
          guideGesture = 'berjalan';
        } else {
          // Open 3/4 staging: guide body turns ~45° toward player while face ALWAYS stays clearly visible to camera
          const shot = dir.scene.cameraShots[dir.cameraTargetId] ?? dir.scene.cameraShots.percakapan;
          const camWorldX = TRADITIONAL_HOUSE_POS.x + shot.posLocal[0] * cosH + shot.posLocal[2] * sinH;
          const camWorldZ = TRADITIONAL_HOUSE_POS.z - shot.posLocal[0] * sinH + shot.posLocal[2] * cosH;
          const openSpeakingYaw = computeGuideSpeakingYaw(
            houseGuideRig.group.position.x,
            houseGuideRig.group.position.z,
            playerRig.group.position.x,
            playerRig.group.position.z,
            camWorldX,
            camWorldZ
          );
          houseGuideRig.group.rotation.y = dampAngleRad(houseGuideRig.group.rotation.y, openSpeakingYaw, 7, delta);
        }

        animateTraditionalNpc3D(
          houseGuideRig,
          elapsed + 1.3,
          activeVocalizing &&
            !dir.chefSpeaking &&
            !dir.monumentGuideSpeaking &&
            !dir.secondaryGuideSpeaking,
          dir.secondaryGuideSpeaking ? 'mengangguk' : guideGesture
        );
      } else if (isMonumentLiveStep) {
        animateTraditionalNpc3D(houseGuideRig, elapsed + 1.3, false, 'diam');
      } else {
        // Return smoothly to home spot outside traditional house after exiting live scene
        const homeDx = TRADITIONAL_GUIDE_POS.x - houseGuideRig.group.position.x;
        const homeDz = TRADITIONAL_GUIDE_POS.z - houseGuideRig.group.position.z;
        const homeDist = Math.hypot(homeDx, homeDz);
        if (homeDist > 0.14) {
          const step = Math.min(homeDist, 4.2 * delta);
          houseGuideRig.group.position.x += (homeDx / homeDist) * step;
          houseGuideRig.group.position.z += (homeDz / homeDist) * step;
          const returnYaw = Math.atan2(homeDx, homeDz);
          houseGuideRig.group.rotation.y = THREE.MathUtils.damp(houseGuideRig.group.rotation.y, returnYaw, 8, delta);
          animateTraditionalNpc3D(houseGuideRig, elapsed + 1.3, false, 'berjalan');
        } else if (liveCultureScene && nearLiveGuideRef.current) {
          // Player approached guide -> turns, waves warmly, and greets!
          const faceAng = Math.atan2(
            playerRig.group.position.x - houseGuideRig.group.position.x,
            playerRig.group.position.z - houseGuideRig.group.position.z
          );
          houseGuideRig.group.rotation.y = THREE.MathUtils.damp(houseGuideRig.group.rotation.y, faceAng, 6, delta);
          animateTraditionalNpc3D(houseGuideRig, elapsed + 1.3, activeVocalizing, 'melambai');
        } else {
          animateTraditionalNpc3D(houseGuideRig, elapsed + 1.3, false);
        }
      }

      // Secondary Cultural Guide (e.g. Teh Neng from Sunda alongside Mpok Rina from Betawi in Stage 5!)
      if (secondaryGuideRig) {
        if (liveDir && liveWp && !isMonumentLiveStep && liveWp.secondaryGuideLocal) {
          secondaryGuideRig.group.visible = true;
          const houseRotY = traditionalHouse3D.group.rotation.y;
          const cosH = Math.cos(houseRotY);
          const sinH = Math.sin(houseRotY);
          const sgxTarget =
            TRADITIONAL_HOUSE_POS.x +
            liveWp.secondaryGuideLocal[0] * cosH +
            liveWp.secondaryGuideLocal[2] * sinH;
          const sgzTarget =
            TRADITIONAL_HOUSE_POS.z -
            liveWp.secondaryGuideLocal[0] * sinH +
            liveWp.secondaryGuideLocal[2] * cosH;
          const sDx = sgxTarget - secondaryGuideRig.group.position.x;
          const sDz = sgzTarget - secondaryGuideRig.group.position.z;
          const sDist = Math.hypot(sDx, sDz);

          let secGesture: GuideGesture = playbackState.paused
            ? 'diam'
            : liveDir.secondaryGuideSpeaking
            ? liveDir.gesture
            : 'mengangguk';
          if (sDist > 0.16) {
            const sStep = Math.min(sDist, 4.3 * delta);
            secondaryGuideRig.group.position.x += (sDx / sDist) * sStep;
            secondaryGuideRig.group.position.z += (sDz / sDist) * sStep;
            secondaryGuideRig.group.rotation.y = dampAngleRad(
              secondaryGuideRig.group.rotation.y,
              Math.atan2(sDx, sDz),
              9,
              delta
            );
            secGesture = 'berjalan';
          } else {
            const shot = liveDir.scene.cameraShots[liveDir.cameraTargetId] ?? liveDir.scene.cameraShots.percakapan;
            const camWorldX = TRADITIONAL_HOUSE_POS.x + shot.posLocal[0] * cosH + shot.posLocal[2] * sinH;
            const camWorldZ = TRADITIONAL_HOUSE_POS.z - shot.posLocal[0] * sinH + shot.posLocal[2] * cosH;
            const openSecYaw = computeGuideSpeakingYaw(
              secondaryGuideRig.group.position.x,
              secondaryGuideRig.group.position.z,
              playerRig.group.position.x,
              playerRig.group.position.z,
              camWorldX,
              camWorldZ
            );
            secondaryGuideRig.group.rotation.y = dampAngleRad(
              secondaryGuideRig.group.rotation.y,
              openSecYaw,
              7,
              delta
            );
          }
          animateTraditionalNpc3D(
            secondaryGuideRig,
            elapsed + 3.1,
            activeVocalizing && Boolean(liveDir.secondaryGuideSpeaking),
            secGesture
          );
        } else if (isMonumentLiveStep) {
          animateTraditionalNpc3D(secondaryGuideRig, elapsed + 3.1, false, 'diam');
        } else {
          const shDx = secondaryGuideHome.x - secondaryGuideRig.group.position.x;
          const shDz = secondaryGuideHome.z - secondaryGuideRig.group.position.z;
          const shDist = Math.hypot(shDx, shDz);
          if (shDist > 0.16) {
            const step = Math.min(shDist, 4.2 * delta);
            secondaryGuideRig.group.position.x += (shDx / shDist) * step;
            secondaryGuideRig.group.position.z += (shDz / shDist) * step;
            secondaryGuideRig.group.rotation.y = dampAngleRad(
              secondaryGuideRig.group.rotation.y,
              Math.atan2(shDx, shDz),
              8,
              delta
            );
            animateTraditionalNpc3D(secondaryGuideRig, elapsed + 3.1, false, 'berjalan');
          } else if (liveCultureScene && nearLiveGuideRef.current) {
            const faceAng = Math.atan2(
              playerRig.group.position.x - secondaryGuideRig.group.position.x,
              playerRig.group.position.z - secondaryGuideRig.group.position.z
            );
            secondaryGuideRig.group.rotation.y = dampAngleRad(secondaryGuideRig.group.rotation.y, faceAng, 6, delta);
            animateTraditionalNpc3D(secondaryGuideRig, elapsed + 3.1, false, 'melambai');
          } else {
            animateTraditionalNpc3D(secondaryGuideRig, elapsed + 3.1, false, 'diam');
          }
        }
      }

      // Gentle turn toward hero when approaching Mentor or Iconic Landmark Guide
      const facePlayerIfNear = (rigGroup: THREE.Group, homePos: THREE.Vector3) => {
        const d = Math.hypot(playerRig.group.position.x - homePos.x, playerRig.group.position.z - homePos.z);
        if (d < 12) {
          const ang = Math.atan2(
            playerRig.group.position.x - homePos.x,
            playerRig.group.position.z - homePos.z
          );
          rigGroup.rotation.y = THREE.MathUtils.damp(rigGroup.rotation.y, ang, 5, delta);
        }
      };
      facePlayerIfNear(npc.group, NPC_POS);
      if (!liveCultureOpenRef.current && !nearLiveGuideRef.current) {
        facePlayerIfNear(houseGuideRig.group, TRADITIONAL_GUIDE_POS);
      }
      if (!isMonumentLiveStep) {
        facePlayerIfNear(monumentGuideRig.group, ICONIC_GUIDE_POS);
      }

      bossZoneRing.rotation.z = elapsed * 1.4;
      friendRing.rotation.z = -elapsed * 1.2;

      // Animate 3D Schoolmate Friend with expressive GLB animations & friendly head turn
      if (friendAnimRef.current.timer > 0) {
        friendAnimRef.current.timer = Math.max(0, friendAnimRef.current.timer - delta);
        animateStudent3D(friendRig, elapsed, friendAnimRef.current.mode, 1);
      } else {
        const distFriend = Math.hypot(
          playerRig.group.position.x - FRIEND_POS.x,
          playerRig.group.position.z - FRIEND_POS.z
        );
        if (distFriend < 12) {
          const faceHero = Math.atan2(
            playerRig.group.position.x - FRIEND_POS.x,
            playerRig.group.position.z - FRIEND_POS.z
          );
          friendRig.group.rotation.y = THREE.MathUtils.damp(friendRig.group.rotation.y, faceHero, 6, delta);
        }
        animateStudent3D(friendRig, elapsed, friendTalkedRef.current ? 'face_happy' : 'idle', 1);
      }
      for (let ci = 0; ci < classmateRigs.length; ci++) {
        animateStudent3D(classmateRigs[ci], elapsed + ci * 1.7, 'idle', 1);
      }

      // Update 3D floating emotion bubbles
      heroBubble.update(delta, elapsed, 2.75);
      friendBubble.update(delta, elapsed, 2.75);
      mentorBubble.update(delta, elapsed, 3.65);
      houseGuideBubble.update(delta, elapsed, 3.65);
      chefBubble?.update(delta, elapsed, 2.15);
      monumentGuideBubble.update(delta, elapsed, 3.65);
      enemyBubble.update(delta, elapsed, 3.35);

      checkpointPillars.forEach((pillar) => {
        updateCheckpointPillar3D(pillar, elapsed, delta);
      });
      vfx3d.update(delta, elapsed);

      const oceanMat = oceanMesh.material as THREE.MeshStandardMaterial;
      if (oceanMat.map) {
        oceanMat.map.offset.x = elapsed * 0.025;
        oceanMat.map.offset.y = elapsed * 0.015;
      }
      floatingProps.forEach((prop, idx) => {
        prop.position.y += Math.sin(elapsed * 2 + idx) * 0.004;
      });
      rotatingProps.forEach((rp) => {
        rp.rotation.y = elapsed * 0.65;
      });
      loreTablet.crystal.rotation.y = elapsed * 2.1;

      // Animate 3D Traditional House & Iconic Indonesian Landmark beacon crystals and rings
      traditionalHouse3D.emblemCrystal.rotation.y = elapsed * 1.9;
      traditionalHouse3D.emblemCrystal.position.y = 7.4 + Math.sin(elapsed * 2.6) * 0.24;
      traditionalHouse3D.beaconRing.rotation.z = -elapsed * 0.9;

      iconicLandmark3D.emblemCrystal.rotation.y = -elapsed * 2.1;
      iconicLandmark3D.emblemCrystal.position.y = 7.6 + Math.cos(elapsed * 2.4) * 0.26;
      iconicLandmark3D.beaconRing.rotation.z = elapsed * 0.95;

      flickerFlames.forEach((fl, idx) => {
        const s = 0.88 + Math.sin(elapsed * 14 + idx * 2.1) * 0.16;
        fl.scale.set(1, s, 1);
      });

      // Throttled mini-radar snapshot (~8 Hz so UI never slows down 3D FPS)
      radarAccum += delta;
      if (radarAccum >= 0.125) {
        radarAccum = 0;
        setRadar({
          px: playerRig.group.position.x,
          pz: playerRig.group.position.z,
          yaw: playerRig.group.rotation.y,
          mobs: mobs.map((m) => ({
            id: m.id,
            x: m.rig.group.position.x,
            z: m.rig.group.position.z,
            defeated: m.defeated,
            chasing: m.state === 'chase',
          })),
        });
      }

      // Near-camera foliage & decorative prop culling (< 3m from camera) so palm leaves never block the viewport
      const camPos = ctx.camera.position;
      for (let i = 0; i < nearCamDecorItems.length; i++) {
        const entry = nearCamDecorItems[i];
        entry.box.clampPoint(camPos, _nearCamPt);
        const distSq = _nearCamPt.distanceToSquared(camPos);
        if (distSq < 9.0) {
          if (entry.obj.userData.__hiddenNearCam !== true) {
            entry.obj.userData.__wasVisibleBeforeNearCam = entry.obj.visible;
            entry.obj.userData.__hiddenNearCam = true;
          }
          entry.obj.visible = false;
        } else if (entry.obj.userData.__hiddenNearCam === true) {
          entry.obj.visible = entry.obj.userData.__wasVisibleBeforeNearCam !== false;
          entry.obj.userData.__hiddenNearCam = false;
        }
      }

      // Occlusion transparency:
      // - During culture scenes: check ONLY player + currently speaking character, and NEVER fade traditional houses or iconic landmarks!
      // - During free exploration: check player + active conversation partner + nearby guides (< 16m).
      _occBlockedMats.clear();
      if (liveCultureOpenRef.current) {
        markBlockedMaterialsToTarget(
          playerRig.group.position.x,
          playerRig.group.position.y + 1.15,
          playerRig.group.position.z,
          cultureOccludableRoots
        );
        const useChefOcc = Boolean(
          warungMieAceh &&
            liveDir &&
            (liveDir.chefSpeaking ||
              (liveDir.warungCookStage ?? 0) > 0 ||
              liveDir.tastingActive ||
              liveDir.chefBubbleText)
        );
        const useMonumentOcc = Boolean(
          liveDir && (liveDir.monumentGuideSpeaking || isMonumentLiveStep || liveDir.monumentBubbleText)
        );
        const useSecondaryOcc = Boolean(
          secondaryGuideRig &&
            secondaryGuideRig.group.visible &&
            liveDir &&
            (liveDir.secondaryGuideSpeaking || liveDir.secondaryGuideBubbleText)
        );
        if (useChefOcc && warungMieAceh) {
          warungMieAceh.chefGroup.getWorldPosition(_occGuideCheckPos);
          markBlockedMaterialsToTarget(
            _occGuideCheckPos.x,
            _occGuideCheckPos.y + 1.1,
            _occGuideCheckPos.z,
            cultureOccludableRoots
          );
        } else if (useMonumentOcc) {
          markBlockedMaterialsToTarget(
            monumentGuideRig.group.position.x,
            monumentGuideRig.group.position.y + 1.15,
            monumentGuideRig.group.position.z,
            cultureOccludableRoots
          );
        } else if (useSecondaryOcc && secondaryGuideRig) {
          markBlockedMaterialsToTarget(
            secondaryGuideRig.group.position.x,
            secondaryGuideRig.group.position.y + 1.15,
            secondaryGuideRig.group.position.z,
            cultureOccludableRoots
          );
        } else {
          markBlockedMaterialsToTarget(
            houseGuideRig.group.position.x,
            houseGuideRig.group.position.y + 1.15,
            houseGuideRig.group.position.z,
            cultureOccludableRoots
          );
        }
      } else {
        markBlockedMaterialsToTarget(
          playerRig.group.position.x,
          playerRig.group.position.y + 1.15,
          playerRig.group.position.z,
          explorationOccludableRoots
        );
        if (activeConversationRef.current?.kind === 'mentor') {
          markBlockedMaterialsToTarget(
            npc.group.position.x,
            npc.group.position.y + 1.15,
            npc.group.position.z,
            explorationOccludableRoots
          );
        } else if (activeConversationRef.current?.kind === 'friend') {
          markBlockedMaterialsToTarget(
            friendRig.group.position.x,
            friendRig.group.position.y + 1.15,
            friendRig.group.position.z,
            explorationOccludableRoots
          );
        }
      }

      _occBlockedMats.forEach((mat) => {
        if (mat.userData.__occOrigSaved !== true) {
          mat.userData.__occOrigSaved = true;
          mat.userData.__occOrigOpacity = typeof mat.opacity === 'number' ? mat.opacity : 1;
          mat.userData.__occOrigTransparent = Boolean(mat.transparent);
          mat.userData.__occOrigDepthWrite = mat.depthWrite !== undefined ? mat.depthWrite : true;
        }
        const origOp = (mat.userData.__occOrigOpacity as number) ?? 1;
        const targetOp = Math.min(origOp, 0.28);
        if (!mat.transparent) {
          mat.transparent = true;
          mat.needsUpdate = true;
        }
        mat.depthWrite = false;
        mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOp, 14, delta);
        _occFadedMats.add(mat);
      });

      _occFadedMats.forEach((mat) => {
        if (_occBlockedMats.has(mat)) return;
        const origOp = (mat.userData.__occOrigOpacity as number) ?? 1;
        mat.opacity = THREE.MathUtils.damp(mat.opacity, origOp, 12, delta);
        if (Math.abs(mat.opacity - origOp) < 0.02) {
          mat.opacity = origOp;
          const origTrans = Boolean(mat.userData.__occOrigTransparent);
          if (mat.transparent !== origTrans) {
            mat.transparent = origTrans;
            mat.needsUpdate = true;
          }
          mat.depthWrite = Boolean(mat.userData.__occOrigDepthWrite);
          _occFadedMats.delete(mat);
        }
      });

      ctx.render();
      scheduleNextFrame(ctx.renderer, ctx.isSoftwareGl, tick, (id, isTimeout) => {
        handleId = id;
        handleIsTimeout = isTimeout;
      });
    };

    if (!ctx.isSoftwareGl && !ctx.isWebGpu && ctx.renderer.compile) {
      ctx.renderer.compile(ctx.scene, ctx.camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 300);
      ctx.camera.aspect = w / h;
      ctx.camera.updateProjectionMatrix();
      ctx.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onResize()) : null;
    resizeObserver?.observe(container);
    tick();

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (handleIsTimeout) window.clearTimeout(handleId);
      else window.cancelAnimationFrame(handleId);
      worldAudio.dispose();
      voiceEngine.stopSpeaking();
      voiceEngine.stopListening();
      vfx3d.dispose();
      vfx3dRef.current = null;
      heroBubble.dispose();
      friendBubble.dispose();
      mentorBubble.dispose();
      houseGuideBubble.dispose();
      secondaryGuideBubble?.dispose();
      chefBubble?.dispose();
      monumentGuideBubble.dispose();
      enemyBubble.dispose();
      heroBubbleRef.current = null;
      friendBubbleRef.current = null;
      mentorBubbleRef.current = null;
      houseGuideBubbleRef.current = null;
      secondaryGuideBubbleRef.current = null;
      chefBubbleRef.current = null;
      monumentGuideBubbleRef.current = null;
      enemyBubbleRef.current = null;
      sanggarRef.current = null;
      _occFadedMats.forEach((mat) => {
        if (mat.userData.__occOrigSaved === true) {
          mat.opacity = (mat.userData.__occOrigOpacity as number) ?? 1;
          const origTrans = Boolean(mat.userData.__occOrigTransparent);
          if (mat.transparent !== origTrans) {
            mat.transparent = origTrans;
            mat.needsUpdate = true;
          }
          mat.depthWrite = Boolean(mat.userData.__occOrigDepthWrite);
        }
      });
      _occFadedMats.clear();
      _occBlockedMats.clear();
      unbindQuality();
      unsubAutoDowngrade();
      friendRig.dispose();
      classmateRigs.forEach((r) => r.dispose());
      playerRig.dispose();
      sponsorStands.forEach((s) => s.dispose());
      ctx.dispose();
    };
  }, [
    level,
    liveCultureScene,
    profile.tier,
    profile.customization.bodyStyle,
    profile.customization.skinTone,
    profile.customization.hairStyle,
    profile.customization.hairColor,
    profile.customization.headgear,
    profile.customization.backGear,
    profile.customization.weapon,
    companion,
    mentorGender,
    stageCulture.greetingPhrase,
    stageLandmarks,
    subjectInfo.shortName,
    studyTip,
    heroStats.maxHp,
    heroStats.maxSp,
  ]);

  useEffect(() => {
    if (!tujuanOpen) return;
    const onDocDown = (e: PointerEvent) => {
      if (tujuanMenuRef.current && !tujuanMenuRef.current.contains(e.target as Node)) {
        setTujuanOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTujuanOpen(false);
    };
    window.addEventListener('pointerdown', onDocDown);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('pointerdown', onDocDown);
      window.removeEventListener('keydown', onEsc);
    };
  }, [tujuanOpen]);

  useEffect(() => {
    if (skirmish || activeConversation || liveCultureOpen || cultureModalOpen || storyCutsceneOpen) {
      setTujuanOpen(false);
    }
  }, [skirmish, activeConversation, liveCultureOpen, cultureModalOpen, storyCutsceneOpen]);

  const updateJoystickFromClient = useCallback((clientX: number, clientY: number) => {
    const base = joystickBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = Math.max(24, rect.width * 0.36);
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR && dist > 0.001) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    const nx = dx / maxR;
    const ny = dy / maxR;
    joystickVecRef.current = {
      x: Math.abs(nx) < 0.12 ? 0 : nx,
      y: Math.abs(ny) < 0.12 ? 0 : ny,
    };
    setJoystickKnob({ x: dx, y: dy, active: true });
  }, []);

  const resetJoystick = useCallback(() => {
    joystickPointerIdRef.current = null;
    joystickVecRef.current = { x: 0, y: 0 };
    setJoystickKnob({ x: 0, y: 0, active: false });
  }, []);

  // Pengaman stik analog: kalau "lepas jari" tidak pernah sampai ke stik (stik hilang karena dialog/tempur,
  // tab pindah, pointer capture lepas), vektor gerak di-nol-kan supaya karakter tidak jalan sendiri.
  useEffect(() => {
    const onGlobalRelease = (e: PointerEvent) => {
      if (joystickPointerIdRef.current === e.pointerId) resetJoystick();
    };
    // Tombol yang ditahan saat pindah aplikasi tidak pernah dapat keyup: kosongkan juga.
    const onBlur = () => {
      resetJoystick();
      keysRef.current = {};
    };
    const onVisibility = () => {
      if (document.hidden) {
        resetJoystick();
        keysRef.current = {};
      }
    };
    window.addEventListener('pointerup', onGlobalRelease, true);
    window.addEventListener('pointercancel', onGlobalRelease, true);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerup', onGlobalRelease, true);
      window.removeEventListener('pointercancel', onGlobalRelease, true);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      resetJoystick();
    };
  }, [resetJoystick]);

  // Stik tidak dirender selama tempur/dialog/sanggar: pastikan tidak ada sisa input gerak.
  useEffect(() => {
    if (skirmish || activeConversation || liveCultureOpen) resetJoystick();
  }, [skirmish, activeConversation, liveCultureOpen, resetJoystick]);

  const triggerJump = useCallback(() => {
    jumpRequestRef.current = true;
  }, []);

  const toggleSprint = () => {
    soundFx.click();
    const next = !sprintBtnRef.current;
    sprintBtnRef.current = next;
    setIsSprintingUI(next);
  };

  // Live HUD totals
  const chestTotals = chestConfigs.reduce(
    (acc, c) => {
      if (openedChests.includes(c.id)) {
        acc.coins += c.coins;
        acc.potions += c.potion;
        acc.atk += c.atkBuff;
      }
      return acc;
    },
    { coins: 0, potions: 0, atk: 0 }
  );
  const totalBonusCoins = chestTotals.coins + mobCoins;
  const totalAtkBuff = Math.min(60, chestTotals.atk + mobAtkBuff);

  // Convert island coordinates (-84..84) to compact radar SVG coords (7..101)
  const toRadar = (v: number) => 54 + (v / 84) * 47;
  const radarReefPoly = useMemo(() => buildRadarIslandPolygon(level.arcId, 1.12, 54, 84, 47), [level.arcId]);
  const radarBeachPoly = useMemo(() => buildRadarIslandPolygon(level.arcId, 1.0, 54, 84, 47), [level.arcId]);
  const radarLandPoly = useMemo(() => buildRadarIslandPolygon(level.arcId, 0.88, 54, 84, 47), [level.arcId]);
  const radarLandFill =
    level.arcId === 'pantai_cakrawala'
      ? '#256c47'
      : level.arcId === 'gurun_aksara'
      ? '#b8833e'
      : level.arcId === 'kota_kanal'
      ? '#64748b'
      : '#cbd5e1';

  const houseVisited = completedLandmarkIds.includes(stageLandmarks.traditionalHouse.id);
  const iconicVisited = completedLandmarkIds.includes(stageLandmarks.iconicLandmark.id);

  return (
    <div className="relative h-full w-full flex-1 overflow-hidden bg-[#1D0C4F]">
      {/* 100% Full-Viewport Third-Person 3D Open-Island Canvas */}
      <div ref={mountRef} className="h-full w-full cursor-pointer select-none touch-none" />

      {/* Elemental Screen Glow Overlay (Item / Checkpoint / Skirmish Victory) */}
      <ScreenVfxOverlay event={screenVfx} />

      {/* TOP-LEFT: Bandai Namco Live Party Status HUD (Hidden during live 3D culture tour for clean framing) */}
      {!liveCultureOpen && (
        <div className="pointer-events-none absolute left-3 top-3 z-[35] sm:left-4 sm:top-4">
          <PlayerStatusHUD
            profile={profile}
            stageLevel={level.level}
            currentHp={fieldHp}
            currentSp={fieldSp}
            extraAtkBuff={totalAtkBuff}
            liveBag={fieldBag}
            pose={heroEmotionPose}
            onQuickHeal={handleQuickHeal}
            contextNote={`Situs ${completedLandmarkIds.length}/2 · Ikatan ${bondCount} · Pilar ${activatedCheckpoints.length}/3 · Musuh ${defeatedMobIds.length}/${mobSpawnCoords.length}${stageConfig.makinSulitAktif ? ` · Tahap ${currentTahap}/${MAX_DIFFICULTY_TAHAP}` : ''}`}
          />
        </div>
      )}

      {/* TOP-RIGHT: Unified "Tujuan" Menu on Compact Mobile OR Full Action Bar + Minimap on Desktop */}
      {!liveCultureOpen && !skirmish && (
        <div
          ref={tujuanMenuRef}
          className={`absolute right-3 top-3 ${tujuanOpen ? 'z-40' : 'z-30'} flex flex-col items-end gap-2 sm:right-4 sm:top-4`}
        >
          {isCompactViewport ? (
            <div className="relative flex flex-col items-end">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setTujuanOpen((o) => !o);
                }}
                aria-expanded={tujuanOpen}
                aria-haspopup="menu"
                className="jrpg-btn-gold inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 text-sm font-extrabold uppercase tracking-wide whitespace-nowrap shadow-xl"
              >
                <Compass className="h-4 w-4" />
                <span>Tujuan</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${tujuanOpen ? 'rotate-180' : ''}`} />
              </button>

              {tujuanOpen && (
                <div
                  role="menu"
                  className="jrpg-frame mt-2 flex max-h-[calc(100dvh-10.5rem)] w-[min(276px,82vw)] flex-col gap-1.5 overflow-y-auto p-2.5 shadow-2xl"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundFx.click();
                      setTujuanOpen(false);
                      openLiveCultureScene('house');
                    }}
                    className={`inline-flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-bold ${
                      houseVisited
                        ? 'jrpg-btn-steel border border-emerald-400/55 text-emerald-300'
                        : 'jrpg-btn-steel border border-amber-400/65 text-amber-200'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Home className="h-4 w-4 shrink-0" />
                      <span>Rumah Adat</span>
                    </span>
                    {houseVisited && <span>✓</span>}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundFx.click();
                      setTujuanOpen(false);
                      openLiveCultureScene('situs');
                    }}
                    className={`inline-flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-bold ${
                      iconicVisited
                        ? 'jrpg-btn-steel border border-emerald-400/55 text-emerald-300'
                        : 'jrpg-btn-steel border border-sky-400/65 text-sky-200'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Landmark className="h-4 w-4 shrink-0" />
                      <span>Situs Ikonik</span>
                    </span>
                    {iconicVisited && <span>✓</span>}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundFx.click();
                      setTujuanOpen(false);
                      openFriendConversation();
                    }}
                    className="jrpg-btn-steel inline-flex min-h-[44px] w-full items-center gap-2 border border-rose-400/65 px-3 py-2 text-left text-sm font-bold text-rose-200"
                  >
                    <Heart className="h-4 w-4 shrink-0" />
                    <span>Sapa {companion.meta.name}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundFx.click();
                      setTujuanOpen(false);
                      setCultureModalOpen(true);
                    }}
                    className={`inline-flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-bold ${
                      cultureCompleted
                        ? 'jrpg-btn-steel border border-emerald-400/50 text-emerald-300'
                        : 'jrpg-btn-steel border border-amber-400/55 text-amber-300'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="h-4 w-4 shrink-0" />
                      <span>Budaya Daerah</span>
                    </span>
                    {cultureCompleted && <span>✓</span>}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundFx.click();
                      setTujuanOpen(false);
                      setStoryCutsceneOpen(true);
                    }}
                    className="jrpg-btn-steel inline-flex min-h-[44px] w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-amber-200"
                  >
                    <BookOpen className="h-4 w-4 shrink-0" />
                    <span>Cerita Pulau</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundFx.click();
                      setTujuanOpen(false);
                      onExitToMap();
                    }}
                    className="jrpg-btn-steel inline-flex min-h-[44px] w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-slate-100"
                  >
                    <Compass className="h-4 w-4 shrink-0 text-sky-300" />
                    <span>Peta Indonesia</span>
                  </button>

                  {onOpenAudioSettings && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        soundFx.click();
                        setTujuanOpen(false);
                        onOpenAudioSettings();
                      }}
                      className="jrpg-btn-steel inline-flex min-h-[44px] w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-slate-100"
                    >
                      <SlidersHorizontal className="h-4 w-4 shrink-0 text-amber-300" />
                      <span>Suara &amp; Grafis</span>
                    </button>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTujuanOpen(false);
                      triggerBattle();
                    }}
                    className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-3 py-2 text-sm font-extrabold uppercase tracking-wide ${
                      canChallengeBoss
                        ? 'jrpg-btn-crimson'
                        : 'jrpg-btn-steel border border-amber-400/45 text-amber-200'
                    }`}
                  >
                    {canChallengeBoss ? (
                      <Swords className="h-4 w-4 shrink-0" />
                    ) : (
                      <Lock className="h-4 w-4 shrink-0 text-amber-300" />
                    )}
                    <span>Hadapi Bos</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex max-w-[calc(100vw-480px)] flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    openLiveCultureScene('house');
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap ${
                    houseVisited
                      ? 'jrpg-btn-steel border border-emerald-400/55 text-emerald-300'
                      : 'jrpg-btn-steel border border-amber-400/65 text-amber-200'
                  }`}
                >
                  <Home className="h-4 w-4" />
                  <span>{houseVisited ? 'Rumah Adat ✓' : 'Rumah Adat'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    openLiveCultureScene('situs');
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap ${
                    iconicVisited
                      ? 'jrpg-btn-steel border border-emerald-400/55 text-emerald-300'
                      : 'jrpg-btn-steel border border-sky-400/65 text-sky-200'
                  }`}
                >
                  <Landmark className="h-4 w-4" />
                  <span>{iconicVisited ? 'Situs Ikonik ✓' : 'Situs Ikonik'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    openFriendConversation();
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap ${
                    friendTalked
                      ? 'jrpg-btn-steel border border-rose-400/50 text-rose-200'
                      : 'jrpg-btn-steel border border-rose-400/75 text-rose-300'
                  }`}
                >
                  <Heart className="h-4 w-4" />
                  <span>Sapa {companion.meta.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    setCultureModalOpen(true);
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap ${
                    cultureCompleted
                      ? 'jrpg-btn-steel border border-emerald-400/50 text-emerald-300'
                      : 'jrpg-btn-steel border border-amber-400/55 text-amber-300'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{cultureCompleted ? 'Budaya ✓' : 'Budaya'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    setStoryCutsceneOpen(true);
                  }}
                  className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-sm font-semibold uppercase tracking-wide text-amber-200 whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Cerita</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    onExitToMap();
                  }}
                  className="jrpg-btn-steel inline-flex min-h-[44px] items-center px-3.5 py-2 text-sm font-semibold uppercase tracking-wide whitespace-nowrap"
                >
                  Peta
                </button>
                <button
                  type="button"
                  onClick={triggerBattle}
                  title={
                    canChallengeBoss
                      ? `Hadapi Bos ${level.bossName}`
                      : 'Selesaikan minimal 1 kegiatan budaya dulu untuk membuka Hadapi Bos'
                  }
                  className={`inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 text-sm font-bold uppercase tracking-wide whitespace-nowrap ${
                    canChallengeBoss
                      ? 'jrpg-btn-crimson'
                      : 'jrpg-btn-steel border border-amber-400/45 text-amber-200'
                  }`}
                >
                  {canChallengeBoss ? (
                    <Swords className="h-4 w-4" />
                  ) : (
                    <Lock className="h-4 w-4 text-amber-300" />
                  )}
                  <span>Hadapi Bos</span>
                </button>
              </div>

              {/* Clean Corner Minimap Compass */}
              <div className="jrpg-frame pointer-events-none flex flex-col items-end p-2">
                <div className="relative h-[112px] w-[112px] shrink-0 border border-amber-400/55 bg-[#260F69]/68">
                  <span className="absolute left-1/2 top-0 -translate-x-1/2 font-mono text-sm font-bold leading-none text-amber-300/90">
                    U
                  </span>
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-sm font-bold leading-none text-slate-300/90">
                    S
                  </span>
                  <span className="absolute left-0.5 top-1/2 -translate-y-1/2 font-mono text-sm font-bold leading-none text-slate-300/90">
                    B
                  </span>
                  <span className="absolute right-0.5 top-1/2 -translate-y-1/2 font-mono text-sm font-bold leading-none text-red-400/90">
                    T
                  </span>
                  <svg viewBox="0 0 108 108" className="h-full w-full">
                    <polygon points={radarReefPoly} fill="#0e7490" fillOpacity="0.45" />
                    <polygon points={radarBeachPoly} fill="#e5c484" stroke="#f8fafc" strokeOpacity="0.4" strokeWidth="0.8" />
                    <polygon points={radarLandPoly} fill={radarLandFill} />
                    <path
                      d={`M ${toRadar(-50)} ${toRadar(4)} Q ${toRadar(0)} ${toRadar(-4)} ${toRadar(48)} ${toRadar(0)}`}
                      stroke="#fde68a"
                      strokeOpacity="0.55"
                      strokeWidth="1.8"
                      fill="none"
                    />
                    {CHECKPOINT_CONFIGS.map((cp) => {
                      const cx = toRadar(cp.pos.x);
                      const cy = toRadar(cp.pos.z);
                      const active = activatedCheckpoints.includes(cp.id);
                      return (
                        <polygon
                          key={cp.id}
                          points={`${cx},${cy - 4} ${cx + 3.6},${cy} ${cx},${cy + 4} ${cx - 3.6},${cy}`}
                          fill={active ? '#22d3ee' : '#94a3b8'}
                          stroke={active ? '#fef08a' : '#0f172a'}
                          strokeWidth="1.1"
                        />
                      );
                    })}
                    {chestConfigs.map((c) =>
                      openedChests.includes(c.id) ? null : (
                        <rect
                          key={c.id}
                          x={toRadar(c.pos.x) - 2.4}
                          y={toRadar(c.pos.z) - 2.4}
                          width="4.8"
                          height="4.8"
                          fill="#facc15"
                        />
                      )
                    )}
                    <circle cx={toRadar(NPC_POS.x)} cy={toRadar(NPC_POS.z)} r="3.1" fill="#34d399" />
                    <circle
                      cx={toRadar(FRIEND_POS.x)}
                      cy={toRadar(FRIEND_POS.z)}
                      r="3.4"
                      fill="#fb7185"
                      stroke="#fff1f2"
                      strokeWidth="1"
                    />
                    <polygon
                      points={`${toRadar(TRADITIONAL_HOUSE_POS.x)},${toRadar(TRADITIONAL_HOUSE_POS.z) - 4.4} ${toRadar(TRADITIONAL_HOUSE_POS.x) + 4},${toRadar(TRADITIONAL_HOUSE_POS.z)} ${toRadar(TRADITIONAL_HOUSE_POS.x)},${toRadar(TRADITIONAL_HOUSE_POS.z) + 4.4} ${toRadar(TRADITIONAL_HOUSE_POS.x) - 4},${toRadar(TRADITIONAL_HOUSE_POS.z)}`}
                      fill={houseVisited ? '#10b981' : '#f59e0b'}
                      stroke="#ffffff"
                      strokeWidth="1.1"
                    />
                    <polygon
                      points={`${toRadar(ICONIC_LANDMARK_POS.x)},${toRadar(ICONIC_LANDMARK_POS.z) - 4.4} ${toRadar(ICONIC_LANDMARK_POS.x) + 4},${toRadar(ICONIC_LANDMARK_POS.z)} ${toRadar(ICONIC_LANDMARK_POS.x)},${toRadar(ICONIC_LANDMARK_POS.z) + 4.4} ${toRadar(ICONIC_LANDMARK_POS.x) - 4},${toRadar(ICONIC_LANDMARK_POS.z)}`}
                      fill={iconicVisited ? '#10b981' : '#38bdf8'}
                      stroke="#ffffff"
                      strokeWidth="1.1"
                    />
                    <rect
                      x={toRadar(LORE_TABLET_POS.x) - 2.6}
                      y={toRadar(LORE_TABLET_POS.z) - 2.6}
                      width="5.2"
                      height="5.2"
                      fill={tabletFound ? '#6366f1' : '#a855f7'}
                      stroke="#f8fafc"
                      strokeWidth="0.9"
                    />
                    {radar.mobs.map((m) =>
                      m.defeated ? null : (
                        <circle
                          key={m.id}
                          cx={toRadar(m.x)}
                          cy={toRadar(m.z)}
                          r={m.chasing ? 3.5 : 2.5}
                          fill={m.chasing ? '#ef4444' : '#fb923c'}
                        />
                      )
                    )}
                    <circle
                      cx={toRadar(BOSS_POS.x)}
                      cy={toRadar(BOSS_POS.z)}
                      r="5.0"
                      fill="#dc2626"
                      stroke="#fef08a"
                      strokeWidth="1.4"
                    />
                    <circle cx={toRadar(radar.px)} cy={toRadar(radar.pz)} r="3.6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
                  </svg>
                </div>
                <div className="mt-1.5 flex w-[112px] items-center justify-between font-mono text-sm text-slate-200 tabular-nums">
                  <span className="font-bold text-amber-300">S{String(level.level).padStart(2, '0')}</span>
                  <span className="text-sky-300">+{totalAtkBuff}%</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* UNIFIED BOTTOM CONSOLE: Field Skirmish Combat OR Analog Joystick (Left) + Action Controls (Right) */}
      {skirmish ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-10 top-[6.75rem] z-30 flex items-end justify-center sm:bottom-11 sm:top-[8rem]">
          <div className="jrpg-frame-crimson pointer-events-auto max-h-full w-[min(900px,95vw)] overflow-y-auto p-3.5 shadow-2xl sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-sm font-bold uppercase tracking-wider text-orange-300">
                PERTARUNGAN LAPANGAN · {skirmish.template.category} · {skirmish.question.topic}
              </div>
              <h3 className="mt-0.5 font-display text-lg font-extrabold text-white">
                {skirmish.template.name}{' '}
                <span className="font-mono text-sm font-semibold text-amber-300 tabular-nums">
                  [+{skirmish.rewardCoins} Koin · +{skirmish.template.atkBuff}% ATK]
                </span>
                {skirmish.maxHits > 1 && (
                  <span className="ml-2 inline-block rounded border border-rose-400/70 bg-rose-950/80 px-2 py-0.5 font-mono text-xs font-bold text-rose-200">
                    Musuh Kuat · Nyawa {skirmish.remainingHits}/{skirmish.maxHits}
                  </span>
                )}
              </h3>
              {skirmish.phaseNote && skirmish.result === null && (
                <div className="mt-1 text-xs font-bold text-amber-200">{skirmish.phaseNote}</div>
              )}
            </div>
            {skirmish.result === null && (
              <button
                type="button"
                onClick={handleDismissWrongOrFlee}
                className="jrpg-btn-steel inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 text-sm font-semibold uppercase tracking-wide"
              >
                <Wind className="h-4 w-4" />
                <span>Kabur</span>
              </button>
            )}
          </div>

          <div className="jrpg-gold-rule my-2.5" />

          {/* Enemy Voiced Taunt + Emotional Reaction & Voice Stance Bar */}
          <div className="mb-2.5 border border-orange-400/35 bg-[#120A12]/80 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-sm text-orange-100">
                <span className="font-mono font-bold uppercase text-orange-300">
                  {skirmish.enemyMoodLabel}:
                </span>{' '}
                “{skirmish.tauntLine}”
                <DevVoiceSourceBadge />
              </div>
              <button
                type="button"
                onClick={() =>
                  voiceEngine.speak(skirmish.tauntLine, {
                    speakerId: skirmish.template.name,
                    role: 'enemy',
                    gender: getHantuSuara(skirmish.template.name)?.gender ?? 'male',
                    emotion: 'angry',
                    audioId:
                      skirmish.usedStance?.enemyReactionAudioId ??
                      getMobEncounterTauntAudioId(skirmish.template.category, skirmish.template.name),
                    browserFallback: skirmish.template.category === 'Hantu Nusantara',
                    stageLevel: level.level,
                  })
                }
                className="jrpg-btn-steel inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-1.5 px-3 py-2 font-mono text-sm font-bold"
              >
                <Volume2 className="h-4 w-4" />
                <span>Dengar</span>
              </button>
            </div>

            {skirmish.result === null && !skirmish.usedStance && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {getFieldEnemyEmotionalStances(skirmish.template.name).map((stance) => (
                  <button
                    key={stance.id}
                    type="button"
                    onClick={() => handleSelectSkirmishStance(stance)}
                    className="inline-flex min-h-[44px] items-center border border-amber-400/45 bg-[#321E71]/85 px-3 py-2 text-sm font-bold text-amber-200 transition-colors hover:border-amber-300 hover:bg-amber-500/25"
                  >
                    {stance.label} · <span className="ml-1 text-slate-300">{stance.emotionTag}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleSkirmishMicStance}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 border px-3 py-2 font-mono text-sm font-bold transition-colors ${
                    skirmishListening
                      ? 'border-rose-400 bg-rose-600 text-white'
                      : 'border-sky-400/50 bg-sky-950/75 text-sky-200 hover:border-sky-300'
                  }`}
                >
                  {skirmishListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  <span>{skirmishListening ? 'Stop' : 'Bicara'}</span>
                </button>
              </div>
            )}

            {skirmishListening && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-400 bg-rose-950/90 px-3 py-2 text-sm font-bold text-rose-100">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400 animate-ping" />
                  Mikrofon Menyala · Silakan berbicara (rekaman tidak disimpan)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    voiceEngine.stopListening();
                    setSkirmishListening(false);
                  }}
                  className="min-h-[44px] rounded bg-rose-700 px-3 py-1.5 text-sm font-extrabold text-white hover:bg-rose-600"
                >
                  Matikan
                </button>
              </div>
            )}
            {skirmish.usedStance && (
              <div className="mt-1.5 font-mono text-sm font-semibold text-emerald-300">
                Efek Emosi Aktif ({skirmish.usedStance.label}): {skirmish.usedStance.effectSummary}
              </div>
            )}
            {skirmishMicNote && !skirmish.usedStance && (
              <div className="mt-1.5 text-sm text-sky-200">{skirmishMicNote}</div>
            )}
          </div>

          {/* Crisp High-Contrast Translucent Parchment Question Panel (>= 16px on all viewports) */}
          <div className="bg-[#F4EFE4]/92 px-4 py-3 text-base font-bold leading-relaxed text-[#0E1726] [text-shadow:none] sm:text-lg">
            {skirmish.question.question}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {skirmish.question.options.map((opt, idx) => {
              const letters = ['A', 'B', 'C', 'D'];
              const isSelected = skirmish.answeredIndex === idx;
              const isRight = idx === skirmish.question.correctIndex;
              const isAdminHint =
                skirmish.result === null && Boolean(adminTestFlags?.showCorrectAnswer) && isRight;
              let btnStyle = isAdminHint
                ? 'border-emerald-400 bg-emerald-950/75 text-emerald-100 hover:bg-emerald-900/80'
                : 'border-white/20 bg-[#240E65]/70 text-slate-100 hover:border-amber-400 hover:bg-[#321689]/84';
              if (skirmish.result !== null) {
                if (isRight) {
                  btnStyle = 'border-emerald-400 bg-emerald-900/75 text-white';
                } else if (isSelected) {
                  btnStyle = 'border-red-400 bg-red-900/75 text-red-100';
                } else {
                  btnStyle = 'border-white/10 bg-[#200D59]/60 text-slate-400';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={skirmish.result !== null}
                  onClick={() => handleSkirmishAnswer(idx)}
                  className={`flex min-h-[44px] items-center gap-3 border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors sm:text-base ${btnStyle}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-amber-400/55 bg-[#1D0C4F]/75 font-mono text-sm font-bold text-amber-300">
                    {letters[idx]}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {isAdminHint && (
                    <span className="shrink-0 rounded border border-emerald-400/50 bg-emerald-500/25 px-1.5 py-0.5 font-mono text-[11px] font-bold text-emerald-200">
                      Benar
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {skirmish.result === 'correct' && (
            <div className="mt-3 flex items-center gap-2 border border-emerald-400/50 bg-emerald-950/80 px-3.5 py-2.5 text-sm text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <span>
                {skirmish.phaseNote
                  ? `${skirmish.phaseNote} (${skirmish.question.explanation})`
                  : `Tepat! ${skirmish.template.name} berhasil dilumpuhkan. (${skirmish.question.explanation})`}
              </span>
            </div>
          )}

          {skirmish.result === 'wrong' && (() => {
            const guidance = buildWrongAnswerGuidance(skirmish.question, level.level);
            const shownDmg =
              skirmish.usedStance?.id === 'empati' ? skirmish.wrongHpLossEmpati : skirmish.wrongHpLoss;
            return (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border border-amber-400/50 bg-[#1B1320]/90 px-3.5 py-3 text-sm text-slate-100">
                <div className="flex flex-1 items-start gap-2.5">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                  <div className="space-y-1.5">
                    <div>
                      Terkena serangan balik{' '}
                      <strong className="font-mono text-red-300">
                        -{shownDmg} HP
                      </strong>
                      ! <span className="font-bold text-amber-200">{guidance.gentleIntro}</span>
                    </div>
                    {skirmish.phaseNote && (
                      <p className="rounded border border-sky-400/40 bg-sky-950/60 px-2.5 py-1.5 font-semibold text-sky-100">
                        {skirmish.phaseNote}
                      </p>
                    )}
                    <p className="text-slate-100">{guidance.explanation}</p>
                    <p className="font-semibold text-emerald-300">
                      Jawaban tepat: {guidance.correctAnswer}
                    </p>
                    <div className="border-l-2 border-amber-400/80 bg-amber-950/35 px-3 py-1.5 text-amber-100">
                      <strong className="text-amber-300">Contoh singkat:</strong> {guidance.shortExample}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDismissWrongOrFlee}
                  className="jrpg-btn-gold inline-flex min-h-[44px] items-center px-4 py-2 text-sm font-extrabold uppercase tracking-wide whitespace-nowrap"
                >
                  Lanjut Jelajah
                </button>
              </div>
            );
          })()}
          </div>
        </div>
      ) : activeConversation || liveCultureOpen ? null : (
        <>
          {/* BOTTOM-LEFT: Touch & Pointer Analog Joystick */}
          <div className="absolute bottom-[4.75rem] left-3 lg:bottom-12 z-20 flex flex-col items-center gap-1 sm:left-4">
            <div
              ref={joystickBaseRef}
              role="slider"
              aria-label="Stik analog gerak"
              aria-valuetext={`${Math.round(joystickKnob.x)}, ${Math.round(joystickKnob.y)}`}
              tabIndex={0}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // Beberapa browser HP menolak capture untuk pointer yang sudah tidak aktif; stik tetap jalan.
                }
                joystickPointerIdRef.current = e.pointerId;
                updateJoystickFromClient(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (joystickPointerIdRef.current !== e.pointerId) return;
                e.stopPropagation();
                updateJoystickFromClient(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                if (joystickPointerIdRef.current !== e.pointerId) return;
                e.stopPropagation();
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                resetJoystick();
              }}
              onPointerCancel={(e) => {
                if (joystickPointerIdRef.current !== e.pointerId) return;
                resetJoystick();
              }}
              onLostPointerCapture={(e) => {
                if (joystickPointerIdRef.current !== e.pointerId) return;
                resetJoystick();
              }}
              className="relative flex h-[104px] w-[104px] touch-none select-none items-center justify-center rounded-full border-2 border-amber-400/55 bg-[#220D5E]/70 shadow-2xl"
            >
              <div className="pointer-events-none h-14 w-14 rounded-full border border-white/15 bg-white/5" />
              <div
                style={{
                  transform: `translate3d(${joystickKnob.x}px, ${joystickKnob.y}px, 0)`,
                }}
                className={`pointer-events-none absolute flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-lg transition-colors ${
                  joystickKnob.active
                    ? 'border-amber-200 bg-amber-400/90 text-slate-950'
                    : 'border-amber-300/75 bg-[#2F1383]/90 text-amber-200'
                }`}
              >
                <span className="h-3 w-3 rounded-full bg-current opacity-80" />
              </div>
            </div>
          </div>

          {/* BOTTOM-RIGHT: Contextual Action Button (Ngobrol / Lompat / Lari) */}
          <div className="absolute bottom-[4.75rem] right-3 lg:bottom-12 z-20 flex flex-col items-end gap-2 sm:right-4">
            {liveCultureScene && nearLiveGuide && (
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  openLiveCultureScene(nearLiveGuideSection);
                }}
                className="jrpg-btn-gold inline-flex min-h-[48px] min-w-[116px] items-center justify-center gap-2 border-2 border-amber-200 px-4 py-2.5 text-base font-extrabold shadow-2xl transition-transform active:scale-95"
              >
                {nearLiveGuideSection === 'situs' ? (
                  <Landmark className="h-5 w-5" />
                ) : (
                  <Home className="h-5 w-5" />
                )}
                <span>{nearLiveGuideSection === 'situs' ? 'Situs Ikonik' : 'Ngobrol'}</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSprint}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
                  isSprintingUI ? 'jrpg-btn-gold' : 'jrpg-btn-steel border border-white/20'
                }`}
              >
                <Footprints className="h-4 w-4" />
                <span>{isSprintingUI ? 'Lari ON' : 'Lari'}</span>
              </button>

              <button
                type="button"
                onClick={triggerJump}
                className="jrpg-btn-steel inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-sky-400/50 px-3.5 py-2 text-sm font-bold text-sky-100 whitespace-nowrap active:scale-95"
              >
                <ArrowUp className="h-4 w-4 text-sky-300" />
                <span>Lompat</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Ancient Lore Stele Tablet Discovery Overlay */}
      {tabletModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
          onClick={() => setTabletModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-xl border border-indigo-400/55 bg-slate-950/92 p-5 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ScrollText className="h-5 w-5 text-indigo-300" />
                <div>
                  <div className="font-mono text-sm font-bold uppercase tracking-wider text-indigo-300">
                    Prasasti Kuno · +20 Koin
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-amber-300">
                    {stageStory.tabletTitle}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup prasasti"
                onClick={() => setTabletModalOpen(false)}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-slate-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3.5 text-base italic leading-relaxed text-slate-100">
              {stageStory.tabletInscription}
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setTabletModalOpen(false);
                }}
                className="jrpg-btn-gold inline-flex min-h-[44px] items-center px-5 py-2 font-display text-sm font-extrabold uppercase tracking-wider"
              >
                Simpan ke Jurnal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cultural Gate Modal explaining how to unlock Hadapi Bos */}
      {bossGateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => setBossGateModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Gerbang Budaya Hadapi Bos"
        >
          <div
            className="jrpg-frame max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto p-5 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <div className="font-mono text-sm font-bold uppercase tracking-wider text-amber-300">
                    Gerbang Budaya Stage {String(level.level).padStart(2, '0')}
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-white">
                    Kenali Budaya Daerah Dulu, Yuk!
                  </h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup pemberitahuan"
                onClick={() => setBossGateModalOpen(false)}
                className="jrpg-btn-steel flex h-11 w-11 shrink-0 items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-base leading-relaxed text-slate-200">
              Sebelum menantang <strong className="text-white">{level.bossName}</strong>, yuk selesaikan
              minimal <strong>1 kegiatan budaya</strong> di {stageCulture.locationTitle} terlebih dahulu!
              Kamu bisa mengunjungi <strong className="text-amber-300">Rumah Adat</strong> atau membuka{' '}
              <strong className="text-emerald-300">Budaya Daerah</strong>.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              {liveCultureScene && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    setBossGateModalOpen(false);
                    openLiveCultureScene('house');
                  }}
                  className="jrpg-btn-gold inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 font-display text-sm font-extrabold"
                >
                  <Home className="h-4 w-4" />
                  <span>Kunjungi Rumah Adat</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setBossGateModalOpen(false);
                  setCultureModalOpen(true);
                }}
                className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 border border-emerald-400/50 px-4 py-2 text-sm font-bold text-emerald-200"
              >
                <Sparkles className="h-4 w-4" />
                <span>Buka Budaya Daerah</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setBossGateModalOpen(false);
                }}
                className="jrpg-btn-steel inline-flex min-h-[44px] items-center px-4 py-2 text-sm font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cultural Heritage & Local Food Guided Tour Modal */}
      {cultureModalOpen && (
        <CulturalPavilionModal
          profile={profile}
          culture={stageCulture}
          alreadyCompleted={cultureCompleted}
          onCompleteQuiz={handleCompleteCultureChallenge}
          onRecordQuestionOutcome={(q, ok) =>
            onUpdateProfile?.((prev) => recordQuestionOutcome(prev, q, ok, level.level))
          }
          onGreetingPracticed={handleGreetingPracticed}
          onClose={() => setCultureModalOpen(false)}
        />
      )}

      {/* Voiced & Emotional Island Exploration Conversation (3D Friend & Traditional-Attire Regional Mentor) */}
      {activeConversation && (
        <ExplorationDialogueModal
          profile={profile}
          conversation={activeConversation}
          alreadyRewarded={activeConversation.kind === 'friend' ? friendTalked : npcTalked}
          onSelectChoice={handleSelectConversationChoice}
          onClose={() => setActiveConversation(null)}
        />
      )}

      {/* Stage Story Briefing Cutscene Modal */}
      {storyCutsceneOpen && (
        <StoryCutsceneModal
          title={`Stage ${String(level.level).padStart(2, '0')} · ${stageStory.episodeTitle}`}
          subtitle={`${level.name} · ${level.regionName}`}
          lines={stageCutsceneLines}
          profile={profile}
          stageLevel={level.level}
          onComplete={() => {
            markStorySeen(`stage_story_${level.level}`);
            setStoryCutsceneOpen(false);
          }}
        />
      )}

      {/* Stages 1–20 Live 3D Cultural Tour, Sanggar Busana & Warung Nusantara Overlay (Shared WebGL Scene — No Second Canvas!) */}
      {liveCultureOpen && liveCultureScene && (
        <LiveCultureScene
          key={`${liveCultureScene.sceneId}-${liveCultureStartSection}`}
          scene={liveCultureScene}
          site={stageLandmarks.traditionalHouse}
          bodyStyle={profile.customization.bodyStyle}
          alreadyQuizCompleted={liveQuizRewarded}
          initialSection={liveCultureStartSection}
          onVisitedPlace={handleVisitedLivePlace}
          partTapEvent={livePartTap}
          attireInteractionEvent={liveAttireEvent}
          warungInteractionEvent={liveWarungEvent}
          onDirectiveChange={handleLiveCultureDirective}
          onUnlockAndEquipAttire={handleUnlockAndEquipAttire}
          onUnlockCulinaryDish={handleUnlockCulinaryDish}
          onTriggerWrongPartReturn={handleTriggerWrongPartReturn}
          onCompleteQuiz={handleCompleteLiveCultureQuiz}
          onGreetingPracticed={handleGreetingPracticed}
          onOpenAudioSettings={onOpenAudioSettings}
          onBottomPanelHeightChange={handleLiveBottomPanelHeight}
          onExit={handleExitLiveCultureScene}
        />
      )}

      {/* Slim Console Live Event & Control Feed Bar (Hidden during live 3D tour to keep subtitle bar clean) */}
      {!liveCultureOpen && (
        <ConsoleInfoFeed
          position="absolute"
          label={dialogTitle}
          message={`${dialogBody}${totalBonusCoins > 0 ? ` · Loot +${totalBonusCoins} Koin` : ''}${npcTalked ? ' · Mentor Aktif' : ''}`}
          tone={npcTalked ? 'emerald' : 'gold'}
          hints={[
            { key: 'WASD', label: 'Gerak' },
            { key: 'Shift', label: 'Lari' },
            { key: 'Spasi', label: 'Lompat' },
            { key: 'Seret', label: 'Kamera' },
          ]}
        />
      )}
    </div>
  );
};
