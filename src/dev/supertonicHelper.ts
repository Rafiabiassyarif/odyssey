/**
 * Based directly on https://github.com/supertone-oss-archive/supertonic/blob/main/web/helper.js
 * Original code license: MIT License (Supertone OSS Archive)
 * Model: https://huggingface.co/supertone-oss-archive/supertonic-3/resolve/aafc6e32416a594460b32413efc49d7fe4ce6d46/
 * Model license: OpenRAIL-M
 *
 * Developer-only module: NEVER bundled into the production student build (gated by import.meta.env.DEV).
 */
import * as ort from 'onnxruntime-web';

export const SUPERTONIC_MODEL_BASE_URL =
  'https://huggingface.co/supertone-oss-archive/supertonic-3/resolve/aafc6e32416a594460b32413efc49d7fe4ce6d46';

export const SUPERTONIC_CACHE_NAME =
  'supertonic-3-aafc6e32416a594460b32413efc49d7fe4ce6d46';

export const AVAILABLE_LANGS = [
  'en', 'ko', 'ja', 'ar', 'bg', 'cs', 'da', 'de', 'el', 'es', 'et', 'fi', 'fr',
  'hi', 'hr', 'hu', 'id', 'it', 'lt', 'lv', 'nl', 'pl', 'pt', 'ro', 'ru', 'sk',
  'sl', 'sv', 'tr', 'uk', 'vi', 'na',
] as const;

export const VOICE_CODES = [
  'M1', 'M2', 'M3', 'M4', 'M5',
  'F1', 'F2', 'F3', 'F4', 'F5',
] as const;

export type SupertonicVoiceCode = (typeof VOICE_CODES)[number];

export interface SupertonicConfig {
  ae: {
    sample_rate: number;
    base_chunk_size: number;
  };
  ttl: {
    chunk_compress_factor: number;
    latent_dim: number;
  };
}

export interface ModelLoadProgress {
  phase: 'downloading' | 'initializing' | 'ready';
  fileName: string;
  fileIndex: number;
  fileTotal: number;
  loadedBytes: number;
  totalBytes: number;
  overallLoadedBytes: number;
  overallTotalBytes: number;
  fromCache: boolean;
  backend?: 'webgpu' | 'wasm';
}

export function isValidLang(lang: string): boolean {
  return (AVAILABLE_LANGS as readonly string[]).includes(lang);
}

/**
 * Unicode Text Processor (ported directly from supertonic/web/helper.js)
 */
export class UnicodeProcessor {
  private indexer: number[];

  constructor(indexer: number[]) {
    this.indexer = indexer;
  }

  call(textList: string[], langList: string[]) {
    const processedTexts = textList.map((text, i) => this.preprocessText(text, langList[i]));
    const textIdsLengths = processedTexts.map((text) => text.length);
    const maxLen = Math.max(...textIdsLengths);

    const textIds = processedTexts.map((text) => {
      const row = new Array<number>(maxLen).fill(0);
      for (let j = 0; j < text.length; j++) {
        const codePoint = text.codePointAt(j) ?? 0;
        row[j] = codePoint < this.indexer.length ? this.indexer[codePoint] : -1;
      }
      return row;
    });

    const textMask = this.getTextMask(textIdsLengths);
    return { textIds, textMask };
  }

  preprocessText(text: string, lang: string): string {
    text = text.normalize('NFKD');

    // Remove emojis (wide Unicode range)
    const emojiPattern =
      /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]+/gu;
    text = text.replace(emojiPattern, '');

    const replacements: Record<string, string> = {
      '–': '-',
      '‑': '-',
      '—': '-',
      '_': ' ',
      '\u201C': '"',
      '\u201D': '"',
      '\u2018': "'",
      '\u2019': "'",
      '´': "'",
      '`': "'",
      '[': ' ',
      ']': ' ',
      '|': ' ',
      '/': ' ',
      '#': ' ',
      '→': ' ',
      '←': ' ',
    };
    for (const [k, v] of Object.entries(replacements)) {
      text = text.replaceAll(k, v);
    }

    text = text.replace(/[♥☆♡©\\]/g, '');

    const exprReplacements: Record<string, string> = {
      '@': ' at ',
      'e.g.,': 'for example, ',
      'i.e.,': 'that is, ',
    };
    for (const [k, v] of Object.entries(exprReplacements)) {
      text = text.replaceAll(k, v);
    }

    text = text.replace(/ ,/g, ',');
    text = text.replace(/ \./g, '.');
    text = text.replace(/ !/g, '!');
    text = text.replace(/ \?/g, '?');
    text = text.replace(/ ;/g, ';');
    text = text.replace(/ :/g, ':');
    text = text.replace(/ '/g, "'");

    while (text.includes('""')) text = text.replace('""', '"');
    while (text.includes("''")) text = text.replace("''", "'");
    while (text.includes('``')) text = text.replace('``', '`');

    text = text.replace(/\s+/g, ' ').trim();

    if (!/[.!?;:,'"')\]}…。」』】〉》›»]$/.test(text)) {
      text += '.';
    }

    if (!isValidLang(lang)) {
      throw new Error(`Invalid language: ${lang}`);
    }

    return `<${lang}>${text}</${lang}>`;
  }

  getTextMask(textIdsLengths: number[]) {
    const maxLen = Math.max(...textIdsLengths);
    return this.lengthToMask(textIdsLengths, maxLen);
  }

  lengthToMask(lengths: number[], maxLen: number | null = null): number[][][] {
    const actualMaxLen = maxLen || Math.max(...lengths);
    return lengths.map((len) => {
      const row = new Array<number>(actualMaxLen).fill(0.0);
      for (let j = 0; j < Math.min(len, actualMaxLen); j++) {
        row[j] = 1.0;
      }
      return [row];
    });
  }
}

/**
 * Style class to hold TTL and DP tensors (ported directly from supertonic/web/helper.js)
 */
export class Style {
  public ttl: ort.Tensor;
  public dp: ort.Tensor;

  constructor(ttlTensor: ort.Tensor, dpTensor: ort.Tensor) {
    this.ttl = ttlTensor;
    this.dp = dpTensor;
  }
}

/**
 * Chunk text into manageable segments (ported directly from supertonic/web/helper.js)
 */
export function chunkText(text: string, maxLen = 300): string[] {
  const paragraphs = text
    .trim()
    .split(/\n\s*\n+/)
    .filter((p) => p.trim());
  const chunks: string[] = [];

  for (let paragraph of paragraphs) {
    paragraph = paragraph.trim();
    if (!paragraph) continue;

    const sentences = paragraph.split(
      /(?<!Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.|Sr\.|Jr\.|Ph\.D\.|etc\.|e\.g\.|i\.e\.|vs\.|Inc\.|Ltd\.|Co\.|Corp\.|St\.|Ave\.|Blvd\.)(?<!\b[A-Z]\.)(?<=[.!?])\s+/
    );

    let currentChunk = '';
    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length + 1 <= maxLen) {
        currentChunk += (currentChunk ? ' ' : '') + sentence;
      } else {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = sentence;
      }
    }
    if (currentChunk) chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Text-to-Speech inference class (ported directly from supertonic/web/helper.js)
 */
export class TextToSpeech {
  public cfgs: SupertonicConfig;
  public textProcessor: UnicodeProcessor;
  public dpOrt: ort.InferenceSession;
  public textEncOrt: ort.InferenceSession;
  public vectorEstOrt: ort.InferenceSession;
  public vocoderOrt: ort.InferenceSession;
  public sampleRate: number;

  constructor(
    cfgs: SupertonicConfig,
    textProcessor: UnicodeProcessor,
    dpOrt: ort.InferenceSession,
    textEncOrt: ort.InferenceSession,
    vectorEstOrt: ort.InferenceSession,
    vocoderOrt: ort.InferenceSession
  ) {
    this.cfgs = cfgs;
    this.textProcessor = textProcessor;
    this.dpOrt = dpOrt;
    this.textEncOrt = textEncOrt;
    this.vectorEstOrt = vectorEstOrt;
    this.vocoderOrt = vocoderOrt;
    this.sampleRate = cfgs.ae.sample_rate;
  }

  async _infer(
    textList: string[],
    langList: string[],
    style: Style,
    totalStep: number,
    speed = 1.05,
    progressCallback: ((step: number, total: number) => void) | null = null
  ): Promise<{ wav: Float32Array; duration: number[] }> {
    const bsz = textList.length;

    const { textIds, textMask } = this.textProcessor.call(textList, langList);

    const textIdsFlat = new BigInt64Array(textIds.flat().map((x) => BigInt(x)));
    const textIdsShape = [bsz, textIds[0].length];
    const textIdsTensor = new ort.Tensor('int64', textIdsFlat, textIdsShape);

    const textMaskFlat = new Float32Array(textMask.flat(2));
    const textMaskShape = [bsz, 1, textMask[0][0].length];
    const textMaskTensor = new ort.Tensor('float32', textMaskFlat, textMaskShape);

    // Predict duration
    const dpOutputs = await this.dpOrt.run({
      text_ids: textIdsTensor,
      style_dp: style.dp,
      text_mask: textMaskTensor,
    });
    const duration = Array.from(dpOutputs.duration.data as Float32Array);

    for (let i = 0; i < duration.length; i++) {
      duration[i] /= speed;
    }

    // Encode text
    const textEncOutputs = await this.textEncOrt.run({
      text_ids: textIdsTensor,
      style_ttl: style.ttl,
      text_mask: textMaskTensor,
    });
    const textEmb = textEncOutputs.text_emb;

    // Sample noisy latent
    let { xt, latentMask } = this.sampleNoisyLatent(
      duration,
      this.sampleRate,
      this.cfgs.ae.base_chunk_size,
      this.cfgs.ttl.chunk_compress_factor,
      this.cfgs.ttl.latent_dim
    );

    const latentMaskFlat = new Float32Array(latentMask.flat(2));
    const latentMaskShape = [bsz, 1, latentMask[0][0].length];
    const latentMaskTensor = new ort.Tensor('float32', latentMaskFlat, latentMaskShape);

    const totalStepArray = new Float32Array(bsz).fill(totalStep);
    const totalStepTensor = new ort.Tensor('float32', totalStepArray, [bsz]);

    // Denoising loop
    for (let step = 0; step < totalStep; step++) {
      if (progressCallback) progressCallback(step + 1, totalStep);

      const currentStepArray = new Float32Array(bsz).fill(step);
      const currentStepTensor = new ort.Tensor('float32', currentStepArray, [bsz]);

      const xtFlat = new Float32Array(xt.flat(2));
      const xtShape = [bsz, xt[0].length, xt[0][0].length];
      const xtTensor = new ort.Tensor('float32', xtFlat, xtShape);

      const vectorEstOutputs = await this.vectorEstOrt.run({
        noisy_latent: xtTensor,
        text_emb: textEmb,
        style_ttl: style.ttl,
        latent_mask: latentMaskTensor,
        text_mask: textMaskTensor,
        current_step: currentStepTensor,
        total_step: totalStepTensor,
      });

      const denoised = vectorEstOutputs.denoised_latent.data as Float32Array;
      const latentDim = xt[0].length;
      const latentLen = xt[0][0].length;
      const nextXt: number[][][] = [];
      let idx = 0;
      for (let b = 0; b < bsz; b++) {
        const batch: number[][] = [];
        for (let d = 0; d < latentDim; d++) {
          const row = new Array<number>(latentLen);
          for (let t = 0; t < latentLen; t++) {
            row[t] = denoised[idx++];
          }
          batch.push(row);
        }
        nextXt.push(batch);
      }
      xt = nextXt;
    }

    // Generate waveform
    const finalXtFlat = new Float32Array(xt.flat(2));
    const finalXtShape = [bsz, xt[0].length, xt[0][0].length];
    const finalXtTensor = new ort.Tensor('float32', finalXtFlat, finalXtShape);

    const vocoderOutputs = await this.vocoderOrt.run({
      latent: finalXtTensor,
    });

    const wavRaw = vocoderOutputs.wav_tts.data as Float32Array;
    const expectedSamples = Math.min(wavRaw.length, Math.max(1, Math.floor(duration[0] * this.sampleRate)));
    const wav = new Float32Array(wavRaw.subarray(0, expectedSamples));
    return { wav, duration };
  }

  /**
   * Always forces Bahasa Indonesia ('id') per project requirement.
   */
  async call(
    text: string,
    style: Style,
    totalStep = 5,
    speed = 1.05,
    silenceDuration = 0.25,
    progressCallback: ((step: number, total: number) => void) | null = null
  ): Promise<{ wav: Float32Array; duration: number }> {
    const lang = 'id';
    const textList = chunkText(text, 300);
    const segments: Float32Array[] = [];
    let totalSamples = 0;
    let totalDur = 0;

    for (let i = 0; i < textList.length; i++) {
      const { wav, duration } = await this._infer(
        [textList[i]],
        [lang],
        style,
        totalStep,
        speed,
        progressCallback
      );
      if (segments.length > 0) {
        const silenceLen = Math.floor(silenceDuration * this.sampleRate);
        segments.push(new Float32Array(silenceLen));
        totalSamples += silenceLen;
        totalDur += silenceDuration;
      }
      segments.push(wav);
      totalSamples += wav.length;
      totalDur += duration[0];
    }

    const merged = new Float32Array(totalSamples);
    let offset = 0;
    for (const seg of segments) {
      merged.set(seg, offset);
      offset += seg.length;
    }

    return { wav: merged, duration: totalDur };
  }

  sampleNoisyLatent(
    duration: number[],
    sampleRate: number,
    baseChunkSize: number,
    chunkCompress: number,
    latentDim: number
  ) {
    const bsz = duration.length;
    const maxDur = Math.max(...duration);
    const wavLenMax = Math.floor(maxDur * sampleRate);
    const wavLengths = duration.map((d) => Math.floor(d * sampleRate));

    const chunkSize = baseChunkSize * chunkCompress;
    const latentLen = Math.floor((wavLenMax + chunkSize - 1) / chunkSize);
    const latentDimVal = latentDim * chunkCompress;

    const xt: number[][][] = [];
    for (let b = 0; b < bsz; b++) {
      const batch: number[][] = [];
      for (let d = 0; d < latentDimVal; d++) {
        const row = new Array<number>(latentLen);
        for (let t = 0; t < latentLen; t++) {
          const u1 = Math.max(0.0001, Math.random());
          const u2 = Math.random();
          row[t] = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        }
        batch.push(row);
      }
      xt.push(batch);
    }

    const latentLengths = wavLengths.map((len) => Math.floor((len + chunkSize - 1) / chunkSize));
    const latentMask = this.lengthToMask(latentLengths, latentLen);

    for (let b = 0; b < bsz; b++) {
      for (let d = 0; d < latentDimVal; d++) {
        for (let t = 0; t < latentLen; t++) {
          xt[b][d][t] *= latentMask[b][0][t];
        }
      }
    }

    return { xt, latentMask };
  }

  lengthToMask(lengths: number[], maxLen: number | null = null): number[][][] {
    const actualMaxLen = maxLen || Math.max(...lengths);
    return lengths.map((len) => {
      const row = new Array<number>(actualMaxLen).fill(0.0);
      for (let j = 0; j < Math.min(len, actualMaxLen); j++) {
        row[j] = 1.0;
      }
      return [row];
    });
  }
}

/** Known file sizes at commit aafc6e32416a594460b32413efc49d7fe4ce6d46 for accurate progress bar */
const CORE_MODEL_FILES = [
  { rel: 'onnx/tts.json', label: 'Konfigurasi TTS (tts.json)', approxBytes: 8_253 },
  { rel: 'onnx/unicode_indexer.json', label: 'Indeks Unicode', approxBytes: 277_676 },
  { rel: 'onnx/duration_predictor.onnx', label: 'Duration Predictor', approxBytes: 3_700_147 },
  { rel: 'onnx/text_encoder.onnx', label: 'Text Encoder', approxBytes: 36_416_150 },
  { rel: 'onnx/vector_estimator.onnx', label: 'Vector Estimator', approxBytes: 256_534_781 },
  { rel: 'onnx/vocoder.onnx', label: 'Vocoder', approxBytes: 101_424_195 },
] as const;

const TOTAL_APPROX_BYTES = CORE_MODEL_FILES.reduce((sum, f) => sum + f.approxBytes, 0);

/**
 * Downloads a model artifact from HuggingFace with byte-level streaming progress
 * and stores it in Browser Cache Storage (never saved to the project repo).
 */
export async function fetchWithBrowserCache(
  relPath: string,
  onProgress?: (loaded: number, total: number, fromCache: boolean) => void
): Promise<ArrayBuffer> {
  const url = `${SUPERTONIC_MODEL_BASE_URL}/${relPath}`;
  const hasCacheApi = typeof caches !== 'undefined';

  if (hasCacheApi) {
    try {
      const cache = await caches.open(SUPERTONIC_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) {
        const buf = await cached.arrayBuffer();
        onProgress?.(buf.byteLength, buf.byteLength, true);
        return buf;
      }
    } catch {
      // Fall through to network fetch if Cache Storage is restricted
    }
  }

  const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (!response.ok) {
    throw new Error(`Gagal mengunduh ${relPath} (HTTP ${response.status})`);
  }

  const contentLengthHeader = response.headers.get('content-length');
  const totalBytes = contentLengthHeader ? Number(contentLengthHeader) : 0;

  let buffer: ArrayBuffer;
  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        onProgress?.(received, totalBytes || received, false);
      }
    }

    const merged = new Uint8Array(received);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    buffer = merged.buffer;
  } else {
    buffer = await response.arrayBuffer();
    onProgress?.(buffer.byteLength, buffer.byteLength, false);
  }

  if (hasCacheApi) {
    try {
      const cache = await caches.open(SUPERTONIC_CACHE_NAME);
      const contentType = relPath.endsWith('.json')
        ? 'application/json'
        : 'application/octet-stream';
      await cache.put(
        url,
        new Response(buffer.slice(0), {
          headers: {
            'Content-Type': contentType,
            'Content-Length': String(buffer.byteLength),
          },
        })
      );
    } catch {
      // Cache quota may be full; model still works in memory for current session
    }
  }

  return buffer;
}

export async function clearSupertonicBrowserCache(): Promise<void> {
  if (typeof caches !== 'undefined') {
    await caches.delete(SUPERTONIC_CACHE_NAME);
  }
}

export async function isSupertonicCached(): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(SUPERTONIC_CACHE_NAME);
    const checks = await Promise.all(
      CORE_MODEL_FILES.map((f) => cache.match(`${SUPERTONIC_MODEL_BASE_URL}/${f.rel}`))
    );
    return checks.every(Boolean);
  } catch {
    return false;
  }
}

const loadedVoiceStyles = new Map<SupertonicVoiceCode, Style>();

export async function loadVoiceStyleByCode(code: SupertonicVoiceCode): Promise<Style> {
  const existing = loadedVoiceStyles.get(code);
  if (existing) return existing;

  const buf = await fetchWithBrowserCache(`voice_styles/${code}.json`);
  const jsonText = new TextDecoder().decode(buf);
  const voiceStyle = JSON.parse(jsonText) as {
    style_ttl: { dims: number[]; data: unknown[] };
    style_dp: { dims: number[]; data: unknown[] };
  };

  const ttlDims = voiceStyle.style_ttl.dims;
  const dpDims = voiceStyle.style_dp.dims;

  const ttlFlat = new Float32Array(
    (voiceStyle.style_ttl.data as number[][][]).flat(Infinity) as number[]
  );
  const dpFlat = new Float32Array(
    (voiceStyle.style_dp.data as number[][][]).flat(Infinity) as number[]
  );

  const style = new Style(
    new ort.Tensor('float32', ttlFlat, [1, ttlDims[1], ttlDims[2]]),
    new ort.Tensor('float32', dpFlat, [1, dpDims[1], dpDims[2]])
  );
  loadedVoiceStyles.set(code, style);
  return style;
}

export async function loadSupertonicTTS(
  onProgress?: (p: ModelLoadProgress) => void
): Promise<{
  tts: TextToSpeech;
  cfgs: SupertonicConfig;
  backend: 'webgpu' | 'wasm';
}> {
  // Point ONNX Runtime Web to authenticated admin WASM endpoint (works in both dev and prod)
  if (typeof window !== 'undefined') {
    ort.env.wasm.wasmPaths = '/api/admin/ort-wasm/';
  }

  // Suppress benign WebGPU shape-op CPU assignment warnings ([W:onnxruntime:]) while keeping real errors visible
  ort.env.logLevel = 'error';

  // Keep WASM single-threaded when crossOriginIsolated is false to avoid SharedArrayBuffer errors
  if (typeof self !== 'undefined' && !self.crossOriginIsolated) {
    ort.env.wasm.numThreads = 1;
  }

  const buffers: Record<string, ArrayBuffer> = {};
  let completedBytes = 0;

  for (let i = 0; i < CORE_MODEL_FILES.length; i++) {
    const item = CORE_MODEL_FILES[i];
    const buf = await fetchWithBrowserCache(item.rel, (loaded, total, fromCache) => {
      onProgress?.({
        phase: 'downloading',
        fileName: item.label,
        fileIndex: i + 1,
        fileTotal: CORE_MODEL_FILES.length,
        loadedBytes: loaded,
        totalBytes: total || item.approxBytes,
        overallLoadedBytes: Math.min(TOTAL_APPROX_BYTES, completedBytes + loaded),
        overallTotalBytes: TOTAL_APPROX_BYTES,
        fromCache,
      });
    });
    buffers[item.rel] = buf;
    completedBytes += item.approxBytes;
  }

  const cfgs = JSON.parse(new TextDecoder().decode(buffers['onnx/tts.json'])) as SupertonicConfig;
  const indexer = JSON.parse(
    new TextDecoder().decode(buffers['onnx/unicode_indexer.json'])
  ) as number[];
  const textProcessor = new UnicodeProcessor(indexer);

  const createSessions = async (provider: 'webgpu' | 'wasm') => {
    const opts: ort.InferenceSession.SessionOptions = {
      executionProviders: [provider],
      graphOptimizationLevel: 'all',
      logSeverityLevel: 3,
    };
    const modelOrder = [
      { rel: 'onnx/duration_predictor.onnx', label: 'Duration Predictor' },
      { rel: 'onnx/text_encoder.onnx', label: 'Text Encoder' },
      { rel: 'onnx/vector_estimator.onnx', label: 'Vector Estimator' },
      { rel: 'onnx/vocoder.onnx', label: 'Vocoder' },
    ];
    const sessions: ort.InferenceSession[] = [];
    for (let i = 0; i < modelOrder.length; i++) {
      onProgress?.({
        phase: 'initializing',
        fileName: `${modelOrder[i].label} (${provider.toUpperCase()})`,
        fileIndex: i + 1,
        fileTotal: modelOrder.length,
        loadedBytes: 1,
        totalBytes: 1,
        overallLoadedBytes: TOTAL_APPROX_BYTES,
        overallTotalBytes: TOTAL_APPROX_BYTES,
        fromCache: true,
        backend: provider,
      });
      const bytes = new Uint8Array(buffers[modelOrder[i].rel]);
      sessions.push(await ort.InferenceSession.create(bytes, opts));
    }
    return sessions;
  };

  let backend: 'webgpu' | 'wasm' = 'wasm';
  let sessions: ort.InferenceSession[];

  const hasWebGpu =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as unknown as { gpu?: unknown }).gpu);

  if (hasWebGpu) {
    try {
      sessions = await createSessions('webgpu');
      backend = 'webgpu';
    } catch {
      sessions = await createSessions('wasm');
      backend = 'wasm';
    }
  } else {
    sessions = await createSessions('wasm');
    backend = 'wasm';
  }

  const [dpOrt, textEncOrt, vectorEstOrt, vocoderOrt] = sessions;
  const tts = new TextToSpeech(cfgs, textProcessor, dpOrt, textEncOrt, vectorEstOrt, vocoderOrt);

  onProgress?.({
    phase: 'ready',
    fileName: 'Model siap dipakai',
    fileIndex: CORE_MODEL_FILES.length,
    fileTotal: CORE_MODEL_FILES.length,
    loadedBytes: TOTAL_APPROX_BYTES,
    totalBytes: TOTAL_APPROX_BYTES,
    overallLoadedBytes: TOTAL_APPROX_BYTES,
    overallTotalBytes: TOTAL_APPROX_BYTES,
    fromCache: true,
    backend,
  });

  return { tts, cfgs, backend };
}
