import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ChevronUp, MoreHorizontal, X } from 'lucide-react';
import {
  ADMIN_FOCUS_RING,
  AdminButton,
  AdminStatusLabel,
  type AdminButtonVariant,
} from './AdminUi';

export const MAX_BULK_ITEMS = 1000;
export const BULK_UNDO_DURATION_MS = 10000;

export interface BulkSkippedEntry {
  id: string;
  label?: string;
  alasan: string;
}

export interface BulkActionDefinition {
  id: string;
  label: string;
  icon?: React.ReactNode;
  variant?: AdminButtonVariant;
  disabled?: boolean;
  disabledReason?: string;
  /** Shown directly on mobile (< 768px); others move into "Aksi lain" menu */
  showOnMobile?: boolean;
  onClick: () => void;
}

export function buildBulkExampleLines(
  entries: Array<{ id: string; label?: string }>,
  maxExamples = 3
): string[] {
  if (entries.length === 0) return [];
  const head = entries.slice(0, maxExamples).map((entry) => {
    const cleanLabel = entry.label?.trim();
    if (cleanLabel && cleanLabel !== entry.id) {
      return `${entry.id} — ${cleanLabel}`;
    }
    return entry.id;
  });
  if (entries.length > maxExamples) {
    head.push(`... dan ${entries.length - maxExamples} item lainnya`);
  }
  return head;
}

export interface AdminSelectAllBannerProps {
  currentPageCount: number;
  allOnPageSelected: boolean;
  selectedCount: number;
  totalFilteredCount: number;
  itemLabel?: string;
  onSelectAllFiltered: () => void;
  onClearSelection: () => void;
  onLimitExceeded?: (total: number) => void;
}

export const AdminSelectAllBanner: React.FC<AdminSelectAllBannerProps> = ({
  currentPageCount,
  allOnPageSelected,
  selectedCount,
  totalFilteredCount,
  itemLabel = 'item',
  onSelectAllFiltered,
  onClearSelection,
  onLimitExceeded,
}) => {
  if (totalFilteredCount === 0 || currentPageCount === 0) return null;

  const allFilteredSelected =
    selectedCount > 0 && selectedCount >= totalFilteredCount && totalFilteredCount > currentPageCount;
  const showOfferAllFiltered =
    allOnPageSelected &&
    totalFilteredCount > currentPageCount &&
    selectedCount < totalFilteredCount;

  if (!showOfferAllFiltered && !allFilteredSelected) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/40 bg-amber-950/35 px-3.5 py-2 text-xs sm:text-sm text-amber-100"
    >
      {allFilteredSelected ? (
        <>
          <span>
            Semua <strong className="text-amber-300">{selectedCount}</strong> {itemLabel} hasil
            filter dipilih.
          </span>
          <button
            type="button"
            onClick={onClearSelection}
            className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-extrabold text-amber-300 underline decoration-amber-400/70 underline-offset-4 hover:text-amber-200 ${ADMIN_FOCUS_RING}`}
          >
            Batal pilih
          </button>
        </>
      ) : (
        <>
          <span>
            Semua <strong className="text-white">{currentPageCount}</strong> {itemLabel} di halaman
            ini dipilih.
          </span>
          <button
            type="button"
            onClick={() => {
              if (totalFilteredCount > MAX_BULK_ITEMS) {
                onLimitExceeded?.(totalFilteredCount);
                return;
              }
              onSelectAllFiltered();
            }}
            className={`min-h-[36px] rounded-lg border border-amber-400/50 bg-amber-400/15 px-3 py-1 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 ${ADMIN_FOCUS_RING}`}
          >
            Pilih semua {totalFilteredCount} hasil filter
          </button>
        </>
      )}
    </div>
  );
};

export interface AdminBulkActionBarProps {
  selectedCount: number;
  itemLabel?: string;
  actions: BulkActionDefinition[];
  onClearSelection: () => void;
  busy?: boolean;
  /** Optional extra Tailwind bottom offset when stacked above another sticky footer */
  bottomOffsetClass?: string;
}

export const AdminBulkActionBar: React.FC<AdminBulkActionBarProps> = ({
  selectedCount,
  itemLabel = 'item',
  actions,
  onClearSelection,
  busy = false,
  bottomOffsetClass = 'bottom-0',
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (ev: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(ev.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen]);

  useEffect(() => {
    if (selectedCount === 0) setMoreOpen(false);
  }, [selectedCount]);

  if (selectedCount <= 0) return null;

  const overLimit = selectedCount > MAX_BULK_ITEMS;
  const mobileDirectActions = actions.filter((a) => a.showOnMobile);
  const directMobile =
    mobileDirectActions.length > 0 ? mobileDirectActions.slice(0, 1) : actions.slice(0, 1);
  const directMobileIds = new Set(directMobile.map((a) => a.id));
  const overflowMobile = actions.filter((a) => !directMobileIds.has(a.id));

  return (
    <div
      role="region"
      aria-label={`Bilah aksi massal (${selectedCount} ${itemLabel} dipilih)`}
      className={`fixed inset-x-0 ${bottomOffsetClass} z-[55] border-t border-amber-400/50 bg-[#0A1529]/95 px-3 py-2.5 shadow-[0_-8px_28px_rgba(2,6,23,0.75)] backdrop-blur-md sm:px-4`}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <AdminStatusLabel tone={overLimit ? 'danger' : 'gold'}>
            {selectedCount} dipilih
          </AdminStatusLabel>
          {overLimit && (
            <span className="text-xs font-semibold text-rose-200">
              Maksimal {MAX_BULK_ITEMS} {itemLabel}. Persempit filter dulu.
            </span>
          )}
        </div>

        {/* Desktop (>= md): tampilkan semua tombol aksi langsung */}
        <div className="hidden md:flex md:flex-wrap md:items-center md:gap-2">
          {actions.map((action) => (
            <AdminButton
              key={action.id}
              variant={action.variant ?? 'secondary'}
              disabled={busy || overLimit || action.disabled}
              disabledReason={
                overLimit
                  ? `Maksimal ${MAX_BULK_ITEMS} ${itemLabel} per aksi massal`
                  : action.disabledReason
              }
              onClick={action.onClick}
            >
              {action.icon}
              <span>{action.label}</span>
            </AdminButton>
          ))}
          <AdminButton variant="ghost" disabled={busy} onClick={onClearSelection}>
            <X className="h-4 w-4" />
            <span>Batal pilih</span>
          </AdminButton>
        </div>

        {/* Mobile (< md): 1 tombol utama + Aksi lain (menu) + Batal pilih */}
        <div className="flex items-center gap-1.5 md:hidden">
          {directMobile.map((action) => (
            <AdminButton
              key={action.id}
              variant={action.variant ?? 'primary'}
              disabled={busy || overLimit || action.disabled}
              disabledReason={
                overLimit
                  ? `Maksimal ${MAX_BULK_ITEMS} ${itemLabel} per aksi massal`
                  : action.disabledReason
              }
              onClick={action.onClick}
              className="px-3 text-xs"
            >
              {action.icon}
              <span className="max-w-[120px] truncate">{action.label}</span>
            </AdminButton>
          ))}

          {overflowMobile.length > 0 && (
            <div ref={moreRef} className="relative">
              <AdminButton
                variant="secondary"
                disabled={busy || overLimit}
                disabledReason={
                  overLimit
                    ? `Maksimal ${MAX_BULK_ITEMS} ${itemLabel} per aksi massal`
                    : undefined
                }
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((prev) => !prev)}
                className="px-2.5 text-xs"
              >
                <MoreHorizontal className="h-4 w-4" />
                <span>Aksi lain</span>
                <ChevronUp
                  className={`h-3.5 w-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`}
                />
              </AdminButton>

              {moreOpen && (
                <div
                  role="menu"
                  aria-label="Menu aksi massal lainnya"
                  className="absolute bottom-full right-0 mb-2 w-60 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-amber-400/45 bg-[#0D192E] p-1.5 shadow-2xl space-y-1"
                >
                  {overflowMobile.map((action) => {
                    const isDanger = action.variant === 'danger';
                    const isDisabled = busy || overLimit || Boolean(action.disabled);
                    return (
                      <button
                        key={action.id}
                        type="button"
                        role="menuitem"
                        disabled={isDisabled}
                        title={action.disabledReason}
                        onClick={() => {
                          setMoreOpen(false);
                          action.onClick();
                        }}
                        className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-bold transition ${ADMIN_FOCUS_RING} ${
                          isDisabled
                            ? 'cursor-not-allowed text-slate-500'
                            : isDanger
                              ? 'text-rose-200 hover:bg-rose-950/75'
                              : 'text-slate-100 hover:bg-slate-800'
                        }`}
                      >
                        <span className="shrink-0">{action.icon}</span>
                        <span className="truncate">{action.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <AdminButton
            variant="ghost"
            disabled={busy}
            onClick={onClearSelection}
            aria-label="Batal pilih"
            className="px-2.5 text-xs"
          >
            <X className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Batal pilih</span>
          </AdminButton>
        </div>
      </div>
    </div>
  );
};

export interface AdminBulkReasonModalProps {
  open: boolean;
  title?: string;
  summaryText?: string;
  skipped: BulkSkippedEntry[];
  onClose: () => void;
}

export const AdminBulkReasonModal: React.FC<AdminBulkReasonModalProps> = ({
  open,
  title = 'Daftar Item yang Dilewati',
  summaryText,
  skipped,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-reason-modal-title"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/80 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-700 bg-[#0D192E] p-5 text-slate-100 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/45 bg-amber-500/15 text-amber-300">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="bulk-reason-modal-title" className="text-base font-extrabold text-white">
                {title}
              </h2>
              {summaryText && <p className="mt-1 text-sm text-slate-300">{summaryText}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar alasan"
            className={`inline-flex min-h-[44px] min-w-[44px] lg:min-h-[40px] lg:min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition ${ADMIN_FOCUS_RING}`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
          {skipped.map((entry, idx) => (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-xl border border-slate-700/80 bg-[#081121] p-3 text-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-amber-300">{entry.id}</span>
                {entry.label && entry.label !== entry.id && (
                  <span className="text-xs font-semibold text-slate-300 break-words">
                    {entry.label}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-rose-200 leading-relaxed">{entry.alasan}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <AdminButton variant="primary" onClick={onClose}>
            Tutup
          </AdminButton>
        </div>
      </div>
    </div>
  );
};
