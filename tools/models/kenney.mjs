// Reads a piece of the Kenney Furniture Kit (CC0, https://kenney.nl/assets/furniture-kit)
// as plain triangles per material, so a builder can reshape it and add parts of its own
// before the Model writes it in the registry convention. The kit's GLB files used here
// lie in tools/models/kenney/ unchanged (see the README there for their checksums).
// Kenney models face +Z and stand on the floor, like ours; one unit is about half a metre.

import { readFileSync } from "node:fs";

const FOLDER = new URL("./kenney/", import.meta.url);
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const TYPES = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

/** The GLB's JSON and binary chunk. */
function readGlb(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a GLB file");
  const jsonLength = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)));
  const binLength = dv.getUint32(20 + jsonLength, true);
  const bin = bytes.subarray(28 + jsonLength, 28 + jsonLength + binLength);
  return { json, bin };
}

function accessor({ json, bin }, index) {
  const a = json.accessors[index];
  const view = json.bufferViews[a.bufferView];
  const n = COMPONENTS[a.type];
  const Type = TYPES[a.componentType];
  const stride = view.byteStride ?? n * Type.BYTES_PER_ELEMENT;
  const start = bin.byteOffset + (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const dv = new DataView(bin.buffer);
  const read = { 5121: "getUint8", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[a.componentType];
  return Array.from({ length: a.count }, (_, i) =>
    Array.from({ length: n }, (_, k) => dv[read](start + i * stride + k * Type.BYTES_PER_ELEMENT, true)),
  );
}

/** A node's local transform as a column-major 4×4 matrix. */
function matrixOf(node) {
  if (node.matrix) return node.matrix;
  const [tx, ty, tz] = node.translation ?? [0, 0, 0];
  const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale ?? [1, 1, 1];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}

const multiply = (a, b) =>
  Array.from({ length: 16 }, (_, i) => {
    const [c, r] = [Math.floor(i / 4), i % 4];
    return a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  });

const apply = (m, [x, y, z]) => [
  m[0] * x + m[4] * y + m[8] * z + m[12],
  m[1] * x + m[5] * y + m[9] * z + m[13],
  m[2] * x + m[6] * y + m[10] * z + m[14],
];

/** Twice the area of a triangle; 0 for a sliver that has no face to show. */
const area = ([a, b, c]) => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
};

/**
 * The triangles of a kit piece (`name` without ".glb"), node transforms applied,
 * as a Map from Kenney's material name ("wood", "carpet") to [[a, b, c], …].
 */
export function kenneyTriangles(name) {
  const glb = readGlb(new Uint8Array(readFileSync(new URL(`${name}.glb`, FOLDER))));
  const { json } = glb;
  const out = new Map();
  const visit = (index, parent) => {
    const node = json.nodes[index];
    const world = multiply(parent, matrixOf(node));
    if (node.mesh !== undefined) {
      for (const prim of json.meshes[node.mesh].primitives) {
        if ((prim.mode ?? 4) !== 4) continue;
        const material = json.materials[prim.material]?.name ?? "default";
        const positions = accessor(glb, prim.attributes.POSITION).map((p) => apply(world, p));
        const indices = prim.indices === undefined ? positions.map((_, i) => i) : accessor(glb, prim.indices).map(([i]) => i);
        const list = out.get(material) ?? [];
        for (let i = 0; i + 2 < indices.length; i += 3) {
          const tri = [positions[indices[i]], positions[indices[i + 1]], positions[indices[i + 2]]];
          if (area(tri) > 1e-10) list.push(tri);
        }
        out.set(material, list);
      }
    }
    for (const child of node.children ?? []) visit(child, world);
  };
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (const root of json.scenes[json.scene ?? 0].nodes) visit(root, identity);
  return out;
}

/**
 * Reshapes triangles point by point with `map([x, y, z]) → [x, y, z]`; with `mirror`
 * the map flips left and right, so the corners are reversed to keep faces outside.
 */
export const reshape = (tris, map, { mirror = false } = {}) =>
  tris.map((t) => {
    const out = t.map(map);
    return mirror ? [out[0], out[2], out[1]] : out;
  });
