import * as THREE from 'three';
import type {
  IconicMonumentArchetype,
  TraditionalHouseArchetype,
} from '../data/indonesiaLandmarks';
import type { CultureHousePartId } from '../data/cultureScenes/types';
import { createContactShadow } from './engine';

export type RumohAcehPartId = CultureHousePartId;

export interface RumohAcehInteractiveController {
  /** Clickable / raycastable 3D roots tagged with userData.culturePart */
  clickableRoots: THREE.Object3D[];
  /** Local positions of the 5 stair rungs so the 3D player avatar can step up cleanly */
  rungLocalPositions: [number, number, number][];
  /** Updates glow highlights, climbed rungs, 3D rain outside the kolong, and carving zoom smoothly */
  update: (params: {
    elapsed: number;
    dt: number;
    highlightPart: RumohAcehPartId | null;
    stairCount: number;
    rainActive: boolean;
    ukiranZoomed: boolean;
  }) => void;
}

export interface Landmark3DBuild {
  group: THREE.Group;
  beaconRing: THREE.Mesh;
  emblemCrystal: THREE.Mesh;
  collisionRadius: number;
  rumohAcehInteractive?: RumohAcehInteractiveController;
}

let rumbiaThatchTex: THREE.CanvasTexture | null = null;
let acehCarvingTex: THREE.CanvasTexture | null = null;
let batakGorgaTex: THREE.CanvasTexture | null = null;

function getBatakGorgaTexture(): THREE.CanvasTexture {
  if (batakGorgaTex) return batakGorgaTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Authentic Batak Gorga three-color palette: black (hitam), red (merah), white (putih)
  ctx.fillStyle = '#181414';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 12;
  ctx.strokeRect(12, 12, 488, 232);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 460, 204);

  // Rhythmic Gorga spiral & geometric vine patterns in red & white on black wood
  for (let x = 72; x <= 440; x += 92) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, 128, 36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, 128, 22, 0.3, Math.PI * 1.85);
    ctx.stroke();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(x, 128, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(x, 128, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top & bottom triangular Gorga border teeth
  for (let x = 32; x < 480; x += 24) {
    ctx.fillStyle = (x / 24) % 2 === 0 ? '#dc2626' : '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x + 12, 52);
    ctx.lineTo(x + 24, 30);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, 226);
    ctx.lineTo(x + 12, 204);
    ctx.lineTo(x + 24, 226);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  batakGorgaTex = tex;
  return tex;
}

let torajaPassuraTex: THREE.CanvasTexture | null = null;

function getTorajaPassuraCarvingTexture(): THREE.CanvasTexture {
  if (torajaPassuraTex) return torajaPassuraTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Classic Toraja Pa'ssura 4-color palette: hitam (#181414), merah (#b91c1c), kuning (#facc15), putih (#f8fafc)
  ctx.fillStyle = '#181414';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 464, 208);

  // Rhythmic Pa'ssura geometric sun/buffalo-horn & diamond motifs
  for (let x = 80; x <= 432; x += 88) {
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, 128, 34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(x, 98);
    ctx.lineTo(x + 28, 128);
    ctx.lineTo(x, 158);
    ctx.lineTo(x - 28, 128);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#facc15';
    for (let r = 0; r < 8; r++) {
      const ang = (r / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * 16, 128 + Math.sin(ang) * 16);
      ctx.lineTo(x + Math.cos(ang) * 32, 128 + Math.sin(ang) * 32);
      ctx.lineTo(x + Math.cos(ang + 0.25) * 20, 128 + Math.sin(ang + 0.25) * 20);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(x, 128, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let x = 32; x < 480; x += 24) {
    ctx.fillStyle = (x / 24) % 2 === 0 ? '#facc15' : '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x + 12, 50);
    ctx.lineTo(x + 24, 30);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  torajaPassuraTex = tex;
  return tex;
}

function getRumbiaThatchTexture(): THREE.CanvasTexture {
  if (rumbiaThatchTex) return rumbiaThatchTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#5c4327';
  ctx.fillRect(0, 0, 256, 256);

  // Layered horizontal sago-palm thatch rows (atap daun rumbia)
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    ctx.fillStyle = row % 2 === 0 ? '#6f5130' : '#4f3920';
    ctx.fillRect(0, y, 256, 14);
    ctx.fillStyle = '#3b2916';
    ctx.fillRect(0, y + 13, 256, 3);

    // Fine vertical thatch fiber strands
    for (let x = 0; x < 256; x += 5) {
      ctx.strokeStyle = (x + row * 7) % 15 === 0 ? '#8c693e' : '#3f2d19';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ((row % 3) - 1) * 1.5, y + 14);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  rumbiaThatchTex = tex;
  return tex;
}

function getAcehCarvingTexture(): THREE.CanvasTexture {
  if (acehCarvingTex) return acehCarvingTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Rich dark teak carved wood background
  ctx.fillStyle = '#3e1f10';
  ctx.fillRect(0, 0, 512, 256);

  // Double carved gold-ochre frame
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 460, 204);

  // Repeating Aceh floral-geometric Bungong & Awan Meucanek inspired vine medallions
  const drawMedallion = (cx: number, cy: number, r: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#f59e0b';
    ctx.fillStyle = '#78350f';
    ctx.lineWidth = 3;

    // 8 petals
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.56, r * 0.22, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#fcd34d';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  [112, 256, 400].forEach((cx) => drawMedallion(cx, 128, 56));

  // Decorative carved vine scrolls top & bottom
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  for (let x = 44; x <= 468; x += 28) {
    ctx.beginPath();
    ctx.arc(x, 48, 10, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, 208, 10, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  acehCarvingTex = tex;
  return tex;
}

let jamGadangClockTex: THREE.CanvasTexture | null = null;

function getJamGadangClockTexture(): THREE.CanvasTexture {
  if (jamGadangClockTex) return jamGadangClockTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#faf6ea';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 102, 0, Math.PI * 2);
  ctx.stroke();

  // Authentic Jam Gadang Roman numerals with iconic "IIII" for 4!
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  numerals.forEach((txt, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(txt, 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
  });

  // Clock hands (10:10)
  ctx.strokeStyle = '#0f172a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(86, 98);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(176, 86);
  ctx.stroke();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(128, 128, 9, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  jamGadangClockTex = tex;
  return tex;
}

/**
 * Helper to create a curved Indonesian buffalo-horn / boat-shaped roof (Gonjong / Tongkonan).
 */
function createCurvedHornRoof(
  spanX: number,
  depthZ: number,
  peakRise: number,
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(spanX, 0.36, depthZ, 18, 2, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = x / (spanX * 0.5); // -1..1
    const nz = Math.abs(z) / (depthZ * 0.5); // 0..1
    const hornSweep = nx * nx * peakRise;
    const ridgeLift = (1 - nz) * 1.15;
    // Slight taper near tips for iconic sharp Gonjong / Tongkonan silhouette
    const zTaper = 1 - Math.abs(nx) * 0.32;
    pos.setZ(i, z * zTaper);
    pos.setY(i, y + hornSweep + ridgeLift);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds an authentic, composite 10–18 part 3D Indonesian Traditional House or Iconic Monument
 * grounded at y = 0 with glowing visit beacon ring & floating crystal emblem!
 */
export function buildIndonesianLandmark3D(
  archetype: TraditionalHouseArchetype | IconicMonumentArchetype,
  accentHex = 0xf59e0b
): Landmark3DBuild {
  const group = new THREE.Group();
  let collisionRadius = 3.4;
  let crystalY = 6.2;

  const woodDark = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
  const woodWarm = new THREE.MeshStandardMaterial({ color: 0x7c3f1c, roughness: 0.78 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.58 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.84 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
  const darkAndesite = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.9 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.08 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.94 });
  const ijukMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.92 });
  const roofSilverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.36, metalness: 0.62 });
  const glowWindowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });

  let rumohAcehInteractive: RumohAcehInteractiveController | undefined;

  if (archetype === 'rumoh_aceh') {
    // 0. RUMOH ACEH (Stage 1 — Aceh) — Authentic elongated wooden stilt house,
    // straight gable rumbia thatch roof, round wooden stilts, 5-rung front stairs,
    // airy shaded kolong, zoomable Aceh floral carving wall, and 3D rain shelter demo!
    collisionRadius = 4.2;
    crystalY = 7.25;
    group.add(createContactShadow(5.4));

    const rumbiaMat = new THREE.MeshStandardMaterial({
      map: getRumbiaThatchTexture(),
      roughness: 0.94,
    });
    const carvingMat = new THREE.MeshStandardMaterial({
      map: getAcehCarvingTexture(),
      roughness: 0.62,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    const teakPlankMat = new THREE.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.82 });
    const roundPillarMat = new THREE.MeshStandardMaterial({ color: 0x4c2612, roughness: 0.84 });
    const stonePadMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });

    // === 1. ROUND WOODEN PILLARS (Tiang Bulat) + STONE PADS (Umpak) ===
    const pillarXs = [-3.0, -1.0, 1.0, 3.0];
    const pillarZs = [-1.55, 0, 1.55];
    pillarXs.forEach((px) => {
      pillarZs.forEach((pz) => {
        const umpak = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 10), stonePadMat);
        umpak.position.set(px, 0.08, pz);
        umpak.receiveShadow = true;
        const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.17, 2.28, 12), roundPillarMat);
        tiang.position.set(px, 1.24, pz);
        tiang.castShadow = true;
        tiang.receiveShadow = true;
        group.add(umpak, tiang);
      });
    });

    // Cross floor beams supporting the raised platform at y = 2.38
    [-1.55, 0, 1.55].forEach((bz) => {
      const longBeam = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.2, 0.22), woodDark);
      longBeam.position.set(0, 2.36, bz);
      longBeam.castShadow = true;
      group.add(longBeam);
    });
    const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.16, 3.9), woodWarm);
    floorDeck.position.set(0, 2.48, 0);
    floorDeck.castShadow = true;
    floorDeck.receiveShadow = true;
    group.add(floorDeck);

    // === 2. KOLONG (Spacious dry shaded area underneath the stilt floor) ===
    const kolongGroup = new THREE.Group();
    kolongGroup.userData.culturePart = 'kolong';

    const kolongFloorMat = new THREE.MeshStandardMaterial({
      color: 0xd6b88d,
      roughness: 0.92,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    const kolongFloor = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.08, 3.5), kolongFloorMat);
    kolongFloor.position.set(0, 0.04, 0);
    kolongFloor.receiveShadow = true;
    kolongFloor.userData.culturePart = 'kolong';
    kolongGroup.add(kolongFloor);

    // Traditional wooden balai-balai seating bench in the shaded kolong
    const benchTopMat = new THREE.MeshStandardMaterial({
      color: 0x925429,
      roughness: 0.8,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 1.1), benchTopMat);
    benchTop.position.set(2.0, 0.56, -0.35);
    benchTop.castShadow = true;
    benchTop.userData.culturePart = 'kolong';
    kolongGroup.add(benchTop);
    [
      [1.15, -0.8],
      [2.85, -0.8],
      [1.15, 0.1],
      [2.85, 0.1],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.52, 8), woodDark);
      leg.position.set(lx, 0.28, lz);
      leg.userData.culturePart = 'kolong';
      kolongGroup.add(leg);
    });

    // Soft glowing ground halo inside kolong (lights up when kolong is highlighted or rain falls)
    const kolongGlowMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.0,
    });
    const kolongGlowRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.48, 32), kolongGlowMat);
    kolongGlowRing.rotation.x = -Math.PI / 2;
    kolongGlowRing.position.set(0, 0.1, 0.2);
    kolongGlowRing.userData.culturePart = 'kolong';
    kolongGroup.add(kolongGlowRing);

    // Generous invisible tap target covering the kolong interior so mobile taps always register
    const kolongHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.0, 2.8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    kolongHitbox.position.set(0, 1.1, 0);
    kolongHitbox.userData.culturePart = 'kolong';
    kolongGroup.add(kolongHitbox);
    group.add(kolongGroup);

    // === 3. ELONGATED TIMBER HOUSE BODY & LOW TRADITIONAL ENTRY DOOR ===
    const hallBody = new THREE.Mesh(new THREE.BoxGeometry(6.9, 1.95, 3.6), teakPlankMat);
    hallBody.position.set(0, 3.52, 0);
    hallBody.castShadow = true;
    hallBody.receiveShadow = true;
    group.add(hallBody);

    // Decorative timber belt beams along facade
    const beltLow = new THREE.Mesh(new THREE.BoxGeometry(7.04, 0.16, 3.74), woodDark);
    beltLow.position.set(0, 2.66, 0);
    const beltHigh = new THREE.Mesh(new THREE.BoxGeometry(7.08, 0.18, 3.78), woodDark);
    beltHigh.position.set(0, 4.46, 0);
    group.add(beltLow, beltHigh);

    // Front entry verandah doorway (center) + warm side windows
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.38, 0.18), woodDark);
    doorFrame.position.set(0, 3.24, 1.8);
    const doorInterior = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 1.18, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x261209, roughness: 0.9 })
    );
    doorInterior.position.set(0, 3.2, 1.85);
    group.add(doorFrame, doorInterior);

    [2.15].forEach((wx) => {
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.88, 0.16), woodDark);
      wFrame.position.set(wx, 3.55, 1.8);
      const wGlow = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.66, 0.12), glowWindowMat);
      wGlow.position.set(wx, 3.55, 1.84);
      group.add(wFrame, wGlow);
    });

    // === 4. UKIRAN DINDING (Interactive carved wooden wall panel that enlarges on touch!) ===
    const ukiranGroup = new THREE.Group();
    ukiranGroup.position.set(-2.05, 3.5, 1.88);
    ukiranGroup.userData.culturePart = 'ukiran';

    const ukiranFrameMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.55,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    const ukiranBackFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.18, 0.14), ukiranFrameMat);
    ukiranBackFrame.castShadow = true;
    ukiranBackFrame.userData.culturePart = 'ukiran';

    const ukiranFace = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.0, 0.16), carvingMat);
    ukiranFace.position.z = 0.02;
    ukiranFace.userData.culturePart = 'ukiran';

    const ukiranRimMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.0,
    });
    const ukiranRim = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.32, 0.06), ukiranRimMat);
    ukiranRim.position.z = -0.02;
    ukiranRim.userData.culturePart = 'ukiran';

    ukiranGroup.add(ukiranBackFrame, ukiranFace, ukiranRim);
    group.add(ukiranGroup);

    // === 5. TANGGA DEPAN (Front stairs with 5 individually countable glowing rungs!) ===
    const tanggaGroup = new THREE.Group();
    tanggaGroup.userData.culturePart = 'tangga';

    const stringerMat = new THREE.MeshStandardMaterial({
      color: 0x4c2612,
      roughness: 0.82,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    // Left and right sloped stair beams from (z=3.65, y=0) to (z=1.9, y=2.48)
    [-0.56, 0.56].forEach((sx) => {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.12, 0.18), stringerMat);
      stringer.position.set(sx, 1.24, 2.78);
      stringer.rotation.x = -0.61;
      stringer.castShadow = true;
      stringer.userData.culturePart = 'tangga';
      tanggaGroup.add(stringer);

      // Gentle wooden handrail along stairs
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.85, 8), woodWarm);
      rail.position.set(sx, 1.88, 2.84);
      rail.rotation.x = -0.61;
      rail.userData.culturePart = 'tangga';
      tanggaGroup.add(rail);
    });

    // 5 odd-numbered front rungs (anak tangga ganjil: 1, 2, 3, 4, 5)
    const tanggaRungs: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
    const rungLocalPositions: [number, number, number][] = [];
    const numRungs = 5;
    for (let i = 0; i < numRungs; i++) {
      const frac = (i + 0.65) / numRungs; // evenly spaced up the stair slope
      const ry = 0.25 + frac * 2.15;
      const rz = 3.55 - frac * 1.56;
      const rungMat = new THREE.MeshStandardMaterial({
        color: 0x9a5b2d,
        roughness: 0.68,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
      });
      const rungMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.11, 0.3), rungMat);
      rungMesh.position.set(0, ry, rz);
      rungMesh.castShadow = true;
      rungMesh.receiveShadow = true;
      rungMesh.userData.culturePart = 'tangga';
      rungMesh.userData.rungIndex = i;
      tanggaGroup.add(rungMesh);
      tanggaRungs.push({ mesh: rungMesh, mat: rungMat });
      rungLocalPositions.push([0, ry + 0.08, rz + 0.05]);
    }

    // Generous clickable hitbox around the front stairs
    const tanggaHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 2.8, 2.2),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    tanggaHitbox.position.set(0, 1.35, 2.85);
    tanggaHitbox.userData.culturePart = 'tangga';
    tanggaGroup.add(tanggaHitbox);
    group.add(tanggaGroup);

    // === 6. STRAIGHT GABLE RUMBIA THATCH ROOF (Atap Pelana Lurus dari Daun Rumbia) ===
    const roofGroup = new THREE.Group();
    roofGroup.position.set(0, 4.46, 0);

    // Front and back straight sloped thatch planes meeting at a straight ridge
    const roofSlopeLen = 3.15;
    const roofWidth = 8.4;
    const roofAngle = 0.72; // steep tropical Aceh gable pitch to shed heavy rain!
    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(roofWidth, 0.18, roofSlopeLen), rumbiaMat);
    frontSlope.position.set(0, 1.06, 1.15);
    frontSlope.rotation.x = roofAngle;
    frontSlope.castShadow = true;
    frontSlope.receiveShadow = true;

    const backSlope = new THREE.Mesh(new THREE.BoxGeometry(roofWidth, 0.18, roofSlopeLen), rumbiaMat);
    backSlope.position.set(0, 1.06, -1.15);
    backSlope.rotation.x = -roofAngle;
    backSlope.castShadow = true;
    backSlope.receiveShadow = true;

    // Straight ridge beam cap (bubungan lurus — NOT curved!)
    const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, roofWidth + 0.16, 8), woodDark);
    ridgeCap.rotation.z = Math.PI / 2;
    ridgeCap.position.set(0, 2.15, 0);

    // Triangular carved Tulak Angen gable ends on left & right
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-2.1, 0);
    gableShape.lineTo(2.1, 0);
    gableShape.lineTo(0, 2.08);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.16, bevelEnabled: false });
    const leftGable = new THREE.Mesh(gableGeo, teakPlankMat);
    leftGable.rotation.y = Math.PI / 2;
    leftGable.position.set(-3.55, 0, 0);
    const rightGable = new THREE.Mesh(gableGeo, teakPlankMat);
    rightGable.rotation.y = Math.PI / 2;
    rightGable.position.set(3.4, 0, 0);

    // Carved gold finials at both straight gable peaks
    [-4.18, 4.18].forEach((gx) => {
      const finial = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), goldMat);
      finial.position.set(gx, 2.32, 0);
      finial.rotation.z = gx < 0 ? 0.18 : -0.18;
      roofGroup.add(finial);
    });

    roofGroup.add(frontSlope, backSlope, ridgeCap, leftGable, rightGable);
    group.add(roofGroup);

    // === 7. 3D RAIN EFFECT AROUND RUMOH ACEH (Leaves the kolong completely dry!) ===
    const rainGroup = new THREE.Group();
    rainGroup.visible = false;
    const dropMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.72,
    });
    const dropGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.72, 4);
    const rainDrops: { mesh: THREE.Mesh; speed: number; baseX: number; baseZ: number }[] = [];
    for (let i = 0; i < 84; i++) {
      const angle = (i / 84) * Math.PI * 2 + (i % 7) * 0.14;
      const ringRadius = 4.35 + (i % 5) * 0.85;
      const bx = Math.cos(angle) * ringRadius * 1.15;
      const bz = Math.sin(angle) * ringRadius * 0.85;
      const drop = new THREE.Mesh(dropGeo, dropMat);
      drop.position.set(bx, 0.8 + ((i * 1.37) % 8.2), bz);
      drop.rotation.z = 0.08;
      rainGroup.add(drop);
      rainDrops.push({ mesh: drop, speed: 9.5 + (i % 4) * 1.6, baseX: bx, baseZ: bz });
    }
    group.add(rainGroup);

    // Pre-allocated state & reusable colors (zero allocations per frame!)
    const goldColor = new THREE.Color(0xfbbf24);
    const emeraldColor = new THREE.Color(0x10b981);
    const blackColor = new THREE.Color(0x000000);
    let currentUkiranZoom = 0;
    const ukiranRestPos = new THREE.Vector3(-2.05, 3.5, 1.88);
    const ukiranZoomPos = new THREE.Vector3(-1.35, 2.35, 4.35);

    rumohAcehInteractive = {
      clickableRoots: [tanggaGroup, kolongGroup, ukiranGroup],
      rungLocalPositions,
      update: ({ elapsed, dt, highlightPart, stairCount, rainActive, ukiranZoomed }) => {
        const pulse = 0.55 + Math.sin(elapsed * 4.2) * 0.35;

        // 1. Tangga glow & step-by-step rung lights
        const tanggaActive = highlightPart === 'tangga';
        stringerMat.emissive.copy(tanggaActive ? goldColor : blackColor);
        stringerMat.emissiveIntensity = tanggaActive ? 0.35 * pulse : 0;

        for (let i = 0; i < tanggaRungs.length; i++) {
          const { mat } = tanggaRungs[i];
          if (i < stairCount) {
            // Climbed rung stays warmly lit in gold-emerald!
            mat.emissive.copy(emeraldColor);
            mat.emissiveIntensity = 0.72;
          } else if (tanggaActive && i === stairCount) {
            // Next rung pulses softly to invite tap/step
            mat.emissive.copy(goldColor);
            mat.emissiveIntensity = 0.55 + pulse * 0.55;
          } else if (tanggaActive) {
            mat.emissive.copy(goldColor);
            mat.emissiveIntensity = 0.25 * pulse;
          } else {
            mat.emissive.copy(blackColor);
            mat.emissiveIntensity = 0;
          }
        }

        // 2. Kolong soft glow + 3D falling rain outside the house
        const kolongActive = highlightPart === 'kolong';
        kolongFloorMat.emissive.copy(kolongActive ? emeraldColor : blackColor);
        kolongFloorMat.emissiveIntensity = kolongActive ? 0.32 * pulse : 0;
        benchTopMat.emissive.copy(kolongActive ? goldColor : blackColor);
        benchTopMat.emissiveIntensity = kolongActive ? 0.22 * pulse : 0;
        kolongGlowMat.opacity = kolongActive ? 0.38 + pulse * 0.35 : 0;
        kolongGlowRing.scale.setScalar(1 + Math.sin(elapsed * 3.2) * 0.05);

        rainGroup.visible = rainActive;
        if (rainActive) {
          for (let i = 0; i < rainDrops.length; i++) {
            const d = rainDrops[i];
            d.mesh.position.y -= d.speed * dt;
            if (d.mesh.position.y < 0.2) {
              d.mesh.position.y = 8.4;
              d.mesh.position.x = d.baseX;
              d.mesh.position.z = d.baseZ;
            }
          }
        }

        // 3. Ukiran dinding soft glow + smooth 3D enlargement when touched
        const ukiranActive = highlightPart === 'ukiran';
        const targetZoom = ukiranZoomed ? 1 : 0;
        currentUkiranZoom = THREE.MathUtils.damp(currentUkiranZoom, targetZoom, 5.5, dt);

        ukiranGroup.position.lerpVectors(ukiranRestPos, ukiranZoomPos, currentUkiranZoom);
        const targetScale = 1 + currentUkiranZoom * 0.95;
        ukiranGroup.scale.setScalar(targetScale);
        ukiranGroup.rotation.y = currentUkiranZoom * 0.14;

        carvingMat.emissive.copy(ukiranActive || ukiranZoomed ? goldColor : blackColor);
        carvingMat.emissiveIntensity = ukiranZoomed
          ? 0.35
          : ukiranActive
          ? 0.4 * pulse
          : 0;
        ukiranFrameMat.emissive.copy(ukiranActive ? goldColor : blackColor);
        ukiranFrameMat.emissiveIntensity = ukiranActive ? 0.38 * pulse : 0;
        ukiranRimMat.opacity = ukiranZoomed ? 0.55 : ukiranActive ? 0.32 + pulse * 0.35 : 0;
      },
    };
  } else if (archetype === 'rumah_bolon') {
    // 1A. RUMAH BOLON (Suku Batak, Danau Toba) — Tall curved saddle roof, wooden stilts, low respectful entry door & red-black-white Gorga carvings!
    collisionRadius = 3.9;
    crystalY = 8.0;
    group.add(createContactShadow(5.2));

    const tagPart = (root: THREE.Object3D, part: CultureHousePartId) => {
      root.userData.culturePart = part;
      root.traverse((obj) => {
        obj.userData.culturePart = part;
      });
    };

    const gorgaMat = new THREE.MeshStandardMaterial({
      map: getBatakGorgaTexture(),
      roughness: 0.56,
    });
    const stiltMat = new THREE.MeshStandardMaterial({ color: 0x3b2313, roughness: 0.84 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.78 });
    const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.68 });

    const groundPad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.85, 4.15, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x8c7a62, roughness: 0.94 })
    );
    groundPad.position.y = 0.07;
    groundPad.receiveShadow = true;
    group.add(groundPad);

    // Interactive Stop 3: Tiang kayu & kolong panggung Rumah Bolon
    const tiangGroup = new THREE.Group();
    [-2.4, -0.8, 0.8, 2.4].forEach((px) => {
      [-1.55, 1.55].forEach((pz) => {
        const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 8), stoneMat);
        stone.position.set(px, 0.16, pz);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 1.85, 10), stiltMat);
        post.position.set(px, 1.12, pz);
        post.castShadow = true;
        tiangGroup.add(stone, post);
      });
    });
    const crossBeamF = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 0.26), stiltMat);
    crossBeamF.position.set(0, 1.98, 1.55);
    const crossBeamB = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 0.26), stiltMat);
    crossBeamB.position.set(0, 1.98, -1.55);
    const tiangHit = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.8, 3.4),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    tiangHit.position.set(0, 1.0, 0);
    tiangGroup.add(crossBeamF, crossBeamB, tiangHit);
    tagPart(tiangGroup, 'tiang_bolon');
    group.add(tiangGroup);

    // Flaring dark timber house walls (narrower base, slightly wider eaves — classic Rumah Bolon silhouette)
    const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 3.8), woodDark);
    floorDeck.position.y = 2.12;
    floorDeck.castShadow = true;
    const bodyWall = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.45, 1.85, 4), woodDark);
    bodyWall.rotation.y = Math.PI / 4;
    bodyWall.scale.set(1.38, 1, 0.92);
    bodyWall.position.y = 3.12;
    bodyWall.castShadow = true;
    group.add(floorDeck, bodyWall);

    // Interactive Stop 1: Pintu masuk rendah & tangga kayu Rumah Bolon
    const pintuGroup = new THREE.Group();
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.05, 0.18), woodWarm);
    ladder.position.set(0, 1.05, 2.25);
    ladder.rotation.x = -0.34;
    ladder.castShadow = true;
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.1, 0.24), doorFrameMat);
    doorFrame.position.set(0, 2.68, 1.82);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.88, 0.28), doorMat);
    doorLeaf.position.set(0, 2.62, 1.84);
    const doorHit = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 2.8, 1.8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    doorHit.position.set(0, 1.75, 2.05);
    pintuGroup.add(ladder, doorFrame, doorLeaf, doorHit);
    tagPart(pintuGroup, 'pintu_rendah');
    group.add(pintuGroup);

    // Interactive Stop 2: Ukiran Gorga merah-hitam-putih pada dinding depan Rumah Bolon
    const gorgaGroup = new THREE.Group();
    const gorgaRestPos = new THREE.Vector3(0, 3.85, 1.98);
    const gorgaZoomPos = new THREE.Vector3(0, 2.45, 4.35);
    gorgaGroup.position.copy(gorgaRestPos);

    const gorgaBacking = new THREE.Mesh(new THREE.BoxGeometry(4.45, 1.06, 0.14), woodDark);
    const gorgaBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.86), gorgaMat);
    gorgaBoard.position.z = 0.085;
    const gorgaRimMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const gorgaRim = new THREE.Mesh(new THREE.PlaneGeometry(4.65, 1.24), gorgaRimMat);
    gorgaRim.position.z = -0.02;
    const gorgaHit = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 1.4, 0.9),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    gorgaGroup.add(gorgaBacking, gorgaBoard, gorgaRim, gorgaHit);
    tagPart(gorgaGroup, 'gorga');
    group.add(gorgaGroup);

    // Tall sweeping saddle-shaped Batak roof (peaks projecting boldly forward & backward along Z)
    const bolonRoof = createCurvedHornRoof(7.8, 5.4, 2.85, ijukMat);
    bolonRoof.rotation.y = Math.PI / 2;
    bolonRoof.position.set(0, 4.18, 0);
    group.add(bolonRoof);

    // Red-white-black triangular front gable peak ornamentation
    const gableTri = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.95, 3), gorgaMat);
    gableTri.rotation.y = Math.PI / 6;
    gableTri.scale.set(1.1, 1.0, 0.25);
    gableTri.position.set(0, 5.3, 2.45);
    const frontCrest = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 14, Math.PI), goldMat);
    frontCrest.rotation.z = Math.PI;
    frontCrest.position.set(0, 6.75, 3.65);
    group.add(gableTri, frontCrest);

    const goldColor = new THREE.Color(0xfbbf24);
    const redGlowColor = new THREE.Color(0xef4444);
    const blackColor = new THREE.Color(0x000000);
    let gorgaZoom = 0;

    rumohAcehInteractive = {
      clickableRoots: [pintuGroup, gorgaGroup, tiangGroup],
      rungLocalPositions: [],
      update: ({ elapsed, dt, highlightPart, ukiranZoomed }) => {
        const pulse = 0.55 + Math.sin(elapsed * 4.2) * 0.35;
        const pintuActive = highlightPart === 'pintu_rendah';
        doorFrameMat.emissive.copy(pintuActive ? goldColor : blackColor);
        doorFrameMat.emissiveIntensity = pintuActive ? 0.52 * pulse : 0;
        doorMat.emissive.copy(pintuActive ? goldColor : blackColor);
        doorMat.emissiveIntensity = pintuActive ? 0.32 * pulse : 0;

        const tiangActive = highlightPart === 'tiang_bolon';
        stiltMat.emissive.copy(tiangActive ? goldColor : blackColor);
        stiltMat.emissiveIntensity = tiangActive ? 0.42 * pulse : 0;

        const gorgaActive = highlightPart === 'gorga';
        gorgaZoom = THREE.MathUtils.damp(gorgaZoom, ukiranZoomed ? 1 : 0, 5.5, dt);
        gorgaGroup.position.lerpVectors(gorgaRestPos, gorgaZoomPos, gorgaZoom);
        gorgaGroup.scale.setScalar(1 + gorgaZoom * 0.45);
        gorgaMat.emissive.copy(gorgaActive || ukiranZoomed ? redGlowColor : blackColor);
        gorgaMat.emissiveIntensity = ukiranZoomed ? 0.28 : gorgaActive ? 0.35 * pulse : 0;
        gorgaRimMat.opacity = ukiranZoomed ? 0.5 : gorgaActive ? 0.32 + pulse * 0.32 : 0;
      },
    };
  } else if (archetype === 'rumah_gadang') {
    // 1B. RUMAH GADANG (Suku Minangkabau, Sumatra Barat) — Stilted carved house + sweeping Gonjong horn roofs + Rangkiang + Batu Sandi!
    collisionRadius = 3.9;
    crystalY = 7.6;
    group.add(createContactShadow(5.0));

    const tagPart = (root: THREE.Object3D, part: CultureHousePartId) => {
      root.userData.culturePart = part;
      root.traverse((obj) => {
        obj.userData.culturePart = part;
      });
    };

    const stiltMat = new THREE.MeshStandardMaterial({ color: 0x452512, roughness: 0.82 });
    const batuSandiMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
    const rangkiangMat = new THREE.MeshStandardMaterial({ color: 0x7c3f1d, roughness: 0.74 });
    const gonjongMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.36,
      metalness: 0.56,
    });

    const stoneBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 4.4), stoneMat);
    stoneBase.position.y = 0.12;
    stoneBase.receiveShadow = true;
    group.add(stoneBase);

    // Interactive Stop 2: Tiang di atas Batu Sandi & sambungan Pasak Kayu (tahan gempa!)
    const pasakGroup = new THREE.Group();
    [-2.7, -0.9, 0.9, 2.7].forEach((px) => {
      [-1.55, 1.55].forEach((pz) => {
        const sandi = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.24, 10), batuSandiMat);
        sandi.position.set(px, 0.3, pz);
        const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.45, 8), stiltMat);
        stilt.position.set(px, 1.08, pz);
        stilt.castShadow = true;
        // Visible wooden peg (pasak kayu) joining column & beam
        const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.44, 6), goldMat);
        peg.rotation.z = Math.PI / 2;
        peg.position.set(px, 1.68, pz);
        pasakGroup.add(sandi, stilt, peg);
      });
    });
    const pasakHit = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 1.7, 3.6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    pasakHit.position.set(0, 1.0, 0);
    pasakGroup.add(pasakHit);
    tagPart(pasakGroup, 'pasak_kayu');
    group.add(pasakGroup);

    // Main carved wooden hall with red-gold Minang facade bands
    const hall = new THREE.Mesh(new THREE.BoxGeometry(6.1, 2.1, 3.5), woodWarm);
    hall.position.y = 2.7;
    hall.castShadow = true;
    hall.receiveShadow = true;
    group.add(hall);

    const trimBand = new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.24, 3.64), goldMat);
    trimBand.position.y = 3.66;
    const redPanel = new THREE.Mesh(new THREE.BoxGeometry(6.18, 0.45, 3.58), crimsonMat);
    redPanel.position.y = 1.92;
    group.add(trimBand, redPanel);

    [-1.9, 0, 1.9].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.85, 0.12), glowWindowMat);
      win.position.set(wx, 2.86, 1.76);
      group.add(win);
    });
    const stairs = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.35, 1.1), woodDark);
    stairs.position.set(0, 0.9, 2.25);
    stairs.rotation.x = 0.38;
    group.add(stairs);

    // Interactive Stop 1: Rangkiang (Lumbung Padi beratap Gonjong mini di halaman depan)
    const rangkiangGroup = new THREE.Group();
    rangkiangGroup.position.set(-3.35, 0, 2.85);
    [-0.55, 0.55].forEach((rx) => {
      [-0.45, 0.45].forEach((rz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.15, 8), woodDark);
        leg.position.set(rx, 0.58, rz);
        rangkiangGroup.add(leg);
      });
    });
    const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.64, 1.1, 4), rangkiangMat);
    rBody.rotation.y = Math.PI / 4;
    rBody.position.y = 1.65;
    rBody.castShadow = true;
    const rRoof = createCurvedHornRoof(2.25, 1.55, 0.95, roofSilverMat);
    rRoof.position.y = 2.22;
    const rHit = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 3.4, 1.9),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    rHit.position.y = 1.65;
    rangkiangGroup.add(rBody, rRoof, rHit);
    tagPart(rangkiangGroup, 'rangkiang');
    group.add(rangkiangGroup);

    // Interactive Stop 3: Twin sweeping buffalo-horn Gonjong roofs
    const gonjongGroup = new THREE.Group();
    const mainGonjong = createCurvedHornRoof(8.6, 4.5, 2.15, gonjongMat);
    mainGonjong.position.y = 3.9;
    const innerGonjong = createCurvedHornRoof(5.0, 3.2, 1.95, gonjongMat);
    innerGonjong.position.y = 4.5;
    gonjongGroup.add(mainGonjong, innerGonjong);

    [-4.1, -2.35, 2.35, 4.1].forEach((sx, idx) => {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.72, 6), goldMat);
      spire.position.set(sx, idx === 1 || idx === 2 ? 7.4 : 7.1, 0);
      gonjongGroup.add(spire);
    });
    const gHit = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 3.2, 4.4),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    gHit.position.y = 5.4;
    gonjongGroup.add(gHit);
    tagPart(gonjongGroup, 'atap_gonjong');
    group.add(gonjongGroup);

    const goldColor = new THREE.Color(0xfbbf24);
    const emeraldColor = new THREE.Color(0x10b981);
    const blackColor = new THREE.Color(0x000000);

    rumohAcehInteractive = {
      clickableRoots: [rangkiangGroup, pasakGroup, gonjongGroup],
      rungLocalPositions: [],
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 4.2) * 0.35;
        const rActive = highlightPart === 'rangkiang';
        rangkiangMat.emissive.copy(rActive ? goldColor : blackColor);
        rangkiangMat.emissiveIntensity = rActive ? 0.45 * pulse : 0;

        const pActive = highlightPart === 'pasak_kayu';
        batuSandiMat.emissive.copy(pActive ? emeraldColor : blackColor);
        batuSandiMat.emissiveIntensity = pActive ? 0.45 * pulse : 0;
        stiltMat.emissive.copy(pActive ? goldColor : blackColor);
        stiltMat.emissiveIntensity = pActive ? 0.36 * pulse : 0;

        const gActive = highlightPart === 'atap_gonjong';
        gonjongMat.emissive.copy(gActive ? goldColor : blackColor);
        gonjongMat.emissiveIntensity = gActive ? 0.38 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_limas') {
    // 1C. RUMAH LIMAS (Melayu Palembang, Sumatra Selatan) — Wooden stilt house, twin front stairs, tiered Kekijing/Bengkilas floors, & pyramidal Limas roof with Simbar crest!
    collisionRadius = 4.0;
    crystalY = 8.1;
    group.add(createContactShadow(5.4));

    const tagPart = (root: THREE.Object3D, part: CultureHousePartId) => {
      root.userData.culturePart = part;
      root.traverse((obj) => {
        obj.userData.culturePart = part;
      });
    };

    const limasRoofMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72 });
    const simbarGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.24,
      metalness: 0.82,
    });
    const kekijingMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
    const stairsMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.8 });

    // Wooden stilt posts raising Rumah Limas above the riverfront ground
    [-2.8, -1.0, 1.0, 2.8].forEach((px) => {
      [-1.7, 0, 1.7].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 1.4, 8), woodDark);
        post.position.set(px, 0.7, pz);
        post.castShadow = true;
        group.add(post);
      });
    });

    // Interactive Stop 1: Tangga kembar kayu kiri & kanan khas depan Rumah Limas
    const tanggaGroup = new THREE.Group();
    [-1.75, 1.75].forEach((sx) => {
      const stairRun = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 1.65), stairsMat);
      stairRun.position.set(sx, 0.78, 2.55);
      stairRun.rotation.x = 0.56;
      stairRun.castShadow = true;
      [-0.5, 0.5].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 1.55), goldMat);
        rail.position.set(sx + rx, 1.08, 2.52);
        rail.rotation.x = 0.56;
        tanggaGroup.add(rail);
      });
      tanggaGroup.add(stairRun);
    });
    const tanggaHit = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 1.8, 2.0),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    tanggaHit.position.set(0, 0.9, 2.55);
    tanggaGroup.add(tanggaHit);
    tagPart(tanggaGroup, 'tangga_limas');
    group.add(tanggaGroup);

    // Interactive Stop 2: Lantai Bertingkat (Kekijing / Bengkilas) — visible ascending platforms from front veranda to inner hall!
    const lantaiGroup = new THREE.Group();
    const tiers = [
      { y: 1.42, z: 1.55, depth: 1.35, width: 6.4 },
      { y: 1.74, z: 0.45, depth: 1.35, width: 6.2 },
      { y: 2.08, z: -0.75, depth: 1.65, width: 6.0 },
    ];
    tiers.forEach((t) => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(t.width, 0.24, t.depth), kekijingMat);
      deck.position.set(0, t.y, t.z);
      deck.castShadow = true;
      deck.receiveShadow = true;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(t.width + 0.08, 0.08, 0.08), simbarGoldMat);
      trim.position.set(0, t.y + 0.12, t.z + t.depth * 0.5);
      lantaiGroup.add(deck, trim);
    });

    // Open carved wooden front veranda balustrade so the stepped floors remain clearly visible!
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.1, 0.12), goldMat);
    railBar.position.set(0, 2.25, 2.18);
    lantaiGroup.add(railBar);
    for (let bx = -2.8; bx <= 2.8; bx += 0.7) {
      const baluster = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 0.1), woodWarm);
      baluster.position.set(bx, 1.85, 2.18);
      lantaiGroup.add(baluster);
    }

    // Inner hall wooden walls with red-gold carved windows
    const innerHall = new THREE.Mesh(new THREE.BoxGeometry(5.85, 2.15, 2.8), woodWarm);
    innerHall.position.set(0, 3.15, -0.45);
    innerHall.castShadow = true;
    const redTrim = new THREE.Mesh(new THREE.BoxGeometry(5.96, 0.28, 2.92), crimsonMat);
    redTrim.position.set(0, 4.12, -0.45);
    [-1.7, 0, 1.7].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.14), glowWindowMat);
      win.position.set(wx, 3.18, 0.96);
      lantaiGroup.add(win);
    });
    const lantaiHit = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 1.9, 3.8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    lantaiHit.position.set(0, 2.15, 0.45);
    lantaiGroup.add(innerHall, redTrim, lantaiHit);
    tagPart(lantaiGroup, 'lantai_bertingkat');
    group.add(lantaiGroup);

    // Interactive Stop 3: Atap Limas bertingkat dengan hiasan puncak Simbar keemasan!
    const atapGroup = new THREE.Group();
    const lowerEave = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.45, 4), limasRoofMat);
    lowerEave.rotation.y = Math.PI / 4;
    lowerEave.scale.set(1.12, 1, 0.94);
    lowerEave.position.set(0, 4.78, 0.15);
    lowerEave.castShadow = true;

    const upperPyramid = new THREE.Mesh(new THREE.ConeGeometry(3.45, 2.35, 4), limasRoofMat);
    upperPyramid.rotation.y = Math.PI / 4;
    upperPyramid.scale.set(1.15, 1, 0.85);
    upperPyramid.position.set(0, 6.08, -0.15);
    upperPyramid.castShadow = true;

    // Ornate golden Simbar ridge ornaments & upturned corners
    const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 0.24), simbarGoldMat);
    ridgeBar.position.set(0, 7.25, -0.15);
    [-1.05, 0, 1.05].forEach((sx, idx) => {
      const simbar = new THREE.Mesh(
        new THREE.ConeGeometry(idx === 1 ? 0.22 : 0.16, idx === 1 ? 0.72 : 0.56, 5),
        simbarGoldMat
      );
      simbar.position.set(sx, 7.62, -0.15);
      simbar.rotation.z = idx === 0 ? 0.35 : idx === 2 ? -0.35 : 0;
      atapGroup.add(simbar);
    });
    const atapHit = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 3.2, 5.4),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    atapHit.position.set(0, 5.8, 0);
    atapGroup.add(lowerEave, upperPyramid, ridgeBar, atapHit);
    tagPart(atapGroup, 'atap_limas');
    group.add(atapGroup);

    const goldColor = new THREE.Color(0xfbbf24);
    const blackColor = new THREE.Color(0x000000);

    rumohAcehInteractive = {
      clickableRoots: [tanggaGroup, lantaiGroup, atapGroup],
      rungLocalPositions: [],
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 4.2) * 0.35;
        const tActive = highlightPart === 'tangga_limas';
        stairsMat.emissive.copy(tActive ? goldColor : blackColor);
        stairsMat.emissiveIntensity = tActive ? 0.45 * pulse : 0;

        const lActive = highlightPart === 'lantai_bertingkat';
        kekijingMat.emissive.copy(lActive ? goldColor : blackColor);
        kekijingMat.emissiveIntensity = lActive ? 0.45 * pulse : 0;

        const aActive = highlightPart === 'atap_limas';
        limasRoofMat.emissive.copy(aActive ? goldColor : blackColor);
        limasRoofMat.emissiveIntensity = aActive ? 0.32 * pulse : 0;
        simbarGoldMat.emissive.copy(aActive ? goldColor : blackColor);
        simbarGoldMat.emissiveIntensity = aActive ? 0.52 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_kebaya_badak_heuay') {
    // STAGE 5: TWO DISTINCT SIDE-BY-SIDE HOUSES — Rumah Kebaya (Betawi, left) & Imah Badak Heuay (Sunda, right)
    collisionRadius = 4.6;
    crystalY = 7.2;
    group.add(createContactShadow(6.4));

    const kebayaWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.72 });
    const kebayaWallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
    const kebayaRoofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.68 });
    const gigiBalangMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.52 });
    const terasFloorMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.66 });

    const sundaWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c361d, roughness: 0.8 });
    const sundaBambooMat = new THREE.MeshStandardMaterial({ color: 0xd6b782, roughness: 0.88 });
    const sundaRoofMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.86 });

    const clickableRoots: THREE.Object3D[] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const emeraldColor = new THREE.Color(0x34d399);
    const blackColor = new THREE.Color(0x000000);

    // === LEFT HOUSE (x = -2.45): RUMAH KEBAYA BETAWI ===
    const betawiGroup = new THREE.Group();
    betawiGroup.position.set(-2.45, 0, -0.2);

    // Wide welcoming front terrace (Teras Kebaya — clickable part!)
    const terasRoot = new THREE.Group();
    terasRoot.userData.culturePart = 'teras_kebaya';
    const terasBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.36, 3.6), stoneMat);
    terasBase.position.set(0, 0.18, 0.35);
    terasBase.receiveShadow = true;
    const terasDeck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 1.55), terasFloorMat);
    terasDeck.position.set(0, 0.42, 1.32);
    terasDeck.receiveShadow = true;
    terasDeck.userData.culturePart = 'teras_kebaya';
    // Carved Betawi wooden front railing (Langkan) & guest bench on the wide terrace
    for (let rx = -1.55; rx <= 1.55; rx += 0.31) {
      if (Math.abs(rx) < 0.48) continue;
      const railPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.06), kebayaWoodMat);
      railPost.position.set(rx, 0.76, 2.02);
      railPost.userData.culturePart = 'teras_kebaya';
      terasRoot.add(railPost);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, 0.42), kebayaWoodMat);
    bench.position.set(-1.05, 0.64, 1.45);
    bench.userData.culturePart = 'teras_kebaya';
    terasRoot.add(terasBase, terasDeck, bench);
    betawiGroup.add(terasRoot);
    clickableRoots.push(terasRoot);

    // Main Betawi house body behind the terrace
    const betawiBody = new THREE.Mesh(new THREE.BoxGeometry(3.35, 2.25, 2.15), kebayaWallMat);
    betawiBody.position.set(0, 1.48, -0.35);
    betawiBody.castShadow = true;
    betawiBody.receiveShadow = true;
    const betawiDoor = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.65, 0.12), kebayaWoodMat);
    betawiDoor.position.set(0, 1.24, 0.74);
    [-1.05, 1.05].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.1), glowWindowMat);
      win.position.set(wx, 1.55, 0.74);
      betawiGroup.add(win);
    });
    // Terrace corner columns
    [-1.6, 1.6].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.14), kebayaWoodMat);
      col.position.set(px, 1.5, 1.98);
      col.castShadow = true;
      betawiGroup.add(col);
    });
    betawiGroup.add(betawiBody, betawiDoor);

    // Folded Kebaya Saddle Roof (Atap Pelana Terlipat: steep main gable + lower sloped front awning)
    const mainRoofBack = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.15, 1.65), kebayaRoofMat);
    mainRoofBack.position.set(0, 3.22, -0.92);
    mainRoofBack.rotation.x = -0.56;
    mainRoofBack.castShadow = true;
    const mainRoofFront = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.15, 1.65), kebayaRoofMat);
    mainRoofFront.position.set(0, 3.22, 0.25);
    mainRoofFront.rotation.x = 0.56;
    mainRoofFront.castShadow = true;
    const foldedEave = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.14, 1.72), kebayaRoofMat);
    foldedEave.position.set(0, 2.66, 1.55);
    foldedEave.rotation.x = 0.24;
    foldedEave.castShadow = true;
    betawiGroup.add(mainRoofBack, mainRoofFront, foldedEave);

    // Carved Triangular Gigi Balang fascia trim along front roof eave (clickable part!)
    const gigiRoot = new THREE.Group();
    gigiRoot.userData.culturePart = 'gigi_balang';
    const gigiStrip = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.2, 0.1), gigiBalangMat);
    gigiStrip.position.set(0, 2.46, 2.38);
    gigiStrip.userData.culturePart = 'gigi_balang';
    gigiRoot.add(gigiStrip);
    for (let gx = -1.85; gx <= 1.85; gx += 0.37) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), gigiBalangMat);
      tooth.rotation.z = Math.PI;
      tooth.position.set(gx, 2.24, 2.4);
      tooth.userData.culturePart = 'gigi_balang';
      gigiRoot.add(tooth);
    }
    const gigiHit = new THREE.Mesh(
      new THREE.BoxGeometry(4.3, 0.72, 0.55),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    gigiHit.position.set(0, 2.36, 2.38);
    gigiHit.userData.culturePart = 'gigi_balang';
    gigiRoot.add(gigiHit);
    betawiGroup.add(gigiRoot);
    clickableRoots.push(gigiRoot);

    group.add(betawiGroup);

    // === RIGHT HOUSE (x = +2.55): IMAH BADAK HEUAY SUNDA ===
    const sundaGroup = new THREE.Group();
    sundaGroup.position.set(2.55, 0, -0.2);

    // Low Stilt Foundation (Rumah Panggung Rendah on stone umpak)
    [-1.4, 0, 1.4].forEach((sx) => {
      [-1.0, 0.85].forEach((sz) => {
        const umpak = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.35, 8), stoneMat);
        umpak.position.set(sx, 0.18, sz);
        const stilt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), sundaWoodMat);
        stilt.position.set(sx, 0.54, sz);
        sundaGroup.add(umpak, stilt);
      });
    });
    const sundaFloor = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.16, 2.55), sundaWoodMat);
    sundaFloor.position.set(0, 0.8, -0.05);
    sundaFloor.castShadow = true;
    sundaFloor.receiveShadow = true;
    // Short bamboo front steps (Golodog)
    for (let s = 0; s < 2; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.32), sundaWoodMat);
      step.position.set(0, 0.24 + s * 0.28, 1.5 - s * 0.26);
      sundaGroup.add(step);
    }
    // Woven bamboo bilik body
    const sundaBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.85, 2.1), sundaBambooMat);
    sundaBody.position.set(0, 1.8, -0.2);
    sundaBody.castShadow = true;
    const sundaDoor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.4, 0.12), sundaWoodMat);
    sundaDoor.position.set(0, 1.58, 0.88);
    [-0.98, 0.98].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.66, 0.1), glowWindowMat);
      win.position.set(wx, 1.85, 0.88);
      sundaGroup.add(win);
    });
    sundaGroup.add(sundaFloor, sundaBody, sundaDoor);

    // Signature Overhanging "Badak Heuay" Roof (back roof slopes sharply, front canopy juts forward & upward like an open mouth!)
    const badakRoot = new THREE.Group();
    badakRoot.userData.culturePart = 'atap_badak_heuay';
    const backSlope = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.15, 2.35), sundaRoofMat);
    backSlope.position.set(0, 3.38, -0.68);
    backSlope.rotation.x = -0.46;
    backSlope.castShadow = true;
    backSlope.userData.culturePart = 'atap_badak_heuay';

    // Upper overhanging crest jutting over the front porch (the "open yawn / Badak Heuay" silhouette)
    const upperMouthCrest = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.15, 1.55), sundaRoofMat);
    upperMouthCrest.position.set(0, 3.82, 0.82);
    upperMouthCrest.rotation.x = 0.24;
    upperMouthCrest.castShadow = true;
    upperMouthCrest.userData.culturePart = 'atap_badak_heuay';

    const frontPorchLip = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.13, 1.38), sundaWoodMat);
    frontPorchLip.position.set(0, 2.86, 1.45);
    frontPorchLip.rotation.x = 0.22;
    frontPorchLip.castShadow = true;
    frontPorchLip.userData.culturePart = 'atap_badak_heuay';

    // Small bamboo porch posts supporting the overhanging Badak Heuay lip
    [-1.55, 1.55].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1.9, 8), sundaWoodMat);
      post.position.set(px, 1.78, 1.75);
      post.userData.culturePart = 'atap_badak_heuay';
      badakRoot.add(post);
    });
    const badakHit = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 1.55, 2.4),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    badakHit.position.set(0, 3.35, 0.9);
    badakHit.userData.culturePart = 'atap_badak_heuay';
    badakRoot.add(backSlope, upperMouthCrest, frontPorchLip, badakHit);
    sundaGroup.add(badakRoot);
    clickableRoots.push(badakRoot);

    group.add(sundaGroup);

    // Subtle stone garden path divider clearly showing TWO neighboring distinct traditional houses
    const dividerPath = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 3.4), stoneMat);
    dividerPath.position.set(0.05, 0.03, 0.9);
    dividerPath.receiveShadow = true;
    group.add(dividerPath);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions: [],
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const terasOn = highlightPart === 'teras_kebaya';
        const gigiOn = highlightPart === 'gigi_balang';
        const badakOn = highlightPart === 'atap_badak_heuay';

        terasFloorMat.emissive.copy(terasOn ? goldColor : blackColor);
        terasFloorMat.emissiveIntensity = terasOn ? 0.42 * pulse : 0;
        gigiBalangMat.emissive.copy(gigiOn ? goldColor : blackColor);
        gigiBalangMat.emissiveIntensity = gigiOn ? 0.55 * pulse : 0;
        sundaRoofMat.emissive.copy(badakOn ? emeraldColor : blackColor);
        sundaRoofMat.emissiveIntensity = badakOn ? 0.45 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_joglo') {
    // 2. RUMAH JOGLO PENDOPO (Jawa) — PRESERVED GEOMETRY with interactive highlights for Pendopo, Soko Guru, and Atap Tajug!
    collisionRadius = 3.8;
    crystalY = 7.4;
    group.add(createContactShadow(5.0));

    const jogloMarbleMat = marbleMat.clone();
    const jogloSokoMat = woodDark.clone();
    const jogloGoldMat = goldMat.clone();
    const jogloRoofMat = terracottaMat.clone();
    const clickableRoots: THREE.Object3D[] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    const pendopoRoot = new THREE.Group();
    pendopoRoot.userData.culturePart = 'pendopo_joglo';
    const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 6.2), stoneMat);
    plinth1.position.y = 0.175;
    plinth1.userData.culturePart = 'pendopo_joglo';
    const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.32, 5.5), jogloMarbleMat);
    plinth2.position.y = 0.5;
    plinth2.userData.culturePart = 'pendopo_joglo';
    plinth1.receiveShadow = true;
    plinth2.receiveShadow = true;
    pendopoRoot.add(plinth1, plinth2);
    [-2.6, 2.6].forEach((px) => {
      [-2.35, 2.35].forEach((pz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.6, 8), woodWarm);
        col.position.set(px, 1.95, pz);
        col.castShadow = true;
        col.userData.culturePart = 'pendopo_joglo';
        pendopoRoot.add(col);
      });
    });
    group.add(pendopoRoot);
    clickableRoots.push(pendopoRoot);

    // 4 Central Soko Guru Teak Pillars (clickable!)
    const sokoRoot = new THREE.Group();
    sokoRoot.userData.culturePart = 'soko_guru';
    [-1.15, 1.15].forEach((px) => {
      [-1.15, 1.15].forEach((pz) => {
        const soko = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.1, 0.28), jogloSokoMat);
        soko.position.set(px, 2.2, pz);
        soko.castShadow = true;
        soko.userData.culturePart = 'soko_guru';
        const baseGold = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.42), jogloGoldMat);
        baseGold.position.set(px, 0.78, pz);
        baseGold.userData.culturePart = 'soko_guru';
        sokoRoot.add(soko, baseGold);
      });
    });
    const sokoHit = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 2.9, 2.8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    sokoHit.position.set(0, 2.1, 0);
    sokoHit.userData.culturePart = 'soko_guru';
    sokoRoot.add(sokoHit);
    group.add(sokoRoot);
    clickableRoots.push(sokoRoot);

    // Rear carved Gebyok wooden screen + warm lantern
    const gebyok = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 0.22), woodDark);
    gebyok.position.set(0, 1.85, -1.9);
    const gebyokGold = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 0.28), goldMat);
    gebyokGold.position.set(0, 1.75, -1.9);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), glowWindowMat);
    lantern.position.set(0, 3.05, 0);
    group.add(gebyok, gebyokGold, lantern);

    // Two-tier Joglo Terracotta Roof (clickable!)
    const tajugRoot = new THREE.Group();
    tajugRoot.userData.culturePart = 'atap_tajug';
    const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(5.1, 1.65, 4), jogloRoofMat);
    lowerRoof.rotation.y = Math.PI / 4;
    lowerRoof.position.y = 4.05;
    lowerRoof.castShadow = true;
    lowerRoof.userData.culturePart = 'atap_tajug';

    const upperJoglo = new THREE.Mesh(new THREE.ConeGeometry(2.55, 2.65, 4), jogloRoofMat);
    upperJoglo.rotation.y = Math.PI / 4;
    upperJoglo.position.y = 5.45;
    upperJoglo.castShadow = true;
    upperJoglo.userData.culturePart = 'atap_tajug';

    const ridgeCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), jogloGoldMat);
    ridgeCrown.position.y = 6.9;
    ridgeCrown.userData.culturePart = 'atap_tajug';
    tajugRoot.add(lowerRoof, upperJoglo, ridgeCrown);
    group.add(tajugRoot);
    clickableRoots.push(tajugRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions: [],
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const pOn = highlightPart === 'pendopo_joglo';
        const sOn = highlightPart === 'soko_guru';
        const tOn = highlightPart === 'atap_tajug';

        jogloMarbleMat.emissive.copy(pOn ? goldColor : blackColor);
        jogloMarbleMat.emissiveIntensity = pOn ? 0.32 * pulse : 0;
        jogloSokoMat.emissive.copy(sOn ? goldColor : blackColor);
        jogloSokoMat.emissiveIntensity = sOn ? 0.42 * pulse : 0;
        jogloGoldMat.emissive.copy(sOn || tOn ? goldColor : blackColor);
        jogloGoldMat.emissiveIntensity = sOn || tOn ? 0.45 * pulse : 0;
        jogloRoofMat.emissive.copy(tOn ? goldColor : blackColor);
        jogloRoofMat.emissiveIntensity = tOn ? 0.36 * pulse : 0;
      },
    };
  } else if (archetype === 'tanean_lanjang') {
    // STAGE 7: TANEAN LANJANG MADURA — Row of 3 family houses facing one long shared courtyard + western family Langgar
    collisionRadius = 4.6;
    crystalY = 6.4;
    group.add(createContactShadow(6.5));

    const yardMat = new THREE.MeshStandardMaterial({ color: 0xd6b889, roughness: 0.9 });
    const houseWallMat = new THREE.MeshStandardMaterial({ color: 0xf8efe2, roughness: 0.78 });
    const houseWoodMat = new THREE.MeshStandardMaterial({ color: 0x6b3a1f, roughness: 0.74 });
    const maduraRoofMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.66 });
    const langgarRoofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 });

    const clickableRoots: THREE.Object3D[] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // 1. Long Shared Courtyard (Halaman Tanean — clickable!)
    const yardRoot = new THREE.Group();
    yardRoot.userData.culturePart = 'halaman_tanean';
    const courtyard = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.16, 3.2), yardMat);
    courtyard.position.set(0, 0.08, 1.15);
    courtyard.receiveShadow = true;
    courtyard.userData.culturePart = 'halaman_tanean';
    // Stone border curbing the long shared family yard
    const curbFront = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.2, 0.18), stoneMat);
    curbFront.position.set(0, 0.1, 2.75);
    curbFront.userData.culturePart = 'halaman_tanean';
    yardRoot.add(courtyard, curbFront);
    group.add(yardRoot);
    clickableRoots.push(yardRoot);

    // 2. Row of 3 Traditional Madurese Houses (Deretan Rumah — clickable!) facing the long yard
    const rowRoot = new THREE.Group();
    rowRoot.userData.culturePart = 'deretan_rumah';
    const houseXs = [-2.4, 0.15, 2.7];
    houseXs.forEach((hx, idx) => {
      const hScale = idx === 0 ? 1.06 : 0.94; // Main parents' house (Tongghu) slightly larger
      const hUnit = new THREE.Group();
      hUnit.position.set(hx, 0, -1.25);

      const base = new THREE.Mesh(new THREE.BoxGeometry(2.15 * hScale, 0.28, 2.1), stoneMat);
      base.position.y = 0.14;
      base.userData.culturePart = 'deretan_rumah';
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.98 * hScale, 1.75, 1.85), houseWallMat);
      body.position.y = 1.15;
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData.culturePart = 'deretan_rumah';
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.25, 0.1), houseWoodMat);
      door.position.set(0, 0.92, 0.94);
      door.userData.culturePart = 'deretan_rumah';

      // Distinctive Pacenan / Trompesan curved terracotta roof ridge with gold end finials
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.72 * hScale, 1.38, 4), maduraRoofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.68;
      roof.castShadow = true;
      roof.userData.culturePart = 'deretan_rumah';
      const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(1.35 * hScale, 0.16, 0.18), goldMat);
      ridgeBar.position.y = 3.32;
      ridgeBar.userData.culturePart = 'deretan_rumah';

      // Front wooden verandah beam
      [-0.82 * hScale, 0.82 * hScale].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.75, 8), houseWoodMat);
        post.position.set(px, 1.12, 1.02);
        post.userData.culturePart = 'deretan_rumah';
        hUnit.add(post);
      });

      hUnit.add(base, body, door, roof, ridgeBar);
      rowRoot.add(hUnit);
    });
    group.add(rowRoot);
    clickableRoots.push(rowRoot);

    // 3. Family Prayer Pavilion (Langgar / Kobhung) at the western end of the courtyard (clickable!)
    const langgarRoot = new THREE.Group();
    langgarRoot.position.set(-4.35, 0, 1.05);
    langgarRoot.userData.culturePart = 'langgar_tanean';
    const langgarStiltBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 1.75), houseWoodMat);
    langgarStiltBase.position.y = 0.26;
    langgarStiltBase.castShadow = true;
    langgarStiltBase.userData.culturePart = 'langgar_tanean';
    [-0.74, 0.74].forEach((lx) => {
      [-0.74, 0.74].forEach((lz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.68, 8), houseWoodMat);
        col.position.set(lx, 1.34, lz);
        col.castShadow = true;
        col.userData.culturePart = 'langgar_tanean';
        langgarRoot.add(col);
      });
    });
    const langgarFloor = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 1.66), yardMat);
    langgarFloor.position.y = 0.56;
    langgarFloor.userData.culturePart = 'langgar_tanean';
    const langgarRoof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.15, 4), langgarRoofMat);
    langgarRoof.rotation.y = Math.PI / 4;
    langgarRoof.position.y = 2.68;
    langgarRoof.castShadow = true;
    langgarRoof.userData.culturePart = 'langgar_tanean';
    const langgarCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat);
    langgarCrown.position.y = 3.35;
    langgarCrown.userData.culturePart = 'langgar_tanean';
    langgarRoot.add(langgarStiltBase, langgarFloor, langgarRoof, langgarCrown);
    group.add(langgarRoot);
    clickableRoots.push(langgarRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions: [],
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const yOn = highlightPart === 'halaman_tanean';
        const rOn = highlightPart === 'deretan_rumah';
        const lOn = highlightPart === 'langgar_tanean';

        yardMat.emissive.copy(yOn ? goldColor : blackColor);
        yardMat.emissiveIntensity = yOn ? 0.35 * pulse : 0;
        maduraRoofMat.emissive.copy(rOn ? goldColor : blackColor);
        maduraRoofMat.emissiveIntensity = rOn ? 0.42 * pulse : 0;
        langgarRoofMat.emissive.copy(lOn ? goldColor : blackColor);
        langgarRoofMat.emissiveIntensity = lOn ? 0.48 * pulse : 0;
      },
    };
  } else if (archetype === 'bale_bali') {
    // STAGE 8: BALE BALI (Rumah/Paviliun Adat) + CANDI BENTAR (Gapura Masuk di Depan) + HALAMAN NATAH
    collisionRadius = 4.5;
    crystalY = 7.4;
    group.add(createContactShadow(6.2));

    const gateStoneMat = darkAndesite.clone();
    const gateBrickMat = terracottaMat.clone();
    const balePillarMat = crimsonMat.clone();
    const baleRoofMat = ijukMat.clone();
    const natahFloorMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.88 });
    const clickableRoots: THREE.Object3D[] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // 1. Halaman Natah (Open Traditional Balinese Courtyard — clickable!)
    const natahRoot = new THREE.Group();
    natahRoot.userData.culturePart = 'halaman_natah';
    const court = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 6.2), natahFloorMat);
    court.position.set(0, 0.14, 0.1);
    court.receiveShadow = true;
    court.userData.culturePart = 'halaman_natah';
    // Low Balinese brick perimeter walls framing the sides of Natah
    [-3.5, 3.5].forEach((wx) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 5.4), gateBrickMat);
      sideWall.position.set(wx, 0.72, -0.2);
      sideWall.castShadow = true;
      sideWall.userData.culturePart = 'halaman_natah';
      natahRoot.add(sideWall);
    });
    // Frangipani (Kamboja) courtyard tree with white-yellow blooms
    const kambojaTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.5, 8), woodDark);
    kambojaTrunk.position.set(-2.45, 0.98, 0.65);
    kambojaTrunk.userData.culturePart = 'halaman_natah';
    const kambojaCanopy = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.75, 1),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 })
    );
    kambojaCanopy.position.set(-2.45, 1.95, 0.65);
    kambojaCanopy.userData.culturePart = 'halaman_natah';
    const kambojaBloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.6 })
    );
    kambojaBloom.position.set(-2.15, 2.25, 0.92);
    kambojaBloom.userData.culturePart = 'halaman_natah';
    natahRoot.add(court, kambojaTrunk, kambojaCanopy, kambojaBloom);
    group.add(natahRoot);
    clickableRoots.push(natahRoot);

    // 2. Candi Bentar (Front Split Entrance Gate — clearly NOT the house! clickable!)
    const gateRoot = new THREE.Group();
    gateRoot.userData.culturePart = 'candi_bentar_bali';
    [-1, 1].forEach((side) => {
      const tower = new THREE.Group();
      tower.position.set(side * 1.78, 0.28, 2.35);
      for (let t = 0; t < 6; t++) {
        const w = 1.35 - t * 0.16;
        const d = 1.25 - t * 0.14;
        const tier = new THREE.Mesh(
          new THREE.BoxGeometry(w, 0.64, d),
          t % 2 === 0 ? gateBrickMat : gateStoneMat
        );
        tier.position.set(side * (t * 0.08), 0.32 + t * 0.64, 0);
        tier.castShadow = true;
        tier.userData.culturePart = 'candi_bentar_bali';
        tower.add(tier);
      }
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 4), goldMat);
      finial.position.set(side * 0.4, 4.35, 0);
      finial.userData.culturePart = 'candi_bentar_bali';
      tower.add(finial);
      gateRoot.add(tower);

      // Ceremonial yellow-gold Payung Tedung umbrellas flanking the front entrance
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.9, 6), woodDark);
      pole.position.set(side * 2.95, 1.65, 2.6);
      pole.userData.culturePart = 'candi_bentar_bali';
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.4, 12), goldMat);
      canopy.position.set(side * 2.95, 3.12, 2.6);
      canopy.userData.culturePart = 'candi_bentar_bali';
      gateRoot.add(pole, canopy);
    });
    const gateHit = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 4.4, 1.8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    gateHit.position.set(0, 2.3, 2.35);
    gateHit.userData.culturePart = 'candi_bentar_bali';
    gateRoot.add(gateHit);
    group.add(gateRoot);
    clickableRoots.push(gateRoot);

    // 3. Bale Bali Utama (Traditional Open-Air Pavilion / House behind the gate — clickable!)
    const baleRoot = new THREE.Group();
    baleRoot.position.set(0, 0.28, -1.25);
    baleRoot.userData.culturePart = 'bale_bali_utama';

    const balePlinth = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.78, 3.35), gateBrickMat);
    balePlinth.position.y = 0.39;
    balePlinth.castShadow = true;
    balePlinth.receiveShadow = true;
    balePlinth.userData.culturePart = 'bale_bali_utama';
    // Front stone steps leading up into Bale Bali
    const baleStep = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 0.65), stoneMat);
    baleStep.position.set(0, 0.18, 1.9);
    baleStep.userData.culturePart = 'bale_bali_utama';
    // Woven seating platform inside Bale Bali
    const baleMatFloor = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.12, 2.55),
      new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.8 })
    );
    baleMatFloor.position.y = 0.82;
    baleMatFloor.userData.culturePart = 'bale_bali_utama';
    // 6 Carved crimson-and-gold Balinese Saka wooden pillars
    [-1.75, 0, 1.75].forEach((px) => {
      [-1.15, 1.15].forEach((pz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.35, 10), balePillarMat);
        col.position.set(px, 1.95, pz);
        col.castShadow = true;
        col.userData.culturePart = 'bale_bali_utama';
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.28), goldMat);
        cap.position.set(px, 3.12, pz);
        cap.userData.culturePart = 'bale_bali_utama';
        baleRoot.add(col, cap);
      });
    });
    // Sculpted rear wooden carved wall panel
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 0.18), woodWarm);
    backWall.position.set(0, 1.92, -1.25);
    backWall.userData.culturePart = 'bale_bali_utama';
    // Steep hipped traditional dark ijuk/thatch Bale Bali roof with ridge crown
    const baleRoof = new THREE.Mesh(new THREE.ConeGeometry(3.55, 2.35, 4), baleRoofMat);
    baleRoof.rotation.y = Math.PI / 4;
    baleRoof.position.y = 4.25;
    baleRoof.castShadow = true;
    baleRoof.userData.culturePart = 'bale_bali_utama';
    const roofPeak = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.6, 4), goldMat);
    roofPeak.rotation.y = Math.PI / 4;
    roofPeak.position.y = 5.55;
    roofPeak.userData.culturePart = 'bale_bali_utama';

    baleRoot.add(balePlinth, baleStep, baleMatFloor, backWall, baleRoof, roofPeak);
    group.add(baleRoot);
    clickableRoots.push(baleRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions: [],
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const gOn = highlightPart === 'candi_bentar_bali';
        const bOn = highlightPart === 'bale_bali_utama';
        const nOn = highlightPart === 'halaman_natah';

        gateStoneMat.emissive.copy(gOn ? goldColor : blackColor);
        gateStoneMat.emissiveIntensity = gOn ? 0.45 * pulse : 0;
        gateBrickMat.emissive.copy(gOn ? goldColor : blackColor);
        gateBrickMat.emissiveIntensity = gOn ? 0.35 * pulse : 0;
        balePillarMat.emissive.copy(bOn ? goldColor : blackColor);
        balePillarMat.emissiveIntensity = bOn ? 0.48 * pulse : 0;
        baleRoofMat.emissive.copy(bOn ? goldColor : blackColor);
        baleRoofMat.emissiveIntensity = bOn ? 0.35 * pulse : 0;
        natahFloorMat.emissive.copy(nOn ? goldColor : blackColor);
        natahFloorMat.emissiveIntensity = nOn ? 0.35 * pulse : 0;
      },
    };
  } else if (archetype === 'bale_lumbung') {
    // STAGE 9: BALE LUMBUNG SASAK (Lombok) — Standalone tall curved-thatch rice barn on stilts with anti-rat wooden discs! ZERO Bali gate!
    collisionRadius = 3.8;
    crystalY = 7.6;
    group.add(createContactShadow(4.8));

    const lumbungThatchMat = thatchMat.clone();
    const lumbungPostMat = woodDark.clone();
    const lumbungBambooMat = new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.86 });
    const clickableRoots: THREE.Object3D[] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // Compact packed-earth village yard base
    const yardPad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.85, 0.24, 20),
      new THREE.MeshStandardMaterial({ color: 0xc4a47c, roughness: 0.92 })
    );
    yardPad.position.y = 0.12;
    yardPad.receiveShadow = true;
    group.add(yardPad);

    // 1. Tiang Lumbung & Jelepeng (Stilts + Iconic Round Anti-Rat Wooden Discs — clickable!)
    const tiangRoot = new THREE.Group();
    tiangRoot.userData.culturePart = 'tiang_lumbung';
    [-1.25, 1.25].forEach((px) => {
      [-1.25, 1.25].forEach((pz) => {
        const stoneFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.32, 10), stoneMat);
        stoneFoot.position.set(px, 0.38, pz);
        stoneFoot.userData.culturePart = 'tiang_lumbung';
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.65, 10), lumbungPostMat);
        post.position.set(px, 1.32, pz);
        post.castShadow = true;
        post.userData.culturePart = 'tiang_lumbung';
        // Wide round wooden rat-guard disc (Jelepeng) protecting stored rice!
        const ratDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.09, 18), woodWarm);
        ratDisc.position.set(px, 1.92, pz);
        ratDisc.castShadow = true;
        ratDisc.userData.culturePart = 'tiang_lumbung';
        tiangRoot.add(stoneFoot, post, ratDisc);
      });
    });
    // Cross-beams & cozy lower wooden sitting deck (Bale Bawah) under the stilts
    const underDeck = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 2.55), woodWarm);
    underDeck.position.set(0, 0.78, 0);
    underDeck.userData.culturePart = 'tiang_lumbung';
    tiangRoot.add(underDeck);
    group.add(tiangRoot);
    clickableRoots.push(tiangRoot);

    // 2. Ruang Padi (Elevated Woven Bamboo Rice Chamber & Bamboo Ladder — clickable!)
    const ruangRoot = new THREE.Group();
    ruangRoot.userData.culturePart = 'ruang_padi';
    const upperFloor = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.18, 3.05), lumbungPostMat);
    upperFloor.position.set(0, 2.15, 0);
    upperFloor.castShadow = true;
    upperFloor.userData.culturePart = 'ruang_padi';
    const chamber = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.65, 2.45), lumbungBambooMat);
    chamber.position.set(0, 3.05, 0);
    chamber.castShadow = true;
    chamber.userData.culturePart = 'ruang_padi';
    // Small elevated wooden grain hatch door facing front
    const hatchDoor = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.92, 0.14), woodDark);
    hatchDoor.position.set(0, 2.95, 1.24);
    hatchDoor.userData.culturePart = 'ruang_padi';
    // Slanted bamboo ladder leaning up to the grain hatch
    const ladderL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.45, 8), lumbungBambooMat);
    ladderL.position.set(-0.28, 1.25, 1.75);
    ladderL.rotation.x = -0.36;
    ladderL.userData.culturePart = 'ruang_padi';
    const ladderR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.45, 8), lumbungBambooMat);
    ladderR.position.set(0.28, 1.25, 1.75);
    ladderR.rotation.x = -0.36;
    ladderR.userData.culturePart = 'ruang_padi';
    ruangRoot.add(upperFloor, chamber, hatchDoor, ladderL, ladderR);
    for (let r = 0; r < 5; r++) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.62, 6), lumbungBambooMat);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(0, 0.48 + r * 0.4, 2.02 - r * 0.15);
      rung.userData.culturePart = 'ruang_padi';
      ruangRoot.add(rung);
    }
    group.add(ruangRoot);
    clickableRoots.push(ruangRoot);

    // 3. Atap Lumbung Melengkung Tinggi (Iconic Tall Curved Bonnet Alang-Alang Roof — clickable!)
    const atapRoot = new THREE.Group();
    atapRoot.userData.culturePart = 'atap_lumbung';
    // Sculpted arched bonnet profile built via Lathe/extruded curved slices so silhouette screams Sasak Bale Lumbung!
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-2.35, 0);
    roofShape.bezierCurveTo(-2.45, 1.85, -1.65, 3.65, 0, 4.45);
    roofShape.bezierCurveTo(1.65, 3.65, 2.45, 1.85, 2.35, 0);
    roofShape.closePath();
    const lumbungRoofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 3.45,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.14,
      bevelSegments: 3,
    });
    lumbungRoofGeo.translate(0, 0, -1.725);
    const lumbungRoof = new THREE.Mesh(lumbungRoofGeo, lumbungThatchMat);
    lumbungRoof.position.set(0, 2.25, 0);
    lumbungRoof.castShadow = true;
    lumbungRoof.userData.culturePart = 'atap_lumbung';
    // Dark woven bamboo ridge cap crowning the tall curved roof
    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 3.72), woodDark);
    ridgeCap.position.set(0, 6.72, 0);
    ridgeCap.userData.culturePart = 'atap_lumbung';
    // Crossed decorative wooden ridge finials at front & back gables
    [-1.85, 1.85].forEach((rz) => {
      const finL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.08), woodDark);
      finL.position.set(0, 6.85, rz);
      finL.rotation.z = 0.55;
      finL.userData.culturePart = 'atap_lumbung';
      const finR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.08), woodDark);
      finR.position.set(0, 6.85, rz);
      finR.rotation.z = -0.55;
      finR.userData.culturePart = 'atap_lumbung';
      atapRoot.add(finL, finR);
    });
    atapRoot.add(lumbungRoof, ridgeCap);
    group.add(atapRoot);
    clickableRoots.push(atapRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions: [],
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const aOn = highlightPart === 'atap_lumbung';
        const tOn = highlightPart === 'tiang_lumbung';
        const rOn = highlightPart === 'ruang_padi';

        lumbungThatchMat.emissive.copy(aOn ? goldColor : blackColor);
        lumbungThatchMat.emissiveIntensity = aOn ? 0.36 * pulse : 0;
        lumbungPostMat.emissive.copy(tOn ? goldColor : blackColor);
        lumbungPostMat.emissiveIntensity = tOn ? 0.48 * pulse : 0;
        lumbungBambooMat.emissive.copy(rOn ? goldColor : blackColor);
        lumbungBambooMat.emissiveIntensity = rOn ? 0.42 * pulse : 0;
      },
    };
  } else if (archetype === 'mbaru_niang') {
    // STAGE 10: MBARU NIANG WAE REBO (Suku Manggarai, NTT) — Towering pointed dark-ijuk cone sweeping nearly to the ground! ZERO Papua Honai!
    collisionRadius = 4.3;
    crystalY = 9.0;
    group.add(createContactShadow(5.8));

    const niangConeMat = new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.94 });
    const niangRingMat = new THREE.MeshStandardMaterial({ color: 0x7c5a36, roughness: 0.85 });
    const niangWoodMat = woodWarm.clone();
    const niangYardMat = new THREE.MeshStandardMaterial({ color: 0x8a7962, roughness: 0.92 });
    const clickableRoots: THREE.Object3D[] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // 1. Pelataran Wae Rebo (Circular Mountain Village Stone Plaza & Compang Altar — clickable!)
    const yardRoot = new THREE.Group();
    yardRoot.userData.culturePart = 'pelataran_wae_rebo';
    const stonePlaza = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 4.9, 0.24, 24), niangYardMat);
    stonePlaza.position.y = 0.12;
    stonePlaza.receiveShadow = true;
    stonePlaza.userData.culturePart = 'pelataran_wae_rebo';
    // Low circular stone ring (Compang) in front courtyard
    const compang = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.32, 14), stoneMat);
    compang.position.set(2.35, 0.36, 2.55);
    compang.castShadow = true;
    compang.userData.culturePart = 'pelataran_wae_rebo';
    yardRoot.add(stonePlaza, compang);
    group.add(yardRoot);
    clickableRoots.push(yardRoot);

    // 2. Ruang Lima Tingkat & Fondasi Panggung Rendah (Short raised timber stilts + warm entrance door — clickable!)
    const ruangRoot = new THREE.Group();
    ruangRoot.userData.culturePart = 'ruang_lima_tingkat';
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.85, 8), niangWoodMat);
      stilt.position.set(Math.cos(ang) * 2.55, 0.52, Math.sin(ang) * 2.55);
      stilt.castShadow = true;
      stilt.userData.culturePart = 'ruang_lima_tingkat';
      ruangRoot.add(stilt);
    }
    const lowerDeck = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.1, 0.22, 22), niangWoodMat);
    lowerDeck.position.y = 0.92;
    lowerDeck.userData.culturePart = 'ruang_lima_tingkat';
    // Warm recessed doorway cut into the front skirt of the tall cone
    const doorPorch = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.65, 0.9), woodDark);
    doorPorch.position.set(0, 1.55, 2.72);
    doorPorch.castShadow = true;
    doorPorch.userData.culturePart = 'ruang_lima_tingkat';
    const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.32, 0.94), glowWindowMat);
    doorGlow.position.set(0, 1.52, 2.74);
    doorGlow.userData.culturePart = 'ruang_lima_tingkat';
    const frontSteps = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.45, 0.82), stoneMat);
    frontSteps.position.set(0, 0.44, 3.35);
    frontSteps.userData.culturePart = 'ruang_lima_tingkat';
    ruangRoot.add(lowerDeck, doorPorch, doorGlow, frontSteps);
    group.add(ruangRoot);
    clickableRoots.push(ruangRoot);

    // 3. Atap Kerucut Tinggi Mbaru Niang (Towering Steep Dark-Ijuk Cone sweeping nearly to the ground — clickable!)
    const atapRoot = new THREE.Group();
    atapRoot.userData.culturePart = 'atap_mbaru_niang';
    const mainCone = new THREE.Mesh(new THREE.ConeGeometry(3.65, 7.15, 24), niangConeMat);
    mainCone.position.y = 4.35;
    mainCone.castShadow = true;
    mainCone.receiveShadow = true;
    mainCone.userData.culturePart = 'atap_mbaru_niang';
    // Horizontal woven rattan binding tiers emphasizing the 5 interior levels (Lutur, Lobo, Lentar, Lempa Rae, Hekang Kode)!
    [1.6, 2.85, 4.1, 5.35, 6.45].forEach((ry, idx) => {
      const r = 3.22 - idx * 0.58;
      const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.085, 8, 24), niangRingMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = ry;
      band.userData.culturePart = 'atap_mbaru_niang';
      atapRoot.add(band);
    });
    // Distinct woven top cap & finial crown of Mbaru Niang
    const crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 0.48, 12), niangRingMat);
    crownCap.position.y = 7.92;
    crownCap.userData.culturePart = 'atap_mbaru_niang';
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
    finial.position.y = 8.32;
    finial.userData.culturePart = 'atap_mbaru_niang';
    atapRoot.add(mainCone, crownCap, finial);
    group.add(atapRoot);
    clickableRoots.push(atapRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions: [],
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const aOn = highlightPart === 'atap_mbaru_niang';
        const rOn = highlightPart === 'ruang_lima_tingkat';
        const yOn = highlightPart === 'pelataran_wae_rebo';

        niangConeMat.emissive.copy(aOn ? goldColor : blackColor);
        niangConeMat.emissiveIntensity = aOn ? 0.34 * pulse : 0;
        niangRingMat.emissive.copy(aOn ? goldColor : blackColor);
        niangRingMat.emissiveIntensity = aOn ? 0.48 * pulse : 0;
        niangWoodMat.emissive.copy(rOn ? goldColor : blackColor);
        niangWoodMat.emissiveIntensity = rOn ? 0.48 * pulse : 0;
        niangYardMat.emissive.copy(yOn ? goldColor : blackColor);
        niangYardMat.emissiveIntensity = yOn ? 0.38 * pulse : 0;
      },
    };
  } else if (archetype === 'gapura_bali') {
    // 3. GAPURA CANDI BENTAR & BALE BALI (Bali & Nusa Tenggara)
    collisionRadius = 3.6;
    crystalY = 7.2;
    group.add(createContactShadow(4.8));

    const court = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.36, 4.6), stoneMat);
    court.position.y = 0.18;
    court.receiveShadow = true;
    group.add(court);

    // Symmetrical Twin Split-Gate Towers (Candi Bentar)
    [-1, 1].forEach((side) => {
      const tower = new THREE.Group();
      tower.position.set(side * 1.95, 0.36, 1.2);
      for (let t = 0; t < 6; t++) {
        const w = 1.55 - t * 0.18;
        const d = 1.45 - t * 0.16;
        const tier = new THREE.Mesh(
          new THREE.BoxGeometry(w, 0.72, d),
          t % 2 === 0 ? terracottaMat : darkAndesite
        );
        // Flat inner face facing the split center!
        tier.position.set(side * (t * 0.09), 0.36 + t * 0.72, 0);
        tier.castShadow = true;
        tower.add(tier);
      }
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 4), goldMat);
      cap.position.set(side * 0.45, 4.9, 0);
      tower.add(cap);
      group.add(tower);

      // Ceremonial Yellow-Gold Payung Tedung Umbrellas flanking the gate
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 6), woodDark);
      pole.position.set(side * 3.1, 1.8, 1.6);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.45, 12), goldMat);
      canopy.position.set(side * 3.1, 3.4, 1.6);
      group.add(pole, canopy);
    });

    // Rear Traditional Bale Pavilion with ijuk roof
    const baleFloor = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 2.6), terracottaMat);
    baleFloor.position.set(0, 0.68, -1.1);
    [-1.4, 1.4].forEach((px) => {
      [-0.9, 0.9].forEach((pz) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.2, 8), crimsonMat);
        p.position.set(px, 2.0, -1.1 + pz);
        group.add(p);
      });
    });
    const baleRoof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.9, 4), ijukMat);
    baleRoof.rotation.y = Math.PI / 4;
    baleRoof.position.set(0, 3.9, -1.1);
    baleRoof.castShadow = true;
    group.add(baleFloor, baleRoof);
  } else if (archetype === 'rumah_radakng') {
    // STAGE 11: RUMAH RADAKNG (Suku Dayak, Kalimantan Barat) — Very long stilt longhouse on tall ironwood (kayu ulin) posts, wide veranda (pante/serambi), notched timber ladder!
    collisionRadius = 4.5;
    crystalY = 7.4;
    group.add(createContactShadow(6.2));

    const ulinStiltMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.88 });
    const serambiMat = new THREE.MeshStandardMaterial({ color: 0x8a522a, roughness: 0.78 });
    const ladderMat = new THREE.MeshStandardMaterial({ color: 0x6b3e1f, roughness: 0.8 });
    const roofShingleMat = new THREE.MeshStandardMaterial({ color: 0x432818, roughness: 0.92 });
    const shieldRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.52 });
    const shieldGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 });
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // 1. Tiang Kayu Ulin Tinggi (Tall dark ironwood stilt forest supporting the longhouse — clickable!)
    const tiangRoot = new THREE.Group();
    tiangRoot.userData.culturePart = 'tiang_ulin_radakng';
    for (let x = -4.2; x <= 4.21; x += 1.4) {
      [-1.75, 0, 1.75].forEach((z) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.2, 8), ulinStiltMat);
        post.position.set(x, 1.1, z);
        post.castShadow = true;
        post.userData.culturePart = 'tiang_ulin_radakng';
        tiangRoot.add(post);
      });
    }
    // Cross-bracing ironwood beams
    [-1.75, 1.75].forEach((z) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.16, 0.18), ulinStiltMat);
      beam.position.set(0, 1.05, z);
      beam.userData.culturePart = 'tiang_ulin_radakng';
      tiangRoot.add(beam);
    });
    group.add(tiangRoot);
    clickableRoots.push(tiangRoot);

    // 2. Serambi / Pante Panjang (Very long wide communal veranda & multi-family longhouse body — clickable!)
    const serambiRoot = new THREE.Group();
    serambiRoot.userData.culturePart = 'serambi_radakng';
    const deck = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.24, 4.4), serambiMat);
    deck.position.set(0, 2.22, 0.15);
    deck.castShadow = true;
    deck.receiveShadow = true;
    deck.userData.culturePart = 'serambi_radakng';
    // Front wooden railing along the open communal veranda
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(9.3, 0.12, 0.12), serambiMat);
    railTop.position.set(0, 3.05, 2.25);
    railTop.userData.culturePart = 'serambi_radakng';
    for (let rx = -4.3; rx <= 4.31; rx += 1.075) {
      if (Math.abs(rx) < 0.7) continue; // opening for ladder entrance
      const baluster = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.11), serambiMat);
      baluster.position.set(rx, 2.66, 2.25);
      baluster.userData.culturePart = 'serambi_radakng';
      serambiRoot.add(baluster);
    }
    // Long multi-family hall behind the wide veranda (distinctly wider & longer than generic betang!)
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.15, 2.6), woodWarm);
    mainBody.position.set(0, 3.38, -0.65);
    mainBody.castShadow = true;
    mainBody.userData.culturePart = 'serambi_radakng';
    // Multiple family doorways along the longhouse wall
    [-3.0, -1.0, 1.0, 3.0].forEach((dx) => {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.25, 0.08), woodDark);
      door.position.set(dx, 2.98, 0.67);
      door.userData.culturePart = 'serambi_radakng';
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.09), glowWindowMat);
      win.position.set(dx + 0.55, 3.45, 0.67);
      serambiRoot.add(door, win);
    });
    // Red-gold-black Dayak shield & carved hornbill ridge band
    const friezeRed = new THREE.Mesh(new THREE.BoxGeometry(8.75, 0.28, 2.72), shieldRedMat);
    friezeRed.position.set(0, 4.32, -0.65);
    const friezeGold = new THREE.Mesh(new THREE.BoxGeometry(8.78, 0.1, 2.75), shieldGoldMat);
    friezeGold.position.set(0, 4.14, -0.65);
    [-2.4, 2.4].forEach((sx) => {
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 0.08), shieldRedMat);
      shield.position.set(sx, 3.4, 0.72);
      const shieldStripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 0.1), shieldGoldMat);
      shieldStripe.position.set(sx, 3.4, 0.73);
      serambiRoot.add(shield, shieldStripe);
    });
    serambiRoot.add(deck, railTop, mainBody, friezeRed, friezeGold);
    group.add(serambiRoot);
    clickableRoots.push(serambiRoot);

    // Long overhanging ironwood shingle roof sheltering both hall and open veranda
    const roofGeo = new THREE.CylinderGeometry(0.12, 2.95, 9.8, 3);
    roofGeo.rotateZ(Math.PI / 2);
    roofGeo.rotateX(Math.PI / 6);
    const roof = new THREE.Mesh(roofGeo, roofShingleMat);
    roof.scale.set(1, 0.78, 1.18);
    roof.position.set(0, 5.25, -0.1);
    roof.castShadow = true;
    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(9.95, 0.16, 0.26), shieldGoldMat);
    ridgeCap.position.set(0, 6.45, -0.1);
    group.add(roof, ridgeCap);

    // 3. Tangga Kayu Bertakik (Notched ironwood ladder leading up to the longhouse veranda — clickable!)
    const tanggaRoot = new THREE.Group();
    tanggaRoot.userData.culturePart = 'tangga_radakng';
    [-0.42, 0.42].forEach((tx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.14), ladderMat);
      rail.position.set(tx, 1.15, 2.95);
      rail.rotation.x = -0.58;
      rail.castShadow = true;
      rail.userData.culturePart = 'tangga_radakng';
      tanggaRoot.add(rail);
    });
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const ry = 0.28 + t * 1.82;
      const rz = 3.55 - t * 1.25;
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.11, 0.22), ladderMat);
      rung.position.set(0, ry, rz);
      rung.castShadow = true;
      rung.userData.culturePart = 'tangga_radakng';
      tanggaRoot.add(rung);
      rungLocalPositions.push([0, ry + 0.08, rz]);
    }
    group.add(tanggaRoot);
    clickableRoots.push(tanggaRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const tOn = highlightPart === 'tangga_radakng';
        const sOn = highlightPart === 'serambi_radakng';
        const pOn = highlightPart === 'tiang_ulin_radakng';

        ladderMat.emissive.copy(tOn ? goldColor : blackColor);
        ladderMat.emissiveIntensity = tOn ? 0.55 * pulse : 0;
        serambiMat.emissive.copy(sOn ? goldColor : blackColor);
        serambiMat.emissiveIntensity = sOn ? 0.45 * pulse : 0;
        ulinStiltMat.emissive.copy(pOn ? goldColor : blackColor);
        ulinStiltMat.emissiveIntensity = pOn ? 0.55 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_bubungan_tinggi') {
    // STAGE 12: RUMAH BUBUNGAN TINGGI (Suku Banjar, Kalimantan Selatan) — Dramatically tall steep central roof + crossed finial (Jamang), symmetrical Anjung side wings, stepped Palatar porch!
    collisionRadius = 4.2;
    crystalY = 9.2;
    group.add(createContactShadow(5.6));

    const banjarRoofMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.88 });
    const banjarTrimGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.45 });
    const banjarWallMat = new THREE.MeshStandardMaterial({ color: 0x9a6434, roughness: 0.74 });
    const banjarGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.58 });
    const palatarMat = new THREE.MeshStandardMaterial({ color: 0x7c4824, roughness: 0.78 });
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // Timber stilts supporting the riverside Banjar house
    for (let x = -3.4; x <= 3.41; x += 1.7) {
      [-1.5, 0, 1.5].forEach((z) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.25, 8), woodDark);
        post.position.set(x, 0.625, z);
        post.castShadow = true;
        group.add(post);
      });
    }

    // 1. Palatar / Teras Bertingkat Depan (Stepped front Banjar porch & railings — clickable!)
    const palatarRoot = new THREE.Group();
    palatarRoot.userData.culturePart = 'palatar_banjar';
    const deckBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 4.4), palatarMat);
    deckBase.position.set(0, 1.28, 0.25);
    deckBase.receiveShadow = true;
    deckBase.userData.culturePart = 'palatar_banjar';
    const frontPorch = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 1.65), palatarMat);
    frontPorch.position.set(0, 1.25, 2.65);
    frontPorch.userData.culturePart = 'palatar_banjar';
    // Banjar green-gold carved porch pillars & balustrade
    [-1.55, 1.55].forEach((px) => {
      const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.05, 8), banjarGreenMat);
      pCol.position.set(px, 2.32, 3.3);
      pCol.userData.culturePart = 'palatar_banjar';
      palatarRoot.add(pCol);
    });
    const porchCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.14, 1.85), banjarRoofMat);
    porchCanopy.position.set(0, 3.38, 2.68);
    porchCanopy.rotation.x = 0.28;
    porchCanopy.userData.culturePart = 'palatar_banjar';
    const porchTrim = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.12), banjarTrimGoldMat);
    porchTrim.position.set(0, 3.16, 3.55);
    // Front wooden steps into Palatar
    for (let s = 0; s < 4; s++) {
      const sy = 0.24 + s * 0.27;
      const sz = 4.18 - s * 0.24;
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.28), palatarMat);
      step.position.set(0, sy, sz);
      step.userData.culturePart = 'palatar_banjar';
      palatarRoot.add(step);
      rungLocalPositions.push([0, sy + 0.08, sz]);
    }
    palatarRoot.add(deckBase, frontPorch, porchCanopy, porchTrim);
    group.add(palatarRoot);
    clickableRoots.push(palatarRoot);

    // Central core timber hall
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.25, 3.4), woodWarm);
    mainHall.position.set(0, 2.5, 0.0);
    mainHall.castShadow = true;
    const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.12), woodDark);
    frontDoor.position.set(0, 2.22, 1.72);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.68, 0.09), banjarTrimGoldMat);
    doorFrame.position.set(0, 2.22, 1.7);
    group.add(mainHall, doorFrame, frontDoor);

    // 2. Anjung Kiri & Kanan (Symmetrical side wing rooms flanking the central hall — clickable!)
    const anjungRoot = new THREE.Group();
    anjungRoot.userData.culturePart = 'anjung_banjar';
    [-1, 1].forEach((side) => {
      const wingRoom = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.95, 2.55), banjarWallMat);
      wingRoom.position.set(side * 2.62, 2.36, -0.1);
      wingRoom.castShadow = true;
      wingRoom.userData.culturePart = 'anjung_banjar';
      const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.16, 2.9), banjarRoofMat);
      wingRoof.position.set(side * 2.68, 3.55, -0.1);
      wingRoof.rotation.z = -side * 0.24;
      wingRoof.castShadow = true;
      wingRoof.userData.culturePart = 'anjung_banjar';
      const wingWin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 0.1), glowWindowMat);
      wingWin.position.set(side * 2.62, 2.48, 1.2);
      wingWin.userData.culturePart = 'anjung_banjar';
      const wingTrim = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.12, 2.62), banjarGreenMat);
      wingTrim.position.set(side * 2.62, 3.28, -0.1);
      anjungRoot.add(wingRoom, wingRoof, wingWin, wingTrim);
    });
    group.add(anjungRoot);
    clickableRoots.push(anjungRoot);

    // 3. Atap Bubungan Tinggi (Dramatically tall, steep central ridged roof + crossed Jamang finial — clickable!)
    const atapRoot = new THREE.Group();
    atapRoot.userData.culturePart = 'atap_bubungan_tinggi';
    // Steep towering triangular prism roof rising dramatically above the house!
    const steepRoofGeo = new THREE.CylinderGeometry(0.08, 2.45, 3.9, 3);
    steepRoofGeo.rotateZ(Math.PI / 2);
    steepRoofGeo.rotateX(Math.PI / 6);
    const steepRoof = new THREE.Mesh(steepRoofGeo, banjarRoofMat);
    steepRoof.scale.set(1.0, 2.15, 0.92);
    steepRoof.position.set(0, 5.55, 0.0);
    steepRoof.castShadow = true;
    steepRoof.userData.culturePart = 'atap_bubungan_tinggi';
    // Decorative golden Banjar bargeboard & ridge crest
    const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.16, 0.22), banjarTrimGoldMat);
    ridgeBar.position.set(0, 8.08, 0.0);
    ridgeBar.userData.culturePart = 'atap_bubungan_tinggi';
    // Iconic crossed roof peak finial (Jamang / Layang-layang Banjar) on both ends of the towering ridge!
    [-1.95, 1.95].forEach((fx) => {
      const hornL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.1), banjarTrimGoldMat);
      hornL.position.set(fx, 8.38, -0.12);
      hornL.rotation.x = 0.55;
      hornL.userData.culturePart = 'atap_bubungan_tinggi';
      const hornR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.1), banjarTrimGoldMat);
      hornR.position.set(fx, 8.38, 0.12);
      hornR.rotation.x = -0.55;
      hornR.userData.culturePart = 'atap_bubungan_tinggi';
      atapRoot.add(hornL, hornR);
    });
    atapRoot.add(steepRoof, ridgeBar);
    group.add(atapRoot);
    clickableRoots.push(atapRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const aOn = highlightPart === 'atap_bubungan_tinggi';
        const wOn = highlightPart === 'anjung_banjar';
        const pOn = highlightPart === 'palatar_banjar';

        banjarRoofMat.emissive.copy(aOn ? goldColor : blackColor);
        banjarRoofMat.emissiveIntensity = aOn ? 0.46 * pulse : 0;
        banjarTrimGoldMat.emissive.copy(aOn ? goldColor : blackColor);
        banjarTrimGoldMat.emissiveIntensity = aOn ? 0.55 * pulse : 0;
        banjarWallMat.emissive.copy(wOn ? goldColor : blackColor);
        banjarWallMat.emissiveIntensity = wOn ? 0.48 * pulse : 0;
        palatarMat.emissive.copy(pOn ? goldColor : blackColor);
        palatarMat.emissiveIntensity = pOn ? 0.5 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_lamin') {
    // STAGE 13: RUMAH LAMIN (Suku Dayak Kenyah, Kalimantan Timur) — Elevated longhouse with bold YELLOW, BLACK & WHITE Kenyah facade carvings, tall Blontang totem poles in front, wide communal hall!
    collisionRadius = 4.6;
    crystalY = 7.6;
    group.add(createContactShadow(6.4));

    const laminDeckMat = new THREE.MeshStandardMaterial({ color: 0x6b3e1f, roughness: 0.78 });
    const laminYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.44 });
    const laminBlackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.62 });
    const laminWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52 });
    const blontangMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.8 });
    const laminRoofMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.9 });
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // Tall ironwood stilt foundation
    for (let x = -4.2; x <= 4.21; x += 1.4) {
      [-1.7, 0, 1.7].forEach((z) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 1.95, 8), woodDark);
        post.position.set(x, 0.975, z);
        post.castShadow = true;
        group.add(post);
      });
    }

    // 1. Balai Panjang Lamin (Wide elevated communal hall & timber stairs — clickable!)
    const balaiRoot = new THREE.Group();
    balaiRoot.userData.culturePart = 'balai_panjang_lamin';
    const deck = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.25, 4.3), laminDeckMat);
    deck.position.set(0, 1.98, 0.1);
    deck.castShadow = true;
    deck.receiveShadow = true;
    deck.userData.culturePart = 'balai_panjang_lamin';
    const hallBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.2, 2.9), laminBlackMat);
    hallBody.position.set(0, 3.18, -0.45);
    hallBody.castShadow = true;
    hallBody.userData.culturePart = 'balai_panjang_lamin';
    // Front wooden stairs leading up to Balai Panjang
    for (let i = 0; i < 5; i++) {
      const sy = 0.28 + i * 0.36;
      const sz = 3.25 - i * 0.25;
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.28), laminDeckMat);
      step.position.set(0, sy, sz);
      step.userData.culturePart = 'balai_panjang_lamin';
      balaiRoot.add(step);
      rungLocalPositions.push([0, sy + 0.08, sz]);
    }
    balaiRoot.add(deck, hallBody);
    group.add(balaiRoot);
    clickableRoots.push(balaiRoot);

    // 2. Ukiran Khas Dayak Kenyah (Bold YELLOW, BLACK & WHITE facade panels & hornbill roof crest — clickable!)
    const ukiranRoot = new THREE.Group();
    ukiranRoot.userData.culturePart = 'ukiran_lamin';
    // Signature yellow-black-white horizontal Kenyah carved frieze strips along front facade
    const yellowBand = new THREE.Mesh(new THREE.BoxGeometry(8.64, 0.56, 0.12), laminYellowMat);
    yellowBand.position.set(0, 3.85, 1.03);
    yellowBand.userData.culturePart = 'ukiran_lamin';
    const whiteBand = new THREE.Mesh(new THREE.BoxGeometry(8.66, 0.16, 0.14), laminWhiteMat);
    whiteBand.position.set(0, 3.48, 1.04);
    whiteBand.userData.culturePart = 'ukiran_lamin';
    const lowerYellow = new THREE.Mesh(new THREE.BoxGeometry(8.64, 0.28, 0.12), laminYellowMat);
    lowerYellow.position.set(0, 2.35, 1.03);
    lowerYellow.userData.culturePart = 'ukiran_lamin';
    // Alternating black-and-white geometric Kenyah spiral/diamond medallions along the yellow frieze
    for (let ux = -3.6; ux <= 3.61; ux += 1.2) {
      const blackDiamond = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.16), laminBlackMat);
      blackDiamond.rotation.z = Math.PI / 4;
      blackDiamond.position.set(ux, 3.85, 1.06);
      blackDiamond.userData.culturePart = 'ukiran_lamin';
      const whiteDot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), laminWhiteMat);
      whiteDot.position.set(ux, 3.85, 1.13);
      whiteDot.userData.culturePart = 'ukiran_lamin';
      ukiranRoot.add(blackDiamond, whiteDot);
    }
    // High carved gable hornbill ridge ornament in yellow & white
    const ridgeCrest = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.24, 0.22), laminYellowMat);
    ridgeCrest.position.set(0, 6.28, -0.2);
    ridgeCrest.userData.culturePart = 'ukiran_lamin';
    [-4.55, 4.55].forEach((gx) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.92, 5), laminWhiteMat);
      finial.position.set(gx, 6.68, -0.2);
      finial.rotation.z = gx > 0 ? -0.35 : 0.35;
      finial.userData.culturePart = 'ukiran_lamin';
      ukiranRoot.add(finial);
    });
    ukiranRoot.add(yellowBand, whiteBand, lowerYellow, ridgeCrest);
    group.add(ukiranRoot);
    clickableRoots.push(ukiranRoot);

    // Long pitched ironwood shingle roof
    const laminRoofGeo = new THREE.CylinderGeometry(0.12, 2.85, 9.5, 3);
    laminRoofGeo.rotateZ(Math.PI / 2);
    laminRoofGeo.rotateX(Math.PI / 6);
    const laminRoof = new THREE.Mesh(laminRoofGeo, laminRoofMat);
    laminRoof.scale.set(1, 0.84, 1.12);
    laminRoof.position.set(0, 5.05, -0.2);
    laminRoof.castShadow = true;
    group.add(laminRoof);

    // 3. Patung Blontang (Tall carved wooden cultural totem pillars standing in front courtyard — clickable!)
    const blontangRoot = new THREE.Group();
    blontangRoot.userData.culturePart = 'patung_blontang';
    [-3.15, 3.15].forEach((bx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.5, 10), blontangMat);
      pole.position.set(bx, 1.75, 3.35);
      pole.castShadow = true;
      pole.userData.culturePart = 'patung_blontang';
      const headCarve = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.65, 0.42), laminYellowMat);
      headCarve.position.set(bx, 2.85, 3.35);
      headCarve.userData.culturePart = 'patung_blontang';
      const motifBand = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.24, 10), laminWhiteMat);
      motifBand.position.set(bx, 1.8, 3.35);
      motifBand.userData.culturePart = 'patung_blontang';
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.58, 6), laminBlackMat);
      crown.position.set(bx, 3.65, 3.35);
      crown.userData.culturePart = 'patung_blontang';
      blontangRoot.add(pole, headCarve, motifBand, crown);
    });
    group.add(blontangRoot);
    clickableRoots.push(blontangRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const uOn = highlightPart === 'ukiran_lamin';
        const bOn = highlightPart === 'patung_blontang';
        const hOn = highlightPart === 'balai_panjang_lamin';

        laminYellowMat.emissive.copy(uOn ? goldColor : blackColor);
        laminYellowMat.emissiveIntensity = uOn ? 0.58 * pulse : 0;
        laminWhiteMat.emissive.copy(uOn ? goldColor : blackColor);
        laminWhiteMat.emissiveIntensity = uOn ? 0.42 * pulse : 0;
        blontangMat.emissive.copy(bOn ? goldColor : blackColor);
        blontangMat.emissiveIntensity = bOn ? 0.58 * pulse : 0;
        laminDeckMat.emissive.copy(hOn ? goldColor : blackColor);
        laminDeckMat.emissiveIntensity = hOn ? 0.52 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_betang') {
    // 4. RUMAH BETANG (Kalimantan Tengah / umum)
    collisionRadius = 4.0;
    crystalY = 6.8;
    group.add(createContactShadow(5.2));

    // Elevated ironwood (Kayu Ulin) stilt pillars
    for (let x = -3.0; x <= 3.0; x += 1.5) {
      [-1.5, 1.5].forEach((z) => {
        const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 1.75, 8), woodDark);
        stilt.position.set(x, 0.875, z);
        stilt.castShadow = true;
        group.add(stilt);
      });
    }

    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 4.1), woodDark);
    deck.position.y = 1.75;
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.15, 3.3), woodWarm);
    body.position.y = 2.95;
    body.castShadow = true;
    group.add(deck, body);

    // Colorful Dayak carved frieze & shields
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(6.72, 0.34, 3.42), crimsonMat);
    frieze.position.y = 3.85;
    const goldFrieze = new THREE.Mesh(new THREE.BoxGeometry(6.74, 0.12, 3.45), goldMat);
    goldFrieze.position.y = 3.65;
    group.add(frieze, goldFrieze);

    // Long pitched shingle roof
    const roofGeo = new THREE.CylinderGeometry(0.1, 2.75, 7.6, 3);
    roofGeo.rotateZ(Math.PI / 2);
    roofGeo.rotateX(Math.PI / 6);
    const roof = new THREE.Mesh(roofGeo, woodDark);
    roof.scale.set(1, 0.82, 1.05);
    roof.position.y = 4.85;
    roof.castShadow = true;
    group.add(roof);

    // Twin Carved Blontang Totem Poles flanking entry ladder
    [-2.4, 2.4].forEach((tx) => {
      const totem = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 3.5, 8), woodWarm);
      totem.position.set(tx, 1.75, 2.6);
      totem.castShadow = true;
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
      cap.position.set(tx, 3.7, 2.6);
      group.add(totem, cap);
    });

    const ladder = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.22), woodDark);
    ladder.position.set(0, 0.95, 2.4);
    ladder.rotation.x = -0.48;
    group.add(ladder);
  } else if (archetype === 'balla_lompoa') {
    // STAGE 14: BALLA LOMPOA (Rumah Adat Kerajaan Gowa, Sulawesi Selatan) — Elevated wooden stilt hall, gable roof + stacked Timpa Laja tiers + front veranda stairs!
    collisionRadius = 4.4;
    crystalY = 7.4;
    group.add(createContactShadow(5.8));

    const ulinMat = new THREE.MeshStandardMaterial({ color: 0x5c361c, roughness: 0.78 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x7a4726, roughness: 0.72 });
    const stairMat = new THREE.MeshStandardMaterial({ color: 0x8d5730, roughness: 0.75 });
    const timpaWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });
    const timpaGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.34, metalness: 0.52 });
    const roofShingleMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.88 });
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // 1. Tiang & Badan Rumah Panggung Balla Lompoa (Badan utama + kolong stilt pillars — clickable!)
    const badanRoot = new THREE.Group();
    badanRoot.userData.culturePart = 'badan_balla_lompoa';
    for (let x = -3.0; x <= 3.01; x += 1.5) {
      [-1.7, 0, 1.7].forEach((z) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.9, 0.24), ulinMat);
        post.position.set(x, 0.95, z);
        post.castShadow = true;
        post.userData.culturePart = 'badan_balla_lompoa';
        badanRoot.add(post);
      });
    }
    const deckFloor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 4.4), ulinMat);
    deckFloor.position.set(0, 1.92, 0);
    deckFloor.castShadow = true;
    deckFloor.receiveShadow = true;
    deckFloor.userData.culturePart = 'badan_balla_lompoa';

    const hallWalls = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.15, 3.25), wallMat);
    hallWalls.position.set(0, 3.08, -0.35);
    hallWalls.castShadow = true;
    hallWalls.userData.culturePart = 'badan_balla_lompoa';

    // Warm carved wooden windows along facade
    [-1.8, -0.75, 0.75, 1.8].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.08), glowWindowMat);
      win.position.set(wx, 3.12, 1.29);
      win.userData.culturePart = 'badan_balla_lompoa';
      badanRoot.add(win);
    });
    badanRoot.add(deckFloor, hallWalls);
    group.add(badanRoot);
    clickableRoots.push(badanRoot);

    // 2. Tangga Depan & Teras Penyambutan (Front wooden staircase with banister — clickable!)
    const tanggaRoot = new THREE.Group();
    tanggaRoot.userData.culturePart = 'tangga_balla_lompoa';
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.35), stairMat);
    porchDeck.position.set(0, 1.92, 2.05);
    porchDeck.castShadow = true;
    porchDeck.userData.culturePart = 'tangga_balla_lompoa';
    tanggaRoot.add(porchDeck);

    // Porch roof awning
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.14, 1.55), roofShingleMat);
    porchRoof.position.set(0, 3.72, 2.05);
    porchRoof.rotation.x = 0.26;
    porchRoof.userData.culturePart = 'tangga_balla_lompoa';
    tanggaRoot.add(porchRoof);
    [-1.12, 1.12].forEach((px) => {
      const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.8, 8), ulinMat);
      pCol.position.set(px, 2.82, 2.55);
      pCol.userData.culturePart = 'tangga_balla_lompoa';
      tanggaRoot.add(pCol);
    });

    for (let i = 0; i < 5; i++) {
      const sy = 0.34 + i * 0.34;
      const sz = 3.85 - i * 0.28;
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.3), stairMat);
      step.position.set(0, sy, sz);
      step.castShadow = true;
      step.userData.culturePart = 'tangga_balla_lompoa';
      tanggaRoot.add(step);
      rungLocalPositions.push([0, sy + 0.08, sz]);
    }
    [-0.78, 0.78].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 2.15), ulinMat);
      rail.position.set(rx, 1.32, 3.22);
      rail.rotation.x = 0.7;
      rail.userData.culturePart = 'tangga_balla_lompoa';
      tanggaRoot.add(rail);
    });
    group.add(tanggaRoot);
    clickableRoots.push(tanggaRoot);

    // Pitched Gable Roof (Atap Pelana) spanning across the main hall
    const gableRoofGeo = new THREE.CylinderGeometry(0.12, 2.95, 7.6, 3);
    gableRoofGeo.rotateZ(Math.PI / 2);
    gableRoofGeo.rotateX(Math.PI / 6);
    const gableRoof = new THREE.Mesh(gableRoofGeo, roofShingleMat);
    gableRoof.scale.set(1, 0.85, 1.1);
    gableRoof.position.set(0, 5.05, -0.25);
    gableRoof.castShadow = true;
    group.add(gableRoof);

    // 3. Timpa Laja (Stacked triangular gable tiers on front & side eaves — clickable!)
    const timpaRoot = new THREE.Group();
    timpaRoot.userData.culturePart = 'timpa_laja';
    // Front ceremonial triangular gable dormer with 3 stacked Bugis-Makassar Timpa Laja tiers
    const gableWall = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.75, 4), wallMat);
    gableWall.rotation.y = Math.PI / 4;
    gableWall.scale.set(1.15, 1, 0.35);
    gableWall.position.set(0, 4.95, 1.6);
    gableWall.userData.culturePart = 'timpa_laja';
    timpaRoot.add(gableWall);

    [0, 1, 2].forEach((tier) => {
      const w = 2.45 - tier * 0.56;
      const y = 4.35 + tier * 0.44;
      const z = 1.88 + tier * 0.04;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, 0.1), timpaWhiteMat);
      panel.position.set(0, y, z);
      panel.userData.culturePart = 'timpa_laja';
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.08, 0.12), timpaGoldMat);
      trim.position.set(0, y + 0.14, z + 0.01);
      trim.userData.culturePart = 'timpa_laja';
      timpaRoot.add(panel, trim);
    });
    // Also place stepped Timpa Laja gable ornaments at left/right roof ends
    [-3.72, 3.72].forEach((gx) => {
      [0, 1, 2].forEach((tier) => {
        const d = 2.6 - tier * 0.65;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, d), tier % 2 === 0 ? timpaWhiteMat : timpaGoldMat);
        bar.position.set(gx, 4.45 + tier * 0.48, -0.25);
        bar.userData.culturePart = 'timpa_laja';
        timpaRoot.add(bar);
      });
    });
    group.add(timpaRoot);
    clickableRoots.push(timpaRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const bOn = highlightPart === 'badan_balla_lompoa';
        const tOn = highlightPart === 'tangga_balla_lompoa';
        const lOn = highlightPart === 'timpa_laja';

        wallMat.emissive.copy(bOn ? goldColor : blackColor);
        wallMat.emissiveIntensity = bOn ? 0.5 * pulse : 0;
        stairMat.emissive.copy(tOn ? goldColor : blackColor);
        stairMat.emissiveIntensity = tOn ? 0.55 * pulse : 0;
        timpaGoldMat.emissive.copy(lOn ? goldColor : blackColor);
        timpaGoldMat.emissiveIntensity = lOn ? 0.65 * pulse : 0;
        timpaWhiteMat.emissive.copy(lOn ? goldColor : blackColor);
        timpaWhiteMat.emissiveIntensity = lOn ? 0.42 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_tongkonan') {
    // STAGE 15: RUMAH TONGKONAN (Tana Toraja, Sulawesi Selatan) — Soaring boat-shaped saddle roof, 4-color Pa'ssura carvings & Tulak Somba!
    collisionRadius = 3.8;
    crystalY = 7.6;
    group.add(createContactShadow(4.8));

    const stiltMat = woodDark.clone();
    const hullMat = woodDark.clone();
    const passuraMat = new THREE.MeshStandardMaterial({
      map: getTorajaPassuraCarvingTexture(),
      roughness: 0.55,
    });
    const tulakMat = woodWarm.clone();
    const tongkonanRoofMat = ijukMat.clone();
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // Sturdy stilt foundation
    [-1.4, 1.4].forEach((px) => {
      [-2.0, 0, 2.0].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.75, 0.24), stiltMat);
        post.position.set(px, 0.875, pz);
        post.castShadow = true;
        group.add(post);
      });
    });

    // Front wooden stairs leading up to the Tongkonan threshold
    for (let i = 0; i < 4; i++) {
      const sy = 0.32 + i * 0.36;
      const sz = 3.65 - i * 0.28;
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.28), woodWarm);
      step.position.set(0.58, sy, sz);
      step.castShadow = true;
      group.add(step);
      rungLocalPositions.push([0.58, sy + 0.08, sz]);
    }

    // 1. Ukiran Pa'ssura (Main Toraja house body & 4-color carved front/side panels — clickable!)
    const ukiranRoot = new THREE.Group();
    ukiranRoot.userData.culturePart = 'ukiran_passura';
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.15, 4.6), hullMat);
    hull.position.y = 2.75;
    hull.castShadow = true;
    hull.userData.culturePart = 'ukiran_passura';

    const frontPassura = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.02, 0.14), passuraMat);
    frontPassura.position.set(0, 2.88, 2.38);
    frontPassura.userData.culturePart = 'ukiran_passura';

    const redBand = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.42, 4.68), crimsonMat);
    redBand.position.y = 2.28;
    redBand.userData.culturePart = 'ukiran_passura';
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.18, 4.7), goldMat);
    goldBand.position.y = 3.45;
    goldBand.userData.culturePart = 'ukiran_passura';
    ukiranRoot.add(hull, frontPassura, redBand, goldBand);
    group.add(ukiranRoot);
    clickableRoots.push(ukiranRoot);

    // 2. Tiang Tulak Somba (Tall front & back ridge support columns + horn ornament — clickable!)
    const tulakRoot = new THREE.Group();
    tulakRoot.userData.culturePart = 'tiang_tulak_somba';
    [-3.15, 3.15].forEach((tz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.2, 8), tulakMat);
      col.position.set(0, 2.6, tz);
      col.castShadow = true;
      col.userData.culturePart = 'tiang_tulak_somba';
      tulakRoot.add(col);
    });
    const hornBar = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 6, 14, Math.PI), goldMat);
    hornBar.rotation.z = Math.PI;
    hornBar.position.set(0, 3.4, 3.32);
    hornBar.userData.culturePart = 'tiang_tulak_somba';
    tulakRoot.add(hornBar);
    group.add(tulakRoot);
    clickableRoots.push(tulakRoot);

    // 3. Atap Tongkonan (Dramatic Boat-Shaped Sweeping Roof rotated along Z axis — clickable!)
    const atapRoot = new THREE.Group();
    atapRoot.userData.culturePart = 'atap_tongkonan';
    const boatRoof = createCurvedHornRoof(8.2, 4.2, 2.55, tongkonanRoofMat);
    boatRoof.rotation.y = Math.PI / 2;
    boatRoof.position.y = 3.95;
    boatRoof.traverse((c) => {
      c.userData.culturePart = 'atap_tongkonan';
    });
    atapRoot.add(boatRoof);
    group.add(atapRoot);
    clickableRoots.push(atapRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, dt, highlightPart, ukiranZoomed }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const aOn = highlightPart === 'atap_tongkonan';
        const uOn = highlightPart === 'ukiran_passura';
        const tOn = highlightPart === 'tiang_tulak_somba';

        tongkonanRoofMat.emissive.copy(aOn ? goldColor : blackColor);
        tongkonanRoofMat.emissiveIntensity = aOn ? 0.5 * pulse : 0;
        passuraMat.emissive.copy(uOn ? goldColor : blackColor);
        passuraMat.emissiveIntensity = uOn ? 0.52 * pulse : 0;
        tulakMat.emissive.copy(tOn ? goldColor : blackColor);
        tulakMat.emissiveIntensity = tOn ? 0.55 * pulse : 0;

        const targetScale = ukiranZoomed ? 1.12 : 1.0;
        const nextScale = THREE.MathUtils.damp(frontPassura.scale.x, targetScale, 8, dt);
        frontPassura.scale.set(nextScale, nextScale, 1);
      },
    };
  } else if (archetype === 'rumah_walewangko') {
    // STAGE 16: RUMAH ADAT WALEWANGKO (Suku Minahasa, Sulawesi Utara) — Elevated stilt hall with TWO symmetrical front staircases leading to a wide veranda!
    collisionRadius = 4.5;
    crystalY = 7.3;
    group.add(createContactShadow(6.0));

    const stiltMat = new THREE.MeshStandardMaterial({ color: 0x4f301a, roughness: 0.78 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x7a4826, roughness: 0.74 });
    const wallCreamMat = new THREE.MeshStandardMaterial({ color: 0xead8be, roughness: 0.68 });
    const stairMat = new THREE.MeshStandardMaterial({ color: 0x92572e, roughness: 0.74 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.88 });
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // 1. Tiang Kolong Walewangko (Sturdy timber stilts beneath elevated hall — clickable!)
    const tiangRoot = new THREE.Group();
    tiangRoot.userData.culturePart = 'tiang_walewangko';
    for (let x = -3.1; x <= 3.11; x += 1.55) {
      [-1.7, 0, 1.7].forEach((z) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.85, 8), stiltMat);
        post.position.set(x, 0.925, z);
        post.castShadow = true;
        post.userData.culturePart = 'tiang_walewangko';
        tiangRoot.add(post);
      });
    }
    group.add(tiangRoot);
    clickableRoots.push(tiangRoot);

    // 2. Serambi & Ruang Utama Walewangko (Wide front veranda porch & timber-cream hall — clickable!)
    const serambiRoot = new THREE.Group();
    serambiRoot.userData.culturePart = 'serambi_walewangko';
    const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.24, 4.7), deckMat);
    floorDeck.position.set(0, 1.9, 0.15);
    floorDeck.castShadow = true;
    floorDeck.receiveShadow = true;
    floorDeck.userData.culturePart = 'serambi_walewangko';

    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.05, 2.85), wallCreamMat);
    mainHall.position.set(0, 3.0, -0.55);
    mainHall.castShadow = true;
    mainHall.userData.culturePart = 'serambi_walewangko';

    // Veranda wooden railings & columns across the open front porch
    [-2.8, -1.0, 1.0, 2.8].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 2.0, 8), stiltMat);
      col.position.set(px, 2.98, 2.25);
      col.userData.culturePart = 'serambi_walewangko';
      serambiRoot.add(col);
    });
    const centerRail = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 0.1), deckMat);
    centerRail.position.set(0, 2.35, 2.28);
    centerRail.userData.culturePart = 'serambi_walewangko';
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.12), stiltMat);
    doorFrame.position.set(0, 2.75, 0.89);
    doorFrame.userData.culturePart = 'serambi_walewangko';
    serambiRoot.add(floorDeck, mainHall, centerRail, doorFrame);
    group.add(serambiRoot);
    clickableRoots.push(serambiRoot);

    // 3. Dua Tangga Kembar di Depan (Signature TWO symmetrical front staircases! — clickable!)
    const tanggaRoot = new THREE.Group();
    tanggaRoot.userData.culturePart = 'dua_tangga_walewangko';
    [-1.75, 1.75].forEach((sx, sIdx) => {
      for (let i = 0; i < 5; i++) {
        const sy = 0.34 + i * 0.33;
        const sz = 3.85 - i * 0.28;
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.28), stairMat);
        step.position.set(sx, sy, sz);
        step.castShadow = true;
        step.userData.culturePart = 'dua_tangga_walewangko';
        tanggaRoot.add(step);
        if (sIdx === 0) {
          rungLocalPositions.push([sx, sy + 0.08, sz]);
        }
      }
      [-0.6, 0.6].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 2.1), stiltMat);
        rail.position.set(sx + rx, 1.28, 3.22);
        rail.rotation.x = 0.68;
        rail.userData.culturePart = 'dua_tangga_walewangko';
        tanggaRoot.add(rail);
      });
    });
    group.add(tanggaRoot);
    clickableRoots.push(tanggaRoot);

    // Warm pitched Minahasa hipped/gable roof covering house & wide veranda
    const roofGeo = new THREE.CylinderGeometry(0.12, 3.05, 7.6, 3);
    roofGeo.rotateZ(Math.PI / 2);
    roofGeo.rotateX(Math.PI / 6);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(1, 0.8, 1.15);
    roof.position.set(0, 4.92, 0.22);
    roof.castShadow = true;
    const ridgeGold = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.14, 0.18), goldMat);
    ridgeGold.position.set(0, 6.18, 0.22);
    group.add(roof, ridgeGold);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const dOn = highlightPart === 'dua_tangga_walewangko';
        const sOn = highlightPart === 'serambi_walewangko';
        const tOn = highlightPart === 'tiang_walewangko';

        stairMat.emissive.copy(dOn ? goldColor : blackColor);
        stairMat.emissiveIntensity = dOn ? 0.58 * pulse : 0;
        deckMat.emissive.copy(sOn ? goldColor : blackColor);
        deckMat.emissiveIntensity = sOn ? 0.48 * pulse : 0;
        stiltMat.emissive.copy(tOn ? goldColor : blackColor);
        stiltMat.emissiveIntensity = tOn ? 0.56 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_baileo') {
    // STAGE 17: RUMAH ADAT BAILEO (Maluku) — Open-air stilt hall WITHOUT full enclosing walls!
    collisionRadius = 4.6;
    crystalY = 7.4;
    group.add(createContactShadow(6.2));

    const baileoStoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const baileoWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.76 });
    const baileoRoofMat = new THREE.MeshStandardMaterial({ color: 0x4b351f, roughness: 0.9 });
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [
      [-1.1, 1.55, 2.2],
      [1.1, 1.55, 2.2],
    ];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // 1. Batu Pamali di halaman depan Baileo (clickable!)
    const pamaliRoot = new THREE.Group();
    pamaliRoot.userData.culturePart = 'batu_pamali_baileo';
    const pamaliStone = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 0.65, 10), baileoStoneMat);
    pamaliStone.position.set(-2.95, 0.325, 2.55);
    pamaliStone.castShadow = true;
    pamaliStone.userData.culturePart = 'batu_pamali_baileo';
    const pamaliRing = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.14, 14), baileoStoneMat);
    pamaliRing.position.set(-2.95, 0.07, 2.55);
    pamaliRing.userData.culturePart = 'batu_pamali_baileo';
    pamaliRoot.add(pamaliStone, pamaliRing);
    group.add(pamaliRoot);
    clickableRoots.push(pamaliRoot);

    // 2. Panggung & Tiang Balai Terbuka tanpa dinding penuh (clickable!)
    const tiangRoot = new THREE.Group();
    tiangRoot.userData.culturePart = 'tiang_balai_baileo';
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 4.4), baileoWoodMat);
    deck.position.set(0, 1.48, 0);
    deck.castShadow = true;
    deck.receiveShadow = true;
    deck.userData.culturePart = 'tiang_balai_baileo';
    tiangRoot.add(deck);

    for (let x = -3.1; x <= 3.11; x += 1.55) {
      [-1.85, 0, 1.85].forEach((z) => {
        const lowerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 1.45, 8), baileoWoodMat);
        lowerPost.position.set(x, 0.725, z);
        lowerPost.castShadow = true;
        lowerPost.userData.culturePart = 'tiang_balai_baileo';
        tiangRoot.add(lowerPost);
      });
      // Open-air perimeter upper posts (NO full enclosing walls!)
      [-1.85, 1.85].forEach((z) => {
        const upperPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.1, 8), baileoWoodMat);
        upperPost.position.set(x, 2.62, z);
        upperPost.castShadow = true;
        upperPost.userData.culturePart = 'tiang_balai_baileo';
        tiangRoot.add(upperPost);
      });
    }
    // Low open-air side rails & front steps only (keeping Baileo breezy & wall-free!)
    [-1.85, 1.85].forEach((z) => {
      const lowRail = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 0.12), baileoWoodMat);
      lowRail.position.set(0, 1.88, z);
      lowRail.userData.culturePart = 'tiang_balai_baileo';
      tiangRoot.add(lowRail);
    });
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.28), baileoWoodMat);
      step.position.set(0, 0.26 + s * 0.3, 3.05 - s * 0.28);
      step.userData.culturePart = 'tiang_balai_baileo';
      tiangRoot.add(step);
    }
    group.add(tiangRoot);
    clickableRoots.push(tiangRoot);

    // 3. Atap Rumbia Berukir Baileo (clickable!)
    const atapRoot = new THREE.Group();
    atapRoot.userData.culturePart = 'atap_baileo';
    const roofGeo = new THREE.CylinderGeometry(0.15, 3.0, 7.8, 3);
    roofGeo.rotateZ(Math.PI / 2);
    roofGeo.rotateX(Math.PI / 6);
    const roof = new THREE.Mesh(roofGeo, baileoRoofMat);
    roof.scale.set(1, 0.85, 1.15);
    roof.position.set(0, 4.75, 0);
    roof.castShadow = true;
    roof.userData.culturePart = 'atap_baileo';
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.18, 0.22), goldMat);
    ridge.position.set(0, 6.08, 0);
    ridge.userData.culturePart = 'atap_baileo';
    atapRoot.add(roof, ridge);
    group.add(atapRoot);
    clickableRoots.push(atapRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const bOn = highlightPart === 'batu_pamali_baileo';
        const tOn = highlightPart === 'tiang_balai_baileo';
        const aOn = highlightPart === 'atap_baileo';

        baileoStoneMat.emissive.copy(bOn ? goldColor : blackColor);
        baileoStoneMat.emissiveIntensity = bOn ? 0.58 * pulse : 0;
        baileoWoodMat.emissive.copy(tOn ? goldColor : blackColor);
        baileoWoodMat.emissiveIntensity = tOn ? 0.52 * pulse : 0;
        baileoRoofMat.emissive.copy(aOn ? goldColor : blackColor);
        baileoRoofMat.emissiveIntensity = aOn ? 0.52 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_honai') {
    // STAGE 19: RUMAH HONAI (Suku Dani & Suku Lani, Lembah Baliem, Papua Pegunungan)
    collisionRadius = 3.4;
    crystalY = 6.7;
    group.add(createContactShadow(4.4));

    const honaiWallMat = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.78 });
    const honaiThatchMat = new THREE.MeshStandardMaterial({ color: 0x9b7a42, roughness: 0.92 });
    const honaiDoorMat = new THREE.MeshStandardMaterial({ color: 0x452814, roughness: 0.8 });
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [[0, 0.95, 2.35]];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.0, 0.35, 20), stoneMat);
    baseRing.position.y = 0.175;
    group.add(baseRing);

    // 1. Dinding Papan Bundar Honai (clickable!)
    const wallRoot = new THREE.Group();
    wallRoot.userData.culturePart = 'dinding_bundar_honai';
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.35, 2.1, 20), honaiWallMat);
    wall.position.y = 1.38;
    wall.castShadow = true;
    wall.receiveShadow = true;
    wall.userData.culturePart = 'dinding_bundar_honai';
    wallRoot.add(wall);
    group.add(wallRoot);
    clickableRoots.push(wallRoot);

    // 2. Pintu Rendah Penahan Dingin (clickable!)
    const doorRoot = new THREE.Group();
    doorRoot.userData.culturePart = 'pintu_rendah_honai';
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 0.45), honaiDoorMat);
    doorFrame.position.set(0, 0.92, 2.15);
    doorFrame.userData.culturePart = 'pintu_rendah_honai';
    const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.95, 0.48), glowWindowMat);
    doorGlow.position.set(0, 0.88, 2.17);
    doorGlow.userData.culturePart = 'pintu_rendah_honai';
    doorRoot.add(doorFrame, doorGlow);
    group.add(doorRoot);
    clickableRoots.push(doorRoot);

    // 3. Atap Kerucut Jerami Tebal Honai (clickable!)
    const roofRoot = new THREE.Group();
    roofRoot.userData.culturePart = 'atap_jerami_honai';
    const thatchLower = new THREE.Mesh(
      new THREE.SphereGeometry(2.95, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      honaiThatchMat
    );
    thatchLower.scale.set(1, 0.95, 1);
    thatchLower.position.y = 2.25;
    thatchLower.castShadow = true;
    thatchLower.userData.culturePart = 'atap_jerami_honai';
    const thatchPeak = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.65, 16), honaiThatchMat);
    thatchPeak.position.y = 5.1;
    thatchPeak.castShadow = true;
    thatchPeak.userData.culturePart = 'atap_jerami_honai';
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.75, 8), woodDark);
    finial.position.y = 6.0;
    finial.userData.culturePart = 'atap_jerami_honai';
    roofRoot.add(thatchLower, thatchPeak, finial);
    group.add(roofRoot);
    clickableRoots.push(roofRoot);

    // Decorative Noken weave rack & Tifa drum beside entrance
    const tifa = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 1.05, 10), woodDark);
    tifa.position.set(2.45, 0.65, 1.45);
    const tifaTop = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 10), goldMat);
    tifaTop.position.set(2.45, 1.18, 1.45);
    group.add(tifa, tifaTop);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const aOn = highlightPart === 'atap_jerami_honai';
        const dOn = highlightPart === 'dinding_bundar_honai';
        const pOn = highlightPart === 'pintu_rendah_honai';

        honaiThatchMat.emissive.copy(aOn ? goldColor : blackColor);
        honaiThatchMat.emissiveIntensity = aOn ? 0.54 * pulse : 0;
        honaiWallMat.emissive.copy(dOn ? goldColor : blackColor);
        honaiWallMat.emissiveIntensity = dOn ? 0.54 * pulse : 0;
        honaiDoorMat.emissive.copy(pOn ? goldColor : blackColor);
        honaiDoorMat.emissiveIntensity = pOn ? 0.6 * pulse : 0;
      },
    };
  } else if (archetype === 'rumah_jew_asmat') {
    // STAGE 20: RUMAH ADAT JEW (Suku Asmat, Papua Selatan) — Long riverbank stilt hall lashed with rattan & carved Asmat shields!
    collisionRadius = 4.8;
    crystalY = 7.4;
    group.add(createContactShadow(6.6));

    const jewWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c371d, roughness: 0.78 });
    const jewDeckMat = new THREE.MeshStandardMaterial({ color: 0x7a4826, roughness: 0.75 });
    const jewShieldMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
    const sagoRoofMat = new THREE.MeshStandardMaterial({ color: 0x523f27, roughness: 0.92 });
    const rattanMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.68 });
    const clickableRoots: THREE.Object3D[] = [];
    const rungLocalPositions: [number, number, number][] = [
      [-1.2, 1.5, 2.0],
      [1.2, 1.5, 2.0],
    ];
    const goldColor = new THREE.Color(0xfacc15);
    const blackColor = new THREE.Color(0x000000);

    // 1. Tiang Panggung & Ikatan Rotan Tanpa Paku Besi (clickable!)
    const tiangRoot = new THREE.Group();
    tiangRoot.userData.culturePart = 'tiang_ikat_rotan_jew';
    for (let x = -3.4; x <= 3.41; x += 1.36) {
      [-1.55, 0, 1.55].forEach((z) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 1.65, 8), jewWoodMat);
        post.position.set(x, 0.825, z);
        post.castShadow = true;
        post.userData.culturePart = 'tiang_ikat_rotan_jew';
        const lashing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 6, 12), rattanMat);
        lashing.rotation.x = Math.PI / 2;
        lashing.position.set(x, 1.46, z);
        lashing.userData.culturePart = 'tiang_ikat_rotan_jew';
        tiangRoot.add(post, lashing);
      });
    }
    group.add(tiangRoot);
    clickableRoots.push(tiangRoot);

    // 2. Ruang Panjang Musyawarah Jew & Atap Daun Sagu (clickable!)
    const ruangRoot = new THREE.Group();
    ruangRoot.userData.culturePart = 'ruang_musyawarah_jew';
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 3.8), jewDeckMat);
    deck.position.set(0, 1.68, 0);
    deck.castShadow = true;
    deck.receiveShadow = true;
    deck.userData.culturePart = 'ruang_musyawarah_jew';
    const hallWalls = new THREE.Mesh(new THREE.BoxGeometry(7.1, 1.75, 3.1), jewWoodMat);
    hallWalls.position.set(0, 2.62, -0.1);
    hallWalls.castShadow = true;
    hallWalls.userData.culturePart = 'ruang_musyawarah_jew';

    const roofGeo = new THREE.CylinderGeometry(0.12, 2.75, 8.2, 3);
    roofGeo.rotateZ(Math.PI / 2);
    roofGeo.rotateX(Math.PI / 6);
    const sagoRoof = new THREE.Mesh(roofGeo, sagoRoofMat);
    sagoRoof.scale.set(1, 0.9, 1.12);
    sagoRoof.position.set(0, 4.72, -0.05);
    sagoRoof.castShadow = true;
    sagoRoof.userData.culturePart = 'ruang_musyawarah_jew';
    ruangRoot.add(deck, hallWalls, sagoRoof);
    group.add(ruangRoot);
    clickableRoots.push(ruangRoot);

    // 3. Ukiran Perisai & Tifa Asmat di Depan Jew (clickable!)
    const ukirRoot = new THREE.Group();
    ukirRoot.userData.culturePart = 'ukiran_tameng_jew';
    [-1.45, 1.45].forEach((sx) => {
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.14), jewShieldMat);
      shield.position.set(sx, 2.55, 1.56);
      shield.userData.culturePart = 'ukiran_tameng_jew';
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.16), marbleMat);
      stripe.position.set(sx, 2.62, 1.56);
      stripe.userData.culturePart = 'ukiran_tameng_jew';
      ukirRoot.add(shield, stripe);
    });
    const tifa = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.95, 10), jewShieldMat);
    tifa.position.set(0, 2.25, 1.62);
    tifa.userData.culturePart = 'ukiran_tameng_jew';
    ukirRoot.add(tifa);
    group.add(ukirRoot);
    clickableRoots.push(ukirRoot);

    rumohAcehInteractive = {
      clickableRoots,
      rungLocalPositions,
      update: ({ elapsed, highlightPart }) => {
        const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
        const tOn = highlightPart === 'tiang_ikat_rotan_jew';
        const rOn = highlightPart === 'ruang_musyawarah_jew';
        const uOn = highlightPart === 'ukiran_tameng_jew';

        rattanMat.emissive.copy(tOn ? goldColor : blackColor);
        rattanMat.emissiveIntensity = tOn ? 0.58 * pulse : 0;
        jewDeckMat.emissive.copy(rOn ? goldColor : blackColor);
        jewDeckMat.emissiveIntensity = rOn ? 0.52 * pulse : 0;
        jewShieldMat.emissive.copy(uOn ? goldColor : blackColor);
        jewShieldMat.emissiveIntensity = uOn ? 0.56 * pulse : 0;
      },
    };
  } else if (archetype === 'baiturrahman_dome') {
    // 7. MASJID RAYA BAITURRAHMAN / GONG PERDAMAIAN PAVILION (Aceh & Maluku)
    collisionRadius = 3.8;
    crystalY = 7.8;
    group.add(createContactShadow(4.8));

    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.42, 5.6), marbleMat);
    deck.position.y = 0.21;
    deck.receiveShadow = true;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.75, 4.4), marbleMat);
    hall.position.y = 1.78;
    hall.castShadow = true;
    group.add(deck, hall);

    // Arched golden-glow facade portals
    [-1.6, 0, 1.6].forEach((ax) => {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.85, 0.22), glowWindowMat);
      arch.position.set(ax, 1.5, 2.18);
      const border = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.0, 0.16), goldMat);
      border.position.set(ax, 1.52, 2.15);
      group.add(border, arch);
    });

    // Iconic Black & Gold Domes (Central Grand Dome + 2 flanking domes)
    const mainDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      ijukMat
    );
    mainDome.position.y = 3.35;
    mainDome.castShadow = true;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.95, 8), goldMat);
    spire.position.y = 5.4;

    [-2.05, 2.05].forEach((dx) => {
      const subDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        ijukMat
      );
      subDome.position.set(dx, 3.25, 0);
      subDome.castShadow = true;
      const subSpire = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 8), goldMat);
      subSpire.position.set(dx, 4.45, 0);
      group.add(subDome, subSpire);
    });

    // Reflecting turquoise water pool in front
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.12, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.35 })
    );
    pool.position.set(0, 0.08, 3.4);
    group.add(mainDome, spire, pool);
  } else if (archetype === 'batu_parsidangan') {
    // 7B. BATU PARSIDANGAN (Huta Siallagan, Samosir — Danau Toba)
    // Circular arrangement of carved volcanic stone chairs & central stone council table under a shady Hariara tree!
    collisionRadius = 4.1;
    crystalY = 7.4;
    group.add(createContactShadow(5.4));

    const volcanicStoneMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92 });
    const darkVolcanicMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.94 });
    const mossStoneMat = new THREE.MeshStandardMaterial({ color: 0x576652, roughness: 0.95 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.86 });
    const brightLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.84 });

    // Circular terraced stone courtyard
    const plazaOuter = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.65, 0.24, 28), mossStoneMat);
    plazaOuter.position.y = 0.12;
    plazaOuter.receiveShadow = true;
    const plazaInner = new THREE.Mesh(new THREE.CylinderGeometry(3.65, 3.75, 0.1, 24), volcanicStoneMat);
    plazaInner.position.y = 0.28;
    plazaInner.receiveShadow = true;
    group.add(plazaOuter, plazaInner);

    // Central carved volcanic stone council table (Meja Batu Parsidangan)
    const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.68, 10), darkVolcanicMat);
    tableBase.position.set(0, 0.64, 0.15);
    tableBase.castShadow = true;
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.05, 0.24, 12), volcanicStoneMat);
    tableTop.position.set(0, 1.04, 0.15);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    group.add(tableBase, tableTop);

    // 8 Carved stone council chairs arranged in an inviting semi-circle/circle (leaving front opening for visitors)
    const seatCount = 8;
    for (let i = 0; i < seatCount; i++) {
      // Leave clear entry gap at +Z so guide & student stand cleanly in view
      const angle = (i / (seatCount - 1)) * (Math.PI * 1.55) - Math.PI * 1.275;
      const radius = 2.45;
      const sx = Math.cos(angle) * radius;
      const sz = Math.sin(angle) * radius + 0.15;

      const chair = new THREE.Group();
      chair.position.set(sx, 0.32, sz);
      chair.lookAt(0, 0.32, 0.15);

      const seatBlock = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.48, 0.68), volcanicStoneMat);
      seatBlock.position.y = 0.24;
      seatBlock.castShadow = true;
      seatBlock.receiveShadow = true;

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.18), darkVolcanicMat);
      backrest.position.set(0, 0.68, -0.26);
      backrest.rotation.x = -0.1;
      backrest.castShadow = true;

      // Subtle carved cap on the chief's central back chair
      if (i === 3 || i === 4) {
        const chiefCap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.18), goldMat);
        chiefCap.position.set(0, 1.08, -0.28);
        chair.add(chiefCap);
      }

      chair.add(seatBlock, backrest);
      group.add(chair);
    }

    // Low megalithic stone boundary rocks framing the back arc
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI * 0.92 + (i / 6) * Math.PI * 0.84;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + (i % 2) * 0.12, 0), mossStoneMat);
      rock.scale.set(1.2, 0.85, 0.9);
      rock.position.set(Math.cos(ang) * 3.95, 0.45, Math.sin(ang) * 3.95);
      rock.castShadow = true;
      group.add(rock);
    }

    // Shady sacred Hariara tree rising gracefully behind the stone chairs
    const treeGroup = new THREE.Group();
    treeGroup.position.set(-2.35, 0.24, -2.55);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 3.6, 10), woodDark);
    trunk.position.y = 1.8;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const canopyCoords: [number, number, number, number][] = [
      [0, 4.15, 0, 1.95],
      [1.35, 3.85, 0.65, 1.45],
      [-1.15, 3.7, 0.4, 1.35],
      [0.45, 4.75, -0.45, 1.35],
    ];
    canopyCoords.forEach(([cx, cy, cz, r], idx) => {
      const leaf = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        idx % 2 === 0 ? foliageMat : brightLeafMat
      );
      leaf.scale.set(1.15, 0.72, 1.1);
      leaf.position.set(cx, cy, cz);
      leaf.castShadow = true;
      treeGroup.add(leaf);
    });
    group.add(treeGroup);
  } else if (archetype === 'jam_gadang') {
    // 8. JAM GADANG BUKITTINGGI (Sumatra Barat) — White Clock Tower + 4 Roman Dials + Gonjong Roof!
    collisionRadius = 3.2;
    crystalY = 9.2;
    group.add(createContactShadow(4.0));

    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 4.2), stoneMat);
    base.position.y = 0.325;
    const lowerShaft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 2.8), marbleMat);
    lowerShaft.position.y = 2.25;
    lowerShaft.castShadow = true;
    const midCollar = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.32, 3.25), goldMat);
    midCollar.position.y = 3.92;
    const clockBox = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.45, 2.45), marbleMat);
    clockBox.position.y = 5.3;
    clockBox.castShadow = true;
    group.add(base, lowerShaft, midCollar, clockBox);

    // 4 Procedural Clock Faces with iconic "IIII" Roman numeral!
    const dialMat = new THREE.MeshStandardMaterial({
      map: getJamGadangClockTexture(),
      roughness: 0.35,
    });
    const dialDirs: [number, number, number][] = [
      [0, 1.24, 0],
      [0, -1.24, Math.PI],
      [1.24, 0, Math.PI / 2],
      [-1.24, 0, -Math.PI / 2],
    ];
    dialDirs.forEach(([dx, dz, ry]) => {
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.92, 24), dialMat);
      dial.position.set(dx, 5.32, dz);
      dial.rotation.y = ry;
      group.add(dial);
    });

    // Balcony + Iconic Minangkabau Gonjong Roof on top!
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.25, 3.0), woodDark);
    balcony.position.y = 6.62;
    const gonjongRoof = createCurvedHornRoof(4.3, 3.1, 1.15, roofSilverMat);
    gonjongRoof.position.y = 6.85;
    group.add(balcony, gonjongRoof);
  } else if (archetype === 'jembatan_ampera') {
    // 9. JEMBATAN AMPERA SUNGAI MUSI / KUTAI BRIDGE — Twin Iconic Crimson Towers & Arched Deck!
    collisionRadius = 4.0;
    crystalY = 8.4;
    group.add(createContactShadow(5.0));

    // River water canal strip underneath
    const river = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.14, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.18, metalness: 0.3 })
    );
    river.position.y = 0.07;
    group.add(river);

    // Roadway bridge deck elevated over river
    const roadDeck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.36, 2.3), stoneMat);
    roadDeck.position.y = 1.65;
    roadDeck.castShadow = true;
    group.add(roadDeck);

    // Twin iconic Crimson Ampera Steel Towers + top crossbeams
    [-2.5, 2.5].forEach((tx) => {
      [-0.95, 0.95].forEach((tz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.2, 0.45), crimsonMat);
        leg.position.set(tx, 3.15, tz);
        leg.castShadow = true;
        group.add(leg);
      });
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 2.45), crimsonMat);
      topBar.position.set(tx, 6.25, 0);
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 2.2), goldMat);
      midBar.position.set(tx, 4.45, 0);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.25, 2.6), goldMat);
      cap.position.set(tx, 6.55, 0);
      group.add(topBar, midBar, cap);
    });

    // Overhead suspension cables connecting twin towers
    [-0.95, 0.95].forEach((tz) => {
      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.0, 1.85, tz),
        new THREE.Vector3(-2.5, 6.1, tz),
        new THREE.Vector3(0, 3.6, tz),
        new THREE.Vector3(2.5, 6.1, tz),
        new THREE.Vector3(4.0, 1.85, tz),
      ]);
      const cable = new THREE.Mesh(
        new THREE.TubeGeometry(cableCurve, 24, 0.06, 6, false),
        goldMat
      );
      group.add(cable);
    });
  } else if (archetype === 'monas') {
    // 10. MONUMEN NASIONAL (MONAS) / TUGU 0 KM MERAUKE — White Marble Obelisk + Golden Flame!
    collisionRadius = 3.5;
    crystalY = 9.8;
    group.add(createContactShadow(4.6));

    // Wide stepped square plaza & iconic inverted-trapezoid Cawan (Cup)
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.45, 6.0), stoneMat);
    plaza.position.y = 0.225;
    const pedBase = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.05, 4.0), marbleMat);
    pedBase.position.y = 0.95;
    pedBase.castShadow = true;

    const cawan = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 1.65, 1.05, 4), marbleMat);
    cawan.rotation.y = Math.PI / 4;
    cawan.position.y = 1.98;
    cawan.castShadow = true;

    // Slender white marble obelisk shaft rising skyward
    const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.05, 5.4, 4), marbleMat);
    obelisk.rotation.y = Math.PI / 4;
    obelisk.position.y = 5.15;
    obelisk.castShadow = true;

    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.15), marbleMat);
    topDeck.position.y = 7.88;

    // Sculpted Golden Flame of Independence (Lidah Api Emas)!
    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      roughness: 0.16,
      metalness: 0.92,
    });
    const flameBase = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), flameMat);
    flameBase.scale.set(0.95, 1.35, 0.95);
    flameBase.position.y = 8.42;
    const flameTip = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 10), flameMat);
    flameTip.position.y = 9.05;

    group.add(plaza, pedBase, cawan, obelisk, topDeck, flameBase, flameTip);
  } else if (archetype === 'candi_borobudur') {
    // 11. CANDI BOROBUDUR / MAJAPAHIT / SAMOSIR — Stepped Andesite Terraces + Ring of Stupas!
    collisionRadius = 4.0;
    crystalY = 7.4;
    group.add(createContactShadow(5.2));

    // 3 Square Kamadhatu / Rupadhatu stepped volcanic stone terraces
    const tiers: [number, number, number][] = [
      [6.6, 0.95, 0.475],
      [5.2, 0.95, 1.425],
      [3.8, 0.95, 2.375],
    ];
    tiers.forEach(([size, h, y]) => {
      const block = new THREE.Mesh(new THREE.BoxGeometry(size, h, size), darkAndesite);
      block.position.y = y;
      block.castShadow = true;
      block.receiveShadow = true;
      group.add(block);
    });

    // Circular Arupadhatu upper terrace + 8 surrounding bell-shaped stupas!
    const roundPlatform = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.55, 20), stoneMat);
    roundPlatform.position.y = 3.12;
    group.add(roundPlatform);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const stupa = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.34, 0.78, 10), darkAndesite);
      stupa.position.set(Math.cos(a) * 1.45, 3.72, Math.sin(a) * 1.45);
      stupa.castShadow = true;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 8), goldMat);
      tip.position.set(Math.cos(a) * 1.45, 4.26, Math.sin(a) * 1.45);
      group.add(stupa, tip);
    }

    // Grand Central Main Stupa
    const mainStupa = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.95, 1.85, 16), darkAndesite);
    mainStupa.position.y = 4.35;
    mainStupa.castShadow = true;
    const stupaSpire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 12), goldMat);
    stupaSpire.position.y = 5.8;
    // Subtle carved sandstone relief frieze bands along the front lower terraces
    [-1.4, 0, 1.4].forEach((rx) => {
      const reliefPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.52, 0.1), goldMat);
      reliefPlaque.position.set(rx, 0.56, 3.33);
      group.add(reliefPlaque);
    });
    group.add(mainStupa, stupaSpire);
  } else if (archetype === 'gapura_bajang_ratu') {
    // STAGE 7: GAPURA BAJANG RATU MAJAPAHIT (tall slender stepped red-brick paduraksa gate) + GUNUNG BROMO backdrop!
    collisionRadius = 4.2;
    crystalY = 9.2;
    group.add(createContactShadow(5.4));

    const brickRedMat = new THREE.MeshStandardMaterial({ color: 0xa83b24, roughness: 0.72 });
    const brickDarkMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.78 });
    const bromoSlopeMat = new THREE.MeshStandardMaterial({ color: 0x574c44, roughness: 0.92 });
    const bromoSandMat = new THREE.MeshStandardMaterial({ color: 0x9a8974, roughness: 0.94 });
    const mistMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.95,
      transparent: true,
      opacity: 0.72,
    });

    // 1. Stone & brick Majapahit stepped pedestal + front entry stairs
    const courtBase = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.36, 4.4), stoneMat);
    courtBase.position.y = 0.18;
    courtBase.receiveShadow = true;
    const brickFoot = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.72, 2.55), brickDarkMat);
    brickFoot.position.y = 0.72;
    brickFoot.castShadow = true;
    brickFoot.receiveShadow = true;
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.34), brickRedMat);
      step.position.set(0, 0.38 + s * 0.22, 1.56 - s * 0.24);
      group.add(step);
    }
    group.add(courtBase, brickFoot);

    // 2. Twin Slender Paduraksa Gate Pillars & Wing Walls (Gapura Bata Merah Ramping)
    [-1.08, 1.08].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 3.05, 1.85), brickRedMat);
      pillar.position.set(px, 2.58, 0);
      pillar.castShadow = true;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.72), brickDarkMat);
      wing.position.set(px * 1.95, 1.95, 0);
      wing.castShadow = true;
      group.add(pillar, wing);
    });
    // Lintel beam spanning above the tall narrow doorway + carved Kala motif stone
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.62, 1.98), brickDarkMat);
    lintel.position.set(0, 4.25, 0);
    lintel.castShadow = true;
    const kalaCarving = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 0.22), goldMat);
    kalaCarving.position.set(0, 4.28, 1.02);
    group.add(lintel, kalaCarving);

    // 3. Tall Slender 5-Tier Stepped Majapahit Crown Roof (Atap Bertingkat Ramping)
    const roofTiers: [number, number, number, number][] = [
      [2.85, 0.68, 1.78, 4.9],
      [2.32, 0.68, 1.48, 5.56],
      [1.82, 0.66, 1.2, 6.2],
      [1.36, 0.64, 0.94, 6.82],
      [0.92, 0.62, 0.7, 7.42],
    ];
    roofTiers.forEach(([w, h, d, y], idx) => {
      const tier = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        idx % 2 === 0 ? brickRedMat : brickDarkMat
      );
      tier.position.set(0, y, 0);
      tier.castShadow = true;
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.1, d + 0.16), brickDarkMat);
      cornice.position.set(0, y - h * 0.44, 0);
      group.add(tier, cornice);
    });
    const spirePeak = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 4), brickRedMat);
    spirePeak.rotation.y = Math.PI / 4;
    spirePeak.position.set(0, 8.15, 0);
    group.add(spirePeak);

    // 4. Dramatic 3D Gunung Bromo Volcanic Backdrop behind Gapura Bajang Ratu!
    const bromoGroup = new THREE.Group();
    bromoGroup.position.set(0, 0, -5.6);

    const seaOfSand = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 0.36, 18), bromoSandMat);
    seaOfSand.position.y = 0.18;
    seaOfSand.receiveShadow = true;

    // Main Mount Bromo truncated volcanic crater cone
    const bromoCone = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 3.55, 4.6, 14), bromoSlopeMat);
    bromoCone.position.set(1.55, 2.55, -0.8);
    bromoCone.castShadow = true;
    const craterRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.18, 8, 16), brickDarkMat);
    craterRim.rotation.x = Math.PI / 2;
    craterRim.position.set(1.55, 4.85, -0.8);

    // Neighboring Mount Batok ridged cone beside Bromo
    const batokCone = new THREE.Mesh(new THREE.ConeGeometry(2.55, 4.9, 10), bromoSlopeMat);
    batokCone.position.set(-2.35, 2.65, -1.2);
    batokCone.castShadow = true;

    // Gentle white volcanic mist clouds drifting above Bromo's crater
    [
      [1.45, 5.45, -0.75, 0.72],
      [1.95, 6.05, -0.85, 0.92],
      [1.25, 6.45, -0.65, 0.68],
    ].forEach(([mx, my, mz, mr]) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(mr, 1), mistMat);
      puff.scale.set(1.25, 0.72, 1.0);
      puff.position.set(mx, my, mz);
      bromoGroup.add(puff);
    });

    bromoGroup.add(seaOfSand, bromoCone, craterRim, batokCone);
    group.add(bromoGroup);
  } else if (archetype === 'pura_meru') {
    // 12. PURA LUHUR ULUWATU / PURA MERU (Bali & Nusa Tenggara) — 5-Tier Black Ijuk Pagoda on Cliff!
    collisionRadius = 3.6;
    crystalY = 8.4;
    group.add(createContactShadow(4.4));

    const cliffBase = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.6, 1.0, 10), stoneMat);
    cliffBase.position.y = 0.5;
    cliffBase.receiveShadow = true;
    const shrineBase = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.6, 2.7), terracottaMat);
    shrineBase.position.y = 1.8;
    shrineBase.castShadow = true;
    const goldDoor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.25, 0.18), goldMat);
    goldDoor.position.set(0, 1.75, 1.36);
    group.add(cliffBase, shrineBase, goldDoor);

    // 5 Stacked Ijuk Meru Tiered Roofs rising gracefully!
    for (let t = 0; t < 5; t++) {
      const r = 2.35 - t * 0.34;
      const y = 3.15 + t * 0.88;
      const tier = new THREE.Mesh(new THREE.ConeGeometry(r, 0.95, 4), ijukMat);
      tier.rotation.y = Math.PI / 4;
      tier.position.y = y;
      tier.castShadow = true;
      const rim = new THREE.Mesh(new THREE.BoxGeometry(r * 0.85, 0.14, r * 0.85), goldMat);
      rim.position.y = y - 0.38;
      group.add(tier, rim);
    }
    const peak = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.78, 8), goldMat);
    peak.position.y = 7.42;
    group.add(peak);
  } else if (archetype === 'pura_uluwatu') {
    // STAGE 8: PURA LUHUR ULUWATU (Bali) — Iconic cliffside temple perched on tall coral-limestone cliff above Indian Ocean!
    collisionRadius = 4.3;
    crystalY = 9.0;
    group.add(createContactShadow(5.4));

    const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5c0, roughness: 0.9 });
    const coralWallMat = new THREE.MeshStandardMaterial({ color: 0x9ca38f, roughness: 0.86 });
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0369a1,
      roughness: 0.16,
      metalness: 0.3,
    });
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.5,
      transparent: true,
      opacity: 0.85,
    });

    // Indian Ocean expanse below the cliff
    const ocean = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.24, 24), oceanMat);
    ocean.position.set(0, 0.12, -1.2);
    const foam = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.18, 8, 28), foamMat);
    foam.rotation.x = Math.PI / 2;
    foam.position.set(0, 0.26, -0.6);
    group.add(ocean, foam);

    // Tall Dramatic Limestone Cliff Promontory (Tebing Karang Uluwatu)
    const cliffMain = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.65, 3.05, 10), limestoneMat);
    cliffMain.position.set(0, 1.52, -0.55);
    cliffMain.castShadow = true;
    cliffMain.receiveShadow = true;
    const cliffSide = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.25, 2.35, 8), coralWallMat);
    cliffSide.position.set(-2.2, 1.18, -1.1);
    cliffSide.castShadow = true;
    group.add(cliffMain, cliffSide);

    // Respectful Stone Cliffside Walkway & Low Balinese Coral Wall
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.26, 3.4), coralWallMat);
    terrace.position.set(0, 3.12, -0.45);
    const frontRailWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.52, 0.24), coralWallMat);
    frontRailWall.position.set(0, 3.42, 1.12);
    // Small stone Candi Bentar entry portal at top of cliff path
    [-0.9, 0.9].forEach((gx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 0.42), coralWallMat);
      post.position.set(gx, 3.98, 1.12);
      post.castShadow = true;
      group.add(post);
    });
    group.add(terrace, frontRailWall);

    // Iconic Tiered Black-Ijuk Meru Shrine crowning Uluwatu Cliff
    const shrineBase = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.15, 2.15), coralWallMat);
    shrineBase.position.set(0, 3.78, -0.75);
    shrineBase.castShadow = true;
    const shrineDoor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.92, 0.14), goldMat);
    shrineDoor.position.set(0, 3.76, 0.34);
    group.add(shrineBase, shrineDoor);

    for (let t = 0; t < 4; t++) {
      const r = 1.95 - t * 0.34;
      const y = 4.78 + t * 0.82;
      const roofTier = new THREE.Mesh(new THREE.ConeGeometry(r, 0.86, 4), ijukMat);
      roofTier.rotation.y = Math.PI / 4;
      roofTier.position.set(0, y, -0.75);
      roofTier.castShadow = true;
      group.add(roofTier);
    }
    const peak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 8), goldMat);
    peak.position.set(0, 7.95, -0.75);
    group.add(peak);
  } else if (archetype === 'pura_meru_rinjani') {
    // STAGE 9: PURA MERU CAKRANEGARA (3 Iconic Meru Towers) + GUNUNG RINJANI Volcanic Peak Backdrop!
    collisionRadius = 4.5;
    crystalY = 9.4;
    group.add(createContactShadow(6.0));

    const rinjaniSlopeMat = new THREE.MeshStandardMaterial({ color: 0x3b5944, roughness: 0.9 });
    const rinjaniPeakMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.95,
      transparent: true,
      opacity: 0.78,
    });

    // Stone courtyard plinth of Pura Meru Cakranegara
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.36, 4.4), stoneMat);
    plaza.position.set(0, 0.18, 0.3);
    plaza.receiveShadow = true;
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.62, 0.24), terracottaMat);
    lowWall.position.set(0, 0.56, -1.8);
    group.add(plaza, lowWall);

    // Three Iconic Tiered Meru Towers standing side by side (Central tallest + Left & Right)
    const meruSpecs: [number, number, number][] = [
      [-2.15, 4, 1.35],
      [0, 5, 1.65],
      [2.15, 4, 1.35],
    ];
    meruSpecs.forEach(([mx, tiers, baseW]) => {
      const mBase = new THREE.Mesh(new THREE.BoxGeometry(baseW, 1.15, baseW), terracottaMat);
      mBase.position.set(mx, 0.92, -0.15);
      mBase.castShadow = true;
      const mDoor = new THREE.Mesh(new THREE.BoxGeometry(baseW * 0.38, 0.82, 0.12), goldMat);
      mDoor.position.set(mx, 0.9, -0.15 + baseW * 0.52);
      group.add(mBase, mDoor);

      for (let t = 0; t < tiers; t++) {
        const r = baseW * 0.98 - t * 0.24;
        const y = 1.92 + t * 0.72;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(0.45, r), 0.76, 4), ijukMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(mx, y, -0.15);
        roof.castShadow = true;
        group.add(roof);
      }
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 6), goldMat);
      crown.position.set(mx, 1.92 + tiers * 0.72 + 0.15, -0.15);
      group.add(crown);
    });

    // Towering Volumetric Gunung Rinjani Backdrop with Caldera Peak & Clouds behind Pura Meru!
    const rinjaniGroup = new THREE.Group();
    rinjaniGroup.position.set(0, 0, -5.8);
    const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(4.4, 7.6, 12), rinjaniSlopeMat);
    mainPeak.position.set(0.6, 3.8, -0.6);
    mainPeak.castShadow = true;
    const rockySummit = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.9, 10), rinjaniPeakMat);
    rockySummit.position.set(0.6, 6.25, -0.6);
    const ridgePeak = new THREE.Mesh(new THREE.ConeGeometry(3.1, 5.2, 10), rinjaniSlopeMat);
    ridgePeak.position.set(-2.9, 2.6, -1.1);
    rinjaniGroup.add(mainPeak, rockySummit, ridgePeak);

    [
      [-1.1, 5.2, 0.2, 0.85],
      [2.1, 5.8, 0.1, 0.95],
      [0.4, 6.7, 0.3, 0.72],
    ].forEach(([cx, cy, cz, cr]) => {
      const cloud = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), cloudMat);
      cloud.scale.set(1.45, 0.65, 1.0);
      cloud.position.set(cx, cy, cz);
      rinjaniGroup.add(cloud);
    });
    group.add(rinjaniGroup);
  } else if (archetype === 'pulau_komodo') {
    // STAGE 10: KAWASAN PULAU KOMODO (NTT) — Conservation Wooden Gate, Safe Viewing Fence, Dry Savanna Hills & 3D Komodo Dragon observed from safe distance! ZERO Pura!
    collisionRadius = 4.5;
    crystalY = 7.4;
    group.add(createContactShadow(6.2));

    const savannaMat = new THREE.MeshStandardMaterial({ color: 0xc29a48, roughness: 0.92 });
    const savannaHillMat = new THREE.MeshStandardMaterial({ color: 0xa17d38, roughness: 0.94 });
    const komodoSkinMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.82 });
    const komodoBellyMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.84 });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.82 });

    // Sun-baked Komodo savanna ground & gently rolling golden-brown hills in back
    const savannaGround = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.24, 24), savannaMat);
    savannaGround.position.y = 0.12;
    savannaGround.receiveShadow = true;
    const hillL = new THREE.Mesh(new THREE.SphereGeometry(2.6, 14, 10), savannaHillMat);
    hillL.scale.set(1.4, 0.68, 1.0);
    hillL.position.set(-2.9, 0.7, -3.4);
    const hillR = new THREE.Mesh(new THREE.SphereGeometry(2.9, 14, 10), savannaHillMat);
    hillR.scale.set(1.35, 0.78, 1.0);
    hillR.position.set(2.8, 0.85, -3.6);
    group.add(savannaGround, hillL, hillR);

    // Tall NTT Lontar Palm Tree framing the savanna
    const palmTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 4.4, 8), woodDark);
    palmTrunk.position.set(-3.1, 2.3, -1.8);
    palmTrunk.castShadow = true;
    group.add(palmTrunk);
    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.45, 5), palmLeafMat);
      frond.position.set(-3.1 + Math.cos(ang) * 0.65, 4.45, -1.8 + Math.sin(ang) * 0.65);
      frond.rotation.z = -Math.cos(ang) * 1.05;
      frond.rotation.x = Math.sin(ang) * 1.05;
      group.add(frond);
    }

    // Wooden Taman Nasional Komodo Conservation Gate + Safe-Distance Viewing Fence
    [-2.5, -1.25, 0, 1.25, 2.5].forEach((fx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.22, 8), woodWarm);
      post.position.set(fx, 0.72, 1.55);
      post.castShadow = true;
      group.add(post);
    });
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.11, 0.11), woodWarm);
    topRail.position.set(0, 1.18, 1.55);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.09, 0.09), woodWarm);
    midRail.position.set(0, 0.72, 1.55);
    // Conservation arch posts at right side of viewing deck
    [-2.5, 2.5].forEach((gx) => {
      const tallPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.6, 8), woodDark);
      tallPost.position.set(gx, 1.9, 1.55);
      tallPost.castShadow = true;
      group.add(tallPost);
    });
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.34, 0.28), woodDark);
    archBeam.position.set(0, 3.62, 1.55);
    const signPlaque = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.52, 0.14), goldMat);
    signPlaque.position.set(0, 3.62, 1.66);
    group.add(topRail, midRail, archBeam, signPlaque);

    // Sun-warmed Basking Rocks behind the safe fence
    const baskingRock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), stoneMat);
    baskingRock.scale.set(1.6, 0.42, 1.15);
    baskingRock.position.set(0.35, 0.4, -1.2);
    baskingRock.receiveShadow = true;
    group.add(baskingRock);

    // Composite 3D Komodo Dragon (Varanus komodoensis) safely behind the viewing barrier!
    const komodo = new THREE.Group();
    komodo.position.set(0.15, 0.65, -1.15);
    komodo.rotation.y = 0.42;

    const kBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.45, 8, 12), komodoSkinMat);
    kBody.rotation.z = Math.PI / 2;
    kBody.scale.set(1.0, 1.0, 0.85);
    kBody.position.set(0, 0.32, 0);
    kBody.castShadow = true;

    const kNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.52, 10), komodoSkinMat);
    kNeck.rotation.z = -1.25;
    kNeck.position.set(0.95, 0.42, 0.04);

    const kHead = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.32), komodoSkinMat);
    kHead.position.set(1.32, 0.48, 0.06);
    kHead.castShadow = true;
    const kSnout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.24), komodoBellyMat);
    kSnout.position.set(1.66, 0.45, 0.06);
    // Tiny forked yellow-red tongue peeking respectfully
    const kTongue = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.03, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    kTongue.position.set(1.9, 0.43, 0.06);
    // Subtle dark eyes
    [-0.14, 0.14].forEach((ez) => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0x111827 })
      );
      eye.position.set(1.44, 0.56, 0.06 + ez);
      komodo.add(eye);
    });

    // Long muscular segmented curving tail
    const tail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 1.15, 8), komodoSkinMat);
    tail1.rotation.z = Math.PI / 2;
    tail1.rotation.y = 0.22;
    tail1.position.set(-1.18, 0.22, -0.14);
    tail1.castShadow = true;
    const tail2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.35, 8), komodoSkinMat);
    tail2.rotation.z = Math.PI / 2;
    tail2.rotation.y = 0.48;
    tail2.position.set(-2.22, 0.14, -0.52);

    // 4 Sturdy splayed lizard legs
    [
      [0.52, 0.36],
      [0.52, -0.36],
      [-0.52, 0.36],
      [-0.52, -0.36],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.48, 8), komodoBellyMat);
      leg.position.set(lx, 0.16, lz);
      leg.rotation.x = lz > 0 ? 0.35 : -0.35;
      leg.castShadow = true;
      komodo.add(leg);
    });

    komodo.add(kBody, kNeck, kHead, kSnout, kTongue, tail1, tail2);
    group.add(komodo);
  } else if (archetype === 'tugu_khatulistiwa') {
    // 13. TUGU KHATULISTIWA PONTIANAK (Kalimantan) — 4 Pillars + Tilted 0° Latitude Rings + Golden Arrow!
    collisionRadius = 3.5;
    crystalY = 8.2;
    group.add(createContactShadow(4.4));

    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.5, 16), stoneMat);
    base.position.y = 0.25;
    const innerPad = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.35, 16), marbleMat);
    innerPad.position.y = 0.65;
    group.add(base, innerPad);

    // 4 Iconic Ironwood Monument Columns
    [-0.95, 0.95].forEach((cx) => {
      [-0.95, 0.95].forEach((cz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 4.4, 10), ijukMat);
        col.position.set(cx, 2.95, cz);
        col.castShadow = true;
        group.add(col);
      });
    });

    // Intersecting Golden Equatorial Rings (0° Latitude Symbol)
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.11, 10, 32), goldMat);
    ringA.position.y = 5.45;
    ringA.rotation.x = Math.PI * 0.34;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.11, 10, 32), goldMat);
    ringB.position.y = 5.45;
    ringB.rotation.y = Math.PI / 2;
    ringB.rotation.x = Math.PI * 0.34;

    // Diagonal Equator Arrow Shaft & Head
    const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.1, 8), goldMat);
    arrowShaft.position.y = 5.45;
    arrowShaft.rotation.z = -0.58;
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 8), goldMat);
    arrowHead.position.set(1.18, 7.12, 0);
    arrowHead.rotation.z = -0.58;

    group.add(ringA, ringB, arrowShaft, arrowHead);
  } else if (archetype === 'pasar_terapung_siring') {
    // STAGE 12: PASAR TERAPUNG & MENARA PANDANG SIRING BANJARMASIN (Kalimantan Selatan) — River basin + colorful wooden jukung boats + Menara Pandang Siring observation tower! ZERO Tugu Khatulistiwa!
    collisionRadius = 4.4;
    crystalY = 8.4;
    group.add(createContactShadow(5.8));

    const riverMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.16, metalness: 0.25 });
    const pierWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c4824, roughness: 0.78 });
    const towerBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42 });
    const boatWoodMat = new THREE.MeshStandardMaterial({ color: 0x6b3a1b, roughness: 0.76 });
    const hatStrawMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.74 });

    // Sparkling Martapura River Basin
    const riverBasin = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 0.36, 24), riverMat);
    riverBasin.position.y = 0.18;
    riverBasin.receiveShadow = true;
    const riverBank = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.45, 2.2), stoneMat);
    riverBank.position.set(0, 0.24, -2.55);
    riverBank.receiveShadow = true;
    const woodenPier = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.35), pierWoodMat);
    woodenPier.position.set(-1.8, 0.52, -1.2);
    group.add(riverBasin, riverBank, woodenPier);

    // Iconic Multi-Tiered Menara Pandang Siring Observation Tower on the riverbank
    const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.2, 2.15), marbleMat);
    towerBase.position.set(1.65, 1.55, -2.35);
    towerBase.castShadow = true;
    const deckMid = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 2.55), towerBlueMat);
    deckMid.position.set(1.65, 2.75, -2.35);
    const towerMid = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.0, 1.75), marbleMat);
    towerMid.position.set(1.65, 3.85, -2.35);
    towerMid.castShadow = true;
    const deckTop = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 2.35), goldMat);
    deckTop.position.set(1.65, 4.95, -2.35);
    const viewPavilion = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 1.25, 8), towerBlueMat);
    viewPavilion.position.set(1.65, 5.7, -2.35);
    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.35, 8), goldMat);
    towerRoof.position.set(1.65, 6.95, -2.35);
    towerRoof.castShadow = true;
    group.add(towerBase, deckMid, towerMid, deckTop, viewPavilion, towerRoof);

    // 3 Colorful Traditional Wooden Jukung Boats carrying fruits, vegetables, and Banjar cakes!
    const boatSpecs: [number, number, number, number][] = [
      [-1.75, 1.25, 0.28, 0xf97316],
      [0.35, 1.85, -0.35, 0x22c55e],
      [2.15, 0.75, -0.82, 0xeab308],
    ];
    boatSpecs.forEach(([bx, bz, rotY, goodsHex]) => {
      const boat = new THREE.Group();
      boat.position.set(bx, 0.42, bz);
      boat.rotation.y = rotY;
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.34, 0.66), boatWoodMat);
      hull.castShadow = true;
      const bow = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.62, 4), boatWoodMat);
      bow.rotation.z = -Math.PI / 2;
      bow.position.set(1.2, 0.08, 0);
      const stern = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.62, 4), boatWoodMat);
      stern.rotation.z = Math.PI / 2;
      stern.position.set(-1.2, 0.08, 0);
      const goods = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 8),
        new THREE.MeshStandardMaterial({ color: goodsHex, roughness: 0.55 })
      );
      goods.scale.set(1.3, 0.72, 0.92);
      goods.position.set(0.25, 0.28, 0);
      // Iconic wide straw Tanggui hat of Pasar Terapung vendor
      const tanggui = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.16, 12), hatStrawMat);
      tanggui.position.set(-0.38, 0.68, 0);
      boat.add(hull, bow, stern, goods, tanggui);
      group.add(boat);
    });
  } else if (archetype === 'jembatan_kutai_kartanegara') {
    // STAGE 13: JEMBATAN KUTAI KARTANEGARA (Tenggarong, Kalimantan Timur) — Golden-yellow steel ARCH bridge over the Mahakam River! Completely distinct from red twin-tower Jembatan Ampera!
    collisionRadius = 4.6;
    crystalY = 7.6;
    group.add(createContactShadow(6.2));

    const mahakamWaterMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.18, metalness: 0.25 });
    const archYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.32, metalness: 0.52 });
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.65 });

    // Wide Mahakam River water surface
    const river = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.3, 4.6), mahakamWaterMat);
    river.position.y = 0.15;
    river.receiveShadow = true;
    group.add(river);

    // White concrete river abutments & shore approaches
    [-4.05, 4.05].forEach((ax) => {
      const abutment = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.75, 2.35), marbleMat);
      abutment.position.set(ax, 0.9, 0);
      abutment.castShadow = true;
      group.add(abutment);
    });

    // Bridge road deck spanning the Mahakam
    const deck = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.32, 1.85), roadMat);
    deck.position.y = 1.85;
    deck.castShadow = true;
    const goldEdge = new THREE.Mesh(new THREE.BoxGeometry(9.25, 0.14, 1.95), archYellowMat);
    goldEdge.position.y = 1.98;
    group.add(deck, goldEdge);

    // Signature Twin Golden-Yellow Parabolic Steel Arches (Torus semicircle arches on front & back sides!)
    [-0.86, 0.86].forEach((az) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(3.45, 0.16, 10, 32, Math.PI),
        archYellowMat
      );
      arch.position.set(0, 1.88, az);
      arch.castShadow = true;
      group.add(arch);
    });

    // Overhead steel cross-braces tying the two yellow arches together
    for (let i = 1; i <= 5; i++) {
      const ang = (i / 6) * Math.PI;
      const bx = Math.cos(ang) * 3.45;
      const by = 1.88 + Math.sin(ang) * 3.45;
      const crossBrace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.82), archYellowMat);
      crossBrace.position.set(bx, by, 0);
      group.add(crossBrace);

      // Vertical steel suspension hanger cables down to the road deck
      const hangerH = Math.max(0.4, by - 1.95);
      [-0.84, 0.84].forEach((hz) => {
        const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, hangerH, 6), cableMat);
        hanger.position.set(bx, 1.95 + hangerH * 0.5, hz);
        group.add(hanger);
      });
    }
  } else if (archetype === 'phinisi_rotterdam') {
    // STAGE 14: KAPAL PHINISI (2-Mast 7-Sail Ship) & BENTENG ROTTERDAM (Coastal Makassar Bastion Gatehouse!)
    collisionRadius = 4.4;
    crystalY = 8.4;
    group.add(createContactShadow(6.0));

    const waterMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.22, metalness: 0.28 });
    const bastionCreamMat = new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.72 });
    const bastionStoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.86 });
    const terracottaRoofMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 });
    const sailCreamMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.58, side: THREE.DoubleSide });

    // Coastal Makassar water & stone quay plinth
    const quayStone = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.48, 6.2), bastionStoneMat);
    quayStone.position.set(0, 0.24, 0);
    quayStone.receiveShadow = true;
    const seaBasin = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 3.2), waterMat);
    seaBasin.position.set(0, 0.52, 1.35);
    group.add(quayStone, seaBasin);

    // Back-left: Benteng Rotterdam historic stone bastion wall, arched gate & red-tiled turret!
    const fortGroup = new THREE.Group();
    fortGroup.position.set(-1.35, 0.48, -1.45);
    const bastionWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.95, 1.35), bastionCreamMat);
    bastionWall.position.set(0, 0.98, 0);
    bastionWall.castShadow = true;
    const wallTopStone = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.18, 1.45), bastionStoneMat);
    wallTopStone.position.set(0, 2.02, 0);
    // Arched historic doorway on bastion
    const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 1.46), bastionStoneMat);
    gateFrame.position.set(0.35, 0.68, 0);
    const gateRecess = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 1.5), woodDark);
    gateRecess.position.set(0.35, 0.54, 0);
    // Colonial-era red terracotta pitched roof pavilion on Benteng Rotterdam
    const fortPavilion = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.25, 1.65), bastionCreamMat);
    fortPavilion.position.set(-1.35, 2.55, 0);
    fortPavilion.castShadow = true;
    const fortRoof = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.05, 4), terracottaRoofMat);
    fortRoof.rotation.y = Math.PI / 4;
    fortRoof.position.set(-1.35, 3.68, 0);
    fortRoof.castShadow = true;
    fortGroup.add(bastionWall, wallTopStone, gateFrame, gateRecess, fortPavilion, fortRoof);
    group.add(fortGroup);

    // Front-right: Authentic 2-Mast 7-Sail Wooden Kapal Phinisi floating in Makassar harbor!
    const shipGroup = new THREE.Group();
    shipGroup.position.set(0.35, 0.65, 1.35);
    shipGroup.rotation.y = -0.14;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.88, 1.6), woodWarm);
    hull.position.y = 0.45;
    hull.castShadow = true;
    const prow = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 4), woodDark);
    prow.rotation.z = -Math.PI / 2;
    prow.position.set(3.2, 0.58, 0);
    const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 1.75, 6), woodDark);
    bowsprit.rotation.z = -1.2;
    bowsprit.position.set(3.65, 1.02, 0);
    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.14, 1.68), goldMat);
    goldTrim.position.y = 0.9;
    shipGroup.add(hull, prow, bowsprit, goldTrim);

    // 2 Tall Masts + 7 Traditional Phinisi Sails (3 front jib sails + 2 lower mainsails + 2 upper topsails!)
    [-1.05, 1.15].forEach((mx, idx) => {
      const mastH = idx === 0 ? 4.35 : 4.65;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, mastH, 8), woodDark);
      mast.position.set(mx, 0.85 + mastH * 0.5, 0);
      mast.castShadow = true;

      // Lower large main/mizzen sail
      const lowerSail = new THREE.Mesh(new THREE.BoxGeometry(1.5, mastH * 0.44, 0.06), sailCreamMat);
      lowerSail.position.set(mx + 0.42, 1.95, 0);
      lowerSail.rotation.y = 0.16;
      lowerSail.castShadow = true;

      // Upper triangular topsail (total = 4 sails on 2 masts!)
      const topSail = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.25, 3), idx === 0 ? marbleMat : sailCreamMat);
      topSail.scale.set(1.1, 1.0, 0.12);
      topSail.position.set(mx + 0.25, 3.85, 0);
      topSail.rotation.y = 0.16;
      shipGroup.add(mast, lowerSail, topSail);
    });
    // 3 Triangular front jib sails along bowsprit (4 + 3 = 7 sails!)
    [0, 1, 2].forEach((jIdx) => {
      const jib = new THREE.Mesh(new THREE.ConeGeometry(0.42 + jIdx * 0.08, 1.45, 3), sailCreamMat);
      jib.scale.set(1.0, 1.0, 0.1);
      jib.rotation.z = 0.42;
      jib.position.set(2.35 + jIdx * 0.55, 2.3 - jIdx * 0.35, 0);
      shipGroup.add(jib);
    });
    group.add(shipGroup);
  } else if (archetype === 'kete_kesu_tongkonan') {
    // STAGE 15: KOMPLEKS ADAT KETE KESU (Tana Toraja) — Row of Tongkonan facing parallel Alang Sura rice granaries across a stone courtyard!
    collisionRadius = 4.6;
    crystalY = 7.4;
    group.add(createContactShadow(6.4));

    const plazaMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.9 });
    const passuraMat = new THREE.MeshStandardMaterial({
      map: getTorajaPassuraCarvingTexture(),
      roughness: 0.55,
    });
    const palmPillarMat = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.68 });

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.32, 7.2), plazaMat);
    plaza.position.set(0, 0.16, 0);
    plaza.receiveShadow = true;
    group.add(plaza);

    // Helper mini Tongkonan or Alang Sura (rice granary)
    const addMiniTongkonan = (x: number, z: number, rotY: number, isGranary: boolean) => {
      const unit = new THREE.Group();
      unit.position.set(x, 0.32, z);
      unit.rotation.y = rotY;
      const sc = isGranary ? 0.62 : 0.92;
      unit.scale.setScalar(sc);

      [-0.75, 0.75].forEach((px) => {
        [-1.0, 1.0].forEach((pz) => {
          const post = new THREE.Mesh(
            new THREE.CylinderGeometry(isGranary ? 0.14 : 0.12, isGranary ? 0.16 : 0.14, 1.35, 8),
            isGranary ? palmPillarMat : woodDark
          );
          post.position.set(px, 0.68, pz);
          post.castShadow = true;
          unit.add(post);
        });
      });

      const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.35, 2.75), woodDark);
      body.position.y = 1.98;
      body.castShadow = true;
      const facade = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.05, 0.1), passuraMat);
      facade.position.set(0, 2.02, 1.39);
      const tulak = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.4, 8), woodWarm);
      tulak.position.set(0, 1.7, 1.95);
      const boatRoof = createCurvedHornRoof(5.0, 2.65, 1.55, ijukMat);
      boatRoof.rotation.y = Math.PI / 2;
      boatRoof.position.y = 2.78;
      unit.add(body, facade, tulak, boatRoof);
      group.add(unit);
    };

    // North row: 2 Tongkonan facing front (+Z)
    addMiniTongkonan(-2.1, -1.85, 0, false);
    addMiniTongkonan(2.1, -1.85, 0, false);
    // South row: 2 smaller Alang Sura rice granaries facing North (-Z) across the courtyard!
    addMiniTongkonan(-2.1, 2.0, Math.PI, true);
    addMiniTongkonan(2.1, 2.0, Math.PI, true);
  } else if (archetype === 'taman_laut_bunaken') {
    // STAGE 16: TAMAN LAUT BUNAKEN (Sulawesi Utara) — Turquoise coral-reef marine sanctuary with colorful coral branches, swimming green turtle, reef fish & safe eco-observation buoy!
    collisionRadius = 4.4;
    crystalY = 6.8;
    group.add(createContactShadow(6.0));

    const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 });
    const waterRimMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.15,
      metalness: 0.25,
      transparent: true,
      opacity: 0.72,
    });
    const coralPinkMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.68 });
    const coralOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 });
    const coralVioletMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.65 });
    const turtleGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
    const fishYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const fishBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });

    // Reef basin seabed + translucent turquoise Bunaken water column
    const seabed = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.42, 24), sandMat);
    seabed.position.y = 0.21;
    seabed.receiveShadow = true;
    const seaWater = new THREE.Mesh(new THREE.CylinderGeometry(3.75, 3.75, 1.35, 24), waterRimMat);
    seaWater.position.y = 1.05;
    group.add(seabed, seaWater);

    // Colorful branching coral formations rising gently from the sandy floor (stay clearly below observation buoy!)
    const coralClusters: [number, number, THREE.MeshStandardMaterial, number][] = [
      [-1.85, 0.75, coralPinkMat, 0.95],
      [1.75, 0.95, coralOrangeMat, 1.05],
      [0.2, -1.65, coralVioletMat, 1.0],
      [-0.75, 1.65, coralOrangeMat, 0.8],
      [1.55, -1.25, coralPinkMat, 0.85],
    ];
    coralClusters.forEach(([cx, cz, mat, h]) => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, h, 8), mat);
      stalk.position.set(cx, 0.42 + h * 0.5, cz);
      const branchA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 * h, 0), mat);
      branchA.position.set(cx - 0.22, 0.42 + h * 0.88, cz);
      const branchB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 * h, 0), mat);
      branchB.position.set(cx + 0.24, 0.42 + h * 0.78, cz + 0.14);
      group.add(stalk, branchA, branchB);
    });

    // Swimming Green Sea Turtle (Penyu Hijau Bunaken) well above the reef!
    const turtle = new THREE.Group();
    turtle.position.set(0.1, 2.35, 0.35);
    turtle.rotation.y = 0.45;
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), turtleGreenMat);
    shell.scale.set(1.25, 0.48, 0.95);
    const tHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), turtleGreenMat);
    tHead.position.set(0.75, 0.04, 0);
    [-0.45, 0.45].forEach((fz) => {
      const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.55), turtleGreenMat);
      flipper.position.set(0.2, -0.05, fz);
      flipper.rotation.y = fz > 0 ? -0.45 : 0.45;
      turtle.add(flipper);
    });
    turtle.add(shell, tHead);
    group.add(turtle);

    // Bright tropical reef fish hovering safely around the coral sanctuary
    const fishSpots: [number, number, number, THREE.MeshStandardMaterial][] = [
      [-1.4, 2.05, 0.8, fishYellowMat],
      [1.45, 2.45, -0.4, fishBlueMat],
      [-0.5, 2.75, -0.9, fishYellowMat],
      [0.95, 1.95, 1.35, fishBlueMat],
    ];
    fishSpots.forEach(([fx, fy, fz, fMat], idx) => {
      const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), fMat);
      fBody.scale.set(1.5, 0.75, 0.45);
      fBody.position.set(fx, fy, fz);
      fBody.rotation.y = idx * 0.7;
      const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 3), fMat);
      fTail.rotation.z = Math.PI / 2;
      fTail.position.set(fx - 0.3, fy, fz);
      group.add(fBody, fTail);
    });

    // Surface Safe-Observation Eco-Buoy Marker (Pelampung Pemantau Terumbu Karang)
    const buoyPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 8), stoneMat);
    buoyPost.position.set(-2.35, 2.1, -1.65);
    const buoyFloat = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), crimsonMat);
    buoyFloat.position.set(-2.35, 3.65, -1.65);
    const buoyBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), goldMat);
    buoyBeacon.position.set(-2.35, 4.18, -1.65);
    group.add(buoyPost, buoyFloat, buoyBeacon);
  } else if (archetype === 'monumen_phinisi') {
    // 14. MONUMEN PHINISI MAKASSAR / SULAWESI — Ceremonial Stone Plinth + Golden Phinisi 2-Mast Ship!
    collisionRadius = 3.8;
    crystalY = 8.2;
    group.add(createContactShadow(4.6));

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.5, 1.0, 8), stoneMat);
    pedestal.position.y = 0.5;
    pedestal.receiveShadow = true;
    const waveRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.14, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.35 })
    );
    waveRing.rotation.x = Math.PI / 2;
    waveRing.position.y = 1.02;
    group.add(pedestal, waveRing);

    // Sculpted Wooden Phinisi Hull atop pedestal
    const hull = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.95, 1.75), woodWarm);
    hull.position.y = 1.75;
    hull.castShadow = true;
    const prow = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.75, 4), woodDark);
    prow.rotation.z = -Math.PI / 2;
    prow.position.set(3.45, 1.9, 0);
    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.18, 1.85), goldMat);
    goldTrim.position.y = 2.22;
    group.add(hull, prow, goldTrim);

    // Iconic 2 Phinisi Masts + Billowing White-Gold Sails!
    [-1.1, 1.25].forEach((mx, idx) => {
      const mastH = idx === 0 ? 4.8 : 4.2;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, mastH, 8), woodDark);
      mast.position.set(mx, 2.2 + mastH * 0.5, 0);
      mast.castShadow = true;
      const sail = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, mastH * 0.66, 0.08),
        idx === 0 ? marbleMat : new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 })
      );
      sail.position.set(mx + 0.55, 2.4 + mastH * 0.45, 0);
      sail.rotation.y = 0.22;
      sail.castShadow = true;
      group.add(mast, sail);
    });
  } else if (archetype === 'gong_perdamaian_maluku') {
    // STAGE 17: GONG PERDAMAIAN DUNIA AMBON (Maluku)
    collisionRadius = 3.8;
    crystalY = 7.4;
    group.add(createContactShadow(4.8));

    const terrace = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.55, 24), marbleMat);
    terrace.position.y = 0.275;
    terrace.receiveShadow = true;
    const innerRing = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.7, 0.14, 24), stoneMat);
    innerRing.position.y = 0.62;
    group.add(terrace, innerRing);

    // Twin supporting marble-gold pillars + horizontal lintel beam
    [-1.9, 1.9].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 4.4, 12), marbleMat);
      pillar.position.set(px, 2.85, 0);
      pillar.castShadow = true;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 12), goldMat);
      cap.position.set(px, 5.1, 0);
      group.add(pillar, cap);
    });
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.36, 0.52), marbleMat);
    crossBeam.position.set(0, 5.3, 0);
    crossBeam.castShadow = true;
    const beamTrim = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.12, 0.56), goldMat);
    beamTrim.position.set(0, 5.52, 0);
    group.add(crossBeam, beamTrim);

    // Iconic suspended bronze World Peace Gong
    const gongMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.24,
      metalness: 0.86,
    });
    const gongDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.22, 28), gongMat);
    gongDisc.rotation.x = Math.PI / 2;
    gongDisc.position.set(0, 3.15, 0);
    gongDisc.castShadow = true;
    const gongBoss = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), goldMat);
    gongBoss.position.set(0, 3.15, 0.12);
    const gongRim = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.08, 10, 28), goldMat);
    gongRim.position.set(0, 3.15, 0);
    group.add(gongDisc, gongBoss, gongRim);

    // Clove & nutmeg heritage spice planters beside the terrace
    const spiceMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    [-2.5, 2.5].forEach((sx) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.42, 10), stoneMat);
      pot.position.set(sx, 0.76, 1.65);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), spiceMat);
      bush.position.set(sx, 1.24, 1.65);
      group.add(pot, bush);
    });
  } else if (archetype === 'puncak_jayawijaya') {
    // STAGE 19: PUNCAK JAYA / CARSTENSZ GLACIER PEAK & LEMBAH BALIEM (Papua Pegunungan)
    collisionRadius = 4.2;
    crystalY = 8.4;
    group.add(createContactShadow(5.4));

    const valleyGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });

    const baseMeadow = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.3, 0.45, 20), valleyGreenMat);
    baseMeadow.position.y = 0.225;
    baseMeadow.receiveShadow = true;
    group.add(baseMeadow);

    // Main Carstensz Peak + twin shoulder ridges
    const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(2.35, 5.8, 7), rockMat);
    mainPeak.position.set(0, 3.3, -0.2);
    mainPeak.castShadow = true;
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(1.18, 2.55, 7), snowCapMat);
    snowCap.position.set(0, 5.05, -0.2);
    const leftRidge = new THREE.Mesh(new THREE.ConeGeometry(1.55, 3.6, 6), rockMat);
    leftRidge.position.set(-1.95, 2.2, 0.55);
    leftRidge.castShadow = true;
    const rightRidge = new THREE.Mesh(new THREE.ConeGeometry(1.65, 3.9, 6), rockMat);
    rightRidge.position.set(1.9, 2.35, 0.4);
    rightRidge.castShadow = true;
    const rightSnow = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.35, 6), snowCapMat);
    rightSnow.position.set(1.9, 3.68, 0.4);
    group.add(mainPeak, snowCap, leftRidge, rightRidge, rightSnow);

    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), goldMat);
    crest.position.set(0, 6.75, -0.2);
    group.add(crest);
  } else if (archetype === 'tugu_merauke_kapsul') {
    // STAGE 20: MONUMEN KAPSUL WAKTU & TUGU 0 KM MERAUKE (Papua Selatan)
    collisionRadius = 4.2;
    crystalY = 8.4;
    group.add(createContactShadow(5.4));

    const slateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.48, 12), slateMat);
    plaza.position.y = 0.24;
    plaza.receiveShadow = true;
    group.add(plaza);

    // Monumental "A" silhouette pillars framing the Golden Time Capsule
    [-1.8, 1.8].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.58, 5.6, 0.72), marbleMat);
      leg.position.set(lx * 0.68, 3.05, 0);
      leg.rotation.z = lx > 0 ? 0.25 : -0.25;
      leg.castShadow = true;
      group.add(leg);
    });
    const crossbar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.38, 0.65), slateMat);
    crossbar.position.set(0, 2.85, 0);
    const capsuleOrb = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 12), goldMat);
    capsuleOrb.scale.set(1.0, 1.35, 1.0);
    capsuleOrb.position.set(0, 3.95, 0);
    capsuleOrb.castShadow = true;
    group.add(crossbar, capsuleOrb);

    // Adjacent Tugu 0 KM Merauke eastern obelisk marker
    const zeroKmPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 2.6, 8), marbleMat);
    zeroKmPillar.position.set(2.45, 1.75, 1.25);
    const zeroKmCap = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
    zeroKmCap.position.set(2.45, 3.25, 1.25);
    group.add(zeroKmPillar, zeroKmCap);
  } else {
    // 15. GUGUSAN KARST WAYAG & PIAYNEMO RAJA AMPAT (Papua Barat Daya)
    collisionRadius = 3.8;
    crystalY = 7.6;
    group.add(createContactShadow(4.8));

    // Glowing turquoise Raja Ampat lagoon basin
    const lagoon = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.8, 0.45, 20),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.14, metalness: 0.25 })
    );
    lagoon.position.y = 0.225;
    lagoon.receiveShadow = true;
    group.add(lagoon);

    // 4 Iconic Tropical Emerald Limestone Karst Islets (ALL green foliage — fixed no white cap!)
    const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
    const islets: [number, number, number, number][] = [
      [0, 0, 1.45, 4.6],
      [-1.95, 0.85, 0.95, 2.8],
      [1.95, -0.75, 1.05, 3.2],
      [0.4, 2.0, 0.8, 2.1],
    ];
    islets.forEach(([ix, iz, rad, h]) => {
      const rock = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), stoneMat);
      rock.position.set(ix, 0.45 + h * 0.5, iz);
      rock.castShadow = true;
      const foliageCap = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rad * 0.82, 1),
        emeraldMat
      );
      foliageCap.scale.set(1.05, 0.65, 1.05);
      foliageCap.position.set(ix, 0.45 + h * 0.86, iz);
      group.add(rock, foliageCap);
    });

    // Small Piaynemo wooden jetty & traditional wooden lagoon boat (perahu)
    const jetty = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.85), woodWarm);
    jetty.position.set(-2.65, 0.6, 1.9);
    const boatHull = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.28, 0.48), woodDark);
    boatHull.position.set(1.65, 0.56, 2.15);
    boatHull.rotation.y = -0.45;
    group.add(jetty, boatHull);

    // Golden Cenderawasih Monument Crest crowning main karst summit
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), goldMat);
    crest.position.set(0, 5.75, 0);
    group.add(crest);
  }

  // Interactive Glowing Visit Beacon Ring around landmark perimeter
  const beaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(collisionRadius + 0.65, 0.1, 8, 40),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.82 })
  );
  beaconRing.rotation.x = Math.PI / 2;
  beaconRing.position.y = 0.08;
  group.add(beaconRing);

  // Floating Hover Emblem Crystal above landmark roof/spire
  const emblemCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.55,
      roughness: 0.18,
      metalness: 0.4,
    })
  );
  emblemCrystal.position.y = crystalY;
  group.add(emblemCrystal);

  return { group, beaconRing, emblemCrystal, collisionRadius, rumohAcehInteractive };
}
