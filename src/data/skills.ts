export type SkillGroup = { id: string; code: string; title: string; items: string[] };

export const skillGroups: SkillGroup[] = [
  { id: 'programming', code: 'SYS-01', title: 'Programming', items: ['Python', 'Java', 'JavaScript', 'TypeScript'] },
  { id: 'backend', code: 'SYS-02', title: 'Backend', items: ['FastAPI', 'Node.js', 'Express', 'REST APIs'] },
  { id: 'frontend', code: 'SYS-03', title: 'Frontend', items: ['React', 'HTML', 'CSS', 'Tailwind CSS'] },
  { id: 'databases', code: 'SYS-04', title: 'Databases', items: ['PostgreSQL', 'MongoDB', 'SQL'] },
  { id: 'aiml', code: 'SYS-05', title: 'AI / ML', items: ['Machine Learning', 'LLMs', 'RAG', 'LangChain', 'LangGraph', 'NLP'] },
  { id: 'voice', code: 'SYS-06', title: 'Voice AI', items: ['Pipecat', 'STT', 'TTS', 'Audio Streaming'] },
  { id: 'cloud', code: 'SYS-07', title: 'Cloud & DevOps', items: ['AWS', 'Azure', 'GCP', 'Docker', 'Linux', 'Git', 'GitHub'] },
];
