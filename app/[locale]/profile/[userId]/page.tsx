import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ProductGrid } from "@/components/product/product-grid";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getProducts } from "@/lib/products";
import { productQuerySchema } from "@/lib/validations";
import { getInitials, shortAddress } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }: { params: { locale: Locale; userId: string } }) {
  const locale = params.locale;
  const t = await getTranslations({ locale });
  const viewer = await getCurrentUser();
  const user = await prisma.user.findUnique({
    where: { id: params.userId },
    select: {
      id: true,
      name: true,
      email: true,
      walletAddress: true,
      bio: true,
      location: true,
      createdAt: true,
      role: true
    }
  });

  if (!user) {
    notFound();
  }

  const result = await getProducts({
    locale,
    userId: viewer?.id,
    filters: productQuerySchema.parse({ take: 48 })
  });
  const products = result.products.filter((product) => product.seller.id === user.id);

  return (
    <div className="container py-8">
      <Card className="mb-8 overflow-hidden shadow-soft">
        <div className="h-28 bg-[linear-gradient(135deg,#fde68a_0%,#bfdbfe_55%,#ddd6fe_100%)]" />
        <CardContent className="-mt-10 flex flex-col gap-4 p-5 sm:flex-row sm:items-end">
          <div className="flex h-20 w-20 items-center justify-center rounded-lg border-4 border-white bg-slate-950 text-2xl font-black text-white shadow-sm">
            {getInitials(user.name || user.email)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{user.name || user.email || shortAddress(user.walletAddress)}</h1>
              <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>{user.role}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {user.bio || (locale === "zh" ? "这个用户还没有填写简介。" : "This user has not added a bio yet.")}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {t("profile.joined")}:{" "}
              {new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", { dateStyle: "medium" }).format(user.createdAt)}
              {user.location ? ` · ${user.location}` : ""}
              {user.walletAddress ? ` · ${shortAddress(user.walletAddress)}` : ""}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mb-5">
        <h2 className="text-2xl font-bold">{t("profile.products")}</h2>
      </div>
      {products.length > 0 ? (
        <ProductGrid products={products} locale={locale} />
      ) : (
        <div className="rounded-lg border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">{t("profile.empty")}</div>
      )}
    </div>
  );
}
