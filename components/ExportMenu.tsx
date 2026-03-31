'use client';

import { useCallback, useState } from 'react';
import { useAutomataStore } from '../store/automataStore';

/**
 * Export menu for downloading automata data in different formats.
 */
export default function ExportMenu() {
  const { nfa, dfa, minDfa, viewMode, regex } = useAutomataStore();
  const [showMenu, setShowMenu] = useState(false);

  const activeAutomaton = viewMode === 'nfa' ? nfa : viewMode === 'dfa' ? dfa : minDfa;

  const exportJSON = useCallback(() => {
    if (!activeAutomaton) return;

    const data = {
      regex,
      viewMode,
      automaton: {
        states: [...activeAutomaton.states],
        alphabet: [...activeAutomaton.alphabet],
        transitions: activeAutomaton.transitions,
        startState: activeAutomaton.startState,
        acceptStates: [...activeAutomaton.acceptStates],
        stateLabels: Object.fromEntries(
          [...activeAutomaton.stateMap.entries()].map(([id, s]) => [id, s.label])
        ),
      },
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `automataforge-${viewMode}-${regex.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  }, [activeAutomaton, regex, viewMode]);

  const exportDOT = useCallback(() => {
    if (!activeAutomaton) return;

    let dot = `digraph AutomataForge {\n`;
    dot += `  rankdir=LR;\n`;
    dot += `  node [shape=circle, fontname="monospace"];\n`;
    dot += `  "" [shape=none];\n`;
    dot += `  "" -> "${activeAutomaton.startState}";\n\n`;

    // Accept states get double circle
    for (const acceptId of activeAutomaton.acceptStates) {
      const label = activeAutomaton.stateMap.get(acceptId)?.label ?? acceptId;
      dot += `  "${acceptId}" [shape=doublecircle, label="${label}"];\n`;
    }

    // Non-accept states
    for (const stateId of activeAutomaton.states) {
      if (!activeAutomaton.acceptStates.has(stateId)) {
        const label = activeAutomaton.stateMap.get(stateId)?.label ?? stateId;
        dot += `  "${stateId}" [label="${label}"];\n`;
      }
    }

    dot += `\n`;

    // Transitions
    for (const t of activeAutomaton.transitions) {
      dot += `  "${t.from}" -> "${t.to}" [label="${t.symbol}"];\n`;
    }

    dot += `}\n`;

    const blob = new Blob([dot], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `automataforge-${viewMode}.dot`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  }, [activeAutomaton, viewMode]);

  const copyShareLink = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('regex', regex);
    url.searchParams.set('view', viewMode);
    navigator.clipboard.writeText(url.toString());
    setShowMenu(false);
  }, [regex, viewMode]);

  if (!activeAutomaton) return null;

  return (
    <div style={{ position: 'relative' }}>
      <button
        className="btn btn-ghost btn-sm"
        onClick={() => setShowMenu(!showMenu)}
        style={{ fontSize: '12px' }}
        title="Export automaton"
      >
        ⬇ Export
      </button>

      {showMenu && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '4px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-md)',
            padding: '4px',
            minWidth: '180px',
            zIndex: 100,
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          }}
        >
          <button
            className="dropdown-item"
            onClick={exportJSON}
            style={{
              display: 'block',
              width: '100%',
              padding: '8px 12px',
              textAlign: 'left',
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              cursor: 'pointer',
              borderRadius: 'var(--radius-sm)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-tertiary)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            📄 Download JSON
          </button>
          <button
            className="dropdown-item"
            onClick={exportDOT}
            style={{
              display: 'block',
              width: '100%',
              padding: '8px 12px',
              textAlign: 'left',
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              cursor: 'pointer',
              borderRadius: 'var(--radius-sm)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-tertiary)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            🔗 Download DOT (Graphviz)
          </button>
          <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '4px 0' }} />
          <button
            className="dropdown-item"
            onClick={copyShareLink}
            style={{
              display: 'block',
              width: '100%',
              padding: '8px 12px',
              textAlign: 'left',
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              cursor: 'pointer',
              borderRadius: 'var(--radius-sm)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-tertiary)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            📋 Copy Share Link
          </button>
        </div>
      )}

      {/* Click-outside handler */}
      {showMenu && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99,
          }}
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
}
