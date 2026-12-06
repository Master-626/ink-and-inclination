// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App";
import { createGame } from "../src/engine/initial";
import { t } from "../src/i18n";
import { demoResponse } from "../src/story/demo";
import { emptyLibrary, LIBRARY_KEY, loadLibrary, makeSave, writeLibrary } from "../src/storage/saves";
import { defaultSettings, saveSettings, writeSecret } from "../src/storage/settings";
import { applyOk, arriveAt, choice } from "./helpers";

let root: Root | null;
let container: HTMLDivElement;
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  fetchMock.mockReset().mockRejectedValue(new Error("Unexpected provider request"));
  vi.stubGlobal("fetch", fetchMock);
  localStorage.clear();
  window.history.replaceState(null, "", "#/");
  saveSettings(defaultSettings());
  container = document.createElement("div");
  document.body.append(container);
  root = null;
});

afterEach(async () => {
  await unmount();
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

async function unmount() {
  const current = root;
  if (!current) return;
  await act(async () => { current.unmount(); });
  root = null;
}

function element<T extends Element>(selector: string): T {
  const match = container.querySelector<T>(selector);
  if (!match) throw new Error(`Missing element: ${selector}`);
  return match;
}

function buttonNamed(name: string, scope: ParentNode = container): HTMLButtonElement {
  const match = [...scope.querySelectorAll<HTMLButtonElement>("button")].find((button) => button.textContent?.trim() === name);
  if (!match) throw new Error(`Missing button: ${name}`);
  return match;
}

async function click(button: HTMLButtonElement) {
  await act(async () => { button.click(); });
}

async function loadFirstSlot() {
  await click(buttonNamed(t("en", "saves")));
  const slot = [...container.querySelectorAll("[role='dialog'] section")]
    .find((section) => section.querySelector("h3")?.textContent === `${t("en", "slot")} 1`);
  if (!slot) throw new Error("Missing first save slot");
  await click(buttonNamed(t("en", "load"), slot));
}

describe("saved stories through the application", () => {
  it.each(["preview", "live"] as const)("continues a %s save in its original language without a key or request", async (mode) => {
    const state = applyOk(createGame("ja", mode), { narration: "The saved invitation remains unanswered." });
    writeLibrary({ ...emptyLibrary(), autosave: makeSave("Saved invitation", state, []) });

    await mount();
    await click(element<HTMLButtonElement>("[data-testid='continue']"));

    expect(window.location.hash).toBe(mode === "preview" ? "#/preview" : "#/play");
    expect(element("[data-testid='play-screen']").textContent).toContain("The saved invitation remains unanswered.");
    expect(element("[data-testid='play-story-lang']").textContent).toBe("日本語");
    expect(element("[data-testid='play-ui-lang']").textContent).toBe("English");
    expect(container.querySelector("[role='dialog']")).toBeNull();
    expect(loadLibrary().autosave?.state.history).toEqual(state.history);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("continues a completed story at its ending", async () => {
    const state = applyOk(arriveAt("ch10"), {
      action: "I will remain unmarried and keep a household of my own",
      ending: "own_course",
      narration: "You choose a life with no husband in it, and the choice is complete.",
      events: [choice("new:1", "Elizabeth remained unmarried.", "I will remain unmarried")],
    });
    writeLibrary({ ...emptyLibrary(), autosave: makeSave("Completed story", state, []) });

    await mount();
    await click(element<HTMLButtonElement>("[data-testid='continue']"));

    expect(window.location.hash).toBe("#/ending");
    expect(element("[data-testid='ending-screen']").textContent).toContain("A Life of Her Own Choosing");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("repairs an ending URL when the restored autosave is still a preview", async () => {
    writeLibrary({ ...emptyLibrary(), autosave: makeSave("Unfinished", createGame("en", "preview"), []) });
    window.history.replaceState(null, "", "#/ending");

    await mount();

    expect(window.location.hash).toBe("#/preview");
    expect(container.querySelector("[data-testid='play-screen']")).not.toBeNull();
    expect(container.querySelector("[data-testid='ending-screen']")).toBeNull();
  });

  it("persists a loaded manual slot immediately and restores it after remount", async () => {
    const initial = createGame("es", "live");
    const state = applyOk(initial, { narration: "This is the manually saved conversation." });
    const slot = makeSave("Conversation", state, [initial]);
    const checkpoint = makeSave("Opening", initial, []);
    writeLibrary({
      ...emptyLibrary(),
      autosave: makeSave("Earlier preview", createGame("en", "preview"), []),
      slots: [slot, null, null],
      checkpoints: [checkpoint],
    });
    window.history.replaceState(null, "", "#/preview");
    await mount();

    await loadFirstSlot();

    const loaded = loadLibrary();
    expect(loaded.autosave?.state.history).toEqual(state.history);
    expect(loaded.autosave?.undo).toEqual([initial]);
    expect(loaded.slots).toEqual([slot, null, null]);
    expect(loaded.checkpoints).toEqual([checkpoint]);
    expect(container.querySelector("[role='dialog']")).toBeNull();
    await unmount();
    await mount();

    expect(window.location.hash).toBe("#/play");
    expect(element("[data-testid='play-screen']").textContent).toContain("This is the manually saved conversation.");
    expect(element("[data-testid='play-story-lang']").textContent).toBe("Español");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("imports a file through Saves and retains the imported progress after remount", async () => {
    writeLibrary({ ...emptyLibrary(), autosave: makeSave("Preview", createGame("en", "preview"), []) });
    window.history.replaceState(null, "", "#/preview");
    await mount();
    await click(buttonNamed(t("en", "saves")));
    const state = applyOk(createGame("es", "live"), { narration: "The imported conversation is ready to resume." });
    const json = JSON.stringify(makeSave("Imported story", state, []));
    const file = new File([json], "story.json", { type: "application/json" });
    // jsdom does not implement Blob.text(); provide only this browser boundary.
    Object.defineProperty(file, "text", { value: async () => json });
    const input = element<HTMLInputElement>("input[type='file']");
    Object.defineProperty(input, "files", { configurable: true, value: [file] });

    await act(async () => { input.dispatchEvent(new Event("change", { bubbles: true })); });

    expect(loadLibrary().autosave?.state.history).toEqual(state.history);
    expect(container.querySelector("[role='dialog']")).toBeNull();
    await unmount();
    await mount();
    expect(element("[data-testid='play-screen']").textContent).toContain("The imported conversation is ready to resume.");
    expect(window.location.hash).toBe("#/play");
  });

  it("opens the title safely when the local library contains a corrupt autosave", async () => {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify({ version: 1, autosave: { state: {} }, slots: [] }));

    await mount();

    expect(container.querySelector("[data-testid='title-screen']")).not.toBeNull();
    expect(container.querySelector("[data-testid='continue']")).toBeNull();
    await click(element<HTMLButtonElement>("[data-testid='preview']"));
    expect(container.querySelector("[data-testid='play-screen']")).not.toBeNull();
  });

  it("aborts an outstanding request on save load and ignores a response arriving afterward", async () => {
    const settings = { ...defaultSettings(), preset: "openai" as const, endpoint: "https://provider.example/v1", model: "fixture-model" };
    saveSettings(settings);
    writeSecret(settings.preset, settings.endpoint, "fixture-key");
    const state = createGame("en", "live");
    const saved = makeSave("Before the request", state, []);
    writeLibrary({ ...emptyLibrary(), autosave: saved, slots: [saved, null, null] });
    window.history.replaceState(null, "", "#/play");
    let resolveResponse!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => { resolveResponse = resolve; });
    // Deliberately ignore abort in the mock to simulate a reply already on its way.
    fetchMock.mockReturnValueOnce(pending);
    await mount();
    // Capture the mounted branch so the slot and pending request start at the same snapshot.
    await click(buttonNamed(t("en", "saves")));
    await click(buttonNamed(t("en", "saveHere")));
    await click(buttonNamed(t("en", "close")));
    const action = "I ask Jane about tonight";
    const textarea = element<HTMLTextAreaElement>("[data-testid='composer']");
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
    if (!setValue) throw new Error("Missing textarea value setter");
    await act(async () => {
      setValue.call(textarea, action);
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await click(element<HTMLButtonElement>("[data-testid='send']"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const signal = fetchMock.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);

    await loadFirstSlot();

    expect(signal?.aborted).toBe(true);
    const restored = loadLibrary().autosave;
    expect(restored?.state.turn).toBe(0);
    const reply = JSON.stringify(demoResponse(state, action));
    await act(async () => {
      resolveResponse(new Response(JSON.stringify({ choices: [{ message: { content: reply } }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }));
      await pending;
    });

    expect(loadLibrary().autosave).toEqual(restored);
    expect(container.querySelectorAll("[data-testid='turn']")).toHaveLength(0);
    expect(container.querySelector("[data-testid='send']")).not.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
