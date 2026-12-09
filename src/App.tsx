/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Moon, Search, Sun } from 'lucide-react';
import {
  ALL_NODES_LIST,
  CAREER_GRAPH,
  ENTRY_NODE_IDS,
  findPathToNode,
} from './data/careerGraph';
import { getDiscoveryLevel } from './data/discoveryData';
import {
  ChatMessage,
  DiscoveryGameResult,
  PersistedProgress,
  RoadmapStep,
} from './types/career';
import { buildGuidedReply } from './utils/companionLogic';
import { MindMapCanvas } from './components/MindMapCanvas';
import { CompanionPanel } from './components/CompanionPanel';
import { NodeDetailsPanel } from './components/NodeDetailsPanel';
import { WhoAmIGame } from './components/WhoAmIGame';
import { CompareView } from './components/CompareView';
import { RoadmapView } from './components/RoadmapView';
import { SearchModal } from './components/SearchModal';
import { BadgesModal } from './components/BadgesModal';

type AppTab = 'map' | 'whoami' | 'compare' | 'roadmap';

const STORAGE_KEY = 'careerquest_progress_v1';

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: 'welcome-1',
  role: 'assistant',
  text: "Hey explorer! 👋 Let's discover your future. Where are you right now in your education?",
  timestamp: Date.now(),
  suggestedNodeIds: ['ssc_10th', 'inter_entry', 'diploma_entry', 'iti_entry', 'degree_entry'],
};

const QUICK_JOURNEYS: Array<{ label: string; path: string[] }> = [
  {
    label: 'SSC → MPC → B.Tech CSE → GATE → M.Tech → Research',
    path: [
      'ssc_10th',
      'inter_mpc',
      'cat_engineering',
      'btech_cse',
      'cse_exams',
      'exam_gate_cs',
      'course_mtech_cse',
      'spec_mtech_ai',
      'res_phd',
    ],
  },
  {
    label: 'SSC → MPC → B.Tech CSE → Software Dev → Skills → Projects → Jobs',
    path: [
      'ssc_10th',
      'inter_mpc',
      'cat_engineering',
      'btech_cse',
      'cse_private',
      'job_software_dev',
      'skill_programming',
      'proj_sde_portfolio',
      'stage_internship_prep',
      'outcome_sde_roles',
    ],
  },
  {
    label: 'SSC → Diploma ECE → ECET → B.Tech ECE → GATE → M.Tech VLSI',
    path: [
      'ssc_10th',
      'polytechnic_diploma',
      'dip_ece',
      'exam_ecet',
      'btech_ece',
      'exam_gate_ece',
      'course_mtech_vlsi',
    ],
  },
  {
    label: 'SSC → BiPC → NEET → MBBS → PG → Specialist Doctor',
    path: [
      'ssc_10th',
      'inter_bipc',
      'exam_neet_ug',
      'course_mbbs',
      'exam_neet_pg',
      'course_md_ms',
      'job_specialist_doctor',
    ],
  },
  {
    label: 'SSC → CEC → B.Com → CA Pathway → CA Career',
    path: [
      'ssc_10th',
      'inter_cec',
      'course_bcom',
      'path_ca',
      'job_chartered_accountant',
    ],
  },
];

function createRoadmapStepsFromPath(pathIds: string[]): RoadmapStep[] {
  return pathIds
    .map((nodeId) => CAREER_GRAPH[nodeId])
    .filter(Boolean)
    .map((node, index) => ({
      id: `step-${node.id}-${index}`,
      nodeId: node.id,
      title: node.title,
      stageType: node.subtitle,
      duration: node.duration,
      prepChecklist: [
        ...(node.relatedExams ?? []).slice(0, 2),
        ...(node.skills ?? []).slice(0, 2),
        ...(node.subjects ?? []).slice(0, 2),
      ].slice(0, 4),
      completed: false,
    }));
}

function getDefaultProgress(): PersistedProgress {
  return {
    xp: 0,
    exploredNodeIds: [],
    unlockedBadgeIds: [],
    primaryPath: [],
    altPath: [],
    expandedNodeIds: [],
    activeNodeId: null,
    roadmapSteps: [],
    discoveryResult: null,
    compareIds: ['btech_cse', 'btech_ece', 'dip_ece'],
    theme: 'light',
  };
}

function loadInitialProgress(): PersistedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      ...getDefaultProgress(),
      ...parsed,
    };
  } catch {
    return getDefaultProgress();
  }
}

export default function App() {
  const initial = useMemo(() => loadInitialProgress(), []);

  const [activeTab, setActiveTab] = useState<AppTab>('map');
  const [theme, setTheme] = useState<'light' | 'dark'>(initial.theme);
  const [xp, setXp] = useState<number>(initial.xp);
  const [exploredNodeIds, setExploredNodeIds] = useState<string[]>(initial.exploredNodeIds);
  const [unlockedBadgeIds, setUnlockedBadgeIds] = useState<string[]>(initial.unlockedBadgeIds);
  const [primaryPath, setPrimaryPath] = useState<string[]>(initial.primaryPath);
  const [altPath, setAltPath] = useState<string[]>(initial.altPath);
  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(
    () => new Set(initial.expandedNodeIds)
  );
  const [activeNodeId, setActiveNodeId] = useState<string | null>(initial.activeNodeId);
  const [whatIfMode, setWhatIfMode] = useState(false);
  const [manualPositions, setManualPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});

  const [roadmapSteps, setRoadmapSteps] = useState<RoadmapStep[]>(initial.roadmapSteps);
  const [discoveryResult, setDiscoveryResult] = useState<DiscoveryGameResult | null>(
    initial.discoveryResult
  );
  const [compareIds, setCompareIds] = useState<string[]>(initial.compareIds);

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_ASSISTANT_MESSAGE]);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [mobileChatCollapsed, setMobileChatCollapsed] = useState(false);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [badgesOpen, setBadgesOpen] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Check backend Gemini AI readiness
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setAiConfigured(Boolean(data?.aiConfigured));
      })
      .catch(() => {
        setAiConfigured(false);
      });
  }, []);

  // Persist progress to localStorage
  useEffect(() => {
    const payload: PersistedProgress = {
      xp,
      exploredNodeIds,
      unlockedBadgeIds,
      primaryPath,
      altPath,
      expandedNodeIds: Array.from(expandedNodeIds),
      activeNodeId,
      roadmapSteps,
      discoveryResult,
      compareIds,
      theme,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    xp,
    exploredNodeIds,
    unlockedBadgeIds,
    primaryPath,
    altPath,
    expandedNodeIds,
    activeNodeId,
    roadmapSteps,
    discoveryResult,
    compareIds,
    theme,
  ]);

  // Evaluate badge unlocks purely based on exploration breadth & depth
  const evaluateBadges = useCallback(
    (nextExplored: string[], nextPath: string[], usedCompareOrAlt: boolean) => {
      const nextSet = new Set(unlockedBadgeIds);
      let bonusXp = 0;

      const grant = (badgeId: string, xpAmount = 25) => {
        if (!nextSet.has(badgeId)) {
          nextSet.add(badgeId);
          bonusXp += xpAmount;
        }
      };

      if (nextExplored.length >= 2) grant('first_step', 20);

      const exploredNodes = nextExplored.map((id) => CAREER_GRAPH[id]).filter(Boolean);
      const sciCount = exploredNodes.filter(
        (n) => n.category === 'science' || n.nodeType === 'research'
      ).length;
      if (sciCount >= 3) grant('science_explorer');

      const techCount = exploredNodes.filter((n) => n.category === 'technology').length;
      if (techCount >= 3) grant('tech_explorer');

      const creativeCount = exploredNodes.filter(
        (n) => n.category === 'creative' || n.nodeType === 'project'
      ).length;
      if (creativeCount >= 2) grant('creative_thinker');

      const bizCount = exploredNodes.filter(
        (n) => n.category === 'business' || n.nodeType === 'entrepreneurship'
      ).length;
      if (bizCount >= 2) grant('future_entrepreneur');

      if (nextPath.length >= 5) grant('problem_solver', 35);
      if (usedCompareOrAlt) grant('career_detective', 25);

      if (nextSet.size > unlockedBadgeIds.length) {
        setUnlockedBadgeIds(Array.from(nextSet));
        if (bonusXp > 0) setXp((prev) => prev + bonusXp);
      }
    },
    [unlockedBadgeIds]
  );

  // Determine which root nodes are visible on the canvas
  const visibleRootIds = useMemo(() => {
    if (primaryPath.length > 0 && ENTRY_NODE_IDS.includes(primaryPath[0])) {
      if (whatIfMode && altPath.length > 0 && altPath[0] !== primaryPath[0]) {
        return [primaryPath[0], altPath[0]];
      }
      return [primaryPath[0]];
    }
    return ENTRY_NODE_IDS;
  }, [primaryPath, altPath, whatIfMode]);

  // Select & expand a node on the live mind map
  const handleSelectNode = useCallback(
    (nodeId: string, forcePrimary = false) => {
      const node = CAREER_GRAPH[nodeId];
      if (!node) return;

      setActiveNodeId(nodeId);
      setMobileDetailsOpen(true);

      // Award exploration XP for newly visited nodes
      let updatedExplored = exploredNodeIds;
      if (!exploredNodeIds.includes(nodeId)) {
        updatedExplored = [...exploredNodeIds, nodeId];
        setExploredNodeIds(updatedExplored);
        setXp((prev) => prev + 15);
      }

      // Compute clean path to node or append cleanly if child of active path tail
      const computeNextPath = (existingPath: string[]): string[] => {
        if (existingPath.length === 0) {
          return findPathToNode(nodeId);
        }
        const existingIdx = existingPath.indexOf(nodeId);
        if (existingIdx !== -1) {
          return existingPath.slice(0, existingIdx + 1);
        }
        // Check if nodeId is a direct child of any node in existingPath (from tail backward)
        for (let i = existingPath.length - 1; i >= 0; i--) {
          const ancestor = CAREER_GRAPH[existingPath[i]];
          if (ancestor?.nextNodeIds.includes(nodeId)) {
            return [...existingPath.slice(0, i + 1), nodeId];
          }
        }
        // Otherwise compute fresh shortest path from root
        return findPathToNode(nodeId);
      };

      let resultingPath: string[];
      if (whatIfMode && !forcePrimary) {
        resultingPath = computeNextPath(altPath);
        setAltPath(resultingPath);
        evaluateBadges(updatedExplored, resultingPath, true);
      } else {
        resultingPath = computeNextPath(primaryPath);
        setPrimaryPath(resultingPath);
        setRoadmapSteps((prev) =>
          prev.length <= resultingPath.length
            ? createRoadmapStepsFromPath(resultingPath)
            : prev
        );
        evaluateBadges(updatedExplored, resultingPath, false);
      }

      // Expand all nodes along the resulting path plus the selected node itself
      setExpandedNodeIds((prev) => {
        const next = new Set(prev);
        for (const pid of resultingPath) {
          next.add(pid);
        }
        if (node.nextNodeIds.length > 0) {
          next.add(nodeId);
        }
        return next;
      });

      // Sync conversational companion message smoothly
      const nextSuggestions = node.nextNodeIds.slice(0, 4);
      const companionText =
        node.companionPrompt ??
        (node.nextNodeIds.length > 0
          ? `You selected ${node.title}! ${node.description} Click any branch next to keep expanding.`
          : `You reached ${node.title}! Check the details panel for skills, growth paths, and official sources.`);

      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last.text === companionText) {
          return prev;
        }
        return [
          ...prev,
          {
            id: `node-msg-${nodeId}-${Date.now()}`,
            role: 'assistant',
            text: companionText,
            timestamp: Date.now(),
            suggestedNodeIds: nextSuggestions,
            engine: 'guided',
          },
        ];
      });
    },
    [exploredNodeIds, whatIfMode, altPath, primaryPath, evaluateBadges]
  );

  // Toggle expand/collapse on a specific node's +/- button
  const handleExpandToggle = useCallback((nodeId: string) => {
    setExpandedNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }, []);

  // Expand all related branches 2 levels deep from active node
  const handleExpandRelated = useCallback(() => {
    if (!activeNodeId) return;
    const node = CAREER_GRAPH[activeNodeId];
    if (!node) return;
    setExpandedNodeIds((prev) => {
      const next = new Set(prev);
      next.add(activeNodeId);
      for (const childId of node.nextNodeIds) {
        if (CAREER_GRAPH[childId]?.nextNodeIds.length) {
          next.add(childId);
        }
      }
      return next;
    });
  }, [activeNodeId]);

  const handleReturnPrevious = useCallback(() => {
    const activeChain = whatIfMode && altPath.length > 0 ? altPath : primaryPath;
    if (activeChain.length <= 1) return;
    const prevId = activeChain[activeChain.length - 2];
    handleSelectNode(prevId);
  }, [whatIfMode, altPath, primaryPath, handleSelectNode]);

  const handleToggleWhatIf = useCallback(() => {
    setWhatIfMode((prev) => {
      const next = !prev;
      if (next) {
        evaluateBadges(exploredNodeIds, primaryPath, true);
      }
      return next;
    });
  }, [exploredNodeIds, primaryPath, evaluateBadges]);

  const handleStartAltFromNode = useCallback(
    (nodeId: string) => {
      setWhatIfMode(true);
      const path = findPathToNode(nodeId);
      setAltPath(path);
      setExpandedNodeIds((prev) => {
        const next = new Set(prev);
        path.forEach((id) => next.add(id));
        next.add(nodeId);
        return next;
      });
      setActiveNodeId(nodeId);
      evaluateBadges(exploredNodeIds, primaryPath, true);
    },
    [exploredNodeIds, primaryPath, evaluateBadges]
  );

  const handleResetMap = useCallback(() => {
    setPrimaryPath([]);
    setAltPath([]);
    setExpandedNodeIds(new Set());
    setActiveNodeId(null);
    setWhatIfMode(false);
    setManualPositions({});
    setMobileDetailsOpen(false);
    setMessages([INITIAL_ASSISTANT_MESSAGE]);
  }, []);

  const handleResetAllProgress = useCallback(() => {
    handleResetMap();
    setXp(0);
    setExploredNodeIds([]);
    setUnlockedBadgeIds([]);
    setRoadmapSteps([]);
    setDiscoveryResult(null);
    window.localStorage.removeItem(STORAGE_KEY);
  }, [handleResetMap]);

  // Open a node or explicit full path from Search, Quick Trails, Who Am I, Compare, or Roadmap
  const handleJumpToPath = useCallback(
    (fullPath: string[]) => {
      if (fullPath.length === 0) return;
      const nodeId = fullPath[fullPath.length - 1];
      setActiveTab('map');
      setPrimaryPath(fullPath);
      setActiveNodeId(nodeId);
      setExpandedNodeIds((prev) => {
        const next = new Set(prev);
        fullPath.forEach((id) => next.add(id));
        if (CAREER_GRAPH[nodeId]?.nextNodeIds.length) {
          next.add(nodeId);
        }
        return next;
      });
      setRoadmapSteps(createRoadmapStepsFromPath(fullPath));

      const updatedExplored = Array.from(new Set([...exploredNodeIds, ...fullPath]));
      const gained = (updatedExplored.length - exploredNodeIds.length) * 15;
      if (gained > 0) {
        setExploredNodeIds(updatedExplored);
        setXp((prev) => prev + gained);
      }
      evaluateBadges(updatedExplored, fullPath, false);

      const node = CAREER_GRAPH[nodeId];
      if (node) {
        setMessages((prev) => [
          ...prev,
          {
            id: `jump-${nodeId}-${Date.now()}`,
            role: 'assistant',
            text: `Opened ${node.title} along (${fullPath
              .map((id) => CAREER_GRAPH[id]?.shortLabel)
              .filter(Boolean)
              .join(' → ')}).`,
            timestamp: Date.now(),
            suggestedNodeIds: node.nextNodeIds.slice(0, 4),
            engine: 'guided',
          },
        ]);
      }
    },
    [exploredNodeIds, evaluateBadges]
  );

  const handleJumpToNode = useCallback(
    (nodeId: string) => {
      handleJumpToPath(findPathToNode(nodeId));
    },
    [handleJumpToPath]
  );

  // Send a conversational message to /api/companion (with transparent Guided fallback)
  const handleSendMessage = useCallback(
    async (text: string) => {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsSendingChat(true);

      const activeNode = activeNodeId ? CAREER_GRAPH[activeNodeId] : undefined;
      const currentPathTitles = (whatIfMode && altPath.length ? altPath : primaryPath)
        .map((id) => CAREER_GRAPH[id]?.title)
        .filter(Boolean);
      const availableNextTitles = (activeNode?.nextNodeIds ?? [])
        .map((id) => CAREER_GRAPH[id]?.title)
        .filter(Boolean);

      const guidedFallback = buildGuidedReply(text, activeNodeId, primaryPath);

      if (aiConfigured) {
        try {
          const res = await fetch('/api/companion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              question: text,
              currentPathTitles,
              activeNodeSummary: activeNode
                ? `${activeNode.title} (${activeNode.subtitle}): ${activeNode.whatIsIt} Eligibility: ${activeNode.eligibility}`
                : '',
              availableNextTitles,
            }),
          });
          const data = await res.json();
          if (res.ok && data.reply) {
            setMessages((prev) => [
              ...prev,
              {
                id: `ai-${Date.now()}`,
                role: 'assistant',
                text: data.reply,
                timestamp: Date.now(),
                suggestedNodeIds: guidedFallback.suggestedNodeIds,
                engine: 'gemini',
              },
            ]);
            setIsSendingChat(false);
            return;
          }
          if (res.status === 503) {
            setAiConfigured(false);
          }
        } catch {
          // Fall back cleanly to verified pathway guide
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `guided-${Date.now()}`,
          role: 'assistant',
          text: guidedFallback.text,
          timestamp: Date.now(),
          suggestedNodeIds: guidedFallback.suggestedNodeIds,
          engine: 'guided',
        },
      ]);
      setIsSendingChat(false);
    },
    [activeNodeId, whatIfMode, altPath, primaryPath, aiConfigured]
  );

  const handleToggleCompare = useCallback(
    (nodeId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(nodeId)) {
          return prev.filter((id) => id !== nodeId);
        }
        const next = prev.length >= 3 ? [...prev.slice(1), nodeId] : [...prev, nodeId];
        evaluateBadges(exploredNodeIds, primaryPath, true);
        return next;
      });
    },
    [exploredNodeIds, primaryPath, evaluateBadges]
  );

  const quickOptions = useMemo(() => {
    if (activeNodeId && CAREER_GRAPH[activeNodeId]?.nextNodeIds.length) {
      return CAREER_GRAPH[activeNodeId].nextNodeIds;
    }
    return ENTRY_NODE_IDS;
  }, [activeNodeId]);

  const activeNodeData = activeNodeId ? CAREER_GRAPH[activeNodeId] ?? null : null;
  const levelInfo = getDiscoveryLevel(xp);

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar Contract: Zone 1 (Single Wordmark) — Zone 2 (4 Single-line Nav Links) — Zone 3 (1 Primary Action) */}
      <header className="flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('map')}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 font-display"
        >
          CareerQuest
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary sections"
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto text-sm font-medium"
        >
          {(
            [
              { id: 'map', label: 'Mind Map' },
              { id: 'whoami', label: 'Who Am I?' },
              { id: 'compare', label: 'Compare' },
              { id: 'roadmap', label: 'Roadmap' },
            ] as const
          ).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-cyan-700 dark:text-cyan-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[11px] h-0.5 bg-cyan-600 dark:bg-cyan-400 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg bg-slate-900 dark:bg-cyan-600 text-white hover:bg-slate-800 dark:hover:bg-cyan-500 whitespace-nowrap shrink-0 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </div>
      </header>

      {/* Workspace Utility Strip (Secondary Mode Toggles, Quick Trails, XP Progress, Theme) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-1.5 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950 text-xs shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <label htmlFor="quick-trail-select" className="text-slate-500 dark:text-slate-400 whitespace-nowrap hidden sm:inline">
            Sample trails:
          </label>
          <select
            id="quick-trail-select"
            value=""
            onChange={(e) => {
              const idx = Number(e.target.value);
              if (!Number.isNaN(idx) && QUICK_JOURNEYS[idx]) {
                handleJumpToPath(QUICK_JOURNEYS[idx].path);
              }
            }}
            className="max-w-[240px] sm:max-w-xs truncate rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="">Jump to a complete journey...</option>
            {QUICK_JOURNEYS.map((j, idx) => (
              <option key={j.label} value={idx}>
                {j.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setBadgesOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-400 transition-colors font-mono-tabular whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>
              Lv.{levelInfo.current.level} · {xp} XP
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            className="inline-flex items-center justify-center h-7 w-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'map' && (
          <div className="h-full w-full flex flex-col lg:flex-row overflow-hidden">
            {/* Conversational Career Companion (Top collapsible on mobile, Left sidebar on desktop) */}
            <div
              className={`lg:w-80 xl:w-[340px] shrink-0 ${
                mobileChatCollapsed ? 'h-auto' : 'h-[230px] sm:h-[260px]'
              } lg:h-full`}
            >
              <CompanionPanel
                messages={messages}
                aiConfigured={aiConfigured}
                isSending={isSendingChat}
                onSendMessage={handleSendMessage}
                onPickSuggestedNode={(nid) => handleSelectNode(nid)}
                quickOptions={quickOptions}
                mobileCollapsed={mobileChatCollapsed}
                onToggleMobileCollapse={() => setMobileChatCollapsed((p) => !p)}
              />
            </div>

            {/* Interactive Branching Mind Map Canvas */}
            <div className="flex-1 min-w-0 min-h-0">
              <MindMapCanvas
                rootIds={visibleRootIds}
                expandedNodeIds={expandedNodeIds}
                primaryPath={primaryPath}
                altPath={altPath}
                activeNodeId={activeNodeId}
                whatIfMode={whatIfMode}
                manualPositions={manualPositions}
                onSelectNode={(id) => handleSelectNode(id)}
                onExpandToggle={handleExpandToggle}
                onExpandRelated={handleExpandRelated}
                onReturnPrevious={handleReturnPrevious}
                onToggleWhatIf={handleToggleWhatIf}
                onAutoArrange={() => setManualPositions({})}
                onResetMap={handleResetMap}
                onNodeDragStop={(id, pos) =>
                  setManualPositions((prev) => ({ ...prev, [id]: pos }))
                }
                theme={theme}
              />
            </div>

            {/* Desktop Career Information Panel */}
            <div className="hidden lg:block lg:w-[330px] xl:w-[370px] shrink-0 h-full">
              <NodeDetailsPanel
                node={activeNodeData}
                compareIds={compareIds}
                onClose={() => setActiveNodeId(null)}
                onSelectChildNode={(id) => handleSelectNode(id)}
                onToggleCompare={handleToggleCompare}
                onAskCompanion={(q) => handleSendMessage(q)}
                onStartAltFromNode={handleStartAltFromNode}
              />
            </div>

            {/* Mobile Bottom Sheet for Selected Node Details */}
            {mobileDetailsOpen && activeNodeData && (
              <div
                className="lg:hidden fixed inset-0 z-40 bg-slate-950/45 flex items-end"
                onClick={() => setMobileDetailsOpen(false)}
              >
                <div
                  className="w-full h-[72vh] rounded-t-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <NodeDetailsPanel
                    node={activeNodeData}
                    compareIds={compareIds}
                    onClose={() => setMobileDetailsOpen(false)}
                    onSelectChildNode={(id) => handleSelectNode(id)}
                    onToggleCompare={handleToggleCompare}
                    onAskCompanion={(q) => {
                      setMobileDetailsOpen(false);
                      setMobileChatCollapsed(false);
                      handleSendMessage(q);
                    }}
                    onStartAltFromNode={(id) => {
                      setMobileDetailsOpen(false);
                      handleStartAltFromNode(id);
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'whoami' && (
          <WhoAmIGame
            existingResult={discoveryResult}
            onComplete={(res) => {
              setDiscoveryResult(res);
              setXp((prev) => prev + 40);
            }}
            onExploreNodeOnMap={handleJumpToNode}
          />
        )}

        {activeTab === 'compare' && (
          <CompareView
            compareIds={compareIds}
            onAddCompareId={(id) =>
              setCompareIds((prev) =>
                prev.includes(id) || prev.length >= 3 ? prev : [...prev, id]
              )
            }
            onRemoveCompareId={(id) =>
              setCompareIds((prev) => prev.filter((item) => item !== id))
            }
            onOpenOnMap={handleJumpToNode}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView
            steps={roadmapSteps}
            primaryPath={primaryPath}
            altPath={altPath}
            onSyncFromPath={(pathIds) => setRoadmapSteps(createRoadmapStepsFromPath(pathIds))}
            onToggleStepComplete={(stepId) =>
              setRoadmapSteps((prev) =>
                prev.map((s) => (s.id === stepId ? { ...s, completed: !s.completed } : s))
              )
            }
            onUpdateStepNote={(stepId, note) =>
              setRoadmapSteps((prev) =>
                prev.map((s) => (s.id === stepId ? { ...s, notes: note } : s))
              )
            }
            onRemoveStep={(stepId) =>
              setRoadmapSteps((prev) => prev.filter((s) => s.id !== stepId))
            }
            onAddNodeToRoadmap={(nodeId) => {
              const newSteps = createRoadmapStepsFromPath([nodeId]);
              if (newSteps[0]) {
                setRoadmapSteps((prev) => [
                  ...prev,
                  { ...newSteps[0], id: `step-${nodeId}-${Date.now()}` },
                ]);
              }
            }}
            onOpenOnMap={handleJumpToNode}
          />
        )}
      </main>

      {/* Modals */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleJumpToNode}
      />

      <BadgesModal
        isOpen={badgesOpen}
        onClose={() => setBadgesOpen(false)}
        xp={xp}
        exploredCount={exploredNodeIds.length}
        totalNodesCount={ALL_NODES_LIST.length}
        unlockedBadgeIds={unlockedBadgeIds}
        onResetProgress={handleResetAllProgress}
      />
    </div>
  );
}
