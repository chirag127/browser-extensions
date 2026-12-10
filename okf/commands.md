---
type: Reference
description: Commands for the browser-extensions umbrella repo and their healthy output.
tags: [browser-extensions, commands]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
---

# Commands

## Get the submodules

```sh
git submodule update --init
```

Healthy output: eight submodules under `extensions/`, each at its repo's `main` commit (bookmark-mind, youtube-ai-navigator, VoxBridge, chronokeep, peekinsight, zenfocus, ghosttyper and Witticismdo).

## Build the site

Run from a project-pages checkout (`npm ci` first):

```sh
node bin/build-site.ts --repo ../browser-extensions --config ../browser-extensions/site/site.config.json --out dist --strict-links
```

Healthy output (verified 2026-12-10): `All internal links are valid.`, then `Built 9 projects, 116 project pages`. Set `GITHUB_TOKEN` to add GitHub releases and open issues.

## Deploy

```sh
gh workflow run site.yml -R chirag127/browser-extensions
```

Pushes to `main` that touch `site/`, `docs/`, `extensions/` or the workflow also deploy.
