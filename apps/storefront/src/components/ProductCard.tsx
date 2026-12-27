import { PUBLIC_R2_BASE_URL, SafeProductImage, type ProductItem } from "./safe-product-image";
import { variantImages, type MediaRef } from "../lib/media";

export type CardProduct = {
  slug: string;
  title: string;
  priceLabel: string;
  images: (MediaRef & { variantId?: string | null; isPrimary?: boolean; sortOrder?: number })[];
  defaultVariant: { id: string; color: string; sku: string };
};

export function ProductCard({ product }: { product: CardProduct }) {
  const image = variantImages(product.images, product.defaultVariant.id)[0];
  const item: ProductItem = {
    id: product.defaultVariant.id,
    slug: product.slug,
    title: product.title,
    sku: product.defaultVariant.sku,
    variantColor: product.defaultVariant.color,
    imageUrl: image?.url,
    imageKey: image?.storageKey,
    alt: image?.alt,
  };

  return (
    <a href={`/p/${product.slug}?sku=${product.defaultVariant.sku}`} className="product-card">
      <div className="product-img-box">
        <SafeProductImage product={item} r2BaseUrl={PUBLIC_R2_BASE_URL} />
      </div>
      <div className="product-title">{product.title}</div>
      <div className="product-footer">
        <span className="price-value">{product.priceLabel}</span>
        <span className="item-spec">{product.defaultVariant.color} · {product.defaultVariant.sku}</span>
      </div>
    </a>
  );
}