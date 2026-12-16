import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Save, Trash2, Undo2 } from 'lucide-react';
import { StudentAvatar } from '../components/StudentAvatar';
import { DEFAULT_CUSTOMIZATION } from '../data/customization';
import {
  BUILTIN_STAGE_COUNT,
  CUSTOM_ACCESSORIES,
  CUSTOM_BOSS_ARCHETYPES,
  CUSTOM_KENNEY_MODELS,
  CUSTOM_REGION_IDS,
  MAP_X_RANGE,
  MAP_Y_RANGE,
  MAX_CUSTOM_CHARACTERS,
  MAX_CUSTOM_STAGES,
  customStageNumber,
  newKontenId,
  validateCustomCharacter,
  validateCustomStage,
  type CustomCharacterDef,
  type CustomKenneyModel,
  type CustomStageDef,
} from '../data/kontenTambahan';
import { LEVELS } from '../data/levels';
import type { BodyStyle, BossArchetype, CharacterAccessoryId, IndonesiaRegionId, SchoolTier } from '../types/game';
import { applyKontenTambahan } from '../utils/kontenTambahanRuntime';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminButton,
  AdminCard,
  AdminConfirmDialog,
  AdminStatusLabel,
} from './AdminUi';
import type { AdminLaunchMode, AdminToastInput } from './AdminDashboard';

type SubTab = 'stage' | 'karakter';

interface KontenTambahanTabProps {
  onPushToast: (toast: AdminToastInput) => void;
  onAuthExpired: () => void;
  onLaunchStage: (stage: number, mode: AdminLaunchMode) => void;
}

const BOSS_LABEL: Record<BossArchetype, string> = {
  corsair_captain: '🏴‍☠️ Kapten Bajak Laut',
  reef_crab_mech: '🦀 Kepiting Baja',
  sand_golem: '🗿 Raksasa Pasir',
  logic_sphinx: '🦁 Sphinx Teka-teki',
  canal_automaton: '🤖 Robot Kanal',
  tide_admiral: '🌊 Laksamana Ombak',
  cloud_valkyrie: '☁️ Ksatria Awan',
  sky_emperor: '👑 Kaisar Langit',
  hantu_pocong: '👻 Pocong (Jawa)',
  hantu_kuntilanak: '👻 Kuntilanak (Kalimantan)',
  hantu_tuyul: '👶 Tuyul (Jawa)',
  hantu_genderuwo: '🦍 Genderuwo (Jawa)',
  hantu_banaspati: '🔥 Banaspati (Jawa)',
  hantu_leyak: '🎭 Leyak (Bali)',
  hantu_begu_ganjang: '🧍 Begu Ganjang (Batak)',
  hantu_suanggi: '🦉 Suanggi (Maluku–Papua)',
};

const REGION_LABEL: Record<IndonesiaRegionId, string> = {
  sumatra: '🌴 Sumatra',
  jawa: '🏯 Jawa',
  bali_nusra: '🌺 Bali & Nusa Tenggara',
  kalimantan: '🌳 Kalimantan',
  sulawesi: '⛵ Sulawesi',
  maluku_papua: '🐦 Maluku & Papua',
};

const ACCESSORY_LABEL: Record<CharacterAccessoryId, string> = {
  none: '🚫 Tidak ada',
  peci: '🎩 Peci',
  ikat_kepala: '🎗️ Ikat kepala',
  bunga: '🌸 Bunga',
  kacamata: '👓 Kacamata',
  pita: '🎀 Pita',
};

const BODY_LABEL: Record<BodyStyle, string> = { putra: '👦 Putra', putri: '👧 Putri', hijab: '🧕 Hijab' };

const SKIN_SWATCHES = ['#F3CDAA', '#EDBF98', '#E3AE84', '#DDA57A', '#CF9466', '#C98B5C', '#9C653C', '#8A5632'];
const HAIR_SWATCHES = ['#1E2430', '#15100E', '#2B1B14', '#3A2418', '#9A4A12', '#C9A13B'];
const HIJAB_SWATCHES = ['#F4F6FA', '#1E2430', '#0EA5E9', '#14B8A6', '#E11D48', '#A855F7'];
const ACCENT_SWATCHES = ['#FF7A45', '#FFB020', '#3DB2FF', '#E11D48', '#B66DFF', '#2BC48A', '#14B8A6', '#F97316', '#84CC16', '#EC4899'];

const LABEL_CLASS = 'mb-1 block text-sm font-extrabold text-white';

function chip(active: boolean): string {
  return `min-h-[40px] rounded-2xl border-[3px] border-[#1A1240] px-3 py-1.5 text-sm font-extrabold transition ${
    active
      ? 'bg-[#FFC93C] text-[#1A1240] shadow-[0_3px_0_#1A1240]'
      : 'bg-[#2A1373] text-white hover:bg-[#3A1F99]'
  }`;
}

function newStageFrom(templateStage: number): CustomStageDef {
  const t = LEVELS[templateStage - 1];
  return {
    id: newKontenId('cs'),
    templateStage,
    name: '',
    provinceLabel: t.provinceLabel,
    regionId: t.regionId,
    mapX: Math.max(MAP_X_RANGE.min, Math.min(MAP_X_RANGE.max, Math.round((t.mapX + 2.5) * 10) / 10)),
    mapY: Math.max(MAP_Y_RANGE.min, Math.min(MAP_Y_RANGE.max, Math.round((t.mapY + 2) * 10) / 10)),
    bossName: '',
    bossTitle: '',
    bossArchetype: t.bossArchetype,
    bossPrimaryColor: t.bossPrimaryColor.toUpperCase(),
    bossAccentColor: t.bossAccentColor.toUpperCase(),
    bossHp: Math.min(600, t.bossHp + 20),
    bossAttack: Math.min(60, t.bossAttack + 2),
    bossQuoteStart: 'Jawab soalku dengan benar kalau mau lewat!',
    bossQuoteDefeat: 'Hebat! Kamu memang pelajar cerdas!',
    npcName: '',
    npcRole: 'Pemandu Lokal',
    rewardCoins: t.rewardCoins + 10,
    rewardXp: t.rewardXp + 20,
    difficulty: t.difficulty,
  };
}

function newCharacter(): CustomCharacterDef {
  return {
    id: newKontenId('cc'),
    tier: 'SD',
    bodyStyle: 'putra',
    name: '',
    origin: '',
    tagline: '',
    skinTone: '#E3AE84',
    hairColor: '#1E2430',
    accessory: 'none',
    accent: '#FF7A45',
    kenneyModel: 'male-a',
  };
}

function modelsFor(body: BodyStyle): CustomKenneyModel[] {
  return CUSTOM_KENNEY_MODELS.filter((m) => (body === 'putra' ? m.startsWith('male') : m.startsWith('female')));
}

/* ------------------------------------------------------------------ */

const MapPicker: React.FC<{
  x: number;
  y: number;
  stageNumber: number;
  onPick: (x: number, y: number) => void;
}> = ({ x, y, stageNumber, onPick }) => {
  const w = MAP_X_RANGE.max - MAP_X_RANGE.min;
  const h = MAP_Y_RANGE.max - MAP_Y_RANGE.min;
  const toPct = (vx: number, vy: number) => ({
    left: `${((vx - MAP_X_RANGE.min) / w) * 100}%`,
    top: `${((vy - MAP_Y_RANGE.min) / h) * 100}%`,
  });
  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Klik peta untuk memindah titik stage"
        className="relative aspect-[80/34] w-full cursor-crosshair overflow-hidden rounded-2xl border-[3px] border-[#1A1240] bg-[#1E6FB8] shadow-[inset_0_4px_0_rgba(0,0,0,0.25)]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(255,255,255,0.18) 1px, transparent 1.5px)',
          backgroundSize: '18px 18px',
        }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          onPick(
            Math.round((MAP_X_RANGE.min + px * w) * 10) / 10,
            Math.round((MAP_Y_RANGE.min + py * h) * 10) / 10
          );
        }}
        onKeyDown={(e) => {
          const step = 1;
          const moves: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, -step],
            ArrowDown: [0, step],
          };
          const mv = moves[e.key];
          if (!mv) return;
          e.preventDefault();
          onPick(
            Math.max(MAP_X_RANGE.min, Math.min(MAP_X_RANGE.max, x + mv[0])),
            Math.max(MAP_Y_RANGE.min, Math.min(MAP_Y_RANGE.max, y + mv[1]))
          );
        }}
      >
        {LEVELS.filter((l) => l.level !== stageNumber).map((l) => (
          <span
            key={l.level}
            title={`Stage ${l.level}: ${l.name}`}
            className={`pointer-events-none absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#1A1240] text-[9px] font-black ${
              l.level > BUILTIN_STAGE_COUNT ? 'bg-[#FF9F43] text-[#1A1240]' : 'bg-[#3DDC97] text-[#1A1240]'
            }`}
            style={toPct(l.mapX, l.mapY)}
          >
            {l.level}
          </span>
        ))}
        <span
          className="pointer-events-none absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-[#1A1240] bg-[#FFC93C] text-xs font-black text-[#1A1240] shadow-[0_3px_0_#1A1240]"
          style={toPct(x, y)}
        >
          {stageNumber}
        </span>
      </div>
      <p className="mt-1.5 text-xs font-bold text-white/70">
        👆 Klik laut untuk pindah titik kuning. 🟢 = stage bawaan, 🟠 = stage buatanmu.
      </p>
    </div>
  );
};

const NumberSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  color: string;
  onChange: (n: number) => void;
}> = ({ label, value, min, max, step = 1, color, onChange }) => (
  <label className="block">
    <span className="mb-1 flex items-center justify-between text-sm font-extrabold text-white">
      <span>{label}</span>
      <span className="rounded-full border-2 border-[#1A1240] bg-[#FFC93C] px-2.5 text-xs font-black text-[#1A1240]">
        {value}
      </span>
    </span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="kid-range w-full"
      style={
        {
          '--range-color': color,
          '--range-fill': `${((value - min) / (max - min)) * 100}%`,
        } as React.CSSProperties
      }
    />
  </label>
);

const ColorRow: React.FC<{
  label: string;
  value: string;
  swatches: string[];
  onChange: (hex: string) => void;
}> = ({ label, value, swatches, onChange }) => (
  <div>
    <span className={LABEL_CLASS}>{label}</span>
    <div className="flex flex-wrap items-center gap-2">
      {swatches.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={`Pilih warna ${c}`}
          onClick={() => onChange(c)}
          className={`h-9 w-9 rounded-full border-[3px] border-[#1A1240] transition ${
            value.toUpperCase() === c.toUpperCase() ? 'scale-110 ring-4 ring-[#FFC93C]' : 'hover:scale-105'
          }`}
          style={{ backgroundColor: c }}
        />
      ))}
      <label className="relative flex h-9 cursor-pointer items-center gap-1 rounded-full border-[3px] border-[#1A1240] bg-[#2A1373] px-2 text-xs font-extrabold text-white">
        🎨 Lain
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */

export const KontenTambahanTab: React.FC<KontenTambahanTabProps> = ({ onPushToast, onAuthExpired, onLaunchStage }) => {
  const [subTab, setSubTab] = useState<SubTab>('stage');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stages, setStages] = useState<CustomStageDef[]>([]);
  const [characters, setCharacters] = useState<CustomCharacterDef[]>([]);
  const [editStage, setEditStage] = useState<{ index: number; data: CustomStageDef } | null>(null);
  const [editChar, setEditChar] = useState<{ index: number; data: CustomCharacterDef } | null>(null);
  const [newTemplate, setNewTemplate] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState<null | { kind: 'stage' | 'karakter'; index: number; name: string }>(
    null
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/konten-tambahan', { cache: 'no-store' });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { stages: CustomStageDef[]; characters: CustomCharacterDef[] };
      setStages(json.stages ?? []);
      setCharacters(json.characters ?? []);
    } catch {
      onPushToast({ tone: 'err', text: 'Gagal memuat data. Coba muat ulang.' });
    } finally {
      setLoading(false);
    }
  }, [onAuthExpired, onPushToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (
    nextStages: CustomStageDef[],
    nextChars: CustomCharacterDef[],
    okText: string
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/konten-tambahan', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stages: nextStages, characters: nextChars }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return false;
      }
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        stages?: CustomStageDef[];
        characters?: CustomCharacterDef[];
      };
      if (!res.ok) {
        onPushToast({ tone: 'err', text: json.error ?? 'Gagal menyimpan.' });
        return false;
      }
      const savedStages = json.stages ?? nextStages;
      const savedChars = json.characters ?? nextChars;
      setStages(savedStages);
      setCharacters(savedChars);
      // Langsung pasang ke game supaya bisa dicoba tanpa muat ulang.
      applyKontenTambahan({ stages: savedStages, characters: savedChars });
      onPushToast({ tone: 'ok', text: okText });
      return true;
    } catch {
      onPushToast({ tone: 'err', text: 'Server tidak menjawab. Coba lagi.' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  /* ---------- Stage ---------- */

  const stageCheck = useMemo(
    () => (editStage ? validateCustomStage(editStage.data, editStage.index) : null),
    [editStage]
  );
  const patchStage = (patch: Partial<CustomStageDef>) =>
    setEditStage((prev) => (prev ? { ...prev, data: { ...prev.data, ...patch } } : prev));

  const saveStage = async () => {
    if (!editStage || !stageCheck?.ok) return;
    const next = [...stages];
    next[editStage.index] = stageCheck.data;
    const ok = await save(next, characters, `Stage ${customStageNumber(editStage.index)} tersimpan! 🎉`);
    if (ok) setEditStage(null);
  };

  /* ---------- Karakter ---------- */

  const charCheck = useMemo(
    () => (editChar ? validateCustomCharacter(editChar.data, editChar.index) : null),
    [editChar]
  );
  const patchChar = (patch: Partial<CustomCharacterDef>) =>
    setEditChar((prev) => {
      if (!prev) return prev;
      const data = { ...prev.data, ...patch };
      if (patch.bodyStyle) {
        const allowed = modelsFor(patch.bodyStyle);
        if (!allowed.includes(data.kenneyModel)) data.kenneyModel = allowed[0];
        if (patch.bodyStyle === 'hijab' && !HIJAB_SWATCHES.includes(data.hairColor)) data.hairColor = HIJAB_SWATCHES[0];
        if (patch.bodyStyle !== 'hijab' && prev.data.bodyStyle === 'hijab') data.hairColor = HAIR_SWATCHES[0];
      }
      return { ...prev, data };
    });

  const saveChar = async () => {
    if (!editChar || !charCheck?.ok) return;
    const next = [...characters];
    next[editChar.index] = charCheck.data;
    const ok = await save(stages, next, `${charCheck.data.name} tersimpan! 🎉`);
    if (ok) setEditChar(null);
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    if (confirmDelete.kind === 'stage') {
      const next = stages.slice(0, confirmDelete.index);
      await save(next, characters, 'Stage dihapus.');
    } else {
      const next = characters.filter((_, i) => i !== confirmDelete.index);
      await save(stages, next, 'Karakter dihapus.');
    }
    setConfirmDelete(null);
  };

  /* ---------- Render ---------- */

  const subTabs: Array<{ id: SubTab; label: string; count: number }> = [
    { id: 'stage', label: '🗺️ Stage Baru', count: stages.length },
    { id: 'karakter', label: '🧒 Karakter Baru', count: characters.length },
  ];

  const renderStageList = () => (
    <div className="space-y-4">
      <AdminCard accent="gold" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#FFC93C]">🗺️ Stage Buatanmu</h2>
            <p className="text-sm font-semibold text-white/75">
              Stage baru muncul di peta setelah Stage {BUILTIN_STAGE_COUNT}.
            </p>
          </div>
          <AdminStatusLabel tone="gold">
            {stages.length}/{MAX_CUSTOM_STAGES} stage
          </AdminStatusLabel>
        </div>
        <div className="flex flex-wrap items-end gap-3 rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] p-3">
          <label className="min-w-[220px] flex-1">
            <span className={LABEL_CLASS}>🏝️ Pulau contoh (pemandangan, budaya & cerita)</span>
            <select
              className={ADMIN_SELECT_CLASS}
              value={newTemplate}
              onChange={(e) => setNewTemplate(Number(e.target.value))}
            >
              {LEVELS.slice(0, BUILTIN_STAGE_COUNT).map((l) => (
                <option key={l.level} value={l.level}>
                  {l.level}. {l.name}
                </option>
              ))}
            </select>
          </label>
          <AdminButton
            variant="primary"
            disabled={stages.length >= MAX_CUSTOM_STAGES || saving}
            disabledReason={`Maksimal ${MAX_CUSTOM_STAGES} stage`}
            onClick={() => setEditStage({ index: stages.length, data: newStageFrom(newTemplate) })}
          >
            <Plus className="h-4 w-4" /> Tambah Stage
          </AdminButton>
        </div>
      </AdminCard>

      {stages.length === 0 ? (
        <AdminCard className="text-center">
          <div className="text-5xl" aria-hidden="true">🏝️</div>
          <p className="mt-2 font-display text-lg font-bold">Belum ada stage baru</p>
          <p className="text-sm font-semibold text-white/70">Pilih pulau contoh, lalu tekan “Tambah Stage”.</p>
        </AdminCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stages.map((s, i) => {
            const num = customStageNumber(i);
            const isLast = i === stages.length - 1;
            return (
              <AdminCard key={s.id} className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-[#1A1240] bg-[#FF9F43] font-display text-lg font-bold text-[#1A1240] shadow-[0_3px_0_#1A1240]">
                    {num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-bold text-white">{s.name}</h3>
                    <p className="truncate text-sm font-semibold text-white/70">📍 {s.provinceLabel}</p>
                    <p className="truncate text-sm font-bold text-[#FFC93C]">👹 {s.bossName}</p>
                  </div>
                </div>
                <p className="text-xs font-bold text-white/60">
                  🏝️ Contoh: Stage {s.templateStage} · {LEVELS[s.templateStage - 1]?.name}
                </p>
                <div className="mt-auto grid grid-cols-3 gap-2">
                  <AdminButton variant="secondary" className="px-2" onClick={() => setEditStage({ index: i, data: { ...s } })}>
                    ✏️ Ubah
                  </AdminButton>
                  <AdminButton variant="primary" className="px-2" onClick={() => onLaunchStage(num, 'explore')}>
                    ▶️ Main
                  </AdminButton>
                  <AdminButton variant="danger" className="px-2" onClick={() => onLaunchStage(num, 'boss')}>
                    👹 Bos
                  </AdminButton>
                </div>
                {isLast && (
                  <AdminButton
                    variant="ghost"
                    className="text-[#FF8FAF]"
                    onClick={() => setConfirmDelete({ kind: 'stage', index: i, name: `Stage ${num} · ${s.name}` })}
                  >
                    <Trash2 className="h-4 w-4" /> Hapus stage ini
                  </AdminButton>
                )}
              </AdminCard>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderStageEditor = () => {
    if (!editStage) return null;
    const d = editStage.data;
    const num = customStageNumber(editStage.index);
    const isNew = editStage.index >= stages.length;
    return (
      <div className="space-y-4">
        <AdminCard accent="gold" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 -rotate-6 items-center justify-center rounded-2xl border-[3px] border-[#1A1240] bg-[#FF9F43] font-display text-2xl font-bold text-[#1A1240] shadow-[0_4px_0_#1A1240]">
              {num}
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#FFC93C]">{isNew ? '✨ Stage Baru' : '✏️ Ubah Stage'}</h2>
              <p className="text-sm font-semibold text-white/75">
                Isi semua kotak, lalu tekan Simpan.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <AdminButton variant="secondary" onClick={() => setEditStage(null)}>
              <Undo2 className="h-4 w-4" /> Batal
            </AdminButton>
            <AdminButton
              variant="primary"
              disabled={!stageCheck?.ok || saving}
              disabledReason={stageCheck && !stageCheck.ok ? stageCheck.error : undefined}
              onClick={() => void saveStage()}
            >
              <Save className="h-4 w-4" /> {saving ? 'Menyimpan...' : 'Simpan'}
            </AdminButton>
          </div>
        </AdminCard>

        {stageCheck && !stageCheck.ok && (
          <div className="rounded-2xl border-[3px] border-[#1A1240] bg-[#FF9F43] px-4 py-2.5 text-sm font-extrabold text-[#1A1240] shadow-[0_3px_0_#1A1240]">
            ✋ {stageCheck.error.replace(/^Stage \d+: /, '')}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <AdminCard className="space-y-3">
            <h3 className="font-display text-lg font-bold">📍 Tempat</h3>
            <label className="block">
              <span className={LABEL_CLASS}>Nama stage</span>
              <input
                className={ADMIN_INPUT_CLASS}
                value={d.name}
                maxLength={60}
                placeholder="mis. Pulau Belitung"
                onChange={(e) => patchStage({ name: e.target.value })}
              />
            </label>
            <label className="block">
              <span className={LABEL_CLASS}>Daerah & suku</span>
              <input
                className={ADMIN_INPUT_CLASS}
                value={d.provinceLabel}
                maxLength={60}
                placeholder="mis. Bangka Belitung · Suku Melayu"
                onChange={(e) => patchStage({ provinceLabel: e.target.value })}
              />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={LABEL_CLASS}>Wilayah</span>
                <select
                  className={ADMIN_SELECT_CLASS}
                  value={d.regionId}
                  onChange={(e) => patchStage({ regionId: e.target.value as IndonesiaRegionId })}
                >
                  {CUSTOM_REGION_IDS.map((r) => (
                    <option key={r} value={r}>
                      {REGION_LABEL[r]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={LABEL_CLASS}>Pulau contoh</span>
                <select
                  className={ADMIN_SELECT_CLASS}
                  value={d.templateStage}
                  onChange={(e) => patchStage({ templateStage: Number(e.target.value) })}
                >
                  {LEVELS.slice(0, BUILTIN_STAGE_COUNT).map((l) => (
                    <option key={l.level} value={l.level}>
                      {l.level}. {l.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="rounded-2xl bg-[#2A1373] px-3 py-2 text-xs font-bold text-white/75">
              💡 Pemandangan pulau, budaya, cerita, suara pemandu & soal budaya ikut pulau contoh.
            </p>
            <div>
              <span className={LABEL_CLASS}>Titik di peta</span>
              <MapPicker x={d.mapX} y={d.mapY} stageNumber={num} onPick={(mapX, mapY) => patchStage({ mapX, mapY })} />
            </div>
          </AdminCard>

          <AdminCard className="space-y-3">
            <h3 className="font-display text-lg font-bold">👹 Bos</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={LABEL_CLASS}>Nama bos</span>
                <input
                  className={ADMIN_INPUT_CLASS}
                  value={d.bossName}
                  maxLength={40}
                  placeholder="mis. Raja Timah"
                  onChange={(e) => patchStage({ bossName: e.target.value })}
                />
              </label>
              <label className="block">
                <span className={LABEL_CLASS}>Gelar bos</span>
                <input
                  className={ADMIN_INPUT_CLASS}
                  value={d.bossTitle}
                  maxLength={50}
                  placeholder="mis. Penjaga Tambang Tua"
                  onChange={(e) => patchStage({ bossTitle: e.target.value })}
                />
              </label>
            </div>
            <label className="block">
              <span className={LABEL_CLASS}>Bentuk bos</span>
              <select
                className={ADMIN_SELECT_CLASS}
                value={d.bossArchetype}
                onChange={(e) => patchStage({ bossArchetype: e.target.value as BossArchetype })}
              >
                {CUSTOM_BOSS_ARCHETYPES.map((a) => (
                  <option key={a} value={a}>
                    {BOSS_LABEL[a]}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] p-2 text-sm font-extrabold">
                <input
                  type="color"
                  value={d.bossPrimaryColor}
                  onChange={(e) => patchStage({ bossPrimaryColor: e.target.value.toUpperCase() })}
                  className="h-9 w-9 cursor-pointer rounded-full border-2 border-[#1A1240] bg-transparent"
                />
                Warna utama
              </label>
              <label className="flex items-center gap-2 rounded-2xl border-[3px] border-[#1A1240] bg-[#2A1373] p-2 text-sm font-extrabold">
                <input
                  type="color"
                  value={d.bossAccentColor}
                  onChange={(e) => patchStage({ bossAccentColor: e.target.value.toUpperCase() })}
                  className="h-9 w-9 cursor-pointer rounded-full border-2 border-[#1A1240] bg-transparent"
                />
                Warna hiasan
              </label>
            </div>
            <NumberSlider label="❤️ Nyawa bos" value={d.bossHp} min={60} max={600} step={5} color="#E0245A" onChange={(bossHp) => patchStage({ bossHp })} />
            <NumberSlider label="⚔️ Serangan bos" value={d.bossAttack} min={5} max={60} color="#FF9F43" onChange={(bossAttack) => patchStage({ bossAttack })} />
            <label className="block">
              <span className={LABEL_CLASS}>💬 Kata bos saat mulai</span>
              <textarea
                className={`${ADMIN_TEXTAREA_CLASS} min-h-[64px]`}
                value={d.bossQuoteStart}
                maxLength={160}
                onChange={(e) => patchStage({ bossQuoteStart: e.target.value })}
              />
            </label>
            <label className="block">
              <span className={LABEL_CLASS}>😵 Kata bos saat kalah</span>
              <textarea
                className={`${ADMIN_TEXTAREA_CLASS} min-h-[64px]`}
                value={d.bossQuoteDefeat}
                maxLength={160}
                onChange={(e) => patchStage({ bossQuoteDefeat: e.target.value })}
              />
            </label>
          </AdminCard>

          <AdminCard className="space-y-3">
            <h3 className="font-display text-lg font-bold">🧑‍🏫 Pemandu</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={LABEL_CLASS}>Nama pemandu</span>
                <input
                  className={ADMIN_INPUT_CLASS}
                  value={d.npcName}
                  maxLength={40}
                  placeholder="mis. Pak Ikal"
                  onChange={(e) => patchStage({ npcName: e.target.value })}
                />
              </label>
              <label className="block">
                <span className={LABEL_CLASS}>Peran</span>
                <input
                  className={ADMIN_INPUT_CLASS}
                  value={d.npcRole}
                  maxLength={50}
                  onChange={(e) => patchStage({ npcRole: e.target.value })}
                />
              </label>
            </div>
          </AdminCard>

          <AdminCard className="space-y-3">
            <h3 className="font-display text-lg font-bold">🎁 Hadiah & Tingkat</h3>
            <NumberSlider label="🪙 Koin" value={d.rewardCoins} min={0} max={1000} step={5} color="#FFC93C" onChange={(rewardCoins) => patchStage({ rewardCoins })} />
            <NumberSlider label="⭐ XP" value={d.rewardXp} min={0} max={2000} step={10} color="#3DDC97" onChange={(rewardXp) => patchStage({ rewardXp })} />
            <div>
              <span className={LABEL_CLASS}>Tingkat sulit soal</span>
              <div className="flex flex-wrap gap-2">
                {([1, 2, 3, 4] as const).map((n) => (
                  <button key={n} type="button" className={chip(d.difficulty === n)} onClick={() => patchStage({ difficulty: n })}>
                    {'🔥'.repeat(n)}
                  </button>
                ))}
              </div>
            </div>
          </AdminCard>
        </div>
      </div>
    );
  };

  const renderCharList = () => (
    <div className="space-y-4">
      <AdminCard accent="gold" className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#FFC93C]">🧒 Karakter Buatanmu</h2>
          <p className="text-sm font-semibold text-white/75">Muncul di layar pilih karakter siswa.</p>
        </div>
        <div className="flex items-center gap-3">
          <AdminStatusLabel tone="gold">
            {characters.length}/{MAX_CUSTOM_CHARACTERS}
          </AdminStatusLabel>
          <AdminButton
            variant="primary"
            disabled={characters.length >= MAX_CUSTOM_CHARACTERS || saving}
            disabledReason={`Maksimal ${MAX_CUSTOM_CHARACTERS} karakter`}
            onClick={() => setEditChar({ index: characters.length, data: newCharacter() })}
          >
            <Plus className="h-4 w-4" /> Tambah Karakter
          </AdminButton>
        </div>
      </AdminCard>

      {characters.length === 0 ? (
        <AdminCard className="text-center">
          <div className="text-5xl" aria-hidden="true">🧒</div>
          <p className="mt-2 font-display text-lg font-bold">Belum ada karakter baru</p>
          <p className="text-sm font-semibold text-white/70">Tekan “Tambah Karakter” untuk mulai.</p>
        </AdminCard>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {characters.map((c, i) => (
            <AdminCard key={c.id} className="flex flex-col items-center gap-2 text-center">
              <div
                className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-[3px] border-[#1A1240] shadow-[0_4px_0_#1A1240]"
                style={{ backgroundColor: c.accent }}
              >
                <StudentAvatar
                  tier={c.tier}
                  size={110}
                  customization={{
                    ...DEFAULT_CUSTOMIZATION,
                    bodyStyle: c.bodyStyle,
                    skinTone: c.skinTone,
                    hairColor: c.hairColor,
                    accessory: c.accessory,
                  }}
                />
              </div>
              <h3 className="font-display text-lg font-bold">{c.name}</h3>
              <div className="flex flex-wrap justify-center gap-1">
                <AdminStatusLabel tone={c.tier === 'SD' ? 'danger' : 'neutral'}>{c.tier}</AdminStatusLabel>
                <AdminStatusLabel>{BODY_LABEL[c.bodyStyle]}</AdminStatusLabel>
              </div>
              <p className="line-clamp-2 text-xs font-semibold text-white/70">📍 {c.origin}</p>
              <div className="mt-auto grid w-full grid-cols-2 gap-2">
                <AdminButton variant="secondary" className="px-2" onClick={() => setEditChar({ index: i, data: { ...c } })}>
                  ✏️
                </AdminButton>
                <AdminButton
                  variant="danger"
                  className="px-2"
                  aria-label={`Hapus ${c.name}`}
                  onClick={() => setConfirmDelete({ kind: 'karakter', index: i, name: c.name })}
                >
                  <Trash2 className="h-4 w-4" />
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </div>
  );

  const renderCharEditor = () => {
    if (!editChar) return null;
    const d = editChar.data;
    const isNew = editChar.index >= characters.length;
    return (
      <div className="space-y-4">
        <AdminCard accent="gold" className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#FFC93C]">{isNew ? '✨ Karakter Baru' : '✏️ Ubah Karakter'}</h2>
            <p className="text-sm font-semibold text-white/75">Pilih tampilan, isi nama, lalu Simpan.</p>
          </div>
          <div className="flex gap-2">
            <AdminButton variant="secondary" onClick={() => setEditChar(null)}>
              <Undo2 className="h-4 w-4" /> Batal
            </AdminButton>
            <AdminButton
              variant="primary"
              disabled={!charCheck?.ok || saving}
              disabledReason={charCheck && !charCheck.ok ? charCheck.error : undefined}
              onClick={() => void saveChar()}
            >
              <Save className="h-4 w-4" /> {saving ? 'Menyimpan...' : 'Simpan'}
            </AdminButton>
          </div>
        </AdminCard>

        {charCheck && !charCheck.ok && (
          <div className="rounded-2xl border-[3px] border-[#1A1240] bg-[#FF9F43] px-4 py-2.5 text-sm font-extrabold text-[#1A1240] shadow-[0_3px_0_#1A1240]">
            ✋ {charCheck.error.replace(/^Karakter \d+: /, '')}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
          <AdminCard className="flex flex-col items-center gap-3 self-start text-center lg:sticky lg:top-24">
            <div
              className="flex h-48 w-48 items-center justify-center overflow-hidden rounded-[32px] border-4 border-[#1A1240] shadow-[0_6px_0_#1A1240]"
              style={{ backgroundColor: d.accent }}
            >
              <StudentAvatar
                tier={d.tier}
                size={190}
                pose="happy"
                customization={{
                  ...DEFAULT_CUSTOMIZATION,
                  bodyStyle: d.bodyStyle,
                  skinTone: d.skinTone,
                  hairColor: d.hairColor,
                  accessory: d.accessory,
                }}
              />
            </div>
            <div>
              <div className="font-display text-xl font-bold">{d.name || 'Nama?'}</div>
              <div className="text-sm font-semibold text-white/75">{d.tagline || 'Kalimat pendek...'}</div>
            </div>
          </AdminCard>

          <div className="space-y-4">
            <AdminCard className="space-y-3">
              <h3 className="font-display text-lg font-bold">🪪 Kenalan</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className={LABEL_CLASS}>Nama</span>
                  <input className={ADMIN_INPUT_CLASS} value={d.name} maxLength={20} placeholder="mis. Putu" onChange={(e) => patchChar({ name: e.target.value })} />
                </label>
                <label className="block">
                  <span className={LABEL_CLASS}>Asal daerah</span>
                  <input className={ADMIN_INPUT_CLASS} value={d.origin} maxLength={40} placeholder="mis. Bangka Belitung" onChange={(e) => patchChar({ origin: e.target.value })} />
                </label>
              </div>
              <label className="block">
                <span className={LABEL_CLASS}>Kalimat pendek</span>
                <input className={ADMIN_INPUT_CLASS} value={d.tagline} maxLength={50} placeholder="mis. Jago main gasing" onChange={(e) => patchChar({ tagline: e.target.value })} />
              </label>
            </AdminCard>

            <AdminCard className="space-y-3">
              <h3 className="font-display text-lg font-bold">👕 Seragam & Badan</h3>
              <div>
                <span className={LABEL_CLASS}>Jenjang</span>
                <div className="flex gap-2">
                  {(['SD', 'SMP'] as SchoolTier[]).map((t) => (
                    <button key={t} type="button" className={chip(d.tier === t)} onClick={() => patchChar({ tier: t })}>
                      {t === 'SD' ? '🔴 SD' : '🔵 SMP'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className={LABEL_CLASS}>Jenis</span>
                <div className="flex flex-wrap gap-2">
                  {(['putra', 'putri', 'hijab'] as BodyStyle[]).map((b) => (
                    <button key={b} type="button" className={chip(d.bodyStyle === b)} onClick={() => patchChar({ bodyStyle: b })}>
                      {BODY_LABEL[b]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className={LABEL_CLASS}>Bentuk badan 3D</span>
                <div className="flex flex-wrap gap-2">
                  {modelsFor(d.bodyStyle).map((m, i) => (
                    <button key={m} type="button" className={chip(d.kenneyModel === m)} onClick={() => patchChar({ kenneyModel: m })}>
                      Model {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            </AdminCard>

            <AdminCard className="space-y-4">
              <h3 className="font-display text-lg font-bold">🎨 Warna & Aksesori</h3>
              <ColorRow label="Kulit" value={d.skinTone} swatches={SKIN_SWATCHES} onChange={(skinTone) => patchChar({ skinTone })} />
              <ColorRow
                label={d.bodyStyle === 'hijab' ? 'Kerudung' : 'Rambut'}
                value={d.hairColor}
                swatches={d.bodyStyle === 'hijab' ? HIJAB_SWATCHES : HAIR_SWATCHES}
                onChange={(hairColor) => patchChar({ hairColor })}
              />
              <ColorRow label="Warna kartu" value={d.accent} swatches={ACCENT_SWATCHES} onChange={(accent) => patchChar({ accent })} />
              <div>
                <span className={LABEL_CLASS}>Aksesori</span>
                <div className="flex flex-wrap gap-2">
                  {CUSTOM_ACCESSORIES.map((a) => (
                    <button key={a} type="button" className={chip(d.accessory === a)} onClick={() => patchChar({ accessory: a })}>
                      {ACCESSORY_LABEL[a]}
                    </button>
                  ))}
                </div>
              </div>
            </AdminCard>
          </div>
        </div>
      </div>
    );
  };

  return (
    <main className="mx-auto max-w-[1440px] space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap gap-2">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={chip(subTab === t.id)}
            onClick={() => {
              setSubTab(t.id);
              setEditStage(null);
              setEditChar(null);
            }}
          >
            {t.label}{' '}
            <span className="ml-1 rounded-full bg-[#1A1240] px-2 text-xs text-white">{t.count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <AdminCard className="text-center font-display text-lg font-bold">⏳ Memuat...</AdminCard>
      ) : subTab === 'stage' ? (
        editStage ? renderStageEditor() : renderStageList()
      ) : editChar ? (
        renderCharEditor()
      ) : (
        renderCharList()
      )}

      <AdminConfirmDialog
        open={confirmDelete !== null}
        title={confirmDelete?.kind === 'stage' ? 'Hapus stage?' : 'Hapus karakter?'}
        description={
          confirmDelete?.kind === 'stage'
            ? `${confirmDelete.name} hilang dari peta. Progres siswa di stage ini tidak dipakai lagi.`
            : `${confirmDelete?.name ?? ''} hilang dari pilihan. Siswa yang memakainya kembali ke karakter bawaan.`
        }
        confirmLabel="Hapus"
        confirmVariant="danger"
        busy={saving}
        onConfirm={() => void doDelete()}
        onCancel={() => setConfirmDelete(null)}
      />
    </main>
  );
};
