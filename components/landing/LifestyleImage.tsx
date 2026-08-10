"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  AVELION_LIFESTYLE_PATHS,
  type AvelionLifestyleKey,
} from "@/lib/avelion-images";

interface LifestyleImageProps {
  /** Key into AVELION_LIFESTYLE_PATHS, or a custom public path. */
  src?: string;
  keyName?: AvelionLifestyleKey;
  alt: string;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
}

interface LifestyleImageInnerProps {
  src: string;
  alt: string;
  className: string;
  aspectClassName: string;
  priority: boolean;
}

/**
 * Optional lifestyle photography for landing sections.
 * Renders nothing until the asset is confirmed loadable — no broken image UI.
 */
export function LifestyleImage({
  src,
  keyName,
  alt,
  className = "",
  aspectClassName = "aspect-[4/3]",
  priority = false,
}: LifestyleImageProps) {
  const imageSrc = src ?? (keyName ? AVELION_LIFESTYLE_PATHS[keyName] : undefined);

  if (!imageSrc) {
    return null;
  }

  return (
    <LifestyleImageInner
      key={imageSrc}
      src={imageSrc}
      alt={alt}
      className={className}
      aspectClassName={aspectClassName}
      priority={priority}
    />
  );
}

function LifestyleImageInner({
  src,
  alt,
  className,
  aspectClassName,
  priority,
}: LifestyleImageInnerProps) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const probe = new window.Image();
    probe.onload = () => {
      if (!cancelled) setAvailable(true);
    };
    probe.onerror = () => {
      if (!cancelled) setAvailable(false);
    };
    probe.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!available) {
    return null;
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-white ${aspectClassName} ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-contain object-center p-4 sm:p-6"
        priority={priority}
      />
    </div>
  );
}
