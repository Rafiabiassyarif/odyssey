import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Lock,
  Shirt,
  Sparkles,
  Star,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import { LEVELS } from '../data/levels';
import { getStageCulture } from '../data/cultureIndonesia';
import { TRADITIONAL_ATTIRE_CATALOG } from '../data/traditionalAttire';
import { CULINARY_BOOK_CATALOG } from '../data/culinaryBook';
import { DishIllustrationSvg } from './DishIllustrationSvg';
import { getNormalizedLearningProgress } from '../utils/learningProgress';
import { getIslandStyle, getStageBadge } from '../utils/stageBadges';
import { soundFx } from '../utils/sound';
import { voiceEngine } from '../utils/voice';

interface PassportModalProps {
  profile: PlayerProfile;
  onClose: () => void;
}

type PassportTab = 'stamps' | 'attires' | 'dishes' | 'greetings';
type StampStatus = 'won' | 'culture' | 'visited' | 'locked';

const STATUS_PILL: Record<StampStatus, { cls: string; label: string }> = {
  won: { cls: 'kid-pill-green', label: 'Lengkap!' },
  culture: { cls: 'kid-pill-sun', label: 'Cap Budaya' },
  visited: { cls: 'kid-pill-sky', label: 'Sudah Mampir' },
  locked: { cls: 'kid-pill-ghost', label: 'Belum' },
};

const EmptyState: React.FC<{ emoji: string; title: string; hint: string }> = ({
  emoji,
  title,
  hint,
}) => (
  <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-8 text-center">
    <div className="kid-stamp h-24 w-24 -rotate-6 bg-[#FFC93C] text-5xl">{emoji}</div>
    <div className="font-display text-xl font-bold text-white">{title}</div>
    <span className="kid-pill kid-pill-sky px-4 py-2 text-sm">{hint}</span>
  </div>
);

export const PassportModal: React.FC<PassportModalProps> = ({ profile, onClose }) => {
  const [tab, setTab] = useState<PassportTab>('stamps');
  const [playingLevel, setPlayingLevel] = useState<number | null>(null);
  const [selectedStamp, setSelectedStamp] = useState<number | null>(null);

  const lp = useMemo(() => getNormalizedLearningProgress(profile), [profile]);
  const triedAttireIds = profile.wardrobeAttires ?? [];
  const cookedDishIds = profile.culinaryBookDishes ?? [];
  const spokenGreetingsList = useMemo(
    () =>
      Object.values(lp.spokenGreetings).sort((a, b) => a.level - b.level),
    [lp.spokenGreetings]
  );

  const triedAttires = useMemo(
    () =>
      Object.values(TRADITIONAL_ATTIRE_CATALOG).filter((a) =>
        triedAttireIds.includes(a.id)
      ),
    [triedAttireIds]
  );
  const cookedDishes = useMemo(
    () =>
      Object.values(CULINARY_BOOK_CATALOG).filter((d) =>
        cookedDishIds.includes(d.id)
      ),
    [cookedDishIds]
  );

  const stampStatus = (level: number): StampStatus => {
    if (profile.completedLevels[level]?.completed) return 'won';
    if (lp.culturalActivityStages.includes(level)) return 'culture';
    if (lp.visitedStages.includes(level)) return 'visited';
    return 'locked';
  };

  const stampedCount = useMemo(
    () =>
      LEVELS.filter(
        (lvl) =>
          lp.visitedStages.includes(lvl.level) ||
          lp.culturalActivityStages.includes(lvl.level) ||
          Boolean(profile.completedLevels[lvl.level]?.completed)
      ).length,
    [lp.culturalActivityStages, lp.visitedStages, profile.completedLevels]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        voiceEngine.stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      voiceEngine.stopSpeaking();
    };
  }, [onClose]);

  const handlePlayGreeting = (entry: (typeof spokenGreetingsList)[number]) => {
    soundFx.click();
    setPlayingLevel(entry.level);
    voiceEngine.enabled = true;
    voiceEngine.speak(`${entry.phrase}. Artinya ${entry.meaning}`, {
      speakerId: entry.guideName,
      role: 'guide',
      gender: entry.guideGender,
      emotion: 'warm',
      audioId: entry.audioId,
      stageLevel: entry.level,
      onEnd: () => setPlayingLevel((cur) => (cur === entry.level ? null : cur)),
    });
  };

  const tabs: { id: PassportTab; icon: React.ReactNode; label: string; count: string }[] = [
    { id: 'stamps', icon: <Award className="h-4 w-4" />, label: 'Cap Daerah', count: `${stampedCount}/20` },
    { id: 'attires', icon: <Shirt className="h-4 w-4" />, label: 'Baju Adat', count: String(triedAttires.length) },
    { id: 'dishes', icon: <Utensils className="h-4 w-4" />, label: 'Makanan', count: String(cookedDishes.length) },
    { id: 'greetings', icon: <Volume2 className="h-4 w-4" />, label: 'Sapaan', count: String(spokenGreetingsList.length) },
  ];

  const selectedLevel = selectedStamp ? LEVELS.find((l) => l.level === selectedStamp) : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A0A49]/78 p-3 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Paspor Nusantara"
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
        <div className="flex items-center justify-between gap-3 border-b border-amber-400/30 bg-[#220E60]/95 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="kid-stamp h-12 w-12 -rotate-6 bg-[#FFC93C] text-2xl" aria-hidden="true">
              🛂
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">
                Paspor Nusantara
              </h2>
              <span className="kid-pill kid-pill-sun mt-1 px-2.5 py-0.5 text-xs">
                Milik {profile.name}
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup Paspor Nusantara"
            onClick={() => {
              soundFx.click();
              voiceEngine.stopSpeaking();
              onClose();
            }}
            className="jrpg-btn-steel flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          className="flex items-center gap-2 overflow-x-auto border-b border-white/10 bg-[#200D5A]/90 px-4 py-2.5 sm:px-6"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                soundFx.click();
                setTab(t.id);
              }}
              className="kid-tab shrink-0 text-sm"
            >
              {t.icon}
              <span>{t.label}</span>
              <span className="kid-count tabular-nums">{t.count}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'stamps' && (
            <>
              {selectedLevel && (
                <div className="kid-card mb-5 flex items-center gap-4 p-4">
                  <div
                    className="kid-stamp h-16 w-16 shrink-0 -rotate-6 text-4xl"
                    style={{ background: getIslandStyle(selectedLevel.regionName).color }}
                  >
                    {getStageBadge(selectedLevel.level, selectedLevel.name).emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-lg font-bold leading-tight">
                      {selectedLevel.name}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="kid-pill kid-pill-sky px-2.5 py-0.5 text-xs">
                        {getStageCulture(selectedLevel.level).tribeName}
                      </span>
                      <span
                        className="kid-pill px-2.5 py-0.5 text-xs"
                        style={{ background: getIslandStyle(selectedLevel.regionName).color }}
                      >
                        {getIslandStyle(selectedLevel.regionName).label}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup detail cap"
                    onClick={() => setSelectedStamp(null)}
                    className="kid-pill kid-pill-berry h-9 w-9 shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {LEVELS.map((lvl) => {
                  const status = stampStatus(lvl.level);
                  const locked = status === 'locked';
                  const badge = getStageBadge(lvl.level, lvl.name);
                  const island = getIslandStyle(lvl.regionName);
                  const stars = profile.completedLevels[lvl.level]?.stars ?? 0;
                  const pill = STATUS_PILL[status];
                  const tilt = lvl.level % 2 === 0 ? 'rotate-6' : '-rotate-6';

                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      aria-label={`Cap ${lvl.level}: ${lvl.name} — ${pill.label}`}
                      aria-pressed={selectedStamp === lvl.level}
                      onClick={() => {
                        soundFx.click();
                        setSelectedStamp((cur) => (cur === lvl.level ? null : lvl.level));
                      }}
                      className={`kid-card flex flex-col items-center gap-2 px-3 pb-3.5 pt-4 text-center ${
                        locked ? 'kid-card-locked' : ''
                      } ${selectedStamp === lvl.level ? 'ring-4 ring-[#FFC93C]' : ''}`}
                    >
                      <span
                        className={`absolute left-2 top-2 grid h-7 min-w-7 place-items-center rounded-full px-1.5 font-display text-xs font-bold tabular-nums ${
                          locked ? 'bg-white/20 text-white' : 'bg-[#1A1240] text-white'
                        }`}
                      >
                        {lvl.level}
                      </span>

                      <div
                        className={`kid-stamp h-16 w-16 text-4xl ${tilt}`}
                        style={{ background: island.color }}
                        aria-hidden="true"
                      >
                        {badge.emoji}
                      </div>

                      {status === 'won' && (
                        <div className="flex gap-0.5" aria-label={`${stars} bintang`}>
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-4 w-4 ${
                                s <= stars
                                  ? 'fill-[#FFC93C] text-[#1A1240]'
                                  : 'fill-slate-200 text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      )}

                      <div className="font-display text-base font-bold leading-tight">
                        {badge.shortName}
                      </div>

                      <span className={`kid-pill ${pill.cls} mt-auto px-3 py-1 text-xs`}>
                        {locked && <Lock className="h-3.5 w-3.5" />}
                        {pill.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'attires' &&
            (triedAttires.length === 0 ? (
              <EmptyState emoji="👘" title="Belum ada baju adat" hint="Coba di Rumah Adat saat menjelajah!" />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {triedAttires.map((attire) => {
                  const isEquipped = profile.customization.traditionalAttire === attire.id;
                  const stageLvl = LEVELS.find((l) => l.level === attire.stageLevel);
                  const island = getIslandStyle(stageLvl?.regionName ?? '');
                  return (
                    <div key={attire.id} className="kid-card flex flex-col items-center gap-2 p-4 text-center">
                      {isEquipped && (
                        <span className="kid-pill kid-pill-green absolute -right-2 -top-3 rotate-6 px-2.5 py-0.5 text-xs">
                          Dipakai
                        </span>
                      )}
                      <div className="kid-stamp h-16 w-16 -rotate-6 text-4xl" style={{ background: island.color }}>
                        👘
                      </div>
                      <div className="font-display text-base font-bold leading-tight">
                        {attire.collectionName}
                      </div>
                      <span className="kid-pill kid-pill-sky mt-auto px-2.5 py-0.5 text-xs">
                        {attire.province}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}

          {tab === 'dishes' &&
            (cookedDishes.length === 0 ? (
              <EmptyState emoji="🍲" title="Belum ada masakan" hint="Masak di Warung Nusantara!" />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {cookedDishes.map((dish) => (
                  <div key={dish.id} className="kid-card flex flex-col items-center gap-2 overflow-hidden p-3 text-center">
                    <DishIllustrationSvg
                      kind={dish.cardIllustrationKind}
                      className="h-28 w-full rounded-2xl border-[3px] border-[#1A1240] bg-[#FFF3D6]"
                    />
                    <div className="font-display text-base font-bold leading-tight">{dish.name}</div>
                    <span className="kid-pill kid-pill-sun mt-auto px-2.5 py-0.5 text-xs">
                      {dish.originRegion}
                    </span>
                  </div>
                ))}
              </div>
            ))}

          {tab === 'greetings' &&
            (spokenGreetingsList.length === 0 ? (
              <EmptyState emoji="👋" title="Belum ada sapaan" hint="Ucapkan sapaan ke pemandu di pulau!" />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {spokenGreetingsList.map((entry) => {
                  const isPlaying = playingLevel === entry.level;
                  return (
                    <div key={entry.level} className="kid-card flex items-center gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <span className="kid-pill kid-pill-sky px-2.5 py-0.5 text-xs">
                          {entry.languageName}
                        </span>
                        <div className="mt-2 font-display text-xl font-bold leading-tight">
                          “{entry.phrase}”
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-white/80">
                          = {entry.meaning}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={isPlaying ? 'Sedang diputar' : `Dengarkan ${entry.phrase}`}
                        onClick={() => handlePlayGreeting(entry)}
                        className={`flex h-14 w-14 shrink-0 items-center justify-center ${
                          isPlaying ? 'jrpg-btn-gold animate-pulse' : 'jrpg-btn-crimson'
                        }`}
                      >
                        <Volume2 className="h-6 w-6" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#200D5A]/95 px-4 py-3 text-sm text-slate-200 sm:px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>Tersimpan otomatis</span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              voiceEngine.stopSpeaking();
              onClose();
            }}
            className="jrpg-btn-gold inline-flex min-h-[44px] items-center px-5 py-2 font-display text-sm font-extrabold"
          >
            Tutup Paspor
          </button>
        </div>
      </div>
    </div>
  );
};
