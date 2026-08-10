import { publicProducts } from "../lib/avelion-products.ts";
import { getProductFormatFolder } from "../lib/avelion-images.ts";

const lines = publicProducts.map((p) => {
  const folder = getProductFormatFolder(p.format);
  const label = `${p.name} ${p.strength}`;
  return `- [ ] ${label}
  ID: ${p.id}
  Format: ${p.format}
  Image: public/images/avelion/products/${folder}/${p.id}.webp`;
});

process.stdout.write(lines.join("\n\n"));
