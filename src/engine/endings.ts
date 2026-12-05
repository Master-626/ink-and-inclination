import { L, type Locale, type Localized } from "../locale";
import type { EndingId, Facts, GameState } from "./types";

export const ENDING_TITLES: Record<EndingId, Localized> = {
  earned_understanding: L("An Understanding Earned", "彼此明白之后", "彼此明白之後", "わかり合ったあとで", "Un entendimiento ganado"),
  prudent_match: L("A Prudential Arrangement", "一桩审慎的安排", "一樁審慎的安排", "慎みのある取り決め", "Un arreglo prudente"),
  uncertain_promises: L("Promises Tested", "尚待考验的许诺", "尚待考驗的許諾", "試される約束", "Promesas a prueba"),
  own_course: L("A Life of Her Own Choosing", "自己选定的生活", "自己選定的生活", "自分で選んだ暮らし", "Una vida elegida por ella"),
  open_courtship: L("More Time, Freely Chosen", "尚可从容的来日", "尚可從容的來日", "まだ急がない日々", "Más tiempo, libremente elegido"),
};

export const ENDING_SUMMARIES: Record<EndingId, Localized> = {
  earned_understanding: L(
    "You and Mr Darcy choose each other after the quarrels of this particular story, not by skipping them.",
    "你与达西先生在这一局的争执之后选择彼此，而不是跳过那些争执。",
    "你與達西先生在這一局的爭執之後選擇彼此，而不是跳過那些爭執。",
    "あなたとダーシー氏は、この物語の争いを飛ばさずに、そのあとで互いを選びます。",
    "Usted y el señor Darcy se eligen después de las disputas de esta historia, no saltándolas.",
  ),
  prudent_match: L(
    "You accept Mr Collins. The match keeps its practical benefits, its limits, and the words you actually used.",
    "你接受了柯林斯先生。这门婚事留着它的实际好处、它的边界，以及你真正说过的话。",
    "你接受了柯林斯先生。這門婚事留著它的實際好處、它的邊界，以及你真正說過的話。",
    "コリンズ氏を受けます。その縁談は、実際の利と境界と、あなたが本当に言った言葉を残します。",
    "Acepta al señor Collins. El enlace conserva sus ventajas, sus límites y las palabras que de verdad usó.",
  ),
  uncertain_promises: L(
    "You choose Mr Wickham. The epilogue keeps the conduct already on the page, without a sudden pardon or a sudden punishment.",
    "你选择了韦翰先生。收场只保留已经发生的行为，不忽然赦免，也不忽然惩罚。",
    "你選擇了韋翰先生。收場只保留已經發生的行為，不忽然赦免，也不忽然懲罰。",
    "ウィッカム氏を選びます。結末は、すでに起きた振る舞いだけを残し、急な赦免も急な罰も加えません。",
    "Elige al señor Wickham. El epílogo conserva la conducta ya escrita, sin un perdón ni un castigo repentinos.",
  ),
  own_course: L(
    "You remain unmarried, with a household you can name. That is a finished life, not a postponed chapter.",
    "你没有结婚，并且有一处说得清的安身之处。这是完整的一生，不是被推迟的一章。",
    "你沒有結婚，並且有一處說得清的安身之處。這是完整的一生，不是被推遲的一章。",
    "結婚せず、名指しできる暮らしを持ちます。それは完結した一生であり、先送りの章ではありません。",
    "Permanece sin casarse, con una casa que puede nombrar. Es una vida terminada, no un capítulo aplazado.",
  ),
  open_courtship: L(
    "You ask for more time, and you do not turn that request into a promise.",
    "你要求更多时间，并且没有把这个要求说成一句许诺。",
    "你要求更多時間，並且沒有把這個要求說成一句許諾。",
    "もっと時間がほしいと頼み、その頼みを約束にはしません。",
    "Pide más tiempo, y no convierte esa petición en una promesa.",
  ),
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

function line(locale: Locale, text: Localized): string {
  return text[locale];
}

export function evidenceLines(state: GameState, lang: Locale): string[] {
  const facts = state.facts;
  const lines: string[] = [];
  const push = (text: Localized) => lines.push(line(lang, text));

  if (facts.lydia_risk === "averted" || facts.lydia_status === "supervised" || facts.lydia_brighton === "prevented") {
    push(L("Lydia remained under effective supervision.", "丽迪雅仍在切实的看顾之下。", "莉迪亞仍在切實的看顧之下。", "リディアは、実のある見守りのもとにとどまりました。", "Lydia permaneció bajo una vigilancia efectiva."));
  } else if (facts.lydia_status === "eloped") {
    push(L("Lydia left her family, and the breach was not mended.", "丽迪雅离开了家人，裂口没有补上。", "莉迪亞離開了家人，裂口沒有補上。", "リディアは家族を離れ、裂け目は塞がりませんでした。", "Lydia dejó a su familia, y la ruptura no se reparó."));
  }
  if (facts.lydia_status === "married_wickham") {
    push(L("Lydia's flight ended in a marriage, not in a restored reputation.", "丽迪雅的出走以一桩婚姻收场，名声却没有因此复原。", "莉迪亞的出走以一樁婚姻收場，名聲卻沒有因此復原。", "リディアの出奔は結婚で終わり、評判は戻りませんでした。", "La fuga de Lydia acabó en un matrimonio, no en una reputación restaurada."));
  }
  if (facts.jane_bingley === "engaged" || facts.jane_bingley === "married") {
    push(L("Jane's attachment was allowed to speak for itself.", "简的心意得以自己说出来。", "簡的心意得以自己說出來。", "ジェーンの気持ちは、自分の口で語られました。", "El afecto de Jane pudo hablar por sí mismo."));
  } else if (facts.jane_bingley === "separated" || facts.jane_bingley === "declined") {
    push(L("Jane and Mr Bingley did not resume the attachment as the neighborhood assumed.", "简与宾利先生并没有照邻里的设想重续旧情。", "簡與賓利先生並沒有照鄰里的設想重續舊情。", "ジェーンとビングリー氏は、近所の想像どおりには戻りませんでした。", "Jane y el señor Bingley no reanudaron el afecto como suponía el vecindario."));
  }
  if (facts.collins_proposal === "refused") {
    push(L("You declined a proposal without ending every acquaintance.", "你拒绝了一桩求婚，却没有因此断绝所有往来。", "你拒絕了一樁求婚，卻沒有因此斷絕所有往來。", "求婚は断りましたが、付き合いのすべてを絶ったわけではありません。", "Rechazó una propuesta sin terminar todo trato."));
  } else if (facts.collins_proposal === "accepted") {
    push(L("You accepted Mr Collins, and the engagement was kept.", "你答应了柯林斯先生，婚约被保留下来。", "你答應了柯林斯先生，婚約被保留下來。", "コリンズ氏を受け、婚約は残りました。", "Aceptó al señor Collins, y el compromiso se mantuvo."));
  }
  if (facts.pemberley_visit === "declined") {
    push(L("The visit to Pemberley remained declined.", "彭伯里之行始终没有成行。", "彭伯里之行始終沒有成行。", "ペンバリー訪問は、断ったままです。", "La visita a Pemberley siguió declinada."));
  } else if (facts.pemberley_visit === "visited") {
    push(L("You saw Pemberley and judged it for yourself.", "你看见了彭伯里，并且自己作了判断。", "你看見了彭伯里，並且自己作了判斷。", "ペンバリーを見て、自分で判断しました。", "Vio Pemberley y lo juzgó por sí misma."));
  }
  if (facts.wickham_account === "questioned" || facts.wickham_account === "contradicted") {
    push(L("Wickham's allegation was not treated as proof.", "韦翰的说辞没有被当成已经证实的事。", "韋翰的說辭沒有被當成已經證實的事。", "ウィッカムの申し立ては、証拠としては扱われませんでした。", "La alegación de Wickham no se trató como prueba."));
  } else if (facts.wickham_account === "heard") {
    push(L("Wickham's account of Mr Darcy remained an unverified claim.", "韦翰关于达西先生的说法仍只是未经证实的声称。", "韋翰關於達西先生的說法仍只是未經證實的聲稱。", "ウィッカムのダーシー氏についての話は、未確認の主張のままでした。", "El relato de Wickham sobre el señor Darcy siguió siendo una afirmación sin verificar."));
  }
  if (facts.darcy_explanation === "received") {
    push(L("You received Mr Darcy's account before you chose.", "你在作选择之前听到了达西先生的说明。", "你在作選擇之前聽到了達西先生的說明。", "選ぶ前に、ダーシー氏の説明を受け取りました。", "Recibió el relato del señor Darcy antes de elegir."));
  }
  if (facts.netherfield_stay === "elizabeth_stayed_home") {
    push(L("You did not go to stay at Netherfield.", "你没有去内瑟菲尔德住下。", "你沒有去內瑟菲爾德住下。", "ネザーフィールドには滞在しに行きませんでした。", "No fue a quedarse en Netherfield."));
  }
  if (facts.hunsford_journey === "declined") {
    push(L("You declined the journey to Hunsford.", "你谢绝了汉斯福之行。", "你謝絕了漢斯福之行。", "ハンズフォードへの旅は断りました。", "Declinó el viaje a Hunsford."));
  }
  if (facts.household_plan === "independent") {
    push(L("You named a household that was not a husband's.", "你选定的安身之处不属于某一位丈夫。", "你選定的安身之處不屬於某一位丈夫。", "選んだ暮らしは、夫のものではありません。", "Nombró una casa que no era la de un marido."));
  }
  if (lines.length === 0) {
    push(L("You kept the right to answer for yourself.", "回答的权利仍在你自己手里。", "回答的權利仍在你自己手裡。", "答える権利は、あなたのままです。", "Conservó el derecho de responder por sí misma."));
  }
  return lines.slice(0, 3);
}

export function divergenceLines(state: GameState, lang: Locale): string[] {
  const facts = state.facts;
  const lines: string[] = [];
  const push = (text: Localized) => lines.push(line(lang, text));
  if (facts.collins_proposal === "accepted") push(L("You are engaged to Mr Collins.", "你与柯林斯先生订了婚。", "你與柯林斯先生訂了婚。", "コリンズ氏と婚約しています。", "Está prometida con el señor Collins."));
  if (facts.collins_proposal === "refused") push(L("You refused Mr Collins.", "你拒绝了柯林斯先生。", "你拒絕了柯林斯先生。", "コリンズ氏を断りました。", "Rechazó al señor Collins."));
  if (facts.lydia_risk === "averted" || facts.lydia_brighton === "prevented") {
    push(L("Lydia's risk was averted.", "丽迪雅的危险被拦住了。", "莉迪亞的危險被攔住了。", "リディアの危険は避けられました。", "El riesgo de Lydia fue evitado."));
  }
  if (facts.pemberley_visit === "declined") push(L("The visit to Pemberley was declined.", "彭伯里之行被谢绝了。", "彭伯里之行被謝絕了。", "ペンバリー行きは断りました。", "La visita a Pemberley fue declinada."));
  if (facts.pemberley_visit === "visited") push(L("You visited Pemberley.", "你去过彭伯里。", "你去過彭伯里。", "ペンバリーを訪ねました。", "Visitó Pemberley."));
  if (facts.wickham_account === "questioned" || facts.wickham_account === "contradicted") {
    push(L("Wickham's story was not treated as proof.", "韦翰的说法没有被当成实证。", "韋翰的說法沒有被當成實證。", "ウィッカムの話は証拠になりませんでした。", "La historia de Wickham no se tomó como prueba."));
  }
  if (facts.netherfield_stay === "elizabeth_stayed_home") push(L("You did not stay at Netherfield.", "你没有留在内瑟菲尔德。", "你沒有留在內瑟菲爾德。", "ネザーフィールドには留まりませんでした。", "No se quedó en Netherfield."));
  if (facts.hunsford_journey === "declined") push(L("You declined the journey to Hunsford.", "你谢绝了去汉斯福。", "你謝絕了去漢斯福。", "ハンズフォードへは行きませんでした。", "Declinó ir a Hunsford."));
  if (facts.darcy_proposal === "refused") push(L("You refused Mr Darcy.", "你拒绝了达西先生。", "你拒絕了達西先生。", "ダーシー氏を断りました。", "Rechazó al señor Darcy."));
  if (facts.elizabeth_commitment === "darcy" || facts.darcy_proposal === "accepted") {
    push(L("You accepted Mr Darcy.", "你答应了达西先生。", "你答應了達西先生。", "ダーシー氏を受けました。", "Aceptó al señor Darcy."));
  }
  if (facts.elizabeth_commitment === "wickham") push(L("You bound yourself toward Mr Wickham.", "你与韦翰先生有了约定。", "你與韋翰先生有了約定。", "ウィッカム氏との約束を持ちました。", "Se vinculó con el señor Wickham."));
  return lines;
}

export function familyOutcomes(state: GameState, lang: Locale): string[] {
  const facts = state.facts;
  const jane: Record<typeof facts.jane_bingley, Localized> = {
    acquainted: L("Jane remains kindly disposed, and nothing is settled.", "简仍然温和，事情却还没有定。", "簡仍然溫和，事情卻還沒有定。", "ジェーンは穏やかなまま、何も決まっていません。", "Jane sigue bien dispuesta, y nada está decidido."),
    attached: L("Jane's preference for Mr Bingley is visible, and still her own.", "简对宾利先生的偏向已经看得见，却仍由她自己作主。", "簡對賓利先生的偏向已經看得見，卻仍由她自己作主。", "ジェーンのビングリー氏への傾きは見えますが、決めるのは彼女です。", "La preferencia de Jane por el señor Bingley se ve, y sigue siendo suya."),
    separated: L("Jane and Mr Bingley are apart.", "简与宾利先生分开了。", "簡與賓利先生分開了。", "ジェーンとビングリー氏は離れています。", "Jane y el señor Bingley están separados."),
    engaged: L("Jane and Mr Bingley are engaged.", "简与宾利先生订了婚。", "簡與賓利先生訂了婚。", "ジェーンとビングリー氏は婚約しています。", "Jane y el señor Bingley están prometidos."),
    married: L("Jane and Mr Bingley are married.", "简与宾利先生结了婚。", "簡與賓利先生結了婚。", "ジェーンとビングリー氏は結婚しました。", "Jane y el señor Bingley están casados."),
    declined: L("Jane declined to continue with Mr Bingley.", "简没有把与宾利先生的事继续下去。", "簡沒有把與賓利先生的事繼續下去。", "ジェーンはビングリー氏とのことを続けませんでした。", "Jane no siguió con el señor Bingley."),
  };
  const lydia: Record<typeof facts.lydia_status, Localized> = {
    home: L("Lydia is still at home.", "丽迪雅仍在家里。", "莉迪亞仍在家裡。", "リディアはまだ家にいます。", "Lydia sigue en casa."),
    brighton: L("Lydia went to Brighton.", "丽迪雅去了布莱顿。", "莉迪亞去了布萊頓。", "リディアはブライトンへ行きました。", "Lydia fue a Brighton."),
    eloped: L("Lydia left her family with Wickham.", "丽迪雅跟韦翰离开了家人。", "莉迪亞跟韋翰離開了家人。", "リディアはウィッカムと家族を離れました。", "Lydia dejó a su familia con Wickham."),
    married_wickham: L("Lydia is married to Wickham.", "丽迪雅嫁给了韦翰。", "莉迪亞嫁給了韋翰。", "リディアはウィッカムと結婚しました。", "Lydia está casada con Wickham."),
    supervised: L("Lydia stayed where she could actually be looked after.", "丽迪雅留在真正有人照看的地方。", "莉迪亞留在真正有人照看的地方。", "リディアは、本当に見守れる場所に留まりました。", "Lydia se quedó donde de verdad podían cuidarla."),
  };
  const charlotte: Record<typeof facts.charlotte_collins, Localized> = {
    unattached: L("Charlotte has not attached herself to Mr Collins.", "夏洛特没有与柯林斯先生订下关系。", "夏洛特沒有與柯林斯先生訂下關係。", "シャーロットはコリンズ氏と結ばれていません。", "Charlotte no se ha unido al señor Collins."),
    engaged: L("Charlotte has engaged herself to Mr Collins.", "夏洛特与柯林斯先生订了婚。", "夏洛特與柯林斯先生訂了婚。", "シャーロットはコリンズ氏と婚約しました。", "Charlotte se ha prometido con el señor Collins."),
    married: L("Charlotte has married Mr Collins.", "夏洛特嫁给了柯林斯先生。", "夏洛特嫁給了柯林斯先生。", "シャーロットはコリンズ氏と結婚しました。", "Charlotte se ha casado con el señor Collins."),
  };
  const georgiana = (state.knowledge.secret_georgiana ?? []).includes("elizabeth")
    ? L("You learned Georgiana's history, and it was not yours to gossip about.", "你得知了乔治安娜的往事，那不是拿来闲谈的。", "你得知了喬治安娜的往事，那不是拿來閒談的。", "ジョージアナの過去を知りましたが、噂にするものではありません。", "Supo la historia de Georgiana, y no era suya para contarla.")
    : L("Georgiana's private history was not disclosed to you.", "乔治安娜的私事没有向你披露。", "喬治安娜的私事沒有向你披露。", "ジョージアナの私事は、あなたには明かされませんでした。", "La historia privada de Georgiana no se le reveló.");
  const household: Record<typeof facts.household_plan, Localized> = {
    undecided: L("Your own household is not yet fixed.", "你自己的住处尚未定下。", "你自己的住處尚未定下。", "自分の暮らしはまだ決まっていません。", "Su propia casa aún no está fijada."),
    longbourn: L("Longbourn remains your home.", "朗博恩仍是你的家。", "龍博恩仍是你的家。", "ロングボーンがまだ家です。", "Longbourn sigue siendo su casa."),
    hunsford: L("Hunsford is the house attached to your choice.", "汉斯福是你的选择所系的那所房子。", "漢斯福是你的選擇所繫的那所房子。", "ハンズフォードは、あなたの選択に結ばれた家です。", "Hunsford es la casa unida a su elección."),
    independent: L("You have a plan for living without marrying.", "你有一个不靠婚姻过活的安排。", "你有一個不靠婚姻過活的安排。", "結婚せずに暮らす手配があります。", "Tiene un plan para vivir sin casarse."),
    pemberley: L("Pemberley is part of the future you accepted.", "彭伯里在你接受的未来里面。", "彭伯里在你接受的未來裡面。", "ペンバリーは、受けた未来の一部です。", "Pemberley forma parte del futuro que aceptó."),
    militia: L("Your plan follows the militia's uncertain lodging.", "你的安排跟着民兵队伍不稳定的住处走。", "你的安排跟著民兵隊伍不穩定的住處走。", "あなたの手配は、民兵の不安定な宿について行きます。", "Su plan sigue el alojamiento incierto de la milicia."),
  };
  return [jane[facts.jane_bingley], lydia[facts.lydia_status], charlotte[facts.charlotte_collins], georgiana, household[facts.household_plan]].map((text) => line(lang, text));
}
