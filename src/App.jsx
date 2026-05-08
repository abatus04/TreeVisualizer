import React, { useState, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './App.css';
import TreeNode from './TreeNode';

const nodeTypes = { treeNode: TreeNode };

const INITIAL_TREE = {
  id: 'root',
  label: 'Root',
  meta: 'Level 0 · Root Node',
  children: [
    {
      id: 'A',
      label: 'A',
      meta: 'Level 1 · Branch A',
      children: [
        { id: 'A1', label: 'A1', meta: 'Level 2 · Subtree', children: [
          { id: 'A1a', label: 'A1a', meta: 'Level 3 · Leaf', children: [] },
          { id: 'A1b', label: 'A1b', meta: 'Level 3 · Leaf', children: [] },
        ]},
        { id: 'A2', label: 'A2', meta: 'Level 2 · Subtree', children: [
          { id: 'A2a', label: 'A2a', meta: 'Level 3 · Leaf', children: [] },
        ]},
        { id: 'A3', label: 'A3', meta: 'Level 2 · Leaf', children: [] },
      ],
    },
    {
      id: 'B',
      label: 'B',
      meta: 'Level 1 · Branch B',
      children: [
        { id: 'B1', label: 'B1', meta: 'Level 2 · Subtree', children: [
          { id: 'B1a', label: 'B1a', meta: 'Level 3 · Leaf', children: [] },
          { id: 'B1b', label: 'B1b', meta: 'Level 3 · Leaf', children: [] },
          { id: 'B1c', label: 'B1c', meta: 'Level 3 · Leaf', children: [] },
        ]},
        { id: 'B2', label: 'B2', meta: 'Level 2 · Subtree', children: [
          { id: 'B2a', label: 'B2a', meta: 'Level 3 · Leaf', children: [] },
          { id: 'B2b', label: 'B2b', meta: 'Level 3 · Leaf', children: [] },
        ]},
      ],
    },
    {
      id: 'C',
      label: 'C',
      meta: 'Level 1 · Branch C',
      children: [
        { id: 'C1', label: 'C1', meta: 'Level 2 · Leaf', children: [] },
        { id: 'C2', label: 'C2', meta: 'Level 2 · Subtree', children: [
          { id: 'C2a', label: 'C2a', meta: 'Level 3 · Leaf', children: [] },
          { id: 'C2b', label: 'C2b', meta: 'Level 3 · Leaf', children: [] },
        ]},
      ],
    },
  ],
};

const NODE_WIDTH = 140;
const NODE_HEIGHT = 60;
const H_GAP = 30;
const V_GAP = 90;

function subtreeWidth(node, collapsed) {
  if (collapsed.has(node.id) || node.children.length === 0) return NODE_WIDTH;
  const childWidths = node.children.map(c => subtreeWidth(c, collapsed));
  const total = childWidths.reduce((a, b) => a + b, 0) + H_GAP * (node.children.length - 1);
  return Math.max(NODE_WIDTH, total);
}

function layoutTree(node, collapsed, x, y, nodes, edges, callbacks, selectedId, hoveredId, searchId) {
  const isCollapsed = collapsed.has(node.id);
  const hasChildren = node.children.length > 0;

  nodes.push({
    id: node.id,
    type: 'treeNode',
    position: { x: x - NODE_WIDTH / 2, y },
    data: {
      label: node.label,
      meta: node.meta,
      isCollapsed,
      hasChildren,
      isSelected: selectedId === node.id,
      isHovered: hoveredId === node.id,
      isSearch: searchId === node.id,
      ...callbacks,
    },
  });

  if (!isCollapsed && hasChildren) {
    const childWidths = node.children.map(c => subtreeWidth(c, collapsed));
    const totalWidth = childWidths.reduce((a, b) => a + b, 0) + H_GAP * (node.children.length - 1);
    let cursor = x - totalWidth / 2;

    node.children.forEach((child, i) => {
      const cw = childWidths[i];
      const cx = cursor + cw / 2;
      const cy = y + NODE_HEIGHT + V_GAP;

      edges.push({
        id: `e-${node.id}-${child.id}`,
        source: node.id,
        target: child.id,
        sourceHandle: 'bottom',
        targetHandle: 'top',
        type: 'smoothstep',
        style: { stroke: '#4a7da8', strokeWidth: 1.8 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#4a7da8', width: 10, height: 10 },
      });

      layoutTree(child, collapsed, cx, cy, nodes, edges, callbacks, selectedId, hoveredId, searchId);
      cursor += cw + H_GAP;
    });
  }
}

function getAllIds(node) {
  return [node.id, ...node.children.flatMap(getAllIds)];
}

function AppInner() {
  const [collapsed, setCollapsed] = useState(new Set());
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMatch, setSearchMatch] = useState(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const handleSearch = useCallback((q) => {
    setSearchQuery(q);
    if (!q.trim()) { setSearchMatch(null); return; }
    const all = getAllIds(INITIAL_TREE);
    const match = all.find(id => id.toLowerCase().includes(q.toLowerCase()));
    setSearchMatch(match || null);
  }, []);

  useEffect(() => {
    const callbacks = {
      onToggle: (id) => setCollapsed(prev => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id); else next.add(id);
        return next;
      }),
      onSelect: (id) => setSelected(prev => prev === id ? null : id),
      onHover: (id) => setHovered(id),
    };

    const newNodes = [];
    const newEdges = [];
    layoutTree(INITIAL_TREE, collapsed, 0, 0, newNodes, newEdges, callbacks, selected, hovered, searchMatch);
    setNodes(newNodes);
    setEdges(newEdges);
  }, [collapsed, selected, hovered, searchMatch]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-left">
          <span className="logo-icon">⬡</span>
          <span className="logo-text">TreeFlow</span>
          <span className="header-sub">Visual Tree Renderer</span>
        </div>
        <div className="search-wrap">
          <span className="search-icon">⌕</span>
          <input
            className="search-input"
            placeholder="Search node ID..."
            value={searchQuery}
            onChange={e => handleSearch(e.target.value)}
          />
          {searchMatch && <span className="search-hit">Found: {searchMatch}</span>}
          {searchQuery && !searchMatch && <span className="search-miss">No match</span>}
        </div>
        <div className="header-right">
          <button className="ctrl-btn" onClick={() => { setCollapsed(new Set(getAllIds(INITIAL_TREE))); }}>
            Collapse All
          </button>
          <button className="ctrl-btn accent" onClick={() => setCollapsed(new Set())}>
            Expand All
          </button>
        </div>
      </header>

      <div className="flow-container">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.1}
          maxZoom={2.5}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#1a2d45" gap={32} size={1} variant="dots" />
          <Controls className="custom-controls" showInteractive={false} />
          <MiniMap
            nodeColor={n => n.data?.isSelected ? '#f0b429' : n.data?.isSearch ? '#48d597' : '#2d5a8a'}
            maskColor="rgba(8,16,28,0.75)"
            style={{ background: '#0c1624', border: '1px solid #1c3352' }}
          />
        </ReactFlow>
      </div>

      <footer className="app-footer">
        Click <kbd>+</kbd>/<kbd>−</kbd> on a node to expand/collapse · Click node to select · Scroll to zoom
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AppInner />
    </ReactFlowProvider>
  );
}
