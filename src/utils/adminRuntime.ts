export const STUDENT_PROFILE_STORAGE_KEY = 'odyssey_pelajar_profile_v1';
export const ADMIN_PROFILE_STORAGE_KEY = 'odyssey_admin_profile_v1';

export const STUDENT_LIVE_CULTURE_STORAGE_KEY = 'odyssey_live_culture_progress_v1';
export const ADMIN_LIVE_CULTURE_STORAGE_KEY = 'odyssey_admin_live_culture_progress_v1';

export const STUDENT_SEEN_STORIES_STORAGE_KEY = 'petualangan_nusantara_seen_stories_v1';
export const ADMIN_SEEN_STORIES_STORAGE_KEY = 'odyssey_admin_seen_stories_v1';

export interface AdminTestFlags {
  invincible: boolean;
  showCorrectAnswer: boolean;
  noTimeLimit: boolean;
}

export const DEFAULT_ADMIN_TEST_FLAGS: AdminTestFlags = {
  invincible: false,
  showCorrectAnswer: false,
  noTimeLimit: false,
};

export interface AdminRuntimeSnapshot {
  adminModeActive: boolean;
  testFlags: AdminTestFlags;
}

type AdminRuntimeListener = (snapshot: AdminRuntimeSnapshot) => void;
type OpenCastHandler = (characterQuery: string) => void;

let currentState: AdminRuntimeSnapshot = {
  adminModeActive: false,
  testFlags: { ...DEFAULT_ADMIN_TEST_FLAGS },
};

const listeners = new Set<AdminRuntimeListener>();
let openCastHandler: OpenCastHandler | null = null;

function notify(): void {
  const snap: AdminRuntimeSnapshot = {
    adminModeActive: currentState.adminModeActive,
    testFlags: { ...currentState.testFlags },
  };
  listeners.forEach((fn) => {
    try {
      fn(snap);
    } catch {
      // Abaikan error listener individual
    }
  });
}

export function getAdminRuntimeSnapshot(): AdminRuntimeSnapshot {
  return {
    adminModeActive: currentState.adminModeActive,
    testFlags: { ...currentState.testFlags },
  };
}

export function isAdminModeActive(): boolean {
  return currentState.adminModeActive;
}

export function setAdminModeActive(active: boolean): void {
  if (currentState.adminModeActive === active) return;
  currentState = {
    ...currentState,
    adminModeActive: active,
  };
  notify();
}

export function getAdminTestFlags(): AdminTestFlags {
  return { ...currentState.testFlags };
}

export function setAdminTestFlags(next: AdminTestFlags): void {
  currentState = {
    ...currentState,
    testFlags: {
      invincible: Boolean(next.invincible),
      showCorrectAnswer: Boolean(next.showCorrectAnswer),
      noTimeLimit: Boolean(next.noTimeLimit),
    },
  };
  notify();
}

export function resetAdminTestFlags(): void {
  setAdminTestFlags(DEFAULT_ADMIN_TEST_FLAGS);
}

export function subscribeAdminRuntime(listener: AdminRuntimeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function registerOpenAdminCastHandler(handler: OpenCastHandler | null): void {
  openCastHandler = handler;
}

export function requestOpenAdminCast(characterQuery: string): void {
  if (!currentState.adminModeActive) return;
  openCastHandler?.(characterQuery);
}

export function getActiveLiveCultureStorageKey(): string {
  return currentState.adminModeActive
    ? ADMIN_LIVE_CULTURE_STORAGE_KEY
    : STUDENT_LIVE_CULTURE_STORAGE_KEY;
}

export function getActiveSeenStoriesStorageKey(): string {
  return currentState.adminModeActive
    ? ADMIN_SEEN_STORIES_STORAGE_KEY
    : STUDENT_SEEN_STORIES_STORAGE_KEY;
}

export function clearAdminTestStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ADMIN_PROFILE_STORAGE_KEY);
    window.localStorage.removeItem(ADMIN_LIVE_CULTURE_STORAGE_KEY);
    window.localStorage.removeItem(ADMIN_SEEN_STORIES_STORAGE_KEY);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}
