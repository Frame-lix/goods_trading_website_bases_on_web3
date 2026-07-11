import type { Metadata } from "next";
import { getMessages, getTranslations } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { ReactNode } from "react";
import { AppProviders } from "@/components/providers/app-providers";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteHeader } from "@/components/layout/site-header";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { isLocale, locales, type Locale } from "@/i18n/routing";
import "../globals.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = isLocale(params.locale) ? params.locale : "zh";
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("title"),
    description: t("description")
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) {
    notFound();
  }

  const locale = params.locale as Locale;
  const messages = await getMessages({ locale });
  const session = await getServerSession(authOptions);
  const t = await getTranslations({ locale, namespace: "nav" });
  const labels = {
    home: t("home"),
    products: t("products"),
    sell: t("sell"),
    favorites: t("favorites"),
    orders: t("orders"),
    messages: t("messages"),
    admin: t("admin"),
    login: t("login"),
    register: t("register"),
    profile: t("profile"),
    logout: t("logout"),
    settings: t("settings"),
    search: t("search")
  };

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders session={session}>
            <div className="min-h-screen pb-20 md:pb-0">
              <SiteHeader locale={locale} user={session?.user ?? null} labels={labels} />
              <main>{children}</main>
              <MobileNav locale={locale} labels={labels} />
            </div>
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
