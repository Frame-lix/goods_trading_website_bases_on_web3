"use client";

import { ProductCondition, ProductStatus } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ChangeEvent, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Locale } from "@/i18n/routing";
import { productCreateSchema } from "@/lib/validations";

type ProductFormValues = z.infer<typeof productCreateSchema>;

type CategoryOption = {
  id: string;
  name: string;
};

type ProductFormInitial = {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  condition: ProductCondition;
  categoryId: string;
  location: string;
  status: ProductStatus;
  images: ProductFormValues["images"];
};

export function ProductForm({
  locale,
  categories,
  product
}: {
  locale: Locale;
  categories: CategoryOption[];
  product?: ProductFormInitial;
}) {
  const t = useTranslations("product");
  const router = useRouter();
  const isEditing = Boolean(product);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<ProductFormValues["images"]>(product?.images ?? []);
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productCreateSchema),
    defaultValues: {
      title: product?.title ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      currency: product?.currency ?? "CNY",
      condition: product?.condition ?? ProductCondition.GOOD,
      categoryId: product?.categoryId ?? categories[0]?.id ?? "",
      location: product?.location ?? "",
      images: product?.images ?? [],
      status: product?.status ?? ProductStatus.ON_SALE
    }
  });

  function updateImages(nextImages: ProductFormValues["images"]) {
    setImages(nextImages);
    form.setValue("images", nextImages, { shouldValidate: true });
  }

  async function uploadImages(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files?.length) {
      return;
    }

    if (files.length + images.length > 9) {
      toast.error(locale === "zh" ? "最多上传 9 张图片" : "Upload up to 9 images");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));

    const response = await fetch("/api/uploads", {
      method: "POST",
      body: formData
    });
    setIsUploading(false);

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      toast.error(payload?.error || t("emptyTitle"));
      return;
    }

    const payload = (await response.json()) as { files: ProductFormValues["images"] };
    updateImages([...images, ...payload.files].slice(0, 9));
    toast.success(locale === "zh" ? "图片上传成功" : "Images uploaded");
  }

  function removeImage(url: string) {
    updateImages(images.filter((image) => image.url !== url));
  }

  async function onSubmit(values: ProductFormValues) {
    setIsSubmitting(true);
    const response = await fetch(isEditing ? `/api/products/${product?.id}` : "/api/products", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, images })
    });
    setIsSubmitting(false);

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      toast.error(payload?.error || "Unable to create product");
      return;
    }

    const payload = (await response.json()) as { product: { id: string } };
    toast.success(isEditing ? (locale === "zh" ? "商品已更新" : "Listing updated") : locale === "zh" ? "商品发布成功" : "Listing published");
    router.push(`/${locale}/products/${payload.product.id}`);
    router.refresh();
  }

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle>{isEditing ? t("editTitle") : t("newTitle")}</CardTitle>
        <CardDescription>{isEditing ? t("editSubtitle") : t("newSubtitle")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">{t("title")}</Label>
              <Input id="title" {...form.register("title")} />
              {form.formState.errors.title ? <p className="text-xs text-destructive">{form.formState.errors.title.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">{t("price")}</Label>
              <Input id="price" type="number" min="0" step="1" {...form.register("price", { valueAsNumber: true })} />
              {form.formState.errors.price ? <p className="text-xs text-destructive">{form.formState.errors.price.message}</p> : null}
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="category">{t("category")}</Label>
              <select id="category" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" {...form.register("categoryId")}>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="condition">{t("condition")}</Label>
              <select id="condition" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" {...form.register("condition")}>
                {Object.values(ProductCondition).map((condition) => (
                  <option key={condition} value={condition}>
                    {t(`condition_${condition}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">{t("location")}</Label>
              <Input id="location" {...form.register("location")} />
            </div>
          </div>
          {isEditing ? (
            <div className="space-y-2">
              <Label htmlFor="status">{t("status")}</Label>
              <select id="status" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" {...form.register("status")}>
                {[ProductStatus.ON_SALE, ProductStatus.DRAFT, ProductStatus.OFFLINE].map((status) => (
                  <option key={status} value={status}>
                    {t(`status_${status}`)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="description">{t("description")}</Label>
            <Textarea id="description" {...form.register("description")} />
            {form.formState.errors.description ? (
              <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
            ) : null}
          </div>
          <div className="space-y-3">
            <Label>{t("images")}</Label>
            <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/40 p-4 text-center text-sm text-muted-foreground hover:bg-muted">
              {isUploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <UploadCloud className="h-6 w-6" />}
              <span>{locale === "zh" ? "选择 jpg / png / webp，最多 9 张，每张 5MB" : "Choose jpg / png / webp, up to 9 images, 5MB each"}</span>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadImages} />
            </label>
            {images.length > 0 ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {images.map((image) => (
                  <div key={image.url} className="relative flex aspect-square items-center justify-center overflow-hidden rounded-md border bg-white text-xs text-muted-foreground">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.url} alt={image.alt || ""} className="h-full w-full object-cover" />
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      className="absolute right-1 top-1 h-7 w-7"
                      onClick={() => removeImage(image.url)}
                      aria-label={locale === "zh" ? "移除图片" : "Remove image"}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ImagePlus className="h-4 w-4" />
                {locale === "zh" ? "至少上传 1 张图片。" : "Upload at least 1 image."}
              </div>
            )}
            {form.formState.errors.images ? <p className="text-xs text-destructive">{form.formState.errors.images.message}</p> : null}
          </div>
          <Button type="submit" disabled={isSubmitting || isUploading} className="w-full sm:w-auto">
            {isSubmitting ? t("publishing") : isEditing ? t("save") : t("publish")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
