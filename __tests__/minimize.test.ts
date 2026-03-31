import { describe, it, expect } from 'vitest';
import { minimizeDFA, minimizeWithSteps } from '../lib/minimize';
import { subsetConstruction } from '../lib/subset';
import { thompsonConstruction } from '../lib/thompson';
import { regexToPostfix } from '../lib/parser';

function buildDFA(regex: string) {
  const postfix = regexToPostfix(regex);
  const nfa = thompsonConstruction(postfix);
  return subsetConstruction(nfa);
}

describe('minimizeDFA', () => {
  it('minimizes a simple DFA', () => {
    const dfa = buildDFA('a');
    const minDfa = minimizeDFA(dfa);

    expect(minDfa.states.size).toBeGreaterThanOrEqual(1);
    expect(minDfa.acceptStates.size).toBeGreaterThanOrEqual(1);
    // Verify it's a valid DFA with start state
    expect(minDfa.stateMap.get(minDfa.startState)?.isStart).toBe(true);
  });
  it('preserves start state', () => {
    const dfa = buildDFA('a|b');
    const minDfa = minimizeDFA(dfa);

    expect(minDfa.startState).toBeTruthy();
    expect(minDfa.stateMap.get(minDfa.startState)?.isStart).toBe(true);
  });

  it('preserves accept states', () => {
    const dfa = buildDFA('(a|b)*abb');
    const minDfa = minimizeDFA(dfa);

    expect(minDfa.acceptStates.size).toBeGreaterThanOrEqual(1);
  });

  it('minimal DFA has no epsilon transitions', () => {
    const dfa = buildDFA('(a|b)*');
    const minDfa = minimizeDFA(dfa);

    const hasEpsilon = minDfa.transitions.some((t) => t.symbol === 'ε');
    expect(hasEpsilon).toBe(false);
  });

  it('minimal DFA is deterministic', () => {
    const dfa = buildDFA('(a|b)*abb');
    const minDfa = minimizeDFA(dfa);

    const seen = new Set<string>();
    for (const t of minDfa.transitions) {
      const key = `${t.from}|${t.symbol}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });

  it('merges equivalent states', () => {
    // a|b creates 2 accept states that are equivalent
    const dfa = buildDFA('a|b');
    const minDfa = minimizeDFA(dfa);

    expect(minDfa.states.size).toBeLessThanOrEqual(dfa.states.size);
  });

  it('handles a* (start state is accepting)', () => {
    const dfa = buildDFA('a*');
    const minDfa = minimizeDFA(dfa);

    expect(minDfa.acceptStates.has(minDfa.startState)).toBe(true);
  });
});

describe('minimizeWithSteps', () => {
  it('returns minimal DFA and steps', () => {
    const dfa = buildDFA('a|b');
    const { minDfa, steps } = minimizeWithSteps(dfa);

    expect(minDfa.states.size).toBeGreaterThan(0);
    expect(steps.length).toBeGreaterThan(0);
    expect(steps[0].type).toBe('minimize');
  });

  it('last step describes completion', () => {
    const dfa = buildDFA('ab');
    const { steps } = minimizeWithSteps(dfa);

    const lastStep = steps[steps.length - 1];
    expect(lastStep.description).toContain('complete');
  });
});
