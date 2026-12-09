import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  ExternalLink,
  GitBranch,
  HelpCircle,
  Scale,
  X,
} from 'lucide-react';
import { CAREER_GRAPH, CATEGORY_STYLES } from '../data/careerGraph';
import { CareerNodeData } from '../types/career';
import { DynamicIcon } from '../utils/iconMap';

interface NodeDetailsPanelProps {
  node: CareerNodeData | null;
  compareIds: string[];
  onClose: () => void;
  onSelectChildNode: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onAskCompanion: (question: string) => void;
  onStartAltFromNode: (id: string) => void;
}

function DetailSection({
  title,
  items,
  text,
}: {
  title: string;
  items?: string[];
  text?: string;
}) {
  if (!text && (!items || items.length === 0)) return null;
  return (
    <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80">
      <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
        {title}
      </h4>
      {text && (
        <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          {text}
        </p>
      )}
      {items && items.length > 0 && (
        <ul className="space-y-1">
          {items.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-[13px] text-slate-600 dark:text-slate-300 leading-snug"
            >
              <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-400 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function NodeDetailsPanel({
  node,
  compareIds,
  onClose,
  onSelectChildNode,
  onToggleCompare,
  onAskCompanion,
  onStartAltFromNode,
}: NodeDetailsPanelProps) {
  if (!node) {
    return (
      <aside className="hidden xl:flex flex-col justify-center items-center text-center p-6 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
          Select any node on the mind map
        </p>
        <p className="text-xs max-w-[240px] leading-relaxed">
          Click a qualification, stream, exam, or job node to inspect subjects, eligibility, skills, projects, and official sources.
        </p>
      </aside>
    );
  }

  const catStyle = CATEGORY_STYLES[node.category] ?? CATEGORY_STYLES.education;
  const isCompared = compareIds.includes(node.id);

  return (
    <aside className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Sticky Top Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0">
          {/* Unboxed clean metadata line */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-medium" style={{ color: catStyle.accentHex }}>
              {catStyle.label}
            </span>
            <span aria-hidden="true">·</span>
            <span>{node.examClassification ?? node.subtitle}</span>
            {node.region && (
              <>
                <span aria-hidden="true">·</span>
                <span>{node.region}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: `${catStyle.accentHex}1A`,
                color: catStyle.accentHex,
              }}
            >
              <DynamicIcon name={node.iconName} className="w-4 h-4" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug font-display">
              {node.title}
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close details panel"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
        <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
          {node.whatIsIt}
        </p>

        {/* Quick Action Row */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onToggleCompare(node.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              isCompared
                ? 'border-cyan-600 bg-cyan-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{isCompared ? 'Added to Compare' : 'Compare Career'}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartAltFromNode(node.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Alternative Route</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onAskCompanion(`What should I prepare or study next after ${node.title}?`)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>What next?</span>
          </button>
        </div>

        {/* Distinction / Accuracy Callout */}
        {node.distinctionNote && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
            <span className="font-semibold">Key distinction: </span>
            {node.distinctionNote}
          </div>
        )}

        <DetailSection title="Eligibility Requirements" text={node.eligibility} />
        <DetailSection title="Exam Purpose" text={node.examPurpose} />
        <DetailSection title="Exam Structure" text={node.examStructure} />
        <DetailSection title="Duration" text={node.duration} />
        <DetailSection title="Approximate Cost" text={node.approxCost} />
        <DetailSection title="Subjects Covered" items={node.subjects} />
        <DetailSection title="What You Will Learn" items={node.whatYouLearn} />
        <DetailSection title="Related Examinations" items={node.relatedExams} />
        <DetailSection title="Important Skills" items={node.skills} />
        <DetailSection title="Common Tools & Stack" items={node.toolsUsed} />
        <DetailSection title="Projects to Build" items={node.sampleProjects} />
        <DetailSection title="Available Specialisations" items={node.specialisations} />
        <DetailSection title="Relevant Certifications" items={node.certifications} />
        <DetailSection title="Entry-Level Opportunities" items={node.entryOpportunities} />
        <DetailSection title="Career Growth Paths" items={node.growthPaths} />
        <DetailSection title="Higher Studies Possible" items={node.higherStudies} />
        <DetailSection title="Industry & Career Scope" items={node.scope} />

        {/* Next Possible Branches */}
        {node.nextNodeIds.length > 0 && (
          <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80">
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Explore Connected Next Steps ({node.nextNodeIds.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {node.nextNodeIds.map((childId) => {
                const child = CAREER_GRAPH[childId];
                if (!child) return null;
                return (
                  <button
                    key={childId}
                    type="button"
                    onClick={() => onSelectChildNode(childId)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-cyan-500 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                  >
                    <span>{child.shortLabel}</span>
                    <ArrowRight className="w-3 h-3 opacity-60" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Verification Notice */}
        {node.verificationNotice && (
          <div className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-600 dark:text-slate-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-slate-500" />
            <span>{node.verificationNotice}</span>
          </div>
        )}

        {/* Source References */}
        <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80 pb-4">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Official Sources
            </span>
            <span className="font-mono-tabular">Verified {node.lastVerified}</span>
          </div>
          <div className="space-y-1">
            {node.sourceReferences.map((src, i) => (
              <a
                key={i}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 text-xs text-cyan-700 dark:text-cyan-400 hover:underline py-0.5"
              >
                <span className="truncate">{src.label}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
