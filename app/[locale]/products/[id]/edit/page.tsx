import { UserRole } from "@prisma/client";
import { notFound, redirect } from "next/navigation";
import { ProductForm } from "@/components/product/product-form";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getProductDetail } from "@/lib/products";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: { locale: Locale; id: string } }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${params.locale}/login`);
  }

  const [product, categories] = await Promise.all([
    getProductDetail({
      id: params.id,
      locale: params.locale,
      userId: user.id
    }),
    getCategories(params.locale)
  ]);

  if (!product) {
    notFound();
  }

  if (product.seller.id !== user.id && user.role !== UserRole.ADMIN) {
    redirect(`/${params.locale}/products/${params.id}`);
  }

  return (
    <div className="container max-w-4xl py-8">
      <ProductForm
        locale={params.locale}
        categories={categories}
        product={{
          id: product.id,
          title: product.title,
          description: product.description,
          price: product.price,
          currency: product.currency,
          condition: product.condition,
          categoryId: product.category.id,
          location: product.location,
          status: product.status,
          images: product.images.map((image) => ({
            url: image.url,
            alt: image.alt ?? product.title
          }))
        }}
      />
    </div>
  );
}
