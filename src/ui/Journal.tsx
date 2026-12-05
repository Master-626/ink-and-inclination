import { divergenceLines } from "../engine/endings";
import { meterBand, RAPPORT_LABELS, TRUST_LABELS } from "../engine/labels";
import { CHARACTER_IDS, type CharacterId } from "../engine/types";
import { CHARACTER_NAMES } from "../story/characters";
import { PORTRAIT_SLOTS } from "../story/art";
import { pick } from "../locale";
import { ArtSlotView } from "./ArtSlot";
import { t } from "../i18n";
import type { UiSettings } from "../storage/settings";
import type { GameState } from "../engine/types";

export function Journal(props: { state: GameState; settings: UiSettings }) {
  const { state, settings } = props;
  const lang = settings.uiLang;
  const name = (id: CharacterId) => pick(CHARACTER_NAMES[id], state.story_language);
  const acquainted = new Set(state.acquainted);
  const known = CHARACTER_IDS.filter((id) => acquainted.has(id));
  const unknown = CHARACTER_IDS.filter((id) => !acquainted.has(id));
  const changes = divergenceLines(state, lang);
  const threads = state.threads.filter((thread) => thread.status === "open");

  return (
    <div className="stack">
      <section>
        <h2>{t(lang, "relationships")}</h2>
        <p className="hint">{t(lang, "metersNote")}</p>
        {known.map((id) => (
          <Meter key={id} id={id} label={name(id)} state={state} settings={settings} />
        ))}
        {unknown.length > 0 && (
          <details>
            <summary>{t(lang, "notAcquainted")}</summary>
            {unknown.map((id) => (
              <Meter key={id} id={id} label={name(id)} state={state} settings={settings} />
            ))}
          </details>
        )}
      </section>
      <section>
        <h2>{t(lang, "divergences")}</h2>
        {changes.length === 0 ? <p className="muted">{t(lang, "none")}</p> : <ul>{changes.map((item) => <li key={item}>{item}</li>)}</ul>}
      </section>
      <section>
        <h2>{t(lang, "threads")}</h2>
        {threads.length === 0 ? <p className="muted">{t(lang, "none")}</p> : <ul>{threads.map((thread) => <li key={thread.id}>{thread.text}</li>)}</ul>}
      </section>
      <section>
        <h2>{t(lang, "memory")}</h2>
        {!state.memory || state.memory.bullets.length === 0 ? (
          <p className="muted">{t(lang, "none")}</p>
        ) : (
          <ul>
            {state.memory.bullets.map((bullet) => (
              <li key={bullet.text}>{bullet.text}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Meter(props: { id: CharacterId; label: string; state: GameState; settings: UiSettings }) {
  const rel = props.state.relationships[props.id];
  const lang = props.settings.uiLang;
  const rapport = RAPPORT_LABELS[lang][meterBand(rel.rapport)];
  const trust = TRUST_LABELS[lang][meterBand(rel.trust)];
  const fresh = rel.last_change_revision === props.state.revision && rel.last_change;
  return (
    <article className="meter">
      <ArtSlotView slot={PORTRAIT_SLOTS[props.id]} alt={props.label} className="portrait" />
      <p className="meter-name">{props.label}</p>
      <p className="meter-labels">
        {props.settings.showNumbers
          ? `${t(props.settings.uiLang, "rapport")} ${rel.rapport} · ${rapport}`
          : `${t(props.settings.uiLang, "rapport")}: ${rapport}`}
        {" · "}
        {props.settings.showNumbers
          ? `${t(props.settings.uiLang, "trust")} ${rel.trust} · ${trust}`
          : `${t(props.settings.uiLang, "trust")}: ${trust}`}
      </p>
      <div className="bar" aria-hidden="true"><span style={{ width: `${rel.rapport}%` }} /></div>
      {fresh ? <p className="hint">{rel.last_change}</p> : null}
    </article>
  );
}
