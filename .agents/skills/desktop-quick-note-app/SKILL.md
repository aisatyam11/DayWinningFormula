---
name: desktop-quick-note-app
description: Blueprint and conventions for building the instant-access Electron desktop quick-note & daily task app with Shantell Sans font, local database, and optional Notion sync.
---

# Desktop Quick-Note & Daily Task App Skill

## 1. Laptop / Desktop App Architecture (Why Electron)
- **System Tray + Global Hotkey:** Runs silently in the Windows System Tray. Clicking the tray icon (or pressing `Ctrl+Shift+Space`) toggles a frameless, rounded floating window positioned near the tray or screen center.
- **Instant Wake:** Instead of destroying the `BrowserWindow` on close/blur, call `win.hide()` and `win.show()` so it opens instantaneously.
- **Autostart on Login:** Support `app.setLoginItemSettings({ openAtLogin: true })` so the app is ready whenever the laptop opens.

## 2. Visual Design & Typography (tldraw Style)
- Copy `ShantellSans` `.woff2` / `.ttf` files from `references/shantell-sans/` into `src/assets/fonts/`.
- Define `@font-face` for `'Shantell Sans'` and apply it to task titles, quick notes, and headers.
- Use a clean paper-like light/dark surface, subtle hand-drawn/rounded borders, and crisp keyboard-first interactions (`Enter` to add task, `Space`/click to check off, `Esc` to hide window).

## 3. Local-First Database + Notion Sync
- **Local DB:** Store daily tasks and notes in `%APPDATA%/daywinningformula/` (SQLite or atomic JSON).
- **Schema:**
  - `tasks`: `id`, `title`, `notes`, `completed`, `date` (YYYY-MM-DD), `created_at`, `updated_at`, `notion_page_id`
- **Notion Sync (Optional):**
  - Store Notion Integration Token and Database ID in local settings.
  - Sync changes asynchronously via `@notionhq/client` (see `references/notion-sdk-js`).
