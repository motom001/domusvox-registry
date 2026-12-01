import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, cpSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSvg, checkGlb, imageSize, checkPackage } from "../tools/check.mjs";
import { packArchive, sha256, catalogFrom } from "../tools/build.mjs";
import { galleryArchive, galleryEntries, galleryHtml, openPlanEntries, PLAN_SYMBOLS } from "../tools/gallery.mjs";
import { packageDirs } from "../tools/check.mjs";
import { CATEGORIES, PLACEMENTS, SCAN_CATEGORIES, LICENCES, KINDS, CONTENT_LICENCES } from "../tools/rules.mjs";

const root = new URL("..", import.meta.url).pathname;
const manifestSchema = JSON.parse(readFileSync(join(root, "schema/manifest.schema.json"), "utf8"));
const elementsSchema = JSON.parse(readFileSync(join(root, "schema/elements.schema.json"), "utf8"));

/** A minimal GLB with one triangle mesh of the given index count. */
function glb(json) {
  const text = Buffer.from(JSON.stringify(json));
  const padded = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const header = Buffer.alloc(20);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(20 + padded.length, 8);
  header.writeUInt32LE(padded.length, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  return Buffer.concat([header, padded]);
}

function fixture() {
  const dir = join(mkdtempSync(join(tmpdir(), "dvreg-")), "basis");
  cpSync(join(root, "packages/basis"), dir, { recursive: true });
  return dir;
}

test("schemas list the same values as the rules", () => {
  const el = elementsSchema.$defs.element.properties;
  assert.deepEqual(el.category.enum, CATEGORIES);
  assert.deepEqual(el.placement.properties.rule.enum, PLACEMENTS);
  assert.deepEqual(el.scanCategories.items.enum, SCAN_CATEGORIES);
  assert.deepEqual(el.licence.enum, CONTENT_LICENCES);
  assert.deepEqual(manifestSchema.properties.licence.enum, LICENCES);
  assert.deepEqual(manifestSchema.properties.kind.enum, KINDS);
});

test("plan symbols allow shapes only", () => {
  assert.deepEqual(checkSvg('<svg viewBox="0 0 1 1"><path d="M0 0L1 1"/></svg>'), []);
  assert.ok(checkSvg("<svg><script>alert(1)</script></svg>").some((p) => p.includes("<script>")));
  assert.ok(checkSvg('<svg onload="x()"></svg>').some((p) => p.includes("onload")));
  assert.ok(checkSvg('<svg><a href="https://example.org"><rect/></a></svg>').length > 0);
  assert.ok(checkSvg("<svg><foreignObject/></svg>").length > 0);
  assert.ok(checkSvg('<svg><rect fill="url(#x)"/></svg>').length > 0);
  assert.ok(checkSvg('<svg><rect style="fill:red"/></svg>').length > 0);
  assert.ok(checkSvg("<!DOCTYPE svg [<!ENTITY x 'y'>]><svg/>").length > 0);
});

test("models must be light and self-contained", () => {
  const mesh = (count) => ({
    asset: { version: "2.0" },
    accessors: [{ count, componentType: 5123, type: "SCALAR" }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 0 }] }],
  });
  assert.deepEqual(checkGlb(glb(mesh(300))), []);
  assert.ok(checkGlb(glb(mesh(30000))).some((p) => p.includes("triangles")));
  assert.deepEqual(checkGlb(glb(mesh(30000)), 50000), [], "detailed models have a larger budget");
  assert.ok(checkGlb(glb({ ...mesh(3), buffers: [{ uri: "x.bin", byteLength: 4 }] })).length > 0);
  assert.ok(checkGlb(Buffer.from("not a model")).length > 0);
});

test("image size from PNG and JPEG headers", () => {
  const png = Buffer.alloc(32);
  png.writeUInt32BE(0x89504e47, 0);
  png.writeUInt32BE(640, 16);
  png.writeUInt32BE(480, 20);
  assert.deepEqual(imageSize(png), { width: 640, height: 480 });
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0xe0, 0x02, 0x80, 0, 0, 0, 0, 0]);
  assert.deepEqual(imageSize(jpeg), { width: 640, height: 480 });
});

test("the basis package passes", async () => {
  const result = await checkPackage(join(root, "packages/basis"));
  assert.deepEqual(result.errors, []);
  assert.equal(result.manifest.id, "basis");
});

test("forbidden files, licences and broken references are found", async () => {
  const dir = fixture();
  writeFileSync(join(dir, "run.js"), "alert(1)");
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  manifest.licence = "CC-BY-NC-4.0";
  manifest.network = ["example.org"];
  writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest));
  const elements = JSON.parse(readFileSync(join(dir, "elements.json"), "utf8"));
  elements.elements[0].symbol = "symbols/missing.svg";
  elements.elements.push({ ...elements.elements[1] });
  writeFileSync(join(dir, "elements.json"), JSON.stringify(elements));
  mkdirSync(join(dir, "models"));
  writeFileSync(join(dir, "models/x.glb"), "nope");
  const { errors } = await checkPackage(dir);
  const text = errors.join("\n");
  assert.match(text, /run\.js: file type not allowed/);
  assert.match(text, /licence/);
  assert.match(text, /network/);
  assert.match(text, /missing\.svg is missing/);
  assert.match(text, /used twice/);
  assert.match(text, /x\.glb: not a GLB file/);
});

test("a detailed model needs a light one and lives under models/detailed/", async () => {
  const dir = fixture();
  const elements = JSON.parse(readFileSync(join(dir, "elements.json"), "utf8"));
  elements.elements[0].modelDetailed = "models/detailed/door.glb";
  elements.elements[0].modelFit = "stretch";
  elements.elements[1].model = "models/detailed/door.glb";
  writeFileSync(join(dir, "elements.json"), JSON.stringify(elements));
  const { errors } = await checkPackage(dir);
  const text = errors.join("\n");
  assert.match(text, /modelDetailed needs a light model/);
  assert.match(text, /model must be the light one/);
  assert.match(text, /door\.glb is missing/);
});

test("moving parts must be nodes of the model (#213)", async () => {
  const dir = join(mkdtempSync(join(tmpdir(), "dvreg-")), "furniture_home");
  cpSync(join(root, "packages/furniture_home"), dir, { recursive: true });
  const elements = JSON.parse(readFileSync(join(dir, "elements.json"), "utf8"));
  const stove = elements.elements.find((e) => e.key === "wood_stove");
  assert.ok((await checkPackage(dir)).errors.length === 0);
  stove.moving[0].node = "lid";
  stove.moving.push({ ...stove.moving[1] });
  stove.moving.push({ node: "ash_drawer", names: { en: "x", de: "x" }, motion: "lift", axis: "y", open: 9 });
  writeFileSync(join(dir, "elements.json"), JSON.stringify(elements));
  const text = (await checkPackage(dir)).errors.join("\n");
  assert.match(text, /moving part "lid" is not a node in models\/wood-stove\.glb/);
  assert.match(text, /each motion once/);
  assert.match(text, /slides 9 m; at most 5 m/);
});

test("archives are the same for the same files", () => {
  const a = packArchive(join(root, "packages/basis"), "basis");
  const b = packArchive(fixture(), "basis");
  assert.equal(sha256(a), sha256(b));
});

test("the catalogue lists the newest stable version first", () => {
  const base = { id: "x", publisher: "domusvox", kind: "elements", name: { en: "X", de: "X" }, size: { download: 1, unpacked: 1 } };
  const catalog = catalogFrom(
    [
      { ...base, version: "1.0.0" },
      { ...base, version: "1.2.0" },
      { ...base, version: "2.0.0-beta.1" },
    ],
    "2026-12-01T00:00:00Z",
  );
  assert.equal(catalog.format, 1);
  assert.equal(catalog.packages[0].latest, "1.2.0");
  assert.deepEqual(
    catalog.packages[0].versions.map((v) => v.version),
    ["2.0.0-beta.1", "1.2.0", "1.0.0"],
  );
});

test("the template passes once copied to its folder name", async () => {
  const dir = join(mkdtempSync(join(tmpdir(), "dvreg-")), "my_package");
  cpSync(join(root, "template"), dir, { recursive: true });
  const { errors } = await checkPackage(dir);
  assert.deepEqual(errors, []);
});

test("the gallery lists every CC0 model with a preview, and its ZIP is the same each time", () => {
  const entries = galleryEntries(packageDirs());
  assert.ok(entries.length > 0);
  for (const e of entries) {
    assert.ok(e.preview, `${e.package}:${e.key} has no preview; run npm run previews`);
    if (e.moving.length) assert.ok(e.previewOpen, `${e.package}:${e.key} has no open preview`);
  }
  const zip = galleryArchive(entries);
  assert.equal(sha256(zip), sha256(galleryArchive(entries)));
  const html = galleryHtml(entries, zip.length);
  assert.match(html, /CC0 1\.0/);
  assert.match(html, /files\/furniture_home\/models\/wood-stove\.glb/);
  assert.match(html, /<dialog id="viewer"/);
  const data = JSON.parse(html.match(/<script type="application\/json" id="models">(.*?)<\/script>/s)[1]);
  assert.equal(data.length, entries.length);
  assert.ok(data.some((d) => d.optional.length), "an element with optional parts");
});

test("openPlan3D's own objects come with a model and a preview", () => {
  const openPlan = openPlanEntries();
  assert.ok(openPlan.length > 100);
  for (const e of openPlan) {
    assert.ok(existsSync(e.source), `${e.id}: model missing`);
    if (e.size.height === 0) {
      // plan symbols only: drawn as SVG on the page, and a DomusVox element models them in 3D
      const plan = PLAN_SYMBOLS[e.id];
      assert.ok(plan, `${e.id}: flat plan symbol without an SVG in PLAN_SYMBOLS`);
      const [pkg, key] = plan.twin.split(":");
      assert.ok(galleryEntries(packageDirs()).some((t) => t.package === pkg && t.key === key), `${e.id}: ${plan.twin} does not exist`);
      continue;
    }
    assert.ok(e.preview, `${e.id}: no preview; run npm run previews`);
  }
});
