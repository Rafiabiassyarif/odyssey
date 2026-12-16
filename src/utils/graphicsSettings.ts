export type GraphicsQuality = 'rendah' | 'sedang' | 'tinggi';

export interface GraphicsPresetConfig {
  id: GraphicsQuality;
  label: string;
  shortDesc: string;
  bloom: boolean;
  shadows: boolean;
  decorativeProps: boolean;
  maxPixelRatio: number;
  shadowMapSize: number;
}

export interface GraphicsSettingsState {
  quality: GraphicsQuality;
  autoDowngrade: boolean;
}

export const GRAPHICS_PRESETS: Record<GraphicsQuality, GraphicsPresetConfig> = {
  rendah: {
    id: 'rendah',
    label: 'Rendah',
    shortDesc: 'Hemat baterai & ringan untuk HP. Tanpa bayangan, tanpa kilau bloom, hiasan dikurangi.',
    bloom: false,
    shadows: false,
    decorativeProps: false,
    maxPixelRatio: 1,
    shadowMapSize: 512,
  },
  sedang: {
    id: 'sedang',
    label: 'Sedang',
    shortDesc: 'Seimbang untuk HP & laptop. Bayangan aktif dengan resolusi seimbang, tanpa bloom.',
    bloom: false,
    shadows: true,
    decorativeProps: true,
    maxPixelRatio: 1.5,
    shadowMapSize: 1024,
  },
  tinggi: {
    id: 'tinggi',
    label: 'Tinggi',
    shortDesc: 'Tampilan penuh. Kilau bloom (WebGPU), bayangan tajam, dan semua hiasan pulau aktif.',
    bloom: true,
    shadows: true,
    decorativeProps: true,
    maxPixelRatio: 2,
    shadowMapSize: 2048,
  },
};

const GRAPHICS_STORAGE_KEY = 'odyssey_graphics_settings_v1';

function detectDefaultQuality(): GraphicsQuality {
  if (typeof window === 'undefined') return 'sedang';
  const narrowScreen = window.innerWidth < 900 || window.innerHeight < 520;
  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4;
  return narrowScreen || lowCores ? 'sedang' : 'tinggi';
}

function isValidQuality(val: unknown): val is GraphicsQuality {
  return val === 'rendah' || val === 'sedang' || val === 'tinggi';
}

function loadGraphicsSettings(): GraphicsSettingsState {
  const fallback: GraphicsSettingsState = {
    quality: detectDefaultQuality(),
    autoDowngrade: true,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(GRAPHICS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GraphicsSettingsState>;
    return {
      quality: isValidQuality(parsed.quality) ? parsed.quality : fallback.quality,
      autoDowngrade: parsed.autoDowngrade !== undefined ? Boolean(parsed.autoDowngrade) : true,
    };
  } catch {
    return fallback;
  }
}

class GraphicsSettingsManager {
  private state: GraphicsSettingsState = loadGraphicsSettings();
  private listeners = new Set<(next: GraphicsSettingsState) => void>();
  private autoNotices = new Set<(from: GraphicsQuality, to: GraphicsQuality) => void>();

  public get(): GraphicsSettingsState {
    return { ...this.state };
  }

  public getQuality(): GraphicsQuality {
    return this.state.quality;
  }

  public getPreset(quality?: GraphicsQuality): GraphicsPresetConfig {
    return GRAPHICS_PRESETS[quality ?? this.state.quality];
  }

  public update(patch: Partial<GraphicsSettingsState>) {
    const next: GraphicsSettingsState = {
      quality: isValidQuality(patch.quality) ? patch.quality : this.state.quality,
      autoDowngrade:
        patch.autoDowngrade !== undefined ? Boolean(patch.autoDowngrade) : this.state.autoDowngrade,
    };
    if (
      next.quality === this.state.quality &&
      next.autoDowngrade === this.state.autoDowngrade
    ) {
      return;
    }
    this.state = next;
    this.persist();
    const snap = this.get();
    this.listeners.forEach((cb) => cb(snap));
  }

  public setQuality(quality: GraphicsQuality) {
    this.update({ quality });
  }

  public stepDownQuality(): GraphicsQuality | null {
    if (!this.state.autoDowngrade) return null;
    const prev = this.state.quality;
    const next: GraphicsQuality | null =
      prev === 'tinggi' ? 'sedang' : prev === 'sedang' ? 'rendah' : null;
    if (!next) return null;
    this.state = { ...this.state, quality: next };
    this.persist();
    const snap = this.get();
    this.listeners.forEach((cb) => cb(snap));
    this.autoNotices.forEach((cb) => cb(prev, next));
    return next;
  }

  private persist() {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(GRAPHICS_STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota errors
    }
  }

  public subscribe(cb: (next: GraphicsSettingsState) => void): () => void {
    this.listeners.add(cb);
    cb(this.get());
    return () => {
      this.listeners.delete(cb);
    };
  }

  public onAutoDowngrade(
    cb: (from: GraphicsQuality, to: GraphicsQuality) => void
  ): () => void {
    this.autoNotices.add(cb);
    return () => {
      this.autoNotices.delete(cb);
    };
  }
}

export const graphicsSettings = new GraphicsSettingsManager();

/**
 * Monitors real frame pacing in 3D scenes and drops one graphics tier if
 * frame rate stays sluggish continuously (ignoring shader warmup & tab switches).
 */
export function createFpsDowngradeMonitor(
  isSoftwareGl: boolean,
  onDowngraded?: (from: GraphicsQuality, to: GraphicsQuality) => void
) {
  let warmupUntil = (typeof performance !== 'undefined' ? performance.now() : 0) + 2600;
  let windowStart = 0;
  let sampleCount = 0;
  let slowSamples = 0;
  let totalCostMs = 0;

  return {
    resetWarmup(ms = 2600) {
      warmupUntil = (typeof performance !== 'undefined' ? performance.now() : 0) + ms;
      windowStart = 0;
      sampleCount = 0;
      slowSamples = 0;
      totalCostMs = 0;
    },
    recordFrame(frameDeltaMs: number, renderWorkMs: number) {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!graphicsSettings.get().autoDowngrade) return;
      if (graphicsSettings.getQuality() === 'rendah') return;

      const now = performance.now();
      if (now < warmupUntil) return;
      // Ignore single huge pause spikes (e.g. tab switch or alert)
      if (frameDeltaMs > 300) {
        windowStart = now;
        sampleCount = 0;
        slowSamples = 0;
        totalCostMs = 0;
        return;
      }

      if (windowStart === 0) windowStart = now;

      const metricMs = isSoftwareGl ? renderWorkMs : frameDeltaMs;
      const slowThresholdMs = isSoftwareGl ? 58 : 44; // ~22.7 FPS on real rAF
      sampleCount += 1;
      totalCostMs += metricMs;
      if (metricMs > slowThresholdMs) slowSamples += 1;

      const elapsed = now - windowStart;
      if (elapsed >= 2600 && sampleCount >= 14) {
        const avgMs = totalCostMs / sampleCount;
        const slowRatio = slowSamples / sampleCount;
        windowStart = now;
        sampleCount = 0;
        slowSamples = 0;
        totalCostMs = 0;

        if (avgMs > slowThresholdMs || slowRatio >= 0.68) {
          const prev = graphicsSettings.getQuality();
          const next = graphicsSettings.stepDownQuality();
          if (next) {
            warmupUntil = now + 4000;
            onDowngraded?.(prev, next);
          }
        }
      }
    },
  };
}
