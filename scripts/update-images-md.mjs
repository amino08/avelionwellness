/**
 * Updates IMAGES.md checklist marks for installed product images.
 */
import fs from "fs";
import path from "path";

const INSTALLED = new Set([
  "semax-10mg",
  "selank-10mg",
  "bpc-157-5mg",
  "epithalon-10mg",
  "peg-mgf-5mg",
  "ipamorelin-10mg",
  "aod-10mg",
  "tb-500-bpc-157-20mg",
  "aod-5mg",
  "bpc-157-10mg",
  "igf-1-1mg",
  "ipamorelin-5mg",
  "tb-500-10mg",
  "kpv-10mg",
  "hexarelin-5mg",
  "mots-c-40mg",
  "cjc-no-dac-10mg",
  "follistatin-1mg",
  "sermorelin-5mg",
  "gonadorelin-2mg",
  "melanotan-2-10mg",
  "ghrp-2-5mg",
  "sermorelin-10mg",
  "ghrp-6-5mg",
]);

const imagesMd = path.join(import.meta.dirname, "..", "IMAGES.md");
let content = fs.readFileSync(imagesMd, "utf8");

for (const id of INSTALLED) {
  const linePattern = new RegExp(
    `- \\[ \\] ([^\n]+)\n  ID: ${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
  );
  if (linePattern.test(content)) {
    content = content.replace(linePattern, `- [x] $1\n  ID: ${id}`);
    console.log(`Marked ${id}`);
  }
}

// Add import summary section if not present
const summary = `
---

## Import status (August 10, 2026)

### MATCHED + INSTALLED (${INSTALLED.size} products)

Images imported from Avelionwellness.zip into public/images/avelion/products/vials/{product-id}.webp.

### MISSING IMAGE

All public catalog products without an installed WebP in the checklist below remain on generic fallback art.

### AMBIGUOUS / NEEDS REVIEW

| Original file | Label on vial | Notes |
|---|---|---|
| B71FDDB7-8AD9-4A8C-A1FA-0D3AEF27078F.PNG | CJC + IPAMORELIN 5mg+5mg | Catalog has cjc-ipamorelin-5-10mg (5mg/10mg) — strength mismatch |
| DB07D3B8-6215-432A-9E4E-E2FB3183E25B.PNG | BPC-157 5mg + TB-500 5mg | No matching catalog SKU (combo is 20mg total elsewhere) |

### EXTRA IMAGE / NO CATALOG MATCH

| Original file | Label | Recommendation |
|---|---|---|
| 069CF0B1-68B9-429B-A973-48D90B50661B.PNG | HMG 75IU | Add catalog SKU or archive |
| C5FDA205-B1DF-47EB-A94D-8B7E2F054BEE.PNG | HCG 5000IU | Restricted/prescription pathway — do not add without compliance review |
| 15690A36-4B8D-4103-B808-68758F96FBC6.PNG | Epithalon 40mg | Duplicate of FF56C74B; no 40mg SKU in catalog |
| FF56C74B-95CA-4724-B007-728A54912AC1.PNG | Epithalon 40mg | Add epithalon-40mg SKU or use for marketing only |

### HERO / LIFESTYLE REVIEW

All ZIP assets are single-vial product shots on the same luxury backdrop (not isolated PNG cutouts). None were auto-assigned as homepage/store hero. Consider 099F589A-3624-49B5-A198-AB3CFDFC86F9.PNG (Epithalon 10mg) or any wide composition for store-hero.webp after cropping.

`;

if (!content.includes("## Import status")) {
  content += summary;
}

fs.writeFileSync(imagesMd, content);
console.log("IMAGES.md updated");
