import { ProductStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getProducts } from "@/lib/products";
import { defaultLocale, isLocale } from "@/i18n/routing";
import { productCreateSchema, productQuerySchema } from "@/lib/validations";

const USER_WRITABLE_PRODUCT_STATUSES = new Set<ProductStatus>([
  ProductStatus.DRAFT,
  ProductStatus.ON_SALE,
  ProductStatus.OFFLINE
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = productQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query", issues: parsed.error.flatten() }, { status: 400 });
  }

  const localeParam = searchParams.get("locale") || defaultLocale;
  const locale = isLocale(localeParam) ? localeParam : defaultLocale;
  const user = await getCurrentUser();
  const result = await getProducts({
    filters: parsed.data,
    locale,
    userId: user?.id
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = productCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
    }

    if (!USER_WRITABLE_PRODUCT_STATUSES.has(parsed.data.status ?? ProductStatus.ON_SALE)) {
      return NextResponse.json({ error: "Invalid listing status" }, { status: 400 });
    }

    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
      select: { id: true }
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const product = await prisma.product.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        price: parsed.data.price,
        currency: parsed.data.currency,
        condition: parsed.data.condition,
        location: parsed.data.location,
        status: parsed.data.status ?? ProductStatus.ON_SALE,
        sellerId: user.id,
        categoryId: parsed.data.categoryId,
        images: {
          create: parsed.data.images.map((image, sortOrder) => ({
            url: image.url,
            alt: image.alt || parsed.data.title,
            sortOrder
          }))
        }
      },
      select: { id: true }
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("PRODUCT_CREATE_ERROR", error);
    return NextResponse.json({ error: "Unable to create product" }, { status: 500 });
  }
}
