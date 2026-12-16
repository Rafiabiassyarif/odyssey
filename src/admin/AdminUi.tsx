import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Minus,
  Plus,
  X,
} from 'lucide-react';

export type AdminButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export const ADMIN_FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-1 focus-visible:ring-offset-[#220F5E]';

export const ADMIN_INPUT_CLASS =
  `min-h-[44px] lg:min-h-[40px] w-full rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] px-3.5 py-2 text-sm font-bold text-white placeholder:text-white/45 shadow-[inset_0_3px_0_rgba(0,0,0,0.25)] transition hover:bg-[#3A1F99] ${ADMIN_FOCUS_RING}`;

export const ADMIN_SELECT_CLASS =
  `min-h-[44px] lg:min-h-[40px] w-full cursor-pointer rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] px-3.5 py-2 text-sm font-bold text-white shadow-[0_3px_0_#1A1240] transition hover:bg-[#3A1F99] ${ADMIN_FOCUS_RING}`;

export const ADMIN_TEXTAREA_CLASS =
  `min-h-[88px] w-full rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] px-3.5 py-2.5 text-sm font-semibold text-white placeholder:text-white/45 shadow-[inset_0_3px_0_rgba(0,0,0,0.25)] transition hover:bg-[#3A1F99] ${ADMIN_FOCUS_RING}`;

export interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AdminButtonVariant;
  disabledReason?: string;
  fullWidth?: boolean;
}

export const AdminButton: React.FC<AdminButtonProps> = ({
  variant = 'secondary',
  disabledReason,
  fullWidth = false,
  disabled,
  className = '',
  title,
  children,
  type = 'button',
  ...rest
}) => {
  const variantClasses: Record<AdminButtonVariant, string> = {
    primary:
      'border-[3px] border-[#1A1240] bg-[#FFC93C] text-[#1A1240] shadow-[0_4px_0_#1A1240] hover:-translate-y-0.5 hover:bg-[#FFD866] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240]',
    secondary:
      'border-[3px] border-[#1A1240] bg-[#5634C4] text-white shadow-[0_4px_0_#1A1240] hover:-translate-y-0.5 hover:bg-[#6542D6] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240]',
    danger:
      'border-[3px] border-[#1A1240] bg-[#E0245A] text-white shadow-[0_4px_0_#1A1240] hover:-translate-y-0.5 hover:bg-[#F0386C] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240]',
    ghost:
      'border-[3px] border-transparent bg-transparent text-white hover:bg-white/10',
  };

  const disabledClasses =
    'border-[3px] border-[#1A1240]/60 bg-[#2A1373] text-white/45 cursor-not-allowed';

  const effectiveTitle = disabled && disabledReason ? disabledReason : title;

  return (
    <button
      type={type}
      disabled={disabled}
      title={effectiveTitle}
      className={`inline-flex min-h-[44px] lg:min-h-[40px] items-center justify-center gap-2 rounded-2xl px-3.5 py-2 text-sm font-extrabold transition-[transform,box-shadow,background-color] duration-150 ${ADMIN_FOCUS_RING} ${
        fullWidth ? 'w-full' : ''
      } ${disabled ? disabledClasses : variantClasses[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export interface AdminCardProps {
  children: React.ReactNode;
  className?: string;
  accent?: 'default' | 'gold' | 'warning';
}

export const AdminCard: React.FC<AdminCardProps> = ({
  children,
  className = '',
  accent = 'default',
}) => {
  const bgClass =
    accent === 'gold' || accent === 'warning' ? 'bg-[#3D1E8F]' : 'bg-[#34198C]';
  const shadowClass =
    accent === 'gold' || accent === 'warning'
      ? 'shadow-[0_6px_0_#1A1240,inset_0_0_0_3px_rgba(255,201,60,0.35)]'
      : 'shadow-[0_6px_0_#1A1240]';

  return (
    <section
      className={`rounded-[24px] border-4 border-[#1A1240] ${bgClass} ${shadowClass} p-4 sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
};

export type AdminStatusTone = 'neutral' | 'gold' | 'success' | 'warning' | 'danger';

export interface AdminStatusLabelProps {
  tone?: AdminStatusTone;
  children: React.ReactNode;
  className?: string;
}

export const AdminStatusLabel: React.FC<AdminStatusLabelProps> = ({
  tone = 'neutral',
  children,
  className = '',
}) => {
  const toneClasses: Record<AdminStatusTone, string> = {
    neutral: 'bg-[#5634C4] text-white',
    gold: 'bg-[#FFC93C] text-[#1A1240]',
    success: 'bg-[#3DDC97] text-[#1A1240]',
    warning: 'bg-[#FF9F43] text-[#1A1240]',
    danger: 'bg-[#E0245A] text-white',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#1A1240] px-2.5 py-0.5 text-xs font-extrabold leading-tight ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

export interface AdminConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  items?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  busy?: boolean;
  requireCountInput?: number;
  confirmDisabled?: boolean;
  children?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export const AdminConfirmDialog: React.FC<AdminConfirmDialogProps> = ({
  open,
  title,
  description,
  items,
  confirmLabel,
  cancelLabel = 'Batal',
  confirmVariant = 'primary',
  busy = false,
  requireCountInput,
  confirmDisabled = false,
  children,
  onConfirm,
  onCancel,
}) => {
  const [typedCount, setTypedCount] = useState('');

  useEffect(() => {
    if (open) {
      setTypedCount('');
    }
  }, [open, requireCountInput]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !busy) {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  const needsCount = typeof requireCountInput === 'number' && requireCountInput > 0;
  const countMatches = !needsCount || typedCount.trim() === String(requireCountInput);
  const finalConfirmDisabled = busy || confirmDisabled || !countMatches;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      className="admin-kid fixed inset-0 z-[80] flex items-center justify-center bg-[#12063A]/80 p-4"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        className="w-full max-w-lg rounded-[28px] border-4 border-[#1A1240] bg-[#34198C] p-5 text-white shadow-[0_8px_0_#1A1240] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-[3px] border-[#1A1240] shadow-[0_3px_0_#1A1240] ${
                confirmVariant === 'danger'
                  ? 'bg-[#E0245A] text-white'
                  : 'bg-[#FFC93C] text-[#1A1240]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="admin-confirm-title" className="font-display text-lg font-bold text-white">
                {title}
              </h2>
              <p className="mt-1 text-sm font-semibold text-white/80 leading-relaxed">{description}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Tutup dialog konfirmasi"
            className={`inline-flex min-h-[44px] min-w-[44px] lg:min-h-[40px] lg:min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition ${ADMIN_FOCUS_RING}`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items && items.length > 0 && (
          <ul className="max-h-48 space-y-1.5 overflow-y-auto rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] p-3 text-sm font-semibold text-white">
            {items.map((item, idx) => (
              <li key={`${item}-${idx}`} className="flex items-start gap-2">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full border border-[#1A1240] bg-[#FFC93C]" />
                <span className="break-words">{item}</span>
              </li>
            ))}
          </ul>
        )}

        {children && <div className="space-y-3">{children}</div>}

        {needsCount && (
          <div className="space-y-1.5 rounded-2xl border-[3px] border-[#1A1240] bg-[#5B1F4F] p-3">
            <label
              htmlFor="admin-confirm-count-input"
              className="block text-xs font-bold text-rose-100"
            >
              Ketik <span className="font-mono text-amber-300">{requireCountInput}</span> untuk lanjut:
            </label>
            <input
              id="admin-confirm-count-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={typedCount}
              onChange={(e) => setTypedCount(e.target.value)}
              placeholder={`Ketik ${requireCountInput}`}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <AdminButton variant="secondary" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </AdminButton>
          <AdminButton
            variant={confirmVariant}
            disabled={finalConfirmDisabled}
            disabledReason={
              needsCount && !countMatches
                ? `Ketik angka ${requireCountInput} terlebih dahulu`
                : undefined
            }
            onClick={onConfirm}
          >
            {busy ? 'Memproses...' : confirmLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
};

export interface AdminToastItem {
  id: string;
  tone: 'ok' | 'err' | 'info';
  text: string;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  keepOpenOnSecondaryAction?: boolean;
}

export interface AdminToastRegionProps {
  toasts: AdminToastItem[];
  onDismiss: (id: string) => void;
}

export const AdminToastRegion: React.FC<AdminToastRegionProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="admin-kid fixed bottom-20 right-4 z-[75] flex w-[calc(100vw-2rem)] max-w-md flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((toast) => {
        const isErr = toast.tone === 'err';
        const isOk = toast.tone === 'ok';
        const toneClasses = isErr
          ? 'bg-[#B0183F] text-white'
          : isOk
            ? 'bg-[#155C4C] text-white'
            : 'bg-[#34198C] text-white';

        return (
          <div
            key={toast.id}
            role={isErr ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-3 rounded-[20px] border-[3px] border-[#1A1240] p-3.5 shadow-[0_5px_0_#1A1240] ${toneClasses}`}
          >
            <div className="mt-0.5 shrink-0">
              {isErr ? (
                <AlertTriangle className="h-5 w-5 text-rose-300" />
              ) : isOk ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-300" />
              ) : (
                <Info className="h-5 w-5 text-amber-300" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm font-semibold leading-snug break-words">{toast.text}</p>
              {(toast.actionLabel || toast.secondaryActionLabel) && (
                <div className="flex flex-wrap items-center gap-2">
                  {toast.actionLabel && toast.onAction && (
                    <button
                      type="button"
                      onClick={() => {
                        toast.onAction?.();
                        onDismiss(toast.id);
                      }}
                      className={`inline-flex min-h-[40px] items-center rounded-lg border border-amber-300/70 bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition ${ADMIN_FOCUS_RING}`}
                    >
                      {toast.actionLabel}
                    </button>
                  )}
                  {toast.secondaryActionLabel && toast.onSecondaryAction && (
                    <button
                      type="button"
                      onClick={() => {
                        toast.onSecondaryAction?.();
                        if (!toast.keepOpenOnSecondaryAction) {
                          onDismiss(toast.id);
                        }
                      }}
                      className={`inline-flex min-h-[40px] items-center rounded-lg border border-slate-500 bg-slate-900/90 px-3 py-1 text-xs font-bold text-slate-100 hover:border-amber-400 hover:bg-slate-800 transition ${ADMIN_FOCUS_RING}`}
                    >
                      {toast.secondaryActionLabel}
                    </button>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup pemberitahuan"
              className={`inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800/70 hover:text-white transition ${ADMIN_FOCUS_RING}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export interface AdminPaginationBarProps {
  totalItems: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  itemLabel?: string;
  idPrefix: string;
}

export const AdminPaginationBar: React.FC<AdminPaginationBarProps> = ({
  totalItems,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'data',
  idPrefix,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] px-3.5 py-2.5 text-sm">
      <div className="text-xs sm:text-sm font-semibold text-slate-300">
        <span className="text-white">{startIdx}–{endIdx}</span> dari{' '}
        <span className="text-amber-300">{totalItems}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={`${idPrefix}-page-size`}
          className="text-xs font-bold text-slate-300"
        >
          Tampil
        </label>
        <select
          id={`${idPrefix}-page-size`}
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value));
            onPageChange(1);
          }}
          className={`min-h-[44px] lg:min-h-[40px] cursor-pointer rounded-2xl border-[3px] border-[#1A1240] bg-[#5634C4] px-3 py-1.5 text-sm font-bold text-white shadow-[0_3px_0_#1A1240] ${ADMIN_FOCUS_RING}`}
        >
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>

        <div className="flex items-center gap-1.5">
          <AdminButton
            variant="secondary"
            disabled={safePage <= 1}
            disabledReason="Sudah di halaman pertama"
            onClick={() => onPageChange(safePage - 1)}
            aria-label="Halaman sebelumnya"
            className="px-2.5"
          >
            <ChevronLeft className="h-4 w-4" />
                      </AdminButton>

          <span className="min-w-[82px] text-center font-mono text-xs font-bold text-slate-200">
            Hal {safePage}/{totalPages}
          </span>

          <AdminButton
            variant="secondary"
            disabled={safePage >= totalPages}
            disabledReason="Sudah di halaman terakhir"
            onClick={() => onPageChange(safePage + 1)}
            aria-label="Halaman berikutnya"
            className="px-2.5"
          >
                        <ChevronRight className="h-4 w-4" />
          </AdminButton>
        </div>
      </div>
    </div>
  );
};

export interface AdminStepperProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  helperText?: string;
  onChange: (next: number) => void;
}

export const AdminStepper: React.FC<AdminStepperProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  helperText,
  onChange,
}) => {
  const canDec = value > min;
  const canInc = value < max;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-bold text-slate-200">
          {label}
        </label>
        <span className="text-xs font-semibold text-slate-400">
          Rentang {min}–{max}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <AdminButton
          variant="secondary"
          disabled={!canDec}
          disabledReason={`Nilai minimum adalah ${min}`}
          onClick={() => onChange(Math.max(min, Number((value - step).toFixed(4))))}
          aria-label={`Kurangi ${label}`}
          className="w-11 px-0 shrink-0"
        >
          <Minus className="h-4 w-4" />
        </AdminButton>

        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (!Number.isFinite(parsed)) return;
            const clamped = Math.min(max, Math.max(min, parsed));
            onChange(clamped);
          }}
          className={`${ADMIN_INPUT_CLASS} text-center font-mono font-bold`}
        />

        <AdminButton
          variant="secondary"
          disabled={!canInc}
          disabledReason={`Nilai maksimum adalah ${max}`}
          onClick={() => onChange(Math.min(max, Number((value + step).toFixed(4))))}
          aria-label={`Tambah ${label}`}
          className="w-11 px-0 shrink-0"
        >
          <Plus className="h-4 w-4" />
        </AdminButton>

        {unit && (
          <span className="shrink-0 text-xs font-semibold text-slate-400">{unit}</span>
        )}
      </div>
      {helperText && <p className="text-xs text-slate-400">{helperText}</p>}
    </div>
  );
};

export interface AdminSliderWithInputProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displaySuffix?: string;
  helperText?: string;
  onChange: (next: number) => void;
}

export const AdminSliderWithInput: React.FC<AdminSliderWithInputProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  displaySuffix = '',
  helperText,
  onChange,
}) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={`${id}-number`} className="text-sm font-bold text-slate-200">
          {label}
        </label>
        <span className="font-mono text-xs font-bold text-amber-300">
          {value}
          {displaySuffix}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <input
          id={`${id}-range`}
          aria-label={`${label} (geser)`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`kid-range flex-1 ${ADMIN_FOCUS_RING}`}
          style={{ ['--range-color' as string]: '#FFC93C', ['--range-fill' as string]: `${((value - min) / Math.max(1e-9, max - min)) * 100}%` } as React.CSSProperties}
        />
        <input
          id={`${id}-number`}
          aria-label={`${label} (angka)`}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (!Number.isFinite(parsed)) return;
            const clamped = Math.min(max, Math.max(min, parsed));
            onChange(clamped);
          }}
          className={`${ADMIN_INPUT_CLASS} w-24 shrink-0 text-center font-mono font-bold`}
        />
      </div>
      {helperText && <p className="text-xs text-slate-400">{helperText}</p>}
    </div>
  );
};
