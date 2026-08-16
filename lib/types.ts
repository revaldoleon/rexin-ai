import type { InferUITool, UIMessage } from "ai";
import { z } from "zod";
import type { webSearchTool } from "./tools/web-search";
import type { createArtifactTool } from "./tools/create-artifact";
import type { createPlanTool } from "./tools/create-plan";

export const messageMetadataSchema = z.object({
  createdAt: z.string(),
});

export type MessageMetadata = z.infer<typeof messageMetadataSchema>;

type webSearchTool = InferUITool<typeof webSearchTool>;
type createArtifactTool = InferUITool<typeof createArtifactTool>;
type createPlanTool = InferUITool<typeof createPlanTool>;

export type ChatTools = {
  webSearchTool: webSearchTool;
  createArtifactTool: createArtifactTool;
  createPlanTool: createPlanTool;
};

export type CustomUIDataTypes = {
  textDelta: string;
  imageDelta: string;
  sheetDelta: string;
  codeDelta: string;
  appendMessage: string;
  id: string;
  title: string;
  clear: null;
  finish: null;
  "chat-title": string;
};

export type ChatMessage = UIMessage<
  MessageMetadata,
  CustomUIDataTypes,
  ChatTools
>;

export type Attachment = {
  name: string;
  url: string;
  contentType: string;
};