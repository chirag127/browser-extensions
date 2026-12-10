---
title: Troubleshooting
description: Common BookmarkMind problems and how to fix them.
---

## The folder has no manifest.json

The main branch of the repository has no source files right now. Run `git checkout e055f1c` in your clone, or use the prerelease ZIP. Then select the `extension` folder (or the unzipped folder) with **Load unpacked**, not the repository root.

## "No AI providers configured. Open BookmarkMind Options → Add Provider."

No provider is set up. Open Options, add a provider under **AI Providers**, paste the key, save and test.

## "All configured providers failed or were skipped"

Every provider failed or was skipped. A provider is skipped when it returned HTTP 429 in the last 5 minutes. To fix it:

- Click **Test** on each provider card.
- Add a second provider as a fallback.
- Wait 5 minutes after a rate limit.
- Pick a smaller Batch Size.

## The run stops at a bad key

This is by design. HTTP 401 or 403 stops the chain. Fix or remove the key that fails **Test**.

## A local provider does not answer

- Check that the server runs on the default port: LM Studio 1234, Ollama 11434, LiteLLM 4000, OmniRoute 20128.
- For Ollama, set `OLLAMA_ORIGINS=chrome-extension://*` before you start it.
- For another port, add it as a custom provider.

## "All bookmarks are already organized!"

Sort Bookmarks Now only takes bookmarks that sit directly in the root folders. Use **Re-organize All**, or **Move All to Bookmark Bar** and then sort.

## "Categorization already in progress"

A run is still going. Wait for it to finish.

## A run stopped partway

When a batch fails, the alarm loop stops. Bookmarks moved so far stay moved. Open `chrome://extensions`, find BookmarkMind and open the service worker console to see the error. The extension also keeps the last 10 sorting errors. Fix the cause and sort again.

## Some bookmarks were not moved

A failed move is logged as `move failed` in the service worker console, and the run goes on.

## Snapshots use a lot of space

Each snapshot holds your whole bookmark tree in local storage. The code works with a 10 MB limit and warns when a snapshot passes 80% of it. Lower **Maximum Snapshots to Keep**, or delete old snapshots.

## Many sites get a request from me

This is the title fetch. Each bookmarked URL gets a GET request (5 second timeout, redirects followed). No setting turns it off.

## Report a bug

Open an issue at [github.com/chirag127/bookmark-mind-bs-ext/issues](https://github.com/chirag127/bookmark-mind-bs-ext/issues). Say which extension version and browser you use, and the steps that show the problem.
