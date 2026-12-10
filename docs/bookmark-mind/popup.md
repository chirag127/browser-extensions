---
title: Use the popup
description: Every button in the BookmarkMind popup and what it does.
---

Click the BookmarkMind icon in the toolbar to open the popup. It shows your total bookmarks and how many are not sorted yet. A bookmark counts as not sorted when it sits directly in Bookmarks Bar, Other Bookmarks or Mobile Bookmarks.

## Buttons

| Button | What it does |
| --- | --- |
| **Sort Bookmarks Now** | Sorts the bookmarks that are not sorted yet, in the background. |
| **Bulk Categorize Selected** | Opens a list with **Select All** and **Select None**. Pick bookmarks, then sort only those. |
| **Re-organize All** | Sorts every bookmark, also the ones already in folders. |
| **View Snapshots & Undo** | Lists saved snapshots. You can restore or delete one, or click **Run Diagnostics**. |
| **Delete Empty Folders** | Deletes folders with no bookmarks, or only other empty folders. It asks first, and it cannot be undone automatically. |
| **Remove Duplicate URLs** | Removes bookmarks that point to the same page, for example the same URL with a different `#` part. It asks first. |
| **Move All to Bookmark Bar** | Moves every bookmark to the root of the Bookmarks Bar, so you can sort again from scratch. |
| **Export Organization** | Downloads a JSON file named `bookmarks-export-YYYY-MM-DD.json`. |
| **Folder Insights** | Opens the folder insights page. |
| **Recategorize Bookmarks** | Opens a list to move single bookmarks to another category. |

:::caution[Restoring a snapshot]
Restoring a snapshot first removes your current bookmarks, then puts back the bookmarks from the snapshot.
:::

## What a sort does

1. If auto-snapshot is on (the default), it saves a snapshot of the whole tree.
2. It saves the run state and starts an alarm loop. Each alarm handles one batch (50 bookmarks by default), then schedules the next batch 1 second later.
3. For each batch, it reads the live title of each page: from a matching open tab, or by fetching the page (5 second timeout).
4. On the first batch, it sends a sample of up to 150 bookmarks (title and host name) and up to 30 existing folder paths to the LLM, and asks for 15 to 40 folder paths.
5. Each batch goes to the LLM, which returns a folder, and sometimes a better title, for each bookmark.
6. The extension creates the folder under the Bookmarks Bar, updates the title if a new one came back, and moves the bookmark.

You can close the popup during a run. The run goes on in the background.

## Learning from your moves

When you move a bookmark by hand, the extension saves it as a correction. It ignores moves during a sort, within 30 seconds after a sort starts, and during a snapshot restore. It keeps the last 1,000 corrections.

## Keyboard shortcuts

The extension defines no keyboard shortcuts.
