export const SITE = {
  name: "Avelion Wellness",
  brand: "Avelion Wellness",
  shortName: "AVELION",
  tagline: "Premium research peptides and research-use products.",
  parentBrand: "AgeWell",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.avelionwellness.com",
  email: "hello@avelionwellness.com",
} as const;

export const CARE = {
  name: "Avelion Care",
  url: "https://www.avelioncare.com",
} as const;
