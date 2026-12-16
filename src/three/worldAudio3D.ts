import * as THREE from 'three';
import { audioSettings } from '../utils/audioSettings';
import { formatStageAudioFolder, voiceEngine } from '../utils/voice';

export type AmbienceKind = 'ombak' | 'burung' | 'hujan' | 'pasar' | 'api_dapur';

export interface WorldAudio3DOptions {
  camera: THREE.Camera;
  scene: THREE.Scene;
  stageLevel: number;
  shorePos: THREE.Vector3;
  treesPos: THREE.Vector3;
  plazaPos: THREE.Vector3;
  kitchenPos?: THREE.Vector3 | null;
}

export interface WorldAudioUpdateParams {
  dt: number;
  isCharacterSpeaking: boolean;
  rainActive: boolean;
  cookingActive?: boolean;
}

export interface WorldAudio3DController {
  unlock: () => void;
  update: (params: WorldAudioUpdateParams) => void;
  stopAll: () => void;
  dispose: () => void;
}

/**
 * Generates clean, copyright-free procedural AudioBuffers inside the Three.js AudioListener
 * AudioContext when the developer has not yet uploaded custom .mp3 files into public/audio/suasana/
 * or public/audio/musik/. Zero external URLs, zero 404s, zero extra audio libraries.
 */
function createProceduralAmbienceBuffer(ctx: AudioContext, kind: AmbienceKind): AudioBuffer {
  const sr = ctx.sampleRate;
  const durationSec = kind === 'ombak' ? 6.0 : kind === 'burung' ? 5.0 : 4.0;
  const len = Math.floor(sr * durationSec);
  const buf = ctx.createBuffer(1, len, sr);
  const ch = buf.getChannelData(0);

  let lp1 = 0;
  let lp2 = 0;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const white = Math.random() * 2 - 1;
    // Crossfade edges smoothly for seamless looping
    const edgeFade =
      i < sr * 0.08
        ? i / (sr * 0.08)
        : i > len - sr * 0.08
        ? (len - i) / (sr * 0.08)
        : 1;

    if (kind === 'ombak') {
      // Slow coastal ocean surf swell
      lp1 += 0.045 * (white - lp1);
      lp2 += 0.018 * (lp1 - lp2);
      const swell = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin((t / durationSec) * Math.PI * 2));
      ch[i] = lp2 * 1.45 * swell * edgeFade;
    } else if (kind === 'hujan') {
      // Steady gentle tropical rain hiss
      lp1 += 0.22 * (white - lp1);
      const droplet = Math.random() > 0.9992 ? (Math.random() * 2 - 1) * 0.35 : 0;
      ch[i] = (lp1 * 0.42 + droplet) * edgeFade;
    } else if (kind === 'api_dapur') {
      // Warm kitchen hearth crackle & gentle wok simmer
      lp1 += 0.07 * (white - lp1);
      const crackle = Math.random() > 0.997 ? (Math.random() * 2 - 1) * 0.55 : 0;
      const flicker = 0.72 + 0.28 * Math.sin(t * 7.5);
      ch[i] = (lp1 * 0.65 * flicker + crackle * 0.45) * edgeFade;
    } else if (kind === 'pasar') {
      // Soft distant village/market murmur + gentle breeze
      lp1 += 0.06 * (white - lp1);
      lp2 += 0.025 * (lp1 - lp2);
      const hum = Math.sin(t * 118) * 0.02 + Math.sin(t * 176) * 0.015;
      const cadence = 0.6 + 0.4 * Math.sin(t * 2.1) * Math.cos(t * 1.3);
      ch[i] = (lp2 * 0.55 * cadence + hum * cadence) * edgeFade;
    } else {
      // Tropical birdsong chirps in the trees
      let sample = 0;
      const chirps = [0.65, 1.85, 2.15, 3.6, 4.1];
      for (let c = 0; c < chirps.length; c++) {
        const dt = t - chirps[c];
        if (dt >= 0 && dt < 0.16) {
          const env = Math.sin((dt / 0.16) * Math.PI);
          const freq = 2400 + (c % 2 === 0 ? 750 : -500) * (dt / 0.16);
          sample += Math.sin(2 * Math.PI * freq * dt) * env * 0.14;
        }
      }
      lp1 += 0.03 * (white - lp1);
      ch[i] = (sample + lp1 * 0.08) * edgeFade;
    }
  }
  return buf;
}

/**
 * Generates a calm, gentle looping regional pentatonic ambient pad (copyright-free Web Audio
 * synthesis) used as the placeholder regional music layer until the user uploads public/audio/musik/stageXX.mp3.
 */
function createProceduralRegionalMusicBuffer(ctx: AudioContext, stageLevel: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const durationSec = 8.0;
  const len = Math.floor(sr * durationSec);
  const buf = ctx.createBuffer(1, len, sr);
  const ch = buf.getChannelData(0);

  // Pelog / Slendro / Nusantara pentatonic palettes varied gently by island stage
  const scales: number[][] = [
    [293.66, 329.63, 369.99, 440.0, 493.88, 587.33], // Sumatra / Aceh warm D-pentatonic
    [261.63, 293.66, 329.63, 392.0, 440.0, 523.25], // Java / Bali calm slendro-like
    [246.94, 293.66, 329.63, 369.99, 440.0, 493.88], // Kalimantan / Sulawesi
    [277.18, 329.63, 369.99, 415.3, 493.88, 554.37], // Nusa Tenggara / Maluku / Papua
  ];
  const scale = scales[(Math.max(1, stageLevel) - 1) % scales.length];
  const pattern = [0, 2, 3, 5, 3, 2, 4, 1];
  const stepDur = durationSec / pattern.length;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const stepIdx = Math.min(pattern.length - 1, Math.floor(t / stepDur));
    const localT = t - stepIdx * stepDur;
    const freq = scale[pattern[stepIdx]];
    const droneFreq = scale[0] * 0.5;

    const noteEnv = Math.exp(-localT * 2.4) * Math.min(1, localT / 0.04);
    const note =
      (Math.sin(2 * Math.PI * freq * t) * 0.065 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.018) *
      noteEnv;
    const drone = Math.sin(2 * Math.PI * droneFreq * t) * 0.025;

    const edgeFade =
      i < sr * 0.12
        ? i / (sr * 0.12)
        : i > len - sr * 0.12
        ? (len - i) / (sr * 0.12)
        : 1;

    ch[i] = (note + drone) * edgeFade;
  }
  return buf;
}

/**
 * Builds Three.js built-in spatial world audio (AudioListener + Audio + PositionalAudio)
 * for the currently played stage ONLY:
 * - Directional PositionalAudio sources (ombak, burung, pasar, api_dapur)
 * - Atmospheric rain layer (hujan) + regional music slot (musik)
 * - Smooth automatic ducking whenever a character speaks
 * - Auto-stops on scene exit, unmount, or browser tab switch
 */
export function createWorldAudio3D({
  camera,
  scene,
  stageLevel,
  shorePos,
  treesPos,
  plazaPos,
  kitchenPos,
}: WorldAudio3DOptions): WorldAudio3DController {
  const listener = new THREE.AudioListener();
  camera.add(listener);

  const audioLoader = new THREE.AudioLoader();
  const anchors: THREE.Object3D[] = [];
  const allAudioNodes: (THREE.Audio | THREE.PositionalAudio)[] = [];

  let disposed = false;
  let unlocked = false;
  let duckMultiplier = 1.0;
  let rainMix = 0.0;

  const createPositionalEmitter = (
    kind: AmbienceKind,
    pos: THREE.Vector3,
    refDistance: number,
    rolloff: number,
    baseVol: number
  ) => {
    const anchor = new THREE.Object3D();
    anchor.name = `world_audio_${kind}`;
    anchor.position.copy(pos);
    scene.add(anchor);
    anchors.push(anchor);

    const pAudio = new THREE.PositionalAudio(listener);
    pAudio.setRefDistance(refDistance);
    pAudio.setMaxDistance(refDistance * 6);
    pAudio.setRolloffFactor(rolloff);
    pAudio.setLoop(true);
    pAudio.setVolume(0);
    anchor.add(pAudio);
    allAudioNodes.push(pAudio);

    const filePath = `suasana/${kind}.mp3`;
    if (voiceEngine.hasAudioFile(filePath)) {
      audioLoader.load(
        voiceEngine.getAudioUrl(filePath),
        (buffer) => {
          if (disposed) return;
          pAudio.setBuffer(buffer);
          if (unlocked && !pAudio.isPlaying && !audioSettings.get().muted) {
            pAudio.play();
          }
        },
        undefined,
        () => {
          if (disposed) return;
          pAudio.setBuffer(createProceduralAmbienceBuffer(listener.context, kind));
          if (unlocked && !pAudio.isPlaying && !audioSettings.get().muted) {
            pAudio.play();
          }
        }
      );
    } else {
      pAudio.setBuffer(createProceduralAmbienceBuffer(listener.context, kind));
    }

    return { node: pAudio, baseVol };
  };

  // Directional PositionalAudio sources placed at their real 3D coordinates!
  const ombak = createPositionalEmitter('ombak', shorePos, 15, 1.05, 0.32);
  const burung = createPositionalEmitter('burung', treesPos, 12, 1.15, 0.28);
  const pasar = createPositionalEmitter('pasar', plazaPos, 9, 1.35, 0.22);
  const apiDapur = kitchenPos
    ? createPositionalEmitter('api_dapur', kitchenPos, 6.5, 1.55, 0.38)
    : null;

  // Non-directional rain layer (smoothly fades in during Rumoh Aceh rain demonstration)
  const hujanNode = new THREE.Audio(listener);
  hujanNode.setLoop(true);
  hujanNode.setVolume(0);
  allAudioNodes.push(hujanNode);
  if (voiceEngine.hasAudioFile('suasana/hujan.mp3')) {
    audioLoader.load(
      voiceEngine.getAudioUrl('suasana/hujan.mp3'),
      (buf) => {
        if (!disposed) {
          hujanNode.setBuffer(buf);
          if (unlocked && !hujanNode.isPlaying && !audioSettings.get().muted) hujanNode.play();
        }
      },
      undefined,
      () => {
        if (!disposed) hujanNode.setBuffer(createProceduralAmbienceBuffer(listener.context, 'hujan'));
      }
    );
  } else {
    hujanNode.setBuffer(createProceduralAmbienceBuffer(listener.context, 'hujan'));
  }

  // Regional Music Slot (loaded ONLY for the currently played stage!)
  const musicNode = new THREE.Audio(listener);
  musicNode.setLoop(true);
  musicNode.setVolume(0);
  allAudioNodes.push(musicNode);

  const stageFolder = formatStageAudioFolder(stageLevel);
  const musicPath = `musik/${stageFolder}.mp3`;
  if (voiceEngine.hasAudioFile(musicPath)) {
    audioLoader.load(
      voiceEngine.getAudioUrl(musicPath),
      (buf) => {
        if (!disposed) {
          musicNode.setBuffer(buf);
          if (unlocked && !musicNode.isPlaying && !audioSettings.get().muted) musicNode.play();
        }
      },
      undefined,
      () => {
        if (!disposed) {
          musicNode.setBuffer(createProceduralRegionalMusicBuffer(listener.context, stageLevel));
        }
      }
    );
  } else {
    musicNode.setBuffer(createProceduralRegionalMusicBuffer(listener.context, stageLevel));
  }

  const startAllReadyNodes = () => {
    if (disposed || audioSettings.getEffectiveMusicVolume() <= 0.001) return;
    if (listener.context.state === 'suspended') {
      listener.context.resume().catch(() => {});
    }
    allAudioNodes.forEach((node) => {
      if (node.buffer && !node.isPlaying) {
        try {
          node.play();
        } catch {
          // Wait for next user interaction if autoplay blocked
        }
      }
    });
  };

  const stopAll = () => {
    allAudioNodes.forEach((node) => {
      if (node.isPlaying) {
        try {
          node.pause();
        } catch {
          // ignore
        }
      }
      node.setVolume(0);
    });
    if (listener.context.state === 'running') {
      listener.context.suspend().catch(() => {});
    }
  };

  const unsubStopAll = audioSettings.onStopAll(() => {
    stopAll();
  });

  const unlock = () => {
    if (disposed) return;
    unlocked = true;
    startAllReadyNodes();
  };

  const update = ({ dt, isCharacterSpeaking, rainActive, cookingActive }: WorldAudioUpdateParams) => {
    if (disposed) return;
    const effMusic = audioSettings.getEffectiveMusicVolume();
    if (effMusic <= 0.001) {
      allAudioNodes.forEach((node) => {
        if (node.getVolume() > 0.001) node.setVolume(0);
      });
      return;
    }

    if (unlocked) {
      startAllReadyNodes();
    }

    // Smooth automatic ducking: lower music & world ambience to 22% while any character speaks!
    const targetDuck = isCharacterSpeaking ? 0.22 : 1.0;
    duckMultiplier = THREE.MathUtils.damp(duckMultiplier, targetDuck, 6.5, dt);

    const targetRain = rainActive ? 1.0 : 0.0;
    rainMix = THREE.MathUtils.damp(rainMix, targetRain, 3.8, dt);

    const masterAmbience = effMusic * duckMultiplier;

    ombak.node.setVolume(ombak.baseVol * masterAmbience);
    burung.node.setVolume(burung.baseVol * (1 - rainMix * 0.7) * masterAmbience);
    pasar.node.setVolume(pasar.baseVol * masterAmbience);
    if (apiDapur) {
      const kitchenBoost = cookingActive ? 1.35 : 0.9;
      apiDapur.node.setVolume(apiDapur.baseVol * kitchenBoost * masterAmbience);
    }
    hujanNode.setVolume(0.42 * rainMix * masterAmbience);
    musicNode.setVolume(0.34 * masterAmbience);
  };

  const dispose = () => {
    disposed = true;
    unsubStopAll();
    allAudioNodes.forEach((node) => {
      try {
        if (node.isPlaying) node.stop();
        node.disconnect();
      } catch {
        // ignore
      }
    });
    anchors.forEach((a) => scene.remove(a));
    camera.remove(listener);
  };

  return {
    unlock,
    update,
    stopAll,
    dispose,
  };
}
