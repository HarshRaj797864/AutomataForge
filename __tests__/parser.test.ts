import { describe, it, expect } from 'vitest';
import {
  validateRegex,
  insertExplicitConcat,
  toPostfix,
  regexToPostfix,
} from '../lib/parser';

describe('validateRegex', () => {
  it('rejects empty string', () => {
    expect(validateRegex('').valid).toBe(false);
    expect(validateRegex('   ').valid).toBe(false);
  });

  it('accepts simple literals', () => {
    expect(validateRegex('a').valid).toBe(true);
    expect(validateRegex('abc').valid).toBe(true);
  });

  it('accepts balanced parentheses', () => {
    expect(validateRegex('(a)').valid).toBe(true);
    expect(validateRegex('(a|b)').valid).toBe(true);
    expect(validateRegex('((a))').valid).toBe(true);
  });

  it('rejects unbalanced parentheses', () => {
    expect(validateRegex('(a').valid).toBe(false);
    expect(validateRegex('a)').valid).toBe(false);
    expect(validateRegex('((a)').valid).toBe(false);
  });

  it('rejects empty groups', () => {
    expect(validateRegex('()').valid).toBe(false);
    expect(validateRegex('a()b').valid).toBe(false);
  });

  it('rejects leading operators', () => {
    expect(validateRegex('|a').valid).toBe(false);
    expect(validateRegex('*a').valid).toBe(false);
    expect(validateRegex('+a').valid).toBe(false);
    expect(validateRegex('?a').valid).toBe(false);
  });
});

describe('insertExplicitConcat', () => {
  it('inserts · between adjacent literals', () => {
    expect(insertExplicitConcat('ab')).toBe('a·b');
    expect(insertExplicitConcat('abc')).toBe('a·b·c');
  });

  it('inserts · after star before literal', () => {
    expect(insertExplicitConcat('a*b')).toBe('a*·b');
  });

  it('inserts · after ) before literal', () => {
    expect(insertExplicitConcat('(a)b')).toBe('(a)·b');
  });

  it('inserts · before (', () => {
    expect(insertExplicitConcat('a(b)')).toBe('a·(b)');
  });

  it('does NOT insert · after |', () => {
    expect(insertExplicitConcat('a|b')).toBe('a|b');
  });

  it('handles complex expression', () => {
    expect(insertExplicitConcat('(a|b)*abb')).toBe('(a|b)*·a·b·b');
  });

  it('handles + and ? operators', () => {
    expect(insertExplicitConcat('a+b')).toBe('a+·b');
    expect(insertExplicitConcat('a?b')).toBe('a?·b');
  });
});

describe('toPostfix', () => {
  it('converts simple concat', () => {
    expect(toPostfix('a·b')).toBe('ab·');
  });

  it('converts simple union', () => {
    expect(toPostfix('a|b')).toBe('ab|');
  });

  it('star has highest precedence', () => {
    expect(toPostfix('a·b*')).toBe('ab*·');
  });

  it('concat has higher precedence than union', () => {
    expect(toPostfix('a·b|c·d')).toBe('ab·cd·|');
  });

  it('handles parentheses', () => {
    expect(toPostfix('(a|b)·c')).toBe('ab|c·');
  });

  it('handles complex expression with explicit concat', () => {
    // (a|b)*·a·b·b in postfix
    expect(toPostfix('(a|b)*·a·b·b')).toBe('ab|*a·b·b·');
  });
});

describe('regexToPostfix (full pipeline)', () => {
  it('converts (a|b)*abb', () => {
    expect(regexToPostfix('(a|b)*abb')).toBe('ab|*a·b·b·');
  });

  it('converts a*', () => {
    expect(regexToPostfix('a*')).toBe('a*');
  });

  it('converts ab|c', () => {
    expect(regexToPostfix('ab|c')).toBe('ab·c|');
  });

  it('converts (a|b)(c|d)', () => {
    expect(regexToPostfix('(a|b)(c|d)')).toBe('ab|cd|·');
  });

  it('throws on invalid regex', () => {
    expect(() => regexToPostfix('')).toThrow();
    expect(() => regexToPostfix('(a')).toThrow();
  });
});
