/*
  Procedural chibi student (no external model files).

  - Rounded parts only: sphere head, capsule torso and limbs, toon shading
    with an inverted-hull black outline.
  - Node names follow the student rig vocabulary (Hips, Spine, Head,
    UpperArmL, ForearmL, HandR, ...) so the existing AnimationMixer,
    procedural "alive" layer and equipment attachments work unchanged.
  - Animation clips are baked from pose functions once and shared by every
    chibi instance (tracks bind by node name).
*/
import * as THREE from 'three';
import type { BodyStyle, CharacterAccessoryId, SchoolTier } from '../types/game';
import type { StudentAnimId } from '../data/characters';

export type ChibiHairStyle =
  | 'short'
  | 'spiky'
  | 'curly'
  | 'quiff'
  | 'side'
  | 'messy'
  | 'long'
  | 'twintails'
  | 'bob'
  | 'ponytail'
  | 'bun'
  | 'braids';

/** Maps the variant's old Kenney body id to a chibi hairstyle so all 24 variants stay distinct. */
export function chibiHairForModel(model: string | undefined, bodyStyle: BodyStyle): ChibiHairStyle {
  const male: Record<string, ChibiHairStyle> = {
    'male-a': 'short',
    'male-b': 'spiky',
    'male-c': 'curly',
    'male-d': 'quiff',
    'male-e': 'side',
    'male-f': 'messy',
  };
  const female: Record<string, ChibiHairStyle> = {
    'female-a': 'long',
    'female-b': 'twintails',
    'female-c': 'bob',
    'female-d': 'ponytail',
    'female-e': 'bun',
    'female-f': 'braids',
  };
  if (model && male[model]) return male[model];
  if (model && female[model]) return female[model];
  return bodyStyle === 'putra' ? 'short' : 'long';
}

export interface ChibiLook {
  tier: SchoolTier;
  bodyStyle: BodyStyle;
  skin: string;
  hair: string;
  hairStyle: ChibiHairStyle;
  accent: string;
  accessory?: CharacterAccessoryId;
}

export interface ChibiBuild {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  geometries: THREE.BufferGeometry[];
  height: number;
}

/* ------------------------------------------------------------------ sizes */
// Model units; buildStudent3D rescales the whole model to world height.
// Stylized-teen proportions (~3.8 heads): longer limbs, hoodie torso, chunky sneakers.
const FOOT_H = 0.065;
const SHIN = 0.25;
const THIGH = 0.26;
const HIP_Y = FOOT_H + SHIN + THIGH; // 0.575
// Head parts are authored at HEAD_R and placed in a 'HeadShape' group scaled by HEAD_K.
const HEAD_R = 0.21;
const HEAD_CY = 0.19; // head sphere center above the HeadShape origin (head-local units)
const HEAD_K = 0.9;
const HEAD_LIFT = 0.025; // HeadShape origin above the Head pivot (neck length)
const SPINE_Y = 0.02;
const NECK_Y = 0.44;
const SHOULDER_Y = 0.37;
export const CHIBI_HEIGHT = HIP_Y + SPINE_Y + NECK_Y + HEAD_LIFT + (HEAD_CY + HEAD_R + 0.03) * HEAD_K;
/** Old chibi height: hip offsets in the pose table were authored for it. */
const POSE_K = CHIBI_HEIGHT / 0.89;
const OUTLINE = 0.0055;

/* -------------------------------------------------------------- materials */
let gradient: THREE.DataTexture | null = null;
function toonGradient(): THREE.DataTexture {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([120, 200, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.generateMipmaps = false;
    gradient.needsUpdate = true;
  }
  return gradient;
}

// Shared across all chibi instances; never disposed per rig.
const matCache = new Map<string, THREE.Material>();
/**
 * Soft matte "animated film" surface (was a hard 3-step toon ramp).
 * Skin gets a slightly smoother finish; fabric stays rough.
 */
function toon(color: string | number, opts: { double?: boolean; rough?: number } = {}): THREE.MeshStandardMaterial {
  const rough = opts.rough ?? 0.82;
  const key = `soft:${color}:${opts.double ? 1 : 0}:${rough}`;
  let m = matCache.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
    if (opts.double) m.side = THREE.DoubleSide;
    matCache.set(key, m);
  }
  return m;
}
/** Retained for callers that still want the hard cel ramp. */
export function chibiToonGradient(): THREE.DataTexture {
  return toonGradient();
}
function flat(color: string | number, opacity = 1): THREE.MeshBasicMaterial {
  const key = `flat:${color}:${opacity}`;
  let m = matCache.get(key) as THREE.MeshBasicMaterial | undefined;
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
    matCache.set(key, m);
  }
  return m;
}
let outlineMat: THREE.MeshBasicMaterial | null = null;
function getOutlineMat(): THREE.MeshBasicMaterial {
  if (!outlineMat) {
    outlineMat = new THREE.MeshBasicMaterial({ color: 0x2b2420, side: THREE.BackSide });
    outlineMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n  transformed += normalize(normal) * ${OUTLINE.toFixed(4)};`
      );
    };
    outlineMat.customProgramCacheKey = () => 'chibi-outline';
  }
  return outlineMat;
}

function shade(hex: string, f: number): string {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return '#' + c.getHexString();
}

/* ---------------------------------------------------------------- builder */
type Vec3 = [number, number, number];

class PartKit {
  geometries: THREE.BufferGeometry[] = [];
  geo<T extends THREE.BufferGeometry>(g: T): T {
    this.geometries.push(g);
    return g;
  }
  /** Adds a mesh (optionally outlined) to parent. */
  part(
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    pos: Vec3 = [0, 0, 0],
    opts: { scale?: Vec3; rot?: Vec3; outline?: boolean; name?: string } = {}
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...pos);
    if (opts.scale) mesh.scale.set(...opts.scale);
    if (opts.rot) mesh.rotation.set(...opts.rot);
    if (opts.name) mesh.name = opts.name;
    mesh.castShadow = true;
    // Self-shadowing speckles the toon ramp on small rounded parts
    mesh.receiveShadow = false;
    if (opts.outline !== false) {
      const hull = new THREE.Mesh(geometry, getOutlineMat());
      hull.castShadow = false;
      hull.raycast = () => {};
      mesh.add(hull);
    }
    parent.add(mesh);
    return mesh;
  }
  sphere(r: number, w = 20, h = 14) {
    return this.geo(new THREE.SphereGeometry(r, w, h));
  }
  capsule(r: number, len: number) {
    return this.geo(new THREE.CapsuleGeometry(r, len, 6, 14));
  }
}

function node(name: string, parent: THREE.Object3D, pos: Vec3): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(...pos);
  parent.add(g);
  return g;
}

/** Equipment sockets: equipment meshes were authored for the old Blender head/torso bones. */
function socket(parent: THREE.Object3D, name: string, pos: Vec3, scale: number, rotZ = 0) {
  const s = node(name, parent, pos);
  s.scale.setScalar(scale);
  s.rotation.z = rotZ;
  return s;
}

/* ------------------------------------------------------------------- hair */
function buildHair(kit: PartKit, head: THREE.Object3D, style: ChibiHairStyle, color: string, accent: string) {
  const mat = toon(color);
  const C: Vec3 = [0, HEAD_CY, 0];
  const R = HEAD_R;
  const at = (x: number, y: number, z: number): Vec3 => [C[0] + x, C[1] + y, C[2] + z];

  const lump = (pos: Vec3, r: number, scale: Vec3, rot: Vec3 = [0, 0, 0], outline = true) =>
    kit.part(head, kit.sphere(r, 14, 10), mat, pos, { scale, rot, outline });
  // Boys get a snug, shorter cut (higher hairline at the sides, tiny sideburns) so they never read as a bob.
  const isBoyCut = style === 'short' || style === 'spiky' || style === 'curly' || style === 'quiff' || style === 'side' || style === 'messy';
  const cap = (
    radius = isBoyCut ? R * 1.045 : R * 1.07,
    theta = isBoyCut ? Math.PI * 0.5 : Math.PI * 0.56,
    tilt = isBoyCut ? -0.5 : -0.42,
    sideLocks = true
  ) => {
    const g = kit.geo(new THREE.SphereGeometry(radius, 40, 24, 0, Math.PI * 2, 0, theta));
    kit.part(head, g, toon(color, { double: true }), C, { rot: [tilt, 0, 0] });
    if (sideLocks) {
      // sideburn locks in front of the ears soften the helmet edge
      [-1, 1].forEach((sx) => {
        const a = sx * 1.2;
        const e = 0.05;
        const d = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
        const m = isBoyCut
          ? lump(at(d.x * R * 0.99, d.y * R * 0.99 + 0.02, d.z * R * 0.99), 0.034, [0.7, 1.0, 0.4], [0, 0, 0], false)
          : lump(at(d.x * R * 1.0, d.y * R * 1.0, d.z * R * 1.0), 0.05, [0.75, 1.5, 0.45], [0, 0, 0], false);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
        m.rotateZ(sx * 0.15);
      });
    }
  };
  const up = new THREE.Vector3(0, 0, 1);
  /** Fringe locks sit ON the head surface over the cap edge, flattened along the surface normal. */
  const fringe = (n: number, spread: number, drop = 0) => {
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : i / (n - 1) - 0.5;
      const a = u * spread * 4.2;
      // boys: fringe sits higher and flatter so the forehead and brows show
      const e = (isBoyCut ? 0.66 : 0.5) - drop * 4 - Math.abs(u) * 0.22;
      const d = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
      const m = lump(at(d.x * R * 1.01, d.y * R * 1.01, d.z * R * 1.01), 0.072, isBoyCut ? [0.95, 0.55, 0.36] : [1.05, 0.72, 0.42], [0, 0, 0], false);
      m.quaternion.setFromUnitVectors(up, d);
      m.rotateZ(-u * 0.9);
    }
  };
  const tie = (pos: Vec3) => kit.part(head, kit.sphere(0.026, 12, 8), toon(accent), pos);

  switch (style) {
    case 'short':
      cap();
      fringe(3, 0.2);
      break;
    case 'spiky': {
      cap();
      const cone = kit.geo(new THREE.ConeGeometry(0.052, 0.13, 10));
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const tiltOut = 0.85;
        const dir = new THREE.Vector3(Math.sin(a) * Math.sin(tiltOut), Math.cos(tiltOut), Math.cos(a) * Math.sin(tiltOut));
        const p = dir.clone().multiplyScalar(R * 0.98);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        const m = kit.part(head, cone, mat, at(p.x, p.y, p.z));
        m.quaternion.copy(q);
      }
      const top = kit.part(head, cone, mat, at(0, R * 1.02, 0));
      top.scale.setScalar(1.15);
      fringe(3, 0.2);
      break;
    }
    case 'curly': {
      cap(R * 1.05);
      const ball = kit.sphere(0.058, 12, 9);
      for (let ring = 0; ring < 3; ring++) {
        const phi = 0.25 + ring * 0.42;
        const count = 6 + ring * 3;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + ring * 0.4;
          const d = new THREE.Vector3(Math.sin(a) * Math.sin(phi), Math.cos(phi), Math.cos(a) * Math.sin(phi));
          // keep the face clear
          if (d.z > 0.55 && d.y < 0.55) continue;
          const p = d.multiplyScalar(R * 1.06);
          kit.part(head, ball, mat, at(p.x, p.y + 0.01, p.z));
        }
      }
      break;
    }
    case 'quiff':
      cap(R * 1.06, Math.PI * 0.55, -0.5);
      lump(at(0.01, R * 0.78, R * 0.55), 0.095, [1.25, 0.75, 1], [0.7, 0, 0.15]);
      lump(at(-0.06, R * 0.62, R * 0.72), 0.06, [1, 0.6, 0.8], [0.4, 0, 0.3], false);
      break;
    case 'side':
      cap();
      lump(at(-0.02, R * 0.45, R * 0.8), 0.1, [1.55, 0.55, 0.5], [0.35, 0, 0.35], false);
      lump(at(0.13, R * 0.3, R * 0.68), 0.05, [0.7, 1, 0.6], [0.3, 0, -0.2], false);
      break;
    case 'messy': {
      cap();
      fringe(4, 0.24, 0.01);
      const tuft = kit.geo(new THREE.ConeGeometry(0.045, 0.1, 8));
      const spots: [Vec3, Vec3][] = [
        [at(0.06, R * 1.0, -0.02), [0.3, 0, -0.5]],
        [at(-0.08, R * 0.95, 0.02), [0.2, 0, 0.6]],
        [at(0.18, R * 0.55, -0.08), [0, 0, -1.2]],
        [at(-0.18, R * 0.5, -0.1), [0, 0, 1.2]],
        [at(0, R * 0.7, -R * 0.75), [-1.1, 0, 0]],
      ];
      spots.forEach(([p, r]) => kit.part(head, tuft, mat, p, { rot: r }));
      break;
    }
    case 'long':
      cap(R * 1.08, Math.PI * 0.56, -0.32);
      lump(at(0, -R * 0.45, -R * 0.42), R * 1.02, [1.02, 1.2, 0.62]);
      lump(at(R * 0.86, -R * 0.45, R * 0.12), 0.06, [0.75, 2.0, 0.8]);
      lump(at(-R * 0.86, -R * 0.45, R * 0.12), 0.06, [0.75, 2.0, 0.8]);
      fringe(4, 0.26);
      break;
    case 'twintails':
      cap();
      fringe(4, 0.26);
      [-1, 1].forEach((sx) => {
        lump(at(sx * R * 1.08, -R * 0.15, -R * 0.2), 0.085, [0.8, 1.55, 0.8], [0, 0, sx * 0.35]);
        tie(at(sx * R * 0.98, R * 0.22, -R * 0.2));
      });
      break;
    case 'bob':
      cap(R * 1.12, Math.PI * 0.64, -0.22);
      fringe(5, 0.3, 0.01);
      break;
    case 'ponytail':
      cap(R * 1.07, Math.PI * 0.56, -0.36);
      fringe(3, 0.22);
      lump(at(0, R * 0.05, -R * 1.18), 0.09, [0.85, 1.7, 0.8], [-0.35, 0, 0]);
      tie(at(0, R * 0.42, -R * 1.0));
      break;
    case 'bun':
      cap();
      fringe(4, 0.26);
      lump(at(0, R * 1.02, -R * 0.3), 0.09, [1, 0.9, 1]);
      tie(at(0, R * 0.9, -R * 0.12));
      break;
    case 'braids':
      cap(R * 1.07, Math.PI * 0.58, -0.36);
      fringe(4, 0.26);
      [-1, 1].forEach((sx) => {
        for (let i = 0; i < 3; i++) {
          lump(at(sx * R * 0.95, -R * 0.35 - i * 0.065, -0.02 + i * 0.018), 0.042 - i * 0.003, [1, 1.15, 1]);
        }
        tie(at(sx * R * 0.95, -R * 0.35 - 3 * 0.065 + 0.02, 0.035));
      });
      break;
  }
}

function buildHijab(kit: PartKit, head: THREE.Object3D, color: string) {
  const cloth = toon(shade(color, 0.94), { double: true });
  const trim = toon(shade(color, 0.8));
  const C: Vec3 = [0, HEAD_CY, 0];
  const R = HEAD_R * 1.07;
  // Crown cap (full), then the hood with a face opening at the front (+Z is phi = PI/2).
  const crown = kit.geo(new THREE.SphereGeometry(R, 44, 14, 0, Math.PI * 2, 0, Math.PI * 0.34));
  kit.part(head, crown, cloth, C, { rot: [-0.18, 0, 0] });
  const gap = 0.9;
  const hood = kit.geo(
    new THREE.SphereGeometry(R, 44, 24, Math.PI / 2 + gap, Math.PI * 2 - gap * 2, Math.PI * 0.2, Math.PI * 0.62)
  );
  kit.part(head, hood, cloth, C, { rot: [-0.18, 0, 0] });
  // Inner cap band framing the forehead
  const band = kit.geo(new THREE.TorusGeometry(HEAD_R * 0.86, 0.016, 8, 30, Math.PI * 1.1));
  // arc runs over the front and tips UP toward the forehead, framing the face (not across the eyes)
  kit.part(head, band, trim, [0, HEAD_CY + 0.035, 0.05], { rot: [1.25, 0, -Math.PI * 0.05], outline: false });
  // Drape over neck and shoulders, with a soft point on the chest
  const drape = kit.geo(new THREE.CylinderGeometry(HEAD_R * 0.74, HEAD_R * 0.95, 0.18, 36, 1, true));
  kit.part(head, drape, cloth, [0, -0.02, -0.005]);
  const drapeBottom = kit.geo(new THREE.SphereGeometry(HEAD_R * 0.95, 36, 6, 0, Math.PI * 2, Math.PI / 2, 0.22));
  kit.part(head, drapeBottom, cloth, [0, -0.11, -0.005], { scale: [1, 0.6, 1] });
  const point = kit.geo(new THREE.ConeGeometry(0.075, 0.1, 3));
  kit.part(head, point, cloth, [0, -0.15, HEAD_R * 0.86], { rot: [Math.PI, 0, 0], scale: [1.4, 1, 0.35] });
}

/* ------------------------------------------------------------ accessories */
function buildAccessory(kit: PartKit, head: THREE.Object3D, acc: CharacterAccessoryId | undefined, look: ChibiLook) {
  if (!acc || acc === 'none') return;
  const C = HEAD_CY;
  const R = HEAD_R;
  if (acc === 'kacamata') {
    const frame = toon('#1F2937');
    const ring = kit.geo(new THREE.TorusGeometry(0.05, 0.009, 8, 22));
    const lens = kit.geo(new THREE.CircleGeometry(0.046, 20));
    [-1, 1].forEach((sx) => {
      const p: Vec3 = [sx * 0.085, C - 0.035, R * 0.96];
      const r = kit.part(head, ring, frame, p, { outline: false });
      r.rotation.y = sx * 0.38;
      const l = kit.part(head, lens, flat('#BFE9FF', 0.3), [p[0], p[1], p[2] - 0.004], { outline: false });
      l.rotation.y = sx * 0.38;
      l.castShadow = false;
    });
    kit.part(head, kit.capsule(0.007, 0.04), frame, [0, C - 0.03, R * 1.0], { rot: [0, 0, Math.PI / 2], outline: false });
  } else if (acc === 'peci') {
    const black = toon('#16171C');
    const body = kit.geo(new THREE.CylinderGeometry(R * 0.98, R * 1.04, 0.1, 28));
    kit.part(head, body, black, [0, C + R * 0.72, -0.02], { rot: [-0.22, 0, 0] });
    kit.part(head, kit.geo(new THREE.TorusGeometry(R * 1.04, 0.008, 6, 28)), toon('#D4A017'), [0, C + R * 0.5, 0.0], {
      rot: [Math.PI / 2 - 0.22, 0, 0],
      outline: false,
    });
  } else if (acc === 'ikat_kepala') {
    const clothColor = look.bodyStyle === 'putra' ? '#C2410C' : '#7C3AED';
    const cloth = toon(clothColor);
    const band = kit.geo(new THREE.TorusGeometry(R * 1.06, 0.022, 8, 30));
    kit.part(head, band, cloth, [0, C + R * 0.48, -0.01], { rot: [Math.PI / 2 - 0.35, 0, 0] });
    kit.part(head, kit.sphere(0.035, 10, 8), cloth, [0, C + R * 0.2, -R * 1.08]);
    kit.part(head, kit.capsule(0.018, 0.08), cloth, [0.03, C + R * 0.05, -R * 1.1], { rot: [0, 0, -0.4] });
    kit.part(head, kit.capsule(0.018, 0.08), cloth, [-0.03, C + R * 0.05, -R * 1.1], { rot: [0, 0, 0.4] });
  } else if (acc === 'bunga') {
    const flower = node('flower', head, [R * 0.82, C + R * 0.48, R * 0.36]);
    flower.rotation.set(0, 0.9, -0.3);
    const petal = kit.sphere(0.03, 10, 8);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      kit.part(flower, petal, toon('#FFFFFF'), [Math.cos(a) * 0.033, Math.sin(a) * 0.033, 0], { scale: [1, 1, 0.45] });
    }
    kit.part(flower, kit.sphere(0.018, 10, 8), toon('#FACC15'), [0, 0, 0.012], { outline: false });
  } else if (acc === 'pita') {
    const bow = node('bow', head, [0, C + R * 0.95, -R * 0.28]);
    bow.rotation.x = -0.5;
    const red = toon(look.accent);
    kit.part(bow, kit.geo(new THREE.ConeGeometry(0.05, 0.09, 4)), red, [-0.045, 0, 0], { rot: [0, 0, -Math.PI / 2], scale: [1, 1, 0.5] });
    kit.part(bow, kit.geo(new THREE.ConeGeometry(0.05, 0.09, 4)), red, [0.045, 0, 0], { rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.5] });
    kit.part(bow, kit.sphere(0.022, 10, 8), red, [0, 0, 0]);
  }
}

/* ------------------------------------------------------------------- face */
function buildFace(kit: PartKit, head: THREE.Object3D, look: ChibiLook) {
  // Boys: smaller, less tall eyes, thick straight brows, no pink blush, wider grin.
  const boy = look.bodyStyle === 'putra';
  const eyeMat = flat('#2A1E1B');
  const white = flat('#FFFFFF');
  // Blink clips key the eye node's scale (0.82, 1.18, 0.5), so boys' smaller eyes are baked into the geometry.
  const eyeGeo = boy ? kit.geo(new THREE.SphereGeometry(0.043, 18, 14).scale(0.95, 0.83, 1)) : kit.sphere(0.043, 18, 14);
  const irisGeo = kit.sphere(0.021, 14, 10);
  const irisMat = flat('#8A4B2A');
  const glint = kit.sphere(0.012, 8, 6);
  const glintS = kit.sphere(0.006, 6, 4);
  const lidGeo = kit.geo(new THREE.TorusGeometry(0.03, 0.007, 6, 12, Math.PI));
  [
    ['EyeL', 'LidL', 1],
    ['EyeR', 'LidR', -1],
  ].forEach(([eyeName, lidName, sx]) => {
    const x = (sx as number) * 0.083;
    const y = HEAD_CY - 0.035;
    const z = Math.sqrt(HEAD_R * HEAD_R - x * x - (y - HEAD_CY) ** 2) - 0.012;
    const eye = kit.part(head, eyeGeo, eyeMat, [x, y, z], { scale: [0.82, 1.18, 0.5], outline: false, name: eyeName as string });
    eye.rotation.y = (sx as number) * 0.4;
    eye.castShadow = false;
    const iris = kit.part(eye, irisGeo, irisMat, [0, -0.015, 0.025], { outline: false });
    iris.castShadow = false;
    const g1 = kit.part(eye, glint, white, [0.013 * (sx as number), 0.016, 0.04], { outline: false });
    g1.castShadow = false;
    if (!boy) {
      const g2 = kit.part(eye, glintS, white, [-0.013 * (sx as number), -0.018, 0.042], { outline: false });
      g2.castShadow = false;
    }
    // Closed-eye arc, shown only while the procedural blink scales it up (0.025 * 40 = 1)
    const lid = kit.part(head, lidGeo, eyeMat, [x, y - 0.006, z + 0.016], { outline: false, name: lidName as string });
    lid.rotation.set(0, (sx as number) * 0.4, Math.PI);
    lid.scale.setScalar(0.025);
    lid.castShadow = false;
  });
  // Brows
  const browGeo = boy ? kit.capsule(0.0115, 0.044) : kit.capsule(0.007, 0.034);
  [-1, 1].forEach((sx) => {
    const b = kit.part(head, browGeo, flat(shade(look.hairStyle && look.bodyStyle !== 'hijab' ? look.hair : '#3A2418', boy ? 0.6 : 0.8)), [sx * 0.083, HEAD_CY + (boy ? 0.03 : 0.035), HEAD_R * 0.93], {
      rot: [0, sx * 0.4, Math.PI / 2 + sx * (boy ? -0.08 : 0.12)],
      outline: false,
    });
    b.castShadow = false;
  });
  // Blush
  const blushGeo = kit.sphere(0.03, 12, 8);
  (boy ? [] : [-1, 1]).forEach((sx) => {
    const b = kit.part(head, blushGeo, flat('#FF7F98', 0.55), [sx * 0.125, HEAD_CY - 0.075, HEAD_R * 0.8], {
      rot: [0, sx * 0.62, 0],
      scale: [1.2, 0.7, 0.25],
      outline: false,
    });
    b.castShadow = false;
  });
  // Nose + mouth
  const nose = kit.part(head, kit.sphere(0.012, 8, 6), toon(shade(look.skin, 0.9)), [0, HEAD_CY - 0.07, HEAD_R * 0.99], { outline: false });
  nose.castShadow = false;
  const mouthPivot = node('Mouth', head, [0, HEAD_CY - 0.105, HEAD_R * 0.955]);
  mouthPivot.rotation.x = -0.25;
  const mouth = kit.part(mouthPivot, kit.geo(new THREE.TorusGeometry(0.019, 0.0055, 6, 14, Math.PI)), flat('#6B2A2A'), [0, 0.008, 0], {
    rot: [0, 0, Math.PI],
    scale: boy ? [1.35, 0.8, 1] : [1, 1, 1],
    outline: false,
  });
  mouth.castShadow = false;
}

/* ------------------------------------------------------------------- body */
/** Chunky sneaker (white upper, thick sole, accent swoosh + heel, laces). */
function buildSchoolShoe(kit: PartKit, foot: THREE.Object3D, sx: number) {
  // black school shoes (sepatu hitam) with a slim dark sole
  const leather = toon('#16161B', { rough: 0.35 });
  const sole = toon('#2E2F36');
  const lace = toon('#3A3B44');
  kit.part(foot, kit.sphere(0.068, 22, 12), sole, [0, -0.048, 0.035], { scale: [0.96, 0.24, 1.58] });
  kit.part(foot, kit.sphere(0.062, 22, 14), leather, [0, -0.02, 0.035], { scale: [0.88, 0.62, 1.42] });
  kit.part(foot, kit.sphere(0.04, 16, 10), leather, [0, -0.03, 0.105], { scale: [1.22, 0.7, 1], outline: false });
  // shine on the toe
  kit.part(foot, kit.sphere(0.012, 8, 6), toon('#5A5C68', { rough: 0.2 }), [sx * 0.012, -0.006, 0.118], { scale: [1.4, 0.6, 1], outline: false });
  // opening + laces
  kit.part(foot, kit.geo(new THREE.TorusGeometry(0.041, 0.009, 8, 18)), leather, [0, 0.01, -0.008], {
    rot: [Math.PI / 2 + 0.15, 0, 0],
    outline: false,
  });
  for (let i = 0; i < 3; i++) {
    kit.part(foot, kit.capsule(0.0045, 0.03), lace, [0, 0.008 - i * 0.012, 0.045 + i * 0.02], {
      rot: [0.5, 0, Math.PI / 2],
      outline: false,
    });
  }
}

/** Open-front shell between thetaGap..2PI-thetaGap (theta 0 faces +Z). */
function openShell(kit: PartKit, rTop: number, rBot: number, h: number, gap: number) {
  return kit.geo(new THREE.CylinderGeometry(rTop, rBot, h, 40, 3, true, gap, Math.PI * 2 - gap * 2));
}

export function buildChibiStudent(look: ChibiLook): ChibiBuild {
  const kit = new PartKit();
  const isSD = look.tier === 'SD';
  const isHijab = look.bodyStyle === 'hijab';
  const isPutra = look.bodyStyle === 'putra';

  const skin = toon(look.skin, { rough: 0.62 });
  // Real Indonesian school uniform: white shirt tucked in, merah (SD) or biru dongker (SMP) bottoms + tie
  const shirt = toon('#F8F9FC');
  const shirtShade = toon('#D9DEE7');
  const bottomHex = isSD ? '#C4142F' : '#1F2B5B';
  const bottom = toon(bottomHex);
  const bottomFold = toon(shade(bottomHex, 0.78));
  const tieMat = toon(isSD ? '#B3122B' : '#1A2550');
  const sock = toon('#FFFFFF');
  const longSleeve = isHijab; // muslimah uniform: long sleeves, long skirt, white jilbab

  const scene = new THREE.Group();
  scene.name = 'ChibiStudent';

  /* Hips */
  const hips = node('Hips', scene, [0, HIP_Y, 0]);
  socket(hips, 'Hips_socket', [0, 0.03, 0], 1.24);
  kit.part(hips, kit.sphere(0.124, 24, 16), bottom, [0, 0.0, 0], { scale: [1.08, 0.74, 0.86] });

  if (!isPutra) {
    // SD: pleated skirt to the knee · SMP: below the knee · hijab: ankle length
    const h = isHijab ? 0.55 : isSD ? 0.29 : 0.38;
    const rBot = isHijab ? 0.2 : isSD ? 0.19 : 0.175;
    const skirtY = 0.035 - h / 2;
    const skirt = kit.geo(new THREE.CylinderGeometry(0.128, rBot, h, 36, 2, true));
    kit.part(hips, skirt, toon(bottomHex, { double: true }), [0, skirtY, 0], { scale: [1.06, 1, 0.92] });
    // rok lipit: pleats running down the skirt
    const pleats = isSD ? 16 : 10;
    const pleat = kit.capsule(0.006, h * 0.82);
    for (let i = 0; i < pleats; i++) {
      const a = (i / pleats) * Math.PI * 2;
      const rr = (0.128 + rBot) / 2 + 0.003;
      const slope = Math.atan2(rBot - 0.128, h);
      const p = kit.part(hips, pleat, bottomFold, [Math.sin(a) * rr * 1.06, skirtY, Math.cos(a) * rr * 0.92], { outline: false });
      p.rotation.set(-Math.cos(a) * slope, 0, Math.sin(a) * slope);
      p.castShadow = false;
    }
    // hem band
    kit.part(hips, kit.geo(new THREE.TorusGeometry(rBot, 0.007, 6, 40)), bottomFold, [0, skirtY - h / 2 + 0.006, 0], {
      rot: [Math.PI / 2, 0, 0],
      scale: [1.06, 0.92, 1],
      outline: false,
    });
  }

  /* Legs */
  const shorts = isPutra && isSD; // SD boys: celana pendek merah, just above the knee
  const trousers = isPutra && !isSD; // SMP boys: celana panjang biru dongker
  ([['L', 1], ['R', -1]] as const).forEach(([side, sx]) => {
    const thigh = node(`Thigh${side}`, hips, [sx * 0.07, -0.01, 0]);
    if (isPutra) {
      // plain tailored leg with a front crease and a side seam
      kit.part(thigh, kit.capsule(0.066, 0.14), bottom, [0, -0.11, 0]);
      kit.part(thigh, kit.capsule(0.004, 0.13), bottomFold, [0, -0.11, 0.064], { outline: false });
      kit.part(thigh, kit.capsule(0.003, 0.12), bottomFold, [sx * 0.064, -0.11, 0], { outline: false });
      if (shorts) {
        kit.part(thigh, kit.geo(new THREE.TorusGeometry(0.064, 0.008, 8, 24)), bottomFold, [0, -0.205, 0], {
          rot: [Math.PI / 2, 0, 0],
          outline: false,
        });
        kit.part(thigh, kit.capsule(0.048, 0.07), skin, [0, -0.215, 0], { outline: false });
      }
    } else {
      kit.part(thigh, kit.capsule(0.056, 0.15), isHijab ? bottom : skin, [0, -0.125, 0]);
    }
    const shin = node(`Shin${side}`, thigh, [0, -THIGH, 0]);
    if (trousers) {
      kit.part(shin, kit.geo(new THREE.CylinderGeometry(0.062, 0.06, 0.2, 24)), bottom, [0, -0.1, 0]);
      kit.part(shin, kit.sphere(0.063, 18, 10), bottom, [0, 0.0, 0], { scale: [1, 0.6, 1], outline: false });
      kit.part(shin, kit.capsule(0.004, 0.17), bottomFold, [0, -0.1, 0.061], { outline: false });
      kit.part(shin, kit.geo(new THREE.TorusGeometry(0.06, 0.007, 6, 24)), bottomFold, [0, -0.198, 0], {
        rot: [Math.PI / 2, 0, 0],
        outline: false,
      });
    } else {
      kit.part(shin, kit.capsule(0.046, 0.17), isHijab ? bottom : skin, [0, -0.11, 0]);
      // white school socks
      if (!isHijab) {
        const sockLen = isPutra ? 0.06 : 0.09;
        kit.part(shin, kit.capsule(0.049, sockLen), sock, [0, -0.2 + sockLen / 2, 0], { outline: false });
        kit.part(shin, kit.geo(new THREE.TorusGeometry(0.048, 0.006, 6, 20)), shirtShade, [0, -0.2 + sockLen + 0.03, 0], {
          rot: [Math.PI / 2, 0, 0],
          outline: false,
        });
      }
    }
    const foot = node(`Foot${side}`, shin, [0, -SHIN, 0]);
    buildSchoolShoe(kit, foot, sx);
  });

  /* Spine / torso: white school shirt, tucked in */
  const spine = node('Spine', hips, [0, SPINE_Y, 0]);
  socket(spine, 'Spine_socket', [0, 0.05, -0.01], 1.25);
  const TS: Vec3 = [1.1, 1, 0.78]; // torso cross-section scale
  kit.part(spine, kit.capsule(0.13, 0.2), shirt, [0, 0.21, 0], { scale: TS });
  // shoulder yoke seam across the back
  kit.part(spine, kit.capsule(0.004, 0.2), shirtShade, [0, 0.36, -0.096], { rot: [0, 0, Math.PI / 2], outline: false });
  // black belt with a silver buckle (hidden under the jilbab uniform's long shirt)
  if (!isHijab) {
    kit.part(spine, kit.capsule(0.133, 0.008), toon('#18181C'), [0, 0.035, 0], { scale: [TS[0], 1, TS[2] + 0.01], outline: false });
    kit.part(spine, kit.geo(new THREE.BoxGeometry(0.036, 0.026, 0.012)), toon('#C9CED6', { rough: 0.35 }), [0, 0.035, 0.105], {
      outline: false,
    });
  } else {
    // long shirt worn over the skirt
    kit.part(spine, kit.geo(new THREE.CylinderGeometry(0.135, 0.15, 0.12, 30, 1, true)), toon('#F8F9FC', { double: true }), [0, 0.0, 0], {
      scale: TS,
    });
  }
  // front placket + buttons
  kit.part(spine, kit.capsule(0.006, 0.26), shirtShade, [0, 0.2, 0.101], { outline: false });
  for (let i = 0; i < 4; i++) {
    kit.part(spine, kit.sphere(0.0065, 6, 4), toon('#EEF1F6'), [0, 0.09 + i * 0.075, 0.106], { outline: false });
  }
  // left chest pocket with the school badge (SD: Tut Wuri Handayani, SMP: OSIS)
  const pocket = kit.part(spine, kit.geo(new THREE.BoxGeometry(0.07, 0.075, 0.006)), shirt, [0.062, 0.245, 0.094], {
    outline: false,
  });
  pocket.rotation.y = 0.42;
  kit.part(pocket, kit.geo(new THREE.BoxGeometry(0.072, 0.004, 0.007)), shirtShade, [0, 0.036, 0.001], { outline: false });
  const badgeOuter = toon(isSD ? '#2257B5' : '#F2B705');
  const badgeInner = toon(isSD ? '#F5C518' : '#7A3E12');
  const badge = kit.part(pocket, kit.geo(new THREE.CircleGeometry(0.019, 5)), badgeOuter, [0, 0.002, 0.0045], { outline: false });
  badge.rotation.z = Math.PI / 2;
  kit.part(pocket, kit.geo(new THREE.CircleGeometry(0.009, 14)), badgeInner, [0, 0.002, 0.005], { outline: false });
  // name tag on the right chest
  const tag = kit.part(spine, kit.geo(new THREE.BoxGeometry(0.062, 0.017, 0.005)), toon('#1C1D24'), [-0.062, 0.29, 0.094], {
    outline: false,
  });
  tag.rotation.y = -0.42;
  kit.part(tag, kit.geo(new THREE.BoxGeometry(0.044, 0.004, 0.002)), toon('#FFFFFF'), [0, 0, 0.003], { outline: false });

  if (!isHijab) {
    // collar band, pointed collar flaps and the short school tie
    kit.part(spine, kit.geo(new THREE.TorusGeometry(0.056, 0.013, 8, 26)), shirt, [0, 0.415, 0.004], {
      rot: [Math.PI / 2 - 0.2, 0, 0],
      scale: [1.1, 1, 1],
    });
    const flap = kit.geo(new THREE.ConeGeometry(0.038, 0.06, 3));
    [-1, 1].forEach((sx) => {
      kit.part(spine, flap, shirt, [sx * 0.04, 0.405, 0.075], { rot: [0.9, 0, sx * 2.6], scale: [1, 1, 0.35] });
    });
    kit.part(spine, kit.sphere(0.018, 10, 8), tieMat, [0, 0.4, 0.106], { scale: [1.1, 0.9, 0.6] });
    const tieLen = isSD ? 0.12 : 0.14;
    kit.part(spine, kit.geo(new THREE.ConeGeometry(0.025, tieLen, 4)), tieMat, [0, 0.39 - tieLen / 2 - 0.01, 0.114], {
      rot: [Math.PI + 0.1, Math.PI / 4, 0],
      scale: [1, 1, 0.4],
    });
    kit.part(spine, kit.geo(new THREE.ConeGeometry(0.025, 0.026, 4)), tieMat, [0, 0.38 - tieLen - 0.012, 0.12], {
      rot: [0.1, Math.PI / 4, 0],
      scale: [1, 1, 0.4],
      outline: false,
    });
  }

  /* Arms: short white sleeves (long sleeves for the hijab uniform) */
  ([['L', 1], ['R', -1]] as const).forEach(([side, sx]) => {
    const upper = node(`UpperArm${side}`, spine, [sx * 0.152, SHOULDER_Y, 0]);
    // Equipment sleeves expect +Y running down the arm
    socket(upper, `UpperArm${side}_socket`, [0, 0, 0], 1.1, Math.PI);
    kit.part(upper, kit.sphere(0.062, 18, 12), shirt, [sx * 0.004, -0.008, 0]);
    if (longSleeve) {
      kit.part(upper, kit.capsule(0.054, 0.12), shirt, [0, -0.09, 0]);
    } else {
      // loose short sleeve ending above the elbow, bare arm below
      kit.part(upper, kit.geo(new THREE.CylinderGeometry(0.058, 0.062, 0.1, 20)), shirt, [0, -0.06, 0]);
      kit.part(upper, kit.geo(new THREE.TorusGeometry(0.06, 0.006, 6, 20)), shirtShade, [0, -0.108, 0], {
        rot: [Math.PI / 2, 0, 0],
        outline: false,
      });
      kit.part(upper, kit.capsule(0.043, 0.1), skin, [0, -0.13, 0]);
    }
    // school-name patch (badge lokasi) on the right sleeve
    if (sx === -1) {
      const patch = kit.part(upper, kit.geo(new THREE.BoxGeometry(0.006, 0.026, 0.05)), toon('#1C1D24'), [-0.061, -0.05, 0], {
        outline: false,
      });
      kit.part(patch, kit.geo(new THREE.BoxGeometry(0.002, 0.005, 0.036)), toon(isSD ? '#F5C518' : '#FFFFFF'), [-0.003, 0, 0], {
        outline: false,
      });
    }
    const fore = node(`Forearm${side}`, upper, [0, -0.19, 0]);
    socket(fore, `Forearm${side}_socket`, [0, 0, 0], 1.1, Math.PI);
    if (longSleeve) {
      kit.part(fore, kit.geo(new THREE.CylinderGeometry(0.05, 0.046, 0.14, 20)), shirt, [0, -0.07, 0]);
      kit.part(fore, kit.sphere(0.05, 16, 8), shirt, [0, 0.0, 0], { scale: [1, 0.6, 1], outline: false });
      kit.part(fore, kit.geo(new THREE.CylinderGeometry(0.046, 0.044, 0.026, 18)), shirtShade, [0, -0.145, 0]);
    } else {
      kit.part(fore, kit.capsule(0.04, 0.13), skin, [0, -0.075, 0]);
    }
    const hand = node(`Hand${side}`, fore, [0, -0.19, 0]);
    socket(hand, `Hand${side}_socket`, [0, 0, 0.01], 1.15, Math.PI);
    kit.part(hand, kit.sphere(0.042, 16, 12), skin, [0, -0.006, 0.004], { scale: [0.82, 1.08, 0.66] });
    // thumb
    kit.part(hand, kit.capsule(0.012, 0.022), skin, [-sx * 0.0, -0.004, 0.03], { rot: [0.5, 0, sx * 0.4], outline: false });
  });

  /* Head */
  const head = node('Head', spine, [0, NECK_Y, 0]);
  kit.part(head, kit.capsule(0.042, 0.06), skin, [0, -0.01, 0], { outline: false });
  const shape = node('HeadShape', head, [0, HEAD_LIFT, 0]);
  shape.scale.setScalar(HEAD_K);
  // Shared equipment was authored for a smaller head; this lifts and widens it to fit the head + hair
  socket(shape, 'Head_socket', [0, 0.012, 0.0], 1.26);
  // slightly egg-shaped head with a narrower chin
  kit.part(shape, kit.sphere(HEAD_R, 48, 36), skin, [0, HEAD_CY, 0], { scale: [1.0, 1.0, 0.98] });
  if (!isHijab) {
    const ear = kit.sphere(0.036, 12, 8);
    [-1, 1].forEach((sx) => kit.part(shape, ear, skin, [sx * HEAD_R * 0.99, HEAD_CY - 0.03, 0.0], { scale: [0.55, 1, 0.8] }));
  }
  buildFace(kit, shape, look);
  if (isHijab) buildHijab(kit, shape, '#F6F7FA'); // jilbab putih seragam sekolah
  else buildHair(kit, shape, look.hairStyle, look.hair, look.accent);
  buildAccessory(kit, shape, look.accessory, look);

  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.frustumCulled = false;
  });

  return { scene, animations: getChibiClips(), geometries: kit.geometries, height: CHIBI_HEIGHT };
}

/* ------------------------------------------------------------- animations */
const BONES = [
  'Hips',
  'Spine',
  'Head',
  'UpperArmL',
  'ForearmL',
  'UpperArmR',
  'ForearmR',
  'ThighL',
  'ShinL',
  'ThighR',
  'ShinR',
] as const;
type Bone = (typeof BONES)[number];

interface Pose {
  rot: Partial<Record<Bone, Vec3>>;
  hips?: Vec3; // offset from rest
  eye?: Vec3; // eye scale multiplier
  mouth?: Vec3; // mouth scale
}

const REST: Pose = {
  rot: {
    UpperArmL: [0, 0, 0.12],
    UpperArmR: [0, 0, -0.12],
    ForearmL: [-0.12, 0, 0],
    ForearmR: [-0.12, 0, 0],
  },
};

function withRest(p: Pose): Pose {
  return { ...p, rot: { ...REST.rot, ...p.rot } };
}

const ease = (x: number) => x * x * (3 - 2 * x);

/** Blends key poses (each key time in seconds) with smoothstep easing. */
function keyed(keys: [number, Pose][]) {
  const full = keys.map(([t, p]) => [t, withRest(p)] as [number, Pose]);
  return (t: number): Pose => {
    let i = 0;
    while (i < full.length - 2 && t > full[i + 1][0]) i++;
    const [t0, a] = full[i];
    const [t1, b] = full[Math.min(i + 1, full.length - 1)];
    const u = t1 > t0 ? ease(THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1)) : 0;
    const lerp3 = (x: Vec3 | undefined, y: Vec3 | undefined, d: Vec3): Vec3 => {
      const xa = x ?? d;
      const ya = y ?? d;
      return [xa[0] + (ya[0] - xa[0]) * u, xa[1] + (ya[1] - xa[1]) * u, xa[2] + (ya[2] - xa[2]) * u];
    };
    const rot: Partial<Record<Bone, Vec3>> = {};
    BONES.forEach((bn) => (rot[bn] = lerp3(a.rot[bn], b.rot[bn], [0, 0, 0])));
    return {
      rot,
      hips: lerp3(a.hips, b.hips, [0, 0, 0]),
      eye: lerp3(a.eye, b.eye, [1, 1, 1]),
      mouth: lerp3(a.mouth, b.mouth, [1, 1, 1]),
    };
  };
}

function blink(t: number, at: number[]): number {
  for (const b of at) {
    const d = Math.abs(t - b);
    if (d < 0.07) return 0.12 + (d / 0.07) * 0.88;
  }
  return 1;
}

const TAU = Math.PI * 2;

const POSES: Record<StudentAnimId | 'attack', { dur: number; f: (t: number) => Pose }> = {
  idle: {
    dur: 4.8,
    f: (t) => {
      const s = Math.sin((t / 2.4) * TAU);
      const sway = Math.sin((t / 4.8) * TAU);
      const e = blink(t, [1.5, 4.1]);
      return withRest({
        rot: {
          Spine: [0.02 * s, 0.04 * sway, 0],
          Head: [0.03 * s, -0.05 * sway, 0.04 * sway],
          UpperArmL: [0.03 * sway, 0, 0.12 + 0.025 * s],
          UpperArmR: [-0.03 * sway, 0, -0.12 - 0.025 * s],
          ForearmL: [-0.15, 0, 0],
          ForearmR: [-0.15, 0, 0],
        },
        hips: [0, 0.003 * s, 0],
        eye: [1, e, 1],
      });
    },
  },
  walk: {
    dur: 0.8,
    f: (t) => {
      const p = (t / 0.8) * TAU;
      const s = Math.sin(p);
      const c = Math.cos(p);
      return {
        rot: {
          Hips: [0, 0.09 * s, 0],
          Spine: [0.05, -0.12 * s, 0],
          Head: [-0.03, 0.04 * s, 0],
          ThighL: [-0.55 * s, 0, 0],
          ThighR: [0.55 * s, 0, 0],
          ShinL: [0.65 * Math.max(0, c), 0, 0],
          ShinR: [0.65 * Math.max(0, -c), 0, 0],
          UpperArmL: [0.55 * s, 0, 0.14],
          UpperArmR: [-0.55 * s, 0, -0.14],
          ForearmL: [-0.3 - 0.15 * Math.max(0, -s), 0, 0],
          ForearmR: [-0.3 - 0.15 * Math.max(0, s), 0, 0],
        },
        hips: [0, 0.012 * Math.cos(2 * p), 0],
      };
    },
  },
  run: {
    dur: 0.5,
    f: (t) => {
      const p = (t / 0.5) * TAU;
      const s = Math.sin(p);
      const c = Math.cos(p);
      return {
        rot: {
          Hips: [0, 0.12 * s, 0],
          Spine: [0.2, -0.18 * s, 0],
          Head: [-0.12, 0.06 * s, 0],
          ThighL: [-0.95 * s, 0, 0],
          ThighR: [0.95 * s, 0, 0],
          ShinL: [0.25 + 1.0 * Math.max(0, c), 0, 0],
          ShinR: [0.25 + 1.0 * Math.max(0, -c), 0, 0],
          UpperArmL: [0.95 * s, 0, 0.18],
          UpperArmR: [-0.95 * s, 0, -0.18],
          ForearmL: [-1.15, 0, 0],
          ForearmR: [-1.15, 0, 0],
        },
        hips: [0, 0.022 + 0.025 * Math.cos(2 * p), 0],
      };
    },
  },
  jump: {
    dur: 0.9,
    f: keyed([
      [0, { rot: {} }],
      [0.18, { rot: { Spine: [0.3, 0, 0], ThighL: [-0.7, 0, 0], ThighR: [-0.7, 0, 0], ShinL: [1.1, 0, 0], ShinR: [1.1, 0, 0], UpperArmL: [0.7, 0, 0.2], UpperArmR: [0.7, 0, -0.2] }, hips: [0, -0.045, 0] }],
      [0.42, { rot: { Spine: [-0.1, 0, 0], ThighL: [-0.5, 0, 0], ThighR: [-0.2, 0, 0], ShinL: [0.8, 0, 0], ShinR: [0.4, 0, 0], UpperArmL: [-2.6, 0, 0.35], UpperArmR: [-2.6, 0, -0.35] }, hips: [0, 0.2, 0], eye: [1.1, 1.1, 1], mouth: [1.2, 1.3, 1] }],
      [0.68, { rot: { Spine: [0.25, 0, 0], ThighL: [-0.6, 0, 0], ThighR: [-0.6, 0, 0], ShinL: [0.9, 0, 0], ShinR: [0.9, 0, 0], UpperArmL: [-0.3, 0, 0.5], UpperArmR: [-0.3, 0, -0.5] }, hips: [0, -0.035, 0] }],
      [0.9, { rot: {} }],
    ]),
  },
  interact: {
    dur: 0.8,
    f: keyed([
      [0, { rot: {} }],
      [0.25, { rot: { Spine: [0.12, -0.18, 0], Head: [0.1, -0.1, 0], UpperArmR: [-1.45, 0, -0.1], ForearmR: [-0.35, 0, 0] } }],
      [0.5, { rot: { Spine: [0.15, -0.18, 0], Head: [0.1, -0.1, 0], UpperArmR: [-1.35, 0, -0.1], ForearmR: [-0.05, 0, 0] } }],
      [0.8, { rot: {} }],
    ]),
  },
  collect: {
    dur: 0.95,
    f: keyed([
      [0, { rot: {} }],
      [0.3, { rot: { Spine: [0.5, 0, 0], Head: [0.1, 0, 0], ThighL: [-0.8, 0, 0], ThighR: [-0.8, 0, 0], ShinL: [1.2, 0, 0], ShinR: [1.2, 0, 0], UpperArmL: [-0.9, 0, 0.1], UpperArmR: [-0.9, 0, -0.1], ForearmL: [-0.4, 0, 0], ForearmR: [-0.4, 0, 0] }, hips: [0, -0.05, 0] }],
      [0.6, { rot: { Spine: [-0.1, 0, 0], UpperArmL: [-2.7, 0, 0.25], UpperArmR: [-2.7, 0, -0.25], ForearmL: [-0.2, 0, 0], ForearmR: [-0.2, 0, 0] }, hips: [0, 0.03, 0], eye: [1, 0.55, 1], mouth: [1.3, 1.3, 1] }],
      [0.95, { rot: {} }],
    ]),
  },
  climb: {
    dur: 0.8,
    f: (t) => {
      const p = (t / 0.8) * TAU;
      const s = Math.sin(p);
      return withRest({
        rot: {
          Spine: [0.15, 0, 0],
          Head: [-0.25, 0, 0],
          UpperArmL: [-2.4 - 0.45 * s, 0, 0.2],
          UpperArmR: [-2.4 + 0.45 * s, 0, -0.2],
          ForearmL: [-0.5 + 0.3 * s, 0, 0],
          ForearmR: [-0.5 - 0.3 * s, 0, 0],
          ThighL: [-0.7 + 0.5 * s, 0, 0],
          ThighR: [-0.7 - 0.5 * s, 0, 0],
          ShinL: [1.0, 0, 0],
          ShinR: [1.0, 0, 0],
        },
        hips: [0, 0.01 * Math.cos(2 * p), 0],
      });
    },
  },
  celebrate: {
    dur: 1.0,
    f: (t) => {
      const p = (t / 1.0) * TAU;
      const hop = Math.abs(Math.sin(p));
      const wave = Math.sin(2 * p);
      return {
        rot: {
          Spine: [-0.08, 0, 0.06 * Math.sin(p)],
          Head: [-0.12, 0, 0.14 * Math.sin(p)],
          UpperArmL: [-2.75, 0, 0.42 + 0.25 * wave],
          UpperArmR: [-2.75, 0, -0.42 + 0.25 * wave],
          ForearmL: [-0.25, 0, 0],
          ForearmR: [-0.25, 0, 0],
          ThighL: [-0.25 * hop, 0, 0],
          ThighR: [-0.25 * hop, 0, 0],
          ShinL: [0.45 * hop, 0, 0],
          ShinR: [0.45 * hop, 0, 0],
        },
        hips: [0, 0.06 * hop, 0],
        eye: [1, 0.5, 1],
        mouth: [1.4, 1.6, 1],
      };
    },
  },
  hurt: {
    dur: 0.6,
    f: keyed([
      [0, { rot: {} }],
      [0.1, { rot: { Spine: [-0.38, 0, 0.1], Head: [-0.3, 0, -0.15], UpperArmL: [0.6, 0, 0.6], UpperArmR: [0.6, 0, -0.6], ForearmL: [-0.5, 0, 0], ForearmR: [-0.5, 0, 0], ThighL: [-0.3, 0, 0], ShinL: [0.4, 0, 0] }, hips: [0, -0.01, -0.04], eye: [1.1, 0.25, 1], mouth: [1.1, -0.9, 1] }],
      [0.35, { rot: { Spine: [-0.15, 0, 0.05], Head: [-0.1, 0, -0.05] }, eye: [1, 0.6, 1], mouth: [1, -0.8, 1] }],
      [0.6, { rot: {} }],
    ]),
  },
  face_happy: {
    dur: 1.2,
    f: (t) => {
      const p = (t / 1.2) * TAU;
      return withRest({
        rot: { Head: [-0.05, 0, 0.18 * Math.sin(p)], Spine: [-0.04, 0, 0.04 * Math.sin(p)], UpperArmL: [-0.2, 0, 0.3], UpperArmR: [-0.2, 0, -0.3] },
        hips: [0, 0.025 * Math.abs(Math.sin(p)), 0],
        eye: [1.05, 0.45, 1],
        mouth: [1.35, 1.5, 1],
      });
    },
  },
  face_surprised: {
    dur: 1.0,
    f: keyed([
      [0, { rot: {} }],
      [0.15, { rot: { Spine: [-0.2, 0, 0], Head: [-0.15, 0, 0], UpperArmL: [-0.5, 0, 0.75], UpperArmR: [-0.5, 0, -0.75], ForearmL: [-0.9, 0, 0], ForearmR: [-0.9, 0, 0] }, hips: [0, 0.03, 0], eye: [1.25, 1.3, 1], mouth: [0.7, 1.9, 1] }],
      [0.75, { rot: { Spine: [-0.1, 0, 0], UpperArmL: [-0.3, 0, 0.5], UpperArmR: [-0.3, 0, -0.5], ForearmL: [-0.6, 0, 0], ForearmR: [-0.6, 0, 0] }, eye: [1.2, 1.2, 1], mouth: [0.7, 1.7, 1] }],
      [1.0, { rot: {} }],
    ]),
  },
  face_sad: {
    dur: 1.4,
    f: keyed([
      [0, { rot: {} }],
      [0.35, { rot: { Spine: [0.2, 0, 0], Head: [0.38, 0, 0.08], UpperArmL: [0, 0, 0.04], UpperArmR: [0, 0, -0.04], ForearmL: [-0.05, 0, 0], ForearmR: [-0.05, 0, 0] }, hips: [0, -0.01, 0], eye: [1, 0.7, 1], mouth: [1, -1, 1] }],
      [1.1, { rot: { Spine: [0.2, 0, 0], Head: [0.36, 0, 0.05], UpperArmL: [0, 0, 0.04], UpperArmR: [0, 0, -0.04] }, hips: [0, -0.01, 0], eye: [1, 0.7, 1], mouth: [1, -1, 1] }],
      [1.4, { rot: {} }],
    ]),
  },
  talk: {
    dur: 1.6,
    f: (t) => {
      const p = (t / 1.6) * TAU;
      const e = blink(t, [1.1]);
      return withRest({
        rot: {
          Head: [0.06 * Math.sin(2 * p), 0.08 * Math.sin(p), 0.05 * Math.sin(p)],
          Spine: [0.02, 0.06 * Math.sin(p), 0],
          UpperArmR: [-0.55 - 0.25 * Math.sin(p), 0, -0.25],
          ForearmR: [-0.95 - 0.2 * Math.sin(2 * p), 0, 0],
        },
        eye: [1, e, 1],
        mouth: [1, 0.5 + 0.9 * Math.abs(Math.sin(3 * p)), 1],
      });
    },
  },
  attack: {
    dur: 0.65,
    f: keyed([
      [0, { rot: {} }],
      [0.18, { rot: { Spine: [-0.08, 0.4, 0], Head: [0, -0.25, 0], UpperArmR: [-2.7, 0, -0.45], ForearmR: [-0.7, 0, 0], UpperArmL: [-0.4, 0, 0.5], ThighL: [-0.35, 0, 0], ThighR: [0.25, 0, 0], ShinL: [0.3, 0, 0] }, hips: [0, -0.01, -0.02], eye: [1.1, 0.8, 1] }],
      [0.32, { rot: { Spine: [0.28, -0.45, 0], Head: [0.05, 0.25, 0], UpperArmR: [-0.85, 0, -0.1], ForearmR: [-0.1, 0, 0], UpperArmL: [0.3, 0, 0.4], ThighL: [-0.6, 0, 0], ThighR: [0.4, 0, 0], ShinL: [0.35, 0, 0], ShinR: [0.3, 0, 0] }, hips: [0, -0.02, 0.06], eye: [1.1, 0.7, 1], mouth: [1.1, 1.5, 1] }],
      [0.45, { rot: { Spine: [0.22, -0.35, 0], UpperArmR: [-0.75, 0, -0.1], ThighL: [-0.5, 0, 0], ThighR: [0.3, 0, 0], ShinL: [0.3, 0, 0] }, hips: [0, -0.015, 0.05] }],
      [0.65, { rot: {} }],
    ]),
  },
};

let clipCache: THREE.AnimationClip[] | null = null;
const FPS = 30;
const eTmp = new THREE.Euler();
const qTmp = new THREE.Quaternion();

/** Bakes every pose function into shared AnimationClips (bound by node name). */
export function getChibiClips(): THREE.AnimationClip[] {
  if (clipCache) return clipCache;
  const clips: THREE.AnimationClip[] = [];
  (Object.keys(POSES) as (keyof typeof POSES)[]).forEach((name) => {
    const { dur, f } = POSES[name];
    const frames = Math.max(2, Math.round(dur * FPS) + 1);
    const times: number[] = [];
    const quats: Record<Bone, number[]> = Object.fromEntries(BONES.map((b) => [b, [] as number[]])) as Record<Bone, number[]>;
    const hipPos: number[] = [];
    const eyeScale: number[] = [];
    const lidScale: number[] = [];
    const mouthScale: number[] = [];
    for (let i = 0; i < frames; i++) {
      const t = (i / (frames - 1)) * dur;
      times.push(t);
      const pose = f(t);
      BONES.forEach((b) => {
        const r = pose.rot[b] ?? [0, 0, 0];
        eTmp.set(r[0], r[1], r[2], 'XYZ');
        qTmp.setFromEuler(eTmp);
        quats[b].push(qTmp.x, qTmp.y, qTmp.z, qTmp.w);
      });
      const h = pose.hips ?? [0, 0, 0];
      hipPos.push(h[0] * POSE_K, HIP_Y + h[1] * POSE_K, h[2] * POSE_K);
      const e = pose.eye ?? [1, 1, 1];
      eyeScale.push(0.82 * e[0], 1.18 * e[1], 0.5 * e[2]);
      // closed-eye arc appears when the eye is mostly shut
      const lid = e[1] < 0.3 ? 1 : 0.025;
      lidScale.push(lid, lid, lid);
      const m = pose.mouth ?? [1, 1, 1];
      mouthScale.push(m[0], m[1], m[2]);
    }
    const tracks: THREE.KeyframeTrack[] = BONES.map((b) => new THREE.QuaternionKeyframeTrack(`${b}.quaternion`, times, quats[b]));
    tracks.push(new THREE.VectorKeyframeTrack('Hips.position', times, hipPos));
    tracks.push(new THREE.VectorKeyframeTrack('EyeL.scale', times, eyeScale));
    tracks.push(new THREE.VectorKeyframeTrack('EyeR.scale', times, eyeScale));
    tracks.push(new THREE.VectorKeyframeTrack('LidL.scale', times, lidScale));
    tracks.push(new THREE.VectorKeyframeTrack('LidR.scale', times, lidScale));
    tracks.push(new THREE.VectorKeyframeTrack('Mouth.scale', times, mouthScale));
    clips.push(new THREE.AnimationClip(name, dur, tracks));
  });
  clipCache = clips;
  return clips;
}
