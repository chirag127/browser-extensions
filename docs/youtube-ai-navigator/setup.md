---
title: First-run setup
description: The YouTube AI Navigator setup guide, and how to add your Gemini API key.
---

When you install the extension, it opens a setup guide in a new tab. The guide has 4 steps.

1. **Welcome to YouTube AI Navigator.** It lists the main features.
2. **Set Up Your AI.** Click the button to open Google AI Studio and create an API key. Paste the key and click **Test Connection**. You can skip this step and add the key later.
3. **Customize Your Experience.** Pick the output language, and turn auto-analyze and segment detection on or off.
4. **You're All Set!** Open the settings page or start using the extension.

## Add or change the API key later

1. Open the options page from the popup (**Settings**) or from the extension's Options entry.
2. Go to **AI Configuration**.
3. Paste your key in **Gemini API Key**.
4. Pick a model in **Gemini Model**. The list loads from Gemini with your key. The default is `gemini-2.5-flash-lite-preview-09-2025`.

The key is saved in the extension's local storage on your device. It is sent only to the Gemini API.

## Use it

1. Open a video on `www.youtube.com`.
2. The AI Navigator panel appears next to the video.
3. If auto-analyze is on, analysis starts about 1.5 seconds after the page loads. If not, click the extension icon and choose **Analyze Current Video**.
4. Use the panel tabs: the summary, **Segments**, **Chat** and **Comments**.
5. Click a transcript line or a timestamp to jump to that point.
6. In the chat box, press Enter to send a question.

## The popup

- **API Status** shows "Configured" when a Gemini key is saved, or "Not configured".
- **Current Page** shows "YouTube Video" on a `youtube.com/watch` page.
- **Start Setup Guide** opens the options page.
- **Analyze Current Video** starts analysis on a watch page.
- **View History** opens the history page.
- **Settings** opens the options page.

## The history page

- Search saved videos by title or channel.
- **View** shows a saved analysis. **Delete** removes one after you confirm.
- **Open Video** opens the video on YouTube.
- **Export** saves your history as a JSON file. **Import** loads one.
