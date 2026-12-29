import React from 'react';
import { X } from 'lucide-react';
import type { AppSettings } from '../types';

interface SettingsModalProps {
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdate,
  onClose,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: 420,
          borderRadius: 18,
          background: 'var(--bg-card)',
          border: '1.5px solid var(--border-soft)',
          padding: 20,
          boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 className="font-hand" style={{ margin: 0, fontSize: 18 }}>
            DayWinningFormula Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13.5 }}>
          <span>Show Floating Screen Notch</span>
          <input
            type="checkbox"
            checked={settings.showNotch}
            onChange={(e) => onUpdate({ showNotch: e.target.checked })}
          />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13.5 }}>
          <span>Launch automatically when laptop starts</span>
          <input
            type="checkbox"
            checked={settings.openAtLogin}
            onChange={(e) => onUpdate({ openAtLogin: e.target.checked })}
          />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13.5 }}>
          <span>Theme</span>
          <select
            value={settings.theme}
            onChange={(e) => onUpdate({ theme: e.target.value as 'light' | 'dark' })}
            style={{
              borderRadius: 8,
              padding: '4px 8px',
              border: '1px solid var(--border-soft)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-main)',
            }}
          >
            <option value="light">Warm Paper (Light)</option>
            <option value="dark">Night Ink (Dark)</option>
          </select>
        </label>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 13.5,
          }}
        >
          <span>Custom Floating Logo</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <label
              style={{
                padding: '4px 10px',
                borderRadius: 8,
                border: '1px solid var(--border-soft)',
                background: 'var(--bg-subtle)',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Upload
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      onUpdate({ customLogoDataUrl: reader.result });
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            {settings.customLogoDataUrl && (
              <button
                type="button"
                onClick={() => onUpdate({ customLogoDataUrl: undefined })}
                style={{
                  padding: '4px 8px',
                  borderRadius: 8,
                  border: '1px solid var(--border-soft)',
                  background: 'transparent',
                  color: 'var(--text-muted)',
                  fontSize: 11.5,
                  cursor: 'pointer',
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div
          style={{
            marginTop: 4,
            padding: 12,
            borderRadius: 12,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-soft)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
            NOTION SYNC (OPTIONAL — COMING NEXT)
          </div>
          <input
            type="password"
            value={settings.notionToken ?? ''}
            onChange={(e) => onUpdate({ notionToken: e.target.value })}
            placeholder="Notion Integration Token (secret_...)"
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              border: '1px solid var(--border-soft)',
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
              fontSize: 12.5,
            }}
          />
          <input
            type="text"
            value={settings.notionDatabaseId ?? ''}
            onChange={(e) => onUpdate({ notionDatabaseId: e.target.value })}
            placeholder="Notion Database ID"
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              border: '1px solid var(--border-soft)',
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
              fontSize: 12.5,
            }}
          />
        </div>
      </div>
    </div>
  );
};
