import * as THREE from 'three';

/**
 * Hantu cerita rakyat Nusantara versi kartun lucu (ramah anak SD/SMP).
 * Semua model berdiri di y = 0 dan menghadap +Z, sama seperti musuh lapangan lain.
 */
export type GhostKind =
  | 'hantu_pocong'
  | 'hantu_kuntilanak'
  | 'hantu_tuyul'
  | 'hantu_genderuwo'
  | 'hantu_banaspati'
  | 'hantu_leyak'
  | 'hantu_begu_ganjang'
  | 'hantu_suanggi';

export const GHOST_KINDS: GhostKind[] = [
  'hantu_pocong',
  'hantu_kuntilanak',
  'hantu_tuyul',
  'hantu_genderuwo',
  'hantu_banaspati',
  'hantu_leyak',
  'hantu_begu_ganjang',
  'hantu_suanggi',
];

export function isGhostKind(value: string): value is GhostKind {
  return (GHOST_KINDS as string[]).includes(value);
}

/** Hantu yang melayang (tidak melangkah). */
export const FLOATING_GHOSTS: ReadonlySet<string> = new Set<GhostKind>([
  'hantu_kuntilanak',
  'hantu_banaspati',
  'hantu_leyak',
  'hantu_suanggi',
]);

/** Warna bawaan (dipakai untuk LOD jauh & tint default). */
export const GHOST_LOD_COLORS: Record<GhostKind, { body: number; accent: number; y: number }> = {
  hantu_pocong: { body: 0xf8fafc, accent: 0xe2e8f0, y: 0.95 },
  hantu_kuntilanak: { body: 0xf1f5f9, accent: 0x111827, y: 1.15 },
  hantu_tuyul: { body: 0x94a3b8, accent: 0xa3e635, y: 0.55 },
  hantu_genderuwo: { body: 0x3f2a1d, accent: 0xef4444, y: 1.2 },
  hantu_banaspati: { body: 0xf97316, accent: 0xfde047, y: 1.1 },
  hantu_leyak: { body: 0xfacc15, accent: 0xdc2626, y: 1.25 },
  hantu_begu_ganjang: { body: 0x1f2937, accent: 0xe5e7eb, y: 1.5 },
  hantu_suanggi: { body: 0x3b0764, accent: 0xfacc15, y: 1.15 },
};

export interface GhostBuildParts {
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  limbs: THREE.Object3D[];
  wingsOrTail: THREE.Object3D[];
  /** Daftarkan material yang berkedip putih saat kena serang. */
  track: (m: THREE.MeshStandardMaterial) => THREE.MeshStandardMaterial;
}

function std(color: number, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, ...extra });
}

/** Mata kartun besar: putih + pupil + kilau (lucu, tidak seram). */
function addCuteEyes(
  parent: THREE.Object3D,
  y: number,
  z: number,
  spread: number,
  size: number,
  pupilColor = 0x111827,
  glow?: number
) {
  const white = glow
    ? new THREE.MeshStandardMaterial({ color: glow, emissive: glow, emissiveIntensity: 1.2, roughness: 0.2 })
    : std(0xffffff, 0.25);
  const pupilMat = std(pupilColor, 0.3);
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 10), white);
    eye.scale.z = 0.55;
    eye.position.set(side * spread, y, z);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(size * 0.55, 10, 8), pupilMat);
    pupil.scale.z = 0.5;
    pupil.position.set(side * spread, y - size * 0.05, z + size * 0.42);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(size * 0.18, 6, 6), shineMat);
    shine.position.set(side * spread + size * 0.18, y + size * 0.2, z + size * 0.62);
    parent.add(eye, pupil, shine);
  });
}

function addBlush(parent: THREE.Object3D, y: number, z: number, spread: number) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xfda4af, transparent: true, opacity: 0.75 });
  [-1, 1].forEach((side) => {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), mat);
    b.position.set(side * spread, y, z);
    parent.add(b);
  });
}

function addSmile(parent: THREE.Object3D, y: number, z: number, radius = 0.08, color = 0x111827) {
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.22, 6, 14, Math.PI),
    new THREE.MeshBasicMaterial({ color })
  );
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, y, z);
  parent.add(mouth);
}

/**
 * Bangun tubuh hantu ke bodyPivot/headPivot. `tint` mengganti warna utama (baju/bulu/api)
 * supaya satu model bisa jadi beberapa hantu daerah (mis. Leyak → Kuyang/Selaq).
 * Kembalikan tinggi kira-kira (untuk posisi tanda seru di atas kepala).
 */
export function buildGhostBody(kind: GhostKind, parts: GhostBuildParts, tint?: number): number {
  const { bodyPivot, headPivot, limbs, wingsOrTail, track } = parts;

  if (kind === 'hantu_pocong') {
    const clothMat = track(std(0xf8fafc, 0.85));
    const tieMat = std(0xcbd5e1, 0.8);
    const faceMat = std(0xfde7d3, 0.6);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.0, 8, 16), clothMat);
    body.position.y = 0.92;
    body.castShadow = true;
    bodyPivot.add(body);
    // Lilitan kain
    [0.55, 0.95, 1.3].forEach((y) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.03, 6, 20), tieMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = y;
      bodyPivot.add(band);
    });
    // Ikatan bawah (kaki)
    const footKnot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), clothMat);
    footKnot.scale.set(1.3, 0.6, 1.3);
    footKnot.position.y = 0.08;
    bodyPivot.add(footKnot);

    headPivot.position.set(0, 1.78, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), clothMat);
    head.castShadow = true;
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), faceMat);
    face.scale.set(1, 1.05, 0.55);
    face.position.set(0, -0.02, 0.26);
    const topKnot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), clothMat);
    topKnot.position.y = 0.48;
    const topTail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 6), clothMat);
    topTail.position.set(0.08, 0.66, 0);
    topTail.rotation.z = -0.5;
    const neckBand = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 6, 18), tieMat);
    neckBand.rotation.x = Math.PI / 2;
    neckBand.position.y = -0.36;
    headPivot.add(head, face, topKnot, topTail, neckBand);
    addCuteEyes(headPivot, 0.04, 0.4, 0.11, 0.085);
    addBlush(headPivot, -0.1, 0.42, 0.18);
    addSmile(headPivot, -0.13, 0.41, 0.06);
    bodyPivot.add(headPivot);
    wingsOrTail.push(topTail);
    return 2.5;
  }

  if (kind === 'hantu_kuntilanak') {
    const dressMat = track(std(tint ?? 0xf1f5f9, 0.8));
    const hairMat = std(0x111827, 0.9);
    const skinMat = std(0xf5e6dc, 0.6);
    const dress = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 16, 1, true), dressMat);
    dress.position.y = 0.95;
    dress.castShadow = true;
    const dressHem = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.05, 6, 24), dressMat);
    dressHem.rotation.x = Math.PI / 2;
    dressHem.position.y = 0.22;
    // Ujung gaun bergelombang
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const frill = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 6), dressMat);
      frill.position.set(Math.cos(a) * 0.55, 0.12, Math.sin(a) * 0.55);
      frill.rotation.x = Math.PI;
      bodyPivot.add(frill);
    }
    bodyPivot.add(dress, dressHem);
    // Lengan panjang menjulur ke depan
    [-1, 1].forEach((side) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.3, 1.5, 0.05);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.62, 10), dressMat);
      sleeve.rotation.x = Math.PI / 2.4;
      sleeve.position.set(0, -0.1, 0.26);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), skinMat);
      hand.position.set(0, -0.2, 0.55);
      arm.add(sleeve, hand);
      bodyPivot.add(arm);
      limbs.push(arm);
    });

    headPivot.position.set(0, 1.98, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), skinMat);
    head.castShadow = true;
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hairCap.rotation.x = -0.35;
    hairCap.position.set(0, 0.03, -0.04);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.2, 0.16), hairMat);
    hairBack.position.set(0, -0.5, -0.24);
    hairBack.castShadow = true;
    const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.12), hairMat);
    bangs.position.set(0, 0.22, 0.26);
    headPivot.add(head, hairCap, hairBack, bangs);
    addCuteEyes(headPivot, 0.02, 0.28, 0.11, 0.075);
    addBlush(headPivot, -0.1, 0.31, 0.17);
    addSmile(headPivot, -0.14, 0.31, 0.05);
    bodyPivot.add(headPivot);
    wingsOrTail.push(hairBack);
    return 2.7;
  }

  if (kind === 'hantu_tuyul') {
    const skinMat = track(std(0x9ca3af, 0.55));
    const diaperMat = std(0xffffff, 0.8);
    const coinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85 });
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), skinMat);
    torso.scale.set(1, 1.1, 0.9);
    torso.position.y = 0.58;
    torso.castShadow = true;
    const diaper = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), diaperMat);
    diaper.scale.set(1.05, 0.8, 0.95);
    diaper.position.y = 0.5;
    bodyPivot.add(torso, diaper);
    [-1, 1].forEach((side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.13, 0.3, 0);
      const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.16, 4, 8), skinMat);
      legMesh.position.y = -0.14;
      leg.add(legMesh);
      bodyPivot.add(leg);
      limbs.push(leg);
      const arm = new THREE.Group();
      arm.position.set(side * 0.3, 0.72, 0);
      const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 4, 8), skinMat);
      armMesh.position.y = -0.14;
      armMesh.rotation.z = side * 0.4;
      arm.add(armMesh);
      if (side === 1) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16), coinMat);
        coin.rotation.x = Math.PI / 2;
        coin.position.set(0.08, -0.3, 0.08);
        arm.add(coin);
      }
      bodyPivot.add(arm);
      limbs.push(arm);
    });

    headPivot.position.set(0, 1.02, 0.02);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), skinMat);
    head.castShadow = true;
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), skinMat);
      ear.scale.set(0.5, 1.2, 0.9);
      ear.position.set(side * 0.37, 0.02, 0);
      ear.rotation.z = -side * 0.4;
      headPivot.add(ear);
    });
    headPivot.add(head);
    addCuteEyes(headPivot, 0.05, 0.3, 0.12, 0.09, 0x111827);
    addBlush(headPivot, -0.09, 0.32, 0.2);
    // Senyum nakal lebar
    addSmile(headPivot, -0.12, 0.33, 0.09, 0x7f1d1d);
    bodyPivot.add(headPivot);
    return 1.7;
  }

  if (kind === 'hantu_genderuwo') {
    const furMat = track(std(tint ?? 0x3f2a1d, 0.95));
    const darkMat = std(0x1c1917, 0.9);
    const faceMat = std(0x78716c, 0.8);
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 14), furMat);
    torso.scale.set(1, 1.15, 0.85);
    torso.position.y = 1.25;
    torso.castShadow = true;
    bodyPivot.add(torso);
    // Bulu-bulu runcing
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 5), furMat);
      tuft.position.set(Math.cos(a) * 0.68, 1.25 + Math.sin(i * 1.7) * 0.4, Math.sin(a) * 0.58);
      tuft.lookAt(new THREE.Vector3(Math.cos(a) * 3, 1.25, Math.sin(a) * 3));
      tuft.rotateX(Math.PI / 2);
      bodyPivot.add(tuft);
    }
    [-1, 1].forEach((side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.32, 0.6, 0);
      const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.36, 4, 8), furMat);
      legMesh.position.y = -0.3;
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), darkMat);
      foot.scale.set(1, 0.5, 1.4);
      foot.position.set(0, -0.56, 0.08);
      leg.add(legMesh, foot);
      bodyPivot.add(leg);
      limbs.push(leg);
      const arm = new THREE.Group();
      arm.position.set(side * 0.7, 1.55, 0.05);
      const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.7, 4, 8), furMat);
      armMesh.position.y = -0.45;
      armMesh.rotation.z = side * 0.2;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), darkMat);
      hand.position.set(side * 0.12, -0.92, 0);
      arm.add(armMesh, hand);
      bodyPivot.add(arm);
      limbs.push(arm);
    });

    headPivot.position.set(0, 2.08, 0.1);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), furMat);
    head.castShadow = true;
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), faceMat);
    face.scale.set(1.1, 0.9, 0.5);
    face.position.set(0, -0.04, 0.3);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), darkMat);
    nose.position.set(0, -0.06, 0.45);
    headPivot.add(head, face, nose);
    addCuteEyes(headPivot, 0.08, 0.4, 0.14, 0.08, 0x7f1d1d, 0xfecaca);
    addSmile(headPivot, -0.2, 0.43, 0.08, 0xffffff);
    bodyPivot.add(headPivot);
    return 2.9;
  }

  if (kind === 'hantu_banaspati') {
    const flameColor = tint ?? 0xf97316;
    const outerMat = new THREE.MeshStandardMaterial({
      color: flameColor,
      emissive: flameColor,
      emissiveIntensity: 1.1,
      roughness: 0.4,
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xfacc15,
      emissiveIntensity: 1.3,
      roughness: 0.3,
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 16), outerMat);
    core.position.y = 1.15;
    core.castShadow = true;
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 14), innerMat);
    inner.position.set(0, 1.1, 0.14);
    bodyPivot.add(core, inner);
    // Lidah api menyala di sekeliling
    const flameRing = new THREE.Group();
    flameRing.position.y = 1.15;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 6), i % 2 ? innerMat : outerMat);
      flame.position.set(Math.cos(a) * 0.42, 0.3 + Math.abs(Math.sin(a)) * 0.1, Math.sin(a) * 0.42);
      flame.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      flameRing.add(flame);
    }
    const topFlame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.8, 8), outerMat);
    topFlame.position.y = 0.72;
    flameRing.add(topFlame);
    bodyPivot.add(flameRing);
    wingsOrTail.push(flameRing);

    headPivot.position.set(0, 1.2, 0.36);
    addCuteEyes(headPivot, 0.06, 0.08, 0.15, 0.1);
    addSmile(headPivot, -0.14, 0.12, 0.08, 0x7c2d12);
    bodyPivot.add(headPivot);
    return 2.5;
  }

  if (kind === 'hantu_leyak') {
    const hairMat = track(std(tint ?? 0x334155, 0.95));
    const maskMat = std(0xfacc15, 0.4, { metalness: 0.2 });
    const tongueMat = std(0xdc2626, 0.5);
    const fangMat = std(0xffffff, 0.3);
    const orbMat = new THREE.MeshStandardMaterial({ color: 0xbef264, emissive: 0x84cc16, emissiveIntensity: 1.2 });

    headPivot.position.set(0, 1.3, 0);
    // Rambut gimbal besar di belakang kepala
    const mane = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), hairMat);
    mane.scale.set(1.15, 1.1, 0.8);
    mane.position.z = -0.18;
    mane.castShadow = true;
    for (let i = 0; i < 7; i++) {
      const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.5, 4, 6), hairMat);
      strand.position.set(-0.45 + i * 0.15, -0.6, -0.2);
      headPivot.add(strand);
    }
    // Wajah topeng ala Bali (lucu)
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 14), maskMat);
    face.scale.set(1, 1, 0.7);
    face.position.z = 0.12;
    face.castShadow = true;
    const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.42, 4, 8), tongueMat);
    tongue.position.set(0, -0.48, 0.42);
    tongue.rotation.x = 0.25;
    [-1, 1].forEach((side) => {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), fangMat);
      fang.position.set(side * 0.12, -0.22, 0.43);
      fang.rotation.x = Math.PI;
      headPivot.add(fang);
    });
    headPivot.add(mane, face, tongue);
    addCuteEyes(headPivot, 0.1, 0.38, 0.17, 0.12);
    bodyPivot.add(headPivot);
    wingsOrTail.push(tongue);
    // Bola cahaya kecil yang mengelilingi
    for (let i = 0; i < 3; i++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), orbMat);
      const a = (i / 3) * Math.PI * 2;
      orb.position.set(Math.cos(a) * 0.85, 0.9 + i * 0.2, Math.sin(a) * 0.85);
      bodyPivot.add(orb);
    }
    return 2.4;
  }

  if (kind === 'hantu_begu_ganjang') {
    const bodyMat = track(std(tint ?? 0x1f2937, 0.85));
    const bodyColumn = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.9, 6, 12), bodyMat);
    bodyColumn.position.y = 1.4;
    bodyColumn.castShadow = true;
    const cloakHem = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 12, 1, true), bodyMat);
    cloakHem.position.y = 0.55;
    bodyPivot.add(bodyColumn, cloakHem);
    [-1, 1].forEach((side) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.12, 0.3, 0);
      const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.4, 6), bodyMat);
      legMesh.position.y = -0.12;
      leg.add(legMesh);
      bodyPivot.add(leg);
      limbs.push(leg);
      const arm = new THREE.Group();
      arm.position.set(side * 0.26, 2.15, 0);
      const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.3, 6), bodyMat);
      armMesh.position.y = -0.62;
      armMesh.rotation.z = side * 0.12;
      arm.add(armMesh);
      bodyPivot.add(arm);
      limbs.push(arm);
    });
    headPivot.position.set(0, 2.72, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), bodyMat);
    head.scale.set(1, 1.2, 1);
    head.castShadow = true;
    headPivot.add(head);
    addCuteEyes(headPivot, 0.04, 0.2, 0.09, 0.07, 0x111827, 0xf8fafc);
    addSmile(headPivot, -0.12, 0.23, 0.05, 0xf8fafc);
    bodyPivot.add(headPivot);
    return 3.4;
  }

  // hantu_suanggi: sosok berjubah dengan kepala burung hantu (cerita Maluku, Papua, NTT)
  const cloakMat = track(std(tint ?? 0x3b0764, 0.85));
  const featherMat = std(0x78350f, 0.85);
  const beakMat = std(0xf59e0b, 0.4);
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 14, 1, true), cloakMat);
  cloak.position.y = 0.95;
  cloak.castShadow = true;
  bodyPivot.add(cloak);
  [-1, 1].forEach((side) => {
    const wing = new THREE.Group();
    wing.position.set(side * 0.42, 1.45, 0);
    const wingMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), cloakMat);
    wingMesh.scale.set(0.3, 1.1, 0.8);
    wingMesh.position.set(side * 0.12, -0.35, 0);
    wing.add(wingMesh);
    bodyPivot.add(wing);
    wingsOrTail.push(wing);
  });
  headPivot.position.set(0, 1.92, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 14), featherMat);
  head.castShadow = true;
  const facePlate = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), std(0xfef3c7, 0.7));
  facePlate.scale.set(1.1, 0.95, 0.45);
  facePlate.position.set(0, 0, 0.24);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), beakMat);
  beak.rotation.x = Math.PI / 2 + 0.6;
  beak.position.set(0, -0.08, 0.4);
  [-1, 1].forEach((side) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 5), featherMat);
    tuft.position.set(side * 0.24, 0.4, 0);
    tuft.rotation.z = -side * 0.35;
    headPivot.add(tuft);
  });
  headPivot.add(head, facePlate, beak);
  addCuteEyes(headPivot, 0.06, 0.36, 0.13, 0.11, 0x111827, 0xfde047);
  bodyPivot.add(headPivot);
  return 2.7;
}

/** Animasi khusus hantu. Kembalikan true kalau sudah ditangani. */
export function animateGhostBody(
  kind: GhostKind,
  bodyPivot: THREE.Object3D,
  headPivot: THREE.Object3D,
  limbs: THREE.Object3D[],
  wingsOrTail: THREE.Object3D[],
  time: number,
  state: 'patrol' | 'chase' | 'attack'
): boolean {
  const fast = state !== 'patrol';
  if (kind === 'hantu_pocong') {
    // Pocong melompat-lompat
    const hop = Math.abs(Math.sin(time * (fast ? 9 : 5.5)));
    bodyPivot.position.y = hop * (fast ? 0.55 : 0.32);
    bodyPivot.rotation.x = state === 'attack' ? 0.25 : 0;
    bodyPivot.scale.set(1 + (1 - hop) * 0.08, 1 - (1 - hop) * 0.08, 1 + (1 - hop) * 0.08);
    if (wingsOrTail[0]) wingsOrTail[0].rotation.z = -0.5 + Math.sin(time * 6) * 0.25;
    return true;
  }
  if (FLOATING_GHOSTS.has(kind)) {
    bodyPivot.position.y = 0.25 + Math.sin(time * (fast ? 5 : 2.6)) * 0.18;
    bodyPivot.rotation.x = state === 'attack' ? 0.3 : fast ? 0.12 : 0;
    headPivot.rotation.z = Math.sin(time * 1.8) * 0.12;
    limbs.forEach((limb, i) => {
      limb.rotation.x = Math.sin(time * 3 + i) * 0.2;
    });
    if (kind === 'hantu_banaspati') {
      wingsOrTail.forEach((p) => {
        p.rotation.y = time * (fast ? 4 : 2);
        p.scale.y = 1 + Math.sin(time * 10) * 0.1;
      });
    } else if (kind === 'hantu_suanggi') {
      wingsOrTail.forEach((p, i) => {
        p.rotation.z = (i === 0 ? 1 : -1) * (0.2 + Math.sin(time * (fast ? 10 : 5)) * 0.35);
      });
    } else {
      wingsOrTail.forEach((p) => {
        p.rotation.x = Math.sin(time * 3) * 0.12;
      });
    }
    return true;
  }
  return false;
}
