import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import type { DatabaseState } from './types';

function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultState(): DatabaseState {
  const today = todayISO();
  const now = new Date().toISOString();
  return {
    tasks: [
      {
        id: 'welcome-1',
        title: 'Pick your #1 Needle-Mover for today',
        completed: false,
        date: today,
        time: '09:30',
        priority: 'high',
        leverage: 'needle',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'welcome-2',
        title: 'Hand off repetitive work to an AI agent',
        completed: false,
        date: today,
        priority: 'medium',
        leverage: 'ai-delegate',
        createdAt: now,
        updatedAt: now,
      },
    ],
    habits: [
      { id: 'hab-1', title: '1% Deep Focus', streak: 1 },
      { id: 'hab-2', title: 'Delegate to AI', streak: 1 },
      { id: 'hab-3', title: 'Move & Hydrate', streak: 1 },
    ],
    reflection: {
      date: today,
      rpmGoal: '',
      feelGoodWin: '',
    },
    ikigai: {
      love: 'Building fast, helpful tools & products',
      goodAt: 'Directing AI agents & creative systems',
      worldNeeds: 'Calm, frictionless productivity',
      paidFor: 'High-leverage digital products',
    },
    notes: [
      {
        id: 'note-1',
        title: 'Daily Scratchpad',
        content:
          'Speak or type messy ideas here.\nSwitch note styles above, or jump to Draw to sketch!',
        style: 'paper',
        updatedAt: now,
      },
    ],
    sketch: {
      elements: [],
      updatedAt: now,
    },
    settings: {
      openAtLogin: false,
      showNotch: true,
      theme: 'dark',
    },
  };
}

export class LocalStore {
  private readonly filePath: string;
  private state: DatabaseState;

  constructor() {
    const userDir = app.getPath('userData');
    fs.mkdirSync(userDir, { recursive: true });
    this.filePath = path.join(userDir, 'daywinningformula-db.json');
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): DatabaseState {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<DatabaseState>;
        const defaults = createDefaultState();
        return {
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : defaults.tasks,
          habits: Array.isArray(parsed.habits) && parsed.habits.length > 0 ? parsed.habits : defaults.habits,
          reflection: parsed.reflection ?? defaults.reflection,
          ikigai: parsed.ikigai ?? defaults.ikigai,
          notes: Array.isArray(parsed.notes) && parsed.notes.length > 0 ? parsed.notes : defaults.notes,
          sketch: parsed.sketch ?? defaults.sketch,
          settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
        };
      }
    } catch (err) {
      console.error('Failed to load local DB, using defaults:', err);
    }
    const initial = createDefaultState();
    this.saveToDisk(initial);
    return initial;
  }

  private saveToDisk(nextState: DatabaseState): void {
    const tmpPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(nextState, null, 2), 'utf-8');
    fs.renameSync(tmpPath, this.filePath);
  }

  getState(): DatabaseState {
    return this.state;
  }

  setState(nextState: DatabaseState): DatabaseState {
    this.state = nextState;
    this.saveToDisk(this.state);
    return this.state;
  }
}
