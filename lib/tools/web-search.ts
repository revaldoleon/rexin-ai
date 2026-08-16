import { tool } from "ai"
import { z } from "zod"
import Exa from "exa-js"

const exa = new Exa(process.env.EXA_API_KEY)

const cleanContent = (content: string): string => {
  return content
    .replace(/\[([^\]]+)\]$$[^)]+$$/g, "$1")
    .replace(/(^|\n)\s*#{1,6}\s*/g, "\n")
    .replace(/(^|\n)\s*>\s*/g, "\n")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/\|[-\s]+\|/g, "")
    .replace(/\|/g, " ")
    .replace(/\n{2,}/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .trim()
}

export const webSearchTool = tool({
  description: "Search the web for up-to-date information",
  inputSchema: z.object({
    query: z.string().min(1).max(200).describe("The search query"),
  }),
  execute: async ({ query }) => {
    const { results } = await exa.searchAndContents(query, {
      type: "auto",
      livecrawl: "always",
      numResults: 5,
    })
    return results.map((r: any) => ({
      title: r.title,
      url: r.url,
      content: cleanContent((r.text || "").slice(0, 1000)),
      image: r.image,
      favicon: r.favicon,
      publishedDate: r.publishedDate,
    }))
  },
})
