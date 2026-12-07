// Checks that every package can be read by the oldest DomusVox it claims to
// work with ("domusvox" in manifest.json). DomusVox refuses an archive whose
// elements it does not understand, e.g. a category it does not know yet, and
// then says the package did not pass its check. So the package is read here
// with the package reader of that very DomusVox release (@domusvox/core on npm).
// Usage: node tools/compat.mjs [packages/<id> ...]

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import semver from "semver";
import { packageDirs } from "./check.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const CORE = "@domusvox/core";
const cache = join(root, ".cache", "domusvox-core");

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function npm(args) {
  return execFileSync("npm", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

/** Published versions of @domusvox/core and its next pre-release. */
export function coreVersions() {
  const info = JSON.parse(npm(["view", CORE, "versions", "dist-tags", "--json"]));
  return { versions: info.versions ?? [], next: info["dist-tags"]?.next };
}

/**
 * The DomusVox release a range starts with: the oldest released version that
 * fits, or, when none is released yet, the newest pre-release of the version
 * the range starts at (the check then warns).
 */
export function oldestFitting(range, { versions, next }) {
  const stable = versions.filter((v) => !semver.prerelease(v)).sort(semver.compare);
  const found = stable.find((v) => semver.satisfies(v, range));
  if (found) return { version: found, preRelease: false };
  const min = semver.minVersion(range);
  if (next && min && semver.gte(semver.coerce(next), min)) return { version: next, preRelease: true };
  return undefined;
}

/** Loads the package reader of one @domusvox/core version (cached under .cache/). */
export async function loadReader(version) {
  const dir = join(cache, version);
  const entry = join(dir, "package", "dist", "index.js");
  if (!existsSync(entry)) {
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    npm(["pack", `${CORE}@${version}`, "--pack-destination", dir, "--silent"]);
    const tgz = readdirSync(dir).find((f) => f.endsWith(".tgz"));
    execFileSync("tar", ["-xzf", join(dir, tgz), "-C", dir]);
  }
  const core = await import(pathToFileURL(entry).href);
  return typeof core.parseElementPackage === "function" ? core : undefined;
}

/** What the given DomusVox reader finds wrong with a package; empty when it reads it. */
export function readerProblems(core, manifest, elements) {
  try {
    core.parsePackageManifest(manifest);
    core.parseElementPackage(manifest, elements);
    return [];
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error);
    return text
      .split("\n")
      .map((line) => line.replace(/^- /, "").trim())
      .filter((line) => line && !line.endsWith(":"));
  }
}

/** Checks one package folder; returns errors and warnings as text. */
export async function checkCompat(dir, versions, readers = new Map()) {
  const errors = [];
  const warnings = [];
  const manifest = readJson(join(dir, "manifest.json"));
  const range = manifest.domusvox;
  const target = oldestFitting(range, versions);
  if (!target) {
    errors.push(`no DomusVox fits domusvox "${range}" (newest is ${versions.versions.at(-1)})`);
    return { manifest, errors, warnings };
  }
  if (!readers.has(target.version)) readers.set(target.version, await loadReader(target.version));
  const core = readers.get(target.version);
  if (!core) {
    errors.push(
      `DomusVox ${target.version} cannot install packages yet, but domusvox "${range}" includes it; raise domusvox to the first release that can (see RULES.md)`,
    );
    return { manifest, errors, warnings };
  }
  if (target.preRelease) {
    warnings.push(`DomusVox ${semver.minVersion(range)} is not released yet; read with the pre-release ${target.version}`);
  }
  const elementsPath = manifest.content?.elements;
  const elements = elementsPath ? readJson(join(dir, elementsPath)) : undefined;
  for (const problem of readerProblems(core, manifest, elements)) {
    errors.push(
      `DomusVox ${target.version} (the oldest that domusvox "${range}" allows) refuses it: ${problem}. Raise domusvox to the first release that knows this, and the version of the package`,
    );
  }
  return { manifest, errors, warnings, checkedWith: target.version };
}

async function main() {
  const dirs = packageDirs(process.argv.slice(2));
  const versions = coreVersions();
  const readers = new Map();
  let failed = 0;
  for (const dir of dirs) {
    const label = relative(root, dir) || dir;
    const result = await checkCompat(dir, versions, readers);
    for (const warning of result.warnings) console.log(`warning  ${label}: ${warning}`);
    for (const error of result.errors) console.log(`error    ${label}: ${error}`);
    if (result.errors.length) failed += 1;
    else console.log(`ok       ${label} ${result.manifest.version} reads in DomusVox ${result.checkedWith}`);
  }
  console.log(`${dirs.length} package(s) checked against the oldest DomusVox they allow, ${failed} with errors`);
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
