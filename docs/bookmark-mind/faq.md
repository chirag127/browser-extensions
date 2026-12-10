---
title: FAQ
description: Common questions about BookmarkMind, answered from its source code.
---

## Which bookmarks does Sort Bookmarks Now touch?

Only bookmarks that sit directly in Bookmarks Bar, Other Bookmarks or Mobile Bookmarks. Bookmarks already in a folder are left alone. To sort everything, use **Re-organize All**.

## Where do the new folders go?

Every folder is created under the Bookmarks Bar. A path such as "Tools > File Tools > Cloud Storage" becomes nested folders.

## Can it rename my bookmarks?

Yes. If the LLM returns a better title, the title is updated before the move. Stale titles are also replaced with the title of a matching open tab, or with the live page title.

## Do I need an API key?

You need a key for cloud providers. LM Studio, Ollama and OmniRoute run on your machine and need no key.

## Where are my API keys stored?

Keys are encrypted with AES-GCM and saved in the extension's sync storage. The encryption key is derived with PBKDF2 (SHA-256, 100,000 rounds) from a fixed string and a random nonce in local storage. The project's notes say this protects against another extension reading sync storage, but not against someone with access to your disk. For high-value keys they suggest a self-hosted LiteLLM proxy added as a custom provider.

## What data leaves my device?

Bookmark titles, URLs and folder paths go to the LLM providers you set up. Each bookmarked URL also gets a GET request to read its page title. There is no own server and no analytics code. See the privacy policy for the full list.

## Can I undo a sort?

Yes, when auto-snapshot is on (the default). Open **View Snapshots & Undo** and restore the snapshot taken before the run.

## Is it in the Chrome Web Store?

Not yet. The project README says the listing is pending. Install it from the prerelease ZIP or from source.

## I upgraded from 1.0.0. What happened to my old keys?

On first load of 1.1.0 or later, the extension moves the old plain `geminiApiKey`, `cerebrasApiKey` and `groqApiKey` values into the encrypted key store and deletes the plain copies. This runs once.
