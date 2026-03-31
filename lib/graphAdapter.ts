/**
 * graphAdapter.ts — Converts NFA/DFA → React Flow node/edge format
 *
 * This module bridges the gap between the automata data structures
 * and the React Flow visualization library.
 */

import dagre from 'dagre';
import type { NFA, DFA, AutomataNode, AutomataEdge } from '../types/automata';

const NODE_WIDTH = 100;
const NODE_HEIGHT = 100;

/**
 * Apply Dagre auto-layout to a set of nodes and edges.
 * Arranges the graph left-to-right with proper spacing.
 */
function applyDagreLayout(
  nodes: AutomataNode[],
  edges: AutomataEdge[],
  direction: 'LR' | 'TB' = 'LR'
): AutomataNode[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction,
    nodesep: 80,
    ranksep: 110,
    edgesep: 100,
    marginx: 100,
    marginy: 100,
  });

  nodes.forEach((node) => {
    // Calculate approximate width: 76px base + ~12px per character.
    // This allows wide '{q1,q2,q4}' labels to route edges correctly.
    const labelLen = node.data.label ? String(node.data.label).length : 0;
    const dynWidth = Math.max(NODE_WIDTH, 76 + labelLen * 12);
    g.setNode(node.id, { width: dynWidth, height: NODE_HEIGHT });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  return nodes.map((node) => {
    const dagreNode = g.node(node.id);
    const labelLen = node.data.label ? String(node.data.label).length : 0;
    const dynWidth = Math.max(NODE_WIDTH, 76 + labelLen * 12);
    
    return {
      ...node,
      position: {
        x: dagreNode.x - dynWidth / 2,
        y: dagreNode.y - NODE_HEIGHT / 2,
      },
    };
  });
}

/**
 * Convert an NFA or DFA into React Flow nodes and edges.
 *
 * @param automaton - The NFA or DFA to convert
 * @param highlightedStates - Optional set of state IDs to highlight
 * @param highlightedTransitions - Optional transitions to highlight
 * @param activeState - Optional single active state (for simulation)
 * @returns Object containing React Flow compatible nodes and edges
 */
export function automatonToGraph(
  automaton: NFA | DFA,
  highlightedStates?: Set<string>,
  highlightedTransitions?: Array<{ from: string; to: string; symbol: string }>,
  activeState?: string
): { nodes: AutomataNode[]; edges: AutomataEdge[] } {
  const nodes: AutomataNode[] = [];
  const edges: AutomataEdge[] = [];

  // Build nodes from states
  automaton.states.forEach((stateId) => {
    const state = automaton.stateMap.get(stateId);
    if (!state) return;

    nodes.push({
      id: state.id,
      type: 'automataNode',
      position: { x: 0, y: 0 }, // Will be set by dagre
      data: {
        label: state.label,
        isStart: state.isStart,
        isAccept: state.isAccept,
        isHighlighted: highlightedStates?.has(state.id) ?? false,
        isActive: activeState === state.id,
      },
    });
  });

  // Group transitions by (source, target) to merge edge labels
  const edgeMap = new Map<string, { symbols: string[]; isHighlighted: boolean }>();

  automaton.transitions.forEach((t) => {
    const key = `${t.from}->${t.to}`;
    const isHL = highlightedTransitions?.some(
      (ht) => ht.from === t.from && ht.to === t.to && ht.symbol === t.symbol
    ) ?? false;

    if (edgeMap.has(key)) {
      const existing = edgeMap.get(key)!;
      existing.symbols.push(t.symbol);
      existing.isHighlighted = existing.isHighlighted || isHL;
    } else {
      edgeMap.set(key, { symbols: [t.symbol], isHighlighted: isHL });
    }
  });

  edgeMap.forEach((value, key) => {
    const [source, target] = key.split('->');
    const label = value.symbols.join(', ');
    const isSelfLoop = source === target;

    edges.push({
      id: `edge-${key}`,
      source,
      target,
      label,
      type: isSelfLoop ? 'selfLoop' : 'automataEdge',
      animated: value.isHighlighted,
      data: {
        isHighlighted: value.isHighlighted,
      },
    });
  });

  // Apply layout
  const layoutedNodes = applyDagreLayout(nodes, edges);

  return { nodes: layoutedNodes, edges };
}
