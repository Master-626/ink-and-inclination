import { useState } from "react";
import { storyToMarkdown, storyToText } from "../export/story";
import { t } from "../i18n";
import { makeSave, parseImport, type Library, type SaveFile } from "../storage/saves";
import type { UiLang } from "../storage/settings";
import type { Session } from "./session";
import { Dialog } from "./Dialog";

export function SavesDialog(props: {
  lang: UiLang;
  library: Library;
  session: Session | null;
  onClose: () => void;
  onLoad: (save: SaveFile) => void;
  onLibrary: (library: Library) => void;
  onNotice: (text: string) => void;
}) {
  const lang = props.lang;
  const [names, setNames] = useState(["", "", ""]);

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
    const next = { ...props.library, slots: [...props.library.slots] as Library["slots"] };
    next.slots[index] = makeSave(names[index] || `${t(lang, "slot")} ${index + 1}`, props.session.state, props.session.undo);
    props.onLibrary(next);
    props.onNotice(t(lang, "saved"));
  }

  return (
    <Dialog title={t(lang, "saves")} closeLabel={t(lang, "close")} onClose={props.onClose}>
      <section className="stack">
        <h3>{t(lang, "autosave")}</h3>
        {props.library.autosave ? (
          <div className="row-actions">
            <span>{props.library.autosave.savedAt}</span>
            <button type="button" className="secondary" onClick={() => props.onLoad(props.library.autosave as SaveFile)}>{t(lang, "load")}</button>
          </div>
        ) : <p className="muted">{t(lang, "emptySlot")}</p>}
      </section>
      {[0, 1, 2].map((index) => {
        const slot = props.library.slots[index];
        return (
          <section key={index} className="stack">
            <h3>{t(lang, "slot")} {index + 1}</h3>
            <p className="muted">{slot ? `${slot.name} · ${slot.savedAt}` : t(lang, "emptySlot")}</p>
            <label>
              {t(lang, "nameSlot")}
              <input value={names[index]} onChange={(event) => setNames(names.map((name, item) => item === index ? event.target.value : name))} />
            </label>
            <div className="row-actions">
              <button type="button" className="secondary" onClick={() => saveSlot(index)} disabled={!props.session}>{t(lang, "saveHere")}</button>
              <button type="button" className="ghost" disabled={!slot} onClick={() => slot && props.onLoad(slot)}>{t(lang, "load")}</button>
            </div>
          </section>
        );
      })}
      <section>
        <h3>{t(lang, "checkpoints")}</h3>
        {props.library.checkpoints.length === 0 ? <p className="muted">{t(lang, "none")}</p> : props.library.checkpoints.map((slot) => (
          <div className="row-actions" key={`${slot.name}-${slot.savedAt}`}>
            <span>{slot.name}</span>
            <button type="button" className="ghost" onClick={() => props.onLoad(slot)}>{t(lang, "load")}</button>
          </div>
        ))}
      </section>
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
          onClick={() => props.session && download("ink-and-inclination.md", storyToMarkdown(props.session.state), "text/markdown")}
        >
          {t(lang, "exportMd")}
        </button>
        <button
          type="button"
          className="secondary"
          disabled={!props.session}
          onClick={() => props.session && download("ink-and-inclination.txt", storyToText(props.session.state), "text/plain")}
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
                const parsed = parseImport(text);
                if (!parsed.ok) {
                  props.onNotice(t(lang, "importFailed"));
                  return;
                }
                props.onLoad({ version: 1, name: "import", savedAt: new Date().toISOString(), state: parsed.state, undo: [] });
                props.onNotice(t(lang, "imported"));
              });
            }}
          />
        </label>
      </div>
    </Dialog>
  );
}
