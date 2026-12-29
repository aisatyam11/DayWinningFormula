export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskLeverage = 'needle' | 'ai-delegate' | 'quick-win';

export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  priority: TaskPriority;
  leverage?: TaskLeverage;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HabitItem {
  id: string;
  title: string;
  streak: number;
  lastCompletedDate?: string; // YYYY-MM-DD
}

export interface DailyReflection {
  date: string;
  rpmGoal: string; // Tony Robbins RPM: Result & Purpose
  feelGoodWin: string; // Ali Abdaal: What felt energizing today?
}

export interface IkigaiCompass {
  love: string;
  goodAt: string;
  worldNeeds: string;
  paidFor: string;
}

export type NoteStyle = 'paper' | 'lined' | 'sticky' | 'dark';

export interface NotePage {
  id: string;
  title: string;
  content: string;
  style: NoteStyle;
  updatedAt: string;
}

export interface SketchData {
  elements: unknown[];
  appState?: Record<string, unknown>;
  updatedAt: string;
}

export interface AppSettings {
  openAtLogin: boolean;
  showNotch: boolean;
  theme: 'light' | 'dark';
  notchPosition?: { x: number; y: number };
  customLogoDataUrl?: string;
  notionToken?: string;
  notionDatabaseId?: string;
}

export interface DatabaseState {
  tasks: TaskItem[];
  habits: HabitItem[];
  reflection: DailyReflection;
  ikigai: IkigaiCompass;
  notes: NotePage[];
  sketch: SketchData;
  settings: AppSettings;
}

export interface NotchStatus {
  doneCount: number;
  totalCount: number;
  timerSeconds: number | null;
  timerRunning: boolean;
  activeTaskTitle?: string;
  customLogoDataUrl?: string;
}
