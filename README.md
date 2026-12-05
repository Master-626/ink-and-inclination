# Ink & Inclination

**墨迹与心意**

Become Elizabeth Bennet, speak your own mind, and let every conversation change the story.

**[Play the demo](https://master-626.github.io/ink-and-inclination/)** · **[Source](https://github.com/Master-626/ink-and-inclination)**

Free, open-source software. Bring your own AI API key; your provider may charge for usage. A scripted opening works with no key and no account.

Based on Jane Austen's 1813 English novel *Pride and Prejudice*. Continuations are generated in play, or written for the short preview. They are not Austen's text and not an existing translation. The application is not named after the novel.

![Title screen, including the opening that needs no key](docs/title-screen.png)

![A turn in the reading view. Jane's mark changes after Elizabeth asks her a question.](docs/in-game.png)

![The title screen on a narrow screen](docs/title-mobile.png)

## What you can do

You type Elizabeth's words or actions. The model narrates in a restrained, observant voice and plays everyone else. The browser, not the model, keeps the save: a reply is only a proposal until it matches the rules for proposals, refusals, secrets, and endings.

A standard path follows ten chapters of the 1813 social occasions, from the Meryton assembly to a choice of future. Accepting Mr Collins, questioning Mr Wickham, declining Pemberley, or keeping Lydia at home are allowed to stick. There are five endings, and Jane, Lydia, Charlotte, and the household are not forced to share one outcome.

The interface language and the story language are separate. Each may be English, Simplified Chinese, Traditional Chinese, Japanese, or Spanish. On a first visit the app follows the browser language, and it remembers a later choice.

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

Your key stays in your browser. This app has no account and no application server. The provider you choose receives the story context needed to continue play, and that provider's charges and data policy apply.

`localStorage` is shared by the whole site origin. On a shared GitHub Pages host, another project page can read it. Use a key you can rotate, and do not save one on a public computer. **Forget key** removes it. **Delete local data** removes the key, saves, and settings.

Saves, exports, and imports do not contain the key. Imported files cannot change the provider or the endpoint.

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

[MIT](LICENSE). The license covers this application's code, original prompts, and original interface writing. It is not a claim over Austen's 1813 novel. See [SOURCES.md](SOURCES.md).

This project was built with AI assistance. The scripted preview was written for the app. Live turns are produced by whatever model you connect. The illustrations are original AI-generated paintings in a watercolor Regency style, not stills from any film or television adaptation.

## 中文

**墨迹与心意**是一个免费、开源、纯静态的互动小说。你扮演伊丽莎白·班纳特，用自己的话行动或说话；模型以接近奥斯汀的节制口吻叙述，并扮演其余的人。故事依据简·奥斯汀 1813 年的英文小说《傲慢与偏见》。续写不是原著，也不是任何现代译本。应用的名字不是小说的名字。

**[在线演示](https://master-626.github.io/ink-and-inclination/)** · **[仓库](https://github.com/Master-626/ink-and-inclination)**

不填写密钥也可以先玩三段写好的开场。现场续写需要你自己的 AI 密钥，提供方可能按用量收费。本应用没有账号，也没有自己的服务器。

界面语言和故事语言分开设置，都可以是英文或中文。十章顺着 1813 年的社交场合推进，但答应柯林斯、追问韦翰、谢绝彭伯里，或把丽迪雅留在切实的看顾之下，都会被记住。结局有五种。

### 如何取得密钥

在设置里选择提供方，粘贴密钥，再按「测试连接」。

- Gemini：[Google AI Studio](https://aistudio.google.com/apikey)，常有免费额度，浏览器往往可以直接调用。
- DeepSeek：[平台密钥页](https://platform.deepseek.com/api_keys)。
- OpenRouter：[密钥页](https://openrouter.ai/keys)。
- OpenAI：[API 密钥页](https://platform.openai.com/api-keys)。它经常拒绝浏览器直接访问；若因此失败，请改用 Gemini、OpenRouter，或允许本站的自定义接口。
- 自定义：填写 OpenAI 兼容的基地址。应用会请求其中的 `/chat/completions`。

连接失败不一定是 CORS，也可能是离线、DNS 或网络过滤。

### 隐私

密钥只保存在你的浏览器里，只发给你选中的提供方。对方会收到续写所需的故事上下文。「忘记密钥」会把它删掉。「删除本地数据」会同时删掉密钥、存档和设置。导出的故事和存档不含密钥。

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

**墨跡與心意**是免費、開源、純靜態的互動小說。你扮演伊麗莎白·班內特，用自己的話行動或說話。故事依據簡·奧斯汀 1813 年的英文小說。續寫不是原著，也不是現成譯本。

**[線上演示](https://master-626.github.io/ink-and-inclination/)** · **[倉庫](https://github.com/Master-626/ink-and-inclination)**

介面語言與故事語言分開，可選英文、簡體中文、繁體中文、日文或西班牙文。第一次開啟時會依瀏覽器語言選擇，之後會記住。金鑰只留在這只瀏覽器裡。

## 日本語

**インクと心意**は、無料でオープンソースの静的なインタラクティブ小説です。あなたはエリザベス・ベネットです。物語はジェイン・オースティンの1813年の英語小説に基づき、続きは原文でも既存の翻訳でもありません。

**[デモ](https://master-626.github.io/ink-and-inclination/)** · **[リポジトリ](https://github.com/Master-626/ink-and-inclination)**

画面の言語と物語の言語は別です。英語、簡体字、繁体字、日本語、スペイン語から選べます。最初の訪問ではブラウザの言語を使い、その後の選択は覚えています。鍵はこのブラウザだけに残ります。

## Español

**Ink & Inclination** es una novela interactiva gratuita, de código abierto y estática. Usted es Elizabeth Bennet. Se basa en la novela inglesa de 1813 de Jane Austen. Las continuaciones no son el texto de Austen ni una traducción ya publicada.

**[Demostración](https://master-626.github.io/ink-and-inclination/)** · **[Repositorio](https://github.com/Master-626/ink-and-inclination)**

El idioma de la interfaz y el de la historia son distintos: inglés, chino simplificado, chino tradicional, japonés o español. La primera visita sigue el idioma del navegador, y después recuerda la elección. La clave se queda en este navegador.
