import { OrderStatus, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();

  if (!user || user.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [users, products, orders, reports, openReports, unreadReports, completedVolume] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.order.count(),
    prisma.report.count(),
    prisma.report.count({ where: { status: { in: ["OPEN", "REVIEWING"] } } }),
    prisma.notification.count({ where: { userId: user.id, type: "REPORT", readAt: null } }),
    prisma.order.aggregate({
      where: { status: OrderStatus.COMPLETED },
      _sum: { amount: true }
    })
  ]);

  return NextResponse.json({
    stats: {
      users,
      products,
      orders,
      reports,
      openReports,
      unreadReports,
      completedVolume: Number(completedVolume._sum.amount ?? 0)
    }
  });
}
