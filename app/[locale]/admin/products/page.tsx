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

export default async function AdminProductsPage({ params }: { params: { locale: Locale } }) {
  const user = await getCurrentUser();
  if (!user) redirect(`/${params.locale}/login`);
  if (user.role !== UserRole.ADMIN) notFound();

  const t = await getTranslations({ locale: params.locale, namespace: "admin" });
  const products = await prisma.product.findMany({
    include: { seller: true, category: true },
    orderBy: { createdAt: "desc" },
    take: 80
  });

  return (
    <div className="container py-8">
      <AdminNav locale={params.locale} labels={{ dashboard: t("title"), products: t("products"), users: t("users"), orders: t("orders"), reports: t("reports") }} />
      <h1 className="mb-4 text-2xl font-bold">{t("products")}</h1>
      <div className="overflow-hidden rounded-lg border bg-card">
        {products.map((product) => (
          <div key={product.id} className="grid gap-2 border-b p-4 last:border-b-0 md:grid-cols-[1fr_120px_120px_160px]">
            <Link href={`/${params.locale}/products/${product.id}`} className="font-medium hover:text-primary">{product.title}</Link>
            <span>{formatPrice(Number(product.price), product.currency)}</span>
            <Badge variant="outline">{product.status}</Badge>
            <span className="truncate text-sm text-muted-foreground">{product.seller.name || product.seller.email}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
