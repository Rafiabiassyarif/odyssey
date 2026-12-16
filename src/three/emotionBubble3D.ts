import * as THREE from 'three';
import type { EmotionBubbleKind } from '../data/socialEmotions';

export interface EmotionBubble3D {
  sprite: THREE.Sprite;
  show: (kind: EmotionBubbleKind, label: string, durationSec?: number) => void;
  hide: () => void;
  update: (delta: number, elapsed: number, baseY: number) => void;
  dispose: () => void;
}

const BUBBLE_STYLES: Record<
  EmotionBubbleKind,
  { symbol: string; bg: string; border: string; text: string; symbolColor: string }
> = {
  warm: { symbol: '♥', bg: 'rgba(136, 19, 55, 0.92)', border: '#fb7185', text: '#ffe4e6', symbolColor: '#fda4af' },
  happy: { symbol: '☺', bg: 'rgba(6, 78, 59, 0.92)', border: '#34d399', text: '#d1fae5', symbolColor: '#6ee7b7' },
  excited: { symbol: '★', bg: 'rgba(120, 53, 15, 0.94)', border: '#facc15', text: '#fef3c7', symbolColor: '#fde047' },
  proud: { symbol: '♪', bg: 'rgba(30, 58, 138, 0.92)', border: '#38bdf8', text: '#e0f2fe', symbolColor: '#7dd3fc' },
  worried: { symbol: '…', bg: 'rgba(30, 41, 59, 0.92)', border: '#94a3b8', text: '#e2e8f0', symbolColor: '#cbd5e1' },
  surprised: { symbol: '!', bg: 'rgba(113, 63, 18, 0.94)', border: '#fbbf24', text: '#fef9c3', symbolColor: '#fde047' },
  talking: { symbol: '«»', bg: 'rgba(12, 74, 110, 0.92)', border: '#38bdf8', text: '#f0f9ff', symbolColor: '#7dd3fc' },
  angry: { symbol: '⚡', bg: 'rgba(127, 29, 29, 0.94)', border: '#f87171', text: '#fee2e2', symbolColor: '#fca5a5' },
  fierce: { symbol: '🔥', bg: 'rgba(154, 52, 18, 0.94)', border: '#fb923c', text: '#ffedd5', symbolColor: '#fdba74' },
  intimidated: { symbol: '💦', bg: 'rgba(30, 58, 138, 0.92)', border: '#60a5fa', text: '#dbeafe', symbolColor: '#93c5fd' },
  doubtful: { symbol: '?', bg: 'rgba(76, 29, 149, 0.92)', border: '#c084fc', text: '#f3e8ff', symbolColor: '#d8b4fe' },
};

function splitBubbleTextIntoTwoLines(text: string): [string, string] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text.trim(), ''];

  let bestIdx = 1;
  let bestScore = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(' ');
    const l2 = words.slice(i).join(' ');
    const score = Math.max(l1.length, l2.length) * 2 + Math.abs(l1.length - l2.length);
    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
}

function drawBubbleCanvas(canvas: HTMLCanvasElement, kind: EmotionBubbleKind, label: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const style = BUBBLE_STYLES[kind];
  const padX = 24;
  const boxH = 118;
  const boxY = 12;
  const boxW = w - padX * 2;
  const r = 20;

  // Rounded speech bubble rectangle
  ctx.beginPath();
  ctx.moveTo(padX + r, boxY);
  ctx.lineTo(padX + boxW - r, boxY);
  ctx.quadraticCurveTo(padX + boxW, boxY, padX + boxW, boxY + r);
  ctx.lineTo(padX + boxW, boxY + boxH - r);
  ctx.quadraticCurveTo(padX + boxW, boxY + boxH, padX + boxW - r, boxY + boxH);
  // Speech pointer tail
  ctx.lineTo(w / 2 + 18, boxY + boxH);
  ctx.lineTo(w / 2, boxY + boxH + 26);
  ctx.lineTo(w / 2 - 18, boxY + boxH);
  ctx.lineTo(padX + r, boxY + boxH);
  ctx.quadraticCurveTo(padX, boxY + boxH, padX, boxY + boxH - r);
  ctx.lineTo(padX, boxY + r);
  ctx.quadraticCurveTo(padX, boxY, padX + r, boxY);
  ctx.closePath();

  ctx.fillStyle = style.bg;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = style.border;
  ctx.stroke();

  // Emotion emblem + auto-fitted 1 or 2 lines of Indonesian cue text (never clipped)
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillStyle = style.symbolColor;
  ctx.textAlign = 'left';
  ctx.fillText(style.symbol, padX + 26, boxY + boxH / 2 + 1);

  const textX = padX + 90;
  const maxTextW = padX + boxW - 24 - textX;
  const cleanLabel = label.trim();
  ctx.fillStyle = style.text;

  // Try single line first (32px -> 22px)
  let fittedSingleSize = 0;
  for (let size = 32; size >= 22; size -= 2) {
    ctx.font = `700 ${size}px "Exo 2", sans-serif`;
    if (ctx.measureText(cleanLabel).width <= maxTextW) {
      fittedSingleSize = size;
      break;
    }
  }

  if (fittedSingleSize > 0) {
    ctx.font = `700 ${fittedSingleSize}px "Exo 2", sans-serif`;
    ctx.fillText(cleanLabel, textX, boxY + boxH / 2 + 1);
    return;
  }

  // Otherwise split cleanly into 2 balanced lines and shrink until both fit
  const [line1, line2] = splitBubbleTextIntoTwoLines(cleanLabel);
  if (!line2) {
    let size = 22;
    while (size > 15) {
      ctx.font = `700 ${size}px "Exo 2", sans-serif`;
      if (ctx.measureText(line1).width <= maxTextW) break;
      size -= 1;
    }
    ctx.font = `700 ${size}px "Exo 2", sans-serif`;
    ctx.fillText(line1, textX, boxY + boxH / 2 + 1, maxTextW);
    return;
  }

  let twoLineSize = 27;
  while (twoLineSize > 16) {
    ctx.font = `700 ${twoLineSize}px "Exo 2", sans-serif`;
    if (
      ctx.measureText(line1).width <= maxTextW &&
      ctx.measureText(line2).width <= maxTextW
    ) {
      break;
    }
    twoLineSize -= 1;
  }
  ctx.font = `700 ${twoLineSize}px "Exo 2", sans-serif`;
  const lineGap = Math.round(twoLineSize * 1.24);
  const centerY = boxY + boxH / 2 + 1;
  ctx.fillText(line1, textX, centerY - lineGap * 0.5, maxTextW);
  ctx.fillText(line2, textX, centerY + lineGap * 0.5, maxTextW);
}

/**
 * Creates a reusable 3D billboard emotional speech bubble that floats above 3D characters,
 * friends, mentors, roaming enemies, or bosses with smooth spring pop-in animation.
 */
export function createEmotionBubble3D(scale = 2.6): EmotionBubble3D {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 172;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    depthTest: true,
  });

  const sprite = new THREE.Sprite(material);
  sprite.visible = false;
  sprite.renderOrder = 20;

  let remaining = 0;
  let persistent = false;
  let popScale = 0.01;
  const aspect = canvas.width / canvas.height;

  const show = (kind: EmotionBubbleKind, label: string, durationSec = 4.2) => {
    drawBubbleCanvas(canvas, kind, label);
    texture.needsUpdate = true;
    sprite.visible = true;
    persistent = durationSec <= 0;
    remaining = durationSec;
    popScale = 0.25;
  };

  const hide = () => {
    sprite.visible = false;
    remaining = 0;
    persistent = false;
  };

  const update = (delta: number, elapsed: number, baseY: number) => {
    if (!sprite.visible) return;
    if (!persistent) {
      remaining -= delta;
      if (remaining <= 0) {
        sprite.visible = false;
        return;
      }
    }
    popScale = THREE.MathUtils.damp(popScale, 1, 10, delta);
    const fadeOut = !persistent && remaining < 0.45 ? Math.max(0, remaining / 0.45) : 1;
    material.opacity = fadeOut;
    sprite.scale.set(scale * aspect * 0.37 * popScale, scale * 0.37 * popScale, 1);
    sprite.position.y = baseY + Math.sin(elapsed * 3.8) * 0.09;
  };

  const dispose = () => {
    sprite.removeFromParent();
    texture.dispose();
    material.dispose();
  };

  return { sprite, show, hide, update, dispose };
}
