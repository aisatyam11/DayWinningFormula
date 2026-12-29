# AGENTS.md — DayWinningFormula Workspace Guide

## Project Vision
Build an instant-access, local-first **Desktop Quick-Note & Daily Task Reminder App** for Windows (and cross-platform desktop) that opens with a single click from the system tray/taskbar or a global keyboard shortcut (like Cap.so's instant popup, without opening a browser tab).

### Core Experience
- **Zero-Friction Capture:** Click the tray/taskbar icon (or press `Ctrl+Shift+Space`) -> floating popover opens immediately over whatever you're doing -> type tasks/notes -> auto-saves instantly.
- **tldraw-Inspired Aesthetic:** Uses **Shantell Sans** (`references/shantell-sans`) for a warm, hand-drawn, marker-style typography and clean, minimal UI.
- **Fast Local Database + Optional Notion Sync:**
  - **Primary Storage:** Local SQLite / JSON store so opening, writing, and reading take milliseconds and work 100% offline.
  - **Optional Cloud Sync:** Background sync to a Notion database using `@notionhq/client` (`references/notion-sdk-js`).

## Recommended Tech Stack
- **Desktop Shell:** Electron (Node.js + Chromium) — chosen because Node.js & npm are installed locally and Electron provides mature Windows System Tray, Global Shortcuts, and frameless/always-on-top popover windows.
- **Frontend:** React + TypeScript + Vite
- **Typography:** Shantell Sans (from `references/shantell-sans`)
- **Local Backend / DB:** Electron Main Process IPC + SQLite (`better-sqlite3` or `sql.js`)
- **External Sync (Optional):** Notion API (`@notionhq/client`)

## Workspace Structure
- `AGENTS.md` — Shared agent instructions & architecture overview
- `GEMINI.md` — Antigravity / Gemini-specific workspace rules
- `.agents/skills/` — Reusable skills for building & maintaining the desktop app
- `references/` — Cloned upstream GitHub repositories for fonts, Electron patterns, and Notion SDK
  - `references/shantell-sans/` — Official Shantell Sans variable/static fonts (used by tldraw)
  - `references/electron-quick-start/` — Official Electron starter reference
  - `references/notion-sdk-js/` — Official Notion JavaScript SDK

## Development Guidelines
1. Keep startup and popup-open latency under 100ms (keep the window hidden in memory when closed, show/focus on tray click or hotkey).
2. Auto-save every keystroke or task toggle locally with zero "Save" button friction.
3. Never block the UI thread on network calls (Notion sync must run asynchronously in the background).
4. Verify builds and Electron launch cleanly before reporting completion.
