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

  return (
    <div className="animate-fade-in" style={{
      background: 'var(--bg-elevated)',
      padding: '4px',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-medium)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.8)',
      display: 'inline-block'
    }}>
      {/* View mode tabs */}
      <div className="tab-group">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            id={`tab-${tab.key}`}
            className={`tab ${viewMode === tab.key ? 'tab-active' : ''}`}
            onClick={() => {
              setViewMode(tab.key);
              const canvasElement = document.getElementById('main-workspace');
              if (canvasElement) {
                canvasElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
