import { meterBand, RAPPORT_LABELS, TRUST_LABELS } from "../engine/labels";
import { t } from "../i18n";
import { pick } from "../locale";
import type { UiSettings } from "../storage/settings";
import type { PackGameState, StoryPack } from "../stories/types";

export function PackJournal(props: {
  pack: StoryPack;
  state: PackGameState;
  settings: UiSettings;
}) {
  const { pack, state, settings } = props;
  const lang = settings.uiLang;
  const storyLang = state.story_language;
  const acquainted = new Set(state.acquainted);
  const allCharacters = pack.characters.length > 0
    ? pack.characters.map((c) => ({ id: c.id, label: pick(c.name, storyLang) }))
    : Object.keys(state.relationships).map((id) => ({ id, label: id }));

  const known = allCharacters.filter((c) => acquainted.has(c.id));
  const unknown = allCharacters.filter((c) => !acquainted.has(c.id));
  const openThreads = state.threads.filter((thread) => thread.status === "open");

  return (
    <div className="stack" data-testid="pack-journal">
      <section>
        <h2>{t(lang, "relationships")}</h2>
        <p className="hint">{t(lang, "packMetersNote")}</p>
        {known.length === 0 && unknown.length === 0 ? <p className="muted">{t(lang, "none")}</p> : null}
        {known.map((item) => (
          <PackMeter key={item.id} id={item.id} label={item.label} state={state} settings={settings} />
        ))}
        {unknown.length > 0 ? (
          <details>
            <summary>{t(lang, "notAcquainted")}</summary>
            {unknown.map((item) => (
              <PackMeter key={item.id} id={item.id} label={item.label} state={state} settings={settings} />
            ))}
          </details>
        ) : null}
      </section>
      <section>
        <h2>{t(lang, "factsLabel")}</h2>
        {state.facts.length === 0 ? (
          <p className="muted">{t(lang, "none")}</p>
        ) : (
          <ul>
            {state.facts.map((fact) => (
              <li key={fact.id}>{fact.text}</li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>{t(lang, "threads")}</h2>
        {openThreads.length === 0 ? (
          <p className="muted">{t(lang, "none")}</p>
        ) : (
          <ul>
            {openThreads.map((thread) => (
              <li key={thread.id}>{thread.text}</li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>{t(lang, "memory")}</h2>
        {!state.memory || state.memory.bullets.length === 0 ? (
          <p className="muted">{t(lang, "none")}</p>
        ) : (
          <ul>
            {state.memory.bullets.map((bullet, idx) => (
              <li key={`${idx}-${bullet.slice(0, 20)}`}>{bullet}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function PackMeter(props: { id: string; label: string; state: PackGameState; settings: UiSettings }) {
  const rel = props.state.relationships[props.id];
  if (!rel) return null;
  const lang = props.settings.uiLang;
  const rapport = RAPPORT_LABELS[lang][meterBand(rel.rapport)];
  const trust = TRUST_LABELS[lang][meterBand(rel.trust)];
  const fresh = rel.last_change_revision === props.state.revision && rel.last_change;
  return (
    <article className="meter">
      <p className="meter-name">{props.label}</p>
      <p className="meter-labels">
        {props.settings.showNumbers
          ? `${t(lang, "rapport")} ${rel.rapport} · ${rapport}`
          : `${t(lang, "rapport")}: ${rapport}`}
        {" · "}
        {props.settings.showNumbers
          ? `${t(lang, "trust")} ${rel.trust} · ${trust}`
          : `${t(lang, "trust")}: ${trust}`}
      </p>
      <div className="bar" aria-hidden="true"><span style={{ width: `${rel.rapport}%` }} /></div>
      {fresh ? <p className="hint">{rel.last_change}</p> : null}
    </article>
  );
}
