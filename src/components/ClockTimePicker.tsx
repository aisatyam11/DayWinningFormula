import React, { useEffect, useRef, useState } from 'react';
import { Clock, X } from 'lucide-react';
import { formatTimeDisplay } from '../lib/storage';

interface ClockTimePickerProps {
  value: string; // 'HH:mm' or ''
  onChange: (nextTime: string) => void;
  placeholder?: string;
}

function parse24(value: string): { hour12: number; minute: number; period: 'AM' | 'PM' } {
  if (!value || !value.includes(':')) {
    const now = new Date();
    const h = now.getHours();
    return {
      hour12: h % 12 === 0 ? 12 : h % 12,
      minute: Math.floor(now.getMinutes() / 5) * 5,
      period: h >= 12 ? 'PM' : 'AM',
    };
  }
  const [hStr, mStr] = value.split(':');
  const h24 = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h24) || Number.isNaN(m)) {
    return { hour12: 9, minute: 0, period: 'AM' };
  }
  return {
    hour12: h24 % 12 === 0 ? 12 : h24 % 12,
    minute: Math.max(0, Math.min(59, m)),
    period: h24 >= 12 ? 'PM' : 'AM',
  };
}

function to24(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  return `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

const DIAL_SIZE = 196;
const CENTER = DIAL_SIZE / 2;
const NUMBER_RADIUS = 74;

export const ClockTimePicker: React.FC<ClockTimePickerProps> = ({
  value,
  onChange,
  placeholder = 'Time',
}) => {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'hour' | 'minute'>('hour');
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 100, left: 100 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const dialRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const parsed = parse24(value);
  const [hour12, setHour12] = useState(parsed.hour12);
  const [minute, setMinute] = useState(parsed.minute);
  const [period, setPeriod] = useState<'AM' | 'PM'>(parsed.period);

  useEffect(() => {
    if (open) {
      const next = parse24(value);
      setHour12(next.hour12);
      setMinute(next.minute);
      setPeriod(next.period);
      setMode('hour');
    }
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const openPopover = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const popW = 236;
      const popH = 326;
      const left = Math.max(10, Math.min(rect.right - popW, window.innerWidth - popW - 10));
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const top =
        spaceBelow >= popH
          ? rect.bottom + 6
          : Math.max(10, rect.top - popH - 6);
      setCoords({ top, left });
    }
    setOpen((o) => !o);
  };

  const commit = (h12: number, min: number, per: 'AM' | 'PM') => {
    setHour12(h12);
    setMinute(min);
    setPeriod(per);
    onChange(to24(h12, min, per));
  };

  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;

    if (mode === 'hour') {
      const nextHour = Math.round(deg / 30) % 12 || 12;
      commit(nextHour, minute, period);
    } else {
      const nextMin = Math.round(deg / 6) % 60;
      commit(hour12, nextMin, period);
    }
  };

  const activeAngleDeg = mode === 'hour' ? (hour12 % 12) * 30 : minute * 6;
  const activeRad = ((activeAngleDeg - 90) * Math.PI) / 180;
  const tipX = CENTER + NUMBER_RADIUS * Math.cos(activeRad);
  const tipY = CENTER + NUMBER_RADIUS * Math.sin(activeRad);

  const labels =
    mode === 'hour'
      ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
      : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <button
        ref={triggerRef}
        type="button"
        onClick={openPopover}
        title="Pick time with clockwise dial"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          border: value ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid var(--border-soft)',
          borderRadius: 8,
          padding: '3px 8px',
          fontSize: 11.5,
          fontWeight: value ? 600 : 500,
          background: value ? 'var(--accent-soft)' : 'var(--bg-card)',
          color: 'var(--text-main)',
          cursor: 'pointer',
        }}
      >
        <Clock size={12} color={value ? '#f59e0b' : 'var(--text-muted)'} />
        <span>{value ? formatTimeDisplay(value) : placeholder}</span>
      </button>

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          title="Clear time"
          style={{
            width: 18,
            height: 18,
            borderRadius: '50%',
            border: 'none',
            background: 'transparent',
            color: 'var(--text-muted)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <X size={11} />
        </button>
      )}

      {open && (
        <div
          ref={popoverRef}
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            width: 236,
            padding: 12,
            borderRadius: 16,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-soft)',
            boxShadow: '0 18px 44px rgba(0,0,0,0.34)',
            zIndex: 120,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            userSelect: 'none',
          }}
        >
          {/* Digital Readout + AM/PM */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              <button
                type="button"
                onClick={() => setMode('hour')}
                style={{
                  padding: '3px 7px',
                  borderRadius: 8,
                  border: 'none',
                  background: mode === 'hour' ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  color: mode === 'hour' ? 'var(--accent)' : 'var(--text-main)',
                  fontSize: 18,
                  fontWeight: 800,
                  fontVariantNumeric: 'tabular-nums',
                  cursor: 'pointer',
                }}
              >
                {String(hour12).padStart(2, '0')}
              </button>
              <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-muted)' }}>:</span>
              <button
                type="button"
                onClick={() => setMode('minute')}
                style={{
                  padding: '3px 7px',
                  borderRadius: 8,
                  border: 'none',
                  background: mode === 'minute' ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  color: mode === 'minute' ? 'var(--accent)' : 'var(--text-main)',
                  fontSize: 18,
                  fontWeight: 800,
                  fontVariantNumeric: 'tabular-nums',
                  cursor: 'pointer',
                }}
              >
                {String(minute).padStart(2, '0')}
              </button>
            </div>

            <div
              style={{
                display: 'inline-flex',
                padding: 2,
                borderRadius: 9,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-soft)',
              }}
            >
              {(['AM', 'PM'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => commit(hour12, minute, p)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 7,
                    border: 'none',
                    background: period === p ? 'var(--accent)' : 'transparent',
                    color: period === p ? '#18181b' : 'var(--text-muted)',
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Clockwise Analog Dial */}
          <div
            ref={dialRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              draggingRef.current = true;
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              if (!draggingRef.current) return;
              draggingRef.current = false;
              if (mode === 'hour') {
                setMode('minute');
              }
            }}
            style={{
              position: 'relative',
              width: DIAL_SIZE,
              height: DIAL_SIZE,
              margin: '0 auto',
              borderRadius: '50%',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-soft)',
              cursor: 'pointer',
              touchAction: 'none',
            }}
          >
            <svg
              width={DIAL_SIZE}
              height={DIAL_SIZE}
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
            >
              <line
                x1={CENTER}
                y1={CENTER}
                x2={tipX}
                y2={tipY}
                stroke="var(--accent)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx={CENTER} cy={CENTER} r="4" fill="var(--accent)" />
              <circle cx={tipX} cy={tipY} r="15" fill="var(--accent)" opacity="0.92" />
            </svg>

            {labels.map((num, idx) => {
              const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
              const x = CENTER + NUMBER_RADIUS * Math.cos(angleRad);
              const y = CENTER + NUMBER_RADIUS * Math.sin(angleRad);
              const isSelected =
                mode === 'hour' ? hour12 === num : minute === num;
              return (
                <div
                  key={num}
                  style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    transform: 'translate(-50%, -50%)',
                    width: 26,
                    height: 26,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: isSelected ? 800 : 600,
                    color: isSelected ? '#18181b' : 'var(--text-main)',
                    pointerEvents: 'none',
                  }}
                >
                  {mode === 'minute' ? String(num).padStart(2, '0') : num}
                </div>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const h = now.getHours();
                commit(h % 12 === 0 ? 12 : h % 12, now.getMinutes(), h >= 12 ? 'PM' : 'AM');
              }}
              style={{
                padding: '4px 8px',
                borderRadius: 8,
                border: '1px solid var(--border-soft)',
                background: 'transparent',
                color: 'var(--text-muted)',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Now
            </button>

            <div style={{ display: 'flex', gap: 5 }}>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                style={{
                  padding: '4px 9px',
                  borderRadius: 8,
                  border: '1px solid var(--border-soft)',
                  background: 'transparent',
                  color: 'var(--text-muted)',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  padding: '4px 12px',
                  borderRadius: 8,
                  border: 'none',
                  background: 'var(--text-main)',
                  color: 'var(--bg-card)',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
