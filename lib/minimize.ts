/**
 * minimize.ts — DFA → Minimal DFA (Table-Filling / Myhill-Nerode)
 *
 * The table-filling algorithm identifies pairs of equivalent (indistinguishable)
 * states and merges them to produce the minimal DFA.
 *
 * Algorithm:
 *   1. Remove unreachable states
 *   2. Create a table of all state pairs (p, q) where p < q
 *   3. Mark all (accept, non-accept) pairs as distinguishable
 *   4. Repeat until no new pairs are marked:
 *      - For each unmarked pair (p, q):
 *        - For each input symbol 'a':
 *          - Let r = δ(p, a), s = δ(q, a)
 *          - If (r, s) is marked → mark (p, q)
 *   5. Merge all unmarked pairs into single states
 *   6. Build the new minimal DFA
 */

import type { DFA, State, Transition, StepSnapshot } from '../types/automata';

/**
 * Find the transition target: δ(state, symbol)
 * Returns null if no transition exists (dead state).
 */
function getTransitionTarget(
  stateId: string,
  symbol: string,
  transitions: Transition[]
): string | null {
  for (const t of transitions) {
    if (t.from === stateId && t.symbol === symbol) {
      return t.to;
    }
  }
  return null;
}

/**
 * Remove unreachable states from a DFA.
 * Uses BFS from the start state.
 */
function removeUnreachable(dfa: DFA): DFA {
  const reachable = new Set<string>();
  const worklist = [dfa.startState];
  reachable.add(dfa.startState);

  while (worklist.length > 0) {
    const current = worklist.pop()!;
    for (const t of dfa.transitions) {
      if (t.from === current && !reachable.has(t.to)) {
        reachable.add(t.to);
        worklist.push(t.to);
      }
    }
  }

  // Filter to only reachable states
  const newStates = new Set([...dfa.states].filter((s) => reachable.has(s)));
  const newTransitions = dfa.transitions.filter(
    (t) => reachable.has(t.from) && reachable.has(t.to)
  );
  const newAcceptStates = new Set(
    [...dfa.acceptStates].filter((s) => reachable.has(s))
  );
  const newStateMap = new Map<string, State>();
  for (const s of newStates) {
    const state = dfa.stateMap.get(s);
    if (state) newStateMap.set(s, state);
  }

  return {
    states: newStates,
    alphabet: dfa.alphabet,
    transitions: newTransitions,
    startState: dfa.startState,
    acceptStates: newAcceptStates,
    stateMap: newStateMap,
  };
}

/**
 * Create a canonical key for a pair of states (order-independent).
 */
function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/**
 * Add a dead/trap state to handle missing transitions.
 * This ensures every state has a transition for every symbol.
 */
function addDeadState(dfa: DFA): DFA {
  const deadId = '__dead__';
  let needsDead = false;

  const states = new Set(dfa.states);
  const transitions = [...dfa.transitions];
  const stateMap = new Map(dfa.stateMap);

  // Check each state × symbol combination
  for (const stateId of states) {
    for (const symbol of dfa.alphabet) {
      const target = getTransitionTarget(stateId, symbol, transitions);
      if (target === null) {
        needsDead = true;
        transitions.push({ from: stateId, to: deadId, symbol });
      }
    }
  }

  if (needsDead) {
    states.add(deadId);
    stateMap.set(deadId, {
      id: deadId,
      label: '∅',
      isStart: false,
      isAccept: false,
    });

    // Dead state loops back to itself on all symbols
    for (const symbol of dfa.alphabet) {
      transitions.push({ from: deadId, to: deadId, symbol });
    }
  }

  return {
    states,
    alphabet: dfa.alphabet,
    transitions,
    startState: dfa.startState,
    acceptStates: new Set(dfa.acceptStates),
    stateMap,
  };
}

/**
 * Minimize a DFA using the table-filling (Myhill-Nerode) algorithm.
 */
export function minimizeDFA(dfa: DFA): DFA {
  // Step 0: Remove unreachable states and add dead state
  let workingDFA = removeUnreachable(dfa);
  workingDFA = addDeadState(workingDFA);

  const stateList = [...workingDFA.states];

  // If only one state, it's already minimal
  if (stateList.length <= 1) {
    return workingDFA;
  }

  // Step 1: Build the distinguishability table
  const marked = new Set<string>();

  // Step 2: Initially mark (accept, non-accept) pairs
  for (let i = 0; i < stateList.length; i++) {
    for (let j = i + 1; j < stateList.length; j++) {
      const p = stateList[i];
      const q = stateList[j];
      const pAccept = workingDFA.acceptStates.has(p);
      const qAccept = workingDFA.acceptStates.has(q);

      if (pAccept !== qAccept) {
        marked.add(pairKey(p, q));
      }
    }
  }

  // Step 3: Iterate until no new pairs are marked
  let changed = true;
  while (changed) {
    changed = false;

    for (let i = 0; i < stateList.length; i++) {
      for (let j = i + 1; j < stateList.length; j++) {
        const p = stateList[i];
        const q = stateList[j];
        const key = pairKey(p, q);

        if (marked.has(key)) continue; // Already distinguished

        // Check each symbol
        for (const symbol of workingDFA.alphabet) {
          const pTarget = getTransitionTarget(p, symbol, workingDFA.transitions);
          const qTarget = getTransitionTarget(q, symbol, workingDFA.transitions);

          if (pTarget === null || qTarget === null) continue;
          if (pTarget === qTarget) continue; // Same target — not distinguishable by this symbol

          const targetKey = pairKey(pTarget, qTarget);
          if (marked.has(targetKey)) {
            marked.add(key);
            changed = true;
            break;
          }
        }
      }
    }
  }

  // Step 4: Merge unmarked (equivalent) pairs
  // Find equivalence classes using Union-Find
  const parent = new Map<string, string>();

  function find(x: string): string {
    if (!parent.has(x)) parent.set(x, x);
    if (parent.get(x) !== x) {
      parent.set(x, find(parent.get(x)!));
    }
    return parent.get(x)!;
  }

  function unionUF(a: string, b: string): void {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent.set(rb, ra);
    }
  }

  // Initialize
  for (const s of stateList) {
    parent.set(s, s);
  }

  // Merge equivalent states
  for (let i = 0; i < stateList.length; i++) {
    for (let j = i + 1; j < stateList.length; j++) {
      const p = stateList[i];
      const q = stateList[j];
      if (!marked.has(pairKey(p, q))) {
        unionUF(p, q);
      }
    }
  }

  // Step 5: Build the minimal DFA
  const representativeToStates = new Map<string, string[]>();
  for (const s of stateList) {
    const rep = find(s);
    if (!representativeToStates.has(rep)) {
      representativeToStates.set(rep, []);
    }
    representativeToStates.get(rep)!.push(s);
  }

  // Create new minimal states
  const minStates = new Set<string>();
  const minStateMap = new Map<string, State>();
  const minTransitions: Transition[] = [];
  const minAcceptStates = new Set<string>();
  let minStartState = '';

  let minCounter = 0;
  const repToMinId = new Map<string, string>();

  for (const [rep, members] of representativeToStates) {
    // Skip dead states in the output if they have no useful transitions
    const isDeadState = members.includes('__dead__') && members.length === 1;

    const minId = `M${minCounter++}`;
    repToMinId.set(rep, minId);
    minStates.add(minId);

    // Build label from members (excluding dead state marker)
    const memberLabels = members
      .filter((m) => m !== '__dead__')
      .map((m) => workingDFA.stateMap.get(m)?.label ?? m);
    const label = memberLabels.length > 0 ? memberLabels.join('/') : '∅';

    const isStart = members.includes(workingDFA.startState);
    const isAccept = members.some((m) => workingDFA.acceptStates.has(m));

    if (isStart) minStartState = minId;
    if (isAccept) minAcceptStates.add(minId);

    minStateMap.set(minId, {
      id: minId,
      label: isDeadState ? '∅' : minId.replace('M', 'q'),
      isStart,
      isAccept,
    });
  }

  // Add transitions (deduplicated)
  const seenTransitions = new Set<string>();
  for (const t of workingDFA.transitions) {
    const fromRep = find(t.from);
    const toRep = find(t.to);
    const fromMin = repToMinId.get(fromRep)!;
    const toMin = repToMinId.get(toRep)!;

    const transKey = `${fromMin}-${t.symbol}-${toMin}`;
    if (!seenTransitions.has(transKey)) {
      seenTransitions.add(transKey);
      minTransitions.push({ from: fromMin, to: toMin, symbol: t.symbol });
    }
  }

  // Remove dead state if it's isolated (only self-loops)
  const deadRep = find('__dead__');
  const deadMinId = repToMinId.get(deadRep);
  if (deadMinId) {
    const hasIncoming = minTransitions.some(
      (t) => t.to === deadMinId && t.from !== deadMinId
    );
    if (!hasIncoming) {
      // Dead state is unreachable — remove it
      minStates.delete(deadMinId);
      minStateMap.delete(deadMinId);
      const filteredTransitions = minTransitions.filter(
        (t) => t.from !== deadMinId && t.to !== deadMinId
      );
      minTransitions.length = 0;
      minTransitions.push(...filteredTransitions);
    }
  }

  return {
    states: minStates,
    alphabet: dfa.alphabet,
    transitions: minTransitions,
    startState: minStartState,
    acceptStates: minAcceptStates,
    stateMap: minStateMap,
  };
}

/**
 * Minimize with step-by-step snapshots for animation.
 */
export function minimizeWithSteps(dfa: DFA): { minDfa: DFA; steps: StepSnapshot[] } {
  const steps: StepSnapshot[] = [];
  let stepIndex = 0;

  // Step 0: Remove unreachable
  let workingDFA = removeUnreachable(dfa);

  steps.push({
    stepIndex: stepIndex++,
    type: 'minimize',
    description: `Removed unreachable states. ${workingDFA.states.size} states remaining.`,
    highlightedStates: new Set(workingDFA.states),
    highlightedTransitions: [],
    automaton: workingDFA,
  });

  workingDFA = addDeadState(workingDFA);
  const stateList = [...workingDFA.states];

  // Step 1: Mark (accept, non-accept) pairs
  const marked = new Set<string>();
  let initialMarks = 0;

  for (let i = 0; i < stateList.length; i++) {
    for (let j = i + 1; j < stateList.length; j++) {
      const p = stateList[i];
      const q = stateList[j];
      if (workingDFA.acceptStates.has(p) !== workingDFA.acceptStates.has(q)) {
        marked.add(pairKey(p, q));
        initialMarks++;
      }
    }
  }

  steps.push({
    stepIndex: stepIndex++,
    type: 'minimize',
    description: `Initially marked ${initialMarks} pairs as distinguishable (accept vs non-accept).`,
    highlightedStates: workingDFA.acceptStates,
    highlightedTransitions: [],
    automaton: workingDFA,
  });

  // Step 2: Iterate
  let changed = true;
  let iteration = 0;
  while (changed) {
    changed = false;
    let newMarks = 0;

    for (let i = 0; i < stateList.length; i++) {
      for (let j = i + 1; j < stateList.length; j++) {
        const p = stateList[i];
        const q = stateList[j];
        const key = pairKey(p, q);
        if (marked.has(key)) continue;

        for (const symbol of workingDFA.alphabet) {
          const pTarget = getTransitionTarget(p, symbol, workingDFA.transitions);
          const qTarget = getTransitionTarget(q, symbol, workingDFA.transitions);
          if (pTarget === null || qTarget === null) continue;
          if (pTarget === qTarget) continue;

          if (marked.has(pairKey(pTarget, qTarget))) {
            marked.add(key);
            changed = true;
            newMarks++;
            break;
          }
        }
      }
    }

    iteration++;
    if (newMarks > 0) {
      steps.push({
        stepIndex: stepIndex++,
        type: 'minimize',
        description: `Iteration ${iteration}: marked ${newMarks} additional pairs as distinguishable.`,
        highlightedStates: new Set<string>(),
        highlightedTransitions: [],
        automaton: workingDFA,
      });
    }
  }

  // Step 3: Build minimal DFA
  const minDfa = minimizeDFA(dfa);

  steps.push({
    stepIndex: stepIndex++,
    type: 'minimize',
    description: `Minimization complete: merged equivalent states. ${minDfa.states.size} states in minimal DFA.`,
    highlightedStates: new Set(minDfa.states),
    highlightedTransitions: [],
    automaton: minDfa,
  });

  return { minDfa, steps };
}
