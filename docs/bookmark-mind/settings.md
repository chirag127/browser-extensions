---
title: Settings
description: The BookmarkMind settings page, and which settings the sorting code reads.
---

Open the Options page from the popup, or from the extension's Options entry.

## Categories

Type a category name and press Enter or click **Add Category**. These names are passed to the LLM as suggested categories when the folder list is built.

## Advanced settings

Click **Save Advanced Settings** to save, or **Reset to Defaults** to go back.

These settings are read by the sorting code:

| Setting | Choices (default) | Effect |
| --- | --- | --- |
| Batch Size | 10, 25, 50, 75, 100, 150 (50) | How many bookmarks go to the LLM in each batch. |
| Auto-create snapshots before organizing | on or off (on) | Takes a snapshot of the whole tree before each run. |
| Maximum Snapshots to Keep | 3, 5, 10, 20, Unlimited (5) | Older snapshots are deleted when a new one is saved. |
| Detailed logging | on or off (off) | Logs title fetch timing in the console. |

:::note[Saved but not used]
In the source, these settings are saved but not read by the sorting code: Maximum Category Depth, Clean up empty folders, Preserve existing folder structure, Merge similar folders, AI Confidence Threshold, Preferred AI Provider, Enable fallback providers, Enable learning, Learning Pattern Weight, Retry Attempts, API Request Timeout, caching, progress notifications, theme, Minimum and Maximum Categories, and hierarchical mode. The provider order on the AI Providers panel decides which provider runs first.
:::

Minimum Bookmarks per Folder (2 to 10, default 3) is used by **Consolidate Sparse Folders**.

## Other sections

- **Statistics** and **Performance Monitoring**: counts, success rate, API calls and a 30-day history.
- **Export Analytics Report**: pick a date range, then export as JSON or CSV.
- **Learning Data**: view, export and import learned patterns. On import you choose to merge or replace.
- **Data Management**: **Consolidate Sparse Folders** (with a preview and a confirm step), **Export All Data**, **Clear Learning Data** and **Reset All Settings**.
- Links to the model comparison and analytics pages.
