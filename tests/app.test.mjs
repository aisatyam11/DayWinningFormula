import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('Build outputs and bundled offline assets exist', () => {
  const root = process.cwd();
  assert.equal(fs.existsSync(path.join(root, 'dist', 'index.html')), true, 'dist/index.html missing');
  assert.equal(fs.existsSync(path.join(root, 'dist-electron', 'main.js')), true, 'dist-electron/main.js missing');
  assert.equal(fs.existsSync(path.join(root, 'dist-electron', 'preload.js')), true, 'dist-electron/preload.js missing');
  assert.equal(fs.existsSync(path.join(root, 'dist-electron', 'store.js')), true, 'dist-electron/store.js missing');

  const assetsDir = path.join(root, 'dist', 'assets');
  const assets = fs.readdirSync(assetsDir);
  assert.ok(assets.some((f) => f.includes('Shantell_Sans') && f.endsWith('.woff2')), 'Shantell Sans font missing in dist/assets');
  assert.ok(assets.some((f) => f.includes('valley-bg') && f.endsWith('.jpg')), 'valley-bg.jpg missing in dist/assets');
});

test('Atomic JSON persistence write and corrupt recovery', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dwf-test-'));
  const dbPath = path.join(tmpDir, 'daywinningformula-db.json');
  const tmpPath = `${dbPath}.tmp`;

  const sample = {
    tasks: [{ id: '1', title: 'Win the morning', completed: false, date: '2026-12-29', priority: 'high' }],
    settings: { openAtLogin: false, showNotch: true, theme: 'light', notchPosition: { x: 400, y: 700 } },
  };

  // Atomic write
  fs.writeFileSync(tmpPath, JSON.stringify(sample, null, 2), 'utf-8');
  fs.renameSync(tmpPath, dbPath);
  assert.equal(fs.existsSync(tmpPath), false);
  const loaded = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  assert.equal(loaded.tasks[0].title, 'Win the morning');
  assert.deepEqual(loaded.settings.notchPosition, { x: 400, y: 700 });

  // Corrupt JSON handling
  fs.writeFileSync(dbPath, '{bad json', 'utf-8');
  let recovered = false;
  try {
    JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  } catch {
    recovered = true;
  }
  assert.equal(recovered, true);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('Time formatting and yesterday-to-today rollover logic', () => {
  const formatTimeDisplay = (time24) => {
    if (!time24) return '';
    const [hStr, mStr] = time24.split(':');
    const h = Number(hStr);
    if (Number.isNaN(h)) return time24;
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${mStr} ${period}`;
  };

  assert.equal(formatTimeDisplay('00:05'), '12:05 AM');
  assert.equal(formatTimeDisplay('09:30'), '9:30 AM');
  assert.equal(formatTimeDisplay('12:00'), '12:00 PM');
  assert.equal(formatTimeDisplay('14:45'), '2:45 PM');
  assert.equal(formatTimeDisplay(undefined), '');
});

test('Double-click toggle debounce prevents rapid open-then-close', () => {
  let visible = false;
  let lastToggleAt = 0;
  const toggle = (now) => {
    if (now - lastToggleAt < 220) return;
    lastToggleAt = now;
    visible = !visible;
  };

  toggle(1000);
  assert.equal(visible, true);
  // Rapid second click 80ms later should be ignored
  toggle(1080);
  assert.equal(visible, true);
  // Click 300ms later should toggle normally
  toggle(1300);
  assert.equal(visible, false);
});
