import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Map as MapIcon,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Sliders,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { getAllCurriculumQuestions, getSubjectById } from '../data/curriculum';
import { buildRadarIslandPolygon } from '../data/islandCoastMath';
import { LEVELS, getLevelByNumber } from '../data/levels';
import {
  DEFAULT_CHEST_METADATA,
  ISLAND_FIXED_LANDMARKS,
  MAX_CHESTS_PER_STAGE,
  MAX_DIFFICULTY_TAHAP,
  MAX_MOBS_PER_STAGE,
  buildDifficultyProjectionRows,
  computeDifficultyModifiers,
  computeIslandSpawnLayout,
  computeRequiredQuestionsByDifficulty,
  createDefaultAllStagesIslandConfig,
  createDefaultStageIslandConfig,
  createPresetStageIslandConfig,
  isStageIslandConfigDefault,
  sanitizePengaturanPulauMap,
  type ChestItemConfig,
  type IslandPresetId,
  type StageIslandConfig,
} from '../data/pengaturanPulau';
import { getBiomeMobRoster } from '../three/buildMob3D';
import type { PlayerProfile } from '../types/game';
import type { BankSoalItem } from '../data/bankSoalValidation';
import type { AdminToastInput } from './AdminDashboard';
import {
  AdminBulkActionBar,
  AdminBulkReasonModal,
  BULK_UNDO_DURATION_MS,
  buildBulkExampleLines,
  type BulkSkippedEntry,
} from './AdminBulkUi';
import {
  ADMIN_FOCUS_RING,
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminButton,
  AdminCard,
  AdminConfirmDialog,
  AdminSliderWithInput,
  AdminStatusLabel,
  AdminStepper,
} from './AdminUi';
import { clearIslandDraftsInSession } from './AdminSessionDrafts';
import { getTotalStages } from '../data/stageContent';

type IslandCopyPart = 'semuanya' | 'musuh' | 'kesulitan' | 'peti';
type IslandBulkAction = 'terapkan_stage_ini' | 'terapkan_preset' | 'kembalikan_bawaan';

function mergeStageConfigPart(
  target: StageIslandConfig,
  source: StageIslandConfig,
  part: IslandCopyPart
): StageIslandConfig {
  const safeMobs = Math.min(MAX_MOBS_PER_STAGE, Math.max(0, Math.round(source.jumlahMusuh)));
  if (part === 'musuh') {
    return {
      ...target,
      jumlahMusuh: safeMobs,
      tingkatAwal: source.tingkatAwal,
      pengaliKoinMusuh: source.pengaliKoinMusuh,
      peti: target.peti.map((c) => ({ ...c })),
    };
  }
  if (part === 'kesulitan') {
    return {
      ...target,
      makinSulitAktif: source.makinSulitAktif,
      naikSetiapMusuh: source.naikSetiapMusuh,
      musuhKuatTahapTerakhir: source.musuhKuatTahapTerakhir,
      bonusHpBosPerTahap: source.bonusHpBosPerTahap,
      peti: target.peti.map((c) => ({ ...c })),
    };
  }
  if (part === 'peti') {
    return {
      ...target,
      jumlahPeti: source.jumlahPeti,
      peti: source.peti.map((c) => ({ ...c })),
    };
  }
  return {
    ...source,
    stage: target.stage,
    jumlahMusuh: safeMobs,
    peti: source.peti.map((c) => ({ ...c })),
  };
}

interface PengaturanPulauTabProps {
  adminProfile: PlayerProfile;
  draftStages: Record<number, StageIslandConfig> | null;
  onChangeDraftStages: (next: Record<number, StageIslandConfig>) => void;
  selectedStage: number;
  onSelectStage: (stage: number) => void;
  onTestDraftStage: (stage: number, config: StageIslandConfig) => void;
  onDirtyStagesChange?: (stages: number[]) => void;
  onPushToast?: (toast: AdminToastInput) => void;
  onAuthExpired: () => void;
}

function cloneStagesMap(
  src: Record<number, StageIslandConfig>
): Record<number, StageIslandConfig> {
  const out: Record<number, StageIslandConfig> = {};
  for (let s = 1; s <= getTotalStages(); s++) {
    const item = src[s] ?? createDefaultStageIslandConfig(s);
    out[s] = {
      ...item,
      peti: item.peti.map((c) => ({ ...c })),
    };
  }
  return out;
}

function isStageEqual(a: StageIslandConfig, b: StageIslandConfig): boolean {
  if (
    a.stage !== b.stage ||
    a.jumlahPeti !== b.jumlahPeti ||
    Math.abs(a.pengaliKoinMusuh - b.pengaliKoinMusuh) > 0.001 ||
    a.jumlahMusuh !== b.jumlahMusuh ||
    a.tingkatAwal !== b.tingkatAwal ||
    a.makinSulitAktif !== b.makinSulitAktif ||
    a.naikSetiapMusuh !== b.naikSetiapMusuh ||
    a.musuhKuatTahapTerakhir !== b.musuhKuatTahapTerakhir ||
    a.bonusHpBosPerTahap !== b.bonusHpBosPerTahap
  ) {
    return false;
  }
  for (let i = 0; i < MAX_CHESTS_PER_STAGE; i++) {
    const ca = a.peti[i];
    const cb = b.peti[i];
    if (
      !ca ||
      !cb ||
      ca.coins !== cb.coins ||
      ca.hpPotion !== cb.hpPotion ||
      ca.spElixir !== cb.spElixir ||
      ca.atkBuff !== cb.atkBuff
    ) {
      return false;
    }
  }
  return true;
}

export const PengaturanPulauTab: React.FC<PengaturanPulauTabProps> = ({
  adminProfile,
  draftStages,
  onChangeDraftStages,
  selectedStage,
  onSelectStage,
  onTestDraftStage,
  onDirtyStagesChange,
  onPushToast,
  onAuthExpired,
}) => {
  const [savedStages, setSavedStages] = useState<Record<number, StageIslandConfig>>(() =>
    createDefaultAllStagesIslandConfig()
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatedAt, setUpdatedAt] = useState('');
  const [confirmReloadOpen, setConfirmReloadOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [confirmResetStageOpen, setConfirmResetStageOpen] = useState(false);

  // Bank Soal data for approved question shortage warning
  const [bankSoalItems, setBankSoalItems] = useState<BankSoalItem[]>([]);
  const [disabledBuiltinIds, setDisabledBuiltinIds] = useState<string[]>([]);

  // Inline "Salin ke stage lain" panel state
  const [copyPanelOpen, setCopyPanelOpen] = useState(false);
  const [copyTargets, setCopyTargets] = useState<number[]>([]);

  // Multi-stage bulk selection & actions (Items 14-16)
  const [selectedBulkStages, setSelectedBulkStages] = useState<Set<number>>(() => new Set());
  const [bulkActionDialog, setBulkActionDialog] = useState<IslandBulkAction | null>(null);
  const [bulkCopyPart, setBulkCopyPart] = useState<IslandCopyPart>('semuanya');
  const [bulkPresetChoice, setBulkPresetChoice] = useState<IslandPresetId>('sedang');
  const [bulkReasonModal, setBulkReasonModal] = useState<{
    title: string;
    summary: string;
    skipped: BulkSkippedEntry[];
  } | null>(null);

  // Item 3: Clear multi-stage selection whenever active stage changes
  useEffect(() => {
    setSelectedBulkStages(new Set());
  }, [selectedStage]);

  const notify = useCallback(
    (tone: 'ok' | 'err' | 'info', text: string) => {
      onPushToast?.({ tone, text });
    },
    [onPushToast]
  );

  const stagesMap = useMemo(
    () => draftStages ?? savedStages,
    [draftStages, savedStages]
  );

  const loadFromServer = useCallback(
    async (overwriteDraft: boolean) => {
      setLoading(true);
      try {
        const [islandRes, bankRes] = await Promise.all([
          fetch('/api/admin/pengaturan-pulau', {
            credentials: 'same-origin',
            cache: 'no-store',
          }),
          fetch('/api/admin/bank-soal', {
            credentials: 'same-origin',
            cache: 'no-store',
          }),
        ]);

        if (islandRes.status === 401 || bankRes.status === 401) {
          onAuthExpired();
          return;
        }

        if (islandRes.ok) {
          const data = (await islandRes.json()) as {
            stages?: unknown;
            updatedAt?: unknown;
          };
          const clean = sanitizePengaturanPulauMap(data.stages);
          setSavedStages(clean);
          setUpdatedAt(typeof data.updatedAt === 'string' ? data.updatedAt : '');
          if (overwriteDraft || !draftStages) {
            onChangeDraftStages(cloneStagesMap(clean));
            if (overwriteDraft) {
              clearIslandDraftsInSession();
              notify('info', 'Pengaturan pulau berhasil dimuat ulang dari server.');
            }
          }
        }

        if (bankRes.ok) {
          const bData = (await bankRes.json()) as {
            questions?: BankSoalItem[];
            disabledBuiltinIds?: string[];
          };
          if (Array.isArray(bData.questions)) {
            setBankSoalItems(bData.questions);
          }
          if (Array.isArray(bData.disabledBuiltinIds)) {
            setDisabledBuiltinIds(bData.disabledBuiltinIds);
          }
        }
      } catch {
        notify(
          'err',
          'Gagal memuat pengaturan pulau dari server. Menampilkan nilai bawaan.'
        );
      } finally {
        setLoading(false);
      }
    },
    [draftStages, notify, onAuthExpired, onChangeDraftStages]
  );

  useEffect(() => {
    void loadFromServer(!draftStages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentLevel = useMemo(() => getLevelByNumber(selectedStage), [selectedStage]);
  const currentConfig = stagesMap[selectedStage] ?? createDefaultStageIslandConfig(selectedStage);

  const updateCurrentStage = useCallback(
    (updater: (prev: StageIslandConfig) => StageIslandConfig) => {
      const next = cloneStagesMap(stagesMap);
      const cur = next[selectedStage] ?? createDefaultStageIslandConfig(selectedStage);
      next[selectedStage] = updater(cur);
      onChangeDraftStages(next);
    },
    [onChangeDraftStages, selectedStage, stagesMap]
  );

  const updateChestSlot = useCallback(
    (chestIdx: number, patch: Partial<ChestItemConfig>) => {
      updateCurrentStage((prev) => {
        const nextPeti = prev.peti.map((slot, i) =>
          i === chestIdx ? { ...slot, ...patch } : { ...slot }
        );
        return { ...prev, peti: nextPeti };
      });
    },
    [updateCurrentStage]
  );

  const handleApplyPreset = (preset: IslandPresetId) => {
    updateCurrentStage(() => createPresetStageIslandConfig(selectedStage, preset));
    const label = preset === 'mudah' ? 'Mudah' : preset === 'sedang' ? 'Sedang' : 'Sulit';
    notify(
      'info',
      `Preset "${label}" diterapkan ke draf Stage ${selectedStage}. Klik "Uji Draf" atau "Simpan untuk Siswa".`
    );
  };

  const handleResetCurrentStage = () => {
    updateCurrentStage(() => createDefaultStageIslandConfig(selectedStage));
    setConfirmResetStageOpen(false);
    notify('info', `Draf Stage ${selectedStage} dikembalikan ke nilai bawaan game.`);
  };

  const handleToggleCopyTarget = (stageNum: number) => {
    setCopyTargets((prev) =>
      prev.includes(stageNum) ? prev.filter((n) => n !== stageNum) : [...prev, stageNum]
    );
  };

  const handleConfirmCopyToTargets = () => {
    if (copyTargets.length === 0) return;
    const next = cloneStagesMap(stagesMap);
    for (const targetStage of copyTargets) {
      if (targetStage === selectedStage) continue;
      next[targetStage] = {
        ...currentConfig,
        stage: targetStage,
        peti: currentConfig.peti.map((c) => ({ ...c })),
      };
    }
    onChangeDraftStages(next);
    setCopyPanelOpen(false);
    notify(
      'ok',
      `Pengaturan Stage ${selectedStage} disalin ke ${copyTargets.length} stage lain (masih draf sampai disimpan).`
    );
    setCopyTargets([]);
  };

  const sortedBulkStageNumbers = useMemo(
    () => Array.from(selectedBulkStages).sort((a, b) => a - b),
    [selectedBulkStages]
  );

  const toggleBulkStage = useCallback((stageNum: number) => {
    setSelectedBulkStages((prev) => {
      const next = new Set(prev);
      if (next.has(stageNum)) next.delete(stageNum);
      else next.add(stageNum);
      return next;
    });
  }, []);

  const selectBulkStageRange = useCallback((start: number, end: number) => {
    const next = new Set<number>();
    for (let s = start; s <= end; s++) next.add(s);
    setSelectedBulkStages(next);
  }, []);

  const handleOpenBulkAction = (action: IslandBulkAction) => {
    if (sortedBulkStageNumbers.length === 0) return;
    setBulkActionDialog(action);
  };

  const handleExecuteIslandBulkAction = () => {
    if (!bulkActionDialog) return;
    const targets = sortedBulkStageNumbers;
    if (targets.length === 0) {
      setBulkActionDialog(null);
      return;
    }

    const prevSnapshot = cloneStagesMap(stagesMap);
    const next = cloneStagesMap(stagesMap);
    const berhasil: number[] = [];
    const dilewati: BulkSkippedEntry[] = [];

    for (const targetStage of targets) {
      const targetLvl = getLevelByNumber(targetStage);
      const currentTargetCfg = next[targetStage] ?? createDefaultStageIslandConfig(targetStage);

      if (bulkActionDialog === 'terapkan_stage_ini') {
        if (targetStage === selectedStage) {
          dilewati.push({
            id: `Stage ${targetStage}`,
            label: targetLvl.name,
            alasan: `Stage ${selectedStage} adalah stage sumber yang sedang dibuka.`,
          });
          continue;
        }
        next[targetStage] = mergeStageConfigPart(currentTargetCfg, currentConfig, bulkCopyPart);
        berhasil.push(targetStage);
      } else if (bulkActionDialog === 'terapkan_preset') {
        const presetCfg = createPresetStageIslandConfig(targetStage, bulkPresetChoice);
        next[targetStage] = mergeStageConfigPart(currentTargetCfg, presetCfg, bulkCopyPart);
        berhasil.push(targetStage);
      } else {
        const defaultCfg = createDefaultStageIslandConfig(targetStage);
        next[targetStage] = mergeStageConfigPart(currentTargetCfg, defaultCfg, bulkCopyPart);
        berhasil.push(targetStage);
      }
    }

    if (berhasil.length > 0) {
      onChangeDraftStages(next);
    }

    const partLabelMap: Record<IslandCopyPart, string> = {
      semuanya: 'semua pengaturan',
      musuh: 'pengaturan musuh',
      kesulitan: 'kesulitan bertahap',
      peti: 'pengaturan peti',
    };
    const presetLabel =
      bulkPresetChoice === 'mudah'
        ? 'Mudah'
        : bulkPresetChoice === 'sedang'
          ? 'Sedang'
          : 'Sulit';
    const actionName =
      bulkActionDialog === 'terapkan_stage_ini'
        ? `Terapkan ${partLabelMap[bulkCopyPart]} Stage ${selectedStage}`
        : bulkActionDialog === 'terapkan_preset'
          ? `Terapkan preset ${presetLabel} (${partLabelMap[bulkCopyPart]})`
          : `Kembalikan bawaan (${partLabelMap[bulkCopyPart]})`;

    const summaryText = `${actionName} (draf): ${berhasil.length} berhasil, ${dilewati.length} dilewati. Klik "Simpan untuk Siswa" agar berlaku.`;

    setBulkActionDialog(null);
    setSelectedBulkStages(new Set());

    const handleUndo =
      berhasil.length > 0
        ? () => {
            onChangeDraftStages(prevSnapshot);
            notify(
              'ok',
              `Perubahan draf pada ${berhasil.length} stage berhasil diurungkan.`
            );
          }
        : undefined;

    const openReasons =
      dilewati.length > 0
        ? () =>
            setBulkReasonModal({
              title: 'Stage yang Dilewati',
              summary: summaryText,
              skipped: dilewati,
            })
        : undefined;

    onPushToast?.({
      tone: berhasil.length > 0 ? 'ok' : 'info',
      text: summaryText,
      durationMs: BULK_UNDO_DURATION_MS,
      actionLabel: handleUndo ? 'Urungkan' : openReasons ? 'Lihat alasan' : undefined,
      onAction: handleUndo ?? openReasons,
      secondaryActionLabel: handleUndo && openReasons ? 'Lihat alasan' : undefined,
      onSecondaryAction: handleUndo && openReasons ? openReasons : undefined,
      keepOpenOnSecondaryAction: true,
    });
  };

  const handleSaveForStudents = async () => {
    setSaving(true);
    try {
      const stagesToSave =
        dirtyStageNumbers.length > 0 ? dirtyStageNumbers : [selectedStage];
      const pengaturanPayload: Record<string, StageIslandConfig> = {};
      for (const s of stagesToSave) {
        pengaturanPayload[String(s)] =
          stagesMap[s] ?? createDefaultStageIslandConfig(s);
      }

      const res = await fetch('/api/admin/pengaturan-pulau/massal', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stages: stagesToSave,
          pengaturan: pengaturanPayload,
        }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        stages?: unknown;
        updatedAt?: string;
      };
      if (!res.ok) {
        notify('err', data.error || 'Gagal menyimpan pengaturan pulau.');
        return;
      }
      const clean = sanitizePengaturanPulauMap(data.stages);
      setSavedStages(clean);
      onChangeDraftStages(cloneStagesMap(clean));
      clearIslandDraftsInSession();
      setUpdatedAt(typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString());
      setConfirmSaveOpen(false);
      notify(
        'ok',
        `${stagesToSave.length} stage berhasil disimpan untuk siswa dalam satu kali tulis! Perubahan berlaku saat siswa masuk stage berikutnya.`
      );
    } catch {
      notify('err', 'Koneksi ke server terputus saat menyimpan pengaturan pulau.');
    } finally {
      setSaving(false);
    }
  };

  const dirtyStageNumbers = useMemo(() => {
    const dirty: number[] = [];
    for (let s = 1; s <= getTotalStages(); s++) {
      const a = stagesMap[s] ?? createDefaultStageIslandConfig(s);
      const b = savedStages[s] ?? createDefaultStageIslandConfig(s);
      if (!isStageEqual(a, b)) dirty.push(s);
    }
    return dirty;
  }, [savedStages, stagesMap]);

  useEffect(() => {
    onDirtyStagesChange?.(dirtyStageNumbers);
  }, [dirtyStageNumbers, onDirtyStagesChange]);

  const dirtyStageLabels = useMemo(
    () =>
      dirtyStageNumbers.map((stageNum) => {
        const lvl = getLevelByNumber(stageNum);
        return `Stage ${stageNum} · ${lvl.name}`;
      }),
    [dirtyStageNumbers]
  );

  const handleRequestReload = () => {
    if (dirtyStageNumbers.length > 0) {
      setConfirmReloadOpen(true);
      return;
    }
    void loadFromServer(true);
  };

  // Safe spawn preview for current stage
  const spawnLayout = useMemo(
    () => computeIslandSpawnLayout(currentLevel.arcId, currentConfig),
    [currentLevel.arcId, currentConfig]
  );

  // Projection table rows
  const mobRoster = useMemo(
    () => getBiomeMobRoster(currentLevel.arcId, currentLevel.level),
    [currentLevel.arcId, currentLevel.level]
  );
  const projectionRows = useMemo(
    () =>
      buildDifficultyProjectionRows(
        currentConfig,
        mobRoster.map((m) => m.rewardCoins)
      ),
    [currentConfig, mobRoster]
  );

  // Approved question count per difficulty (1..4) for adminProfile's selected grade & subject
  const approvedCountByDifficulty = useMemo(() => {
    const counts: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const disabledSet = new Set(disabledBuiltinIds);
    const subjectBuiltins = getAllCurriculumQuestions()[adminProfile.subject] ?? [];
    for (const q of subjectBuiltins) {
      if (disabledSet.has(q.id)) continue;
      if (!q.grades.includes(adminProfile.grade)) continue;
      counts[q.difficulty] += 1;
    }
    for (const item of bankSoalItems) {
      if (item.status !== 'Disetujui') continue;
      if (item.kelas !== adminProfile.grade || item.mataPelajaran !== adminProfile.subject) continue;
      counts[item.tingkat] += 1;
    }
    return counts;
  }, [adminProfile.grade, adminProfile.subject, bankSoalItems, disabledBuiltinIds]);

  const requiredByDifficulty = useMemo(
    () => computeRequiredQuestionsByDifficulty(currentConfig),
    [currentConfig]
  );

  const shortageWarnings = useMemo(() => {
    const warnings: Array<{
      tingkat: 1 | 2 | 3 | 4;
      butuh: number;
      tersedia: number;
    }> = [];
    ([1, 2, 3, 4] as const).forEach((t) => {
      if (requiredByDifficulty[t] > 0 && approvedCountByDifficulty[t] < requiredByDifficulty[t]) {
        warnings.push({
          tingkat: t,
          butuh: requiredByDifficulty[t],
          tersedia: approvedCountByDifficulty[t],
        });
      }
    });
    return warnings;
  }, [approvedCountByDifficulty, requiredByDifficulty]);

  const subjectInfo = useMemo(
    () => getSubjectById(adminProfile.subject),
    [adminProfile.subject]
  );

  // Mini-map SVG projection helpers (viewBox 0 0 240 240, skala 84 agar huruf kompas U/S/B/T tidak menimpa pulau)
  const MAP_SCALE = 84;
  const toMap = (v: number) => 120 + (v / 84) * MAP_SCALE;
  const reefPoly = useMemo(
    () => buildRadarIslandPolygon(currentLevel.arcId, 1.12, 120, 84, MAP_SCALE),
    [currentLevel.arcId]
  );
  const beachPoly = useMemo(
    () => buildRadarIslandPolygon(currentLevel.arcId, 1.0, 120, 84, MAP_SCALE),
    [currentLevel.arcId]
  );
  const landPoly = useMemo(
    () => buildRadarIslandPolygon(currentLevel.arcId, 0.88, 120, 84, MAP_SCALE),
    [currentLevel.arcId]
  );
  const landFill =
    currentLevel.arcId === 'pantai_cakrawala'
      ? '#256c47'
      : currentLevel.arcId === 'gurun_aksara'
      ? '#b8833e'
      : currentLevel.arcId === 'kota_kanal'
      ? '#64748b'
      : '#94a3b8';

  const maxTahapMods = useMemo(
    () =>
      computeDifficultyModifiers(
        currentConfig.makinSulitAktif ? MAX_DIFFICULTY_TAHAP : 0,
        currentConfig
      ),
    [currentConfig]
  );

  return (
    <main className="mx-auto max-w-[1440px] space-y-5 p-4 pb-28 sm:p-6 sm:pb-28">
      {/* Header bar + Stage selector + Preset */}
      <AdminCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-white sm:text-lg">
                Pengaturan Pulau (Stage 1–20)
              </h2>
              {dirtyStageNumbers.length > 0 ? (
                <AdminStatusLabel tone="gold">
                  {dirtyStageNumbers.length} stage belum disimpan
                </AdminStatusLabel>
              ) : (
                <AdminStatusLabel tone="success">Semua tersimpan</AdminStatusLabel>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-300">
              🏝️ Atur harta, musuh, dan tingkat sulit tiap pulau. Klik Simpan supaya dipakai siswa.
            </p>
            {updatedAt && (
              <p className="mt-1 font-mono text-xs text-slate-400">
                Terakhir disimpan: {new Date(updatedAt).toLocaleString('id-ID')}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AdminButton
              variant="secondary"
              onClick={handleRequestReload}
              disabled={loading}
              disabledReason="Sedang memuat data dari server"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </AdminButton>
          </div>
        </div>

        {/* Stage 1-20 selector */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <label
              htmlFor="pulau-stage-select"
              className="block text-xs font-bold text-slate-200 mb-1.5"
            >
              Pilih Stage untuk Diatur
            </label>
            <select
              id="pulau-stage-select"
              value={selectedStage}
              onChange={(e) => {
                onSelectStage(Number(e.target.value));
                setCopyPanelOpen(false);
              }}
              className={ADMIN_SELECT_CLASS}
            >
              {LEVELS.map((lvl) => {
                const cfg = stagesMap[lvl.level] ?? createDefaultStageIslandConfig(lvl.level);
                const customTag = isStageIslandConfigDefault(cfg) ? '' : ' • Diubah';
                const unsavedTag = dirtyStageNumbers.includes(lvl.level) ? ' (Belum disimpan)' : '';
                return (
                  <option key={lvl.level} value={lvl.level}>
                    Stage {lvl.level} · {lvl.name} ({lvl.regionName}){customTag}
                    {unsavedTag}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:col-span-6 lg:justify-end">
            <span className="text-xs font-bold text-slate-300 mr-1">Preset cepat:</span>
            <AdminButton variant="secondary" onClick={() => handleApplyPreset('mudah')}>
              Mudah
            </AdminButton>
            <AdminButton variant="secondary" onClick={() => handleApplyPreset('sedang')}>
              Sedang
            </AdminButton>
            <AdminButton variant="secondary" onClick={() => handleApplyPreset('sulit')}>
              Sulit
            </AdminButton>
            <AdminButton
              variant="secondary"
              aria-expanded={copyPanelOpen}
              onClick={() => {
                setCopyTargets([]);
                setCopyPanelOpen((o) => !o);
              }}
            >
              <Copy className="h-4 w-4" />
              <span>Salin ke stage lain</span>
            </AdminButton>
            <AdminButton variant="danger" onClick={() => setConfirmResetStageOpen(true)}>
              <RotateCcw className="h-4 w-4" />
              <span>Kembalikan bawaan</span>
            </AdminButton>
          </div>
        </div>

        {/* Inline Copy-to-Other-Stages panel */}
        {copyPanelOpen && (
          <div className="rounded-xl border border-amber-400/40 bg-[#081224] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-amber-200">
                Salin pengaturan Stage {selectedStage} ke stage tujuan:
              </div>
              <div className="flex items-center gap-2">
                <AdminButton
                  variant="secondary"
                  onClick={() =>
                    setCopyTargets(
                      LEVELS.map((l) => l.level).filter((n) => n !== selectedStage)
                    )
                  }
                >
                  Pilih Semua Stage Lain
                </AdminButton>
                <AdminButton
                  variant="ghost"
                  onClick={() => setCopyPanelOpen(false)}
                  aria-label="Tutup panel salin"
                  className="px-2.5"
                >
                  <X className="h-4 w-4" />
                </AdminButton>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {LEVELS.map((lvl) => {
                const isSelf = lvl.level === selectedStage;
                const checked = copyTargets.includes(lvl.level);
                return (
                  <label
                    key={lvl.level}
                    className={`flex min-h-[44px] lg:min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      isSelf
                        ? 'cursor-not-allowed border-slate-800 bg-slate-900/50 text-slate-500'
                        : checked
                          ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                          : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={isSelf}
                      checked={checked}
                      onChange={() => handleToggleCopyTarget(lvl.level)}
                      className={`h-4 w-4 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                    />
                    <span className="truncate">
                      S{lvl.level} · {lvl.name}
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <AdminButton variant="secondary" onClick={() => setCopyPanelOpen(false)}>
                Batal
              </AdminButton>
              <AdminButton
                variant="primary"
                disabled={copyTargets.length === 0}
                disabledReason="Pilih minimal 1 stage tujuan terlebih dahulu"
                onClick={handleConfirmCopyToTargets}
              >
                Terapkan ke {copyTargets.length} Stage
              </AdminButton>
            </div>
          </div>
        )}

        {/* Pilihan Banyak Stage untuk Aksi Massal (Nomor 14-16) */}
        <div className="rounded-xl border border-slate-700/80 bg-[#081224] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-amber-200">
                Pilih Banyak Stage (Aksi Massal Draf)
              </h3>
              <p className="text-xs text-slate-300">
                Centang beberapa stage, lalu pakai tombol di bawah.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <AdminButton
                variant="secondary"
                onClick={() => selectBulkStageRange(1, 5)}
                className="px-2.5 text-xs"
              >
                Stage 1-5
              </AdminButton>
              <AdminButton
                variant="secondary"
                onClick={() => selectBulkStageRange(6, 10)}
                className="px-2.5 text-xs"
              >
                6-10
              </AdminButton>
              <AdminButton
                variant="secondary"
                onClick={() => selectBulkStageRange(11, 15)}
                className="px-2.5 text-xs"
              >
                11-15
              </AdminButton>
              <AdminButton
                variant="secondary"
                onClick={() => selectBulkStageRange(16, 20)}
                className="px-2.5 text-xs"
              >
                16-20
              </AdminButton>
              <AdminButton
                variant="secondary"
                onClick={() => selectBulkStageRange(1, getTotalStages())}
                className="px-2.5 text-xs"
              >
                Semua
              </AdminButton>
              {selectedBulkStages.size > 0 && (
                <AdminButton
                  variant="ghost"
                  onClick={() => setSelectedBulkStages(new Set())}
                  className="px-2.5 text-xs"
                >
                  Batal pilih
                </AdminButton>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 md:grid-cols-5">
            {LEVELS.map((lvl) => {
              const checked = selectedBulkStages.has(lvl.level);
              const isDirty = dirtyStageNumbers.includes(lvl.level);
              const isCurrent = lvl.level === selectedStage;
              return (
                <label
                  key={lvl.level}
                  className={`flex min-h-[44px] lg:min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                    checked
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                      : isCurrent
                        ? 'border-sky-500/60 bg-sky-950/30 text-sky-100'
                        : 'border-slate-700/80 bg-slate-900/75 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBulkStage(lvl.level)}
                    aria-label={`Pilih Stage ${lvl.level} (${lvl.name})`}
                    className={`h-4 w-4 shrink-0 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                  />
                  <span className="min-w-0 flex-1 truncate">
                    S{lvl.level} · {lvl.name}
                  </span>
                  {isDirty && (
                    <span
                      title="Belum disimpan"
                      className="h-2 w-2 shrink-0 rounded-full bg-amber-400"
                    />
                  )}
                </label>
              );
            })}
          </div>
        </div>

        {/* Approved question shortage warning */}
        {shortageWarnings.length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber-400/60 bg-amber-950/60 p-3.5 text-sm text-amber-100"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div className="space-y-1">
              <div className="font-extrabold text-amber-200">
                Peringatan: Soal Disetujui untuk Kelas {adminProfile.grade} ({subjectInfo.name})
                belum mencukupi kebutuhan musuh
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-xs sm:text-sm">
                {shortageWarnings.map((w) => (
                  <li key={w.tingkat}>
                    Tingkat {w.tingkat}: butuh minimal <strong>{w.butuh} soal</strong>, tersedia{' '}
                    <strong>{w.tersedia} soal Disetujui</strong>. Tambah soal di tab Soal.
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </AdminCard>

      {/* Main 2-column Editor + Live Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: Musuh & Peti Harta */}
        <div className="space-y-5 lg:col-span-7">
          {/* Card 1: Musuh & Kesulitan Bertahap */}
          <AdminCard className="space-y-4">
            <div className="flex items-center gap-2">
              <Swords className="h-5 w-5 text-amber-300" />
              <h3 className="text-base font-extrabold text-white">
                Musuh &amp; Kesulitan Bertahap
              </h3>
            </div>

            {/* Jumlah Musuh: slider + number input */}
            <div className="rounded-xl border border-slate-700/80 bg-[#081224] p-4">
              <AdminSliderWithInput
                id="pulau-jumlah-musuh"
                label="Jumlah musuh di pulau"
                value={currentConfig.jumlahMusuh}
                min={0}
                max={MAX_MOBS_PER_STAGE}
                step={1}
                displaySuffix=" musuh (bawaan 8)"
                helperText="Paling banyak 2 musuh mengejar pemain secara bersamaan, dan jarak antar musuh dijaga minimal 8 meter."
                onChange={(val) =>
                  updateCurrentStage((p) => ({ ...p, jumlahMusuh: Math.round(val) }))
                }
              />
            </div>

            {/* Pengali Koin Musuh: slider + number input */}
            <div className="rounded-xl border border-slate-700/80 bg-[#081224] p-4">
              <AdminSliderWithInput
                id="pulau-pengali-koin"
                label="Pengali koin hadiah musuh"
                value={Number(currentConfig.pengaliKoinMusuh.toFixed(1))}
                min={0.5}
                max={2.0}
                step={0.1}
                displaySuffix="x (bawaan 1.0x)"
                helperText="Batas total bonus ATK pemain tetap terjaga maksimal +60%."
                onChange={(val) =>
                  updateCurrentStage((p) => ({
                    ...p,
                    pengaliKoinMusuh: Math.round(val * 10) / 10,
                  }))
                }
              />
            </div>

            {/* Tingkat Soal Awal: Stepper 1-4 (Item 11) */}
            <div className="rounded-xl border border-slate-700/80 bg-[#081224] p-4">
              <AdminStepper
                id="stepper-tingkat-awal"
                label={`Tingkat soal awal (bawaan Tingkat ${currentLevel.difficulty})`}
                value={currentConfig.tingkatAwal}
                min={1}
                max={4}
                step={1}
                helperText={`Soal tetap diambil dari kelas siswa (saat ini Kelas ${adminProfile.grade} · ${subjectInfo.name}).`}
                onChange={(val) =>
                  updateCurrentStage((p) => ({
                    ...p,
                    tingkatAwal: Math.round(val) as 1 | 2 | 3 | 4,
                  }))
                }
              />
            </div>

            {/* Makin sulit saat musuh dikalahkan */}
            <div className="rounded-xl border border-slate-700/80 bg-[#081224] p-4 space-y-3">
              <label
                htmlFor="pulau-makin-sulit"
                className="flex min-h-[44px] cursor-pointer items-start justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-extrabold text-white">
                    Makin sulit saat musuh dikalahkan
                  </div>
                  <div className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                    📈 Makin lama makin sulit (maks 3 tahap). Salah 2x beruntun = turun 1 tahap.
                  </div>
                </div>
                <input
                  id="pulau-makin-sulit"
                  type="checkbox"
                  checked={currentConfig.makinSulitAktif}
                  onChange={(e) =>
                    updateCurrentStage((p) => ({ ...p, makinSulitAktif: e.target.checked }))
                  }
                  className={`mt-1 h-5 w-5 shrink-0 accent-amber-400 cursor-pointer ${ADMIN_FOCUS_RING}`}
                />
              </label>

              {currentConfig.makinSulitAktif && (
                <div className="space-y-4 border-t border-slate-800 pt-3">
                  {/* Naik setiap berapa musuh: Stepper 1-5 (Item 11) */}
                  <AdminStepper
                    id="stepper-naik-setiap"
                    label="Naik setiap berapa musuh dikalahkan"
                    value={currentConfig.naikSetiapMusuh}
                    min={1}
                    max={5}
                    step={1}
                    unit="musuh"
                    onChange={(val) =>
                      updateCurrentStage((p) => ({
                        ...p,
                        naikSetiapMusuh: Math.round(val),
                      }))
                    }
                  />

                  {/* Musuh kuat tahap terakhir */}
                  <label
                    htmlFor="pulau-musuh-kuat"
                    className="flex min-h-[44px] cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                  >
                    <div>
                      <div className="text-sm font-bold text-amber-200">
                        Musuh kuat di tahap terakhir (Tahap 3)
                      </div>
                      <div className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                        Musuh kalah setelah 2 jawaban benar.
                      </div>
                    </div>
                    <input
                      id="pulau-musuh-kuat"
                      type="checkbox"
                      checked={currentConfig.musuhKuatTahapTerakhir}
                      onChange={(e) =>
                        updateCurrentStage((p) => ({
                          ...p,
                          musuhKuatTahapTerakhir: e.target.checked,
                        }))
                      }
                      className={`mt-1 h-5 w-5 shrink-0 accent-amber-400 cursor-pointer ${ADMIN_FOCUS_RING}`}
                    />
                  </label>

                  {/* Bos ikut menguat: slider + number input */}
                  <AdminSliderWithInput
                    id="pulau-bonus-bos"
                    label="Bos ikut menguat (Bonus HP Bos per tahap)"
                    value={currentConfig.bonusHpBosPerTahap}
                    min={0}
                    max={10}
                    step={1}
                    displaySuffix={`% / tahap (maks +${maxTahapMods.bossHpBonusPercent}%)`}
                    helperText={`HP Bos ${currentLevel.bossName}: bawaan ${currentLevel.bossHp} → di Tahap 3: ${Math.round(
                      currentLevel.bossHp * (1 + maxTahapMods.bossHpBonusPercent / 100)
                    )}.`}
                    onChange={(val) =>
                      updateCurrentStage((p) => ({
                        ...p,
                        bonusHpBosPerTahap: Math.round(val),
                      }))
                    }
                  />
                </div>
              )}

              <p className="text-xs text-emerald-300">
                🛟 HP tidak pernah di bawah 15. Mode Santai tanpa waktu.
              </p>
            </div>
          </AdminCard>

          {/* Card 2: Peti Harta & Item di Pulau (Item 11 & 12) */}
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-amber-300" />
                <h3 className="text-base font-extrabold text-white">
                  Peti Harta &amp; Item di Pulau
                </h3>
              </div>
              <AdminStatusLabel tone="gold">
                {currentConfig.jumlahPeti} peti (bawaan 4)
              </AdminStatusLabel>
            </div>

            <div className="rounded-xl border border-slate-700/80 bg-[#081224] p-4">
              <AdminStepper
                id="stepper-jumlah-peti"
                label={`Jumlah peti harta di Stage ${selectedStage}`}
                value={currentConfig.jumlahPeti}
                min={0}
                max={MAX_CHESTS_PER_STAGE}
                step={1}
                unit="peti"
                onChange={(val) =>
                  updateCurrentStage((p) => ({ ...p, jumlahPeti: Math.round(val) }))
                }
              />
            </div>

            {currentConfig.jumlahPeti === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#081224] p-4 text-center text-sm text-slate-300">
                Tidak ada peti harta yang dipasang di Stage {selectedStage}.
              </div>
            ) : (
              <>
                {/* Desktop (md+): 1 baris ringkas per peti (Item 12) */}
                <div className="hidden md:block space-y-2.5">
                  <div className="grid grid-cols-12 gap-2 px-3 text-xs font-bold uppercase tracking-wider text-slate-300">
                    <div className="col-span-3">Nama Peti</div>
                    <div className="col-span-3">Koin (0–100)</div>
                    <div className="col-span-2 text-center">HP (0–3)</div>
                    <div className="col-span-2 text-center">SP (0–3)</div>
                    <div className="col-span-2">ATK% (0–20)</div>
                  </div>
                  {Array.from({ length: currentConfig.jumlahPeti }).map((_, idx) => {
                    const slot =
                      currentConfig.peti[idx] ?? DEFAULT_CHEST_METADATA[idx].defaultItems;
                    const meta = DEFAULT_CHEST_METADATA[idx];
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-700/80 bg-[#081224] p-2.5"
                      >
                        <div className="col-span-3 min-w-0">
                          <div className="truncate text-sm font-extrabold text-amber-200">
                            #{idx + 1} · {meta.label}
                          </div>
                        </div>

                        {/* Koin: slider + number */}
                        <div className="col-span-3 flex items-center gap-2">
                          <input
                            aria-label={`Koin peti ${idx + 1} (geser)`}
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={slot.coins}
                            onChange={(e) =>
                              updateChestSlot(idx, { coins: Number(e.target.value) })
                            }
                            className={`h-2 flex-1 min-w-[44px] cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                          />
                          <input
                            aria-label={`Koin peti ${idx + 1}`}
                            type="number"
                            min={0}
                            max={100}
                            step={5}
                            value={slot.coins}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              if (!Number.isFinite(v)) return;
                              updateChestSlot(idx, {
                                coins: Math.min(100, Math.max(0, Math.round(v))),
                              });
                            }}
                            className={`${ADMIN_INPUT_CLASS} !w-16 !px-2 text-center font-mono font-bold`}
                          />
                        </div>

                        {/* HP Potion: stepper 0-3 */}
                        <div className="col-span-2 flex items-center justify-center gap-1">
                          <button
                            type="button"
                            disabled={slot.hpPotion <= 0}
                            title={slot.hpPotion <= 0 ? 'Nilai minimum HP adalah 0' : 'Kurangi HP'}
                            aria-label={`Kurangi HP peti ${idx + 1}`}
                            onClick={() =>
                              updateChestSlot(idx, { hpPotion: Math.max(0, slot.hpPotion - 1) })
                            }
                            className={`inline-flex min-h-[40px] w-9 items-center justify-center rounded-lg border text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                              slot.hpPotion <= 0
                                ? 'cursor-not-allowed border-slate-700 bg-slate-800/80 text-slate-400'
                                : 'border-slate-600 bg-slate-900 text-slate-100 hover:border-amber-400'
                            }`}
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-mono text-sm font-bold text-emerald-300">
                            {slot.hpPotion}
                          </span>
                          <button
                            type="button"
                            disabled={slot.hpPotion >= 3}
                            title={slot.hpPotion >= 3 ? 'Nilai maksimum HP adalah 3' : 'Tambah HP'}
                            aria-label={`Tambah HP peti ${idx + 1}`}
                            onClick={() =>
                              updateChestSlot(idx, { hpPotion: Math.min(3, slot.hpPotion + 1) })
                            }
                            className={`inline-flex min-h-[40px] w-9 items-center justify-center rounded-lg border text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                              slot.hpPotion >= 3
                                ? 'cursor-not-allowed border-slate-700 bg-slate-800/80 text-slate-400'
                                : 'border-slate-600 bg-slate-900 text-slate-100 hover:border-amber-400'
                            }`}
                          >
                            +
                          </button>
                        </div>

                        {/* SP Elixir: stepper 0-3 */}
                        <div className="col-span-2 flex items-center justify-center gap-1">
                          <button
                            type="button"
                            disabled={slot.spElixir <= 0}
                            title={slot.spElixir <= 0 ? 'Nilai minimum SP adalah 0' : 'Kurangi SP'}
                            aria-label={`Kurangi SP peti ${idx + 1}`}
                            onClick={() =>
                              updateChestSlot(idx, { spElixir: Math.max(0, slot.spElixir - 1) })
                            }
                            className={`inline-flex min-h-[40px] w-9 items-center justify-center rounded-lg border text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                              slot.spElixir <= 0
                                ? 'cursor-not-allowed border-slate-700 bg-slate-800/80 text-slate-400'
                                : 'border-slate-600 bg-slate-900 text-slate-100 hover:border-amber-400'
                            }`}
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-mono text-sm font-bold text-sky-300">
                            {slot.spElixir}
                          </span>
                          <button
                            type="button"
                            disabled={slot.spElixir >= 3}
                            title={slot.spElixir >= 3 ? 'Nilai maksimum SP adalah 3' : 'Tambah SP'}
                            aria-label={`Tambah SP peti ${idx + 1}`}
                            onClick={() =>
                              updateChestSlot(idx, { spElixir: Math.min(3, slot.spElixir + 1) })
                            }
                            className={`inline-flex min-h-[40px] w-9 items-center justify-center rounded-lg border text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                              slot.spElixir >= 3
                                ? 'cursor-not-allowed border-slate-700 bg-slate-800/80 text-slate-400'
                                : 'border-slate-600 bg-slate-900 text-slate-100 hover:border-amber-400'
                            }`}
                          >
                            +
                          </button>
                        </div>

                        {/* ATK%: slider + number */}
                        <div className="col-span-2 flex items-center gap-1.5">
                          <input
                            aria-label={`Bonus ATK peti ${idx + 1} (geser)`}
                            type="range"
                            min={0}
                            max={20}
                            step={1}
                            value={slot.atkBuff}
                            onChange={(e) =>
                              updateChestSlot(idx, { atkBuff: Number(e.target.value) })
                            }
                            className={`h-2 flex-1 min-w-[32px] cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                          />
                          <input
                            aria-label={`Bonus ATK peti ${idx + 1}`}
                            type="number"
                            min={0}
                            max={20}
                            step={1}
                            value={slot.atkBuff}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              if (!Number.isFinite(v)) return;
                              updateChestSlot(idx, {
                                atkBuff: Math.min(20, Math.max(0, Math.round(v))),
                              });
                            }}
                            className={`${ADMIN_INPUT_CLASS} !w-14 !px-1.5 text-center font-mono font-bold`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Mobile (< md): Kartu susun vertikal per peti (Item 12 & 24) */}
                <div className="space-y-3 md:hidden">
                  {Array.from({ length: currentConfig.jumlahPeti }).map((_, idx) => {
                    const slot =
                      currentConfig.peti[idx] ?? DEFAULT_CHEST_METADATA[idx].defaultItems;
                    const meta = DEFAULT_CHEST_METADATA[idx];
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-700/80 bg-[#081224] p-4 space-y-3"
                      >
                        <div className="text-sm font-extrabold text-amber-200">
                          #{idx + 1} · {meta.label}
                        </div>

                        <AdminSliderWithInput
                          id={`mob-peti-${idx}-coins`}
                          label="Koin"
                          value={slot.coins}
                          min={0}
                          max={100}
                          step={5}
                          onChange={(val) => updateChestSlot(idx, { coins: Math.round(val) })}
                        />

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <AdminStepper
                            id={`mob-peti-${idx}-hp`}
                            label="Ramuan HP"
                            value={slot.hpPotion}
                            min={0}
                            max={3}
                            onChange={(val) => updateChestSlot(idx, { hpPotion: Math.round(val) })}
                          />
                          <AdminStepper
                            id={`mob-peti-${idx}-sp`}
                            label="Ramuan SP"
                            value={slot.spElixir}
                            min={0}
                            max={3}
                            onChange={(val) => updateChestSlot(idx, { spElixir: Math.round(val) })}
                          />
                        </div>

                        <AdminSliderWithInput
                          id={`mob-peti-${idx}-atk`}
                          label="Bonus ATK"
                          value={slot.atkBuff}
                          min={0}
                          max={20}
                          step={1}
                          displaySuffix="%"
                          onChange={(val) => updateChestSlot(idx, { atkBuff: Math.round(val) })}
                        />
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </AdminCard>
        </div>

        {/* RIGHT: Live Mini-Map Preview + Projection Table */}
        <div className="space-y-5 lg:col-span-5">
          {/* Live SVG Island Mini-Map (Item 13) */}
          <AdminCard className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapIcon className="h-5 w-5 text-sky-300" />
                <h3 className="text-base font-extrabold text-white">
                  Peta Mini Pulau · Stage {selectedStage}
                </h3>
              </div>
              <span className="font-mono text-xs font-bold text-slate-200">
                {spawnLayout.chests.length} peti · {spawnLayout.mobs.length} musuh
              </span>
            </div>

            <div className="flex justify-center">
              <div className="relative w-full max-w-[320px] aspect-square rounded-xl border border-amber-400/40 bg-[#071D34] p-5">
                <span className="pointer-events-none absolute left-1/2 top-1.5 -translate-x-1/2 font-mono text-xs font-extrabold text-amber-300">
                  U
                </span>
                <span className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 font-mono text-xs font-extrabold text-slate-200">
                  S
                </span>
                <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-xs font-extrabold text-slate-200">
                  B
                </span>
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-xs font-extrabold text-amber-300">
                  T
                </span>

                <svg
                  viewBox="0 0 240 240"
                  className="h-full w-full"
                  role="img"
                  aria-label={`Peta mini posisi peti dan musuh Stage ${selectedStage}`}
                >
                  <polygon points={reefPoly} fill="#0e7490" fillOpacity="0.42" />
                  <polygon
                    points={beachPoly}
                    fill="#e5c484"
                    stroke="#f8fafc"
                    strokeOpacity="0.35"
                    strokeWidth="1.2"
                  />
                  <polygon points={landPoly} fill={landFill} />
                  <path
                    d={`M ${toMap(-50)} ${toMap(4)} Q ${toMap(0)} ${toMap(-4)} ${toMap(48)} ${toMap(0)}`}
                    stroke="#fde68a"
                    strokeOpacity="0.45"
                    strokeWidth="2.2"
                    fill="none"
                  />

                  {/* Pilar (Checkpoints) */}
                  {ISLAND_FIXED_LANDMARKS.checkpoints.map((cp) => {
                    const cx = toMap(cp.x);
                    const cy = toMap(cp.z);
                    return (
                      <polygon
                        key={cp.id}
                        points={`${cx},${cy - 5} ${cx + 4.5},${cy} ${cx},${cy + 5} ${cx - 4.5},${cy}`}
                        fill="#22d3ee"
                        stroke="#0f172a"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Rumah Adat & Situs Ikonik */}
                  <polygon
                    points={`${toMap(ISLAND_FIXED_LANDMARKS.traditionalHouse.x)},${toMap(ISLAND_FIXED_LANDMARKS.traditionalHouse.z) - 6.5} ${toMap(ISLAND_FIXED_LANDMARKS.traditionalHouse.x) + 6},${toMap(ISLAND_FIXED_LANDMARKS.traditionalHouse.z)} ${toMap(ISLAND_FIXED_LANDMARKS.traditionalHouse.x)},${toMap(ISLAND_FIXED_LANDMARKS.traditionalHouse.z) + 6.5} ${toMap(ISLAND_FIXED_LANDMARKS.traditionalHouse.x) - 6},${toMap(ISLAND_FIXED_LANDMARKS.traditionalHouse.z)}`}
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="1.4"
                  />
                  <polygon
                    points={`${toMap(ISLAND_FIXED_LANDMARKS.iconicLandmark.x)},${toMap(ISLAND_FIXED_LANDMARKS.iconicLandmark.z) - 6.5} ${toMap(ISLAND_FIXED_LANDMARKS.iconicLandmark.x) + 6},${toMap(ISLAND_FIXED_LANDMARKS.iconicLandmark.z)} ${toMap(ISLAND_FIXED_LANDMARKS.iconicLandmark.x)},${toMap(ISLAND_FIXED_LANDMARKS.iconicLandmark.z) + 6.5} ${toMap(ISLAND_FIXED_LANDMARKS.iconicLandmark.x) - 6},${toMap(ISLAND_FIXED_LANDMARKS.iconicLandmark.z)}`}
                    fill="#38bdf8"
                    stroke="#ffffff"
                    strokeWidth="1.4"
                  />

                  {/* Prasasti (kotak ungu), Mentor & Sahabat */}
                  <rect
                    x={toMap(ISLAND_FIXED_LANDMARKS.loreTablet.x) - 3.5}
                    y={toMap(ISLAND_FIXED_LANDMARKS.loreTablet.z) - 3.5}
                    width="7"
                    height="7"
                    fill="#a855f7"
                    stroke="#f8fafc"
                    strokeWidth="1"
                  />
                  <circle
                    cx={toMap(ISLAND_FIXED_LANDMARKS.mentorNpc.x)}
                    cy={toMap(ISLAND_FIXED_LANDMARKS.mentorNpc.z)}
                    r="4"
                    fill="#34d399"
                  />
                  <circle
                    cx={toMap(ISLAND_FIXED_LANDMARKS.friendNpc.x)}
                    cy={toMap(ISLAND_FIXED_LANDMARKS.friendNpc.z)}
                    r="4"
                    fill="#fb7185"
                  />

                  {/* Peti Harta */}
                  {spawnLayout.chests.map((c) => (
                    <rect
                      key={`chest-${c.id}`}
                      x={toMap(c.x) - 4.2}
                      y={toMap(c.z) - 4.2}
                      width="8.4"
                      height="8.4"
                      rx="1.5"
                      fill="#facc15"
                      stroke="#0f172a"
                      strokeWidth="1.2"
                    />
                  ))}

                  {/* Musuh */}
                  {spawnLayout.mobs.map((m) => (
                    <circle
                      key={`mob-${m.id}`}
                      cx={toMap(m.x)}
                      cy={toMap(m.z)}
                      r="4.2"
                      fill="#fb923c"
                      stroke="#7c2d12"
                      strokeWidth="1.2"
                    />
                  ))}

                  {/* Titik Awal & Bos */}
                  <circle
                    cx={toMap(ISLAND_FIXED_LANDMARKS.spawn.x)}
                    cy={toMap(ISLAND_FIXED_LANDMARKS.spawn.z)}
                    r="5.5"
                    fill="#38bdf8"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx={toMap(ISLAND_FIXED_LANDMARKS.boss.x)}
                    cy={toMap(ISLAND_FIXED_LANDMARKS.boss.z)}
                    r="7"
                    fill="#dc2626"
                    stroke="#fef08a"
                    strokeWidth="1.8"
                  />
                </svg>
              </div>
            </div>

            {/* Legenda lengkap (Item 13) */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl border border-slate-800 bg-[#081224] p-3 text-xs text-slate-200 sm:grid-cols-3">
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-sm bg-yellow-400" /> Peti
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full bg-orange-400" /> Musuh
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full bg-sky-400" /> Awal
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full bg-red-600" /> Bos
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rotate-45 bg-amber-500" /> Rumah Adat
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rotate-45 bg-sky-400" /> Situs Ikonik
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rotate-45 bg-cyan-400" /> Pilar
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full bg-emerald-400" /> Mentor
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full bg-rose-400" /> Sahabat
              </span>
              <span className="inline-flex items-center gap-2 col-span-2 sm:col-span-3">
                <span className="h-3 w-3 shrink-0 bg-purple-500 border border-slate-200" />{' '}
                Prasasti (kotak ungu)
              </span>
            </div>
          </AdminCard>

          {/* Projection Table (Item 13 & 24) */}
          <AdminCard className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-white">
                Tabel Proyeksi Musuh &amp; Hadiah
              </h3>
              <span className="font-mono text-xs text-slate-300">
                Kelas {adminProfile.grade} · {subjectInfo.name}
              </span>
            </div>

            {projectionRows.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#081224] p-4 text-center text-sm text-slate-300">
                Stage ini tanpa musuh. Langsung jelajah dan lawan Bos.
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden md:block max-h-[420px] overflow-auto rounded-xl border border-slate-700/80">
                  <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                      <tr>
                        <th className="px-2.5 py-2.5 font-bold">Musuh</th>
                        <th className="px-2.5 py-2.5 font-bold">Tahap</th>
                        <th className="px-2.5 py-2.5 font-bold">Tingkat</th>
                        <th className="px-2.5 py-2.5 font-bold">HP hilang</th>
                        <th className="px-2.5 py-2.5 font-bold">Jawaban benar dibutuhkan</th>
                        <th className="px-2.5 py-2.5 font-bold">Koin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 bg-[#081121] font-mono text-sm tabular-nums">
                      {projectionRows.map((row) => (
                        <tr key={row.musuhKe} className="hover:bg-slate-900/60">
                          <td className="px-2.5 py-2 font-bold text-slate-100">#{row.musuhKe}</td>
                          <td className="px-2.5 py-2 text-amber-300">
                            {row.tahap}/{MAX_DIFFICULTY_TAHAP}
                          </td>
                          <td className="px-2.5 py-2 text-sky-300">Tingkat {row.tingkatSoal}</td>
                          <td className="px-2.5 py-2 text-rose-300">-{row.hpHilangSalah}</td>
                          <td className="px-2.5 py-2 text-slate-100">
                            {row.butuhBenar === 2 ? (
                              <AdminStatusLabel tone="warning">2 jawaban benar</AdminStatusLabel>
                            ) : (
                              '1 jawaban benar'
                            )}
                          </td>
                          <td className="px-2.5 py-2 font-bold text-emerald-300">
                            +{row.perkiraanKoin}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards (< md) */}
                <div className="max-h-[420px] space-y-2 overflow-y-auto md:hidden">
                  {projectionRows.map((row) => (
                    <div
                      key={row.musuhKe}
                      className="rounded-xl border border-slate-700/80 bg-[#081121] p-3 space-y-1.5 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-extrabold text-white">
                          Musuh #{row.musuhKe}
                        </span>
                        <span className="font-mono text-xs font-bold text-amber-300">
                          Tahap {row.tahap}/{MAX_DIFFICULTY_TAHAP} · Tingkat {row.tingkatSoal}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                        <span>
                          HP hilang: <strong className="text-rose-300">-{row.hpHilangSalah}</strong>
                        </span>
                        <span>
                          Jawaban benar dibutuhkan:{' '}
                          <strong className="text-white">{row.butuhBenar}</strong>
                        </span>
                        <span>
                          Hadiah: <strong className="text-emerald-300">+{row.perkiraanKoin} koin</strong>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="rounded-xl border border-slate-800 bg-[#081224] p-3.5 text-xs text-slate-200 space-y-2">
              <div className="font-bold text-slate-100">
                Ketersediaan Soal Disetujui (Kelas {adminProfile.grade} · {subjectInfo.name}):
              </div>
              <div className="flex flex-wrap gap-2 font-mono">
                {([1, 2, 3, 4] as const).map((t) => {
                  const need = requiredByDifficulty[t];
                  const have = approvedCountByDifficulty[t];
                  const low = need > 0 && have < need;
                  return (
                    <span
                      key={t}
                      className={`rounded-lg border px-2.5 py-1 text-xs ${
                        low
                          ? 'border-amber-400/60 bg-amber-950/70 text-amber-200 font-bold'
                          : 'border-slate-700 bg-slate-900 text-slate-200'
                      }`}
                    >
                      Tingkat {t}: {have} soal{need > 0 ? ` (butuh ${need})` : ''}
                    </span>
                  );
                })}
              </div>
            </div>
          </AdminCard>
        </div>
      </div>

      {/* Bilah aksi menempel di bawah layar agar Simpan, Uji Draf, dan status selalu terlihat saat digulir (Item 10) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-amber-400/35 bg-[#0A1324]/95 px-3 py-2.5 shadow-2xl sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            {dirtyStageNumbers.length > 0 ? (
              <AdminStatusLabel tone="gold">
                {dirtyStageNumbers.length} stage belum disimpan
              </AdminStatusLabel>
            ) : (
              <AdminStatusLabel tone="neutral">Belum ada perubahan</AdminStatusLabel>
            )}
            <span className="hidden md:inline text-xs text-slate-300">
              Sedang mengatur Stage {selectedStage} · {currentLevel.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AdminButton
              variant="secondary"
              onClick={() => onTestDraftStage(selectedStage, currentConfig)}
            >
              <Play className="h-4 w-4" />
              <span>Uji Draf</span>
            </AdminButton>
            <AdminButton
              variant="primary"
              disabled={saving || dirtyStageNumbers.length === 0}
              disabledReason={
                saving ? 'Sedang menyimpan ke server' : 'Belum ada perubahan untuk disimpan'
              }
              onClick={() => setConfirmSaveOpen(true)}
            >
              <Save className="h-4 w-4" />
              <span>
                {saving
                  ? 'Menyimpan...'
                  : dirtyStageNumbers.length === 0
                    ? 'Simpan untuk Siswa (Belum ada perubahan)'
                    : 'Simpan untuk Siswa'}
              </span>
            </AdminButton>
          </div>
        </div>
      </div>

      {/* Dialog Konfirmasi Muat Ulang saat ada draf belum disimpan (Item 9) */}
      <AdminConfirmDialog
        open={confirmReloadOpen}
        title="Muat Ulang dari Server?"
        description="Perubahan yang belum disimpan pada stage berikut akan dibuang dan diganti dengan data terakhir dari server:"
        items={dirtyStageLabels}
        confirmLabel="Buang Draf & Muat Ulang"
        cancelLabel="Batal"
        confirmVariant="danger"
        busy={loading}
        onConfirm={() => {
          setConfirmReloadOpen(false);
          void loadFromServer(true);
        }}
        onCancel={() => setConfirmReloadOpen(false)}
      />

      {/* Dialog Konfirmasi Simpan untuk Siswa (Item 10) */}
      <AdminConfirmDialog
        open={confirmSaveOpen}
        title="Simpan Pengaturan Pulau untuk Siswa?"
        description={`Perubahan berikut akan disimpan ke server dan berlaku untuk semua siswa saat memasuki stage terkait (${dirtyStageNumbers.length} stage diubah):`}
        items={dirtyStageLabels}
        confirmLabel="Simpan untuk Siswa"
        cancelLabel="Batal"
        confirmVariant="primary"
        busy={saving}
        onConfirm={() => void handleSaveForStudents()}
        onCancel={() => setConfirmSaveOpen(false)}
      />

      {/* Dialog Konfirmasi Kembalikan Bawaan */}
      <AdminConfirmDialog
        open={confirmResetStageOpen}
        title={`Kembalikan Stage ${selectedStage} ke Bawaan?`}
        description={`Semua pengaturan musuh, kesulitan bertahap, dan peti harta di draf Stage ${selectedStage} (${currentLevel.name}) akan dikembalikan ke nilai bawaan game.`}
        confirmLabel="Kembalikan Bawaan"
        cancelLabel="Batal"
        confirmVariant="danger"
        onConfirm={handleResetCurrentStage}
        onCancel={() => setConfirmResetStageOpen(false)}
      />

      {/* Bilah Aksi Massal Banyak Stage (menempel rapi di atas bilah simpan) */}
      <AdminBulkActionBar
        selectedCount={selectedBulkStages.size}
        itemLabel="stage"
        bottomOffsetClass="bottom-[68px]"
        onClearSelection={() => setSelectedBulkStages(new Set())}
        actions={[
          {
            id: 'apply-current-stage',
            label: `Terapkan pengaturan Stage ${selectedStage}`,
            icon: <Copy className="h-4 w-4" />,
            variant: 'primary',
            showOnMobile: true,
            onClick: () => handleOpenBulkAction('terapkan_stage_ini'),
          },
          {
            id: 'apply-preset',
            label: 'Terapkan preset',
            icon: <Sliders className="h-4 w-4" />,
            variant: 'secondary',
            onClick: () => handleOpenBulkAction('terapkan_preset'),
          },
          {
            id: 'reset-default',
            label: 'Kembalikan bawaan',
            icon: <RotateCcw className="h-4 w-4" />,
            variant: 'danger',
            onClick: () => handleOpenBulkAction('kembalikan_bawaan'),
          },
        ]}
      />

      {/* Dialog Konfirmasi Aksi Massal Pengaturan Pulau */}
      <AdminConfirmDialog
        open={bulkActionDialog !== null}
        title={
          bulkActionDialog === 'terapkan_stage_ini'
            ? `Terapkan pengaturan Stage ${selectedStage} ke ${sortedBulkStageNumbers.length} stage terpilih?`
            : bulkActionDialog === 'terapkan_preset'
              ? `Terapkan preset ke ${sortedBulkStageNumbers.length} stage terpilih?`
              : `Kembalikan bawaan untuk ${sortedBulkStageNumbers.length} stage terpilih?`
        }
        description="Perubahan ini hanya memperbarui draf dan menandai stage sebagai belum disimpan. Batas musuh tetap 0–20 dan musuh yang mengejar bersamaan tetap paling banyak 2."
        items={buildBulkExampleLines(
          sortedBulkStageNumbers.map((s) => ({
            id: `Stage ${s}`,
            label: getLevelByNumber(s).name,
          }))
        )}
        confirmLabel={
          bulkActionDialog === 'terapkan_stage_ini'
            ? 'Terapkan ke Draf'
            : bulkActionDialog === 'terapkan_preset'
              ? `Terapkan Preset ${
                  bulkPresetChoice === 'mudah'
                    ? 'Mudah'
                    : bulkPresetChoice === 'sedang'
                      ? 'Sedang'
                      : 'Sulit'
                }`
              : 'Kembalikan Bawaan (Draf)'
        }
        confirmVariant={bulkActionDialog === 'kembalikan_bawaan' ? 'danger' : 'primary'}
        onConfirm={handleExecuteIslandBulkAction}
        onCancel={() => setBulkActionDialog(null)}
      >
        {bulkActionDialog === 'terapkan_preset' && (
          <div className="space-y-1.5">
            <label
              htmlFor="bulk-island-preset-select"
              className="block text-xs font-bold text-slate-200"
            >
              Pilih preset kesulitan
            </label>
            <select
              id="bulk-island-preset-select"
              value={bulkPresetChoice}
              onChange={(e) => setBulkPresetChoice(e.target.value as IslandPresetId)}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="mudah">Mudah</option>
              <option value="sedang">Sedang</option>
              <option value="sulit">Sulit</option>
            </select>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="bulk-island-part-select"
            className="block text-xs font-bold text-slate-200"
          >
            Bagian pengaturan yang diterapkan
          </label>
          <select
            id="bulk-island-part-select"
            value={bulkCopyPart}
            onChange={(e) => setBulkCopyPart(e.target.value as IslandCopyPart)}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="semuanya">Semuanya (musuh, kesulitan bertahap, peti)</option>
            <option value="musuh">Musuh saja (jumlah musuh 0–20, tingkat awal, koin)</option>
            <option value="kesulitan">Kesulitan bertahap saja</option>
            <option value="peti">Peti harta saja (jumlah &amp; isi peti)</option>
          </select>
        </div>
      </AdminConfirmDialog>

      <AdminBulkReasonModal
        open={bulkReasonModal !== null}
        title={bulkReasonModal?.title}
        summaryText={bulkReasonModal?.summary}
        skipped={bulkReasonModal?.skipped ?? []}
        onClose={() => setBulkReasonModal(null)}
      />
    </main>
  );
};
