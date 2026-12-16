import * as THREE from 'three';
import type { ArcId } from '../types/game';
import {
  EXPLORATION_BASE_RADIUS,
  EXPLORATION_SHAPES,
  buildRadarIslandPolygon,
  evalCoastRadius,
  getBattleCoastRadius,
  getExplorationCoastRadius,
  getExplorationPlayableRadius,
  type HarmonicTerm,
  type IslandShapeSpec,
} from '../data/islandCoastMath';

export {
  EXPLORATION_BASE_RADIUS,
  EXPLORATION_SHAPES,
  buildRadarIslandPolygon,
  evalCoastRadius,
  getBattleCoastRadius,
  getExplorationCoastRadius,
  getExplorationPlayableRadius,
  type HarmonicTerm,
  type IslandShapeSpec,
};

/**
 * Palette per biome for smooth coastal vertex-color blending (inland -> beach -> wet sand -> reef).
 */
export interface IslandPalette {
  inland: number;
  inlandHigh: number;
  beach: number;
  wetSand: number;
  reef: number;
  seabed: number;
  foam: number;
}

export const BIOME_PALETTES: Record<ArcId, IslandPalette> = {
  pantai_cakrawala: {
    inland: 0x3f8f4e,
    inlandHigh: 0x2d6e3c,
    beach: 0xefd394,
    wetSand: 0xc29c5f,
    reef: 0x1fb6c9,
    seabed: 0x0b4b6e,
    foam: 0xe6f9ff,
  },
  gurun_aksara: {
    inland: 0xdca457,
    inlandHigh: 0xc68639,
    beach: 0xebc27c,
    wetSand: 0xb9823f,
    reef: 0x23a9b8,
    seabed: 0x124763,
    foam: 0xf4f8fa,
  },
  kota_kanal: {
    inland: 0x8493a3,
    inlandHigh: 0x6b7b8c,
    beach: 0xb5bcc4,
    wetSand: 0x5c6d7e,
    reef: 0x1d93c4,
    seabed: 0x0d3d5e,
    foam: 0xe2f5ff,
  },
  benteng_awan: {
    inland: 0xeef2f7,
    inlandHigh: 0xdbeafe,
    beach: 0xf7e19b,
    wetSand: 0xcbd5e1,
    reef: 0x94a3b8,
    seabed: 0x64748b,
    foam: 0xfef3c7,
  },
};

export interface OrganicIslandBuildOptions {
  radiusFn: (angle: number) => number;
  palette: IslandPalette;
  groundTex?: THREE.Texture | null;
  waterLevel?: number;
  angularSegments?: number;
  isFloatingSky?: boolean;
  /** Optional height offset inside the island (used for hilly World Map islands; keep 0 for walkable flat plateau). */
  interiorElevationFn?: (x: number, z: number, normR: number) => number;
  roughness?: number;
  metalness?: number;
}

/**
 * Constructs a multi-ring sculpted 3D organic island mesh with smooth sandy beaches,
 * turquoise reef shelves, natural underwater drop-off (or craggy floating underside for Sky Citadel),
 * and an animated shoreline foam/trim ribbon tracing the exact organic coast.
 */
export function buildOrganicIslandMesh(opts: OrganicIslandBuildOptions): {
  islandGroup: THREE.Group;
  foamMesh: THREE.Mesh;
} {
  const {
    radiusFn,
    palette,
    groundTex = null,
    waterLevel = -0.75,
    angularSegments = 96,
    isFloatingSky = false,
    interiorElevationFn,
    roughness = 0.86,
    metalness = 0.04,
  } = opts;

  const islandGroup = new THREE.Group();

  // Radial ring fractions & vertical heights relative to walkable plateau (y = 0)
  // For walkable exploration/battle islands, rings 0..0.84 stay flush at y=0 so actors & props never float.
  const rings = isFloatingSky
    ? [
        { t: 0.0, y: 0.0, col: palette.inland },
        { t: 0.35, y: 0.0, col: palette.inland },
        { t: 0.65, y: 0.0, col: palette.inland },
        { t: 0.86, y: 0.0, col: palette.inlandHigh },
        { t: 0.96, y: -0.08, col: palette.beach },
        { t: 1.02, y: -0.55, col: palette.wetSand },
        { t: 0.84, y: -2.4, col: palette.reef },
        { t: 0.45, y: -5.2, col: palette.seabed },
        { t: 0.08, y: -7.8, col: palette.seabed },
      ]
    : [
        { t: 0.0, y: 0.0, col: palette.inland },
        { t: 0.32, y: 0.0, col: palette.inland },
        { t: 0.62, y: 0.0, col: palette.inland },
        { t: 0.84, y: 0.0, col: palette.inland },
        { t: 0.90, y: -0.05, col: palette.beach },
        { t: 0.96, y: -0.34, col: palette.beach },
        { t: 1.02, y: waterLevel + 0.03, col: palette.wetSand },
        { t: 1.11, y: waterLevel - 0.55, col: palette.reef },
        { t: 1.24, y: waterLevel - 2.6, col: palette.seabed },
      ];

  const ringCount = rings.length;
  const colsPerRing = angularSegments + 1;
  const totalVerts = ringCount * colsPerRing;

  const positions = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  const tmpCol = new THREE.Color();
  const highCol = new THREE.Color(palette.inlandHigh);
  const texScale = 0.035;

  for (let ri = 0; ri < ringCount; ri++) {
    const ring = rings[ri];
    for (let ai = 0; ai <= angularSegments; ai++) {
      const u = ai / angularSegments;
      const angle = u * Math.PI * 2;
      const coastR = radiusFn(angle);
      const r = coastR * ring.t;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      let y = ring.y;
      // Add organic coastline micro-relief on outer/underside rings
      if (isFloatingSky && ri >= 6) {
        const crag =
          Math.sin(angle * 7 + ri * 1.3) * 0.55 + Math.cos(angle * 11 - ri * 0.8) * 0.35;
        y += crag;
      } else if (!isFloatingSky && ri >= 5 && ri <= 7) {
        y += Math.sin(angle * 9 + ri) * 0.04;
      }

      if (interiorElevationFn && ri <= 5) {
        const elev = interiorElevationFn(x, z, ring.t);
        y += elev;
      }

      const idx = ri * colsPerRing + ai;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      uvs[idx * 2] = x * texScale;
      uvs[idx * 2 + 1] = z * texScale;

      tmpCol.setHex(ring.col);
      if (interiorElevationFn && ri <= 4) {
        const elev = interiorElevationFn(x, z, ring.t);
        const hMix = THREE.MathUtils.clamp(elev / 2.2, 0, 0.75);
        tmpCol.lerp(highCol, hMix);
      } else if (ri <= 3) {
        // Subtle organic tonal variation across grass/sand
        const patch = 0.5 + 0.5 * Math.sin(x * 0.08 + z * 0.06) * Math.cos(x * 0.05 - z * 0.09);
        tmpCol.lerp(highCol, patch * 0.16);
      }

      colors[idx * 3] = tmpCol.r;
      colors[idx * 3 + 1] = tmpCol.g;
      colors[idx * 3 + 2] = tmpCol.b;
    }
  }

  const indices: number[] = [];
  for (let ri = 0; ri < ringCount - 1; ri++) {
    for (let ai = 0; ai < angularSegments; ai++) {
      const a = ri * colsPerRing + ai;
      const b = ri * colsPerRing + ai + 1;
      const c = (ri + 1) * colsPerRing + ai;
      const d = (ri + 1) * colsPerRing + ai + 1;
      // Winding order facing UP (+Y) for top surface
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    map: groundTex ?? undefined,
    vertexColors: true,
    roughness,
    metalness,
  });

  const islandMesh = new THREE.Mesh(geo, mat);
  islandMesh.receiveShadow = true;
  islandMesh.castShadow = isFloatingSky;
  islandGroup.add(islandMesh);

  // Build organic Shoreline Surf Foam / Celestial Golden Edge Ribbon tracing the exact coastline!
  const foamSegs = angularSegments;
  const foamVerts = new Float32Array((foamSegs + 1) * 2 * 3);
  const foamIndices: number[] = [];
  const foamY = isFloatingSky ? -0.04 : waterLevel + 0.055;
  const innerFrac = isFloatingSky ? 0.945 : 0.985;
  const outerFrac = isFloatingSky ? 1.005 : 1.065;

  for (let ai = 0; ai <= foamSegs; ai++) {
    const angle = (ai / foamSegs) * Math.PI * 2;
    const coastR = radiusFn(angle);
    const wave = Math.sin(angle * 13) * 0.012;
    const rIn = coastR * (innerFrac + wave);
    const rOut = coastR * (outerFrac + wave);

    const i0 = ai * 2;
    const i1 = ai * 2 + 1;

    foamVerts[i0 * 3] = Math.cos(angle) * rIn;
    foamVerts[i0 * 3 + 1] = foamY;
    foamVerts[i0 * 3 + 2] = Math.sin(angle) * rIn;

    foamVerts[i1 * 3] = Math.cos(angle) * rOut;
    foamVerts[i1 * 3 + 1] = foamY;
    foamVerts[i1 * 3 + 2] = Math.sin(angle) * rOut;

    if (ai < foamSegs) {
      foamIndices.push(i0, i0 + 2, i1);
      foamIndices.push(i0 + 2, i1 + 2, i1);
    }
  }

  const foamGeo = new THREE.BufferGeometry();
  foamGeo.setAttribute('position', new THREE.BufferAttribute(foamVerts, 3));
  foamGeo.setIndex(foamIndices);
  foamGeo.computeVertexNormals();

  const foamMat = new THREE.MeshStandardMaterial({
    color: palette.foam,
    emissive: isFloatingSky ? 0xf59e0b : 0xbae6fd,
    emissiveIntensity: isFloatingSky ? 0.35 : 0.22,
    roughness: isFloatingSky ? 0.25 : 0.4,
    metalness: isFloatingSky ? 0.78 : 0.05,
    transparent: !isFloatingSky,
    opacity: isFloatingSky ? 1.0 : 0.78,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const foamMesh = new THREE.Mesh(foamGeo, foamMat);
  islandGroup.add(foamMesh);

  return { islandGroup, foamMesh };
}

/**
 * Helper to build sculpted natural World Map islands with realistic mountain ridges,
 * coves, peninsulas, and matching height query so all 20 beacons sit cleanly on land.
 */
export interface WorldMapIslandDef {
  arcId: ArcId;
  centerX: number;
  centerZ: number;
  baseY: number;
  baseRadius: number;
  spec: IslandShapeSpec;
  peaks: { x: number; z: number; height: number; spread: number }[];
}

export const WORLD_MAP_ISLANDS: Record<ArcId, WorldMapIslandDef> = {
  // Pulau 1 (SW): Elongated volcanic tropical island spanning Lv 1–5
  pantai_cakrawala: {
    arcId: 'pantai_cakrawala',
    centerX: -14.8,
    centerZ: 8.8,
    baseY: 1.0,
    baseRadius: 10.6,
    spec: {
      aspectX: 1.18,
      aspectZ: 0.94,
      rotation: -0.22,
      harmonics: [
        { freq: 2, amp: 0.12, phase: 0.4 },
        { freq: 3, amp: 0.14, phase: 1.1 },
        { freq: 5, amp: 0.08, phase: 2.3 },
        { freq: 7, amp: 0.045, phase: 0.2 },
      ],
      coves: [
        { angle: -0.25, width: 0.42, depth: 0.26 }, // East lagoon bay
        { angle: 2.45, width: 0.38, depth: 0.22 }, // SW harbor cove
      ],
      capes: [
        { angle: 0.72, width: 0.38, length: 0.22 }, // SE headland (Lv3)
        { angle: -1.35, width: 0.42, length: 0.20 }, // North ridge (Lv4/5)
        { angle: 2.95, width: 0.38, length: 0.18 }, // West point (Lv2)
      ],
    },
    peaks: [
      { x: -1.8, z: -1.4, height: 2.4, spread: 3.4 },
      { x: 2.6, z: 0.6, height: 1.2, spread: 2.8 },
    ],
  },

  // Pulau 2 (NW): Sweeping crescent desert continent spanning Lv 6–10
  gurun_aksara: {
    arcId: 'gurun_aksara',
    centerX: -14.4,
    centerZ: -11.0,
    baseY: 1.0,
    baseRadius: 10.8,
    spec: {
      aspectX: 1.24,
      aspectZ: 0.92,
      rotation: 0.18,
      harmonics: [
        { freq: 2, amp: 0.11, phase: -0.3 },
        { freq: 3, amp: 0.13, phase: 2.4 },
        { freq: 4, amp: 0.09, phase: 0.8 },
        { freq: 6, amp: 0.05, phase: 1.7 },
      ],
      coves: [
        { angle: 1.35, width: 0.44, depth: 0.28 }, // Southern desert gulf
        { angle: -0.78, width: 0.38, depth: 0.22 }, // NE canyon bay
      ],
      capes: [
        { angle: 0.36, width: 0.42, length: 0.24 }, // East oasis peninsula (Lv7)
        { angle: -1.95, width: 0.42, length: 0.22 }, // North pyramid cape (Lv10)
        { angle: 3.0, width: 0.40, length: 0.20 }, // West dune cape (Lv9)
      ],
    },
    peaks: [
      { x: -2.4, z: -2.0, height: 1.9, spread: 3.6 },
      { x: 2.8, z: -0.5, height: 1.3, spread: 2.9 },
    ],
  },

  // Pulau 3 (SE): Multi-peninsula harbor & sea-canal island spanning Lv 11–15
  kota_kanal: {
    arcId: 'kota_kanal',
    centerX: 16.4,
    centerZ: 9.8,
    baseY: 1.0,
    baseRadius: 10.9,
    spec: {
      aspectX: 1.22,
      aspectZ: 0.90,
      rotation: -0.15,
      harmonics: [
        { freq: 2, amp: 0.10, phase: 0.2 },
        { freq: 3, amp: 0.14, phase: -0.8 },
        { freq: 5, amp: 0.085, phase: 1.5 },
        { freq: 8, amp: 0.04, phase: 2.6 },
      ],
      coves: [
        { angle: 1.48, width: 0.38, depth: 0.26 }, // Central south sea canal
        { angle: -1.85, width: 0.40, depth: 0.25 }, // NW shipyard fjord
      ],
      capes: [
        { angle: 0.28, width: 0.42, length: 0.24 }, // East academy cape (Lv14)
        { angle: -0.68, width: 0.40, length: 0.20 }, // NE waterfall point (Lv15)
        { angle: 2.75, width: 0.42, length: 0.22 }, // West gondola point (Lv11)
      ],
    },
    peaks: [
      { x: 1.2, z: -1.2, height: 1.5, spread: 3.4 },
      { x: -3.2, z: 1.8, height: 1.1, spread: 2.6 },
    ],
  },

  // Pulau 4 (NE): Winged jagged floating sky massif spanning Lv 16–20
  benteng_awan: {
    arcId: 'benteng_awan',
    centerX: 20.2,
    centerZ: -12.2,
    baseY: 4.0,
    baseRadius: 10.6,
    spec: {
      aspectX: 1.22,
      aspectZ: 0.92,
      rotation: 0.12,
      harmonics: [
        { freq: 2, amp: 0.12, phase: 0.1 },
        { freq: 3, amp: 0.13, phase: -1.4 },
        { freq: 5, amp: 0.09, phase: 0.9 },
        { freq: 8, amp: 0.05, phase: 2.2 },
      ],
      coves: [
        { angle: 1.42, width: 0.40, depth: 0.26 },
        { angle: -1.48, width: 0.36, depth: 0.22 },
      ],
      capes: [
        { angle: 0.35, width: 0.42, length: 0.24 }, // East wing (Lv18)
        { angle: -0.68, width: 0.40, length: 0.22 }, // NE citadel wing (Lv19)
        { angle: -2.42, width: 0.42, length: 0.22 }, // NW peak wing (Lv20)
        { angle: 2.38, width: 0.40, length: 0.20 }, // SW crystal gate (Lv16)
      ],
    },
    peaks: [
      { x: -1.5, z: -1.8, height: 1.8, spread: 3.2 },
      { x: 3.0, z: -0.6, height: 1.4, spread: 2.8 },
    ],
  },
};

export function sampleWorldMapPeakHeight(def: WorldMapIslandDef, localX: number, localZ: number, normR: number): number {
  const edgeFade = THREE.MathUtils.clamp(1 - Math.max(0, (normR - 0.62) / 0.28), 0, 1);
  let h = 0;
  for (let i = 0; i < def.peaks.length; i++) {
    const p = def.peaks[i];
    const d2 = (localX - p.x) ** 2 + (localZ - p.z) ** 2;
    h += p.height * Math.exp(-d2 / (p.spread * p.spread));
  }
  // Gentle rolling topographic terrain
  h += (Math.sin(localX * 0.45) * Math.cos(localZ * 0.45) * 0.28 + 0.28) * edgeFade;
  return h * edgeFade;
}

/**
 * Computes the exact surface Y on a sculpted World Map island for any world (x, z),
 * so every level beacon sits squarely on the terrain.
 */
export function getWorldMapSurfaceY(arcId: ArcId, worldX: number, worldZ: number): number {
  const def = WORLD_MAP_ISLANDS[arcId];
  const lx = worldX - def.centerX;
  const lz = worldZ - def.centerZ;
  const ang = Math.atan2(lz, lx);
  const coastR = evalCoastRadius(ang, def.baseRadius, def.spec);
  const normR = Math.hypot(lx, lz) / Math.max(1, coastR);
  const elev = sampleWorldMapPeakHeight(def, lx, lz, Math.min(normR, 0.92));
  return def.baseY + elev;
}
