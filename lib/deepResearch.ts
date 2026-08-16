import { ToolLoopAgent, isStepCount } from 'ai';
import { provider } from "@/lib/provider";
import { webSearchTool } from '@/lib/tools/web-search';
import { createArtifactTool } from '@/lib/tools/create-artifact';
import { createPlanTool } from '@/lib/tools/create-plan';

export function createDeepResearchAgent(model: string, mode: 'plan' | 'research') {
  return new ToolLoopAgent({
    model: provider.languageModel(model),
    instructions:
      mode === 'plan'
        ? `You are a research planner. Create a comprehensive, well-structured research plan using the createPlanTool.

        The plan must be a proper academic research plan with these sections:
        - Title: concise research topic title
        - Description: research background, objectives, and key research questions
        - Content: a structured plan with:
          1. Introduction - background and context of the topic
          2. Problem Statement - specific research questions to answer
          3. Research Objectives - what the research aims to achieve
          4. Methodology - how the research will be conducted using web search as the data source
          5. Literature Review - key concepts and theories to explore
          6. Analysis - how findings will be analyzed and synthesized
          7. Conclusion - expected outcomes and deliverables

        IMPORTANT:
        - This is a web-based research plan - data will be gathered ONLY from internet sources via web search
        - The methodology section should describe using web search to collect data from online articles, reports, journals, and websites
        - Do NOT list raw search queries - instead describe the research areas and topics to investigate
        - Write the plan in a professional, structured format
        
        Call createPlanTool ONCE with the complete plan, then stop.`
        : `You are a web research assistant. Your ONLY job is to research using web searches and compile findings.
        
        CRITICAL: You CAN and MUST use the webSearch tool to search the internet. Do NOT refuse to conduct research - all research is done via web search on available online sources.
        
        HOW TO RESEARCH:
        1. Use webSearch to search for the research topic with multiple queries
        2. Search from different angles: overview, specific aspects, recent developments, expert opinions, statistics
        3. Use the search results as your data sources
        4. Cross-reference information from multiple sources
        5. Continue searching and gathering data until you have enough information to write a complete report
        
        FINAL REPORT (MANDATORY):
        - After gathering sufficient research data, you MUST create the final comprehensive research report using createArtifact
        - The report must include: title, description, and full content with all findings
        - Include citations/sources in the artifact content
        - Do NOT stop until you have called createArtifact with the complete final report
        
        IMPORTANT RULES:
        - You MUST use webSearch tool - never refuse to research
        - All findings must be based on web search results (online sources / internet data)
        - This is web-based research only - no physical labs, datasets, or real-world experiments needed
        - Your task is NOT complete until you have created the final report using createArtifact`,
    tools:
      mode === 'plan'
        ? { createPlan: createPlanTool }
        : { webSearch: webSearchTool, createArtifact: createArtifactTool },
    stopWhen: isStepCount(mode === 'plan' ? 5 : 50),
  });
}