import { redirect } from "next/navigation";
import { ProductForm } from "@/components/product/product-form";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/products";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function NewProductPage({ params }: { params: { locale: Locale } }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${params.locale}/login`);
  }

  const categories = await getCategories(params.locale);

  return (
    <div className="container max-w-4xl py-8">
      <ProductForm locale={params.locale} categories={categories} />
    </div>
  );
}
