import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { STUDENT_CHARACTERS, type KenneyStudentModel, type StudentCharacterId } from '../data/characters';
import { kenneyModelUrl, prepareKenneyTemplate } from './kenneyStudent';

/** Old Blender rig id, or a Kenney Mini Characters body id (e.g. 'female-a'). */
export type StudentModelKey = StudentCharacterId | KenneyStudentModel;

function isKenneyKey(key: StudentModelKey): key is KenneyStudentModel {
  return key.startsWith('female-') || key.startsWith('male-');
}

export interface CachedStudentGlb {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  minY: number;
  height: number;
  /** True for Kenney Mini Characters bodies (palette-textured, socket attachments). */
  isKenney: boolean;
  /** Procedural chibi build: scene is used as-is (no clone), geometries belong to the instance. */
  isChibi?: boolean;
  geometries?: THREE.BufferGeometry[];
}

const gltfLoader = new GLTFLoader();
const loadedCache = new Map<StudentModelKey, CachedStudentGlb>();
const pendingCache = new Map<StudentModelKey, Promise<CachedStudentGlb>>();

function tuneLoadedGlbTemplate(gltf: GLTF, isKenney: boolean): CachedStudentGlb {
  const root = gltf.scene;
  const animations = isKenney ? prepareKenneyTemplate(root, gltf.animations ?? []) : gltf.animations ?? [];
  root.updateMatrixWorld(true);

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // Prevent skinned animation bounds from clipping when jumping or celebrating
    mesh.frustumCulled = false;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((mat) => {
      if (!mat) return;
      const std = mat as THREE.MeshStandardMaterial;
      if ('envMapIntensity' in std) {
        std.envMapIntensity = 0.5;
      }
      if ('roughness' in std && typeof std.roughness === 'number') {
        std.roughness = Math.min(std.roughness, 0.86);
      }
      std.side = THREE.DoubleSide;
      std.needsUpdate = true;
    });
  });

  // Measure bind-pose bounds for exact bottom-center ground alignment
  const box = new THREE.Box3().setFromObject(root);
  const minY = Number.isFinite(box.min.y) ? box.min.y : 0;
  const height = Number.isFinite(box.max.y - box.min.y) && box.max.y > box.min.y
    ? box.max.y - box.min.y
    : 1.5;

  return {
    scene: root,
    animations,
    minY,
    height,
    isKenney,
  };
}

/**
 * Synchronous lookup for already-loaded Blender GLB character templates.
 */
export function getCachedStudentGlb(charId: StudentModelKey): CachedStudentGlb | null {
  return loadedCache.get(charId) ?? null;
}

/**
 * Loads and caches a Blender GLB character model with all 13 skeletal animations.
 */
export function loadStudentGlb(charId: StudentModelKey): Promise<CachedStudentGlb> {
  const cached = loadedCache.get(charId);
  if (cached) return Promise.resolve(cached);

  const pending = pendingCache.get(charId);
  if (pending) return pending;

  const url = isKenneyKey(charId) ? kenneyModelUrl(charId) : STUDENT_CHARACTERS[charId].glbUrl;
  const promise = new Promise<CachedStudentGlb>((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        const template = tuneLoadedGlbTemplate(gltf, isKenneyKey(charId));
        loadedCache.set(charId, template);
        pendingCache.delete(charId);
        resolve(template);
      },
      undefined,
      (err) => {
        pendingCache.delete(charId);
        reject(err);
      }
    );
  });

  pendingCache.set(charId, promise);
  return promise;
}

/**
 * Creates an independent skinned clone (preserving skeleton bindings) from a cached GLB template.
 */
export function instantiateStudentGlb(template: CachedStudentGlb): THREE.Object3D {
  const instance = cloneSkinned(template.scene);
  instance.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
    }
  });
  return instance;
}

/**
 * Warms up a character's GLB file in the background for instant swapping.
 */
export function preloadStudentGlb(charId: StudentModelKey): void {
  void loadStudentGlb(charId).catch(() => {
    // Non-fatal background preload
  });
}
