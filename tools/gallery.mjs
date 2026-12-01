// The model gallery on the registry site (gallery/index.html): every element
// with a model from a CC0 package, its preview, its GLB to download, and one
// ZIP with all of them, so anyone can take the models, like Kenney's kits.

import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { zipSync } from "fflate";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const FIXED_TIME = new Date("2026-01-01T00:00:00Z");
export const GALLERY_ZIP = "domusvox-models-cc0.zip";

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** The CC0 elements with a model in these package folders, with their files. */
export function galleryEntries(dirs) {
  const entries = [];
  for (const dir of dirs) {
    const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
    if (!manifest.content?.elements) continue;
    const { elements } = JSON.parse(readFileSync(join(dir, manifest.content.elements), "utf8"));
    for (const e of elements) {
      if (!e.model || (e.licence ?? manifest.licence) !== "CC0-1.0") continue;
      const models = [...new Set([e.model, ...(e.variants ?? []).map((v) => v.model)])];
      const preview = (open) => `gallery/previews/${manifest.id}-${e.key}${open ? "-open" : ""}.png`;
      entries.push({
        package: manifest.id,
        version: manifest.version,
        key: e.key,
        names: e.names,
        size: e.size,
        moving: (e.moving ?? []).map((m) => m.names),
        variants: (e.variants ?? []).map((v) => ({ names: v.names, model: v.model })),
        models: models.map((m) => ({ path: m, source: join(dir, m) })),
        symbol: e.symbol ? { path: e.symbol, source: join(dir, e.symbol) } : undefined,
        preview: existsSync(join(root, preview(false))) ? preview(false) : undefined,
        previewOpen: e.moving && existsSync(join(root, preview(true))) ? preview(true) : undefined,
      });
    }
  }
  return entries;
}

/** One deterministic ZIP with every model and plan symbol, by package. */
export function galleryArchive(entries) {
  const files = {
    "README.txt": [
      new TextEncoder().encode(
        "DomusVox models\n\nFurniture and fixtures from https://github.com/motom001/domusvox-registry.\nLicence: CC0 1.0 (public domain dedication), https://creativecommons.org/publicdomain/zero/1.0/\nUse them for anything; credit is welcome but not needed.\n\nConvention: metres, Y up, origin at the centre of the footprint on the floor, front towards +Z.\nDoors, drawers and panels are named nodes with their origin at the hinge; elements.json in each package says how they move.\n",
      ),
      { mtime: FIXED_TIME },
    ],
  };
  for (const e of entries) {
    for (const f of [...e.models, ...(e.symbol ? [e.symbol] : [])]) {
      files[`${e.package}/${f.path}`] = [new Uint8Array(readFileSync(f.source)), { mtime: FIXED_TIME, level: 9 }];
    }
  }
  return Buffer.from(zipSync(Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)))));
}

/** The gallery page; files are linked relative to gallery/. */
export function galleryHtml(entries, zipSize) {
  const cards = entries
    .map((e) => {
      const cm = (m) => Math.round(m * 100);
      const img = (src, alt) => `<img src="${escapeHtml(src.replace(/^gallery\//, ""))}" alt="${escapeHtml(alt)}" width="240" height="240" loading="lazy">`;
      const links = e.models
        .map((m) => {
          const variant = e.variants.find((v) => v.model === m.path);
          return `<a href="files/${escapeHtml(e.package)}/${escapeHtml(m.path)}" download>${escapeHtml(variant ? variant.names.en : "GLB")}</a>`;
        })
        .join(" · ");
      return `<li class="card">
<div class="pics">${e.preview ? img(e.preview, `${e.names.en}, closed`) : ""}${e.previewOpen ? img(e.previewOpen, `${e.names.en}, open`) : ""}</div>
<h2>${escapeHtml(e.names.en)} <span lang="de">${escapeHtml(e.names.de)}</span></h2>
<p>${cm(e.size.width)} × ${cm(e.size.depth)} × ${cm(e.size.height)} cm · <code>${escapeHtml(e.package)}:${escapeHtml(e.key)}</code></p>
${e.moving.length ? `<p>Opens: ${e.moving.map((n) => escapeHtml(n.en)).join(", ")}</p>` : ""}
<p>${links}${e.symbol ? ` · <a href="files/${escapeHtml(e.package)}/${escapeHtml(e.symbol.path)}" download>Plan symbol (SVG)</a>` : ""}</p>
</li>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DomusVox models</title>
<style>
:root { color-scheme: light dark; font-family: system-ui, sans-serif; line-height: 1.5; }
body { margin: 0 auto; max-width: 80rem; padding: 1rem; }
a { color: inherit; }
ul { list-style: none; padding: 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr)); }
.card { border: 1px solid #8888; border-radius: 0.5rem; padding: 0.75rem; }
.pics { display: flex; gap: 0.25rem; overflow-x: auto; }
.pics img { width: 50%; min-width: 8rem; height: auto; border-radius: 0.25rem; background: #f3f1ec; }
.pics img:only-child { width: 100%; }
h2 { font-size: 1.05rem; margin: 0.5rem 0 0; }
h2 span { font-weight: 400; }
p { margin: 0.25rem 0; }
</style>
</head>
<body>
<header>
<h1>DomusVox models</h1>
<p>${entries.length} furniture and fixture models as GLB (glTF 2.0) with plan symbols, made for <a href="https://github.com/motom001/domusvox">DomusVox</a> and free for anyone: <strong>CC0 1.0</strong>, no credit needed. Metres, Y up, front towards +Z. Doors and drawers are named nodes hinged at their origin.</p>
<p><a href="${GALLERY_ZIP}" download>Download all models (${Math.ceil(zipSize / 1024)} KB)</a> · <a href="../">Packages for DomusVox</a> · <a href="https://github.com/motom001/domusvox-registry/tree/main/tools/models">Source</a></p>
</header>
<main>
<ul>
${cards}
</ul>
</main>
</body>
</html>
`;
}
