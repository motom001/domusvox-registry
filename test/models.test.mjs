import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("..", import.meta.url).pathname;

for (const name of ["furniture_home", "electrical"]) {
  test(`${name}: own models match their source in tools/models`, async () => {
    const { manifest, elements } = await import(`../tools/models/${name}.mjs`);
    const built = JSON.parse(readFileSync(`${root}packages/${manifest.id}/elements.json`, "utf8"));
    assert.deepEqual(
      built.elements.map((e) => e.key),
      elements.map((e) => e.key),
    );
    const same = (bytes, path, what) =>
      assert.ok(Buffer.from(bytes).equals(readFileSync(`${root}packages/${manifest.id}/${path}`)), `${what}: run node tools/models/build.mjs ${name}`);
    for (const element of elements) {
      const { width: w, height: h, depth: d } = element.size;
      const file = element.key.replaceAll("_", "-");
      if (element.build) same(element.build({ w, h, d }).toGlb(element.key), `models/${file}.glb`, element.key);
      for (const v of element.variants ?? []) {
        same(v.build({ w, h, d }).toGlb(`${element.key}.${v.key}`), `models/${file}-${v.key.replaceAll("_", "-")}.glb`, `${element.key}.${v.key}`);
      }
    }
  });
}
