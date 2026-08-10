# Avelion Wellness Image Guide

This document explains where to upload photography and product images for the Avelion Wellness site.

## Image fallback system

The site resolves images in this order:

1. **Explicit product path** — optional `image` field on a product in `lib/avelion-products.ts`
2. **Convention path** — `public/images/avelion/products/{folder}/{product-id}.webp`
3. **Legacy generic fallback** — existing PNG placeholders in `public/images/products/`

Hero and lifestyle images probe for the new asset first and fall back (or hide) if the file is not present. No broken image icons should appear.

Path helpers live in `lib/avelion-images.ts`.

---

## Directory structure

```text
public/images/avelion/
  hero/           — full-width hero photography
  lifestyle/      — section lifestyle shots
  products/
    vials/        — injectable / vial products
    oral/         — oral products
    supplies/     — research supplies (BAC water, acid water, etc.)
  collections/    — category / collection banners (future use)
  brand/          — logos, marks, brand assets (future use)
```

**Legacy fallbacks (keep in place):**

```text
public/images/avelion-hero.png
public/images/products/avelion-peptide-vial.png
public/images/products/avelion-oral-bottle.png
public/images/hero/
```

---

## Homepage

```text
public/images/avelion/hero/homepage-hero.webp
```

**Purpose:** Main Avelion homepage visual.

**Recommended orientation:** Landscape.

**Behavior:** If this file is missing, the homepage remains the existing text-only hero (no broken image).

---

## Wellness Store

```text
public/images/avelion/hero/store-hero.webp
```

**Purpose:** Main storefront hero background.

**Fallback:** `public/images/avelion-hero.png` (always displays if the new file is missing).

---

## Product images

Individual product images should match the **product ID** from `lib/avelion-products.ts`.

### Folder by format

| Product `format` | Upload folder |
|---|---|
| `vial` | `public/images/avelion/products/vials/` |
| `oral` | `public/images/avelion/products/oral/` |
| `supply` | `public/images/avelion/products/supplies/` |

### Example

Product ID:

```text
bpc-157-5mg
```

Image file:

```text
public/images/avelion/products/vials/bpc-157-5mg.webp
```

**Format:** WebP recommended (PNG also works if you set an explicit `image` path on the product).

**Optional explicit override:** Add to the product object in `lib/avelion-products.ts`:

```ts
image: "/images/avelion/products/vials/bpc-157-5mg.webp"
```

You do not need to edit the catalog if you follow the ID-based filename convention.

---

## Lifestyle

Optional lifestyle photography for landing sections:

```text
public/images/avelion/lifestyle/longevity.webp
public/images/avelion/lifestyle/wellness.webp
public/images/avelion/lifestyle/care.webp
public/images/avelion/lifestyle/research.webp
```

Use the `LifestyleImage` component (`components/landing/LifestyleImage.tsx`) to add these to a section later. Sections are not auto-updated — upload files first, then wire into `CareSection`, `WellnessSection`, or `WhyAvelionSection` when ready.

---

## Collections

Category banner images (future use):

```text
public/images/avelion/collections/glp-metabolic-research.webp
public/images/avelion/collections/longevity-research.webp
```

Use lowercase, hyphenated category names. Not wired in the UI yet.

---

## Brand

```text
public/images/avelion/brand/
```

For future logo marks, wordmarks, or brand-only assets separate from product photography.

---

## Regenerating the product checklist

```bash
node --experimental-strip-types scripts/gen-image-checklist.mjs
```

---

## Product image checklist (75 public products)
- [x] AOD 5mg
  ID: aod-5mg
  Format: vial
  Image: public/images/avelion/products/vials/aod-5mg.webp

- [x] AOD 10mg
  ID: aod-10mg
  Format: vial
  Image: public/images/avelion/products/vials/aod-10mg.webp

- [ ] Acid Water 10ML
  ID: acid-water-10ml
  Format: supply
  Image: public/images/avelion/products/supplies/acid-water-10ml.webp

- [x] BPC-157 5mg
  ID: bpc-157-5mg
  Format: vial
  Image: public/images/avelion/products/vials/bpc-157-5mg.webp

- [x] BPC-157 10mg
  ID: bpc-157-10mg
  Format: vial
  Image: public/images/avelion/products/vials/bpc-157-10mg.webp

- [ ] B12 10mg
  ID: b12-10mg
  Format: vial
  Image: public/images/avelion/products/vials/b12-10mg.webp

- [ ] Cagrilintide 10mg
  ID: cagrilintide-10mg
  Format: vial
  Image: public/images/avelion/products/vials/cagrilintide-10mg.webp

- [ ] CJC w/ Ipamorelin 5mg/10mg
  ID: cjc-ipamorelin-5-10mg
  Format: vial
  Image: public/images/avelion/products/vials/cjc-ipamorelin-5-10mg.webp

- [x] CJC NO DAC 10mg
  ID: cjc-no-dac-10mg
  Format: vial
  Image: public/images/avelion/products/vials/cjc-no-dac-10mg.webp

- [ ] DSIP 10mg
  ID: dsip-10mg
  Format: vial
  Image: public/images/avelion/products/vials/dsip-10mg.webp

- [x] Epithalon 10mg
  ID: epithalon-10mg
  Format: vial
  Image: public/images/avelion/products/vials/epithalon-10mg.webp

- [x] Follistatin 1mg
  ID: follistatin-1mg
  Format: vial
  Image: public/images/avelion/products/vials/follistatin-1mg.webp

- [ ] Frag 176-191 5mg
  ID: frag-176-191-5mg
  Format: vial
  Image: public/images/avelion/products/vials/frag-176-191-5mg.webp

- [ ] GHK-Cu 50mg
  ID: ghk-cu-50mg
  Format: vial
  Image: public/images/avelion/products/vials/ghk-cu-50mg.webp

- [x] GHRP-2 5mg
  ID: ghrp-2-5mg
  Format: vial
  Image: public/images/avelion/products/vials/ghrp-2-5mg.webp

- [x] GHRP-6 5mg
  ID: ghrp-6-5mg
  Format: vial
  Image: public/images/avelion/products/vials/ghrp-6-5mg.webp

- [ ] Glow 70mg
  ID: glow-70mg
  Format: vial
  Image: public/images/avelion/products/vials/glow-70mg.webp

- [x] Gonadorelin 2mg
  ID: gonadorelin-2mg
  Format: vial
  Image: public/images/avelion/products/vials/gonadorelin-2mg.webp

- [x] Hexarelin 5mg
  ID: hexarelin-5mg
  Format: vial
  Image: public/images/avelion/products/vials/hexarelin-5mg.webp

- [x] IGF-1 1mg
  ID: igf-1-1mg
  Format: vial
  Image: public/images/avelion/products/vials/igf-1-1mg.webp

- [x] Ipamorelin 5mg
  ID: ipamorelin-5mg
  Format: vial
  Image: public/images/avelion/products/vials/ipamorelin-5mg.webp

- [x] Ipamorelin 10mg
  ID: ipamorelin-10mg
  Format: vial
  Image: public/images/avelion/products/vials/ipamorelin-10mg.webp

- [x] KPV 10mg
  ID: kpv-10mg
  Format: vial
  Image: public/images/avelion/products/vials/kpv-10mg.webp

- [ ] Kisspeptin 10mg
  ID: kisspeptin-10mg
  Format: vial
  Image: public/images/avelion/products/vials/kisspeptin-10mg.webp

- [ ] Klow 80mg
  ID: klow-80mg
  Format: vial
  Image: public/images/avelion/products/vials/klow-80mg.webp

- [ ] Mazdutide 10mg
  ID: mazdutide-10mg
  Format: vial
  Image: public/images/avelion/products/vials/mazdutide-10mg.webp

- [x] Melanotan 2 10mg
  ID: melanotan-2-10mg
  Format: vial
  Image: public/images/avelion/products/vials/melanotan-2-10mg.webp

- [ ] MOTS-C 10mg
  ID: mots-c-10mg
  Format: vial
  Image: public/images/avelion/products/vials/mots-c-10mg.webp

- [x] MOTS-C 40mg
  ID: mots-c-40mg
  Format: vial
  Image: public/images/avelion/products/vials/mots-c-40mg.webp

- [ ] NAD+ 1000mg
  ID: nad-plus-1000mg
  Format: vial
  Image: public/images/avelion/products/vials/nad-plus-1000mg.webp

- [x] PEG MGF 5mg
  ID: peg-mgf-5mg
  Format: vial
  Image: public/images/avelion/products/vials/peg-mgf-5mg.webp

- [ ] PT-141 10mg
  ID: pt-141-10mg
  Format: vial
  Image: public/images/avelion/products/vials/pt-141-10mg.webp

- [ ] Oxytocin 10mg
  ID: oxytocin-10mg
  Format: vial
  Image: public/images/avelion/products/vials/oxytocin-10mg.webp

- [ ] Retatrutide 5mg
  ID: retatrutide-5mg
  Format: vial
  Image: public/images/avelion/products/vials/retatrutide-5mg.webp

- [ ] Retatrutide 10mg
  ID: retatrutide-10mg
  Format: vial
  Image: public/images/avelion/products/vials/retatrutide-10mg.webp

- [ ] Retatrutide 20mg
  ID: retatrutide-20mg
  Format: vial
  Image: public/images/avelion/products/vials/retatrutide-20mg.webp

- [ ] Retatrutide 30mg
  ID: retatrutide-30mg
  Format: vial
  Image: public/images/avelion/products/vials/retatrutide-30mg.webp

- [ ] Retatrutide 60mg
  ID: retatrutide-60mg
  Format: vial
  Image: public/images/avelion/products/vials/retatrutide-60mg.webp

- [x] Selank 10mg
  ID: selank-10mg
  Format: vial
  Image: public/images/avelion/products/vials/selank-10mg.webp

- [ ] Semaglutide Kit 2mg x 5 bottles / 10mg total
  ID: semaglutide-kit
  Format: vial
  Image: public/images/avelion/products/vials/semaglutide-kit.webp

- [ ] Semaglutide 10mg
  ID: semaglutide-10mg
  Format: vial
  Image: public/images/avelion/products/vials/semaglutide-10mg.webp

- [ ] Semaglutide 20mg
  ID: semaglutide-20mg
  Format: vial
  Image: public/images/avelion/products/vials/semaglutide-20mg.webp

- [ ] Semaglutide 30mg
  ID: semaglutide-30mg
  Format: vial
  Image: public/images/avelion/products/vials/semaglutide-30mg.webp

- [x] Semax 10mg
  ID: semax-10mg
  Format: vial
  Image: public/images/avelion/products/vials/semax-10mg.webp

- [x] Sermorelin 5mg
  ID: sermorelin-5mg
  Format: vial
  Image: public/images/avelion/products/vials/sermorelin-5mg.webp

- [x] Sermorelin 10mg
  ID: sermorelin-10mg
  Format: vial
  Image: public/images/avelion/products/vials/sermorelin-10mg.webp

- [ ] Slu-PP-322 5mg
  ID: slu-pp-322-5mg
  Format: vial
  Image: public/images/avelion/products/vials/slu-pp-322-5mg.webp

- [ ] Slu-PP-322 10mg
  ID: slu-pp-322-10mg
  Format: vial
  Image: public/images/avelion/products/vials/slu-pp-322-10mg.webp

- [ ] SS-31 50mg
  ID: ss-31-50mg
  Format: vial
  Image: public/images/avelion/products/vials/ss-31-50mg.webp

- [ ] Survodutide 10mg
  ID: survodutide-10mg
  Format: vial
  Image: public/images/avelion/products/vials/survodutide-10mg.webp

- [ ] TB-500 5mg
  ID: tb-500-5mg
  Format: vial
  Image: public/images/avelion/products/vials/tb-500-5mg.webp

- [x] TB-500 10mg
  ID: tb-500-10mg
  Format: vial
  Image: public/images/avelion/products/vials/tb-500-10mg.webp

- [x] TB-500 + BPC-157 20mg total
  ID: tb-500-bpc-157-20mg
  Format: vial
  Image: public/images/avelion/products/vials/tb-500-bpc-157-20mg.webp

- [ ] Tesamorelin 5mg
  ID: tesamorelin-5mg
  Format: vial
  Image: public/images/avelion/products/vials/tesamorelin-5mg.webp

- [ ] Tesamorelin 10mg
  ID: tesamorelin-10mg
  Format: vial
  Image: public/images/avelion/products/vials/tesamorelin-10mg.webp

- [ ] Tirzepatide 10mg
  ID: tirzepatide-10mg
  Format: vial
  Image: public/images/avelion/products/vials/tirzepatide-10mg.webp

- [ ] Tirzepatide 30mg
  ID: tirzepatide-30mg
  Format: vial
  Image: public/images/avelion/products/vials/tirzepatide-30mg.webp

- [ ] Tirzepatide 60mg
  ID: tirzepatide-60mg
  Format: vial
  Image: public/images/avelion/products/vials/tirzepatide-60mg.webp

- [ ] Thymosin Alpha-1 10mg
  ID: thymosin-alpha-1-10mg
  Format: vial
  Image: public/images/avelion/products/vials/thymosin-alpha-1-10mg.webp

- [ ] Vesugen 20mg
  ID: vesugen-20mg
  Format: vial
  Image: public/images/avelion/products/vials/vesugen-20mg.webp

- [ ] 5-Amino-1MQ Injectable 50mg
  ID: 5-amino-1mq-injectable-50mg
  Format: vial
  Image: public/images/avelion/products/vials/5-amino-1mq-injectable-50mg.webp

- [ ] BAC Water 10ML
  ID: bac-water-10ml
  Format: supply
  Image: public/images/avelion/products/supplies/bac-water-10ml.webp

- [ ] Lipo Blend MIC Plus 216mg
  ID: lipo-blend-mic-plus-216mg
  Format: vial
  Image: public/images/avelion/products/vials/lipo-blend-mic-plus-216mg.webp

- [ ] NAD+ 1000mg
  ID: nad-plus-1000mg-in-stock
  Format: vial
  Image: public/images/avelion/products/vials/nad-plus-1000mg-in-stock.webp

- [ ] L-Glutathione 1500mg / 10ml
  ID: l-glutathione-1500mg
  Format: vial
  Image: public/images/avelion/products/vials/l-glutathione-1500mg.webp

- [ ] Semaglutide Oral 3mg 30ct
  ID: semaglutide-oral-3mg
  Format: oral
  Image: public/images/avelion/products/oral/semaglutide-oral-3mg.webp

- [ ] Tesofensine 500mcg 50ct
  ID: tesofensine-500mcg
  Format: oral
  Image: public/images/avelion/products/oral/tesofensine-500mcg.webp

- [ ] Tirzepatide Oral 4mg 30ct
  ID: tirzepatide-oral-4mg
  Format: oral
  Image: public/images/avelion/products/oral/tirzepatide-oral-4mg.webp

- [ ] Wolverine Stack TB-500 800mcg + BPC-157 500mcg 30ct
  ID: wolverine-stack
  Format: oral
  Image: public/images/avelion/products/oral/wolverine-stack.webp

- [ ] 5-Amino-1MQ Oral 50mg 50ct
  ID: 5-amino-1mq-oral-50mg
  Format: oral
  Image: public/images/avelion/products/oral/5-amino-1mq-oral-50mg.webp

- [ ] Slupp-332 Pills 1mg 60ct
  ID: slupp-332-pills-1mg
  Format: oral
  Image: public/images/avelion/products/oral/slupp-332-pills-1mg.webp

- [ ] Slupp-322 Pills 500mcg 60ct
  ID: slupp-322-pills-500mcg
  Format: oral
  Image: public/images/avelion/products/oral/slupp-322-pills-500mcg.webp

- [ ] Slupp-322 Pills 250mcg 60ct
  ID: slupp-322-pills-250mcg
  Format: oral
  Image: public/images/avelion/products/oral/slupp-322-pills-250mcg.webp

- [ ] Methyl Blue 20mg 50ct
  ID: methyl-blue-20mg
  Format: oral
  Image: public/images/avelion/products/oral/methyl-blue-20mg.webp

- [ ] BPC-157 Oral 500mcg 30ct
  ID: bpc-157-oral-500mcg
  Format: oral
  Image: public/images/avelion/products/oral/bpc-157-oral-500mcg.webp

---

## Import status (August 10, 2026)

### MATCHED + INSTALLED (24 products)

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

