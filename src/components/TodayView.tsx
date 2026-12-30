import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Flame,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import valleyBg from '../assets/valley-bg.jpg';
import { formatTimeDisplay, todayISO } from '../lib/storage';
import type { TaskItem, TaskPriority } from '../types';
import { ClockTimePicker } from './ClockTimePicker';

interface TodayViewProps {
  tasks: TaskItem[];
  onAddTask: (title: string, priority: TaskPriority, time?: string, date?: string) => void;
  onUpdateTask: (id: string, patch: Partial<TaskItem>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onMoveYesterdayToToday: () => void;
  activeTimerTaskId: string | null;
  timerSeconds: number;
  timerRunning: boolean;
  isBreak: boolean;
  totalFocusMinutes: number;
  onToggleFocusTimer: (task?: TaskItem) => void;
  onResetFocusTimer: () => void;
  onOpenFocusTab: () => void;
}

const PRIORITY_BADGE: Record<TaskPriority, { label: string; bg: string; color: string }> = {
  high: { label: 'Must Win', bg: 'rgba(239, 68, 68, 0.14)', color: '#ef4444' },
  medium: { label: 'Focus', bg: 'rgba(245, 158, 11, 0.16)', color: '#f59e0b' },
  low: { label: 'Nice', bg: 'rgba(113, 113, 122, 0.16)', color: '#a1a1aa' },
};

export const TodayView: React.FC<TodayViewProps> = ({
  tasks,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  onMoveYesterdayToToday,
  activeTimerTaskId,
  timerSeconds,
  timerRunning,
  isBreak,
  totalFocusMinutes,
  onToggleFocusTimer,
  onResetFocusTimer,
  onOpenFocusTab,
}) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('high');
  const [time, setTime] = useState('');
  const [taskDate, setTaskDate] = useState<string>(() => todayISO());
  const [notice, setNotice] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<TaskPriority>('high');
  const [editTime, setEditTime] = useState('');
  const [editDate, setEditDate] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const startEdit = (task: TaskItem) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditPriority(task.priority);
    setEditTime(task.time ?? '');
    setEditDate(task.date);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    onUpdateTask(editingId, {
      title: trimmed,
      priority: editPriority,
      time: editTime || undefined,
      date: editDate || today,
    });
    setEditingId(null);
  };

  const today = todayISO();
  const yesterday = todayISO(-1);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [title]);

  const todayTasks = tasks
    .filter((t) => t.date === today)
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const pOrder = { high: 0, medium: 1, low: 2 };
      return pOrder[a.priority] - pOrder[b.priority];
    });

  const yesterdayUnfinished = tasks.filter((t) => t.date === yesterday && !t.completed);
  const doneCount = todayTasks.filter((t) => t.completed).length;
  const pct = todayTasks.length > 0 ? Math.round((doneCount / todayTasks.length) * 100) : 0;

  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;

  const submitTask = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const chosenDate = taskDate || today;
    onAddTask(trimmed, priority, time || undefined, chosenDate);
    setTitle('');
    setTime('');
    if (chosenDate !== today) {
      const label = new Date(`${chosenDate}T00:00:00`).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      setNotice(`Added to ${label}`);
      window.setTimeout(() => setNotice(null), 2400);
    }
    setTaskDate(today);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitTask();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 11, height: '100%' }}>
      {/* Clean Header & Win Progress */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '11px 14px',
          borderRadius: 15,
          background: 'var(--bg-subtle)',
          border: '1px solid var(--border-soft)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Flame size={16} color="#f59e0b" />
            <h2 className="font-hand" style={{ margin: 0, fontSize: 16.5, fontWeight: 700 }}>
              Today&apos;s Winning Formula
            </h2>
          </div>
          <p style={{ margin: '2px 0 0', fontSize: 11.5, color: 'var(--text-muted)' }}>
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div className="font-hand" style={{ fontSize: 13, fontWeight: 700 }}>
            {doneCount}/{todayTasks.length} ({pct}%)
          </div>
          <div
            style={{
              marginTop: 5,
              height: 6,
              width: 92,
              borderRadius: 999,
              background: 'var(--border-soft)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                borderRadius: 999,
                background: pct === 100 ? 'var(--success)' : 'var(--accent)',
                transition: 'width 240ms ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* Yesterday Rollover */}
      {yesterdayUnfinished.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '7px 12px',
            borderRadius: 12,
            background: 'var(--accent-soft)',
            border: '1px dashed rgba(245, 158, 11, 0.45)',
            fontSize: 12,
          }}
        >
          <span className="font-hand">
            {yesterdayUnfinished.length} unfinished from yesterday
          </span>
          <button
            type="button"
            onClick={onMoveYesterdayToToday}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 10px',
              borderRadius: 999,
              border: 'none',
              background: '#f59e0b',
              color: '#18181b',
              fontWeight: 700,
              fontSize: 11.5,
              cursor: 'pointer',
            }}
          >
            Move to Today <ArrowRight size={12} />
          </button>
        </div>
      )}

      {/* Clean Quick Capture Input */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 7,
          padding: '8px 11px',
          borderRadius: 14,
          border: '1px solid var(--border-soft)',
          background: 'var(--bg-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
          <textarea
            ref={textareaRef}
            rows={1}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitTask();
              }
            }}
            placeholder="What will make today a win? (Enter to add, Shift+Enter for new line)"
            className="font-hand"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'var(--text-main)',
              fontSize: 13.5,
              lineHeight: 1.45,
              padding: '3px 4px',
              resize: 'none',
              overflowY: 'auto',
              minHeight: 26,
              maxHeight: 120,
            }}
          />
          <button
            type="submit"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 11px',
              borderRadius: 9,
              border: 'none',
              background: 'var(--text-main)',
              color: 'var(--bg-card)',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Plus size={13} /> Add
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
            flexWrap: 'wrap',
          }}
        >
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            style={{
              border: '1px solid var(--border-soft)',
              borderRadius: 8,
              padding: '3px 8px',
              fontSize: 11.5,
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
              cursor: 'pointer',
            }}
          >
            <option value="high">Must Win</option>
            <option value="medium">Focus</option>
            <option value="low">Nice</option>
          </select>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <label
              title="Pick date"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                border:
                  taskDate !== today
                    ? '1px solid rgba(245, 158, 11, 0.5)'
                    : '1px solid var(--border-soft)',
                borderRadius: 8,
                padding: '2px 7px',
                fontSize: 11.5,
                background: taskDate !== today ? 'var(--accent-soft)' : 'var(--bg-card)',
                color: 'var(--text-main)',
                cursor: 'pointer',
              }}
            >
              <Calendar size={11.5} color={taskDate !== today ? '#f59e0b' : 'var(--text-muted)'} />
              <input
                type="date"
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value || today)}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: 'var(--text-main)',
                  fontSize: 11.5,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  width: 108,
                }}
              />
            </label>

            <ClockTimePicker value={time} onChange={setTime} placeholder="Time" />
          </div>
        </div>

        {notice && (
          <div
            className="font-hand"
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: 'var(--accent)',
              paddingLeft: 4,
            }}
          >
            ✓ {notice} (view it in Calendar)
          </div>
        )}
      </form>

      {/* Task List */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 7,
        }}
      >
        {todayTasks.length === 0 ? (
          <div
            className="font-hand"
            style={{
              textAlign: 'center',
              padding: '26px 12px',
              color: 'var(--text-muted)',
              fontSize: 13.5,
            }}
          >
            Clean slate! Add 1–3 things that will win your day.
          </div>
        ) : (
          todayTasks.map((task) => {
            const badge = PRIORITY_BADGE[task.priority];
            const isTimerTarget = activeTimerTaskId === task.id;
            const isEditing = editingId === task.id;

            if (isEditing) {
              return (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 7,
                    padding: '9px 12px',
                    borderRadius: 13,
                    background: 'var(--bg-card)',
                    border: '1.5px solid var(--accent)',
                  }}
                >
                  <textarea
                    rows={2}
                    autoFocus
                    value={editTitle}
                    onChange={(e) => {
                      const el = e.currentTarget;
                      el.style.height = 'auto';
                      el.style.height = `${Math.min(el.scrollHeight, 110)}px`;
                      setEditTitle(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        saveEdit();
                      } else if (e.key === 'Escape') {
                        setEditingId(null);
                      }
                    }}
                    className="font-hand"
                    style={{
                      width: '100%',
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      color: 'var(--text-main)',
                      fontSize: 13.5,
                      lineHeight: 1.45,
                      resize: 'none',
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                      <select
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                        style={{
                          border: '1px solid var(--border-soft)',
                          borderRadius: 7,
                          padding: '2px 6px',
                          fontSize: 11,
                          background: 'var(--bg-subtle)',
                          color: 'var(--text-main)',
                        }}
                      >
                        <option value="high">Must Win</option>
                        <option value="medium">Focus</option>
                        <option value="low">Nice</option>
                      </select>
                      <input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        style={{
                          border: '1px solid var(--border-soft)',
                          borderRadius: 7,
                          padding: '2px 6px',
                          fontSize: 11,
                          background: 'var(--bg-subtle)',
                          color: 'var(--text-main)',
                        }}
                      />
                      <ClockTimePicker value={editTime} onChange={setEditTime} placeholder="Time" />
                    </div>
                    <div style={{ display: 'inline-flex', gap: 4 }}>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        title="Cancel"
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 7,
                          border: '1px solid var(--border-soft)',
                          background: 'transparent',
                          color: 'var(--text-muted)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <X size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={saveEdit}
                        title="Save"
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 7,
                          border: 'none',
                          background: 'var(--success)',
                          color: '#fff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Check size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={task.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 12px',
                  borderRadius: 13,
                  background: isTimerTarget ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  border: isTimerTarget
                    ? '1px solid rgba(245, 158, 11, 0.5)'
                    : '1px solid var(--border-soft)',
                  opacity: task.completed ? 0.55 : 1,
                }}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label="Toggle task"
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    border: task.completed ? 'none' : '1.8px solid var(--text-muted)',
                    background: task.completed ? 'var(--success)' : 'transparent',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  {task.completed && <Check size={12} strokeWidth={3} />}
                </button>

                <div
                  style={{ flex: 1, minWidth: 0, cursor: 'text' }}
                  onDoubleClick={() => startEdit(task)}
                  title="Double-click to edit"
                >
                  <div
                    className="font-hand"
                    style={{
                      fontSize: 13.8,
                      textDecoration: task.completed ? 'line-through' : 'none',
                      wordBreak: 'break-word',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {task.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 3 }}>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 600,
                        padding: '1px 7px',
                        borderRadius: 999,
                        background: badge.bg,
                        color: badge.color,
                      }}
                    >
                      {badge.label}
                    </span>
                    {task.time && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          fontSize: 11,
                          color: 'var(--text-muted)',
                        }}
                      >
                        <Clock size={10} /> {formatTimeDisplay(task.time)}
                      </span>
                    )}
                  </div>
                </div>

                {!task.completed && (
                  <button
                    type="button"
                    onClick={() => onToggleFocusTimer(task)}
                    title={isTimerTarget && timerRunning ? 'Pause focus' : 'Focus on this task'}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      border: '1px solid var(--border-soft)',
                      background: 'var(--bg-card)',
                      color: 'var(--text-main)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    {isTimerTarget && timerRunning ? <Pause size={12} /> : <Play size={12} />}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => startEdit(task)}
                  title="Edit"
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Pencil size={12.5} />
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  title="Delete"
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Focus Valley Mini-Timer Card */}
      <div
        style={{
          position: 'relative',
          borderRadius: 15,
          overflow: 'hidden',
          backgroundImage: `url(${valleyBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 65%',
          border: '1px solid var(--border-soft)',
          padding: '10px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(255, 253, 248, 0.72)',
            backdropFilter: 'blur(2px)',
            pointerEvents: 'none',
          }}
        />
        <button
          type="button"
          onClick={onOpenFocusTab}
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            border: 'none',
            background: 'transparent',
            color: '#18181b',
            cursor: 'pointer',
            padding: 0,
            textAlign: 'left',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: '#3a7d2c',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Timer size={16} />
          </div>
          <div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1.1,
              }}
            >
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#3f3f46' }}>
              {timerRunning
                ? isBreak
                  ? 'Break • Open Valley'
                  : 'Focusing • Open Valley'
                : isBreak
                  ? `Break ready (${totalFocusMinutes}m focused)`
                  : totalFocusMinutes > 0
                    ? `${totalFocusMinutes}m focused • Open Valley`
                    : 'Open Focus Valley'}
            </div>
          </div>
        </button>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onClick={() => onToggleFocusTimer()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 14px',
              borderRadius: 999,
              border: 'none',
              background: timerRunning ? '#b45309' : '#3a7d2c',
              color: '#fff',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {timerRunning ? <Pause size={13} /> : <Play size={13} fill="currentColor" />}
            {timerRunning ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            onClick={onResetFocusTimer}
            title="Reset timer"
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              border: '1px solid rgba(24,24,27,0.14)',
              background: 'rgba(255,255,255,0.9)',
              color: '#18181b',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
