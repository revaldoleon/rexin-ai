import { tool } from 'ai';
import { z } from 'zod';

export const createPlanTool = tool({
  description:
    'Create a comprehensive research plan with structured sections including introduction, problem statement, objectives, methodology, literature review, analysis, and conclusion. Use this to organize a web-based research project.',
  inputSchema: z.object({
    title: z.string().describe('Research plan title summarizing the main research topic'),
    description: z.string().describe('Research background, scope, objectives, and key research questions'),
    content: z.string().describe('Structured research plan with sections: Pendahuluan (Introduction), Rumusan Masalah (Problem Statement), Tujuan Penelitian (Research Objectives), Metodologi (Methodology using web search), Tinjauan Pustaka (Literature Review), Analisis (Analysis), and Kesimpulan (Conclusion)'),
  }),
  execute: async ({ title, description, content }) => {
    return {
      title,
      description,
      content,
    };
  },
});