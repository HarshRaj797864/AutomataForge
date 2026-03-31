'use client';

import RegexInput from '../components/RegexInput';
import AutomataCanvas from '../components/AutomataCanvas';
import ConversionPanel from '../components/ConversionPanel';
import StringSimulator from '../components/StringSimulator';
import TransitionTable from '../components/TransitionTable';
import KeyboardShortcuts from '../components/KeyboardShortcuts';
import HelpModal from '../components/HelpModal';
import { useEffect, useState } from 'react';
import { useAutomataStore } from '../store/automataStore';

export default function HomePage() {
  const { setRegex, setViewMode, compile, activeTab, setActiveTab } = useAutomataStore();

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
        minHeight: '100vh',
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
                fontSize: '24px',
                fontWeight: 700,
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
              }}
            >
              <span className="text-gradient">AutomataForge</span>
            </h1>
            <p
              style={{
                fontSize: '14px',
                color: 'var(--text-muted)',
                letterSpacing: '0.03em',
              }}
            >
              Regex → ε-NFA → DFA (no dead states) → Minimal DFA
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HelpModal />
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
          minHeight: '850px',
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
          {/* Workspace Tabs & Mode Selection */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            padding: '8px 16px', 
            borderBottom: '1px solid var(--border-subtle)', 
            background: 'var(--bg-secondary)',
          }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => {
                  setActiveTab('visual');
                  document.getElementById('main-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }}
                className={`tab ${activeTab === 'visual' ? 'tab-active' : ''}`}
              >
                Visual Automata
              </button>
              <button
                onClick={() => {
                  setActiveTab('table');
                  document.getElementById('main-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }}
                className={`tab ${activeTab === 'table' ? 'tab-active' : ''}`}
              >
                Transition Table
              </button>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '15px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Mode:
              </span>
              <ConversionPanel />
            </div>
          </div>

          <div id="main-workspace" style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', padding: '16px' }}>
            <div className="rainbow-wrapper" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: activeTab === 'table' ? '24px' : '0' }}>
                {activeTab === 'visual' ? (
                  <div style={{ flex: 1, position: 'relative' }}>
                    <AutomataCanvas />
                  </div>
                ) : (
                  <div style={{ flex: 1, overflowY: 'auto' }}>
                    <TransitionTable />
                  </div>
                )}
              </div>
            </div>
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
                fontSize: '18px',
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
            <p style={{ fontSize: '15px', color: 'var(--text-muted)', marginTop: '8px', lineHeight: 1.5 }}>
              Type strings below to verify if they are accepted or rejected by the compiled Regular Language.
            </p>
          </div>
          <StringSimulator />
        </aside>
      </div>
    </div>
  );
}
