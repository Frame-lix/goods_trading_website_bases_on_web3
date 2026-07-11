import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getTranslations } from "next-intl/server";
import { AdminNav } from "@/components/admin/admin-nav";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({ params }: { params: { locale: Locale } }) {
  const user = await getCurrentUser();
  if (!user) redirect(`/${params.locale}/login`);
  if (user.role !== UserRole.ADMIN) notFound();

  const t = await getTranslations({ locale: params.locale, namespace: "admin" });
  const users = await prisma.user.findMany({
    include: { _count: { select: { products: true, buyerOrders: true, sellerOrders: true, reportsCreated: true } } },
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return (
    <div className="container py-8">
      <AdminNav locale={params.locale} labels={{ dashboard: t("title"), products: t("products"), users: t("users"), orders: t("orders"), reports: t("reports") }} />
      <h1 className="mb-4 text-2xl font-bold">{t("users")}</h1>
      <div className="overflow-hidden rounded-lg border bg-card">
        {users.map((item) => (
          <div key={item.id} className="grid gap-2 border-b p-4 last:border-b-0 md:grid-cols-[1fr_100px_160px_180px]">
            <span className="font-medium">{item.name || item.email || item.walletAddress}</span>
            <Badge variant={item.role === "ADMIN" ? "default" : "secondary"}>{item.role}</Badge>
            <span className="text-sm text-muted-foreground">{item.location || "ChainMarket"}</span>
            <span className="text-sm text-muted-foreground">
              P {item._count.products} · B {item._count.buyerOrders} · S {item._count.sellerOrders}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
