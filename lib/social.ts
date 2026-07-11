import { Conversation, Message, Prisma, UserRole } from "@prisma/client";

export const conversationInclude = (userId: string) => ({
  participantA: {
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      walletAddress: true
    }
  },
  participantB: {
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      walletAddress: true
    }
  },
  product: {
    select: {
      id: true,
      title: true,
      images: {
        orderBy: { sortOrder: "asc" as const },
        take: 1
      }
    }
  },
  order: {
    select: {
      id: true,
      orderNo: true,
      status: true
    }
  },
  messages: {
    orderBy: { createdAt: "desc" as const },
    take: 1,
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  },
  _count: {
    select: {
      messages: {
        where: {
          senderId: { not: userId },
          readAt: null
        }
      }
    }
  }
});

export const messageInclude = {
  sender: {
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      walletAddress: true
    }
  }
};

export type ConversationListItem = ReturnType<typeof serializeConversation>;
export type MessageItem = ReturnType<typeof serializeMessage>;

export function isConversationParticipant(
  conversation: Pick<Conversation, "participantAId" | "participantBId">,
  user: { id: string; role: UserRole }
) {
  return user.role === UserRole.ADMIN || conversation.participantAId === user.id || conversation.participantBId === user.id;
}

export function getOtherParticipant(
  conversation: Prisma.ConversationGetPayload<{ include: ReturnType<typeof conversationInclude> }>,
  userId: string
) {
  return conversation.participantAId === userId ? conversation.participantB : conversation.participantA;
}

export function serializeConversation(
  conversation: Prisma.ConversationGetPayload<{ include: ReturnType<typeof conversationInclude> }>,
  userId: string
) {
  const other = getOtherParticipant(conversation, userId);
  const lastMessage = conversation.messages[0] ?? null;

  return {
    id: conversation.id,
    lastMessageAt: conversation.lastMessageAt.toISOString(),
    createdAt: conversation.createdAt.toISOString(),
    updatedAt: conversation.updatedAt.toISOString(),
    otherParticipant: other,
    product: conversation.product
      ? {
          id: conversation.product.id,
          title: conversation.product.title,
          image: conversation.product.images[0]
            ? {
                url: conversation.product.images[0].url,
                alt: conversation.product.images[0].alt
              }
            : null
        }
      : null,
    order: conversation.order,
    lastMessage: lastMessage
      ? {
          id: lastMessage.id,
          body: lastMessage.body,
          senderId: lastMessage.senderId,
          senderName: lastMessage.sender.name || lastMessage.sender.email,
          createdAt: lastMessage.createdAt.toISOString()
        }
      : null,
    unreadCount: conversation._count.messages
  };
}

export function serializeMessage(message: Message & { sender: { id: string; name: string | null; email: string | null; image: string | null; walletAddress: string | null } }) {
  return {
    id: message.id,
    body: message.body,
    readAt: message.readAt?.toISOString() ?? null,
    createdAt: message.createdAt.toISOString(),
    conversationId: message.conversationId,
    senderId: message.senderId,
    sender: message.sender
  };
}
