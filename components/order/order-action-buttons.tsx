"use client";

import { CheckCircle2, CreditCard, PackageCheck, RefreshCcw, ShieldAlert, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";

type OrderAction = "PAY" | "SHIP" | "COMPLETE" | "CANCEL" | "DISPUTE";

const actionIcons = {
  PAY: CreditCard,
  SHIP: PackageCheck,
  COMPLETE: CheckCircle2,
  CANCEL: XCircle,
  DISPUTE: ShieldAlert
};

export function OrderActionButtons({
  orderId,
  locale,
  actions,
  labels
}: {
  orderId: string;
  locale: Locale;
  actions: OrderAction[];
  labels: Record<OrderAction, string>;
}) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<OrderAction | null>(null);

  async function runAction(action: OrderAction) {
    setPendingAction(action);
    const response = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action })
    });
    setPendingAction(null);

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      toast.error(payload?.error || (locale === "zh" ? "订单操作失败" : "Order action failed"));
      router.refresh();
      return;
    }

    toast.success(locale === "zh" ? "订单已更新" : "Order updated");
    router.refresh();
  }

  if (actions.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => {
        const Icon = actionIcons[action] ?? RefreshCcw;
        return (
          <Button
            key={action}
            type="button"
            variant={action === "CANCEL" || action === "DISPUTE" ? "outline" : "default"}
            onClick={() => runAction(action)}
            disabled={pendingAction !== null}
            className="gap-2"
          >
            <Icon className="h-4 w-4" />
            {pendingAction === action ? (locale === "zh" ? "处理中..." : "Working...") : labels[action]}
          </Button>
        );
      })}
    </div>
  );
}
