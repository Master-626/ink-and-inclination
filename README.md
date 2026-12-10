# Ink & Inclination

**墨迹与心意**

Step inside classic novels—or bring your own—speak your own mind, and let every conversation change the story.

**[Play the demo](https://master-626.github.io/ink-and-inclination/)** · **[Source](https://github.com/Master-626/ink-and-inclination)**

Free, open-source software. Bring your own AI API key; your provider may charge for usage. A scripted opening for *Pride and Prejudice* works with no key and no account.

Built around public-domain classics—Jane Austen's *Pride and Prejudice* (1813), Luo Guanzhong's *Romance of the Three Kingdoms* (14th c.), Lewis Carroll's *Alice's Adventures in Wonderland* (1865), and Arthur Conan Doyle's pre-1927 *Sherlock Holmes* stories—plus a local **Bring your own novel** mode. Continuations are generated in play, or written for the short preview. The application bundles no text of these novels and no copyrighted translations.

![Title screen, including the opening that needs no key](docs/title-screen.png)

![A turn in the reading view. Jane's mark changes after Elizabeth asks her a question.](docs/in-game.png)

![The title screen on a narrow screen](docs/title-mobile.png)

## What you can do

- **Story library**: Choose *Pride and Prejudice* (default; plays as Elizabeth Bennet across 10 chapters and 5 endings with the dedicated rule-checked engine), *Romance of the Three Kingdoms* (plays as a young strategist in Liu Bei's camp; listed first when the UI is in Chinese), *Alice's Adventures in Wonderland* (plays as Alice), or *Sherlock Holmes* (plays as Dr. Watson).
- **Custom novel mode ("Bring your own novel")**: Paste text or load a local `.txt` / `.md` file (up to 600,000 characters; warns above 150,000). The browser splits the text into ~6,000-character chunks and can build a compact digest with your chosen AI provider (with progress, cancel, and resume), or you can fill in and edit the title, playable role, setting, characters, and opening manually without an AI key. Only use texts you have the right to use; your text stays in your browser and is sent only to your chosen AI provider during analysis and play (using only the digest and a bounded set of relevant excerpts).
- **Separated per-story saves**: Autosaves, manual slots, checkpoints, exports, and "Continue saved story" stay separated by `story_id` in this browser.
- **Separate interface and story languages**: English, Simplified Chinese, Traditional Chinese, Japanese, and Spanish. On a first visit the app follows the browser language, and it remembers a later choice.

## How to get a key

Open **Settings**, choose a provider, paste a key, and use **Test connection**. The key is stored in this browser's `localStorage` and is sent only to the endpoint you selected.

| Provider | Where to create a key | Browser note |
| --- | --- | --- |
| Google Gemini | [Google AI Studio](https://aistudio.google.com/apikey) | Often the easiest free-tier option, and it commonly accepts browser requests. |
| DeepSeek | [DeepSeek platform](https://platform.deepseek.com/api_keys) | OpenAI-compatible. Low cost. |
| OpenRouter | [OpenRouter keys](https://openrouter.ai/keys) | One key, many models. Often allows browser calls. |
| OpenAI | [OpenAI API keys](https://platform.openai.com/api-keys) | Direct browser calls are often blocked. If the test fails that way, use Gemini, OpenRouter, or a custom endpoint that allows this site. |
| Custom | Your own OpenAI-compatible base URL | The app calls `/chat/completions`. The server must send `Access-Control-Allow-Origin` for this site. |

A failed connection is not automatically a CORS error. It can also be an offline network, DNS, or a filter. The message in the app says so.

## Privacy

Your key and any custom novel texts stay in your browser (IndexedDB and `localStorage`). This app has no account and no application server. The provider you choose receives the story context (and, for custom novels, the digest and bounded relevant excerpts) needed for analysis or play, and that provider's charges and data policy apply.

`localStorage` is shared by the whole site origin. On a shared GitHub Pages host, another project page can read it. Use a key you can rotate, and do not save one on a public computer. **Forget key** removes the key. **Delete local data** removes the key, saves, custom novels, and settings.

Saves, exports, and imports carry `story_id` and do not contain the key or custom-novel source text. Imported files cannot change the provider or the endpoint.

## Local development

Requires Node.js 22.

```bash
npm ci
npm run dev
```

The dev server uses the project base path. Open [http://localhost:5173/ink-and-inclination/](http://localhost:5173/ink-and-inclination/).

```bash
npm test
npm run lint
npm run build
```

`npm run build` writes a static `dist/` directory. Asset URLs are prefixed with `/ink-and-inclination/`, so the folder can be published as a GitHub Pages project site. Serve the parent of that folder if you want to check the subpath locally:

```bash
mkdir -p /tmp/pages
cp -a dist /tmp/pages/ink-and-inclination
python3 -m http.server 4173 --directory /tmp/pages
```

Then open `http://127.0.0.1:4173/ink-and-inclination/`.

GitHub Actions (`.github/workflows/ci.yml`) runs the typecheck, ESLint, tests, and production build on every push and pull request. It uses only public npm packages. Tests mock the model. The workflow needs no secrets, and no API key is stored in the repository.

## License

[MIT](LICENSE). The license covers this application's code, original prompts, and original interface writing. It is not a claim over any underlying public-domain novel. See [SOURCES.md](SOURCES.md).

This project was built with AI assistance. The scripted preview was written for the app. Live turns are produced by whatever model you connect. The *Pride and Prejudice* illustrations are original AI-generated paintings in a watercolor Regency style, not stills from any film or television adaptation; other story packs use a clean art-free frame.

## 中文

**墨迹与心意**是一个免费、开源、纯静态的互动小说书架。你可以走进几部公版经典——或自带小说文本——用自己的话行动或说话，让每一场交锋与谈话改写故事。续写不是原著，也不是任何现代版权译本；应用内不附带原著全文。

**[在线演示](https://master-626.github.io/ink-and-inclination/)** · **[仓库](https://github.com/Master-626/ink-and-inclination)**

- **内置书架**：默认保留《傲慢与偏见》（扮演伊丽莎白·班纳特，十章五结局完整规则引擎，且不填密钥即可试玩三段写好的开场）；中文界面下优先展示《三国演义》（扮演刘备军中年轻谋士），并收录《爱丽丝梦游仙境》（扮演爱丽丝）与 1927 年前公版《福尔摩斯探案》（扮演华生医生）。
- **自带小说模式**：可粘贴正文或读取本地 `.txt` / `.md` 文件（上限 60 万字，超过 15 万字会提示）。文本仅保存在浏览器（IndexedDB / localStorage 兜底）中，只会在分析或游玩时将摘要和少量相关片段发给你选定的 AI 提供方；请只使用你有权使用的文本。无密钥时也可手动填写设定并保存。
- **按书分存**：每部小说的自动存档、手动槽位与导入导出彼此独立，并记录 `story_id`。

界面语言和故事语言分开设置，支持简体中文、繁体中文、英文、日文和西班牙文。现场续写需要你自己的 AI 密钥，提供方可能按用量收费。本应用没有账号，也没有自己的服务器。

### 如何取得密钥

在设置里选择提供方，粘贴密钥，再按「测试连接」。

- Gemini：[Google AI Studio](https://aistudio.google.com/apikey)，常有免费额度，浏览器往往可以直接调用。
- DeepSeek：[平台密钥页](https://platform.deepseek.com/api_keys)。
- OpenRouter：[密钥页](https://openrouter.ai/keys)。
- OpenAI：[API 密钥页](https://platform.openai.com/api-keys)。它经常拒绝浏览器直接访问；若因此失败，请改用 Gemini、OpenRouter，或允许本站的自定义接口。
- 自定义：填写 OpenAI 兼容的基地址。应用会请求其中的 `/chat/completions`。

连接失败不一定是 CORS，也可能是离线、DNS 或网络过滤。

### 隐私

密钥与自备小说文本只保存在你的浏览器里，只发给你选中的提供方。「忘记密钥」会删掉密钥。「删除本地数据」会同时删掉密钥、存档、自备小说和设置。导出的故事和存档不含密钥。

### 本地运行

需要 Node.js 22。

```bash
npm ci
npm run dev
```

打开 [http://localhost:5173/ink-and-inclination/](http://localhost:5173/ink-and-inclination/)。

```bash
npm test
npm run lint
npm run build
```

构建结果在 `dist/`，资源路径已经带上 `/ink-and-inclination/`，可放到 GitHub Pages 的项目站点。许可协议为 [MIT](LICENSE)。本项目在制作过程中使用了 AI 辅助。脚本预览是为本应用写的；现场文字来自你连接的模型。

## 繁體中文

**墨跡與心意**是免費、開源、純靜態的互動小說書架。除預設的《傲慢與偏見》（伊麗莎白·班內特）外，還收錄《三國演義》（中文介面置頂，扮演劉備軍中年輕謀士）、《愛麗絲夢遊仙境》與 1927 年前公版《福爾摩斯探案》（華生醫生），並支援本地「自帶一部小說」模式（匯入 `.txt` / `.md`，文本僅留在本機瀏覽器中，僅於分析與遊玩時傳送摘要與相關片段給你選定的 AI 提供方）。各故事存檔依 `story_id` 分開保存。

**[線上演示](https://master-626.github.io/ink-and-inclination/)** · **[倉庫](https://github.com/Master-626/ink-and-inclination)**

介面語言與故事語言分開，可選英文、簡體中文、繁體中文、日文或西班牙文。金鑰只留在這只瀏覽器裡。

## 日本語

**インクと心意**は、無料でオープンソースの静的なインタラクティブ小説ライブラリです。既定の『高慢と偏見』（エリザベス）に加え、『三国志演義』（劉備陣営の若き参謀）、『不思議の国のアリス』（アリス）、1927年以前パブリックドメインの『シャーロック・ホームズ』（ワトソン医師）を収録し、手元の `.txt` / `.md` をブラウザ内で読み込んで遊べる「自分の小説を持ち込む」モードも備えています。持ち込んだ本文はブラウザ内にとどまり、選択したAI提供者以外に送信されることはありません。セーブデータも作品ごとに分けて管理されます。

**[デモ](https://master-626.github.io/ink-and-inclination/)** · **[リポジトリ](https://github.com/Master-626/ink-and-inclination)**

画面の言語と物語の言語は別です。英語、簡体字、繁体字、日本語、スペイン語から選べます。鍵はこのブラウザだけに残ります。

## Español

**Ink & Inclination** es una biblioteca gratuita, de código abierto y estática de ficción interactiva. Además de *Orgullo y prejuicio* (Elizabeth Bennet), incluye *Romance de los Tres Reinos*, *Alicia en el País de las Maravillas* y relatos de *Sherlock Holmes* anteriores a 1927 (Dr. Watson), junto con el modo local «Traer su propia novela» para archivos `.txt` / `.md` (el texto permanece en su navegador y solo se envían el resumen y fragmentos acotados al proveedor de IA elegido). Las partidas se guardan separadas por historia.

**[Demostración](https://master-626.github.io/ink-and-inclination/)** · **[Repositorio](https://github.com/Master-626/ink-and-inclination)**

El idioma de la interfaz y el de la historia son distintos: inglés, chino simplificado, chino tradicional, japonés o español. La clave se queda en este navegador.
