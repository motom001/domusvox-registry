// Writes elements.json, models and symbols of a package built in this folder.
// Usage: node tools/models/build.mjs <furniture_home|electrical> [--kenney <folder with Kenney Furniture Kit GLBs>]
// Kenney's kit: https://kenney.nl/assets/furniture-kit (CC0), folder "Models/GLTF format".

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { kenneyModel } from "./kenney.mjs";

const [name, ...rest] = process.argv.slice(2);
const kenneyDir = rest[rest.indexOf("--kenney") + 1];
const { manifest, elements } = await import(`./${name}.mjs`);
const root = new URL(`../../packages/${manifest.id}/`, import.meta.url).pathname;
mkdirSync(join(root, "models"), { recursive: true });
mkdirSync(join(root, "symbols"), { recursive: true });

const out = [];
for (const { build, kenney, symbol, ...element } of elements) {
  const file = element.key.replaceAll("_", "-");
  if (element.variants) {
    element.variants = element.variants.map(({ build: buildVariant, ...variant }) => {
      const { width: w, height: h, depth: d } = element.size;
      const path = `models/${file}-${variant.key.replaceAll("_", "-")}.glb`;
      writeFileSync(join(root, path), buildVariant({ w, h, d }).fit(element.size).toGlb(`${element.key}.${variant.key}`));
      return { ...variant, model: path };
    });
    element.model = element.variants[0].model;
  } else if (build) {
    const { width: w, height: h, depth: d } = element.size;
    const model = build({ w, h, d });
    writeFileSync(join(root, "models", `${file}.glb`), model.fit(element.size).toGlb(element.key));
    element.model = `models/${file}.glb`;
  } else if (kenney) {
    if (!rest.includes("--kenney")) throw new Error(`${element.key} needs --kenney <folder>`);
    writeFileSync(join(root, "models", `${file}.glb`), await kenneyModel(join(kenneyDir, kenney.file), element.size, kenney));
    element.model = `models/${file}.glb`;
    element.attribution = `Model: ${kenney.file.replace(".glb", "")} from the Furniture Kit by Kenney (kenney.nl), CC0${kenney.mirror ? ", mirrored" : ""}`;
  }
  if (symbol) {
    writeFileSync(join(root, "symbols", `${file}.svg`), symbol);
    element.symbol = `symbols/${file}.svg`;
  }
  out.push(element);
}
writeFileSync(join(root, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
writeFileSync(join(root, "elements.json"), JSON.stringify({ schema: 1, elements: out }, null, 2) + "\n");
mkdirSync(join(root, "tests"), { recursive: true });
writeFileSync(join(root, "tests", "expected.json"), JSON.stringify({ elements: out.map((e) => e.key) }, null, 2) + "\n");
console.log(`${manifest.id}: ${out.length} elements`);
