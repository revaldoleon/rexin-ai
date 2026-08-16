import { streamText, isStepCount, convertToModelMessages, toUIMessageStream, createUIMessageStreamResponse, createAgentUIStreamResponse } from 'ai';
import { webSearchTool } from "@/lib/tools/web-search";
import { createArtifactTool } from "@/lib/tools/create-artifact";
import { createDeepResearchAgent } from "@/lib/deepResearch";
import { getSession, getChatById, saveChat, saveMessages, updateChatTitleById } from '@/lib/db/queries';
import { generateTitleFromUserMessage } from "@/app/(chat)/actions";
import { type Message } from '@/lib/db/schema';
import { type Attachment, type ChatMessage } from "@/lib/types";
import { provider } from "@/lib/provider";
import { redirect } from 'next/navigation';
import { generateUUID } from "@/lib/utils";

export const maxDuration = 30;

export async function POST(req: Request) {
  const {
    messages,
    model,
    webSearch,
    artifact,
    deepResearch,
    executeResearch,
    chatId,
    uploadedAttachments,
  }: {
    messages: ChatMessage[];
    model: string;
    webSearch: boolean;
    artifact: boolean;
    deepResearch: boolean;
    executeResearch?: boolean;
    chatId: string;
    uploadedAttachments?: Attachment[];
  } = await req.json();

  const session = await getSession();
  if (!session?.user?.id) {
    redirect('/sign-in');
  }

  const existingChat = await getChatById({ id: chatId });
  let titlePromise: Promise<string> | null = null;

  if (!existingChat) {
    await saveChat({ id: chatId, userId: session.user.id, title: "New chat", visibility: 'private' });
    titlePromise = generateTitleFromUserMessage({ message: messages[0] });
  }

  const lastUserMessage = messages[messages.length - 1];
  await saveMessages({
    messages: [{
      id: generateUUID(),
      role: 'user',
      parts: lastUserMessage.parts,
      chatId,
      attachments: uploadedAttachments ?? [],
      createdAt: new Date(),
    } as Message],
  });

  const onFinish = async ({ responseMessage }: { responseMessage: { role: string; parts: unknown[] } }) => {
    await saveMessages({
      messages: [{
        id: generateUUID(),
        role: responseMessage.role,
        parts: responseMessage.parts,
        chatId,
        attachments: [],
        createdAt: new Date(),
      } as Message],
    });
    if (titlePromise) {
      const title = await titlePromise;
      if (title) {
        await updateChatTitleById({ chatId, title });
      }
    }
  };

  if (deepResearch || executeResearch) {
    const agent = createDeepResearchAgent(model, executeResearch ? 'research' : 'plan');
    return createAgentUIStreamResponse({
      agent,
      uiMessages: messages,
      onFinish,
    });
  }

  const result = streamText({
    model: provider.languageModel(model),
    messages: await convertToModelMessages(messages),
    system: 'You are a helpful assistant that can answer questions and help with tasks',
    tools: {
      ...(webSearch && { webSearch: webSearchTool }),
      ...(artifact && { createArtifact: createArtifactTool }),
    },
    stopWhen: isStepCount(5),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      sendSources: true,
      sendReasoning: true,
      onFinish,
    }),
  });
}
