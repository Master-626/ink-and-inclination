import { describe, expect, it } from "vitest";
import { THREE_KINGDOMS_PACK } from "../src/stories/threeKingdoms";
import {
  applyPackTurn,
  commitPackMemory,
  createPackGame,
  packSummaryWindow,
  parsePackOutput,
  validatePackMemory,
} from "../src/stories/engine";
import { buildPackSystemPrompt, buildPackTurnPrompt } from "../src/stories/prompts";
import type { PackTurn } from "../src/stories/types";

function makePackTurn(
  baseRevision: number,
  patch: Partial<PackTurn["state_update"]> & { narration?: string; suggestions?: string[] } = {},
): PackTurn {
  return {
    schema_version: 1,
    base_revision: baseRevision,
    narration: patch.narration ?? "Liu Bei nods calmly as Guan Yu studies the southern map.",
    suggestions: patch.suggestions ?? ["Inspect the grain tally."],
    state_update: {
      scene_summary: patch.scene_summary ?? "Debating the first move in Zhuo Commandery.",
      location: patch.location ?? "Zhuo Commandery courtyard",
      present: patch.present ?? ["strategist", "liu_bei", "guan_yu"],
      relationship_deltas: patch.relationship_deltas ?? [],
      new_facts: patch.new_facts ?? [],
      thread_updates: patch.thread_updates ?? [],
      beat_updates: patch.beat_updates ?? [],
      ending: patch.ending ?? null,
    },
  };
}

describe("generic story pack engine", () => {
  it("parses a fenced PackTurn reply and applies validated deltas", () => {
    const state = createPackGame(THREE_KINGDOMS_PACK, "en");
    const raw = "```json\n" + JSON.stringify(makePackTurn(state.revision, {
      relationship_deltas: [
        { character: "liu_bei", metric: "rapport", delta: 3, reason: "Offered prudent supply counsel." },
        { character: "zhang_fei", metric: "trust", delta: -2, reason: "Found the plan too cautious." },
      ],
      new_facts: ["Scouts were dispatched toward the southern road."],
      thread_updates: [{ id: "new:thread:1", status: "open", text: "Await scout reports from the southern road." }],
      beat_updates: [{ beat_id: "yellow_turbans", status: "reached", note: "First skirmish preparations began." }],
    })) + "\n```";

    const parsed = parsePackOutput(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const result = applyPackTurn(state, parsed.value, "I recommend sending scouts first.");
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.state.revision).toBe(1);
    expect(result.state.turn).toBe(1);
    expect(result.state.relationships.liu_bei.rapport).toBe(state.relationships.liu_bei.rapport + 3);
    expect(result.state.relationships.zhang_fei.trust).toBe(state.relationships.zhang_fei.trust - 2);
    expect(result.state.facts.map((f) => f.text)).toContain("Scouts were dispatched toward the southern road.");
    expect(result.state.threads[0].id).toBe("thread_1_1");
    expect(result.state.beats.find((b) => b.id === "yellow_turbans")?.status).toBe("reached");
  });

  it("rejects revision mismatch, unknown character, summed delta > 5, and generic continue ending", () => {
    const state = createPackGame(THREE_KINGDOMS_PACK, "en");

    const stale = applyPackTurn(state, makePackTurn(99), "I speak.");
    expect(stale.ok).toBe(false);
    if (!stale.ok) expect(stale.errors).toContain("revision_mismatch");

    const unknownChar = applyPackTurn(state, makePackTurn(state.revision, {
      relationship_deltas: [{ character: "not_a_person", metric: "rapport", delta: 1, reason: "Test" }],
    }), "I greet a stranger.");
    expect(unknownChar.ok).toBe(false);
    if (!unknownChar.ok) expect(unknownChar.errors[0]).toContain("character_unknown");

    const overCap = applyPackTurn(state, makePackTurn(state.revision, {
      relationship_deltas: [
        { character: "liu_bei", metric: "rapport", delta: 4, reason: "First" },
        { character: "liu_bei", metric: "rapport", delta: 3, reason: "Second" },
      ],
    }), "I praise Liu Bei twice.");
    expect(overCap.ok).toBe(false);
    if (!overCap.ok) expect(overCap.errors[0]).toContain("relationship_cap");
    expect(overCap.state).toBe(state);

    const badEnding = applyPackTurn(state, makePackTurn(state.revision, {
      ending: { id: "early", title: "Too Early", summary: "Ended prematurely." },
    }), "continue");
    expect(badEnding.ok).toBe(false);
    if (!badEnding.ok) expect(badEnding.errors).toContain("consent_required: ending");
  });

  it("commits an explicit ending and blocks turns afterward", () => {
    const state = createPackGame(THREE_KINGDOMS_PACK, "zh-Hans");
    const ended = applyPackTurn(state, makePackTurn(state.revision, {
      ending: { id: "retire", title: "隐归山林", summary: "在乱世之初便择路归隐。" },
    }), "我决定辞别诸位，归隐山林。");
    expect(ended.ok).toBe(true);
    if (!ended.ok) return;
    expect(ended.state.ending?.title).toBe("隐归山林");

    const after = applyPackTurn(ended.state, makePackTurn(ended.state.revision), "我再说一句");
    expect(after.ok).toBe(false);
    if (!after.ok) expect(after.errors).toContain("ended");
  });

  it("manages rolling memory summaries and passes story language in prompts", () => {
    let state = createPackGame(THREE_KINGDOMS_PACK, "ja");
    for (let i = 0; i < 12; i += 1) {
      const res = applyPackTurn(state, makePackTurn(state.revision, {
        narration: `Turn ${i + 1} narration.`,
      }), `Action ${i + 1}`);
      expect(res.ok).toBe(true);
      if (res.ok) state = res.state;
    }
    const window = packSummaryWindow(state);
    expect(window).toEqual({ fromTurn: 1, throughTurn: 8 });
    const badMem = validatePackMemory(state, { schema_version: 1, base_revision: 99, from_turn: 1, through_turn: 8, bullets: ["x"] }, window!);
    expect(badMem.ok).toBe(false);

    const goodMem = validatePackMemory(state, {
      schema_version: 1,
      base_revision: state.revision,
      from_turn: 1,
      through_turn: 8,
      bullets: ["劉備の隊に斥候策を進言した。"],
    }, window!);
    expect(goodMem.ok).toBe(true);
    if (goodMem.ok) {
      const committed = commitPackMemory(state, goodMem.memory);
      expect(committed.memory?.bullets).toEqual(["劉備の隊に斥候策を進言した。"]);
    }

    const sys = buildPackSystemPrompt(THREE_KINGDOMS_PACK);
    expect(sys).toContain("Romance of the Three Kingdoms");
    const userPrompt = buildPackTurnPrompt({
      pack: THREE_KINGDOMS_PACK,
      state,
      playerAction: "様子を見る",
      dialoguePolish: false,
    });
    expect(userPrompt).toContain('"story_language":"ja"');
  });
});
