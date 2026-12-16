import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Edit3,
  Eye,
  FileCode2,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  ARTI_TINGKAT_KESULITAN,
  analyzeQuestionQuality,
  buildExternalAiPrompt,
  getAutoMathSpec,
} from '../data/bankSoalChecker';
import {
  VALID_GRADES,
  parsePastedJsonWithLocation,
  validateReviewerName,
  type BankSoalItem,
} from '../data/bankSoalValidation';
import { getSubjectById } from '../data/curriculum';
import {
  getFaseUntukKelas,
  getMataPelajaranUntukKelas,
  type PetaKurikulumItem,
} from '../data/petaKurikulum';
import type { GradeLevel, SubjectId } from '../types/game';
import {
  clearBuatSoalJsonDraft,
  loadAdminNavState,
  loadBuatSoalJsonDraft,
  saveAdminNavState,
  saveBuatSoalJsonDraft,
  type BuatSoalSubTab,
} from './AdminSessionDrafts';
import type { AdminToastInput } from './AdminDashboard';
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

interface ExistingQuestionSummary {
  kelasList: GradeLevel[];
  mataPelajaran: SubjectId;
  kodePeta: string;
  topik: string;
  tingkat: 1 | 2 | 3 | 4;
  pertanyaan: string;
  status: 'Draf' | 'Disetujui' | 'Nonaktif';
}

interface BatchCheckResponse {
  ok: boolean;
  dryRun?: boolean;
  strippedFence?: boolean;
  summary?: {
    total: number;
    siapSimpan: number;
    duplikat: number;
    ditolak: number;
    tandaKuning: number;
    tandaMerah: number;
  };
  items?: BankSoalItem[];
  rejected?: Array<{
    index: number;
    pertanyaan?: string;
    jenis: 'validasi' | 'duplikat';
    alasan: string;
  }>;
  syntaxError?: {
    line: number;
    column: number;
    snippet: string;
  };
  updatedAt?: string;
  error?: string;
}

interface BuatSoalSectionProps {
  petaItems: PetaKurikulumItem[];
  customQuestions: BankSoalItem[];
  allExistingSummaries: ExistingQuestionSummary[];
  reviewerName: string;
  onFocusReviewerInput?: () => void;
  onAuthExpired: () => void;
  onDraftsAdded: (created: BankSoalItem[], updatedAt?: string) => void;
  onQuestionApproved: (updated: BankSoalItem, updatedAt?: string) => void;
  onQuestionDiscarded: (deletedId: string, updatedAt?: string) => void;
  onBulkQuestionsUpdated?: (
    questions: BankSoalItem[],
    disabledBuiltinIds: string[],
    updatedAt?: string
  ) => void;
  onEditDraft: (draft: BankSoalItem) => void;
  onPreviewDraft: (draft: BankSoalItem) => void;
  onToast: (tone: 'ok' | 'err', text: string) => void;
  onPushToast?: (toast: AdminToastInput) => void;
  onJsonDraftDirtyChange?: (dirty: boolean) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const TOTAL_CHOICES: Array<10 | 20 | 40> = [10, 20, 40];

function defaultDistributionForTotal(total: 10 | 20 | 40): Record<1 | 2 | 3 | 4, number> {
  if (total === 10) return { 1: 3, 2: 3, 3: 2, 4: 2 };
  if (total === 20) return { 1: 5, 2: 5, 3: 5, 4: 5 };
  return { 1: 10, 2: 10, 3: 10, 4: 10 };
}

export const BuatSoalSection: React.FC<BuatSoalSectionProps> = ({
  petaItems,
  customQuestions,
  allExistingSummaries,
  reviewerName,
  onFocusReviewerInput,
  onAuthExpired,
  onDraftsAdded,
  onQuestionApproved,
  onQuestionDiscarded,
  onBulkQuestionsUpdated,
  onEditDraft,
  onPreviewDraft,
  onToast,
  onPushToast,
  onJsonDraftDirtyChange,
}) => {
  // === 3 SUB-TAB DALAM BUAT SOAL ===
  const [innerTab, setInnerTabState] = useState<BuatSoalSubTab>(
    () => loadAdminNavState().buatSoalSubTab
  );
  const setInnerTab = useCallback((next: BuatSoalSubTab) => {
    setInnerTabState(next);
    saveAdminNavState({ buatSoalSubTab: next });
  }, []);

  // === TAB 1: MATEMATIKA OTOMATIS ===
  const [autoKelas, setAutoKelas] = useState<GradeLevel>(4);
  const [autoTingkat, setAutoTingkat] = useState<1 | 2 | 3 | 4>(1);
  const [autoJumlah, setAutoJumlah] = useState<number>(10);
  const [autoBusy, setAutoBusy] = useState<boolean>(false);
  const [autoMessage, setAutoMessage] = useState<string | null>(null);

  // === TAB 2: BANTUAN AI DI LUAR GAME ===
  const [aiKelas, setAiKelas] = useState<GradeLevel>(4);
  const [aiMapel, setAiMapel] = useState<SubjectId>('matematika');
  const [selectedPetaKodes, setSelectedPetaKodes] = useState<string[]>([]);
  const [aiTotal, setAiTotal] = useState<10 | 20 | 40>(20);
  const [aiDist, setAiDist] = useState<Record<1 | 2 | 3 | 4, number>>(() =>
    defaultDistributionForTotal(20)
  );
  const [showPromptPreview, setShowPromptPreview] = useState<boolean>(false);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);

  // Kotak Tempel Hasil (disimpan sementara di sessionStorage agar tidak hilang saat reload/login ulang)
  const [pastedText, setPastedTextState] = useState<string>(() => loadBuatSoalJsonDraft());
  const setPastedText = (next: string) => {
    setPastedTextState(next);
    if (!next.trim()) {
      clearBuatSoalJsonDraft();
    } else {
      saveBuatSoalJsonDraft(next);
    }
  };
  useEffect(() => {
    onJsonDraftDirtyChange?.(pastedText.trim().length > 0);
  }, [onJsonDraftDirtyChange, pastedText]);

  const [batchBusy, setBatchBusy] = useState<boolean>(false);
  const [batchSyntaxError, setBatchSyntaxError] = useState<{
    message: string;
    line: number;
    column: number;
    snippet: string;
  } | null>(null);
  const [batchGeneralError, setBatchGeneralError] = useState<string | null>(null);
  const [batchResult, setBatchResult] = useState<BatchCheckResponse | null>(null);

  // === TAB 3: PERIKSA DRAF (SATU PER SATU) ===
  const [draftOriginFilter, setDraftOriginFilter] = useState<string>('semua');
  const [reviewIdx, setReviewIdx] = useState<number>(0);
  const [reviewBusy, setReviewBusy] = useState<boolean>(false);
  const [discardTarget, setDiscardTarget] = useState<BankSoalItem | null>(null);
  const [reviewerError, setReviewerError] = useState<string | null>(null);

  const petaByKode = useMemo(() => {
    const map: Record<string, PetaKurikulumItem> = {};
    for (const item of petaItems) {
      map[item.kode] = item;
    }
    return map;
  }, [petaItems]);

  const autoSpec = useMemo(() => getAutoMathSpec(autoKelas, autoTingkat), [autoKelas, autoTingkat]);
  const autoMappedPeta = autoSpec ? petaByKode[autoSpec.kodePeta] : undefined;

  const validAiSubjects = useMemo(() => getMataPelajaranUntukKelas(aiKelas), [aiKelas]);

  useEffect(() => {
    if (!validAiSubjects.includes(aiMapel)) {
      setAiMapel(validAiSubjects[0]);
    }
  }, [validAiSubjects, aiMapel]);

  const availableAiPeta = useMemo(() => {
    return petaItems.filter((p) => p.kelas === aiKelas && p.mataPelajaran === aiMapel);
  }, [petaItems, aiKelas, aiMapel]);

  useEffect(() => {
    setSelectedPetaKodes((prev) => {
      const validSet = new Set(availableAiPeta.map((p) => p.kode));
      const kept = prev.filter((k) => validSet.has(k));
      if (kept.length > 0) return kept;
      return availableAiPeta.length > 0 ? [availableAiPeta[0].kode] : [];
    });
  }, [availableAiPeta]);

  const selectedPetaList = useMemo(() => {
    const kodeSet = new Set(selectedPetaKodes);
    return availableAiPeta.filter((p) => kodeSet.has(p.kode));
  }, [availableAiPeta, selectedPetaKodes]);

  const distSum = aiDist[1] + aiDist[2] + aiDist[3] + aiDist[4];

  const existingForSelectedTopics = useMemo(() => {
    const selectedKodeSet = new Set(selectedPetaList.map((p) => p.kode.toLowerCase()));
    const selectedTopicSet = new Set(selectedPetaList.map((p) => p.topik.toLowerCase().trim()));
    return allExistingSummaries
      .filter((q) => {
        if (q.status === 'Nonaktif') return false;
        if (q.mataPelajaran !== aiMapel) return false;
        if (!q.kelasList.includes(aiKelas)) return false;
        if (q.kodePeta && selectedKodeSet.has(q.kodePeta.toLowerCase())) return true;
        const normTopik = q.topik.toLowerCase().trim();
        for (const t of selectedTopicSet) {
          if (normTopik === t || normTopik.includes(t) || t.includes(normTopik)) return true;
        }
        return false;
      })
      .map((q) => ({
        pertanyaan: q.pertanyaan,
        topik: q.topik,
        tingkat: q.tingkat,
      }));
  }, [allExistingSummaries, aiKelas, aiMapel, selectedPetaList]);

  const generatedPromptText = useMemo(() => {
    if (selectedPetaList.length === 0) return '';
    return buildExternalAiPrompt({
      kelas: aiKelas,
      mataPelajaran: aiMapel,
      selectedPeta: selectedPetaList,
      totalCount: aiTotal,
      distribution: aiDist,
      existingQuestions: existingForSelectedTopics,
    });
  }, [aiKelas, aiMapel, selectedPetaList, aiTotal, aiDist, existingForSelectedTopics]);

  const allDraftCount = useMemo(
    () => customQuestions.filter((q) => q.status === 'Draf').length,
    [customQuestions]
  );

  const draftQueue = useMemo(() => {
    return customQuestions.filter((q) => {
      if (q.status !== 'Draf') return false;
      if (draftOriginFilter === 'semua') return true;
      return q.asal === draftOriginFilter;
    });
  }, [customQuestions, draftOriginFilter]);

  useEffect(() => {
    if (draftQueue.length === 0) {
      setReviewIdx(0);
    } else if (reviewIdx >= draftQueue.length) {
      setReviewIdx(draftQueue.length - 1);
    }
  }, [draftQueue.length, reviewIdx]);

  useEffect(() => {
    if (reviewerName.trim()) {
      setReviewerError(null);
    }
  }, [reviewerName]);

  // === SELEKSI MASSAL DAFTAR DRAF ===
  const [selectedDraftIds, setSelectedDraftIds] = useState<Set<string>>(() => new Set());
  const [draftPage, setDraftPage] = useState<number>(1);
  const [draftPageSize, setDraftPageSize] = useState<number>(25);
  const [bulkApproveConfirmOpen, setBulkApproveConfirmOpen] = useState<boolean>(false);
  const [bulkApproveBusy, setBulkApproveBusy] = useState<boolean>(false);
  const [bulkReasonModal, setBulkReasonModal] = useState<{
    title: string;
    summary: string;
    skipped: BulkSkippedEntry[];
  } | null>(null);

  useEffect(() => {
    setSelectedDraftIds(new Set());
    setDraftPage(1);
  }, [draftOriginFilter, innerTab]);

  useEffect(() => {
    const validIds = new Set(draftQueue.map((d) => d.id));
    setSelectedDraftIds((prev) => {
      if (prev.size === 0) return prev;
      const next = new Set<string>();
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id);
      });
      return next.size === prev.size ? prev : next;
    });
  }, [draftQueue]);

  const pagedDraftQueue = useMemo(() => {
    const start = (draftPage - 1) * draftPageSize;
    return draftQueue.slice(start, start + draftPageSize);
  }, [draftQueue, draftPage, draftPageSize]);

  const allDraftsOnPageSelected = useMemo(
    () => pagedDraftQueue.length > 0 && pagedDraftQueue.every((d) => selectedDraftIds.has(d.id)),
    [pagedDraftQueue, selectedDraftIds]
  );

  const toggleDraftSelected = useCallback((id: string) => {
    setSelectedDraftIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAllDraftsOnPage = useCallback(() => {
    setSelectedDraftIds((prev) => {
      const next = new Set(prev);
      if (allDraftsOnPageSelected) {
        pagedDraftQueue.forEach((d) => next.delete(d.id));
      } else {
        pagedDraftQueue.forEach((d) => next.add(d.id));
      }
      return next;
    });
  }, [allDraftsOnPageSelected, pagedDraftQueue]);

  const selectAllFilteredDrafts = useCallback(() => {
    if (draftQueue.length > MAX_BULK_ITEMS) {
      onToast(
        'err',
        `Jumlah draf (${draftQueue.length}) melebihi batas ${MAX_BULK_ITEMS} item. Persempit filter asal draf terlebih dahulu.`
      );
      return;
    }
    setSelectedDraftIds(new Set(draftQueue.map((d) => d.id)));
  }, [draftQueue, onToast]);

  const selectedDraftList = useMemo(
    () => draftQueue.filter((d) => selectedDraftIds.has(d.id)),
    [draftQueue, selectedDraftIds]
  );

  const emitToast = useCallback(
    (toast: AdminToastInput) => {
      if (onPushToast) {
        onPushToast(toast);
      } else {
        onToast(toast.tone === 'err' ? 'err' : 'ok', toast.text);
      }
    },
    [onPushToast, onToast]
  );

  const handleOpenBulkApproveDrafts = () => {
    if (selectedDraftIds.size === 0) return;
    if (selectedDraftIds.size > MAX_BULK_ITEMS) {
      onToast(
        'err',
        `Maksimal ${MAX_BULK_ITEMS} draf dalam satu aksi. Persempit filter terlebih dahulu.`
      );
      return;
    }
    const rev = validateReviewerName(reviewerName);
    if (!rev.ok) {
      setReviewerError(rev.error);
      onToast('err', 'Isi Nama Pemeriksa di bagian atas Bank Soal sebelum menyetujui draf.');
      onFocusReviewerInput?.();
      return;
    }
    setReviewerError(null);
    setBulkApproveConfirmOpen(true);
  };

  const handleConfirmBulkApproveDrafts = async () => {
    const rev = validateReviewerName(reviewerName);
    if (!rev.ok) {
      setReviewerError(rev.error);
      setBulkApproveConfirmOpen(false);
      onFocusReviewerInput?.();
      return;
    }
    const targetIds = selectedDraftList.map((d) => d.id);
    const labelById = new Map(selectedDraftList.map((d) => [d.id, d.pertanyaan]));
    if (targetIds.length === 0) {
      setBulkApproveConfirmOpen(false);
      return;
    }

    setBulkApproveBusy(true);
    try {
      const res = await fetch('/api/admin/bank-soal/massal', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ids: targetIds,
          aksi: 'setujui',
          pemeriksa: rev.value,
        }),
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
          status: 'Draf' | 'Disetujui' | 'Nonaktif';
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
        onToast('err', data.error ?? 'Gagal menyetujui draf terpilih.');
        return;
      }

      const okList = Array.isArray(data.berhasil) ? data.berhasil : [];
      const skippedList: BulkSkippedEntry[] = (Array.isArray(data.dilewati) ? data.dilewati : []).map(
        (s) => ({
          id: s.id,
          label: labelById.get(s.id),
          alasan: s.alasan,
        })
      );
      const snapshots = Array.isArray(data.sebelum) ? data.sebelum : [];

      if (Array.isArray(data.questions) && Array.isArray(data.disabledBuiltinIds)) {
        onBulkQuestionsUpdated?.(data.questions, data.disabledBuiltinIds, data.updatedAt);
      }
      setSelectedDraftIds(new Set());
      setBulkApproveConfirmOpen(false);

      const summaryText = `Setujui draf: ${okList.length} berhasil, ${skippedList.length} dilewati.`;
      const undoHandler =
        snapshots.length > 0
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
                    onToast('err', undoData.error ?? 'Gagal mengurungkan persetujuan draf.');
                    return;
                  }
                  if (
                    Array.isArray(undoData.questions) &&
                    Array.isArray(undoData.disabledBuiltinIds)
                  ) {
                    onBulkQuestionsUpdated?.(
                      undoData.questions,
                      undoData.disabledBuiltinIds,
                      undoData.updatedAt
                    );
                  }
                  onToast(
                    'ok',
                    `Berhasil mengurungkan: ${undoData.berhasil?.length ?? snapshots.length} soal kembali ke Draf.`
                  );
                } catch {
                  onToast('err', 'Gagal menghubungi server saat mengurungkan persetujuan.');
                }
              })();
            }
          : undefined;

      emitToast({
        tone: okList.length > 0 ? 'ok' : 'info',
        text: summaryText,
        durationMs: BULK_UNDO_DURATION_MS,
        actionLabel: undoHandler ? 'Urungkan' : skippedList.length > 0 ? 'Lihat alasan' : undefined,
        onAction:
          undoHandler ??
          (skippedList.length > 0
            ? () =>
                setBulkReasonModal({
                  title: 'Draf yang Dilewati saat Setujui Massal',
                  summary: summaryText,
                  skipped: skippedList,
                })
            : undefined),
        secondaryActionLabel:
          undoHandler && skippedList.length > 0 ? 'Lihat alasan' : undefined,
        onSecondaryAction:
          undoHandler && skippedList.length > 0
            ? () =>
                setBulkReasonModal({
                  title: 'Draf yang Dilewati saat Setujui Massal',
                  summary: summaryText,
                  skipped: skippedList,
                })
            : undefined,
        keepOpenOnSecondaryAction: true,
      });
    } catch {
      onToast('err', 'Gagal menghubungi server saat menyetujui draf terpilih.');
    } finally {
      setBulkApproveBusy(false);
    }
  };

  const currentDraft = draftQueue[reviewIdx] ?? null;
  const currentDraftReport = useMemo(() => {
    if (!currentDraft) return null;
    if (currentDraft.pemeriksaan) return currentDraft.pemeriksaan;
    return analyzeQuestionQuality(currentDraft);
  }, [currentDraft]);

  // === HANDLER MATEMATIKA OTOMATIS ===
  const handleGenerateAutoMath = async () => {
    setAutoMessage(null);
    setAutoBusy(true);
    try {
      const res = await fetch('/api/admin/bank-soal/buat-otomatis', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kelas: autoKelas,
          tingkat: autoTingkat,
          jumlah: autoJumlah,
        }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        created?: BankSoalItem[];
        skippedDuplicates?: number;
        updatedAt?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        onToast('err', data.error ?? 'Gagal membuat soal matematika otomatis.');
        return;
      }
      const created = Array.isArray(data.created) ? data.created : [];
      if (created.length > 0) {
        onDraftsAdded(created, data.updatedAt);
        setDraftOriginFilter('semua');
        setReviewIdx(0);
        const dupNote =
          data.skippedDuplicates && data.skippedDuplicates > 0
            ? ` (${data.skippedDuplicates} soal duplikat dilewati)`
            : '';
        const msg = `${created.length} soal Matematika Kelas ${autoKelas} Tingkat ${autoTingkat} masuk sebagai Draf${dupNote}. Buka tab Periksa Draf untuk menyetujui satu per satu.`;
        setAutoMessage(msg);
        onToast('ok', msg);
      } else {
        const msg =
          'Tidak ada soal baru yang ditambahkan karena seluruh variasi yang dihasilkan sudah ada di Bank Soal.';
        setAutoMessage(msg);
        onToast('err', msg);
      }
    } catch {
      onToast('err', 'Gagal menghubungi server saat membuat soal matematika otomatis.');
    } finally {
      setAutoBusy(false);
    }
  };

  // === HANDLER SALIN PERMINTAAN AI ===
  const handleCopyPrompt = async () => {
    if (selectedPetaList.length === 0) {
      onToast('err', 'Pilih minimal 1 topik dari peta kurikulum terlebih dahulu.');
      return;
    }
    if (distSum !== aiTotal) {
      onToast(
        'err',
        `Jumlah pembagian tingkat (${distSum}) harus sama dengan total soal diminta (${aiTotal}).`
      );
      return;
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(generatedPromptText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = generatedPromptText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopiedPrompt(true);
      onToast(
        'ok',
        'Teks permintaan soal disalin. Jalankan di layanan AI luar, lalu tempel hasil JSON-nya pada Langkah 3.'
      );
      window.setTimeout(() => setCopiedPrompt(false), 3000);
    } catch {
      setShowPromptPreview(true);
      onToast(
        'err',
        'Browser membatasi salin otomatis. Pratinjau teks permintaan dibuka agar bisa disalin manual.'
      );
    }
  };

  // === HANDLER PERIKSA / SIMPAN TEMPEL HASIL ===
  const handleProcessPastedJson = async (dryRun: boolean) => {
    setBatchSyntaxError(null);
    setBatchGeneralError(null);

    const localParse = parsePastedJsonWithLocation(pastedText);
    if (!localParse.ok) {
      setBatchSyntaxError({
        message: localParse.error,
        line: localParse.line,
        column: localParse.column,
        snippet: localParse.snippet,
      });
      setBatchResult(null);
      return;
    }

    setBatchBusy(true);
    try {
      const requestContext =
        selectedPetaList.length > 0
          ? {
              kelas: aiKelas,
              mataPelajaran: aiMapel,
              allowedKodePeta: selectedPetaList.map((p) => p.kode),
              allowedTopics: selectedPetaList.map((p) => p.topik),
            }
          : {
              kelas: aiKelas,
              mataPelajaran: aiMapel,
            };

      const res = await fetch('/api/admin/bank-soal/buat-batch', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: pastedText,
          dryRun,
          requestContext,
        }),
      });

      if (res.status === 401) {
        onAuthExpired();
        return;
      }

      const data = (await res.json()) as BatchCheckResponse;
      if (!res.ok || !data.ok) {
        if (data.syntaxError) {
          setBatchSyntaxError({
            message: data.error ?? 'Format JSON bermasalah.',
            line: data.syntaxError.line,
            column: data.syntaxError.column,
            snippet: data.syntaxError.snippet,
          });
        } else {
          setBatchGeneralError(data.error ?? 'Gagal memeriksa hasil JSON.');
        }
        setBatchResult(null);
        return;
      }

      setBatchResult(data);

      if (!dryRun) {
        const created = Array.isArray(data.items) ? data.items : [];
        if (created.length > 0) {
          onDraftsAdded(created, data.updatedAt);
          setDraftOriginFilter('semua');
          setReviewIdx(0);
          setPastedText('');
          onToast(
            'ok',
            `${created.length} soal baru disimpan sebagai Draf (${data.summary?.duplikat ?? 0} duplikat, ${data.summary?.ditolak ?? 0} ditolak).`
          );
        } else {
          onToast(
            'err',
            'Tidak ada soal yang disimpan karena semua soal ditolak atau terdeteksi duplikat.'
          );
        }
      }
    } catch {
      setBatchGeneralError('Gagal menghubungi server saat memeriksa hasil JSON.');
    } finally {
      setBatchBusy(false);
    }
  };

  // === HANDLER PERIKSA DRAF SATU PER SATU ===
  const handleApproveCurrentDraft = async () => {
    if (!currentDraft) return;
    setReviewerError(null);
    const revCheck = validateReviewerName(reviewerName);
    if (!revCheck.ok) {
      setReviewerError(revCheck.error);
      onFocusReviewerInput?.();
      return;
    }

    setReviewBusy(true);
    try {
      const res = await fetch(`/api/admin/bank-soal/${encodeURIComponent(currentDraft.id)}/status`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Disetujui',
          pemeriksa: revCheck.value,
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
        onToast('err', data.error ?? 'Gagal menyetujui draf soal.');
        return;
      }
      setDiscardTarget(null);
      onQuestionApproved(data.question, data.updatedAt);
      onToast(
        'ok',
        `Soal ${data.question.id} disetujui oleh ${revCheck.value} dan kini aktif untuk siswa.`
      );
    } catch {
      onToast('err', 'Gagal menghubungi server saat menyetujui soal.');
    } finally {
      setReviewBusy(false);
    }
  };

  const handleConfirmDiscard = async () => {
    if (!discardTarget) return;
    const id = discardTarget.id;
    setReviewBusy(true);
    try {
      const res = await fetch(`/api/admin/bank-soal/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        deletedId?: string;
        updatedAt?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        onToast('err', data.error ?? 'Gagal membuang draf soal.');
        return;
      }
      setDiscardTarget(null);
      onQuestionDiscarded(id, data.updatedAt);
      onToast('ok', `Draf soal ${id} telah dibuang.`);
    } catch {
      onToast('err', 'Gagal menghubungi server saat membuang draf soal.');
    } finally {
      setReviewBusy(false);
    }
  };

  const toggleTopicKode = (kode: string) => {
    setSelectedPetaKodes((prev) =>
      prev.includes(kode) ? prev.filter((k) => k !== kode) : [...prev, kode]
    );
  };

  const reviewerCheck = validateReviewerName(reviewerName);

  return (
    <div className="space-y-5">
      {/* Sub-tab 3 Bagian Buat Soal */}
      <AdminCard className="p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Bagian Buat Soal"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={innerTab === 'matematika'}
              onClick={() => setInnerTab('matematika')}
              className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition ${ADMIN_FOCUS_RING} ${
                innerTab === 'matematika'
                  ? 'border-amber-300/80 bg-amber-400 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/70 hover:text-white'
              }`}
            >
              <Calculator className="h-4 w-4" />
              <span>Matematika Otomatis</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={innerTab === 'ai'}
              onClick={() => setInnerTab('ai')}
              className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition ${ADMIN_FOCUS_RING} ${
                innerTab === 'ai'
                  ? 'border-amber-300/80 bg-amber-400 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/70 hover:text-white'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Bantuan AI</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={innerTab === 'draf'}
              onClick={() => setInnerTab('draf')}
              className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition ${ADMIN_FOCUS_RING} ${
                innerTab === 'draf'
                  ? 'border-amber-300/80 bg-amber-400 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/70 hover:text-white'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              <span>Periksa Draf ({allDraftCount})</span>
            </button>
          </div>

          <p className="text-xs text-slate-300">
            Semua soal baru masuk sebagai <strong className="text-amber-200">Draf</strong> dan
            wajib diperiksa satu per satu sebelum tayang ke siswa.
          </p>
        </div>
      </AdminCard>

      {/* ================= TAB 1: MATEMATIKA OTOMATIS ================= */}
      {innerTab === 'matematika' && (
        <AdminCard className="space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-amber-300" />
              <h3 className="text-base font-extrabold text-amber-200">
                Matematika Otomatis (Dihitung Kode)
              </h3>
            </div>
            <p className="mt-1 text-sm text-slate-300 leading-relaxed">
              Memakai pembuat matematika otomatis yang sudah ada di game. Jawaban dihitung langsung
              oleh kode, dipetakan ke baris Peta Kurikulum yang sesuai, lalu disimpan sebagai{' '}
              <strong className="text-amber-200">Draf</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                className="mb-1.5 block text-xs font-bold text-slate-200"
                htmlFor="auto-math-kelas"
              >
                Kelas (4–9)
              </label>
              <select
                id="auto-math-kelas"
                value={autoKelas}
                onChange={(e) => setAutoKelas(Number(e.target.value) as GradeLevel)}
                className={ADMIN_SELECT_CLASS}
              >
                {VALID_GRADES.map((g) => (
                  <option key={g} value={g}>
                    Kelas {g} ({g <= 6 ? 'SD' : 'SMP'} · Fase {getFaseUntukKelas(g)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-bold text-slate-200"
                htmlFor="auto-math-tingkat"
              >
                Tingkat Kesulitan (1–4)
              </label>
              <select
                id="auto-math-tingkat"
                value={autoTingkat}
                onChange={(e) => setAutoTingkat(Number(e.target.value) as 1 | 2 | 3 | 4)}
                className={ADMIN_SELECT_CLASS}
              >
                {([1, 2, 3, 4] as const).map((t) => (
                  <option key={t} value={t}>
                    {ARTI_TINGKAT_KESULITAN[t].ringkas}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-bold text-slate-200"
                htmlFor="auto-math-jumlah"
              >
                Jumlah Soal (1–40)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="auto-math-jumlah"
                  type="number"
                  min={1}
                  max={40}
                  value={autoJumlah}
                  onChange={(e) =>
                    setAutoJumlah(Math.max(1, Math.min(40, Math.floor(Number(e.target.value) || 1))))
                  }
                  className={`${ADMIN_INPUT_CLASS} w-24 shrink-0 text-center font-mono font-bold`}
                />
                <div className="flex flex-wrap gap-1.5">
                  {[5, 10, 20].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={autoJumlah === n}
                      onClick={() => setAutoJumlah(n)}
                      className={`min-h-[44px] lg:min-h-[40px] min-w-[44px] rounded-xl border px-3 font-mono text-xs font-bold transition ${ADMIN_FOCUS_RING} ${
                        autoJumlah === n
                          ? 'border-amber-300/80 bg-amber-400 text-slate-950'
                          : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {autoSpec && (
            <div className="rounded-xl border border-slate-700/80 bg-[#081121] p-3.5 text-sm space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <AdminStatusLabel tone="gold">{autoSpec.kodePeta}</AdminStatusLabel>
                <span className="font-bold text-white">
                  Topik Peta Kurikulum: {autoMappedPeta?.topik ?? autoSpec.topikGenerator}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Pola otomatis: <strong className="text-amber-200">{autoSpec.topikGenerator}</strong>{' '}
                — {autoSpec.contohPola}.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <AdminButton
              variant="primary"
              disabled={autoBusy || !autoSpec}
              disabledReason={!autoSpec ? 'Pola otomatis tidak tersedia untuk pilihan ini' : undefined}
              onClick={() => void handleGenerateAutoMath()}
            >
              <Calculator className="h-4 w-4" />
              <span>
                {autoBusy
                  ? 'Membuat Soal Otomatis...'
                  : `Buat ${autoJumlah} Soal Matematika (Masuk Draf)`}
              </span>
            </AdminButton>

            {allDraftCount > 0 && (
              <AdminButton variant="secondary" onClick={() => setInnerTab('draf')}>
                <span>Buka Periksa Draf ({allDraftCount})</span>
                <ArrowRight className="h-4 w-4" />
              </AdminButton>
            )}
          </div>

          {autoMessage && (
            <div className="rounded-xl border border-emerald-500/45 bg-emerald-950/50 px-3.5 py-2.5 text-xs font-semibold text-emerald-200">
              {autoMessage}
            </div>
          )}
        </AdminCard>
      )}

      {/* ================= TAB 2: BANTUAN AI (4 LANGKAH BERNOMOR) ================= */}
      {innerTab === 'ai' && (
        <div className="space-y-4">
          <AdminCard className="p-4">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <h3 className="text-base font-extrabold text-amber-200">
                  Bantuan AI di Luar Game (4 Langkah)
                </h3>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  🤖 Salin perintah ke AI pilihanmu, lalu tempel hasilnya di sini. Data siswa tidak dikirim.
                </p>
              </div>
            </div>
          </AdminCard>

          {/* LANGKAH 1: PILIH TOPIK */}
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 font-mono text-sm font-black text-slate-950">
                  1
                </span>
                <h4 className="text-sm font-extrabold text-white sm:text-base">Pilih topik</h4>
              </div>
              <AdminStatusLabel tone={selectedPetaList.length > 0 ? 'success' : 'warning'}>
                {selectedPetaList.length} topik dipilih
              </AdminStatusLabel>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-200" htmlFor="ai-kelas">
                  Kelas (4–9)
                </label>
                <select
                  id="ai-kelas"
                  value={aiKelas}
                  onChange={(e) => setAiKelas(Number(e.target.value) as GradeLevel)}
                  className={ADMIN_SELECT_CLASS}
                >
                  {VALID_GRADES.map((g) => (
                    <option key={g} value={g}>
                      Kelas {g} ({g <= 6 ? 'SD' : 'SMP'} · Fase {getFaseUntukKelas(g)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-200" htmlFor="ai-mapel">
                  Mata Pelajaran
                </label>
                <select
                  id="ai-mapel"
                  value={aiMapel}
                  onChange={(e) => setAiMapel(e.target.value as SubjectId)}
                  className={ADMIN_SELECT_CLASS}
                >
                  {validAiSubjects.map((subj) => (
                    <option key={subj} value={subj}>
                      {getSubjectById(subj).name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-bold text-slate-200">Jumlah Soal Total</div>
                <div className="grid grid-cols-3 gap-2">
                  {TOTAL_CHOICES.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      aria-pressed={aiTotal === cnt}
                      onClick={() => {
                        setAiTotal(cnt);
                        setAiDist(defaultDistributionForTotal(cnt));
                      }}
                      className={`min-h-[44px] lg:min-h-[40px] rounded-xl border font-mono text-xs font-extrabold transition ${ADMIN_FOCUS_RING} ${
                        aiTotal === cnt
                          ? 'border-amber-300/80 bg-amber-400 text-slate-950'
                          : 'border-slate-700 bg-slate-950 text-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {cnt} Soal
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Daftar Topik Peta Kurikulum */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">
                  Topik Peta Kurikulum ({selectedPetaList.length} dari {availableAiPeta.length}{' '}
                  dipilih)
                </span>
                <div className="flex items-center gap-2">
                  <AdminButton
                    variant="secondary"
                    onClick={() => setSelectedPetaKodes(availableAiPeta.map((p) => p.kode))}
                  >
                    Pilih Semua
                  </AdminButton>
                  <AdminButton variant="secondary" onClick={() => setSelectedPetaKodes([])}>
                    Bersihkan
                  </AdminButton>
                </div>
              </div>

              <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-slate-800 bg-[#081121] p-3 md:grid-cols-2">
                {availableAiPeta.map((p) => {
                  const checked = selectedPetaKodes.includes(p.kode);
                  return (
                    <label
                      key={p.kode}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                        checked
                          ? 'border-amber-400/70 bg-amber-950/30 text-white'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTopicKode(p.kode)}
                        className="mt-1 h-4 w-4 shrink-0 accent-amber-400"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="font-mono font-bold text-amber-300">{p.kode}</span>
                          <span className="text-slate-400">· {p.elemenCp}</span>
                          {p.teksCpResmi.trim().length > 0 && (
                            <AdminStatusLabel tone="success">CP Resmi Terisi</AdminStatusLabel>
                          )}
                        </div>
                        <div className="text-sm font-bold text-white leading-snug">{p.topik}</div>
                        <div className="line-clamp-2 text-xs text-slate-400">
                          {p.tujuanPembelajaran}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Pembagian jumlah soal per tingkat kesulitan (1-4) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">
                  Pembagian Jumlah Soal per Tingkat Kesulitan
                </span>
                <AdminStatusLabel tone={distSum === aiTotal ? 'success' : 'danger'}>
                  Total Pembagian: {distSum} / {aiTotal}
                </AdminStatusLabel>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {([1, 2, 3, 4] as const).map((tier) => (
                  <div
                    key={tier}
                    className="rounded-xl border border-slate-800 bg-[#081121] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`dist-t${tier}`}
                        className="text-xs font-extrabold text-amber-200"
                      >
                        Tingkat {tier}: {ARTI_TINGKAT_KESULITAN[tier].nama}
                      </label>
                      <input
                        id={`dist-t${tier}`}
                        type="number"
                        min={0}
                        max={aiTotal}
                        value={aiDist[tier]}
                        onChange={(e) => {
                          const val = Math.max(
                            0,
                            Math.min(aiTotal, Math.floor(Number(e.target.value) || 0))
                          );
                          setAiDist((prev) => ({ ...prev, [tier]: val }));
                        }}
                        className={`${ADMIN_INPUT_CLASS} w-20 shrink-0 text-center font-mono font-bold`}
                      />
                    </div>
                    <p className="text-xs leading-snug text-slate-400">
                      {ARTI_TINGKAT_KESULITAN[tier].penjelasan}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </AdminCard>

          {/* LANGKAH 2: SALIN PERMINTAAN */}
          <AdminCard className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 font-mono text-sm font-black text-slate-950">
                  2
                </span>
                <div>
                  <h4 className="text-sm font-extrabold text-white sm:text-base">
                    Salin permintaan
                  </h4>
                  <p className="text-xs text-slate-300">
                    Menyertakan <strong className="text-white">{selectedPetaList.length} topik</strong>{' '}
                    dan{' '}
                    <strong className="text-white">
                      {Math.min(existingForSelectedTopics.length, 40)} soal yang sudah ada
                    </strong>{' '}
                    agar tidak diulang.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <AdminButton
                  variant="secondary"
                  disabled={selectedPetaList.length === 0}
                  disabledReason="Pilih minimal 1 topik pada Langkah 1"
                  onClick={() => setShowPromptPreview((v) => !v)}
                >
                  <FileCode2 className="h-4 w-4" />
                  <span>{showPromptPreview ? 'Tutup Pratinjau' : 'Lihat Teks Permintaan'}</span>
                </AdminButton>

                <AdminButton
                  variant="primary"
                  disabled={selectedPetaList.length === 0 || distSum !== aiTotal}
                  disabledReason={
                    selectedPetaList.length === 0
                      ? 'Pilih minimal 1 topik pada Langkah 1'
                      : `Jumlah pembagian tingkat (${distSum}) harus sama dengan ${aiTotal}`
                  }
                  onClick={() => void handleCopyPrompt()}
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="h-4 w-4" />
                      <span>Salin Permintaan Soal</span>
                    </>
                  )}
                </AdminButton>
              </div>
            </div>

            {showPromptPreview && generatedPromptText && (
              <div className="space-y-1.5">
                <label
                  htmlFor="pratinjau-teks-permintaan"
                  className="block text-xs font-bold text-slate-300"
                >
                  Pratinjau Teks Permintaan (hanya-baca)
                </label>
                <textarea
                  id="pratinjau-teks-permintaan"
                  readOnly
                  rows={10}
                  value={generatedPromptText}
                  className={`${ADMIN_TEXTAREA_CLASS} font-mono text-xs leading-relaxed`}
                />
              </div>
            )}
          </AdminCard>

          {/* LANGKAH 3: TEMPEL HASIL */}
          <AdminCard className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 font-mono text-sm font-black text-slate-950">
                  3
                </span>
                <div>
                  <label
                    htmlFor="tempel-hasil-json"
                    className="block text-sm font-extrabold text-white sm:text-base"
                  >
                    Tempel hasil
                  </label>
                  <p className="text-xs text-slate-300">
                    Menerima JSON murni maupun blok kode <code>```json ... ```</code>. Isi kotak tersimpan sementara.
                  </p>
                </div>
              </div>

              {pastedText.length > 0 && (
                <AdminButton
                  variant="secondary"
                  onClick={() => {
                    setPastedText('');
                    setBatchSyntaxError(null);
                    setBatchGeneralError(null);
                    setBatchResult(null);
                  }}
                >
                  Kosongkan Kotak
                </AdminButton>
              )}
            </div>

            <textarea
              id="tempel-hasil-json"
              rows={8}
              value={pastedText}
              onChange={(e) => {
                setPastedText(e.target.value);
                setBatchSyntaxError(null);
                setBatchGeneralError(null);
              }}
              placeholder={`Tempelkan hasil JSON dari AI luar di sini (boleh termasuk \`\`\`json ... \`\`\`)...\n[\n  {\n    "kodePeta": "${selectedPetaList[0]?.kode ?? 'B-K4-MTK-01'}",\n    "kelas": ${aiKelas},\n    "mataPelajaran": "${aiMapel}",\n    ...\n  }\n]`}
              className={`${ADMIN_TEXTAREA_CLASS} font-mono text-xs`}
            />

            {batchSyntaxError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/60 bg-rose-950/75 p-3.5 text-xs text-rose-100 space-y-1.5"
              >
                <div className="flex items-center gap-2 font-extrabold text-rose-200">
                  <AlertOctagon className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{batchSyntaxError.message}</span>
                </div>
                <div className="text-xs text-rose-200/90">
                  Lokasi masalah:{' '}
                  <strong className="font-mono">Baris {batchSyntaxError.line}</strong>,{' '}
                  <strong className="font-mono">Kolom {batchSyntaxError.column}</strong>. Teks di
                  kotak tetap dipertahankan agar mudah diperbaiki.
                </div>
                {batchSyntaxError.snippet && (
                  <pre className="overflow-x-auto rounded-lg border border-rose-500/35 bg-slate-950/85 px-3 py-2 font-mono text-xs text-amber-200">
                    Baris {batchSyntaxError.line}: {batchSyntaxError.snippet}
                  </pre>
                )}
              </div>
            )}

            {batchGeneralError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/60 bg-rose-950/75 px-3.5 py-2.5 text-xs font-semibold text-rose-100"
              >
                {batchGeneralError}
              </div>
            )}
          </AdminCard>

          {/* LANGKAH 4: PERIKSA */}
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 font-mono text-sm font-black text-slate-950">
                  4
                </span>
                <div>
                  <h4 className="text-sm font-extrabold text-white sm:text-base">Periksa</h4>
                  <p className="text-xs text-slate-300">
                    Cek dulu, lalu simpan ke Draf.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <AdminButton
                  variant="secondary"
                  disabled={batchBusy || !pastedText.trim()}
                  disabledReason="Tempelkan hasil JSON pada Langkah 3 terlebih dahulu"
                  onClick={() => void handleProcessPastedJson(true)}
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{batchBusy ? 'Memeriksa...' : 'Periksa Hasil'}</span>
                </AdminButton>

                <AdminButton
                  variant="primary"
                  disabled={batchBusy || !pastedText.trim()}
                  disabledReason="Tempelkan hasil JSON pada Langkah 3 terlebih dahulu"
                  onClick={() => void handleProcessPastedJson(false)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{batchBusy ? 'Menyimpan...' : 'Simpan Soal Lolos sebagai Draf'}</span>
                </AdminButton>
              </div>
            </div>

            {batchResult && batchResult.summary && (
              <div className="rounded-xl border border-slate-700 bg-[#081121] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-white">
                    {batchResult.dryRun
                      ? 'Hasil Pemeriksaan (Pratinjau Belum Disimpan)'
                      : 'Hasil Penyimpanan ke Draf'}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {batchResult.strippedFence && (
                      <AdminStatusLabel tone="gold">Blok ```json otomatis dibaca</AdminStatusLabel>
                    )}
                    {!batchResult.dryRun && allDraftCount > 0 && (
                      <AdminButton variant="secondary" onClick={() => setInnerTab('draf')}>
                        <span>Buka Periksa Draf ({allDraftCount})</span>
                        <ArrowRight className="h-4 w-4" />
                      </AdminButton>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6 text-center">
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-xs text-slate-400">Total</div>
                    <div className="font-mono text-lg font-extrabold text-white">
                      {batchResult.summary.total}
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/40 p-2.5">
                    <div className="text-xs text-emerald-200">
                      {batchResult.dryRun ? 'Siap Draf' : 'Masuk Draf'}
                    </div>
                    <div className="font-mono text-lg font-extrabold text-emerald-200">
                      {batchResult.summary.siapSimpan}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-2.5">
                    <div className="text-xs text-slate-300">Duplikat</div>
                    <div className="font-mono text-lg font-extrabold text-slate-100">
                      {batchResult.summary.duplikat}
                    </div>
                  </div>
                  <div className="rounded-lg border border-rose-500/35 bg-rose-950/45 p-2.5">
                    <div className="text-xs text-rose-200">Ditolak</div>
                    <div className="font-mono text-lg font-extrabold text-rose-200">
                      {batchResult.summary.ditolak}
                    </div>
                  </div>
                  <div className="rounded-lg border border-amber-500/40 bg-amber-950/45 p-2.5">
                    <div className="text-xs text-amber-200">Tanda Kuning</div>
                    <div className="font-mono text-lg font-extrabold text-amber-200">
                      {batchResult.summary.tandaKuning}
                    </div>
                  </div>
                  <div className="rounded-lg border border-rose-500/50 bg-rose-950/55 p-2.5">
                    <div className="text-xs text-rose-200">Tanda Merah</div>
                    <div className="font-mono text-lg font-extrabold text-rose-200">
                      {batchResult.summary.tandaMerah}
                    </div>
                  </div>
                </div>

                {batchResult.rejected && batchResult.rejected.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-200">
                      <AlertTriangle className="h-4 w-4 text-rose-400" />
                      <span>Daftar Soal Ditolak ({batchResult.rejected.length}):</span>
                    </div>
                    <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-rose-500/30 bg-rose-950/25 p-3 text-xs">
                      {batchResult.rejected.map((rej, idx) => (
                        <div key={idx} className="text-rose-100 leading-relaxed">
                          <span className="font-mono font-bold text-amber-300">
                            Soal #{rej.index}
                          </span>{' '}
                          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-xs font-bold text-rose-200">
                            {rej.jenis === 'duplikat' ? 'Duplikat' : 'Validasi'}
                          </span>
                          {rej.pertanyaan ? ` (${rej.pertanyaan}...)` : ''}: {rej.alasan}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </AdminCard>
        </div>
      )}

      {/* ================= TAB 3: PERIKSA DRAF (SATU PER SATU) ================= */}
      {innerTab === 'draf' && (
        <AdminCard accent="gold" className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <UserCheck className="h-5 w-5 text-emerald-300" />
                <h3 className="text-base font-extrabold text-amber-200">
                  Periksa Draf (Satu per Satu)
                </h3>
                <AdminStatusLabel tone="gold">{draftQueue.length} draf menunggu</AdminStatusLabel>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Cek soal satu per satu sebelum tayang.
              </p>
            </div>

            <div className="w-full sm:w-56">
              <label htmlFor="filter-asal-draf" className="sr-only">
                Filter asal draf soal
              </label>
              <select
                id="filter-asal-draf"
                aria-label="Filter asal draf soal"
                value={draftOriginFilter}
                onChange={(e) => {
                  setDraftOriginFilter(e.target.value);
                  setReviewIdx(0);
                  setDiscardTarget(null);
                }}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="semua">Semua Asal Draf</option>
                <option value="Matematika Otomatis">Matematika Otomatis</option>
                <option value="Bantuan AI Luar">Bantuan AI Luar</option>
                <option value="Manual">Manual</option>
                <option value="Impor JSON">Impor JSON</option>
              </select>
            </div>
          </div>

          {/* Info Pemeriksa (memakai 1 kolom Nama Pemeriksa tunggal di header Bank Soal) */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/80 bg-[#081121] px-3.5 py-2.5 text-xs">
            {reviewerCheck.ok ? (
              <div className="flex items-center gap-2 text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Pemeriksa aktif: <strong className="text-white">{reviewerCheck.value}</strong>{' '}
                  (diatur di bagian atas Bank Soal)
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Isi <strong>Nama Pemeriksa</strong> di bagian atas halaman Bank Soal sebelum
                  menyetujui soal.
                </span>
              </div>
            )}
            {onFocusReviewerInput && (
              <AdminButton variant="secondary" onClick={onFocusReviewerInput}>
                {reviewerCheck.ok ? 'Ubah Nama Pemeriksa' : 'Isi Nama Pemeriksa'}
              </AdminButton>
            )}
          </div>

          {reviewerError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/55 bg-rose-950/70 px-3.5 py-2.5 text-xs font-semibold text-rose-200"
            >
              {reviewerError}
            </div>
          )}

          {!currentDraft ? (
            <div className="rounded-xl border border-slate-800 bg-[#081121] px-4 py-10 text-center text-sm text-slate-300 space-y-3">
              <p>Tidak ada draf soal yang menunggu persetujuan pada filter ini.</p>
              <div className="flex flex-wrap justify-center gap-2">
                <AdminButton variant="secondary" onClick={() => setInnerTab('matematika')}>
                  Buat Matematika Otomatis
                </AdminButton>
                <AdminButton variant="secondary" onClick={() => setInnerTab('ai')}>
                  Buka Bantuan AI
                </AdminButton>
              </div>
            </div>
          ) : (
            <article className="rounded-2xl border border-slate-700 bg-[#081121] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <AdminStatusLabel tone="gold">
                    Draf {reviewIdx + 1} dari {draftQueue.length}
                  </AdminStatusLabel>
                  <AdminStatusLabel tone="neutral">Kelas {currentDraft.kelas}</AdminStatusLabel>
                  <AdminStatusLabel tone="neutral">
                    {getSubjectById(currentDraft.mataPelajaran).name}
                  </AdminStatusLabel>
                  <AdminStatusLabel tone="neutral">
                    Tingkat {currentDraft.tingkat} ({ARTI_TINGKAT_KESULITAN[currentDraft.tingkat].nama})
                  </AdminStatusLabel>
                  <AdminStatusLabel tone="neutral">{currentDraft.topik}</AdminStatusLabel>
                </div>

                <AdminButton variant="secondary" onClick={() => onPreviewDraft(currentDraft)}>
                  <Eye className="h-4 w-4" />
                  <span>Pratinjau Siswa</span>
                </AdminButton>
              </div>

              {currentDraftReport && (
                <div className="space-y-2 text-xs">
                  <div
                    className={`flex flex-wrap items-center gap-2 rounded-xl border px-3.5 py-2.5 font-semibold ${
                      currentDraftReport.statusHitungan === 'cocok'
                        ? 'border-emerald-500/45 bg-emerald-950/45 text-emerald-200'
                        : currentDraftReport.statusHitungan === 'berbeda'
                          ? 'border-rose-500/65 bg-rose-950/75 text-rose-100'
                          : 'border-slate-700 bg-slate-900/80 text-slate-200'
                    }`}
                  >
                    {currentDraftReport.statusHitungan === 'cocok' ? (
                      <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : currentDraftReport.statusHitungan === 'berbeda' ? (
                      <AlertOctagon className="h-4 w-4 shrink-0 text-rose-400" />
                    ) : (
                      <UserCheck className="h-4 w-4 shrink-0 text-amber-300" />
                    )}
                    <span>
                      Pemeriksaan Hitungan: <strong>{currentDraftReport.catatanHitungan}</strong>
                    </span>
                  </div>

                  {currentDraftReport.tandaMerah.length > 0 && (
                    <div className="rounded-xl border border-rose-500/65 bg-rose-950/75 p-3 space-y-1 text-rose-100">
                      <div className="flex items-center gap-1.5 font-extrabold text-rose-200">
                        <AlertOctagon className="h-4 w-4 text-rose-400" />
                        <span>Tanda Merah — Wajib Diperiksa &amp; Diperbaiki</span>
                      </div>
                      <ul className="list-disc pl-5 space-y-0.5 text-xs">
                        {currentDraftReport.tandaMerah.map((msg, i) => (
                          <li key={i}>{msg}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {currentDraftReport.tandaKuning.length > 0 && (
                    <div className="rounded-xl border border-amber-500/55 bg-amber-950/55 p-3 space-y-1 text-amber-100">
                      <div className="flex items-center gap-1.5 font-extrabold text-amber-200">
                        <AlertTriangle className="h-4 w-4 text-amber-400" />
                        <span>Tanda Kuning — Perlu Perhatian Pemeriksa</span>
                      </div>
                      <ul className="list-disc pl-5 space-y-0.5 text-xs">
                        {currentDraftReport.tandaKuning.map((msg, i) => (
                          <li key={i}>{msg}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3">
                <p className="text-base font-extrabold leading-snug text-white">
                  {currentDraft.pertanyaan}
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {currentDraft.pilihan.map((opt, idx) => {
                    const isCorrect = idx === currentDraft.indeksBenar;
                    return (
                      <div
                        key={idx}
                        className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${
                          isCorrect
                            ? 'border-emerald-400/70 bg-emerald-950/55 text-emerald-100 font-bold'
                            : 'border-slate-800 bg-slate-950/80 text-slate-200'
                        }`}
                      >
                        <span className="font-mono font-extrabold text-amber-300">
                          {OPTION_LETTERS[idx]}.
                        </span>
                        <span className="flex-1">{opt}</span>
                        {isCorrect && (
                          <AdminStatusLabel tone="success" className="shrink-0">
                            Benar
                          </AdminStatusLabel>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1">
                    <div className="font-bold text-emerald-200">Penjelasan</div>
                    <p className="leading-relaxed text-slate-200">{currentDraft.penjelasan}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1">
                    <div className="font-bold text-sky-200">Contoh Singkat</div>
                    <p className="leading-relaxed text-slate-200">
                      {currentDraft.contohSingkat || '(Belum diisi)'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>Asal: {currentDraft.asal}</span>
                  <span>·</span>
                  <span className="font-mono">ID: {currentDraft.id}</span>
                  {currentDraft.kodePeta && (
                    <>
                      <span>·</span>
                      <span className="font-mono">Kode Peta: {currentDraft.kodePeta}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <AdminButton
                    variant="primary"
                    disabled={reviewBusy}
                    onClick={() => void handleApproveCurrentDraft()}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Setujui</span>
                  </AdminButton>

                  <AdminButton
                    variant="secondary"
                    disabled={reviewBusy}
                    onClick={() => onEditDraft(currentDraft)}
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>Ubah</span>
                  </AdminButton>

                  <AdminButton
                    variant="danger"
                    disabled={reviewBusy}
                    onClick={() => setDiscardTarget(currentDraft)}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Buang</span>
                  </AdminButton>
                </div>

                <AdminButton
                  variant="secondary"
                  disabled={draftQueue.length <= 1 || reviewBusy}
                  disabledReason="Hanya ada 1 draf dalam antrean"
                  onClick={() => {
                    setDiscardTarget(null);
                    setReviewIdx((idx) => (idx + 1) % draftQueue.length);
                  }}
                >
                  <span>Berikutnya</span>
                  <ArrowRight className="h-4 w-4" />
                </AdminButton>
              </div>
            </article>
          )}

          {/* Daftar Draf untuk Aksi Massal (Nomor 12) */}
          {draftQueue.length > 0 && (
            <div className="space-y-3 border-t border-slate-800 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-amber-200">
                    Daftar Draf ({draftQueue.length} soal)
                  </h4>
                  <p className="text-xs text-slate-300">
                    Centang untuk setujui sekaligus, atau klik untuk cek satu.
                  </p>
                </div>
                <AdminButton
                  variant="primary"
                  disabled={selectedDraftIds.size === 0 || bulkApproveBusy}
                  disabledReason="Pilih minimal 1 draf terlebih dahulu"
                  onClick={handleOpenBulkApproveDrafts}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    Setujui yang terpilih
                    {selectedDraftIds.size > 0 ? ` (${selectedDraftIds.size})` : ''}
                  </span>
                </AdminButton>
              </div>

              <AdminSelectAllBanner
                currentPageCount={pagedDraftQueue.length}
                allOnPageSelected={allDraftsOnPageSelected}
                selectedCount={selectedDraftIds.size}
                totalFilteredCount={draftQueue.length}
                itemLabel="draf"
                onSelectAllFiltered={selectAllFilteredDrafts}
                onClearSelection={() => setSelectedDraftIds(new Set())}
                onLimitExceeded={(total) =>
                  onToast(
                    'err',
                    `Terdapat ${total} draf (batas maksimal ${MAX_BULK_ITEMS}). Persempit filter asal draf terlebih dahulu.`
                  )
                }
              />

              {/* Desktop table */}
              <div className="hidden md:block max-h-[50vh] overflow-auto rounded-xl border border-slate-700/80">
                <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
                  <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                    <tr>
                      <th className="w-12 px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={allDraftsOnPageSelected}
                          onChange={toggleAllDraftsOnPage}
                          aria-label="Pilih semua draf di halaman ini"
                          className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                        />
                      </th>
                      <th className="px-3 py-2.5 font-bold">Pertanyaan</th>
                      <th className="w-28 px-3 py-2.5 font-bold">Kelas / Mapel</th>
                      <th className="w-24 px-3 py-2.5 text-center font-bold">Tingkat</th>
                      <th className="w-40 px-3 py-2.5 font-bold">Pemeriksaan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 bg-[#081121]">
                    {pagedDraftQueue.map((draft) => {
                      const checked = selectedDraftIds.has(draft.id);
                      const isCurrent = currentDraft?.id === draft.id;
                      const report = draft.pemeriksaan ?? analyzeQuestionQuality(draft);
                      const queueIdx = draftQueue.findIndex((d) => d.id === draft.id);
                      return (
                        <tr
                          key={draft.id}
                          onClick={() => {
                            if (queueIdx >= 0) setReviewIdx(queueIdx);
                          }}
                          className={`cursor-pointer transition ${
                            isCurrent
                              ? 'bg-amber-950/30'
                              : checked
                                ? 'bg-slate-900/90'
                                : 'hover:bg-slate-900/60'
                          }`}
                        >
                          <td
                            className="px-3 py-2.5 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleDraftSelected(draft.id)}
                              aria-label={`Pilih draf ${draft.id}`}
                              className={`h-4 w-4 cursor-pointer accent-amber-400 ${ADMIN_FOCUS_RING}`}
                            />
                          </td>
                          <td className="px-3 py-2.5">
                            <p className="line-clamp-2 font-semibold text-white leading-snug">
                              {draft.pertanyaan}
                            </p>
                            <div className="mt-0.5 text-xs text-slate-400">
                              <span className="font-mono">{draft.id}</span> · {draft.asal}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-xs font-semibold text-slate-200">
                            Kelas {draft.kelas} · {getSubjectById(draft.mataPelajaran).shortName}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-center font-mono text-xs font-bold text-amber-200">
                            Tingkat {draft.tingkat}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5">
                            {report.statusHitungan === 'berbeda' ? (
                              <AdminStatusLabel tone="danger">Hitungan berbeda</AdminStatusLabel>
                            ) : report.tandaMerah.length > 0 ? (
                              <AdminStatusLabel tone="danger">
                                {report.tandaMerah.length} tanda merah
                              </AdminStatusLabel>
                            ) : report.statusHitungan === 'cocok' ? (
                              <AdminStatusLabel tone="success">Hitungan cocok</AdminStatusLabel>
                            ) : (
                              <AdminStatusLabel tone="neutral">Periksa manual</AdminStatusLabel>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-2.5 md:hidden">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#081121] px-3 py-2 text-xs font-bold text-slate-200">
                  <input
                    type="checkbox"
                    checked={allDraftsOnPageSelected}
                    onChange={toggleAllDraftsOnPage}
                    aria-label="Pilih semua draf di halaman ini"
                    className={`h-5 w-5 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                  />
                  <span>Pilih semua di halaman ini ({pagedDraftQueue.length})</span>
                </label>

                {pagedDraftQueue.map((draft) => {
                  const checked = selectedDraftIds.has(draft.id);
                  const report = draft.pemeriksaan ?? analyzeQuestionQuality(draft);
                  const queueIdx = draftQueue.findIndex((d) => d.id === draft.id);
                  return (
                    <div
                      key={draft.id}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                        checked
                          ? 'border-amber-400/60 bg-amber-950/25'
                          : 'border-slate-700/80 bg-[#081121]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDraftSelected(draft.id)}
                        aria-label={`Pilih draf ${draft.id}`}
                        className={`mt-1 h-5 w-5 shrink-0 accent-amber-400 ${ADMIN_FOCUS_RING}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (queueIdx >= 0) setReviewIdx(queueIdx);
                        }}
                        className={`min-w-0 flex-1 text-left space-y-1.5 rounded-lg ${ADMIN_FOCUS_RING}`}
                      >
                        <p className="text-sm font-bold text-white leading-snug">
                          {draft.pertanyaan}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <AdminStatusLabel tone="neutral">Kelas {draft.kelas}</AdminStatusLabel>
                          <AdminStatusLabel tone="neutral">
                            {getSubjectById(draft.mataPelajaran).shortName}
                          </AdminStatusLabel>
                          <AdminStatusLabel tone="gold">Tingkat {draft.tingkat}</AdminStatusLabel>
                          {report.statusHitungan === 'berbeda' && (
                            <AdminStatusLabel tone="danger">Hitungan berbeda</AdminStatusLabel>
                          )}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {draftQueue.length > draftPageSize && (
                <AdminPaginationBar
                  totalItems={draftQueue.length}
                  page={draftPage}
                  pageSize={draftPageSize}
                  onPageChange={setDraftPage}
                  onPageSizeChange={setDraftPageSize}
                  itemLabel="draf"
                  idPrefix="buat-soal-draf"
                />
              )}
            </div>
          )}
        </AdminCard>
      )}

      {innerTab === 'draf' && (
        <AdminBulkActionBar
          selectedCount={selectedDraftIds.size}
          itemLabel="draf"
          busy={bulkApproveBusy}
          onClearSelection={() => setSelectedDraftIds(new Set())}
          actions={[
            {
              id: 'setujui-draf',
              label: 'Setujui yang terpilih',
              icon: <CheckCircle2 className="h-4 w-4" />,
              variant: 'primary',
              showOnMobile: true,
              onClick: handleOpenBulkApproveDrafts,
            },
          ]}
        />
      )}

      <AdminConfirmDialog
        open={bulkApproveConfirmOpen}
        title={`Setujui ${selectedDraftList.length} draf soal terpilih?`}
        description="Soal yang memenuhi validasi dan pemeriksaan hitungan akan langsung aktif untuk siswa. Soal yang bermasalah akan dilewati beserta alasannya."
        items={buildBulkExampleLines(
          selectedDraftList.map((d) => ({ id: d.id, label: d.pertanyaan }))
        )}
        confirmLabel={`Ya, Setujui ${selectedDraftList.length} Draf`}
        confirmVariant="primary"
        busy={bulkApproveBusy}
        onConfirm={() => void handleConfirmBulkApproveDrafts()}
        onCancel={() => setBulkApproveConfirmOpen(false)}
      />

      <AdminBulkReasonModal
        open={bulkReasonModal !== null}
        title={bulkReasonModal?.title}
        summaryText={bulkReasonModal?.summary}
        skipped={bulkReasonModal?.skipped ?? []}
        onClose={() => setBulkReasonModal(null)}
      />

      <AdminConfirmDialog
        open={discardTarget !== null}
        title="Buang draf soal ini?"
        description="Draf soal akan dihapus permanen dari daftar antrean."
        items={
          discardTarget
            ? [
                `${discardTarget.id} · Kelas ${discardTarget.kelas} · ${getSubjectById(discardTarget.mataPelajaran).name}`,
                discardTarget.pertanyaan,
              ]
            : undefined
        }
        confirmLabel="Ya, Buang Draf"
        confirmVariant="danger"
        busy={reviewBusy}
        onConfirm={() => void handleConfirmDiscard()}
        onCancel={() => setDiscardTarget(null)}
      />
    </div>
  );
};
