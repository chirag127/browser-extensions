---
title: Develop and test
description: Commands to test, lint and package BookmarkMind from source.
---

The extension has no build step. It is plain JavaScript loaded as is.

## Get the source

```sh
git clone https://github.com/chirag127/bookmark-mind-bs-ext.git
cd bookmark-mind-bs-ext
git checkout e055f1c
```

The main branch has no source files right now. Commit `e055f1c` holds the full source.

## Commands

Node.js 20 or newer is required (`engines.node` in `package.json`). The scripts come from `package.json`:

```sh
pnpm install
pnpm test            # Jest tests for the provider registry, adapter and key store
pnpm run test:all    # all Jest tests
pnpm run lint        # Biome lint on ./extension
pnpm run check       # Biome lint and format, writes fixes
pnpm run package     # writes a ZIP for the Chrome Web Store
pnpm run docs        # regenerates the provider tables from registry.js
```

## Layout

- `extension/manifest.json`: the Manifest V3 manifest.
- `extension/lib/providers/`: provider registry, request adapter, key store and model discovery.
- `extension/features/ai/`: categorizer, provider chain, LLM prompts, learning and model comparison.
- `extension/features/bookmarks/`: folders, consolidation, insights and snapshots.
- `extension/features/core/`: the background service worker.
- `extension/features/dashboard/`: the popup and folder insights page.
- `extension/features/settings/`: the options, analytics and model comparison pages.
