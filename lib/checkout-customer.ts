export interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CheckoutCustomer {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  shippingAddress: ShippingAddress;
}

export interface CustomerValidationError {
  field: string;
  message: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function trimString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function optionalTrim(value: unknown): string | undefined {
  const trimmed = trimString(value);
  return trimmed.length > 0 ? trimmed : undefined;
}

export function validateCheckoutCustomer(
  input: unknown,
  options: { requireShipping?: boolean } = {},
): { customer?: CheckoutCustomer; errors: CustomerValidationError[] } {
  const requireShipping = options.requireShipping ?? true;
  const errors: CustomerValidationError[] = [];

  if (!input || typeof input !== "object") {
    return {
      errors: [{ field: "customer", message: "Customer information is required." }],
    };
  }

  const raw = input as Record<string, unknown>;
  const firstName = trimString(raw.firstName);
  const lastName = trimString(raw.lastName);
  const email = trimString(raw.email).toLowerCase();
  const phone = optionalTrim(raw.phone);

  if (!firstName) {
    errors.push({ field: "firstName", message: "First name is required." });
  }

  if (!lastName) {
    errors.push({ field: "lastName", message: "Last name is required." });
  }

  if (!email) {
    errors.push({ field: "email", message: "Email is required." });
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.push({ field: "email", message: "Enter a valid email address." });
  }

  if (phone && phone.length > 32) {
    errors.push({ field: "phone", message: "Phone number is too long." });
  }

  let shippingAddress: ShippingAddress | undefined;

  if (requireShipping) {
    const addressRaw =
      raw.shippingAddress && typeof raw.shippingAddress === "object"
        ? (raw.shippingAddress as Record<string, unknown>)
        : {};

    const line1 = trimString(addressRaw.line1);
    const line2 = optionalTrim(addressRaw.line2);
    const city = trimString(addressRaw.city);
    const state = trimString(addressRaw.state);
    const postalCode = trimString(addressRaw.postalCode);
    const country = trimString(addressRaw.country).toUpperCase() || "US";

    if (!line1) {
      errors.push({ field: "shippingAddress.line1", message: "Street address is required." });
    }
    if (!city) {
      errors.push({ field: "shippingAddress.city", message: "City is required." });
    }
    if (!state) {
      errors.push({ field: "shippingAddress.state", message: "State is required." });
    }
    if (!postalCode) {
      errors.push({
        field: "shippingAddress.postalCode",
        message: "Postal code is required.",
      });
    }
    if (country !== "US") {
      errors.push({
        field: "shippingAddress.country",
        message: "Only US shipping addresses are supported at this time.",
      });
    }

    if (
      line1 &&
      city &&
      state &&
      postalCode &&
      country === "US"
    ) {
      shippingAddress = {
        line1,
        line2,
        city,
        state,
        postalCode,
        country,
      };
    }
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    customer: {
      firstName,
      lastName,
      email,
      phone,
      shippingAddress: shippingAddress ?? {
        line1: "",
        city: "",
        state: "",
        postalCode: "",
        country: "US",
      },
    },
    errors: [],
  };
}
