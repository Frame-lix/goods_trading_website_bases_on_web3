import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notificationQuerySchema, notificationUpdateSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = notificationQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query", issues: parsed.error.flatten() }, { status: 400 });
  }

  const notifications = await prisma.notification.findMany({
    where: {
      userId: user.id,
      readAt: parsed.data.unreadOnly ? null : undefined
    },
    orderBy: { createdAt: "desc" },
    take: 30
  });
  const unreadCount = await prisma.notification.count({
    where: {
      userId: user.id,
      readAt: null
    }
  });

  return NextResponse.json({
    unreadCount,
    notifications: notifications.map((notification) => ({
      ...notification,
      createdAt: notification.createdAt.toISOString(),
      readAt: notification.readAt?.toISOString() ?? null
    }))
  });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = notificationUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.markAllRead) {
    await prisma.notification.updateMany({
      where: { userId: user.id, readAt: null },
      data: { readAt: new Date() }
    });
    return NextResponse.json({ ok: true });
  }

  if (!parsed.data.notificationId) {
    return NextResponse.json({ error: "notificationId is required" }, { status: 400 });
  }

  await prisma.notification.updateMany({
    where: { id: parsed.data.notificationId, userId: user.id },
    data: { readAt: new Date() }
  });

  return NextResponse.json({ ok: true });
}
