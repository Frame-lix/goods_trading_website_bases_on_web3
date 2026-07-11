"use client";

import { MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";

export function StartConversationButton({
  locale,
  productId,
  orderId,
  userId,
  disabled,
  label
}: {
  locale: Locale;
  productId?: string;
  orderId?: string;
  userId?: string;
  disabled?: boolean;
  label: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function startConversation() {
    setPending(true);
    const response = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, orderId, userId })
    });
    setPending(false);

    if (response.status === 401) {
      router.push(`/${locale}/login`);
      return;
    }

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      toast.error(payload?.error || (locale === "zh" ? "无法打开私聊" : "Unable to open chat"));
      return;
    }

    const payload = (await response.json()) as { conversation: { id: string } };
    router.push(`/${locale}/messages/${payload.conversation.id}`);
    router.refresh();
  }

  return (
    <Button variant="secondary" className="w-full gap-2" disabled={disabled || pending} onClick={startConversation}>
      <MessageCircle className="h-4 w-4" />
      {pending ? (locale === "zh" ? "打开中..." : "Opening...") : label}
    </Button>
  );
}
