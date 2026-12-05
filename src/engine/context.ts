import { buildDirector } from "./director";
import { retrieveEvents } from "./memory";
import type { Director, GameState, HistoryTurn, MemoryDigest, StoryEvent } from "./types";

export interface WorkingContext {
  recent_turns: HistoryTurn[];
  pinned_events: StoryEvent[];
  retrieved_events: StoryEvent[];
  rolling_memory: MemoryDigest | null;
  director: Director;
}

export function buildWorkingContext(state: GameState): WorkingContext {
  const recent = state.history.slice(-4);
  const recentTurns = new Set(recent.map((turn) => turn.turn));
  const pinned = state.events.filter((event) => state.pinned_event_ids.includes(event.id));
  const pinnedIds = new Set(pinned.map((event) => event.id));
  const retrieved = retrieveEvents(state, 10)
    .filter((event) => !pinnedIds.has(event.id) && !recentTurns.has(event.turn))
    .slice(0, 6);
  return {
    recent_turns: recent,
    pinned_events: pinned,
    retrieved_events: retrieved,
    rolling_memory: state.memory,
    director: buildDirector(state),
  };
}

export function publicState(state: GameState) {
  return {
    revision: state.revision,
    turn: state.turn,
    branch_id: state.branch_id,
    chapter_id: state.chapter_id,
    scene_id: state.scene_id,
    location_id: state.location_id,
    clock_tick: state.clock_tick,
    present: state.present,
    story_language: state.story_language,
    beats: state.beats,
    relationships: state.relationships,
    facts: state.facts,
    knowledge: state.knowledge,
    threads: state.threads,
    pinned_event_ids: state.pinned_event_ids,
    ending_id: state.ending_id,
    acquainted: state.acquainted,
    mode: state.mode,
  };
}

export function responseStillCurrent(
  snapshot: { revision: number; branch_id: string },
  state: GameState,
): boolean {
  return snapshot.revision === state.revision && snapshot.branch_id === state.branch_id;
}
