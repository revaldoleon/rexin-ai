'use client';

import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import {
  Attachment,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ai-elements/attachments";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import {
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
} from '@/components/ai-elements/message';
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEmpty,
  ModelSelectorGroup,
  ModelSelectorInput,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorLogo,
  ModelSelectorLogoGroup,
  ModelSelectorName,
  ModelSelectorTrigger,
} from "@/components/ai-elements/model-selector"
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputButton,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  usePromptInputAttachments,
} from '@/components/ai-elements/prompt-input';
import {
  Artifact,
  ArtifactHeader,
  ArtifactTitle,
  ArtifactDescription,
  ArtifactContent,
  ArtifactClose,
} from '@/components/ai-elements/artifact';
import {
  Plan,
  PlanHeader,
  PlanTitle,
  PlanDescription,
  PlanContent,
  PlanFooter,
  PlanAction,
  PlanTrigger,
} from '@/components/ai-elements/plan';
import type { ChatMessage } from "@/lib/types";
import { models } from "@/lib/models";
import { useRef, useState, useEffect, useCallback } from 'react';
import { useChat } from '@ai-sdk/react';
import type { FileUIPart } from 'ai';
import { CopyIcon, GlobeIcon, CheckIcon, RefreshCcwIcon, MicIcon, ArrowUpIcon, FileText, Lightbulb, PenTool } from 'lucide-react';
import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from '@/components/ai-elements/sources';
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from '@/components/ai-elements/reasoning';
import { Loader } from '@/components/ai-elements/loader';
import { Button } from "@/components/ui/button";

const PromptInputAttachmentsDisplay = () => {
  const attachments = usePromptInputAttachments();
  if (attachments.files.length === 0) {
    return null;
  }
  return (
    <Attachments variant="inline">
      {attachments.files.map((attachment) => (
        <Attachment
          data={attachment}
          key={attachment.id}
          onRemove={() => attachments.remove(attachment.id)}
        >
          <AttachmentPreview />
          <AttachmentRemove />
        </Attachment>
      ))}
    </Attachments>
  );
};

const CustomPromptInputActionAddAttachments = () => {
  const attachments = usePromptInputAttachments();

  const handleSelect = useCallback(
    async (e: Event) => {
      e.preventDefault();
      
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '*/*';
      fileInput.multiple = true;
      
      fileInput.onchange = async (event) => {
        const target = event.target as HTMLInputElement;
        if (target.files && target.files.length > 0) {
          const files = Array.from(target.files);
          target.value = '';
          
          for (const file of files) {
            try {
              const formData = new FormData();
              formData.append('file', file);

              const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
              });

              if (!response.ok) {
                const errorData = await response.json();
                console.error('Upload failed:', errorData.error);
                continue;
              }

              const result = await response.json();
              
              const blobResponse = await fetch(result.url);
              const blob = await blobResponse.blob();
              const uploadedFile = new File([blob], file.name, {
                type: result.contentType || file.type
              });
              
              attachments.add([uploadedFile]);
            } catch (error) {
              console.error('Error uploading file:', error);
            }
          }
        }
      };
      
      fileInput.click();
    },
    [attachments]
  );

  return (
    <PromptInputActionAddAttachments onSelect={handleSelect} />
  );
};

interface ChatInterfaceProps {
  chatId: string;
  initialMessages: ChatMessage[];
  isOwner: boolean;
  visibility: "public" | "private";
}

export function ChatInterface({
  chatId,
  initialMessages,
  isOwner,
  visibility,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [webSearch, setWebSearch] = useState<boolean>(false);
  const [microphone, setMicrophone] = useState<boolean>(false);
  const [artifact, createArtifact] = useState<boolean>(false);
  const [deepResearch, setDeepResearch] = useState<boolean>(false);
  const [model, setModel] = useState<string>(models[0].id);
  const [modelSelectorOpen, setModelSelectorOpen] = useState(false);
  const [selectedArtifact, setSelectedArtifact] = useState<{
    title: string;
    description: string;
    content: string;
  } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  
  const { messages, sendMessage, status, setMessages } = useChat({
    id: chatId,
  });

  useEffect(() => {
    if (initialMessages.length > 0) {
      setMessages(initialMessages as any);
      return;
    }

    const loadMessages = async () => {
      try {
        const response = await fetch(`/api/message?chatId=${chatId}`, {
          cache: 'no-store',
        });
        if (!response.ok) {
          if (response.status === 403) {
            console.error('Forbidden: cannot access this chat');
            return;
          }
          throw new Error('Failed to load messages');
        }

        const data = await response.json();
        if (data.messages && data.messages.length > 0) {
          setMessages(data.messages as any);
        }
      } catch (error) {
        console.error('Failed to load message history:', error);
      }
    };

    if (chatId) {
      loadMessages();
    }
  }, [chatId, initialMessages, setMessages]);

  const selectedModelData = models.find((m) => m.id === model);
  const chefs = Array.from(new Set(models.map((model) => model.chef)));

  const uploadAttachmentsToBlob = useCallback(async (files: FileUIPart[]): Promise<FileUIPart[]> => {
    const uploadedParts: FileUIPart[] = [];

    for (const file of files) {
      try {
        const response = await fetch(file.url);
        const blob = await response.blob();
        const uploadFile = new File([blob], file.filename || 'attachment', {
          type: file.mediaType || 'application/octet-stream',
        });

        const formData = new FormData();
        formData.append('file', uploadFile);

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (uploadResponse.ok) {
          const data = await uploadResponse.json();
          uploadedParts.push({
            type: 'file',
            filename: file.filename || data.name,
            mediaType: data.contentType || file.mediaType,
            url: data.url,
          });
        } else {
          const error = await uploadResponse.json();
          console.error('Failed to upload attachment:', error);
        }
      } catch (error) {
        console.error('Failed to upload attachment:', error);
      }
    }

    return uploadedParts;
  }, []);

  const handleMicrophoneClick = useCallback(async () => {
    if (microphone) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      setMicrophone(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      let options: MediaRecorderOptions | undefined;
      const mimeType = 'audio/webm;codecs=opus';
      
      if (MediaRecorder.isTypeSupported(mimeType)) {
        options = { mimeType };
      }
      
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        stream.getTracks().forEach(track => track.stop());

        try {
          const formData = new FormData();
          formData.append('audio', audioBlob);

          const response = await fetch('/api/transcribe', {
            method: 'POST',
            body: formData,
          });

          if (!response.ok) {
            const errorData = await response.json();
            console.error('Transcription failed:', errorData.error);
            return;
          }

          const result = await response.json();
          const transcription = result.text;

          if (transcription) {
            setInput(prev => prev + transcription);
            setTimeout(() => {
              textareaRef.current?.focus();
            }, 100);
          }
        } catch (error) {
          console.error('Error transcribing audio:', error);
        }
      };

      mediaRecorder.start();
      setMicrophone(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setMicrophone(false);
    }
  }, [microphone]);

  const handleSubmit = async (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);

    if (!(hasText || hasAttachments)) {
      return;
    }

    const uploadedFileParts = await uploadAttachmentsToBlob(message.files);
    const uploadedAttachments = uploadedFileParts.map((part) => ({
      name: part.filename || 'attachment',
      url: part.url,
      contentType: part.mediaType || 'application/octet-stream',
      size: 0,
    }));

    window.dispatchEvent(new CustomEvent('chat-history-updated'));

    sendMessage(
      { 
        text: message.text || 'Sent with attachments',
        files: uploadedFileParts.length > 0 ? uploadedFileParts : message.files,
      },
      {
        body: {
          model: model,
          webSearch: webSearch,
          artifact: artifact,
          deepResearch: deepResearch,
          executeResearch: false,
          chatId: chatId,
          uploadedAttachments,
        },
      },
    );
    setInput('');
  };

  const handleExecuteResearch = (planTitle: string) => {
    window.dispatchEvent(new CustomEvent('chat-history-updated'));

    sendMessage(
      {
        text: `Conduct web research on the topic: ${planTitle}. Use web search to gather information from online sources and present comprehensive findings.`,
        files: [],
      },
      {
        body: {
          model: model,
          webSearch: webSearch,
          artifact: artifact,
          deepResearch: false,
          executeResearch: true,
          chatId: chatId,
        },
      },
    );
  };

  const handleRetry = () => {
    console.log("Retrying...");
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="h-screen max-w-4xl mx-auto p-6 overflow-y-auto">
        <Conversation>
            <ConversationContent>
              {messages.map((message) => (
                <div key={message.id}>
                  {message.role === "user" && message.parts.filter((part) => part.type === "file").length > 0 && (
                    <Attachments variant="grid">
                      {message.parts.filter((part) => part.type === "file").map((part, i) => (
                        <Attachment
                          key={`${message.id}-attachment-${i}`}
                          data={{ ...(part as any), id: `${message.id}-attachment-${i}` }}
                        >
                          <AttachmentPreview />
                        </Attachment>
                      ))}
                    </Attachments>
                  )}
                  {message.role === "assistant" &&
                    message.parts.filter((part) => part.type === "tool-webSearch").length > 0 && (
                      <Sources>
                        <SourcesTrigger count={message.parts.filter((part) => part.type === "tool-webSearch").length} />
                        {message.parts.map((part, i) => {
                          if (part.type === "tool-webSearch" && part.output) {
                            const output = part.output as any;
                            return (
                              <SourcesContent key={`${message.id}-${i}`}>
                                {output.map((result: any, j: number) => (
                                  <Source
                                    key={`${message.id}-${i}-${j}`}
                                    href={result.url}
                                    title={result.title || result.url}
                                  />
                                ))}
                              </SourcesContent>
                            )
                          }
                          return null
                        })}
                      </Sources>
                    )}
                  {message.parts.map((part, i) => {
                    switch (part.type) {
                      case 'text':
                        return (
                          <Message key={`${message.id}-${i}`} from={message.role}>
                            <MessageContent>
                              <MessageResponse>
                                {part.text}
                              </MessageResponse>
                            </MessageContent>
                            {message.role === 'assistant' && i === messages.length - 1 && (
                              <MessageActions>
                                <MessageAction
                                  onClick={() => handleRetry()}
                                  label="Retry"
                                >
                                  <RefreshCcwIcon className="size-3" />
                                </MessageAction>
                                <MessageAction
                                  onClick={() =>
                                    navigator.clipboard.writeText(part.text)
                                  }
                                  label="Copy"
                                >
                                  <CopyIcon className="size-3" />
                                </MessageAction>
                              </MessageActions>
                            )}
                          </Message>
                        );
                      case 'reasoning':
                        return (
                          <Reasoning
                            key={`${message.id}-${i}`}
                            className="w-full"
                            isStreaming={status === 'streaming' && i === message.parts.length - 1 && message.id === messages.at(-1)?.id}
                          >
                            <ReasoningTrigger />
                            <ReasoningContent>{part.text}</ReasoningContent>
                          </Reasoning>
                        );
                      case 'tool-createArtifact':
                        return (
                          part.state === 'output-available' && (
                            <div key={`${message.id}-${i}`} className="w-full">
                              <Artifact>
                                <ArtifactHeader>
                                  <div className="flex-1">
                                    <ArtifactTitle>{(part.output as any)?.title}</ArtifactTitle>
                                    <ArtifactDescription>{(part.output as any)?.description}</ArtifactDescription>
                                  </div>
                                  <ArtifactClose onClick={() => setSelectedArtifact(null)} />
                                </ArtifactHeader>
                                <ArtifactContent>
                                  <MessageContent>
                                    <MessageResponse>
                                      {(part.output as any)?.content}
                                    </MessageResponse>
                                  </MessageContent>
                                </ArtifactContent>
                              </Artifact>
                            </div>
                          )
                        );
                      case 'tool-createPlan':
                        return (
                          part.state === 'output-available' && (
                            <div key={`${message.id}-${i}`} className="w-full">
                              <Plan defaultOpen={false}>
                                <PlanHeader>
                                  <div>
                                    <div className="mb-4 flex items-center gap-2">
                                      <FileText className="size-4" />
                                      <PlanTitle>{(part.output as any)?.title}</PlanTitle>
                                    </div>
                                    <PlanDescription>
                                      {(part.output as any)?.description}
                                    </PlanDescription>
                                  </div>
                                  <PlanTrigger />
                                </PlanHeader>
                                <PlanContent>
                                  <MessageContent>
                                    <MessageResponse>
                                      {(part.output as any)?.content}
                                    </MessageResponse>
                                  </MessageContent>
                                </PlanContent>
                                <PlanFooter className="justify-end">
                                  <PlanAction>
                                    <Button
                                      size="sm"
                                      onClick={() => {
                                        handleExecuteResearch((part.output as any)?.title || 'Research Plan');
                                      }}
                                    >
                                      Mulai Penelitian
                                    </Button>
                                  </PlanAction>
                                </PlanFooter>
                              </Plan>
                            </div>
                          )
                        );
                      default:
                        return null;
                    }
                  })}
                </div>
              ))}
              {status === 'submitted' && <Loader />}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="grid shrink-0 gap-4 pt-4">
            <PromptInput globalDrop multiple onSubmit={handleSubmit}>
              <PromptInputAttachmentsDisplay />
              <PromptInputBody>
                <PromptInputTextarea
                  onChange={(e) => setInput(e.target.value)}
                  ref={textareaRef}
                  value={input}
                />
              </PromptInputBody>
              <PromptInputFooter>
                <PromptInputTools>
                  <PromptInputActionMenu>
                    <PromptInputActionMenuTrigger />
                    <PromptInputActionMenuContent>
                      <CustomPromptInputActionAddAttachments />
                    </PromptInputActionMenuContent>
                  </PromptInputActionMenu>
                  <PromptInputButton
                    variant={webSearch ? 'default' : 'ghost'}
                    onClick={() => setWebSearch(!webSearch)}
                  >
                    <GlobeIcon size={16} />
                    <span>Search</span>
                  </PromptInputButton>
                  <PromptInputButton
                    variant={artifact ? 'default' : 'ghost'}
                    onClick={() => createArtifact(!artifact)}
                  >
                    <PenTool size={16} />
                    <span>Artifacts</span>
                  </PromptInputButton>
                  <PromptInputButton
                    variant={deepResearch ? 'default' : 'ghost'}
                    onClick={() => setDeepResearch(!deepResearch)}
                  >
                    <Lightbulb size={16} />
                    <span>Deep Research</span>
                  </PromptInputButton>
                </PromptInputTools>
                <div className="flex items-center gap-2">
                  <ModelSelector
                    onOpenChange={setModelSelectorOpen}
                    open={modelSelectorOpen}
                  >
                    <ModelSelectorTrigger asChild>
                      <PromptInputButton>
                        {selectedModelData?.chefSlug && (
                          <ModelSelectorLogo
                            provider={selectedModelData.chefSlug}
                          />
                        )}
                        {selectedModelData?.name && (
                          <ModelSelectorName>
                            {selectedModelData.name}
                          </ModelSelectorName>
                        )}
                      </PromptInputButton>
                    </ModelSelectorTrigger>
                    <ModelSelectorContent>
                      <ModelSelectorInput placeholder="Search models..." />
                      <ModelSelectorList>
                        <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                        {chefs.map((chef) => (
                          <ModelSelectorGroup heading={chef} key={chef}>
                            {models
                              .filter((m) => m.chef === chef)
                              .map((m) => (
                                <ModelSelectorItem
                                  key={m.id}
                                  onSelect={() => {
                                    setModel(m.id);
                                    setModelSelectorOpen(false);
                                  }}
                                  value={m.id}
                                >
                                  <ModelSelectorLogo provider={m.chefSlug} />
                                  <ModelSelectorName>{m.name}</ModelSelectorName>
                                  <ModelSelectorLogoGroup>
                                    {m.providers.map((provider) => (
                                      <ModelSelectorLogo
                                        key={provider}
                                        provider={provider}
                                      />
                                    ))}
                                  </ModelSelectorLogoGroup>
                                  {model === m.id ? (
                                    <CheckIcon className="ml-auto size-4" />
                                  ) : (
                                    <div className="ml-auto size-4" />
                                  )}
                                </ModelSelectorItem>
                              ))}
                          </ModelSelectorGroup>
                        ))}
                      </ModelSelectorList>
                    </ModelSelectorContent>
                  </ModelSelector>
                  <PromptInputButton
                    onClick={handleMicrophoneClick}
                    variant={microphone ? "default" : "ghost"}
                  >
                    <MicIcon size={16} />
                    <span className="sr-only">Microphone</span>
                  </PromptInputButton>
                  <PromptInputSubmit 
                    disabled={!input && !status} status={status}
                  >
                    <ArrowUpIcon size={16} />
                  </PromptInputSubmit>
                </div>
            </PromptInputFooter>
          </PromptInput>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};