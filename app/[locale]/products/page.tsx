import { getTranslations } from "next-intl/server";
import { ProductFilters } from "@/components/product/product-filters";
import { ProductGrid } from "@/components/product/product-grid";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getProducts } from "@/lib/products";
import { productQuerySchema } from "@/lib/validations";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  params,
  searchParams
}: {
  params: { locale: Locale };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const locale = params.locale;
  const t = await getTranslations({ locale, namespace: "product" });
  const user = await getCurrentUser();
  const filters = productQuerySchema.parse({
    q: typeof searchParams.q === "string" ? searchParams.q : "",
    category: typeof searchParams.category === "string" ? searchParams.category : "",
    condition: typeof searchParams.condition === "string" ? searchParams.condition : undefined,
    minPrice: typeof searchParams.minPrice === "string" ? searchParams.minPrice : undefined,
    maxPrice: typeof searchParams.maxPrice === "string" ? searchParams.maxPrice : undefined,
    sort: typeof searchParams.sort === "string" ? searchParams.sort : "latest",
    take: 48
  });
  const [categories, result] = await Promise.all([
    getCategories(locale),
    getProducts({
      filters,
      locale,
      userId: user?.id
    })
  ]);

  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{t("productsTitle")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {locale === "zh" ? `共找到 ${result.total} 件在售商品` : `${result.total} active listings`}
        </p>
      </div>
      <div className="mb-6">
        <ProductFilters
          locale={locale}
          categories={categories}
          initial={{
            q: filters.q,
            category: filters.category,
            condition: filters.condition,
            minPrice: searchParams.minPrice as string | undefined,
            maxPrice: searchParams.maxPrice as string | undefined,
            sort: filters.sort
          }}
        />
      </div>
      <ProductGrid products={result.products} locale={locale} />
    </div>
  );
}
