import type { NextRequest } from "next/server";
import { getSession, getChatsByUserId, deleteChatById, updateChatTitleById, updateChatVisibilityById } from "@/lib/db/queries";
import { ChatbotError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const limit = Number.parseInt(searchParams.get("limit") || "10", 10);
  const startingAfter = searchParams.get("starting_after");
  const endingBefore = searchParams.get("ending_before");

  if (startingAfter && endingBefore) {
    return new ChatbotError(
      "bad_request:api",
      "Only one of starting_after or ending_before can be provided."
    ).toResponse();
  }

  const session = await getSession();

  if (!session?.user) {
    return new ChatbotError("unauthorized:chat").toResponse();
  }

  const chats = await getChatsByUserId({
    id: session.user.id,
    limit,
    startingAfter,
    endingBefore,
  });

  return Response.json(chats);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const id = searchParams.get("id") || searchParams.get("chatId");

  if (!id) {
    return new ChatbotError(
      "bad_request:api",
      "id is required."
    ).toResponse();
  }

  const session = await getSession();

  if (!session?.user) {
    return new ChatbotError("unauthorized:chat").toResponse();
  }

  const deletedChat = await deleteChatById({ id });

  if (!deletedChat) {
    return new ChatbotError(
      "not_found:api",
      "Chat not found."
    ).toResponse();
  }

  return Response.json({ success: true, deletedChat });
}

export async function PATCH(request: NextRequest) {
  const { chatId, title } = await request.json();

  if (!chatId || !title) {
    return new ChatbotError(
      "bad_request:api",
      "chatId and title are required."
    ).toResponse();
  }

  const session = await getSession();

  if (!session?.user) {
    return new ChatbotError("unauthorized:chat").toResponse();
  }

  await updateChatTitleById({ chatId, title });

  return Response.json({ success: true });
}

export async function PUT(request: NextRequest) {
  const { chatId, visibility } = await request.json();

  if (!chatId || !visibility || !["public", "private"].includes(visibility)) {
    return new ChatbotError(
      "bad_request:api",
      "chatId and visibility (public/private) are required."
    ).toResponse();
  }

  const session = await getSession();

  if (!session?.user) {
    return new ChatbotError("unauthorized:chat").toResponse();
  }

  const updated = await updateChatVisibilityById({
    chatId,
    visibility: visibility as "public" | "private",
  });

  return Response.json({ success: true, updated });
}