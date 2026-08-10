"use client";

import Image, { type ImageProps } from "next/image";
import { useCallback, useState } from "react";

type FallbackImageProps = Omit<ImageProps, "src" | "onError"> & {
  sources: readonly string[];
};

/**
 * Renders the first available image in `sources`, advancing on load errors.
 * The final source should always resolve (e.g. a legacy PNG in /public).
 */
export function FallbackImage({
  sources,
  alt,
  ...imageProps
}: FallbackImageProps) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const src = sources[sourceIndex] ?? sources[sources.length - 1];

  const handleError = useCallback(() => {
    setSourceIndex((current) =>
      current < sources.length - 1 ? current + 1 : current,
    );
  }, [sources.length]);

  return (
    <Image
      {...imageProps}
      alt={alt}
      src={src}
      onError={handleError}
    />
  );
}
