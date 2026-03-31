import { describe, it, expect } from 'vitest';
import { regexToPostfix } from '../lib/parser';
import { thompsonConstruction, thompsonWithSteps } from '../lib/thompson';
import { subsetConstruction, subsetWithSteps } from '../lib/subset';
import { minimizeDFA, minimizeWithSteps } from '../lib/minimize';
import { simulateString } from '../lib/simulator';

/**
 * Integration tests that verify the complete pipeline:
 *   Regex → Postfix → ε-NFA → DFA → MinDFA → Simulation
 */

function fullPipeline(regex: string) {
  const postfix = regexToPostfix(regex);
  const nfa = thompsonConstruction(postfix);
  const dfa = subsetConstruction(nfa);
  const minDfa = minimizeDFA(dfa);
  return { postfix, nfa, dfa, minDfa };
}

function accepts(regex: string, input: string): boolean {
  const { minDfa } = fullPipeline(regex);
  return simulateString(input, minDfa).result === 'accepted';
}

describe('Full Pipeline Integration', () => {
  it('(a|b)*abb accepts and rejects correctly', () => {
    expect(accepts('(a|b)*abb', 'abb')).toBe(true);
    expect(accepts('(a|b)*abb', 'aabb')).toBe(true);
    expect(accepts('(a|b)*abb', 'bababb')).toBe(true);
    expect(accepts('(a|b)*abb', '')).toBe(false);
    expect(accepts('(a|b)*abb', 'ab')).toBe(false);
    expect(accepts('(a|b)*abb', 'abba')).toBe(false);
  });

  it('a(a|b)*b accepts strings starting with a and ending with b', () => {
    expect(accepts('a(a|b)*b', 'ab')).toBe(true);
    expect(accepts('a(a|b)*b', 'aab')).toBe(true);
    expect(accepts('a(a|b)*b', 'abab')).toBe(true);
    expect(accepts('a(a|b)*b', 'a')).toBe(false);
    expect(accepts('a(a|b)*b', 'b')).toBe(false);
    expect(accepts('a(a|b)*b', 'ba')).toBe(false);
  });

  it('(0|1)*0 accepts binary strings ending in 0', () => {
    expect(accepts('(0|1)*0', '0')).toBe(true);
    expect(accepts('(0|1)*0', '10')).toBe(true);
    expect(accepts('(0|1)*0', '1100')).toBe(true);
    expect(accepts('(0|1)*0', '1')).toBe(false);
    expect(accepts('(0|1)*0', '01')).toBe(false);
    expect(accepts('(0|1)*0', '')).toBe(false);
  });

  it('a?b+c* handles optional, plus, and star', () => {
    expect(accepts('a?b+c*', 'b')).toBe(true);
    expect(accepts('a?b+c*', 'ab')).toBe(true);
    expect(accepts('a?b+c*', 'bcc')).toBe(true);
    expect(accepts('a?b+c*', 'abbc')).toBe(true);
    expect(accepts('a?b+c*', 'a')).toBe(false);
    expect(accepts('a?b+c*', 'c')).toBe(false);
    expect(accepts('a?b+c*', '')).toBe(false);
  });
});

describe('Pipeline State Counts', () => {
  it('NFA always has more states than DFA for complex regex', () => {
    const { nfa, dfa } = fullPipeline('(a|b)*abb');
    expect(nfa.states.size).toBeGreaterThan(dfa.states.size);
  });

  it('MinDFA has <= states compared to DFA', () => {
    const { dfa, minDfa } = fullPipeline('(a|b)*abb');
    expect(minDfa.states.size).toBeLessThanOrEqual(dfa.states.size);
  });

  it('NFA has epsilon transitions, DFA does not', () => {
    const { nfa, dfa } = fullPipeline('a|b');
    const nfaHasEpsilon = nfa.transitions.some((t) => t.symbol === 'ε');
    const dfaHasEpsilon = dfa.transitions.some((t) => t.symbol === 'ε');
    expect(nfaHasEpsilon).toBe(true);
    expect(dfaHasEpsilon).toBe(false);
  });
});

describe('Step Recording Integration', () => {
  it('produces combined steps from all phases', () => {
    const postfix = regexToPostfix('(a|b)*abb');
    const { nfa, steps: tSteps } = thompsonWithSteps(postfix);
    const { dfa, steps: sSteps } = subsetWithSteps(nfa);
    const { steps: mSteps } = minimizeWithSteps(dfa);

    const allSteps = [...tSteps, ...sSteps, ...mSteps];
    expect(allSteps.length).toBeGreaterThan(5);

    // Check step types are in correct order
    const types = allSteps.map((s) => s.type);
    const firstSubset = types.indexOf('subset');
    const lastThompson = types.lastIndexOf('thompson');
    expect(firstSubset).toBeGreaterThan(lastThompson);
  });
});
