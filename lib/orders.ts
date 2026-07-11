import { EscrowTransactionStatus, OrderStatus, Prisma, ProductStatus, UserRole } from "@prisma/client";
import crypto from "node:crypto";
import { prisma } from "@/lib/db";

export const orderInclude = {
  buyer: {
    select: {
      id: true,
      name: true,
      email: true,
      walletAddress: true
    }
  },
  seller: {
    select: {
      id: true,
      name: true,
      email: true,
      walletAddress: true,
      location: true
    }
  },
  product: {
    include: {
      images: {
        orderBy: { sortOrder: "asc" as const },
        take: 1
      },
      category: true
    }
  },
  escrowTransaction: true
};

export type OrderData = ReturnType<typeof serializeOrder>;

export function serializeOrder(order: Prisma.OrderGetPayload<{ include: typeof orderInclude }>) {
  return {
    id: order.id,
    orderNo: order.orderNo,
    status: order.status,
    amount: Number(order.amount),
    currency: order.currency,
    note: order.note,
    paidAt: order.paidAt?.toISOString() ?? null,
    shippedAt: order.shippedAt?.toISOString() ?? null,
    completedAt: order.completedAt?.toISOString() ?? null,
    cancelledAt: order.cancelledAt?.toISOString() ?? null,
    disputedAt: order.disputedAt?.toISOString() ?? null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    buyer: order.buyer,
    seller: order.seller,
    product: {
      id: order.product.id,
      title: order.product.title,
      status: order.product.status,
      price: Number(order.product.price),
      currency: order.product.currency,
      image: order.product.images[0]
        ? {
            url: order.product.images[0].url,
            alt: order.product.images[0].alt
          }
        : null,
      category: {
        id: order.product.category.id,
        slug: order.product.category.slug,
        nameZh: order.product.category.nameZh,
        nameEn: order.product.category.nameEn
      }
    },
    escrowTransaction: order.escrowTransaction
      ? {
          id: order.escrowTransaction.id,
          escrowId: order.escrowTransaction.escrowId,
          txHash: order.escrowTransaction.txHash,
          chainId: order.escrowTransaction.chainId,
          contractAddress: order.escrowTransaction.contractAddress,
          tokenAddress: order.escrowTransaction.tokenAddress,
          amount: Number(order.escrowTransaction.amount),
          currency: order.escrowTransaction.currency,
          status: order.escrowTransaction.status,
          createdAt: order.escrowTransaction.createdAt.toISOString(),
          updatedAt: order.escrowTransaction.updatedAt.toISOString()
        }
      : null
  };
}

export function canAccessOrder(order: { buyerId: string; sellerId: string }, user: { id: string; role: UserRole }) {
  return user.role === UserRole.ADMIN || order.buyerId === user.id || order.sellerId === user.id;
}

export function generateOrderNo() {
  const date = new Date();
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("");
  return `CM-${stamp}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export function generateSimulatedTxHash() {
  return `0x${crypto.randomBytes(32).toString("hex")}`;
}

export function getEscrowRuntimeConfig() {
  return {
    chainId: Number(process.env.NEXT_PUBLIC_ESCROW_CHAIN_ID || process.env.NEXT_PUBLIC_LOCAL_CHAIN_ID || 31337),
    contractAddress:
      process.env.NEXT_PUBLIC_MARKETPLACE_ESCROW_ADDRESS || "0x0000000000000000000000000000000000000000"
  };
}

export function nextProductStatusForOrder(status: OrderStatus) {
  if (status === OrderStatus.CANCELLED) {
    return ProductStatus.ON_SALE;
  }

  if (status === OrderStatus.COMPLETED) {
    return ProductStatus.SOLD;
  }

  return ProductStatus.LOCKED;
}

export function escrowStatusForOrder(status: OrderStatus) {
  if (status === OrderStatus.PAID || status === OrderStatus.SHIPPED) {
    return EscrowTransactionStatus.FUNDED;
  }

  if (status === OrderStatus.COMPLETED) {
    return EscrowTransactionStatus.RELEASED;
  }

  if (status === OrderStatus.CANCELLED) {
    return EscrowTransactionStatus.REFUNDED;
  }

  if (status === OrderStatus.DISPUTED) {
    return EscrowTransactionStatus.DISPUTED;
  }

  return EscrowTransactionStatus.CREATED;
}
