import { useEffect, useMemo, useState } from "react";
import { createGame } from "./engine/initial";
import type { GameState } from "./engine/types";
import { t } from "./i18n";
import { APP_TITLES } from "./locale";
import { deleteCustomNovel, listCustomNovels, renameCustomNovel } from "./storage/customNovels";
import {
  deleteLocalData,
  emptyLibrary,
  getStoryLibrary,
  isPackState,
  listAllSaves,
  loadLibrary,
  makeSave,
  mostRecentSaveForStory,
  setStoryLibrary,
  storyIdOf,
  writeLibrary,
  type AnyGameState,
  type Library,
  type SaveFile,
} from "./storage/saves";
import { defaultSettings, loadSettings, readSecret, saveSettings, type UiSettings } from "./storage/settings";
import { BUILTIN_STORY_PACKS, DEFAULT_STORY_ID, resolveStoryPack, type PackGameState, type StoryPack } from "./stories";
import { customRecordToStoryPack, uniformLocalized, type CustomNovelRecord } from "./stories/custom";
import { createPackGame } from "./stories/engine";
import { CHAPTER_BY_ID } from "./story/chapters";
import { CustomNovelDialog } from "./ui/CustomNovelDialog";
import { EndingView } from "./ui/EndingView";
import { PackEndingView } from "./ui/PackEndingView";
import { PackPlayView } from "./ui/PackPlayView";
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

function fallbackPackForState(state: PackGameState): StoryPack {
  const title = state.story_title || state.story_id;
  const roleName = state.player_role_name || "Protagonist";
  return {
    id: state.story_id,
    kind: "custom",
    title: uniformLocalized(title),
    author: "Imported save",
    year: "Local",
    originNote: uniformLocalized("Imported save; source custom novel is not stored in this browser."),
    playerRole: {
      id: "protagonist",
      name: uniformLocalized(roleName),
      summary: uniformLocalized(roleName),
    },
    setting: uniformLocalized(state.scene_summary || title),
    characters: Object.keys(state.relationships).map((id) => ({
      id,
      name: uniformLocalized(id),
      role: uniformLocalized("Character"),
      voice: uniformLocalized("Consistent with the story so far."),
      rapport: state.relationships[id].rapport,
      trust: state.relationships[id].trust,
    })),
    opening: uniformLocalized(state.scene_summary || title),
    guidance: `Continue the story "${title}" consistently from the saved state and history.`,
    suggestedActions: {
      en: [],
      "zh-Hans": [],
      "zh-Hant": [],
      ja: [],
      es: [],
    },
  };
}

export function App() {
  const [settings, setSettings] = useState<UiSettings>(() => loadSettings());
  const [apiKey, setApiKey] = useState(() => {
    const initial = loadSettings();
    return readSecret(initial.preset, initial.endpoint);
  });
  const [route, setRoute] = useState<Route>(() => readRoute());
  const [selectedStoryId, setSelectedStoryId] = useState<string>(DEFAULT_STORY_ID);
  const [session, setSession] = useState<Session<AnyGameState> | null>(null);
  const [library, setLibrary] = useState<Library>(() => loadLibrary());
  const [customRecords, setCustomRecords] = useState<CustomNovelRecord[]>([]);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savesOpen, setSavesOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const customPacks = useMemo(
    () => customRecords.map(customRecordToStoryPack),
    [customRecords],
  );
  const allStories = useMemo(
    () => [...BUILTIN_STORY_PACKS, ...customPacks],
    [customPacks],
  );

  useEffect(() => {
    let active = true;
    void listCustomNovels().then((records) => {
      if (active) setCustomRecords(records);
    });
    return () => { active = false; };
  }, []);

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
    const candidate = mostRecentSaveForStory(library, selectedStoryId)
      ?? listAllSaves(library)
        .filter((e) => e.kind === "autosave")
        .sort((a, b) => b.save.savedAt.localeCompare(a.save.savedAt))[0]?.save
      ?? null;
    if (candidate) {
      const restored = sessionFromSave(candidate);
      const restoredRoute = routeForState(restored.state);
      setSelectedStoryId(storyIdOf(restored.state));
      setSession(restored);
      setRoute(restoredRoute);
      window.history.replaceState(window.history.state, "", `#/${restoredRoute}`);
      return;
    }
    if (window.location.hash !== "#/" && window.location.hash !== "") window.location.hash = "#/";
  }, [route, session, library, selectedStoryId]);

  function go(next: Route) {
    const hash = next === "title" ? "#/" : `#/${next}`;
    if (window.location.hash !== hash) window.location.hash = hash;
    setRoute(next);
  }

  function remember(next: Session<AnyGameState>, previous: Session<AnyGameState> | null) {
    const storyId = storyIdOf(next.state);
    const stored = loadLibrary();
    const bucket = getStoryLibrary(stored, storyId);
    const nextBucket = {
      ...bucket,
      autosave: makeSave("Autosave", next.state, next.undo),
    };
    if (
      !isPackState(next.state) &&
      previous &&
      !isPackState(previous.state) &&
      previous.state.chapter_id !== next.state.chapter_id
    ) {
      const chapter = CHAPTER_BY_ID[next.state.chapter_id];
      const label = chapter ? `${chapter.number}. ${chapter.title.en}` : next.state.chapter_id;
      nextBucket.checkpoints = [...bucket.checkpoints, makeSave(label, next.state, [])].slice(-10);
    }
    const updatedLibrary = setStoryLibrary(stored, storyId, nextBucket);
    const result = writeLibrary(updatedLibrary);
    setLibrary(updatedLibrary);
    if (!result.ok) setNotice(t(settings.uiLang, "saveFailed"));
  }

  function start(mode: "preview" | "live", storyId = selectedStoryId, overridePack?: StoryPack) {
    if (storyId === DEFAULT_STORY_ID) {
      const next: Session<GameState> = { state: createGame(settings.storyLang, mode), undo: [] };
      setSession(next);
      remember(next, null);
      go(mode === "preview" ? "preview" : "play");
      return;
    }
    const pack = overridePack ?? resolveStoryPack(storyId, customPacks);
    if (!pack) return;
    const next: Session<PackGameState> = { state: createPackGame(pack, settings.storyLang), undo: [] };
    setSession(next);
    remember(next, null);
    go("play");
  }

  function begin(storyId = selectedStoryId, overridePack?: StoryPack) {
    const key = readSecret(settings.preset, settings.endpoint);
    setApiKey(key);
    if (!key) {
      setNotice(t(settings.uiLang, "keyMissing"));
      setSettingsOpen(true);
      return;
    }
    start("live", storyId, overridePack);
  }

  function onSession(next: Session<AnyGameState>) {
    const previous = session;
    setSession(next);
    remember(next, previous);
  }

  function loadSave(save: SaveFile) {
    const next = sessionFromSave(save);
    setSelectedStoryId(storyIdOf(next.state));
    setSession(next);
    remember(next, null);
    setSavesOpen(false);
    go(routeForState(next.state));
  }

  function updateStoryLanguage(language: UiSettings["storyLang"]) {
    setSettings({ ...settings, storyLang: language });
    if (!session) return;
    const updatedState: AnyGameState = { ...session.state, story_language: language };
    onSession({ ...session, state: updatedState });
  }

  const continueSave = mostRecentSaveForStory(library, selectedStoryId);
  const editingRecord = editingCustomId ? customRecords.find((r) => r.id === editingCustomId) ?? null : null;

  const activePack = useMemo(() => {
    if (!session || !isPackState(session.state)) return null;
    return resolveStoryPack(session.state.story_id, customPacks) ?? fallbackPackForState(session.state);
  }, [session, customPacks]);

  const activeCustomRecord = useMemo(() => {
    if (!session || !isPackState(session.state)) return null;
    return customRecords.find((r) => r.id === session.state.story_id) ?? null;
  }, [session, customRecords]);

  return (
    <>
      {notice ? <p className="banner" role="status" style={{ margin: "8px 16px" }}>{notice}</p> : null}
      {route === "title" || (!session && route !== "play" && route !== "preview" && route !== "ending") ? (
        <TitleScreen
          settings={settings}
          selectedStoryId={selectedStoryId}
          customPacks={customPacks}
          onSelectStory={(storyId) => setSelectedStoryId(storyId)}
          onOpenCustomModal={(editingId) => {
            setEditingCustomId(editingId ?? null);
            setCustomModalOpen(true);
          }}
          onRenameCustom={(id, nextTitle) => {
            void renameCustomNovel(id, nextTitle).then(async () => {
              setCustomRecords(await listCustomNovels());
            });
          }}
          onDeleteCustom={(id) => {
            void deleteCustomNovel(id).then(async () => {
              const nextRecords = await listCustomNovels();
              setCustomRecords(nextRecords);
              if (selectedStoryId === id) setSelectedStoryId(DEFAULT_STORY_ID);
            });
          }}
          onSettings={(patch) => setSettings({ ...settings, ...patch })}
          onPreview={() => start("preview", DEFAULT_STORY_ID)}
          onBegin={() => begin(selectedStoryId)}
          onContinue={continueSave ? () => loadSave(continueSave) : null}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : null}
      {session && !isPackState(session.state) && (route === "play" || route === "preview") ? (
        <PlayView
          key={session.state.branch_id}
          session={session as Session<GameState>}
          settings={settings}
          apiKey={apiKey}
          journalOpen={journalOpen}
          onSession={onSession}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenSaves={() => setSavesOpen(true)}
          onToggleJournal={() => setJournalOpen((open) => !open)}
          onCloseJournal={() => setJournalOpen(false)}
          onEnding={() => go("ending")}
          onBackToLibrary={() => {
            setSession(null);
            go("title");
          }}
          onNotice={setNotice}
          onUiLanguage={(language) => setSettings({ ...settings, uiLang: language })}
          onStoryLanguage={updateStoryLanguage}
        />
      ) : null}
      {session && isPackState(session.state) && activePack && (route === "play" || route === "preview") ? (
        <PackPlayView
          key={session.state.branch_id}
          pack={activePack}
          chunks={activeCustomRecord?.chunks}
          session={session as Session<PackGameState>}
          settings={settings}
          apiKey={apiKey}
          journalOpen={journalOpen}
          onSession={onSession}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenSaves={() => setSavesOpen(true)}
          onToggleJournal={() => setJournalOpen((open) => !open)}
          onCloseJournal={() => setJournalOpen(false)}
          onEnding={() => go("ending")}
          onBackToLibrary={() => {
            setSession(null);
            go("title");
          }}
          onNotice={setNotice}
          onUiLanguage={(language) => setSettings({ ...settings, uiLang: language })}
          onStoryLanguage={updateStoryLanguage}
        />
      ) : null}
      {session && !isPackState(session.state) && route === "ending" ? (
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
      {session && isPackState(session.state) && activePack && route === "ending" ? (
        <PackEndingView
          pack={activePack}
          state={session.state}
          settings={settings}
          onBack={() => go("play")}
          onAgain={() => {
            setSession(null);
            go("title");
          }}
        />
      ) : null}
      {customModalOpen ? (
        <CustomNovelDialog
          lang={settings.uiLang}
          storyLang={settings.storyLang}
          provider={{
            preset: settings.preset,
            endpoint: settings.endpoint,
            model: settings.model,
            apiKey,
          }}
          editing={editingRecord}
          onClose={() => {
            setCustomModalOpen(false);
            setEditingCustomId(null);
          }}
          onSaved={(record, startImmediately) => {
            setCustomRecords((prev) => [record, ...prev.filter((r) => r.id !== record.id)]);
            setSelectedStoryId(record.id);
            setCustomModalOpen(false);
            setEditingCustomId(null);
            if (startImmediately) {
              begin(record.id, customRecordToStoryPack(record));
            }
          }}
          onNotice={setNotice}
          onOpenSettings={() => setSettingsOpen(true)}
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
            setCustomRecords([]);
            setSelectedStoryId(DEFAULT_STORY_ID);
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
          stories={allStories}
          hasCustomNovel={(id) => customRecords.some((r) => r.id === id)}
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
