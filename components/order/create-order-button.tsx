"use client";

import { ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";

export function CreateOrderButton({
  productId,
  locale,
  disabled,
  isAuthenticated,
  label,
  disabledReason
}: {
  productId: string;
  locale: Locale;
  disabled: boolean;
  isAuthenticated: boolean;
  label: string;
  disabledReason: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function createOrder() {
    if (!isAuthenticated) {
      router.push(`/${locale}/login`);
      return;
    }

    setPending(true);
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId })
    });
    setPending(false);

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      toast.error(payload?.error || (locale === "zh" ? "无法创建订单" : "Unable to create order"));
      router.refresh();
      return;
    }

    const payload = (await response.json()) as { order: { id: string } };
    toast.success(locale === "zh" ? "订单已创建，商品已锁定" : "Order created and listing locked");
    router.push(`/${locale}/orders/${payload.order.id}`);
    router.refresh();
  }

  return (
    <Button className="gap-2" disabled={disabled || pending} title={disabled ? disabledReason : label} onClick={createOrder}>
      <ShoppingBag className="h-4 w-4" />
      {pending ? (locale === "zh" ? "创建中..." : "Creating...") : label}
    </Button>
  );
}
