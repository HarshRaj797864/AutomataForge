'use client';

import { useMemo } from 'react';
import { useAutomataStore } from '../store/automataStore';
import { insertExplicitConcat, toPostfix, validateRegex } from '../lib/parser';

/**
 * Shows the regex parsing breakdown:
 *   Raw regex → With explicit concat → Postfix notation
 */
export default function PostfixDisplay() {
  const { regex, error } = useAutomataStore();

  const parsed = useMemo(() => {
    if (!regex.trim()) return null;

    const validation = validateRegex(regex);
    if (!validation.valid) return null;

    try {
      const withConcat = insertExplicitConcat(regex);
      const postfix = toPostfix(withConcat);
      return { withConcat, postfix };
    } catch {
      return null;
    }
  }, [regex]);

  if (!parsed || error) return null;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '6px 10px',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Concat
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-primary)', letterSpacing: '1px' }}>
          {parsed.withConcat}
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '6px 10px',
          background: 'rgba(124, 58, 237, 0.06)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid rgba(124, 58, 237, 0.15)',
        }}
      >
        <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Postfix
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-accent)', letterSpacing: '1px' }}>
          {parsed.postfix}
        </span>
      </div>
    </div>
  );
}
