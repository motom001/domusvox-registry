import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { catalogFrom } from "../tools/build.mjs";
import { packageDirs } from "../tools/check.mjs";
import { writePages } from "../tools/site/pages.mjs";
import { TEXTS, detail, find } from "../tools/site/render.mjs";

/** A catalogue as the build writes it, made from the manifests in the repository. */
function catalogue() {
  const versions = packageDirs().map((dir) => {
    const m = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
    return {
      id: m.id,
      publisher: m.publisher,
      kind: m.kind,
      version: m.version,
      name: m.name,
      description: m.description,
      licence: m.licence,
      authors: m.authors,
      domusvox: m.domusvox,
      dependencies: {},
      network: m.network ?? [],
      elements: 0,
      size: { download: 2048, unpacked: 4096 },
      sha256: "0".repeat(64),
      url: `https://registry.domusvox.de/packages/${m.id}/${m.id}-${m.version}.zip`,
      published: "2026-01-01T00:00:00Z",
    };
  });
  return catalogFrom(versions, "2026-01-01T00:00:00Z");
}

const site = mkdtempSync(join(tmpdir(), "dvreg-site-"));
const data = writePages(site, catalogue(), packageDirs());

function shape(value) {
  if (typeof value === "function") return "function";
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((k) => [k, shape(value[k])]));
  return typeof value;
}

test("English and German texts have the same keys", () => {
  assert.deepEqual(shape(TEXTS.de), shape(TEXTS.en));
});

test("every category and placement has a text in both languages", () => {
  for (const el of data.elements) {
    for (const t of Object.values(TEXTS)) {
      assert.ok(t.categories[el.category], `${el.id}: category ${el.category} in ${t.lang}`);
      if (el.rule) assert.ok(t.rules[el.rule], `${el.id}: placement ${el.rule} in ${t.lang}`);
    }
  }
});

test("catalogue and package pages exist in both languages", () => {
  for (const path of ["index.html", "de/index.html", "search.json", "assets/registry.js", "assets/render.js", "assets/ui/web.css"]) {
    assert.ok(existsSync(join(site, path)), path);
  }
  for (const p of data.packages) {
    for (const lang of ["", "de/"]) {
      const html = readFileSync(join(site, lang, "packages", p.id, "index.html"), "utf8");
      assert.match(html, new RegExp(`<html lang="${lang ? "de" : "en"}">`));
      assert.equal(html.match(/<h1\b/g)?.length, 1, `${lang}${p.id}: one heading`);
      assert.match(html, /data-detail/);
      assert.match(html, /aria-current="page"/);
    }
  }
});

test("pictures and symbols the pages point to are in the site or the gallery", () => {
  for (const el of data.elements) {
    if (el.symbol) assert.ok(existsSync(join(site, el.symbol)), el.symbol);
    if (el.preview) assert.ok(existsSync(new URL(`../${el.preview}`, import.meta.url)), el.preview);
  }
});

test("the search finds elements by German and English words", () => {
  const lamps = find(data.elements, data.packages, "lamp");
  assert.ok(lamps.length > 3);
  const warm = find(data.elements, data.packages, "wärme");
  assert.ok(warm.some((el) => el.category === "heating"));
  assert.deepEqual(find(data.elements, data.packages, "  "), []);
  assert.deepEqual(find(data.elements, data.packages, "zzzz-nothing"), []);
});

test("the chosen element escapes its texts", () => {
  const el = { ...data.elements[0], name: { en: "<b>x</b>", de: "<b>x</b>" } };
  const html = detail(TEXTS.en, el, data.packages[0], { showPackage: true });
  assert.ok(!html.includes("<b>x</b>"));
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});

test("pages carry no personal data", () => {
  const text = ["index.html", "de/index.html", "search.json"].map((p) => readFileSync(join(site, p), "utf8")).join("\n");
  assert.doesNotMatch(text, /[\w.+-]+@[\w-]+\.[\w.]+/);
  assert.doesNotMatch(text, /gh[pousr]_[A-Za-z0-9]{20,}/);
});

test("every page links to the Impressum and the privacy notice of www.domusvox.de", () => {
  for (const path of ["index.html", "de/index.html", "packages/garden/index.html", "de/packages/garden/index.html"]) {
    const html = readFileSync(join(site, path), "utf8");
    assert.match(html, /href="https:\/\/www\.domusvox\.de\/impressum\/"/, path);
    assert.match(html, /href="https:\/\/www\.domusvox\.de\/datenschutz\/"/, path);
  }
});
