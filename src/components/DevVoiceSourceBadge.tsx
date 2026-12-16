import React, { useEffect, useState } from 'react';
import { cariPemeranSuara, subscribePemeranSuara } from '../data/pemeranSuara';
import {
  isAdminModeActive,
  requestOpenAdminCast,
  subscribeAdminRuntime,
} from '../utils/adminRuntime';
import { voiceEngine, type VoicePlaybackState } from '../utils/voice';

/**
 * Label kecil KHUSUS MODE ADMIN di dekat subtitle untuk menampilkan:
 * sumber suara (MP3 / Browser / Subtitle), nama karakter, kode suara, dan ID audio.
 * Klik label untuk langsung membuka karakter tersebut di tab Pemeran.
 * Siswa tidak pernah melihat label ini.
 */
export const DevVoiceSourceBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [adminActive, setAdminActive] = useState<boolean>(() => isAdminModeActive());

  useEffect(() => {
    return subscribeAdminRuntime((snap) => setAdminActive(snap.adminModeActive));
  }, []);

  if (!adminActive) {
    return null;
  }

  return <AdminVoiceSourceBadgeInner className={className} />;
};

const AdminVoiceSourceBadgeInner: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [state, setState] = useState<VoicePlaybackState>(() => voiceEngine.getPlaybackState());
  const [, setCastVersion] = useState(0);

  useEffect(() => {
    const unsubVoice = voiceEngine.subscribePlayback((next) => setState(next));
    const unsubCast = subscribePemeranSuara(() => setCastVersion((v) => v + 1));
    return () => {
      unsubVoice();
      unsubCast();
    };
  }, []);

  if (!state.audioId && !state.speaking && !state.text) {
    return null;
  }

  const label =
    state.engine === 'file'
      ? 'MP3'
      : state.engine === 'browser'
        ? 'Browser'
        : 'Subtitle';

  const pemeran =
    cariPemeranSuara(state.speakerId) ??
    (state.role === 'hero'
      ? cariPemeranSuara(state.gender === 'male' ? 'pemain_putra' : 'pemain_putri')
      : state.role === 'narrator'
        ? cariPemeranSuara('narator_tambo')
        : undefined);

  const characterName = pemeran?.nama || state.speakerId || 'Karakter';
  const voiceCode = pemeran?.kodeSuara || '-';
  const audioIdLabel = state.audioId || '-';

  const toneClass =
    label === 'MP3'
      ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/60 hover:bg-emerald-900/95'
      : label === 'Browser'
        ? 'bg-amber-950/90 text-amber-200 border-amber-500/60 hover:bg-amber-900/95'
        : 'bg-slate-900/90 text-sky-200 border-sky-400/50 hover:bg-slate-800/95';

  const handleOpenCast = () => {
    requestOpenAdminCast(pemeran?.nama || state.speakerId || '');
  };

  return (
    <button
      type="button"
      onClick={handleOpenCast}
      data-admin-voice-badge={label}
      title={`Klik untuk membuka ${characterName} di tab Pemeran`}
      className={`inline-flex flex-wrap items-center gap-1.5 rounded px-2 py-0.5 text-xs font-semibold tracking-wide border transition cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${toneClass} ${className}`}
    >
      <span
        className={`inline-block w-2 h-2 rounded-full shrink-0 ${
          label === 'MP3'
            ? 'bg-emerald-400'
            : label === 'Browser'
              ? 'bg-amber-400'
              : 'bg-sky-300'
        }`}
      />
      <span className="font-bold">{label}</span>
      <span className="opacity-60">·</span>
      <span>{characterName}</span>
      <span className="rounded bg-black/35 px-1 py-0.2 font-mono text-[11px]">{voiceCode}</span>
      <span className="opacity-60">·</span>
      <span className="font-mono text-[11px] opacity-90">{audioIdLabel}</span>
    </button>
  );
};
