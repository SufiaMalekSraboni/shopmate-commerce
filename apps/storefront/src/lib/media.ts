export type MediaRef = {
  url?: string | null;
  storageKey?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
};

const CDN_BASE = (
  import.meta.env.PUBLIC_R2_PUBLIC_BASE_URL ||
  import.meta.env.R2_PUBLIC_BASE_URL ||
  ""
).replace(/\/+$/, "");

export function resolveMediaUrl(image?: MediaRef | null): string | null {
  if (!image) return null;
  const raw = image.url?.trim();
  if (raw && (/^https?:\/\//i.test(raw) || raw.startsWith("/"))) return raw;
  const key = (image.storageKey || raw || "").replace(/^\/+/, "");
  if (!key) return null;
  if (CDN_BASE) return `${CDN_BASE}/${key}`;
  return key.startsWith("products/") ? `/${key}` : `/products/${key}`;
}

export function productImageAlt(name: string, color?: string | null): string {
  const c = color?.trim();
  return c ? `${name}, ${c}` : name;
}

export function variantImages<T extends { variantId?: string | null; isPrimary?: boolean; sortOrder?: number }>(
  images: T[],
  variantId?: string | null,
): T[] {
  const specific = variantId ? images.filter((i) => i.variantId === variantId) : [];
  const pool = specific.length ? specific : images.filter((i) => !i.variantId);
  return [...pool].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export const MEDIA_FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" role="img" aria-label="Image unavailable"><rect width="80" height="80" rx="12" fill="#111a33"/><path d="M18 52l12-14 8 9 6-7 18 12v6H18z" fill="none" stroke="#818cf8" stroke-width="2"/><circle cx="30" cy="28" r="4" fill="none" stroke="#818cf8" stroke-width="2"/></svg>`,
  );