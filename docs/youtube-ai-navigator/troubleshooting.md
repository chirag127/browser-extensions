---
title: Troubleshooting
description: Common YouTube AI Navigator problems and how to fix them.
---

## The panel does not appear

- Use `www.youtube.com`. The content script stops on other hosts.
- Open a watch page (`/watch?v=...`).
- Embedded players on other sites are not supported.
- Reload the page after you change **Widget Position**.

## Load unpacked fails, or the folder has no manifest

Select the `extension` folder, not the repository root. If the folder is missing, pull the latest `main`: the source was restored there on 2026-12-10.

## The popup says "Not configured"

No Gemini key is saved. Open the options page, go to **AI Configuration**, paste your key and test it, or use the setup guide.

## Analysis fails with "API Key NA"

The service worker found no saved key. Save the key, then try again.

## Gemini error messages

| Message | Likely cause | What to do |
| --- | --- | --- |
| API key is invalid or expired. | Gemini returned 401 or 403. | Check or replace your key. |
| Rate limit exceeded. | Gemini returned 429. | Wait. Raise **Rate Limit Delay** or lower **Max Concurrent Requests**. |
| Invalid request. The content may be too large... | Gemini returned 400. | Try a shorter video or another model. |
| Service temporarily unavailable. | Gemini returned a 5xx error. | Try again later. |
| Request timed out. | The request took too long. | Try again, or use a faster model. |
| Network error. | The request did not reach the server. | Check your connection. |
| Security certificate error. | A certificate problem. | Check proxies or security software. |

## The model list stays on "Loading models..."

The list loads from Gemini with your key. Save a valid key first, then refresh the list.

## No transcript

- The first method needs YouTube's own transcript. Videos without captions do not have one.
- Genius works only for music it can match.
- Speech-to-Text reads the key and model from different storage keys than the AI Configuration page saves. If it fails with "Gemini API key not found", this is the likely cause.

## Segments are not skipped

- Turn on both **Enable Segment Detection** and **Enable Auto-Skip**.
- Set the category to Skip or Speed Up.
- Segments shorter than **Minimum Segment Duration** are ignored.

## The page scrolls by itself

Comment extraction scrolls to load comments. Turn off **Auto-Scroll to Comments**, or **Auto-Scroll Page** in Transcript settings.

## Videos get liked

See the FAQ entry about the Auto-Liker. To stop it for sure, turn off the extension.

## Old results show for a video

Results are cached for 24 hours by default. Use **Clear All Cache**, or lower **Cache Duration**.

## Report a bug

Turn on **Debug Mode** in Advanced settings and copy any console errors. Then open an issue at [github.com/chirag127/youtube-ai-navigator-bs-ext/issues](https://github.com/chirag127/youtube-ai-navigator-bs-ext/issues) with your browser, the extension version and the video URL. Report security problems privately, as the project's security policy says, not in a public issue.
