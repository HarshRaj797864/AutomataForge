'use client';

import RegexInput from '../components/RegexInput';
import AutomataCanvas from '../components/AutomataCanvas';
import ConversionPanel from '../components/ConversionPanel';
import StepControls from '../components/StepControls';
import StringSimulator from '../components/StringSimulator';
import TransitionTable from '../components/TransitionTable';
import KeyboardShortcuts from '../components/KeyboardShortcuts';
import ExportMenu from '../components/ExportMenu';
import HelpModal from '../components/HelpModal';
import { useEffect, useState } from 'react';
import { useAutomataStore } from '../store/automataStore';

export default function HomePage() {
  const { setRegex, setViewMode, compile } = useAutomataStore();
  const [activeTab, setActiveTab] = useState<'visual' | 'table'>('visual');

  // Handle URL parameters on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const regexParam = params.get('regex');
    const viewParam = params.get('view');

    if (regexParam) {
      setRegex(regexParam);
      // Wait a tick for state to update, then compile
      setTimeout(() => compile(), 10);
    }
    
    if (viewParam && ['nfa', 'dfa', 'minDfa'].includes(viewParam)) {
      setTimeout(() => setViewMode(viewParam as any), 20);
    }
  }, [setRegex, setViewMode, compile]);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <KeyboardShortcuts />
      {/* ─── Header ─────────────────────────────────────────── */}
      <header
        style={{
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'rgba(10, 11, 16, 0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Logo icon */}
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              fontWeight: 800,
              color: 'white',
              boxShadow: '0 0 16px var(--accent-glow)',
            }}
          >
            A
          </div>
          <div>
            <h1
              style={{
                fontSize: '18px',
                fontWeight: 700,
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
              }}
            >
              <span className="text-gradient">AutomataForge</span>
            </h1>
            <p
              style={{
                fontSize: '11px',
                color: 'var(--text-muted)',
                letterSpacing: '0.03em',
              }}
            >
              Regex → ε-NFA → DFA → Minimal DFA
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HelpModal />
          <ExportMenu />
          <span className="badge badge-accent" style={{ marginLeft: '8px' }}>v0.1</span>
        </div>
      </header>

      {/* ─── Glow line separator ────────────────────────────── */}
      <div className="glow-line" />

      {/* ─── Regex Input Bar ────────────────────────────────── */}
      <div
        style={{
          padding: '16px 0',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <RegexInput />
      </div>

      {/* ─── Main Content ───────────────────────────────────── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        {/* ─── Left Area (Canvas / Table Workspace) ───────────── */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            background: 'var(--bg-primary)',
          }}
        >
          {/* Workspace Tabs */}
          <div style={{ display: 'flex', padding: '8px 16px', borderBottom: '1px solid var(--border-subtle)', gap: '12px', background: 'var(--bg-secondary)' }}>
            <button
              onClick={() => setActiveTab('visual')}
              className={`tab ${activeTab === 'visual' ? 'tab-active' : ''}`}
            >
              Visual Automata
            </button>
            <button
              onClick={() => setActiveTab('table')}
              className={`tab ${activeTab === 'table' ? 'tab-active' : ''}`}
            >
              Transition Table
            </button>
          </div>

          <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex' }}>
            {activeTab === 'visual' ? (
              <>
                <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 10 }}>
                  <ConversionPanel />
                </div>
                <div style={{ flex: 1 }}>
                  <AutomataCanvas />
                </div>
                <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 10 }}>
                  <StepControls />
                </div>
              </>
            ) : (
              <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
                <TransitionTable />
              </div>
            )}
          </div>
        </div>

        {/* ─── Right Sidebar (String Simulator Sandbox) ─────── */}
        <aside
          style={{
            width: '380px',
            borderLeft: '1px solid var(--border-subtle)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            background: 'var(--bg-secondary)',
            flexShrink: 0,
          }}
        >
          <div style={{ marginBottom: '24px' }}>
            <h2
              style={{
                fontSize: '15px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="4 17 10 11 4 5"></polyline>
                <line x1="12" y1="19" x2="20" y2="19"></line>
              </svg>
              Simulation Sandbox
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px', lineHeight: 1.5 }}>
              Type strings below to verify if they are accepted or rejected by the compiled Regular Language.
            </p>
          </div>
          <StringSimulator />
        </aside>
      </div>

      {/* ─── Footer ─────────────────────────────────────────── */}
      <footer
        style={{
          padding: '8px 20px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11px',
          color: 'var(--text-muted)',
          background: 'rgba(10, 11, 16, 0.6)',
        }}
      >
        <span>AutomataForge v0.1.0</span>
        <span>Built with Next.js • React Flow • Zustand</span>
      </footer>
    </div>
  );
}
