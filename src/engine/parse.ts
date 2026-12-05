import Ajv from "ajv";
import turnSchema from "../story/turn.schema.json";
import type { StoryTurn } from "./types";

const ajv = new Ajv({ allErrors: true, strict: false });
const validateTurn = ajv.compile(turnSchema);

export function isStoryTurn(value: unknown): value is StoryTurn {
  return Boolean(validateTurn(value));
}

export function extractJsonObject(text: string): string | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const source = fenced ? fenced[1] : text;
  const start = source.indexOf("{");
  const end = source.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  return source.slice(start, end + 1);
}

export function parseModelOutput(text: string): { ok: true; value: StoryTurn } | { ok: false; error: string } {
  const jsonText = extractJsonObject(text);
  if (!jsonText) return { ok: false, error: "no JSON object found" };
  let value: unknown;
  try {
    value = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: "invalid JSON" };
  }
  if (!validateTurn(value)) {
    const detail = (validateTurn.errors ?? [])
      .slice(0, 6)
      .map((error) => `${error.instancePath || "/"} ${error.message ?? "invalid"}`)
      .join("; ");
    return { ok: false, error: detail || "response did not match the turn schema" };
  }
  return { ok: true, value: value as unknown as StoryTurn };
}

export function extractStreamingNarration(buffer: string): string {
  const key = buffer.indexOf('"narration"');
  if (key < 0) return "";
  const colon = buffer.indexOf(":", key);
  if (colon < 0) return "";
  const quote = buffer.indexOf('"', colon + 1);
  if (quote < 0) return "";
  let index = quote + 1;
  let out = "";
  while (index < buffer.length) {
    const char = buffer[index];
    if (char === "\\") {
      if (index + 1 >= buffer.length) break;
      const next = buffer[index + 1];
      if (next === "n") out += "\n";
      else if (next === "t") out += "\t";
      else if (next === '"') out += '"';
      else if (next === "\\") out += "\\";
      else if (next === "u") {
        if (index + 5 >= buffer.length) break;
        const hex = buffer.slice(index + 2, index + 6);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) break;
        out += String.fromCharCode(Number.parseInt(hex, 16));
        index += 6;
        continue;
      } else out += next;
      index += 2;
      continue;
    }
    if (char === '"') break;
    out += char;
    index += 1;
  }
  return out;
}

export function consumeSseBuffer(buffer: string, onData: (data: string) => void): string {
  const lines = buffer.split("\n");
  const rest = lines.pop() ?? "";
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) continue;
    onData(trimmed.slice(5).trim());
  }
  return rest;
}

export function takeOpenAIDelta(payload: string): string {
  if (!payload || payload === "[DONE]") return "";
  try {
    const json = JSON.parse(payload) as {
      choices?: Array<{ delta?: { content?: string }; message?: { content?: string } }>;
    };
    return json.choices?.[0]?.delta?.content ?? json.choices?.[0]?.message?.content ?? "";
  } catch {
    return "";
  }
}

export function takeGeminiDelta(payload: string): string {
  if (!payload || payload === "[DONE]") return "";
  try {
    const json = JSON.parse(payload) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return json.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  } catch {
    return "";
  }
}
