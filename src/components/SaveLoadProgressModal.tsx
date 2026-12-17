import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, FolderUp, ShieldCheck, Upload, X, XCircle } from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import {
  createProgressBackupPayload,
  validateProgressBackupJson,
  type ProgressBackupFile,
} from '../utils/learningProgress';
import { soundFx } from '../utils/sound';
import { getTotalStages } from '../data/stageContent';

interface SaveLoadProgressModalProps {
  profile: PlayerProfile | null;
  onImportBackup: (backup: ProgressBackupFile) => boolean;
  onClose: () => void;
}

export const SaveLoadProgressModal: React.FC<SaveLoadProgressModalProps> = ({
  profile,
  onImportBackup,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleExportFile = () => {
    if (!profile) return;
    soundFx.itemSparkle('gold');
    const payload = createProgressBackupPayload(profile);
    const jsonText = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const safeName = profile.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'pelajar';
    const dateStamp = new Date().toISOString().slice(0, 10);

    const a = document.createElement('a');
    a.href = url;
    a.download = `odyssey-pelajar-${safeName}-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Beri waktu browser (Safari/Firefox lama) memulai unduhan sebelum URL dicabut.
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);

    setStatusMessage({
      kind: 'success',
      text: `File ${profile.name} sudah diunduh! 🎉`,
    });
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 2_000_000) {
      soundFx.wrongAnswer();
      setStatusMessage({
        kind: 'error',
        text: 'File terlalu besar (maks 2 MB).',
      });
      return;
    }

    try {
      const text = await file.text();
      const validation = validateProgressBackupJson(text);
      if (!validation.ok) {
        soundFx.wrongAnswer();
        setStatusMessage({
          kind: 'error',
          text: validation.error,
        });
        return;
      }

      const p = validation.data.profile;
      if (
        !window.confirm(
          `Muat progres ${p.name} (${p.tier} Kelas ${p.grade})? Progres yang sedang dimainkan di perangkat ini akan diganti.`
        )
      ) {
        return;
      }
      if (!onImportBackup(validation.data)) {
        soundFx.wrongAnswer();
        setStatusMessage({ kind: 'error', text: 'Progres tidak bisa dimuat (mode admin atau data profil tidak valid).' });
        return;
      }
      soundFx.victory();
      setStatusMessage({
        kind: 'success',
        text: `Progres ${validation.data.profile.name} (${validation.data.profile.tier} Kelas ${validation.data.profile.grade}) berhasil dimuat! 🎉`,
      });
    } catch {
      soundFx.wrongAnswer();
      setStatusMessage({
        kind: 'error',
        text: 'File tidak bisa dibaca. Coba file lain.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A0A49]/80 p-3 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Simpan dan Muat Progres"
      onClick={onClose}
    >
      <div
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-[32px] border-4 border-[#1A1240] bg-[#34198C] text-white shadow-[0_10px_0_#1A1240]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 -rotate-6 items-center justify-center rounded-2xl border-[3px] border-[#1A1240] bg-[#FFC93C] text-3xl shadow-[0_4px_0_#1A1240]">
              <span aria-hidden="true">💾</span>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#FFC93C]">Simpan &amp; Muat</h2>
              <p className="text-sm font-semibold text-white/75">Bawa progresmu ke HP atau laptop lain 📱💻</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup Simpan dan Muat Progres"
            onClick={() => {
              soundFx.click();
              onClose();
            }}
            className="jrpg-btn-crimson flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Save to file */}
            <div className="flex flex-col items-center gap-2 rounded-[24px] border-[3px] border-[#1A1240] bg-[#4A2BB0] p-4 text-center shadow-[0_5px_0_#1A1240]">
              <span className="text-4xl leading-none" aria-hidden="true">📥</span>
              <h3 className="font-display text-lg font-bold text-white">Simpan</h3>
              <p className="min-h-[2.5rem] text-sm font-semibold text-white/75">
                {profile
                  ? `${profile.name} · Stage ${profile.highestLevelUnlocked}/${getTotalStages()}`
                  : 'Main dulu, baru bisa simpan.'}
              </p>
              <button
                type="button"
                disabled={!profile}
                onClick={handleExportFile}
                className={`mt-auto inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-[#1A1240] px-4 py-2 font-display text-base font-bold transition ${
                  profile
                    ? 'bg-[#FFC93C] text-[#1A1240] shadow-[0_4px_0_#1A1240] hover:-translate-y-0.5 hover:bg-[#FFD866] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240]'
                    : 'cursor-not-allowed bg-[#2A1373] text-white/45'
                }`}
              >
                <Download className="h-5 w-5" />
                <span>Unduh File</span>
              </button>
            </div>

            {/* Load from file */}
            <div className="flex flex-col items-center gap-2 rounded-[24px] border-[3px] border-[#1A1240] bg-[#4A2BB0] p-4 text-center shadow-[0_5px_0_#1A1240]">
              <span className="text-4xl leading-none" aria-hidden="true">📤</span>
              <h3 className="font-display text-lg font-bold text-white">Muat</h3>
              <p className="min-h-[2.5rem] text-sm font-semibold text-white/75">
                Pilih file yang pernah kamu unduh.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileSelected}
                className="sr-only"
                aria-label="Pilih file progres JSON"
              />
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  fileInputRef.current?.click();
                }}
                className="mt-auto inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-[#1A1240] bg-[#3DDC97] px-4 py-2 font-display text-base font-bold text-[#1A1240] shadow-[0_4px_0_#1A1240] transition hover:-translate-y-0.5 hover:bg-[#5BE6A8] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240]"
              >
                <Upload className="h-5 w-5" />
                <span>Pilih File</span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              role="status"
              className={`flex items-start gap-2.5 rounded-2xl border-[3px] border-[#1A1240] p-3.5 text-sm font-bold shadow-[0_3px_0_#1A1240] ${
                statusMessage.kind === 'success' ? 'bg-[#155C4C] text-white' : 'bg-[#E0245A] text-white'
              }`}
            >
              {statusMessage.kind === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#3DDC97]" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-white" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-white/70">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#3DDC97]" />
            <span>Progres di perangkat ini tetap aman.</span>
          </div>
        </div>

        <div className="flex justify-center px-5 pb-5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              onClose();
            }}
            className="inline-flex min-h-[48px] min-w-[160px] items-center justify-center rounded-2xl border-[3px] border-[#1A1240] bg-[#5634C4] px-6 py-2 font-display text-base font-bold text-white shadow-[0_4px_0_#1A1240] transition hover:-translate-y-0.5 hover:bg-[#6542D6] active:translate-y-[2px] active:shadow-[0_1px_0_#1A1240]"
          >
            👍 Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
