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
        motions: e.moving ?? [],
        optional: e.optional ?? [],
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

/** openPlan3D's own objects from the snapshot in gallery/openplan3d (not CC0 as a whole, not in the ZIP). */
export function openPlanEntries() {
  const file = join(root, "gallery", "openplan3d", "catalog.json");
  if (!existsSync(file)) return [];
  const { models } = JSON.parse(readFileSync(file, "utf8"));
  return models.map((m) => {
    const preview = (open) => `gallery/previews/openplan3d-${m.id}${open ? "-open" : ""}.jpg`;
    return {
      ...m,
      source: join(root, "gallery", "openplan3d", m.model),
      preview: existsSync(join(root, preview(false))) ? preview(false) : undefined,
      previewOpen: m.moving.length && existsSync(join(root, preview(true))) ? preview(true) : undefined,
    };
  });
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
export function galleryHtml(entries, zipSize, openPlan = []) {
  const cm = (m) => Math.round(m * 100);
  const img = (src, alt) => `<img src="${escapeHtml(src.replace(/^gallery\//, ""))}" alt="${escapeHtml(alt)}" width="240" height="240" loading="lazy">`;
  const badges = (moving, optional) =>
    `${moving ? `<span class="badge" title="Has parts that open">↻ opens</span>` : ""}${optional ? `<span class="badge" title="Has parts to switch on or off">◐ options</span>` : ""}`;
  // What the 3D viewer needs, by card number.
  const viewer = [];
  const cards = entries
    .map((e) => {
      const index = viewer.length;
      viewer.push({
        names: e.names,
        info: `${cm(e.size.width)} × ${cm(e.size.depth)} × ${cm(e.size.height)} cm · ${e.package}:${e.key} · CC0`,
        models: e.models.map((m) => `files/${e.package}/${m.path}`),
        variants: e.variants.map((v) => ({ names: v.names })),
        moving: e.motions,
        optional: e.optional,
      });
      const links = e.models
        .map((m) => {
          const variant = e.variants.find((v) => v.model === m.path);
          return `<a href="files/${escapeHtml(e.package)}/${escapeHtml(m.path)}" download>${escapeHtml(variant ? variant.names.en : "GLB")}</a>`;
        })
        .join(" · ");
      return `<li class="card">
<button type="button" class="pics" data-view="${index}" aria-label="${escapeHtml(e.names.en)} in 3D">${e.preview ? img(e.preview, `${e.names.en}, closed`) : ""}${e.previewOpen ? img(e.previewOpen, `${e.names.en}, open`) : ""}</button>
<h2>${escapeHtml(e.names.en)} <span lang="de">${escapeHtml(e.names.de)}</span></h2>
<p>${cm(e.size.width)} × ${cm(e.size.depth)} × ${cm(e.size.height)} cm · <code>${escapeHtml(e.package)}:${escapeHtml(e.key)}</code> ${badges(e.moving.length, e.optional.length)}</p>
${e.moving.length ? `<p>Opens: ${e.moving.map((n) => escapeHtml(n.en)).join(", ")}</p>` : ""}
${e.optional.length ? `<p>Optional: ${e.optional.map((o) => escapeHtml(o.names.en)).join(", ")}</p>` : ""}
<p><button type="button" data-view="${index}">View in 3D</button> ${links}${e.symbol ? ` · <a href="files/${escapeHtml(e.package)}/${escapeHtml(e.symbol.path)}" download>Plan symbol (SVG)</a>` : ""}</p>
</li>`;
    })
    .join("\n");
  const openPlanCards = openPlan
    .map((e) => {
      const index = viewer.length;
      const licence = e.origin === "kenney" ? "Kenney, CC0" : "openPlan3D, MIT";
      viewer.push({
        names: e.names,
        info: `${cm(e.size.width)} × ${cm(e.size.depth)} × ${cm(e.size.height)} cm · openPlan3D: ${e.id} · ${licence}`,
        models: [`openplan3d/${e.model}`],
        variants: [],
        moving: e.moving,
        optional: [],
      });
      return `<li class="card">
<button type="button" class="pics" data-view="${index}" aria-label="${escapeHtml(e.names.en)} in 3D">${e.preview ? img(e.preview, e.names.en) : ""}</button>
<h2>${escapeHtml(e.names.en)} <span lang="de">${escapeHtml(e.names.de)}</span></h2>
<p>${cm(e.size.width)} × ${cm(e.size.depth)} × ${cm(e.size.height)} cm · <code>${escapeHtml(e.id)}</code> ${badges(e.moving.length, 0)}</p>
<p>${escapeHtml(e.category)} · ${licence} · <button type="button" data-view="${index}">View in 3D</button></p>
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
.pics { display: flex; gap: 0.25rem; overflow-x: auto; padding: 0; border: 0; background: none; cursor: zoom-in; width: 100%; }
.pics img { width: 50%; min-width: 8rem; height: auto; border-radius: 0.25rem; background: #f3f1ec; }
.pics img:only-child { width: 100%; }
h2 { font-size: 1.05rem; margin: 0.5rem 0 0; }
h2 span { font-weight: 400; }
p { margin: 0.25rem 0; }
.badge { display: inline-block; font-size: 0.8rem; border: 1px solid currentColor; border-radius: 1rem; padding: 0 0.5rem; margin-left: 0.25rem; }
nav a { margin-right: 1rem; }
dialog { width: min(60rem, 96vw); height: min(44rem, 92vh); padding: 0; border: 0; border-radius: 0.75rem; }
dialog[open] { display: grid; grid-template-rows: auto 1fr auto; }
dialog header { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; padding: 0.75rem 1rem 0; }
dialog h2 { margin: 0; }
dialog canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.panel { padding: 0.5rem 1rem 0.75rem; }
.controls { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.controls button, .controls select, dialog .close { font: inherit; padding: 0.35rem 0.75rem; border-radius: 0.5rem; border: 1px solid #8888; background: none; color: inherit; cursor: pointer; }
.controls button[aria-pressed="true"] { background: #4f46e5; color: #fff; border-color: #4f46e5; }
.status { min-height: 1.5em; }
</style>
</head>
<body>
<header>
<h1>DomusVox models</h1>
<p>${entries.length} furniture and fixture models as GLB (glTF 2.0) with plan symbols, made for <a href="https://github.com/motom001/domusvox">DomusVox</a> and free for anyone: <strong>CC0 1.0</strong>, no credit needed. Metres, Y up, front towards +Z. Doors and drawers are named nodes hinged at their origin.</p>
<p>Click a picture to turn the model in 3D. <span class="badge">↻ opens</span> marks parts that open and close, <span class="badge">◐ options</span> parts you can switch on or off.</p>
<p><a href="${GALLERY_ZIP}" download>Download all models (${Math.ceil(zipSize / 1024)} KB)</a> · <a href="../">Packages for DomusVox</a> · <a href="https://github.com/motom001/domusvox-registry/tree/main/tools/models">Source</a></p>
${openPlan.length ? `<nav><a href="#ours">Our packages (${entries.length})</a><a href="#openplan3d">openPlan3D (${openPlan.length})</a></nav>` : ""}
</header>
<main>
<h2 id="ours">Our packages</h2>
<ul>
${cards}
</ul>
${
  openPlan.length
    ? `<h2 id="openplan3d">openPlan3D's own objects</h2>
<p>What the floor plan editor brings itself, so nothing here is built twice. Kenney models are CC0; openPlan3D's own models are MIT. They are not in the download above.</p>
<ul>
${openPlanCards}
</ul>`
    : ""
}
</main>
<dialog id="viewer" aria-labelledby="viewer-title">
<header><h2 id="viewer-title"></h2><button type="button" class="close">Close</button></header>
<canvas aria-label="3D view: drag to turn, pinch or scroll to zoom"></canvas>
<div class="panel"><p class="info"></p><div class="controls"></div><p class="status" role="status"></p></div>
</dialog>
<script type="application/json" id="models">${JSON.stringify(viewer).replace(/</g, "\\u003c")}</script>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<script type="module" src="viewer.js"></script>
</body>
</html>
`;
}
