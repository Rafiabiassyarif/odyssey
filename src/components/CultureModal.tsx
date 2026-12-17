import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Compass,
  Home,
  Languages,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  RotateCcw,
  Shirt,
  Sparkles,
  Utensils,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type { IndonesiaRegionId, PlayerProfile, QuestionItem } from '../types/game';
import {
  INDONESIA_ISLANDS,
  STAGE_CULTURES,
  getIslandMetaByRegion,
  getStageCulture,
  type StageCultureProfile,
} from '../data/cultureIndonesia';
import { getStageLandmarkSites } from '../data/indonesiaLandmarks';
import {
  HistoricalTheaterStage,
  type HistoricalTheaterScene,
} from './HistoricalTheaterStage';
import { StudentAvatar } from './StudentAvatar';
import { soundFx } from '../utils/sound';
import { buildWrongAnswerGuidance } from '../utils/learningProgress';
import { shuffleQuestionListOptions, shuffleQuestionOptions } from '../utils/quizShuffle';
import {
  inferGenderFromBodyStyle,
  matchSpokenChoiceIndex,
  voiceEngine,
} from '../utils/voice';
import { resolvePlayerAudioId } from '../data/pemeranSuara';
import { DevVoiceSourceBadge } from './DevVoiceSourceBadge';
import { getIslandStyle, getStageBadge } from '../utils/stageBadges';
import { getTotalStages } from '../data/stageContent';

interface IslandCultureAtlasModalProps {
  profile: PlayerProfile;
  initialRegionId?: IndonesiaRegionId;
  initialLevel?: number;
  onClose: () => void;
}

/**
 * Full Atlas Budaya Nusantara modal accessible from the 3D Map of Indonesia.
 * Lets students browse all 6 major Indonesian islands and 20 regional ethnic cultures,
 * complete with a voiced guide briefing for each tribe's greeting, attire, and local food.
 */
export const IslandCultureAtlasModal: React.FC<IslandCultureAtlasModalProps> = ({
  profile,
  initialRegionId = 'sumatra',
  initialLevel,
  onClose,
}) => {
  const [activeRegionId, setActiveRegionId] = useState<IndonesiaRegionId>(initialRegionId);
  const discovered = useMemo(() => new Set(profile.discoveredCultures ?? []), [profile.discoveredCultures]);
  const [openInfo, setOpenInfo] = useState<string | null>(null);

  const activeIsland = getIslandMetaByRegion(activeRegionId);
  const regionCultures: StageCultureProfile[] = useMemo(
    () => activeIsland.levelNumbers.map((lv) => getStageCulture(lv)),
    [activeIsland]
  );

  const [selectedStageNum, setSelectedStageNum] = useState<number>(
    initialLevel && activeIsland.levelNumbers.includes(initialLevel)
      ? initialLevel
      : activeIsland.levelNumbers[0]
  );

  useEffect(() => {
    return () => {
      voiceEngine.stopSpeaking();
    };
  }, []);

  const handleSelectRegion = (regionId: IndonesiaRegionId) => {
    soundFx.click();
    voiceEngine.stopSpeaking();
    setActiveRegionId(regionId);
    const meta = getIslandMetaByRegion(regionId);
    setSelectedStageNum(meta.levelNumbers[0]);
    setOpenInfo(null);
  };

  const activeCulture = STAGE_CULTURES[selectedStageNum] ?? regionCultures[0];
  const activeSites = useMemo(
    () => getStageLandmarkSites(activeCulture?.level ?? 1),
    [activeCulture?.level]
  );

  const speakFullTribeGuide = () => {
    if (!activeCulture) return;
    const guide = activeSites.traditionalHouse;
    const stTag = String(activeCulture.level).padStart(2, '0');
    voiceEngine.enabled = true;
    voiceEngine.speak(
      `${activeCulture.greetingPhrase}! Saya ${guide.guideName}. Selamat mengenal budaya ${activeCulture.tribeName} di ${activeCulture.locationTitle}. Pakaian adat kami adalah ${activeCulture.traditionalClothing}, rumah adat kami ${activeCulture.traditionalHouse}, dan makanan khas yang wajib dicoba adalah ${activeCulture.traditionalFood}. ${activeCulture.foodDetail}`,
      {
        speakerId: guide.guideName,
        role: 'guide',
        gender: guide.guideGender,
        emotion: 'warm',
        audioId: `stage${stTag}/s${stTag}_atlas_panduan`,
        stageLevel: activeCulture.level,
      }
    );
  };

  const islandLook = getIslandStyle(activeIsland.name);
  const activeBadge = getStageBadge(activeCulture?.level ?? 1, activeCulture?.locationTitle ?? '');
  const toggleInfo = (key: string) => {
    soundFx.click();
    setOpenInfo((cur) => (cur === key ? null : key));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0A49]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Atlas Budaya Kepulauan Indonesia"
      onClick={() => {
        voiceEngine.stopSpeaking();
        onClose();
      }}
    >
      <div
        className="jrpg-frame flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-400/30 bg-[#220E60]/95 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="kid-stamp h-12 w-12 shrink-0 -rotate-6 bg-[#4CC9F0] text-2xl" aria-hidden="true">
              🗺️
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">Atlas Budaya</h2>
              <span className="kid-pill kid-pill-green mt-1 px-2.5 py-0.5 text-xs tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {discovered.size}/{getTotalStages()} Daerah
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              voiceEngine.stopSpeaking();
              onClose();
            }}
            aria-label="Tutup Atlas Budaya"
            className="jrpg-btn-steel flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Island tabs */}
        <div role="tablist" className="flex flex-wrap gap-2 border-b border-white/10 bg-[#200D5A]/90 px-4 py-2.5 sm:px-5">
          {INDONESIA_ISLANDS.map((isl) => {
            const isActive = isl.id === activeRegionId;
            const learnedCount = isl.levelNumbers.filter((lv) => discovered.has(lv)).length;
            return (
              <button
                key={isl.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectRegion(isl.id)}
                className="kid-tab shrink-0 text-sm"
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border-2 border-[#1A1240]"
                  style={{ background: getIslandStyle(isl.name).color }}
                  aria-hidden="true"
                />
                {isl.shortName}
                <span className="kid-count">
                  {learnedCount}/{isl.levelNumbers.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Cultural Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {/* Stage picker */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {regionCultures.map((c) => {
              const isSel = c.level === activeCulture.level;
              const isDone = discovered.has(c.level);
              const badge = getStageBadge(c.level, c.locationTitle);
              return (
                <button
                  key={c.level}
                  type="button"
                  aria-pressed={isSel}
                  onClick={() => {
                    soundFx.click();
                    voiceEngine.stopSpeaking();
                    setSelectedStageNum(c.level);
                    setOpenInfo(null);
                  }}
                  className={`kid-card flex items-center gap-2.5 px-3 py-2.5 text-left ${
                    isSel ? '!bg-[#5634C4] outline outline-4 outline-offset-2 outline-[#FFC93C]' : ''
                  }`}
                >
                  <span
                    className={`kid-stamp h-11 w-11 shrink-0 text-2xl ${c.level % 2 ? '-rotate-6' : 'rotate-6'}`}
                    style={{ background: islandLook.color }}
                    aria-hidden="true"
                  >
                    {badge.emoji}
                  </span>
                  <span className="min-w-0 flex-1 font-display text-sm font-bold leading-tight">
                    {badge.shortName}
                  </span>
                  {isDone && (
                    <span className="kid-pill kid-pill-green absolute -right-2 -top-2.5 h-7 w-7 p-0" aria-label="Sudah dipelajari">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeCulture && (
            <>
              {/* Region hero */}
              <div className="kid-card flex flex-wrap items-center gap-4 p-4">
                <div
                  className="kid-stamp h-20 w-20 shrink-0 -rotate-6 text-5xl"
                  style={{ background: islandLook.color }}
                  aria-hidden="true"
                >
                  {activeBadge.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-2xl font-extrabold leading-tight">{activeBadge.shortName}</h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <span className="kid-pill kid-pill-berry px-2.5 py-0.5 text-xs">Suku {activeCulture.tribeName.replace(/^Suku\s+/i, '')}</span>
                    <span className="kid-pill px-2.5 py-0.5 text-xs" style={{ background: islandLook.color }}>
                      <MapPin className="h-3.5 w-3.5" />
                      {islandLook.label}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={speakFullTribeGuide}
                  className="jrpg-btn-gold inline-flex min-h-[48px] items-center gap-2 px-5 py-2.5 text-base font-extrabold"
                >
                  <Volume2 className="h-5 w-5" />
                  Dengar Cerita
                </button>
              </div>

              {/* Culture cards */}
              <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Bahasa */}
                <div className="kid-card flex flex-col items-center gap-2 p-4 text-center">
                  <span className="kid-pill kid-pill-sky absolute -top-3 left-3 -rotate-3 px-2.5 py-0.5 text-xs">Sapaan</span>
                  <div className="kid-stamp h-14 w-14 rotate-6 bg-[#7DD8F5] text-3xl" aria-hidden="true">💬</div>
                  <div className="font-display text-xl font-extrabold leading-tight">“{activeCulture.greetingPhrase}”</div>
                  <div className="text-sm font-bold text-white/80">= {activeCulture.greetingMeaning}</div>
                  <div className="mt-auto flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      aria-label={`Dengar sapaan ${activeCulture.greetingPhrase}`}
                      onClick={() => {
                        const stTag = String(activeCulture.level).padStart(2, '0');
                        voiceEngine.speak(
                          `${activeCulture.greetingPhrase}. Artinya ${activeCulture.greetingMeaning}`,
                          {
                            speakerId: activeSites.traditionalHouse.guideName,
                            role: 'guide',
                            gender: activeSites.traditionalHouse.guideGender,
                            emotion: 'warm',
                            audioId: `stage${stTag}/s${stTag}_atlas_sapaan`,
                            stageLevel: activeCulture.level,
                          }
                        );
                      }}
                      className="jrpg-btn-crimson flex h-12 w-12 items-center justify-center rounded-full"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                    <InfoToggle open={openInfo === 'lang'} onClick={() => toggleInfo('lang')} />
                  </div>
                  {openInfo === 'lang' && (
                    <p className="rounded-xl bg-white/10 p-2.5 text-left text-sm font-semibold leading-relaxed text-white">
                      <strong>{activeCulture.languageName}.</strong> {activeCulture.languageNote}
                    </p>
                  )}
                </div>

                {/* Pakaian */}
                <CultureFactCard
                  tag="Baju Adat"
                  tagClass="kid-pill-berry"
                  emoji="👘"
                  stampColor="#FF9EBB"
                  title={activeCulture.traditionalClothing}
                  detail={activeCulture.clothingDetail}
                  open={openInfo === 'cloth'}
                  onToggle={() => toggleInfo('cloth')}
                  tint="rgba(255,107,152,0.18)"
                />

                {/* Makanan */}
                <CultureFactCard
                  tag="Makanan"
                  tagClass="kid-pill-green"
                  emoji="🍜"
                  stampColor="#7FE5B8"
                  title={activeCulture.traditionalFood}
                  detail={activeCulture.foodDetail}
                  open={openInfo === 'food'}
                  onToggle={() => toggleInfo('food')}
                  tint="rgba(52,211,153,0.18)"
                />

                {/* Rumah Adat */}
                <CultureFactCard
                  tag="Rumah Adat"
                  tagClass="kid-pill-sun"
                  emoji="🏠"
                  stampColor="#FFC93C"
                  title={activeCulture.traditionalHouse}
                  detail={activeCulture.culturalFact}
                  open={openInfo === 'house'}
                  onToggle={() => toggleInfo('house')}
                  tint="rgba(255,201,60,0.18)"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const InfoToggle: React.FC<{ open: boolean; onClick: () => void }> = ({ open, onClick }) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={onClick}
    className={`kid-pill min-h-[44px] px-3.5 py-1.5 text-sm ${open ? 'kid-pill-sun' : 'kid-pill-sky'}`}
  >
    <Sparkles className="h-4 w-4" />
    {open ? 'Tutup' : 'Info'}
  </button>
);

interface CultureFactCardProps {
  tag: string;
  tagClass: string;
  emoji: string;
  stampColor: string;
  title: string;
  detail: string;
  open: boolean;
  onToggle: () => void;
  tint: string;
}

const CultureFactCard: React.FC<CultureFactCardProps> = ({
  tag,
  tagClass,
  emoji,
  stampColor,
  title,
  detail,
  open,
  onToggle,
  tint,
}) => (
  <div className="kid-card flex flex-col items-center gap-2 p-4 text-center">
    <span className={`kid-pill ${tagClass} absolute -top-3 left-3 -rotate-3 px-2.5 py-0.5 text-xs`}>{tag}</span>
    <div className="kid-stamp h-14 w-14 -rotate-6 text-3xl" style={{ background: stampColor }} aria-hidden="true">
      {emoji}
    </div>
    <div className="font-display text-lg font-extrabold leading-tight">{title}</div>
    <div className="mt-auto pt-1">
      <InfoToggle open={open} onClick={onToggle} />
    </div>
    {open && (
      <p className="rounded-xl p-2.5 text-left text-sm font-semibold leading-relaxed text-white" style={{ background: tint }}>
        {detail}
      </p>
    )}
  </div>
);

interface CulturalPavilionModalProps {
  profile?: PlayerProfile;
  culture: StageCultureProfile;
  alreadyCompleted: boolean;
  onCompleteQuiz: () => void;
  onRecordQuestionOutcome?: (question: QuestionItem, isCorrect: boolean) => void;
  onGreetingPracticed?: (level: number, phrase: string, meaning: string, audioId?: string) => void;
  onClose: () => void;
}

type CultureTurn = 'guide_scene' | 'hero_ask' | 'guide_answer';

interface CultureReplyOption {
  id: string;
  label: string;
  heroLine: string;
  guideReply: string;
  targetSceneIndex: number | 'quiz';
  voiceKeywords: string[];
}

/**
 * Interactive Voiced Cultural & Culinary Guided Tour + Animated Historical Theater + Challenge!
 * Directly introduces each tribe's language, traditional attire, and local signature food via live
 * spoken conversation between the regional traditional-attire guide and the student player.
 */
export const CulturalPavilionModal: React.FC<CulturalPavilionModalProps> = ({
  profile,
  culture,
  alreadyCompleted,
  onCompleteQuiz,
  onRecordQuestionOutcome,
  onGreetingPracticed,
  onClose,
}) => {
  const [tab, setTab] = useState<'tour' | 'quiz'>('tour');
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [turn, setTurn] = useState<CultureTurn>('guide_scene');
  const [activeReply, setActiveReply] = useState<CultureReplyOption | null>(null);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [voiceOn, setVoiceOn] = useState<boolean>(voiceEngine.enabled);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [typedCount, setTypedCount] = useState<number>(0);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [micNote, setMicNote] = useState<string>('');

  const [shuffledQuestions, setShuffledQuestions] = useState<QuestionItem[]>(() =>
    shuffleQuestionListOptions(culture.culturalQuestions)
  );
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [solvedNow, setSolvedNow] = useState(alreadyCompleted);

  const advanceTimerRef = useRef<number | null>(null);
  const blipRef = useRef<number>(0);

  const stageSites = useMemo(() => getStageLandmarkSites(culture.level), [culture.level]);
  const guideSite = stageSites.traditionalHouse;
  const playerName = profile?.name ?? 'Penjelajah';
  const heroGender = useMemo(
    () => inferGenderFromBodyStyle(profile?.customization.bodyStyle),
    [profile?.customization.bodyStyle]
  );

  // 3 animated theater scenes dedicated to Bahasa, Pakaian Adat & Rumah Adat, and Makanan Khas Lokal
  const scenes: HistoricalTheaterScene[] = useMemo(
    () => [
      {
        id: 'bahasa',
        chapterLabel: 'Bahasa & Sapaan',
        eraStamp: `Suku ${culture.tribeName}`,
        title: `Mengenal ${culture.languageName} — “${culture.greetingPhrase}”`,
        visual: 'history_origin',
        narration: `${culture.greetingPhrase}, ${playerName}! Saya ${guideSite.guideName}, pemandu budaya ${culture.tribeName}. Di ${culture.locationTitle}, kami menggunakan ${culture.languageName}. Sapaan ${culture.greetingPhrase} artinya ${culture.greetingMeaning}. ${culture.languageNote}`,
        highlightFact: `“${culture.greetingPhrase}” artinya ${culture.greetingMeaning} · ${culture.languageName}`,
      },
      {
        id: 'pakaian',
        chapterLabel: 'Pakaian & Rumah Adat',
        eraStamp: `Busana ${culture.tribeName}`,
        title: `${culture.traditionalClothing} & ${culture.traditionalHouse}`,
        visual: 'architecture_attire',
        narration: `Sekarang lihatlah keanggunan pakaian adat kami, yaitu ${culture.traditionalClothing}. ${culture.clothingDetail} Masyarakat ${culture.tribeName} juga memiliki rumah adat ${culture.traditionalHouse}. ${culture.culturalFact}`,
        highlightFact: `${culture.traditionalClothing} · ${culture.traditionalHouse}`,
      },
      {
        id: 'kuliner',
        chapterLabel: 'Makanan Khas Lokal',
        eraStamp: `Kuliner ${culture.regionName}`,
        title: `Cita Rasa Khas: ${culture.traditionalFood}`,
        visual: 'culinary_language',
        narration: `Bagian paling lezat dari perjalanan kita adalah makanan khas lokal ${culture.traditionalFood}! ${culture.foodDetail} Kalau kamu berkunjung ke ${culture.locationTitle}, wajib mencicipi ${culture.traditionalFood} ya!`,
        highlightFact: `${culture.traditionalFood}: ${culture.foodDetail}`,
      },
    ],
    [culture, guideSite.guideName, playerName]
  );

  const replyOptions: CultureReplyOption[] = useMemo(() => {
    if (sceneIdx === 0) {
      return [
        {
          id: 'greet_back',
          label: `Balas "${culture.greetingPhrase}" & Tanya Pakaian Adat`,
          heroLine: `${culture.greetingPhrase}, ${guideSite.guideName}! Ceritakan tentang pakaian adat ${culture.traditionalClothing} dan rumah adatnya dong!`,
          guideReply: `Wah, ramah sekali kamu ${playerName}! Yuk kita saksikan tayangan ${culture.traditionalClothing} dan ${culture.traditionalHouse}!`,
          targetSceneIndex: 1,
          voiceKeywords: [
            ...culture.greetingPhrase
              .toLowerCase()
              .replace(/[^a-z0-9\s]/g, ' ')
              .split(/\s+/)
              .filter((w) => w.length >= 3),
            'pakaian',
            'baju',
            'adat',
            'rumah',
            'lanjut',
          ],
        },
        {
          id: 'jump_food',
          label: `Langsung Tanya Makanan Khas ${culture.traditionalFood}`,
          heroLine: `Seru banget bahasanya! Kalau makanan khas yang paling terkenal di ${culture.locationTitle} apa, ${guideSite.guideName}?`,
          guideReply: `Haha, sudah penasaran dengan kulinernya ya! Mari kita lihat sajian khas ${culture.traditionalFood}!`,
          targetSceneIndex: 2,
          voiceKeywords: ['makanan', 'kuliner', 'makan', 'khas', 'enak'],
        },
      ];
    }
    if (sceneIdx === 1) {
      return [
        {
          id: 'to_food',
          label: `Ceritakan Makanan Khas ${culture.traditionalFood}`,
          heroLine: `Keren sekali ${culture.traditionalClothing}! Sekarang aku mau kenal makanan khas ${culture.traditionalFood} dari ${culture.tribeName}!`,
          guideReply: `Siap, ${playerName}! Mari kita cicipi kisahnya di tayangan kuliner ${culture.traditionalFood}!`,
          targetSceneIndex: 2,
          voiceKeywords: ['makanan', 'kuliner', 'makan', 'khas', 'lanjut'],
        },
        {
          id: 'to_quiz_mid',
          label: 'Ikuti Tantangan Kuis Budaya',
          heroLine: `Aku sudah kenal budaya ${culture.tribeName}! Ayo uji pengetahuanku lewat tantangan budaya!`,
          guideReply: `Mantap, ${playerName}! Mari kita mulai tantangan budaya ${culture.tribeName}!`,
          targetSceneIndex: 'quiz',
          voiceKeywords: ['kuis', 'soal', 'tantangan', 'siap', 'uji'],
        },
      ];
    }
    return [
      {
        id: 'praise_and_quiz',
        label: 'Pasti Lezat! Siap Tantangan Budaya',
        heroLine: `Wah, ${culture.traditionalFood} terdengar lezat sekali! Terima kasih ${guideSite.guideName}, aku siap menjawab tantangan budaya!`,
        guideReply: `Sama-sama, ${playerName}! Ayo buktikan kecintaanmu pada budaya ${culture.tribeName} di tantangan berikut!`,
        targetSceneIndex: 'quiz',
        voiceKeywords: ['lezat', 'enak', 'siap', 'kuis', 'tantangan', 'terima kasih', 'mulai'],
      },
      {
        id: 'replay_culture',
        label: 'Tonton Ulang dari Bahasa Daerah',
        heroLine: `Aku mau menonton ulang pengenalan bahasa dan budaya ${culture.tribeName} dari awal!`,
        guideReply: `Dengan senang hati, ${playerName}! Mari kita putar kembali dari adegan pertama.`,
        targetSceneIndex: 0,
        voiceKeywords: ['ulang', 'awal', 'bahasa', 'putar'],
      },
    ];
  }, [sceneIdx, culture, guideSite.guideName, playerName]);

  const activeScene = scenes[sceneIdx] ?? scenes[0];
  const activeQuestion = shuffledQuestions[questionIdx % shuffledQuestions.length];

  const isHeroTalking = turn === 'hero_ask';
  const activeSpeakerText =
    turn === 'hero_ask' && activeReply
      ? activeReply.heroLine
      : turn === 'guide_answer' && activeReply
      ? activeReply.guideReply
      : activeScene.narration;

  const stageTag = String(culture.level).padStart(2, '0');
  const stageFolder = `stage${stageTag}`;
  const sanitizeQId = (id: string) => id.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

  const activeSpeakerName = isHeroTalking ? playerName : guideSite.guideName;
  const activeSpeakerRole = isHeroTalking ? 'hero' : 'guide';
  const activeSpeakerGender = isHeroTalking ? heroGender : guideSite.guideGender;
  const activeSpeakerAudioId =
    turn === 'hero_ask' && activeReply
      ? resolvePlayerAudioId(`${stageFolder}/s${stageTag}_budaya_h_${activeReply.id}`, profile?.customization.bodyStyle)
      : turn === 'guide_answer' && activeReply
      ? `${stageFolder}/s${stageTag}_budaya_g_${activeReply.id}`
      : `${stageFolder}/s${stageTag}_budaya_${activeScene.id}`;

  const clearTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    const unsub = voiceEngine.subscribeSpeaking(setIsSpeaking);
    return () => {
      unsub();
      clearTimer();
      voiceEngine.stopSpeaking();
      voiceEngine.stopListening();
    };
  }, []);

  useEffect(() => {
    setTypedCount(0);
    blipRef.current = 0;
  }, [activeSpeakerText, tab]);

  useEffect(() => {
    if (tab !== 'tour' || typedCount >= activeSpeakerText.length) return;
    const t = window.setTimeout(() => {
      setTypedCount((c) => Math.min(activeSpeakerText.length, c + 3));
      blipRef.current += 1;
      if (blipRef.current % 5 === 1) {
        soundFx.voiceBlip(activeSpeakerRole, activeSpeakerGender);
      }
    }, 18);
    return () => window.clearTimeout(t);
  }, [tab, typedCount, activeSpeakerText, activeSpeakerRole, activeSpeakerGender]);

  useEffect(() => {
    setShuffledQuestions(shuffleQuestionListOptions(culture.culturalQuestions));
    setQuestionIdx(0);
    setSelectedIdx(null);
  }, [culture]);

  const openQuizTab = useCallback(() => {
    clearTimer();
    voiceEngine.stopListening();
    setTab('quiz');
    if (voiceOn && activeQuestion) {
      voiceEngine.speak(`Tantangan budaya ${culture.tribeName}: ${activeQuestion.question}`, {
        speakerId: guideSite.guideName,
        role: 'guide',
        gender: guideSite.guideGender,
        emotion: 'excited',
        audioId: `${stageFolder}/s${stageTag}_budaya_q_${sanitizeQId(activeQuestion.id)}`,
        stageLevel: culture.level,
      });
    }
  }, [activeQuestion, culture.level, culture.tribeName, guideSite.guideGender, guideSite.guideName, stageFolder, stageTag, voiceOn]);

  useEffect(() => {
    if (tab !== 'tour') return;
    clearTimer();

    if (turn === 'guide_scene' && scenes[sceneIdx + 1]) {
      voiceEngine.prefetch(scenes[sceneIdx + 1].narration, {
        speakerId: guideSite.guideName,
        role: 'guide',
        gender: guideSite.guideGender,
        emotion: 'warm',
        audioId: `${stageFolder}/s${stageTag}_budaya_${scenes[sceneIdx + 1].id}`,
        stageLevel: culture.level,
      });
    } else if (turn === 'hero_ask' && activeReply) {
      voiceEngine.prefetch(activeReply.guideReply, {
        speakerId: guideSite.guideName,
        role: 'guide',
        gender: guideSite.guideGender,
        emotion: 'happy',
        audioId: `${stageFolder}/s${stageTag}_budaya_g_${activeReply.id}`,
        stageLevel: culture.level,
      });
    }

    const onFinished = () => {
      if (turn === 'hero_ask' && activeReply) {
        advanceTimerRef.current = window.setTimeout(() => setTurn('guide_answer'), 240);
      } else if (turn === 'guide_answer' && activeReply) {
        advanceTimerRef.current = window.setTimeout(() => {
          const target = activeReply.targetSceneIndex;
          setActiveReply(null);
          setTurn('guide_scene');
          if (target === 'quiz') openQuizTab();
          else setSceneIdx(target);
        }, 360);
      } else if (turn === 'guide_scene' && autoPlay && sceneIdx < scenes.length - 1) {
        advanceTimerRef.current = window.setTimeout(() => {
          setSceneIdx((prev) => Math.min(scenes.length - 1, prev + 1));
        }, 1250);
      }
    };

    if (!voiceOn) {
      if (turn === 'hero_ask' || turn === 'guide_answer') {
        advanceTimerRef.current = window.setTimeout(onFinished, 1750);
      }
      return;
    }

    voiceEngine.speak(activeSpeakerText, {
      speakerId: activeSpeakerName,
      role: activeSpeakerRole,
      gender: activeSpeakerGender,
      emotion: turn === 'hero_ask' ? 'excited' : turn === 'guide_answer' ? 'happy' : 'warm',
      audioId: activeSpeakerAudioId,
      stageLevel: culture.level,
      onEnd: onFinished,
    });
  }, [
    tab,
    turn,
    sceneIdx,
    scenes,
    activeReply,
    activeSpeakerText,
    activeSpeakerName,
    activeSpeakerRole,
    activeSpeakerGender,
    activeSpeakerAudioId,
    autoPlay,
    voiceOn,
    culture.level,
    guideSite.guideName,
    guideSite.guideGender,
    stageFolder,
    stageTag,
    openQuizTab,
  ]);

  const handleSelectReply = (rep: CultureReplyOption) => {
    clearTimer();
    voiceEngine.stopListening();
    setIsListening(false);
    setMicNote('');
    soundFx.click();
    if (rep.id === 'greet_back') {
      const stTag = String(culture.level).padStart(2, '0');
      onGreetingPracticed?.(
        culture.level,
        culture.greetingPhrase,
        culture.greetingMeaning,
        `stage${stTag}/s${stTag}_atlas_sapaan`
      );
    }
    setActiveReply(rep);
    setTurn('hero_ask');
  };

  const handleCultureMic = () => {
    if (tab !== 'tour' || turn !== 'guide_scene') return;
    if (isListening) {
      voiceEngine.stopListening();
      setIsListening(false);
      return;
    }
    setMicNote('Mendengarkan... ucapkan "pakaian adat", "makanan khas", atau "siap kuis"!');
    const started = voiceEngine.startListening({
      onInterim: (txt) => setMicNote(`Suaramu: “${txt}”`),
      onFinal: (txt) => {
        setIsListening(false);
        const idx = matchSpokenChoiceIndex(txt, replyOptions);
        if (idx >= 0) {
          setMicNote(`Cocok: ${replyOptions[idx].label}`);
          handleSelectReply(replyOptions[idx]);
        } else {
          setMicNote(`Terdengar “${txt}”. Pilih balasan di bawah atau ucapkan "makanan khas".`);
        }
      },
      onError: (msg) => {
        setIsListening(false);
        setMicNote(msg);
      },
      onEnd: () => setIsListening(false),
    });
    if (started) setIsListening(true);
  };

  const handleAnswer = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    const isCorrect = idx === activeQuestion.correctIndex;
    onRecordQuestionOutcome?.(activeQuestion, isCorrect);
    const fbAudioId = `${stageFolder}/s${stageTag}_budaya_fb_${sanitizeQId(activeQuestion.id)}`;
    if (isCorrect) {
      soundFx.itemSparkle('gold');
      if (voiceOn) {
        voiceEngine.speakSequence([
          {
            text: 'Benar sekali!',
            options: {
              speakerId: guideSite.guideName,
              role: 'guide',
              gender: guideSite.guideGender,
              emotion: 'proud',
              audioId: `${stageFolder}/s${stageTag}_kuis_benar`,
              stageLevel: culture.level,
            },
          },
          {
            text: activeQuestion.explanation,
            options: {
              speakerId: guideSite.guideName,
              role: 'guide',
              gender: guideSite.guideGender,
              emotion: 'warm',
              audioId: fbAudioId,
              stageLevel: culture.level,
            },
          },
        ]);
      }
      if (!solvedNow) {
        setSolvedNow(true);
        onCompleteQuiz();
      }
    } else {
      soundFx.wrongAnswer();
      if (voiceOn) {
        voiceEngine.speakSequence([
          {
            text: 'Belum tepat, tidak apa-apa!',
            options: {
              speakerId: guideSite.guideName,
              role: 'guide',
              gender: guideSite.guideGender,
              emotion: 'warm',
              audioId: `${stageFolder}/s${stageTag}_kuis_salah`,
              stageLevel: culture.level,
            },
          },
          {
            text: activeQuestion.explanation,
            options: {
              speakerId: guideSite.guideName,
              role: 'guide',
              gender: guideSite.guideGender,
              emotion: 'warm',
              audioId: fbAudioId,
              stageLevel: culture.level,
            },
          },
        ]);
      }
    }
  };

  const handleTryNextQuestion = () => {
    soundFx.click();
    const nextIdx = (questionIdx + 1) % shuffledQuestions.length;
    const nextShuffled = shuffleQuestionOptions(culture.culturalQuestions[nextIdx]);
    setShuffledQuestions((prev) => prev.map((q, idx) => (idx === nextIdx ? nextShuffled : q)));
    setQuestionIdx(nextIdx);
    setSelectedIdx(null);
    if (voiceOn) {
      voiceEngine.speak(nextShuffled.question, {
        speakerId: guideSite.guideName,
        role: 'guide',
        gender: guideSite.guideGender,
        emotion: 'warm',
        audioId: `${stageFolder}/s${stageTag}_budaya_q_${sanitizeQId(nextShuffled.id)}`,
        stageLevel: culture.level,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A0A49]/72 p-3 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Panduan Budaya & Kuliner ${culture.locationTitle}`}
      onClick={() => {
        voiceEngine.stopSpeaking();
        voiceEngine.stopListening();
        onClose();
      }}
    >
      <div
        className="jrpg-frame flex max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl flex-col overflow-hidden text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber-400/30 bg-[#220E60]/92 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="font-mono text-sm font-bold uppercase tracking-[0.12em] text-amber-300">
              Panduan Budaya &amp; Kuliner Khas · {culture.regionName} · {culture.tribeName}
            </div>
            <h3 className="mt-0.5 font-display text-lg font-extrabold text-white">
              {culture.locationTitle}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-slate-300">
              <span className="font-semibold text-amber-200">{guideSite.guideName}</span>
              <span className="text-slate-500">·</span>
              <span className="text-emerald-300">{culture.traditionalClothing}</span>
              <span className="text-slate-500">·</span>
              <span className="text-sky-300">Kuliner: {culture.traditionalFood}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                voiceEngine.enabled = true;
                setVoiceOn(true);
                voiceEngine.speak(
                  tab === 'tour' ? activeSpeakerText : activeQuestion.question,
                  {
                    speakerId: tab === 'tour' ? activeSpeakerName : guideSite.guideName,
                    role: tab === 'tour' ? activeSpeakerRole : 'guide',
                    gender: tab === 'tour' ? activeSpeakerGender : guideSite.guideGender,
                    emotion: 'warm',
                    audioId:
                      tab === 'tour'
                        ? activeSpeakerAudioId
                        : `${stageFolder}/s${stageTag}_budaya_q_${sanitizeQId(activeQuestion.id)}`,
                    stageLevel: culture.level,
                  }
                );
              }}
              className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 font-mono text-sm font-bold text-amber-200"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulang Suara</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !voiceOn;
                // Toggle ini hanya untuk modal ini; jangan matikan voiceEngine global (bisa membisukan seluruh game).
                voiceEngine.stopSpeaking();
                setVoiceOn(next);
                if (!next) voiceEngine.stopSpeaking();
              }}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border px-3 py-2 font-mono text-sm font-bold ${
                voiceOn
                  ? 'border-sky-400/50 bg-sky-950/65 text-sky-200'
                  : 'border-white/15 bg-[#210D5C]/75 text-slate-400'
              }`}
            >
              {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{voiceOn ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.click();
                voiceEngine.stopSpeaking();
                voiceEngine.stopListening();
                onClose();
              }}
              aria-label="Tutup Panduan Budaya"
              className="jrpg-btn-steel flex h-11 w-11 items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center justify-between overflow-x-auto border-b border-white/10 bg-[#200D5A]/85 px-4 sm:px-5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                soundFx.click();
                setTab('tour');
              }}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border-b-2 px-4 py-2 text-sm font-bold uppercase tracking-wider transition-colors ${
                tab === 'tour'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              <span>Tontonan Budaya &amp; Percakapan</span>
            </button>
            <button
              type="button"
              onClick={openQuizTab}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border-b-2 px-4 py-2 text-sm font-bold uppercase tracking-wider transition-colors ${
                tab === 'quiz'
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Tantangan Budaya {solvedNow ? '(Selesai)' : '(+35 Koin · +12% ATK)'}</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'tour' ? (
            <div className="space-y-3.5">
              <HistoricalTheaterStage
                regionId={culture.regionId}
                archetype={guideSite.archetype}
                siteName={culture.traditionalHouse}
                province={culture.locationTitle}
                tribeName={culture.tribeName}
                greetingPhrase={culture.greetingPhrase}
                traditionalClothing={culture.traditionalClothing}
                traditionalFood={culture.traditionalFood}
                scenes={scenes}
                activeSceneIndex={sceneIdx}
                isPlaying={autoPlay}
                isSpeaking={isSpeaking}
                onTogglePlay={() => {
                  soundFx.click();
                  setAutoPlay((p) => !p);
                }}
                onSelectScene={(idx) => {
                  clearTimer();
                  setActiveReply(null);
                  setTurn('guide_scene');
                  setSceneIdx(idx);
                  soundFx.click();
                }}
              />

              {/* Direct Conversational Guide Panel */}
              <div className="border border-amber-400/35 bg-[#230E63]/92 p-4">
                <div className="flex items-start gap-3.5">
                  <div className="hidden shrink-0 border border-amber-400/45 bg-[#200D59] sm:block">
                    {isHeroTalking && profile ? (
                      <StudentAvatar
                        tier={profile.tier}
                        customization={profile.customization}
                        pose="happy"
                        size={76}
                      />
                    ) : (
                      <div className="flex h-[76px] w-[76px] flex-col items-center justify-center bg-gradient-to-b from-amber-950/75 to-slate-950 px-1 text-center">
                        <Compass className="h-7 w-7 text-amber-300" />
                        <span className="mt-1 font-mono text-sm font-bold uppercase text-amber-200">
                          Pemandu
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span
                          className={`font-display text-base font-extrabold ${
                            isHeroTalking ? 'text-sky-300' : 'text-amber-300'
                          }`}
                        >
                          {activeSpeakerName}
                        </span>
                        <span className="text-sm text-slate-500">·</span>
                        <span className="font-mono text-sm text-sky-300">
                          {activeSpeakerGender === 'female' ? 'Suara Perempuan' : 'Suara Laki-Laki'}
                        </span>
                        <DevVoiceSourceBadge />
                      </div>

                      {turn === 'guide_scene' && (
                        <button
                          type="button"
                          onClick={handleCultureMic}
                          className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3 py-2 font-mono text-sm font-bold transition-colors ${
                            isListening
                              ? 'border-rose-400 bg-rose-600 text-white'
                              : 'border-amber-400/55 bg-amber-500/18 text-amber-200 hover:bg-amber-500/30'
                          }`}
                        >
                          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                          <span>{isListening ? 'Berhenti' : 'Bicara dengan Pemandu'}</span>
                        </button>
                      )}
                    </div>

                    <p className="mt-2 min-h-[3.3rem] text-base leading-relaxed text-white sm:text-lg">
                      “{activeSpeakerText.slice(0, typedCount)}”
                    </p>

                    {isListening && (
                      <div className="mt-2 flex items-center gap-1.5 border border-rose-400 bg-rose-950/90 px-3 py-2 text-sm font-bold text-rose-100">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400 animate-ping" />
                        <span>Mikrofon Menyala · Silakan berbicara (rekaman tidak disimpan)</span>
                      </div>
                    )}

                    {micNote && (
                      <div className="mt-2 border border-sky-400/35 bg-[#260F69] px-3 py-2 text-sm text-sky-200">
                        {micNote}
                      </div>
                    )}

                    {turn === 'guide_scene' ? (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {replyOptions.map((rep) => (
                            <button
                              key={rep.id}
                              type="button"
                              onClick={() => handleSelectReply(rep)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 border border-amber-400/45 bg-[#2C127C] px-3.5 py-2 text-left text-sm font-bold text-amber-100 transition-colors hover:border-amber-300 hover:bg-[#39179F]"
                            >
                              <MessageCircle className="h-4 w-4 shrink-0 text-amber-300" />
                              <span>{rep.label}</span>
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={openQuizTab}
                          className="jrpg-btn-gold inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 font-display text-sm font-extrabold uppercase tracking-wider whitespace-nowrap"
                        >
                          <span>{solvedNow ? 'Latihan Kuis' : 'Tantangan Budaya'}</span>
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-sm text-sky-300">
                        <span>
                          {turn === 'hero_ask'
                            ? `${playerName} menyapa ${guideSite.guideName}...`
                            : `${guideSite.guideName} melanjutkan panduan budaya...`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            clearTimer();
                            if (turn === 'hero_ask') setTurn('guide_answer');
                            else if (activeReply) {
                              const target = activeReply.targetSceneIndex;
                              setActiveReply(null);
                              setTurn('guide_scene');
                              if (target === 'quiz') openQuizTab();
                              else setSceneIdx(target);
                            }
                          }}
                          className="inline-flex min-h-[44px] items-center px-3 font-mono text-sm font-bold text-amber-300 hover:text-amber-200"
                        >
                          Lanjut →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-sm text-slate-300">
                <span>Topik: {activeQuestion.topic}</span>
                <span className="text-amber-300">
                  {solvedNow ? 'Hadiah Sudah Diklaim ✓' : 'Hadiah: +35 Koin · +12% ATK · +25 SP'}
                </span>
              </div>

              <div className="bg-[#F4EFE4]/94 px-4 py-3 text-base font-bold leading-relaxed text-[#0E1726] [text-shadow:none] sm:text-lg">
                {activeQuestion.question}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeQuestion.options.map((opt, idx) => {
                  const letters = ['A', 'B', 'C', 'D'];
                  const isSel = selectedIdx === idx;
                  const isRight = idx === activeQuestion.correctIndex;
                  let style =
                    'border-white/20 bg-[#27106D]/80 text-slate-100 hover:border-amber-400 hover:bg-[#32148D]/90';
                  if (selectedIdx !== null) {
                    if (isRight) style = 'border-emerald-400 bg-emerald-900/80 text-white';
                    else if (isSel) style = 'border-red-400 bg-red-900/80 text-red-100';
                    else style = 'border-white/10 bg-[#220E5F]/65 text-slate-400';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedIdx !== null}
                      onClick={() => handleAnswer(idx)}
                      className={`flex min-h-[48px] items-center gap-3 border px-3.5 py-2.5 text-left text-base font-semibold transition-colors ${style}`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-amber-400/55 bg-[#1D0C4F]/80 font-mono text-sm font-bold text-amber-300">
                        {letters[idx]}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedIdx !== null && (() => {
                const isRight = selectedIdx === activeQuestion.correctIndex;
                const guidance = !isRight
                  ? buildWrongAnswerGuidance(activeQuestion, culture.level)
                  : null;
                return (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 border px-4 py-3 text-sm ${
                      isRight
                        ? 'border-emerald-400/50 bg-emerald-950/80 text-emerald-100'
                        : 'border-amber-400/50 bg-[#1B1622]/90 text-slate-100'
                    }`}
                  >
                    <div className="flex flex-1 items-start gap-2.5">
                      {isRight ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      )}
                      <div className="space-y-1.5">
                        {isRight ? (
                          <span>
                            <strong>Hebat! Jawaban Benar. </strong>
                            {activeQuestion.explanation}
                          </span>
                        ) : (
                          guidance && (
                            <>
                              <div className="font-bold text-amber-200">
                                {guidance.gentleIntro}
                              </div>
                              <p className="text-slate-100">{guidance.explanation}</p>
                              <div className="border-l-2 border-amber-400/70 bg-amber-950/35 px-3 py-1.5 text-sm text-amber-100">
                                <strong className="text-amber-300">Contoh singkat:</strong>{' '}
                                {guidance.shortExample}
                              </div>
                            </>
                          )
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!isRight && (
                        <button
                          type="button"
                          onClick={() => setTab('tour')}
                          className="jrpg-btn-steel min-h-[44px] px-3.5 py-2 text-sm font-bold"
                        >
                          Tonton Lagi
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={isRight ? onClose : handleTryNextQuestion}
                        className="jrpg-btn-gold min-h-[44px] px-4 py-2 font-display text-sm font-extrabold uppercase"
                      >
                        {isRight ? 'Lanjut Jelajah' : 'Coba Soal Lain'}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
