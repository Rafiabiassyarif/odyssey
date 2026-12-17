import type { BodyStyle } from '../types/game';
import { cariPemeranSuara, getGenderPemeran } from '../data/pemeranSuara';
import { audioSettings } from './audioSettings';
import { soundFx } from './sound';
import { contentStageOf } from '../data/stageContent';

export type VoiceGender = 'male' | 'female';

export type VoiceSpeakerRole =
  | 'hero'
  | 'friend'
  | 'mentor'
  | 'guide'
  | 'chef'
  | 'enemy'
  | 'boss'
  | 'narrator';

export type VoiceEmotionTone =
  | 'neutral'
  | 'happy'
  | 'warm'
  | 'excited'
  | 'proud'
  | 'worried'
  | 'sad'
  | 'angry'
  | 'surprised';

export type VoicePlaybackEngine = 'file' | 'browser' | 'subtitle_sfx';

export interface SpeakOptions {
  /** Stable character name or unique ID to lock one consistent voice timbre across all dialogue lines. */
  speakerId?: string;
  role?: VoiceSpeakerRole;
  gender?: VoiceGender;
  emotion?: VoiceEmotionTone;
  /** Audio file ID matching public/audio/naskah.csv (e.g. "stage01/s01_salam_awal" or "s01_salam_awal"). */
  audioId?: string;
  /** Active stage number (1..20) used to resolve stageXX/<audioId>.mp3 and stage MP3 inventory. */
  stageLevel?: number;
  /** Deprecated legacy field kept for backward compatibility (per-sentence selection is now always used). */
  sceneKey?: string;
  /** Deprecated legacy flag kept for backward compatibility (all audio is already local/offline — zero AI calls). */
  localOnly?: boolean;
  /** Kalimat ini belum punya MP3: tetap bacakan dengan suara browser walau stage sudah punya MP3 lain. */
  browserFallback?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

export interface SpeakSequenceItem {
  text: string;
  options: SpeakOptions;
}

export interface ActiveVoiceMeta {
  speaking: boolean;
  gender: VoiceGender;
  voiceName: string;
  engine: VoicePlaybackEngine;
}

export interface VoicePlaybackState {
  speaking: boolean;
  paused: boolean;
  /** Normalized 0..1 audio playback position used to sync subtitles, mouth, and body gestures */
  progress: number;
  currentTimeSec: number;
  durationSec: number;
  /** 0..1 animated lip-sync amplitude (0 when paused or silent) */
  mouthLevel: number;
  engine: VoicePlaybackEngine;
  speakerId: string;
  gender: VoiceGender;
  role: VoiceSpeakerRole;
  audioId?: string;
  text: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string; readonly confidence: number };
}

interface SpeechRecognitionEventLike {
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

interface LockedCharacterVoice {
  gender: VoiceGender;
  role: VoiceSpeakerRole;
  displayLabel: string;
  /** Warna suara khas tokoh untuk TTS browser (dari kode suara, usia & kecepatan pemeran). */
  pitchShift?: number;
  rateMul?: number;
}

/** Offset nada per kode suara (M1..M5 / F1..F5) agar tokoh sejenis kelamin tidak terdengar kembar. */
const VOICE_CODE_PITCH_SHIFT = [-0.09, -0.04, 0.0, 0.05, 0.1];

function computeCharacterTimbre(
  key: string,
  pemeran: ReturnType<typeof cariPemeranSuara>
): { pitchShift: number; rateMul: number } {
  // Hash kecil dari id tokoh: dua tokoh dengan kode suara sama tetap sedikit berbeda.
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  const jitter = ((h % 5) - 2) * 0.012;
  if (!pemeran) return { pitchShift: jitter, rateMul: 1 };
  const codeIdx = Number(String(pemeran.kodeSuara).slice(1)) - 1;
  let pitchShift = (VOICE_CODE_PITCH_SHIFT[codeIdx] ?? 0) + jitter;
  let rateMul = Number.isFinite(pemeran.kecepatan) ? pemeran.kecepatan / 1.04 : 1;
  const usia = (pemeran as { usia?: string }).usia;
  if (usia === 'anak') {
    pitchShift += 0.12;
    rateMul *= 1.03;
  } else if (usia === 'lansia') {
    pitchShift -= 0.07;
    rateMul *= 0.94;
  }
  return { pitchShift, rateMul: Math.max(0.88, Math.min(1.12, rateMul)) };
}

export function formatStageAudioFolder(stageLevel?: number): string {
  if (!stageLevel || !Number.isFinite(stageLevel)) return 'umum';
  const clamped = contentStageOf(stageLevel);
  return `stage${String(clamped).padStart(2, '0')}`;
}

export function resolveAudioRelativePath(audioId: string, stageLevel?: number): string {
  const clean = audioId
    .trim()
    .replace(/^\/+/, '')
    .replace(/^audio\//i, '')
    .replace(/\.(mp3|wav|ogg|m4a)$/i, '');
  if (clean.includes('/')) {
    return `${clean}.mp3`;
  }
  return `${formatStageAudioFolder(stageLevel)}/${clean}.mp3`;
}

/**
 * Resolves the owning stage folder ('stage01'..'stage20' or 'umum') for a sentence.
 * Explicit stageLevel takes precedence for umum/* shared lines played inside a stage.
 */
export function resolveStageFolderForLine(audioId?: string, stageLevel?: number): string {
  if (audioId) {
    const clean = audioId.trim().replace(/^\/+/, '').replace(/^audio\//i, '');
    const m = clean.match(/^(stage\d{2})\//i);
    if (m) return m[1].toLowerCase();
  }
  if (stageLevel && Number.isFinite(stageLevel)) {
    return formatStageAudioFolder(stageLevel);
  }
  return 'umum';
}

/**
 * Pure per-sentence engine selector (Requirements 1, 2, 3):
 * 1. If this sentence's MP3 exists -> 'file' ("MP3")
 * 2. Else if this stage already has >=1 MP3 installed -> 'subtitle_sfx' ("Subtitle", NO browser voice)
 * 3. Else (stage has 0 MP3s) -> 'browser' ("Browser") if speechSynthesis supported, else 'subtitle_sfx'
 */
export function decideSentenceEngine(params: {
  hasSentenceMp3: boolean;
  stageHasAnyMp3: boolean;
  browserSpeechSupported: boolean;
}): VoicePlaybackEngine {
  if (params.hasSentenceMp3) return 'file';
  if (params.stageHasAnyMp3) return 'subtitle_sfx';
  return params.browserSpeechSupported ? 'browser' : 'subtitle_sfx';
}

/**
 * Resolves male/female voice gender from student character bodyStyle.
 */
export function inferGenderFromBodyStyle(bodyStyle?: BodyStyle): VoiceGender {
  return bodyStyle === 'putri' || bodyStyle === 'hijab' ? 'female' : 'male';
}

/**
 * Resolves character gender strictly from pemeranSuara.ts first (never guessing known cast!).
 */
export function inferGenderFromName(name: string): VoiceGender {
  const fromRegistry = getGenderPemeran(name);
  if (fromRegistry) return fromRegistry;

  const n = name.toLowerCase();
  const femalePatterns = [
    /\b(ibu|bu|nenek|mama|inang|acil|ning|mbak|uni|tante|nyai|ratu|putri|dewi|cut|ni|dayu|bundo|tambo)\b/,
  ];
  return femalePatterns.some((rx) => rx.test(n)) ? 'female' : 'male';
}

const MALE_VOICE_HINTS =
  /\b(ardi|andika|budi|dimas|male|man|pria|laki|david|mark|daniel|alex)\b/i;
const FEMALE_VOICE_HINTS =
  /\b(gadis|damayanti|putri|siti|female|woman|wanita|perempuan|samantha|zira|aria|jenny|google bahasa indonesia)\b/i;

function computeCharacterVoiceLabel(gender: VoiceGender, role: VoiceSpeakerRole): string {
  if (role === 'chef') return gender === 'male' ? 'Juru Masak Pria' : 'Juru Masak Wanita';
  if (role === 'boss') return gender === 'male' ? 'Bos Pria Tegas' : 'Bos Wanita Tegas';
  if (role === 'enemy') return gender === 'male' ? 'Lawan Pria' : 'Lawan Wanita';
  if (role === 'hero' || role === 'friend') return gender === 'male' ? 'Pelajar Putra' : 'Pelajar Putri';
  if (role === 'guide' || role === 'mentor') return gender === 'male' ? 'Pemandu Pria' : 'Pemandu Wanita';
  return gender === 'male' ? 'Narator Pria' : 'Narator Wanita';
}

class VoiceInteractionEngine {
  public enabled = true;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private pinnedBrowserVoiceUri: Record<VoiceGender, string | null> = {
    male: null,
    female: null,
  };
  private characterVoiceLock = new Map<string, LockedCharacterVoice>();

  // Per-stage audio inventory (maps stageFolder -> available files, plus umum/musik/suasana)
  private activeStageFolder = 'stage01';
  private stageFilesMap = new Map<string, Set<string>>();
  private sharedFiles = new Set<string>();
  private fileVersions = new Map<string, number>();
  private stageIndexLoaded = new Map<string, Promise<void>>();
  private preloadedStageAudio = new Map<string, HTMLAudioElement>();

  // Playback & sync state
  private activeRecognition: BrowserSpeechRecognition | null = null;
  private isListeningNow = false;
  private activeAudio: HTMLAudioElement | null = null;
  private progressTimer: number | null = null;
  private blipTimer: number | null = null;
  private speakSeq = 0;
  /** Naik tiap utterance baru / jeda: onend dari utterance yang dibatalkan saat jeda (iOS) diabaikan. */
  private browserUtteranceToken = 0;

  // Browser / subtitle_sfx timing & pause support
  private speechStartMs = 0;
  private speechPausedElapsedMs = 0;
  private speechEstDurationMs = 2400;
  private currentText = '';
  private currentCharOffset = 0;
  private lastSpokenRequest: { text: string; options: SpeakOptions } | null = null;
  private lastSpokenSequence: SpeakSequenceItem[] | null = null;
  private activeLocked: (LockedCharacterVoice & { speakerKey: string }) | null = null;
  private activeEmotion: VoiceEmotionTone = 'warm';
  private activeOptions: SpeakOptions = {};

  private isSpeakingNow = false;
  private currentMeta: ActiveVoiceMeta = {
    speaking: false,
    gender: 'female',
    voiceName: 'Pemandu Wanita',
    engine: 'browser',
  };
  private playbackState: VoicePlaybackState = {
    speaking: false,
    paused: false,
    progress: 0,
    currentTimeSec: 0,
    durationSec: 0,
    mouthLevel: 0,
    engine: 'browser',
    speakerId: '',
    gender: 'female',
    role: 'guide',
    text: '',
  };

  private listeners = new Set<(speaking: boolean) => void>();
  private metaListeners = new Set<(meta: ActiveVoiceMeta) => void>();
  private playbackListeners = new Set<(state: VoicePlaybackState) => void>();
  private listeningListeners = new Set<(listening: boolean) => void>();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        try {
          // Sort alphabetically so voice indices never randomly shuffle across voiceschanged events
          this.cachedVoices = [...window.speechSynthesis.getVoices()].sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } catch {
          this.cachedVoices = [];
        }
      };
      loadVoices();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      }
    }

    // Immediately react to separate Suara Karakter volume slider & global stop/tab-switch
    audioSettings.subscribe((settings) => {
      const effVol = audioSettings.getEffectiveCharacterVolume();
      if (this.activeAudio) {
        this.activeAudio.volume = effVol;
      }
      if (settings.muted || effVol <= 0.001) {
        this.stopSpeaking();
      }
    });

    audioSettings.onStopAll(() => {
      this.stopSpeaking();
      this.stopListening();
    });
  }

  public subscribeSpeaking(cb: (speaking: boolean) => void): () => void {
    this.listeners.add(cb);
    cb(this.isSpeakingNow && !this.playbackState.paused);
    return () => {
      this.listeners.delete(cb);
    };
  }

  public subscribeMeta(cb: (meta: ActiveVoiceMeta) => void): () => void {
    this.metaListeners.add(cb);
    cb(this.currentMeta);
    return () => {
      this.metaListeners.delete(cb);
    };
  }

  public subscribePlayback(cb: (state: VoicePlaybackState) => void): () => void {
    this.playbackListeners.add(cb);
    cb({ ...this.playbackState });
    return () => {
      this.playbackListeners.delete(cb);
    };
  }

  public subscribeListening(cb: (listening: boolean) => void): () => void {
    this.listeningListeners.add(cb);
    cb(this.isListeningNow);
    return () => {
      this.listeningListeners.delete(cb);
    };
  }

  public getPlaybackState(): VoicePlaybackState {
    return { ...this.playbackState };
  }

  public isListening(): boolean {
    return this.isListeningNow;
  }

  private emitPlayback(patch: Partial<VoicePlaybackState>) {
    this.playbackState = {
      ...this.playbackState,
      ...patch,
    };
    const activeVocalizing = this.playbackState.speaking && !this.playbackState.paused;
    const prevVocalizing = this.isSpeakingNow;
    this.isSpeakingNow = activeVocalizing;

    if (prevVocalizing !== activeVocalizing) {
      this.listeners.forEach((cb) => cb(activeVocalizing));
    }

    this.currentMeta = {
      speaking: activeVocalizing,
      gender: this.playbackState.gender,
      voiceName: this.activeLocked?.displayLabel ?? this.currentMeta.voiceName,
      engine: this.playbackState.engine,
    };
    this.metaListeners.forEach((cb) => cb(this.currentMeta));
    const snap = { ...this.playbackState };
    this.playbackListeners.forEach((cb) => cb(snap));
  }

  public isSpeechSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }

  /**
   * Loads the audio index for a stage folder ('stage01'..'stage20' or 'umum').
   * Keeps per-stage sets isolated so opening one stage NEVER affects another stage.
   */
  public async prepareStageFolder(folderRaw: string): Promise<void> {
    const folder = folderRaw.trim().toLowerCase() || 'umum';
    if (folder !== this.activeStageFolder && /^stage\d{2}$/.test(folder)) {
      // Unload previous stage's preloaded Audio elements to save mobile memory
      this.preloadedStageAudio.forEach((el) => {
        try {
          el.pause();
          el.src = '';
        } catch {
          // ignore
        }
      });
      this.preloadedStageAudio.clear();
      this.activeStageFolder = folder;
    }

    const existingPromise = this.stageIndexLoaded.get(folder);
    if (existingPromise) {
      await existingPromise;
      return;
    }

    const loader = (async () => {
      if (typeof window === 'undefined' || typeof fetch !== 'function') {
        if (!this.stageFilesMap.has(folder)) {
          this.stageFilesMap.set(folder, new Set());
        }
        return;
      }
      try {
        const res = await fetch(`/api/audio-index?stage=${encodeURIComponent(folder)}`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          if (!this.stageFilesMap.has(folder)) this.stageFilesMap.set(folder, new Set());
          return;
        }
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
          if (!this.stageFilesMap.has(folder)) this.stageFilesMap.set(folder, new Set());
          return;
        }
        const data = (await res.json()) as { files?: string[]; versions?: Record<string, number> };
        const stageSet = new Set<string>();
        if (Array.isArray(data.files)) {
          data.files.forEach((f) => {
            const norm = f.trim().replace(/^\/+/, '').replace(/^audio\//i, '').toLowerCase();
            if (norm.startsWith('umum/') || norm.startsWith('musik/') || norm.startsWith('suasana/')) {
              this.sharedFiles.add(norm);
            }
            stageSet.add(norm);
          });
        }
        if (data.versions && typeof data.versions === 'object') {
          for (const [key, mtime] of Object.entries(data.versions)) {
            if (typeof mtime === 'number' && Number.isFinite(mtime) && mtime > 0) {
              const norm = key.trim().replace(/^\/+/, '').replace(/^audio\//i, '').toLowerCase();
              this.fileVersions.set(norm, Math.round(mtime));
            }
          }
        }
        this.stageFilesMap.set(folder, stageSet);
      } catch {
        if (!this.stageFilesMap.has(folder)) {
          this.stageFilesMap.set(folder, new Set());
        }
      }
    })();

    this.stageIndexLoaded.set(folder, loader);
    await loader;
  }

  public async prepareStage(stageLevel: number): Promise<void> {
    await this.prepareStageFolder(formatStageAudioFolder(stageLevel));
  }

  /**
   * Clears cached stage audio indices so newly installed MP3 files from Studio Suara
   * ("Pasang ke Proyek") are picked up immediately without reloading the page.
   */
  public invalidateAudioIndex(): void {
    this.stageIndexLoaded.clear();
    this.stageFilesMap.clear();
    this.sharedFiles.clear();
    this.fileVersions.clear();
    this.preloadedStageAudio.forEach((el) => {
      try {
        el.pause();
        el.src = '';
      } catch {
        // ignore
      }
    });
    this.preloadedStageAudio.clear();
  }

  public clearCharacterVoiceLocks(): void {
    this.characterVoiceLock.clear();
  }

  public getAudioUrl(relativePath: string): string {
    const clean = relativePath.trim().replace(/^\/+/, '').replace(/^audio\//i, '');
    const version = this.fileVersions.get(clean.toLowerCase());
    return version ? `/audio/${clean}?v=${version}` : `/audio/${clean}`;
  }

  /**
   * Test/dev helper to inject known files for a stage folder without network roundtrips.
   */
  public setStageFilesForTesting(stageFolder: string, files: string[]): void {
    const folder = stageFolder.trim().toLowerCase();
    const set = new Set<string>();
    files.forEach((f) => {
      const norm = f.trim().replace(/^\/+/, '').replace(/^audio\//i, '').toLowerCase();
      if (norm.startsWith('umum/') || norm.startsWith('musik/') || norm.startsWith('suasana/')) {
        this.sharedFiles.add(norm);
      }
      set.add(norm);
    });
    this.stageFilesMap.set(folder, set);
    this.stageIndexLoaded.set(folder, Promise.resolve());
  }

  /** Checks whether a specific relative path under public/audio/ exists. */
  public hasAudioFile(relativePath: string): boolean {
    const norm = relativePath.trim().replace(/^\/+/, '').replace(/^audio\//i, '').toLowerCase();
    if (this.sharedFiles.has(norm)) return true;
    const prefix = norm.split('/')[0];
    const folderSet = this.stageFilesMap.get(prefix);
    if (folderSet?.has(norm)) return true;
    const activeSet = this.stageFilesMap.get(this.activeStageFolder);
    return Boolean(activeSet?.has(norm));
  }

  /**
   * Returns true if the given stage folder already has AT LEAST ONE speech MP3 installed
   * in public/audio/<stageFolder>/ (excluding musik/ & suasana/).
   */
  public hasAnyMp3InStage(stageFolder: string): boolean {
    const folder = stageFolder.trim().toLowerCase();
    const prefix = `${folder}/`;
    const folderSet = this.stageFilesMap.get(folder);
    if (folderSet) {
      for (const f of folderSet) {
        if (f.startsWith(prefix) && f.endsWith('.mp3')) return true;
      }
    }
    if (folder === 'umum') {
      for (const f of this.sharedFiles) {
        if (f.startsWith('umum/') && f.endsWith('.mp3')) return true;
      }
    }
    return false;
  }

  /**
   * Resolves the playback engine for ONE single sentence (Requirements 1, 2, 3):
   * - Never locks across scenes or leaks from one stage into another.
   */
  public resolveSentencePlayback(
    audioId?: string,
    stageLevel?: number
  ): {
    engine: VoicePlaybackEngine;
    relPath: string | null;
    stageFolder: string;
    hasSentenceMp3: boolean;
    stageHasAnyMp3: boolean;
  } {
    const stageFolder = resolveStageFolderForLine(audioId, stageLevel);
    const relPath = audioId ? resolveAudioRelativePath(audioId, stageLevel) : null;
    const hasSentenceMp3 = relPath ? this.hasAudioFile(relPath) : false;
    const stageHasAnyMp3 = this.hasAnyMp3InStage(stageFolder);
    const engine = decideSentenceEngine({
      hasSentenceMp3,
      stageHasAnyMp3,
      browserSpeechSupported: this.isSpeechSynthesisSupported(),
    });
    return { engine, relPath, stageFolder, hasSentenceMp3, stageHasAnyMp3 };
  }

  /**
   * Backward-compatible helper (NO scene locking — simply ensures the stage index is loaded).
   */
  public async prepareScene(
    _sceneKey: string,
    stageLevel: number,
    _requiredAudioIds: string[]
  ): Promise<VoicePlaybackEngine> {
    await this.prepareStage(stageLevel);
    const folder = formatStageAudioFolder(stageLevel);
    if (this.hasAnyMp3InStage(folder)) return 'file';
    return this.isSpeechSynthesisSupported() ? 'browser' : 'subtitle_sfx';
  }

  public getSceneEngine(_sceneKey?: string): VoicePlaybackEngine {
    if (this.hasAnyMp3InStage(this.activeStageFolder)) return 'file';
    return this.isSpeechSynthesisSupported() ? 'browser' : 'subtitle_sfx';
  }

  /**
   * Resolves and permanently locks a character's voice identity using pemeranSuara.ts
   * so aliases (e.g. "Kepiting Baja Raksasa" & "Kepiting Baja Samosir") share one identity.
   */
  private resolveLockedVoice(options: SpeakOptions): LockedCharacterVoice & { speakerKey: string } {
    const rawRole: VoiceSpeakerRole = options.role ?? 'mentor';
    const rawId = options.speakerId?.trim();
    const pemeran = rawId ? cariPemeranSuara(rawId) : undefined;
    const canonicalKey = pemeran ? pemeran.id : rawId?.toLowerCase();
    const resolvedGender: VoiceGender =
      options.gender ??
      (pemeran
        ? pemeran.jenisKelamin === 'laki-laki'
          ? 'male'
          : 'female'
        : rawId
        ? inferGenderFromName(rawId)
        : rawRole === 'boss' || rawRole === 'enemy' || rawRole === 'chef'
        ? 'male'
        : rawRole === 'narrator'
        ? 'female'
        : 'male');

    const speakerKey = canonicalKey
      ? `${canonicalKey}::${resolvedGender}`
      : `role:${rawRole}::${resolvedGender}`;

    const existing = this.characterVoiceLock.get(speakerKey);
    if (existing) {
      return { ...existing, speakerKey };
    }

    const locked: LockedCharacterVoice = {
      gender: resolvedGender,
      role: rawRole,
      displayLabel: computeCharacterVoiceLabel(resolvedGender, rawRole),
      ...computeCharacterTimbre(canonicalKey ?? `role:${rawRole}`, pemeran),
    };
    this.characterVoiceLock.set(speakerKey, locked);
    return { ...locked, speakerKey };
  }

  /**
   * Picks and pins one deterministic Indonesian browser voice per gender so browser speech
   * never flips between device voices mid-conversation.
   */
  private pickGenderedBrowserVoice(gender: VoiceGender): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    if (this.cachedVoices.length === 0) {
      try {
        this.cachedVoices = [...window.speechSynthesis.getVoices()].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
      } catch {
        return null;
      }
    }

    const pinnedUri = this.pinnedBrowserVoiceUri[gender];
    if (pinnedUri) {
      const stillAvailable = this.cachedVoices.find((v) => v.voiceURI === pinnedUri);
      if (stillAvailable) return stillAvailable;
    }

    const idVoices = this.cachedVoices.filter(
      (v) => v.lang.toLowerCase().startsWith('id') || v.name.toLowerCase().includes('indonesia')
    );

    const pool =
      idVoices.length > 0
        ? idVoices
        : this.cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('ms'));

    const searchList = pool.length > 0 ? pool : this.cachedVoices;
    const preferredHint = gender === 'male' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;

    const chosen =
      searchList.find((v) => preferredHint.test(v.name)) ??
      (searchList.length > 1
        ? gender === 'male'
          ? searchList[1] ?? searchList[0]
          : searchList[0]
        : searchList[0] ?? null);

    if (chosen) {
      this.pinnedBrowserVoiceUri[gender] = chosen.voiceURI;
    }
    return chosen;
  }

  /**
   * Distinct, rock-solid vocal separation between Pemandu, Juru Masak, Pemain, and Bos.
   * Emotion shifts are tiny (±0.025) so a character NEVER sounds like a different person.
   */
  private getBrowserVocalParams(
    role: VoiceSpeakerRole,
    gender: VoiceGender,
    emotion: VoiceEmotionTone
  ): { pitch: number; rate: number } {
    const baseByGenderAndRole: Record<
      VoiceGender,
      Record<VoiceSpeakerRole, { pitch: number; rate: number }>
    > = {
      male: {
        hero: { pitch: 1.04, rate: 1.05 },
        friend: { pitch: 1.0, rate: 1.04 },
        guide: { pitch: 0.86, rate: 0.96 },
        mentor: { pitch: 0.84, rate: 0.95 },
        chef: { pitch: 0.76, rate: 1.03 },
        enemy: { pitch: 0.68, rate: 1.04 },
        boss: { pitch: 0.58, rate: 0.88 },
        narrator: { pitch: 0.88, rate: 0.97 },
      },
      female: {
        hero: { pitch: 1.3, rate: 1.05 },
        friend: { pitch: 1.27, rate: 1.04 },
        guide: { pitch: 1.16, rate: 0.97 },
        mentor: { pitch: 1.13, rate: 0.96 },
        chef: { pitch: 1.07, rate: 1.03 },
        enemy: { pitch: 1.02, rate: 1.04 },
        boss: { pitch: 0.94, rate: 0.91 },
        narrator: { pitch: 1.15, rate: 0.98 },
      },
    };

    const deltaByEmotion: Record<VoiceEmotionTone, { pitch: number; rate: number }> = {
      neutral: { pitch: 0, rate: 0 },
      happy: { pitch: 0.025, rate: 0.02 },
      warm: { pitch: 0.01, rate: -0.01 },
      excited: { pitch: 0.03, rate: 0.03 },
      proud: { pitch: 0.02, rate: 0.01 },
      worried: { pitch: 0.01, rate: -0.03 },
      sad: { pitch: -0.02, rate: -0.05 },
      angry: { pitch: -0.03, rate: 0.02 },
      surprised: { pitch: 0.03, rate: 0.02 },
    };

    const b = baseByGenderAndRole[gender][role];
    const d = deltaByEmotion[emotion];
    return {
      pitch: Math.max(0.5, Math.min(1.55, b.pitch + d.pitch)),
      rate: Math.max(0.82, Math.min(1.22, b.rate + d.rate)),
    };
  }

  private clearTimers() {
    if (this.progressTimer !== null) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
    if (this.blipTimer !== null) {
      window.clearInterval(this.blipTimer);
      this.blipTimer = null;
    }
  }

  private startSubtitleSfxPlayback(
    cleaned: string,
    locked: LockedCharacterVoice & { speakerKey: string },
    seq: number,
    options: SpeakOptions,
    resumeOffsetMs = 0
  ) {
    if (seq !== this.speakSeq) return;
    this.clearTimers();

    const estDurationMs = Math.max(1500, Math.min(9000, cleaned.length * 64 + 650));
    this.speechEstDurationMs = estDurationMs;
    this.speechStartMs = performance.now() - resumeOffsetMs;
    this.speechPausedElapsedMs = resumeOffsetMs;

    const initialProg = Math.min(1, resumeOffsetMs / estDurationMs);
    this.emitPlayback({
      speaking: true,
      paused: false,
      progress: initialProg,
      currentTimeSec: resumeOffsetMs / 1000,
      durationSec: estDurationMs / 1000,
      mouthLevel: 0.75,
      engine: 'subtitle_sfx',
      speakerId: options.speakerId ?? locked.speakerKey,
      gender: locked.gender,
      role: locked.role,
      audioId: options.audioId,
      text: cleaned,
    });

    if (resumeOffsetMs === 0) {
      soundFx.voiceBlip(locked.role, locked.gender);
      options.onStart?.();
    }

    this.blipTimer = window.setInterval(() => {
      if (seq !== this.speakSeq || this.playbackState.paused) return;
      soundFx.voiceBlip(locked.role, locked.gender);
    }, 280);

    this.progressTimer = window.setInterval(() => {
      if (seq !== this.speakSeq || this.playbackState.paused) return;
      const elapsedMs = performance.now() - this.speechStartMs;
      // Dipakai saat jeda/lanjut supaya subtitle tidak mulai dari awal lagi.
      this.speechPausedElapsedMs = elapsedMs;
      const progress = Math.min(1, elapsedMs / estDurationMs);
      const mouth = progress < 1 ? 0.35 + 0.65 * Math.abs(Math.sin(elapsedMs * 0.018)) : 0;

      if (progress >= 1) {
        this.clearTimers();
        this.emitPlayback({
          speaking: false,
          paused: false,
          progress: 1,
          currentTimeSec: estDurationMs / 1000,
          durationSec: estDurationMs / 1000,
          mouthLevel: 0,
        });
        options.onEnd?.();
      } else {
        this.emitPlayback({
          progress,
          currentTimeSec: elapsedMs / 1000,
          mouthLevel: mouth,
        });
      }
    }, 60);
  }

  private startBrowserSpeechPlayback(
    cleaned: string,
    locked: LockedCharacterVoice & { speakerKey: string },
    emotion: VoiceEmotionTone,
    seq: number,
    options: SpeakOptions,
    startCharIndex = 0
  ) {
    const effVol = audioSettings.getEffectiveCharacterVolume();
    if (seq !== this.speakSeq || !this.enabled || effVol <= 0.001) return;

    if (!this.isSpeechSynthesisSupported()) {
      this.startSubtitleSfxPlayback(cleaned, locked, seq, options, 0);
      return;
    }
    const utteranceToken = ++this.browserUtteranceToken;

    this.clearTimers();
    const textToSpeak = startCharIndex > 0 ? cleaned.slice(startCharIndex).trim() : cleaned;
    if (!textToSpeak) {
      this.emitPlayback({ speaking: false, paused: false, progress: 1, mouthLevel: 0 });
      options.onEnd?.();
      return;
    }

    const totalLen = Math.max(1, cleaned.length);
    const estDurationMs = Math.max(1500, Math.min(10500, cleaned.length * 66 + 700));
    const initialProgress = Math.min(0.95, startCharIndex / totalLen);
    const initialElapsedMs = initialProgress * estDurationMs;

    this.speechEstDurationMs = estDurationMs;
    this.speechStartMs = performance.now() - initialElapsedMs;
    this.speechPausedElapsedMs = initialElapsedMs;
    this.currentCharOffset = startCharIndex;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'id-ID';
      const voice = this.pickGenderedBrowserVoice(locked.gender);
      if (voice) utterance.voice = voice;

      const { pitch, rate } = this.getBrowserVocalParams(locked.role, locked.gender, emotion);
      utterance.pitch = Math.max(0.5, Math.min(1.6, pitch + (locked.pitchShift ?? 0)));
      utterance.rate = Math.max(0.8, Math.min(1.25, rate * (locked.rateMul ?? 1)));
      utterance.volume = Math.max(0, Math.min(1, effVol));

      let finished = false;
      let latestBoundaryProgress = initialProgress;

      const finishOnce = () => {
        if (finished || seq !== this.speakSeq) return;
        finished = true;
        this.clearTimers();
        this.emitPlayback({
          speaking: false,
          paused: false,
          progress: 1,
          currentTimeSec: estDurationMs / 1000,
          durationSec: estDurationMs / 1000,
          mouthLevel: 0,
        });
        options.onEnd?.();
      };

      utterance.onstart = () => {
        if (seq !== this.speakSeq || finished) return;
        this.speechStartMs = performance.now() - initialElapsedMs;
        this.emitPlayback({
          speaking: true,
          paused: false,
          progress: initialProgress,
          currentTimeSec: initialElapsedMs / 1000,
          durationSec: estDurationMs / 1000,
          mouthLevel: 0.72,
          engine: 'browser',
          speakerId: options.speakerId ?? locked.speakerKey,
          gender: locked.gender,
          role: locked.role,
          audioId: options.audioId,
          text: cleaned,
        });
        if (startCharIndex === 0) options.onStart?.();
      };

      utterance.onboundary = (ev) => {
        if (seq !== this.speakSeq || finished || this.playbackState.paused) return;
        const absChar = startCharIndex + (ev.charIndex ?? 0);
        this.currentCharOffset = Math.min(totalLen, absChar);
        latestBoundaryProgress = Math.max(latestBoundaryProgress, Math.min(0.98, absChar / totalLen));
      };

      utterance.onend = () => {
        // cancel() saat jeda memicu onend di iOS/Safari: jangan anggap dialog selesai.
        if (utteranceToken !== this.browserUtteranceToken || this.playbackState.paused) return;
        finishOnce();
      };
      utterance.onerror = (ev) => {
        if (seq !== this.speakSeq || finished) return;
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        // If browser TTS fails completely on a device, cleanly fall back to subtitle + SFX
        finished = true;
        this.clearTimers();
        this.startSubtitleSfxPlayback(cleaned, locked, seq, options, this.speechPausedElapsedMs);
      };

      // Emit immediate speaking start state so UI and 3D animations respond instantaneously
      this.emitPlayback({
        speaking: true,
        paused: false,
        progress: initialProgress,
        currentTimeSec: initialElapsedMs / 1000,
        durationSec: estDurationMs / 1000,
        mouthLevel: 0.65,
        engine: 'browser',
        speakerId: options.speakerId ?? locked.speakerKey,
        gender: locked.gender,
        role: locked.role,
        audioId: options.audioId,
        text: cleaned,
      });

      this.progressTimer = window.setInterval(() => {
        if (seq !== this.speakSeq || finished || this.playbackState.paused) return;
        const elapsedMs = performance.now() - this.speechStartMs;
        this.speechPausedElapsedMs = elapsedMs;
        const timeProg = Math.min(0.97, elapsedMs / estDurationMs);
        const blended = Math.max(latestBoundaryProgress, timeProg);
        this.currentCharOffset = Math.min(totalLen, Math.floor(blended * totalLen));
        const mouth = 0.28 + 0.72 * Math.abs(Math.sin(elapsedMs * 0.02));

        this.emitPlayback({
          progress: blended,
          currentTimeSec: elapsedMs / 1000,
          mouthLevel: mouth,
        });

        // Mobile Web Speech safety watchdog: close mouth cleanly if onend was dropped
        if (elapsedMs > estDurationMs + 3400) {
          finishOnce();
        }
      }, 60);

      window.speechSynthesis.speak(utterance);
    } catch {
      this.startSubtitleSfxPlayback(cleaned, locked, seq, options, 0);
    }
  }

  private startRecordedFilePlayback(
    relativePath: string,
    cleaned: string,
    locked: LockedCharacterVoice & { speakerKey: string },
    seq: number,
    options: SpeakOptions
  ) {
    const effVol = audioSettings.getEffectiveCharacterVolume();
    if (seq !== this.speakSeq || !this.enabled || effVol <= 0.001) return;

    this.clearTimers();
    const url = this.getAudioUrl(relativePath);
    const preloaded = this.preloadedStageAudio.get(relativePath);
    const audio = preloaded && preloaded.src.endsWith(url) ? preloaded : new Audio(url);
    audio.currentTime = 0;
    audio.volume = effVol;
    this.activeAudio = audio;

    let finished = false;
    const finishOnce = () => {
      if (finished || seq !== this.speakSeq) return;
      finished = true;
      this.clearTimers();
      if (this.activeAudio === audio) this.activeAudio = null;
      this.emitPlayback({
        speaking: false,
        paused: false,
        progress: 1,
        currentTimeSec: Number.isFinite(audio.duration) ? audio.duration : 0,
        durationSec: Number.isFinite(audio.duration) ? audio.duration : 0,
        mouthLevel: 0,
      });
      options.onEnd?.();
    };

    audio.onplay = () => {
      if (seq !== this.speakSeq) {
        audio.pause();
        return;
      }
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 2.5;
      this.emitPlayback({
        speaking: true,
        paused: false,
        progress: Math.min(1, audio.currentTime / dur),
        currentTimeSec: audio.currentTime,
        durationSec: dur,
        mouthLevel: 0.72,
        engine: 'file',
        speakerId: options.speakerId ?? locked.speakerKey,
        gender: locked.gender,
        role: locked.role,
        audioId: options.audioId,
        text: cleaned,
      });
      options.onStart?.();
    };

    audio.onended = finishOnce;
    audio.onerror = () => {
      if (this.activeAudio === audio) this.activeAudio = null;
      if (seq !== this.speakSeq || finished) return;
      finished = true;
      // Never switch to browser TTS inside a file-locked scene — use silent subtitle + gentle SFX!
      this.startSubtitleSfxPlayback(cleaned, locked, seq, options, 0);
    };

    this.progressTimer = window.setInterval(() => {
      if (seq !== this.speakSeq || finished || !this.activeAudio || this.playbackState.paused) return;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 2.5;
      const cur = audio.currentTime;
      const prog = Math.min(1, cur / dur);
      const mouth = !audio.paused ? 0.25 + 0.75 * Math.abs(Math.sin(cur * 16.5)) : 0;
      this.emitPlayback({
        progress: prog,
        currentTimeSec: cur,
        durationSec: dur,
        mouthLevel: mouth,
      });
    }, 50);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (this.activeAudio === audio) this.activeAudio = null;
        if (seq === this.speakSeq && !finished) {
          finished = true;
          this.startSubtitleSfxPlayback(cleaned, locked, seq, options, 0);
        }
      });
    }
  }

  private cleanText(text: string): string {
    return text
      .replace(/[“”"']/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 480);
  }

  /**
   * Preloads an installed MP3 file for the active sentence (zero AI / network synthesis calls).
   */
  public prefetch(_text: string, options: SpeakOptions = {}) {
    if (!options.audioId) return;
    const relPath = resolveAudioRelativePath(options.audioId, options.stageLevel);
    if (!this.hasAudioFile(relPath) || this.preloadedStageAudio.has(relPath)) return;
    try {
      const el = new Audio(this.getAudioUrl(relPath));
      el.preload = 'auto';
      this.preloadedStageAudio.set(relPath, el);
    } catch {
      // ignore preload error
    }
  }

  private dispatchSingleSentence(
    cleaned: string,
    locked: LockedCharacterVoice & { speakerKey: string },
    emotion: VoiceEmotionTone,
    seq: number,
    options: SpeakOptions
  ) {
    if (seq !== this.speakSeq) return;
    const stageFolder = resolveStageFolderForLine(options.audioId, options.stageLevel);

    const runWithLoadedIndex = () => {
      if (seq !== this.speakSeq) return;
      const decision = this.resolveSentencePlayback(options.audioId, options.stageLevel);
      if (decision.engine === 'file' && decision.relPath) {
        this.startRecordedFilePlayback(decision.relPath, cleaned, locked, seq, options);
        return;
      }
      const useBrowser =
        decision.engine === 'browser' || (options.browserFallback && !decision.hasSentenceMp3);
      if (useBrowser && this.isSpeechSynthesisSupported()) {
        this.startBrowserSpeechPlayback(cleaned, locked, emotion, seq, options, 0);
        return;
      }
      this.startSubtitleSfxPlayback(cleaned, locked, seq, options, 0);
    };

    if (this.stageFilesMap.has(stageFolder)) {
      runWithLoadedIndex();
    } else {
      void this.prepareStageFolder(stageFolder).then(runWithLoadedIndex);
    }
  }

  /**
   * Speaks ONE Indonesian sentence using per-sentence source selection (Requirements 1, 2, 3):
   * 1. If this sentence's MP3 exists in public/audio/ -> play MP3 ("MP3")
   * 2. Else if this stage already has >=1 MP3 installed -> subtitle + soft SFX ("Subtitle", NO browser TTS)
   * 3. Else (stage has 0 MP3s) -> browser speech ("Browser")
   * Zero Gemini / AI calls!
   */
  public speak(text: string, options: SpeakOptions = {}) {
    const cleaned = this.cleanText(text);
    this.lastSpokenRequest = { text, options };
    this.lastSpokenSequence = null;
    if (!cleaned || !this.enabled || audioSettings.getEffectiveCharacterVolume() <= 0.001) {
      this.stopSpeaking();
      options.onEnd?.();
      return;
    }

    const locked = this.resolveLockedVoice(options);
    const emotion: VoiceEmotionTone = options.emotion ?? 'warm';

    this.stopSpeaking();
    const seq = ++this.speakSeq;
    this.currentText = cleaned;
    this.currentCharOffset = 0;
    this.activeLocked = locked;
    this.activeEmotion = emotion;
    this.activeOptions = options;

    this.dispatchSingleSentence(cleaned, locked, emotion, seq, options);
  }

  /**
   * Speaks multiple sentences back-to-back seamlessly (e.g. "Benar sekali!" then quiz explanation).
   * Each clip still chooses MP3 / Subtitle / Browser per sentence independently.
   */
  public speakSequence(items: SpeakSequenceItem[]) {
    const valid = items
      .map((it) => ({ text: this.cleanText(it.text), options: it.options }))
      .filter((it) => it.text.length > 0);

    if (valid.length === 0) return;
    if (valid.length === 1) {
      this.speak(valid[0].text, valid[0].options);
      return;
    }

    this.lastSpokenSequence = valid;
    this.lastSpokenRequest = null;

    if (!this.enabled || audioSettings.getEffectiveCharacterVolume() <= 0.001) {
      this.stopSpeaking();
      valid[valid.length - 1].options.onEnd?.();
      return;
    }

    this.stopSpeaking();
    const seq = ++this.speakSeq;

    const playAt = (index: number) => {
      if (seq !== this.speakSeq || index >= valid.length) return;
      const item = valid[index];
      const isFirst = index === 0;
      const isLast = index === valid.length - 1;
      const locked = this.resolveLockedVoice(item.options);
      const emotion: VoiceEmotionTone = item.options.emotion ?? 'warm';

      this.currentText = item.text;
      this.currentCharOffset = 0;
      this.activeLocked = locked;
      this.activeEmotion = emotion;
      this.activeOptions = item.options;

      const chainedOptions: SpeakOptions = {
        ...item.options,
        onStart: isFirst ? item.options.onStart : undefined,
        onEnd: () => {
          if (seq !== this.speakSeq) return;
          if (!isLast) {
            playAt(index + 1);
          } else {
            item.options.onEnd?.();
          }
        },
      };

      // Simpan opsi berantai supaya lanjut setelah jeda tetap memutar kalimat berikutnya.
      this.activeOptions = chainedOptions;
      this.dispatchSingleSentence(item.text, locked, emotion, seq, chainedOptions);
    };

    playAt(0);
  }

  /** Pauses active dialogue audio, freezing subtitle progress, mouth, and gesture cleanly (Requirement 5). */
  public pauseSpeaking() {
    if (!this.playbackState.speaking || this.playbackState.paused) return;

    if (this.playbackState.engine === 'file' && this.activeAudio) {
      try {
        this.activeAudio.pause();
      } catch {
        // ignore
      }
    } else if (this.playbackState.engine === 'browser' && this.isSpeechSynthesisSupported()) {
      this.browserUtteranceToken += 1;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    this.clearTimers();
    this.emitPlayback({
      paused: true,
      mouthLevel: 0,
    });
  }

  /** Resumes paused dialogue from the exact paused position (Requirement 5). */
  public resumeSpeaking() {
    if (!this.playbackState.speaking || !this.playbackState.paused || !this.activeLocked) return;
    if (audioSettings.getEffectiveCharacterVolume() <= 0.001) return;

    const seq = this.speakSeq;

    if (this.playbackState.engine === 'file' && this.activeAudio) {
      const audio = this.activeAudio;
      this.emitPlayback({ paused: false, mouthLevel: 0.65 });
      this.progressTimer = window.setInterval(() => {
        if (seq !== this.speakSeq || !this.activeAudio || this.playbackState.paused) return;
        const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 2.5;
        const cur = audio.currentTime;
        this.emitPlayback({
          progress: Math.min(1, cur / dur),
          currentTimeSec: cur,
          durationSec: dur,
          mouthLevel: !audio.paused ? 0.25 + 0.75 * Math.abs(Math.sin(cur * 16.5)) : 0,
        });
      }, 50);
      audio.play().catch(() => {});
      return;
    }

    if (this.playbackState.engine === 'browser') {
      // Reliable cross-browser & Android resume: restart cleanly from exact paused character offset!
      this.startBrowserSpeechPlayback(
        this.currentText,
        this.activeLocked,
        this.activeEmotion,
        seq,
        this.activeOptions,
        this.currentCharOffset
      );
      return;
    }

    this.startSubtitleSfxPlayback(
      this.currentText,
      this.activeLocked,
      seq,
      this.activeOptions,
      this.speechPausedElapsedMs
    );
  }

  public togglePauseSpeaking() {
    if (!this.playbackState.speaking) {
      this.replayLast();
      return;
    }
    if (this.playbackState.paused) {
      this.resumeSpeaking();
    } else {
      this.pauseSpeaking();
    }
  }

  /** Replays the most recent spoken line (or sequence) from progress = 0 (Requirement 5). */
  public replayLast() {
    if (!this.lastSpokenRequest && !this.lastSpokenSequence) return;
    if (audioSettings.get().muted) {
      audioSettings.update({ muted: false });
    }
    this.enabled = true;
    if (this.lastSpokenSequence && this.lastSpokenSequence.length > 0) {
      this.speakSequence(this.lastSpokenSequence);
      return;
    }
    if (this.lastSpokenRequest) {
      this.speak(this.lastSpokenRequest.text, this.lastSpokenRequest.options);
    }
  }

  public stopSpeaking() {
    this.speakSeq += 1;
    this.clearTimers();
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // ignore audio stop error
      }
      this.activeAudio = null;
    }
    if (this.isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel errors
      }
    }
    this.emitPlayback({
      speaking: false,
      paused: false,
      progress: 0,
      currentTimeSec: 0,
      mouthLevel: 0,
    });
  }

  private setListeningState(listening: boolean) {
    this.isListeningNow = listening;
    this.listeningListeners.forEach((cb) => cb(listening));
  }

  /**
   * Starts one-shot Indonesian SpeechRecognition ONLY when triggered by a player button press.
   * Never stores any audio recording; uses transient browser transcript only (Requirement 9).
   */
  public startListening(handlers: {
    onInterim?: (transcript: string) => void;
    onFinal: (transcript: string) => void;
    onError: (message: string) => void;
    onEnd?: () => void;
  }): boolean {
    if (!this.isSpeechRecognitionSupported()) {
      handlers.onError('Browser ini belum mendukung mikrofon suara. Silakan pilih tombol balasan langsung.');
      return false;
    }

    this.stopListening();
    this.stopSpeaking();

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return false;

    try {
      const rec = new Ctor();
      rec.lang = 'id-ID';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 3;

      rec.onstart = () => {
        this.setListeningState(true);
        soundFx.micChime(true);
      };

      rec.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? '';
          if (res.isFinal) finalText += text;
          else interimText += text;
        }
        if (interimText.trim()) {
          handlers.onInterim?.(interimText.trim());
        }
        if (finalText.trim()) {
          handlers.onFinal(finalText.trim());
        }
      };

      rec.onerror = (event) => {
        const errCode = event.error;
        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          handlers.onError('Izin mikrofon ditolak. Aktifkan izin mikrofon atau klik tombol balasan.');
        } else if (errCode === 'no-speech') {
          handlers.onError('Suara belum terdengar jelas. Coba ucapkan lagi lebih dekat ke mikrofon.');
        } else if (errCode !== 'aborted') {
          handlers.onError('Mikrofon terputus sementara. Kamu tetap bisa klik pilihan jawaban.');
        }
      };

      rec.onend = () => {
        if (this.activeRecognition === rec) {
          this.activeRecognition = null;
        }
        this.setListeningState(false);
        soundFx.micChime(false);
        handlers.onEnd?.();
      };

      this.activeRecognition = rec;
      rec.start();
      return true;
    } catch {
      this.setListeningState(false);
      handlers.onError('Gagal menyalakan mikrofon. Gunakan tombol pilihan langsung.');
      return false;
    }
  }

  public stopListening() {
    if (this.activeRecognition) {
      try {
        this.activeRecognition.abort();
      } catch {
        // ignore abort errors
      }
      this.activeRecognition = null;
    }
    if (this.isListeningNow) {
      this.setListeningState(false);
    }
  }
}

export const voiceEngine = new VoiceInteractionEngine();

/**
 * Matches a spoken Indonesian phrase against choice keywords (or option letters A/B/C/D / 1/2/3/4).
 */
export function matchSpokenChoiceIndex(
  spokenText: string,
  choices: { label: string; voiceKeywords: string[] }[]
): number {
  const norm = spokenText
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!norm) return -1;

  if (/\b(satu|1|pertama|pilihan a|opsi a|jawaban a)\b/.test(norm) || norm === 'a') return 0;
  if (choices.length >= 2 && (/\b(dua|2|kedua|pilihan b|opsi b|jawaban b)\b/.test(norm) || norm === 'b')) return 1;
  if (choices.length >= 3 && (/\b(tiga|3|ketiga|pilihan c|opsi c|jawaban c)\b/.test(norm) || norm === 'c')) return 2;
  if (choices.length >= 4 && (/\b(empat|4|keempat|pilihan d|opsi d|jawaban d)\b/.test(norm) || norm === 'd')) return 3;

  let bestIdx = -1;
  let bestScore = 0;

  choices.forEach((choice, idx) => {
    let score = 0;
    const labelWords = choice.label
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3);

    choice.voiceKeywords.forEach((kw) => {
      const k = kw.toLowerCase().trim();
      if (k && norm.includes(k)) {
        score += k.includes(' ') ? 5 : 3;
      }
    });

    labelWords.forEach((lw) => {
      if (norm.includes(lw)) score += 2;
    });

    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });

  return bestScore > 0 ? bestIdx : -1;
}
