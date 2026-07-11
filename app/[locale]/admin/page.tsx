import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getTranslations } from "next-intl/server";
import { AdminNav } from "@/components/admin/admin-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

async function requireAdmin(locale: Locale) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${locale}/login`);
  }
  if (user.role !== UserRole.ADMIN) {
    notFound();
  }
  return user;
}

export default async function AdminPage({ params }: { params: { locale: Locale } }) {
  const locale = params.locale;
  await requireAdmin(locale);
  const t = await getTranslations({ locale, namespace: "admin" });
  const [users, products, orders, reports, openReports, completedVolume] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.order.count(),
    prisma.report.count(),
    prisma.report.count({ where: { status: { in: ["OPEN", "REVIEWING"] } } }),
    prisma.order.aggregate({
      where: { status: "COMPLETED" },
      _sum: { amount: true }
    })
  ]);

  const cards = [
    [t("statsUsers"), users, `/${locale}/admin/users`],
    [t("statsProducts"), products, `/${locale}/admin/products`],
    [t("statsOrders"), orders, `/${locale}/admin/orders`],
    [t("openReports"), openReports, `/${locale}/admin/reports`],
    [t("completedVolume"), formatPrice(Number(completedVolume._sum.amount ?? 0), "CNY"), `/${locale}/admin/orders`]
  ] as const;

  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>
      <AdminNav locale={locale} labels={{ dashboard: t("title"), products: t("products"), users: t("users"), orders: t("orders"), reports: t("reports") }} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, value, href]) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-black">{value}</p>
              <Button asChild variant="ghost" size="sm" className="mt-3 px-0">
                <Link href={href}>{t("view")}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
