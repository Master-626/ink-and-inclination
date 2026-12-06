export const PRESET_IDS = ["openai", "deepseek", "openrouter", "gemini", "custom"] as const;
export type PresetId = (typeof PRESET_IDS)[number];

export interface PresetDefaults {
  id: PresetId;
  endpoint: string;
  model: string;
  kind: "openai" | "gemini";
  keyUrl: string;
}

export const PRESETS: Record<PresetId, PresetDefaults> = {
  openai: {
    id: "openai",
    endpoint: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    kind: "openai",
    keyUrl: "https://platform.openai.com/api-keys",
  },
  deepseek: {
    id: "deepseek",
    endpoint: "https://api.deepseek.com",
    model: "deepseek-flash",
    kind: "openai",
    keyUrl: "https://platform.deepseek.com/api_keys",
  },
  openrouter: {
    id: "openrouter",
    endpoint: "https://openrouter.ai/api/v1",
    model: "openai/gpt-4o-mini",
    kind: "openai",
    keyUrl: "https://openrouter.ai/keys",
  },
  gemini: {
    id: "gemini",
    endpoint: "https://generativelanguage.googleapis.com/v1beta",
    model: "gemini-3.5-flash-lite",
    kind: "gemini",
    keyUrl: "https://aistudio.google.com/apikey",
  },
  custom: {
    id: "custom",
    endpoint: "https://",
    model: "",
    kind: "openai",
    keyUrl: "",
  },
};

/** Old built-in defaults that the providers have retired, mapped to their replacements. */
export const RETIRED_DEFAULT_MODELS: Partial<Record<PresetId, Record<string, string>>> = {
  deepseek: { "deepseek-chat": "deepseek-flash", "deepseek-reasoner": "deepseek-flash" },
  gemini: { "gemini-2.5-flash": "gemini-3.5-flash-lite" },
};

/** Swap a saved retired default for its replacement; custom model names pass through untouched. */
export function migrateModel(preset: PresetId, model: string): string {
  return RETIRED_DEFAULT_MODELS[preset]?.[model.trim()] ?? model;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ProviderSettings {
  preset: PresetId;
  endpoint: string;
  model: string;
  apiKey: string;
}

export interface BuiltRequest {
  url: string;
  headers: Record<string, string>;
  bodyText: string;
}

export function chatCompletionsUrl(endpoint: string): string {
  const trimmed = endpoint.trim().replace(/\/+$/, "");
  if (trimmed.endsWith("/chat/completions")) return trimmed;
  return `${trimmed}/chat/completions`;
}

export function buildChatRequest(
  settings: ProviderSettings,
  messages: ChatMessage[],
  options: { stream: boolean; maxTokens: number; jsonMode: boolean },
): BuiltRequest {
  if (settings.preset === "gemini" || settings.endpoint.includes("generativelanguage.googleapis.com")) {
    return buildGeminiRequest(settings, messages, options);
  }
  const body: Record<string, unknown> = {
    model: settings.model,
    messages,
    stream: options.stream,
    max_tokens: options.maxTokens,
  };
  if (options.jsonMode) body.response_format = { type: "json_object" };
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${settings.apiKey}`,
  };
  if (settings.preset === "openrouter") {
    headers["HTTP-Referer"] = "https://master-626.github.io/ink-and-inclination/";
    headers["X-Title"] = "Ink & Inclination";
  }
  return {
    url: chatCompletionsUrl(settings.endpoint),
    headers,
    bodyText: JSON.stringify(body),
  };
}

export function buildGeminiRequest(
  settings: ProviderSettings,
  messages: ChatMessage[],
  options: { stream: boolean; maxTokens: number; jsonMode: boolean },
): BuiltRequest {
  const system = messages.filter((message) => message.role === "system").map((message) => message.content).join("\n\n");
  const contents = messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));
  const model = encodeURIComponent(settings.model || PRESETS.gemini.model);
  const base = settings.endpoint.replace(/\/+$/, "");
  const method = options.stream ? "streamGenerateContent" : "generateContent";
  const url = `${base}/models/${model}:${method}${options.stream ? "?alt=sse" : ""}`;
  const body: Record<string, unknown> = {
    systemInstruction: system ? { parts: [{ text: system }] } : undefined,
    contents,
    generationConfig: {
      maxOutputTokens: options.maxTokens,
      temperature: 0.8,
      ...(options.jsonMode ? { responseMimeType: "application/json" } : {}),
    },
  };
  return {
    url,
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": settings.apiKey,
    },
    bodyText: JSON.stringify(body),
  };
}

export type FailureCode = "abort" | "network" | "unauthorized" | "forbidden" | "rate" | "bad_request" | "server" | "empty";

export function classifyFailure(input: { aborted: boolean; network: boolean; status: number | null; empty: boolean }): FailureCode {
  if (input.aborted) return "abort";
  if (input.network || input.status === null) return "network";
  if (input.status === 401) return "unauthorized";
  if (input.status === 403) return "forbidden";
  if (input.status === 429) return "rate";
  if (input.status >= 400 && input.status < 500) return "bad_request";
  if (input.empty) return "empty";
  return "server";
}
