import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Compass,
  Lock,
  Play,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import {
  GRAND_SAGA,
  STORY_CHAPTERS,
  STAGE_STORIES,
  personalizeLines,
  type StoryDialogueLine,
} from '../data/story';
import { LEVELS } from '../data/levels';
import { getIslandStyle, getStageBadge } from '../utils/stageBadges';
import { StudentAvatar } from './StudentAvatar';
import { soundFx } from '../utils/sound';
import {
  inferGenderFromBodyStyle,
  inferGenderFromName,
  voiceEngine,
  type VoiceGender,
  type VoiceSpeakerRole,
} from '../utils/voice';
import { resolvePlayerAudioId } from '../data/pemeranSuara';
import { DevVoiceSourceBadge } from './DevVoiceSourceBadge';
import { isAdminModeActive } from '../utils/adminRuntime';

interface StoryCutsceneModalProps {
  title: string;
  subtitle?: string;
  lines: StoryDialogueLine[];
  profile: PlayerProfile;
  stageLevel?: number;
  onComplete: () => void;
}

export const StoryCutsceneModal: React.FC<StoryCutsceneModalProps> = ({
  title,
  subtitle,
  lines,
  profile,
  stageLevel,
  onComplete,
}) => {
  const [lineIdx, setLineIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [voiceOn, setVoiceOn] = useState<boolean>(voiceEngine.enabled);
  const blipTickRef = useRef(0);

  const currentLine = lines[lineIdx];
  const fullText = currentLine?.text ?? '';
  const isFinishedTyping = charCount >= fullText.length;

  const resolveLineAudioId = (line?: StoryDialogueLine): string | undefined => {
    if (!line?.audioId) return undefined;
    return line.speakerType === 'hero'
      ? resolvePlayerAudioId(line.audioId, profile.customization.bodyStyle)
      : line.audioId;
  };

  const currentAudioId = resolveLineAudioId(currentLine);
  const effectiveStageLevel = currentLine?.stageLevel ?? stageLevel;

  const speakerVoiceRole: VoiceSpeakerRole =
    currentLine?.speakerType === 'hero'
      ? 'hero'
      : currentLine?.speakerType === 'boss'
      ? 'boss'
      : currentLine?.speakerType === 'mentor'
      ? 'mentor'
      : 'narrator';

  const speakerVoiceGender: VoiceGender =
    currentLine?.speakerType === 'hero'
      ? inferGenderFromBodyStyle(profile.customization.bodyStyle)
      : inferGenderFromName(currentLine?.speaker ?? '');

  useEffect(() => {
    setCharCount(0);
    blipTickRef.current = 0;
  }, [lineIdx, lines]);

  useEffect(() => {
    return () => {
      voiceEngine.stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!currentLine || !voiceOn) return;
    voiceEngine.speak(currentLine.text, {
      speakerId: currentLine.speaker,
      role: speakerVoiceRole,
      gender: speakerVoiceGender,
      emotion: currentLine.speakerType === 'boss' ? 'angry' : currentLine.speakerType === 'hero' ? 'excited' : 'warm',
      audioId: currentAudioId,
      stageLevel: effectiveStageLevel,
    });

    // Prefetch upcoming cutscene line so voice transitions never stall
    const nextLine = lines[lineIdx + 1];
    if (nextLine) {
      const nextRole: VoiceSpeakerRole =
        nextLine.speakerType === 'hero'
          ? 'hero'
          : nextLine.speakerType === 'boss'
          ? 'boss'
          : nextLine.speakerType === 'mentor'
          ? 'mentor'
          : 'narrator';
      const nextGender: VoiceGender =
        nextLine.speakerType === 'hero'
          ? inferGenderFromBodyStyle(profile.customization.bodyStyle)
          : inferGenderFromName(nextLine.speaker);
      voiceEngine.prefetch(nextLine.text, {
        speakerId: nextLine.speaker,
        role: nextRole,
        gender: nextGender,
        emotion: nextLine.speakerType === 'boss' ? 'angry' : nextLine.speakerType === 'hero' ? 'excited' : 'warm',
        audioId: resolveLineAudioId(nextLine),
        stageLevel: nextLine.stageLevel ?? stageLevel,
      });
    }
  }, [currentLine, currentAudioId, effectiveStageLevel, lineIdx, lines, profile.customization.bodyStyle, speakerVoiceRole, speakerVoiceGender, stageLevel, voiceOn]);

  useEffect(() => {
    if (!currentLine) return;
    if (charCount >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setCharCount((c) => Math.min(fullText.length, c + 2));
      blipTickRef.current += 1;
      if (blipTickRef.current % 4 === 1) {
        soundFx.voiceBlip(speakerVoiceRole, speakerVoiceGender);
      }
    }, 18);
    return () => window.clearTimeout(timer);
  }, [charCount, fullText, currentLine, speakerVoiceRole, speakerVoiceGender]);

  const handleAdvance = () => {
    if (!isFinishedTyping) {
      setCharCount(fullText.length);
      return;
    }
    if (lineIdx + 1 < lines.length) {
      setLineIdx((i) => i + 1);
    } else {
      voiceEngine.stopSpeaking();
      onComplete();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!currentLine) return null;

  const accentBorder =
    currentLine.speakerType === 'boss'
      ? 'border-red-400/60'
      : currentLine.speakerType === 'hero'
      ? 'border-sky-400/60'
      : currentLine.speakerType === 'mentor'
      ? 'border-amber-400/60'
      : 'border-indigo-400/55';

  const speakerTextColor =
    currentLine.speakerType === 'boss'
      ? 'text-red-300'
      : currentLine.speakerType === 'hero'
      ? 'text-sky-300'
      : currentLine.speakerType === 'mentor'
      ? 'text-amber-300'
      : 'text-indigo-200';

  const adminStripActive = isAdminModeActive();

  return (
    <div
      className={`fixed inset-x-0 bottom-0 ${
        adminStripActive ? 'top-[44px]' : 'top-0'
      } z-50 flex flex-col justify-end overflow-y-auto bg-slate-950/55 p-3 sm:p-6`}
      onClick={handleAdvance}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Top minimal chapter header */}
      <div className="pointer-events-none mx-auto mb-auto mt-2 flex w-full max-w-4xl flex-wrap items-center justify-between gap-2">
        <div className="rounded-lg border border-white/15 bg-slate-950/75 px-3.5 py-2">
          <div className="font-display text-sm font-bold tracking-wider text-amber-300 uppercase">{title}</div>
          {subtitle && <div className="text-sm text-slate-300">{subtitle}</div>}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onComplete();
          }}
          className="pointer-events-auto inline-flex min-h-[44px] items-center rounded-lg border border-white/20 bg-slate-950/80 px-4 py-2 text-sm font-bold tracking-wide text-slate-200 transition hover:border-amber-400/60 hover:text-white"
        >
          Lewati · ESC
        </button>
      </div>

      {/* Console JRPG Dialogue Frame */}
      <div
        className={`mx-auto w-full max-w-4xl rounded-xl border ${accentBorder} bg-slate-950/90 p-4 shadow-2xl sm:p-5`}
        onClick={(e) => {
          e.stopPropagation();
          handleAdvance();
        }}
      >
        <div className="flex items-start gap-4">
          {/* Portrait Frame */}
          <div className="hidden shrink-0 overflow-hidden rounded-lg border border-white/20 bg-slate-900 sm:block">
            {currentLine.speakerType === 'hero' ? (
              <StudentAvatar
                tier={profile.tier}
                customization={profile.customization}
                pose="idle"
                size={84}
              />
            ) : (
              <div className="flex h-[84px] w-[84px] items-center justify-center bg-gradient-to-b from-slate-800 to-slate-950">
                {currentLine.speakerType === 'boss' ? (
                  <ShieldAlert className="h-9 w-9 text-red-400" />
                ) : currentLine.speakerType === 'mentor' ? (
                  <Compass className="h-9 w-9 text-amber-300" />
                ) : (
                  <ScrollText className="h-9 w-9 text-indigo-300" />
                )}
              </div>
            )}
          </div>

          {/* Text Column */}
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className={`font-display text-base font-bold tracking-wide ${speakerTextColor}`}>
                  {currentLine.speaker}
                </span>
                <span className="text-sm text-slate-400">· {currentLine.role}</span>
                <DevVoiceSourceBadge />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    voiceEngine.enabled = true;
                    setVoiceOn(true);
                    voiceEngine.speak(currentLine.text, {
                      speakerId: currentLine.speaker,
                      role: speakerVoiceRole,
                      gender: speakerVoiceGender,
                      emotion: currentLine.speakerType === 'boss' ? 'angry' : 'warm',
                      audioId: currentAudioId,
                      stageLevel: effectiveStageLevel,
                    });
                  }}
                  title="Putar ulang suara"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/80 px-3 py-2 font-mono text-sm font-bold text-slate-200 transition hover:border-amber-400/60 hover:text-amber-200"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="hidden sm:inline">Dengar</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = !voiceOn;
                    // Toggle ini hanya untuk modal ini; jangan matikan voiceEngine global (bisa membisukan seluruh game).
                    voiceEngine.stopSpeaking();
                    setVoiceOn(next);
                    if (!next) voiceEngine.stopSpeaking();
                    else
                      voiceEngine.speak(currentLine.text, {
                        speakerId: currentLine.speaker,
                        role: speakerVoiceRole,
                        gender: speakerVoiceGender,
                        emotion: 'warm',
                        audioId: currentAudioId,
                        stageLevel: effectiveStageLevel,
                      });
                  }}
                  title={voiceOn ? 'Matikan suara dialog' : 'Nyalakan suara dialog'}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-sm font-bold transition ${
                    voiceOn
                      ? 'border-sky-400/50 bg-sky-950/60 text-sky-200'
                      : 'border-white/15 bg-slate-900/80 text-slate-400'
                  }`}
                >
                  {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  <span>{voiceOn ? 'Suara ON' : 'OFF'}</span>
                </button>
                <span className="font-mono text-sm font-semibold tracking-wider text-slate-400 tabular-nums">
                  {lineIdx + 1} / {lines.length}
                </span>
              </div>
            </div>

            <p className="min-h-[3.5rem] text-base leading-relaxed text-slate-100 sm:text-lg">
              {fullText.slice(0, charCount)}
              {!isFinishedTyping && <span className="ml-0.5 inline-block h-4 w-1.5 bg-amber-300 align-middle" />}
            </p>

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-sm text-slate-400">
              <span>Klik atau tekan Spasi / Enter</span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                {lineIdx + 1 < lines.length ? 'Lanjut' : 'Mulai'}
                <ChevronRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CHAPTER_LOOKS = [
  { emoji: '🧭', color: '#4CC9F0' },
  { emoji: '📜', color: '#FF6B98' },
  { emoji: '⚙️', color: '#34D399' },
  { emoji: '👑', color: '#FFC93C' },
];

interface StoryCodexModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onReplayCutscene: (title: string, subtitle: string, lines: StoryDialogueLine[]) => void;
}

export const StoryCodexModal: React.FC<StoryCodexModalProps> = ({
  profile,
  onClose,
  onReplayCutscene,
}) => {
  const [tab, setTab] = useState<'saga' | 'chronicles'>('saga');
  const [selectedArcIdx, setSelectedArcIdx] = useState(0);
  const [showSaga, setShowSaga] = useState(false);
  const [openEpilogue, setOpenEpilogue] = useState<number | null>(null);

  const collectedRelics = STORY_CHAPTERS.filter(
    (ch) => Boolean(profile.completedLevels[ch.clearLevel]?.completed)
  ).length;

  const activeChapter = STORY_CHAPTERS[selectedArcIdx] ?? STORY_CHAPTERS[0];
  const arcLevels = LEVELS.filter((lvl) => lvl.arcId === activeChapter.arcId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0A49]/78 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Jurnal Cerita Nusantara"
    >
      <div className="jrpg-frame flex max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl flex-col overflow-hidden text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-400/30 bg-[#220E60]/95 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="kid-stamp h-12 w-12 -rotate-6 bg-[#FFC93C] text-2xl" aria-hidden="true">
              📖
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">
                Jurnal Cerita
              </h2>
              <span className="kid-pill kid-pill-sun mt-1 px-2.5 py-0.5 text-xs">
                {collectedRelics}/4 Cakra Ilmu
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="jrpg-btn-steel flex h-11 w-11 shrink-0 items-center justify-center"
            aria-label="Tutup Jurnal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div role="tablist" className="flex gap-2 overflow-x-auto border-b border-white/10 bg-[#200D5A]/90 px-4 py-2.5 sm:px-5">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'saga'}
            onClick={() => setTab('saga')}
            className="kid-tab shrink-0 text-sm"
          >
            <Sparkles className="h-4 w-4" />
            4 Cakra Ilmu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'chronicles'}
            onClick={() => setTab('chronicles')}
            className="kid-tab shrink-0 text-sm"
          >
            <Compass className="h-4 w-4" />
            20 Pulau
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'saga' ? (
            <div className="space-y-5">
              {/* Grand Saga */}
              <div className="kid-card flex items-start gap-3 p-4">
                <div className="kid-stamp h-12 w-12 shrink-0 rotate-6 bg-[#B79CFF] text-2xl" aria-hidden="true">
                  ✨
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-lg font-bold leading-tight">{GRAND_SAGA.title}</div>
                  <p className="mt-1 text-sm font-semibold leading-relaxed text-white/80">
                    {showSaga ? GRAND_SAGA.overview : GRAND_SAGA.tagline}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowSaga((v) => !v)}
                    className="kid-pill kid-pill-sky mt-2 px-3 py-1 text-xs"
                  >
                    <ScrollText className="h-3.5 w-3.5" />
                    {showSaga ? 'Ringkas' : 'Baca Cerita'}
                  </button>
                </div>
              </div>

              {/* 4 Chapters & Relics */}
              <div className="grid gap-4 sm:grid-cols-2">
                {STORY_CHAPTERS.map((ch, idx) => {
                  const unlocked = profile.highestLevelUnlocked >= ch.unlockLevel;
                  const relicOwned = Boolean(profile.completedLevels[ch.clearLevel]?.completed);
                  const look = CHAPTER_LOOKS[idx % CHAPTER_LOOKS.length];

                  return (
                    <div
                      key={ch.arcId}
                      className={`kid-card flex flex-col items-center gap-2 p-4 text-center ${
                        unlocked ? '' : 'kid-card-locked'
                      }`}
                    >
                      <span
                        className={`kid-pill absolute -top-3 left-4 -rotate-3 px-2.5 py-0.5 text-xs ${
                          unlocked ? 'kid-pill-sun' : 'kid-pill-ghost bg-[#2A1470]'
                        }`}
                      >
                        {ch.chapterCode}
                      </span>
                      <div
                        className={`kid-stamp h-16 w-16 text-4xl ${idx % 2 ? 'rotate-6' : '-rotate-6'}`}
                        style={{ background: look.color }}
                        aria-hidden="true"
                      >
                        {look.emoji}
                      </div>
                      <div className="font-display text-lg font-bold leading-tight">{ch.relicName}</div>
                      <div className={`text-sm font-semibold ${'text-white/80'}`}>
                        {ch.subtitle}
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-center gap-2 pt-1">
                        {relicOwned && (
                          <span className="kid-pill kid-pill-green px-3 py-1 text-xs">
                            <Sparkles className="h-3.5 w-3.5" />
                            Terkumpul!
                          </span>
                        )}
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() =>
                              onReplayCutscene(
                                `${ch.chapterCode}: ${ch.title}`,
                                ch.subtitle,
                                personalizeLines(ch.prologueLines, profile.name)
                              )
                            }
                            className="jrpg-btn-gold inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 text-sm font-bold"
                          >
                            <Play className="h-4 w-4 fill-current" />
                            Tonton Cerita
                          </button>
                        ) : (
                          <span className="kid-pill kid-pill-ghost px-3 py-1.5 text-sm">
                            <Lock className="h-4 w-4" />
                            Buka di Stage {ch.unlockLevel}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Chapter selector */}
              <div className="flex flex-wrap gap-2">
                {STORY_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.arcId}
                    type="button"
                    aria-pressed={selectedArcIdx === idx}
                    onClick={() => {
                      setSelectedArcIdx(idx);
                      setOpenEpilogue(null);
                    }}
                    className="kid-tab text-sm"
                  >
                    <span aria-hidden="true">{CHAPTER_LOOKS[idx % CHAPTER_LOOKS.length].emoji}</span>
                    {ch.chapterCode}
                  </button>
                ))}
              </div>

              {/* Stage cards for selected chapter */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {arcLevels.map((lvl) => {
                  const story = STAGE_STORIES[lvl.level];
                  const unlocked = lvl.level <= profile.highestLevelUnlocked;
                  const completed = Boolean(profile.completedLevels[lvl.level]?.completed);
                  const badge = getStageBadge(lvl.level, lvl.name);

                  return (
                    <div
                      key={lvl.level}
                      className={`kid-card flex flex-col items-center gap-2 px-3 pb-3.5 pt-4 text-center ${
                        unlocked ? '' : 'kid-card-locked'
                      }`}
                    >
                      <span
                        className={`absolute left-2 top-2 grid h-7 min-w-7 place-items-center rounded-full px-1.5 font-display text-xs font-bold tabular-nums ${
                          unlocked ? 'bg-[#1A1240] text-white' : 'bg-white/20 text-white'
                        }`}
                      >
                        {lvl.level}
                      </span>
                      {completed && (
                        <span className="kid-pill kid-pill-green absolute -right-2 -top-3 rotate-6 px-2 py-0.5 text-xs">
                          Menang!
                        </span>
                      )}
                      <div
                        className={`kid-stamp h-16 w-16 text-4xl ${lvl.level % 2 ? '-rotate-6' : 'rotate-6'}`}
                        style={{ background: getIslandStyle(lvl.regionName).color }}
                        aria-hidden="true"
                      >
                        {badge.emoji}
                      </div>
                      <div className="font-display text-base font-bold leading-tight">{badge.shortName}</div>
                      <span
                        className={`kid-pill px-2.5 py-0.5 text-xs ${unlocked ? 'kid-pill-berry' : 'kid-pill-ghost'}`}
                        title={`Bos: ${lvl.bossName}`}
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Bos
                      </span>

                      {openEpilogue === lvl.level && story && (
                        <p className="rounded-xl bg-white/10 p-2 text-xs font-semibold leading-relaxed text-white">
                          {story.victoryEpilogue}
                        </p>
                      )}

                      <div className="mt-auto flex flex-wrap justify-center gap-1.5 pt-1">
                        {unlocked && story ? (
                          <>
                            <button
                              type="button"
                              aria-label={`Putar cerita ${lvl.name}`}
                              onClick={() =>
                                onReplayCutscene(
                                  `Lv.${lvl.level} · ${story.episodeTitle}`,
                                  lvl.name,
                                  personalizeLines(story.briefingLines, profile.name)
                                )
                              }
                              className="jrpg-btn-gold inline-flex min-h-[40px] items-center gap-1 px-3.5 py-1.5 text-sm font-bold"
                            >
                              <Play className="h-4 w-4 fill-current" />
                              Putar
                            </button>
                            {completed && (
                              <button
                                type="button"
                                aria-label="Lihat epilog"
                                aria-expanded={openEpilogue === lvl.level}
                                onClick={() => setOpenEpilogue((cur) => (cur === lvl.level ? null : lvl.level))}
                                className="kid-pill kid-pill-sky h-10 w-10"
                              >
                                <ScrollText className="h-4 w-4" />
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="kid-pill kid-pill-ghost px-3 py-1 text-xs">
                            <Lock className="h-3.5 w-3.5" />
                            Terkunci
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
