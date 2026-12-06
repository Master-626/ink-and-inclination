import { useEffect, useState } from "react";
import { createGame } from "./engine/initial";
import { CHAPTER_BY_ID } from "./story/chapters";
import { t } from "./i18n";
import { APP_TITLES } from "./locale";
import { deleteLocalData, emptyLibrary, loadLibrary, makeSave, writeLibrary, type Library, type SaveFile } from "./storage/saves";
import { defaultSettings, loadSettings, readSecret, saveSettings, type UiSettings } from "./storage/settings";
import { EndingView } from "./ui/EndingView";
import { PlayView } from "./ui/PlayView";
import { SavesDialog } from "./ui/SavesDialog";
import { SettingsDialog } from "./ui/SettingsDialog";
import { routeForState, sessionFromSave, type Session } from "./ui/session";
import { TitleScreen } from "./ui/TitleScreen";

type Route = "title" | "play" | "preview" | "ending";

function readRoute(): Route {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (hash === "play") return "play";
  if (hash === "preview") return "preview";
  if (hash === "ending") return "ending";
  return "title";
}

export function App() {
  const [settings, setSettings] = useState<UiSettings>(() => loadSettings());
  const [apiKey, setApiKey] = useState(() => {
    const initial = loadSettings();
    return readSecret(initial.preset, initial.endpoint);
  });
  const [route, setRoute] = useState<Route>(() => readRoute());
  const [session, setSession] = useState<Session | null>(null);
  const [library, setLibrary] = useState<Library>(() => loadLibrary());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savesOpen, setSavesOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    document.documentElement.lang = settings.uiLang;
    document.documentElement.dataset.theme = settings.theme;
    document.title = APP_TITLES[settings.uiLang];
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (session) return;
    if (route !== "play" && route !== "preview" && route !== "ending") return;
    if (library.autosave) {
      const restored = sessionFromSave(library.autosave);
      const restoredRoute = routeForState(restored.state);
      setSession(restored);
      setRoute(restoredRoute);
      window.history.replaceState(window.history.state, "", `#/${restoredRoute}`);
      return;
    }
    if (window.location.hash !== "#/" && window.location.hash !== "") window.location.hash = "#/";
  }, [route, session, library]);

  function go(next: Route) {
    const hash = next === "title" ? "#/" : `#/${next}`;
    if (window.location.hash !== hash) window.location.hash = hash;
    setRoute(next);
  }

  function remember(next: Session, previous: Session | null) {
    const stored = loadLibrary();
    stored.autosave = makeSave("Autosave", next.state, next.undo);
    if (previous && previous.state.chapter_id !== next.state.chapter_id) {
      const chapter = CHAPTER_BY_ID[next.state.chapter_id];
      const label = chapter ? `${chapter.number}. ${chapter.title.en}` : next.state.chapter_id;
      stored.checkpoints = [...stored.checkpoints, makeSave(label, next.state, [])].slice(-10);
    }
    const result = writeLibrary(stored);
    setLibrary({ ...stored, autosave: stored.autosave, slots: stored.slots, checkpoints: stored.checkpoints });
    if (!result.ok) setNotice(t(settings.uiLang, "saveFailed"));
  }

  function start(mode: "preview" | "live") {
    const next = { state: createGame(settings.storyLang, mode), undo: [] };
    setSession(next);
    remember(next, null);
    go(mode === "preview" ? "preview" : "play");
  }

  function begin() {
    const key = readSecret(settings.preset, settings.endpoint);
    setApiKey(key);
    if (!key) {
      setNotice(t(settings.uiLang, "keyMissing"));
      setSettingsOpen(true);
      return;
    }
    start("live");
  }

  function onSession(next: Session) {
    const previous = session;
    setSession(next);
    remember(next, previous);
  }

  function loadSave(save: SaveFile) {
    const next = sessionFromSave(save);
    setSession(next);
    remember(next, null);
    setSavesOpen(false);
    go(routeForState(next.state));
  }

  return (
    <>
      {notice ? <p className="banner" role="status" style={{ margin: "8px 16px" }}>{notice}</p> : null}
      {route === "title" || (!session && route !== "play" && route !== "preview" && route !== "ending") ? (
        <TitleScreen
          settings={settings}
          onSettings={(patch) => setSettings({ ...settings, ...patch })}
          onPreview={() => start("preview")}
          onBegin={begin}
          onContinue={library.autosave ? () => loadSave(library.autosave as SaveFile) : null}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : null}
      {session && (route === "play" || route === "preview") ? (
        <PlayView
          key={session.state.branch_id}
          session={session}
          settings={settings}
          apiKey={apiKey}
          journalOpen={journalOpen}
          onSession={onSession}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenSaves={() => setSavesOpen(true)}
          onToggleJournal={() => setJournalOpen((open) => !open)}
          onCloseJournal={() => setJournalOpen(false)}
          onEnding={() => go("ending")}
          onNotice={setNotice}
          onUiLanguage={(language) => setSettings({ ...settings, uiLang: language })}
          onStoryLanguage={(language) => {
            setSettings({ ...settings, storyLang: language });
            onSession({ ...session, state: { ...session.state, story_language: language } });
          }}
        />
      ) : null}
      {session && route === "ending" ? (
        <EndingView
          state={session.state}
          settings={settings}
          onBack={() => go(session.state.mode === "preview" ? "preview" : "play")}
          onAgain={() => {
            setSession(null);
            go("title");
          }}
        />
      ) : null}
      {settingsOpen ? (
        <SettingsDialog
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onSave={(next, key) => {
            setSettings(next);
            setApiKey(key);
            saveSettings(next);
            setNotice(t(next.uiLang, "saved"));
            setSettingsOpen(false);
          }}
          onForget={() => {
            setApiKey("");
            setNotice(t(settings.uiLang, "forgot"));
          }}
          onDelete={() => {
            deleteLocalData();
            const fresh = defaultSettings();
            setSettings(fresh);
            setApiKey("");
            setSession(null);
            setLibrary(emptyLibrary());
            setSettingsOpen(false);
            go("title");
            setNotice(t(fresh.uiLang, "deleted"));
          }}
        />
      ) : null}
      {savesOpen ? (
        <SavesDialog
          lang={settings.uiLang}
          library={library}
          session={session}
          onClose={() => setSavesOpen(false)}
          onLoad={loadSave}
          onLibrary={(next) => {
            writeLibrary(next);
            setLibrary(next);
          }}
          onNotice={setNotice}
        />
      ) : null}
    </>
  );
}
