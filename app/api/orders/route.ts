import { NotificationType, ProductStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateOrderNo, orderInclude, serializeOrder } from "@/lib/orders";
import { orderCreateSchema, orderQuerySchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = orderQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query", issues: parsed.error.flatten() }, { status: 400 });
  }

  const where =
    user.role === UserRole.ADMIN && parsed.data.role === "all"
      ? {}
      : parsed.data.role === "seller"
        ? { sellerId: user.id }
        : { buyerId: user.id };

  const orders = await prisma.order.findMany({
    where: {
      ...where,
      status: parsed.data.status
    },
    include: orderInclude,
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ orders: orders.map(serializeOrder) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = orderCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
    }

    const created = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: parsed.data.productId },
        select: {
          id: true,
          status: true,
          price: true,
          currency: true,
          sellerId: true
        }
      });

      if (!product) {
        throw new Error("PRODUCT_NOT_FOUND");
      }

      if (product.sellerId === user.id) {
        throw new Error("CANNOT_BUY_OWN_PRODUCT");
      }

      const locked = await tx.product.updateMany({
        where: {
          id: product.id,
          status: ProductStatus.ON_SALE
        },
        data: {
          status: ProductStatus.LOCKED
        }
      });

      if (locked.count !== 1) {
        throw new Error("PRODUCT_NOT_ON_SALE");
      }

      const order = await tx.order.create({
        data: {
          orderNo: generateOrderNo(),
          productId: product.id,
          buyerId: user.id,
          sellerId: product.sellerId,
          amount: product.price,
          currency: product.currency,
          note: parsed.data.note
        },
        include: orderInclude
      });

      await tx.notification.create({
        data: {
          userId: product.sellerId,
          type: NotificationType.ORDER,
          title: "商品已被下单",
          body: `订单 ${order.orderNo} 已创建，商品已锁定等待买家支付。`,
          href: `/zh/orders/${order.id}`
        }
      });

      return order;
    });

    return NextResponse.json({ order: serializeOrder(created) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }

      if (error.message === "CANNOT_BUY_OWN_PRODUCT") {
        return NextResponse.json({ error: "You cannot buy your own product" }, { status: 400 });
      }

      if (error.message === "PRODUCT_NOT_ON_SALE") {
        return NextResponse.json({ error: "Product is not on sale" }, { status: 409 });
      }
    }

    console.error("ORDER_CREATE_ERROR", error);
    return NextResponse.json({ error: "Unable to create order" }, { status: 500 });
  }
}
