import { useState } from "react";
import { MEDIA_FALLBACK_SVG, productImageAlt, resolveMediaUrl, type MediaRef } from "../lib/media";

type Props = {
  image?: MediaRef | null;
  name: string;
  color?: string | null;
  loading?: "lazy" | "eager";
  className?: string;
  width?: number;
  height?: number;
};

export function ProductImage({
  image,
  name,
  color,
  loading = "lazy",
  className,
  width = 800,
  height = 800,
}: Props) {
  const src = resolveMediaUrl(image);
  const [failed, setFailed] = useState(!src);
  const alt = image?.alt?.trim() || productImageAlt(name, color);

  if (failed || !src) {
    return (
      <img
        src={MEDIA_FALLBACK_SVG}
        alt=""
        width={width}
        height={height}
        decoding="async"
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={image?.width ?? width}
      height={image?.height ?? height}
      loading={loading}
      decoding="async"
      className={className}
      style={{ aspectRatio: "1 / 1", objectFit: "cover", width: "100%", height: "100%" }}
      onError={() => setFailed(true)}
    />
  );
}