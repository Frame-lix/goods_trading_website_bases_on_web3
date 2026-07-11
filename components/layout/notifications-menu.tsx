"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import type { Locale } from "@/i18n/routing";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

export function NotificationsMenu({ locale }: { locale: Locale }) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  async function load() {
    const response = await fetch("/api/notifications", { cache: "no-store" });
    if (!response.ok) {
      return;
    }

    const payload = (await response.json()) as { notifications: NotificationItem[]; unreadCount: number };
    setItems(payload.notifications);
    setUnreadCount(payload.unreadCount);
  }

  useEffect(() => {
    void load();
    const timer = window.setInterval(load, 15000);
    return () => window.clearInterval(timer);
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true })
    });
    await load();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={locale === "zh" ? "通知" : "Notifications"}>
          <Bell className="h-4 w-4" />
          {unreadCount > 0 ? (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between gap-2">
          <span>{locale === "zh" ? "通知" : "Notifications"}</span>
          <button type="button" className="text-xs font-normal text-primary" onClick={markAllRead}>
            {locale === "zh" ? "全部已读" : "Mark all read"}
          </button>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.length > 0 ? (
          items.slice(0, 8).map((item) => (
            <DropdownMenuItem key={item.id} asChild>
              <Link href={item.href || `/${locale}/notifications`} className="flex flex-col items-start gap-1 py-2">
                <span className="flex w-full items-center justify-between gap-2">
                  <span className="font-medium">{item.title}</span>
                  {!item.readAt ? <span className="h-2 w-2 rounded-full bg-primary" /> : null}
                </span>
                <span className="line-clamp-2 text-xs text-muted-foreground">{item.body}</span>
              </Link>
            </DropdownMenuItem>
          ))
        ) : (
          <div className="p-4 text-sm text-muted-foreground">{locale === "zh" ? "暂无通知" : "No notifications"}</div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
