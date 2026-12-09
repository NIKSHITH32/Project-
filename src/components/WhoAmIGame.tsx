import React, { useState } from 'react';
import { ArrowRight, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { CAREER_GRAPH, CATEGORY_STYLES } from '../data/careerGraph';
import {
  computeDiscoveryProfile,
  DISCOVERY_SCENARIOS,
  ScenarioOption,
} from '../data/discoveryData';
import { DiscoveryGameResult } from '../types/career';
import { DynamicIcon } from '../utils/iconMap';

interface WhoAmIGameProps {
  existingResult: DiscoveryGameResult | null;
  onComplete: (result: DiscoveryGameResult) => void;
  onExploreNodeOnMap: (nodeId: string) => void;
}

export function WhoAmIGame({
  existingResult,
  onComplete,
  onExploreNodeOnMap,
}: WhoAmIGameProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<ScenarioOption[]>([]);
  const [showResults, setShowResults] = useState(Boolean(existingResult));
  const [bannerError, setBannerError] = useState(false);

  const currentScenario = DISCOVERY_SCENARIOS[stepIndex];

  const handleChooseOption = (option: ScenarioOption) => {
    const nextSelections = [...selectedOptions, option];
    setSelectedOptions(nextSelections);

    if (stepIndex + 1 < DISCOVERY_SCENARIOS.length) {
      setStepIndex(stepIndex + 1);
    } else {
      const profile = computeDiscoveryProfile(nextSelections);
      onComplete(profile);
      setShowResults(true);
    }
  };

  const handleRestart = () => {
    setStepIndex(0);
    setSelectedOptions([]);
    setShowResults(false);
  };

  const activeResult = existingResult;

  return (
    <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 px-4 py-6 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Hero Visual Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
          {!bannerError ? (
            <img
              src="/src/assets/images/discovery_paths_banner_1796839848071.jpg"
              alt="Branching paths toward science, software, healthcare, and architecture"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-44 sm:h-52 object-cover opacity-55"
            />
          ) : (
            <div className="w-full h-44 sm:h-52 bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent flex flex-col justify-end p-5 sm:p-7">
            <div className="text-xs font-medium text-cyan-300 mb-1">
              Who Am I? · Scenario Discovery
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight font-display">
              Discover what sparks your curiosity
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl mt-1">
              No rigid tests or labels. Pick the everyday challenges you naturally enjoy and unlock matching trails to explore on the live mind map.
            </p>
          </div>
        </div>

        {/* Interactive Scenarios or Exploratory Results */}
        {!showResults || !activeResult ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7">
            {/* Step Progress */}
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 font-mono-tabular">
                Scenario {stepIndex + 1} of {DISCOVERY_SCENARIOS.length}
              </div>
              <div className="flex-1 max-w-xs h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-600 transition-all duration-300"
                  style={{
                    width: `${((stepIndex + 1) / DISCOVERY_SCENARIOS.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white font-display">
              {currentScenario.question}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
              {currentScenario.context}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentScenario.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleChooseOption(option)}
                  className="group flex items-start gap-3.5 text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-cyan-500 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/30 transition-all"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-cyan-700 dark:text-cyan-300 group-hover:bg-cyan-600 group-hover:text-white group-hover:border-cyan-600 transition-colors">
                    <DynamicIcon name={option.iconName} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {option.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {option.subtitle}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Interest Profile Summary */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400 mb-1">
                    Your Exploratory Interest Profile
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                    {activeResult.topThemes.join(' + ')}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay Scenarios</span>
                </button>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                {activeResult.summary}
              </p>

              {/* Potential Strengths */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  Potential Strengths Observed
                </h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                  {activeResult.strengths.map((s, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                      <span>{s}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Suggested Fields to Explore on Mind Map */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1 font-display">
                  Suggested Pathways to Explore
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Click any suggestion to expand its live journey on the mind map.
                </p>
                <div className="space-y-2.5">
                  {activeResult.suggestedNodeIds.map((nid) => {
                    const node = CAREER_GRAPH[nid];
                    if (!node) return null;
                    const cat = CATEGORY_STYLES[node.category] ?? CATEGORY_STYLES.education;
                    return (
                      <button
                        key={nid}
                        type="button"
                        onClick={() => onExploreNodeOnMap(nid)}
                        className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-500 text-left transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                            style={{
                              backgroundColor: `${cat.accentHex}1A`,
                              color: cat.accentHex,
                            }}
                          >
                            <DynamicIcon name={node.iconName} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {node.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {node.subtitle}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1 font-display">
                  Alternative & Interdisciplinary Paths
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Great options that blend multiple strengths in unexpected ways.
                </p>
                <div className="space-y-2.5">
                  {activeResult.alternativeNodeIds.map((nid) => {
                    const node = CAREER_GRAPH[nid];
                    if (!node) return null;
                    const cat = CATEGORY_STYLES[node.category] ?? CATEGORY_STYLES.education;
                    return (
                      <button
                        key={nid}
                        type="button"
                        onClick={() => onExploreNodeOnMap(nid)}
                        className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-orange-500 text-left transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                            style={{
                              backgroundColor: `${cat.accentHex}1A`,
                              color: cat.accentHex,
                            }}
                          >
                            <DynamicIcon name={node.iconName} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {node.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {node.subtitle}
                            </div>
                          </div>
                        </div>
                        <Compass className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
