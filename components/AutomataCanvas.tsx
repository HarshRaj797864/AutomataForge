'use client';

import { useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  Handle,
  Position,
  type NodeProps,
  BackgroundVariant,
  MarkerType,
  type EdgeProps,
  BaseEdge,
  getBezierPath,
  EdgeLabelRenderer,
} from '@xyflow/react';
import { useAutomataStore } from '../store/automataStore';

// ─── Custom Node Component ──────────────────────────────────────────────────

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
      <div
        className={classes}
        style={data.isAccept ? { outline: '3px solid red', outlineOffset: '2px' } : undefined}
      >
        {data.label}
      </div>
      <Handle type="source" position={Position.Right} style={{ opacity: 0, width: 8, height: 8 }} />
    </>
  );
}

// ─── Custom Edge Component (Self-Loop) ──────────────────────────────────────

interface SelfLoopData {
  isHighlighted: boolean;
  [key: string]: unknown;
}

function SelfLoopEdge({
  id,
  sourceX,
  sourceY,
  label,
  data,
}: EdgeProps<Edge<SelfLoopData>>) {
  const isHL = data?.isHighlighted ?? false;
  const loopRadius = 40;
  const strokeColor = isHL ? 'var(--accent-secondary)' : 'var(--text-muted)';

  // Draw a circular loop above the node.
  // We use Y - 50 because nodes are 100px tall (radius 50)
  const path = `M ${sourceX} ${sourceY - 50}
    C ${sourceX - loopRadius * 2} ${sourceY - 50 - loopRadius * 2.5},
      ${sourceX + loopRadius * 2} ${sourceY - 50 - loopRadius * 2.5},
      ${sourceX} ${sourceY - 50}`;

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        style={{
          stroke: strokeColor,
          strokeWidth: isHL ? 2.5 : 1.5,
          fill: 'none',
        }}
        markerEnd={`url(#self-loop-arrow-${isHL ? 'hl' : 'normal'})`}
      />
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${sourceX}px, ${sourceY - 130}px)`,
              background: 'var(--bg-primary)',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '14px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              color: isHL ? 'var(--accent-secondary)' : 'var(--text-secondary)',
              pointerEvents: 'none',
              border: `1px solid ${isHL ? 'rgba(6, 182, 212, 0.3)' : 'var(--border-subtle)'}`,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

// ─── Custom Standard Edge ───────────────────────────────────────────────────

interface AutomataEdgeData {
  isHighlighted: boolean;
  [key: string]: unknown;
}

function AutomataEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  label,
  data,
}: EdgeProps<Edge<AutomataEdgeData>>) {
  const isHL = data?.isHighlighted ?? false;
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.4,
  });

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: isHL ? 'var(--accent-secondary)' : 'var(--text-muted)',
          strokeWidth: isHL ? 2.5 : 1.5,
        }}
        markerEnd={`url(#arrow-${isHL ? 'hl' : 'normal'})`}
      />
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              background: 'var(--bg-primary)',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 500,
              color: isHL ? 'var(--accent-secondary)' : 'var(--text-secondary)',
              pointerEvents: 'none',
              border: `1px solid ${isHL ? 'rgba(6, 182, 212, 0.3)' : 'var(--border-subtle)'}`,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

// ─── Node & Edge Types ──────────────────────────────────────────────────────

const nodeTypes = {
  automataNode: AutomataNodeComponent,
};

const edgeTypes = {
  automataEdge: AutomataEdgeComponent,
  selfLoop: SelfLoopEdge,
};

// ─── Arrow Marker Defs ──────────────────────────────────────────────────────

function ArrowDefs() {
  return (
    <svg style={{ position: 'absolute', width: 0, height: 0 }}>
      <defs>
        <marker
          id="arrow-normal"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
        </marker>
        <marker
          id="arrow-hl"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-secondary)" />
        </marker>
        <marker
          id="self-loop-arrow-normal"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
        </marker>
        <marker
          id="self-loop-arrow-hl"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-secondary)" />
        </marker>
      </defs>
    </svg>
  );
}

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

function CanvasInner() {
  const { nodes, edges } = useAutomataStore();
  const { fitView } = useReactFlow();

  // Re-adjust camera whenever nodes structurally change (e.g. view mode switch)
  useEffect(() => {
    if (nodes.length > 0) {
      setTimeout(() => {
        fitView({ padding: 0.3, duration: 800 });
      }, 50);
    }
  }, [nodes, fitView]);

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
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        type: e.type || 'automataEdge',
        animated: e.animated,
        data: e.data,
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
          width: 'calc(100% - 40px)',
          height: '100%',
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
      id="automata-canvas-container"
      className="glass-card"
      style={{
        width: 'calc(100% - 40px)',
        height: '100%',
        margin: '0 20px',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <ArrowDefs />
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onInit={onInit}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.2}
        maxZoom={3}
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

export default function AutomataCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
