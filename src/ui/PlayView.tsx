import { useEffect, useMemo, useRef, useState } from "react";
import { buildWorkingContext, responseStillCurrent } from "../engine/context";
import { extractJsonObject, extractStreamingNarration, parseModelOutput } from "../engine/parse";
import { commitMemory, summaryWindow, validateMemory } from "../engine/memory";
import { applyTurn } from "../engine/reducer";
import { retargetBranch } from "../engine/initial";
import { CHAPTER_BY_ID, LOCATIONS, PROLOGUE } from "../story/chapters";
import { artUrl, portraitForTurn, sceneForState } from "../story/art";
import { OPENING_SUGGESTIONS, demoResponse } from "../story/demo";
import { isCjk, pick, type Locale } from "../locale";
import { ArtSlotView, ornamentStyle } from "./ArtSlot";
import { LanguagePicker } from "./LanguagePicker";
import { MEMORY_SYSTEM_PROMPT, STORY_SYSTEM_PROMPT, buildMemoryPrompt, buildTurnPrompt } from "../story/prompts";
import { t } from "../i18n";
import { ProviderRequestError, streamChat } from "../providers/client";
import type { FailureCode } from "../providers/request";
import type { UiSettings } from "../storage/settings";
import { Journal } from "./Journal";
import type { Session } from "./session";

export function PlayView(props: {
  session: Session;
  settings: UiSettings;
  apiKey: string;
  journalOpen: boolean;
  onSession: (session: Session) => void;
  onOpenSettings: () => void;
  onOpenSaves: () => void;
  onToggleJournal: () => void;
  onCloseJournal: () => void;
  onEnding: () => void;
  onBackToLibrary?: () => void;
  onNotice: (text: string) => void;
  onUiLanguage: (language: Locale) => void;
  onStoryLanguage: (language: Locale) => void;
}) {
  const { state } = props.session;
  const lang = props.settings.uiLang;
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [streaming, setStreaming] = useState("");
  const [error, setError] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const sessionRef = useRef(props.session);
  sessionRef.current = props.session;
  const tokenRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const chapter = CHAPTER_BY_ID[state.chapter_id];
  const storyLang = state.story_language;
  const title = chapter ? pick(chapter.title, storyLang) : state.chapter_id;
  const place = LOCATIONS[state.location_id] ? pick(LOCATIONS[state.location_id], storyLang) : state.location_id;
  const prose = isCjk(storyLang) ? "prose zh" : "prose";
  const previewDone = state.mode === "preview" && state.turn >= 3;
  const chips = state.pending_suggestions.length
    ? state.pending_suggestions
    : state.turn === 0
      ? [...OPENING_SUGGESTIONS[state.story_language]]
      : [];

  useEffect(() => () => {
    // Loading/undoing a save remounts this view with a fresh branch.
    tokenRef.current += 1;
    abortRef.current?.abort();
  }, []);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const nearBottom = node.scrollHeight - node.scrollTop - node.clientHeight < 160;
    if (nearBottom || state.turn < 2) node.scrollTop = node.scrollHeight;
  }, [state.turn, streaming, error]);

  function failureText(code: FailureCode): string {
    if (code === "network") return t(lang, "corsBody");
    if (code === "unauthorized") return t(lang, "unauthorized");
    if (code === "forbidden") return t(lang, "forbidden");
    if (code === "rate") return t(lang, "rate");
    if (code === "bad_request") return t(lang, "badRequest");
    if (code === "empty") return t(lang, "emptyReply");
    if (code === "abort") return t(lang, "aborted");
    return t(lang, "serverError");
  }

  async function submit() {
    const action = draft.trim();
    if (!action || busy || previewDone || state.ending_id) return;
    setError("");
    setBusy(true);
    const snapshot = { revision: state.revision, branch_id: state.branch_id };
    const token = tokenRef.current + 1;
    tokenRef.current = token;
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      let raw = "";
      if (state.mode === "preview") {
        raw = JSON.stringify(demoResponse(state, action));
      } else {
        if (!props.apiKey) {
          setError(t(lang, "keyMissing"));
          props.onOpenSettings();
          return;
        }
        const context = buildWorkingContext(state);
        raw = await streamChat({
          settings: {
            preset: props.settings.preset,
            endpoint: props.settings.endpoint,
            model: props.settings.model,
            apiKey: props.apiKey,
          },
          messages: [
            { role: "system", content: STORY_SYSTEM_PROMPT },
            {
              role: "user",
              content: buildTurnPrompt({
                mode: state.turn === 0 ? "opening" : "action",
                state,
                context,
                playerAction: action,
                dialoguePolish: props.settings.dialoguePolish,
              }),
            },
          ],
          maxTokens: 2500,
          jsonMode: true,
          signal: controller.signal,
          onText: (full) => {
            if (tokenRef.current === token) setStreaming(full);
          },
        });
      }
      if (tokenRef.current !== token) return;
      if (!responseStillCurrent(snapshot, sessionRef.current.state)) {
        setError(t(lang, "stale"));
        return;
      }
      const parsed = parseModelOutput(raw);
      if (!parsed.ok) {
        setError(`${t(lang, "invalidReply")} ${parsed.error}`);
        return;
      }
      const applied = applyTurn(sessionRef.current.state, parsed.value, action);
      if (!applied.ok) {
        setError(`${t(lang, "invalidReply")} ${applied.errors.join(" ")}`);
        return;
      }
      let next = applied.state;
      const window = summaryWindow(next, state.chapter_id);
      if (window && next.mode === "live" && props.apiKey) {
        try {
          const memoryRaw = await streamChat({
            settings: {
              preset: props.settings.preset,
              endpoint: props.settings.endpoint,
              model: props.settings.model,
              apiKey: props.apiKey,
            },
            messages: [
              { role: "system", content: MEMORY_SYSTEM_PROMPT },
              {
                role: "user",
                content: buildMemoryPrompt({
                  state: next,
                  fromTurn: window.fromTurn,
                  throughTurn: window.throughTurn,
                  closedTurns: next.history.filter((turn) => turn.turn >= window.fromTurn && turn.turn <= window.throughTurn),
                }),
              },
            ],
            maxTokens: 900,
            jsonMode: true,
            signal: controller.signal,
            onText: () => undefined,
          });
          const jsonText = extractJsonObject(memoryRaw);
          if (jsonText && tokenRef.current === token && responseStillCurrent(snapshot, sessionRef.current.state)) {
            const validated = validateMemory(next, JSON.parse(jsonText) as unknown, window);
            if (validated.ok) next = commitMemory(next, validated.memory);
          }
        } catch {
          /* Keep the previous memory. The turn itself stands. */
        }
      }
      if (tokenRef.current !== token || !responseStillCurrent(snapshot, sessionRef.current.state)) {
        setError(t(lang, "stale"));
        return;
      }
      const undo = [...sessionRef.current.undo, sessionRef.current.state].slice(-8);
      props.onSession({ state: next, undo });
      setDraft("");
      setStreaming("");
      if (next.ending_id) props.onEnding();
    } catch (error) {
      if (tokenRef.current !== token) return;
      if (error instanceof ProviderRequestError) setError(failureText(error.code));
      else setError(t(lang, "corsBody"));
    } finally {
      if (tokenRef.current === token) setBusy(false);
    }
  }

  function undo() {
    const previous = props.session.undo.at(-1);
    if (!previous) {
      props.onNotice(t(lang, "noUndo"));
      return;
    }
    tokenRef.current += 1;
    abortRef.current?.abort();
    setBusy(false);
    setStreaming("");
    props.onSession({ state: retargetBranch(previous), undo: props.session.undo.slice(0, -1) });
  }

  const liveNarration = extractStreamingNarration(streaming);
  const showPrologue = state.history.every((turn) => turn.chapter_id !== "ch01") || state.history.length === 0 || state.history[0]?.chapter_id === "ch01";
  const scene = useMemo(() => sceneForState(state), [state]);
  const sceneUrl = artUrl(scene);
  useEffect(() => {
    if (!sceneUrl) return;
    const image = new Image();
    image.src = sceneUrl;
  }, [sceneUrl]);

  return (
    <div
      className="play-shell"
      data-testid="play-screen"
      style={{ ["--scene-art" as string]: sceneUrl ? `url("${sceneUrl}")` : "none" }}
    >
      <header className="topbar">
        <div>
          <p className="eyebrow">{state.mode === "preview" ? t(lang, "previewWord") : t(lang, "live")} · {t(lang, "chapter")} {chapter?.number ?? ""}</p>
          <h1 style={{ margin: 0, fontSize: "1.4rem" }}>{title}</h1>
          <p className="hint" style={{ margin: 0 }}>{place}</p>
        </div>
        <div className="top-actions">
          <LanguagePicker compact label={t(lang, "interfaceLabel")} value={lang} testId="play-ui-lang" onChange={props.onUiLanguage} />
          <LanguagePicker compact label={t(lang, "storyLabel")} value={storyLang} testId="play-story-lang" onChange={props.onStoryLanguage} />
          {props.onBackToLibrary ? (
            <button type="button" className="ghost" onClick={props.onBackToLibrary}>{t(lang, "backToLibrary")}</button>
          ) : null}
          <button type="button" className="ghost" onClick={undo}>{t(lang, "undo")}</button>
          <button type="button" className="ghost" onClick={props.onToggleJournal}>{t(lang, "journal")}</button>
          <button type="button" className="ghost" onClick={props.onOpenSaves}>{t(lang, "saves")}</button>
          <button type="button" className="ghost" onClick={props.onOpenSettings}>{t(lang, "settings")}</button>
        </div>
      </header>
      <div className="play-grid">
        <nav className="rail" aria-label={t(lang, "chapter")}>
          <ol>
            {Object.values(CHAPTER_BY_ID).map((item) => (
              <li key={item.id} aria-current={item.id === state.chapter_id ? "step" : undefined}>
                <strong>{item.number}. {pick(item.title, storyLang)}</strong>
                <small>{item.source}</small>
              </li>
            ))}
          </ol>
        </nav>
        <section className="reader ornament" style={ornamentStyle()}>
          <div className="reader-scroll" ref={scroller}>
            {state.mode === "preview" ? <p className="banner">{t(lang, "previewBanner")}</p> : null}
            {chapter ? <p className="hint">{t(lang, "concern")}: {pick(chapter.concern, storyLang)}</p> : null}
            {showPrologue ? (
              <article className={isCjk(storyLang) ? "prose zh" : "prose dropcap"} data-testid="prologue">
                {pick(PROLOGUE, storyLang).split(/\n\n/).map((paragraph) => <p key={paragraph.slice(0, 20)}>{paragraph}</p>)}
              </article>
            ) : null}
            {state.history.map((turn, index) => {
              const previous = state.history[index - 1];
              const heading = !previous || previous.chapter_id !== turn.chapter_id;
              const chapterTitle = CHAPTER_BY_ID[turn.chapter_id];
              return (
                <article key={`${turn.turn}-${index}`} className="turn" data-testid="turn">
                  {heading && chapterTitle ? <h2>{pick(chapterTitle.title, storyLang)}</h2> : null}
                  {index > 0 ? <p className="fleuron" aria-hidden="true">❦</p> : null}
                  <p className="action"><span className="you">{t(lang, "you")}</span>{turn.player_action}</p>
                  <div className="dialogue-row">
                    {index === state.history.length - 1 ? (
                      <ArtSlotView
                        slot={portraitForTurn(`${turn.player_action}\n${turn.narration}`, state.present)}
                        alt=""
                        className="dialogue-portrait"
                        loading="eager"
                      />
                    ) : null}
                    <div className={prose} data-testid="turn-narration">
                      {turn.narration.split(/\n\n+/).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
                    </div>
                  </div>
                </article>
              );
            })}
            {busy ? (
              <article className={prose} aria-live="polite">
                {liveNarration ? liveNarration.split(/\n\n+/).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>) : <p>{t(lang, "writing")}</p>}
              </article>
            ) : null}
            {error ? <p className="alert" role="alert">{error}</p> : null}
            {previewDone ? (
              <div className="banner">
                <p>{t(lang, "previewDone")}</p>
                <button type="button" className="primary" onClick={props.onOpenSettings}>{t(lang, "connectKey")}</button>
              </div>
            ) : null}
          </div>
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            {chips.length > 0 && !previewDone ? (
              <div className="chip-row" aria-label={t(lang, "suggestions")}>
                {chips.map((chip) => (
                  <button key={chip} type="button" className="chip" onClick={() => setDraft(chip)}>{chip}</button>
                ))}
              </div>
            ) : null}
            <label className="sr-only" htmlFor="composer">{t(lang, "placeholder")}</label>
            <textarea
              id="composer"
              data-testid="composer"
              value={draft}
              disabled={previewDone || Boolean(state.ending_id)}
              placeholder={t(lang, "placeholder")}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                  event.preventDefault();
                  void submit();
                }
              }}
            />
            <div className="row-actions">
              {busy ? (
                <button type="button" className="secondary" onClick={() => { tokenRef.current += 1; abortRef.current?.abort(); }}>{t(lang, "stop")}</button>
              ) : (
                <button type="submit" className="primary" data-testid="send" disabled={!draft.trim() || previewDone}>{t(lang, "send")}</button>
              )}
              {error && !busy ? <button type="button" className="ghost" onClick={() => void submit()}>{t(lang, "retry")}</button> : null}
              <span className="hint">{t(lang, "sendHint")}</span>
            </div>
          </form>
        </section>
        <aside className="journal-desk">
          <Journal state={state} settings={props.settings} />
        </aside>
      </div>
      {props.journalOpen ? (
        <div className="overlay" onMouseDown={props.onCloseJournal}>
          <div className="dialog" role="dialog" aria-modal="true" aria-label={t(lang, "journal")} onMouseDown={(event) => event.stopPropagation()}>
            <div className="dialog-head">
              <h2>{t(lang, "journal")}</h2>
              <button type="button" className="ghost" onClick={props.onCloseJournal}>{t(lang, "close")}</button>
            </div>
            <Journal state={state} settings={props.settings} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
