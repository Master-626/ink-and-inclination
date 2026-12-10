import { useRef } from "react";
import { downloadCanvas, paintEndingCard } from "../export/card";
import { t } from "../i18n";
import { pick } from "../locale";
import type { UiSettings } from "../storage/settings";
import type { PackGameState, StoryPack } from "../stories/types";
import { ornamentStyle } from "./ArtSlot";

export function PackEndingView(props: {
  pack: StoryPack;
  state: PackGameState;
  settings: UiSettings;
  onAgain: () => void;
  onBack: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lang = props.settings.uiLang;
  const ending = props.state.ending;
  if (!ending) return null;
  const story = props.state.story_language;
  const packTitle = pick(props.pack.title, story);
  const factLines = props.state.facts.slice(-5).map((fact) => fact.text);

  return (
    <main
      className="ending-main"
      data-testid="ending-screen"
      style={{ ["--scene-art" as string]: "none" }}
    >
      <article className="frame ornament ending-card" style={ornamentStyle()}>
        <p className="eyebrow">{t(lang, "endingEyebrow")} · {packTitle}</p>
        <h1 className="en-title">{ending.title}</h1>
        <p className="prose">{ending.summary}</p>
        {factLines.length > 0 ? (
          <>
            <h2>{t(lang, "endingEvidence")}</h2>
            <ul>{factLines.map((line) => <li key={line}>{line}</li>)}</ul>
          </>
        ) : null}
        <div className="row-actions">
          <button
            type="button"
            className="primary"
            onClick={() => {
              const node = canvas.current;
              if (!node) return;
              paintEndingCard(node, { ending: ending.title, lines: factLines.length ? factLines : [ending.summary] });
              downloadCanvas(node, `ink-and-inclination-${props.state.story_id}-ending.png`);
            }}
          >
            {t(lang, "downloadCard")}
          </button>
          <button type="button" className="secondary" onClick={props.onBack}>{t(lang, "backToStory")}</button>
          <button type="button" className="ghost" onClick={props.onAgain}>{t(lang, "playAgain")}</button>
        </div>
        <canvas ref={canvas} hidden />
      </article>
    </main>
  );
}
