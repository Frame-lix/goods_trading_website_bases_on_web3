"use client";

import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Locale } from "@/i18n/routing";

export function ReviewForm({
  locale,
  orderId,
  labels
}: {
  locale: Locale;
  orderId: string;
  labels: { title: string; rating: string; comment: string; submit: string; success: string };
}) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, rating, comment })
    });
    setPending(false);

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      toast.error(payload?.error || (locale === "zh" ? "评价失败" : "Review failed"));
      return;
    }

    toast.success(labels.success);
    setComment("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border bg-card p-4">
      <h3 className="font-semibold">{labels.title}</h3>
      <div className="space-y-2">
        <Label>{labels.rating}</Label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              className="rounded-md p-1 text-amber-500 hover:bg-amber-50"
              onClick={() => setRating(value)}
              aria-label={`${labels.rating} ${value}`}
            >
              <Star className={value <= rating ? "h-5 w-5 fill-current" : "h-5 w-5"} />
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="review-comment">{labels.comment}</Label>
        <Textarea id="review-comment" value={comment} onChange={(event) => setComment(event.target.value)} required />
      </div>
      <Button type="submit" disabled={pending || comment.trim().length < 4}>
        {labels.submit}
      </Button>
    </form>
  );
}
