import { useState } from "react";
import { storyToMarkdown, storyToText } from "../export/story";
import { t } from "../i18n";
import { pick } from "../locale";
import {
  getStoryLibrary,
  listAllSaves,
  makeSave,
  parseAnyImport,
  setStoryLibrary,
  storyIdOf,
  type AnyGameState,
  type Library,
  type SaveFile,
} from "../storage/saves";
import type { UiLang } from "../storage/settings";
import { DEFAULT_STORY_ID, resolveStoryPack, type StoryPack } from "../stories";
import { Dialog } from "./Dialog";
import type { Session } from "./session";

export function SavesDialog(props: {
  lang: UiLang;
  library: Library;
  session: Session<AnyGameState> | null;
  stories?: readonly StoryPack[];
  hasCustomNovel?: (storyId: string) => boolean;
  onClose: () => void;
  onLoad: (save: SaveFile) => void;
  onLibrary: (library: Library) => void;
  onNotice: (text: string) => void;
}) {
  const lang = props.lang;
  const stories = props.stories ?? [];
  const activeStoryId = props.session ? storyIdOf(props.session.state) : DEFAULT_STORY_ID;
  const [filterStory, setFilterStory] = useState<string>(activeStoryId);
  const [names, setNames] = useState(["", "", ""]);

  const targetStoryId = filterStory === "all" ? activeStoryId : filterStory;
  const bucket = getStoryLibrary(props.library, targetStoryId);
  const activePack = props.session ? resolveStoryPack(activeStoryId, stories) : null;

  function storyLabel(storyId: string): string {
    const pack = resolveStoryPack(storyId, stories);
    if (pack) return pick(pack.title, lang);
    const matching = listAllSaves(props.library).find((entry) => entry.storyId === storyId);
    const titleFromState = matching && "story_title" in matching.save.state ? matching.save.state.story_title : undefined;
    return titleFromState || storyId;
  }

  const allStoryIds = Array.from(
    new Set([
      activeStoryId,
      DEFAULT_STORY_ID,
      ...stories.map((s) => s.id),
      ...listAllSaves(props.library).map((e) => e.storyId),
    ]),
  );

  function download(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function saveSlot(index: number) {
    if (!props.session) return;
    const currentStoryId = storyIdOf(props.session.state);
    const currentBucket = getStoryLibrary(props.library, currentStoryId);
    const nextSlots = [...currentBucket.slots];
    nextSlots[index] = makeSave(names[index] || `${t(lang, "slot")} ${index + 1}`, props.session.state, props.session.undo);
    const nextLibrary = setStoryLibrary(props.library, currentStoryId, {
      ...currentBucket,
      slots: nextSlots,
    });
    props.onLibrary(nextLibrary);
    props.onNotice(t(lang, "saved"));
  }

  const allEntries = filterStory === "all" ? listAllSaves(props.library) : [];

  return (
    <Dialog title={t(lang, "saves")} closeLabel={t(lang, "close")} onClose={props.onClose}>
      <label>
        {t(lang, "filterStory")}
        <select
          data-testid="saves-story-filter"
          value={filterStory}
          onChange={(event) => setFilterStory(event.target.value)}
        >
          {allStoryIds.map((id) => (
            <option key={id} value={id}>{storyLabel(id)}</option>
          ))}
          <option value="all">{t(lang, "allStories")}</option>
        </select>
      </label>

      {filterStory === "all" ? (
        <section className="stack" data-testid="saves-all-list">
          <h3>{t(lang, "allStories")}</h3>
          {allEntries.length === 0 ? (
            <p className="muted">{t(lang, "none")}</p>
          ) : (
            allEntries.map((entry, idx) => (
              <div className="row-actions" key={`${entry.storyId}-${entry.kind}-${idx}-${entry.save.savedAt}`}>
                <span>
                  <strong>{storyLabel(entry.storyId)}</strong> · {entry.save.name} · {entry.save.savedAt}
                </span>
                <button type="button" className="secondary" onClick={() => props.onLoad(entry.save)}>
                  {t(lang, "load")}
                </button>
              </div>
            ))
          )}
        </section>
      ) : (
        <>
          <section className="stack">
            <h3>{t(lang, "autosave")}</h3>
            {bucket.autosave ? (
              <div className="row-actions">
                <span>{bucket.autosave.savedAt}</span>
                <button type="button" className="secondary" onClick={() => props.onLoad(bucket.autosave as SaveFile)}>{t(lang, "load")}</button>
              </div>
            ) : <p className="muted">{t(lang, "emptySlot")}</p>}
          </section>
          {[0, 1, 2].map((index) => {
            const slot = bucket.slots[index];
            const canSaveHere = Boolean(props.session && targetStoryId === activeStoryId);
            return (
              <section key={index} className="stack">
                <h3>{t(lang, "slot")} {index + 1}</h3>
                <p className="muted">{slot ? `${slot.name} · ${slot.savedAt}` : t(lang, "emptySlot")}</p>
                <label>
                  {t(lang, "nameSlot")}
                  <input value={names[index]} onChange={(event) => setNames(names.map((name, item) => item === index ? event.target.value : name))} />
                </label>
                <div className="row-actions">
                  <button type="button" className="secondary" onClick={() => saveSlot(index)} disabled={!canSaveHere}>{t(lang, "saveHere")}</button>
                  <button type="button" className="ghost" disabled={!slot} onClick={() => slot && props.onLoad(slot)}>{t(lang, "load")}</button>
                </div>
              </section>
            );
          })}
          <section>
            <h3>{t(lang, "checkpoints")}</h3>
            {bucket.checkpoints.length === 0 ? <p className="muted">{t(lang, "none")}</p> : bucket.checkpoints.map((slot) => (
              <div className="row-actions" key={`${slot.name}-${slot.savedAt}`}>
                <span>{slot.name}</span>
                <button type="button" className="ghost" onClick={() => props.onLoad(slot)}>{t(lang, "load")}</button>
              </div>
            ))}
          </section>
        </>
      )}

      <div className="row-actions">
        <button
          type="button"
          className="secondary"
          disabled={!props.session}
          onClick={() => props.session && download("ink-and-inclination-save.json", JSON.stringify(makeSave("export", props.session.state, props.session.undo), null, 2), "application/json")}
        >
          {t(lang, "exportJson")}
        </button>
        <button
          type="button"
          className="secondary"
          disabled={!props.session}
          onClick={() => props.session && download("ink-and-inclination.md", storyToMarkdown(props.session.state, activePack), "text/markdown")}
        >
          {t(lang, "exportMd")}
        </button>
        <button
          type="button"
          className="secondary"
          disabled={!props.session}
          onClick={() => props.session && download("ink-and-inclination.txt", storyToText(props.session.state, activePack), "text/plain")}
        >
          {t(lang, "exportTxt")}
        </button>
        <label className="ghost">
          {t(lang, "importJson")}
          <input
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              void file.text().then((text) => {
                const parsed = parseAnyImport(text);
                if (!parsed.ok) {
                  props.onNotice(t(lang, "importFailed"));
                  return;
                }
                const isCustom = parsed.storyId.startsWith("custom:");
                const customMissing = isCustom && props.hasCustomNovel && !props.hasCustomNovel(parsed.storyId);
                props.onLoad({
                  version: 1,
                  story_id: parsed.storyId,
                  name: "import",
                  savedAt: new Date().toISOString(),
                  state: parsed.state,
                  undo: [],
                });
                props.onNotice(customMissing ? t(lang, "importCustomMissing") : t(lang, "imported"));
              });
            }}
          />
        </label>
      </div>
    </Dialog>
  );
}
