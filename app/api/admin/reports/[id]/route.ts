import { NotificationType, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { adminReportUpdateSchema, idParamSchema } from "@/lib/validations";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();

  if (!user || user.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsedParams = idParamSchema.safeParse(params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid report id" }, { status: 400 });
  }

  const body = await request.json();
  const parsed = adminReportUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.flatten() }, { status: 400 });
  }

  const report = await prisma.report.update({
    where: { id: parsedParams.data.id },
    data: {
      status: parsed.data.status,
      resolvedAt: ["RESOLVED", "REJECTED"].includes(parsed.data.status) ? new Date() : null
    }
  });

  await prisma.notification.create({
    data: {
      userId: report.reporterId,
      type: NotificationType.REPORT,
      title: "举报状态已更新",
      body: `你的举报状态更新为 ${report.status}`,
      href: "/zh/settings"
    }
  });

  return NextResponse.json({ report });
}
