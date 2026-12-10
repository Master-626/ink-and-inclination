import { useRef, useState } from "react";
import { t } from "../i18n";
import type { Locale } from "../locale";
import type { ProviderSettings } from "../providers/request";
import { saveCustomNovel } from "../storage/customNovels";
import {
  analyzeNovelChunks,
  chunkNovelText,
  mergeChunkSummariesFallback,
  slugifyId,
  validateNovelSize,
  type ChunkSummary,
  type CustomCharacterInput,
  type CustomNovelRecord,
  type CustomRoleOption,
  type NovelChunk,
} from "../stories/custom";
import { Dialog } from "./Dialog";

export function CustomNovelDialog(props: {
  lang: Locale;
  storyLang: Locale;
  provider: ProviderSettings;
  editing?: CustomNovelRecord | null;
  onClose: () => void;
  onSaved: (record: CustomNovelRecord, startImmediately: boolean) => void;
  onNotice: (text: string) => void;
  onOpenSettings: () => void;
}) {
  const { lang, storyLang, provider, editing } = props;
  const [rawText, setRawText] = useState(editing?.rawText ?? "");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [roleName, setRoleName] = useState(editing?.selectedRole.name ?? "");
  const [roleSummary, setRoleSummary] = useState(editing?.selectedRole.summary ?? "");
  const [suggestedRoles, setSuggestedRoles] = useState<CustomRoleOption[]>(editing?.digest.suggestedRoles ?? []);
  const [settingSummary, setSettingSummary] = useState(editing?.digest.settingSummary ?? "");
  const [toneGuidance, setToneGuidance] = useState(editing?.digest.toneGuidance ?? "");
  const [characters, setCharacters] = useState<CustomCharacterInput[]>(editing?.digest.characters ?? []);
  const [openingScene, setOpeningScene] = useState(editing?.digest.openingScene ?? "");
  const [suggestedActions, setSuggestedActions] = useState<string[]>(editing?.digest.suggestedActions ?? []);

  const [chunks, setChunks] = useState<NovelChunk[]>(editing?.chunks ?? []);
  const [partialSummaries, setPartialSummaries] = useState<Array<ChunkSummary | null>>(editing?.partialMapSummaries ?? []);
  const [analyzing, setAnalyzing] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [errorText, setErrorText] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const sizeCheck = validateNovelSize(rawText);
  const isTooLarge = !sizeCheck.ok && sizeCheck.reason === "too_large";
  const showSizeWarn = sizeCheck.ok && sizeCheck.warn;

  function updateSourceText(nextText: string) {
    setRawText(nextText);
    setErrorText("");
    const check = validateNovelSize(nextText);
    if (check.ok) {
      try {
        const nextChunks = chunkNovelText(nextText);
        setChunks(nextChunks);
        setPartialSummaries(nextChunks.map(() => null));
      } catch {
        setChunks([]);
        setPartialSummaries([]);
      }
    } else {
      setChunks([]);
      setPartialSummaries([]);
    }
  }

  async function handleAnalyze() {
    if (!sizeCheck.ok) {
      setErrorText(isTooLarge ? t(lang, "sizeTooLarge") : "");
      return;
    }
    if (!provider.apiKey) {
      setErrorText(t(lang, "keyMissing"));
      props.onOpenSettings();
      return;
    }
    const preparedChunks = chunks.length > 0 ? chunks : chunkNovelText(rawText);
    if (chunks.length === 0) setChunks(preparedChunks);

    setAnalyzing(true);
    setErrorText("");
    const controller = new AbortController();
    abortRef.current = controller;

    const result = await analyzeNovelChunks({
      chunks: preparedChunks,
      language: storyLang,
      provider,
      partialSummaries,
      signal: controller.signal,
      onProgress: (progress) => {
        setPartialSummaries(progress.partialSummaries);
        if (progress.phase === "map") {
          setProgressText(t(lang, "analyzingChunk", { current: Math.min(progress.completed + 1, progress.total), total: progress.total }));
        } else {
          setProgressText(t(lang, "reducingDigest"));
        }
      },
    });

    setAnalyzing(false);
    setProgressText("");
    if (!result.ok) {
      setPartialSummaries(result.partialSummaries);
      setErrorText(t(lang, "analysisFailedFallback"));
      // Still prefill fallback characters/setting from completed chunks if fields are empty
      const completed = result.partialSummaries.filter((s): s is ChunkSummary => s !== null);
      if (completed.length > 0 && !settingSummary.trim()) {
        const partialDigest = mergeChunkSummariesFallback(completed, title || "Custom Novel");
        if (!title.trim()) setTitle(partialDigest.titleGuess);
        setSettingSummary(partialDigest.settingSummary);
        setCharacters(partialDigest.characters);
        setSuggestedRoles(partialDigest.suggestedRoles);
        if (!roleName.trim() && partialDigest.suggestedRoles[0]) {
          setRoleName(partialDigest.suggestedRoles[0].name);
          setRoleSummary(partialDigest.suggestedRoles[0].summary);
        }
        if (!openingScene.trim()) setOpeningScene(partialDigest.openingScene);
      }
      return;
    }

    const d = result.digest;
    setPartialSummaries(result.partialSummaries);
    if (!title.trim()) setTitle(d.titleGuess);
    setSettingSummary(d.settingSummary);
    setToneGuidance(d.toneGuidance);
    setCharacters(d.characters);
    setSuggestedRoles(d.suggestedRoles);
    if (!roleName.trim() && d.suggestedRoles[0]) {
      setRoleName(d.suggestedRoles[0].name);
      setRoleSummary(d.suggestedRoles[0].summary);
    }
    setOpeningScene(d.openingScene);
    setSuggestedActions(d.suggestedActions);
  }

  function addEmptyCharacter() {
    setCharacters([
      ...characters,
      {
        id: `char_${Date.now().toString(36)}_${characters.length + 1}`,
        name: "",
        role: "",
        voice: "",
        rapport: 50,
        trust: 45,
      },
    ]);
  }

  async function handleSave(startImmediately: boolean) {
    if (isTooLarge) {
      setErrorText(t(lang, "sizeTooLarge"));
      return;
    }
    const finalTitle = title.trim() || "Custom Novel";
    const finalRoleName = roleName.trim() || "Protagonist";
    const finalRoleSummary = roleSummary.trim() || "Stepping into the world of the story.";
    const finalSetting = settingSummary.trim() || "An interactive story world.";
    const finalOpening = openingScene.trim() || `${finalSetting}\n\nYou step into the opening scene, ready to speak and act for yourself.`;
    const cleanedCharacters = characters
      .filter((c) => c.name.trim().length > 0)
      .map((c) => ({
        ...c,
        id: c.id || slugifyId(c.name, "char"),
        name: c.name.trim(),
        role: c.role.trim() || "Character",
        voice: c.voice.trim() || "Distinctive and grounded.",
      }));

    const preparedChunks = rawText.trim()
      ? (chunks.length > 0 ? chunks : chunkNovelText(rawText))
      : [];

    const now = new Date().toISOString();
    const record: CustomNovelRecord = {
      id: editing?.id ?? `custom:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      title: finalTitle,
      createdAt: editing?.createdAt ?? now,
      updatedAt: now,
      rawText,
      chunks: preparedChunks,
      partialMapSummaries: partialSummaries,
      digest: {
        titleGuess: finalTitle,
        settingSummary: finalSetting,
        toneGuidance: toneGuidance.trim() || "Stay faithful to the world, character voices, and player agency.",
        characters: cleanedCharacters,
        suggestedRoles: suggestedRoles.length > 0
          ? suggestedRoles
          : [{ id: slugifyId(finalRoleName, "role"), name: finalRoleName, summary: finalRoleSummary }],
        openingScene: finalOpening,
        suggestedActions: suggestedActions.length > 0
          ? suggestedActions
          : ["Look around and speak to whoever is nearby.", "Ask what has just happened."],
      },
      selectedRole: {
        id: slugifyId(finalRoleName, "role"),
        name: finalRoleName,
        summary: finalRoleSummary,
      },
      language: storyLang,
    };

    const res = await saveCustomNovel(record);
    if (!res.ok) {
      setErrorText(t(lang, "customQuotaError"));
      return;
    }
    props.onNotice(t(lang, "customSaved"));
    props.onSaved(record, startImmediately);
  }

  const hasPartialProgress = partialSummaries.some((s) => s !== null) && partialSummaries.some((s) => s === null);

  return (
    <Dialog title={t(lang, "bringYourOwnNovel")} closeLabel={t(lang, "close")} onClose={props.onClose}>
      <div className="stack" data-testid="custom-novel-dialog">
        <p className="note">{t(lang, "customPrivacyNote")}</p>

        <div className="row-actions">
          <label className="secondary file-btn">
            {t(lang, "uploadNovelFile")}
            <input
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              className="sr-only"
              data-testid="custom-file-input"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                void file.text().then((content) => {
                  updateSourceText(content);
                  if (!title.trim()) {
                    setTitle(file.name.replace(/\.(txt|md)$/i, ""));
                  }
                });
              }}
            />
          </label>
          <span className="hint" data-testid="custom-char-count">{t(lang, "charCount", { count: rawText.length.toLocaleString() })}</span>
          {chunks.length > 0 ? <span className="hint">{t(lang, "chunkCountLabel", { count: chunks.length })}</span> : null}
        </div>

        <label>
          {t(lang, "pasteNovel")}
          <textarea
            rows={5}
            value={rawText}
            data-testid="custom-raw-text"
            onChange={(event) => updateSourceText(event.target.value)}
            placeholder="Chapter 1..."
          />
        </label>

        {showSizeWarn ? <p className="banner" role="status" data-testid="custom-size-warn">{t(lang, "sizeWarn")}</p> : null}
        {isTooLarge ? <p className="alert" role="alert" data-testid="custom-size-error">{t(lang, "sizeTooLarge")}</p> : null}

        <div className="row-actions">
          {analyzing ? (
            <>
              <span className="hint" role="status">{progressText}</span>
              <button type="button" className="secondary" data-testid="cancel-analyze" onClick={() => abortRef.current?.abort()}>
                {t(lang, "cancelAnalysis")}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="secondary"
              data-testid="analyze-novel"
              disabled={!sizeCheck.ok}
              onClick={() => void handleAnalyze()}
            >
              {hasPartialProgress ? t(lang, "resumeAnalysis") : t(lang, "analyzeNovel")}
            </button>
          )}
        </div>

        {errorText ? <p className="alert" role="alert">{errorText}</p> : null}
        <p className="hint">{t(lang, "manualEntryHint")}</p>

        <label>
          {t(lang, "customTitleLabel")}
          <input type="text" value={title} data-testid="custom-title-input" onChange={(event) => setTitle(event.target.value)} />
        </label>

        {suggestedRoles.length > 0 ? (
          <div className="stack">
            <span className="hint">{t(lang, "playableRoleLabel")}</span>
            <div className="chip-row">
              {suggestedRoles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  className="chip"
                  aria-pressed={roleName === role.name}
                  onClick={() => {
                    setRoleName(role.name);
                    setRoleSummary(role.summary);
                  }}
                >
                  {role.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <label>
          {t(lang, "playableRoleLabel")}
          <input type="text" value={roleName} data-testid="custom-role-input" onChange={(event) => setRoleName(event.target.value)} />
        </label>

        <label>
          {t(lang, "roleSummaryLabel")}
          <input type="text" value={roleSummary} onChange={(event) => setRoleSummary(event.target.value)} />
        </label>

        <label>
          {t(lang, "worldSummaryLabel")}
          <textarea rows={3} value={settingSummary} data-testid="custom-setting-input" onChange={(event) => setSettingSummary(event.target.value)} />
        </label>

        <div className="stack">
          <div className="dialog-head">
            <span>{t(lang, "keyCharactersLabel")}</span>
            <button type="button" className="ghost" onClick={addEmptyCharacter}>{t(lang, "addCharacter")}</button>
          </div>
          {characters.map((char, idx) => (
            <div key={char.id || idx} className="custom-char-row">
              <input
                type="text"
                aria-label={t(lang, "charNameLabel")}
                placeholder={t(lang, "charNameLabel")}
                value={char.name}
                onChange={(event) => setCharacters(characters.map((c, i) => i === idx ? { ...c, name: event.target.value } : c))}
              />
              <input
                type="text"
                aria-label={t(lang, "charRoleLabel")}
                placeholder={t(lang, "charRoleLabel")}
                value={char.role}
                onChange={(event) => setCharacters(characters.map((c, i) => i === idx ? { ...c, role: event.target.value } : c))}
              />
              <input
                type="text"
                aria-label={t(lang, "charVoiceLabel")}
                placeholder={t(lang, "charVoiceLabel")}
                value={char.voice}
                onChange={(event) => setCharacters(characters.map((c, i) => i === idx ? { ...c, voice: event.target.value } : c))}
              />
              <button
                type="button"
                className="ghost"
                onClick={() => setCharacters(characters.filter((_, i) => i !== idx))}
              >
                {t(lang, "removeCharacter")}
              </button>
            </div>
          ))}
        </div>

        <label>
          {t(lang, "openingSceneLabel")}
          <textarea rows={4} value={openingScene} data-testid="custom-opening-input" onChange={(event) => setOpeningScene(event.target.value)} />
        </label>

        <div className="row-actions">
          <button
            type="button"
            className="secondary"
            data-testid="save-custom-novel"
            disabled={isTooLarge || analyzing}
            onClick={() => void handleSave(false)}
          >
            {t(lang, "saveCustomNovel")}
          </button>
          <button
            type="button"
            className="primary"
            data-testid="start-custom-novel"
            disabled={isTooLarge || analyzing}
            onClick={() => void handleSave(true)}
          >
            {t(lang, "startCustomNovel")}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
