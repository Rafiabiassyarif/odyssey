import { STAGE_01_RUMOH_ACEH_SCENE } from './stage01';
import { STAGE_02_RUMAH_BOLON_SCENE } from './stage02';
import { STAGE_03_RUMAH_GADANG_SCENE } from './stage03';
import { STAGE_04_RUMAH_LIMAS_SCENE } from './stage04';
import { STAGE_05_BETAWI_SUNDA_SCENE } from './stage05';
import { STAGE_06_JAWA_SCENE } from './stage06';
import { STAGE_07_JATIM_MADURA_SCENE } from './stage07';
import { STAGE_08_BALI_SCENE } from './stage08';
import { STAGE_09_SASAK_LOMBOK_SCENE } from './stage09';
import { STAGE_10_NTT_SCENE } from './stage10';
import { STAGE_11_DAYAK_KALBAR_SCENE } from './stage11';
import { STAGE_12_BANJAR_SCENE } from './stage12';
import { STAGE_13_KENYAH_KUTAI_SCENE } from './stage13';
import { STAGE_14_BUGIS_MAKASSAR_SCENE } from './stage14';
import { STAGE_15_TORAJA_SCENE } from './stage15';
import { STAGE_16_MINAHASA_SCENE } from './stage16';
import { STAGE_17_MALUKU_SCENE } from './stage17';
import { STAGE_18_RAJA_AMPAT_SCENE } from './stage18';
import { STAGE_19_BALIEM_SCENE } from './stage19';
import { STAGE_20_MERAUKE_ASMAT_SCENE } from './stage20';
import type { CultureSceneDefinition } from './types';
import { contentStageOf } from '../stageContent';

export * from './types';

const LIVE_CULTURE_SCENES_BY_LEVEL: Partial<Record<number, CultureSceneDefinition>> = {
  1: STAGE_01_RUMOH_ACEH_SCENE,
  2: STAGE_02_RUMAH_BOLON_SCENE,
  3: STAGE_03_RUMAH_GADANG_SCENE,
  4: STAGE_04_RUMAH_LIMAS_SCENE,
  5: STAGE_05_BETAWI_SUNDA_SCENE,
  6: STAGE_06_JAWA_SCENE,
  7: STAGE_07_JATIM_MADURA_SCENE,
  8: STAGE_08_BALI_SCENE,
  9: STAGE_09_SASAK_LOMBOK_SCENE,
  10: STAGE_10_NTT_SCENE,
  11: STAGE_11_DAYAK_KALBAR_SCENE,
  12: STAGE_12_BANJAR_SCENE,
  13: STAGE_13_KENYAH_KUTAI_SCENE,
  14: STAGE_14_BUGIS_MAKASSAR_SCENE,
  15: STAGE_15_TORAJA_SCENE,
  16: STAGE_16_MINAHASA_SCENE,
  17: STAGE_17_MALUKU_SCENE,
  18: STAGE_18_RAJA_AMPAT_SCENE,
  19: STAGE_19_BALIEM_SCENE,
  20: STAGE_20_MERAUKE_ASMAT_SCENE,
};

/**
 * Returns the live 3D cultural scene content for all Stages 1–20.
 */
export function getLiveCultureSceneForLevel(level: number): CultureSceneDefinition | null {
  return LIVE_CULTURE_SCENES_BY_LEVEL[contentStageOf(level)] ?? null;
}

/**
 * Returns all registered live cultural scenes in ascending stage order.
 */
export function getAllLiveCultureScenes(): CultureSceneDefinition[] {
  return [
    STAGE_01_RUMOH_ACEH_SCENE,
    STAGE_02_RUMAH_BOLON_SCENE,
    STAGE_03_RUMAH_GADANG_SCENE,
    STAGE_04_RUMAH_LIMAS_SCENE,
    STAGE_05_BETAWI_SUNDA_SCENE,
    STAGE_06_JAWA_SCENE,
    STAGE_07_JATIM_MADURA_SCENE,
    STAGE_08_BALI_SCENE,
    STAGE_09_SASAK_LOMBOK_SCENE,
    STAGE_10_NTT_SCENE,
    STAGE_11_DAYAK_KALBAR_SCENE,
    STAGE_12_BANJAR_SCENE,
    STAGE_13_KENYAH_KUTAI_SCENE,
    STAGE_14_BUGIS_MAKASSAR_SCENE,
    STAGE_15_TORAJA_SCENE,
    STAGE_16_MINAHASA_SCENE,
    STAGE_17_MALUKU_SCENE,
    STAGE_18_RAJA_AMPAT_SCENE,
    STAGE_19_BALIEM_SCENE,
    STAGE_20_MERAUKE_ASMAT_SCENE,
  ];
}
