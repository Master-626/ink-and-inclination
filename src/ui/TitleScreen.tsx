import { t } from "../i18n";
import { isCjk, pick } from "../locale";
import type { UiSettings } from "../storage/settings";
import { DEFAULT_STORY_ID, orderedBuiltinPacks, resolveStoryPack, type StoryPack } from "../stories";
import { artUrl, NAMED_SCENES } from "../story/art";
import { PROLOGUE } from "../story/chapters";
import { ornamentStyle } from "./ArtSlot";
import { LanguagePicker } from "./LanguagePicker";

export function TitleScreen(props: {
  settings: UiSettings;
  onSettings: (patch: Partial<UiSettings>) => void;
  onPreview: () => void;
  onBegin: () => void;
  onContinue: (() => void) | null;
  onOpenSettings: () => void;
  selectedStoryId?: string;
  customPacks?: readonly StoryPack[];
  onSelectStory?: (storyId: string) => void;
  onOpenCustomModal?: (editingId?: string) => void;
  onRenameCustom?: (id: string, nextTitle: string) => void;
  onDeleteCustom?: (id: string) => void;
}) {
  const lang = props.settings.uiLang;
  const storyLang = props.settings.storyLang;
  const selectedId = props.selectedStoryId ?? DEFAULT_STORY_ID;
  const customPacks = props.customPacks ?? [];
  const builtinPacks = orderedBuiltinPacks(lang);
  const allPacks = [...builtinPacks, ...customPacks];
  const activePack = resolveStoryPack(selectedId, customPacks) ?? builtinPacks[0];
  const isPnp = activePack.id === DEFAULT_STORY_ID;
  const prologue = isPnp ? pick(PROLOGUE, storyLang) : pick(activePack.opening, storyLang);
  const prose = isCjk(storyLang) ? "prose zh" : "prose dropcap";
  const sceneArt = isPnp ? `url("${artUrl(NAMED_SCENES.title)}")` : "none";

  return (
    <div
      data-testid="title-screen"
      className="title-screen"
      style={{ ["--scene-art" as string]: sceneArt }}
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

          <section className="story-picker" data-testid="story-picker" aria-label={t(lang, "libraryTitle")}>
            <p className="kicker">{t(lang, "libraryTitle")}</p>
            <div className="story-grid" role="list">
              {allPacks.map((pack) => {
                const selected = pack.id === activePack.id;
                const packTitle = pick(pack.title, lang);
                const roleName = pick(pack.playerRole.name, lang);
                return (
                  <div
                    key={pack.id}
                    role="listitem"
                    className={`story-card${selected ? " selected" : ""}`}
                  >
                    <button
                      type="button"
                      className="story-card-btn"
                      data-testid={`story-card-${pack.id}`}
                      aria-pressed={selected}
                      onClick={() => props.onSelectStory?.(pack.id)}
                    >
                      <span className="story-card-meta">
                        <span className="story-badge">{pack.kind === "custom" ? t(lang, "customBadge") : t(lang, "builtinBadge")}</span>
                        <span className="hint">{pack.author} · {pack.year}</span>
                      </span>
                      <strong className="story-card-title">{packTitle}</strong>
                      <span className="story-card-role">{t(lang, "playingAs")}: {roleName}</span>
                      <span className="story-card-setting">{pick(pack.setting, lang)}</span>
                    </button>
                    {pack.kind === "custom" ? (
                      <div className="story-card-actions">
                        {props.onOpenCustomModal ? (
                          <button
                            type="button"
                            className="ghost story-mini-btn"
                            data-testid={`edit-custom-${pack.id}`}
                            onClick={() => props.onOpenCustomModal?.(pack.id)}
                          >
                            {t(lang, "custom")}
                          </button>
                        ) : null}
                        {props.onRenameCustom ? (
                          <button
                            type="button"
                            className="ghost story-mini-btn"
                            data-testid={`rename-custom-${pack.id}`}
                            onClick={() => {
                              const next = window.prompt(t(lang, "customTitleLabel"), packTitle);
                              if (next && next.trim()) props.onRenameCustom?.(pack.id, next.trim());
                            }}
                          >
                            {t(lang, "renameCustom")}
                          </button>
                        ) : null}
                        {props.onDeleteCustom ? (
                          <button
                            type="button"
                            className="ghost story-mini-btn"
                            data-testid={`delete-custom-${pack.id}`}
                            onClick={() => {
                              if (window.confirm(t(lang, "confirmDeleteCustom", { title: packTitle }))) {
                                props.onDeleteCustom?.(pack.id);
                              }
                            }}
                          >
                            {t(lang, "deleteCustom")}
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}

              <div role="listitem" className="story-card story-card-custom-add">
                <button
                  type="button"
                  className="story-card-btn"
                  data-testid="custom-novel-card"
                  onClick={() => props.onOpenCustomModal?.()}
                >
                  <span className="story-card-meta">
                    <span className="story-badge">{t(lang, "customBadge")}</span>
                  </span>
                  <strong className="story-card-title">+ {t(lang, "bringYourOwnNovel")}</strong>
                  <span className="story-card-setting">{t(lang, "bringYourOwnDesc")}</span>
                </button>
              </div>
            </div>
          </section>

          <div className="cta">
            {props.onContinue ? (
              <button type="button" className="primary" data-testid="continue" onClick={props.onContinue}>
                {t(lang, "continueStory")}
              </button>
            ) : null}
            {isPnp ? (
              <button type="button" className={props.onContinue ? "secondary" : "primary"} data-testid="preview" onClick={props.onPreview}>
                {t(lang, "tryPreview")}
              </button>
            ) : null}
            <button type="button" className={!isPnp && !props.onContinue ? "primary" : "secondary"} data-testid="begin" onClick={props.onBegin}>
              {t(lang, "begin")}
            </button>
          </div>
          <p className="hint">{isPnp ? t(lang, "demoNote") : t(lang, "liveKeyNote")}</p>
          <div className="lang-row">
            <LanguagePicker label={t(lang, "interfaceLabel")} value={lang} testId="ui-lang" onChange={(uiLang) => props.onSettings({ uiLang })} />
            <LanguagePicker label={t(lang, "storyLabel")} value={storyLang} testId="story-lang" onChange={(nextStoryLang) => props.onSettings({ storyLang: nextStoryLang })} />
          </div>
        </article>
        <article className="sample frame ornament" id="sample" data-testid="sample-opening" style={ornamentStyle()}>
          <p className="kicker">
            {isPnp ? t(lang, "sampleKicker") : `${pick(activePack.title, storyLang)} · ${t(lang, "playingAs")}: ${pick(activePack.playerRole.name, storyLang)}`}
          </p>
          <div className={prose}>
            {prologue.split(/\n\n+/).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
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
