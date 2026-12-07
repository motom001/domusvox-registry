// Builds the catalogue: one archive per package version and catalog.json.
// Published versions are never changed: the site folder (the gh-pages branch)
// keeps every archive, and a version whose content changed must get a new number.
// Usage: node tools/build.mjs [--site site] [--dry-run]

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { zipSync } from "fflate";
import semver from "semver";
import { checkPackage, listFiles, packageDirs } from "./check.mjs";
import { LIMITS, SITE } from "./rules.mjs";
import { GALLERY_ZIP, galleryArchive, galleryEntries, galleryHtml, openPlanEntries } from "./gallery.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
// A fixed time for every entry, so the same files always give the same archive.
const FIXED_TIME = new Date("2026-01-01T00:00:00Z");

/** A deterministic ZIP with the package under "<id>/". */
export function packArchive(dir, id) {
  const entries = {};
  for (const file of listFiles(dir, [])) {
    entries[`${id}/${file.rel}`] = [new Uint8Array(readFileSync(join(dir, file.rel))), { mtime: FIXED_TIME, level: 9 }];
  }
  const sorted = Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)));
  return Buffer.from(zipSync(sorted));
}

export function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/**
 * Corrections to published versions (corrections.json): the archive stays,
 * the catalogue only narrows which DomusVox may install it. Returns errors
 * for corrections that name no published version or change anything else.
 */
export function applyCorrections(versions, corrections) {
  const errors = [];
  const result = versions.map((v) => ({ ...v }));
  for (const [id, byVersion] of Object.entries(corrections)) {
    if (id.startsWith("$")) continue;
    for (const [version, fix] of Object.entries(byVersion)) {
      const entry = result.find((v) => v.id === id && v.version === version);
      if (!entry) {
        errors.push(`corrections.json: ${id} ${version} is not published`);
        continue;
      }
      for (const key of Object.keys(fix)) {
        if (key !== "domusvox" && key !== "reason") errors.push(`corrections.json: ${id} ${version}: only domusvox can be corrected, not ${key}`);
      }
      if (typeof fix.reason !== "string" || fix.reason.length === 0) errors.push(`corrections.json: ${id} ${version}: give a reason`);
      if (typeof fix.domusvox !== "string" || !semver.validRange(fix.domusvox)) {
        errors.push(`corrections.json: ${id} ${version}: domusvox "${fix.domusvox}" is not a valid range`);
      } else if (!semver.subset(fix.domusvox, entry.domusvox)) {
        errors.push(`corrections.json: ${id} ${version}: domusvox "${fix.domusvox}" must be narrower than the published "${entry.domusvox}"`);
      } else entry.domusvox = fix.domusvox;
    }
  }
  return { versions: result, errors };
}

/** Every published version, read from the site folder. */
function publishedVersions(site) {
  const base = join(site, "packages");
  const result = [];
  if (!existsSync(base)) return result;
  for (const id of readdirSync(base).sort()) {
    for (const name of readdirSync(join(base, id))) {
      if (name.endsWith(".json")) result.push(readJson(join(base, id, name)));
    }
  }
  return result;
}

export function catalogFrom(versions, created) {
  const byId = new Map();
  for (const v of versions) {
    if (!byId.has(v.id)) byId.set(v.id, []);
    byId.get(v.id).push(v);
  }
  const packages = [...byId.keys()].sort().map((id) => {
    const list = byId.get(id).sort((a, b) => semver.rcompare(a.version, b.version));
    const stable = list.find((v) => !semver.prerelease(v.version)) ?? list[0];
    return {
      id,
      publisher: stable.publisher,
      kind: stable.kind,
      name: stable.name,
      description: stable.description,
      licence: stable.licence,
      ...(stable.attribution ? { attribution: stable.attribution } : {}),
      authors: stable.authors,
      latest: stable.version,
      versions: list.map((v) => ({
        version: v.version,
        domusvox: v.domusvox,
        dependencies: v.dependencies ?? {},
        extends: v.extends ?? null,
        replaces: v.replaces ?? {},
        network: v.network ?? [],
        regions: v.regions ?? ["*"],
        elements: v.elements,
        size: v.size,
        sha256: v.sha256,
        url: currentUrl(v.url),
        published: v.published,
      })),
    };
  });
  return { format: 1, created, site: SITE, packages };
}

/** Where the catalogue was published before registry.domusvox.de; the files kept their paths below it. */
const OLD_SITES = ["https://motom001.github.io/domusvox-registry"];

/**
 * Archives published earlier keep their path, but the catalogue now lives at
 * SITE, and DomusVox only accepts archives below the catalogue's site.
 */
export function currentUrl(url) {
  if (typeof url !== "string") return url;
  for (const old of OLD_SITES) if (url.startsWith(`${old}/`)) return SITE + url.slice(old.length);
  return url;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/** A plain, accessible page listing the packages. */
export function indexHtml(catalog) {
  const rows = catalog.packages
    .map((p) => {
      const v = p.versions.find((x) => x.version === p.latest);
      return `<tr><th scope="row">${escapeHtml(p.name.en)}<br><span lang="de">${escapeHtml(p.name.de ?? "")}</span></th><td><code>${escapeHtml(p.id)}</code></td><td>${escapeHtml(p.latest)}</td><td>${escapeHtml(p.kind)}</td><td>${v.elements ?? 0}</td><td>${escapeHtml(p.licence)}${p.attribution ? `<br>${escapeHtml(p.attribution)}` : ""}</td><td><a href="${escapeHtml(v.url)}">Download (${Math.ceil(v.size.download / 1024)} KB)</a></td></tr>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DomusVox packages</title>
<style>
:root { color-scheme: light dark; font-family: system-ui, sans-serif; line-height: 1.5; }
body { margin: 0 auto; max-width: 70rem; padding: 1rem; }
table { border-collapse: collapse; width: 100%; }
th, td { text-align: left; vertical-align: top; padding: 0.5rem; border-bottom: 1px solid #8888; }
a { color: inherit; }
.wrap { overflow-x: auto; }
</style>
</head>
<body>
<header>
<h1>DomusVox packages</h1>
<p>Furniture, building elements and materials for <a href="https://github.com/motom001/domusvox">DomusVox</a>. DomusVox installs them under Workbench, Packages. Machine-readable catalogue: <a href="catalog.json">catalog.json</a>. All models to look at and take (CC0): <a href="gallery/">model gallery</a>. State: <time datetime="${escapeHtml(catalog.created)}">${escapeHtml(catalog.created)}</time>.</p>
</header>
<main>
<div class="wrap">
<table>
<caption>${catalog.packages.length} package(s)</caption>
<thead><tr><th scope="col">Name</th><th scope="col">Id</th><th scope="col">Version</th><th scope="col">Kind</th><th scope="col">Elements</th><th scope="col">Licence</th><th scope="col">Archive</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
</div>
</main>
</body>
</html>
`;
}

async function main() {
  const args = process.argv.slice(2);
  const siteArg = args.indexOf("--site");
  const site = resolve(siteArg >= 0 ? args[siteArg + 1] : join(root, "site"));
  const dryRun = args.includes("--dry-run");
  const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  const corrected = applyCorrections(publishedVersions(site), readJson(join(root, "corrections.json")));
  for (const error of corrected.errors) console.log(`error    ${error}`);
  const versions = corrected.versions;
  const known = new Map(versions.map((v) => [`${v.id}@${v.version}`, v]));
  let failed = corrected.errors.length > 0;
  let added = 0;

  for (const dir of packageDirs()) {
    const result = await checkPackage(dir);
    if (result.errors.length) {
      console.log(`error    ${dir}: does not pass the check; run npm run check`);
      failed = true;
      continue;
    }
    const m = result.manifest;
    const archive = packArchive(dir, m.id);
    if (archive.length > LIMITS.archive) {
      console.log(`error    ${m.id}: archive larger than ${LIMITS.archive} bytes`);
      failed = true;
      continue;
    }
    const hash = sha256(archive);
    const existing = known.get(`${m.id}@${m.version}`);
    if (existing) {
      if (existing.sha256 !== hash) {
        console.log(`error    ${m.id} ${m.version} is already published with other content; raise the version`);
        failed = true;
      } else console.log(`same     ${m.id} ${m.version}`);
      continue;
    }
    const newer = versions.filter((v) => v.id === m.id && semver.gte(v.version, m.version));
    if (newer.length) {
      console.log(`error    ${m.id} ${m.version} is lower than the published ${newer[0].version}`);
      failed = true;
      continue;
    }
    const file = `${m.id}-${m.version}.zip`;
    const entry = {
      id: m.id,
      publisher: m.publisher,
      kind: m.kind,
      version: m.version,
      name: m.name,
      description: m.description,
      licence: m.licence,
      ...(m.attribution ? { attribution: m.attribution } : {}),
      authors: m.authors,
      domusvox: m.domusvox,
      dependencies: m.dependencies ?? {},
      extends: m.extends ?? null,
      replaces: m.replaces ?? {},
      network: m.network ?? [],
      regions: m.regions ?? ["*"],
      elements: result.elements?.elements?.length ?? 0,
      size: { download: archive.length, unpacked: result.unpacked },
      sha256: hash,
      url: `${SITE}/packages/${m.id}/${file}`,
      published: now,
    };
    console.log(`new      ${m.id} ${m.version} ${hash}`);
    added += 1;
    versions.push(entry);
    if (!dryRun) {
      mkdirSync(join(site, "packages", m.id), { recursive: true });
      writeFileSync(join(site, "packages", m.id, file), archive);
      writeFileSync(join(site, "packages", m.id, `${m.version}.json`), `${JSON.stringify(entry, null, 2)}\n`);
    }
  }
  if (failed) {
    process.exitCode = 1;
    return;
  }
  if (dryRun) {
    console.log(`dry run: ${added} new version(s), nothing written`);
    return;
  }
  // Without a new version the catalogue keeps its time, so nothing changes.
  const previous = join(site, "catalog.json");
  const created = added === 0 && existsSync(previous) ? readJson(previous).created : now;
  const catalog = catalogFrom(versions, created);
  mkdirSync(join(site, "schema"), { recursive: true });
  copyFileSync(join(root, "schema/manifest.schema.json"), join(site, "schema/manifest-1.json"));
  copyFileSync(join(root, "schema/elements.schema.json"), join(site, "schema/elements-1.json"));
  writeFileSync(join(site, "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`);
  writeFileSync(join(site, "index.html"), indexHtml(catalog));
  writeFileSync(join(site, ".nojekyll"), "");
  // The model gallery shows what is in the repository now, for anyone to take.
  const entries = galleryEntries(packageDirs());
  const zip = galleryArchive(entries);
  // Rebuilt every time, so models taken out of a package leave the gallery too.
  rmSync(join(site, "gallery"), { recursive: true, force: true });
  mkdirSync(join(site, "gallery", "previews"), { recursive: true });
  writeFileSync(join(site, "gallery", GALLERY_ZIP), zip);
  for (const e of entries) {
    for (const f of [...e.models, ...(e.symbol ? [e.symbol] : [])]) {
      const target = join(site, "gallery", "files", e.package, f.path);
      mkdirSync(join(target, ".."), { recursive: true });
      copyFileSync(f.source, target);
    }
    for (const p of [e.preview, e.previewOpen].filter(Boolean)) copyFileSync(join(root, p), join(site, p));
  }
  // openPlan3D's own objects, to see everything in one place (not in the ZIP).
  const openPlan = openPlanEntries();
  for (const e of openPlan) {
    const target = join(site, "gallery", "openplan3d", e.model);
    mkdirSync(join(target, ".."), { recursive: true });
    copyFileSync(e.source, target);
    for (const p of [e.preview, e.previewOpen].filter(Boolean)) copyFileSync(join(root, p), join(site, p));
  }
  copyFileSync(join(root, "tools", "gallery-viewer.js"), join(site, "gallery", "viewer.js"));
  writeFileSync(join(site, "gallery", "index.html"), galleryHtml(entries, zip.length, openPlan));
  console.log(`catalogue written: ${catalog.packages.length} package(s), ${added} new version(s)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
