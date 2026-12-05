import { createGame } from "../src/engine/initial";
import { applyTurn } from "../src/engine/reducer";
import type { BeatId, BeatOutcome, GameState, StoryTurn } from "../src/engine/types";

type EventDraft = StoryTurn["state_update"]["new_events"][number];

export function observed(text: string, id = "new:1"): EventDraft {
  return {
    id,
    kind: "observed",
    text,
    actor: "narrator",
    known_to: ["elizabeth"],
    source_ids: [],
    player_quote: "",
  };
}

export function choice(id: string, text: string, quote: string): EventDraft {
  return {
    id,
    kind: "player_choice",
    text,
    actor: "elizabeth",
    known_to: ["elizabeth"],
    source_ids: [],
    player_quote: quote,
  };
}

export function makeTurn(
  state: GameState,
  patch: {
    narration?: string;
    action?: string;
    transition?: string;
    events?: EventDraft[];
    deltas?: StoryTurn["state_update"]["relationship_deltas"];
    facts?: StoryTurn["state_update"]["fact_updates"];
    beats?: StoryTurn["state_update"]["beat_updates"];
    knowledge?: StoryTurn["state_update"]["knowledge_additions"];
    ending?: StoryTurn["state_update"]["ending_id"];
  } = {},
): { turn: StoryTurn; action: string } {
  return {
    action: patch.action ?? "I let the moment conclude without a promise",
    turn: {
      schema_version: 1,
      base_revision: state.revision,
      narration: patch.narration ?? "A small change settles into the room, and everyone pretends it was only manners.",
      suggestions: [],
      state_update: {
        transition_id: patch.transition ?? "stay",
        new_events: patch.events ?? [],
        relationship_deltas: patch.deltas ?? [],
        fact_updates: patch.facts ?? [],
        knowledge_additions: patch.knowledge ?? [],
        thread_updates: [],
        beat_updates: patch.beats ?? [],
        ending_id: patch.ending ?? null,
      },
    },
  };
}

export function applyOk(state: GameState, patch: Parameters<typeof makeTurn>[1] = {}): GameState {
  const { turn, action } = makeTurn(state, patch);
  const result = applyTurn(state, turn, action);
  if (!result.ok) throw new Error(`${state.chapter_id}#${state.revision}: ${result.errors.join(" | ")}`);
  return result.state;
}

export function markBeat(
  state: GameState,
  beat: BeatId,
  outcome: Exclude<BeatOutcome, "pending"> = "fulfilled",
): GameState {
  return applyOk(state, {
    events: [observed(`${beat} reached a consequence.`)],
    beats: [{ beat_id: beat, outcome, reason: "The scene was allowed to conclude.", evidence_id: "new:1" }],
  });
}

export function advance(state: GameState): GameState {
  return applyOk(state, {
    transition: "advance_chapter",
    action: "I am ready for what the coming days require",
    narration: "Time moves, and the next obligation presents itself without asking whether you are fond of it.",
    events: [observed("The days moved forward.")],
  });
}

export function refuseCollins(state: GameState): GameState {
  return applyOk(state, {
    action: "I refuse Mr Collins and will not marry him",
    narration: "You refuse Mr Collins in words plain enough that even he cannot translate them into encouragement.",
    events: [choice("new:1", "Elizabeth refused Mr Collins.", "I refuse Mr Collins")],
    facts: [
      { key: "collins_proposal", value: "refused", evidence_id: "new:1" },
      { key: "charlotte_collins", value: "engaged", evidence_id: "new:1" },
    ],
    beats: [{ beat_id: "collins_proposal", outcome: "declined", reason: "Elizabeth refused.", evidence_id: "new:1" }],
  });
}

export function acceptCollins(state: GameState): GameState {
  return applyOk(state, {
    action: "I accept Mr Collins and will marry him",
    narration: "You accept Mr Collins. The engagement is now a fact in the house, not a mood.",
    events: [choice("new:1", "Elizabeth accepted Mr Collins.", "I accept Mr Collins")],
    facts: [
      { key: "collins_proposal", value: "accepted", evidence_id: "new:1" },
      { key: "elizabeth_commitment", value: "collins", evidence_id: "new:1" },
    ],
    beats: [{ beat_id: "collins_proposal", outcome: "fulfilled", reason: "Elizabeth accepted.", evidence_id: "new:1" }],
  });
}

export function refuseDarcy(state: GameState): GameState {
  const action = "I refuse Mr Darcy and I will read his letter";
  return applyOk(state, {
    action,
    narration: "You refuse him, and then you read the account. The refusal remains the choice that was spoken.",
    events: [
      choice("new:1", "Elizabeth refused Mr Darcy.", "I refuse Mr Darcy"),
      choice("new:2", "Elizabeth read Darcy's account.", "I will read his letter"),
    ],
    facts: [
      { key: "darcy_proposal", value: "refused", evidence_id: "new:1" },
      { key: "darcy_explanation", value: "received", evidence_id: "new:2" },
    ],
    beats: [
      { beat_id: "darcy_proposal", outcome: "declined", reason: "Elizabeth refused.", evidence_id: "new:1" },
      { beat_id: "darcy_account", outcome: "fulfilled", reason: "She read the account.", evidence_id: "new:2" },
    ],
  });
}

export function protectLydia(state: GameState): GameState {
  const action = "I insist Lydia stay home under real supervision and I decline Pemberley";
  return applyOk(state, {
    action,
    narration: "You keep Lydia where she can be watched, and you decline Pemberley before the visit can be treated as inevitable.",
    events: [
      choice("new:1", "Elizabeth kept Lydia at home.", "Lydia stay home under real supervision"),
      choice("new:2", "Elizabeth declined Pemberley.", "I decline Pemberley"),
    ],
    facts: [
      { key: "lydia_brighton", value: "prevented", evidence_id: "new:1" },
      { key: "lydia_risk", value: "averted", evidence_id: "new:1" },
      { key: "lydia_status", value: "supervised", evidence_id: "new:1" },
      { key: "pemberley_visit", value: "declined", evidence_id: "new:2" },
    ],
    beats: [
      { beat_id: "brighton_decision", outcome: "averted", reason: "Lydia stayed under supervision.", evidence_id: "new:1" },
      { beat_id: "pemberley_visit", outcome: "declined", reason: "The visit was declined.", evidence_id: "new:2" },
    ],
  });
}

const ORDER = ["ch01", "ch02", "ch03", "ch04", "ch05", "ch06", "ch07", "ch08", "ch09", "ch10"];

export function arriveAt(target: string): GameState {
  const steps: Array<{ at: string; run: (state: GameState) => GameState }> = [
    { at: "ch01", run: (state) => markBeat(state, "assembly_meeting") },
    { at: "ch01", run: advance },
    { at: "ch02", run: (state) => markBeat(state, "netherfield_stay") },
    { at: "ch02", run: advance },
    {
      at: "ch03",
      run: (state) =>
        applyOk(state, {
          events: [observed("Wickham alleged that a living had been denied.")],
          facts: [{ key: "wickham_account", value: "heard", evidence_id: "new:1" }],
          beats: [{ beat_id: "wickham_story", outcome: "fulfilled", reason: "The claim was heard.", evidence_id: "new:1" }],
        }),
    },
    { at: "ch03", run: (state) => markBeat(state, "netherfield_ball") },
    { at: "ch03", run: advance },
    { at: "ch04", run: refuseCollins },
    { at: "ch04", run: advance },
    { at: "ch05", run: (state) => markBeat(state, "hunsford_visit") },
    { at: "ch05", run: advance },
    { at: "ch06", run: refuseDarcy },
    { at: "ch06", run: advance },
    { at: "ch07", run: protectLydia },
    { at: "ch07", run: advance },
    { at: "ch08", run: (state) => markBeat(state, "lydia_crisis", "averted") },
    { at: "ch08", run: advance },
    { at: "ch09", run: (state) => markBeat(state, "bingley_return") },
    { at: "ch09", run: (state) => markBeat(state, "lady_catherine_audience") },
    { at: "ch09", run: advance },
  ];
  const targetIndex = ORDER.indexOf(target);
  let state = createGame("en", "live");
  for (const step of steps) {
    if (ORDER.indexOf(step.at) >= targetIndex) break;
    state = step.run(state);
  }
  if (state.chapter_id !== target) throw new Error(`arrived ${state.chapter_id}, expected ${target}`);
  return state;
}
