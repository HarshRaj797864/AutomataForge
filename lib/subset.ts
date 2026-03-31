/**
 * subset.ts — ε-NFA → DFA (Subset Construction)
 *
 * The subset construction (a.k.a. powerset construction) converts an ε-NFA
 * to an equivalent DFA where each DFA state represents a SET of NFA states.
 *
 * Key operations:
 *   - ε-closure(T): From a set of states T, find all states reachable via ε-transitions
 *   - move(T, a): From a set of states T, find all states reachable on input symbol 'a'
 *
 * Algorithm:
 *   1. Start DFA state = ε-closure({NFA start state})
 *   2. Worklist: while there are unprocessed DFA states:
 *      - For each input symbol 'a':
 *        - Compute move(current, a), then ε-closure of that
 *        - If this is a new DFA state, add it to the worklist
 *        - Add transition current --a--> new state
 *   3. A DFA state is accepting if it contains any NFA accept state
 */

import type { NFA, DFA, State, Transition, StepSnapshot } from '../types/automata';

/**
 * Compute the ε-closure of a set of NFA states.
 *
 * Starting from the given states, follow ALL ε-transitions recursively
 * to find every state reachable without consuming any input.
 *
 * Uses BFS (breadth-first search) with a worklist.
 */
export function epsilonClosure(states: Set<string>, nfa: NFA): Set<string> {
  const closure = new Set(states);
  const worklist = [...states];

  while (worklist.length > 0) {
    const current = worklist.pop()!;

    // Find all ε-transitions from current state
    for (const t of nfa.transitions) {
      if (t.from === current && t.symbol === 'ε' && !closure.has(t.to)) {
        closure.add(t.to);
        worklist.push(t.to);
      }
    }
  }

  return closure;
}

/**
 * Compute the move operation: from a set of states, find all states
 * reachable on a given input symbol (NOT epsilon).
 */
export function move(states: Set<string>, symbol: string, nfa: NFA): Set<string> {
  const result = new Set<string>();

  for (const t of nfa.transitions) {
    if (states.has(t.from) && t.symbol === symbol) {
      result.add(t.to);
    }
  }

  return result;
}

/** Convert a set of state IDs to a canonical sorted string key */
function setToKey(stateSet: Set<string>): string {
  return [...stateSet].sort().join(',');
}

/** Generate a readable label for a DFA state (set of NFA states) */
function setToLabel(stateSet: Set<string>): string {
  const sorted = [...stateSet].sort((a, b) => {
    const numA = parseInt(a.replace('q', ''));
    const numB = parseInt(b.replace('q', ''));
    return numA - numB;
  });
  return `{${sorted.join(',')}}`;
}

/**
 * Convert an ε-NFA to a DFA using the subset construction algorithm.
 */
export function subsetConstruction(nfa: NFA): DFA {
  // Step 1: Compute initial DFA state = ε-closure({start})
  const startClosure = epsilonClosure(new Set([nfa.startState]), nfa);
  const startKey = setToKey(startClosure);

  // Maps: canonical key → DFA state ID
  const keyToId = new Map<string, string>();
  // Maps: DFA state ID → set of NFA states it represents
  const idToNFAStates = new Map<string, Set<string>>();

  let dfaStateCounter = 0;
  const dfaStates = new Set<string>();
  const dfaTransitions: Transition[] = [];
  const dfaStateMap = new Map<string, State>();

  // Create the start DFA state
  const startId = `D${dfaStateCounter++}`;
  keyToId.set(startKey, startId);
  idToNFAStates.set(startId, startClosure);
  dfaStates.add(startId);

  // Check if start state is accepting
  const startIsAccept = hasAcceptState(startClosure, nfa);
  dfaStateMap.set(startId, {
    id: startId,
    label: startId.replace('D', 'q'),
    isStart: true,
    isAccept: startIsAccept,
  });

  // Step 2: Worklist algorithm
  const worklist: string[] = [startId];
  const alphabet = nfa.alphabet;

  while (worklist.length > 0) {
    const currentId = worklist.shift()!;
    const currentNFAStates = idToNFAStates.get(currentId)!;

    // For each symbol in the alphabet
    for (const symbol of alphabet) {
      // Compute move, then ε-closure
      const moveResult = move(currentNFAStates, symbol, nfa);

      if (moveResult.size === 0) continue; // Dead state — skip (or you could add a trap state)

      const closureResult = epsilonClosure(moveResult, nfa);
      const key = setToKey(closureResult);

      let targetId: string;

      if (keyToId.has(key)) {
        // Already discovered this DFA state
        targetId = keyToId.get(key)!;
      } else {
        // New DFA state
        targetId = `D${dfaStateCounter++}`;
        keyToId.set(key, targetId);
        idToNFAStates.set(targetId, closureResult);
        dfaStates.add(targetId);

        const isAccept = hasAcceptState(closureResult, nfa);
        dfaStateMap.set(targetId, {
          id: targetId,
          label: targetId.replace('D', 'q'),
          isStart: false,
          isAccept,
        });

        worklist.push(targetId);
      }

      // Add transition
      dfaTransitions.push({
        from: currentId,
        to: targetId,
        symbol,
      });
    }
  }

  return {
    states: dfaStates,
    alphabet,
    transitions: dfaTransitions,
    startState: startId,
    acceptStates: new Set(
      [...dfaStates].filter((id) => dfaStateMap.get(id)?.isAccept)
    ),
    stateMap: dfaStateMap,
  };
}

/** Check if a set of NFA states contains any accept state */
function hasAcceptState(nfaStates: Set<string>, nfa: NFA): boolean {
  for (const s of nfaStates) {
    if (nfa.acceptStates.has(s)) return true;
  }
  return false;
}

/**
 * Subset construction with step-by-step snapshots for animation.
 */
export function subsetWithSteps(nfa: NFA): { dfa: DFA; steps: StepSnapshot[] } {
  const steps: StepSnapshot[] = [];
  let stepIndex = 0;

  // Step 1: initial ε-closure
  const startClosure = epsilonClosure(new Set([nfa.startState]), nfa);
  const startKey = setToKey(startClosure);

  const keyToId = new Map<string, string>();
  const idToNFAStates = new Map<string, Set<string>>();

  let dfaStateCounter = 0;
  const dfaStates = new Set<string>();
  const dfaTransitions: Transition[] = [];
  const dfaStateMap = new Map<string, State>();

  const startId = `D${dfaStateCounter++}`;
  keyToId.set(startKey, startId);
  idToNFAStates.set(startId, startClosure);
  dfaStates.add(startId);

  const startIsAccept = hasAcceptState(startClosure, nfa);
  dfaStateMap.set(startId, {
    id: startId,
    label: startId.replace('D', 'q'),
    isStart: true,
    isAccept: startIsAccept,
  });

  // Record initial step
  steps.push({
    stepIndex: stepIndex++,
    type: 'subset',
    description: `ε-closure of start state {${nfa.startState}} = ${setToLabel(startClosure)}. This is DFA state ${startId}.`,
    highlightedStates: new Set(startClosure),
    highlightedTransitions: [],
    automaton: buildPartialDFA(dfaStates, dfaTransitions, dfaStateMap, startId),
  });

  const worklist: string[] = [startId];
  const alphabet = nfa.alphabet;

  while (worklist.length > 0) {
    const currentId = worklist.shift()!;
    const currentNFAStates = idToNFAStates.get(currentId)!;

    for (const symbol of alphabet) {
      const moveResult = move(currentNFAStates, symbol, nfa);

      if (moveResult.size === 0) continue;

      const closureResult = epsilonClosure(moveResult, nfa);
      const key = setToKey(closureResult);

      let targetId: string;
      let isNew = false;

      if (keyToId.has(key)) {
        targetId = keyToId.get(key)!;
      } else {
        targetId = `D${dfaStateCounter++}`;
        keyToId.set(key, targetId);
        idToNFAStates.set(targetId, closureResult);
        dfaStates.add(targetId);

        const isAccept = hasAcceptState(closureResult, nfa);
        dfaStateMap.set(targetId, {
          id: targetId,
          label: targetId.replace('D', 'q'),
          isStart: false,
          isAccept,
        });

        worklist.push(targetId);
        isNew = true;
      }

      dfaTransitions.push({
        from: currentId,
        to: targetId,
        symbol,
      });

      steps.push({
        stepIndex: stepIndex++,
        type: 'subset',
        description: `move(${dfaStateMap.get(currentId)!.label}, '${symbol}') → ε-closure = ${setToLabel(closureResult)}${isNew ? ` (NEW state ${targetId})` : ` (existing ${targetId})`}`,
        highlightedStates: new Set([currentId, targetId]),
        highlightedTransitions: [{ from: currentId, to: targetId, symbol }],
        automaton: buildPartialDFA(dfaStates, dfaTransitions, dfaStateMap, startId),
      });
    }
  }

  const dfa: DFA = {
    states: dfaStates,
    alphabet,
    transitions: dfaTransitions,
    startState: startId,
    acceptStates: new Set(
      [...dfaStates].filter((id) => dfaStateMap.get(id)?.isAccept)
    ),
    stateMap: dfaStateMap,
  };

  return { dfa, steps };
}

/** Build a partial DFA object for step snapshots */
function buildPartialDFA(
  states: Set<string>,
  transitions: Transition[],
  stateMap: Map<string, State>,
  startState: string
): DFA {
  return {
    states: new Set(states),
    alphabet: new Set<string>(),
    transitions: [...transitions],
    startState,
    acceptStates: new Set(
      [...states].filter((id) => stateMap.get(id)?.isAccept)
    ),
    stateMap: new Map(stateMap),
  };
}
