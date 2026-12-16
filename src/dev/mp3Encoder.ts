/**
 * Developer-only mono 64 kbps MP3 encoder & quick FFT audio quality check.
 * Uses @breezystack/lamejs and fft.js — NEVER bundled into the production student build.
 */
import * as lamejsMod from '@breezystack/lamejs';
import FFT from 'fft.js';

type Mp3EncoderCtor = new (
  channels: number,
  sampleRate: number,
  kbps: number
) => {
  encodeBuffer(left: Int16Array): Int8Array;
  flush(): Int8Array;
};

function getMp3EncoderCtor(): Mp3EncoderCtor {
  const mod = lamejsMod as unknown as {
    Mp3Encoder?: Mp3EncoderCtor;
    default?: { Mp3Encoder?: Mp3EncoderCtor; default?: { Mp3Encoder?: Mp3EncoderCtor } };
  };
  const ctor =
    mod.Mp3Encoder ?? mod.default?.Mp3Encoder ?? mod.default?.default?.Mp3Encoder;
  if (typeof ctor !== 'function') {
    throw new Error('Mp3Encoder tidak ditemukan di @breezystack/lamejs');
  }
  return ctor;
}

export interface EncodedMp3Result {
  blob: Blob;
  bytes: Uint8Array;
  sizeBytes: number;
  durationSec: number;
  rawPeakLevel: number;
  peakLevel: number;
  rmsLevel: number;
  rawClippedRatio: number;
  dominantHz: number;
}

const TARGET_PEAK = 0.9;
const MAX_SAFE_GAIN = 12;
const CLIP_GUARD = 0.98;

/**
 * Normalizes mono PCM samples so the peak reaches 0.90 without clipping,
 * computes quality metrics (RMS & raw clipping ratio), then encodes into MP3 mono 64 kbps.
 */
export function encodeMonoMp364kbps(
  samples: Float32Array,
  sampleRate: number
): EncodedMp3Result {
  let rawPeak = 0;
  let sumSq = 0;
  let rawClippedCount = 0;

  for (let i = 0; i < samples.length; i++) {
    const val = samples[i];
    const abs = Math.abs(val);
    if (abs > rawPeak) rawPeak = abs;
    sumSq += val * val;
    if (abs >= 0.985) rawClippedCount++;
  }

  const rmsLevel = samples.length > 0 ? Math.sqrt(sumSq / samples.length) : 0;
  const rawClippedRatio = samples.length > 0 ? rawClippedCount / samples.length : 0;

  const gain = rawPeak > 1e-4 ? Math.min(TARGET_PEAK / rawPeak, MAX_SAFE_GAIN) : 1;
  const normalized = new Float32Array(samples.length);
  const int16 = new Int16Array(samples.length);
  let normalizedPeak = 0;

  for (let i = 0; i < samples.length; i++) {
    const scaled = samples[i] * gain;
    const clamped = Math.max(-CLIP_GUARD, Math.min(CLIP_GUARD, scaled));
    normalized[i] = clamped;
    const abs = Math.abs(clamped);
    if (abs > normalizedPeak) normalizedPeak = abs;
    int16[i] = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
  }

  // Lightweight spectral check via fft.js on a 1024-sample mid-clip window
  let dominantHz = 0;
  const fftSize = 1024;
  if (normalized.length >= fftSize) {
    const start = Math.floor((normalized.length - fftSize) / 2);
    const fft = new FFT(fftSize);
    const input = new Array<number>(fftSize);
    for (let i = 0; i < fftSize; i++) {
      // Hann window
      const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));
      input[i] = normalized[start + i] * w;
    }
    const out = fft.createComplexArray();
    fft.realTransform(out, input);
    let maxMag = 0;
    let maxBin = 0;
    for (let bin = 2; bin < fftSize / 2; bin++) {
      const re = out[bin * 2];
      const im = out[bin * 2 + 1];
      const mag = re * re + im * im;
      if (mag > maxMag) {
        maxMag = mag;
        maxBin = bin;
      }
    }
    dominantHz = Math.round((maxBin * sampleRate) / fftSize);
  }

  const Mp3EncoderCtor = getMp3EncoderCtor();
  const encoder = new Mp3EncoderCtor(1, sampleRate, 64);
  const blockSize = 1152;
  const mp3Chunks: Uint8Array[] = [];

  for (let i = 0; i < int16.length; i += blockSize) {
    const slice = int16.subarray(i, Math.min(int16.length, i + blockSize));
    const encoded = encoder.encodeBuffer(slice);
    if (encoded.length > 0) {
      mp3Chunks.push(new Uint8Array(encoded));
    }
  }

  const flushed = encoder.flush();
  if (flushed.length > 0) {
    mp3Chunks.push(new Uint8Array(flushed));
  }

  const totalLen = mp3Chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const merged = new Uint8Array(totalLen);
  let offset = 0;
  for (const chunk of mp3Chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const blob = new Blob([merged], { type: 'audio/mpeg' });
  return {
    blob,
    bytes: merged,
    sizeBytes: merged.byteLength,
    durationSec: sampleRate > 0 ? samples.length / sampleRate : 0,
    rawPeakLevel: rawPeak,
    peakLevel: normalizedPeak,
    rmsLevel,
    rawClippedRatio,
    dominantHz,
  };
}
