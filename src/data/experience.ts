export type TimelineEntry = {
  id: string;
  kind: 'work' | 'education';
  date: string;
  title: string;
  org: string;
  summary: string;
  areas?: string[];
};

export const timeline: TimelineEntry[] = [
  {
    id: 'farmvaidya',
    kind: 'work',
    date: 'May 2026 – Oct 2026',
    title: 'AI Engineering Intern',
    org: 'Farm Vaidya AI Tech Private Limited',
    summary: 'Worked on real-time voice AI, LLM integration, and speech processing solutions.',
    areas: [
      'Python',
      'Real-time voice AI',
      'Speech processing',
      'LLM integration',
      'RAG applications',
      'Backend APIs',
      'AI engineering',
      'System integration',
    ],
  },
  {
    id: 'btech',
    kind: 'education',
    date: '3 May 2026',
    title: 'B.Tech in Computer Science & Engineering',
    org: 'Anurag University',
    summary: 'Graduated with a Bachelor of Technology in Computer Science and Engineering.',
  },
];
