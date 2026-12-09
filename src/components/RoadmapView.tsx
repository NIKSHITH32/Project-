import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { ALL_NODES_LIST, CAREER_GRAPH, CATEGORY_STYLES } from '../data/careerGraph';
import { RoadmapStep } from '../types/career';
import { DynamicIcon } from '../utils/iconMap';

interface RoadmapViewProps {
  steps: RoadmapStep[];
  primaryPath: string[];
  altPath: string[];
  onSyncFromPath: (pathIds: string[]) => void;
  onToggleStepComplete: (stepId: string) => void;
  onUpdateStepNote: (stepId: string, note: string) => void;
  onRemoveStep: (stepId: string) => void;
  onAddNodeToRoadmap: (nodeId: string) => void;
  onOpenOnMap: (nodeId: string) => void;
}

export function RoadmapView({
  steps,
  primaryPath,
  altPath,
  onSyncFromPath,
  onToggleStepComplete,
  onUpdateStepNote,
  onRemoveStep,
  onAddNodeToRoadmap,
  onOpenOnMap,
}: RoadmapViewProps) {
  const [selectedAddId, setSelectedAddId] = useState('');

  const addableNodes = ALL_NODES_LIST.filter(
    (n) => n.nodeType !== 'pathway_group'
  );

  return (
    <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 px-4 py-6 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
              My Future Roadmap
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Visual milestone plan generated from your explored path. Edit steps, track prep, or swap in alternative routes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {primaryPath.length > 0 && (
              <button
                type="button"
                onClick={() => onSyncFromPath(primaryPath)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-cyan-500 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync Primary Path</span>
              </button>
            )}
            {altPath.length > 0 && (
              <button
                type="button"
                onClick={() => onSyncFromPath(altPath)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-orange-300 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/40 text-orange-800 dark:text-orange-200 hover:bg-orange-100 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Load What-If Route</span>
              </button>
            )}
          </div>
        </div>

        {/* Add Custom Step */}
        <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <select
            value={selectedAddId}
            onChange={(e) => setSelectedAddId(e.target.value)}
            aria-label="Choose milestone to add"
            className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="">Select a course, exam, skill, or career milestone to append...</option>
            {addableNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.title} — {n.subtitle}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!selectedAddId}
            onClick={() => {
              if (selectedAddId) {
                onAddNodeToRoadmap(selectedAddId);
                setSelectedAddId('');
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-xl bg-slate-900 dark:bg-cyan-600 text-white hover:bg-slate-800 dark:hover:bg-cyan-500 disabled:opacity-40 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stage</span>
          </button>
        </div>

        {/* Vertical Visual Milestone Timeline */}
        {steps.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Explore nodes on the Mind Map first, and your milestone roadmap will build automatically here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {steps.map((step, index) => {
              const node = CAREER_GRAPH[step.nodeId];
              const cat = node
                ? CATEGORY_STYLES[node.category] ?? CATEGORY_STYLES.education
                : CATEGORY_STYLES.education;

              return (
                <React.Fragment key={step.id}>
                  <div
                    className={`bg-white dark:bg-slate-900 rounded-2xl border p-4 sm:p-5 transition-colors ${
                      step.completed
                        ? 'border-emerald-300 dark:border-emerald-800/70 bg-emerald-50/30 dark:bg-emerald-950/10'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleStepComplete(step.id)}
                          aria-label={
                            step.completed ? 'Mark milestone incomplete' : 'Mark milestone complete'
                          }
                          className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors shrink-0"
                        >
                          {step.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-0.5">
                            <span className="font-mono-tabular font-semibold">
                              Stage {index + 1}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span style={{ color: cat.accentHex }} className="font-medium">
                              {step.stageType}
                            </span>
                            {step.duration && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{step.duration}</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {node && (
                              <DynamicIcon
                                name={node.iconName}
                                className="w-4 h-4 text-slate-500 shrink-0"
                              />
                            )}
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white font-display">
                              {step.title}
                            </h3>
                          </div>

                          {/* What to prepare at this stage */}
                          {step.prepChecklist.length > 0 && (
                            <div className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                Prepare:{' '}
                              </span>
                              {step.prepChecklist.join(' · ')}
                            </div>
                          )}

                          {/* Editable student note */}
                          <div className="mt-3">
                            <input
                              type="text"
                              value={step.notes ?? ''}
                              onChange={(e) => onUpdateStepNote(step.id, e.target.value)}
                              placeholder="Add your personal target exam, college, or action note..."
                              className="w-full sm:w-96 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {node && (
                          <button
                            type="button"
                            onClick={() => onOpenOnMap(node.id)}
                            title="Inspect on Mind Map"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveStep(step.id)}
                          title="Remove stage"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {index < steps.length - 1 && (
                    <div className="flex justify-center text-slate-400 dark:text-slate-600">
                      <ArrowDown className="w-4 h-4" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
