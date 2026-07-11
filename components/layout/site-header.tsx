import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import type { Session } from "next-auth";
import { Button } from "@/components/ui/button";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { Locale } from "@/i18n/routing";

export function SiteHeader({
  locale,
  user,
  labels
}: {
  locale: Locale;
  user: Session["user"] | null;
  labels: Record<string, string>;
}) {
  const navItems = [
    { href: `/${locale}`, label: labels.home },
    { href: `/${locale}/products`, label: labels.products },
    { href: `/${locale}/messages`, label: labels.messages },
    { href: `/${locale}/orders`, label: labels.orders },
    { href: `/${locale}/search`, label: labels.search }
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href={`/${locale}`} className="flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-950 text-amber-300">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-lg">ChainMarket</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Button key={item.href} asChild variant="ghost" size="sm">
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? <NotificationsMenu locale={locale} /> : null}
          <Button asChild variant="outline" size="sm" className="hidden gap-2 sm:inline-flex">
            <Link href={`/${locale}/search`}>
              <Search className="h-4 w-4" />
              {labels.search}
            </Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href={`/${locale}/products/new`}>{labels.sell}</Link>
          </Button>
          {user ? (
            <UserMenu
              locale={locale}
              user={user}
              labels={{
                profile: labels.profile,
                favorites: labels.favorites,
                orders: labels.orders,
                messages: labels.messages,
                admin: labels.admin,
                settings: labels.settings,
                logout: labels.logout
              }}
            />
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href={`/${locale}/login`}>{labels.login}</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href={`/${locale}/register`}>{labels.register}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
