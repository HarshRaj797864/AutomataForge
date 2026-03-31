'use client';

import { useState, useEffect } from 'react';

/**
 * Help modal showing keyboard shortcuts, supported syntax, and about info.
 */
export default function HelpModal() {
  const [isOpen, setIsOpen] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <>
      <button
        className="btn btn-ghost btn-sm"
        onClick={() => setIsOpen(true)}
        style={{ fontSize: '12px' }}
        title="Help & shortcuts"
      >
        ? Help
      </button>

      {isOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(4px)',
          }}
          onClick={() => setIsOpen(false)}
        >
          <div
            className="glass-card animate-fade-in"
            style={{
              maxWidth: '600px',
              width: '90%',
              maxHeight: '85vh',
              overflow: 'auto',
              padding: '40px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700 }}>
                <span className="text-gradient">AutomataForge</span> Help
              </h2>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setIsOpen(false)}
                style={{ fontSize: '18px', padding: '4px 8px' }}
              >
                ✕
              </button>
            </div>

            {/* Supported Syntax */}
            <section style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-accent)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Supported Regex Syntax
              </h3>
              <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
                <tbody>
                  {[
                    ['a, b, 0, 1, ...', 'Literal characters'],
                    ['a|b', 'Union (alternation)'],
                    ['ab', 'Concatenation (implicit)'],
                    ['a*', 'Kleene star (zero or more)'],
                    ['a+', 'One or more'],
                    ['a?', 'Optional (zero or one)'],
                    ['(a|b)', 'Grouping with parentheses'],
                  ].map(([syntax, desc]) => (
                    <tr key={syntax}>
                      <td style={{ padding: '6px 8px', fontFamily: 'var(--font-mono)', color: 'var(--accent-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                        {syntax}
                      </td>
                      <td style={{ padding: '6px 8px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                        {desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Keyboard Shortcuts */}
            <section style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-accent)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Keyboard Shortcuts
              </h3>
              <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
                <tbody>
                  {[
                    ['Enter', 'Compile regex (when input focused)'],
                    ['Space', 'Toggle play/pause animation'],
                    ['← →', 'Step backward / forward'],
                    ['1 / 2 / 3', 'Switch to NFA / DFA / Min DFA view'],
                  ].map(([key, desc]) => (
                    <tr key={key}>
                      <td style={{ padding: '6px 8px', borderBottom: '1px solid var(--border-subtle)' }}>
                        <kbd style={{
                          background: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-medium)',
                          borderRadius: '4px',
                          padding: '2px 6px',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '12px',
                          color: 'var(--text-primary)',
                        }}>
                          {key}
                        </kbd>
                      </td>
                      <td style={{ padding: '6px 8px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                        {desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Pipeline */}
            <section style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-accent)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Compilation Pipeline
              </h3>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                flexWrap: 'wrap',
                justifyContent: 'center',
                fontSize: '13px',
              }}>
                {['Regex', '→', 'Postfix', '→', 'ε-NFA', '→', 'DFA (no dead states)', '→', 'Min DFA'].map((item, i) => (
                  <span
                    key={i}
                    style={{
                      color: item === '→' ? 'var(--text-muted)' : 'var(--text-primary)',
                      fontFamily: item === '→' ? undefined : 'var(--font-mono)',
                      fontWeight: item === '→' ? 400 : 500,
                    }}
                  >
                    {item}
                  </span>
                ))}
              </div>
              <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <strong>Shunting-Yard</strong> → <strong>Thompson&apos;s Construction</strong> → <strong>Subset Construction</strong> → <strong>Table-Filling (Myhill-Nerode)</strong>
              </div>
            </section>

            <section>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-accent)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Usage Guide
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                <strong>1. Compile:</strong> Type a regular expression like <code>(a|b)*abb</code> and press Enter or click Compile.
              </p>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                <strong>2. Visualize:</strong> Use the Mode toggle (NFA/DFA/Min) to see different stages of the compilation.
              </p>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                <strong>3. Test:</strong> Enter a string in the Simulation Sandbox on the right to see if it's accepted. You can animate the traversal step-by-step.
              </p>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                AutomataForge uses Thompson&apos;s construction for NFA, Subset construction for DFA, and Myhill-Nerode theorem for Minimization.
              </p>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
