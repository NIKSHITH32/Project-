import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { ALL_NODES_LIST, CATEGORY_STYLES } from '../data/careerGraph';
import { NodeCategory, RegionScope, SectorType } from '../types/career';
import { DynamicIcon } from '../utils/iconMap';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (nodeId: string) => void;
}

export function SearchModal({
  isOpen,
  onClose,
  onSelectResult,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<NodeCategory | 'all'>('all');
  const [sectorFilter, setSectorFilter] = useState<SectorType | 'all'>('all');
  const [regionFilter, setRegionFilter] = useState<RegionScope | 'all'>('all');

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    return ALL_NODES_LIST.filter((node) => {
      if (categoryFilter !== 'all' && node.category !== categoryFilter) return false;
      if (sectorFilter !== 'all' && !(node.sector ?? []).includes(sectorFilter)) return false;
      if (regionFilter !== 'all' && node.region !== regionFilter) return false;

      if (!q) return true;
      const haystack = [
        node.title,
        node.shortLabel,
        node.subtitle,
        node.description,
        node.eligibility,
        ...(node.subjects ?? []),
        ...(node.skills ?? []),
        ...(node.relatedExams ?? []),
        ...(node.toolsUsed ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, categoryFilter, sectorFilter, regionFilter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 backdrop-blur-xs p-4 pt-12 sm:pt-16"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Universal Career Search"
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, jobs, GATE, EAPCET, NEET, CA, Python, cybersecurity..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as NodeCategory | 'all')}
            aria-label="Filter by field"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Fields</option>
            {Object.entries(CATEGORY_STYLES).map(([key, val]) => (
              <option key={key} value={key}>
                {val.label}
              </option>
            ))}
          </select>

          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value as SectorType | 'all')}
            aria-label="Filter by sector"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Sectors</option>
            <option value="Government">Government</option>
            <option value="Private">Private</option>
            <option value="Academic">Higher Education</option>
            <option value="Research">Research</option>
            <option value="Entrepreneurship">Entrepreneurship</option>
          </select>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as RegionScope | 'all')}
            aria-label="Filter by location"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Locations</option>
            <option value="Telangana & AP">Telangana & AP</option>
            <option value="National (India)">National (India)</option>
            <option value="Global">Global</option>
          </select>

          <span className="ml-auto text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
            {results.length} matches
          </span>
        </div>

        {/* Search Results */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No pathways match that filter. Try clearing a filter or searching another keyword.
            </div>
          ) : (
            results.slice(0, 40).map((node) => {
              const cat = CATEGORY_STYLES[node.category] ?? CATEGORY_STYLES.education;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => {
                    onSelectResult(node.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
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
                        {cat.label} · {node.subtitle}
                        {node.region ? ` · ${node.region}` : ''}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
