import React, { useEffect, useMemo, useState } from 'react';
import {
    FileAudio,
  ShieldCheck,
  X,
} from 'lucide-react';
import { audioSettings, type AudioVolumeSettings } from '../utils/audioSettings';
import {
  GRAPHICS_PRESETS,
  graphicsSettings,
  type GraphicsQuality,
  type GraphicsSettingsState,
} from '../utils/graphicsSettings';
import { soundFx } from '../utils/sound';
import { voiceEngine } from '../utils/voice';

export type AudioModalTab = 'pengaturan' | 'kredit';

interface AudioSettingsModalProps {
  initialTab?: AudioModalTab;
  onClose: () => void;
}

interface LicenseCsvRow {
  nama_file: string;
  judul: string;
  pembuat: string;
  tautan_sumber: string;
  lisensi: string;
}

interface ScriptCsvRow {
  id_audio: string;
  stage: string;
  nama_karakter: string;
  jenis_suara: string;
  emosi: string;
  teks: string;
}

interface ExpectedAudioFile {
  path: string;
  category: string;
  label: string;
  detail: string;
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"' && csvText[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && csvText[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim().length > 0)) {
      rows.push(row);
    }
  }
  return rows;
}

const AMBIENCE_REQUIRED: ExpectedAudioFile[] = [
  { path: 'suasana/ombak.mp3', category: 'suasana', label: 'Suasana Ombak', detail: 'Suara ombak pantai' },
  { path: 'suasana/burung.mp3', category: 'suasana', label: 'Suasana Burung', detail: 'Kicau burung tropis' },
  { path: 'suasana/hujan.mp3', category: 'suasana', label: 'Suasana Hujan', detail: 'Hujan saat demo kolong rumah' },
  { path: 'suasana/pasar.mp3', category: 'suasana', label: 'Suasana Kampung & Pasar', detail: 'Suasana sekitar alun-alun' },
  { path: 'suasana/api_dapur.mp3', category: 'suasana', label: 'Suasana Api Dapur', detail: 'Tungku & wajan warung' },
];

const MUSIC_REQUIRED: ExpectedAudioFile[] = Array.from({ length: 20 }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return {
    path: `musik/stage${num}.mp3`,
    category: 'musik',
    label: `Musik Daerah Stage ${num}`,
    detail: 'Musik latar khas daerah (bebas hak cipta)',
  };
});

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  initialTab = 'pengaturan',
  onClose,
}) => {
  const [tab, setTab] = useState<AudioModalTab>(initialTab);
  const [settings, setSettings] = useState<AudioVolumeSettings>(() => audioSettings.get());
  const [gfx, setGfx] = useState<GraphicsSettingsState>(() => graphicsSettings.get());
  const [licenseRows, setLicenseRows] = useState<LicenseCsvRow[]>([]);
  const [scriptRows, setScriptRows] = useState<ScriptCsvRow[]>([]);
  const [availableFiles, setAvailableFiles] = useState<Set<string>>(new Set());
  const [loadingCredits, setLoadingCredits] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('stage01');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    return audioSettings.subscribe(setSettings);
  }, []);

  useEffect(() => {
    return graphicsSettings.subscribe(setGfx);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (tab !== 'kredit') return;
    let cancelled = false;
    setLoadingCredits(true);

    Promise.all([
      fetch('/audio/LISENSI.csv').then((r) => (r.ok ? r.text() : '')).catch(() => ''),
      fetch('/audio/naskah.csv').then((r) => (r.ok ? r.text() : '')).catch(() => ''),
      fetch('/api/audio-index?stage=all')
        .then((r) => (r.ok ? r.json() : { files: [] }))
        .catch(() => ({ files: [] })),
    ])
      .then(([licenseText, naskahText, indexJson]) => {
        if (cancelled) return;

        const parsedLicense = parseCsvRows(licenseText);
        if (parsedLicense.length > 1) {
          setLicenseRows(
            parsedLicense.slice(1).map((cols) => ({
              nama_file: cols[0] ?? '',
              judul: cols[1] ?? '',
              pembuat: cols[2] ?? '',
              tautan_sumber: cols[3] ?? '-',
              lisensi: cols[4] ?? '',
            }))
          );
        }

        const parsedNaskah = parseCsvRows(naskahText);
        if (parsedNaskah.length > 1) {
          const header = parsedNaskah[0].map((h) => h.trim().toLowerCase());
          const colIdx = (name: string, fallback: number) => {
            const idx = header.indexOf(name);
            return idx >= 0 ? idx : fallback;
          };
          const iId = colIdx('id_audio', 0);
          const iStage = colIdx('stage', 1);
          const iNama = colIdx('nama_karakter', 2);
          const iJenis = colIdx('jenis_suara', 3);
          const iEmosi = colIdx('emosi', 4);
          const iTeks = colIdx('teks', 5);

          setScriptRows(
            parsedNaskah.slice(1).map((cols) => ({
              id_audio: cols[iId] ?? '',
              stage: cols[iStage] ?? '',
              nama_karakter: cols[iNama] ?? '',
              jenis_suara: cols[iJenis] ?? '',
              emosi: cols[iEmosi] ?? '',
              teks: cols[iTeks] ?? '',
            }))
          );
        }

        const files = Array.isArray((indexJson as { files?: string[] }).files)
          ? ((indexJson as { files: string[] }).files)
          : [];
        setAvailableFiles(new Set(files.map((f) => f.toLowerCase())));
      })
      .finally(() => {
        if (!cancelled) setLoadingCredits(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tab]);

  const allExpectedFiles = useMemo<ExpectedAudioFile[]>(() => {
    const dialogFiles: ExpectedAudioFile[] = scriptRows.map((row) => ({
      path: `${row.id_audio}.mp3`,
      category: row.stage || 'umum',
      label: `${row.nama_karakter} (${row.jenis_suara})`,
      detail: row.teks,
    }));
    return [...AMBIENCE_REQUIRED, ...MUSIC_REQUIRED, ...dialogFiles];
  }, [scriptRows]);

  const missingFiles = useMemo(
    () => allExpectedFiles.filter((f) => !availableFiles.has(f.path.toLowerCase())),
    [allExpectedFiles, availableFiles]
  );

  const filteredMissingFiles = useMemo(() => {
    if (filterCategory === 'semua') return missingFiles;
    return missingFiles.filter((f) => f.category === filterCategory);
  }, [filterCategory, missingFiles]);

  const availableCount = allExpectedFiles.length - missingFiles.length;

  const updateVolume = (patch: Partial<AudioVolumeSettings>) => {
    audioSettings.update(patch);
    const next = audioSettings.get();
    soundFx.muted = next.muted;
    voiceEngine.enabled = !next.muted;
  };

  const pct = (v: number) => Math.round(v * 100);
  const volumeCards: {
    id: string;
    key: 'characterVolume' | 'musicVolume' | 'sfxVolume';
    emoji: string;
    title: string;
    color: string;
  }[] = [
    { id: 'vol-character', key: 'characterVolume', emoji: '🗣️', title: 'Suara Teman', color: '#FFC93C' },
    { id: 'vol-music', key: 'musicVolume', emoji: '🎵', title: 'Musik', color: '#7DD8F5' },
    { id: 'vol-sfx', key: 'sfxVolume', emoji: '💥', title: 'Efek Seru', color: '#34D399' },
  ];
  const qualityLooks: Record<GraphicsQuality, { emoji: string; hint: string; color: string }> = {
    rendah: { emoji: '🔋', hint: 'Hemat HP', color: '#7FE5B8' },
    sedang: { emoji: '⚖️', hint: 'Pas', color: '#7DD8F5' },
    tinggi: { emoji: '✨', hint: 'Paling keren', color: '#FFC93C' },
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Suara, Grafis, dan Kredit Audio"
      onClick={onClose}
    >
      <div
        className="flex max-h-[calc(100dvh-1rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border-4 border-[#1A1A1A] bg-[#220F5E] text-slate-100 shadow-[0_8px_0_#1A1A1A]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-[#1F0C56] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="kid-stamp h-12 w-12 shrink-0 text-2xl" style={{ background: '#FFC93C' }} aria-hidden="true">
              🎛️
            </span>
            <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">Pengaturan</h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFx.click();
              onClose();
            }}
            aria-label="Tutup pengaturan"
            className="jrpg-btn-crimson flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 bg-[#1F0C56] px-4 pb-3 sm:px-5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pengaturan'}
            onClick={() => {
              soundFx.click();
              setTab('pengaturan');
            }}
            className="kid-tab"
          >
            <span aria-hidden="true">🔊</span>
            <span>Suara &amp; Grafis</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'kredit'}
            onClick={() => {
              soundFx.click();
              setTab('kredit');
            }}
            className="kid-tab"
          >
            <FileAudio className="h-4 w-4" />
            <span>Kredit Suara</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5">
          {tab === 'pengaturan' ? (
            <div className="space-y-4">
              {/* Big sound on/off switch */}
              <button
                type="button"
                aria-pressed={!settings.muted}
                onClick={() => {
                  const nextMuted = !settings.muted;
                  updateVolume({ muted: nextMuted });
                  if (!nextMuted) soundFx.click();
                }}
                className="kid-card kid-card-night flex w-full items-center gap-4 p-4 text-left"
                style={{ background: settings.muted ? '#5B1F4F' : '#155C4C' }}
              >
                <span
                  className="kid-stamp h-14 w-14 shrink-0 text-3xl"
                  style={{ background: settings.muted ? '#FF6B98' : '#34D399' }}
                  aria-hidden="true"
                >
                  {settings.muted ? '🔇' : '🔊'}
                </span>
                <span className="min-w-0 flex-1 font-display text-lg font-extrabold sm:text-xl">
                  {settings.muted ? 'Suara Mati' : 'Suara Nyala!'}
                </span>
                <span
                  className={`relative h-9 w-16 shrink-0 rounded-full border-[3px] border-[#1A1A1A] transition-colors ${
                    settings.muted ? 'bg-slate-300' : 'bg-[#34D399]'
                  }`}
                  aria-hidden="true"
                >
                  <span
                    className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-[3px] border-[#1A1A1A] bg-white transition-all ${
                      settings.muted ? 'left-1' : 'left-[calc(100%-1.75rem)]'
                    }`}
                  />
                </span>
              </button>

              {/* Volume cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {volumeCards.map((card) => {
                  const value = pct(settings[card.key]);
                  const setValue = (v: number) =>
                    updateVolume({ [card.key]: Math.max(0, Math.min(100, v)) / 100, muted: false });
                  return (
                    <div key={card.id} className="kid-card kid-card-night flex flex-col items-center gap-2 p-4 text-center">
                      <span className="kid-stamp h-14 w-14 text-3xl" style={{ background: card.color }} aria-hidden="true">
                        {card.emoji}
                      </span>
                      <label htmlFor={card.id} className="font-display text-lg font-extrabold">
                        {card.title}
                      </label>
                      <span className="kid-pill kid-pill-sun px-3 py-0.5 text-sm">{value}%</span>
                      <div className="flex w-full items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Kecilkan ${card.title}`}
                          onClick={() => {
                            setValue(value - 10);
                            soundFx.click();
                          }}
                          className="kid-pill kid-pill-sky h-10 w-10 shrink-0 text-xl"
                        >
                          −
                        </button>
                        <input
                          id={card.id}
                          type="range"
                          min={0}
                          max={100}
                          value={value}
                          onChange={(e) => setValue(Number(e.target.value))}
                          onMouseUp={card.key === 'sfxVolume' ? () => soundFx.itemSparkle('gold') : undefined}
                          onTouchEnd={card.key === 'sfxVolume' ? () => soundFx.itemSparkle('gold') : undefined}
                          className="kid-range min-w-0 flex-1"
                          style={{ '--range-color': card.color, '--range-fill': `${value}%` } as React.CSSProperties}
                        />
                        <button
                          type="button"
                          aria-label={`Besarkan ${card.title}`}
                          onClick={() => {
                            setValue(value + 10);
                            soundFx.click();
                          }}
                          className="kid-pill kid-pill-sky h-10 w-10 shrink-0 text-xl"
                        >
                          +
                        </button>
                      </div>
                      {card.key === 'sfxVolume' && (
                        <button
                          type="button"
                          onClick={() => soundFx.itemSparkle('gold')}
                          className="kid-pill kid-pill-green mt-1 min-h-[44px] px-4 text-sm"
                        >
                          ▶ Coba
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Graphics quality */}
              <div className="kid-card kid-card-night p-4">
                <div className="mb-3 flex items-center gap-3">
                  <span className="kid-stamp h-12 w-12 shrink-0 text-2xl" style={{ background: '#B79CFF' }} aria-hidden="true">
                    🖥️
                  </span>
                  <h3 className="font-display text-lg font-extrabold">Gambar 3D</h3>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {(['rendah', 'sedang', 'tinggi'] as GraphicsQuality[]).map((q) => {
                    const preset = GRAPHICS_PRESETS[q];
                    const look = qualityLooks[q];
                    const selected = gfx.quality === q;
                    return (
                      <button
                        key={q}
                        type="button"
                        aria-pressed={selected}
                        title={preset.shortDesc}
                        onClick={() => {
                          soundFx.click();
                          graphicsSettings.setQuality(q);
                        }}
                        className={`kid-card kid-card-night flex flex-col items-center gap-1.5 p-3 ${
                          selected ? '!bg-[#5634C4] outline outline-4 outline-offset-2 outline-[#FFC93C]' : ''
                        }`}
                      >
                        <span className="kid-stamp h-11 w-11 text-2xl" style={{ background: look.color }} aria-hidden="true">
                          {look.emoji}
                        </span>
                        <span className="font-display text-base font-extrabold">{preset.label}</span>
                        <span className="text-xs font-bold text-white/75">{look.hint}</span>
                        {selected && <span className="kid-pill kid-pill-green px-2 py-0.5 text-xs">Dipakai ✓</span>}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  aria-pressed={gfx.autoDowngrade}
                  onClick={() => {
                    soundFx.click();
                    graphicsSettings.update({ autoDowngrade: !gfx.autoDowngrade });
                  }}
                  title="Turunkan kualitas otomatis jika game melambat"
                  className={`kid-pill mt-4 min-h-[44px] px-4 text-sm ${gfx.autoDowngrade ? 'kid-pill-green' : 'bg-slate-200'}`}
                >
                  🤖 Atur Otomatis: {gfx.autoDowngrade ? 'Nyala' : 'Mati'}
                </button>
              </div>

              {/* Privacy & safety notice */}
              <div className="flex items-center gap-2.5 rounded-2xl border-2 border-sky-300/50 bg-sky-950/40 px-3.5 py-2.5 text-sm font-semibold text-sky-100">
                <ShieldCheck className="h-5 w-5 shrink-0 text-sky-300" />
                <span>Mikrofon cuma nyala kalau kamu tekan tombolnya, dan suaramu tidak disimpan.</span>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {loadingCredits ? (
                <div className="py-10 text-center text-sm text-slate-300">
                  Memuat daftar lisensi dan berkas audio...
                </div>
              ) : (
                <>
                  {/* Summary Strip */}
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { emoji: '🎧', label: 'Semua', value: allExpectedFiles.length, color: '#B79CFF' },
                      { emoji: '✅', label: 'Siap', value: availableCount, color: '#34D399' },
                      { emoji: '⏳', label: 'Belum', value: missingFiles.length, color: '#FFC93C' },
                    ].map((stat) => (
                      <div key={stat.label} className="kid-card kid-card-night flex flex-col items-center gap-1 p-3 text-center">
                        <span className="kid-stamp h-10 w-10 text-xl" style={{ background: stat.color }} aria-hidden="true">
                          {stat.emoji}
                        </span>
                        <span className="font-display text-2xl font-black">{stat.value}</span>
                        <span className="kid-pill kid-pill-sun px-2.5 py-0.5 text-xs">{stat.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Required AI Voice Attribution Notice */}
                  <div className="kid-card kid-card-night flex items-center gap-3 p-3.5">
                    <span className="kid-stamp h-11 w-11 shrink-0 text-xl" style={{ background: '#FFC93C' }} aria-hidden="true">
                      🤖
                    </span>
                    <p className="text-sm font-semibold leading-snug">
                      Sebagian suara teman dibuat dengan AI (Supertonic 3) sebelum game dibagikan.
                      Saat bermain, game tidak memanggil AI.
                    </p>
                  </div>

                  {/* Section 1: license credits as cards */}
                  <div>
                    <div className="mb-3 flex items-center gap-2.5">
                      <span className="kid-stamp h-10 w-10 shrink-0 text-xl" style={{ background: '#FF6B98' }} aria-hidden="true">
                        🏅
                      </span>
                      <h3 className="font-display text-lg font-extrabold text-white">Terima Kasih, Pembuat Suara!</h3>
                      <span className="kid-count bg-[#FFC93C] text-[#1A1A1A]">{licenseRows.length}</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {licenseRows.map((row, idx) => {
                        const isLink = /^https?:\/\//i.test(row.tautan_sumber.trim());
                        return (
                          <div key={`${row.nama_file}-${idx}`} className="kid-card kid-card-night flex min-w-0 flex-col gap-2 p-3.5">
                            <div className="flex items-start gap-2.5">
                              <span className="kid-stamp h-10 w-10 shrink-0 text-lg" style={{ background: '#7DD8F5' }} aria-hidden="true">
                                🎶
                              </span>
                              <div className="min-w-0">
                                <div className="font-display text-base font-extrabold leading-tight">{row.judul || row.nama_file}</div>
                                <div className="mt-0.5 text-sm font-semibold text-white/75">oleh {row.pembuat || '-'}</div>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {row.lisensi && <span className="kid-pill kid-pill-green !max-w-full !whitespace-normal !rounded-xl px-2.5 py-0.5 text-left text-xs leading-tight">{row.lisensi}</span>}
                              {isLink ? (
                                <a
                                  href={row.tautan_sumber.trim()}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="kid-pill kid-pill-sky px-2.5 py-0.5 text-xs"
                                >
                                  🔗 Sumber
                                </a>
                              ) : (
                                row.tautan_sumber.trim() &&
                                row.tautan_sumber.trim() !== '-' && (
                                  <span className="kid-pill kid-pill-ghost !max-w-full !whitespace-normal !rounded-xl px-2.5 py-0.5 text-left text-xs leading-tight">{row.tautan_sumber}</span>
                                )
                              )}
                            </div>
                            <div className="truncate font-mono text-xs text-white/50" title={row.nama_file}>
                              {row.nama_file}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section 2: missing audio files */}
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="kid-stamp h-10 w-10 shrink-0 text-xl" style={{ background: '#FFC93C' }} aria-hidden="true">
                          ⏳
                        </span>
                        <h3 className="font-display text-lg font-extrabold text-white">Suara Belum Ada</h3>
                        <span className="kid-count bg-[#FFC93C] text-[#1A1A1A]">{filteredMissingFiles.length}</span>
                      </div>
                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        aria-label="Filter kategori file audio"
                        className="kid-pill kid-pill-sun min-h-[44px] cursor-pointer px-4 text-sm outline-none"
                      >
                        <option value="semua">Semua ({missingFiles.length})</option>
                        <option value="suasana">Suasana Dunia</option>
                        <option value="musik">Musik Daerah</option>
                        <option value="umum">Dialog Umum (Prolog, Musuh & Hantu)</option>
                        {Array.from({ length: 20 }, (_, i) => {
                          const st = `stage${String(i + 1).padStart(2, '0')}`;
                          return (
                            <option key={st} value={st}>
                              Dialog Stage {String(i + 1).padStart(2, '0')}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {filteredMissingFiles.length === 0 ? (
                      <div className="kid-card kid-card-night flex items-center gap-3 p-4">
                        <span className="kid-stamp h-11 w-11 shrink-0 text-xl" style={{ background: '#34D399' }} aria-hidden="true">
                          🎉
                        </span>
                        <span className="font-display text-base font-extrabold">Semua suara di sini sudah lengkap!</span>
                      </div>
                    ) : (
                      <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                        {filteredMissingFiles.map((item) => (
                          <div key={item.path} className="kid-card kid-card-night flex items-start gap-2.5 p-3">
                            <span className="kid-stamp h-9 w-9 shrink-0 text-base" style={{ background: '#B79CFF' }} aria-hidden="true">
                              {item.category === 'musik' ? '🎵' : item.category === 'suasana' ? '🌊' : '💬'}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="font-display text-sm font-extrabold">{item.label}</div>
                              <p className="line-clamp-2 text-sm text-white/75">{item.detail}</p>
                              <div className="mt-0.5 truncate font-mono text-xs text-white/45" title={`public/audio/${item.path}`}>
                                {item.path}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
