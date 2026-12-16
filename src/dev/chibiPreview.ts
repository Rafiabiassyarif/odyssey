/*
  Dev-only lineup of every chibi student variant (open http://localhost:3030/#chibi).
  Hash options: #chibi&tier=SMP&anim=walk&focus=3  (focus = index in the row, close-up).
*/
import * as THREE from 'three';
import { getVariantsForTier, type StudentAnimId } from '../data/characters';
import { buildChibiStudent, chibiHairForModel } from '../three/chibiStudent';
import type { SchoolTier } from '../types/game';

export function mountChibiPreview(root: HTMLElement) {
  const params = new URLSearchParams(location.hash.replace(/^#chibi&?/, ''));
  const tier = (params.get('tier') === 'SMP' ? 'SMP' : 'SD') as SchoolTier;
  const anim = (params.get('anim') ?? 'idle') as StudentAnimId | 'attack';
  const focus = params.get('focus');

  root.innerHTML = '';
  root.style.cssText = 'position:fixed;inset:0;background:#8EC9F0';
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#9FD4F5');
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#7FA36A', 1.6));
  const sun = new THREE.DirectionalLight('#FFF4DC', 2.2);
  sun.position.set(4, 8, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 6, bottom: -6 });
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshToonMaterial({ color: '#7CC46A' }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const all = getVariantsForTier(tier);
  const variants = focus !== null ? [all[Number(focus)]].filter(Boolean) : all;
  const mixers: THREE.AnimationMixer[] = [];
  const perRow = 6;
  const gap = 1.7;
  variants.forEach((v, i) => {
    const chibi = buildChibiStudent({
      tier,
      bodyStyle: v.bodyStyle,
      skin: v.skinTone,
      hair: v.hairColor,
      hairStyle: chibiHairForModel(v.kenneyModel, v.bodyStyle),
      accent: v.accent,
      accessory: v.accessory,
    });
    const s = (tier === 'SD' ? 2.16 : 2.32) / chibi.height;
    chibi.scene.scale.setScalar(s);
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    if (focus === null) chibi.scene.position.set((col - (perRow - 1) / 2) * gap, 0, row * -2.4);
    scene.add(chibi.scene);
    const mixer = new THREE.AnimationMixer(chibi.scene);
    const clip = chibi.animations.find((c) => c.name === anim) ?? chibi.animations[0];
    mixer.clipAction(clip).play();
    mixer.setTime(i * 0.37);
    mixers.push(mixer);
  });

  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 100);
  if (focus !== null) {
    camera.position.set(0.7, 1.75, 3.4);
    camera.lookAt(0, 1.3, 0);
  } else {
    camera.position.set(0, 4.2, 17);
    camera.lookAt(0, 1.0, -1.2);
  }

  const clock = new THREE.Clock();
  const tick = () => {
    const dt = clock.getDelta();
    mixers.forEach((m) => m.update(dt));
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  tick();
  addEventListener('hashchange', () => location.reload());
}
