import * as THREE from 'three';
import type { BodyStyle } from '../types/game';
import type { AcehAttirePartId } from '../data/traditionalAttire';

let acehSongketTex: THREE.CanvasTexture | null = null;
let kupiahEmbroideryTex: THREE.CanvasTexture | null = null;
let batakUlosTex: THREE.CanvasTexture | null = null;
let minangSongketTex: THREE.CanvasTexture | null = null;
let palembangSongketTex: THREE.CanvasTexture | null = null;
let malukuCeleTex: THREE.CanvasTexture | null = null;
let rajaAmpatPesisirTex: THREE.CanvasTexture | null = null;
let baliemNokenTex: THREE.CanvasTexture | null = null;
let asmatMarindTex: THREE.CanvasTexture | null = null;

/** Procedural Batak Ulos woven texture (crimson, obsidian black, ivory & gold stripes) */
export function getBatakUlosTexture(): THREE.CanvasTexture {
  if (batakUlosTex) return batakUlosTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, 256, 256);

  // Signature Ulos vertical/horizontal black, ivory, and gold woven bands
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 256, 36);
  ctx.fillRect(0, 104, 256, 44);
  ctx.fillRect(0, 216, 256, 40);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 38, 256, 8);
  ctx.fillRect(0, 94, 256, 8);
  ctx.fillRect(0, 150, 256, 8);
  ctx.fillRect(0, 206, 256, 8);

  ctx.fillStyle = '#f59e0b';
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 114);
    ctx.lineTo(x + 10, 126);
    ctx.lineTo(x, 138);
    ctx.lineTo(x - 10, 126);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  batakUlosTex = tex;
  return tex;
}

/** Procedural Minangkabau Songket Pandai Sikek texture (deep maroon-black with golden geometric weave) */
export function getMinangSongketTexture(): THREE.CanvasTexture {
  if (minangSongketTex) return minangSongketTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#450a0a';
  ctx.fillRect(0, 0, 256, 256);

  // Golden Pucuk Rebung (bamboo shoot) triangular woven borders
  ctx.fillStyle = '#f59e0b';
  for (let x = 0; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 256);
    ctx.lineTo(x + 16, 198);
    ctx.lineTo(x + 32, 256);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 16, 48);
    ctx.lineTo(x + 32, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Dense golden geometric trellis across the center
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  for (let y = 72; y <= 176; y += 34) {
    for (let x = 18; x < 256; x += 36) {
      ctx.strokeRect(x - 9, y - 9, 18, 18);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  minangSongketTex = tex;
  return tex;
}

/** Procedural Palembang Songket Lepus texture (vibrant crimson silk richly woven with bright gold stars & flowers) */
export function getPalembangSongketTexture(): THREE.CanvasTexture {
  if (palembangSongketTex) return palembangSongketTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 256, 256);

  // Shimmering gold border bands
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, 0, 256, 20);
  ctx.fillRect(0, 232, 256, 24);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 20, 256, 8);
  ctx.fillRect(0, 222, 256, 10);

  // Rich golden Lepus star medallions across the whole cloth
  for (let y = 54; y <= 200; y += 44) {
    for (let x = 22; x < 256; x += 42) {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(x, y - 14);
      ctx.lineTo(x + 13, y);
      ctx.lineTo(x, y + 14);
      ctx.lineTo(x - 13, y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  palembangSongketTex = tex;
  return tex;
}

/**
 * Procedural Acehnese Ija Krong / Ija Songket woven silk-and-gold diamond texture.
 */
export function getAcehSongketTexture(): THREE.CanvasTexture {
  if (acehSongketTex) return acehSongketTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Rich royal Aceh maroon-crimson silk base
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal woven gold & emerald-black accent bands
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 256, 22);
  ctx.fillRect(0, 220, 256, 36);

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 22, 256, 8);
  ctx.fillRect(0, 210, 256, 10);
  ctx.fillRect(0, 244, 256, 6);

  // Repeating Bungong / diamond songket motifs in gold thread
  ctx.fillStyle = '#fbbf24';
  for (let y = 52; y < 200; y += 44) {
    for (let x = 16; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 11, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 11, y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#065f46';
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  acehSongketTex = tex;
  return tex;
}

/**
 * Procedural Acehnese Kupiah Meukeutop multicolored geometric embroidery texture
 * (red, gold, emerald, and black bands).
 */
export function getKupiahEmbroideryTexture(): THREE.CanvasTexture {
  if (kupiahEmbroideryTex) return kupiahEmbroideryTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 256, 128);

  // Signature Aceh horizontal embroidered stripes (yellow, green, black, red)
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 18, 256, 22);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 40, 256, 10);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 50, 256, 20);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 70, 256, 10);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 80, 256, 28);

  // Fine gold zigzag stitching
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 256; x += 16) {
    ctx.lineTo(x, x % 32 === 0 ? 54 : 66);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  kupiahEmbroideryTex = tex;
  return tex;
}

let batikBetawiTex: THREE.CanvasTexture | null = null;
let batikSundaTex: THREE.CanvasTexture | null = null;
let batikJawaTex: THREE.CanvasTexture | null = null;
let lurikSurjanTex: THREE.CanvasTexture | null = null;
let batikMaduraTex: THREE.CanvasTexture | null = null;
let stripedPesaanTex: THREE.CanvasTexture | null = null;
let kamenBaliTex: THREE.CanvasTexture | null = null;
let songketSasakTex: THREE.CanvasTexture | null = null;
let tenunIkatNttTex: THREE.CanvasTexture | null = null;
let dayakKalbarTex: THREE.CanvasTexture | null = null;
let banjarGoldTex: THREE.CanvasTexture | null = null;
let dayakKenyahTex: THREE.CanvasTexture | null = null;
let bugisLipaSabbeTex: THREE.CanvasTexture | null = null;
let torajaPassuraTex: THREE.CanvasTexture | null = null;
let minahasaBentenanTex: THREE.CanvasTexture | null = null;

export function getBatikBetawiTexture(): THREE.CanvasTexture {
  if (batikBetawiTex) return batikBetawiTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#be123c';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#fbbf24';
  for (let y = 24; y < 256; y += 48) {
    for (let x = 24; x < 256; x += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  batikBetawiTex = tex;
  return tex;
}

export function getBatikSundaTexture(): THREE.CanvasTexture {
  if (batikSundaTex) return batikSundaTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#065f46';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 4;
  for (let y = 32; y < 256; y += 48) {
    for (let x = 32; x < 256; x += 48) {
      ctx.beginPath();
      ctx.ellipse(x, y, 14, 7, 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  batikSundaTex = tex;
  return tex;
}

export function getBatikJawaTexture(): THREE.CanvasTexture {
  if (batikJawaTex) return batikJawaTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Classic Yogyakarta sogan brown & warm cream Parang-inspired diagonal waves
  ctx.fillStyle = '#5c2d16';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#f5deb3';
  ctx.lineWidth = 8;
  for (let offset = -256; offset < 512; offset += 36) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset + 256, 256);
    ctx.stroke();
  }
  ctx.fillStyle = '#d97706';
  for (let y = 20; y < 256; y += 36) {
    for (let x = 20; x < 256; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  batikJawaTex = tex;
  return tex;
}

export function getLurikSurjanTexture(): THREE.CanvasTexture {
  if (lurikSurjanTex) return lurikSurjanTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3b2414';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 16) {
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x, 0, 6, 128);
    ctx.fillStyle = '#f5deb3';
    ctx.fillRect(x + 8, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  lurikSurjanTex = tex;
  return tex;
}

export function getBatikMaduraTexture(): THREE.CanvasTexture {
  if (batikMaduraTex) return batikMaduraTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#facc15';
  for (let y = 24; y < 256; y += 44) {
    for (let x = 24; x < 256; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, y - 14);
      ctx.lineTo(x + 12, y);
      ctx.lineTo(x, y + 14);
      ctx.lineTo(x - 12, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 4;
  for (let y = 0; y < 256; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  batikMaduraTex = tex;
  return tex;
}

export function getStripedPesaanTexture(): THREE.CanvasTexture {
  if (stripedPesaanTex) return stripedPesaanTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < 128; y += 16) {
    ctx.fillStyle = (y / 16) % 2 === 0 ? '#dc2626' : '#f8fafc';
    ctx.fillRect(0, y, 128, 16);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  stripedPesaanTex = tex;
  return tex;
}

export function getKamenBaliTexture(): THREE.CanvasTexture {
  if (kamenBaliTex) return kamenBaliTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Warm Balinese Endek / Songket motif in saffron-gold, deep maroon, and ivory
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#f59e0b';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 6);
  }
  ctx.fillStyle = '#fef3c7';
  for (let y = 16; y < 256; y += 32) {
    for (let x = 16; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.lineTo(x + 9, y);
      ctx.lineTo(x, y + 9);
      ctx.lineTo(x - 9, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  kamenBaliTex = tex;
  return tex;
}

export function getSongketSasakTexture(): THREE.CanvasTexture {
  if (songketSasakTex) return songketSasakTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Classic Sasak Lombok Songket geometric diamond bands in deep indigo, crimson, emerald & gold
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(0, 0, 256, 256);
  const bandColors = ['#b91c1c', '#047857', '#d97706'];
  for (let y = 0; y < 256; y += 48) {
    ctx.fillStyle = bandColors[(y / 48) % bandColors.length];
    ctx.fillRect(0, y, 256, 22);
    ctx.fillStyle = '#fde047';
    for (let x = 12; x < 256; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x + 8, y + 11);
      ctx.lineTo(x, y + 19);
      ctx.lineTo(x - 8, y + 11);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  songketSasakTex = tex;
  return tex;
}

export function getTenunIkatNttTexture(): THREE.CanvasTexture {
  if (tenunIkatNttTex) return tenunIkatNttTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Warm NTT Tenun Ikat horizontal bands in terracotta earth-red, indigo blue, ochre & cream
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 36) {
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, y, 256, 14);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, y + 14, 256, 4);
    ctx.fillStyle = '#f59e0b';
    for (let x = 16; x < 256; x += 32) {
      ctx.fillRect(x - 6, y + 22, 12, 8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tenunIkatNttTex = tex;
  return tex;
}

export function getDayakKalbarTexture(): THREE.CanvasTexture {
  if (dayakKalbarTex) return dayakKalbarTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Warm kapuo bark-brown base with bold Dayak Kalbar red, gold, black & white beadwork bands
  ctx.fillStyle = '#8a522a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 26, 256, 38);
  ctx.fillRect(0, 188, 256, 38);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 64, 256, 12);
  ctx.fillRect(0, 176, 256, 12);
  ctx.fillStyle = '#facc15';
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 32);
    ctx.lineTo(x + 11, 45);
    ctx.lineTo(x, 58);
    ctx.lineTo(x - 11, 45);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 6, 118, 12, 18);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  dayakKalbarTex = tex;
  return tex;
}

export function getBanjarGoldTexture(): THREE.CanvasTexture {
  if (banjarGoldTex) return banjarGoldTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Radiant Banjar Sasirangan / Songket golden-yellow & emerald ceremonial fabric
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#15803d';
  for (let y = 0; y < 256; y += 64) {
    ctx.fillRect(0, y, 256, 16);
  }
  ctx.fillStyle = '#fef08a';
  for (let y = 38; y < 256; y += 64) {
    for (let x = 20; x < 256; x += 40) {
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  banjarGoldTex = tex;
  return tex;
}

export function getDayakKenyahTexture(): THREE.CanvasTexture {
  if (dayakKenyahTex) return dayakKenyahTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Iconic Dayak Kenyah black velvet embroidered with vivid yellow, white, red & emerald bead motifs
  ctx.fillStyle = '#141418';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 22, 256, 16);
  ctx.fillRect(0, 212, 256, 16);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 42, 256, 6);
  ctx.fillRect(0, 202, 256, 6);
  for (let x = 20; x < 256; x += 40) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(x, 94);
    ctx.lineTo(x + 14, 126);
    ctx.lineTo(x, 158);
    ctx.lineTo(x - 14, 126);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(x, 126, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  dayakKenyahTex = tex;
  return tex;
}

/** Procedural Bugis-Makassar Lipa Sabbe silk plaid sarong texture (magenta-crimson, deep emerald & gold) */
export function getBugisLipaSabbeTexture(): THREE.CanvasTexture {
  if (bugisLipaSabbeTex) return bugisLipaSabbeTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#881337';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(4, 120, 87, 0.72)';
  for (let x = 0; x < 256; x += 64) {
    ctx.fillRect(x, 0, 26, 256);
  }
  ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
  for (let y = 0; y < 256; y += 64) {
    ctx.fillRect(0, y, 256, 8);
  }
  ctx.fillStyle = 'rgba(254, 243, 199, 0.45)';
  for (let x = 32; x < 256; x += 64) {
    ctx.fillRect(x, 0, 4, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  bugisLipaSabbeTex = tex;
  return tex;
}

/** Procedural Toraja woven & Pa'ssura geometric motif (black, crimson, marigold gold & ivory) */
export function getTorajaPassuraTexture(): THREE.CanvasTexture {
  if (torajaPassuraTex) return torajaPassuraTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 24, 256, 36);
  ctx.fillRect(0, 196, 256, 36);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 64, 256, 10);
  ctx.fillRect(0, 182, 256, 10);
  for (let x = 20; x < 256; x += 40) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(x, 102);
    ctx.lineTo(x + 14, 128);
    ctx.lineTo(x, 154);
    ctx.lineTo(x - 14, 128);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(x, 128, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  torajaPassuraTex = tex;
  return tex;
}

/** Procedural Minahasa Kain Tenun Bentenan geometric texture (deep indigo, crimson, ivory & gold) */
export function getMinahasaBentenanTexture(): THREE.CanvasTexture {
  if (minahasaBentenanTex) return minahasaBentenanTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 28, 256, 30);
  ctx.fillRect(0, 198, 256, 30);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 62, 256, 8);
  ctx.fillRect(0, 186, 256, 8);
  ctx.fillStyle = '#facc15';
  for (let x = 16; x < 256; x += 32) {
    ctx.fillRect(x - 6, 118, 12, 20);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  minahasaBentenanTex = tex;
  return tex;
}

/** Procedural Maluku Baju Cele plaid/gold texture (bright Maluku crimson & gold grid) */
export function getMalukuBajuCeleTexture(): THREE.CanvasTexture {
  if (malukuCeleTex) return malukuCeleTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
  for (let i = 0; i < 256; i += 32) {
    ctx.fillRect(i, 0, 6, 256);
    ctx.fillRect(0, i, 256, 6);
  }
  ctx.fillStyle = 'rgba(127, 29, 29, 0.5)';
  for (let i = 16; i < 256; i += 32) {
    ctx.fillRect(i, 0, 4, 256);
    ctx.fillRect(0, i, 256, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  malukuCeleTex = tex;
  return tex;
}

/** Procedural Raja Ampat coastal wave & sagu-fiber motif texture */
export function getRajaAmpatPesisirTexture(): THREE.CanvasTexture {
  if (rajaAmpatPesisirTex) return rajaAmpatPesisirTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 24, 256, 20);
  ctx.fillRect(0, 212, 256, 20);
  ctx.fillStyle = '#fef3c7';
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.arc(x, 128, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  rajaAmpatPesisirTex = tex;
  return tex;
}

/** Procedural Lembah Baliem warm woven earth & natural Noken fiber texture */
export function getBaliemNokenTexture(): THREE.CanvasTexture {
  if (baliemNokenTex) return baliemNokenTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 6;
  for (let i = -128; i < 384; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 256);
    ctx.stroke();
  }
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 114, 256, 16);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  baliemNokenTex = tex;
  return tex;
}

/** Procedural Papua Selatan Asmat & Marind ochre-white-black carving motif texture */
export function getAsmatMarindTexture(): THREE.CanvasTexture {
  if (asmatMarindTex) return asmatMarindTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 24, 256, 48);
  ctx.fillRect(0, 184, 256, 48);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  for (let x = 20; x < 256; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 86);
    ctx.lineTo(x + 18, 128);
    ctx.lineTo(x, 170);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  asmatMarindTex = tex;
  return tex;
}

function createSharedMaterials() {
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.24,
    metalness: 0.84,
  });
  const brightGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfcd34d,
    roughness: 0.2,
    metalness: 0.86,
  });
  const blackVelvetMat = new THREE.MeshStandardMaterial({
    color: 0x161722,
    roughness: 0.68,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const maroonVelvetMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    roughness: 0.56,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const emeraldSilkMat = new THREE.MeshStandardMaterial({
    color: 0x065f46,
    roughness: 0.52,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const songketMat = new THREE.MeshStandardMaterial({
    map: getAcehSongketTexture(),
    roughness: 0.52,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const ulosMat = new THREE.MeshStandardMaterial({
    map: getBatakUlosTexture(),
    roughness: 0.58,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const minangSongketMat = new THREE.MeshStandardMaterial({
    map: getMinangSongketTexture(),
    roughness: 0.48,
    metalness: 0.18,
    side: THREE.DoubleSide,
  });
  const palembangSongketMat = new THREE.MeshStandardMaterial({
    map: getPalembangSongketTexture(),
    roughness: 0.44,
    metalness: 0.24,
    side: THREE.DoubleSide,
  });
  const crimsonBrightMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.5,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const kupiahMat = new THREE.MeshStandardMaterial({
    map: getKupiahEmbroideryTexture(),
    roughness: 0.56,
    metalness: 0.12,
  });
  const sheathWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b1f12,
    roughness: 0.48,
    metalness: 0.2,
  });
  const whiteCottonMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.68,
    side: THREE.DoubleSide,
  });
  const roseEncimMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.54,
    side: THREE.DoubleSide,
  });
  const softMintKebayaMat = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    roughness: 0.56,
    side: THREE.DoubleSide,
  });
  const soganKebayaMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    roughness: 0.56,
    side: THREE.DoubleSide,
  });
  const batikBetawiMat = new THREE.MeshStandardMaterial({
    map: getBatikBetawiTexture(),
    roughness: 0.54,
    side: THREE.DoubleSide,
  });
  const batikSundaMat = new THREE.MeshStandardMaterial({
    map: getBatikSundaTexture(),
    roughness: 0.54,
    side: THREE.DoubleSide,
  });
  const batikJawaMat = new THREE.MeshStandardMaterial({
    map: getBatikJawaTexture(),
    roughness: 0.54,
    side: THREE.DoubleSide,
  });
  const lurikSurjanMat = new THREE.MeshStandardMaterial({
    map: getLurikSurjanTexture(),
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const batikMaduraMat = new THREE.MeshStandardMaterial({
    map: getBatikMaduraTexture(),
    roughness: 0.52,
    side: THREE.DoubleSide,
  });
  const stripedPesaanMat = new THREE.MeshStandardMaterial({
    map: getStripedPesaanTexture(),
    roughness: 0.64,
    side: THREE.DoubleSide,
  });
  const kamenBaliMat = new THREE.MeshStandardMaterial({
    map: getKamenBaliTexture(),
    roughness: 0.52,
    side: THREE.DoubleSide,
  });
  const songketSasakMat = new THREE.MeshStandardMaterial({
    map: getSongketSasakTexture(),
    roughness: 0.5,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const tenunIkatNttMat = new THREE.MeshStandardMaterial({
    map: getTenunIkatNttTexture(),
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  const saffronKebayaMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.54,
    side: THREE.DoubleSide,
  });
  const lontarStrawMat = new THREE.MeshStandardMaterial({
    color: 0xe6c88a,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const dayakKalbarMat = new THREE.MeshStandardMaterial({
    map: getDayakKalbarTexture(),
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const kapuoBarkMat = new THREE.MeshStandardMaterial({
    color: 0x8a522a,
    roughness: 0.74,
    side: THREE.DoubleSide,
  });
  const banjarGoldMat = new THREE.MeshStandardMaterial({
    map: getBanjarGoldTexture(),
    roughness: 0.42,
    metalness: 0.28,
    side: THREE.DoubleSide,
  });
  const banjarEmeraldMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.48,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const dayakKenyahMat = new THREE.MeshStandardMaterial({
    map: getDayakKenyahTexture(),
    roughness: 0.56,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const lipaSabbeMat = new THREE.MeshStandardMaterial({
    map: getBugisLipaSabbeTexture(),
    roughness: 0.44,
    metalness: 0.16,
    side: THREE.DoubleSide,
  });
  const torajaPassuraMat = new THREE.MeshStandardMaterial({
    map: getTorajaPassuraTexture(),
    roughness: 0.54,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const minahasaBentenanMat = new THREE.MeshStandardMaterial({
    map: getMinahasaBentenanTexture(),
    roughness: 0.54,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const malukuCeleMat = new THREE.MeshStandardMaterial({
    map: getMalukuBajuCeleTexture(),
    roughness: 0.5,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const rajaAmpatMat = new THREE.MeshStandardMaterial({
    map: getRajaAmpatPesisirTexture(),
    roughness: 0.56,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const baliemNokenMat = new THREE.MeshStandardMaterial({
    map: getBaliemNokenTexture(),
    roughness: 0.64,
    side: THREE.DoubleSide,
  });
  const asmatMarindMat = new THREE.MeshStandardMaterial({
    map: getAsmatMarindTexture(),
    roughness: 0.58,
    side: THREE.DoubleSide,
  });
  const marigoldGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.48,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const skyKebayaMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.52,
    side: THREE.DoubleSide,
  });
  return {
    goldMat,
    brightGoldMat,
    blackVelvetMat,
    maroonVelvetMat,
    emeraldSilkMat,
    songketMat,
    ulosMat,
    minangSongketMat,
    palembangSongketMat,
    crimsonBrightMat,
    kupiahMat,
    sheathWoodMat,
    whiteCottonMat,
    roseEncimMat,
    softMintKebayaMat,
    soganKebayaMat,
    batikBetawiMat,
    batikSundaMat,
    batikJawaMat,
    lurikSurjanMat,
    batikMaduraMat,
    stripedPesaanMat,
    kamenBaliMat,
    songketSasakMat,
    tenunIkatNttMat,
    saffronKebayaMat,
    lontarStrawMat,
    dayakKalbarMat,
    kapuoBarkMat,
    banjarGoldMat,
    banjarEmeraldMat,
    dayakKenyahMat,
    lipaSabbeMat,
    torajaPassuraMat,
    minahasaBentenanMat,
    malukuCeleMat,
    rajaAmpatMat,
    baliemNokenMat,
    asmatMarindMat,
    marigoldGoldMat,
    skyKebayaMat,
  };
}

/**
 * Builds a single 3D Aceh traditional attire mesh in its bone-aligned coordinate space
 * (for SD student scale; caller multiplies by 1.093 for SMP bones or displayScale for Sanggar stands).
 */
export function buildAcehPartMesh3D(
  partId: AcehAttirePartId,
  bodyStyle: BodyStyle,
  forDisplay = false
): THREE.Group {
  const g = new THREE.Group();
  g.name = `aceh_part_${partId}`;
  const m = createSharedMaterials();

  switch (partId) {
    case 'kupiah_meukeutop': {
      // Iconic Acehnese Kupiah Meukeutop with wrapped Tengkulok silk cloth & gold crest
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.148, 0.178, 0.19, 20),
        m.kupiahMat
      );
      crown.position.set(0, forDisplay ? 0.1 : 0.365, forDisplay ? 0 : -0.01);
      crown.rotation.x = forDisplay ? 0 : -0.08;
      crown.castShadow = true;

      const topCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.142, 0.148, 0.025, 20),
        m.goldMat
      );
      topCap.position.set(0, (forDisplay ? 0.1 : 0.365) + 0.095, forDisplay ? 0 : -0.018);
      topCap.rotation.x = forDisplay ? 0 : -0.08;

      // Wrapped Tengkulok silk band around the rim
      const tengkulok = new THREE.Mesh(
        new THREE.TorusGeometry(0.184, 0.032, 10, 24),
        m.songketMat
      );
      tengkulok.rotation.x = Math.PI / 2 + (forDisplay ? 0 : -0.08);
      tengkulok.position.set(0, (forDisplay ? 0.1 : 0.365) - 0.068, forDisplay ? 0 : -0.004);

      const frontCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), m.brightGoldMat);
      frontCrest.position.set(0, (forDisplay ? 0.1 : 0.365) - 0.045, (forDisplay ? 0 : -0.004) + 0.195);

      g.add(crown, topCap, tengkulok, frontCrest);
      break;
    }

    case 'patam_dhoe':
    case 'patam_dhoe_hijab': {
      // Golden Acehnese Patam Dhoe forehead crown — for hijab, wider & higher clearance so Alya/Nisa's hijab stays 100% intact!
      const isHijab = partId === 'patam_dhoe_hijab' || bodyStyle === 'hijab';
      const yBase = forDisplay ? 0.06 : isHijab ? 0.305 : 0.285;
      const zOff = forDisplay ? 0 : isHijab ? 0.016 : 0.006;
      const radius = isHijab ? 0.194 : 0.184;

      const band = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.024, 10, 26, Math.PI * 1.25),
        m.goldMat
      );
      band.rotation.x = Math.PI / 2 - 0.12;
      band.rotation.z = -Math.PI * 0.125;
      band.position.set(0, yBase, zOff);

      // Central triangular Acehnese engraved forehead crest (Patam Dhoe)
      const crestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.068, 0.02), m.brightGoldMat);
      crestPlate.position.set(0, yBase + 0.026, zOff + radius + 0.006);

      const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), m.maroonVelvetMat);
      centerGem.position.set(0, yBase + 0.026, zOff + radius + 0.02);

      // Delicate side floral Bungong ornaments
      [-0.145, 0.145].forEach((ox) => {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), m.brightGoldMat);
        flower.scale.set(1, 1.2, 0.55);
        flower.position.set(ox, yBase + 0.01, zOff + radius * 0.65);
        g.add(flower);
      });

      g.add(band, crestPlate, centerGem);
      break;
    }

    case 'baju_meukasah': {
      // Royal black Aceh Meukasah jacket overlay with golden embroidered collar & vertical chest trim
      const yOff = forDisplay ? 0.0 : 0.135;
      const jacket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.132, 0.142, 0.29, 18, 1, false),
        m.blackVelvetMat
      );
      jacket.scale.set(1.16, 1.0, 0.96);
      jacket.position.set(0, yOff, 0.004);
      jacket.castShadow = true;

      // Golden Acehnese mandarin collar & chest embroidery placket
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 8, 20), m.goldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.14, 0.006);

      const placket = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.24, 0.024), m.goldMat);
      placket.position.set(0, yOff + 0.01, 0.132);

      const hemGold = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.014, 8, 22), m.goldMat);
      hemGold.rotation.x = Math.PI / 2;
      hemGold.scale.set(1.15, 0.96, 1);
      hemGold.position.set(0, yOff - 0.138, 0.004);

      // Shoulder epaulette gold embroidery strips
      [-0.135, 0.135].forEach((sx) => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.026, 0.11), m.goldMat);
        sh.position.set(sx, yOff + 0.132, 0.004);
        sh.rotation.z = sx < 0 ? 0.18 : -0.18;
        g.add(sh);
      });

      // On the Sanggar display stand, show draped long black sleeves with golden embroidered cuffs
      if (forDisplay) {
        [-1, 1].forEach((side) => {
          const sleeveGroup = new THREE.Group();
          sleeveGroup.position.set(side * 0.18, yOff + 0.11, 0.004);
          sleeveGroup.rotation.z = side * 0.24;

          const sleeveTube = new THREE.Mesh(
            new THREE.CylinderGeometry(0.056, 0.044, 0.27, 14),
            m.blackVelvetMat
          );
          sleeveTube.position.y = -0.13;
          sleeveTube.castShadow = true;

          const cuffBand = new THREE.Mesh(
            new THREE.CylinderGeometry(0.047, 0.046, 0.032, 14),
            m.goldMat
          );
          cuffBand.position.y = -0.252;

          const cuffRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.047, 0.006, 8, 18),
            m.brightGoldMat
          );
          cuffRim.rotation.x = Math.PI / 2;
          cuffRim.position.y = -0.266;

          sleeveGroup.add(sleeveTube, cuffBand, cuffRim);
          g.add(sleeveGroup);
        });
      }

      g.add(jacket, collar, placket, hemGold);
      break;
    }

    case 'baju_kurung_aceh': {
      // Graceful long-line Aceh Baju Kurung overlay (deep maroon/emerald + gold embroidery)
      const isHijab = bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : 0.128;
      const tunicMat = isHijab ? m.emeraldSilkMat : m.maroonVelvetMat;
      const tunic = new THREE.Mesh(
        new THREE.CylinderGeometry(isHijab ? 0.134 : 0.128, isHijab ? 0.156 : 0.148, 0.3, 18),
        tunicMat
      );
      tunic.scale.set(1.14, 1.0, isHijab ? 1.02 : 0.96);
      tunic.position.set(0, yOff, 0.005);
      tunic.castShadow = true;

      // Golden embroidered V-border & hem trim
      const chestBorder = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.022), m.goldMat);
      chestBorder.position.set(0, yOff - 0.01, isHijab ? 0.138 : 0.128);

      const hemGold = new THREE.Mesh(
        new THREE.TorusGeometry(isHijab ? 0.156 : 0.148, 0.015, 8, 22),
        m.goldMat
      );
      hemGold.rotation.x = Math.PI / 2;
      hemGold.scale.set(1.13, isHijab ? 1.02 : 0.96, 1);
      hemGold.position.set(0, yOff - 0.142, 0.005);

      // Ceremonial gold-edged selendang shoulder drape
      const selendang = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.32, 0.25), m.songketMat);
      selendang.position.set(0.092, yOff + 0.015, 0.004);
      selendang.rotation.z = 0.22;

      // On the Sanggar display stand, show draped long sleeves matching putri (maroon) or hijab (emerald)
      if (forDisplay) {
        [-1, 1].forEach((side) => {
          const sleeveGroup = new THREE.Group();
          sleeveGroup.position.set(side * 0.175, yOff + 0.105, 0.005);
          sleeveGroup.rotation.z = side * 0.24;

          const sleeveTube = new THREE.Mesh(
            new THREE.CylinderGeometry(0.054, 0.043, 0.27, 14),
            tunicMat
          );
          sleeveTube.position.y = -0.13;
          sleeveTube.castShadow = true;

          const cuffBand = new THREE.Mesh(
            new THREE.CylinderGeometry(0.046, 0.045, 0.032, 14),
            m.goldMat
          );
          cuffBand.position.y = -0.252;

          const cuffRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.046, 0.006, 8, 18),
            m.brightGoldMat
          );
          cuffRim.rotation.x = Math.PI / 2;
          cuffRim.position.y = -0.266;

          sleeveGroup.add(sleeveTube, cuffBand, cuffRim);
          g.add(sleeveGroup);
        });
      }

      g.add(tunic, chestBorder, hemGold, selendang);
      break;
    }

    case 'ija_krong':
    case 'ija_songket_aceh': {
      // Woven Aceh Songket waist wrap (attached to Hips bone; gently flared so legs walk/run cleanly!)
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.055;
      const topR = isSkirtBase ? 0.152 : 0.138;
      const botR = isSkirtBase ? 0.194 : 0.172;
      const height = isSkirtBase ? 0.24 : 0.22;

      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, botR, height, 22, 1, true),
        m.songketMat
      );
      wrap.scale.set(1.12, 1.0, isSkirtBase ? 1.04 : 0.94);
      wrap.position.set(0, yOff, 0.006);
      wrap.castShadow = true;

      // Golden Aceh waist belt (Pending) holding the songket wrap neatly at the waist
      const belt = new THREE.Mesh(
        new THREE.TorusGeometry(topR + 0.006, 0.019, 8, 24),
        m.goldMat
      );
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.12, isSkirtBase ? 1.04 : 0.94, 1);
      belt.position.set(0, yOff + height * 0.46, 0.006);

      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.046, 0.022), m.brightGoldMat);
      buckle.position.set(0, yOff + height * 0.46, (isSkirtBase ? topR * 1.04 : topR * 0.94) + 0.018);

      g.add(wrap, belt, buckle);
      break;
    }

    case 'rencong_tersarung': {
      // Respectful traditional Aceh Rencong INSIDE ITS SHEATH tucked at waist — ornamental attire only!
      const rGroup = new THREE.Group();
      if (!forDisplay) {
        rGroup.position.set(-0.085, 0.025, 0.145);
        rGroup.rotation.set(0.05, 0.12, -0.58);
      } else {
        rGroup.rotation.set(0, 0, -0.35);
      }

      // Carved dark wooden sheath (sarung rencong) completely enclosing the blade
      const sheathBody = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.21, 0.026), m.sheathWoodMat);
      sheathBody.position.set(0, -0.04, 0);
      sheathBody.castShadow = true;

      const sheathTip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.065, 6), m.goldMat);
      sheathTip.rotation.z = Math.PI;
      sheathTip.position.set(0, -0.175, 0);

      const sheathCollar = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.032, 0.032), m.brightGoldMat);
      sheathCollar.position.set(0, 0.065, 0);

      // Signature curved L-shaped Rencong hilt peeking out of the closed sheath
      const hiltNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.06, 8), m.goldMat);
      hiltNeck.position.set(0, 0.105, 0);
      const hiltCurve = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.028, 0.024), m.brightGoldMat);
      hiltCurve.position.set(0.03, 0.135, 0);
      hiltCurve.rotation.z = 0.2;

      rGroup.add(sheathBody, sheathTip, sheathCollar, hiltNeck, hiltCurve);
      g.add(rGroup);
      break;
    }

    case 'keureusang': {
      // Golden heart-shaped Aceh Keureusang chest brooch pinned respectfully on Baju Kurung
      const isHijab = bodyStyle === 'hijab';
      const broochGroup = new THREE.Group();
      if (!forDisplay) {
        broochGroup.position.set(0, isHijab ? 0.195 : 0.21, isHijab ? 0.152 : 0.142);
      }

      const outerMedallion = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.042, 0),
        m.brightGoldMat
      );
      outerMedallion.scale.set(1.12, 1.25, 0.36);

      const innerGem = new THREE.Mesh(
        new THREE.SphereGeometry(0.02, 10, 8),
        m.maroonVelvetMat
      );
      innerGem.scale.set(1, 1.15, 0.5);
      innerGem.position.z = 0.014;

      // Delicate dangling golden chains
      [-0.024, 0, 0.024].forEach((dx, idx) => {
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), m.goldMat);
        drop.position.set(dx, -0.055 - (idx === 1 ? 0.014 : 0), 0.008);
        broochGroup.add(drop);
      });

      broochGroup.add(outerMedallion, innerGem);
      g.add(broochGroup);
      break;
    }

    // =========================================================================
    // STAGE 2 — BATAK (KAIN ULOS)
    // =========================================================================
    case 'talitali_batak': {
      // Draped Batak Talitali woven red-gold-black headpiece
      const yOff = forDisplay ? 0.0 : 0.295;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.198, 0.125, 22), m.ulosMat);
      band.scale.set(1.06, 1.0, 1.12);
      band.position.set(0, yOff, -0.008);
      const peakFold = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.14, 4), m.crimsonBrightMat);
      peakFold.rotation.y = Math.PI / 4;
      peakFold.position.set(0, yOff + 0.09, 0.05);
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.015, 8, 24), m.goldMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.scale.set(1.06, 1.12, 1);
      goldTrim.position.set(0, yOff - 0.055, -0.008);
      g.add(band, peakFold, goldTrim);
      break;
    }

    case 'sortali_batak':
    case 'sortali_batak_hijab': {
      // Iconic red-and-gold Sortali headband (fits cleanly over hijab when hijab variant!)
      const isHijab = partId === 'sortali_batak_hijab' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.305 : 0.285;
      const r = isHijab ? 0.228 : 0.194;
      const redBand = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r + 0.006, 0.068, 24, 1, true),
        m.crimsonBrightMat
      );
      redBand.scale.set(1.04, 1, 1.1);
      redBand.position.set(0, yOff, 0.002);
      const goldUpper = new THREE.Mesh(new THREE.TorusGeometry(r + 0.004, 0.011, 8, 26), m.brightGoldMat);
      goldUpper.rotation.x = Math.PI / 2;
      goldUpper.scale.set(1.04, 1.1, 1);
      goldUpper.position.set(0, yOff + 0.032, 0.002);
      const goldLower = goldUpper.clone();
      goldLower.position.y = yOff - 0.032;
      const frontCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), m.brightGoldMat);
      frontCrest.scale.set(1.3, 0.9, 0.45);
      frontCrest.position.set(0, yOff + 0.01, r * 1.1 + 0.012);
      g.add(redBand, goldUpper, goldLower, frontCrest);
      break;
    }

    case 'baju_adat_batak': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const isPutra = bodyStyle === 'putra';
      const tunicMat = isPutra ? m.blackVelvetMat : m.crimsonBrightMat;
      const tunic = new THREE.Mesh(
        new THREE.CylinderGeometry(0.136, 0.165, 0.34, 18),
        tunicMat
      );
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      tunic.castShadow = true;

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.016, 8, 20), m.goldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.162, 0.012);

      const placket = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.3, 0.02), m.ulosMat);
      placket.position.set(0, yOff, 0.154);
      const hemBand = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.012, 8, 22), m.goldMat);
      hemBand.rotation.x = Math.PI / 2;
      hemBand.scale.set(1.16, 0.95, 1);
      hemBand.position.set(0, yOff - 0.155, 0.006);
      g.add(tunic, collar, placket, hemBand);
      break;
    }

    case 'ulos_selempang': {
      // Ceremonial Kain Ulos draped diagonally across shoulder & torso
      const yOff = forDisplay ? 0.0 : 0.165;
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.38, 0.28), m.ulosMat);
      sash.position.set(0.01, yOff, 0.012);
      sash.rotation.z = -0.58;
      sash.castShadow = true;
      const fringeL = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.045, 0.04), m.brightGoldMat);
      fringeL.position.set(-0.11, yOff - 0.16, 0.15);
      const fringeR = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.045, 0.04), m.brightGoldMat);
      fringeR.position.set(0.12, yOff + 0.15, 0.14);
      g.add(sash, fringeL, fringeR);
      break;
    }

    case 'sarung_ulos': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.055;
      const topR = isSkirtBase ? 0.152 : 0.138;
      const botR = isSkirtBase ? 0.194 : 0.172;
      const height = isSkirtBase ? 0.24 : 0.22;
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, botR, height, 22, 1, true),
        m.ulosMat
      );
      wrap.scale.set(1.12, 1.0, isSkirtBase ? 1.04 : 0.94);
      wrap.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.016, 8, 24), m.goldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.12, isSkirtBase ? 1.04 : 0.94, 1);
      belt.position.set(0, yOff + height * 0.46, 0.006);
      g.add(wrap, belt);
      break;
    }

    // =========================================================================
    // STAGE 3 — MINANGKABAU (BUNDO KANDUANG & BUSANA PENGHULU)
    // =========================================================================
    case 'saluak_penghulu': {
      // Pleated dark velvet/songket Saluak / Deta Penghulu headpiece
      const yOff = forDisplay ? 0.0 : 0.305;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.195, 0.155, 22), m.blackVelvetMat);
      crown.scale.set(1.08, 1.0, 1.12);
      crown.position.set(0, yOff, -0.01);
      crown.rotation.z = 0.08;
      for (let i = 0; i < 3; i++) {
        const pleat = new THREE.Mesh(new THREE.TorusGeometry(0.188 - i * 0.006, 0.013, 8, 24), m.goldMat);
        pleat.rotation.x = Math.PI / 2;
        pleat.scale.set(1.08, 1.12, 1);
        pleat.position.set(0, yOff - 0.045 + i * 0.042, -0.01);
        g.add(pleat);
      }
      g.add(crown);
      break;
    }

    case 'tingkuluak_tanduk':
    case 'tingkuluak_tanduk_hijab': {
      // Iconic curved buffalo-horn Tingkuluak Tanduk (fits gracefully atop hijab when hijab variant!)
      const isHijab = partId === 'tingkuluak_tanduk_hijab' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.31 : 0.285;
      const baseBand = new THREE.Mesh(
        new THREE.TorusGeometry(isHijab ? 0.215 : 0.185, 0.022, 8, 24),
        m.minangSongketMat
      );
      baseBand.rotation.x = Math.PI / 2;
      baseBand.position.set(0, yOff - 0.02, 0);

      // Sweeping left & right curved horns resembling Rumah Gadang Gonjong
      [-1, 1].forEach((side) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.28, 8), m.minangSongketMat);
        horn.position.set(side * 0.18, yOff + 0.09, -0.01);
        horn.rotation.z = -side * 0.92;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 6), m.brightGoldMat);
        tip.position.set(side * 0.29, yOff + 0.175, -0.01);
        tip.rotation.z = -side * 0.85;
        g.add(horn, tip);
      });
      const centerCrest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.075, 0.065), m.goldMat);
      centerCrest.position.set(0, yOff + 0.03, 0.06);
      g.add(baseBand, centerCrest);
      break;
    }

    case 'baju_penghulu':
    case 'baju_kurung_basiba': {
      const isPenghulu = partId === 'baju_penghulu';
      const yOff = forDisplay ? 0.0 : 0.155;
      const fabric = isPenghulu ? m.blackVelvetMat : m.maroonVelvetMat;
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.168, 0.36, 18), fabric);
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      tunic.castShadow = true;

      const goldNeck = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 20), m.brightGoldMat);
      goldNeck.rotation.x = Math.PI / 2;
      goldNeck.position.set(0, yOff + 0.168, 0.012);

      const goldHem = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.014, 8, 24), m.brightGoldMat);
      goldHem.rotation.x = Math.PI / 2;
      goldHem.scale.set(1.16, 0.95, 1);
      goldHem.position.set(0, yOff - 0.162, 0.006);
      g.add(tunic, goldNeck, goldHem);
      break;
    }

    case 'salempang_minang': {
      const yOff = forDisplay ? 0.0 : 0.17;
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.37, 0.27), m.minangSongketMat);
      sash.position.set(-0.01, yOff, 0.014);
      sash.rotation.z = 0.56;
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.04), m.brightGoldMat);
      goldTrim.position.set(0.1, yOff - 0.15, 0.15);
      g.add(sash, goldTrim);
      break;
    }

    case 'songket_minang': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.055;
      const topR = isSkirtBase ? 0.152 : 0.138;
      const botR = isSkirtBase ? 0.194 : 0.172;
      const height = isSkirtBase ? 0.24 : 0.22;
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, botR, height, 22, 1, true),
        m.minangSongketMat
      );
      wrap.scale.set(1.12, 1.0, isSkirtBase ? 1.04 : 0.94);
      wrap.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.017, 8, 24), m.goldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.12, isSkirtBase ? 1.04 : 0.94, 1);
      belt.position.set(0, yOff + height * 0.46, 0.006);
      g.add(wrap, belt);
      break;
    }

    case 'keris_penghulu_tersarung': {
      // Respectful sheathed Keris tucked neatly in Cawek belt at front waist
      const kGroup = new THREE.Group();
      if (!forDisplay) {
        kGroup.position.set(0.05, 0.025, 0.155);
        kGroup.rotation.set(0.04, -0.1, 0.52);
      } else {
        kGroup.rotation.set(0, 0, 0.32);
      }
      const sheath = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.22, 0.024), m.sheathWoodMat);
      sheath.position.y = -0.03;
      const crossGuard = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.034, 0.03), m.brightGoldMat);
      crossGuard.position.y = 0.075;
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.075, 8), m.goldMat);
      hilt.position.set(0.012, 0.125, 0);
      hilt.rotation.z = -0.25;
      kGroup.add(sheath, crossGuard, hilt);
      g.add(kGroup);
      break;
    }

    // =========================================================================
    // STAGE 4 — MELAYU PALEMBANG (AESAN GEDE & SONGKET)
    // =========================================================================
    case 'tanjak_palembang': {
      // Iconic folded Palembang Tanjak Songket crown
      const yOff = forDisplay ? 0.0 : 0.305;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.196, 0.11, 20), m.palembangSongketMat);
      base.scale.set(1.06, 1.0, 1.12);
      base.position.set(0, yOff, -0.005);
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.19, 4), m.palembangSongketMat);
      peak.rotation.y = Math.PI / 4;
      peak.position.set(0.02, yOff + 0.12, 0.025);
      peak.rotation.z = -0.18;
      const goldPin = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), m.brightGoldMat);
      goldPin.position.set(0, yOff + 0.035, 0.205);
      g.add(base, peak, goldPin);
      break;
    }

    case 'mahkota_aesan_gede':
    case 'mahkota_aesan_gede_hijab': {
      // Radiant golden Palembang Aesan Gede crown (respectfully seated atop hijab when hijab variant!)
      const isHijab = partId === 'mahkota_aesan_gede_hijab' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.312 : 0.292;
      const r = isHijab ? 0.22 : 0.19;
      const diadem = new THREE.Mesh(
        new THREE.CylinderGeometry(r + 0.015, r, 0.075, 22, 1, true, -Math.PI * 0.65, Math.PI * 1.3),
        m.brightGoldMat
      );
      diadem.position.set(0, yOff, 0.01);
      // Tall shimmering golden floral spire crest
      for (let i = -2; i <= 2; i++) {
        const h = 0.18 - Math.abs(i) * 0.032;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.026, h, 5), m.brightGoldMat);
        spire.position.set(i * 0.068, yOff + 0.045 + h * 0.45, 0.11 - Math.abs(i) * 0.02);
        g.add(spire);
      }
      const rubyGem = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), m.crimsonBrightMat);
      rubyGem.position.set(0, yOff + 0.04, r + 0.015);
      g.add(diadem, rubyGem);
      break;
    }

    case 'baju_beludru_palembang': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 18), m.crimsonBrightMat);
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      tunic.castShadow = true;
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.31, 0.02), m.brightGoldMat);
      goldTrim.position.set(0, yOff, 0.155);
      const hem = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.015, 8, 22), m.brightGoldMat);
      hem.rotation.x = Math.PI / 2;
      hem.scale.set(1.16, 0.95, 1);
      hem.position.set(0, yOff - 0.16, 0.006);
      g.add(tunic, goldTrim, hem);
      break;
    }

    case 'teratai_emas_palembang': {
      // Circular golden lotus shoulder-collar ornament (Teratai Dada Palembang)
      const yOff = forDisplay ? 0.0 : 0.255;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.028, 8, 24), m.brightGoldMat);
      collar.rotation.x = Math.PI / 2;
      collar.scale.set(1.22, 0.96, 1);
      collar.position.set(0, yOff, 0.012);
      for (let i = -3; i <= 3; i++) {
        const ang = (i / 3.5) * 1.1;
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 5), m.goldMat);
        petal.rotation.x = Math.PI;
        petal.position.set(Math.sin(ang) * 0.15, yOff - 0.04, Math.cos(ang) * 0.14 + 0.015);
        g.add(petal);
      }
      g.add(collar);
      break;
    }

    case 'songket_palembang': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.055;
      const topR = isSkirtBase ? 0.152 : 0.138;
      const botR = isSkirtBase ? 0.194 : 0.172;
      const height = isSkirtBase ? 0.24 : 0.22;
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, botR, height, 22, 1, true),
        m.palembangSongketMat
      );
      wrap.scale.set(1.12, 1.0, isSkirtBase ? 1.04 : 0.94);
      wrap.position.set(0, yOff, 0.006);
      g.add(wrap);
      break;
    }

    case 'selempang_pending_palembang': {
      const yOff = forDisplay ? 0.0 : 0.055;
      const pendingBelt = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.022, 8, 24), m.brightGoldMat);
      pendingBelt.rotation.x = Math.PI / 2;
      pendingBelt.scale.set(1.14, 0.98, 1);
      pendingBelt.position.set(0, yOff, 0.008);
      const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.046, 0), m.brightGoldMat);
      clasp.scale.set(1.3, 0.85, 0.45);
      clasp.position.set(0, yOff, 0.168);
      g.add(pendingBelt, clasp);
      break;
    }

    // =========================================================================
    // STAGE 5A — BETAWI (SADARIAH & KEBAYA ENCIM)
    // =========================================================================
    case 'peci_betawi': {
      const yOff = forDisplay ? 0.0 : 0.318;
      const peci = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.196, 0.145, 22), m.blackVelvetMat);
      peci.scale.set(0.98, 1.0, 1.12);
      peci.position.set(0, yOff, -0.006);
      const topGold = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.012, 8, 22), m.goldMat);
      topGold.rotation.x = Math.PI / 2;
      topGold.scale.set(0.98, 1.12, 1);
      topGold.position.set(0, yOff - 0.062, -0.006);
      g.add(peci, topGold);
      break;
    }

    case 'baju_sadariah_betawi': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.166, 0.35, 20), m.whiteCottonMat);
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.102, 0.048, 16), m.whiteCottonMat);
      collar.position.set(0, yOff + 0.175, 0.008);
      // Folded Betawi batik cukin scarf draped around neck
      const cukin = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.025, 8, 20), m.batikBetawiMat);
      cukin.rotation.x = Math.PI / 2 + 0.25;
      cukin.position.set(0, yOff + 0.145, 0.04);
      const cukinDrop = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.23, 0.022), m.batikBetawiMat);
      cukinDrop.position.set(0.068, yOff + 0.02, 0.152);
      g.add(tunic, collar, cukin, cukinDrop);
      break;
    }

    case 'sarung_cukin_betawi':
    case 'kain_batik_betawi': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.batikBetawiMat);
      wrap.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      wrap.position.set(0, yOff, 0.006);
      const sash = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.goldMat);
      sash.rotation.x = Math.PI / 2;
      sash.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      sash.position.set(0, yOff + 0.142, 0.006);
      g.add(wrap, sash);
      break;
    }

    case 'hiasan_rambut_betawi':
    case 'hiasan_hijab_betawi': {
      const isHijab = partId === 'hiasan_hijab_betawi' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.305 : 0.288;
      const r = isHijab ? 0.226 : 0.196;
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.016, 8, 24, Math.PI * 1.1),
        m.brightGoldMat
      );
      band.rotation.x = Math.PI / 2 - 0.16;
      band.rotation.z = -Math.PI * 0.05;
      band.position.set(0, yOff, 0.01);
      [-0.1, 0, 0.1].forEach((bx) => {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), m.roseEncimMat);
        flower.position.set(bx, yOff + 0.032, r * 0.96);
        g.add(flower);
      });
      g.add(band);
      break;
    }

    case 'kebaya_encim_betawi': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.166, 0.35, 20), m.roseEncimMat);
      body.scale.set(1.15, 1.0, 0.95);
      body.position.set(0, yOff, 0.006);
      const embroideryTrim = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.32, 0.022), m.brightGoldMat);
      embroideryTrim.position.set(0, yOff, 0.152);
      const hem = new THREE.Mesh(new THREE.TorusGeometry(0.166, 0.014, 8, 22), m.brightGoldMat);
      hem.rotation.x = Math.PI / 2;
      hem.scale.set(1.15, 0.95, 1);
      hem.position.set(0, yOff - 0.162, 0.006);
      g.add(body, embroideryTrim, hem);
      break;
    }

    // =========================================================================
    // STAGE 5B — SUNDA (PANGSI & KEBAYA SUNDA)
    // =========================================================================
    case 'iket_sunda': {
      const yOff = forDisplay ? 0.0 : 0.295;
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.042, 10, 24), m.batikSundaMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.scale.set(1.04, 1.12, 1);
      wrap.position.set(0, yOff, -0.004);
      const knot = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.145, 6), m.batikSundaMat);
      knot.position.set(0, yOff + 0.092, 0.145);
      knot.rotation.x = 0.28;
      g.add(wrap, knot);
      break;
    }

    case 'baju_pangsi_sunda': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const pangsi = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.blackVelvetMat);
      pangsi.scale.set(1.16, 1.0, 0.95);
      pangsi.position.set(0, yOff, 0.006);
      const buttons = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.25, 0.022), m.goldMat);
      buttons.position.set(0, yOff + 0.02, 0.155);
      g.add(pangsi, buttons);
      break;
    }

    case 'sabuk_sarung_sunda':
    case 'kain_batik_sunda': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const kain = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.batikSundaMat);
      kain.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      kain.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.goldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.142, 0.006);
      g.add(kain, belt);
      break;
    }

    case 'hiasan_sanggul_sunda':
    case 'hiasan_hijab_sunda': {
      const isHijab = partId === 'hiasan_hijab_sunda' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.305 : 0.288;
      const r = isHijab ? 0.226 : 0.196;
      const jasmineBand = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.015, 8, 24, Math.PI * 1.1),
        m.whiteCottonMat
      );
      jasmineBand.rotation.x = Math.PI / 2 - 0.15;
      jasmineBand.rotation.z = -Math.PI * 0.05;
      jasmineBand.position.set(0, yOff, 0.01);
      [-0.095, 0, 0.095].forEach((jx) => {
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), m.whiteCottonMat);
        bud.position.set(jx, yOff + 0.026, r * 0.98);
        g.add(bud);
      });
      g.add(jasmineBand);
      break;
    }

    case 'kebaya_sunda': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.166, 0.35, 20), m.softMintKebayaMat);
      body.scale.set(1.15, 1.0, 0.95);
      body.position.set(0, yOff, 0.006);
      const broach = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), m.brightGoldMat);
      broach.position.set(0, yOff + 0.08, 0.156);
      g.add(body, broach);
      break;
    }

    // =========================================================================
    // STAGE 6 — JAWA (SURJAN, BLANGKON & KEBAYA BATIK)
    // =========================================================================
    case 'blangkon_jawa': {
      const yOff = forDisplay ? 0.0 : 0.302;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.198, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
        m.batikJawaMat
      );
      dome.scale.set(1.02, 0.92, 1.12);
      dome.position.set(0, yOff - 0.014, -0.006);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.024, 8, 24), m.batikJawaMat);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.02, 1.12, 1);
      rim.position.set(0, yOff - 0.016, -0.006);
      // Iconic Yogyakarta mondolan bun at back of Blangkon
      const mondolan = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), m.batikJawaMat);
      mondolan.position.set(0, yOff - 0.006, -0.215);
      g.add(dome, rim, mondolan);
      break;
    }

    case 'baju_surjan_jawa': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const surjan = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.lurikSurjanMat);
      surjan.scale.set(1.16, 1.0, 0.95);
      surjan.position.set(0, yOff, 0.006);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.104, 0.046, 16), m.lurikSurjanMat);
      collar.position.set(0, yOff + 0.178, 0.008);
      g.add(surjan, collar);
      break;
    }

    case 'jarik_batik_jawa': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const jarik = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.31, 22, 1, true), m.batikJawaMat);
      jarik.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      jarik.position.set(0, yOff, 0.006);
      const stagen = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.goldMat);
      stagen.rotation.x = Math.PI / 2;
      stagen.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      stagen.position.set(0, yOff + 0.146, 0.006);
      g.add(jarik, stagen);
      break;
    }

    case 'keris_jawa_tersarung': {
      const yOff = forDisplay ? 0.0 : 0.055;
      const sheath = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.25, 0.026), m.sheathWoodMat);
      sheath.rotation.z = 0.52;
      sheath.position.set(0.045, yOff, -0.172);
      const hilt = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), m.goldMat);
      hilt.position.set(-0.025, yOff + 0.115, -0.172);
      g.add(sheath, hilt);
      break;
    }

    case 'sanggul_melati_jawa':
    case 'hiasan_hijab_jawa': {
      const isHijab = partId === 'hiasan_hijab_jawa' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.305 : 0.288;
      const r = isHijab ? 0.226 : 0.196;
      const cunduk = new THREE.Mesh(new THREE.TorusGeometry(r, 0.015, 8, 24, Math.PI * 1.06), m.goldMat);
      cunduk.rotation.x = Math.PI / 2 - 0.18;
      cunduk.rotation.z = -Math.PI * 0.03;
      cunduk.position.set(0, yOff, 0.01);
      [-0.085, 0, 0.085].forEach((mx) => {
        const melati = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), m.whiteCottonMat);
        melati.position.set(mx, yOff + 0.032, r * 0.96);
        g.add(melati);
      });
      g.add(cunduk);
      break;
    }

    case 'kebaya_batik_jawa': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const kebaya = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.166, 0.35, 20), m.soganKebayaMat);
      kebaya.scale.set(1.15, 1.0, 0.95);
      kebaya.position.set(0, yOff, 0.006);
      const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), m.brightGoldMat);
      pin.position.set(0, yOff + 0.078, 0.156);
      g.add(kebaya, pin);
      break;
    }

    case 'selendang_batik_jawa': {
      const yOff = forDisplay ? 0.0 : 0.168;
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.028, 8, 24), m.batikJawaMat);
      sash.rotation.y = 0.25;
      sash.rotation.x = 0.55;
      sash.rotation.z = 0.62;
      sash.position.set(0, yOff + 0.01, 0.022);
      g.add(sash);
      break;
    }

    // =========================================================================
    // STAGE 7 — MADURA (PESA'AN & KEBAYA RANCONGAN)
    // =========================================================================
    case 'odheng_madura': {
      const yOff = forDisplay ? 0.0 : 0.295;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.044, 10, 24), m.batikMaduraMat);
      band.rotation.x = Math.PI / 2;
      band.scale.set(1.04, 1.12, 1);
      band.position.set(0, yOff, -0.004);
      const wingL = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.145, 4), m.batikMaduraMat);
      wingL.position.set(-0.125, yOff + 0.085, 0.095);
      wingL.rotation.z = 0.45;
      const wingR = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.145, 4), m.batikMaduraMat);
      wingR.position.set(0.125, yOff + 0.085, 0.095);
      wingR.rotation.z = -0.45;
      g.add(band, wingL, wingR);
      break;
    }

    case 'baju_pesaan_madura': {
      const yOff = forDisplay ? 0.0 : 0.155;
      // Red-white striped Sakera undershirt visible in front + loose black Pesa'an outer jacket!
      const innerStriped = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.162, 0.34, 20), m.stripedPesaanMat);
      innerStriped.scale.set(1.13, 1.0, 0.95);
      innerStriped.position.set(0, yOff, 0.01);
      const outerL = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.35, 0.28), m.blackVelvetMat);
      outerL.position.set(-0.128, yOff, 0.0);
      const outerR = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.35, 0.28), m.blackVelvetMat);
      outerR.position.set(0.128, yOff, 0.0);
      const outerBack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.09), m.blackVelvetMat);
      outerBack.position.set(0, yOff, -0.105);
      g.add(innerStriped, outerL, outerR, outerBack);
      break;
    }

    case 'sarung_gomboran_madura': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.158 : 0.15;
      const botR = isSkirtBase ? 0.202 : 0.188;
      const pantsWrap = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.blackVelvetMat);
      pantsWrap.scale.set(1.14, 1.0, isSkirtBase ? 1.04 : 0.96);
      pantsWrap.position.set(0, yOff, 0.006);
      const redSash = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.022, 8, 22), m.batikMaduraMat);
      redSash.rotation.x = Math.PI / 2;
      redSash.scale.set(1.14, isSkirtBase ? 1.04 : 0.96, 1);
      redSash.position.set(0, yOff + 0.142, 0.006);
      g.add(pantsWrap, redSash);
      break;
    }

    case 'hiasan_rambut_madura':
    case 'hiasan_hijab_madura': {
      const isHijab = partId === 'hiasan_hijab_madura' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.226 : 0.196;
      const crest = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.018, 8, 24, Math.PI * 1.1),
        m.brightGoldMat
      );
      crest.rotation.x = Math.PI / 2 - 0.18;
      crest.rotation.z = -Math.PI * 0.05;
      crest.position.set(0, yOff, 0.01);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), m.crimsonBrightMat);
      gem.position.set(0, yOff + 0.038, r * 1.02);
      g.add(crest, gem);
      break;
    }

    case 'kebaya_rancongan_madura': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const kebaya = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.166, 0.35, 20), m.crimsonBrightMat);
      kebaya.scale.set(1.15, 1.0, 0.95);
      kebaya.position.set(0, yOff, 0.006);
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.31, 0.022), m.brightGoldMat);
      goldTrim.position.set(0, yOff, 0.152);
      g.add(kebaya, goldTrim);
      break;
    }

    case 'kain_batik_madura': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const batik = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.batikMaduraMat);
      batik.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      batik.position.set(0, yOff, 0.006);
      const pending = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.brightGoldMat);
      pending.rotation.x = Math.PI / 2;
      pending.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      pending.position.set(0, yOff + 0.142, 0.006);
      g.add(batik, pending);
      break;
    }

    // =========================================================================
    // STAGE 8 — BALI (UDENG, KEBAYA BALI, KAMEN & SELENDANG)
    // =========================================================================
    case 'udeng_bali': {
      const yOff = forDisplay ? 0.0 : 0.295;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.042, 10, 24), m.whiteCottonMat);
      band.rotation.x = Math.PI / 2;
      band.scale.set(1.04, 1.12, 1);
      band.position.set(0, yOff, -0.004);
      // Iconic Balinese Udeng asymmetric peaked central knot
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.16, 4), m.whiteCottonMat);
      peak.position.set(0, yOff + 0.095, 0.135);
      peak.rotation.x = 0.2;
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.196, 0.012, 8, 24), m.goldMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.scale.set(1.04, 1.12, 1);
      goldTrim.position.set(0, yOff - 0.026, -0.004);
      g.add(band, peak, goldTrim);
      break;
    }

    case 'baju_safari_bali': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const safari = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.166, 0.35, 20), m.whiteCottonMat);
      safari.scale.set(1.16, 1.0, 0.95);
      safari.position.set(0, yOff, 0.006);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.104, 0.046, 16), m.whiteCottonMat);
      collar.position.set(0, yOff + 0.175, 0.008);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.052, 0.018), m.goldMat);
      pocket.position.set(0.072, yOff + 0.06, 0.15);
      g.add(safari, collar, pocket);
      break;
    }

    case 'kamen_saput_bali':
    case 'kamen_selendang_bali': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const kamen = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.kamenBaliMat);
      kamen.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      kamen.position.set(0, yOff, 0.006);
      // Iconic Balinese waist sash (Selendang / Saput waist wrap)
      const selendang = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.008, 0.024, 8, 24), m.brightGoldMat);
      selendang.rotation.x = Math.PI / 2;
      selendang.scale.set(1.14, isSkirtBase ? 1.05 : 0.97, 1);
      selendang.position.set(0, yOff + 0.14, 0.006);
      const tieDrop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.19, 0.024), m.brightGoldMat);
      tieDrop.position.set(0.118, yOff + 0.055, 0.155);
      g.add(kamen, selendang, tieDrop);
      break;
    }

    case 'hiasan_kepala_bali':
    case 'hiasan_hijab_bali': {
      const isHijab = partId === 'hiasan_hijab_bali' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.226 : 0.196;
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.015, 8, 24, Math.PI * 1.1),
        m.goldMat
      );
      band.rotation.x = Math.PI / 2 - 0.16;
      band.rotation.z = -Math.PI * 0.05;
      band.position.set(0, yOff, 0.01);
      // Frangipani (Kamboja) white-gold blossom tucked respectfully at side
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), m.whiteCottonMat);
      petal.position.set(r * 0.78, yOff + 0.022, r * 0.65);
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), m.brightGoldMat);
      center.position.set(r * 0.84, yOff + 0.024, r * 0.78);
      g.add(band, petal, center);
      break;
    }

    case 'kebaya_bali': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const kebaya = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.166, 0.35, 20), m.saffronKebayaMat);
      kebaya.scale.set(1.15, 1.0, 0.95);
      kebaya.position.set(0, yOff, 0.006);
      const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), m.brightGoldMat);
      brooch.position.set(0, yOff + 0.08, 0.155);
      g.add(kebaya, brooch);
      break;
    }

    // =========================================================================
    // STAGE 9 — SASAK LOMBOK (PEGON, LAMBUNG & SONGKET SASAK)
    // =========================================================================
    case 'sapuk_sasak': {
      const yOff = forDisplay ? 0.0 : 0.295;
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.042, 10, 24), m.songketSasakMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.scale.set(1.04, 1.12, 1);
      wrap.position.set(0, yOff, -0.004);
      const fold = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.105, 0.056), m.songketSasakMat);
      fold.position.set(0, yOff + 0.075, 0.145);
      fold.rotation.z = 0.12;
      g.add(wrap, fold);
      break;
    }

    case 'baju_pegon_sasak':
    case 'baju_lambung_sasak': {
      const isLambung = partId === 'baju_lambung_sasak';
      const yOff = forDisplay ? 0.0 : 0.155;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.blackVelvetMat);
      body.scale.set(1.16, 1.0, 0.95);
      body.position.set(0, yOff, 0.006);
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.014, 8, 22), m.brightGoldMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.scale.set(1.16, 0.95, 1);
      goldTrim.position.set(0, yOff - 0.162, 0.006);
      const neckTrim = new THREE.Mesh(
        new THREE.BoxGeometry(isLambung ? 0.086 : 0.042, 0.25, 0.022),
        isLambung ? m.songketSasakMat : m.brightGoldMat
      );
      neckTrim.position.set(0, yOff + 0.04, 0.154);
      g.add(body, goldTrim, neckTrim);
      break;
    }

    case 'kain_songket_sasak': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const songket = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.songketSasakMat);
      songket.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      songket.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.02, 8, 22), m.brightGoldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.142, 0.006);
      g.add(songket, belt);
      break;
    }

    case 'hiasan_kepala_sasak':
    case 'hiasan_hijab_sasak': {
      const isHijab = partId === 'hiasan_hijab_sasak' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.226 : 0.196;
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.016, 8, 24, Math.PI * 1.1),
        m.brightGoldMat
      );
      band.rotation.x = Math.PI / 2 - 0.16;
      band.rotation.z = -Math.PI * 0.05;
      band.position.set(0, yOff, 0.01);
      const blossom = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), m.emeraldSilkMat);
      blossom.position.set(0, yOff + 0.036, r * 1.02);
      g.add(band, blossom);
      break;
    }

    // =========================================================================
    // STAGE 10 — NTT (TOPI TI'I LANGGA ROTE & TENUN IKAT MANGGARAI/SUMBA/NTT)
    // =========================================================================
    case 'topi_tiilangga_rote':
    case 'hiasan_tiilangga_putri':
    case 'hiasan_hijab_ntt': {
      // Iconic Rote woven lontar-leaf Ti'i Langga hat with wide brim + tall forward curving horn!
      const isHijab = partId === 'hiasan_hijab_ntt' || bodyStyle === 'hijab';
      const isMini = partId === 'hiasan_tiilangga_putri' || isHijab;
      const yOff = forDisplay ? 0.0 : isHijab ? 0.305 : 0.275;
      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(isMini ? 0.245 : 0.295, isMini ? 0.26 : 0.31, 0.022, 24),
        m.lontarStrawMat
      );
      brim.position.set(0, yOff, 0);
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(isMini ? 0.135 : 0.172, isMini ? 0.165 : 0.196, 0.105, 20),
        m.lontarStrawMat
      );
      crown.position.set(0, yOff + 0.06, 0);
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(isMini ? 0.036 : 0.044, isMini ? 0.19 : 0.26, 8),
        m.lontarStrawMat
      );
      horn.position.set(0, yOff + (isMini ? 0.165 : 0.215), 0.075);
      horn.rotation.x = 0.24;
      const trim = new THREE.Mesh(
        new THREE.TorusGeometry(isMini ? 0.162 : 0.194, 0.014, 8, 24),
        m.tenunIkatNttMat
      );
      trim.rotation.x = Math.PI / 2;
      trim.position.set(0, yOff + 0.02, 0);
      g.add(brim, crown, horn, trim);
      break;
    }

    case 'kemeja_tenun_ntt':
    case 'baju_tenun_ntt': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const baseShirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.138, 0.166, 0.35, 20),
        partId === 'kemeja_tenun_ntt' ? m.whiteCottonMat : m.maroonVelvetMat
      );
      baseShirt.scale.set(1.16, 1.0, 0.95);
      baseShirt.position.set(0, yOff, 0.006);
      // Iconic NTT Tenun Ikat diagonal shoulder scarf
      const ikatSash = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.028, 8, 24), m.tenunIkatNttMat);
      ikatSash.rotation.y = 0.24;
      ikatSash.rotation.x = 0.56;
      ikatSash.rotation.z = -0.58;
      ikatSash.position.set(0, yOff + 0.015, 0.022);
      g.add(baseShirt, ikatSash);
      break;
    }

    case 'sarung_tenun_ntt': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const sarung = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.tenunIkatNttMat);
      sarung.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      sarung.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.lontarStrawMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.142, 0.006);
      g.add(sarung, belt);
      break;
    }

    // =========================================================================
    // STAGE 11 — DAYAK KALIMANTAN BARAT (KING BABA & KING BIBINGE)
    // =========================================================================
    case 'ikat_kepala_king_baba':
    case 'mahkota_king_bibinge':
    case 'mahkota_hijab_dayak': {
      const isHijab = partId === 'mahkota_hijab_dayak' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.224 : 0.194;
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(r + 0.008, r, 0.082, 24, 1, true),
        m.dayakKalbarMat
      );
      band.scale.set(1.04, 1.0, 1.1);
      band.position.set(0, yOff, 0.002);
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(r + 0.007, 0.012, 8, 24), m.brightGoldMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.scale.set(1.04, 1.1, 1);
      goldTrim.position.set(0, yOff + 0.038, 0.002);
      // Graceful traditional hornbill-inspired feather plumes (ornamental replica)
      [-0.065, 0, 0.065].forEach((fx, idx) => {
        const plume = new THREE.Mesh(
          new THREE.ConeGeometry(0.024, idx === 1 ? 0.24 : 0.19, 6),
          idx === 1 ? m.whiteCottonMat : m.crimsonBrightMat
        );
        plume.position.set(fx, yOff + 0.14, -0.025);
        plume.rotation.z = -fx * 2.4;
        g.add(plume);
      });
      g.add(band, goldTrim);
      break;
    }

    case 'rompi_king_baba':
    case 'baju_king_bibinge': {
      const yOff = forDisplay ? 0.0 : 0.155;
      // Modest long-sleeve student adaptation with Kapuo bark-brown base & Dayak beaded chest panel
      const tunic = new THREE.Mesh(
        new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20),
        partId === 'rompi_king_baba' ? m.kapuoBarkMat : m.dayakKalbarMat
      );
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      const beadBib = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.024), m.dayakKalbarMat);
      beadBib.position.set(0, yOff + 0.03, 0.156);
      const beadCollar = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.02, 8, 20), m.brightGoldMat);
      beadCollar.rotation.x = Math.PI / 2;
      beadCollar.position.set(0, yOff + 0.165, 0.01);
      g.add(tunic, beadBib, beadCollar);
      break;
    }

    case 'kain_lilit_king_baba':
    case 'rok_king_bibinge': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true),
        m.dayakKalbarMat
      );
      wrap.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      wrap.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.crimsonBrightMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.142, 0.006);
      g.add(wrap, belt);
      break;
    }

    // =========================================================================
    // STAGE 12 — BANJAR KALIMANTAN SELATAN (BAAMAR GALUNG PANCAR MATAHARI)
    // =========================================================================
    case 'laung_banjar': {
      const yOff = forDisplay ? 0.0 : 0.305;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.186, 0.198, 0.115, 22), m.banjarGoldMat);
      base.scale.set(1.04, 1.0, 1.12);
      base.position.set(0, yOff, -0.005);
      // Iconic pointed front peak of Banjar Laung
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.205, 4), m.brightGoldMat);
      crest.rotation.y = Math.PI / 4;
      crest.position.set(0, yOff + 0.115, 0.098);
      crest.rotation.x = 0.25;
      g.add(base, crest);
      break;
    }

    case 'mahkota_baamar_galung':
    case 'mahkota_hijab_banjar': {
      // Golden sunlit Amar Galung crown seated respectfully atop hijab when hijab variant!
      const isHijab = partId === 'mahkota_hijab_banjar' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.312 : 0.292;
      const r = isHijab ? 0.222 : 0.192;
      const crownRing = new THREE.Mesh(
        new THREE.CylinderGeometry(r + 0.014, r, 0.075, 24, 1, true, -Math.PI * 0.65, Math.PI * 1.3),
        m.brightGoldMat
      );
      crownRing.position.set(0, yOff, 0.01);
      for (let i = -2; i <= 2; i++) {
        const h = 0.18 - Math.abs(i) * 0.03;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.025, h, 5), m.brightGoldMat);
        ray.position.set(i * 0.068, yOff + 0.045 + h * 0.44, 0.12 - Math.abs(i) * 0.022);
        g.add(ray);
      }
      const emeraldGem = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), m.banjarEmeraldMat);
      emeraldGem.position.set(0, yOff + 0.04, r + 0.016);
      g.add(crownRing, emeraldGem);
      break;
    }

    case 'baju_baamar_putra':
    case 'baju_baamar_putri': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const tunic = new THREE.Mesh(
        new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20),
        partId === 'baju_baamar_putra' ? m.banjarEmeraldMat : m.banjarGoldMat
      );
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.02, 8, 22), m.brightGoldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.162, 0.01);
      const chestStrip = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.31, 0.022), m.brightGoldMat);
      chestStrip.position.set(0, yOff, 0.156);
      g.add(tunic, collar, chestStrip);
      break;
    }

    case 'kain_tapih_banjar': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const tapih = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.banjarGoldMat);
      tapih.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      tapih.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.brightGoldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.142, 0.006);
      g.add(tapih, belt);
      break;
    }

    // =========================================================================
    // STAGE 13 — DAYAK KENYAH KALIMANTAN TIMUR (TA'A & SAPEI SAPAQ)
    // =========================================================================
    case 'lavung_kenyah':
    case 'daa_manik_kenyah':
    case 'daa_hijab_kenyah': {
      const isHijab = partId === 'daa_hijab_kenyah' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.224 : 0.194;
      const headband = new THREE.Mesh(
        new THREE.CylinderGeometry(r + 0.009, r, 0.082, 24, 1, true),
        m.dayakKenyahMat
      );
      headband.scale.set(1.04, 1.0, 1.1);
      headband.position.set(0, yOff, 0.002);
      const beadTop = new THREE.Mesh(new THREE.TorusGeometry(r + 0.008, 0.012, 8, 24), m.brightGoldMat);
      beadTop.rotation.x = Math.PI / 2;
      beadTop.scale.set(1.04, 1.1, 1);
      beadTop.position.set(0, yOff + 0.038, 0.002);
      // Tall white-and-black traditional Kenyah replica plumes
      [-0.056, 0.056].forEach((fx) => {
        const feather = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.24, 6), m.whiteCottonMat);
        feather.position.set(fx, yOff + 0.145, -0.025);
        feather.rotation.z = -fx * 2.2;
        g.add(feather);
      });
      g.add(headband, beadTop);
      break;
    }

    case 'rompi_sapei_sapaq':
    case 'baju_taa_kenyah': {
      const yOff = forDisplay ? 0.0 : 0.155;
      // Black velvet Kenyah vest/tunic richly accented with yellow, red & white beadwork
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.dayakKenyahMat);
      body.scale.set(1.16, 1.0, 0.95);
      body.position.set(0, yOff, 0.006);
      const beadCollar = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.02, 8, 22), m.brightGoldMat);
      beadCollar.rotation.x = Math.PI / 2;
      beadCollar.position.set(0, yOff + 0.162, 0.01);
      const beadHem = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.014, 8, 22), m.brightGoldMat);
      beadHem.rotation.x = Math.PI / 2;
      beadHem.scale.set(1.16, 0.95, 1);
      beadHem.position.set(0, yOff - 0.162, 0.006);
      g.add(body, beadCollar, beadHem);
      break;
    }

    case 'kain_sapei_sapaq':
    case 'rok_taa_kenyah': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.dayakKenyahMat);
      skirt.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      skirt.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.brightGoldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.142, 0.006);
      g.add(skirt, belt);
      break;
    }

    // =========================================================================
    // STAGE 14 — BUGIS & MAKASSAR SULAWESI SELATAN (BAJU BODO & JAS TUTU')
    // =========================================================================
    case 'songkok_recca_bugis': {
      const yOff = forDisplay ? 0.0 : 0.315;
      // Woven palm-fiber Songkok Recca with iconic gleaming golden thread rim band
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.186, 0.196, 0.13, 22), m.blackVelvetMat);
      cap.scale.set(1.02, 1.0, 1.1);
      cap.position.set(0, yOff, -0.006);
      const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(0.198, 0.2, 0.048, 22), m.brightGoldMat);
      goldBand.scale.set(1.02, 1.0, 1.1);
      goldBand.position.set(0, yOff - 0.034, -0.006);
      g.add(cap, goldBand);
      break;
    }

    case 'bando_baju_bodo':
    case 'hiasan_hijab_bugis': {
      const isHijab = partId === 'hiasan_hijab_bugis' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.226 : 0.196;
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.017, 8, 24, Math.PI * 1.15),
        m.brightGoldMat
      );
      band.rotation.x = Math.PI / 2 - 0.15;
      band.rotation.z = -Math.PI * 0.075;
      band.position.set(0, yOff, 0.01);
      [-0.11, -0.038, 0.038, 0.11].forEach((ox) => {
        const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.025, 0), m.brightGoldMat);
        pin.position.set(ox, yOff + 0.052, r * 0.88);
        g.add(pin);
      });
      g.add(band);
      break;
    }

    case 'jas_tutu_bugis': {
      const yOff = forDisplay ? 0.0 : 0.155;
      // Modest high-collared Bugis-Makassar Jas Tutu' jacket with golden buttons & chain
      const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.168, 0.35, 20), m.blackVelvetMat);
      jacket.scale.set(1.16, 1.0, 0.96);
      jacket.position.set(0, yOff, 0.006);
      const standCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.106, 0.048, 18), m.goldMat);
      standCollar.position.set(0, yOff + 0.175, 0.008);
      for (let b = 0; b < 4; b++) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), m.brightGoldMat);
        btn.position.set(0, yOff + 0.11 - b * 0.068, 0.158);
        g.add(btn);
      }
      const pocketChain = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.009, 6, 14, Math.PI), m.brightGoldMat);
      pocketChain.rotation.z = Math.PI;
      pocketChain.position.set(0.07, yOff + 0.04, 0.155);
      g.add(jacket, standCollar, pocketChain);
      break;
    }

    case 'baju_bodo_bugis': {
      const yOff = forDisplay ? 0.0 : 0.155;
      // Modest bright crimson silk Baju Bodo tunic adapted with long sleeves & golden collar trim
      const blouse = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.172, 0.35, 20), m.crimsonBrightMat);
      blouse.scale.set(1.18, 1.0, 0.96);
      blouse.position.set(0, yOff, 0.006);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.02, 8, 22), m.brightGoldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.165, 0.01);
      const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 8, 22), m.brightGoldMat);
      waistBelt.rotation.x = Math.PI / 2;
      waistBelt.scale.set(1.16, 0.96, 1);
      waistBelt.position.set(0, yOff - 0.145, 0.006);
      g.add(blouse, collar, waistBelt);
      break;
    }

    case 'lipa_sabbe_bugis': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const sarong = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.31, 22, 1, true), m.lipaSabbeMat);
      sarong.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      sarong.position.set(0, yOff, 0.006);
      const goldRim = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.brightGoldMat);
      goldRim.rotation.x = Math.PI / 2;
      goldRim.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      goldRim.position.set(0, yOff + 0.146, 0.006);
      g.add(sarong, goldRim);
      break;
    }

    // =========================================================================
    // STAGE 15 — TORAJA SULAWESI SELATAN (BAJU POKKO & SEPPA TALLUNG BUKU)
    // =========================================================================
    case 'passapu_toraja': {
      const yOff = forDisplay ? 0.0 : 0.295;
      // Traditional Toraja folded woven Passapu headband
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.042, 10, 24), m.torajaPassuraMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.scale.set(1.04, 1.12, 1);
      wrap.position.set(0, yOff, -0.004);
      const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.16, 4), m.crimsonBrightMat);
      hornTip.position.set(0, yOff + 0.092, 0.145);
      hornTip.rotation.x = 0.25;
      g.add(wrap, hornTip);
      break;
    }

    case 'saqpi_toraja':
    case 'saqpi_hijab_toraja': {
      const isHijab = partId === 'saqpi_hijab_toraja' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.312 : 0.292;
      const r = isHijab ? 0.224 : 0.194;
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(r + 0.01, r, 0.07, 24, 1, true, -Math.PI * 0.65, Math.PI * 1.3),
        m.brightGoldMat
      );
      band.position.set(0, yOff, 0.01);
      [-0.1, 0, 0.1].forEach((ox, idx) => {
        const crest = new THREE.Mesh(
          new THREE.ConeGeometry(0.028, idx === 1 ? 0.115 : 0.088, 4),
          idx === 1 ? m.crimsonBrightMat : m.brightGoldMat
        );
        crest.position.set(ox, yOff + 0.072, r * 0.88);
        g.add(crest);
      });
      g.add(band);
      break;
    }

    case 'seppa_tallung_buku_atas': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.torajaPassuraMat);
      top.scale.set(1.16, 1.0, 0.95);
      top.position.set(0, yOff, 0.006);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.02, 8, 20), m.brightGoldMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.set(0, yOff + 0.162, 0.01);
      g.add(top, trim);
      break;
    }

    case 'baju_pokko_toraja': {
      const yOff = forDisplay ? 0.0 : 0.155;
      // Modest marigold-yellow Baju Pokko long-sleeve tunic
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.marigoldGoldMat);
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 8, 22), m.crimsonBrightMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.164, 0.01);
      g.add(tunic, collar);
      break;
    }

    case 'kandaure_toraja': {
      // Iconic Toraja Kandaure beaded shoulder-chest collar capelet (aligned to Stage 4 Teratai Dada shoulder height!)
      const yOff = forDisplay ? 0.0 : 0.245;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.205, 0.13, 24, 1, true), m.torajaPassuraMat);
      ring.scale.set(1.2, 1.0, 0.98);
      ring.position.set(0, yOff, 0.01);
      const beadRim = new THREE.Mesh(new THREE.TorusGeometry(0.204, 0.015, 8, 24), m.brightGoldMat);
      beadRim.rotation.x = Math.PI / 2;
      beadRim.scale.set(1.2, 0.98, 1);
      beadRim.position.set(0, yOff - 0.062, 0.01);
      g.add(ring, beadRim);
      break;
    }

    case 'seppa_tallung_buku_bawah':
    case 'kain_tenun_toraja': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.3, 22, 1, true), m.torajaPassuraMat);
      lower.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      lower.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.crimsonBrightMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.142, 0.006);
      g.add(lower, belt);
      break;
    }

    // =========================================================================
    // STAGE 16 — MINAHASA SULAWESI UTARA (BAJU KARAI, KEBAYA & KAIN BENTENAN)
    // =========================================================================
    case 'topi_porong_minahasa': {
      const yOff = forDisplay ? 0.0 : 0.312;
      // Traditional Minahasa woven Porong headpiece with crimson-gold trim
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.186, 0.196, 0.12, 22), m.blackVelvetMat);
      cap.scale.set(1.02, 1.0, 1.1);
      cap.position.set(0, yOff, -0.006);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.185, 5), m.crimsonBrightMat);
      crest.position.set(0, yOff + 0.118, 0.068);
      const goldRim = new THREE.Mesh(new THREE.TorusGeometry(0.196, 0.018, 8, 24), m.brightGoldMat);
      goldRim.rotation.x = Math.PI / 2;
      goldRim.scale.set(1.02, 1.1, 1);
      goldRim.position.set(0, yOff - 0.038, -0.006);
      g.add(cap, crest, goldRim);
      break;
    }

    case 'mahkota_manguni_minahasa':
    case 'mahkota_hijab_minahasa': {
      const isHijab = partId === 'mahkota_hijab_minahasa' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.312 : 0.292;
      const r = isHijab ? 0.224 : 0.194;
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(r + 0.012, r, 0.072, 24, 1, true, -Math.PI * 0.65, Math.PI * 1.3),
        m.brightGoldMat
      );
      crown.position.set(0, yOff, 0.01);
      [-0.09, 0.09].forEach((wx) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.064, 0.02), m.brightGoldMat);
        wing.position.set(wx, yOff + 0.058, r * 0.84);
        wing.rotation.z = wx > 0 ? -0.38 : 0.38;
        g.add(wing);
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), m.skyKebayaMat);
      gem.position.set(0, yOff + 0.044, r + 0.016);
      g.add(crown, gem);
      break;
    }

    case 'baju_karai_minahasa': {
      const yOff = forDisplay ? 0.0 : 0.155;
      // Modest dark-navy/black Baju Karai long-sleeve tunic with red-gold Bentenan sash trim
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.blackVelvetMat);
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.33, 0.022), m.crimsonBrightMat);
      sash.position.set(0, yOff, 0.156);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.018, 8, 20), m.brightGoldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.165, 0.01);
      g.add(tunic, sash, collar);
      break;
    }

    case 'kebaya_minahasa': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.166, 0.35, 20), m.whiteCottonMat);
      body.scale.set(1.15, 1.0, 0.95);
      body.position.set(0, yOff, 0.006);
      const laceTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.31, 0.022), m.skyKebayaMat);
      laceTrim.position.set(0, yOff, 0.152);
      const broach = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), m.brightGoldMat);
      broach.position.set(0, yOff + 0.08, 0.162);
      g.add(body, laceTrim, broach);
      break;
    }

    case 'kain_bentenan_minahasa': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const kain = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.31, 22, 1, true), m.minahasaBentenanMat);
      kain.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      kain.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.brightGoldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.146, 0.006);
      g.add(kain, belt);
      break;
    }

    // =========================================================================
    // STAGE 17 — MALUKU (BAJU CELE, KEBAYA PUTIH & KAIN SALELE)
    // =========================================================================
    case 'destar_maluku': {
      const yOff = forDisplay ? 0.0 : 0.295;
      const cap = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.042, 10, 24), m.maroonVelvetMat);
      cap.rotation.x = Math.PI / 2;
      cap.scale.set(1.04, 1.12, 1);
      cap.position.set(0, yOff, -0.004);
      const knot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.148, 5), m.brightGoldMat);
      knot.position.set(0, yOff + 0.088, 0.14);
      g.add(cap, knot);
      break;
    }

    case 'hiasan_kepala_maluku':
    case 'hiasan_hijab_maluku': {
      const isHijab = partId === 'hiasan_hijab_maluku' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.224 : 0.194;
      const comb = new THREE.Mesh(
        new THREE.CylinderGeometry(r + 0.01, r, 0.064, 24, 1, true, -Math.PI * 0.55, Math.PI * 1.1),
        m.brightGoldMat
      );
      comb.position.set(0, yOff, 0.01);
      [-0.085, 0, 0.085].forEach((ox) => {
        const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.025, 0), m.brightGoldMat);
        pin.position.set(ox, yOff + 0.056, r * 0.9);
        g.add(pin);
      });
      g.add(comb);
      break;
    }

    case 'baju_cele_maluku':
    case 'kebaya_putih_maluku': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20),
        partId === 'kebaya_putih_maluku' ? m.whiteCottonMat : m.malukuCeleMat
      );
      top.scale.set(1.16, 1.0, 0.95);
      top.position.set(0, yOff, 0.006);
      const sash = new THREE.Mesh(
        new THREE.BoxGeometry(0.072, 0.32, 0.022),
        partId === 'kebaya_putih_maluku' ? m.malukuCeleMat : m.whiteCottonMat
      );
      sash.position.set(0, yOff, 0.156);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.018, 8, 22), m.brightGoldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.165, 0.01);
      g.add(top, sash, collar);
      break;
    }

    case 'kain_salele_maluku': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const kain = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.31, 22, 1, true), m.malukuCeleMat);
      kain.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      kain.position.set(0, yOff, 0.006);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(topR + 0.006, 0.018, 8, 22), m.brightGoldMat);
      belt.rotation.x = Math.PI / 2;
      belt.scale.set(1.13, isSkirtBase ? 1.04 : 0.96, 1);
      belt.position.set(0, yOff + 0.146, 0.006);
      g.add(kain, belt);
      break;
    }

    // =========================================================================
    // STAGE 18 — RAJA AMPAT PAPUA BARAT DAYA
    // =========================================================================
    case 'mahkota_cenderawasih_raja_ampat':
    case 'mahkota_hijab_raja_ampat': {
      const isHijab = partId === 'mahkota_hijab_raja_ampat' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.224 : 0.194;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.008, r, 0.082, 24, 1, true), m.rajaAmpatMat);
      band.scale.set(1.04, 1.0, 1.1);
      band.position.set(0, yOff, 0.002);
      [-0.065, 0, 0.065].forEach((fx, idx) => {
        const plume = new THREE.Mesh(
          new THREE.ConeGeometry(0.026, idx === 1 ? 0.235 : 0.185, 6),
          idx === 1 ? m.brightGoldMat : m.whiteCottonMat
        );
        plume.position.set(fx, yOff + 0.14, -0.02);
        plume.rotation.z = -fx * 2.3;
        g.add(plume);
      });
      g.add(band);
      break;
    }

    case 'baju_tenun_rumbai_raja_ampat': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.rajaAmpatMat);
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.02, 8, 22), m.brightGoldMat);
      necklace.rotation.x = Math.PI / 2;
      necklace.position.set(0, yOff + 0.162, 0.012);
      g.add(tunic, necklace);
      break;
    }

    case 'rok_rumbai_raja_ampat': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.2 : 0.186;
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.31, 22, 1, true), m.rajaAmpatMat);
      wrap.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      wrap.position.set(0, yOff, 0.006);
      const fringe = new THREE.Mesh(new THREE.CylinderGeometry(botR - 0.012, botR + 0.01, 0.11, 22, 1, true), m.lontarStrawMat);
      fringe.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      fringe.position.set(0, yOff - 0.1, 0.006);
      g.add(wrap, fringe);
      break;
    }

    // =========================================================================
    // STAGE 19 — LEMBAH BALIEM PAPUA PEGUNUNGAN (BUSANA SOPAN & TAS NOKEN)
    // =========================================================================
    case 'hiasan_baliem_noken':
    case 'hiasan_hijab_baliem': {
      const isHijab = partId === 'hiasan_hijab_baliem' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.224 : 0.194;
      const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 24), m.baliemNokenMat);
      band.rotation.x = Math.PI / 2;
      band.scale.set(1.04, 1.1, 1);
      band.position.set(0, yOff, 0.002);
      const goldPin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), m.brightGoldMat);
      goldPin.position.set(0, yOff + 0.028, r * 1.1 + 0.014);
      g.add(band, goldPin);
      break;
    }

    case 'baju_tenun_baliem': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.baliemNokenMat);
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.02, 8, 22), m.lontarStrawMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.164, 0.01);
      g.add(tunic, collar);
      break;
    }

    case 'tas_noken_baliem': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.198 : 0.184;
      const lowerWrap = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.31, 22, 1, true), m.baliemNokenMat);
      lowerWrap.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      lowerWrap.position.set(0, yOff, 0.006);
      // Iconic UNESCO woven Noken bag slung gently on side
      const nokenBag = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.185, 0.105), m.lontarStrawMat);
      nokenBag.position.set(0.195, yOff + 0.115, 0.045);
      nokenBag.rotation.z = -0.18;
      const nokenStrap = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.013, 6, 18), m.lontarStrawMat);
      nokenStrap.rotation.y = Math.PI / 2;
      nokenStrap.position.set(0.08, yOff + 0.225, 0.025);
      g.add(lowerWrap, nokenBag, nokenStrap);
      break;
    }

    // =========================================================================
    // STAGE 20 — MERAUKE & ASMAT PAPUA SELATAN
    // =========================================================================
    case 'mahkota_asmat_marind':
    case 'mahkota_hijab_asmat_marind': {
      const isHijab = partId === 'mahkota_hijab_asmat_marind' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : isHijab ? 0.308 : 0.288;
      const r = isHijab ? 0.224 : 0.194;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.01, r, 0.082, 24, 1, true), m.asmatMarindMat);
      band.scale.set(1.04, 1.0, 1.1);
      band.position.set(0, yOff, 0.002);
      [-0.06, 0, 0.06].forEach((fx, idx) => {
        const plume = new THREE.Mesh(
          new THREE.ConeGeometry(0.024, idx === 1 ? 0.235 : 0.185, 6),
          idx === 1 ? m.crimsonBrightMat : m.whiteCottonMat
        );
        plume.position.set(fx, yOff + 0.14, -0.022);
        plume.rotation.z = -fx * 2.2;
        g.add(plume);
      });
      g.add(band);
      break;
    }

    case 'baju_ukir_asmat_marind': {
      const yOff = forDisplay ? 0.0 : 0.155;
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.168, 0.35, 20), m.asmatMarindMat);
      tunic.scale.set(1.16, 1.0, 0.95);
      tunic.position.set(0, yOff, 0.006);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.02, 8, 22), m.whiteCottonMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, yOff + 0.164, 0.01);
      g.add(tunic, collar);
      break;
    }

    case 'kain_rumbai_asmat_marind': {
      const isSkirtBase = bodyStyle === 'putri' || bodyStyle === 'hijab';
      const yOff = forDisplay ? 0.0 : -0.095;
      const topR = isSkirtBase ? 0.156 : 0.146;
      const botR = isSkirtBase ? 0.2 : 0.186;
      const kain = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.31, 22, 1, true), m.asmatMarindMat);
      kain.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      kain.position.set(0, yOff, 0.006);
      const rumbai = new THREE.Mesh(new THREE.CylinderGeometry(botR - 0.012, botR + 0.01, 0.11, 22, 1, true), m.lontarStrawMat);
      rumbai.scale.set(1.13, 1.0, isSkirtBase ? 1.04 : 0.96);
      rumbai.position.set(0, yOff - 0.1, 0.006);
      g.add(kain, rumbai);
      break;
    }
  }

  return g;
}

export interface AcehArmSleeveSet {
  upperL: THREE.Group;
  lowerL: THREE.Group;
  upperR: THREE.Group;
  lowerR: THREE.Group;
}

/**
 * Builds articulated long sleeves (with golden Acehnese kasab embroidered cuffs) that mount
 * directly onto the Blender GLB UpperArm.L/R and Forearm.L/R bones so sleeves completely cover
 * the underlying school uniform sleeves and flex naturally with every skeletal animation.
 *
 * Local bone convention across all 6 student GLBs: +Y points from shoulder -> elbow -> wrist.
 */
export function buildAcehSleeveMeshes3D(
  partId: AcehAttirePartId,
  bodyStyle: BodyStyle
): AcehArmSleeveSet | null {
  const isUpperGarment =
    partId === 'baju_meukasah' ||
    partId === 'baju_kurung_aceh' ||
    partId === 'baju_adat_batak' ||
    partId === 'baju_penghulu' ||
    partId === 'baju_kurung_basiba' ||
    partId === 'baju_beludru_palembang' ||
    partId === 'baju_sadariah_betawi' ||
    partId === 'kebaya_encim_betawi' ||
    partId === 'baju_pangsi_sunda' ||
    partId === 'kebaya_sunda' ||
    partId === 'baju_surjan_jawa' ||
    partId === 'kebaya_batik_jawa' ||
    partId === 'baju_pesaan_madura' ||
    partId === 'kebaya_rancongan_madura' ||
    partId === 'baju_safari_bali' ||
    partId === 'kebaya_bali' ||
    partId === 'baju_pegon_sasak' ||
    partId === 'baju_lambung_sasak' ||
    partId === 'kemeja_tenun_ntt' ||
    partId === 'baju_tenun_ntt' ||
    partId === 'rompi_king_baba' ||
    partId === 'baju_king_bibinge' ||
    partId === 'baju_baamar_putra' ||
    partId === 'baju_baamar_putri' ||
    partId === 'rompi_sapei_sapaq' ||
    partId === 'baju_taa_kenyah' ||
    partId === 'jas_tutu_bugis' ||
    partId === 'baju_bodo_bugis' ||
    partId === 'seppa_tallung_buku_atas' ||
    partId === 'baju_pokko_toraja' ||
    partId === 'baju_karai_minahasa' ||
    partId === 'kebaya_minahasa' ||
    partId === 'baju_cele_maluku' ||
    partId === 'kebaya_putih_maluku' ||
    partId === 'baju_tenun_rumbai_raja_ampat' ||
    partId === 'baju_tenun_baliem' ||
    partId === 'baju_ukir_asmat_marind';
  if (!isUpperGarment) {
    return null;
  }

  const m = createSharedMaterials();
  const sleeveFabricMat =
    partId === 'baju_meukasah' ||
    partId === 'baju_penghulu' ||
    partId === 'baju_pangsi_sunda' ||
    partId === 'baju_pesaan_madura' ||
    partId === 'baju_pegon_sasak' ||
    partId === 'baju_lambung_sasak' ||
    partId === 'rompi_sapei_sapaq' ||
    partId === 'baju_taa_kenyah' ||
    partId === 'jas_tutu_bugis' ||
    partId === 'baju_karai_minahasa'
      ? m.blackVelvetMat
      : partId === 'baju_cele_maluku'
      ? m.malukuCeleMat
      : partId === 'baju_tenun_rumbai_raja_ampat'
      ? m.rajaAmpatMat
      : partId === 'baju_tenun_baliem'
      ? m.baliemNokenMat
      : partId === 'baju_ukir_asmat_marind'
      ? m.asmatMarindMat
      : partId === 'baju_bodo_bugis'
      ? m.crimsonBrightMat
      : partId === 'seppa_tallung_buku_atas'
      ? m.torajaPassuraMat
      : partId === 'baju_pokko_toraja'
      ? m.marigoldGoldMat
      : partId === 'kebaya_minahasa' || partId === 'kebaya_putih_maluku'
      ? m.whiteCottonMat
      : partId === 'rompi_king_baba' || partId === 'baju_king_bibinge'
      ? m.kapuoBarkMat
      : partId === 'baju_baamar_putra'
      ? m.banjarEmeraldMat
      : partId === 'baju_baamar_putri'
      ? m.banjarGoldMat
      : partId === 'baju_sadariah_betawi' ||
        partId === 'baju_safari_bali' ||
        partId === 'kemeja_tenun_ntt'
      ? m.whiteCottonMat
      : partId === 'kebaya_bali'
      ? m.saffronKebayaMat
      : partId === 'baju_tenun_ntt'
      ? m.maroonVelvetMat
      : partId === 'kebaya_encim_betawi'
      ? m.roseEncimMat
      : partId === 'kebaya_sunda'
      ? m.softMintKebayaMat
      : partId === 'baju_surjan_jawa'
      ? m.lurikSurjanMat
      : partId === 'kebaya_batik_jawa'
      ? m.soganKebayaMat
      : partId === 'kebaya_rancongan_madura'
      ? m.crimsonBrightMat
      : partId === 'baju_adat_batak'
      ? bodyStyle === 'putra'
        ? m.blackVelvetMat
        : m.crimsonBrightMat
      : partId === 'baju_beludru_palembang'
      ? m.crimsonBrightMat
      : partId === 'baju_kurung_basiba'
      ? m.maroonVelvetMat
      : bodyStyle === 'hijab'
      ? m.emeraldSilkMat
      : m.maroonVelvetMat;

  const makeUpperSleeve = (name: string): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;

    // Rounded shoulder cap covering the white uniform shoulder seam cleanly
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 12), sleeveFabricMat);
    shoulderCap.position.set(0, 0.002, 0);
    shoulderCap.castShadow = true;

    // Tapered upper sleeve (+Y = elbow 0.066, -Y = shoulder 0.074; exceeds GLB maxR 0.0658)
    const upperTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.066, 0.074, 0.186, 16),
      sleeveFabricMat
    );
    upperTube.position.set(0, 0.072, 0);
    upperTube.castShadow = true;

    // Subtle golden Acehnese piping near the shoulder seam
    const shoulderPiping = new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.0055, 8, 18), m.goldMat);
    shoulderPiping.rotation.x = Math.PI / 2;
    shoulderPiping.position.set(0, 0.016, 0);

    // Elbow joint dome so sharp arm bends never expose a gap
    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), sleeveFabricMat);
    elbowCap.position.set(0, 0.156, 0);

    g.add(shoulderCap, upperTube, shoulderPiping, elbowCap);
    return g;
  };

  const makeLowerSleeve = (name: string): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;

    // Forearm sleeve (+Y = wrist 0.053, -Y = elbow 0.063; covers both short-sleeve skin & Alya/Nisa long uniform sleeves)
    const foreTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.053, 0.063, 0.146, 16),
      sleeveFabricMat
    );
    foreTube.position.set(0, 0.065, 0);
    foreTube.castShadow = true;

    // Golden Acehnese kasab embroidered wrist cuff
    const cuffBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0555, 0.057, 0.028, 16),
      m.goldMat
    );
    cuffBand.position.set(0, 0.123, 0);

    const cuffTrimTop = new THREE.Mesh(
      new THREE.TorusGeometry(0.0568, 0.0052, 8, 20),
      m.brightGoldMat
    );
    cuffTrimTop.rotation.x = Math.PI / 2;
    cuffTrimTop.position.set(0, 0.109, 0);

    const cuffTrimBot = new THREE.Mesh(
      new THREE.TorusGeometry(0.0555, 0.0052, 8, 20),
      m.brightGoldMat
    );
    cuffTrimBot.rotation.x = Math.PI / 2;
    cuffTrimBot.position.set(0, 0.136, 0);

    g.add(foreTube, cuffBand, cuffTrimTop, cuffTrimBot);

    // Four delicate embroidered gold diamond beads around the wrist cuff
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const bead = new THREE.Mesh(new THREE.OctahedronGeometry(0.0075, 0), m.brightGoldMat);
      bead.position.set(Math.cos(ang) * 0.057, 0.123, Math.sin(ang) * 0.057);
      g.add(bead);
    }

    return g;
  };

  return {
    upperL: makeUpperSleeve(`aceh_sleeve_upper_l_${partId}`),
    lowerL: makeLowerSleeve(`aceh_sleeve_lower_l_${partId}`),
    upperR: makeUpperSleeve(`aceh_sleeve_upper_r_${partId}`),
    lowerR: makeLowerSleeve(`aceh_sleeve_lower_r_${partId}`),
  };
}

