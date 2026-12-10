---
type: Decision
description: Key architecture and repository decisions for the browser-extensions umbrella repo.
tags: [browser-extensions, decisions]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
---

# Decisions

## One combined site for all browser extensions (2026-12-10)

Every own browser extension shares this single Cloudflare Pages project (`https://browser-extensions-buj.pages.dev`), built with `chirag127/project-pages` (Astro Starlight default theme), so each extension has an install page, permissions page, privacy policy and terms of use without burning separate Cloudflare Pages slots.

## Submodules vs in-repo folders (2026-12-10)

Active and archived extension repositories are mounted as submodules under `extensions/<repo>`. Small single-purpose extensions whose old repos were deleted after merging (starting with `extensions/gitanest/`, merged from `chirag127/Gitanest`) live directly under `extensions/<slug>/`. Archived extension repositories (`chronokeep-bs-ext`, `peekinsight-bs-ext`, `zenfocus-bs-ext`, `ghosttyper-bs-ext`, `Witticismdo`) remain archived on GitHub while their docs, privacy policies and terms live here.

## Install guide merged from Installation-Instructions (2026-12-10)

The shared browser-extension install guide from `chirag127/Installation-Instructions` was merged into `docs/bookmark-mind/install-guide.md` and `docs/youtube-ai-navigator/install-guide.md` and the old repo was deleted (owner decision, grill round 13).

## Source-checked privacy and permissions data (2026-12-10)

Every entry in `site/site.config.json` is written directly from each extension's manifest and JavaScript source, never from guesses or `"needs review"` placeholders. When an extension's manifest or source changes, recheck its `legal` block before deploying.
