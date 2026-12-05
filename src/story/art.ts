import { CHARACTER_IDS, type CharacterId } from "../engine/types";

/**
 * Slots for a later illustrated pack. Set `src` to a path under `public/`
 * (for example `art/scenes/longbourn.webp`) and the reader will show it.
 * Leave `src` null and the layout stays text-only.
 */
export interface ArtSlot {
  id: string;
  kind: "scene" | "portrait" | "frame";
  src: string | null;
}

function scene(locationId: string): ArtSlot {
  return { id: `scene-${locationId}`, kind: "scene", src: null };
}

function portrait(id: string): ArtSlot {
  return { id: `portrait-${id}`, kind: "portrait", src: null };
}

export const SCENE_SLOTS: Record<string, ArtSlot> = {
  longbourn: scene("longbourn"),
  meryton: scene("meryton"),
  meryton_assembly: scene("meryton_assembly"),
  netherfield: scene("netherfield"),
  netherfield_ballroom: scene("netherfield_ballroom"),
  hunsford: scene("hunsford"),
  rosings: scene("rosings"),
  pemberley: scene("pemberley"),
  lambton: scene("lambton"),
  brighton: scene("brighton"),
};

export const PORTRAIT_SLOTS: Record<CharacterId, ArtSlot> = Object.fromEntries(
  CHARACTER_IDS.map((id) => [id, portrait(id)]),
) as Record<CharacterId, ArtSlot>;

export const FRAME_SLOTS: Record<"title" | "chapter" | "ornament", ArtSlot> = {
  title: { id: "frame-title", kind: "frame", src: null },
  chapter: { id: "frame-chapter", kind: "frame", src: null },
  ornament: { id: "frame-ornament", kind: "frame", src: null },
};

export function artUrl(slot: ArtSlot): string | null {
  if (!slot.src) return null;
  const base = import.meta.env.BASE_URL ?? "/";
  return `${base}${slot.src.replace(/^\//, "")}`;
}
