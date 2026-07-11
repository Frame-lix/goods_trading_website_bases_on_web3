"use client";

import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  productId,
  initialFavorited,
  initialCount,
  compact = false
}: {
  productId: string;
  initialFavorited: boolean;
  initialCount: number;
  compact?: boolean;
}) {
  const t = useTranslations();
  const { data: session } = useSession();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  async function toggleFavorite() {
    if (!session?.user) {
      toast.error(t("common.requiredLogin"));
      return;
    }

    setPending(true);
    const next = !favorited;
    const response = await fetch(`/api/products/${productId}/favorite`, {
      method: next ? "POST" : "DELETE"
    });
    setPending(false);

    if (!response.ok) {
      toast.error(t("common.error"));
      return;
    }

    const payload = (await response.json()) as { favorited: boolean; count: number };
    setFavorited(payload.favorited);
    setCount(payload.count);
    toast.success(payload.favorited ? t("product.favorited") : t("product.favorite"));
  }

  return (
    <Button
      type="button"
      variant={compact ? "ghost" : "outline"}
      size={compact ? "icon" : "default"}
      onClick={toggleFavorite}
      disabled={pending}
      className={cn(compact && "h-9 w-9 rounded-full bg-white/95 shadow-sm hover:bg-white", favorited && "text-rose-600")}
      aria-label={favorited ? t("product.favorited") : t("product.favorite")}
      title={favorited ? t("product.favorited") : t("product.favorite")}
    >
      <Heart className={cn("h-4 w-4", favorited && "fill-current")} />
      {compact ? null : <span className="ml-2">{count}</span>}
    </Button>
  );
}
