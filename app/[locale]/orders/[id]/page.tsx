import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ExternalLink, Hash, ShieldCheck } from "lucide-react";
import { OrderStatus, ReportReason } from "@prisma/client";
import { getTranslations } from "next-intl/server";
import { ReportDialog } from "@/components/feedback/report-dialog";
import { ReviewForm } from "@/components/feedback/review-form";
import { getAvailableOrderActions } from "@/components/order/order-card";
import { OrderActionButtons } from "@/components/order/order-action-buttons";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canAccessOrder, orderInclude, serializeOrder } from "@/lib/orders";
import { formatPrice, shortAddress } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

function formatDate(locale: Locale, value?: string | null) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default async function OrderDetailPage({ params }: { params: { locale: Locale; id: string } }) {
  const locale = params.locale;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const orderRecord = await prisma.order.findUnique({
    where: { id: params.id },
    include: orderInclude
  });

  if (!orderRecord) {
    notFound();
  }

  if (!canAccessOrder(orderRecord, user)) {
    notFound();
  }

  const order = serializeOrder(orderRecord);
  const t = await getTranslations({ locale, namespace: "orders" });
  const rootT = await getTranslations({ locale });
  const existingReview = await prisma.review.findUnique({
    where: {
      orderId_reviewerId: {
        orderId: order.id,
        reviewerId: user.id
      }
    },
    select: { id: true }
  });
  const statusLabels = Object.fromEntries(Object.values(OrderStatus).map((status) => [status, t(`status_${status}`)])) as Record<OrderStatus, string>;
  const actionLabels = {
    PAY: t("action_PAY"),
    SHIP: t("action_SHIP"),
    COMPLETE: t("action_COMPLETE"),
    CANCEL: t("action_CANCEL"),
    DISPUTE: t("action_DISPUTE")
  };
  const actions = getAvailableOrderActions({ order, userId: user.id, userRole: user.role });
  const timeline = [
    [t("createdAt"), order.createdAt],
    [t("paidAt"), order.paidAt],
    [t("shippedAt"), order.shippedAt],
    [t("completedAt"), order.completedAt],
    [t("cancelledAt"), order.cancelledAt],
    [t("disputedAt"), order.disputedAt]
  ].filter(([, value]) => value);

  return (
    <div className="container py-8">
      <Button asChild variant="ghost" className="mb-5 gap-2">
        <Link href={`/${locale}/orders`}>
          <ArrowLeft className="h-4 w-4" />
          {locale === "zh" ? "返回订单" : "Back to orders"}
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card className="shadow-soft">
            <CardContent className="grid gap-5 p-5 sm:grid-cols-[160px_1fr]">
              <Link href={`/${locale}/products/${order.product.id}`} className="relative aspect-square overflow-hidden rounded-md border bg-muted">
                {order.product.image ? (
                  <Image src={order.product.image.url} alt={order.product.image.alt || order.product.title} fill className="object-cover" sizes="160px" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-muted-foreground">ChainMarket</div>
                )}
              </Link>
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold">{order.product.title}</h1>
                    <p className="mt-2 text-sm text-muted-foreground">{t("orderNo")}: {order.orderNo}</p>
                  </div>
                  <OrderStatusBadge status={order.status} label={statusLabels[order.status]} />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-md bg-muted p-3">
                    <p className="text-xs text-muted-foreground">{t("amount")}</p>
                    <p className="mt-1 font-bold">{formatPrice(order.amount, order.currency)}</p>
                  </div>
                  <div className="rounded-md bg-muted p-3">
                    <p className="text-xs text-muted-foreground">{t("buyer")}</p>
                    <p className="mt-1 truncate font-medium">{order.buyer.name || order.buyer.email || shortAddress(order.buyer.walletAddress)}</p>
                  </div>
                  <div className="rounded-md bg-muted p-3">
                    <p className="text-xs text-muted-foreground">{t("seller")}</p>
                    <p className="mt-1 truncate font-medium">{order.seller.name || order.seller.email || shortAddress(order.seller.walletAddress)}</p>
                  </div>
                </div>
                <OrderActionButtons orderId={order.id} locale={locale} actions={actions} labels={actionLabels} />
                {order.status === OrderStatus.PENDING_PAYMENT ? (
                  <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">{t("payHint")}</p>
                ) : null}
              </div>
            </CardContent>
          </Card>

          {order.status === OrderStatus.COMPLETED && !existingReview ? (
            <ReviewForm
              locale={locale}
              orderId={order.id}
              labels={{
                title: rootT("reviews.title"),
                rating: rootT("reviews.rating"),
                comment: rootT("reviews.comment"),
                submit: rootT("reviews.submit"),
                success: rootT("reviews.success")
              }}
            />
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle>{t("timeline")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {timeline.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-md border bg-card p-3 text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium">{formatDate(locale, value)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                {t("escrow")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {order.escrowTransaction ? (
                <>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">escrowId</span>
                    <Badge variant="secondary">{order.escrowTransaction.escrowId}</Badge>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">chainId</span>
                    <span>{order.escrowTransaction.chainId}</span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <span className="text-muted-foreground">contractAddress</span>
                    <p className="break-all rounded-md bg-muted p-2 font-mono text-xs">{order.escrowTransaction.contractAddress}</p>
                  </div>
                  <div className="space-y-1 text-sm">
                    <span className="text-muted-foreground">txHash</span>
                    <p className="break-all rounded-md bg-muted p-2 font-mono text-xs">{order.escrowTransaction.txHash}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">status</span>
                    <Badge variant="outline">{order.escrowTransaction.status}</Badge>
                  </div>
                </>
              ) : (
                <div className="rounded-md border border-dashed p-5 text-center text-sm text-muted-foreground">
                  <Hash className="mx-auto mb-2 h-5 w-5" />
                  {t("escrowEmpty")}
                </div>
              )}
              <Button asChild variant="outline" className="w-full gap-2">
                <Link href={`/${locale}/products/${order.product.id}`}>
                  <ExternalLink className="h-4 w-4" />
                  {locale === "zh" ? "查看商品" : "View listing"}
                </Link>
              </Button>
              <ReportDialog
                locale={locale}
                orderId={order.id}
                productId={order.product.id}
                reportedUserId={order.seller.id === user.id ? order.buyer.id : order.seller.id}
                labels={{
                  title: rootT("reports.title"),
                  reason: rootT("reports.reason"),
                  details: rootT("reports.details"),
                  submit: rootT("reports.submit"),
                  success: rootT("reports.success"),
                  reasons: Object.fromEntries(Object.values(ReportReason).map((reason) => [reason, rootT(`reports.reason_${reason}`)])) as Record<ReportReason, string>
                }}
              />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
