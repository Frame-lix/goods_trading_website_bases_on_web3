import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getTranslations } from "next-intl/server";
import { AdminNav } from "@/components/admin/admin-nav";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ params }: { params: { locale: Locale } }) {
  const user = await getCurrentUser();
  if (!user) redirect(`/${params.locale}/login`);
  if (user.role !== UserRole.ADMIN) notFound();

  const t = await getTranslations({ locale: params.locale, namespace: "admin" });
  const orders = await prisma.order.findMany({
    include: { product: true, buyer: true, seller: true },
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return (
    <div className="container py-8">
      <AdminNav locale={params.locale} labels={{ dashboard: t("title"), products: t("products"), users: t("users"), orders: t("orders"), reports: t("reports") }} />
      <h1 className="mb-4 text-2xl font-bold">{t("orders")}</h1>
      <div className="overflow-hidden rounded-lg border bg-card">
        {orders.map((order) => (
          <div key={order.id} className="grid gap-2 border-b p-4 last:border-b-0 md:grid-cols-[160px_1fr_120px_120px]">
            <Link href={`/${params.locale}/orders/${order.id}`} className="font-mono text-sm hover:text-primary">{order.orderNo}</Link>
            <span className="truncate">{order.product.title}</span>
            <span>{formatPrice(Number(order.amount), order.currency)}</span>
            <Badge variant="outline">{order.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
