import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from 'react';
import { Coffee, Shield, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import type {
  BattleResultPayload,
  BodyStyle,
  ExplorationBonus,
  GameScreen,
  GradeLevel,
  LevelConfig,
  PlayerProfile,
  SchoolTier,
  SubjectId,
} from './types/game';
import { DEFAULT_CUSTOMIZATION, STARTER_UNLOCKED_ITEMS } from './data/customization';
import type { StudentVariant } from './data/characters';
import { DEFAULT_INVENTORY, DEFAULT_UPGRADES } from './data/itemsAndSkills';
import { getLevelByNumber } from './data/levels';
import { loadPemeranSuaraOverridesFromServer } from './data/pemeranSuara';
import { SetupScreen } from './components/SetupScreen';
import { WorldMap3D } from './components/WorldMap3D';
import { SaveLoadProgressModal } from './components/SaveLoadProgressModal';
import { StoryCodexModal, StoryCutsceneModal } from './components/StoryModal';
import {
  STORY_CHAPTERS,
  hasSeenStory,
  markStorySeen,
  personalizeLines,
  type StoryDialogueLine,
} from './data/story';
import type { AudioModalTab } from './components/AudioSettingsModal';
import { audioSettings } from './utils/audioSettings';
import {
  ADMIN_PROFILE_STORAGE_KEY,
  DEFAULT_ADMIN_TEST_FLAGS,
  clearAdminTestStorage,
  isAdminModeActive,
  registerOpenAdminCastHandler,
  resetAdminTestFlags,
  setAdminModeActive,
  setAdminTestFlags,
  type AdminTestFlags,
} from './utils/adminRuntime';
import {
  ACTIVE_PLAY_BREAK_MS,
  LIVE_CULTURE_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  SEEN_STORIES_STORAGE_KEY,
  canChallengeStageBoss,
  getBattleTimerMode,
  sanitizeLearningProgress,
  type ProgressBackupFile,
} from './utils/learningProgress';
import { soundFx } from './utils/sound';
import { voiceEngine } from './utils/voice';
import {
  loadApprovedBankSoalForStage,
  loadBankSoalAvailability,
} from './utils/bankSoalRuntime';
import { fetchStageIslandConfigSnapshot } from './utils/pengaturanPulauRuntime';
import type { StageIslandConfig } from './data/pengaturanPulau';
import type { AdminDashboardTab, AdminLaunchMode } from './admin/AdminDashboard';
import type { StudioTab } from './dev/VoiceStudioPage';
import {
  clearAllAdminSessionDrafts,
  isAdminSessionMarkedActive,
  loadAdminNavState,
  loadIslandDraftsFromSession,
  saveAdminNavState,
  saveIslandDraftsToSession,
  setAdminSessionMarkedActive,
} from './admin/AdminSessionDrafts';
import { AdminLoginModal } from './components/AdminLoginModal';
import { getTotalStages } from './data/stageContent';

const STORAGE_KEY = PROFILE_STORAGE_KEY;

function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retries = 2
): LazyExoticComponent<T> {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) => window.setTimeout(resolve, 400 * (attempt + 1)));
        }
      }
    }
    // Gagal terus biasanya karena ada deploy baru (chunk lama sudah dihapus): muat ulang halaman sekali.
    try {
      const key = 'odyssey:chunk-reload';
      const last = Number(sessionStorage.getItem(key) || 0);
      if (!last || Date.now() - last > 60_000) {
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
        return await new Promise<never>(() => {});
      }
    } catch {
      // sessionStorage tidak tersedia: lanjut lempar error ke ErrorBoundary.
    }
    throw lastError;
  });
}

// Dimuat dinamis hanya setelah login admin berhasil agar bundle siswa tetap ringan
const AdminDashboard = lazyWithRetry(() =>
  import('./admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

// Layar & modal berat dimuat saat dibuka saja agar loading pertama di HP lebih cepat
const Exploration3D = lazyWithRetry(() =>
  import('./components/Exploration3D').then((m) => ({ default: m.Exploration3D }))
);
const BossBattle3D = lazyWithRetry(() =>
  import('./components/BossBattle3D').then((m) => ({ default: m.BossBattle3D }))
);
const CustomizeScreen = lazyWithRetry(() =>
  import('./components/CustomizeScreen').then((m) => ({ default: m.CustomizeScreen }))
);
const LeaderboardScreen = lazyWithRetry(() =>
  import('./components/LeaderboardScreen').then((m) => ({ default: m.LeaderboardScreen }))
);
const PassportModal = lazyWithRetry(() =>
  import('./components/PassportModal').then((m) => ({ default: m.PassportModal }))
);
const LearningReportModal = lazyWithRetry(() =>
  import('./components/LearningReportModal').then((m) => ({ default: m.LearningReportModal }))
);
const AudioSettingsModal = lazyWithRetry(() =>
  import('./components/AudioSettingsModal').then((m) => ({ default: m.AudioSettingsModal }))
);

const EMPTY_BONUS: ExplorationBonus = {
  bonusCoins: 0,
  bonusPotions: 0,
  atkBuffPercent: 0,
  healedByNpc: false,
};

function createPlayerId(): string {
  return `pelajar_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createDefaultAdminProfile(): PlayerProfile {
  return {
    id: 'admin_test_profile',
    name: 'Uji Bima',
    schoolName: 'Mode Uji Admin',
    tier: 'SD',
    grade: 4,
    subject: 'matematika',
    coins: 500,
    xp: 0,
    totalScore: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    highestLevelUnlocked: getTotalStages(),
    completedLevels: {},
    unlockedItems: [...STARTER_UNLOCKED_ITEMS],
    customization: {
      ...DEFAULT_CUSTOMIZATION,
      bodyStyle: 'putra',
    },
    inventory: { ...DEFAULT_INVENTORY },
    upgrades: { ...DEFAULT_UPGRADES },
    discoveredCultures: [],
  };
}

function normalizeSavedProfile(parsed: Partial<PlayerProfile> | null | undefined): PlayerProfile | null {
  if (!parsed || typeof parsed !== 'object') return null;
  if (typeof parsed.name !== 'string' || !parsed.tier || !parsed.grade || !parsed.subject) {
    return null;
  }
  const tier: SchoolTier = parsed.tier === 'SMP' ? 'SMP' : 'SD';
  const gradeNum = Number(parsed.grade);
  const validGrade: GradeLevel =
    tier === 'SD'
      ? gradeNum === 5 || gradeNum === 6
        ? (gradeNum as GradeLevel)
        : 4
      : gradeNum === 8 || gradeNum === 9
        ? (gradeNum as GradeLevel)
        : 7;
  const rawCust =
    parsed.customization && typeof parsed.customization === 'object'
      ? parsed.customization
      : undefined;
  const bodyStyle: BodyStyle =
    rawCust?.bodyStyle === 'putri' || rawCust?.bodyStyle === 'hijab' || rawCust?.bodyStyle === 'putra'
      ? rawCust.bodyStyle
      : DEFAULT_CUSTOMIZATION.bodyStyle;
  const hairStyle =
    rawCust?.hairStyle === 'spiky' ||
    rawCust?.hairStyle === 'bob' ||
    rawCust?.hairStyle === 'ponytail' ||
    rawCust?.hairStyle === 'curly' ||
    rawCust?.hairStyle === 'neat' ||
    rawCust?.hairStyle === 'twin'
      ? rawCust.hairStyle
      : DEFAULT_CUSTOMIZATION.hairStyle;

  return {
    id: typeof parsed.id === 'string' && parsed.id ? parsed.id : createPlayerId(),
    name: parsed.name,
    schoolName:
      typeof parsed.schoolName === 'string'
        ? parsed.schoolName
        : tier === 'SD'
          ? 'SD Nusantara'
          : 'SMP Nusantara',
    tier,
    grade: validGrade,
    subject: parsed.subject,
    coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? parsed.coins : 150,
    xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : 0,
    totalScore:
      typeof parsed.totalScore === 'number' && Number.isFinite(parsed.totalScore)
        ? parsed.totalScore
        : 0,
    totalCorrect:
      typeof parsed.totalCorrect === 'number' && Number.isFinite(parsed.totalCorrect)
        ? parsed.totalCorrect
        : 0,
    totalAnswered:
      typeof parsed.totalAnswered === 'number' && Number.isFinite(parsed.totalAnswered)
        ? parsed.totalAnswered
        : 0,
    highestLevelUnlocked:
      typeof parsed.highestLevelUnlocked === 'number' && Number.isFinite(parsed.highestLevelUnlocked)
        ? // Jangan turunkan di bawah nilai tersimpan: jumlah stage bisa sementara 20 kalau konten tambahan gagal dimuat.
          Math.max(1, Math.min(Math.max(getTotalStages(), 500), Math.floor(parsed.highestLevelUnlocked)))
        : 1,
    completedLevels:
      parsed.completedLevels && typeof parsed.completedLevels === 'object' && !Array.isArray(parsed.completedLevels)
        ? parsed.completedLevels
        : {},
    unlockedItems: Array.isArray(parsed.unlockedItems)
      ? parsed.unlockedItems
      : [...STARTER_UNLOCKED_ITEMS],
    customization: {
      bodyStyle,
      skinTone:
        typeof rawCust?.skinTone === 'string' && rawCust.skinTone
          ? rawCust.skinTone
          : DEFAULT_CUSTOMIZATION.skinTone,
      hairStyle,
      hairColor:
        typeof rawCust?.hairColor === 'string' && rawCust.hairColor
          ? rawCust.hairColor
          : DEFAULT_CUSTOMIZATION.hairColor,
      headgear:
        typeof rawCust?.headgear === 'string' && rawCust.headgear
          ? rawCust.headgear
          : DEFAULT_CUSTOMIZATION.headgear,
      backGear:
        typeof rawCust?.backGear === 'string' && rawCust.backGear
          ? rawCust.backGear
          : DEFAULT_CUSTOMIZATION.backGear,
      weapon:
        typeof rawCust?.weapon === 'string' && rawCust.weapon
          ? rawCust.weapon
          : DEFAULT_CUSTOMIZATION.weapon,
      ...(typeof rawCust?.traditionalAttire === 'string' && rawCust.traditionalAttire
        ? { traditionalAttire: rawCust.traditionalAttire }
        : {}),
      ...(typeof rawCust?.characterVariant === 'string' && rawCust.characterVariant
        ? { characterVariant: rawCust.characterVariant }
        : {}),
      ...(rawCust?.accessory === 'peci' ||
      rawCust?.accessory === 'ikat_kepala' ||
      rawCust?.accessory === 'bunga' ||
      rawCust?.accessory === 'kacamata' ||
      rawCust?.accessory === 'pita' ||
      rawCust?.accessory === 'none'
        ? { accessory: rawCust.accessory }
        : {}),
    },
    inventory: {
      ...DEFAULT_INVENTORY,
      ...(parsed.inventory && typeof parsed.inventory === 'object' ? parsed.inventory : {}),
    },
    upgrades: {
      ...DEFAULT_UPGRADES,
      ...(parsed.upgrades && typeof parsed.upgrades === 'object' ? parsed.upgrades : {}),
    },
    discoveredCultures: Array.isArray(parsed.discoveredCultures) ? parsed.discoveredCultures : [],
    battleTimerMode: parsed.battleTimerMode,
    // Koleksi & progres belajar ikut disimpan; dulu terbuang saat reload/"Lanjutkan".
    wardrobeAttires: Array.isArray(parsed.wardrobeAttires)
      ? parsed.wardrobeAttires.filter((a) => typeof a === 'string')
      : [],
    culinaryBookDishes: Array.isArray(parsed.culinaryBookDishes)
      ? parsed.culinaryBookDishes.filter((d) => typeof d === 'string')
      : [],
    ...(parsed.learningProgress && typeof parsed.learningProgress === 'object' && !Array.isArray(parsed.learningProgress)
      ? { learningProgress: sanitizeLearningProgress(parsed.learningProgress as unknown as Record<string, unknown>) }
      : {}),
  };
}

function loadSavedProfile(storageKey: string): PlayerProfile | null {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return normalizeSavedProfile(parsed);
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function loadAdminProfile(): PlayerProfile {
  const saved = loadSavedProfile(ADMIN_PROFILE_STORAGE_KEY);
  if (saved) {
    return {
      ...saved,
      highestLevelUnlocked: getTotalStages(),
    };
  }
  return createDefaultAdminProfile();
}

export default function App() {
  const [studentProfile, setStudentProfile] = useState<PlayerProfile | null>(() =>
    loadSavedProfile(STORAGE_KEY)
  );
  const [adminProfile, setAdminProfile] = useState<PlayerProfile>(() => loadAdminProfile());
  const [adminLoginOpen, setAdminLoginOpen] = useState<boolean>(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(false);
  const initialAdminNav = useRef(loadAdminNavState()).current;
  const [adminView, setAdminView] = useState<'dashboard' | 'playing'>('dashboard');
  const [adminTab, setAdminTabState] = useState<AdminDashboardTab>(initialAdminNav.tab);
  const [adminVoiceSubTab, setAdminVoiceSubTabState] = useState<StudioTab>(
    initialAdminNav.voiceSubTab
  );
  const [adminFocusCastQuery, setAdminFocusCastQuery] = useState<string>('');
  const [adminFocusCastSeq, setAdminFocusCastSeq] = useState<number>(0);
  const [adminTestFlags, setAdminTestFlagsState] = useState<AdminTestFlags>(() => ({
    ...DEFAULT_ADMIN_TEST_FLAGS,
  }));
  const [adminOpenCultureOnMount, setAdminOpenCultureOnMount] = useState<boolean>(false);
  const [adminLaunchCounter, setAdminLaunchCounter] = useState<number>(0);
  const [stageLaunchSeq, setStageLaunchSeq] = useState<number>(0);
  const stageLaunchPendingRef = useRef<boolean>(false);
  const [activeIslandConfig, setActiveIslandConfig] = useState<StageIslandConfig | undefined>(
    undefined
  );
  const [isAdminDraftIslandRun, setIsAdminDraftIslandRun] = useState<boolean>(false);
  const [adminIslandDraftStages, setAdminIslandDraftStagesState] = useState<Record<
    number,
    StageIslandConfig
  > | null>(() => loadIslandDraftsFromSession());
  const [adminIslandSelectedStage, setAdminIslandSelectedStageState] = useState<number>(
    initialAdminNav.islandStage
  );

  const setAdminTab = useCallback((next: AdminDashboardTab) => {
    setAdminTabState(next);
    saveAdminNavState({ tab: next });
  }, []);

  const setAdminVoiceSubTab = useCallback((next: StudioTab) => {
    setAdminVoiceSubTabState(next);
    saveAdminNavState({ voiceSubTab: next });
  }, []);

  const setAdminIslandSelectedStage = useCallback((stage: number) => {
    setAdminIslandSelectedStageState(stage);
    saveAdminNavState({ islandStage: stage });
  }, []);

  const setAdminIslandDraftStages = useCallback(
    (next: Record<number, StageIslandConfig> | null) => {
      setAdminIslandDraftStagesState(next);
      saveIslandDraftsToSession(next);
    },
    []
  );

  const [screen, setScreen] = useState<GameScreen>('SETUP');
  const [setupInitialMode, setSetupInitialMode] = useState<'title' | 'create'>('title');
  const [activeLevel, setActiveLevel] = useState<LevelConfig>(() => getLevelByNumber(1));
  const [explorationBonus, setExplorationBonus] = useState<ExplorationBonus>(EMPTY_BONUS);
  const [muted, setMuted] = useState<boolean>(() => audioSettings.get().muted);
  const [audioModalTab, setAudioModalTab] = useState<AudioModalTab | null>(null);
  const [storyCodexOpen, setStoryCodexOpen] = useState<boolean>(false);
  const [passportOpen, setPassportOpen] = useState<boolean>(false);
  const [learningReportOpen, setLearningReportOpen] = useState<boolean>(false);
  const [saveLoadOpen, setSaveLoadOpen] = useState<boolean>(false);
  const [breakReminderOpen, setBreakReminderOpen] = useState<boolean>(false);
  const [liveCultureActive, setLiveCultureActive] = useState<boolean>(false);
  const activePlayMsRef = useRef<number>(0);

  const inAdminMode = adminAuthenticated;
  const profile: PlayerProfile | null = inAdminMode ? adminProfile : studentProfile;

  // Muat override pemeran-suara.json dan ketersediaan Bank Soal dari server tanpa login
  useEffect(() => {
    void loadPemeranSuaraOverridesFromServer();
    void loadBankSoalAvailability();
  }, []);

  // Jika halaman dimuat ulang saat sedang berada di Mode Admin, pulihkan sesi & tab terakhir otomatis
  useEffect(() => {
    if (!isAdminSessionMarkedActive()) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/session', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!active) return;
        if (res.ok) {
          const restoredNav = loadAdminNavState();
          setAdminAuthenticated(true);
          setAdminModeActive(true);
          setAdminProfile(loadAdminProfile());
          setAdminTabState(restoredNav.tab);
          setAdminVoiceSubTabState(restoredNav.voiceSubTab);
          setAdminIslandSelectedStageState(restoredNav.islandStage);
          setAdminIslandDraftStagesState(loadIslandDraftsFromSession());
          setAdminView('dashboard');
        } else {
          setAdminSessionMarkedActive(false);
        }
      } catch {
        // Biarkan tetap di layar awal jika server sementara tidak terjangkau
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Muat soal Bank Soal Disetujui secara latar belakang saat profil/kelas/mapel aktif berubah
  useEffect(() => {
    if (!profile) return;
    void loadApprovedBankSoalForStage(profile.grade, profile.subject);
  }, [profile?.grade, profile?.subject]);

  // Sinkronkan status Mode Admin & sakelar pengujian ke adminRuntime
  useEffect(() => {
    setAdminModeActive(inAdminMode);
  }, [inAdminMode]);

  useEffect(() => {
    setAdminTestFlags(adminTestFlags);
  }, [adminTestFlags]);

  // Saat admin mengklik badge suara di dekat subtitle, buka karakter tersebut di tab Pemeran
  useEffect(() => {
    registerOpenAdminCastHandler((characterQuery) => {
      if (!inAdminMode) return;
      audioSettings.stopAllAudioNow();
      setAdminVoiceSubTab('pemeran');
      setAdminFocusCastQuery(characterQuery);
      setAdminFocusCastSeq((n) => n + 1);
      setAdminTab('suara');
      setAdminView('dashboard');
    });
    return () => {
      registerOpenAdminCastHandler(null);
    };
  }, [inAdminMode]);

  useEffect(() => {
    if (screen !== 'EXPLORATION') {
      setLiveCultureActive(false);
    }
  }, [screen]);

  const [activeCutscene, setActiveCutscene] = useState<{
    key?: string;
    title: string;
    subtitle: string;
    lines: StoryDialogueLine[];
  } | null>(null);

  // Sync mute state with persistent audioSettings
  useEffect(() => {
    return audioSettings.subscribe((s) => {
      setMuted(s.muted);
      voiceEngine.enabled = !s.muted;
    });
  }, []);

  // Stop ALL audio immediately whenever leaving a scene or switching screen
  useEffect(() => {
    audioSettings.stopAllAudioNow();
  }, [screen, adminView, adminAuthenticated]);

  // Persist student profile locally (NEVER modified when inAdminMode is active)
  useEffect(() => {
    if (!studentProfile) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(studentProfile));
    } catch {
      // Ignore quota errors
    }
  }, [studentProfile]);

  // Persist separate admin test profile locally ONLY when authenticated in Admin Mode
  useEffect(() => {
    if (!inAdminMode) return;
    try {
      window.localStorage.setItem(ADMIN_PROFILE_STORAGE_KEY, JSON.stringify(adminProfile));
    } catch {
      // Ignore quota errors
    }
  }, [adminProfile, inAdminMode]);

  // 30-minute gentle break reminder for active students (disabled in Admin Mode)
  useEffect(() => {
    if (!studentProfile || breakReminderOpen || inAdminMode) return;
    const intervalId = window.setInterval(() => {
      if (document.hidden) return;
      activePlayMsRef.current += 5000;
      if (activePlayMsRef.current >= ACTIVE_PLAY_BREAK_MS) {
        activePlayMsRef.current = 0;
        setBreakReminderOpen(true);
      }
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [studentProfile, breakReminderOpen, inAdminMode]);

  // Auto-trigger Chapter Prologue cutscene once when entering WORLD_MAP for a newly unlocked Chapter
  useEffect(() => {
    if (!profile || screen !== 'WORLD_MAP' || activeCutscene || (inAdminMode && adminView === 'dashboard')) {
      return;
    }
    const unlockedChapters = STORY_CHAPTERS.filter((ch) => profile.highestLevelUnlocked >= ch.unlockLevel);
    const unseenChapter = unlockedChapters.find((ch) => !hasSeenStory(`chapter_prologue_${ch.chapterNum}`));
    if (unseenChapter) {
      setActiveCutscene({
        key: `chapter_prologue_${unseenChapter.chapterNum}`,
        title: `${unseenChapter.chapterCode}: ${unseenChapter.title}`,
        subtitle: unseenChapter.subtitle,
        lines: personalizeLines(unseenChapter.prologueLines, profile.name),
      });
    }
  }, [profile, screen, activeCutscene, inAdminMode, adminView]);

  // Sync student profile to Global Leaderboard API (STRICTLY skipped in Mode Admin)
  // Kiriman skor digabung (debounce) supaya tidak kena batas server; 429 dicoba ulang beberapa kali.
  const leaderboardPendingRef = useRef<PlayerProfile | null>(null);
  const leaderboardTimerRef = useRef<number | null>(null);
  const leaderboardRetryRef = useRef(0);

  const sendLeaderboardNow = useCallback(async (nextProfile: PlayerProfile): Promise<boolean> => {
    const completedCount = Object.values(nextProfile.completedLevels).filter((c) => c.completed).length;
    const totalStars = Object.values(nextProfile.completedLevels).reduce((sum, c) => sum + (Number(c?.stars) || 0), 0);
    const accuracy =
      nextProfile.totalAnswered > 0
        ? Math.round((nextProfile.totalCorrect / nextProfile.totalAnswered) * 100)
        : 0;

    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: nextProfile.id,
          name: nextProfile.name,
          schoolName: nextProfile.schoolName,
          tier: nextProfile.tier,
          grade: nextProfile.grade,
          subject: nextProfile.subject,
          highestLevel: Math.max(1, completedCount),
          totalStars,
          accuracy,
          score: nextProfile.totalScore,
          customization: nextProfile.customization,
        }),
      });
      return res.status !== 429;
    } catch {
      // Non-blocking sync
      return true;
    }
  }, []);

  const flushLeaderboard = useCallback(async () => {
    leaderboardTimerRef.current = null;
    const pending = leaderboardPendingRef.current;
    if (!pending) return;
    leaderboardPendingRef.current = null;
    const ok = await sendLeaderboardNow(pending);
    if (!ok && leaderboardRetryRef.current < 3) {
      leaderboardRetryRef.current += 1;
      // Jangan timpa data yang lebih baru yang masuk selama menunggu.
      if (!leaderboardPendingRef.current) leaderboardPendingRef.current = pending;
      if (leaderboardTimerRef.current === null) {
        leaderboardTimerRef.current = window.setTimeout(() => void flushLeaderboard(), 4000 * leaderboardRetryRef.current);
      }
      return;
    }
    leaderboardRetryRef.current = 0;
  }, [sendLeaderboardNow]);

  const syncLeaderboard = useCallback(
    async (nextProfile: PlayerProfile) => {
      if (isAdminModeActive() || nextProfile.id === 'admin_test_profile') {
        return;
      }
      leaderboardPendingRef.current = nextProfile;
      if (leaderboardTimerRef.current !== null) window.clearTimeout(leaderboardTimerRef.current);
      leaderboardTimerRef.current = window.setTimeout(() => void flushLeaderboard(), 2500);
    },
    [flushLeaderboard]
  );

  // Kirim sisa skor yang belum terkirim saat tab ditutup/disembunyikan.
  useEffect(() => {
    const flushOnHide = () => {
      if (document.visibilityState !== 'hidden') return;
      if (leaderboardTimerRef.current !== null) {
        window.clearTimeout(leaderboardTimerRef.current);
        void flushLeaderboard();
      }
    };
    document.addEventListener('visibilitychange', flushOnHide);
    return () => document.removeEventListener('visibilitychange', flushOnHide);
  }, [flushLeaderboard]);

  const handleSetupComplete = (data: {
    name: string;
    schoolName: string;
    tier: SchoolTier;
    grade: GradeLevel;
    subject: SubjectId;
    bodyStyle: BodyStyle;
    variant?: StudentVariant;
  }) => {
    const variantLook = data.variant
      ? {
          characterVariant: data.variant.id,
          skinTone: data.variant.skinTone,
          hairColor: data.variant.hairColor,
          accessory: data.variant.accessory,
        }
      : {};
    const nextProfile: PlayerProfile = studentProfile
      ? {
          ...studentProfile,
          name: data.name,
          schoolName: data.schoolName,
          tier: data.tier,
          grade: data.grade,
          subject: data.subject,
          customization: {
            ...studentProfile.customization,
            bodyStyle: data.bodyStyle,
            ...variantLook,
          },
        }
      : {
          id: createPlayerId(),
          name: data.name,
          schoolName: data.schoolName,
          tier: data.tier,
          grade: data.grade,
          subject: data.subject,
          coins: 150, // Starter coins so students can try customizing immediately
          xp: 0,
          totalScore: 0,
          totalCorrect: 0,
          totalAnswered: 0,
          highestLevelUnlocked: 1,
          completedLevels: {},
          unlockedItems: [...STARTER_UNLOCKED_ITEMS],
          customization: {
            ...DEFAULT_CUSTOMIZATION,
            bodyStyle: data.bodyStyle,
            ...variantLook,
          },
          inventory: { ...DEFAULT_INVENTORY },
          upgrades: { ...DEFAULT_UPGRADES },
          discoveredCultures: [],
        };

    setStudentProfile(nextProfile);
    setScreen('WORLD_MAP');
    void syncLeaderboard(nextProfile);
  };

  const handleUpdateProfile = useCallback(
    (updater: (prev: PlayerProfile) => PlayerProfile) => {
      if (inAdminMode) {
        setAdminProfile((prev) => ({
          ...updater(prev),
          highestLevelUnlocked: getTotalStages(),
        }));
        return;
      }
      setStudentProfile((prev) => {
        if (!prev) return prev;
        const updated = updater(prev);
        void syncLeaderboard(updated);
        return updated;
      });
    },
    [inAdminMode, syncLeaderboard]
  );

  const handleToggleTimerMode = () => {
    handleUpdateProfile((prev) => ({
      ...prev,
      battleTimerMode: getBattleTimerMode(prev) === 'santai' ? 'tantangan' : 'santai',
    }));
  };

  const handleImportBackup = useCallback(
    (backup: ProgressBackupFile): boolean => {
      if (inAdminMode) return false;
      const normalizedProfile = normalizeSavedProfile(backup.profile);
      if (!normalizedProfile) return false;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedProfile));
        // Data yang tidak ada di file cadangan dihapus, supaya progres siswa sebelumnya tidak ikut terbawa.
        if (backup.seenStories) {
          window.localStorage.setItem(
            SEEN_STORIES_STORAGE_KEY,
            JSON.stringify(backup.seenStories)
          );
        } else {
          window.localStorage.removeItem(SEEN_STORIES_STORAGE_KEY);
        }
        if (backup.liveCultureProgress) {
          window.localStorage.setItem(
            LIVE_CULTURE_STORAGE_KEY,
            JSON.stringify(backup.liveCultureProgress)
          );
        } else {
          window.localStorage.removeItem(LIVE_CULTURE_STORAGE_KEY);
        }
      } catch {
        // Ignore storage write errors
      }
      setStudentProfile(normalizedProfile);
      void syncLeaderboard(normalizedProfile);
      activePlayMsRef.current = 0;
      if (screen === 'SETUP') {
        setScreen('WORLD_MAP');
      }
      setSaveLoadOpen(false);
      return true;
    },
    [inAdminMode, screen, syncLeaderboard]
  );

  const handleStartExploration = useCallback(
    async (lvl: LevelConfig) => {
      if (stageLaunchPendingRef.current) return;
      stageLaunchPendingRef.current = true;
      let islandSnapshot: StageIslandConfig | undefined;
      try {
        const [snapshot] = await Promise.all([
          fetchStageIslandConfigSnapshot(lvl.level),
          profile ? loadApprovedBankSoalForStage(profile.grade, profile.subject) : Promise.resolve(),
        ]);
        islandSnapshot = snapshot;
      } finally {
        stageLaunchPendingRef.current = false;
      }
      setAdminOpenCultureOnMount(false);
      setIsAdminDraftIslandRun(false);
      setActiveIslandConfig(islandSnapshot);
      setActiveLevel(lvl);
      setExplorationBonus(EMPTY_BONUS);
      setStageLaunchSeq((n) => n + 1);
      setScreen('EXPLORATION');
    },
    [profile]
  );

  const handleStartDirectBattle = useCallback(
    async (lvl: LevelConfig) => {
      if (!profile || (!inAdminMode && !canChallengeStageBoss(profile, lvl.level))) {
        await handleStartExploration(lvl);
        return;
      }
      if (stageLaunchPendingRef.current) return;
      stageLaunchPendingRef.current = true;
      try {
        await loadApprovedBankSoalForStage(profile.grade, profile.subject);
      } finally {
        stageLaunchPendingRef.current = false;
      }
      setAdminOpenCultureOnMount(false);
      setActiveLevel(lvl);
      setExplorationBonus(EMPTY_BONUS);
      setStageLaunchSeq((n) => n + 1);
      setScreen('BATTLE');
    },
    [profile, inAdminMode, handleStartExploration]
  );

  const handleEnterBattleFromExploration = (bonus: ExplorationBonus) => {
    setAdminOpenCultureOnMount(false);
    setExplorationBonus(bonus);
    setStageLaunchSeq((n) => n + 1);
    setScreen('BATTLE');
  };

  const handleDiscoverCulture = useCallback(
    (levelNum: number) => {
      if (inAdminMode) {
        setAdminProfile((prev) => {
          const existing = prev.discoveredCultures ?? [];
          if (existing.includes(levelNum)) return prev;
          return {
            ...prev,
            highestLevelUnlocked: getTotalStages(),
            discoveredCultures: [...existing, levelNum],
          };
        });
        return;
      }
      setStudentProfile((prev) => {
        if (!prev) return prev;
        const existing = prev.discoveredCultures ?? [];
        if (existing.includes(levelNum)) return prev;
        return {
          ...prev,
          discoveredCultures: [...existing, levelNum],
        };
      });
    },
    [inAdminMode]
  );

  const handleBattleFinish = useCallback(
    (result: BattleResultPayload) => {
      const applyResult = (prev: PlayerProfile, keepAllUnlocked: boolean): PlayerProfile => {
        const prevLevelProg = prev.completedLevels[result.levelNumber];
        const updatedLevelProg = result.won
          ? {
              completed: true,
              stars: Math.max(prevLevelProg?.stars ?? 0, result.stars) as 0 | 1 | 2 | 3,
              bestScore: Math.max(prevLevelProg?.bestScore ?? 0, result.scoreEarned),
              bestAccuracy: Math.max(prevLevelProg?.bestAccuracy ?? 0, result.accuracy),
            }
          : prevLevelProg ?? {
              completed: false,
              stars: 0 as const,
              bestScore: 0,
              bestAccuracy: 0,
            };

        const nextUnlocked = keepAllUnlocked
          ? getTotalStages()
          : result.won
            ? Math.max(prev.highestLevelUnlocked, Math.min(getTotalStages(), result.levelNumber + 1))
            : prev.highestLevelUnlocked;

        return {
          ...prev,
          coins: prev.coins + result.coinsEarned,
          xp: prev.xp + result.xpEarned,
          // Skor peringkat hanya naik saat rekor terbaik stage naik, supaya mengulang
          // stage (atau kalah berulang) tidak bisa dipakai menimbun skor.
          totalScore:
            prev.totalScore +
            Math.max(0, (updatedLevelProg.bestScore ?? 0) - (prevLevelProg?.bestScore ?? 0)),
          totalCorrect: prev.totalCorrect + result.correctCount,
          totalAnswered: prev.totalAnswered + result.answeredCount,
          highestLevelUnlocked: nextUnlocked,
          completedLevels: {
            ...prev.completedLevels,
            [result.levelNumber]: updatedLevelProg,
          },
          inventory: result.remainingInventory ?? prev.inventory ?? { ...DEFAULT_INVENTORY },
          upgrades: prev.upgrades ?? { ...DEFAULT_UPGRADES },
        };
      };

      if (inAdminMode) {
        setAdminProfile((prev) => applyResult(prev, true));
        return;
      }

      setStudentProfile((prev) => {
        if (!prev) return prev;
        const updated = applyResult(prev, false);
        void syncLeaderboard(updated);
        return updated;
      });
    },
    [inAdminMode, syncLeaderboard]
  );

  const handleAdminLoginSuccess = useCallback(() => {
    const savedNav = loadAdminNavState();
    setAdminLoginOpen(false);
    setAdminAuthenticated(true);
    setAdminModeActive(true);
    setAdminSessionMarkedActive(true);
    setAdminProfile(loadAdminProfile());
    setAdminTestFlagsState({ ...DEFAULT_ADMIN_TEST_FLAGS });
    setAdminTabState(savedNav.tab);
    setAdminVoiceSubTabState(savedNav.voiceSubTab);
    setAdminIslandSelectedStageState(savedNav.islandStage);
    setAdminIslandDraftStagesState(loadIslandDraftsFromSession());
    setAdminView('dashboard');
  }, []);

  const handleAdminLogout = useCallback(async (preserveDrafts = false) => {
    audioSettings.stopAllAudioNow();
    if (!preserveDrafts) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          credentials: 'same-origin',
        });
      } catch {
        // Tetap keluar dari tampilan admin meskipun jaringan terputus
      }
      clearAllAdminSessionDrafts();
      setAdminIslandDraftStagesState(null);
    }
    setAdminSessionMarkedActive(false);
    setAdminAuthenticated(false);
    setAdminModeActive(false);
    resetAdminTestFlags();
    setAdminTestFlagsState({ ...DEFAULT_ADMIN_TEST_FLAGS });
    setIsAdminDraftIslandRun(false);
    setActiveIslandConfig(undefined);
    setAdminView('dashboard');
    setAdminOpenCultureOnMount(false);
    setActiveCutscene(null);
    setLiveCultureActive(false);
    setSetupInitialMode('title');
    setScreen('SETUP');
    if (preserveDrafts) {
      setAdminLoginOpen(true);
    }
    void loadBankSoalAvailability();
  }, []);

  const handleAdminResetProfile = useCallback(() => {
    clearAdminTestStorage();
    const fresh = createDefaultAdminProfile();
    setAdminProfile(fresh);
    setAdminTestFlagsState({ ...DEFAULT_ADMIN_TEST_FLAGS });
    resetAdminTestFlags();
  }, []);

  const handleAdminLaunchStage = useCallback(
    async (
      levelNumber: number,
      mode: AdminLaunchMode,
      draftIslandConfig?: StageIslandConfig
    ) => {
      audioSettings.stopAllAudioNow();
      const [islandSnapshot] = await Promise.all([
        draftIslandConfig
          ? Promise.resolve({
              ...draftIslandConfig,
              peti: draftIslandConfig.peti.map((c) => ({ ...c })),
            })
          : fetchStageIslandConfigSnapshot(levelNumber),
        loadApprovedBankSoalForStage(adminProfile.grade, adminProfile.subject),
      ]);
      const targetLevel = getLevelByNumber(levelNumber);
      setActiveLevel(targetLevel);
      setActiveIslandConfig(islandSnapshot);
      setIsAdminDraftIslandRun(Boolean(draftIslandConfig));
      setExplorationBonus(EMPTY_BONUS);
      setActiveCutscene(null);
      setAdminLaunchCounter((c) => c + 1);
      setStageLaunchSeq((n) => n + 1);
      if (mode === 'boss') {
        setAdminOpenCultureOnMount(false);
        setScreen('BATTLE');
      } else if (mode === 'culture') {
        setAdminOpenCultureOnMount(true);
        setScreen('EXPLORATION');
      } else {
        setAdminOpenCultureOnMount(false);
        setScreen('EXPLORATION');
      }
      setAdminView('playing');
    },
    [adminProfile.grade, adminProfile.subject]
  );

  const handleReturnToAdminDashboard = useCallback(() => {
    audioSettings.stopAllAudioNow();
    setActiveCutscene(null);
    setLiveCultureActive(false);
    setAdminOpenCultureOnMount(false);
    setIsAdminDraftIslandRun(false);
    setAdminView('dashboard');
  }, []);

  const toggleMute = () => {
    const next = !audioSettings.get().muted;
    audioSettings.update({ muted: next });
    soundFx.muted = next;
    voiceEngine.enabled = !next;
    if (next) {
      audioSettings.stopAllAudioNow();
    } else {
      soundFx.click();
    }
  };

  // Halaman Mode Admin (dimuat dinamis hanya setelah login berhasil)
  if (inAdminMode && adminView === 'dashboard') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#070E1A] text-sm font-bold text-slate-200">
            Memuat halaman Mode Admin...
          </div>
        }
      >
        <AdminDashboard
          activeTab={adminTab}
          onTabChange={setAdminTab}
          adminProfile={adminProfile}
          onUpdateAdminProfile={(updater) =>
            setAdminProfile((prev) => ({ ...updater(prev), highestLevelUnlocked: getTotalStages() }))
          }
          onResetAdminProfile={handleAdminResetProfile}
          testFlags={adminTestFlags}
          onChangeTestFlags={setAdminTestFlagsState}
          onLaunchStage={handleAdminLaunchStage}
          adminIslandDraftStages={adminIslandDraftStages}
          onChangeAdminIslandDraftStages={setAdminIslandDraftStages}
          adminIslandSelectedStage={adminIslandSelectedStage}
          onSelectAdminIslandStage={setAdminIslandSelectedStage}
          onLogout={() => void handleAdminLogout(false)}
          voiceSubTab={adminVoiceSubTab}
          onVoiceSubTabChange={setAdminVoiceSubTab}
          focusCharacterQuery={adminFocusCastQuery}
          focusSeq={adminFocusCastSeq}
          onAuthExpired={() => void handleAdminLogout(true)}
        />
      </Suspense>
    );
  }

  // Console Title Front Page & Character Creation Screen (Siswa)
  if (!profile || (!inAdminMode && screen === 'SETUP')) {
    return (
      <div className={learningReportOpen ? 'print:bg-white' : undefined}>
        <div className={learningReportOpen ? 'print:hidden' : undefined}>
          <SetupScreen
            savedProfile={studentProfile}
            initialMode={setupInitialMode}
            muted={muted}
            onToggleMute={toggleMute}
            onOpenAudioSettings={() => setAudioModalTab('pengaturan')}
            onOpenAudioCredits={() => setAudioModalTab('kredit')}
            onOpenAdminLogin={() => setAdminLoginOpen(true)}
            onContinue={studentProfile ? () => setScreen('WORLD_MAP') : undefined}
            onOpenLeaderboard={studentProfile ? () => setScreen('LEADERBOARD') : undefined}
            onOpenPassport={studentProfile ? () => setPassportOpen(true) : undefined}
            onOpenLearningReport={studentProfile ? () => setLearningReportOpen(true) : undefined}
            onOpenSaveLoad={() => setSaveLoadOpen(true)}
            onComplete={handleSetupComplete}
          />
          {audioModalTab && (
            <Suspense fallback={null}>
              <AudioSettingsModal initialTab={audioModalTab} onClose={() => setAudioModalTab(null)} />
            </Suspense>
          )}
          {passportOpen && studentProfile && (
            <Suspense fallback={null}>
              <PassportModal profile={studentProfile} onClose={() => setPassportOpen(false)} />
            </Suspense>
          )}
          {saveLoadOpen && (
            <SaveLoadProgressModal
              profile={studentProfile}
              onImportBackup={handleImportBackup}
              onClose={() => setSaveLoadOpen(false)}
            />
          )}
          {adminLoginOpen && (
            <AdminLoginModal
              onClose={() => setAdminLoginOpen(false)}
              onLoginSuccess={handleAdminLoginSuccess}
            />
          )}
        </div>
        {learningReportOpen && studentProfile && (
          <Suspense fallback={null}>
            <LearningReportModal
              profile={studentProfile}
              onClose={() => setLearningReportOpen(false)}
            />
          </Suspense>
        )}
      </div>
    );
  }

  const nextPlayableLevel = getLevelByNumber(Math.min(profile.highestLevelUnlocked, getTotalStages()));
  const hideTopNav = screen === 'EXPLORATION' && liveCultureActive;
  const isFullViewport3DScreen =
    screen === 'WORLD_MAP' || screen === 'EXPLORATION' || screen === 'BATTLE';

  return (
    <div
      className={`flex flex-col bg-[#070D17] text-slate-100 ${
        isFullViewport3DScreen ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'
      } ${learningReportOpen ? 'print:h-auto print:min-h-0 print:overflow-visible print:bg-white' : ''}`}
    >
      {/* Strip tipis khusus saat Mode Admin dipakai bermain (selalu terlihat, tidak tertimpa adegan/HUD) */}
      {inAdminMode && (
        <div className="z-[60] flex min-h-[44px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-amber-400/50 bg-amber-950/95 px-3 py-1.5 text-xs text-amber-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-amber-400 px-2 py-0.5 font-mono text-xs font-black text-slate-950">
              <Shield className="h-3.5 w-3.5" />
              MODE ADMIN
            </span>
            <span className="hidden text-amber-100 sm:inline">
              Stage {activeLevel.level} ({activeLevel.name}) · Profil Uji Terpisah
              {isAdminDraftIslandRun ? ' · Uji Draf Pulau (Belum Disimpan)' : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={handleReturnToAdminDashboard}
            className="min-h-[36px] rounded-lg border border-amber-300/60 bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-100 hover:bg-amber-400/35 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Kembali ke Admin
          </button>
        </div>
      )}

      {/* Strict 3-Zone Bandai Namco Console Top Navigation Bar */}
      {!hideTopNav && (
        <header
          className={`sticky top-0 z-40 shrink-0 border-b border-amber-500/30 bg-[#070D17]/88 ${
            learningReportOpen ? 'print:hidden' : ''
          }`}
        >
          <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-1.5 px-2.5 sm:h-16 sm:gap-6 sm:px-6">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              type="button"
              onClick={() => {
                soundFx.click();
                setScreen('WORLD_MAP');
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center font-display text-sm font-extrabold uppercase tracking-[0.03em] text-white whitespace-nowrap sm:text-lg sm:tracking-[0.08em]"
            >
              <span>
                Odyssey <span className="text-amber-400">Pelajar</span>
              </span>
            </button>

            {/* Zone 2: 4 Clean Single-Line Nav Links */}
            <nav className="hidden items-center gap-2.5 text-sm font-bold uppercase tracking-[0.05em] md:flex lg:gap-5 xl:gap-6 xl:tracking-[0.08em]">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setScreen('WORLD_MAP');
                }}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-b-2 px-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  screen === 'WORLD_MAP' || screen === 'EXPLORATION' || screen === 'BATTLE'
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                Peta<span className="hidden xl:inline">&nbsp;Indonesia</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setScreen('CUSTOMIZE');
                }}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-b-2 px-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  screen === 'CUSTOMIZE'
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                Studio<span className="hidden xl:inline">&nbsp;&amp; Item</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setScreen('LEADERBOARD');
                }}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-b-2 px-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  screen === 'LEADERBOARD'
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                Peringkat<span className="hidden xl:inline">&nbsp;Global</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  if (inAdminMode) {
                    handleReturnToAdminDashboard();
                  } else {
                    setSetupInitialMode('title');
                    setScreen('SETUP');
                  }
                }}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-b-2 border-transparent px-1.5 text-slate-300 transition-colors hover:text-white whitespace-nowrap shrink-0"
              >
                Menu<span className="hidden xl:inline">&nbsp;Utama</span>
              </button>
            </nav>

            {/* Zone 3: Compact Audio/Graphics Controls + 1 Primary Console CTA */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setAudioModalTab('pengaturan');
                }}
                title="Pengaturan Suara & Grafis"
                aria-label="Pengaturan Suara dan Grafis"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#0D1A2D] px-2 text-sm font-bold text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-300 sm:px-2.5"
              >
                <SlidersHorizontal className="h-4 w-4 text-amber-300" />
                <span className="hidden xl:inline">Suara &amp; Grafis</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  handleStartExploration(nextPlayableLevel);
                }}
                className="jrpg-btn-gold inline-flex min-h-[44px] shrink-0 items-center px-2.5 py-2 font-mono text-sm font-extrabold uppercase tracking-wide whitespace-nowrap sm:px-4 sm:tracking-wider"
              >
                Stage {String(nextPlayableLevel.level).padStart(2, '0')}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Mobile Compact Navigation Row */}
      {!hideTopNav && (
        <div
          className={`flex shrink-0 items-center justify-around border-b border-amber-500/20 bg-[#0B1524] px-2 py-1 font-mono text-sm font-bold uppercase tracking-wide md:hidden ${
            learningReportOpen ? 'print:hidden' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => setScreen('WORLD_MAP')}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 ${
              screen === 'WORLD_MAP' || screen === 'EXPLORATION' || screen === 'BATTLE'
                ? 'text-amber-300'
                : 'text-slate-300'
            }`}
          >
            Peta
          </button>
          <button
            type="button"
            onClick={() => setScreen('CUSTOMIZE')}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 ${
              screen === 'CUSTOMIZE' ? 'text-amber-300' : 'text-slate-300'
            }`}
          >
            Studio
          </button>
          <button
            type="button"
            onClick={() => setScreen('LEADERBOARD')}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 ${
              screen === 'LEADERBOARD' ? 'text-amber-300' : 'text-slate-300'
            }`}
          >
            Peringkat
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              if (inAdminMode) {
                handleReturnToAdminDashboard();
              } else {
                setSetupInitialMode('title');
                setScreen('SETUP');
              }
            }}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 text-slate-300"
          >
            Menu
          </button>
        </div>
      )}

      {/* Main Active Screen */}
      <main
        className={`relative flex min-h-0 flex-1 flex-col ${
          learningReportOpen ? 'print:hidden' : ''
        }`}
      >
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center bg-[#1D0C4F] font-display text-lg font-bold text-amber-200">
              Memuat petualangan...
            </div>
          }
        >
        {screen === 'WORLD_MAP' && (
          <WorldMap3D
            profile={profile}
            onStartExploration={handleStartExploration}
            onStartDirectBattle={handleStartDirectBattle}
            onOpenCustomize={() => setScreen('CUSTOMIZE')}
            onOpenLeaderboard={() => setScreen('LEADERBOARD')}
            onOpenStoryCodex={() => setStoryCodexOpen(true)}
            onOpenPassport={() => setPassportOpen(true)}
            onOpenLearningReport={() => setLearningReportOpen(true)}
            onOpenSaveLoad={() => setSaveLoadOpen(true)}
            onToggleTimerMode={handleToggleTimerMode}
          />
        )}

        {screen === 'EXPLORATION' && (
          <Exploration3D
            key={`explore3d-lv-${activeLevel.level}-${adminLaunchCounter}-${stageLaunchSeq}`}
            profile={profile}
            level={activeLevel}
            onEnterBossBattle={handleEnterBattleFromExploration}
            onExitToMap={() => (inAdminMode ? handleReturnToAdminDashboard() : setScreen('WORLD_MAP'))}
            onDiscoverCulture={handleDiscoverCulture}
            onUpdateProfile={handleUpdateProfile}
            onOpenAudioSettings={() => setAudioModalTab('pengaturan')}
            onLiveCultureActiveChange={setLiveCultureActive}
            initialOpenLiveCulture={inAdminMode && adminOpenCultureOnMount}
            adminTestFlags={inAdminMode ? adminTestFlags : undefined}
            islandConfig={activeIslandConfig}
          />
        )}

        {screen === 'BATTLE' && (
          <BossBattle3D
            key={`battle3d-lv-${activeLevel.level}-${adminLaunchCounter}-${stageLaunchSeq}`}
            profile={profile}
            level={activeLevel}
            explorationBonus={explorationBonus}
            onBattleFinish={handleBattleFinish}
            onUpdateProfile={handleUpdateProfile}
            onNextLevel={(nextNum) => void handleStartExploration(getLevelByNumber(nextNum))}
            onReturnToMap={() => (inAdminMode ? handleReturnToAdminDashboard() : setScreen('WORLD_MAP'))}
            onOpenCustomize={() => setScreen('CUSTOMIZE')}
            onOpenLeaderboard={() => setScreen('LEADERBOARD')}
            isAdminMode={inAdminMode}
            adminTestFlags={inAdminMode ? adminTestFlags : undefined}
          />
        )}

        {screen === 'CUSTOMIZE' && (
          <CustomizeScreen
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onBack={() => setScreen('WORLD_MAP')}
          />
        )}

        {screen === 'LEADERBOARD' && (
          <LeaderboardScreen profile={profile} onBack={() => setScreen('WORLD_MAP')} />
        )}
        </Suspense>
      </main>

      {/* Quiet Footer on Leaderboard page */}
      {screen === 'LEADERBOARD' && (
        <footer
          className={`border-t border-amber-500/15 bg-[#050A12] py-4 ${
            learningReportOpen ? 'print:hidden' : ''
          }`}
        >
          <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 font-mono text-sm text-slate-300 sm:px-6">
            <span>ODYSSEY PELAJAR NUSANTARA 3D · KURIKULUM SD &amp; SMP</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setAudioModalTab('kredit');
                }}
                className="inline-flex min-h-[44px] items-center px-2 font-semibold text-slate-200 transition-colors hover:text-amber-300"
              >
                KREDIT SUARA
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-2 font-semibold text-slate-200 transition-colors hover:text-amber-300"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                <span>{muted ? 'AUDIO MATI' : 'AUDIO AKTIF'}</span>
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Story Codex Modal */}
      {storyCodexOpen && (
        <StoryCodexModal
          profile={profile}
          onClose={() => setStoryCodexOpen(false)}
          onReplayCutscene={(title, subtitle, lines) => {
            setStoryCodexOpen(false);
            setActiveCutscene({ title, subtitle, lines });
          }}
        />
      )}

      {/* Chapter Prologue / Replay Story Cutscene Modal */}
      {activeCutscene && (
        <StoryCutsceneModal
          title={activeCutscene.title}
          subtitle={activeCutscene.subtitle}
          lines={activeCutscene.lines}
          profile={profile}
          onComplete={() => {
            if (activeCutscene.key) markStorySeen(activeCutscene.key);
            setActiveCutscene(null);
          }}
        />
      )}

      {/* Audio Volume Settings & Kredit Suara Modal */}
      {audioModalTab && (
        <Suspense fallback={null}>
          <AudioSettingsModal initialTab={audioModalTab} onClose={() => setAudioModalTab(null)} />
        </Suspense>
      )}

      {/* Paspor Nusantara Modal */}
      {passportOpen && (
        <Suspense fallback={null}>
          <PassportModal profile={profile} onClose={() => setPassportOpen(false)} />
        </Suspense>
      )}

      {/* Laporan Belajar Modal */}
      {learningReportOpen && (
        <Suspense fallback={null}>
          <LearningReportModal profile={profile} onClose={() => setLearningReportOpen(false)} />
        </Suspense>
      )}

      {/* Simpan & Muat Progres File Modal */}
      {saveLoadOpen && !inAdminMode && (
        <SaveLoadProgressModal
          profile={profile}
          onImportBackup={handleImportBackup}
          onClose={() => setSaveLoadOpen(false)}
        />
      )}

      {/* 30-Minute Gentle Break Reminder Modal */}
      {breakReminderOpen && !inAdminMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040912]/82 p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Pengingat Istirahat 30 Menit"
        >
          <div className="jrpg-frame w-full max-w-md space-y-4 p-5 text-slate-100 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-emerald-400/50 bg-emerald-950/75 text-emerald-300">
                <Coffee className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-extrabold text-emerald-300">
                  Waktunya Istirahat Sebentar
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  Hebat, {profile.name}! Kamu sudah aktif bermain dan belajar selama 30 menit. Yuk
                  istirahatkan matamu sejenak, regangkan tangan dan bahu, serta minum segelas air
                  putih sebelum melanjutkan petualangan.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  activePlayMsRef.current = 0;
                  setBreakReminderOpen(false);
                  setSaveLoadOpen(true);
                }}
                className="jrpg-btn-steel inline-flex min-h-[44px] items-center px-4 py-2 text-sm font-bold"
              >
                Simpan Progres ke File
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  activePlayMsRef.current = 0;
                  setBreakReminderOpen(false);
                }}
                className="jrpg-btn-gold inline-flex min-h-[44px] items-center px-4 py-2 font-display text-sm font-extrabold"
              >
                Saya Sudah Istirahat, Lanjut
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
