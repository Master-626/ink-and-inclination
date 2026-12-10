import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearCustomNovels,
  CUSTOM_NOVELS_FALLBACK_KEY,
  deleteCustomNovel,
  listCustomNovels,
  renameCustomNovel,
  saveCustomNovel,
} from "../src/storage/customNovels";
import {
  analyzeNovelChunks,
  CHUNK_TARGET_CHARS,
  chunkNovelText,
  customRecordToStoryPack,
  MAX_NOVEL_CHARS,
  mergeChunkSummariesFallback,
  parseReducedDigest,
  selectRelevantExcerpts,
  validateNovelSize,
  WARN_NOVEL_CHARS,
  type CustomNovelRecord,
} from "../src/stories/custom";
import { createPackGame } from "../src/stories/engine";
import { buildPackTurnPrompt } from "../src/stories/prompts";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("custom novel size cap, chunking, digest, and excerpt selection", () => {
  it("enforces empty check, 150k warning threshold, and 600k hard cap", () => {
    expect(validateNovelSize("   ")).toEqual({ ok: false, reason: "empty", length: 0 });
    expect(validateNovelSize("a".repeat(WARN_NOVEL_CHARS))).toEqual({ ok: true, length: WARN_NOVEL_CHARS, warn: false });
    expect(validateNovelSize("a".repeat(WARN_NOVEL_CHARS + 1))).toEqual({ ok: true, length: WARN_NOVEL_CHARS + 1, warn: true });
    expect(validateNovelSize("a".repeat(MAX_NOVEL_CHARS + 1))).toEqual({ ok: false, reason: "too_large", length: MAX_NOVEL_CHARS + 1 });
    expect(() => chunkNovelText("a".repeat(MAX_NOVEL_CHARS + 1))).toThrow("novel_too_large");
  });

  it("splits text at chapter and paragraph boundaries near ~6k chars", () => {
    const chapter1 = `Chapter 1: The Harbor\n\n${"Sailors unload crates along the lantern-lit pier. ".repeat(75)}`;
    const chapter2 = `Chapter 2: The Lighthouse\n\n${"The keeper watches fog roll across the headland. ".repeat(80)}`;
    const text = `${chapter1}\n\n${chapter2}`;

    const chunks = chunkNovelText(text, CHUNK_TARGET_CHARS);
    expect(chunks.length).toBeGreaterThanOrEqual(2);
    expect(chunks[0].heading).toContain("Chapter 1");
    expect(chunks.some((c) => c.heading?.includes("Chapter 2"))).toBe(true);
    for (const chunk of chunks) {
      expect(chunk.text.length).toBeLessThanOrEqual(CHUNK_TARGET_CHARS + 400);
    }
  });

  it("merges chunk summaries and respects bounded excerpt selection in prompts", () => {
    const chunks = [
      { index: 0, heading: "Chapter 1", text: "In the snowy mountain village, Mara tends the telegraph station." },
      { index: 1, heading: "Chapter 2", text: "Captain Vance arrives at the harbor with a sealed brass box." },
      { index: 2, heading: "Chapter 3", text: "At the library in Vienna, scholars debate the comet charts." },
      { index: 3, heading: "Chapter 4", text: "Captain Vance opens the brass box beside the harbor lantern." },
    ];
    const selected = selectRelevantExcerpts(
      chunks,
      { sceneSummary: "Harbor pier", location: "Harbor", present: ["Captain Vance"], playerAction: "Ask Vance about the brass box" },
      { maxChunks: 2, maxChars: 120 },
    );
    expect(selected.length).toBe(2);
    expect(selected.map((s) => s.index)).toEqual([1, 3]);
    expect(selected.reduce((acc, item) => acc + item.excerpt.length, 0)).toBeLessThanOrEqual(120);

    const fallback = mergeChunkSummariesFallback([
      { index: 0, setting_notes: "Snowy mountain telegraph.", characters: [{ name: "Mara", role: "Operator", traits: "Alert" }], events: ["Signal arrives."], tone: "Tense" },
      { index: 1, setting_notes: "Foggy harbor.", characters: [{ name: "Mara", role: "Operator", traits: "Alert" }, { name: "Vance", role: "Captain", traits: "Guarded" }], events: ["Box delivered."], tone: "Mystery" },
    ], "The Brass Signal");
    expect(fallback.characters.map((c) => c.name)).toEqual(["Mara", "Vance"]);

    const reduced = parseReducedDigest(JSON.stringify({
      title_guess: "The Brass Signal",
      setting_summary: "A winter coastal mystery.",
      tone_guidance: "Keep clues grounded.",
      characters: [{ id: "vance", name: "Captain Vance", role: "Seafarer", voice: "Curt and watchful", rapport: 45, trust: 40 }],
      suggested_roles: [{ id: "mara", name: "Mara", summary: "Telegraph operator." }],
      opening_scene: "Snow gathers on the telegraph roof as a lantern nears the pier.",
      suggested_actions: ["Step outside with a lantern."],
    }), fallback);
    expect(reduced.titleGuess).toBe("The Brass Signal");
    expect(reduced.suggestedRoles[0].name).toBe("Mara");

    const record: CustomNovelRecord = {
      id: "custom:brass",
      title: reduced.titleGuess,
      createdAt: "2026-12-10T00:00:00.000Z",
      updatedAt: "2026-12-10T00:00:00.000Z",
      rawText: "FULL_UNSENT_RAW_MARKER ".repeat(1000),
      chunks,
      digest: reduced,
      selectedRole: reduced.suggestedRoles[0],
      language: "en",
    };
    const pack = customRecordToStoryPack(record);
    const state = createPackGame(pack, "en");
    const prompt = buildPackTurnPrompt({
      pack,
      state,
      playerAction: "Ask Vance about the brass box",
      dialoguePolish: false,
      chunks,
    });
    expect(prompt).toContain("Captain Vance");
    expect(prompt).not.toContain("FULL_UNSENT_RAW_MARKER");
  });

  it("runs map-reduce analysis with mock fetch and supports cancel + resume", async () => {
    const chunks = [
      { index: 0, text: "First chunk about Lin in the bamboo courtyard." },
      { index: 1, text: "Second chunk about the stolen seal." },
    ];
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        choices: [{
          message: {
            content: JSON.stringify({
              setting_notes: "Bamboo courtyard",
              characters: [{ name: "Lin", role: "Scribe", traits: "Careful" }],
              events: ["A seal went missing."],
              tone: "Quiet intrigue",
            }),
          },
        }],
      }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockRejectedValueOnce(new Error("Temporary network error"));
    vi.stubGlobal("fetch", fetchMock);

    const controller = new AbortController();
    const firstAttempt = await analyzeNovelChunks({
      chunks,
      language: "en",
      provider: { preset: "openai", endpoint: "https://provider.example/v1", model: "m", apiKey: "k" },
      signal: controller.signal,
      onProgress: () => undefined,
    });
    expect(firstAttempt.ok).toBe(false);
    expect(firstAttempt.partialSummaries[0]?.characters[0].name).toBe("Lin");
    expect(firstAttempt.partialSummaries[1]).toBeNull();

    // Resume: only chunk 1 + reduce should be called (not chunk 0 again)
    fetchMock.mockReset()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        choices: [{
          message: {
            content: JSON.stringify({
              setting_notes: "Archive room",
              characters: [{ name: "Magistrate Wu", role: "Official", traits: "Strict" }],
              events: ["The archive lock was broken."],
              tone: "Suspenseful",
            }),
          },
        }],
      }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        choices: [{
          message: {
            content: JSON.stringify({
              title_guess: "The Missing Seal",
              setting_summary: "An archive courtyard at dusk.",
              tone_guidance: "Observant and tense.",
              characters: [
                { id: "lin", name: "Lin", role: "Scribe", voice: "Careful", rapport: 60, trust: 55 },
                { id: "wu", name: "Magistrate Wu", role: "Official", voice: "Stern", rapport: 40, trust: 35 },
              ],
              suggested_roles: [{ id: "lin", name: "Lin", summary: "A careful scribe." }],
              opening_scene: "Rain drips from the archive eaves as the broken lock swings.",
              suggested_actions: ["Inspect the broken lock."],
            }),
          },
        }],
      }), { status: 200, headers: { "Content-Type": "application/json" } }));

    const resumed = await analyzeNovelChunks({
      chunks,
      language: "en",
      provider: { preset: "openai", endpoint: "https://provider.example/v1", model: "m", apiKey: "k" },
      partialSummaries: firstAttempt.partialSummaries,
      signal: new AbortController().signal,
      onProgress: () => undefined,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(resumed.ok).toBe(true);
    if (resumed.ok) {
      expect(resumed.digest.titleGuess).toBe("The Missing Seal");
      expect(resumed.digest.characters).toHaveLength(2);
    }
  });

  it("stores, renames, deletes, and handles quota in localStorage fallback when IndexedDB is absent", async () => {
    const store = new Map<string, string>();
    vi.stubGlobal("indexedDB", undefined);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    });

    const sample: CustomNovelRecord = {
      id: "custom:one",
      title: "Original Title",
      createdAt: "2026-12-10T00:00:00.000Z",
      updatedAt: "2026-12-10T00:00:00.000Z",
      rawText: "Some novel text.",
      chunks: [{ index: 0, text: "Some novel text." }],
      digest: mergeChunkSummariesFallback([], "Original Title"),
      selectedRole: { id: "hero", name: "Hero", summary: "Summary" },
      language: "en",
    };

    expect(await saveCustomNovel(sample)).toEqual({ ok: true });
    expect((await listCustomNovels()).map((r) => r.title)).toEqual(["Original Title"]);

    expect(await renameCustomNovel("custom:one", "Renamed Novel")).toEqual({ ok: true });
    expect((await listCustomNovels())[0].title).toBe("Renamed Novel");

    await deleteCustomNovel("custom:one");
    expect(await listCustomNovels()).toEqual([]);

    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        const err = new Error("Quota");
        err.name = "QuotaExceededError";
        throw err;
      },
      removeItem: () => undefined,
    });
    expect(await saveCustomNovel(sample)).toEqual({ ok: false, error: "quota" });
    await clearCustomNovels();
    expect(store.has(CUSTOM_NOVELS_FALLBACK_KEY)).toBe(false);
  });
});
