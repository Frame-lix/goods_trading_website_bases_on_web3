"use client";

import { ReportReason } from "@prisma/client";
import { Flag } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Locale } from "@/i18n/routing";

export function ReportDialog({
  locale,
  productId,
  orderId,
  reportedUserId,
  labels
}: {
  locale: Locale;
  productId?: string;
  orderId?: string;
  reportedUserId?: string;
  labels: {
    title: string;
    reason: string;
    details: string;
    submit: string;
    success: string;
    reasons: Record<ReportReason, string>;
  };
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>(ReportReason.OTHER);
  const [details, setDetails] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, orderId, reportedUserId, reason, details })
    });
    setPending(false);

    if (response.status === 401) {
      toast.error(locale === "zh" ? "请先登录" : "Please log in first");
      return;
    }

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      toast.error(payload?.error || (locale === "zh" ? "举报失败" : "Report failed"));
      return;
    }

    toast.success(labels.success);
    setDetails("");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full gap-2">
          <Flag className="h-4 w-4" />
          {labels.title}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{locale === "zh" ? "管理员会审核举报内容并处理。" : "Admins will review and handle this report."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="report-reason">{labels.reason}</Label>
            <select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value as ReportReason)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {Object.values(ReportReason).map((item) => (
                <option key={item} value={item}>
                  {labels.reasons[item]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="report-details">{labels.details}</Label>
            <Textarea id="report-details" value={details} onChange={(event) => setDetails(event.target.value)} required />
          </div>
          <Button type="submit" disabled={pending || details.trim().length < 8}>
            {labels.submit}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
