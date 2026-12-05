import type { GameState, StoryTurn } from "../engine/types";
import { L, type Localized } from "../locale";

export const OPENING_SUGGESTIONS: Record<GameState["story_language"], readonly [string, string, string]> = {
  en: [
    "I ask Jane what she hopes from the evening.",
    "I mean to judge the Netherfield party for myself.",
    "I tell my mother I will dance only if I wish to.",
  ],
  "zh-Hans": [
    "我问简她对今晚有什么期望。",
    "我打算自己看看内瑟菲尔德来的人。",
    "我告诉母亲，只有我想跳的时候才会跳舞。",
  ],
  "zh-Hant": [
    "我問簡她對今晚有什麼期望。",
    "我打算自己看看內瑟菲爾德來的人。",
    "我告訴母親，只有我想跳的時候才會跳舞。",
  ],
  ja: [
    "ジェーンに、今夜何を望むか尋ねる。",
    "ネザーフィールドの一行は、自分の目で見定める。",
    "母には、踊りたいときだけ踊ると言う。",
  ],
  es: [
    "Le pregunto a Jane qué espera de la velada.",
    "Pienso juzgar por mí misma al grupo de Netherfield.",
    "Le digo a mi madre que bailaré solo si quiero.",
  ],
};

function say(state: GameState, text: Localized): string {
  return text[state.story_language];
}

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
  const text = action.toLowerCase();
  const mentionsDarcy = /darcy|达西|達西|ダーシー|无礼|無禮|slight|傲/.test(text);
  const mentionsJane = /jane|简|簡|ジェーン/.test(text);
  const mentionsLeave = /leave|home|不去|离开|離開|回家|谢绝|謝絕|帰ら|no voy|no iré|me quedo/.test(text);
  const mentionsDance = /dance|bingley|跳舞|宾利|賓利|ビングリー|bailar|baile/.test(text);

  if (state.turn <= 0) {
    if (mentionsLeave) {
      const turn = shell(
        state,
        say(state, L(
          "You do not take the carriage. Your mother calls it willfulness before the door has shut, and Jane only presses your glove. The assembly will go on without your name on a card. You stay by the window until the wheels fade, and you keep the evening's opinions at home.",
          "你没有跟着马车走。母亲在门厅里把这叫做任性，简只把你的手套握了一握。麦里屯的灯火仍会亮起来，只是没有你的那一支舞。你在窗边听见轮子走远，知道自己把今晚的看法留在了家里。",
          "你沒有跟著馬車走。母親在門廳裡把這叫做任性，簡只把你的手套握了一握。麥里屯的燈火仍會亮起來，只是沒有你的那一支舞。你在窗邊聽見輪子走遠，知道自己把今晚的看法留在了家裡。",
          "あなたは馬車に乗りません。母は戸が閉まる前にそれをわがままと呼び、ジェーンは手袋を握るだけです。集会は、あなたの名前のないカードのまま進みます。車輪の音が消えるまで窓辺に残り、今夜の判断は家に置いておきます。",
          "No tomas el carruaje. Tu madre llama a eso capricho antes de que se cierre la puerta, y Jane solo te aprieta el guante. La asamblea seguirá sin tu nombre en una tarjeta. Te quedas en la ventana hasta que las ruedas se apagan, y dejas en casa las opiniones de la noche.",
        )),
        [say(state, L("Tomorrow I will ask Jane what she heard.", "我明天再问简她听见了什么。", "我明天再問簡她聽見了什麼。", "明日、ジェーンに何を聞いたか尋ねよう。", "Mañana le preguntaré a Jane qué oyó."))],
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
        ? say(state, L(
          "By the time the assembly is underway, Mr Bingley has already asked Jane to dance. His friend stands at the wall as if the room were a duty. You hear a low opinion of yourself: not tempting enough for him to stand up with. You do not give the sentence back to the noise. You stop where Mr Darcy can hear you and finish your meaning without raising your voice. His surprise is brief. The stiffness afterward is not. He bows with complete correctness and incomplete grace, and says he had not meant the remark for your ears — which admits the remark. Charlotte finds your eye, warning and amused at once. Nothing so public as a quarrel has happened, and indifference is no longer available.",
          "舞会已经开始的时候，宾利先生几乎立刻请简跳舞。他的朋友靠墙站着，像是把整间屋子当成一项义务。你听见一句不高的评价，说你还没到值得他起身的程度。你没有把这句话交给喧闹。你走到他听得见的地方，把你的意思说完，声音并不提高。达西先生短短地吃了一惊，随后的僵硬却留了下来。他鞠躬，礼貌完整，风度不足，并且承认那句评价并非说给你听——这等于承认评价本身。夏洛特的眼睛找到你，又是警告，又是好笑。争吵没有发生，冷淡也不再可能。",
          "舞會已經開始的時候，賓利先生幾乎立刻請簡跳舞。他的朋友靠牆站著，像是把整間屋子當成一項義務。你聽見一句不高的評價，說你還沒到值得他起身的程度。你沒有把這句話交給喧鬧。你走到他聽得見的地方，把你的意思說完，聲音並不提高。達西先生短短地吃了一驚，隨後的僵硬卻留了下來。他鞠躬，禮貌完整，風度不足，並且承認那句評價並非說給你聽——這等於承認評價本身。夏洛特的眼睛找到你，又是警告，又是好笑。爭吵沒有發生，冷淡也不再可能。",
          "集会が始まると、ビングリー氏はほとんどすぐにジェーンを踊りの相手に誘います。友人は、部屋全体が義務であるかのように壁際に立っています。あなたは、自分についての低い評価を聞きます。立ち上がるに値しない、と。その一言をざわめきに返しはしません。ダーシー氏の耳に届くところまで歩み、声を上げずに意を尽くします。驚きは短く、そのあとの硬さは残ります。礼は完全で、風情は不足したまま頭を下げ、その言葉はあなたの耳のためのものではなかった、と言います。つまり、言葉そのものは認めたのです。シャーロットの目があなたを見つけ、警告とおかしみが同時にあります。公然の争いにはならず、無関心ももう使えません。",
          "Cuando la asamblea ya va en marcha, el señor Bingley ya ha pedido a Jane que baile. Su amigo permanece junto a la pared, como si la sala fuera un deber. Oyes una opinión baja sobre ti: no lo bastante tentadora para que se levante. No devuelves la frase al ruido. Te detienes donde el señor Darcy puede oírte y terminas tu sentido sin alzar la voz. La sorpresa es breve. La rigidez que sigue, no. Se inclina con corrección completa y gracia incompleta, y dice que no había destinado el comentario a tus oídos, lo cual admite el comentario. Charlotte te encuentra la mirada, advertencia y risa a la vez. No ha habido una riña pública, y la indiferencia ya no está disponible.",
        ))
        : mentionsJane
          ? say(state, L(
            "You enter with Jane rather than with the room's opinions. Mr Bingley is at her side almost at once, and his pleasure looks unforced. You settle her shawl and ask, quietly, whether she truly wants this dance. She does. That is enough. A taller man by the wall does not ask you to stand up, and you let the omission pass. Tonight you choose the place from which your sister can see you.",
            "你跟着简走进灯火里，而不是跟着别人的议论。宾利先生很快来到她身边，笑容毫不费力。你把她的披肩拉好，低声问她是否真想跳这一支。她说想。这就够了。墙边有一个更高的人没有请你跳舞，你让这件事先过去。今晚你选择站在姐姐能够看见你的地方。",
            "你跟著簡走進燈火裡，而不是跟著別人的議論。賓利先生很快來到她身邊，笑容毫不費力。你把她的披肩拉好，低聲問她是否真想跳這一支。她說想。這就夠了。牆邊有一個更高的人沒有請你跳舞，你讓這件事先過去。今晚你選擇站在姐姐能夠看見你的地方。",
            "あなたは、部屋の噂ではなくジェーンと一緒に灯りの中へ入ります。ビングリー氏はほとんどすぐに彼女のそばへ来て、笑みは無理がありません。肩掛けを直しながら、この踊りを本当に望むのかと低く尋ねます。望む、と彼女は言います。それで十分です。壁際の背の高い人はあなたを誘いません。その欠落は、今夜は通します。あなたは、姉から見える場所を選びます。",
            "Entras con Jane, no con las opiniones de la sala. El señor Bingley está a su lado casi enseguida, y su gusto no parece forzado. Le arreglas el chal y le preguntas, en voz baja, si de verdad quiere este baile. Sí. Con eso basta. Un hombre más alto, junto a la pared, no te pide que bailes, y dejas pasar la omisión. Esta noche eliges el sitio desde el que tu hermana puede verte.",
          ))
          : say(state, L(
            "The assembly room is hot and bright. You stand with Charlotte by a pillar and trade notes on lace, officers, and one smile that does not need to be finished. Mr Bingley is dancing with Jane. His friend has not joined them. You look long enough to understand the picture, and you are in no hurry to sentence it. Charlotte says rich men often mistake silence for dignity. You answer that it depends on whose evening the silence lands in.",
            "集会厅又热又亮。你和夏洛特在柱子边站了一会儿，交换对花边与军官的看法，也交换一个不必说完的微笑。宾利先生正请简跳舞。他的朋友没有加入。你把这个场面看清楚，却不急着宣判。夏洛特说，有钱的人常常把沉默误当成尊严。你回答，那也要看沉默落在谁的头上。",
            "集會廳又熱又亮。你和夏洛特在柱子邊站了一會兒，交換對花邊與軍官的看法，也交換一個不必說完的微笑。賓利先生正請簡跳舞。他的朋友沒有加入。你把這個場面看清楚，卻不急著宣判。夏洛特說，有錢的人常常把沉默誤當成尊嚴。你回答，那也要看沉默落在誰的頭上。",
            "集会室は熱く、明るいです。あなたはシャーロットと柱のそばに立ち、レースと士官と、言い切らなくてよい微笑とを交換します。ビングリー氏はジェーンと踊っています。友人は加わっていません。絵を理解するだけ長く見て、急いで判決は下しません。シャーロットは、金持ちは沈黙を威厳と取り違えがちだ、と言います。あなたは、その沈黙が誰の夜に落ちるかによると答えます。",
            "La sala está caliente y clara. Te quedas con Charlotte junto a una columna y cambiáis notas sobre encajes, oficiales y una sonrisa que no hace falta terminar. El señor Bingley baila con Jane. Su amigo no se ha unido. Miras lo bastante para entender el cuadro, y no tienes prisa por sentenciarlo. Charlotte dice que los ricos suelen confundir el silencio con la dignidad. Respondes que depende de sobre quién cae ese silencio.",
          )),
      [
        say(state, L("I ask Mr Bingley why his friend will not dance.", "我去问宾利先生他的朋友为何不跳舞。", "我去問賓利先生他的朋友為何不跳舞。", "ビングリー氏に、友人が踊らない理由を尋ねる。", "Le pregunto al señor Bingley por qué su amigo no baila.")),
        say(state, L("I stay beside Jane.", "我留在简身边。", "我留在簡身邊。", "ジェーンのそばにいる。", "Me quedo junto a Jane.")),
      ],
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
        ? say(state, L(
          "You catch Jane's eye and leave between dances. Nobody follows to detain you. The air outside is cold and clean. You leave the room's laughter behind, and you leave the unasked questions for tomorrow.",
          "你向简点了点头，便在一支舞的间隙里离开。没有人追出来挽留。门外的空气又冷又干净。你把厅里的笑声留在背后，也把尚未问出口的问题留到明天。",
          "你向簡點了點頭，便在一支舞的間隙裡離開。沒有人追出來挽留。門外的空氣又冷又乾淨。你把廳裡的笑聲留在背後，也把尚未問出口的問題留到明天。",
          "ジェーンと目を合わせ、踊りの合間に出ます。引き止める人はいません。外の空気は冷たく、きれいです。部屋の笑いを背後に残し、まだ尋ねていない問いも明日に残します。",
          "Cruzas la mirada con Jane y sales entre dos bailes. Nadie te sigue para detenerte. El aire de fuera está frío y limpio. Dejas atrás la risa de la sala, y dejas para mañana las preguntas que no hiciste.",
        ))
        : mentionsDance
          ? say(state, L(
            "The next dance is not Mr Darcy's to grant. While Jane rests, Mr Bingley comes over with a warmth that has not learned suspicion. You ask whether he likes Meryton, and he answers as if the question deserves a real reply. That tells you nothing final about his friend and something clear about him. You store it without promoting it into a victory.",
            "下一支舞并不属于达西先生。宾利先生在简歇息时过来问候你，语气热诚得几乎没有防备。你问他喜不喜欢麦里屯，他认真地回答喜欢。这不能说明他的朋友，却说明他自己。你把这点记下，没有把它夸大成一场胜利。",
            "下一支舞並不屬於達西先生。賓利先生在簡歇息時過來問候你，語氣熱誠得幾乎沒有防備。你問他喜不喜歡麥里屯，他認真地回答喜歡。這不能說明他的朋友，卻說明他自己。你把這點記下，沒有把它誇大成一場勝利。",
            "次の踊りは、ダーシー氏が許すものではありません。ジェーンが休むあいだ、ビングリー氏が疑いを知らない温かさで近づきます。メリトンは好きかと尋ねると、その問いが本当の返事に値するかのように答えます。友人については最後のことは何も言わず、彼自身のことははっきりします。勝利に祭り上げずに、覚えておきます。",
            "El siguiente baile no lo concede el señor Darcy. Mientras Jane descansa, el señor Bingley se acerca con una calidez que no ha aprendido la sospecha. Le preguntas si le gusta Meryton, y responde como si la pregunta mereciera una respuesta de verdad. No dice nada definitivo de su amigo y dice algo claro de sí mismo. Lo guardas sin convertirlo en una victoria.",
          ))
          : say(state, L(
            "Mr Darcy passes later and pauses, as if a more correct version of the earlier moment might still be available. He does not apologize. He says only that the room is louder than he expected. You say that noise at least has the virtue of being honest. He understands you, and he does not feel obliged to smile. You part. The opinion is still hanging where either of you could take it down, and neither does.",
            "达西先生后来从你身边经过，停了半步，像是想把先前的场面修正得更得体。他没有道歉。他只说这间屋子比他预料的更喧闹。你说喧闹至少是诚实的。他听懂了，却不觉得有义务微笑。你们就此分开。评价还悬在那里，谁也没有把它取下来。",
            "達西先生後來從你身邊經過，停了半步，像是想把先前的場面修正得更得體。他沒有道歉。他只說這間屋子比他預料的更喧鬧。你說喧鬧至少是誠實的。他聽懂了，卻不覺得有義務微笑。你們就此分開。評價還懸在那裡，誰也沒有把它取下來。",
            "あとでダーシー氏がそばを通り、半歩止まります。先ほどの場面をもっと作法どおりに直せるかのように。謝罪はしません。部屋が思ったより騒がしい、とだけ言います。あなたは、騒ぎには少なくとも正直という美点がある、と答えます。彼は理解しますが、微笑む義務は感じません。そこで別れます。評価はまだ吊るされたまま、どちらも下ろしません。",
            "Más tarde el señor Darcy pasa y se detiene, como si aún cupiera una versión más correcta del momento anterior. No se disculpa. Solo dice que la sala es más ruidosa de lo que esperaba. Dices que el ruido al menos tiene la virtud de ser honesto. Te entiende, y no se siente obligado a sonreír. Os separáis. La opinión sigue colgada donde cualquiera de los dos podría bajarla, y ninguno lo hace.",
          )),
      [say(state, L("I tell Jane what I think of the evening.", "我把今晚讲给简听。", "我把今晚講給簡聽。", "今夜のことをジェーンに話す。", "Le cuento a Jane lo que pienso de la velada."))],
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
    say(state, L(
      "The candles thin. Mr Bingley is still saying he shall like the neighborhood, and Jane believes him. Mr Darcy has recovered his hat, as if a duty were complete. You walk back into the night having promised nobody anything. Meryton will rewrite the evening into the version it prefers. Yours remains.",
      "灯火渐渐疏了。宾利先生还在说他会喜欢这个地方，简相信他。达西先生已经取回了帽子，仿佛义务已经完成。你走回夜色里时，并没有答应任何人任何事。麦里屯会把今晚改写成它爱听的版本。你自己的版本还在。",
      "燈火漸漸疏了。賓利先生還在說他會喜歡這個地方，簡相信他。達西先生已經取回了帽子，彷彿義務已經完成。你走回夜色裡時，並沒有答應任何人任何事。麥里屯會把今晚改寫成它愛聽的版本。你自己的版本還在。",
      "灯がまばらになります。ビングリー氏はまだ、この土地が気に入るだろうと言い、ジェーンはそれを信じます。ダーシー氏は帽子を取り戻し、義務が終わったかのようです。誰にも何も約束しないまま、夜の中へ戻ります。メリトンは今夜を、自分の好む話に書き換えるでしょう。あなたの話は残ります。",
      "Las velas menguan. El señor Bingley sigue diciendo que el vecindario le gustará, y Jane le cree. El señor Darcy ha recuperado el sombrero, como si un deber hubiera terminado. Vuelves a la noche sin haber prometido nada a nadie. Meryton reescribirá la velada en la versión que prefiere. La tuya permanece.",
    )),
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
