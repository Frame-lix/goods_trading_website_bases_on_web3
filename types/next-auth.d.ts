import { UserRole } from "@prisma/client";
import type { DefaultSession } from "next-auth";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    role: UserRole;
    walletAddress?: string | null;
  }

  interface Session {
    user: {
      id: string;
      role: UserRole;
      walletAddress?: string | null;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: UserRole;
    walletAddress?: string | null;
  }
}
