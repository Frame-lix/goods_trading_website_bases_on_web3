import { NotificationType, OrderStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { reviewCreateSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = reviewCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: parsed.data.orderId },
      select: {
        id: true,
        buyerId: true,
        sellerId: true,
        productId: true,
        status: true
      }
    });

    if (!order || (order.buyerId !== user.id && order.sellerId !== user.id)) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status !== OrderStatus.COMPLETED) {
      return NextResponse.json({ error: "Only completed orders can be reviewed" }, { status: 409 });
    }

    const revieweeId = order.buyerId === user.id ? order.sellerId : order.buyerId;
    const review = await prisma.review.create({
      data: {
        orderId: order.id,
        productId: order.productId,
        reviewerId: user.id,
        revieweeId,
        rating: parsed.data.rating,
        comment: parsed.data.comment
      }
    });

    await prisma.notification.create({
      data: {
        userId: revieweeId,
        type: NotificationType.REVIEW,
        title: "你收到了一条新评价",
        body: parsed.data.comment.slice(0, 120),
        href: `/zh/orders/${order.id}`
      }
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "You already reviewed this order" }, { status: 409 });
    }

    console.error("REVIEW_CREATE_ERROR", error);
    return NextResponse.json({ error: "Unable to create review" }, { status: 500 });
  }
}
