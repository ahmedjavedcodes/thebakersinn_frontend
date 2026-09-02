"use client";

import Image from "next/image";
import type { ProductImage } from "@/types/api";
import { ImageUploader } from "@/components/admin/ImageUploader";

export function ProductImagesEditor({
  images,
  onChange,
}: {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
}) {
  function addImage(url: string) {
    onChange([
      ...images,
      { url, alt: null, is_cover: images.length === 0, sort: images.length },
    ]);
  }

  function removeImage(index: number) {
    const next = images
      .filter((_, i) => i !== index)
      .map((img, i) => ({ ...img, sort: i }));
    if (next.length > 0 && !next.some((img) => img.is_cover)) {
      next[0] = { ...next[0], is_cover: true };
    }
    onChange(next);
  }

  function setCover(index: number) {
    onChange(images.map((img, i) => ({ ...img, is_cover: i === index })));
  }

  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next.map((img, i) => ({ ...img, sort: i })));
  }

  function setAlt(index: number, alt: string) {
    onChange(
      images.map((img, i) => (i === index ? { ...img, alt: alt || null } : img)),
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img, index) => (
            <div
              key={img.url + index}
              className={`flex flex-col gap-2 rounded-xl border p-2 ${
                img.is_cover ? "border-primary" : "border-border"
              }`}
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-surface-muted">
                <Image
                  src={img.url}
                  alt={img.alt ?? ""}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
              <input
                type="text"
                placeholder="Alt text (optional)"
                value={img.alt ?? ""}
                onChange={(e) => setAlt(index, e.target.value)}
                className="rounded border border-border bg-background px-2 py-1 text-xs"
              />
              <div className="flex items-center justify-between gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => setCover(index)}
                  disabled={img.is_cover}
                  className="font-medium text-primary disabled:text-muted-foreground"
                >
                  {img.is_cover ? "Cover" : "Set cover"}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    className="disabled:opacity-30"
                    aria-label="Move earlier"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === images.length - 1}
                    className="disabled:opacity-30"
                    aria-label="Move later"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="text-danger"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <ImageUploader label="Add product image" onUploaded={addImage} />
    </div>
  );
}
