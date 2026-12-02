// Checks every package under packages/ (or the folders given as arguments)
// against RULES.md: schema, licences, allowed files, safe SVG, light glTF.
// Usage: node tools/check.mjs [packages/<id> ...]

import { readFileSync, readdirSync, lstatSync, existsSync } from "node:fs";
import { join, extname, relative, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import semver from "semver";
import {
  ALLOWED_EXTENSIONS,
  ALLOWED_PLAIN_FILES,
  LIMITS,
  REQUIRED_FILES,
  SVG_ELEMENTS,
} from "./rules.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validateManifest = ajv.compile(readJson(join(root, "schema/manifest.schema.json")));
const validateElements = ajv.compile(readJson(join(root, "schema/elements.schema.json")));

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function schemaErrors(validate, where) {
  return (validate.errors ?? []).map((e) => `${where}${e.instancePath || "/"}: ${e.message}`);
}

/** All files of a package, relative paths; symlinks and other oddities are errors. */
export function listFiles(dir, errors) {
  const files = [];
  const walk = (current) => {
    for (const name of readdirSync(current).sort()) {
      const path = join(current, name);
      const rel = relative(dir, path).split("\\").join("/");
      const stat = lstatSync(path);
      if (stat.isSymbolicLink()) errors.push(`${rel}: symbolic links are not allowed`);
      else if (stat.isDirectory()) walk(path);
      else if (stat.isFile()) files.push({ rel, size: stat.size });
      else errors.push(`${rel}: not a regular file`);
    }
  };
  walk(dir);
  return files;
}

/** Plan symbols: only shapes and grouping, no scripts, links, text or external references. */
export function checkSvg(text) {
  const problems = [];
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) problems.push("no DOCTYPE or entities");
  if (/<\?xml-stylesheet/i.test(text)) problems.push("no stylesheets");
  for (const match of text.matchAll(/<\s*([A-Za-z][\w:.-]*)/g)) {
    const tag = match[1];
    if (!SVG_ELEMENTS.includes(tag)) problems.push(`element <${tag}> is not allowed`);
  }
  for (const match of text.matchAll(/\s([A-Za-z_:][\w:.-]*)\s*=/g)) {
    const attr = match[1].toLowerCase();
    if (attr.startsWith("on")) problems.push(`event attribute ${attr} is not allowed`);
    if (attr === "href" || attr === "xlink:href" || attr === "src") problems.push(`attribute ${attr} is not allowed`);
    if (attr === "style") problems.push("style attributes are not allowed; use presentation attributes");
  }
  if (/url\s*\(/i.test(text)) problems.push("url() references are not allowed");
  if (/javascript:/i.test(text)) problems.push("javascript: is not allowed");
  return [...new Set(problems)];
}

/** Reads the JSON chunk of a GLB file. */
export function readGlbJson(buffer) {
  if (buffer.length < 20 || buffer.readUInt32LE(0) !== 0x46546c67) throw new Error("not a GLB file");
  if (buffer.readUInt32LE(4) !== 2) throw new Error("only glTF 2.0 is allowed");
  const length = buffer.readUInt32LE(12);
  if (buffer.readUInt32LE(16) !== 0x4e4f534a) throw new Error("first chunk is not JSON");
  return JSON.parse(buffer.subarray(20, 20 + length).toString("utf8"));
}

/**
 * Light models only: no external files, a triangle budget for the tablet
 * (a larger one for detailed desktop models).
 */
/** Material names of a GLB, for colour slots. */
export function glbMaterials(buffer) {
  try {
    const length = buffer.readUInt32LE(12);
    const json = JSON.parse(buffer.subarray(20, 20 + length).toString("utf8"));
    return (json.materials ?? []).map((m) => m.name);
  } catch {
    return [];
  }
}

/** Names of the nodes in a GLB (moving parts are named nodes). */
export function glbNodes(buffer) {
  try {
    const length = buffer.readUInt32LE(12);
    const json = JSON.parse(buffer.subarray(20, 20 + length).toString("utf8"));
    return (json.nodes ?? []).map((n) => n.name).filter(Boolean);
  } catch {
    return [];
  }
}

export function checkGlb(buffer, maxTriangles = LIMITS.triangles) {
  const problems = [];
  let gltf;
  try {
    gltf = readGlbJson(buffer);
  } catch (error) {
    return [String(error.message)];
  }
  for (const item of [...(gltf.buffers ?? []), ...(gltf.images ?? [])]) {
    if (item.uri !== undefined) problems.push("models must not reference files or data URIs; embed everything in the GLB");
  }
  if ((gltf.extensionsUsed ?? []).length > 0) {
    const allowed = ["KHR_materials_unlit", "KHR_texture_transform", "KHR_mesh_quantization"];
    for (const ext of gltf.extensionsUsed) if (!allowed.includes(ext)) problems.push(`extension ${ext} is not allowed yet`);
  }
  let triangles = 0;
  for (const mesh of gltf.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      const mode = primitive.mode ?? 4;
      const count =
        primitive.indices !== undefined
          ? gltf.accessors?.[primitive.indices]?.count
          : gltf.accessors?.[primitive.attributes?.POSITION]?.count;
      if (typeof count !== "number") continue;
      triangles += mode === 4 ? count / 3 : mode === 5 || mode === 6 ? Math.max(0, count - 2) : 0;
    }
  }
  if (triangles > maxTriangles) problems.push(`${Math.round(triangles)} triangles, at most ${maxTriangles} allowed`);
  return [...new Set(problems)];
}

/** Width and height of a PNG or JPEG, or undefined if unknown. */
export function imageSize(buffer) {
  if (buffer.length > 24 && buffer.readUInt32BE(0) === 0x89504e47) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (buffer.length > 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) return undefined;
      const marker = buffer[offset + 1];
      const length = buffer.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      }
      offset += 2 + length;
    }
  }
  return undefined;
}

async function validateWithKhronos(buffer, rel) {
  const validator = await import("gltf-validator");
  const report = await validator.validateBytes(new Uint8Array(buffer), {
    uri: rel,
    maxIssues: 20,
    externalResourceFunction: () => Promise.reject(new Error("external resources are not allowed")),
  });
  return (report.issues?.messages ?? [])
    .filter((m) => m.severity === 0)
    .map((m) => `${rel}: glTF Validator: ${m.code} ${m.message}`);
}

/** Checks one package folder. Returns errors, warnings and what was read. */
export async function checkPackage(dir) {
  const errors = [];
  const warnings = [];
  const folder = basename(dir);
  const files = listFiles(dir, errors);
  const names = new Set(files.map((f) => f.rel));

  for (const required of REQUIRED_FILES) if (!names.has(required)) errors.push(`${required} is missing`);
  if (files.length > LIMITS.files) errors.push(`${files.length} files, at most ${LIMITS.files}`);
  const unpacked = files.reduce((sum, f) => sum + f.size, 0);
  if (unpacked > LIMITS.unpacked) errors.push(`unpacked size ${unpacked} bytes, at most ${LIMITS.unpacked}`);

  for (const file of files) {
    const ext = extname(file.rel).toLowerCase();
    const plain = ext === "" && ALLOWED_PLAIN_FILES.includes(file.rel);
    if (!plain && !ALLOWED_EXTENSIONS.includes(ext)) errors.push(`${file.rel}: file type not allowed`);
    if (!/^[a-zA-Z0-9_./-]+$/.test(file.rel) || file.rel.split("/").some((part) => part.startsWith("."))) {
      errors.push(`${file.rel}: file names may only use letters, digits, _ - . and must not start with a dot`);
    }
    if (file.size > LIMITS.file) errors.push(`${file.rel}: larger than ${LIMITS.file} bytes`);
    const buffer = readFileSync(join(dir, file.rel));
    if (ext === ".svg") {
      if (file.size > LIMITS.symbol) errors.push(`${file.rel}: symbol larger than ${LIMITS.symbol} bytes`);
      for (const problem of checkSvg(buffer.toString("utf8"))) errors.push(`${file.rel}: ${problem}`);
    }
    if (ext === ".glb") {
      const detailed = file.rel.startsWith("models/detailed/");
      const maxBytes = detailed ? LIMITS.modelDetailed : LIMITS.model;
      if (file.size > maxBytes) {
        errors.push(`${file.rel}: model larger than ${maxBytes} bytes (${detailed ? "desktop" : "tablet"} budget)`);
      }
      const problems = checkGlb(buffer, detailed ? LIMITS.trianglesDetailed : LIMITS.triangles);
      for (const problem of problems) errors.push(`${file.rel}: ${problem}`);
      if (!problems.length) {
        try {
          errors.push(...(await validateWithKhronos(buffer, file.rel)));
        } catch (error) {
          errors.push(`${file.rel}: glTF Validator: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }
    if (ext === ".png" || ext === ".jpg" || ext === ".jpeg") {
      const size = imageSize(buffer);
      if (!size) errors.push(`${file.rel}: not a readable PNG or JPEG`);
      else if (file.rel.startsWith("textures/") && (size.width > LIMITS.texture || size.height > LIMITS.texture)) {
        errors.push(`${file.rel}: texture ${size.width}×${size.height}, at most ${LIMITS.texture}×${LIMITS.texture}`);
      }
    }
  }

  if (!names.has("manifest.json")) return { errors, warnings, unpacked };
  let manifest;
  try {
    manifest = readJson(join(dir, "manifest.json"));
  } catch (error) {
    errors.push(`manifest.json: ${error.message}`);
    return { errors, warnings, unpacked };
  }
  if (!validateManifest(manifest)) errors.push(...schemaErrors(validateManifest, "manifest.json"));
  if (manifest.id !== folder) errors.push(`manifest.json: id "${manifest.id}" must match the folder "${folder}"`);
  if (typeof manifest.domusvox === "string" && !semver.validRange(manifest.domusvox)) {
    errors.push(`manifest.json: domusvox "${manifest.domusvox}" is not a valid version range`);
  }
  for (const [dep, range] of Object.entries(manifest.dependencies ?? {})) {
    if (!semver.validRange(range)) errors.push(`manifest.json: dependency ${dep} "${range}" is not a valid version range`);
  }
  if (typeof manifest.id === "string" && manifest.id.includes(".")) {
    const main = manifest.id.split(".")[0];
    if (manifest.extends !== main) errors.push(`manifest.json: an add-on must state "extends": "${main}"`);
  }
  if (manifest.licence?.startsWith("CC-BY") && !manifest.attribution) {
    errors.push("manifest.json: CC BY needs an attribution line");
  }
  if (manifest.icon && !names.has(manifest.icon)) errors.push(`manifest.json: icon ${manifest.icon} is missing`);

  let elements;
  const elementsPath = manifest.content?.elements;
  if (elementsPath) {
    if (!names.has(elementsPath)) errors.push(`${elementsPath} is missing`);
    else {
      try {
        elements = readJson(join(dir, elementsPath));
      } catch (error) {
        errors.push(`${elementsPath}: ${error.message}`);
      }
    }
  }
  if (elements) {
    if (!validateElements(elements)) errors.push(...schemaErrors(validateElements, elementsPath));
    const keys = new Set();
    for (const [index, element] of (elements.elements ?? []).entries()) {
      const where = `${elementsPath}/elements/${index}`;
      if (keys.has(element.key)) errors.push(`${where}: key "${element.key}" is used twice`);
      keys.add(element.key);
      const variants = element.variants ?? [];
      for (const ref of [element.symbol, element.model, element.modelDetailed, ...variants.flatMap((v) => [v.model, v.symbol])]) {
        if (ref && !names.has(ref)) errors.push(`${where}: file ${ref} is missing`);
      }
      if (variants.length && variants[0].model !== element.model) errors.push(`${where}: the first variant is the default; its model must be the element's model`);
      if (new Set(variants.map((v) => v.key)).size !== variants.length) errors.push(`${where}: variant keys must differ`);
      for (const colour of element.colours ?? []) {
        for (const ref of [element.model, ...variants.map((v) => v.model)]) {
          if (ref && names.has(ref) && !glbMaterials(readFileSync(join(dir, ref))).includes(colour.slot)) {
            errors.push(`${where}: colour slot "${colour.slot}" is not a material in ${ref}`);
          }
        }
      }
      const refs = [element.model, ...variants.map((v) => v.model)].filter((ref) => ref && names.has(ref));
      const inSomeModel = (node) => !refs.length || refs.some((ref) => glbNodes(readFileSync(join(dir, ref))).includes(node));
      for (const part of element.moving ?? []) {
        const turns = part.motion === "swing" || part.motion === "tilt";
        if (!turns && Math.abs(part.open) > 5) errors.push(`${where}: "${part.node}" slides ${part.open} m; at most 5 m`);
        // A variant may lack a part (a column with fewer letterboxes); one model must have it.
        if (!inSomeModel(part.node)) errors.push(`${where}: moving part "${part.node}" is not a node in any of its models`);
      }
      for (const part of element.optional ?? []) {
        if (!inSomeModel(part.node)) errors.push(`${where}: optional part "${part.node}" is not a node in any of its models`);
      }
      for (const part of element.signals ?? []) {
        if (!inSomeModel(part.node)) errors.push(`${where}: signal part "${part.node}" is not a node in any of its models`);
      }
      if (element.optional && !element.model) errors.push(`${where}: optional parts need a model`);
      if (element.moving && !element.model) errors.push(`${where}: moving parts need a model`);
      if (new Set((element.moving ?? []).map((p) => `${p.node}:${p.motion}`)).size !== (element.moving ?? []).length) {
        errors.push(`${where}: a node may have each motion once`);
      }
      const rule = element.placement?.rule;
      if ((rule === "under" || rule === "on") && !(element.placement.categories ?? []).length) {
        errors.push(`${where}: placement "${rule}" needs categories`);
      }
      if (element.modelDetailed && !element.model) errors.push(`${where}: modelDetailed needs a light model for the tablet too`);
      if (element.model?.startsWith("models/detailed/")) errors.push(`${where}: model must be the light one, outside models/detailed/`);
      if (rule !== "in-wall" && element.placement?.swing) errors.push(`${where}: swing only applies to in-wall elements`);
      if (element.licence?.startsWith("CC-BY") && !element.attribution && !manifest.attribution) {
        errors.push(`${where}: CC BY needs an attribution line`);
      }
      if (!element.symbol && !element.model && manifest.kind !== "foundation") warnings.push(`${where}: no symbol and no model; DomusVox draws a plain block`);
    }
    for (const [from, to] of Object.entries(manifest.replaces ?? {})) {
      if (!keys.has(to)) errors.push(`manifest.json: replaces ${from} -> ${to}, but ${to} does not exist`);
      if (keys.has(from)) errors.push(`manifest.json: replaces ${from}, but ${from} still exists`);
    }
    if (names.has("tests/expected.json")) {
      const expected = readJson(join(dir, "tests/expected.json"));
      for (const key of expected.elements ?? []) {
        if (!keys.has(key)) errors.push(`tests/expected.json: element ${key} is missing`);
      }
    } else warnings.push("tests/expected.json is missing");
  }
  return { errors, warnings, manifest, elements, unpacked };
}

export function packageDirs(args = []) {
  if (args.length) return args.map((a) => resolve(a));
  const base = join(root, "packages");
  if (!existsSync(base)) return [];
  return readdirSync(base)
    .filter((name) => lstatSync(join(base, name)).isDirectory())
    .sort()
    .map((name) => join(base, name));
}

async function main() {
  const dirs = packageDirs(process.argv.slice(2));
  let failed = 0;
  const ids = new Map();
  for (const dir of dirs) {
    const result = await checkPackage(dir);
    const label = relative(root, dir) || dir;
    for (const warning of result.warnings) console.log(`warning  ${label}: ${warning}`);
    for (const error of result.errors) console.log(`error    ${label}: ${error}`);
    if (result.manifest) ids.set(result.manifest.id, result.manifest);
    if (result.errors.length) failed += 1;
    else console.log(`ok       ${label} ${result.manifest?.version ?? ""}`);
  }
  for (const manifest of ids.values()) {
    for (const dep of Object.keys(manifest.dependencies ?? {})) {
      if (!ids.has(dep)) {
        console.log(`error    ${manifest.id}: dependency ${dep} is not in this registry`);
        failed += 1;
      } else if (!semver.satisfies(ids.get(dep).version, manifest.dependencies[dep])) {
        console.log(`error    ${manifest.id}: needs ${dep} ${manifest.dependencies[dep]}, registry has ${ids.get(dep).version}`);
        failed += 1;
      }
    }
    if (manifest.extends && !ids.has(manifest.extends)) {
      console.log(`error    ${manifest.id}: extends ${manifest.extends}, which is not in this registry`);
      failed += 1;
    }
  }
  console.log(`${dirs.length} package(s) checked, ${failed} with errors`);
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
