import type { ActorId, BeatId } from "../engine/types";

export interface ChapterDef {
  id: string;
  number: number;
  title: { en: string; zh: string };
  concern: { en: string; zh: string };
  source: string;
  startLocation: string;
  beats: BeatId[];
  present: ActorId[];
  bridge: { en: string; zh: string };
}

export const LOCATIONS: Record<string, { en: string; zh: string }> = {
  longbourn: { en: "Longbourn", zh: "朗博恩" },
  meryton: { en: "Meryton", zh: "麦里屯" },
  meryton_assembly: { en: "Meryton assembly rooms", zh: "麦里屯集会厅" },
  netherfield: { en: "Netherfield Park", zh: "内瑟菲尔德庄园" },
  netherfield_ballroom: { en: "Netherfield ballroom", zh: "内瑟菲尔德舞厅" },
  hunsford: { en: "Hunsford parsonage", zh: "汉斯福牧师住宅" },
  rosings: { en: "Rosings Park", zh: "罗新斯庄园" },
  pemberley: { en: "Pemberley", zh: "彭伯里" },
  lambton: { en: "Lambton", zh: "兰顿" },
  brighton: { en: "Brighton", zh: "布莱顿" },
};

export const CHAPTERS: ChapterDef[] = [
  {
    id: "ch01",
    number: 1,
    title: { en: "An Assembly of Opinions", zh: "意见纷纭的舞会" },
    concern: {
      en: "A new neighbor is coming, and everyone already has a verdict.",
      zh: "新邻居将至，一室的评价已经先行。",
    },
    source: "Volume I, chapters 1–6",
    startLocation: "longbourn",
    beats: ["assembly_meeting"],
    present: ["elizabeth", "jane", "mrs_bennet", "mr_bennet", "lydia", "charlotte"],
    bridge: {
      en: "Longbourn is dressing for other people's opinions.",
      zh: "朗博恩正在为别人的眼光装扮。",
    },
  },
  {
    id: "ch02",
    number: 2,
    title: { en: "A Week at Netherfield", zh: "内瑟菲尔德的一周" },
    concern: {
      en: "Jane is invited. Whether you follow, and how long you stay, is yours.",
      zh: "简受到邀请。你去不去、留多久，由你决定。",
    },
    source: "Volume I, chapters 7–12",
    startLocation: "longbourn",
    beats: ["netherfield_stay"],
    present: ["elizabeth", "jane", "mrs_bennet", "mr_bennet", "lydia"],
    bridge: {
      en: "An invitation to Netherfield is on the table, and your mother is already pleased with it.",
      zh: "内瑟菲尔德的请柬摆在桌上，母亲已经先高兴起来。",
    },
  },
  {
    id: "ch03",
    number: 3,
    title: { en: "Officers and Invitations", zh: "军官与请柬" },
    concern: {
      en: "A clergyman arrives, an officer tells a story, and a ball is offered.",
      zh: "牧师登门，军官讲起旧事，舞会的请柬也到了。",
    },
    source: "Volume I, chapters 13–18",
    startLocation: "longbourn",
    beats: ["wickham_story", "netherfield_ball"],
    present: ["elizabeth", "jane", "lydia", "mrs_bennet", "mr_bennet", "collins"],
    bridge: {
      en: "Mr Collins has come to Longbourn with a compliment prepared for every chair in the room.",
      zh: "柯林斯先生来到朗博恩，给屋里的每把椅子都预备了一句称赞。",
    },
  },
  {
    id: "ch04",
    number: 4,
    title: { en: "An Offer of Security", zh: "一桩稳妥的求婚" },
    concern: {
      en: "Mr Collins means to propose. Your answer will stand.",
      zh: "柯林斯先生打算出声求婚。你的回答会留下来。",
    },
    source: "Volume I, chapters 19–23",
    startLocation: "longbourn",
    beats: ["collins_proposal"],
    present: ["elizabeth", "collins", "mrs_bennet", "mr_bennet", "jane", "charlotte"],
    bridge: {
      en: "The household is waiting for a question you have not agreed to answer.",
      zh: "全家都在等一个你尚未答应要回答的问题。",
    },
  },
  {
    id: "ch05",
    number: 5,
    title: { en: "Hunsford and Rosings", zh: "汉斯福与罗新斯" },
    concern: {
      en: "Kent is a visit, a future home, or a journey you can decline.",
      zh: "肯特可以是一次拜访、一处未来的家，也可以是你谢绝的远行。",
    },
    source: "Volume II, chapters 24–33",
    startLocation: "hunsford",
    beats: ["hunsford_visit"],
    present: ["elizabeth", "charlotte", "collins", "lady_catherine"],
    bridge: {
      en: "The road to Hunsford is open only if you take it.",
      zh: "通往汉斯福的路，只有你肯走才算开着。",
    },
  },
  {
    id: "ch06",
    number: 6,
    title: { en: "An Offer and an Account", zh: "一次表白与一封说明" },
    concern: {
      en: "Mr Darcy may speak. You may accept, refuse, delay, or ask for the account he owes.",
      zh: "达西先生也许会开口。你可以答应、拒绝、推迟，或向他要一个说法。",
    },
    source: "Volume II, chapters 34–36",
    startLocation: "hunsford",
    beats: ["darcy_proposal", "darcy_account"],
    present: ["elizabeth", "darcy"],
    bridge: {
      en: "A private conversation is possible. Nothing in it is already decided.",
      zh: "一场私下的谈话成为可能。其中尚无一事已经决定。",
    },
  },
  {
    id: "ch07",
    number: 7,
    title: { en: "Warnings and New Impressions", zh: "劝告与新的印象" },
    concern: {
      en: "Brighton is proposed for Lydia before any Derbyshire journey. Pemberley can be declined.",
      zh: "先有人提议让丽迪雅去布莱顿，然后才谈得上德比郡。彭伯里可以不去。",
    },
    source: "Volume III, chapters 37–45",
    startLocation: "longbourn",
    beats: ["brighton_decision", "pemberley_visit"],
    present: ["elizabeth", "lydia", "mrs_bennet", "mr_bennet", "jane"],
    bridge: {
      en: "Summer offers Lydia a camp full of officers, and later a road toward Derbyshire.",
      zh: "夏天先把一座满是军官的营地递给丽迪雅，然后才有一条通往德比郡的路。",
    },
  },
  {
    id: "ch08",
    number: 8,
    title: { en: "A Family at Risk", zh: "家人涉险" },
    concern: {
      en: "If Lydia was truly protected, there is no elopement to discover. If she was not, the family must act.",
      zh: "若丽迪雅真被看住，便没有私奔可发现。若没有，家人必须行动。",
    },
    source: "Volume III, chapters 46–52",
    startLocation: "longbourn",
    beats: ["lydia_crisis"],
    present: ["elizabeth", "jane", "mr_bennet", "mrs_bennet", "mr_gardiner"],
    bridge: {
      en: "News travels slower than a reckless plan, unless the plan was stopped at home.",
      zh: "消息总比鲁莽的计划走得慢，除非那计划在家里就被拦住。",
    },
  },
  {
    id: "ch09",
    number: 9,
    title: { en: "Whose Permission?", zh: "谁的许可" },
    concern: {
      en: "Jane may speak for herself. Lady Catherine may demand a promise. You need not give it.",
      zh: "简可以自己作主。凯瑟琳夫人也许会来要一句保证。你可以不给。",
    },
    source: "Volume III, chapters 53–57",
    startLocation: "longbourn",
    beats: ["bingley_return", "lady_catherine_audience"],
    present: ["elizabeth", "jane", "mr_bennet", "mrs_bennet", "bingley"],
    bridge: {
      en: "Longbourn has visitors again, and not all of them were invited by you.",
      zh: "朗博恩又有客人。并非每一位都是你请来的。",
    },
  },
  {
    id: "ch10",
    number: 10,
    title: { en: "A Life Chosen", zh: "自己选定的生活" },
    concern: {
      en: "Choose a future in your own words. An unmarried life is a complete ending.",
      zh: "用你自己的话选定未来。不结婚，也是一个完整的结局。",
    },
    source: "Volume III, chapters 58–61",
    startLocation: "longbourn",
    beats: ["chosen_future"],
    present: ["elizabeth", "jane", "mr_bennet", "darcy"],
    bridge: {
      en: "The last question is not what the neighborhood expects. It is what you will say.",
      zh: "最后的问题不是邻里期望什么，而是你要说什么。",
    },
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

export const PROLOGUE: { en: string; zh: string } = {
  en: `The evening at the Meryton assembly has not yet begun, though Longbourn is already loud with preparation. Your mother counts officers who have not been introduced and lace that has not been admired. Jane, fastening a glove, hopes only that the company will be kind. You stand at the window and watch the lane darken.

A new tenant has taken Netherfield Park — a Mr Bingley, said to be amiable, and said, in the next breath, to have brought a friend of greater fortune and fewer manners. Nothing has been asked of you yet except to look well and to have an opinion ready.`,
  zh: `麦里屯的舞会尚未开始，朗博恩却已经热闹起来。母亲数着尚未谋面的军官，也数着尚未被人夸过的花边。简扣手套时，只盼今晚的人都能客气些。你站在窗前，看小路一点点暗下去。

内瑟菲尔德庄园新来了一位租客，人称宾利先生，性情温和；话音未落，又有人补上一句：他带来一位朋友，家财更厚，脾气却未必同样好。眼下还没有人要求你做什么，只盼你仪态得体，并且预备好自己的看法。`,
};
