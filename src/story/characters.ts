import type { ActorId, CharacterId } from "../engine/types";

export interface NameEntry {
  en: string;
  zh: string;
}

export const CHARACTER_NAMES: Record<CharacterId, NameEntry> = {
  darcy: { en: "Mr Darcy", zh: "达西先生" },
  jane: { en: "Jane Bennet", zh: "简·班纳特" },
  wickham: { en: "Mr Wickham", zh: "韦翰先生" },
  charlotte: { en: "Charlotte Lucas", zh: "夏洛特·卢卡斯" },
  lydia: { en: "Lydia Bennet", zh: "丽迪雅·班纳特" },
  mr_bennet: { en: "Mr Bennet", zh: "班纳特先生" },
  mrs_bennet: { en: "Mrs Bennet", zh: "班纳特太太" },
  bingley: { en: "Mr Bingley", zh: "宾利先生" },
  collins: { en: "Mr Collins", zh: "柯林斯先生" },
  georgiana: { en: "Georgiana Darcy", zh: "乔治安娜·达西" },
  lady_catherine: { en: "Lady Catherine de Bourgh", zh: "凯瑟琳·德·包尔夫人" },
};

export const ACTOR_NAMES: Record<ActorId, NameEntry> = {
  ...CHARACTER_NAMES,
  elizabeth: { en: "Elizabeth Bennet", zh: "伊丽莎白·班纳特" },
  caroline: { en: "Miss Bingley", zh: "宾利小姐" },
  mr_gardiner: { en: "Mr Gardiner", zh: "加德纳先生" },
  mrs_gardiner: { en: "Mrs Gardiner", zh: "加德纳太太" },
  fitzwilliam: { en: "Colonel Fitzwilliam", zh: "费茨威廉上校" },
  reynolds: { en: "Mrs Reynolds", zh: "雷诺兹太太" },
  narrator: { en: "Narrator", zh: "叙述" },
};

export const NAME_GLOSSARY: Record<string, string> = {
  elizabeth: "Elizabeth Bennet / 伊丽莎白·班纳特",
  darcy: "Fitzwilliam Darcy / 费茨威廉·达西",
  jane: "Jane Bennet / 简·班纳特",
  bingley: "Charles Bingley / 查尔斯·宾利",
  wickham: "George Wickham / 乔治·韦翰",
  charlotte: "Charlotte Lucas / 夏洛特·卢卡斯",
  lydia: "Lydia Bennet / 丽迪雅·班纳特",
  mary: "Mary Bennet / 玛丽·班纳特",
  kitty: "Kitty Bennet / 吉蒂·班纳特",
  mr_bennet: "Mr Bennet / 班纳特先生",
  mrs_bennet: "Mrs Bennet / 班纳特太太",
  collins: "William Collins / 威廉·柯林斯",
  lady_catherine: "Lady Catherine de Bourgh / 凯瑟琳·德·包尔夫人",
  georgiana: "Georgiana Darcy / 乔治安娜·达西",
  caroline: "Caroline Bingley / 卡罗琳·宾利",
  fitzwilliam: "Colonel Fitzwilliam / 费茨威廉上校",
  mr_gardiner: "Mr Gardiner / 加德纳先生",
  mrs_gardiner: "Mrs Gardiner / 加德纳太太",
  reynolds: "Mrs Reynolds / 雷诺兹太太",
  longbourn: "Longbourn / 朗博恩",
  meryton: "Meryton / 麦里屯",
  netherfield: "Netherfield / 内瑟菲尔德",
  hunsford: "Hunsford / 汉斯福",
  rosings: "Rosings / 罗新斯",
  pemberley: "Pemberley / 彭伯里",
  lambton: "Lambton / 兰顿",
  brighton: "Brighton / 布莱顿",
};
