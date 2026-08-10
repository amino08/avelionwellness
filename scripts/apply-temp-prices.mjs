/**
 * Temporary premium-market price updates (HIGH/MEDIUM confidence only).
 * Run: node scripts/apply-temp-prices.mjs
 */
import fs from "fs";
import path from "path";

const file = path.join(import.meta.dirname, "..", "lib", "avelion-products.ts");
let content = fs.readFileSync(file, "utf8");

/** product id -> new price string */
const UPDATES = {
  "bpc-157-5mg": "$69",
  "semaglutide-10mg": "$129",
  "nad-plus-1000mg-in-stock": "$169",
  "nad-plus-1000mg": "$169",
  "retatrutide-10mg": "$139",
  "ipamorelin-5mg": "$59",
  "ipamorelin-10mg": "$69",
  "tb-500-bpc-157-20mg": "$149",
  "tb-500-10mg": "$99",
  "tb-500-5mg": "$69",
  "tirzepatide-10mg": "$109",
  "bpc-157-10mg": "$99",
  "semax-10mg": "$79",
  "selank-10mg": "$79",
  "epithalon-10mg": "$99",
  "mots-c-40mg": "$169",
  "sermorelin-5mg": "$79",
  "sermorelin-10mg": "$99",
  "ghrp-2-5mg": "$59",
  "ghrp-6-5mg": "$59",
  "hexarelin-5mg": "$69",
  "kpv-10mg": "$89",
  "melanotan-2-10mg": "$69",
  "gonadorelin-2mg": "$79",
  "follistatin-1mg": "$129",
  "cjc-no-dac-10mg": "$99",
  "peg-mgf-5mg": "$79",
  "igf-1-1mg": "$109",
  "aod-5mg": "$69",
  "aod-10mg": "$89",
};

for (const [id, newPrice] of Object.entries(UPDATES)) {
  const linePattern = new RegExp(
    `(\\{ id: "${id}", [^}]+price: )"\\$[^"]+"`,
  );
  if (!linePattern.test(content)) {
    console.error(`No match for ${id}`);
    continue;
  }
  content = content.replace(linePattern, `$1"${newPrice}"`);
  console.log(`Updated ${id} -> ${newPrice}`);
}

fs.writeFileSync(file, content);
