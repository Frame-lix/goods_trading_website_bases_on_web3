import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderStatus } from "@prisma/client";
import { getTranslations } from "next-intl/server";
import { OrderCard } from "@/components/order/order-card";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { orderInclude, serializeOrder } from "@/lib/orders";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  params,
  searchParams
}: {
  params: { locale: Locale };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const locale = params.locale;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const role = searchParams.role === "seller" ? "seller" : "buyer";
  const t = await getTranslations({ locale, namespace: "orders" });
  const orders = await prisma.order.findMany({
    where: role === "seller" ? { sellerId: user.id } : { buyerId: user.id },
    include: orderInclude,
    orderBy: { createdAt: "desc" }
  });
  const serialized = orders.map(serializeOrder);
  const statusLabels = Object.fromEntries(Object.values(OrderStatus).map((status) => [status, t(`status_${status}`)])) as Record<OrderStatus, string>;
  const actionLabels = {
    PAY: t("action_PAY"),
    SHIP: t("action_SHIP"),
    COMPLETE: t("action_COMPLETE"),
    CANCEL: t("action_CANCEL"),
    DISPUTE: t("action_DISPUTE")
  };

  return (
    <div className="container py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="grid grid-cols-2 rounded-md border bg-card p-1">
          <Link
            href={`/${locale}/orders?role=buyer`}
            className={cn("rounded-sm px-4 py-2 text-center text-sm font-medium", role === "buyer" && "bg-amber-100 text-slate-950")}
          >
            {t("buyerTab")}
          </Link>
          <Link
            href={`/${locale}/orders?role=seller`}
            className={cn("rounded-sm px-4 py-2 text-center text-sm font-medium", role === "seller" && "bg-amber-100 text-slate-950")}
          >
            {t("sellerTab")}
          </Link>
        </div>
      </div>

      {serialized.length > 0 ? (
        <div className="space-y-4">
          {serialized.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              locale={locale}
              userId={user.id}
              userRole={user.role}
              labels={{
                detail: t("detail"),
                buyer: t("buyer"),
                seller: t("seller"),
                status: statusLabels,
                actions: actionLabels
              }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed bg-card p-10 text-center">
          <h3 className="text-lg font-semibold">{t("emptyTitle")}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{role === "seller" ? t("sellerEmptyBody") : t("emptyBody")}</p>
          <Button asChild className="mt-5">
            <Link href={`/${locale}/products`}>{locale === "zh" ? "去逛集市" : "Browse market"}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
