import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Pencil, Plus, Save, Trash2, Undo2 } from 'lucide-react';
import {
  MAX_SPONSORS,
  MAX_SPONSOR_STAGE_NUMBER,
  SPONSOR_JENIS_LABEL,
  SPONSOR_SLOTS,
  newSponsorId,
  sponsorLogoUrl,
  type SponsorDef,
  type SponsorJenis,
} from '../data/sponsor';
import { applySponsorData } from '../utils/sponsorRuntime';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminButton,
  AdminCard,
  AdminConfirmDialog,
  AdminStatusLabel,
} from './AdminUi';
import type { AdminToastInput } from './AdminDashboard';

interface SponsorTabProps {
  onPushToast: (toast: AdminToastInput) => void;
  onAuthExpired: () => void;
}

const LOGO_MAX_SIDE = 640;

function blankSponsor(): SponsorDef {
  return {
    id: newSponsorId(),
    nama: '',
    slogan: '',
    aktif: true,
    jenis: 'warung',
    warna: '#1E88E5',
    logo: '',
    slot: 0,
    stages: [],
  };
}

/** "1-3, 7" -> [1,2,3,7]. Mengembalikan null bila ada bagian yang tidak bisa dibaca. */
function parseStageList(text: string): number[] | null {
  const out = new Set<number>();
  const parts = text
    .split(/[,\s]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  for (const part of parts) {
    const range = /^(\d+)-(\d+)$/.exec(part);
    if (range) {
      const a = Number(range[1]);
      const b = Number(range[2]);
      if (a < 1 || b > MAX_SPONSOR_STAGE_NUMBER || a > b) return null;
      for (let n = a; n <= b; n++) out.add(n);
    } else if (/^\d+$/.test(part)) {
      const n = Number(part);
      if (n < 1 || n > MAX_SPONSOR_STAGE_NUMBER) return null;
      out.add(n);
    } else {
      return null;
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

function formatStageList(stages: number[]): string {
  if (stages.length === 0) return '';
  const parts: string[] = [];
  let start = stages[0];
  let prev = stages[0];
  for (let i = 1; i <= stages.length; i++) {
    const n = stages[i];
    if (n === prev + 1) {
      prev = n;
      continue;
    }
    parts.push(start === prev ? `${start}` : `${start}-${prev}`);
    start = n;
    prev = n;
  }
  return parts.join(', ');
}

/** Perkecil gambar di browser supaya unggahan ringan. PNG tetap PNG (jaga transparansi). */
function shrinkImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, LOGO_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Browser tidak bisa mengolah gambar.'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(file.type === 'image/jpeg' ? canvas.toDataURL('image/jpeg', 0.9) : canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('File bukan gambar yang bisa dibaca.'));
    };
    img.src = url;
  });
}

/** Pratinjau papan iklan, mirip yang tampil di peta 3D. */
const SignPreview: React.FC<{ def: SponsorDef }> = ({ def }) => {
  const logo = sponsorLogoUrl(def.logo);
  return (
    <div className="aspect-[2/1] w-full overflow-hidden rounded-xl p-[4%]" style={{ backgroundColor: def.warna }}>
      <div className="flex h-full flex-col overflow-hidden rounded-md bg-white">
        <div className="flex min-h-0 flex-1 items-center justify-center p-2">
          {logo ? (
            <img src={logo} alt={`Logo ${def.nama}`} className="max-h-full max-w-full object-contain" />
          ) : (
            <span className="truncate px-2 text-xl font-black" style={{ color: def.warna }}>
              {def.nama || 'Nama Merek'}
            </span>
          )}
        </div>
        {def.slogan ? (
          <div
            className="truncate px-2 py-1 text-center text-xs font-extrabold text-white"
            style={{ backgroundColor: def.warna }}
          >
            {def.slogan}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const SponsorTab: React.FC<SponsorTabProps> = ({ onPushToast, onAuthExpired }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState<SponsorDef[]>([]);
  const [list, setList] = useState<SponsorDef[]>([]);
  const [edit, setEdit] = useState<{ index: number; data: SponsorDef; stageText: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const dirty = JSON.stringify(saved) !== JSON.stringify(list);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/sponsor', { cache: 'no-store' });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { sponsors?: SponsorDef[] };
      setSaved(json.sponsors ?? []);
      setList(json.sponsors ?? []);
    } catch {
      onPushToast({ tone: 'err', text: 'Gagal memuat sponsor. Coba muat ulang.' });
    } finally {
      setLoading(false);
    }
  }, [onAuthExpired, onPushToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const saveAll = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/sponsor', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sponsors: list }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const json = (await res.json().catch(() => ({}))) as { error?: string; sponsors?: SponsorDef[] };
      if (!res.ok) {
        onPushToast({ tone: 'err', text: json.error ?? 'Gagal menyimpan sponsor.' });
        return;
      }
      const next = json.sponsors ?? list;
      setSaved(next);
      setList(next);
      // Langsung terpasang di game admin (Uji Main) tanpa muat ulang.
      applySponsorData({ sponsors: next });
      onPushToast({ tone: 'ok', text: 'Sponsor tersimpan. Tampil di peta saat stage dibuka.' });
    } catch {
      onPushToast({ tone: 'err', text: 'Server tidak menjawab. Coba lagi.' });
    } finally {
      setSaving(false);
    }
  };

  const uploadLogo = async (file: File) => {
    if (!edit) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      onPushToast({ tone: 'err', text: 'Pilih gambar PNG, JPG, atau WebP.' });
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await shrinkImageFile(file);
      const res = await fetch('/api/admin/sponsor-logo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const json = (await res.json().catch(() => ({}))) as { error?: string; file?: string };
      if (!res.ok || !json.file) {
        onPushToast({ tone: 'err', text: json.error ?? 'Gagal mengunggah logo.' });
        return;
      }
      const uploaded = json.file;
      setEdit((cur) => (cur ? { ...cur, data: { ...cur.data, logo: uploaded } } : cur));
    } catch (err) {
      onPushToast({ tone: 'err', text: err instanceof Error ? err.message : 'Gagal mengunggah logo.' });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const applyEdit = () => {
    if (!edit) return;
    const nama = edit.data.nama.trim();
    if (!nama) {
      onPushToast({ tone: 'err', text: 'Nama merek wajib diisi.' });
      return;
    }
    const stages = parseStageList(edit.stageText);
    if (stages === null) {
      onPushToast({ tone: 'err', text: `Daftar stage tidak terbaca. Contoh: 1-5, 8 (maks ${MAX_SPONSOR_STAGE_NUMBER}).` });
      return;
    }
    const data: SponsorDef = { ...edit.data, nama, slogan: edit.data.slogan.trim(), stages };
    setList((cur) => {
      const next = [...cur];
      if (edit.index < 0) next.push(data);
      else next[edit.index] = data;
      return next;
    });
    setEdit(null);
  };

  const patch = (p: Partial<SponsorDef>) => setEdit((cur) => (cur ? { ...cur, data: { ...cur.data, ...p } } : cur));

  if (loading) {
    return <p className="p-6 text-sm font-bold text-white/70">Memuat sponsor…</p>;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-3 sm:p-5">
      <AdminCard accent="gold">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-white">Sponsor & Iklan di Peta</h2>
            <p className="text-sm font-semibold text-white/70">
              Pasang warung atau baliho bermerek (logo + slogan) di pulau jelajah. Maks {MAX_SPONSORS} sponsor.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {dirty ? <AdminStatusLabel tone="warning">Belum disimpan</AdminStatusLabel> : null}
            <AdminButton
              variant="ghost"
              disabled={!dirty || saving}
              disabledReason="Tidak ada perubahan"
              onClick={() => setList(saved)}
            >
              <Undo2 className="h-4 w-4" /> Batalkan
            </AdminButton>
            <AdminButton
              variant="primary"
              disabled={!dirty || saving || edit !== null}
              disabledReason={edit ? 'Selesaikan form dulu' : 'Tidak ada perubahan'}
              onClick={() => void saveAll()}
            >
              <Save className="h-4 w-4" /> {saving ? 'Menyimpan…' : 'Simpan & Terapkan'}
            </AdminButton>
          </div>
        </div>
      </AdminCard>

      {edit ? (
        <AdminCard>
          <h3 className="mb-3 text-base font-black text-white">{edit.index < 0 ? 'Sponsor Baru' : `Ubah: ${edit.data.nama}`}</h3>
          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-extrabold text-white/80">
                Nama merek *
                <input
                  className={ADMIN_INPUT_CLASS}
                  maxLength={40}
                  value={edit.data.nama}
                  placeholder="mis. Le Minerale"
                  onChange={(e) => patch({ nama: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-extrabold text-white/80">
                Slogan (boleh kosong)
                <input
                  className={ADMIN_INPUT_CLASS}
                  maxLength={60}
                  value={edit.data.slogan}
                  placeholder="mis. Ada manis-manisnya"
                  onChange={(e) => patch({ slogan: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-extrabold text-white/80">
                Bentuk
                <select
                  className={ADMIN_SELECT_CLASS}
                  value={edit.data.jenis}
                  onChange={(e) => patch({ jenis: e.target.value as SponsorJenis })}
                >
                  {(Object.keys(SPONSOR_JENIS_LABEL) as SponsorJenis[]).map((j) => (
                    <option key={j} value={j}>
                      {SPONSOR_JENIS_LABEL[j]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-extrabold text-white/80">
                Lokasi di pulau
                <select
                  className={ADMIN_SELECT_CLASS}
                  value={edit.data.slot}
                  onChange={(e) => patch({ slot: Number(e.target.value) })}
                >
                  {SPONSOR_SLOTS.map((s, i) => (
                    <option key={s.label} value={i}>
                      {i + 1}. {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-extrabold text-white/80">
                Warna merek
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="h-11 w-14 cursor-pointer rounded-xl border-[3px] border-[#1A1240] bg-transparent"
                    value={edit.data.warna}
                    onChange={(e) => patch({ warna: e.target.value.toUpperCase() })}
                  />
                  <span className="font-mono text-sm text-white">{edit.data.warna}</span>
                </div>
              </label>
              <label className="flex flex-col gap-1 text-xs font-extrabold text-white/80">
                Tampil di stage (kosong = semua)
                <input
                  className={ADMIN_INPUT_CLASS}
                  value={edit.stageText}
                  placeholder="mis. 1-5, 8"
                  onChange={(e) => setEdit((cur) => (cur ? { ...cur, stageText: e.target.value } : cur))}
                />
              </label>
              <label className="flex items-center gap-2 text-sm font-extrabold text-white sm:col-span-2">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-amber-400"
                  checked={edit.data.aktif}
                  onChange={(e) => patch({ aktif: e.target.checked })}
                />
                Aktif (tampil ke siswa)
              </label>
              <p className="text-xs font-semibold text-white/60 sm:col-span-2">
                Kalau lokasi pilihan tertutup bangunan di pulau tertentu, sponsor otomatis digeser ke tanah kosong terdekat.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-extrabold text-white/80">Pratinjau papan</span>
              <SignPreview def={edit.data} />
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadLogo(f);
                }}
              />
              <div className="flex flex-wrap gap-2">
                <AdminButton disabled={uploading} onClick={() => fileRef.current?.click()}>
                  <ImagePlus className="h-4 w-4" /> {uploading ? 'Mengunggah…' : edit.data.logo ? 'Ganti logo' : 'Unggah logo'}
                </AdminButton>
                {edit.data.logo ? (
                  <AdminButton variant="ghost" onClick={() => patch({ logo: '' })}>
                    Hapus logo
                  </AdminButton>
                ) : null}
              </div>
              <p className="text-xs font-semibold text-white/60">PNG/JPG/WebP, maks 2 MB. PNG transparan paling bagus.</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <AdminButton variant="ghost" onClick={() => setEdit(null)}>
              Batal
            </AdminButton>
            <AdminButton variant="primary" disabled={uploading} onClick={applyEdit}>
              {edit.index < 0 ? 'Tambahkan ke daftar' : 'Terapkan ubahan'}
            </AdminButton>
          </div>
        </AdminCard>
      ) : (
        <div className="flex justify-start">
          <AdminButton
            variant="secondary"
            disabled={list.length >= MAX_SPONSORS}
            disabledReason={`Maksimal ${MAX_SPONSORS} sponsor`}
            onClick={() => setEdit({ index: -1, data: blankSponsor(), stageText: '' })}
          >
            <Plus className="h-4 w-4" /> Tambah sponsor
          </AdminButton>
        </div>
      )}

      {list.length === 0 ? (
        <AdminCard>
          <p className="text-sm font-semibold text-white/70">
            Belum ada sponsor. Klik "Tambah sponsor", isi nama, unggah logo, pilih lokasi, lalu Simpan.
          </p>
        </AdminCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <AdminCard key={s.id} className={s.aktif ? '' : 'opacity-60'}>
              <SignPreview def={s} />
              <div className="mt-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-base font-black text-white">{s.nama}</p>
                  <p className="text-xs font-semibold text-white/70">
                    {SPONSOR_JENIS_LABEL[s.jenis]} · {SPONSOR_SLOTS[s.slot]?.label}
                  </p>
                  <p className="text-xs font-semibold text-white/70">
                    Stage: {s.stages.length ? formatStageList(s.stages) : 'semua'} · {s.aktif ? 'Aktif' : 'Nonaktif'}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <AdminButton
                  disabled={edit !== null}
                  onClick={() => setEdit({ index: i, data: { ...s }, stageText: formatStageList(s.stages) })}
                >
                  <Pencil className="h-4 w-4" /> Ubah
                </AdminButton>
                <AdminButton
                  variant="ghost"
                  disabled={edit !== null}
                  onClick={() => setList((cur) => cur.map((x, j) => (j === i ? { ...x, aktif: !x.aktif } : x)))}
                >
                  {s.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                </AdminButton>
                <AdminButton variant="danger" disabled={edit !== null} onClick={() => setConfirmDelete(i)}>
                  <Trash2 className="h-4 w-4" />
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <AdminConfirmDialog
        open={confirmDelete !== null}
        title="Hapus sponsor?"
        description={`"${confirmDelete !== null ? list[confirmDelete]?.nama ?? '' : ''}" dihapus dari daftar. Klik Simpan & Terapkan supaya hilang dari peta.`}
        confirmLabel="Hapus"
        confirmVariant="danger"
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          const idx = confirmDelete;
          setConfirmDelete(null);
          if (idx !== null) setList((cur) => cur.filter((_, j) => j !== idx));
        }}
      />
    </div>
  );
};
