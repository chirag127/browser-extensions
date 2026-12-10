---
title: Develop and test
description: Commands to test and lint YouTube AI Navigator from source, and how the code is laid out.
---

The extension has no build step. The `extension` folder loads as is.

## Get the source

```sh
git clone https://github.com/chirag127/youtube-ai-navigator-bs-ext.git
cd youtube-ai-navigator-bs-ext
git checkout d10d6b7
```

## Commands

The scripts come from `package.json`:

```sh
npm install
npm test             # Vitest with jsdom
npm run test:watch   # Vitest in watch mode
npm run lint         # ESLint on extension/**/*.js
npm run format:check # Prettier check
```

## How it works

1. The content script runs on `www.youtube.com` watch pages and adds the panel.
2. It reads the video ID, metadata, transcript and comments from the page.
3. It sends them to the service worker.
4. The service worker calls Gemini with your key, plus SponsorBlock and the enrichment services.
5. The results come back to the panel and are cached in the extension's storage.

## Layout

- `extension/manifest.json`: the Manifest V3 manifest.
- `extension/background/`: the service worker and its message handlers.
- `extension/content/`: the content script, transcript, segments and in-page panel.
- `extension/api/`: the Gemini client, prompts and the clients for SponsorBlock and the other services.
- `extension/services/`: chunking, segment rules, storage and cache.
- `extension/popup/`, `options/`, `onboarding/`, `history/`: the extension pages.
- `tests/`: Vitest suites.
