import type { CSSProperties } from "react";
import { artUrl, FRAME_SLOTS, type ArtSlot } from "../story/art";

export function ornamentStyle(): CSSProperties {
  const url = artUrl(FRAME_SLOTS.ornament);
  if (!url) return {};
  return { borderImageSource: `url("${url}")` };
}

export function ArtSlotView(props: {
  slot: ArtSlot | null;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  const url = artUrl(props.slot);
  if (!url || !props.slot) return null;
  return (
    <figure className={props.className ?? "art-slot"} data-art-slot={props.slot.id}>
      <img src={url} alt={props.alt} loading={props.loading ?? "lazy"} decoding="async" />
    </figure>
  );
}
