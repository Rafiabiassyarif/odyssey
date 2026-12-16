import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  Eye,
  FileJson,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import {
  getAllCurriculumQuestions,
  getSubjectById,
  SUBJECTS,
  type TaggedQuestion,
} from '../data/curriculum';
import {
  ACUAN_CP_LABEL,
  getFaseUntukKelas,
  getMataPelajaranUntukKelas,
  PETA_KURIKULUM_BAWAAN,
  type PetaKurikulumItem,
  type StatusPetaKurikulum,
} from '../data/petaKurikulum';
import {
  SMP_PANCASILA_MIN_APPROVED,
  TARGET_SOAL_PER_KELAS_MAPEL,
  VALID_GRADES,
  validateBankSoalInput,
  validatePetaKurikulumPatch,
  validateReviewerName,
  type AsalSoal,
  type BankSoalImportMode,
  type BankSoalImportResponse,
  type BankSoalItem,
  type StatusSoal,
} from '../data/bankSoalValidation';
import type { GradeLevel, QuestionItem, SubjectId } from '../types/game';
import { buildWrongAnswerGuidance } from '../utils/learningProgress';
import { BuatSoalSection } from './BuatSoalSection';
import type { AdminToastInput } from './AdminDashboard';
import {
  loadAdminNavState,
  loadAdminReviewerName,
  saveAdminNavState,
  saveAdminReviewerName,
} from './AdminSessionDrafts';
import {
  AdminBulkActionBar,
  AdminBulkReasonModal,
  AdminSelectAllBanner,
  BULK_UNDO_DURATION_MS,
  MAX_BULK_ITEMS,
  buildBulkExampleLines,
  type BulkSkippedEntry,
} from './AdminBulkUi';
import {
  ADMIN_FOCUS_RING,
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminButton,
  AdminCard,
  AdminConfirmDialog,
  AdminPaginationBar,
  AdminStatusLabel,
} from './AdminUi';

interface BankSoalTabProps {
  onAuthExpired: () => void;
  onBankSoalChanged?: () => void;
  onBuatSoalJsonDirtyChange?: (dirty: boolean) => void;
  onPushToast?: (toast: AdminToastInput) => void;
}

type SubTab = 'soal' | 'buat' | 'peta';

interface UnifiedQuestionRow {
  id: string;
  isBuiltin: boolean;
  kodePeta: string;
  kelasList: GradeLevel[];
  kelasUtama: GradeLevel;
  mataPelajaran: SubjectId;
  topik: string;
  tingkat: 1 | 2 | 3 | 4;
  pertanyaan: string;
  pilihan: [string, string, string, string];
  indeksBenar: 0 | 1 | 2 | 3;
  penjelasan: string;
  contohSingkat: string;
  status: StatusSoal;
  asal: AsalSoal;
  diubahPada: string;
  rawCustom?: BankSoalItem;
}

interface SummaryCellItem {
  kelas: GradeLevel;
  mataPelajaran: SubjectId;
  mapelName: string;
  t1: number;
  t2: number;
  t3: number;
  t4: number;
  totalAktif: number;
  aktifTambahan: number;
  draf: number;
  nonaktif: number;
  kurangDariTarget: boolean;
  isSmpPancasila: boolean;
  smpPancasilaSiap: boolean;
}

interface QuestionFormState {
  id?: string;
  kelas: GradeLevel;
  mataPelajaran: SubjectId;
  kodePeta: string;
  topik: string;
  tingkat: 1 | 2 | 3 | 4;
  pertanyaan: string;
  pilihan: [string, string, string, string];
  indeksBenar: 0 | 1 | 2 | 3;
  penjelasan: string;
  contohSingkat: string;
  status: StatusSoal;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const DIFFICULTY_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Tingkat 1 (Dasar)',
  2: 'Tingkat 2 (Menengah)',
  3: 'Tingkat 3 (Lanjut)',
  4: 'Tingkat 4 (Tantangan)',
};

function formatWaktuSingkat(iso?: string): string {
  if (!iso) return 'Belum pernah diubah';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function createEmptyQuestionForm(
  defaultKelas: GradeLevel = 4,
  defaultMapel?: SubjectId
): QuestionFormState {
  const validMapels = getMataPelajaranUntukKelas(defaultKelas);
  const mapel =
    defaultMapel && validMapels.includes(defaultMapel) ? defaultMapel : validMapels[0];
  return {
    kelas: defaultKelas,
    mataPelajaran: mapel,
    kodePeta: '',
    topik: '',
    tingkat: 1,
    pertanyaan: '',
    pilihan: ['', '', '', ''],
    indeksBenar: 0,
    penjelasan: '',
    contohSingkat: '',
    status: 'Draf',
  };
}

function getMatrixCellStatus(totalAktif: number): {
  label: 'Cukup' | 'Hampir' | 'Kurang';
  cellClass: string;
  textClass: string;
} {
  if (totalAktif >= TARGET_SOAL_PER_KELAS_MAPEL) {
    return {
      label: 'Cukup',
      cellClass:
        'border-emerald-500/45 bg-emerald-950/55 text-emerald-100 hover:border-emerald-400',
      textClass: 'text-emerald-300',
    };
  }
  if (totalAktif >= 40) {
    return {
      label: 'Hampir',
      cellClass: 'border-amber-500/45 bg-amber-950/55 text-amber-100 hover:border-amber-400',
      textClass: 'text-amber-300',
    };
  }
  return {
    label: 'Kurang',
    cellClass: 'border-rose-500/50 bg-rose-950/55 text-rose-100 hover:border-rose-400',
    textClass: 'text-rose-300',
  };
}

export const BankSoalTab: React.FC<BankSoalTabProps> = ({
  onAuthExpired,
  onBankSoalChanged,
  onBuatSoalJsonDirtyChange,
  onPushToast,
}) => {
  const [subTab, setSubTabState] = useState<SubTab>(() => loadAdminNavState().bankSoalSubTab);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [reviewerName, setReviewerNameState] = useState<string>(() => loadAdminReviewerName());

  const reviewerInputRef = useRef<HTMLInputElement | null>(null);
  const questionListRef = useRef<HTMLDivElement | null>(null);

  const setSubTab = useCallback((next: SubTab) => {
    setSubTabState(next);
    saveAdminNavState({ bankSoalSubTab: next });
  }, []);

  const setReviewerName = useCallback((next: string) => {
    setReviewerNameState(next);
    saveAdminReviewerName(next);
  }, []);

  const focusReviewerInput = useCallback(() => {
    reviewerInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => reviewerInputRef.current?.focus(), 180);
  }, []);

  // Server data
  const [customQuestions, setCustomQuestions] = useState<BankSoalItem[]>([]);
  const [disabledBuiltinIds, setDisabledBuiltinIds] = useState<string[]>([]);
  const [bankUpdatedAt, setBankUpdatedAt] = useState<string>('');
  const [petaItems, setPetaItems] = useState<PetaKurikulumItem[]>(PETA_KURIKULUM_BAWAAN);
  const [petaUpdatedAt, setPetaUpdatedAt] = useState<string>('');

  // Ringkasan matrix visibility & selected cell detail
  const [showSummaryTable, setShowSummaryTable] = useState<boolean>(true);
  const [selectedMatrixKey, setSelectedMatrixKey] = useState<string | null>(null);

  // Question list filters & pagination
  const [filterKelas, setFilterKelas] = useState<string>('semua');
  const [filterMapel, setFilterMapel] = useState<string>('semua');
  const [filterTopik, setFilterTopik] = useState<string>('semua');
  const [filterTingkat, setFilterTingkat] = useState<string>('semua');
  const [filterStatus, setFilterStatus] = useState<string>('semua');
  const [filterAsal, setFilterAsal] = useState<string>('semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<Record<string, boolean>>({});

  // Bulk selection & dialogs for Bank Soal (Items 1-11)
  type BankSoalBulkAction =
    | 'setujui'
    | 'jadikan_draf'
    | 'nonaktifkan'
    | 'ubah_tingkat'
    | 'ekspor'
    | 'hapus';
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(() => new Set());
  const [bulkConfirmAction, setBulkConfirmAction] = useState<BankSoalBulkAction | null>(null);
  const [bulkTargetTingkat, setBulkTargetTingkat] = useState<1 | 2 | 3 | 4>(2);
  const [bulkBusy, setBulkBusy] = useState<boolean>(false);
  const [bulkReasonModal, setBulkReasonModal] = useState<{
    title: string;
    summary: string;
    skipped: BulkSkippedEntry[];
  } | null>(null);

  // Peta Kurikulum filters & pagination
  const [petaFaseFilter, setPetaFaseFilter] = useState<string>('semua');
  const [petaKelasFilter, setPetaKelasFilter] = useState<string>('semua');
  const [petaMapelFilter, setPetaMapelFilter] = useState<string>('semua');
  const [petaStatusFilter, setPetaStatusFilter] = useState<string>('semua');
  const [petaQuery, setPetaQuery] = useState<string>('');
  const [petaPage, setPetaPage] = useState<number>(1);
  const [petaPageSize, setPetaPageSize] = useState<number>(25);
  const [selectedPetaKodes, setSelectedPetaKodes] = useState<Set<string>>(() => new Set());
  const [petaBulkConfirmStatus, setPetaBulkConfirmStatus] =
    useState<StatusPetaKurikulum | null>(null);
  const [petaBulkBusy, setPetaBulkBusy] = useState<boolean>(false);

  // Modals
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [formState, setFormState] = useState<QuestionFormState>(() => createEmptyQuestionForm());
  const [formError, setFormError] = useState<string | null>(null);

  const [previewQuestion, setPreviewQuestion] = useState<QuestionItem | null>(null);
  const [previewMeta, setPreviewMeta] = useState<{
    kelasLabel: string;
    mapelName: string;
    status: StatusSoal;
    id: string;
  } | null>(null);
  const [previewSelectedIdx, setPreviewSelectedIdx] = useState<number | null>(null);

  const [importOpen, setImportOpen] = useState<boolean>(false);
  const [importMode, setImportMode] = useState<BankSoalImportMode>('impor_luar');
  const [importRawText, setImportRawText] = useState<string>('');
  const [importFileName, setImportFileName] = useState<string>('');
  const [importPreview, setImportPreview] = useState<BankSoalImportResponse | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importBusy, setImportBusy] = useState<boolean>(false);

  const [editingPeta, setEditingPeta] = useState<PetaKurikulumItem | null>(null);
  const [petaDraft, setPetaDraft] = useState<{
    elemenCp: string;
    topik: string;
    tujuanPembelajaran: string;
    teksCpResmi: string;
    status: StatusPetaKurikulum;
  } | null>(null);
  const [petaFormError, setPetaFormError] = useState<string | null>(null);

  const showToast = useCallback(
    (tone: 'ok' | 'err', text: string, action?: { label: string; onAction: () => void }) => {
      if (onPushToast) {
        onPushToast({
          tone,
          text,
          actionLabel: action?.label,
          onAction: action?.onAction,
        });
      } else {
        setNotice({ tone, text });
      }
    },
    [onPushToast]
  );

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [bankRes, petaRes] = await Promise.all([
        fetch('/api/admin/bank-soal', { credentials: 'same-origin', cache: 'no-store' }),
        fetch('/api/admin/peta-kurikulum', { credentials: 'same-origin', cache: 'no-store' }),
      ]);

      if (bankRes.status === 401 || petaRes.status === 401) {
        onAuthExpired();
        return;
      }

      if (bankRes.ok) {
        const bankData = (await bankRes.json()) as {
          questions?: BankSoalItem[];
          disabledBuiltinIds?: string[];
          updatedAt?: string;
        };
        setCustomQuestions(Array.isArray(bankData.questions) ? bankData.questions : []);
        setDisabledBuiltinIds(
          Array.isArray(bankData.disabledBuiltinIds) ? bankData.disabledBuiltinIds : []
        );
        setBankUpdatedAt(bankData.updatedAt ?? '');
      }

      if (petaRes.ok) {
        const petaData = (await petaRes.json()) as {
          items?: PetaKurikulumItem[];
          updatedAt?: string;
        };
        if (Array.isArray(petaData.items) && petaData.items.length > 0) {
          setPetaItems(petaData.items);
        }
        setPetaUpdatedAt(petaData.updatedAt ?? '');
      }
    } catch {
      showToast('err', 'Gagal memuat data Bank Soal dari server.');
    } finally {
      setLoading(false);
    }
  }, [onAuthExpired, showToast]);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  // Escape-to-close modals + 1-4 keyboard answer in Student Preview
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (previewQuestion) {
        if (e.key === 'Escape') {
          setPreviewQuestion(null);
          setPreviewSelectedIdx(null);
          return;
        }
        if (previewSelectedIdx === null && ['1', '2', '3', '4'].includes(e.key)) {
          setPreviewSelectedIdx(Number(e.key) - 1);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (formOpen && !saving) setFormOpen(false);
        else if (importOpen && !importBusy) setImportOpen(false);
        else if (editingPeta && !saving) {
          setEditingPeta(null);
          setPetaDraft(null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewQuestion, previewSelectedIdx, formOpen, importOpen, editingPeta, saving, importBusy]);

  const disabledBuiltinSet = useMemo(() => new Set(disabledBuiltinIds), [disabledBuiltinIds]);

  const builtinRows = useMemo<UnifiedQuestionRow[]>(() => {
    const bank = getAllCurriculumQuestions();
    const out: UnifiedQuestionRow[] = [];
    for (const [subjKey, list] of Object.entries(bank) as Array<[SubjectId, TaggedQuestion[]]>) {
      for (const q of list) {
        const isDisabled = disabledBuiltinSet.has(q.id);
        out.push({
          id: q.id,
          isBuiltin: true,
          kodePeta: '',
          kelasList: q.grades,
          kelasUtama: q.grades[0] ?? 4,
          mataPelajaran: subjKey,
          topik: q.topic,
          tingkat: q.difficulty,
          pertanyaan: q.question,
          pilihan: q.options,
          indeksBenar: q.correctIndex as 0 | 1 | 2 | 3,
          penjelasan: q.explanation,
          contohSingkat: q.shortExample ?? '',
          status: isDisabled ? 'Nonaktif' : 'Disetujui',
          asal: 'Bawaan',
          diubahPada: '',
        });
      }
    }
    return out;
  }, [disabledBuiltinSet]);

  const customRows = useMemo<UnifiedQuestionRow[]>(() => {
    return customQuestions.map((q) => ({
      id: q.id,
      isBuiltin: false,
      kodePeta: q.kodePeta,
      kelasList: [q.kelas],
      kelasUtama: q.kelas,
      mataPelajaran: q.mataPelajaran,
      topik: q.topik,
      tingkat: q.tingkat,
      pertanyaan: q.pertanyaan,
      pilihan: q.pilihan,
      indeksBenar: q.indeksBenar,
      penjelasan: q.penjelasan,
      contohSingkat: q.contohSingkat,
      status: q.status,
      asal: q.asal,
      diubahPada: q.diubahPada,
      rawCustom: q,
    }));
  }, [customQuestions]);

  const allRows = useMemo<UnifiedQuestionRow[]>(
    () => [...customRows, ...builtinRows],
    [customRows, builtinRows]
  );

  const pendingDraftCount = useMemo(
    () => customQuestions.filter((q) => q.status === 'Draf').length,
    [customQuestions]
  );

  // Summary matrix: kelas (4-9) x mata pelajaran
  const summaryMatrix = useMemo<SummaryCellItem[]>(() => {
    const rows: SummaryCellItem[] = [];
    for (const kelas of VALID_GRADES) {
      const subjects = getMataPelajaranUntukKelas(kelas);
      for (const mapel of subjects) {
        let t1 = 0;
        let t2 = 0;
        let t3 = 0;
        let t4 = 0;
        let aktifTambahan = 0;
        let draf = 0;
        let nonaktif = 0;

        for (const r of allRows) {
          if (r.mataPelajaran !== mapel) continue;
          if (!r.kelasList.includes(kelas)) continue;
          if (r.status === 'Disetujui') {
            if (r.tingkat === 1) t1 += 1;
            else if (r.tingkat === 2) t2 += 1;
            else if (r.tingkat === 3) t3 += 1;
            else t4 += 1;
            if (!r.isBuiltin) aktifTambahan += 1;
          } else if (r.status === 'Draf') {
            draf += 1;
          } else {
            nonaktif += 1;
          }
        }

        const totalAktif = t1 + t2 + t3 + t4;
        const isSmpPancasila = kelas >= 7 && mapel === 'pancasila';
        rows.push({
          kelas,
          mataPelajaran: mapel,
          mapelName: getSubjectById(mapel).name,
          t1,
          t2,
          t3,
          t4,
          totalAktif,
          aktifTambahan,
          draf,
          nonaktif,
          kurangDariTarget: totalAktif < TARGET_SOAL_PER_KELAS_MAPEL,
          isSmpPancasila,
          smpPancasilaSiap: isSmpPancasila && aktifTambahan >= SMP_PANCASILA_MIN_APPROVED,
        });
      }
    }
    return rows;
  }, [allRows]);

  const summaryByCell = useMemo(() => {
    const map: Record<string, SummaryCellItem> = {};
    for (const item of summaryMatrix) {
      map[`${item.kelas}-${item.mataPelajaran}`] = item;
    }
    return map;
  }, [summaryMatrix]);

  const selectedCellDetail = selectedMatrixKey ? summaryByCell[selectedMatrixKey] ?? null : null;

  const kurangTargetCount = useMemo(
    () => summaryMatrix.filter((r) => r.kurangDariTarget).length,
    [summaryMatrix]
  );

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    for (const r of allRows) {
      if (filterKelas !== 'semua' && !r.kelasList.includes(Number(filterKelas) as GradeLevel)) {
        continue;
      }
      if (filterMapel !== 'semua' && r.mataPelajaran !== filterMapel) continue;
      if (r.topik) set.add(r.topik);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [allRows, filterKelas, filterMapel]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRows.filter((r) => {
      if (filterKelas !== 'semua' && !r.kelasList.includes(Number(filterKelas) as GradeLevel)) {
        return false;
      }
      if (filterMapel !== 'semua' && r.mataPelajaran !== filterMapel) return false;
      if (filterTopik !== 'semua' && r.topik !== filterTopik) return false;
      if (filterTingkat !== 'semua' && String(r.tingkat) !== filterTingkat) return false;
      if (filterStatus !== 'semua' && r.status !== filterStatus) return false;
      if (filterAsal === 'bawaan' && !r.isBuiltin) return false;
      if (filterAsal === 'tambahan' && r.isBuiltin) return false;
      if (q) {
        const hay = `${r.id} ${r.kodePeta} ${r.topik} ${r.pertanyaan} ${r.pilihan.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allRows,
    filterKelas,
    filterMapel,
    filterTopik,
    filterTingkat,
    filterStatus,
    filterAsal,
    searchQuery,
  ]);

  const hasActiveFilters =
    filterKelas !== 'semua' ||
    filterMapel !== 'semua' ||
    filterTopik !== 'semua' ||
    filterTingkat !== 'semua' ||
    filterStatus !== 'semua' ||
    filterAsal !== 'semua' ||
    searchQuery.trim() !== '';

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onClear: () => void }> = [];
    if (filterKelas !== 'semua') {
      chips.push({
        key: 'kelas',
        label: `Kelas ${filterKelas}`,
        onClear: () => {
          setFilterKelas('semua');
          setFilterTopik('semua');
          setSelectedMatrixKey(null);
        },
      });
    }
    if (filterMapel !== 'semua') {
      chips.push({
        key: 'mapel',
        label: getSubjectById(filterMapel as SubjectId).name,
        onClear: () => {
          setFilterMapel('semua');
          setFilterTopik('semua');
          setSelectedMatrixKey(null);
        },
      });
    }
    if (filterTopik !== 'semua') {
      chips.push({
        key: 'topik',
        label: `Topik: ${filterTopik}`,
        onClear: () => setFilterTopik('semua'),
      });
    }
    if (filterTingkat !== 'semua') {
      chips.push({
        key: 'tingkat',
        label: `Tingkat ${filterTingkat}`,
        onClear: () => setFilterTingkat('semua'),
      });
    }
    if (filterStatus !== 'semua') {
      chips.push({
        key: 'status',
        label: `Status: ${filterStatus}`,
        onClear: () => setFilterStatus('semua'),
      });
    }
    if (filterAsal !== 'semua') {
      chips.push({
        key: 'asal',
        label: filterAsal === 'tambahan' ? 'Soal Tambahan' : 'Soal Bawaan',
        onClear: () => setFilterAsal('semua'),
      });
    }
    if (searchQuery.trim() !== '') {
      chips.push({
        key: 'search',
        label: `Cari: "${searchQuery.trim()}"`,
        onClear: () => setSearchQuery(''),
      });
    }
    return chips;
  }, [
    filterKelas,
    filterMapel,
    filterTopik,
    filterTingkat,
    filterStatus,
    filterAsal,
    searchQuery,
  ]);

  const clearAllFilters = () => {
    setFilterKelas('semua');
    setFilterMapel('semua');
    setFilterTopik('semua');
    setFilterTingkat('semua');
    setFilterStatus('semua');
    setFilterAsal('semua');
    setSearchQuery('');
    setSelectedMatrixKey(null);
  };

  useEffect(() => {
    setPage(1);
  }, [
    filterKelas,
    filterMapel,
    filterTopik,
    filterTingkat,
    filterStatus,
    filterAsal,
    searchQuery,
    pageSize,
  ]);

  // Item 3: Clear selection whenever filters or sub-tab change
  useEffect(() => {
    setSelectedQuestionIds(new Set());
  }, [
    subTab,
    filterKelas,
    filterMapel,
    filterTopik,
    filterTingkat,
    filterStatus,
    filterAsal,
    searchQuery,
  ]);

  const pagedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, page, pageSize]);

  const allQuestionsOnPageSelected = useMemo(
    () => pagedRows.length > 0 && pagedRows.every((r) => selectedQuestionIds.has(r.id)),
    [pagedRows, selectedQuestionIds]
  );

  const selectedQuestionRows = useMemo(
    () => filteredRows.filter((r) => selectedQuestionIds.has(r.id)),
    [filteredRows, selectedQuestionIds]
  );

  const toggleQuestionSelected = useCallback((id: string) => {
    setSelectedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAllQuestionsOnPage = useCallback(() => {
    setSelectedQuestionIds((prev) => {
      const next = new Set(prev);
      if (allQuestionsOnPageSelected) {
        pagedRows.forEach((r) => next.delete(r.id));
      } else {
        pagedRows.forEach((r) => next.add(r.id));
      }
      return next;
    });
  }, [allQuestionsOnPageSelected, pagedRows]);

  const selectAllFilteredQuestions = useCallback(() => {
    if (filteredRows.length > MAX_BULK_ITEMS) {
      showToast(
        'err',
        `Terdapat ${filteredRows.length} soal (batas maksimal ${MAX_BULK_ITEMS} item). Persempit filter terlebih dahulu.`
      );
      return;
    }
    setSelectedQuestionIds(new Set(filteredRows.map((r) => r.id)));
  }, [filteredRows, showToast]);

  const formPetaOptions = useMemo(() => {
    return petaItems.filter(
      (p) => p.kelas === formState.kelas && p.mataPelajaran === formState.mataPelajaran
    );
  }, [petaItems, formState.kelas, formState.mataPelajaran]);

  const filteredPetaItems = useMemo(() => {
    const q = petaQuery.trim().toLowerCase();
    return petaItems.filter((p) => {
      if (petaFaseFilter !== 'semua' && p.fase !== petaFaseFilter) return false;
      if (petaKelasFilter !== 'semua' && String(p.kelas) !== petaKelasFilter) return false;
      if (petaMapelFilter !== 'semua' && p.mataPelajaran !== petaMapelFilter) return false;
      if (petaStatusFilter !== 'semua' && p.status !== petaStatusFilter) return false;
      if (q) {
        const hay = `${p.kode} ${p.elemenCp} ${p.topik} ${p.tujuanPembelajaran} ${p.teksCpResmi}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [petaItems, petaFaseFilter, petaKelasFilter, petaMapelFilter, petaStatusFilter, petaQuery]);

  useEffect(() => {
    setPetaPage(1);
  }, [petaFaseFilter, petaKelasFilter, petaMapelFilter, petaStatusFilter, petaQuery, petaPageSize]);

  // Item 3: Clear Peta Kurikulum selection when filters or sub-tab change
  useEffect(() => {
    setSelectedPetaKodes(new Set());
  }, [subTab, petaFaseFilter, petaKelasFilter, petaMapelFilter, petaStatusFilter, petaQuery]);

  const pagedPetaItems = useMemo(() => {
    const start = (petaPage - 1) * petaPageSize;
    return filteredPetaItems.slice(start, start + petaPageSize);
  }, [filteredPetaItems, petaPage, petaPageSize]);

  const allPetaOnPageSelected = useMemo(
    () => pagedPetaItems.length > 0 && pagedPetaItems.every((p) => selectedPetaKodes.has(p.kode)),
    [pagedPetaItems, selectedPetaKodes]
  );

  const selectedPetaRows = useMemo(
    () => filteredPetaItems.filter((p) => selectedPetaKodes.has(p.kode)),
    [filteredPetaItems, selectedPetaKodes]
  );

  const togglePetaSelected = useCallback((kode: string) => {
    setSelectedPetaKodes((prev) => {
      const next = new Set(prev);
      if (next.has(kode)) next.delete(kode);
      else next.add(kode);
      return next;
    });
  }, []);

  const toggleAllPetaOnPage = useCallback(() => {
    setSelectedPetaKodes((prev) => {
      const next = new Set(prev);
      if (allPetaOnPageSelected) {
        pagedPetaItems.forEach((p) => next.delete(p.kode));
      } else {
        pagedPetaItems.forEach((p) => next.add(p.kode));
      }
      return next;
    });
  }, [allPetaOnPageSelected, pagedPetaItems]);

  const selectAllFilteredPeta = useCallback(() => {
    if (filteredPetaItems.length > MAX_BULK_ITEMS) {
      showToast(
        'err',
        `Terdapat ${filteredPetaItems.length} baris peta kurikulum (batas maksimal ${MAX_BULK_ITEMS}). Persempit filter terlebih dahulu.`
      );
      return;
    }
    setSelectedPetaKodes(new Set(filteredPetaItems.map((p) => p.kode)));
  }, [filteredPetaItems, showToast]);

  const handleOpenPetaBulkConfirm = (nextStatus: StatusPetaKurikulum) => {
    if (selectedPetaRows.length === 0) return;
    if (selectedPetaRows.length > MAX_BULK_ITEMS) {
      showToast(
        'err',
        `Maksimal ${MAX_BULK_ITEMS} baris peta kurikulum per satu aksi massal.`
      );
      return;
    }
    if (nextStatus === 'Sudah dicek') {
      const rev = validateReviewerName(reviewerName);
      if (!rev.ok) {
        showToast(
          'err',
          'Isi Nama Pemeriksa di bagian atas Bank Soal sebelum menandai Peta Kurikulum "Sudah dicek".'
        );
        focusReviewerInput();
        return;
      }
    }
    setPetaBulkConfirmStatus(nextStatus);
  };

  const executePetaBulkAction = async () => {
    if (!petaBulkConfirmStatus) return;
    const targetRows = selectedPetaRows;
    if (targetRows.length === 0) {
      setPetaBulkConfirmStatus(null);
      return;
    }
    const labelByKode = new Map(targetRows.map((p) => [p.kode, p.topik]));
    const payload: Record<string, unknown> = {
      kodeList: targetRows.map((p) => p.kode),
      status: petaBulkConfirmStatus,
    };
    if (petaBulkConfirmStatus === 'Sudah dicek') {
      const rev = validateReviewerName(reviewerName);
      if (!rev.ok) {
        showToast('err', rev.error);
        setPetaBulkConfirmStatus(null);
        focusReviewerInput();
        return;
      }
      payload.pemeriksa = rev.value;
    }

    setPetaBulkBusy(true);
    try {
      const res = await fetch('/api/admin/peta-kurikulum/massal', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        berhasil?: string[];
        dilewati?: Array<{ id: string; alasan: string }>;
        sebelum?: Array<{
          kode: string;
          status: StatusPetaKurikulum;
          diperiksaOleh?: string;
        }>;
        items?: PetaKurikulumItem[];
        updatedAt?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        showToast('err', data.error ?? 'Gagal menjalankan aksi massal Peta Kurikulum.');
        return;
      }
      if (Array.isArray(data.items)) setPetaItems(data.items);
      if (data.updatedAt) setPetaUpdatedAt(data.updatedAt);

      const okList = Array.isArray(data.berhasil) ? data.berhasil : [];
      const skippedList: BulkSkippedEntry[] = (Array.isArray(data.dilewati) ? data.dilewati : []).map(
        (s) => ({
          id: s.id,
          label: labelByKode.get(s.id),
          alasan: s.alasan,
        })
      );
      const snapshots = Array.isArray(data.sebelum) ? data.sebelum : [];
      const summaryText = `Tandai "${petaBulkConfirmStatus}": ${okList.length} berhasil, ${skippedList.length} dilewati.`;

      setPetaBulkConfirmStatus(null);
      setSelectedPetaKodes(new Set());

      const handleUndo =
        snapshots.length > 0
          ? () => {
              void (async () => {
                try {
                  const undoRes = await fetch('/api/admin/peta-kurikulum/massal', {
                    method: 'PUT',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      kodeList: snapshots.map((s) => s.kode),
                      status: 'pulihkan',
                      nilai: snapshots,
                    }),
                  });
                  if (undoRes.status === 401) {
                    onAuthExpired();
                    return;
                  }
                  const undoData = (await undoRes.json()) as {
                    ok?: boolean;
                    berhasil?: string[];
                    items?: PetaKurikulumItem[];
                    updatedAt?: string;
                    error?: string;
                  };
                  if (!undoRes.ok || !undoData.ok) {
                    showToast('err', undoData.error ?? 'Gagal mengurungkan perubahan Peta Kurikulum.');
                    return;
                  }
                  if (Array.isArray(undoData.items)) setPetaItems(undoData.items);
                  if (undoData.updatedAt) setPetaUpdatedAt(undoData.updatedAt);
                  showToast(
                    'ok',
                    `Perubahan diurungkan: ${undoData.berhasil?.length ?? snapshots.length} baris Peta Kurikulum dikembalikan.`
                  );
                } catch {
                  showToast('err', 'Gagal menghubungi server saat mengurungkan perubahan.');
                }
              })();
            }
          : undefined;

      const openReasons =
        skippedList.length > 0
          ? () =>
              setBulkReasonModal({
                title: 'Alasan Baris Peta Kurikulum Dilewati',
                summary: summaryText,
                skipped: skippedList,
              })
          : undefined;

      emitRichToast({
        tone: okList.length > 0 ? 'ok' : 'info',
        text: summaryText,
        durationMs: BULK_UNDO_DURATION_MS,
        actionLabel: handleUndo ? 'Urungkan' : openReasons ? 'Lihat alasan' : undefined,
        onAction: handleUndo ?? openReasons,
        secondaryActionLabel: handleUndo && openReasons ? 'Lihat alasan' : undefined,
        onSecondaryAction: handleUndo && openReasons ? openReasons : undefined,
        keepOpenOnSecondaryAction: true,
      });
    } catch {
      showToast('err', 'Gagal menghubungi server saat mengubah Peta Kurikulum.');
    } finally {
      setPetaBulkBusy(false);
    }
  };

  const petaStats = useMemo(() => {
    let sudah = 0;
    let perlu = 0;
    for (const p of petaItems) {
      if (p.status === 'Sudah dicek') sudah += 1;
      else perlu += 1;
    }
    return { total: petaItems.length, sudah, perlu };
  }, [petaItems]);

  const handleSelectMatrixCell = (cell: SummaryCellItem) => {
    const key = `${cell.kelas}-${cell.mataPelajaran}`;
    setSelectedMatrixKey(key);
    setFilterKelas(String(cell.kelas));
    setFilterMapel(cell.mataPelajaran);
    setFilterTopik('semua');
    window.setTimeout(() => {
      questionListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const toggleExpandQuestion = (id: string) => {
    setExpandedQuestionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Handlers
  const openCreateModal = () => {
    const defaultKelas = filterKelas !== 'semua' ? (Number(filterKelas) as GradeLevel) : 4;
    const defaultMapel = filterMapel !== 'semua' ? (filterMapel as SubjectId) : undefined;
    setFormState(createEmptyQuestionForm(defaultKelas, defaultMapel));
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (row: UnifiedQuestionRow) => {
    if (row.isBuiltin || !row.rawCustom) return;
    const q = row.rawCustom;
    setFormState({
      id: q.id,
      kelas: q.kelas,
      mataPelajaran: q.mataPelajaran,
      kodePeta: q.kodePeta,
      topik: q.topik,
      tingkat: q.tingkat,
      pertanyaan: q.pertanyaan,
      pilihan: [...q.pilihan] as [string, string, string, string],
      indeksBenar: q.indeksBenar,
      penjelasan: q.penjelasan,
      contohSingkat: q.contohSingkat,
      status: q.status,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const openStudentPreview = (
    q: {
      id: string;
      pertanyaan: string;
      pilihan: [string, string, string, string];
      indeksBenar: 0 | 1 | 2 | 3;
      penjelasan: string;
      contohSingkat: string;
      tingkat: 1 | 2 | 3 | 4;
      topik: string;
    },
    meta: { kelasLabel: string; mapelName: string; status: StatusSoal }
  ) => {
    setPreviewQuestion({
      id: q.id || 'pratinjau',
      question: q.pertanyaan,
      options: [...q.pilihan] as [string, string, string, string],
      correctIndex: q.indeksBenar,
      explanation: q.penjelasan,
      shortExample: q.contohSingkat || undefined,
      difficulty: q.tingkat,
      topic: q.topik || 'Topik Pelajaran',
    });
    setPreviewMeta({ ...meta, id: q.id || '(baru)' });
    setPreviewSelectedIdx(null);
  };

  const handleSaveQuestionForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const clientCheck = validateBankSoalInput(formState);
    if (!clientCheck.ok) {
      setFormError(clientCheck.error);
      return;
    }

    let validPemeriksa: string | undefined;
    if (formState.status === 'Disetujui') {
      const revCheck = validateReviewerName(reviewerName);
      if (!revCheck.ok) {
        setFormError(revCheck.error);
        return;
      }
      validPemeriksa = revCheck.value;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(formState.id);
      const url = isEdit
        ? `/api/admin/bank-soal/${encodeURIComponent(formState.id!)}`
        : '/api/admin/bank-soal';
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formState,
          ...(validPemeriksa ? { pemeriksa: validPemeriksa } : {}),
        }),
      });

      if (res.status === 401) {
        onAuthExpired();
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        question?: BankSoalItem;
        updatedAt?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.question) {
        setFormError(data.error ?? 'Gagal menyimpan soal.');
        return;
      }

      const savedQ = data.question;
      setCustomQuestions((prev) => {
        if (isEdit) {
          return prev.map((item) => (item.id === savedQ.id ? savedQ : item));
        }
        return [savedQ, ...prev];
      });
      if (data.updatedAt) setBankUpdatedAt(data.updatedAt);
      setFormOpen(false);
      showToast(
        'ok',
        isEdit
          ? `Soal ${savedQ.id} berhasil diperbarui (status: ${savedQ.status}).`
          : `Soal baru ${savedQ.id} berhasil ditambahkan (status: ${savedQ.status}).`
      );
      onBankSoalChanged?.();
    } catch {
      setFormError('Tidak dapat terhubung ke server saat menyimpan soal.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (
    row: UnifiedQuestionRow,
    nextStatus: StatusSoal,
    skipUndo = false
  ) => {
    const previousStatus = row.status;
    let pemeriksaPayload: string | undefined;
    if (!row.isBuiltin && nextStatus === 'Disetujui') {
      const revCheck = validateReviewerName(reviewerName);
      if (!revCheck.ok) {
        showToast(
          'err',
          'Isi Nama Pemeriksa terlebih dahulu di bagian atas Bank Soal sebelum menyetujui soal.'
        );
        focusReviewerInput();
        return;
      }
      pemeriksaPayload = revCheck.value;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/bank-soal/${encodeURIComponent(row.id)}/status`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          ...(pemeriksaPayload ? { pemeriksa: pemeriksaPayload } : {}),
        }),
      });

      if (res.status === 401) {
        onAuthExpired();
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        isBuiltin?: boolean;
        question?: BankSoalItem;
        disabledBuiltinIds?: string[];
        updatedAt?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        showToast('err', data.error ?? 'Gagal mengubah status soal.');
        return;
      }

      const undoAction =
        !skipUndo && nextStatus === 'Nonaktif' && previousStatus !== 'Nonaktif'
          ? {
              label: 'Urungkan',
              onAction: () => {
                void handleQuickStatusChange({ ...row, status: 'Nonaktif' }, previousStatus, true);
              },
            }
          : undefined;

      if (data.isBuiltin && Array.isArray(data.disabledBuiltinIds)) {
        setDisabledBuiltinIds(data.disabledBuiltinIds);
        showToast(
          'ok',
          nextStatus === 'Nonaktif'
            ? `Soal bawaan ${row.id} dinonaktifkan.`
            : `Soal bawaan ${row.id} diaktifkan kembali.`,
          undoAction
        );
      } else if (data.question) {
        const updated = data.question;
        setCustomQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
        showToast(
          'ok',
          nextStatus === 'Nonaktif'
            ? `Soal ${updated.id} dinonaktifkan.`
            : `Status soal ${updated.id} diubah menjadi ${updated.status}.`,
          undoAction
        );
      }

      if (data.updatedAt) setBankUpdatedAt(data.updatedAt);
      onBankSoalChanged?.();
    } catch {
      showToast('err', 'Gagal menghubungi server saat mengubah status soal.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const exportPayload = {
      format: 'odyssey_bank_soal_backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      disabledBuiltinIds,
      questions: customQuestions,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const datePart = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `bank-soal-odyssey-${datePart}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(
      'ok',
      `Cadangan Bank Soal (${customQuestions.length} soal tambahan, ${disabledBuiltinIds.length} bawaan nonaktif) berhasil diunduh.`
    );
  };

  const emitRichToast = useCallback(
    (toast: AdminToastInput) => {
      if (onPushToast) {
        onPushToast(toast);
      } else {
        setNotice({ tone: toast.tone === 'err' ? 'err' : 'ok', text: toast.text });
      }
    },
    [onPushToast]
  );

  const openBankSoalBulkConfirm = (aksi: BankSoalBulkAction) => {
    if (selectedQuestionRows.length === 0) return;
    if (selectedQuestionRows.length > MAX_BULK_ITEMS) {
      showToast(
        'err',
        `Maksimal ${MAX_BULK_ITEMS} soal per satu aksi massal. Persempit filter terlebih dahulu.`
      );
      return;
    }
    if (aksi === 'setujui') {
      const hasCustom = selectedQuestionRows.some((r) => !r.isBuiltin);
      if (hasCustom) {
        const rev = validateReviewerName(reviewerName);
        if (!rev.ok) {
          showToast(
            'err',
            'Isi Nama Pemeriksa terlebih dahulu di bagian atas Bank Soal sebelum menyetujui soal.'
          );
          focusReviewerInput();
          return;
        }
      }
    }
    setBulkConfirmAction(aksi);
  };

  const executeBankSoalBulkAction = async () => {
    if (!bulkConfirmAction) return;
    const targetRows = selectedQuestionRows;
    if (targetRows.length === 0) {
      setBulkConfirmAction(null);
      return;
    }
    if (targetRows.length > MAX_BULK_ITEMS) {
      showToast(
        'err',
        `Maksimal ${MAX_BULK_ITEMS} soal per satu aksi massal. Persempit filter terlebih dahulu.`
      );
      setBulkConfirmAction(null);
      return;
    }

    if (bulkConfirmAction === 'ekspor') {
      const selectedCustom = targetRows
        .filter((r) => !r.isBuiltin && r.rawCustom)
        .map((r) => r.rawCustom!);
      const selectedDisabledBuiltins = targetRows
        .filter((r) => r.isBuiltin && r.status === 'Nonaktif')
        .map((r) => r.id);
      const selectedBuiltinSummary = targetRows
        .filter((r) => r.isBuiltin)
        .map((r) => ({
          id: r.id,
          kelasList: r.kelasList,
          mataPelajaran: r.mataPelajaran,
          topik: r.topik,
          tingkat: r.tingkat,
          pertanyaan: r.pertanyaan,
          pilihan: r.pilihan,
          indeksBenar: r.indeksBenar,
          penjelasan: r.penjelasan,
          contohSingkat: r.contohSingkat,
          status: r.status,
          asal: r.asal,
        }));

      const exportPayload = {
        format: 'odyssey_bank_soal_backup',
        version: 1,
        exportedAt: new Date().toISOString(),
        disabledBuiltinIds: selectedDisabledBuiltins,
        questions: selectedCustom,
        ...(selectedBuiltinSummary.length > 0 ? { soalBawaanTerpilih: selectedBuiltinSummary } : {}),
      };
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const datePart = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `bank-soal-terpilih-${datePart}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBulkConfirmAction(null);
      setSelectedQuestionIds(new Set());
      showToast('ok', `${targetRows.length} soal terpilih berhasil diekspor ke JSON.`);
      return;
    }

    const labelById = new Map(targetRows.map((r) => [r.id, r.pertanyaan]));
    const payload: Record<string, unknown> = {
      ids: targetRows.map((r) => r.id),
      aksi: bulkConfirmAction,
    };
    if (bulkConfirmAction === 'ubah_tingkat') {
      payload.nilai = bulkTargetTingkat;
    }
    if (bulkConfirmAction === 'setujui') {
      const rev = validateReviewerName(reviewerName);
      if (rev.ok) {
        payload.pemeriksa = rev.value;
      }
    }

    setBulkBusy(true);
    try {
      const res = await fetch('/api/admin/bank-soal/massal', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        berhasil?: string[];
        dilewati?: Array<{ id: string; alasan: string }>;
        sebelum?: Array<{
          id: string;
          isBuiltin: boolean;
          status: StatusSoal;
          tingkat?: 1 | 2 | 3 | 4;
          diperiksaOleh?: string;
          disetujuiPada?: string;
        }>;
        questions?: BankSoalItem[];
        disabledBuiltinIds?: string[];
        updatedAt?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        showToast('err', data.error ?? 'Gagal menjalankan aksi massal Bank Soal.');
        return;
      }

      if (Array.isArray(data.questions)) setCustomQuestions(data.questions);
      if (Array.isArray(data.disabledBuiltinIds)) setDisabledBuiltinIds(data.disabledBuiltinIds);
      if (data.updatedAt) setBankUpdatedAt(data.updatedAt);
      onBankSoalChanged?.();

      const okList = Array.isArray(data.berhasil) ? data.berhasil : [];
      const skippedList: BulkSkippedEntry[] = (Array.isArray(data.dilewati) ? data.dilewati : []).map(
        (s) => ({
          id: s.id,
          label: labelById.get(s.id),
          alasan: s.alasan,
        })
      );
      const snapshots = Array.isArray(data.sebelum) ? data.sebelum : [];

      const actionTitleMap: Record<Exclude<BankSoalBulkAction, 'ekspor'>, string> = {
        setujui: 'Setujui soal',
        jadikan_draf: 'Jadikan Draf',
        nonaktifkan: 'Nonaktifkan soal',
        ubah_tingkat: `Ubah ke Tingkat ${bulkTargetTingkat}`,
        hapus: 'Hapus soal',
      };
      const actionLabel = actionTitleMap[bulkConfirmAction];
      const summaryText = `${actionLabel}: ${okList.length} berhasil, ${skippedList.length} dilewati.`;

      setBulkConfirmAction(null);
      setSelectedQuestionIds(new Set());

      const isReversible =
        bulkConfirmAction !== 'hapus' && snapshots.length > 0;

      const handleUndo = isReversible
        ? () => {
            void (async () => {
              try {
                const undoRes = await fetch('/api/admin/bank-soal/massal', {
                  method: 'POST',
                  credentials: 'same-origin',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    ids: snapshots.map((s) => s.id),
                    aksi: 'pulihkan',
                    nilai: snapshots,
                  }),
                });
                if (undoRes.status === 401) {
                  onAuthExpired();
                  return;
                }
                const undoData = (await undoRes.json()) as {
                  ok?: boolean;
                  berhasil?: string[];
                  questions?: BankSoalItem[];
                  disabledBuiltinIds?: string[];
                  updatedAt?: string;
                  error?: string;
                };
                if (!undoRes.ok || !undoData.ok) {
                  showToast('err', undoData.error ?? 'Gagal mengurungkan perubahan massal.');
                  return;
                }
                if (Array.isArray(undoData.questions)) setCustomQuestions(undoData.questions);
                if (Array.isArray(undoData.disabledBuiltinIds)) {
                  setDisabledBuiltinIds(undoData.disabledBuiltinIds);
                }
                if (undoData.updatedAt) setBankUpdatedAt(undoData.updatedAt);
                onBankSoalChanged?.();
                showToast(
                  'ok',
                  `Perubahan diurungkan: ${undoData.berhasil?.length ?? snapshots.length} soal dikembalikan ke nilai sebelumnya.`
                );
              } catch {
                showToast('err', 'Gagal menghubungi server saat mengurungkan aksi massal.');
              }
            })();
          }
        : undefined;

      const openReasons =
        skippedList.length > 0
          ? () =>
              setBulkReasonModal({
                title: `Alasan Item Dilewati (${actionLabel})`,
                summary: summaryText,
                skipped: skippedList,
              })
          : undefined;

      emitRichToast({
        tone: okList.length > 0 ? 'ok' : 'info',
        text: summaryText,
        durationMs: BULK_UNDO_DURATION_MS,
        actionLabel: handleUndo ? 'Urungkan' : openReasons ? 'Lihat alasan' : undefined,
        onAction: handleUndo ?? openReasons,
        secondaryActionLabel: handleUndo && openReasons ? 'Lihat alasan' : undefined,
        onSecondaryAction: handleUndo && openReasons ? openReasons : undefined,
        keepOpenOnSecondaryAction: true,
      });
    } catch {
      showToast('err', 'Gagal menghubungi server saat menjalankan aksi massal.');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    setImportPreview(null);
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setImportRawText(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.onerror = () => {
      setImportError('Gagal membaca file JSON yang dipilih.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const runImportRequest = async (dryRun: boolean) => {
    setImportError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(importRawText);
    } catch {
      setImportError('Teks atau file bukan format JSON yang sah. Periksa kembali isinya.');
      return;
    }

    setImportBusy(true);
    try {
      const res = await fetch('/api/admin/bank-soal/impor', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dryRun,
          mode: importMode,
          payload: parsed,
        }),
      });

      if (res.status === 401) {
        onAuthExpired();
        return;
      }

      const data = (await res.json()) as BankSoalImportResponse;
      if (!res.ok || !data.ok) {
        setImportError(data.error ?? 'Gagal memproses impor JSON.');
        return;
      }

      setImportPreview(data);
      if (!dryRun) {
        await loadAllData();
        onBankSoalChanged?.();
        showToast(
          'ok',
          `Impor selesai: ${data.summary.baru} baru, ${data.summary.diperbarui} diperbarui, ${data.summary.sama} sama, ${data.summary.ditolak} ditolak.`
        );
        setImportOpen(false);
        setImportRawText('');
        setImportFileName('');
        setImportPreview(null);
      }
    } catch {
      setImportError('Gagal menghubungi server saat memproses impor JSON.');
    } finally {
      setImportBusy(false);
    }
  };

  const openEditPetaModal = (item: PetaKurikulumItem) => {
    setEditingPeta(item);
    setPetaDraft({
      elemenCp: item.elemenCp,
      topik: item.topik,
      tujuanPembelajaran: item.tujuanPembelajaran,
      teksCpResmi: item.teksCpResmi,
      status: item.status,
    });
    setPetaFormError(null);
  };

  const handleSavePetaEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPeta || !petaDraft) return;
    setPetaFormError(null);

    const check = validatePetaKurikulumPatch(petaDraft);
    if (!check.ok) {
      setPetaFormError(check.error);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/peta-kurikulum/${encodeURIComponent(editingPeta.kode)}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(petaDraft),
      });

      if (res.status === 401) {
        onAuthExpired();
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        item?: PetaKurikulumItem;
        updatedAt?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.item) {
        setPetaFormError(data.error ?? 'Gagal menyimpan perubahan peta kurikulum.');
        return;
      }

      const updatedItem = data.item;
      setPetaItems((prev) => prev.map((it) => (it.kode === updatedItem.kode ? updatedItem : it)));
      if (data.updatedAt) setPetaUpdatedAt(data.updatedAt);
      setEditingPeta(null);
      setPetaDraft(null);
      showToast(
        'ok',
        `Peta kurikulum ${updatedItem.kode} berhasil disimpan (${updatedItem.status}).`
      );
    } catch {
      setPetaFormError('Gagal menghubungi server saat menyimpan peta kurikulum.');
    } finally {
      setSaving(false);
    }
  };

  const previewGuidance = useMemo(() => {
    if (!previewQuestion || previewSelectedIdx === null) return null;
    if (previewSelectedIdx === previewQuestion.correctIndex) return null;
    return buildWrongAnswerGuidance(previewQuestion, 1);
  }, [previewQuestion, previewSelectedIdx]);

  const renderStatusTone = (status: StatusSoal) =>
    status === 'Disetujui' ? 'success' : status === 'Draf' ? 'warning' : 'danger';

  const renderExpandedDetails = (row: UnifiedQuestionRow, kelasLabel: string, mapelName: string) => (
    <div className="space-y-3 border-t border-slate-800/90 pt-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {row.pilihan.map((opt, idx) => {
          const isAnswer = idx === row.indeksBenar;
          return (
            <div
              key={idx}
              className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
                isAnswer
                  ? 'border-emerald-500/50 bg-emerald-950/45 text-emerald-100 font-bold'
                  : 'border-slate-800 bg-slate-950/70 text-slate-300'
              }`}
            >
              <span className="font-mono font-bold text-amber-300">{OPTION_LETTERS[idx]}.</span>
              <span className="flex-1">{opt}</span>
              {isAnswer && <AdminStatusLabel tone="success">Benar</AdminStatusLabel>}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1">
          <div className="font-bold text-emerald-200">Penjelasan</div>
          <p className="text-slate-200 leading-relaxed">{row.penjelasan}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1">
          <div className="font-bold text-sky-200">Contoh Singkat &amp; Topik</div>
          <p className="text-slate-200 leading-relaxed">
            {row.contohSingkat || '(Belum ada contoh singkat)'}
          </p>
          <p className="text-slate-400">Topik: {row.topik}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-slate-300">ID: {row.id}</span>
          <span>·</span>
          <span>Asal: {row.asal}</span>
          {row.kodePeta && (
            <>
              <span>·</span>
              <span className="font-mono">Kode Peta: {row.kodePeta}</span>
            </>
          )}
          {!row.isBuiltin && row.rawCustom?.diperiksaOleh && (
            <>
              <span>·</span>
              <span className="text-emerald-200">
                Diperiksa: {row.rawCustom.diperiksaOleh}
                {row.rawCustom.disetujuiPada
                  ? ` (${formatWaktuSingkat(row.rawCustom.disetujuiPada)})`
                  : ''}
              </span>
            </>
          )}
          {!row.isBuiltin && row.diubahPada && (
            <>
              <span>·</span>
              <span>Diubah: {formatWaktuSingkat(row.diubahPada)}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {row.rawCustom?.pemeriksaan?.tandaMerah?.length ? (
            <AdminStatusLabel tone="danger">
              Tanda Merah ({row.rawCustom.pemeriksaan.tandaMerah.length})
            </AdminStatusLabel>
          ) : null}
          {row.rawCustom?.pemeriksaan?.tandaKuning?.length ? (
            <AdminStatusLabel tone="warning">
              Tanda Kuning ({row.rawCustom.pemeriksaan.tandaKuning.length})
            </AdminStatusLabel>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <AdminButton
          variant="secondary"
          onClick={() =>
            openStudentPreview(
              {
                id: row.id,
                pertanyaan: row.pertanyaan,
                pilihan: row.pilihan,
                indeksBenar: row.indeksBenar,
                penjelasan: row.penjelasan,
                contohSingkat: row.contohSingkat,
                tingkat: row.tingkat,
                topik: row.topik,
              },
              {
                kelasLabel,
                mapelName,
                status: row.status,
              }
            )
          }
        >
          <Eye className="h-4 w-4" />
          <span>Pratinjau Siswa</span>
        </AdminButton>

        {row.isBuiltin ? (
          <AdminButton
            variant={row.status === 'Nonaktif' ? 'primary' : 'danger'}
            disabled={saving}
            onClick={() =>
              void handleQuickStatusChange(
                row,
                row.status === 'Nonaktif' ? 'Disetujui' : 'Nonaktif'
              )
            }
          >
            {row.status === 'Nonaktif' ? 'Aktifkan Kembali' : 'Nonaktifkan'}
          </AdminButton>
        ) : (
          <>
            <AdminButton variant="secondary" onClick={() => openEditModal(row)}>
              <Edit3 className="h-4 w-4" />
              <span>Ubah</span>
            </AdminButton>

            {row.status !== 'Disetujui' && (
              <AdminButton
                variant="primary"
                disabled={saving}
                onClick={() => void handleQuickStatusChange(row, 'Disetujui')}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Setujui</span>
              </AdminButton>
            )}

            {row.status !== 'Draf' && (
              <AdminButton
                variant="secondary"
                disabled={saving}
                onClick={() => void handleQuickStatusChange(row, 'Draf')}
              >
                <span>Jadikan Draf</span>
              </AdminButton>
            )}

            {row.status !== 'Nonaktif' && (
              <AdminButton
                variant="danger"
                disabled={saving}
                onClick={() => void handleQuickStatusChange(row, 'Nonaktif')}
              >
                <span>Nonaktifkan</span>
              </AdminButton>
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <main className="mx-auto max-w-[1440px] space-y-5 p-4 sm:p-6">
      {/* Header, Sub-tab Switcher & Single Reviewer Name Field */}
      <AdminCard className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-amber-200">
              Bank Soal &amp; Peta Kurikulum
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Acuan <span className="font-semibold text-white">{ACUAN_CP_LABEL}</span>. Hanya soal
              berstatus <span className="font-bold text-emerald-300">Disetujui</span> yang muncul di
              game siswa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Bagian Bank Soal"
              className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'soal'}
                onClick={() => setSubTab('soal')}
                className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                  subTab === 'soal'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>Ringkasan &amp; Soal ({allRows.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'buat'}
                onClick={() => setSubTab('buat')}
                className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                  subTab === 'buat'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>Buat Soal ({pendingDraftCount} Draf)</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'peta'}
                onClick={() => setSubTab('peta')}
                className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-extrabold transition ${ADMIN_FOCUS_RING} ${
                  subTab === 'peta'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FileJson className="h-4 w-4" />
                <span>Peta Kurikulum ({petaStats.total})</span>
              </button>
            </div>

            <AdminButton
              variant="secondary"
              disabled={loading}
              onClick={() => void loadAllData()}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </AdminButton>
          </div>
        </div>

        {/* Kolom Nama Pemeriksa tunggal untuk seluruh Bank Soal & Buat Soal */}
        <div className="flex flex-col gap-2 rounded-xl border border-slate-700/80 bg-[#081121] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <label
              htmlFor="bank-soal-reviewer"
              className="shrink-0 text-xs sm:text-sm font-bold text-amber-200"
            >
              Nama Pemeriksa (untuk menyetujui soal):
            </label>
            <input
              ref={reviewerInputRef}
              id="bank-soal-reviewer"
              type="text"
              maxLength={80}
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="Contoh: Ibu Sari / Pak Budi"
              className={`${ADMIN_INPUT_CLASS} sm:max-w-xs`}
            />
          </div>
          <span className="text-xs text-slate-400">
            Pembaruan terakhir: <span className="text-slate-200">{formatWaktuSingkat(bankUpdatedAt)}</span>
          </span>
        </div>

        {!onPushToast && notice && (
          <div
            role={notice.tone === 'err' ? 'alert' : 'status'}
            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
              notice.tone === 'ok'
                ? 'border-emerald-500/45 bg-emerald-950/60 text-emerald-200'
                : 'border-rose-500/50 bg-rose-950/65 text-rose-200'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              aria-label="Tutup pemberitahuan"
              onClick={() => setNotice(null)}
              className={`rounded-lg p-1.5 hover:bg-white/10 ${ADMIN_FOCUS_RING}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </AdminCard>

      {subTab === 'soal' ? (
        <>
          {/* ================= RINGKASAN MATRIKS RINGKAS (MAPEL x KELAS 4-9) ================= */}
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-extrabold text-white">
                    Ringkasan Jumlah Soal Aktif (Mata Pelajaran × Kelas 4–9)
                  </h3>
                  <AdminStatusLabel tone={kurangTargetCount > 0 ? 'danger' : 'success'}>
                    {kurangTargetCount > 0
                      ? `${kurangTargetCount} sel masih kurang dari ${TARGET_SOAL_PER_KELAS_MAPEL}`
                      : `Semua sel cukup (≥ ${TARGET_SOAL_PER_KELAS_MAPEL})`}
                  </AdminStatusLabel>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  👆 Klik kotak untuk lihat soalnya.
                </p>
              </div>

              <AdminButton
                variant="secondary"
                onClick={() => setShowSummaryTable((v) => !v)}
              >
                {showSummaryTable ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    <span>Sembunyikan Matriks</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    <span>Tampilkan Matriks</span>
                  </>
                )}
              </AdminButton>
            </div>

            {showSummaryTable && (
              <>
                {/* Legenda warna + teks */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <AdminStatusLabel tone="danger">Kurang (&lt; 40/60)</AdminStatusLabel>
                  <AdminStatusLabel tone="warning">Hampir (40–59/60)</AdminStatusLabel>
                  <AdminStatusLabel tone="success">Cukup (≥ 60/60)</AdminStatusLabel>
                </div>

                {/* Desktop & Tablet: Matriks 6x6 ringkas */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-700/80">
                  <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
                    <thead className="bg-slate-950/95 text-xs uppercase tracking-wider text-slate-300">
                      <tr>
                        <th className="px-3.5 py-2.5 font-bold">Mata Pelajaran</th>
                        {VALID_GRADES.map((g) => (
                          <th key={g} className="px-2 py-2.5 text-center font-bold">
                            Kelas {g}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-[#081121]">
                      {SUBJECTS.map((subj) => (
                        <tr key={subj.id}>
                          <th
                            scope="row"
                            className="whitespace-nowrap px-3.5 py-2.5 text-sm font-bold text-white"
                          >
                            {subj.name}
                          </th>
                          {VALID_GRADES.map((g) => {
                            const key = `${g}-${subj.id}`;
                            const cell = summaryByCell[key];
                            if (!cell) {
                              return (
                                <td
                                  key={g}
                                  className="px-2 py-2 text-center text-xs text-slate-500"
                                >
                                  —
                                </td>
                              );
                            }
                            const st = getMatrixCellStatus(cell.totalAktif);
                            const isSelected =
                              filterKelas === String(g) && filterMapel === subj.id;
                            return (
                              <td key={g} className="p-1.5 text-center">
                                <button
                                  type="button"
                                  aria-pressed={isSelected}
                                  onClick={() => handleSelectMatrixCell(cell)}
                                  className={`flex min-h-[48px] w-full flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition ${ADMIN_FOCUS_RING} ${st.cellClass} ${
                                    isSelected ? 'ring-2 ring-amber-400' : ''
                                  }`}
                                >
                                  <span className="font-mono text-sm font-extrabold">
                                    {cell.totalAktif}/{TARGET_SOAL_PER_KELAS_MAPEL}
                                  </span>
                                  <span className={`text-xs font-bold ${st.textClass}`}>
                                    {st.label}
                                  </span>
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile (< md): Kartu per mata pelajaran dengan grid 3 kolom kelas 4-9 */}
                <div className="space-y-3 md:hidden">
                  {SUBJECTS.map((subj) => (
                    <div
                      key={subj.id}
                      className="rounded-xl border border-slate-700/80 bg-[#081121] p-3 space-y-2"
                    >
                      <div className="text-sm font-extrabold text-white">{subj.name}</div>
                      <div className="grid grid-cols-3 gap-2">
                        {VALID_GRADES.map((g) => {
                          const key = `${g}-${subj.id}`;
                          const cell = summaryByCell[key];
                          if (!cell) {
                            return (
                              <div
                                key={g}
                                className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-800 bg-slate-950/60 text-xs text-slate-500"
                              >
                                Kls {g}: —
                              </div>
                            );
                          }
                          const st = getMatrixCellStatus(cell.totalAktif);
                          const isSelected = filterKelas === String(g) && filterMapel === subj.id;
                          return (
                            <button
                              key={g}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => handleSelectMatrixCell(cell)}
                              className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition ${ADMIN_FOCUS_RING} ${st.cellClass} ${
                                isSelected ? 'ring-2 ring-amber-400' : ''
                              }`}
                            >
                              <span className="text-xs font-bold text-slate-200">Kls {g}</span>
                              <span className="font-mono text-xs font-extrabold">
                                {cell.totalAktif}/{TARGET_SOAL_PER_KELAS_MAPEL} · {st.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Panel Rincian Sel Matriks Terpilih */}
                {selectedCellDetail && (
                  <div className="rounded-xl border border-amber-400/45 bg-[#081121] p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-amber-200">
                          Rincian: {selectedCellDetail.mapelName} · Kelas {selectedCellDetail.kelas}
                        </span>
                        <AdminStatusLabel
                          tone={
                            selectedCellDetail.totalAktif >= TARGET_SOAL_PER_KELAS_MAPEL
                              ? 'success'
                              : selectedCellDetail.totalAktif >= 40
                                ? 'warning'
                                : 'danger'
                          }
                        >
                          {selectedCellDetail.totalAktif}/{TARGET_SOAL_PER_KELAS_MAPEL} aktif
                        </AdminStatusLabel>
                        {selectedCellDetail.isSmpPancasila && (
                          <AdminStatusLabel
                            tone={selectedCellDetail.smpPancasilaSiap ? 'success' : 'warning'}
                          >
                            {selectedCellDetail.smpPancasilaSiap
                              ? `SMP Terbuka (${selectedCellDetail.aktifTambahan}/${SMP_PANCASILA_MIN_APPROVED})`
                              : `SMP Terkunci (${selectedCellDetail.aktifTambahan}/${SMP_PANCASILA_MIN_APPROVED})`}
                          </AdminStatusLabel>
                        )}
                      </div>
                      <AdminButton variant="secondary" onClick={() => setSelectedMatrixKey(null)}>
                        Tutup Rincian
                      </AdminButton>
                    </div>

                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 text-center text-xs">
                      <div className="rounded-lg border border-slate-800 bg-slate-950 p-2">
                        <div className="text-slate-400">Tingkat 1</div>
                        <div className="font-mono text-sm font-extrabold text-white">
                          {selectedCellDetail.t1}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-950 p-2">
                        <div className="text-slate-400">Tingkat 2</div>
                        <div className="font-mono text-sm font-extrabold text-white">
                          {selectedCellDetail.t2}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-950 p-2">
                        <div className="text-slate-400">Tingkat 3</div>
                        <div className="font-mono text-sm font-extrabold text-white">
                          {selectedCellDetail.t3}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-950 p-2">
                        <div className="text-slate-400">Tingkat 4</div>
                        <div className="font-mono text-sm font-extrabold text-white">
                          {selectedCellDetail.t4}
                        </div>
                      </div>
                      <div className="rounded-lg border border-amber-500/35 bg-amber-950/35 p-2">
                        <div className="text-amber-200">Draf</div>
                        <div className="font-mono text-sm font-extrabold text-amber-200">
                          {selectedCellDetail.draf}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-950 p-2">
                        <div className="text-slate-400">Nonaktif</div>
                        <div className="font-mono text-sm font-extrabold text-slate-300">
                          {selectedCellDetail.nonaktif}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </AdminCard>

          {/* ================= DAFTAR SOAL RINGKAS & FILTER ================= */}
          <div ref={questionListRef} className="scroll-mt-20">
            <AdminCard className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    Daftar Soal Bawaan &amp; Tambahan
                  </h3>
                  <p className="text-xs text-slate-300">
                    Menampilkan{' '}
                    <span className="font-bold text-amber-200">{filteredRows.length}</span> dari{' '}
                    {allRows.length} soal ({customRows.length} tambahan, {builtinRows.length}{' '}
                    bawaan). Klik baris untuk membuka pilihan jawaban dan detail.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <AdminButton variant="primary" onClick={openCreateModal}>
                    <Plus className="h-4 w-4" />
                    <span>Tambah Soal Manual</span>
                  </AdminButton>
                  <AdminButton variant="secondary" onClick={handleExportJson}>
                    <Download className="h-4 w-4" />
                    <span>Ekspor JSON</span>
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    onClick={() => {
                      setImportOpen(true);
                      setImportPreview(null);
                      setImportError(null);
                    }}
                  >
                    <Upload className="h-4 w-4" />
                    <span>Impor JSON</span>
                  </AdminButton>
                </div>
              </div>

              {/* Filter Controls */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <select
                  aria-label="Filter kelas soal"
                  value={filterKelas}
                  onChange={(e) => {
                    setFilterKelas(e.target.value);
                    setFilterTopik('semua');
                  }}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">Semua Kelas (4–9)</option>
                  {VALID_GRADES.map((g) => (
                    <option key={g} value={String(g)}>
                      Kelas {g} ({g <= 6 ? 'SD' : 'SMP'})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter mata pelajaran soal"
                  value={filterMapel}
                  onChange={(e) => {
                    setFilterMapel(e.target.value);
                    setFilterTopik('semua');
                  }}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">Semua Mata Pelajaran</option>
                  {SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter topik soal"
                  value={filterTopik}
                  onChange={(e) => setFilterTopik(e.target.value)}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">Semua Topik ({availableTopics.length})</option>
                  {availableTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter tingkat kesulitan soal"
                  value={filterTingkat}
                  onChange={(e) => setFilterTingkat(e.target.value)}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">Semua Tingkat (1–4)</option>
                  <option value="1">Tingkat 1 (Dasar)</option>
                  <option value="2">Tingkat 2 (Menengah)</option>
                  <option value="3">Tingkat 3 (Lanjut)</option>
                  <option value="4">Tingkat 4 (Tantangan)</option>
                </select>

                <select
                  aria-label="Filter status soal"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">Semua Status</option>
                  <option value="Disetujui">Disetujui (Aktif)</option>
                  <option value="Draf">Draf</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>

                <select
                  aria-label="Filter asal soal"
                  value={filterAsal}
                  onChange={(e) => setFilterAsal(e.target.value)}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="semua">Semua Asal (Bawaan &amp; Tambahan)</option>
                  <option value="tambahan">Soal Tambahan Saja</option>
                  <option value="bawaan">Soal Bawaan Saja</option>
                </select>

                <div className="relative sm:col-span-2">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    aria-label="Cari pertanyaan, topik, atau ID soal"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari pertanyaan, topik, ID, atau kode peta..."
                    className={`${ADMIN_INPUT_CLASS} pl-10`}
                  />
                </div>
              </div>

              {/* Filter Aktif + Tombol Hapus Filter */}
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-950/25 px-3.5 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-amber-200">Filter aktif:</span>
                    {activeFilterChips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={chip.onClear}
                        className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-amber-400/45 bg-slate-900 px-2.5 py-1 text-xs font-bold text-amber-100 hover:border-amber-300 ${ADMIN_FOCUS_RING}`}
                      >
                        <span>{chip.label}</span>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ))}
                  </div>
                  <AdminButton variant="secondary" onClick={clearAllFilters}>
                    <X className="h-4 w-4" />
                    <span>Hapus filter</span>
                  </AdminButton>
                </div>
              )}

              {/* Daftar Soal Desktop (Tabel Ringkas + Sticky Header + Expandable Row) */}
              {pagedRows.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#081121] px-4 py-10 text-center text-sm text-slate-300">
                  Tidak ada soal yang cocok dengan filter saat ini.
                </div>
              ) : (
                <>
                  <AdminSelectAllBanner
                    currentPageCount={pagedRows.length}
                    allOnPageSelected={allQuestionsOnPageSelected}
                    selectedCount={selectedQuestionIds.size}
                    totalFilteredCount={filteredRows.length}
                    itemLabel="soal"
                    onSelectAllFiltered={selectAllFilteredQuestions}
                    onClearSelection={() => setSelectedQuestionIds(new Set())}
                    onLimitExceeded={(total) =>
                      showToast(
                        'err',
                        `Terdapat ${total} soal hasil filter (batas maksimal ${MAX_BULK_ITEMS} item). Persempit filter terlebih dahulu.`
                      )
                    }
                  />

                  <div className="hidden md:block max-h-[68vh] overflow-auto rounded-xl border border-slate-700/80">
                    <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
                      <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                        <tr>
                          <th className="w-12 px-3 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={allQuestionsOnPageSelected}
                              onChange={toggleAllQuestionsOnPage}
                              aria-label="Pilih semua di halaman ini"
                              className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                            />
                          </th>
                          <th className="px-3.5 py-3 font-bold">Pertanyaan</th>
                          <th className="w-28 px-3 py-3 font-bold">Kelas</th>
                          <th className="w-40 px-3 py-3 font-bold">Mata Pelajaran</th>
                          <th className="w-24 px-3 py-3 text-center font-bold">Tingkat</th>
                          <th className="w-28 px-3 py-3 font-bold">Status</th>
                          <th className="w-36 px-3 py-3 text-right font-bold">Detail</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 bg-[#081121]">
                        {pagedRows.map((row) => {
                          const mapelInfo = getSubjectById(row.mataPelajaran);
                          const kelasLabel =
                            row.kelasList.length > 1
                              ? `Kelas ${row.kelasList.join(', ')}`
                              : `Kelas ${row.kelasUtama}`;
                          const isExpanded = Boolean(expandedQuestionIds[row.id]);
                          const isSelected = selectedQuestionIds.has(row.id);

                          return (
                            <React.Fragment key={row.id}>
                              <tr
                                onClick={() => toggleExpandQuestion(row.id)}
                                className={`cursor-pointer transition ${
                                  isSelected
                                    ? 'bg-amber-950/30 hover:bg-amber-950/40'
                                    : isExpanded
                                      ? 'bg-slate-900/90'
                                      : row.status === 'Nonaktif'
                                        ? 'bg-[#120A14]/60 hover:bg-slate-900/70'
                                        : 'hover:bg-slate-900/60'
                                }`}
                              >
                                <td
                                  className="px-3 py-3 text-center"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleQuestionSelected(row.id)}
                                    aria-label={`Pilih soal ${row.id}`}
                                    className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                                  />
                                </td>
                                <td className="px-3.5 py-3 font-semibold text-white">
                                  <p className="line-clamp-2 leading-snug">{row.pertanyaan}</p>
                                </td>
                                <td className="whitespace-nowrap px-3 py-3 text-xs font-semibold text-sky-200">
                                  {kelasLabel}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3 text-xs font-semibold text-slate-200">
                                  {mapelInfo.shortName}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3 text-center font-mono text-xs font-bold text-amber-200">
                                  Tingkat {row.tingkat}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3">
                                  <AdminStatusLabel tone={renderStatusTone(row.status)}>
                                    {row.status}
                                  </AdminStatusLabel>
                                </td>
                                <td
                                  className="whitespace-nowrap px-3 py-2 text-right"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <AdminButton
                                    variant="secondary"
                                    aria-expanded={isExpanded}
                                    onClick={() => toggleExpandQuestion(row.id)}
                                  >
                                    {isExpanded ? (
                                      <>
                                        <ChevronUp className="h-4 w-4" />
                                        <span>Tutup</span>
                                      </>
                                    ) : (
                                      <>
                                        <ChevronDown className="h-4 w-4" />
                                        <span>Detail</span>
                                      </>
                                    )}
                                  </AdminButton>
                                </td>
                              </tr>
                              {isExpanded && (
                                <tr className="bg-[#0B1528]">
                                  <td colSpan={7} className="px-4 py-3.5">
                                    {renderExpandedDetails(row, kelasLabel, mapelInfo.name)}
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile (< md): Kartu Ringkas Expandable */}
                  <div className="space-y-2.5 md:hidden">
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#081121] px-3 py-2 text-xs font-bold text-slate-200">
                      <input
                        type="checkbox"
                        checked={allQuestionsOnPageSelected}
                        onChange={toggleAllQuestionsOnPage}
                        aria-label="Pilih semua di halaman ini"
                        className={`h-5 w-5 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                      />
                      <span>Pilih semua di halaman ini ({pagedRows.length})</span>
                    </label>

                    {pagedRows.map((row) => {
                      const mapelInfo = getSubjectById(row.mataPelajaran);
                      const kelasLabel =
                        row.kelasList.length > 1
                          ? `Kelas ${row.kelasList.join(', ')}`
                          : `Kelas ${row.kelasUtama}`;
                      const isExpanded = Boolean(expandedQuestionIds[row.id]);
                      const isSelected = selectedQuestionIds.has(row.id);

                      return (
                        <article
                          key={row.id}
                          className={`rounded-xl border p-3.5 space-y-2.5 ${
                            isSelected
                              ? 'border-amber-400/60 bg-amber-950/25'
                              : row.status === 'Nonaktif'
                                ? 'border-rose-500/35 bg-[#120A14]/70'
                                : 'border-slate-700/80 bg-[#081121]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleQuestionSelected(row.id)}
                              aria-label={`Pilih soal ${row.id}`}
                              className={`mt-1 h-5 w-5 shrink-0 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                            />
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => toggleExpandQuestion(row.id)}
                              className={`min-w-0 flex-1 text-left space-y-2 rounded-lg ${ADMIN_FOCUS_RING}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-bold leading-snug text-white">
                                  {row.pertanyaan}
                                </p>
                                {isExpanded ? (
                                  <ChevronUp className="h-5 w-5 shrink-0 text-amber-300" />
                                ) : (
                                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                <AdminStatusLabel tone={renderStatusTone(row.status)}>
                                  {row.status}
                                </AdminStatusLabel>
                                <AdminStatusLabel tone="neutral">{kelasLabel}</AdminStatusLabel>
                                <AdminStatusLabel tone="neutral">
                                  {mapelInfo.shortName}
                                </AdminStatusLabel>
                                <AdminStatusLabel tone="gold">
                                  Tingkat {row.tingkat}
                                </AdminStatusLabel>
                              </div>
                            </button>
                          </div>

                          {isExpanded && renderExpandedDetails(row, kelasLabel, mapelInfo.name)}
                        </article>
                      );
                    })}
                  </div>
                </>
              )}

              <AdminPaginationBar
                totalItems={filteredRows.length}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                itemLabel="soal"
                idPrefix="bank-soal"
              />
            </AdminCard>
          </div>
        </>
      ) : subTab === 'buat' ? (
        <BuatSoalSection
          petaItems={petaItems}
          customQuestions={customQuestions}
          allExistingSummaries={allRows.map((r) => ({
            kelasList: r.kelasList,
            mataPelajaran: r.mataPelajaran,
            kodePeta: r.kodePeta,
            topik: r.topik,
            tingkat: r.tingkat,
            pertanyaan: r.pertanyaan,
            status: r.status,
          }))}
          reviewerName={reviewerName}
          onFocusReviewerInput={focusReviewerInput}
          onAuthExpired={onAuthExpired}
          onDraftsAdded={(created, updatedAt) => {
            setCustomQuestions((prev) => [...created, ...prev]);
            if (updatedAt) setBankUpdatedAt(updatedAt);
            onBankSoalChanged?.();
          }}
          onQuestionApproved={(updated, updatedAt) => {
            setCustomQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
            if (updatedAt) setBankUpdatedAt(updatedAt);
            onBankSoalChanged?.();
          }}
          onQuestionDiscarded={(deletedId, updatedAt) => {
            setCustomQuestions((prev) => prev.filter((q) => q.id !== deletedId));
            if (updatedAt) setBankUpdatedAt(updatedAt);
            onBankSoalChanged?.();
          }}
          onEditDraft={(draft) => {
            openEditModal({
              id: draft.id,
              isBuiltin: false,
              kodePeta: draft.kodePeta,
              kelasList: [draft.kelas],
              kelasUtama: draft.kelas,
              mataPelajaran: draft.mataPelajaran,
              topik: draft.topik,
              tingkat: draft.tingkat,
              pertanyaan: draft.pertanyaan,
              pilihan: draft.pilihan,
              indeksBenar: draft.indeksBenar,
              penjelasan: draft.penjelasan,
              contohSingkat: draft.contohSingkat,
              status: draft.status,
              asal: draft.asal,
              diubahPada: draft.diubahPada,
              rawCustom: draft,
            });
          }}
          onPreviewDraft={(draft) => {
            openStudentPreview(
              {
                id: draft.id,
                pertanyaan: draft.pertanyaan,
                pilihan: draft.pilihan,
                indeksBenar: draft.indeksBenar,
                penjelasan: draft.penjelasan,
                contohSingkat: draft.contohSingkat,
                tingkat: draft.tingkat,
                topik: draft.topik,
              },
              {
                kelasLabel: `Kelas ${draft.kelas}`,
                mapelName: getSubjectById(draft.mataPelajaran).name,
                status: draft.status,
              }
            );
          }}
          onBulkQuestionsUpdated={(nextQuestions, nextDisabled, updatedAt) => {
            setCustomQuestions(nextQuestions);
            setDisabledBuiltinIds(nextDisabled);
            if (updatedAt) setBankUpdatedAt(updatedAt);
            onBankSoalChanged?.();
          }}
          onToast={(tone, text) => showToast(tone, text)}
          onPushToast={onPushToast}
          onJsonDraftDirtyChange={onBuatSoalJsonDirtyChange}
        />
      ) : (
        /* ================= SUB-TAB 3: PETA KURIKULUM CP BSKAP 046/2025 ================= */
        <AdminCard className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-amber-200">
                Peta Kurikulum ({ACUAN_CP_LABEL})
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                Kelas 4 = Fase B · Kelas 5–6 = Fase C · Kelas 7–9 = Fase D (termasuk Pendidikan
                Pancasila SMP). Pembaruan terakhir:{' '}
                <span className="text-slate-100">{formatWaktuSingkat(petaUpdatedAt)}</span>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <AdminStatusLabel tone="warning">
                Perlu dicek guru: {petaStats.perlu}
              </AdminStatusLabel>
              <AdminStatusLabel tone="success">Sudah dicek: {petaStats.sudah}</AdminStatusLabel>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Filter fase kurikulum"
              value={petaFaseFilter}
              onChange={(e) => setPetaFaseFilter(e.target.value)}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="semua">Semua Fase (B, C, D)</option>
              <option value="B">Fase B (Kelas 4)</option>
              <option value="C">Fase C (Kelas 5–6)</option>
              <option value="D">Fase D (Kelas 7–9)</option>
            </select>

            <select
              aria-label="Filter kelas peta kurikulum"
              value={petaKelasFilter}
              onChange={(e) => setPetaKelasFilter(e.target.value)}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="semua">Semua Kelas (4–9)</option>
              {VALID_GRADES.map((g) => (
                <option key={g} value={String(g)}>
                  Kelas {g} (Fase {getFaseUntukKelas(g)})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter mata pelajaran peta kurikulum"
              value={petaMapelFilter}
              onChange={(e) => setPetaMapelFilter(e.target.value)}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="semua">Semua Mata Pelajaran</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter status peta kurikulum"
              value={petaStatusFilter}
              onChange={(e) => setPetaStatusFilter(e.target.value)}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="semua">Semua Status</option>
              <option value="Perlu dicek guru">Perlu dicek guru</option>
              <option value="Sudah dicek">Sudah dicek</option>
            </select>

            <input
              type="search"
              aria-label="Cari kode, elemen CP, atau topik peta kurikulum"
              value={petaQuery}
              onChange={(e) => setPetaQuery(e.target.value)}
              placeholder="Cari kode, elemen CP, topik..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          {pagedPetaItems.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-[#081121] px-4 py-10 text-center text-sm text-slate-300">
              Tidak ada baris peta kurikulum yang cocok dengan filter.
            </div>
          ) : (
            <>
              <AdminSelectAllBanner
                currentPageCount={pagedPetaItems.length}
                allOnPageSelected={allPetaOnPageSelected}
                selectedCount={selectedPetaKodes.size}
                totalFilteredCount={filteredPetaItems.length}
                itemLabel="baris peta kurikulum"
                onSelectAllFiltered={selectAllFilteredPeta}
                onClearSelection={() => setSelectedPetaKodes(new Set())}
                onLimitExceeded={(total) =>
                  showToast(
                    'err',
                    `Terdapat ${total} baris peta kurikulum (batas maksimal ${MAX_BULK_ITEMS}). Persempit filter terlebih dahulu.`
                  )
                }
              />

              {/* Desktop: Tabel dengan sticky header */}
              <div className="hidden md:block max-h-[68vh] overflow-auto rounded-xl border border-slate-700/80">
                <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
                  <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                    <tr>
                      <th className="w-12 px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={allPetaOnPageSelected}
                          onChange={toggleAllPetaOnPage}
                          aria-label="Pilih semua di halaman ini"
                          className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                        />
                      </th>
                      <th className="px-3 py-3 font-bold">Kode</th>
                      <th className="px-3 py-3 font-bold">Fase / Kelas</th>
                      <th className="px-3 py-3 font-bold">Mata Pelajaran</th>
                      <th className="px-3 py-3 font-bold">Elemen CP &amp; Topik</th>
                      <th className="px-3 py-3 font-bold">Tujuan Pembelajaran</th>
                      <th className="px-3 py-3 font-bold">CP Resmi</th>
                      <th className="px-3 py-3 font-bold">Status</th>
                      <th className="px-3 py-3 font-bold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 bg-[#081121]">
                    {pagedPetaItems.map((item) => {
                      const checked = selectedPetaKodes.has(item.kode);
                      return (
                        <tr
                          key={item.kode}
                          className={checked ? 'bg-amber-950/30 hover:bg-amber-950/40' : 'hover:bg-slate-900/60'}
                        >
                          <td className="px-3 py-2.5 text-center align-top">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePetaSelected(item.kode)}
                              aria-label={`Pilih peta kurikulum ${item.kode}`}
                              className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                            />
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 align-top font-mono font-bold text-amber-300">
                            {item.kode}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 align-top text-sky-200 font-semibold">
                            Fase {item.fase} · Kelas {item.kelas}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 align-top text-slate-200 font-semibold">
                            {getSubjectById(item.mataPelajaran).shortName}
                          </td>
                          <td className="px-3 py-2.5 align-top">
                            <div className="text-xs text-slate-400">{item.elemenCp}</div>
                            <div className="text-sm font-bold text-white">{item.topik}</div>
                          </td>
                          <td className="px-3 py-2.5 align-top text-slate-300 leading-relaxed max-w-sm">
                            {item.tujuanPembelajaran}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 align-top">
                            <AdminStatusLabel tone={item.teksCpResmi ? 'success' : 'neutral'}>
                              {item.teksCpResmi ? `Terisi (${item.teksCpResmi.length})` : 'Kosong'}
                            </AdminStatusLabel>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 align-top space-y-1">
                            <AdminStatusLabel
                              tone={item.status === 'Sudah dicek' ? 'success' : 'warning'}
                            >
                              {item.status}
                            </AdminStatusLabel>
                            {item.diperiksaOleh && (
                              <div className="text-xs text-slate-400">
                                Oleh: {item.diperiksaOleh}
                              </div>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 align-top">
                            <AdminButton
                              variant="secondary"
                              onClick={() => openEditPetaModal(item)}
                            >
                              <Edit3 className="h-4 w-4" />
                              <span>Ubah / Cek</span>
                            </AdminButton>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile (< md): Kartu Peta Kurikulum */}
              <div className="space-y-3 md:hidden">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#081121] px-3 py-2 text-xs font-bold text-slate-200">
                  <input
                    type="checkbox"
                    checked={allPetaOnPageSelected}
                    onChange={toggleAllPetaOnPage}
                    aria-label="Pilih semua di halaman ini"
                    className={`h-5 w-5 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                  />
                  <span>Pilih semua di halaman ini ({pagedPetaItems.length})</span>
                </label>

                {pagedPetaItems.map((item) => {
                  const checked = selectedPetaKodes.has(item.kode);
                  return (
                    <article
                      key={item.kode}
                      className={`rounded-xl border p-3.5 space-y-2.5 ${
                        checked
                          ? 'border-amber-400/60 bg-amber-950/25'
                          : 'border-slate-700/80 bg-[#081121]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePetaSelected(item.kode)}
                          aria-label={`Pilih peta kurikulum ${item.kode}`}
                          className={`mt-1 h-5 w-5 shrink-0 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                        />
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-amber-300">
                              {item.kode}
                            </span>
                            <AdminStatusLabel
                              tone={item.status === 'Sudah dicek' ? 'success' : 'warning'}
                            >
                              {item.status}
                            </AdminStatusLabel>
                          </div>
                          <div className="text-sm font-bold text-white">{item.topik}</div>
                          <div className="text-xs text-slate-400">
                            Fase {item.fase} · Kelas {item.kelas} ·{' '}
                            {getSubjectById(item.mataPelajaran).name} · {item.elemenCp}
                            {item.diperiksaOleh ? ` · Pemeriksa: ${item.diperiksaOleh}` : ''}
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            {item.tujuanPembelajaran}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <AdminStatusLabel tone={item.teksCpResmi ? 'success' : 'neutral'}>
                              CP Resmi:{' '}
                              {item.teksCpResmi ? `${item.teksCpResmi.length} kar.` : 'Kosong'}
                            </AdminStatusLabel>
                            <AdminButton
                              variant="secondary"
                              onClick={() => openEditPetaModal(item)}
                            >
                              <Edit3 className="h-4 w-4" />
                              <span>Ubah / Cek</span>
                            </AdminButton>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          <AdminPaginationBar
            totalItems={filteredPetaItems.length}
            page={petaPage}
            pageSize={petaPageSize}
            onPageChange={setPetaPage}
            onPageSizeChange={setPetaPageSize}
            itemLabel="baris peta kurikulum"
            idPrefix="peta-kurikulum"
          />
        </AdminCard>
      )}

      {/* ================= MODAL 1: TAMBAH / UBAH SOAL MANUAL ================= */}
      {formOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#040912]/85 p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? 'Ubah Soal Tambahan' : 'Tambah Soal Manual'}
        >
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-amber-400/40 bg-[#0D192E] p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-amber-200">
                  {formState.id ? 'Ubah Soal Tambahan' : 'Tambah Soal Manual'}
                </h3>
                {formState.id ? (
                  <p className="mt-0.5 text-xs text-slate-300">
                    ID soal <span className="font-mono font-bold text-white">{formState.id}</span>{' '}
                    tetap dan tidak diubah agar riwayat belajar siswa tetap cocok.
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-slate-300">
                    Teks biasa saja. Soal baru masuk Draf dulu.
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Tutup form soal"
                onClick={() => setFormOpen(false)}
                className={`inline-flex min-h-[44px] min-w-[44px] lg:min-h-[40px] lg:min-w-[40px] items-center justify-center rounded-xl border border-slate-700 text-slate-300 hover:text-white ${ADMIN_FOCUS_RING}`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveQuestionForm(e)} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="form-soal-kelas"
                    className="mb-1 block font-bold text-slate-200"
                  >
                    Kelas (4–9)
                  </label>
                  <select
                    id="form-soal-kelas"
                    value={formState.kelas}
                    onChange={(e) => {
                      const nextKelas = Number(e.target.value) as GradeLevel;
                      const validMapels = getMataPelajaranUntukKelas(nextKelas);
                      const nextMapel = validMapels.includes(formState.mataPelajaran)
                        ? formState.mataPelajaran
                        : validMapels[0];
                      setFormState((prev) => ({
                        ...prev,
                        kelas: nextKelas,
                        mataPelajaran: nextMapel,
                        kodePeta: '',
                      }));
                    }}
                    className={ADMIN_SELECT_CLASS}
                  >
                    {VALID_GRADES.map((g) => (
                      <option key={g} value={g}>
                        Kelas {g} ({g <= 6 ? 'SD' : 'SMP'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="form-soal-mapel"
                    className="mb-1 block font-bold text-slate-200"
                  >
                    Mata Pelajaran
                  </label>
                  <select
                    id="form-soal-mapel"
                    value={formState.mataPelajaran}
                    onChange={(e) => {
                      const nextMapel = e.target.value as SubjectId;
                      setFormState((prev) => ({
                        ...prev,
                        mataPelajaran: nextMapel,
                        kodePeta: '',
                      }));
                    }}
                    className={ADMIN_SELECT_CLASS}
                  >
                    {getMataPelajaranUntukKelas(formState.kelas).map((m) => (
                      <option key={m} value={m}>
                        {getSubjectById(m).name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="form-soal-tingkat"
                    className="mb-1 block font-bold text-slate-200"
                  >
                    Tingkat Kesulitan
                  </label>
                  <select
                    id="form-soal-tingkat"
                    value={formState.tingkat}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        tingkat: Number(e.target.value) as 1 | 2 | 3 | 4,
                      }))
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    {([1, 2, 3, 4] as const).map((t) => (
                      <option key={t} value={t}>
                        {DIFFICULTY_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="form-soal-kode-peta"
                    className="mb-1 block font-bold text-slate-200"
                  >
                    Kode Peta Kurikulum (Opsional)
                  </label>
                  <select
                    id="form-soal-kode-peta"
                    value={formState.kodePeta}
                    onChange={(e) => {
                      const kode = e.target.value;
                      const found = formPetaOptions.find((p) => p.kode === kode);
                      setFormState((prev) => ({
                        ...prev,
                        kodePeta: kode,
                        topik: found && !prev.topik.trim() ? found.topik : prev.topik,
                      }));
                    }}
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="">-- Tanpa kode peta --</option>
                    {formPetaOptions.map((p) => (
                      <option key={p.kode} value={p.kode}>
                        {p.kode} · {p.topik}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="form-soal-topik"
                    className="mb-1 block font-bold text-slate-200"
                  >
                    Topik
                  </label>
                  <input
                    id="form-soal-topik"
                    type="text"
                    required
                    maxLength={100}
                    value={formState.topik}
                    onChange={(e) => setFormState((prev) => ({ ...prev, topik: e.target.value }))}
                    placeholder="Contoh: Pecahan Senilai"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="form-soal-pertanyaan"
                  className="mb-1 block font-bold text-slate-200"
                >
                  Pertanyaan
                </label>
                <textarea
                  id="form-soal-pertanyaan"
                  required
                  rows={3}
                  maxLength={500}
                  value={formState.pertanyaan}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, pertanyaan: e.target.value }))
                  }
                  placeholder="Tulis pertanyaan dengan bahasa Indonesia yang jelas dan sopan..."
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </div>

              <div className="space-y-2">
                <div className="font-bold text-slate-200">
                  4 Pilihan Jawaban (klik ⚪ = jawaban benar)
                </div>
                {OPTION_LETTERS.map((letter, idx) => (
                  <div key={letter} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="indeksBenar"
                      aria-label={`Tandai Pilihan ${letter} sebagai jawaban benar`}
                      checked={formState.indeksBenar === idx}
                      onChange={() =>
                        setFormState((prev) => ({
                          ...prev,
                          indeksBenar: idx as 0 | 1 | 2 | 3,
                        }))
                      }
                      className="h-5 w-5 accent-emerald-400 cursor-pointer shrink-0"
                    />
                    <span className="w-5 font-mono text-sm font-bold text-amber-300">
                      {letter}.
                    </span>
                    <input
                      type="text"
                      required
                      aria-label={`Isi pilihan jawaban ${letter}`}
                      maxLength={180}
                      value={formState.pilihan[idx]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormState((prev) => {
                          const nextOpts = [...prev.pilihan] as [string, string, string, string];
                          nextOpts[idx] = val;
                          return { ...prev, pilihan: nextOpts };
                        });
                      }}
                      placeholder={`Isi pilihan ${letter}`}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="form-soal-penjelasan"
                  className="mb-1 block font-bold text-slate-200"
                >
                  Penjelasan (Wajib)
                </label>
                <textarea
                  id="form-soal-penjelasan"
                  required
                  rows={2}
                  maxLength={800}
                  value={formState.penjelasan}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, penjelasan: e.target.value }))
                  }
                  placeholder="Jelaskan mengapa jawaban tersebut benar agar siswa paham saat salah menjawab."
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="form-soal-contoh"
                    className="mb-1 block font-bold text-slate-200"
                  >
                    Contoh Singkat (Opsional)
                  </label>
                  <input
                    id="form-soal-contoh"
                    type="text"
                    maxLength={400}
                    value={formState.contohSingkat}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, contohSingkat: e.target.value }))
                    }
                    placeholder="Contoh singkat yang mudah dipahami siswa..."
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="form-soal-status"
                    className="mb-1 block font-bold text-slate-200"
                  >
                    Status Soal
                  </label>
                  <select
                    id="form-soal-status"
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, status: e.target.value as StatusSoal }))
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="Draf">Draf (belum tampil di siswa)</option>
                    <option value="Disetujui">Disetujui (tampil di siswa)</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              {formState.status === 'Disetujui' && (
                <div>
                  <label
                    htmlFor="form-soal-pemeriksa"
                    className="mb-1 block font-bold text-emerald-200"
                  >
                    Nama Pemeriksa (Wajib saat Status Disetujui)
                  </label>
                  <input
                    id="form-soal-pemeriksa"
                    type="text"
                    required
                    maxLength={80}
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Contoh: Ibu Sari / Pak Budi"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/55 bg-rose-950/70 px-3.5 py-2.5 text-xs font-semibold text-rose-200"
                >
                  {formError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <AdminButton
                  variant="secondary"
                  onClick={() =>
                    openStudentPreview(
                      {
                        id: formState.id ?? '(soal baru)',
                        pertanyaan: formState.pertanyaan || '(Pertanyaan belum diisi)',
                        pilihan: formState.pilihan.map(
                          (p, i) => p || `(Pilihan ${OPTION_LETTERS[i]} belum diisi)`
                        ) as [string, string, string, string],
                        indeksBenar: formState.indeksBenar,
                        penjelasan: formState.penjelasan || '(Penjelasan belum diisi)',
                        contohSingkat: formState.contohSingkat,
                        tingkat: formState.tingkat,
                        topik: formState.topik || 'Topik Pelajaran',
                      },
                      {
                        kelasLabel: `Kelas ${formState.kelas}`,
                        mapelName: getSubjectById(formState.mataPelajaran).name,
                        status: formState.status,
                      }
                    )
                  }
                >
                  <Eye className="h-4 w-4" />
                  <span>Pratinjau Siswa</span>
                </AdminButton>

                <div className="flex items-center gap-2">
                  <AdminButton variant="secondary" onClick={() => setFormOpen(false)}>
                    Batal
                  </AdminButton>
                  <AdminButton variant="primary" type="submit" disabled={saving}>
                    <Save className="h-4 w-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan Soal'}</span>
                  </AdminButton>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: PRATINJAU TAMPILAN SISWA ================= */}
      {previewQuestion && previewMeta && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#040912]/88 p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Tampilan Siswa"
        >
          <div className="my-auto w-full max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/40 bg-[#0A1629] px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-200">
                <AdminStatusLabel tone="gold">Pratinjau Siswa</AdminStatusLabel>
                <span>
                  {previewMeta.kelasLabel} · {previewMeta.mapelName}
                </span>
                <AdminStatusLabel tone={renderStatusTone(previewMeta.status)}>
                  Status: {previewMeta.status}
                </AdminStatusLabel>
              </div>
              <AdminButton
                variant="secondary"
                onClick={() => {
                  setPreviewQuestion(null);
                  setPreviewSelectedIdx(null);
                }}
              >
                <X className="h-4 w-4" />
                <span>Tutup</span>
              </AdminButton>
            </div>

            <div className="jrpg-frame space-y-4 p-4 sm:p-5 text-slate-100 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <AdminStatusLabel tone="gold">{previewQuestion.topic}</AdminStatusLabel>
                  <AdminStatusLabel tone="neutral">
                    Tingkat {previewQuestion.difficulty}
                  </AdminStatusLabel>
                </div>
                <span className="font-mono text-xs text-slate-300">
                  Klik pilihan atau tekan tombol 1–4
                </span>
              </div>

              <h4 className="font-display text-lg font-extrabold leading-snug text-white sm:text-xl">
                {previewQuestion.question}
              </h4>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {previewQuestion.options.map((opt, idx) => {
                  const answered = previewSelectedIdx !== null;
                  const isPicked = previewSelectedIdx === idx;
                  const isRight = idx === previewQuestion.correctIndex;

                  let btnClass =
                    'border-white/20 bg-[#0B172A] text-slate-100 hover:border-amber-400 hover:bg-[#132440]';
                  if (answered) {
                    if (isRight) {
                      btnClass = 'border-emerald-400 bg-emerald-950/80 text-emerald-100';
                    } else if (isPicked) {
                      btnClass = 'border-rose-400 bg-rose-950/80 text-rose-100';
                    } else {
                      btnClass = 'border-white/10 bg-[#08101E] text-slate-400 opacity-70';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => setPreviewSelectedIdx(idx)}
                      className={`flex min-h-[52px] items-start gap-2.5 rounded-xl border p-3 text-left text-sm font-semibold transition ${ADMIN_FOCUS_RING} ${btnClass}`}
                    >
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-amber-400/45 bg-amber-500/15 font-mono text-xs font-extrabold text-amber-300">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {previewSelectedIdx !== null && (
                <div className="space-y-3 pt-1">
                  {previewSelectedIdx === previewQuestion.correctIndex ? (
                    <div className="rounded-xl border border-emerald-400/55 bg-emerald-950/70 p-3.5 text-sm text-emerald-100 space-y-1.5">
                      <div className="flex items-center gap-2 font-extrabold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Jawaban Benar!</span>
                      </div>
                      <p className="text-xs leading-relaxed text-emerald-100/95">
                        {previewQuestion.explanation}
                      </p>
                    </div>
                  ) : (
                    previewGuidance && (
                      <div className="rounded-xl border border-amber-400/55 bg-[#121D33] p-3.5 text-xs text-slate-100 space-y-2">
                        <div className="flex items-center gap-2 font-extrabold text-amber-300">
                          <XCircle className="h-4 w-4 text-rose-400" />
                          <span>{previewGuidance.gentleIntro}</span>
                        </div>
                        <p className="leading-relaxed text-slate-200">
                          {previewGuidance.explanation}
                        </p>
                        <div className="rounded-lg border border-emerald-400/45 bg-emerald-950/55 px-3 py-2 text-emerald-200">
                          <span className="font-bold">Jawaban yang benar: </span>
                          {previewGuidance.correctAnswer}
                        </div>
                        <div className="rounded-lg border border-sky-400/35 bg-sky-950/45 px-3 py-2 text-sky-100">
                          <span className="font-bold">Contoh singkat: </span>
                          {previewGuidance.shortExample}
                        </div>
                      </div>
                    )
                  )}

                  <div className="flex justify-end">
                    <AdminButton variant="secondary" onClick={() => setPreviewSelectedIdx(null)}>
                      <RotateCcw className="h-4 w-4" />
                      <span>Coba Jawab Lagi</span>
                    </AdminButton>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: IMPOR JSON ================= */}
      {importOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#040912]/85 p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Impor JSON Bank Soal"
        >
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-amber-400/40 bg-[#0D192E] p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-amber-200">Impor JSON Bank Soal</h3>
                <p className="mt-0.5 text-xs text-slate-300">
                  JSON dicek dulu sebelum disimpan.
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal impor"
                onClick={() => setImportOpen(false)}
                className={`inline-flex min-h-[44px] min-w-[44px] lg:min-h-[40px] lg:min-w-[40px] items-center justify-center rounded-xl border border-slate-700 text-slate-300 hover:text-white ${ADMIN_FOCUS_RING}`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 ${
                    importMode === 'impor_luar'
                      ? 'border-amber-400 bg-amber-950/45 text-amber-100'
                      : 'border-slate-700 bg-slate-900/60 text-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'impor_luar'}
                    onChange={() => {
                      setImportMode('impor_luar');
                      setImportPreview(null);
                    }}
                    className="mt-1 h-4 w-4 accent-amber-400 shrink-0"
                  />
                  <div>
                    <div className="text-sm font-extrabold">Impor dari luar (masuk Draf)</div>
                    <div className="mt-0.5 text-xs text-slate-300">
                      Soal baru masuk Draf dulu.
                    </div>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 ${
                    importMode === 'pulihkan_cadangan'
                      ? 'border-emerald-400 bg-emerald-950/45 text-emerald-100'
                      : 'border-slate-700 bg-slate-900/60 text-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'pulihkan_cadangan'}
                    onChange={() => {
                      setImportMode('pulihkan_cadangan');
                      setImportPreview(null);
                    }}
                    className="mt-1 h-4 w-4 accent-emerald-400 shrink-0"
                  />
                  <div>
                    <div className="text-sm font-extrabold">Pulihkan cadangan</div>
                    <div className="mt-0.5 text-xs text-slate-300">
                      Status asli dari file tetap dipakai.
                    </div>
                  </div>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="impor-file-json"
                  className={`inline-flex min-h-[44px] lg:min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-600 bg-slate-900 px-3.5 py-2 text-sm font-bold text-slate-100 hover:border-amber-400 ${ADMIN_FOCUS_RING}`}
                >
                  <Upload className="h-4 w-4" />
                  <span>Pilih File JSON</span>
                  <input
                    id="impor-file-json"
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportFileChange}
                    className="sr-only"
                  />
                </label>
                {importFileName && (
                  <span className="font-mono text-xs text-slate-300">{importFileName}</span>
                )}
              </div>

              <div>
                <label htmlFor="impor-teks-json" className="mb-1 block font-bold text-slate-200">
                  Atau tempel isi JSON di sini
                </label>
                <textarea
                  id="impor-teks-json"
                  rows={6}
                  value={importRawText}
                  onChange={(e) => {
                    setImportRawText(e.target.value);
                    setImportPreview(null);
                    setImportError(null);
                  }}
                  placeholder='{"questions": [ ... ]}'
                  className={`${ADMIN_TEXTAREA_CLASS} font-mono text-xs`}
                />
              </div>

              {importError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/55 bg-rose-950/70 px-3.5 py-2.5 font-semibold text-rose-200"
                >
                  {importError}
                </div>
              )}

              {importPreview && (
                <div className="rounded-xl border border-slate-700 bg-slate-950/80 p-3.5 space-y-3">
                  <div className="text-sm font-extrabold text-amber-200">
                    Hasil Pemeriksaan (Belum Disimpan)
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono">
                    <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/45 p-2.5 text-center">
                      <div className="text-lg font-black text-emerald-300">
                        {importPreview.summary.baru}
                      </div>
                      <div className="text-xs text-emerald-200">Soal Baru</div>
                    </div>
                    <div className="rounded-lg border border-sky-500/40 bg-sky-950/45 p-2.5 text-center">
                      <div className="text-lg font-black text-sky-300">
                        {importPreview.summary.sama}
                      </div>
                      <div className="text-xs text-sky-200">Sudah Sama</div>
                    </div>
                    <div className="rounded-lg border border-amber-500/40 bg-amber-950/45 p-2.5 text-center">
                      <div className="text-lg font-black text-amber-300">
                        {importPreview.summary.diperbarui}
                      </div>
                      <div className="text-xs text-amber-200">Diperbarui</div>
                    </div>
                    <div className="rounded-lg border border-rose-500/45 bg-rose-950/50 p-2.5 text-center">
                      <div className="text-lg font-black text-rose-300">
                        {importPreview.summary.ditolak}
                      </div>
                      <div className="text-xs text-rose-200">Ditolak</div>
                    </div>
                  </div>

                  {importPreview.rejected.length > 0 && (
                    <div className="max-h-40 overflow-y-auto rounded-lg border border-rose-500/35 bg-rose-950/35 p-2.5 space-y-1.5">
                      <div className="font-bold text-rose-200">
                        Daftar baris ditolak (maks. 100 ditampilkan):
                      </div>
                      {importPreview.rejected.map((rej, idx) => (
                        <div key={idx} className="text-xs text-rose-100/90">
                          <span className="font-mono font-bold text-rose-300">
                            Baris #{rej.index}
                          </span>
                          {rej.id ? ` (${rej.id})` : ''}: {rej.alasan}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <AdminButton variant="secondary" onClick={() => setImportOpen(false)}>
                  Batal
                </AdminButton>
                <AdminButton
                  variant="secondary"
                  disabled={importBusy || !importRawText.trim()}
                  disabledReason="Pilih file atau tempel isi JSON terlebih dahulu"
                  onClick={() => void runImportRequest(true)}
                >
                  {importBusy ? 'Memeriksa...' : 'Periksa Isi JSON'}
                </AdminButton>
                <AdminButton
                  variant="primary"
                  disabled={
                    importBusy ||
                    !importPreview ||
                    (importPreview.summary.baru === 0 &&
                      importPreview.summary.diperbarui === 0 &&
                      (importPreview.disabledBuiltinCount ?? 0) === 0)
                  }
                  disabledReason="Periksa isi JSON dulu dan pastikan ada soal baru atau diperbarui"
                  onClick={() => void runImportRequest(false)}
                >
                  Simpan Hasil Impor
                </AdminButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 4: UBAH / CEK PETA KURIKULUM ================= */}
      {editingPeta && petaDraft && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#040912]/85 p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Ubah Baris Peta Kurikulum"
        >
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-amber-400/40 bg-[#0D192E] p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-amber-200">
                  Cek &amp; Ubah Peta Kurikulum · {editingPeta.kode}
                </h3>
                <p className="mt-0.5 text-xs text-slate-300">
                  Fase {editingPeta.fase} · Kelas {editingPeta.kelas} ·{' '}
                  {getSubjectById(editingPeta.mataPelajaran).name} ({ACUAN_CP_LABEL})
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal peta kurikulum"
                onClick={() => {
                  setEditingPeta(null);
                  setPetaDraft(null);
                }}
                className={`inline-flex min-h-[44px] min-w-[44px] lg:min-h-[40px] lg:min-w-[40px] items-center justify-center rounded-xl border border-slate-700 text-slate-300 hover:text-white ${ADMIN_FOCUS_RING}`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSavePetaEdit(e)} className="space-y-3 text-xs">
              <div>
                <label htmlFor="peta-elemen-cp" className="mb-1 block font-bold text-slate-200">
                  Elemen CP
                </label>
                <input
                  id="peta-elemen-cp"
                  type="text"
                  required
                  maxLength={140}
                  value={petaDraft.elemenCp}
                  onChange={(e) =>
                    setPetaDraft((prev) => (prev ? { ...prev, elemenCp: e.target.value } : prev))
                  }
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="peta-topik" className="mb-1 block font-bold text-slate-200">
                  Topik
                </label>
                <input
                  id="peta-topik"
                  type="text"
                  required
                  maxLength={120}
                  value={petaDraft.topik}
                  onChange={(e) =>
                    setPetaDraft((prev) => (prev ? { ...prev, topik: e.target.value } : prev))
                  }
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="peta-tujuan" className="mb-1 block font-bold text-slate-200">
                  Tujuan Pembelajaran
                </label>
                <textarea
                  id="peta-tujuan"
                  rows={2}
                  required
                  maxLength={400}
                  value={petaDraft.tujuanPembelajaran}
                  onChange={(e) =>
                    setPetaDraft((prev) =>
                      prev ? { ...prev, tujuanPembelajaran: e.target.value } : prev
                    )
                  }
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </div>

              <div>
                <label htmlFor="peta-teks-cp" className="mb-1 block font-bold text-slate-200">
                  Teks CP Resmi (Tempel dari Dokumen BSKAP 046/H/KR/2025)
                </label>
                <textarea
                  id="peta-teks-cp"
                  rows={5}
                  maxLength={3000}
                  value={petaDraft.teksCpResmi}
                  onChange={(e) =>
                    setPetaDraft((prev) => (prev ? { ...prev, teksCpResmi: e.target.value } : prev))
                  }
                  placeholder="Kosong secara bawaan. Tempelkan kutipan resmi Capaian Pembelajaran di sini bila sudah diverifikasi."
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </div>

              <div>
                <label htmlFor="peta-status" className="mb-1 block font-bold text-slate-200">
                  Status Verifikasi Guru
                </label>
                <select
                  id="peta-status"
                  value={petaDraft.status}
                  onChange={(e) =>
                    setPetaDraft((prev) =>
                      prev
                        ? { ...prev, status: e.target.value as StatusPetaKurikulum }
                        : prev
                    )
                  }
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="Perlu dicek guru">Perlu dicek guru</option>
                  <option value="Sudah dicek">Sudah dicek</option>
                </select>
              </div>

              {petaFormError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/55 bg-rose-950/70 px-3.5 py-2.5 font-semibold text-rose-200"
                >
                  {petaFormError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <AdminButton
                  variant="secondary"
                  onClick={() => {
                    setEditingPeta(null);
                    setPetaDraft(null);
                  }}
                >
                  Batal
                </AdminButton>
                <AdminButton variant="primary" type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Peta Kurikulum'}</span>
                </AdminButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {subTab === 'soal' && (
        <AdminBulkActionBar
          selectedCount={selectedQuestionIds.size}
          itemLabel="soal"
          busy={bulkBusy}
          onClearSelection={() => setSelectedQuestionIds(new Set())}
          actions={[
            {
              id: 'setujui',
              label: 'Setujui',
              icon: <CheckCircle2 className="h-4 w-4" />,
              variant: 'primary',
              showOnMobile: true,
              onClick: () => openBankSoalBulkConfirm('setujui'),
            },
            {
              id: 'jadikan_draf',
              label: 'Jadikan Draf',
              icon: <RotateCcw className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => openBankSoalBulkConfirm('jadikan_draf'),
            },
            {
              id: 'nonaktifkan',
              label: 'Nonaktifkan',
              icon: <XCircle className="h-4 w-4" />,
              variant: 'danger',
              onClick: () => openBankSoalBulkConfirm('nonaktifkan'),
            },
            {
              id: 'ubah_tingkat',
              label: 'Ubah tingkat',
              icon: <Sliders className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => openBankSoalBulkConfirm('ubah_tingkat'),
            },
            {
              id: 'ekspor',
              label: 'Ekspor JSON',
              icon: <Download className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => openBankSoalBulkConfirm('ekspor'),
            },
            {
              id: 'hapus',
              label: 'Hapus',
              icon: <Trash2 className="h-4 w-4" />,
              variant: 'danger',
              onClick: () => openBankSoalBulkConfirm('hapus'),
            },
          ]}
        />
      )}

      <AdminConfirmDialog
        open={bulkConfirmAction !== null}
        title={
          bulkConfirmAction === 'setujui'
            ? `Setujui ${selectedQuestionRows.length} soal terpilih?`
            : bulkConfirmAction === 'jadikan_draf'
              ? `Jadikan Draf ${selectedQuestionRows.length} soal terpilih?`
              : bulkConfirmAction === 'nonaktifkan'
                ? `Nonaktifkan ${selectedQuestionRows.length} soal terpilih?`
                : bulkConfirmAction === 'ubah_tingkat'
                  ? `Ubah tingkat ${selectedQuestionRows.length} soal terpilih?`
                  : bulkConfirmAction === 'ekspor'
                    ? `Ekspor ${selectedQuestionRows.length} soal terpilih ke JSON?`
                    : `Hapus ${selectedQuestionRows.length} soal terpilih?`
        }
        description={
          bulkConfirmAction === 'setujui'
            ? 'Soal yang memenuhi validasi dan pemeriksaan hitungan akan aktif untuk siswa. Soal yang tidak memenuhi syarat akan dilewati beserta alasannya.'
            : bulkConfirmAction === 'jadikan_draf'
              ? 'Soal tambahan yang dipilih akan kembali ke status Draf dan tidak tampil untuk siswa. Soal bawaan akan dilewati.'
              : bulkConfirmAction === 'nonaktifkan'
                ? 'Soal yang dipilih tidak akan muncul di permainan siswa sampai diaktifkan kembali.'
                : bulkConfirmAction === 'ubah_tingkat'
                  ? 'Pilih tingkat kesulitan baru (1–4) untuk soal tambahan yang dipilih. Soal bawaan akan dilewati.'
                  : bulkConfirmAction === 'ekspor'
                    ? 'File JSON berisi daftar soal terpilih akan diunduh ke perangkat Anda.'
                    : 'Hanya soal tambahan yang akan dihapus permanen. Soal bawaan akan dilewati karena hanya dapat dinonaktifkan.'
        }
        items={buildBulkExampleLines(
          selectedQuestionRows.map((r) => ({ id: r.id, label: r.pertanyaan }))
        )}
        confirmLabel={
          bulkConfirmAction === 'setujui'
            ? 'Ya, Setujui'
            : bulkConfirmAction === 'jadikan_draf'
              ? 'Ya, Jadikan Draf'
              : bulkConfirmAction === 'nonaktifkan'
                ? 'Ya, Nonaktifkan'
                : bulkConfirmAction === 'ubah_tingkat'
                  ? `Ubah ke Tingkat ${bulkTargetTingkat}`
                  : bulkConfirmAction === 'ekspor'
                    ? 'Unduh JSON'
                    : 'Ya, Hapus Permanen'
        }
        confirmVariant={
          bulkConfirmAction === 'hapus' || bulkConfirmAction === 'nonaktifkan'
            ? 'danger'
            : 'primary'
        }
        requireCountInput={
          bulkConfirmAction === 'hapus' ? selectedQuestionRows.length : undefined
        }
        busy={bulkBusy}
        onConfirm={() => void executeBankSoalBulkAction()}
        onCancel={() => setBulkConfirmAction(null)}
      >
        {bulkConfirmAction === 'ubah_tingkat' && (
          <div className="space-y-1.5">
            <label
              htmlFor="bulk-target-tingkat"
              className="block text-xs font-bold text-slate-200"
            >
              Tingkat kesulitan tujuan
            </label>
            <select
              id="bulk-target-tingkat"
              value={bulkTargetTingkat}
              onChange={(e) => setBulkTargetTingkat(Number(e.target.value) as 1 | 2 | 3 | 4)}
              className={ADMIN_SELECT_CLASS}
            >
              <option value={1}>Tingkat 1 (Dasar)</option>
              <option value={2}>Tingkat 2 (Menengah)</option>
              <option value={3}>Tingkat 3 (Menantang)</option>
              <option value={4}>Tingkat 4 (Mahir)</option>
            </select>
          </div>
        )}
      </AdminConfirmDialog>

      {subTab === 'peta' && (
        <AdminBulkActionBar
          selectedCount={selectedPetaKodes.size}
          itemLabel="baris peta kurikulum"
          busy={petaBulkBusy}
          onClearSelection={() => setSelectedPetaKodes(new Set())}
          actions={[
            {
              id: 'peta-sudah',
              label: 'Tandai "Sudah dicek"',
              icon: <CheckCircle2 className="h-4 w-4" />,
              variant: 'primary',
              showOnMobile: true,
              onClick: () => handleOpenPetaBulkConfirm('Sudah dicek'),
            },
            {
              id: 'peta-perlu',
              label: 'Tandai "Perlu dicek guru"',
              icon: <RotateCcw className="h-4 w-4" />,
              variant: 'secondary',
              onClick: () => handleOpenPetaBulkConfirm('Perlu dicek guru'),
            },
          ]}
        />
      )}

      <AdminConfirmDialog
        open={petaBulkConfirmStatus !== null}
        title={
          petaBulkConfirmStatus === 'Sudah dicek'
            ? `Tandai ${selectedPetaRows.length} baris peta kurikulum "Sudah dicek"?`
            : `Tandai ${selectedPetaRows.length} baris peta kurikulum "Perlu dicek guru"?`
        }
        description={
          petaBulkConfirmStatus === 'Sudah dicek'
            ? `Nama pemeriksa "${reviewerName.trim()}" akan dicatat pada baris yang diubah.`
            : 'Baris yang dipilih akan ditandai kembali sebagai "Perlu dicek guru".'
        }
        items={buildBulkExampleLines(
          selectedPetaRows.map((p) => ({ id: p.kode, label: p.topik }))
        )}
        confirmLabel={
          petaBulkConfirmStatus === 'Sudah dicek'
            ? 'Ya, Tandai Sudah Dicek'
            : 'Ya, Tandai Perlu Dicek Guru'
        }
        confirmVariant="primary"
        busy={petaBulkBusy}
        onConfirm={() => void executePetaBulkAction()}
        onCancel={() => setPetaBulkConfirmStatus(null)}
      />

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
