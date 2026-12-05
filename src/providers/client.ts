import { consumeSseBuffer, takeGeminiDelta, takeOpenAIDelta } from "../engine/parse";
import { buildChatRequest, classifyFailure, type ChatMessage, type FailureCode, type ProviderSettings } from "./request";

export class ProviderRequestError extends Error {
  code: FailureCode;
  status: number | null;

  constructor(code: FailureCode, status: number | null, message: string) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function streamChat(input: {
  settings: ProviderSettings;
  messages: ChatMessage[];
  maxTokens: number;
  jsonMode: boolean;
  signal: AbortSignal;
  onText: (full: string) => void;
}): Promise<string> {
  const request = buildChatRequest(input.settings, input.messages, {
    stream: true,
    maxTokens: input.maxTokens,
    jsonMode: input.jsonMode,
  });
  let response: Response;
  try {
    response = await fetch(request.url, {
      method: "POST",
      headers: request.headers,
      body: request.bodyText,
      credentials: "omit",
      redirect: "error",
      signal: input.signal,
    });
  } catch (error) {
    const aborted = error instanceof DOMException && error.name === "AbortError";
    const code = classifyFailure({ aborted, network: !aborted, status: null, empty: false });
    throw new ProviderRequestError(code, null, aborted ? "aborted" : "network");
  }
  if (!response.ok) {
    const detail = await response.text();
    const lower = detail.toLowerCase();
    if (response.status === 400 && input.jsonMode && /response_format|json|mime/.test(lower)) {
      return streamChat({ ...input, jsonMode: false });
    }
    throw new ProviderRequestError(
      classifyFailure({ aborted: false, network: false, status: response.status, empty: false }),
      response.status,
      detail.slice(0, 400),
    );
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/event-stream") || !response.body) {
    const json = (await response.json()) as unknown;
    const text = readBufferedContent(json);
    if (!text) throw new ProviderRequestError("empty", response.status, "empty");
    input.onText(text);
    return text;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  let full = "";
  const gemini = request.url.includes("generativelanguage.googleapis.com");
  while (true) {
    const step = await reader.read();
    if (step.done) break;
    pending += decoder.decode(step.value, { stream: true });
    pending = consumeSseBuffer(pending, (data) => {
      full += gemini ? takeGeminiDelta(data) : takeOpenAIDelta(data);
    });
    if (full) input.onText(full);
  }
  if (!full.trim()) throw new ProviderRequestError("empty", response.status, "empty");
  return full;
}

function readBufferedContent(json: unknown): string {
  if (!json || typeof json !== "object") return "";
  const body = json as {
    choices?: Array<{ message?: { content?: string } }>;
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const openai = body.choices?.[0]?.message?.content;
  if (openai) return openai;
  return body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
}
