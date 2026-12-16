import * as THREE from 'three';
import type {
  BodyStyle,
  CharacterCustomization,
  SchoolTier,
  TraditionalAttireId,
} from '../types/game';
import { createContactShadow } from './engine';
import {
  resolveStudentCharacterId,
  resolveStudentVariant,
  STUDENT_ANIM_LOOP,
  STUDENT_CHARACTERS,
  type StudentAnimId,
  type StudentCharacterId,
} from '../data/characters';
import {
  getAttirePartsForStyle,
  type AcehAttirePartId,
  type AttireBodyZone,
} from '../data/traditionalAttire';
import {
  buildAcehPartMesh3D,
  buildAcehSleeveMeshes3D,
} from './buildAcehAttireMeshes';
import {
  getCachedStudentGlb,
  instantiateStudentGlb,
  loadStudentGlb,
  type CachedStudentGlb,
  type StudentModelKey,
} from './studentGlbLoader';
import { applyKenneyLook, buildKenneyHijab, KENNEY_BODY_HEIGHT, type KenneyLook } from './kenneyStudent';
import { buildChibiStudent, chibiHairForModel } from './chibiStudent';
import {
  applyProceduralLayer,
  applyStudentTint,
  createProceduralState,
  createVariantAccessory,
  kickSquash,
  type StudentProceduralState,
} from './studentVariantLook';

export type Student3DAnimMode =
  | StudentAnimId
  | 'attack'
  | 'skill'
  | 'ultimate'
  | 'heal'
  | 'victory';

export interface Student3DRig {
  group: THREE.Group;
  characterId: StudentCharacterId;
  bodyRoot: THREE.Group;
  capePivot: THREE.Group | null;
  ultimateAura: THREE.Group;
  auraMaterials: THREE.MeshBasicMaterial[];
  /** Raycastable invisible body-zone hitboxes attached to Head, Spine, and Hips bones for attire fitting */
  attireZoneHitboxes: THREE.Object3D[];
  /** Updates visible traditional attire parts live on the skeleton bones (used during Sanggar Busana fitting & equipping) */
  setAttirePreview: (attireId: TraditionalAttireId | null, partIds?: AcehAttirePartId[]) => void;
  /** Internal runtime state for AnimationMixer & GLB lifecycle */
  _mixer: THREE.AnimationMixer | null;
  _actions: Partial<Record<StudentAnimId, THREE.AnimationAction>>;
  _activeClip: StudentAnimId | null;
  _activeMode: Student3DAnimMode;
  _lastElapsed: number | null;
  _disposed: boolean;
  _modelRoot: THREE.Object3D | null;
  /** Procedural "alive" layer (breathing, blink, look-around, lean, squash) */
  _proc: StudentProceduralState | null;
  dispose: () => void;
}

// Shared toon ramp for crisp 3D equipment attachments matching anime cel aesthetic
let sharedEquipToonGradient: THREE.DataTexture | null = null;
function getEquipToonGradient(): THREE.DataTexture {
  if (sharedEquipToonGradient) return sharedEquipToonGradient;
  const steps = new Uint8Array([168, 224, 255]);
  const tex = new THREE.DataTexture(steps, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedEquipToonGradient = tex;
  return tex;
}

function makeEquipToonMat(color: number): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getEquipToonGradient(),
  });
}

function createHeadgearAttachment(
  tier: SchoolTier,
  custom: CharacterCustomization
): THREE.Group | null {
  if (custom.headgear === 'none') return null;

  const isSD = tier === 'SD';
  const bottomMat = makeEquipToonMat(isSD ? 0xac2c42 : 0x2a3b68);
  const darkUniformMat = makeEquipToonMat(isSD ? 0x6e253f : 0x1d294d);
  const shoeMat = makeEquipToonMat(0x2d2a3d);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.22,
    metalness: 0.82,
  });

  const holder = new THREE.Group();
  // Scaled to Blender GLB Head bone (~0.19m radius, eyes at y=0.17, crown at y=0.35)
  holder.scale.setScalar(0.42);
  holder.position.set(0, -0.015, 0.004);

  if (custom.headgear === 'straw_hat') {
    const strawMat = makeEquipToonMat(0xfacc15);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.86, 0.055, 28), strawMat);
    brim.position.y = 0.78;
    brim.castShadow = true;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      strawMat
    );
    dome.position.y = 0.79;
    const redBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.49, 0.495, 0.11, 24),
      makeEquipToonMat(0xdc2626)
    );
    redBand.position.y = 0.85;
    holder.add(brim, dome, redBand);
  } else if (custom.headgear === 'school_cap') {
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.49, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      bottomMat
    );
    capDome.position.y = 0.64;
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.04, 18, 1, false, -0.9, 1.8),
      darkUniformMat
    );
    visor.position.set(0, 0.66, 0.24);
    visor.rotation.x = 0.14;
    const emblemDot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.035, 14), goldMat);
    emblemDot.rotation.x = Math.PI / 2;
    emblemDot.position.set(0, 0.8, 0.46);
    holder.add(capDome, visor, emblemDot);
  } else if (custom.headgear === 'captain_bandana') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.06, 10, 26), makeEquipToonMat(0xdc2626));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.68;
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.034, 16), goldMat);
    coin.rotation.x = Math.PI / 2;
    coin.position.set(0, 0.68, 0.5);
    holder.add(band, coin);
  } else if (custom.headgear === 'smart_glasses') {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.75 });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
      metalness: 0.2,
    });
    [-0.155, 0.155].forEach((gx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.017, 10, 20), frameMat);
      ring.position.set(gx, 0.415, 0.44);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), lensMat);
      lens.position.set(gx, 0.415, 0.435);
      holder.add(ring, lens);
    });
    const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.075, 6, 8), frameMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.425, 0.44);
    holder.add(bridge);
  } else if (custom.headgear === 'explorer_headphones') {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.044, 10, 24, Math.PI), shoeMat);
    arch.position.y = 0.5;
    const cupMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25, metalness: 0.52 });
    [-0.51, 0.51].forEach((cx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.11, 18), cupMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(cx, 0.44, 0);
      holder.add(cup);
    });
    holder.add(arch);
  } else if (custom.headgear === 'scholar_crown') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.15, 22), goldMat);
    base.position.y = 0.92;
    holder.add(base);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const point = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.25, 8), goldMat);
      point.position.set(Math.cos(ang) * 0.3, 1.09, Math.sin(ang) * 0.3);
      holder.add(point);
    }
  }

  return holder;
}

function createBackGearAttachment(custom: CharacterCustomization): THREE.Group | null {
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.22,
    metalness: 0.82,
  });

  const holder = new THREE.Group();
  // Attached to Blender GLB Spine bone (back of torso is at z ≈ -0.105, y ≈ 0.24)
  holder.scale.setScalar(0.54);
  holder.position.set(0, 0.24, -0.105);

  if (custom.backGear === 'school_bag' || custom.backGear === 'explorer_pack') {
    const isExp = custom.backGear === 'explorer_pack';
    const bagMat = makeEquipToonMat(isExp ? 0x92400e : 0x1e3a5f);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.2, 10, 14), bagMat);
    body.scale.set(1.12, 1.0, 0.65);
    body.position.set(0, -0.22, -0.1);
    body.castShadow = true;
    holder.add(body);

    const frontZip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.12, 0.08, 8, 12),
      makeEquipToonMat(isExp ? 0xb45309 : 0x334155)
    );
    frontZip.scale.set(1.25, 0.85, 0.38);
    frontZip.position.set(0, -0.29, -0.21);
    holder.add(frontZip);

    if (isExp) {
      const mapRoll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.48, 14),
        makeEquipToonMat(0xfef3c7)
      );
      mapRoll.rotation.z = Math.PI / 2;
      mapRoll.position.set(0, 0.02, -0.11);
      holder.add(mapRoll);
    }
  } else if (custom.backGear === 'ocean_cape' || custom.backGear === 'gold_mantle') {
    const isGold = custom.backGear === 'gold_mantle';
    const capeMat = new THREE.MeshStandardMaterial({
      color: isGold ? 0xb45309 : 0x0f4c81,
      roughness: isGold ? 0.36 : 0.6,
      metalness: isGold ? 0.42 : 0.08,
      side: THREE.DoubleSide,
    });
    const capeShape = new THREE.Shape();
    capeShape.moveTo(-0.26, 0);
    capeShape.lineTo(0.26, 0);
    capeShape.quadraticCurveTo(0.4, -0.48, 0.42, -0.92);
    capeShape.quadraticCurveTo(0, -1.02, -0.42, -0.92);
    capeShape.quadraticCurveTo(-0.4, -0.48, -0.26, 0);
    const capeGeo = new THREE.ExtrudeGeometry(capeShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    });
    const cape = new THREE.Mesh(capeGeo, capeMat);
    cape.position.set(0, 0.04, -0.04);
    cape.rotation.x = 0.16;
    cape.castShadow = true;
    holder.add(cape);

    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), goldMat);
    clasp.position.set(0, 0.04, 0.02);
    holder.add(clasp);
  } else if (custom.backGear === 'wind_scarf') {
    const scarfMat = makeEquipToonMat(0xf59e0b);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.058, 10, 22), scarfMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.08, 0.16);
    holder.add(ring);

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 0.04, -0.02),
      new THREE.Vector3(-0.14, -0.24, -0.18),
      new THREE.Vector3(-0.08, -0.58, -0.24),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.06, 8, false), scarfMat);
    tail.scale.set(1.45, 1, 0.45);
    holder.add(tail);
  } else if (custom.backGear === 'origami_wings') {
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.35,
      metalness: 0.18,
      side: THREE.DoubleSide,
    });
    const buildWing = (dir: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.quadraticCurveTo(dir * 0.45, 0.32, dir * 0.82, 0.36);
      shape.quadraticCurveTo(dir * 0.68, 0.04, dir * 0.6, -0.16);
      shape.quadraticCurveTo(dir * 0.48, -0.38, dir * 0.24, -0.3);
      shape.lineTo(0, -0.2);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.022,
        bevelEnabled: true,
        bevelSize: 0.01,
        bevelThickness: 0.01,
      });
      const mesh = new THREE.Mesh(geo, wingMat);
      mesh.position.set(dir * 0.13, -0.06, -0.05);
      mesh.rotation.y = -dir * 0.26;
      mesh.castShadow = true;
      return mesh;
    };
    holder.add(buildWing(-1), buildWing(1));
  } else {
    return null;
  }

  return holder;
}

function createWeaponAttachment(
  tier: SchoolTier,
  custom: CharacterCustomization
): THREE.Group | null {
  const isSD = tier === 'SD';
  const darkUniformMat = makeEquipToonMat(isSD ? 0x6e253f : 0x1d294d);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.22,
    metalness: 0.82,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.86,
  });

  const wGroup = new THREE.Group();
  // Attached to Blender GLB Hand.R bone (bone +Y extends along fingers)
  wGroup.scale.setScalar(0.5);
  wGroup.position.set(0, 0.055, 0.018);
  wGroup.rotation.set(-Math.PI / 2.15, 0, 0);

  if (custom.weapon === 'wooden_ruler') {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.96, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 })
    );
    blade.position.y = 0.38;
    blade.castShadow = true;
    wGroup.add(blade);
  } else if (custom.weapon === 'compass_pen') {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.88, 14),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.28, metalness: 0.45 })
    );
    shaft.position.y = 0.34;
    const nib = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.24, 14), goldMat);
    nib.position.y = 0.88;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 20), goldMat);
    ring.position.y = 0.32;
    wGroup.add(shaft, nib, ring);
  } else if (custom.weapon === 'knowledge_tome') {
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.33, 0.42, 0.095),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.22 })
    );
    cover.position.set(0, 0.14, 0.06);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.076, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.95,
        roughness: 0.18,
      })
    );
    gem.position.set(0, 0.14, 0.13);
    wGroup.add(cover, gem);
  } else if (custom.weapon === 'light_bow') {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.038, 10, 26, Math.PI), goldMat);
    arc.rotation.z = -Math.PI / 2;
    arc.position.set(0, 0.08, 0.14);
    const arrow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.019, 0.019, 0.88, 10),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.95,
      })
    );
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, 0.08, 0.24);
    wGroup.add(arc, arrow);
  } else if (custom.weapon === 'star_staff') {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.3, 14),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.26, metalness: 0.55 })
    );
    rod.position.y = 0.48;
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
        roughness: 0.18,
        metalness: 0.72,
      })
    );
    star.position.y = 1.22;
    wGroup.add(rod, star);
  } else {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.28, 12), darkUniformMat);
    const guard = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.25, 8, 12), goldMat);
    guard.rotation.z = Math.PI / 2;
    guard.position.y = 0.14;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.06, 0.034), steelMat);
    blade.position.y = 0.7;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.084, 0.22, 4), goldMat);
    tip.rotation.y = Math.PI / 4;
    tip.position.y = 1.32;
    wGroup.add(handle, guard, blade, tip);
  }

  return wGroup;
}

function disposeObjectTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry) geometries.add(mesh.geometry);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      if (m) materials.add(m);
    });
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}

/**
 * Resolves high-level game/battle animation modes to one of the 13 native Blender GLB clips.
 */
function resolveGlbClip(mode: Student3DAnimMode): {
  clipId: StudentAnimId;
  loop: boolean;
  timeScale: number;
} {
  switch (mode) {
    case 'attack':
      // Kenney bodies ship a melee 'attack' clip; Blender rigs fall back to 'interact'
      return { clipId: 'attack' as StudentAnimId, loop: false, timeScale: 1.2 };
    case 'skill':
      return { clipId: 'collect', loop: false, timeScale: 1.15 };
    case 'ultimate':
      return { clipId: 'celebrate', loop: true, timeScale: 1.1 };
    case 'heal':
      return { clipId: 'face_happy', loop: true, timeScale: 1.0 };
    case 'victory':
      return { clipId: 'celebrate', loop: true, timeScale: 1.0 };
    default:
      return {
        clipId: mode,
        loop: STUDENT_ANIM_LOOP[mode] ?? true,
        timeScale: 1.0,
      };
  }
}

function playClipOnRig(
  rig: Student3DRig,
  clipId: StudentAnimId,
  loop: boolean,
  timeScale: number,
  immediate = false
) {
  if (!rig._mixer) return;
  const nextAction =
    rig._actions[clipId] ??
    ((clipId as string) === 'attack' ? rig._actions.interact : undefined) ??
    rig._actions.idle;
  if (!nextAction) return;

  const prevClipId = rig._activeClip;
  const prevAction = prevClipId ? rig._actions[prevClipId] : undefined;

  nextAction.enabled = true;
  nextAction.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
  nextAction.clampWhenFinished = !loop;
  nextAction.setEffectiveTimeScale(timeScale);
  nextAction.setEffectiveWeight(1);

  if (prevAction && prevAction !== nextAction && !immediate) {
    nextAction.reset();
    nextAction.play();
    prevAction.crossFadeTo(nextAction, 0.24, false);
  } else if (prevAction !== nextAction || immediate) {
    nextAction.reset();
    nextAction.play();
  }

  rig._activeClip = clipId;
}

/**
 * Loads and mounts any of the 6 uploaded Blender 3D character GLB models
 * (SD: Bima, Laras, Alya · SMP: Raka, Kirana, Nisa) with all 13 native skeletal
 * animation clips, grounded contact shadow, elemental aura VFX, and Studio bone attachments.
 */
/** Procedural rounded chibi students (no model download). Set false to fall back to the Kenney GLBs. */
const USE_CHIBI = true;

export function buildStudent3D(
  tier: SchoolTier,
  custom: CharacterCustomization
): Student3DRig {
  const characterId = resolveStudentCharacterId(tier, custom.bodyStyle);
  const variant = resolveStudentVariant(tier, custom);
  const modelKey: StudentModelKey = variant.kenneyModel ?? characterId;
  const isSD = tier === 'SD';

  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  // Grounded contact shadow directly beneath the feet
  const contactShadow = createContactShadow(0.76);
  group.add(contactShadow);

  // Odyssey Elemental Aura Rings for Jurus / Heal / Victory VFX
  const ultimateAura = new THREE.Group();
  ultimateAura.visible = false;
  const auraMat1 = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const auraMat2 = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.045, 10, 36), auraMat1);
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = 0.32;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.036, 10, 36), auraMat2);
  ring2.rotation.x = Math.PI / 2.35;
  ring2.position.y = 1.08;
  ultimateAura.add(ring1, ring2);
  group.add(ultimateAura);

  // Track instance-owned equipment attachments so we dispose ONLY them (never shared GLB geometry)
  const ownedAttachments: THREE.Object3D[] = [];
  let tintedGeometries: THREE.BufferGeometry[] = [];
  const attireAttachments: THREE.Object3D[] = [];
  const attireZoneHitboxes: THREE.Object3D[] = [];

  let attachedHeadBone: THREE.Object3D | null = null;
  let attachedSpineBone: THREE.Object3D | null = null;
  let attachedHipsBone: THREE.Object3D | null = null;
  let attachedUpperArmLBone: THREE.Object3D | null = null;
  let attachedForearmLBone: THREE.Object3D | null = null;
  let attachedUpperArmRBone: THREE.Object3D | null = null;
  let attachedForearmRBone: THREE.Object3D | null = null;
  let headEquipNode: THREE.Object3D | null = null;
  let backEquipNode: THREE.Object3D | null = null;

  let activeAttireId: TraditionalAttireId | null =
    custom.traditionalAttire && custom.traditionalAttire !== 'none'
      ? custom.traditionalAttire
      : null;
  let activeAttirePartIds: AcehAttirePartId[] | undefined = undefined;

  const boneScaleFactor = isSD ? 1.0 : 1.093;

  const rebuildAttireOnBones = () => {
    // Clean up previous attire attachments only
    attireAttachments.forEach((att) => {
      att.removeFromParent();
      disposeObjectTree(att);
    });
    attireAttachments.length = 0;

    if (!attachedHeadBone || !attachedSpineBone || !attachedHipsBone) return;

    const specs = activeAttireId ? getAttirePartsForStyle(activeAttireId, custom.bodyStyle) : [];
    const allowedSet = activeAttirePartIds ? new Set(activeAttirePartIds) : null;
    const partsToMount = specs.filter((p) => !allowedSet || allowedSet.has(p.id));

    // Hide standard school cap/hat while an Acehnese headpiece is mounted so they never clash
    const hasHeadAttire = partsToMount.some((p) => p.targetZone === 'kepala');
    if (headEquipNode) {
      headEquipNode.visible = !hasHeadAttire;
    }

    // Hide school backpack whenever traditional attire is worn so it never clips through the ceremonial garment
    const hasAnyTraditionalAttire = partsToMount.length > 0;
    if (backEquipNode) {
      backEquipNode.visible = !hasAnyTraditionalAttire;
    }

    partsToMount.forEach((part) => {
      const partMesh = buildAcehPartMesh3D(part.id, custom.bodyStyle, false);
      partMesh.scale.setScalar(boneScaleFactor);
      const targetBone =
        part.targetZone === 'kepala'
          ? attachedHeadBone
          : part.targetZone === 'badan'
          ? attachedSpineBone
          : attachedHipsBone;
      if (targetBone) {
        targetBone.add(partMesh);
        attireAttachments.push(partMesh);
      }

      // Mount matching articulated long sleeves (with gold embroidery) onto left & right arm bones
      const sleeves = buildAcehSleeveMeshes3D(part.id, custom.bodyStyle);
      if (sleeves) {
        const pairs: [THREE.Object3D | null, THREE.Group][] = [
          [attachedUpperArmLBone, sleeves.upperL],
          [attachedForearmLBone, sleeves.lowerL],
          [attachedUpperArmRBone, sleeves.upperR],
          [attachedForearmRBone, sleeves.lowerR],
        ];
        pairs.forEach(([bone, sleeveMesh]) => {
          if (bone) {
            sleeveMesh.scale.setScalar(boneScaleFactor);
            bone.add(sleeveMesh);
            attireAttachments.push(sleeveMesh);
          } else {
            disposeObjectTree(sleeveMesh);
          }
        });
      }
    });
  };

  const rig: Student3DRig = {
    group,
    characterId,
    bodyRoot,
    capePivot: null,
    ultimateAura,
    auraMaterials: [auraMat1, auraMat2],
    attireZoneHitboxes,
    setAttirePreview: (attireId, partIds) => {
      activeAttireId = attireId && attireId !== 'none' ? attireId : null;
      activeAttirePartIds = partIds;
      rebuildAttireOnBones();
    },
    _mixer: null,
    _actions: {},
    _activeClip: null,
    _activeMode: 'idle',
    _lastElapsed: null,
    _disposed: false,
    _modelRoot: null,
    _proc: null,
    dispose: () => {
      rig._disposed = true;
      tintedGeometries.forEach((g) => g.dispose());
      tintedGeometries = [];
      if (rig._mixer) {
        rig._mixer.stopAllAction();
        if (rig._modelRoot) {
          rig._mixer.uncacheRoot(rig._modelRoot);
        }
        rig._mixer = null;
      }
      rig._actions = {};
      attireAttachments.forEach((att) => {
        att.removeFromParent();
        disposeObjectTree(att);
      });
      attireAttachments.length = 0;
      attireZoneHitboxes.forEach((hb) => {
        hb.removeFromParent();
        disposeObjectTree(hb);
      });
      attireZoneHitboxes.length = 0;
      ownedAttachments.forEach((att) => {
        att.removeFromParent();
        disposeObjectTree(att);
      });
      ownedAttachments.length = 0;
      disposeObjectTree(contactShadow);
      disposeObjectTree(ultimateAura);
      if (rig._modelRoot) {
        rig._modelRoot.removeFromParent();
        rig._modelRoot = null;
      }
    },
  };

  const attachGlbTemplate = (template: CachedStudentGlb) => {
    if (rig._disposed) return;

    // Chibi builds are already per-instance; GLB templates must be cloned
    const modelRoot = template.isChibi ? template.scene : instantiateStudentGlb(template);
    // Normalize to game world scale (SD ≈ 2.16u, SMP ≈ 2.30u)
    const worldScale = template.isChibi
      ? (isSD ? 2.16 : 2.32) / template.height
      : template.isKenney
      ? (isSD ? 2.16 : 2.32) / KENNEY_BODY_HEIGHT
      : isSD
      ? 1.48
      : 1.44;
    modelRoot.scale.setScalar(worldScale);
    modelRoot.position.y = -template.minY * worldScale;

    bodyRoot.add(modelRoot);
    rig._modelRoot = modelRoot;

    // Variant look: re-tint skin & hair/hijab vertex colors on a per-instance geometry clone
    if (template.isChibi) {
      // Per-instance chibi geometry: disposed with the rig (materials are shared)
      tintedGeometries = template.geometries ?? [];
    } else if (template.isKenney) {
      const look: KenneyLook = {
        skin: custom.skinTone || variant.skinTone,
        // hijab cloth colour belongs to the variant, never to a stale saved hair colour
        hair: custom.bodyStyle === 'hijab' ? variant.hairColor : custom.hairColor || variant.hairColor,
        top: '#F4F6FA',
        bottom: isSD ? '#C62839' : '#22356E',
        shoes: '#2A2B36',
        socks: '#F4F6FA',
        accent: variant.accent,
      };
      const isHijab = custom.bodyStyle === 'hijab';
      tintedGeometries = applyKenneyLook(modelRoot, variant.kenneyModel, look, { hideHair: isHijab });
      const headBone = isHijab ? modelRoot.getObjectByName('Head') : undefined;
      if (headBone) {
        const hijab = buildKenneyHijab(look.hair);
        headBone.add(hijab.group);
        tintedGeometries.push(...hijab.geometries);
      }
    } else {
      tintedGeometries = applyStudentTint(modelRoot, custom, custom.bodyStyle);
    }

    // Attach Studio 3D equipment directly to the Blender armature bones!
    // GLTFLoader sanitizes Blender bone names (stripping dots, e.g. 'UpperArm.L' -> 'UpperArmL').
    const findBone = (boneName: string): THREE.Object3D | null => {
      const sanitized = THREE.PropertyBinding.sanitizeNodeName(boneName);
      // Kenney bodies expose '<Bone>_socket' helpers sized for the shared equipment meshes
      const found =
        (template.isKenney || template.isChibi ? modelRoot.getObjectByName(sanitized + '_socket') : undefined) ??
        modelRoot.getObjectByName(sanitized) ??
        modelRoot.getObjectByName(boneName) ??
        null;
      if (!found) {
        console.warn(
          `[buildStudent3D] Tulang "${boneName}" (sanitized: "${sanitized}") tidak ditemukan pada model ${modelKey}.`
        );
      }
      return found;
    };

    const headBone = findBone('Head');
    attachedHeadBone = headBone;
    if (headBone) {
      const headgearMesh = createHeadgearAttachment(tier, custom);
      if (headgearMesh) {
        headBone.add(headgearMesh);
        headEquipNode = headgearMesh;
        ownedAttachments.push(headgearMesh);
      } else if (!template.isChibi) {
        // Free regional accessory (the chibi builds its own, fitted to its head) of the chosen character variant (only when no headgear is equipped)
        const accessoryMesh = createVariantAccessory(custom.accessory, custom.bodyStyle);
        if (accessoryMesh) {
          headBone.add(accessoryMesh);
          headEquipNode = accessoryMesh;
          ownedAttachments.push(accessoryMesh);
        }
      }
      // Invisible generous Head hitbox for drag/tap fitting
      const headHit = new THREE.Mesh(
        new THREE.SphereGeometry(0.28 * boneScaleFactor, 10, 8),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      headHit.position.set(0, 0.24 * boneScaleFactor, 0);
      headHit.userData.attireZone = 'kepala' as AttireBodyZone;
      headBone.add(headHit);
      attireZoneHitboxes.push(headHit);
    }

    const spineBone = findBone('Spine');
    attachedSpineBone = spineBone;
    if (spineBone) {
      const backMesh = createBackGearAttachment(custom);
      if (backMesh) {
        spineBone.add(backMesh);
        rig.capePivot = backMesh;
        backEquipNode = backMesh;
        ownedAttachments.push(backMesh);
      }
      // Invisible generous Torso hitbox for drag/tap fitting
      const torsoHit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24 * boneScaleFactor, 0.24 * boneScaleFactor, 0.34 * boneScaleFactor, 10),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      torsoHit.position.set(0, 0.16 * boneScaleFactor, 0);
      torsoHit.userData.attireZone = 'badan' as AttireBodyZone;
      spineBone.add(torsoHit);
      attireZoneHitboxes.push(torsoHit);
    }

    attachedUpperArmLBone = findBone('UpperArm.L');
    attachedForearmLBone = findBone('Forearm.L');
    attachedUpperArmRBone = findBone('UpperArm.R');
    attachedForearmRBone = findBone('Forearm.R');

    const hipsBone = findBone('Hips');
    attachedHipsBone = hipsBone;
    if (hipsBone) {
      // Invisible generous Waist/Hips hitbox for drag/tap fitting
      const hipsHit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26 * boneScaleFactor, 0.28 * boneScaleFactor, 0.32 * boneScaleFactor, 10),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hipsHit.position.set(0, -0.06 * boneScaleFactor, 0);
      hipsHit.userData.attireZone = 'pinggang' as AttireBodyZone;
      hipsBone.add(hipsHit);
      attireZoneHitboxes.push(hipsHit);
    }

    const rightHandBone = findBone('Hand.R');
    if (rightHandBone) {
      const weaponMesh = createWeaponAttachment(tier, custom);
      if (weaponMesh) {
        rightHandBone.add(weaponMesh);
        ownedAttachments.push(weaponMesh);
      }
    }

    // Mount any active Lemari Nusantara traditional attire directly onto Head / Spine / Hips bones!
    rebuildAttireOnBones();

    // Wire all 13 native Blender AnimationClips into AnimationMixer
    rig._proc = createProceduralState((n) => {
      const sanitized = THREE.PropertyBinding.sanitizeNodeName(n);
      return modelRoot.getObjectByName(sanitized) ?? modelRoot.getObjectByName(n) ?? null;
    });

    const mixer = new THREE.AnimationMixer(modelRoot);
    rig._mixer = mixer;
    rig._actions = {};

    for (const clip of template.animations) {
      const key = clip.name as StudentAnimId;
      rig._actions[key] = mixer.clipAction(clip);
    }

    // Start playing whatever mode is currently active (e.g. idle, walk, celebrate)
    const resolved = resolveGlbClip(rig._activeMode);
    playClipOnRig(rig, resolved.clipId, resolved.loop, resolved.timeScale, true);
    mixer.update(0);
  };

  if (USE_CHIBI) {
    const chibi = buildChibiStudent({
      tier,
      bodyStyle: custom.bodyStyle,
      skin: custom.skinTone || variant.skinTone,
      // hijab cloth colour belongs to the variant, never to a stale saved hair colour
      hair: custom.bodyStyle === 'hijab' ? variant.hairColor : custom.hairColor || variant.hairColor,
      hairStyle: chibiHairForModel(variant.kenneyModel, custom.bodyStyle),
      accent: variant.accent,
      accessory: custom.headgear && custom.headgear !== 'none' ? undefined : custom.accessory,
    });
    attachGlbTemplate({
      scene: chibi.scene,
      animations: chibi.animations,
      minY: 0,
      height: chibi.height,
      isKenney: false,
      isChibi: true,
      geometries: chibi.geometries,
    });
    return rig;
  }

  const cached = getCachedStudentGlb(modelKey);
  if (cached) {
    attachGlbTemplate(cached);
  } else {
    void loadStudentGlb(modelKey)
      .then(attachGlbTemplate)
      .catch((err) => {
        console.warn(`[buildStudent3D] gagal memuat GLB ${modelKey}:`, err);
      });
  }

  return rig;
}

/**
 * Sets the aura color on the 3D student rig for Jurus / HP Heal / SP Charge / Victory VFX.
 */
export function setStudentAuraColor(rig: Student3DRig, colorHex: number) {
  rig.auraMaterials.forEach((m) => m.color.setHex(colorHex));
}

/**
 * Advances the Blender GLB skeletal AnimationMixer and crossfades smoothly between
 * all 13 native Blender clips + combat/victory aura effects.
 */
export function animateStudent3D(
  rig: Student3DRig,
  elapsed: number,
  mode: Student3DAnimMode,
  runSpeedFactor = 1
) {
  const delta =
    rig._lastElapsed === null
      ? 1 / 60
      : Math.min(Math.max(elapsed - rig._lastElapsed, 0), 0.1);
  rig._lastElapsed = elapsed;

  const modeChanged = rig._activeMode !== mode;
  rig._activeMode = mode;

  const resolved = resolveGlbClip(mode);
  const speedScale =
    mode === 'walk' || mode === 'run'
      ? resolved.timeScale * Math.max(0.65, runSpeedFactor)
      : resolved.timeScale;

  if (rig._mixer) {
    if (modeChanged || rig._activeClip !== resolved.clipId) {
      playClipOnRig(rig, resolved.clipId, resolved.loop, speedScale, false);
      if (rig._proc && modeChanged && mode !== 'walk' && mode !== 'run' && mode !== 'idle') {
        kickSquash(rig._proc, mode === 'jump' || mode === 'attack' || mode === 'ultimate' ? 1 : 0.6);
      }
    } else if (rig._activeClip && rig._actions[rig._activeClip]) {
      rig._actions[rig._activeClip]!.setEffectiveTimeScale(speedScale);
    }
    rig._mixer.update(delta);
  }

  // Subtle combat/aura body polish layered cleanly over skeletal animation
  rig.bodyRoot.position.y = 0;
  rig.bodyRoot.rotation.set(0, 0, 0);

  if (mode === 'ultimate') {
    rig.bodyRoot.position.y = 0.18 + Math.sin(elapsed * 7) * 0.08;
    rig.ultimateAura.visible = true;
    rig.ultimateAura.rotation.y = elapsed * 4.4;
    const pulse = 1 + Math.sin(elapsed * 8) * 0.12;
    rig.ultimateAura.scale.set(pulse, 1, pulse);
  } else if (mode === 'skill' || mode === 'heal') {
    rig.ultimateAura.visible = true;
    rig.ultimateAura.rotation.y = elapsed * 3.1;
    const pulse = 1 + Math.sin(elapsed * 6.5) * 0.08;
    rig.ultimateAura.scale.set(pulse, 1, pulse);
  } else if (mode === 'victory' || mode === 'celebrate') {
    rig.ultimateAura.visible = true;
    rig.ultimateAura.rotation.y = elapsed * 2.4;
    rig.ultimateAura.scale.set(1, 1, 1);
  } else if (mode === 'hurt') {
    rig.bodyRoot.rotation.z = Math.sin(elapsed * 22) * 0.06;
    rig.ultimateAura.visible = false;
  } else {
    rig.ultimateAura.visible = false;
  }

  if (rig._proc && rig._mixer) {
    applyProceduralLayer(
      rig._proc,
      rig.group,
      rig.bodyRoot,
      elapsed,
      delta,
      mode,
      rig._activeClip ?? 'idle'
    );
  }
}

export function getStudentCharacterName(tier: SchoolTier, bodyStyle: BodyStyle): string {
  return STUDENT_CHARACTERS[resolveStudentCharacterId(tier, bodyStyle)].name;
}
