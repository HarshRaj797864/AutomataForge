'use client';

import { useState, useCallback } from 'react';
import { useAutomataStore } from '../store/automataStore';

export default function StringSimulator() {
  const { simulation, setSimulation, resetSimulation, minDfa, dfa } = useAutomataStore();
  const [inputValue, setInputValue] = useState('');

  const automaton = minDfa ?? dfa;

  const handleSimulate = useCallback(() => {
    if (!automaton || !inputValue.trim()) return;

    // TODO: Implement actual simulation logic in a later phase
    // For now, just set up the state
    setSimulation({
      inputString: inputValue,
      currentIndex: 0,
      currentStates: new Set(),
      result: 'running',
      path: [],
    });
  }, [automaton, inputValue, setSimulation]);

  const handleReset = useCallback(() => {
    resetSimulation();
    setInputValue('');
  }, [resetSimulation]);

  const resultColor = {
    accepted: 'var(--success)',
    rejected: 'var(--error)',
    running: 'var(--accent-secondary)',
    idle: 'var(--text-muted)',
  };

  const resultBadgeClass = {
    accepted: 'badge-success',
    rejected: 'badge-error',
    running: 'badge-accent',
    idle: '',
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <input
          id="sim-input"
          type="text"
          className="input"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Test string: abba"
          style={{ fontSize: '14px' }}
          onKeyDown={(e) => e.key === 'Enter' && handleSimulate()}
        />
        <button
          id="sim-run"
          className={`btn btn-secondary ${!automaton ? 'btn-disabled' : ''}`}
          onClick={handleSimulate}
          style={{ whiteSpace: 'nowrap' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4l16 16" />
            <path d="M12 4v8" />
            <path d="M4 12h8" />
          </svg>
          Test
        </button>
      </div>

      {/* Result display */}
      <div
        style={{
          padding: '12px',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          minHeight: '48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {simulation.result === 'idle' ? (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', width: '100%', textAlign: 'center' }}>
            {automaton ? 'Enter a string and click Test' : 'Compile a regex first'}
          </p>
        ) : (
          <>
            <div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--text-primary)' }}>
                &quot;{simulation.inputString}&quot;
              </span>
              {simulation.result !== 'running' && (
                <span
                  className={`badge ${resultBadgeClass[simulation.result]}`}
                  style={{ marginLeft: '8px' }}
                >
                  {simulation.result}
                </span>
              )}
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleReset}
              style={{ fontSize: '11px' }}
            >
              Clear
            </button>
          </>
        )}
      </div>

      {/* Character-by-character display */}
      {simulation.inputString && simulation.result !== 'idle' && (
        <div
          style={{
            display: 'flex',
            gap: '2px',
            marginTop: '10px',
            padding: '8px 12px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            overflowX: 'auto',
          }}
        >
          {simulation.inputString.split('').map((char, i) => (
            <span
              key={i}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '28px',
                height: '28px',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)',
                fontSize: '14px',
                fontWeight: 600,
                background:
                  i < simulation.currentIndex
                    ? 'rgba(124, 58, 237, 0.15)'
                    : i === simulation.currentIndex
                    ? 'rgba(6, 182, 212, 0.2)'
                    : 'transparent',
                color:
                  i === simulation.currentIndex
                    ? 'var(--accent-secondary)'
                    : i < simulation.currentIndex
                    ? 'var(--text-accent)'
                    : 'var(--text-muted)',
                border: `1px solid ${
                  i === simulation.currentIndex
                    ? 'var(--accent-secondary)'
                    : 'transparent'
                }`,
                transition: 'all var(--transition-fast)',
              }}
            >
              {char}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
