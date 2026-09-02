"use client";

import { useState } from "react";
import Image from "next/image";
import { ViewTransition } from "react";
import type { ProductImage } from "@/types/api";

export function ImageGallery({
  images,
  productName,
  productSlug,
}: {
  images: ProductImage[];
  productName: string;
  /** When set, the main image morphs from the matching ProductCard's cover photo. */
  productSlug?: string;
}) {
  const ordered = [...images].sort((a, b) => a.sort - b.sort);
  const cover = images.find((img) => img.is_cover) ?? ordered[0] ?? null;
  const [active, setActive] = useState<ProductImage | null>(cover);

  if (ordered.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-surface-muted text-muted-foreground">
        No image available
      </div>
    );
  }

  const mainImage = (
    <Image
      src={(active ?? ordered[0]).url}
      alt={(active ?? ordered[0]).alt ?? productName}
      fill
      sizes="(min-width: 1024px) 45vw, 100vw"
      priority
      className="object-cover"
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-surface-muted">
        {productSlug ? (
          <ViewTransition
            name={`product-photo-${productSlug}`}
            share="morph"
            default="none"
          >
            {mainImage}
          </ViewTransition>
        ) : (
          mainImage
        )}
      </div>
      {ordered.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {ordered.map((img) => (
            <button
              key={img.url + img.sort}
              type="button"
              onClick={() => setActive(img)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                (active ?? ordered[0]).url === img.url
                  ? "border-primary"
                  : "border-transparent"
              }`}
              aria-label={img.alt ?? productName}
            >
              <Image
                src={img.url}
                alt={img.alt ?? productName}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
