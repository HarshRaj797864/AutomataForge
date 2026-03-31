import { describe, it, expect } from 'vitest';
import { epsilonClosure, move, subsetConstruction, subsetWithSteps } from '../lib/subset';
import { thompsonConstruction } from '../lib/thompson';
import { regexToPostfix } from '../lib/parser';

function buildNFA(regex: string) {
  const postfix = regexToPostfix(regex);
  return thompsonConstruction(postfix);
}

describe('epsilonClosure', () => {
  it('includes the starting states', () => {
    const nfa = buildNFA('a');
    const closure = epsilonClosure(new Set([nfa.startState]), nfa);
    expect(closure.has(nfa.startState)).toBe(true);
  });

  it('follows epsilon transitions', () => {
    const nfa = buildNFA('a|b');
    const closure = epsilonClosure(new Set([nfa.startState]), nfa);
    // Union creates epsilon from new start to both sub-NFA starts
    expect(closure.size).toBeGreaterThan(1);
  });

  it('does not follow non-epsilon transitions', () => {
    const nfa = buildNFA('a');
    const closure = epsilonClosure(new Set([nfa.startState]), nfa);
    // Simple char NFA: no epsilons from start, closure should just be {start}
    expect(closure.size).toBe(1);
  });
});

describe('move', () => {
  it('finds states reachable on symbol', () => {
    const nfa = buildNFA('a');
    const result = move(new Set([nfa.startState]), 'a', nfa);
    expect(result.size).toBe(1);
  });

  it('returns empty set for non-matching symbol', () => {
    const nfa = buildNFA('a');
    const result = move(new Set([nfa.startState]), 'b', nfa);
    expect(result.size).toBe(0);
  });
});

describe('subsetConstruction', () => {
  it('converts simple char NFA to DFA', () => {
    const nfa = buildNFA('a');
    const dfa = subsetConstruction(nfa);

    expect(dfa.states.size).toBeGreaterThanOrEqual(2);
    expect(dfa.acceptStates.size).toBe(1);
    expect(dfa.alphabet.has('a')).toBe(true);
  });

  it('converts a|b to DFA', () => {
    const nfa = buildNFA('a|b');
    const dfa = subsetConstruction(nfa);

    expect(dfa.states.size).toBeGreaterThanOrEqual(2);
    expect(dfa.acceptStates.size).toBeGreaterThanOrEqual(1);
    expect(dfa.alphabet.has('a')).toBe(true);
    expect(dfa.alphabet.has('b')).toBe(true);
  });

  it('converts a* to DFA', () => {
    const nfa = buildNFA('a*');
    const dfa = subsetConstruction(nfa);

    // a* start state should be accepting (matches empty string)
    expect(dfa.acceptStates.has(dfa.startState)).toBe(true);
  });

  it('converts (a|b)*abb to DFA', () => {
    const nfa = buildNFA('(a|b)*abb');
    const dfa = subsetConstruction(nfa);

    expect(dfa.states.size).toBeGreaterThanOrEqual(4);
    expect(dfa.alphabet.has('a')).toBe(true);
    expect(dfa.alphabet.has('b')).toBe(true);
  });

  it('DFA has no epsilon transitions', () => {
    const nfa = buildNFA('(a|b)*abb');
    const dfa = subsetConstruction(nfa);

    const hasEpsilon = dfa.transitions.some((t) => t.symbol === 'ε');
    expect(hasEpsilon).toBe(false);
  });

  it('DFA is deterministic (no duplicate from+symbol)', () => {
    const nfa = buildNFA('(a|b)*abb');
    const dfa = subsetConstruction(nfa);

    const seen = new Set<string>();
    for (const t of dfa.transitions) {
      const key = `${t.from}|${t.symbol}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });
});

describe('subsetWithSteps', () => {
  it('returns DFA and step snapshots', () => {
    const nfa = buildNFA('a|b');
    const { dfa, steps } = subsetWithSteps(nfa);

    expect(dfa.states.size).toBeGreaterThan(0);
    expect(steps.length).toBeGreaterThan(0);
    expect(steps[0].type).toBe('subset');
  });

  it('first step describes epsilon-closure of start', () => {
    const nfa = buildNFA('ab');
    const { steps } = subsetWithSteps(nfa);

    expect(steps[0].description).toContain('ε-closure');
  });
});
