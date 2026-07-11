"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { shortAddress } from "@/lib/utils";

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export function WalletLoginButton({ locale }: { locale: Locale }) {
  const t = useTranslations();
  const router = useRouter();
  const [address, setAddress] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleWalletLogin() {
    try {
      setIsSubmitting(true);
      const ethereum = window.ethereum;

      if (!ethereum) {
        toast.error(t("auth.walletDisabled"));
        return;
      }

      const accounts = (await ethereum.request({ method: "eth_requestAccounts" })) as string[];
      const walletAddress = accounts[0];

      if (!walletAddress) {
        toast.error(t("auth.walletDisabled"));
        return;
      }

      setAddress(walletAddress);

      const nonceResponse = await fetch("/api/auth/wallet/nonce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: walletAddress })
      });

      if (!nonceResponse.ok) {
        toast.error(locale === "zh" ? "无法生成钱包 nonce" : "Unable to create wallet nonce");
        return;
      }

      const payload = (await nonceResponse.json()) as { nonce: string; message: string };
      const signature = (await ethereum.request({
        method: "personal_sign",
        params: [payload.message, walletAddress]
      })) as string;

      const result = await signIn("wallet", {
        redirect: false,
        address: walletAddress,
        nonce: payload.nonce,
        message: payload.message,
        signature
      });

      if (result?.error) {
        toast.error(locale === "zh" ? "钱包签名验证失败" : "Wallet signature verification failed");
        return;
      }

      toast.success(t("common.success"));
      router.push(`/${locale}`);
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(locale === "zh" ? "钱包登录已取消或失败" : "Wallet login was cancelled or failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="border-slate-900/10 bg-slate-950 text-white shadow-soft">
      <CardHeader>
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-md bg-white/10">
          <WalletCards className="h-5 w-5 text-amber-300" />
        </div>
        <CardTitle>{t("auth.walletTitle")}</CardTitle>
        <CardDescription className="text-slate-300">{t("auth.walletHint")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
          {address ? shortAddress(address) : t("auth.walletDisabled")}
        </div>
        <Button type="button" className="w-full bg-amber-400 text-slate-950 hover:bg-amber-300" onClick={handleWalletLogin} disabled={isSubmitting}>
          {address ? t("auth.signWallet") : t("auth.connectWallet")}
        </Button>
      </CardContent>
    </Card>
  );
}
