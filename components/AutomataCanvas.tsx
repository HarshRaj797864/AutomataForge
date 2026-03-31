'use client';

import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  Handle,
  Position,
  type NodeProps,
  BackgroundVariant,
} from '@xyflow/react';
import { useAutomataStore } from '../store/automataStore';

// ─── Custom Node Component ──────────────────────────────────────────────────

interface AutomataNodeData {
  label: string;
  isStart: boolean;
  isAccept: boolean;
  isHighlighted: boolean;
  isActive: boolean;
  [key: string]: unknown;
}

function AutomataNodeComponent({ data }: NodeProps<Node<AutomataNodeData>>) {
  const classes = [
    'automata-node',
    data.isStart ? 'start-state' : '',
    data.isAccept ? 'accept-state' : '',
    data.isHighlighted ? 'highlighted' : '',
    data.isActive ? 'active' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <Handle type="target" position={Position.Left} style={{ opacity: 0, width: 8, height: 8 }} />
      <div className={classes}>
        {data.label}
      </div>
      <Handle type="source" position={Position.Right} style={{ opacity: 0, width: 8, height: 8 }} />
    </>
  );
}

// ─── Node Types ─────────────────────────────────────────────────────────────

const nodeTypes = {
  automataNode: AutomataNodeComponent,
};

// ─── Empty State ────────────────────────────────────────────────────────────

function EmptyCanvas() {
  return (
    <div className="empty-canvas">
      <div className="empty-canvas-icon">⊗</div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '4px' }}>
          No automaton yet
        </p>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Enter a regex above and click <strong>Compile</strong> to visualize
        </p>
      </div>
    </div>
  );
}

// ─── Main Canvas ────────────────────────────────────────────────────────────

export default function AutomataCanvas() {
  const { nodes, edges } = useAutomataStore();

  const flowNodes = useMemo(
    () =>
      nodes.map((n) => ({
        ...n,
        type: n.type || 'automataNode',
      })) as Node[],
    [nodes]
  );

  const flowEdges = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        style: {
          stroke: e.data?.isHighlighted ? 'var(--accent-secondary)' : 'var(--text-muted)',
          strokeWidth: e.data?.isHighlighted ? 2.5 : 1.5,
        },
        labelStyle: {
          fill: 'var(--text-secondary)',
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: 'var(--bg-primary)',
          fillOpacity: 0.9,
        },
        labelBgPadding: [6, 4] as [number, number],
        labelBgBorderRadius: 4,
        markerEnd: {
          type: 'arrowclosed' as const,
          color: e.data?.isHighlighted ? 'var(--accent-secondary)' : 'var(--text-muted)',
          width: 16,
          height: 16,
        },
      })) as Edge[],
    [edges]
  );

  const onInit = useCallback(() => {
    // React Flow initialized
  }, []);

  if (nodes.length === 0) {
    return (
      <div
        className="glass-card"
        style={{
          flex: 1,
          margin: '0 20px',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <EmptyCanvas />
      </div>
    );
  }

  return (
    <div
      className="glass-card"
      style={{
        flex: 1,
        margin: '0 20px',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onInit={onInit}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.3}
        maxZoom={2}
        attributionPosition="bottom-left"
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--border-subtle)"
        />
        <Controls
          showInteractive={false}
          style={{ bottom: 16, left: 16 }}
        />
        <MiniMap
          nodeColor={() => 'var(--accent-primary)'}
          maskColor="rgba(10, 11, 16, 0.7)"
          style={{ bottom: 16, right: 16, width: 140, height: 90 }}
        />
      </ReactFlow>
    </div>
  );
}
