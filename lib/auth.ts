import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { verifyMessage } from "viem";
import { prisma } from "@/lib/db";
import { loginSchema, walletSignInSchema } from "@/lib/validations";
import { shortAddress } from "@/lib/utils";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt"
  },
  pages: {
    signIn: "/zh/login"
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email }
        });

        if (!user?.passwordHash) {
          return null;
        }

        const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!passwordMatches) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          walletAddress: user.walletAddress
        };
      }
    }),
    CredentialsProvider({
      id: "wallet",
      name: "Wallet",
      credentials: {
        address: { label: "Wallet address", type: "text" },
        nonce: { label: "Nonce", type: "text" },
        message: { label: "Message", type: "text" },
        signature: { label: "Signature", type: "text" }
      },
      async authorize(credentials) {
        const parsed = walletSignInSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { address, nonce, message, signature } = parsed.data;
        const record = await prisma.walletNonce.findUnique({
          where: { nonce }
        });

        if (!record || record.address !== address || record.message !== message) {
          return null;
        }

        if (record.usedAt || record.expiresAt.getTime() < Date.now()) {
          return null;
        }

        const valid = await verifyMessage({
          address: address as `0x${string}`,
          message,
          signature: signature as `0x${string}`
        });

        if (!valid) {
          return null;
        }

        const user = await prisma.user.upsert({
          where: { walletAddress: address },
          update: {},
          create: {
            walletAddress: address,
            name: `Wallet ${shortAddress(address)}`,
            role: UserRole.USER
          }
        });

        await prisma.walletNonce.update({
          where: { nonce },
          data: {
            usedAt: new Date(),
            userId: user.id
          }
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          walletAddress: user.walletAddress
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.walletAddress = user.walletAddress;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as UserRole | undefined) ?? UserRole.USER;
        session.user.walletAddress = (token.walletAddress as string | null | undefined) ?? null;
      }

      return session;
    }
  }
};

export function getCurrentUser() {
  return getServerSession(authOptions).then((session) => session?.user ?? null);
}
