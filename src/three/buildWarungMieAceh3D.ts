import * as THREE from 'three';
import type { TraditionalDishId } from '../types/game';
import { getCulinaryDishById, type AcehIngredientId } from '../data/culinaryBook';

export type ChefGesture = 'diam' | 'melambai' | 'menjelaskan' | 'mengaduk' | 'tertawa' | 'memberi_salam';

export interface WarungUpdateParams {
  elapsed: number;
  dt: number;
  /** 0 = belum memasak, 1..4 = tahapan memasak hidangan khas */
  cookStage: number;
  /** Active ingredient currently tapped/inspected (smoothly enlarges to 1.56x!) */
  enlargedIngredientId: AcehIngredientId | null;
  /** Ingredients featured in the current step (soft golden guide ring) */
  featuredIngredients: AcehIngredientId[];
  /** Momentary stir/grind action animation timer (seconds remaining) */
  actionPulseTimer: number;
  /** Whether the finished dish plate is served & tasting steam/flavor sparkles are active */
  tastingActive: boolean;
  /** Whether the chef is actively speaking (syncs jaw/mouth) */
  chefSpeaking: boolean;
  chefGesture: ChefGesture;
  /** Optional local yaw (radians) so chef faces ~45° toward player with face clearly visible to camera */
  chefTargetYaw?: number;
}

export interface WarungMieAceh3DController {
  group: THREE.Group;
  /** Raycastable 3D ingredient meshes & hitboxes tagged userData.ingredientId */
  ingredientPickRoots: THREE.Object3D[];
  /** Raycastable 3D wok & cobek hitbox tagged userData.warungAction = 'cook_step' */
  cookActionPickRoots: THREE.Object3D[];
  /** World position of the chef's head (for floating 3D emotion bubble) */
  chefGroup: THREE.Group;
  update: (params: WarungUpdateParams) => void;
}

/** Local position & rotation of the regional culinary stall relative to the traditional house group */
export const WARUNG_LOCAL_POS = new THREE.Vector3(-7.4, 0, 2.0);
export const WARUNG_LOCAL_ROT_Y = 0.28;

const _targetColor = new THREE.Color();

function splitIntoTwoBalancedLines(text: string): [string, string] | null {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return null;
  let bestIdx = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const left = words.slice(0, i).join(' ');
    const right = words.slice(i).join(' ');
    const diff = Math.abs(left.length - right.length);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
}

function drawFittedSignLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  maxWidth: number,
  baseFontPx: number,
  minSingleLinePx: number,
  minTwoLinePx: number,
  allowTwoLines: boolean
): void {
  const clean = text.trim();
  if (!clean) return;

  // 1. Try single line shrinking smoothly down to minSingleLinePx
  let fontPx = baseFontPx;
  ctx.font = `bold ${fontPx}px sans-serif`;
  while (ctx.measureText(clean).width > maxWidth && fontPx > minSingleLinePx) {
    fontPx -= 2;
    ctx.font = `bold ${fontPx}px sans-serif`;
  }
  if (ctx.measureText(clean).width <= maxWidth) {
    ctx.fillText(clean, centerX, centerY);
    return;
  }

  // 2. Wrap into 2 balanced lines if allowed and shrink until both lines fit cleanly
  if (allowTwoLines) {
    const pair = splitIntoTwoBalancedLines(clean);
    if (pair) {
      let twoPx = Math.min(baseFontPx - 8, 56);
      ctx.font = `bold ${twoPx}px sans-serif`;
      while (
        Math.max(ctx.measureText(pair[0]).width, ctx.measureText(pair[1]).width) > maxWidth &&
        twoPx > minTwoLinePx
      ) {
        twoPx -= 2;
        ctx.font = `bold ${twoPx}px sans-serif`;
      }
      const lineGap = twoPx * 1.12;
      ctx.fillText(pair[0], centerX, centerY - lineGap * 0.48);
      ctx.fillText(pair[1], centerX, centerY + lineGap * 0.52);
      return;
    }
  }

  // 3. Final safety shrink on single line
  while (ctx.measureText(clean).width > maxWidth && fontPx > minTwoLinePx) {
    fontPx -= 2;
    ctx.font = `bold ${fontPx}px sans-serif`;
  }
  ctx.fillText(clean, centerX, centerY, maxWidth);
}

function createWarungSignTexture(dishId: TraditionalDishId): THREE.CanvasTexture {
  const dish = getCulinaryDishById(dishId);
  const title = (dish?.warungName ?? 'WARUNG MIE ACEH').toUpperCase();
  const sub = `${(dish?.chefName ?? 'BANG TEUKU HASBI').toUpperCase()} · ${(dish?.greetingPhrase ?? 'PEUE HABA?').toUpperCase()}`;

  const bgHex =
    dishId === 'arsik_ikan_mas'
      ? '#451a03'
      : dishId === 'rendang_minang'
      ? '#3f1212'
      : dishId === 'pempek_palembang'
      ? '#6b0f1a'
      : dishId === 'kerak_telor'
      ? '#7c2d12'
      : dishId === 'nasi_timbel'
      ? '#14532d'
      : dishId === 'gudeg_jogja'
      ? '#5c2d16'
      : dishId === 'rawon_jatim'
      ? '#1c1917'
      : dishId === 'sate_lilit'
      ? '#7c2d12'
      : dishId === 'plecing_kangkung'
      ? '#14532d'
      : dishId === 'jagung_bose'
      ? '#78350f'
      : dishId === 'bubur_pedas'
      ? '#14532d'
      : dishId === 'soto_banjar'
      ? '#854d0e'
      : dishId === 'nasi_bekepor'
      ? '#451a03'
      : dishId === 'coto_makassar'
      ? '#7c2d12'
      : dishId === 'papiong_toraja'
      ? '#14532d'
      : dishId === 'tinutuan_manado'
      ? '#b45309'
      : dishId === 'papeda_ikan_kuah_kuning'
      ? '#854d0e'
      : dishId === 'ikan_bakar_sagu_raja_ampat'
      ? '#0c4a6e'
      : dishId === 'bakar_batu_ubi'
      ? '#3f2e18'
      : dishId === 'sagu_lempeng_papua'
      ? '#7c2d12'
      : '#5c1414';

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 14;
  ctx.strokeRect(16, 16, 992, 224);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#fef08a';
  drawFittedSignLines(ctx, title, 512, 98, 920, 74, 48, 30, true);

  ctx.fillStyle = '#fed7aa';
  drawFittedSignLines(ctx, sub, 512, 198, 920, 38, 22, 18, false);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface ChefRigParts {
  root: THREE.Group;
  headPivot: THREE.Group;
  mouth: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  spatula: THREE.Group;
}

/**
 * Distinct 3D regional chef rig supporting male & female chefs across Stages 1–7.
 */
function buildAcehChef3D(dishId: TraditionalDishId = 'mie_aceh'): ChefRigParts {
  const isFemaleChef =
    dishId === 'arsik_ikan_mas' ||
    dishId === 'pempek_palembang' ||
    dishId === 'gudeg_jogja' ||
    dishId === 'plecing_kangkung' ||
    dishId === 'jagung_bose' ||
    dishId === 'bubur_pedas' ||
    dishId === 'soto_banjar' ||
    dishId === 'nasi_bekepor' ||
    dishId === 'coto_makassar' ||
    dishId === 'papiong_toraja' ||
    dishId === 'tinutuan_manado' ||
    dishId === 'papeda_ikan_kuah_kuning' ||
    dishId === 'bakar_batu_ubi';
  const root = new THREE.Group();
  root.name = `chef_${dishId}`;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a176, roughness: 0.62 });
  const shirtHex =
    dishId === 'arsik_ikan_mas'
      ? 0xfef3c7
      : dishId === 'rendang_minang'
      ? 0x1e1b24
      : dishId === 'pempek_palembang'
      ? 0xfde68a
      : dishId === 'kerak_telor'
      ? 0xf8fafc
      : dishId === 'nasi_timbel'
      ? 0x1e293b
      : dishId === 'gudeg_jogja'
      ? 0x92400e
      : dishId === 'rawon_jatim'
      ? 0x18181b
      : dishId === 'sate_lilit'
      ? 0xf8fafc
      : dishId === 'plecing_kangkung'
      ? 0x065f46
      : dishId === 'jagung_bose'
      ? 0x9a3412
      : dishId === 'bubur_pedas'
      ? 0x065f46
      : dishId === 'soto_banjar'
      ? 0xfde047
      : dishId === 'nasi_bekepor'
      ? 0x7c2d12
      : dishId === 'coto_makassar'
      ? 0xbe123c
      : dishId === 'papiong_toraja'
      ? 0xeab308
      : dishId === 'tinutuan_manado'
      ? 0xf8fafc
      : dishId === 'papeda_ikan_kuah_kuning'
      ? 0xdc2626
      : dishId === 'ikan_bakar_sagu_raja_ampat'
      ? 0x0284c7
      : dishId === 'bakar_batu_ubi'
      ? 0x92400e
      : dishId === 'sagu_lempeng_papua'
      ? 0x27272a
      : 0xe7dec8;
  const apronHex =
    dishId === 'arsik_ikan_mas'
      ? 0x991b1b
      : dishId === 'rendang_minang'
      ? 0x78350f
      : dishId === 'pempek_palembang'
      ? 0x881337
      : dishId === 'kerak_telor'
      ? 0xbe123c
      : dishId === 'nasi_timbel'
      ? 0x15803d
      : dishId === 'gudeg_jogja'
      ? 0x5c2d16
      : dishId === 'rawon_jatim'
      ? 0xb91c1c
      : dishId === 'sate_lilit'
      ? 0xd97706
      : dishId === 'plecing_kangkung'
      ? 0x15803d
      : dishId === 'jagung_bose'
      ? 0xb45309
      : dishId === 'bubur_pedas'
      ? 0x991b1b
      : dishId === 'soto_banjar'
      ? 0x15803d
      : dishId === 'nasi_bekepor'
      ? 0xd97706
      : dishId === 'coto_makassar'
      ? 0x065f46
      : dishId === 'papiong_toraja'
      ? 0x991b1b
      : dishId === 'tinutuan_manado'
      ? 0x1e3a8a
      : dishId === 'papeda_ikan_kuah_kuning'
      ? 0xf59e0b
      : dishId === 'ikan_bakar_sagu_raja_ampat'
      ? 0x0f766e
      : dishId === 'bakar_batu_ubi'
      ? 0x15803d
      : dishId === 'sagu_lempeng_papua'
      ? 0xb91c1c
      : 0x7f1d1d;

  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.72 });
  const apronMat = new THREE.MeshStandardMaterial({ color: apronHex, roughness: 0.64 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
  const peciMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
  const towelMat = new THREE.MeshStandardMaterial({
    color:
      dishId === 'arsik_ikan_mas' || dishId === 'papiong_toraja' || dishId === 'sagu_lempeng_papua'
        ? 0xb91c1c
        : dishId === 'pempek_palembang' || dishId === 'coto_makassar' || dishId === 'papeda_ikan_kuah_kuning'
        ? 0xd97706
        : dishId === 'tinutuan_manado' || dishId === 'ikan_bakar_sagu_raja_ampat'
        ? 0x0284c7
        : 0xf8fafc,
    roughness: 0.82,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.68 });

  // Legs
  [-0.12, 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.68, 10), pantsMat);
    leg.position.set(lx, 0.34, 0);
    leg.castShadow = true;
    root.add(leg);
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.62, 14), shirtMat);
  torso.position.y = 0.96;
  torso.castShadow = true;
  root.add(torso);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.06), apronMat);
  apron.position.set(0, 0.86, 0.21);
  const apronTrim = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.045, 0.07), goldMat);
  apronTrim.position.set(0, 0.62, 0.215);
  const apronPocket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.03), goldMat);
  apronPocket.position.set(0, 0.78, 0.24);
  root.add(apron, apronTrim, apronPocket);

  // Folded kitchen towel / regional ulos-songket accent over left shoulder
  const towel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.34), towelMat);
  towel.position.set(-0.21, 1.26, 0.02);
  towel.rotation.z = 0.12;
  root.add(towel);

  // Head & expressive face
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.34, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
  head.position.y = 0.17;
  head.castShadow = true;
  headPivot.add(head);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  [-0.072, 0.072].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
    eye.position.set(ex, 0.19, 0.185);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.016, 0.015), hairMat);
    brow.position.set(ex, 0.24, 0.186);
    headPivot.add(eye, brow);
  });

  if (!isFemaleChef) {
    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.024, 0.025), hairMat);
    mustache.position.set(0, 0.122, 0.198);
    headPivot.add(mustache);
  }
  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.072, 0.024, 0.02),
    new THREE.MeshBasicMaterial({ color: 0x7f1d1d })
  );
  mouth.position.set(0, 0.092, 0.195);
  headPivot.add(mouth);

  if (isFemaleChef) {
    // Neat dark hair cap & bun (sanggul) with regional headband (Sortali / Palembang scarf)
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.216, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.position.set(0, 0.19, -0.015);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), hairMat);
    bun.position.set(0, 0.18, -0.22);
    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.212, 0.02, 8, 22), goldMat);
    headband.rotation.x = Math.PI / 2;
    headband.position.set(0, 0.26, -0.005);
    headPivot.add(hairCap, bun, headband);
  } else {
    const peci = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.21, 0.16, 18), peciMat);
    peci.position.set(0, 0.34, -0.01);
    peci.castShadow = true;
    const peciTrim = new THREE.Mesh(new THREE.TorusGeometry(0.208, 0.014, 8, 22), goldMat);
    peciTrim.rotation.x = Math.PI / 2;
    peciTrim.position.set(0, 0.27, -0.01);
    headPivot.add(peci, peciTrim);
  }

  root.add(headPivot);

  // Arms
  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.28, 1.2, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.24, 10), shirtMat);
    sleeve.position.y = -0.11;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.26, 10), skinMat);
    forearm.position.y = -0.34;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), skinMat);
    hand.position.y = -0.48;
    pivot.add(sleeve, forearm, hand);
    root.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Wooden wok spatula (sodet) in right hand
  const spatula = new THREE.Group();
  spatula.position.set(0, -0.48, 0.04);
  spatula.rotation.x = Math.PI / 2;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.42, 8), woodMat);
  handle.position.y = 0.18;
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.12, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.72 })
  );
  blade.position.y = 0.42;
  spatula.add(handle, blade);
  rightArm.add(spatula);

  return { root, headPivot, mouth, leftArm, rightArm, spatula };
}

interface IngredientRuntime {
  id: AcehIngredientId;
  holder: THREE.Group;
  restPos: THREE.Vector3;
  ringMat: THREE.MeshBasicMaterial;
  ringMesh: THREE.Mesh;
}

function buildIngredientProp3D(id: AcehIngredientId): THREE.Group {
  const g = new THREE.Group();
  const bowlWood = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.72 });
  const bowlWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 });

  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.12, 0.09, 14),
    id === 'daging_sapi' || id === 'pelengkap_aceh' ? bowlWhite : bowlWood
  );
  bowl.position.y = 0.045;
  bowl.castShadow = true;
  g.add(bowl);

  if (
    id === 'bumbu_rempah' ||
    id === 'cabai_bawang_minang' ||
    id === 'lengkuas_rempah' ||
    id === 'ebi_sangrai' ||
    id === 'sambal_terasi_sunda' ||
    id === 'bawang_rempah_rawon' ||
    id === 'base_genep_bali' ||
    id === 'tomat_cabai_lombok' ||
    id === 'bumbu_kelapa_kalbar' ||
    id === 'rempah_kayu_manis_banjar' ||
    id === 'sambal_raja_kutai' ||
    id === 'bumbu_rempah_coto' ||
    id === 'kunyit_jahe_maluku' ||
    id === 'kunyit_jeruk_raja_ampat' ||
    id === 'bawang_tomat_raja_ampat'
  ) {
    const chiliMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 });
    const turmericMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.58 });
    const spiceMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 });
    const paste = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 12, 8),
      new THREE.MeshStandardMaterial({
        color:
          id === 'lengkuas_rempah' ||
          id === 'ebi_sangrai' ||
          id === 'bumbu_kelapa_kalbar' ||
          id === 'rempah_kayu_manis_banjar' ||
          id === 'bumbu_rempah_coto'
            ? 0xb45309
            : id === 'base_genep_bali' || id === 'kunyit_jahe_maluku' || id === 'kunyit_jeruk_raja_ampat'
            ? 0xeab308
            : id === 'tomat_cabai_lombok' || id === 'sambal_raja_kutai' || id === 'bawang_tomat_raja_ampat'
            ? 0xef4444
            : 0xea580c,
        roughness: 0.55,
      })
    );
    paste.scale.set(1.1, 0.5, 1.1);
    paste.position.y = 0.09;
    const c1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.09, 4, 6), chiliMat);
    c1.rotation.z = 1.2;
    c1.position.set(-0.05, 0.13, 0.04);
    const c2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.08, 4, 6), turmericMat);
    c2.rotation.z = -1.0;
    c2.position.set(0.06, 0.13, -0.02);
    const card = new THREE.Mesh(new THREE.DodecahedronGeometry(0.032, 0), spiceMat);
    card.position.set(0.01, 0.14, 0.05);
    g.add(paste, c1, c2, card);
  } else if (id === 'ruas_bambu_toraja') {
    // Iconic hollow green bamboo tube (buluh bambu) for Toraja Pa'piong
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.62 });
    const innerMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.34, 14), bambooMat);
    tube.rotation.z = 1.05;
    tube.position.set(0, 0.15, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 12), innerMat);
    cap.rotation.z = 1.05;
    cap.position.set(-0.15, 0.22, 0);
    g.add(tube, cap);
  } else if (id === 'kluwek_hitam' || id === 'batu_kali_daun_pisang') {
    // River stones (Bakar Batu) or Javanese Kluwek nuts
    const shellMat = new THREE.MeshStandardMaterial({
      color: id === 'batu_kali_daun_pisang' ? 0x57534e : 0x3b2618,
      roughness: 0.82,
    });
    const innerColor = id === 'batu_kali_daun_pisang' ? 0x16a34a : 0x110e0c;
    const blackFleshMat = new THREE.MeshStandardMaterial({ color: innerColor, roughness: 0.45 });
    [-0.06, 0.06].forEach((kx, idx) => {
      const nut = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 1), shellMat);
      nut.scale.set(1.1, 0.82, 0.9);
      nut.position.set(kx, 0.12, idx === 0 ? 0.03 : -0.03);
      g.add(nut);
    });
    const flesh = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), blackFleshMat);
    flesh.scale.set(1.2, 0.65, 1.1);
    flesh.position.set(0, 0.125, -0.04);
    g.add(flesh);
  } else if (
    id === 'daging_sapi' ||
    id === 'daging_rendang' ||
    id === 'daging_sapi_rawon' ||
    id === 'lauk_ayam_tempe' ||
    id === 'labu_kuning_ntt' ||
    id === 'ayam_suwir_banjar' ||
    id === 'daging_coto_makassar' ||
    id === 'ayam_ikan_papiong' ||
    id === 'labu_kuning_tinutuan' ||
    id === 'ubi_jalar_hipere'
  ) {
    const beefMat = new THREE.MeshStandardMaterial({
      color:
        id === 'lauk_ayam_tempe' || id === 'ayam_suwir_banjar' || id === 'ayam_ikan_papiong'
          ? 0xd97706
          : id === 'labu_kuning_ntt' || id === 'labu_kuning_tinutuan'
          ? 0xf97316
          : id === 'ubi_jalar_hipere'
          ? 0x9333ea
          : 0x991b1b,
      roughness: 0.52,
    });
    const coords: [number, number, number][] = [
      [-0.055, 0.11, 0.03],
      [0.05, 0.11, 0.04],
      [0.0, 0.13, -0.035],
      [-0.04, 0.12, -0.05],
      [0.055, 0.12, -0.04],
    ];
    coords.forEach(([x, y, z], idx) => {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.068), beefMat);
      cube.position.set(x, y, z);
      cube.rotation.y = idx * 0.6;
      g.add(cube);
    });
  } else if (id === 'mi_kuning') {
    const noodleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.56 });
    for (let i = 0; i < 4; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.09 - i * 0.012, 0.024, 8, 16), noodleMat);
      coil.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.15 : -0.15);
      coil.position.set((i - 1.5) * 0.025, 0.1 + i * 0.016, 0);
      g.add(coil);
    }
  } else if (
    id === 'ikan_mas' ||
    id === 'ikan_giling' ||
    id === 'ikan_cincang_bali' ||
    id === 'ikan_asin_gabus_kutai' ||
    id === 'cakalang_sambal_tinutuan' ||
    id === 'ikan_tongkol_maluku' ||
    id === 'ikan_karang_raja_ampat' ||
    id === 'ikan_kuah_asam_papua'
  ) {
    const fishMat = new THREE.MeshStandardMaterial({
      color:
        id === 'ikan_mas'
          ? 0xf59e0b
          : id === 'ikan_cincang_bali'
          ? 0xfb923c
          : id === 'ikan_asin_gabus_kutai'
          ? 0xca8a04
          : id === 'cakalang_sambal_tinutuan' || id === 'ikan_tongkol_maluku' || id === 'ikan_kuah_asam_papua'
          ? 0x64748b
          : id === 'ikan_karang_raja_ampat'
          ? 0x0284c7
          : 0xbae6fd,
      roughness: 0.35,
      metalness: 0.25,
    });
    const fishBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), fishMat);
    fishBody.scale.set(1.45, 0.52, 0.72);
    fishBody.position.set(-0.02, 0.12, 0);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 4), fishMat);
    tail.rotation.z = Math.PI / 2;
    tail.position.set(0.15, 0.12, 0);
    g.add(fishBody, tail);
  } else if (
    id === 'andaliman' ||
    id === 'kunyit_bawang_batak' ||
    id === 'serundeng_kelapa' ||
    id === 'bawang_goreng_betawi' ||
    id === 'tauge_kacang_lombok' ||
    id === 'jagung_tumbuk_ntt' ||
    id === 'kacang_merah_ntt' ||
    id === 'kacang_teri_kalbar' ||
    id === 'kacang_tanah_coto' ||
    id === 'jagung_manis_tinutuan' ||
    id === 'jagung_rebus_baliem'
  ) {
    const berryMat = new THREE.MeshStandardMaterial({
      color:
        id === 'andaliman'
          ? 0x16a34a
          : id === 'serundeng_kelapa' ||
            id === 'tauge_kacang_lombok' ||
            id === 'kacang_teri_kalbar' ||
            id === 'kacang_tanah_coto'
          ? 0xd97706
          : id === 'bawang_goreng_betawi'
          ? 0x92400e
          : id === 'kacang_merah_ntt'
          ? 0x991b1b
          : id === 'jagung_tumbuk_ntt' || id === 'jagung_manis_tinutuan' || id === 'jagung_rebus_baliem'
          ? 0xfacc15
          : 0xeab308,
      roughness: 0.52,
    });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), berryMat);
      orb.position.set(Math.cos(ang) * 0.065, 0.12, Math.sin(ang) * 0.065);
      g.add(orb);
    }
  } else if (id === 'asam_cikala') {
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.45 });
    const bud = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 7), pinkMat);
    bud.position.set(0, 0.14, 0);
    g.add(bud);
  } else if (
    id === 'santan_kelapa' ||
    id === 'tepung_sagu' ||
    id === 'beras_ketan' ||
    id === 'nasi_pulen_sunda' ||
    id === 'santan_gudeg' ||
    id === 'nangka_muda' ||
    id === 'kelapa_parut_bali' ||
    id === 'santan_kelapa_ntt' ||
    id === 'beras_sangrai_kalbar' ||
    id === 'ketupat_soun_banjar' ||
    id === 'beras_pulen_kutai' ||
    id === 'ketupat_buras_coto' ||
    id === 'kelapa_parut_toraja' ||
    id === 'tepung_sagu_maluku' ||
    id === 'sagu_bakar_raja_ampat' ||
    id === 'kelapa_parut_raja_ampat' ||
    id === 'tepung_sagu_asmat_marind' ||
    id === 'kelapa_parut_merauke'
  ) {
    const creamMat = new THREE.MeshStandardMaterial({
      color:
        id === 'nangka_muda' || id === 'beras_sangrai_kalbar' || id === 'sagu_bakar_raja_ampat'
          ? 0xfde68a
          : id === 'ketupat_buras_coto'
          ? 0xdcfce7
          : 0xfefce8,
      roughness: 0.42,
    });
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.12, 0.06, 14), creamMat);
    fill.position.y = 0.085;
    g.add(fill);
  } else if (
    id === 'gula_aren_asam' ||
    id === 'gula_jawa' ||
    id === 'terasi_lombok' ||
    id === 'cetakan_forno_sagu' ||
    id === 'gula_aren_merauke'
  ) {
    const darkSugarMat = new THREE.MeshStandardMaterial({
      color: id === 'cetakan_forno_sagu' ? 0xc2410c : 0x78350f,
      roughness: 0.45,
    });
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.08, 12), darkSugarMat);
    dome.position.y = 0.11;
    g.add(dome);
  } else if (
    id === 'telur_isian' ||
    id === 'telur_bebek' ||
    id === 'krecek_telur_pindang' ||
    id === 'tauge_telur_asin' ||
    id === 'perkedel_telur_banjar'
  ) {
    const eggMat = new THREE.MeshStandardMaterial({
      color:
        id === 'krecek_telur_pindang'
          ? 0x78350f
          : id === 'tauge_telur_asin'
          ? 0xbae6fd
          : id === 'perkedel_telur_banjar'
          ? 0xd97706
          : 0xfde68a,
      roughness: 0.45,
    });
    [-0.05, 0.05].forEach((ex) => {
      const egg = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), eggMat);
      egg.scale.set(0.85, 1.15, 0.85);
      egg.position.set(ex, 0.12, 0);
      g.add(egg);
    });
  } else if (
    id === 'sayur_segar' ||
    id === 'kacang_serai' ||
    id === 'serai_daun_kunyit' ||
    id === 'bawang_timun' ||
    id === 'daun_pisang_sunda' ||
    id === 'lalapan_segar' ||
    id === 'daun_jati_rempah' ||
    id === 'daun_jeruk_serai' ||
    id === 'batang_serai_bali' ||
    id === 'daun_jeruk_bali' ||
    id === 'kangkung_lombok' ||
    id === 'jeruk_limau_lombok' ||
    id === 'garam_daun_bawang_ntt' ||
    id === 'daun_kesum_kalbar' ||
    id === 'sayur_pakis_kangkung' ||
    id === 'jeruk_nipis_banjar' ||
    id === 'daun_kemangi_kutai' ||
    id === 'minyak_jeruk_kutai' ||
    id === 'daun_miana_toraja' ||
    id === 'bumbu_serai_toraja' ||
    id === 'bayam_kangkung_tinutuan' ||
    id === 'daun_kemangi_tinutuan' ||
    id === 'daun_kemangi_maluku' ||
    id === 'jeruk_nipis_maluku' ||
    id === 'daun_ubi_labu_baliem' ||
    id === 'sayur_pakis_baliem'
  ) {
    const cabbageMat = new THREE.MeshStandardMaterial({
      color:
        id === 'daun_jati_rempah'
          ? 0x9a3412
          : id === 'daun_miana_toraja'
          ? 0x9f1239
          : id === 'jeruk_limau_lombok' ||
            id === 'jeruk_nipis_banjar' ||
            id === 'minyak_jeruk_kutai' ||
            id === 'jeruk_nipis_maluku'
          ? 0x84cc16
          : 0x22c55e,
      roughness: 0.62,
    });
    const sproutMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.6 });
    [-0.05, 0.05, 0].forEach((cx, idx) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), cabbageMat);
      leaf.scale.set(1.2, 0.45, 0.9);
      leaf.position.set(cx, 0.11 + idx * 0.012, idx === 2 ? -0.03 : 0.03);
      g.add(leaf);
    });
    [-0.04, 0.02, 0.06].forEach((sx) => {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), sproutMat);
      sp.rotation.z = 1.3;
      sp.position.set(sx, 0.14, 0.02);
      g.add(sp);
    });
  } else {
    const empingMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.68 });
    const acarMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
    const limeMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.5 });
    const emping = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.015, 10), empingMat);
    emping.position.set(-0.055, 0.115, 0.02);
    emping.rotation.z = 0.25;
    const lime = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), limeMat);
    lime.position.set(0.065, 0.12, -0.02);
    const acar1 = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), acarMat);
    acar1.position.set(0.0, 0.11, 0.06);
    const acar2 = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), acarMat);
    acar2.position.set(-0.02, 0.11, -0.05);
    g.add(emping, lime, acar1, acar2);
  }

  return g;
}

/**
 * Builds the Stage 1 (Aceh) 3D Warung Mie Aceh right beside Rumoh Aceh:
 * - Timber stall, carved signboard, glowing stove + dark iron wok with rising steam
 * - Stone cobek & ulekan, 5 touchable 3D ingredients that enlarge on tap
 * - Dynamic wok dish color & ingredients evolving across 4 cooking steps + finished plated Mie Aceh
 * - Distinct male Acehnese chef (Bang Teuku Hasbi) with animated spatula & speaking mouth
 */
export function buildWarungMieAceh3D(
  dishId: TraditionalDishId = 'mie_aceh'
): WarungMieAceh3DController {
  const group = new THREE.Group();
  group.name = `warung_${dishId}`;

  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b2b18, roughness: 0.8 });
  const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x854d27, roughness: 0.72 });
  const rumbiaMat = new THREE.MeshStandardMaterial({ color: 0x5c4730, roughness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.78 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.42, metalness: 0.78 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.88 });

  // 1. Stall floor, wooden counter bar, posts & pitched rumbia canopy
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.15, 4.0), darkWoodMat);
  floor.position.set(0, 0.075, -0.15);
  floor.receiveShadow = true;
  group.add(floor);

  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.86, 0.92), warmWoodMat);
  counterBody.position.set(0, 0.56, 0.25);
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.08, 1.06), darkWoodMat);
  counterTop.position.set(0, 1.01, 0.25);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  group.add(counterBody, counterTop);

  // Corner posts
  const postPos: [number, number][] = [
    [-2.35, -1.9],
    [2.35, -1.9],
    [-2.35, 1.55],
    [2.35, 1.55],
  ];
  postPos.forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.05, 10), darkWoodMat);
    p.position.set(px, 1.65, pz);
    p.castShadow = true;
    group.add(p);
  });

  // Pitched rumbia roof canopy
  const roofBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.55), rumbiaMat);
  roofBack.position.set(0, 3.62, -1.1);
  roofBack.rotation.x = -0.36;
  const roofFront = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.55), rumbiaMat);
  roofFront.position.set(0, 3.62, 0.78);
  roofFront.rotation.x = 0.36;
  group.add(roofBack, roofFront);

  // Authentic Regional Warung wooden signboard mounted neatly above eaves
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.68, 0.09),
    new THREE.MeshStandardMaterial({ map: createWarungSignTexture(dishId), roughness: 0.52 })
  );
  signBoard.position.set(0, 2.74, 1.68);
  group.add(signBoard);

  // Warm hanging stall lantern illuminating the cooking counter
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 6), goldMat);
  lampCord.position.set(0, 3.32, 0.3);
  const lampOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  lampOrb.position.set(0, 3.02, 0.3);
  const lampLight = new THREE.PointLight(0xffd699, 1.75, 9.5);
  lampLight.position.set(0, 2.8, 0.45);
  group.add(lampCord, lampOrb, lampLight);

  // 2. Cooking Hearth, Glowing Flame & Large Cast-Iron Wok (Kuali)
  const stoveGroup = new THREE.Group();
  stoveGroup.position.set(-0.35, 1.05, 0.12);

  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.16, 16), stoneMat);
  hearth.position.y = 0.08;
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 10), flameMat);
  flame.position.y = 0.18;

  const wokRim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.032, 10, 24), ironMat);
  wokRim.rotation.x = Math.PI / 2;
  wokRim.position.y = 0.36;
  const wokBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 20, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
    ironMat
  );
  wokBowl.position.y = 0.37;
  wokBowl.castShadow = true;

  // Dynamic dish liquid/sauté surface inside the wok (changes color by cooking stage!)
  const wokFillMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.32,
    metalness: 0.12,
  });
  const wokFill = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.24, 0.09, 20), wokFillMat);
  wokFill.position.y = 0.28;

  // Visible beef pieces inside wok (stages 2 & 3)
  const wokBeefGroup = new THREE.Group();
  const cookedBeefMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.5 });
  [
    [-0.14, 0.33, 0.08],
    [0.12, 0.33, -0.06],
    [0.02, 0.34, 0.14],
    [-0.08, 0.33, -0.12],
  ].forEach(([bx, by, bz], idx) => {
    const chunk = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.05, 0.075), cookedBeefMat);
    chunk.position.set(bx, by, bz);
    chunk.rotation.y = idx * 0.7;
    wokBeefGroup.add(chunk);
  });
  wokBeefGroup.visible = false;

  // Visible thick yellow Mie Aceh noodles & cabbage inside wok (stage 3)
  const wokNoodleGroup = new THREE.Group();
  const cookedNoodleMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.46 });
  const cookedVegMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.62 });
  for (let i = 0; i < 5; i++) {
    const strand = new THREE.Mesh(new THREE.TorusGeometry(0.18 - i * 0.02, 0.028, 8, 18), cookedNoodleMat);
    strand.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.12 : -0.12);
    strand.position.set((i - 2) * 0.035, 0.34 + i * 0.008, (i % 2 - 0.5) * 0.04);
    wokNoodleGroup.add(strand);
  }
  [-0.12, 0.14].forEach((vx) => {
    const veg = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), cookedVegMat);
    veg.scale.set(1.2, 0.45, 0.9);
    veg.position.set(vx, 0.36, 0.05);
    wokNoodleGroup.add(veg);
  });
  wokNoodleGroup.visible = false;

  // Boiling bubbles in wok (stage 3)
  const boilBubbles: THREE.Mesh[] = [];
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.75 });
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), bubbleMat);
    const ang = (i / 5) * Math.PI * 2;
    b.position.set(Math.cos(ang) * 0.18, 0.36, Math.sin(ang) * 0.18);
    b.visible = false;
    boilBubbles.push(b);
    stoveGroup.add(b);
  }

  // Clickable wok proxy hitbox so player can also tap the wok/cobek directly in 3D!
  const wokHitbox = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 10, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  wokHitbox.position.y = 0.36;
  wokHitbox.userData.warungAction = 'cook_step';

  // Optional green bamboo roasting tube beside the hearth for Toraja Pa'piong!
  const papiongBamboo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.62, 14),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
  );
  papiongBamboo.rotation.z = 0.92;
  papiongBamboo.position.set(0.28, 0.34, 0.04);
  papiongBamboo.visible = false;

  stoveGroup.add(hearth, flame, wokBowl, wokRim, wokFill, wokBeefGroup, wokNoodleGroup, wokHitbox, papiongBamboo);
  group.add(stoveGroup);

  // 2b. Traditional Stone Mortar & Pestle (Cobek & Ulekan) to left of wok
  const cobekGroup = new THREE.Group();
  cobekGroup.position.set(-1.32, 1.05, 0.22);
  const cobek = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.09, 16), stoneMat);
  cobek.position.y = 0.045;
  const cobekSpice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.16, 0.035, 14),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 })
  );
  cobekSpice.position.y = 0.09;
  const ulekan = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 6, 8), stoneMat);
  ulekan.position.set(0.05, 0.16, 0);
  ulekan.rotation.z = -0.62;
  const cobekHitbox = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 8, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  cobekHitbox.position.y = 0.14;
  cobekHitbox.userData.warungAction = 'cook_step';
  cobekGroup.add(cobek, cobekSpice, ulekan, cobekHitbox);
  group.add(cobekGroup);

  // 2c. Finished Steaming Mie Aceh Serving Plate (appears at Stage 4 & Tasting!)
  const servedPlateGroup = new THREE.Group();
  servedPlateGroup.position.set(0.92, 1.05, 0.36);
  const plateRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.055, 22),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
  );
  plateRim.position.y = 0.028;
  const plateSauce = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.24, 0.03, 18),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42 })
  );
  plateSauce.position.y = 0.052;
  const platedNoodles = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.48 })
  );
  platedNoodles.scale.set(1.15, 0.55, 1.1);
  platedNoodles.position.y = 0.1;
  const platedBeef1 = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.065), cookedBeefMat);
  platedBeef1.position.set(-0.06, 0.16, 0.04);
  const platedBeef2 = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.065), cookedBeefMat);
  platedBeef2.position.set(0.07, 0.16, -0.03);
  const platedEmping = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.015, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 })
  );
  platedEmping.position.set(-0.18, 0.09, 0.04);
  platedEmping.rotation.z = 0.35;
  const platedLime = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.45 })
  );
  platedLime.position.set(0.18, 0.09, 0.05);
  const platedAcar = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 })
  );
  platedAcar.position.set(0.14, 0.09, -0.09);
  servedPlateGroup.add(
    plateRim,
    plateSauce,
    platedNoodles,
    platedBeef1,
    platedBeef2,
    platedEmping,
    platedLime,
    platedAcar
  );
  servedPlateGroup.visible = false;
  group.add(servedPlateGroup);

  // 3. Continuous Rising Steam Puffs from the Wok (10 pooled spheres — zero per-frame allocations!)
  interface SteamPuff {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    phase: number;
    driftX: number;
    driftZ: number;
  }
  const wokSteamPuffs: SteamPuff[] = [];
  const steamGeo = new THREE.SphereGeometry(0.11, 8, 8);
  for (let i = 0; i < 10; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(steamGeo, mat);
    group.add(mesh);
    wokSteamPuffs.push({
      mesh,
      mat,
      phase: i / 10,
      driftX: ((i % 3) - 1) * 0.14,
      driftZ: (((i + 1) % 3) - 1) * 0.11,
    });
  }

  // 3b. Warm Spicy Flavor Sparkles & Steam when Tasting Mie Aceh!
  const tasteParticles: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number; angle: number }[] = [];
  const sparkleGeo = new THREE.OctahedronGeometry(0.06, 0);
  for (let i = 0; i < 8; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xfb923c : 0xfef08a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(i % 2 === 0 ? steamGeo : sparkleGeo, mat);
    mesh.visible = false;
    group.add(mesh);
    tasteParticles.push({
      mesh,
      mat,
      phase: i / 8,
      angle: (i / 8) * Math.PI * 2,
    });
  }

  // 4. Five Touchable 3D Ingredients arranged along the front counter edge (driven by culinaryBook!)
  const slotCoords: [number, number, number][] = [
    [-1.52, 1.05, 0.56],
    [-0.82, 1.05, 0.58],
    [0.22, 1.05, 0.58],
    [0.95, 1.05, 0.58],
    [1.62, 1.05, 0.54],
  ];
  const dishCatalog = getCulinaryDishById(dishId);
  const dishIngredientIds: AcehIngredientId[] = dishCatalog
    ? dishCatalog.ingredients.map((item) => item.id)
    : ['bumbu_rempah', 'daging_sapi', 'mi_kuning', 'sayur_segar', 'pelengkap_aceh'];
  const ingredientSpecs = dishIngredientIds.slice(0, 5).map((id, idx) => ({
    id,
    pos: slotCoords[idx] ?? [0, 1.05, 0.56],
  }));

  const ingredients: IngredientRuntime[] = [];
  const ingredientPickRoots: THREE.Object3D[] = [];

  ingredientSpecs.forEach(({ id, pos }) => {
    const holder = new THREE.Group();
    const restPos = new THREE.Vector3(pos[0], pos[1], pos[2]);
    holder.position.copy(restPos);

    const prop = buildIngredientProp3D(id);
    holder.add(prop);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.24, 20), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.015;
    holder.add(ringMesh);

    const hitbox = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitbox.position.y = 0.12;
    holder.add(hitbox);

    holder.traverse((obj) => {
      obj.userData.ingredientId = id;
    });

    group.add(holder);
    ingredientPickRoots.push(holder);
    ingredients.push({ id, holder, restPos, ringMat, ringMesh });
  });

  // 5. Distinct Regional Chef behind the counter
  const chef = buildAcehChef3D(dishId);
  chef.root.position.set(-0.18, 0.15, -0.78);
  group.add(chef.root);

  const cookActionPickRoots: THREE.Object3D[] = [wokHitbox, cobekHitbox];

  const update = ({
    elapsed,
    dt,
    cookStage,
    enlargedIngredientId,
    featuredIngredients,
    actionPulseTimer,
    tastingActive,
    chefSpeaking,
    chefGesture,
    chefTargetYaw,
  }: WarungUpdateParams) => {
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5.0);

    // 1. Stove flame flicker & wok color evolution across the 4 cooking steps!
    const flameBoost = cookStage >= 2 && cookStage <= 3 ? 1.32 : 0.92;
    flame.scale.set(
      1 + Math.sin(elapsed * 16) * 0.08,
      flameBoost + Math.sin(elapsed * 19) * 0.16,
      1 + Math.cos(elapsed * 15) * 0.08
    );

    if (dishId === 'rendang_minang') {
      if (cookStage === 0) _targetColor.setHex(0xfef3c7);
      else if (cookStage === 1) _targetColor.setHex(0xea580c);
      else if (cookStage === 2) _targetColor.setHex(0x9a3412);
      else _targetColor.setHex(0x3b1606);
    } else if (dishId === 'arsik_ikan_mas') {
      if (cookStage === 0) _targetColor.setHex(0xfef08a);
      else if (cookStage === 1) _targetColor.setHex(0xfacc15);
      else if (cookStage === 2) _targetColor.setHex(0xeab308);
      else _targetColor.setHex(0xca8a04);
    } else if (dishId === 'pempek_palembang') {
      if (cookStage === 0) _targetColor.setHex(0xf8fafc);
      else if (cookStage === 1) _targetColor.setHex(0xfef3c7);
      else if (cookStage === 2) _targetColor.setHex(0xf59e0b);
      else _targetColor.setHex(0x451a03);
    } else if (dishId === 'kerak_telor') {
      if (cookStage === 0) _targetColor.setHex(0xfef3c7);
      else if (cookStage === 1) _targetColor.setHex(0xfbbf24);
      else if (cookStage === 2) _targetColor.setHex(0xd97706);
      else _targetColor.setHex(0xb45309);
    } else if (dishId === 'nasi_timbel') {
      if (cookStage === 0) _targetColor.setHex(0x22c55e);
      else if (cookStage === 1) _targetColor.setHex(0x16a34a);
      else if (cookStage === 2) _targetColor.setHex(0x15803d);
      else _targetColor.setHex(0x166534);
    } else if (dishId === 'gudeg_jogja') {
      if (cookStage === 0) _targetColor.setHex(0xfde68a);
      else if (cookStage === 1) _targetColor.setHex(0xd97706);
      else if (cookStage === 2) _targetColor.setHex(0x9a3412);
      else _targetColor.setHex(0x7c2d12);
    } else if (dishId === 'rawon_jatim') {
      // Iconic East Java Rawon darkening from golden spices -> deep black Kluwek broth!
      if (cookStage === 0) _targetColor.setHex(0x78716c);
      else if (cookStage === 1) _targetColor.setHex(0x44403c);
      else if (cookStage === 2) _targetColor.setHex(0x1c1917);
      else _targetColor.setHex(0x0c0a09);
    } else if (dishId === 'sate_lilit') {
      if (cookStage === 0) _targetColor.setHex(0xfef08a);
      else if (cookStage === 1) _targetColor.setHex(0xf59e0b);
      else if (cookStage === 2) _targetColor.setHex(0xd97706);
      else _targetColor.setHex(0xb45309);
    } else if (dishId === 'plecing_kangkung') {
      if (cookStage === 0) _targetColor.setHex(0xef4444);
      else if (cookStage === 1) _targetColor.setHex(0x16a34a);
      else if (cookStage === 2) _targetColor.setHex(0xea580c);
      else _targetColor.setHex(0x15803d);
    } else if (dishId === 'jagung_bose') {
      if (cookStage === 0) _targetColor.setHex(0xfde047);
      else if (cookStage === 1) _targetColor.setHex(0xf59e0b);
      else if (cookStage === 2) _targetColor.setHex(0xfbbf24);
      else _targetColor.setHex(0xd97706);
    } else if (dishId === 'bubur_pedas') {
      if (cookStage === 0) _targetColor.setHex(0xd6a662);
      else if (cookStage === 1) _targetColor.setHex(0x84cc16);
      else if (cookStage === 2) _targetColor.setHex(0x65a30d);
      else _targetColor.setHex(0x4d7c0f);
    } else if (dishId === 'soto_banjar') {
      if (cookStage === 0) _targetColor.setHex(0xfef9c3);
      else if (cookStage === 1) _targetColor.setHex(0xfde047);
      else if (cookStage === 2) _targetColor.setHex(0xfacc15);
      else _targetColor.setHex(0xeab308);
    } else if (dishId === 'nasi_bekepor') {
      if (cookStage === 0) _targetColor.setHex(0xf8fafc);
      else if (cookStage === 1) _targetColor.setHex(0xfef3c7);
      else if (cookStage === 2) _targetColor.setHex(0xfde68a);
      else _targetColor.setHex(0xd97706);
    } else if (dishId === 'coto_makassar') {
      if (cookStage === 0) _targetColor.setHex(0xd97706);
      else if (cookStage === 1) _targetColor.setHex(0xb45309);
      else if (cookStage === 2) _targetColor.setHex(0x92400e);
      else _targetColor.setHex(0x78350f);
    } else if (dishId === 'papiong_toraja') {
      if (cookStage === 0) _targetColor.setHex(0xfef3c7);
      else if (cookStage === 1) _targetColor.setHex(0x84cc16);
      else if (cookStage === 2) _targetColor.setHex(0x16a34a);
      else _targetColor.setHex(0x15803d);
    } else if (dishId === 'tinutuan_manado') {
      if (cookStage === 0) _targetColor.setHex(0xfef08a);
      else if (cookStage === 1) _targetColor.setHex(0xfacc15);
      else if (cookStage === 2) _targetColor.setHex(0xf59e0b);
      else _targetColor.setHex(0xeab308);
    } else if (dishId === 'papeda_ikan_kuah_kuning') {
      if (cookStage === 0) _targetColor.setHex(0xfef08a);
      else if (cookStage === 1) _targetColor.setHex(0xfacc15);
      else if (cookStage === 2) _targetColor.setHex(0xf59e0b);
      else _targetColor.setHex(0xe2e8f0);
    } else if (dishId === 'ikan_bakar_sagu_raja_ampat') {
      if (cookStage === 0) _targetColor.setHex(0xfef08a);
      else if (cookStage === 1) _targetColor.setHex(0xd97706);
      else if (cookStage === 2) _targetColor.setHex(0xb45309);
      else _targetColor.setHex(0xfde68a);
    } else if (dishId === 'bakar_batu_ubi') {
      if (cookStage === 0) _targetColor.setHex(0x78716c);
      else if (cookStage === 1) _targetColor.setHex(0x9333ea);
      else if (cookStage === 2) _targetColor.setHex(0x22c55e);
      else _targetColor.setHex(0xf59e0b);
    } else if (dishId === 'sagu_lempeng_papua') {
      if (cookStage === 0) _targetColor.setHex(0xf8fafc);
      else if (cookStage === 1) _targetColor.setHex(0xfde68a);
      else if (cookStage === 2) _targetColor.setHex(0xd97706);
      else _targetColor.setHex(0xb45309);
    } else {
      if (cookStage === 0) _targetColor.setHex(0xeab308);
      else if (cookStage === 1) _targetColor.setHex(0xea580c);
      else if (cookStage === 2) _targetColor.setHex(0xb91c1c);
      else _targetColor.setHex(0xc2410c);
    }
    wokFillMat.color.lerp(_targetColor, Math.min(1, dt * 4.5));

    if (dishId === 'rendang_minang') {
      cookedBeefMat.color.setHex(cookStage >= 3 ? 0x3b1606 : 0x7c2d12);
    } else if (dishId === 'arsik_ikan_mas') {
      cookedBeefMat.color.setHex(0xf59e0b);
    } else if (dishId === 'pempek_palembang') {
      cookedBeefMat.color.setHex(cookStage >= 3 ? 0xf59e0b : 0xfef3c7);
    } else if (dishId === 'kerak_telor') {
      cookedBeefMat.color.setHex(0xf59e0b);
    } else if (dishId === 'nasi_timbel') {
      cookedBeefMat.color.setHex(0x22c55e);
    } else if (dishId === 'gudeg_jogja') {
      cookedBeefMat.color.setHex(cookStage >= 3 ? 0x7c2d12 : 0xb45309);
    } else if (dishId === 'rawon_jatim') {
      cookedBeefMat.color.setHex(cookStage >= 3 ? 0x291a12 : 0x57311e);
    } else if (dishId === 'sate_lilit') {
      cookedBeefMat.color.setHex(cookStage >= 3 ? 0xb45309 : 0xf59e0b);
    } else if (dishId === 'plecing_kangkung') {
      cookedBeefMat.color.setHex(0x16a34a);
    } else if (dishId === 'jagung_bose') {
      cookedBeefMat.color.setHex(0xfacc15);
    } else if (dishId === 'bubur_pedas') {
      cookedBeefMat.color.setHex(0x4d7c0f);
    } else if (dishId === 'soto_banjar') {
      cookedBeefMat.color.setHex(0xfde68a);
    } else if (dishId === 'nasi_bekepor') {
      cookedBeefMat.color.setHex(0xca8a04);
    } else if (dishId === 'coto_makassar') {
      cookedBeefMat.color.setHex(0x78350f);
    } else if (dishId === 'papiong_toraja') {
      cookedBeefMat.color.setHex(0xd97706);
    } else if (dishId === 'tinutuan_manado') {
      cookedBeefMat.color.setHex(0x16a34a);
    } else if (dishId === 'papeda_ikan_kuah_kuning') {
      cookedBeefMat.color.setHex(0xfacc15);
    } else if (dishId === 'ikan_bakar_sagu_raja_ampat') {
      cookedBeefMat.color.setHex(0xb45309);
    } else if (dishId === 'bakar_batu_ubi') {
      cookedBeefMat.color.setHex(0x9333ea);
    } else if (dishId === 'sagu_lempeng_papua') {
      cookedBeefMat.color.setHex(0xfde68a);
    }

    wokBeefGroup.visible = cookStage >= 2 && cookStage <= 3;
    wokNoodleGroup.visible = dishId === 'mie_aceh' && cookStage === 3;
    papiongBamboo.visible = dishId === 'papiong_toraja' && cookStage >= 2;
    servedPlateGroup.visible = cookStage >= 4 || tastingActive;

    // Gentle stirring spin & Kerak Telor pan-flip tilt during active cook actions
    if (dishId === 'kerak_telor' && actionPulseTimer > 0 && cookStage >= 2) {
      wokBowl.rotation.z = Math.sin(elapsed * 14) * 0.45;
      wokRim.rotation.z = wokBowl.rotation.z;
    } else {
      wokBowl.rotation.z = THREE.MathUtils.damp(wokBowl.rotation.z, 0, 8, dt);
      wokRim.rotation.z = wokBowl.rotation.z;
    }

    if (actionPulseTimer > 0 && cookStage === 1) {
      ulekan.position.x = 0.04 + Math.sin(elapsed * 18) * 0.06;
      ulekan.position.z = Math.cos(elapsed * 18) * 0.05;
      ulekan.rotation.z = -0.55 + Math.sin(elapsed * 18) * 0.25;
    } else {
      ulekan.position.set(0.05, 0.16, 0);
      ulekan.rotation.z = -0.62;
    }

    if (actionPulseTimer > 0 && cookStage >= 2 && cookStage <= 3) {
      wokBeefGroup.rotation.y += dt * 4.5;
      wokNoodleGroup.rotation.y += dt * 3.8;
    }

    // Boiling bubbles on wok surface during step 3
    for (let i = 0; i < boilBubbles.length; i++) {
      const b = boilBubbles[i];
      b.visible = cookStage === 3;
      if (cookStage === 3) {
        const bp = (elapsed * 1.9 + i * 0.23) % 1;
        b.position.y = 0.34 + bp * 0.12;
        b.scale.setScalar(0.55 + Math.sin(bp * Math.PI) * 0.75);
      }
    }

    // 2. Continuous rising wok steam puffs
    const steamIntensity = cookStage >= 2 ? 1.25 : 0.85;
    for (let i = 0; i < wokSteamPuffs.length; i++) {
      const p = wokSteamPuffs[i];
      const t = (elapsed * 0.42 + p.phase) % 1;
      const originX = cookStage >= 4 ? 0.92 : -0.35;
      const originZ = cookStage >= 4 ? 0.36 : 0.12;
      p.mesh.position.set(
        originX + Math.sin(elapsed * 2.1 + i) * 0.09 + p.driftX * t * 1.4,
        1.42 + t * 1.15,
        originZ + Math.cos(elapsed * 1.7 + i) * 0.08 + p.driftZ * t * 1.2
      );
      const sc = (0.55 + t * 1.35) * steamIntensity;
      p.mesh.scale.setScalar(sc);
      p.mat.opacity = Math.sin(t * Math.PI) * 0.38;
    }

    // 3. Warm spicy tasting steam & golden flavor sparkles rising around the served dish & player
    for (let i = 0; i < tasteParticles.length; i++) {
      const tp = tasteParticles[i];
      tp.mesh.visible = tastingActive;
      if (tastingActive) {
        const t = (elapsed * 0.65 + tp.phase) % 1;
        const r = 0.32 + t * 0.48;
        const ang = tp.angle + elapsed * 1.3;
        tp.mesh.position.set(
          0.35 + Math.cos(ang) * r,
          1.25 + t * 1.15,
          1.35 + Math.sin(ang) * r
        );
        tp.mesh.rotation.y = elapsed * 2.5 + i;
        tp.mesh.scale.setScalar(0.65 + Math.sin(t * Math.PI) * 0.7);
        tp.mat.opacity = Math.sin(t * Math.PI) * 0.72;
      }
    }

    // 4. Ingredients: smoothly enlarge when tapped + highlight featured step ingredients
    const featuredSet = new Set(featuredIngredients);
    for (let i = 0; i < ingredients.length; i++) {
      const ing = ingredients[i];
      const isEnlarged = enlargedIngredientId === ing.id;
      const isFeatured = featuredSet.has(ing.id);

      const targetScale = isEnlarged ? 1.56 : isFeatured ? 1.08 + pulse * 0.05 : 1.0;
      const nextScale = THREE.MathUtils.damp(ing.holder.scale.x, targetScale, 8, dt);
      ing.holder.scale.setScalar(nextScale);

      const targetY = ing.restPos.y + (isEnlarged ? 0.18 + Math.sin(elapsed * 3.5) * 0.03 : 0);
      ing.holder.position.y = THREE.MathUtils.damp(ing.holder.position.y, targetY, 8, dt);
      if (isEnlarged) {
        ing.holder.rotation.y += dt * 1.15;
      } else {
        ing.holder.rotation.y = THREE.MathUtils.damp(ing.holder.rotation.y, 0, 6, dt);
      }

      if (isEnlarged) {
        ing.ringMat.color.setHex(0x38bdf8);
        ing.ringMat.opacity = 0.85;
      } else if (isFeatured) {
        ing.ringMat.color.setHex(0xfacc15);
        ing.ringMat.opacity = 0.55 + pulse * 0.3;
      } else {
        ing.ringMat.color.setHex(0xf59e0b);
        ing.ringMat.opacity = 0.2;
      }
    }

    // 5. Animate Bang Teuku Hasbi (distinct chef body language + mouth synced to male voice!)
    chef.root.position.y = 0.15 + Math.sin(elapsed * 2.4) * 0.015;
    if (typeof chefTargetYaw === 'number') {
      let dYaw = (chefTargetYaw - chef.root.rotation.y + Math.PI) % (Math.PI * 2);
      if (dYaw < 0) dYaw += Math.PI * 2;
      dYaw -= Math.PI;
      chef.root.rotation.y += dYaw * (1 - Math.exp(-7 * dt));
    }
    chef.mouth.scale.y = chefSpeaking ? 1.1 + Math.abs(Math.sin(elapsed * 16)) * 1.9 : 1.0;

    const isStirring = chefGesture === 'mengaduk' || actionPulseTimer > 0;
    chef.spatula.visible = isStirring || (cookStage >= 2 && cookStage <= 3);

    if (isStirring) {
      chef.rightArm.rotation.x = -0.85 + Math.sin(elapsed * 11) * 0.3;
      chef.rightArm.rotation.z = -0.22 + Math.cos(elapsed * 11) * 0.24;
      chef.leftArm.rotation.x = -0.35;
      chef.leftArm.rotation.z = 0.15;
      chef.headPivot.rotation.x = 0.14;
    } else if (chefGesture === 'melambai') {
      chef.rightArm.rotation.x = -2.15;
      chef.rightArm.rotation.z = -0.35 + Math.sin(elapsed * 9) * 0.35;
      chef.leftArm.rotation.x = -0.1;
      chef.leftArm.rotation.z = 0.08;
      chef.headPivot.rotation.x = 0;
    } else if (chefGesture === 'memberi_salam') {
      chef.rightArm.rotation.x = -0.85;
      chef.rightArm.rotation.z = 0.38;
      chef.leftArm.rotation.x = -0.85;
      chef.leftArm.rotation.z = -0.38;
      chef.headPivot.rotation.x = 0.12;
    } else if (chefGesture === 'tertawa') {
      chef.rightArm.rotation.x = -0.55 + Math.sin(elapsed * 8) * 0.18;
      chef.rightArm.rotation.z = -0.2;
      chef.leftArm.rotation.x = -0.55 + Math.cos(elapsed * 8) * 0.18;
      chef.leftArm.rotation.z = 0.2;
      chef.headPivot.rotation.x = -0.08 + Math.sin(elapsed * 10) * 0.06;
    } else if (chefGesture === 'menjelaskan') {
      chef.rightArm.rotation.x = -0.68 + Math.sin(elapsed * 4.5) * 0.14;
      chef.rightArm.rotation.z = -0.25;
      chef.leftArm.rotation.x = -0.42 + Math.cos(elapsed * 4.2) * 0.12;
      chef.leftArm.rotation.z = 0.18;
      chef.headPivot.rotation.x = Math.sin(elapsed * 3.2) * 0.06;
    } else {
      chef.rightArm.rotation.x = -0.15 + Math.sin(elapsed * 2) * 0.05;
      chef.rightArm.rotation.z = -0.06;
      chef.leftArm.rotation.x = -0.15 + Math.cos(elapsed * 2) * 0.05;
      chef.leftArm.rotation.z = 0.06;
      chef.headPivot.rotation.x = 0;
    }
  };

  return {
    group,
    ingredientPickRoots,
    cookActionPickRoots,
    chefGroup: chef.root,
    update,
  };
}
