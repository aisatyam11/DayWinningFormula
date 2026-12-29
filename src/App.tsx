import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Flame,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  PenLine,
  Settings,
  Sun,
  Timer,
} from 'lucide-react';
import { FocusView, type FocusPreset } from './components/FocusView';
import { NotchView } from './components/NotchView';
import { NotesDrawView } from './components/NotesDrawView';
import { ScheduleView } from './components/ScheduleView';
import { SettingsModal } from './components/SettingsModal';
import { TodayView } from './components/TodayView';
import { broadcastNotchStatus, loadDatabase, saveDatabase, todayISO } from './lib/storage';
import type {
  AppSettings,
  DatabaseState,
  IkigaiCompass,
  NotePage,
  NotchStatus,
  TaskItem,
  TaskPriority,
} from './types';

type TabId = 'today' | 'focus' | 'schedule' | 'notes';

export const App: React.FC = () => {
  if (window.location.hash === '#/notch') {
    return <NotchView />;
  }
  return <MainApp />;
};

const MainApp: React.FC = () => {
  const [db, setDb] = useState<DatabaseState | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [showSettings, setShowSettings] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [webCollapsed, setWebCollapsed] = useState(false);

  // Focus Valley Timer state (default 50 min like Focus Valley)
  const [presetMinutes, setPresetMinutes] = useState<FocusPreset>(50);
  const [isBreak, setIsBreak] = useState(false);
  const [activeTimerTaskId, setActiveTimerTaskId] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState<number>(50 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sparks, setSparks] = useState(0);

  const saveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    void loadDatabase().then((loaded) => setDb(loaded));
  }, []);

  const persist = useCallback((next: DatabaseState) => {
    setDb(next);
    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = window.setTimeout(() => {
      void saveDatabase(next);
    }, 120);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSettings) {
          setShowSettings(false);
        } else if (window.electronAPI) {
          void window.electronAPI.hideMainWindow();
        } else {
          setWebCollapsed(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSettings]);

  // Focus timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setSparks((s) => s + 10);
          const breakMins = presetMinutes === 25 ? 5 : presetMinutes === 50 ? 10 : 15;
          const nextIsBreak = !isBreak;
          setIsBreak(nextIsBreak);
          return (nextIsBreak ? breakMins : presetMinutes) * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, isBreak, presetMinutes]);

  const notchStatus: NotchStatus = useMemo(() => {
    if (!db) {
      return { doneCount: 0, totalCount: 0, timerSeconds: null, timerRunning: false };
    }
    const today = todayISO();
    const todayTasks = db.tasks.filter((t) => t.date === today);
    const doneCount = todayTasks.filter((t) => t.completed).length;
    return {
      doneCount,
      totalCount: todayTasks.length,
      timerSeconds: timerRunning ? timerSeconds : null,
      timerRunning,
      customLogoDataUrl: db.settings.customLogoDataUrl,
    };
  }, [db, timerSeconds, timerRunning]);

  useEffect(() => {
    broadcastNotchStatus(notchStatus);
  }, [notchStatus]);

  if (!db) {
    return null;
  }

  const handleToggleExpand = () => {
    const next = !expanded;
    setExpanded(next);
    if (window.electronAPI) {
      void window.electronAPI.setWindowExpanded(next);
    }
  };

  const handleAddTask = (
    title: string,
    priority: TaskPriority,
    time?: string,
    date = todayISO(),
  ) => {
    const now = new Date().toISOString();
    const newTask: TaskItem = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      completed: false,
      date,
      time,
      priority,
      createdAt: now,
      updatedAt: now,
    };
    persist({ ...db, tasks: [newTask, ...db.tasks] });
  };

  const handleToggleTask = (id: string) => {
    const now = new Date().toISOString();
    const target = db.tasks.find((t) => t.id === id);
    if (target && !target.completed) {
      setSparks((s) => s + 5);
    }
    persist({
      ...db,
      tasks: db.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed, updatedAt: now } : t,
      ),
    });
  };

  const handleDeleteTask = (id: string) => {
    if (activeTimerTaskId === id) {
      setActiveTimerTaskId(null);
    }
    persist({ ...db, tasks: db.tasks.filter((t) => t.id !== id) });
  };

  const handleMoveYesterdayToToday = () => {
    const today = todayISO();
    const yesterday = todayISO(-1);
    const now = new Date().toISOString();
    persist({
      ...db,
      tasks: db.tasks.map((t) =>
        t.date === yesterday && !t.completed ? { ...t, date: today, updatedAt: now } : t,
      ),
    });
  };

  const handleToggleFocusTimer = (task?: TaskItem) => {
    if (task) {
      if (activeTimerTaskId === task.id) {
        setTimerRunning((r) => !r);
      } else {
        setActiveTimerTaskId(task.id);
        setIsBreak(false);
        setTimerSeconds(presetMinutes * 60);
        setTimerRunning(true);
      }
    } else {
      setTimerRunning((r) => !r);
    }
  };

  const handleResetFocusTimer = () => {
    setTimerRunning(false);
    setIsBreak(false);
    setActiveTimerTaskId(null);
    setTimerSeconds(presetMinutes * 60);
  };

  const handleSelectPreset = (mins: FocusPreset) => {
    setPresetMinutes(mins);
    setTimerRunning(false);
    setIsBreak(false);
    setTimerSeconds(mins * 60);
  };

  const handleToggleBreak = () => {
    const nextBreak = !isBreak;
    const breakMins = presetMinutes === 25 ? 5 : presetMinutes === 50 ? 10 : 15;
    setIsBreak(nextBreak);
    setTimerRunning(false);
    setTimerSeconds((nextBreak ? breakMins : presetMinutes) * 60);
  };

  const handleUpdateNote = (id: string, patch: Partial<NotePage>) => {
    const now = new Date().toISOString();
    persist({
      ...db,
      notes: db.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: now } : n)),
    });
  };

  const handleCreateNote = () => {
    const now = new Date().toISOString();
    const page: NotePage = {
      id: `note-${Date.now()}`,
      title: `Note ${db.notes.length + 1}`,
      content: '',
      style: 'paper',
      updatedAt: now,
    };
    persist({ ...db, notes: [page, ...db.notes] });
  };

  const handleDeleteNote = (id: string) => {
    if (db.notes.length <= 1) return;
    persist({ ...db, notes: db.notes.filter((n) => n.id !== id) });
  };

  const handleSaveSketch = (elements: readonly unknown[]) => {
    persist({
      ...db,
      sketch: { elements: [...elements], updatedAt: new Date().toISOString() },
    });
  };

  const handleUpdateIkigai = (patch: Partial<IkigaiCompass>) => {
    persist({ ...db, ikigai: { ...db.ikigai, ...patch } });
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    persist({ ...db, settings: { ...db.settings, ...patch } });
  };

  const isElectron = Boolean(window.electronAPI);
  const themeClass = db.settings.theme === 'dark' ? 'theme-dark' : '';
  const activeTaskTitle = db.tasks.find((t) => t.id === activeTimerTaskId)?.title;

  return (
    <div
      className={themeClass}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: isElectron ? 'stretch' : 'flex-start',
        padding: isElectron ? 0 : '12px 16px 20px',
        background: isElectron
          ? 'transparent'
          : db.settings.theme === 'dark'
            ? '#09090b'
            : '#f3efe6',
      }}
    >
      {!isElectron && (
        <div style={{ marginBottom: 10, height: 52 }}>
          <NotchView
            fallbackStatus={notchStatus}
            onWebClick={() => setWebCollapsed((c) => !c)}
          />
        </div>
      )}

      {!webCollapsed && (
        <div
          className="app-shell"
          style={
            isElectron
              ? undefined
              : {
                  width: '100%',
                  maxWidth: expanded ? 880 : 460,
                  height: expanded ? 'calc(100vh - 88px)' : 540,
                  transition: 'max-width 200ms ease, height 200ms ease',
                }
          }
        >
          {/* Header */}
          <header
            className="drag-region"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderBottom: '1px solid var(--border-soft)',
              gap: 6,
            }}
          >
            <nav
              className="no-drag"
              style={{
                display: 'inline-flex',
                gap: 3,
                padding: 3,
                borderRadius: 11,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-soft)',
              }}
            >
              {(
                [
                  { id: 'today', label: 'Today', icon: Flame },
                  { id: 'focus', label: 'Focus', icon: Timer },
                  { id: 'schedule', label: 'Calendar', icon: Calendar },
                  { id: 'notes', label: 'Notes', icon: PenLine },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '5px 9px',
                      borderRadius: 8,
                      border: 'none',
                      background: active ? 'var(--text-main)' : 'transparent',
                      color: active ? 'var(--bg-card)' : 'var(--text-main)',
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={12.5} /> {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="no-drag" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button
                type="button"
                onClick={handleToggleExpand}
                title={expanded ? 'Compact card' : 'Expand window'}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  border: '1px solid var(--border-soft)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>

              <button
                type="button"
                onClick={() =>
                  handleUpdateSettings({
                    theme: db.settings.theme === 'dark' ? 'light' : 'dark',
                  })
                }
                title="Toggle theme"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  border: '1px solid var(--border-soft)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {db.settings.theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
              </button>

              <button
                type="button"
                onClick={() => setShowSettings(true)}
                title="Settings"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  border: '1px solid var(--border-soft)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Settings size={13} />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.electronAPI) {
                    void window.electronAPI.hideMainWindow();
                  } else {
                    setWebCollapsed(true);
                  }
                }}
                title="Collapse (Esc)"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  border: '1px solid var(--border-soft)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Minus size={13} />
              </button>
            </div>
          </header>

          {/* Main Content */}
          <main style={{ flex: 1, padding: 13, minHeight: 0, overflow: 'hidden' }}>
            {activeTab === 'today' && (
              <TodayView
                tasks={db.tasks}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onMoveYesterdayToToday={handleMoveYesterdayToToday}
                activeTimerTaskId={activeTimerTaskId}
                timerSeconds={timerSeconds}
                timerRunning={timerRunning}
                onToggleFocusTimer={handleToggleFocusTimer}
                onResetFocusTimer={handleResetFocusTimer}
                onOpenFocusTab={() => setActiveTab('focus')}
              />
            )}

            {activeTab === 'focus' && (
              <FocusView
                presetMinutes={presetMinutes}
                timerSeconds={timerSeconds}
                timerRunning={timerRunning}
                isBreak={isBreak}
                sparks={sparks}
                streak={db.habits[0]?.streak ?? 1}
                activeTaskTitle={activeTaskTitle}
                onSelectPreset={handleSelectPreset}
                onToggleRun={() => handleToggleFocusTimer()}
                onReset={handleResetFocusTimer}
                onToggleBreak={handleToggleBreak}
              />
            )}

            {activeTab === 'schedule' && (
              <ScheduleView
                tasks={db.tasks}
                expanded={expanded}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
              />
            )}

            {activeTab === 'notes' && (
              <NotesDrawView
                notes={db.notes}
                sketch={db.sketch}
                ikigai={db.ikigai}
                onUpdateNote={handleUpdateNote}
                onCreateNote={handleCreateNote}
                onDeleteNote={handleDeleteNote}
                onSaveSketch={handleSaveSketch}
                onUpdateIkigai={handleUpdateIkigai}
              />
            )}
          </main>
        </div>
      )}

      {showSettings && (
        <SettingsModal
          settings={db.settings}
          onUpdate={handleUpdateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};
