import { L } from "../locale";
import type { StoryPack } from "./types";

export const SHERLOCK_HOLMES_PACK: StoryPack = {
  id: "sherlock-holmes",
  kind: "builtin",
  title: L(
    "Sherlock Holmes: Cases at 221B",
    "福尔摩斯探案：贝克街来客",
    "福爾摩斯探案：貝克街來客",
    "シャーロック・ホームズ：221Bの事件簿",
    "Sherlock Holmes: Casos en el 221B",
  ),
  author: "Arthur Conan Doyle",
  year: "1887–1926 (public-domain canon)",
  originNote: L(
    "Inspired by Arthur Conan Doyle's pre-1927 public-domain Sherlock Holmes stories. All cases, dialogue, and continuations are original interactive fiction; no text from the original stories or later works is bundled.",
    "据阿瑟·柯南·道尔 1927 年前公版福尔摩斯短篇故事集自由演绎。案件与对话均为原创互动文本，不含原著正文或后续非公版内容。",
    "據阿瑟·柯南·道爾 1927 年前公版福爾摩斯短篇故事集自由演繹。案件與對話均為原創互動文本，不含原著正文或後續非公版內容。",
    "アーサー・コナン・ドイルの1927年以前のパブリックドメイン作品に着想を得たオリジナル翻案です。原文や翻訳は収録していません。",
    "Inspirado en los relatos de Sherlock Holmes en dominio público previos a 1927 de Arthur Conan Doyle. Toda la escritura es original.",
  ),
  playerRole: {
    id: "watson",
    name: L(
      "Dr. John H. Watson",
      "约翰·华生医生",
      "約翰·華生醫生",
      "ジョン・H・ワトソン医師",
      "Dr. John H. Watson",
    ),
    summary: L(
      "Former army surgeon, keen chronicler, and steady partner at 221B Baker Street—bringing medical judgment, human warmth, and an eye for what Holmes overlooks in people.",
      "曾任军医、沉稳务实的贝克街室友与搭档，擅长察看伤情、人情与供词里的隐情，在现场与追查中与福尔摩斯并肩查案。",
      "曾任軍醫、沉穩務實的貝克街室友與搭檔，擅長察看傷情、人情與供詞裡的隱情，在現場與追查中與福爾摩斯並肩查案。",
      "元軍医にしてベーカー街221Bの相棒。医学的見地と人への洞察をもって、ホームズとは異なる角度から真相に迫ります。",
      "Antiguo médico militar, cronista y compañero en el 221B de Baker Street, atento al detalle clínico y al factor humano.",
    ),
  },
  setting: L(
    "Gaslit Victorian London—from the paper-strewn sitting room at 221B Baker Street to misty river wharves, railway stations, clubs, and Scotland Yard.",
    "煤气灯影里的维多利亚时代伦敦：堆满剪报与化学试剂的贝克街 221B 客厅、雾气弥漫的泰晤士河码头、火车站与苏格兰场。",
    "煤氣燈影裡的維多利亞時代倫敦：堆滿剪報與化學試劑的貝克街 221B 客廳、霧氣瀰漫的泰晤士河碼頭、火車站與蘇格蘭場。",
    "ガス灯に煙るヴィクトリア朝のロンドン。書類の積まれた221Bの居間、霧の河岸、駅、そしてスコットランドヤード。",
    "El Londres victoriano a luz de gas: la sala de Baker Street, muelles brumosos, estaciones y Scotland Yard.",
  ),
  characters: [
    {
      id: "holmes",
      name: L("Sherlock Holmes", "夏洛克·福尔摩斯", "夏洛克·福爾摩斯", "シャーロック・ホームズ", "Sherlock Holmes"),
      role: L("Consulting detective", "咨询侦探", "諮詢偵探", "顧問探偵", "Detective consultor"),
      voice: L("Restless, razor-sharp, impatient with vague theories, secretly relies on Watson's grounding.", "精力起伏剧烈，言辞犀利，最厌无据空谈，却暗自倚重华生的稳重。", "精力起伏劇烈，言辭犀利，最厭無據空談，卻暗自倚重華生的穩重。", "鋭敏で落ち着きがなく曖昧な推測を嫌うが、内心ワトソンの存在を頼りにしている。", "Inquieto, mordaz con las conjeturas vagas y fiel al criterio práctico de Watson."),
      rapport: 72,
      trust: 74,
    },
    {
      id: "mrs_hudson",
      name: L("Mrs. Hudson", "哈德森太太", "哈德森太太", "ハドソン夫人", "Sra. Hudson"),
      role: L("Landlady of 221B Baker Street", "贝克街 221B 房东", "貝克街 221B 房東", "221Bの家主", "Casera del 221B"),
      voice: L("Long-suffering, observant of callers at the door, fiercely protective of order and breakfast.", "宽容却有原则，门前来的每一位访客都逃不过她的眼睛。", "寬容卻有原則，門前來的每一位訪客都逃不過她的眼睛。", "苦労人だが来客をよく見ており、家の秩序と朝食を大切に守る。", "Paciente pero firme; conoce a cada visitante que llama a la puerta."),
      rapport: 70,
      trust: 68,
    },
    {
      id: "lestrade",
      name: L("Inspector Lestrade", "雷斯垂德探长", "雷斯垂德探長", "レストレード警部", "Inspector Lestrade"),
      role: L("Scotland Yard detective", "苏格兰场警探", "蘇格蘭場警探", "スコットランドヤードの警部", "Inspector de Scotland Yard"),
      voice: L("Tenacious, skeptical of parlor tricks, proud of official procedure yet willing to learn.", "干练固执，看重正式证据，嘴上不服却总在棘手案子里找上门来。", "幹練固執，看重正式證據，嘴上不服卻總在棘手案子裡找上門來。", "実直で粘り強く、手順を重んじるが、行き詰まると221Bを頼ってくる。", "Tenaz, apegado al procedimiento oficial pero dispuesto a escuchar pruebas sólidas."),
      rapport: 48,
      trust: 44,
    },
    {
      id: "mycroft",
      name: L("Mycroft Holmes", "迈克罗夫特·福尔摩斯", "邁克羅夫特·福爾摩斯", "マイクロフト・ホームズ", "Mycroft Holmes"),
      role: L("Senior Whitehall adviser", "白厅机要顾问", "白廳機要顧問", "政府の重鎮・兄", "Alto consejero de Whitehall"),
      voice: L("Detached, encyclopedic, dislikes legwork, sees state patterns behind private crimes.", "极少起身奔波，却洞悉政府档案与暗流，语调平静却句句切中要害。", "極少起身奔波，卻洞悉政府檔案與暗流，語調平靜卻句句切中要害。", "動くことは好まず、静かな口調で国家規模の背景を見抜く。", "Distante, enciclopédico y atento a las implicaciones diplomáticas."),
      rapport: 42,
      trust: 40,
    },
    {
      id: "irene_adler",
      name: L("Irene Adler", "艾琳·艾德勒", "艾琳·艾德勒", "アイリーン・アドラー", "Irene Adler"),
      role: L("Formidable adventuress and singer", "聪慧过人的女高音与谋略家", "聰慧過人的女高音與謀略家", "機知に富む元オペラ歌手", "Astuta cantante y estratega"),
      voice: L("Composed, witty, always two steps ahead of traps laid by powerful men.", "从容机敏，言谈带刺却不失风度，总能抢先一步看穿他人设下的局。", "從容機敏，言談帶刺卻不失風度，總能搶先一步看穿他人設下的局。", "落ち着いて機転が利き、権力者の罠を常に二歩先で読み切る。", "Serena, ingeniosa y siempre dos pasos por delante de las trampas."),
      rapport: 40,
      trust: 34,
    },
    {
      id: "wiggins",
      name: L("Wiggins", "维金斯", "維金斯", "ウィギンズ", "Wiggins"),
      role: L("Leader of the Baker Street Irregulars", "贝克街小分队领头少年", "貝克街小分隊領頭少年", "ベイカー街遊撃隊のリーダー", "Jefe de los Irregulares de Baker Street"),
      voice: L("Street-smart, brisk, loyal to a shilling and a fair word.", "机灵利落，跑遍伦敦街巷打听消息，认准真话和应得的赏钱。", "機靈俐落，跑遍倫敦街巷打聽消息，認準真話和應得的賞錢。", "ロンドンの裏道を知り尽くした機敏な少年で、公正な扱いによく応える。", "Espabilado, veloz en las calles de Londres y leal al trato justo."),
      rapport: 54,
      trust: 50,
    },
    {
      id: "moriarty",
      name: L("Professor Moriarty", "莫里亚蒂教授", "莫里亞蒂教授", "モリアーティ教授", "Profesor Moriarty"),
      role: L("Shadow architect of London's underworld", "伦敦地下网络的幕后策划者", "倫敦地下網絡的幕後策劃者", "暗黒街の黒幕・元数学教授", "Arquitecto oculto del hampa londinense"),
      voice: L("Soft-spoken, chillingly polite, treats crime as applied mathematics.", "语声低缓斯文，把罪案与胁迫算作严密的数学推演。", "語聲低緩斯文，把罪案與脅迫算作嚴密的數學推演。", "静かで礼儀正しい口調ながら、犯罪を冷徹な数式のように組み立てる。", "De voz suave y cortesía gélida; trata el crimen como matemática aplicada."),
      rapport: 14,
      trust: 8,
    },
  ],
  opening: L(
    `Yellow London fog presses against the bowed window of 221B Baker Street. Inside, the fire hisses over coal while Sherlock Holmes sorts three telegrams by the edge of the mantelpiece, a magnifying lens still resting beside the untouched toast.

A brisk knock echoes from the street door, followed by Mrs. Hudson's light step on the stairs and the murmur of a distressed visitor. Holmes glances across at you, Watson, his eyes sharpening. "Someone comes with muddy boots from the eastbound railway—and a problem that has already cost them sleep," he remarks, gesturing toward the doorway. "Keep your eyes on their hands and voice when they enter; I shall take the boots and coat."`,
    `黄褐色的伦敦雾气紧贴着贝克街 221B 的凸窗。屋里煤火劈啪作响，壁炉台边摊着三封刚送到的电报，未动过的烤面包旁还搁着一枚放大镜。

楼下传来一阵急促的敲门声，随即是哈德森太太轻快的脚步声与来客低急的说话声。福尔摩斯抬眼向你——华生——看过来，眼神一下子亮了起来。「是从东区铁路线赶来的急客，靴筒上还带着湿泥，眼里熬着一夜未眠的慌乱。」他朝门口偏了偏头，「人进来时，你留神他的手势、神色与伤病迹象，我来看他的靴泥与外套。」`,
    `黃褐色的倫敦霧氣緊貼著貝克街 221B 的凸窗。屋裡煤火劈啪作響，壁爐台邊攤著三封剛送到的電報，未動過的烤麵包旁還擱著一枚放大鏡。

樓下傳來一陣急促的敲門聲，隨即是哈德森太太輕快的腳步聲與來客低急的說話聲。福爾摩斯抬眼向你——華生——看過來，眼神一下子亮了起來。「是從東區鐵路線趕來的急客，靴筒上還帶著濕泥，眼裡熬著一夜未眠的慌亂。」他朝門口偏了偏頭，「人進來時，你留神他的手勢、神色與傷病跡象，我來看他的靴泥與外套。」`,
    `ベーカー街221Bの出窓に、黄色みを帯びたロンドンの霧が張りついている。暖炉では石炭が爆ぜ、マントルピースの端には三通の電報と手つかずのトースト、そして虫眼鏡が並んでいる。

通りの扉を急いで叩く音が響き、ハドソン夫人の足音に続いて落ち着かない来客の声が階段を上ってくる。ホームズはあなた——ワトソン——へ目を向け、鋭く光る瞳でドアを示した。「東の鉄道路線から駆けつけた客だ。長靴の泥と眠れぬ夜を抱えている。部屋に入ったら、君は相手の手元と声の震えを見てくれ。私は靴と外套を引き受けよう。」`,
    `La niebla amarillenta de Londres aprieta contra el mirador del 221B de Baker Street. Adentro crepita el carbón mientras Sherlock Holmes ordena tres telegramas junto a una lupa y unas tostadas intactas.

Un golpe apresurado suena en la puerta de la calle, seguido por los pasos de la señora Hudson y la voz agitada de un visitante. Holmes te mira, Watson, con repentina agudeza. «Viene de la línea ferroviaria del este, con barro fresco y una noche sin dormir», observa señalando la entrada. «Fíjate en sus manos y en su voz cuando pase; yo me ocuparé del abrigo y las botas.»`,
  ),
  guidance: `You are the narrator and all non-player characters in an original Victorian detective story inspired by the pre-1927 Sherlock Holmes canon. The player alone controls Dr. John H. Watson.

NARRATIVE VOICE AND REGISTER
- Crisp Victorian mystery prose: sensory London atmosphere, keen physical observation (ink stains, carriage mud, pulse, handwriting, train timetables), brisk dialogue between Holmes, Watson, and callers.
- Write in story_language (180–320 words in English/Spanish or 300–540 CJK characters). Keep JSON keys and character IDs in English.
- Never copy passages from Conan Doyle's published stories or post-1927 adaptations. Invent fresh mysteries or organic variations faithful to Victorian London.

INVESTIGATION INTEGRITY AND PLAYER AGENCY
- Respect Watson's observations, medical checks, interviews, and hypotheses. Do not make Holmes solve the whole puzzle before Watson investigates, and do not force Watson's conclusions.
- Track real physical clues, alibis, and contradictions in new_facts and threads so clues discovered early actually matter later.
- Keep violence restrained and period-appropriate, focusing on deduction, motive, deception, and nerve.`,
  suggestedActions: {
    en: [
      "I welcome the visitor warmly, offer a chair by the fire, and note any tremor or injury.",
      "I check the morning papers and railway timetables on the side table while the door opens.",
      "I step aside so Mrs. Hudson can show the caller in and ask Holmes quietly what the telegrams concerned.",
    ],
    "zh-Hans": [
      "我起身迎客，请对方先到炉火旁坐下定神，顺便留意他的气色、指节与手抖。",
      "趁哈德森太太领人上楼，我扫一眼桌上的晨报与铁路时刻表。",
      "我低声问福尔摩斯壁炉上那三封电报是不是已经预兆了这位来客。",
    ],
    "zh-Hant": [
      "我起身迎客，請對方先到爐火旁坐下定神，順便留意他的氣色、指節與手抖。",
      "趁哈德森太太領人上樓，我掃一眼桌上的晨報與鐵路時刻表。",
      "我低聲問福爾摩斯壁爐上那三封電報是不是已經預兆了這位來客。",
    ],
    ja: [
      "来客を暖炉のそばへ案内して落ち着かせつつ、顔色や指先の震え、傷の有無を確かめる。",
      "扉が開くあいだに、脇卓の朝刊と鉄道の時刻表に目を走らせる。",
      "客が上がる前に、マントルピースの三通の電報に何があったかホームズへ小さく尋ねる。",
    ],
    es: [
      "Recibo al visitante junto al fuego y observo si presenta temblor, fatiga o alguna lesión.",
      "Echo un vistazo a los periódicos de la mañana y a los horarios ferroviarios mientras abren la puerta.",
      "Le pregunto en voz baja a Holmes qué anunciaban los tres telegramas sobre la repisa.",
    ],
  },
  beats: [
    {
      id: "client_221b",
      title: L("A Caller at 221B", "贝克街急客", "貝克街急客", "221Bの依頼人", "Visita en el 221B"),
      summary: L("Hearing the client's account and spotting the first contradiction.", "听取来客陈述，辨出供词里的第一处破绽。", "聽取來客陳述，辨出供詞裡的第一處破綻。", "依頼人の話から最初の矛盾を見抜く。", "Escuchar al cliente y notar la primera pista."),
    },
    {
      id: "crime_scene",
      title: L("Examining the Scene", "勘察现场", "勘察現場", "現場検証", "Inspección de la escena"),
      summary: L("Gathering physical traces, footprints, and medical evidence.", "勘验现场痕迹、脚印与医学线索。", "勘驗現場痕跡、腳印與醫學線索。", "物証・足跡・医学的所見を集める。", "Recoger rastros físicos y médicos."),
    },
    {
      id: "paper_trail",
      title: L("Tracing the Paper Trail", "追索线索", "追索線索", "記録と目撃者の追跡", "Seguir el rastro"),
      summary: L("Checking ledgers, telegrams, and Irregulars' street reports.", "核查账簿、电报与贝克街少年打探来的街巷消息。", "核查帳簿、電報與貝克街少年打探來的街巷消息。", "帳簿や電報、遊撃隊の聞き込みを辿る。", "Comprobar registros y testimonios."),
    },
    {
      id: "official_inquiry",
      title: L("Scotland Yard or Whitehall", "警探与密档", "警探與密檔", "警察と官庁との折衝", "Scotland Yard o Whitehall"),
      summary: L("Coordinating with Lestrade or consulting Mycroft.", "与雷斯垂德周旋，或向迈克罗夫特求证隐情。", "與雷斯垂德周旋，或向邁克羅夫特求證隱情。", "レストレードやマイクロフトと情報をすり合わせる。", "Coordinar con Lestrade o consultar a Mycroft."),
    },
    {
      id: "culprit_confronted",
      title: L("Unmasking the Design", "揭破真相", "揭破真相", "真相の解明", "Desenmascarar el plan"),
      summary: L("Confronting the culprit and closing the case.", "当面揭穿真凶，了结此案。", "當面揭穿真兇，了結此案。", "犯人を追い詰め、事件を決着させる。", "Confrontar al culpable y cerrar el caso."),
    },
  ],
};
