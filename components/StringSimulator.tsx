'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useAutomataStore } from '../store/automataStore';
import { simulateString } from '../lib/simulator';
import { automatonToGraph } from '../lib/graphAdapter';

export default function StringSimulator() {
  const {
    simulation,
    setSimulation,
    resetSimulation,
    minDfa,
    dfa,
    setGraph,
    viewMode,
    setViewMode,
    nfa,
    setActiveTab,
  } = useAutomataStore();
  const [inputValue, setInputValue] = useState('');
  const [animStep, setAnimStep] = useState(-1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const automaton = minDfa ?? dfa;

  const handleSimulate = useCallback(() => {
    if (!automaton || !inputValue.trim()) return;

    const result = simulateString(inputValue, automaton);
    setSimulation(result);
    setAnimStep(-1);

    // Stop any running animation
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [automaton, inputValue, setSimulation]);

  const handleAnimate = useCallback(() => {
    if (!automaton || simulation.result === 'idle') return;

    // Switch to DFA/MinDFA view to show simulation
    const activeAutomaton = minDfa ?? dfa;
    if (!activeAutomaton) return;

    if (minDfa) {
      setViewMode('minDfa');
    } else if (dfa) {
      setViewMode('dfa');
    }

    setActiveTab('visual');
    setAnimStep(0);

    // Scroll the entire view up so the canvas is prominent but the input bar is visible
    const canvasElement = document.getElementById('automata-canvas-container');
    if (canvasElement) {
      canvasElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Auto-step animation
    let step = 0;
    intervalRef.current = setInterval(() => {
      step++;
      if (step >= simulation.path.length) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        // Show final state
        setAnimStep(simulation.path.length - 1);
        return;
      }
      setAnimStep(step);
    }, 600);
  }, [automaton, simulation, minDfa, dfa]);

  // Update graph highlighting when animation step changes
  useEffect(() => {
    if (animStep < 0 || !automaton) return;

    const activeStateId = simulation.path[animStep]?.stateId;
    if (!activeStateId) return;

    const { nodes, edges } = automatonToGraph(
      automaton,
      undefined,
      undefined,
      activeStateId
    );
    setGraph(nodes, edges);

    return () => {
      // Cleanup: restore graph without highlights
    };
  }, [animStep, automaton, simulation.path, setGraph]);

  const handleReset = useCallback(() => {
    resetSimulation();
    setInputValue('');
    setAnimStep(-1);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    // Restore the graph without simulation highlights
    const activeAutomaton =
      viewMode === 'nfa' ? nfa :
      viewMode === 'dfa' ? dfa :
      minDfa;
    if (activeAutomaton) {
      const { nodes, edges } = automatonToGraph(activeAutomaton);
      setGraph(nodes, edges);
    }
  }, [resetSimulation, viewMode, nfa, dfa, minDfa, setGraph]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const resultBadgeClass: Record<string, string> = {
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
          className={`btn btn-primary ${!automaton ? 'btn-disabled' : ''}`}
          onClick={handleSimulate}
          style={{ whiteSpace: 'nowrap', padding: '0 24px', fontSize: '18px', fontWeight: 600 }}
        >
          Test String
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
          <p style={{ fontSize: '16px', color: 'var(--text-muted)', width: '100%', textAlign: 'center' }}>
            {automaton ? 'Enter a string and click Test' : 'Compile a regex first'}
          </p>
        ) : (
          <div style={{ width: '100%', padding: '4px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', color: 'var(--text-primary)', fontWeight: 600 }}>
                  &quot;{simulation.inputString}&quot;
                </span>
                <span
                  className={`badge ${resultBadgeClass[simulation.result]}`}
                  style={{ marginLeft: '12px', fontSize: '14px', padding: '4px 8px' }}
                >
                  {simulation.result.toUpperCase()}
                </span>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px', width: '100%' }}>
              <button
                className="btn btn-secondary"
                onClick={handleAnimate}
                style={{ flex: 1, fontSize: '18px', fontWeight: 600, padding: '10px' }}
                title="Animate traversal on canvas"
              >
                ▶ Animate
              </button>
              <button
                className="btn btn-ghost"
                onClick={handleReset}
                style={{ flex: 1, fontSize: '18px', fontWeight: 600, padding: '10px', background: 'rgba(255,255,255,0.05)' }}
              >
                Clear
              </button>
            </div>
          </div>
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
            flexWrap: 'wrap',
          }}
        >
          {simulation.inputString.split('').map((char, i) => {
            const isConsumed = animStep >= 0 ? i < animStep : i < simulation.currentIndex;
            const isCurrent = animStep >= 0 ? i === animStep - 1 : false;

            return (
              <span
                key={i}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-sm)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '18px',
                  fontWeight: 600,
                  background: isCurrent
                    ? 'rgba(6, 182, 212, 0.2)'
                    : isConsumed
                    ? 'rgba(124, 58, 237, 0.15)'
                    : 'transparent',
                  color: isCurrent
                    ? 'var(--accent-secondary)'
                    : isConsumed
                    ? 'var(--text-accent)'
                    : 'var(--text-muted)',
                  border: `1px solid ${
                    isCurrent ? 'var(--accent-secondary)' : 'transparent'
                  }`,
                  transition: 'all var(--transition-fast)',
                }}
              >
                {char}
              </span>
            );
          })}
        </div>
      )}

      {/* Simulation path */}
      {simulation.path.length > 0 && simulation.result !== 'idle' && (
        <div
          style={{
            marginTop: '8px',
            padding: '8px 12px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            fontSize: '12px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--text-secondary)',
            overflowX: 'auto',
          }}
        >
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)' }}>
            Path:{' '}
          </span>
          {simulation.path.map((step, i) => (
            <span key={i}>
              <span
                style={{
                  color: animStep === i ? 'var(--accent-secondary)' : 'var(--text-primary)',
                  fontWeight: animStep === i ? 700 : 400,
                }}
              >
                {step.stateId}
              </span>
              {i < simulation.path.length - 1 && (
                <span style={{ color: 'var(--text-muted)', margin: '0 2px' }}>
                  →
                </span>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
