import { Prisma, ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { Locale } from "@/i18n/routing";
import type { ProductQueryInput } from "@/lib/validations";

export type ProductCardData = Awaited<ReturnType<typeof getProducts>>["products"][number];
export type ProductDetailData = NonNullable<Awaited<ReturnType<typeof getProductDetail>>>;

function productInclude(userId?: string) {
  return {
    category: true,
    seller: {
      select: {
        id: true,
        name: true,
        image: true,
        location: true,
        walletAddress: true,
        createdAt: true
      }
    },
    images: {
      orderBy: { sortOrder: "asc" as const }
    },
    favorites: userId
      ? {
          where: { userId },
          select: { id: true }
        }
      : {
          take: 0,
          select: { id: true }
        },
    _count: {
      select: { favorites: true }
    }
  };
}

function serializeProduct(product: Prisma.ProductGetPayload<{ include: ReturnType<typeof productInclude> }>, locale: Locale) {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: Number(product.price),
    currency: product.currency,
    condition: product.condition,
    status: product.status,
    location: product.location,
    viewCount: product.viewCount,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
    category: {
      id: product.category.id,
      slug: product.category.slug,
      name: locale === "zh" ? product.category.nameZh : product.category.nameEn,
      icon: product.category.icon
    },
    seller: {
      ...product.seller,
      createdAt: product.seller.createdAt.toISOString()
    },
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt,
      sortOrder: image.sortOrder
    })),
    favoriteCount: product._count.favorites,
    isFavorited: product.favorites.length > 0
  };
}

export async function getCategories(locale: Locale) {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { nameZh: "asc" }]
  });

  return categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: locale === "zh" ? category.nameZh : category.nameEn,
    icon: category.icon
  }));
}

export async function getProducts({
  filters,
  locale,
  userId
}: {
  filters: ProductQueryInput;
  locale: Locale;
  userId?: string;
}) {
  const where: Prisma.ProductWhereInput = {
    status: ProductStatus.ON_SALE
  };

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
      { location: { contains: filters.q, mode: "insensitive" } }
    ];
  }

  if (filters.category) {
    where.category = { slug: filters.category };
  }

  if (filters.condition) {
    where.condition = filters.condition;
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {
      gte: filters.minPrice,
      lte: filters.maxPrice
    };
  }

  const orderBy =
    filters.sort === "price_asc"
      ? [{ price: "asc" as const }]
      : filters.sort === "price_desc"
        ? [{ price: "desc" as const }]
        : filters.sort === "popular"
          ? [{ viewCount: "desc" as const }, { createdAt: "desc" as const }]
          : [{ createdAt: "desc" as const }];

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude(userId),
      orderBy,
      take: filters.take
    }),
    prisma.product.count({ where })
  ]);

  return {
    products: products.map((product) => serializeProduct(product, locale)),
    total
  };
}

export async function getProductDetail({
  id,
  locale,
  userId,
  incrementView = false
}: {
  id: string;
  locale: Locale;
  userId?: string;
  incrementView?: boolean;
}) {
  if (incrementView) {
    await prisma.product.update({
      where: { id },
      data: { viewCount: { increment: 1 } }
    }).catch(() => null);
  }

  const product = await prisma.product.findUnique({
    where: { id },
    include: productInclude(userId)
  });

  if (!product) {
    return null;
  }

  return serializeProduct(product, locale);
}

export async function getFavoriteProducts({
  locale,
  userId
}: {
  locale: Locale;
  userId: string;
}) {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    include: {
      product: {
        include: productInclude(userId)
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return favorites.map((favorite) => serializeProduct(favorite.product, locale));
}
