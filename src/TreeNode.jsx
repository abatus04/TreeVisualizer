import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

const TreeNode = memo(({ data, id }) => {
  const {
    label,
    meta,
    isCollapsed,
    hasChildren,
    isSelected,
    isHovered,
    isSearch,
    onToggle,
    onSelect,
    onHover,
  } = data;

  const handleToggle = (e) => {
    e.stopPropagation();
    onToggle(id);
  };

  const classNames = [
    'tree-node',
    isSelected ? 'node-selected' : '',
    isHovered ? 'node-hovered' : '',
    isSearch ? 'node-search' : '',
    !hasChildren ? 'node-leaf' : '',
  ].filter(Boolean).join(' ');

  return (
    <div
      className={classNames}
      onClick={() => onSelect(id)}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
    >
      <Handle type="target" position={Position.Top} id="top" className="node-handle" />

      <div className="node-content">
        <div className="node-label">{label}</div>
        {isSelected && <div className="node-meta">{meta}</div>}
      </div>

      {hasChildren && (
        <button className="toggle-btn" onClick={handleToggle} title={isCollapsed ? 'Expand' : 'Collapse'}>
          {isCollapsed ? '+' : '−'}
        </button>
      )}

      {isSearch && <div className="search-indicator" />}
      {isSelected && <div className="selected-indicator" />}

      <Handle type="source" position={Position.Bottom} id="bottom" className="node-handle" />
    </div>
  );
});

TreeNode.displayName = 'TreeNode';
export default TreeNode;
