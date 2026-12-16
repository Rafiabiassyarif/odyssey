import * as THREE from 'three';
import type { BossArchetype } from '../types/game';
import { createContactShadow } from './engine';
import { buildGhostBody, isGhostKind } from './buildGhost3D';

export interface Boss3DRig {
  group: THREE.Group;
  bodyRoot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  enragedRing: THREE.Mesh;
  flashMaterials: THREE.MeshStandardMaterial[];
  spinParts: { obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }[];
  floatParts: { obj: THREE.Object3D; baseY: number; amp: number; phase: number }[];
}

function createCurvedBladeGeometry(length = 2.0, width = 0.24): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(width * 0.65, 0.15);
  shape.quadraticCurveTo(width * 1.15, length * 0.55, width * 0.35, length * 0.92);
  shape.lineTo(0, length);
  shape.quadraticCurveTo(-width * 0.18, length * 0.52, -width * 0.12, 0.08);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
}

function createFeatherWingGeometry(span = 1.9, height = 0.95): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(span * 0.45, height * 0.52, span, height * 0.38);
  shape.lineTo(span * 0.86, height * 0.08);
  shape.lineTo(span * 0.94, -height * 0.12);
  shape.lineTo(span * 0.7, -height * 0.28);
  shape.lineTo(span * 0.76, -height * 0.48);
  shape.quadraticCurveTo(span * 0.36, -height * 0.55, 0, -height * 0.22);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
}

function createGearMesh(radius: number, teeth: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.14, 8, 24), mat);
  g.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, radius * 0.22, 12), mat);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.85, radius * 0.11, radius * 0.09), mat);
    spoke.rotation.z = (i * Math.PI) / 4;
    g.add(spoke);
  }
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.18, radius * 0.24, radius * 0.14), mat);
    tooth.position.set(Math.cos(a) * (radius + radius * 0.16), Math.sin(a) * (radius + radius * 0.16), 0);
    tooth.rotation.z = a + Math.PI / 2;
    g.add(tooth);
  }
  return g;
}

/**
 * Builds sculpted multi-part procedural 3D Bosses (18–32 parts) for all 8 archetypes across the 20 Nusantara Odyssey levels.
 * Grounded cleanly at y = 0 with soft contact shadow and animated subparts.
 */
export function buildBoss3D(
  archetype: BossArchetype,
  primaryHex: string,
  accentHex: string
): Boss3DRig {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  group.add(createContactShadow(1.85));

  const primaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(primaryHex),
    roughness: 0.42,
    metalness: 0.36,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    roughness: 0.22,
    metalness: 0.86,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.34,
    metalness: 0.74,
  });
  const trimGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.22,
    metalness: 0.88,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    roughness: 0.72,
    metalness: 0.12,
  });
  const clothMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.65,
    metalness: 0.04,
  });
  const glowEyeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.85,
    roughness: 0.15,
  });

  const flashMaterials: THREE.MeshStandardMaterial[] = [primaryMat, accentMat, darkMetalMat];
  const spinParts: Boss3DRig['spinParts'] = [];
  const floatParts: Boss3DRig['floatParts'] = [];
  const leftArmPivot = new THREE.Group();
  const rightArmPivot = new THREE.Group();

  if (isGhostKind(archetype)) {
    // Bos hantu Nusantara: model hantu lapangan diperbesar, warna utama dari isian admin.
    const ghostRoot = new THREE.Group();
    const ghostHead = new THREE.Group();
    const ghostLimbs: THREE.Object3D[] = [];
    const ghostExtras: THREE.Object3D[] = [];
    flashMaterials.length = 0;
    buildGhostBody(
      archetype,
      {
        bodyPivot: ghostRoot,
        headPivot: ghostHead,
        limbs: ghostLimbs,
        wingsOrTail: ghostExtras,
        track: (m) => {
          flashMaterials.push(m);
          return m;
        },
      },
      new THREE.Color(primaryHex).getHex()
    );
    ghostRoot.scale.setScalar(archetype === 'hantu_begu_ganjang' ? 1.7 : archetype === 'hantu_tuyul' ? 2.6 : 2.1);
    if (archetype === 'hantu_kuntilanak' || archetype === 'hantu_banaspati' || archetype === 'hantu_leyak' || archetype === 'hantu_suanggi') {
      ghostRoot.position.y = 0.5;
    }
    bodyRoot.add(ghostRoot, leftArmPivot, rightArmPivot);
    floatParts.push({ obj: ghostHead, baseY: ghostHead.position.y, amp: 0.05, phase: 0 });
    if (archetype === 'hantu_banaspati') {
      ghostExtras.forEach((obj) => spinParts.push({ obj, axis: 'y', speed: 2.2 }));
    }
  } else if (archetype === 'corsair_captain' || archetype === 'tide_admiral') {
    const isAdmiral = archetype === 'tide_admiral';

    // Heavy armored seafarer boots with knee guards & gold buckles
    [-0.48, 0.48].forEach((lx) => {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.05, 12), leatherMat);
      boot.position.set(lx, 0.52, 0);
      boot.castShadow = true;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.26, 0.22, 12), darkMetalMat);
      cuff.position.set(lx, 0.96, 0);
      const kneePlate = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), trimGoldMat);
      kneePlate.position.set(lx, 0.94, 0.18);
      kneePlate.scale.set(1, 0.8, 0.6);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.56), darkMetalMat);
      sole.position.set(lx, 0.07, 0.1);
      bodyRoot.add(boot, cuff, kneePlate, sole);
    });

    // Flared captain greatcoat with gold lapels & crimson sash
    const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.16, 1.25, 14, 1, false), primaryMat);
    coatSkirt.position.y = 1.48;
    coatSkirt.castShadow = true;
    const coatTrim = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.055, 8, 22), trimGoldMat);
    coatTrim.rotation.x = Math.PI / 2;
    coatTrim.position.y = 0.88;
    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.68, 1.18, 12), darkMetalMat);
    vest.position.set(0, 2.02, 0.08);
    vest.castShadow = true;

    // Gold rib buttons & heavy pirate belt with glowing buckle
    for (let r = 0; r < 3; r++) {
      [-0.22, 0.22].forEach((bx) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), trimGoldMat);
        btn.position.set(bx, 2.34 - r * 0.22, 0.72);
        bodyRoot.add(btn);
      });
    }
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.8, 0.22, 14), leatherMat);
    belt.position.y = 1.48;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.14), trimGoldMat);
    buckle.position.set(0, 1.48, 0.78);
    const buckleGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), glowEyeMat);
    buckleGem.position.set(0, 1.48, 0.86);

    // High standing admiral collar + flowing cape
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.62, 0.42, 14, 1, true, Math.PI * 0.25, Math.PI * 1.5),
      primaryMat
    );
    collar.position.set(0, 2.66, -0.05);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.95, 0.09), primaryMat);
    cape.position.set(0, 1.72, -0.78);
    cape.rotation.x = 0.16;
    cape.castShadow = true;

    bodyRoot.add(coatSkirt, coatTrim, vest, belt, buckle, buckleGem, collar, cape);

    // Massive fringed gold epaulettes
    [-0.92, 0.92].forEach((ex) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), trimGoldMat);
      pad.scale.set(1.3, 0.68, 1.05);
      pad.position.set(ex, 2.56, 0);
      pad.castShadow = true;
      const fringe = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.26, 12), accentMat);
      fringe.position.set(ex * 1.08, 2.36, 0);
      bodyRoot.add(pad, fringe);
    });

    // Head, braided beard, scar/eyepatch & glowing eyes
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xd9a078, roughness: 0.62 })
    );
    head.position.y = 2.98;
    head.castShadow = true;

    const beardMain = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.65, 9), darkMetalMat);
    beardMain.rotation.x = Math.PI;
    beardMain.position.set(0, 2.66, 0.28);
    const mustacheL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.1), darkMetalMat);
    mustacheL.position.set(-0.18, 2.86, 0.42);
    mustacheL.rotation.z = 0.22;
    const mustacheR = mustacheL.clone();
    mustacheR.position.x = 0.18;
    mustacheR.rotation.z = -0.22;

    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), glowEyeMat);
    eyeR.position.set(0.16, 3.04, 0.41);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), isAdmiral ? glowEyeMat : darkMetalMat);
    eyeL.position.set(-0.16, 3.04, 0.41);
    const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 10), leatherMat);
    patch.rotation.x = Math.PI / 2;
    patch.position.set(-0.16, 3.04, 0.44);
    bodyRoot.add(head, beardMain, mustacheL, mustacheR, eyeR, eyeL);
    if (!isAdmiral) bodyRoot.add(patch);

    // Grand Tricorn / Bicorne Hat with gold trim, skull crest & plume feather
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 3.36, 0);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.12, 6), darkMetalMat);
    const brimTrim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.05, 6, 6), trimGoldMat);
    brimTrim.rotation.x = Math.PI / 2;
    brimTrim.position.y = 0.05;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.68, 0.48, 8), darkMetalMat);
    crown.position.y = 0.28;
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), glowEyeMat);
    crest.position.set(0, 0.32, 0.62);
    // Curved red/white plume
    const plumeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 0.42, 0.1),
      new THREE.Vector3(0.82, 0.88, -0.18),
      new THREE.Vector3(0.95, 0.62, -0.58),
    ]);
    const plume = new THREE.Mesh(
      new THREE.TubeGeometry(plumeCurve, 12, 0.09, 7, false),
      isAdmiral ? clothMat : accentMat
    );
    hatGroup.add(brim, brimTrim, crown, crest, plume);
    bodyRoot.add(hatGroup);

    // Floating ship-wheel aura behind Tide Admiral
    if (isAdmiral) {
      const wheel = createGearMesh(1.35, 8, trimGoldMat);
      wheel.position.set(0, 2.35, -0.95);
      bodyRoot.add(wheel);
      spinParts.push({ obj: wheel, axis: 'z', speed: 0.7 });
    }

    // Arms + Curved Runic Cutlass (Right) & Iron Hook / Shield (Left)
    leftArmPivot.position.set(-1.02, 2.38, 0);
    rightArmPivot.position.set(1.02, 2.38, 0);

    [leftArmPivot, rightArmPivot].forEach((p, idx) => {
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.85, 8, 12), primaryMat);
      sleeve.position.y = -0.45;
      sleeve.castShadow = true;
      const cuffG = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.23, 0.22, 10), trimGoldMat);
      cuffG.position.y = -0.82;
      const gauntlet = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 10), darkMetalMat);
      gauntlet.position.y = -1.0;
      p.add(sleeve, cuffG, gauntlet);

      if (idx === 1) {
        // Ornate Curved Cutlass with gold basket hilt & glowing fuller
        const weapon = new THREE.Group();
        weapon.position.set(0, -1.0, 0.14);
        weapon.rotation.x = Math.PI / 2.2;
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8), leatherMat);
        const guard = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 14, Math.PI * 1.2), trimGoldMat);
        guard.position.set(0, 0.16, 0.08);
        const blade = new THREE.Mesh(createCurvedBladeGeometry(2.1, 0.28), accentMat);
        blade.position.set(-0.08, 0.22, -0.03);
        blade.castShadow = true;
        const runeCore = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.35, 0.09), glowEyeMat);
        runeCore.position.set(0.05, 0.95, 0);
        weapon.add(grip, guard, blade, runeCore);
        p.add(weapon);
      } else {
        // Left arm holds a Heavy Iron Anchor / Buckler
        const buckler = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 12), darkMetalMat);
        buckler.rotation.z = Math.PI / 2;
        buckler.position.set(-0.22, -0.92, 0.15);
        const bucklerRim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 18), trimGoldMat);
        bucklerRim.rotation.y = Math.PI / 2;
        bucklerRim.position.set(-0.22, -0.92, 0.15);
        const bossSpike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), glowEyeMat);
        bossSpike.rotation.z = Math.PI / 2;
        bossSpike.position.set(-0.42, -0.92, 0.15);
        p.add(buckler, bucklerRim, bossSpike);
      }
      bodyRoot.add(p);
    });
  } else if (archetype === 'reef_crab_mech') {
    // 6-Legged Articulated Hydraulic Armored Crab Mech
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const legG = new THREE.Group();
        legG.position.set(side * 1.05, 1.08, (i - 1) * 0.62);
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.92, 8), darkMetalMat);
        upper.position.set(side * 0.35, 0.05, 0);
        upper.rotation.z = -side * 1.05;
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), trimGoldMat);
        knee.position.set(side * 0.72, 0.14, 0);
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 1.25, 8), primaryMat);
        lower.position.set(side * 0.85, -0.45, 0);
        lower.rotation.z = side * 0.18;
        lower.castShadow = true;
        legG.add(upper, knee, lower);
        bodyRoot.add(legG);
      }
    }

    // Layered riveted armored carapace
    const lowerHull = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.92, 0.56, 14), darkMetalMat);
    lowerHull.position.y = 1.15;
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1.25, 18, 14), primaryMat);
    shell.scale.set(1.28, 0.72, 1.12);
    shell.position.y = 1.62;
    shell.castShadow = true;
    const spinePlate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 1.65), trimGoldMat);
    spinePlate.position.set(0, 2.34, -0.05);
    bodyRoot.add(lowerHull, shell, spinePlate);

    // Twin steam exhaust pipes + rotating radar turbine on back
    [-0.72, 0.72].forEach((px) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.95, 10), darkMetalMat);
      pipe.position.set(px, 2.35, -0.78);
      pipe.rotation.x = -0.25;
      const cap = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 6, 12), trimGoldMat);
      cap.position.set(px, 2.8, -0.9);
      cap.rotation.x = Math.PI / 2 - 0.25;
      bodyRoot.add(pipe, cap);
    });
    const dorsalGear = createGearMesh(0.55, 8, trimGoldMat);
    dorsalGear.rotation.x = Math.PI / 2;
    dorsalGear.position.set(0, 2.6, -0.2);
    bodyRoot.add(dorsalGear);
    spinParts.push({ obj: dorsalGear, axis: 'y', speed: 1.6 });

    // Glowing Sensor Visor & Mandibles
    const visorHousing = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 0.52), darkMetalMat);
    visorHousing.position.set(0, 1.56, 1.05);
    const visorBar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 0.12), glowEyeMat);
    visorBar.position.set(0, 1.58, 1.3);
    bodyRoot.add(visorHousing, visorBar);

    [-0.42, 0.42].forEach((ex) => {
      const eyePod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.38, 10), trimGoldMat);
      eyePod.position.set(ex, 2.08, 0.85);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), glowEyeMat);
      lens.position.set(ex, 2.26, 0.92);
      bodyRoot.add(eyePod, lens);
    });

    // Twin Giant Hydraulic Pincers (upper + lower jaw!)
    leftArmPivot.position.set(-1.35, 1.62, 0.5);
    rightArmPivot.position.set(1.35, 1.62, 0.5);
    [leftArmPivot, rightArmPivot].forEach((p, idx) => {
      const s = idx === 0 ? -1 : 1;
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.85, 10), darkMetalMat);
      piston.rotation.x = Math.PI / 2;
      piston.position.set(s * 0.18, 0, 0.38);
      const housing = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), primaryMat);
      housing.scale.set(1.05, 0.82, 1.32);
      housing.position.set(s * 0.25, 0.04, 0.95);
      housing.castShadow = true;
      const upperJaw = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.88, 5), accentMat);
      upperJaw.rotation.x = Math.PI / 2 - 0.18;
      upperJaw.position.set(s * 0.25, 0.2, 1.62);
      const lowerJaw = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.72, 5), trimGoldMat);
      lowerJaw.rotation.x = Math.PI / 2 + 0.22;
      lowerJaw.position.set(s * 0.25, -0.18, 1.56);
      p.add(piston, housing, upperJaw, lowerJaw);
      bodyRoot.add(p);
    });
  } else if (archetype === 'sand_golem') {
    // Ancient Runic Monolith Golem with Orbiting Shoulder Stones & Glowing Fissures
    const stoneMat = primaryMat;
    const runeMat = glowEyeMat;

    [-0.58, 0.58].forEach((lx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.32, 0.88), darkMetalMat);
      foot.position.set(lx, 0.16, 0.08);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 1.02, 6), stoneMat);
      pillar.position.set(lx, 0.74, 0);
      pillar.castShadow = true;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.055, 6, 6), trimGoldMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(lx, 0.92, 0);
      bodyRoot.add(foot, pillar, band);
    });

    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.62, 0.55, 6), darkMetalMat);
    pelvis.position.y = 1.38;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 0.82, 1.48, 6), stoneMat);
    torso.position.y = 2.25;
    torso.castShadow = true;
    const chestCage = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 8, 6), trimGoldMat);
    chestCage.position.set(0, 2.28, 0.96);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), runeMat);
    core.position.set(0, 2.28, 0.96);
    spinParts.push({ obj: core, axis: 'y', speed: 2.2 });
    bodyRoot.add(pelvis, torso, chestCage, core);

    // Carved monolith head with glowing fissure eyes & crystal crown
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.92, 0.88), stoneMat);
    head.position.y = 3.36;
    head.castShadow = true;
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.2, 0.96), trimGoldMat);
    brow.position.y = 3.72;
    [-0.24, 0.24].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.1), runeMat);
      eye.position.set(ex, 3.42, 0.44);
      bodyRoot.add(eye);
    });
    const crownShard = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), runeMat);
    crownShard.scale.set(0.7, 1.5, 0.7);
    crownShard.position.y = 4.18;
    floatParts.push({ obj: crownShard, baseY: 4.18, amp: 0.14, phase: 0 });
    bodyRoot.add(head, brow, crownShard);

    // Orbiting floating rune boulders around shoulders
    const orbitRing = new THREE.Group();
    orbitRing.position.y = 2.85;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), i % 2 === 0 ? accentMat : stoneMat);
      shard.position.set(Math.cos(a) * 1.65, 0.2 * (i % 2 === 0 ? 1 : -1), Math.sin(a) * 1.45);
      orbitRing.add(shard);
    }
    bodyRoot.add(orbitRing);
    spinParts.push({ obj: orbitRing, axis: 'y', speed: 1.1 });

    // Massive Rune-Banded Stone Fists
    leftArmPivot.position.set(-1.42, 2.68, 0);
    rightArmPivot.position.set(1.42, 2.68, 0);
    [leftArmPivot, rightArmPivot].forEach((p, idx) => {
      const s = idx === 0 ? -1 : 1;
      const pauldron = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.05, 5), accentMat);
      pauldron.position.set(s * 0.08, 0.42, 0);
      pauldron.rotation.z = -s * 0.35;
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.78, 6), darkMetalMat);
      upperArm.position.y = -0.35;
      const fist = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.12, 0.72), stoneMat);
      fist.position.y = -1.1;
      fist.castShadow = true;
      const fistRune = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.76), runeMat);
      fistRune.position.y = -1.1;
      p.add(pauldron, upperArm, fist, fistRune);
      bodyRoot.add(p);
    });
  } else if (archetype === 'logic_sphinx' || archetype === 'canal_automaton') {
    // Hovering Bronze Clockwork Automaton / Grand Logic Sphinx
    const hoverCone = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.18, 10), accentMat);
    hoverCone.rotation.x = Math.PI;
    hoverCone.position.y = 0.85;
    const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 8, 24), glowEyeMat);
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 0.38;
    spinParts.push({ obj: hoverRing, axis: 'z', speed: 2.0 });

    const chassis = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.68, 1.65, 12), primaryMat);
    chassis.position.y = 2.08;
    chassis.castShadow = true;
    const chestDial = createGearMesh(0.46, 10, trimGoldMat);
    chestDial.position.set(0, 2.15, 0.88);
    spinParts.push({ obj: chestDial, axis: 'z', speed: 1.5 });
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), glowEyeMat);
    chestCore.position.set(0, 2.15, 0.94);

    // Twin Counter-Rotating Astrolabe Halos behind torso
    const outerHalo = createGearMesh(1.55, 16, trimGoldMat);
    outerHalo.position.set(0, 2.55, -0.58);
    const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.07, 8, 28), glowEyeMat);
    innerHalo.position.set(0, 2.55, -0.45);
    spinParts.push({ obj: outerHalo, axis: 'z', speed: 0.75 });
    spinParts.push({ obj: innerHalo, axis: 'y', speed: -1.4 });

    bodyRoot.add(hoverCone, hoverRing, chassis, chestDial, chestCore, outerHalo, innerHalo);

    // Sculpted Pharaoh/Automaton Mask Head + Crest
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 1), accentMat);
    head.position.y = 3.25;
    head.castShadow = true;
    const headdressL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.44), primaryMat);
    headdressL.position.set(-0.52, 3.12, -0.04);
    headdressL.rotation.z = 0.22;
    const headdressR = headdressL.clone();
    headdressR.position.x = 0.52;
    headdressR.rotation.z = -0.22;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.22, 0.34), darkMetalMat);
    visor.position.set(0, 3.26, 0.42);
    const optic = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.08), glowEyeMat);
    optic.position.set(0, 3.26, 0.6);
    const crownGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), glowEyeMat);
    crownGem.position.set(0, 3.92, 0.14);
    floatParts.push({ obj: crownGem, baseY: 3.92, amp: 0.1, phase: 1.2 });
    bodyRoot.add(head, headdressL, headdressR, visor, optic, crownGem);

    // Floating Articulated Brass Blade-Arms
    leftArmPivot.position.set(-1.26, 2.48, 0);
    rightArmPivot.position.set(1.26, 2.48, 0);
    [leftArmPivot, rightArmPivot].forEach((p, idx) => {
      const s = idx === 0 ? -1 : 1;
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), trimGoldMat);
      const wingBlade = new THREE.Mesh(createCurvedBladeGeometry(1.45, 0.28), darkMetalMat);
      wingBlade.position.set(s * 0.08, -1.4, 0.1);
      wingBlade.rotation.z = s * 0.12;
      wingBlade.castShadow = true;
      const edgeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 0.09), glowEyeMat);
      edgeGlow.position.set(s * 0.14, -0.82, 0.15);
      p.add(shoulder, wingBlade, edgeGlow);
      bodyRoot.add(p);
    });
  } else {
    // Cloud Valkyrie & Level 20 Sky Emperor — Multi-Blade Celestial Wings & Blazing Sun Halberd
    const isEmperor = archetype === 'sky_emperor';

    const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.26, 2.25, 16), primaryMat);
    cloak.position.y = 1.25;
    cloak.castShadow = true;
    const cloakHem = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.06, 8, 26), trimGoldMat);
    cloakHem.rotation.x = Math.PI / 2;
    cloakHem.position.y = 0.16;

    const breastplate = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.64, 1.24, 12), accentMat);
    breastplate.position.y = 2.15;
    breastplate.castShadow = true;
    const chestStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glowEyeMat);
    chestStar.position.set(0, 2.26, 0.78);
    const waistSash = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.24, 14), darkMetalMat);
    waistSash.position.y = 1.56;
    bodyRoot.add(cloak, cloakHem, breastplate, chestStar, waistSash);

    // Sculpted Multi-Tier Feathered Celestial Wings (upper + lower pinions!)
    const wingMat = isEmperor
      ? trimGoldMat
      : new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.2 });
    const upperWingGeo = createFeatherWingGeometry(2.05, 1.02);
    const lowerWingGeo = createFeatherWingGeometry(1.48, 0.72);

    [-1, 1].forEach((dir) => {
      const wingRoot = new THREE.Group();
      wingRoot.position.set(dir * 0.56, 2.58, -0.46);

      const upper = new THREE.Mesh(upperWingGeo, wingMat);
      upper.scale.x = dir;
      upper.rotation.z = dir * 0.36;
      upper.rotation.y = -dir * 0.28;
      upper.castShadow = true;

      const lower = new THREE.Mesh(lowerWingGeo, isEmperor ? glowEyeMat : accentMat);
      lower.scale.x = dir;
      lower.position.set(0, -0.34, -0.06);
      lower.rotation.z = dir * -0.18;
      lower.rotation.y = -dir * 0.34;
      lower.castShadow = true;

      wingRoot.add(upper, lower);
      bodyRoot.add(wingRoot);
    });

    // Armored Celestial Helm with Winged Crest & Sun Crown
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 14), darkMetalMat);
    helm.position.y = 3.16;
    const visorEye = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.13, 0.2), glowEyeMat);
    visorEye.position.set(0, 3.18, 0.42);
    const crownBase = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 8, 20), trimGoldMat);
    crownBase.rotation.x = Math.PI / 2;
    crownBase.position.y = 3.56;
    bodyRoot.add(helm, visorEye, crownBase);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.38, 5), trimGoldMat);
      spike.position.set(Math.cos(a) * 0.46, 3.74, Math.sin(a) * 0.46);
      bodyRoot.add(spike);
    }

    if (isEmperor) {
      const emperorRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.08, 10, 36), glowEyeMat);
      emperorRing.position.set(0, 2.75, -0.68);
      const innerEmperorGear = createGearMesh(1.5, 12, trimGoldMat);
      innerEmperorGear.position.set(0, 2.75, -0.78);
      bodyRoot.add(emperorRing, innerEmperorGear);
      spinParts.push({ obj: innerEmperorGear, axis: 'z', speed: 0.65 });
      spinParts.push({ obj: emperorRing, axis: 'z', speed: -0.9 });
    }

    // Arms + Celestial Sun Halberd
    leftArmPivot.position.set(-1.02, 2.52, 0);
    rightArmPivot.position.set(1.02, 2.52, 0);
    [leftArmPivot, rightArmPivot].forEach((p, idx) => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), trimGoldMat);
      pauldron.scale.set(1.2, 0.8, 1.0);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.92, 6, 10), darkMetalMat);
      arm.position.y = -0.45;
      p.add(pauldron, arm);

      if (idx === 0) {
        const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 3.6, 10), trimGoldMat);
        staff.position.set(0, -0.1, 0.4);
        staff.rotation.x = 0.25;
        const halberdBlade = new THREE.Mesh(createCurvedBladeGeometry(1.15, 0.36), glowEyeMat);
        halberdBlade.position.set(-0.08, 1.25, 0.78);
        halberdBlade.rotation.x = 0.25;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 5), glowEyeMat);
        tip.position.set(0, 1.85, 0.88);
        tip.rotation.x = 0.25;
        p.add(staff, halberdBlade, tip);
      } else {
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glowEyeMat);
        orb.position.set(0, -1.05, 0.28);
        p.add(orb);
        spinParts.push({ obj: orb, axis: 'y', speed: 2.5 });
      }
      bodyRoot.add(p);
    });
  }

  // Enraged Boss Ground Ring (double rune torus)
  const enragedRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.09, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.88 })
  );
  enragedRing.rotation.x = Math.PI / 2;
  enragedRing.position.y = 0.14;
  enragedRing.visible = false;
  group.add(enragedRing);

  return {
    group,
    bodyRoot,
    leftArmPivot,
    rightArmPivot,
    enragedRing,
    flashMaterials,
    spinParts,
    floatParts,
  };
}

export function animateBoss3D(
  rig: Boss3DRig,
  elapsed: number,
  mode: 'idle' | 'attack' | 'hurt' | 'enraged' | 'defeated'
) {
  if (mode === 'defeated') {
    rig.bodyRoot.rotation.x = 1.35;
    rig.bodyRoot.position.y = -0.5;
    rig.enragedRing.visible = false;
    return;
  }

  rig.bodyRoot.rotation.x = mode === 'hurt' ? -0.26 : mode === 'attack' ? 0.28 : 0;
  rig.bodyRoot.position.y = Math.sin(elapsed * 2.4) * 0.12;
  rig.leftArmPivot.rotation.x =
    mode === 'attack' ? -1.45 : Math.sin(elapsed * 2.4) * 0.24;
  rig.rightArmPivot.rotation.x =
    mode === 'attack' ? -1.65 : -Math.sin(elapsed * 2.4) * 0.24;

  const speedBoost = mode === 'enraged' ? 2.4 : mode === 'attack' ? 1.8 : 1.0;
  for (const sp of rig.spinParts) {
    sp.obj.rotation[sp.axis] = elapsed * sp.speed * speedBoost;
  }
  for (const fp of rig.floatParts) {
    fp.obj.position.y = fp.baseY + Math.sin(elapsed * 3.0 + fp.phase) * fp.amp;
  }

  rig.enragedRing.visible = mode === 'enraged';
  if (mode === 'enraged') {
    rig.enragedRing.rotation.z = elapsed * 2.8;
    const s = 1 + Math.sin(elapsed * 6) * 0.08;
    rig.enragedRing.scale.set(s, s, 1);
  }
}
