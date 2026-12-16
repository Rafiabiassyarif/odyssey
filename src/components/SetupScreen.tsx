import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ChevronRight, MapPin, Play, SlidersHorizontal, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type {
  BodyStyle,
  CharacterCustomization,
  GradeLevel,
  PlayerProfile,
  SchoolTier,
  SubjectId,
} from '../types/game';
import { getGradesForTier, getSubjectsForTier } from '../data/curriculum';
import { DEFAULT_CUSTOMIZATION } from '../data/customization';
import { TitleBackdrop3D } from './TitleBackdrop3D';
import { CharacterPreview3D } from './CharacterPreview3D';
import { ConsoleInfoFeed } from './ConsoleInfoFeed';
import {
  getVariantsForTier,
  mapVariantToTier,
  resolveStudentVariant,
  type StudentVariant,
} from '../data/characters';
import {
  getBankSoalRuntimeVersion,
  subscribeBankSoalRuntime,
} from '../utils/bankSoalRuntime';
import { soundFx } from '../utils/sound';
import { getTotalStages } from '../data/stageContent';

interface SetupScreenProps {
  savedProfile: PlayerProfile | null;
  initialMode?: 'title' | 'create';
  muted: boolean;
  onToggleMute: () => void;
  onOpenAudioSettings?: () => void;
  onOpenAudioCredits?: () => void;
  onOpenAdminLogin?: () => void;
  onContinue?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenPassport?: () => void;
  onOpenLearningReport?: () => void;
  onOpenSaveLoad?: () => void;
  onComplete: (data: {
    name: string;
    schoolName: string;
    tier: SchoolTier;
    grade: GradeLevel;
    subject: SubjectId;
    bodyStyle: BodyStyle;
    variant?: StudentVariant;
  }) => void;
}

interface ConsoleMenuItem {
  id: string;
  label: string;
  feedLabel: string;
  feedText: string;
  action: () => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  savedProfile,
  initialMode = 'title',
  muted,
  onToggleMute,
  onOpenAudioSettings,
  onOpenAudioCredits,
  onOpenAdminLogin,
  onContinue,
  onOpenLeaderboard,
  onOpenPassport,
  onOpenLearningReport,
  onOpenSaveLoad,
  onComplete,
}) => {
  const [viewMode, setViewMode] = useState<'title' | 'create'>(initialMode);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [createFeed, setCreateFeed] = useState<{ label?: string; text: string } | null>(null);

  const [name, setName] = useState(savedProfile?.name ?? '');
  const [schoolName, setSchoolName] = useState(savedProfile?.schoolName ?? '');
  const [tier, setTier] = useState<SchoolTier>(savedProfile?.tier ?? 'SD');
  const [grade, setGrade] = useState<GradeLevel>(savedProfile?.grade ?? 4);
  const [subject, setSubject] = useState<SubjectId>(savedProfile?.subject ?? 'matematika');
  const [bodyStyle, setBodyStyle] = useState<BodyStyle>(
    savedProfile?.customization?.bodyStyle ?? DEFAULT_CUSTOMIZATION.bodyStyle
  );
  const [variantId, setVariantId] = useState<string>(() =>
    resolveStudentVariant(savedProfile?.tier ?? 'SD', savedProfile?.customization ?? DEFAULT_CUSTOMIZATION).id
  );
  const [error, setError] = useState<string | null>(null);
  const [bankSoalVersion, setBankSoalVersion] = useState<number>(() => getBankSoalRuntimeVersion());

  // Pintu admin tersembunyi (tanpa tombol): klik judul 5x cepat, Ctrl+Shift+Alt+A, atau alamat #admin
  const secretTapsRef = useRef<number[]>([]);
  const handleSecretTitleTap = useCallback(() => {
    if (!onOpenAdminLogin) return;
    const now = Date.now();
    const taps = [...secretTapsRef.current.filter((t) => now - t < 2500), now];
    secretTapsRef.current = taps;
    if (taps.length >= 5) {
      secretTapsRef.current = [];
      onOpenAdminLogin();
    }
  }, [onOpenAdminLogin]);

  useEffect(() => {
    if (!onOpenAdminLogin) return;
    const openFromHash = () => {
      if (window.location.hash.toLowerCase() === '#admin') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        onOpenAdminLogin();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        onOpenAdminLogin();
      }
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', openFromHash);
      window.removeEventListener('keydown', onKey);
    };
  }, [onOpenAdminLogin]);

  useEffect(() => {
    setViewMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    return subscribeBankSoalRuntime(() => {
      setBankSoalVersion(getBankSoalRuntimeVersion());
    });
  }, []);

  const tierVariants = useMemo(() => getVariantsForTier(tier), [tier]);
  const selectedVariant: StudentVariant =
    tierVariants.find((v) => v.id === variantId) ?? resolveStudentVariant(tier, { bodyStyle });

  const liveCustomization: CharacterCustomization = useMemo(() => {
    const base = savedProfile?.customization ?? DEFAULT_CUSTOMIZATION;
    // On the title screen keep the saved look; while creating, preview the picked variant.
    if (viewMode === 'title' && savedProfile) return base;
    return {
      ...base,
      bodyStyle: selectedVariant.bodyStyle,
      skinTone: selectedVariant.skinTone,
      hairColor: selectedVariant.hairColor,
      accessory: selectedVariant.accessory,
      characterVariant: selectedVariant.id,
    };
  }, [savedProfile, viewMode, selectedVariant]);

  const handleSelectVariant = (v: StudentVariant) => {
    soundFx.click();
    setVariantId(v.id);
    setBodyStyle(v.bodyStyle);
    setCreateFeed({ label: `${v.name} · ${v.origin}`, text: v.tagline });
  };

  const availableSubjects = useMemo(
    () => getSubjectsForTier(tier, { grade }),
    [tier, grade, bankSoalVersion]
  );
  const availableGrades = getGradesForTier(tier);

  useEffect(() => {
    if (availableSubjects.length > 0 && !availableSubjects.some((s) => s.id === subject)) {
      setSubject(availableSubjects[0].id);
    }
  }, [availableSubjects, subject]);

  const openCharacterCreate = useCallback(() => {
    soundFx.click();
    setError(null);
    setCreateFeed(null);
    setViewMode('create');
  }, []);

  const menuItems: ConsoleMenuItem[] = useMemo(() => {
    const items: ConsoleMenuItem[] = [];
    if (savedProfile && onContinue) {
      items.push({
        id: 'continue',
        label: 'Lanjutkan',
        feedLabel: savedProfile.name,
        feedText: `${savedProfile.tier} Kelas ${savedProfile.grade} · Stage ${savedProfile.highestLevelUnlocked}/${getTotalStages()}`,
        action: () => {
          soundFx.victory();
          onContinue();
        },
      });
      items.push({
        id: 'edit',
        label: 'Ubah Kelas & Karakter',
        feedLabel: 'Pengaturan Pelajar',
        feedText: 'Ganti jenjang SD (4–6) / SMP (7–9), mata pelajaran, atau model seragam.',
        action: openCharacterCreate,
      });
    } else {
      items.push({
        id: 'new_game',
        label: 'Petualangan Baru',
        feedLabel: 'Mulai Game',
        feedText: 'Pilih tingkat SD (4–6) atau SMP (7–9) dan mata pelajaran untuk berlayar.',
        action: openCharacterCreate,
      });
    }

    if (savedProfile && onOpenPassport) {
      items.push({
        id: 'passport',
        label: 'Paspor Nusantara',
        feedLabel: 'Paspor Budaya',
        feedText: 'Lihat cap daerah, pakaian adat, makanan khas, dan putar ulang sapaan yang sudah dipelajari.',
        action: () => {
          soundFx.click();
          onOpenPassport();
        },
      });
    }

    if (savedProfile && onOpenLearningReport) {
      items.push({
        id: 'learning_report',
        label: 'Laporan Belajar',
        feedLabel: 'Catatan Belajar Perangkat',
        feedText: 'Lihat topik yang dikuasai, topik yang perlu dilatih, daerah dikunjungi, dan cetak laporan.',
        action: () => {
          soundFx.click();
          onOpenLearningReport();
        },
      });
    }

    if (onOpenSaveLoad) {
      items.push({
        id: 'save_load',
        label: 'Simpan / Muat Progres',
        feedLabel: 'Cadangan File Progres',
        feedText: 'Unduh progres belajarmu ke file atau muat file progres dari perangkat lain.',
        action: () => {
          soundFx.click();
          onOpenSaveLoad();
        },
      });
    }

    if (savedProfile && onOpenLeaderboard) {
      items.push({
        id: 'leaderboard',
        label: 'Papan Peringkat',
        feedLabel: 'Peringkat Global',
        feedText: 'Lihat skor, akurasi, dan peringkat pelajar se-Nusantara.',
        action: () => {
          soundFx.click();
          onOpenLeaderboard();
        },
      });
    }

    items.push({
      id: 'audio',
      label: onOpenAudioSettings ? 'Pengaturan Suara' : `Suara : ${muted ? 'Mati' : 'Aktif'}`,
      feedLabel: 'Volume & Audio',
      feedText: 'Atur volume suara karakter, musik daerah, dan efek suara secara terpisah.',
      action: () => {
        soundFx.click();
        if (onOpenAudioSettings) onOpenAudioSettings();
        else onToggleMute();
      },
    });

    if (onOpenAudioCredits) {
      items.push({
        id: 'audio_credits',
        label: 'Kredit Suara',
        feedLabel: 'Lisensi & Daftar Audio',
        feedText: 'Lihat sumber lisensi audio (LISENSI.csv) dan daftar file suara yang belum tersedia.',
        action: () => {
          soundFx.click();
          onOpenAudioCredits();
        },
      });
    }

    return items;
  }, [
    savedProfile,
    onContinue,
    onOpenPassport,
    onOpenLearningReport,
    onOpenSaveLoad,
    onOpenLeaderboard,
    muted,
    onToggleMute,
    onOpenAudioSettings,
    onOpenAudioCredits,
    openCharacterCreate,
  ]);

  useEffect(() => {
    setSelectedIndex((prev) => Math.min(prev, Math.max(0, menuItems.length - 1)));
  }, [menuItems.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      if (viewMode === 'title') {
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          soundFx.click();
          setSelectedIndex((prev) => (prev + 1) % menuItems.length);
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          soundFx.click();
          setSelectedIndex((prev) => (prev - 1 + menuItems.length) % menuItems.length);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          menuItems[selectedIndex]?.action();
        }
      } else if (viewMode === 'create' && e.key === 'Escape') {
        e.preventDefault();
        soundFx.click();
        setViewMode('title');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, menuItems, selectedIndex]);

  const handleSelectTier = (nextTier: SchoolTier) => {
    soundFx.click();
    setTier(nextTier);
    const mapped = mapVariantToTier(selectedVariant.id, nextTier);
    if (mapped) {
      setVariantId(mapped.id);
      setBodyStyle(mapped.bodyStyle);
    }
    const grades = getGradesForTier(nextTier);
    const nextGrade = grades[0];
    setGrade(nextGrade);
    const subs = getSubjectsForTier(nextTier, { grade: nextGrade });
    if (!subs.some((s) => s.id === subject)) {
      setSubject(subs[0].id);
    }
    setCreateFeed({
      label: nextTier === 'SD' ? 'Tingkat SD' : 'Tingkat SMP',
      text: nextTier === 'SD' ? 'Seragam Putih Merah · Kelas 4, 5, dan 6.' : 'Seragam Putih Biru · Kelas 7, 8, dan 9.',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      soundFx.wrongAnswer();
      setError('Masukkan nama pelajar minimal 2 huruf.');
      return;
    }
    soundFx.victory();
    onComplete({
      name: trimmedName.slice(0, 28),
      schoolName: schoolName.trim().slice(0, 40) || (tier === 'SD' ? 'SD Nusantara' : 'SMP Nusantara'),
      tier,
      grade,
      subject,
      bodyStyle: selectedVariant.bodyStyle,
      variant: selectedVariant,
    });
  };

  const activeTitleItem = menuItems[selectedIndex];
  const selectedSubjectObj = availableSubjects.find((s) => s.id === subject);

  const springPop = { type: 'spring' as const, stiffness: 420, damping: 22 };
  const styleGroups: { id: BodyStyle; label: string }[] = [
    { id: 'putra', label: 'Putra' },
    { id: 'putri', label: 'Putri' },
    { id: 'hijab', label: 'Hijab' },
  ];

  const chipBase =
    'min-h-[44px] rounded-2xl border-[3px] border-[#1A1240] px-3 py-2 text-sm font-extrabold transition-[transform,box-shadow,background-color] duration-150 active:translate-y-[3px] active:shadow-[0_1px_0_#1A1240]';
  const chipIdle = 'bg-[#3A1F99] text-white shadow-[0_4px_0_#1A1240] hover:-translate-y-0.5 hover:bg-[#4A2BB0]';

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#26126E] text-white select-none">
      {/* Persistent Real-Time 3D Animated Game World Background */}
      <TitleBackdrop3D tier={tier} customization={liveCustomization} cameraMode={viewMode} />

      {/* Soft candy scrims keep text readable over WebGL */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-gradient-to-r from-[#2A1580]/85 via-[#2A1580]/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-gradient-to-t from-[#1A0B55]/70 via-transparent to-transparent"
      />

      {/* Floating decorations */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {[
          { l: '6%', t: '14%', c: '#FFC93C', s: 26, d: 0 },
          { l: '42%', t: '8%', c: '#FF4F79', s: 16, d: 0.6 },
          { l: '30%', t: '82%', c: '#4CC9F0', s: 20, d: 1.2 },
          { l: '3%', t: '70%', c: '#3DDC97', s: 14, d: 1.8 },
        ].map((dot, i) => (
          <motion.span
            key={i}
            className="absolute block rounded-full border-[3px] border-[#1A1240]"
            style={{ left: dot.l, top: dot.t, width: dot.s, height: dot.s, background: dot.c }}
            animate={{ y: [0, -12, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: dot.d }}
          />
        ))}
      </div>

      {/* ================= VIEW 1: CHEERFUL TITLE SCREEN ================= */}
      {viewMode === 'title' && (
        <>
          <div className="relative z-20 mx-auto flex min-h-[100dvh] max-w-[1440px] flex-col justify-between px-4 pb-16 pt-6 sm:px-12 sm:pt-8 lg:px-16">
            <div className="flex justify-end gap-2">
              {onOpenAudioSettings && (
                <motion.button
                  type="button"
                  aria-label="Pengaturan Suara"
                  whileHover={{ scale: 1.1, rotate: -6 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    soundFx.click();
                    onOpenAudioSettings();
                  }}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-[#1A1240] bg-white text-[#1A1240] shadow-[0_4px_0_#1A1240]"
                >
                  <SlidersHorizontal className="h-5 w-5" strokeWidth={2.6} />
                </motion.button>
              )}
              <motion.button
                type="button"
                aria-label={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
                whileHover={{ scale: 1.1, rotate: 6 }}
                whileTap={{ scale: 0.9 }}
                onClick={onToggleMute}
                className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-[#1A1240] shadow-[0_4px_0_#1A1240] ${
                  muted ? 'bg-slate-300 text-[#1A1240]' : 'bg-[#FFC93C] text-[#1A1240]'
                }`}
              >
                {muted ? <VolumeX className="h-5 w-5" strokeWidth={2.6} /> : <Volume2 className="h-5 w-5" strokeWidth={2.6} />}
              </motion.button>
            </div>

            <div className="my-auto flex max-w-md flex-col">
              <motion.div
                className="mb-8"
                initial={{ opacity: 0, y: -40, rotate: -6, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, rotate: -2, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              >
                <motion.div
                  className="mb-3 inline-flex items-center gap-1.5 rounded-full border-[3px] border-[#1A1240] bg-[#E0245A] px-3 py-1 font-display text-sm font-bold text-white shadow-[0_4px_0_#1A1240]"
                  animate={{ rotate: [-3, 3, -3] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Sparkles className="h-4 w-4" /> Petualangan Belajar!
                </motion.div>
                <h1
                  onClick={handleSecretTitleTap}
                  className="select-none font-display text-6xl font-bold leading-[0.9] tracking-tight text-[#FFC93C] [-webkit-text-stroke:3px_#1A1240] [paint-order:stroke_fill] console-title-shadow sm:text-7xl lg:text-8xl">
                  ODYSSEY
                </h1>
                <span className="mt-2 inline-block rotate-1 rounded-2xl border-[3px] border-[#1A1240] bg-white px-4 py-1 font-display text-2xl font-bold text-[#5B3FD9] shadow-[0_5px_0_#1A1240] sm:text-3xl">
                  Pelajar Nusantara
                </span>
              </motion.div>

              <nav aria-label="Menu Utama" className="flex flex-col gap-2">
                {menuItems.map((item, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, x: -60 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ ...springPop, delay: 0.15 + idx * 0.06 }}
                      onMouseEnter={() => {
                        if (selectedIndex !== idx) {
                          soundFx.click();
                          setSelectedIndex(idx);
                        }
                      }}
                      onFocus={() => setSelectedIndex(idx)}
                      onClick={item.action}
                      whileTap={{ scale: 0.95 }}
                      className={`console-cmd-item flex min-h-[48px] w-full items-center justify-between px-5 py-2 text-left ${
                        isActive ? 'console-cmd-item-active' : 'text-white hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[3px] border-[#1A1240] text-xs font-black transition-colors ${
                            isActive ? 'bg-white text-[#1A1240]' : 'bg-[#7B5CFF] text-white'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className={`font-display text-lg font-bold tracking-wide sm:text-xl ${isActive ? '[text-shadow:none]' : 'console-title-shadow'}`}>
                          {item.label}
                        </span>
                      </span>
                      <ChevronRight
                        strokeWidth={3}
                        className={`h-5 w-5 shrink-0 transition-all duration-200 ${
                          isActive ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
                        }`}
                      />
                    </motion.button>
                  );
                })}
              </nav>
            </div>

            <div className="h-4" />
          </div>


          <ConsoleInfoFeed
            position="fixed"
            label={activeTitleItem?.feedLabel}
            message={activeTitleItem?.feedText ?? null}
            tone="gold"
            hints={[
              { key: '↑↓', label: 'Pilih' },
              { key: 'Enter', label: 'Konfirmasi' },
            ]}
          />
        </>
      )}

      {/* ================= VIEW 2: CHARACTER & CLASS PICKER ================= */}
      {viewMode === 'create' && (
        <>
          <div className="relative z-20 mx-auto flex min-h-[100dvh] max-w-[1440px] flex-col justify-center px-4 pb-20 pt-6 sm:px-8 lg:px-12">
            <motion.div
              data-setup-panel
              className="w-full max-w-[640px]"
              initial={{ opacity: 0, x: -80, rotate: -2 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="-rotate-1 rounded-2xl border-[3px] border-[#1A1240] bg-[#FFC93C] px-4 py-1.5 font-display text-2xl font-bold text-[#1A1240] shadow-[0_5px_0_#1A1240] sm:text-3xl">
                  {savedProfile ? 'Ubah Kelas & Karakter' : 'Pilih Jagoanmu!'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.click();
                    setViewMode('title');
                  }}
                  className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 text-sm font-bold"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={3} />
                  <span>Kembali</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="jrpg-frame space-y-5 p-4 sm:p-6">
                {/* Compact mobile-only 3D preview (desktop uses the live 3D scene on the right) */}
                <div className="overflow-hidden rounded-2xl border-[3px] border-[#1A1240] bg-gradient-to-b from-[#9FE7FF] to-[#C9B8FF] lg:hidden">
                  <CharacterPreview3D tier={tier} customization={liveCustomization} mode="idle" heightClass="h-48" />
                </div>

                {/* Tier switch */}
                <div className="grid grid-cols-2 gap-3">
                  {(['SD', 'SMP'] as SchoolTier[]).map((t) => {
                    const active = tier === t;
                    return (
                      <motion.button
                        key={t}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onMouseEnter={() =>
                          setCreateFeed(
                            t === 'SD'
                              ? { label: 'SD (4–6)', text: 'Seragam Putih Merah dengan materi kurikulum SD.' }
                              : { label: 'SMP (7–9)', text: 'Seragam Putih Biru dengan materi kurikulum SMP.' }
                          )
                        }
                        onClick={() => handleSelectTier(t)}
                        className={`${chipBase} flex items-center justify-between text-base ${
                          active
                            ? t === 'SD'
                              ? 'bg-[#E0245A] text-white shadow-[0_5px_0_#1A1240]'
                              : 'bg-[#3B82F6] text-white shadow-[0_5px_0_#1A1240]'
                            : chipIdle
                        }`}
                      >
                        <span className="font-display">{t === 'SD' ? 'SD · Kelas 4–6' : 'SMP · Kelas 7–9'}</span>
                        <span
                          className={`h-4 w-8 rounded-full border-2 border-[#1A1240] ${
                            t === 'SD' ? 'bg-gradient-to-r from-white via-white to-red-500' : 'bg-gradient-to-r from-white via-white to-blue-700'
                          }`}
                        />
                      </motion.button>
                    );
                  })}
                </div>

                {/* Character roster */}
                <div>
                  <div className="mb-2 flex items-end justify-between">
                    <span className="font-display text-lg font-bold text-white">Pilih Karakter</span>
                    <span className="rounded-full border-2 border-[#1A1240] bg-[#FFC93C] px-2.5 py-0.5 text-xs font-black text-[#1A1240]">
                      {tierVariants.length} teman siap!
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {styleGroups.map((group) => (
                      <div key={group.id} className="flex items-stretch gap-2">
                        <div className="flex w-14 shrink-0 items-center justify-center rounded-xl border-[3px] border-[#1A1240] bg-[#1A1240]/40 text-[11px] font-black uppercase tracking-wider text-white/90 [writing-mode:vertical-rl] rotate-180">
                          {group.label}
                        </div>
                        <div className="grid flex-1 grid-cols-2 gap-1.5 sm:grid-cols-4">
                          {tierVariants
                            .filter((v) => v.bodyStyle === group.id)
                            .map((v, i) => {
                              const active = v.id === selectedVariant.id;
                              return (
                                <motion.button
                                  key={v.id}
                                  type="button"
                                  layout
                                  initial={{ opacity: 0, scale: 0.6, y: 20 }}
                                  animate={{ opacity: 1, scale: active ? 1.04 : 1, y: active ? -4 : 0, rotate: active ? -1.5 : 0 }}
                                  transition={{ ...springPop, delay: i * 0.04 }}
                                  whileHover={{ y: -6, rotate: i % 2 ? 2 : -2 }}
                                  whileTap={{ scale: 0.92 }}
                                  onMouseEnter={() => setCreateFeed({ label: `${v.name} · ${v.origin}`, text: v.tagline })}
                                  onClick={() => handleSelectVariant(v)}
                                  aria-pressed={active}
                                  className={`relative flex min-h-[60px] flex-col items-start justify-between overflow-hidden rounded-2xl border-[3px] border-[#1A1240] p-1.5 text-left ${active ? 'text-[#1A1240]' : 'text-white'}`}
                                  style={{
                                    background: active ? v.accent : '#3A1F99',
                                    boxShadow: active ? '0 6px 0 #1A1240' : '0 4px 0 #1A1240',
                                  }}
                                >
                                  <span className="flex w-full items-center gap-1.5">
                                    <span
                                      className="h-6 w-6 shrink-0 rounded-full border-2 border-[#1A1240]"
                                      style={{
                                        background: `linear-gradient(180deg, ${v.hairColor} 0 42%, ${v.skinTone} 42% 100%)`,
                                      }}
                                    />
                                    <span className={`truncate font-display text-sm font-bold leading-tight ${active ? 'text-[#1A1240] [text-shadow:none]' : ''}`}>
                                      {v.name}
                                    </span>
                                  </span>
                                  <span className={`mt-1 flex items-center gap-0.5 text-[10px] font-extrabold leading-tight ${active ? 'text-[#1A1240]' : 'text-white/75'}`}>
                                    <MapPin className="h-3 w-3 shrink-0" strokeWidth={3} />
                                    <span className="truncate">{v.origin}</span>
                                  </span>
                                  {active && (
                                    <motion.span
                                      initial={{ scale: 0, rotate: -40 }}
                                      animate={{ scale: 1, rotate: 0 }}
                                      transition={springPop}
                                      className="absolute right-1 top-1 rounded-full border-2 border-[#1A1240] bg-[#FFC93C] px-1.5 text-[9px] font-black text-[#1A1240]"
                                    >
                                      ✓
                                    </motion.span>
                                  )}
                                </motion.button>
                              );
                            })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={selectedVariant.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="mt-3 rounded-2xl border-[3px] border-[#1A1240] bg-[#3A1F99] px-3 py-2 text-sm font-bold text-white shadow-[0_4px_0_#1A1240]"
                    >
                      <span
                        className="mr-1 inline-block rounded-lg border-2 border-[#1A1240] px-1.5 font-display text-[#1A1240]"
                        style={{ background: selectedVariant.accent }}
                      >
                        {selectedVariant.name}
                      </span>{' '}
                      dari {selectedVariant.origin} — {selectedVariant.tagline}.
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Name & School */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="student-name" className="mb-1 block font-display text-sm font-bold text-white">
                      Nama Pelajar
                    </label>
                    <input
                      id="student-name"
                      type="text"
                      value={name}
                      onFocus={() => setCreateFeed({ label: 'Nama', text: 'Tampil di karakter 3D dan papan peringkat global.' })}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Bima Pratama"
                      maxLength={28}
                      className="cartoon-input min-h-[46px] w-full px-3 py-2 text-base"
                    />
                  </div>
                  <div>
                    <label htmlFor="student-school" className="mb-1 block font-display text-sm font-bold text-white">
                      Sekolah (Opsional)
                    </label>
                    <input
                      id="student-school"
                      type="text"
                      value={schoolName}
                      onFocus={() => setCreateFeed({ label: 'Sekolah', text: 'Nama sekolah yang ditampilkan pada papan peringkat.' })}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder={tier === 'SD' ? 'SDN 01 Nusantara' : 'SMPN 05 Cakrawala'}
                      maxLength={40}
                      className="cartoon-input min-h-[46px] w-full px-3 py-2 text-base"
                    />
                  </div>
                </div>

                {/* Grade */}
                <div>
                  <div className="mb-2 font-display text-sm font-bold text-white">Kelas</div>
                  <div className="grid grid-cols-3 gap-2">
                    {availableGrades.map((g) => {
                      const active = grade === g;
                      return (
                        <button
                          key={g}
                          type="button"
                          onMouseEnter={() =>
                            setCreateFeed({ label: `${tier} Kelas ${g}`, text: `Soal disesuaikan untuk tingkat ${tier} Kelas ${g}.` })
                          }
                          onClick={() => {
                            soundFx.click();
                            setGrade(g);
                          }}
                          className={`${chipBase} font-display whitespace-nowrap ${
                            active ? 'bg-[#3DDC97] text-[#1A1240] shadow-[0_5px_0_#1A1240]' : chipIdle
                          }`}
                        >
                          Kelas {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <div className="mb-2 font-display text-sm font-bold text-white">Mata Pelajaran</div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {availableSubjects.map((sub) => {
                      const active = subject === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onMouseEnter={() => setCreateFeed({ label: sub.name, text: sub.description })}
                          onFocus={() => setCreateFeed({ label: sub.name, text: sub.description })}
                          onClick={() => {
                            soundFx.click();
                            setSubject(sub.id);
                            setCreateFeed({ label: sub.name, text: sub.description });
                          }}
                          className={`${chipBase} text-left ${
                            active ? 'bg-[#FFC93C] text-[#1A1240] shadow-[0_5px_0_#1A1240]' : chipIdle
                          }`}
                        >
                          {sub.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <motion.p
                    initial={{ x: -10 }}
                    animate={{ x: [0, -8, 8, -5, 5, 0] }}
                    className="rounded-2xl border-[3px] border-[#1A1240] bg-[#E0245A] px-3 py-2 text-sm font-bold text-white shadow-[0_4px_0_#1A1240]"
                  >
                    {error}
                  </motion.p>
                )}

                <div className="flex justify-end pt-1">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.04 }}
                    animate={{ rotate: [0, -1.5, 1.5, 0] }}
                    transition={{ rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } }}
                    className="jrpg-btn-gold inline-flex min-h-[52px] w-full items-center justify-center gap-2 px-8 py-2.5 text-lg font-bold whitespace-nowrap sm:w-auto"
                  >
                    <Play className="h-5 w-5 fill-current" />
                    <span>{savedProfile ? 'Simpan & Berlayar' : 'Ayo Berlayar!'}</span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>

          <ConsoleInfoFeed
            position="fixed"
            label={createFeed?.label ?? selectedSubjectObj?.name}
            message={createFeed?.text ?? selectedSubjectObj?.description ?? null}
            tone={error ? 'crimson' : 'gold'}
            hints={[
              { key: 'Esc', label: 'Kembali' },
              { key: 'Enter', label: 'Berlayar' },
            ]}
          />
        </>
      )}
    </div>
  );
};
