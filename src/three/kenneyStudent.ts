import * as THREE from 'three';
import type { KenneyStudentModel } from '../data/characters';

/* =========================================================================
   KENNEY MINI CHARACTERS (CC0, kenney.nl) — student rig adapter.

   - Renames the Kenney skeleton (root, torso, head, arm-left/right, leg-left/right) and its clips to
     the names the game's student rig already uses (Hips/Spine/Head/UpperArm…,
     idle/walk/run/…), so animation, procedural layer and attachments keep working.
   - Adds "<Bone>_socket" helper nodes sized for the existing equipment meshes.
   - Re-colors each model into an Indonesian school uniform per instance by
     remapping UVs into a recolored copy of the shared palette texture.
   ========================================================================= */

export type KenneyModelId = KenneyStudentModel;

export function kenneyModelUrl(id: KenneyModelId): string {
  return `/model/kenney/character-${id}.glb`;
}

/** Height of the body (feet to top of a plain head) in Kenney model units. */
export const KENNEY_BODY_HEIGHT = 0.671;

type Role = 'skin' | 'hair' | 'top' | 'bottom' | 'shoes' | 'socks' | 'accent';
type JointGroup = 'head' | 'torso' | 'arms' | 'legs';

interface PaletteRule {
  /** Palette cell "col,row" on the 16x4 Kenney colormap grid. */
  cell: string;
  role: Role;
  joints?: JointGroup[];
}

interface KenneyModelSpec {
  rules: PaletteRule[];
  /** Model already wears glasses (skip the procedural glasses accessory). */
  builtInGlasses?: boolean;
}

const ALL: JointGroup[] = ['head', 'torso', 'arms', 'legs'];
const BODY: JointGroup[] = ['torso', 'arms'];

export const KENNEY_MODEL_SPECS: Record<KenneyModelId, KenneyModelSpec> = {
  'male-a': {
    builtInGlasses: true,
    rules: [
      { cell: '3,2', role: 'skin', joints: ALL },
      { cell: '7,3', role: 'hair', joints: ['head'] },
      { cell: '9,2', role: 'top', joints: BODY },
      { cell: '2,2', role: 'top', joints: ['torso'] },
      { cell: '1,2', role: 'bottom', joints: ['torso'] },
      { cell: '1,1', role: 'bottom', joints: ['legs'] },
      { cell: '1,3', role: 'socks', joints: ['legs'] },
      { cell: '15,3', role: 'shoes', joints: ['legs'] },
    ],
  },
  'male-c': {
    rules: [
      { cell: '5,2', role: 'skin', joints: ALL },
      { cell: '1,2', role: 'hair', joints: ['head'] },
      { cell: '7,3', role: 'hair', joints: ['head'] },
      { cell: '1,1', role: 'accent', joints: ['head'] },
      { cell: '1,3', role: 'accent', joints: ['head'] },
      { cell: '7,3', role: 'top', joints: BODY },
      { cell: '1,3', role: 'top', joints: BODY },
      { cell: '1,1', role: 'top', joints: BODY },
      { cell: '7,3', role: 'bottom', joints: ['legs'] },
      { cell: '3,3', role: 'shoes', joints: ['legs'] },
    ],
  },
  'male-d': {
    rules: [
      { cell: '5,2', role: 'skin', joints: ALL },
      { cell: '1,2', role: 'hair', joints: ['head'] },
      { cell: '7,3', role: 'top', joints: BODY },
      { cell: '15,3', role: 'top', joints: BODY },
      { cell: '15,2', role: 'accent', joints: ['torso'] },
      { cell: '7,3', role: 'bottom', joints: ['legs'] },
    ],
  },
  'male-e': {
    builtInGlasses: true,
    rules: [
      { cell: '5,2', role: 'skin', joints: ALL },
      { cell: '3,2', role: 'hair', joints: ['head'] },
      { cell: '15,3', role: 'top', joints: BODY },
      { cell: '1,3', role: 'top', joints: ['torso'] },
      { cell: '7,3', role: 'skin', joints: ['arms'] },
      { cell: '15,3', role: 'bottom', joints: ['legs'] },
      { cell: '1,3', role: 'bottom', joints: ['legs'] },
      { cell: '7,3', role: 'socks', joints: ['legs'] },
      { cell: '3,3', role: 'shoes', joints: ['legs'] },
    ],
  },
  'male-f': {
    rules: [
      { cell: '1,2', role: 'skin', joints: ALL },
      { cell: '7,3', role: 'hair', joints: ['head'] },
      { cell: '9,2', role: 'top', joints: BODY },
      { cell: '1,2', role: 'top', joints: ['torso'] },
      { cell: '5,2', role: 'top', joints: ['arms'] },
      { cell: '7,3', role: 'bottom', joints: ['torso'] },
      { cell: '3,3', role: 'bottom', joints: ['torso'] },
      { cell: '5,2', role: 'bottom', joints: ['legs'] },
      { cell: '1,2', role: 'socks', joints: ['legs'] },
      { cell: '3,3', role: 'shoes', joints: ['legs'] },
    ],
  },
  'female-a': {
    rules: [
      { cell: '3,2', role: 'skin', joints: ALL },
      { cell: '7,3', role: 'hair', joints: ['head'] },
      { cell: '5,1', role: 'top', joints: BODY },
      { cell: '1,1', role: 'top', joints: ['arms'] },
      { cell: '5,3', role: 'top', joints: ['arms'] },
      { cell: '2,2', role: 'top', joints: ['torso'] },
      { cell: '1,2', role: 'bottom', joints: ['torso'] },
      { cell: '1,1', role: 'bottom', joints: ['legs'] },
      { cell: '5,2', role: 'socks', joints: ['legs'] },
      { cell: '15,3', role: 'shoes', joints: ['legs'] },
    ],
  },
  'female-b': {
    rules: [
      { cell: '5,2', role: 'skin', joints: ALL },
      { cell: '1,2', role: 'hair', joints: ['head'] },
      { cell: '1,3', role: 'accent', joints: ['head'] },
      { cell: '1,3', role: 'top', joints: BODY },
      { cell: '4,2', role: 'top', joints: ['torso'] },
      { cell: '5,1', role: 'bottom', joints: ['torso', 'legs'] },
      { cell: '7,3', role: 'shoes', joints: ['legs'] },
      { cell: '15,3', role: 'shoes', joints: ['legs'] },
    ],
  },
  'female-c': {
    rules: [
      { cell: '1,2', role: 'skin', joints: ALL },
      { cell: '3,3', role: 'hair', joints: ['head'] },
      { cell: '15,2', role: 'accent', joints: ['head'] },
      { cell: '1,1', role: 'top', joints: BODY },
      { cell: '0,2', role: 'top', joints: ['torso'] },
      { cell: '15,3', role: 'top', joints: ['torso'] },
      { cell: '15,2', role: 'bottom', joints: ['torso'] },
      { cell: '3,3', role: 'bottom', joints: ['legs'] },
      { cell: '15,3', role: 'socks', joints: ['legs'] },
      { cell: '5,2', role: 'shoes', joints: ['legs'] },
    ],
  },
  'female-d': {
    rules: [
      { cell: '5,2', role: 'skin', joints: ALL },
      { cell: '1,2', role: 'hair', joints: ['head'] },
      { cell: '15,3', role: 'top', joints: ['head', 'torso', 'arms'] },
      { cell: '3,3', role: 'top', joints: BODY },
      { cell: '3,3', role: 'bottom', joints: ['legs'] },
      { cell: '7,3', role: 'shoes', joints: ['legs'] },
    ],
  },
  'female-e': {
    rules: [
      { cell: '5,2', role: 'skin', joints: ALL },
      { cell: '1,1', role: 'skin', joints: ['arms'] },
      { cell: '7,3', role: 'hair', joints: ['head'] },
      { cell: '15,3', role: 'top', joints: BODY },
      { cell: '5,3', role: 'top', joints: ['torso'] },
      { cell: '1,2', role: 'bottom', joints: ['torso'] },
      { cell: '7,3', role: 'bottom', joints: ['legs'] },
      { cell: '15,3', role: 'socks', joints: ['legs'] },
      { cell: '5,3', role: 'shoes', joints: ['legs'] },
    ],
  },
  'female-f': {
    rules: [
      { cell: '5,2', role: 'skin', joints: ALL },
      { cell: '3,2', role: 'hair', joints: ['head'] },
      { cell: '1,2', role: 'hair', joints: ['head'] },
      { cell: '5,1', role: 'hair', joints: ['head'] },
      { cell: '1,3', role: 'top', joints: BODY },
      { cell: '7,3', role: 'top', joints: BODY },
      { cell: '4,2', role: 'top', joints: ['torso'] },
      { cell: '5,3', role: 'top', joints: ['torso'] },
      { cell: '3,3', role: 'bottom', joints: ['torso'] },
      { cell: '1,1', role: 'bottom', joints: ['legs'] },
      { cell: '5,1', role: 'shoes', joints: ['legs'] },
      { cell: '15,3', role: 'shoes', joints: ['legs'] },
    ],
  },
};

export function kenneyHasBuiltInGlasses(id: KenneyModelId): boolean {
  return !!KENNEY_MODEL_SPECS[id].builtInGlasses;
}

/* -------------------------------------------------------------------------
   1) Template preparation (runs once per loaded GLB)
   ------------------------------------------------------------------------- */

const BONE_RENAME: Record<string, string> = {
  root: 'Hips',
  torso: 'Spine',
  head: 'Head',
  'arm-left': 'UpperArmL',
  'arm-right': 'UpperArmR',
  'leg-left': 'ThighL',
  'leg-right': 'ThighR',
};

/** Kenney clip -> student clip id(s). */
const CLIP_RENAME: Record<string, string[]> = {
  idle: ['idle'],
  walk: ['walk', 'climb'],
  sprint: ['run'],
  jump: ['jump'],
  'interact-right': ['interact'],
  'pick-up': ['collect'],
  'emote-yes': ['celebrate', 'face_happy', 'talk'],
  'emote-no': ['face_sad', 'hurt'],
  fall: ['face_surprised'],
  'attack-melee-right': ['attack'],
  'attack-kick-right': ['kick'],
  'holding-right': ['hold'],
  sit: ['sit'],
  die: ['die'],
};

function addSocket(
  parent: THREE.Object3D,
  name: string,
  pos: [number, number, number],
  rotZ: number,
  scale: number
) {
  const s = new THREE.Object3D();
  s.name = name;
  s.position.set(pos[0], pos[1], pos[2]);
  s.rotation.z = rotZ;
  s.scale.setScalar(scale);
  parent.add(s);
}

/**
 * Renames bones/tracks/clips to the student rig vocabulary and adds attachment sockets.
 * Mutates the freshly loaded gltf scene; returns the renamed clip list.
 */
export function prepareKenneyTemplate(
  scene: THREE.Object3D,
  animations: THREE.AnimationClip[]
): THREE.AnimationClip[] {
  scene.traverse((obj) => {
    const renamed = BONE_RENAME[obj.name];
    if (renamed) obj.name = renamed;
  });

  const renameTrack = (trackName: string) => {
    const dot = trackName.indexOf('.');
    const node = dot >= 0 ? trackName.slice(0, dot) : trackName;
    const rest = dot >= 0 ? trackName.slice(dot) : '';
    return (BONE_RENAME[node] ?? node) + rest;
  };

  const clips: THREE.AnimationClip[] = [];
  for (const clip of animations) {
    const targets = CLIP_RENAME[clip.name];
    if (!targets) continue;
    clip.tracks.forEach((t) => {
      t.name = renameTrack(t.name);
    });
    targets.forEach((target, i) => {
      const c = i === 0 ? clip : clip.clone();
      c.name = target;
      clips.push(c);
    });
  }

  const head = scene.getObjectByName('Head');
  const spine = scene.getObjectByName('Spine');
  const hips = scene.getObjectByName('Hips');
  const armL = scene.getObjectByName('UpperArmL');
  const armR = scene.getObjectByName('UpperArmR');

  // Head sockets: equipment was authored for a ~0.38u wide head; Kenney heads are ~0.45u wide.
  if (head) addSocket(head, 'Head_socket', [0, -0.01, -0.012], 0, 1.18);
  if (spine) addSocket(spine, 'Spine_socket', [0, 0.0, 0.0], 0, 0.82);
  if (hips) addSocket(hips, 'Hips_socket', [0, 0.2, 0], 0, 0.85);
  // Kenney arms point sideways (T-pose): rotate sockets so their +Y runs down the arm.
  if (armL) {
    addSocket(armL, 'UpperArmL_socket', [0.03, 0, 0], -Math.PI / 2, 0.8);
    addSocket(armL, 'ForearmL_socket', [0.15, 0, 0], -Math.PI / 2, 0.8);
  }
  if (armR) {
    addSocket(armR, 'UpperArmR_socket', [-0.03, 0, 0], Math.PI / 2, 0.8);
    addSocket(armR, 'ForearmR_socket', [-0.15, 0, 0], Math.PI / 2, 0.8);
    addSocket(armR, 'HandR_socket', [-0.24, 0, 0.01], Math.PI / 2, 0.8);
  }

  return clips;
}

/* -------------------------------------------------------------------------
   2) Uniform recolor (per instance)
   ------------------------------------------------------------------------- */

export interface KenneyLook {
  skin: string;
  hair: string;
  top: string;
  bottom: string;
  shoes: string;
  socks: string;
  accent: string;
}

const GRID_COLS = 16;
const GRID_ROWS = 4;

const jointGroupOf = (boneName: string): JointGroup => {
  if (boneName === 'Head') return 'head';
  if (boneName === 'Spine') return 'torso';
  if (boneName.startsWith('UpperArm')) return 'arms';
  return 'legs';
};

interface PaletteEntry {
  material: THREE.Material;
  /** "cell|role" -> target column in row 0 */
  columns: Map<string, number>;
}

const paletteCache = new Map<string, PaletteEntry>();

function getImageSize(img: CanvasImageSource): { w: number; h: number } {
  const anyImg = img as { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number };
  return {
    w: anyImg.naturalWidth || anyImg.width || 512,
    h: anyImg.naturalHeight || anyImg.height || 512,
  };
}

function buildPalette(
  baseMaterial: THREE.MeshStandardMaterial,
  modelId: KenneyModelId,
  look: KenneyLook
): PaletteEntry | null {
  const key = `${modelId}|${Object.values(look).join('|')}`;
  const cached = paletteCache.get(key);
  if (cached) return cached;

  const srcImage = baseMaterial.map?.image as CanvasImageSource | undefined;
  if (!srcImage || typeof document === 'undefined') return null;
  const { w, h } = getImageSize(srcImage);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(srcImage, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  const cellW = w / GRID_COLS;
  const cellH = h / GRID_ROWS;

  const columns = new Map<string, number>();
  let nextCol = 0;
  const target = new THREE.Color();

  for (const rule of KENNEY_MODEL_SPECS[modelId].rules) {
    const colKey = `${rule.cell}|${rule.role}`;
    if (columns.has(colKey) || nextCol >= GRID_COLS) continue;
    const [c, r] = rule.cell.split(',').map(Number);
    const col = nextCol++;
    columns.set(colKey, col);

    // Luminance profile of the source swatch (vertical shading gradient)
    const sx = Math.floor((c + 0.5) * cellW);
    const lums: number[] = [];
    let maxLum = 0;
    for (let y = 0; y < cellH; y++) {
      const i = ((Math.floor(r * cellH) + y) * w + sx) * 4;
      const l = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
      lums.push(l);
      if (l > maxLum) maxLum = l;
    }
    // THREE.Color.set() stores linear values; read back sRGB bytes for the canvas
    target.set(look[rule.role]);
    const srgb = target.clone().convertLinearToSRGB();
    const sr = Math.round(srgb.r * 255);
    const sg = Math.round(srgb.g * 255);
    const sb = Math.round(srgb.b * 255);
    for (let y = 0; y < cellH; y++) {
      const shade = maxLum > 0 ? 0.62 + 0.38 * (lums[y] / maxLum) : 1;
      for (let x = Math.floor(col * cellW); x < Math.floor((col + 1) * cellW); x++) {
        const i = (y * w + x) * 4;
        px[i] = Math.min(255, sr * shade);
        px[i + 1] = Math.min(255, sg * shade);
        px[i + 2] = Math.min(255, sb * shade);
        px[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(data, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.needsUpdate = true;

  const material = baseMaterial.clone();
  material.map = tex;
  material.needsUpdate = true;

  const entry: PaletteEntry = { material, columns };
  paletteCache.set(key, entry);
  return entry;
}

/**
 * Re-colors every skinned mesh of a Kenney student instance. Geometry is cloned
 * (UVs remapped) so the shared template is untouched; returns owned geometries.
 */
export function applyKenneyLook(
  root: THREE.Object3D,
  modelId: KenneyModelId,
  look: KenneyLook,
  opts: { hideHair?: boolean } = {}
): THREE.BufferGeometry[] {
  const owned: THREE.BufferGeometry[] = [];
  const spec = KENNEY_MODEL_SPECS[modelId];

  root.traverse((obj) => {
    const mesh = obj as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const baseMat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
    const palette = buildPalette(baseMat, modelId, look);
    if (!palette) return;

    const geo = mesh.geometry.clone();
    const uv = geo.getAttribute('uv') as THREE.BufferAttribute | undefined;
    const skinIndex = geo.getAttribute('skinIndex') as THREE.BufferAttribute | undefined;
    const skinWeight = geo.getAttribute('skinWeight') as THREE.BufferAttribute | undefined;
    if (!uv || !skinIndex || !skinWeight) {
      geo.dispose();
      return;
    }
    const bones = mesh.skeleton.bones;
    const hairVert = opts.hideHair ? new Uint8Array(uv.count) : null;
    for (let i = 0; i < uv.count; i++) {
      let best = 0;
      let bestW = -1;
      for (let k = 0; k < 4; k++) {
        const wgt = skinWeight.getComponent(i, k);
        if (wgt > bestW) {
          bestW = wgt;
          best = skinIndex.getComponent(i, k);
        }
      }
      const group = jointGroupOf(bones[best]?.name ?? '');
      const u = uv.getX(i);
      const v = uv.getY(i);
      const c = Math.min(GRID_COLS - 1, Math.floor(u * GRID_COLS));
      const r = Math.min(GRID_ROWS - 1, Math.floor(v * GRID_ROWS));
      const cell = `${c},${r}`;
      const rule = spec.rules.find((ru) => ru.cell === cell && (!ru.joints || ru.joints.includes(group)));
      if (!rule) continue;
      if (hairVert && rule.role === 'hair') hairVert[i] = 1;
      const col = palette.columns.get(`${rule.cell}|${rule.role}`);
      if (col === undefined) continue;
      uv.setXY(i, (col + 0.5) / GRID_COLS, v - r / GRID_ROWS);
    }
    uv.needsUpdate = true;
    // Hijab bodies drop the hair shell; the skin scalp underneath is then covered by buildKenneyHijab
    if (hairVert && geo.index) {
      const src = geo.index.array;
      const kept: number[] = [];
      for (let t = 0; t + 2 < src.length; t += 3) {
        const a = src[t], b = src[t + 1], c = src[t + 2];
        if (hairVert[a] || hairVert[b] || hairVert[c]) continue;
        kept.push(a, b, c);
      }
      geo.setIndex(kept);
    }
    mesh.geometry = geo;
    mesh.material = palette.material;
    owned.push(geo);
  });

  return owned;
}

const hijabMaterials = new Map<string, THREE.MeshStandardMaterial>();

/**
 * Blocky Kenney-style hijab, in Head-bone local model units. The bare Kenney head cube spans
 * x ±0.227, y 0..0.318, z -0.162..0.158 (face toward +z); the shell wraps top, back and sides,
 * frames the face with a forehead band and drapes over the shoulders.
 */
export function buildKenneyHijab(color: string): { group: THREE.Group; geometries: THREE.BufferGeometry[] } {
  let mat = hijabMaterials.get(color);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.88, metalness: 0, flatShading: true });
    hijabMaterials.set(color, mat);
  }
  const trim = new THREE.Color(color).multiplyScalar(0.86);
  let trimMat = hijabMaterials.get(color + '|trim');
  if (!trimMat) {
    trimMat = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.9, metalness: 0, flatShading: true });
    hijabMaterials.set(color + '|trim', trimMat);
  }
  const group = new THREE.Group();
  group.name = 'KenneyHijab';
  const geometries: THREE.BufferGeometry[] = [];
  const part = (w: number, h: number, d: number, x: number, y: number, z: number, m = mat!) => {
    const g = new THREE.BoxGeometry(w, h, d);
    geometries.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };
  part(0.52, 0.04, 0.37, 0, 0.338, -0.01); // crown
  part(0.52, 0.4, 0.04, 0, 0.14, -0.182); // back
  part(0.04, 0.4, 0.34, 0.245, 0.14, -0.005); // side (+x)
  part(0.04, 0.4, 0.34, -0.245, 0.14, -0.005); // side (-x)
  part(0.46, 0.04, 0.035, 0, 0.3, 0.165, trimMat); // forehead band framing the face
  part(0.48, 0.04, 0.34, 0, -0.03, -0.005); // under-chin wrap
  part(0.5, 0.07, 0.38, 0, -0.075, -0.01); // shoulder drape
  part(0.3, 0.13, 0.04, 0, -0.09, 0.185); // front bib
  return { group, geometries };
}
