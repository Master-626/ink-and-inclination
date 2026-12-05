import { PROLOGUE } from "../story/chapters";
import { t } from "../i18n";
import type { UiSettings } from "../storage/settings";

export function TitleScreen(props: {
  settings: UiSettings;
  onSettings: (patch: Partial<UiSettings>) => void;
  onPreview: () => void;
  onBegin: () => void;
  onOpenSettings: () => void;
}) {
  const lang = props.settings.uiLang;
  const story = props.settings.storyLang === "zh-CN" ? "zh" : "en";
  const prologue = story === "zh" ? PROLOGUE.zh : PROLOGUE.en;
  return (
    <div data-testid="title-screen">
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
        <article className="frame">
          <p className="eyebrow">{t(lang, "eyebrow")}</p>
          <h1>
            <span className="zh-title">墨迹与心意</span>
            <span className="en-title">Ink & Inclination</span>
          </h1>
          <p className="pitch">{t(lang, "pitch")}</p>
          <p className="free-note">{t(lang, "freeNote")}</p>
          <div className="cta">
            <button type="button" className="primary" data-testid="preview" onClick={props.onPreview}>
              {t(lang, "tryPreview")}
            </button>
            <button type="button" className="secondary" data-testid="begin" onClick={props.onBegin}>
              {t(lang, "begin")}
            </button>
          </div>
          <p className="hint">{t(lang, "demoNote")}</p>
          <div className="lang-row">
            <fieldset>
              <legend>{t(lang, "interfaceLabel")}</legend>
              <div className="top-actions">
                <button type="button" className="ghost" aria-pressed={lang === "en"} onClick={() => props.onSettings({ uiLang: "en" })}>English</button>
                <button type="button" className="ghost" aria-pressed={lang === "zh"} onClick={() => props.onSettings({ uiLang: "zh" })}>中文</button>
              </div>
            </fieldset>
            <fieldset>
              <legend>{t(lang, "storyLabel")}</legend>
              <div className="top-actions">
                <button type="button" className="ghost" aria-pressed={props.settings.storyLang === "en"} onClick={() => props.onSettings({ storyLang: "en" })}>
                  {t(lang, "english")}
                </button>
                <button type="button" className="ghost" aria-pressed={props.settings.storyLang === "zh-CN"} onClick={() => props.onSettings({ storyLang: "zh-CN" })}>
                  {t(lang, "chinese")}
                </button>
              </div>
            </fieldset>
          </div>
        </article>
        <article className="sample frame" id="sample" data-testid="sample-opening">
          <p className="kicker">{t(lang, "sampleKicker")}</p>
          <div className={story === "zh" ? "prose zh dropcap" : "prose dropcap"}>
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
