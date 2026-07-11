"use client";

import { ProductCondition } from "@prisma/client";
import { SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/i18n/routing";

type CategoryOption = {
  id: string;
  slug: string;
  name: string;
};

export function ProductFilters({
  locale,
  categories,
  initial
}: {
  locale: Locale;
  categories: CategoryOption[];
  initial: Record<string, string | undefined>;
}) {
  const t = useTranslations("product");
  const router = useRouter();
  const [query, setQuery] = useState(initial.q || "");
  const [category, setCategory] = useState(initial.category || "");
  const [condition, setCondition] = useState(initial.condition || "");
  const [minPrice, setMinPrice] = useState(initial.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice || "");
  const [sort, setSort] = useState(initial.sort || "latest");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();

    if (query) params.set("q", query);
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort && sort !== "latest") params.set("sort", sort);

    router.push(`/${locale}/products${params.size ? `?${params.toString()}` : ""}`);
  }

  function clear() {
    setQuery("");
    setCategory("");
    setCondition("");
    setMinPrice("");
    setMaxPrice("");
    setSort("latest");
    router.push(`/${locale}/products`);
  }

  return (
    <form onSubmit={submit} className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-[1.3fr_0.9fr_0.9fr_0.7fr_0.7fr_0.9fr_auto]">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          aria-label={t("category")}
        >
          <option value="">{t("allCategories")}</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={condition}
          onChange={(event) => setCondition(event.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          aria-label={t("condition")}
        >
          <option value="">{t("allConditions")}</option>
          {Object.values(ProductCondition).map((item) => (
            <option key={item} value={item}>
              {t(`condition_${item}`)}
            </option>
          ))}
        </select>
        <Input value={minPrice} onChange={(event) => setMinPrice(event.target.value)} inputMode="numeric" placeholder={t("priceMin")} />
        <Input value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} inputMode="numeric" placeholder={t("priceMax")} />
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          aria-label={t("sort")}
        >
          <option value="latest">{t("sortLatest")}</option>
          <option value="price_asc">{t("sortPriceAsc")}</option>
          <option value="price_desc">{t("sortPriceDesc")}</option>
          <option value="popular">{t("sortPopular")}</option>
        </select>
        <div className="flex gap-2">
          <Button type="submit" className="flex-1 gap-2 md:flex-none">
            <SlidersHorizontal className="h-4 w-4" />
            {t("filter")}
          </Button>
          <Button type="button" variant="outline" size="icon" onClick={clear} title={t("clear")} aria-label={t("clear")}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </form>
  );
}
