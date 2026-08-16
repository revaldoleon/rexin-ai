import { tool } from 'ai';
import { z } from 'zod';

export const createArtifactTool = tool({
  description:
    'Create a text artifact for writing content like essays, papers, articles, technical documents, etc.',
  inputSchema: z.object({
    title: z.string().describe('The title of the artifact'),
    description: z.string().describe('A brief description of what the artifact is about'),
    content: z.string().describe('The full content of the artifact'),
    type: z.enum(['essay', 'paper', 'article', 'technical', 'blog', 'other']).describe('The type of writing'),
  }),
  execute: async ({ title, description, content, type }) => {
    return {
      title,
      description,
      content,
      type,
    }
  },
})