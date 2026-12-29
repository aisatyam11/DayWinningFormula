import React, { useEffect, useRef, useState } from 'react';
import type { NotchStatus } from '../types';

interface NotchViewProps {
  fallbackStatus?: NotchStatus;
  onWebClick?: () => void;
}

export const NotchView: React.FC<NotchViewProps> = ({ fallbackStatus, onWebClick }) => {
  const [status, setStatus] = useState<NotchStatus>(
    fallbackStatus ?? {
      doneCount: 0,
      totalCount: 0,
      timerSeconds: null,
      timerRunning: false,
    },
  );
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: false });

  useEffect(() => {
    if (fallbackStatus) {
      setStatus(fallbackStatus);
    }
  }, [fallbackStatus]);

  useEffect(() => {
    if (!window.electronAPI) return;
    return window.electronAPI.onNotchStatus((next) => setStatus(next));
  }, []);

  const handleOpenClick = () => {
    if (window.electronAPI) {
      void window.electronAPI.toggleMainWindow();
    } else if (onWebClick) {
      onWebClick();
    }
  };

  const allDone = status.totalCount > 0 && status.doneCount === status.totalCount;
  const ringColor = allDone ? '#10b981' : status.timerRunning ? '#ef4444' : '#f59e0b';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'transparent',
        userSelect: 'none',
      }}
    >
      <button
        type="button"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragState.current = {
            active: true,
            startX: e.screenX,
            startY: e.screenY,
            lastX: e.screenX,
            lastY: e.screenY,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          if (!dragState.current.active) return;
          const dx = e.screenX - dragState.current.lastX;
          const dy = e.screenY - dragState.current.lastY;
          const totalDist =
            Math.abs(e.screenX - dragState.current.startX) +
            Math.abs(e.screenY - dragState.current.startY);
          if (totalDist > 5) {
            dragState.current.moved = true;
            if (window.electronAPI && (dx !== 0 || dy !== 0)) {
              window.electronAPI.moveNotchBy(dx, dy);
            }
          }
          dragState.current.lastX = e.screenX;
          dragState.current.lastY = e.screenY;
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          const wasMoved = dragState.current.moved;
          dragState.current.active = false;
          if (!wasMoved) {
            handleOpenClick();
          }
        }}
        title="Click to open DayWinningFormula (Ctrl+Shift+Space) • Drag anywhere to move"
        style={{
          position: 'relative',
          width: 48,
          height: 48,
          borderRadius: 999,
          border: '1.5px solid rgba(255, 255, 255, 0.16)',
          background: 'linear-gradient(145deg, #1e1e24, #111115)',
          boxShadow: '0 10px 26px rgba(0,0,0,0.42), 0 0 0 1px rgba(0,0,0,0.35)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'grab',
          padding: 0,
          overflow: 'hidden',
        }}
      >
        {status.customLogoDataUrl ? (
          <img
            src={status.customLogoDataUrl}
            alt="App Logo"
            draggable={false}
            style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
          />
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M4.5 6.5L8.2 17.5L12 9.5L15.8 17.5L19.5 6.5"
              stroke={ringColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="4.2" r="1.4" fill={ringColor} />
          </svg>
        )}

        {(status.totalCount > 0 || status.timerRunning) && (
          <span
            style={{
              position: 'absolute',
              top: 3,
              right: 3,
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: ringColor,
              border: '1.5px solid #141418',
            }}
          />
        )}
      </button>
    </div>
  );
};
