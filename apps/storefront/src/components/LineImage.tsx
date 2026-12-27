import { ProductImage } from "./ProductImage";
import type { MediaRef } from "../lib/media";

export function LineImage({
  image,
  name,
  color,
}: {
  image?: MediaRef | null;
  name: string;
  color?: string | null;
}) {
  return (
    <div className="item-thumb">
      <ProductImage image={image} name={name} color={color} width={96} height={96} />
    </div>
  );
}