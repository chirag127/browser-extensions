# browser-extensions

The umbrella repository for browser extensions by chirag127. It holds one
combined project site, built with
[project-pages](https://github.com/chirag127/project-pages) (Astro Starlight
default look), the extension repositories as submodules, and small
self-contained extensions directly under `extensions/<slug>/` (such as
`extensions/gitanest/`).

Site: <https://browser-extensions-buj.pages.dev>

## Layout

- `site/site.config.json`: projects, summaries, features, privacy and terms data.
- `site/screenshots/`: screenshots shown on the site.
- `docs/<project>/`: extra guide pages, read through each project's `docsDir`.
- `extensions/<repo>`: extension repositories as submodules, plus small
  extensions kept directly in-repo (for example `extensions/gitanest/`).
- `.github/workflows/site.yml`: builds and deploys the site to Cloudflare Pages
  through `chirag127/project-pages/.github/workflows/deploy-site.yml@main`.
- `okf/`: the knowledge bundle. Start at [okf/index.md](okf/index.md).

## Commands

Get the submodules:

```sh
git submodule update --init
```

Healthy output: three submodules under `extensions/`, at the bookmark-mind
`main` commit, `d10d6b7` (youtube-ai-navigator) and the VoxBridge `main`
commit.

Build the site (from a project-pages checkout next to this repo, after `npm ci`):

```sh
node bin/build-site.ts --repo ../browser-extensions --config ../browser-extensions/site/site.config.json --out dist --strict-links
```

Healthy output ends with:

```text
All internal links are valid.
Built 4 projects, 61 project pages
```

Deploy:

```sh
gh workflow run site.yml -R chirag127/browser-extensions
```

Pushes to `main` that touch `site/`, `docs/`, `extensions/`, `CHANGELOG.md`
or the workflow also deploy.

Test and lint: this repo has no package.json, tests or linter. The strict
link check in the site build is the only check.

## Constraints

- Do not move the pinned youtube-ai-navigator-bs-ext submodule off `d10d6b7`,
  the last commit with full source. Move it only when the source returns on
  its `main`, then recheck the privacy data. bookmark-mind-bs-ext follows
  `main` again (source restored 2026-12-10).
- Write every privacy, permission and feature fact in `site.config.json` and
  `docs/` from the extension's manifest and source, never from guesses.
- This repo is public. Keep private paths, hosts and emails out of commits.
- Commit to `main` only; no long-lived branches.
- `site/dist/` and `.wrangler/` are build output and stay untracked.

## Add an extension

1. `git submodule add -b main https://github.com/chirag127/<repo>.git extensions/<repo>`
2. Add a project to `site/site.config.json` with `"path": "extensions/<repo>"`.
3. Push to `main`. The site workflow deploys it.
