import type { Locale, Localized } from "../locale";
import { L } from "../locale";
import type { ActorId, CharacterId } from "../engine/types";

export type NameEntry = Localized;

export const CHARACTER_NAMES: Record<CharacterId, NameEntry> = {
  darcy: L("Mr Darcy", "达西先生", "達西先生", "ダーシー氏", "el señor Darcy"),
  jane: L("Jane Bennet", "简·班纳特", "簡·班內特", "ジェーン・ベネット", "Jane Bennet"),
  wickham: L("Mr Wickham", "韦翰先生", "韋翰先生", "ウィッカム氏", "el señor Wickham"),
  charlotte: L("Charlotte Lucas", "夏洛特·卢卡斯", "夏洛特·盧卡斯", "シャーロット・ルーカス", "Charlotte Lucas"),
  lydia: L("Lydia Bennet", "丽迪雅·班纳特", "莉迪亞·班內特", "リディア・ベネット", "Lydia Bennet"),
  mr_bennet: L("Mr Bennet", "班纳特先生", "班內特先生", "ベネット氏", "el señor Bennet"),
  mrs_bennet: L("Mrs Bennet", "班纳特太太", "班內特太太", "ベネット夫人", "la señora Bennet"),
  bingley: L("Mr Bingley", "宾利先生", "賓利先生", "ビングリー氏", "el señor Bingley"),
  collins: L("Mr Collins", "柯林斯先生", "柯林斯先生", "コリンズ氏", "el señor Collins"),
  georgiana: L("Georgiana Darcy", "乔治安娜·达西", "喬治安娜·達西", "ジョージアナ・ダーシー", "Georgiana Darcy"),
  lady_catherine: L("Lady Catherine de Bourgh", "凯瑟琳·德·包尔夫人", "凱薩琳·德·包爾夫人", "キャサリン・ド・バーグ夫人", "lady Catherine de Bourgh"),
};

export const ACTOR_NAMES: Record<ActorId, NameEntry> = {
  ...CHARACTER_NAMES,
  elizabeth: L("Elizabeth Bennet", "伊丽莎白·班纳特", "伊麗莎白·班內特", "エリザベス・ベネット", "Elizabeth Bennet"),
  caroline: L("Miss Bingley", "宾利小姐", "賓利小姐", "ビングリー嬢", "la señorita Bingley"),
  mr_gardiner: L("Mr Gardiner", "加德纳先生", "加德納先生", "ガードナー氏", "el señor Gardiner"),
  mrs_gardiner: L("Mrs Gardiner", "加德纳太太", "加德納太太", "ガードナー夫人", "la señora Gardiner"),
  fitzwilliam: L("Colonel Fitzwilliam", "费茨威廉上校", "費茨威廉上校", "フィッツウィリアム大佐", "el coronel Fitzwilliam"),
  reynolds: L("Mrs Reynolds", "雷诺兹太太", "雷諾茲太太", "レイノルズ夫人", "la señora Reynolds"),
  narrator: L("Narrator", "叙述", "敘述", "語り", "Narración"),
};

export function glossaryFor(locale: Locale): Record<string, string> {
  const lines: Record<string, string> = {};
  for (const [id, names] of Object.entries(ACTOR_NAMES)) lines[id] = names[locale];
  const places = {
    longbourn: L("Longbourn", "朗博恩", "龍博恩", "ロングボーン", "Longbourn"),
    meryton: L("Meryton", "麦里屯", "麥里屯", "メリトン", "Meryton"),
    netherfield: L("Netherfield", "内瑟菲尔德", "內瑟菲爾德", "ネザーフィールド", "Netherfield"),
    hunsford: L("Hunsford", "汉斯福", "漢斯福", "ハンズフォード", "Hunsford"),
    rosings: L("Rosings", "罗新斯", "羅新斯", "ロシングス", "Rosings"),
    pemberley: L("Pemberley", "彭伯里", "彭伯里", "ペンバリー", "Pemberley"),
    lambton: L("Lambton", "兰顿", "蘭頓", "ランブトン", "Lambton"),
    brighton: L("Brighton", "布莱顿", "布萊頓", "ブライトン", "Brighton"),
  };
  for (const [id, names] of Object.entries(places)) lines[id] = names[locale];
  return lines;
}

export const NAME_GLOSSARY: Record<string, string> = {
  elizabeth: "Elizabeth / 伊丽莎白 / 伊麗莎白 / エリザベス",
  darcy: "Darcy / 达西 / 達西 / ダーシー",
  jane: "Jane / 简 / 簡 / ジェーン",
  bingley: "Bingley / 宾利 / 賓利 / ビングリー",
  wickham: "Wickham / 韦翰 / 韋翰 / ウィッカム",
  charlotte: "Charlotte / 夏洛特 / シャーロット",
  lydia: "Lydia / 丽迪雅 / 莉迪亞 / リディア",
  collins: "Collins / 柯林斯 / コリンズ",
  lady_catherine: "Lady Catherine / 凯瑟琳夫人 / 凱薩琳夫人 / キャサリン夫人",
  georgiana: "Georgiana / 乔治安娜 / 喬治安娜 / ジョージアナ",
  pemberley: "Pemberley / 彭伯里 / ペンバリー",
  longbourn: "Longbourn / 朗博恩 / 龍博恩 / ロングボーン",
};
