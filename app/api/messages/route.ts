import { NotificationType } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isConversationParticipant, messageInclude, serializeMessage } from "@/lib/social";
import { messageCreateSchema, messageQuerySchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = messageQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query", issues: parsed.error.flatten() }, { status: 400 });
  }

  const conversation = await prisma.conversation.findUnique({
    where: { id: parsed.data.conversationId },
    select: {
      id: true,
      participantAId: true,
      participantBId: true
    }
  });

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  if (!isConversationParticipant(conversation, user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.message.updateMany({
    where: {
      conversationId: conversation.id,
      senderId: { not: user.id },
      readAt: null
    },
    data: {
      readAt: new Date()
    }
  });

  const messages = await prisma.message.findMany({
    where: {
      conversationId: conversation.id,
      createdAt: parsed.data.after ? { gt: new Date(parsed.data.after) } : undefined
    },
    include: messageInclude,
    orderBy: { createdAt: "asc" },
    take: 100
  });

  return NextResponse.json({ messages: messages.map(serializeMessage) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = messageCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: parsed.data.conversationId },
      select: {
        id: true,
        participantAId: true,
        participantBId: true
      }
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    if (!isConversationParticipant(conversation, user)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.message.create({
        data: {
          conversationId: conversation.id,
          senderId: user.id,
          body: parsed.data.body
        },
        include: messageInclude
      });

      await tx.conversation.update({
        where: { id: conversation.id },
        data: { lastMessageAt: created.createdAt }
      });

      const recipientId = conversation.participantAId === user.id ? conversation.participantBId : conversation.participantAId;
      await tx.notification.create({
        data: {
          userId: recipientId,
          type: NotificationType.MESSAGE,
          title: "新的私聊消息",
          body: parsed.data.body.slice(0, 120),
          href: `/zh/messages/${conversation.id}`
        }
      });

      return created;
    });

    return NextResponse.json({ message: serializeMessage(message) }, { status: 201 });
  } catch (error) {
    console.error("MESSAGE_CREATE_ERROR", error);
    return NextResponse.json({ error: "Unable to send message" }, { status: 500 });
  }
}
