import { useEffect, useRef, useState } from "react";
import { extractJsonObject, extractStreamingNarration } from "../engine/parse";
import { t } from "../i18n";
import { isCjk, pick, type Locale } from "../locale";
import { ProviderRequestError, streamChat } from "../providers/client";
import type { FailureCode } from "../providers/request";
import type { UiSettings } from "../storage/settings";
import type { NovelChunk } from "../stories/custom";
import {
  applyPackTurn,
  commitPackMemory,
  packResponseStillCurrent,
  packSummaryWindow,
  parsePackOutput,
  retargetPackBranch,
  validatePackMemory,
} from "../stories/engine";
import { PACK_MEMORY_SYSTEM_PROMPT, buildPackMemoryPrompt, buildPackSystemPrompt, buildPackTurnPrompt } from "../stories/prompts";
import type { PackGameState, StoryPack } from "../stories/types";
import { ornamentStyle } from "./ArtSlot";
import { LanguagePicker } from "./LanguagePicker";
import { PackJournal } from "./PackJournal";
import type { Session } from "./session";

export function PackPlayView(props: {
  pack: StoryPack;
  chunks?: readonly NovelChunk[];
  session: Session<PackGameState>;
  settings: UiSettings;
  apiKey: string;
  journalOpen: boolean;
  onSession: (session: Session<PackGameState>) => void;
  onOpenSettings: () => void;
  onOpenSaves: () => void;
  onToggleJournal: () => void;
  onCloseJournal: () => void;
  onEnding: () => void;
  onBackToLibrary: () => void;
  onNotice: (text: string) => void;
  onUiLanguage: (language: Locale) => void;
  onStoryLanguage: (language: Locale) => void;
}) {
  const { pack, chunks, session, settings } = props;
  const { state } = session;
  const lang = settings.uiLang;
  const storyLang = state.story_language;
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [streaming, setStreaming] = useState("");
  const [error, setError] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const tokenRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const prose = isCjk(storyLang) ? "prose zh" : "prose";
  const opening = pick(pack.opening, storyLang);
  const initialChips = pack.suggestedActions[storyLang]?.length
    ? [...pack.suggestedActions[storyLang]]
    : [...pack.suggestedActions.en];
  const chips = state.pending_suggestions.length
    ? state.pending_suggestions
    : state.turn === 0
      ? initialChips
      : [];

  useEffect(() => () => {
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
    if (!action || busy || state.ending) return;
    setError("");
    setBusy(true);
    const snapshot = { revision: state.revision, branch_id: state.branch_id };
    const token = tokenRef.current + 1;
    tokenRef.current = token;
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (!props.apiKey) {
        setError(t(lang, "keyMissing"));
        props.onOpenSettings();
        return;
      }
      const raw = await streamChat({
        settings: {
          preset: settings.preset,
          endpoint: settings.endpoint,
          model: settings.model,
          apiKey: props.apiKey,
        },
        messages: [
          { role: "system", content: buildPackSystemPrompt(pack) },
          {
            role: "user",
            content: buildPackTurnPrompt({
              pack,
              state,
              playerAction: action,
              dialoguePolish: settings.dialoguePolish,
              chunks,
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
      if (tokenRef.current !== token) return;
      if (!packResponseStillCurrent(snapshot, sessionRef.current.state)) {
        setError(t(lang, "stale"));
        return;
      }
      const parsed = parsePackOutput(raw);
      if (!parsed.ok) {
        setError(`${t(lang, "invalidReply")} ${parsed.error}`);
        return;
      }
      const applied = applyPackTurn(sessionRef.current.state, parsed.value, action);
      if (!applied.ok) {
        setError(`${t(lang, "invalidReply")} ${applied.errors.join(" ")}`);
        return;
      }
      let next = applied.state;
      const window = packSummaryWindow(next);
      if (window && props.apiKey) {
        try {
          const memoryRaw = await streamChat({
            settings: {
              preset: settings.preset,
              endpoint: settings.endpoint,
              model: settings.model,
              apiKey: props.apiKey,
            },
            messages: [
              { role: "system", content: PACK_MEMORY_SYSTEM_PROMPT },
              {
                role: "user",
                content: buildPackMemoryPrompt({
                  state: next,
                  fromTurn: window.fromTurn,
                  throughTurn: window.throughTurn,
                }),
              },
            ],
            maxTokens: 900,
            jsonMode: true,
            signal: controller.signal,
            onText: () => undefined,
          });
          const jsonText = extractJsonObject(memoryRaw);
          if (jsonText && tokenRef.current === token && packResponseStillCurrent(snapshot, sessionRef.current.state)) {
            const validated = validatePackMemory(next, JSON.parse(jsonText) as unknown, window);
            if (validated.ok) next = commitPackMemory(next, validated.memory);
          }
        } catch {
          /* Keep previous memory. */
        }
      }
      if (tokenRef.current !== token || !packResponseStillCurrent(snapshot, sessionRef.current.state)) {
        setError(t(lang, "stale"));
        return;
      }
      const undo = [...sessionRef.current.undo, sessionRef.current.state].slice(-8);
      props.onSession({ state: next, undo });
      setDraft("");
      setStreaming("");
      if (next.ending) props.onEnding();
    } catch (err) {
      if (tokenRef.current !== token) return;
      if (err instanceof ProviderRequestError) setError(failureText(err.code));
      else setError(t(lang, "corsBody"));
    } finally {
      if (tokenRef.current === token) setBusy(false);
    }
  }

  function undo() {
    const previous = session.undo.at(-1);
    if (!previous) {
      props.onNotice(t(lang, "noUndo"));
      return;
    }
    tokenRef.current += 1;
    abortRef.current?.abort();
    setBusy(false);
    setStreaming("");
    props.onSession({ state: retargetPackBranch(previous), undo: session.undo.slice(0, -1) });
  }

  const liveNarration = extractStreamingNarration(streaming);

  return (
    <div
      className="play-shell"
      data-testid="play-screen"
      data-story-id={pack.id}
      style={{ ["--scene-art" as string]: "none" }}
    >
      <header className="topbar">
        <div>
          <p className="eyebrow">
            {t(lang, "live")} · {t(lang, "turn")} {state.turn} · {t(lang, "playingAs")}: {pick(pack.playerRole.name, storyLang)}
          </p>
          <h1 style={{ margin: 0, fontSize: "1.4rem" }}>{pick(pack.title, storyLang)}</h1>
          <p className="hint" style={{ margin: 0 }}>{state.location}</p>
        </div>
        <div className="top-actions">
          <LanguagePicker compact label={t(lang, "interfaceLabel")} value={lang} testId="play-ui-lang" onChange={props.onUiLanguage} />
          <LanguagePicker compact label={t(lang, "storyLabel")} value={storyLang} testId="play-story-lang" onChange={props.onStoryLanguage} />
          <button type="button" className="ghost" onClick={props.onBackToLibrary}>{t(lang, "backToLibrary")}</button>
          <button type="button" className="ghost" onClick={undo}>{t(lang, "undo")}</button>
          <button type="button" className="ghost" onClick={props.onToggleJournal}>{t(lang, "journal")}</button>
          <button type="button" className="ghost" onClick={props.onOpenSaves}>{t(lang, "saves")}</button>
          <button type="button" className="ghost" onClick={props.onOpenSettings}>{t(lang, "settings")}</button>
        </div>
      </header>
      <div className="play-grid">
        <nav className="rail" aria-label={t(lang, "arcBeatsLabel")}>
          <p className="eyebrow">{t(lang, "arcBeatsLabel")}</p>
          {state.beats.length > 0 ? (
            <ol>
              {state.beats.map((beat) => {
                const def = pack.beats?.find((b) => b.id === beat.id);
                const label = def ? pick(def.title, storyLang) : beat.title;
                const statusLabel = beat.status === "reached"
                  ? t(lang, "beatReached")
                  : beat.status === "altered"
                    ? t(lang, "beatAltered")
                    : beat.status === "skipped"
                      ? t(lang, "beatSkipped")
                      : t(lang, "beatPending");
                return (
                  <li key={beat.id} aria-current={beat.status === "pending" ? undefined : "step"}>
                    <strong>{label}</strong>
                    <small>{statusLabel}</small>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="hint">{pick(pack.setting, storyLang)}</p>
          )}
        </nav>
        <section className="reader ornament" style={ornamentStyle()}>
          <div className="reader-scroll" ref={scroller}>
            <p className="hint">{t(lang, "sceneLabel")}: {state.scene_summary}</p>
            <article className={isCjk(storyLang) ? "prose zh" : "prose dropcap"} data-testid="prologue">
              {opening.split(/\n\n+/).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
            </article>
            {state.history.map((turn, index) => (
              <article key={`${turn.turn}-${index}`} className="turn" data-testid="turn">
                <p className="fleuron" aria-hidden="true">❦</p>
                <p className="action"><span className="you">{t(lang, "you")}</span>{turn.player_action}</p>
                <div className={prose} data-testid="turn-narration">
                  {turn.narration.split(/\n\n+/).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
                </div>
              </article>
            ))}
            {busy ? (
              <article className={prose} aria-live="polite">
                {liveNarration ? liveNarration.split(/\n\n+/).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>) : <p>{t(lang, "writing")}</p>}
              </article>
            ) : null}
            {error ? <p className="alert" role="alert">{error}</p> : null}
          </div>
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            {chips.length > 0 && !state.ending ? (
              <div className="chip-row" aria-label={t(lang, "suggestions")}>
                {chips.map((chip) => (
                  <button key={chip} type="button" className="chip" onClick={() => setDraft(chip)}>{chip}</button>
                ))}
              </div>
            ) : null}
            <label className="sr-only" htmlFor="composer">{t(lang, "packPlaceholder")}</label>
            <textarea
              id="composer"
              data-testid="composer"
              value={draft}
              disabled={Boolean(state.ending)}
              placeholder={t(lang, "packPlaceholder")}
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
                <button type="submit" className="primary" data-testid="send" disabled={!draft.trim() || Boolean(state.ending)}>{t(lang, "send")}</button>
              )}
              {error && !busy ? <button type="button" className="ghost" onClick={() => void submit()}>{t(lang, "retry")}</button> : null}
              <span className="hint">{t(lang, "sendHint")}</span>
            </div>
          </form>
        </section>
        <aside className="journal-desk">
          <PackJournal pack={pack} state={state} settings={settings} />
        </aside>
      </div>
      {props.journalOpen ? (
        <div className="overlay" onMouseDown={props.onCloseJournal}>
          <div className="dialog" role="dialog" aria-modal="true" aria-label={t(lang, "journal")} onMouseDown={(event) => event.stopPropagation()}>
            <div className="dialog-head">
              <h2>{t(lang, "journal")}</h2>
              <button type="button" className="ghost" onClick={props.onCloseJournal}>{t(lang, "close")}</button>
            </div>
            <PackJournal pack={pack} state={state} settings={settings} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
