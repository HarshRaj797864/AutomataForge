import { describe, it, expect } from 'vitest';
import { simulateString } from '../lib/simulator';
import { subsetConstruction } from '../lib/subset';
import { thompsonConstruction } from '../lib/thompson';
import { regexToPostfix } from '../lib/parser';
import { minimizeDFA } from '../lib/minimize';

function buildMinDFA(regex: string) {
  const postfix = regexToPostfix(regex);
  const nfa = thompsonConstruction(postfix);
  const dfa = subsetConstruction(nfa);
  return minimizeDFA(dfa);
}

describe('simulateString', () => {
  describe('(a|b)*abb', () => {
    const dfa = buildMinDFA('(a|b)*abb');

    it('accepts "abb"', () => {
      const result = simulateString('abb', dfa);
      expect(result.result).toBe('accepted');
    });

    it('accepts "aabb"', () => {
      const result = simulateString('aabb', dfa);
      expect(result.result).toBe('accepted');
    });

    it('accepts "babb"', () => {
      const result = simulateString('babb', dfa);
      expect(result.result).toBe('accepted');
    });

    it('accepts "ababb"', () => {
      const result = simulateString('ababb', dfa);
      expect(result.result).toBe('accepted');
    });

    it('rejects "ab"', () => {
      const result = simulateString('ab', dfa);
      expect(result.result).toBe('rejected');
    });

    it('rejects "a"', () => {
      const result = simulateString('a', dfa);
      expect(result.result).toBe('rejected');
    });

    it('rejects empty string', () => {
      const result = simulateString('', dfa);
      expect(result.result).toBe('rejected');
    });

    it('rejects "abba"', () => {
      const result = simulateString('abba', dfa);
      expect(result.result).toBe('rejected');
    });
  });

  describe('a*', () => {
    const dfa = buildMinDFA('a*');

    it('accepts empty string', () => {
      const result = simulateString('', dfa);
      expect(result.result).toBe('accepted');
    });

    it('accepts "a"', () => {
      const result = simulateString('a', dfa);
      expect(result.result).toBe('accepted');
    });

    it('accepts "aaa"', () => {
      const result = simulateString('aaa', dfa);
      expect(result.result).toBe('accepted');
    });

    it('rejects "b"', () => {
      const result = simulateString('b', dfa);
      expect(result.result).toBe('rejected');
    });

    it('rejects "ab"', () => {
      const result = simulateString('ab', dfa);
      expect(result.result).toBe('rejected');
    });
  });

  describe('a+', () => {
    const dfa = buildMinDFA('a+');

    it('rejects empty string', () => {
      const result = simulateString('', dfa);
      expect(result.result).toBe('rejected');
    });

    it('accepts "a"', () => {
      const result = simulateString('a', dfa);
      expect(result.result).toBe('accepted');
    });

    it('accepts "aaaa"', () => {
      const result = simulateString('aaaa', dfa);
      expect(result.result).toBe('accepted');
    });
  });

  describe('a?b', () => {
    const dfa = buildMinDFA('a?b');

    it('accepts "b"', () => {
      const result = simulateString('b', dfa);
      expect(result.result).toBe('accepted');
    });

    it('accepts "ab"', () => {
      const result = simulateString('ab', dfa);
      expect(result.result).toBe('accepted');
    });

    it('rejects "aab"', () => {
      const result = simulateString('aab', dfa);
      expect(result.result).toBe('rejected');
    });

    it('rejects empty string', () => {
      const result = simulateString('', dfa);
      expect(result.result).toBe('rejected');
    });
  });

  describe('path tracking', () => {
    it('records traversal path', () => {
      const dfa = buildMinDFA('ab');
      const result = simulateString('ab', dfa);

      expect(result.path.length).toBe(3); // start + 2 chars
      expect(result.path[0].stateId).toBe(dfa.startState);
    });

    it('path starts with empty symbol', () => {
      const dfa = buildMinDFA('a');
      const result = simulateString('a', dfa);

      expect(result.path[0].symbol).toBe('');
    });
  });
});
