import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppSettings } from "../types";

const SETTINGS_KEY = "bloomlearn_settings";
/** The same key childProfiles.ts keeps the active child under. */
const ACTIVE_CHILD_KEY = "bloomlearn_active_child_id";

const DEFAULT_SETTINGS: AppSettings = {
  language: "en-US",
  soundEnabled: true,
  autoSpeak: true,
  speechRate: 0.88,
  onboarded: false,
  saveHistory: true,
};

const SUPPORTED_LANGUAGES: AppSettings["language"][] = ["en-US", "ar-SA"];

/**
 * Settings each child keeps for themself: two children sharing one phone each
 * get their own language, read-aloud and speed. The rest (onboarding done)
 * belongs to the device. The parent passcode and AI keys are stored elsewhere
 * and are shared by the whole device.
 */
const CHILD_FIELDS = ["language", "soundEnabled", "autoSpeak", "speechRate", "saveHistory"] as const;
type ChildSettings = Pick<AppSettings, (typeof CHILD_FIELDS)[number]>;

function childKey(childId: string): string {
  return `${SETTINGS_KEY}_${childId}`;
}

function pickChild(s: AppSettings): ChildSettings {
  const out: Partial<ChildSettings> = {};
  for (const k of CHILD_FIELDS) (out as Record<string, unknown>)[k] = s[k];
  return out as ChildSettings;
}

function clean(s: AppSettings): AppSettings {
  // only English and Arabic are offered; anything else falls back to English
  return SUPPORTED_LANGUAGES.includes(s.language) ? s : { ...s, language: "en-US" };
}

export function defaultSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS };
}

/** The device's own settings (used when no child is chosen, and as a new child's start). */
let deviceCache: AppSettings = DEFAULT_SETTINGS;
/** What the app uses now: the device settings with the active child's on top. */
let settingsCache: AppSettings = DEFAULT_SETTINGS;
let activeChild: string | null = null;
let hydrated = false;

const listeners = new Set<(s: AppSettings) => void>();

/** Called when the settings in use change because another child became active. */
export function subscribeSettings(cb: (s: AppSettings) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

async function readChild(childId: string): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(childKey(childId));
    if (raw) return clean({ ...deviceCache, ...JSON.parse(raw) });
  } catch {
    /* fall through */
  }
  // a child's first time: start from this phone's settings and keep them as theirs
  const start = { ...deviceCache };
  AsyncStorage.setItem(childKey(childId), JSON.stringify(pickChild(start))).catch(() => {});
  return start;
}

export async function hydrateStorage(): Promise<void> {
  try {
    const rawSettings = await AsyncStorage.getItem(SETTINGS_KEY);
    deviceCache = clean(rawSettings ? { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) } : DEFAULT_SETTINGS);
    activeChild = await AsyncStorage.getItem(ACTIVE_CHILD_KEY);
    settingsCache = activeChild ? await readChild(activeChild) : deviceCache;
  } catch {
    deviceCache = settingsCache = DEFAULT_SETTINGS;
  }
  hydrated = true;
}

/** Use this child's settings from now on (null: the device's own). */
export async function switchChildForSettings(childId: string | null): Promise<void> {
  if (!hydrated) await hydrateStorage();
  if (childId === activeChild && hydrated) return;
  activeChild = childId;
  settingsCache = childId ? await readChild(childId) : deviceCache;
  listeners.forEach((cb) => cb(settingsCache));
}

/** Forget a deleted child's settings. */
export function removeChildSettings(childId: string): void {
  AsyncStorage.removeItem(childKey(childId)).catch(() => {});
}

export function isHydrated(): boolean {
  return hydrated;
}

export function loadSettings(): AppSettings {
  return settingsCache;
}

export function saveSettings(settings: AppSettings): void {
  settingsCache = settings;
  if (activeChild) {
    // the child's own choices go to the child; the device keeps only its own part
    AsyncStorage.setItem(childKey(activeChild), JSON.stringify(pickChild(settings))).catch(() => {});
    deviceCache = { ...deviceCache, onboarded: settings.onboarded };
  } else {
    deviceCache = settings;
  }
  AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(deviceCache)).catch(() => {});
}
