import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Backpack,
  BookOpen,
  CheckCircle2,
  Heart,
  Mic,
  MicOff,
  RotateCcw,
  Star,
  Swords,
  Timer,
  Trophy,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  BattleResultPayload,
  ExplorationBonus,
  LevelConfig,
  PlayerInventory,
  PlayerProfile,
  QuestionItem,
} from '../types/game';
import { buildBattleQuestions, getSubjectById } from '../data/curriculum';
import { getHeadgearDamageBonus, getWeaponBonusMultiplier } from '../data/customization';
import {
  COMBAT_SKILLS,
  DEFAULT_INVENTORY,
  getHeroStats,
  type CombatSkill,
} from '../data/itemsAndSkills';
import {
  bindSceneGraphicsQuality,
  createStudioContext,
  scheduleNextFrame,
  setupBiomeAtmosphere,
} from '../three/engine';
import { animateStudent3D, buildStudent3D, setStudentAuraColor } from '../three/buildStudent3D';
import { animateBoss3D, buildBoss3D } from '../three/buildBoss3D';
import { buildIslandBiome3D } from '../three/buildBiome3D';
import { createVfx3DManager, type Vfx3DManager } from '../three/vfx3D';
import { createEmotionBubble3D, type EmotionBubble3D } from '../three/emotionBubble3D';
import { getStageStory } from '../data/story';
import { getRegionCultureQuestions, getStageCulture } from '../data/cultureIndonesia';
import {
  getBossEmotionalStances,
  pickIslandCompanion,
} from '../data/socialEmotions';
import { PlayerStatusHUD } from './PlayerStatusHUD';
import type { AvatarPose } from './StudentAvatar';
import { ConsoleInfoFeed } from './ConsoleInfoFeed';
import { ScreenVfxOverlay, type ScreenVfxEvent, type ScreenVfxKind } from './ScreenVfxOverlay';
import { soundFx } from '../utils/sound';
import {
  inferGenderFromBodyStyle,
  inferGenderFromName,
  matchSpokenChoiceIndex,
  voiceEngine,
  type VoiceEmotionTone,
  type VoiceSpeakerRole,
} from '../utils/voice';
import { resolvePlayerAudioId } from '../data/pemeranSuara';
import { DevVoiceSourceBadge } from './DevVoiceSourceBadge';
import { buildStageExperienceQuestions } from '../data/stageExperienceQuestions';
import {
  buildWrongAnswerGuidance,
  getBattleTimerMode,
  pickReviewQuestionsForStage,
  recordQuestionOutcome,
} from '../utils/learningProgress';
import type { AdminTestFlags } from '../utils/adminRuntime';
import { contentStageOf, getTotalStages } from '../data/stageContent';

interface BossBattle3DProps {
  profile: PlayerProfile;
  level: LevelConfig;
  explorationBonus: ExplorationBonus;
  onBattleFinish: (result: BattleResultPayload) => void;
  onUpdateProfile?: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  onNextLevel: (nextLevelNum: number) => void;
  onReturnToMap: () => void;
  onOpenCustomize: () => void;
  onOpenLeaderboard: () => void;
  isAdminMode?: boolean;
  adminTestFlags?: AdminTestFlags;
}

type BattlePhase = 'SELECT_ACTION' | 'QUIZ_ACTIVE' | 'TURN_FEEDBACK' | 'VICTORY' | 'DEFEAT';
type ActionTab = 'jurus' | 'item' | 'emosi';
type CombatAnimState =
  | 'idle'
  | 'player_dash_hit'
  | 'player_skill_vortex'
  | 'player_skill_meteor'
  | 'player_ultimate'
  | 'player_heal_buff'
  | 'boss_lunge_hit'
  | 'victory'
  | 'defeat';

interface FloatingBanner {
  id: number;
  text: string;
  tone: 'crit' | 'normal' | 'heal' | 'sp' | 'hurt';
}

const HERO_HOME = new THREE.Vector3(-4.4, 0, 1.0);
const BOSS_HOME = new THREE.Vector3(4.6, 0, -0.8);
const _camPosTarget = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _camLookCurrent = new THREE.Vector3();
const _tmpVec = new THREE.Vector3();

const NARRATOR_VOICE = {
  speakerId: 'Tambo Nusantara',
  role: 'narrator' as VoiceSpeakerRole,
  gender: 'female' as const,
  emotion: 'neutral' as VoiceEmotionTone,
};

export const BossBattle3D: React.FC<BossBattle3DProps> = ({
  profile,
  level,
  explorationBonus,
  onBattleFinish,
  onUpdateProfile,
  onNextLevel,
  onReturnToMap,
  onOpenCustomize,
  onOpenLeaderboard,
  isAdminMode = false,
  adminTestFlags,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const topHudRef = useRef<HTMLDivElement | null>(null);
  const bottomPanelRef = useRef<HTMLDivElement | null>(null);
  const topHudPxRef = useRef<number>(88);
  const bottomOccupiedPxRef = useRef<number>(210);
  const timerMode = getBattleTimerMode(profile);
  const isSantaiMode = timerMode === 'santai' || Boolean(adminTestFlags?.noTimeLimit);

  const heroStats = useMemo(
    () => getHeroStats(profile.xp, profile.upgrades, level.level),
    [profile.xp, profile.upgrades, level.level]
  );

  const maxPlayerHp = heroStats.maxHp;
  const maxPlayerSp = heroStats.maxSp;
  const effectiveBossHp = useMemo(() => {
    const bonusPct = Math.max(0, Math.min(30, explorationBonus.bossHpBonusPercent ?? 0));
    return Math.max(level.bossHp, Math.round(level.bossHp * (1 + bonusPct / 100)));
  }, [level.bossHp, explorationBonus.bossHpBonusPercent]);

  const [playerHp, setPlayerHp] = useState(maxPlayerHp);
  const [playerSp, setPlayerSp] = useState(() => Math.min(maxPlayerSp, Math.round(maxPlayerSp * 0.55)));
  const [bossHp, setBossHp] = useState(effectiveBossHp);
  const [bag, setBag] = useState<PlayerInventory>(() => ({
    // Bonus eksplorasi = selisih bersih tas lapangan (bisa negatif kalau ramuan simpanan dipakai di lapangan).
    hp_potion: Math.max(0, (profile.inventory?.hp_potion ?? DEFAULT_INVENTORY.hp_potion) + explorationBonus.bonusPotions),
    sp_elixir: Math.max(
      0,
      (profile.inventory?.sp_elixir ?? DEFAULT_INVENTORY.sp_elixir) + (explorationBonus.bonusSpElixirs ?? 0)
    ),
    exp_scroll: profile.inventory?.exp_scroll ?? DEFAULT_INVENTORY.exp_scroll,
  }));
  const [expBoostActive, setExpBoostActive] = useState(false);

  // Timeout animasi dilacak agar tidak jalan setelah komponen dilepas (keluar di tengah animasi).
  const mountedRef = useRef(true);
  const pendingTimeoutsRef = useRef<Set<number>>(new Set());
  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      pendingTimeoutsRef.current.delete(id);
      if (mountedRef.current) fn();
    }, ms);
    pendingTimeoutsRef.current.add(id);
    return id;
  }, []);

  // Inventori hanya disimpan lewat hasil akhir pertarungan. Kalau pemain keluar di tengah,
  // item yang sudah dipakai tetap dikurangi: inventori = min(simpanan, isi tas sekarang),
  // jadi bonus eksplorasi terpakai lebih dulu dan tidak pernah menambah simpanan.
  const bagRef = useRef(bag);
  bagRef.current = bag;
  const onUpdateProfileRef = useRef(onUpdateProfile);
  onUpdateProfileRef.current = onUpdateProfile;

  useEffect(() => {
    mountedRef.current = true;
    const pending = pendingTimeoutsRef.current;
    return () => {
      mountedRef.current = false;
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
      const current = bagRef.current;
      onUpdateProfileRef.current?.((prev) => {
        const inv = prev.inventory ?? { ...DEFAULT_INVENTORY };
        const next: PlayerInventory = {
          hp_potion: Math.max(0, Math.min(inv.hp_potion, current.hp_potion)),
          sp_elixir: Math.max(0, Math.min(inv.sp_elixir, current.sp_elixir)),
          exp_scroll: Math.max(0, Math.min(inv.exp_scroll, current.exp_scroll)),
        };
        if (
          next.hp_potion === inv.hp_potion &&
          next.sp_elixir === inv.sp_elixir &&
          next.exp_scroll === inv.exp_scroll
        ) {
          return prev;
        }
        return { ...prev, inventory: next };
      });
    };
  }, []);

  const [combo, setCombo] = useState(0);
  const [phase, setPhase] = useState<BattlePhase>('SELECT_ACTION');
  const [actionTab, setActionTab] = useState<ActionTab>('jurus');
  const [activeSkill, setActiveSkill] = useState<CombatSkill>(COMBAT_SKILLS[0]);

  useEffect(() => {
    const updateHudMetrics = () => {
      const container = mountRef.current;
      if (!container) return;
      const cRect = container.getBoundingClientRect();
      if (topHudRef.current) {
        const tRect = topHudRef.current.getBoundingClientRect();
        topHudPxRef.current = Math.max(56, tRect.bottom - cRect.top + 6);
      }
      if (bottomPanelRef.current) {
        const bRect = bottomPanelRef.current.getBoundingClientRect();
        bottomOccupiedPxRef.current = Math.max(96, cRect.bottom - bRect.top + 8);
      }
    };
    updateHudMetrics();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateHudMetrics) : null;
    if (ro) {
      if (mountRef.current) ro.observe(mountRef.current);
      if (topHudRef.current) ro.observe(topHudRef.current);
      if (bottomPanelRef.current) ro.observe(bottomPanelRef.current);
    }
    window.addEventListener('resize', updateHudMetrics);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateHudMetrics);
    };
  }, [phase, actionTab]);

  const stageCulture = useMemo(() => getStageCulture(level.level), [level.level]);
  const companion = useMemo(
    () => pickIslandCompanion(profile.tier, profile.customization.bodyStyle, level.level),
    [profile.tier, profile.customization.bodyStyle, level.level]
  );
  const bossStances = useMemo(
    () => getBossEmotionalStances(level.bossName, profile.name, companion.meta.name, level.level),
    [level.bossName, level.level, profile.name, companion.meta.name]
  );

  const [turnEmotionBuff, setTurnEmotionBuff] = useState<'none' | 'berani' | 'empati'>('none');
  const [friendCheerUsed, setFriendCheerUsed] = useState(false);
  const [emotionUsedThisTurn, setEmotionUsedThisTurn] = useState(false);
  const [bossListening, setBossListening] = useState(false);
  const [bossMicNote, setBossMicNote] = useState('');
  const [heroHudPose, setHeroHudPose] = useState<AvatarPose>('idle');

  const buildStageDeck = useCallback((): QuestionItem[] => {
    const base = buildBattleQuestions(profile.grade, profile.subject, level.difficulty, 14);
    const stageExperience = buildStageExperienceQuestions(level.level, profile);
    const cult = getRegionCultureQuestions(level.regionId, level.level);
    const combinedStageCulture = [...stageExperience, ...cult];
    const reviewItems = pickReviewQuestionsForStage(profile, level.level, 3).map((r) => r.question);
    const seenIds = new Set<string>();
    const merged: QuestionItem[] = [];

    const pushUnique = (q?: QuestionItem) => {
      if (!q || seenIds.has(q.id)) return false;
      seenIds.add(q.id);
      merged.push(q);
      return true;
    };

    let ri = 0;
    let ci = 0;
    // Surface 1 review question early if player had prior mistakes
    if (ri < reviewItems.length) {
      pushUnique(reviewItems[ri++]);
    }

    for (let i = 0; i < base.length; i++) {
      pushUnique(base[i]);
      if ((i === 0 || i === 2 || i === 4 || i === 6 || i === 8) && ci < combinedStageCulture.length) {
        while (ci < combinedStageCulture.length && !pushUnique(combinedStageCulture[ci])) {
          ci += 1;
        }
        ci += 1;
      }
      if ((i === 3 || i === 7) && ri < reviewItems.length) {
        pushUnique(reviewItems[ri++]);
      }
    }
    return merged.length > 0 ? merged : base;
  }, [profile, level.difficulty, level.regionId, level.level]);

  // Interleave curriculum questions + stage-experience questions + wrong-answer review items
  const [questions, setQuestions] = useState<QuestionItem[]>(() => buildStageDeck());
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(22);
  const [maxTimeForTurn, setMaxTimeForTurn] = useState(22);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [battleScore, setBattleScore] = useState(0);
  const [finalResult, setFinalResult] = useState<BattleResultPayload | null>(null);

  const [floatingBanner, setFloatingBanner] = useState<FloatingBanner | null>(null);
  const [screenVfx, setScreenVfx] = useState<ScreenVfxEvent | null>(null);
  const [turnHeadline, setTurnHeadline] = useState<string>(level.bossQuoteStart);
  const [turnHeadlineAudioId, setTurnHeadlineAudioId] = useState<string>(
    `stage${String(level.level).padStart(2, '0')}/s${String(level.level).padStart(2, '0')}_boss_mulai`
  );
  // Siapa yang mengucapkan headline saat tombol "Suara" ditekan (bos, sahabat, atau narator).
  const [headlineVoice, setHeadlineVoice] = useState<{
    speakerId: string;
    role: VoiceSpeakerRole;
    gender: 'male' | 'female';
    emotion: VoiceEmotionTone;
  } | null>(null);
  const [turnDetail, setTurnDetail] = useState<string>('');
  const [lastWasCorrect, setLastWasCorrect] = useState<boolean>(true);
  const [hoverFeed, setHoverFeed] = useState<{
    label: string;
    text: string;
    tone?: 'gold' | 'emerald' | 'sky';
  } | null>(null);

  // Shared 3D animation & VFX refs
  const animStateRef = useRef<CombatAnimState>('idle');
  const animTimerRef = useRef<number>(0);
  const vfxColorRef = useRef<number>(0x38bdf8);
  const phaseRef = useRef<BattlePhase>('SELECT_ACTION');
  const bossEnragedRef = useRef<boolean>(false);
  const enrageAnnouncedRef = useRef<boolean>(false);
  const vfx3dRef = useRef<Vfx3DManager | null>(null);
  const heroBubbleRef = useRef<EmotionBubble3D | null>(null);
  const bossBubbleRef = useRef<EmotionBubble3D | null>(null);

  const triggerScreenVfx = useCallback(
    (kind: ScreenVfxKind, title?: string, subtitle?: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setScreenVfx({ id, kind, title, subtitle });
      const duration = kind === 'boss_victory' ? 2200 : 1050;
      later(() => {
        setScreenVfx((cur) => (cur?.id === id ? null : cur));
      }, duration);
    },
    [later]
  );

  const subjectInfo = getSubjectById(profile.subject);
  const stageStory = useMemo(() => getStageStory(level.level), [level.level]);
  const currentQuestion = questions[qIndex % Math.max(1, questions.length)];
  const bossEnraged = bossHp > 0 && bossHp <= effectiveBossHp * 0.35;

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const heroGender = useMemo(
    () => inferGenderFromBodyStyle(profile.customization.bodyStyle),
    [profile.customization.bodyStyle]
  );
  const companionGender = useMemo(
    () => inferGenderFromBodyStyle(companion.meta.bodyStyle),
    [companion.meta.bodyStyle]
  );
  const bossGender = useMemo(() => inferGenderFromName(level.bossName), [level.bossName]);

  useEffect(() => {
    bossEnragedRef.current = bossEnraged;
    if (bossEnraged && !enrageAnnouncedRef.current) {
      enrageAnnouncedRef.current = true;
      bossBubbleRef.current?.show('fierce', 'Murka!', 4.5);
      soundFx.emotionStinger('angry');
      const stTag = String(level.level).padStart(2, '0');
      const murkaId = `stage${stTag}/s${stTag}_boss_murka`;
      setTurnHeadlineAudioId(murkaId);
      setHeadlineVoice(null);
      voiceEngine.speak(
        `Tidak mungkin! ${level.bossName} tidak akan kalah begitu saja! Rasakan kekuatan penuhku!`,
        {
          speakerId: level.bossName,
          role: 'boss',
          gender: bossGender,
          emotion: 'angry',
          audioId: murkaId,
          stageLevel: level.level,
        }
      );
    }
  }, [bossEnraged, level.bossName, level.level, bossGender]);

  // Stage-scoped audio loading + Boss opening taunt aloud on battle entry (independent of any previous scene!)
  useEffect(() => {
    let cancelled = false;
    const stTag = String(level.level).padStart(2, '0');
    const startId = `stage${stTag}/s${stTag}_boss_mulai`;
    setTurnHeadlineAudioId(startId);
    let timerId: number | null = null;
    void voiceEngine.prepareStage(level.level).finally(() => {
      if (cancelled) return;
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        voiceEngine.speak(level.bossQuoteStart, {
          speakerId: level.bossName,
          role: 'boss',
          gender: bossGender,
          emotion: 'angry',
          audioId: startId,
          stageLevel: level.level,
        });
      }, 350);
    });
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
      voiceEngine.stopSpeaking();
      voiceEngine.stopListening();
    };
  }, [level.bossQuoteStart, level.bossName, level.level, bossGender]);

  const weaponMult = getWeaponBonusMultiplier(profile.customization.weapon);
  const headgearMult = getHeadgearDamageBonus(profile.customization.headgear);
  const heroLvlAtkMult = 1 + heroStats.atkBonusPercent / 100;
  const explorationAtkMult = 1 + explorationBonus.atkBuffPercent / 100;
  const critWindowSeconds = profile.customization.headgear === 'smart_glasses' ? 10 : 8;
  const spBonusOnHit = profile.customization.headgear === 'explorer_headphones' ? 6 : 0;

  // ================= MOUNT 3D CINEMATIC TURN-BASED BATTLE ARENA =================
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const ctx = createStudioContext(container, 46, 0.2, 240);
    const { sunLight } = setupBiomeAtmosphere(ctx.scene, level.arcId, 20, undefined, contentStageOf(level.level));

    const {
      oceanMesh,
      floatingProps,
      decorativeProps,
      rotatingProps = [],
      flickerFlames = [],
    } = buildIslandBiome3D(
      ctx.scene,
      ctx.renderer,
      level.arcId,
      'battle',
      ctx.isWebGpu,
      contentStageOf(level.level)
    );
    const unbindQuality = bindSceneGraphicsQuality(ctx, sunLight, decorativeProps);

    const arenaCircle = new THREE.Mesh(
      new THREE.RingGeometry(6.8, 7.15, 48),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.38,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    arenaCircle.rotation.x = -Math.PI / 2;
    arenaCircle.position.y = 0.03;
    ctx.scene.add(arenaCircle);

    const heroRig = buildStudent3D(profile.tier, profile.customization);
    heroRig.group.position.copy(HERO_HOME);
    heroRig.group.lookAt(BOSS_HOME.x, 0, BOSS_HOME.z);
    ctx.scene.add(heroRig.group);

    const bossRig = buildBoss3D(level.bossArchetype, level.bossPrimaryColor, level.bossAccentColor);
    bossRig.group.position.copy(BOSS_HOME);
    bossRig.group.lookAt(HERO_HOME.x, 0, HERO_HOME.z);
    ctx.scene.add(bossRig.group);

    // 3D VFX Meshes for all 6 Jurus + Heal/SP Buff
    const slashMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
    const slashArc = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 10, 28, Math.PI * 0.9), slashMat);
    slashArc.position.set(BOSS_HOME.x, 2.0, BOSS_HOME.z);
    slashArc.visible = false;
    ctx.scene.add(slashArc);

    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.88 });
    const ultimateBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.95, 11, 16), beamMat);
    ultimateBeam.rotation.z = Math.PI / 2;
    ultimateBeam.position.set(0.2, 2.1, 0);
    ultimateBeam.visible = false;
    ctx.scene.add(ultimateBeam);

    const shockMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.9 });
    const shockwave = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.16, 10, 32), shockMat);
    shockwave.rotation.x = Math.PI / 2;
    shockwave.position.set(BOSS_HOME.x, 0.5, BOSS_HOME.z);
    shockwave.visible = false;
    ctx.scene.add(shockwave);

    // Vortex Tornado Rings (Jurus Pusaran Nusantara)
    const vortexGroup = new THREE.Group();
    const vortexMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.82 });
    for (let i = 0; i < 4; i++) {
      const vr = new THREE.Mesh(new THREE.TorusGeometry(1.1 + i * 0.48, 0.12, 8, 28), vortexMat);
      vr.rotation.x = Math.PI / 2;
      vr.position.y = 0.6 + i * 0.95;
      vortexGroup.add(vr);
    }
    vortexGroup.position.copy(BOSS_HOME);
    vortexGroup.visible = false;
    ctx.scene.add(vortexGroup);

    // Meteor Spheres (Jurus Hujan Meteor)
    const meteorGroup = new THREE.Group();
    const meteorMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    const meteors: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 1), meteorMat);
      meteorGroup.add(m);
      meteors.push(m);
    }
    meteorGroup.visible = false;
    ctx.scene.add(meteorGroup);

    // Pooled 3D Elemental VFX + Boss Victory Heaven-Beam Engine
    const vfx3d = createVfx3DManager(ctx.scene);
    vfx3dRef.current = vfx3d;

    // 3D Floating Emotion Bubbles over Hero and Boss
    const heroBubble = createEmotionBubble3D(2.35);
    heroRig.group.add(heroBubble.sprite);
    heroBubbleRef.current = heroBubble;

    const bossBubble = createEmotionBubble3D(2.75);
    bossRig.group.add(bossBubble.sprite);
    bossBubble.show('fierce', 'Siap Bertarung!', 4.2);
    bossBubbleRef.current = bossBubble;

    const initW = Math.max(container.clientWidth, 320);
    const initH = Math.max(container.clientHeight, 300);
    const initAspect = initW / initH;
    const initHalfTan = Math.tan(THREE.MathUtils.degToRad(ctx.camera.fov * 0.5));
    const initZ =
      initAspect < 1.15
        ? Math.min(39, Math.max(13.4, 7.3 / Math.max(0.14, initHalfTan * initAspect)))
        : 13.5;
    ctx.camera.position.set(initAspect < 1.0 ? 0.1 : -1.5, initAspect < 1.0 ? 6.6 : 5.2, initZ);
    _camLookCurrent.set(0.1, 1.85, 0.1);

    const clock = new THREE.Clock();
    let battleViewOffsetSmoothed = THREE.MathUtils.clamp(
      (bottomOccupiedPxRef.current - topHudPxRef.current) * 0.5,
      0,
      initH * 0.38
    );
    let disposed = false;
    let handleId = 0;
    let handleIsTimeout = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.06);
      const elapsed = clock.getElapsedTime();

      const anim = animStateRef.current;
      animTimerRef.current += delta;
      const t = animTimerRef.current;

      slashArc.visible = false;
      ultimateBeam.visible = false;
      shockwave.visible = false;
      vortexGroup.visible = false;
      meteorGroup.visible = false;
      bossRig.flashMaterials.forEach((m) => m.emissive.setHex(0x000000));

      if (anim === 'player_dash_hit') {
        const progress = Math.min(1, t / 0.85);
        if (progress < 0.45) {
          const p = progress / 0.45;
          _tmpVec.set(2.1, 0, -0.2);
          heroRig.group.position.lerpVectors(HERO_HOME, _tmpVec, p);
          animateStudent3D(heroRig, elapsed, 'run', 1.45);
          animateBoss3D(bossRig, elapsed, bossEnragedRef.current ? 'enraged' : 'idle');
        } else {
          animateStudent3D(heroRig, elapsed, 'attack');
          animateBoss3D(bossRig, elapsed, 'hurt');
          slashMat.color.setHex(vfxColorRef.current);
          slashArc.visible = true;
          slashArc.rotation.z = (progress - 0.45) * 7;
          slashArc.scale.setScalar(0.85 + (progress - 0.45) * 1.5);
          shockwave.visible = true;
          shockwave.position.set(BOSS_HOME.x, 0.45, BOSS_HOME.z);
          shockMat.color.setHex(vfxColorRef.current);
          shockwave.scale.setScalar(1 + (progress - 0.45) * 4.8);
          bossRig.flashMaterials.forEach((m) => m.emissive.setHex(vfxColorRef.current));
        }
        _camPosTarget.set(2.5, 4.4, 9.2);
        _camLookTarget.set(3.2, 2.0, -0.5);
      } else if (anim === 'player_skill_vortex') {
        const progress = Math.min(1, t / 1.05);
        heroRig.group.position.copy(HERO_HOME);
        setStudentAuraColor(heroRig, vfxColorRef.current);
        animateStudent3D(heroRig, elapsed, 'skill');
        vortexGroup.visible = true;
        vortexMat.color.setHex(vfxColorRef.current);
        vortexGroup.rotation.y = elapsed * 11;
        vortexGroup.scale.setScalar(0.5 + Math.sin(progress * Math.PI) * 1.15);
        if (progress > 0.25) {
          animateBoss3D(bossRig, elapsed, 'hurt');
          bossRig.flashMaterials.forEach((m) => m.emissive.setHex(vfxColorRef.current));
        } else {
          animateBoss3D(bossRig, elapsed, bossEnragedRef.current ? 'enraged' : 'idle');
        }
        _camPosTarget.set(0.5, 5.2, 11.2);
        _camLookTarget.set(3.0, 2.2, -0.5);
      } else if (anim === 'player_skill_meteor') {
        const progress = Math.min(1, t / 1.1);
        heroRig.group.position.copy(HERO_HOME);
        setStudentAuraColor(heroRig, vfxColorRef.current);
        animateStudent3D(heroRig, elapsed, 'skill');
        meteorGroup.visible = true;
        meteorMat.color.setHex(vfxColorRef.current);
        meteors.forEach((m, idx) => {
          const mp = Math.min(1, Math.max(0, progress * 1.4 - idx * 0.12));
          m.position.set(
            BOSS_HOME.x + Math.cos(idx * 1.5) * 1.8 * (1 - mp),
            11 - mp * 9.8,
            BOSS_HOME.z + Math.sin(idx * 1.5) * 1.8 * (1 - mp)
          );
          m.rotation.set(elapsed * 5, elapsed * 4, 0);
        });
        if (progress > 0.35) {
          shockwave.visible = true;
          shockwave.position.set(BOSS_HOME.x, 0.5, BOSS_HOME.z);
          shockMat.color.setHex(vfxColorRef.current);
          shockwave.scale.setScalar(1 + (progress - 0.35) * 6.0);
          animateBoss3D(bossRig, elapsed, 'hurt');
          bossRig.flashMaterials.forEach((m) => m.emissive.setHex(vfxColorRef.current));
        } else {
          animateBoss3D(bossRig, elapsed, bossEnragedRef.current ? 'enraged' : 'idle');
        }
        _camPosTarget.set(-1.0, 6.2, 12.2);
        _camLookTarget.set(3.6, 2.2, -0.5);
      } else if (anim === 'player_ultimate') {
        const progress = Math.min(1, t / 1.2);
        heroRig.group.position.copy(HERO_HOME);
        setStudentAuraColor(heroRig, 0xfacc15);
        animateStudent3D(heroRig, elapsed, 'ultimate');
        if (progress > 0.28) {
          ultimateBeam.visible = true;
          const beamScale = 1 + Math.sin(elapsed * 28) * 0.24;
          ultimateBeam.scale.set(beamScale, 1, beamScale);
          shockwave.visible = true;
          shockwave.position.set(BOSS_HOME.x, 1.4, BOSS_HOME.z);
          shockMat.color.setHex(0xfacc15);
          shockwave.scale.setScalar(1 + (progress - 0.28) * 6.8);
          animateBoss3D(bossRig, elapsed, 'hurt');
          bossRig.flashMaterials.forEach((m) => m.emissive.setHex(0xf59e0b));
        } else {
          animateBoss3D(bossRig, elapsed, bossEnragedRef.current ? 'enraged' : 'idle');
        }
        _camPosTarget.set(-2.5 + progress * 6, 4.8, 10.5);
        _camLookTarget.set(1.2, 2.2, 0);
      } else if (anim === 'player_heal_buff') {
        heroRig.group.position.copy(HERO_HOME);
        setStudentAuraColor(heroRig, vfxColorRef.current);
        animateStudent3D(heroRig, elapsed, 'heal');
        animateBoss3D(bossRig, elapsed, bossEnragedRef.current ? 'enraged' : 'idle');
        _camPosTarget.set(-5.6, 3.8, 7.6);
        _camLookTarget.set(HERO_HOME.x, 1.5, HERO_HOME.z);
      } else if (anim === 'boss_lunge_hit') {
        const progress = Math.min(1, t / 0.85);
        if (progress < 0.45) {
          _tmpVec.set(-1.4, 0, 0.6);
          bossRig.group.position.lerpVectors(BOSS_HOME, _tmpVec, progress / 0.45);
          animateBoss3D(bossRig, elapsed, 'attack');
          animateStudent3D(heroRig, elapsed, 'face_surprised');
        } else {
          animateBoss3D(bossRig, elapsed, 'attack');
          animateStudent3D(heroRig, elapsed, 'hurt');
          shockwave.visible = true;
          shockwave.position.set(HERO_HOME.x, 0.5, HERO_HOME.z);
          shockMat.color.setHex(0xef4444);
          shockwave.scale.setScalar(1 + (progress - 0.45) * 4.0);
        }
        _camPosTarget.set(-5.2, 4.2, 9.6);
        _camLookTarget.set(-3.2, 1.6, 0.8);
      } else if (anim === 'victory') {
        heroRig.group.position.x = THREE.MathUtils.damp(heroRig.group.position.x, HERO_HOME.x, 6, delta);
        heroRig.group.position.z = THREE.MathUtils.damp(heroRig.group.position.z, HERO_HOME.z, 6, delta);
        setStudentAuraColor(heroRig, 0xfacc15);
        animateStudent3D(heroRig, elapsed, 'celebrate');
        animateBoss3D(bossRig, elapsed, 'defeated');
        _camPosTarget.set(
          HERO_HOME.x + Math.sin(elapsed * 0.7) * 5.2,
          3.4,
          HERO_HOME.z + Math.cos(elapsed * 0.7) * 5.2
        );
        _camLookTarget.set(HERO_HOME.x, 1.4, HERO_HOME.z);
      } else if (anim === 'defeat') {
        heroRig.group.position.copy(HERO_HOME);
        bossRig.group.position.copy(BOSS_HOME);
        animateStudent3D(heroRig, elapsed, 'face_sad');
        animateBoss3D(bossRig, elapsed, 'idle');
        _camPosTarget.set(0, 5.5, 13.5);
        _camLookTarget.set(0, 1.8, 0);
      } else {
        heroRig.group.position.x = THREE.MathUtils.damp(heroRig.group.position.x, HERO_HOME.x, 7, delta);
        heroRig.group.position.z = THREE.MathUtils.damp(heroRig.group.position.z, HERO_HOME.z, 7, delta);
        bossRig.group.position.x = THREE.MathUtils.damp(bossRig.group.position.x, BOSS_HOME.x, 7, delta);
        bossRig.group.position.z = THREE.MathUtils.damp(bossRig.group.position.z, BOSS_HOME.z, 7, delta);
        animateStudent3D(heroRig, elapsed, 'idle');
        animateBoss3D(bossRig, elapsed, bossEnragedRef.current ? 'enraged' : 'idle');

        const viewW = Math.max(container.clientWidth, 320);
        const viewH = Math.max(container.clientHeight, 300);
        const viewAspect = viewW / viewH;
        const halfTan = Math.tan(THREE.MathUtils.degToRad(ctx.camera.fov * 0.5));
        const neededZ =
          viewAspect < 1.15
            ? Math.min(39, Math.max(13.4, 7.3 / Math.max(0.14, halfTan * viewAspect)))
            : 13.4;

        if (phaseRef.current === 'QUIZ_ACTIVE') {
          if (viewAspect < 1.05) {
            // Portrait / narrow mobile: keep both Hero (-4.4) and Boss (+4.6) clearly visible side-by-side above the quiz panel
            _camPosTarget.set(
              Math.sin(elapsed * 0.25) * 0.5 + 0.1,
              5.4 + Math.max(0, (neededZ - 13.4) * 0.08),
              neededZ
            );
            _camLookTarget.set(0.1, 1.85, 0.1);
          } else {
            _camPosTarget.set(-7.6, 3.8, 5.8);
            _camLookTarget.set(2.2, 2.0, -0.4);
          }
        } else {
          _camPosTarget.set(
            Math.sin(elapsed * 0.35) * (viewAspect < 1.0 ? 0.5 : 1.4) + (viewAspect < 1.0 ? 0.1 : 0),
            5.2 + Math.max(0, (neededZ - 13.4) * 0.08),
            neededZ
          );
          _camLookTarget.set(0.1, 1.85, 0.1);
        }
      }

      ctx.camera.position.x = THREE.MathUtils.damp(ctx.camera.position.x, _camPosTarget.x, 4.8, delta);
      ctx.camera.position.y = THREE.MathUtils.damp(ctx.camera.position.y, _camPosTarget.y, 4.8, delta);
      ctx.camera.position.z = THREE.MathUtils.damp(ctx.camera.position.z, _camPosTarget.z, 4.8, delta);
      _camLookCurrent.x = THREE.MathUtils.damp(_camLookCurrent.x, _camLookTarget.x, 5.5, delta);
      _camLookCurrent.y = THREE.MathUtils.damp(_camLookCurrent.y, _camLookTarget.y, 5.5, delta);
      _camLookCurrent.z = THREE.MathUtils.damp(_camLookCurrent.z, _camLookTarget.z, 5.5, delta);
      ctx.camera.lookAt(_camLookCurrent);

      // Shift frustum vertically so Boss and Player appear centered in the clear gap between top HUD and bottom panel
      const viewW2 = Math.max(container.clientWidth, 320);
      const viewH2 = Math.max(container.clientHeight, 300);
      const desiredBattleOffsetY = THREE.MathUtils.clamp(
        (bottomOccupiedPxRef.current - topHudPxRef.current) * 0.5,
        0,
        viewH2 * 0.38
      );
      battleViewOffsetSmoothed = THREE.MathUtils.damp(
        battleViewOffsetSmoothed,
        desiredBattleOffsetY,
        7,
        delta
      );
      ctx.camera.setViewOffset(viewW2, viewH2, 0, battleViewOffsetSmoothed, viewW2, viewH2);

      const oceanMat = oceanMesh.material as THREE.MeshStandardMaterial;
      if (oceanMat.map) {
        oceanMat.map.offset.x = elapsed * 0.02;
      }
      floatingProps.forEach((p, idx) => {
        p.position.y += Math.sin(elapsed * 2 + idx) * 0.004;
      });
      rotatingProps.forEach((rp) => {
        rp.rotation.y = elapsed * 0.65;
      });
      flickerFlames.forEach((fl, idx) => {
        const s = 0.88 + Math.sin(elapsed * 14 + idx * 2.1) * 0.16;
        fl.scale.set(1, s, 1);
      });
      vfx3d.update(delta, elapsed);
      heroBubble.update(delta, elapsed, 2.85);
      bossBubble.update(delta, elapsed, 4.15);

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
    tick();

    return () => {
      disposed = true;
      unbindQuality();
      window.removeEventListener('resize', onResize);
      if (handleIsTimeout) window.clearTimeout(handleId);
      else window.cancelAnimationFrame(handleId);
      vfx3d.dispose();
      vfx3dRef.current = null;
      heroBubble.dispose();
      bossBubble.dispose();
      heroBubbleRef.current = null;
      bossBubbleRef.current = null;
      heroRig.dispose();
      ctx.dispose();
    };
  }, [level, profile.tier, profile.customization]);

  const showImpactText = useCallback((text: string, tone: FloatingBanner['tone']) => {
    const id = Date.now();
    setFloatingBanner({ id, text, tone });
    later(() => {
      setFloatingBanner((cur) => (cur?.id === id ? null : cur));
    }, 1250);
  }, [later]);

  const explorationCoinsPaidRef = useRef(false);
  const finalizeBattle = useCallback(
    (
      won: boolean,
      finalCorrect: number,
      finalAnswered: number,
      finalScore: number,
      remainingHp: number,
      currentBag: PlayerInventory
    ) => {
      const accuracy = finalAnswered > 0 ? Math.round((finalCorrect / finalAnswered) * 100) : 0;
      let stars: 0 | 1 | 2 | 3 = 0;
      if (won) {
        if (accuracy >= 85 && remainingHp >= maxPlayerHp * 0.45) stars = 3;
        else if (accuracy >= 65) stars = 2;
        else stars = 1;
      }

      const expMult = expBoostActive ? 2 : 1;
      const baseXp = won ? level.rewardXp + stars * 35 : Math.round(level.rewardXp * 0.25);
      const xpEarned = baseXp * expMult;
      // Koin bonus eksplorasi hanya dibayar sekali per masuk arena (bukan tiap "Coba Lagi").
      const fieldCoins = explorationCoinsPaidRef.current ? 0 : explorationBonus.bonusCoins;
      explorationCoinsPaidRef.current = true;
      const coinsEarned = won
        ? level.rewardCoins + fieldCoins + stars * 15
        : Math.round(fieldCoins * 0.5) + 10;
      const scoreEarned = won ? finalScore + level.level * 120 + stars * 150 : Math.round(finalScore * 0.4);

      const payload: BattleResultPayload = {
        levelNumber: level.level,
        won,
        stars,
        scoreEarned,
        coinsEarned,
        xpEarned,
        correctCount: finalCorrect,
        answeredCount: finalAnswered,
        accuracy,
        remainingInventory: currentBag,
      };

      setFinalResult(payload);
      setPhase(won ? 'VICTORY' : 'DEFEAT');
      animStateRef.current = won ? 'victory' : 'defeat';
      animTimerRef.current = 0;
      if (won) {
        soundFx.victory();
        vfx3dRef.current?.startVictoryBeacon(HERO_HOME.x, 0, HERO_HOME.z);
        triggerScreenVfx(
          'boss_victory',
          `BOS ${level.bossName.toUpperCase()} DIKALAHKAN`,
          `+${xpEarned} EXP · +${coinsEarned} KOIN · ${stars}★`
        );
        // Bos mengucapkan kalimat kalahnya, lalu narator membacakan epilog kemenangan.
        const stTagWin = String(level.level).padStart(2, '0');
        const epilogue = getStageStory(level.level).victoryEpilogue;
        window.setTimeout(() => {
          voiceEngine.speakSequence([
            {
              text: level.bossQuoteDefeat,
              options: {
                speakerId: level.bossName,
                role: 'boss',
                gender: inferGenderFromName(level.bossName),
                emotion: 'sad',
                audioId: `stage${stTagWin}/s${stTagWin}_boss_kalah`,
                stageLevel: level.level,
              },
            },
            ...(epilogue
              ? [
                  {
                    text: epilogue,
                    options: {
                      speakerId: 'Tambo Nusantara',
                      role: 'narrator' as const,
                      gender: 'female' as const,
                      emotion: 'warm' as const,
                      stageLevel: level.level,
                    },
                  },
                ]
              : []),
          ]);
        }, 900);
      } else {
        soundFx.defeat();
      }
      onBattleFinish(payload);
    },
    [explorationBonus.bonusCoins, expBoostActive, level, maxPlayerHp, onBattleFinish, triggerScreenVfx]
  );

  // Kunci jawaban: fase baru berganti setelah animasi (~1 dtk). Tanpa kunci, klik dobel / timer habis
  // saat animasi bisa menghitung jawaban dua kali (damage & hadiah dobel).
  const answerLockedRef = useRef(false);

  const resolveAnswer = useCallback(
    (optionIndex: number | null) => {
      if (phase !== 'QUIZ_ACTIVE' || !currentQuestion) return;
      if (answerLockedRef.current) return;
      answerLockedRef.current = true;

      const isCorrect = optionIndex === currentQuestion.correctIndex;
      const elapsedSeconds = maxTimeForTurn - timeLeft;
      const isSpeedCrit = !isSantaiMode && isCorrect && elapsedSeconds <= critWindowSeconds;

      onUpdateProfile?.((prev) => recordQuestionOutcome(prev, currentQuestion, isCorrect, level.level));

      const nextAnswered = answeredCount + 1;
      const nextCorrect = correctCount + (isCorrect ? 1 : 0);
      setAnsweredCount(nextAnswered);
      setCorrectCount(nextCorrect);
      setSelectedOption(optionIndex);
      setLastWasCorrect(isCorrect);

      // Spend SP for the skill chosen
      const spAfterCost = Math.max(0, playerSp - activeSkill.spCost);

      if (isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);

        const baseDamage = 36 + Math.round(level.level * 4.8);
        const speedMult = isSpeedCrit ? 1.3 : 1.0;
        const comboMult = 1 + Math.min(nextCombo - 1, 5) * 0.1;
        const emotionDmgMult = turnEmotionBuff === 'berani' ? 1.15 : 1.0;

        const finalDamage = Math.round(
          baseDamage *
            activeSkill.damageMultiplier *
            speedMult *
            comboMult *
            emotionDmgMult *
            weaponMult *
            headgearMult *
            heroLvlAtkMult *
            explorationAtkMult
        );
        setTurnEmotionBuff('none');
        setEmotionUsedThisTurn(false);
        heroBubbleRef.current?.show('excited', isSpeedCrit ? 'Kritis!' : 'Tepat!', 2.8);
        bossBubbleRef.current?.show('intimidated', `-${finalDamage}!`, 2.6);

        const nextBossHp = Math.max(0, bossHp - finalDamage);
        const nextPlayerHp = Math.min(maxPlayerHp, playerHp + activeSkill.healHp);
        const culturalSpBonus = currentQuestion.isCulturalBonus ? 10 : 0;
        const culturalScoreBonus = currentQuestion.isCulturalBonus ? 50 : 0;
        const nextSp = Math.min(maxPlayerSp, spAfterCost + activeSkill.spGainOnHit + spBonusOnHit + culturalSpBonus);
        const gainedScore =
          Math.round(finalDamage * 2.2 + (isSpeedCrit ? 60 : 25) + nextCombo * 20) + culturalScoreBonus;
        const nextScore = battleScore + gainedScore;

        setBossHp(nextBossHp);
        setPlayerHp(nextPlayerHp);
        setPlayerSp(nextSp);
        setBattleScore(nextScore);

        // Pick 3D VFX animation & elemental burst matching the Jurus!
        vfxColorRef.current = activeSkill.vfxColorHex;
        if (activeSkill.vfxType === 'ultimate') {
          soundFx.ultimateBlast();
          animStateRef.current = 'player_ultimate';
          vfx3dRef.current?.emit('item_gold', BOSS_HOME.x, 0.5, BOSS_HOME.z);
          triggerScreenVfx('item_gold');
          showImpactText(`${activeSkill.name.toUpperCase()}! -${finalDamage}`, 'crit');
        } else if (activeSkill.vfxType === 'vortex') {
          soundFx.criticalHit();
          animStateRef.current = 'player_skill_vortex';
          vfx3dRef.current?.emit('item_atk', BOSS_HOME.x, 0.4, BOSS_HOME.z);
          triggerScreenVfx('item_atk');
          showImpactText(`PUSARAN! -${finalDamage}`, 'crit');
        } else if (activeSkill.vfxType === 'meteor') {
          soundFx.ultimateBlast();
          animStateRef.current = 'player_skill_meteor';
          vfx3dRef.current?.emit('skirmish_win', BOSS_HOME.x, 0.5, BOSS_HOME.z);
          triggerScreenVfx('item_atk');
          showImpactText(`METEOR! -${finalDamage}`, 'crit');
        } else if (activeSkill.vfxType === 'aegis') {
          soundFx.heal();
          animStateRef.current = 'player_dash_hit';
          vfx3dRef.current?.emit('item_hp', HERO_HOME.x, 0, HERO_HOME.z);
          triggerScreenVfx('item_hp');
          showImpactText(`-${finalDamage} · +${activeSkill.healHp} HP`, 'heal');
        } else {
          if (isSpeedCrit) soundFx.criticalHit();
          else soundFx.attackHit();
          animStateRef.current = 'player_dash_hit';
          vfx3dRef.current?.emit('item_sp', BOSS_HOME.x, 0.5, BOSS_HOME.z);
          showImpactText(isSpeedCrit ? `KRITIS! -${finalDamage}` : `-${finalDamage}`, isSpeedCrit ? 'crit' : 'normal');
        }
        animTimerRef.current = 0;

        setHeadlineVoice(NARRATOR_VOICE);
        setTurnHeadlineAudioId('');
        setTurnHeadline(
          `${activeSkill.name} mengenai ${level.bossName} sebesar ${finalDamage} DMG!${
            activeSkill.healHp > 0 ? ` (+${activeSkill.healHp} HP)` : ''
          }`
        );
        setTurnDetail(currentQuestion.explanation);

        const animDuration = activeSkill.vfxType === 'ultimate' ? 1200 : 980;
        later(() => {
          if (nextBossHp <= 0) {
            finalizeBattle(true, nextCorrect, nextAnswered, nextScore, nextPlayerHp, bag);
          } else {
            animStateRef.current = 'idle';
            setPhase('TURN_FEEDBACK');
          }
        }, animDuration);
      } else {
        setCombo(0);
        setPlayerSp(Math.min(maxPlayerSp, spAfterCost + 10));
        soundFx.wrongAnswer();

        const rawBossDmg = bossEnraged ? Math.round(level.bossAttack * 1.2) : level.bossAttack;
        const empathyFactor = turnEmotionBuff === 'empati' ? 0.65 : 1.0;
        const calculatedBossDamage = Math.max(
          6,
          Math.round(rawBossDmg * (1 - activeSkill.guardReduction) * empathyFactor)
        );
        const bossDamage = adminTestFlags?.invincible ? 0 : calculatedBossDamage;
        setTurnEmotionBuff('none');
        setEmotionUsedThisTurn(false);
        const nextPlayerHp = Math.max(0, playerHp - bossDamage);
        setPlayerHp(nextPlayerHp);
        heroBubbleRef.current?.show(
          'worried',
          bossDamage === 0 ? 'Kebal!' : `Aduh -${bossDamage}`,
          2.6
        );
        bossBubbleRef.current?.show('angry', 'Rasakan!', 2.6);

        animStateRef.current = 'boss_lunge_hit';
        animTimerRef.current = 0;
        showImpactText(bossDamage === 0 ? 'KEBAL (0 HP)' : `-${bossDamage} HP`, 'hurt');

        setHeadlineVoice(NARRATOR_VOICE);
        setTurnHeadlineAudioId('');
        setTurnHeadline(
          optionIndex === null
            ? `Waktu habis! ${level.bossName} menyerang balik (-${bossDamage} HP).`
            : `Jawaban kurang tepat! ${level.bossName} membalas (-${bossDamage} HP).`
        );
        setTurnDetail(currentQuestion.explanation);

        later(() => {
          if (nextPlayerHp <= 0) {
            finalizeBattle(false, nextCorrect, nextAnswered, battleScore, 0, bag);
          } else {
            animStateRef.current = 'idle';
            setPhase('TURN_FEEDBACK');
          }
        }, 900);
      }
    },
    [
      activeSkill,
      adminTestFlags?.invincible,
      answeredCount,
      bag,
      battleScore,
      bossEnraged,
      bossHp,
      combo,
      correctCount,
      critWindowSeconds,
      currentQuestion,
      explorationAtkMult,
      finalizeBattle,
      headgearMult,
      heroLvlAtkMult,
      isSantaiMode,
      level,
      maxPlayerHp,
      maxPlayerSp,
      maxTimeForTurn,
      onUpdateProfile,
      phase,
      playerHp,
      playerSp,
      showImpactText,
      spBonusOnHit,
      timeLeft,
      triggerScreenVfx,
      turnEmotionBuff,
      weaponMult,
    ]
  );

  // Quiz countdown timer (active ONLY in 'tantangan' mode; 'santai' mode has zero timeout pressure)
  useEffect(() => {
    if (phase !== 'QUIZ_ACTIVE' || isSantaiMode || answerLockedRef.current) return;
    if (timeLeft <= 0) {
      resolveAnswer(null);
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [phase, isSantaiMode, timeLeft, resolveAnswer]);

  const startSkillQuiz = (skill: CombatSkill) => {
    if (playerSp < skill.spCost) {
      soundFx.wrongAnswer();
      return;
    }
    soundFx.click();
    setActiveSkill(skill);
    setMaxTimeForTurn(skill.timeLimitSec);
    setTimeLeft(skill.timeLimitSec);
    setSelectedOption(null);
    answerLockedRef.current = false;
    setPhase('QUIZ_ACTIVE');
  };

  const triggerItemBuffAnim = (colorHex: number) => {
    vfxColorRef.current = colorHex;
    animStateRef.current = 'player_heal_buff';
    animTimerRef.current = 0;
    later(() => {
      if (animStateRef.current === 'player_heal_buff') {
        animStateRef.current = 'idle';
      }
    }, 850);
  };

  const handleUseHpPotion = () => {
    if (bag.hp_potion <= 0 || playerHp >= maxPlayerHp) return;
    soundFx.itemSparkle('hp');
    const nextHp = Math.min(maxPlayerHp, playerHp + 55);
    setPlayerHp(nextHp);
    setBag((b) => ({ ...b, hp_potion: b.hp_potion - 1 }));
    triggerItemBuffAnim(0x34d399);
    vfx3dRef.current?.emit('item_hp', HERO_HOME.x, 0, HERO_HOME.z);
    triggerScreenVfx('item_hp');
    showImpactText('+55 HP!', 'heal');
    setHeadlineVoice(NARRATOR_VOICE);
    setTurnHeadlineAudioId('');
    setTurnHeadline('Ramuan HP Segar digunakan! Energimu pulih +55 HP.');
  };

  const handleUseSpElixir = () => {
    if (bag.sp_elixir <= 0 || playerSp >= maxPlayerSp) return;
    soundFx.itemSparkle('sp');
    const nextSp = Math.min(maxPlayerSp, playerSp + 45);
    setPlayerSp(nextSp);
    setBag((b) => ({ ...b, sp_elixir: b.sp_elixir - 1 }));
    triggerItemBuffAnim(0x38bdf8);
    vfx3dRef.current?.emit('item_sp', HERO_HOME.x, 0, HERO_HOME.z);
    triggerScreenVfx('item_sp');
    showImpactText('+45 SP!', 'sp');
    setHeadlineVoice(NARRATOR_VOICE);
    setTurnHeadlineAudioId('');
    setTurnHeadline('Eliksir SP Fokus diminum! Energi Jurus bertambah +45 SP.');
  };

  const handleUseExpScroll = () => {
    if (bag.exp_scroll <= 0 || expBoostActive) return;
    soundFx.itemSparkle('gold');
    setExpBoostActive(true);
    setBag((b) => ({ ...b, exp_scroll: b.exp_scroll - 1 }));
    triggerItemBuffAnim(0xfacc15);
    vfx3dRef.current?.emit('item_gold', HERO_HOME.x, 0, HERO_HOME.z);
    triggerScreenVfx('item_gold');
    showImpactText('2× EXP AKTIF!', 'crit');
    setHeadlineVoice(NARRATOR_VOICE);
    setTurnHeadlineAudioId('');
    setTurnHeadline('Jimat EXP 2× aktif! Perolehan EXP dari pertempuran ini digandakan!');
  };

  const handleBossEmotionStance = useCallback(
    (stanceId: 'berani' | 'empati' | 'sahabat') => {
      if (phase !== 'SELECT_ACTION') return;
      const stance = bossStances.find((s) => s.id === stanceId);
      if (!stance) return;
      if (stanceId === 'sahabat' && friendCheerUsed) return;
      if (stanceId !== 'sahabat' && emotionUsedThisTurn) return;

      voiceEngine.stopListening();
      setBossListening(false);
      setBossMicNote('');

      if (stanceId === 'berani') {
        setTurnEmotionBuff('berani');
        setEmotionUsedThisTurn(true);
        setHeroHudPose('determined');
        soundFx.emotionStinger('proud');
        triggerItemBuffAnim(0xf97316);
        vfx3dRef.current?.emit('item_atk', HERO_HOME.x, 0.2, HERO_HOME.z);
        heroBubbleRef.current?.show('excited', 'Tekad Membara!', 3.6);
        bossBubbleRef.current?.show('angry', stance.enemyMoodLabel, 3.8);
        showImpactText('TEKAD +15% DMG!', 'crit');
      } else if (stanceId === 'empati') {
        setTurnEmotionBuff('empati');
        setEmotionUsedThisTurn(true);
        setHeroHudPose('happy');
        soundFx.emotionStinger('warm');
        triggerItemBuffAnim(0x38bdf8);
        vfx3dRef.current?.emit('item_sp', BOSS_HOME.x, 0.3, BOSS_HOME.z);
        heroBubbleRef.current?.show('warm', 'Empati Damai', 3.6);
        bossBubbleRef.current?.show('doubtful', stance.enemyMoodLabel, 3.8);
        showImpactText('BOS TENANG -35% ATK', 'sp');
      } else {
        setFriendCheerUsed(true);
        setHeroHudPose('victory');
        soundFx.emotionStinger('bonded');
        setPlayerHp((h) => Math.min(maxPlayerHp, h + 25));
        setPlayerSp((s) => Math.min(maxPlayerSp, s + 20));
        triggerItemBuffAnim(0x34d399);
        vfx3dRef.current?.emit('item_hp', HERO_HOME.x, 0.2, HERO_HOME.z);
        triggerScreenVfx('item_hp');
        heroBubbleRef.current?.show('warm', `${companion.meta.name} Mendukung!`, 4.2);
        bossBubbleRef.current?.show('surprised', 'Ikatan Kuat!', 3.6);
        showImpactText('+25 HP · +20 SP!', 'heal');
      }

      const replySpeaker = stanceId === 'sahabat' ? companion.meta.name : level.bossName;
      const replyRole = stanceId === 'sahabat' ? 'friend' : 'boss';
      const replyGender = stanceId === 'sahabat' ? companionGender : bossGender;
      setTurnHeadline(stance.enemyReactionLine);
      setTurnHeadlineAudioId(stance.enemyReactionAudioId ?? '');
      setHeadlineVoice({
        speakerId: replySpeaker,
        role: replyRole,
        gender: replyGender,
        emotion: stance.enemyVoiceEmotion,
      });
      const heroAudioId = stance.heroAudioId
        ? resolvePlayerAudioId(stance.heroAudioId, profile.customization.bodyStyle)
        : undefined;
      voiceEngine.prefetch(stance.enemyReactionLine, {
        speakerId: replySpeaker,
        role: replyRole,
        gender: replyGender,
        emotion: stance.enemyVoiceEmotion,
        audioId: stance.enemyReactionAudioId,
        stageLevel: level.level,
      });
      voiceEngine.speak(stance.heroSpokenLine, {
        speakerId: profile.name,
        role: 'hero',
        gender: heroGender,
        emotion: stanceId === 'empati' ? 'warm' : 'excited',
        audioId: heroAudioId,
        stageLevel: level.level,
        onEnd: () => {
          voiceEngine.speak(stance.enemyReactionLine, {
            speakerId: replySpeaker,
            role: replyRole,
            gender: replyGender,
            emotion: stance.enemyVoiceEmotion,
            audioId: stance.enemyReactionAudioId,
            stageLevel: level.level,
          });
        },
      });
    },
    [
      bossGender,
      bossStances,
      companion.meta.name,
      companionGender,
      emotionUsedThisTurn,
      friendCheerUsed,
      heroGender,
      level.bossName,
      maxPlayerHp,
      maxPlayerSp,
      phase,
      profile.name,
      showImpactText,
      triggerScreenVfx,
    ]
  );

  const handleBossMicEmotion = () => {
    if (phase !== 'SELECT_ACTION') return;
    if (bossListening) {
      voiceEngine.stopListening();
      setBossListening(false);
      return;
    }
    setBossMicNote(`Mendengarkan... ucapkan "berani", "empati", atau "${companion.meta.name}"!`);
    const started = voiceEngine.startListening({
      onInterim: (txt) => setBossMicNote(`Terdengar: “${txt}”`),
      onFinal: (txt) => {
        setBossListening(false);
        const idx = matchSpokenChoiceIndex(txt, bossStances);
        if (idx >= 0) {
          const picked = bossStances[idx];
          setBossMicNote(`Suara cocok: ${picked.label}`);
          handleBossEmotionStance(picked.id);
        } else {
          setBossMicNote(`Suara “${txt}” belum cocok. Ucapkan "berani", "empati", atau "teman".`);
        }
      },
      onError: (msg) => {
        setBossListening(false);
        setBossMicNote(msg);
      },
      onEnd: () => setBossListening(false),
    });
    if (started) setBossListening(true);
  };

  const handleRetry = () => {
    soundFx.click();
    voiceEngine.stopSpeaking();
    vfx3dRef.current?.stopVictoryBeacon();
    enrageAnnouncedRef.current = false;
    setTurnEmotionBuff('none');
    setFriendCheerUsed(false);
    setEmotionUsedThisTurn(false);
    // Gulungan EXP hanya berlaku untuk satu pertarungan.
    setExpBoostActive(false);
    setHeroHudPose('idle');
    setPlayerHp(maxPlayerHp);
    setPlayerSp(Math.min(maxPlayerSp, Math.round(maxPlayerSp * 0.55)));
    setBossHp(effectiveBossHp);
    setCombo(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setBattleScore(0);
    setFinalResult(null);
    setQuestions(buildStageDeck());
    setQIndex(0);
    animStateRef.current = 'idle';
    setTurnHeadline(level.bossQuoteStart);
    setTurnHeadlineAudioId(`stage${String(level.level).padStart(2, '0')}/s${String(level.level).padStart(2, '0')}_boss_mulai`);
    setHeadlineVoice(null);
    setTurnDetail('');
    setPhase('SELECT_ACTION');
  };

  const playerHpPct = Math.round((playerHp / maxPlayerHp) * 100);
  const bossHpPct = Math.round((bossHp / effectiveBossHp) * 100);

  return (
    <div className="relative h-full w-full flex-1 overflow-hidden bg-[#1D0C4F]">
      {/* 100% Full-Viewport 3D Battle Arena Canvas */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Elemental Screen Glow Overlay (Item HP/SP/EXP + Boss Victory Supernova) */}
      <ScreenVfxOverlay event={screenVfx} />

      {/* TOP BANDAI NAMCO BATTLE HUD: Player Party Plate (Left) vs Boss Plate (Right) */}
      <div
        ref={topHudRef}
        className="pointer-events-none absolute left-3 right-3 top-2.5 z-30 mx-auto flex max-w-6xl items-start justify-between gap-2 sm:left-4 sm:right-4 sm:top-3 sm:gap-3"
      >
        {/* Left: Player Status Plate */}
        <PlayerStatusHUD
          profile={profile}
          stageLevel={level.level}
          currentHp={playerHp}
          currentSp={playerSp}
          extraAtkBuff={explorationBonus.atkBuffPercent}
          liveBag={bag}
          combo={combo}
          expBoostActive={expBoostActive}
          pose={phase === 'VICTORY' ? 'victory' : playerHpPct <= 28 ? 'hurt' : heroHudPose}
        />

        {/* Right: Clean Compact Boss Health Plate */}
        <div className="jrpg-frame-crimson pointer-events-auto w-[min(370px,42vw)] min-w-[140px] px-3 py-2 text-slate-100 shadow-2xl sm:px-4 sm:py-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="truncate font-display text-sm font-extrabold tracking-tight text-white sm:text-base">
              {level.bossName}
            </h2>
            <span className="shrink-0 font-mono text-sm font-bold text-red-300 tabular-nums">
              {bossHp}
              <span className="hidden text-white/75 sm:inline">/{effectiveBossHp}</span>
            </span>
          </div>

          <div className="jrpg-gold-rule my-1.5" />

          {/* Skewed Boss Crimson Gauge */}
          <div className="jrpg-gauge-track h-2.5 w-full sm:h-3">
            <div
              className={`jrpg-gauge-fill ${
                bossEnraged
                  ? 'bg-gradient-to-r from-red-700 via-red-500 to-orange-400'
                  : 'bg-gradient-to-r from-amber-600 via-orange-500 to-amber-300'
              }`}
              style={{ width: `${bossHpPct}%` }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-sm text-slate-200 tabular-nums">
            <span className={`truncate ${bossEnraged ? 'font-bold text-red-300' : 'text-amber-300'}`}>
              {bossEnraged ? 'MURKA' : `ATK ${level.bossAttack}`}
              <span className="hidden sm:inline"> · {level.regionName}</span>
            </span>
            <button
              type="button"
              onClick={onReturnToMap}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center px-2 font-bold text-slate-200 transition-colors hover:text-amber-300"
            >
              Mundur
            </button>
          </div>
        </div>
      </div>

      {/* CENTER FLOATING DAMAGE / HEAL / SP CALLOUT */}
      {floatingBanner && (
        <div
          key={floatingBanner.id}
          className={`animate-damage-float pointer-events-none absolute left-1/2 top-[32%] z-30 -translate-x-1/2 font-display text-3xl font-extrabold tracking-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)] sm:text-5xl ${
            floatingBanner.tone === 'crit'
              ? 'text-amber-300'
              : floatingBanner.tone === 'heal'
              ? 'text-emerald-300'
              : floatingBanner.tone === 'sp'
              ? 'text-sky-300'
              : floatingBanner.tone === 'hurt'
              ? 'text-red-400'
              : 'text-sky-200'
          }`}
        >
          {floatingBanner.text}
        </div>
      )}

      {/* UNIFIED BOTTOM CONSOLE COMMANDS (Scrollable on compact landscape screens without overlapping top HUD) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-10 top-[7rem] z-20 flex items-end justify-center sm:bottom-11 sm:top-[9rem]">
        <div
          ref={bottomPanelRef}
          className="jrpg-frame pointer-events-auto max-h-full w-[min(960px,96vw)] overflow-y-auto p-2.5 shadow-2xl sm:p-4"
        >
        {isAdminMode && phase !== 'VICTORY' && phase !== 'DEFEAT' && (
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/45 bg-amber-950/55 px-3 py-1.5 text-xs">
            <span className="font-mono font-bold text-amber-200">
              Uji Pertarungan Admin
              {adminTestFlags?.invincible ? ' · Kebal' : ''}
              {adminTestFlags?.showCorrectAnswer ? ' · Jawaban Terlihat' : ''}
              {adminTestFlags?.noTimeLimit ? ' · Tanpa Waktu' : ''}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBossHp(0);
                  finalizeBattle(
                    true,
                    Math.max(1, correctCount + 1),
                    Math.max(1, answeredCount + 1),
                    Math.max(150, battleScore + 250),
                    Math.max(1, playerHp),
                    bag
                  );
                }}
                className="rounded-md border border-emerald-400/60 bg-emerald-600 px-2.5 py-1 font-bold text-slate-950 hover:bg-emerald-500 transition"
              >
                Menang Sekarang
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlayerHp(0);
                  finalizeBattle(
                    false,
                    correctCount,
                    Math.max(1, answeredCount + 1),
                    battleScore,
                    0,
                    bag
                  );
                }}
                className="rounded-md border border-rose-400/60 bg-rose-700 px-2.5 py-1 font-bold text-white hover:bg-rose-600 transition"
              >
                Kalah Sekarang
              </button>
            </div>
          </div>
        )}
        {/* PHASE 1: SELECT JURUS OR USE HP/SP/EXP ITEM */}
        {phase === 'SELECT_ACTION' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    setHoverFeed(null);
                    setActionTab('jurus');
                  }}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 font-mono text-sm font-bold transition-colors ${
                    actionTab === 'jurus' ? 'jrpg-btn-gold' : 'jrpg-btn-steel'
                  }`}
                >
                  <Swords className="h-4 w-4" />
                  <span>Jurus</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    setHoverFeed(null);
                    setActionTab('item');
                  }}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 font-mono text-sm font-bold transition-colors ${
                    actionTab === 'item'
                      ? 'bg-emerald-400 text-[#070D17]'
                      : 'jrpg-btn-steel'
                  }`}
                >
                  <Backpack className="h-4 w-4" />
                  <span>Item</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    setHoverFeed(null);
                    setActionTab('emosi');
                  }}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 font-mono text-sm font-bold transition-colors ${
                    actionTab === 'emosi'
                      ? 'bg-rose-400 text-[#070D17]'
                      : 'jrpg-btn-steel text-rose-200'
                  }`}
                >
                  <Heart className="h-4 w-4" />
                  <span>Emosi &amp; Suara</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onUpdateProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.click();
                      const nextMode = isSantaiMode ? 'tantangan' : 'santai';
                      onUpdateProfile((prev) => ({
                        ...prev,
                        battleTimerMode: nextMode,
                      }));
                    }}
                    title={
                      isSantaiMode
                        ? 'Mode Santai aktif: tidak ada batas waktu dan tidak mengurangi bintang'
                        : 'Mode Tantangan aktif: gunakan batas waktu untuk bonus serangan kritis'
                    }
                    className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3 py-2 font-mono text-sm font-bold transition-colors ${
                      isSantaiMode
                        ? 'border-emerald-400/55 bg-emerald-950/65 text-emerald-200 hover:border-emerald-300'
                        : 'border-amber-400/60 bg-amber-950/65 text-amber-200 hover:border-amber-300'
                    }`}
                  >
                    <Timer className="h-4 w-4 shrink-0" />
                    <span>{isSantaiMode ? 'Mode: Santai' : 'Mode: Tantangan'}</span>
                  </button>
                )}
                {turnEmotionBuff !== 'none' && (
                  <span className="font-mono text-sm font-bold text-amber-300">
                    {turnEmotionBuff === 'berani' ? 'Tekad +15% DMG' : 'Empati -35% ATK Bos'}
                  </span>
                )}
                <DevVoiceSourceBadge />
                <button
                  type="button"
                  onClick={() =>
                    voiceEngine.speak(turnHeadline, {
                      speakerId: headlineVoice?.speakerId ?? level.bossName,
                      role: headlineVoice?.role ?? 'boss',
                      gender: headlineVoice?.gender ?? bossGender,
                      emotion: headlineVoice?.emotion ?? 'angry',
                      audioId: turnHeadlineAudioId || undefined,
                      stageLevel: level.level,
                    })
                  }
                  title="Dengar ulang kalimat ini"
                  className="jrpg-btn-steel inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 px-3 py-2 font-mono text-sm font-bold"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Suara</span>
                </button>
                <span className="font-mono text-sm font-bold text-slate-300 tabular-nums">
                  SP {playerSp}/{maxPlayerSp}
                </span>
              </div>
            </div>

            <div className="jrpg-gold-rule my-2.5" />

            {actionTab === 'jurus' ? (
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:grid-cols-3">
                {COMBAT_SKILLS.map((skill) => {
                  const canAfford = playerSp >= skill.spCost;
                  const isUlt = skill.id === 'odyssey_finisher';
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      disabled={!canAfford}
                      onMouseEnter={() =>
                        setHoverFeed({
                          label: skill.name,
                          text: `${skill.damageMultiplier}× DMG · ${skill.subtitle}${!canAfford ? ` (Butuh ${skill.spCost} SP)` : ''}`,
                          tone: isUlt ? 'gold' : 'sky',
                        })
                      }
                      onFocus={() =>
                        setHoverFeed({
                          label: skill.name,
                          text: `${skill.damageMultiplier}× DMG · ${skill.subtitle}`,
                          tone: isUlt ? 'gold' : 'sky',
                        })
                      }
                      onMouseLeave={() => setHoverFeed(null)}
                      onClick={() => startSkillQuiz(skill)}
                      className={`flex min-h-[42px] items-center justify-between gap-1.5 border px-2.5 py-2 text-left transition-colors sm:min-h-[44px] sm:gap-2 sm:px-3.5 sm:py-2.5 ${
                        !canAfford
                          ? 'cursor-not-allowed border-white/10 bg-[#210D5C]/45 border-dashed opacity-75'
                          : isUlt
                          ? 'border-amber-400/70 bg-amber-950/48 hover:border-amber-300 hover:bg-amber-900/62'
                          : 'border-white/18 bg-[#240E65]/62 hover:border-amber-400 hover:bg-[#301484]/80'
                      }`}
                    >
                      <span className="truncate font-display text-xs font-bold text-white sm:text-sm">
                        {skill.name}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-xs font-bold tabular-nums sm:text-sm ${
                          skill.spCost === 0
                            ? 'text-emerald-300'
                            : canAfford
                            ? 'text-sky-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {skill.spCost === 0 ? '+20 SP' : `${skill.spCost} SP`}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : actionTab === 'item' ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  disabled={bag.hp_potion <= 0 || playerHp >= maxPlayerHp}
                  onMouseEnter={() =>
                    setHoverFeed({
                      label: 'Ramuan HP Segar',
                      text: 'Pulihkan +55 HP langsung tanpa membuang giliran.',
                      tone: 'emerald',
                    })
                  }
                  onMouseLeave={() => setHoverFeed(null)}
                  onClick={handleUseHpPotion}
                  className={`flex min-h-[44px] items-center justify-between border px-3.5 py-2.5 text-left transition-colors ${
                    bag.hp_potion > 0 && playerHp < maxPlayerHp
                      ? 'border-emerald-400/55 bg-emerald-950/45 hover:border-emerald-300 hover:bg-emerald-900/55'
                      : 'cursor-not-allowed border-white/8 bg-[#210D5C]/65 border-dashed opacity-75'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-emerald-300">
                    <Heart className="h-4 w-4" /> Ramuan HP
                  </span>
                  <span className="font-mono text-sm font-bold text-white tabular-nums">×{bag.hp_potion}</span>
                </button>

                <button
                  type="button"
                  disabled={bag.sp_elixir <= 0 || playerSp >= maxPlayerSp}
                  onMouseEnter={() =>
                    setHoverFeed({
                      label: 'Eliksir SP Fokus',
                      text: 'Isi +45 SP seketika untuk melancarkan Jurus Hebat.',
                      tone: 'sky',
                    })
                  }
                  onMouseLeave={() => setHoverFeed(null)}
                  onClick={handleUseSpElixir}
                  className={`flex min-h-[44px] items-center justify-between border px-3.5 py-2.5 text-left transition-colors ${
                    bag.sp_elixir > 0 && playerSp < maxPlayerSp
                      ? 'border-sky-400/55 bg-sky-950/45 hover:border-sky-300 hover:bg-sky-900/55'
                      : 'cursor-not-allowed border-white/8 bg-[#210D5C]/65 border-dashed opacity-75'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-sky-300">
                    <Zap className="h-4 w-4" /> Eliksir SP
                  </span>
                  <span className="font-mono text-sm font-bold text-white tabular-nums">×{bag.sp_elixir}</span>
                </button>

                <button
                  type="button"
                  disabled={bag.exp_scroll <= 0 || expBoostActive}
                  onMouseEnter={() =>
                    setHoverFeed({
                      label: 'Jimat EXP 2×',
                      text: 'Gandakan total EXP dari pertarungan Bos (2× EXP).',
                      tone: 'gold',
                    })
                  }
                  onMouseLeave={() => setHoverFeed(null)}
                  onClick={handleUseExpScroll}
                  className={`flex min-h-[44px] items-center justify-between border px-3.5 py-2.5 text-left transition-colors ${
                    bag.exp_scroll > 0 && !expBoostActive
                      ? 'border-amber-400/55 bg-amber-950/45 hover:border-amber-300 hover:bg-amber-900/55'
                      : 'cursor-not-allowed border-white/8 bg-[#210D5C]/65 border-dashed opacity-75'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-amber-300">
                    <BookOpen className="h-4 w-4" /> Jimat EXP 2×
                  </span>
                  <span className="font-mono text-sm font-bold text-white tabular-nums">
                    {expBoostActive ? 'AKTIF' : `×${bag.exp_scroll}`}
                  </span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-300">
                  <span>
                    Berinteraksi emosional dengan <strong className="text-white">{level.bossName}</strong> atau panggil dukungan{' '}
                    <strong className="text-rose-300">{companion.meta.name}</strong> (tanpa membuang giliran!).
                  </span>
                  <button
                    type="button"
                    onClick={handleBossMicEmotion}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3.5 py-2 font-mono text-sm font-bold transition-colors ${
                      bossListening
                        ? 'border-rose-400 bg-rose-600 text-white'
                        : 'border-sky-400/55 bg-sky-950/75 text-sky-200 hover:border-sky-300'
                    }`}
                  >
                    {bossListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    <span>{bossListening ? 'Matikan Mic' : 'Ucapkan dengan Suara'}</span>
                  </button>
                </div>

                {bossListening && (
                  <div className="flex items-center justify-between gap-2 border border-rose-400 bg-rose-950/90 px-3 py-2 text-sm font-bold text-rose-100">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400 animate-ping" />
                      Mikrofon Menyala · Silakan berbicara (rekaman tidak disimpan)
                    </span>
                  </div>
                )}

                {bossMicNote && (
                  <div className="border border-sky-400/35 bg-[#240E65]/80 px-3 py-2 text-sm text-sky-200">
                    {bossMicNote}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {bossStances.map((stance) => {
                    const disabled =
                      stance.id === 'sahabat' ? friendCheerUsed : emotionUsedThisTurn;
                    return (
                      <button
                        key={stance.id}
                        type="button"
                        disabled={disabled}
                        onMouseEnter={() =>
                          setHoverFeed({
                            label: stance.label,
                            text: stance.effectSummary,
                            tone: stance.id === 'sahabat' ? 'emerald' : 'gold',
                          })
                        }
                        onMouseLeave={() => setHoverFeed(null)}
                        onClick={() => handleBossEmotionStance(stance.id)}
                        className={`flex min-h-[44px] flex-col items-start justify-between border px-3.5 py-2.5 text-left transition-colors ${
                          disabled
                            ? 'cursor-not-allowed border-white/10 bg-[#210D5C]/55 border-dashed opacity-75'
                            : stance.id === 'sahabat'
                            ? 'border-rose-400/55 bg-rose-950/40 hover:border-rose-300 hover:bg-rose-900/55'
                            : 'border-amber-400/50 bg-[#240E65]/75 hover:border-amber-300 hover:bg-[#321689]/90'
                        }`}
                      >
                        <span className="font-mono text-sm font-bold uppercase tracking-wider text-amber-300">
                          {stance.emotionTag}
                        </span>
                        <span className="mt-0.5 font-display text-sm font-bold text-white">
                          {stance.label}
                        </span>
                        <span className="mt-0.5 text-sm text-slate-300">
                          {disabled
                            ? stance.id === 'sahabat'
                              ? 'Sudah Dipanggil'
                              : 'Aktif Giliran Ini'
                            : stance.effectSummary}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: QUIZ ACTIVE */}
        {phase === 'QUIZ_ACTIVE' && currentQuestion && (() => {
          const reviewEntry = profile.learningProgress?.wrongQueue?.find(
            (w) => w.id === currentQuestion.id
          );
          return (
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-sm">
                <div className="flex flex-wrap items-center gap-2 text-slate-300">
                  <span className="font-bold uppercase tracking-wide text-amber-300">
                    {activeSkill.name} ({activeSkill.damageMultiplier}× DMG)
                  </span>
                  <span className="text-white/25" aria-hidden="true">|</span>
                  <span
                    className={
                      currentQuestion.isStageExperience
                        ? 'font-bold text-amber-200'
                        : currentQuestion.isCulturalBonus
                        ? 'font-bold text-emerald-300'
                        : 'font-sans text-slate-200'
                    }
                  >
                    {currentQuestion.isStageExperience
                      ? `PENGALAMAN STAGE · ${currentQuestion.topic} (+10 SP)`
                      : currentQuestion.isCulturalBonus
                      ? `WAWASAN BUDAYA · ${currentQuestion.topic} (+10 SP)`
                      : currentQuestion.topic}
                  </span>
                  {reviewEntry && (
                    <span className="rounded-full border-2 border-[#1A1240] bg-[#4CC9F0] px-2 py-0.5 text-sm font-bold text-[#1A1240]">
                      Latihan Ulang ({reviewEntry.correctStreak}/2)
                    </span>
                  )}
                </div>

                {isSantaiMode ? (
                  <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <Timer className="h-4 w-4" />
                    <span>Mode Santai · Tanpa Batas Waktu</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 font-bold tabular-nums">
                    <Timer className={`h-4 w-4 ${timeLeft <= 6 ? 'text-red-400' : 'text-amber-300'}`} />
                    <span className={timeLeft <= 6 ? 'text-red-300' : 'text-white'}>{timeLeft} DTK</span>
                    {maxTimeForTurn - timeLeft <= critWindowSeconds && (
                      <span className="text-emerald-300">· ZONA KRITIS</span>
                    )}
                  </div>
                )}
              </div>

              {!isSantaiMode && (
                <div className="jrpg-gauge-track mb-3 h-2 w-full">
                  <div
                    className={`jrpg-gauge-fill transition-all duration-1000 linear ${
                      timeLeft <= 6
                        ? 'bg-gradient-to-r from-red-600 to-orange-400'
                        : 'bg-gradient-to-r from-amber-500 to-yellow-300'
                    }`}
                    style={{ width: `${(timeLeft / maxTimeForTurn) * 100}%` }}
                  />
                </div>
              )}

              {/* Question prompt (>= 16px across ALL viewports) */}
              <div className="rounded-2xl border-[3px] border-[#1A1240] bg-white px-3 py-2 text-[#1A1240] shadow-[0_5px_0_#1A1240] [text-shadow:none] sm:px-4 sm:py-3">
                <h3 className="font-sans text-sm font-bold leading-snug sm:text-lg">
                  {currentQuestion.question}
                </h3>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-2.5 sm:gap-2">
                {currentQuestion.options.map((opt, idx) => {
                  const isCorrectHint =
                    Boolean(adminTestFlags?.showCorrectAnswer) &&
                    idx === currentQuestion.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => resolveAnswer(idx)}
                      disabled={selectedOption !== null}
                      style={{
                        background: isCorrectHint ? '#3DDC97' : ['#FF4F79', '#4CC9F0', '#FFC93C', '#7B5CFF'][idx % 4],
                        animationDelay: `${idx * 70}ms`,
                      }}
                      className={`quiz-option-pop flex min-h-[42px] items-center gap-2 rounded-2xl border-[3px] border-[#1A1240] px-2.5 py-2 text-left text-xs font-extrabold shadow-[0_5px_0_#1A1240] transition-[transform,box-shadow,filter] duration-150 hover:-translate-y-1 hover:rotate-[-0.6deg] hover:brightness-110 active:translate-y-[4px] active:shadow-[0_1px_0_#1A1240] sm:min-h-[48px] sm:gap-3 sm:px-3.5 sm:py-2.5 sm:text-base ${
                        idx !== 3 || isCorrectHint ? 'text-[#1A1240] [text-shadow:none]' : 'text-white [text-shadow:0_2px_0_rgba(26,18,64,0.55)]'
                      }`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[3px] border-[#1A1240] bg-white font-display text-sm font-bold text-[#1A1240] [text-shadow:none] sm:h-8 sm:w-8 sm:text-base">
                        {['A', 'B', 'C', 'D'][idx]}
                      </span>
                      <span className="flex-1 leading-snug">{opt}</span>
                      {isCorrectHint && (
                        <span className="shrink-0 rounded-full border-2 border-[#1A1240] bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#1A1240] [text-shadow:none]">
                          Benar
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* PHASE 3: TURN FEEDBACK & EXPLANATION */}
        {phase === 'TURN_FEEDBACK' && currentQuestion && (() => {
          const guidance = !lastWasCorrect
            ? buildWrongAnswerGuidance(currentQuestion, level.level)
            : null;
          return (
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  {lastWasCorrect ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-red-400" />
                  )}
                  <h3 className="font-display text-base font-extrabold text-white sm:text-lg">{turnHeadline}</h3>
                </div>
                {lastWasCorrect ? (
                  <p className="text-sm leading-relaxed text-slate-200">
                    <span className="font-mono font-bold uppercase text-amber-300">Pembahasan:</span> {turnDetail}
                  </p>
                ) : (
                  guidance && (
                    <div className="space-y-1.5 rounded-2xl border-[3px] border-[#1A1240] bg-[#3A1FA0] p-3 text-sm shadow-[0_4px_0_#1A1240]">
                      <div className="font-bold text-amber-200">{guidance.gentleIntro}</div>
                      <p className="leading-relaxed text-slate-100">{guidance.explanation}</p>
                      <p className="font-semibold text-emerald-300">
                        {selectedOption !== null && selectedOption !== currentQuestion.correctIndex
                          ? `Pilihanmu: ${currentQuestion.options[selectedOption]} · `
                          : ''}
                        Jawaban tepat: {guidance.correctAnswer}
                      </p>
                      <div className="rounded-xl border-2 border-[#1A1240] bg-[#FFC93C] px-3 py-1.5 font-semibold text-[#1A1240] [text-shadow:none]">
                        <strong>Contoh singkat:</strong> {guidance.shortExample}
                      </div>
                    </div>
                  )
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  const nextIdx = qIndex + 1;
                  if (nextIdx >= questions.length) {
                    setQuestions((prev) => {
                      // Tambah soal baru tanpa mengulang id yang sudah muncul; kalau habis, ulangi dari awal.
                      const seen = new Set(prev.map((q) => q.id));
                      const fresh = buildStageDeck().filter((q) => !seen.has(q.id));
                      return [...prev, ...(fresh.length > 0 ? fresh : prev)];
                    });
                  }
                  setQIndex(nextIdx);
                  setPhase('SELECT_ACTION');
                }}
                className="jrpg-btn-gold inline-flex min-h-[44px] shrink-0 items-center px-6 py-2.5 font-display text-sm font-extrabold uppercase tracking-wide whitespace-nowrap"
              >
                Giliran Berikutnya
              </button>
            </div>
          );
        })()}

        {/* PHASE 4: VICTORY / DEFEAT */}
        {(phase === 'VICTORY' || phase === 'DEFEAT') && finalResult && (
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-3">
                <h2
                  className={`font-display text-xl font-extrabold tracking-tight sm:text-2xl ${
                    phase === 'VICTORY' ? 'text-amber-300' : 'text-red-400'
                  }`}
                >
                  {phase === 'VICTORY' ? `BOS ${level.bossName.toUpperCase()} DIKALAHKAN` : 'PERTEMPURAN GAGAL'}
                </h2>
                {phase === 'VICTORY' && (
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-5 w-5 ${
                          s <= finalResult.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-300">
                {phase === 'VICTORY'
                  ? level.bossQuoteDefeat
                  : 'Gunakan Ramuan HP, Eliksir SP, dan Jurus Perisai Ilmu agar lebih tangguh.'}
              </p>
              {phase === 'VICTORY' && (
                <p className="mt-1.5 text-sm leading-relaxed text-amber-200/95">
                  {stageStory.victoryEpilogue}
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-sm font-bold tabular-nums">
                <span className="text-white">SKOR +{finalResult.scoreEarned}</span>
                <span className="text-white/25" aria-hidden="true">|</span>
                <span className="text-amber-300">KOIN +{finalResult.coinsEarned}</span>
                <span className="text-white/25" aria-hidden="true">|</span>
                <span className="text-sky-300">
                  EXP +{finalResult.xpEarned}
                  {expBoostActive && ' (2×)'}
                </span>
                <span className="text-white/25" aria-hidden="true">|</span>
                <span className="text-emerald-300">AKURASI {finalResult.accuracy}%</span>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {phase === 'VICTORY' && level.level < getTotalStages() ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    onNextLevel(level.level + 1);
                  }}
                  className="jrpg-btn-gold inline-flex min-h-[44px] items-center px-5 py-2.5 font-display text-sm font-extrabold uppercase tracking-wide whitespace-nowrap"
                >
                  Lanjut Stage {String(level.level + 1).padStart(2, '0')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="jrpg-btn-gold inline-flex min-h-[44px] items-center gap-1.5 px-5 py-2.5 font-display text-sm font-extrabold uppercase tracking-wide whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Ulangi Stage {String(level.level).padStart(2, '0')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  onReturnToMap();
                }}
                className="jrpg-btn-steel inline-flex min-h-[44px] items-center px-4 py-2.5 text-sm font-semibold uppercase tracking-wide whitespace-nowrap"
              >
                Peta 3D
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  onOpenCustomize();
                }}
                className="jrpg-btn-steel inline-flex min-h-[44px] items-center px-4 py-2.5 text-sm font-semibold uppercase tracking-wide text-amber-300 whitespace-nowrap"
              >
                Toko Item
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  onOpenLeaderboard();
                }}
                className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2.5 text-sm font-semibold uppercase tracking-wide text-sky-200 whitespace-nowrap"
              >
                <Trophy className="h-4 w-4 text-amber-300" />
                <span>Peringkat</span>
              </button>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Bottom Console Live Battle & Skill Info Feed */}
      <ConsoleInfoFeed
        position="absolute"
        label={
          hoverFeed?.label ??
          (phase === 'QUIZ_ACTIVE' ? activeSkill.name : level.bossName)
        }
        message={
          hoverFeed?.text ??
          (phase === 'QUIZ_ACTIVE'
            ? isSantaiMode
              ? 'Mode Santai aktif: baca soal dengan tenang, tidak ada batas waktu.'
              : `Jawab cepat dalam ${critWindowSeconds} detik pertama untuk serangan kritis!`
            : turnHeadline)
        }
        tone={hoverFeed?.tone ?? (phase === 'DEFEAT' ? 'crimson' : 'gold')}
      />
    </div>
  );
};
