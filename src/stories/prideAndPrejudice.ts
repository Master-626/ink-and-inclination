import { L } from "../locale";
import { PROLOGUE } from "../story/chapters";
import { OPENING_SUGGESTIONS } from "../story/demo";
import { DEFAULT_STORY_ID, type StoryPack } from "./types";

export const PRIDE_AND_PREJUDICE_PACK: StoryPack = {
  id: DEFAULT_STORY_ID,
  kind: "builtin",
  title: L(
    "Pride and Prejudice",
    "傲慢与偏见",
    "傲慢與偏見",
    "高慢と偏見",
    "Orgullo y prejuicio",
  ),
  author: "Jane Austen",
  year: "1813",
  originNote: L(
    "Based on Jane Austen's 1813 public-domain novel. Interactive turns and the scripted opening are original writing for this app.",
    "据简·奥斯汀 1813 年公版原著改编。互动续写与开场试玩均为本应用原创。",
    "據簡·奧斯汀 1813 年公版原著改編。互動續寫與開場試玩均為本應用原創。",
    "ジェイン・オースティンの1813年のパブリックドメイン小説に基づきます。やり取りと台本の冒頭はこのアプリのために書かれたものです。",
    "Basado en la novela de 1813 de dominio público de Jane Austen. Las escenas y el prólogo son escritura original para esta aplicación.",
  ),
  playerRole: {
    id: "elizabeth",
    name: L("Elizabeth Bennet", "伊丽莎白·班纳特", "伊麗莎白·班內特", "エリザベス・ベネット", "Elizabeth Bennet"),
    summary: L(
      "Second daughter at Longbourn, observant, sharp-witted, and unwilling to let fortune decide her judgment.",
      "朗博恩家的二女儿，敏锐好思，不肯让门第与家产替自己作主。",
      "龍博恩家的二女兒，敏銳好思，不肯讓門第與家產替自己作主。",
      "ロングボーンの次女。観察眼が鋭く、財産や世評に判断を委ねません。",
      "Segunda hija de Longbourn, observadora y poco dispuesta a que la fortuna decida su juicio.",
    ),
  },
  setting: L(
    "Hertfordshire, Kent, and Derbyshire in 1813, across drawing rooms, assemblies, and family obligations.",
    "1813 年的赫特福德郡、肯特与德比郡，在舞会、客厅与家族礼数之间。",
    "1813 年的赫特福德郡、肯特與德比郡，在舞會、客廳與家族禮數之間。",
    "1813年のハートフォードシャー、ケント、ダービーシャー。舞踏会と居間、家の事情が交わります。",
    "Hertfordshire, Kent y Derbyshire en 1813, entre bailes, visitas y deberes familiares.",
  ),
  characters: [],
  opening: PROLOGUE,
  guidance: "Uses the dedicated Pride and Prejudice engine and prompts.",
  suggestedActions: OPENING_SUGGESTIONS,
};
