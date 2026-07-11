import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/product/favorite-button";
import type { ProductCardData } from "@/lib/products";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export function ProductCard({
  product,
  locale,
  conditionLabel
}: {
  product: ProductCardData;
  locale: Locale;
  conditionLabel: string;
}) {
  const image = product.images[0];

  return (
    <article className="group overflow-hidden rounded-lg border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Link href={`/${locale}/products/${product.id}`} aria-label={product.title}>
          {image ? (
            <Image
              src={image.url}
              alt={image.alt || product.title}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">ChainMarket</div>
          )}
        </Link>
        <div className="absolute right-2 top-2">
          <FavoriteButton
            productId={product.id}
            initialFavorited={product.isFavorited}
            initialCount={product.favoriteCount}
            compact
          />
        </div>
      </div>
      <div className="space-y-3 p-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="warm">{product.category.name}</Badge>
          <span className="text-xs text-muted-foreground">{conditionLabel}</span>
        </div>
        <Link href={`/${locale}/products/${product.id}`} className="line-clamp-2 min-h-10 font-medium leading-5 hover:text-primary">
          {product.title}
        </Link>
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-lg font-bold text-slate-950">{formatPrice(product.price, product.currency)}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              {product.location}
            </p>
          </div>
          <Link
            href={`/${locale}/profile/${product.seller.id}`}
            className="max-w-20 truncate rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground hover:bg-secondary/80"
          >
            {product.seller.name || "Seller"}
          </Link>
        </div>
      </div>
    </article>
  );
}
