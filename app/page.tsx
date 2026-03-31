'use client';

import RegexInput from '../components/RegexInput';
import AutomataCanvas from '../components/AutomataCanvas';
import ConversionPanel from '../components/ConversionPanel';
import StepControls from '../components/StepControls';
import StringSimulator from '../components/StringSimulator';
import PostfixDisplay from '../components/PostfixDisplay';
import TransitionTable from '../components/TransitionTable';
import KeyboardShortcuts from '../components/KeyboardShortcuts';
import ExportMenu from '../components/ExportMenu';
import HelpModal from '../components/HelpModal';
import { useEffect } from 'react';
import { useAutomataStore } from '../store/automataStore';

export default function HomePage() {
  const { setRegex, setViewMode, compile } = useAutomataStore();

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
        {/* ─── Left Area (Canvas + Bottom Panel) ───────────── */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
          }}
        >
          {/* Canvas (main area) */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              padding: '16px 0',
              minHeight: 0,
            }}
          >
            <AutomataCanvas />
          </div>

          {/* Bottom Panel */}
          <div
            style={{
              height: '300px',
              flexShrink: 0,
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              background: 'rgba(10, 11, 16, 0.5)',
            }}
          >
            {/* Transition Table */}
            <div
              style={{
                flex: 1,
                borderRight: '1px solid var(--border-subtle)',
                padding: '16px',
                overflowY: 'auto',
              }}
            >
              <h2
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: '10px',
                }}
              >
                Transition Table
              </h2>
              <TransitionTable />
            </div>

            {/* String Simulator */}
            <div
              style={{
                flex: 1,
                padding: '16px',
                overflowY: 'auto',
              }}
            >
              <h2
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: '10px',
                }}
              >
                String Simulator
              </h2>
              <StringSimulator />
            </div>
          </div>
        </div>

        {/* ─── Right Sidebar ──────────────────────────────── */}
        <aside
          style={{
            width: '320px',
            borderLeft: '1px solid var(--border-subtle)',
            padding: '16px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            overflowY: 'auto',
            background: 'rgba(10, 11, 16, 0.5)',
            flexShrink: 0,
          }}
        >
          {/* Section: Conversion */}
          <section>
            <h2
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '10px',
              }}
            >
              Conversion
            </h2>
            <ConversionPanel />
          </section>

          {/* Section: Parse Info */}
          <section>
            <h2
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '10px',
              }}
            >
              Parse Info
            </h2>
            <PostfixDisplay />
          </section>

          {/* Divider */}
          <div className="glow-line" />

          {/* Section: Step Through */}
          <section>
            <h2
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '10px',
              }}
            >
              Step Through
            </h2>
            <StepControls />
          </section>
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
