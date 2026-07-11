"use client";

import Link from "next/link";
import { Home, MessageCircle, PackageCheck, PlusCircle, Store } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export function MobileNav({ locale, labels }: { locale: Locale; labels: Record<string, string> }) {
  const pathname = usePathname();
  const items = [
    { href: `/${locale}`, label: labels.home, icon: Home },
    { href: `/${locale}/products`, label: labels.products, icon: Store },
    { href: `/${locale}/products/new`, label: labels.sell, icon: PlusCircle },
    { href: `/${locale}/messages`, label: labels.messages, icon: MessageCircle },
    { href: `/${locale}/orders`, label: labels.orders, icon: PackageCheck }
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur md:hidden">
      <div className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-md text-xs text-muted-foreground",
                active && "bg-amber-100 text-slate-950"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
