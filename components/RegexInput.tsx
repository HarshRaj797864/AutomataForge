'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useAutomataStore } from '../store/automataStore';

const EXAMPLE_PATTERNS = [
  { label: '(a|b)*abb', value: '(a|b)*abb', desc: 'Classic textbook' },
  { label: 'a*b*', value: 'a*b*', desc: 'Simple stars' },
  { label: '(ab|cd)*', value: '(ab|cd)*', desc: 'Union in star' },
  { label: 'a(a|b)*b', value: 'a(a|b)*b', desc: 'Starts a, ends b' },
];

export default function RegexInput() {
  const { regex, setRegex, compile, error } = useAutomataStore();
  const [isFocused, setIsFocused] = useState(false);
  const [showExamples, setShowExamples] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      compile();
    },
    [compile]
  );

  const handleExampleClick = useCallback(
    (value: string) => {
      setRegex(value);
      setShowExamples(false);
      inputRef.current?.focus();
      // Wait for state to flow down, then execute compile
      setTimeout(() => {
        // Just focus, do not auto-scroll
      }, 100);
    },
    [setRegex]
  );

  // Close examples dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowExamples(false);
    if (showExamples) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showExamples]);

  return (
    <div className="animate-fade-in" style={{ padding: '0 20px' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', alignItems: 'stretch' }}>
        {/* Input wrapper */}
        <div style={{ flex: 1, position: 'relative' }}>
          <div
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-md)',
              transition: 'box-shadow var(--transition-fast)',
              boxShadow: isFocused ? '0 0 0 3px var(--accent-glow)' : 'none',
            }}
          >
            <input
              ref={inputRef}
              id="regex-input"
              type="text"
              className="input"
              value={regex}
              onChange={(e) => setRegex(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Enter regex: (a|b)*abb"
              autoComplete="off"
              spellCheck={false}
              style={{
                paddingRight: '44px',
                fontSize: '16px',
                letterSpacing: '0.5px',
              }}
            />
            {/* Examples button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowExamples(!showExamples);
              }}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-muted)',
                fontSize: '11px',
                padding: '4px 8px',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                transition: 'all var(--transition-fast)',
              }}
              title="Example patterns"
            >
              Examples
            </button>
          </div>

          {/* Examples dropdown */}
          {showExamples && (
            <div
              className="glass-card animate-fade-in"
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                right: 0,
                zIndex: 50,
                padding: '4px',
                boxShadow: '0 12px 32px rgba(0,0,0,0.8)',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-medium)',
              }}
            >
              {EXAMPLE_PATTERNS.map((ex) => (
                <button
                  key={ex.value}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExampleClick(ex.value);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '10px 12px',
                    background: 'transparent',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '14px',
                    transition: 'background var(--transition-fast)',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLElement).style.background = 'var(--bg-tertiary)';
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <span>{ex.label}</span>
                  <span
                    style={{
                      fontSize: '11px',
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    {ex.desc}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Compile button */}
        <button 
          id="compile-btn" 
          type="button" 
          className="btn btn-primary"
          onClick={(e) => {
            e.preventDefault();
            compile();
            setTimeout(() => {
              document.getElementById('main-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 50);
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          Compile
        </button>
      </form>

      {/* Error display */}
      {error && (
        <div className="error-toast" style={{ marginTop: '8px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}
