"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { Heart, LayoutDashboard, LogOut, MessageCircle, PackageCheck, Settings, UserRound } from "lucide-react";
import type { UserRole } from "@prisma/client";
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
import { getInitials } from "@/lib/utils";

type HeaderUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
};

export function UserMenu({ user, locale, labels }: { user: HeaderUser; locale: Locale; labels: Record<string, string> }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
            {getInitials(user.name || user.email)}
          </span>
          <span className="hidden max-w-28 truncate text-sm md:inline">{user.name || user.email}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{user.role === "ADMIN" ? "Admin" : "ChainMarket"}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/profile/${user.id}`} className="gap-2">
            <UserRound className="h-4 w-4" />
            {labels.profile}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/messages`} className="gap-2">
            <MessageCircle className="h-4 w-4" />
            {labels.messages}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/orders`} className="gap-2">
            <PackageCheck className="h-4 w-4" />
            {labels.orders}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/favorites`} className="gap-2">
            <Heart className="h-4 w-4" />
            {labels.favorites}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/settings`} className="gap-2">
            <Settings className="h-4 w-4" />
            {labels.settings}
          </Link>
        </DropdownMenuItem>
        {user.role === "ADMIN" ? (
          <DropdownMenuItem asChild>
            <Link href={`/${locale}/admin`} className="gap-2">
              <LayoutDashboard className="h-4 w-4" />
              {labels.admin}
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="gap-2 text-destructive focus:text-destructive"
          onSelect={(event) => {
            event.preventDefault();
            void signOut({ callbackUrl: `/${locale}` });
          }}
        >
          <LogOut className="h-4 w-4" />
          {labels.logout}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
