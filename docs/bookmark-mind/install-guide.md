---
title: Install guide
description: Step by step install of the BookmarkMind ZIP on Chrome or Edge, with notes on mobile and plain web page use.
---

This guide used to live in the separate Installation-Instructions repository. It is now part of this site.

## Chrome or Edge on desktop

1. Download the prerelease ZIP from the install page.
2. Unzip it. You get a folder.
3. Open `chrome://extensions` in Chrome, or `edge://extensions` in Edge.
4. Turn on **Developer mode**.
5. Click **Load unpacked** and select the unzipped folder. You can also drag the folder onto the page.
6. Keep the folder. The browser loads the extension from it, so deleting or moving it breaks the extension.

An extension loaded this way does not update by itself. To update, unzip the new ZIP, then click the reload button on the extension card, or remove it and load the new folder.

## Mobile with Kiwi Browser

The old guide described Kiwi Browser for Android:

1. Install Kiwi Browser.
2. Open `kiwi://extensions/`.
3. Turn on **Developer mode**.
4. Choose **Install from zip** and pick the downloaded ZIP.

Kiwi Browser is no longer maintained. Its source repository (`kiwibrowser/src`) is archived on GitHub, and the app was removed from Google Play in 2025. These steps are kept for people who still have it. They have not been tested with BookmarkMind.

## Use as a plain web page

The old guide also suggested opening the extension's popup HTML file as a normal web page. This does not work for BookmarkMind. Its pages call extension APIs such as `chrome.bookmarks` and `chrome.storage`, which a normal web page cannot use.
