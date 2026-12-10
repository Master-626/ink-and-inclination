import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createGame } from "../src/engine/initial";
import {
  emptyLibrary,
  getStoryLibrary,
  LIBRARY_KEY,
  loadLibrary,
  makeSave,
  mostRecentSaveForStory,
  parseAnyImport,
  setStoryLibrary,
  writeLibrary,
} from "../src/storage/saves";
import { THREE_KINGDOMS_PACK } from "../src/stories/threeKingdoms";
import { ALICE_WONDERLAND_PACK } from "../src/stories/aliceWonderland";
import { applyPackTurn, createPackGame } from "../src/stories/engine";
import { DEFAULT_STORY_ID } from "../src/stories";
import { applyOk } from "./helpers";

describe("per-story save separation and legacy migration", () => {
  const data = new Map<string, string>();

  beforeEach(() => {
    data.clear();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => { data.set(key, value); },
      removeItem: (key: string) => { data.delete(key); },
      get length() { return data.size; },
      key: (i: number) => [...data.keys()][i] ?? null,
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("migrates legacy ink-inclination:library saves without story_id to pride-and-prejudice without data loss", () => {
    const legacyState = applyOk(createGame("en", "live"), {
      narration: "Jane smiled by the window before the carriage arrived.",
    });
    // Simulate a pre-migration save lacking story_id on both SaveFile and GameState
    const rawState = { ...legacyState } as Record<string, unknown>;
    delete rawState.story_id;
    const legacySave = {
      version: 1,
      name: "Old Longbourn Save",
      savedAt: "2026-10-01T12:00:00.000Z",
      state: rawState,
      undo: [{ ...createGame("en", "live"), story_id: undefined }],
    };
    data.set(LIBRARY_KEY, JSON.stringify({
      version: 1,
      autosave: legacySave,
      slots: [legacySave, null, null],
      checkpoints: [legacySave],
    }));

    const library = loadLibrary();
    expect(library.autosave?.story_id).toBe(DEFAULT_STORY_ID);
    expect(library.autosave?.state.story_id).toBe(DEFAULT_STORY_ID);
    expect(library.autosave?.state.history[0].narration).toContain("Jane smiled");
    expect(library.slots[0]?.story_id).toBe(DEFAULT_STORY_ID);
    expect(library.checkpoints[0]?.story_id).toBe(DEFAULT_STORY_ID);
    expect(library.autosave?.undo[0].story_id).toBe(DEFAULT_STORY_ID);
  });

  it("keeps autosaves, manual slots, and most-recent selection isolated per story_id", () => {
    const pnpState = applyOk(createGame("en", "preview"), { narration: "P&P turn 1." });
    const tkInitial = createPackGame(THREE_KINGDOMS_PACK, "zh-Hans");
    const tkRes = applyPackTurn(tkInitial, {
      schema_version: 1,
      base_revision: 0,
      narration: "刘备点头应允先派斥候。",
      suggestions: [],
      state_update: {
        scene_summary: "涿县议事",
        location: "涿县院落",
        present: ["strategist", "liu_bei"],
        relationship_deltas: [],
        new_facts: [],
        thread_updates: [],
        beat_updates: [],
        ending: null,
      },
    }, "先派斥候");
    expect(tkRes.ok).toBe(true);
    if (!tkRes.ok) return;

    const aliceState = createPackGame(ALICE_WONDERLAND_PACK, "en");

    let library = emptyLibrary();
    library = setStoryLibrary(library, DEFAULT_STORY_ID, {
      autosave: makeSave("Autosave", pnpState, []),
      slots: [makeSave("P&P Slot 1", pnpState, []), null, null],
      checkpoints: [],
    });
    library = setStoryLibrary(library, THREE_KINGDOMS_PACK.id, {
      autosave: makeSave("Autosave", tkRes.state, [tkInitial]),
      slots: [makeSave("三国槽位", tkRes.state, []), null, null],
      checkpoints: [],
    });
    library = setStoryLibrary(library, ALICE_WONDERLAND_PACK.id, {
      autosave: null,
      slots: [null, makeSave("Alice Slot 2", aliceState, []), null],
      checkpoints: [],
    });

    expect(writeLibrary(library)).toEqual({ ok: true });
    const reloaded = loadLibrary();

    expect(mostRecentSaveForStory(reloaded, DEFAULT_STORY_ID)?.story_id).toBe(DEFAULT_STORY_ID);
    expect(mostRecentSaveForStory(reloaded, THREE_KINGDOMS_PACK.id)?.story_id).toBe(THREE_KINGDOMS_PACK.id);
    expect(mostRecentSaveForStory(reloaded, ALICE_WONDERLAND_PACK.id)?.name).toBe("Alice Slot 2");
    expect(mostRecentSaveForStory(reloaded, "sherlock-holmes")).toBeNull();
    expect(getStoryLibrary(reloaded, THREE_KINGDOMS_PACK.id).slots[0]?.name).toBe("三国槽位");
    expect(getStoryLibrary(reloaded, DEFAULT_STORY_ID).slots[0]?.name).toBe("P&P Slot 1");
  });

  it("carries story_id on export/import and strips credentials from pack saves", () => {
    const state = createPackGame(THREE_KINGDOMS_PACK, "en");
    const exported = JSON.stringify({
      ...makeSave("Export", state, []),
      apiKey: "secret-key-do-not-keep",
      endpoint: "https://private.example/v1",
    });
    const imported = parseAnyImport(exported);
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.storyId).toBe("three-kingdoms");
    expect(imported.state.story_id).toBe("three-kingdoms");
    expect(JSON.stringify(imported.state)).not.toContain("secret-key-do-not-keep");
    expect(JSON.stringify(imported.state)).not.toContain("private.example");
  });
});
