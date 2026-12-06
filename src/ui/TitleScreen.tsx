import { PROLOGUE } from "../story/chapters";
import { artUrl, NAMED_SCENES } from "../story/art";
import { isCjk, pick } from "../locale";
import { t } from "../i18n";
import type { UiSettings } from "../storage/settings";
import { ornamentStyle } from "./ArtSlot";
import { LanguagePicker } from "./LanguagePicker";

export function TitleScreen(props: {
  settings: UiSettings;
  onSettings: (patch: Partial<UiSettings>) => void;
  onPreview: () => void;
  onBegin: () => void;
  onContinue: (() => void) | null;
  onOpenSettings: () => void;
}) {
  const lang = props.settings.uiLang;
  const prologue = pick(PROLOGUE, props.settings.storyLang);
  const prose = isCjk(props.settings.storyLang) ? "prose zh" : "prose dropcap";
  return (
    <div
      data-testid="title-screen"
      className="title-screen"
      style={{ ["--scene-art" as string]: `url("${artUrl(NAMED_SCENES.title)}")` }}
    >
      <a className="skip" href="#sample">{t(lang, "skip")}</a>
      <header className="topbar">
        <span className="brand-mark">Ink & Inclination</span>
        <div className="top-actions">
          <button type="button" className="ghost" onClick={() => props.onSettings({ theme: props.settings.theme === "day" ? "night" : "day" })}>
            {props.settings.theme === "day" ? t(lang, "themeNight") : t(lang, "themeDay")}
          </button>
          <button type="button" className="ghost" onClick={props.onOpenSettings}>{t(lang, "settings")}</button>
        </div>
      </header>
      <main className="title-main">
        <article className="frame ornament" style={ornamentStyle()}>
          <p className="eyebrow">{t(lang, "eyebrow")}</p>
          <h1>
            <span className="zh-title">墨迹与心意</span>
            <span className="en-title">Ink & Inclination</span>
          </h1>
          <p className="pitch">{t(lang, "pitch")}</p>
          <p className="free-note">{t(lang, "freeNote")}</p>
          <div className="cta">
            {props.onContinue ? (
              <button type="button" className="primary" data-testid="continue" onClick={props.onContinue}>
                {t(lang, "continueStory")}
              </button>
            ) : null}
            <button type="button" className={props.onContinue ? "secondary" : "primary"} data-testid="preview" onClick={props.onPreview}>
              {t(lang, "tryPreview")}
            </button>
            <button type="button" className="secondary" data-testid="begin" onClick={props.onBegin}>
              {t(lang, "begin")}
            </button>
          </div>
          <p className="hint">{t(lang, "demoNote")}</p>
          <div className="lang-row">
            <LanguagePicker label={t(lang, "interfaceLabel")} value={lang} testId="ui-lang" onChange={(uiLang) => props.onSettings({ uiLang })} />
            <LanguagePicker label={t(lang, "storyLabel")} value={props.settings.storyLang} testId="story-lang" onChange={(storyLang) => props.onSettings({ storyLang })} />
          </div>
        </article>
        <article className="sample frame ornament" id="sample" data-testid="sample-opening" style={ornamentStyle()}>
          <p className="kicker">{t(lang, "sampleKicker")}</p>
          <div className={prose}>
            {prologue.split(/\n\n/).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
          </div>
        </article>
        <ul className="points">
          <li>{t(lang, "point1")}</li>
          <li>{t(lang, "point2")}</li>
          <li>{t(lang, "point3")}</li>
        </ul>
        <details>
          <summary>{t(lang, "aboutToggle")}</summary>
          <h2>{t(lang, "aboutTitle")}</h2>
          <p>{t(lang, "sourceNote")}</p>
          <p>{t(lang, "sourceNoteZh")}</p>
          <h2>{t(lang, "privacyTitle")}</h2>
          <p>{t(lang, "privacyBody")}</p>
          <p className="hint">{t(lang, "originNote")}</p>
        </details>
      </main>
    </div>
  );
}
