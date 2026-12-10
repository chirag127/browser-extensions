# browser-extensions

The umbrella repository for browser extensions by chirag127. It holds one combined project site, built with [project-pages](https://github.com/chirag127/project-pages) and the default Astro Starlight look.

Site: <https://browser-extensions-buj.pages.dev>

## Extensions

Most extensions live in their own repositories as submodules under `extensions/`. Small self-contained extensions live directly under `extensions/<slug>/`.

| Extension | Source | State |
| --- | --- | --- |
| BookmarkMind | [bookmark-mind-bs-ext](https://github.com/chirag127/bookmark-mind-bs-ext) | Version 1.2.0. Not in a store yet. Prerelease ZIP on GitHub Releases. |
| YouTube AI Navigator | [youtube-ai-navigator-bs-ext](https://github.com/chirag127/youtube-ai-navigator-bs-ext) | Version 2.0.0. Not in a store yet. Load from source. |
| VoxBridge | [VoxBridge-bs-ext](https://github.com/chirag127/VoxBridge-bs-ext) | Planned. Documentation only. |
| Gitanest | [extensions/gitanest](extensions/gitanest) (merged from `chirag127/Gitanest`) | Version 1.0.0. Not in a store yet. Load from source. |
| ChronoKeep | [chronokeep-bs-ext](https://github.com/chirag127/chronokeep-bs-ext) | Version 1.0.0. Archived repo. Release ZIP on GitHub Releases. |
| PeekInsight | [peekinsight-bs-ext](https://github.com/chirag127/peekinsight-bs-ext) | Version 2.0.0. Archived repo. Load from source. |
| ZenFocus | [zenfocus-bs-ext](https://github.com/chirag127/zenfocus-bs-ext) | Version 1.0. Archived repo. Release ZIP on GitHub Releases. |
| GhostTyper | [ghosttyper-bs-ext](https://github.com/chirag127/ghosttyper-bs-ext) | Version 2.0.0. Archived repo. Release ZIP on GitHub Releases. |
| Witticismdo | [Witticismdo](https://github.com/chirag127/Witticismdo) | Version 1.0, Manifest V2. Archived repo. Load from source. |

The `main` branches of BookmarkMind and YouTube AI Navigator hold the full source again (restored 2026-12-10), and their submodules follow `main`, so the site reads the real manifests.

## Layout

- `site/site.config.json`: projects, summaries, features, privacy and terms data.
- `site/screenshots/`: screenshots shown on the site.
- `docs/<project>/`: extra guide pages for each project. BookmarkMind and YouTube AI Navigator have an `install-guide.md` with step-by-step install help. It replaces the old Installation-Instructions repository.
- `extensions/`: extension repositories as submodules, plus small extensions stored directly (such as `extensions/gitanest/`).
- `.github/workflows/site.yml`: builds and deploys the site to Cloudflare Pages.
- `okf/`: the OKF knowledge bundle. Start at `okf/index.md`.

## Build the site locally

From a checkout of project-pages next to this repository:

```sh
git submodule update --init
node bin/build-site.ts --repo ../browser-extensions --config ../browser-extensions/site/site.config.json --out dist --strict-links
```

Healthy output ends with `All internal links are valid.` and `Built 9 projects, 116 project pages`.

## Add an extension

1. `git submodule add -b main https://github.com/chirag127/<repo>.git extensions/<repo>`
2. Add a project to `site/site.config.json` with `"path": "extensions/<repo>"`. Write every fact from the extension's manifest and source.
3. Push to `main`. The site workflow deploys it.

## License

MIT. See [LICENSE](LICENSE).
