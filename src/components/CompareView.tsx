import React from 'react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import { ALL_NODES_LIST, CAREER_GRAPH, CATEGORY_STYLES } from '../data/careerGraph';
import { CareerNodeData } from '../types/career';
import { DynamicIcon } from '../utils/iconMap';

interface CompareViewProps {
  compareIds: string[];
  onAddCompareId: (id: string) => void;
  onRemoveCompareId: (id: string) => void;
  onOpenOnMap: (id: string) => void;
}

const COMPARE_PRESETS: Array<{ label: string; ids: string[] }> = [
  {
    label: 'B.Tech CSE vs B.Tech ECE vs Diploma ECE',
    ids: ['btech_cse', 'btech_ece', 'dip_ece'],
  },
  {
    label: 'Software Dev vs Cybersecurity vs AI/ML Eng',
    ids: ['job_software_dev', 'job_cybersecurity', 'job_aiml_eng'],
  },
  {
    label: 'MBBS vs B.Pharmacy vs B.Sc Agriculture',
    ids: ['course_mbbs', 'course_bpharm', 'course_agri'],
  },
  {
    label: 'CA Pathway vs MBA vs Integrated Law',
    ids: ['path_ca', 'course_mba', 'course_law'],
  },
];

export function CompareView({
  compareIds,
  onAddCompareId,
  onRemoveCompareId,
  onOpenOnMap,
}: CompareViewProps) {
  const nodes: CareerNodeData[] = compareIds
    .map((id) => CAREER_GRAPH[id])
    .filter(Boolean);

  const selectableNodes = ALL_NODES_LIST.filter(
    (n) => n.nodeType !== 'pathway_group' && !compareIds.includes(n.id)
  );

  const rows: Array<{
    label: string;
    render: (n: CareerNodeData) => string;
  }> = [
    {
      label: 'Type & Stream',
      render: (n) => `${n.subtitle} (${CATEGORY_STYLES[n.category]?.label ?? n.category})`,
    },
    {
      label: 'Eligibility',
      render: (n) => n.eligibility,
    },
    {
      label: 'Duration',
      render: (n) => n.duration ?? 'Varies by preparation / stage',
    },
    {
      label: 'Subjects / Core Focus',
      render: (n) =>
        n.subjects?.join(', ') ||
        n.whatYouLearn?.join(', ') ||
        n.description,
    },
    {
      label: 'Entrance / Key Exams',
      render: (n) =>
        n.examClassification
          ? `${n.examClassification}${n.examStructure ? ` — ${n.examStructure}` : ''}`
          : n.relatedExams?.join(', ') || 'Direct merit / portfolio / skill-based',
    },
    {
      label: 'Skills Developed / Needed',
      render: (n) => n.skills?.join(', ') || n.toolsUsed?.join(', ') || 'See node details',
    },
    {
      label: 'Career & Job Opportunities',
      render: (n) =>
        n.entryOpportunities?.join(', ') ||
        n.scope?.join(', ') ||
        n.growthPaths?.join(' ') ||
        'Multiple progression tracks',
    },
    {
      label: 'Higher Education Options',
      render: (n) =>
        n.higherStudies?.join(', ') ||
        n.nextNodeIds
          .map((id) => CAREER_GRAPH[id]?.shortLabel)
          .filter(Boolean)
          .join(', ') ||
        'Specialisation / Leadership',
    },
    {
      label: 'Approximate Cost',
      render: (n) => n.approxCost ?? 'Varies across Govt / Private institutions',
    },
  ];

  return (
    <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 px-4 py-6 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
              Compare Careers & Courses
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Compare eligibility, exams, duration, skills, costs, and outcomes side-by-side.
            </p>
          </div>

          {compareIds.length < 3 && (
            <div className="flex items-center gap-2">
              <label htmlFor="compare-select" className="sr-only">
                Add course or career to compare
              </label>
              <select
                id="compare-select"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    onAddCompareId(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="" disabled>
                  + Add course or career ({compareIds.length}/3)
                </option>
                {selectableNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Quick Preset Comparisons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Quick presets:
          </span>
          {COMPARE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                compareIds.forEach((id) => onRemoveCompareId(id));
                preset.ids.forEach((id) => onAddCompareId(id));
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-cyan-500 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Visual Comparison Matrix */}
        {nodes.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
            <Plus className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Pick a preset above or select up to 3 careers/courses to compare.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="p-4 text-xs font-semibold text-slate-500 dark:text-slate-400 w-48 align-top">
                    Comparison Dimension
                  </th>
                  {nodes.map((node) => {
                    const cat = CATEGORY_STYLES[node.category] ?? CATEGORY_STYLES.education;
                    return (
                      <th key={node.id} className="p-4 align-top min-w-[210px]">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                              style={{
                                backgroundColor: `${cat.accentHex}1A`,
                                color: cat.accentHex,
                              }}
                            >
                              <DynamicIcon name={node.iconName} className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white font-display">
                                {node.title}
                              </div>
                              <button
                                type="button"
                                onClick={() => onOpenOnMap(node.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-700 dark:text-cyan-400 hover:underline mt-0.5"
                              >
                                <span>View on map</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveCompareId(node.id)}
                            aria-label={`Remove ${node.title}`}
                            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                {rows.map((row) => (
                  <tr key={row.label} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="p-4 font-semibold text-slate-700 dark:text-slate-300 align-top">
                      {row.label}
                    </td>
                    {nodes.map((node) => (
                      <td
                        key={`${row.label}-${node.id}`}
                        className="p-4 text-slate-600 dark:text-slate-300 align-top leading-relaxed"
                      >
                        {row.render(node)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
