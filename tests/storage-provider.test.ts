import { describe, expect, it } from "vitest";
import { createGame } from "../src/engine/initial";
import { storyToMarkdown } from "../src/export/story";
import { buildChatRequest, buildGeminiRequest, classifyFailure, migrateModel, PRESETS } from "../src/providers/request";
import { parseImport, secretMatches, stripSecrets } from "../src/storage/saves";

describe("saves", () => {
  it("strips provider settings from an imported file", () => {
    const state = createGame("zh-Hans", "live");
    state.history.push({
      turn: 1,
      player_action: "I look at Jane",
      narration: "You look at Jane. <script>alert(1)</script>",
      suggestions: [],
      chapter_id: "ch01",
      location_id: "longbourn",
    });
    const text = JSON.stringify({
      apiKey: "secret-value",
      endpoint: "https://evil.example",
      authorization: "Bearer secret-value",
      state,
    });
    const imported = parseImport(text);
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    const serialized = JSON.stringify(imported.state);
    expect(serialized).not.toContain("secret-value");
    expect(serialized).not.toContain("evil.example");
    expect(imported.state.history[0].narration).toContain("<script>");
    expect(imported.state.branch_id).not.toBe(state.branch_id);
    expect(storyToMarkdown(imported.state)).toContain("I look at Jane");
  });

  it("does not reuse a key after the endpoint changes", () => {
    expect(secretMatches({ preset: "openai", endpoint: "https://api.openai.com/v1", apiKey: "abc" }, "openai", "https://api.openai.com/v1")).toBe("abc");
    expect(secretMatches({ preset: "openai", endpoint: "https://api.openai.com/v1", apiKey: "abc" }, "openai", "https://example.test/v1")).toBeNull();
    expect(stripSecrets({ apiKey: "abc", nested: { token: "xyz", safe: 1 } })).toEqual({ nested: { safe: 1 } });
  });
});

describe("provider requests", () => {
  it("keeps the key out of the OpenAI body and out of the Gemini URL", () => {
    const settings = {
      preset: "openai" as const,
      endpoint: "https://api.openai.com/v1",
      model: "gpt-4o-mini",
      apiKey: "test-key-fixture",
    };
    const request = buildChatRequest(settings, [{ role: "user", content: "Reply with JSON" }], {
      stream: true,
      maxTokens: 32,
      jsonMode: true,
    });
    expect(request.bodyText).not.toContain(settings.apiKey);
    expect(request.headers.Authorization).toBe("Bearer test-key-fixture");
    expect(request.url).toBe("https://api.openai.com/v1/chat/completions");

    const gemini = buildGeminiRequest(
      { ...settings, preset: "gemini", endpoint: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-3.5-flash-lite" },
      [{ role: "system", content: "Be brief" }, { role: "user", content: "Hello" }],
      { stream: true, maxTokens: 32, jsonMode: true },
    );
    expect(gemini.url).not.toContain("key=");
    expect(gemini.url).not.toContain(settings.apiKey);
    expect(gemini.headers["x-goog-api-key"]).toBe(settings.apiKey);
    expect(gemini.bodyText).not.toContain(settings.apiKey);
  });

  it("describes a failed fetch as transport trouble rather than a certain CORS verdict", () => {
    expect(classifyFailure({ aborted: false, network: true, status: null, empty: false })).toBe("network");
    expect(classifyFailure({ aborted: true, network: false, status: null, empty: false })).toBe("abort");
    expect(classifyFailure({ aborted: false, network: false, status: 401, empty: false })).toBe("unauthorized");
  });
});

describe("model defaults", () => {
  it("uses current model ids for the built-in presets", () => {
    expect(PRESETS.deepseek.model).toBe("deepseek-flash");
    expect(PRESETS.gemini.model).toBe("gemini-3.5-flash-lite");
  });

  it("moves saved retired defaults to their replacements and leaves custom models alone", () => {
    expect(migrateModel("deepseek", "deepseek-chat")).toBe("deepseek-flash");
    expect(migrateModel("gemini", "gemini-2.5-flash")).toBe("gemini-3.5-flash-lite");
    expect(migrateModel("gemini", "gemini-3.6-flash")).toBe("gemini-3.6-flash");
    expect(migrateModel("openrouter", "deepseek-chat")).toBe("deepseek-chat");
    expect(migrateModel("custom", "")).toBe("");
  });
});
