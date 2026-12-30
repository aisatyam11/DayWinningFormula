import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Excalidraw } from '@excalidraw/excalidraw';
import { Compass, Eraser, FileText, Mic, MicOff, PenTool, Plus, Trash2 } from 'lucide-react';
import { useVoiceCapture } from '../lib/voice';
import type { IkigaiCompass, NotePage, NoteStyle, SketchData } from '../types';

class DrawErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const FallbackCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#fffdf7' }}>
      <canvas
        ref={canvasRef}
        width={820}
        height={460}
        onPointerDown={(e) => {
          const ctx = e.currentTarget.getContext('2d');
          if (!ctx) return;
          drawingRef.current = true;
          const p = getPos(e);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.strokeStyle = '#18181b';
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
        }}
        onPointerMove={(e) => {
          if (!drawingRef.current) return;
          const ctx = e.currentTarget.getContext('2d');
          if (!ctx) return;
          const p = getPos(e);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }}
        onPointerUp={() => {
          drawingRef.current = false;
        }}
        style={{ width: '100%', height: '100%', cursor: 'crosshair', touchAction: 'none' }}
      />
      <button
        type="button"
        onClick={() => {
          const c = canvasRef.current;
          const ctx = c?.getContext('2d');
          if (c && ctx) ctx.clearRect(0, 0, c.width, c.height);
        }}
        style={{
          position: 'absolute',
          top: 8,
          right: 8,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 9px',
          borderRadius: 8,
          border: '1px solid rgba(24,24,27,0.15)',
          background: '#fff',
          color: '#18181b',
          fontSize: 11.5,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <Eraser size={12} /> Clear
      </button>
    </div>
  );
};

interface NotesDrawViewProps {
  notes: NotePage[];
  sketch: SketchData;
  ikigai: IkigaiCompass;
  onUpdateNote: (id: string, patch: Partial<NotePage>) => void;
  onCreateNote: () => void;
  onDeleteNote: (id: string) => void;
  onSaveSketch: (elements: readonly unknown[]) => void;
  onUpdateIkigai: (patch: Partial<IkigaiCompass>) => void;
}

const STYLE_LABELS: Array<{ id: NoteStyle; label: string }> = [
  { id: 'paper', label: 'Paper' },
  { id: 'lined', label: 'Lined' },
  { id: 'sticky', label: 'Sticky' },
  { id: 'dark', label: 'Dark Ink' },
];

export const NotesDrawView: React.FC<NotesDrawViewProps> = ({
  notes,
  sketch,
  ikigai,
  onUpdateNote,
  onCreateNote,
  onDeleteNote,
  onSaveSketch,
  onUpdateIkigai,
}) => {
  const [mode, setMode] = useState<'notes' | 'draw' | 'ikigai'>('notes');
  const [activeNoteId, setActiveNoteId] = useState<string>(() => notes[0]?.id ?? '');
  const prevNoteCountRef = useRef(notes.length);
  const sketchSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (notes.length > prevNoteCountRef.current && notes[0]) {
      setActiveNoteId(notes[0].id);
    }
    prevNoteCountRef.current = notes.length;
  }, [notes]);

  const initialSketchData = useMemo(
    () => ({ elements: (sketch.elements ?? []) as never[] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const handleSketchChange = useCallback(
    (elements: readonly unknown[]) => {
      if (sketchSaveTimerRef.current) {
        window.clearTimeout(sketchSaveTimerRef.current);
      }
      sketchSaveTimerRef.current = window.setTimeout(() => {
        onSaveSketch(elements);
      }, 280);
    },
    [onSaveSketch],
  );

  const activeNote = notes.find((n) => n.id === activeNoteId) ?? notes[0];

  const handleVoiceNote = useCallback(
    (chunk: string) => {
      if (!activeNote) return;
      const next = activeNote.content ? `${activeNote.content} ${chunk}` : chunk;
      onUpdateNote(activeNote.id, { content: next });
    },
    [activeNote, onUpdateNote],
  );

  const voice = useVoiceCapture(handleVoiceNote);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: '100%' }}>
      {/* Top Mode Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <div
          style={{
            display: 'inline-flex',
            padding: 3,
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-soft)',
          }}
        >
          {(
            [
              { id: 'notes', label: 'Notepad', icon: FileText },
              { id: 'draw', label: 'Draw', icon: PenTool },
              { id: 'ikigai', label: 'Ikigai', icon: Compass },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '5px 10px',
                  borderRadius: 8,
                  border: 'none',
                  background: active ? 'var(--text-main)' : 'transparent',
                  color: active ? 'var(--bg-card)' : 'var(--text-main)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Icon size={13} /> {tab.label}
              </button>
            );
          })}
        </div>

        {mode === 'notes' && activeNote && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <button
              type="button"
              onClick={voice.toggle}
              title="Dictate note (Wispr style)"
              className={voice.listening ? 'mic-listening' : ''}
              style={{
                width: 26,
                height: 26,
                borderRadius: 999,
                border: 'none',
                background: voice.listening ? '#ef4444' : 'var(--accent-soft)',
                color: voice.listening ? '#fff' : '#f59e0b',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {voice.listening ? <MicOff size={12} /> : <Mic size={12} />}
            </button>
            {STYLE_LABELS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onUpdateNote(activeNote.id, { style: s.id })}
                style={{
                  padding: '3px 8px',
                  borderRadius: 999,
                  border:
                    activeNote.style === s.id
                      ? '1px solid var(--accent)'
                      : '1px solid var(--border-soft)',
                  background:
                    activeNote.style === s.id ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mode Content */}
      {mode === 'notes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minHeight: 0 }}>
          {/* Compact Page Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
            <button
              type="button"
              onClick={onCreateNote}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 9px',
                borderRadius: 8,
                border: '1px dashed var(--border-soft)',
                background: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <Plus size={12} /> Page
            </button>
            {notes.map((note) => {
              const selected = activeNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '4px 9px',
                    borderRadius: 8,
                    background: selected ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                    border: selected
                      ? '1px solid rgba(245,158,11,0.45)'
                      : '1px solid var(--border-soft)',
                    flexShrink: 0,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveNoteId(note.id)}
                    className="font-hand"
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--text-main)',
                      fontSize: 12,
                      fontWeight: selected ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {note.title || 'Untitled'}
                  </button>
                  {notes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {activeNote && (
            <div
              className={`note-${activeNote.style}`}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 15,
                padding: '12px 15px',
                minHeight: 0,
              }}
            >
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                placeholder="Page title..."
                className="font-hand"
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: 'inherit',
                  fontSize: 17,
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              />
              <textarea
                value={
                  voice.interimText
                    ? `${activeNote.content} ${voice.interimText}`.trim()
                    : activeNote.content
                }
                onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
                placeholder="Write or tap the mic to speak..."
                className="font-hand"
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  resize: 'none',
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: 'inherit',
                  fontSize: 14,
                  lineHeight: activeNote.style === 'lined' ? '32px' : '1.6',
                }}
              />
            </div>
          )}
        </div>
      )}

      {mode === 'draw' && (
        <div
          style={{
            flex: 1,
            minHeight: 300,
            borderRadius: 14,
            overflow: 'hidden',
            border: '1px solid var(--border-soft)',
            position: 'relative',
          }}
        >
          <DrawErrorBoundary fallback={<FallbackCanvas />}>
            <Excalidraw
              initialData={initialSketchData}
              onChange={(elements) => handleSketchChange(elements)}
            />
          </DrawErrorBoundary>
        </div>
      )}

      {mode === 'ikigai' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            alignContent: 'start',
          }}
        >
          {(
            [
              { key: 'love', label: 'What You Love', color: '#f43f5e' },
              { key: 'goodAt', label: 'What You Are Good At', color: '#f59e0b' },
              { key: 'worldNeeds', label: 'What The World Needs', color: '#10b981' },
              { key: 'paidFor', label: 'What You Can Be Paid For', color: '#3b82f6' },
            ] as const
          ).map((q) => (
            <div
              key={q.key}
              style={{
                padding: 12,
                borderRadius: 14,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-soft)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span style={{ fontSize: 11.5, fontWeight: 700, color: q.color }}>{q.label}</span>
              <textarea
                rows={3}
                value={ikigai[q.key]}
                onChange={(e) => {
                  const el = e.currentTarget;
                  el.style.height = 'auto';
                  el.style.height = `${Math.max(66, el.scrollHeight)}px`;
                  onUpdateIkigai({ [q.key]: e.target.value });
                }}
                className="font-hand"
                style={{
                  resize: 'none',
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: 'var(--text-main)',
                  fontSize: 13,
                  lineHeight: 1.45,
                  overflow: 'hidden',
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
