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
    for (const element of elements.filter((e) => e.build)) {
      const { width: w, height: h, depth: d } = element.size;
      const bytes = element.build({ w, h, d }).toGlb(element.key);
      const file = readFileSync(`${root}packages/${manifest.id}/models/${element.key.replaceAll("_", "-")}.glb`);
      assert.ok(Buffer.from(bytes).equals(file), `${element.key}: run node tools/models/build.mjs ${name}`);
    }
  });
}
