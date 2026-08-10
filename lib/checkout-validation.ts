import type { CartItemMode } from "./cart";
import { parsePrice, canAddToInquiry, canPurchaseProduct } from "./cart";
import { getProductById } from "./avelion-products";
import type { AvelionProduct } from "./avelion-products";

export const MAX_LINE_QUANTITY = 10;
export const MIN_LINE_QUANTITY = 1;

export interface RawCheckoutItem {
  productId: string;
  quantity: number;
  mode: CartItemMode;
}

export interface ValidatedCheckoutLine {
  productId: string;
  name: string;
  strength: string;
  unitAmountCents: number;
  quantity: number;
  mode: CartItemMode;
  lineTotalCents: number;
}

export interface CheckoutValidationError {
  code: string;
  message: string;
  productId?: string;
}

export interface ValidatedCheckoutResult {
  purchaseLines: ValidatedCheckoutLine[];
  inquiryLines: ValidatedCheckoutLine[];
  purchaseSubtotalCents: number;
  errors: CheckoutValidationError[];
}

function isValidQuantity(quantity: unknown): quantity is number {
  return (
    typeof quantity === "number" &&
    Number.isInteger(quantity) &&
    quantity >= MIN_LINE_QUANTITY &&
    quantity <= MAX_LINE_QUANTITY
  );
}

function isValidMode(mode: unknown): mode is CartItemMode {
  return mode === "purchase" || mode === "inquiry";
}

export function normalizeCheckoutItems(
  items: RawCheckoutItem[],
): RawCheckoutItem[] {
  const merged = new Map<string, RawCheckoutItem>();

  for (const item of items) {
    if (!item?.productId || !isValidMode(item.mode)) continue;
    const key = `${item.productId}:${item.mode}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity += Number(item.quantity) || 0;
    } else {
      merged.set(key, {
        productId: String(item.productId),
        quantity: Number(item.quantity) || 0,
        mode: item.mode,
      });
    }
  }

  return Array.from(merged.values());
}

function validateSingleItem(
  item: RawCheckoutItem,
): { line?: ValidatedCheckoutLine; error?: CheckoutValidationError } {
  const productId = item.productId?.trim();

  if (!productId) {
    return {
      error: {
        code: "MISSING_PRODUCT_ID",
        message: "Each cart item must include a product ID.",
      },
    };
  }

  if (!isValidMode(item.mode)) {
    return {
      error: {
        code: "INVALID_MODE",
        message: "Invalid cart item mode.",
        productId,
      },
    };
  }

  if (!isValidQuantity(item.quantity)) {
    return {
      error: {
        code: "INVALID_QUANTITY",
        message: `Quantity must be between ${MIN_LINE_QUANTITY} and ${MAX_LINE_QUANTITY}.`,
        productId,
      },
    };
  }

  const product = getProductById(productId);

  if (!product) {
    return {
      error: {
        code: "UNKNOWN_PRODUCT",
        message: "Unknown product ID.",
        productId,
      },
    };
  }

  if (product.status === "restricted") {
    return {
      error: {
        code: "RESTRICTED_PRODUCT",
        message: "This product cannot be ordered through the storefront.",
        productId,
      },
    };
  }

  if (item.mode === "purchase" && !canPurchaseProduct(product)) {
    return {
      error: {
        code: "NOT_AVAILABLE_FOR_PURCHASE",
        message: "This product is not available for direct purchase.",
        productId,
      },
    };
  }

  if (item.mode === "inquiry" && !canAddToInquiry(product)) {
    return {
      error: {
        code: "INQUIRY_NOT_ALLOWED",
        message: "This product cannot be added as an inquiry.",
        productId,
      },
    };
  }

  const unitAmountCents = Math.round(parsePrice(product.price) * 100);

  if (unitAmountCents <= 0) {
    return {
      error: {
        code: "INVALID_CATALOG_PRICE",
        message: "Catalog price is invalid for this product.",
        productId,
      },
    };
  }

  const line: ValidatedCheckoutLine = {
    productId: product.id,
    name: product.name,
    strength: product.strength,
    unitAmountCents,
    quantity: item.quantity,
    mode: item.mode,
    lineTotalCents: unitAmountCents * item.quantity,
  };

  return { line };
}

export function validateCheckoutItems(
  items: RawCheckoutItem[],
): ValidatedCheckoutResult {
  const normalized = normalizeCheckoutItems(items);
  const errors: CheckoutValidationError[] = [];
  const purchaseLines: ValidatedCheckoutLine[] = [];
  const inquiryLines: ValidatedCheckoutLine[] = [];

  if (normalized.length === 0) {
    errors.push({
      code: "EMPTY_CART",
      message: "Cart is empty.",
    });
    return {
      purchaseLines,
      inquiryLines,
      purchaseSubtotalCents: 0,
      errors,
    };
  }

  for (const item of normalized) {
    const result = validateSingleItem(item);
    if (result.error) {
      errors.push(result.error);
      continue;
    }
    if (!result.line) continue;

    if (result.line.mode === "purchase") {
      purchaseLines.push(result.line);
    } else {
      inquiryLines.push(result.line);
    }
  }

  const purchaseSubtotalCents = purchaseLines.reduce(
    (sum, line) => sum + line.lineTotalCents,
    0,
  );

  return {
    purchaseLines,
    inquiryLines,
    purchaseSubtotalCents,
    errors,
  };
}

/** Server-side catalog lookup for display — never use client-sent names/prices. */
export function getCatalogProduct(productId: string): AvelionProduct | undefined {
  return getProductById(productId);
}
