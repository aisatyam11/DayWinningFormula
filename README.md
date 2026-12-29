# DayWinningFormula

An instant-access, local-first **Desktop Quick-Note, Daily Task & Focus Valley Timer App** with a draggable floating logo dot, `Ctrl+Shift+Space` global shortcut, and **Shantell Sans** (`tldraw`) typography.

## Features
- **Floating Logo Dot:** Draggable anywhere on your desktop; click once (or press `Ctrl+Shift+Space`) to open, `Esc` or click outside to collapse.
- **Custom Logo:** Upload any PNG/SVG/JPG image in **Settings -> Custom Floating Logo** to personalize the floating dot anytime.
- **Today's Winning Formula:** Quick-add tasks, priority tags (`Must Win`, `Focus`, `Nice`), optional time, yesterday rollover, and a Focus Valley mini-timer.
- **Focus Valley Timer:** Illustrated valley background with `25m / 50m / 90m` focus presets, break mode, Streak & Sparks counter.
- **Calendar & Time:** Month calendar + time-sorted daily schedule.
- **Notes & Draw:** Switchable notepad styles (`Paper`, `Lined`, `Sticky`, `Dark Ink`), embedded **Excalidraw** sketchpad, and **Ikigai** compass.
- **100% Local-First:** Auto-saves atomically to `%APPDATA%/daywinningformula/daywinningformula-db.json` (zero cloud latency; Notion sync ready in Settings).

## Use It On Your Computer

You need [Node.js](https://nodejs.org/) (which includes npm) installed first.

Clone the project, install its dependencies, and start the app:

```bash
git clone https://github.com/aisatyam11/DayWinningFormula.git
cd DayWinningFormula
npm install
npm start
```

No Git? On the GitHub page, click **Code -> Download ZIP**, unzip it, open a terminal in that folder, then run `npm install` and `npm start`.

Your tasks and notes stay on your own computer. They are saved locally and are not uploaded anywhere by default.

Want to change it? Edit the code, then verify your change:

```bash
npm run build
npm test
```

### Browser Preview (Chrome)
```bash
npm run dev:web
```

### Run Tests
```bash
npm test
```

## License
MIT — see [LICENSE](./LICENSE).
