import { artUrl, type ArtSlot } from "../story/art";

export function ArtSlotView(props: { slot: ArtSlot; alt: string; className?: string }) {
  const url = artUrl(props.slot);
  if (!url) return null;
  return (
    <figure className={props.className ?? "art-slot"} data-art-slot={props.slot.id}>
      <img src={url} alt={props.alt} />
    </figure>
  );
}
