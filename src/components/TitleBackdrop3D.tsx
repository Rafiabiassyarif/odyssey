import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { CharacterCustomization, SchoolTier } from '../types/game';
import {
  createGroundTexture,
  createStudioContext,
  scheduleNextFrame,
  setupBiomeAtmosphere,
} from '../three/engine';
import { buildDetailedShip3D, buildCoconutPalm3D, buildLighthouse3D } from '../three/buildProps3D';
import { createOceanMaterial } from '../three/webgpuMaterials';
import { animateStudent3D, buildStudent3D, type Student3DRig } from '../three/buildStudent3D';
import { getVariantsForTier, pickClassmateVariants, variantCustomization } from '../data/characters';

// Classmates sharing the forward deck with the hero: [x, z, rotY, animation phase]
const DECK_CLASSMATE_SPOTS: [number, number, number, number][] = [
  [-0.95, 1.25, 0.5, 0.0],
  [1.15, 0.35, -0.2, 1.3],
  [0.55, 1.05, 0.2, 2.6],
];

function buildDeckClassmates(tier: SchoolTier, customization: CharacterCustomization): Student3DRig[] {
  return pickClassmateVariants(tier, customization.characterVariant, DECK_CLASSMATE_SPOTS.length, 2).map(
    (v, i) => {
      const rig = buildStudent3D(
        tier,
        variantCustomization(v, { ...customization, headgear: 'none', weapon: 'wooden_ruler' })
      );
      const [x, z, ry] = DECK_CLASSMATE_SPOTS[i];
      rig.group.scale.setScalar(0.78);
      rig.group.position.set(x, 1.2, z);
      rig.group.rotation.y = ry;
      return rig;
    }
  );
}
import {
  BIOME_PALETTES,
  buildOrganicIslandMesh,
  evalCoastRadius,
  sampleWorldMapPeakHeight,
  WORLD_MAP_ISLANDS,
} from '../three/islandGeometry';

interface TitleBackdrop3DProps {
  tier: SchoolTier;
  customization: CharacterCustomization;
  cameraMode: 'title' | 'create';
}

interface GullActor {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  orbitRadius: number;
  orbitSpeed: number;
  baseY: number;
  phase: number;
  centerX: number;
  centerZ: number;
}

interface CloudActor {
  group: THREE.Group;
  speed: number;
  baseY: number;
  bobPhase: number;
}

function buildCloudCluster(scale = 1): THREE.Group {
  const cloud = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xffe8c2,
    emissiveIntensity: 0.12,
    roughness: 0.92,
    metalness: 0,
  });

  const puffs: [number, number, number, number][] = [
    [0, 0.25, 0, 1.8],
    [-1.45, 0.0, 0.2, 1.3],
    [1.55, 0.05, -0.15, 1.4],
    [0.5, 0.55, 0.35, 1.2],
    [-0.65, -0.1, -0.45, 1.15],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.position.set(x, y, z);
    m.scale.set(1.25, 0.68, 0.9);
    cloud.add(m);
  });
  cloud.scale.setScalar(scale);
  return cloud;
}

function buildSeagull(): { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh } {
  const group = new THREE.Group();
  const gullMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.2,
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.26, 4, 8), gullMat);
  body.rotation.x = Math.PI / 2;
  group.add(body);

  const wingGeo = new THREE.BoxGeometry(0.55, 0.025, 0.16);
  wingGeo.translate(0.275, 0, 0);
  const leftWing = new THREE.Mesh(wingGeo, gullMat);
  const rightWingGeo = new THREE.BoxGeometry(0.55, 0.025, 0.16);
  rightWingGeo.translate(-0.275, 0, 0);
  const rightWing = new THREE.Mesh(rightWingGeo, gullMat);

  group.add(leftWing, rightWing);
  return { group, leftWing, rightWing };
}

export const TitleBackdrop3D: React.FC<TitleBackdrop3DProps> = ({
  tier,
  customization,
  cameraMode,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const studentMountRef = useRef<THREE.Group | null>(null);
  const studentRigRef = useRef<Student3DRig | null>(null);
  const classmateRigsRef = useRef<Student3DRig[]>([]);
  const cameraModeRef = useRef<'title' | 'create'>(cameraMode);

  // Keep camera mode ref synchronized without restarting WebGL
  useEffect(() => {
    cameraModeRef.current = cameraMode;
    // Students are procedural chibis now: nothing to preload for the picker
  }, [cameraMode]);

  // Swap ONLY the converted 3D Anime Student Hero on the ship deck when tier/customization changes
  useEffect(() => {
    const mount = studentMountRef.current;
    if (!mount) return;

    if (studentRigRef.current) {
      mount.remove(studentRigRef.current.group);
      studentRigRef.current.dispose();
      studentRigRef.current = null;
    }

    const nextRig = buildStudent3D(tier, customization);
    // Stand cleanly on the open planked forward deck (deck y = 1.19) facing the camera
    nextRig.group.scale.setScalar(0.84);
    nextRig.group.position.set(0.04, 1.2, 1.88);
    nextRig.group.rotation.y = 0.2;
    mount.add(nextRig.group);
    studentRigRef.current = nextRig;

    classmateRigsRef.current.forEach((r) => {
      mount.remove(r.group);
      r.dispose();
    });
    classmateRigsRef.current = buildDeckClassmates(tier, customization);
    classmateRigsRef.current.forEach((r) => mount.add(r.group));
  }, [tier, customization]);

  // Initialize persistent AAA Console Title 3D World once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let studio: ReturnType<typeof createStudioContext>;
    try {
      studio = createStudioContext(container, 43, 0.2, 320);
    } catch {
      return;
    }
    const { renderer, scene, camera, isSoftwareGl, isWebGpu } = studio;
    renderer.toneMappingExposure = 1.12;

    setupBiomeAtmosphere(scene, 'worldmap', 45, 0.0044);

    // Golden-hour sun disc & soft warm rim glow in upper-right sky
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(4.6, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false })
    );
    sunDisc.position.set(52, 30, -96);
    scene.add(sunDisc);

    const sunHalo = new THREE.Mesh(
      new THREE.RingGeometry(4.8, 12.5, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.26,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
      })
    );
    sunHalo.position.copy(sunDisc.position);
    sunHalo.lookAt(0, 6, 15);
    scene.add(sunHalo);

    // ================= ANIMATED WEBGPU TSL / PBR TROPICAL OCEAN =================
    const oceanTex = createGroundTexture(renderer, 'ocean');
    oceanTex.repeat.set(34, 34);
    const oceanSegs = isWebGpu ? 88 : 16;
    const oceanMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 340, oceanSegs, oceanSegs),
      createOceanMaterial(isWebGpu, oceanTex, 0x0ea5e9, 0.24)
    );
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.y = 0;
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    // Translucent turquoise shimmer layer drifting at slight angle
    const shimmerTex = createGroundTexture(renderer, 'ocean');
    shimmerTex.repeat.set(22, 22);
    const shimmerPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320, 1, 1),
      new THREE.MeshBasicMaterial({
        map: shimmerTex,
        color: 0x7dd3fc,
        transparent: true,
        opacity: isWebGpu ? 0.09 : 0.16,
        depthWrite: false,
      })
    );
    shimmerPlane.rotation.x = -Math.PI / 2;
    shimmerPlane.position.y = 0.08;
    scene.add(shimmerPlane);

    // ================= HERO ORGANIC VOLCANIC ISLAND (RIGHT-MIDGROUND) =================
    const mainDef = WORLD_MAP_ISLANDS.pantai_cakrawala;
    const grassTex = createGroundTexture(renderer, 'grass_sand');
    const { islandGroup: heroIsland, foamMesh: heroFoam } = buildOrganicIslandMesh({
      radiusFn: (ang) => evalCoastRadius(ang, 14.2, mainDef.spec),
      palette: BIOME_PALETTES.pantai_cakrawala,
      groundTex: grassTex,
      waterLevel: -0.95,
      angularSegments: 84,
      interiorElevationFn: (lx, lz, normR) => sampleWorldMapPeakHeight(mainDef, lx * 0.72, lz * 0.72, normR) * 1.35,
    });
    heroIsland.position.set(14.5, 0.95, -18.5);
    heroIsland.rotation.y = 0.45;
    scene.add(heroIsland);

    // Volcanic spire & glowing summit crystal beacon on hero island
    const volcanoPeak = new THREE.Mesh(
      new THREE.ConeGeometry(4.4, 7.6, 11),
      new THREE.MeshStandardMaterial({ color: 0x3f4f5c, roughness: 0.9 })
    );
    volcanoPeak.position.set(-2.2, 4.6, -1.6);
    volcanoPeak.castShadow = true;
    heroIsland.add(volcanoPeak);

    const volcanoRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.25, 8, 18),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.65,
        roughness: 0.4,
      })
    );
    volcanoRim.rotation.x = Math.PI / 2;
    volcanoRim.position.set(-2.2, 8.2, -1.6);
    heroIsland.add(volcanoRim);

    // Detailed Nusantara Coastal Lighthouse with Rotating Golden Searchlight Beam
    const lighthouse = buildLighthouse3D(0.72);
    lighthouse.group.position.set(7.4, 0.9, 5.2);
    heroIsland.add(lighthouse.group);

    // Detailed Swaying Coconut Palm Trees across the volcanic island
    const palmGroups: THREE.Group[] = [];
    const palmPlacements: [number, number, number, number][] = [
      [4.2, 1.1, 4.6, 0.82],
      [6.1, 0.8, 2.2, 0.72],
      [2.2, 1.6, 6.2, 0.88],
      [-5.4, 1.0, 4.2, 0.78],
      [-7.2, 0.7, 1.2, 0.68],
      [-3.2, 1.9, 3.8, 0.84],
      [8.4, 0.7, -1.5, 0.75],
      [3.5, 1.8, -5.2, 0.86],
    ];
    palmPlacements.forEach(([px, py, pz, s], idx) => {
      const p = buildCoconutPalm3D(isWebGpu, s, idx + 1);
      p.position.set(px, py, pz);
      heroIsland.add(p);
      palmGroups.push(p);
    });

    // ================= FLOATING SKY CITADEL ISLAND (FAR UPPER-RIGHT) =================
    const skyDef = WORLD_MAP_ISLANDS.benteng_awan;
    const marbleTex = createGroundTexture(renderer, 'sky_marble');
    const { islandGroup: skyIsland, foamMesh: skyTrim } = buildOrganicIslandMesh({
      radiusFn: (ang) => evalCoastRadius(ang, 10.4, skyDef.spec),
      palette: BIOME_PALETTES.benteng_awan,
      groundTex: marbleTex,
      angularSegments: 64,
      isFloatingSky: true,
    });
    skyIsland.position.set(34, 16.5, -52);
    skyIsland.rotation.y = -0.3;
    scene.add(skyIsland);

    // Golden citadel spires atop the floating sky island
    const goldSpireMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.22,
      metalness: 0.85,
    });
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const mainCitadel = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 5.4, 8), marbleMat);
    mainCitadel.position.set(0, 2.7, 0);
    const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.2, 8), goldSpireMat);
    mainRoof.position.set(0, 7.0, 0);
    skyIsland.add(mainCitadel, mainRoof);

    // ================= DISTANT WESTERN ROCKY OUTCROP (LEFT HORIZON DEPTH) =================
    const desertDef = WORLD_MAP_ISLANDS.gurun_aksara;
    const { islandGroup: westIslet, foamMesh: westFoam } = buildOrganicIslandMesh({
      radiusFn: (ang) => evalCoastRadius(ang, 8.8, desertDef.spec),
      palette: BIOME_PALETTES.gurun_aksara,
      waterLevel: -0.95,
      angularSegments: 52,
      interiorElevationFn: (lx, lz, normR) => sampleWorldMapPeakHeight(desertDef, lx * 0.8, lz * 0.8, normR) * 1.1,
    });
    westIslet.position.set(-28, 0.95, -36);
    scene.add(westIslet);

    // ================= HERO DETAILED PHINISI SHIP + LIVE 3D STUDENT =================
    const shipRoot = new THREE.Group();
    shipRoot.position.set(4.5, 0.14, 3.6);
    shipRoot.rotation.y = -0.58;
    scene.add(shipRoot);

    const shipMesh = buildDetailedShip3D('odyssey', 1.32, true);
    shipRoot.add(shipMesh);

    // Distant patrolling Enemy Pirate Warship on the left-mid horizon
    const pirateShip = buildDetailedShip3D('pirate', 0.88);
    pirateShip.position.set(-19, 0.12, -20);
    pirateShip.rotation.y = 0.82;
    scene.add(pirateShip);

    // Attach student mount directly inside shipMesh so the student pitches/rolls seamlessly with the deck
    const studentMount = new THREE.Group();
    shipMesh.add(studentMount);
    studentMountRef.current = studentMount;

    const initialRig = buildStudent3D(tier, customization);
    initialRig.group.scale.setScalar(0.84);
    initialRig.group.position.set(0.04, 1.2, 1.88);
    initialRig.group.rotation.y = 0.2;
    studentMount.add(initialRig.group);
    studentRigRef.current = initialRig;
    classmateRigsRef.current = buildDeckClassmates(tier, customization);
    classmateRigsRef.current.forEach((r) => studentMount.add(r.group));

    // Crisp V-shaped sea-foam wake trailing behind the ship hull
    const wakeMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const wakeLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 9.5), wakeMat);
    wakeLeft.rotation.x = -Math.PI / 2;
    wakeLeft.rotation.z = 0.24;
    wakeLeft.position.set(-2.1, 0.08, -6.2);
    const wakeRight = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 9.5), wakeMat);
    wakeRight.rotation.x = -Math.PI / 2;
    wakeRight.rotation.z = -0.24;
    wakeRight.position.set(2.1, 0.08, -6.2);
    shipRoot.add(wakeLeft, wakeRight);

    // ================= DRIFTING 3D CUMULUS CLOUDS =================
    const clouds: CloudActor[] = [];
    const cloudConfigs: [number, number, number, number, number][] = [
      [-32, 16, -45, 2.2, 0.55],
      [-8, 19, -58, 2.6, 0.42],
      [18, 15, -42, 2.0, 0.62],
      [44, 20, -64, 2.8, 0.38],
      [-45, 13, -24, 1.9, 0.5],
      [38, 12, -26, 1.8, 0.58],
      [6, 17, -75, 3.0, 0.34],
      [-20, 21, -70, 2.5, 0.46],
    ];
    cloudConfigs.forEach(([cx, cy, cz, sc, sp], idx) => {
      const grp = buildCloudCluster(sc);
      grp.position.set(cx, cy, cz);
      scene.add(grp);
      clouds.push({ group: grp, speed: sp, baseY: cy, bobPhase: idx * 1.1 });
    });

    // ================= CIRCLING ANIMATED SEAGULLS =================
    const gulls: GullActor[] = [];
    for (let i = 0; i < 6; i++) {
      const g = buildSeagull();
      g.group.scale.setScalar(0.85 + (i % 3) * 0.14);
      scene.add(g.group);
      gulls.push({
        ...g,
        orbitRadius: 8 + i * 2.6,
        orbitSpeed: 0.28 + (i % 3) * 0.08,
        baseY: 6.4 + (i % 4) * 1.4,
        phase: (i / 6) * Math.PI * 2,
        centerX: i < 3 ? 11 : 4.5,
        centerZ: i < 3 ? -14 : 1.5,
      });
    }

    // ================= GOLDEN SUNLIT SEA-BREEZE MOTES (INSTANCED) =================
    const moteCount = isSoftwareGl ? 32 : 68;
    const moteGeo = new THREE.OctahedronGeometry(0.09, 0);
    const moteMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.72,
    });
    const moteInstanced = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    moteInstanced.frustumCulled = false;
    scene.add(moteInstanced);

    const moteSeeds = Array.from({ length: moteCount }, (_, i) => ({
      x: -14 + ((i * 19.3) % 44),
      y: 0.8 + ((i * 7.1) % 10.5),
      z: -16 + ((i * 13.7) % 30),
      speed: 0.35 + (i % 5) * 0.12,
      phase: i * 0.9,
      scale: 0.45 + (i % 4) * 0.22,
    }));

    // Pre-allocated animation helpers (zero per-frame GC)
    const dummy = new THREE.Object3D();
    const camGoalPos = new THREE.Vector3();
    const camGoalLook = new THREE.Vector3();
    const currentLook = new THREE.Vector3(5.6, 2.7, -2.5);
    const UP_AXIS = new THREE.Vector3(0, 1, 0);
    const frameFeet = new THREE.Vector3();
    const frameTarget = new THREE.Vector3();
    const frameSmooth = new THREE.Vector3();
    const frameDir = new THREE.Vector3();
    const frameRight = new THREE.Vector3();
    let frameReady = false;
    const frameQuat = new THREE.Quaternion();
    const frameLocal = new THREE.Vector3();
    const FRAME_CAM_ANCHOR = new THREE.Vector3(1.15, 3.55, 11.4);
    const STUDENT_FACE_OFFSET = 0;
    const TITLE_STUDENT_YAW = 0.2;
    const dampAngle = (from: number, to: number, lambda: number, delta: number) => {
      let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      return from + diff * (1 - Math.exp(-lambda * delta));
    };
    const frameBox = new THREE.Box3();
    const frameSize = new THREE.Vector3();
    let measuredBodyH = 1.6;
    const frameCenterOffset = new THREE.Vector3(0, 0.85, 0);
    // Free (uncovered) part of the screen beside the setup form, as width fraction + centre in NDC
    const freeArea = { width: 1, centerNdc: 0 };
    const measureFreeArea = () => {
      const w = Math.max(container.clientWidth, 320);
      const panel = document.querySelector('[data-setup-panel]');
      const right = panel ? panel.getBoundingClientRect().right : 0;
      if (!panel || right <= 0 || right > w * 0.8) {
        freeArea.width = 1;
        freeArea.centerNdc = 0;
        return;
      }
      const freeW = w - right;
      freeArea.width = freeW / w;
      freeArea.centerNdc = ((right + freeW / 2) / w) * 2 - 1;
    };

    // Initial heroic console title camera
    camera.position.set(1.2, 4.4, 15.8);
    camera.lookAt(currentLook);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      studio.setSize(w, h);
      measureFreeArea();
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let isTimeout = false;
    let disposed = false;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const motionScale = prefersReducedMotion ? 0.12 : 1.0;

      // 1. Scroll tropical ocean & caustics smoothly
      oceanTex.offset.x = (elapsed * 0.045) % 1;
      oceanTex.offset.y = (elapsed * 0.032) % 1;
      shimmerTex.offset.x = (-elapsed * 0.028) % 1;
      shimmerTex.offset.y = (elapsed * 0.055) % 1;

      // 2. Pulse coastal surf foam & float sky citadel gently
      const surfScale = 1 + Math.sin(elapsed * 2.1) * 0.018 * motionScale;
      heroFoam.scale.set(surfScale, 1, surfScale);
      westFoam.scale.set(surfScale, 1, surfScale);
      skyIsland.position.y = 16.5 + Math.sin(elapsed * 0.75) * 0.65 * motionScale;
      skyTrim.rotation.y = elapsed * 0.04 * motionScale;

      // 3. Gentle tropical breeze swaying palm fronds
      for (let i = 0; i < palmGroups.length; i++) {
        const p = palmGroups[i];
        p.rotation.z = Math.sin(elapsed * 1.4 + i * 0.9) * 0.045 * motionScale;
      }

      // 4. Odyssey Sailing Ship, Coastal Lighthouse Beam & Distant Pirate Warship
      lighthouse.beamPivot.rotation.y = elapsed * 0.65 * motionScale;
      shipRoot.position.y = 0.14 + Math.sin(elapsed * 1.65) * 0.2 * motionScale;
      shipRoot.rotation.z = Math.sin(elapsed * 1.25) * 0.048 * motionScale;
      shipRoot.rotation.x = Math.cos(elapsed * 1.55) * 0.032 * motionScale;
      wakeMat.opacity = 0.42 + Math.sin(elapsed * 3.1) * 0.12;

      const pAng = elapsed * 0.08 * motionScale;
      pirateShip.position.set(-18 + Math.sin(pAng) * 7.5, 0.12 + Math.sin(elapsed * 1.9 + 1.2) * 0.16, -22 + Math.cos(pAng) * 5.2);
      pirateShip.rotation.y = Math.atan2(Math.cos(pAng) * 7.5, -Math.sin(pAng) * 5.2);
      pirateShip.rotation.z = Math.sin(elapsed * 1.45 + 0.8) * 0.05 * motionScale;

      // 5. Animate the live 3D Anime Student Hero standing on deck
      if (studentRigRef.current) {
        animateStudent3D(studentRigRef.current, elapsed, 'idle');
      }
      for (let ci = 0; ci < classmateRigsRef.current.length; ci++) {
        animateStudent3D(classmateRigsRef.current[ci], elapsed + DECK_CLASSMATE_SPOTS[ci][3], 'idle');
      }
      if (studentRigRef.current) {
        if (studentRigRef.current.capePivot) {
          studentRigRef.current.capePivot.rotation.x = 0.08 + Math.sin(elapsed * 4.2) * 0.06 * motionScale;
        }
      }

      // 6. Drift 3D clouds smoothly across the horizon
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.group.position.x += c.speed * dt * motionScale;
        if (c.group.position.x > 64) c.group.position.x = -62;
        c.group.position.y = c.baseY + Math.sin(elapsed * 0.5 + c.bobPhase) * 0.25 * motionScale;
      }

      // 7. Flap & circle seagulls over the Nusantara bay
      for (let i = 0; i < gulls.length; i++) {
        const g = gulls[i];
        const ang = elapsed * g.orbitSpeed * motionScale + g.phase;
        const gx = g.centerX + Math.cos(ang) * g.orbitRadius;
        const gz = g.centerZ + Math.sin(ang) * g.orbitRadius * 0.72;
        const gy = g.baseY + Math.sin(elapsed * 1.3 + g.phase) * 0.45 * motionScale;
        g.group.position.set(gx, gy, gz);
        g.group.rotation.y = -ang;
        const flap = Math.sin(elapsed * 7.5 + g.phase * 2.1) * 0.48;
        g.leftWing.rotation.z = flap;
        g.rightWing.rotation.z = -flap;
      }

      // 8. Golden sunlit atmospheric motes
      for (let i = 0; i < moteCount; i++) {
        const s = moteSeeds[i];
        const mx = s.x + Math.sin(elapsed * s.speed + s.phase) * 1.2 * motionScale;
        const my = s.y + Math.cos(elapsed * s.speed * 0.9 + s.phase) * 0.7 * motionScale;
        const mz = s.z + Math.cos(elapsed * s.speed * 0.6 + s.phase) * 1.0 * motionScale;
        dummy.position.set(mx, my, mz);
        dummy.rotation.set(elapsed * 0.7 + s.phase, elapsed * 0.9, 0);
        dummy.scale.setScalar(s.scale * (0.7 + 0.3 * Math.sin(elapsed * 2.2 + s.phase)));
        dummy.updateMatrix();
        moteInstanced.setMatrixAt(i, dummy.matrix);
      }
      moteInstanced.instanceMatrix.needsUpdate = true;

      // 9. Cinematic Console Camera Choreography (Title Panorama <-> Hero Deck Close-Up)
      const isCreate = cameraModeRef.current === 'create';
      if (!isCreate) {
        frameReady = false;
        if (camera.near !== 0.2) {
          camera.near = 0.2;
          camera.updateProjectionMatrix();
        }
        const r = studentRigRef.current;
        if (r) r.group.rotation.y = dampAngle(r.group.rotation.y, TITLE_STUDENT_YAW, 4, dt);
      }
      else if (Math.floor(elapsed * 4) !== Math.floor((elapsed - dt) * 4)) {
        measureFreeArea();
        // Re-measure the student (GLB loads async; variants differ in height/accessories)
        const r = studentRigRef.current;
        if (r) {
          frameBox.setFromObject(r.group);
          frameBox.getSize(frameSize);
          if (frameSize.y > 0.4 && frameSize.y < 6) {
            measuredBodyH = frameSize.y;
            r.group.getWorldPosition(frameFeet);
            frameBox.getCenter(frameCenterOffset).sub(frameFeet);
          }
        }
      }
      if (isCreate && studentRigRef.current) {
        // Track the student on the rocking deck and frame the WHOLE body (with head room)
        // inside the free screen area to the right of the setup form panel.
        const rig = studentRigRef.current;
        rig.group.updateWorldMatrix(true, false);
        rig.group.getWorldPosition(frameFeet);
        const bodyH = measuredBodyH;
        frameTarget.copy(frameFeet).add(frameCenterOffset);
        // Damp the target so ship roll never shakes the portrait
        if (!frameReady) {
          frameSmooth.copy(frameTarget);
          frameReady = true;
        }
        frameSmooth.x = THREE.MathUtils.damp(frameSmooth.x, frameTarget.x, 4, dt);
        frameSmooth.y = THREE.MathUtils.damp(frameSmooth.y, frameTarget.y, 3, dt);
        frameSmooth.z = THREE.MathUtils.damp(frameSmooth.z, frameTarget.z, 4, dt);

        // View direction: from the open-sea side of the deck (never blocked by sails/masts)
        frameDir.set(FRAME_CAM_ANCHOR.x - frameSmooth.x, 0, FRAME_CAM_ANCHOR.z - frameSmooth.z).normalize();
        frameDir.applyAxisAngle(UP_AXIS, Math.sin(elapsed * 0.3) * 0.06 * motionScale);

        // Turn the student to face the camera (slight 3/4 angle), compensating the rocking ship
        const parent = rig.group.parent;
        if (parent) {
          parent.getWorldQuaternion(frameQuat).invert();
          frameLocal.copy(frameDir).applyQuaternion(frameQuat);
          const faceYaw = Math.atan2(frameLocal.x, frameLocal.z) + STUDENT_FACE_OFFSET - 0.32;
          rig.group.rotation.y = dampAngle(rig.group.rotation.y, faceYaw, 6, dt);
        }
        frameDir.y = 0.2;
        frameDir.normalize();

        const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
        const freeFrac = Math.max(0.25, freeArea.width);
        // Fit height (body + ~35% room) and width (~0.75 body) of the free area
        const distH = (bodyH * 1.35) / 2 / tanHalf;
        const distW = (bodyH * 0.75) / 2 / (tanHalf * camera.aspect * freeFrac);
        const dist = Math.max(distH, distW, 2.2);

        // Shift laterally so the student sits at the centre of the free area (NDC x)
        frameRight.crossVectors(UP_AXIS, frameDir).normalize();
        const shift = -freeArea.centerNdc * dist * tanHalf * camera.aspect;
        camGoalLook.copy(frameSmooth).addScaledVector(frameRight, shift);
        camGoalPos.copy(camGoalLook).addScaledVector(frameDir, dist);
        // Clip rigging/ropes that sit between the lens and the student
        const wantNear = Math.max(0.2, dist * 0.82);
        if (Math.abs(camera.near - wantNear) > 0.02) {
          camera.near = wantNear;
          camera.updateProjectionMatrix();
        }
      } else {
        // Wide heroic console title panorama with full unobstructed view of hero's head & face
        camGoalPos.set(
          0.95 + Math.sin(elapsed * 0.18) * 1.9 * motionScale,
          4.4 + Math.sin(elapsed * 0.26) * 0.4 * motionScale,
          15.8 + Math.cos(elapsed * 0.16) * 1.1 * motionScale
        );
        camGoalLook.set(4.5, 3.15, 0.2);
      }

      const dampSpeed = 2.6;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, dampSpeed, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, dampSpeed, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, dampSpeed, dt);

      currentLook.x = THREE.MathUtils.damp(currentLook.x, camGoalLook.x, dampSpeed, dt);
      currentLook.y = THREE.MathUtils.damp(currentLook.y, camGoalLook.y, dampSpeed, dt);
      currentLook.z = THREE.MathUtils.damp(currentLook.z, camGoalLook.z, dampSpeed, dt);
      camera.lookAt(currentLook);

      studio.render();
      scheduleNextFrame(renderer, isSoftwareGl, tick, (id, timeout) => {
        rafId = id;
        isTimeout = timeout;
      });
    };

    tick();

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      if (isTimeout) window.clearTimeout(rafId);
      else window.cancelAnimationFrame(rafId);
      studentMountRef.current = null;
      classmateRigsRef.current.forEach((r) => r.dispose());
      classmateRigsRef.current = [];
      if (studentRigRef.current) {
        studentRigRef.current.dispose();
        studentRigRef.current = null;
      }
      studio.dispose();
    };
    // Initialize WebGL backdrop once; student updates happen cleanly in the dedicated effect above
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full overflow-hidden bg-[#220E60]"
    />
  );
};
