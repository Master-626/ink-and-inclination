import { retargetBranch } from "../engine/initial";
import { normalizeLocale } from "../locale";
import { BEAT_IDS, CHARACTER_IDS, FACT_KEYS, type GameState } from "../engine/types";

export const LIBRARY_KEY = "ink-inclination:library";
export const SETTINGS_KEY = "ink-inclination:settings";
export const SECRET_KEY = "ink-inclination:secret";

const SECRET_FIELDS = /api.?key|authorization|secret|password|token|endpoint|baseurl/i;

export interface SaveFile {
  version: 1;
  name: string;
  savedAt: string;
  state: GameState;
  undo: GameState[];
}

export interface Library {
  version: 1;
  autosave: SaveFile | null;
  slots: Array<SaveFile | null>;
  checkpoints: SaveFile[];
}

export function emptyLibrary(): Library {
  return { version: 1, autosave: null, slots: [null, null, null], checkpoints: [] };
}

export function stripSecrets(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stripSecrets(item));
  if (!value || typeof value !== "object") return value;
  const output: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (SECRET_FIELDS.test(key)) continue;
    output[key] = stripSecrets(item);
  }
  return output;
}

export function isGameState(value: unknown): value is GameState {
  if (!value || typeof value !== "object") return false;
  const state = value as Partial<GameState>;
  if (state.schema_version !== 1 || typeof state.revision !== "number" || typeof state.turn !== "number") return false;
  if (typeof state.chapter_id !== "string" || typeof state.branch_id !== "string") return false;
  if (!state.facts || typeof state.facts !== "object" || !state.beats || !state.relationships) return false;
  if (!Array.isArray(state.history) || !Array.isArray(state.events) || !Array.isArray(state.threads)) return false;
  for (const key of FACT_KEYS) {
    if (typeof state.facts[key] !== "string") return false;
  }
  for (const id of CHARACTER_IDS) {
    const relationship = state.relationships[id];
    if (!relationship || typeof relationship.rapport !== "number" || typeof relationship.trust !== "number") return false;
  }
  for (const id of BEAT_IDS) {
    if (!state.beats[id] || typeof state.beats[id].outcome !== "string") return false;
  }
  return normalizeLocale(state.story_language) !== null;
}

export function normalizeLoadedState(state: GameState): GameState {
  const story = normalizeLocale(state.story_language) ?? "en";
  return story === state.story_language ? state : { ...state, story_language: story };
}

export function parseImport(text: string): { ok: true; state: GameState } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "json" };
  }
  const cleaned = stripSecrets(raw) as Record<string, unknown> | unknown[] | null;
  const candidate = pickState(cleaned);
  if (!candidate || !isGameState(candidate)) return { ok: false, error: "shape" };
  return { ok: true, state: retargetBranch(normalizeLoadedState(candidate)) };
}

function pickState(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (record.state && typeof record.state === "object") return record.state;
  if (record.autosave && typeof record.autosave === "object") {
    return (record.autosave as { state?: unknown }).state ?? null;
  }
  return record;
}

export function secretMatches(
  record: { preset: string; endpoint: string; apiKey?: string } | null,
  preset: string,
  endpoint: string,
): string | null {
  if (!record) return null;
  if (record.preset !== preset || record.endpoint !== endpoint) return null;
  return record.apiKey || null;
}

export function makeSave(name: string, state: GameState, undo: GameState[]): SaveFile {
  return {
    version: 1,
    name,
    savedAt: new Date().toISOString(),
    state,
    undo: undo.slice(-8),
  };
}

export function loadLibrary(): Library {
  return readJson(LIBRARY_KEY, emptyLibrary(), (value): value is Library => {
    if (!value || typeof value !== "object") return false;
    const library = value as Library;
    return library.version === 1 && Array.isArray(library.slots);
  });
}

export function writeLibrary(library: Library): { ok: boolean } {
  const slim: Library = {
    ...library,
    autosave: library.autosave ? { ...library.autosave, undo: library.autosave.undo.slice(-8) } : null,
    slots: library.slots.map((slot) => (slot ? { ...slot, undo: slot.undo.slice(-8) } : null)),
    checkpoints: library.checkpoints.slice(-10).map((slot) => ({ ...slot, undo: [] })),
  };
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(slim));
    return { ok: true };
  } catch {
    try {
      const smaller: Library = { ...slim, autosave: slim.autosave ? { ...slim.autosave, undo: [] } : null, slots: slim.slots.map((slot) => (slot ? { ...slot, undo: [] } : null)) };
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(smaller));
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }
}

export function deleteLocalData(): void {
  const keys: string[] = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith("ink-inclination:")) keys.push(key);
  }
  for (const key of keys) localStorage.removeItem(key);
}

function readJson<T>(key: string, fallback: T, guard: (value: unknown) => value is T): T {
  try {
    const text = localStorage.getItem(key);
    if (!text) return fallback;
    const parsed: unknown = JSON.parse(text);
    return guard(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
