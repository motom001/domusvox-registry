import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zFighting } from "../tools/models/zfight.mjs";

const root = new URL("..", import.meta.url).pathname;

for (const name of ["furniture_home", "electrical", "appliances", "building_services", "solar", "garden", "seasonal", "workshop", "safety"]) {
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
      if (element.build) same(element.build({ w, h, d }).fit(element.size).toGlb(element.key), `models/${file}.glb`, element.key);
      for (const v of element.variants ?? []) {
        same(v.build({ w, h, d }).fit(element.size).toGlb(`${element.key}.${v.key}`), `models/${file}-${v.key.replaceAll("_", "-")}.glb`, `${element.key}.${v.key}`);
      }
    }
  });
}

/** The bounds of a GLB from its POSITION accessors. */
function bounds(buffer) {
  const json = JSON.parse(buffer.subarray(20, 20 + buffer.readUInt32LE(12)).toString("utf8"));
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  // Moving parts are child nodes moved to their hinge; they rest closed (no rotation).
  for (const node of json.nodes) {
    const t = node.translation ?? [0, 0, 0];
    for (const p of node.mesh === undefined ? [] : json.meshes[node.mesh].primitives) {
      const a = json.accessors[p.attributes.POSITION];
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], a.min[i] + t[i]);
        max[i] = Math.max(max[i], a.max[i] + t[i]);
      }
    }
  }
  return { min, max };
}

for (const name of ["furniture_home", "electrical", "appliances", "building_services", "solar", "garden", "seasonal", "workshop", "safety"]) {
  test(`${name}: every model fills its element's size, centred on the floor, within 5 mm`, () => {
    const { elements } = JSON.parse(readFileSync(`${root}packages/${name}/elements.json`, "utf8"));
    for (const e of elements) {
      for (const model of new Set([e.model, ...(e.variants ?? []).map((v) => v.model)])) {
        const { min, max } = bounds(readFileSync(`${root}packages/${name}/${model}`));
        const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
        const want = [e.size.width, e.size.height, e.size.depth];
        for (let i = 0; i < 3; i++) assert.ok(Math.abs(size[i] - want[i]) < 0.005, `${model}: axis ${i} is ${size[i]}, not ${want[i]}`);
        assert.ok(Math.abs(min[1]) < 0.003 && Math.abs(min[0] + max[0]) < 0.01 && Math.abs(min[2] + max[2]) < 0.01, `${model}: not centred on the floor`);
      }
    }
  });
}

// Faces of different materials in one plane flicker in a viewer ("z-fighting"), as the
// light ring on the smart speaker did. Optional parts that replace each other may overlap.
for (const name of ["furniture_home", "electrical", "appliances", "building_services", "solar", "garden", "seasonal", "workshop", "safety"]) {
  test(`${name}: no two materials share a surface`, async () => {
    const { elements } = await import(`../tools/models/${name}.mjs`);
    for (const element of elements) {
      const optional = new Set((element.optional ?? []).map((o) => o.node));
      const { width: w, height: h, depth: d } = element.size;
      const builds = element.variants ? element.variants.map((v) => [`${element.key}.${v.key}`, v.build]) : element.build ? [[element.key, element.build]] : [];
      for (const [what, build] of builds) {
        const clash = zFighting(build({ w, h, d }).fit(element.size)).filter(([a, b]) => !(optional.has(a.part) && optional.has(b.part) && a.part !== b.part));
        assert.equal(clash.length, 0, `${what}: ${clash.slice(0, 3).map(([a, b]) => `${a.mat}${a.part ? "@" + a.part : ""} / ${b.mat}${b.part ? "@" + b.part : ""}`).join(", ")}`);
      }
    }
  });
}
