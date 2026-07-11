import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getTranslations } from "next-intl/server";
import { AdminNav } from "@/components/admin/admin-nav";
import { ReportStatusActions } from "@/components/admin/report-status-actions";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({ params }: { params: { locale: Locale } }) {
  const user = await getCurrentUser();
  if (!user) redirect(`/${params.locale}/login`);
  if (user.role !== UserRole.ADMIN) notFound();

  const t = await getTranslations({ locale: params.locale, namespace: "admin" });
  const reports = await prisma.report.findMany({
    include: { reporter: true, reportedUser: true, product: true, order: true },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100
  });

  return (
    <div className="container py-8">
      <AdminNav locale={params.locale} labels={{ dashboard: t("title"), products: t("products"), users: t("users"), orders: t("orders"), reports: t("reports") }} />
      <h1 className="mb-4 text-2xl font-bold">{t("reports")}</h1>
      <div className="space-y-3">
        {reports.map((report) => (
          <div key={report.id} className="rounded-lg border bg-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="warm">{report.reason}</Badge>
                <Badge variant="outline">{report.status}</Badge>
              </div>
              <ReportStatusActions
                reportId={report.id}
                labels={{ reviewing: t("markReviewing"), resolved: t("markResolved"), rejected: t("markRejected") }}
              />
            </div>
            <p className="text-sm leading-6">{report.details}</p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span>{report.reporter.name || report.reporter.email}</span>
              {report.reportedUser ? <span>Target: {report.reportedUser.name || report.reportedUser.email}</span> : null}
              {report.product ? <Link className="hover:text-primary" href={`/${params.locale}/products/${report.product.id}`}>{report.product.title}</Link> : null}
              {report.order ? <Link className="hover:text-primary" href={`/${params.locale}/orders/${report.order.id}`}>{report.order.orderNo}</Link> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
