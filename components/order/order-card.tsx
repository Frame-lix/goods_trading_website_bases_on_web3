import Image from "next/image";
import Link from "next/link";
import { CalendarDays, UserRound } from "lucide-react";
import { OrderStatus } from "@prisma/client";
import { OrderActionButtons } from "@/components/order/order-action-buttons";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import type { OrderData } from "@/lib/orders";
import { formatPrice } from "@/lib/utils";

type OrderAction = "PAY" | "SHIP" | "COMPLETE" | "CANCEL" | "DISPUTE";

export function getAvailableOrderActions({
  order,
  userId,
  userRole
}: {
  order: OrderData;
  userId: string;
  userRole: string;
}): OrderAction[] {
  const isBuyer = order.buyer.id === userId;
  const isSeller = order.seller.id === userId;
  const isAdmin = userRole === "ADMIN";

  if (order.status === OrderStatus.PENDING_PAYMENT) {
    if (isBuyer) {
      return ["PAY", "CANCEL"];
    }

    if (isSeller || isAdmin) {
      return ["CANCEL"];
    }
  }

  if (order.status === OrderStatus.PAID) {
    if (isSeller) {
      return ["SHIP", "DISPUTE"];
    }

    if (isBuyer) {
      return ["COMPLETE", "DISPUTE"];
    }
  }

  if (order.status === OrderStatus.SHIPPED) {
    if (isBuyer) {
      return ["COMPLETE", "DISPUTE"];
    }

    if (isSeller) {
      return ["DISPUTE"];
    }
  }

  return [];
}

export function OrderCard({
  order,
  locale,
  userId,
  userRole,
  labels
}: {
  order: OrderData;
  locale: Locale;
  userId: string;
  userRole: string;
  labels: {
    detail: string;
    buyer: string;
    seller: string;
    status: Record<OrderStatus, string>;
    actions: Record<OrderAction, string>;
  };
}) {
  const actions = getAvailableOrderActions({ order, userId, userRole });

  return (
    <Card>
      <CardContent className="grid gap-4 p-4 sm:grid-cols-[112px_1fr]">
        <Link href={`/${locale}/orders/${order.id}`} className="relative aspect-square overflow-hidden rounded-md border bg-muted sm:h-28 sm:w-28">
          {order.product.image ? (
            <Image src={order.product.image.url} alt={order.product.image.alt || order.product.title} fill className="object-cover" sizes="112px" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">ChainMarket</div>
          )}
        </Link>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <Link href={`/${locale}/orders/${order.id}`} className="line-clamp-1 font-semibold hover:text-primary">
                {order.product.title}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">{order.orderNo}</p>
            </div>
            <div className="flex items-center gap-2 sm:justify-end">
              <OrderStatusBadge status={order.status} label={labels.status[order.status]} />
              <p className="text-lg font-bold">{formatPrice(order.amount, order.currency)}</p>
            </div>
          </div>
          <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
            <span className="flex items-center gap-1.5">
              <UserRound className="h-4 w-4" />
              {labels.buyer}: {order.buyer.name || order.buyer.email || "Buyer"}
            </span>
            <span className="flex items-center gap-1.5">
              <UserRound className="h-4 w-4" />
              {labels.seller}: {order.seller.name || order.seller.email || "Seller"}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              {new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", { dateStyle: "medium" }).format(new Date(order.createdAt))}
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <OrderActionButtons orderId={order.id} locale={locale} actions={actions} labels={labels.actions} />
            <Button asChild variant="ghost" size="sm">
              <Link href={`/${locale}/orders/${order.id}`}>{labels.detail}</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
