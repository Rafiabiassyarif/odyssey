import * as THREE from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  cameraPosition,
  color,
  cos,
  float,
  mix,
  normalWorld,
  positionLocal,
  positionWorld,
  sin,
  smoothstep,
  texture as tslTexture,
  time,
  uv,
  vec2,
  vec3,
} from 'three/tsl';

/**
 * Creates a GPU-accelerated TSL Ocean material when WebGPU is active
 * (multi-octave Gerstner-style wave displacement, Fresnel sky reflection,
 * sunlit wave-crest glints, and animated dual-scroll ripples), with a clean
 * PBR MeshStandardMaterial fallback for WebGL2/software rendering.
 */
export function createOceanMaterial(
  isWebGpu: boolean,
  oceanTex: THREE.CanvasTexture | null,
  baseHex = 0x0ea5e9,
  waveAmplitude = 0.24
): THREE.Material {
  if (!isWebGpu) {
    return new THREE.MeshStandardMaterial({
      map: oceanTex ?? undefined,
      color: baseHex,
      roughness: 0.2,
      metalness: 0.22,
    });
  }

  const mat = new MeshStandardNodeMaterial();
  const t = time;

  // Multi-directional GPU vertex wave displacement (zero CPU vertex-buffer upload!)
  const wx = positionLocal.x;
  const wz = positionLocal.z;
  const w1 = sin(wx.mul(0.085).add(t.mul(1.35))).mul(waveAmplitude * 0.55);
  const w2 = cos(wz.mul(0.095).sub(t.mul(1.12))).mul(waveAmplitude * 0.45);
  const w3 = sin(wx.add(wz).mul(0.06).add(t.mul(1.75))).mul(waveAmplitude * 0.32);
  const totalWave = w1.add(w2).add(w3);

  mat.positionNode = positionLocal.add(vec3(0, totalWave, 0));

  // Dual-scrolling ocean color & sunlit wave-crest foam highlight
  const baseCol = color(baseHex);
  const deepCol = color(0x064e78);
  const crestCol = color(0xbae6fd);

  const viewDir = cameraPosition.sub(positionWorld).normalize();
  const fresnel = float(1.0).sub(normalWorld.dot(viewDir).saturate()).pow(3.2);
  const crestFactor = smoothstep(float(waveAmplitude * 0.35), float(waveAmplitude * 1.15), totalWave);

  let surfaceCol = mix(deepCol, baseCol, float(0.65).add(crestFactor.mul(0.35)));
  if (oceanTex) {
    const uvA = uv().add(vec2(t.mul(0.018), t.mul(0.011)));
    const uvB = uv().mul(1.45).sub(vec2(t.mul(0.012), t.mul(-0.015)));
    const sampleA = tslTexture(oceanTex, uvA).rgb;
    const sampleB = tslTexture(oceanTex, uvB).rgb;
    surfaceCol = mix(surfaceCol, sampleA.add(sampleB).mul(0.55), float(0.45));
  }

  // Add Fresnel sky reflection + sunlit foam crest shimmer
  surfaceCol = mix(surfaceCol, crestCol, fresnel.mul(0.48).add(crestFactor.mul(0.24)).saturate());

  mat.colorNode = surfaceCol;
  mat.roughnessNode = float(0.18).sub(fresnel.mul(0.08)).clamp(0.08, 0.32);
  mat.metalnessNode = float(0.22);
  mat.emissiveNode = crestCol.mul(crestFactor.mul(0.14).add(fresnel.mul(0.08)));

  return mat;
}

/**
 * Creates a GPU-accelerated TSL foliage material that sways gently in the
 * island sea breeze purely on the GPU vertex stage, with sunlit canopy color gradient.
 */
export function createWindFoliageMaterial(
  isWebGpu: boolean,
  baseHex = 0x15803d,
  tipHex = 0x4ade80,
  swayStrength = 0.085
): THREE.Material {
  if (!isWebGpu) {
    return new THREE.MeshStandardMaterial({
      color: baseHex,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
  }

  const mat = new MeshStandardNodeMaterial();
  mat.side = THREE.DoubleSide;

  const phase = positionWorld.x.mul(0.35).add(positionWorld.z.mul(0.35)).add(time.mul(2.15));
  const swayMask = positionLocal.y.add(0.4).clamp(0.0, 2.5).mul(0.45);
  const dx = sin(phase).mul(swayStrength).mul(swayMask);
  const dz = cos(phase.mul(0.85)).mul(swayStrength * 0.65).mul(swayMask);

  mat.positionNode = positionLocal.add(vec3(dx, 0, dz));

  const gradT = smoothstep(float(-0.3), float(1.4), positionLocal.y);
  mat.colorNode = mix(color(baseHex), color(tipHex), gradT);
  mat.roughnessNode = float(0.68);
  mat.metalnessNode = float(0.03);

  return mat;
}

/**
 * Creates a glowing Fresnel-rimmed crystal/rune material that pulses smoothly on WebGPU.
 */
export function createRunicCrystalMaterial(
  isWebGpu: boolean,
  baseHex = 0x38bdf8,
  emissiveIntensity = 1.15
): THREE.Material {
  if (!isWebGpu) {
    return new THREE.MeshStandardMaterial({
      color: baseHex,
      emissive: baseHex,
      emissiveIntensity,
      roughness: 0.16,
      metalness: 0.25,
    });
  }

  const mat = new MeshStandardNodeMaterial();
  const viewDir = cameraPosition.sub(positionWorld).normalize();
  const fresnel = float(1.0).sub(normalWorld.dot(viewDir).saturate()).pow(2.4);
  const pulse = sin(time.mul(3.2).add(positionWorld.x)).mul(0.25).add(1.0);

  mat.colorNode = color(baseHex);
  mat.roughnessNode = float(0.14);
  mat.metalnessNode = float(0.22);
  mat.emissiveNode = color(baseHex).mul(pulse.mul(emissiveIntensity * 0.65).add(fresnel.mul(1.1)));
  return mat;
}
