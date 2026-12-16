export interface AudioVolumeSettings {
  characterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
}

const AUDIO_SETTINGS_STORAGE_KEY = 'odyssey_audio_settings_v1';

const DEFAULT_AUDIO_SETTINGS: AudioVolumeSettings = {
  characterVolume: 0.95,
  musicVolume: 0.45,
  sfxVolume: 0.8,
  muted: false,
};

function clamp01(val: unknown, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

function loadSettings(): AudioVolumeSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_SETTINGS };
  try {
    const raw = window.localStorage.getItem(AUDIO_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioVolumeSettings>;
    return {
      characterVolume: clamp01(parsed.characterVolume, DEFAULT_AUDIO_SETTINGS.characterVolume),
      musicVolume: clamp01(parsed.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
      sfxVolume: clamp01(parsed.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

class AudioSettingsManager {
  private settings: AudioVolumeSettings = loadSettings();
  private listeners = new Set<(next: AudioVolumeSettings) => void>();
  private stopAllListeners = new Set<() => void>();
  private tabHidden = false;

  constructor() {
    if (typeof document !== 'undefined' && typeof window !== 'undefined') {
      const handleVisibilityChange = () => {
        this.tabHidden = document.hidden;
        if (document.hidden) {
          this.stopAllAudioNow();
        }
      };
      const handlePageHide = () => {
        this.tabHidden = true;
        this.stopAllAudioNow();
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('pagehide', handlePageHide);
    }
  }

  public get(): AudioVolumeSettings {
    return { ...this.settings };
  }

  public isTabHidden(): boolean {
    return this.tabHidden;
  }

  public getEffectiveCharacterVolume(): number {
    if (this.settings.muted || this.tabHidden) return 0;
    return this.settings.characterVolume;
  }

  public getEffectiveMusicVolume(): number {
    if (this.settings.muted || this.tabHidden) return 0;
    return this.settings.musicVolume;
  }

  public getEffectiveSfxVolume(): number {
    if (this.settings.muted || this.tabHidden) return 0;
    return this.settings.sfxVolume;
  }

  public update(patch: Partial<AudioVolumeSettings>) {
    const next: AudioVolumeSettings = {
      characterVolume:
        patch.characterVolume !== undefined
          ? clamp01(patch.characterVolume, this.settings.characterVolume)
          : this.settings.characterVolume,
      musicVolume:
        patch.musicVolume !== undefined
          ? clamp01(patch.musicVolume, this.settings.musicVolume)
          : this.settings.musicVolume,
      sfxVolume:
        patch.sfxVolume !== undefined
          ? clamp01(patch.sfxVolume, this.settings.sfxVolume)
          : this.settings.sfxVolume,
      muted: patch.muted !== undefined ? Boolean(patch.muted) : this.settings.muted,
    };

    if (
      next.characterVolume === this.settings.characterVolume &&
      next.musicVolume === this.settings.musicVolume &&
      next.sfxVolume === this.settings.sfxVolume &&
      next.muted === this.settings.muted
    ) {
      return;
    }

    this.settings = next;

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(AUDIO_SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
      } catch {
        // Ignore storage quota errors
      }
    }

    if (this.settings.muted) {
      this.stopAllAudioNow();
    }
    const snapshot = this.get();
    this.listeners.forEach((cb) => cb(snapshot));
  }

  public subscribe(cb: (next: AudioVolumeSettings) => void): () => void {
    this.listeners.add(cb);
    cb(this.get());
    return () => {
      this.listeners.delete(cb);
    };
  }

  /** Registers an audio subsystem (voice, world audio, sfx) so tab switch / scene exit silences everything immediately. */
  public onStopAll(cb: () => void): () => void {
    this.stopAllListeners.add(cb);
    return () => {
      this.stopAllListeners.delete(cb);
    };
  }

  public stopAllAudioNow() {
    this.stopAllListeners.forEach((cb) => {
      try {
        cb();
      } catch {
        // Ignore individual subsystem stop errors
      }
    });
  }
}

export const audioSettings = new AudioSettingsManager();
