import * as THREE from 'three';
import type { ArcId } from '../types/game';
import { createContactShadow, createGroundTexture, type StudioRendererLike } from './engine';
import { createOceanMaterial, createRunicCrystalMaterial } from './webgpuMaterials';
import {
  buildBanyanTree3D,
  buildBarrelRopeCluster3D,
  buildCampfire3D,
  buildCoconutPalm3D,
  buildDetailedShip3D,
  buildGondolaBoat3D,
  buildHarborPier3D,
  buildLighthouse3D,
  buildMarketStall3D,
  buildStoneLantern3D,
  buildWoodenSignpost3D,
} from './buildProps3D';
import {
  BIOME_PALETTES,
  buildOrganicIslandMesh,
  EXPLORATION_BASE_RADIUS,
  getBattleCoastRadius,
  getExplorationCoastRadius,
  getExplorationPlayableRadius,
  type IslandPalette,
} from './islandGeometry';

export const EXPLORATION_ISLAND_RADIUS = EXPLORATION_BASE_RADIUS;
export const EXPLORATION_PLAYABLE_RADIUS = 62;
export { getExplorationCoastRadius, getExplorationPlayableRadius };

export interface ObstacleCollider {
  x: number;
  z: number;
  radius: number;
}

/**
 * Re-exported detailed Phinisi / Galleon Sailing Ship (compatible with existing callers).
 */
export function buildSailingShip3D(scale = 1, variant: 'odyssey' | 'pirate' = 'odyssey'): THREE.Group {
  return buildDetailedShip3D(variant, scale);
}

/**
 * Builds an interactive 3D Treasure Chest with riveted gold bands, hinged lid & glowing gem core.
 */
export function buildTreasureChest3D(colorHex = 0xf59e0b): {
  group: THREE.Group;
  lidPivot: THREE.Group;
  beacon: THREE.Mesh;
} {
  const group = new THREE.Group();
  group.add(createContactShadow(0.98));

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x713514, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.22, metalness: 0.86 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.68, 0.94), woodMat);
  base.position.y = 0.34;
  base.castShadow = true;
  group.add(base);

  const bandL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.98), trimMat);
  bandL.position.set(-0.44, 0.35, 0);
  const bandR = bandL.clone();
  bandR.position.x = 0.44;
  const cornerTrim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 1.0), trimMat);
  cornerTrim.position.y = 0.08;
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.14), trimMat);
  lock.position.set(0, 0.58, 0.48);
  group.add(bandL, bandR, cornerTrim, lock);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.68, -0.47);
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.47, 0.47, 1.38, 14, 1, false, 0, Math.PI),
    woodMat
  );
  lid.rotation.z = Math.PI / 2;
  lid.position.set(0, 0, 0.47);
  lid.castShadow = true;
  const lidBandL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.49, 0.14, 14, 1, false, 0, Math.PI),
    trimMat
  );
  lidBandL.rotation.z = Math.PI / 2;
  lidBandL.position.set(-0.44, 0, 0.47);
  const lidBandR = lidBandL.clone();
  lidBandR.position.x = 0.44;
  lidPivot.add(lid, lidBandL, lidBandR);
  group.add(lidPivot);

  const beacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.45,
      roughness: 0.18,
    })
  );
  beacon.position.y = 2.15;
  group.add(beacon);

  return { group, lidPivot, beacon };
}

/**
 * Builds a detailed friendly 3D Island Mentor NPC with woven Nusantara hat, staff & floating crystal.
 */
export function buildNpcMentor3D(): { group: THREE.Group; crystal: THREE.Mesh } {
  const group = new THREE.Group();
  group.add(createContactShadow(0.8));

  const robeMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.76 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b086, roughness: 0.62 });
  const staffMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });

  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 1.5, 14), robeMat);
  robe.position.y = 0.75;
  robe.castShadow = true;
  const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 0.42, 12), trimMat);
  mantle.position.y = 1.32;
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.43, 0.18, 12), trimMat);
  sash.position.y = 0.94;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), skinMat);
  head.position.y = 1.82;
  head.castShadow = true;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.36, 14), trimMat);
  hat.position.y = 2.16;

  // Mentor's wooden navigator staff
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.35, 8), staffMat);
  staff.position.set(0.56, 1.18, 0.15);
  const staffOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );
  staffOrb.position.set(0.56, 2.42, 0.15);
  group.add(robe, mantle, sash, head, hat, staff, staffOrb);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    })
  );
  crystal.position.y = 3.05;
  group.add(crystal);

  return { group, crystal };
}

/**
 * Builds an expansive sunlit 3D Organic Island Biome with WebGPU TSL Ocean,
 * multi-species trees, lighthouse, campfires, market stalls, harbor pier,
 * stone lanterns, detailed galleon & patrolling enemy pirate ships!
 */
export function buildIslandBiome3D(
  scene: THREE.Scene,
  renderer: StudioRendererLike,
  arcId: ArcId,
  mode: 'exploration' | 'battle',
  isWebGpu = false,
  stageLevel?: number
): {
  oceanMesh: THREE.Mesh;
  floatingProps: THREE.Object3D[];
  obstacles: ObstacleCollider[];
  decorativeProps: THREE.Object3D[];
  occludableProps: THREE.Object3D[];
  rotatingProps?: THREE.Object3D[];
  flickerFlames?: THREE.Object3D[];
} {
  const floatingProps: THREE.Object3D[] = [];
  const rotatingProps: THREE.Object3D[] = [];
  const flickerFlames: THREE.Object3D[] = [];
  const decorativeProps: THREE.Object3D[] = [];
  const occludableProps: THREE.Object3D[] = [];
  const obstacles: ObstacleCollider[] = [];
  const isExplore = mode === 'exploration';
  const resolvedStage =
    stageLevel ??
    (arcId === 'gurun_aksara'
      ? 6
      : arcId === 'kota_kanal'
      ? 11
      : arcId === 'benteng_awan'
      ? 16
      : 1);
  const coastRadiusAt = (angle: number) =>
    isExplore ? getExplorationCoastRadius(angle, arcId) : getBattleCoastRadius(angle, arcId);

  const stagePalettes: Record<number, IslandPalette> = {
    6: {
      // Yogyakarta: sawah subur & Merapi
      inland: 0x4b9949,
      inlandHigh: 0x357a37,
      beach: 0xdcc68c,
      wetSand: 0xb1955c,
      reef: 0x1da8be,
      seabed: 0x0b4b6e,
      foam: 0xe6f9ff,
    },
    7: {
      // Jawa Timur: lautan pasir & Gunung Bromo
      inland: 0x9b8b72,
      inlandHigh: 0x7b6d59,
      beach: 0x867862,
      wetSand: 0x625646,
      reef: 0x22899e,
      seabed: 0x123e54,
      foam: 0xeaf4f8,
    },
    8: {
      // Bali: sawah terasering Subak
      inland: 0x4aa348,
      inlandHigh: 0x2f7d32,
      beach: 0xebd092,
      wetSand: 0xbe9a5e,
      reef: 0x16b8c8,
      seabed: 0x0b4b6e,
      foam: 0xe8fbff,
    },
    9: {
      // Lombok: Gunung Rinjani
      inland: 0x4c9347,
      inlandHigh: 0x366f34,
      beach: 0xebd398,
      wetSand: 0xbca065,
      reef: 0x19b2c6,
      seabed: 0x0b4b6e,
      foam: 0xe8fbff,
    },
    10: {
      // NTT: sabana keemasan
      inland: 0xb6a352,
      inlandHigh: 0x94833b,
      beach: 0xe6cf93,
      wetSand: 0xb89658,
      reef: 0x1bb5c7,
      seabed: 0x0b4b6e,
      foam: 0xeaf9ff,
    },
    16: {
      // Bunaken: laut & terumbu karang
      inland: 0x439651,
      inlandHigh: 0x2e753d,
      beach: 0xf4e3b2,
      wetSand: 0xc8b27c,
      reef: 0x14d4c4,
      seabed: 0x075478,
      foam: 0xebfdff,
    },
    17: {
      // Maluku: laut, terumbu & pulau rempah
      inland: 0x3d8e4b,
      inlandHigh: 0x296c37,
      beach: 0xf1deb0,
      wetSand: 0xc3aa75,
      reef: 0x16cbc4,
      seabed: 0x075275,
      foam: 0xebfdff,
    },
    18: {
      // Raja Ampat: laguna & pulau karst
      inland: 0x358847,
      inlandHigh: 0x246635,
      beach: 0xf5e8be,
      wetSand: 0xc8b888,
      reef: 0x2dd4bf,
      seabed: 0x085a7a,
      foam: 0xecfeff,
    },
    19: {
      // Lembah Baliem: pegunungan & lembah hijau sejuk
      inland: 0x3f8449,
      inlandHigh: 0x2c6336,
      beach: 0x7e9175,
      wetSand: 0x5c6e59,
      reef: 0x2d8fa8,
      seabed: 0x124763,
      foam: 0xe4f5fa,
    },
    20: {
      // Asmat / Merauke: rawa & sungai
      inland: 0x3c7d48,
      inlandHigh: 0x2a5e35,
      beach: 0x8c7b5a,
      wetSand: 0x675b42,
      reef: 0x2a7a82,
      seabed: 0x124452,
      foam: 0xdff2ee,
    },
  };

  const oceanColor =
    resolvedStage === 16 || resolvedStage === 17
      ? 0x06b6d4
      : resolvedStage === 18
      ? 0x0ea5b7
      : resolvedStage === 20
      ? 0x1e6f7a
      : 0x0ea5e9;

  // 1. Vast WebGPU TSL Animated Nusantara Ocean extending to horizon fog
  const oceanTex = createGroundTexture(renderer, 'ocean');
  oceanTex.repeat.set(isExplore ? 56 : 28, isExplore ? 56 : 28);
  const oceanSegs = isWebGpu ? (isExplore ? 96 : 64) : 24;
  const oceanGeo = new THREE.PlaneGeometry(
    isExplore ? 620 : 280,
    isExplore ? 620 : 280,
    oceanSegs,
    oceanSegs
  );
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = createOceanMaterial(isWebGpu, oceanTex, oceanColor, 0.26);
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.y = -0.75;
  oceanMesh.receiveShadow = true;
  scene.add(oceanMesh);

  // 2. Realistic Multi-Ring Sculpted Organic Island (Bays, Capes, Beaches, Reefs & Surf Foam!)
  const groundKind =
    resolvedStage === 7
      ? 'volcanic_sand'
      : resolvedStage === 10
      ? 'savanna_grass'
      : resolvedStage === 20
      ? 'wetland_moss'
      : arcId === 'kota_kanal'
      ? 'canal_cobble'
      : 'grass_sand';
  const groundTex = createGroundTexture(renderer, groundKind);
  groundTex.repeat.set(1, 1);

  const islandPalette = stagePalettes[resolvedStage] ?? BIOME_PALETTES[arcId];
  const organicIsland = buildOrganicIslandMesh({
    radiusFn: coastRadiusAt,
    palette: islandPalette,
    groundTex,
    waterLevel: -0.75,
    angularSegments: isExplore ? 112 : 72,
    isFloatingSky: false,
    roughness: 0.86,
    metalness: 0.04,
  });
  scene.add(organicIsland.islandGroup);

  // Outlying archipelago islets around the exploration horizon (decorative in Rendah mode)
  // Stage 18 builds custom Raja Ampat karst islets instead of generic mounds.
  if (isExplore && resolvedStage !== 18) {
    const outerAngles = [-2.55, -1.65, -0.55, 0.58, 1.48, 2.45];
    outerAngles.forEach((ang, idx) => {
      const dist = coastRadiusAt(ang) + 28 + (idx % 3) * 11;
      const isletR = 8.0 + (idx % 3) * 3.4;
      const islet = buildOrganicIslandMesh({
        radiusFn: (a) =>
          isletR * (1 + Math.sin(a * 2 + idx) * 0.25 + Math.cos(a * 3 - idx * 0.7) * 0.18),
        palette: islandPalette,
        waterLevel: -0.75,
        angularSegments: 32,
        interiorElevationFn: (_x, _z, nr) => (1 - nr) * (2.8 + (idx % 2) * 1.9),
        roughness: 0.9,
      });
      const ix = Math.cos(ang) * dist;
      const iz = Math.sin(ang) * dist;
      islet.islandGroup.position.set(ix, 0.0, iz);
      scene.add(islet.islandGroup);
      decorativeProps.push(islet.islandGroup);

      if (arcId === 'pantai_cakrawala' || resolvedStage === 8 || resolvedStage === 16 || resolvedStage === 17) {
        const distantPalm = buildCoconutPalm3D(isWebGpu, 1.15, idx + 11);
        distantPalm.position.set(ix, 1.6, iz);
        scene.add(distantPalm);
        decorativeProps.push(distantPalm);
      }
    });
  }

  // Shared biome materials
  const rockMat = new THREE.MeshStandardMaterial({
    color:
      resolvedStage === 7
        ? 0x44403c
        : resolvedStage === 10
        ? 0xa89f81
        : resolvedStage === 18
        ? 0x64748b
        : 0x57534e,
    roughness: 0.88,
  });
  const pathMat = new THREE.MeshStandardMaterial({
    color:
      resolvedStage === 7
        ? 0x78716c
        : resolvedStage === 20
        ? 0x926842
        : arcId === 'kota_kanal'
        ? 0x94a3b8
        : 0xd6b881,
    roughness: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Winding stepping-stone trail + Boss Sanctuary Archway + Stone Lanterns + Signposts
  if (isExplore) {
    const roadPts = [
      new THREE.Vector3(-50, 0.03, 4),
      new THREE.Vector3(-28, 0.03, -6),
      new THREE.Vector3(0, 0.03, 5),
      new THREE.Vector3(26, 0.03, -4),
      new THREE.Vector3(48, 0.03, 0),
    ];
    const roadCurve = new THREE.CatmullRomCurve3(roadPts);
    const roadSamples = roadCurve.getPoints(48);
    for (let i = 0; i < roadSamples.length; i++) {
      const pt = roadSamples[i];
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.45, 0.06, 9), pathMat);
      stone.scale.set(1.15, 1, 0.88);
      stone.rotation.y = i * 0.4;
      stone.position.set(pt.x, 0.02, pt.z);
      stone.receiveShadow = true;
      scene.add(stone);
    }

    // Wooden adventure signposts along the trail
    const sign1 = buildWoodenSignpost3D(-0.2);
    sign1.position.set(-41, 0, 7.6);
    const sign2 = buildWoodenSignpost3D(0.15);
    sign2.position.set(-4, 0, 9.2);
    scene.add(sign1, sign2);
    decorativeProps.push(sign1, sign2);
    occludableProps.push(sign1, sign2);

    // Explorer Campfire resting nook near trail midpoint
    const camp = buildCampfire3D();
    camp.group.position.set(-22, 0, -10.5);
    scene.add(camp.group);
    flickerFlames.push(camp.flameGroup);
    obstacles.push({ x: -22, z: -10.5, radius: 1.25 });

    // Stone lanterns lining the approach to the East Boss Sanctuary
    const lanternHex = 0xfef08a;
    [
      [28, -7.8],
      [28, 6.2],
      [41, -7.2],
      [41, 7.2],
    ].forEach(([lx, lz]) => {
      const lantern = buildStoneLantern3D(lanternHex);
      lantern.position.set(lx, 0, lz);
      scene.add(lantern);
      occludableProps.push(lantern);
      obstacles.push({ x: lx, z: lz, radius: 0.7 });
    });

    // Ornate Carved Nusantara Boss Sanctuary Gate Archway
    const archGroup = new THREE.Group();
    const archMat = new THREE.MeshStandardMaterial({
      color: resolvedStage >= 6 && resolvedStage <= 10 ? 0x57534e : resolvedStage >= 16 ? 0x5c4738 : 0x475569,
      roughness: 0.76,
    });
    const archGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.84 });
    const crystalMat = createRunicCrystalMaterial(isWebGpu, 0xf59e0b, 1.35);

    [-5.2, 5.2].forEach((pz) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 2.1), archMat);
      plinth.position.set(0, 0.55, pz);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 7.4, 1.45), archMat);
      pillar.position.set(0, 4.5, pz);
      pillar.castShadow = true;
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.45, 1.68), archGold);
      band.position.set(0, 7.8, pz);
      archGroup.add(plinth, pillar, band);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 13.0), archMat);
    lintel.position.set(0, 8.6, 0);
    lintel.castShadow = true;
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 14.2), archGold);
    roofCap.position.set(0, 9.45, 0);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), crystalMat);
    crest.position.set(0, 10.65, 0);
    archGroup.add(lintel, roofCap, crest);
    archGroup.position.set(36, 0, 0);
    scene.add(archGroup);
    floatingProps.push(crest);
    occludableProps.push(archGroup);
    obstacles.push({ x: 36, z: -5.2, radius: 1.5 }, { x: 36, z: 5.2, radius: 1.5 });
  }

  const addPalm = (
    x: number,
    z: number,
    scale = 1,
    seed = 0,
    collide = false,
    decorative = false
  ) => {
    const palm = buildCoconutPalm3D(isWebGpu, scale, seed);
    palm.position.set(x, 0, z);
    palm.rotation.y = seed * 1.1;
    scene.add(palm);
    occludableProps.push(palm);
    if (decorative) decorativeProps.push(palm);
    if (collide) obstacles.push({ x, z, radius: 0.72 * scale });
  };

  const addBanyan = (
    x: number,
    z: number,
    scale = 1,
    variant: 'tropical' | 'golden' | 'cypress' = 'tropical',
    collide = true,
    decorative = false
  ) => {
    const tree = buildBanyanTree3D(isWebGpu, scale, variant);
    tree.position.set(x, 0, z);
    tree.rotation.y = x * 0.3 + z * 0.2;
    scene.add(tree);
    occludableProps.push(tree);
    if (decorative) decorativeProps.push(tree);
    if (collide) obstacles.push({ x, z, radius: (variant === 'cypress' ? 0.9 : 1.35) * scale });
  };

  const addRockCluster = (x: number, z: number, scale = 1, collide = true, decorative = false) => {
    const grp = new THREE.Group();
    const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1 * scale, 0), rockMat);
    r1.scale.set(1.15, 0.88, 0.95);
    r1.position.y = 1.15 * scale;
    r1.castShadow = true;
    const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 * scale, 0), rockMat);
    r2.position.set(1.65 * scale, 0.72 * scale, 0.85 * scale);
    r2.castShadow = true;
    const r3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 * scale, 0), rockMat);
    r3.position.set(-1.3 * scale, 0.45 * scale, 1.05 * scale);
    grp.add(r1, r2, r3);
    grp.position.set(x, 0, z);
    scene.add(grp);
    occludableProps.push(grp);
    if (decorative) decorativeProps.push(grp);
    if (collide) obstacles.push({ x, z, radius: 2.3 * scale });
  };

  const addCargoCluster = (x: number, z: number, yaw = 0) => {
    const c = buildBarrelRopeCluster3D();
    c.position.set(x, 0, z);
    c.rotation.y = yaw;
    scene.add(c);
    occludableProps.push(c);
    obstacles.push({ x: x + 0.45, z: z + 0.15, radius: 1.55 });
  };

  // ================= BIOME 1: TELUK CAKRAWALA =================
  if (arcId === 'pantai_cakrawala') {
    if (isExplore) {
      // Organic coastline-hugging curved coconut palms
      const count = 26;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + 0.14;
        const coastR = coastRadiusAt(a);
        const r = coastR * (0.81 - (i % 3) * 0.04);
        addPalm(Math.cos(a) * r, Math.sin(a) * r, 0.92 + (i % 3) * 0.22, i + 1, true, i % 2 === 1);
      }
    } else {
      // Battle mode: place palms ONLY along the far northern backdrop (z <= -9.5)
      // so palm trunks/fronds NEVER cross any camera-to-boss or camera-to-hero sightline.
      const battleBackdropAngles = [-2.55, -2.18, -1.82, -1.34, -0.98, -0.62];
      battleBackdropAngles.forEach((a, i) => {
        const coastR = coastRadiusAt(a);
        const r = coastR * 0.82;
        const px = Math.cos(a) * r;
        const pz = Math.sin(a) * r;
        if (pz <= -9.5) {
          addPalm(px, pz, 0.95 + (i % 2) * 0.18, i + 1, false, i % 2 === 1);
        }
      });
    }

    if (isExplore) {
      // Coastal headland boulders (non-collidable decorative rocks)
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + 0.3;
        const r = coastRadiusAt(ang) * 0.93;
        addRockCluster(Math.cos(ang) * r, Math.sin(ang) * r, 1.25 + (i % 3) * 0.42, false, true);
      }

      // Inland lush banyan & palm groves
      const inlandGroves: [number, number][] = [
        [-24, -26],
        [-14, -34],
        [8, -30],
        [24, -22],
        [-22, 26],
        [10, 30],
        [26, 24],
        [-38, -16],
        [-34, 20],
      ];
      inlandGroves.forEach(([gx, gz], idx) => {
        const ang = Math.atan2(gz, gx);
        if (Math.hypot(gx, gz) < coastRadiusAt(ang) * 0.82) {
          if (idx % 2 === 0) {
            addBanyan(gx, gz, 1.05 + (idx % 3) * 0.14, 'tropical', true);
          } else {
            addPalm(gx, gz, 1.15, idx + 30, true);
          }
          addPalm(gx + 3.4, gz - 2.6, 0.95, idx + 60, true, true);
        }
      });

      // Coastal Lighthouse on northern headland with rotating golden searchlight beam!
      const lh = buildLighthouse3D(1.35);
      const lhAng = -Math.PI * 0.62;
      const lhR = coastRadiusAt(lhAng) * 0.78;
      const lhx = Math.cos(lhAng) * lhR;
      const lhz = Math.sin(lhAng) * lhR;
      lh.group.position.set(lhx, 0, lhz);
      scene.add(lh.group);
      rotatingProps.push(lh.beamPivot);
      occludableProps.push(lh.group);
      obstacles.push({ x: lhx, z: lhz, radius: 2.6 });

      // Harbor Market Stall near West Landing
      const stall = buildMarketStall3D(0xdc2626);
      stall.position.set(-40, 0, -8.5);
      stall.rotation.y = 0.45;
      scene.add(stall);
      occludableProps.push(stall);
      obstacles.push({ x: -40, z: -8.5, radius: 2.3 });

      addRockCluster(-12, -16, 1.35);
      addRockCluster(14, 16, 1.48);
      addRockCluster(-30, 14, 1.2);
      addRockCluster(22, -14, 1.38);
      addCargoCluster(-42, 11.5, 0.4);
      addCargoCluster(18, -28, 1.2);

      // Detailed Timber Pier with Pilings & Cargo Crane
      const westCoastR = coastRadiusAt(Math.PI);
      const pier = buildHarborPier3D();
      pier.position.set(-westCoastR - 3.6, 0.08, 4);
      scene.add(pier);
    }

    // Volcanic coastal sea stacks (decorative in Rendah mode)
    for (let i = 0; i < (isExplore ? 10 : 5); i++) {
      const ang = -Math.PI * 0.85 + (i / (isExplore ? 9 : 4)) * Math.PI * 1.15;
      const dist = coastRadiusAt(ang) + (isExplore ? 15 + (i % 3) * 5 : 6.5);
      const cliff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(isExplore ? 5.8 + (i % 3) * 2.4 : 2.9, 0),
        rockMat
      );
      cliff.position.set(Math.cos(ang) * dist, isExplore ? 2.6 : 1.1, Math.sin(ang) * dist);
      scene.add(cliff);
      decorativeProps.push(cliff);
    }

    // Docked Detailed Player Odyssey Galleon at West Harbor + Distant Enemy Pirate Warship offshore!
    const ship = buildDetailedShip3D('odyssey', isExplore ? 2.45 : 1.6);
    const westEdge = coastRadiusAt(Math.PI - 0.12);
    ship.position.set(-westEdge - (isExplore ? 14 : 7), -0.35, isExplore ? 9.5 : -4.5);
    ship.rotation.y = 0.55;
    scene.add(ship);
    floatingProps.push(ship);

    if (isExplore) {
      const enemyShip = buildDetailedShip3D('pirate', 2.25);
      const eastEdge = coastRadiusAt(0.28);
      enemyShip.position.set(eastEdge + 18, -0.35, 19);
      enemyShip.rotation.y = -2.1;
      scene.add(enemyShip);
      floatingProps.push(enemyShip);
    }
  } else if (arcId === 'gurun_aksara') {
    // ================= BIOME 2: JAWA – BALI – NUSA TENGGARA (STAGE 6–10) =================
    const northCoast = coastRadiusAt(-Math.PI / 2);

    const addVolcanoPeak = (
      x: number,
      z: number,
      baseR: number,
      height: number,
      colorHex: number,
      craterR = 0.22,
      withSteam = false,
      snowCap = false
    ) => {
      const grp = new THREE.Group();
      const coneMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.92 });
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(baseR * craterR, baseR, height, 14),
        coneMat
      );
      cone.position.y = height * 0.5 - 0.6;
      grp.add(cone);

      const rimMat = new THREE.MeshStandardMaterial({ color: 0x3f3a36, roughness: 0.95 });
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(baseR * craterR * 0.95, baseR * 0.055, 6, 14),
        rimMat
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = height - 0.6;
      grp.add(rim);

      if (snowCap) {
        const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78 });
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(baseR * craterR * 0.95, baseR * 0.42, height * 0.34, 14),
          snowMat
        );
        cap.position.y = height * 0.82 - 0.6;
        grp.add(cap);
      }

      if (withSteam) {
        const steamMat = new THREE.MeshStandardMaterial({
          color: 0xf1f5f9,
          transparent: true,
          opacity: 0.72,
          roughness: 0.96,
        });
        for (let s = 0; s < 3; s++) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(baseR * (0.14 + s * 0.06), 10, 8), steamMat);
          puff.position.set((s - 1) * baseR * 0.1, height + 1.4 + s * 2.4, -s * 0.8);
          grp.add(puff);
          floatingProps.push(puff);
        }
      }

      grp.position.set(x, 0, z);
      scene.add(grp);
      decorativeProps.push(grp);
    };

    const addRiceTerraceHill = (x: number, z: number, tiers: number, baseW: number, baseD: number, rotY = 0) => {
      const grp = new THREE.Group();
      const bundMat = new THREE.MeshStandardMaterial({ color: 0x4d7c3f, roughness: 0.9 });
      const riceMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.82 });
      const waterMat = new THREE.MeshStandardMaterial({
        color: 0x67c7c2,
        roughness: 0.25,
        metalness: 0.18,
      });
      for (let t = 0; t < tiers; t++) {
        const scale = 1 - t * 0.2;
        const w = baseW * scale;
        const d = baseD * scale;
        const y = t * 1.15;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 1.15, d), bundMat);
        slab.position.set(0, y + 0.55, -t * 0.9);
        slab.receiveShadow = true;
        grp.add(slab);

        const waterStrip = new THREE.Mesh(new THREE.BoxGeometry(w - 0.55, 0.08, d - 0.55), waterMat);
        waterStrip.position.set(0, y + 1.13, -t * 0.9);
        grp.add(waterStrip);

        for (let r = 0; r < 5; r++) {
          const tuft = new THREE.Mesh(new THREE.BoxGeometry(w * 0.14, 0.34, d * 0.55), riceMat);
          tuft.position.set((r - 2) * (w * 0.18), y + 1.32, -t * 0.9);
          grp.add(tuft);
        }
      }
      grp.position.set(x, 0, z);
      grp.rotation.y = rotY;
      scene.add(grp);
      decorativeProps.push(grp);
    };

    const addLontarPalm = (x: number, z: number, scale = 1, collide = true, decorative = false) => {
      const grp = new THREE.Group();
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.92 });
      const frondMat = new THREE.MeshStandardMaterial({ color: 0x6b8e3a, roughness: 0.82 });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.32 * scale, 5.6 * scale, 8), trunkMat);
      trunk.position.y = 2.8 * scale;
      trunk.castShadow = true;
      grp.add(trunk);
      for (let f = 0; f < 7; f++) {
        const ang = (f / 7) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.75 * scale, 1.8 * scale, 5), frondMat);
        leaf.position.set(Math.cos(ang) * 0.65 * scale, 5.7 * scale, Math.sin(ang) * 0.65 * scale);
        leaf.rotation.z = Math.cos(ang) * 0.62;
        leaf.rotation.x = Math.sin(ang) * 0.62;
        grp.add(leaf);
      }
      grp.position.set(x, 0, z);
      scene.add(grp);
      occludableProps.push(grp);
      if (decorative) decorativeProps.push(grp);
      if (collide) obstacles.push({ x, z, radius: 0.7 * scale });
    };

    if (resolvedStage === 6) {
      // STAGE 6: YOGYAKARTA — Sawah subur & Gunung Merapi
      addVolcanoPeak(-10, -(northCoast + (isExplore ? 34 : 15)), isExplore ? 28 : 13, isExplore ? 30 : 14, 0x3b6047, 0.16, true);
      addVolcanoPeak(28, -(northCoast + (isExplore ? 38 : 17)), isExplore ? 20 : 9.5, isExplore ? 19 : 9, 0x456b4d, 0.22, false);

      if (isExplore) {
        // Petak sawah hijau di sisi utara & timur laut (aman dari jalur & rumah adat)
        addRiceTerraceHill(-16, -24, 2, 16, 10, 0.08);
        addRiceTerraceHill(12, -25, 2, 16, 10, -0.06);
        addRiceTerraceHill(24, -14, 2, 12, 8, -0.38);

        const yogyaTrees: [number, number][] = [
          [-34, -16],
          [-28, 24],
          [32, -20],
          [28, 22],
          [-6, -34],
          [6, 31],
        ];
        yogyaTrees.forEach(([tx, tz], idx) => {
          addBanyan(tx, tz, 1.05 + (idx % 2) * 0.16, 'tropical', true, idx % 2 === 1);
        });
        addRockCluster(-36, 16, 1.15);
        addRockCluster(22, 14, 1.1);
      } else {
        addRiceTerraceHill(-8.5, -13.5, 2, 7.5, 4.5, 0.15);
        addRiceTerraceHill(8.5, -13.5, 2, 7.5, 4.5, -0.15);
      }
    } else if (resolvedStage === 7) {
      // STAGE 7: JAWA TIMUR — Lautan Pasir & Gunung Bromo
      // Gunung Bromo berasap + Gunung Batok beralur di sampingnya
      addVolcanoPeak(6, -(northCoast + (isExplore ? 32 : 14)), isExplore ? 24 : 11.5, isExplore ? 22 : 11, 0x5c5346, 0.34, true);
      addVolcanoPeak(-24, -(northCoast + (isExplore ? 30 : 13)), isExplore ? 18 : 8.8, isExplore ? 20 : 10, 0x4b5c42, 0.18, false);
      addVolcanoPeak(34, -(northCoast + (isExplore ? 38 : 16)), isExplore ? 20 : 9.2, isExplore ? 26 : 12, 0x4e4a45, 0.15, false);

      // Bukit pasir bergelombang & cemara gunung di tepi kaldera
      const duneMat = new THREE.MeshStandardMaterial({ color: 0x8f7f67, roughness: 0.96 });
      const duneCount = isExplore ? 12 : 5;
      for (let i = 0; i < duneCount; i++) {
        const ang = isExplore
          ? (i / duneCount) * Math.PI * 2 + 0.15
          : -Math.PI * 0.85 + (i / (duneCount - 1)) * Math.PI * 0.7;
        const r = coastRadiusAt(ang) * (isExplore ? 0.84 : 0.86);
        const mound = new THREE.Mesh(new THREE.SphereGeometry(isExplore ? 5.2 : 2.6, 12, 8), duneMat);
        mound.scale.set(1.5, 0.32, 1.1);
        mound.position.set(Math.cos(ang) * r, 0.1, Math.sin(ang) * r);
        scene.add(mound);
        decorativeProps.push(mound);
      }

      if (isExplore) {
        [
          [-30, -20],
          [-10, -28],
          [16, -24],
          [28, -14],
          [-26, 26],
          [24, 22],
        ].forEach(([cx, cz], idx) => {
          addBanyan(cx, cz, 0.95 + (idx % 2) * 0.18, 'cypress', true, idx % 2 === 1);
        });
        addRockCluster(-14, -18, 1.4);
        addRockCluster(18, -14, 1.35);
        addRockCluster(22, 16, 1.3);
      } else {
        addBanyan(-11, -11.5, 0.92, 'cypress', false, true);
        addBanyan(11, -11.2, 0.88, 'cypress', false, true);
      }
    } else if (resolvedStage === 8) {
      // STAGE 8: BALI — Sawah Terasering Subak
      addVolcanoPeak(0, -(northCoast + (isExplore ? 40 : 18)), isExplore ? 26 : 12, isExplore ? 28 : 13, 0x3d6647, 0.15, false);
      if (isExplore) {
        addRiceTerraceHill(-20, -26, 4, 20, 12, 0.2);
        addRiceTerraceHill(8, -28, 4, 22, 12, -0.14);
        addRiceTerraceHill(28, -16, 3, 14, 9, -0.52);
        addRiceTerraceHill(-34, -12, 3, 13, 9, 0.58);

        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + 0.12;
          const r = coastRadiusAt(ang) * 0.82;
          addPalm(Math.cos(ang) * r, Math.sin(ang) * r, 0.95 + (i % 3) * 0.18, i + 21, true, i % 2 === 1);
        }
        addBanyan(-28, 22, 1.12, 'tropical', true);
        addBanyan(26, 20, 1.08, 'tropical', true);
      } else {
        addRiceTerraceHill(-8.5, -13, 3, 8, 5, 0.22);
        addRiceTerraceHill(8.5, -13, 3, 8, 5, -0.22);
        addPalm(-11.5, -11, 0.95, 2, false, true);
        addPalm(11.5, -10.8, 0.92, 5, false, true);
      }
    } else if (resolvedStage === 9) {
      // STAGE 9: LOMBOK — Gunung Rinjani & Danau Segara Anak
      addVolcanoPeak(-6, -(northCoast + (isExplore ? 34 : 15)), isExplore ? 30 : 14, isExplore ? 34 : 16, 0x3b6344, 0.26, false);
      addVolcanoPeak(20, -(northCoast + (isExplore ? 36 : 16)), isExplore ? 22 : 10, isExplore ? 24 : 11, 0x487049, 0.2, false);
      // Kilau Danau Segara Anak di pelana lereng Rinjani
      const craterLake = new THREE.Mesh(
        new THREE.CircleGeometry(isExplore ? 6.5 : 3.2, 18),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.2, metalness: 0.25 })
      );
      craterLake.rotation.x = -Math.PI / 2;
      craterLake.position.set(6, isExplore ? 10.5 : 5.2, -(northCoast + (isExplore ? 33 : 14.5)));
      scene.add(craterLake);
      decorativeProps.push(craterLake);

      if (isExplore) {
        [
          [-30, -22],
          [-12, -28],
          [12, -26],
          [28, -18],
          [-26, 24],
          [26, 20],
        ].forEach(([tx, tz], idx) => {
          addBanyan(tx, tz, 1.05 + (idx % 2) * 0.18, idx % 2 === 0 ? 'cypress' : 'tropical', true, idx % 2 === 1);
        });
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2 + 0.3;
          const r = coastRadiusAt(ang) * 0.84;
          addPalm(Math.cos(ang) * r, Math.sin(ang) * r, 0.95 + (i % 2) * 0.2, i + 40, true, i % 2 === 1);
        }
        addRockCluster(-18, -18, 1.35);
        addRockCluster(18, -16, 1.25);
      } else {
        addBanyan(-11, -11.5, 0.95, 'cypress', false, true);
        addBanyan(11, -11.2, 0.95, 'cypress', false, true);
      }
    } else {
      // STAGE 10: NUSA TENGGARA TIMUR — Sabana, Bukit Keemasan & Pohon Lontar
      const hillMat = new THREE.MeshStandardMaterial({ color: 0xa39348, roughness: 0.94 });
      const dryGrassMat = new THREE.MeshStandardMaterial({ color: 0xc2ab4e, roughness: 0.92 });
      const hillPositions = isExplore
        ? [
            [-28, -(northCoast + 24), 22, 11],
            [6, -(northCoast + 28), 26, 13],
            [34, -(northCoast + 22), 20, 10],
            [-42, -26, 12, 4.5],
            [38, -24, 13, 5],
          ]
        : [
            [-14, -(northCoast + 11), 11, 5.5],
            [12, -(northCoast + 12), 12, 6],
          ];
      hillPositions.forEach(([hx, hz, hr, hh]) => {
        const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 14, 10), hillMat);
        hill.scale.set(1.25, hh / hr, 0.95);
        hill.position.set(hx, -0.4, hz);
        scene.add(hill);
        decorativeProps.push(hill);
      });

      const lontarCount = isExplore ? 18 : 5;
      for (let i = 0; i < lontarCount; i++) {
        const ang = isExplore
          ? (i / lontarCount) * Math.PI * 2 + 0.18
          : -Math.PI * 0.85 + (i / (lontarCount - 1)) * Math.PI * 0.7;
        const r = coastRadiusAt(ang) * 0.82;
        addLontarPalm(Math.cos(ang) * r, Math.sin(ang) * r, 0.9 + (i % 3) * 0.16, isExplore, i % 2 === 1);
      }

      if (isExplore) {
        // Rumpun rumput sabana & batu gamping
        for (let g = 0; g < 18; g++) {
          const ang = (g / 18) * Math.PI * 2 + 0.4;
          const r = coastRadiusAt(ang) * (0.64 + (g % 3) * 0.08);
          const gx = Math.cos(ang) * r;
          const gz = Math.sin(ang) * r;
          if (Math.abs(gz) < 9 || Math.hypot(gx + 18, gz - 11) < 12 || Math.hypot(gx - 12, gz - 24) < 12) continue;
          const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.75, 6), dryGrassMat);
          tuft.position.set(gx, 0.35, gz);
          scene.add(tuft);
          decorativeProps.push(tuft);
        }
        addRockCluster(-14, -20, 1.35);
        addRockCluster(18, -18, 1.45);
        addRockCluster(26, 18, 1.25);
      }
    }

    if (isExplore) {
      const market = buildMarketStall3D(resolvedStage === 10 ? 0xb45309 : 0x15803d);
      market.position.set(-34, 0, -10);
      market.rotation.y = 0.5;
      scene.add(market);
      occludableProps.push(market);
      obstacles.push({ x: -34, z: -10, radius: 2.3 });

      addCargoCluster(-38, 14, 0.6);

      const ship = buildDetailedShip3D('odyssey', 2.2);
      ship.position.set(-coastRadiusAt(Math.PI) - 13, -0.35, 8);
      ship.rotation.y = 0.5;
      scene.add(ship);
      floatingProps.push(ship);
    }
  } else if (arcId === 'kota_kanal') {
    // ================= BIOME 3: KOTA KANAL SAMUDRA =================
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.38 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.68 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.84 });

    const tCount = isExplore ? 16 : 6;
    for (let i = 0; i < tCount; i++) {
      const ang = isExplore
        ? (i / tCount) * Math.PI * 2
        : -Math.PI * 0.92 + (i / (tCount - 1)) * Math.PI * 0.84;
      const r = coastRadiusAt(ang) + (isExplore ? 5.2 : 3.0);
      const tower = new THREE.Group();
      const h = 7.4 + (i % 3) * 2.8;
      const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, h, 5.2), wallMat);
      base.position.y = h * 0.5;
      base.castShadow = true;
      const top = new THREE.Mesh(
        i % 2 === 0 ? new THREE.SphereGeometry(2.6, 16, 12) : new THREE.ConeGeometry(3.8, 2.8, 4),
        i % 2 === 0 ? domeMat : roofMat
      );
      top.position.y = h;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 8), goldMat);
      spire.position.y = h + (i % 2 === 0 ? 2.9 : 1.7);
      tower.add(base, top, spire);
      tower.position.set(Math.cos(ang) * r, -0.5, Math.sin(ang) * r);
      scene.add(tower);
      if (isExplore) occludableProps.push(tower);
      if (i % 2 === 1) decorativeProps.push(tower);
    }

    if (isExplore) {
      // Ornate Octagonal Fountain Plaza with Golden Tiered Basin
      const fountainBasin = new THREE.Mesh(
        new THREE.CylinderGeometry(6.4, 6.9, 0.7, 8),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65 })
      );
      fountainBasin.position.set(0, 0.35, -22);
      const fountainWater = new THREE.Mesh(
        new THREE.CylinderGeometry(5.7, 5.7, 0.2, 8),
        createOceanMaterial(isWebGpu, null, 0x0284c7, 0.04)
      );
      fountainWater.position.set(0, 0.68, -22);
      const fountainSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 3.6, 10), goldMat);
      fountainSpire.position.set(0, 2.1, -22);
      scene.add(fountainBasin, fountainWater, fountainSpire);
      occludableProps.push(fountainSpire);
      obstacles.push({ x: 0, z: -22, radius: 6.8 });

      // Canal Villas + Cypress Trees + Striped Harbor Stalls
      [
        [-24, -18],
        [20, -22],
        [-20, 24],
        [22, 22],
      ].forEach(([bx, bz], idx) => {
        const house = new THREE.Group();
        const b = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.8, 5.6), wallMat);
        b.position.y = 2.4;
        b.castShadow = true;
        const rf = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.6, 4), roofMat);
        rf.rotation.y = Math.PI / 4;
        rf.position.y = 6.1;
        house.add(b, rf);
        house.position.set(bx, 0, bz);
        scene.add(house);
        occludableProps.push(house);
        obstacles.push({ x: bx, z: bz, radius: 3.6 });

        addBanyan(bx + (idx % 2 === 0 ? 4.8 : -4.8), bz + 2.5, 1.05, 'cypress', true);
      });

      const canalStall = buildMarketStall3D(0x0284c7);
      canalStall.position.set(-14, 0, -14);
      canalStall.rotation.y = 0.8;
      scene.add(canalStall);
      occludableProps.push(canalStall);
      obstacles.push({ x: -14, z: -14, radius: 2.3 });

      // Moored Gondola Boats & Detailed Ships in the Harbor Waters
      for (let gIdx = 0; gIdx < 4; gIdx++) {
        const ang = -2.2 + gIdx * 1.45;
        const r = coastRadiusAt(ang) + 8.5;
        const gondola = buildGondolaBoat3D(1.55);
        gondola.position.set(Math.cos(ang) * r, -0.45, Math.sin(ang) * r);
        gondola.rotation.y = ang + Math.PI / 2;
        scene.add(gondola);
        floatingProps.push(gondola);
        decorativeProps.push(gondola);
      }

      const enemyWarship = buildDetailedShip3D('pirate', 2.3);
      enemyWarship.position.set(coastRadiusAt(-0.4) + 18, -0.35, -24);
      enemyWarship.rotation.y = -2.4;
      scene.add(enemyWarship);
      floatingProps.push(enemyWarship);

      addCargoCluster(-36, -6, 0.3);
      addCargoCluster(12, 16, 1.4);
    }
  } else {
    // ================= BIOME 4: SULAWESI UTARA – MALUKU – PAPUA (STAGE 16–20) =================
    const northCoast = coastRadiusAt(-Math.PI / 2);

    const addCoralReefCluster = (x: number, z: number, scale = 1, seed = 0) => {
      const grp = new THREE.Group();
      const colors = [0xf472b6, 0xfb923c, 0x2dd4bf, 0xc084fc, 0xfacc15];
      for (let c = 0; c < 4; c++) {
        const mat = new THREE.MeshStandardMaterial({
          color: colors[(seed + c) % colors.length],
          roughness: 0.72,
        });
        const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry((0.75 + (c % 2) * 0.45) * scale, 0), mat);
        const a = (c / 4) * Math.PI * 2 + seed * 0.5;
        lobe.position.set(Math.cos(a) * 0.9 * scale, 0.25 * scale, Math.sin(a) * 0.9 * scale);
        lobe.scale.set(1.15, 0.78, 1.0);
        grp.add(lobe);
      }
      grp.position.set(x, -0.68, z);
      scene.add(grp);
      decorativeProps.push(grp);
    };

    const addKarstIslet = (x: number, z: number, radius: number, height: number, seed = 0) => {
      const grp = new THREE.Group();
      const limestoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
      const jungleMat = new THREE.MeshStandardMaterial({ color: 0x1e6f3d, roughness: 0.88 });
      const jungleLightMat = new THREE.MeshStandardMaterial({ color: 0x2f8548, roughness: 0.86 });

      // Undercut limestone karst base (Wayag / Piaynemo silhouette)
      const rockBase = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.95, radius * 0.68, height * 0.52, 9),
        limestoneMat
      );
      rockBase.position.y = height * 0.22 - 0.8;
      grp.add(rockBase);

      // Lush rounded jungle cap atop karst cliff
      const capMain = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.12, 10, 8), jungleMat);
      capMain.scale.set(1.05, 0.78, 0.95);
      capMain.position.y = height * 0.68 - 0.5;
      grp.add(capMain);

      const capSide = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.78, 8, 7), jungleLightMat);
      capSide.position.set(Math.cos(seed) * radius * 0.55, height * 0.58 - 0.5, Math.sin(seed) * radius * 0.45);
      grp.add(capSide);

      grp.position.set(x, 0, z);
      scene.add(grp);
      decorativeProps.push(grp);
    };

    if (resolvedStage === 16 || resolvedStage === 17) {
      // STAGE 16 (BUNAKEN) & STAGE 17 (MALUKU): Laut jernih & Terumbu Karang (Maluku ditambah pepohonan rempah & pulau vulkanik)
      const reefCount = isExplore ? 22 : 9;
      for (let i = 0; i < reefCount; i++) {
        const ang = isExplore
          ? (i / reefCount) * Math.PI * 2 + 0.1
          : -Math.PI * 0.92 + (i / (reefCount - 1)) * Math.PI * 0.84;
        const dist = coastRadiusAt(ang) + (isExplore ? 4.2 + (i % 3) * 3.8 : 2.8 + (i % 2) * 2.2);
        addCoralReefCluster(Math.cos(ang) * dist, Math.sin(ang) * dist, isExplore ? 1.45 + (i % 3) * 0.35 : 0.95, i + resolvedStage);
      }

      const palmCount = isExplore ? 18 : 6;
      for (let i = 0; i < palmCount; i++) {
        const ang = isExplore
          ? (i / palmCount) * Math.PI * 2 + 0.2
          : -Math.PI * 0.86 + (i / (palmCount - 1)) * Math.PI * 0.72;
        const r = coastRadiusAt(ang) * 0.83;
        addPalm(Math.cos(ang) * r, Math.sin(ang) * r, 0.95 + (i % 3) * 0.18, i + 70, isExplore, i % 2 === 1);
      }

      if (resolvedStage === 17) {
        // Siluet pulau gunung rempah khas Maluku Utara (Ternate/Tidore) di cakrawala utara
        const mtnMat = new THREE.MeshStandardMaterial({ color: 0x2f5f46, roughness: 0.92 });
        const peak1 = new THREE.Mesh(
          new THREE.ConeGeometry(isExplore ? 20 : 9.5, isExplore ? 24 : 11, 10),
          mtnMat
        );
        peak1.position.set(-22, isExplore ? 11 : 4.8, -(northCoast + (isExplore ? 34 : 15)));
        const peak2 = new THREE.Mesh(
          new THREE.ConeGeometry(isExplore ? 17 : 8.2, isExplore ? 20 : 9.5, 10),
          mtnMat
        );
        peak2.position.set(24, isExplore ? 9 : 4.2, -(northCoast + (isExplore ? 36 : 16)));
        scene.add(peak1, peak2);
        decorativeProps.push(peak1, peak2);
      }

      if (isExplore) {
        [
          [-26, -22],
          [16, -24],
          [-24, 24],
          [24, 20],
        ].forEach(([tx, tz], idx) => {
          addBanyan(tx, tz, 1.08 + (idx % 2) * 0.14, 'tropical', true, idx % 2 === 1);
        });

        for (let b = 0; b < 3; b++) {
          const ang = -2.1 + b * 1.9;
          const r = coastRadiusAt(ang) + 10.5;
          const perahu = buildGondolaBoat3D(1.4);
          perahu.position.set(Math.cos(ang) * r, -0.48, Math.sin(ang) * r);
          perahu.rotation.y = ang + Math.PI / 2;
          scene.add(perahu);
          floatingProps.push(perahu);
          decorativeProps.push(perahu);
        }
      }
    } else if (resolvedStage === 18) {
      // STAGE 18: RAJA AMPAT — Gugusan Pulau Karst & Laguna Biru Toska
      const karstCount = isExplore ? 16 : 7;
      for (let i = 0; i < karstCount; i++) {
        const ang = isExplore
          ? (i / karstCount) * Math.PI * 2 + 0.14
          : -Math.PI * 0.9 + (i / (karstCount - 1)) * Math.PI * 0.8;
        const dist = coastRadiusAt(ang) + (isExplore ? 15 + (i % 4) * 11 : 7 + (i % 3) * 4.5);
        const kr = isExplore ? 5.2 + (i % 3) * 2.8 : 2.8 + (i % 2) * 1.4;
        const kh = isExplore ? 9.5 + (i % 4) * 4.2 : 5.2 + (i % 3) * 2.2;
        addKarstIslet(Math.cos(ang) * dist, Math.sin(ang) * dist, kr, kh, i + 1);
      }

      // Terumbu karang dangkal di laguna Raja Ampat
      const reefCount = isExplore ? 14 : 6;
      for (let i = 0; i < reefCount; i++) {
        const ang = isExplore
          ? (i / reefCount) * Math.PI * 2 + 0.35
          : -Math.PI * 0.85 + (i / (reefCount - 1)) * Math.PI * 0.7;
        const dist = coastRadiusAt(ang) + (isExplore ? 4.5 + (i % 2) * 3.0 : 2.6);
        addCoralReefCluster(Math.cos(ang) * dist, Math.sin(ang) * dist, isExplore ? 1.25 : 0.85, i + 9);
      }

      if (isExplore) {
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2 + 0.25;
          const r = coastRadiusAt(ang) * 0.82;
          addPalm(Math.cos(ang) * r, Math.sin(ang) * r, 0.95 + (i % 3) * 0.16, i + 90, true, i % 2 === 1);
        }
        addBanyan(-28, -20, 1.12, 'tropical', true);
        addBanyan(22, -22, 1.06, 'tropical', true);
      } else {
        addPalm(-11, -11, 0.92, 4, false, true);
        addPalm(11, -11, 0.92, 8, false, true);
      }
    } else if (resolvedStage === 19) {
      // STAGE 19: LEMBAH BALIEM — Pegunungan Jayawijaya & Lembah Sejuk
      const mtnMat = new THREE.MeshStandardMaterial({ color: 0x3b5849, roughness: 0.93 });
      const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x4b5c6b, roughness: 0.9 });
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78 });
      const mistMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.62,
        roughness: 0.96,
      });

      const peakCount = isExplore ? 14 : 6;
      for (let i = 0; i < peakCount; i++) {
        const ang = isExplore
          ? (i / peakCount) * Math.PI * 2 + 0.08
          : -Math.PI * 0.92 + (i / (peakCount - 1)) * Math.PI * 0.84;
        const dist = coastRadiusAt(ang) + (isExplore ? 22 + (i % 3) * 10 : 11 + (i % 2) * 4);
        const h = isExplore ? 22 + (i % 4) * 7 : 10 + (i % 3) * 3.5;
        const r = isExplore ? 14 + (i % 3) * 4 : 6.5 + (i % 2) * 2;
        const mtn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), i % 2 === 0 ? mtnMat : ridgeMat);
        mtn.position.set(Math.cos(ang) * dist, h * 0.45 - 1.0, Math.sin(ang) * dist);
        mtn.rotation.y = i * 0.7;
        scene.add(mtn);
        decorativeProps.push(mtn);

        // Puncak bersalju tipis pada puncak tertinggi Jayawijaya di sisi utara
        if (i % 3 === 0) {
          const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, h * 0.28, 7), snowMat);
          cap.position.set(Math.cos(ang) * dist, h * 0.82 - 1.0, Math.sin(ang) * dist);
          cap.rotation.y = i * 0.7;
          scene.add(cap);
          decorativeProps.push(cap);
        }

        if (i % 2 === 0) {
          const mist = new THREE.Mesh(new THREE.SphereGeometry(isExplore ? 7.5 : 3.6, 10, 8), mistMat);
          mist.scale.set(1.9, 0.42, 1.1);
          mist.position.set(Math.cos(ang) * (dist - 5), h * 0.48, Math.sin(ang) * (dist - 5));
          scene.add(mist);
          decorativeProps.push(mist);
        }
      }

      if (isExplore) {
        // Pohon cemara pegunungan & batu lembah
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + 0.16;
          const r = coastRadiusAt(ang) * 0.82;
          addBanyan(Math.cos(ang) * r, Math.sin(ang) * r, 0.95 + (i % 3) * 0.16, 'cypress', true, i % 2 === 1);
        }
        addRockCluster(-14, -22, 1.45);
        addRockCluster(18, -20, 1.38);
        addRockCluster(24, 16, 1.25);
      } else {
        addBanyan(-11, -11.5, 0.95, 'cypress', false, true);
        addBanyan(11, -11.2, 0.95, 'cypress', false, true);
      }
    } else {
      // STAGE 20: ASMAT / MERAUKE — Rawa, Sungai & Hutan Sagu/Bakau
      const riverMat = createOceanMaterial(isWebGpu, null, 0x1e6f7a, 0.06);
      const mangroveMat = new THREE.MeshStandardMaterial({ color: 0x2f6e3b, roughness: 0.88 });
      const rootMat = new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.94 });

      const addMangroveOrSago = (x: number, z: number, scale = 1, collide = true, decorative = false) => {
        const grp = new THREE.Group();
        // Akar tunjang bakau / pangkal sagu
        for (let r = 0; r < 5; r++) {
          const a = (r / 5) * Math.PI * 2;
          const root = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.09 * scale, 1.35 * scale, 6), rootMat);
          root.position.set(Math.cos(a) * 0.34 * scale, 0.55 * scale, Math.sin(a) * 0.34 * scale);
          root.rotation.z = -Math.cos(a) * 0.42;
          root.rotation.x = Math.sin(a) * 0.42;
          grp.add(root);
        }
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.25 * scale, 3.4 * scale, 7), rootMat);
        trunk.position.y = 2.1 * scale;
        trunk.castShadow = true;
        grp.add(trunk);

        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45 * scale, 1), mangroveMat);
        crown.scale.set(1.25, 0.78, 1.15);
        crown.position.y = 3.9 * scale;
        crown.castShadow = true;
        grp.add(crown);

        grp.position.set(x, 0, z);
        scene.add(grp);
        occludableProps.push(grp);
        if (decorative) decorativeProps.push(grp);
        if (collide) obstacles.push({ x, z, radius: 0.95 * scale });
      };

      if (isExplore) {
        // Saluran sungai & kolam rawa di sisi utara (aman dari jalur & rumah adat)
        const marshShape = new THREE.Shape();
        marshShape.moveTo(-22, -4);
        marshShape.bezierCurveTo(-12, -11, 8, -9, 20, -2);
        marshShape.bezierCurveTo(22, 4, 8, 7, -6, 4);
        marshShape.bezierCurveTo(-18, 5, -26, 1, -22, -4);
        const marshGeo = new THREE.ShapeGeometry(marshShape, 24);
        marshGeo.rotateX(-Math.PI / 2);
        const marshPool = new THREE.Mesh(marshGeo, riverMat);
        marshPool.position.set(0, 0.05, -24);
        scene.add(marshPool);

        // Jembatan kayu kecil khas rawa di tepi kolam utara
        const plankMat = new THREE.MeshStandardMaterial({ color: 0x7c5332, roughness: 0.88 });
        const jetty = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 7.5), plankMat);
        jetty.position.set(-12, 0.18, -19.5);
        scene.add(jetty);
        decorativeProps.push(jetty);

        // Hutan sagu & bakau mengelilingi tepi pulau rawa
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * Math.PI * 2 + 0.15;
          const r = coastRadiusAt(ang) * 0.83;
          if (i % 2 === 0) {
            addMangroveOrSago(Math.cos(ang) * r, Math.sin(ang) * r, 0.95 + (i % 3) * 0.16, true, i % 4 === 2);
          } else {
            addPalm(Math.cos(ang) * r, Math.sin(ang) * r, 0.92 + (i % 3) * 0.15, i + 110, true, i % 3 === 1);
          }
        }

        // Perahu lesung kayu di aliran sungai/pesisir
        for (let p = 0; p < 3; p++) {
          const ang = -2.2 + p * 1.85;
          const r = coastRadiusAt(ang) + 9.5;
          const canoe = buildGondolaBoat3D(1.35);
          canoe.position.set(Math.cos(ang) * r, -0.48, Math.sin(ang) * r);
          canoe.rotation.y = ang + Math.PI / 2;
          scene.add(canoe);
          floatingProps.push(canoe);
          decorativeProps.push(canoe);
        }
      } else {
        for (let i = 0; i < 6; i++) {
          const ang = -Math.PI * 0.88 + (i / 5) * Math.PI * 0.76;
          const r = coastRadiusAt(ang) * 0.84;
          addMangroveOrSago(Math.cos(ang) * r, Math.sin(ang) * r, 0.88, false, i % 2 === 1);
        }
      }
    }

    if (isExplore) {
      // Dermaga kayu & Kapal Odyssey bersandar di perairan barat
      const westCoastR = coastRadiusAt(Math.PI);
      const pier = buildHarborPier3D();
      pier.position.set(-westCoastR - 3.6, 0.08, 4);
      scene.add(pier);

      const ship = buildDetailedShip3D('odyssey', 2.25);
      ship.position.set(-westCoastR - 14, -0.35, 9);
      ship.rotation.y = 0.52;
      scene.add(ship);
      floatingProps.push(ship);
    }
  }

  return {
    oceanMesh,
    floatingProps,
    obstacles,
    decorativeProps,
    occludableProps,
    rotatingProps,
    flickerFlames,
  };
}
