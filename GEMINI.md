# GEMINI.md — Antigravity Workspace Instructions

Read `AGENTS.md` and `.agents/skills/desktop-quick-note-app/SKILL.md` before making changes in this repository.

## Key Rules
- **OS & Shell:** Windows PowerShell 5.1. Use `;` instead of `&&` when chaining commands.
- **Local Assets:** Use the downloaded font files in `references/shantell-sans/` rather than relying solely on external CDNs so the desktop app works offline.
- **Architecture:** Keep Electron Main Process (tray, globalShortcut, window management, DB) cleanly separated from the React Renderer UI via `preload.ts` (`contextBridge`).
- **Verification:** After editing code, run `npm run build` / TypeScript checks and test-launch the app.
