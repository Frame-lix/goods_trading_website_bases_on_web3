import Link from "next/link";
import { ArrowRight, Boxes, ShieldCheck, Sparkles, Tags } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductGrid } from "@/components/product/product-grid";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getProducts } from "@/lib/products";
import { productQuerySchema } from "@/lib/validations";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: { locale: Locale } }) {
  const locale = params.locale;
  const t = await getTranslations({ locale });
  const user = await getCurrentUser();
  const categories = await getCategories(locale);
  const latest = await getProducts({
    locale,
    userId: user?.id,
    filters: productQuerySchema.parse({ take: 8, sort: "latest" })
  });
  const featured = await getProducts({
    locale,
    userId: user?.id,
    filters: productQuerySchema.parse({ take: 8, sort: "price_desc" })
  });

  return (
    <div>
      <section className="cm-gradient border-b">
        <div className="container grid min-h-[520px] items-center gap-8 py-10 lg:grid-cols-[1fr_0.92fr]">
          <div className="max-w-2xl">
            <Badge variant="warm" className="mb-4 gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              {t("home.eyebrow")}
            </Badge>
            <h1 className="text-4xl font-black leading-tight tracking-normal text-slate-950 sm:text-5xl lg:text-6xl">
              {t("home.title")}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-700 sm:text-lg">{t("home.subtitle")}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="gap-2">
                <Link href={`/${locale}/products`}>
                  {t("home.browse")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href={`/${locale}/products/new`}>{t("home.sell")}</Link>
              </Button>
            </div>
            <div className="mt-9 grid max-w-xl grid-cols-3 gap-3">
              <div className="rounded-lg border bg-white/75 p-4">
                <Boxes className="mb-2 h-5 w-5 text-amber-600" />
                <p className="text-2xl font-bold">{latest.total}+</p>
                <p className="text-xs text-muted-foreground">{t("home.statsProducts")}</p>
              </div>
              <div className="rounded-lg border bg-white/75 p-4">
                <Tags className="mb-2 h-5 w-5 text-indigo-600" />
                <p className="text-2xl font-bold">{categories.length}</p>
                <p className="text-xs text-muted-foreground">{t("home.statsCategories")}</p>
              </div>
              <div className="rounded-lg border bg-white/75 p-4">
                <ShieldCheck className="mb-2 h-5 w-5 text-sky-600" />
                <p className="text-2xl font-bold">P2</p>
                <p className="text-xs text-muted-foreground">{t("home.statsEscrow")}</p>
              </div>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {featured.products.slice(0, 4).map((product, index) => (
              <Link
                key={product.id}
                href={`/${locale}/products/${product.id}`}
                className="group overflow-hidden rounded-lg border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
              >
                <div className="aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${product.images[0]?.url})` }} />
                <div className="p-3">
                  <p className="line-clamp-1 font-semibold">{product.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{product.location}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-10">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">{t("home.categories")}</h2>
          </div>
          <Button asChild variant="ghost" className="gap-2">
            <Link href={`/${locale}/products`}>
              {t("nav.products")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/${locale}/products?category=${category.slug}`}
              className="rounded-lg border bg-card p-4 text-center text-sm font-medium shadow-sm transition hover:border-primary hover:bg-amber-50"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="container pb-12">
        <Tabs defaultValue="latest">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-2xl font-bold">{t("home.featured")}</h2>
            <TabsList>
              <TabsTrigger value="latest">{t("home.latest")}</TabsTrigger>
              <TabsTrigger value="featured">{t("home.featured")}</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="latest">
            <ProductGrid products={latest.products} locale={locale} />
          </TabsContent>
          <TabsContent value="featured">
            <ProductGrid products={featured.products} locale={locale} />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
