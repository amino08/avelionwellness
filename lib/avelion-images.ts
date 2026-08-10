import type { AvelionProduct, ProductFormat } from "./avelion-products";

/** Root directory for new Avelion photography assets. */
export const AVELION_IMAGE_ROOT = "/images/avelion";

export const AVELION_HERO_PATHS = {
  homepage: `${AVELION_IMAGE_ROOT}/hero/homepage-hero.webp`,
  store: `${AVELION_IMAGE_ROOT}/hero/store-hero.webp`,
  storeFallback: "/images/avelion-hero.png",
} as const;

export const AVELION_LIFESTYLE_PATHS = {
  longevity: `${AVELION_IMAGE_ROOT}/lifestyle/longevity.webp`,
  wellness: `${AVELION_IMAGE_ROOT}/lifestyle/wellness.webp`,
  care: `${AVELION_IMAGE_ROOT}/lifestyle/care.webp`,
  research: `${AVELION_IMAGE_ROOT}/lifestyle/research.webp`,
} as const;

export type AvelionLifestyleKey = keyof typeof AVELION_LIFESTYLE_PATHS;

/** Legacy generic product placeholders (always kept as final fallback). */
export const LEGACY_PRODUCT_IMAGE_PATHS = {
  vial: "/images/products/avelion-peptide-vial.png",
  oral: "/images/products/avelion-oral-bottle.png",
  supply: "/images/products/avelion-peptide-vial.png",
} as const;

export function getProductFormatFolder(format: ProductFormat): string {
  switch (format) {
    case "oral":
      return "oral";
    case "supply":
      return "supplies";
    default:
      return "vials";
  }
}

/** Convention-based per-product path using the product ID. */
export function getProductImagePathById(
  id: string,
  format: ProductFormat,
): string {
  return `${AVELION_IMAGE_ROOT}/products/${getProductFormatFolder(format)}/${id}.webp`;
}

export function getLegacyProductImagePath(format: ProductFormat): string {
  return LEGACY_PRODUCT_IMAGE_PATHS[format];
}

/**
 * Ordered fallback chain for a product image:
 * 1. Explicit product.image (if set)
 * 2. ID-based convention path under /images/avelion/products/
 * 3. Legacy format-specific generic PNG
 */
export function getProductImageSources(
  product: Pick<AvelionProduct, "id" | "format" | "image">,
): string[] {
  const legacy = getLegacyProductImagePath(product.format);
  const convention = getProductImagePathById(product.id, product.format);

  if (product.image) {
    return [product.image, convention, legacy];
  }

  return [convention, legacy];
}
