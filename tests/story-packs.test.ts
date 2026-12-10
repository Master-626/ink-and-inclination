import { describe, expect, it } from "vitest";
import { LOCALES } from "../src/locale";
import { BUILTIN_STORY_PACKS, DEFAULT_STORY_ID, orderedBuiltinPacks } from "../src/stories";

describe("built-in story packs", () => {
  it("keeps Pride and Prejudice as the default and puts Three Kingdoms first for Chinese UI locales", () => {
    expect(DEFAULT_STORY_ID).toBe("pride-and-prejudice");
    expect(orderedBuiltinPacks("en").map((p) => p.id)).toEqual([
      "pride-and-prejudice",
      "three-kingdoms",
      "alice-wonderland",
      "sherlock-holmes",
    ]);
    expect(orderedBuiltinPacks("ja").map((p) => p.id)).toEqual([
      "pride-and-prejudice",
      "three-kingdoms",
      "alice-wonderland",
      "sherlock-holmes",
    ]);
    expect(orderedBuiltinPacks("es").map((p) => p.id)).toEqual([
      "pride-and-prejudice",
      "three-kingdoms",
      "alice-wonderland",
      "sherlock-holmes",
    ]);
    expect(orderedBuiltinPacks("zh-Hans").map((p) => p.id)).toEqual([
      "three-kingdoms",
      "pride-and-prejudice",
      "alice-wonderland",
      "sherlock-holmes",
    ]);
    expect(orderedBuiltinPacks("zh-Hant").map((p) => p.id)).toEqual([
      "three-kingdoms",
      "pride-and-prejudice",
      "alice-wonderland",
      "sherlock-holmes",
    ]);
  });

  it("populates all five locales with non-empty strings for every built-in pack", () => {
    expect(BUILTIN_STORY_PACKS.length).toBe(4);
    for (const pack of BUILTIN_STORY_PACKS) {
      expect(pack.id.trim().length).toBeGreaterThan(0);
      expect(pack.author.trim().length).toBeGreaterThan(0);
      expect(pack.year.trim().length).toBeGreaterThan(0);
      expect(pack.guidance.trim().length).toBeGreaterThan(20);
      if (pack.id !== DEFAULT_STORY_ID) {
        expect(pack.characters.length).toBeGreaterThanOrEqual(5);
        expect((pack.beats ?? []).length).toBeGreaterThanOrEqual(4);
      }
      for (const locale of LOCALES) {
        expect(pack.title[locale].trim().length, `${pack.id}.title.${locale}`).toBeGreaterThan(0);
        expect(pack.originNote[locale].trim().length, `${pack.id}.originNote.${locale}`).toBeGreaterThan(0);
        expect(pack.playerRole.name[locale].trim().length, `${pack.id}.roleName.${locale}`).toBeGreaterThan(0);
        expect(pack.playerRole.summary[locale].trim().length, `${pack.id}.roleSummary.${locale}`).toBeGreaterThan(0);
        expect(pack.setting[locale].trim().length, `${pack.id}.setting.${locale}`).toBeGreaterThan(0);
        expect(pack.opening[locale].trim().length, `${pack.id}.opening.${locale}`).toBeGreaterThan(40);
        expect(pack.suggestedActions[locale].length, `${pack.id}.actions.${locale}`).toBeGreaterThanOrEqual(3);
        for (const action of pack.suggestedActions[locale]) {
          expect(action.trim().length).toBeGreaterThan(0);
        }
        for (const char of pack.characters) {
          expect(char.name[locale].trim().length, `${pack.id}.char.${char.id}.name.${locale}`).toBeGreaterThan(0);
          expect(char.role[locale].trim().length, `${pack.id}.char.${char.id}.role.${locale}`).toBeGreaterThan(0);
          expect(char.voice[locale].trim().length, `${pack.id}.char.${char.id}.voice.${locale}`).toBeGreaterThan(0);
          expect(char.rapport).toBeGreaterThanOrEqual(0);
          expect(char.rapport).toBeLessThanOrEqual(100);
          expect(char.trust).toBeGreaterThanOrEqual(0);
          expect(char.trust).toBeLessThanOrEqual(100);
        }
        for (const beat of pack.beats ?? []) {
          expect(beat.title[locale].trim().length, `${pack.id}.beat.${beat.id}.title.${locale}`).toBeGreaterThan(0);
          expect(beat.summary[locale].trim().length, `${pack.id}.beat.${beat.id}.summary.${locale}`).toBeGreaterThan(0);
        }
      }
    }
  });
});
