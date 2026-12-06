import { detectLocale, normalizeLocale, type Locale } from "../locale";
import { migrateModel, PRESETS, type PresetId } from "../providers/request";
import { SECRET_KEY, SETTINGS_KEY } from "./saves";

export type UiLang = Locale;
export type ThemeName = "day" | "night";

export interface UiSettings {
  preset: PresetId;
  endpoint: string;
  model: string;
  uiLang: UiLang;
  storyLang: Locale;
  theme: ThemeName;
  showNumbers: boolean;
  dialoguePolish: boolean;
}

export interface SecretRecord {
  v: 1;
  preset: PresetId;
  endpoint: string;
  apiKey: string;
}

export function defaultSettings(): UiSettings {
  return {
    preset: "gemini",
    endpoint: PRESETS.gemini.endpoint,
    model: PRESETS.gemini.model,
    uiLang: "en",
    storyLang: "en",
    theme: "day",
    showNumbers: false,
    dialoguePolish: false,
  };
}

export function loadSettings(language?: string): UiSettings {
  const fallback = defaultSettings();
  const detected = detectLocale(language ?? (typeof navigator === "undefined" ? "en" : navigator.language));
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...fallback, uiLang: detected, storyLang: detected };
    const parsed = JSON.parse(raw) as Partial<UiSettings>;
    const preset = isPreset(parsed.preset) ? parsed.preset : fallback.preset;
    return {
      preset,
      endpoint: typeof parsed.endpoint === "string" && parsed.endpoint ? parsed.endpoint : PRESETS[preset].endpoint,
      model: typeof parsed.model === "string" ? migrateModel(preset, parsed.model) : PRESETS[preset].model,
      uiLang: normalizeLocale(parsed.uiLang) ?? detected,
      storyLang: normalizeLocale(parsed.storyLang) ?? detected,
      theme: parsed.theme === "night" ? "night" : "day",
      showNumbers: Boolean(parsed.showNumbers),
      dialoguePolish: Boolean(parsed.dialoguePolish),
    };
  } catch {
    return { ...fallback, uiLang: detected, storyLang: detected };
  }
}

export function saveSettings(settings: UiSettings): void {
  const stored: UiSettings = {
    preset: settings.preset,
    endpoint: settings.endpoint,
    model: settings.model,
    uiLang: settings.uiLang,
    storyLang: settings.storyLang,
    theme: settings.theme,
    showNumbers: settings.showNumbers,
    dialoguePolish: settings.dialoguePolish,
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(stored));
}

export function readSecret(preset: PresetId, endpoint: string): string {
  const record = readSecretRecord();
  if (!record || record.preset !== preset || record.endpoint !== endpoint) return "";
  return record.apiKey;
}

export function writeSecret(preset: PresetId, endpoint: string, apiKey: string): void {
  const record: SecretRecord = { v: 1, preset, endpoint, apiKey };
  localStorage.setItem(SECRET_KEY, JSON.stringify(record));
}

export function forgetSecret(): void {
  localStorage.removeItem(SECRET_KEY);
}

function readSecretRecord(): SecretRecord | null {
  try {
    const raw = localStorage.getItem(SECRET_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SecretRecord>;
    if (!isPreset(parsed.preset) || typeof parsed.endpoint !== "string" || typeof parsed.apiKey !== "string") return null;
    return { v: 1, preset: parsed.preset, endpoint: parsed.endpoint, apiKey: parsed.apiKey };
  } catch {
    return null;
  }
}

function isPreset(value: unknown): value is PresetId {
  return value === "openai" || value === "deepseek" || value === "openrouter" || value === "gemini" || value === "custom";
}
