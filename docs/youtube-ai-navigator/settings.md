---
title: Settings
description: The 15 sections of the YouTube AI Navigator options page, with ranges and defaults from the source.
---

The options page has 15 sections. Changes are saved to the extension's sync storage. Defaults come from the source.

## General

- **Output Language**: 12 languages, from English to Hindi. Default English.
- **Transcript Strategy Priority**: drag to reorder the transcript methods.
- **Enable Comments Analysis**, **Extraction Retry Attempts** (1 to 10).
- **Auto-Analyze Videos**, **Auto-Generate Summary**, **Auto-Extract Key Points**, **Auto-Detect Language**, **Auto-Load Transcript**: all on by default.
- **Auto-Like Videos**, **Auto-Thumbs Up**, **Auto-Next Video**, **Auto-Loop Videos**.
- **Theme** (default Dark), **Font Family** (default Inter), **Icon Style**.
- **Auto-Expand Description**, **Show Timestamps**, **Smooth Scroll**, **Keyboard Shortcuts**, **Save History**, **Clear History**.

## Cache

- **Enable Caching**: default on.
- **Cache Duration**: 1 to 168 hours. Default 24.
- **Maximum Cache Size**: 10 to 500 MB. Default 50.
- Choose which data is cached: transcripts, comments, metadata, segments and AI summaries.
- **Clear All Cache** and **View Cache Statistics**.

## Transcript

- **Transcript Method**: Auto, DOM Automation, Invidious API, Genius Lyrics or Speech-to-Text. Default Auto.
- **Include Timestamps**, **Auto-Translate** and **Highlight Keywords**: default on. **Show Original Text**: default off.
- **Auto-Close Widget**: default on. **Auto-Close Delay**: 0 to 5000 ms, default 1000.
- **Auto-Scroll Page**: default on.

:::note[Invidious]
Invidious API is in the list, but the source has no Invidious method. Auto tries DOM Automation, then Genius Lyrics, then Speech-to-Text.
:::

## Comments

- **Comments Limit**: 5 to 100. Default 20.
- **Max Replies Depth**: 0 to 5. Default 3.
- **Sort Comments By**: Top, Newest First or Oldest First. Default Top.
- **Analyze Sentiment**, **Filter Spam**, **Show Author Badges** and **Highlight Pinned Comments**: default on.

## Metadata

Each switch adds one piece of video data to the analysis: title, author, description, tags, category, views, likes, duration, upload date and chapters. All are on by default.

## Scroll and UI

- **Auto-Scroll to Comments**, **Scroll Back After Comments**, **Show Scroll Notification**, **Smooth Scrolling**.
- **Scroll Speed**: Slow, Medium, Fast or Instant. Default Medium.
- **Auto-Scroll Delay**: 0 to 5000 ms. Default 500.
- **Font Size** (default Medium), **Enable Animations**, **Show Tooltips**, **Compact Mode**.

## Widget

- **Widget Height**: 200 to 1200 px. Default 500.
- Minimum and maximum height and width, and switches for height and width resizing.
- **Widget Position**: right side (default) or left side.
- **Background Opacity** (50 to 100, default 95), **Glass Blur** (0 to 40 px), **UI Scale** (80 to 120%).
- **Visible tabs**: Default, Segments, Chat and Comments.
- **Start Collapsed by Default** and **Remember Collapsed State**.
- Which segment types show in the Segments tab.

## AI Configuration

- **Gemini API Key**, **Gemini Model** and **Custom Instructions**.
- **Summary Length**: Short, Medium or Long. Default Medium.
- **Max Key Insights** (1 to 10) and **Max FAQs** (0 to 10).
- **Temperature**: 0 to 2. Default 0.7.
- **Max Tokens**: 100 to 32768. Default 8192.

## Segments

- **Enable Segment Detection**: default off.
- **Enable Auto-Skip**: default off.
- **Show Notifications** and **Show Progress Bar Markers**: default on.
- **Skip Tolerance**: 0.1 to 2 seconds. Default 0.5.
- **Minimum Segment Duration**: 0.5 to 10 seconds. Default 1.
- For each category, choose Ignore, Skip or Speed Up. Sponsor and Self Promotion are set to Skip by default. All others are set to Ignore.

Auto-skip runs only when both segment detection and auto-skip are on.

## Performance

- **Max Concurrent Requests**: 1 to 10. Default 3.
- **Rate Limit Delay**: 0 to 5000 ms. Default 1000.
- **Retry Attempts**: 0 to 10. Default 3.
- **Retry Delay**: 0 to 10000 ms. Default 2000.

## External APIs

- **TMDB API Key**, **Twitch Client ID** and **Twitch Access Token** (for IGDB), **NewsData.io API Key**, **Google Fact Check API Key**.
- **SponsorBlock Timeout** and **DeArrow Timeout**: 1000 to 30000 ms. Default 5000.

## Integrations

Switch each data source on or off: Datamuse, Google FactCheck, Wikidata, Semantic Scholar, TMDB, IGDB, MusicBrainz, Genius Lyrics, SponsorBlock, DeArrow, OpenMeteo, NewsData and OpenLibrary. All are on by default.

## Prompts

Tune the prompts sent to Gemini for segments, the full analysis and comments. For example: the sponsor duration range (default 30 to 90 seconds), the long-video threshold (default 600 seconds) and the number of themes and questions in a comment summary.

## Notifications

- **Notification Position**: default Top Right.
- **Display Duration**: 1000 to 10000 ms. Default 3000.
- **Enable Sound**: default off.
- Choose which events show a notice.

## Advanced

- **Export Settings JSON**, **Import Settings JSON** and **Reset All Settings to Default**.
- **Debug Mode**: default off.
- **Enable Telemetry**: default off. No telemetry code is connected to it.
- **Max History Entries**: 10 to 1000. Default 100.
