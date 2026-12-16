/**
 * Registry Terpusat "Data Perlu Dicek" (KHUSUS MODE ADMIN).
 *
 * Mengumpulkan seluruh item data budaya, pakaian adat, kuliner, rumah adat,
 * dan motif/dialog yang masih diberi tanda `catatanVerifikasi: 'PERLU_DICEK'`
 * dari sumber data game, agar Admin dapat meninjau semuanya di satu tempat
 * tanpa pernah menampilkannya di layar siswa.
 */
import { ALL_CULINARY_DISHES } from './culinaryBook';
import { STAGE_CULTURES } from './cultureIndonesia';
import { getAllLiveCultureScenes } from './cultureScenes';
import { getStageLandmarkSites } from './indonesiaLandmarks';
import { ALL_TRADITIONAL_ATTIRES } from './traditionalAttire';
import type { BodyStyle } from '../types/game';

export type PerluDicekKategori =
  | 'Adegan Budaya'
  | 'Dialog & Sapaan'
  | 'Motif & Ukiran'
  | 'Rumah Adat & Landmark'
  | 'Pakaian Adat'
  | 'Kuliner & Bahan';

export interface PerluDicekItem {
  id: string;
  stage: number;
  kategori: PerluDicekKategori;
  nama: string;
  detail: string;
  sumber: string;
}

const STYLE_LABELS: Record<BodyStyle, string> = {
  putra: 'Putra',
  putri: 'Putri',
  hijab: 'Hijab',
};

let cachedItems: PerluDicekItem[] | null = null;

export function getAllPerluDicekItems(): PerluDicekItem[] {
  if (cachedItems) return cachedItems;

  const items: PerluDicekItem[] = [];

  // 1. Adegan Budaya Hidup (cultureScenes/stage01..20.ts)
  for (const scene of getAllLiveCultureScenes()) {
    const fileLabel = `src/data/cultureScenes/stage${String(scene.level).padStart(2, '0')}.ts`;
    if (scene.catatanVerifikasi === 'PERLU_DICEK') {
      items.push({
        id: `scene-${scene.level}`,
        stage: scene.level,
        kategori: 'Adegan Budaya',
        nama: scene.siteName,
        detail:
          scene.catatanDetail ||
          'Nama, sapaan, atau detail rumah adat pada adegan budaya ini perlu diverifikasi.',
        sumber: fileLabel,
      });
    }

    for (const step of scene.steps) {
      const aksi = step.aksiPemain;
      if (aksi.tipe === 'susun_songket') {
        for (const motif of aksi.motifList) {
          if (motif.catatanVerifikasi === 'PERLU_DICEK') {
            items.push({
              id: `motif-${scene.level}-${motif.id}`,
              stage: scene.level,
              kategori: 'Motif & Ukiran',
              nama: motif.name,
              detail: motif.meaning,
              sumber: fileLabel,
            });
          }
        }
      } else if (aksi.tipe === 'ukir_asmat') {
        for (const motif of aksi.motifList) {
          if (motif.catatanVerifikasi === 'PERLU_DICEK') {
            items.push({
              id: `ukir-${scene.level}-${motif.id}`,
              stage: scene.level,
              kategori: 'Motif & Ukiran',
              nama: `${motif.nama} (${motif.asalSuku})`,
              detail: motif.makna,
              sumber: fileLabel,
            });
          }
        }
      }
    }
  }

  // 2. Profil Budaya & Sapaan Daerah (cultureIndonesia.ts)
  for (const culture of Object.values(STAGE_CULTURES)) {
    if (culture.catatanVerifikasi === 'PERLU_DICEK') {
      items.push({
        id: `culture-${culture.level}`,
        stage: culture.level,
        kategori: 'Dialog & Sapaan',
        nama: `${culture.regionName} — Sapaan "${culture.greetingPhrase}"`,
        detail:
          culture.catatanDetail ||
          `Sapaan daerah "${culture.greetingPhrase}" (${culture.greetingMeaning}) atau detail profil budaya perlu dicek.`,
        sumber: 'src/data/cultureIndonesia.ts',
      });
    }
  }

  // 3. Rumah Adat & Situs Ikonik (indonesiaLandmarks.ts)
  for (let lv = 1; lv <= 20; lv++) {
    const sites = getStageLandmarkSites(lv);
    if (sites.traditionalHouse.catatanVerifikasi === 'PERLU_DICEK') {
      items.push({
        id: `landmark-house-${lv}`,
        stage: lv,
        kategori: 'Rumah Adat & Landmark',
        nama: sites.traditionalHouse.name,
        detail:
          sites.traditionalHouse.catatanDetail ||
          'Nama atau model 3D rumah adat pada stage ini masih perlu diverifikasi.',
        sumber: 'src/data/indonesiaLandmarks.ts',
      });
    }
    if (sites.iconicLandmark.catatanVerifikasi === 'PERLU_DICEK') {
      items.push({
        id: `landmark-icon-${lv}`,
        stage: lv,
        kategori: 'Rumah Adat & Landmark',
        nama: sites.iconicLandmark.name,
        detail:
          sites.iconicLandmark.catatanDetail ||
          'Detail situs ikonik pada stage ini masih perlu diverifikasi.',
        sumber: 'src/data/indonesiaLandmarks.ts',
      });
    }
  }

  // 4. Pakaian Adat (traditionalAttire.ts) — gabungkan varian gaya yang menyebut bagian yang sama
  for (const attire of ALL_TRADITIONAL_ATTIRES) {
    const groupedParts = new Map<
      string,
      { name: string; styles: BodyStyle[]; detail: string }
    >();
    (['putra', 'putri', 'hijab'] as BodyStyle[]).forEach((style) => {
      for (const part of attire.partsByStyle[style]) {
        if (part.catatanVerifikasi !== 'PERLU_DICEK') continue;
        const key = `${part.id}:${part.name}`;
        const existing = groupedParts.get(key);
        if (existing) {
          if (!existing.styles.includes(style)) existing.styles.push(style);
        } else {
          groupedParts.set(key, {
            name: part.name,
            styles: [style],
            detail:
              part.catatanDetail ||
              `Istilah atau detail pakaian adat "${part.name}" perlu dicek keakuratannya.`,
          });
        }
      }
    });

    groupedParts.forEach((info, key) => {
      const styleTag = info.styles.map((s) => STYLE_LABELS[s]).join('/');
      items.push({
        id: `attire-${attire.stageLevel}-${attire.id}-${key}`,
        stage: attire.stageLevel,
        kategori: 'Pakaian Adat',
        nama: `${attire.collectionName} · ${info.name} (${styleTag})`,
        detail: info.detail,
        sumber: 'src/data/traditionalAttire.ts',
      });
    });
  }

  // 5. Kuliner & Bahan (culinaryBook.ts)
  for (const dish of ALL_CULINARY_DISHES) {
    if (dish.catatanVerifikasi === 'PERLU_DICEK') {
      items.push({
        id: `dish-${dish.stageLevel}-${dish.id}`,
        stage: dish.stageLevel,
        kategori: 'Kuliner & Bahan',
        nama: `${dish.name} (Sapaan "${dish.greetingPhrase}")`,
        detail:
          dish.catatanDetail ||
          `Sapaan dapur "${dish.greetingPhrase}" (${dish.greetingMeaning}) atau detail resep ${dish.name} perlu dicek.`,
        sumber: 'src/data/culinaryBook.ts',
      });
    }
    for (const ing of dish.ingredients) {
      if (ing.catatanVerifikasi === 'PERLU_DICEK') {
        items.push({
          id: `ing-${dish.stageLevel}-${dish.id}-${ing.id}`,
          stage: dish.stageLevel,
          kategori: 'Kuliner & Bahan',
          nama: `${dish.name} · Bahan: ${ing.name}`,
          detail:
            ing.catatanDetail ||
            `Detail bahan "${ing.name}" pada resep ${dish.name} perlu dicek.`,
          sumber: 'src/data/culinaryBook.ts',
        });
      }
    }
  }

  items.sort(
    (a, b) =>
      a.stage - b.stage ||
      a.kategori.localeCompare(b.kategori) ||
      a.nama.localeCompare(b.nama)
  );
  cachedItems = items;
  return items;
}
