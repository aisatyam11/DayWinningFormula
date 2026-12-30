import React, { useState } from 'react';
import {
  ArrowDown,
  Check,
  Flame,
  PenTool,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import valleyBg from '../assets/valley-bg.jpg';

interface DemoStep {
  id: number;
  mode: 'Instant Mode' | 'Focus Valley' | 'Notes & MCP';
  badge: string;
  title: string;
  hint: string;
  ctaLabel: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    id: 1,
    mode: 'Instant Mode',
    badge: '1 / 5 · Instant Mode',
    title: 'Click the Floating Dot (or press Ctrl+Shift+Space)',
    hint: 'DayWinningFormula pops open over any app in under 100ms—no browser tab needed.',
    ctaLabel: 'Open Floating Popover',
  },
  {
    id: 2,
    mode: 'Instant Mode',
    badge: '2 / 5 · Needle-Mover',
    title: 'Type your #1 Needle-Mover task',
    hint: 'Auto-saves locally on every keystroke. Tag priorities like Must Win or AI-Delegate.',
    ctaLabel: 'Add "Ship v1.0 Launch"',
  },
  {
    id: 3,
    mode: 'Focus Valley',
    badge: '3 / 5 · Focus Valley',
    title: 'Start a 50-minute Focus Valley session',
    hint: 'Illustrated valley backdrop with 25m / 50m / 90m presets, streaks, and sparks.',
    ctaLabel: 'Start 50m Timer',
  },
  {
    id: 4,
    mode: 'Notes & MCP',
    badge: '4 / 5 · Sketch & Notes',
    title: 'Switch to Paper Notes or Excalidraw',
    hint: 'Jot quick ideas, sketch flows in Excalidraw, or align your Ikigai compass.',
    ctaLabel: 'Open Sketchpad',
  },
  {
    id: 5,
    mode: 'Notes & MCP',
    badge: '5 / 5 · CLI & MCP Ready',
    title: 'Everything is saved locally—and AI-accessible',
    hint: 'Your data stays in local JSON/storage, and AI agents can read/add tasks via MCP.',
    ctaLabel: 'Try Live App Below',
  },
];

interface MacBookDemoProps {
  onJumpToLiveApp: () => void;
}

export const MacBookDemo: React.FC<MacBookDemoProps> = ({ onJumpToLiveApp }) => {
  const [started, setStarted] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [skipped, setSkipped] = useState(false);

  const currentStep = DEMO_STEPS[stepIndex];
  const progressPct = ((stepIndex + 1) / DEMO_STEPS.length) * 100;

  const handleNext = () => {
    if (stepIndex < DEMO_STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      onJumpToLiveApp();
    }
  };

  const handleRestart = () => {
    setSkipped(false);
    setStarted(true);
    setStepIndex(0);
  };

  if (skipped) {
    return (
      <div className="mac-skipped-banner">
        <span>Interactive MacBook demo hidden.</span>
        <button type="button" className="cloud-pill-btn" onClick={handleRestart}>
          <RotateCcw size={13} />
          <span>Restart demo</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mac-demo-wrap">
      <div className="mac-bezel">
        <div className="mac-camera" aria-hidden="true" />
        <div
          className="mac-screen"
          style={{ backgroundImage: `url(${valleyBg})` }}
        >
          <div className={`mac-screen-scrim ${!started ? 'is-blurred' : ''}`} />

          {/* Simulated Desktop App Preview (visible behind Start overlay & during demo) */}
          <div className={`mac-popover ${!started ? 'is-dimmed' : ''}`}>
            <div className="mac-popover-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={13} style={{ color: '#f59e0b' }} />
                <strong className="font-hand" style={{ fontSize: 13 }}>
                  DayWinningFormula
                </strong>
              </div>
              <span className="mac-mode-pill">{currentStep.mode}</span>
            </div>

            <div className="mac-popover-body">
              {stepIndex === 0 && (
                <div className="mac-preview-row">
                  <Flame size={14} style={{ color: '#f59e0b' }} />
                  <span>Floating dot ready on your desktop</span>
                </div>
              )}
              {stepIndex === 1 && (
                <div className="mac-preview-row">
                  <Check size={14} style={{ color: '#10b981' }} />
                  <span>
                    <strong>Needle-Mover:</strong> Ship v1.0 Launch (9:30 AM)
                  </span>
                </div>
              )}
              {stepIndex === 2 && (
                <div className="mac-preview-row">
                  <Timer size={14} style={{ color: '#f59e0b' }} />
                  <span>
                    <strong>Focus Valley:</strong> 49:58 remaining · +1 Spark
                  </span>
                </div>
              )}
              {stepIndex >= 3 && (
                <div className="mac-preview-row">
                  <PenTool size={14} style={{ color: '#3b82f6' }} />
                  <span>
                    <strong>Notes & MCP:</strong> Excalidraw + local JSON synced
                  </span>
                </div>
              )}
            </div>
          </div>

          {!started ? (
            /* Exact Cap.so Start Interactive Demo Overlay */
            <div className="mac-start-overlay">
              <button
                type="button"
                className="mac-start-pill"
                onClick={() => setStarted(true)}
              >
                <Sparkles size={15} />
                <span>Start interactive demo</span>
              </button>

              <button
                type="button"
                className="mac-learn-pill"
                onClick={onJumpToLiveApp}
              >
                <span>Learn more</span>
                <ArrowDown size={13} />
              </button>
            </div>
          ) : (
            <>
              <div className="mac-callout">
                <div className="mac-callout-badge">{currentStep.badge}</div>
                <div className="mac-callout-title">{currentStep.title}</div>
                <div className="mac-callout-hint">{currentStep.hint}</div>

                <button
                  type="button"
                  className="mac-callout-cta"
                  onClick={handleNext}
                >
                  <span className="mac-pulse-dot" aria-hidden="true" />
                  <span>{currentStep.ctaLabel}</span>
                </button>
              </div>

              <button
                type="button"
                className="mac-restart-btn"
                onClick={handleRestart}
              >
                <RotateCcw size={12} />
                <span>Restart demo</span>
              </button>
            </>
          )}

          {/* Windows 11-style Taskbar at bottom of MacBook screen */}
          <div className="mac-taskbar" aria-hidden="true">
            <div className="mac-taskbar-icons">
              <span className="mac-win-dot" />
              <span className="mac-app-dot is-active" title="DayWinningFormula" />
            </div>
            <span className="mac-taskbar-clock">9:41 AM</span>
          </div>
        </div>
      </div>
      <div className="mac-base" aria-hidden="true">
        <div className="mac-notch" />
      </div>

      {/* Step Progress Pill Bar */}
      {started && (
        <div className="mac-controls-bar">
          <div className="mac-mode-tabs">
            {(['Instant Mode', 'Focus Valley', 'Notes & MCP'] as const).map((m) => {
              const targetIdx = DEMO_STEPS.findIndex((s) => s.mode === m);
              const active = currentStep.mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  className={`mac-tab-pill ${active ? 'is-active' : ''}`}
                  onClick={() => setStepIndex(targetIdx)}
                >
                  {m}
                </button>
              );
            })}
          </div>

          <div className="mac-progress-wrap">
            <div className="mac-progress-track">
              <div className="mac-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <span className="mac-progress-count">
              {stepIndex + 1} / {DEMO_STEPS.length}
            </span>
            <button
              type="button"
              className="cloud-link-btn"
              style={{ fontSize: 11.5 }}
              onClick={() => setSkipped(true)}
            >
              Skip demo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
