import { useState } from "react";
import { t } from "../i18n";
import { ProviderRequestError, streamChat } from "../providers/client";
import { PRESETS, PRESET_IDS, type PresetId } from "../providers/request";
import { forgetSecret, readSecret, writeSecret, type UiSettings } from "../storage/settings";
import { Dialog } from "./Dialog";

export function SettingsDialog(props: {
  settings: UiSettings;
  onClose: () => void;
  onSave: (settings: UiSettings, apiKey: string) => void;
  onForget: () => void;
  onDelete: () => void;
}) {
  const lang = props.settings.uiLang;
  const [form, setForm] = useState<UiSettings>(props.settings);
  const [apiKey, setApiKey] = useState(() => readSecret(props.settings.preset, props.settings.endpoint));
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState("");
  const [testing, setTesting] = useState(false);

  function choosePreset(preset: PresetId) {
    const defaults = PRESETS[preset];
    const endpoint = defaults.endpoint;
    setForm({ ...form, preset, endpoint, model: defaults.model });
    setApiKey(readSecret(preset, endpoint));
  }

  async function testConnection() {
    setTesting(true);
    setStatus(t(lang, "testing"));
    const controller = new AbortController();
    try {
      await streamChat({
        settings: { preset: form.preset, endpoint: form.endpoint, model: form.model, apiKey },
        messages: [
          { role: "user", content: 'Reply with the JSON object {"ok":true} and nothing else.' },
        ],
        maxTokens: 64,
        jsonMode: true,
        signal: controller.signal,
        onText: () => undefined,
      });
      setStatus(t(lang, "connectionOk"));
    } catch (error) {
      const code = error instanceof ProviderRequestError ? error.code : "network";
      const detail = code === "network" ? t(lang, "corsBody") : t(lang, code === "abort" ? "aborted" : code === "unauthorized" ? "unauthorized" : code === "forbidden" ? "forbidden" : code === "rate" ? "rate" : code === "bad_request" ? "badRequest" : code === "empty" ? "emptyReply" : "serverError");
      setStatus(`${t(lang, "connectionFail")} ${detail}`);
    } finally {
      setTesting(false);
    }
  }

  const presetLink = PRESETS[form.preset].keyUrl;

  return (
    <Dialog title={t(lang, "settings")} closeLabel={t(lang, "close")} onClose={props.onClose}>
      <p className="note">{t(lang, "privacyBody")}</p>
      <div className="preset-grid" role="radiogroup" aria-label={t(lang, "provider")}>
        {PRESET_IDS.map((id) => (
          <button key={id} type="button" className="ghost" role="radio" aria-checked={form.preset === id} onClick={() => choosePreset(id)}>
            {id === "openai" ? "OpenAI" : id === "deepseek" ? "DeepSeek" : id === "openrouter" ? "OpenRouter" : id === "gemini" ? "Gemini" : lang === "zh" ? "自定义" : "Custom"}
          </button>
        ))}
      </div>
      <label>
        {t(lang, "endpoint")}
        <input value={form.endpoint} onChange={(event) => setForm({ ...form, endpoint: event.target.value })} autoComplete="off" spellCheck={false} />
      </label>
      <label>
        {t(lang, "model")}
        <input value={form.model} onChange={(event) => setForm({ ...form, model: event.target.value })} autoComplete="off" spellCheck={false} />
      </label>
      <label>
        {t(lang, "apiKey")}
        <input
          type={show ? "text" : "password"}
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          data-testid="api-key"
        />
      </label>
      <div className="row-actions">
        <button type="button" className="ghost" onClick={() => setShow((value) => !value)}>{show ? t(lang, "hideKey") : t(lang, "showKey")}</button>
        {presetLink ? <a href={presetLink} target="_blank" rel="noreferrer">{t(lang, "getKey")}</a> : null}
      </div>
      <p className="hint">{t(lang, "keyHelp")}</p>
      {form.preset === "custom" ? <p className="hint">{t(lang, "customHint")}</p> : null}
      <label>
        <input type="checkbox" checked={form.showNumbers} onChange={(event) => setForm({ ...form, showNumbers: event.target.checked })} /> {t(lang, "showNumbers")}
      </label>
      <label>
        <input type="checkbox" checked={form.dialoguePolish} onChange={(event) => setForm({ ...form, dialoguePolish: event.target.checked })} /> {t(lang, "dialoguePolish")}
      </label>
      <p className="hint">{t(lang, "polishNote")}</p>
      <div className="row-actions">
        <button
          type="button"
          className="primary"
          onClick={() => {
            if (apiKey.trim()) writeSecret(form.preset, form.endpoint, apiKey.trim());
            props.onSave(form, apiKey.trim());
          }}
        >
          {t(lang, "saveSettings")}
        </button>
        <button type="button" className="secondary" onClick={() => void testConnection()} disabled={testing || !apiKey.trim() || !form.model.trim()}>
          {testing ? t(lang, "testing") : t(lang, "testConnection")}
        </button>
      </div>
      {status ? <p role="status">{status}</p> : null}
      <div className="row-actions">
        <button
          type="button"
          className="ghost"
          onClick={() => {
            if (!window.confirm(t(lang, "confirmForget"))) return;
            forgetSecret();
            setApiKey("");
            props.onForget();
          }}
        >
          {t(lang, "forgetKey")}
        </button>
        <button
          type="button"
          className="ghost"
          onClick={() => {
            if (!window.confirm(t(lang, "confirmDelete"))) return;
            props.onDelete();
          }}
        >
          {t(lang, "deleteData")}
        </button>
      </div>
      <p className="hint">{t(lang, "originNote")}</p>
    </Dialog>
  );
}
