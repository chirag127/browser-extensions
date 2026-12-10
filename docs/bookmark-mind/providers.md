---
title: Set up a provider
description: How to add a built-in or custom LLM provider to BookmarkMind, and the 13 built-in providers.
---

BookmarkMind needs at least one LLM provider. You bring your own API key. Local providers need no key.

## Add a built-in provider

1. Open the Options page. Use the settings button in the popup, or the extension's Options entry.
2. Under **AI Providers**, click **+ Add Provider** and pick a provider.
3. Paste your API key. LM Studio, Ollama and OmniRoute need none. Click **Save**.
4. Click **Test** to check the key.
5. Click **↻ Refresh models** to fill the model list. The list is cached for 24 hours.
6. Drag the provider cards to set the order. The top one is tried first.

## Built-in providers

| Provider | Base URL | Note from the extension's registry |
| --- | --- | --- |
| Groq | `https://api.groq.com/openai/v1` | 30 RPM, 500K tokens/day, no card |
| Cerebras | `https://api.cerebras.ai/v1` | 1M tokens/day, 30 RPM, 8K context cap on the free tier |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` | Free tier, not available in EU/UK/CH, prompts train models |
| OpenRouter | `https://openrouter.ai/api/v1` | 20 RPM / 50 RPD free, 1K RPD with $10 credit |
| Mistral (Experiment) | `https://api.mistral.ai/v1` | 1 RPS, prompts train Mistral unless you opt out |
| HuggingFace Router | `https://router.huggingface.co/v1` | Cold starts can take 30 s or more |
| Novita | `https://api.novita.ai/v3/openai` | $0.50 signup credits, 60 RPM |
| DeepSeek | `https://api.deepseek.com/v1` | 5M tokens on signup for 30 days, card required after |
| OpenAI | `https://api.openai.com/v1` | Card required after the trial |
| LM Studio | `http://localhost:1234/v1` | Start the LM Studio server first |
| Ollama | `http://localhost:11434/v1` | Set `OLLAMA_ORIGINS=chrome-extension://*` |
| LiteLLM Proxy | `http://localhost:4000/v1` | Self-hosted proxy, edit the base URL |
| OmniRoute | `http://localhost:20128/v1` | Local router, no key needed |

These notes are stored in the extension. Check each provider's own page for current limits.

## Add a custom provider

Click **+ Custom (OpenAI-compat URL)** and fill in the form. The extension checks these rules:

- **ID**: kebab-case, 2 to 64 characters, and not the ID of a built-in provider.
- **Display name**: required.
- **Base URL**: must start with `http://` or `https://` and must not end with `/`.
- **Default model**: required. It is used before the model list is loaded.
- **Auth scheme**: Bearer (`Authorization` header), Custom header (you name the header), or Query parameter (`?key=`).
- **API key**: optional, for local or anonymous endpoints.

Custom providers are saved in sync storage without the key. The key goes to the encrypted key store.

## How fallback works

- Providers are tried in your order.
- Any error moves on to the next provider.
- HTTP 429 also skips that provider for 5 minutes.
- HTTP 401 or 403 stops the chain, so a bad key does not fall through to another provider.

## Example: a local Ollama model

1. Start Ollama with `OLLAMA_ORIGINS=chrome-extension://*` set.
2. In Options, add the Ollama provider. Leave the key empty and save.
3. Click **↻ Refresh models** and pick a model.
4. Drag Ollama to the top of the list.
5. In the popup, start a sort.

Bookmark data then stays on your machine, except for the page title requests to each bookmarked site.
