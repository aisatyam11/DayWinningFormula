import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { formatTimeDisplay, todayISO } from '../lib/storage';
import type { TaskItem, TaskPriority } from '../types';
import { ClockTimePicker } from './ClockTimePicker';

interface ScheduleViewProps {
  tasks: TaskItem[];
  expanded: boolean;
  onAddTask: (title: string, priority: TaskPriority, time?: string, date?: string) => void;
  onUpdateTask: (id: string, patch: Partial<TaskItem>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onMoveTaskDate: (id: string, nextDate: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  tasks,
  expanded,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  onMoveTaskDate,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(todayISO());
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('21:00');
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);
  const [movedNotice, setMovedNotice] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editDate, setEditDate] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const startEdit = (task: TaskItem) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditTime(task.time ?? '');
    setEditDate(task.date);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    onUpdateTask(editingId, {
      title: trimmed,
      time: editTime || undefined,
      date: editDate || selectedDate,
    });
    setEditingId(null);
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, [newTitle]);

  const monthDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayIdx = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ iso: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < firstDayIdx; i++) {
      cells.push({ iso: null, dayNum: null });
    }
    for (let d = 1; d <= totalDays; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, dayNum: d });
    }
    return cells;
  }, [viewMonth]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskItem[]>();
    for (const t of tasks) {
      const list = map.get(t.date) ?? [];
      list.push(t);
      map.set(t.date, list);
    }
    return map;
  }, [tasks]);

  const dayTasks = useMemo(() => {
    const list = [...(tasksByDate.get(selectedDate) ?? [])];
    return list.sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'));
  }, [tasksByDate, selectedDate]);

  const submitScheduleTask = () => {
    if (!newTitle.trim()) return;
    onAddTask(newTitle.trim(), 'medium', newTime || undefined, selectedDate);
    setNewTitle('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    submitScheduleTask();
  };

  const handleDropOnDate = (targetIso: string, droppedId: string) => {
    setDragOverDate(null);
    setDraggingTaskId(null);
    if (!droppedId) return;
    onMoveTaskDate(droppedId, targetIso);
    setSelectedDate(targetIso);
    const label = new Date(`${targetIso}T00:00:00`).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    setMovedNotice(`Moved to ${label}`);
    window.setTimeout(() => setMovedNotice(null), 2200);
  };

  const today = todayISO();

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: expanded ? '260px 1fr' : '1fr',
        gap: 12,
        height: '100%',
        overflowY: 'auto',
      }}
    >
      {/* Month Calendar */}
      <div
        style={{
          padding: 12,
          borderRadius: 14,
          background: 'var(--bg-subtle)',
          border: '1px solid var(--border-soft)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={() =>
              setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))
            }
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--text-main)',
              cursor: 'pointer',
              padding: 3,
            }}
          >
            <ChevronLeft size={15} />
          </button>
          <span className="font-hand" style={{ fontWeight: 700, fontSize: 13.5 }}>
            {viewMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </span>
          <button
            type="button"
            onClick={() =>
              setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))
            }
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--text-main)',
              cursor: 'pointer',
              padding: 3,
            }}
          >
            <ChevronRight size={15} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 3,
            textAlign: 'center',
            fontSize: 10.5,
            color: 'var(--text-muted)',
          }}
        >
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}>
          {monthDays.map((cell, idx) => {
            if (!cell.iso || !cell.dayNum) {
              return <div key={`empty-${idx}`} />;
            }
            const isSelected = cell.iso === selectedDate;
            const isToday = cell.iso === today;
            const isDragOver = cell.iso === dragOverDate;
            const count = tasksByDate.get(cell.iso)?.length ?? 0;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDate(cell.iso!)}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverDate !== cell.iso) {
                    setDragOverDate(cell.iso);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverDate === cell.iso) {
                    setDragOverDate(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId = e.dataTransfer.getData('text/plain') || draggingTaskId || '';
                  handleDropOnDate(cell.iso!, droppedId);
                }}
                title={
                  draggingTaskId
                    ? `Drop here to move to ${cell.iso}`
                    : `${cell.iso} (${count} item${count === 1 ? '' : 's'})`
                }
                style={{
                  position: 'relative',
                  height: 28,
                  borderRadius: 8,
                  border: isDragOver
                    ? '2px dashed var(--accent)'
                    : isToday
                      ? '1.5px solid var(--accent)'
                      : '1px solid transparent',
                  background: isDragOver
                    ? 'var(--accent-soft)'
                    : isSelected
                      ? 'var(--text-main)'
                      : 'transparent',
                  color: isDragOver
                    ? 'var(--text-main)'
                    : isSelected
                      ? 'var(--bg-card)'
                      : 'var(--text-main)',
                  fontWeight: isSelected || isToday || isDragOver ? 700 : 500,
                  fontSize: 11.5,
                  cursor: 'pointer',
                  transition: 'background 120ms ease, border 120ms ease',
                }}
              >
                {cell.dayNum}
                {count > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 2,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      background: isSelected ? '#f59e0b' : 'var(--accent)',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, minWidth: 0, minHeight: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            borderRadius: 12,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-soft)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CalendarIcon size={14} color="#f59e0b" />
            <span className="font-hand" style={{ fontSize: 14, fontWeight: 700 }}>
              {selectedDate === today ? 'Today' : selectedDate}
            </span>
          </div>
          <span style={{ fontSize: 11.5, color: movedNotice ? 'var(--accent)' : 'var(--text-muted)', fontWeight: movedNotice ? 700 : 400 }}>
            {movedNotice ?? `${dayTasks.length} item${dayTasks.length === 1 ? '' : 's'} • Drag to reschedule`}
          </span>
        </div>

        <form
          onSubmit={handleAdd}
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 6,
            padding: '6px 9px',
            borderRadius: 11,
            border: '1px solid var(--border-soft)',
            background: 'var(--bg-subtle)',
          }}
        >
          <ClockTimePicker value={newTime} onChange={setNewTime} placeholder="Time" />
          <textarea
            ref={textareaRef}
            rows={1}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitScheduleTask();
              }
            }}
            placeholder="Schedule for this day..."
            className="font-hand"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'var(--text-main)',
              fontSize: 13,
              lineHeight: 1.4,
              resize: 'none',
              overflowY: 'auto',
              minHeight: 24,
              maxHeight: 96,
              padding: '2px 2px',
            }}
          />
          <button
            type="submit"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              padding: '5px 10px',
              borderRadius: 8,
              border: 'none',
              background: 'var(--text-main)',
              color: 'var(--bg-card)',
              fontSize: 11.5,
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Plus size={12} /> Add
          </button>
        </form>

        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {dayTasks.length === 0 ? (
            <div
              className="font-hand"
              style={{
                textAlign: 'center',
                padding: '24px 10px',
                color: 'var(--text-muted)',
                fontSize: 13,
              }}
            >
              Nothing scheduled for {selectedDate}.
            </div>
          ) : (
            dayTasks.map((task) => {
              if (editingId === task.id) {
                return (
                  <div
                    key={task.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      padding: '8px 10px',
                      borderRadius: 11,
                      background: 'var(--bg-card)',
                      border: '1.5px solid var(--accent)',
                    }}
                  >
                    <textarea
                      rows={2}
                      autoFocus
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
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
                        fontSize: 13,
                        resize: 'none',
                      }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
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
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 6,
                            border: '1px solid var(--border-soft)',
                            background: 'transparent',
                            color: 'var(--text-muted)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <X size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={saveEdit}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 6,
                            border: 'none',
                            background: 'var(--success)',
                            color: '#fff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Check size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => {
                  setDraggingTaskId(task.id);
                  e.dataTransfer.setData('text/plain', task.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragEnd={() => {
                  setDraggingTaskId(null);
                  setDragOverDate(null);
                }}
                title="Drag onto any calendar date to move • Double-click to edit"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 11,
                  background: 'var(--bg-subtle)',
                  border:
                    draggingTaskId === task.id
                      ? '1px dashed var(--accent)'
                      : '1px solid var(--border-soft)',
                  opacity: task.completed ? 0.55 : draggingTaskId === task.id ? 0.7 : 1,
                  cursor: 'grab',
                }}
              >
                <GripVertical size={13} color="var(--text-muted)" style={{ flexShrink: 0 }} />

                <div
                  style={{
                    minWidth: 64,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: '#f59e0b',
                    flexShrink: 0,
                  }}
                >
                  <Clock size={11} />
                  {task.time ? formatTimeDisplay(task.time) : 'Anytime'}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 5,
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
                  {task.completed && <Check size={11} strokeWidth={3} />}
                </button>

                <span
                  className="font-hand"
                  onDoubleClick={() => startEdit(task)}
                  style={{
                    flex: 1,
                    fontSize: 13.5,
                    textDecoration: task.completed ? 'line-through' : 'none',
                    wordBreak: 'break-word',
                    whiteSpace: 'pre-wrap',
                    cursor: 'text',
                  }}
                >
                  {task.title}
                </span>

                <button
                  type="button"
                  onClick={() => startEdit(task)}
                  title="Edit"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 6,
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <Pencil size={12} />
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  title="Delete"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 6,
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
