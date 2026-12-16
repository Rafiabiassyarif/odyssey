import * as THREE from 'three';
import type { BodyStyle, TraditionalAttireId } from '../types/game';
import {
  getAttirePartsForStyle,
  type AcehAttirePartId,
} from '../data/traditionalAttire';
import {
  buildAcehPartMesh3D,
  getAcehSongketTexture,
  getBatakUlosTexture,
  getBatikBetawiTexture,
  getBatikJawaTexture,
  getBatikMaduraTexture,
  getBatikSundaTexture,
  getKamenBaliTexture,
  getMinangSongketTexture,
  getPalembangSongketTexture,
  getSongketSasakTexture,
  getTenunIkatNttTexture,
  getDayakKalbarTexture,
  getBanjarGoldTexture,
  getDayakKenyahTexture,
  getBugisLipaSabbeTexture,
  getTorajaPassuraTexture,
  getMinahasaBentenanTexture,
  getMalukuBajuCeleTexture,
  getRajaAmpatPesisirTexture,
  getBaliemNokenTexture,
  getAsmatMarindTexture,
} from './buildAcehAttireMeshes';

export interface SanggarBusanaUpdateParams {
  elapsed: number;
  dt: number;
  activePartId: AcehAttirePartId | null;
  selectedPartId: AcehAttirePartId | null;
  fittedPartIds: AcehAttirePartId[];
}

export interface SanggarBusana3DController {
  group: THREE.Group;
  /** Raycastable stand hitboxes & meshes tagged with userData.attirePartId */
  displayPickRoots: THREE.Object3D[];
  /** Starts lifting & dragging a displayed 3D attire piece */
  startDrag: (partId: AcehAttirePartId) => boolean;
  /** Moves the currently dragged piece to a world-space 3D position */
  updateDragWorldPos: (worldPos: THREE.Vector3) => void;
  /** Releases drag and makes the 3D piece glide slowly back to its display stand */
  endDragWithReturn: (partId?: AcehAttirePartId) => void;
  /** Immediately resets a piece back to its stand resting transform (used when fitted) */
  resetPiecePosition: (partId: AcehAttirePartId) => void;
  /** Returns currently dragged part ID, if any */
  getDraggingPartId: () => AcehAttirePartId | null;
  /** Per-frame animation update (pulses active stand, hides fitted pieces, animates slow return) */
  update: (params: SanggarBusanaUpdateParams) => void;
}

interface DisplayStandRuntime {
  partId: AcehAttirePartId;
  pieceHolder: THREE.Group;
  restLocalPos: THREE.Vector3;
  ringMat: THREE.MeshBasicMaterial;
  ringMesh: THREE.Mesh;
  doneBadge: THREE.Mesh;
  hitbox: THREE.Mesh;
  baseScale: number;
  returning: boolean;
}

/** Local position & rotation of Sanggar Busana relative to the traditional house group */
export const SANGGAR_LOCAL_POS = new THREE.Vector3(7.6, 0, 1.8);
export const SANGGAR_LOCAL_ROT_Y = -0.26;

const STAND_COORDS: [number, number][] = [
  [-1.85, 0.55],
  [-1.5, -0.58],
  [1.5, -0.58],
  [1.85, 0.55],
];

const _tmpLocal = new THREE.Vector3();

function createMirrorGlassTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 512);
  grad.addColorStop(0, '#dbeafe');
  grad.addColorStop(0.35, '#93c5fd');
  grad.addColorStop(0.7, '#cbd5e1');
  grad.addColorStop(1, '#64748b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(86, 0);
  ctx.lineTo(0, 240);
  ctx.lineTo(0, 165);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(155, 0);
  ctx.lineTo(195, 0);
  ctx.lineTo(0, 445);
  ctx.lineTo(0, 390);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 496);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the open-air Sanggar Busana 3D pavilion right beside the traditional house for Stages 1–4:
 * - Carved wooden floor & regional woven fitting rug
 * - Large standing golden-framed mirror (Cermin Besar)
 * - 4 interactive 3D display stands holding the style-matched regional traditional attire parts
 */
export function buildSanggarBusana3D(
  bodyStyle: BodyStyle,
  attireId: Exclude<TraditionalAttireId, 'none'> = 'aceh_ulee_balang'
): SanggarBusana3DController {
  const group = new THREE.Group();
  group.name = `sanggar_busana_${attireId}`;

  const rugTexture =
    attireId === 'batak_ulos'
      ? getBatakUlosTexture()
      : attireId === 'minang_bundo_penghulu'
      ? getMinangSongketTexture()
      : attireId === 'palembang_aesan_gede'
      ? getPalembangSongketTexture()
      : attireId === 'betawi_kebaya_encim'
      ? getBatikBetawiTexture()
      : attireId === 'sunda_kebaya_pangsi'
      ? getBatikSundaTexture()
      : attireId === 'jawa_surjan_kebaya'
      ? getBatikJawaTexture()
      : attireId === 'madura_pesaan_rancongan'
      ? getBatikMaduraTexture()
      : attireId === 'bali_kebaya_udeng'
      ? getKamenBaliTexture()
      : attireId === 'sasak_lambung_pegon'
      ? getSongketSasakTexture()
      : attireId === 'ntt_tenun_tiilangga'
      ? getTenunIkatNttTexture()
      : attireId === 'dayak_king_baba_bibinge'
      ? getDayakKalbarTexture()
      : attireId === 'banjar_baamar_galung'
      ? getBanjarGoldTexture()
      : attireId === 'kenyah_taa_sapei_sapaq'
      ? getDayakKenyahTexture()
      : attireId === 'bugis_baju_bodo_jas_tutu'
      ? getBugisLipaSabbeTexture()
      : attireId === 'toraja_pokko_seppa'
      ? getTorajaPassuraTexture()
      : attireId === 'minahasa_baju_karai_kebaya'
      ? getMinahasaBentenanTexture()
      : attireId === 'maluku_baju_cele'
      ? getMalukuBajuCeleTexture()
      : attireId === 'papua_raja_ampat_rumbai'
      ? getRajaAmpatPesisirTexture()
      : attireId === 'papua_baliem_noken'
      ? getBaliemNokenTexture()
      : attireId === 'papua_asmat_marind'
      ? getAsmatMarindTexture()
      : getAcehSongketTexture();

  const velvetHex =
    attireId === 'batak_ulos'
      ? 0x991b1b
      : attireId === 'minang_bundo_penghulu'
      ? 0x78350f
      : attireId === 'palembang_aesan_gede'
      ? 0x881337
      : attireId === 'betawi_kebaya_encim'
      ? 0xbe123c
      : attireId === 'sunda_kebaya_pangsi'
      ? 0x065f46
      : attireId === 'jawa_surjan_kebaya'
      ? 0x78350f
      : attireId === 'madura_pesaan_rancongan'
      ? 0x991b1b
      : attireId === 'bali_kebaya_udeng'
      ? 0xb45309
      : attireId === 'sasak_lambung_pegon'
      ? 0x065f46
      : attireId === 'ntt_tenun_tiilangga'
      ? 0x9a3412
      : attireId === 'dayak_king_baba_bibinge'
      ? 0x991b1b
      : attireId === 'banjar_baamar_galung'
      ? 0x15803d
      : attireId === 'kenyah_taa_sapei_sapaq'
      ? 0x18181b
      : attireId === 'bugis_baju_bodo_jas_tutu'
      ? 0x881337
      : attireId === 'toraja_pokko_seppa'
      ? 0x991b1b
      : attireId === 'minahasa_baju_karai_kebaya'
      ? 0x1e3a8a
      : attireId === 'maluku_baju_cele'
      ? 0xb91c1c
      : attireId === 'papua_raja_ampat_rumbai'
      ? 0x0f766e
      : attireId === 'papua_baliem_noken'
      ? 0x78350f
      : attireId === 'papua_asmat_marind'
      ? 0x991b1b
      : 0x7f1d1d;

  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b2b18, roughness: 0.78 });
  const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x7a4827, roughness: 0.72 });
  const rumbiaMat = new THREE.MeshStandardMaterial({ color: 0x5c4730, roughness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.25,
    metalness: 0.82,
  });
  const songketMat = new THREE.MeshStandardMaterial({
    map: rugTexture,
    roughness: 0.56,
    metalness: 0.12,
  });
  const wovenMat = new THREE.MeshStandardMaterial({ color: 0xd6b782, roughness: 0.88 });
  const velvetPadMat = new THREE.MeshStandardMaterial({ color: velvetHex, roughness: 0.7 });

  // 1. Timber platform & woven mat
  const platform = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 4.4), darkWoodMat);
  platform.position.set(0, 0.08, -0.05);
  platform.receiveShadow = true;
  platform.castShadow = true;
  group.add(platform);

  const matCarpet = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.03, 3.7), wovenMat);
  matCarpet.position.set(0, 0.17, -0.05);
  matCarpet.receiveShadow = true;
  group.add(matCarpet);

  // Regional woven fitting circle rug right in front of the large mirror
  const mirrorRug = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.035, 28), songketMat);
  mirrorRug.position.set(0, 0.19, 0.08);
  mirrorRug.receiveShadow = true;
  group.add(mirrorRug);

  const mirrorRugRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.94, 0.025, 8, 32),
    goldMat
  );
  mirrorRugRim.rotation.x = Math.PI / 2;
  mirrorRugRim.position.set(0, 0.21, 0.08);
  group.add(mirrorRugRim);

  // 2. Four corner carved posts & straight rumbia gable roof (open on all sides so camera has clear sightline)
  const postCoords: [number, number][] = [
    [-2.55, -2.0],
    [2.55, -2.0],
    [-2.55, 1.9],
    [2.55, 1.9],
  ];
  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.15, 10), darkWoodMat);
    post.position.set(px, 1.72, pz);
    post.castShadow = true;
    group.add(post);

    const goldCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 10), goldMat);
    goldCollar.position.set(px, 3.1, pz);
    group.add(goldCollar);
  });

  // Top roof tie-beams
  const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 0.18), warmWoodMat);
  frontBeam.position.set(0, 3.26, 1.9);
  const backBeam = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 0.18), warmWoodMat);
  backBeam.position.set(0, 3.26, -2.0);
  group.add(frontBeam, backBeam);

  // Pitched traditional roof slopes
  const roofSlopeL = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.14, 2.75), rumbiaMat);
  roofSlopeL.position.set(0, 3.85, -1.12);
  roofSlopeL.rotation.x = -0.42;
  roofSlopeL.castShadow = true;

  const roofSlopeR = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.14, 2.75), rumbiaMat);
  roofSlopeR.position.set(0, 3.85, 1.02);
  roofSlopeR.rotation.x = 0.42;
  roofSlopeR.castShadow = true;

  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(6.25, 0.16, 0.2), goldMat);
  ridgeBeam.position.set(0, 4.44, -0.05);
  group.add(roofSlopeL, roofSlopeR, ridgeBeam);

  // Warm hanging brass lantern illuminating the mirror & student
  const lanternCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.65, 6), goldMat);
  lanternCord.position.set(0, 3.9, 0.25);
  const lanternBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  lanternBulb.position.set(0, 3.55, 0.25);
  const lanternLight = new THREE.PointLight(0xffdf99, 1.65, 9.5);
  lanternLight.position.set(0, 3.3, 0.35);
  group.add(lanternCord, lanternBulb, lanternLight);

  // 3. Large Standing Carved Mirror (Cermin Besar) facing the fitting rug
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(0, 0.18, -1.45);

  const mirrorBase = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.18, 0.52), darkWoodMat);
  mirrorBase.position.y = 0.09;
  mirrorBase.castShadow = true;

  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.42, 0.12), darkWoodMat);
  frameOuter.position.set(0, 1.38, 0);
  frameOuter.castShadow = true;

  const frameGold = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.3, 0.14), goldMat);
  frameGold.position.set(0, 1.38, 0.01);

  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 2.12),
    new THREE.MeshStandardMaterial({
      map: createMirrorGlassTexture(),
      roughness: 0.08,
      metalness: 0.9,
    })
  );
  mirrorGlass.position.set(0, 1.38, 0.095);

  const mirrorCrown = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.38, 4), goldMat);
  mirrorCrown.rotation.y = Math.PI / 4;
  mirrorCrown.position.set(0, 2.75, 0.02);

  [-0.92, 0.92].forEach((mx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.35, 8), warmWoodMat);
    leg.position.set(mx, 1.25, 0.02);
    mirrorGroup.add(leg);
  });

  mirrorGroup.add(mirrorBase, frameOuter, frameGold, mirrorGlass, mirrorCrown);
  group.add(mirrorGroup);

  // 4. Four Interactive 3D Display Stands holding style-matched Regional Traditional Attire parts
  const parts = getAttirePartsForStyle(attireId, bodyStyle);
  const stands: DisplayStandRuntime[] = [];
  const displayPickRoots: THREE.Object3D[] = [];

  parts.slice(0, 4).forEach((part, idx) => {
    const [sx, sz] = STAND_COORDS[idx] ?? [0, 0];
    const standBase = new THREE.Group();
    standBase.position.set(sx, 0.16, sz);

    const pedestalFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.12, 16), darkWoodMat);
    pedestalFoot.position.y = 0.06;
    const pedestalPost = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.72, 12), warmWoodMat);
    pedestalPost.position.y = 0.44;
    pedestalPost.castShadow = true;
    const pedestalTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.1, 16), darkWoodMat);
    pedestalTop.position.y = 0.82;
    pedestalTop.castShadow = true;
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.05, 16), velvetPadMat);
    cushion.position.y = 0.89;

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.5, 24), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.03;

    const doneBadge = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    doneBadge.position.set(0, 1.18, 0);
    doneBadge.visible = false;

    standBase.add(pedestalFoot, pedestalPost, pedestalTop, cushion, ringMesh, doneBadge);
    group.add(standBase);

    const restLocalPos = new THREE.Vector3(sx, 1.28, sz);
    const pieceHolder = new THREE.Group();
    pieceHolder.position.copy(restLocalPos);

    const pieceMesh = buildAcehPartMesh3D(part.id, bodyStyle, true);
    const baseScale =
      part.id === 'keureusang'
        ? 3.1
        : part.id === 'rencong_tersarung' || part.id === 'keris_penghulu_tersarung'
        ? 1.95
        : part.id === 'patam_dhoe' ||
          part.id === 'patam_dhoe_hijab' ||
          part.id === 'sortali_batak' ||
          part.id === 'sortali_batak_hijab' ||
          part.id === 'mahkota_aesan_gede' ||
          part.id === 'mahkota_aesan_gede_hijab' ||
          part.id === 'bando_baju_bodo' ||
          part.id === 'hiasan_hijab_bugis' ||
          part.id === 'saqpi_toraja' ||
          part.id === 'saqpi_hijab_toraja' ||
          part.id === 'mahkota_manguni_minahasa' ||
          part.id === 'mahkota_hijab_minahasa'
        ? 1.65
        : part.id === 'teratai_emas_palembang' ||
          part.id === 'selempang_pending_palembang' ||
          part.id === 'kandaure_toraja'
        ? 1.75
        : 1.48;
    pieceMesh.scale.setScalar(baseScale);
    pieceHolder.add(pieceMesh);

    const hitbox = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 12, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitbox.userData.attirePartId = part.id;
    pieceHolder.add(hitbox);

    // Tag all descendants too so tapping either hitbox or visible mesh works reliably
    pieceHolder.traverse((child) => {
      child.userData.attirePartId = part.id;
    });

    group.add(pieceHolder);
    displayPickRoots.push(pieceHolder);

    stands.push({
      partId: part.id,
      pieceHolder,
      restLocalPos,
      ringMat,
      ringMesh,
      doneBadge,
      hitbox,
      baseScale,
      returning: false,
    });
  });

  let draggingPartId: AcehAttirePartId | null = null;

  const startDrag = (partId: AcehAttirePartId): boolean => {
    const stand = stands.find((s) => s.partId === partId);
    if (!stand || !stand.pieceHolder.visible) return false;
    draggingPartId = partId;
    stand.returning = false;
    stand.pieceHolder.scale.setScalar(1.16);
    return true;
  };

  const updateDragWorldPos = (worldPos: THREE.Vector3) => {
    if (!draggingPartId) return;
    const stand = stands.find((s) => s.partId === draggingPartId);
    if (!stand) return;
    _tmpLocal.copy(worldPos);
    group.worldToLocal(_tmpLocal);
    stand.pieceHolder.position.x = THREE.MathUtils.clamp(_tmpLocal.x, -3.5, 3.5);
    stand.pieceHolder.position.y = THREE.MathUtils.clamp(_tmpLocal.y, 0.45, 2.75);
    stand.pieceHolder.position.z = THREE.MathUtils.clamp(_tmpLocal.z, -2.2, 2.6);
  };

  const endDragWithReturn = (partId?: AcehAttirePartId) => {
    const targetId = partId ?? draggingPartId;
    if (!targetId) return;
    const stand = stands.find((s) => s.partId === targetId);
    if (stand) {
      stand.returning = true;
    }
    if (draggingPartId === targetId) {
      draggingPartId = null;
    }
  };

  const resetPiecePosition = (partId: AcehAttirePartId) => {
    const stand = stands.find((s) => s.partId === partId);
    if (!stand) return;
    stand.returning = false;
    stand.pieceHolder.position.copy(stand.restLocalPos);
    stand.pieceHolder.scale.setScalar(1);
    if (draggingPartId === partId) {
      draggingPartId = null;
    }
  };

  const update = ({
    elapsed,
    dt,
    activePartId,
    selectedPartId,
    fittedPartIds,
  }: SanggarBusanaUpdateParams) => {
    const fittedSet = new Set(fittedPartIds);
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5.2);

    for (let i = 0; i < stands.length; i++) {
      const stand = stands[i];
      const isFitted = fittedSet.has(stand.partId);
      const isActive = activePartId === stand.partId;
      const isSelected = selectedPartId === stand.partId;
      const isDragging = draggingPartId === stand.partId;

      stand.pieceHolder.visible = !isFitted;
      stand.doneBadge.visible = isFitted;
      if (isFitted) {
        stand.doneBadge.rotation.y = elapsed * 2.1 + i;
        stand.doneBadge.position.y = 1.15 + Math.sin(elapsed * 3.0 + i) * 0.06;
        stand.ringMat.color.setHex(0x34d399);
        stand.ringMat.opacity = 0.55;
        stand.ringMesh.scale.setScalar(1);
        continue;
      }

      if (isSelected || isDragging) {
        stand.ringMat.color.setHex(0x38bdf8);
        stand.ringMat.opacity = 0.72 + pulse * 0.25;
        stand.ringMesh.scale.setScalar(1.1 + pulse * 0.08);
      } else if (isActive) {
        stand.ringMat.color.setHex(0xfacc15);
        stand.ringMat.opacity = 0.62 + pulse * 0.3;
        stand.ringMesh.scale.setScalar(1.04 + pulse * 0.1);
      } else {
        stand.ringMat.color.setHex(0xf59e0b);
        stand.ringMat.opacity = 0.22;
        stand.ringMesh.scale.setScalar(1);
      }

      if (isDragging) {
        stand.pieceHolder.rotation.y += dt * 1.4;
      } else if (stand.returning) {
        // Gentle slow glide back to display stand when dropped on wrong zone
        stand.pieceHolder.position.x = THREE.MathUtils.damp(
          stand.pieceHolder.position.x,
          stand.restLocalPos.x,
          4.2,
          dt
        );
        stand.pieceHolder.position.y = THREE.MathUtils.damp(
          stand.pieceHolder.position.y,
          stand.restLocalPos.y,
          4.2,
          dt
        );
        stand.pieceHolder.position.z = THREE.MathUtils.damp(
          stand.pieceHolder.position.z,
          stand.restLocalPos.z,
          4.2,
          dt
        );
        const s = THREE.MathUtils.damp(stand.pieceHolder.scale.x, 1, 5.5, dt);
        stand.pieceHolder.scale.setScalar(s);
        if (stand.pieceHolder.position.distanceToSquared(stand.restLocalPos) < 0.0025) {
          stand.pieceHolder.position.copy(stand.restLocalPos);
          stand.pieceHolder.scale.setScalar(1);
          stand.returning = false;
        }
      } else {
        const hoverLift = isSelected ? 0.16 : isActive ? 0.08 : 0;
        stand.pieceHolder.position.set(
          stand.restLocalPos.x,
          stand.restLocalPos.y + hoverLift + Math.sin(elapsed * 2.5 + i * 1.4) * 0.04,
          stand.restLocalPos.z
        );
        const targetScale = isSelected ? 1.15 : isActive ? 1.07 : 1.0;
        const nextScale = THREE.MathUtils.damp(stand.pieceHolder.scale.x, targetScale, 8, dt);
        stand.pieceHolder.scale.setScalar(nextScale);
        stand.pieceHolder.rotation.y = elapsed * (isActive || isSelected ? 1.1 : 0.45) + i * 0.8;
      }
    }
  };

  return {
    group,
    displayPickRoots,
    startDrag,
    updateDragWorldPos,
    endDragWithReturn,
    resetPiecePosition,
    getDraggingPartId: () => draggingPartId,
    update,
  };
}
