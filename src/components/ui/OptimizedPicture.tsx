import React from "react";
import { safeImagePath } from "@/lib/utils";

interface OptimizedPictureProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string;
  alt: string;
  priority?: boolean;
}

/**
 * Serves AVIF -> WebP -> JPEG fallback using <picture> for static-export builds.
 * Pairs with `scripts/optimize-images.mjs` which generates .avif/.webp next to local /images/*.jpg.
 */
export function OptimizedPicture({
  src,
  alt,
  priority = false,
  className,
  width,
  height,
  loading,
  decoding,
  ...imgProps
}: OptimizedPictureProps) {
  const safeSrc = safeImagePath(src);
  const isLocalOptimizable =
    safeSrc.startsWith("/images/") && /\.(jpe?g|png)$/i.test(safeSrc);

  const basePath = isLocalOptimizable ? safeSrc.replace(/\.(jpe?g|png)$/i, "") : "";

  return (
    <picture>
      {isLocalOptimizable ? (
        <>
          <source type="image/avif" srcSet={`${basePath}.avif`} />
          <source type="image/webp" srcSet={`${basePath}.webp`} />
        </>
      ) : null}
      <img
        src={safeSrc}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : loading ?? "lazy"}
        decoding={priority ? "sync" : decoding ?? "async"}
        fetchPriority={priority ? "high" : undefined}
        className={className}
        {...imgProps}
      />
    </picture>
  );
}
