import { useEffect, useState } from "react";
import { PUBLIC_R2_BASE_URL, SafeProductImage, type ProductItem } from "./safe-product-image";
import { variantImages, type MediaRef } from "../lib/media";

type Img = MediaRef & { id: string; variantId?: string | null; isPrimary?: boolean; sortOrder?: number };

export function ProductGallery({
  name,
  color,
  variantId,
  images,
  sku,
  slug = "",
}: {
  name: string;
  color: string;
  variantId: string;
  images: Img[];
  sku?: string;
  slug?: string;
}) {
  const found = variantImages(images, variantId);
  const shots: Img[] = found.length ? found : [{ id: variantId }];
  const [active, setActive] = useState(0);
  const current = shots[active] ?? shots[0];

  useEffect(() => setActive(0), [variantId]);

  const toItem = (shot: Img): ProductItem => ({
    id: variantId,
    slug,
    title: name,
    sku,
    variantColor: color,
    imageUrl: shot.url,
    imageKey: shot.storageKey,
    alt: shot.alt,
  });

  return (
    <div>
      <div className="product-img-box">
        <SafeProductImage product={toItem(current)} r2BaseUrl={PUBLIC_R2_BASE_URL} loading="eager" />
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        {shots.map((shot, i) => (
          <button
            key={shot.id}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`${name} ${color} view ${i + 1}`}
            aria-pressed={i === active}
            style={{
              width: 72,
              height: 72,
              padding: 0,
              overflow: "hidden",
              borderRadius: 10,
              cursor: "pointer",
              border: i === active ? "2px solid #818cf8" : "1px solid var(--border)",
            }}
          >
            <SafeProductImage product={toItem(shot)} r2BaseUrl={PUBLIC_R2_BASE_URL} />
          </button>
        ))}
      </div>
    </div>
  );
}