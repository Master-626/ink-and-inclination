import { describe, expect, it } from "vitest";
import { createGame } from "../src/engine/initial";
import { buildWorkingContext, responseStillCurrent } from "../src/engine/context";
import { commitMemory, summaryWindow, validateMemory } from "../src/engine/memory";
import { consumeSseBuffer, extractStreamingNarration, parseModelOutput, takeOpenAIDelta } from "../src/engine/parse";
import { applyTurn } from "../src/engine/reducer";
import { retargetBranch } from "../src/engine/initial";
import { BANNED_ADAPTATION_MARKERS, CANON_FACTS } from "../src/story/canon";
import { demoResponse } from "../src/story/demo";
import { MEMORY_SYSTEM_PROMPT, STORY_SYSTEM_PROMPT } from "../src/story/prompts";
import { applyOk, observed } from "./helpers";

describe("parsing", () => {
  it("reads a fenced JSON turn and a partial narration", () => {
    const raw = "Here is the turn:\n```json\n" + JSON.stringify({
      schema_version: 1,
      base_revision: 0,
      narration: "You stay exactly where you are.",
      suggestions: ["I speak to Jane."],
      state_update: {
        transition_id: "stay",
        new_events: [],
        relationship_deltas: [],
        fact_updates: [],
        knowledge_additions: [],
        thread_updates: [],
        beat_updates: [],
        ending_id: null,
      },
    }) + "\n```";
    const parsed = parseModelOutput(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.narration).toContain("exactly where you are");
    expect(extractStreamingNarration('{"narration":"You stay\\nstill","suggestions":')).toBe("You stay\nstill");
  });

  it("rejects prose that is not JSON", () => {
    const parsed = parseModelOutput("I am sorry, I cannot continue.");
    expect(parsed.ok).toBe(false);
  });

  it("assembles OpenAI SSE chunks into narration text", () => {
    let pending = "";
    let full = "";
    const chunks = [
      'data: {"choices":[{"delta":{"content":"{\\"narration\\":\\""}}]}\n',
      'data: {"choices":[{"delta":{"content":"Hello"}}]}\n\n',
      "data: [DONE]\n",
    ];
    for (const chunk of chunks) {
      pending = consumeSseBuffer(pending + chunk, (data) => {
        full += takeOpenAIDelta(data);
      });
    }
    expect(full).toContain("Hello");
    expect(extractStreamingNarration(full)).toBe("Hello");
  });
});

describe("memory and context", () => {
  it("opens a summary window after eight closed turns and rejects unknown evidence", () => {
    const state = createGame("en", "live");
    state.turn = 12;
    const window = summaryWindow(state, null);
    expect(window).toEqual({ fromTurn: 1, throughTurn: 8 });
    const bad = validateMemory(
      state,
      {
        schema_version: 1,
        base_revision: state.revision,
        from_turn: 1,
        through_turn: 8,
        bullets: [{ text: "A fabricated secret.", evidence_ids: ["no-such-event"], known_to: ["elizabeth"] }],
        unresolved_thread_ids: [],
      },
      window!,
    );
    expect(bad.ok).toBe(false);
    expect(state.memory).toBeNull();
  });

  it("keeps the previous memory when a summary is invalid", () => {
    let state = applyOk(createGame("en", "live"), {
      events: [observed("Elizabeth noticed the lane.")],
    });
    const previous = {
      schema_version: 1 as const,
      base_revision: state.revision,
      from_turn: 1,
      through_turn: 1,
      bullets: [{ text: "Elizabeth noticed the lane.", evidence_ids: [state.events[0].id], known_to: ["elizabeth"] }],
      unresolved_thread_ids: ["thread_assembly"],
    };
    const valid = validateMemory(state, previous, { fromTurn: 1, throughTurn: 1 });
    expect(valid.ok).toBe(true);
    if (valid.ok) state = commitMemory(state, valid.memory);
    const rejected = validateMemory(
      state,
      { ...previous, through_turn: 9, bullets: [{ text: "Later.", evidence_ids: ["future"], known_to: ["elizabeth"] }] },
      { fromTurn: 1, throughTurn: 1 },
    );
    expect(rejected.ok).toBe(false);
    expect(state.memory?.bullets[0].text).toContain("lane");
  });

  it("keeps pinned events in the working context beyond the recent four turns", () => {
    let state = applyOk(createGame("en", "live"), {
      events: [
        {
          id: "new:1",
          kind: "claim",
          text: "Wickham alleged a denied living.",
          actor: "wickham",
          known_to: ["wickham", "elizabeth"],
          source_ids: [],
          player_quote: "",
        },
      ],
    });
    const pinnedId = state.events[0].id;
    for (let index = 0; index < 5; index += 1) {
      state = applyOk(state, { events: [observed(`A quiet hour passed, number ${index}.`)] });
    }
    const context = buildWorkingContext(state);
    expect(context.recent_turns).toHaveLength(4);
    expect(context.pinned_events.map((event) => event.id)).toContain(pinnedId);
    expect(context.pinned_events[0].kind).toBe("claim");
  });

  it("discards a response whose branch was retargeted while it was in flight", () => {
    const state = createGame("en", "live");
    const snapshot = { revision: state.revision, branch_id: state.branch_id };
    const undone = retargetBranch(state);
    expect(responseStillCurrent(snapshot, state)).toBe(true);
    expect(responseStillCurrent(snapshot, undone)).toBe(false);
  });
});

describe("scripted preview and source boundaries", () => {
  it("plays three authored branches through the real reducer", () => {
    for (const action of [
      "I will not pretend I did not hear Mr Darcy",
      "I stay beside Jane and ask what she thinks",
      "I look about the room with Charlotte",
    ]) {
      let state = createGame("en", "preview");
      for (let step = 0; step < 3; step += 1) {
        const scripted = demoResponse(state, action);
        const result = applyTurn(state, scripted, action);
        expect(result.ok, result.ok ? "" : result.errors.join(";")).toBe(true);
        if (result.ok) state = result.state;
      }
      expect(state.turn).toBe(3);
      expect(state.history[0].narration.length).toBeGreaterThan(40);
    }
  });

  it("does not carry adaptation-specific material in the bundled canon or prompts", () => {
    const blob = `${CANON_FACTS.join("\n")}\n${STORY_SYSTEM_PROMPT}\n${MEMORY_SYSTEM_PROMPT}`;
    for (const marker of BANNED_ADAPTATION_MARKERS) {
      expect(blob.toLowerCase()).not.toContain(marker.toLowerCase());
    }
  });

  it("mocks a model completion by parsing it into a committed turn", () => {
    const state = createGame("en", "live");
    const mocked = JSON.stringify(demoResponse(state, "I stay beside Jane"));
    const parsed = parseModelOutput(mocked);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = applyTurn(state, parsed.value, "I stay beside Jane");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.state.history).toHaveLength(1);
  });
});
