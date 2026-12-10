import type { Locale } from "../locale";
import { ALICE_WONDERLAND_PACK } from "./aliceWonderland";
import { PRIDE_AND_PREJUDICE_PACK } from "./prideAndPrejudice";
import { SHERLOCK_HOLMES_PACK } from "./sherlockHolmes";
import { THREE_KINGDOMS_PACK } from "./threeKingdoms";
import { DEFAULT_STORY_ID, type StoryPack } from "./types";

export const BUILTIN_STORY_PACKS: readonly StoryPack[] = [
  PRIDE_AND_PREJUDICE_PACK,
  THREE_KINGDOMS_PACK,
  ALICE_WONDERLAND_PACK,
  SHERLOCK_HOLMES_PACK,
];

const BUILTIN_BY_ID: Record<string, StoryPack> = Object.fromEntries(
  BUILTIN_STORY_PACKS.map((pack) => [pack.id, pack]),
);

export function isBuiltinStoryId(storyId: string): boolean {
  return Object.hasOwn(BUILTIN_BY_ID, storyId);
}

export function getBuiltinPack(storyId: string): StoryPack | null {
  return BUILTIN_BY_ID[storyId] ?? null;
}

/**
 * Built-in picker order:
 * - zh-Hans / zh-Hant: Three Kingdoms first, then Pride and Prejudice, Alice, Sherlock Holmes.
 * - Other locales: Pride and Prejudice first, then Three Kingdoms, Alice, Sherlock Holmes.
 */
export function orderedBuiltinPacks(uiLang: Locale): StoryPack[] {
  if (uiLang === "zh-Hans" || uiLang === "zh-Hant") {
    return [
      THREE_KINGDOMS_PACK,
      PRIDE_AND_PREJUDICE_PACK,
      ALICE_WONDERLAND_PACK,
      SHERLOCK_HOLMES_PACK,
    ];
  }
  return [
    PRIDE_AND_PREJUDICE_PACK,
    THREE_KINGDOMS_PACK,
    ALICE_WONDERLAND_PACK,
    SHERLOCK_HOLMES_PACK,
  ];
}

export function resolveStoryPack(storyId: string, customPacks: readonly StoryPack[] = []): StoryPack | null {
  if (Object.hasOwn(BUILTIN_BY_ID, storyId)) return BUILTIN_BY_ID[storyId];
  return customPacks.find((pack) => pack.id === storyId) ?? null;
}

export function isDefaultStory(storyId: string): boolean {
  return storyId === DEFAULT_STORY_ID;
}

export * from "./types";
