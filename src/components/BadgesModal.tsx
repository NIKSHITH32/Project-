import React from 'react';
import { Award, CheckCircle2, RotateCcw, X } from 'lucide-react';
import { BADGE_DEFINITIONS, getDiscoveryLevel } from '../data/discoveryData';
import { DynamicIcon } from '../utils/iconMap';

interface BadgesModalProps {
  isOpen: boolean;
  onClose: () => void;
  xp: number;
  exploredCount: number;
  totalNodesCount: number;
  unlockedBadgeIds: string[];
  onResetProgress: () => void;
}

export function BadgesModal({
  isOpen,
  onClose,
  xp,
  exploredCount,
  totalNodesCount,
  unlockedBadgeIds,
  onResetProgress,
}: BadgesModalProps) {
  if (!isOpen) return null;

  const { current, next, progressPct } = getDiscoveryLevel(xp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Discovery Progress and Badges"
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
              Explorer Progress & Badges
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close progress modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Level & XP Summary */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                  Level {current.level} · {xp} XP
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white font-display">
                  {current.title}
                </div>
              </div>
              <div className="text-right text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
                {exploredCount} / {totalNodesCount} nodes discovered
              </div>
            </div>

            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-cyan-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              {next
                ? `${next.minXp - xp} more XP to reach Level ${next.level}: ${next.title}. Badges reward curiosity and exploration, never specific career choices.`
                : 'Highest discovery rank achieved! Keep comparing and refining your personal roadmap.'}
            </p>
          </div>

          {/* Badges Grid */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 font-display">
              Exploration Badges ({unlockedBadgeIds.length} / {BADGE_DEFINITIONS.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BADGE_DEFINITIONS.map((badge) => {
                const unlocked = unlockedBadgeIds.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors ${
                      unlocked
                        ? 'border-amber-300 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 opacity-65'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        unlocked
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      <DynamicIcon name={badge.iconName} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {badge.title}
                        </div>
                        {unlocked && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {badge.description}
                      </p>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {badge.requirementText}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50/70 dark:bg-slate-950/60">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Progress auto-saves locally on this device.
          </span>
          <button
            type="button"
            onClick={() => {
              onResetProgress();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Saved Progress</span>
          </button>
        </div>
      </div>
    </div>
  );
}
