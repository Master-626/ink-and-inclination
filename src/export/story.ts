import { CHAPTER_BY_ID, LOCATIONS, PROLOGUE } from "../story/chapters";
import { CHARACTER_NAMES } from "../story/characters";
import type { GameState } from "../engine/types";
import { ENDING_TITLES, evidenceLines, familyOutcomes } from "../engine/endings";
import { APP_TITLES, L, pick } from "../locale";
import type { PackGameState, StoryPack } from "../stories/types";
import { isPackState, type AnyGameState } from "../storage/saves";

function chapterTitle(state: GameState, chapterId: string): string {
  const chapter = CHAPTER_BY_ID[chapterId];
  if (!chapter) return chapterId;
  return pick(chapter.title, state.story_language);
}

const EXPORT_NOTE = L(
  "Based on Jane Austen's 1813 novel *Pride and Prejudice*. The prose below is this playthrough's continuation, not Austen's text and not an existing translation.",
  "据简·奥斯汀1813年英文原著《傲慢与偏见》改编。以下文字是这一局的互动续写，不是原著，也不是现成译本。",
  "據簡·奧斯汀1813年英文原著《傲慢與偏見》改編。以下文字是這一局的互動續寫，不是原著，也不是現成譯本。",
  "ジェイン・オースティンの1813年の小説に基づきます。以下はこの対局の続きであり、原文でも既存の翻訳でもありません。",
  "Basado en la novela de 1813 de Jane Austen. La prosa siguiente es la continuación de esta partida, no el texto de Austen ni una traducción ya publicada.",
);

const PACK_EXPORT_NOTE = L(
  "Interactive playthrough generated during play. Not a copy of the source work.",
  "本文件记录了一局互动小说的游玩过程，非原著正文。",
  "本文件記錄了一局互動小說的遊玩過程，非原著正文。",
  "プレイ中に生成されたインタラクティブ小説の記録です。原作本文の複製ではありません。",
  "Partida interactiva generada durante el juego. No es una copia de la obra original.",
);

function packStoryToMarkdown(state: PackGameState, pack?: StoryPack | null): string {
  const lang = state.story_language;
  const title = pack ? pick(pack.title, lang) : (state.story_title || state.story_id);
  const note = pack ? pick(pack.originNote, lang) : pick(PACK_EXPORT_NOTE, lang);
  const lines: string[] = [`# ${title}`, "", note, ""];
  if (pack) {
    lines.push(pick(pack.opening, lang), "");
  }
  for (const turn of state.history) {
    lines.push(`*${turn.location}*`, "", `> ${turn.player_action}`, "", turn.narration, "");
  }
  if (state.ending) {
    lines.push(`## ${state.ending.title}`, "", state.ending.summary, "");
  }
  return lines.join("\n");
}

export function storyToMarkdown(state: AnyGameState, pack?: StoryPack | null): string {
  if (isPackState(state)) return packStoryToMarkdown(state, pack);
  const lang = state.story_language;
  const lines: string[] = [`# ${APP_TITLES[lang]}`, "", pick(EXPORT_NOTE, lang), ""];
  let current = "";
  if (state.history.length === 0 || state.history[0]?.chapter_id === "ch01") {
    lines.push(`## ${chapterTitle(state, "ch01")}`, "", pick(PROLOGUE, lang), "");
    current = "ch01";
  }
  for (const turn of state.history) {
    if (turn.chapter_id !== current) {
      current = turn.chapter_id;
      lines.push(`## ${chapterTitle(state, turn.chapter_id)}`, "");
    }
    const where = LOCATIONS[turn.location_id] ? pick(LOCATIONS[turn.location_id], lang) : turn.location_id;
    lines.push(`*${where}*`, "", `> ${turn.player_action}`, "", turn.narration, "");
  }
  if (state.ending_id) {
    const title = pick(ENDING_TITLES[state.ending_id], lang);
    lines.push(`## ${title}`, "");
    for (const item of evidenceLines(state, lang)) lines.push(`- ${item}`);
    lines.push("");
    for (const item of familyOutcomes(state, lang)) lines.push(`- ${item}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function storyToText(state: AnyGameState, pack?: StoryPack | null): string {
  return storyToMarkdown(state, pack)
    .replace(/^#+\s/gm, "")
    .replace(/^\*\s/gm, "")
    .replace(/^>\s/gm, "")
    .replace(/[*_`]/g, "");
}

export function relationshipSummary(state: GameState): string {
  return state.acquainted
    .map((id) => {
      const name = pick(CHARACTER_NAMES[id], state.story_language);
      const rel = state.relationships[id];
      return `${name}: rapport ${rel.rapport}, trust ${rel.trust}`;
    })
    .join("\n");
}
