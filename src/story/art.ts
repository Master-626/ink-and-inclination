import type { CharacterId, GameState } from "../engine/types";

/**
 * Illustrated slots. `src` is a path under `public/`, joined with the Vite base
 * at runtime. Unmapped characters stay `src: null` and render nothing.
 */
export interface ArtSlot {
  id: string;
  kind: "scene" | "portrait" | "frame";
  src: string | null;
}

function scene(id: string, file: string): ArtSlot {
  return { id: `scene-${id}`, kind: "scene", src: `art/${file}.webp` };
}

function portrait(id: string, file: string | null): ArtSlot {
  return { id: `portrait-${id}`, kind: "portrait", src: file ? `art/${file}.webp` : null };
}

export const NAMED_SCENES = {
  title: scene("title", "title_bg"),
  longbourn: scene("longbourn", "longbourn"),
  meryton_ball: scene("meryton_ball", "meryton_ball"),
  netherfield: scene("netherfield", "netherfield"),
  hunsford: scene("hunsford", "hunsford"),
  rosings: scene("rosings", "rosings"),
  pemberley: scene("pemberley", "pemberley"),
  letter: scene("letter", "letter"),
  ending: scene("ending", "ending"),
} as const;

/** Closest painted scene for each playable location. */
export const LOCATION_SCENE: Record<string, keyof typeof NAMED_SCENES> = {
  longbourn: "longbourn",
  meryton: "meryton_ball",
  meryton_assembly: "meryton_ball",
  netherfield: "netherfield",
  netherfield_ballroom: "meryton_ball",
  hunsford: "hunsford",
  rosings: "rosings",
  pemberley: "pemberley",
  lambton: "pemberley",
  brighton: "meryton_ball",
};

export const SCENE_SLOTS: Record<string, ArtSlot> = Object.fromEntries(
  Object.entries(LOCATION_SCENE).map(([location, sceneId]) => [location, NAMED_SCENES[sceneId]]),
);

export type PortraitId = CharacterId | "elizabeth";

export const PORTRAIT_SLOTS: Record<PortraitId, ArtSlot> = {
  elizabeth: portrait("elizabeth", "elizabeth"),
  darcy: portrait("darcy", "darcy"),
  jane: portrait("jane", "jane"),
  bingley: portrait("bingley", "bingley"),
  wickham: portrait("wickham", "wickham"),
  charlotte: portrait("charlotte", null),
  lydia: portrait("lydia", "lydia"),
  mr_bennet: portrait("mr_bennet", "mr_bennet"),
  mrs_bennet: portrait("mrs_bennet", "mrs_bennet"),
  collins: portrait("collins", "mr_collins"),
  georgiana: portrait("georgiana", null),
  lady_catherine: portrait("lady_catherine", "lady_catherine"),
};

export const FRAME_SLOTS: Record<"title" | "chapter" | "ornament", ArtSlot> = {
  title: { id: "frame-title", kind: "frame", src: "art/frame_ornament.webp" },
  chapter: { id: "frame-chapter", kind: "frame", src: "art/frame_ornament.webp" },
  ornament: { id: "frame-ornament", kind: "frame", src: "art/frame_ornament.webp" },
};

const PORTRAIT_NEEDLES: Record<string, string[]> = {
  elizabeth: ["elizabeth", "伊丽莎白", "伊麗莎白", "エリザベス"],
  darcy: ["darcy", "达西", "達西", "ダーシー"],
  jane: ["jane", "简", "簡", "ジェーン"],
  bingley: ["bingley", "宾利", "賓利", "ビングリー"],
  wickham: ["wickham", "韦翰", "韋翰", "ウィッカム"],
  lydia: ["lydia", "丽迪雅", "莉迪亞", "リディア"],
  mr_bennet: ["mr bennet", "mr. bennet", "班纳特先生", "班內特先生", "ベネット氏"],
  mrs_bennet: ["mrs bennet", "mrs. bennet", "班纳特太太", "班內特太太", "ベネット夫人"],
  collins: ["collins", "柯林斯", "コリンズ"],
  lady_catherine: ["lady catherine", "凯瑟琳", "凱薩琳", "キャサリン"],
};

const LETTER_CUE = /\bletter\b|\bcarta\b|手紙|书信|書信|信件|一封信/;

export function artUrl(slot: ArtSlot | null | undefined): string | null {
  if (!slot?.src) return null;
  const base = import.meta.env.BASE_URL ?? "/";
  return `${base}${slot.src.replace(/^\//, "")}`;
}

export function sceneForState(state: Pick<GameState, "ending_id" | "chapter_id" | "location_id" | "facts" | "history">): ArtSlot {
  if (state.ending_id) return NAMED_SCENES.ending;
  const last = state.history.at(-1);
  const letterChapter = state.chapter_id === "ch06" && (state.facts.darcy_explanation === "offered" || state.facts.darcy_explanation === "received");
  const letterMoment = Boolean(last && (LETTER_CUE.test(last.narration) || LETTER_CUE.test(last.player_action)));
  if (letterChapter || letterMoment) return NAMED_SCENES.letter;
  const named = LOCATION_SCENE[state.location_id] ?? "longbourn";
  return NAMED_SCENES[named];
}

export function portraitForTurn(narration: string, present: readonly string[]): ArtSlot | null {
  const lower = narration.toLowerCase();
  let best: { id: string; index: number } | null = null;
  for (const [id, needles] of Object.entries(PORTRAIT_NEEDLES)) {
    for (const needle of needles) {
      const index = lower.indexOf(needle.toLowerCase());
      if (index >= 0 && (!best || index < best.index)) best = { id, index };
    }
  }
  if (best) {
    const slot = PORTRAIT_SLOTS[best.id as PortraitId];
    if (slot?.src) return slot;
  }
  for (const id of present) {
    if (id === "elizabeth") continue;
    const slot = PORTRAIT_SLOTS[id as PortraitId];
    if (slot?.src) return slot;
  }
  return PORTRAIT_SLOTS.elizabeth.src ? PORTRAIT_SLOTS.elizabeth : null;
}
