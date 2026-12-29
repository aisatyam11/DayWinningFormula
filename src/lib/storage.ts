import type { DatabaseState, NotchStatus } from '../types';

const WEB_STORAGE_KEY = 'daywinningformula-web-db-v2';

export function todayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatTimeDisplay(time24?: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

export function defaultWebState(): DatabaseState {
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

export async function loadDatabase(): Promise<DatabaseState> {
  if (window.electronAPI) {
    return window.electronAPI.getState();
  }
  try {
    const raw = localStorage.getItem(WEB_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as DatabaseState;
    }
  } catch (err) {
    console.error('Failed to read localStorage:', err);
  }
  const initial = defaultWebState();
  localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

export async function saveDatabase(state: DatabaseState): Promise<DatabaseState> {
  if (window.electronAPI) {
    return window.electronAPI.saveState(state);
  }
  localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(state));
  return state;
}

export function broadcastNotchStatus(status: NotchStatus): void {
  if (window.electronAPI) {
    window.electronAPI.updateNotchStatus(status);
  }
}
