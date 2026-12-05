import type { GameState, MemoryDigest, StoryEvent } from "./types";

export interface SummaryWindow {
  fromTurn: number;
  throughTurn: number;
}

export function summaryWindow(state: GameState, previousChapterId: string | null): SummaryWindow | null {
  const covered = state.memory?.through_turn ?? 0;
  const through = state.turn - 4;
  if (through < 1 || through <= covered) return null;
  const chapterChanged = Boolean(previousChapterId && previousChapterId !== state.chapter_id);
  const gap = through - covered;
  if (gap >= 8 || chapterChanged) return { fromTurn: covered + 1, throughTurn: through };
  return null;
}

export function validateMemory(
  state: GameState,
  raw: unknown,
  expected: SummaryWindow,
): { ok: true; memory: MemoryDigest } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (!raw || typeof raw !== "object") return { ok: false, errors: ["memory_shape"] };
  const body = raw as Partial<MemoryDigest>;
  if (body.schema_version !== 1) errors.push("memory_version");
  if (body.base_revision !== state.revision) errors.push("memory_revision");
  if (body.from_turn !== expected.fromTurn || body.through_turn !== expected.throughTurn) {
    errors.push("memory_range");
  }
  if (!Array.isArray(body.bullets) || body.bullets.length > 12) errors.push("memory_bullets");
  const knownEvidence = new Set<string>();
  for (const event of state.events) {
    if (event.turn <= expected.throughTurn) knownEvidence.add(event.id);
  }
  for (const bullet of state.memory?.bullets ?? []) {
    for (const id of bullet.evidence_ids) knownEvidence.add(id);
  }
  if (Array.isArray(body.bullets)) {
    for (const bullet of body.bullets) {
      if (!bullet || typeof bullet.text !== "string" || bullet.text.length < 1 || bullet.text.length > 600) {
        errors.push("memory_bullet_text");
        continue;
      }
      if (!Array.isArray(bullet.evidence_ids) || bullet.evidence_ids.length === 0) {
        errors.push("memory_evidence");
        continue;
      }
      for (const id of bullet.evidence_ids) {
        if (!knownEvidence.has(id)) errors.push(`memory_unknown_evidence: ${id}`);
      }
      if (!Array.isArray(bullet.known_to)) errors.push("memory_known_to");
    }
  }
  const openThreads = new Set(state.threads.filter((thread) => thread.status === "open").map((thread) => thread.id));
  if (!Array.isArray(body.unresolved_thread_ids)) errors.push("memory_threads");
  else {
    for (const id of body.unresolved_thread_ids) {
      if (!openThreads.has(id)) errors.push(`memory_bad_thread: ${id}`);
    }
  }
  if (errors.length || !Array.isArray(body.bullets) || !Array.isArray(body.unresolved_thread_ids)) {
    return { ok: false, errors: errors.length ? errors : ["memory_shape"] };
  }
  return {
    ok: true,
    memory: {
      schema_version: 1,
      base_revision: state.revision,
      from_turn: expected.fromTurn,
      through_turn: expected.throughTurn,
      bullets: body.bullets.map((bullet) => ({
        text: bullet.text,
        evidence_ids: [...bullet.evidence_ids],
        known_to: [...bullet.known_to],
      })),
      unresolved_thread_ids: [...body.unresolved_thread_ids],
    },
  };
}

export function commitMemory(state: GameState, memory: MemoryDigest): GameState {
  return { ...state, memory };
}

export function retrieveEvents(state: GameState, limit = 6): StoryEvent[] {
  const present = new Set(state.present);
  return state.events
    .map((event) => {
      let score = 0;
      if (present.has(event.actor)) score += 2;
      if (event.known_to.some((id) => present.has(id))) score += 1;
      if (event.kind === "claim" || event.kind === "promise" || event.kind === "disclosure") score += 2;
      if (state.pinned_event_ids.includes(event.id)) score += 1;
      return { event, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.event.turn - a.event.turn)
    .slice(0, limit)
    .map((item) => item.event);
}
