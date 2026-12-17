import * as THREE from 'three';
import {
  PMREMGenerator as WebGPUPMREMGenerator,
  RenderPipeline,
  WebGPURenderer,
} from 'three/webgpu';
import { pass } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ArcId } from '../types/game';
import {
  createFpsDowngradeMonitor,
  graphicsSettings,
  type GraphicsQuality,
} from '../utils/graphicsSettings';

let cachedSoftwareGl: boolean | null = null;
let cachedWebGpuSupported: boolean | null = null;

export function isSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    cachedSoftwareGl = true;
  }
  return cachedSoftwareGl;
}

/**
 * Detects whether native hardware WebGPU (`navigator.gpu`) is available.
 * Avoids software WebGL environments so headless/CPU rendering stays fast and stable.
 */
export function isWebGPUAvailable(): boolean {
  if (cachedWebGpuSupported !== null) return cachedWebGpuSupported;
  if (typeof navigator === 'undefined' || isSoftwareWebGL()) {
    cachedWebGpuSupported = false;
    return false;
  }
  cachedWebGpuSupported = 'gpu' in navigator && !!(navigator as Navigator & { gpu?: unknown }).gpu;
  return cachedWebGpuSupported;
}

export interface StudioRendererLike {
  domElement: HTMLCanvasElement;
  toneMapping: THREE.ToneMapping;
  toneMappingExposure: number;
  shadowMap: { enabled: boolean; type?: THREE.ShadowMapType };
  setPixelRatio: (ratio: number) => void;
  setSize: (w: number, h: number) => void;
  render: (scene: THREE.Scene, camera: THREE.Camera) => void;
  compile?: (scene: THREE.Scene, camera: THREE.Camera) => void;
  dispose: () => void;
  getMaxAnisotropy?: () => number;
  capabilities?: { getMaxAnisotropy: () => number };
  getContext?: () => WebGLRenderingContext | WebGL2RenderingContext;
}

export interface ThreeStudioContext {
  renderer: StudioRendererLike;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  isSoftwareGl: boolean;
  isWebGpu: boolean;
  envTexture: THREE.Texture | null;
  /** Safe unified render call (uses WebGPU RenderPipeline + Bloom when ready, or WebGLRenderer) */
  render: () => void;
  setSize: (width: number, height: number) => void;
  applyQuality: (quality: GraphicsQuality) => void;
  dispose: () => void;
}

export function createStudioContext(
  container: HTMLElement,
  fov = 48,
  near = 0.1,
  far = 260,
  options?: { enableBloom?: boolean; bloomStrength?: number; enableAutoDowngrade?: boolean }
): ThreeStudioContext {
  const isSoft = isSoftwareWebGL();
  const useWebGpu = isWebGPUAvailable();
  let curWidth = Math.max(container.clientWidth, 320);
  let curHeight = Math.max(container.clientHeight, 240);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, curWidth / curHeight, near, far);
  const initialPreset = graphicsSettings.getPreset();
  const fpsMonitor =
    options?.enableAutoDowngrade === false
      ? null
      : createFpsDowngradeMonitor(isSoft);
  let lastRenderStartMs = 0;

  const computePixelRatio = (q: GraphicsQuality) => {
    const preset = graphicsSettings.getPreset(q);
    if (isSoft) return 1;
    return Math.min(window.devicePixelRatio || 1, preset.maxPixelRatio);
  };

  const webgpuRenderer: WebGPURenderer | null = (() => {
    if (!useWebGpu) return null;
    try {
      return new WebGPURenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      cachedWebGpuSupported = false;
      return null;
    }
  })();

  if (webgpuRenderer) {
    webgpuRenderer.outputColorSpace = THREE.SRGBColorSpace;
    webgpuRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    webgpuRenderer.toneMappingExposure = 1.08;
    webgpuRenderer.setPixelRatio(computePixelRatio(initialPreset.id));
    webgpuRenderer.setSize(curWidth, curHeight);
    webgpuRenderer.shadowMap.enabled = initialPreset.shadows;
    webgpuRenderer.domElement.style.display = 'block';
    webgpuRenderer.domElement.style.width = '100%';
    webgpuRenderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(webgpuRenderer.domElement);

    let ready = false;
    let disposed = false;
    let envTex: THREE.Texture | null = null;
    let pipeline: RenderPipeline | null = null;
    let bloomActive = initialPreset.bloom && options?.enableBloom !== false;

    const applyQuality = (quality: GraphicsQuality) => {
      if (disposed) return;
      const preset = graphicsSettings.getPreset(quality);
      webgpuRenderer.setPixelRatio(computePixelRatio(quality));
      webgpuRenderer.setSize(curWidth, curHeight);
      webgpuRenderer.shadowMap.enabled = preset.shadows;
      bloomActive = preset.bloom && options?.enableBloom !== false && !!pipeline;
      fpsMonitor?.resetWarmup(2200);
    };

    const unsubQuality = graphicsSettings.subscribe((next) => {
      applyQuality(next.quality);
    });

    const ctxObj: ThreeStudioContext = {
      renderer: webgpuRenderer as unknown as StudioRendererLike,
      scene,
      camera,
      isSoftwareGl: false,
      isWebGpu: true,
      envTexture: null,
      render: () => {
        if (disposed || !ready) return;
        const t0 = performance.now();
        const deltaMs = lastRenderStartMs > 0 ? t0 - lastRenderStartMs : 16;
        lastRenderStartMs = t0;
        if (pipeline && bloomActive) {
          pipeline.render();
        } else {
          webgpuRenderer.render(scene, camera);
        }
        fpsMonitor?.recordFrame(deltaMs, performance.now() - t0);
      },
      setSize: (w: number, h: number) => {
        if (disposed) return;
        curWidth = Math.max(w, 1);
        curHeight = Math.max(h, 1);
        webgpuRenderer.setSize(curWidth, curHeight);
      },
      applyQuality,
      dispose: () => {
        disposed = true;
        ready = false;
        unsubQuality();
        scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.geometry?.dispose();
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              if (!m) return;
              const std = m as THREE.MeshStandardMaterial;
              std.map?.dispose();
              std.roughnessMap?.dispose();
              std.bumpMap?.dispose();
              m.dispose();
            });
          }
        });
        envTex?.dispose();
        webgpuRenderer.dispose();
        if (webgpuRenderer.domElement.parentNode === container) {
          container.removeChild(webgpuRenderer.domElement);
        }
      },
    };

    // Async WebGPU initialization: PMREM RoomEnvironment + RenderPipeline Bloom
    void webgpuRenderer
      .init()
      .then(() => {
        if (disposed) return;

        // Studio PBR environment reflection via WebGPU PMREMGenerator
        try {
          const pmrem = new WebGPUPMREMGenerator(webgpuRenderer);
          envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
          scene.environment = envTex;
          scene.environmentIntensity = 0.72;
          ctxObj.envTexture = envTex;
          pmrem.dispose();
        } catch {
          // Non-fatal if PMREM fails on an exotic GPU adapter
        }

        // Native WebGPU RenderPipeline with subtle Bloom on bright emissives (crystals, lanterns, VFX)
        if (options?.enableBloom !== false) {
          try {
            const rp = new RenderPipeline(webgpuRenderer);
            const scenePass = pass(scene, camera);
            const sceneColor = scenePass.getTextureNode('output');
            const bloomPass = bloom(
              sceneColor,
              options?.bloomStrength ?? 0.24,
              0.42,
              0.88
            );
            rp.outputNode = sceneColor.add(bloomPass);
            pipeline = rp;
            bloomActive = graphicsSettings.getPreset().bloom;
          } catch {
            pipeline = null;
            bloomActive = false;
          }
        }

        ready = true;
        fpsMonitor?.resetWarmup(2600);
      })
      .catch(() => {
        // If WebGPU adapter fails at runtime, mark unavailable for future mounts
        cachedWebGpuSupported = false;
      });

    return ctxObj;
  }

  // Proven WebGL2 fallback path (always active on software WebGL or non-WebGPU browsers)
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoft && initialPreset.id !== 'rendah',
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(computePixelRatio(initialPreset.id));
  renderer.setSize(curWidth, curHeight);
  renderer.shadowMap.enabled = !isSoft && initialPreset.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  scene.environmentIntensity = 0.72;
  pmrem.dispose();

  let disposed = false;

  const applyQuality = (quality: GraphicsQuality) => {
    if (disposed) return;
    const preset = graphicsSettings.getPreset(quality);
    renderer.setPixelRatio(computePixelRatio(quality));
    renderer.setSize(curWidth, curHeight);
    renderer.shadowMap.enabled = !isSoft && preset.shadows;
    fpsMonitor?.resetWarmup(2200);
  };

  const unsubQuality = graphicsSettings.subscribe((next) => {
    applyQuality(next.quality);
  });

  const handleContextLost = (e: Event) => {
    e.preventDefault();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
  // three.js memulihkan state GL sendiri; kita hanya pasang ulang ukuran & kualitas
  // agar kanvas tidak tertinggal blank/kecil setelah konteks pulih (mis. tab dibuka lagi di HP).
  const handleContextRestored = () => {
    if (disposed) return;
    applyQuality(graphicsSettings.get().quality);
  };
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

  const dispose = () => {
    disposed = true;
    unsubQuality();
    renderer.domElement.removeEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored, false);
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m) return;
          const std = m as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.roughnessMap?.dispose();
          std.bumpMap?.dispose();
          m.dispose();
        });
      }
    });
    envTexture.dispose();
    renderer.dispose();
    // Lepas konteks WebGL segera; HP membatasi jumlah konteks aktif (layar hitam setelah beberapa stage).
    renderer.forceContextLoss();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    renderer: renderer as unknown as StudioRendererLike,
    scene,
    camera,
    isSoftwareGl: isSoft,
    isWebGpu: false,
    envTexture,
    render: () => {
      if (disposed) return;
      const t0 = performance.now();
      const deltaMs = lastRenderStartMs > 0 ? t0 - lastRenderStartMs : 16;
      lastRenderStartMs = t0;
      renderer.render(scene, camera);
      fpsMonitor?.recordFrame(deltaMs, performance.now() - t0);
    },
    setSize: (w: number, h: number) => {
      if (disposed) return;
      curWidth = Math.max(w, 1);
      curHeight = Math.max(h, 1);
      renderer.setSize(curWidth, curHeight);
    },
    applyQuality,
    dispose,
  };
}

/**
 * Paced loop helper: native rAF on hardware WebGPU/WebGL, fenceSync pacing on Software WebGL.
 */
export function scheduleNextFrame(
  renderer: StudioRendererLike,
  isSoftwareGl: boolean,
  cb: () => void,
  setHandle: (id: number, isTimeout: boolean) => void
) {
  if (!isSoftwareGl) {
    setHandle(window.requestAnimationFrame(cb), false);
    return;
  }
  const gl = renderer.getContext?.() as WebGL2RenderingContext | undefined;
  if (!gl || typeof gl.fenceSync !== 'function') {
    setHandle(window.setTimeout(cb, 85), true);
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    if (!sync) {
      setHandle(window.setTimeout(cb, 80), true);
      return;
    }
    const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (status === gl.UNSIGNALED) {
      setHandle(window.setTimeout(poll, 5), true);
    } else {
      gl.deleteSync(sync);
      setHandle(window.setTimeout(cb, 80), true);
    }
  };
  setHandle(window.setTimeout(poll, 5), true);
}

/**
 * Procedural sunlit sky dome + warm/cool 3-point outdoor lighting rig + horizon fog.
 */
export function setupBiomeAtmosphere(
  scene: THREE.Scene,
  arcId: ArcId | 'studio' | 'worldmap',
  shadowRange = 28,
  fogDensity?: number,
  stageLevel?: number
): { sunLight: THREE.DirectionalLight } {
  const palette: Record<
    string,
    { top: string; mid: string; horizon: string; fog: number; sunColor: number; hemiSky: number; hemiGround: number }
  > = {
    pantai_cakrawala: {
      top: '#0D5FB8',
      mid: '#3AA6EB',
      horizon: '#B8ECFF',
      fog: 0x9de2fb,
      sunColor: 0xfff4d6,
      hemiSky: 0x7dd3fc,
      hemiGround: 0x3b6e4c,
    },
    gurun_aksara: {
      top: '#1A69BA',
      mid: '#5BB3EA',
      horizon: '#D6F0D8',
      fog: 0xc6ebd4,
      sunColor: 0xfff3d4,
      hemiSky: 0x8ed4fc,
      hemiGround: 0x3f7344,
    },
    kota_kanal: {
      top: '#1255A6',
      mid: '#4BA4E6',
      horizon: '#C6EBFF',
      fog: 0xb6e3fa,
      sunColor: 0xfff6e0,
      hemiSky: 0x7dd3fc,
      hemiGround: 0x475569,
    },
    benteng_awan: {
      top: '#0A62BA',
      mid: '#38B7F0',
      horizon: '#BFF5F4',
      fog: 0xa4edf2,
      sunColor: 0xfff7df,
      hemiSky: 0x8be2fc,
      hemiGround: 0x267458,
    },
    worldmap: {
      top: '#0E51A8',
      mid: '#38A2E8',
      horizon: '#BCEEFF',
      fog: 0x98dcf7,
      sunColor: 0xfff5db,
      hemiSky: 0x7dd3fc,
      hemiGround: 0x0c4a6e,
    },
    studio: {
      top: '#0F2544',
      mid: '#15345E',
      horizon: '#0B192C',
      fog: 0x0b192c,
      sunColor: 0xfff3d8,
      hemiSky: 0x7dd3fc,
      hemiGround: 0x1e293b,
    },
  };

  const stageAtmosphere: Record<
    number,
    { top: string; mid: string; horizon: string; fog: number; sunColor: number; hemiSky: number; hemiGround: number }
  > = {
    6: {
      // Yogyakarta: sawah & Gunung Merapi
      top: '#1766B8',
      mid: '#58B4EB',
      horizon: '#D4F2D9',
      fog: 0xc8ebd6,
      sunColor: 0xfff5d8,
      hemiSky: 0x8fd6fc,
      hemiGround: 0x3d7442,
    },
    7: {
      // Jawa Timur: lautan pasir & Gunung Bromo
      top: '#1E5AA8',
      mid: '#6BA9DF',
      horizon: '#F0D5AC',
      fog: 0xe2cfa9,
      sunColor: 0xffe2b4,
      hemiSky: 0x9acaf7,
      hemiGround: 0x6f5e4a,
    },
    8: {
      // Bali: sawah terasering
      top: '#0E64BD',
      mid: '#49B5EE',
      horizon: '#CCF4DF',
      fog: 0xbcedda,
      sunColor: 0xfff6da,
      hemiSky: 0x82d8fc,
      hemiGround: 0x3d7e40,
    },
    9: {
      // Lombok: Gunung Rinjani
      top: '#135DB5',
      mid: '#56AEE8',
      horizon: '#D5ECFA',
      fog: 0xc5e6f5,
      sunColor: 0xfff3d4,
      hemiSky: 0x8fd2fc,
      hemiGround: 0x457544,
    },
    10: {
      // NTT: sabana
      top: '#1869BD',
      mid: '#6DBCE8',
      horizon: '#F4E2B6',
      fog: 0xe6d6ad,
      sunColor: 0xffebb8,
      hemiSky: 0x99d2f7,
      hemiGround: 0x89783c,
    },
    16: {
      // Bunaken: laut & terumbu
      top: '#085BB2',
      mid: '#2FAEEB',
      horizon: '#B5F2FC',
      fog: 0x9be9f7,
      sunColor: 0xfff6dc,
      hemiSky: 0x7ee2fc,
      hemiGround: 0x227874,
    },
    17: {
      // Maluku: laut & terumbu
      top: '#095FB5',
      mid: '#34B3EC',
      horizon: '#BDF4FA',
      fog: 0xa2ebf6,
      sunColor: 0xfff5db,
      hemiSky: 0x82e2fc,
      hemiGround: 0x267565,
    },
    18: {
      // Raja Ampat: pulau karst
      top: '#0A62BA',
      mid: '#38B7F0',
      horizon: '#BFF5F4',
      fog: 0xa4edf2,
      sunColor: 0xfff7df,
      hemiSky: 0x86e6fc,
      hemiGround: 0x247350,
    },
    19: {
      // Lembah Baliem: pegunungan & lembah
      top: '#1B57A3',
      mid: '#6CAEE6',
      horizon: '#DCEEF8',
      fog: 0xcde4f2,
      sunColor: 0xfff4e0,
      hemiSky: 0xa3d4f8,
      hemiGround: 0x356944,
    },
    20: {
      // Asmat / Merauke: rawa & sungai
      top: '#1661AA',
      mid: '#55A9DB',
      horizon: '#CEEBD8',
      fog: 0xbde0cf,
      sunColor: 0xfff1cf,
      hemiSky: 0x8ad0f0,
      hemiGround: 0x326144,
    },
  };

  const cfg =
    (stageLevel !== undefined ? stageAtmosphere[stageLevel] : undefined) ??
    palette[arcId] ??
    palette.pantai_cakrawala;

  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, cfg.top);
    grad.addColorStop(0.48, cfg.mid);
    grad.addColorStop(0.72, cfg.horizon);
    grad.addColorStop(1, cfg.horizon);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 256);
  }
  const skyTex = new THREE.CanvasTexture(canvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = skyTex;

  if (arcId !== 'studio') {
    const defaultDensity = arcId === 'worldmap' ? 0.0044 : 0.0072;
    scene.fog = new THREE.FogExp2(cfg.fog, fogDensity ?? defaultDensity);
  }

  // 1. Warm Key Sun Light
  const qualityPreset = graphicsSettings.getPreset();
  const shadowsOn = qualityPreset.shadows && !isSoftwareWebGL();
  const sunLight = new THREE.DirectionalLight(cfg.sunColor, 2.05);
  sunLight.position.set(28, 44, 24);
  sunLight.castShadow = shadowsOn;
  sunLight.shadow.mapSize.set(qualityPreset.shadowMapSize, qualityPreset.shadowMapSize);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = Math.max(120, shadowRange * 3.2);
  sunLight.shadow.camera.left = -shadowRange;
  sunLight.shadow.camera.right = shadowRange;
  sunLight.shadow.camera.top = shadowRange;
  sunLight.shadow.camera.bottom = -shadowRange;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  // 2. Cool Sky / Warm Ground Hemisphere Fill
  const hemiLight = new THREE.HemisphereLight(cfg.hemiSky, cfg.hemiGround, 1.05);
  scene.add(hemiLight);

  // 3. Rim Backlight for crisp anime/JRPG silhouette edge highlight
  const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.72);
  rimLight.position.set(-16, 12, -18);
  scene.add(rimLight);

  return { sunLight };
}

/**
 * Keeps sun shadows and decorative scene props synchronized with GraphicsQuality presets.
 */
export function bindSceneGraphicsQuality(
  ctx: ThreeStudioContext,
  sunLight: THREE.DirectionalLight,
  decorativeProps: THREE.Object3D[]
): () => void {
  return graphicsSettings.subscribe((state) => {
    const preset = graphicsSettings.getPreset(state.quality);
    sunLight.castShadow = preset.shadows && !ctx.isSoftwareGl;
    for (let i = 0; i < decorativeProps.length; i++) {
      decorativeProps[i].visible = preset.decorativeProps;
    }
  });
}

/**
 * Soft radial contact shadow plane so grounded actors never appear floating.
 */
export function createContactShadow(radius = 1.0): THREE.Mesh {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.62)');
    grad.addColorStop(0.6, 'rgba(2, 6, 23, 0.25)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.025;
  return mesh;
}

/**
 * Procedural high-anisotropy ground tile texture tailored to each Odyssey island biome.
 */
export function createGroundTexture(
  renderer: StudioRendererLike,
  kind:
    | 'grass_sand'
    | 'desert_stone'
    | 'canal_cobble'
    | 'sky_marble'
    | 'ocean'
    | 'volcanic_sand'
    | 'savanna_grass'
    | 'wetland_moss'
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (kind === 'grass_sand') {
    ctx.fillStyle = '#4B9A53';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 480; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(134, 239, 172, 0.26)' : i % 3 === 1 ? 'rgba(22, 101, 52, 0.22)' : 'rgba(250, 204, 21, 0.1)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 5 + Math.random() * 10, 3 + Math.random() * 8);
    }
  } else if (kind === 'volcanic_sand') {
    ctx.fillStyle = '#9A8C77';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 520; i++) {
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(120, 108, 92, 0.34)'
          : i % 3 === 1
          ? 'rgba(205, 192, 170, 0.24)'
          : 'rgba(68, 60, 52, 0.22)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 6 + Math.random() * 14, 2 + Math.random() * 4);
    }
  } else if (kind === 'savanna_grass') {
    ctx.fillStyle = '#B8A554';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 460; i++) {
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(226, 208, 122, 0.28)'
          : i % 3 === 1
          ? 'rgba(122, 134, 62, 0.26)'
          : 'rgba(146, 114, 48, 0.2)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 5 + Math.random() * 10, 3 + Math.random() * 7);
    }
  } else if (kind === 'wetland_moss') {
    ctx.fillStyle = '#3F7F49';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 440; i++) {
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(30, 95, 76, 0.3)'
          : i % 3 === 1
          ? 'rgba(102, 166, 98, 0.25)'
          : 'rgba(92, 74, 48, 0.18)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 6 + Math.random() * 12, 4 + Math.random() * 8);
    }
  } else if (kind === 'desert_stone') {
    ctx.fillStyle = '#DFB16B';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(146, 64, 14, 0.3)';
    ctx.lineWidth = 3;
    for (let y = 0; y < size; y += 64) {
      for (let x = 0; x < size; x += 64) {
        const offset = (y / 64) % 2 === 0 ? 0 : 32;
        ctx.strokeRect((x + offset) % size, y, 64, 64);
      }
    }
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 243, 199, 0.22)' : 'rgba(180, 83, 9, 0.14)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 5, 5);
    }
  } else if (kind === 'canal_cobble') {
    ctx.fillStyle = '#C7C1B2';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.36)';
    ctx.lineWidth = 2.5;
    for (let y = 0; y < size; y += 32) {
      for (let x = 0; x < size; x += 48) {
        const offset = (y / 32) % 2 === 0 ? 0 : 24;
        ctx.fillStyle = (x + y) % 64 === 0 ? '#D8D1C1' : '#BFB8A6';
        ctx.fillRect((x + offset) % size, y, 44, 28);
        ctx.strokeRect((x + offset) % size, y, 44, 28);
      }
    }
  } else if (kind === 'sky_marble') {
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.48)';
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, size - 12, size - 12);
    ctx.strokeRect(24, 24, size - 48, size - 48);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 68, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#0D8ECF';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(186, 230, 253, 0.28)' : 'rgba(14, 116, 144, 0.26)';
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * size,
        Math.random() * size,
        14 + Math.random() * 26,
        3 + Math.random() * 4,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  const maxAniso =
    typeof renderer.getMaxAnisotropy === 'function'
      ? renderer.getMaxAnisotropy()
      : renderer.capabilities?.getMaxAnisotropy?.() ?? 4;
  tex.anisotropy = Math.min(8, Math.max(1, maxAniso));
  return tex;
}
