import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ProductGrid } from "@/components/product/product-grid";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteProducts } from "@/lib/products";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function FavoritesPage({ params }: { params: { locale: Locale } }) {
  const locale = params.locale;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations({ locale, namespace: "favorites" });
  const products = await getFavoriteProducts({ locale, userId: user.id });

  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>
      {products.length > 0 ? (
        <ProductGrid products={products} locale={locale} />
      ) : (
        <div className="rounded-lg border border-dashed bg-card p-10 text-center">
          <h3 className="text-lg font-semibold">{t("emptyTitle")}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{t("emptyBody")}</p>
        </div>
      )}
    </div>
  );
}
