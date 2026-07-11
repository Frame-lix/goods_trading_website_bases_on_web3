import { NotificationType, ReportStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { reportCreateSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = reportCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
    }

    let reportedUserId = parsed.data.reportedUserId;

    if (parsed.data.productId) {
      const product = await prisma.product.findUnique({
        where: { id: parsed.data.productId },
        select: { sellerId: true }
      });

      if (!product) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }

      reportedUserId ??= product.sellerId;
    }

    if (parsed.data.orderId) {
      const order = await prisma.order.findUnique({
        where: { id: parsed.data.orderId },
        select: { buyerId: true, sellerId: true }
      });

      if (!order || (order.buyerId !== user.id && order.sellerId !== user.id)) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }

      reportedUserId ??= order.buyerId === user.id ? order.sellerId : order.buyerId;
    }

    if (reportedUserId) {
      if (reportedUserId === user.id) {
        return NextResponse.json({ error: "You cannot report yourself" }, { status: 400 });
      }

      const reportedUser = await prisma.user.findUnique({
        where: { id: reportedUserId },
        select: { id: true }
      });

      if (!reportedUser) {
        return NextResponse.json({ error: "Reported user not found" }, { status: 404 });
      }
    }

    const report = await prisma.report.create({
      data: {
        reporterId: user.id,
        reportedUserId,
        productId: parsed.data.productId,
        orderId: parsed.data.orderId,
        reason: parsed.data.reason,
        details: parsed.data.details,
        status: ReportStatus.OPEN
      }
    });

    const admins = await prisma.user.findMany({
      where: { role: UserRole.ADMIN },
      select: { id: true }
    });

    await prisma.notification.createMany({
      data: admins.map((admin) => ({
        userId: admin.id,
        type: NotificationType.REPORT,
        title: "新的举报待处理",
        body: parsed.data.details.slice(0, 120),
        href: "/zh/admin/reports"
      }))
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    console.error("REPORT_CREATE_ERROR", error);
    return NextResponse.json({ error: "Unable to create report" }, { status: 500 });
  }
}
