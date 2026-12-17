import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FileBarChart2,
  FolderDown,
  Globe2,
  Lock,
  Sparkles,
  Swords,
} from 'lucide-react';
import type { IndonesiaRegionId, LevelConfig, PlayerProfile } from '../types/game';
import { LEVELS } from '../data/levels';
import {
  INDONESIA_ISLANDS,
  getIslandMetaByRegion,
  getStageCulture,
} from '../data/cultureIndonesia';
import {
  bindSceneGraphicsQuality,
  createGroundTexture,
  createStudioContext,
  scheduleNextFrame,
  setupBiomeAtmosphere,
} from '../three/engine';
import { createOceanMaterial } from '../three/webgpuMaterials';
import { buildDetailedShip3D } from '../three/buildProps3D';
import { buildIndonesiaArchipelago3D } from '../three/indonesiaMapGeometry';
import { PlayerStatusHUD } from './PlayerStatusHUD';
import { ConsoleInfoFeed } from './ConsoleInfoFeed';
import { IslandCultureAtlasModal } from './CultureModal';
import { canChallengeStageBoss, getBattleTimerMode } from '../utils/learningProgress';
import { soundFx } from '../utils/sound';

interface WorldMap3DProps {
  profile: PlayerProfile;
  onStartExploration: (level: LevelConfig) => void;
  onStartDirectBattle: (level: LevelConfig) => void;
  onOpenCustomize: () => void;
  onOpenLeaderboard: () => void;
  onOpenStoryCodex?: () => void;
  onOpenPassport?: () => void;
  onOpenLearningReport?: () => void;
  onOpenSaveLoad?: () => void;
  onToggleTimerMode?: () => void;
}

// Map stage coordinates cleanly onto the sculpted 3D Indonesian archipelago surface
function levelToIndonesia3D(lvl: LevelConfig): { x: number; y: number; z: number } {
  return { x: lvl.mapX, y: 1.32, z: lvl.mapY };
}

const _shipTarget = new THREE.Vector3();
const _shipDir = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

export const WorldMap3D: React.FC<WorldMap3DProps> = ({
  profile,
  onStartExploration,
  onStartDirectBattle,
  onOpenStoryCodex,
  onOpenPassport,
  onOpenLearningReport,
  onOpenSaveLoad,
  onToggleTimerMode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const defaultSelected = Math.min(profile.highestLevelUnlocked, LEVELS.length);
  const defaultRegion: IndonesiaRegionId =
    (LEVELS.find((l) => l.level === defaultSelected) ?? LEVELS[0]).regionId;

  const [selectedLevelNum, setSelectedLevelNum] = useState<number>(defaultSelected);
  const [activeRegionId, setActiveRegionId] = useState<IndonesiaRegionId>(defaultRegion);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [hoverFeed, setHoverFeed] = useState<{ label: string; text: string } | null>(null);
  const [cultureAtlasOpen, setCultureAtlasOpen] = useState<boolean>(false);
  const [bossGateLockedLevel, setBossGateLockedLevel] = useState<LevelConfig | null>(null);

  const selectedLevelRef = useRef<number>(defaultSelected);
  const profileRef = useRef<PlayerProfile>(profile);
  const cameraTransitionRef = useRef<{
    active: boolean;
    targetX: number;
    targetZ: number;
    dist: number;
  }>({ active: false, targetX: 0, targetZ: 4, dist: 58 });

  useEffect(() => {
    selectedLevelRef.current = selectedLevelNum;
  }, [selectedLevelNum]);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const selectedLevel = useMemo(
    () => LEVELS.find((l) => l.level === selectedLevelNum) ?? LEVELS[0],
    [selectedLevelNum]
  );

  const selectedCulture = useMemo(
    () => getStageCulture(selectedLevel.level),
    [selectedLevel.level]
  );

  const activeIslandMeta = useMemo(
    () => getIslandMetaByRegion(activeRegionId),
    [activeRegionId]
  );

  const regionLevels = useMemo(
    () => LEVELS.filter((l) => l.regionId === activeRegionId),
    [activeRegionId]
  );

  const completedCount = Object.values(profile.completedLevels).filter((p) => p.completed).length;
  const totalStars = Object.values(profile.completedLevels).reduce((acc, p) => acc + p.stars, 0);
  const discoveredCount = profile.discoveredCultures?.length ?? 0;
  const isSelectedUnlocked = selectedLevel.level <= profile.highestLevelUnlocked;
  const selectedProgress = profile.completedLevels[selectedLevel.level];
  const isBossChallengeUnlocked = canChallengeStageBoss(profile, selectedLevel.level);
  const battleTimerMode = getBattleTimerMode(profile);

  const focusCameraOnRegion = (regionId: IndonesiaRegionId) => {
    const meta = getIslandMetaByRegion(regionId);
    cameraTransitionRef.current = {
      active: true,
      targetX: meta.cameraFocus.x,
      targetZ: meta.cameraFocus.z,
      dist: meta.cameraFocus.dist,
    };
  };

  const resetCameraToFullIndonesia = () => {
    soundFx.click();
    cameraTransitionRef.current = {
      active: true,
      targetX: 0,
      targetZ: 5.5,
      dist: 62,
    };
  };

  // Mount full-viewport interactive 3D Indonesian Archipelago Map
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const ctx = createStudioContext(container, 44, 0.2, 420);
    const { sunLight } = setupBiomeAtmosphere(ctx.scene, 'worldmap', 62, 0.0028);

    // 1. Vast Shimmering Nusantara Ocean (Samudra Hindia, Laut Jawa, Laut Banda, Samudra Pasifik)
    const oceanTex = createGroundTexture(ctx.renderer, 'ocean');
    oceanTex.repeat.set(42, 42);
    const oceanSegs = ctx.isWebGpu ? 96 : 24;
    const oceanGeo = new THREE.PlaneGeometry(420, 420, oceanSegs, oceanSegs);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMesh = new THREE.Mesh(
      oceanGeo,
      createOceanMaterial(ctx.isWebGpu, oceanTex, 0x0ea5e9, 0.2)
    );
    oceanMesh.receiveShadow = true;
    ctx.scene.add(oceanMesh);

    // 2. Sculpted 3D Map of Indonesia (Sumatra, Jawa, Bali-Nusra, Kalimantan, Sulawesi, Maluku & Papua)
    const archipelago = buildIndonesiaArchipelago3D(ctx.renderer);
    ctx.scene.add(archipelago.group);
    const foamMeshes = archipelago.foamMeshes;

    // 3. Golden 3D Phinisi Sailing Route connecting Sabang (Stage 1) -> Merauke (Stage 20)
    const curvePts = LEVELS.map((lvl) => {
      const p = levelToIndonesia3D(lvl);
      return new THREE.Vector3(p.x, p.y + 0.12, p.z);
    });
    const routeCurve = new THREE.CatmullRomCurve3(curvePts);
    const routeTube = new THREE.Mesh(
      new THREE.TubeGeometry(routeCurve, 160, 0.14, 6, false),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      })
    );
    ctx.scene.add(routeTube);

    // 4. 20 Clickable 3D Stage Beacons placed on Indonesia's islands
    const beaconMeshes: { level: number; group: THREE.Group; orb: THREE.Mesh; ring: THREE.Mesh }[] = [];
    const clickTargets: THREE.Object3D[] = [];

    LEVELS.forEach((lvl) => {
      const pos = levelToIndonesia3D(lvl);
      const bGroup = new THREE.Group();
      bGroup.position.set(pos.x, pos.y, pos.z);

      const isMajor = [4, 7, 10, 13, 16, 20].includes(lvl.level);
      const radius = isMajor ? 0.78 : 0.56;
      const orbMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.4,
        roughness: 0.25,
        metalness: 0.35,
      });
      const orb = new THREE.Mesh(
        isMajor ? new THREE.OctahedronGeometry(radius, 0) : new THREE.SphereGeometry(radius, 14, 12),
        orbMat
      );
      orb.position.y = 0.8;
      orb.userData.levelNumber = lvl.level;
      orb.castShadow = true;

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius + 0.35, 0.08, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.25;
      ring.visible = false;

      bGroup.add(orb, ring);
      ctx.scene.add(bGroup);
      beaconMeshes.push({ level: lvl.level, group: bGroup, orb, ring });
      clickTargets.push(orb);
    });

    // 5. Player's Detailed 3D Phinisi Ship + 2 Patrolling Corsair Ships + Sea Birds
    const ship = buildDetailedShip3D('odyssey', 0.46);
    const startP = levelToIndonesia3D(LEVELS[selectedLevelRef.current - 1] ?? LEVELS[0]);
    ship.position.set(startP.x + 1.5, 0.18, startP.z + 2.4);
    ctx.scene.add(ship);

    const patrolShips: {
      mesh: THREE.Group;
      cx: number;
      cz: number;
      rx: number;
      rz: number;
      speed: number;
      phase: number;
    }[] = [
      // Patrolling Laut Jawa
      { mesh: buildDetailedShip3D('pirate', 0.34), cx: -11.5, cz: 9.2, rx: 5.5, rz: 1.5, speed: 0.26, phase: 0.4 },
      // Patrolling Laut Banda
      { mesh: buildDetailedShip3D('pirate', 0.34), cx: 15.0, cz: 9.2, rx: 5.2, rz: 2.2, speed: -0.22, phase: 2.2 },
    ];
    patrolShips.forEach((ps) => ctx.scene.add(ps.mesh));

    const gullMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide });
    const worldGulls = Array.from({ length: 6 }, (_, i) => {
      const g = new THREE.Group();
      const lGeo = new THREE.BoxGeometry(0.65, 0.03, 0.18);
      lGeo.translate(0.32, 0, 0);
      const rGeo = new THREE.BoxGeometry(0.65, 0.03, 0.18);
      rGeo.translate(-0.32, 0, 0);
      const lw = new THREE.Mesh(lGeo, gullMat);
      const rw = new THREE.Mesh(rGeo, gullMat);
      g.add(lw, rw);
      ctx.scene.add(g);
      return {
        group: g,
        lw,
        rw,
        r: 16 + i * 4.5,
        y: 8.8 + (i % 3) * 2.0,
        speed: 0.19 + i * 0.025,
        phase: i * 1.15,
      };
    });

    const unbindQuality = bindSceneGraphicsQuality(ctx, sunLight, [
      ...patrolShips.map((p) => p.mesh),
      ...worldGulls.map((wg) => wg.group),
      ...foamMeshes,
    ]);

    // Camera framed to showcase the full Indonesian Archipelago from Sabang to Merauke!
    ctx.camera.position.set(0, 44, 52);
    const controls = new OrbitControls(ctx.camera, ctx.renderer.domElement);
    controls.target.set(0, 0.5, 5.5);
    controls.enableDamping = !ctx.isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 18;
    controls.maxDistance = 96;
    controls.maxPolarAngle = Math.PI / 2.28;
    controls.update();

    // Stop scripted glide immediately when user manually drags/zooms the map
    const onControlStart = () => {
      cameraTransitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Raycasting for clicking 3D stage beacons
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = ctx.renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, ctx.camera);
      const hits = raycaster.intersectObjects(clickTargets, false);
      if (hits.length > 0) {
        const hitLv = hits[0].object.userData.levelNumber as number;
        const found = LEVELS.find((l) => l.level === hitLv);
        if (found) {
          soundFx.click();
          setSelectedLevelNum(found.level);
          setActiveRegionId(found.regionId);
          setDockOpen(true);
        }
      }
    };
    ctx.renderer.domElement.addEventListener('pointerdown', onPointerDown);
    ctx.renderer.domElement.addEventListener('pointerup', onPointerUp);

    const clock = new THREE.Clock();
    let disposed = false;
    let handleId = 0;
    let handleIsTimeout = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      // Smooth exponential camera focus glide when user clicks an Indonesian Island tab
      const camTr = cameraTransitionRef.current;
      if (camTr.active) {
        _camGoalTarget.set(camTr.targetX, 0.5, camTr.targetZ);
        _camGoalPos.set(camTr.targetX, camTr.dist * 0.68, camTr.targetZ + camTr.dist * 0.78);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 4.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 4.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 4.5, delta);
        ctx.camera.position.x = THREE.MathUtils.damp(ctx.camera.position.x, _camGoalPos.x, 4.2, delta);
        ctx.camera.position.y = THREE.MathUtils.damp(ctx.camera.position.y, _camGoalPos.y, 4.2, delta);
        ctx.camera.position.z = THREE.MathUtils.damp(ctx.camera.position.z, _camGoalPos.z, 4.2, delta);
        if (
          ctx.camera.position.distanceToSquared(_camGoalPos) < 0.25 &&
          controls.target.distanceToSquared(_camGoalTarget) < 0.08
        ) {
          camTr.active = false;
        }
      }

      controls.update();

      // Ocean wave drift & shoreline foam pulse
      oceanTex.offset.x = elapsed * 0.018;
      oceanTex.offset.y = elapsed * 0.014;
      for (let i = 0; i < foamMeshes.length; i++) {
        const mat = foamMeshes[i].material as THREE.MeshStandardMaterial;
        mat.opacity = 0.56 + Math.sin(elapsed * 2.0 + i * 0.7) * 0.14;
      }

      // Patrolling ships in Laut Jawa & Laut Banda
      for (const ps of patrolShips) {
        const ang = elapsed * ps.speed + ps.phase;
        const nx = ps.cx + Math.cos(ang) * ps.rx;
        const nz = ps.cz + Math.sin(ang) * ps.rz;
        const vx = -Math.sin(ang) * ps.rx * ps.speed;
        const vz = Math.cos(ang) * ps.rz * ps.speed;
        ps.mesh.position.set(nx, 0.14 + Math.sin(elapsed * 2.4 + ps.phase) * 0.07, nz);
        ps.mesh.rotation.y = Math.atan2(vx, vz);
        ps.mesh.rotation.z = Math.sin(elapsed * 2.1 + ps.phase) * 0.06;
      }

      // Soaring sea birds
      for (const wg of worldGulls) {
        const a = elapsed * wg.speed + wg.phase;
        wg.group.position.set(
          Math.cos(a) * wg.r * 1.15,
          wg.y + Math.sin(elapsed * 1.4 + wg.phase) * 0.5,
          3.5 + Math.sin(a) * wg.r * 0.45
        );
        wg.group.rotation.y = -a;
        const f = Math.sin(elapsed * 7.2 + wg.phase) * 0.45;
        wg.lw.rotation.z = f;
        wg.rw.rotation.z = -f;
      }

      // Update 20 stage beacon highlights
      const p = profileRef.current;
      const selNum = selectedLevelRef.current;

      beaconMeshes.forEach((b) => {
        const mat = b.orb.material as THREE.MeshStandardMaterial;
        const unlocked = b.level <= p.highestLevelUnlocked;
        const done = Boolean(p.completedLevels[b.level]?.completed);
        const isSel = b.level === selNum;

        if (isSel) {
          mat.color.setHex(0xfacc15);
          mat.emissive.setHex(0xf59e0b);
          mat.emissiveIntensity = 0.95;
          b.ring.visible = true;
          b.ring.rotation.z = elapsed * 2.4;
          b.orb.position.y = 1.05 + Math.sin(elapsed * 4.5) * 0.22;
        } else if (done) {
          mat.color.setHex(0x10b981);
          mat.emissive.setHex(0x059669);
          mat.emissiveIntensity = 0.48;
          b.ring.visible = false;
          b.orb.position.y = 0.8 + Math.sin(elapsed * 2.2 + b.level) * 0.1;
        } else if (unlocked) {
          mat.color.setHex(0xef4444);
          mat.emissive.setHex(0xdc2626);
          mat.emissiveIntensity = 0.65;
          b.ring.visible = false;
          b.orb.position.y = 0.85 + Math.sin(elapsed * 3.0 + b.level) * 0.14;
        } else {
          mat.color.setHex(0x475569);
          mat.emissive.setHex(0x0f172a);
          mat.emissiveIntensity = 0.1;
          b.ring.visible = false;
          b.orb.position.y = 0.7;
        }
      });

      // Sail the Phinisi ship smoothly to the selected Indonesian island coast
      const targetLvl = LEVELS[selNum - 1] ?? LEVELS[0];
      const tp = levelToIndonesia3D(targetLvl);
      _shipTarget.set(tp.x + 1.6, 0.18, tp.z + 2.3);
      _shipDir.subVectors(_shipTarget, ship.position);
      if (_shipDir.lengthSq() > 0.08) {
        const targetYaw = Math.atan2(_shipDir.x, _shipDir.z);
        ship.rotation.y = THREE.MathUtils.damp(ship.rotation.y, targetYaw, 5, delta);
      }
      ship.position.x = THREE.MathUtils.damp(ship.position.x, _shipTarget.x, 3.2, delta);
      ship.position.z = THREE.MathUtils.damp(ship.position.z, _shipTarget.z, 3.2, delta);
      ship.position.y =
        THREE.MathUtils.damp(ship.position.y, _shipTarget.y, 3.2, delta) + Math.sin(elapsed * 3.2) * 0.07;
      ship.rotation.z = Math.sin(elapsed * 2.5) * 0.06;

      ctx.render();
      scheduleNextFrame(ctx.renderer, ctx.isSoftwareGl, tick, (id, isTimeout) => {
        handleId = id;
        handleIsTimeout = isTimeout;
      });
    };

    if (!ctx.isSoftwareGl && !ctx.isWebGpu && ctx.renderer.compile) {
      ctx.renderer.compile(ctx.scene, ctx.camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 300);
      ctx.camera.aspect = w / h;
      ctx.camera.updateProjectionMatrix();
      ctx.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    // Kontainer bisa berubah ukuran tanpa event resize jendela (panel/sidebar, rotasi HP).
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onResize()) : null;
    resizeObserver?.observe(container);
    tick();

    return () => {
      disposed = true;
      unbindQuality();
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      controls.removeEventListener('start', onControlStart);
      ctx.renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      ctx.renderer.domElement.removeEventListener('pointerup', onPointerUp);
      if (handleIsTimeout) window.clearTimeout(handleId);
      else window.cancelAnimationFrame(handleId);
      controls.dispose();
      ctx.dispose();
    };
  }, []);

  return (
    <div className="relative h-full w-full flex-1 overflow-hidden bg-[#1D0C4F]">
      {/* 100% Full-Viewport 3D Map of Indonesia Canvas */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Party Status Plate */}
      <div className="pointer-events-none absolute left-3 top-3 z-[35] sm:left-4 sm:top-4">
        <PlayerStatusHUD
          profile={profile}
          stageLevel={selectedLevel.level}
          contextNote={`${completedCount}/${LEVELS.length} · ${totalStars}★`}
        />
      </div>

      {/* Top-Right Compact Action Triggers: Atlas Budaya, Peta Penuh, Jurnal Cerita */}
      <div className="absolute right-3 top-3 z-30 flex max-w-[calc(100vw-214px)] flex-wrap items-center justify-end gap-1.5 sm:right-4 sm:top-4 sm:max-w-[calc(100vw-480px)] sm:gap-2">
        <button
          type="button"
          onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
            setHoverFeed({
              label: 'Atlas Budaya Indonesia',
              text: 'Pelajari bahasa daerah, pakaian adat, dan makanan khas dari 6 pulau besar Indonesia (Sabang–Merauke).',
            })
          }
          onPointerLeave={() => setHoverFeed(null)}
          onClick={() => {
            soundFx.click();
            setCultureAtlasOpen(true);
          }}
          className="jrpg-plate inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 border border-emerald-400/50 bg-[#210D5D]/82 px-3 py-2 font-display text-sm font-bold tracking-wide text-emerald-300 transition hover:border-emerald-300 hover:text-white whitespace-nowrap"
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Atlas Budaya ({discoveredCount}/{LEVELS.length})</span>
          <span className="sm:hidden">Budaya ({discoveredCount}/{LEVELS.length})</span>
        </button>

        <button
          type="button"
          onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
            setHoverFeed({
              label: 'Lihat Peta Indonesia Utuh',
              text: 'Kembalikan sudut pandang kamera untuk melihat seluruh kepulauan Indonesia dari Sabang sampai Merauke.',
            })
          }
          onPointerLeave={() => setHoverFeed(null)}
          onClick={resetCameraToFullIndonesia}
          aria-label="Lihat Peta Indonesia Utuh"
          className="jrpg-plate inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-sky-400/45 bg-[#200D59]/76 px-3 py-2 font-display text-sm font-bold tracking-wide text-sky-200 transition hover:border-sky-300 hover:text-white whitespace-nowrap"
        >
          <Globe2 className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Peta Penuh</span>
        </button>

        {onOpenStoryCodex && (
          <button
            type="button"
            onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
              setHoverFeed({
                label: 'Jurnal Cerita Nusantara',
                text: 'Baca kisah petualangan, prasasti kuno, dan putar ulang dialog pulau yang sudah terbuka.',
              })
            }
            onPointerLeave={() => setHoverFeed(null)}
            onClick={() => {
              soundFx.click();
              onOpenStoryCodex();
            }}
            className="jrpg-plate inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-amber-400/45 bg-[#200D59]/76 px-3 py-2 font-display text-sm font-bold tracking-wide text-amber-300 transition hover:border-amber-300 hover:text-white whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Jurnal</span>
          </button>
        )}
      </div>

      {/* COMPACT COLLAPSIBLE INDONESIAN ARCHIPELAGO STAGE DOCK */}
      <div className="pointer-events-none absolute inset-x-0 bottom-10 top-[6.75rem] z-20 flex flex-col items-center justify-end sm:bottom-11 sm:top-[7.5rem]">
        <div className="pointer-events-auto flex max-h-full w-[min(920px,95vw)] flex-col items-center">
          <div className="flex shrink-0 justify-center">
            <button
              type="button"
              onClick={() => {
                soundFx.click();
                setDockOpen((o) => !o);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-b-0 border-amber-400/40 bg-[#200D59]/78 px-4 py-2 font-mono text-sm font-bold text-amber-300 transition-colors hover:text-white"
            >
              {dockOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              <span>
                {dockOpen
                  ? 'Sembunyikan'
                  : `${activeIslandMeta.shortName} · Stage ${String(selectedLevel.level).padStart(2, '0')}`}
              </span>
            </button>
          </div>

          {dockOpen && (
            <div className="jrpg-frame min-h-0 w-full overflow-y-auto p-3.5 shadow-2xl">
            {/* Row 1: 6 Indonesian Island Tabs + Region Stage Numbers */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {INDONESIA_ISLANDS.map((isl) => {
                  const isActive = isl.id === activeRegionId;
                  return (
                    <button
                      key={isl.id}
                      type="button"
                      onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                        setHoverFeed({
                          label: `${isl.name} (${isl.levelRange})`,
                          text: `${isl.tagline} · Suku: ${isl.ethnicGroups.join(', ')}`,
                        })
                      }
                      onPointerLeave={() => setHoverFeed(null)}
                      onClick={() => {
                        soundFx.click();
                        setActiveRegionId(isl.id);
                        setSelectedLevelNum(isl.levelNumbers[0]);
                        focusCameraOnRegion(isl.id);
                      }}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center border px-3 py-2 font-mono text-sm font-bold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'border-amber-300 bg-amber-400 text-[#070D17] [text-shadow:none]'
                          : 'border-white/18 bg-[#250F68]/64 text-slate-200 hover:border-amber-400/55 hover:text-white'
                      }`}
                    >
                      {isl.shortName}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {regionLevels.map((lvl) => {
                  const unlocked = lvl.level <= profile.highestLevelUnlocked;
                  const prog = profile.completedLevels[lvl.level];
                  const isSel = lvl.level === selectedLevel.level;
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                        setHoverFeed({
                          label: `Stage ${String(lvl.level).padStart(2, '0')} · ${lvl.name}`,
                          text: unlocked
                            ? `${lvl.provinceLabel} · Bos ${lvl.bossName} (${lvl.bossHp} HP)${
                                prog?.completed ? ` · ${prog.stars}/3 Bintang` : ''
                              }`
                            : `Terkunci — selesaikan Stage ${lvl.level - 1} terlebih dahulu.`,
                        })
                      }
                      onPointerLeave={() => setHoverFeed(null)}
                      onClick={() => {
                        soundFx.click();
                        setSelectedLevelNum(lvl.level);
                      }}
                      className={`flex min-h-[44px] min-w-[44px] items-center justify-center border px-2 font-mono text-sm font-bold tabular-nums transition-colors ${
                        isSel
                          ? 'border-amber-300 bg-amber-400 text-[#070D17] [text-shadow:none]'
                          : prog?.completed
                          ? 'border-emerald-400/50 bg-emerald-950/64 text-emerald-300 hover:bg-emerald-900/75'
                          : unlocked
                          ? 'border-sky-400/50 bg-sky-950/60 text-white hover:bg-sky-900/72'
                          : 'border-white/14 bg-[#220E5F]/55 text-slate-400'
                      }`}
                    >
                      <span>{String(lvl.level).padStart(2, '0')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="jrpg-gold-rule my-2.5" />

            {/* Row 2: Selected Indonesian Destination + Inline Regional Cultural Preview + Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-sm font-bold text-amber-300 tabular-nums shrink-0">
                    {String(selectedLevel.level).padStart(2, '0')}/{LEVELS.length}
                  </span>
                  <h2 className="truncate font-display text-base font-extrabold tracking-tight text-white sm:text-lg">
                    {selectedLevel.name}
                  </h2>
                  <span className="text-sm text-slate-300 whitespace-nowrap">
                    · {selectedCulture.tribeName}
                  </span>
                </div>

                {/* Zero-pill Cultural Metadata Strip: Bahasa · Pakaian Adat · Makanan Khas */}
                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm text-slate-300">
                  <span>
                    <strong className="text-sky-300">Bahasa:</strong> {selectedCulture.languageName} (“{selectedCulture.greetingPhrase}”)
                  </span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span>
                    <strong className="text-amber-300">Pakaian:</strong> {selectedCulture.traditionalClothing}
                  </span>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span>
                    <strong className="text-emerald-300">Kuliner:</strong> {selectedCulture.traditionalFood}
                  </span>
                </div>
              </div>

              <div className="flex w-full max-w-full flex-wrap items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                    setHoverFeed({
                      label: `Kenali Budaya ${selectedCulture.tribeName}`,
                      text: `Lihat detail lengkap Bahasa Daerah, Pakaian Adat, dan Makanan Khas ${selectedLevel.name}.`,
                    })
                  }
                  onPointerLeave={() => setHoverFeed(null)}
                  onClick={() => {
                    soundFx.click();
                    setCultureAtlasOpen(true);
                  }}
                  className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 border border-emerald-400/40 px-3 py-2 text-sm font-bold text-emerald-300 whitespace-nowrap sm:px-3.5"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Budaya</span>
                </button>

                {isSelectedUnlocked ? (
                  <>
                    <button
                      type="button"
                      onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                        setHoverFeed({
                          label: `Jelajah ${selectedLevel.name}`,
                          text: 'Kunjungi Anjungan Budaya, buka 4 peti harta, kalahkan musuh liar, dan temui mentor sebelum melawan Bos.',
                        })
                      }
                      onPointerLeave={() => setHoverFeed(null)}
                      onClick={() => {
                        soundFx.click();
                        onStartExploration(selectedLevel);
                      }}
                      className="jrpg-btn-gold inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 font-display text-sm font-extrabold whitespace-nowrap sm:px-4"
                    >
                      <Compass className="h-4 w-4" />
                      <span>Jelajah</span>
                    </button>
                    <button
                      type="button"
                      onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                        setHoverFeed({
                          label: isBossChallengeUnlocked
                            ? `Lawan ${selectedLevel.bossName}`
                            : `Bos ${selectedLevel.bossName} Belum Terbuka`,
                          text: isBossChallengeUnlocked
                            ? `Masuk ke arena pertarungan Bos (${selectedLevel.bossHp} HP) beserta soal pengalaman budaya Stage.`
                            : `Kenali budaya ${selectedLevel.name} dulu lewat Jelajah (selesaikan 1 kegiatan budaya) untuk membuka Lawan Bos.`,
                        })
                      }
                      onPointerLeave={() => setHoverFeed(null)}
                      onClick={() => {
                        soundFx.click();
                        if (!isBossChallengeUnlocked) {
                          setBossGateLockedLevel(selectedLevel);
                          return;
                        }
                        onStartDirectBattle(selectedLevel);
                      }}
                      className={
                        isBossChallengeUnlocked
                          ? 'jrpg-btn-crimson inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 text-sm font-bold whitespace-nowrap sm:px-4'
                          : 'jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 border border-amber-400/50 px-3.5 py-2 text-sm font-bold text-amber-200 whitespace-nowrap sm:px-4'
                      }
                    >
                      {isBossChallengeUnlocked ? (
                        <Swords className="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4 text-amber-300" />
                      )}
                      <span>Lawan Bos</span>
                    </button>
                  </>
                ) : (
                  <div className="kid-pill kid-pill-ghost min-h-[44px] px-4 py-2 text-sm">
                    <Lock className="h-4 w-4" />
                    <span>Terkunci</span>
                  </div>
                )}
              </div>
            </div>

            {/* Row 3: Quick Tools (Paspor Nusantara, Laporan Belajar, Simpan/Muat, Mode Santai/Tantangan) */}
            {(onOpenPassport || onOpenLearningReport || onOpenSaveLoad || onToggleTimerMode) && (
              <>
                <div className="jrpg-gold-rule my-2.5" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {onOpenPassport && (
                      <button
                        type="button"
                        onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                          setHoverFeed({
                            label: 'Paspor Nusantara',
                            text: 'Lihat cap semua Stage, pakaian adat, makanan khas, dan putar ulang sapaan daerah yang sudah dipelajari.',
                          })
                        }
                        onPointerLeave={() => setHoverFeed(null)}
                        onClick={() => {
                          soundFx.click();
                          onOpenPassport();
                        }}
                        className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 border border-amber-400/40 px-3 py-2 text-sm font-bold text-amber-200 whitespace-nowrap"
                      >
                        <Award className="h-4 w-4 text-amber-300" />
                        <span>Paspor Nusantara</span>
                      </button>
                    )}

                    {onOpenLearningReport && (
                      <button
                        type="button"
                        onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                          setHoverFeed({
                            label: 'Laporan Belajar',
                            text: 'Pantau topik yang sudah dikuasai, topik yang perlu dilatih, daerah yang dikunjungi, dan cetak laporan.',
                          })
                        }
                        onPointerLeave={() => setHoverFeed(null)}
                        onClick={() => {
                          soundFx.click();
                          onOpenLearningReport();
                        }}
                        className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 border border-sky-400/40 px-3 py-2 text-sm font-bold text-sky-200 whitespace-nowrap"
                      >
                        <FileBarChart2 className="h-4 w-4 text-sky-300" />
                        <span>Laporan Belajar</span>
                      </button>
                    )}

                    {onOpenSaveLoad && (
                      <button
                        type="button"
                        onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                          setHoverFeed({
                            label: 'Simpan & Muat Progres',
                            text: 'Unduh file cadangan progres belajarmu atau muat ulang dari perangkat lain.',
                          })
                        }
                        onPointerLeave={() => setHoverFeed(null)}
                        onClick={() => {
                          soundFx.click();
                          onOpenSaveLoad();
                        }}
                        className="jrpg-btn-steel inline-flex min-h-[44px] items-center gap-1.5 border border-emerald-400/40 px-3 py-2 text-sm font-bold text-emerald-200 whitespace-nowrap"
                      >
                        <FolderDown className="h-4 w-4 text-emerald-300" />
                        <span>Simpan / Muat</span>
                      </button>
                    )}
                  </div>

                  {onToggleTimerMode && (
                    <button
                      type="button"
                      onPointerEnter={(e) =>
                        e.pointerType === 'mouse' &&
                        setHoverFeed({
                          label:
                            battleTimerMode === 'santai'
                              ? 'Mode Santai Aktif (Bawaan)'
                              : 'Mode Tantangan Aktif (Berwaktu)',
                          text:
                            battleTimerMode === 'santai'
                              ? 'Soal tidak memakai hitungan mundur agar kamu bisa membaca dengan tenang. Bintang tetap bisa penuh (3 bintang)!'
                              : 'Soal memakai batas waktu per pertanyaan. Klik untuk kembali ke Mode Santai kapan saja.',
                        })
                      }
                      onPointerLeave={() => setHoverFeed(null)}
                      onClick={() => {
                        soundFx.click();
                        onToggleTimerMode();
                      }}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
                        battleTimerMode === 'santai'
                          ? 'border-emerald-400/55 bg-emerald-950/65 text-emerald-200 hover:border-emerald-300'
                          : 'border-amber-400/55 bg-amber-950/65 text-amber-200 hover:border-amber-300'
                      }`}
                    >
                      <Clock className="h-4 w-4" />
                      <span>
                        Mode: {battleTimerMode === 'santai' ? 'Santai' : 'Tantangan'}
                      </span>
                    </button>
                  )}
                </div>
              </>
            )}
            </div>
          )}
        </div>
      </div>

      {/* Cultural Gate Polite Explanation Modal */}
      {bossGateLockedLevel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0A49]/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Kenali Budaya Daerah Terlebih Dahulu"
          onClick={() => setBossGateLockedLevel(null)}
        >
          <div
            className="jrpg-frame w-full max-w-md space-y-4 p-5 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-amber-400/50 bg-amber-950/70 text-amber-300">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-amber-300">
                  Kenali Budaya {bossGateLockedLevel.name} Dulu, Yuk!
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-200">
                  Tombol Lawan Bos terbuka setelah kamu menyelesaikan minimal 1 kegiatan budaya di Stage{' '}
                  {String(bossGateLockedLevel.level).padStart(2, '0')} (mengenal Rumah Adat atau
                  mengikuti Budaya Daerah saat Jelajah).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setBossGateLockedLevel(null);
                }}
                className="jrpg-btn-steel inline-flex min-h-[44px] items-center px-4 py-2 text-sm font-bold"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  const target = bossGateLockedLevel;
                  setBossGateLockedLevel(null);
                  onStartExploration(target);
                }}
                className="jrpg-btn-gold inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 font-display text-sm font-extrabold"
              >
                <Compass className="h-4 w-4" />
                <span>Mulai Jelajah</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cultural Atlas Modal */}
      {cultureAtlasOpen && (
        <IslandCultureAtlasModal
          profile={profile}
          initialRegionId={activeRegionId}
          initialLevel={selectedLevel.level}
          onClose={() => setCultureAtlasOpen(false)}
        />
      )}

      {/* Bottom Console Info Feed Bar */}
      <ConsoleInfoFeed
        position="absolute"
        label={
          hoverFeed?.label ??
          `Peta Indonesia · ${selectedLevel.regionName} · Stage ${String(selectedLevel.level).padStart(2, '0')}`
        }
        message={
          hoverFeed?.text ??
          (isSelectedUnlocked
            ? `Bos: ${selectedLevel.bossName} (${selectedLevel.bossHp} HP) · ${selectedCulture.tribeName}${
                selectedProgress?.completed ? ` · ${selectedProgress.stars}/3 Bintang` : ''
              }`
            : `Tuntaskan Stage ${selectedLevel.level - 1} terlebih dahulu untuk membuka wilayah ini.`)
        }
        tone={isSelectedUnlocked ? 'gold' : 'neutral'}
        hints={[
          { key: 'Seret', label: 'Putar Peta' },
          { key: 'Gulir', label: 'Zoom' },
          { key: 'Klik', label: 'Pilih Pulau' },
        ]}
      />
    </div>
  );
};
