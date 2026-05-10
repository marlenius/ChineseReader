# Hanzi Reader

Hanzi Reader is a small React app for reading Chinese text with pinyin, quick English translation, word lookups, and stroke order practice.

The project started as a personal study tool and is being cleaned up into an open-source pet project. It is intentionally lightweight: paste text, analyze it, click words, and use the reader controls while studying.

## Screenshots

![alt text](photos/1.png)
![alt text](photos/2.png)
![alt text](photos/3.png)
![alt text](photos/4.png)

## Features

- Paste Chinese text and turn it into an interactive reading view.
- Show pinyin above each token, with tone-aware styling.
- Translate the full text into English through OpenRouter.
- Click a word to open meanings, part of speech, HSK level, frequency, examples, and a mnemonic when available.
- Practice character stroke order with animation, loop mode, and quiz mode.
- Listen to the full text or a selected word with the browser's speech synthesis API.
- Adjust reader settings: font sizes, spacing, line height, theme, translation visibility, and stroke order options.
- Keep local settings and the last pasted text in browser storage.

## Installation

Requirements:

- Node.js 20 or newer.
- npm.
- An OpenRouter API key for translation and word detail lookup.

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Then set your API key:

```text
VITE_OPENROUTER_API_KEY=your_openrouter_api_key_here
```

Note: `.env.local` is ignored by Git and should stay local.

## Usage

Start the development server:

```bash
npm run dev
```

Open the URL printed by Vite, paste Chinese text, and click **Analyze**.

Useful commands:

```bash
npm run build
npm run preview
npm run test
```

## Tech Stack

- React 19
- Vite
- Vitest and Testing Library
- pinyin-pro for pinyin conversion
- hanzi-writer for stroke order rendering and practice
- framer-motion for panel animation
- lucide-react for icons
- OpenRouter-compatible chat completions for translation and word details

## Security Note

This pet project currently uses a bring-your-own OpenRouter key through Vite client-side environment variables. Any `VITE_*` value is bundled for the browser, so the key is visible to users in a public deployment.

For a public hosted version, put OpenRouter calls behind a backend proxy or serverless function instead of shipping the key in the frontend.

## License

MIT. See [LICENSE](LICENSE).
