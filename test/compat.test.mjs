import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyCorrections } from "../tools/build.mjs";
import { oldestFitting, readerProblems } from "../tools/compat.mjs";

const root = new URL("..", import.meta.url).pathname;
const npm = { versions: ["0.3.0", "0.4.0-next.343", "0.4.0", "0.4.1"], next: "0.5.0-next.12" };

test("the oldest released DomusVox a range allows", () => {
  assert.deepEqual(oldestFitting(">=0.3.0", npm), { version: "0.3.0", preRelease: false });
  assert.deepEqual(oldestFitting(">=0.4.0", npm), { version: "0.4.0", preRelease: false });
  assert.deepEqual(oldestFitting("^0.4.1", npm), { version: "0.4.1", preRelease: false });
});

test("a range nobody has released yet is read with the next pre-release", () => {
  assert.deepEqual(oldestFitting(">=0.5.0", npm), { version: "0.5.0-next.12", preRelease: true });
  assert.equal(oldestFitting(">=0.6.0", npm), undefined);
});

test("what the reader refuses comes back line by line", () => {
  const core = {
    parsePackageManifest() {},
    parseElementPackage() {
      throw new Error("Invalid elements.json:\n- elements[3].category must be one of door, other");
    },
  };
  assert.deepEqual(readerProblems(core, {}, {}), ["elements[3].category must be one of door, other"]);
  assert.deepEqual(readerProblems({ parsePackageManifest() {}, parseElementPackage() {} }, {}, {}), []);
});

const published = [
  { id: "building_services", version: "1.5.0", domusvox: ">=0.3.0" },
  { id: "basis", version: "1.0.1", domusvox: ">=0.3.0" },
];

test("a correction narrows the DomusVox range of a published version", () => {
  const fix = { building_services: { "1.5.0": { domusvox: ">=0.4.0", reason: "ventilation" } } };
  const { versions, errors } = applyCorrections(published, fix);
  assert.deepEqual(errors, []);
  assert.equal(versions[0].domusvox, ">=0.4.0");
  assert.equal(versions[1].domusvox, ">=0.3.0");
  assert.equal(published[0].domusvox, ">=0.3.0", "the input stays as it is");
});

test("a correction may not widen the range, change other fields or name unknown versions", () => {
  const { errors } = applyCorrections(published, {
    building_services: {
      "1.5.0": { domusvox: ">=0.2.0", reason: "x" },
      "9.9.9": { domusvox: ">=0.4.0", reason: "x" },
    },
    basis: { "1.0.1": { domusvox: ">=0.4.0", sha256: "00", reason: "x" } },
  });
  assert.equal(errors.length, 3);
  assert.match(errors.join("\n"), /narrower/);
  assert.match(errors.join("\n"), /not published/);
  assert.match(errors.join("\n"), /only domusvox/);
});

test("corrections.json is well formed", () => {
  const corrections = JSON.parse(readFileSync(`${root}corrections.json`, "utf8"));
  for (const [id, byVersion] of Object.entries(corrections)) {
    if (id.startsWith("$")) continue;
    for (const fix of Object.values(byVersion)) {
      assert.equal(typeof fix.reason, "string");
      assert.equal(typeof fix.domusvox, "string");
    }
  }
});
