# Gitanest

A Manifest V3 browser extension that shows a random Bhagavad Gita verse, with its chapter, verse number and English meaning, each time you click it.

This folder holds the full extension. It came from the old `chirag127/Gitanest` repository, which was merged into this umbrella repository on 2026-12-10.

## Features

- A random verse on every click, across all 18 chapters, with the real verse count of each chapter.
- Shows the chapter and verse number, the Sanskrit verse and its English meaning.
- Shows an error message when the verse API cannot be reached.
- No dependencies, no build step, no analytics and no stored data.

## How it works

1. You click the toolbar icon, and the browser opens `popup.html`.
2. `script.js` picks a random chapter from 1 to 18 and a random verse inside that chapter. The verse counts are written in the code, so every pick is a real verse.
3. It fetches `https://vedicscriptures.github.io/slok/<chapter>/<verse>/`.
4. It shows the verse and the English meaning from the reply, or an error message if the request fails.

## Files

- `manifest.json`: the Manifest V3 manifest, with the popup, the icon and host access to the verse API.
- `popup.html`: the popup markup.
- `style.css`: the popup styles.
- `script.js`: picks a verse, fetches it and shows it.
- `logo.png`: the 128 px icon.

## Configuration

None. The extension has no settings. It calls one fixed public API.

## License

MIT. See `LICENSE` in this folder.
