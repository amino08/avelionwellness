/**
 * Converts matched ZIP PNGs to WebP and installs into public/images/avelion/products/
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIR = path.join(ROOT, ".tmp-avelion-images", "Avelionwellness");
const DEST_ROOT = path.join(ROOT, "public", "images", "avelion", "products", "vials");

/** UUID filename -> product id */
const MAPPING = {
  "00710B1B-2EB1-4310-8CC6-6C79C4F0AD28.PNG": "semax-10mg",
  "017C5906-73DB-4BC7-BD90-B3A67D4A2F07.PNG": "selank-10mg",
  "08C2A0A3-0D45-4A7E-8077-A967E5FC1902.PNG": "bpc-157-5mg",
  "099F589A-3624-49B5-A198-AB3CFDFC86F9.PNG": "epithalon-10mg",
  "1C8EEEDF-1E3D-4C91-B3F7-DB9334F3B676.PNG": "peg-mgf-5mg",
  "2A40A6F2-3E51-4E0E-9F8F-0F179FCF5605.PNG": "ipamorelin-10mg",
  "344BA9C3-138E-4FAF-B9A9-0BBC6D43E672.PNG": "aod-10mg",
  "43D90401-EA6C-4A38-8051-F278878BF7B4.PNG": "tb-500-bpc-157-20mg",
  "4FF52271-E58A-4277-B5EA-EDB2A760974C.PNG": "aod-5mg",
  "58AC06C4-0AB3-42A8-A2C8-45C276D1D4A9.PNG": "bpc-157-10mg",
  "73C4B72B-C37A-4077-A4DD-603A4C419022.PNG": "igf-1-1mg",
  "74713415-6EE9-40B6-841B-DD553BA03F60.PNG": "ipamorelin-5mg",
  "7B3FDEF7-D96C-4B6F-A646-FCCB392EE3DF.PNG": "tb-500-10mg",
  "86FD5B32-3C08-4D43-A226-CD9CBA9596D3.PNG": "kpv-10mg",
  "8F0E5EC4-507B-46C0-97A7-751C73AC7779.PNG": "hexarelin-5mg",
  "9C23C432-F357-40BC-B2F1-C2CDFCD17C7F.PNG": "mots-c-40mg",
  "B7E80E82-AF0B-4CC5-90C2-BFA8EF1647F4.PNG": "cjc-no-dac-10mg",
  "B80AF4CB-F70D-41E3-B2EB-C3CCEAF63685.PNG": "follistatin-1mg",
  "C76B1956-5FFB-4F25-91C6-25FAFDB7A796.PNG": "sermorelin-5mg",
  "C9767E46-7E3D-4A13-BDB3-B40008C69490.PNG": "gonadorelin-2mg",
  "CF89E998-68FA-4A65-B6F7-C7DE07F390F5.PNG": "melanotan-2-10mg",
  "D5BC705F-BBFD-4C24-BFCE-F7900189A7BD.PNG": "ghrp-2-5mg",
  "DEEFA6C5-5EF6-4708-BB40-3E234AE9803B.PNG": "sermorelin-10mg",
  "F3B5A131-9D57-46DB-944B-D953E6D2692E.PNG": "ghrp-6-5mg",
};

async function convertOne(srcFile, productId) {
  const srcPath = path.join(SRC_DIR, srcFile);
  const destPath = path.join(DEST_ROOT, `${productId}.webp`);

  await sharp(srcPath)
    .webp({ quality: 88, effort: 4 })
    .toFile(destPath);

  const meta = await sharp(destPath).metadata();
  return { productId, destPath, width: meta.width, height: meta.height };
}

const results = [];
for (const [file, id] of Object.entries(MAPPING)) {
  const srcPath = path.join(SRC_DIR, file);
  if (!fs.existsSync(srcPath)) {
    console.error(`Missing source: ${file}`);
    continue;
  }
  const info = await convertOne(file, id);
  results.push(info);
  console.log(`OK ${id} <- ${file} (${info.width}x${info.height})`);
}

console.log(`\nImported ${results.length} images.`);
