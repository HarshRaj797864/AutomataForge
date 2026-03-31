'use client';

import { useMemo } from 'react';
import { useAutomataStore } from '../store/automataStore';
import type { NFA, DFA } from '../types/automata';

export default function TransitionTable() {
  const { viewMode, nfa, dfa, minDfa } = useAutomataStore();

  const automaton: NFA | DFA | null = useMemo(() => {
    if (viewMode === 'nfa') return nfa;
    if (viewMode === 'dfa') return dfa;
    return minDfa;
  }, [viewMode, nfa, dfa, minDfa]);

  if (!automaton) {
    return (
      <div
        style={{
          padding: '16px',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '13px',
        }}
      >
        Compile a regex to see the transition table
      </div>
    );
  }

  // Get sorted states and alphabet
  const stateList = [...automaton.states].sort((a, b) => {
    const numA = parseInt(a.replace(/\D/g, ''));
    const numB = parseInt(b.replace(/\D/g, ''));
    return numA - numB;
  });

  const symbols = [...automaton.alphabet].sort();
  // If NFA, include ε column
  const isNFA = viewMode === 'nfa';
  const hasEpsilon = isNFA && automaton.transitions.some((t) => t.symbol === 'ε');
  const columns = hasEpsilon ? ['ε', ...symbols] : symbols;

  // Build transition lookup: state × symbol → targets
  const transMap = new Map<string, Set<string>>();
  for (const t of automaton.transitions) {
    const key = `${t.from}|${t.symbol}`;
    if (!transMap.has(key)) transMap.set(key, new Set());
    transMap.get(key)!.add(t.to);
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '16px',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <thead>
          <tr>
            <th
              style={{
                padding: '8px 10px',
                textAlign: 'left',
                borderBottom: '1px solid var(--border-medium)',
                color: 'var(--text-muted)',
                fontWeight: 600,
                fontSize: '14px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              State
            </th>
            {columns.map((sym) => (
              <th
                key={sym}
                style={{
                  padding: '8px 10px',
                  textAlign: 'center',
                  borderBottom: '1px solid var(--border-medium)',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '14px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {sym}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stateList.map((stateId) => {
            const state = automaton.stateMap.get(stateId);
            if (!state) return null;

            return (
              <tr
                key={stateId}
                style={{
                  background: state.isStart
                    ? 'rgba(6, 182, 212, 0.05)'
                    : state.isAccept
                    ? 'rgba(124, 58, 237, 0.05)'
                    : 'transparent',
                }}
              >
                <td
                  style={{
                    padding: '6px 10px',
                    borderBottom: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {state.isStart && (
                    <span
                      style={{
                        color: 'var(--accent-secondary)',
                        marginRight: '4px',
                        fontSize: '14px',
                      }}
                    >
                      →
                    </span>
                  )}
                  {state.label}
                  {state.isAccept && (
                    <span
                      style={{
                        color: 'var(--accent-primary)',
                        marginLeft: '4px',
                        fontSize: '14px',
                      }}
                    >
                      ★
                    </span>
                  )}
                </td>
                {columns.map((sym) => {
                  const key = `${stateId}|${sym}`;
                  const targets = transMap.get(key);
                  const targetStr = targets ? [...targets].sort().join(', ') : '—';

                  return (
                    <td
                      key={sym}
                      style={{
                        padding: '6px 10px',
                        borderBottom: '1px solid var(--border-subtle)',
                        textAlign: 'center',
                        color: targets ? 'var(--text-secondary)' : 'var(--text-muted)',
                        fontSize: '15px',
                      }}
                    >
                      {targetStr}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
