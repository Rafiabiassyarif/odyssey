import * as THREE from 'three';
import { createRunicCrystalMaterial, createWindFoliageMaterial } from './webgpuMaterials';

// Procedural canvas texture for striped billowing ship sails
const sailTextureCache = new Map<string, THREE.CanvasTexture>();

function getSailTexture(variant: 'odyssey' | 'pirate'): THREE.CanvasTexture {
  const existing = sailTextureCache.get(variant);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'odyssey') {
    ctx.fillStyle = '#faf6ee';
    ctx.fillRect(0, 0, 256, 256);
    // Warm crimson & gold Nusantara maritime bands
    ctx.fillStyle = '#c82333';
    ctx.fillRect(0, 18, 256, 34);
    ctx.fillRect(0, 204, 256, 30);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 56, 256, 10);
    ctx.fillRect(0, 190, 256, 10);
    // Golden compass star emblem in the center
    ctx.save();
    ctx.translate(128, 128);
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 44 : 16;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Dark corsair enemy sail with crimson stripes & crossed-blade insignia
    ctx.fillStyle = '#1e2433';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 22, 256, 26);
    ctx.fillRect(0, 208, 256, 26);
    // White skull-diamond crest
    ctx.save();
    ctx.translate(128, 128);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-42, -38);
    ctx.lineTo(42, 38);
    ctx.moveTo(42, -38);
    ctx.lineTo(-42, 38);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, -4, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e2433';
    ctx.beginPath();
    ctx.arc(-9, -6, 5, 0, Math.PI * 2);
    ctx.arc(9, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Subtle stitched canvas seams
  ctx.strokeStyle = variant === 'odyssey' ? 'rgba(120, 80, 40, 0.14)' : 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  for (let x = 32; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  sailTextureCache.set(variant, tex);
  return tex;
}

/**
 * Helper to create a curved billowing canvas sail mesh.
 */
function createBillowingSail(
  width: number,
  height: number,
  belly: number,
  mat: THREE.Material
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, height, 10, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width * 0.5);
    const ny = y / (height * 0.5);
    const curve = Math.cos(nx * Math.PI * 0.48) * Math.cos(ny * Math.PI * 0.48) * belly;
    pos.setZ(i, curve);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Builds an intricately detailed 28+ part 3D Nusantara Phinisi / Galleon Sailing Ship.
 * Supports both 'odyssey' (Player Hero Vessel) and 'pirate' (Enemy Corsair Warship) variants!
 */
export function buildDetailedShip3D(
  variant: 'odyssey' | 'pirate' = 'odyssey',
  scale = 1,
  heroDeckClear = false
): THREE.Group {
  const ship = new THREE.Group();
  const isPirate = variant === 'pirate';

  const hullMat = new THREE.MeshStandardMaterial({
    color: isPirate ? 0x2a1d19 : 0x733b1d,
    roughness: 0.78,
    metalness: 0.05,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: isPirate ? 0x161110 : 0x4b2410,
    roughness: 0.85,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: isPirate ? 0x3b2c25 : 0xa56937,
    roughness: 0.72,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: isPirate ? 0xb91c1c : 0xf59e0b,
    roughness: 0.25,
    metalness: 0.82,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.32,
    metalness: 0.86,
  });
  const glowWindowMat = new THREE.MeshStandardMaterial({
    color: isPirate ? 0xf97316 : 0xfef08a,
    emissive: isPirate ? 0xea580c : 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const sailMat = new THREE.MeshStandardMaterial({
    map: getSailTexture(variant),
    roughness: 0.68,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const jibMat = new THREE.MeshStandardMaterial({
    color: isPirate ? 0x262f40 : 0xfaf5eb,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const flagMat = new THREE.MeshStandardMaterial({
    color: isPirate ? 0x991b1b : 0xdc2626,
    roughness: 0.58,
    side: THREE.DoubleSide,
  });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc8a472, roughness: 0.92 });

  // 1. Sculpted Tapered Boat Hull via ExtrudeGeometry (curved bow + stern!)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 3.25); // Sharp prow tip (+Z)
  hullShape.quadraticCurveTo(1.18, 2.1, 1.24, 0.35);
  hullShape.quadraticCurveTo(1.22, -1.65, 0.92, -2.55);
  hullShape.lineTo(-0.92, -2.55);
  hullShape.quadraticCurveTo(-1.22, -1.65, -1.24, 0.35);
  hullShape.quadraticCurveTo(-1.18, 2.1, 0, 3.25);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.05,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 2,
    bevelSize: 0.14,
    bevelThickness: 0.18,
  });
  hullGeo.rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.position.y = 1.02;
  hull.castShadow = true;
  hull.receiveShadow = true;
  ship.add(hull);

  // Dark Timber Keel Spine + Side Rub-Rails
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 5.4), darkWoodMat);
  keel.position.set(0, 0.06, 0.25);
  ship.add(keel);

  [-1, 1].forEach((side) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 4.4), trimMat);
    rail.position.set(side * 1.22, 1.18, -0.15);
    ship.add(rail);

    // Upper wooden bulwark fence posts
    for (let pz = -1.6; pz <= 1.8; pz += 0.85) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.42, 6), darkWoodMat);
      post.position.set(side * 1.14, 1.32, pz);
      ship.add(post);
    }

    // 3 Broadside Brass Cannons per side!
    for (let cz = -0.7; cz <= 1.1; cz += 0.9) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.58, 10), ironMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(side * 1.3, 0.78, cz);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12), trimMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(side * 1.48, 0.78, cz);
      ship.add(barrel, ring);
    }
  });

  // Main Planked Deck Surface (y = 1.19)
  const deckGeo = new THREE.ShapeGeometry(hullShape, 12);
  deckGeo.rotateX(-Math.PI / 2);
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.scale.set(0.92, 1, 0.92);
  deck.position.y = 1.19;
  deck.receiveShadow = true;
  ship.add(deck);

  // 2. Sculpted Stern Captain Quarterdeck Cabin + Glowing Amber Windows + Lanterns + Steering Wheel
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.05, 1.65), darkWoodMat);
  cabin.position.set(0, 1.62, -1.65);
  cabin.castShadow = true;
  ship.add(cabin);

  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.14, 1.8), deckMat);
  cabinRoof.position.set(0, 2.18, -1.65);
  cabinRoof.castShadow = true;
  ship.add(cabinRoof);

  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.09, 1.86), trimMat);
  roofTrim.position.set(0, 2.24, -1.65);
  ship.add(roofTrim);

  // Stern warm glowing windows (3 rear + 2 side)
  [-0.55, 0, 0.55].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.08), glowWindowMat);
    win.position.set(wx, 1.68, -2.48);
    ship.add(win);
  });
  [-0.97, 0.97].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.56), glowWindowMat);
    win.position.set(wx, 1.68, -1.65);
    ship.add(win);
  });

  // Stern brass lanterns
  [-0.86, 0.86].forEach((lx) => {
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), ironMat);
    lPost.position.set(lx, 2.42, -2.45);
    const lGlobe = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowWindowMat);
    lGlobe.position.set(lx, 2.66, -2.45);
    ship.add(lPost, lGlobe);
  });

  // Ship Steering Wheel (Kemudi) on Quarterdeck
  const wheelStand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.16), darkWoodMat);
  wheelStand.position.set(0, 2.45, -1.1);
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.032, 8, 18), trimMat);
  wheelRim.position.set(0, 2.64, -1.0);
  ship.add(wheelStand, wheelRim);

  // Trailing Rudder Blade
  const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.62), darkWoodMat);
  rudder.position.set(0, 0.32, -2.75);
  ship.add(rudder);

  // 3. Bowsprit Pole, Golden Garuda / Horned Figurehead & Optional Jib Sail
  const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 2.45, 8), darkWoodMat);
  bowsprit.rotation.x = Math.PI / 2 - 0.28;
  bowsprit.position.set(0, 1.48, 3.88);
  bowsprit.castShadow = true;
  ship.add(bowsprit);

  const figurehead = new THREE.Mesh(
    isPirate ? new THREE.ConeGeometry(0.28, 0.85, 6) : new THREE.OctahedronGeometry(0.32, 0),
    trimMat
  );
  if (isPirate) figurehead.rotation.x = Math.PI / 2 - 0.15;
  figurehead.position.set(0, 1.24, 3.45);
  ship.add(figurehead);

  if (!heroDeckClear) {
    const jibShape = new THREE.Shape();
    jibShape.moveTo(0, 0);
    jibShape.lineTo(0, 2.45);
    jibShape.lineTo(1.75, 0.18);
    jibShape.closePath();
    const jibGeo = new THREE.ShapeGeometry(jibShape);
    jibGeo.rotateY(Math.PI / 2);
    const jibSail = new THREE.Mesh(jibGeo, jibMat);
    jibSail.position.set(0, 1.72, 2.75);
    ship.add(jibSail);
  }

  // 4. Mainmast + Crow's Nest + Lower & Upper Billowing Sails + Optional Foremast
  const mastZ = heroDeckClear ? -0.25 : 0.25;
  const sailYOffset = heroDeckClear ? 0.35 : 0;

  const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.15, 5.4, 10), darkWoodMat);
  mainMast.position.set(0, 3.65, mastZ);
  mainMast.castShadow = true;
  ship.add(mainMast);

  // Crow's Nest Basket
  const nestBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.34, 10), darkWoodMat);
  nestBase.position.set(0, 5.25, mastZ);
  const nestRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 6, 14), trimMat);
  nestRing.rotation.x = Math.PI / 2;
  nestRing.position.set(0, 5.42, mastZ);
  ship.add(nestBase, nestRing);

  // Main Lower & Upper Yardarms + Curved Billowing Sails
  const yard1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.35, 8), darkWoodMat);
  yard1.rotation.z = Math.PI / 2;
  yard1.position.set(0, 3.72 + sailYOffset, mastZ + 0.1);
  const mainSail = createBillowingSail(3.05, 1.92, 0.42, sailMat);
  mainSail.position.set(0, 2.74 + sailYOffset, mastZ + 0.19);

  const yard2 = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.35, 8), darkWoodMat);
  yard2.rotation.z = Math.PI / 2;
  yard2.position.set(0, 4.92 + sailYOffset * 0.7, mastZ + 0.09);
  const topSail = createBillowingSail(2.1, 1.02, 0.28, jibMat);
  topSail.position.set(0, 4.38 + sailYOffset * 0.7, mastZ + 0.15);
  ship.add(yard1, mainSail, yard2, topSail);

  if (!heroDeckClear) {
    // Foremast with secondary sail
    const foreMast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 3.75, 8), darkWoodMat);
    foreMast.position.set(0, 2.82, 1.95);
    foreMast.castShadow = true;
    const foreYard = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.15, 8), darkWoodMat);
    foreYard.rotation.z = Math.PI / 2;
    foreYard.position.set(0, 3.65, 2.02);
    const foreSail = createBillowingSail(1.95, 1.38, 0.3, jibMat);
    foreSail.position.set(0, 2.94, 2.08);
    ship.add(foreMast, foreYard, foreSail);
  } else {
    // High forestay rope from crow's nest to bowsprit tip (leaves hero completely unobstructed!)
    const forestay = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.LineCurve3(new THREE.Vector3(0, 5.2, mastZ), new THREE.Vector3(0, 1.85, 4.9)),
        4,
        0.022,
        5,
        false
      ),
      ropeMat
    );
    ship.add(forestay);
  }

  // Rigging shroud stays (left & right taut ropes)
  [-1, 1].forEach((side) => {
    const stayCurve = new THREE.LineCurve3(
      new THREE.Vector3(side * 1.12, 1.25, mastZ - 0.05),
      new THREE.Vector3(side * 0.12, 5.15, mastZ)
    );
    const stay = new THREE.Mesh(new THREE.TubeGeometry(stayCurve, 4, 0.022, 5, false), ropeMat);
    ship.add(stay);
  });

  // Top Pennant Flag (flowing curved banner)
  const flag = createBillowingSail(1.38, 0.46, 0.14, flagMat);
  flag.position.set(0.68, 6.08, mastZ);
  ship.add(flag);

  // Deck Cargo Barrels & Anchor
  const deckBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.44, 10), hullMat);
  deckBarrel.position.set(-0.68, 1.4, -0.55);
  const barrelBand = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.02, 6, 12), ironMat);
  barrelBand.rotation.x = Math.PI / 2;
  barrelBand.position.set(-0.68, 1.4, -0.55);
  ship.add(deckBarrel, barrelBand);

  ship.scale.setScalar(scale);
  return ship;
}

/**
 * Builds a realistic curved multi-frond Coconut Palm Tree with coconuts & GPU TSL wind sway.
 */
export function buildCoconutPalm3D(
  isWebGpu: boolean,
  scale = 1,
  seed = 0
): THREE.Group {
  const tree = new THREE.Group();
  const bendX = Math.sin(seed * 2.7) * 0.65;
  const bendZ = Math.cos(seed * 1.9) * 0.55;
  const height = 4.9 + (seed % 3) * 0.65;

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.9 });
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.94 });
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x4d2a12, roughness: 0.72 });
  const frondMat = createWindFoliageMaterial(isWebGpu, 0x15803d, 0x4ade80, 0.12);

  // Curved organic trunk along 4-point spline
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bendX * 0.25, height * 0.35, bendZ * 0.25),
    new THREE.Vector3(bendX * 0.72, height * 0.72, bendZ * 0.72),
    new THREE.Vector3(bendX, height, bendZ),
  ]);
  const trunkGeo = new THREE.TubeGeometry(curve, 10, 0.24, 8, false);
  // Taper radius from thick root to slender crown
  const tPos = trunkGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const vy = tPos.getY(i);
    const t = Math.min(1, Math.max(0, vy / height));
    const center = curve.getPointAt(t);
    const taper = 1.42 - t * 0.72;
    tPos.setX(i, center.x + (tPos.getX(i) - center.x) * taper);
    tPos.setZ(i, center.z + (tPos.getZ(i) - center.z) * taper);
  }
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Bark growth rings along the trunk
  for (let r = 1; r <= 5; r++) {
    const pt = curve.getPointAt(r / 6);
    const rad = 0.24 * (1.42 - (r / 6) * 0.72) + 0.025;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.032, 5, 10), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.copy(pt);
    tree.add(ring);
  }

  // Crown cluster of coconuts
  const crown = new THREE.Group();
  crown.position.set(bendX, height, bendZ);
  for (let c = 0; c < 4; c++) {
    const ang = (c / 4) * Math.PI * 2 + seed;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), coconutMat);
    nut.scale.set(0.95, 1.15, 0.95);
    nut.position.set(Math.cos(ang) * 0.24, -0.18, Math.sin(ang) * 0.24);
    crown.add(nut);
  }

  // 9 sculpted arched palm frond blades
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.42, 0.85, 0.36, 1.75);
  frondShape.quadraticCurveTo(0.24, 2.35, 0, 2.9);
  frondShape.quadraticCurveTo(-0.24, 2.35, -0.36, 1.75);
  frondShape.quadraticCurveTo(-0.42, 0.85, 0, 0);
  const frondGeo = new THREE.ShapeGeometry(frondShape, 8);
  // Arch the frond gracefully downward along its length
  const fPos = frondGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const fy = fPos.getY(i);
    const fx = fPos.getX(i);
    const droop = -(fy * fy) * 0.155 + fy * 0.28;
    const vFold = Math.abs(fx) * 0.24;
    fPos.setZ(i, droop - vFold);
  }
  frondGeo.computeVertexNormals();

  const frondCount = 9;
  for (let i = 0; i < frondCount; i++) {
    const ang = (i / frondCount) * Math.PI * 2 + seed * 0.5;
    const tierPitch = i % 2 === 0 ? 0.16 : 0.42;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = ang;
    const blade = new THREE.Mesh(frondGeo, frondMat);
    blade.rotation.x = Math.PI / 2 - tierPitch;
    blade.castShadow = true;
    frondPivot.add(blade);
    crown.add(frondPivot);
  }

  tree.add(crown);
  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Builds a lush multi-tier Tropical Banyan / Island Canopy Tree with buttress roots & GPU wind foliage.
 */
export function buildBanyanTree3D(
  isWebGpu: boolean,
  scale = 1,
  variant: 'tropical' | 'golden' | 'cypress' = 'tropical'
): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    color: variant === 'golden' ? 0xd6c7b2 : 0x5c3820,
    roughness: 0.9,
  });
  const baseLeafHex =
    variant === 'golden' ? 0xd97706 : variant === 'cypress' ? 0x115e59 : 0x166534;
  const tipLeafHex =
    variant === 'golden' ? 0xfef08a : variant === 'cypress' ? 0x2dd4bf : 0x4ade80;
  const foliageMat = createWindFoliageMaterial(isWebGpu, baseLeafHex, tipLeafHex, 0.075);

  if (variant === 'cypress') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 8), trunkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    tree.add(trunk);

    [
      [0, 2.5, 0, 1.15, 2.4],
      [0, 3.8, 0, 0.92, 2.2],
      [0, 5.0, 0, 0.62, 1.9],
    ].forEach(([x, y, z, r, h]) => {
      const tier = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), foliageMat);
      tier.position.set(x, y, z);
      tier.castShadow = true;
      tree.add(tier);
    });
  } else {
    // Flared buttress root trunk + 3 boughs
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.64, 3.1, 9), trunkMat);
    trunk.position.y = 1.55;
    trunk.castShadow = true;
    tree.add(trunk);

    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI * 2 + 0.4;
      const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.1, 7), trunkMat);
      bough.position.set(Math.cos(ang) * 0.62, 2.95, Math.sin(ang) * 0.62);
      bough.rotation.z = -Math.cos(ang) * 0.52;
      bough.rotation.x = Math.sin(ang) * 0.52;
      bough.castShadow = true;
      tree.add(bough);
    }

    // Layered multi-cluster canopy crown
    const puffs: [number, number, number, number][] = [
      [0, 4.45, 0, 1.75],
      [-1.15, 3.85, 0.65, 1.3],
      [1.18, 3.9, 0.55, 1.25],
      [0.15, 3.95, -1.18, 1.32],
      [-0.75, 4.2, -0.78, 1.15],
      [0.85, 4.35, -0.45, 1.1],
    ];
    puffs.forEach(([px, py, pz, pr]) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(pr, 1), foliageMat);
      puff.scale.set(1.12, 0.78, 1.12);
      puff.position.set(px, py, pz);
      puff.castShadow = true;
      tree.add(puff);
    });
  }

  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Builds a coastal Nusantara Lighthouse with a rotating volumetric golden beam.
 */
export function buildLighthouse3D(scale = 1): { group: THREE.Group; beamPivot: THREE.Group } {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.58 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.8 });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });

  const foundation = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.78, 1.2, 8), stoneMat);
  foundation.position.y = 0.6;
  foundation.castShadow = true;
  group.add(foundation);

  // Striped red & white tower segments
  const segs: [number, number, number, number, THREE.Material][] = [
    [1.22, 1.38, 1.4, 1.9, whiteMat],
    [1.06, 1.22, 1.4, 3.3, redMat],
    [0.92, 1.06, 1.4, 4.7, whiteMat],
    [0.78, 0.92, 1.2, 6.0, redMat],
  ];
  segs.forEach(([rt, rb, h, y, m]) => {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 14), m);
    seg.position.y = y;
    seg.castShadow = true;
    group.add(seg);
  });

  // Balcony deck & railing
  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.95, 0.24, 14), ironMat);
  balcony.position.y = 6.72;
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.045, 6, 18), ironMat);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 7.12;
  group.add(balcony, rail);

  // Glowing lantern room + conical cupola roof
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.05, 12), lampMat);
  lantern.position.y = 7.36;
  const cupola = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.95, 12), redMat);
  cupola.position.y = 8.32;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), ironMat);
  finial.position.y = 8.85;
  group.add(lantern, cupola, finial);

  // Rotating volumetric golden searchlight beam
  const beamPivot = new THREE.Group();
  beamPivot.position.y = 7.4;
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(2.4, 12.5, 16, 1, true);
  beamGeo.rotateX(Math.PI / 2);
  const beamA = new THREE.Mesh(beamGeo, beamMat);
  beamA.position.z = 6.6;
  const beamB = beamA.clone();
  beamB.rotation.y = Math.PI;
  beamB.position.z = -6.6;
  beamPivot.add(beamA, beamB);
  group.add(beamPivot);

  group.scale.setScalar(scale);
  return { group, beamPivot };
}

/**
 * Builds an explorer Campfire with stone ring, crossed firewood logs & flickering flames.
 */
export function buildCampfire3D(): { group: THREE.Group; flameGroup: THREE.Group } {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92 });
  const logMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 1.8,
  });
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flameInnerMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Ring of stones
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), stoneMat);
    rock.scale.set(1.1, 0.72, 1.0);
    rock.position.set(Math.cos(a) * 0.78, 0.14, Math.sin(a) * 0.78);
    group.add(rock);
  }

  // Crossed logs & ember mound
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.1, 7), logMat);
    log.rotation.z = Math.PI / 2 - 0.28;
    log.rotation.y = (i / 4) * Math.PI;
    log.position.y = 0.22;
    group.add(log);
  }
  const embers = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), emberMat);
  embers.scale.set(1, 0.35, 1);
  embers.position.y = 0.12;
  group.add(embers);

  // Layered flickering flame group
  const flameGroup = new THREE.Group();
  flameGroup.position.y = 0.24;
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.05, 7), flameOuterMat);
  outer.position.y = 0.45;
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.72, 6), flameInnerMat);
  inner.position.y = 0.36;
  flameGroup.add(outer, inner);
  group.add(flameGroup);

  return { group, flameGroup };
}

/**
 * Builds an ornate Stone Pathway Lantern lining island paths and boss sanctuaries.
 */
export function buildStoneLantern3D(glowHex = 0xfef08a): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowHex,
    emissive: glowHex,
    emissiveIntensity: 1.75,
    roughness: 0.2,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.35, 6), stoneMat);
  base.position.y = 0.175;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.45, 6), stoneMat);
  shaft.position.y = 1.05;
  shaft.castShadow = true;
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.68), stoneMat);
  collar.position.y = 1.82;
  const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glowMat);
  lamp.position.y = 2.15;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.48, 4), stoneMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 2.62;
  g.add(base, shaft, collar, lamp, cap);
  return g;
}

/**
 * Builds an Ancient Carved Nusantara Lore Stele (Prasasti Cerita) with hovering rune crystal.
 */
export function buildLoreTablet3D(
  isWebGpu: boolean,
  crystalHex = 0x38bdf8
): { group: THREE.Group; crystal: THREE.Mesh } {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.82 });
  const crystalMat = createRunicCrystalMaterial(isWebGpu, crystalHex, 1.45);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.38, 1.1), stoneMat);
  plinth.position.y = 0.19;
  plinth.receiveShadow = true;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.25, 0.42), stoneMat);
  slab.position.y = 1.45;
  slab.castShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.55, 4), stoneMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 2.84;

  // Recessed golden rune inlay border on both sides
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.55, 0.46), goldMat);
  frame.position.y = 1.48;
  const runeCenter = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.38, 0.49), stoneMat);
  runeCenter.position.y = 1.48;
  const runeLine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.52), crystalMat);
  runeLine.position.y = 1.48;

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), crystalMat);
  crystal.position.y = 3.55;

  group.add(plinth, slab, cap, frame, runeCenter, runeLine, crystal);
  return { group, crystal };
}

/**
 * Builds a wooden Trail Signpost pointing adventurers toward the Boss Sanctuary.
 */
export function buildWoodenSignpost3D(yaw = 0): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.86 });
  const boardMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 2.3, 7), woodMat);
  post.position.y = 1.15;
  post.castShadow = true;
  const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.34, 0.1), boardMat);
  board1.position.set(0.32, 1.92, 0);
  board1.castShadow = true;
  const tip1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 4), boardMat);
  tip1.rotation.z = -Math.PI / 2;
  tip1.position.set(1.12, 1.92, 0);
  const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.28, 0.09), boardMat);
  board2.position.set(-0.22, 1.48, 0.08);
  board2.rotation.y = 0.35;
  g.add(post, board1, tip1, board2);
  g.rotation.y = yaw;
  return g;
}

/**
 * Builds a detailed Harbor Pier with timber planks, submerged pilings, mooring bollards & wooden crane.
 */
export function buildHarborPier3D(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4620, roughness: 0.85 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b260f, roughness: 0.9 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd4b483, roughness: 0.9 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.8 });

  // Twin longitudinal stringer beams
  [-1.7, 1.7].forEach((zOff) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.28, 0.32), darkWoodMat);
    beam.position.set(0, 0.0, zOff);
    g.add(beam);
  });

  // Individual timber deck planks
  for (let px = -6.8; px <= 6.8; px += 0.68) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 4.4), woodMat);
    plank.position.set(px, 0.21, 0);
    plank.receiveShadow = true;
    g.add(plank);
  }

  // Timber support pilings + mooring rope coils
  [-6.2, -2.2, 2.2, 6.2].forEach((px) => {
    [-1.95, 1.95].forEach((pz) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 2.6, 8), darkWoodMat);
      piling.position.set(px, -0.5, pz);
      piling.castShadow = true;
      g.add(piling);
    });
  });

  // Harbor wooden cargo crane at pier end
  const craneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.6, 8), darkWoodMat);
  craneBase.position.set(-5.2, 2.0, -1.55);
  craneBase.castShadow = true;
  const craneArm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 3.2, 8), woodMat);
  craneArm.rotation.z = 0.82;
  craneArm.position.set(-6.1, 3.85, -1.55);
  const ropeDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), ropeMat);
  ropeDrop.position.set(-7.15, 3.7, -1.55);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 12, Math.PI * 1.4), ironMat);
  hook.position.set(-7.15, 2.68, -1.55);
  g.add(craneBase, craneArm, ropeDrop, hook);

  return g;
}

/**
 * Builds a colorful Coastal / Canal Market Stall with striped awning & merchant goods.
 */
export function buildMarketStall3D(stripeHex = 0xdc2626): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.84 });
  const awningA = new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.68, side: THREE.DoubleSide });
  const awningB = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72, side: THREE.DoubleSide });

  // Counter & 4 corner posts
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 1.4), woodMat);
  counter.position.y = 0.525;
  counter.castShadow = true;
  g.add(counter);

  [
    [-1.55, -0.6],
    [1.55, -0.6],
    [-1.55, 0.6],
    [1.55, 0.6],
  ].forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.7, 7), woodMat);
    p.position.set(x, 1.35, z);
    p.castShadow = true;
    g.add(p);
  });

  // Striped pitched awning canopy
  for (let i = 0; i < 6; i++) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.08, 2.2),
      i % 2 === 0 ? awningA : awningB
    );
    strip.position.set(-1.55 + i * 0.62, 2.75, 0);
    strip.rotation.x = 0.16;
    strip.castShadow = true;
    g.add(strip);
  }

  // Colorful fruit/spice baskets on counter
  const goodsColors = [0xf59e0b, 0x22c55e, 0xef4444];
  goodsColors.forEach((hex, idx) => {
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 })
    );
    basket.position.set(-0.95 + idx * 0.95, 1.17, 0);
    const heap = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62 })
    );
    heap.scale.set(1, 0.65, 1);
    heap.position.set(-0.95 + idx * 0.95, 1.3, 0);
    g.add(basket, heap);
  });

  return g;
}

/**
 * Builds a detailed Wooden Crate, Barrel & Coiled Rope Harbor Cluster.
 */
export function buildBarrelRopeCluster3D(): THREE.Group {
  const g = new THREE.Group();
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x5c2b0e, roughness: 0.88 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.78 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6b881, roughness: 0.92 });

  const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 1.25), crateMat);
  c1.position.set(0, 0.625, 0);
  c1.castShadow = true;
  const strap = new THREE.Mesh(new THREE.BoxGeometry(1.29, 0.16, 1.29), trimMat);
  strap.position.set(0, 0.625, 0);

  // Wooden barrel with twin iron hoops
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 1.05, 12), crateMat);
  barrel.position.set(1.15, 0.525, 0.38);
  barrel.castShadow = true;
  [0.24, 0.82].forEach((hy) => {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 14), ironMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(1.15, hy, 0.38);
    g.add(hoop);
  });

  // Coiled ship rope stack
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.085, 8, 16), ropeMat);
  rope.rotation.x = Math.PI / 2;
  rope.position.set(0.15, 1.32, 0.1);

  g.add(c1, strap, barrel, rope);
  return g;
}

/**
 * Builds a Venetian/Nusantara Wooden Canal Gondola Boat moored along Kota Kanal waters.
 */
export function buildGondolaBoat3D(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.85 });

  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 2.8, 6, 12), hullMat);
  hull.rotation.x = Math.PI / 2;
  hull.scale.set(1.0, 1.0, 0.52);
  hull.position.y = 0.22;
  hull.castShadow = true;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.9), cushionMat);
  seat.position.set(0, 0.42, -0.1);

  const prowFin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.78, 5), goldMat);
  prowFin.position.set(0, 0.65, 1.65);
  prowFin.rotation.x = 0.24;

  const sternTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 5), goldMat);
  sternTip.position.set(0, 0.55, -1.65);
  sternTip.rotation.x = -0.3;

  g.add(hull, seat, prowFin, sternTip);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Builds a Carved Desert Sandstone Archway + Saguaro Cactus cluster for Gurun Aksara.
 */
export function buildDesertRuinsCluster3D(): THREE.Group {
  const g = new THREE.Group();
  const sandStone = new THREE.MeshStandardMaterial({ color: 0xd99b4e, roughness: 0.88 });
  const cactusMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.76 });

  const leftCol = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 3.8, 8), sandStone);
  leftCol.position.set(-1.35, 1.9, 0);
  leftCol.castShadow = true;
  const rightCol = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 2.7, 8), sandStone);
  rightCol.position.set(1.35, 1.35, 0);
  rightCol.castShadow = true;
  const brokenBeam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 0.85), sandStone);
  brokenBeam.position.set(-0.2, 3.85, 0);
  brokenBeam.rotation.z = -0.18;

  const cactus = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.5, 6, 10), cactusMat);
  cactus.position.set(2.35, 0.95, 0.65);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.65, 6, 8), cactusMat);
  arm.position.set(2.72, 1.18, 0.65);
  arm.rotation.z = -0.7;

  g.add(leftCol, rightCol, brokenBeam, cactus, arm);
  return g;
}

/**
 * Builds a Celestial Sky Marble Gazebo Pavilion for Benteng Awan Langit.
 */
export function buildSkyGazebo3D(isWebGpu: boolean): { group: THREE.Group; crystal: THREE.Mesh } {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.14 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.86 });
  const crystalMat = createRunicCrystalMaterial(isWebGpu, 0x38bdf8, 1.25);

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.42, 8), marbleMat);
  floor.position.y = 0.21;
  floor.receiveShadow = true;
  group.add(floor);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 3.8, 10), marbleMat);
    col.position.set(Math.cos(ang) * 2.1, 2.1, Math.sin(ang) * 2.1);
    col.castShadow = true;
    group.add(col);
  }

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    goldMat
  );
  dome.position.y = 4.0;
  dome.castShadow = true;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.35, 8), goldMat);
  spire.position.y = 6.7;
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), crystalMat);
  crystal.position.y = 2.35;

  group.add(dome, spire, crystal);
  return { group, crystal };
}
