import { useRef } from "react";
import { downloadCanvas, paintEndingCard } from "../export/card";
import { ENDING_SUMMARIES, ENDING_TITLES, evidenceLines, familyOutcomes } from "../engine/endings";
import { pick } from "../locale";
import { artUrl, NAMED_SCENES } from "../story/art";
import { ornamentStyle } from "./ArtSlot";
import { t } from "../i18n";
import type { UiSettings } from "../storage/settings";
import type { GameState } from "../engine/types";

export function EndingView(props: {
  state: GameState;
  settings: UiSettings;
  onAgain: () => void;
  onBack: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lang = props.settings.uiLang;
  const ending = props.state.ending_id;
  if (!ending) return null;
  const story = props.state.story_language;
  const title = pick(ENDING_TITLES[ending], story);
  const summary = pick(ENDING_SUMMARIES[ending], story);
  const lines = evidenceLines(props.state, story);
  const family = familyOutcomes(props.state, story);

  return (
    <main
      className="ending-main"
      data-testid="ending-screen"
      style={{ ["--scene-art" as string]: `url("${artUrl(NAMED_SCENES.ending)}")` }}
    >
      <article className="frame ornament ending-card" style={ornamentStyle()}>
      <p className="eyebrow">{t(lang, "endingEyebrow")}</p>
      <h1 className="en-title">{title}</h1>
      <p className="prose">{summary}</p>
      <h2>{t(lang, "endingEvidence")}</h2>
      <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>
      <h2>{t(lang, "family")}</h2>
      <ul>{family.map((line) => <li key={line}>{line}</li>)}</ul>
      <div className="row-actions">
        <button
          type="button"
          className="primary"
          onClick={() => {
            const node = canvas.current;
            if (!node) return;
            paintEndingCard(node, { ending: title, lines });
            downloadCanvas(node, "ink-and-inclination-ending.png");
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
