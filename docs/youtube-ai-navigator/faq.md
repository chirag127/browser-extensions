---
title: FAQ
description: Common questions about YouTube AI Navigator, answered from its source code.
---

## Is it in the Chrome Web Store?

No. The project README says the listing is pending. Load it from source. See the install page.

## Why does the repository look empty?

A later commit removed the source files from the main branch. The full source is in commit `d10d6b7`. Run `git checkout d10d6b7` in your clone and load the `extension` folder.

## Do I need to pay?

The extension is free and uses your own Gemini API key. Any cost is what Google charges for Gemini on your account. Most enrichment services need no key.

## Where is my API key stored?

The Gemini key is saved in the extension's local storage. Other settings and optional keys are saved in sync storage. Nothing goes to a server of the author.

## What data leaves my browser?

Video metadata, transcripts, comments and chat questions go to the Gemini API with your key. A hash prefix of the video ID goes to SponsorBlock. Enrichment services get the title or keywords when they are switched on. With Speech-to-Text, the audio goes to Gemini. See the privacy policy for the full list.

## Why are sponsors not skipped?

Segment detection and auto-skip are both off by default. Turn on **Enable Segment Detection** and **Enable Auto-Skip** in the Segments settings.

## Can it speed up a segment instead of skipping it?

Yes. Set a category to **Speed Up** and choose a speed. Normal speed comes back when the segment ends.

## How does it get the transcript?

It tries three methods in this default order: YouTube's own transcript panel, Genius lyrics for music, and Gemini speech-to-text from the audio. You can change the order in General settings.

## Will it like videos for me?

The Auto-Liker can. In the content script it is on by default and acts at 50% of the video. It skips live streams and channels you are not subscribed to, unless you allow those cases, and it likes each video only once.

The **Auto-Like Videos** switch saves to sync storage, but the content script reads its value from separate keys in local storage, which the options page does not write. So the switch may not stop the Auto-Liker. To be sure it is off, turn off the extension on `chrome://extensions`.

## Does it have keyboard shortcuts?

Only Enter, which sends a chat message. A Keyboard Shortcuts switch exists, but the source has no other shortcut handlers.

## Does it work on embedded videos?

No. The content script runs only on `www.youtube.com`, in the top frame.
