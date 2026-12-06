import { retargetBranch } from "../engine/initial";
import { normalizeLocale } from "../locale";
import { CHAPTER_BY_ID, LOCATIONS } from "../story/chapters";
import { ACTOR_IDS, BEAT_IDS, BEAT_OUTCOMES, CHARACTER_IDS, ENDING_IDS, EVENT_KINDS, FACT_KEYS, FACT_VALUES, type GameState } from "../engine/types";

export const LIBRARY_KEY = "ink-inclination:library";
export const SETTINGS_KEY = "ink-inclination:settings";
export const SECRET_KEY = "ink-inclination:secret";

const SECRET_FIELDS = /api.?key|authorization|secret|password|token|endpoint|baseurl/i;
// These are story facts, not provider credentials; dropping them changes what characters know.
const STORY_SECRET_FIELDS = new Set(["secret_georgiana", "secret_jane_separation"]);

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
    if (key === "__proto__" || (SECRET_FIELDS.test(key) && !STORY_SECRET_FIELDS.has(key))) continue;
    output[key] = stripSecrets(item);
  }
  return output;
}

export function isGameState(value: unknown): value is GameState {
  if (!isRecord(value)) return false;
  const state = value;
  if (state.schema_version !== 1 || !isCount(state.revision) || !isCount(state.turn) || !isCount(state.clock_tick)) return false;
  if (!isKey(CHAPTER_BY_ID, state.chapter_id) || !isKey(LOCATIONS, state.location_id)) return false;
  if (typeof state.scene_id !== "string" || typeof state.branch_id !== "string" || !state.branch_id) return false;
  if (state.mode !== "live" && state.mode !== "preview") return false;
  if (normalizeLocale(state.story_language) === null || (state.ending_id !== null && !isMember(ENDING_IDS, state.ending_id))) return false;
  if (!isList(state.present, (item) => isMember(ACTOR_IDS, item)) || !isList(state.acquainted, (item) => isMember(CHARACTER_IDS, item))) return false;
  if (!isList(state.pinned_event_ids, isString) || !isList(state.pending_suggestions, isString)) return false;
  if (!isRecord(state.facts) || !isRecord(state.beats) || !isRecord(state.relationships) || !isRecord(state.knowledge)) return false;
  if (!Object.values(state.knowledge).every((known) => isList(known, (item) => isMember(ACTOR_IDS, item)))) return false;
  for (const key of FACT_KEYS) {
    if (!isMember(FACT_VALUES[key], state.facts[key])) return false;
  }
  for (const id of CHARACTER_IDS) {
    const relationship = state.relationships[id];
    if (!isRecord(relationship) || !isScore(relationship.rapport) || !isScore(relationship.trust)) return false;
    if (!isString(relationship.last_change) || !isNumber(relationship.last_delta) || !isCount(relationship.last_change_revision)) return false;
  }
  for (const id of BEAT_IDS) {
    const beat = state.beats[id];
    if (!isRecord(beat) || beat.id !== id || !isMember(BEAT_OUTCOMES, beat.outcome) || !isString(beat.reason)) return false;
  }
  if (!isList(state.history, (turn) => isRecord(turn)
    && isCount(turn.turn) && isString(turn.player_action) && isString(turn.narration)
    && isList(turn.suggestions, isString) && isKey(CHAPTER_BY_ID, turn.chapter_id) && isKey(LOCATIONS, turn.location_id))) return false;
  if (!isList(state.events, (event) => isRecord(event)
    && isString(event.id) && isMember(EVENT_KINDS, event.kind) && isString(event.text) && isMember(ACTOR_IDS, event.actor)
    && isList(event.known_to, (item) => isMember(ACTOR_IDS, item)) && isList(event.source_ids, isString)
    && isString(event.player_quote) && isCount(event.turn))) return false;
  if (!isList(state.threads, (thread) => isRecord(thread)
    && isString(thread.id) && isMember(["open", "resolved", "cancelled"], thread.status) && isString(thread.text)
    && isList(thread.known_to, (item) => isMember(ACTOR_IDS, item))
    && (thread.due_beat === null || isMember(BEAT_IDS, thread.due_beat)))) return false;
  const memory = state.memory;
  return memory === null || (isRecord(memory) && memory.schema_version === 1
    && isCount(memory.base_revision) && isCount(memory.from_turn) && isCount(memory.through_turn)
    && isList(memory.unresolved_thread_ids, isString)
    && isList(memory.bullets, (bullet) => isRecord(bullet) && isString(bullet.text)
      && isList(bullet.evidence_ids, isString) && isList(bullet.known_to, isString)));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isCount(value: unknown): boolean {
  return isNumber(value) && Number.isSafeInteger(value) && value >= 0;
}

function isScore(value: unknown): boolean {
  return isNumber(value) && value >= 0 && value <= 100;
}

function isList(value: unknown, guard: (item: unknown) => boolean): boolean {
  return Array.isArray(value) && value.every(guard);
}

function isMember(values: readonly string[], value: unknown): boolean {
  return isString(value) && values.includes(value);
}

function isKey(values: object, value: unknown): boolean {
  return isString(value) && Object.hasOwn(values, value);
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
  try {
    const text = localStorage.getItem(LIBRARY_KEY);
    const value: unknown = text ? JSON.parse(text) : null;
    if (!isRecord(value) || value.version !== 1) return emptyLibrary();
    const slots = Array.isArray(value.slots) ? value.slots : [];
    const checkpoints = Array.isArray(value.checkpoints) ? value.checkpoints : [];
    return {
      version: 1,
      autosave: loadSave(value.autosave),
      slots: [0, 1, 2].map((index) => loadSave(slots[index])),
      checkpoints: checkpoints.map(loadSave).filter((save): save is SaveFile => save !== null).slice(-10),
    };
  } catch {
    return emptyLibrary();
  }
}

function loadSave(value: unknown): SaveFile | null {
  if (!isRecord(value) || value.version !== 1 || !isString(value.name) || !isString(value.savedAt) || !isGameState(value.state)) return null;
  return {
    version: 1,
    name: value.name,
    savedAt: value.savedAt,
    state: normalizeLoadedState(value.state),
    undo: Array.isArray(value.undo) ? value.undo.filter(isGameState).slice(-8).map(normalizeLoadedState) : [],
  };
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
