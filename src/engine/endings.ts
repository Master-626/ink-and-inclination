import type { EndingId, Facts, GameState } from "./types";

export const ENDING_TITLES: Record<EndingId, { en: string; zh: string }> = {
  earned_understanding: { en: "An Understanding Earned", zh: "彼此明白之后" },
  prudent_match: { en: "A Prudential Arrangement", zh: "一桩审慎的安排" },
  uncertain_promises: { en: "Promises Tested", zh: "尚待考验的许诺" },
  own_course: { en: "A Life of Her Own Choosing", zh: "自己选定的生活" },
  open_courtship: { en: "More Time, Freely Chosen", zh: "尚可从容的来日" },
};

export const ENDING_SUMMARIES: Record<EndingId, { en: string; zh: string }> = {
  earned_understanding: {
    en: "You and Mr Darcy choose each other after the quarrels of this particular story, not by skipping them.",
    zh: "你与达西先生在这一局的争执之后选择彼此，而不是跳过那些争执。",
  },
  prudent_match: {
    en: "You accept Mr Collins. The match keeps its practical benefits, its limits, and the words you actually used.",
    zh: "你接受了柯林斯先生。这门婚事留着它的实际好处、它的边界，以及你真正说过的话。",
  },
  uncertain_promises: {
    en: "You choose Mr Wickham. The epilogue keeps the conduct already on the page, without a sudden pardon or a sudden punishment.",
    zh: "你选择了韦翰先生。收场只保留已经发生的行为，不忽然赦免，也不忽然惩罚。",
  },
  own_course: {
    en: "You remain unmarried, with a household you can name. That is a finished life, not a postponed chapter.",
    zh: "你没有结婚，并且有一处说得清的安身之处。这是完整的一生，不是被推迟的一章。",
  },
  open_courtship: {
    en: "You ask for more time, and you do not turn that request into a promise.",
    zh: "你要求更多时间，并且没有把这个要求说成一句许诺。",
  },
};

function committedCollins(facts: Facts): boolean {
  return (
    facts.collins_proposal === "accepted" ||
    facts.elizabeth_commitment === "collins" ||
    facts.elizabeth_marriage === "collins"
  );
}

export function availableEndings(state: Pick<GameState, "chapter_id" | "facts" | "ending_id">): EndingId[] {
  if (state.chapter_id !== "ch10" || state.ending_id) return [];
  const facts = state.facts;
  if (facts.elizabeth_marriage === "collins" || committedCollins(facts)) return ["prudent_match"];
  if (facts.elizabeth_marriage === "darcy") return ["earned_understanding"];
  if (facts.elizabeth_marriage === "wickham") return ["uncertain_promises"];

  const list: EndingId[] = [];
  const darcyLocked = facts.elizabeth_commitment === "darcy";
  const wickhamLocked = facts.elizabeth_commitment === "wickham";
  const darcyAddressed =
    facts.darcy_explanation === "received" || facts.darcy_proposal === "accepted" || darcyLocked;
  const charlotteTaken = facts.charlotte_collins === "engaged" || facts.charlotte_collins === "married";
  const collinsRefused = facts.collins_proposal === "refused";
  if (darcyAddressed && !wickhamLocked) list.push("earned_understanding");
  if (!darcyLocked && facts.wickham_commitment !== "exposed") list.push("uncertain_promises");
  if (!darcyLocked && !wickhamLocked && !charlotteTaken && !collinsRefused) list.push("prudent_match");
  if (!darcyLocked && !wickhamLocked) {
    list.push("own_course");
    list.push("open_courtship");
  }
  return list;
}

export function applyEndingFacts(facts: Facts, ending: EndingId): Facts {
  const next: Facts = { ...facts };
  if (ending === "earned_understanding") {
    next.darcy_proposal = "accepted";
    next.elizabeth_commitment = "darcy";
    next.elizabeth_marriage = "darcy";
    next.household_plan = "pemberley";
  } else if (ending === "prudent_match") {
    next.collins_proposal = "accepted";
    next.elizabeth_commitment = "collins";
    next.elizabeth_marriage = "collins";
    next.household_plan = "hunsford";
  } else if (ending === "uncertain_promises") {
    next.elizabeth_commitment = "wickham";
    next.elizabeth_marriage = "wickham";
    if (next.wickham_commitment === "none") next.wickham_commitment = "courting_elizabeth";
    next.household_plan = "militia";
  } else if (ending === "own_course") {
    next.elizabeth_commitment = "none";
    next.elizabeth_marriage = "unmarried";
    next.household_plan = "independent";
  } else if (ending === "open_courtship") {
    next.elizabeth_commitment = "open_courtship";
    next.elizabeth_marriage = "unmarried";
    next.household_plan = "undecided";
  }
  return next;
}

type Lang = "en" | "zh";

function line(lang: Lang, en: string, zh: string): string {
  return lang === "zh" ? zh : en;
}

export function evidenceLines(state: GameState, lang: Lang): string[] {
  const facts = state.facts;
  const lines: string[] = [];
  const push = (en: string, zh: string) => lines.push(line(lang, en, zh));

  if (facts.lydia_risk === "averted" || facts.lydia_status === "supervised" || facts.lydia_brighton === "prevented") {
    push("Lydia remained under effective supervision.", "丽迪雅仍在切实的看顾之下。");
  } else if (facts.lydia_status === "eloped") {
    push("Lydia left her family, and the breach was not mended.", "丽迪雅离开了家人，裂口没有补上。");
  }
  if (facts.lydia_status === "married_wickham") {
    push("Lydia's flight ended in a marriage, not in a restored reputation.", "丽迪雅的出走以一桩婚姻收场，名声却没有因此复原。");
  }
  if (facts.jane_bingley === "engaged" || facts.jane_bingley === "married") {
    push("Jane's attachment was allowed to speak for itself.", "简的心意得以自己说出来。");
  } else if (facts.jane_bingley === "separated" || facts.jane_bingley === "declined") {
    push("Jane and Mr Bingley did not resume the attachment as the neighborhood assumed.", "简与宾利先生并没有照邻里的设想重续旧情。");
  }
  if (facts.collins_proposal === "refused") {
    push("You declined a proposal without ending every acquaintance.", "你拒绝了一桩求婚，却没有因此断绝所有往来。");
  } else if (facts.collins_proposal === "accepted") {
    push("You accepted Mr Collins, and the engagement was kept.", "你答应了柯林斯先生，婚约被保留下来。");
  }
  if (facts.pemberley_visit === "declined") {
    push("The visit to Pemberley remained declined.", "彭伯里之行始终没有成行。");
  } else if (facts.pemberley_visit === "visited") {
    push("You saw Pemberley and judged it for yourself.", "你看见了彭伯里，并且自己作了判断。");
  }
  if (facts.wickham_account === "questioned" || facts.wickham_account === "contradicted") {
    push("Wickham's allegation was not treated as proof.", "韦翰的说辞没有被当成已经证实的事。");
  } else if (facts.wickham_account === "heard") {
    push("Wickham's account of Mr Darcy remained an unverified claim.", "韦翰关于达西先生的说法仍只是未经证实的声称。");
  }
  if (facts.darcy_explanation === "received") {
    push("You received Mr Darcy's account before you chose.", "你在作选择之前听到了达西先生的说明。");
  }
  if (facts.netherfield_stay === "elizabeth_stayed_home") {
    push("You did not go to stay at Netherfield.", "你没有去内瑟菲尔德住下。");
  }
  if (facts.hunsford_journey === "declined") {
    push("You declined the journey to Hunsford.", "你谢绝了汉斯福之行。");
  }
  if (facts.household_plan === "independent") {
    push("You named a household that was not a husband's.", "你选定的安身之处不属于某一位丈夫。");
  }
  if (lines.length === 0) {
    push("You kept the right to answer for yourself.", "回答的权利仍在你自己手里。");
  }
  return lines.slice(0, 3);
}

export function divergenceLines(state: GameState, lang: Lang): string[] {
  const facts = state.facts;
  const lines: string[] = [];
  const push = (en: string, zh: string) => lines.push(line(lang, en, zh));
  if (facts.collins_proposal === "accepted") push("You are engaged to Mr Collins.", "你与柯林斯先生订了婚。");
  if (facts.collins_proposal === "refused") push("You refused Mr Collins.", "你拒绝了柯林斯先生。");
  if (facts.lydia_risk === "averted" || facts.lydia_brighton === "prevented") {
    push("Lydia's risk was averted.", "丽迪雅的危险被拦住了。");
  }
  if (facts.pemberley_visit === "declined") push("The visit to Pemberley was declined.", "彭伯里之行被谢绝了。");
  if (facts.pemberley_visit === "visited") push("You visited Pemberley.", "你去过彭伯里。");
  if (facts.wickham_account === "questioned" || facts.wickham_account === "contradicted") {
    push("Wickham's story was not treated as proof.", "韦翰的说法没有被当成实证。");
  }
  if (facts.netherfield_stay === "elizabeth_stayed_home") push("You did not stay at Netherfield.", "你没有留在内瑟菲尔德。");
  if (facts.hunsford_journey === "declined") push("You declined the journey to Hunsford.", "你谢绝了去汉斯福。");
  if (facts.darcy_proposal === "refused") push("You refused Mr Darcy.", "你拒绝了达西先生。");
  if (facts.elizabeth_commitment === "darcy" || facts.darcy_proposal === "accepted") {
    push("You accepted Mr Darcy.", "你答应了达西先生。");
  }
  if (facts.elizabeth_commitment === "wickham") push("You bound yourself toward Mr Wickham.", "你与韦翰先生有了约定。");
  return lines;
}

export function familyOutcomes(state: GameState, lang: Lang): string[] {
  const facts = state.facts;
  const jane = {
    acquainted: ["Jane remains kindly disposed, and nothing is settled.", "简仍然温和，事情却还没有定。"],
    attached: ["Jane's preference for Mr Bingley is visible, and still her own.", "简对宾利先生的偏向已经看得见，却仍由她自己作主。"],
    separated: ["Jane and Mr Bingley are apart.", "简与宾利先生分开了。"],
    engaged: ["Jane and Mr Bingley are engaged.", "简与宾利先生订了婚。"],
    married: ["Jane and Mr Bingley are married.", "简与宾利先生结了婚。"],
    declined: ["Jane declined to continue with Mr Bingley.", "简没有把与宾利先生的事继续下去。"],
  }[facts.jane_bingley];
  const lydia = {
    home: ["Lydia is still at home.", "丽迪雅仍在家里。"],
    brighton: ["Lydia went to Brighton.", "丽迪雅去了布莱顿。"],
    eloped: ["Lydia left her family with Wickham.", "丽迪雅跟韦翰离开了家人。"],
    married_wickham: ["Lydia is married to Wickham.", "丽迪雅嫁给了韦翰。"],
    supervised: ["Lydia stayed where she could actually be looked after.", "丽迪雅留在真正有人照看的地方。"],
  }[facts.lydia_status];
  const charlotte = {
    unattached: ["Charlotte has not attached herself to Mr Collins.", "夏洛特没有与柯林斯先生订下关系。"],
    engaged: ["Charlotte has engaged herself to Mr Collins.", "夏洛特与柯林斯先生订了婚。"],
    married: ["Charlotte has married Mr Collins.", "夏洛特嫁给了柯林斯先生。"],
  }[facts.charlotte_collins];
  const georgiana =
    (state.knowledge.secret_georgiana ?? []).includes("elizabeth")
      ? ["You learned Georgiana's history, and it was not yours to gossip about.", "你得知了乔治安娜的往事，那不是拿来闲谈的。"]
      : ["Georgiana's private history was not disclosed to you.", "乔治安娜的私事没有向你披露。"];
  const household = {
    undecided: ["Your own household is not yet fixed.", "你自己的住处尚未定下。"],
    longbourn: ["Longbourn remains your home.", "朗博恩仍是你的家。"],
    hunsford: ["Hunsford is the house attached to your choice.", "汉斯福是你的选择所系的那所房子。"],
    independent: ["You have a plan for living without marrying.", "你有一个不靠婚姻过活的安排。"],
    pemberley: ["Pemberley is part of the future you accepted.", "彭伯里在你接受的未来里面。"],
    militia: ["Your plan follows the militia's uncertain lodging.", "你的安排跟着民兵队伍不稳定的住处走。"],
  }[facts.household_plan];
  return [jane, lydia, charlotte, georgiana, household].map(([en, zh]) => line(lang, en, zh));
}
