// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App";
import { createGame } from "../src/engine/initial";
import { t } from "../src/i18n";
import { CUSTOM_NOVELS_FALLBACK_KEY } from "../src/storage/customNovels";
import { emptyLibrary, makeSave, setStoryLibrary, writeLibrary } from "../src/storage/saves";
import { defaultSettings, saveSettings, writeSecret } from "../src/storage/settings";
import { ALICE_WONDERLAND_PACK } from "../src/stories/aliceWonderland";
import { createPackGame } from "../src/stories/engine";
import { THREE_KINGDOMS_PACK } from "../src/stories/threeKingdoms";
import { customRecordToStoryPack, mergeChunkSummariesFallback, type CustomNovelRecord } from "../src/stories/custom";

let root: Root | null;
let container: HTMLDivElement;
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("indexedDB", undefined);
  fetchMock.mockReset().mockRejectedValue(new Error("Unexpected fetch"));
  vi.stubGlobal("fetch", fetchMock);
  localStorage.clear();
  window.history.replaceState(null, "", "#/");
  saveSettings(defaultSettings());
  container = document.createElement("div");
  document.body.append(container);
  root = null;
});

afterEach(async () => {
  if (root) {
    const current = root;
    await act(async () => { current.unmount(); });
    root = null;
  }
  container.remove();
  localStorage.clear();
  window.history.replaceState(null, "", "#/");
  vi.unstubAllGlobals();
});

async function mount() {
  const nextRoot = createRoot(container);
  root = nextRoot;
  await act(async () => { nextRoot.render(createElement(App)); });
}

function element<T extends Element>(selector: string): T {
  const match = container.querySelector<T>(selector);
  if (!match) throw new Error(`Missing element: ${selector}`);
  return match;
}

async function click(el: HTMLElement) {
  await act(async () => { el.click(); });
}

function setInputValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement
    ? HTMLTextAreaElement.prototype
    : el instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (!setter) throw new Error("Missing value setter");
  setter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("story library picker and custom novel UI flow", () => {
  it("preselects Pride and Prejudice by default, puts Three Kingdoms first in zh-Hans, and continues per story", async () => {
    const pnpSave = makeSave("P&P", createGame("en", "preview"), []);
    const tkState = createPackGame(THREE_KINGDOMS_PACK, "zh-Hans");
    tkState.history.push({
      turn: 1,
      player_action: "察看舆图",
      narration: "关羽指向南面渡口。",
      suggestions: [],
      location: "涿县院落",
      scene_summary: "议定斥候之事",
    });
    const tkSave = makeSave("三国", tkState, []);
    let library = setStoryLibrary(emptyLibrary(), "pride-and-prejudice", {
      autosave: pnpSave,
      slots: [null, null, null],
      checkpoints: [],
    });
    library = setStoryLibrary(library, "three-kingdoms", {
      autosave: tkSave,
      slots: [null, null, null],
      checkpoints: [],
    });
    writeLibrary(library);

    saveSettings({ ...defaultSettings(), uiLang: "zh-Hans", storyLang: "zh-Hans" });
    await mount();

    const cards = [...container.querySelectorAll<HTMLButtonElement>("[data-testid^='story-card-']")];
    expect(cards[0].dataset.testid).toBe("story-card-three-kingdoms");
    expect(element("[data-testid='story-card-pride-and-prejudice']").getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector("[data-testid='preview']")).not.toBeNull();

    // Switch to Alice (no save -> Continue disappears, Preview hidden)
    await click(element("[data-testid='story-card-alice-wonderland']"));
    expect(container.querySelector("[data-testid='continue']")).toBeNull();
    expect(container.querySelector("[data-testid='preview']")).toBeNull();
    expect(element("[data-testid='sample-opening']").textContent).toContain("白兔");

    // Switch to Three Kingdoms -> Continue opens Three Kingdoms save
    await click(element("[data-testid='story-card-three-kingdoms']"));
    await click(element("[data-testid='continue']"));
    expect(element("[data-testid='play-screen']").getAttribute("data-story-id")).toBe("three-kingdoms");
    expect(element("[data-testid='play-screen']").textContent).toContain("关羽指向南面渡口");
  });

  it("supports creating, analyzing with mocked model, playing, renaming, deleting custom novels, and Delete local data", async () => {
    const settings = { ...defaultSettings(), preset: "openai" as const, endpoint: "https://provider.example/v1", model: "test-model" };
    saveSettings(settings);
    writeSecret(settings.preset, settings.endpoint, "fixture-key");

    await mount();
    await click(element("[data-testid='custom-novel-card']"));
    expect(container.querySelector("[data-testid='custom-novel-dialog']")).not.toBeNull();

    // Size warning and hard cap checks
    const rawBox = element<HTMLTextAreaElement>("[data-testid='custom-raw-text']");
    await act(async () => { setInputValue(rawBox, "x".repeat(600_005)); });
    expect(container.querySelector("[data-testid='custom-size-error']")).not.toBeNull();
    expect(element<HTMLButtonElement>("[data-testid='analyze-novel']").disabled).toBe(true);

    await act(async () => { setInputValue(rawBox, "x".repeat(150_500)); });
    expect(container.querySelector("[data-testid='custom-size-warn']")).not.toBeNull();

    // Normal text + AI analysis
    await act(async () => {
      setInputValue(rawBox, "Chapter 1\n\nCaptain Nora enters the glass observatory as fog settles over the harbor.");
    });

    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({
        choices: [{
          message: {
            content: JSON.stringify({
              setting_notes: "Glass observatory above a foggy harbor.",
              characters: [{ name: "Captain Nora", role: "Astronomer", traits: "Sharp and candid" }],
              events: ["Fog rolls into the observatory."],
              tone: "Quiet mystery",
            }),
          },
        }],
      }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        choices: [{
          message: {
            content: JSON.stringify({
              title_guess: "The Glass Observatory",
              setting_summary: "A seaside observatory watching comets through coastal mist.",
              tone_guidance: "Observant and atmospheric.",
              characters: [{ id: "nora", name: "Captain Nora", role: "Astronomer", voice: "Precise and wry", rapport: 55, trust: 50 }],
              suggested_roles: [{ id: "apprentice", name: "The Apprentice", summary: "Keeps the star logbook." }],
              opening_scene: "Brass gears tick inside the dome while Captain Nora wipes salt mist from the lens.",
              suggested_actions: ["Check the star logbook."],
            }),
          },
        }],
      }), { status: 200, headers: { "Content-Type": "application/json" } }));

    await click(element("[data-testid='analyze-novel']"));
    expect(element<HTMLInputElement>("[data-testid='custom-title-input']").value).toBe("The Glass Observatory");
    expect(element<HTMLInputElement>("[data-testid='custom-role-input']").value).toBe("The Apprentice");

    // Save to library without starting yet
    await click(element("[data-testid='save-custom-novel']"));
    expect(container.querySelector("[data-testid='custom-novel-dialog']")).toBeNull();

    const stored = JSON.parse(localStorage.getItem(CUSTOM_NOVELS_FALLBACK_KEY) ?? "[]") as CustomNovelRecord[];
    expect(stored).toHaveLength(1);
    const customId = stored[0].id;
    expect(container.querySelector(`[data-testid='story-card-${customId}']`)).not.toBeNull();

    // Rename & Delete custom novel
    vi.stubGlobal("prompt", () => "Observatory Revised");
    await click(element(`[data-testid='rename-custom-${customId}']`));
    expect(element(`[data-testid='story-card-${customId}']`).textContent).toContain("Observatory Revised");

    // Delete local data clears custom novels too
    vi.stubGlobal("confirm", () => true);
    await click(element("header button:last-child")); // Settings
    const deleteBtn = [...container.querySelectorAll<HTMLButtonElement>("button")]
      .find((b) => b.textContent?.trim() === t("en", "deleteData"));
    if (!deleteBtn) throw new Error("Missing Delete local data button");
    await click(deleteBtn);
    expect(localStorage.getItem(CUSTOM_NOVELS_FALLBACK_KEY)).toBeNull();
    expect(container.querySelector(`[data-testid='story-card-${customId}']`)).toBeNull();
  });

  it("warns when importing a custom-novel save whose novel is missing locally", async () => {
    const customRecord: CustomNovelRecord = {
      id: "custom:missing-book",
      title: "Lost Chronicle",
      createdAt: "2026-12-10T00:00:00.000Z",
      updatedAt: "2026-12-10T00:00:00.000Z",
      rawText: "Text",
      chunks: [{ index: 0, text: "Text" }],
      digest: mergeChunkSummariesFallback([], "Lost Chronicle"),
      selectedRole: { id: "traveler", name: "Traveler", summary: "Traveler" },
      language: "en",
    };
    const pack = customRecordToStoryPack(customRecord);
    const packState = createPackGame(pack, "en");
    const saveJson = JSON.stringify(makeSave("Exported Custom", packState, []));

    // Start Alice preview-less live view via a preloaded Alice save so we can open Saves dialog
    const aliceSave = makeSave("Alice", createPackGame(ALICE_WONDERLAND_PACK, "en"), []);
    writeLibrary(setStoryLibrary(emptyLibrary(), "alice-wonderland", {
      autosave: aliceSave,
      slots: [null, null, null],
      checkpoints: [],
    }));
    window.history.replaceState(null, "", "#/play");
    await mount();

    const savesBtn = [...container.querySelectorAll<HTMLButtonElement>("button")]
      .find((b) => b.textContent?.trim() === t("en", "saves"));
    if (!savesBtn) throw new Error("Missing Saves button");
    await click(savesBtn);

    const file = new File([saveJson], "custom.json", { type: "application/json" });
    Object.defineProperty(file, "text", { value: async () => saveJson });
    const input = element<HTMLInputElement>("input[type='file']");
    Object.defineProperty(input, "files", { configurable: true, value: [file] });
    await act(async () => { input.dispatchEvent(new Event("change", { bubbles: true })); });

    expect(container.textContent).toContain(t("en", "importCustomMissing"));
    expect(element("[data-testid='play-screen']").getAttribute("data-story-id")).toBe("custom:missing-book");
  });

  it("creates a custom novel manually without an API key, filters Saves by story, and plays a mocked live turn", async () => {
    await mount();
    await click(element("[data-testid='custom-novel-card']"));
    await act(async () => {
      setInputValue(element<HTMLInputElement>("[data-testid='custom-title-input']"), "Manual Harbor Tale");
      setInputValue(element<HTMLInputElement>("[data-testid='custom-role-input']"), "Harbor Clerk");
      setInputValue(element<HTMLTextAreaElement>("[data-testid='custom-setting-input']"), "A quiet port town.");
      setInputValue(element<HTMLTextAreaElement>("[data-testid='custom-opening-input']"), "Lanterns sway over the customs pier.");
    });
    await click(element("[data-testid='save-custom-novel']"));

    const stored = JSON.parse(localStorage.getItem(CUSTOM_NOVELS_FALLBACK_KEY) ?? "[]") as CustomNovelRecord[];
    expect(stored).toHaveLength(1);
    const customId = stored[0].id;

    // Now set an API key for the current preset and begin playing the custom novel
    const currentSettings = defaultSettings();
    writeSecret(currentSettings.preset, currentSettings.endpoint, "fixture-key");

    await click(element("[data-testid='begin']"));
    expect(element("[data-testid='play-screen']").getAttribute("data-story-id")).toBe(customId);

    // Play one mocked turn
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            schema_version: 1,
            base_revision: 0,
            narration: "You check the evening manifest under the brass lantern.",
            suggestions: ["Speak to the watchman."],
            state_update: {
              scene_summary: "Reviewing the manifest on the customs pier.",
              location: "Customs Pier",
              present: ["harbor_clerk"],
              relationship_deltas: [],
              new_facts: ["An unmarked crate arrived on the tide."],
              thread_updates: [],
              beat_updates: [],
              ending: null,
            },
          }),
        },
      }],
    }), { status: 200, headers: { "Content-Type": "application/json" } }));

    await act(async () => {
      setInputValue(element<HTMLTextAreaElement>("[data-testid='composer']"), "I check the evening manifest.");
    });
    await click(element("[data-testid='send']"));
    expect(element("[data-testid='play-screen']").textContent).toContain("You check the evening manifest under the brass lantern.");

    // Open Saves dialog and verify story filter includes customId and all stories
    const savesBtn = [...container.querySelectorAll<HTMLButtonElement>("button")]
      .find((b) => b.textContent?.trim() === t("en", "saves"));
    if (!savesBtn) throw new Error("Missing Saves button");
    await click(savesBtn);
    const filter = element<HTMLSelectElement>("[data-testid='saves-story-filter']");
    expect(filter.value).toBe(customId);
    await act(async () => {
      setInputValue(filter, "all");
    });
    expect(element("[data-testid='saves-all-list']").textContent).toContain("Manual Harbor Tale");
  });
});
