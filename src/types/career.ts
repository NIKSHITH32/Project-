export type NodeCategory =
  | 'education'
  | 'science'
  | 'technology'
  | 'creative'
  | 'business'
  | 'career';

export type CareerNodeType =
  | 'qualification'
  | 'stream'
  | 'course'
  | 'exam'
  | 'pathway_group'
  | 'specialisation'
  | 'skill'
  | 'project'
  | 'job'
  | 'higher_study'
  | 'research'
  | 'entrepreneurship';

export type ExamClassification =
  | 'Entrance Examination'
  | 'Admission Test'
  | 'Recruitment Examination'
  | 'Eligibility Test'
  | 'Professional Certification'
  | 'Language Proficiency Test';

export type SectorType = 'Government' | 'Private' | 'Research' | 'Entrepreneurship' | 'Academic';
export type RegionScope = 'Telangana & AP' | 'National (India)' | 'Global';

export interface SourceReference {
  label: string;
  url: string;
}

export interface CareerNodeData {
  id: string;
  parentIds: string[];
  category: NodeCategory;
  nodeType: CareerNodeType;
  title: string;
  shortLabel: string;
  subtitle: string;
  iconName: string;
  description: string;
  whatIsIt: string;
  eligibility: string;
  examClassification?: ExamClassification;
  examPurpose?: string;
  examStructure?: string;
  relatedExams?: string[];
  subjects?: string[];
  whatYouLearn?: string[];
  skills?: string[];
  toolsUsed?: string[];
  sampleProjects?: string[];
  specialisations?: string[];
  certifications?: string[];
  entryOpportunities?: string[];
  growthPaths?: string[];
  higherStudies?: string[];
  duration?: string;
  approxCost?: string;
  scope?: string[];
  sector?: SectorType[];
  region?: RegionScope;
  distinctionNote?: string;
  verificationNotice?: string;
  sourceReferences: SourceReference[];
  lastVerified: string;
  nextNodeIds: string[];
  companionPrompt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  timestamp: number;
  suggestedNodeIds?: string[];
  engine?: 'gemini' | 'guided';
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  iconName: string;
  requirementText: string;
}

export interface DiscoveryGameResult {
  completedAt: number;
  topThemes: string[];
  strengths: string[];
  suggestedNodeIds: string[];
  alternativeNodeIds: string[];
  summary: string;
}

export interface RoadmapStep {
  id: string;
  nodeId: string;
  title: string;
  stageType: string;
  duration?: string;
  prepChecklist: string[];
  notes?: string;
  completed?: boolean;
}

export interface PersistedProgress {
  xp: number;
  exploredNodeIds: string[];
  unlockedBadgeIds: string[];
  primaryPath: string[];
  altPath: string[];
  expandedNodeIds: string[];
  activeNodeId: string | null;
  roadmapSteps: RoadmapStep[];
  discoveryResult: DiscoveryGameResult | null;
  compareIds: string[];
  theme: 'light' | 'dark';
}
