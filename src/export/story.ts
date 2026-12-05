import { CHAPTER_BY_ID, LOCATIONS, PROLOGUE } from "../story/chapters";
import { CHARACTER_NAMES } from "../story/characters";
import type { GameState } from "../engine/types";
import { ENDING_TITLES, evidenceLines, familyOutcomes } from "../engine/endings";

function chapterTitle(state: GameState, chapterId: string): string {
  const chapter = CHAPTER_BY_ID[chapterId];
  if (!chapter) return chapterId;
  return state.story_language === "zh-CN" ? chapter.title.zh : chapter.title.en;
}

export function storyToMarkdown(state: GameState): string {
  const zh = state.story_language === "zh-CN";
  const lines: string[] = [
    zh ? "# 墨迹与心意" : "# Ink & Inclination",
    "",
    zh
      ? "据简·奥斯汀1813年英文原著《傲慢与偏见》改编。以下文字是这一局的互动续写，不是原著，也不是现成译本。"
      : "Based on Jane Austen's 1813 novel *Pride and Prejudice*. The prose below is this playthrough's continuation, not Austen's text and not an existing translation.",
    "",
  ];
  let current = "";
  if (state.history.length === 0 || state.history[0]?.chapter_id === "ch01") {
    lines.push(`## ${chapterTitle(state, "ch01")}`, "", PROLOGUE[zh ? "zh" : "en"], "");
    current = "ch01";
  }
  for (const turn of state.history) {
    if (turn.chapter_id !== current) {
      current = turn.chapter_id;
      lines.push(`## ${chapterTitle(state, turn.chapter_id)}`, "");
    }
    const where = LOCATIONS[turn.location_id]?.[zh ? "zh" : "en"] ?? turn.location_id;
    lines.push(`*${where}*`, "", `> ${turn.player_action}`, "", turn.narration, "");
  }
  if (state.ending_id) {
    const title = ENDING_TITLES[state.ending_id][zh ? "zh" : "en"];
    lines.push(`## ${title}`, "");
    for (const item of evidenceLines(state, zh ? "zh" : "en")) lines.push(`- ${item}`);
    lines.push("");
    for (const item of familyOutcomes(state, zh ? "zh" : "en")) lines.push(`- ${item}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function storyToText(state: GameState): string {
  return storyToMarkdown(state)
    .replace(/^#+\s/gm, "")
    .replace(/^\*\s/gm, "")
    .replace(/^>\s/gm, "")
    .replace(/[*_`]/g, "");
}

export function relationshipSummary(state: GameState): string {
  return state.acquainted
    .map((id) => {
      const name = state.story_language === "zh-CN" ? CHARACTER_NAMES[id].zh : CHARACTER_NAMES[id].en;
      const rel = state.relationships[id];
      return `${name}: rapport ${rel.rapport}, trust ${rel.trust}`;
    })
    .join("\n");
}
