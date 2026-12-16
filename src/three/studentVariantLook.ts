import * as THREE from 'three';
import type { BodyStyle, CharacterAccessoryId, CharacterCustomization } from '../types/game';
import { CHARACTER_HAIR_DEFAULT, CHARACTER_SKIN_DEFAULT } from '../data/characters';

/* =========================================================================
   1) VERTEX-COLOR TINTING — turns the 6 base GLB students into many variants
   by re-coloring skin and hair / hijab per instance (geometry is cloned so
   the shared GLB cache is never modified).
   ========================================================================= */

const tmpColor = new THREE.Color();

function srgbLum(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function linearOf(hex: string): THREE.Color {
  // THREE.Color.set() with ColorManagement enabled stores linear values.
  return new THREE.Color().set(hex);
}

const SKIN_JOINT_RE = /^(Head|Neck|Hand|Forearm|UpperArm|Thigh|Calf|Spine|Hips)/;
const HAIR_JOINT_RE = /^(Head|Brow)/;

/**
 * Re-tints skin and hair (or hijab) vertex colors of every skinned mesh under `root`.
 * Returns the cloned geometries so the caller can dispose them.
 */
export function applyStudentTint(
  root: THREE.Object3D,
  custom: Pick<CharacterCustomization, 'skinTone' | 'hairColor'>,
  bodyStyle: BodyStyle
): THREE.BufferGeometry[] {
  const skinHex = custom.skinTone || CHARACTER_SKIN_DEFAULT;
  const hairHex = custom.hairColor || CHARACTER_HAIR_DEFAULT;
  const tintSkin = skinHex.toLowerCase() !== CHARACTER_SKIN_DEFAULT.toLowerCase();
  const tintHair = hairHex.toLowerCase() !== CHARACTER_HAIR_DEFAULT.toLowerCase();
  if (!tintSkin && !tintHair) return [];

  const isHijab = bodyStyle === 'hijab';
  const skinRatio = linearOf(skinHex);
  const skinBase = linearOf(CHARACTER_SKIN_DEFAULT);
  skinRatio.r /= skinBase.r;
  skinRatio.g /= skinBase.g;
  skinRatio.b /= skinBase.b;

  const hairTarget = linearOf(hairHex);
  // Hijab: use a soft pastel of the chosen color so the cloth still reads as fabric
  const hijabTarget = linearOf(hairHex).lerp(new THREE.Color(1, 1, 1), 0.38);
  const hijabShade = linearOf(hairHex).lerp(new THREE.Color(1, 1, 1), 0.18);

  const owned: THREE.BufferGeometry[] = [];

  root.traverse((obj) => {
    const mesh = obj as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const srcGeo = mesh.geometry;
    const colorAttr = srcGeo.getAttribute('color') as THREE.BufferAttribute | undefined;
    const skinIndex = srcGeo.getAttribute('skinIndex') as THREE.BufferAttribute | undefined;
    const skinWeight = srcGeo.getAttribute('skinWeight') as THREE.BufferAttribute | undefined;
    if (!colorAttr || !skinIndex || !skinWeight) return;

    const geo = srcGeo.clone();
    const colors = geo.getAttribute('color') as THREE.BufferAttribute;
    const bones = mesh.skeleton.bones;
    const count = colors.count;

    // Dominant joint name per vertex
    const jointName = (i: number): string => {
      let best = 0;
      let bestW = -1;
      for (let k = 0; k < 4; k++) {
        const w = skinWeight.getComponent(i, k);
        if (w > bestW) {
          bestW = w;
          best = skinIndex.getComponent(i, k);
        }
      }
      return bones[best]?.name ?? '';
    };

    // First pass: classify + collect hair luminance reference
    const kind = new Uint8Array(count); // 0 none, 1 skin, 2 hair, 3 hijab
    let hairLumSum = 0;
    let hairN = 0;
    for (let i = 0; i < count; i++) {
      tmpColor.setRGB(colors.getX(i), colors.getY(i), colors.getZ(i));
      const r = THREE.MathUtils.clamp(tmpColor.r, 0, 1);
      const g = THREE.MathUtils.clamp(tmpColor.g, 0, 1);
      const b = THREE.MathUtils.clamp(tmpColor.b, 0, 1);
      // sRGB for perceptual classification
      const sr = Math.pow(r, 1 / 2.2);
      const sg = Math.pow(g, 1 / 2.2);
      const sb = Math.pow(b, 1 / 2.2);
      const lum = srgbLum(sr, sg, sb);
      const name = jointName(i);

      const warm = sr > 0 ? (sr - sb) / sr : 0;
      if (tintSkin && SKIN_JOINT_RE.test(name) && sr >= sg && sg >= sb && lum > 0.55 && warm > 0.12 && warm < 0.36) {
        kind[i] = 1;
        continue;
      }
      if (!tintHair || !HAIR_JOINT_RE.test(name)) continue;
      if (isHijab) {
        if (name.startsWith('Head') && lum > 0.8 && Math.abs(sr - sb) < 0.045) kind[i] = 3;
      } else if (lum < 0.45) {
        kind[i] = 2;
        hairLumSum += srgbLum(r, g, b);
        hairN++;
      }
    }

    const hairRef = hairN > 0 ? hairLumSum / hairN : 0.03;
    const hairTargetLum = Math.max(srgbLum(hairTarget.r, hairTarget.g, hairTarget.b), 0.001);

    for (let i = 0; i < count; i++) {
      const k = kind[i];
      if (k === 0) continue;
      const r = colors.getX(i);
      const g = colors.getY(i);
      const b = colors.getZ(i);
      if (k === 1) {
        colors.setXYZ(i, r * skinRatio.r, g * skinRatio.g, b * skinRatio.b);
      } else if (k === 2) {
        // Keep the original light/shadow ratio of each hair strand
        const rel = THREE.MathUtils.clamp(srgbLum(r, g, b) / hairRef, 0.45, 2.2);
        // Brighten dark targets a touch so colored hair reads in toon lighting
        const boost = hairTargetLum < 0.02 ? 1 : 1.15;
        colors.setXYZ(i, hairTarget.r * rel * boost, hairTarget.g * rel * boost, hairTarget.b * rel * boost);
      } else if (k === 3) {
        const shade = THREE.MathUtils.clamp(srgbLum(r, g, b), 0.6, 1);
        const base = shade > 0.85 ? hijabTarget : hijabShade;
        colors.setXYZ(i, base.r * shade, base.g * shade, base.b * shade);
      }
    }
    colors.needsUpdate = true;
    mesh.geometry = geo;
    owned.push(geo);
  });

  return owned;
}

/* =========================================================================
   2) FREE VARIANT ACCESSORIES mounted on the Head bone (holder units match
   createHeadgearAttachment: scale 0.42, eyes at y≈0.415, crown at y≈0.8).
   ========================================================================= */

let accessoryGradient: THREE.DataTexture | null = null;
function toon(color: number): THREE.MeshToonMaterial {
  if (!accessoryGradient) {
    accessoryGradient = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
    accessoryGradient.minFilter = THREE.NearestFilter;
    accessoryGradient.magFilter = THREE.NearestFilter;
    accessoryGradient.generateMipmaps = false;
    accessoryGradient.needsUpdate = true;
  }
  return new THREE.MeshToonMaterial({ color, gradientMap: accessoryGradient });
}

export function createVariantAccessory(
  accessory: CharacterAccessoryId | undefined,
  bodyStyle: BodyStyle
): THREE.Group | null {
  if (!accessory || accessory === 'none') return null;
  const holder = new THREE.Group();
  holder.scale.setScalar(0.42);
  holder.position.set(0, -0.015, 0.004);
  holder.name = 'variant-accessory';

  if (accessory === 'kacamata') {
    const frameMat = toon(0x1f2937);
    const lensMat = new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.28, depthWrite: false });
    [-0.155, 0.155].forEach((gx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.02, 10, 22), frameMat);
      ring.position.set(gx, 0.415, 0.445);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), lensMat);
      lens.position.set(gx, 0.415, 0.44);
      holder.add(ring, lens);
    });
    const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.07, 6, 8), frameMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.43, 0.45);
    holder.add(bridge);
  } else if (accessory === 'peci') {
    const peciMat = toon(0x111318);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.47, 0.3, 26), peciMat);
    body.position.set(0, 0.8, -0.02);
    body.rotation.x = -0.12;
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.43, 22, 8, 0, Math.PI * 2, 0, 0.32), peciMat);
    top.position.set(0, 0.7, -0.035);
    top.rotation.x = -0.12;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.018, 8, 26), toon(0xd4a017));
    trim.rotation.x = Math.PI / 2 - 0.12;
    trim.position.set(0, 0.66, -0.003);
    holder.add(body, top, trim);
  } else if (accessory === 'ikat_kepala') {
    const clothMat = toon(bodyStyle === 'putra' ? 0xc2410c : 0x7c3aed);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.475, 0.065, 10, 28), clothMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.66;
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.022, 6, 28), toon(0xfacc15));
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 0.66;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), clothMat);
    knot.position.set(0, 0.67, -0.49);
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.03), clothMat);
    tailL.position.set(-0.07, 0.52, -0.5);
    tailL.rotation.z = 0.35;
    const tailR = tailL.clone();
    tailR.position.x = 0.07;
    tailR.rotation.z = -0.35;
    holder.add(band, stripe, knot, tailL, tailR);
  } else if (accessory === 'bunga') {
    const flower = new THREE.Group();
    const petalMat = toon(0xffffff);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), petalMat);
      petal.scale.set(1, 1, 0.45);
      petal.position.set(Math.cos(ang) * 0.085, Math.sin(ang) * 0.085, 0);
      flower.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), toon(0xfbbf24));
    center.position.z = 0.03;
    flower.add(center);
    flower.position.set(0.44, 0.66, 0.12);
    flower.rotation.y = 1.15;
    holder.add(flower);
  } else if (accessory === 'pita') {
    const ribbonMat = toon(0xf43f5e);
    const bow = new THREE.Group();
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 10), ribbonMat);
      wing.rotation.z = (side * Math.PI) / 2;
      wing.position.x = side * 0.1;
      wing.scale.set(1, 1, 0.5);
      bow.add(wing);
    });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), ribbonMat);
    bow.add(knot);
    bow.position.set(0.3, 0.86, 0.05);
    bow.rotation.set(0.1, 0.6, -0.4);
    holder.add(bow);
  }

  holder.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.castShadow = true;
  });
  return holder;
}

/* =========================================================================
   3) PROCEDURAL "ALIVE" LAYER — breathing, blinking, head look-around,
   idle fidgets, run lean, turn lean, squash-and-stretch on action changes.
   Applied on top of the GLB clip pose after mixer.update().
   ========================================================================= */

export interface StudentProceduralState {
  spine: THREE.Object3D | null;
  neck: THREE.Object3D | null;
  head: THREE.Object3D | null;
  eyes: THREE.Object3D[];
  lids: THREE.Object3D[];
  upperArms: THREE.Object3D[];
  seed: number;
  nextBlink: number;
  blinkUntil: number;
  nextFidget: number;
  fidgetStart: number;
  fidgetKind: number;
  squash: number;
  prevYaw: number | null;
  turnLean: number;
  prevPos: THREE.Vector3 | null;
  speed: number;
  /** Per-bone record of the clip pose (base) and what this layer wrote last frame. */
  guards: Map<THREE.Object3D, { base: THREE.Quaternion; written: THREE.Quaternion; baseScale: THREE.Vector3; writtenScale: THREE.Vector3 }>;
}

export function createProceduralState(findBone: (n: string) => THREE.Object3D | null): StudentProceduralState {
  const pick = (names: string[]) => names.map(findBone).filter((b): b is THREE.Object3D => !!b);
  return {
    spine: findBone('Spine'),
    neck: findBone('Neck'),
    head: findBone('Head'),
    eyes: pick(['Eye.L', 'Eye.R']),
    lids: pick(['Lid.L', 'Lid.R']),
    upperArms: pick(['UpperArm.L', 'UpperArm.R']),
    seed: Math.random() * 100,
    nextBlink: 1 + Math.random() * 2,
    blinkUntil: -1,
    nextFidget: 5 + Math.random() * 5,
    fidgetStart: -10,
    fidgetKind: 0,
    squash: 0,
    prevYaw: null,
    turnLean: 0,
    prevPos: null,
    speed: 0,
    guards: new Map(),
  };
}

const qTmp = new THREE.Quaternion();
const eTmp = new THREE.Euler();
const vTmp = new THREE.Vector3();
const qWorld = new THREE.Quaternion();

function addRot(bone: THREE.Object3D | null, x: number, y: number, z: number) {
  if (!bone) return;
  eTmp.set(x, y, z, 'XYZ');
  qTmp.setFromEuler(eTmp);
  bone.quaternion.multiply(qTmp);
}

// Smooth pseudo-noise from layered sines (cheap and deterministic per seed)
function noise(t: number, seed: number): number {
  return (
    Math.sin(t * 0.63 + seed) * 0.5 +
    Math.sin(t * 1.37 + seed * 2.1) * 0.3 +
    Math.sin(t * 2.71 + seed * 0.7) * 0.2
  );
}

const CLIPS_WITH_OWN_BLINK = new Set(['idle', 'hurt', 'face_happy', 'face_surprised', 'face_sad', 'talk']);

/** Call this to give the character a little "pop" (e.g. when an action starts). */
export function kickSquash(state: StudentProceduralState, amount = 1) {
  state.squash = Math.max(state.squash, amount);
}

export function applyProceduralLayer(
  state: StudentProceduralState,
  rootGroup: THREE.Object3D,
  bodyRoot: THREE.Object3D,
  elapsed: number,
  delta: number,
  mode: string,
  clipId: string
) {
  // Undo last frame's offsets on any bone the mixer did not rewrite this frame,
  // otherwise rotations/scales accumulate and the character slowly folds over.
  const guarded: THREE.Object3D[] = [];
  const guard = (b: THREE.Object3D | null) => {
    if (b) guarded.push(b);
  };
  guard(state.spine);
  guard(state.neck);
  guard(state.head);
  state.upperArms.forEach(guard);
  state.eyes.forEach(guard);
  state.lids.forEach(guard);
  for (const b of guarded) {
    let g = state.guards.get(b);
    if (!g) {
      g = {
        base: b.quaternion.clone(),
        written: b.quaternion.clone(),
        baseScale: b.scale.clone(),
        writtenScale: b.scale.clone(),
      };
      state.guards.set(b, g);
    }
    if (b.quaternion.equals(g.written)) b.quaternion.copy(g.base);
    else g.base.copy(b.quaternion);
    if (b.scale.equals(g.writtenScale)) b.scale.copy(g.baseScale);
    else g.baseScale.copy(b.scale);
  }

  const s = state.seed;
  const calm = mode === 'idle' || mode === 'talk' || mode.startsWith('face_');
  const moving = mode === 'walk' || mode === 'run';

  // ---- Locomotion speed from world position (drives lean)
  rootGroup.getWorldPosition(vTmp);
  if (state.prevPos && delta > 0) {
    const dx = vTmp.x - state.prevPos.x;
    const dz = vTmp.z - state.prevPos.z;
    const inst = Math.sqrt(dx * dx + dz * dz) / delta;
    state.speed += (Math.min(inst, 12) - state.speed) * Math.min(1, delta * 8);
  } else {
    state.prevPos = new THREE.Vector3();
  }
  state.prevPos.copy(vTmp);

  // ---- Turn lean from yaw change
  rootGroup.getWorldQuaternion(qWorld);
  eTmp.setFromQuaternion(qWorld, 'YXZ');
  const yaw = eTmp.y;
  if (state.prevYaw !== null && delta > 0) {
    let dy = yaw - state.prevYaw;
    if (dy > Math.PI) dy -= Math.PI * 2;
    if (dy < -Math.PI) dy += Math.PI * 2;
    const targetLean = THREE.MathUtils.clamp((-dy / delta) * 0.035, -0.22, 0.22) * (moving ? 1 : 0.3);
    state.turnLean += (targetLean - state.turnLean) * Math.min(1, delta * 6);
  }
  state.prevYaw = yaw;

  // ---- Breathing (chest + shoulders)
  const breath = Math.sin(elapsed * (calm ? 2.1 : 3.4) + s);
  addRot(state.spine, breath * (calm ? 0.022 : 0.012), 0, 0);
  state.upperArms.forEach((arm, i) => addRot(arm, 0, 0, breath * 0.025 * (i === 0 ? 1 : -1)));

  // ---- Head look-around & idle sway (only in calm states, clips own the rest)
  if (calm) {
    const lookYaw = noise(elapsed * 0.55, s) * 0.2;
    const lookPitch = noise(elapsed * 0.4, s + 11) * 0.06;
    const tilt = noise(elapsed * 0.35, s + 23) * 0.05;
    addRot(state.neck, lookPitch * 0.4, lookYaw * 0.4, tilt * 0.3);
    addRot(state.head, lookPitch, lookYaw * 0.6, tilt);
    addRot(state.spine, 0, noise(elapsed * 0.3, s + 5) * 0.035, noise(elapsed * 0.45, s + 7) * 0.02);

    // Occasional fidget: curious head tilt, little hop-nod, or look over shoulder
    if (elapsed > state.nextFidget) {
      state.fidgetStart = elapsed;
      state.fidgetKind = Math.floor(Math.random() * 3);
      state.nextFidget = elapsed + 6 + Math.random() * 6;
    }
    const ft = elapsed - state.fidgetStart;
    if (ft >= 0 && ft < 1.4) {
      const env = Math.sin((ft / 1.4) * Math.PI);
      if (state.fidgetKind === 0) addRot(state.head, 0, 0, env * 0.22);
      else if (state.fidgetKind === 1) {
        addRot(state.head, Math.sin(ft * 9) * env * 0.12, 0, 0);
        if (ft < 0.5) state.squash = Math.max(state.squash, 0.35);
      } else addRot(state.neck, 0, env * 0.45, 0);
    }
  } else if (moving) {
    // Lean into motion + a touch of counter twist
    const run = mode === 'run';
    const lean = THREE.MathUtils.clamp(state.speed * (run ? 0.022 : 0.016), 0, run ? 0.2 : 0.09);
    addRot(state.spine, lean, 0, 0);
    addRot(state.head, -lean * 0.5, 0, 0);
  }

  // ---- Blink for clips that do not blink on their own
  if (!CLIPS_WITH_OWN_BLINK.has(clipId)) {
    if (elapsed > state.nextBlink) {
      state.blinkUntil = elapsed + 0.11;
      state.nextBlink = elapsed + 2.2 + Math.random() * 3;
    }
    if (elapsed < state.blinkUntil) {
      state.eyes.forEach((e) => e.scale.set(0.002, 0.002, 0.002));
      state.lids.forEach((l) => l.scale.setScalar(40));
    }
  }

  // ---- Squash & stretch on bodyRoot (decays)
  state.squash = Math.max(0, state.squash - delta * 3.2);
  const sq = state.squash > 0 ? Math.sin((1 - state.squash) * Math.PI * 2.5) * state.squash : 0;
  const breathScale = calm ? breath * 0.006 : 0;
  bodyRoot.scale.set(1 + sq * 0.07 - breathScale * 0.5, 1 - sq * 0.1 + breathScale, 1 + sq * 0.07 - breathScale * 0.5);
  bodyRoot.rotation.z += state.turnLean;

  // Gentle bob while idle so the character never looks frozen
  if (calm) bodyRoot.position.y += Math.max(0, Math.sin(elapsed * 2.1 + s)) * 0.008;

  for (const b of guarded) {
    const g = state.guards.get(b)!;
    g.written.copy(b.quaternion);
    g.writtenScale.copy(b.scale);
  }
}
