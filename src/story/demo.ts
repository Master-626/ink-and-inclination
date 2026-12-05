import type { GameState, StoryTurn } from "../engine/types";

export const OPENING_SUGGESTIONS = {
  en: [
    "I ask Jane what she hopes from the evening.",
    "I mean to judge the Netherfield party for myself.",
    "I tell my mother I will dance only if I wish to.",
  ],
  "zh-CN": [
    "我问简她对今晚有什么期望。",
    "我打算自己看看内瑟菲尔德来的人。",
    "我告诉母亲，只有我想跳的时候才会跳舞。",
  ],
} as const;

function shell(state: GameState, narration: string, suggestions: string[]): StoryTurn {
  return {
    schema_version: 1,
    base_revision: state.revision,
    narration,
    suggestions,
    state_update: {
      transition_id: "stay",
      new_events: [],
      relationship_deltas: [],
      fact_updates: [],
      knowledge_additions: [],
      thread_updates: [],
      beat_updates: [],
      ending_id: null,
    },
  };
}

function observed(
  id: string,
  text: string,
  actor: StoryTurn["state_update"]["new_events"][number]["actor"],
  known: StoryTurn["state_update"]["new_events"][number]["known_to"],
): StoryTurn["state_update"]["new_events"][number] {
  return { id, kind: "observed", text, actor, known_to: known, source_ids: [], player_quote: "" };
}

export function demoResponse(state: GameState, action: string): StoryTurn {
  const zh = state.story_language === "zh-CN";
  const text = action.toLowerCase();
  const mentionsDarcy = /darcy|达西|无礼|slight|傲/.test(text);
  const mentionsJane = /jane|简/.test(text);
  const mentionsLeave = /leave|home|不去|离开|回家|谢绝/.test(text);
  const mentionsDance = /dance|bingley|跳舞|宾利/.test(text);

  if (state.turn <= 0) {
    if (mentionsLeave) {
      const turn = shell(
        state,
        zh
          ? "你没有跟着马车走。母亲在门厅里把这叫做任性，简只把你的手套握了一握。麦里屯的灯火仍会亮起来，只是没有你的那一支舞。你在窗边听见轮子走远，知道自己把今晚的看法留在了家里。"
          : "You do not take the carriage. Your mother calls it willfulness before the door has shut, and Jane only presses your glove. The assembly will go on without your name on a card. You stay by the window until the wheels fade, and you keep the evening's opinions at home.",
        zh ? ["我明天再问简她听见了什么。"] : ["Tomorrow I will ask Jane what she heard."],
      );
      turn.state_update.transition_id = "leave_assembly";
      turn.state_update.new_events = [
        observed("new:1", "Elizabeth stayed away from the assembly.", "elizabeth", ["elizabeth", "jane", "mrs_bennet"]),
      ];
      turn.state_update.relationship_deltas = [
        { character: "mrs_bennet", metric: "rapport", delta: -2, evidence_id: "new:1" },
        { character: "jane", metric: "trust", delta: 1, evidence_id: "new:1" },
      ];
      return turn;
    }
    const turn = shell(
      state,
      mentionsDarcy
        ? zh
          ? "舞会已经开始的时候，宾利先生几乎立刻请简跳舞。他的朋友靠墙站着，像是把整间屋子当成一项义务。你听见一句不高的评价，说你还没到值得他起身的程度。你没有把这句话交给喧闹。你走到他听得见的地方，把你的意思说完，声音并不提高。达西先生短短地吃了一惊，随后的僵硬却留了下来。他鞠躬，礼貌完整，风度不足，并且承认那句评价并非说给你听——这等于承认评价本身。夏洛特的眼睛找到你，又是警告，又是好笑。争吵没有发生，冷淡也不再可能。"
          : "By the time the assembly is underway, Mr Bingley has already asked Jane to dance. His friend stands at the wall as if the room were a duty. You hear a low opinion of yourself: not tempting enough for him to stand up with. You do not give the sentence back to the noise. You stop where Mr Darcy can hear you and finish your meaning without raising your voice. His surprise is brief. The stiffness afterward is not. He bows with complete correctness and incomplete grace, and says he had not meant the remark for your ears — which admits the remark. Charlotte finds your eye, warning and amused at once. Nothing so public as a quarrel has happened, and indifference is no longer available."
        : mentionsJane
          ? zh
            ? "你跟着简走进灯火里，而不是跟着别人的议论。宾利先生很快来到她身边，笑容毫不费力。你把她的披肩拉好，低声问她是否真想跳这一支。她说想。这就够了。墙边有一个更高的人没有请你跳舞，你让这件事先过去。今晚你选择站在姐姐能够看见你的地方。"
            : "You enter with Jane rather than with the room's opinions. Mr Bingley is at her side almost at once, and his pleasure looks unforced. You settle her shawl and ask, quietly, whether she truly wants this dance. She does. That is enough. A taller man by the wall does not ask you to stand up, and you let the omission pass. Tonight you choose the place from which your sister can see you."
          : zh
            ? "集会厅又热又亮。你和夏洛特在柱子边站了一会儿，交换对花边与军官的看法，也交换一个不必说完的微笑。宾利先生正请简跳舞。他的朋友没有加入。你把这个场面看清楚，却不急着宣判。夏洛特说，有钱的人常常把沉默误当成尊严。你回答，那也要看沉默落在谁的头上。"
            : "The assembly room is hot and bright. You stand with Charlotte by a pillar and trade notes on lace, officers, and one smile that does not need to be finished. Mr Bingley is dancing with Jane. His friend has not joined them. You look long enough to understand the picture, and you are in no hurry to sentence it. Charlotte says rich men often mistake silence for dignity. You answer that it depends on whose evening the silence lands in.",
      zh
        ? ["我去问宾利先生他的朋友为何不跳舞。", "我留在简身边。"]
        : ["I ask Mr Bingley why his friend will not dance.", "I stay beside Jane."],
    );
    turn.state_update.transition_id = "enter_assembly";
    const tone = mentionsDarcy ? "Elizabeth answered Mr Darcy in person." : "Elizabeth took her own place in the assembly.";
    turn.state_update.new_events = [observed("new:1", tone, "elizabeth", ["elizabeth", "charlotte", "jane"])];
    if (mentionsDarcy) {
      turn.state_update.relationship_deltas = [
        { character: "darcy", metric: "rapport", delta: -2, evidence_id: "new:1" },
        { character: "darcy", metric: "trust", delta: 1, evidence_id: "new:1" },
      ];
    } else if (mentionsJane) {
      turn.state_update.relationship_deltas = [{ character: "jane", metric: "rapport", delta: 2, evidence_id: "new:1" }];
    } else {
      turn.state_update.relationship_deltas = [{ character: "charlotte", metric: "rapport", delta: 1, evidence_id: "new:1" }];
    }
    return turn;
  }

  if (state.turn === 1) {
    const turn = shell(
      state,
      mentionsLeave
        ? zh
          ? "你向简点了点头，便在一支舞的间隙里离开。没有人追出来挽留。门外的空气又冷又干净。你把厅里的笑声留在背后，也把尚未问出口的问题留到明天。"
          : "You catch Jane's eye and leave between dances. Nobody follows to detain you. The air outside is cold and clean. You leave the room's laughter behind, and you leave the unasked questions for tomorrow."
        : mentionsDance
          ? zh
            ? "下一支舞并不属于达西先生。宾利先生在简歇息时过来问候你，语气热诚得几乎没有防备。你问他喜不喜欢麦里屯，他认真地回答喜欢。这不能说明他的朋友，却说明他自己。你把这点记下，没有把它夸大成一场胜利。"
            : "The next dance is not Mr Darcy's to grant. While Jane rests, Mr Bingley comes over with a warmth that has not learned suspicion. You ask whether he likes Meryton, and he answers as if the question deserves a real reply. That tells you nothing final about his friend and something clear about him. You store it without promoting it into a victory."
          : zh
            ? "达西先生后来从你身边经过，停了半步，像是想把先前的场面修正得更得体。他没有道歉。他只说这间屋子比他预料的更喧闹。你说喧闹至少是诚实的。他听懂了，却不觉得有义务微笑。你们就此分开。评价还悬在那里，谁也没有把它取下来。"
            : "Mr Darcy passes later and pauses, as if a more correct version of the earlier moment might still be available. He does not apologize. He says only that the room is louder than he expected. You say that noise at least has the virtue of being honest. He understands you, and he does not feel obliged to smile. You part. The opinion is still hanging where either of you could take it down, and neither does.",
      zh ? ["我把今晚讲给简听。"] : ["I tell Jane what I think of the evening."],
    );
    if (mentionsLeave) turn.state_update.transition_id = "leave_assembly";
    turn.state_update.new_events = [
      observed(
        "new:1",
        mentionsDance ? "Elizabeth spoke with Mr Bingley." : "The assembly continued around Elizabeth.",
        "elizabeth",
        ["elizabeth", "jane"],
      ),
    ];
    if (mentionsDance) {
      turn.state_update.relationship_deltas = [{ character: "bingley", metric: "rapport", delta: 2, evidence_id: "new:1" }];
    } else if (!mentionsLeave) {
      turn.state_update.relationship_deltas = [{ character: "darcy", metric: "rapport", delta: -1, evidence_id: "new:1" }];
    }
    return turn;
  }

  const turn = shell(
    state,
    zh
      ? "灯火渐渐疏了。宾利先生还在说他会喜欢这个地方，简相信他。达西先生已经取回了帽子，仿佛义务已经完成。你走回夜色里时，并没有答应任何人任何事。麦里屯会把今晚改写成它爱听的版本。你自己的版本还在。"
      : "The candles thin. Mr Bingley is still saying he shall like the neighborhood, and Jane believes him. Mr Darcy has recovered his hat, as if a duty were complete. You walk back into the night having promised nobody anything. Meryton will rewrite the evening into the version it prefers. Yours remains.",
    [],
  );
  if (mentionsLeave) turn.state_update.transition_id = "leave_assembly";
  turn.state_update.new_events = [
    observed("new:1", "The assembly reached a consequence Elizabeth could name.", "narrator", ["elizabeth", "jane"]),
  ];
  if (state.beats.assembly_meeting.outcome === "pending") {
    turn.state_update.beat_updates = [
      {
        beat_id: "assembly_meeting",
        outcome: mentionsLeave ? "transformed" : "fulfilled",
        reason: "The assembly produced a real social consequence.",
        evidence_id: "new:1",
      },
    ];
  }
  return turn;
}
