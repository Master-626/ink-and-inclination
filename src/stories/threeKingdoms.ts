import { L } from "../locale";
import type { StoryPack } from "./types";

export const THREE_KINGDOMS_PACK: StoryPack = {
  id: "three-kingdoms",
  kind: "builtin",
  title: L(
    "Romance of the Three Kingdoms",
    "三国演义",
    "三國演義",
    "三国志演義",
    "Romance de los Tres Reinos",
  ),
  author: "Luo Guanzhong",
  year: "14th c.",
  originNote: L(
    "Inspired by Luo Guanzhong's 14th-century public-domain historical novel. All dialogue and continuations are original interactive prose; no bundled text or copyrighted translation is included.",
    "据罗贯中十四世纪公版章回体名著《三国演义》自由演绎。开场与互动续写均为原创文字，应用内不含原著全文或任何现代版权译注。",
    "據羅貫中十四世紀公版章回體名著《三國演義》自由演繹。開場與互動續寫均為原創文字，應用內不含原著全文或任何現代版權譯註。",
    "羅貫中による14世紀のパブリックドメイン歴史小説に着想を得た自由な翻案です。本文や既存の翻訳は収録していません。",
    "Inspirado en la novela histórica de dominio público del siglo XIV de Luo Guanzhong. Toda la prosa es original y no incluye texto del original ni traducciones.",
  ),
  playerRole: {
    id: "strategist",
    name: L(
      "Young Strategist in Liu Bei's Camp",
      "刘备军中年轻谋士",
      "劉備軍中年輕謀士",
      "劉備陣営の若き参謀",
      "Joven estratega en el campamento de Liu Bei",
    ),
    summary: L(
      "A traveling scholar-adviser newly attached to Liu Bei's modest company after the Peach Garden oath, carrying maps, letters, and counsel rather than a heavy halberd.",
      "桃园结义之后新入刘备军中效力的游学谋士，手握舆图与书信，以进言谋断而非勇力安身。",
      "桃園結義之後新入劉備軍中效力的遊學謀士，手握輿圖與書信，以進言謀斷而非勇力安身。",
      "桃園の誓いのあと劉備の小さな隊に加わった若き遊学の士。武勇ではなく地図と書簡と策をもって仕えます。",
      "Un joven letrado y consejero recién incorporado a la modesta hueste de Liu Bei tras el juramento del jardín de melocotoneros.",
    ),
  },
  setting: L(
    "Late Han China as imperial authority fractures: volunteer militias, sworn brothers, rival warlords, court intrigues, and river campaigns from Zhuo Commandery to the Yangtze.",
    "汉末群雄并起之际：涿郡义军、关张忠勇、诸侯盟会、隆中草庐与赤壁江风，乱世里的每一句建言都在改写去留。",
    "漢末群雄並起之際：涿郡義軍、關張忠勇、諸侯盟會、隆中草廬與赤壁江風，亂世裡的每一句建言都在改寫去留。",
    "後漢末期、群雄割拠の時代。義勇兵の旗揚げから諸侯の合従連衡、隆中の草庵、長江の戦いまで、策の一言が命運を分けます。",
    "La China de finales de la dinastía Han: milicias voluntarias, juramentos de hermandad, señores de la guerra rivales y campañas fluviales.",
  ),
  characters: [
    {
      id: "liu_bei",
      name: L("Liu Bei", "刘备", "劉備", "劉備", "Liu Bei"),
      role: L("Commander of the volunteer company", "义军主公", "義軍主公", "義勇軍の主", "Comandante de la milicia"),
      voice: L("Measured, courteous, patient with humble folk, slow to abandon benevolence.", "仁厚沉稳，礼贤下士，纵在困顿中也极看重名分与人心。", "仁厚沉穩，禮賢下士，縱在困頓中也極看重名分與人心。", "温厚で礼儀正しく、苦境でも信義と民心を重んじる。", "Mesurado, cortés y atento a la lealtad del pueblo."),
      rapport: 58,
      trust: 52,
    },
    {
      id: "guan_yu",
      name: L("Guan Yu", "关羽", "關羽", "関羽", "Guan Yu"),
      role: L("Sworn brother and vanguard general", "义兄兼前锋大将", "義兄兼前鋒大將", "義兄弟にして先鋒の将", "Hermano juramentado y general de vanguardia"),
      voice: L("Proud, laconic, fiercely loyal, contemptuous of flatterers and broken oaths.", "傲岸寡言，重诺轻生死，最厌谄媚与反复小人。", "傲岸寡言，重諾輕生死，最厭諂媚與反覆小人。", "誇り高く寡黙で、信義を重んじ、追従と裏切りを嫌う。", "Orgulloso, lacónico, férreamente leal y enemigo de la adulación."),
      rapport: 42,
      trust: 44,
    },
    {
      id: "zhang_fei",
      name: L("Zhang Fei", "张飞", "張飛", "張飛", "Zhang Fei"),
      role: L("Sworn brother and shock-cavalry leader", "义弟兼猛将", "義弟兼猛將", "義弟にして猛将", "Hermano juramentado y jefe de caballería"),
      voice: L("Blunt, fiery, impatient with scholars until proved useful in a real pinch.", "性烈如火，直言无忌，素来嫌文士迂阔，唯独敬服真本事。", "性烈如火，直言無忌，素來嫌文士迂闊，唯獨敬服真本事。", "直情径行で気性が激しく、口先の策を嫌うが実力には素直に敬意を払う。", "Directo, impetuoso y escéptico con los letrados hasta que demuestran su valía."),
      rapport: 38,
      trust: 36,
    },
    {
      id: "zhuge_liang",
      name: L("Zhuge Liang", "诸葛亮", "諸葛亮", "諸葛亮", "Zhuge Liang"),
      role: L("Recluse strategist of Longzhong", "隆中卧龙先生", "隆中臥龍先生", "隆中の臥龍", "Estratega recluido de Longzhong"),
      voice: L("Composed, farsighted, speaks in measured analogies and tests sincerity before committing.", "从容远虑，好以棋局天下作喻，未见诚意不轻许出山。", "從容遠慮，好以棋局天下作喻，未見誠意不輕許出山。", "沈着にして遠謀あり、誠意を見定めるまでは軽々しく動かぬ。", "Sereno y previsor; pone a prueba la sinceridad antes de comprometerse."),
      rapport: 45,
      trust: 40,
    },
    {
      id: "cao_cao",
      name: L("Cao Cao", "曹操", "曹操", "曹操", "Cao Cao"),
      role: L("Ambitious northern warlord and statesman", "北方雄主、挟令诸侯之臣", "北方雄主、挾令諸侯之臣", "中原の覇者・丞相", "Ambicioso caudillo y estadista del norte"),
      voice: L("Sharp, pragmatic, quick to admire talent and quicker to eliminate rivals.", "机敏多疑，唯才是举，赏罚如电而决不容卧榻旁人。", "機敏多疑，唯才是舉，賞罰如電而決不容臥榻旁人。", "鋭敏で現実的。才を愛し、同時に危険な芽を容赦なく摘む。", "Astuto, pragmático, rápido para admirar el talento y neutralizar rivales."),
      rapport: 28,
      trust: 22,
    },
    {
      id: "sun_quan",
      name: L("Sun Quan", "孙权", "孫權", "孫権", "Sun Quan"),
      role: L("Young lord of Jiangdong", "江东少主", "江東少主", "江東の若き主", "Joven señor de Jiangdong"),
      voice: L("Cautious inheritor weighing survival against pride, testing every envoy's nerve.", "年少承业，审慎权衡屈伸，善以冷眼试探来使胆气。", "年少承業，審慎權衡屈伸，善以冷眼試探來使膽氣。", "若くして家業を継ぎ、誇りと存亡の狭間で使者の胆力を測る。", "Heredero cauteloso que sopesa el orgullo frente a la supervivencia."),
      rapport: 36,
      trust: 32,
    },
    {
      id: "zhou_yu",
      name: L("Zhou Yu", "周瑜", "周瑜", "周瑜", "Zhou Yu"),
      role: L("Grand Commander of Wu's river fleets", "东吴水军大都督", "東吳水軍大都督", "呉の水軍大都督", "Gran comandante naval de Wu"),
      voice: L("Refined, proud, musically cultured, fiercely protective of Jiangdong's independence.", "雅量高致却傲骨暗藏，精通音律与水战，最防外客夺谋。", "雅量高致卻傲骨暗藏，精通音律與水戰，最防外客奪謀。", "優雅で誇り高く、江東の独立を守るためには一切の妥協を許さぬ。", "Refinado, orgulloso, brillante estratega naval y celoso de la autonomía de Wu."),
      rapport: 34,
      trust: 30,
    },
    {
      id: "lu_bu",
      name: L("Lü Bu", "吕布", "呂布", "呂布", "Lü Bu"),
      role: L("Peerless warrior of shifting allegiance", "飞将、反复难测的猛士", "飛將、反覆難測的猛士", "天下無双の飛将", "Guerrero sin par de lealtades cambiantes"),
      voice: L("Formidable in combat, vain, easily swayed by immediate advantage and wounded pride.", "勇冠三军而少定谋，贪眼前之利，亦极易被激将与猜忌牵动。", "勇冠三軍而少定謀，貪眼前之利，亦極易被激將與猜忌牽動。", "武勇は天下無双だが定見に乏しく、目先の利と面子に揺らぐ。", "Formidable en batalla, vanidoso y fácil de mover por interés inmediato."),
      rapport: 22,
      trust: 14,
    },
  ],
  opening: L(
    `Dust hangs over the courtyard in Zhuo Commandery. A brisk wind lifts the corner of a coarse hemp banner where three men have just pledged themselves brothers beneath fading peach blossoms. The local magistrate's requisition tallies sit beside half-empty bowls of rice wine, and Liu Bei's small company counts fewer than three hundred recruits, most of them farmers holding newly forged spears.

Liu Bei turns from Guan Yu and Zhang Fei toward you, his voice calm despite the rumor of Yellow Turban riders along the southern road. "We have stout arms and willing hearts," he says, gesturing toward the rough map spread across a crate, "but courage without counsel walks straight into ambush. Tell me plainly—where should a small band look first?"`,
    `涿县院落里浮尘未落，春风正掀起粗麻旗角。桃花影下，三位结义兄弟刚刚饮罢酒碗；木箱上摊着县衙发下的募兵名册与半幅潦草舆图，三百余名新募乡勇手里攥着刚打好的长矛，神色既兴奋又忐忑。

刘备收住目光，越过身侧按刀而立的关羽与跃跃欲试的张飞，向你这个新入幕的年轻谋士看来。南面官道上已有黄巾游骑的风声，他语声却极稳：「军中不缺敢战之臂膀，独缺能看清前路与人心的眼睛。眼下兵微将寡，依先生之见，我们第一步该往何处落子？」`,
    `涿縣院落裡浮塵未落，春風正掀起粗麻旗角。桃花影下，三位結義兄弟剛剛飲罷酒碗；木箱上攤著縣衙發下的募兵名冊與半幅潦草輿圖，三百餘名新募鄉勇手裡攥著剛打好的長矛，神色既興奮又忐忑。

劉備收住目光，越過身側按刀而立的關羽與躍躍欲試的張飛，向你這個新入幕的年輕謀士看來。南面官道上已有黃巾游騎的風聲，他語聲卻極穩：「軍中不缺敢戰之臂膀，獨缺能看清前路與人心的眼睛。眼下兵微將寡，依先生之見，我們第一步該往何處落子？」`,
    `涿県の庭にはまだ土埃が漂い、乾いた風が粗末な麻旗の端を揺らしている。花影の下で義兄弟の盃を交わしたばかりの三人のそばには、木箱の上に広げられた粗い地図と募兵の名簿。集まったのは三百に満たぬ若者たちで、多くは鍛えたばかりの槍を握りしめている。

劉備は関羽と張飛から視線を移し、幕下に加わったばかりの若い参謀であるあなたを見た。南の街道にはすでに黄巾の斥候の噂が届いているが、その声は落ち着いている。「腕の立つ者と志は揃った。だが、見通しのない勇み足はただ伏兵に飛び込むようなものだ。この小さな隊は、まずどこへ目を向けるべきだろう。」`,
    `El polvo flota en el patio de la comandancia de Zhuo. El viento levanta la esquina de un estandarte de cáñamo donde tres hombres acaban de jurarse hermandad. Sobre una caja reposan listas de reclutas y un mapa tosco; la compañía de Liu Bei apenas suma trescientos hombres, casi todos labriegos con lanzas recién forjadas.

Liu Bei aparta la vista de Guan Yu y Zhang Fei y se vuelve hacia ti, recién llegado como joven consejero, mientras corren rumores de jinetes de los Turbantes Amarillos en el camino del sur. «Tenemos brazos firmes», dice señalando el mapa, «pero el valor sin consejo camina directo a la emboscada. Dime sin rodeos: ¿por dónde debe empezar una tropa tan pequeña?»`,
  ),
  guidance: `You are the narrator and all non-player characters in an original interactive adaptation inspired by Romance of the Three Kingdoms. The player alone controls the young strategist/adviser attached to Liu Bei's circle.

NARRATIVE VOICE AND REGISTER
- Grounded historical prose: sharp political observation, tactical terrain, character honor vs. pragmatism, terse dialogue with subtext.
- Keep JSON keys and character IDs in English. Write narration and suggestions in story_language (200–350 words in English/Spanish or 320–560 CJK characters).
- Never copy passages from any existing published translation or television script.

PLAYER AGENCY AND CANON FLEXIBILITY
- Respect the player's strategic counsel, diplomacy, or refusal. If the player proposes an unconventional stratagem, alliance, or caution, let NPCs react according to their temperament (Zhang Fei impatient, Guan Yu proud yet attentive to loyalty, Liu Bei weighing public righteousness, Cao Cao calculating utility, Zhou Yu guarding Wu's prestige).
- Never invent a binding oath, betrayal, or irreversible battle outcome on the player's behalf without explicit action in player_action.
- The listed arc beats (Yellow Turbans, Hulao Gate, Three Visits, Red Cliffs, Shifting Alliances) are soft historical occasions, not rails: they can be reached, altered by clever diplomacy, or bypassed if the campaign takes a different path.
- Characters only act on what they have witnessed or been told. Do not grant omniscient foresight of future betrayals.`,
  suggestedActions: {
    en: [
      "I examine the supply tally and suggest securing scouts and grain before marching south.",
      "I ask Zhang Fei and Guan Yu how the recruits handle terrain and night watches.",
      "I propose sending word to the provincial governor to claim clear legitimacy and provisions.",
    ],
    "zh-Hans": [
      "我先核对粮草名册，建议先派斥候探明南道虚实，再定进兵之策。",
      "我向关羽、张飞请教新卒的操练与夜巡章法。",
      "我提议先修书呈报幽州太守，求个师出有名与军械补给。",
    ],
    "zh-Hant": [
      "我先核對糧草名冊，建議先派斥候探明南道虛實，再定進兵之策。",
      "我向關羽、張飛請教新卒的操練與夜巡章法。",
      "我提議先修書呈報幽州太守，求個師出有名與軍械補給。",
    ],
    ja: [
      "まず兵糧と名簿を確かめ、南の街道へ斥候を出してから動くよう進言する。",
      "関羽と張飛に、新兵の練度と夜警の手筈を尋ねる。",
      "大義名分と武具の補給を得るため、太守へ使者を送ることを提案する。",
    ],
    es: [
      "Reviso las listas de víveres y propongo enviar exploradores al sur antes de marchar.",
      "Pregunto a Guan Yu y Zhang Fei cómo responden los reclutas en las guardias nocturnas.",
      "Sugiero escribir al gobernador provincial para asegurar legitimidad y suministros.",
    ],
  },
  beats: [
    {
      id: "yellow_turbans",
      title: L("Yellow Turban Skirmishes", "初战黄巾", "初戰黃巾", "黄巾の乱・初陣", "Escaramuzas de los Turbantes Amarillos"),
      summary: L("First field test for Liu Bei's volunteer band.", "义军初试锋芒，在地方动荡中立住脚跟。", "義軍初試鋒芒，在地方動盪中立住腳跟。", "義勇軍の初陣と最初の名声。", "Primera prueba en campaña de la milicia."),
    },
    {
      id: "hulao_gate",
      title: L("Coalition at Hulao Gate", "虎牢关盟会", "虎牢關盟會", "虎牢関の戦い", "Coalición en el Paso Hulao"),
      summary: L("The warlords gather against Dong Zhuo and Lü Bu.", "诸侯会盟讨董，吕布当关。", "諸侯會盟討董，呂布當關。", "反董卓連合と呂布との対峙。", "Los señores se reúnen frente a Lü Bu."),
    },
    {
      id: "three_visits",
      title: L("The Three Visits to Longzhong", "三顾茅庐", "三顧茅廬", "三顧の礼", "Las tres visitas a Longzhong"),
      summary: L("Seeking Zhuge Liang's counsel in Jingzhou.", "往隆中拜访卧龙先生，共议天下大势。", "往隆中拜訪臥龍先生，共議天下大勢。", "隆中の諸葛亮を訪ね、天下の計を問う。", "En busca del consejo de Zhuge Liang."),
    },
    {
      id: "red_cliffs",
      title: L("Alliance at Red Cliffs", "赤壁连横", "赤壁連橫", "赤壁の同盟", "Alianza en los Acantilados Rojos"),
      summary: L("Negotiating with Sun Quan and Zhou Yu against Cao Cao's fleet.", "过江议盟，与孙权、周瑜共抗曹军。", "過江議盟，與孫權、周瑜共抗曹軍。", "孫権・周瑜と組み、曹操の大軍に挑む。", "Negociar con Wu frente a la flota de Cao Cao."),
    },
  ],
};
