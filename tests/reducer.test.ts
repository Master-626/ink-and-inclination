import { describe, expect, it } from "vitest";
import { createGame } from "../src/engine/initial";
import { applyTurn } from "../src/engine/reducer";
import { buildDirector } from "../src/engine/director";
import { evidenceLines } from "../src/engine/endings";
import { acceptCollins, advance, applyOk, arriveAt, choice, makeTurn, observed, protectLydia } from "./helpers";

describe("applyTurn", () => {
  it("rejects a stale revision without touching the save", () => {
    const state = createGame("en", "live");
    const { turn, action } = makeTurn(state);
    turn.base_revision = 9;
    const result = applyTurn(state, turn, action);
    expect(result.ok).toBe(false);
    expect(result.state).toBe(state);
    expect(result.errors).toContain("revision_mismatch");
  });

  it("rejects an ill-shaped payload and keeps the same state", () => {
    const state = createGame("en", "live");
    const result = applyTurn(state, { narration: "" }, "I look around");
    expect(result.ok).toBe(false);
    expect(result.state).toBe(state);
    expect(result.errors[0]).toBe("shape");
  });

  it("caps summed relationship deltas and does not apply a partial change", () => {
    const state = createGame("en", "live");
    const before = state.relationships.jane.rapport;
    const { turn, action } = makeTurn(state, {
      events: [observed("Jane was complimented twice in the same breath.")],
      deltas: [
        { character: "jane", metric: "rapport", delta: 3, evidence_id: "new:1" },
        { character: "jane", metric: "rapport", delta: 3, evidence_id: "new:1" },
      ],
    });
    const result = applyTurn(state, turn, action);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.startsWith("relationship_cap"))).toBe(true);
    expect(result.state).toBe(state);
    expect(state.relationships.jane.rapport).toBe(before);
  });

  it("clamps a relationship at the floor", () => {
    const state = createGame("en", "live");
    state.relationships.darcy.rapport = 2;
    const next = applyOk(state, {
      events: [observed("Darcy was met with open coldness.")],
      deltas: [{ character: "darcy", metric: "rapport", delta: -5, evidence_id: "new:1" }],
    });
    expect(next.relationships.darcy.rapport).toBe(0);
    expect(next.revision).toBe(state.revision + 1);
  });

  it("does not let a generic continue accept Collins", () => {
    const state = arriveAt("ch04");
    const { turn, action } = makeTurn(state, {
      action: "continue",
      events: [choice("new:1", "Elizabeth accepted.", "continue")],
      facts: [{ key: "collins_proposal", value: "accepted", evidence_id: "new:1" }],
    });
    const result = applyTurn(state, turn, action);
    expect(result.ok).toBe(false);
    expect(result.state).toBe(state);
    expect(state.facts.collins_proposal).toBe("none");
  });

  it("keeps an accepted Collins engagement and blocks a later Darcy marriage", () => {
    let state = arriveAt("ch04");
    state = acceptCollins(state);
    expect(state.facts.collins_proposal).toBe("accepted");
    expect(state.facts.elizabeth_commitment).toBe("collins");
    const charlotte = applyTurn(
      state,
      makeTurn(state, {
        events: [observed("Charlotte hoped for the same house.")],
        facts: [{ key: "charlotte_collins", value: "engaged", evidence_id: "new:1" }],
      }).turn,
      "I watch Charlotte consider her future",
    );
    expect(charlotte.ok).toBe(false);

    state = advance(state);
    state = applyOk(state, {
      events: [observed("The Kent visit occurred under the engagement.")],
      beats: [{ beat_id: "hunsford_visit", outcome: "transformed", reason: "She arrived as Collins's future wife.", evidence_id: "new:1" }],
    });
    state = advance(state);
    expect(state.chapter_id).toBe("ch06");
    expect(state.facts.collins_proposal).toBe("accepted");
    const darcy = applyTurn(
      state,
      makeTurn(state, {
        action: "I accept Mr Darcy and will marry him",
        events: [choice("new:1", "Elizabeth accepted Darcy.", "I accept Mr Darcy")],
        facts: [{ key: "darcy_proposal", value: "accepted", evidence_id: "new:1" }],
      }).turn,
      "I accept Mr Darcy and will marry him",
    );
    expect(darcy.ok).toBe(false);
    expect(darcy.state).toBe(state);
    expect(state.facts.darcy_proposal).toBe("none");
    expect(state.facts.elizabeth_commitment).toBe("collins");
  });

  it("refuses Darcy even when rapport is high", () => {
    const state = createGame("en", "live");
    state.chapter_id = "ch06";
    state.relationships.darcy.rapport = 96;
    const refused = applyOk(state, {
      action: "I refuse Mr Darcy",
      events: [choice("new:1", "Elizabeth refused Darcy.", "I refuse Mr Darcy")],
      facts: [{ key: "darcy_proposal", value: "refused", evidence_id: "new:1" }],
      beats: [{ beat_id: "darcy_proposal", outcome: "declined", reason: "She refused.", evidence_id: "new:1" }],
    });
    expect(refused.facts.darcy_proposal).toBe("refused");
    expect(refused.relationships.darcy.rapport).toBe(96);
    expect(refused.ending_id).toBeNull();

    const sneaky = applyTurn(
      state,
      makeTurn(state, {
        action: "I refuse Mr Darcy",
        events: [choice("new:1", "A false acceptance.", "I refuse Mr Darcy")],
        facts: [{ key: "darcy_proposal", value: "accepted", evidence_id: "new:1" }],
      }).turn,
      "I refuse Mr Darcy",
    );
    expect(sneaky.ok).toBe(false);
    expect(sneaky.state.facts.darcy_proposal).toBe("none");
  });

  it("does not unlock the Darcy ending from rapport alone", () => {
    const state = createGame("en", "live");
    state.chapter_id = "ch10";
    state.relationships.darcy.rapport = 99;
    state.facts.darcy_proposal = "refused";
    const result = applyTurn(
      state,
      makeTurn(state, {
        action: "I accept Mr Darcy and will marry him",
        ending: "earned_understanding",
        events: [choice("new:1", "Elizabeth chose Darcy.", "I accept Mr Darcy")],
      }).turn,
      "I accept Mr Darcy and will marry him",
    );
    expect(result.ok).toBe(false);
    expect(result.errors).toContain("ending_forbidden");
    expect(buildDirector(state).available_endings).not.toContain("earned_understanding");
  });

  it("blocks Lydia's elopement after an effective prevention", () => {
    let state = arriveAt("ch07");
    state = protectLydia(state);
    expect(state.facts.lydia_risk).toBe("averted");
    state = advance(state);
    expect(state.chapter_id).toBe("ch08");
    expect(buildDirector(state).crisis_allowed).toBe(false);
    const crisis = applyTurn(
      state,
      makeTurn(state, {
        events: [observed("A letter claimed Lydia had gone.")],
        facts: [{ key: "lydia_status", value: "eloped", evidence_id: "new:1" }],
        beats: [{ beat_id: "lydia_crisis", outcome: "fulfilled", reason: "She was said to be gone.", evidence_id: "new:1" }],
      }).turn,
      "I read the alarming letter",
    );
    expect(crisis.ok).toBe(false);
    expect(state.facts.lydia_status).toBe("supervised");
  });

  it("keeps a declined Pemberley visit declined", () => {
    let state = arriveAt("ch07");
    state = protectLydia(state);
    expect(state.facts.pemberley_visit).toBe("declined");
    expect(buildDirector(state).transitions.map((item) => item.id)).not.toContain("travel_pemberley");
    const visit = applyTurn(
      state,
      makeTurn(state, {
        action: "I visit Pemberley and go in",
        events: [choice("new:1", "Elizabeth entered Pemberley.", "I visit Pemberley")],
        facts: [{ key: "pemberley_visit", value: "visited", evidence_id: "new:1" }],
      }).turn,
      "I visit Pemberley and go in",
    );
    expect(visit.ok).toBe(false);
    expect(state.facts.pemberley_visit).toBe("declined");
  });

  it("does not revert a settled beat", () => {
    const state = applyOk(createGame("en", "live"), {
      events: [observed("The assembly ended.")],
      beats: [{ beat_id: "assembly_meeting", outcome: "fulfilled", reason: "It happened.", evidence_id: "new:1" }],
    });
    const again = applyTurn(
      state,
      makeTurn(state, {
        events: [observed("Someone tried to reopen it.")],
        beats: [{ beat_id: "assembly_meeting", outcome: "missed", reason: "Undo.", evidence_id: "new:1" }],
      }).turn,
      "I try to replay the evening",
    );
    expect(again.ok).toBe(false);
    expect(state.beats.assembly_meeting.outcome).toBe("fulfilled");
  });

  it("leaves Wickham's allegation as a claim", () => {
    let state = arriveAt("ch03");
    state = applyOk(state, {
      events: [
        {
          id: "new:1",
          kind: "claim",
          text: "Wickham alleged that Darcy denied him a promised living.",
          actor: "wickham",
          known_to: ["wickham", "elizabeth"],
          source_ids: [],
          player_quote: "",
        },
      ],
      facts: [{ key: "wickham_account", value: "heard", evidence_id: "new:1" }],
    });
    const claim = state.events.find((event) => event.kind === "claim");
    expect(claim).toBeTruthy();
    state = applyOk(state, { events: [observed("Elizabeth asked a second question and received no proof.")] });
    expect(state.events.find((event) => event.id === claim?.id)?.kind).toBe("claim");
    expect(state.facts.wickham_account).toBe("heard");
  });

  it("withholds Georgiana's secret until the explanation is received", () => {
    const state = createGame("en", "live");
    const leaked = applyTurn(
      state,
      makeTurn(state, {
        events: [
          {
            id: "new:1",
            kind: "disclosure",
            text: "A secret was offered too early.",
            actor: "darcy",
            known_to: ["darcy", "elizabeth"],
            source_ids: [],
            player_quote: "",
          },
        ],
        knowledge: [{ fact_id: "secret_georgiana", characters: ["elizabeth"], evidence_id: "new:1" }],
      }).turn,
      "I ask what he is hiding",
    );
    expect(leaked.ok).toBe(false);
    expect(state.knowledge.secret_georgiana).not.toContain("elizabeth");
  });

  it("completes an unmarried ending", () => {
    const state = arriveAt("ch10");
    const action = "I will remain unmarried and keep a household of my own";
    const next = applyOk(state, {
      action,
      ending: "own_course",
      narration: "You choose a life with no husband in it, and the choice is complete.",
      events: [choice("new:1", "Elizabeth remained unmarried.", "I will remain unmarried")],
    });
    expect(next.ending_id).toBe("own_course");
    expect(next.facts.elizabeth_marriage).toBe("unmarried");
    expect(next.facts.household_plan).toBe("independent");
    expect(next.beats.chosen_future.outcome).toBe("fulfilled");
    const lines = evidenceLines(next, "en").join(" ");
    expect(lines).toMatch(/supervision/i);
    const further = applyTurn(next, makeTurn(next).turn, "I say one more thing");
    expect(further.ok).toBe(false);
    expect(further.errors).toContain("ended");
  });
});
