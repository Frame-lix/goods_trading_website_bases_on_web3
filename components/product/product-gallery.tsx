"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({
  images,
  title
}: {
  images: Array<{ id: string; url: string; alt?: string | null }>;
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] || images[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted">
        {activeImage ? (
          <Image src={activeImage.url} alt={activeImage.alt || title} fill priority className="object-cover" sizes="(min-width: 1024px) 55vw, 100vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">ChainMarket</div>
        )}
      </div>
      {images.length > 1 ? (
        <div className="grid grid-cols-5 gap-2">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="relative aspect-square overflow-hidden rounded-md border bg-muted data-[active=true]:ring-2 data-[active=true]:ring-primary"
              data-active={activeIndex === index}
              aria-label={`${title} ${index + 1}`}
            >
              <Image src={image.url} alt={image.alt || title} fill className="object-cover" sizes="80px" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
