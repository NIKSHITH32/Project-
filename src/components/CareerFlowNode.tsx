import React, { memo } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { ChevronRight, Minus, Plus } from 'lucide-react';
import { CATEGORY_STYLES } from '../data/careerGraph';
import { DynamicIcon } from '../utils/iconMap';
import { MindMapNodePayload } from '../utils/treeLayout';

type CareerFlowNodeType = Node<MindMapNodePayload, 'careerNode'>;

const NODE_TYPE_LABELS: Record<string, string> = {
  qualification: 'Qualification',
  stream: 'Stream',
  course: 'Course / Degree',
  exam: 'Exam / Test',
  pathway_group: 'Pathway Hub',
  specialisation: 'Specialisation',
  skill: 'Core Skill',
  project: 'Project Stage',
  job: 'Career Role',
  higher_study: 'Higher Study',
  research: 'Research',
  entrepreneurship: 'Venture',
};

export const CareerFlowNode = memo(function CareerFlowNode({
  data,
}: NodeProps<CareerFlowNodeType>) {
  const {
    careerData,
    isSelectedPath,
    isAltPath,
    isActive,
    isExpanded,
    hasChildren,
    isDimmed,
    onExpandToggle,
    onSelectNode,
  } = data;

  const catStyle = CATEGORY_STYLES[careerData.category] ?? CATEGORY_STYLES.education;
  const typeLabel = NODE_TYPE_LABELS[careerData.nodeType] ?? 'Path';

  const isQualification = careerData.nodeType === 'qualification';
  const isExam = careerData.nodeType === 'exam';
  const isJob = careerData.nodeType === 'job';

  // Organic shape variation by node type (never plain rectangular admin cards)
  const shapeClass = isQualification
    ? 'rounded-[28px]'
    : isJob
      ? 'rounded-[24px]'
      : 'rounded-[22px]';

  // Border & glow hierarchy
  let containerStyle: React.CSSProperties = {};
  let containerClass =
    'group relative flex items-center gap-3 px-4 py-2.5 min-w-[210px] max-w-[248px] cursor-pointer transition-all duration-200 select-none border ';

  if (isActive) {
    containerClass +=
      'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 scale-[1.04] ';
    containerStyle = {
      borderColor: catStyle.accentHex,
      boxShadow: `0 0 0 4px ${catStyle.accentHex}24, 0 12px 28px -8px ${catStyle.accentHex}45`,
    };
  } else if (isSelectedPath) {
    containerClass +=
      'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-2 ';
    containerStyle = {
      borderColor: catStyle.accentHex,
      boxShadow: `0 8px 22px -8px ${catStyle.accentHex}38`,
    };
  } else if (isAltPath) {
    containerClass +=
      'bg-orange-50/90 dark:bg-orange-950/50 text-slate-900 dark:text-orange-50 border-2 border-orange-500 ';
    containerStyle = {
      boxShadow: '0 8px 20px -8px rgba(234, 88, 12, 0.38)',
    };
  } else if (isDimmed) {
    containerClass +=
      'bg-slate-100/85 dark:bg-slate-900/70 text-slate-500 dark:text-slate-400 border-slate-300/80 dark:border-slate-700/80 grayscale opacity-65 hover:grayscale-0 hover:opacity-100 hover:bg-white dark:hover:bg-slate-800 ';
  } else {
    containerClass +=
      'bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 shadow-sm ';
  }

  if (isExam && !isActive && !isSelectedPath) {
    containerClass += 'border-dashed ';
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onSelectNode(careerData.id);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectNode(careerData.id);
        }
      }}
      className={`${shapeClass} ${containerClass}`}
      style={containerStyle}
      aria-label={`${careerData.title} — ${typeLabel}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2.5 !h-2.5 !border-2 !border-white dark:!border-slate-900 !bg-slate-400 dark:!bg-slate-500"
      />

      {/* Category Icon Medallion */}
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105"
        style={{
          backgroundColor: isDimmed ? 'rgba(148, 163, 184, 0.18)' : `${catStyle.accentHex}1A`,
          color: isDimmed ? '#64748B' : catStyle.accentHex,
        }}
      >
        <DynamicIcon name={careerData.iconName} className="w-4 h-4" />
      </div>

      {/* Text Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none mb-1">
          <span className="truncate">{typeLabel}</span>
          {isAltPath && !isSelectedPath && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-orange-600 dark:text-orange-400 font-semibold">Alt Path</span>
            </>
          )}
        </div>
        <div className="text-[13px] font-semibold leading-tight truncate font-display">
          {careerData.shortLabel}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
          {careerData.subtitle}
        </div>
      </div>

      {/* Expand / Collapse Trigger */}
      {hasChildren && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onExpandToggle(careerData.id);
          }}
          title={isExpanded ? 'Collapse branch' : 'Expand branches'}
          aria-label={isExpanded ? `Collapse ${careerData.shortLabel}` : `Expand ${careerData.shortLabel}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 transition-colors"
        >
          {isExpanded ? (
            <Minus className="w-3.5 h-3.5" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
        </button>
      )}

      {!hasChildren && (
        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400 opacity-60" />
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !border-2 !border-white dark:!border-slate-900 !bg-cyan-600 dark:!bg-cyan-400"
      />
    </div>
  );
});
