import { UIMessagePart } from 'ai';
import { formatISO } from 'date-fns';
import { type Message } from '@/lib/db/schema';
import { ChatMessage, ChatTools, CustomUIDataTypes } from '@/lib/types';

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function convertToUIMessages(messages: Message[]): ChatMessage[] {
  return messages.map((message) => {
    const parts = message.parts as UIMessagePart<CustomUIDataTypes, ChatTools>[];
    const existingFileUrls = parts
      .filter((part) => part.type === 'file')
      .map((part) => part.url);

    const attachmentFileParts: UIMessagePart<CustomUIDataTypes, ChatTools>[] = (
      (message.attachments as Array<{
        name: string;
        url: string;
        contentType: string;
      }>) ?? []
    )
      .filter((attachment) => !existingFileUrls.includes(attachment.url))
      .map((attachment) => ({
        type: 'file',
        filename: attachment.name,
        url: attachment.url,
        mediaType: attachment.contentType,
      }));

    return {
      id: message.id,
      role: message.role as 'user' | 'assistant' | 'system',
      parts: [...parts, ...attachmentFileParts],
      metadata: {
        createdAt: formatISO(message.createdAt),
      },
    };
  });
}
