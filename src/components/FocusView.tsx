import React from 'react';
import { Flame, Pause, Play, RotateCcw, Zap } from 'lucide-react';
import valleyBg from '../assets/valley-bg.jpg';

export type FocusPreset = 25 | 50 | 90 | 120;

interface FocusViewProps {
  presetMinutes: FocusPreset;
  timerSeconds: number;
  timerRunning: boolean;
  isBreak: boolean;
  sparks: number;
  totalFocusMinutes: number;
  streak: number;
  activeTaskTitle?: string;
  onSelectPreset: (mins: FocusPreset) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onToggleBreak: () => void;
}

export const FocusView: React.FC<FocusViewProps> = ({
  presetMinutes,
  timerSeconds,
  timerRunning,
  isBreak,
  sparks,
  totalFocusMinutes,
  streak,
  activeTaskTitle,
  onSelectPreset,
  onToggleRun,
  onReset,
  onToggleBreak,
}) => {
  const breakMinutes = presetMinutes === 25 ? 5 : presetMinutes === 50 ? 10 : presetMinutes === 90 ? 15 : 20;
  const totalSeconds = (isBreak ? breakMinutes : presetMinutes) * 60;
  const progress = Math.max(0, Math.min(1, timerSeconds / totalSeconds));

  const size = 186;
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        borderRadius: 18,
        overflow: 'hidden',
        backgroundImage: `url(${valleyBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 16px 18px',
      }}
    >
      {/* Subtle top-to-bottom readability scrim */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.08) 55%, rgba(20,30,20,0.22) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Stats & Presets */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 10px',
              borderRadius: 12,
              background: 'rgba(255, 253, 248, 0.92)',
              border: '1px solid rgba(24,24,27,0.12)',
              color: '#18181b',
              fontSize: 12,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
          >
            <Flame size={13} color="#f59e0b" /> {streak}d
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 10px',
              borderRadius: 12,
              background: 'rgba(255, 253, 248, 0.92)',
              border: '1px solid rgba(24,24,27,0.12)',
              color: '#18181b',
              fontSize: 12,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
          >
            <Zap size={13} color="#eab308" /> {sparks} Sparks
          </div>

          {totalFocusMinutes > 0 && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '5px 9px',
                borderRadius: 12,
                background: 'rgba(255, 253, 248, 0.92)',
                border: '1px solid rgba(24,24,27,0.12)',
                color: '#2f6b24',
                fontSize: 12,
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              }}
            >
              {totalFocusMinutes}m done
            </div>
          )}
        </div>

        {/* Duration Presets */}
        <div
          style={{
            display: 'inline-flex',
            gap: 3,
            padding: 3,
            borderRadius: 12,
            background: 'rgba(255, 253, 248, 0.92)',
            border: '1px solid rgba(24,24,27,0.12)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          }}
        >
          {([25, 50, 90, 120] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onSelectPreset(m)}
              style={{
                padding: '3px 8px',
                borderRadius: 9,
                border: 'none',
                background: presetMinutes === m ? '#2f6b24' : 'transparent',
                color: presetMinutes === m ? '#fff' : '#3f3f46',
                fontSize: 11.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {m}m
            </button>
          ))}
        </div>
      </div>

      {/* Center Circular Timer */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
        }}
      >
        {activeTaskTitle && (
          <div
            className="font-hand"
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              background: 'rgba(255, 253, 248, 0.92)',
              color: '#18181b',
              fontSize: 12,
              fontWeight: 700,
              maxWidth: 320,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
          >
            Focusing on: {activeTaskTitle}
          </div>
        )}

        <div
          style={{
            position: 'relative',
            width: size,
            height: size,
            borderRadius: '50%',
            background: 'rgba(255, 253, 248, 0.93)',
            boxShadow: '0 16px 36px rgba(0,0,0,0.18)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width={size}
            height={size}
            style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(47, 107, 36, 0.16)"
              strokeWidth={stroke}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={isBreak ? '#0ea5e9' : '#3a7d2c'}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 400ms linear' }}
            />
          </svg>

          <div
            style={{
              fontSize: 40,
              fontWeight: 800,
              color: '#1f2937',
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '-0.02em',
              lineHeight: 1,
            }}
          >
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>

          <button
            type="button"
            onClick={onToggleBreak}
            title="Switch between Focus and Break"
            style={{
              marginTop: 6,
              border: 'none',
              background: 'transparent',
              color: isBreak ? '#0284c7' : '#3a7d2c',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            — {timerRunning ? (isBreak ? 'On Break' : 'Focusing') : 'Paused'} —
          </button>

          <div style={{ fontSize: 10.5, color: '#6b7280', marginTop: 2 }}>
            {presetMinutes} min focus, {breakMinutes} min break
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <button
          type="button"
          onClick={onToggleRun}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            minWidth: 164,
            height: 44,
            padding: '0 22px',
            borderRadius: 999,
            border: '2px solid rgba(255,255,255,0.45)',
            background: timerRunning ? '#b45309' : '#3a7d2c',
            color: '#fff',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
          }}
        >
          {timerRunning ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
          {timerRunning ? 'Pause' : timerSeconds < totalSeconds ? 'Resume' : 'Start Focus'}
        </button>

        <button
          type="button"
          onClick={onReset}
          title="Reset Timer"
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: '1.5px solid rgba(24,24,27,0.15)',
            background: 'rgba(255, 253, 248, 0.94)',
            color: '#18181b',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(0,0,0,0.16)',
          }}
        >
          <RotateCcw size={17} />
        </button>
      </div>
    </div>
  );
};
