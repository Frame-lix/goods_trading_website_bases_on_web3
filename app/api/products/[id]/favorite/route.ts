import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { idParamSchema } from "@/lib/validations";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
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
    select: { id: true }
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await prisma.favorite.upsert({
    where: {
      userId_productId: {
        userId: user.id,
        productId: parsedParams.data.id
      }
    },
    create: {
      userId: user.id,
      productId: parsedParams.data.id
    },
    update: {}
  });

  const count = await prisma.favorite.count({
    where: { productId: parsedParams.data.id }
  });

  return NextResponse.json({ favorited: true, count });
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

  await prisma.favorite.deleteMany({
    where: {
      userId: user.id,
      productId: parsedParams.data.id
    }
  });

  const count = await prisma.favorite.count({
    where: { productId: parsedParams.data.id }
  });

  return NextResponse.json({ favorited: false, count });
}
