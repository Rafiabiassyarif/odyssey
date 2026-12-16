import React, { useEffect, useMemo } from 'react';
import { BookOpen, CheckCircle2, Compass, Printer, Target, X } from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import { getSubjectById } from '../data/curriculum';
import { getIslandStyle, getStageBadge } from '../utils/stageBadges';
import { LEVELS } from '../data/levels';
import { getStageCulture } from '../data/cultureIndonesia';
import { getNormalizedLearningProgress, summarizeLearningReport } from '../utils/learningProgress';
import { soundFx } from '../utils/sound';
import { getTotalStages } from '../data/stageContent';

interface LearningReportModalProps {
  profile: PlayerProfile;
  onClose: () => void;
}

export const LearningReportModal: React.FC<LearningReportModalProps> = ({ profile, onClose }) => {
  const subjectInfo = getSubjectById(profile.subject);
  const report = useMemo(() => summarizeLearningReport(profile), [profile]);
  const lp = useMemo(() => getNormalizedLearningProgress(profile), [profile]);

  const totalStars = useMemo(
    () => Object.values(profile.completedLevels).reduce((sum, item) => sum + item.stars, 0),
    [profile.completedLevels]
  );
  const completedStagesCount = useMemo(
    () => Object.values(profile.completedLevels).filter((item) => item.completed).length,
    [profile.completedLevels]
  );
  const accuracyPct =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handlePrint = () => {
    soundFx.click();
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A0A49]/80 p-3 sm:items-center sm:p-5 print:static print:block print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="Laporan Belajar"
      onClick={onClose}
    >
      <div
        className="printable-learning-report jrpg-frame flex max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl flex-col overflow-hidden text-slate-100 shadow-2xl print:max-h-none print:w-full print:max-w-none print:overflow-visible print:bg-white print:text-slate-900 print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber-400/30 bg-[#220E60]/95 px-4 py-3.5 sm:px-6 print:border-slate-300 print:bg-white print:px-0">
          <div>
            <div className="font-mono text-sm font-bold uppercase tracking-[0.14em] text-amber-300 print:text-slate-700">
              Catatan Belajar Perangkat · Odyssey Pelajar Nusantara
            </div>
            <h2 className="mt-0.5 font-display text-xl font-extrabold text-white sm:text-2xl print:text-slate-950">
              Laporan Belajar: {profile.name}
            </h2>
            <p className="mt-0.5 text-sm text-slate-300 print:text-slate-700">
              {profile.schoolName} · {profile.tier} Kelas {profile.grade} · {subjectInfo.name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handlePrint}
              className="jrpg-btn-gold inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 font-display text-sm font-extrabold"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak Laporan</span>
            </button>
            <button
              type="button"
              aria-label="Tutup Laporan Belajar"
              onClick={() => {
                soundFx.click();
                onClose();
              }}
              className="jrpg-btn-steel flex h-11 w-11 shrink-0 items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6 print:overflow-visible print:px-0 print:py-4">
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="kid-card flex items-center gap-3 p-3.5 print:shadow-none">
              <div className="kid-stamp h-12 w-12 shrink-0 -rotate-6 text-2xl print:hidden" style={{ background: '#34D399' }} aria-hidden="true">🎯</div>
              <div className="min-w-0">
                <div className="font-display text-2xl font-bold leading-none tabular-nums text-white print:text-[#1A1240]">
                  {accuracyPct}%
                </div>
                <div className="mt-1 text-sm font-bold text-white/80 print:text-[#1A1240]">Akurasi</div>
                <div className="text-xs font-semibold text-white/65 print:text-[#1A1240]">{profile.totalCorrect}/{profile.totalAnswered} benar</div>
              </div>
            </div>
            <div className="kid-card flex items-center gap-3 p-3.5 print:shadow-none">
              <div className="kid-stamp h-12 w-12 shrink-0 -rotate-6 text-2xl print:hidden" style={{ background: '#FFC93C' }} aria-hidden="true">🏁</div>
              <div className="min-w-0">
                <div className="font-display text-2xl font-bold leading-none tabular-nums text-white print:text-[#1A1240]">
                  {completedStagesCount}/{getTotalStages()}
                </div>
                <div className="mt-1 text-sm font-bold text-white/80 print:text-[#1A1240]">Stage Selesai</div>
                <div className="text-xs font-semibold text-white/65 print:text-[#1A1240]">{totalStars} ⭐</div>
              </div>
            </div>
            <div className="kid-card flex items-center gap-3 p-3.5 print:shadow-none">
              <div className="kid-stamp h-12 w-12 shrink-0 -rotate-6 text-2xl print:hidden" style={{ background: '#7DD8F5' }} aria-hidden="true">🧠</div>
              <div className="min-w-0">
                <div className="font-display text-2xl font-bold leading-none tabular-nums text-white print:text-[#1A1240]">
                  {report.masteredTopics.length}
                </div>
                <div className="mt-1 text-sm font-bold text-white/80 print:text-[#1A1240]">Topik Jago</div>
                <div className="text-xs font-semibold text-white/65 print:text-[#1A1240]">{report.practiceTopics.length} perlu latihan</div>
              </div>
            </div>
            <div className="kid-card flex items-center gap-3 p-3.5 print:shadow-none">
              <div className="kid-stamp h-12 w-12 shrink-0 -rotate-6 text-2xl print:hidden" style={{ background: '#FF8A3D' }} aria-hidden="true">🔁</div>
              <div className="min-w-0">
                <div className="font-display text-2xl font-bold leading-none tabular-nums text-white print:text-[#1A1240]">
                  {report.wrongQueueCount}
                </div>
                <div className="mt-1 text-sm font-bold text-white/80 print:text-[#1A1240]">Latih Ulang</div>
                <div className="text-xs font-semibold text-white/65 print:text-[#1A1240]">soal</div>
              </div>
            </div>
          </div>

          {/* 1. Topik yang Dikuasai & Perlu Dilatih */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section className="border border-emerald-400/35 bg-[#230E63]/85 p-4 print:border-slate-300 print:bg-white">
              <div className="flex items-center gap-2 text-emerald-300 print:text-emerald-800">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <h3 className="font-display text-lg font-extrabold">Topik yang Dikuasai</h3>
              </div>
              {report.masteredTopics.length === 0 ? (
                <p className="mt-3 text-sm text-slate-300 print:text-slate-700">
                  Belum ada. Ayo jawab soal di pulau! 💪
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {report.masteredTopics.map((item) => {
                    const pct = Math.round((item.correct / item.attempts) * 100);
                    return (
                      <li
                        key={item.topic}
                        className="flex items-center justify-between gap-2 border border-white/10 bg-[#1F0D58]/80 px-3 py-2 text-sm print:border-slate-200 print:bg-slate-50"
                      >
                        <span className="font-semibold text-white print:text-slate-900">
                          {item.topic}
                        </span>
                        <span className="shrink-0 font-mono font-bold text-emerald-300 print:text-emerald-800">
                          {item.correct}/{item.attempts} ({pct}%)
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="border border-amber-400/35 bg-[#2C1B5F]/85 p-4 print:border-slate-300 print:bg-white">
              <div className="flex items-center gap-2 text-amber-300 print:text-amber-800">
                <Target className="h-5 w-5 shrink-0" />
                <h3 className="font-display text-lg font-extrabold">Topik yang Perlu Dilatih</h3>
              </div>
              {report.practiceTopics.length === 0 ? (
                <p className="mt-3 text-sm text-slate-300 print:text-slate-700">
                  {report.masteredTopics.length > 0
                    ? 'Hebat! Semua topik sudah jago! 🎉'
                    : 'Belum ada. Lawan Bos untuk mulai! ⚔️'}
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {report.practiceTopics.map((item) => {
                    const pct = Math.round((item.correct / item.attempts) * 100);
                    return (
                      <li
                        key={item.topic}
                        className="flex items-center justify-between gap-2 border border-white/10 bg-[#220F5B]/80 px-3 py-2 text-sm print:border-slate-200 print:bg-slate-50"
                      >
                        <span className="font-semibold text-white print:text-slate-900">
                          {item.topic}
                        </span>
                        <span className="shrink-0 font-mono font-bold text-amber-300 print:text-amber-800">
                          {item.correct}/{item.attempts} ({pct}%)
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* 2. Daerah yang Sudah Dikunjungi */}
          <section className="border border-sky-400/35 bg-[#240E64]/85 p-4 print:border-slate-300 print:bg-white">
            <div className="flex items-center gap-2 text-sky-300 print:text-sky-900">
              <Compass className="h-5 w-5 shrink-0" />
              <h3 className="font-display text-lg font-extrabold">
                Daerah Dikunjungi ({report.visitedStages.length}/{getTotalStages()})
              </h3>
            </div>
            {report.visitedStages.length === 0 ? (
              <p className="mt-3 text-sm text-slate-300 print:text-slate-700">
                Belum ada. Mulai dari Stage 1 di peta! 🗺️
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                {report.visitedStages.map((stageNum) => {
                  const lvl = LEVELS.find((l) => l.level === stageNum);
                  if (!lvl) return null;
                  const badge = getStageBadge(stageNum, lvl.name);
                  const prog = profile.completedLevels[stageNum];
                  const cultDone = lp.culturalActivityStages.includes(stageNum);
                  return (
                    <div
                      key={stageNum}
                      title={`${lvl.name} · ${getStageCulture(stageNum).tribeName}`}
                      className="kid-card flex flex-col items-center gap-1.5 px-2 py-3 text-center print:shadow-none"
                    >
                      <div
                        className="kid-stamp h-11 w-11 -rotate-6 text-2xl print:hidden"
                        style={{ background: getIslandStyle(lvl.regionName).color }}
                        aria-hidden="true"
                      >
                        {badge.emoji}
                      </div>
                      <div className="font-display text-sm font-bold leading-tight text-white print:text-[#1A1240]">
                        {stageNum}. {badge.shortName}
                      </div>
                      <span
                        className={`kid-pill px-2 py-0.5 text-xs ${
                          prog?.completed ? 'kid-pill-green' : cultDone ? 'kid-pill-sun' : 'kid-pill-sky'
                        }`}
                      >
                        {prog?.completed ? `${'⭐'.repeat(prog.stars)}` : cultDone ? 'Budaya ✓' : 'Mampir'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#200D5A]/95 px-4 py-3 text-sm text-slate-300 sm:px-6 print:border-slate-300 print:bg-white print:text-slate-700">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-300 print:text-slate-700" />
            <span>Tersimpan di perangkat ini</span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              onClose();
            }}
            className="jrpg-btn-steel inline-flex min-h-[44px] items-center px-5 py-2 text-sm font-bold print:hidden"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
