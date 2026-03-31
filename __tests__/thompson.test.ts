import { describe, it, expect } from 'vitest';
import {
  thompsonConstruction,
  thompsonWithSteps,
  resetStateCounter,
  createCharNFA,
  union,
  concat,
  kleeneStar,
  oneOrMore,
  optional,
} from '../lib/thompson';

describe('createCharNFA', () => {
  it('creates NFA with 2 states and 1 transition', () => {
    resetStateCounter();
    const nfa = createCharNFA('a');
    expect(nfa.states.size).toBe(2);
    expect(nfa.transitions.length).toBe(1);
    expect(nfa.transitions[0].symbol).toBe('a');
    expect(nfa.alphabet.has('a')).toBe(true);
  });

  it('sets start and accept correctly', () => {
    resetStateCounter();
    const nfa = createCharNFA('x');
    expect(nfa.stateMap.get(nfa.startState)?.isStart).toBe(true);
    const acceptId = [...nfa.acceptStates][0];
    expect(nfa.stateMap.get(acceptId)?.isAccept).toBe(true);
  });
});

describe('union', () => {
  it('creates NFA with new start and accept states', () => {
    resetStateCounter();
    const a = createCharNFA('a');
    const b = createCharNFA('b');
    const result = union(a, b);

    // 2 original + 2 original + 2 new = 6
    expect(result.states.size).toBe(6);
    expect(result.acceptStates.size).toBe(1);

    // Should have epsilon transitions from new start
    const startEpsilons = result.transitions.filter(
      (t) => t.from === result.startState && t.symbol === 'ε'
    );
    expect(startEpsilons.length).toBe(2);
  });
});

describe('concat', () => {
  it('connects two NFAs via epsilon transition', () => {
    resetStateCounter();
    const a = createCharNFA('a');
    const b = createCharNFA('b');
    const result = concat(a, b);

    // 4 states total (no new states, just bridge)
    expect(result.states.size).toBe(4);

    // Should have original transitions plus bridge epsilon
    const epsilons = result.transitions.filter((t) => t.symbol === 'ε');
    expect(epsilons.length).toBe(1);
  });
});

describe('kleeneStar', () => {
  it('creates NFA with loop-back and skip transitions', () => {
    resetStateCounter();
    const a = createCharNFA('a');
    const result = kleeneStar(a);

    // 2 original + 2 new = 4
    expect(result.states.size).toBe(4);

    // Should allow skipping (start → accept) and looping (accept → old start)
    const startEpsilons = result.transitions.filter(
      (t) => t.from === result.startState && t.symbol === 'ε'
    );
    expect(startEpsilons.length).toBe(2); // to old start + to accept
  });
});

describe('oneOrMore', () => {
  it('creates NFA that requires at least one match', () => {
    resetStateCounter();
    const a = createCharNFA('a');
    const result = oneOrMore(a);

    expect(result.states.size).toBe(4);

    // Should NOT have start→accept skip (unlike kleene star)
    const startToAccept = result.transitions.filter(
      (t) =>
        t.from === result.startState &&
        [...result.acceptStates].includes(t.to) &&
        t.symbol === 'ε'
    );
    expect(startToAccept.length).toBe(0);
  });
});

describe('optional', () => {
  it('creates NFA that can skip the pattern', () => {
    resetStateCounter();
    const a = createCharNFA('a');
    const result = optional(a);

    expect(result.states.size).toBe(4);

    // Should have start→accept skip
    const startToAccept = result.transitions.filter(
      (t) =>
        t.from === result.startState &&
        [...result.acceptStates].includes(t.to) &&
        t.symbol === 'ε'
    );
    expect(startToAccept.length).toBe(1);
  });
});

describe('thompsonConstruction', () => {
  it('builds NFA for single character', () => {
    const nfa = thompsonConstruction('a');
    expect(nfa.states.size).toBe(2);
    expect(nfa.transitions.length).toBe(1);
  });

  it('builds NFA for ab·', () => {
    const nfa = thompsonConstruction('ab·');
    expect(nfa.states.size).toBe(4);
    expect(nfa.acceptStates.size).toBe(1);
  });

  it('builds NFA for ab|', () => {
    const nfa = thompsonConstruction('ab|');
    expect(nfa.states.size).toBe(6);
  });

  it('builds NFA for a*', () => {
    const nfa = thompsonConstruction('a*');
    expect(nfa.states.size).toBe(4);
  });

  it('builds NFA for (a|b)*abb postfix: ab|*a·b·b·', () => {
    const nfa = thompsonConstruction('ab|*a·b·b·');
    expect(nfa.states.size).toBeGreaterThan(0);
    expect(nfa.acceptStates.size).toBe(1);
    expect(nfa.alphabet.has('a')).toBe(true);
    expect(nfa.alphabet.has('b')).toBe(true);
  });

  it('throws on invalid postfix', () => {
    expect(() => thompsonConstruction('··')).toThrow();
  });
});

describe('thompsonWithSteps', () => {
  it('returns NFA and step snapshots', () => {
    const { nfa, steps } = thompsonWithSteps('ab·');
    expect(nfa.states.size).toBe(4);
    expect(steps.length).toBe(3); // char a, char b, concat
    expect(steps[0].type).toBe('thompson');
  });

  it('step descriptions are meaningful', () => {
    const { steps } = thompsonWithSteps('ab|*');
    expect(steps[0].description).toContain("'a'");
    expect(steps[1].description).toContain("'b'");
    expect(steps[2].description).toContain('Union');
    expect(steps[3].description).toContain('Kleene');
  });
});
