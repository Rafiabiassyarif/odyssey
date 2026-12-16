import type { ArcId } from '../types/game.ts';

export interface HarmonicTerm {
  freq: number;
  amp: number;
  phase: number;
}

export interface IslandShapeSpec {
  aspectX: number;
  aspectZ: number;
  rotation: number;
  harmonics: HarmonicTerm[];
  coves: { angle: number; width: number; depth: number }[];
  capes: { angle: number; width: number; length: number }[];
}

/**
 * Distinct non-circular geographic silhouettes for each Nusantara island arc
 * (bays, coves, headlands, and elongated peninsulas—never round discs).
 * Pure math module (no Three.js dependency) so client, Admin preview, server, and tests share identical geometry.
 */
export const EXPLORATION_SHAPES: Record<ArcId, IslandShapeSpec> = {
  // Pulau 1: Elongated tropical volcanic island (Sumatra/Bali-inspired) with SW harbor bay & E headland
  pantai_cakrawala: {
    aspectX: 1.14,
    aspectZ: 0.92,
    rotation: 0.08,
    harmonics: [
      { freq: 2, amp: 0.08, phase: 0.15 },
      { freq: 3, amp: 0.11, phase: 0.7 },
      { freq: 5, amp: 0.065, phase: 1.9 },
      { freq: 7, amp: 0.038, phase: 0.4 },
      { freq: 11, amp: 0.018, phase: 2.3 },
    ],
    coves: [
      { angle: 2.25, width: 0.42, depth: 0.24 }, // Deep SW lagoon cove
      { angle: -0.95, width: 0.36, depth: 0.2 }, // NE rocky bay
      { angle: 0.88, width: 0.32, depth: 0.16 }, // SE sandy inlet
    ],
    capes: [
      { angle: 0.02, width: 0.34, length: 0.16 }, // East Boss Cape
      { angle: 3.05, width: 0.36, length: 0.15 }, // West Harbor Peninsula
      { angle: -2.05, width: 0.35, length: 0.14 }, // NW Jungle Point
    ],
  },
  // Pulau 2: Wind-carved desert landmass with dramatic canyon inlets & twin sandstone promontories
  gurun_aksara: {
    aspectX: 1.12,
    aspectZ: 0.94,
    rotation: -0.06,
    harmonics: [
      { freq: 2, amp: 0.09, phase: -0.25 },
      { freq: 3, amp: 0.12, phase: 2.1 },
      { freq: 4, amp: 0.075, phase: 0.9 },
      { freq: 7, amp: 0.042, phase: 1.6 },
      { freq: 10, amp: 0.02, phase: 0.3 },
    ],
    coves: [
      { angle: -2.45, width: 0.38, depth: 0.22 }, // NW canyon bay
      { angle: 1.15, width: 0.4, depth: 0.23 }, // S oasis fjord
      { angle: -0.62, width: 0.3, depth: 0.15 }, // NE dry inlet
    ],
    capes: [
      { angle: 0.0, width: 0.35, length: 0.17 },
      { angle: 3.1, width: 0.38, length: 0.15 },
      { angle: -1.45, width: 0.34, length: 0.16 },
    ],
  },
  // Pulau 3: Multi-fingered harbor archipelago with deep sea-canal bays & seawall peninsulas
  kota_kanal: {
    aspectX: 1.1,
    aspectZ: 0.95,
    rotation: 0.04,
    harmonics: [
      { freq: 3, amp: 0.1, phase: 1.2 },
      { freq: 4, amp: 0.095, phase: -0.4 },
      { freq: 6, amp: 0.06, phase: 2.5 },
      { freq: 9, amp: 0.032, phase: 0.8 },
    ],
    coves: [
      { angle: 1.65, width: 0.34, depth: 0.25 }, // Grand South Sea Canal
      { angle: -1.55, width: 0.32, depth: 0.23 }, // North Shipyard Bay
      { angle: 2.65, width: 0.28, depth: 0.15 },
      { angle: -0.58, width: 0.28, depth: 0.16 },
    ],
    capes: [
      { angle: 0.02, width: 0.36, length: 0.16 },
      { angle: 3.06, width: 0.36, length: 0.16 },
      { angle: 0.72, width: 0.32, length: 0.18 },
      { angle: -2.25, width: 0.32, length: 0.15 },
    ],
  },
  // Pulau 4: Winged celestial floating massif with jagged crystal promontories
  benteng_awan: {
    aspectX: 1.15,
    aspectZ: 0.92,
    rotation: -0.05,
    harmonics: [
      { freq: 2, amp: 0.1, phase: 0.05 },
      { freq: 3, amp: 0.11, phase: -1.1 },
      { freq: 5, amp: 0.07, phase: 0.6 },
      { freq: 8, amp: 0.045, phase: 1.4 },
      { freq: 12, amp: 0.022, phase: 2.1 },
    ],
    coves: [
      { angle: 1.35, width: 0.36, depth: 0.22 },
      { angle: -1.35, width: 0.36, depth: 0.22 },
      { angle: 2.38, width: 0.3, depth: 0.17 },
    ],
    capes: [
      { angle: 0.0, width: 0.36, length: 0.18 },
      { angle: 3.08, width: 0.38, length: 0.16 },
      { angle: -0.78, width: 0.3, length: 0.16 },
      { angle: 0.78, width: 0.3, length: 0.16 },
    ],
  },
};

function wrapAngleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Evaluates a natural organic coastline radius at polar angle `angle` (atan2(z, x)).
 */
export function evalCoastRadius(angle: number, baseRadius: number, spec: IslandShapeSpec): number {
  const a = angle - spec.rotation;
  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  // Elliptical base stretch
  const ellip = 1 / Math.sqrt((cosA / spec.aspectX) ** 2 + (sinA / spec.aspectZ) ** 2);

  let mod = 1.0;
  for (let i = 0; i < spec.harmonics.length; i++) {
    const h = spec.harmonics[i];
    mod += Math.sin(a * h.freq + h.phase) * h.amp;
  }

  for (let i = 0; i < spec.coves.length; i++) {
    const c = spec.coves[i];
    const diff = wrapAngleDiff(angle, c.angle);
    const t = diff / c.width;
    mod -= c.depth * Math.exp(-t * t * 1.45);
  }

  for (let i = 0; i < spec.capes.length; i++) {
    const p = spec.capes[i];
    const diff = wrapAngleDiff(angle, p.angle);
    const t = diff / p.width;
    mod += p.length * Math.exp(-t * t * 1.6);
  }

  return baseRadius * ellip * Math.max(0.58, Math.min(1.38, mod));
}

export const EXPLORATION_BASE_RADIUS = 64;

export function getExplorationCoastRadius(angle: number, arcId: ArcId): number {
  return evalCoastRadius(angle, EXPLORATION_BASE_RADIUS, EXPLORATION_SHAPES[arcId]);
}

export function getExplorationPlayableRadius(angle: number, arcId: ArcId): number {
  // Stay comfortably inland from the sloping sandy surf edge
  return getExplorationCoastRadius(angle, arcId) * 0.87;
}

export function getBattleCoastRadius(angle: number, arcId: ArcId): number {
  return evalCoastRadius(angle, 16.5, EXPLORATION_SHAPES[arcId]);
}

/**
 * Returns normalized 2D SVG polygon points for the Exploration Mini-Radar,
 * matching the exact 3D organic island coastline & shallow beach shelf.
 */
export function buildRadarIslandPolygon(
  arcId: ArcId,
  scaleFactor = 1.0,
  center = 54,
  worldMax = 84,
  radarMax = 47,
  samples = 72
): string {
  const pts: string[] = [];
  for (let i = 0; i < samples; i++) {
    const ang = (i / samples) * Math.PI * 2;
    const r = getExplorationCoastRadius(ang, arcId) * scaleFactor;
    const wx = Math.cos(ang) * r;
    const wz = Math.sin(ang) * r;
    const sx = center + (wx / worldMax) * radarMax;
    const sy = center + (wz / worldMax) * radarMax;
    pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
  }
  return pts.join(' ');
}
