'use client';

import { useAutomataStore } from '../store/automataStore';
import type { ViewMode } from '../types/automata';

const TABS: { key: ViewMode; label: string; shortLabel: string }[] = [
  { key: 'nfa', label: 'ε-NFA', shortLabel: 'NFA' },
  { key: 'dfa', label: 'DFA', shortLabel: 'DFA' },
  { key: 'minDfa', label: 'Min DFA', shortLabel: 'Min' },
];

export default function ConversionPanel() {
  const { viewMode, setViewMode, nfa, dfa, minDfa } = useAutomataStore();

  const getStats = (mode: ViewMode) => {
    let automaton = null;
    if (mode === 'nfa') automaton = nfa;
    else if (mode === 'dfa') automaton = dfa;
    else automaton = minDfa;

    if (!automaton) return null;
    return {
      states: automaton.states.size,
      transitions: automaton.transitions.length,
    };
  };

  return (
    <div className="animate-fade-in">
      {/* View mode tabs */}
      <div className="tab-group">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            id={`tab-${tab.key}`}
            className={`tab ${viewMode === tab.key ? 'tab-active' : ''}`}
            onClick={() => setViewMode(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Stats display */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px',
          marginTop: '12px',
        }}
      >
        {TABS.map((tab) => {
          const stats = getStats(tab.key);
          return (
            <div
              key={tab.key}
              style={{
                padding: '10px',
                background: viewMode === tab.key ? 'rgba(124, 58, 237, 0.08)' : 'var(--bg-secondary)',
                border: `1px solid ${viewMode === tab.key ? 'rgba(124, 58, 237, 0.2)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--radius-md)',
                textAlign: 'center',
                transition: 'all var(--transition-fast)',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  marginBottom: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  fontWeight: 600,
                }}
              >
                {tab.shortLabel}
              </div>
              {stats ? (
                <>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {stats.states}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                    {stats.transitions} trans.
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '4px 0' }}>
                  —
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
