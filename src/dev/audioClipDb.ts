/**
 * Developer-only IndexedDB persistence for generated Studio Suara MP3 clips.
 * Allows generated clips to survive browser reloads without losing work.
 * NEVER bundled into the production student build.
 */
import type { SupertonicVoiceCode } from './supertonicHelper';

const DB_NAME = 'odyssey_studio_suara_clips_v1';
const DB_VERSION = 1;
const STORE_NAME = 'clips';

export interface StoredClipRecord {
  id_audio: string;
  bytes: ArrayBuffer;
  sizeBytes: number;
  durationSec: number;
  genTimeMs: number;
  speed: number;
  voiceCode: SupertonicVoiceCode;
  peakLevel: number;
  rawPeakLevel?: number;
  rmsLevel?: number;
  rawClippedRatio?: number;
  spokenText?: string;
  needsReview?: boolean;
  reviewReasons?: string[];
  isTemporary: boolean;
  needsRegen: boolean;
  createdAt: number;
}

function openClipDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id_audio' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadAllSavedClips(): Promise<StoredClipRecord[]> {
  const db = await openClipDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const result = Array.isArray(req.result) ? (req.result as StoredClipRecord[]) : [];
        db.close();
        resolve(result);
      };
      req.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function saveClipToDb(record: StoredClipRecord): Promise<void> {
  const db = await openClipDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function markClipsNeedsRegenInDb(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await openClipDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const id of ids) {
        const getReq = store.get(id);
        getReq.onsuccess = () => {
          const existing = getReq.result as StoredClipRecord | undefined;
          if (existing) {
            store.put({ ...existing, needsRegen: true });
          }
        };
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function deleteClipFromDb(idAudio: string): Promise<void> {
  const db = await openClipDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(idAudio);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function clearAllClipsFromDb(): Promise<void> {
  const db = await openClipDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
