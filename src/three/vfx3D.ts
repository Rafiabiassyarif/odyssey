import * as THREE from 'three';
import { createContactShadow } from './engine';

export type Vfx3DKind =
  | 'item_gold'
  | 'item_hp'
  | 'item_sp'
  | 'item_atk'
  | 'checkpoint'
  | 'skirmish_win'
  | 'boss_victory';

interface ParticleSlot {
  active: boolean;
  age: number;
  maxAge: number;
  mode: 'fountain' | 'helix' | 'burst' | 'inward_up' | 'confetti';
  originX: number;
  originY: number;
  originZ: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  angle: number;
  radius: number;
  spinSpeed: number;
  baseScale: number;
  gravity: number;
  color: THREE.Color;
}

interface RingSlot {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  riseSpeed: number;
  spinSpeed: number;
}

export interface Vfx3DManager {
  emit: (kind: Vfx3DKind, x: number, y: number, z: number) => void;
  startVictoryBeacon: (x: number, y: number, z: number) => void;
  stopVictoryBeacon: () => void;
  update: (delta: number, elapsed: number) => void;
  dispose: () => void;
}

const MAX_PARTICLES = 180;
const MAX_RINGS = 12;

const _dummy = new THREE.Object3D();
const _zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
const _tmpColor = new THREE.Color();

/**
 * Pooled Three.js 3D Elemental VFX Engine (Zero GC inside render loop).
 * Renders distinct 3D particle bursts, expanding additive shockwave/rune rings,
 * dynamic point-light flashes, and boss-victory heaven beams.
 */
export function createVfx3DManager(scene: THREE.Scene): Vfx3DManager {
  const root = new THREE.Group();
  root.name = 'vfx3d_root';
  scene.add(root);

  // Instanced crystalline octahedron shard pool (additive glow, zero frustum popping)
  const shardGeo = new THREE.OctahedronGeometry(0.22, 0);
  const shardMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const instancedShards = new THREE.InstancedMesh(shardGeo, shardMat, MAX_PARTICLES);
  instancedShards.frustumCulled = false;
  instancedShards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const particles: ParticleSlot[] = [];
  for (let i = 0; i < MAX_PARTICLES; i++) {
    instancedShards.setMatrixAt(i, _zeroMatrix);
    instancedShards.setColorAt(i, _tmpColor.setHex(0xffffff));
    particles.push({
      active: false,
      age: 0,
      maxAge: 1,
      mode: 'fountain',
      originX: 0,
      originY: 0,
      originZ: 0,
      x: 0,
      y: -99,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      angle: 0,
      radius: 1,
      spinSpeed: 4,
      baseScale: 1,
      gravity: 5,
      color: new THREE.Color(0xffffff),
    });
  }
  instancedShards.instanceMatrix.needsUpdate = true;
  if (instancedShards.instanceColor) instancedShards.instanceColor.needsUpdate = true;
  root.add(instancedShards);

  // Pooled expanding additive Torus rings
  const ringGeo = new THREE.TorusGeometry(1.0, 0.085, 8, 36);
  const rings: RingSlot[] = [];
  for (let i = 0; i < MAX_RINGS; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.rotation.x = Math.PI / 2;
    mesh.visible = false;
    root.add(mesh);
    rings.push({
      mesh,
      mat,
      active: false,
      age: 0,
      maxAge: 0.8,
      startScale: 0.4,
      endScale: 5.0,
      riseSpeed: 0.4,
      spinSpeed: 2,
    });
  }

  // Reusable dynamic PointLight pulse (1 light total -> stays cleanly under light budget)
  const flashLight = new THREE.PointLight(0xfacc15, 0, 18, 1.6);
  flashLight.position.set(0, 2.5, 0);
  root.add(flashLight);
  let flashIntensity = 0;

  // Boss Victory Golden Heaven-Beam Spotlight + Continuous Celebratory Emitter
  const victoryBeamGeo = new THREE.CylinderGeometry(1.45, 2.3, 24, 20, 1, true);
  const victoryBeamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const victoryBeam = new THREE.Mesh(victoryBeamGeo, victoryBeamMat);
  victoryBeam.visible = false;
  root.add(victoryBeam);

  let victoryActive = false;
  let victoryOriginX = 0;
  let victoryOriginY = 0;
  let victoryOriginZ = 0;
  let victoryPulseAccum = 0;

  let nextParticleIdx = 0;
  let nextRingIdx = 0;

  const allocParticle = (): ParticleSlot => {
    const slot = particles[nextParticleIdx];
    nextParticleIdx = (nextParticleIdx + 1) % MAX_PARTICLES;
    return slot;
  };

  const spawnRing = (
    x: number,
    y: number,
    z: number,
    colorHex: number,
    startScale: number,
    endScale: number,
    maxAge: number,
    riseSpeed = 0.3,
    spinSpeed = 2.4
  ) => {
    const slot = rings[nextRingIdx];
    nextRingIdx = (nextRingIdx + 1) % MAX_RINGS;
    slot.active = true;
    slot.age = 0;
    slot.maxAge = maxAge;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.riseSpeed = riseSpeed;
    slot.spinSpeed = spinSpeed;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.92;
    slot.mesh.position.set(x, y, z);
    slot.mesh.scale.setScalar(startScale);
    slot.mesh.visible = true;
  };

  const triggerFlashLight = (x: number, y: number, z: number, colorHex: number, intensity: number) => {
    flashLight.position.set(x, y + 1.8, z);
    flashLight.color.setHex(colorHex);
    flashIntensity = intensity;
    flashLight.intensity = intensity;
  };

  const emit = (kind: Vfx3DKind, x: number, y: number, z: number) => {
    if (kind === 'item_gold') {
      // Golden Spark Fountain: rising spinning gold octahedrons + warm amber floor ring
      const palette = [0xfacc15, 0xf59e0b, 0xfef08a, 0xffffff];
      for (let i = 0; i < 28; i++) {
        const p = allocParticle();
        const ang = (i / 28) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 1.6 + Math.random() * 2.8;
        p.active = true;
        p.age = 0;
        p.maxAge = 0.85 + Math.random() * 0.5;
        p.mode = 'fountain';
        p.originX = x;
        p.originY = y + 0.6;
        p.originZ = z;
        p.x = x + Math.cos(ang) * 0.35;
        p.y = y + 0.7;
        p.z = z + Math.sin(ang) * 0.35;
        p.vx = Math.cos(ang) * spd;
        p.vy = 5.4 + Math.random() * 4.2;
        p.vz = Math.sin(ang) * spd;
        p.angle = ang;
        p.radius = 0.5;
        p.spinSpeed = 6 + Math.random() * 6;
        p.baseScale = 0.75 + Math.random() * 0.65;
        p.gravity = 9.5;
        p.color.setHex(palette[i % palette.length]);
      }
      spawnRing(x, y + 0.16, z, 0xf59e0b, 0.5, 4.2, 0.75, 0.25, 2.0);
      triggerFlashLight(x, y, z, 0xfacc15, 6.5);
    } else if (kind === 'item_hp') {
      // Emerald Vitality Helix: twin ascending green spiral ribbons around character
      const palette = [0x34d399, 0x10b981, 0xa7f3d0, 0x6ee7b7];
      for (let i = 0; i < 30; i++) {
        const p = allocParticle();
        const strand = i % 2;
        const ang = strand * Math.PI + (i / 30) * Math.PI * 2;
        p.active = true;
        p.age = 0;
        p.maxAge = 1.05 + Math.random() * 0.35;
        p.mode = 'helix';
        p.originX = x;
        p.originY = y + 0.25 + (i / 30) * 0.6;
        p.originZ = z;
        p.angle = ang;
        p.radius = 1.15 + (i % 3) * 0.18;
        p.x = x + Math.cos(ang) * p.radius;
        p.y = p.originY;
        p.z = z + Math.sin(ang) * p.radius;
        p.vx = 0;
        p.vy = 2.8 + Math.random() * 1.1;
        p.vz = 0;
        p.spinSpeed = 5.2;
        p.baseScale = 0.7 + Math.random() * 0.55;
        p.gravity = 0;
        p.color.setHex(palette[i % palette.length]);
      }
      spawnRing(x, y + 0.18, z, 0x34d399, 0.6, 3.1, 0.85, 1.4, -3.2);
      spawnRing(x, y + 0.65, z, 0xa7f3d0, 0.4, 2.4, 0.75, 2.0, 3.2);
      triggerFlashLight(x, y, z, 0x34d399, 5.5);
    } else if (kind === 'item_sp') {
      // Electric Cyan Arc Burst: shards snap inward then shoot upward rapidly
      const palette = [0x38bdf8, 0x22d3ee, 0xbae6fd, 0x0ea5e9];
      for (let i = 0; i < 28; i++) {
        const p = allocParticle();
        const ang = (i / 28) * Math.PI * 2;
        p.active = true;
        p.age = 0;
        p.maxAge = 0.9 + Math.random() * 0.3;
        p.mode = 'inward_up';
        p.originX = x;
        p.originY = y + 0.8 + (i % 4) * 0.25;
        p.originZ = z;
        p.angle = ang;
        p.radius = 2.4 + Math.random() * 0.7;
        p.x = x + Math.cos(ang) * p.radius;
        p.y = p.originY;
        p.z = z + Math.sin(ang) * p.radius;
        p.vx = 0;
        p.vy = 4.2 + Math.random() * 2.2;
        p.vz = 0;
        p.spinSpeed = 9.0;
        p.baseScale = 0.7 + Math.random() * 0.5;
        p.gravity = 0;
        p.color.setHex(palette[i % palette.length]);
      }
      spawnRing(x, y + 0.35, z, 0x38bdf8, 2.6, 0.45, 0.45, 0.8, 5.0);
      spawnRing(x, y + 0.5, z, 0x7dd3fc, 0.4, 3.8, 0.7, 1.5, -4.0);
      triggerFlashLight(x, y, z, 0x38bdf8, 6.2);
    } else if (kind === 'item_atk') {
      // Fiery Amber-Crimson Forge Flash
      const palette = [0xf97316, 0xef4444, 0xfbbf24, 0xfed7aa];
      for (let i = 0; i < 26; i++) {
        const p = allocParticle();
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.4 + Math.random() * 3.4;
        p.active = true;
        p.age = 0;
        p.maxAge = 0.75 + Math.random() * 0.35;
        p.mode = 'burst';
        p.originX = x;
        p.originY = y + 1.0;
        p.originZ = z;
        p.x = x;
        p.y = y + 1.0;
        p.z = z;
        p.vx = Math.cos(ang) * spd;
        p.vy = 2.8 + Math.random() * 4.0;
        p.vz = Math.sin(ang) * spd;
        p.angle = ang;
        p.radius = 0.6;
        p.spinSpeed = 10;
        p.baseScale = 0.85 + Math.random() * 0.65;
        p.gravity = 4.5;
        p.color.setHex(palette[i % palette.length]);
      }
      spawnRing(x, y + 0.25, z, 0xf97316, 0.5, 4.8, 0.62, 0.3, 4.0);
      triggerFlashLight(x, y, z, 0xf97316, 7.0);
    } else if (kind === 'checkpoint') {
      // Celestial Crystal Pillar Ignition: tall ascending cyan-gold spiral + dual counter-rotating ground rune rings
      const palette = [0x22d3ee, 0xfacc15, 0x67e8f9, 0xfef08a, 0xffffff];
      for (let i = 0; i < 48; i++) {
        const p = allocParticle();
        const ang = (i / 48) * Math.PI * 6;
        p.active = true;
        p.age = 0;
        p.maxAge = 1.45 + Math.random() * 0.55;
        p.mode = 'helix';
        p.originX = x;
        p.originY = y + 0.3 + (i / 48) * 1.4;
        p.originZ = z;
        p.angle = ang;
        p.radius = 1.55 + (i % 3) * 0.35;
        p.x = x + Math.cos(ang) * p.radius;
        p.y = p.originY;
        p.z = z + Math.sin(ang) * p.radius;
        p.vx = 0;
        p.vy = 5.2 + Math.random() * 2.8;
        p.vz = 0;
        p.spinSpeed = i % 2 === 0 ? 4.4 : -4.4;
        p.baseScale = 0.85 + Math.random() * 0.75;
        p.gravity = 0;
        p.color.setHex(palette[i % palette.length]);
      }
      spawnRing(x, y + 0.16, z, 0x22d3ee, 0.8, 7.8, 1.15, 0.12, 2.2);
      spawnRing(x, y + 0.32, z, 0xfacc15, 0.6, 5.8, 1.0, 0.65, -2.8);
      spawnRing(x, y + 1.2, z, 0x67e8f9, 1.0, 3.8, 0.9, 3.8, 3.4);
      triggerFlashLight(x, y + 1.5, z, 0x22d3ee, 9.0);
    } else if (kind === 'skirmish_win') {
      // Field Mob Victory: fiery orange-gold shockwave torus + scattered geometric elemental fragments
      const palette = [0xf97316, 0xfacc15, 0xfef08a, 0xfb923c, 0xffffff];
      for (let i = 0; i < 40; i++) {
        const p = allocParticle();
        const ang = Math.random() * Math.PI * 2;
        const elev = (Math.random() - 0.15) * 1.2;
        const spd = 3.2 + Math.random() * 5.6;
        p.active = true;
        p.age = 0;
        p.maxAge = 0.95 + Math.random() * 0.45;
        p.mode = 'burst';
        p.originX = x;
        p.originY = y + 1.2;
        p.originZ = z;
        p.x = x;
        p.y = y + 1.2;
        p.z = z;
        p.vx = Math.cos(ang) * Math.cos(elev) * spd;
        p.vy = Math.abs(Math.sin(elev)) * spd + 3.0;
        p.vz = Math.sin(ang) * Math.cos(elev) * spd;
        p.angle = ang;
        p.radius = 0.6;
        p.spinSpeed = 9 + Math.random() * 6;
        p.baseScale = 0.9 + Math.random() * 0.85;
        p.gravity = 8.8;
        p.color.setHex(palette[i % palette.length]);
      }
      spawnRing(x, y + 0.3, z, 0xf97316, 0.6, 6.8, 0.8, 0.15, 3.0);
      spawnRing(x, y + 0.85, z, 0xfacc15, 0.4, 4.6, 0.68, 1.4, -3.5);
      triggerFlashLight(x, y + 0.8, z, 0xf59e0b, 8.5);
    } else if (kind === 'boss_victory') {
      // Grand Triumph Supernova: multi-color celebratory 3D crystal confetti + twin golden shockwaves
      const palette = [0xfacc15, 0xfef08a, 0x34d399, 0x38bdf8, 0xf59e0b, 0xffffff];
      for (let i = 0; i < 58; i++) {
        const p = allocParticle();
        const ang = (i / 58) * Math.PI * 2 + Math.random() * 0.25;
        const spd = 1.8 + Math.random() * 4.4;
        p.active = true;
        p.age = 0;
        p.maxAge = 1.6 + Math.random() * 0.9;
        p.mode = 'confetti';
        p.originX = x;
        p.originY = y + 0.8;
        p.originZ = z;
        p.x = x + Math.cos(ang) * 0.5;
        p.y = y + 0.8 + Math.random() * 0.8;
        p.z = z + Math.sin(ang) * 0.5;
        p.vx = Math.cos(ang) * spd;
        p.vy = 5.5 + Math.random() * 5.2;
        p.vz = Math.sin(ang) * spd;
        p.angle = ang;
        p.radius = 0.7;
        p.spinSpeed = 7 + Math.random() * 7;
        p.baseScale = 0.95 + Math.random() * 0.75;
        p.gravity = 5.6;
        p.color.setHex(palette[i % palette.length]);
      }
      spawnRing(x, y + 0.2, z, 0xfacc15, 0.7, 7.2, 1.1, 0.2, 2.0);
      spawnRing(x, y + 0.75, z, 0x34d399, 0.5, 5.2, 0.95, 1.2, -2.5);
      triggerFlashLight(x, y + 1.4, z, 0xfacc15, 10.0);
    }
  };

  const startVictoryBeacon = (x: number, y: number, z: number) => {
    victoryActive = true;
    victoryOriginX = x;
    victoryOriginY = y;
    victoryOriginZ = z;
    victoryPulseAccum = 0;
    victoryBeam.position.set(x, y + 12, z);
    victoryBeam.visible = true;
    victoryBeamMat.opacity = 0.28;
    emit('boss_victory', x, y, z);
  };

  const stopVictoryBeacon = () => {
    victoryActive = false;
    victoryBeam.visible = false;
    victoryBeamMat.opacity = 0;
  };

  const update = (delta: number, elapsed: number) => {
    // 1. Update Victory Heaven-Beam & continuous confetti fountain
    if (victoryActive) {
      victoryBeam.rotation.y = elapsed * 0.9;
      victoryBeamMat.opacity = 0.22 + Math.sin(elapsed * 4.2) * 0.07;
      const beamScale = 1 + Math.sin(elapsed * 3.1) * 0.06;
      victoryBeam.scale.set(beamScale, 1, beamScale);

      victoryPulseAccum += delta;
      if (victoryPulseAccum >= 0.42) {
        victoryPulseAccum = 0;
        const palette = [0xfacc15, 0xfef08a, 0x34d399, 0x38bdf8];
        for (let i = 0; i < 8; i++) {
          const p = allocParticle();
          const ang = Math.random() * Math.PI * 2;
          const r = 0.6 + Math.random() * 1.9;
          p.active = true;
          p.age = 0;
          p.maxAge = 1.5 + Math.random() * 0.6;
          p.mode = 'helix';
          p.originX = victoryOriginX;
          p.originY = victoryOriginY + 0.2;
          p.originZ = victoryOriginZ;
          p.angle = ang;
          p.radius = r;
          p.x = victoryOriginX + Math.cos(ang) * r;
          p.y = victoryOriginY + 0.2;
          p.z = victoryOriginZ + Math.sin(ang) * r;
          p.vx = 0;
          p.vy = 3.2 + Math.random() * 2.0;
          p.vz = 0;
          p.spinSpeed = 2.6;
          p.baseScale = 0.72 + Math.random() * 0.55;
          p.gravity = 0;
          p.color.setHex(palette[i % palette.length]);
        }
      }
    }

    // 2. Update Instanced Shards
    let anyParticleActive = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) continue;

      p.age += delta;
      if (p.age >= p.maxAge) {
        p.active = false;
        instancedShards.setMatrixAt(i, _zeroMatrix);
        anyParticleActive = true;
        continue;
      }

      anyParticleActive = true;
      const t = p.age / p.maxAge;

      if (p.mode === 'helix') {
        const curAng = p.angle + p.spinSpeed * p.age;
        const curRad = p.radius * (1 - t * 0.28);
        p.x = p.originX + Math.cos(curAng) * curRad;
        p.y = p.originY + p.vy * p.age;
        p.z = p.originZ + Math.sin(curAng) * curRad;
      } else if (p.mode === 'inward_up') {
        const curAng = p.angle + p.spinSpeed * p.age;
        const curRad = p.radius * Math.max(0.12, 1 - t * 1.15);
        p.x = p.originX + Math.cos(curAng) * curRad;
        p.y = p.originY + p.vy * p.age * p.age * 1.4;
        p.z = p.originZ + Math.sin(curAng) * curRad;
      } else {
        p.vy -= p.gravity * delta;
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.z += p.vz * delta;
        if (p.y < 0.12) {
          p.y = 0.12;
          p.vy *= -0.35;
          p.vx *= 0.72;
          p.vz *= 0.72;
        }
      }

      const envelope = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
      const s = Math.max(0.01, p.baseScale * envelope);
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.rotation.set(p.age * p.spinSpeed, p.age * p.spinSpeed * 0.75, p.angle);
      _dummy.scale.set(s, s * (p.mode === 'confetti' ? 0.55 : 1.35), s);
      _dummy.updateMatrix();
      instancedShards.setMatrixAt(i, _dummy.matrix);
      instancedShards.setColorAt(i, p.color);
    }

    if (anyParticleActive) {
      instancedShards.instanceMatrix.needsUpdate = true;
      if (instancedShards.instanceColor) instancedShards.instanceColor.needsUpdate = true;
    }

    // 3. Update Pooled Rings
    for (let i = 0; i < MAX_RINGS; i++) {
      const r = rings[i];
      if (!r.active) continue;
      r.age += delta;
      if (r.age >= r.maxAge) {
        r.active = false;
        r.mesh.visible = false;
        r.mat.opacity = 0;
        continue;
      }
      const t = r.age / r.maxAge;
      const eased = 1 - Math.pow(1 - t, 3);
      const s = THREE.MathUtils.lerp(r.startScale, r.endScale, eased);
      r.mesh.scale.setScalar(s);
      r.mesh.position.y += r.riseSpeed * delta;
      r.mesh.rotation.z += r.spinSpeed * delta;
      r.mat.opacity = (1 - t) * 0.85;
    }

    // 4. Decay dynamic flash PointLight smoothly
    if (flashIntensity > 0.02) {
      flashIntensity = THREE.MathUtils.damp(flashIntensity, 0, 5.2, delta);
      flashLight.intensity = flashIntensity;
    } else if (flashLight.intensity !== 0) {
      flashIntensity = 0;
      flashLight.intensity = 0;
    }
  };

  const dispose = () => {
    shardGeo.dispose();
    shardMat.dispose();
    ringGeo.dispose();
    rings.forEach((r) => r.mat.dispose());
    victoryBeamGeo.dispose();
    victoryBeamMat.dispose();
    scene.remove(root);
  };

  return { emit, startVictoryBeacon, stopVictoryBeacon, update, dispose };
}

/* ============================================================================
   COMPOSITE 3D CHECKPOINT CRYSTAL LIGHT PILLAR (Pilar Kristal Cahaya)
   ============================================================================ */

export interface CheckpointPillar3D {
  id: number;
  name: string;
  pos: THREE.Vector3;
  group: THREE.Group;
  crystal: THREE.Mesh;
  crystalMat: THREE.MeshStandardMaterial;
  innerRing: THREE.Mesh;
  outerRing: THREE.Mesh;
  innerRingMat: THREE.MeshStandardMaterial;
  outerRingMat: THREE.MeshStandardMaterial;
  groundHalo: THREE.Mesh;
  groundHaloMat: THREE.MeshBasicMaterial;
  skyBeam: THREE.Mesh;
  skyBeamMat: THREE.MeshBasicMaterial;
  activated: boolean;
  igniteProgress: number;
}

const _dormantCrystalCol = new THREE.Color(0x64748b);
const _dormantEmissiveCol = new THREE.Color(0x1e3a5f);
const _ignitedCrystalCol = new THREE.Color(0x67e8f9);
const _ignitedEmissiveCol = new THREE.Color(0x22d3ee);
const _dormantRingCol = new THREE.Color(0x64748b);
const _ignitedRingCol = new THREE.Color(0xfacc15);

/**
 * Builds a grounded multi-part 3D Crystal Light Pillar checkpoint (9 sub-meshes).
 * Dormant state: cool carved stone & faint slate-blue floating crystal.
 * Ignited state: luminous celestial cyan-gold crystal, counter-rotating gold rune rings,
 * and a towering translucent Sky-Beacon Light Pillar visible across the entire island!
 */
export function buildCheckpointPillar3D(id: number, name: string, pos: THREE.Vector3): CheckpointPillar3D {
  const group = new THREE.Group();
  group.position.copy(pos);
  group.add(createContactShadow(1.65));

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.84, metalness: 0.08 });
  const trimStoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.72, metalness: 0.14 });

  // 1. Octagonal lower plinth grounded at y = 0
  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.75, 0.44, 8), stoneMat);
  basePlinth.position.y = 0.22;
  basePlinth.castShadow = true;
  basePlinth.receiveShadow = true;
  group.add(basePlinth);

  // 2. Stepped upper carved pedestal
  const upperPed = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.24, 0.56, 8), trimStoneMat);
  upperPed.position.y = 0.72;
  upperPed.castShadow = true;
  upperPed.receiveShadow = true;
  group.add(upperPed);

  // 3. Four angled stone framing prongs cradling the crystal
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const prong = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.38, 0.24), stoneMat);
    prong.position.set(Math.cos(ang) * 0.96, 1.38, Math.sin(ang) * 0.96);
    prong.rotation.y = -ang;
    prong.rotation.z = Math.cos(ang) * 0.16;
    prong.rotation.x = Math.sin(ang) * 0.16;
    prong.castShadow = true;
    group.add(prong);
  }

  // 4. Floating Faceted Crystal Core
  const crystalMat = new THREE.MeshStandardMaterial({
    color: _dormantCrystalCol.clone(),
    emissive: _dormantEmissiveCol.clone(),
    emissiveIntensity: 0.45,
    roughness: 0.16,
    metalness: 0.28,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), crystalMat);
  crystal.scale.set(0.78, 1.65, 0.78);
  crystal.position.y = 2.75;
  crystal.castShadow = true;
  group.add(crystal);

  // 5 & 6. Dual Orbiting Energy/Rune Rings
  const innerRingMat = new THREE.MeshStandardMaterial({
    color: _dormantRingCol.clone(),
    emissive: 0x0f172a,
    emissiveIntensity: 0.25,
    roughness: 0.24,
    metalness: 0.8,
  });
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.065, 8, 32), innerRingMat);
  innerRing.position.y = 2.75;
  innerRing.rotation.x = Math.PI / 3;
  group.add(innerRing);

  const outerRingMat = new THREE.MeshStandardMaterial({
    color: _dormantRingCol.clone(),
    emissive: 0x0f172a,
    emissiveIntensity: 0.2,
    roughness: 0.24,
    metalness: 0.8,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.055, 8, 36), outerRingMat);
  outerRing.position.y = 2.75;
  outerRing.rotation.x = -Math.PI / 3.4;
  group.add(outerRing);

  // 7. Ground Etched Rune Halo Ring (polygonOffset prevents z-fighting)
  const groundHaloMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const groundHalo = new THREE.Mesh(new THREE.RingGeometry(1.85, 2.35, 32), groundHaloMat);
  groundHalo.rotation.x = -Math.PI / 2;
  groundHalo.position.y = 0.05;
  group.add(groundHalo);

  // 8. Towering Translucent Sky-Beacon Light Pillar (hidden until ignited!)
  const skyBeamMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const skyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.92, 26, 14, 1, true), skyBeamMat);
  skyBeam.position.y = 14.0;
  skyBeam.visible = false;
  group.add(skyBeam);

  return {
    id,
    name,
    pos: pos.clone(),
    group,
    crystal,
    crystalMat,
    innerRing,
    outerRing,
    innerRingMat,
    outerRingMat,
    groundHalo,
    groundHaloMat,
    skyBeam,
    skyBeamMat,
    activated: false,
    igniteProgress: 0,
  };
}

/**
 * Animates a Crystal Light Pillar each frame with smooth dormant -> ignited transitions.
 */
export function updateCheckpointPillar3D(
  pillar: CheckpointPillar3D,
  elapsed: number,
  delta: number
): void {
  const targetProg = pillar.activated ? 1 : 0;
  pillar.igniteProgress = THREE.MathUtils.damp(pillar.igniteProgress, targetProg, 4.2, delta);
  const p = pillar.igniteProgress;

  // Floating crystal motion (calm when dormant, radiant & energetic when ignited)
  const bobSpeed = 2.0 + p * 1.8;
  const bobAmp = 0.12 + p * 0.14;
  pillar.crystal.position.y = 2.65 + p * 0.28 + Math.sin(elapsed * bobSpeed + pillar.id * 1.7) * bobAmp;
  pillar.crystal.rotation.y += (0.85 + p * 1.95) * delta;

  // Emissive color transition: cool slate-blue -> luminous cyan-gold
  pillar.crystalMat.color.lerpColors(_dormantCrystalCol, _ignitedCrystalCol, p);
  pillar.crystalMat.emissive.lerpColors(_dormantEmissiveCol, _ignitedEmissiveCol, p);
  pillar.crystalMat.emissiveIntensity = 0.4 + p * (1.25 + Math.sin(elapsed * 4.5 + pillar.id) * 0.22);

  // Counter-rotating rune rings
  pillar.innerRing.position.y = pillar.crystal.position.y;
  pillar.outerRing.position.y = pillar.crystal.position.y;
  pillar.innerRing.rotation.z += (0.7 + p * 2.4) * delta;
  pillar.innerRing.rotation.y += (0.4 + p * 1.2) * delta;
  pillar.outerRing.rotation.z -= (0.5 + p * 1.9) * delta;
  pillar.outerRing.rotation.y -= (0.3 + p * 0.9) * delta;

  pillar.innerRingMat.color.lerpColors(_dormantRingCol, _ignitedRingCol, p);
  pillar.innerRingMat.emissive.setHex(p > 0.2 ? 0xf59e0b : 0x0f172a);
  pillar.innerRingMat.emissiveIntensity = 0.2 + p * 0.95;

  pillar.outerRingMat.color.lerpColors(_dormantRingCol, _ignitedCrystalCol, p);
  pillar.outerRingMat.emissive.setHex(p > 0.2 ? 0x22d3ee : 0x0f172a);
  pillar.outerRingMat.emissiveIntensity = 0.18 + p * 0.85;

  // Ground halo breathing
  pillar.groundHalo.rotation.z = elapsed * (0.4 + p * 1.2);
  pillar.groundHaloMat.color.setHex(p > 0.4 ? 0xfacc15 : 0x38bdf8);
  pillar.groundHaloMat.opacity = 0.22 + p * (0.46 + Math.sin(elapsed * 3.8 + pillar.id) * 0.12);
  const haloScale = 1 + p * 0.18 + Math.sin(elapsed * 2.8 + pillar.id) * 0.04;
  pillar.groundHalo.scale.setScalar(haloScale);

  // Sky-beacon light pillar
  if (p > 0.02) {
    pillar.skyBeam.visible = true;
    pillar.skyBeam.scale.set(0.65 + p * 0.4, Math.max(0.05, p), 0.65 + p * 0.4);
    pillar.skyBeam.rotation.y = elapsed * 1.2;
    pillar.skyBeamMat.opacity = p * (0.24 + Math.sin(elapsed * 4.2 + pillar.id) * 0.06);
  } else {
    pillar.skyBeam.visible = false;
  }
}
