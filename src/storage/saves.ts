import { retargetBranch } from "../engine/initial";
import {
  ACTOR_IDS,
  BEAT_IDS,
  BEAT_OUTCOMES,
  CHARACTER_IDS,
  ENDING_IDS,
  EVENT_KINDS,
  FACT_KEYS,
  FACT_VALUES,
  type GameState,
} from "../engine/types";
import { normalizeLocale } from "../locale";
import { retargetPackBranch } from "../stories/engine";
import { DEFAULT_STORY_ID, type PackGameState } from "../stories/types";
import { CHAPTER_BY_ID, LOCATIONS } from "../story/chapters";
import { clearCustomNovels } from "./customNovels";

export const LIBRARY_KEY = "ink-inclination:library";
export const SETTINGS_KEY = "ink-inclination:settings";
export const SECRET_KEY = "ink-inclination:secret";

const SECRET_FIELDS = /api.?key|authorization|secret|password|token|endpoint|baseurl/i;
// These are story facts, not provider credentials; dropping them changes what characters know.
const STORY_SECRET_FIELDS = new Set(["secret_georgiana", "secret_jane_separation"]);

export type AnyGameState = GameState | PackGameState;

export interface SaveFile<S extends AnyGameState = AnyGameState> {
  version: 1;
  story_id: string;
  name: string;
  savedAt: string;
  state: S;
  undo: S[];
}

export interface StoryLibrary {
  autosave: SaveFile | null;
  slots: Array<SaveFile | null>;
  checkpoints: SaveFile[];
}

export interface Library {
  version: 1;
  autosave: SaveFile | null;
  slots: Array<SaveFile | null>;
  checkpoints: SaveFile[];
  stories?: Record<string, StoryLibrary>;
}

export function isPackState(state: AnyGameState): state is PackGameState {
  return (state as PackGameState).engine === "pack";
}

export function storyIdOf(state: AnyGameState): string {
  return state.story_id || DEFAULT_STORY_ID;
}

export function emptyStoryLibrary(): StoryLibrary {
  return { autosave: null, slots: [null, null, null], checkpoints: [] };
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
  if (state.engine === "pack") return false;
  if (state.story_id !== undefined && state.story_id !== DEFAULT_STORY_ID) return false;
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

export function isPackGameState(value: unknown): value is PackGameState {
  if (!isRecord(value)) return false;
  const state = value;
  if (state.engine !== "pack" || state.schema_version !== 1) return false;
  if (!isString(state.story_id) || !state.story_id || state.story_id === DEFAULT_STORY_ID) return false;
  if (!isCount(state.revision) || !isCount(state.turn)) return false;
  if (!isString(state.branch_id) || !state.branch_id) return false;
  if (state.mode !== "live") return false;
  if (normalizeLocale(state.story_language) === null) return false;
  if (!isString(state.scene_summary) || !isString(state.location)) return false;
  if (!isList(state.present, isString) || !isList(state.acquainted, isString)) return false;
  if (!isList(state.pending_suggestions, isString)) return false;
  if (!isRecord(state.relationships)) return false;
  for (const rel of Object.values(state.relationships)) {
    if (!isRecord(rel) || !isScore(rel.rapport) || !isScore(rel.trust)) return false;
    if (!isString(rel.last_change) || !isNumber(rel.last_delta) || !isCount(rel.last_change_revision)) return false;
  }
  if (!isList(state.facts, (fact) => isRecord(fact) && isString(fact.id) && isString(fact.text) && isCount(fact.turn))) return false;
  if (!isList(state.threads, (thread) => isRecord(thread) && isString(thread.id) && isMember(["open", "resolved", "cancelled"], thread.status) && isString(thread.text))) return false;
  if (!isList(state.beats, (beat) => isRecord(beat) && isString(beat.id) && isString(beat.title) && isMember(["pending", "reached", "altered", "skipped"], beat.status) && isString(beat.note))) return false;
  if (!isList(state.history, (turn) => isRecord(turn) && isCount(turn.turn) && isString(turn.player_action) && isString(turn.narration) && isList(turn.suggestions, isString) && isString(turn.location) && isString(turn.scene_summary))) return false;
  const memory = state.memory;
  const memoryOk = memory === null || (isRecord(memory) && memory.schema_version === 1
    && isCount(memory.base_revision) && isCount(memory.from_turn) && isCount(memory.through_turn)
    && isList(memory.bullets, isString));
  if (!memoryOk) return false;
  const ending = state.ending;
  return ending === null || (isRecord(ending) && isString(ending.id) && isString(ending.title) && isString(ending.summary));
}

export function isAnyGameState(value: unknown): value is AnyGameState {
  return isGameState(value) || isPackGameState(value);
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

export function normalizeLoadedState<S extends AnyGameState>(state: S): S {
  const story = normalizeLocale(state.story_language) ?? "en";
  if (isPackState(state)) {
    return (story === state.story_language ? state : { ...state, story_language: story }) as S;
  }
  const storyId = state.story_id || DEFAULT_STORY_ID;
  if (story === state.story_language && state.story_id === storyId) return state;
  return { ...state, story_language: story, story_id: storyId };
}

export function parseAnyImport(text: string): { ok: true; state: AnyGameState; storyId: string } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "json" };
  }
  const cleaned = stripSecrets(raw) as Record<string, unknown> | unknown[] | null;
  const candidate = pickState(cleaned);
  if (!candidate || !isAnyGameState(candidate)) return { ok: false, error: "shape" };
  const normalized = normalizeLoadedState(candidate);
  const retargeted = isPackState(normalized) ? retargetPackBranch(normalized) : retargetBranch(normalized);
  return { ok: true, state: retargeted, storyId: storyIdOf(retargeted) };
}

export function parseImport(text: string): { ok: true; state: GameState } | { ok: false; error: string } {
  const result = parseAnyImport(text);
  if (!result.ok) return result;
  if (isPackState(result.state)) return { ok: false, error: "shape" };
  return { ok: true, state: result.state };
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

export function makeSave<S extends AnyGameState>(name: string, state: S, undo: S[]): SaveFile<S> {
  return {
    version: 1,
    story_id: storyIdOf(state),
    name,
    savedAt: new Date().toISOString(),
    state,
    undo: undo.slice(-8),
  };
}

function loadStoryLibraryFields(value: Record<string, unknown>, fallbackStoryId?: string): StoryLibrary {
  const slots = Array.isArray(value.slots) ? value.slots : [];
  const checkpoints = Array.isArray(value.checkpoints) ? value.checkpoints : [];
  return {
    autosave: loadSave(value.autosave, fallbackStoryId),
    slots: [0, 1, 2].map((index) => loadSave(slots[index], fallbackStoryId)),
    checkpoints: checkpoints
      .map((item) => loadSave(item, fallbackStoryId))
      .filter((save): save is SaveFile => save !== null)
      .slice(-10),
  };
}

/** Migrate and validate the persisted localStorage library without dropping legacy saves. */
export function migrateLibrary(value: unknown): Library {
  if (!isRecord(value)) return emptyLibrary();
  const isV1 = value.version === 1;
  const isV2 = value.version === 2 && isRecord(value.stories);
  if (!isV1 && !isV2) return emptyLibrary();

  const pnpBucket = isV2 && isRecord(value.stories) && isRecord(value.stories[DEFAULT_STORY_ID])
    ? loadStoryLibraryFields(value.stories[DEFAULT_STORY_ID] as Record<string, unknown>, DEFAULT_STORY_ID)
    : loadStoryLibraryFields(value, DEFAULT_STORY_ID);

  const stories: Record<string, StoryLibrary> = {};
  if (isRecord(value.stories)) {
    for (const [storyId, bucket] of Object.entries(value.stories)) {
      if (storyId === DEFAULT_STORY_ID || !isRecord(bucket)) continue;
      const loaded = loadStoryLibraryFields(bucket, storyId);
      if (loaded.autosave || loaded.slots.some(Boolean) || loaded.checkpoints.length > 0) {
        stories[storyId] = loaded;
      }
    }
  }

  const base: Library = {
    version: 1,
    autosave: pnpBucket.autosave,
    slots: pnpBucket.slots,
    checkpoints: pnpBucket.checkpoints,
  };
  if (Object.keys(stories).length > 0) base.stories = stories;
  return base;
}

export function loadLibrary(): Library {
  try {
    const text = localStorage.getItem(LIBRARY_KEY);
    const value: unknown = text ? JSON.parse(text) : null;
    return migrateLibrary(value);
  } catch {
    return emptyLibrary();
  }
}

function loadSave(value: unknown, expectedStoryId?: string): SaveFile | null {
  if (!isRecord(value) || value.version !== 1 || !isString(value.name) || !isString(value.savedAt) || !isAnyGameState(value.state)) {
    return null;
  }
  const normalizedState = normalizeLoadedState(value.state);
  const storyId = isString(value.story_id) && value.story_id ? value.story_id : storyIdOf(normalizedState);
  if (expectedStoryId && storyId !== expectedStoryId && storyIdOf(normalizedState) !== expectedStoryId) {
    if (storyIdOf(normalizedState) !== DEFAULT_STORY_ID || expectedStoryId !== DEFAULT_STORY_ID) return null;
  }
  const compatibleUndo = Array.isArray(value.undo)
    ? value.undo
      .filter((item): item is AnyGameState => isAnyGameState(item) && isPackState(item) === isPackState(normalizedState))
      .slice(-8)
      .map(normalizeLoadedState)
    : [];
  return {
    version: 1,
    story_id: storyId,
    name: value.name,
    savedAt: value.savedAt,
    state: normalizedState,
    undo: compatibleUndo,
  };
}

function slimSave(save: SaveFile, keepUndo: boolean): SaveFile {
  return {
    ...save,
    story_id: save.story_id || storyIdOf(save.state),
    undo: keepUndo ? save.undo.slice(-8) : [],
  };
}

function slimBucket(bucket: StoryLibrary, keepUndo: boolean): StoryLibrary {
  return {
    autosave: bucket.autosave ? slimSave(bucket.autosave, keepUndo) : null,
    slots: bucket.slots.map((slot) => (slot ? slimSave(slot, keepUndo) : null)),
    checkpoints: bucket.checkpoints.slice(-10).map((slot) => slimSave(slot, false)),
  };
}

export function writeLibrary(library: Library): { ok: boolean } {
  const buildPayload = (keepUndo: boolean): Library => {
    const storiesOut: Record<string, StoryLibrary> = {};
    if (library.stories) {
      for (const [id, bucket] of Object.entries(library.stories)) {
        if (id === DEFAULT_STORY_ID) continue;
        const slimmed = slimBucket(bucket, keepUndo);
        if (slimmed.autosave || slimmed.slots.some(Boolean) || slimmed.checkpoints.length > 0) {
          storiesOut[id] = slimmed;
        }
      }
    }
    const payload: Library = {
      version: 1,
      autosave: library.autosave ? slimSave(library.autosave, keepUndo) : null,
      slots: library.slots.map((slot) => (slot ? slimSave(slot, keepUndo) : null)),
      checkpoints: library.checkpoints.slice(-10).map((slot) => slimSave(slot, false)),
    };
    if (Object.keys(storiesOut).length > 0) payload.stories = storiesOut;
    return payload;
  };

  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(buildPayload(true)));
    return { ok: true };
  } catch {
    try {
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(buildPayload(false)));
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }
}

export function getStoryLibrary(library: Library, storyId: string): StoryLibrary {
  if (storyId === DEFAULT_STORY_ID) {
    return {
      autosave: library.autosave,
      slots: library.slots,
      checkpoints: library.checkpoints,
    };
  }
  return library.stories?.[storyId] ?? emptyStoryLibrary();
}

export function setStoryLibrary(library: Library, storyId: string, bucket: StoryLibrary): Library {
  if (storyId === DEFAULT_STORY_ID) {
    return {
      ...library,
      autosave: bucket.autosave,
      slots: bucket.slots,
      checkpoints: bucket.checkpoints,
    };
  }
  const nextStories = { ...(library.stories ?? {}) };
  if (bucket.autosave || bucket.slots.some(Boolean) || bucket.checkpoints.length > 0) {
    nextStories[storyId] = bucket;
  } else {
    delete nextStories[storyId];
  }
  const out: Library = {
    version: 1,
    autosave: library.autosave,
    slots: library.slots,
    checkpoints: library.checkpoints,
  };
  if (Object.keys(nextStories).length > 0) out.stories = nextStories;
  return out;
}

export function mostRecentSaveForStory(library: Library, storyId: string): SaveFile | null {
  const bucket = getStoryLibrary(library, storyId);
  if (bucket.autosave) return bucket.autosave;
  const candidates = [...bucket.slots.filter((s): s is SaveFile => s !== null), ...bucket.checkpoints];
  if (candidates.length === 0) return null;
  return candidates.sort((a, b) => b.savedAt.localeCompare(a.savedAt))[0];
}

export interface LibrarySaveEntry {
  storyId: string;
  kind: "autosave" | "slot" | "checkpoint";
  slotIndex?: number;
  save: SaveFile;
}

export function listAllSaves(library: Library): LibrarySaveEntry[] {
  const entries: LibrarySaveEntry[] = [];
  const collect = (storyId: string, bucket: StoryLibrary) => {
    if (bucket.autosave) entries.push({ storyId, kind: "autosave", save: bucket.autosave });
    bucket.slots.forEach((slot, idx) => {
      if (slot) entries.push({ storyId, kind: "slot", slotIndex: idx, save: slot });
    });
    for (const cp of bucket.checkpoints) {
      entries.push({ storyId, kind: "checkpoint", save: cp });
    }
  };
  collect(DEFAULT_STORY_ID, getStoryLibrary(library, DEFAULT_STORY_ID));
  if (library.stories) {
    for (const [id, bucket] of Object.entries(library.stories)) {
      if (id !== DEFAULT_STORY_ID) collect(id, bucket);
    }
  }
  return entries;
}

export function deleteLocalData(): void {
  const keys: string[] = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith("ink-inclination:")) keys.push(key);
  }
  for (const key of keys) localStorage.removeItem(key);
  void clearCustomNovels();
}
