import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Download,
  Landmark,
  LogOut,
  Menu,
  Mic,
  PowerOff,
  RefreshCw,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Swords,
  Unlock,
  Volume2,
  Store,
} from 'lucide-react';
import { getSubjectsForTier } from '../data/curriculum';
import { getLiveCultureSceneForLevel } from '../data/cultureScenes';
import { LEVELS } from '../data/levels';
import type { StageIslandConfig } from '../data/pengaturanPulau';
import { getAllPerluDicekItems, type PerluDicekKategori } from '../data/perluDicekRegistry';
import { VoiceStudioPage, type StudioTab } from '../dev/VoiceStudioPage';
import { BankSoalTab } from './BankSoalTab';
import { PengaturanPulauTab } from './PengaturanPulauTab';
import { KontenTambahanTab } from './KontenTambahanTab';
import { SponsorTab } from './SponsorTab';
import {
  loadBuatSoalJsonDraft,
  loadNaskahDraftsFromSession,
} from './AdminSessionDrafts';
import {
  ADMIN_FOCUS_RING,
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminButton,
  AdminCard,
  AdminConfirmDialog,
  AdminPaginationBar,
  AdminStatusLabel,
  AdminToastRegion,
  type AdminToastItem,
} from './AdminUi';
import {
  AdminBulkActionBar,
  AdminSelectAllBanner,
  BULK_UNDO_DURATION_MS,
  MAX_BULK_ITEMS,
  buildBulkExampleLines,
  type BulkActionDefinition,
} from './AdminBulkUi';
import type { BodyStyle, GradeLevel, PlayerProfile, SchoolTier, SubjectId } from '../types/game';
import type { AdminTestFlags } from '../utils/adminRuntime';
import { loadBankSoalAvailability } from '../utils/bankSoalRuntime';

export type AdminDashboardTab = 'uji' | 'pulau' | 'buat' | 'sponsor' | 'suara' | 'bank_soal' | 'perlu_dicek';
export type AdminLaunchMode = 'explore' | 'culture' | 'boss';

export type AdminToastInput = Omit<AdminToastItem, 'id'>;

interface AdminDashboardProps {
  activeTab: AdminDashboardTab;
  onTabChange: (tab: AdminDashboardTab) => void;
  adminProfile: PlayerProfile;
  onUpdateAdminProfile: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  onResetAdminProfile: () => void;
  testFlags: AdminTestFlags;
  onChangeTestFlags: (next: AdminTestFlags) => void;
  onLaunchStage: (
    levelNumber: number,
    mode: AdminLaunchMode,
    draftIslandConfig?: StageIslandConfig
  ) => void;
  adminIslandDraftStages: Record<number, StageIslandConfig> | null;
  onChangeAdminIslandDraftStages: (next: Record<number, StageIslandConfig>) => void;
  adminIslandSelectedStage: number;
  onSelectAdminIslandStage: (stage: number) => void;
  onLogout: () => void;
  voiceSubTab?: StudioTab;
  onVoiceSubTabChange?: (tab: StudioTab) => void;
  focusCharacterQuery?: string;
  focusSeq?: number;
  onAuthExpired: () => void;
}

const CHARACTER_CHOICES: Array<{
  label: string;
  smpAlias: string;
  bodyStyle: BodyStyle;
}> = [
  { label: 'Bima', smpAlias: 'Raka (SMP)', bodyStyle: 'putra' },
  { label: 'Laras', smpAlias: 'Kirana (SMP)', bodyStyle: 'putri' },
  { label: 'Alya', smpAlias: 'Nisa (SMP)', bodyStyle: 'hijab' },
];

const GRADE_CHOICES: GradeLevel[] = [4, 5, 6, 7, 8, 9];

function countStageTotalsFromCsv(csvText: string): Record<string, number> {
  const totals: Record<string, number> = {};
  const lines = csvText.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const firstComma = line.indexOf(',');
    if (firstComma <= 0) continue;
    const idRaw = line.slice(0, firstComma).replace(/^"|"$/g, '').trim().toLowerCase();
    const m = idRaw.match(/^(stage\d{2})\//);
    if (m) {
      totals[m[1]] = (totals[m[1]] ?? 0) + 1;
    }
  }
  return totals;
}

function getTabScopeInfo(tab: AdminDashboardTab): {
  label: string;
  tone: 'neutral' | 'gold' | 'warning';
} {
  if (tab === 'uji') {
    return { label: '🧪 Cuma uji', tone: 'neutral' };
  }
  if (tab === 'perlu_dicek') {
    return { label: '📝 Catatan admin', tone: 'neutral' };
  }
  return { label: '💾 Simpan = dipakai siswa', tone: 'gold' };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Lanjut ke fallback DOM
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  activeTab,
  onTabChange,
  adminProfile,
  onUpdateAdminProfile,
  onResetAdminProfile,
  testFlags,
  onChangeTestFlags,
  onLaunchStage,
  adminIslandDraftStages,
  onChangeAdminIslandDraftStages,
  adminIslandSelectedStage,
  onSelectAdminIslandStage,
  onLogout,
  voiceSubTab,
  onVoiceSubTabChange,
  focusCharacterQuery,
  focusSeq,
  onAuthExpired,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  // Global fixed toast state (Item 25: error messages never auto-dismiss)
  const [toasts, setToasts] = useState<AdminToastItem[]>([]);
  const toastTimersRef = useRef<Record<string, number>>({});

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = toastTimersRef.current[id];
    if (timer) {
      window.clearTimeout(timer);
      delete toastTimersRef.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (input: AdminToastInput) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const item: AdminToastItem = { id, ...input };
      setToasts((prev) => [...prev.slice(-3), item]);
      if (input.tone !== 'err') {
        const duration =
          typeof input.durationMs === 'number'
            ? input.durationMs
            : input.actionLabel || input.secondaryActionLabel
              ? 10000
              : 4500;
        toastTimersRef.current[id] = window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  useEffect(() => {
    return () => {
      for (const timer of Object.values(toastTimersRef.current)) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  // Unsaved-changes tracking across tabs for Logout confirmation (Item 9)
  const [dirtyIslandStages, setDirtyIslandStages] = useState<number[]>([]);
  const [dirtyNaskahCount, setDirtyNaskahCount] = useState<number>(
    () => Object.keys(loadNaskahDraftsFromSession()?.edits ?? {}).length
  );
  const [dirtyBuatSoalJson, setDirtyBuatSoalJson] = useState<boolean>(
    () => loadBuatSoalJsonDraft().trim().length > 0
  );
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [ujiBulkConfirm, setUjiBulkConfirm] = useState<null | 'turn_off_flags' | 'unlock_all_stages'>(null);

  // Uji Stage audio stats
  const [stageInstalledCounts, setStageInstalledCounts] = useState<Record<string, number>>({});
  const [stageTotalCounts, setStageTotalCounts] = useState<Record<string, number>>({});
  const [loadingAudioStats, setLoadingAudioStats] = useState(false);

  // Data Perlu Dicek filters, pagination, expandable details, & bulk selection (Items 22, 23, 24)
  const [perluDicekStageFilter, setPerluDicekStageFilter] = useState<string>('semua');
  const [perluDicekKategoriFilter, setPerluDicekKategoriFilter] = useState<string>('semua');
  const [perluDicekQuery, setPerluDicekQuery] = useState<string>('');
  const [perluDicekPage, setPerluDicekPage] = useState<number>(1);
  const [perluDicekPageSize, setPerluDicekPageSize] = useState<number>(25);
  const [expandedPerluDicekIds, setExpandedPerluDicekIds] = useState<Set<string>>(() => new Set());
  const [selectedPerluDicekIds, setSelectedPerluDicekIds] = useState<Set<string>>(() => new Set());
  const [perluDicekBulkConfirm, setPerluDicekBulkConfirm] = useState<null | 'copy' | 'csv'>(null);

  const allPerluDicekItems = useMemo(() => getAllPerluDicekItems(), []);

  const filteredPerluDicekItems = useMemo(() => {
    const q = perluDicekQuery.trim().toLowerCase();
    return allPerluDicekItems.filter((item) => {
      if (perluDicekStageFilter !== 'semua' && String(item.stage) !== perluDicekStageFilter) {
        return false;
      }
      if (perluDicekKategoriFilter !== 'semua' && item.kategori !== perluDicekKategoriFilter) {
        return false;
      }
      if (q) {
        const hay = `${item.nama} ${item.detail} ${item.kategori} ${item.sumber} stage ${item.stage}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPerluDicekItems, perluDicekKategoriFilter, perluDicekQuery, perluDicekStageFilter]);

  useEffect(() => {
    setPerluDicekPage(1);
  }, [perluDicekStageFilter, perluDicekKategoriFilter, perluDicekQuery, perluDicekPageSize]);

  // Item 3: Kosongkan pilihan saat filter atau tab berubah
  useEffect(() => {
    setSelectedPerluDicekIds(new Set());
  }, [activeTab, perluDicekStageFilter, perluDicekKategoriFilter, perluDicekQuery]);

  const pagedPerluDicekItems = useMemo(() => {
    const start = (perluDicekPage - 1) * perluDicekPageSize;
    return filteredPerluDicekItems.slice(start, start + perluDicekPageSize);
  }, [filteredPerluDicekItems, perluDicekPage, perluDicekPageSize]);

  const allPagePerluDicekSelected = useMemo(
    () =>
      pagedPerluDicekItems.length > 0 &&
      pagedPerluDicekItems.every((item) => selectedPerluDicekIds.has(item.id)),
    [pagedPerluDicekItems, selectedPerluDicekIds]
  );

  const selectedPerluDicekItems = useMemo(
    () => filteredPerluDicekItems.filter((item) => selectedPerluDicekIds.has(item.id)),
    [filteredPerluDicekItems, selectedPerluDicekIds]
  );

  const toggleSelectPerluDicek = (id: string) => {
    setSelectedPerluDicekIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectPagePerluDicek = () => {
    setSelectedPerluDicekIds((prev) => {
      const next = new Set(prev);
      if (allPagePerluDicekSelected) {
        pagedPerluDicekItems.forEach((item) => next.delete(item.id));
      } else {
        pagedPerluDicekItems.forEach((item) => next.add(item.id));
      }
      return next;
    });
  };

  const handleSelectAllFilteredPerluDicek = () => {
    if (filteredPerluDicekItems.length > MAX_BULK_ITEMS) {
      pushToast({
        tone: 'err',
        text: `Maksimal ${MAX_BULK_ITEMS} item untuk satu aksi massal. Persempit filter terlebih dahulu.`,
      });
      return;
    }
    setSelectedPerluDicekIds(new Set(filteredPerluDicekItems.map((item) => item.id)));
  };

  const handleConfirmPerluDicekBulk = async () => {
    if (!perluDicekBulkConfirm) return;
    const mode = perluDicekBulkConfirm;
    setPerluDicekBulkConfirm(null);
    const items = selectedPerluDicekItems;
    if (items.length === 0) return;

    if (items.length > MAX_BULK_ITEMS) {
      pushToast({
        tone: 'err',
        text: `Maksimal ${MAX_BULK_ITEMS} item per aksi massal. Persempit filter terlebih dahulu.`,
      });
      return;
    }

    if (mode === 'copy') {
      const lines = items.map(
        (it, idx) =>
          `${idx + 1}. [Stage ${it.stage}] (${it.kategori}) ${it.nama} — ${it.detail} [Sumber: ${it.sumber}]`
      );
      const ok = await copyTextSafe(lines.join('\n'));
      if (ok) {
        setSelectedPerluDicekIds(new Set());
        pushToast({
          tone: 'ok',
          text: `${items.length} berhasil disalin ke papan klip, 0 dilewati.`,
        });
      } else {
        pushToast({
          tone: 'err',
          text: 'Gagal menyalin daftar ke papan klip browser. Coba ekspor CSV sebagai alternatif.',
        });
      }
      return;
    }

    // Ekspor CSV terpilih
    const header = ['id', 'stage', 'kategori', 'nama', 'catatan', 'sumber'].join(',');
    const rows = items.map((it) =>
      [
        escapeCsvCell(it.id),
        escapeCsvCell(`Stage ${it.stage}`),
        escapeCsvCell(it.kategori),
        escapeCsvCell(it.nama),
        escapeCsvCell(it.detail),
        escapeCsvCell(it.sumber),
      ].join(',')
    );
    const csvContent = `\uFEFF${header}\n${rows.join('\n')}\n`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'data-perlu-dicek-terpilih.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setSelectedPerluDicekIds(new Set());
    pushToast({
      tone: 'ok',
      text: `${items.length} berhasil diekspor ke CSV, 0 dilewati.`,
    });
  };

  const perluDicekBulkActions = useMemo<BulkActionDefinition[]>(
    () => [
      {
        id: 'copy',
        label: 'Salin daftar terpilih',
        icon: <Copy className="h-4 w-4" />,
        variant: 'primary',
        showOnMobile: true,
        onClick: () => setPerluDicekBulkConfirm('copy'),
      },
      {
        id: 'csv',
        label: 'Ekspor CSV terpilih',
        icon: <Download className="h-4 w-4" />,
        variant: 'secondary',
        onClick: () => setPerluDicekBulkConfirm('csv'),
      },
    ],
    []
  );

  const activeTestFlagEntries = useMemo(() => {
    const entries: Array<{ id: string; label: string }> = [];
    if (testFlags.invincible) entries.push({ id: 'Kebal', label: 'HP tidak berkurang saat uji' });
    if (testFlags.showCorrectAnswer) {
      entries.push({ id: 'Tampilkan jawaban benar', label: 'Tanda jawaban benar aktif' });
    }
    if (testFlags.noTimeLimit) {
      entries.push({ id: 'Tanpa batas waktu', label: 'Timer bos dimatikan' });
    }
    return entries;
  }, [testFlags]);

  const handleConfirmUjiBulk = () => {
    if (!ujiBulkConfirm) return;
    const mode = ujiBulkConfirm;
    setUjiBulkConfirm(null);

    if (mode === 'turn_off_flags') {
      const prevFlags: AdminTestFlags = { ...testFlags };
      const activeCount = activeTestFlagEntries.length;
      onChangeTestFlags({
        invincible: false,
        showCorrectAnswer: false,
        noTimeLimit: false,
      });
      pushToast({
        tone: 'ok',
        text: `${activeCount} sakelar uji berhasil dimatikan, 0 dilewati.`,
        durationMs: BULK_UNDO_DURATION_MS,
        actionLabel: 'Urungkan',
        onAction: () => {
          onChangeTestFlags(prevFlags);
          pushToast({
            tone: 'info',
            text: 'Keadaan sakelar uji dikembalikan seperti semula.',
          });
        },
      });
      return;
    }

    // Buka semua stage (hanya di profil uji admin, tidak menyentuh progres siswa)
    const prevHighest = adminProfile.highestLevelUnlocked;
    const prevDiscovered = [...(adminProfile.discoveredCultures ?? [])];
    const allStageNumbers = LEVELS.map((lvl) => lvl.level);

    onUpdateAdminProfile((prev) => ({
      ...prev,
      highestLevelUnlocked: Math.max(LEVELS.length, prev.highestLevelUnlocked),
      discoveredCultures: Array.from(
        new Set([...(prev.discoveredCultures ?? []), ...allStageNumbers])
      ),
    }));

    pushToast({
      tone: 'ok',
      text: '20 stage berhasil dibuka di profil uji admin, 0 dilewati. Data siswa tidak berubah.',
      durationMs: BULK_UNDO_DURATION_MS,
      actionLabel: 'Urungkan',
      onAction: () => {
        onUpdateAdminProfile((prev) => ({
          ...prev,
          highestLevelUnlocked: prevHighest,
          discoveredCultures: prevDiscovered,
        }));
        pushToast({
          tone: 'info',
          text: 'Status keterbukaan stage pada profil uji admin dikembalikan.',
        });
      },
    });
  };

  const perluDicekCategories = useMemo<PerluDicekKategori[]>(() => {
    const set = new Set<PerluDicekKategori>();
    allPerluDicekItems.forEach((it) => set.add(it.kategori));
    return Array.from(set).sort();
  }, [allPerluDicekItems]);

  const togglePerluDicekDetail = (id: string) => {
    setExpandedPerluDicekIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Close mobile tab menu on Escape or outside click
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setMobileMenuOpen(false);
    };
    const onClickOutside = (ev: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(ev.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [mobileMenuOpen]);

  const loadAudioStats = useCallback(async () => {
    setLoadingAudioStats(true);
    try {
      const [indexRes, csvRes] = await Promise.all([
        fetch('/api/audio-index?stage=all', { cache: 'no-store' }),
        fetch('/audio/naskah.csv', { cache: 'no-store' }),
      ]);

      if (indexRes.ok) {
        const data = (await indexRes.json()) as { files?: string[] };
        const installedByStage: Record<string, number> = {};
        for (const f of data.files ?? []) {
          const norm = f.trim().replace(/^\/+/, '').toLowerCase();
          const m = norm.match(/^(stage\d{2})\/.+\.mp3$/);
          if (m) {
            installedByStage[m[1]] = (installedByStage[m[1]] ?? 0) + 1;
          }
        }
        setStageInstalledCounts(installedByStage);
      }

      if (csvRes.ok) {
        const csvText = await csvRes.text();
        setStageTotalCounts(countStageTotalsFromCsv(csvText));
      }
    } catch {
      // Abaikan gangguan jaringan sementara
    } finally {
      setLoadingAudioStats(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'uji') {
      void loadAudioStats();
    }
  }, [activeTab, loadAudioStats]);

  const availableSubjects = useMemo(
    () => getSubjectsForTier(adminProfile.tier, { includeUnavailable: true }),
    [adminProfile.tier]
  );

  const handleSelectCharacter = (bodyStyle: BodyStyle) => {
    const choice = CHARACTER_CHOICES.find((c) => c.bodyStyle === bodyStyle);
    onUpdateAdminProfile((prev) => ({
      ...prev,
      name: choice ? `Uji ${choice.label}` : prev.name,
      customization: {
        ...prev.customization,
        bodyStyle,
      },
    }));
  };

  const handleSelectGrade = (grade: GradeLevel) => {
    const nextTier: SchoolTier = grade <= 6 ? 'SD' : 'SMP';
    const nextSubjects = getSubjectsForTier(nextTier, { includeUnavailable: true });
    onUpdateAdminProfile((prev) => {
      const subjectStillValid = nextSubjects.some((s) => s.id === prev.subject);
      return {
        ...prev,
        tier: nextTier,
        grade,
        subject: subjectStillValid ? prev.subject : nextSubjects[0].id,
      };
    });
  };

  const handleSelectSubject = (subject: SubjectId) => {
    onUpdateAdminProfile((prev) => ({
      ...prev,
      subject,
    }));
  };

  const handleConfirmResetProfile = () => {
    onResetAdminProfile();
    setResetConfirmOpen(false);
    pushToast({
      tone: 'ok',
      text: 'Profil uji, progres adegan uji, dan cerita uji berhasil diatur ulang.',
    });
  };

  const unsavedSummaryItems = useMemo(() => {
    const items: string[] = [];
    if (dirtyIslandStages.length > 0) {
      items.push(
        `Pengaturan Pulau belum disimpan: ${dirtyIslandStages.map((n) => `Stage ${n}`).join(', ')}`
      );
    }
    const persistedNaskahCount = Math.max(
      dirtyNaskahCount,
      Object.keys(loadNaskahDraftsFromSession()?.edits ?? {}).length
    );
    if (persistedNaskahCount > 0) {
      items.push(`Suara Karakter: ${persistedNaskahCount} perubahan naskah.csv belum disimpan`);
    }
    const hasBuatSoalDraft = dirtyBuatSoalJson || loadBuatSoalJsonDraft().trim().length > 0;
    if (hasBuatSoalDraft) {
      items.push('Bank Soal (Buat Soal): teks JSON yang ditempel belum disimpan');
    }
    return items;
  }, [dirtyIslandStages, dirtyNaskahCount, dirtyBuatSoalJson]);

  const handleRequestLogout = () => {
    if (unsavedSummaryItems.length > 0) {
      setLogoutConfirmOpen(true);
      return;
    }
    onLogout();
  };

  const navTabs: Array<{
    id: AdminDashboardTab;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    emoji: string;
    count?: number;
    dirtyDot?: boolean;
  }> = useMemo(
    () => [
      {
        id: 'uji',
        label: 'Uji Main',
        shortLabel: 'Uji Main',
        emoji: '🎮',
        icon: <Compass className="h-4 w-4 shrink-0" />,
      },
      {
        id: 'pulau',
        label: 'Atur Pulau',
        shortLabel: 'Pulau',
        emoji: '🏝️',
        icon: <Sliders className="h-4 w-4 shrink-0" />,
        dirtyDot: dirtyIslandStages.length > 0,
      },
      {
        id: 'buat',
        label: 'Buat Stage & Karakter',
        shortLabel: 'Buat',
        emoji: '✨',
        icon: <Sparkles className="h-4 w-4 shrink-0" />,
      },
      {
        id: 'sponsor',
        label: 'Sponsor & Iklan',
        shortLabel: 'Sponsor',
        emoji: '🏪',
        icon: <Store className="h-4 w-4 shrink-0" />,
      },
      {
        id: 'suara',
        label: 'Suara Karakter',
        shortLabel: 'Suara',
        emoji: '🎤',
        icon: <Mic className="h-4 w-4 shrink-0" />,
        dirtyDot: dirtyNaskahCount > 0,
      },
      {
        id: 'bank_soal',
        label: 'Bank Soal',
        shortLabel: 'Soal',
        emoji: '📚',
        icon: <BookOpen className="h-4 w-4 shrink-0" />,
        dirtyDot: dirtyBuatSoalJson,
      },
      {
        id: 'perlu_dicek',
        label: `Perlu Dicek (${allPerluDicekItems.length})`,
        shortLabel: 'Cek',
        emoji: '🔍',
        count: allPerluDicekItems.length,
        icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
      },
    ],
    [allPerluDicekItems.length, dirtyBuatSoalJson, dirtyIslandStages.length, dirtyNaskahCount]
  );

  const activeNavTab = navTabs.find((t) => t.id === activeTab) ?? navTabs[0];
  const scopeInfo = getTabScopeInfo(activeTab);

  return (
    <div className="admin-kid min-h-screen overflow-x-hidden bg-[#220F5E] text-white">
      {/* Header Mode Admin: tinggi terkunci 64px (h-16) di HP, tablet, dan desktop */}
      <header className="sticky top-0 z-40 h-16 border-b-4 border-[#1A1240] bg-[#2A1373] px-3 sm:px-5">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2">
          {/* Kiri: Ikon + Judul + Label cakupan khusus desktop */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 -rotate-6 items-center justify-center rounded-2xl border-[3px] border-[#1A1240] bg-[#FFC93C] text-xl shadow-[0_3px_0_#1A1240]">
              <span aria-hidden="true">🛡️</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-lg font-bold text-[#FFC93C] lg:text-xl">
                  Mode Admin
                </h1>
              </div>
            </div>
          </div>

          {/* Tengah/Kanan: Desktop (>= 1024px) tab horizontal; Mobile/Tablet (< 1024px) satu tombol menu */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Desktop Tab Bar */}
            <nav aria-label="Tab Mode Admin" className="hidden lg:inline-flex items-center gap-1.5">
              {navTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onTabChange(tab.id)}
                    className={`relative inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border-[3px] border-[#1A1240] px-3 py-1.5 text-sm font-extrabold whitespace-nowrap transition-[transform,box-shadow,background-color] duration-150 ${ADMIN_FOCUS_RING} ${
                      isActive
                        ? '-translate-y-0.5 bg-[#FFC93C] text-[#1A1240] shadow-[0_4px_0_#1A1240]'
                        : 'bg-[#4A2BB0] text-white shadow-[0_3px_0_#1A1240] hover:-translate-y-0.5 hover:bg-[#5634C4]'
                    }`}
                  >
                    <span aria-hidden="true">{tab.emoji}</span>
                    <span>{tab.shortLabel}</span>
                    {tab.count !== undefined && (
                      <span className="rounded-full border-2 border-[#1A1240] bg-white px-1.5 text-[11px] font-black leading-4 text-[#1A1240]">
                        {tab.count}
                      </span>
                    )}
                    {tab.dirtyDot && (
                      <span
                        aria-label="Ada perubahan belum disimpan"
                        className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#1A1240] bg-[#FF6B98]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Mobile & Tablet (< 1024px) single menu button */}
            <div ref={mobileMenuRef} className="relative lg:hidden">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={mobileMenuOpen}
                aria-label={`Menu tab Mode Admin, tab aktif: ${activeNavTab.label}`}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={`inline-flex min-h-[44px] max-w-[210px] sm:max-w-[280px] items-center gap-2 rounded-2xl border-[3px] border-[#1A1240] bg-[#FFC93C] px-3 py-2 text-sm font-extrabold text-[#1A1240] shadow-[0_4px_0_#1A1240] transition ${ADMIN_FOCUS_RING}`}
              >
                <span aria-hidden="true">{activeNavTab.emoji}</span>
                <span className="truncate">{activeNavTab.shortLabel}</span>
                {activeNavTab.dirtyDot && (
                  <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#1A1240] bg-[#FF6B98]" />
                )}
                {mobileMenuOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" />
                )}
              </button>

              {mobileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Daftar tab Mode Admin"
                  className="absolute right-0 mt-2 w-64 space-y-1.5 rounded-[22px] border-4 border-[#1A1240] bg-[#34198C] p-2 shadow-[0_6px_0_#1A1240]"
                >
                  {navTabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="menuitem"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          onTabChange(tab.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl border-[3px] border-[#1A1240] px-3 py-2 text-left text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                          isActive ? 'bg-[#FFC93C] text-[#1A1240]' : 'bg-[#4A2BB0] text-white hover:bg-[#5634C4]'
                        }`}
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <span aria-hidden="true">{tab.emoji}</span>
                          <span className="truncate">{tab.label}</span>
                        </span>
                        {tab.dirtyDot && (
                          <span className="rounded-full border-2 border-[#1A1240] bg-[#FF6B98] px-1.5 text-[11px] font-black text-white">
                            Draf
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tombol Keluar */}
            <AdminButton
              variant="secondary"
              onClick={handleRequestLogout}
              aria-label="Keluar dari Mode Admin"
              title="Keluar dari Mode Admin"
              className="px-2.5 lg:px-3.5 shrink-0"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className="hidden lg:inline">Keluar</span>
            </AdminButton>
          </div>
        </div>
      </header>

      {/* Bar cakupan tab ringkas untuk layar < 1280px agar admin selalu tahu dampaknya */}
      <div className="px-4 pt-4 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <AdminStatusLabel tone={scopeInfo.tone}>{scopeInfo.label}</AdminStatusLabel>
          {unsavedSummaryItems.length > 0 && (
            <AdminStatusLabel tone="warning">📝 Ada draf belum disimpan</AdminStatusLabel>
          )}
        </div>
      </div>

      {activeTab === 'uji' ? (
        <main className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6">
          {/* Pengaturan Profil Uji & Sakelar Uji */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Profil Uji */}
            <AdminCard className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="kid-stamp" aria-hidden="true">🧑‍🎓</span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">Pemain Uji</h2>
                    <p className="text-sm font-semibold text-white/75">Semua stage terbuka. Progres siswa aman.</p>
                  </div>
                </div>
                <AdminButton
                  variant="danger"
                  onClick={() => setResetConfirmOpen(true)}
                  className="shrink-0"
                  title="Kembalikan pemain uji ke awal"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </AdminButton>
              </div>

              {/* Pilihan Karakter */}
              <div className="grid grid-cols-3 gap-2.5">
                {CHARACTER_CHOICES.map((ch) => {
                  const active = adminProfile.customization.bodyStyle === ch.bodyStyle;
                  const emoji = ch.bodyStyle === 'putra' ? '👦' : ch.bodyStyle === 'putri' ? '👧' : '🧕';
                  return (
                    <button
                      key={ch.bodyStyle}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectCharacter(ch.bodyStyle)}
                      className={`flex flex-col items-center gap-1 rounded-[20px] border-[3px] border-[#1A1240] px-2 py-3 transition-[transform,box-shadow,background-color] duration-150 ${ADMIN_FOCUS_RING} ${
                        active
                          ? '-translate-y-1 bg-[#FFC93C] text-[#1A1240] shadow-[0_6px_0_#1A1240]'
                          : 'bg-[#4A2BB0] text-white shadow-[0_4px_0_#1A1240] hover:-translate-y-0.5'
                      }`}
                    >
                      <span className="text-3xl leading-none" aria-hidden="true">{emoji}</span>
                      <span className="font-display text-base font-bold">
                        {adminProfile.tier === 'SMP' ? ch.smpAlias.replace(' (SMP)', '') : ch.label}
                      </span>
                      <span className={`text-[11px] font-extrabold capitalize ${active ? 'text-[#1A1240]/70' : 'text-white/70'}`}>
                        {ch.bodyStyle}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Pilihan Kelas 4-9 */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 font-display text-sm font-bold text-white/80">🎒 Kelas</span>
                {GRADE_CHOICES.map((g) => {
                  const active = adminProfile.grade === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={active}
                      title={g <= 6 ? `SD Kelas ${g}` : `SMP Kelas ${g}`}
                      onClick={() => handleSelectGrade(g)}
                      className={`h-11 w-11 rounded-full border-[3px] border-[#1A1240] font-display text-lg font-bold transition-[transform,box-shadow,background-color] duration-150 ${ADMIN_FOCUS_RING} ${
                        active
                          ? '-translate-y-0.5 bg-[#3DDC97] text-[#1A1240] shadow-[0_4px_0_#1A1240]'
                          : g <= 6
                            ? 'bg-[#E0245A] text-white shadow-[0_3px_0_#1A1240] hover:-translate-y-0.5'
                            : 'bg-[#3B82F6] text-white shadow-[0_3px_0_#1A1240] hover:-translate-y-0.5'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
                <AdminStatusLabel tone="gold" className="ml-1">
                  {adminProfile.tier}
                </AdminStatusLabel>
              </div>

              {/* Pilihan Mata Pelajaran */}
              <div className="flex items-center gap-2">
                <label htmlFor="admin-subject-select" className="shrink-0 font-display text-sm font-bold text-white/80">
                  📖 Mapel
                </label>
                <select
                  id="admin-subject-select"
                  value={adminProfile.subject}
                  onChange={(e) => handleSelectSubject(e.target.value as SubjectId)}
                  className={ADMIN_SELECT_CLASS}
                >
                  {availableSubjects.map((subj) => (
                    <option key={subj.id} value={subj.id}>
                      {subj.name}
                    </option>
                  ))}
                </select>
              </div>
            </AdminCard>

            {/* Sakelar Pengujian */}
            <AdminCard className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="kid-stamp" aria-hidden="true">🎮</span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">Trik Uji</h2>
                    <p className="text-sm font-semibold text-white/75">Cuma aktif di Mode Admin.</p>
                  </div>
                </div>
                <AdminButton
                  variant="secondary"
                  disabled={activeTestFlagEntries.length === 0}
                  disabledReason="Semua trik sudah mati"
                  onClick={() => setUjiBulkConfirm('turn_off_flags')}
                  className="shrink-0"
                >
                  <PowerOff className="h-4 w-4" />
                  <span>Matikan semua</span>
                </AdminButton>
              </div>

              <div className="space-y-2.5 pt-1">
                {(
                  [
                    { key: 'invincible', emoji: '🛡️', label: 'Kebal', desc: 'HP tidak berkurang' },
                    { key: 'showCorrectAnswer', emoji: '💡', label: 'Lihat Jawaban', desc: 'Jawaban benar ditandai' },
                    { key: 'noTimeLimit', emoji: '⏱️', label: 'Tanpa Waktu', desc: 'Timer bos mati' },
                  ] as const
                ).map((item) => {
                  const checked = testFlags[item.key];
                  return (
                    <label
                      key={item.key}
                      htmlFor={`admin-flag-${item.key}`}
                      className={`flex cursor-pointer items-center gap-3 rounded-[20px] border-[3px] border-[#1A1240] p-3 shadow-[0_4px_0_#1A1240] transition-colors ${
                        checked ? 'bg-[#155C4C]' : 'bg-[#4A2BB0] hover:bg-[#5634C4]'
                      }`}
                    >
                      <span className="text-2xl leading-none" aria-hidden="true">{item.emoji}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-base font-bold text-white">{item.label}</span>
                        <span className="block text-xs font-semibold text-white/75">{item.desc}</span>
                      </span>
                      <input
                        id={`admin-flag-${item.key}`}
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          onChangeTestFlags({
                            ...testFlags,
                            [item.key]: e.target.checked,
                          })
                        }
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`relative h-8 w-14 shrink-0 rounded-full border-[3px] border-[#1A1240] transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-amber-400 ${
                          checked ? 'bg-[#3DDC97]' : 'bg-[#2A1373]'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full border-[3px] border-[#1A1240] bg-white transition-all ${
                            checked ? 'left-[26px]' : 'left-0.5'
                          }`}
                        />
                      </span>
                    </label>
                  );
                })}
              </div>
            </AdminCard>
          </div>

          {/* Daftar Stage 1 - 20 */}
          <AdminCard>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="kid-stamp" aria-hidden="true">🗺️</span>
                <h2 className="font-display text-xl font-bold text-white">Pilih Stage</h2>
                <AdminStatusLabel tone="gold">1–20</AdminStatusLabel>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AdminButton variant="secondary" onClick={() => setUjiBulkConfirm('unlock_all_stages')}>
                  <Unlock className="h-4 w-4" />
                  <span>Buka semua</span>
                </AdminButton>
                <AdminButton
                  variant="secondary"
                  onClick={() => void loadAudioStats()}
                  disabled={loadingAudioStats}
                  disabledReason="Sedang memuat jumlah MP3"
                  title="Hitung ulang file suara"
                >
                  <RefreshCw className={`h-4 w-4 ${loadingAudioStats ? 'animate-spin' : ''}`} />
                  <span>Cek MP3</span>
                </AdminButton>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {LEVELS.map((lvl) => {
                const stKey = `stage${String(lvl.level).padStart(2, '0')}`;
                const installed = stageInstalledCounts[stKey] ?? 0;
                const total = stageTotalCounts[stKey] ?? 0;
                const hasLiveCulture = Boolean(getLiveCultureSceneForLevel(lvl.level));
                const shortName = lvl.name.split(',')[0];

                return (
                  <div
                    key={lvl.level}
                    className="flex flex-col justify-between gap-3 rounded-[22px] border-[3px] border-[#1A1240] bg-[#4A2BB0] p-3.5 shadow-[0_5px_0_#1A1240]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-[#1A1240] bg-[#FFC93C] font-display text-lg font-bold text-[#1A1240] shadow-[0_3px_0_#1A1240]">
                        {lvl.level}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-base font-bold text-white" title={lvl.name}>
                          {shortName}
                        </h3>
                        <p className="truncate text-xs font-semibold text-white/75" title={lvl.bossName}>
                          👹 {lvl.bossName}
                        </p>
                      </div>
                      <AdminStatusLabel
                        tone={installed > 0 ? 'success' : 'neutral'}
                        className="shrink-0"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{total > 0 ? `${installed}/${total}` : installed}</span>
                      </AdminStatusLabel>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <AdminButton variant="primary" className="px-2" onClick={() => onLaunchStage(lvl.level, 'explore')}>
                        <Compass className="h-4 w-4" />
                        <span>Main</span>
                      </AdminButton>
                      <AdminButton
                        variant="secondary"
                        className="px-2"
                        disabled={!hasLiveCulture}
                        disabledReason="Adegan budaya belum dibuat"
                        title="Adegan Budaya"
                        onClick={() => onLaunchStage(lvl.level, 'culture')}
                      >
                        <Landmark className="h-4 w-4" />
                        <span>Budaya</span>
                      </AdminButton>
                      <AdminButton variant="danger" className="px-2" onClick={() => onLaunchStage(lvl.level, 'boss')}>
                        <Swords className="h-4 w-4" />
                        <span>Bos</span>
                      </AdminButton>
                    </div>
                  </div>
                );
              })}
            </div>
          </AdminCard>
        </main>
      ) : activeTab === 'pulau' ? (
        <PengaturanPulauTab
          adminProfile={adminProfile}
          draftStages={adminIslandDraftStages}
          onChangeDraftStages={onChangeAdminIslandDraftStages}
          selectedStage={adminIslandSelectedStage}
          onSelectStage={onSelectAdminIslandStage}
          onTestDraftStage={(stage, config) => onLaunchStage(stage, 'explore', config)}
          onDirtyStagesChange={setDirtyIslandStages}
          onPushToast={pushToast}
          onAuthExpired={onAuthExpired}
        />
      ) : activeTab === 'buat' ? (
        <KontenTambahanTab
          onPushToast={pushToast}
          onAuthExpired={onAuthExpired}
          onLaunchStage={(stage, mode) => onLaunchStage(stage, mode)}
        />
      ) : activeTab === 'sponsor' ? (
        <SponsorTab onPushToast={pushToast} onAuthExpired={onAuthExpired} />
      ) : activeTab === 'suara' ? (
        <VoiceStudioPage
          embeddedInAdmin
          initialSubTab={voiceSubTab}
          onSubTabChange={onVoiceSubTabChange}
          focusCharacterQuery={focusCharacterQuery}
          focusSeq={focusSeq}
          onDirtyNaskahCountChange={setDirtyNaskahCount}
          onPushToast={pushToast}
          onAuthExpired={onAuthExpired}
          onBack={() => onTabChange('uji')}
        />
      ) : activeTab === 'bank_soal' ? (
        <BankSoalTab
          onAuthExpired={onAuthExpired}
          onBankSoalChanged={() => void loadBankSoalAvailability()}
          onBuatSoalJsonDirtyChange={setDirtyBuatSoalJson}
          onPushToast={pushToast}
        />
      ) : (
        <main
          className={`mx-auto max-w-[1440px] space-y-4 p-4 sm:p-6 ${
            selectedPerluDicekIds.size > 0 ? 'pb-24' : ''
          }`}
        >
          <AdminCard accent="gold" className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="kid-stamp" aria-hidden="true">🔍</span>
                  <h2 className="font-display text-xl font-bold text-white">
                    Data Perlu Dicek
                  </h2>
                  <AdminStatusLabel tone="gold">
                    {filteredPerluDicekItems.length} / {allPerluDicekItems.length} item
                  </AdminStatusLabel>
                </div>
                <p className="mt-1 text-sm font-semibold text-white/75">
                  Centang untuk salin atau unduh CSV. Siswa tidak melihat ini.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="perlu-dicek-stage-filter"
                  className="mb-1.5 block text-xs font-bold text-slate-200"
                >
                  🗺️ Stage
                </label>
                <select
                  id="perlu-dicek-stage-filter"
                  value={perluDicekStageFilter}
                  onChange={(e) => setPerluDicekStageFilter(e.target.value)}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">Semua stage</option>
                  {LEVELS.map((lvl) => (
                    <option key={lvl.level} value={String(lvl.level)}>
                      Stage {lvl.level} · {lvl.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="perlu-dicek-kategori-filter"
                  className="mb-1.5 block text-xs font-bold text-slate-200"
                >
                  🏷️ Kategori
                </label>
                <select
                  id="perlu-dicek-kategori-filter"
                  value={perluDicekKategoriFilter}
                  onChange={(e) => setPerluDicekKategoriFilter(e.target.value)}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">Semua kategori</option>
                  {perluDicekCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="perlu-dicek-search"
                  className="mb-1.5 block text-xs font-bold text-slate-200"
                >
                  🔎 Cari
                </label>
                <input
                  id="perlu-dicek-search"
                  type="search"
                  value={perluDicekQuery}
                  onChange={(e) => setPerluDicekQuery(e.target.value)}
                  placeholder="Ketik nama…"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <AdminPaginationBar
              idPrefix="perlu-dicek-top"
              totalItems={filteredPerluDicekItems.length}
              page={perluDicekPage}
              pageSize={perluDicekPageSize}
              onPageChange={setPerluDicekPage}
              onPageSizeChange={setPerluDicekPageSize}
              itemLabel="item perlu dicek"
            />

            <AdminSelectAllBanner
              currentPageCount={pagedPerluDicekItems.length}
              allOnPageSelected={allPagePerluDicekSelected}
              selectedCount={selectedPerluDicekIds.size}
              totalFilteredCount={filteredPerluDicekItems.length}
              itemLabel="catatan perlu dicek"
              onSelectAllFiltered={handleSelectAllFilteredPerluDicek}
              onClearSelection={() => setSelectedPerluDicekIds(new Set())}
              onLimitExceeded={() =>
                pushToast({
                  tone: 'err',
                  text: `Maksimal ${MAX_BULK_ITEMS} item untuk satu aksi massal. Persempit filter terlebih dahulu.`,
                })
              }
            />

            {/* Tampilan Desktop: Tabel dengan kepala menempel, kotak centang, & detail file */}
            <div className="hidden md:block max-h-[65vh] overflow-auto rounded-2xl border-[3px] border-[#1A1240]">
              <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                  <tr>
                    <th className="w-11 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        aria-label="Pilih semua di halaman ini"
                        checked={allPagePerluDicekSelected}
                        disabled={pagedPerluDicekItems.length === 0}
                        onChange={toggleSelectPagePerluDicek}
                        className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                      />
                    </th>
                    <th className="px-3.5 py-3 font-bold">Stage</th>
                    <th className="px-3.5 py-3 font-bold">Kategori</th>
                    <th className="px-3.5 py-3 font-bold">Item</th>
                    <th className="px-3.5 py-3 font-bold">Catatan</th>
                    <th className="px-3.5 py-3 font-bold text-right">File</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 bg-[#081121]">
                  {pagedPerluDicekItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-300">
                        🎉 Tidak ada yang cocok.
                      </td>
                    </tr>
                  ) : (
                    pagedPerluDicekItems.map((item) => {
                      const isExpanded = expandedPerluDicekIds.has(item.id);
                      const isSelected = selectedPerluDicekIds.has(item.id);
                      return (
                        <React.Fragment key={item.id}>
                          <tr
                            className={
                              isSelected ? 'bg-amber-950/25 hover:bg-amber-950/35' : 'hover:bg-slate-900/60'
                            }
                          >
                            <td className="px-3 py-3 text-center align-top">
                              <input
                                type="checkbox"
                                aria-label={`Pilih catatan ${item.id}`}
                                checked={isSelected}
                                onChange={() => toggleSelectPerluDicek(item.id)}
                                className={`mt-0.5 h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                              />
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-3 align-top font-mono text-xs font-bold text-amber-300">
                              Stage {item.stage}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-3 align-top">
                              <AdminStatusLabel tone="gold">{item.kategori}</AdminStatusLabel>
                            </td>
                            <td className="px-3.5 py-3 align-top font-bold text-white">
                              {item.nama}
                            </td>
                            <td className="px-3.5 py-3 align-top text-slate-200 leading-relaxed">
                              {item.detail}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-3 align-top text-right">
                              <AdminButton
                                variant="secondary"
                                aria-expanded={isExpanded}
                                onClick={() => togglePerluDicekDetail(item.id)}
                                className="px-3 text-xs"
                              >
                                <span>{isExpanded ? 'Tutup' : 'Sumber'}</span>
                                {isExpanded ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </AdminButton>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-slate-950/70">
                              <td colSpan={6} className="px-4 py-3 text-xs text-slate-300">
                                <span className="font-bold text-slate-200">📄 </span>
                                <span className="font-mono text-amber-200">{item.sumber}</span>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Tampilan HP (< md): Kartu mudah dibaca dengan kotak centang */}
            <div className="space-y-3 md:hidden">
              {pagedPerluDicekItems.length > 0 && (
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#081121] px-3.5 py-2 text-xs font-bold text-slate-200">
                  <input
                    type="checkbox"
                    aria-label="Pilih semua di halaman ini"
                    checked={allPagePerluDicekSelected}
                    onChange={toggleSelectPagePerluDicek}
                    className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                  />
                  <span>Pilih semua di halaman ini ({pagedPerluDicekItems.length})</span>
                </label>
              )}

              {pagedPerluDicekItems.length === 0 ? (
                <div className="rounded-xl border border-slate-700/80 bg-[#081121] p-6 text-center text-sm text-slate-300">
                  🎉 Tidak ada yang cocok.
                </div>
              ) : (
                pagedPerluDicekItems.map((item) => {
                  const isExpanded = expandedPerluDicekIds.has(item.id);
                  const isSelected = selectedPerluDicekIds.has(item.id);
                  return (
                    <article
                      key={item.id}
                      className={`rounded-xl border p-4 space-y-2.5 ${
                        isSelected
                          ? 'border-amber-400/60 bg-amber-950/20'
                          : 'border-slate-700/80 bg-[#081121]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            aria-label={`Pilih catatan ${item.id}`}
                            checked={isSelected}
                            onChange={() => toggleSelectPerluDicek(item.id)}
                            className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                          />
                          <span className="font-mono text-xs font-bold text-amber-300">
                            Stage {item.stage}
                          </span>
                        </label>
                        <AdminStatusLabel tone="gold">{item.kategori}</AdminStatusLabel>
                      </div>
                      <h3 className="text-sm font-extrabold text-white">{item.nama}</h3>
                      <p className="text-sm text-slate-200 leading-relaxed">{item.detail}</p>
                      <div className="pt-1">
                        <AdminButton
                          variant="secondary"
                          fullWidth
                          aria-expanded={isExpanded}
                          onClick={() => togglePerluDicekDetail(item.id)}
                        >
                          <span>{isExpanded ? 'Tutup' : '📄 Lihat file'}</span>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </AdminButton>
                      </div>
                      {isExpanded && (
                        <div className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 break-all">
                          <span className="font-bold text-slate-200">File data: </span>
                          <span className="font-mono text-amber-200">{item.sumber}</span>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>

            {filteredPerluDicekItems.length > perluDicekPageSize && (
              <AdminPaginationBar
                idPrefix="perlu-dicek-bottom"
                totalItems={filteredPerluDicekItems.length}
                page={perluDicekPage}
                pageSize={perluDicekPageSize}
                onPageChange={setPerluDicekPage}
                onPageSizeChange={setPerluDicekPageSize}
                itemLabel="item perlu dicek"
              />
            )}
          </AdminCard>

          <AdminBulkActionBar
            selectedCount={selectedPerluDicekIds.size}
            itemLabel="catatan perlu dicek"
            actions={perluDicekBulkActions}
            onClearSelection={() => setSelectedPerluDicekIds(new Set())}
          />
        </main>
      )}

      {/* Dialog Konfirmasi Keluar saat masih ada perubahan belum disimpan (Item 9) */}
      <AdminConfirmDialog
        open={logoutConfirmOpen}
        title="Keluar dari Mode Admin?"
        description="Ada draf belum disimpan. Kalau keluar, draf ini hilang:"
        items={unsavedSummaryItems}
        confirmLabel="Keluar & Buang"
        cancelLabel="Batal"
        confirmVariant="danger"
        onConfirm={() => {
          setLogoutConfirmOpen(false);
          onLogout();
        }}
        onCancel={() => setLogoutConfirmOpen(false)}
      />

      {/* Dialog Konfirmasi Atur Ulang Profil Uji */}
      <AdminConfirmDialog
        open={resetConfirmOpen}
        title="Reset Pemain Uji?"
        description="Pemain uji balik ke awal. Data siswa aman."
        confirmLabel="Reset"
        cancelLabel="Batal"
        confirmVariant="danger"
        onConfirm={handleConfirmResetProfile}
        onCancel={() => setResetConfirmOpen(false)}
      />

      {/* Dialog Konfirmasi Aksi Massal Uji Stage (Item 23) */}
      <AdminConfirmDialog
        open={ujiBulkConfirm !== null}
        title={
          ujiBulkConfirm === 'turn_off_flags'
            ? 'Matikan Semua Trik?'
            : 'Buka Semua 20 Stage?'
        }
        description={
          ujiBulkConfirm === 'turn_off_flags'
            ? `${activeTestFlagEntries.length} trik uji akan dimatikan.`
            : 'Semua stage terbuka untuk pemain uji. Progres siswa aman.'
        }
        items={
          ujiBulkConfirm === 'turn_off_flags'
            ? buildBulkExampleLines(activeTestFlagEntries)
            : buildBulkExampleLines(
                LEVELS.map((lvl) => ({ id: `Stage ${lvl.level}`, label: lvl.name }))
              )
        }
        confirmLabel={
          ujiBulkConfirm === 'turn_off_flags' ? 'Matikan' : 'Buka Semua'
        }
        cancelLabel="Batal"
        confirmVariant={ujiBulkConfirm === 'turn_off_flags' ? 'danger' : 'primary'}
        onConfirm={handleConfirmUjiBulk}
        onCancel={() => setUjiBulkConfirm(null)}
      />

      {/* Dialog Konfirmasi Aksi Massal Data Perlu Dicek (Item 22) */}
      <AdminConfirmDialog
        open={perluDicekBulkConfirm !== null}
        title={
          perluDicekBulkConfirm === 'copy'
            ? `Salin ${selectedPerluDicekItems.length} Catatan?`
            : `Unduh ${selectedPerluDicekItems.length} Catatan (CSV)?`
        }
        description={
          perluDicekBulkConfirm === 'copy'
            ? 'Daftar akan disalin ke papan klip.'
            : 'Daftar akan diunduh sebagai file CSV.'
        }
        items={buildBulkExampleLines(
          selectedPerluDicekItems.map((it) => ({
            id: `Stage ${it.stage} · ${it.kategori}`,
            label: it.nama,
          }))
        )}
        confirmLabel={perluDicekBulkConfirm === 'copy' ? 'Salin Daftar' : 'Unduh CSV'}
        cancelLabel="Batal"
        confirmVariant="primary"
        onConfirm={() => void handleConfirmPerluDicekBulk()}
        onCancel={() => setPerluDicekBulkConfirm(null)}
      />

      {/* Notifikasi mengambang di pojok kanan bawah (Item 25) */}
      <AdminToastRegion toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
