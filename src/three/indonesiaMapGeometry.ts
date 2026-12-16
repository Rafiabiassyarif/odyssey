import * as THREE from "three";
import type { IndonesiaRegionId } from "../types/game";
import { createContactShadow, type StudioRendererLike } from "./engine";

export interface IndonesiaIslandGeoResult {
  group: THREE.Group;
  foamMeshes: THREE.Mesh[];
  rotatingProps: THREE.Object3D[];
}

export interface IslandLandmarkInfo {
  regionId: IndonesiaRegionId;
  label: string;
  x: number;
  z: number;
}

export const INDONESIA_REGION_LABELS: IslandLandmarkInfo[] = [
  { regionId: "sumatra", label: "SUMATRA", x: -30.0, z: -0.2 },
  { regionId: "jawa", label: "JAWA", x: -12.6, z: 10.6 },
  { regionId: "bali_nusra", label: "BALI & NUSA TENGGARA", x: 3.4, z: 12.2 },
  { regionId: "kalimantan", label: "KALIMANTAN", x: -6.8, z: -0.8 },
  { regionId: "sulawesi", label: "SULAWESI", x: 7.4, z: 0.4 },
  { regionId: "maluku_papua", label: "MALUKU & PAPUA", x: 29.5, z: 0.2 },
];

type Vec2Pt = [number, number]; // [worldX, worldZ]

/**
 * Helper to create a smooth closed THREE.Shape from world [x, z] points.
 * Because geo.rotateX(-Math.PI / 2) maps (x, y, depth) -> (x, depth, -y),
 * we pass (x, -z) into THREE.Shape so the resulting 3D mesh matches exact (x, z).
 */
function makeShapeFromXZ(pts: Vec2Pt[], scaleAroundCenter = 1.0): THREE.Shape {
  let cx = 0;
  let cz = 0;
  for (let i = 0; i < pts.length; i++) {
    cx += pts[i][0];
    cz += pts[i][1];
  }
  cx /= pts.length;
  cz /= pts.length;

  const scaled: Vec2Pt[] = pts.map(([x, z]) => [
    cx + (x - cx) * scaleAroundCenter,
    cz + (z - cz) * scaleAroundCenter,
  ]);

  const shape = new THREE.Shape();
  const n = scaled.length;
  const firstMidX = (scaled[n - 1][0] + scaled[0][0]) * 0.5;
  const firstMidZ = (scaled[n - 1][1] + scaled[0][1]) * 0.5;
  shape.moveTo(firstMidX, -firstMidZ);

  for (let i = 0; i < n; i++) {
    const curr = scaled[i];
    const next = scaled[(i + 1) % n];
    const midX = (curr[0] + next[0]) * 0.5;
    const midZ = (curr[1] + next[1]) * 0.5;
    shape.quadraticCurveTo(curr[0], -curr[1], midX, -midZ);
  }
  shape.closePath();
  return shape;
}

function buildSculptedIslandPiece(
  pts: Vec2Pt[],
  options: {
    landColor: number;
    beachColor?: number;
    reefColor?: number;
    height?: number;
    regionId: IndonesiaRegionId;
  },
): { group: THREE.Group; foam: THREE.Mesh } {
  const {
    landColor,
    beachColor = 0xe9cc8c,
    reefColor = 0x16a8bf,
    height = 0.85,
    regionId,
  } = options;

  const group = new THREE.Group();
  group.userData.regionId = regionId;

  // 1. Shallow Turquoise Coral Reef Shelf
  const reefShape = makeShapeFromXZ(pts, 1.12);
  const reefGeo = new THREE.ShapeGeometry(reefShape, 10);
  reefGeo.rotateX(-Math.PI / 2);
  const reefMesh = new THREE.Mesh(
    reefGeo,
    new THREE.MeshStandardMaterial({
      color: reefColor,
      roughness: 0.42,
      metalness: 0.08,
      transparent: true,
      opacity: 0.62,
      polygonOffset: true,
      polygonOffsetFactor: 1,
    }),
  );
  reefMesh.position.y = 0.04;
  group.add(reefMesh);

  // 2. Animated Shoreline Foam Contour
  const foamShape = makeShapeFromXZ(pts, 1.055);
  const foamGeo = new THREE.ShapeGeometry(foamShape, 10);
  foamGeo.rotateX(-Math.PI / 2);
  const foam = new THREE.Mesh(
    foamGeo,
    new THREE.MeshStandardMaterial({
      color: 0xe6f9ff,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.2,
      roughness: 0.45,
      transparent: true,
      opacity: 0.68,
    }),
  );
  foam.position.y = 0.07;
  group.add(foam);

  // 3. Sandy Coastal Base
  const beachShape = makeShapeFromXZ(pts, 1.02);
  const beachGeo = new THREE.ExtrudeGeometry(beachShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.22,
    bevelSegments: 2,
    curveSegments: 8,
  });
  beachGeo.rotateX(-Math.PI / 2);
  const beachMesh = new THREE.Mesh(
    beachGeo,
    new THREE.MeshStandardMaterial({
      color: beachColor,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );
  beachMesh.position.y = 0.04;
  beachMesh.receiveShadow = true;
  group.add(beachMesh);

  // 4. Elevated Lush Tropical Landmass
  const landShape = makeShapeFromXZ(pts, 0.94);
  const landGeo = new THREE.ExtrudeGeometry(landShape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.26,
    bevelSegments: 3,
    curveSegments: 8,
  });
  landGeo.rotateX(-Math.PI / 2);
  const landMesh = new THREE.Mesh(
    landGeo,
    new THREE.MeshStandardMaterial({
      color: landColor,
      roughness: 0.82,
      metalness: 0.04,
    }),
  );
  landMesh.position.y = 0.24;
  landMesh.castShadow = true;
  landMesh.receiveShadow = true;
  group.add(landMesh);

  return { group, foam };
}

function addMountainPeak(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  color = 0x3b6b3e,
  snowCap = false,
): void {
  const peakGroup = new THREE.Group();
  peakGroup.position.set(x, y, z);

  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(radius, height, 7),
    new THREE.MeshStandardMaterial({ color, roughness: 0.9 }),
  );
  cone.position.y = height * 0.5;
  cone.castShadow = true;
  cone.receiveShadow = true;
  peakGroup.add(cone);

  if (snowCap) {
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.44, height * 0.36, 7),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }),
    );
    cap.position.y = height * 0.84;
    peakGroup.add(cap);
  }
  parent.add(peakGroup);
}

// =========================================================================
// COMPOSITE 3–10 PART MINIATURE INDONESIAN CULTURAL LANDMARKS (ZERO PRIMITIVES)
// =========================================================================

/** Sumatra: Miniature Rumah Gadang with curved Gonjong roof */
function buildMiniRumahGadang(scale = 0.55): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({
    color: 0x6b3a1f,
    roughness: 0.82,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x292524,
    roughness: 0.65,
    metalness: 0.25,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.28,
    metalness: 0.8,
  });

  // Stilts & main hall
  const stilts = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 1.3), wood);
  stilts.position.y = 0.25;
  const hall = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.0, 1.5), wood);
  hall.position.y = 0.95;
  hall.castShadow = true;

  // Curved Gonjong horns (left & right sweeping peaks + center crown)
  const leftHorn = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 1.8, 4),
    roofMat,
  );
  leftHorn.position.set(-1.35, 2.0, 0);
  leftHorn.rotation.z = 0.42;
  const rightHorn = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 1.8, 4),
    roofMat,
  );
  rightHorn.position.set(1.35, 2.0, 0);
  rightHorn.rotation.z = -0.42;
  const centerRoof = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 1.45, 4),
    roofMat,
  );
  centerRoof.position.set(0, 1.85, 0);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.56), gold);
  trim.position.y = 1.45;

  g.add(stilts, hall, leftHorn, rightHorn, centerRoof, trim);
  g.scale.setScalar(scale);
  return g;
}

/** Jawa: Miniature Candi Borobudur stepped stone monument */
function buildMiniBorobudur(scale = 0.55): THREE.Group {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({
    color: 0x78716c,
    roughness: 0.92,
  });
  const darkStone = new THREE.MeshStandardMaterial({
    color: 0x57534e,
    roughness: 0.88,
  });
  const goldAccent = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.35,
    metalness: 0.65,
  });

  const t1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 3.2), stone);
  t1.position.y = 0.22;
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 2.4), darkStone);
  t2.position.y = 0.65;
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.38, 1.65), stone);
  t3.position.y = 1.05;
  const stupaBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.68, 0.45, 12),
    darkStone,
  );
  stupaBase.position.y = 1.44;
  const stupaDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 12, 10),
    stone,
  );
  stupaDome.position.y = 1.72;
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.65, 8),
    goldAccent,
  );
  spire.position.y = 2.28;

  [t1, t2, t3, stupaBase, stupaDome, spire].forEach((m) => {
    m.castShadow = true;
    g.add(m);
  });
  g.scale.setScalar(scale);
  return g;
}

/** Bali & Nusra: Miniature Pura Candi Bentar split gate + Meru tiered shrine */
function buildMiniPuraBali(scale = 0.55): THREE.Group {
  const g = new THREE.Group();
  const brick = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.84,
  });
  const thatch = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.88,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.3,
    metalness: 0.8,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 1.8), brick);
  base.position.y = 0.18;
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 0.45), brick);
  pillarL.position.set(-0.78, 1.0, 0.45);
  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 0.45), brick);
  pillarR.position.set(0.78, 1.0, 0.45);
  // Tiered Meru roof behind split gate
  const meru1 = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.65, 4), thatch);
  meru1.position.set(0, 1.25, -0.35);
  meru1.rotation.y = Math.PI / 4;
  const meru2 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.58, 4), thatch);
  meru2.position.set(0, 1.75, -0.35);
  meru2.rotation.y = Math.PI / 4;
  const meru3 = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.52, 4), thatch);
  meru3.position.set(0, 2.2, -0.35);
  meru3.rotation.y = Math.PI / 4;
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), gold);
  finial.position.set(0, 2.55, -0.35);

  g.add(base, pillarL, pillarR, meru1, meru2, meru3, finial);
  g.scale.setScalar(scale);
  return g;
}

/** Kalimantan: Miniature Rumah Betang Dayak Longhouse */
function buildMiniRumahBetang(scale = 0.55): THREE.Group {
  const g = new THREE.Group();
  const ironwood = new THREE.MeshStandardMaterial({
    color: 0x713f12,
    roughness: 0.86,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    roughness: 0.85,
  });
  const accent = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.5,
  });

  const stilts = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.7, 1.2), ironwood);
  stilts.position.y = 0.35;
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.4), ironwood);
  body.position.y = 1.1;
  body.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.1, 4), roofMat);
  roof.scale.set(1.4, 1, 0.65);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.05;
  const shieldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(3.45, 0.16, 1.46),
    accent,
  );
  shieldTrim.position.y = 1.48;

  g.add(stilts, body, roof, shieldTrim);
  g.scale.setScalar(scale);
  return g;
}

/** Sulawesi: Miniature Rumah Tongkonan with dramatic saddle boat roof */
function buildMiniTongkonan(scale = 0.55): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({
    color: 0x7c2d12,
    roughness: 0.82,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.76,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.35,
    metalness: 0.75,
  });

  const stilts = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 1.2), wood);
  stilts.position.y = 0.32;
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.85, 1.3), wood);
  body.position.y = 1.05;
  body.castShadow = true;

  const frontProw = new THREE.Mesh(
    new THREE.ConeGeometry(0.72, 2.0, 4),
    roofMat,
  );
  frontProw.position.set(0, 2.15, 0.85);
  frontProw.rotation.x = 0.58;
  const backProw = new THREE.Mesh(
    new THREE.ConeGeometry(0.72, 2.0, 4),
    roofMat,
  );
  backProw.position.set(0, 2.15, -0.85);
  backProw.rotation.x = -0.58;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 1.4), roofMat);
  ridge.position.y = 1.7;
  const ornament = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.45, 1.38),
    gold,
  );
  ornament.position.y = 1.15;

  g.add(stilts, body, frontProw, backProw, ridge, ornament);
  g.scale.setScalar(scale);
  return g;
}

/** Papua: Miniature Rumah Honai domed thatch dwelling */
function buildMiniHonai(scale = 0.62): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x854d0e,
    roughness: 0.9,
  });
  const thatchMat = new THREE.MeshStandardMaterial({
    color: 0xd4a359,
    roughness: 0.92,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x292524,
    roughness: 0.85,
  });

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.92, 0.9, 12),
    wallMat,
  );
  wall.position.y = 0.45;
  wall.castShadow = true;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    thatchMat,
  );
  dome.position.y = 0.82;
  dome.castShadow = true;
  const topKnot = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.48, 8),
    thatchMat,
  );
  topKnot.position.y = 2.05;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.16), doorMat);
  door.position.set(0, 0.28, 0.88);

  g.add(wall, dome, topKnot, door);
  g.scale.setScalar(scale);
  return g;
}

/** Crisp 3D Floating Region Nameplate Sprite (SRGB Canvas Texture, Zero Blur) */
function createRegionLabelSprite(
  renderer: StudioRendererLike,
  text: string,
  accentHex: string,
): THREE.Sprite {
  // 2x resolution + mipmaps so the label stays sharp when the camera zooms out.
  const W = 1024;
  const H = 224;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const font = '700 64px "Fredoka", "Nunito", ui-rounded, sans-serif';
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.font = font;
    const label = text.toUpperCase();
    const textW = Math.min(ctx.measureText(label).width, W - 120);
    const plateW = textW + 96;
    const x = (W - plateW) / 2;
    const y = 22;
    const h = 150;
    const r = 40;
    const plate = (ox: number, oy: number) => {
      ctx.beginPath();
      ctx.roundRect(x + ox, y + oy, plateW, h, r);
    };

    // Cartoon sticker: hard ink drop shadow, white plate, thick ink outline, accent stripe.
    plate(0, 14);
    ctx.fillStyle = "#1A1240";
    ctx.fill();
    plate(0, 0);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.save();
    plate(0, 0);
    ctx.clip();
    ctx.fillStyle = accentHex;
    ctx.fillRect(x, y + h - 26, plateW, 26);
    ctx.restore();
    plate(0, 0);
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#1A1240";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#1A1240";
    ctx.fillText(label, W / 2, y + (h - 26) / 2 + 4, W - 120);
  };
  draw();

  const tex = new THREE.CanvasTexture(canvas);
  // Redraw once the display font is ready (first paint may use a fallback font).
  document.fonts
    ?.load(font)
    .then(() => {
      draw();
      tex.needsUpdate = true;
    })
    .catch(() => {});
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy =
    renderer.capabilities?.getMaxAnisotropy?.() ??
    renderer.getMaxAnisotropy?.() ??
    4;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(12.6, 2.76, 1);
  sprite.renderOrder = 20;
  return sprite;
}

// =========================================================================
// REALISTIC INDONESIAN ARCHIPELAGO ISLAND POLYGONS (Sabang -> Merauke)
// =========================================================================

const SUMATRA_POLY: Vec2Pt[] = [
  [-38.8, -5.8],
  [-36.2, -5.4],
  [-33.6, -2.8],
  [-31.0, -0.6],
  [-28.5, 1.2],
  [-26.0, 2.8],
  [-23.2, 4.4],
  [-21.2, 6.4],
  [-20.6, 8.8],
  [-21.8, 9.8],
  [-24.2, 8.6],
  [-26.8, 6.8],
  [-29.5, 4.8],
  [-32.2, 2.2],
  [-34.8, -0.6],
  [-37.4, -3.2],
];

const BANGKA_POLY: Vec2Pt[] = [
  [-20.2, 4.4],
  [-18.6, 4.6],
  [-18.4, 6.0],
  [-19.8, 6.2],
];

const JAWA_POLY: Vec2Pt[] = [
  [-19.6, 11.4],
  [-16.4, 11.4],
  [-12.6, 12.2],
  [-8.6, 12.6],
  [-5.2, 13.4],
  [-4.9, 14.8],
  [-8.2, 14.9],
  [-12.4, 14.6],
  [-16.6, 13.8],
  [-19.6, 12.9],
];

const MADURA_POLY: Vec2Pt[] = [
  [-8.0, 11.7],
  [-5.8, 11.8],
  [-5.9, 12.5],
  [-8.0, 12.4],
];

const BALI_POLY: Vec2Pt[] = [
  [-4.3, 13.9],
  [-2.2, 13.9],
  [-2.0, 15.1],
  [-4.1, 15.2],
];

const LOMBOK_POLY: Vec2Pt[] = [
  [-0.7, 14.1],
  [1.6, 14.1],
  [1.7, 15.3],
  [-0.5, 15.4],
];

const SUMBAWA_POLY: Vec2Pt[] = [
  [2.3, 14.2],
  [5.1, 14.3],
  [5.2, 15.4],
  [2.4, 15.4],
];

const FLORES_KOMODO_POLY: Vec2Pt[] = [
  [5.8, 14.3],
  [10.2, 14.3],
  [10.6, 15.4],
  [6.0, 15.5],
];

const SUMBA_POLY: Vec2Pt[] = [
  [6.2, 16.4],
  [8.6, 16.5],
  [8.5, 17.5],
  [6.3, 17.4],
];

const TIMOR_POLY: Vec2Pt[] = [
  [10.6, 16.0],
  [14.2, 15.3],
  [14.4, 16.5],
  [10.8, 17.4],
];

const KALIMANTAN_POLY: Vec2Pt[] = [
  [-13.8, 1.0],
  [-11.6, -2.0],
  [-8.2, -3.4],
  [-4.6, -5.2],
  [-1.6, -4.6],
  [0.2, -1.8],
  [-0.4, 1.4],
  [-1.8, 4.4],
  [-4.2, 6.8],
  [-7.2, 7.2],
  [-10.4, 6.4],
  [-13.2, 4.2],
];

/** Iconic K-shaped Sulawesi with 4 distinct peninsulas */
const SULAWESI_POLY: Vec2Pt[] = [
  // West coast heading north
  [4.0, 8.6],
  [3.9, 5.2],
  [4.6, 2.2],
  [5.2, -0.6],
  // Long Northern Arm (Gorontalo -> Manado)
  [7.6, -1.6],
  [10.8, -2.2],
  [13.2, -2.0],
  [12.8, -0.8],
  [9.8, -0.6],
  [7.2, 0.2],
  // Eastern Arm (Banggai)
  [9.4, 1.2],
  [11.4, 2.0],
  [10.6, 3.2],
  [7.8, 2.8],
  // Southeastern Arm (Kendari)
  [9.2, 5.4],
  [10.2, 7.6],
  [8.8, 8.2],
  [7.2, 5.8],
  // Gulf of Bone back to South Arm (Makassar)
  [6.2, 5.4],
  [5.6, 8.6],
];

const HALMAHERA_POLY: Vec2Pt[] = [
  [16.2, -3.6],
  [17.8, -4.2],
  [18.8, -2.2],
  [17.8, -0.2],
  [16.8, -1.2],
  [15.8, -2.2],
];

const BURU_POLY: Vec2Pt[] = [
  [14.2, 3.8],
  [16.0, 3.8],
  [16.0, 5.1],
  [14.3, 5.1],
];

const SERAM_AMBON_POLY: Vec2Pt[] = [
  [16.5, 3.4],
  [20.2, 3.6],
  [20.4, 4.9],
  [16.6, 4.9],
];

/** Papua: Iconic Bird's Head (Kepala Burung) -> Cenderawasih Bay -> Jayawijaya -> Merauke */
const PAPUA_POLY: Vec2Pt[] = [
  // Bird's Head (Sorong / Raja Ampat coast)
  [21.6, 1.2],
  [23.2, -0.2],
  [25.6, 0.4],
  // Neck & Cenderawasih Bay
  [26.2, 2.2],
  [28.6, 1.4],
  // North coast sweeping east
  [32.6, 1.2],
  [36.8, 2.2],
  [38.8, 3.4],
  // Eastern border heading south to Merauke
  [38.8, 7.8],
  [37.4, 9.6],
  [34.6, 9.2],
  [31.8, 7.2],
  [28.6, 5.8],
  [25.4, 4.6],
  [23.0, 3.4],
];

const BIAK_POLY: Vec2Pt[] = [
  [27.0, -1.4],
  [29.2, -1.2],
  [29.0, -0.3],
  [27.0, -0.5],
];

/**
 * Builds the complete, recognizable 3D Indonesian Archipelago World Map (Sabang to Merauke),
 * complete with coral reefs, beaches, mountain ranges, cultural miniature landmarks,
 * and floating region labels.
 */
export function buildIndonesiaArchipelago3D(
  renderer: StudioRendererLike,
): IndonesiaIslandGeoResult {
  const root = new THREE.Group();
  root.name = "indonesia_archipelago_3d";
  const foamMeshes: THREE.Mesh[] = [];
  const rotatingProps: THREE.Object3D[] = [];

  const addPiece = (
    pts: Vec2Pt[],
    regionId: IndonesiaRegionId,
    landColor: number,
    height = 0.85,
    beachColor = 0xe9cc8c,
  ) => {
    const built = buildSculptedIslandPiece(pts, {
      landColor,
      beachColor,
      height,
      regionId,
    });
    root.add(built.group);
    foamMeshes.push(built.foam);
    return built.group;
  };

  // 1. SUMATRA + Bangka + Mentawai islets
  const sumatraGrp = addPiece(SUMATRA_POLY, "sumatra", 0x3b8c4c, 0.92);
  addPiece(BANGKA_POLY, "sumatra", 0x459956, 0.65);
  // Bukit Barisan mountain spine + Rumah Gadang landmark
  addMountainPeak(sumatraGrp, -35.4, 1.15, -3.2, 1.4, 2.3, 0x2f6b3c);
  addMountainPeak(sumatraGrp, -31.0, 1.15, 0.8, 1.55, 2.6, 0x2b5f37);
  addMountainPeak(sumatraGrp, -26.4, 1.15, 4.8, 1.4, 2.1, 0x2f6b3c);
  const rumahGadang = buildMiniRumahGadang(0.56);
  rumahGadang.position.set(-28.4, 1.25, 2.6);
  rumahGadang.rotation.y = 0.5;
  sumatraGrp.add(rumahGadang);

  // 2. JAWA + Madura
  const jawaGrp = addPiece(JAWA_POLY, "jawa", 0x489a4f, 0.88);
  addPiece(MADURA_POLY, "jawa", 0x5ca658, 0.62);
  // Merapi & Bromo peaks + Borobudur landmark
  addMountainPeak(jawaGrp, -15.6, 1.12, 12.8, 1.15, 2.0, 0x475569);
  addMountainPeak(jawaGrp, -9.2, 1.12, 13.7, 1.25, 2.35, 0x57534e);
  const borobudur = buildMiniBorobudur(0.52);
  borobudur.position.set(-12.3, 1.22, 13.2);
  jawaGrp.add(borobudur);

  // 3. BALI & NUSA TENGGARA (Bali, Lombok, Sumbawa, Komodo/Flores, Sumba, Timor)
  const baliGrp = addPiece(BALI_POLY, "bali_nusra", 0x4fa353, 0.82);
  const lombokGrp = addPiece(LOMBOK_POLY, "bali_nusra", 0x65a34e, 0.82);
  addPiece(SUMBAWA_POLY, "bali_nusra", 0x89a84d, 0.78);
  const floresGrp = addPiece(FLORES_KOMODO_POLY, "bali_nusra", 0x9fa650, 0.82);
  addPiece(SUMBA_POLY, "bali_nusra", 0xb6a456, 0.72);
  addPiece(TIMOR_POLY, "bali_nusra", 0xa69d52, 0.78);
  const puraBali = buildMiniPuraBali(0.46);
  puraBali.position.set(-3.2, 1.15, 14.5);
  baliGrp.add(puraBali);
  addMountainPeak(lombokGrp, 0.5, 1.08, 14.7, 0.9, 2.0, 0x475569); // Gunung Rinjani
  addMountainPeak(floresGrp, 8.2, 1.08, 14.8, 0.95, 1.6, 0x7c6f46);

  // 4. KALIMANTAN (Lush Emerald Rainforest + Kapuas/Mahakam River Accent)
  const kaliGrp = addPiece(KALIMANTAN_POLY, "kalimantan", 0x2d7f46, 0.95);
  addMountainPeak(kaliGrp, -5.8, 1.2, -1.6, 1.8, 2.2, 0x1f6135);
  addMountainPeak(kaliGrp, -8.8, 1.2, 1.4, 1.5, 1.8, 0x246b3b);
  // Stylized river ribbon across Kalimantan
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-12.6, 1.32, 2.4),
    new THREE.Vector3(-9.5, 1.32, 2.0),
    new THREE.Vector3(-6.2, 1.32, 4.4),
    new THREE.Vector3(-4.8, 1.32, 6.2),
  ]);
  const riverTube = new THREE.Mesh(
    new THREE.TubeGeometry(riverCurve, 24, 0.2, 6, false),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.2,
      metalness: 0.2,
    }),
  );
  kaliGrp.add(riverTube);
  const betang = buildMiniRumahBetang(0.56);
  betang.position.set(-7.6, 1.28, 3.2);
  betang.rotation.y = -0.3;
  kaliGrp.add(betang);

  // 5. SULAWESI (Iconic K-Shape + Tongkonan Landmark)
  const sulaGrp = addPiece(SULAWESI_POLY, "sulawesi", 0x3a9455, 0.92);
  addMountainPeak(sulaGrp, 6.0, 1.18, 2.5, 1.3, 2.1, 0x2d6d43);
  addMountainPeak(sulaGrp, 10.6, 1.18, -1.4, 0.95, 1.7, 0x3b6e4c);
  const tongkonan = buildMiniTongkonan(0.55);
  tongkonan.position.set(5.7, 1.24, 4.2);
  tongkonan.rotation.y = 0.25;
  sulaGrp.add(tongkonan);

  // 6. MALUKU & PAPUA (Spice Islands + Raja Ampat + Jayawijaya Snow Peaks + Honai)
  addPiece(HALMAHERA_POLY, "maluku_papua", 0x3e9157, 0.8);
  addPiece(BURU_POLY, "maluku_papua", 0x459458, 0.75);
  addPiece(SERAM_AMBON_POLY, "maluku_papua", 0x449659, 0.8);
  addPiece(BIAK_POLY, "maluku_papua", 0x4aa15c, 0.72);
  const papuaGrp = addPiece(PAPUA_POLY, "maluku_papua", 0x2f854b, 0.98);

  // Raja Ampat Emerald Karst Islets
  [
    [20.8, 0.4, 0.72],
    [21.6, -0.3, 0.62],
    [21.9, 2.2, 0.58],
    [20.4, 1.4, 0.55],
  ].forEach(([rx, rz, rr]) => {
    const karst = new THREE.Mesh(
      new THREE.CylinderGeometry(rr * 0.7, rr, 0.95, 7),
      new THREE.MeshStandardMaterial({ color: 0x228b4e, roughness: 0.85 }),
    );
    karst.position.set(rx, 0.42, rz);
    karst.castShadow = true;
    papuaGrp.add(karst);
  });

  // Snow-capped Puncak Jayawijaya Mountain Range + Rumah Honai
  addMountainPeak(papuaGrp, 31.0, 1.22, 4.3, 2.0, 3.6, 0x475569, true);
  addMountainPeak(papuaGrp, 33.8, 1.22, 4.8, 1.6, 2.9, 0x4b5563, true);
  addMountainPeak(papuaGrp, 28.4, 1.22, 3.8, 1.45, 2.2, 0x2e6b3e, false);
  const honai = buildMiniHonai(0.65);
  honai.position.set(34.6, 1.28, 6.8);
  papuaGrp.add(honai);

  // 7. Crisp Floating Indonesian Region Nameplates
  const accentMap: Record<IndonesiaRegionId, string> = {
    sumatra: "#10B981",
    jawa: "#F59E0B",
    bali_nusra: "#F97316",
    kalimantan: "#22C55E",
    sulawesi: "#38BDF8",
    maluku_papua: "#FACC15",
  };
  INDONESIA_REGION_LABELS.forEach((info) => {
    const sprite = createRegionLabelSprite(
      renderer,
      info.label,
      accentMap[info.regionId],
    );
    sprite.position.set(info.x, 4.4, info.z);
    root.add(sprite);
  });

  return { group: root, foamMeshes, rotatingProps };
}

/**
 * Builds the interactive 3D "Anjungan Budaya Nusantara" (Cultural Heritage Pavilion)
 * placed inside every Exploration3D island so students can discover regional language,
 * traditional attire, and local cuisine alongside combat challenges!
 */
export function buildCulturalPavilion3D(accentHex = 0xf59e0b): {
  group: THREE.Group;
  emblemCrystal: THREE.Mesh;
  beaconRing: THREE.Mesh;
} {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.85,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x7c2d12,
    roughness: 0.78,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.62,
    metalness: 0.15,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.8,
  });

  // Grounded contact shadow + stepped Nusantara stone podium
  group.add(createContactShadow(4.2));

  const step1 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.1, 0.28, 8),
    stoneMat,
  );
  step1.position.y = 0.14;
  step1.receiveShadow = true;
  const step2 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.55, 0.22, 8),
    stoneMat,
  );
  step2.position.y = 0.38;
  step2.receiveShadow = true;
  group.add(step1, step2);

  // 4 Carved Pendopo Wooden Pillars
  const pillarGeo = new THREE.CylinderGeometry(0.14, 0.16, 2.9, 8);
  const offsets: [number, number][] = [
    [-1.45, -1.45],
    [1.45, -1.45],
    [-1.45, 1.45],
    [1.45, 1.45],
  ];
  offsets.forEach(([px, pz]) => {
    const p = new THREE.Mesh(pillarGeo, woodMat);
    p.position.set(px, 1.9, pz);
    p.castShadow = true;
    group.add(p);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.16, 0.36),
      goldMat,
    );
    cap.position.set(px, 3.3, pz);
    group.add(cap);
  });

  // Layered Nusantara Pendopo / Joglo Roof
  const lowerRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 1.15, 4),
    roofMat,
  );
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.position.y = 3.85;
  lowerRoof.castShadow = true;
  const upperRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 1.25, 4),
    roofMat,
  );
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.position.y = 4.75;
  upperRoof.castShadow = true;
  const roofCrown = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34, 0),
    goldMat,
  );
  roofCrown.position.y = 5.55;
  group.add(lowerRoof, upperRoof, roofCrown);

  // Central Pedestal + Floating Cultural Emblem Crystal
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.62, 1.0, 8),
    woodMat,
  );
  pedestal.position.y = 0.98;
  group.add(pedestal);

  const emblemCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: accentHex,
      emissiveIntensity: 0.9,
      roughness: 0.18,
      metalness: 0.5,
    }),
  );
  emblemCrystal.position.y = 2.05;
  emblemCrystal.castShadow = true;
  group.add(emblemCrystal);

  // Ground Beacon Ring so player spots the Cultural Pavilion clearly from afar
  const beaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.08, 8, 36),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.72,
    }),
  );
  beaconRing.rotation.x = Math.PI / 2;
  beaconRing.position.y = 0.08;
  group.add(beaconRing);

  return { group, emblemCrystal, beaconRing };
}
