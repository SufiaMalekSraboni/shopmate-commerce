import { useEffect, useRef, useState } from "react";

export const PUBLIC_R2_BASE_URL: string =
  import.meta.env.PUBLIC_R2_PUBLIC_BASE_URL ?? "";

export type ProductItem = {
  id: string;
  slug: string;
  title: string;
  sku?: string;
  categorySlug?: string;
  variantColor?: string;
  imageUrl?: string | null;
  imageKey?: string | null;
  alt?: string | null;
};

function toUrl(value: string | null | undefined, r2BaseUrl?: string): string | null {
  const raw = value?.trim();
  if (!raw) return null;
  if (/^(https?:\/\/|data:image\/)/i.test(raw) || raw.startsWith("/")) return raw;
  const base = (r2BaseUrl || "").replace(/\/+$/, "");
  return base ? `${base}/${raw}` : `/${raw}`;
}

export function productImageCandidates(product: ProductItem, r2BaseUrl?: string): string[] {
  const local = product.sku ? `/products/${product.sku.toLowerCase()}.webp` : null;
  const urls = [
    toUrl(product.imageUrl, r2BaseUrl),
    toUrl(product.imageKey, r2BaseUrl),
    local,
  ].filter((url): url is string => Boolean(url));
  return [...new Set(urls)];
}

export function SafeProductImage({
  product,
  r2BaseUrl,
  className = "h-full w-full object-cover",
  loading = "lazy",
}: {
  product: ProductItem;
  r2BaseUrl?: string;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  const candidates = productImageCandidates(product, r2BaseUrl);
  const candidateKey = candidates.join("|");
  const [index, setIndex] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const src = candidates[index];

  useEffect(() => setIndex(0), [candidateKey]);

  // An SSR image can fail before React hydrates and attaches onError.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) setIndex((i) => i + 1);
  }, [src]);

  const alt =
    product.alt?.trim() ||
    (product.variantColor ? `${product.title} - ${product.variantColor}` : product.title);

  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center bg-slate-950 text-zinc-400"
        style={{ aspectRatio: "1 / 1" }}
      >
        <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#818cf8" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="m21 15-5-5L5 20" />
        </svg>
        <span className="mt-1 text-[11px]">{product.variantColor || "Image pending"}</span>
      </div>
    );
  }

  return (
    <img
      key={src}
      ref={imgRef}
      src={src}
      alt={alt}
      width={1200}
      height={1200}
      loading={loading}
      decoding="async"
      onError={() => setIndex((i) => i + 1)}
      className={className}
      style={{ width: "100%", height: "100%", aspectRatio: "1 / 1", objectFit: "cover" }}
    />
  );
}