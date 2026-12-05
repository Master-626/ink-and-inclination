import { factNeedsConsent, quoteFitsEnding, quoteFitsFact, quoteSupports } from "./agency";
import { allowedBeatOutcomes, buildDirector } from "./director";
import { applyEndingFacts, availableEndings } from "./endings";
import {
  applyChapterEntry,
  chapterStartLocation,
  invariantErrors,
  isFactValue,
  legalFactValues,
  presentForChapter,
} from "./facts";
import { isStoryTurn } from "./parse";
import {
  ACTOR_IDS,
  BEAT_IDS,
  CHARACTER_IDS,
  FACT_KEYS,
  type ActorId,
  type ApplyResult,
  type CharacterId,
  type EndingId,
  type Facts,
  type GameState,
  type StoryTurn,
} from "./types";

const ACTORS = new Set<string>(ACTOR_IDS);
const CHARACTERS = new Set<string>(CHARACTER_IDS);
const BEATS = new Set<string>(BEAT_IDS);
const FACTS = new Set<string>(FACT_KEYS);

function fail(state: GameState, errors: string[]): ApplyResult {
  return { ok: false, state, errors };
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function applyTurn(state: GameState, raw: unknown, playerAction: string): ApplyResult {
  if (state.ending_id) return fail(state, ["ended"]);
  if (!isStoryTurn(raw)) return fail(state, ["shape"]);
  const turn: StoryTurn = raw;
  if (turn.base_revision !== state.revision) return fail(state, ["revision_mismatch"]);

  const director = buildDirector(state);
  const transition = director.transitions.find((item) => item.id === turn.state_update.transition_id);
  if (!transition) return fail(state, [`transition_forbidden: ${turn.state_update.transition_id}`]);

  const update = turn.state_update;
  const errors: string[] = [];
  const seen = new Set<string>();

  for (const event of update.new_events) {
    if (!/^new:\d+$/.test(event.id)) errors.push(`event_id: ${event.id}`);
    if (seen.has(event.id)) errors.push(`event_duplicate: ${event.id}`);
    seen.add(event.id);
    if (!ACTORS.has(event.actor)) errors.push(`actor: ${event.actor}`);
    for (const witness of event.known_to) {
      if (!ACTORS.has(witness)) errors.push(`known_to: ${witness}`);
    }
    const decision = event.kind === "player_choice" || (event.kind === "promise" && event.actor === "elizabeth");
    if (decision && !quoteSupports(playerAction, event.player_quote)) errors.push("consent_quote");
  }

  const evidenceExists = (id: string) => seen.has(id) || state.events.some((event) => event.id === id);
  const proposedById = (id: string) => update.new_events.find((event) => event.id === id);

  let draft: Facts = { ...state.facts };
  for (const fact of update.fact_updates) {
    if (!FACTS.has(fact.key) || !isFactValue(fact.key, fact.value)) {
      errors.push(`fact_forbidden: ${fact.key}`);
      continue;
    }
    if (draft[fact.key] === fact.value) continue;
    const allowed = legalFactValues(state.chapter_id, draft, fact.key);
    if (!allowed.includes(fact.value)) {
      errors.push(`fact_forbidden: ${fact.key}=${fact.value}`);
      continue;
    }
    if (!evidenceExists(fact.evidence_id)) {
      errors.push(`missing_evidence: ${fact.key}`);
      continue;
    }
    if (factNeedsConsent(fact.key, fact.value)) {
      const evidence = proposedById(fact.evidence_id);
      const quoted = Boolean(evidence && quoteSupports(playerAction, evidence.player_quote));
      const fitting = Boolean(
        evidence && quoteFitsFact(fact.key, fact.value, evidence.player_quote, playerAction),
      );
      if (!quoted || !fitting) {
        errors.push(`consent_required: ${fact.key}`);
        continue;
      }
    }
    draft = { ...draft, [fact.key]: fact.value } as Facts;
  }

  let ending: EndingId | null = update.ending_id;
  if (ending) {
    if (transition.chapter_id) errors.push("ending_forbidden: transition");
    const choices = availableEndings({ chapter_id: state.chapter_id, facts: draft, ending_id: null });
    const consent = update.new_events.find(
      (event) =>
        (event.kind === "player_choice" || (event.kind === "promise" && event.actor === "elizabeth")) &&
        quoteSupports(playerAction, event.player_quote) &&
        quoteFitsEnding(ending as EndingId, event.player_quote, playerAction),
    );
    if (!choices.includes(ending)) errors.push("ending_forbidden");
    else if (!consent) errors.push("consent_required: ending");
    else draft = applyEndingFacts(draft, ending);
  } else {
    ending = null;
  }

  if (transition.chapter_id) draft = applyChapterEntry(transition.chapter_id, draft);
  errors.push(...invariantErrors(state.facts, draft));

  const groups = new Map<string, { character: CharacterId; metric: "rapport" | "trust"; delta: number; evidence: string }>();
  for (const delta of update.relationship_deltas) {
    if (!CHARACTERS.has(delta.character)) {
      errors.push(`character: ${delta.character}`);
      continue;
    }
    if (delta.metric !== "rapport" && delta.metric !== "trust") {
      errors.push("relationship_metric");
      continue;
    }
    if (!Number.isInteger(delta.delta) || delta.delta < -5 || delta.delta > 5) {
      errors.push("relationship_range");
      continue;
    }
    if (delta.delta === 0) continue;
    const key = `${delta.character}:${delta.metric}`;
    const group = groups.get(key) ?? {
      character: delta.character,
      metric: delta.metric,
      delta: 0,
      evidence: delta.evidence_id,
    };
    group.delta += delta.delta;
    group.evidence = delta.evidence_id;
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    if (Math.abs(group.delta) > 5) errors.push(`relationship_cap: ${group.character}:${group.metric}`);
    if (!evidenceExists(group.evidence)) errors.push(`missing_evidence: ${group.character}`);
  }

  for (const addition of update.knowledge_additions) {
    if (!evidenceExists(addition.evidence_id)) errors.push(`missing_evidence: ${addition.fact_id}`);
    for (const person of addition.characters) {
      if (!ACTORS.has(person)) errors.push(`known_to: ${person}`);
    }
    if (addition.fact_id.startsWith("secret_")) {
      if (!director.eligible_disclosures.includes(addition.fact_id)) {
        errors.push(`secret_forbidden: ${addition.fact_id}`);
      }
      const evidence = proposedById(addition.evidence_id);
      if (!evidence || evidence.kind !== "disclosure") errors.push(`secret_forbidden: ${addition.fact_id}`);
    } else if (!evidenceExists(addition.fact_id)) {
      errors.push(`missing_evidence: ${addition.fact_id}`);
    }
  }

  for (const thread of update.thread_updates) {
    if (!evidenceExists(thread.evidence_id)) errors.push(`missing_evidence: ${thread.id}`);
    const isNew = /^new:thread:\d+$/.test(thread.id);
    if (!isNew && !state.threads.some((item) => item.id === thread.id)) errors.push(`thread_unknown: ${thread.id}`);
    if (thread.id.startsWith("new:") && !isNew) errors.push(`thread_id: ${thread.id}`);
    if (thread.due_beat && !BEATS.has(thread.due_beat)) errors.push(`beat_unknown: ${thread.due_beat}`);
    for (const person of thread.known_to) {
      if (!ACTORS.has(person)) errors.push(`known_to: ${person}`);
    }
  }

  for (const beat of update.beat_updates) {
    if (!BEATS.has(beat.beat_id)) {
      errors.push(`beat_unknown: ${beat.beat_id}`);
      continue;
    }
    const allowed = allowedBeatOutcomes(state, draft, beat.beat_id);
    if (!allowed.includes(beat.outcome)) errors.push(`beat_locked: ${beat.beat_id}`);
    if (!evidenceExists(beat.evidence_id)) errors.push(`missing_evidence: ${beat.beat_id}`);
  }

  if (errors.length) return fail(state, [...new Set(errors)]);

  const next: GameState = structuredClone(state);
  next.revision = state.revision + 1;
  next.turn = state.turn + 1;
  next.facts = draft;
  next.ending_id = ending;
  next.clock_tick = state.clock_tick + transition.time_delta;
  if (transition.chapter_id) {
    next.chapter_id = transition.chapter_id;
    next.location_id = chapterStartLocation(transition.chapter_id, draft);
    next.present = presentForChapter(transition.chapter_id, draft);
    next.scene_id = transition.scene_id ?? transition.chapter_id;
  } else {
    if (transition.location_id) next.location_id = transition.location_id;
    if (transition.present) next.present = [...transition.present];
    if (transition.scene_id) next.scene_id = transition.scene_id;
  }

  const idMap = new Map<string, string>();
  update.new_events.forEach((event, index) => {
    idMap.set(event.id, `evt_${next.revision}_${index + 1}`);
  });
  const remember = (id: string) => idMap.get(id) ?? id;

  for (const event of update.new_events) {
    const id = idMap.get(event.id) ?? event.id;
    const stored = {
      id,
      kind: event.kind,
      text: event.text,
      actor: event.actor,
      known_to: [...event.known_to],
      source_ids: event.source_ids.map(remember),
      player_quote: event.player_quote,
      turn: next.turn,
    };
    next.events.push(stored);
    next.knowledge[id] = [...event.known_to];
    if (event.kind === "claim" || event.kind === "promise" || event.kind === "player_choice" || event.kind === "disclosure") {
      next.pinned_event_ids.push(id);
    }
  }

  const textFor = (id: string) => proposedById(id)?.text ?? state.events.find((event) => event.id === id)?.text ?? "";
  for (const group of groups.values()) {
    const relationship = next.relationships[group.character];
    if (group.metric === "rapport") relationship.rapport = clampScore(relationship.rapport + group.delta);
    else relationship.trust = clampScore(relationship.trust + group.delta);
    relationship.last_delta = group.delta;
    relationship.last_change = textFor(group.evidence).slice(0, 180);
    relationship.last_change_revision = next.revision;
  }

  for (const addition of update.knowledge_additions) {
    const factId = remember(addition.fact_id);
    const list = new Set(next.knowledge[factId] ?? next.knowledge[addition.fact_id] ?? []);
    for (const person of addition.characters) list.add(person);
    next.knowledge[factId] = [...list] as ActorId[];
  }

  let threadSerial = 0;
  for (const thread of update.thread_updates) {
    const id = thread.id.startsWith("new:thread:") ? `thread_${next.revision}_${++threadSerial}` : thread.id;
    const record = {
      id,
      status: thread.status,
      text: thread.text,
      known_to: [...thread.known_to],
      due_beat: thread.due_beat,
    };
    const index = next.threads.findIndex((item) => item.id === id || item.id === thread.id);
    if (index >= 0) next.threads[index] = record;
    else next.threads.push(record);
  }

  for (const beat of update.beat_updates) {
    next.beats[beat.beat_id] = { id: beat.beat_id, outcome: beat.outcome, reason: beat.reason };
  }
  if (ending) {
    next.beats.chosen_future = { id: "chosen_future", outcome: "fulfilled", reason: ending };
  }

  for (const person of next.present) {
    if (CHARACTERS.has(person)) next.acquainted.push(person as CharacterId);
  }
  for (const group of groups.values()) next.acquainted.push(group.character);
  next.acquainted = [...new Set(next.acquainted)];

  next.history = [
    ...state.history,
    {
      turn: next.turn,
      player_action: playerAction,
      narration: turn.narration.trim(),
      suggestions: [...turn.suggestions],
      chapter_id: next.chapter_id,
      location_id: next.location_id,
    },
  ];
  next.pending_suggestions = [...turn.suggestions];
  return { ok: true, state: next, errors: [] };
}
