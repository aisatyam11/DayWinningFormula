import React, { useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import {
  ArrowRight,
  Check,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Github,
  Monitor,
  PenTool,
  Terminal,
  Timer,
  Users,
  X,
  Zap,
} from 'lucide-react';
import cloudSky from '../assets/cloud-sky.svg';
import { MacBookDemo } from './MacBookDemo';

interface WebLandingShellProps {
  isDark: boolean;
  notch: React.ReactNode;
  children: React.ReactNode;
}

interface TeamLeadSubmission {
  name: string;
  teamName: string;
  teamSize: string;
  email: string;
  useCase: string;
  submittedAt: string;
}

const LEADS_STORAGE_KEY = 'daywinningformula-team-leads-v1';
const GITHUB_URL = 'https://github.com/aisatyam11/DayWinningFormula';
const RELEASES_URL =
  'https://github.com/aisatyam11/DayWinningFormula/releases/latest';

export const WebLandingShell: React.FC<WebLandingShellProps> = ({ isDark, notch, children }) => {
  const liveAppRef = useRef<HTMLElement | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showCliModal, setShowCliModal] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [teamSize, setTeamSize] = useState('2-10');
  const [email, setEmail] = useState('');
  const [useCase, setUseCase] = useState('Daily Focus & Tasks');
  const [formError, setFormError] = useState('');
  const [submittedLead, setSubmittedLead] = useState<TeamLeadSubmission | null>(() => {
    try {
      const raw = localStorage.getItem(LEADS_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as TeamLeadSubmission[];
      return parsed.length > 0 ? parsed[parsed.length - 1] : null;
    } catch {
      return null;
    }
  });

  const copyCommand = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(id);
      track('cli_command_copied', { command: id });
      window.setTimeout(() => setCopiedCmd(null), 1800);
    } catch {
      setCopiedCmd(null);
    }
  };

  const handleSubmitTeamForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Please enter your name and a valid email address.');
      return;
    }
    setFormError('');
    const entry: TeamLeadSubmission = {
      name: trimmedName,
      teamName: teamName.trim() || 'Solo / Independent',
      teamSize,
      email: trimmedEmail,
      useCase,
      submittedAt: new Date().toISOString(),
    };
    try {
      const raw = localStorage.getItem(LEADS_STORAGE_KEY);
      const list = raw ? (JSON.parse(raw) as TeamLeadSubmission[]) : [];
      list.push(entry);
      localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
    track('download_team_form_submitted', { teamSize, useCase });
    setSubmittedLead(entry);
  };

  return (
    <div className={`cloud-stage ${isDark ? 'cloud-stage-dark theme-dark' : ''}`}>
      {!isDark && (
        <div
          className="cloud-sky-backdrop"
          style={{ backgroundImage: `url(${cloudSky})` }}
          aria-hidden="true"
        />
      )}

      <div className="cloud-container">
        {/* Compact Cap.so-style Pill Navbar */}
        <nav className="cloud-nav">
          <div className="cloud-brand-pill">
            <Cloud size={15} />
            <span style={{ fontWeight: 700, fontSize: 14 }}>
              DayWinningFormula
            </span>
          </div>

          <div className="cloud-nav-actions">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="cloud-pill-btn"
              onClick={() => track('github_link_clicked')}
            >
              <Github size={14} />
              <span>GitHub</span>
            </a>

            <button
              type="button"
              className="cloud-pill-btn"
              onClick={() => setShowCliModal(true)}
            >
              <Terminal size={14} />
              <span>CLI / MCP</span>
            </button>

            <button
              type="button"
              className="cloud-pill-btn cloud-pill-primary"
              onClick={() => setShowDownloadModal(true)}
            >
              <Download size={14} />
              <span>Download</span>
            </button>
          </div>
        </nav>

        {/* Cap.so-style Editorial Hero */}
        <header className="cloud-hero">
          <div className="cloud-mode-strip">
            <span className="cloud-mode-chip is-active">
              <Zap size={12} />
              <span>Instant Mode</span>
            </span>
            <span className="cloud-mode-chip">
              <Timer size={12} />
              <span>Focus Valley</span>
            </span>
            <span className="cloud-mode-chip">
              <PenTool size={12} />
              <span>Notes &amp; MCP</span>
            </span>
          </div>

          <h1 className="cloud-hero-title">
            The local-first daily formula{' '}
            <span className="cloud-hero-italic">for quick wins.</span>
          </h1>
          <p className="cloud-hero-sub">
            Capture tasks, run Focus Valley timers, and sketch in Excalidraw—all from a floating
            dot on your screen. 100% local-first, and free to start.
          </p>

          <div className="cloud-hero-ctas">
            <button
              type="button"
              className="cloud-pill-btn cloud-pill-cta-main"
              onClick={() => setShowDownloadModal(true)}
            >
              <Monitor size={15} />
              <span>Download free for Windows</span>
            </button>

            <button
              type="button"
              className="cloud-pill-btn"
              onClick={() =>
                liveAppRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
            >
              <span>See how it works</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="cloud-available-row">
            <span>Also available on Web, CLI &amp; MCP</span>
          </div>

          {/* Interactive Floating Notch */}
          <div className="cloud-notch-slot">{notch}</div>
        </header>

        {/* Cap.so-style MacBook Interactive Guided Demo */}
        <MacBookDemo
          onJumpToLiveApp={() =>
            liveAppRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
        />

        {/* Levitating Live App Stage */}
        <section
          ref={liveAppRef}
          className="cloud-app-frame"
          aria-label="Interactive DayWinningFormula App"
        >
          {children}
        </section>

        {/* Simple 3-Card Feature Strip */}
        <section className="cloud-features" aria-label="Core Features">
          <div className="cloud-feature-card">
            <div className="cloud-feature-icon">
              <Flame size={16} />
            </div>
            <h2 className="font-hand">Floating Dot & Hotkey</h2>
            <p>
              Press <code>Ctrl+Shift+Space</code> or click the floating dot to capture tasks in
              milliseconds—zero browser tab hunting.
            </p>
          </div>

          <div className="cloud-feature-card">
            <div className="cloud-feature-icon">
              <Timer size={16} />
            </div>
            <h2 className="font-hand">Focus Valley & Schedule</h2>
            <p>
              25m / 50m / 90m focus sessions with streak sparks, plus a clean daily clock-picker
              schedule and yesterday rollover.
            </p>
          </div>

          <div className="cloud-feature-card">
            <div className="cloud-feature-icon">
              <PenTool size={16} />
            </div>
            <h2 className="font-hand">Notes, Excalidraw & MCP</h2>
            <p>
              Paper, Lined, Sticky & Dark Ink notes, embedded Excalidraw, Ikigai compass, and an
              MCP server for AI workflows.
            </p>
          </div>
        </section>

        <footer className="cloud-footer">
          <span>Built with ❤️ for builders — 100% local-first in your browser & desktop.</span>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button
              type="button"
              className="cloud-link-btn"
              onClick={() => setShowDownloadModal(true)}
            >
              Team Download
            </button>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="cloud-link-btn">
              Star on GitHub
            </a>
          </div>
        </footer>
      </div>

      {/* Team Info & Download Modal */}
      {showDownloadModal && (
        <div className="cloud-modal-backdrop" onClick={() => setShowDownloadModal(false)}>
          <div className="cloud-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="cloud-modal-close"
              onClick={() => setShowDownloadModal(false)}
              aria-label="Close download modal"
            >
              <X size={16} />
            </button>

            <div className="cloud-hero-badge" style={{ marginBottom: 10 }}>
              <Users size={13} />
              <span>Team & Desktop Access</span>
            </div>

            <h2 className="font-hand" style={{ margin: '0 0 6px', fontSize: 22 }}>
              Get DayWinningFormula for Your Team
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--text-muted)' }}>
              Tell us a little about your team so we can prioritize features, then grab the Windows
              installer or run it via CLI / MCP.
            </p>

            {submittedLead ? (
              <div className="cloud-success-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                  <Check size={16} style={{ color: 'var(--success)' }} />
                  <span>You’re all set, {submittedLead.name}!</span>
                </div>
                <p style={{ margin: '6px 0 14px', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Saved for <strong>{submittedLead.teamName}</strong> ({submittedLead.teamSize}).
                  Download the desktop build or launch instantly with one command:
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  <a
                    href={RELEASES_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="cloud-pill-btn cloud-pill-primary"
                    onClick={() => track('desktop_download_clicked')}
                  >
                    <Download size={14} />
                    <span>Download Windows (.exe)</span>
                    <ExternalLink size={12} />
                  </a>

                  <button
                    type="button"
                    className="cloud-pill-btn"
                    onClick={() => copyCommand('npx-modal', 'npx daywinningformula')}
                  >
                    {copiedCmd === 'npx-modal' ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedCmd === 'npx-modal' ? 'Copied!' : 'Copy npx daywinningformula'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="cloud-link-btn"
                  style={{ fontSize: 12 }}
                  onClick={() => setSubmittedLead(null)}
                >
                  Update team details
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitTeamForm} className="cloud-form">
                <div className="cloud-form-row">
                  <label>
                    <span>Your Name *</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Satyam"
                      required
                    />
                  </label>
                  <label>
                    <span>Work Email *</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@team.com"
                      required
                    />
                  </label>
                </div>

                <div className="cloud-form-row">
                  <label>
                    <span>Team / Company</span>
                    <input
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="Acme Builders"
                    />
                  </label>
                  <label>
                    <span>Team Size</span>
                    <select value={teamSize} onChange={(e) => setTeamSize(e.target.value)}>
                      <option value="Just me">Just me</option>
                      <option value="2-10">2–10 people</option>
                      <option value="11-50">11–50 people</option>
                      <option value="50+">50+ people</option>
                    </select>
                  </label>
                </div>

                <label>
                  <span>Primary Use Case</span>
                  <select value={useCase} onChange={(e) => setUseCase(e.target.value)}>
                    <option value="Daily Focus & Tasks">Daily Focus & Tasks</option>
                    <option value="Notes & Sketching">Notes & Sketching (Excalidraw)</option>
                    <option value="AI Agent / MCP Workflow">AI Agent / MCP Workflow</option>
                  </select>
                </label>

                {formError && <div className="cloud-form-error">{formError}</div>}

                <button type="submit" className="cloud-pill-btn cloud-pill-primary" style={{ justifyContent: 'center', padding: '10px 16px' }}>
                  <Download size={14} />
                  <span>Unlock Download & CLI</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* CLI & MCP Quick-Start Modal */}
      {showCliModal && (
        <div className="cloud-modal-backdrop" onClick={() => setShowCliModal(false)}>
          <div className="cloud-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="cloud-modal-close"
              onClick={() => setShowCliModal(false)}
              aria-label="Close CLI modal"
            >
              <X size={16} />
            </button>

            <div className="cloud-hero-badge" style={{ marginBottom: 10 }}>
              <Terminal size={13} />
              <span>Zero-Intervention CLI & MCP</span>
            </div>

            <h2 className="font-hand" style={{ margin: '0 0 8px', fontSize: 21 }}>
              Run Locally or Connect to AI Agents
            </h2>
            <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--text-muted)' }}>
              Anyone can launch the app or attach it as an MCP server without cloning or manual
              setup.
            </p>

            <div className="cloud-code-block">
              <div className="cloud-code-label">1. Launch Local Web App</div>
              <div className="cloud-code-row">
                <code>npx daywinningformula</code>
                <button
                  type="button"
                  className="cloud-pill-btn"
                  onClick={() => copyCommand('cli-start', 'npx daywinningformula')}
                >
                  {copiedCmd === 'cli-start' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedCmd === 'cli-start' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="cloud-code-block">
              <div className="cloud-code-label">2. Start MCP Server (stdio)</div>
              <div className="cloud-code-row">
                <code>npx daywinningformula --mcp</code>
                <button
                  type="button"
                  className="cloud-pill-btn"
                  onClick={() => copyCommand('mcp-start', 'npx daywinningformula --mcp')}
                >
                  {copiedCmd === 'mcp-start' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedCmd === 'mcp-start' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
