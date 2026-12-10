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

Healthy output: three submodules under `extensions/`, at the bookmark-mind `main` commit, `d10d6b7` (youtube-ai-navigator) and the VoxBridge `main` commit.

## Build the site

Run from a project-pages checkout (`npm ci` first):

```sh
node bin/build-site.ts --repo ../browser-extensions --config ../browser-extensions/site/site.config.json --out dist --strict-links
```

Healthy output (verified 2026-12-10): `All internal links are valid.`, then `Built 4 projects, 61 project pages`. Set `GITHUB_TOKEN` to add GitHub releases and open issues.

## Deploy

```sh
gh workflow run site.yml -R chirag127/browser-extensions
```

Pushes to `main` that touch `site/`, `docs/`, `extensions/` or the workflow also deploy.
