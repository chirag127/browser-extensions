---
type: Architecture
description: The browser-extensions umbrella repo holds the combined project site, extension submodules, and small in-repo extensions.
tags: [browser-extensions, architecture, site]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
---

# Architecture

[VERIFIED 2026-12-10] The repo holds:

- `site/site.config.json`: the project-pages config for 9 extensions (BookmarkMind, YouTube AI Navigator, VoxBridge, Gitanest, ChronoKeep, PeekInsight, ZenFocus, GhostTyper, Witticismdo).
- `site/screenshots/bookmark-mind/`: 5 screenshots taken from `docs/cws-assets/` in bookmark-mind-bs-ext commit `e055f1c`.
- `docs/<slug>/`: extra guide pages, read through each project's `docsDir`.
- `extensions/<repo>`: extension submodules (BookmarkMind, YouTube AI Navigator, VoxBridge, ChronoKeep, PeekInsight, ZenFocus, GhostTyper, Witticismdo) and small self-contained extensions kept directly in this repo (`extensions/gitanest/`, merged from `chirag127/Gitanest` on 2026-12-10). The site reads each manifest, README, file list and commit dates from them.
- `.github/workflows/site.yml`: calls `chirag127/project-pages/.github/workflows/deploy-site.yml@main` with `submodules: "true"`.

## Install guides

[VERIFIED 2026-12-10] `docs/bookmark-mind/install-guide.md` and `docs/youtube-ai-navigator/install-guide.md` hold the step-by-step install help that used to live in the separate `chirag127/Installation-Instructions` repo (its guide text was in commit `29a4bcc`). That repo was merged here and deleted on 2026-12-10 (owner decision, grill round 13, m4). The old Kiwi Browser steps are kept with a note: `kiwibrowser/src` is archived on GitHub. The old "open popup.html as a web page" tip is marked as not working, because both extensions' pages call `chrome.*` APIs.

## Pinned submodules

- bookmark-mind-bs-ext follows `main` again. Its source was restored on `main` in `de9ccd1` (2026-12-10); the `extension/` folder is identical to `e055f1c`, so the privacy data still holds.
- youtube-ai-navigator-bs-ext follows `main` again. Its source was restored on `main` in `3211be8` (2026-12-10) from `d10d6b7`. The `extension/` folder differs from `d10d6b7` only by lint fixes (dead duplicate config keys, an unused variable) and `homepage_url` pointing to this site, so the privacy data still holds.
- VoxBridge-bs-ext follows `main`. It is documentation only.
- chronokeep-bs-ext (`871b8b2`), peekinsight-bs-ext (`e64b064`), zenfocus-bs-ext (`0303b3e`), ghosttyper-bs-ext (`bdc6d09`) and Witticismdo (`f821615`) were added 2026-12-10. Their repos are archived on GitHub, so their `main` cannot move.

When an extension's source is restored on its `main`, move the submodule to that commit and recheck the privacy data.

## Facts that come from code

Privacy, permissions and feature text in `site.config.json` and `docs/` were checked against the pinned source on 2026-12-10. Notable findings: BookmarkMind declares `activeTab` and `notifications` without using them, and fetches every bookmarked URL for its title. YouTube AI Navigator declares `cookies` without using it, and its Auto-Like switch writes a different storage key than the content script reads. PeekInsight and GhostTyper declare `activeTab` and `scripting` without using them, store API keys unencrypted, and send page or typed text to Pollinations by default. Witticismdo is Manifest V2 and declares `activeTab` without using it. The ChronoKeep release ZIP nests the manifest in `extension/extension/`.
