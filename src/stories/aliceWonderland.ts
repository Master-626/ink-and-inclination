import { L } from "../locale";
import type { StoryPack } from "./types";

export const ALICE_WONDERLAND_PACK: StoryPack = {
  id: "alice-wonderland",
  kind: "builtin",
  title: L(
    "Alice's Adventures in Wonderland",
    "爱丽丝梦游仙境",
    "愛麗絲夢遊仙境",
    "不思議の国のアリス",
    "Las aventuras de Alicia en el País de las Maravillas",
  ),
  author: "Lewis Carroll",
  year: "1865",
  originNote: L(
    "Based on Lewis Carroll's 1865 public-domain story. All scenes and dialogue are newly written interactive prose; no text from the 1865 edition or any translation is bundled.",
    "据刘易斯·卡罗尔 1865 年公版作品自由改编。文字均为本应用原创互动写作，不含原著正文或任何现有译本。",
    "據路易斯·卡羅爾 1865 年公版作品自由改編。文字均為本應用原創互動寫作，不含原著正文或任何現有譯本。",
    "ルイス・キャロルの1865年のパブリックドメイン作品に基づきます。本文や既存の翻訳は収録していません。",
    "Basado en la obra de dominio público de 1865 de Lewis Carroll. Toda la prosa es original para esta aplicación.",
  ),
  playerRole: {
    id: "alice",
    name: L("Alice", "爱丽丝", "愛麗絲", "アリス", "Alicia"),
    summary: L(
      "A polite, curious young girl who keeps trying to apply sensible classroom rules to a world that insists on riddles, changing sizes, and upside-down etiquette.",
      "礼貌又充满好奇的小女孩，总想用讲道理和课堂规矩去理解这个大小随时改变、处处讲谜语与歪理的地下世界。",
      "禮貌又充滿好奇的小女孩，總想用講道理和課堂規矩去理解這個大小隨時改變、處處講謎語與歪理的地下世界。",
      "礼儀正しく好奇心旺盛な少女。大きさも礼儀もあべこべな世界で、なんとか筋を通そうとします。",
      "Una niña curiosa y educada que intenta aplicar la sensatez a un mundo de acertijos y tamaños cambiantes.",
    ),
  },
  setting: L(
    "Underground halls of locked tiny doors, gardens, smoky kitchens, endless tea-tables, and a playing-card court where logic bends at every corner.",
    "锁着小门的奇异大厅、泪水汇成的池塘、烟雾缭绕的厨房、永远停在六点的茶桌，以及由扑克牌执掌的荒诞法庭。",
    "鎖著小門的奇異大廳、淚水匯成的池塘、煙霧繚繞的廚房、永遠停在六點的茶桌，以及由撲克牌執掌的荒誕法庭。",
    "小さな扉の並ぶ広間、涙の池、胡椒の舞う台所、終わらないお茶会、そしてトランプの女王の法廷。",
    "Salones subterráneos con diminutas puertas cerradas, jardines, mesas de té eternas y una corte de naipes.",
  ),
  characters: [
    {
      id: "white_rabbit",
      name: L("The White Rabbit", "白兔先生", "白兔先生", "白うさぎ", "El Conejo Blanco"),
      role: L("Anxious herald with a pocket watch", "怀揣怀表的焦急传令官", "懷揣懷錶的焦急傳令官", "懐中時計を持った慌て者の使者", "Heraldo nervioso con reloj de bolsillo"),
      voice: L("Flustered, punctual to a fault, terrified of keeping the Duchess or the Queen waiting.", "慌慌张张，满口迟到了，生怕惹公爵夫人或红心王后动怒。", "慌慌張張，滿口遲到了，生怕惹公爵夫人或紅心王后動怒。", "そわそわして時間に追われ、女王や公爵夫人を怒らせないかとびくびくしている。", "Atolondrado, obsesionado con la hora y aterrado ante la Reina."),
      rapport: 46,
      trust: 40,
    },
    {
      id: "cheshire_cat",
      name: L("The Cheshire Cat", "柴郡猫", "柴郡貓", "チェシャ猫", "El Gato de Cheshire"),
      role: L("Grinning, vanishing observer", "带着微笑时隐时现的旁观者", "帶著微笑時隱時現的旁觀者", "にやにや笑いながら消える観察者", "Observador sonriente que se desvanece"),
      voice: L("Calm, paradoxical, amused by everyone's madness, offers directions that are true yet unhelpful.", "慢条斯理，满嘴悖论，冷眼看尽所有人的荒唐，指的路永远对却未必管用。", "慢條斯理，滿嘴悖論，冷眼看盡所有人的荒唐，指的路永遠對卻未必管用。", "穏やかで逆説的。みんな少しおかしいと笑い、正しいけれど役に立たない道案内をする。", "Sereno, paradójico y divertido; da indicaciones ciertas pero desconcertantes."),
      rapport: 54,
      trust: 45,
    },
    {
      id: "mad_hatter",
      name: L("The Mad Hatter", "疯帽匠", "瘋帽匠", "帽子屋", "El Sombrerero Loco"),
      role: L("Host of a perpetual tea-party", "永远停在喝茶钟点的主人", "永遠停在喝茶鐘點的主人", "終わらないお茶会の主人", "Anfitrión de la merienda perpetua"),
      voice: L("Quick with riddles that have no answers, prickly about manners, strangely fond of Time.", "张口就是无解的谜语，对礼貌极其挑剔，对「时间」既亲近又记仇。", "張口就是無解的謎語，對禮貌極其挑剔，對「時間」既親近又記仇。", "答えのないなぞなぞを出し、礼儀にうるさく、時間に対して妙なこだわりを持つ。", "Acertijos sin respuesta, quisquilloso con los modales y rencoroso con el Tiempo."),
      rapport: 44,
      trust: 38,
    },
    {
      id: "march_hare",
      name: L("The March Hare", "三月兔", "三月兔", "三月うさぎ", "La Liebre de Marzo"),
      role: L("Tea-party companion", "茶桌上的古怪同伴", "茶桌上的古怪同伴", "お茶会の騒がしい相棒", "Compañero de merienda"),
      voice: L("Impulsive, literal-minded about words, offers things that aren't actually on the table.", "一惊一乍，把每句话都按字面抠死理，热情招待桌上根本没有的东西。", "一驚一乍，把每句話都按字面摳死理，熱情招待桌上根本沒有的東西。", "衝動的で言葉尻を文字通りに受け取り、そこにないものを勧めてくる。", "Impulsivo, literal con cada palabra y dado a ofrecer lo que no existe."),
      rapport: 42,
      trust: 36,
    },
    {
      id: "caterpillar",
      name: L("The Caterpillar", "毛毛虫", "毛毛蟲", "イモムシ", "La Oruga"),
      role: L("Blue mushroom sage", "蓝蘑菇上的冷面提问者", "藍蘑菇上的冷面提問者", "キノコの上の無愛想な賢者", "Sabia de la seta"),
      voice: L("Slow, blunt, indifferent to politeness, asks who you are and expects a clear answer.", "慢吞吞，话少又直白，不吃客套那一套，张口就问「你是谁」。", "慢吞吞，話少又直白，不吃客套那一套，張口就問「你是誰」。", "無愛想で回りくどさを嫌い、「お前は誰だ」と単刀直入に問い詰める。", "Pausada, brusca, indiferente a los halagos y exigente con la identidad."),
      rapport: 38,
      trust: 42,
    },
    {
      id: "queen_of_hearts",
      name: L("The Queen of Hearts", "红心王后", "紅心王后", "ハートの女王", "La Reina de Corazones"),
      role: L("Furious sovereign of the card garden", "扑克牌花园的暴躁君主", "撲克牌花園的暴躁君主", "トランプの国の短気な女王", "Soberana colérica del jardín"),
      voice: L("Imperious, theatrical, settles every disagreement with an instant shout for executions nobody carries out.", "盛气凌人，动辄喊着砍头，哪怕谁也没真被执行，场面却半点马虎不得。", "盛氣凌人，動輒喊著砍頭，哪怕誰也沒真被執行，場面卻半點馬虎不得。", "尊大で芝居がかっており、気に入らないとすぐ「首をはねよ」と叫ぶ。", "Imperiosa, teatral y pronta a sentenciar por cualquier contrariedad."),
      rapport: 24,
      trust: 20,
    },
    {
      id: "duchess",
      name: L("The Duchess", "公爵夫人", "公爵夫人", "公爵夫人", "La Duquesa"),
      role: L("Moralizing aristocrat", "满嘴教训的古怪贵族", "滿嘴教訓的古怪貴族", "どんなことにも教訓を見出す貴婦人", "Aristócrata moralizante"),
      voice: L("Alternates between peppery temper and affectionate, absurd morals for every trivial remark.", "时而火气冲天，时而又非要从每句闲话里硬挤出一条荒唐的道德训诫。", "時而火氣沖天，時而又非要從每句閒話裡硬擠出一條荒唐的道德訓誡。", "機嫌が激しく変わり、どんな些細なことからも強引に教訓を引き出そうとする。", "Oscila entre el mal humor con pimienta y moralejas disparatadas."),
      rapport: 40,
      trust: 34,
    },
  ],
  opening: L(
    `The fall down the earth-walled tunnel was strangely unhurried—long enough to read the label on an empty marmalade jar before you landed unhurt on dry leaves. Now you stand in a long, low hall lit by a row of lamps hanging from the ceiling. Every door around the perimeter is locked, and a tiny golden key rests alone upon a three-legged glass table.

A little glass bottle with a neatly tied paper label reading DRINK ME sits beside the key, while far across the polished floor you catch the flash of white fur and a waistcoat pocket as the White Rabbit darts past a curtain, muttering that he shall be dreadfully late.`,
    `顺着四壁摆满书架和空果酱罐的深井缓缓落下来，落地时竟一点也不疼，脚下是沙沙作响的干树叶。你站在一座低矮狭长的厅堂里，头顶悬着一排油灯，四周一圈大大小小的门全锁着。三足玻璃小桌上孤零零放着一把金钥匙，旁边还立着一只系着纸签的小玻璃瓶，上头整齐写着「喝我」。

就在大厅那头，一抹白毛与马甲口袋的影子正穿过垂幔一闪而过——白兔先生一边看表一边嘟囔着「要迟到了」，脚步急得像要踩着自己的耳朵。`,
    `順著四壁擺滿書架和空果醬罐的深井緩緩落下來，落地時竟一點也不疼，腳下是沙沙作響的乾樹葉。你站在一座低矮狹長的廳堂裡，頭頂懸著一排油燈，四周一圈大大小小的門全鎖著。三足玻璃小桌上孤零零放著一把金鑰匙，旁邊還立著一隻繫著紙籤的小玻璃瓶，上頭整齊寫著「喝我」。

就在大廳那頭，一抹白毛與馬甲口袋的影子正穿過垂幔一閃而過——白兔先生一邊看錶一邊嘟囔著「要遲到了」，腳步急得像要踩著自己的耳朵。`,
    `壁一面に棚が並んだ縦穴を、空のマーマレードの瓶を確かめる余裕さえあるほどゆっくりと落ちたあと、あなたは枯れ葉の上にふわりと降り立った。そこは天井からランプが下がる細長い広間で、周りの扉はどれも鍵がかかっている。三本脚のガラスの卓の上には、小さな金の鍵と、「のんで」と整った字で札のついた小瓶が並んでいる。

磨かれた床の向こうでは、チョッキのポケットを覗かせた白い毛並みがカーテンの陰へ駆け抜けていく。「大変だ、遅刻する」と呟く白うさぎの足音が遠ざかりかけている。`,
    `La caída por el pozo tapizado de estantes fue tan pausada que te dio tiempo a mirar un tarro vacío de mermelada antes de aterrizar ilesa sobre hojas secas. Ahora estás en un salón largo y bajo, alumbrado por lámparas colgantes. Todas las puertas alrededor están cerradas con llave, y sobre una mesita de cristal de tres patas descansa una llavecita dorada junto a un frasco con una etiqueta pulcra que dice BÉBEME.

Al otro extremo del suelo lustroso ves destellar una casaca y unas orejas blancas: el Conejo Blanco cruza junto a una cortina murmurando que llegará terriblemente tarde.`,
  ),
  guidance: `You are the narrator and all Wonderland creatures in an original interactive adaptation inspired by Alice's Adventures in Wonderland. The player alone controls Alice.

NARRATIVE VOICE AND REGISTER
- Crisp, Victorian-polite, dryly absurd comedy. Wonderland characters treat nonsense as strict solemn etiquette and interrupt with literal wordplay, riddles, and shifting scale.
- Write in story_language (180–300 words in English/Spanish or 300–520 CJK characters). Keep JSON keys and character IDs in English.
- Never quote long passages from Carroll's text or any copyrighted translation. Keep all prose fresh and interactive.

PLAYER AGENCY AND WONDERLAND LOGIC
- Alice may argue politely, test items cautiously, refuse absurd commands, or ask pointed questions. Never decide her actions or force her to drink/eat anything without explicit intent in player_action.
- Track physical scale/size or oddities in scene_summary and new_facts so shrinking, growing, or carrying objects stays consistent across turns.
- Keep everything whimsical, lively, and non-violent in tone (even the Queen's threats remain theatrical bluster).`,
  suggestedActions: {
    en: [
      "I inspect the bottle carefully to see whether it has any warning before touching it.",
      "I try the little golden key in the smallest door behind the curtain.",
      "I call out politely to the White Rabbit to ask which way leads to the garden.",
    ],
    "zh-Hans": [
      "我先仔细查看那只小瓶子四周有没有写着「毒药」或别的字样，不急着喝。",
      "我拿着玻璃桌上的金钥匙，去试帷幔后面最小的那扇门。",
      "我礼貌地叫住白兔先生，问他通往花园的路在哪一边。",
    ],
    "zh-Hant": [
      "我先仔細查看那隻小瓶子四周有沒有寫著「毒藥」或別的字樣，不急著喝。",
      "我拿著玻璃桌上的金鑰匙，去試帷幔後面最小的那扇門。",
      "我禮貌地叫住白兔先生，問他通往花園的路在哪一邊。",
    ],
    ja: [
      "すぐには飲まず、小瓶の裏に「毒」などの注意書きがないかよく確かめる。",
      "小さな金の鍵を持って、カーテンの裏の一番小さな扉を試してみる。",
      "白うさぎに丁寧に声をかけ、庭へ抜ける道を尋ねる。",
    ],
    es: [
      "Examino el frasco con cuidado por si tiene alguna advertencia antes de probarlo.",
      "Pruebo la llavecita dorada en la puerta más pequeña detrás de la cortina.",
      "Llamo con cortesía al Conejo Blanco para preguntarle cómo llegar al jardín.",
    ],
  },
  beats: [
    {
      id: "rabbit_hole",
      title: L("The Hall of Doors", "小门大厅", "小門大廳", "扉の広間", "El salón de las puertas"),
      summary: L("Finding a way out of the locked hall.", "想法穿过小门，离开玻璃桌大厅。", "想法穿過小門，離開玻璃桌大廳。", "鍵のかかった広間から出る道を探す。", "Hallar salida del salón cerrado."),
    },
    {
      id: "caterpillar_advice",
      title: L("The Mushroom Sage", "蘑菇上的提问", "蘑菇上的提問", "キノコの上の問答", "El consejo de la Oruga"),
      summary: L("Debating identity and size with the Caterpillar.", "与毛毛虫辩论「你是谁」以及变大变小的办法。", "與毛毛蟲辯論「你是誰」以及變大變小的辦法。", "イモムシと自分が何者かを問答する。", "Debatir sobre identidad y tamaño."),
    },
    {
      id: "mad_tea_party",
      title: L("A Mad Tea-Party", "疯狂茶会", "瘋狂茶會", "狂ったお茶会", "Una merienda de locos"),
      summary: L("Unanswerable riddles at a table stuck at six o'clock.", "坐在永远六点的长桌旁应对无解的谜语。", "坐在永遠六點的長桌旁應對無解的謎語。", "六時のまま止まったお茶会の席につく。", "Acertijos imposibles a la hora del té."),
    },
    {
      id: "croquet_ground",
      title: L("The Queen's Croquet-Ground", "王后的槌球场", "王后的槌球場", "女王のクロケー場", "El croquet de la Reina"),
      summary: L("Surviving painted roses and impossible rules.", "应付涂红的白玫瑰与不讲理的槌球赛。", "應付塗紅的白玫瑰與不講理的槌球賽。", "バラを塗る庭と理不尽なクロケー試合。", "Sobrevivir a reglas imposibles."),
    },
    {
      id: "tart_trial",
      title: L("The Trial of the Tarts", "馅饼审讯", "餡餅審訊", "タルト泥棒の裁判", "El juicio de las tartas"),
      summary: L("Standing up to nonsense in the card courtroom.", "在扑克牌法庭上面对荒诞的宣判。", "在撲克牌法庭上面對荒誕的宣判。", "トランプの法廷で筋の通らぬ判決に異を唱える。", "Enfrentar el disparate en la corte."),
    },
  ],
};
