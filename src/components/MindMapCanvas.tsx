import React, { useCallback, useEffect, useMemo } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Node,
  NodeTypes,
  OnNodeDrag,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import {
  ArrowLeft,
  Expand,
  GitBranch,
  LayoutGrid,
  RotateCcw,
} from 'lucide-react';
import { CAREER_GRAPH, CATEGORY_STYLES } from '../data/careerGraph';
import { buildVisibleMindMap, MindMapNodePayload } from '../utils/treeLayout';
import { CareerFlowNode } from './CareerFlowNode';

const nodeTypes: NodeTypes = {
  careerNode: CareerFlowNode,
};

interface MindMapCanvasInnerProps {
  rootIds: string[];
  expandedNodeIds: Set<string>;
  primaryPath: string[];
  altPath: string[];
  activeNodeId: string | null;
  whatIfMode: boolean;
  manualPositions: Record<string, { x: number; y: number }>;
  onSelectNode: (id: string) => void;
  onExpandToggle: (id: string) => void;
  onExpandRelated: () => void;
  onReturnPrevious: () => void;
  onToggleWhatIf: () => void;
  onAutoArrange: () => void;
  onResetMap: () => void;
  onNodeDragStop: (id: string, pos: { x: number; y: number }) => void;
  theme: 'light' | 'dark';
}

function MindMapCanvasInner({
  rootIds,
  expandedNodeIds,
  primaryPath,
  altPath,
  activeNodeId,
  whatIfMode,
  manualPositions,
  onSelectNode,
  onExpandToggle,
  onExpandRelated,
  onReturnPrevious,
  onToggleWhatIf,
  onAutoArrange,
  onResetMap,
  onNodeDragStop,
  theme,
}: MindMapCanvasInnerProps) {
  const { fitView } = useReactFlow();

  const { nodes, edges } = useMemo(
    () =>
      buildVisibleMindMap({
        rootIds,
        expandedNodeIds,
        primaryPath,
        altPath,
        activeNodeId,
        manualPositions,
        onExpandToggle,
        onSelectNode,
      }),
    [
      rootIds,
      expandedNodeIds,
      primaryPath,
      altPath,
      activeNodeId,
      manualPositions,
      onExpandToggle,
      onSelectNode,
    ]
  );

  // Smoothly fit view when nodes expand or reset
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fitView({ padding: 0.22, duration: 350, maxZoom: 1.05 });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [nodes.length, rootIds, fitView]);

  const handleDragStop: OnNodeDrag<Node<MindMapNodePayload>> = useCallback(
    (_event, node) => {
      onNodeDragStop(node.id, node.position);
    },
    [onNodeDragStop]
  );

  const activeBreadcrumbPath = whatIfMode && altPath.length > 0 ? altPath : primaryPath;

  return (
    <div className="relative h-full w-full flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Canvas Control Strip & Breadcrumb */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
        {/* Path Breadcrumb */}
        <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto text-xs text-slate-600 dark:text-slate-300 py-0.5">
          <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            {whatIfMode ? 'Alt Path:' : 'Journey:'}
          </span>
          {activeBreadcrumbPath.length === 0 ? (
            <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Pick a starting node on the map
            </span>
          ) : (
            activeBreadcrumbPath.map((nodeId, idx) => {
              const node = CAREER_GRAPH[nodeId];
              if (!node) return null;
              const isLast = idx === activeBreadcrumbPath.length - 1;
              return (
                <React.Fragment key={`${nodeId}-${idx}`}>
                  {idx > 0 && (
                    <span className="text-slate-400 shrink-0" aria-hidden="true">
                      →
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectNode(nodeId)}
                    className={`whitespace-nowrap shrink-0 px-1.5 py-0.5 rounded transition-colors ${
                      isLast
                        ? whatIfMode
                          ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-200 font-semibold'
                          : 'bg-cyan-100 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-200 font-semibold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {node.shortLabel}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Interactive Exploration Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onReturnPrevious}
            disabled={activeBreadcrumbPath.length <= 1}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={onExpandRelated}
            disabled={!activeNodeId}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap shrink-0 transition-colors"
          >
            <Expand className="w-3.5 h-3.5" />
            <span>Expand Related</span>
          </button>

          <button
            type="button"
            onClick={onToggleWhatIf}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
              whatIfMode
                ? 'border-orange-500 bg-orange-500 text-white shadow-sm'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Compare an alternative route on the same map without losing your primary path"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>{whatIfMode ? 'What-If Active' : 'What-If Path'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onAutoArrange();
              window.setTimeout(() => fitView({ padding: 0.22, duration: 300 }), 50);
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Arrange</span>
          </button>

          <button
            type="button"
            onClick={onResetMap}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Interactive React Flow Canvas */}
      <div className="relative flex-1 min-h-[360px]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeDragStop={handleDragStop}
          fitView
          fitViewOptions={{ padding: 0.22, maxZoom: 1 }}
          minZoom={0.22}
          maxZoom={1.75}
          panOnDrag
          zoomOnPinch
          zoomOnScroll
          nodesDraggable
          nodesConnectable={false}
          elementsSelectable
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={22}
            size={1.2}
            color={theme === 'dark' ? '#1e293b' : '#cbd5e1'}
          />
          <Controls showInteractive={false} />
          <MiniMap
            pannable
            zoomable
            className="hidden md:block"
            nodeColor={(n) => {
              const payload = n.data as MindMapNodePayload | undefined;
              if (!payload) return '#94a3b8';
              if (payload.isSelectedPath || payload.isActive) {
                return CATEGORY_STYLES[payload.careerData.category]?.accentHex ?? '#0891B2';
              }
              if (payload.isAltPath) return '#EA580C';
              return theme === 'dark' ? '#334155' : '#cbd5e1';
            }}
          />
        </ReactFlow>

        {/* Bottom Category Legend */}
        <div className="pointer-events-none absolute bottom-3 left-14 right-14 hidden lg:flex items-center justify-center">
          <div className="pointer-events-auto flex items-center gap-4 px-4 py-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-sm text-[11px] text-slate-600 dark:text-slate-300 backdrop-blur-sm">
            {Object.entries(CATEGORY_STYLES).map(([key, val]) => (
              <div key={key} className="flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="inline-block w-2.5 h-1 rounded-full"
                  style={{ backgroundColor: val.accentHex }}
                />
                <span>{val.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MindMapCanvas(props: MindMapCanvasInnerProps) {
  return (
    <ReactFlowProvider>
      <MindMapCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
