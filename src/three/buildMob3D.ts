import * as THREE from 'three';
import type { ArcId } from '../types/game';
import { createContactShadow } from './engine';
import { animateGhostBody, buildGhostBody, GHOST_LOD_COLORS, isGhostKind, type GhostKind } from './buildGhost3D';

export type MobArchetype =
  | 'wild_boar'
  | 'jungle_monkey'
  | 'giant_crab'
  | 'desert_scorpion'
  | 'sand_cobra'
  | 'pirate_bandit'
  | 'stone_golem'
  | 'sky_wyvern'
  | GhostKind;

export interface MobTemplate {
  archetype: MobArchetype;
  name: string;
  category: 'Hewan Liar' | 'Monster Pulau' | 'Penjahat Perompak' | 'Hantu Nusantara';
  /** Warna utama pengganti (hantu daerah yang memakai model sama, mis. Kuyang dari Leyak). */
  tint?: number;
  rewardCoins: number;
  atkBuff: number;
  patrolRadius: number;
  speed: number;
  aggroRange: number;
  scale: number;
}

export type Mob3DLodMode = 'full' | 'mid' | 'simple';

export interface Mob3DRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  lodSimpleGroup: THREE.Group;
  headPivot: THREE.Group;
  limbs: THREE.Object3D[];
  wingsOrTail: THREE.Object3D[];
  alertBadge: THREE.Mesh;
  hitMaterials: THREE.MeshStandardMaterial[];
  shadowMeshes: THREE.Mesh[];
  lodMode: Mob3DLodMode;
  livesGroup: THREE.Group;
  lifePips: THREE.Mesh[];
  lastMaxHits: number;
  lastRemainingHits: number;
  archetype: MobArchetype;
}

const SIMPLE_LOD_COLORS: Record<MobArchetype, { body: number; accent: number; y: number }> = {
  wild_boar: { body: 0x7c4a2d, accent: 0xf59e0b, y: 0.72 },
  jungle_monkey: { body: 0x92400e, accent: 0xdc2626, y: 0.85 },
  giant_crab: { body: 0xdc2626, accent: 0xf97316, y: 0.65 },
  desert_scorpion: { body: 0x7c2d12, accent: 0xa855f7, y: 0.68 },
  sand_cobra: { body: 0x15803d, accent: 0xfacc15, y: 0.9 },
  pirate_bandit: { body: 0x1e293b, accent: 0xb91c1c, y: 1.05 },
  stone_golem: { body: 0x64748b, accent: 0x38bdf8, y: 1.32 },
  sky_wyvern: { body: 0x0284c7, accent: 0x7dd3fc, y: 1.55 },
  ...GHOST_LOD_COLORS,
};

let sharedSimpleBodyGeo: THREE.SphereGeometry | null = null;
let sharedSimpleHeadGeo: THREE.SphereGeometry | null = null;
let sharedLifeBgGeo: THREE.BoxGeometry | null = null;
let sharedLifePipGeo: THREE.BoxGeometry | null = null;
let sharedLifeBgMat: THREE.MeshBasicMaterial | null = null;
let sharedLifeFullMat: THREE.MeshBasicMaterial | null = null;
let sharedLifeEmptyMat: THREE.MeshBasicMaterial | null = null;

function getSharedMobUtilityAssets() {
  if (!sharedSimpleBodyGeo) {
    sharedSimpleBodyGeo = new THREE.SphereGeometry(0.62, 6, 5);
    sharedSimpleHeadGeo = new THREE.SphereGeometry(0.32, 6, 5);
    sharedLifeBgGeo = new THREE.BoxGeometry(0.84, 0.24, 0.06);
    sharedLifePipGeo = new THREE.BoxGeometry(0.34, 0.14, 0.08);
    sharedLifeBgMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    sharedLifeFullMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    sharedLifeEmptyMat = new THREE.MeshBasicMaterial({ color: 0x475569 });
  }
  return {
    bodyGeo: sharedSimpleBodyGeo,
    headGeo: sharedSimpleHeadGeo!,
    lifeBgGeo: sharedLifeBgGeo!,
    lifePipGeo: sharedLifePipGeo!,
    lifeBgMat: sharedLifeBgMat!,
    lifeFullMat: sharedLifeFullMat!,
    lifeEmptyMat: sharedLifeEmptyMat!,
  };
}

function createDragonWingGeo(span = 1.72, chord = 0.96): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(span * 0.42, chord * 0.45);
  shape.lineTo(span, chord * 0.28);
  shape.quadraticCurveTo(span * 0.78, -chord * 0.08, span * 0.68, -chord * 0.42);
  shape.quadraticCurveTo(span * 0.45, -chord * 0.16, span * 0.34, -chord * 0.48);
  shape.quadraticCurveTo(span * 0.18, -chord * 0.22, 0, -chord * 0.36);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: false,
  });
}

function createSaberGeo(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.11, 0.08);
  shape.quadraticCurveTo(0.18, 0.56, 0.05, 0.96);
  shape.lineTo(0, 1.04);
  shape.quadraticCurveTo(-0.04, 0.52, -0.02, 0.04);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 1,
  });
}

export function getBiomeMobRoster(arcId: ArcId, levelNumber: number): MobTemplate[] {
  const coinScale = 12 + Math.floor(levelNumber * 1.5);

  if (arcId === 'pantai_cakrawala') {
    return [
      { archetype: 'wild_boar', name: 'Babi Hutan Liar', category: 'Hewan Liar', rewardCoins: coinScale, atkBuff: 6, patrolRadius: 9, speed: 4.8, aggroRange: 10, scale: 1.05 },
      { archetype: 'jungle_monkey', name: 'Monyet Bajak Laut', category: 'Hewan Liar', rewardCoins: coinScale + 2, atkBuff: 6, patrolRadius: 10, speed: 5.2, aggroRange: 11, scale: 1.0 },
      { archetype: 'giant_crab', name: 'Kepiting Karang Raksasa', category: 'Hewan Liar', rewardCoins: coinScale + 4, atkBuff: 8, patrolRadius: 8, speed: 4.2, aggroRange: 9.5, scale: 1.1 },
      { archetype: 'pirate_bandit', name: 'Perompak Pantai', category: 'Penjahat Perompak', rewardCoins: coinScale + 6, atkBuff: 10, patrolRadius: 11, speed: 5.0, aggroRange: 12, scale: 1.05 },
      { archetype: 'wild_boar', name: 'Babi Rimba Bertaring', category: 'Hewan Liar', rewardCoins: coinScale + 3, atkBuff: 7, patrolRadius: 10, speed: 5.0, aggroRange: 10.5, scale: 1.15 },
      { archetype: 'jungle_monkey', name: 'Monyet Penjaga Kelapa', category: 'Hewan Liar', rewardCoins: coinScale + 2, atkBuff: 6, patrolRadius: 9, speed: 5.3, aggroRange: 10, scale: 0.98 },
      { archetype: 'pirate_bandit', name: 'Kroko Perompak Timur', category: 'Penjahat Perompak', rewardCoins: coinScale + 8, atkBuff: 10, patrolRadius: 10, speed: 5.1, aggroRange: 12, scale: 1.1 },
      { archetype: 'giant_crab', name: 'Kepiting Capit Emas', category: 'Monster Pulau', rewardCoins: coinScale + 10, atkBuff: 10, patrolRadius: 8, speed: 4.4, aggroRange: 10, scale: 1.2 },
    ];
  }

  if (arcId === 'gurun_aksara') {
    return [
      { archetype: 'desert_scorpion', name: 'Kalajengking Gurun', category: 'Hewan Liar', rewardCoins: coinScale + 3, atkBuff: 7, patrolRadius: 10, speed: 5.0, aggroRange: 11, scale: 1.1 },
      { archetype: 'sand_cobra', name: 'Ular Kobra Pasir', category: 'Hewan Liar', rewardCoins: coinScale + 4, atkBuff: 8, patrolRadius: 9, speed: 4.8, aggroRange: 10.5, scale: 1.1 },
      { archetype: 'pirate_bandit', name: 'Penyamun Gurun', category: 'Penjahat Perompak', rewardCoins: coinScale + 6, atkBuff: 9, patrolRadius: 12, speed: 5.2, aggroRange: 12, scale: 1.05 },
      { archetype: 'stone_golem', name: 'Golem Batu Kuno', category: 'Monster Pulau', rewardCoins: coinScale + 10, atkBuff: 12, patrolRadius: 8, speed: 4.0, aggroRange: 10, scale: 1.15 },
      { archetype: 'desert_scorpion', name: 'Kalajengking Sengat Emas', category: 'Hewan Liar', rewardCoins: coinScale + 5, atkBuff: 8, patrolRadius: 10, speed: 5.1, aggroRange: 11, scale: 1.2 },
      { archetype: 'sand_cobra', name: 'Kobra Penjaga Oasis', category: 'Hewan Liar', rewardCoins: coinScale + 4, atkBuff: 7, patrolRadius: 9, speed: 4.9, aggroRange: 10, scale: 1.15 },
      { archetype: 'wild_boar', name: 'Babi Hutan Sabana', category: 'Hewan Liar', rewardCoins: coinScale + 3, atkBuff: 7, patrolRadius: 11, speed: 5.2, aggroRange: 10.5, scale: 1.08 },
      { archetype: 'pirate_bandit', name: 'Pengintai Perompak Pasir', category: 'Penjahat Perompak', rewardCoins: coinScale + 8, atkBuff: 10, patrolRadius: 11, speed: 5.3, aggroRange: 12, scale: 1.08 },
    ];
  }

  if (arcId === 'kota_kanal') {
    return [
      { archetype: 'pirate_bandit', name: 'Perompak Dermaga', category: 'Penjahat Perompak', rewardCoins: coinScale + 6, atkBuff: 9, patrolRadius: 11, speed: 5.2, aggroRange: 12, scale: 1.06 },
      { archetype: 'giant_crab', name: 'Kepiting Baja Kanal', category: 'Hewan Liar', rewardCoins: coinScale + 5, atkBuff: 8, patrolRadius: 9, speed: 4.5, aggroRange: 10, scale: 1.15 },
      { archetype: 'jungle_monkey', name: 'Monyet Pencuri Pasar', category: 'Hewan Liar', rewardCoins: coinScale + 4, atkBuff: 7, patrolRadius: 11, speed: 5.5, aggroRange: 11, scale: 1.02 },
      { archetype: 'stone_golem', name: 'Automaton Penjaga Jembatan', category: 'Monster Pulau', rewardCoins: coinScale + 10, atkBuff: 12, patrolRadius: 8, speed: 4.1, aggroRange: 10.5, scale: 1.18 },
      { archetype: 'pirate_bandit', name: 'Bajak Laut Kanal', category: 'Penjahat Perompak', rewardCoins: coinScale + 8, atkBuff: 10, patrolRadius: 12, speed: 5.3, aggroRange: 12, scale: 1.1 },
      { archetype: 'sand_cobra', name: 'Ular Air Pelabuhan', category: 'Hewan Liar', rewardCoins: coinScale + 5, atkBuff: 8, patrolRadius: 9, speed: 4.9, aggroRange: 10, scale: 1.08 },
      { archetype: 'stone_golem', name: 'Golem Batu Dermaga', category: 'Monster Pulau', rewardCoins: coinScale + 10, atkBuff: 11, patrolRadius: 8, speed: 4.2, aggroRange: 10, scale: 1.12 },
      { archetype: 'pirate_bandit', name: 'Kapten Kecil Penjarah', category: 'Penjahat Perompak', rewardCoins: coinScale + 12, atkBuff: 12, patrolRadius: 10, speed: 5.4, aggroRange: 12.5, scale: 1.15 },
    ];
  }

  return [
    { archetype: 'sky_wyvern', name: 'Naga Awan Liar', category: 'Monster Pulau', rewardCoins: coinScale + 8, atkBuff: 10, patrolRadius: 12, speed: 5.6, aggroRange: 13, scale: 1.12 },
    { archetype: 'stone_golem', name: 'Golem Marmer Langit', category: 'Monster Pulau', rewardCoins: coinScale + 10, atkBuff: 12, patrolRadius: 9, speed: 4.3, aggroRange: 11, scale: 1.2 },
    { archetype: 'pirate_bandit', name: 'Perompak Awan', category: 'Penjahat Perompak', rewardCoins: coinScale + 8, atkBuff: 10, patrolRadius: 11, speed: 5.4, aggroRange: 12.5, scale: 1.08 },
    { archetype: 'sky_wyvern', name: 'Wyvern Badai Biru', category: 'Monster Pulau', rewardCoins: coinScale + 10, atkBuff: 11, patrolRadius: 13, speed: 5.8, aggroRange: 13, scale: 1.2 },
    { archetype: 'jungle_monkey', name: 'Monyet Petir Langit', category: 'Hewan Liar', rewardCoins: coinScale + 6, atkBuff: 8, patrolRadius: 11, speed: 5.6, aggroRange: 11.5, scale: 1.05 },
    { archetype: 'desert_scorpion', name: 'Kalajengking Kristal', category: 'Monster Pulau', rewardCoins: coinScale + 8, atkBuff: 10, patrolRadius: 10, speed: 5.1, aggroRange: 11, scale: 1.16 },
    { archetype: 'stone_golem', name: 'Penjaga Pilar Emas', category: 'Monster Pulau', rewardCoins: coinScale + 12, atkBuff: 12, patrolRadius: 8, speed: 4.4, aggroRange: 11, scale: 1.22 },
    { archetype: 'sky_wyvern', name: 'Naga Penjaga Puncak', category: 'Monster Pulau', rewardCoins: coinScale + 14, atkBuff: 14, patrolRadius: 11, speed: 5.7, aggroRange: 13, scale: 1.26 },
  ];
}

/**
 * Builds detailed sculpted articulated 3D roaming enemies (14–24 parts, grounded at y = 0).
 */
export function buildMob3D(archetype: MobArchetype, scale = 1, tint?: number): Mob3DRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  const headPivot = new THREE.Group();
  const limbs: THREE.Object3D[] = [];
  const wingsOrTail: THREE.Object3D[] = [];
  const hitMaterials: THREE.MeshStandardMaterial[] = [];

  const track = (m: THREE.MeshStandardMaterial) => {
    hitMaterials.push(m);
    return m;
  };

  group.add(createContactShadow(archetype === 'stone_golem' || archetype === 'sky_wyvern' ? 1.38 : 1.08));
  group.add(bodyPivot);

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.05,
    roughness: 0.2,
  });
  const redEyeMat = new THREE.MeshStandardMaterial({
    color: 0xff5555,
    emissive: 0xdc2626,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.26,
    metalness: 0.85,
  });

  let ghostHeight = 0;
  if (isGhostKind(archetype)) {
    ghostHeight = buildGhostBody(archetype, { bodyPivot, headPivot, limbs, wingsOrTail, track }, tint);
  } else if (archetype === 'wild_boar') {
    const furMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 }));
    const ridgeMat = track(new THREE.MeshStandardMaterial({ color: 0x2b1b10, roughness: 0.9 }));
    const tuskMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 });
    const snoutMat = new THREE.MeshStandardMaterial({ color: 0xc27a68, roughness: 0.7 });

    // Sculpted rounded barrel torso + shoulder hump
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 12), furMat);
    torso.scale.set(0.86, 0.72, 1.32);
    torso.position.y = 0.78;
    torso.castShadow = true;
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), ridgeMat);
    hump.scale.set(0.92, 0.85, 0.92);
    hump.position.set(0, 1.02, 0.34);
    bodyPivot.add(torso, hump);

    // Spiky bristle crest along spine
    for (let i = 0; i < 5; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 5), ridgeMat);
      spike.position.set(0, 1.32 - i * 0.05, 0.45 - i * 0.26);
      spike.rotation.x = -0.35;
      bodyPivot.add(spike);
    }

    // Head + Snout + Nostrils + Curved Twin Tusks + Ears
    headPivot.position.set(0, 0.86, 0.88);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.62, 0.64), furMat);
    head.castShadow = true;
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.34, 10), snoutMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.06, 0.42);
    [-0.08, 0.08].forEach((nx) => {
      const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), ridgeMat);
      nostril.position.set(nx, -0.06, 0.59);
      headPivot.add(nostril);
    });
    [-1, 1].forEach((side) => {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.52, 6), tuskMat);
      tusk.position.set(side * 0.28, 0.08, 0.42);
      tusk.rotation.set(0.58, 0, -side * 0.42);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 5), ridgeMat);
      ear.position.set(side * 0.3, 0.4, -0.05);
      ear.rotation.z = -side * 0.38;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), redEyeMat);
      eye.position.set(side * 0.24, 0.14, 0.3);
      headPivot.add(tusk, ear, eye);
    });
    headPivot.add(head, snout);
    bodyPivot.add(headPivot);

    // 4 Hooved legs
    const legCoords = [
      [-0.36, 0.48, 0.48],
      [0.36, 0.48, 0.48],
      [-0.36, 0.48, -0.52],
      [0.36, 0.48, -0.52],
    ];
    legCoords.forEach(([lx, ly, lz]) => {
      const piv = new THREE.Group();
      piv.position.set(lx, ly, lz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.42, 8), furMat);
      leg.position.y = -0.18;
      leg.castShadow = true;
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 8), ridgeMat);
      hoof.position.y = -0.41;
      piv.add(leg, hoof);
      bodyPivot.add(piv);
      limbs.push(piv);
    });

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.42, 6), ridgeMat);
    tail.position.set(0, 0.92, -0.92);
    tail.rotation.x = -0.7;
    bodyPivot.add(tail);
    wingsOrTail.push(tail);
  } else if (archetype === 'jungle_monkey') {
    const furMat = track(new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.85 }));
    const faceMat = new THREE.MeshStandardMaterial({ color: 0xe6b98a, roughness: 0.7 });
    const vestMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 }));
    const clubMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.78, 12), vestMat);
    torso.position.y = 0.86;
    torso.castShadow = true;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), faceMat);
    belly.position.set(0, 0.82, 0.17);
    belly.scale.set(0.88, 1.08, 0.62);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.12, 12), goldMat);
    belt.position.y = 0.56;
    bodyPivot.add(torso, belly, belt);

    headPivot.position.set(0, 1.46, 0.06);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), furMat);
    head.castShadow = true;
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), faceMat);
    muzzle.position.set(0, -0.05, 0.22);
    const bandana = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.15, 12), vestMat);
    bandana.position.y = 0.16;
    const bandanaKnot = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 5), vestMat);
    bandanaKnot.position.set(0.28, 0.14, -0.24);
    bandanaKnot.rotation.z = -0.8;
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), faceMat);
    earL.position.set(-0.35, 0.02, 0);
    const earR = earL.clone();
    earR.position.x = 0.35;
    const earring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12), goldMat);
    earring.position.set(0.38, -0.09, 0);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
    eyeL.position.set(-0.12, 0.06, 0.29);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.12;
    headPivot.add(head, muzzle, bandana, bandanaKnot, earL, earR, earring, eyeL, eyeR);
    bodyPivot.add(headPivot);

    // Arms (right holds studded wooden pirate club) & Legs
    const armL = new THREE.Group();
    armL.position.set(-0.42, 1.15, 0);
    const armLM = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.65, 8), furMat);
    armLM.position.y = -0.28;
    armL.add(armLM);

    const armR = new THREE.Group();
    armR.position.set(0.42, 1.15, 0);
    const armRM = armLM.clone();
    const club = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.055, 0.92, 8), clubMat);
    club.position.set(0.05, -0.58, 0.3);
    club.rotation.x = Math.PI / 2.6;
    const clubBand = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 10), goldMat);
    clubBand.position.set(0.05, -0.7, 0.56);
    armR.add(armRM, club, clubBand);

    const legL = new THREE.Group();
    legL.position.set(-0.18, 0.48, 0);
    const legLM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.48, 8), furMat);
    legLM.position.y = -0.24;
    legL.add(legLM);

    const legR = new THREE.Group();
    legR.position.set(0.18, 0.48, 0);
    legR.add(legLM.clone());

    bodyPivot.add(armL, armR, legL, legR);
    limbs.push(legL, legR, armL, armR);

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.6, -0.32),
      new THREE.Vector3(0, 0.88, -0.86),
      new THREE.Vector3(0, 1.44, -0.78),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.06, 6, false), furMat);
    bodyPivot.add(tail);
    wingsOrTail.push(tail);
  } else if (archetype === 'giant_crab') {
    const shellMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.28 }));
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.72 });
    const clawMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.28, metalness: 0.34 }));

    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.88, 16, 12), shellMat);
    shell.scale.set(1.38, 0.62, 1.08);
    shell.position.y = 0.7;
    shell.castShadow = true;
    const under = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.7, 0.28, 12), bellyMat);
    under.position.y = 0.42;
    bodyPivot.add(shell, under);

    // Armored dorsal coral ridges
    for (let i = -2; i <= 2; i++) {
      const knob = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 5), goldMat);
      knob.position.set(i * 0.32, 1.15 - Math.abs(i) * 0.08, -0.1);
      bodyPivot.add(knob);
    }

    // Eye stalks
    headPivot.position.set(0, 0.94, 0.68);
    [-0.3, 0.3].forEach((ex) => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.42, 6), shellMat);
      stalk.position.set(ex, 0.2, 0);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), eyeMat);
      eye.position.set(ex, 0.42, 0.04);
      headPivot.add(stalk, eye);
    });
    bodyPivot.add(headPivot);

    // 2 Giant Articulated Twin-Jaw Pincers
    [-1, 1].forEach((side) => {
      const clawArm = new THREE.Group();
      clawArm.position.set(side * 0.98, 0.68, 0.56);
      const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.64), clawMat);
      forearm.position.set(side * 0.12, 0, 0.32);
      const upperPincer = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.74, 6), clawMat);
      upperPincer.rotation.x = Math.PI / 2 - 0.15;
      upperPincer.position.set(side * 0.14, 0.14, 0.88);
      upperPincer.castShadow = true;
      const lowerPincer = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58, 6), goldMat);
      lowerPincer.rotation.x = Math.PI / 2 + 0.2;
      lowerPincer.position.set(side * 0.14, -0.12, 0.82);
      clawArm.add(forearm, upperPincer, lowerPincer);
      bodyPivot.add(clawArm);
      wingsOrTail.push(clawArm);
    });

    // 6 Scuttling Jointed Legs
    [-0.45, 0, 0.45].forEach((lz) => {
      [-1, 1].forEach((side) => {
        const leg = new THREE.Group();
        leg.position.set(side * 0.9, 0.46, lz);
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.04, 0.82, 6), shellMat);
        seg.rotation.z = side * 0.68;
        seg.position.set(side * 0.28, -0.22, 0);
        leg.add(seg);
        bodyPivot.add(leg);
        limbs.push(leg);
      });
    });
  } else if (archetype === 'desert_scorpion') {
    const carapaceMat = track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.3, metalness: 0.42 }));
    const plateTrimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.75 });
    const venomMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 1.25,
      roughness: 0.18,
    });

    // Segmented armored thorax plates
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.95 - i * 0.1, 0.42, 0.54), carapaceMat);
      seg.position.set(0, 0.55, 0.44 - i * 0.48);
      seg.castShadow = true;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.98 - i * 0.1, 0.09, 0.14), plateTrimMat);
      trim.position.set(0, 0.76, 0.44 - i * 0.48);
      bodyPivot.add(seg, trim);
    }

    headPivot.position.set(0, 0.65, 0.76);
    [-0.22, 0.22].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), redEyeMat);
      eye.position.set(ex, 0.08, 0.08);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Overhead Segmented Venom Stinger Tail
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.68, -0.72);
    const tailPts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.58, -0.6),
      new THREE.Vector3(0, 1.38, -0.45),
      new THREE.Vector3(0, 1.6, 0.32),
    ];
    const tailMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts), 18, 0.15, 8, false),
      carapaceMat
    );
    tailMesh.castShadow = true;
    const venomSac = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), venomMat);
    venomSac.position.set(0, 1.56, 0.32);
    const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.52, 8), venomMat);
    stinger.position.set(0, 1.44, 0.56);
    stinger.rotation.x = Math.PI * 0.72;
    tailPivot.add(tailMesh, venomSac, stinger);
    bodyPivot.add(tailPivot);
    wingsOrTail.push(tailPivot);

    // Twin Serrated Pincers & 6 Legs
    [-1, 1].forEach((side) => {
      const pincerG = new THREE.Group();
      pincerG.position.set(side * 0.62, 0.54, 0.9);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.74), carapaceMat);
      const tipA = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.44, 5), plateTrimMat);
      tipA.rotation.x = Math.PI / 2;
      tipA.position.set(-side * 0.08, 0, 0.52);
      const tipB = tipA.clone();
      tipB.position.x = side * 0.1;
      pincerG.add(arm, tipA, tipB);
      pincerG.rotation.y = -side * 0.25;
      bodyPivot.add(pincerG);
      wingsOrTail.push(pincerG);
    });
    [-0.45, 0, 0.45].forEach((lz) => {
      [-1, 1].forEach((side) => {
        const leg = new THREE.Group();
        leg.position.set(side * 0.52, 0.42, lz);
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.035, 0.72, 6), carapaceMat);
        seg.rotation.z = side * 0.72;
        seg.position.set(side * 0.25, -0.2, 0);
        leg.add(seg);
        bodyPivot.add(leg);
        limbs.push(leg);
      });
    });
  } else if (archetype === 'sand_cobra') {
    const scaleMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.42, metalness: 0.22 }));
    const hoodMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 }));
    const patternMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

    const coil1 = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.19, 10, 22), scaleMat);
    coil1.rotation.x = Math.PI / 2;
    coil1.position.y = 0.2;
    coil1.castShadow = true;
    const coil2 = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.16, 10, 18), scaleMat);
    coil2.rotation.x = Math.PI / 2;
    coil2.position.y = 0.48;
    const rattle = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 6), hoodMat);
    rattle.position.set(-0.56, 0.34, -0.3);
    rattle.rotation.z = 0.6;
    bodyPivot.add(coil1, coil2, rattle);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.2, 10), scaleMat);
    neck.position.set(0, 1.04, 0.15);
    neck.rotation.x = 0.18;
    neck.castShadow = true;
    bodyPivot.add(neck);

    headPivot.position.set(0, 1.6, 0.28);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 12), hoodMat);
    hood.scale.set(1.22, 1.32, 0.24);
    hood.position.set(0, -0.05, -0.06);
    const hoodMark = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), patternMat);
    hoodMark.scale.set(1.1, 1.4, 0.22);
    hoodMark.position.set(0, -0.02, -0.18);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.6), scaleMat);
    snout.position.set(0, 0.08, 0.22);
    [-0.14, 0.14].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), redEyeMat);
      eye.position.set(ex, 0.16, 0.38);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.16, 5), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      fang.rotation.x = Math.PI;
      fang.position.set(ex * 0.72, -0.06, 0.46);
      headPivot.add(eye, fang);
    });
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.38), redEyeMat);
    tongue.position.set(0, 0.0, 0.64);
    headPivot.add(hood, hoodMark, snout, tongue);
    bodyPivot.add(headPivot);
    wingsOrTail.push(headPivot);
  } else if (archetype === 'pirate_bandit') {
    // Detailed Corsair Raider with Tricorn Hat, Gold-Buckled Sash, Shoulder Pauldron & Curved Saber
    const coatMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 }));
    const stripeMat = track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.62 }));
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfa77d, roughness: 0.65 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.88, 10), stripeMat);
    torso.position.y = 1.18;
    torso.castShadow = true;
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.78, 10, 1, true, Math.PI * 0.25, Math.PI * 1.5), coatMat);
    coat.position.y = 1.02;
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.18, 12), coatMat);
    sash.position.y = 0.78;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.08), goldMat);
    buckle.position.set(0, 0.78, 0.44);
    bodyPivot.add(torso, coat, sash, buckle);

    headPivot.position.set(0, 1.85, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), skinMat);
    head.castShadow = true;
    const bandana = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), stripeMat);
    bandana.position.y = 0.04;
    // Pirate Tricorn Hat
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.6, 0.07, 6), coatMat);
    hatBrim.position.y = 0.24;
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.26, 6), coatMat);
    hatCrown.position.y = 0.38;
    const hatEmblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), goldMat);
    hatEmblem.position.set(0, 0.36, 0.34);

    const eyepatch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.06), coatMat);
    eyepatch.position.set(-0.11, 0.03, 0.3);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    eyeR.position.set(0.11, 0.03, 0.3);
    headPivot.add(head, bandana, hatBrim, hatCrown, hatEmblem, eyepatch, eyeR);
    bodyPivot.add(headPivot);

    const legL = new THREE.Group();
    legL.position.set(-0.2, 0.72, 0);
    const legLM = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.72, 8), coatMat);
    legLM.position.y = -0.36;
    legL.add(legLM);

    const legR = new THREE.Group();
    legR.position.set(0.2, 0.72, 0);
    legR.add(legLM.clone());

    const armL = new THREE.Group();
    armL.position.set(-0.52, 1.5, 0);
    const armLM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.64, 8), stripeMat);
    armLM.position.y = -0.3;
    armL.add(armLM);

    const armR = new THREE.Group();
    armR.position.set(0.52, 1.5, 0);
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), goldMat);
    const armRM = armLM.clone();
    const saber = new THREE.Mesh(createSaberGeo(), steelMat);
    saber.position.set(0, -0.58, 0.2);
    saber.rotation.x = Math.PI / 2.2;
    saber.castShadow = true;
    const hilt = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 10), goldMat);
    hilt.position.set(0, -0.58, 0.18);
    armR.add(pauldron, armRM, saber, hilt);

    bodyPivot.add(legL, legR, armL, armR);
    limbs.push(legL, legR, armL, armR);
  } else if (archetype === 'stone_golem') {
    const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }));
    const runeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.45,
      roughness: 0.18,
    });

    const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.92, 0), rockMat);
    chest.position.y = 1.44;
    chest.castShadow = true;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), runeMat);
    core.position.set(0, 1.44, 0.78);
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 6, 8), goldMat);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = 1.98;
    bodyPivot.add(chest, core, collarRing);

    // Crystal spines along back
    [-0.45, 0, 0.45].forEach((sx, idx) => {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68 - Math.abs(sx) * 0.2, 5), runeMat);
      crystal.position.set(sx, 2.08 + (idx === 1 ? 0.18 : 0), -0.45);
      crystal.rotation.x = -0.35;
      bodyPivot.add(crystal);
    });

    headPivot.position.set(0, 2.28, 0.08);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.54, 0.64), rockMat);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.08), runeMat);
    visor.position.set(0, 0.04, 0.34);
    headPivot.add(head, visor);
    bodyPivot.add(headPivot);

    [-1, 1].forEach((side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.46, 0.8, 0);
      const legM = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.8, 0.48), rockMat);
      legM.position.y = -0.4;
      leg.add(legM);
      bodyPivot.add(leg);
      limbs.push(leg);
    });
    [-1, 1].forEach((side) => {
      const arm = new THREE.Group();
      arm.position.set(side * 1.12, 1.76, 0);
      const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), rockMat);
      const armM = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), rockMat);
      armM.scale.set(0.95, 1.65, 0.95);
      armM.position.y = -0.62;
      armM.castShadow = true;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 6, 8), runeMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = -0.68;
      arm.add(shoulder, armM, band);
      bodyPivot.add(arm);
      limbs.push(arm);
    });
  } else {
    // sky_wyvern — Sculpted Sky Dragon with Extruded Scalloped Membrane Wings & Horned Crest
    const scaleMat = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.34 }));
    const wingMat = track(new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.42,
      metalness: 0.18,
      side: THREE.DoubleSide,
    }));

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.18, 8, 12), scaleMat);
    body.rotation.x = Math.PI / 2.2;
    body.position.y = 1.65;
    body.castShadow = true;
    const chestPlate = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), goldMat);
    chestPlate.scale.set(0.9, 0.7, 1.35);
    chestPlate.position.set(0, 1.52, 0.25);
    bodyPivot.add(body, chestPlate);

    headPivot.position.set(0, 2.08, 0.92);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.92, 6), scaleMat);
    head.rotation.x = Math.PI / 2;
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.56), goldMat);
    jaw.position.set(0, -0.14, 0.16);
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.54, 6), goldMat);
      horn.position.set(side * 0.2, 0.26, -0.24);
      horn.rotation.set(-0.62, 0, -side * 0.25);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), eyeMat);
      eye.position.set(side * 0.16, 0.08, 0.14);
      headPivot.add(horn, eye);
    });
    headPivot.add(head, jaw);
    bodyPivot.add(headPivot);

    // Flapping Scalloped Dragon Wings
    const wingGeo = createDragonWingGeo(1.78, 0.96);
    [-1, 1].forEach((side) => {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 0.36, 1.84, 0.12);
      const wing = new THREE.Mesh(wingGeo, wingMat);
      wing.rotation.x = Math.PI / 2;
      wing.scale.x = side;
      wing.castShadow = true;
      const wingRib = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 1.68, 6), scaleMat);
      wingRib.rotation.z = side * (Math.PI / 2);
      wingRib.position.set(side * 0.82, 0.02, 0.18);
      wingPivot.add(wing, wingRib);
      bodyPivot.add(wingPivot);
      wingsOrTail.push(wingPivot);
    });

    // Spiked Tail + Spade Tip
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.48, 6), scaleMat);
    tail.rotation.x = -Math.PI / 2.1;
    tail.position.set(0, 1.48, -1.2);
    const tailTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
    tailTip.scale.set(1.2, 0.3, 1.5);
    tailTip.position.set(0, 1.38, -1.94);
    bodyPivot.add(tail, tailTip);
  }

  // Floating alert diamond above enemy (bright red when chasing player)
  const alertY = ghostHeight
    ? ghostHeight + 0.35
    : archetype === 'stone_golem' || archetype === 'sky_wyvern'
    ? 3.2
    : 2.45;
  const alertBadge = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    })
  );
  alertBadge.position.y = alertY;
  group.add(alertBadge);

  // Lightweight distant-LOD proxy (2 low-poly meshes, zero shadows) for smooth 20-mob mobile FPS
  const shared = getSharedMobUtilityAssets();
  const lodPalette = SIMPLE_LOD_COLORS[archetype];
  const lodSimpleGroup = new THREE.Group();
  const simpleBody = new THREE.Mesh(
    shared.bodyGeo,
    new THREE.MeshLambertMaterial({ color: lodPalette.body })
  );
  simpleBody.position.y = lodPalette.y;
  simpleBody.scale.set(1.0, archetype === 'giant_crab' ? 0.65 : 1.05, 1.15);
  const simpleHead = new THREE.Mesh(
    shared.headGeo,
    new THREE.MeshLambertMaterial({ color: lodPalette.accent })
  );
  simpleHead.position.set(0, lodPalette.y + 0.56, 0.34);
  lodSimpleGroup.add(simpleBody, simpleHead);
  lodSimpleGroup.visible = false;
  group.add(lodSimpleGroup);

  // Overhead remaining-lives bar (shown for 2-hit strong enemies at Tahap 3)
  const livesGroup = new THREE.Group();
  livesGroup.position.y = alertY + 0.52;
  const lifeBg = new THREE.Mesh(shared.lifeBgGeo, shared.lifeBgMat);
  const pip0 = new THREE.Mesh(shared.lifePipGeo, shared.lifeFullMat);
  pip0.position.set(-0.2, 0, 0.02);
  const pip1 = new THREE.Mesh(shared.lifePipGeo, shared.lifeFullMat);
  pip1.position.set(0.2, 0, 0.02);
  livesGroup.add(lifeBg, pip0, pip1);
  livesGroup.visible = false;
  group.add(livesGroup);

  // Cache meshes that originally cast shadows so LOD switching avoids scene traversal
  const shadowMeshes: THREE.Mesh[] = [];
  bodyPivot.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.castShadow) {
      shadowMeshes.push(mesh);
    }
  });

  group.scale.setScalar(scale);
  return {
    group,
    bodyPivot,
    lodSimpleGroup,
    headPivot,
    limbs,
    wingsOrTail,
    alertBadge,
    hitMaterials,
    shadowMeshes,
    lodMode: 'full',
    livesGroup,
    lifePips: [pip0, pip1],
    lastMaxHits: 1,
    lastRemainingHits: 1,
    archetype,
  };
}

/**
 * Switches enemy 3D detail tier smoothly based on camera distance and device performance.
 * Keeps enemy count intact while cutting draw calls and shadow work for distant enemies.
 */
export function setMob3DLod(rig: Mob3DRig, mode: Mob3DLodMode) {
  if (rig.lodMode === mode) return;
  rig.lodMode = mode;
  if (mode === 'simple') {
    rig.bodyPivot.visible = false;
    rig.lodSimpleGroup.visible = true;
    for (let i = 0; i < rig.shadowMeshes.length; i++) {
      rig.shadowMeshes[i].castShadow = false;
    }
  } else {
    rig.bodyPivot.visible = true;
    rig.lodSimpleGroup.visible = false;
    const cast = mode === 'full';
    for (let i = 0; i < rig.shadowMeshes.length; i++) {
      rig.shadowMeshes[i].castShadow = cast;
    }
  }
}

/**
 * Updates the overhead remaining-lives bar above strong enemies (2 correct answers to defeat).
 */
export function setMob3DLives(rig: Mob3DRig, remainingHits: number, maxHits: number) {
  if (rig.lastMaxHits === maxHits && rig.lastRemainingHits === remainingHits) return;
  rig.lastMaxHits = maxHits;
  rig.lastRemainingHits = remainingHits;
  if (maxHits <= 1) {
    rig.livesGroup.visible = false;
    return;
  }
  const shared = getSharedMobUtilityAssets();
  rig.livesGroup.visible = true;
  for (let i = 0; i < rig.lifePips.length; i++) {
    rig.lifePips[i].material = i < remainingHits ? shared.lifeFullMat : shared.lifeEmptyMat;
  }
}

/**
 * Procedural animation for roaming beasts, monsters & pirate villains.
 */
export function animateMob3D(
  rig: Mob3DRig,
  t: number,
  state: 'patrol' | 'chase' | 'attack' | 'hurt',
  seed = 0
) {
  const time = t + seed * 1.7;
  const speedMul = state === 'chase' ? 12.5 : state === 'attack' ? 16 : 6.5;
  const stride = Math.sin(time * speedMul);

  rig.alertBadge.rotation.y = time * (state === 'chase' ? 5.5 : 2.2);
  const badgeMat = rig.alertBadge.material as THREE.MeshStandardMaterial;
  if (state === 'chase' || state === 'attack') {
    badgeMat.color.setHex(0xef4444);
    badgeMat.emissive.setHex(0xdc2626);
    badgeMat.emissiveIntensity = 1.6;
    rig.alertBadge.scale.setScalar(1.32);
  } else {
    badgeMat.color.setHex(0xf97316);
    badgeMat.emissive.setHex(0xea580c);
    badgeMat.emissiveIntensity = 0.7;
    rig.alertBadge.scale.setScalar(0.85);
  }

  if (rig.lodMode === 'simple') {
    rig.lodSimpleGroup.position.y = Math.abs(stride) * (state === 'chase' ? 0.14 : 0.07);
    return;
  }

  if (state === 'hurt') {
    rig.bodyPivot.rotation.x = -0.35;
    rig.hitMaterials.forEach((m) => {
      m.emissive.setHex(0xffffff);
      m.emissiveIntensity = 0.9;
    });
    return;
  }

  rig.hitMaterials.forEach((m) => {
    m.emissive.setHex(0x000000);
    m.emissiveIntensity = 0;
  });

  if (
    isGhostKind(rig.archetype) &&
    animateGhostBody(rig.archetype, rig.bodyPivot, rig.headPivot, rig.limbs, rig.wingsOrTail, time, state)
  ) {
    // Hantu punya gerak sendiri (melompat / melayang).
  } else if (rig.archetype === 'sky_wyvern') {
    rig.bodyPivot.position.y = Math.sin(time * 4.5) * 0.28;
    if (rig.wingsOrTail[0]) rig.wingsOrTail[0].rotation.z = Math.sin(time * 9.5) * 0.62;
    if (rig.wingsOrTail[1]) rig.wingsOrTail[1].rotation.z = -Math.sin(time * 9.5) * 0.62;
  } else if (rig.archetype === 'sand_cobra') {
    rig.headPivot.rotation.y = Math.sin(time * 4.2) * 0.35;
    rig.bodyPivot.position.y = Math.abs(Math.sin(time * 5.2)) * 0.08;
  } else {
    rig.bodyPivot.position.y = Math.abs(stride) * (state === 'chase' ? 0.16 : 0.08);
    rig.bodyPivot.rotation.x = state === 'attack' ? 0.32 : state === 'chase' ? 0.12 : 0;
    rig.limbs.forEach((limb, i) => {
      limb.rotation.x = (i % 2 === 0 ? stride : -stride) * (state === 'chase' ? 0.78 : 0.45);
    });
    rig.wingsOrTail.forEach((part, i) => {
      part.rotation.y = Math.sin(time * 5.5 + i) * 0.28;
    });
  }
}
