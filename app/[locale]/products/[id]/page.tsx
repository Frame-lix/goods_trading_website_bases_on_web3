import { ReportReason, UserRole } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Eye, Heart, MapPin, Pencil, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { StartConversationButton } from "@/components/chat/start-conversation-button";
import { ReportDialog } from "@/components/feedback/report-dialog";
import { CreateOrderButton } from "@/components/order/create-order-button";
import { FavoriteButton } from "@/components/product/favorite-button";
import { ProductGallery } from "@/components/product/product-gallery";
import { SafetyDialog } from "@/components/product/safety-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { getProductDetail } from "@/lib/products";
import { formatPrice, getInitials, shortAddress } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: { locale: Locale; id: string } }) {
  const locale = params.locale;
  const t = await getTranslations({ locale });
  const user = await getCurrentUser();
  const product = await getProductDetail({
    id: params.id,
    locale,
    userId: user?.id,
    incrementView: true
  });

  if (!product) {
    notFound();
  }

  const isOwner = user?.id === product.seller.id;
  const canEdit = isOwner || user?.role === UserRole.ADMIN;
  const cannotBuyReason = isOwner ? t("orders.ownProduct") : t("orders.createUnavailable");

  return (
    <div className="container py-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <ProductGallery images={product.images} title={product.title} />
          <Card>
            <CardHeader>
              <CardTitle>{t("product.description")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line leading-7 text-slate-700">{product.description}</p>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="shadow-soft">
            <CardContent className="space-y-5 p-5">
              <div className="flex flex-wrap gap-2">
                <Badge variant="warm">{product.category.name}</Badge>
                <Badge variant="success">{t(`product.status_${product.status}`)}</Badge>
                <Badge variant="outline">{t(`product.condition_${product.condition}`)}</Badge>
              </div>
              <div>
                <h1 className="text-2xl font-bold leading-tight">{product.title}</h1>
                <p className="mt-3 text-3xl font-black text-slate-950">{formatPrice(product.price, product.currency)}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {product.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4" />
                  {product.viewCount} {t("product.views")}
                </span>
                <span className="flex items-center gap-1.5">
                  <Heart className="h-4 w-4" />
                  {product.favoriteCount} {t("product.favorites")}
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" />
                  {new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", { dateStyle: "medium" }).format(new Date(product.createdAt))}
                </span>
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <CreateOrderButton
                  productId={product.id}
                  locale={locale}
                  isAuthenticated={Boolean(user)}
                  disabled={product.status !== "ON_SALE" || isOwner}
                  disabledReason={cannotBuyReason}
                  label={t("product.buy")}
                />
                <FavoriteButton productId={product.id} initialFavorited={product.isFavorited} initialCount={product.favoriteCount} />
              </div>
              <StartConversationButton locale={locale} productId={product.id} disabled={isOwner} label={t("product.chat")} />
              {canEdit ? (
                <Button asChild variant="outline" className="w-full gap-2">
                  <Link href={`/${locale}/products/${product.id}/edit`}>
                    <Pencil className="h-4 w-4" />
                    {t("product.edit")}
                  </Link>
                </Button>
              ) : null}
              <ReportDialog
                locale={locale}
                productId={product.id}
                reportedUserId={product.seller.id}
                labels={{
                  title: t("reports.title"),
                  reason: t("reports.reason"),
                  details: t("reports.details"),
                  submit: t("reports.submit"),
                  success: t("reports.success"),
                  reasons: Object.fromEntries(Object.values(ReportReason).map((reason) => [reason, t(`reports.reason_${reason}`)])) as Record<ReportReason, string>
                }}
              />
              <SafetyDialog title={t("product.safetyTitle")} body={t("product.safetyBody")} trigger={t("product.safety")} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("product.seller")}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 font-bold text-white">
                {getInitials(product.seller.name)}
              </div>
              <div className="min-w-0">
                <Link href={`/${locale}/profile/${product.seller.id}`} className="font-semibold hover:text-primary">
                  {product.seller.name || "Seller"}
                </Link>
                <p className="truncate text-sm text-muted-foreground">
                  {product.seller.walletAddress ? shortAddress(product.seller.walletAddress) : product.seller.location || "ChainMarket"}
                </p>
              </div>
              <ShieldCheck className="ml-auto h-5 w-5 text-emerald-500" />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
