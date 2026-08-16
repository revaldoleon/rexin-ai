import { notFound, redirect } from "next/navigation";
import { convertToUIMessages } from "@/lib/utils";
import {
  getSession,
  getChatById,
  getMessagesByChatId,
} from "@/lib/db/queries";
import { ChatInterface } from "@/components/chat-interface";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const session = await getSession();

  const chat = await getChatById({ id });
 
  if (!chat) {
    notFound();
  }

  if (chat.visibility === "private") {
    if (!session?.user?.id) {
      redirect("/sign-in");
    }
    if (session.user.id !== chat.userId) {
      notFound();
    }
  }
 
  const messagesFromDb = await getMessagesByChatId({ id });
 
  const initialMessages = convertToUIMessages(messagesFromDb);

  return (
    <ChatInterface
      chatId={id}
      initialMessages={initialMessages}
      isOwner={session?.user?.id === chat.userId}
      visibility={chat.visibility}
    />
  );
}