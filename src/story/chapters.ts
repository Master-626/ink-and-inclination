import type { ActorId, BeatId } from "../engine/types";
import { L, type Localized } from "../locale";

export interface ChapterDef {
  id: string;
  number: number;
  title: Localized;
  concern: Localized;
  source: string;
  startLocation: string;
  beats: BeatId[];
  present: ActorId[];
  bridge: Localized;
}

export const LOCATIONS: Record<string, Localized> = {
  longbourn: L("Longbourn", "朗博恩", "龍博恩", "ロングボーン", "Longbourn"),
  meryton: L("Meryton", "麦里屯", "麥里屯", "メリトン", "Meryton"),
  meryton_assembly: L("Meryton assembly rooms", "麦里屯集会厅", "麥里屯集會廳", "メリトンの集会場", "salones de la asamblea de Meryton"),
  netherfield: L("Netherfield Park", "内瑟菲尔德庄园", "內瑟菲爾德莊園", "ネザーフィールド", "Netherfield Park"),
  netherfield_ballroom: L("Netherfield ballroom", "内瑟菲尔德舞厅", "內瑟菲爾德舞廳", "ネザーフィールドの舞踏室", "salón de Netherfield"),
  hunsford: L("Hunsford parsonage", "汉斯福牧师住宅", "漢斯福牧師住宅", "ハンズフォードの牧師館", "casa parroquial de Hunsford"),
  rosings: L("Rosings Park", "罗新斯庄园", "羅新斯莊園", "ロシングス", "Rosings Park"),
  pemberley: L("Pemberley", "彭伯里", "彭伯里", "ペンバリー", "Pemberley"),
  lambton: L("Lambton", "兰顿", "蘭頓", "ランブトン", "Lambton"),
  brighton: L("Brighton", "布莱顿", "布萊頓", "ブライトン", "Brighton"),
};

export const CHAPTERS: ChapterDef[] = [
  {
    id: "ch01",
    number: 1,
    title: L("An Assembly of Opinions", "意见纷纭的舞会", "意見紛紜的舞會", "意見の集う夜会", "Una asamblea de opiniones"),
    concern: L(
      "A new neighbor is coming, and everyone already has a verdict.",
      "新邻居将至，一室的评价已经先行。",
      "新鄰居將至，一室的評價已經先行。",
      "新しい隣人が来る前に、部屋の評価は先に着いています。",
      "Llega un vecino nuevo, y la sala ya tiene un veredicto.",
    ),
    source: "Volume I, chapters 1–6",
    startLocation: "longbourn",
    beats: ["assembly_meeting"],
    present: ["elizabeth", "jane", "mrs_bennet", "mr_bennet", "lydia", "charlotte"],
    bridge: L(
      "Longbourn is dressing for other people's opinions.",
      "朗博恩正在为别人的眼光装扮。",
      "龍博恩正在為別人的眼光裝扮。",
      "ロングボーンは、他人の目のために支度をしています。",
      "Longbourn se viste para las opiniones ajenas.",
    ),
  },
  {
    id: "ch02",
    number: 2,
    title: L("A Week at Netherfield", "内瑟菲尔德的一周", "內瑟菲爾德的一週", "ネザーフィールドの一週間", "Una semana en Netherfield"),
    concern: L(
      "Jane is invited. Whether you follow, and how long you stay, is yours.",
      "简受到邀请。你去不去、留多久，由你决定。",
      "簡受到邀請。你去不去、留多久，由你決定。",
      "ジェーンは招かれています。ついて行くか、どれだけ滞在するかはあなた次第です。",
      "Jane está invitada. Si la sigue, y cuánto se queda, lo decide usted.",
    ),
    source: "Volume I, chapters 7–12",
    startLocation: "longbourn",
    beats: ["netherfield_stay"],
    present: ["elizabeth", "jane", "mrs_bennet", "mr_bennet", "lydia"],
    bridge: L(
      "An invitation to Netherfield is on the table, and your mother is already pleased with it.",
      "内瑟菲尔德的请柬摆在桌上，母亲已经先高兴起来。",
      "內瑟菲爾德的請柬擺在桌上，母親已經先高興起來。",
      "ネザーフィールドへの招待が卓にあり、母はもう喜んでいます。",
      "La invitación a Netherfield está sobre la mesa, y su madre ya está contenta.",
    ),
  },
  {
    id: "ch03",
    number: 3,
    title: L("Officers and Invitations", "军官与请柬", "軍官與請柬", "士官と招待", "Oficiales e invitaciones"),
    concern: L(
      "A clergyman arrives, an officer tells a story, and a ball is offered.",
      "牧师登门，军官讲起旧事，舞会的请柬也到了。",
      "牧師登門，軍官講起舊事，舞會的請柬也到了。",
      "牧師が訪れ、士官が昔話をし、舞踏会の招待が届きます。",
      "Llega un clérigo, un oficial cuenta una historia y se ofrece un baile.",
    ),
    source: "Volume I, chapters 13–18",
    startLocation: "longbourn",
    beats: ["wickham_story", "netherfield_ball"],
    present: ["elizabeth", "jane", "lydia", "mrs_bennet", "mr_bennet", "collins"],
    bridge: L(
      "Mr Collins has come to Longbourn with a compliment prepared for every chair in the room.",
      "柯林斯先生来到朗博恩，给屋里的每把椅子都预备了一句称赞。",
      "柯林斯先生來到龍博恩，給屋裡的每把椅子都預備了一句稱讚。",
      "コリンズ氏は、部屋の椅子ごとに褒め言葉を用意してロングボーンへ来ました。",
      "El señor Collins ha llegado a Longbourn con un cumplido preparado para cada silla.",
    ),
  },
  {
    id: "ch04",
    number: 4,
    title: L("An Offer of Security", "一桩稳妥的求婚", "一樁穩妥的求婚", "安定という申し込み", "Una oferta de seguridad"),
    concern: L(
      "Mr Collins means to propose. Your answer will stand.",
      "柯林斯先生打算出声求婚。你的回答会留下来。",
      "柯林斯先生打算出聲求婚。你的回答會留下來。",
      "コリンズ氏は求婚するつもりです。あなたの答えは残ります。",
      "El señor Collins piensa proponer matrimonio. Su respuesta permanecerá.",
    ),
    source: "Volume I, chapters 19–23",
    startLocation: "longbourn",
    beats: ["collins_proposal"],
    present: ["elizabeth", "collins", "mrs_bennet", "mr_bennet", "jane", "charlotte"],
    bridge: L(
      "The household is waiting for a question you have not agreed to answer.",
      "全家都在等一个你尚未答应要回答的问题。",
      "全家都在等一個你尚未答應要回答的問題。",
      "家の者は、まだ答えると決めていない質問を待っています。",
      "La casa espera una pregunta que usted no ha aceptado contestar.",
    ),
  },
  {
    id: "ch05",
    number: 5,
    title: L("Hunsford and Rosings", "汉斯福与罗新斯", "漢斯福與羅新斯", "ハンズフォードとロシングス", "Hunsford y Rosings"),
    concern: L(
      "Kent is a visit, a future home, or a journey you can decline.",
      "肯特可以是一次拜访、一处未来的家，也可以是你谢绝的远行。",
      "肯特可以是一次拜訪、一處未來的家，也可以是你謝絕的遠行。",
      "ケントは訪問でも、将来の家でも、断れる旅でもあります。",
      "Kent puede ser una visita, una casa futura o un viaje que usted decline.",
    ),
    source: "Volume II, chapters 24–33",
    startLocation: "hunsford",
    beats: ["hunsford_visit"],
    present: ["elizabeth", "charlotte", "collins", "lady_catherine"],
    bridge: L(
      "The road to Hunsford is open only if you take it.",
      "通往汉斯福的路，只有你肯走才算开着。",
      "通往漢斯福的路，只有你肯走才算開著。",
      "ハンズフォードへの道は、あなたが歩くときだけ開いています。",
      "El camino a Hunsford solo está abierto si usted lo toma.",
    ),
  },
  {
    id: "ch06",
    number: 6,
    title: L("An Offer and an Account", "一次表白与一封说明", "一次表白與一封說明", "申し出と弁明", "Una oferta y un relato"),
    concern: L(
      "Mr Darcy may speak. You may accept, refuse, delay, or ask for the account he owes.",
      "达西先生也许会开口。你可以答应、拒绝、推迟，或向他要一个说法。",
      "達西先生也許會開口。你可以答應、拒絕、推遲，或向他要一個說法。",
      "ダーシー氏は口を開くかもしれません。受ける、断る、延ばす、説明を求める、のいずれもできます。",
      "El señor Darcy puede hablar. Usted puede aceptar, rechazar, aplazar o pedir la explicación que debe.",
    ),
    source: "Volume II, chapters 34–36",
    startLocation: "hunsford",
    beats: ["darcy_proposal", "darcy_account"],
    present: ["elizabeth", "darcy"],
    bridge: L(
      "A private conversation is possible. Nothing in it is already decided.",
      "一场私下的谈话成为可能。其中尚无一事已经决定。",
      "一場私下的談話成為可能。其中尚無一事已經決定。",
      "二人だけの会話は可能です。その中で、まだ何も決まっていません。",
      "Una conversación privada es posible. Nada en ella está ya decidido.",
    ),
  },
  {
    id: "ch07",
    number: 7,
    title: L("Warnings and New Impressions", "劝告与新的印象", "勸告與新的印象", "警告と新しい印象", "Advertencias e impresiones nuevas"),
    concern: L(
      "Brighton is proposed for Lydia before any Derbyshire journey. Pemberley can be declined.",
      "先有人提议让丽迪雅去布莱顿，然后才谈得上德比郡。彭伯里可以不去。",
      "先有人提議讓莉迪亞去布萊頓，然後才談得上德比郡。彭伯里可以不去。",
      "ダービーシャーの前に、リディアのブライトン行きが議題です。ペンバリーは断れます。",
      "Antes de Derbyshire se propone Brighton para Lydia. Pemberley puede declinarse.",
    ),
    source: "Volume III, chapters 37–45",
    startLocation: "longbourn",
    beats: ["brighton_decision", "pemberley_visit"],
    present: ["elizabeth", "lydia", "mrs_bennet", "mr_bennet", "jane"],
    bridge: L(
      "Summer offers Lydia a camp full of officers, and later a road toward Derbyshire.",
      "夏天先把一座满是军官的营地递给丽迪雅，然后才有一条通往德比郡的路。",
      "夏天先把一座滿是軍官的營地遞給莉迪亞，然後才有一條通往德比郡的路。",
      "夏はまず、士官の多い宿営をリディアに差し出し、そのあとでダービーシャーへの道を開きます。",
      "El verano ofrece a Lydia un campamento lleno de oficiales y, después, un camino a Derbyshire.",
    ),
  },
  {
    id: "ch08",
    number: 8,
    title: L("A Family at Risk", "家人涉险", "家人涉險", "危うい家族", "Una familia en riesgo"),
    concern: L(
      "If Lydia was truly protected, there is no elopement to discover. If she was not, the family must act.",
      "若丽迪雅真被看住，便没有私奔可发现。若没有，家人必须行动。",
      "若莉迪亞真被看住，便沒有私奔可發現。若沒有，家人必須行動。",
      "リディアが本当に守られていれば、駆け落ちは起きません。守られていなければ、家族が動きます。",
      "Si Lydia quedó de verdad protegida, no hay fuga que descubrir. Si no, la familia debe actuar.",
    ),
    source: "Volume III, chapters 46–52",
    startLocation: "longbourn",
    beats: ["lydia_crisis"],
    present: ["elizabeth", "jane", "mr_bennet", "mrs_bennet", "mr_gardiner"],
    bridge: L(
      "News travels slower than a reckless plan, unless the plan was stopped at home.",
      "消息总比鲁莽的计划走得慢，除非那计划在家里就被拦住。",
      "消息總比魯莽的計劃走得慢，除非那計劃在家裡就被攔住。",
      "知らせは無鉄砲な計画より遅く着きます。家で止めていない限りは。",
      "Las noticias viajan más despacio que un plan imprudente, salvo que el plan se detuviera en casa.",
    ),
  },
  {
    id: "ch09",
    number: 9,
    title: L("Whose Permission?", "谁的许可", "誰的許可", "誰の許可か", "¿El permiso de quién?"),
    concern: L(
      "Jane may speak for herself. Lady Catherine may demand a promise. You need not give it.",
      "简可以自己作主。凯瑟琳夫人也许会来要一句保证。你可以不给。",
      "簡可以自己作主。凱薩琳夫人也許會來要一句保證。你可以不給。",
      "ジェーンは自分で言えます。キャサリン夫人は約束を求めるかもしれません。与えなくてよいのです。",
      "Jane puede hablar por sí misma. Lady Catherine puede exigir una promesa. Usted no tiene que darla.",
    ),
    source: "Volume III, chapters 53–57",
    startLocation: "longbourn",
    beats: ["bingley_return", "lady_catherine_audience"],
    present: ["elizabeth", "jane", "mr_bennet", "mrs_bennet", "bingley"],
    bridge: L(
      "Longbourn has visitors again, and not all of them were invited by you.",
      "朗博恩又有客人。并非每一位都是你请来的。",
      "龍博恩又有客人。並非每一位都是你請來的。",
      "ロングボーンにまた客が来ます。全員をあなたが招いたわけではありません。",
      "Longbourn tiene visitas otra vez, y no todas las invitó usted.",
    ),
  },
  {
    id: "ch10",
    number: 10,
    title: L("A Life Chosen", "自己选定的生活", "自己選定的生活", "自分で選ぶ暮らし", "Una vida elegida"),
    concern: L(
      "Choose a future in your own words. An unmarried life is a complete ending.",
      "用你自己的话选定未来。不结婚，也是一个完整的结局。",
      "用你自己的話選定未來。不結婚，也是一個完整的結局。",
      "将来を自分の言葉で選んでください。結婚しないことも、完全な結末です。",
      "Elija un futuro con sus palabras. Una vida sin matrimonio es un final completo.",
    ),
    source: "Volume III, chapters 58–61",
    startLocation: "longbourn",
    beats: ["chosen_future"],
    present: ["elizabeth", "jane", "mr_bennet", "darcy"],
    bridge: L(
      "The last question is not what the neighborhood expects. It is what you will say.",
      "最后的问题不是邻里期望什么，而是你要说什么。",
      "最後的問題不是鄰里期望什麼，而是你要說什麼。",
      "最後の問いは、近所が何を期待するかではありません。あなたが何を言うかです。",
      "La última pregunta no es lo que espera el vecindario. Es lo que usted dirá.",
    ),
  },
];

export const CHAPTER_BY_ID: Record<string, ChapterDef> = Object.fromEntries(
  CHAPTERS.map((chapter) => [chapter.id, chapter]),
);

export const NEXT_CHAPTER: Record<string, string | null> = {
  ch01: "ch02",
  ch02: "ch03",
  ch03: "ch04",
  ch04: "ch05",
  ch05: "ch06",
  ch06: "ch07",
  ch07: "ch08",
  ch08: "ch09",
  ch09: "ch10",
  ch10: null,
};

export function chapterIndex(id: string): number {
  const found = CHAPTERS.find((chapter) => chapter.id === id);
  return found ? found.number : 0;
}

export const PROLOGUE: Localized = L(
  `The evening at the Meryton assembly has not yet begun, though Longbourn is already loud with preparation. Your mother counts officers who have not been introduced and lace that has not been admired. Jane, fastening a glove, hopes only that the company will be kind. You stand at the window and watch the lane darken.

A new tenant has taken Netherfield Park — a Mr Bingley, said to be amiable, and said, in the next breath, to have brought a friend of greater fortune and fewer manners. Nothing has been asked of you yet except to look well and to have an opinion ready.`,
  `麦里屯的舞会尚未开始，朗博恩却已经热闹起来。母亲数着尚未谋面的军官，也数着尚未被人夸过的花边。简扣手套时，只盼今晚的人都能客气些。你站在窗前，看小路一点点暗下去。

内瑟菲尔德庄园新来了一位租客，人称宾利先生，性情温和；话音未落，又有人补上一句：他带来一位朋友，家财更厚，脾气却未必同样好。眼下还没有人要求你做什么，只盼你仪态得体，并且预备好自己的看法。`,
  `麥里屯的舞會尚未開始，龍博恩卻已經熱鬧起來。母親數著尚未謀面的軍官，也數著尚未被人誇過的花邊。簡扣手套時，只盼今晚的人都能客氣些。你站在窗前，看小路一點點暗下去。

內瑟菲爾德莊園新來了一位租客，人稱賓利先生，性情溫和；話音未落，又有人補上一句：他帶來一位朋友，家財更厚，脾氣卻未必同樣好。眼下還沒有人要求你做什麼，只盼你儀態得體，並且預備好自己的看法。`,
  `メリトンの集会はまだ始まっていません。ロングボーンのほうは、もう支度で騒がしいのです。母は、まだ紹介されていない士官と、まだ誰にも褒められていないレースを数えています。ジェーンは手袋を留めながら、今夜の人々がせめて親切であってほしいと願うだけです。あなたは窓辺に立ち、小路が暗くなるのを見ています。

ネザーフィールドには新しい借家人、ビングリー氏が来たといいます。人当たりがよい、と。その次の息で、財産はさらに厚く、態度は必ずしも同じではない友人を連れてきた、とも。まだ誰もあなたに何かを求めてはいません。身だしなみが整い、自分の判断を用意していることだけを期待しています。`,
  `La asamblea de Meryton aún no ha empezado, aunque Longbourn ya está ruidosa de preparativos. Tu madre cuenta oficiales a quienes nadie ha presentado y encajes que nadie ha admirado. Jane, abrochándose un guante, solo espera que la compañía sea amable. Estás junto a la ventana y miras cómo se oscurece el camino.

Un nuevo arrendatario ha tomado Netherfield Park: un señor Bingley, de quien se dice que es afable y, en el mismo aliento, que ha traído a un amigo de mayor fortuna y menos maneras. Nadie te ha pedido todavía nada, salvo presentarte bien y tener lista una opinión.`,
);
