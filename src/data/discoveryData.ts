import { BadgeDefinition, DiscoveryGameResult } from '../types/career';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_step',
    title: 'First Spark',
    description: 'Started mapping your educational journey from your current stage.',
    iconName: 'Sparkles',
    requirementText: 'Explore 2 career nodes',
  },
  {
    id: 'science_explorer',
    title: 'Science Explorer',
    description: 'Investigated science, medical, or research pathways.',
    iconName: 'Atom',
    requirementText: 'Explore 3 Science or Research nodes',
  },
  {
    id: 'tech_explorer',
    title: 'Tech Explorer',
    description: 'Dived into engineering, software, electronics, or emerging tech roles.',
    iconName: 'Code2',
    requirementText: 'Explore 3 Technology nodes',
  },
  {
    id: 'creative_thinker',
    title: 'Creative & Craft Thinker',
    description: 'Explored architecture, design, hands-on trades, or portfolio projects.',
    iconName: 'Palette',
    requirementText: 'Explore 2 Creative or Project nodes',
  },
  {
    id: 'future_entrepreneur',
    title: 'Future Entrepreneur',
    description: 'Checked out startups, independent SaaS, commerce, or consulting.',
    iconName: 'Rocket',
    requirementText: 'Explore 2 Business or Startup nodes',
  },
  {
    id: 'problem_solver',
    title: 'Problem Solver',
    description: 'Traced a full multi-level path all the way from school to real skills and outcomes.',
    iconName: 'Compass',
    requirementText: 'Reach depth of 5+ connected nodes',
  },
  {
    id: 'career_detective',
    title: 'Career Detective',
    description: 'Compared careers side-by-side or explored an alternative What-If branch.',
    iconName: 'Scale',
    requirementText: 'Use Career Comparison or What-If Path',
  },
];

export interface DiscoveryLevel {
  level: number;
  title: string;
  minXp: number;
}

export const DISCOVERY_LEVELS: DiscoveryLevel[] = [
  { level: 1, title: 'Curiosity Spark', minXp: 0 },
  { level: 2, title: 'Pathfinder', minXp: 60 },
  { level: 3, title: 'Branch Navigator', minXp: 140 },
  { level: 4, title: 'Horizon Architect', minXp: 240 },
  { level: 5, title: 'Career Master', minXp: 360 },
];

export function getDiscoveryLevel(xp: number): {
  current: DiscoveryLevel;
  next: DiscoveryLevel | null;
  progressPct: number;
} {
  let current = DISCOVERY_LEVELS[0];
  for (const lvl of DISCOVERY_LEVELS) {
    if (xp >= lvl.minXp) {
      current = lvl;
    }
  }
  const idx = DISCOVERY_LEVELS.findIndex((l) => l.level === current.level);
  const next = idx < DISCOVERY_LEVELS.length - 1 ? DISCOVERY_LEVELS[idx + 1] : null;
  if (!next) {
    return { current, next: null, progressPct: 100 };
  }
  const span = next.minXp - current.minXp;
  const pct = Math.min(100, Math.round(((xp - current.minXp) / span) * 100));
  return { current, next, progressPct: pct };
}

export interface ScenarioOption {
  id: string;
  label: string;
  subtitle: string;
  iconName: string;
  themes: Record<'analytical' | 'builder' | 'care' | 'creative' | 'leadership', number>;
}

export interface DiscoveryScenario {
  id: string;
  question: string;
  context: string;
  options: ScenarioOption[];
}

export const DISCOVERY_SCENARIOS: DiscoveryScenario[] = [
  {
    id: 'enjoy_doing',
    question: 'On a free Saturday afternoon, what pulls you in naturally?',
    context: 'Pick what feels genuinely fun—there are no wrong answers.',
    options: [
      {
        id: 'puzzles',
        label: 'Solving tricky puzzles & logic riddles',
        subtitle: 'Breaking down how complex systems work',
        iconName: 'BrainCircuit',
        themes: { analytical: 3, builder: 1, care: 0, creative: 0, leadership: 1 },
      },
      {
        id: 'making',
        label: 'Building or fixing something hands-on',
        subtitle: 'Tinkering with circuits, apps, bikes, or tools',
        iconName: 'Wrench',
        themes: { analytical: 1, builder: 3, care: 0, creative: 1, leadership: 0 },
      },
      {
        id: 'helping',
        label: 'Helping someone recover, learn, or feel heard',
        subtitle: 'Understanding biology, health, or human behaviour',
        iconName: 'HeartPulse',
        themes: { analytical: 1, builder: 0, care: 3, creative: 0, leadership: 1 },
      },
      {
        id: 'designing',
        label: 'Sketching spaces, interfaces, or new ideas',
        subtitle: 'Imagining how things look and feel',
        iconName: 'Palette',
        themes: { analytical: 0, builder: 1, care: 0, creative: 3, leadership: 1 },
      },
      {
        id: 'organising',
        label: 'Organising events, budgets, or teams',
        subtitle: 'Turning messy plans into smooth results',
        iconName: 'TrendingUp',
        themes: { analytical: 1, builder: 0, care: 1, creative: 0, leadership: 3 },
      },
    ],
  },
  {
    id: 'exciting_challenge',
    question: 'Which real-world challenge sounds most exciting to tackle?',
    context: 'Imagine working on a 6-month project with a supportive mentor.',
    options: [
      {
        id: 'app',
        label: 'Building a smart app or cybersecurity tool',
        subtitle: 'Software, AI, or protecting digital networks',
        iconName: 'Code2',
        themes: { analytical: 2, builder: 2, care: 0, creative: 1, leadership: 0 },
      },
      {
        id: 'science',
        label: 'Investigating a scientific or medical mystery',
        subtitle: 'Lab experiments, genetics, or patient care',
        iconName: 'Microscope',
        themes: { analytical: 2, builder: 0, care: 3, creative: 0, leadership: 0 },
      },
      {
        id: 'building',
        label: 'Designing a green building or electric vehicle',
        subtitle: 'Architecture, civil infra, or hardware machines',
        iconName: 'Compass',
        themes: { analytical: 1, builder: 3, care: 0, creative: 2, leadership: 0 },
      },
      {
        id: 'business',
        label: 'Starting a business or advising financial decisions',
        subtitle: 'Markets, startups, law, or Chartered Accountancy',
        iconName: 'Rocket',
        themes: { analytical: 2, builder: 0, care: 0, creative: 0, leadership: 3 },
      },
      {
        id: 'public',
        label: 'Improving public policy, farms, or local governance',
        subtitle: 'Civil services, law, or agricultural innovation',
        iconName: 'Landmark',
        themes: { analytical: 1, builder: 0, care: 2, creative: 0, leadership: 3 },
      },
    ],
  },
  {
    id: 'learning_style',
    question: 'How do you learn a new concept fastest?',
    context: 'Knowing how you absorb skills helps pick between Diploma, Degree, or Labs.',
    options: [
      {
        id: 'theory_math',
        label: 'Deriving why it works with maths & logic',
        subtitle: 'Great match for MPC, B.Tech, Economics, or Research',
        iconName: 'Sigma',
        themes: { analytical: 3, builder: 1, care: 0, creative: 0, leadership: 0 },
      },
      {
        id: 'workshop',
        label: 'Touching the equipment and trying it immediately',
        subtitle: 'Great match for Polytechnic, ITI, Embedded, or Labs',
        iconName: 'Cpu',
        themes: { analytical: 0, builder: 3, care: 0, creative: 1, leadership: 0 },
      },
      {
        id: 'observation',
        label: 'Observing real living systems & case studies',
        subtitle: 'Great match for BiPC, Medicine, Agri, or Law',
        iconName: 'Dna',
        themes: { analytical: 1, builder: 0, care: 3, creative: 0, leadership: 1 },
      },
      {
        id: 'visual_story',
        label: 'Sketching diagrams, prototypes, or debating ideas',
        subtitle: 'Great match for Architecture, Frontend, Design, or Law',
        iconName: 'Layers',
        themes: { analytical: 0, builder: 1, care: 0, creative: 3, leadership: 1 },
      },
    ],
  },
  {
    id: 'impact_goal',
    question: 'Five years from now, what kind of impact makes you proudest?',
    context: 'Think about the daily environment where you thrive.',
    options: [
      {
        id: 'tech_scale',
        label: 'Shipping technology used by millions',
        subtitle: 'Product engineering, AI, cloud, or indie startups',
        iconName: 'Globe2',
        themes: { analytical: 2, builder: 2, care: 0, creative: 1, leadership: 1 },
      },
      {
        id: 'healing',
        label: 'Healing people, animals, or advancing medicines',
        subtitle: 'Clinical medicine, pharmacy R&D, or allied care',
        iconName: 'Stethoscope',
        themes: { analytical: 1, builder: 0, care: 3, creative: 0, leadership: 0 },
      },
      {
        id: 'infrastructure',
        label: 'Creating physical machines, chips, or structures',
        subtitle: 'Semiconductors, EVs, robotics, or civil infra',
        iconName: 'Cog',
        themes: { analytical: 1, builder: 3, care: 0, creative: 1, leadership: 0 },
      },
      {
        id: 'justice_finance',
        label: 'Protecting fairness, public trust, or financial health',
        subtitle: 'Civil services, CA/CMA, law, or corporate strategy',
        iconName: 'Scale',
        themes: { analytical: 2, builder: 0, care: 1, creative: 0, leadership: 3 },
      },
    ],
  },
];

export function computeDiscoveryProfile(selectedOptions: ScenarioOption[]): DiscoveryGameResult {
  const scores = {
    analytical: 0,
    builder: 0,
    care: 0,
    creative: 0,
    leadership: 0,
  };

  for (const opt of selectedOptions) {
    scores.analytical += opt.themes.analytical;
    scores.builder += opt.themes.builder;
    scores.care += opt.themes.care;
    scores.creative += opt.themes.creative;
    scores.leadership += opt.themes.leadership;
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const top1 = sorted[0][0];
  const top2 = sorted[1][0];

  const themeLabels: Record<string, string> = {
    analytical: 'Analytical & Systems Thinking',
    builder: 'Hands-On Engineering & Making',
    care: 'Life Sciences & Human Impact',
    creative: 'Spatial Design & Creative Problem-Solving',
    leadership: 'Strategy, Governance & Enterprise',
  };

  const strengthMap: Record<string, string[]> = {
    analytical: ['Pattern recognition', 'Quantitative reasoning', 'Structured debugging'],
    builder: ['Practical prototyping', 'Hardware/software execution', 'Learning by doing'],
    care: ['Observation & empathy', 'Biological curiosity', 'Steady care under pressure'],
    creative: ['Visual storytelling', 'User-centric thinking', 'Original ideation'],
    leadership: ['Decision coordination', 'Financial & civic awareness', 'Clear communication'],
  };

  const suggestedMap: Record<string, string[]> = {
    analytical: ['inter_mpc', 'btech_cse', 'job_aiml_eng', 'course_bsc_mpc'],
    builder: ['polytechnic_diploma', 'dip_ece', 'btech_ece', 'job_embedded_eng'],
    care: ['inter_bipc', 'course_mbbs', 'course_bpharm', 'course_allied_health'],
    creative: ['course_barch', 'job_frontend_dev', 'path_design_foundation', 'ent_saas_product'],
    leadership: ['inter_mec', 'path_ca', 'course_law', 'govt_upsc_cse'],
  };

  const altMap: Record<string, string[]> = {
    analytical: ['inter_mec', 'course_economics', 'job_cybersecurity'],
    builder: ['iti_trades', 'btech_mech', 'ent_tech_startup'],
    care: ['course_agri', 'course_lifesci', 'res_orgs'],
    creative: ['job_fullstack_dev', 'course_bba', 'ent_tech_startup'],
    leadership: ['course_mba', 'govt_state_psc', 'ent_tech_startup'],
  };

  return {
    completedAt: Date.now(),
    topThemes: [themeLabels[top1], themeLabels[top2]],
    strengths: [...strengthMap[top1].slice(0, 2), strengthMap[top2][0]],
    suggestedNodeIds: Array.from(new Set([...suggestedMap[top1], ...suggestedMap[top2].slice(0, 2)])),
    alternativeNodeIds: Array.from(new Set([...altMap[top1], ...altMap[top2].slice(0, 1)])),
    summary: `Your choices lean toward ${themeLabels[top1]} paired with ${themeLabels[top2]}. These are starting trails to explore on the mind map—never fixed limits!`,
  };
}
