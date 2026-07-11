import { getTranslations } from "next-intl/server";
import { ProductCard } from "@/components/product/product-card";
import type { Locale } from "@/i18n/routing";
import type { ProductCardData } from "@/lib/products";

export async function ProductGrid({ products, locale }: { products: ProductCardData[]; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "product" });

  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-dashed bg-card p-10 text-center">
        <h3 className="text-lg font-semibold">{t("emptyTitle")}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{t("emptyBody")}</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          locale={locale}
          conditionLabel={t(`condition_${product.condition}`)}
        />
      ))}
    </div>
  );
}
