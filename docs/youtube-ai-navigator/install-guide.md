---
title: Install guide
description: Step by step install of YouTube AI Navigator from source on Chrome or Edge, with notes on mobile and plain web page use.
---

This guide used to live in the separate Installation-Instructions repository. It is now part of this site.

## Chrome or Edge on desktop

1. Get the source:

   ```sh
   git clone https://github.com/chirag127/youtube-ai-navigator-bs-ext.git
   cd youtube-ai-navigator-bs-ext
   git checkout d10d6b7
   ```

   The main branch has no source files right now. Commit `d10d6b7` holds the full source.

2. Open `chrome://extensions` in Chrome, or `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the `extension` folder, not the repository root. You can also drag the folder onto the page.
5. Keep the folder. The browser loads the extension from it, so deleting or moving it breaks the extension.

An extension loaded this way does not update by itself. After you pull new commits, click the reload button on the extension card.

## Mobile with Kiwi Browser

The old guide described installing a ZIP in Kiwi Browser for Android (`kiwi://extensions/`, **Developer mode**, **Install from zip**). YouTube AI Navigator has no release ZIP, so these steps do not apply as written.

Kiwi Browser is also no longer maintained. Its source repository (`kiwibrowser/src`) is archived on GitHub, and the app was removed from Google Play in 2025.

## Use as a plain web page

The old guide also suggested opening the extension's `popup.html` as a normal web page. This does not work for YouTube AI Navigator. Its popup calls extension APIs (`chrome.*`), which a normal web page cannot use, and the main features run inside YouTube watch pages.
