import { EscrowTransactionStatus, NotificationType, OrderStatus, ProductStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  canAccessOrder,
  escrowStatusForOrder,
  generateSimulatedTxHash,
  getEscrowRuntimeConfig,
  orderInclude,
  serializeOrder
} from "@/lib/orders";
import { idParamSchema, orderActionSchema } from "@/lib/validations";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsedParams = idParamSchema.safeParse(params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: parsedParams.data.id },
    include: orderInclude
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!canAccessOrder(order, user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ order: serializeOrder(order) });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsedParams = idParamSchema.safeParse(params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
  }

  const body = await request.json();
  const parsed = orderActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
  }

  try {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: parsedParams.data.id },
        include: {
          escrowTransaction: true,
          product: {
            select: {
              id: true,
              status: true
            }
          }
        }
      });

      if (!order) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (!canAccessOrder(order, user)) {
        throw new Error("FORBIDDEN");
      }

      const isBuyer = order.buyerId === user.id;
      const isSeller = order.sellerId === user.id;
      const isAdmin = user.role === UserRole.ADMIN;
      const now = new Date();

      if (parsed.data.action === "PAY") {
        if (!isBuyer || order.status !== OrderStatus.PENDING_PAYMENT) {
          throw new Error("INVALID_TRANSITION");
        }

        const runtime = getEscrowRuntimeConfig();
        const txHash = generateSimulatedTxHash();

        await tx.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.PAID,
            paidAt: now,
            note: parsed.data.note ?? order.note
          }
        });

        await tx.escrowTransaction.upsert({
          where: { orderId: order.id },
          create: {
            orderId: order.id,
            escrowId: `sim-${order.orderNo}`,
            txHash,
            chainId: runtime.chainId,
            contractAddress: runtime.contractAddress,
            amount: order.amount,
            currency: order.currency,
            status: EscrowTransactionStatus.FUNDED
          },
          update: {
            txHash,
            chainId: runtime.chainId,
            contractAddress: runtime.contractAddress,
            status: EscrowTransactionStatus.FUNDED
          }
        });

        await tx.notification.create({
          data: {
            userId: order.sellerId,
            type: NotificationType.ORDER,
            title: "订单已支付",
            body: `订单 ${order.orderNo} 已完成模拟支付，请准备发货。`,
            href: `/zh/orders/${order.id}`
          }
        });

        return;
      }

      if (parsed.data.action === "SHIP") {
        if (!isSeller || order.status !== OrderStatus.PAID) {
          throw new Error("INVALID_TRANSITION");
        }

        await tx.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.SHIPPED,
            shippedAt: now,
            note: parsed.data.note ?? order.note
          }
        });

        await tx.notification.create({
          data: {
            userId: order.buyerId,
            type: NotificationType.ORDER,
            title: "卖家已确认发货",
            body: `订单 ${order.orderNo} 已标记为发货。`,
            href: `/zh/orders/${order.id}`
          }
        });

        return;
      }

      if (parsed.data.action === "COMPLETE") {
        if (!isBuyer || (order.status !== OrderStatus.PAID && order.status !== OrderStatus.SHIPPED)) {
          throw new Error("INVALID_TRANSITION");
        }

        await tx.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.COMPLETED,
            completedAt: now,
            note: parsed.data.note ?? order.note
          }
        });

        await tx.product.update({
          where: { id: order.productId },
          data: { status: ProductStatus.SOLD }
        });

        await tx.escrowTransaction.updateMany({
          where: { orderId: order.id },
          data: { status: escrowStatusForOrder(OrderStatus.COMPLETED) }
        });

        await tx.notification.create({
          data: {
            userId: order.sellerId,
            type: NotificationType.ORDER,
            title: "订单已完成",
            body: `订单 ${order.orderNo} 已确认收货，商品已售出。`,
            href: `/zh/orders/${order.id}`
          }
        });

        return;
      }

      if (parsed.data.action === "CANCEL") {
        if (!(isBuyer || isSeller || isAdmin) || order.status !== OrderStatus.PENDING_PAYMENT) {
          throw new Error("INVALID_TRANSITION");
        }

        await tx.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.CANCELLED,
            cancelledAt: now,
            note: parsed.data.note ?? order.note
          }
        });

        await tx.product.update({
          where: { id: order.productId },
          data: { status: ProductStatus.ON_SALE }
        });

        await tx.notification.create({
          data: {
            userId: isBuyer ? order.sellerId : order.buyerId,
            type: NotificationType.ORDER,
            title: "订单已取消",
            body: `订单 ${order.orderNo} 已取消，商品恢复在售。`,
            href: `/zh/orders/${order.id}`
          }
        });

        return;
      }

      if (parsed.data.action === "DISPUTE") {
        if (!(isBuyer || isSeller) || (order.status !== OrderStatus.PAID && order.status !== OrderStatus.SHIPPED)) {
          throw new Error("INVALID_TRANSITION");
        }

        await tx.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.DISPUTED,
            disputedAt: now,
            note: parsed.data.note ?? order.note
          }
        });

        await tx.product.update({
          where: { id: order.productId },
          data: { status: ProductStatus.LOCKED }
        });

        await tx.escrowTransaction.updateMany({
          where: { orderId: order.id },
          data: { status: escrowStatusForOrder(OrderStatus.DISPUTED) }
        });

        const admins = await tx.user.findMany({
          where: { role: UserRole.ADMIN },
          select: { id: true }
        });
        const recipientIds = new Set([isBuyer ? order.sellerId : order.buyerId, ...admins.map((admin) => admin.id)]);

        await tx.notification.createMany({
          data: [...recipientIds].map((recipientId) => ({
            userId: recipientId,
            type: NotificationType.ORDER,
            title: "订单进入争议",
            body: `订单 ${order.orderNo} 已发起争议，需要处理。`,
            href: `/zh/orders/${order.id}`
          }))
        });
      }
    });

    const updated = await prisma.order.findUnique({
      where: { id: parsedParams.data.id },
      include: orderInclude
    });

    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order: serializeOrder(updated) });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ORDER_NOT_FOUND") {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      if (error.message === "INVALID_TRANSITION") {
        return NextResponse.json({ error: "Invalid order transition" }, { status: 409 });
      }
    }

    console.error("ORDER_UPDATE_ERROR", error);
    return NextResponse.json({ error: "Unable to update order" }, { status: 500 });
  }
}
