import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createGame } from "../src/engine/initial";
import { buildWorkingContext } from "../src/engine/context";
import { applyTurn } from "../src/engine/reducer";
import { demoResponse } from "../src/story/demo";
import { emptyLibrary, isGameState, LIBRARY_KEY, loadLibrary, makeSave, parseImport, stripSecrets, writeLibrary } from "../src/storage/saves";
import { arriveAt } from "./helpers";

describe("save import validation", () => {
  it("preserves story secrets when stripping credentials", () => {
    const state = createGame("en", "live");
    state.knowledge.secret_georgiana.push("elizabeth");
    const imported = parseImport(JSON.stringify({ state, api_key: "fixture-key", nested: { accessToken: "fixture-token" } }));
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.state.knowledge).toEqual(state.knowledge);
    expect(imported.state.branch_id).not.toBe(state.branch_id);
    expect(stripSecrets({ api_key: "fixture-key", accessToken: "fixture-token", secret_georgiana: ["darcy"] }))
      .toEqual({ secret_georgiana: ["darcy"] });
  });

  it.each(["present", "pending_suggestions", "pinned_event_ids", "acquainted", "knowledge", "memory", "mode"])(
    "rejects a save missing %s before play can dereference it",
    (key) => {
      const state: Record<string, unknown> = { ...createGame("en", "live") };
      delete state[key];
      expect(parseImport(JSON.stringify(state))).toEqual({ ok: false, error: "shape" });
    },
  );

  it.each([
    { history: [null] },
    { history: [{ turn: 1, narration: "Hello", player_action: {}, suggestions: [], chapter_id: "ch01", location_id: "longbourn" }] },
    { events: [{ id: "evt_1", kind: "observed", actor: "jane", text: "Hello", turn: 1, player_quote: "", source_ids: [], known_to: null }] },
    { threads: [null] },
    { memory: { schema_version: 1, base_revision: 1, from_turn: 1, through_turn: 1, bullets: [null], unresolved_thread_ids: [] } },
    { knowledge: { evt_1: "jane" } },
    { pending_suggestions: [{}] },
    { present: ["unknown_actor"] },
    { ending_id: "unknown_ending" },
    { chapter_id: "unknown_chapter" },
    { revision: -1 },
    { turn: 0.5 },
  ])("rejects malformed nested data: %j", (patch) => {
    expect(parseImport(JSON.stringify({ ...createGame("en", "live"), ...patch })))
      .toEqual({ ok: false, error: "shape" });
  });

  it("rejects non-finite metrics, invalid fact values, and invalid beat outcomes", () => {
    const state = createGame("en", "live");
    expect(isGameState({ ...state, revision: Number.POSITIVE_INFINITY })).toBe(false);
    expect(isGameState({ ...state, relationships: { ...state.relationships, jane: { ...state.relationships.jane, trust: Number.NaN } } })).toBe(false);
    expect(isGameState({ ...state, facts: { ...state.facts, lydia_status: "unknown" } })).toBe(false);
    expect(isGameState({ ...state, beats: { ...state.beats, assembly_meeting: { ...state.beats.assembly_meeting, outcome: "unknown" } } })).toBe(false);
  });

  it("round-trips a played save, normalizes a legacy locale, and can continue play", () => {
    const initial = createGame("en", "preview");
    const action = "I ask Jane about the assembly";
    const result = applyTurn(initial, demoResponse(initial, action), action);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const legacy = { ...result.state, story_language: "zh-CN" };
    for (const input of [legacy, { state: legacy }, { autosave: { state: legacy } }]) {
      const parsed = parseImport(JSON.stringify(input));
      expect(parsed.ok).toBe(true);
      if (!parsed.ok) continue;
      expect(parsed.state.story_language).toBe("zh-Hans");
      expect(parsed.state.history).toEqual(result.state.history);
      expect(parsed.state.knowledge).toEqual(result.state.knowledge);
      expect(() => buildWorkingContext(parsed.state)).not.toThrow();
      expect(applyTurn(parsed.state, demoResponse(parsed.state, action), action).ok).toBe(true);
    }
  });

  it("returns a controlled failure for malformed JSON", () => {
    expect(parseImport("{broken")).toEqual({ ok: false, error: "json" });
    for (const input of [null, [], { schema_version: 2 }, { state: null }]) {
      expect(parseImport(JSON.stringify(input))).toEqual({ ok: false, error: "shape" });
    }
  });

  it("retains a late-game save with a rolling memory digest", () => {
    const state = arriveAt("ch10");
    state.memory = {
      schema_version: 1,
      base_revision: state.revision,
      from_turn: 1,
      through_turn: state.turn - 4,
      bullets: [{ text: state.events[0].text, evidence_ids: [state.events[0].id], known_to: ["elizabeth"] }],
      unresolved_thread_ids: [state.threads[0].id],
    };
    const imported = parseImport(JSON.stringify(makeSave("Final chapter", state, [])));
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.state).toEqual({ ...state, branch_id: imported.state.branch_id });
    expect(buildWorkingContext(imported.state).rolling_memory).toEqual(state.memory);
  });

  it("does not let an imported property replace the cleaned object's prototype", () => {
    const cleaned = stripSecrets(JSON.parse('{"__proto__":{"injected":true},"safe":1}'));
    expect(cleaned).toEqual({ safe: 1 });
    expect(Object.getPrototypeOf(cleaned)).toBe(Object.prototype);
  });
});

describe("local save recovery", () => {
  const data = new Map<string, string>();

  beforeEach(() => {
    data.clear();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => { data.set(key, value); },
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("recovers a partial library into safe defaults", () => {
    data.set(LIBRARY_KEY, JSON.stringify({ version: 1, slots: [] }));
    const library = loadLibrary();
    expect(library).toEqual(emptyLibrary());
    expect(writeLibrary(library)).toEqual({ ok: true });
  });

  it("keeps valid sibling saves when another entry is corrupt", () => {
    const valid = makeSave("Keep me", createGame("en", "preview"), []);
    const invalid = { ...valid, state: { ...valid.state, pending_suggestions: null } };
    data.set(LIBRARY_KEY, JSON.stringify({
      version: 1,
      autosave: invalid,
      slots: [valid, invalid],
      checkpoints: [invalid, valid, null],
    }));
    const library = loadLibrary();
    expect(library.autosave).toBeNull();
    expect(library.slots).toEqual([valid, null, null]);
    expect(library.checkpoints).toEqual([valid]);
    expect(writeLibrary(library)).toEqual({ ok: true });
  });

  it("normalizes legacy locales and removes invalid undo states without discarding the save", () => {
    const state = { ...createGame("en", "live"), story_language: "zh-CN" };
    const save = { version: 1, name: "Legacy", savedAt: "2026-12-06T00:00:00.000Z", state, undo: [state, null, {}] };
    data.set(LIBRARY_KEY, JSON.stringify({ version: 1, autosave: save, slots: [save], checkpoints: [] }));
    const loaded = loadLibrary();
    expect(loaded.autosave?.state.story_language).toBe("zh-Hans");
    expect(loaded.autosave?.undo).toHaveLength(1);
    expect(loaded.autosave?.undo[0].story_language).toBe("zh-Hans");
    expect(loaded.slots).toHaveLength(3);
  });

  it("returns an empty library for invalid JSON, unsupported versions, or inaccessible storage", () => {
    for (const value of ["{bad", "null", JSON.stringify({ version: 2, slots: [] })]) {
      data.set(LIBRARY_KEY, value);
      expect(loadLibrary()).toEqual(emptyLibrary());
    }
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("Storage denied"); } });
    expect(loadLibrary()).toEqual(emptyLibrary());
  });
});
