import Ajv from "ajv";
import { isGenericAdvance } from "../engine/agency";
import { newBranchId } from "../engine/initial";
import { extractJsonObject } from "../engine/parse";
import { pick, type Locale } from "../locale";
import packTurnSchema from "./packTurn.schema.json";
import type {
  PackBeatState,
  PackGameState,
  PackMemoryDigest,
  PackRelationship,
  PackTurn,
  StoryPack,
} from "./types";

const ajv = new Ajv({ allErrors: true, strict: false });
const validatePackTurn = ajv.compile(packTurnSchema);

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function isPackTurn(value: unknown): value is PackTurn {
  return Boolean(validatePackTurn(value));
}

export function parsePackOutput(text: string): { ok: true; value: PackTurn } | { ok: false; error: string } {
  const jsonText = extractJsonObject(text);
  if (!jsonText) return { ok: false, error: "no JSON object found" };
  let value: unknown;
  try {
    value = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: "invalid JSON" };
  }
  if (!validatePackTurn(value)) {
    const detail = (validatePackTurn.errors ?? [])
      .slice(0, 6)
      .map((error) => `${error.instancePath || "/"} ${error.message ?? "invalid"}`)
      .join("; ");
    return { ok: false, error: detail || "response did not match the pack turn schema" };
  }
  return { ok: true, value: value as unknown as PackTurn };
}

export function createPackGame(pack: StoryPack, storyLanguage: Locale): PackGameState {
  const relationships: Record<string, PackRelationship> = {};
  for (const character of pack.characters) {
    relationships[character.id] = {
      rapport: clampScore(character.rapport),
      trust: clampScore(character.trust),
      last_change: "",
      last_delta: 0,
      last_change_revision: 0,
    };
  }
  const initialPresent = pack.characters.slice(0, 3).map((character) => character.id);
  const beats: PackBeatState[] = (pack.beats ?? []).map((beat) => ({
    id: beat.id,
    title: pick(beat.title, storyLanguage),
    status: "pending",
    note: "",
  }));

  return {
    schema_version: 1,
    engine: "pack",
    story_id: pack.id,
    story_title: pick(pack.title, storyLanguage),
    player_role_name: pick(pack.playerRole.name, storyLanguage),
    revision: 0,
    turn: 0,
    branch_id: newBranchId(),
    story_language: storyLanguage,
    mode: "live",
    scene_summary: pick(pack.setting, storyLanguage),
    location: pick(pack.title, storyLanguage),
    present: [pack.playerRole.id, ...initialPresent],
    acquainted: [...initialPresent],
    relationships,
    facts: [],
    threads: [],
    beats,
    memory: null,
    history: [],
    pending_suggestions: [],
    ending: null,
  };
}

export function retargetPackBranch(state: PackGameState): PackGameState {
  return { ...state, branch_id: newBranchId() };
}

export type PackApplyResult =
  | { ok: true; state: PackGameState; errors: [] }
  | { ok: false; state: PackGameState; errors: string[] };

function fail(state: PackGameState, errors: string[]): PackApplyResult {
  return { ok: false, state, errors };
}

export function applyPackTurn(state: PackGameState, raw: unknown, playerAction: string): PackApplyResult {
  if (state.ending) return fail(state, ["ended"]);
  if (!isPackTurn(raw)) return fail(state, ["shape"]);
  const turn: PackTurn = raw;
  if (turn.base_revision !== state.revision) return fail(state, ["revision_mismatch"]);

  const update = turn.state_update;
  const errors: string[] = [];

  const groups = new Map<string, { character: string; metric: "rapport" | "trust"; delta: number; reason: string }>();
  for (const item of update.relationship_deltas) {
    if (!Object.hasOwn(state.relationships, item.character)) {
      errors.push(`character_unknown: ${item.character}`);
      continue;
    }
    if (item.metric !== "rapport" && item.metric !== "trust") {
      errors.push("relationship_metric");
      continue;
    }
    if (!Number.isInteger(item.delta) || item.delta < -5 || item.delta > 5) {
      errors.push("relationship_range");
      continue;
    }
    if (item.delta === 0) continue;
    const key = `${item.character}:${item.metric}`;
    const existing = groups.get(key) ?? {
      character: item.character,
      metric: item.metric,
      delta: 0,
      reason: item.reason,
    };
    existing.delta += item.delta;
    existing.reason = item.reason;
    groups.set(key, existing);
  }
  for (const group of groups.values()) {
    if (Math.abs(group.delta) > 5) errors.push(`relationship_cap: ${group.character}:${group.metric}`);
  }

  for (const thread of update.thread_updates) {
    const isNew = /^new:thread:\d+$/.test(thread.id);
    if (!isNew && !state.threads.some((existing) => existing.id === thread.id)) {
      errors.push(`thread_unknown: ${thread.id}`);
    }
    if (thread.id.startsWith("new:") && !isNew) {
      errors.push(`thread_id: ${thread.id}`);
    }
  }

  for (const beat of update.beat_updates) {
    if (!state.beats.some((existing) => existing.id === beat.beat_id)) {
      errors.push(`beat_unknown: ${beat.beat_id}`);
    }
  }

  if (update.ending && isGenericAdvance(playerAction)) {
    errors.push("consent_required: ending");
  }

  if (errors.length > 0) return fail(state, [...new Set(errors)]);

  const next: PackGameState = structuredClone(state);
  next.revision = state.revision + 1;
  next.turn = state.turn + 1;
  next.scene_summary = update.scene_summary.trim();
  next.location = update.location.trim();
  next.present = [...new Set(update.present.map((id) => id.trim()).filter(Boolean))];

  for (const group of groups.values()) {
    const rel = next.relationships[group.character];
    if (group.metric === "rapport") rel.rapport = clampScore(rel.rapport + group.delta);
    else rel.trust = clampScore(rel.trust + group.delta);
    rel.last_delta = group.delta;
    rel.last_change = group.reason.slice(0, 180);
    rel.last_change_revision = next.revision;
  }

  for (const id of next.present) {
    if (Object.hasOwn(next.relationships, id)) next.acquainted.push(id);
  }
  for (const group of groups.values()) next.acquainted.push(group.character);
  next.acquainted = [...new Set(next.acquainted)];

  const existingFactTexts = new Set(next.facts.map((fact) => fact.text));
  let factSerial = 0;
  for (const factText of update.new_facts) {
    const cleaned = factText.trim();
    if (!cleaned || existingFactTexts.has(cleaned)) continue;
    existingFactTexts.add(cleaned);
    factSerial += 1;
    next.facts.push({
      id: `fact_${next.revision}_${factSerial}`,
      text: cleaned,
      turn: next.turn,
    });
  }
  if (next.facts.length > 40) next.facts = next.facts.slice(-40);

  let threadSerial = 0;
  for (const thread of update.thread_updates) {
    const id = thread.id.startsWith("new:thread:") ? `thread_${next.revision}_${++threadSerial}` : thread.id;
    const record = { id, status: thread.status, text: thread.text.trim() };
    const idx = next.threads.findIndex((item) => item.id === id);
    if (idx >= 0) next.threads[idx] = record;
    else next.threads.push(record);
  }

  for (const beat of update.beat_updates) {
    const target = next.beats.find((item) => item.id === beat.beat_id);
    if (target) {
      target.status = beat.status;
      target.note = beat.note.trim();
    }
  }

  next.ending = update.ending
    ? {
      id: update.ending.id.trim(),
      title: update.ending.title.trim(),
      summary: update.ending.summary.trim(),
    }
    : null;

  next.history = [
    ...state.history,
    {
      turn: next.turn,
      player_action: playerAction,
      narration: turn.narration.trim(),
      suggestions: [...turn.suggestions],
      location: next.location,
      scene_summary: next.scene_summary,
    },
  ];
  next.pending_suggestions = [...turn.suggestions];
  return { ok: true, state: next, errors: [] };
}

export interface PackSummaryWindow {
  fromTurn: number;
  throughTurn: number;
}

export function packSummaryWindow(state: PackGameState): PackSummaryWindow | null {
  const covered = state.memory?.through_turn ?? 0;
  const through = state.turn - 4;
  if (through < 1 || through <= covered) return null;
  if (through - covered >= 8) return { fromTurn: covered + 1, throughTurn: through };
  return null;
}

export function validatePackMemory(
  state: PackGameState,
  raw: unknown,
  expected: PackSummaryWindow,
): { ok: true; memory: PackMemoryDigest } | { ok: false; errors: string[] } {
  if (!raw || typeof raw !== "object") return { ok: false, errors: ["memory_shape"] };
  const body = raw as Partial<PackMemoryDigest>;
  const errors: string[] = [];
  if (body.schema_version !== 1) errors.push("memory_version");
  if (body.base_revision !== state.revision) errors.push("memory_revision");
  if (body.from_turn !== expected.fromTurn || body.through_turn !== expected.throughTurn) errors.push("memory_range");
  if (!Array.isArray(body.bullets) || body.bullets.length > 12) {
    errors.push("memory_bullets");
  } else {
    for (const bullet of body.bullets) {
      if (typeof bullet !== "string" || bullet.trim().length < 1 || bullet.length > 600) {
        errors.push("memory_bullet_text");
        break;
      }
    }
  }
  if (errors.length > 0 || !Array.isArray(body.bullets)) {
    return { ok: false, errors: errors.length ? errors : ["memory_shape"] };
  }
  return {
    ok: true,
    memory: {
      schema_version: 1,
      base_revision: state.revision,
      from_turn: expected.fromTurn,
      through_turn: expected.throughTurn,
      bullets: body.bullets.map((line) => line.trim()),
    },
  };
}

export function commitPackMemory(state: PackGameState, memory: PackMemoryDigest): PackGameState {
  return { ...state, memory };
}

export function packResponseStillCurrent(
  snapshot: { revision: number; branch_id: string },
  state: PackGameState,
): boolean {
  return snapshot.revision === state.revision && snapshot.branch_id === state.branch_id;
}
