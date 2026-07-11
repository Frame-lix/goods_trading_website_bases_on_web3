import Link from "next/link";
import { Boxes, Flag, LayoutDashboard, PackageCheck, Users } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Button } from "@/components/ui/button";

export function AdminNav({ locale, labels }: { locale: Locale; labels: { dashboard: string; products: string; users: string; orders: string; reports: string } }) {
  const items = [
    { href: `/${locale}/admin`, label: labels.dashboard, icon: LayoutDashboard },
    { href: `/${locale}/admin/products`, label: labels.products, icon: Boxes },
    { href: `/${locale}/admin/users`, label: labels.users, icon: Users },
    { href: `/${locale}/admin/orders`, label: labels.orders, icon: PackageCheck },
    { href: `/${locale}/admin/reports`, label: labels.reports, icon: Flag }
  ];

  return (
    <div className="mb-6 flex gap-2 overflow-x-auto rounded-lg border bg-card p-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Button key={item.href} asChild variant="ghost" size="sm" className="gap-2">
            <Link href={item.href}>
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          </Button>
        );
      })}
    </div>
  );
}
