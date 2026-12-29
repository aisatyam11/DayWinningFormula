import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Check, ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-react';
import { formatTimeDisplay, todayISO } from '../lib/storage';
import type { TaskItem, TaskPriority } from '../types';

interface ScheduleViewProps {
  tasks: TaskItem[];
  expanded: boolean;
  onAddTask: (title: string, priority: TaskPriority, time?: string, date?: string) => void;
  onToggleTask: (id: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  tasks,
  expanded,
  onAddTask,
  onToggleTask,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(todayISO());
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('10:00');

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

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask(newTitle.trim(), 'medium', newTime || undefined, selectedDate);
    setNewTitle('');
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
            const count = tasksByDate.get(cell.iso)?.length ?? 0;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDate(cell.iso!)}
                style={{
                  position: 'relative',
                  height: 28,
                  borderRadius: 8,
                  border: isToday ? '1.5px solid var(--accent)' : '1px solid transparent',
                  background: isSelected ? 'var(--text-main)' : 'transparent',
                  color: isSelected ? 'var(--bg-card)' : 'var(--text-main)',
                  fontWeight: isSelected || isToday ? 700 : 500,
                  fontSize: 11.5,
                  cursor: 'pointer',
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, minWidth: 0 }}>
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
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {dayTasks.length} item{dayTasks.length === 1 ? '' : 's'}
          </span>
        </div>

        <form
          onSubmit={handleAdd}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 9px',
            borderRadius: 11,
            border: '1px solid var(--border-soft)',
            background: 'var(--bg-subtle)',
          }}
        >
          <input
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            style={{
              border: '1px solid var(--border-soft)',
              borderRadius: 7,
              padding: '3px 6px',
              fontSize: 11.5,
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
            }}
          />
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Schedule for this day..."
            className="font-hand"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'var(--text-main)',
              fontSize: 13,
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
            }}
          >
            <Plus size={12} /> Add
          </button>
        </form>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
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
            dayTasks.map((task) => (
              <div
                key={task.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 11px',
                  borderRadius: 11,
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-soft)',
                  opacity: task.completed ? 0.55 : 1,
                }}
              >
                <div
                  style={{
                    minWidth: 66,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: '#f59e0b',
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
                  style={{
                    fontSize: 13.5,
                    textDecoration: task.completed ? 'line-through' : 'none',
                  }}
                >
                  {task.title}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
