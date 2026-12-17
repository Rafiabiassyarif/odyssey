import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getActiveLiveCultureStorageKey,
  getAdminTestFlags,
  isAdminModeActive,
} from '../utils/adminRuntime';
import {
  Anchor,
  ArrowRight,
  BookOpen,
  Check,
  CloudRain,
  Compass,
  Flame,
  Footprints,
  Globe,
  Hammer,
  Landmark,
  LogOut,
  Mic,
  MicOff,
  Music,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shirt,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Umbrella,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import type {
  CultureCameraTargetId,
  CultureReplyOption,
  CultureSceneDefinition,
  CultureStopId,
  CultureWaypointId,
} from '../data/cultureScenes/types';
import type { IslandLandmarkSite } from '../data/indonesiaLandmarks';
import {
  getCulinaryDishById,
  type AcehIngredientId,
} from '../data/culinaryBook';
import {
  ATTIRE_ZONE_LABELS,
  getAttirePartsForStyle,
  getTraditionalAttireById,
  type AcehAttirePartId,
  type AttireBodyZone,
} from '../data/traditionalAttire';
import type { BodyStyle, TraditionalAttireId, TraditionalDishId } from '../types/game';
import type { GuideGesture } from '../three/buildTraditionalNpc3D';
import type { ChefGesture } from '../three/buildWarungMieAceh3D';
import type { RumohAcehPartId } from '../three/buildIndonesianLandmarks3D';
import { audioSettings } from '../utils/audioSettings';
import { shuffleQuestionListOptions } from '../utils/quizShuffle';
import { soundFx } from '../utils/sound';
import {
  matchSpokenChoiceIndex,
  voiceEngine,
  type VoiceEmotionTone,
  type VoicePlaybackState,
} from '../utils/voice';
import { DevVoiceSourceBadge } from './DevVoiceSourceBadge';
import { DishIllustrationSvg } from './DishIllustrationSvg';

export type AttireInteractionEvent =
  | { kind: 'pick_part'; partId: AcehAttirePartId; seq: number }
  | { kind: 'tap_zone'; zone: AttireBodyZone; seq: number }
  | { kind: 'drop_on_zone'; partId: AcehAttirePartId; zone: AttireBodyZone; seq: number };

export type WarungInteractionEvent =
  | { kind: 'tap_ingredient'; ingredientId: AcehIngredientId; seq: number }
  | { kind: 'tap_cook_action'; seq: number };

export interface LiveCulture3DDirective {
  scene: CultureSceneDefinition;
  waypointId: CultureWaypointId;
  cameraTargetId: CultureCameraTargetId;
  gesture: GuideGesture;
  emotion: VoiceEmotionTone;
  highlightPart: RumohAcehPartId | null;
  stairCount: number;
  rainActive: boolean;
  ukiranZoomed: boolean;
  bubbleText: string | null;
  /** Traditional attire preview override while fitting or celebrating at the mirror */
  attirePreviewId?: TraditionalAttireId | null;
  fittedPartIds?: AcehAttirePartId[];
  activeDisplayPartId?: AcehAttirePartId | null;
  selectedDisplayPartId?: AcehAttirePartId | null;
  mirrorSpinActive?: boolean;
  /** Warung Mie Aceh 3D cooking & tasting directives */
  warungCookStage?: number;
  enlargedIngredientId?: AcehIngredientId | null;
  featuredIngredients?: AcehIngredientId[];
  warungActionSeq?: number;
  tastingActive?: boolean;
  chefSpeaking?: boolean;
  chefGesture?: ChefGesture;
  chefBubbleText?: string | null;
  /** Active attire & dish IDs so 3D Sanggar Busana & Warung can swap cleanly on multi-culture stages (e.g. Stage 5 Betawi -> Sunda) */
  activeAttireId?: Exclude<TraditionalAttireId, 'none'> | null;
  activeDishId?: TraditionalDishId | null;
  /** Secondary guide (e.g. Teh Neng in Stage 5 Betawi & Sunda) speaking & bubble */
  secondaryGuideSpeaking?: boolean;
  secondaryGuideBubbleText?: string | null;
  /** Iconic landmark guide speaking & bubble when visiting situs ikonik */
  monumentGuideSpeaking?: boolean;
  monumentBubbleText?: string | null;
  /** Active graceful Tor-tor dance motion in 3D during Stage 2 Gondang beat */
  tortorDancing?: boolean;
}

export interface LiveCultureProgressRecord {
  completedStops: CultureStopId[];
  tourCompleted: boolean;
  quizCompleted: boolean;
  lastStepId: string;
  updatedAt: number;
}

export function loadLiveCultureProgress(sceneId: string): LiveCultureProgressRecord | null {
  try {
    const raw = window.localStorage.getItem(getActiveLiveCultureStorageKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, LiveCultureProgressRecord>;
    return parsed?.[sceneId] ?? null;
  } catch {
    return null;
  }
}

export function saveLiveCultureProgress(sceneId: string, record: LiveCultureProgressRecord) {
  try {
    const key = getActiveLiveCultureStorageKey();
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as Record<string, LiveCultureProgressRecord>) : {};
    parsed[sceneId] = record;
    window.localStorage.setItem(key, JSON.stringify(parsed));
  } catch {
    // ignore storage quota errors
  }
}

interface LiveCultureSceneProps {
  scene: CultureSceneDefinition;
  site: IslandLandmarkSite;
  bodyStyle: BodyStyle;
  alreadyQuizCompleted: boolean;
  /** Latest 3D object tap forwarded from Exploration3D raycaster */
  partTapEvent: { part: RumohAcehPartId; seq: number } | null;
  /** Latest 3D Sanggar Busana drag/tap event forwarded from Exploration3D */
  attireInteractionEvent: AttireInteractionEvent | null;
  /** Latest 3D Warung Mie Aceh ingredient/wok tap forwarded from Exploration3D */
  warungInteractionEvent: WarungInteractionEvent | null;
  /** Pushes 3D camera, guide walk/gesture, highlight, rain, carving, attire, and warung state to Exploration3D */
  onDirectiveChange: (directive: LiveCulture3DDirective) => void;
  /** Unlocks attire in Lemari Nusantara and optionally equips it for exploration */
  onUnlockAndEquipAttire: (attireId: Exclude<TraditionalAttireId, 'none'>, equipNow: boolean) => void;
  /** Saves a finished traditional dish to the player's Buku Rasa Nusantara collection */
  onUnlockCulinaryDish: (dishId: TraditionalDishId) => void;
  /** Gently returns a wrongly placed 3D display piece back to its stand */
  onTriggerWrongPartReturn?: (partId: AcehAttirePartId) => void;
  /** Starting section when opening live culture mode ('house' starts at step 0, 'situs' jumps directly to Situs Ikonik) */
  initialSection?: 'house' | 'situs';
  /** Called once when the student actually visits the Traditional House or Situs Ikonik section */
  onVisitedPlace?: (place: 'house' | 'situs') => void;
  /** Called when player completes the in-world cultural quiz */
  onCompleteQuiz: (score: number, total: number, visitedPlaces: { house: boolean; situs: boolean }) => void;
  /** Optional callback when player practices a regional greeting */
  onGreetingPracticed?: (level: number, phrase: string, meaning: string, audioId?: string) => void;
  /** Opens the audio volume & Kredit Suara modal */
  onOpenAudioSettings?: () => void;
  /** Reports measured bottom interactive dock height (px) so 3D camera keeps faces clearly above panel */
  onBottomPanelHeightChange?: (px: number) => void;
  /** Exits live culture mode and restores normal third-person exploration camera */
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const ATTIRE_ZONES: AttireBodyZone[] = ['kepala', 'badan', 'pinggang'];

function mapGuideToChefGesture(gesture: GuideGesture): ChefGesture {
  if (gesture === 'melambai') return 'melambai';
  if (gesture === 'memberi_salam') return 'memberi_salam';
  if (gesture === 'tertawa') return 'tertawa';
  if (gesture === 'menjelaskan' || gesture === 'menunjuk') return 'menjelaskan';
  return 'diam';
}

export const LiveCultureScene: React.FC<LiveCultureSceneProps> = ({
  scene,
  site,
  bodyStyle,
  alreadyQuizCompleted,
  partTapEvent,
  attireInteractionEvent,
  warungInteractionEvent,
  onDirectiveChange,
  onUnlockAndEquipAttire,
  onUnlockCulinaryDish,
  onTriggerWrongPartReturn,
  initialSection = 'house',
  onVisitedPlace,
  onCompleteQuiz,
  onGreetingPracticed,
  onOpenAudioSettings,
  onBottomPanelHeightChange,
  onExit,
}) => {
  const savedInitial = useMemo(() => loadLiveCultureProgress(scene.sceneId), [scene.sceneId]);
  const initialStepIndex = useMemo(() => {
    if (initialSection === 'situs') {
      const idx = scene.steps.findIndex(
        (s) => s.perhentian === 'situs' || s.titikTujuan === 'situs' || s.pembicaraRole === 'monument_guide'
      );
      if (idx >= 0) return idx;
    }
    // Lanjutkan tur rumah adat dari langkah terakhir yang tersimpan (kalau tur belum tuntas).
    if (savedInitial && !savedInitial.tourCompleted && savedInitial.lastStepId) {
      const idx = scene.steps.findIndex((s) => s.id === savedInitial.lastStepId);
      if (idx > 0) return idx;
    }
    return 0;
  }, [initialSection, savedInitial, scene.steps]);
  const stepStripRef = useRef<HTMLDivElement | null>(null);
  const stepItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const bottomDockRef = useRef<HTMLDivElement | null>(null);
  const visitedPlacesRef = useRef<{ house: boolean; situs: boolean }>({ house: false, situs: false });

  const [phase, setPhase] = useState<'tour' | 'quiz' | 'done'>('tour');
  const [stepIdx, setStepIdx] = useState<number>(initialStepIndex);
  const [selectedReply, setSelectedReply] = useState<CultureReplyOption | null>(null);
  const [stairCount, setStairCount] = useState(0);
  const [completedStops, setCompletedStops] = useState<CultureStopId[]>(
    () => savedInitial?.completedStops ?? []
  );

  // Sanggar Busana (Traditional Attire Fitting & Mirror Reveal) state
  const [attirePartIdx, setAttirePartIdx] = useState(0);
  const [fittedParts, setFittedParts] = useState<AcehAttirePartId[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<AcehAttirePartId | null>(null);
  const [attireFeedback, setAttireFeedback] = useState<{
    text: string;
    emotion: VoiceEmotionTone;
    gesture: GuideGesture;
    bubble: string;
    audioId: string;
    kind: 'wrong' | 'right';
  } | null>(null);
  const [wearAttireExploring, setWearAttireExploring] = useState(true);

  // Generalized interactive traditional-house part counter (Stages 2–4)
  const [houseActionCount, setHouseActionCount] = useState(0);
  const [houseActionNote, setHouseActionNote] = useState<string | null>(null);

  // Stage 2 signature action: Tari Tor-tor mengikuti irama Gondang
  const [tortorHits, setTortorHits] = useState(0);
  const [tortorDone, setTortorDone] = useState(false);
  const [tortorCursor, setTortorCursor] = useState(50);
  const [tortorNote, setTortorNote] = useState<string | null>(null);
  const tortorCursorRef = useRef(50);

  // Stage 4 signature action: Menyusun Motif Songket Palembang
  const [songketPlacedIds, setSongketPlacedIds] = useState<string[]>([]);
  const [songketDone, setSongketDone] = useState(false);
  const [songketNote, setSongketNote] = useState<string | null>(null);

  // Stage 5 Betawi signature action: Membalik Kerak Telor di atas bara arang
  const [kerakFlips, setKerakFlips] = useState(0);
  const [kerakDone, setKerakDone] = useState(false);
  const [kerakFlipping, setKerakFlipping] = useState(false);
  const [kerakNote, setKerakNote] = useState<string | null>(null);

  // Stage 5 Sunda signature action: Bermain Angklung (5 nada pentatonis Da-Mi-Na-Ti-La)
  const [angklungHits, setAngklungHits] = useState(0);
  const [angklungDone, setAngklungDone] = useState(false);
  const [angklungActiveIdx, setAngklungActiveIdx] = useState<number | null>(null);
  const [angklungNote, setAngklungNote] = useState<string | null>(null);

  // Stage 6 Jawa signature action: Membatik dengan Canting (6 titik garis motif Parang)
  const [batikCount, setBatikCount] = useState(0);
  const [batikDone, setBatikDone] = useState(false);
  const [batikNote, setBatikNote] = useState<string | null>(null);
  const batikDraggingRef = useRef(false);

  // Stage 6 Borobudur signature action: Menghidupkan 3 panel relief Candi Borobudur
  const [reliefOpenedIds, setReliefOpenedIds] = useState<string[]>([]);
  const [reliefActiveId, setReliefActiveId] = useState<string | null>(null);
  const [reliefDone, setReliefDone] = useState(false);

  // Stage 7 Jawa Timur signature action: Mengenal Kluwek (3 tahap warna hingga hitam pekat Rawon)
  const [kluwekStageIdx, setKluwekStageIdx] = useState(0);
  const [kluwekDone, setKluwekDone] = useState(false);

  // Stage 8 Bali signature action: Menirukan gerak mata (seledet) & tangan Tari Bali
  const [baliPoseDoneIds, setBaliPoseDoneIds] = useState<string[]>([]);
  const [baliActivePoseId, setBaliActivePoseId] = useState<string | null>(null);
  const [baliDone, setBaliDone] = useState(false);
  const [baliNote, setBaliNote] = useState<string | null>(null);

  // Stage 9 Sasak Lombok signature action: Menenun kain Songket Sasak sesuai irama
  const [tenunHits, setTenunHits] = useState(0);
  const [tenunDone, setTenunDone] = useState(false);
  const [tenunCursor, setTenunCursor] = useState(50);
  const [tenunNote, setTenunNote] = useState<string | null>(null);
  const tenunCursorRef = useRef(50);

  // Stage 10 Rote NTT signature action: Membunyikan 6 dawai Sasando
  const [sasandoHits, setSasandoHits] = useState(0);
  const [sasandoDone, setSasandoDone] = useState(false);
  const [sasandoActiveIdx, setSasandoActiveIdx] = useState<number | null>(null);
  const [sasandoNote, setSasandoNote] = useState<string | null>(null);

  // Stage 11 Kalbar signature action: Percobaan bayangan hampir hilang di Tugu Khatulistiwa
  const [equatorIdx, setEquatorIdx] = useState(0);
  const [equatorVisitedIds, setEquatorVisitedIds] = useState<string[]>([]);
  const [equatorDone, setEquatorDone] = useState(false);

  // Stage 12 Banjar signature action: Berbelanja dari perahu jukung Pasar Terapung
  const [banjarBoughtIds, setBanjarBoughtIds] = useState<string[]>([]);
  const [banjarActiveItemId, setBanjarActiveItemId] = useState<string | null>(null);
  const [banjarDone, setBanjarDone] = useState(false);

  // Stage 13 Dayak Kenyah signature action: Memetik Sape mengikuti nada
  const [sapeStepIdx, setSapeStepIdx] = useState(0);
  const [sapeActiveStr, setSapeActiveStr] = useState<number | null>(null);
  const [sapeDone, setSapeDone] = useState(false);
  const [sapeNote, setSapeNote] = useState<string | null>(null);

  // Stage 14 Bugis-Makassar signature action: Memasang layar Phinisi bertahap & berlayar
  const [phinisiStageIdx, setPhinisiStageIdx] = useState(0);
  const [phinisiDone, setPhinisiDone] = useState(false);
  const [phinisiNote, setPhinisiNote] = useState<string | null>(null);

  // Stage 15 Toraja signature action: Mewarnai 4 bidang ukiran Pa'ssura (Merah, Kuning, Hitam, Putih)
  const [passuraColoredIds, setPassuraColoredIds] = useState<string[]>([]);
  const [passuraActiveId, setPassuraActiveId] = useState<string | null>(null);
  const [passuraDone, setPassuraDone] = useState(false);

  // Stage 16 Minahasa signature action: Mengamati biota Taman Laut Bunaken tanpa menyentuh karang
  const [bunakenObservedIds, setBunakenObservedIds] = useState<string[]>([]);
  const [bunakenActiveId, setBunakenActiveId] = useState<string | null>(null);
  const [bunakenDone, setBunakenDone] = useState(false);

  // Stage 17 Maluku signature action: Menggulung Papeda dengan 2 garpu & mengenal rempah cengkih + pala
  const [papedaGulungCount, setPapedaGulungCount] = useState(0);
  const [papedaRempahIds, setPapedaRempahIds] = useState<string[]>([]);
  const [papedaActiveRempahId, setPapedaActiveRempahId] = useState<string | null>(null);
  const [papedaDone, setPapedaDone] = useState(false);

  // Stage 18 Raja Ampat signature action: Jelajah perahu karst & amati Cenderawasih dari kejauhan
  const [rajaAmpatVisitedIds, setRajaAmpatVisitedIds] = useState<string[]>([]);
  const [rajaAmpatActiveId, setRajaAmpatActiveId] = useState<string | null>(null);
  const [rajaAmpatDone, setRajaAmpatDone] = useState(false);

  // Stage 19 Lembah Baliem signature action: Menyusun lapisan tradisi Bakar Batu (Barapen)
  const [bakarBatuLayerIdx, setBakarBatuLayerIdx] = useState(0);
  const [bakarBatuDone, setBakarBatuDone] = useState(false);

  // Stage 20 Asmat & Marind signature action: Mengenal 3 motif ukiran kayu Suku Asmat
  const [asmatMotifIds, setAsmatMotifIds] = useState<string[]>([]);
  const [asmatActiveId, setAsmatActiveId] = useState<string | null>(null);
  const [asmatDone, setAsmatDone] = useState(false);

  // Stage 20 Grand Finale: Sapaan hangat pemandu 6 pulau Nusantara dalam bahasa daerah
  const [finaleIslandIds, setFinaleIslandIds] = useState<string[]>([]);
  const [finaleActiveId, setFinaleActiveId] = useState<string | null>(null);
  const [finaleNewlyCompletedId, setFinaleNewlyCompletedId] = useState<string | null>(null);
  const [finaleDone, setFinaleDone] = useState(false);

  // Warung Culinary (Regional Greeting + 4-Step Cooking + Tasting + Buku Rasa Nusantara) state
  const [greetingDone, setGreetingDone] = useState(false);
  const [greetingNote, setGreetingNote] = useState<string | null>(null);
  const [cookStepIdx, setCookStepIdx] = useState(0);
  const [cookTaps, setCookTaps] = useState(0);
  const [enlargedIngredientId, setEnlargedIngredientId] = useState<AcehIngredientId | null>(null);
  const [warungActionSeq, setWarungActionSeq] = useState(0);
  const [cookFeedback, setCookFeedback] = useState<{
    kind: 'ingredient' | 'step_done';
    text: string;
    audioId: string;
    bubble: string;
    emotion: VoiceEmotionTone;
    chefGesture: ChefGesture;
  } | null>(null);

  // In-world quiz state (options shuffled ONCE via shared shuffleQuestionListOptions!)
  const quizQuestions = useMemo(
    () => shuffleQuestionListOptions(site.reviewQuestions),
    [site.reviewQuestions]
  );
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelectedIdx, setQuizSelectedIdx] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizRewarded, setQuizRewarded] = useState(alreadyQuizCompleted);

  // Voice, playback sync & optional microphone UI state
  const [voiceMuted, setVoiceMuted] = useState(() => audioSettings.get().muted);
  const [sceneAudioReady, setSceneAudioReady] = useState(false);
  const [speechTriggerSeq, setSpeechTriggerSeq] = useState(0);
  const [playback, setPlayback] = useState<VoicePlaybackState>(() => voiceEngine.getPlaybackState());
  const [isListening, setIsListening] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);

  const lastHandledTapSeqRef = useRef(0);
  const lastHandledAttireSeqRef = useRef(0);
  const lastHandledWarungSeqRef = useRef(0);
  const mirrorCelebratedRef = useRef(false);
  const dishUnlockedRef = useRef<string | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSceneAudioReady(false);
    voiceEngine
      .prepareStage(scene.level)
      .finally(() => {
        if (!cancelled) setSceneAudioReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [scene.level]);

  useEffect(() => {
    const unsubAudio = audioSettings.subscribe((s) => {
      setVoiceMuted(s.muted || s.characterVolume <= 0.001);
    });
    const unsubPlayback = voiceEngine.subscribePlayback(setPlayback);
    const unsubListen = voiceEngine.subscribeListening(setIsListening);
    return () => {
      unsubAudio();
      unsubPlayback();
      unsubListen();
    };
  }, []);

  const currentStep = scene.steps[Math.min(stepIdx, scene.steps.length - 1)];
  const currentQuizQ = quizQuestions[Math.min(quizIdx, Math.max(0, quizQuestions.length - 1))];

  const activeAttireId: Exclude<TraditionalAttireId, 'none'> | null =
    phase === 'tour' &&
    (currentStep.aksiPemain.tipe === 'pasang_pakaian_adat' ||
      currentStep.aksiPemain.tipe === 'pamer_cermin')
      ? currentStep.aksiPemain.attireId
      : null;

  const activeAttireCatalog = useMemo(
    () => (activeAttireId ? getTraditionalAttireById(activeAttireId) : null),
    [activeAttireId]
  );

  const attireParts = useMemo(
    () => (activeAttireId ? getAttirePartsForStyle(activeAttireId, bodyStyle) : []),
    [activeAttireId, bodyStyle]
  );

  const activeAttirePart =
    currentStep.aksiPemain.tipe === 'pasang_pakaian_adat' && attireParts.length > 0
      ? attireParts[Math.min(attirePartIdx, attireParts.length - 1)]
      : null;

  const activeDishId: TraditionalDishId | null =
    phase === 'tour' &&
    (currentStep.aksiPemain.tipe === 'sapaan_daerah' ||
      currentStep.aksiPemain.tipe === 'masak_makanan_khas' ||
      currentStep.aksiPemain.tipe === 'cerita_kuliner')
      ? currentStep.aksiPemain.dishId
      : phase === 'tour' &&
        (currentStep.aksiPemain.tipe === 'balik_kerak_telor' || currentStep.id.includes('kerak'))
      ? 'kerak_telor'
      : phase === 'tour' && currentStep.id.includes('timbel')
      ? 'nasi_timbel'
      : phase === 'tour' && currentStep.perhentian === 'kuliner'
      ? scene.dishId
      : null;

  const activeDish = useMemo(
    () => getCulinaryDishById(activeDishId),
    [activeDishId]
  );

  // Smooth Gondang rhythm cursor animation while Tari Tor-tor step is active
  useEffect(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'tari_tortor' || tortorDone) {
      return;
    }
    let rafId = 0;
    const startMs = performance.now();
    const tick = (now: number) => {
      const elapsedSec = (now - startMs) / 1000;
      const pos = 50 + Math.sin(elapsedSec * 2.55) * 44;
      tortorCursorRef.current = pos;
      setTortorCursor(pos);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentStep.aksiPemain.tipe, phase, tortorDone]);

  // Smooth Sasak weaving shuttle cursor animation while Tenun Irama step is active
  useEffect(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'tenun_irama' || tenunDone) {
      return;
    }
    let rafId = 0;
    const startMs = performance.now();
    const tick = (now: number) => {
      const elapsedSec = (now - startMs) / 1000;
      const pos = 50 + Math.sin(elapsedSec * 2.45) * 44;
      tenunCursorRef.current = pos;
      setTenunCursor(pos);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentStep.aksiPemain.tipe, phase, tenunDone]);

  const activeCookStep =
    phase === 'tour' &&
    currentStep.aksiPemain.tipe === 'masak_makanan_khas' &&
    activeDish
      ? activeDish.cookingSteps[Math.min(cookStepIdx, activeDish.cookingSteps.length - 1)]
      : null;

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const persistProgress = useCallback(
    (patch: Partial<LiveCultureProgressRecord>) => {
      const prev = loadLiveCultureProgress(scene.sceneId);
      const mergedStops = Array.from(
        new Set([...(prev?.completedStops ?? []), ...completedStops, ...(patch.completedStops ?? [])])
      );
      saveLiveCultureProgress(scene.sceneId, {
        completedStops: mergedStops,
        tourCompleted: patch.tourCompleted ?? prev?.tourCompleted ?? false,
        quizCompleted: patch.quizCompleted ?? prev?.quizCompleted ?? quizRewarded,
        lastStepId: patch.lastStepId ?? currentStep?.id ?? 'salam_awal',
        updatedAt: Date.now(),
      });
    },
    [completedStops, currentStep?.id, quizRewarded, scene.sceneId]
  );

  const markStopDone = useCallback(
    (stop: CultureStopId) => {
      setCompletedStops((prev) => {
        if (prev.includes(stop)) return prev;
        const next = [...prev, stop];
        persistProgress({ completedStops: next });
        return next;
      });
    },
    [persistProgress]
  );

  // Tur yang dilanjutkan: tempat yang dilewati di langkah sebelumnya tetap dihitung sudah dikunjungi.
  useEffect(() => {
    if (initialSection === 'situs') return;
    for (const step of scene.steps.slice(0, initialStepIndex)) {
      const isSitus =
        step.perhentian === 'situs' || step.titikTujuan === 'situs' || step.pembicaraRole === 'monument_guide';
      if (isSitus && !visitedPlacesRef.current.situs) {
        visitedPlacesRef.current.situs = true;
        onVisitedPlace?.('situs');
      } else if (
        !isSitus &&
        !visitedPlacesRef.current.house &&
        (step.perhentian === 'tangga' ||
          step.perhentian === 'kolong' ||
          step.perhentian === 'ukiran' ||
          step.titikTujuan === 'salam')
      ) {
        visitedPlacesRef.current.house = true;
        onVisitedPlace?.('house');
      }
    }
    // Hanya saat adegan dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track which places (Rumah Adat vs Situs Ikonik) were genuinely visited during this session
  useEffect(() => {
    if (phase !== 'tour' || !currentStep) return;
    const isSitusStep =
      currentStep.perhentian === 'situs' ||
      currentStep.titikTujuan === 'situs' ||
      currentStep.pembicaraRole === 'monument_guide';
    const isHouseStep =
      !isSitusStep &&
      (currentStep.perhentian === 'tangga' ||
        currentStep.perhentian === 'kolong' ||
        currentStep.perhentian === 'ukiran' ||
        currentStep.titikTujuan === 'salam');

    if (isSitusStep && !visitedPlacesRef.current.situs) {
      visitedPlacesRef.current.situs = true;
      onVisitedPlace?.('situs');
    }
    if (isHouseStep && !visitedPlacesRef.current.house) {
      visitedPlacesRef.current.house = true;
      onVisitedPlace?.('house');
    }
  }, [currentStep, onVisitedPlace, phase]);

  const speakGuideLine = useCallback(
    (
      text: string,
      emotion: VoiceEmotionTone,
      audioId?: string,
      speakerName?: string,
      speakerGender?: 'male' | 'female',
      isChefSpeaker?: boolean,
      sequenceItems?: Array<{ text: string; audioId: string; emotion?: VoiceEmotionTone }>
    ) => {
      if (voiceMuted || !sceneAudioReady) return;
      const finalSpeaker = speakerName ?? scene.guideName;
      const finalGender = speakerGender ?? scene.guideGender;
      const finalRole = isChefSpeaker ? 'chef' : finalGender === 'male' ? 'mentor' : 'guide';
      if (sequenceItems && sequenceItems.length > 1) {
        voiceEngine.speakSequence(
          sequenceItems.map((item) => ({
            text: item.text,
            options: {
              speakerId: finalSpeaker,
              role: finalRole,
              gender: finalGender,
              emotion: item.emotion ?? emotion,
              audioId: item.audioId,
              stageLevel: scene.level,
            },
          }))
        );
        return;
      }
      voiceEngine.speak(text, {
        speakerId: finalSpeaker,
        role: finalRole,
        gender: finalGender,
        emotion,
        audioId,
        stageLevel: scene.level,
      });
    },
    [scene.guideGender, scene.guideName, scene.level, sceneAudioReady, voiceMuted]
  );

  // Derive active spoken text, speaker gender, emotion, gesture, and 3D directive
  const activeDisplay = useMemo(() => {
    const stageTag = String(scene.level).padStart(2, '0');
    if (phase === 'quiz' && currentQuizQ) {
      if (quizSelectedIdx !== null) {
        const isCorrect = quizSelectedIdx === currentQuizQ.correctIndex;
        const prefixText = isCorrect ? 'Benar sekali!' : 'Belum tepat, tidak apa-apa!';
        const prefixAudioId = isCorrect ? `s${stageTag}_kuis_benar` : `s${stageTag}_kuis_salah`;
        return {
          speaker: scene.guideName,
          speakerGender: scene.guideGender,
          isChef: false,
          isSecondaryGuide: false,
          isMonumentGuide: false,
          text: `${prefixText} ${currentQuizQ.explanation}`,
          audioId: `quiz_fb_${currentQuizQ.id}`,
          sequenceItems: [
            { text: prefixText, audioId: prefixAudioId, emotion: (isCorrect ? 'proud' : 'warm') as VoiceEmotionTone },
            { text: currentQuizQ.explanation, audioId: `quiz_fb_${currentQuizQ.id}`, emotion: 'warm' as VoiceEmotionTone },
          ],
          emotion: (isCorrect ? 'proud' : 'warm') as VoiceEmotionTone,
          gesture: (isCorrect ? 'tertawa' : 'menjelaskan') as GuideGesture,
          chefGesture: 'diam' as ChefGesture,
          waypointId: 'kuis' as CultureWaypointId,
          cameraTargetId: 'kuis' as CultureCameraTargetId,
          highlightPart: null as RumohAcehPartId | null,
          rainActive: false,
          ukiranZoomed: false,
          bubbleText: isCorrect ? 'Hebat!' : 'Yuk belajar bersama!',
        };
      }
      return {
        speaker: scene.guideName,
        speakerGender: scene.guideGender,
        isChef: false,
        isSecondaryGuide: false,
        isMonumentGuide: false,
        text: `Soal ${quizIdx + 1}: ${currentQuizQ.question}`,
        audioId: `quiz_q_${currentQuizQ.id}`,
        sequenceItems: undefined as Array<{ text: string; audioId: string; emotion?: VoiceEmotionTone }> | undefined,
        emotion: 'warm' as VoiceEmotionTone,
        gesture: 'menjelaskan' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: 'kuis' as CultureWaypointId,
        cameraTargetId: 'kuis' as CultureCameraTargetId,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: `Soal ${quizIdx + 1}/${quizQuestions.length}`,
      };
    }

    if (phase === 'done') {
      return {
        speaker: scene.guideName,
        speakerGender: scene.guideGender,
        isChef: false,
        isSecondaryGuide: false,
        isMonumentGuide: false,
        text: `${scene.selesaiTeks} Skor kuismu ${quizScore} dari ${quizQuestions.length}.`,
        audioId: scene.selesaiAudioId,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'memberi_salam' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: 'kuis' as CultureWaypointId,
        cameraTargetId: 'percakapan' as CultureCameraTargetId,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: scene.selesaiBubble,
      };
    }

    const stepGender = currentStep.genderPembicara ?? scene.guideGender;
    const isStepSecondaryGuide = currentStep.pembicaraRole === 'secondary_guide';
    const isStepMonumentGuide = currentStep.pembicaraRole === 'monument_guide';
    const isStepChef =
      currentStep.pembicaraRole === 'chef' ||
      (!currentStep.pembicaraRole &&
        !isStepMonumentGuide &&
        !isStepSecondaryGuide &&
        currentStep.pembicara !== scene.guideName &&
        currentStep.pembicara !== scene.secondaryGuideName);

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'pasang_pakaian_adat' && activeAttirePart) {
      if (attireFeedback) {
        return {
          speaker: currentStep.pembicara,
          speakerGender: stepGender,
          isChef: false,
          isSecondaryGuide: isStepSecondaryGuide,
          isMonumentGuide: false,
          text: attireFeedback.text,
          audioId: attireFeedback.audioId,
          emotion: attireFeedback.emotion,
          gesture: attireFeedback.gesture,
          chefGesture: 'diam' as ChefGesture,
          waypointId: currentStep.titikTujuan,
          cameraTargetId: currentStep.sasaranKamera,
          highlightPart: null as RumohAcehPartId | null,
          rainActive: false,
          ukiranZoomed: false,
          bubbleText: attireFeedback.bubble,
        };
      }
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: activeAttirePart.introText,
        audioId: activeAttirePart.audioId,
        emotion: 'warm' as VoiceEmotionTone,
        gesture: 'menjelaskan' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: activeAttirePart.name,
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'pamer_cermin' && activeAttireCatalog) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: activeAttireCatalog.mirrorPraise[bodyStyle],
        audioId: `${activeAttireCatalog.mirrorAudioPrefix}_${bodyStyle}`,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: activeAttireCatalog.variantNames[bodyStyle],
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'tari_tortor' && tortorDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Horas, luwes sekali!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'susun_songket' && songketDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Motif Songket selesai!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'balik_kerak_telor' && kerakDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: isStepChef,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: isStepChef ? ('diam' as GuideGesture) : ('tertawa' as GuideGesture),
        chefGesture: isStepChef ? ('tertawa' as ChefGesture) : ('diam' as ChefGesture),
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Kerak Telor matang!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'main_angklung' && angklungDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Merdu pisan!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'membatik_canting' && batikDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Batik indah sekali!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'gerak_relief' && reliefDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Relief hidup!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'kenal_kluwek' && kluwekDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: isStepChef,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: isStepChef ? ('diam' as GuideGesture) : ('tertawa' as GuideGesture),
        chefGesture: isStepChef ? ('tertawa' as ChefGesture) : ('diam' as ChefGesture),
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Rahasia Rawon!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'tari_bali' && baliDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Luwes sekali!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'tenun_irama' && tenunDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Solah gati!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'main_sasando' && sasandoDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Merdu sekali!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'bayangan_khatulistiwa' && equatorDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Kulminasi 90°!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'belanja_perahu_banjar' && banjarDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Tarima Kasih!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'petik_sape' && sapeDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Merdu Sape!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'layar_phinisi' && phinisiDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Phinisi Berlayar!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'warna_passura' && passuraDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: false,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: "Indah Pa'ssura!",
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'observasi_bunaken' && bunakenDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Jaga Karang!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'papeda_rempah_maluku' && papedaDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Papeda & Rempah!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'perahu_cenderawasih_raja_ampat' && rajaAmpatDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Lestari Raja Ampat!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'bakar_batu_baliem' && bakarBatuDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Wa Wa Wa, Rapi!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'ukir_asmat' && asmatDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: false,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: 'tertawa' as GuideGesture,
        chefGesture: 'diam' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Indah Ukiran Asmat!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'sapaan_pulau_nusantara') {
      const list = currentStep.aksiPemain.wilayahList;
      const activeWilayah = list.find((w) => w.id === finaleActiveId) ?? null;
      if (activeWilayah) {
        const isFinalLine = finaleDone && finaleNewlyCompletedId === activeWilayah.id;
        return {
          speaker: activeWilayah.namaPemandu,
          speakerGender: 'female' as const,
          isChef: false,
          isSecondaryGuide: false,
          isMonumentGuide: false,
          text: isFinalLine
            ? `${activeWilayah.sapaanDaerah} ${currentStep.aksiPemain.balasanPujian}`
            : activeWilayah.sapaanDaerah,
          audioId: activeWilayah.audioIdSapaan,
          sequenceItems: isFinalLine
            ? [
                {
                  text: activeWilayah.sapaanDaerah,
                  audioId: activeWilayah.audioIdSapaan,
                  emotion: 'happy' as VoiceEmotionTone,
                },
                {
                  text: currentStep.aksiPemain.balasanPujian,
                  audioId: currentStep.aksiPemain.audioIdPujian,
                  emotion: 'proud' as VoiceEmotionTone,
                },
              ]
            : undefined,
          emotion: 'happy' as VoiceEmotionTone,
          gesture: 'melambai' as GuideGesture,
          chefGesture: 'diam' as ChefGesture,
          waypointId: currentStep.titikTujuan,
          cameraTargetId: currentStep.sasaranKamera,
          highlightPart: null as RumohAcehPartId | null,
          rainActive: false,
          ukiranZoomed: false,
          bubbleText: `${activeWilayah.pulau}!`,
        };
      }
      if (finaleDone) {
        return {
          speaker: currentStep.pembicara,
          speakerGender: stepGender,
          isChef: false,
          isSecondaryGuide: isStepSecondaryGuide,
          isMonumentGuide: isStepMonumentGuide,
          text: currentStep.aksiPemain.balasanPujian,
          audioId: currentStep.aksiPemain.audioIdPujian,
          emotion: 'proud' as VoiceEmotionTone,
          gesture: 'tertawa' as GuideGesture,
          chefGesture: 'diam' as ChefGesture,
          waypointId: currentStep.titikTujuan,
          cameraTargetId: currentStep.sasaranKamera,
          highlightPart: null as RumohAcehPartId | null,
          rainActive: false,
          ukiranZoomed: false,
          bubbleText: 'Bhinneka Tunggal Ika!',
        };
      }
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'sapaan_daerah' && greetingDone) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: isStepChef,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: currentStep.aksiPemain.balasanPujian,
        audioId: currentStep.aksiPemain.audioIdPujian,
        emotion: 'proud' as VoiceEmotionTone,
        gesture: isStepChef ? ('diam' as GuideGesture) : ('tertawa' as GuideGesture),
        chefGesture: isStepChef ? ('tertawa' as ChefGesture) : ('diam' as ChefGesture),
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: 'Mantap sekali!',
      };
    }

    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'masak_makanan_khas' && activeCookStep) {
      if (cookFeedback) {
        return {
          speaker: currentStep.pembicara,
          speakerGender: stepGender,
          isChef: isStepChef,
          isSecondaryGuide: isStepSecondaryGuide,
          isMonumentGuide: isStepMonumentGuide,
          text: cookFeedback.text,
          audioId: cookFeedback.audioId,
          emotion: cookFeedback.emotion,
          gesture: 'diam' as GuideGesture,
          chefGesture: cookFeedback.chefGesture,
          waypointId: currentStep.titikTujuan,
          cameraTargetId: currentStep.sasaranKamera,
          highlightPart: null as RumohAcehPartId | null,
          rainActive: false,
          ukiranZoomed: false,
          bubbleText: cookFeedback.bubble,
        };
      }
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: isStepChef,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: activeCookStep.guidePrompt,
        audioId: activeCookStep.audioId,
        emotion: 'warm' as VoiceEmotionTone,
        gesture: 'diam' as GuideGesture,
        chefGesture: 'menjelaskan' as ChefGesture,
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: null as RumohAcehPartId | null,
        rainActive: false,
        ukiranZoomed: false,
        bubbleText: `Langkah ${activeCookStep.order}/4`,
      };
    }

    if (selectedReply) {
      return {
        speaker: currentStep.pembicara,
        speakerGender: stepGender,
        isChef: isStepChef,
        isSecondaryGuide: isStepSecondaryGuide,
        isMonumentGuide: isStepMonumentGuide,
        text: selectedReply.balasanPemandu,
        audioId: selectedReply.audioIdBalasan,
        emotion: selectedReply.emosiBalasan,
        gesture: isStepChef ? ('diam' as GuideGesture) : selectedReply.gerakBalasan,
        chefGesture: isStepChef ? mapGuideToChefGesture(selectedReply.gerakBalasan) : ('diam' as ChefGesture),
        waypointId: currentStep.titikTujuan,
        cameraTargetId: currentStep.sasaranKamera,
        highlightPart: currentStep.objekDisorot,
        rainActive: Boolean(currentStep.hujanAktif),
        ukiranZoomed: Boolean(currentStep.ukiranDiperbesar),
        bubbleText: selectedReply.bubbleBalasan,
      };
    }

    return {
      speaker: currentStep.pembicara,
      speakerGender: stepGender,
      isChef: isStepChef,
      isSecondaryGuide: isStepSecondaryGuide,
      isMonumentGuide: isStepMonumentGuide,
      text: currentStep.teks,
      audioId: currentStep.audioId,
      emotion: currentStep.emosi,
      gesture: isStepChef ? ('diam' as GuideGesture) : currentStep.gerak,
      chefGesture: isStepChef ? mapGuideToChefGesture(currentStep.gerak) : ('diam' as ChefGesture),
      waypointId: currentStep.titikTujuan,
      cameraTargetId: currentStep.sasaranKamera,
      highlightPart: currentStep.objekDisorot,
      rainActive: Boolean(currentStep.hujanAktif),
      ukiranZoomed: Boolean(currentStep.ukiranDiperbesar),
      bubbleText: currentStep.bubble ?? null,
    };
  }, [
    activeAttireCatalog,
    activeAttirePart,
    activeCookStep,
    angklungDone,
    asmatDone,
    attireFeedback,
    bakarBatuDone,
    baliDone,
    batikDone,
    bodyStyle,
    bunakenDone,
    cookFeedback,
    currentQuizQ,
    currentStep,
    finaleActiveId,
    finaleDone,
    finaleNewlyCompletedId,
    greetingDone,
    kerakDone,
    kluwekDone,
    papedaDone,
    passuraDone,
    phase,
    phinisiDone,
    quizIdx,
    quizQuestions.length,
    quizScore,
    quizSelectedIdx,
    rajaAmpatDone,
    reliefDone,
    sapeDone,
    sasandoDone,
    equatorDone,
    banjarDone,
    scene.guideGender,
    scene.guideName,
    scene.level,
    scene.secondaryGuideName,
    scene.selesaiAudioId,
    scene.selesaiBubble,
    scene.selesaiTeks,
    selectedReply,
    songketDone,
    tenunDone,
    tortorDone,
  ]);

  // Push live 3D scene directive to Exploration3D on every state change
  useEffect(() => {
    const isFitting = phase === 'tour' && currentStep.aksiPemain.tipe === 'pasang_pakaian_adat';
    const isMirror = phase === 'tour' && currentStep.aksiPemain.tipe === 'pamer_cermin';
    const isCooking = phase === 'tour' && currentStep.aksiPemain.tipe === 'masak_makanan_khas';
    const isKerakFlip = phase === 'tour' && currentStep.aksiPemain.tipe === 'balik_kerak_telor';
    const isTasting = phase === 'tour' && Boolean(currentStep.cicipAktif);
    const previewAttireId: TraditionalAttireId | null = isFitting
      ? activeAttireId
      : isMirror
      ? wearAttireExploring
        ? activeAttireId
        : 'none'
      : null;

    const warungCookStage = isCooking
      ? Math.min(4, cookStepIdx + 1)
      : isKerakFlip
      ? 3
      : isTasting
      ? 4
      : 0;

    const isTortor = phase === 'tour' && currentStep.aksiPemain.tipe === 'tari_tortor';

    onDirectiveChange({
      scene,
      waypointId: activeDisplay.waypointId,
      cameraTargetId: activeDisplay.cameraTargetId,
      gesture: activeDisplay.gesture,
      emotion: activeDisplay.emotion,
      highlightPart: activeDisplay.highlightPart,
      stairCount,
      rainActive: activeDisplay.rainActive,
      ukiranZoomed: activeDisplay.ukiranZoomed,
      bubbleText:
        activeDisplay.isChef || activeDisplay.isMonumentGuide || activeDisplay.isSecondaryGuide
          ? null
          : activeDisplay.bubbleText,
      activeAttireId: activeAttireId ?? scene.attireId,
      activeDishId: activeDishId ?? scene.dishId,
      attirePreviewId: previewAttireId,
      fittedPartIds: isFitting ? fittedParts : isMirror ? attireParts.map((p) => p.id) : undefined,
      activeDisplayPartId: isFitting ? activeAttirePart?.id ?? null : null,
      selectedDisplayPartId: isFitting ? selectedPartId : null,
      mirrorSpinActive: isMirror,
      warungCookStage,
      enlargedIngredientId: isCooking ? enlargedIngredientId : null,
      featuredIngredients: isCooking && activeCookStep ? activeCookStep.featuredIngredients : [],
      warungActionSeq,
      tastingActive: isTasting,
      chefSpeaking: activeDisplay.isChef,
      chefGesture: activeDisplay.chefGesture,
      chefBubbleText: activeDisplay.isChef ? activeDisplay.bubbleText : null,
      secondaryGuideSpeaking: activeDisplay.isSecondaryGuide,
      secondaryGuideBubbleText: activeDisplay.isSecondaryGuide ? activeDisplay.bubbleText : null,
      monumentGuideSpeaking: activeDisplay.isMonumentGuide,
      monumentBubbleText: activeDisplay.isMonumentGuide ? activeDisplay.bubbleText : null,
      tortorDancing: isTortor && (tortorHits > 0 || tortorDone),
    });
  }, [
    activeAttireId,
    activeAttirePart?.id,
    activeCookStep,
    activeDishId,
    activeDisplay,
    attireParts,
    cookStepIdx,
    currentStep.aksiPemain.tipe,
    currentStep.cicipAktif,
    enlargedIngredientId,
    fittedParts,
    onDirectiveChange,
    phase,
    scene,
    selectedPartId,
    stairCount,
    tortorDone,
    tortorHits,
    warungActionSeq,
    wearAttireExploring,
  ]);

  // Play regional celebration melody & save attire to Lemari Nusantara when reaching mirror showcase
  useEffect(() => {
    if (
      phase === 'tour' &&
      currentStep.aksiPemain.tipe === 'pamer_cermin' &&
      activeAttireId &&
      !mirrorCelebratedRef.current
    ) {
      mirrorCelebratedRef.current = true;
      setWearAttireExploring(true);
      soundFx.playRegionalCelebrationMelody(scene.level);
      onUnlockAndEquipAttire(activeAttireId, true);
    }
  }, [activeAttireId, currentStep.aksiPemain.tipe, onUnlockAndEquipAttire, phase, scene.level]);

  // Save dish to Buku Rasa Nusantara when reaching cultural culinary story
  useEffect(() => {
    if (phase === 'tour' && currentStep.aksiPemain.tipe === 'cerita_kuliner') {
      const dishId = currentStep.aksiPemain.dishId;
      if (dishUnlockedRef.current !== dishId) {
        dishUnlockedRef.current = dishId;
        soundFx.itemSparkle('gold');
        markStopDone('kuliner');
        onUnlockCulinaryDish(dishId);
      }
    }
  }, [currentStep.aksiPemain, markStopDone, onUnlockCulinaryDish, phase]);

  // Speak the active line automatically whenever step / reply / quiz question changes
  useEffect(() => {
    if (!sceneAudioReady) return;
    speakGuideLine(
      activeDisplay.text,
      activeDisplay.emotion,
      activeDisplay.audioId,
      activeDisplay.speaker,
      activeDisplay.speakerGender,
      activeDisplay.isChef,
      'sequenceItems' in activeDisplay ? activeDisplay.sequenceItems : undefined
    );
  }, [
    activeDisplay,
    sceneAudioReady,
    speechTriggerSeq,
    speakGuideLine,
  ]);

  // Cleanup timers and voice on unmount
  useEffect(() => {
    return () => {
      clearAutoAdvance();
      voiceEngine.stopListening();
      voiceEngine.stopSpeaking();
    };
  }, [clearAutoAdvance]);

  const goToStep = useCallback(
    (nextIndex: number) => {
      clearAutoAdvance();
      voiceEngine.stopListening();
      setMicNote(null);
      setSelectedReply(null);

      if (nextIndex >= scene.steps.length) {
        persistProgress({ tourCompleted: true });
        setPhase('quiz');
        setQuizIdx(0);
        setQuizSelectedIdx(null);
        setQuizScore(0);
        return;
      }

      const nextStep = scene.steps[nextIndex];
      if (currentStep?.perhentian === 'situs') {
        markStopDone('situs');
      }
      if (nextStep.id === 'stop1_tangga_aksi') {
        setStairCount(0);
      } else if (nextStep.titikTujuan !== 'tangga') {
        setStairCount(0);
      }
      setHouseActionCount(0);
      setHouseActionNote(null);
      if (nextStep.aksiPemain.tipe === 'tari_tortor') {
        setTortorHits(0);
        setTortorDone(false);
        setTortorNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'susun_songket') {
        setSongketPlacedIds([]);
        setSongketDone(false);
        setSongketNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'balik_kerak_telor') {
        setKerakFlips(0);
        setKerakDone(false);
        setKerakFlipping(false);
        setKerakNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'main_angklung') {
        setAngklungHits(0);
        setAngklungDone(false);
        setAngklungActiveIdx(null);
        setAngklungNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'membatik_canting') {
        setBatikCount(0);
        setBatikDone(false);
        setBatikNote(null);
        batikDraggingRef.current = false;
      }
      if (nextStep.aksiPemain.tipe === 'gerak_relief') {
        setReliefOpenedIds([]);
        setReliefActiveId(null);
        setReliefDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'kenal_kluwek') {
        setKluwekStageIdx(0);
        setKluwekDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'tari_bali') {
        setBaliPoseDoneIds([]);
        setBaliActivePoseId(null);
        setBaliDone(false);
        setBaliNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'tenun_irama') {
        setTenunHits(0);
        setTenunDone(false);
        setTenunNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'main_sasando') {
        setSasandoHits(0);
        setSasandoDone(false);
        setSasandoActiveIdx(null);
        setSasandoNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'bayangan_khatulistiwa') {
        setEquatorIdx(0);
        setEquatorVisitedIds([]);
        setEquatorDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'belanja_perahu_banjar') {
        setBanjarBoughtIds([]);
        setBanjarActiveItemId(null);
        setBanjarDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'petik_sape') {
        setSapeStepIdx(0);
        setSapeActiveStr(null);
        setSapeDone(false);
        setSapeNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'layar_phinisi') {
        setPhinisiStageIdx(0);
        setPhinisiDone(false);
        setPhinisiNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'warna_passura') {
        setPassuraColoredIds([]);
        setPassuraActiveId(null);
        setPassuraDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'observasi_bunaken') {
        setBunakenObservedIds([]);
        setBunakenActiveId(null);
        setBunakenDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'papeda_rempah_maluku') {
        setPapedaGulungCount(0);
        setPapedaRempahIds([]);
        setPapedaActiveRempahId(null);
        setPapedaDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'perahu_cenderawasih_raja_ampat') {
        setRajaAmpatVisitedIds([]);
        setRajaAmpatActiveId(null);
        setRajaAmpatDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'bakar_batu_baliem') {
        setBakarBatuLayerIdx(0);
        setBakarBatuDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'ukir_asmat') {
        setAsmatMotifIds([]);
        setAsmatActiveId(null);
        setAsmatDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'sapaan_pulau_nusantara') {
        setFinaleIslandIds([]);
        setFinaleActiveId(null);
        setFinaleNewlyCompletedId(null);
        setFinaleDone(false);
      }
      if (nextStep.aksiPemain.tipe === 'pasang_pakaian_adat') {
        setAttirePartIdx(0);
        setFittedParts([]);
        setSelectedPartId(null);
        setAttireFeedback(null);
        mirrorCelebratedRef.current = false;
      } else {
        setSelectedPartId(null);
        setAttireFeedback(null);
      }
      if (nextStep.aksiPemain.tipe === 'sapaan_daerah') {
        setGreetingDone(false);
        setGreetingNote(null);
      }
      if (nextStep.aksiPemain.tipe === 'masak_makanan_khas') {
        setCookStepIdx(0);
        setCookTaps(0);
        setEnlargedIngredientId(null);
        setCookFeedback(null);
      } else {
        setEnlargedIngredientId(null);
        setCookFeedback(null);
      }
      setStepIdx(nextIndex);
      persistProgress({ lastStepId: nextStep.id });
    },
    [clearAutoAdvance, currentStep?.perhentian, markStopDone, persistProgress, scene.steps]
  );

  // Interactive 3D Action Handlers (usable via 3D tap, button click, OR keyboard Space/Enter)
  const triggerStairStep = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'interaksi_tangga') return;
    const targetCount = currentStep.aksiPemain.jumlahAnakTangga;
    setStairCount((prev) => {
      if (prev >= targetCount) return prev;
      const next = prev + 1;
      soundFx.step();
      if (next >= targetCount) {
        soundFx.itemSparkle('gold');
        markStopDone('tangga');
        clearAutoAdvance();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          goToStep(stepIdx + 1);
        }, 650);
      }
      return next;
    });
  }, [clearAutoAdvance, currentStep.aksiPemain, goToStep, markStopDone, phase, stepIdx]);

  const triggerKolongShelter = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'interaksi_kolong') return;
    soundFx.emotionStinger('warm');
    markStopDone('kolong');
    goToStep(stepIdx + 1);
  }, [currentStep.aksiPemain, goToStep, markStopDone, phase, stepIdx]);

  const triggerUkiranZoom = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'interaksi_ukiran') return;
    soundFx.itemSparkle('sp');
    markStopDone('ukiran');
    goToStep(stepIdx + 1);
  }, [currentStep.aksiPemain, goToStep, markStopDone, phase, stepIdx]);

  // Generalized interactive traditional-house part action (Stages 2–4)
  const triggerHousePartAction = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'interaksi_rumah') return;
    const action = currentStep.aksiPemain;
    const target = action.targetKetukan ?? 1;
    setHouseActionCount((prev) => {
      if (prev >= target) return prev;
      const next = prev + 1;
      soundFx.step();
      if (next >= target) {
        soundFx.itemSparkle('gold');
        if (currentStep.perhentian) {
          markStopDone(currentStep.perhentian);
        }
        if (action.hasilSingkat) {
          setHouseActionNote(action.hasilSingkat);
        }
        clearAutoAdvance();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          goToStep(stepIdx + 1);
        }, 700);
      }
      return next;
    });
  }, [clearAutoAdvance, currentStep.aksiPemain, currentStep.perhentian, goToStep, markStopDone, phase, stepIdx]);

  // Stage 2 signature action: Tari Tor-tor beat tap handler (touch, mouse, or Space/Enter)
  const handleTortorBeatTap = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'tari_tortor') return;
    if (tortorDone) {
      goToStep(stepIdx + 1);
      return;
    }
    const target = currentStep.aksiPemain.targetKetukan;
    const pos = tortorCursorRef.current;
    const inSweetSpot = pos >= 20 && pos <= 80;
    if (!inSweetSpot) {
      soundFx.playGondangBeat(tortorHits, false);
      setTortorNote('Tunggu penanda masuk zona emas, lalu ketuk lagi ya!');
      return;
    }
    soundFx.playGondangBeat(tortorHits, true);
    setTortorHits((prev) => {
      const next = prev + 1;
      if (next >= target) {
        setTortorDone(true);
        setTortorNote('Horas! Semua ketukan Tor-tor berhasil dengan luwes!');
        soundFx.playRegionalCelebrationMelody(2);
        markStopDone('aksi_khas');
      } else {
        setTortorNote(`Mantap! Gerak Tor-tor ${next}/${target} pas mengikuti irama Gondang!`);
      }
      return next;
    });
  }, [currentStep.aksiPemain, goToStep, markStopDone, phase, stepIdx, tortorDone, tortorHits]);

  // Stage 4 signature action: Menyusun Motif Songket Palembang handler (touch, mouse, or keys 1–4)
  const handlePlaceSongketMotif = useCallback(
    (motifId: string) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'susun_songket' || songketDone) return;
      const list = currentStep.aksiPemain.motifList;
      const nextSlotIdx = songketPlacedIds.length;
      const expected = list[nextSlotIdx];
      if (!expected) return;

      if (motifId === expected.id) {
        soundFx.playSongketPlace(nextSlotIdx);
        const updated = [...songketPlacedIds, motifId];
        setSongketPlacedIds(updated);
        if (updated.length >= list.length) {
          setSongketDone(true);
          setSongketNote(`Sempurna! ${expected.name}: ${expected.meaning}`);
          soundFx.playRegionalCelebrationMelody(4);
          markStopDone('aksi_khas');
        } else {
          setSongketNote(`Rapi! ${expected.name}: ${expected.meaning}`);
        }
      } else {
        soundFx.click();
        setSongketNote(`Yuk pasang motif "${expected.name}" dulu di kotak nomor ${nextSlotIdx + 1}!`);
      }
    },
    [currentStep.aksiPemain, markStopDone, phase, songketDone, songketPlacedIds]
  );

  // Stage 5 Betawi signature action: Membalik wajan Kerak Telor di atas bara arang (touch, mouse, Space/Enter)
  const handleFlipKerakTelor = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'balik_kerak_telor') return;
    if (kerakDone) {
      goToStep(stepIdx + 1);
      return;
    }
    const target = currentStep.aksiPemain.targetBalikan;
    soundFx.playPanFlip();
    setWarungActionSeq((s) => s + 1);
    setKerakFlipping(true);
    window.setTimeout(() => setKerakFlipping(false), 380);
    setKerakFlips((prev) => {
      const next = prev + 1;
      if (next >= target) {
        setKerakDone(true);
        setKerakNote('Cakep! Permukaan Kerak Telor sudah kering gurih kecokelatan!');
        soundFx.playRegionalCelebrationMelody(5);
        markStopDone('aksi_khas');
      } else {
        setKerakNote(`Balikan ke-${next}/${target}! Kerak Telor menempel erat dan makin wangi!`);
      }
      return next;
    });
  }, [currentStep.aksiPemain, goToStep, kerakDone, markStopDone, phase, stepIdx]);

  // Stage 5 Sunda signature action: Menggoyang 5 tabung bambu Angklung (touch, mouse, or keys 1–5)
  const handlePlayAngklungNote = useCallback(
    (noteIdx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'main_angklung') return;
      const target = currentStep.aksiPemain.targetNada;
      const noteNames = ['Da', 'Mi', 'Na', 'Ti', 'La'];
      soundFx.playAngklungNote(noteIdx);
      setAngklungActiveIdx(noteIdx);
      window.setTimeout(() => setAngklungActiveIdx((cur) => (cur === noteIdx ? null : cur)), 320);
      if (angklungDone) return;
      setAngklungHits((prev) => {
        const next = prev + 1;
        if (next >= target) {
          setAngklungDone(true);
          setAngklungNote(`Nada ${noteNames[noteIdx] ?? 'Da'} berpadu indah! Semua tabung bambu saling melengkapi!`);
          soundFx.playRegionalCelebrationMelody(5);
          markStopDone('aksi_khas');
        } else {
          setAngklungNote(`Ting-dung! Nada ${noteNames[noteIdx] ?? 'Da'} berbunyi (${next}/${target})`);
        }
        return next;
      });
    },
    [angklungDone, currentStep.aksiPemain, markStopDone, phase]
  );

  // Stage 6 Jawa signature action: Mengikuti garis motif Batik dengan canting (drag, click, or Space/ArrowRight)
  const BATIK_TRACE_POINTS = useMemo(
    () => [
      { x: 34, y: 74, label: 'Awal garis' },
      { x: 96, y: 34, label: 'Lengkung ombak' },
      { x: 162, y: 72, label: 'Lembah motif' },
      { x: 228, y: 30, label: 'Puncak Parang' },
      { x: 294, y: 70, label: 'Lengkung tenang' },
      { x: 356, y: 32, label: 'Ujung garis' },
    ],
    []
  );

  const handleAdvanceBatikPoint = useCallback(
    (targetIdx?: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'membatik_canting') return;
      if (batikDone) {
        goToStep(stepIdx + 1);
        return;
      }
      setBatikCount((prev) => {
        if (targetIdx !== undefined && targetIdx !== prev) return prev;
        const next = Math.min(BATIK_TRACE_POINTS.length, prev + 1);
        soundFx.playBatikStroke(next - 1);
        if (next >= BATIK_TRACE_POINTS.length) {
          setBatikDone(true);
          setBatikNote('Alus sekali! Garis lilin malam membentuk motif Batik yang rapi!');
          soundFx.playRegionalCelebrationMelody(6);
          markStopDone('aksi_khas');
        } else {
          setBatikNote(`Tarik pelan mengikuti titik ke-${next + 1}/${BATIK_TRACE_POINTS.length}...`);
        }
        return next;
      });
    },
    [BATIK_TRACE_POINTS.length, batikDone, currentStep.aksiPemain.tipe, goToStep, markStopDone, phase, stepIdx]
  );

  // Stage 6 Borobudur signature action: Menghidupkan 3 panel relief Candi Borobudur (touch, mouse, keys 1–3)
  const handleAwakenReliefPanel = useCallback(
    (panelId: string, panelIdx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'gerak_relief') return;
      const list = currentStep.aksiPemain.panelList;
      soundFx.playReliefChime(panelIdx);
      setReliefActiveId(panelId);
      setReliefOpenedIds((prev) => {
        const next = prev.includes(panelId) ? prev : [...prev, panelId];
        if (next.length >= list.length && !reliefDone) {
          setReliefDone(true);
          soundFx.playRegionalCelebrationMelody(6);
          markStopDone('situs');
        }
        return next;
      });
    },
    [currentStep.aksiPemain, markStopDone, phase, reliefDone]
  );

  // Stage 7 Jawa Timur signature action: Mengenal Kluwek hingga kuah Rawon menjadi hitam pekat
  const handleAdvanceKluwekStage = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'kenal_kluwek') return;
    const list = currentStep.aksiPemain.tahapList;
    if (kluwekDone) {
      goToStep(stepIdx + 1);
      return;
    }
    setKluwekStageIdx((prev) => {
      const next = prev + 1;
      soundFx.playKluwekCrack(Math.min(next, list.length - 1));
      if (next >= list.length - 1) {
        setKluwekDone(true);
        soundFx.playRegionalCelebrationMelody(7);
        markStopDone('aksi_khas');
        return list.length - 1;
      }
      return next;
    });
  }, [currentStep.aksiPemain, goToStep, kluwekDone, markStopDone, phase, stepIdx]);

  // Stage 8 Bali signature action: Menirukan gerak mata (seledet) & tangan Tari Bali (touch, mouse, keys 1–4)
  const handlePracticeBaliPose = useCallback(
    (poseId: string, poseIdx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'tari_bali') return;
      const list = currentStep.aksiPemain.gerakList;
      const pose = list[poseIdx];
      soundFx.playBaliGamelanPose(poseIdx);
      setBaliActivePoseId(poseId);
      setBaliPoseDoneIds((prev) => {
        const next = prev.includes(poseId) ? prev : [...prev, poseId];
        if (next.length >= list.length && !baliDone) {
          setBaliDone(true);
          setBaliNote('Luwes sekali! Keempat gerak dasar Tari Bali sudah kamu tirukan dengan indah!');
          soundFx.playRegionalCelebrationMelody(8);
          markStopDone('aksi_khas');
        } else if (pose) {
          setBaliNote(`${pose.nama}: ${pose.petunjuk}`);
        }
        return next;
      });
    },
    [baliDone, currentStep.aksiPemain, markStopDone, phase]
  );

  // Stage 9 Sasak Lombok signature action: Menenun kain Songket Sasak sesuai irama (touch, mouse, Space/Enter)
  const handleTenunBeatTap = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'tenun_irama') return;
    if (tenunDone) {
      goToStep(stepIdx + 1);
      return;
    }
    const target = currentStep.aksiPemain.targetKetukan;
    const pos = tenunCursorRef.current;
    const inSweetSpot = pos >= 20 && pos <= 80;
    if (!inSweetSpot) {
      soundFx.playLoomShuttleBeat(tenunHits, false);
      setTenunNote('Tunggu penanda toropong masuk ke zona emas, lalu ketuk lagi ya!');
      return;
    }
    soundFx.playLoomShuttleBeat(tenunHits, true);
    setTenunHits((prev) => {
      const next = prev + 1;
      if (next >= target) {
        setTenunDone(true);
        setTenunNote('Solah gati! Semua baris motif Songket Sasak sudah tersusun rapi!');
        soundFx.playRegionalCelebrationMelody(9);
        markStopDone('aksi_khas');
      } else {
        setTenunNote(`Tek-tak! Baris tenun ke-${next}/${target} tersusun pas mengikuti irama!`);
      }
      return next;
    });
  }, [currentStep.aksiPemain, goToStep, markStopDone, phase, stepIdx, tenunDone, tenunHits]);

  // Stage 10 Rote NTT signature action: Membunyikan 6 dawai Sasando (touch, mouse, keys 1–6)
  const handlePluckSasandoString = useCallback(
    (stringIdx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'main_sasando') return;
      const target = currentStep.aksiPemain.targetPetikan;
      const noteNames = ['Sol', 'La', 'Do', 'Re', 'Mi', 'Sol↑'];
      soundFx.playSasandoPluck(stringIdx);
      setSasandoActiveIdx(stringIdx);
      window.setTimeout(() => setSasandoActiveIdx((cur) => (cur === stringIdx ? null : cur)), 320);
      if (sasandoDone) return;
      setSasandoHits((prev) => {
        const next = prev + 1;
        if (next >= target) {
          setSasandoDone(true);
          setSasandoNote(`Merdu sekali! Dawai ${noteNames[stringIdx] ?? 'Do'} melengkapi alunan Sasando Rote!`);
          soundFx.playRegionalCelebrationMelody(10);
          markStopDone('aksi_khas');
        } else {
          setSasandoNote(`Ting! Dawai ${stringIdx + 1} (${noteNames[stringIdx] ?? 'Do'}) bergema lembut (${next}/${target})`);
        }
        return next;
      });
    },
    [currentStep.aksiPemain, markStopDone, phase, sasandoDone]
  );

  // Stage 11 Kalbar signature action: Percobaan bayangan hampir hilang di Tugu Khatulistiwa
  const handleSelectEquatorTime = useCallback(
    (idx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'bayangan_khatulistiwa') return;
      const list = currentStep.aksiPemain.waktuList;
      const item = list[idx];
      if (!item) return;
      soundFx.playEquatorSunTick(idx);
      setEquatorIdx(idx);
      setEquatorVisitedIds((prev) => {
        const next = prev.includes(item.id) ? prev : [...prev, item.id];
        if (next.length >= list.length && !equatorDone) {
          setEquatorDone(true);
          soundFx.playRegionalCelebrationMelody(11);
          markStopDone('aksi_khas');
        }
        return next;
      });
    },
    [currentStep.aksiPemain, equatorDone, markStopDone, phase]
  );

  // Stage 12 Banjar signature action: Berbelanja dari perahu jukung Pasar Terapung
  const handleBuyBanjarBoatItem = useCallback(
    (itemId: string, idx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'belanja_perahu_banjar') return;
      const list = currentStep.aksiPemain.barangList;
      soundFx.playRiverBoatBell(idx);
      setBanjarActiveItemId(itemId);
      setBanjarBoughtIds((prev) => {
        const next = prev.includes(itemId) ? prev : [...prev, itemId];
        if (next.length >= list.length && !banjarDone) {
          setBanjarDone(true);
          soundFx.playRegionalCelebrationMelody(12);
          markStopDone('aksi_khas');
        }
        return next;
      });
    },
    [banjarDone, currentStep.aksiPemain, markStopDone, phase]
  );

  // Stage 13 Dayak Kenyah signature action: Memetik 5 senar Sape mengikuti nada
  const handlePluckSapeString = useCallback(
    (stringIdx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'petik_sape') return;
      const pattern = currentStep.aksiPemain.polaNada;
      const noteNames = ['Do', 'Re', 'Mi', 'Sol', 'La'];
      soundFx.playSapePluck(stringIdx);
      setSapeActiveStr(stringIdx);
      window.setTimeout(() => setSapeActiveStr((cur) => (cur === stringIdx ? null : cur)), 320);
      if (sapeDone) return;
      const expectedStr = pattern[sapeStepIdx] ?? 0;
      if (stringIdx === expectedStr) {
        const nextIdx = sapeStepIdx + 1;
        setSapeStepIdx(nextIdx);
        if (nextIdx >= pattern.length) {
          setSapeDone(true);
          setSapeNote(`Merdu sekali! Kamu berhasil memetik seluruh ${pattern.length} nada Sape Dayak Kenyah!`);
          soundFx.playRegionalCelebrationMelody(13);
          markStopDone('aksi_khas');
        } else {
          const nextStr = pattern[nextIdx] ?? 0;
          setSapeNote(
            `Tepat! Nada ${noteNames[stringIdx] ?? 'Do'} terdengar lembut (${nextIdx}/${pattern.length}). Selanjutnya petik Senar ${nextStr + 1}!`
          );
        }
      } else {
        setSapeNote(
          `Suara Senar ${stringIdx + 1} (${noteNames[stringIdx] ?? 'Do'}) lembut! Sekarang coba petik Senar ${expectedStr + 1} yang menyala emas ya.`
        );
      }
    },
    [currentStep.aksiPemain, markStopDone, phase, sapeDone, sapeStepIdx]
  );

  // Stage 14 Bugis-Makassar signature action: Memasang layar Kapal Phinisi bertahap lalu berlayar
  const handleAdvancePhinisiSail = useCallback(
    (targetIdx?: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'layar_phinisi') return;
      const list = currentStep.aksiPemain.tahapList;
      if (phinisiDone) return;
      const nextStep = typeof targetIdx === 'number' ? targetIdx : phinisiStageIdx;
      // Encourage ordered progression step-by-step (0 -> 1 -> 2)
      const clampedIdx = Math.min(phinisiStageIdx, Math.max(0, nextStep));
      const tahap = list[clampedIdx];
      if (!tahap) return;
      soundFx.playPhinisiSailHoist(clampedIdx);
      const nextCompletedCount = Math.max(phinisiStageIdx, clampedIdx + 1);
      setPhinisiStageIdx(nextCompletedCount);
      setPhinisiNote(tahap.keterangan);
      if (nextCompletedCount >= list.length) {
        setPhinisiDone(true);
        soundFx.playRegionalCelebrationMelody(14);
        markStopDone('aksi_khas');
      }
    },
    [currentStep.aksiPemain, markStopDone, phase, phinisiDone, phinisiStageIdx]
  );

  // Stage 15 Toraja signature action: Mewarnai 4 bidang ukiran Pa'ssura (Merah, Kuning, Hitam, Putih)
  const handlePaintPassuraPart = useCallback(
    (partId: string, idx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'warna_passura') return;
      const list = currentStep.aksiPemain.bidangList;
      soundFx.playPassuraPaintStroke(idx);
      setPassuraActiveId(partId);
      setPassuraColoredIds((prev) => {
        const next = prev.includes(partId) ? prev : [...prev, partId];
        if (next.length >= list.length && !passuraDone) {
          setPassuraDone(true);
          soundFx.playRegionalCelebrationMelody(15);
          markStopDone('aksi_khas');
        }
        return next;
      });
    },
    [currentStep.aksiPemain, markStopDone, passuraDone, phase]
  );

  // Stage 16 Minahasa signature action: Mengamati biota Taman Laut Bunaken tanpa menyentuh terumbu karang
  const handleObserveBunakenBiota = useCallback(
    (biotaId: string, idx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'observasi_bunaken') return;
      const list = currentStep.aksiPemain.biotaList;
      soundFx.playBunakenBubblePing(idx);
      setBunakenActiveId(biotaId);
      setBunakenObservedIds((prev) => {
        const next = prev.includes(biotaId) ? prev : [...prev, biotaId];
        if (next.length >= list.length && !bunakenDone) {
          setBunakenDone(true);
          soundFx.playRegionalCelebrationMelody(16);
          markStopDone('aksi_khas');
        }
        return next;
      });
    },
    [bunakenDone, currentStep.aksiPemain, markStopDone, phase]
  );

  // Stage 17 Maluku signature action: Menggulung Papeda dengan 2 garpu/gata-gata & mengenal rempah
  const handleSwirlPapeda = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'papeda_rempah_maluku') return;
    const target = currentStep.aksiPemain.langkahGulungTarget;
    const listLen = currentStep.aksiPemain.rempahList.length;
    if (papedaGulungCount >= target) return;
    const nextGulung = papedaGulungCount + 1;
    soundFx.playPapedaSwirl(nextGulung - 1);
    setPapedaGulungCount(nextGulung);
    if (nextGulung >= target && papedaRempahIds.length >= listLen && !papedaDone) {
      setPapedaDone(true);
      soundFx.playRegionalCelebrationMelody(17);
      markStopDone('aksi_khas');
    }
  }, [currentStep.aksiPemain, markStopDone, papedaDone, papedaGulungCount, papedaRempahIds.length, phase]);

  const handleInspectMalukuRempah = useCallback(
    (rempahId: string, idx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'papeda_rempah_maluku') return;
      const target = currentStep.aksiPemain.langkahGulungTarget;
      const listLen = currentStep.aksiPemain.rempahList.length;
      soundFx.playPapedaSwirl(idx + 2);
      setPapedaActiveRempahId(rempahId);
      const nextIds = papedaRempahIds.includes(rempahId)
        ? papedaRempahIds
        : [...papedaRempahIds, rempahId];
      setPapedaRempahIds(nextIds);
      if (papedaGulungCount >= target && nextIds.length >= listLen && !papedaDone) {
        setPapedaDone(true);
        soundFx.playRegionalCelebrationMelody(17);
        markStopDone('aksi_khas');
      }
    },
    [currentStep.aksiPemain, markStopDone, papedaDone, papedaGulungCount, papedaRempahIds, phase]
  );

  // Stage 18 Raja Ampat signature action: Jelajah perahu karst & amati Cenderawasih dari jarak aman
  const handleVisitRajaAmpatSpot = useCallback(
    (spotId: string, idx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'perahu_cenderawasih_raja_ampat') return;
      const list = currentStep.aksiPemain.posList;
      soundFx.playRajaAmpatBoatChime(idx);
      setRajaAmpatActiveId(spotId);
      const next = rajaAmpatVisitedIds.includes(spotId)
        ? rajaAmpatVisitedIds
        : [...rajaAmpatVisitedIds, spotId];
      setRajaAmpatVisitedIds(next);
      if (next.length >= list.length && !rajaAmpatDone) {
        setRajaAmpatDone(true);
        soundFx.playRegionalCelebrationMelody(18);
        markStopDone('aksi_khas');
      }
    },
    [currentStep.aksiPemain, markStopDone, phase, rajaAmpatDone, rajaAmpatVisitedIds]
  );

  // Stage 19 Lembah Baliem signature action: Menyusun 4 lapisan Bakar Batu (Barapen)
  const handleAddBakarBatuLayer = useCallback(
    (targetIdx?: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'bakar_batu_baliem') return;
      const list = currentStep.aksiPemain.lapisanList;
      if (bakarBatuDone) return;
      const nextIdx = typeof targetIdx === 'number' ? targetIdx : bakarBatuLayerIdx;
      const clampedIdx = Math.min(bakarBatuLayerIdx, Math.max(0, nextIdx));
      if (!list[clampedIdx]) return;
      soundFx.playBakarBatuThump(clampedIdx);
      const nextCount = Math.max(bakarBatuLayerIdx, clampedIdx + 1);
      setBakarBatuLayerIdx(nextCount);
      if (nextCount >= list.length) {
        setBakarBatuDone(true);
        soundFx.playRegionalCelebrationMelody(19);
        markStopDone('aksi_khas');
      }
    },
    [bakarBatuDone, bakarBatuLayerIdx, currentStep.aksiPemain, markStopDone, phase]
  );

  // Stage 20 Papua Selatan signature action: Mengenal 3 motif ukiran kayu Suku Asmat
  const handleInspectAsmatMotif = useCallback(
    (motifId: string, idx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'ukir_asmat') return;
      const list = currentStep.aksiPemain.motifList;
      soundFx.playAsmatCarveTap(idx);
      setAsmatActiveId(motifId);
      const next = asmatMotifIds.includes(motifId) ? asmatMotifIds : [...asmatMotifIds, motifId];
      setAsmatMotifIds(next);
      if (next.length >= list.length && !asmatDone) {
        setAsmatDone(true);
        soundFx.playRegionalCelebrationMelody(20);
        markStopDone('aksi_khas');
      }
    },
    [asmatDone, asmatMotifIds, currentStep.aksiPemain, markStopDone, phase]
  );

  // Stage 20 Grand Finale: Mendengarkan sapaan 6 pemandu pulau Nusantara
  const handleGreetNusantaraIsland = useCallback(
    (islandId: string, idx: number) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'sapaan_pulau_nusantara') return;
      const list = currentStep.aksiPemain.wilayahList;
      soundFx.playNusantaraFinaleChord(idx);
      setFinaleActiveId(islandId);
      const next = finaleIslandIds.includes(islandId)
        ? finaleIslandIds
        : [...finaleIslandIds, islandId];
      setFinaleIslandIds(next);
      if (next.length >= list.length && !finaleDone) {
        setFinaleNewlyCompletedId(islandId);
        setFinaleDone(true);
        soundFx.playRegionalCelebrationMelody(20);
      } else {
        setFinaleNewlyCompletedId(null);
      }
      setSpeechTriggerSeq((s) => s + 1);
    },
    [currentStep.aksiPemain, finaleDone, finaleIslandIds, phase]
  );

  // Traditional Attire piece placement handler (supports 3D drag-drop, tap-part-then-tap-character, UI buttons, and keyboard 1-3)
  const advanceAfterPartFitted = useCallback(() => {
    clearAutoAdvance();
    setAttireFeedback(null);
    setSelectedPartId(null);
    if (attirePartIdx + 1 < attireParts.length) {
      setAttirePartIdx((idx) => idx + 1);
    } else {
      markStopDone('busana');
      goToStep(stepIdx + 1);
    }
  }, [attirePartIdx, attireParts.length, clearAutoAdvance, goToStep, markStopDone, stepIdx]);

  const attemptPlaceAttirePart = useCallback(
    (partId: AcehAttirePartId, targetZone: AttireBodyZone) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'pasang_pakaian_adat' || !activeAttirePart) {
        return;
      }
      if (attireFeedback?.kind === 'right') return;

      // Keep 1-by-1 guided introduction orderly if player grabs a different display stand piece first
      if (partId !== activeAttirePart.id) {
        onTriggerWrongPartReturn?.(partId);
        soundFx.click();
        setSelectedPartId(activeAttirePart.id);
        setAttireFeedback({
          kind: 'wrong',
          text: `Yuk kita pasang ${activeAttirePart.name} dulu satu per satu ya!`,
          emotion: 'warm',
          gesture: 'menjelaskan',
          bubble: activeAttirePart.name,
          audioId: `${activeAttirePart.audioId}_order`,
        });
        setSpeechTriggerSeq((s) => s + 1);
        return;
      }

      if (targetZone === activeAttirePart.targetZone) {
        soundFx.itemSparkle('gold');
        setSelectedPartId(null);
        setFittedParts((prev) => (prev.includes(activeAttirePart.id) ? prev : [...prev, activeAttirePart.id]));
        setAttireFeedback({
          kind: 'right',
          text: activeAttirePart.fittedPraise,
          emotion: 'proud',
          gesture: 'tertawa',
          bubble: 'Pas sekali!',
          audioId: `${activeAttirePart.audioId}_fit`,
        });
        clearAutoAdvance();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceAfterPartFitted();
        }, 1550);
      } else {
        // Wrong body zone: gently return 3D piece to stand and give warm oral hint — ZERO punishment!
        onTriggerWrongPartReturn?.(partId);
        soundFx.click();
        setAttireFeedback({
          kind: 'wrong',
          text: activeAttirePart.wrongZoneHint,
          emotion: 'warm',
          gesture: 'menjelaskan',
          bubble: 'Coba lagi ya!',
          audioId: `${activeAttirePart.audioId}_hint`,
        });
        setSpeechTriggerSeq((s) => s + 1);
      }
    },
    [
      activeAttirePart,
      advanceAfterPartFitted,
      attireFeedback?.kind,
      clearAutoAdvance,
      currentStep.aksiPemain.tipe,
      onTriggerWrongPartReturn,
      phase,
    ]
  );

  // Listen to direct 3D clicks/taps on traditional house parts forwarded from Exploration3D!
  useEffect(() => {
    if (!partTapEvent || partTapEvent.seq === lastHandledTapSeqRef.current) return;
    lastHandledTapSeqRef.current = partTapEvent.seq;
    if (phase !== 'tour') return;

    if (partTapEvent.part === 'tangga' && currentStep.aksiPemain.tipe === 'interaksi_tangga') {
      triggerStairStep();
    } else if (partTapEvent.part === 'kolong' && currentStep.aksiPemain.tipe === 'interaksi_kolong') {
      triggerKolongShelter();
    } else if (partTapEvent.part === 'ukiran' && currentStep.aksiPemain.tipe === 'interaksi_ukiran') {
      triggerUkiranZoom();
    } else if (
      currentStep.aksiPemain.tipe === 'interaksi_rumah' &&
      partTapEvent.part === currentStep.aksiPemain.partId
    ) {
      triggerHousePartAction();
    }
  }, [
    currentStep.aksiPemain,
    partTapEvent,
    phase,
    triggerHousePartAction,
    triggerKolongShelter,
    triggerStairStep,
    triggerUkiranZoom,
  ]);

  // Listen to 3D Sanggar Busana drag-drop & tap-part-then-tap-character events from Exploration3D!
  useEffect(() => {
    if (!attireInteractionEvent || attireInteractionEvent.seq === lastHandledAttireSeqRef.current) return;
    lastHandledAttireSeqRef.current = attireInteractionEvent.seq;
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'pasang_pakaian_adat' || !activeAttirePart) {
      return;
    }

    if (attireInteractionEvent.kind === 'pick_part') {
      if (attireInteractionEvent.partId === activeAttirePart.id) {
        soundFx.click();
        setSelectedPartId(activeAttirePart.id);
        setAttireFeedback(null);
      } else {
        soundFx.click();
        setSelectedPartId(activeAttirePart.id);
        setAttireFeedback({
          kind: 'wrong',
          text: `Kita mulai dari ${activeAttirePart.name} dulu ya! Ketuk ${activeAttirePart.name} lalu ketuk karaktermu.`,
          emotion: 'warm',
          gesture: 'menjelaskan',
          bubble: activeAttirePart.name,
          audioId: `${activeAttirePart.audioId}_order`,
        });
        setSpeechTriggerSeq((s) => s + 1);
      }
    } else if (attireInteractionEvent.kind === 'tap_zone') {
      const partToPlace = selectedPartId ?? activeAttirePart.id;
      attemptPlaceAttirePart(partToPlace, attireInteractionEvent.zone);
    } else if (attireInteractionEvent.kind === 'drop_on_zone') {
      attemptPlaceAttirePart(attireInteractionEvent.partId, attireInteractionEvent.zone);
    }
  }, [
    activeAttirePart,
    attemptPlaceAttirePart,
    attireInteractionEvent,
    currentStep.aksiPemain.tipe,
    phase,
    selectedPartId,
  ]);

  // Warung Mie Aceh: Regional Greeting ("Peue haba?") — NEVER judge accent; praise every attempt!
  const handleSayRegionalGreeting = useCallback(
    (spokenTranscript?: string) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'sapaan_daerah') return;
      voiceEngine.stopListening();
      setIsListening(false);
      setMicNote(null);
      soundFx.emotionStinger('happy');
      setGreetingDone(true);
      onGreetingPracticed?.(
        scene.level,
        currentStep.aksiPemain.frasa,
        currentStep.aksiPemain.arti,
        currentStep.aksiPemain.audioIdPujian
          ? `stage${String(scene.level).padStart(2, '0')}/${currentStep.audioId ?? ''}`
          : undefined
      );
      setGreetingNote(
        spokenTranscript
          ? `Kamu menyapa: "${spokenTranscript}" — Keren!`
          : `Kamu menyapa: "${currentStep.aksiPemain.frasa}"`
      );
    },
    [currentStep.aksiPemain, currentStep.audioId, onGreetingPracticed, phase, scene.level]
  );

  // Warung Mie Aceh: Inspect / enlarge any 3D ingredient (speaks name + 1-sentence taste/aroma)
  const handleInspectIngredient = useCallback(
    (ingredientId: AcehIngredientId) => {
      if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'masak_makanan_khas' || !activeDish) {
        return;
      }
      if (cookFeedback?.kind === 'step_done') return;
      const spec = activeDish.ingredients.find((item) => item.id === ingredientId);
      if (!spec) return;
      soundFx.click();
      setEnlargedIngredientId(ingredientId);
      setCookFeedback({
        kind: 'ingredient',
        text: spec.aromaTasteSentence,
        audioId: spec.audioId,
        bubble: spec.name,
        emotion: 'warm',
        chefGesture: 'menjelaskan',
      });
      setSpeechTriggerSeq((s) => s + 1);
    },
    [activeDish, cookFeedback?.kind, currentStep.aksiPemain.tipe, phase]
  );

  const advanceAfterCookStep = useCallback(() => {
    clearAutoAdvance();
    setCookFeedback(null);
    setEnlargedIngredientId(null);
    setCookTaps(0);
    if (activeDish && cookStepIdx + 1 < activeDish.cookingSteps.length) {
      setCookStepIdx((idx) => idx + 1);
    } else {
      goToStep(stepIdx + 1);
    }
  }, [activeDish, clearAutoAdvance, cookStepIdx, goToStep, stepIdx]);

  // Warung Mie Aceh: Perform current cooking step (ulekan / tumis / mendidih / sajikan)
  const handleCookingAction = useCallback(() => {
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'masak_makanan_khas' || !activeCookStep) {
      return;
    }
    if (cookFeedback?.kind === 'step_done') {
      advanceAfterCookStep();
      return;
    }

    if (activeCookStep.soundCue === 'grind') soundFx.cookGrind();
    else if (activeCookStep.soundCue === 'sizzle') soundFx.cookSizzle();
    else if (activeCookStep.soundCue === 'boil') soundFx.cookBoil();
    else soundFx.cookServe();

    setEnlargedIngredientId(null);
    setWarungActionSeq((s) => s + 1);

    setCookTaps((prev) => {
      const next = prev + 1;
      if (next >= activeCookStep.tapsNeeded) {
        soundFx.itemSparkle('gold');
        setCookFeedback({
          kind: 'step_done',
          text: activeCookStep.donePraise,
          audioId: activeCookStep.doneAudioId,
          bubble: 'Harum sekali!',
          emotion: 'proud',
          chefGesture: 'tertawa',
        });
        clearAutoAdvance();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceAfterCookStep();
        }, 1800);
      } else {
        setCookFeedback(null);
      }
      return next;
    });
  }, [
    activeCookStep,
    advanceAfterCookStep,
    clearAutoAdvance,
    cookFeedback?.kind,
    currentStep.aksiPemain.tipe,
    phase,
  ]);

  // Listen to direct 3D Warung Mie Aceh clicks (ingredient bowls or wok/cobek) forwarded from Exploration3D!
  useEffect(() => {
    if (!warungInteractionEvent || warungInteractionEvent.seq === lastHandledWarungSeqRef.current) return;
    lastHandledWarungSeqRef.current = warungInteractionEvent.seq;
    if (phase !== 'tour' || currentStep.aksiPemain.tipe !== 'masak_makanan_khas') return;

    if (warungInteractionEvent.kind === 'tap_ingredient') {
      handleInspectIngredient(warungInteractionEvent.ingredientId);
    } else if (warungInteractionEvent.kind === 'tap_cook_action') {
      handleCookingAction();
    }
  }, [
    currentStep.aksiPemain.tipe,
    handleCookingAction,
    handleInspectIngredient,
    phase,
    warungInteractionEvent,
  ]);

  const handleChooseReply = useCallback((choice: CultureReplyOption) => {
    voiceEngine.stopListening();
    setMicNote(null);
    if (choice.benar === false) {
      soundFx.click(); // Gentle neutral chime — never harsh error buzzer or HP loss!
    } else {
      soundFx.emotionStinger('happy');
    }
    setSelectedReply(choice);
  }, []);

  const handleQuizAnswer = useCallback(
    (optionIndex: number) => {
      if (phase !== 'quiz' || !currentQuizQ || quizSelectedIdx !== null) return;
      voiceEngine.stopListening();
      setMicNote(null);
      setQuizSelectedIdx(optionIndex);
      if (optionIndex === currentQuizQ.correctIndex) {
        soundFx.itemSparkle('gold');
        setQuizScore((s) => s + 1);
      } else {
        // Warm, kind correction — zero HP deduction!
        soundFx.click();
      }
    },
    [currentQuizQ, phase, quizSelectedIdx]
  );

  // Always-visible "Ulangi" button handler
  const handleRepeat = useCallback(() => {
    soundFx.click();
    // Toggle suara di dialog lain bisa mematikan mesin suara global; tombol Ulangi menyalakannya lagi.
    voiceEngine.enabled = true;
    if (audioSettings.get().muted) {
      audioSettings.update({ muted: false });
      voiceEngine.enabled = true;
    } else if (audioSettings.get().characterVolume <= 0.001) {
      audioSettings.update({ characterVolume: 0.9 });
      voiceEngine.enabled = true;
    }
    const seqItems = 'sequenceItems' in activeDisplay ? activeDisplay.sequenceItems : undefined;
    const role = activeDisplay.isChef ? 'chef' : activeDisplay.speakerGender === 'male' ? 'mentor' : 'guide';
    if (seqItems && seqItems.length > 1) {
      voiceEngine.speakSequence(
        seqItems.map((item) => ({
          text: item.text,
          options: {
            speakerId: activeDisplay.speaker,
            role,
            gender: activeDisplay.speakerGender,
            emotion: item.emotion ?? activeDisplay.emotion,
            audioId: item.audioId,
            stageLevel: scene.level,
          },
        }))
      );
      return;
    }
    voiceEngine.speak(activeDisplay.text, {
      speakerId: activeDisplay.speaker,
      role,
      gender: activeDisplay.speakerGender,
      emotion: activeDisplay.emotion,
      audioId: activeDisplay.audioId,
      stageLevel: scene.level,
    });
  }, [activeDisplay, scene.level]);

  // Pause / Resume voice button handler (keeps subtitle, mouth, and gestures in sync!)
  const handleTogglePauseVoice = useCallback(() => {
    soundFx.click();
    if (!playback.speaking) {
      handleRepeat();
      return;
    }
    voiceEngine.togglePauseSpeaking();
  }, [handleRepeat, playback.speaking]);

  // Always-visible "Lanjut" button handler
  const handleNext = useCallback(() => {
    soundFx.click();
    voiceEngine.stopListening();
    setMicNote(null);

    if (phase === 'done') {
      persistProgress({ tourCompleted: true, quizCompleted: true });
      onExit();
      return;
    }

    if (phase === 'quiz') {
      if (quizSelectedIdx === null) {
        // Gentle nudge if student hasn't picked an option yet
        setMicNote('Pilih salah satu jawaban A, B, C, atau D dulu ya.');
        return;
      }
      if (quizIdx + 1 < quizQuestions.length) {
        setQuizIdx((idx) => idx + 1);
        setQuizSelectedIdx(null);
      } else {
        setPhase('done');
        persistProgress({ tourCompleted: true, quizCompleted: true });
        if (!quizRewarded) {
          setQuizRewarded(true);
          onCompleteQuiz(quizScore, quizQuestions.length, { ...visitedPlacesRef.current });
        }
      }
      return;
    }

    // Tour phase:
    if (currentStep.aksiPemain.tipe === 'interaksi_tangga') {
      if (stairCount < currentStep.aksiPemain.jumlahAnakTangga) {
        triggerStairStep();
        return;
      }
      markStopDone('tangga');
      goToStep(stepIdx + 1);
      return;
    }

    if (currentStep.aksiPemain.tipe === 'interaksi_kolong') {
      triggerKolongShelter();
      return;
    }

    if (currentStep.aksiPemain.tipe === 'interaksi_ukiran') {
      triggerUkiranZoom();
      return;
    }

    if (currentStep.aksiPemain.tipe === 'interaksi_rumah') {
      const target = currentStep.aksiPemain.targetKetukan ?? 1;
      if (houseActionCount < target) {
        triggerHousePartAction();
        return;
      }
      goToStep(stepIdx + 1);
      return;
    }

    if (currentStep.aksiPemain.tipe === 'tari_tortor') {
      handleTortorBeatTap();
      return;
    }

    if (currentStep.aksiPemain.tipe === 'susun_songket') {
      if (songketDone) {
        goToStep(stepIdx + 1);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'balik_kerak_telor') {
      handleFlipKerakTelor();
      return;
    }

    if (currentStep.aksiPemain.tipe === 'main_angklung') {
      if (angklungDone) {
        goToStep(stepIdx + 1);
      } else {
        handlePlayAngklungNote(angklungHits % 5);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'membatik_canting') {
      handleAdvanceBatikPoint();
      return;
    }

    if (currentStep.aksiPemain.tipe === 'gerak_relief') {
      if (reliefDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextPanelIdx = currentStep.aksiPemain.panelList.findIndex(
          (p) => !reliefOpenedIds.includes(p.id)
        );
        if (nextPanelIdx >= 0) {
          handleAwakenReliefPanel(currentStep.aksiPemain.panelList[nextPanelIdx].id, nextPanelIdx);
        }
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'kenal_kluwek') {
      handleAdvanceKluwekStage();
      return;
    }

    if (currentStep.aksiPemain.tipe === 'tari_bali') {
      if (baliDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextPoseIdx = currentStep.aksiPemain.gerakList.findIndex(
          (g) => !baliPoseDoneIds.includes(g.id)
        );
        if (nextPoseIdx >= 0) {
          handlePracticeBaliPose(currentStep.aksiPemain.gerakList[nextPoseIdx].id, nextPoseIdx);
        }
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'tenun_irama') {
      handleTenunBeatTap();
      return;
    }

    if (currentStep.aksiPemain.tipe === 'main_sasando') {
      if (sasandoDone) {
        goToStep(stepIdx + 1);
      } else {
        handlePluckSasandoString(sasandoHits % 6);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'bayangan_khatulistiwa') {
      if (equatorDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextIdx = currentStep.aksiPemain.waktuList.findIndex(
          (w) => !equatorVisitedIds.includes(w.id)
        );
        handleSelectEquatorTime(nextIdx >= 0 ? nextIdx : 0);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'belanja_perahu_banjar') {
      if (banjarDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextIdx = currentStep.aksiPemain.barangList.findIndex(
          (b) => !banjarBoughtIds.includes(b.id)
        );
        const item = currentStep.aksiPemain.barangList[nextIdx >= 0 ? nextIdx : 0];
        if (item) handleBuyBanjarBoatItem(item.id, nextIdx >= 0 ? nextIdx : 0);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'petik_sape') {
      if (sapeDone) {
        goToStep(stepIdx + 1);
      } else {
        const targetStr = currentStep.aksiPemain.polaNada[sapeStepIdx] ?? 0;
        handlePluckSapeString(targetStr);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'layar_phinisi') {
      if (phinisiDone) {
        goToStep(stepIdx + 1);
      } else {
        handleAdvancePhinisiSail(phinisiStageIdx);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'warna_passura') {
      if (passuraDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextIdx = currentStep.aksiPemain.bidangList.findIndex(
          (b) => !passuraColoredIds.includes(b.id)
        );
        const item = currentStep.aksiPemain.bidangList[nextIdx >= 0 ? nextIdx : 0];
        if (item) handlePaintPassuraPart(item.id, nextIdx >= 0 ? nextIdx : 0);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'observasi_bunaken') {
      if (bunakenDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextIdx = currentStep.aksiPemain.biotaList.findIndex(
          (b) => !bunakenObservedIds.includes(b.id)
        );
        const item = currentStep.aksiPemain.biotaList[nextIdx >= 0 ? nextIdx : 0];
        if (item) handleObserveBunakenBiota(item.id, nextIdx >= 0 ? nextIdx : 0);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'papeda_rempah_maluku') {
      if (papedaDone) {
        goToStep(stepIdx + 1);
      } else if (papedaGulungCount < currentStep.aksiPemain.langkahGulungTarget) {
        handleSwirlPapeda();
      } else {
        const nextIdx = currentStep.aksiPemain.rempahList.findIndex(
          (r) => !papedaRempahIds.includes(r.id)
        );
        const item = currentStep.aksiPemain.rempahList[nextIdx >= 0 ? nextIdx : 0];
        if (item) handleInspectMalukuRempah(item.id, nextIdx >= 0 ? nextIdx : 0);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'perahu_cenderawasih_raja_ampat') {
      if (rajaAmpatDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextIdx = currentStep.aksiPemain.posList.findIndex(
          (p) => !rajaAmpatVisitedIds.includes(p.id)
        );
        const item = currentStep.aksiPemain.posList[nextIdx >= 0 ? nextIdx : 0];
        if (item) handleVisitRajaAmpatSpot(item.id, nextIdx >= 0 ? nextIdx : 0);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'bakar_batu_baliem') {
      if (bakarBatuDone) {
        goToStep(stepIdx + 1);
      } else {
        handleAddBakarBatuLayer(bakarBatuLayerIdx);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'ukir_asmat') {
      if (asmatDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextIdx = currentStep.aksiPemain.motifList.findIndex(
          (m) => !asmatMotifIds.includes(m.id)
        );
        const item = currentStep.aksiPemain.motifList[nextIdx >= 0 ? nextIdx : 0];
        if (item) handleInspectAsmatMotif(item.id, nextIdx >= 0 ? nextIdx : 0);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'sapaan_pulau_nusantara') {
      if (finaleDone) {
        goToStep(stepIdx + 1);
      } else {
        const nextIdx = currentStep.aksiPemain.wilayahList.findIndex(
          (w) => !finaleIslandIds.includes(w.id)
        );
        const item = currentStep.aksiPemain.wilayahList[nextIdx >= 0 ? nextIdx : 0];
        if (item) handleGreetNusantaraIsland(item.id, nextIdx >= 0 ? nextIdx : 0);
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'pasang_pakaian_adat') {
      if (attireFeedback?.kind === 'right') {
        advanceAfterPartFitted();
      }
      return;
    }

    if (currentStep.aksiPemain.tipe === 'pamer_cermin') {
      goToStep(stepIdx + 1);
      return;
    }

    if (currentStep.aksiPemain.tipe === 'sapaan_daerah') {
      if (!greetingDone) {
        handleSayRegionalGreeting();
        return;
      }
      goToStep(stepIdx + 1);
      return;
    }

    if (currentStep.aksiPemain.tipe === 'masak_makanan_khas') {
      handleCookingAction();
      return;
    }

    if (currentStep.aksiPemain.tipe === 'cerita_kuliner') {
      goToStep(stepIdx + 1);
      return;
    }

    if (currentStep.aksiPemain.tipe === 'mulai_kuis') {
      persistProgress({ tourCompleted: true });
      setPhase('quiz');
      setQuizIdx(0);
      setQuizSelectedIdx(null);
      setQuizScore(0);
      return;
    }

    goToStep(stepIdx + 1);
  }, [
    advanceAfterPartFitted,
    angklungDone,
    angklungHits,
    asmatDone,
    asmatMotifIds,
    attireFeedback?.kind,
    bakarBatuDone,
    bakarBatuLayerIdx,
    baliDone,
    baliPoseDoneIds,
    banjarBoughtIds,
    banjarDone,
    bunakenDone,
    bunakenObservedIds,
    currentStep.aksiPemain,
    equatorDone,
    equatorVisitedIds,
    finaleDone,
    finaleIslandIds,
    goToStep,
    greetingDone,
    handleAddBakarBatuLayer,
    handleAdvanceBatikPoint,
    handleAdvanceKluwekStage,
    handleAdvancePhinisiSail,
    handleAwakenReliefPanel,
    handleBuyBanjarBoatItem,
    handleCookingAction,
    handleFlipKerakTelor,
    handleGreetNusantaraIsland,
    handleInspectAsmatMotif,
    handleInspectMalukuRempah,
    handleObserveBunakenBiota,
    handlePaintPassuraPart,
    handlePlayAngklungNote,
    handlePluckSapeString,
    handlePluckSasandoString,
    handlePracticeBaliPose,
    handleSayRegionalGreeting,
    handleSelectEquatorTime,
    handleSwirlPapeda,
    handleTenunBeatTap,
    handleTortorBeatTap,
    handleVisitRajaAmpatSpot,
    houseActionCount,
    markStopDone,
    onCompleteQuiz,
    onExit,
    papedaDone,
    papedaGulungCount,
    papedaRempahIds,
    passuraColoredIds,
    passuraDone,
    persistProgress,
    phase,
    phinisiDone,
    phinisiStageIdx,
    quizIdx,
    quizQuestions.length,
    quizRewarded,
    quizScore,
    quizSelectedIdx,
    rajaAmpatDone,
    rajaAmpatVisitedIds,
    reliefDone,
    reliefOpenedIds,
    sapeDone,
    sapeStepIdx,
    sasandoDone,
    sasandoHits,
    songketDone,
    stairCount,
    stepIdx,
    triggerHousePartAction,
    triggerKolongShelter,
    triggerStairStep,
    triggerUkiranZoom,
  ]);

  const handleExit = useCallback(() => {
    soundFx.click();
    clearAutoAdvance();
    voiceEngine.stopListening();
    voiceEngine.stopSpeaking();
    persistProgress({});
    onExit();
  }, [clearAutoAdvance, onExit, persistProgress]);

  const handleToggleMic = useCallback(() => {
    if (isListening) {
      voiceEngine.stopListening();
      setIsListening(false);
      return;
    }
    setMicNote(null);

    // Optional mic for regional greeting ("Peue haba?") — praises EVERY attempt without judging accent!
    if (phase === 'tour' && !greetingDone && currentStep.aksiPemain.tipe === 'sapaan_daerah') {
      const ok = voiceEngine.startListening({
        onInterim: (t) => setMicNote(`Mendengar: "${t}"`),
        onFinal: (transcript) => {
          setIsListening(false);
          handleSayRegionalGreeting(transcript);
        },
        onError: () => {
          setIsListening(false);
          setMicNote('Tidak apa-apa! Kamu juga bisa ketuk tombol "Ucapkan" di atas.');
        },
        onEnd: () => setIsListening(false),
      });
      if (ok) setIsListening(true);
      return;
    }

    if (phase === 'quiz' && currentQuizQ && quizSelectedIdx === null) {
      const ok = voiceEngine.startListening({
        onInterim: (t) => setMicNote(`Mendengar: "${t}"`),
        onFinal: (transcript) => {
          setIsListening(false);
          const idx = matchSpokenChoiceIndex(
            transcript,
            currentQuizQ.options.map((opt) => ({ label: opt, voiceKeywords: [opt] }))
          );
          if (idx >= 0) {
            handleQuizAnswer(idx);
          } else {
            setMicNote(`"${transcript}" belum cocok. Silakan ketuk tombol A–D.`);
          }
        },
        onError: (msg) => {
          setIsListening(false);
          setMicNote(msg);
        },
        onEnd: () => setIsListening(false),
      });
      if (ok) setIsListening(true);
      return;
    }

    if (phase === 'tour' && !selectedReply && currentStep.aksiPemain.tipe === 'pilih_balasan') {
      const choices = currentStep.aksiPemain.pilihan;
      const ok = voiceEngine.startListening({
        onInterim: (t) => setMicNote(`Mendengar: "${t}"`),
        onFinal: (transcript) => {
          setIsListening(false);
          const idx = matchSpokenChoiceIndex(transcript, choices);
          if (idx >= 0) {
            handleChooseReply(choices[idx]);
          } else {
            setMicNote(`"${transcript}" belum cocok. Ketuk salah satu tombol balasan ya.`);
          }
        },
        onError: (msg) => {
          setIsListening(false);
          setMicNote(msg);
        },
        onEnd: () => setIsListening(false),
      });
      if (ok) setIsListening(true);
    }
  }, [
    currentQuizQ,
    currentStep.aksiPemain,
    greetingDone,
    handleChooseReply,
    handleQuizAnswer,
    handleSayRegionalGreeting,
    isListening,
    phase,
    quizSelectedIdx,
    selectedReply,
  ]);

  // Full keyboard accessibility (1-5 ingredients/choices, Space/Enter to act/continue, R to repeat, Escape to exit)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Modal (mis. Pengaturan Suara) di atas sanggar: tombolnya milik modal, bukan adegan.
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        handleExit();
        return;
      }
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleRepeat();
        return;
      }
      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handleTogglePauseVoice();
        return;
      }
      if (phase === 'quiz' && currentQuizQ && quizSelectedIdx === null) {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentQuizQ.options.length) {
          e.preventDefault();
          handleQuizAnswer(digit - 1);
          return;
        }
      }
      if (phase === 'tour' && !selectedReply && currentStep.aksiPemain.tipe === 'pilih_balasan') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.pilihan.length) {
          e.preventDefault();
          handleChooseReply(currentStep.aksiPemain.pilihan[digit - 1]);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'pasang_pakaian_adat' && activeAttirePart) {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= ATTIRE_ZONES.length) {
          e.preventDefault();
          attemptPlaceAttirePart(selectedPartId ?? activeAttirePart.id, ATTIRE_ZONES[digit - 1]);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'masak_makanan_khas' && activeDish) {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= activeDish.ingredients.length) {
          e.preventDefault();
          handleInspectIngredient(activeDish.ingredients[digit - 1].id);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'susun_songket' && !songketDone) {
        const digit = Number(e.key);
        const order = [1, 3, 0, 2];
        if (digit >= 1 && digit <= currentStep.aksiPemain.motifList.length) {
          e.preventDefault();
          const picked = currentStep.aksiPemain.motifList[order[digit - 1] ?? digit - 1];
          if (picked) handlePlaceSongketMotif(picked.id);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'main_angklung') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= 5) {
          e.preventDefault();
          handlePlayAngklungNote(digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'gerak_relief') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.panelList.length) {
          e.preventDefault();
          const panel = currentStep.aksiPemain.panelList[digit - 1];
          if (panel) handleAwakenReliefPanel(panel.id, digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'membatik_canting' && e.key === 'ArrowRight') {
        e.preventDefault();
        handleAdvanceBatikPoint();
        return;
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'tari_bali') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.gerakList.length) {
          e.preventDefault();
          const pose = currentStep.aksiPemain.gerakList[digit - 1];
          if (pose) handlePracticeBaliPose(pose.id, digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'main_sasando') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= 6) {
          e.preventDefault();
          handlePluckSasandoString(digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'bayangan_khatulistiwa') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.waktuList.length) {
          e.preventDefault();
          handleSelectEquatorTime(digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'belanja_perahu_banjar') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.barangList.length) {
          e.preventDefault();
          const item = currentStep.aksiPemain.barangList[digit - 1];
          if (item) handleBuyBanjarBoatItem(item.id, digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'petik_sape') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= 5) {
          e.preventDefault();
          handlePluckSapeString(digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'layar_phinisi') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.tahapList.length) {
          e.preventDefault();
          handleAdvancePhinisiSail(digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'warna_passura') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.bidangList.length) {
          e.preventDefault();
          const item = currentStep.aksiPemain.bidangList[digit - 1];
          if (item) handlePaintPassuraPart(item.id, digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'observasi_bunaken') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.biotaList.length) {
          e.preventDefault();
          const item = currentStep.aksiPemain.biotaList[digit - 1];
          if (item) handleObserveBunakenBiota(item.id, digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'papeda_rempah_maluku') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.rempahList.length) {
          e.preventDefault();
          const item = currentStep.aksiPemain.rempahList[digit - 1];
          if (item) handleInspectMalukuRempah(item.id, digit - 1);
          return;
        }
        if (digit === 3) {
          e.preventDefault();
          handleSwirlPapeda();
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'perahu_cenderawasih_raja_ampat') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.posList.length) {
          e.preventDefault();
          const item = currentStep.aksiPemain.posList[digit - 1];
          if (item) handleVisitRajaAmpatSpot(item.id, digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'bakar_batu_baliem') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.lapisanList.length) {
          e.preventDefault();
          handleAddBakarBatuLayer(digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'ukir_asmat') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.motifList.length) {
          e.preventDefault();
          const item = currentStep.aksiPemain.motifList[digit - 1];
          if (item) handleInspectAsmatMotif(item.id, digit - 1);
          return;
        }
      }
      if (phase === 'tour' && currentStep.aksiPemain.tipe === 'sapaan_pulau_nusantara') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= currentStep.aksiPemain.wilayahList.length) {
          e.preventDefault();
          const item = currentStep.aksiPemain.wilayahList[digit - 1];
          if (item) handleGreetNusantaraIsland(item.id, digit - 1);
          return;
        }
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeAttirePart,
    activeDish,
    attemptPlaceAttirePart,
    currentQuizQ,
    currentStep.aksiPemain,
    handleAddBakarBatuLayer,
    handleAdvanceBatikPoint,
    handleAdvancePhinisiSail,
    handleAwakenReliefPanel,
    handleBuyBanjarBoatItem,
    handleChooseReply,
    handleExit,
    handleGreetNusantaraIsland,
    handleInspectAsmatMotif,
    handleInspectIngredient,
    handleInspectMalukuRempah,
    handleNext,
    handleObserveBunakenBiota,
    handlePaintPassuraPart,
    handlePlaceSongketMotif,
    handlePlayAngklungNote,
    handlePluckSapeString,
    handlePluckSasandoString,
    handlePracticeBaliPose,
    handleQuizAnswer,
    handleRepeat,
    handleSelectEquatorTime,
    handleSwirlPapeda,
    handleTogglePauseVoice,
    handleVisitRajaAmpatSpot,
    phase,
    quizSelectedIdx,
    selectedPartId,
    selectedReply,
    songketDone,
  ]);

  const showMicButton =
    voiceEngine.isSpeechRecognitionSupported() &&
    ((phase === 'tour' && !selectedReply && currentStep.aksiPemain.tipe === 'pilih_balasan') ||
      (phase === 'tour' && !greetingDone && currentStep.aksiPemain.tipe === 'sapaan_daerah') ||
      (phase === 'quiz' && quizSelectedIdx === null));

  const nextButtonLabel = useMemo(() => {
    if (phase === 'done') return 'Selesai';
    if (phase === 'quiz') {
      return quizIdx + 1 < quizQuestions.length ? 'Soal Berikutnya' : 'Lihat Hasil';
    }
    if (currentStep.aksiPemain.tipe === 'lanjut' && currentStep.aksiPemain.labelTombol) {
      return currentStep.aksiPemain.labelTombol;
    }
    if (currentStep.aksiPemain.tipe === 'interaksi_rumah') {
      return currentStep.aksiPemain.labelTombol;
    }
    if (currentStep.aksiPemain.tipe === 'tari_tortor') {
      return tortorDone ? 'Lanjut ke Dapur' : 'Gerak Tor-tor!';
    }
    if (currentStep.aksiPemain.tipe === 'susun_songket') {
      return songketDone ? 'Lanjut ke Warung' : 'Susun Motif';
    }
    if (currentStep.aksiPemain.tipe === 'balik_kerak_telor') {
      return kerakDone ? 'Lanjut Cicipi' : 'Balik Wajan!';
    }
    if (currentStep.aksiPemain.tipe === 'main_angklung') {
      return angklungDone ? 'Lanjut ke Warung' : 'Mainkan Angklung';
    }
    if (currentStep.aksiPemain.tipe === 'membatik_canting') {
      return batikDone ? 'Lanjut ke Borobudur' : 'Tarik Canting';
    }
    if (currentStep.aksiPemain.tipe === 'gerak_relief') {
      return reliefDone ? 'Lanjut ke Warung' : 'Hidupkan Relief';
    }
    if (currentStep.aksiPemain.tipe === 'kenal_kluwek') {
      return kluwekDone ? 'Lanjut Memasak' : 'Lihat Tahap Berikutnya';
    }
    if (currentStep.aksiPemain.tipe === 'tari_bali') {
      return baliDone ? 'Lanjut ke Warung' : 'Tirukan Gerak Tari';
    }
    if (currentStep.aksiPemain.tipe === 'tenun_irama') {
      return tenunDone ? 'Lanjut ke Warung' : 'Dorong Toropong!';
    }
    if (currentStep.aksiPemain.tipe === 'main_sasando') {
      return sasandoDone ? 'Lanjut ke Warung' : 'Petik Sasando';
    }
    if (currentStep.aksiPemain.tipe === 'bayangan_khatulistiwa') {
      return equatorDone ? 'Lanjut ke Sanggar' : 'Geser Waktu Matahari';
    }
    if (currentStep.aksiPemain.tipe === 'belanja_perahu_banjar') {
      return banjarDone ? 'Lanjut ke Sanggar' : 'Sapa & Beli di Perahu';
    }
    if (currentStep.aksiPemain.tipe === 'petik_sape') {
      return sapeDone ? 'Lanjut ke Warung' : 'Petik Nada Sape';
    }
    if (currentStep.aksiPemain.tipe === 'layar_phinisi') {
      if (phinisiDone) return 'Lanjut ke Sanggar';
      return currentStep.aksiPemain.tahapList[phinisiStageIdx]?.labelTombol ?? 'Pasang Layar Phinisi';
    }
    if (currentStep.aksiPemain.tipe === 'warna_passura') {
      return passuraDone ? 'Lanjut ke Sanggar' : "Warnai Ukiran Pa'ssura";
    }
    if (currentStep.aksiPemain.tipe === 'observasi_bunaken') {
      return bunakenDone ? 'Lanjut ke Sanggar' : 'Amati Biota Bunaken';
    }
    if (currentStep.aksiPemain.tipe === 'papeda_rempah_maluku') {
      if (papedaDone) return 'Lanjut ke Sanggar';
      return papedaGulungCount < currentStep.aksiPemain.langkahGulungTarget
        ? 'Gulung Papeda (2 Garpu)'
        : 'Kenali Rempah Maluku';
    }
    if (currentStep.aksiPemain.tipe === 'perahu_cenderawasih_raja_ampat') {
      return rajaAmpatDone ? 'Lanjut ke Sanggar' : 'Jelajah Perahu Karst';
    }
    if (currentStep.aksiPemain.tipe === 'bakar_batu_baliem') {
      if (bakarBatuDone) return 'Lanjut ke Sanggar';
      return currentStep.aksiPemain.lapisanList[bakarBatuLayerIdx]?.nama ?? 'Susun Bakar Batu';
    }
    if (currentStep.aksiPemain.tipe === 'ukir_asmat') {
      return asmatDone ? 'Lanjut ke Sanggar' : 'Kenali Ukiran Asmat';
    }
    if (currentStep.aksiPemain.tipe === 'sapaan_pulau_nusantara') {
      return finaleDone ? 'Lanjut ke Kuis Pamungkas' : 'Sapa Pemandu Pulau';
    }
    if (currentStep.aksiPemain.tipe === 'sapaan_daerah') {
      return greetingDone ? 'Mulai Memasak' : 'Ucapkan';
    }
    if (currentStep.aksiPemain.tipe === 'masak_makanan_khas' && activeCookStep) {
      return cookFeedback?.kind === 'step_done' ? 'Langkah Berikutnya' : activeCookStep.actionButtonLabel;
    }
    if (currentStep.aksiPemain.tipe === 'mulai_kuis') {
      return currentStep.aksiPemain.labelTombol;
    }
    return 'Lanjut';
  }, [
    activeCookStep,
    angklungDone,
    asmatDone,
    bakarBatuDone,
    bakarBatuLayerIdx,
    baliDone,
    banjarDone,
    batikDone,
    bunakenDone,
    cookFeedback?.kind,
    currentStep.aksiPemain,
    equatorDone,
    finaleDone,
    greetingDone,
    kerakDone,
    kluwekDone,
    papedaDone,
    papedaGulungCount,
    passuraDone,
    phase,
    phinisiDone,
    phinisiStageIdx,
    quizIdx,
    quizQuestions.length,
    rajaAmpatDone,
    reliefDone,
    sapeDone,
    sasandoDone,
    songketDone,
    tenunDone,
    tortorDone,
  ]);

  const canAdvanceWithNext =
    phase === 'done' ||
    (phase === 'quiz' && quizSelectedIdx !== null) ||
    (phase === 'tour' &&
      (selectedReply !== null ||
        currentStep.aksiPemain.tipe === 'lanjut' ||
        currentStep.aksiPemain.tipe === 'pamer_cermin' ||
        currentStep.aksiPemain.tipe === 'sapaan_daerah' ||
        currentStep.aksiPemain.tipe === 'masak_makanan_khas' ||
        currentStep.aksiPemain.tipe === 'cerita_kuliner' ||
        currentStep.aksiPemain.tipe === 'mulai_kuis' ||
        currentStep.aksiPemain.tipe === 'interaksi_tangga' ||
        currentStep.aksiPemain.tipe === 'interaksi_kolong' ||
        currentStep.aksiPemain.tipe === 'interaksi_ukiran' ||
        currentStep.aksiPemain.tipe === 'interaksi_rumah' ||
        currentStep.aksiPemain.tipe === 'tari_tortor' ||
        currentStep.aksiPemain.tipe === 'balik_kerak_telor' ||
        currentStep.aksiPemain.tipe === 'main_angklung' ||
        currentStep.aksiPemain.tipe === 'membatik_canting' ||
        currentStep.aksiPemain.tipe === 'gerak_relief' ||
        currentStep.aksiPemain.tipe === 'kenal_kluwek' ||
        currentStep.aksiPemain.tipe === 'tari_bali' ||
        currentStep.aksiPemain.tipe === 'tenun_irama' ||
        currentStep.aksiPemain.tipe === 'main_sasando' ||
        currentStep.aksiPemain.tipe === 'bayangan_khatulistiwa' ||
        currentStep.aksiPemain.tipe === 'belanja_perahu_banjar' ||
        currentStep.aksiPemain.tipe === 'petik_sape' ||
        currentStep.aksiPemain.tipe === 'layar_phinisi' ||
        currentStep.aksiPemain.tipe === 'warna_passura' ||
        currentStep.aksiPemain.tipe === 'observasi_bunaken' ||
        currentStep.aksiPemain.tipe === 'papeda_rempah_maluku' ||
        currentStep.aksiPemain.tipe === 'perahu_cenderawasih_raja_ampat' ||
        currentStep.aksiPemain.tipe === 'bakar_batu_baliem' ||
        currentStep.aksiPemain.tipe === 'ukir_asmat' ||
        currentStep.aksiPemain.tipe === 'sapaan_pulau_nusantara' ||
        (currentStep.aksiPemain.tipe === 'susun_songket' && songketDone) ||
        (currentStep.aksiPemain.tipe === 'pasang_pakaian_adat' && attireFeedback?.kind === 'right')));

  // Bug #9: Smoothly auto-scroll top step strip horizontally to keep the active step centered
  useEffect(() => {
    const strip = stepStripRef.current;
    const stopKey = currentStep.perhentian;
    const activeEl = phase === 'tour' && stopKey ? stepItemRefs.current[stopKey] : null;
    if (!strip || !activeEl) return;
    const targetLeft = Math.max(
      0,
      activeEl.offsetLeft - strip.clientWidth / 2 + activeEl.clientWidth / 2
    );
    strip.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [currentStep.perhentian, phase, scene.sceneId]);

  // Bug #5: Measure bottom dock height live so 3D camera shifts characters cleanly above the panel
  useEffect(() => {
    if (!onBottomPanelHeightChange) return;
    const el = bottomDockRef.current;
    if (!el) return;
    const notify = () => {
      onBottomPanelHeightChange(Math.round(el.getBoundingClientRect().height + 16));
    };
    notify();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(notify) : null;
    ro?.observe(el);
    window.addEventListener('resize', notify);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', notify);
      onBottomPanelHeightChange(0);
    };
  }, [onBottomPanelHeightChange, phase, stepIdx, selectedReply]);

  const showCookingPanel =
    phase === 'tour' &&
    currentStep.aksiPemain.tipe === 'masak_makanan_khas' &&
    Boolean(activeDish) &&
    Boolean(activeCookStep);

  const renderCookingPanel = (variant: 'side' | 'compact') => {
    if (!showCookingPanel || !activeDish || !activeCookStep) return null;
    const isSide = variant === 'side';
    return (
      <div
        className={`flex flex-col rounded-2xl border-2 border-orange-400 bg-[#24140D]/95 shadow-xl ${
          isSide ? 'gap-2.5 p-3' : 'gap-1.5 p-2 sm:p-2.5'
        }`}
      >
        <div className={`flex items-center gap-2.5 ${isSide ? 'flex-col items-stretch' : 'flex-wrap'}`}>
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <DishIllustrationSvg
              kind={activeCookStep.illustrationKind}
              className={
                isSide
                  ? 'h-14 w-20 shrink-0 rounded-xl border border-amber-400/50 bg-[#1B120B]'
                  : 'h-11 w-16 shrink-0 rounded-lg border border-amber-400/50 bg-[#1B120B] sm:h-12 sm:w-20'
              }
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-extrabold tracking-wide text-amber-300 uppercase sm:text-sm">
                  Langkah {activeCookStep.order}/4 · {activeCookStep.title}
                </span>
                <span className="shrink-0 text-xs font-bold text-orange-200 sm:text-sm">
                  {Math.min(cookTaps, activeCookStep.tapsNeeded)}/{activeCookStep.tapsNeeded}
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (cookTaps / activeCookStep.tapsNeeded) * 100)}%`,
                  }}
                />
              </div>
              <div className="mt-1 line-clamp-2 text-xs font-semibold text-amber-100 sm:text-sm">
                {activeCookStep.visualCue ?? activeCookStep.colorStageLabel ?? activeCookStep.title}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCookingAction}
            className={`flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-3.5 py-2 text-sm font-black text-slate-950 shadow-md active:scale-95 hover:bg-amber-300 ${
              isSide ? 'w-full' : ''
            }`}
          >
            <UtensilsCrossed className="h-4 w-4 shrink-0" />
            <span>
              {cookFeedback?.kind === 'step_done'
                ? 'Lanjut'
                : `${activeCookStep.actionButtonLabel} (${Math.min(cookTaps, activeCookStep.tapsNeeded)}/${activeCookStep.tapsNeeded})`}
            </span>
          </button>
        </div>

        {/* Live Color-Evolution Tracker */}
        {activeDish.colorProgressionTitle && (
          <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-amber-400/35 bg-black/35 px-2.5 py-1">
            <span className="text-xs font-extrabold tracking-wide text-amber-200 uppercase">
              {activeDish.colorProgressionTitle}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {activeDish.cookingSteps.map((stepSpec, idx) => {
                const reached = idx <= cookStepIdx;
                const current = idx === cookStepIdx;
                return (
                  <div
                    key={stepSpec.id}
                    className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold transition-all ${
                      current
                        ? 'border border-amber-300 bg-amber-400/20 text-amber-100'
                        : reached
                        ? 'text-emerald-200'
                        : 'text-slate-400'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/60"
                      style={{ backgroundColor: stepSpec.colorStageHex ?? '#d97706' }}
                    />
                    <span>{stepSpec.colorStageLabel ?? stepSpec.title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Five Authentic Touchable Ingredients */}
        <div
          className={
            isSide
              ? 'grid grid-cols-1 gap-1.5'
              : 'no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5'
          }
        >
          {activeDish.ingredients.map((ing, idx) => {
            const isEnlarged = enlargedIngredientId === ing.id;
            const isFeatured = activeCookStep.featuredIngredients.includes(ing.id);
            return (
              <button
                key={ing.id}
                type="button"
                onClick={() => handleInspectIngredient(ing.id)}
                className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left text-xs font-bold transition-colors sm:text-sm ${
                  isEnlarged
                    ? 'border-sky-300 bg-sky-400 text-slate-950'
                    : isFeatured
                    ? 'border-amber-300 bg-amber-400/20 text-amber-100 hover:bg-amber-400/35'
                    : 'border-slate-600 bg-slate-900/80 text-slate-200 hover:border-amber-400/60'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: ing.badgeColor }}
                />
                <span className={isSide ? 'truncate' : 'whitespace-nowrap'}>
                  {idx + 1}. {ing.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Top Row: Minimal Visual Tour Progress (Zero big header, zero backdrop-blur over WebGL) */}
      <div className="flex items-start justify-between gap-2">
        <div
          ref={stepStripRef}
          className="no-scrollbar pointer-events-auto flex min-w-0 max-w-[calc(100%-6.75rem)] items-center gap-1.5 overflow-x-auto rounded-xl border border-amber-400/50 bg-[#221058]/90 px-3 py-2 text-white shadow-lg"
        >
          <span className="shrink-0 text-sm font-extrabold tracking-wide text-amber-300 uppercase">
            {scene.siteName}
          </span>
          <span className="shrink-0 text-slate-500">·</span>
          <div className="flex shrink-0 items-center gap-1.5">
            {scene.stops.map((stop, idx) => {
              const done = completedStops.includes(stop.id);
              const active = phase === 'tour' && currentStep.perhentian === stop.id;
              return (
                <div
                  key={stop.id}
                  ref={(el) => {
                    stepItemRefs.current[stop.id] = el;
                  }}
                  className={`flex items-center gap-1 rounded-lg px-2 py-0.5 text-sm font-bold transition-colors ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : active
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : stop.id === 'tangga' ? (
                    <Footprints className="h-3.5 w-3.5" />
                  ) : stop.id === 'kolong' ? (
                    <Umbrella className="h-3.5 w-3.5" />
                  ) : stop.id === 'situs' ? (
                    <Landmark className="h-3.5 w-3.5" />
                  ) : stop.id === 'busana' ? (
                    <Shirt className="h-3.5 w-3.5" />
                  ) : stop.id === 'aksi_khas' ? (
                    <Sparkles className="h-3.5 w-3.5" />
                  ) : stop.id === 'kuliner' ? (
                    <UtensilsCrossed className="h-3.5 w-3.5" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">{idx + 1}. {stop.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
          {onOpenAudioSettings && (
            <button
              type="button"
              onClick={() => {
                soundFx.click();
                onOpenAudioSettings();
              }}
              aria-label="Pengaturan volume dan kredit suara"
              title="Pengaturan Suara"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-600 bg-[#221058]/90 text-slate-200 shadow-lg hover:bg-slate-800 hover:text-amber-300"
            >
              <SlidersHorizontal className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const nextMuted = !audioSettings.get().muted;
              audioSettings.update({ muted: nextMuted });
              voiceEngine.enabled = !nextMuted;
              soundFx.muted = nextMuted;
              if (nextMuted) voiceEngine.stopSpeaking();
            }}
            aria-label={voiceMuted ? 'Nyalakan suara' : 'Matikan semua suara'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-600 bg-[#221058]/90 text-amber-300 shadow-lg hover:bg-slate-800"
          >
            {voiceMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Side-docked Cooking Panel on Wide Screens (1366x768, 1568x780, Desktop) so Chef & Food stay unobstructed */}
      {showCookingPanel && (
        <div className="pointer-events-none hidden lg:flex lg:absolute lg:right-3 lg:top-16 lg:bottom-40 lg:z-20 lg:w-[320px] xl:w-[348px] lg:flex-col lg:justify-center">
          <div className="no-scrollbar pointer-events-auto max-h-full overflow-y-auto">
            {renderCookingPanel('side')}
          </div>
        </div>
      )}

      {/* Bottom Compact Interactive Dock: Keeps the 3D Rumoh Aceh, Guide, and Student open above! */}
      <div
        ref={bottomDockRef}
        className="pointer-events-auto mx-auto flex max-h-[calc(100%-4.5rem)] w-full max-w-2xl flex-col gap-2 overflow-y-auto sm:gap-2.5"
      >
        {/* Visual Action Bar for the 3 Interactive Stops (Understandable even without subtitles!) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'interaksi_tangga' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-amber-400 bg-[#2D1968]/95 px-3.5 py-2.5 shadow-xl">
            <div className="flex items-center gap-1.5" aria-label={`Anak tangga ${stairCount} dari ${currentStep.aksiPemain.jumlahAnakTangga}`}>
              {Array.from({ length: currentStep.aksiPemain.jumlahAnakTangga }).map((_, i) => {
                const climbed = i < stairCount;
                const isNext = i === stairCount;
                return (
                  <div
                    key={i}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg text-base font-black transition-transform ${
                      climbed
                        ? 'bg-emerald-500 text-slate-950 scale-105'
                        : isNext
                        ? 'border-2 border-amber-300 bg-amber-400/25 text-amber-200'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {i + 1}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={triggerStairStep}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-base font-extrabold text-slate-950 shadow-md active:scale-95 hover:bg-amber-300"
            >
              <Footprints className="h-5 w-5" />
              Naik Tangga ({stairCount}/{currentStep.aksiPemain.jumlahAnakTangga})
            </button>
          </div>
        )}

        {phase === 'tour' && currentStep.aksiPemain.tipe === 'interaksi_kolong' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-emerald-400 bg-[#27155D]/95 px-3.5 py-2.5 shadow-xl">
            <div className="flex items-center gap-2 text-sky-200">
              <CloudRain className="h-6 w-6 text-sky-300" />
              <span className="text-base font-bold">Hujan di luar · Kolong kering</span>
            </div>
            <button
              type="button"
              onClick={triggerKolongShelter}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-base font-extrabold text-slate-950 shadow-md active:scale-95 hover:bg-emerald-300"
            >
              <Umbrella className="h-5 w-5" />
              Berteduh di Kolong
            </button>
          </div>
        )}

        {phase === 'tour' && currentStep.aksiPemain.tipe === 'interaksi_ukiran' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-amber-400 bg-[#23180F]/95 px-3.5 py-2.5 shadow-xl">
            <div className="flex items-center gap-2 text-amber-200">
              <Sparkles className="h-6 w-6 text-amber-300" />
              <span className="text-base font-bold">Ukiran Dinding Aceh</span>
            </div>
            <button
              type="button"
              onClick={triggerUkiranZoom}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-base font-extrabold text-slate-950 shadow-md active:scale-95 hover:bg-amber-300"
            >
              <Search className="h-5 w-5" />
              Perbesar Ukiran
            </button>
          </div>
        )}

        {/* Generalized Interactive 3D Traditional House Stop Action (Stages 2–4) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'interaksi_rumah' && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#1B1726]/95 px-3.5 py-2.5 shadow-xl">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-amber-200">
                <Sparkles className="h-5 w-5 shrink-0 text-amber-300" />
                <span className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</span>
              </div>
              <div className="mt-0.5 text-sm font-semibold text-slate-200">
                {houseActionNote ?? currentStep.aksiPemain.petunjukSingkat}
              </div>
            </div>
            <button
              type="button"
              onClick={triggerHousePartAction}
              className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-slate-950 shadow-md active:scale-95 hover:bg-amber-300 sm:text-base"
            >
              <Search className="h-4 w-4" />
              <span>
                {currentStep.aksiPemain.labelTombol}
                {(currentStep.aksiPemain.targetKetukan ?? 1) > 1
                  ? ` (${Math.min(houseActionCount, currentStep.aksiPemain.targetKetukan ?? 1)}/${currentStep.aksiPemain.targetKetukan})`
                  : ''}
              </span>
            </button>
          </div>
        )}

        {/* Stage 2 Signature Action: Ikut Menari Tor-tor Mengikuti Irama Gondang */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'tari_tortor' && (
          <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#261214]/95 p-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-200">
                <Music className="h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                  <div className="text-sm font-semibold text-amber-100/90">
                    {tortorNote ?? currentStep.aksiPemain.petunjukSingkat}
                  </div>
                </div>
              </div>
              <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                {Math.min(tortorHits, currentStep.aksiPemain.targetKetukan)}/{currentStep.aksiPemain.targetKetukan} Ketukan
              </span>
            </div>

            {!tortorDone ? (
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative h-8 min-w-[180px] flex-1 overflow-hidden rounded-xl border border-amber-400/50 bg-slate-900">
                  {/* Generous golden sweet spot for Gondang beat */}
                  <div
                    className="absolute inset-y-0 bg-amber-400/30 border-x-2 border-amber-300"
                    style={{ left: '20%', width: '60%' }}
                  />
                  {/* Moving rhythm cursor */}
                  <div
                    className="absolute top-1 bottom-1 w-4 -translate-x-1/2 rounded-md bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.95)]"
                    style={{ left: `${tortorCursor}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleTortorBeatTap}
                  className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 shadow-md active:scale-95 hover:bg-amber-300 sm:text-base"
                >
                  <Music className="h-4 w-4" />
                  <span>Gerak Tor-tor!</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-700/90 px-3.5 py-2 text-sm font-extrabold text-white">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  Tari Tor-tor Selesai · Horas!
                </span>
                <span className="text-sm text-emerald-100">Tekan Lanjut untuk ke Dapur Arsik</span>
              </div>
            )}
          </div>
        )}

        {/* Stage 4 Signature Action: Menyusun Motif Songket Palembang */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'susun_songket' && (
          <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#2B0E17]/95 p-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-200">
                <Palette className="h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                  <div className="text-sm font-semibold text-amber-100/90">
                    {songketNote ?? currentStep.aksiPemain.petunjukSingkat}
                  </div>
                </div>
              </div>
              <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                {songketPlacedIds.length}/{currentStep.aksiPemain.motifList.length} Motif
              </span>
            </div>

            {/* Woven Maroon-Gold Songket Cloth Slots */}
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-amber-400/50 bg-[#4A0D1F] p-2 sm:grid-cols-4">
              {currentStep.aksiPemain.motifList.map((slot, idx) => {
                const placed = songketPlacedIds.includes(slot.id);
                const isNext = !songketDone && idx === songketPlacedIds.length;
                return (
                  <div
                    key={slot.id}
                    className={`flex flex-col items-center justify-center rounded-lg border px-1.5 py-2 text-center transition-all ${
                      placed
                        ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                        : isNext
                        ? 'border-2 border-amber-300 bg-amber-400/10 text-amber-200'
                        : 'border-rose-300/25 bg-black/25 text-rose-200/70'
                    }`}
                  >
                    <span className="text-sm font-black uppercase tracking-wide">
                      {placed ? 'Terpasang' : `Pola ${idx + 1}`}
                    </span>
                    <span className="mt-0.5 text-sm font-extrabold leading-tight">{slot.name}</span>
                  </div>
                );
              })}
            </div>

            {/* Selectable Motif Cards (touch, mouse, OR keyboard 1–4) */}
            {!songketDone ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(() => {
                  const songketList = currentStep.aksiPemain.motifList;
                  return [1, 3, 0, 2].map((origIdx, btnIdx) => {
                    const motif = songketList[origIdx];
                    if (!motif) return null;
                    const alreadyPlaced = songketPlacedIds.includes(motif.id);
                    return (
                      <button
                        key={motif.id}
                        type="button"
                        disabled={alreadyPlaced}
                        onClick={() => handlePlaceSongketMotif(motif.id)}
                        className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm font-extrabold transition-colors ${
                          alreadyPlaced
                            ? 'border-emerald-500/50 bg-emerald-900/50 text-emerald-200 opacity-65'
                            : 'border-amber-300/70 bg-[#3B1020] text-white hover:bg-amber-400 hover:text-slate-950 active:scale-95'
                        }`}
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-sm font-black text-slate-950"
                          style={{ backgroundColor: motif.accentColor }}
                        >
                          {alreadyPlaced ? '✓' : btnIdx + 1}
                        </span>
                        <span className="leading-tight">{motif.name}</span>
                      </button>
                    );
                  });
                })()}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-700/90 px-3.5 py-2 text-sm font-extrabold text-white">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  Kain Songket Benang Emas Tersusun Rapi!
                </span>
                <span className="text-sm text-emerald-100">Tekan Lanjut ke Warung Pempek</span>
              </div>
            )}
          </div>
        )}

        {/* Stage 5 Betawi Signature Action: Membalik Wajan Kerak Telor di Atas Bara Arang */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'balik_kerak_telor' && (
          <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-orange-400 bg-[#28130B]/95 p-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-200">
                <Flame className="h-5 w-5 shrink-0 text-orange-400" />
                <div>
                  <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                  <div className="text-sm font-semibold text-orange-100/90">
                    {kerakNote ?? currentStep.aksiPemain.petunjukSingkat}
                  </div>
                </div>
              </div>
              <span className="rounded-lg bg-orange-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                {Math.min(kerakFlips, currentStep.aksiPemain.targetBalikan)}/{currentStep.aksiPemain.targetBalikan} Balikan
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Visual pan + glowing charcoal embers */}
              <div className="flex flex-1 items-center gap-3 rounded-xl border border-orange-400/40 bg-[#1B0D07] px-3 py-2">
                <div
                  className={`flex h-12 w-16 shrink-0 items-center justify-center rounded-full border-2 border-slate-500 transition-transform duration-300 ${
                    kerakFlipping ? 'rotate-180 scale-105' : ''
                  }`}
                  style={{
                    background:
                      kerakFlips >= currentStep.aksiPemain.targetBalikan
                        ? 'radial-gradient(circle, #d97706 20%, #78350f 90%)'
                        : kerakFlips > 0
                        ? 'radial-gradient(circle, #f59e0b 25%, #b45309 90%)'
                        : 'radial-gradient(circle, #fde68a 25%, #f59e0b 90%)',
                  }}
                >
                  <span className="text-sm font-black text-slate-950">KERAK</span>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-amber-200">
                    {kerakDone ? 'Matang Kecokelatan & Gurih!' : 'Bara arang menyala hangat'}
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-300 via-orange-400 to-amber-600 transition-all duration-300"
                      style={{
                        width: `${Math.min(100, (kerakFlips / currentStep.aksiPemain.targetBalikan) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {!kerakDone ? (
                <button
                  type="button"
                  onClick={handleFlipKerakTelor}
                  className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 shadow-md active:scale-95 hover:bg-amber-300 sm:text-base"
                >
                  <Flame className="h-4 w-4" />
                  <span>Balik Wajan!</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 rounded-xl bg-emerald-700/90 px-3.5 py-2 text-sm font-extrabold text-white">
                  <Check className="h-4 w-4" />
                  <span>Matang Sempurna!</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stage 5 Sunda Signature Action: Bermain 5 Tabung Bambu Angklung (Touch / Mouse / Keyboard 1–5) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'main_angklung' && (
          <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-emerald-400 bg-[#0D231B]/95 p-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-200">
                <Music className="h-5 w-5 shrink-0 text-emerald-300" />
                <div>
                  <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                  <div className="text-sm font-semibold text-emerald-100/90">
                    {angklungNote ?? currentStep.aksiPemain.petunjukSingkat}
                  </div>
                </div>
              </div>
              <span className="rounded-lg bg-emerald-400/20 px-2.5 py-1 text-sm font-black text-emerald-200">
                {Math.min(angklungHits, currentStep.aksiPemain.targetNada)}/{currentStep.aksiPemain.targetNada} Nada
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[
                { label: 'Da', h: 'h-16', bg: 'from-amber-500 to-amber-700' },
                { label: 'Mi', h: 'h-14', bg: 'from-lime-500 to-emerald-700' },
                { label: 'Na', h: 'h-12', bg: 'from-emerald-400 to-teal-700' },
                { label: 'Ti', h: 'h-11', bg: 'from-teal-400 to-cyan-700' },
                { label: 'La', h: 'h-10', bg: 'from-sky-400 to-indigo-700' },
              ].map((tube, idx) => {
                const shaking = angklungActiveIdx === idx;
                return (
                  <button
                    key={tube.label}
                    type="button"
                    onClick={() => handlePlayAngklungNote(idx)}
                    className={`flex min-h-[76px] flex-col items-center justify-end gap-1 rounded-xl border border-emerald-300/60 bg-[#091813] p-2 transition-transform active:scale-95 hover:border-amber-300 ${
                      shaking ? '-rotate-3 scale-105 border-amber-300 bg-emerald-900/60' : ''
                    }`}
                  >
                    <div className={`w-6 rounded-t-md bg-gradient-to-b ${tube.bg} ${tube.h} shadow-inner`} />
                    <span className="text-sm font-black text-white">
                      {idx + 1}. {tube.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {angklungDone && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-700/90 px-3.5 py-2 text-sm font-extrabold text-white">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  Harmoni Angklung Sunda Berhasil!
                </span>
                <span className="text-sm text-emerald-100">Tekan Lanjut ke Warung Nasi Timbel</span>
              </div>
            )}
          </div>
        )}

        {/* Stage 6 Jawa Signature Action: Membatik dengan Canting (Seret / Ketuk / Spasi / Panah Kanan) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'membatik_canting' && (
          <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#23150B]/95 p-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-200">
                <Palette className="h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                  <div className="text-sm font-semibold text-amber-100/90">
                    {batikNote ?? currentStep.aksiPemain.petunjukSingkat}
                  </div>
                </div>
              </div>
              <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                {batikCount}/{BATIK_TRACE_POINTS.length} Titik Canting
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <svg
                viewBox="0 0 390 104"
                className="h-24 min-w-[220px] flex-1 touch-none rounded-xl border border-amber-500/50 bg-[#3B2110]"
                onPointerDown={(e) => {
                  batikDraggingRef.current = true;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const sx = ((e.clientX - rect.left) / rect.width) * 390;
                  const sy = ((e.clientY - rect.top) / rect.height) * 104;
                  const target = BATIK_TRACE_POINTS[batikCount];
                  if (target && Math.hypot(sx - target.x, sy - target.y) < 42) {
                    handleAdvanceBatikPoint(batikCount);
                  }
                }}
                onPointerMove={(e) => {
                  if (!batikDraggingRef.current || batikDone) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const sx = ((e.clientX - rect.left) / rect.width) * 390;
                  const sy = ((e.clientY - rect.top) / rect.height) * 104;
                  const target = BATIK_TRACE_POINTS[batikCount];
                  if (target && Math.hypot(sx - target.x, sy - target.y) < 34) {
                    handleAdvanceBatikPoint(batikCount);
                  }
                }}
                onPointerUp={() => {
                  batikDraggingRef.current = false;
                }}
                onPointerLeave={() => {
                  batikDraggingRef.current = false;
                }}
              >
                {/* Guide dashed Parang wave */}
                <polyline
                  points={BATIK_TRACE_POINTS.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke="#92400e"
                  strokeWidth="6"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Drawn golden wax line */}
                {batikCount > 1 && (
                  <polyline
                    points={BATIK_TRACE_POINTS.slice(0, batikCount)
                      .map((p) => `${p.x},${p.y}`)
                      .join(' ')}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {BATIK_TRACE_POINTS.map((pt, idx) => {
                  const done = idx < batikCount;
                  const isNext = idx === batikCount && !batikDone;
                  return (
                    <g
                      key={idx}
                      onClick={() => isNext && handleAdvanceBatikPoint(idx)}
                      style={{ cursor: isNext ? 'pointer' : 'default' }}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isNext ? 14 : 10}
                        fill={done ? '#fbbf24' : isNext ? '#fef08a' : '#5c3317'}
                        stroke={isNext ? '#ffffff' : '#d97706'}
                        strokeWidth={isNext ? 3 : 2}
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="900"
                        fill={done || isNext ? '#1c1917' : '#fde68a'}
                      >
                        {done ? '✓' : idx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {!batikDone ? (
                <button
                  type="button"
                  onClick={() => handleAdvanceBatikPoint()}
                  className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 shadow-md active:scale-95 hover:bg-amber-300 sm:text-base"
                >
                  <Palette className="h-4 w-4" />
                  <span>Tarik Canting</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 rounded-xl bg-emerald-700/90 px-3.5 py-2 text-sm font-extrabold text-white">
                  <Check className="h-4 w-4" />
                  <span>Motif Batik Selesai!</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stage 6 Borobudur Signature Action: Menghidupkan 3 Panel Relief Candi Borobudur (Touch / Mouse / Keys 1–3) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'gerak_relief' && (
          <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#1F1C18]/95 p-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-200">
                <Landmark className="h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                  <div className="text-sm font-semibold text-amber-100/90">
                    {currentStep.aksiPemain.petunjukSingkat}
                  </div>
                </div>
              </div>
              <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                {reliefOpenedIds.length}/{currentStep.aksiPemain.panelList.length} Relief Hidup
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {currentStep.aksiPemain.panelList.map((panel, idx) => {
                const opened = reliefOpenedIds.includes(panel.id);
                const isSelected = reliefActiveId === panel.id;
                return (
                  <button
                    key={panel.id}
                    type="button"
                    onClick={() => handleAwakenReliefPanel(panel.id, idx)}
                    className={`flex min-h-[44px] flex-col gap-1.5 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                      isSelected
                        ? 'border-amber-300 bg-amber-500/20 text-white shadow-md'
                        : opened
                        ? 'border-emerald-400/60 bg-emerald-950/60 text-emerald-100'
                        : 'border-stone-500/70 bg-stone-800/90 text-stone-100 hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400 text-sm font-black text-slate-950">
                        {opened ? '✓' : idx + 1}
                      </span>
                      <span className="flex-1 text-sm font-black leading-tight">
                        {panel.judul}
                      </span>
                    </div>
                    <svg viewBox="0 0 120 42" className="h-10 w-full rounded-lg bg-[#2E2924]">
                      {panel.motifKind === 'perahu' && (
                        <g className={opened ? 'animate-pulse' : ''}>
                          <path d="M12 34 Q35 28 60 34 T108 34" fill="none" stroke="#93c5fd" strokeWidth="2.5" />
                          <path d="M26 28 L94 28 L84 35 L36 35 Z" fill="#d97706" />
                          <polygon points="58,6 58,26 84,22" fill="#fde68a" />
                          <polygon points="54,10 54,26 36,24" fill="#fbbf24" />
                        </g>
                      )}
                      {panel.motifKind === 'pohon_kalpataru' && (
                        <g className={opened ? 'animate-pulse' : ''}>
                          <rect x="56" y="22" width="8" height="16" rx="2" fill="#b45309" />
                          <circle cx="60" cy="17" r="12" fill="#10b981" />
                          <circle cx="46" cy="21" r="8" fill="#34d399" />
                          <circle cx="74" cy="21" r="8" fill="#34d399" />
                          <circle cx="60" cy="14" r="3" fill="#fde047" />
                        </g>
                      )}
                      {panel.motifKind === 'musyawarah' && (
                        <g className={opened ? 'animate-pulse' : ''}>
                          <circle cx="34" cy="16" r="5" fill="#fde68a" />
                          <path d="M24 34 Q34 22 44 34" fill="#f59e0b" />
                          <circle cx="60" cy="14" r="5.5" fill="#fde68a" />
                          <path d="M49 34 Q60 21 71 34" fill="#fbbf24" />
                          <circle cx="86" cy="16" r="5" fill="#fde68a" />
                          <path d="M76 34 Q86 22 96 34" fill="#d97706" />
                        </g>
                      )}
                    </svg>
                    {opened && (
                      <div className="text-sm font-semibold leading-snug text-amber-100">
                        {panel.kisah}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stage 7 Jawa Timur Signature Action: Mengenal Kluwek Hingga Kuah Rawon Menjadi Hitam Pekat */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'kenal_kluwek' && (() => {
          const tahapList = currentStep.aksiPemain.tahapList;
          const activeTahap = tahapList[Math.min(kluwekStageIdx, tahapList.length - 1)];
          if (!activeTahap) return null;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#1B1310]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Sparkles className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/90">
                      {activeTahap.penjelasan}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  Tahap {kluwekStageIdx + 1}/{tahapList.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  {tahapList.map((tahap, idx) => {
                    const reached = idx <= kluwekStageIdx;
                    return (
                      <div
                        key={tahap.id}
                        className={`flex min-w-[120px] flex-1 items-center gap-2 rounded-xl border px-2.5 py-2 transition-all ${
                          idx === kluwekStageIdx
                            ? 'border-amber-300 bg-amber-400/15 text-white'
                            : reached
                            ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                            : 'border-slate-700 bg-slate-900/70 text-slate-400'
                        }`}
                      >
                        <span
                          className="h-6 w-6 shrink-0 rounded-full border-2 border-amber-200/80 shadow-inner"
                          style={{ backgroundColor: tahap.warnaHex }}
                        />
                        <span className="text-sm font-extrabold leading-tight">{tahap.judul}</span>
                      </div>
                    );
                  })}
                </div>

                {!kluwekDone ? (
                  <button
                    type="button"
                    onClick={handleAdvanceKluwekStage}
                    className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 shadow-md active:scale-95 hover:bg-amber-300 sm:text-base"
                  >
                    <UtensilsCrossed className="h-4 w-4" />
                    <span>{activeTahap.labelTombol}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 rounded-xl bg-emerald-700/90 px-3.5 py-2 text-sm font-extrabold text-white">
                    <Check className="h-4 w-4" />
                    <span>Kluwek Siap untuk Rawon!</span>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Stage 8 Bali Signature Action: Menirukan Gerak Mata (Seledet) & Tangan Tari Bali (Touch / Mouse / Keys 1–4) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'tari_bali' && (() => {
          const gerakList = currentStep.aksiPemain.gerakList;
          const activePose =
            gerakList.find((g) => g.id === baliActivePoseId) ?? gerakList[0];
          const pupilDx =
            activePose?.poseMata === 'kanan' ? 4.5 : activePose?.poseMata === 'kiri' ? -4.5 : 0;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#251217]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-amber-200">
                  <svg
                    viewBox="0 0 96 52"
                    aria-hidden="true"
                    className="h-12 w-20 shrink-0 rounded-xl border border-amber-400/60 bg-[#35181F]"
                  >
                    {/* Crown / Bunga Kamboja ornament */}
                    <path d="M24 14 Q48 2 72 14" fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="48" cy="8" r="3.5" fill="#fef08a" />
                    {/* Left & Right expressive Balinese dancer eyes (Seledet) */}
                    <ellipse cx="33" cy="27" rx="10" ry="6" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.5" />
                    <circle cx={33 + pupilDx} cy="27" r="3.8" fill="#1c1917" />
                    <circle cx={34.2 + pupilDx} cy="25.6" r="1.1" fill="#ffffff" />
                    <ellipse cx="63" cy="27" rx="10" ry="6" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.5" />
                    <circle cx={63 + pupilDx} cy="27" r="3.8" fill="#1c1917" />
                    <circle cx={64.2 + pupilDx} cy="25.6" r="1.1" fill="#ffffff" />
                    {/* Hand posture cue */}
                    {activePose?.poseTangan === 'agem' && (
                      <g stroke="#fde68a" strokeWidth="2.4" fill="none" strokeLinecap="round">
                        <path d="M12 44 Q18 35 26 40" />
                        <path d="M84 44 Q78 35 70 40" />
                      </g>
                    )}
                    {activePose?.poseTangan === 'lentik' && (
                      <g stroke="#fbbf24" strokeWidth="2.4" fill="none" strokeLinecap="round">
                        <path d="M10 38 Q18 30 24 38 M14 34 L18 28" />
                        <path d="M86 38 Q78 30 72 38 M82 34 L78 28" />
                      </g>
                    )}
                    {activePose?.poseTangan === 'salam' && (
                      <path d="M41 46 L48 36 L55 46" fill="none" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
                    )}
                  </svg>
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/90">
                      {baliNote ?? currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {baliPoseDoneIds.length}/{gerakList.length} Gerak
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {gerakList.map((gerak, idx) => {
                  const done = baliPoseDoneIds.includes(gerak.id);
                  const isActive = baliActivePoseId === gerak.id;
                  return (
                    <button
                      key={gerak.id}
                      type="button"
                      onClick={() => handlePracticeBaliPose(gerak.id, idx)}
                      className={`flex min-h-[50px] flex-col items-start justify-center gap-0.5 rounded-xl border px-3 py-2 text-left transition-all active:scale-95 ${
                        isActive
                          ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-md'
                          : done
                          ? 'border-emerald-400/70 bg-emerald-950/75 text-emerald-100'
                          : 'border-rose-400/50 bg-[#381B23] text-white hover:border-amber-300'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1 text-sm font-black">
                        <span>{gerak.nama}</span>
                        {done && <Check className="h-4 w-4 shrink-0" />}
                      </div>
                      <span
                        className={`text-sm font-semibold ${
                          isActive ? 'text-slate-900' : 'text-amber-200/85'
                        }`}
                      >
                        Tombol {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 9 Sasak Lombok Signature Action: Menenun Kain Songket Sasak Sesuai Irama */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'tenun_irama' && (() => {
          const target = currentStep.aksiPemain.targetKetukan;
          const stripeColors = ['#b91c1c', '#f59e0b', '#0f766e', '#1e3a8a', '#b91c1c', '#eab308'];
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#1B1224]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Sparkles className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/90">
                      {tenunNote ?? currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {Math.min(tenunHits, target)}/{target} Baris Tenun
                </span>
              </div>

              {/* Woven Songket Sasak Cloth Progress Preview */}
              <div className="grid grid-cols-6 gap-1 rounded-xl border border-amber-400/40 bg-[#120C19] p-1.5">
                {Array.from({ length: target }).map((_, idx) => {
                  const woven = idx < tenunHits;
                  return (
                    <div
                      key={idx}
                      className="h-4 rounded-md border transition-all duration-300"
                      style={{
                        backgroundColor: woven ? stripeColors[idx % stripeColors.length] : '#272033',
                        borderColor: woven ? '#fcd34d' : '#475569',
                      }}
                    />
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Rhythmic Loom Shuttle Track */}
                <div className="relative h-9 flex-1 overflow-hidden rounded-xl border border-amber-400/50 bg-[#271363]">
                  <div className="absolute inset-y-0 left-[20%] right-[20%] border-x-2 border-amber-300 bg-amber-400/25" />
                  <div
                    className="absolute top-1 bottom-1 w-6 -translate-x-1/2 rounded-lg border-2 border-amber-200 bg-amber-400 shadow-lg"
                    style={{ left: `${tenunCursor}%` }}
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-black tracking-wide text-amber-100 uppercase">
                    Zona Emas Irama Tenun
                  </div>
                </div>

                {!tenunDone ? (
                  <button
                    type="button"
                    onClick={handleTenunBeatTap}
                    className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 shadow-md active:scale-95 hover:bg-amber-300 sm:text-base"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Dorong Toropong!</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 rounded-xl bg-emerald-700/90 px-3.5 py-2 text-sm font-extrabold text-white">
                    <Check className="h-4 w-4" />
                    <span>Kain Songket Selesai!</span>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Stage 10 Rote NTT Signature Action: Membunyikan 6 Dawai Sasando (Touch / Mouse / Keys 1–6) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'main_sasando' && (() => {
          const target = currentStep.aksiPemain.targetPetikan;
          const stringSpecs = [
            { note: 'Sol', color: 'from-amber-400 to-orange-500' },
            { note: 'La', color: 'from-yellow-400 to-amber-500' },
            { note: 'Do', color: 'from-emerald-400 to-teal-500' },
            { note: 'Re', color: 'from-sky-400 to-blue-500' },
            { note: 'Mi', color: 'from-violet-400 to-purple-500' },
            { note: 'Sol↑', color: 'from-rose-400 to-amber-500' },
          ];
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#231810]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Music className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/90">
                      {sasandoNote ?? currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {Math.min(sasandoHits, target)}/{target} Petikan
                </span>
              </div>

              {/* Stylized Lontar-Leaf Resonator Fan + 6 Pluckable Strings */}
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-amber-400/40 bg-[#2F2116] p-2 sm:grid-cols-6">
                {stringSpecs.map((spec, idx) => {
                  const active = sasandoActiveIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePluckSasandoString(idx)}
                      className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 font-black transition-all active:scale-95 ${
                        active
                          ? 'scale-105 border-white bg-amber-300 text-slate-950 shadow-lg'
                          : 'border-amber-400/50 bg-[#1B120B] text-amber-100 hover:border-amber-300 hover:bg-[#3A2719]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-full rounded-full bg-gradient-to-r ${spec.color} ${
                          active ? 'animate-pulse' : ''
                        }`}
                      />
                      <span className="text-sm leading-none sm:text-base">{spec.note}</span>
                      <span className={`text-sm font-bold ${active ? 'text-slate-900' : 'text-amber-300/85'}`}>
                        Dawai {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 11 Kalbar Signature Action: Percobaan Bayangan Hampir Hilang di Tugu Khatulistiwa */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'bayangan_khatulistiwa' && (() => {
          const list = currentStep.aksiPemain.waktuList;
          const activeItem = list[equatorIdx] ?? list[0];
          const sunAngleRad = ((activeItem?.sudutMatahari ?? 45) * Math.PI) / 180;
          const sunX = 140 + Math.cos(sunAngleRad) * 90;
          const sunY = 92 - Math.sin(sunAngleRad) * 74;
          const shadowLen = Math.max(4, Math.round((activeItem?.panjangBayangan ?? 80) * 0.95));
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#271267]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Sun className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/90">
                      {activeItem?.penjelasan ?? currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {equatorVisitedIds.length}/{list.length} Waktu Diamati
                </span>
              </div>

              {/* Interactive Solar Culmination & Shrinking Shadow Diagram */}
              <div className="flex flex-col items-center gap-2 rounded-xl border border-amber-400/40 bg-[#221058] p-2.5 sm:flex-row">
                <svg viewBox="0 0 280 112" className="h-24 w-full max-w-[270px] shrink-0">
                  {/* Sky arc */}
                  <path
                    d="M 50 92 A 90 74 0 0 1 230 92"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                  {/* Ground line */}
                  <rect x="16" y="92" width="248" height="10" rx="4" fill="#1e293b" />
                  {/* Dynamic shadow shrinking toward base of pole */}
                  <rect
                    x={140 - shadowLen}
                    y="93"
                    width={shadowLen}
                    height="7"
                    rx="3.5"
                    fill="#020617"
                    stroke="#facc15"
                    strokeWidth="1"
                  />
                  {/* Light ray from sun to top of pole */}
                  <line
                    x1={sunX}
                    y1={sunY}
                    x2={140 - shadowLen}
                    y2="92"
                    stroke="#fde047"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                  {/* Tugu Khatulistiwa Pole */}
                  <rect x="136" y="42" width="8" height="50" rx="2" fill="#e2e8f0" />
                  <circle cx="140" cy="36" r="8" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
                  <line x1="130" y1="42" x2="150" y2="30" stroke="#facc15" strokeWidth="2.2" />
                  {/* Sun */}
                  <circle cx={sunX} cy={sunY} r="10" fill="#facc15" />
                  <circle cx={sunX} cy={sunY} r="14" fill="#facc15" fillOpacity="0.25" />
                  <text x="140" y="109" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">
                    Sudut Matahari {activeItem?.sudutMatahari ?? 45}° · Bayangan {activeItem?.panjangBayangan ?? 86}%
                  </text>
                </svg>

                <div className="grid w-full grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {list.map((w, idx) => {
                    const visited = equatorVisitedIds.includes(w.id);
                    const isCurrent = idx === equatorIdx;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => handleSelectEquatorTime(idx)}
                        className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-all active:scale-95 ${
                          isCurrent
                            ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-md'
                            : visited
                            ? 'border-emerald-400/70 bg-emerald-900/70 text-emerald-50 hover:bg-emerald-800/80'
                            : 'border-amber-400/40 bg-[#311978] text-amber-100 hover:border-amber-300'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1 text-sm font-black">
                          <span>{idx + 1}. {w.jam.split(' ')[0]}</span>
                          {visited && <Check className="h-4 w-4 shrink-0" />}
                        </div>
                        <span className={`text-sm font-bold ${isCurrent ? 'text-slate-900' : 'text-amber-200/85'}`}>
                          Bayangan {w.panjangBayangan}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Stage 12 Banjar Signature Action: Berbelanja dari Perahu Jukung Pasar Terapung */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'belanja_perahu_banjar' && (() => {
          const list = currentStep.aksiPemain.barangList;
          const activeItem = list.find((b) => b.id === banjarActiveItemId) ?? null;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#27106D]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <ShoppingBag className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-sky-100/95">
                      {activeItem
                        ? `Acil penjual menjawab: "${activeItem.balasanPenjual}"`
                        : currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {banjarBoughtIds.length}/{list.length} Belanjaan
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {list.map((item, idx) => {
                  const bought = banjarBoughtIds.includes(item.id);
                  const active = banjarActiveItemId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleBuyBanjarBoatItem(item.id, idx)}
                      className={`flex min-h-[78px] flex-col justify-between gap-1 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                        bought
                          ? active
                            ? 'border-amber-300 bg-emerald-800/95 text-white shadow-md'
                            : 'border-emerald-400/70 bg-emerald-950/85 text-emerald-50'
                          : 'border-sky-400/50 bg-[#2E1382] text-white hover:border-amber-300 hover:bg-[#371699]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 text-sm font-black">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-full border border-white/60"
                            style={{ backgroundColor: item.warnaHex }}
                          />
                          {idx + 1}. {item.nama}
                        </span>
                        {bought && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                      </div>
                      <p className="text-sm font-extrabold text-amber-200">&ldquo;{item.sapaanBanjar}&rdquo;</p>
                      <p className="text-sm font-medium text-sky-100/85">{item.artiSapaan}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 13 Dayak Kenyah Signature Action: Memetik Sape Mengikuti Nada (Touch / Mouse / Keys 1–5) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'petik_sape' && (() => {
          const pattern = currentStep.aksiPemain.polaNada;
          const targetString = sapeDone ? -1 : (pattern[sapeStepIdx] ?? 0);
          const stringSpecs = [
            { note: 'Do', color: 'from-amber-400 to-yellow-500' },
            { note: 'Re', color: 'from-yellow-300 to-amber-400' },
            { note: 'Mi', color: 'from-emerald-400 to-teal-500' },
            { note: 'Sol', color: 'from-sky-400 to-blue-500' },
            { note: 'La', color: 'from-rose-400 to-amber-500' },
          ];
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#1B1612]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Music className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/90">
                      {sapeNote ?? currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {pattern.map((_, pIdx) => (
                    <span
                      key={pIdx}
                      className={`h-2.5 w-2.5 rounded-full ${
                        pIdx < sapeStepIdx
                          ? 'bg-emerald-400'
                          : pIdx === sapeStepIdx && !sapeDone
                          ? 'animate-pulse bg-amber-300'
                          : 'bg-slate-600'
                      }`}
                    />
                  ))}
                  <span className="ml-1.5 rounded-lg bg-amber-400/20 px-2 py-0.5 text-sm font-black text-amber-200">
                    {Math.min(sapeStepIdx, pattern.length)}/{pattern.length} Nada
                  </span>
                </div>
              </div>

              {/* Carved Dayak Kenyah Sape 5-String Pluck Deck */}
              <div className="grid grid-cols-5 gap-2 rounded-xl border border-amber-400/45 bg-[#2A2018] p-2">
                {stringSpecs.map((spec, idx) => {
                  const isPlucked = sapeActiveStr === idx;
                  const isTarget = !sapeDone && idx === targetString;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePluckSapeString(idx)}
                      className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border-2 px-1.5 py-2 font-black transition-all active:scale-95 ${
                        isPlucked
                          ? 'scale-105 border-white bg-amber-300 text-slate-950 shadow-lg'
                          : isTarget
                          ? 'border-amber-300 bg-amber-500/25 text-amber-100 shadow-[0_0_12px_rgba(250,204,21,0.45)]'
                          : 'border-amber-500/35 bg-[#15110E] text-amber-100/85 hover:border-amber-300'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-full rounded-full bg-gradient-to-r ${spec.color} ${
                          isTarget || isPlucked ? 'animate-pulse' : ''
                        }`}
                      />
                      <span className="text-sm leading-none sm:text-base">{spec.note}</span>
                      <span className={`text-sm font-extrabold ${isPlucked ? 'text-slate-900' : isTarget ? 'text-amber-200' : 'text-slate-400'}`}>
                        {isTarget ? 'Petik ini!' : `Senar ${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 14 Bugis-Makassar Signature Action: Memasang Layar Kapal Phinisi & Berlayar */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'layar_phinisi' && (() => {
          const list = currentStep.aksiPemain.tahapList;
          const sailing = phinisiStageIdx >= 3;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#27106D]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Anchor className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-sky-100/95">
                      {phinisiNote ?? currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {Math.min(phinisiStageIdx, list.length)}/{list.length} Tahap
                </span>
              </div>

              <div className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-12">
                <div className="flex items-center justify-center rounded-xl border border-sky-400/40 bg-gradient-to-b from-sky-900/75 to-sky-950/90 p-2 sm:col-span-5">
                  <svg viewBox="0 0 220 116" className="h-24 w-full max-w-[230px]" aria-label="Ilustrasi Kapal Phinisi">
                    {/* Makassar Sea Waves */}
                    <path d="M0 95 Q28 88 55 95 T110 95 T165 95 T220 95 L220 116 L0 116 Z" fill="#0284c7" opacity="0.82" />
                    <g
                      style={{
                        transform: sailing ? 'translateX(22px)' : 'translateX(0px)',
                        transition: 'transform 700ms ease-out',
                      }}
                    >
                      {/* Hull & Bowsprit */}
                      <path d="M44 82 L152 82 L172 68 L38 68 Z" fill="#92400e" stroke="#f59e0b" strokeWidth="1.5" />
                      <line x1="168" y1="70" x2="200" y2="54" stroke="#78350f" strokeWidth="2.5" />
                      {/* 2 Phinisi Masts */}
                      <line x1="76" y1="68" x2="76" y2="16" stroke="#451a03" strokeWidth="3" />
                      <line x1="126" y1="68" x2="126" y2="12" stroke="#451a03" strokeWidth="3" />
                      {/* Stage 1: Two main sails */}
                      {phinisiStageIdx >= 1 && (
                        <>
                          <polygon points="78,34 114,42 112,64 78,64" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
                          <polygon points="128,30 162,40 160,64 128,64" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
                        </>
                      )}
                      {/* Stage 2: Upper topsails & 3 front jibs (7 sails total!) */}
                      {phinisiStageIdx >= 2 && (
                        <>
                          <polygon points="78,16 106,24 78,32" fill="#fde68a" />
                          <polygon points="128,12 154,22 128,28" fill="#fde68a" />
                          <polygon points="130,22 178,62 158,64" fill="#fef9c3" />
                          <polygon points="145,32 188,60 172,62" fill="#fef9c3" />
                          <polygon points="160,42 198,55 184,58" fill="#fef9c3" />
                        </>
                      )}
                    </g>
                  </svg>
                </div>

                <div className="grid grid-cols-1 gap-1.5 sm:col-span-7">
                  {list.map((tahap, idx) => {
                    const done = idx < phinisiStageIdx;
                    const active = idx === phinisiStageIdx && !phinisiDone;
                    const disabled = idx > phinisiStageIdx;
                    return (
                      <button
                        key={tahap.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleAdvancePhinisiSail(idx)}
                        className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-extrabold transition-all active:scale-95 ${
                          done
                            ? 'border-emerald-400/70 bg-emerald-900/80 text-emerald-50'
                            : active
                            ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-md'
                            : 'border-slate-700 bg-slate-900/70 text-slate-400'
                        }`}
                      >
                        <span>{tahap.judul}</span>
                        {done && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Stage 15 Toraja Signature Action: Mewarnai 4 Bidang Ukiran Pa'ssura */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'warna_passura' && (() => {
          const list = currentStep.aksiPemain.bidangList;
          const activeItem = list.find((b) => b.id === passuraActiveId) ?? null;
          const isFilled = (id: string) => passuraColoredIds.includes(id);
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#1B1410]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Palette className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/95">
                      {activeItem ? activeItem.makna : currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {passuraColoredIds.length}/{list.length} Warna
                </span>
              </div>

              <div className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-12">
                {/* Interactive 4-Region Pa'ssura Geometric Carving Panel */}
                <div className="flex items-center justify-center rounded-xl border border-amber-500/40 bg-[#2C1E14] p-2 sm:col-span-5">
                  <svg viewBox="0 0 220 110" className="h-24 w-full max-w-[230px]" aria-label="Panel Ukiran Pa'ssura Toraja">
                    <rect x="4" y="4" width="212" height="102" rx="8" fill="#451a03" stroke="#f59e0b" strokeWidth="2" />
                    {/* 1. Merah Tanah */}
                    <polygon
                      points="18,18 68,55 18,92"
                      fill={isFilled('merah_tanah') ? '#b91c1c' : '#573620'}
                      stroke="#fde68a"
                      strokeWidth="1.5"
                      className="cursor-pointer"
                      onClick={() => handlePaintPassuraPart('merah_tanah', 0)}
                    />
                    {/* 2. Kuning Kunyit */}
                    <polygon
                      points="202,18 152,55 202,92"
                      fill={isFilled('kuning_harapan') ? '#facc15' : '#573620'}
                      stroke="#fde68a"
                      strokeWidth="1.5"
                      className="cursor-pointer"
                      onClick={() => handlePaintPassuraPart('kuning_harapan', 1)}
                    />
                    {/* 3. Hitam Jelaga */}
                    <circle
                      cx="110"
                      cy="55"
                      r="34"
                      fill={isFilled('hitam_keteguhan') ? '#18181b' : '#573620'}
                      stroke="#fde68a"
                      strokeWidth="2"
                      className="cursor-pointer"
                      onClick={() => handlePaintPassuraPart('hitam_keteguhan', 2)}
                    />
                    {/* 4. Putih Kapur */}
                    <polygon
                      points="110,30 128,55 110,80 92,55"
                      fill={isFilled('putih_ketulusan') ? '#f8fafc' : '#785035'}
                      stroke="#f59e0b"
                      strokeWidth="1.5"
                      className="cursor-pointer"
                      onClick={() => handlePaintPassuraPart('putih_ketulusan', 3)}
                    />
                  </svg>
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:col-span-7">
                  {list.map((item, idx) => {
                    const painted = isFilled(item.id);
                    const active = passuraActiveId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handlePaintPassuraPart(item.id, idx)}
                        className={`flex min-h-[54px] flex-col justify-between gap-1 rounded-xl border p-2 text-left transition-all active:scale-95 ${
                          painted
                            ? active
                              ? 'border-amber-300 bg-amber-900/75 text-white shadow-md'
                              : 'border-emerald-400/70 bg-emerald-950/80 text-emerald-50'
                            : 'border-amber-500/45 bg-[#2A1D15] text-amber-100 hover:border-amber-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="flex items-center gap-1.5 text-sm font-black">
                            <span
                              className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-white/70"
                              style={{ backgroundColor: item.warnaHex }}
                            />
                            {idx + 1}. {item.namaWarna}
                          </span>
                          {painted && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" />}
                        </div>
                        <span className="text-sm font-semibold text-amber-200/85">{item.nama}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Stage 16 Minahasa Signature Action: Mengamati Biota Taman Laut Bunaken Secara Aman */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'observasi_bunaken' && (() => {
          const list = currentStep.aksiPemain.biotaList;
          const activeItem = list.find((b) => b.id === bunakenActiveId) ?? null;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-cyan-400 bg-[#260F6B]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-cyan-200">
                  <Waves className="h-5 w-5 shrink-0 text-cyan-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-cyan-50/95">
                      {activeItem ? activeItem.pesanRamahKarang : currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-cyan-400/20 px-2.5 py-1 text-sm font-black text-cyan-200">
                  {bunakenObservedIds.length}/{list.length} Biota
                </span>
              </div>

              {/* Eco-friendly Safe Buoyancy Banner */}
              <div className="rounded-lg border border-emerald-400/50 bg-emerald-950/60 px-2.5 py-1.5 text-sm font-bold text-emerald-200">
                Aturan Taman Laut Bunaken: Amati dari pelampung dengan jarak aman · Jangan menyentuh atau menginjak terumbu karang!
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {list.map((biota, idx) => {
                  const observed = bunakenObservedIds.includes(biota.id);
                  const active = bunakenActiveId === biota.id;
                  return (
                    <button
                      key={biota.id}
                      type="button"
                      onClick={() => handleObserveBunakenBiota(biota.id, idx)}
                      className={`flex min-h-[76px] flex-col justify-between gap-1 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                        observed
                          ? active
                            ? 'border-amber-300 bg-cyan-800/95 text-white shadow-md'
                            : 'border-emerald-400/70 bg-emerald-950/80 text-emerald-50'
                          : 'border-cyan-400/45 bg-[#2E1382] text-white hover:border-amber-300 hover:bg-[#361596]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 text-sm font-black">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-full border border-white/60"
                            style={{ backgroundColor: biota.warnaHex }}
                          />
                          {idx + 1}. {biota.nama}
                        </span>
                        {observed && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                      </div>
                      <p className="text-sm font-medium text-cyan-100/90">{biota.ciriSingkat}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 17 Maluku Signature Action: Menggulung Papeda dengan 2 Garpu (Gata-gata) & Mengenal Rempah */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'papeda_rempah_maluku' && (() => {
          const target = currentStep.aksiPemain.langkahGulungTarget;
          const rempahList = currentStep.aksiPemain.rempahList;
          const activeRempah = rempahList.find((r) => r.id === papedaActiveRempahId) ?? null;
          const gulungSelesai = papedaGulungCount >= target;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#24160E]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <UtensilsCrossed className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/95">
                      {activeRempah ? `${activeRempah.nama}: ${activeRempah.aroma}` : currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  Gulung {Math.min(papedaGulungCount, target)}/{target} · Rempah {papedaRempahIds.length}/{rempahList.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={handleSwirlPapeda}
                  className={`flex min-h-[72px] flex-col justify-between gap-1 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                    gulungSelesai
                      ? 'border-emerald-400/80 bg-emerald-950/80 text-emerald-50'
                      : 'border-amber-300 bg-amber-400 text-slate-950 hover:bg-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-sm font-black">3. Gulung Papeda (2 Garpu)</span>
                    {gulungSelesai && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                  </div>
                  <p className={`text-sm font-bold ${gulungSelesai ? 'text-emerald-200' : 'text-slate-900'}`}>
                    {gulungSelesai
                      ? 'Papeda berhasil digulung rapi dengan gata-gata!'
                      : `Ketuk untuk memutar dua garpu (${papedaGulungCount}/${target})`}
                  </p>
                </button>

                {rempahList.map((rempah, idx) => {
                  const inspected = papedaRempahIds.includes(rempah.id);
                  const active = papedaActiveRempahId === rempah.id;
                  return (
                    <button
                      key={rempah.id}
                      type="button"
                      onClick={() => handleInspectMalukuRempah(rempah.id, idx)}
                      className={`flex min-h-[72px] flex-col justify-between gap-1 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                        inspected
                          ? active
                            ? 'border-amber-300 bg-amber-900/80 text-white shadow-md'
                            : 'border-emerald-400/70 bg-emerald-950/80 text-emerald-50'
                          : 'border-amber-500/45 bg-[#2F1D12] text-white hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 text-sm font-black">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-full border border-white/60"
                            style={{ backgroundColor: rempah.warnaHex }}
                          />
                          {idx + 1}. {rempah.nama}
                        </span>
                        {inspected && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                      </div>
                      <p className="text-sm font-medium text-amber-100/90">{rempah.aroma}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 18 Raja Ampat Signature Action: Jelajah Perahu Karst & Amati Cenderawasih Dari Jauh */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'perahu_cenderawasih_raja_ampat' && (() => {
          const list = currentStep.aksiPemain.posList;
          const activeSpot = list.find((p) => p.id === rajaAmpatActiveId) ?? null;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-cyan-400 bg-[#270F6C]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-cyan-200">
                  <Compass className="h-5 w-5 shrink-0 text-cyan-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-cyan-50/95">
                      {activeSpot ? activeSpot.aturanAlam : currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-cyan-400/20 px-2.5 py-1 text-sm font-black text-cyan-200">
                  {rajaAmpatVisitedIds.length}/{list.length} Pos Diamati
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {list.map((spot, idx) => {
                  const visited = rajaAmpatVisitedIds.includes(spot.id);
                  const active = rajaAmpatActiveId === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleVisitRajaAmpatSpot(spot.id, idx)}
                      className={`flex min-h-[78px] flex-col justify-between gap-1 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                        visited
                          ? active
                            ? 'border-amber-300 bg-cyan-800/95 text-white shadow-md'
                            : 'border-emerald-400/70 bg-emerald-950/80 text-emerald-50'
                          : 'border-cyan-400/45 bg-[#2E1382] text-white hover:border-amber-300 hover:bg-[#361596]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 text-sm font-black">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-full border border-white/60"
                            style={{ backgroundColor: spot.warnaHex }}
                          />
                          {idx + 1}. {spot.nama}
                        </span>
                        {visited && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                      </div>
                      <p className="text-sm font-medium text-cyan-100/90">{spot.temuan}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 19 Lembah Baliem Signature Action: Susun Lapisan Bakar Batu (Barapen) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'bakar_batu_baliem' && (() => {
          const list = currentStep.aksiPemain.lapisanList;
          const activeLayer = list[Math.max(0, Math.min(list.length - 1, bakarBatuLayerIdx - 1))];
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#1D1510]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Flame className="h-5 w-5 shrink-0 text-orange-400" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/95">
                      {bakarBatuLayerIdx > 0 && activeLayer
                        ? activeLayer.peran
                        : currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {Math.min(bakarBatuLayerIdx, list.length)}/{list.length} Lapisan
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {list.map((layer, idx) => {
                  const done = idx < bakarBatuLayerIdx;
                  const active = idx === bakarBatuLayerIdx && !bakarBatuDone;
                  const disabled = idx > bakarBatuLayerIdx;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleAddBakarBatuLayer(idx)}
                      className={`flex min-h-[60px] flex-col justify-between gap-1 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                        done
                          ? 'border-emerald-400/75 bg-emerald-950/85 text-emerald-50'
                          : active
                          ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-md'
                          : 'border-slate-700 bg-slate-900/75 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 text-sm font-black">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-full border border-white/60"
                            style={{ backgroundColor: layer.warnaHex }}
                          />
                          {idx + 1}. {layer.nama}
                        </span>
                        {done && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                      </div>
                      <span className={`text-sm font-medium ${active ? 'text-slate-900' : 'text-amber-100/80'}`}>
                        {layer.peran}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 20 Papua Selatan Signature Action: Kenali 3 Motif Ukiran Kayu Suku Asmat */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'ukir_asmat' && (() => {
          const list = currentStep.aksiPemain.motifList;
          const activeMotif = list.find((m) => m.id === asmatActiveId) ?? null;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#1F1410]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Hammer className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-amber-100/95">
                      {activeMotif ? activeMotif.makna : currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {asmatMotifIds.length}/{list.length} Motif Asmat
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {list.map((motif, idx) => {
                  const done = asmatMotifIds.includes(motif.id);
                  const active = asmatActiveId === motif.id;
                  return (
                    <button
                      key={motif.id}
                      type="button"
                      onClick={() => handleInspectAsmatMotif(motif.id, idx)}
                      className={`flex min-h-[76px] flex-col justify-between gap-1 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                        done
                          ? active
                            ? 'border-amber-300 bg-amber-900/80 text-white shadow-md'
                            : 'border-emerald-400/70 bg-emerald-950/80 text-emerald-50'
                          : 'border-amber-500/45 bg-[#2B1B15] text-white hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 text-sm font-black">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-full border border-white/70"
                            style={{ backgroundColor: motif.warnaHex }}
                          />
                          {idx + 1}. {motif.nama}
                        </span>
                        {done && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                      </div>
                      <p className="text-sm font-medium text-amber-100/85">{motif.makna}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Stage 20 Grand Finale: Perayaan Sapaan 6 Pulau Nusantara */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'sapaan_pulau_nusantara' && (() => {
          const list = currentStep.aksiPemain.wilayahList;
          const activeWilayah = list.find((w) => w.id === finaleActiveId) ?? null;
          return (
            <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#27106E]/95 p-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-200">
                  <Sparkles className="h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <div className="text-sm font-black sm:text-base">{currentStep.aksiPemain.judulAksi}</div>
                    <div className="text-sm font-semibold text-sky-100/95">
                      {activeWilayah
                        ? `${activeWilayah.namaPemandu} (${activeWilayah.pulau}): ${activeWilayah.artiSapaan}`
                        : currentStep.aksiPemain.petunjukSingkat}
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-sm font-black text-amber-200">
                  {finaleIslandIds.length}/{list.length} Pulau
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {list.map((wilayah, idx) => {
                  const visited = finaleIslandIds.includes(wilayah.id);
                  const active = finaleActiveId === wilayah.id;
                  return (
                    <button
                      key={wilayah.id}
                      type="button"
                      onClick={() => handleGreetNusantaraIsland(wilayah.id, idx)}
                      className={`flex min-h-[72px] flex-col justify-between gap-1 rounded-xl border p-2.5 text-left transition-all active:scale-95 ${
                        visited
                          ? active
                            ? 'border-amber-300 bg-amber-900/75 text-white shadow-md'
                            : 'border-emerald-400/70 bg-emerald-950/80 text-emerald-50'
                          : 'border-sky-400/45 bg-[#2C127C] text-white hover:border-amber-300 hover:bg-[#351594]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 text-sm font-black">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-full border border-white/70"
                            style={{ backgroundColor: wilayah.warnaHex }}
                          />
                          {idx + 1}. {wilayah.pulau}
                        </span>
                        {visited && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                      </div>
                      <span className="text-sm font-bold text-amber-200">{wilayah.namaPemandu}</span>
                      <span className="text-sm font-medium text-sky-100/90">
                        &ldquo;{wilayah.sapaanDaerah}&rdquo;
                      </span>
                    </button>
                  );
                })}
              </div>

              {finaleDone && (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-700/90 px-3.5 py-2 text-sm font-extrabold text-white">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                    Bhinneka Tunggal Ika! Keenam pulau Nusantara telah menyapamu!
                  </span>
                </div>
              )}
            </div>
          );
        })()}

        {/* Sanggar Busana 3D Traditional Attire Fitting Bar (Drag 3D OR Tap Part -> Tap Character OR Tap Zone Buttons) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'pasang_pakaian_adat' && activeAttirePart && (
          <div className="flex flex-col gap-2 rounded-2xl border-2 border-amber-400 bg-[#1A1424]/95 px-3.5 py-2.5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {attireParts.map((part, idx) => {
                  const isFitted = fittedParts.includes(part.id);
                  const isActive = part.id === activeAttirePart.id;
                  const isPicked = selectedPartId === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      disabled={isFitted}
                      onClick={() => {
                        if (!isActive) return;
                        soundFx.click();
                        setSelectedPartId(part.id);
                        setAttireFeedback(null);
                      }}
                      className={`flex min-h-[44px] items-center gap-1 rounded-lg border px-2.5 py-1.5 text-sm font-extrabold transition-colors ${
                        isFitted
                          ? 'border-emerald-400/70 bg-emerald-700/80 text-white'
                          : isPicked
                          ? 'border-sky-300 bg-sky-400 text-slate-950'
                          : isActive
                          ? 'border-amber-300 bg-amber-400 text-slate-950'
                          : 'border-slate-700 bg-slate-900/80 text-slate-400'
                      }`}
                    >
                      {isFitted ? <Check className="h-3.5 w-3.5" /> : <span>{idx + 1}.</span>}
                      <span>{part.name}</span>
                    </button>
                  );
                })}
              </div>
              <span className="text-sm font-semibold text-amber-200">
                Seret objek 3D atau ketuk bagian tubuh:
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {ATTIRE_ZONES.map((zone, idx) => (
                <button
                  key={zone}
                  type="button"
                  disabled={attireFeedback?.kind === 'right'}
                  onClick={() => attemptPlaceAttirePart(selectedPartId ?? activeAttirePart.id, zone)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-300/70 bg-[#271F3A] px-3 py-2 text-sm font-extrabold text-white shadow-md transition-colors active:scale-95 hover:border-amber-300 hover:bg-amber-400 hover:text-slate-950 sm:text-base"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400 text-sm font-black text-slate-950">
                    {idx + 1}
                  </span>
                  <span>{ATTIRE_ZONE_LABELS[zone]}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mirror Celebration & "Lemari Nusantara" Equip Choice */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'pamer_cermin' && activeAttireCatalog && activeAttireId && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#17211B]/95 px-3.5 py-2.5 shadow-xl">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <div className="text-sm font-extrabold text-amber-200 sm:text-base">
                  {activeAttireCatalog.variantNames[bodyStyle]}
                </div>
                <div className="text-sm font-semibold text-emerald-300">
                  Tersimpan di koleksi Lemari Nusantara · bisa diganti di Studio &amp; Item
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.itemSparkle('gold');
                  setWearAttireExploring(true);
                  onUnlockAndEquipAttire(activeAttireId, true);
                }}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-extrabold transition-colors ${
                  wearAttireExploring
                    ? 'border-amber-300 bg-amber-400 text-slate-950'
                    : 'border-slate-500 bg-slate-800 text-white hover:bg-slate-700'
                }`}
              >
                {wearAttireExploring && <Check className="h-4 w-4" />}
                <span>Pakai Saat Menjelajah</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setWearAttireExploring(false);
                  onUnlockAndEquipAttire(activeAttireId, false);
                }}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-extrabold transition-colors ${
                  !wearAttireExploring
                    ? 'border-sky-300 bg-sky-400 text-slate-950'
                    : 'border-slate-500 bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {!wearAttireExploring && <Check className="h-4 w-4" />}
                <span>Lepas (Seragam)</span>
              </button>
            </div>
          </div>
        )}

        {/* Regional Greeting Practice (mic OR button, never grades accent!) */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'sapaan_daerah' && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-amber-400 bg-[#261610]/95 px-3.5 py-2.5 shadow-xl">
            <div>
              <div className="text-sm font-bold tracking-wide text-amber-300 uppercase">
                Sapaan {activeDish?.languageName ?? 'Bahasa Daerah'} · {currentStep.aksiPemain.arti}
              </div>
              <div className="text-lg font-black text-white">
                &ldquo;{currentStep.aksiPemain.frasa}&rdquo;
              </div>
              {greetingNote && (
                <div className="text-sm font-semibold text-emerald-300">{greetingNote}</div>
              )}
            </div>

            {!greetingDone ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSayRegionalGreeting()}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-slate-950 shadow-md active:scale-95 hover:bg-amber-300 sm:text-base"
                >
                  <Sparkles className="h-4 w-4" />
                  Ucapkan: {currentStep.aksiPemain.frasa}
                </button>
                {voiceEngine.isSpeechRecognitionSupported() && (
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-extrabold ${
                      isListening
                        ? 'border-rose-400 bg-rose-600 text-white'
                        : 'border-sky-400/70 bg-sky-950 text-sky-200 hover:bg-sky-900'
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    <span>{isListening ? 'Mendengarkan...' : 'Tirukan Lewat Mic'}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 rounded-xl bg-emerald-600/90 px-3.5 py-2 text-sm font-extrabold text-white">
                <Check className="h-4 w-4" />
                <span>Sapaan Berhasil!</span>
              </div>
            )}
          </div>
        )}

        {/* Compact Cooking Panel on Narrow / Mobile Screens (Wide screens dock it cleanly on the right side!) */}
        {showCookingPanel && (
          <div className="lg:hidden">{renderCookingPanel('compact')}</div>
        )}

        {/* Warm Flavor Visual Banner during Tasting */}
        {phase === 'tour' &&
          currentStep.cicipAktif &&
          currentStep.aksiPemain.tipe === 'pilih_balasan' && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-orange-400 bg-[#2C150D]/95 px-3.5 py-2 shadow-xl">
              <div className="flex items-center gap-2.5">
                <Flame className="h-6 w-6 shrink-0 text-orange-400" />
                <div>
                  <div className="text-sm font-black text-amber-200 sm:text-base">
                    Mencicipi {activeDish?.name ?? 'Hidangan Khas'} Hangat!
                  </div>
                  <div className="text-sm font-semibold text-orange-200">
                    Pilih jawabanmu untuk {activeDish?.chefName ?? currentStep.pembicara}: &ldquo;Bagaimana rasanya?&rdquo;
                  </div>
                </div>
              </div>
              <Sparkles className="h-5 w-5 shrink-0 text-amber-300" />
            </div>
          )}

        {/* Buku Rasa Nusantara Unlock Card during Cultural Culinary Story */}
        {phase === 'tour' && currentStep.aksiPemain.tipe === 'cerita_kuliner' && activeDish && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-emerald-400 bg-[#13241D]/95 p-3 shadow-xl">
            <DishIllustrationSvg
              kind={activeDish.cardIllustrationKind}
              className="h-16 w-24 shrink-0 rounded-xl border border-emerald-400/50"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-sm font-extrabold tracking-wide text-emerald-300 uppercase">
                <BookOpen className="h-4 w-4" />
                <span>Tersimpan di Koleksi Buku Rasa Nusantara!</span>
              </div>
              <div className="text-base font-black text-white">
                {activeDish.name} · {activeDish.originRegion}
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {activeDish.ingredients.map((ing) => (
                  <span
                    key={ing.id}
                    className="rounded-md border border-emerald-500/40 bg-emerald-950/80 px-2 py-0.5 text-sm font-bold text-emerald-100"
                  >
                    {ing.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Player Reply Choices (2–3 replies) */}
        {phase === 'tour' && !selectedReply && currentStep.aksiPemain.tipe === 'pilih_balasan' && (
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2">
            {currentStep.aksiPemain.pilihan.map((choice, idx) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => handleChooseReply(choice)}
                className="flex min-h-[40px] items-center gap-2 rounded-xl border border-amber-300/60 bg-[#2C1671]/95 px-3 py-1.5 text-left text-sm font-semibold text-white shadow-md transition-colors active:scale-[0.99] hover:border-amber-300 hover:bg-[#3A1D90] sm:min-h-[46px] sm:gap-2.5 sm:px-3.5 sm:py-2.5 sm:text-base"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-xs font-black text-slate-950 sm:h-7 sm:w-7 sm:text-sm">
                  {idx + 1}
                </span>
                <span className="leading-snug">{choice.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* In-World Rumoh Aceh Quiz Options (Shuffled once via shared utility, zero HP loss) */}
        {phase === 'quiz' && currentQuizQ && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {currentQuizQ.options.map((opt, idx) => {
              const isSelected = quizSelectedIdx === idx;
              const isCorrect = idx === currentQuizQ.correctIndex;
              const isAdminHint =
                quizSelectedIdx === null &&
                isAdminModeActive() &&
                getAdminTestFlags().showCorrectAnswer &&
                isCorrect;
              let btnClass = isAdminHint
                ? 'border-emerald-400 bg-emerald-950/90 text-emerald-100 hover:bg-emerald-900'
                : 'border-slate-500/70 bg-[#2C1671]/95 text-white hover:border-amber-300 hover:bg-[#391D8D]';
              if (quizSelectedIdx !== null) {
                if (isCorrect) {
                  btnClass = 'border-emerald-400 bg-emerald-700/95 text-white';
                } else if (isSelected) {
                  btnClass = 'border-amber-400 bg-amber-900/95 text-amber-100';
                } else {
                  btnClass = 'border-slate-700 bg-slate-900/80 text-slate-400';
                }
              }
              return (
                <button
                  key={`${currentQuizQ.id}-${idx}`}
                  type="button"
                  disabled={quizSelectedIdx !== null}
                  onClick={() => handleQuizAnswer(idx)}
                  className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-base font-semibold shadow-md transition-colors ${btnClass}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-950/60 text-sm font-black text-amber-300">
                    {OPTION_LETTERS[idx] ?? idx + 1}
                  </span>
                  <span className="flex-1 leading-snug">{opt}</span>
                  {isAdminHint && (
                    <span className="shrink-0 rounded border border-emerald-400/50 bg-emerald-500/25 px-1.5 py-0.5 font-mono text-xs font-bold text-emerald-200">
                      Benar
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Clear Microphone Active Indicator (Requirement 9: never stores recordings, manual stop always ready) */}
        {isListening && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-rose-400 bg-rose-950/95 px-3.5 py-2 text-white shadow-lg">
            <div className="flex items-center gap-2 text-sm font-extrabold">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400 animate-ping" />
              <span>Mikrofon Menyala · Silakan berbicara (rekaman tidak disimpan)</span>
            </div>
            <button
              type="button"
              onClick={() => voiceEngine.stopListening()}
              className="min-h-[44px] rounded-lg border border-rose-300/70 bg-rose-700 px-3 py-2 text-sm font-extrabold text-white hover:bg-rose-600"
            >
              Matikan Mic
            </button>
          </div>
        )}

        {/* Minimal 1–2 Line Synced Subtitle Bar (>=16px, zero backdrop-blur) + Jeda / Ulangi / Lanjut / Keluar */}
        <div className="overflow-hidden rounded-2xl border border-slate-600/80 bg-[#221058]/95 text-white shadow-2xl">
          {/* Audio playback sync bar: moves smoothly with voice, freezes when paused, resets on Ulangi */}
          <div className="h-1 w-full bg-slate-800">
            <div
              className={`h-full transition-all duration-75 ${
                playback.paused ? 'bg-sky-400' : 'bg-amber-400'
              }`}
              style={{
                width: `${
                  playback.speaking || playback.progress > 0
                    ? Math.round(Math.max(0, Math.min(1, playback.progress)) * 100)
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="px-3 py-2 sm:px-4 sm:py-3">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-amber-300 sm:text-sm">{activeDisplay.speaker}</span>
                <DevVoiceSourceBadge />
                {playback.paused && (
                  <span className="rounded bg-sky-500/20 px-2 py-0.5 text-xs font-bold text-sky-300 sm:text-sm">
                    Dijeda
                  </span>
                )}
              </div>
              {micNote && (
                <span className="truncate text-xs font-medium text-sky-300 sm:text-sm">{micNote}</span>
              )}
            </div>

            <p className={`${phase === 'quiz' ? '' : 'line-clamp-2 '}text-sm leading-snug font-medium sm:text-lg`}>
              {(() => {
                const words = activeDisplay.text.split(' ');
                const syncedCount =
                  playback.speaking || playback.paused
                    ? Math.max(1, Math.ceil(words.length * playback.progress))
                    : words.length;
                return words.map((word, idx) => (
                  <span
                    key={idx}
                    className={
                      idx < syncedCount ? 'text-slate-50 transition-colors' : 'text-slate-400 transition-colors'
                    }
                  >
                    {word}
                    {idx < words.length - 1 ? ' ' : ''}
                  </span>
                ));
              })()}
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 sm:mt-3 sm:gap-2">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={handleTogglePauseVoice}
                  aria-label={playback.paused ? 'Lanjutkan suara' : playback.speaking ? 'Jeda suara' : 'Putar suara'}
                  className="flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-500 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-700 sm:min-h-[44px] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-base"
                >
                  {playback.speaking && !playback.paused ? (
                    <>
                      <Pause className="h-4 w-4 text-sky-300" />
                      <span>Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 text-emerald-300" />
                      <span>{playback.paused ? 'Lanjutkan' : 'Putar'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRepeat}
                  className="flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-500 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-700 sm:min-h-[44px] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-base"
                >
                  <RotateCcw className="h-4 w-4 text-amber-300" />
                  <span>Ulangi</span>
                </button>

                {showMicButton && (
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label={isListening ? 'Matikan mikrofon' : 'Bicara lewat mikrofon'}
                    className={`flex min-h-[38px] min-w-[38px] items-center justify-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold sm:min-h-[44px] sm:min-w-[44px] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-base ${
                      isListening
                        ? 'border-rose-400 bg-rose-600 text-white'
                        : 'border-sky-500/70 bg-sky-950 text-sky-200 hover:bg-sky-900'
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    <span className="hidden sm:inline">{isListening ? 'Stop' : 'Suara'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExit}
                  className="flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 sm:min-h-[44px] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-base"
                >
                  <LogOut className="h-4 w-4 text-rose-300" />
                  <span>Keluar</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={!canAdvanceWithNext}
                className={`flex min-h-[38px] items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-extrabold shadow-md transition-colors sm:min-h-[44px] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-base ${
                  canAdvanceWithNext
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'cursor-not-allowed bg-slate-700 text-slate-400'
                }`}
              >
                {nextButtonLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
