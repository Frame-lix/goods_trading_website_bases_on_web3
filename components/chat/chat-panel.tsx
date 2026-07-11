"use client";

import { SendHorizonal } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  body: string;
  createdAt: string;
  senderId: string;
  sender: {
    id: string;
    name: string | null;
    email: string | null;
  };
};

export function ChatPanel({
  locale,
  conversationId,
  currentUserId,
  initialMessages
}: {
  locale: Locale;
  conversationId: string;
  currentUserId: string;
  initialMessages: ChatMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      const response = await fetch(`/api/messages?conversationId=${conversationId}`, { cache: "no-store" });
      if (!response.ok || cancelled) {
        return;
      }

      const payload = (await response.json()) as { messages: ChatMessage[] };
      setMessages(payload.messages);
    }

    const timer = window.setInterval(poll, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [conversationId]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanBody = body.trim();
    if (!cleanBody) {
      return;
    }

    setPending(true);
    const response = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, body: cleanBody })
    });
    setPending(false);

    if (!response.ok) {
      toast.error(locale === "zh" ? "消息发送失败" : "Failed to send message");
      return;
    }

    const payload = (await response.json()) as { message: ChatMessage };
    setMessages((current) => [...current.filter((message) => message.id !== payload.message.id), payload.message]);
    setBody("");
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-[520px] flex-col rounded-lg border bg-card">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message) => {
          const mine = message.senderId === currentUserId;
          return (
            <div key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[82%] rounded-lg px-3 py-2 text-sm shadow-sm",
                  mine ? "bg-slate-950 text-white" : "bg-muted text-foreground"
                )}
              >
                <p className="whitespace-pre-wrap break-words">{message.body}</p>
                <p className={cn("mt-1 text-[11px]", mine ? "text-slate-300" : "text-muted-foreground")}>
                  {new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
                    hour: "2-digit",
                    minute: "2-digit"
                  }).format(new Date(message.createdAt))}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>
      <form onSubmit={sendMessage} className="border-t p-3">
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <Textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            className="min-h-12 resize-none"
            placeholder={locale === "zh" ? "输入消息..." : "Type a message..."}
          />
          <Button type="submit" disabled={pending || !body.trim()} className="gap-2">
            <SendHorizonal className="h-4 w-4" />
            {locale === "zh" ? "发送" : "Send"}
          </Button>
        </div>
      </form>
    </div>
  );
}
