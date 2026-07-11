"use client";

import { ReportStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ReportStatusActions({
  reportId,
  labels
}: {
  reportId: string;
  labels: { reviewing: string; resolved: string; rejected: string };
}) {
  const router = useRouter();
  const [pending, setPending] = useState<ReportStatus | null>(null);

  async function update(status: ReportStatus) {
    setPending(status);
    const response = await fetch(`/api/admin/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    setPending(null);

    if (!response.ok) {
      toast.error("Unable to update report");
      return;
    }

    toast.success("Updated");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" size="sm" disabled={pending !== null} onClick={() => update(ReportStatus.REVIEWING)}>
        {pending === ReportStatus.REVIEWING ? "..." : labels.reviewing}
      </Button>
      <Button type="button" size="sm" disabled={pending !== null} onClick={() => update(ReportStatus.RESOLVED)}>
        {pending === ReportStatus.RESOLVED ? "..." : labels.resolved}
      </Button>
      <Button type="button" variant="outline" size="sm" disabled={pending !== null} onClick={() => update(ReportStatus.REJECTED)}>
        {pending === ReportStatus.REJECTED ? "..." : labels.rejected}
      </Button>
    </div>
  );
}
