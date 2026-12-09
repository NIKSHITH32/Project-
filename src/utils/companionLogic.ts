import { ALL_NODES_LIST, CAREER_GRAPH } from '../data/careerGraph';
import { CareerNodeData } from '../types/career';

export interface GuidedReply {
  text: string;
  suggestedNodeIds: string[];
}

/**
 * Generates an accurate, structured rule-based companion answer when Live AI is not connected
 * or as instant knowledge-graph guidance.
 */
export function buildGuidedReply(
  question: string,
  activeNodeId: string | null,
  primaryPath: string[]
): GuidedReply {
  const q = question.toLowerCase().trim();
  const activeNode: CareerNodeData | undefined = activeNodeId ? CAREER_GRAPH[activeNodeId] : undefined;

  // Match keywords against graph nodes
  const matchedNodes = ALL_NODES_LIST.filter((n) => {
    const haystack = `${n.title} ${n.shortLabel} ${n.subtitle} ${n.description} ${(n.subjects ?? []).join(' ')} ${(n.skills ?? []).join(' ')}`.toLowerCase();
    const tokens = q.split(/\s+/).filter((t) => t.length >= 3);
    return tokens.some((t) => haystack.includes(t));
  }).slice(0, 4);

  if (q.includes('ielts') || q.includes('toefl') || q.includes('language')) {
    return {
      text: 'IELTS and TOEFL are English Language Proficiency Tests—they prove English fluency for admissions and visas abroad, not subject knowledge. You may still need GRE, GMAT, or portfolio reviews depending on the university.',
      suggestedNodeIds: ['exam_ielts', 'exam_gre', 'course_ms_abroad'],
    };
  }

  if (q.includes('ecet') || q.includes('lateral') || q.includes('diploma')) {
    return {
      text: 'After a 3-year Polytechnic Diploma, TS/AP ECET lets you enter directly into the 2nd year of B.Tech (saving 1 full year). You can also pursue NATS apprenticeships or SSC/RRB Junior Engineer roles.',
      suggestedNodeIds: ['exam_ecet', 'btech_ece', 'path_apprenticeship', 'govt_dip_jobs'],
    };
  }

  if (q.includes('gate') || q.includes('m.tech') || q.includes('mtech') || q.includes('psu')) {
    return {
      text: 'GATE is a national postgraduate entrance & PSU screening exam. Qualifying GATE opens M.Tech/PhD at IITs, IISc, and NITs (with a ₹12,400/month stipend) as well as officer recruitment at PSUs like IOCL, ONGC, NTPC, and PGCIL.',
      suggestedNodeIds: ['exam_gate_cs', 'course_mtech_cse', 'govt_psu_gate', 'res_assistant'],
    };
  }

  if (q.includes('degree') && q.includes('job')) {
    return {
      text: 'A degree (like B.Tech CSE or B.Com) is your academic qualification, while a job title (like Software Developer or Cybersecurity Analyst) depends on applied skills, projects, and internships. Explore the Private Jobs or Govt Careers nodes to see exact role requirements.',
      suggestedNodeIds: ['job_software_dev', 'job_cybersecurity', 'cse_private'],
    };
  }

  if (q.includes('next') || q.includes('study') || q.includes('what should')) {
    if (activeNode && activeNode.nextNodeIds.length > 0) {
      const nextNames = activeNode.nextNodeIds
        .slice(0, 4)
        .map((id) => CAREER_GRAPH[id]?.shortLabel)
        .filter(Boolean)
        .join(', ');
      return {
        text: `From ${activeNode.title}, your direct connected branches are ${nextNames}. Click any highlighted or muted sibling node on the canvas to expand its eligibility, subjects, and career outcomes.`,
        suggestedNodeIds: activeNode.nextNodeIds.slice(0, 4),
      };
    }
  }

  if (q.includes('govt') || q.includes('government') || q.includes('upsc') || q.includes('tspsc') || q.includes('appsc')) {
    return {
      text: 'Not every government post accepts every degree: UPSC CSE, SSC CGL, and TGPSC/APPSC Group 1/2 accept any recognised graduate, whereas PSUs, ISRO, DRDO, and State AEE require specific engineering branches.',
      suggestedNodeIds: ['govt_upsc_cse', 'govt_state_psc', 'govt_psu_gate', 'govt_sci_orgs'],
    };
  }

  if (matchedNodes.length > 0) {
    const top = matchedNodes[0];
    return {
      text: `${top.title}: ${top.description} Eligibility: ${top.eligibility}`,
      suggestedNodeIds: matchedNodes.map((n) => n.id),
    };
  }

  const pathLabels = primaryPath
    .map((id) => CAREER_GRAPH[id]?.shortLabel)
    .filter(Boolean)
    .join(' → ');

  if (activeNode) {
    return {
      text: `You are currently inspecting ${activeNode.title}${pathLabels ? ` along (${pathLabels})` : ''}. Try clicking connected branches on the map—or ask me about eligibility, entrance exams like EAPCET/GATE/NEET/ECET, or specific job skills!`,
      suggestedNodeIds: activeNode.nextNodeIds.slice(0, 3),
    };
  }

  return {
    text: 'Start by clicking your current education stage on the mind map (like SSC / 10th, Intermediate, Polytechnic, ITI, or UG Degree). Every click expands new branches live!',
    suggestedNodeIds: ['ssc_10th', 'inter_entry', 'diploma_entry', 'degree_entry'],
  };
}
