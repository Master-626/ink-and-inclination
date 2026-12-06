import { afterEach, describe, expect, it, vi } from "vitest";
import { responseStillCurrent } from "../src/engine/context";
import { createGame } from "../src/engine/initial";
import { ENDING_IDS, type GameState } from "../src/engine/types";
import { emptyLibrary, loadLibrary, makeSave, writeLibrary } from "../src/storage/saves";
import { routeForState, sessionFromSave } from "../src/ui/session";
import { applyOk } from "./helpers";

afterEach(() => vi.unstubAllGlobals());

describe("restoring a saved session", () => {
  it("preserves story progress and undo while invalidating an outstanding reply", () => {
    const initial = createGame("es", "live");
    const state = applyOk(initial, {
      action: "I ask about the coming assembly",
      narration: "The conversation turns to the coming assembly.",
    });
    const save = makeSave("An evening", state, [initial]);
    const original = structuredClone(save);
    const pendingReply = { revision: state.revision, branch_id: state.branch_id };

    const session = sessionFromSave(save);

    expect({ ...session.state, branch_id: state.branch_id }).toEqual(state);
    expect(session.undo).toEqual([initial]);
    expect(session.state.branch_id).not.toBe(state.branch_id);
    expect(responseStillCurrent(pendingReply, session.state)).toBe(false);
    expect(save).toEqual(original);
  });

  it("migrates legacy language tags in both the current state and undo history", () => {
    const initial = createGame("en", "preview");
    const current = applyOk(initial);
    // Legacy JSON can contain tags that predate the canonical Locale type.
    const legacyCurrent = { ...current, story_language: "zh-CN" } as unknown as GameState;
    const legacyUndo = { ...initial, story_language: "zh-TW" } as unknown as GameState;
    const save = makeSave("Legacy story", legacyCurrent, [legacyUndo]);
    const original = structuredClone(save);

    const session = sessionFromSave(save);

    expect(session.state.story_language).toBe("zh-Hans");
    expect(session.undo[0].story_language).toBe("zh-Hant");
    expect(session.state.history).toEqual(current.history);
    expect(session.state.mode).toBe("preview");
    expect(save).toEqual(original);
  });

  it("retains the eight most recent undo steps when restoring a longer history", () => {
    const undo: GameState[] = [];
    let state = createGame("en", "live");
    for (let index = 0; index < 10; index += 1) {
      undo.push(state);
      state = applyOk(state);
    }
    const save = { ...makeSave("Long story", state, []), undo };

    const session = sessionFromSave(save);

    expect(session.undo).toEqual(undo.slice(2));
    expect(session.undo.at(-1)?.turn).toBe(state.turn - 1);
    expect(save.undo).toHaveLength(10);
  });

  it("persists the restored story for the next load without altering other saves", () => {
    const data = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => { data.set(key, value); },
    });
    const initial = createGame("ja", "live");
    const state = applyOk(initial, {
      action: "I ask for a quieter conversation",
      narration: "The conversation moves toward a quieter corner.",
    });
    const selected = makeSave("Saved conversation", state, [initial]);
    const checkpoint = makeSave("Opening", initial, []);
    const library = {
      ...emptyLibrary(),
      autosave: makeSave("Old preview", createGame("en", "preview"), []),
      slots: [selected, null, null],
      checkpoints: [checkpoint],
    };
    expect(writeLibrary(library)).toEqual({ ok: true });

    const restored = sessionFromSave(selected);
    const next = loadLibrary();
    next.autosave = makeSave("Autosave", restored.state, restored.undo);
    expect(writeLibrary(next)).toEqual({ ok: true });

    const reloaded = loadLibrary();
    expect(reloaded.autosave?.state).toEqual(restored.state);
    expect(reloaded.autosave?.undo).toEqual([initial]);
    expect(reloaded.slots).toEqual(library.slots);
    expect(reloaded.checkpoints).toEqual([checkpoint]);
    expect(routeForState(reloaded.autosave!.state)).toBe("play");
  });
});

describe("restored story routes", () => {
  it.each(["live", "preview"] as const)("opens an unfinished %s save in its reading view", (mode) => {
    const state = createGame("en", mode);
    expect(routeForState(state)).toBe(mode === "live" ? "play" : "preview");
  });

  it.each(ENDING_IDS)("opens the %s ending regardless of the saved play mode", (ending) => {
    for (const mode of ["live", "preview"] as const) {
      const state = { ...createGame("en", mode), ending_id: ending };
      expect(routeForState(state)).toBe("ending");
    }
  });
});
