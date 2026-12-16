import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { CharacterCustomization, SchoolTier } from '../types/game';
import { createStudioContext, scheduleNextFrame, setupBiomeAtmosphere } from '../three/engine';
import {
  animateStudent3D,
  buildStudent3D,
  setStudentAuraColor,
  type Student3DAnimMode,
  type Student3DRig,
} from '../three/buildStudent3D';
import { createVfx3DManager, type Vfx3DKind, type Vfx3DManager } from '../three/vfx3D';
import { getStudentCharacterMeta } from '../data/characters';

export type Preview3DMode = Student3DAnimMode;

interface CharacterPreview3DProps {
  tier: SchoolTier;
  customization: CharacterCustomization;
  mode?: Preview3DMode;
  heightClass?: string;
  vfxPulse?: { id: number; kind: Vfx3DKind } | null;
}

export const CharacterPreview3D: React.FC<CharacterPreview3DProps> = ({
  tier,
  customization,
  mode = 'idle',
  heightClass = 'h-72',
  vfxPulse = null,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<Student3DRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const vfx3dRef = useRef<Vfx3DManager | null>(null);
  const modeRef = useRef<Preview3DMode>(mode);

  const charMeta = getStudentCharacterMeta(tier, customization.bodyStyle);

  useEffect(() => {
    modeRef.current = mode;
    if (rigRef.current) {
      setStudentAuraColor(rigRef.current, mode === 'celebrate' || mode === 'victory' ? 0xfacc15 : 0x38bdf8);
    }
  }, [mode]);

  // Mount Three.js Studio Pedestal once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let ctx: ReturnType<typeof createStudioContext>;
    try {
      ctx = createStudioContext(container, 38, 0.1, 60, { enableAutoDowngrade: false });
    } catch {
      return;
    }
    sceneRef.current = ctx.scene;
    const { sunLight } = setupBiomeAtmosphere(ctx.scene, 'studio', 8);
    sunLight.castShadow = !ctx.isSoftwareGl;

    // Sculpted nautical pedestal base
    const pedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.36, 0.24, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.35 })
    );
    pedBase.position.y = -0.12;
    pedBase.receiveShadow = true;
    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.19, 0.036, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.88 })
    );
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 0.0;
    ctx.scene.add(pedBase, pedRing);

    ctx.camera.position.set(0.35, 1.8, 4.15);
    const controls = new OrbitControls(ctx.camera, ctx.renderer.domElement);
    controls.target.set(0, 1.15, 0);
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 6.2;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = Math.PI / 2.02;
    controls.enableDamping = !ctx.isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.update();

    const vfx3d = createVfx3DManager(ctx.scene);
    vfx3dRef.current = vfx3d;

    const clock = new THREE.Clock();
    let disposed = false;
    let handleId = 0;
    let handleIsTimeout = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.06);
      const elapsed = clock.getElapsedTime();
      controls.update();

      if (rigRef.current) {
        animateStudent3D(rigRef.current, elapsed, modeRef.current, 1);
      }
      vfx3d.update(delta, elapsed);

      ctx.render();
      scheduleNextFrame(ctx.renderer, ctx.isSoftwareGl, tick, (id, isTimeout) => {
        handleId = id;
        handleIsTimeout = isTimeout;
      });
    };

    // Initial 3D anime hero build
    const initialRig = buildStudent3D(tier, customization);
    rigRef.current = initialRig;
    ctx.scene.add(initialRig.group);

    if (!ctx.isSoftwareGl && !ctx.isWebGpu && ctx.renderer.compile) {
      ctx.renderer.compile(ctx.scene, ctx.camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 200);
      const h = Math.max(container.clientHeight, 200);
      ctx.camera.aspect = w / h;
      ctx.camera.updateProjectionMatrix();
      ctx.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    tick();

    return () => {
      disposed = true;
      window.removeEventListener('resize', onResize);
      if (handleIsTimeout) window.clearTimeout(handleId);
      else window.cancelAnimationFrame(handleId);
      controls.dispose();
      vfx3d.dispose();
      vfx3dRef.current = null;
      if (rigRef.current) {
        rigRef.current.dispose();
        rigRef.current = null;
      }
      sceneRef.current = null;
      ctx.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trigger 3D elemental sparkle around preview character when purchasing/equipping items
  useEffect(() => {
    if (!vfxPulse || !vfx3dRef.current) return;
    vfx3dRef.current.emit(vfxPulse.kind, 0, 0.25, 0);
  }, [vfxPulse]);

  // Hot-swap 3D anime student model whenever uniform tier or customization changes without resetting WebGL!
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (rigRef.current) {
      scene.remove(rigRef.current.group);
      rigRef.current.dispose();
      rigRef.current = null;
    }
    const nextRig = buildStudent3D(tier, customization);
    rigRef.current = nextRig;
    scene.add(nextRig.group);
  }, [tier, customization]);

  return (
    <div className={`relative w-full overflow-hidden border border-white/15 bg-[#240F66]/75 ${heightClass}`}>
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute left-2.5 top-2 bg-[#1D0C4F]/75 px-2.5 py-1 font-mono text-sm font-bold uppercase tracking-wider text-amber-300">
        {charMeta.name} · {charMeta.uniformLabel}
      </div>
      <div className="pointer-events-none absolute bottom-2 right-2.5 bg-[#1D0C4F]/70 px-2.5 py-1 font-mono text-sm font-medium text-slate-200">
        Seret untuk putar 360°
      </div>
    </div>
  );
};
