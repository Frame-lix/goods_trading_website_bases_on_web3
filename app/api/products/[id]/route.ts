import { ProductStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getProductDetail } from "@/lib/products";
import { defaultLocale, isLocale } from "@/i18n/routing";
import { idParamSchema, productUpdateSchema } from "@/lib/validations";

const USER_WRITABLE_PRODUCT_STATUSES = new Set<ProductStatus>([
  ProductStatus.DRAFT,
  ProductStatus.ON_SALE,
  ProductStatus.OFFLINE
]);

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const parsedParams = idParamSchema.safeParse(params);

  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const localeParam = searchParams.get("locale") || defaultLocale;
  const locale = isLocale(localeParam) ? localeParam : defaultLocale;
  const user = await getCurrentUser();
  const product = await getProductDetail({
    id: parsedParams.data.id,
    locale,
    userId: user?.id,
    incrementView: true
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsedParams = idParamSchema.safeParse(params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { id: parsedParams.data.id },
    select: {
      sellerId: true,
      _count: {
        select: { orders: true }
      }
    }
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (product.sellerId !== user.id && user.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = productUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
  }

  if (product._count.orders > 0 && user.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Listings with orders cannot be edited" }, { status: 409 });
  }

  if (
    parsed.data.status &&
    user.role !== UserRole.ADMIN &&
    !USER_WRITABLE_PRODUCT_STATUSES.has(parsed.data.status)
  ) {
    return NextResponse.json({ error: "Invalid listing status" }, { status: 400 });
  }

  if (parsed.data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
      select: { id: true }
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
  }

  const updated = await prisma.product.update({
    where: { id: parsedParams.data.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      currency: parsed.data.currency,
      condition: parsed.data.condition,
      status: parsed.data.status,
      location: parsed.data.location,
      categoryId: parsed.data.categoryId
    },
    select: { id: true }
  });

  if (parsed.data.images) {
    await prisma.$transaction([
      prisma.productImage.deleteMany({ where: { productId: parsedParams.data.id } }),
      prisma.productImage.createMany({
        data: parsed.data.images.map((image, sortOrder) => ({
          productId: parsedParams.data.id,
          url: image.url,
          alt: image.alt || parsed.data.title,
          sortOrder
        }))
      })
    ]);
  }

  return NextResponse.json({ product: updated });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsedParams = idParamSchema.safeParse(params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { id: parsedParams.data.id },
    select: {
      sellerId: true,
      _count: {
        select: { orders: true }
      }
    }
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (product.sellerId !== user.id && user.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (product._count.orders > 0) {
    await prisma.product.update({
      where: { id: parsedParams.data.id },
      data: { status: ProductStatus.OFFLINE }
    });

    return NextResponse.json({ ok: true, mode: "offline" });
  }

  await prisma.product.delete({
    where: { id: parsedParams.data.id }
  });

  return NextResponse.json({ ok: true, mode: "deleted" });
}
