import { NotificationType } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { conversationInclude, serializeConversation } from "@/lib/social";
import { conversationCreateSchema } from "@/lib/validations";

function orderedParticipants(currentUserId: string, otherUserId: string) {
  return [currentUserId, otherUserId].sort() as [string, string];
}

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [{ participantAId: user.id }, { participantBId: user.id }]
    },
    include: conversationInclude(user.id),
    orderBy: { lastMessageAt: "desc" }
  });

  return NextResponse.json({ conversations: conversations.map((conversation) => serializeConversation(conversation, user.id)) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = conversationCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
    }

    let otherUserId = parsed.data.userId;
    let productId = parsed.data.productId;
    let orderId = parsed.data.orderId;

    if (orderId) {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        select: { buyerId: true, sellerId: true, productId: true }
      });

      if (!order || (order.buyerId !== user.id && order.sellerId !== user.id)) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }

      otherUserId = order.buyerId === user.id ? order.sellerId : order.buyerId;
      productId = order.productId;
    } else if (productId) {
      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { sellerId: true }
      });

      if (!product) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }

      otherUserId = product.sellerId;
    }

    if (!otherUserId || otherUserId === user.id) {
      return NextResponse.json({ error: "Invalid conversation participant" }, { status: 400 });
    }

    const otherUser = await prisma.user.findUnique({
      where: { id: otherUserId },
      select: { id: true }
    });

    if (!otherUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const [participantAId, participantBId] = orderedParticipants(user.id, otherUserId);
    const existing = await prisma.conversation.findFirst({
      where: {
        participantAId,
        participantBId,
        productId: productId ?? null,
        orderId: orderId ?? null
      },
      include: conversationInclude(user.id)
    });

    if (existing) {
      return NextResponse.json({ conversation: serializeConversation(existing, user.id) });
    }

    const conversation = await prisma.conversation.create({
      data: {
        participantAId,
        participantBId,
        productId,
        orderId
      },
      include: conversationInclude(user.id)
    });

    await prisma.notification.create({
      data: {
        userId: otherUserId,
        type: NotificationType.MESSAGE,
        title: "新的私聊会话",
        body: `${user.name || user.email || "ChainMarket 用户"} 发起了私聊。`,
        href: `/zh/messages/${conversation.id}`
      }
    });

    return NextResponse.json({ conversation: serializeConversation(conversation, user.id) }, { status: 201 });
  } catch (error) {
    console.error("CONVERSATION_CREATE_ERROR", error);
    return NextResponse.json({ error: "Unable to create conversation" }, { status: 500 });
  }
}
