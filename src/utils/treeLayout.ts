import { Edge, Node } from '@xyflow/react';
import { CAREER_GRAPH, ENTRY_NODE_IDS } from '../data/careerGraph';
import { CareerNodeData } from '../types/career';

export interface MindMapNodePayload extends Record<string, unknown> {
  careerData: CareerNodeData;
  isSelectedPath: boolean;
  isAltPath: boolean;
  isActive: boolean;
  isExpanded: boolean;
  hasChildren: boolean;
  isDimmed: boolean;
  depth: number;
  onExpandToggle: (id: string) => void;
  onSelectNode: (id: string) => void;
}

export interface BuiltGraphResult {
  nodes: Node<MindMapNodePayload>[];
  edges: Edge[];
}

interface TreePlacement {
  id: string;
  depth: number;
  parentId: string | null;
  children: TreePlacement[];
  yOffset: number;
  subtreeHeight: number;
}

const X_GAP = 290;
const Y_NODE_UNIT = 96;

/**
 * Builds a clean, non-overlapping hierarchical tree from the active root(s)
 * and expanded nodes. Any node that appears along multiple branches is anchored
 * under its active parent in the current exploration tree so there are zero
 * overlapping nodes or tangled duplicate trees.
 */
export function buildVisibleMindMap(params: {
  rootIds: string[];
  expandedNodeIds: Set<string>;
  primaryPath: string[];
  altPath: string[];
  activeNodeId: string | null;
  manualPositions: Record<string, { x: number; y: number }>;
  onExpandToggle: (id: string) => void;
  onSelectNode: (id: string) => void;
}): BuiltGraphResult {
  const {
    rootIds,
    expandedNodeIds,
    primaryPath,
    altPath,
    activeNodeId,
    manualPositions,
    onExpandToggle,
    onSelectNode,
  } = params;

  const primarySet = new Set(primaryPath);
  const altSet = new Set(altPath);
  const hasAnySelection = primaryPath.length > 0 || altPath.length > 0;

  // Track which nodes have already been placed in the spanning tree to prevent duplicates/cycles
  const placedIds = new Set<string>();
  const extraCrossEdges: Array<{ source: string; target: string }> = [];

  function buildPlacement(id: string, depth: number, parentId: string | null): TreePlacement | null {
    const data = CAREER_GRAPH[id];
    if (!data) return null;
    if (placedIds.has(id)) return null;
    placedIds.add(id);

    const children: TreePlacement[] = [];
    if (expandedNodeIds.has(id)) {
      for (const childId of data.nextNodeIds) {
        if (!CAREER_GRAPH[childId]) continue;
        if (!placedIds.has(childId)) {
          const childTree = buildPlacement(childId, depth + 1, id);
          if (childTree) children.push(childTree);
        } else {
          // Record secondary link if both ends are visible
          extraCrossEdges.push({ source: id, target: childId });
        }
      }
    }

    return {
      id,
      depth,
      parentId,
      children,
      yOffset: 0,
      subtreeHeight: Y_NODE_UNIT,
    };
  }

  // Build roots in order: prioritize primaryPath[0] or all ENTRY_NODE_IDS if none expanded yet
  const effectiveRoots = rootIds.length > 0 ? rootIds : ENTRY_NODE_IDS;
  const rootTrees: TreePlacement[] = [];
  for (const rId of effectiveRoots) {
    const tree = buildPlacement(rId, 0, null);
    if (tree) rootTrees.push(tree);
  }

  // Pass 1: compute subtree heights bottom-up
  function computeHeights(node: TreePlacement): number {
    if (node.children.length === 0) {
      node.subtreeHeight = Y_NODE_UNIT;
      return Y_NODE_UNIT;
    }
    let total = 0;
    for (const child of node.children) {
      total += computeHeights(child);
    }
    node.subtreeHeight = Math.max(Y_NODE_UNIT, total);
    return node.subtreeHeight;
  }

  for (const t of rootTrees) {
    computeHeights(t);
  }

  // Pass 2: assign Y coordinates top-down centered around 0
  const positionedList: TreePlacement[] = [];
  function assignPositions(node: TreePlacement, topY: number) {
    node.yOffset = topY + node.subtreeHeight / 2;
    positionedList.push(node);

    let cursorY = topY;
    for (const child of node.children) {
      assignPositions(child, cursorY);
      cursorY += child.subtreeHeight;
    }
  }

  const totalRootHeight = rootTrees.reduce((acc, t) => acc + t.subtreeHeight, 0);
  let startY = -totalRootHeight / 2;
  for (const t of rootTrees) {
    assignPositions(t, startY);
    startY += t.subtreeHeight + 18;
  }

  const nodes: Node<MindMapNodePayload>[] = [];
  const edges: Edge[] = [];

  for (const item of positionedList) {
    const data = CAREER_GRAPH[item.id];
    const isPrimary = primarySet.has(item.id);
    const isAlt = altSet.has(item.id);
    const isActive = activeNodeId === item.id;
    const isExpanded = expandedNodeIds.has(item.id);
    const hasChildren = data.nextNodeIds.length > 0;
    const isDimmed = hasAnySelection && !isPrimary && !isAlt && !isActive;

    const autoPos = {
      x: item.depth * X_GAP,
      y: item.yOffset,
    };
    const pos = manualPositions[item.id] ?? autoPos;

    nodes.push({
      id: item.id,
      type: 'careerNode',
      position: pos,
      draggable: true,
      data: {
        careerData: data,
        isSelectedPath: isPrimary,
        isAltPath: isAlt,
        isActive,
        isExpanded,
        hasChildren,
        isDimmed,
        depth: item.depth,
        onExpandToggle,
        onSelectNode,
      },
    });

    if (item.parentId) {
      const parentOnPrimary = primarySet.has(item.parentId) && primarySet.has(item.id);
      const parentOnAlt = altSet.has(item.parentId) && altSet.has(item.id);
      const edgeActive = parentOnPrimary;
      const edgeAlt = !edgeActive && parentOnAlt;

      edges.push({
        id: `e-${item.parentId}-${item.id}`,
        source: item.parentId,
        target: item.id,
        type: 'default',
        animated: edgeActive || edgeAlt,
        className: edgeActive ? 'career-edge-active' : edgeAlt ? 'career-edge-alt' : undefined,
        style: {
          stroke: edgeActive
            ? '#0891B2'
            : edgeAlt
              ? '#EA580C'
              : hasAnySelection
                ? '#94A3B8'
                : '#64748B',
          strokeWidth: edgeActive ? 3 : edgeAlt ? 2.5 : 1.5,
          opacity: edgeActive || edgeAlt ? 1 : hasAnySelection ? 0.35 : 0.65,
        },
      });
    }
  }

  // Add faint cross-links only if both endpoints are already in the visible tree
  for (const link of extraCrossEdges) {
    if (placedIds.has(link.source) && placedIds.has(link.target)) {
      const isPrimaryEdge = primarySet.has(link.source) && primarySet.has(link.target);
      const isAltEdge = altSet.has(link.source) && altSet.has(link.target);
      if (isPrimaryEdge || isAltEdge) {
        edges.push({
          id: `x-${link.source}-${link.target}`,
          source: link.source,
          target: link.target,
          type: 'default',
          animated: true,
          style: {
            stroke: isPrimaryEdge ? '#0891B2' : '#EA580C',
            strokeWidth: 2.2,
            strokeDasharray: '5 4',
          },
        });
      }
    }
  }

  return { nodes, edges };
}
