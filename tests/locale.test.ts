import { describe, expect, it } from "vitest";
import { UI_MESSAGES } from "../src/i18n";
import { detectLocale, LOCALES, normalizeLocale } from "../src/locale";
import { CHAPTERS, LOCATIONS, PROLOGUE } from "../src/story/chapters";
import { ACTOR_NAMES } from "../src/story/characters";
import { OPENING_SUGGESTIONS } from "../src/story/demo";
import { ENDING_SUMMARIES, ENDING_TITLES } from "../src/engine/endings";
import { ENDING_IDS } from "../src/engine/types";
import { FRAME_SLOTS, LOCATION_SCENE, NAMED_SCENES, PORTRAIT_SLOTS, SCENE_SLOTS, portraitForTurn, sceneForState } from "../src/story/art";
import { createGame } from "../src/engine/initial";
import { demoResponse } from "../src/story/demo";
import { applyTurn } from "../src/engine/reducer";

const keys = Object.keys(UI_MESSAGES.en);

describe("locale completeness", () => {
  it("gives every interface string to every locale", () => {
    for (const locale of LOCALES) {
      const messages = UI_MESSAGES[locale];
      expect(Object.keys(messages).sort()).toEqual([...keys].sort());
      for (const key of keys) {
        expect(messages[key as keyof typeof messages].trim().length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("translates chapters, places, the opening, suggestions, names, and endings", () => {
    for (const locale of LOCALES) {
      expect(PROLOGUE[locale].length).toBeGreaterThan(40);
      expect(OPENING_SUGGESTIONS[locale]).toHaveLength(3);
      for (const chapter of CHAPTERS) {
        expect(chapter.title[locale].length).toBeGreaterThan(0);
        expect(chapter.concern[locale].length).toBeGreaterThan(0);
        expect(chapter.bridge[locale].length).toBeGreaterThan(0);
      }
      for (const place of Object.values(LOCATIONS)) expect(place[locale].length).toBeGreaterThan(0);
      for (const names of Object.values(ACTOR_NAMES)) expect(names[locale].length).toBeGreaterThan(0);
      for (const id of ENDING_IDS) {
        expect(ENDING_TITLES[id][locale].length).toBeGreaterThan(0);
        expect(ENDING_SUMMARIES[id][locale].length).toBeGreaterThan(0);
      }
    }
  });

  it("detects the browser language and keeps legacy Chinese tags", () => {
    expect(detectLocale("ja-JP")).toBe("ja");
    expect(detectLocale("es-MX")).toBe("es");
    expect(detectLocale("zh-TW")).toBe("zh-Hant");
    expect(detectLocale("zh-HK")).toBe("zh-Hant");
    expect(detectLocale("zh-Hant")).toBe("zh-Hant");
    expect(detectLocale("zh-CN")).toBe("zh-Hans");
    expect(detectLocale("zh")).toBe("zh-Hans");
    expect(detectLocale("fr-FR")).toBe("en");
    expect(detectLocale(undefined)).toBe("en");
    expect(normalizeLocale("zh-CN")).toBe("zh-Hans");
  });

  it("plays the scripted opening in Japanese", () => {
    const state = createGame("ja", "preview");
    expect(state.threads[0].text).toContain("メリトン");
    const result = applyTurn(state, demoResponse(state, "ジェーンに今夜のことを尋ねる"), "ジェーンに今夜のことを尋ねる");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.state.history[0].narration).toMatch(/ジェーン|エリザベス|ビングリー/);
  });

  it("maps painted scenes and leaves unpainted characters without a portrait", () => {
    for (const id of Object.keys(LOCATIONS)) {
      expect(SCENE_SLOTS[id].kind).toBe("scene");
      expect(SCENE_SLOTS[id].src).toMatch(/\.webp$/);
    }
    expect(SCENE_SLOTS.meryton_assembly.src).toBe(NAMED_SCENES.meryton_ball.src);
    expect(SCENE_SLOTS.lambton.src).toBe(NAMED_SCENES.pemberley.src);
    expect(PORTRAIT_SLOTS.darcy.src).toMatch(/darcy\.webp/);
    expect(PORTRAIT_SLOTS.collins.src).toMatch(/mr_collins\.webp/);
    expect(PORTRAIT_SLOTS.charlotte.src).toBeNull();
    expect(PORTRAIT_SLOTS.georgiana.src).toBeNull();
    expect(FRAME_SLOTS.ornament.src).toMatch(/frame_ornament\.webp/);
    const home = createGame("en", "live");
    expect(sceneForState(home).id).toBe("scene-longbourn");
    const letter = createGame("en", "live");
    letter.chapter_id = "ch06";
    letter.facts.darcy_explanation = "received";
    expect(sceneForState(letter).id).toBe("scene-letter");
    expect(portraitForTurn("Mr Darcy stood by the wall.", ["elizabeth", "darcy"])?.id).toBe("portrait-darcy");
    expect(portraitForTurn("The room was quiet.", ["elizabeth", "charlotte"])?.id).toBe("portrait-elizabeth");
    expect(LOCATION_SCENE.netherfield).toBe("netherfield");
  });
});
