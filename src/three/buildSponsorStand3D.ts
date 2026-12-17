import * as THREE from 'three';
import { sponsorLogoUrl, type SponsorDef } from '../data/sponsor';

/**
 * Warung sponsor (kios kayu + atap belang warna merek + papan logo) dan baliho iklan.
 * Bagian depan menghadap +Z lokal. Semua geometri/material/tekstur dibuang lewat dispose().
 */

export interface SponsorStand3D {
  group: THREE.Group;
  /** Titik tabrakan relatif ke pusat grup (sebelum rotasi) */
  colliders: Array<{ x: number; z: number; radius: number }>;
  dispose: () => void;
}

const SIGN_W = 1024;
const SIGN_H = 512;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function readableTextColor(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? '#111827' : '#FFFFFF';
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxW: number, startPx: number, weight: string): number {
  let size = startPx;
  ctx.font = `${weight} ${size}px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif`;
  while (size > 18 && ctx.measureText(text).width > maxW) {
    size -= 4;
    ctx.font = `${weight} ${size}px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif`;
  }
  return size;
}

/** Papan iklan: latar putih, bingkai warna merek, logo di tengah, slogan di pita bawah. */
function drawSign(canvas: HTMLCanvasElement, def: SponsorDef, logo: HTMLImageElement | null): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const band = def.slogan ? Math.round(H * 0.22) : 0;
  const border = 22;

  ctx.fillStyle = def.warna;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(border, border, W - border * 2, H - border * 2 - band);

  const areaX = border + 24;
  const areaY = border + 18;
  const areaW = W - (border + 24) * 2;
  const areaH = H - border * 2 - band - 36;

  if (logo && logo.naturalWidth > 0) {
    const scale = Math.min(areaW / logo.naturalWidth, areaH / logo.naturalHeight);
    const w = logo.naturalWidth * scale;
    const h = logo.naturalHeight * scale;
    ctx.drawImage(logo, areaX + (areaW - w) / 2, areaY + (areaH - h) / 2, w, h);
  } else {
    ctx.fillStyle = def.warna;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    fitText(ctx, def.nama, areaW, 150, '900');
    ctx.fillText(def.nama, W / 2, areaY + areaH / 2);
  }

  if (band > 0) {
    ctx.fillStyle = readableTextColor(def.warna);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    fitText(ctx, def.slogan, W - 80, Math.round(band * 0.62), '800');
    ctx.fillText(def.slogan, W / 2, H - border - band / 2 + 4);
  }
}

function makeSignTexture(def: SponsorDef, track: (t: THREE.Texture) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = SIGN_W;
  canvas.height = SIGN_H;
  drawSign(canvas, def, null);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  track(tex);

  const url = sponsorLogoUrl(def.logo);
  if (url) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      drawSign(canvas, def, img);
      tex.needsUpdate = true;
    };
    img.src = url;
  }
  return tex;
}

/** Pita belang atap: warna merek selang-seling putih. */
function makeStripeTexture(color: string, track: (t: THREE.Texture) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? color : '#FFFFFF';
      ctx.fillRect(i * 32, 0, 32, 32);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  track(tex);
  return tex;
}

export function buildSponsorStand3D(def: SponsorDef): SponsorStand3D {
  const group = new THREE.Group();
  group.name = `sponsor_${def.id}`;
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const trackTex = (t: THREE.Texture) => textures.push(t);

  const mat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const add = (geo: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh => {
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const brand = new THREE.Color(def.warna);
  const woodMat = mat(new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.85 }));
  const darkWoodMat = mat(new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.9 }));
  const brandMat = mat(new THREE.MeshStandardMaterial({ color: brand, roughness: 0.55 }));
  const signTex = makeSignTexture(def, trackTex);
  const signMat = mat(
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.28,
      roughness: 0.7,
    })
  );

  const colliders: SponsorStand3D['colliders'] = [];

  if (def.jenis === 'baliho') {
    // Baliho: dua tiang, papan besar dua sisi, lampu sorot kecil.
    const postGeo = new THREE.CylinderGeometry(0.12, 0.14, 4.6, 10);
    add(postGeo, darkWoodMat, -1.9, 2.3, 0);
    add(postGeo.clone(), darkWoodMat, 1.9, 2.3, 0);
    add(new THREE.BoxGeometry(4.7, 2.5, 0.22), brandMat, 0, 3.55, 0);
    const front = add(new THREE.PlaneGeometry(4.5, 2.25), signMat, 0, 3.55, 0.115);
    front.castShadow = false;
    const back = add(new THREE.PlaneGeometry(4.5, 2.25), signMat, 0, 3.55, -0.115);
    back.rotation.y = Math.PI;
    back.castShadow = false;
    add(new THREE.BoxGeometry(4.9, 0.14, 0.5), darkWoodMat, 0, 2.24, 0);
    colliders.push({ x: -1.9, z: 0, radius: 0.55 }, { x: 1.9, z: 0, radius: 0.55 });
  } else {
    // Warung: meja saji, dinding belakang, 4 tiang, atap belang, papan logo di atas.
    add(new THREE.BoxGeometry(3.0, 0.95, 1.1), woodMat, 0, 0.475, 0.35);
    add(new THREE.BoxGeometry(3.15, 0.08, 1.25), darkWoodMat, 0, 0.99, 0.35);
    const panel = add(new THREE.PlaneGeometry(2.6, 0.62), signMat, 0, 0.5, 0.905);
    panel.castShadow = false;
    add(new THREE.BoxGeometry(3.0, 2.2, 0.12), woodMat, 0, 1.1, -0.85);

    const postGeo = new THREE.BoxGeometry(0.14, 2.5, 0.14);
    for (const [px, pz] of [
      [-1.45, 0.85],
      [1.45, 0.85],
      [-1.45, -0.85],
      [1.45, -0.85],
    ] as const) {
      add(postGeo.clone(), darkWoodMat, px, 1.25, pz);
    }
    geometries.push(postGeo);

    const stripeTex = makeStripeTexture(def.warna, trackTex);
    stripeTex.wrapS = THREE.RepeatWrapping;
    stripeTex.repeat.set(1.5, 1);
    const roofMat = mat(new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.7, side: THREE.DoubleSide }));
    const roof = add(new THREE.BoxGeometry(3.5, 0.08, 2.4), roofMat, 0, 2.62, 0.05);
    roof.rotation.x = 0.16;
    const valance = add(new THREE.BoxGeometry(3.5, 0.28, 0.05), roofMat, 0, 2.36, 1.24);
    valance.rotation.x = 0.16;

    // Papan nama/logo di atas atap
    add(new THREE.BoxGeometry(2.9, 1.15, 0.12), brandMat, 0, 3.4, -0.1);
    const sign = add(new THREE.PlaneGeometry(2.7, 1.0), signMat, 0, 3.4, -0.035);
    sign.castShadow = false;
    add(new THREE.BoxGeometry(0.1, 0.9, 0.1), darkWoodMat, -1.0, 2.75, -0.1);
    add(new THREE.BoxGeometry(0.1, 0.9, 0.1), darkWoodMat, 1.0, 2.75, -0.1);

    // Dagangan di meja: botol-botol warna merek dan kardus
    const bottleGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.3, 10);
    geometries.push(bottleGeo);
    const bottleMat = mat(
      new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.85 })
    );
    const capMat = mat(new THREE.MeshStandardMaterial({ color: brand, roughness: 0.4 }));
    const capGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8);
    geometries.push(capGeo);
    for (let i = 0; i < 7; i++) {
      const bx = -1.2 + i * 0.16;
      const bottle = new THREE.Mesh(bottleGeo, bottleMat);
      bottle.position.set(bx, 1.18, 0.45);
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(bx, 1.355, 0.45);
      group.add(bottle, cap);
    }
    add(new THREE.BoxGeometry(0.6, 0.4, 0.45), brandMat, 0.85, 1.23, 0.3);
    add(new THREE.BoxGeometry(0.5, 0.32, 0.4), mat(new THREE.MeshStandardMaterial({ color: 0xd2a679, roughness: 0.9 })), 0.8, 1.59, 0.25);

    colliders.push({ x: -0.8, z: 0, radius: 1.15 }, { x: 0.8, z: 0, radius: 1.15 });
  }

  return {
    group,
    colliders,
    dispose: () => {
      group.removeFromParent();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
