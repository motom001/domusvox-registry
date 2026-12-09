// A small builder for simple, light furniture models: boxes and cylinders,
// one colour per material, written as a self-contained GLB (glTF 2.0).
// Convention (RULES.md): metres, Y up, origin at the centre of the footprint
// on the floor, front towards +Z.

/** Colours in linear RGB, close to the Kenney Furniture Kit so packages look alike. */
export const COLOURS = {
  wood: [0.896, 0.602, 0.393],
  woodDark: [0.45, 0.27, 0.15],
  white: [0.86, 0.86, 0.84],
  // colour slots people can change: "body" (carcass) and "front" (doors, drawer fronts)
  body: [0.86, 0.86, 0.84],
  front: [0.93, 0.92, 0.89],
  grey: [0.369, 0.467, 0.467],
  stone: [0.52, 0.53, 0.51],
  log: [0.3, 0.16, 0.07],
  metal: [0.741, 0.823, 0.84],
  dark: [0.06, 0.06, 0.065],
  pane: [0.02, 0.02, 0.025],
  fire: [1.0, 0.42, 0.08],
  mirror: [0.55, 0.66, 0.74],
  glass: [0.62, 0.74, 0.8],
  fabric: [0.943, 0.367, 0.343],
  lamp: [1.0, 0.914, 0.588],
  brass: [0.62, 0.42, 0.16],
  amber: [0.8, 0.42, 0.08],
  green: [0.12, 0.38, 0.18],
  red: [0.5, 0.07, 0.05],
  blue: [0.15, 0.45, 0.95],
  // colour slot "lid" of a wheelie bin; residual waste grey by default
  lid: [0.09, 0.095, 0.1],
  steel: [0.035, 0.04, 0.045],
  // colour slot "bottle" of a propane bottle; grey by default
  bottle: [0.26, 0.28, 0.31],
  signalBlue: [0.02, 0.12, 0.45],
  signalRed: [0.55, 0.04, 0.03],
  signalYellow: [0.9, 0.62, 0.02],
  // shoulder colours of gas cylinders (EN 1089-3)
  gasGreen: [0.1, 0.6, 0.12],
  gasDarkGreen: [0.02, 0.14, 0.05],
  gasMaroon: [0.22, 0.04, 0.03],
  gasGrey: [0.3, 0.31, 0.32],
  cell: [0.012, 0.025, 0.07],
  ceramic: [0.02, 0.02, 0.022],
};

const MATERIAL_OPTIONS = {
  mirror: { roughness: 0.2 },
  glass: { roughness: 0.1, alpha: 0.35 },
  pane: { roughness: 0.1 },
  cell: { roughness: 0.15, metallic: 0.3 },
  ceramic: { roughness: 0.08 },
};

/** One model under construction. */
export class Model {
  constructor() {
    this.materials = new Map(); // name → { colour, metallic, roughness, emissive, alpha, positions, normals, indices }
    /** Moving parts (doors, flaps): name → { pivot, materials }, see `part`. */
    this.parts = new Map();
    this.current = null;
  }

  material(name, colour, { metallic = 0, roughness = 1, emissive = null, alpha = 1 } = {}) {
    if (!this.materials.has(name)) this.materials.set(name, { colour, metallic, roughness, emissive, alpha, positions: [], normals: [], indices: [] });
    return name;
  }

  /**
   * Builds a moving part: everything `build` adds goes into its own node `name`
   * whose origin is `pivot` [x, y, z], the point it turns about (a hinge) or
   * slides from. The model shows the part closed; elements.json says how it moves.
   */
  part(name, pivot, build) {
    if (this.current) throw new Error("parts cannot be nested");
    if (!this.parts.has(name)) this.parts.set(name, { pivot: [...pivot], materials: new Map() });
    this.current = this.parts.get(name);
    try {
      build(this);
    } finally {
      this.current = null;
    }
    return this;
  }

  #mat(name) {
    if (!this.materials.has(name)) {
      const colour = COLOURS[name];
      if (!colour) throw new Error(`unknown material ${name}`);
      this.material(name, colour, MATERIAL_OPTIONS[name] ?? {});
    }
    if (!this.current) return this.materials.get(name);
    const own = this.current.materials;
    if (!own.has(name)) own.set(name, { positions: [], normals: [], indices: [] });
    return own.get(name);
  }

  /** Every group of geometry: the fixed body (pivot 0) and each moving part. */
  #groups() {
    return [{ name: null, pivot: [0, 0, 0], materials: this.materials }, ...[...this.parts].map(([name, p]) => ({ name, ...p }))];
  }

  /** Adds flat-shaded quads/triangles; `faces` are lists of [x,y,z] corners, counter-clockwise seen from outside. */
  #faces(mat, faces, transform) {
    const m = this.#mat(mat);
    const pivot = this.current?.pivot ?? [0, 0, 0];
    for (const face of faces) {
      const pts = face.map(transform).map((p) => [p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]]);
      const n = normal(pts);
      const base = m.positions.length / 3;
      for (const p of pts) {
        m.positions.push(...p);
        m.normals.push(...n);
      }
      for (let i = 1; i < pts.length - 1; i++) m.indices.push(base, base + i, base + i + 1);
    }
  }

  /**
   * Triangles taken from another model (e.g. a Kenney kit piece, see kenney.mjs):
   * `tris` is a list of [a, b, c] corners, counter-clockwise seen from outside.
   */
  addTriangles(mat, tris) {
    this.#faces(mat, tris, (p) => p);
    return this;
  }

  /**
   * A box. `x, y, z` is the centre of its bottom face; `w, h, d` the size along X, Y, Z.
   * Optional rotation about X (`rx`) or Y (`ry`) in radians, around that bottom centre.
   */
  box(mat, { x = 0, y = 0, z = 0, w, h, d, rx = 0, ry = 0, rz = 0 }) {
    const [a, b, c] = [w / 2, h, d / 2];
    const v = [
      [-a, 0, -c], [a, 0, -c], [a, b, -c], [-a, b, -c],
      [-a, 0, c], [a, 0, c], [a, b, c], [-a, b, c],
    ];
    const f = (...i) => i.map((k) => v[k]);
    const faces = [f(4, 5, 6, 7), f(1, 0, 3, 2), f(0, 4, 7, 3), f(5, 1, 2, 6), f(3, 7, 6, 2), f(0, 1, 5, 4)];
    this.#faces(mat, faces, place(x, y, z, rx, ry, rz));
    return this;
  }

  /** A four-sided pyramid (a spike): base `w × d` centred on (x, y, z), apex `h` above, rotated like a box. */
  pyramid(mat, { x = 0, y = 0, z = 0, w, h, d, rx = 0, ry = 0, rz = 0 }) {
    const [a, c] = [w / 2, d / 2];
    const v = [[-a, 0, -c], [a, 0, -c], [a, 0, c], [-a, 0, c]];
    const top = [0, h, 0];
    const faces = [[v[3], v[2], top], [v[2], v[1], top], [v[1], v[0], top], [v[0], v[3], top], [v[0], v[1], v[2], v[3]]];
    this.#faces(mat, faces, place(x, y, z, rx, ry, rz));
    return this;
  }

  /** A cylinder standing on (x, y, z) along `axis` ("y" up, "x" or "z" lying). */
  cylinder(mat, { x = 0, y = 0, z = 0, r, h, segments = 12, axis = "y" }) {
    const ring = (yy) => Array.from({ length: segments }, (_, i) => {
      const t = (i / segments) * Math.PI * 2;
      return [Math.cos(t) * r, yy, -Math.sin(t) * r];
    });
    const lo = ring(0);
    const hi = ring(h);
    const faces = [];
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      faces.push([lo[i], lo[j], hi[j], hi[i]]);
    }
    faces.push([...hi]);
    faces.push([...lo].reverse());
    const rot = axis === "x" ? [0, 0, -Math.PI / 2] : axis === "z" ? [Math.PI / 2, 0, 0] : [0, 0, 0];
    this.#faces(mat, faces, place(x, y, z, ...rot));
    return this;
  }

  /**
   * A surface of revolution about the Y axis through (x, y, z): `profile` is a list of
   * [radius, height] from the bottom up. A radius of 0 closes that end. `from`/`to` (radians)
   * draw only a slice of the turn, so a shade can be built from panels of different materials;
   * `scaleX` stretches it along X (an oval). `caps: false` leaves the ends open (a ring that
   * sits on another surface must not cover it with a disc of its own).
   */
  lathe(mat, { x = 0, y = 0, z = 0, profile, segments = 32, from = 0, to = Math.PI * 2, scaleX = 1, caps = true }) {
    const turn = to - from;
    const full = caps && Math.abs(turn - Math.PI * 2) < 1e-9;
    const n = Math.max(1, Math.round((segments * turn) / (Math.PI * 2)));
    const at = ([r, h], i) => {
      const t = from + (turn * i) / n;
      return [Math.cos(t) * r * scaleX, h, -Math.sin(t) * r];
    };
    const faces = [];
    for (let k = 0; k < profile.length - 1; k++) {
      const [lo, hi] = [profile[k], profile[k + 1]];
      for (let i = 0; i < n; i++) {
        const quad = [at(lo, i), at(lo, i + 1), at(hi, i + 1), at(hi, i)];
        // drop the corner that collapses where the radius is 0
        const face = lo[0] === 0 ? [quad[0], quad[2], quad[3]] : hi[0] === 0 ? [quad[0], quad[1], quad[2]] : quad;
        faces.push(face);
      }
    }
    // close open ends with a flat cap when the whole turn is drawn
    if (full && profile[0][0] > 0) faces.push(Array.from({ length: n }, (_, i) => at(profile[0], n - i)));
    const top = profile[profile.length - 1];
    if (full && top[0] > 0) faces.push(Array.from({ length: n }, (_, i) => at(top, i)));
    this.#faces(mat, faces, place(x, y, z, 0, 0, 0));
    return this;
  }

  /**
   * Scales and moves the model so it fills exactly `width × height × depth` metres,
   * centred on the floor, as the element's size says. Small overhangs (handles, plates)
   * are pulled in; the check in test/models.test.mjs relies on it.
   */
  fit({ width, height, depth }) {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const g of this.#groups()) {
      for (const m of g.materials.values()) {
        for (let i = 0; i < m.positions.length; i++) {
          min[i % 3] = Math.min(min[i % 3], m.positions[i] + g.pivot[i % 3]);
          max[i % 3] = Math.max(max[i % 3], m.positions[i] + g.pivot[i % 3]);
        }
      }
    }
    const want = [width, height, depth];
    const s = want.map((w, i) => w / (max[i] - min[i]));
    const o = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
    // A part's pivot moves with the model; its points stay relative to the pivot.
    for (const p of this.parts.values()) p.pivot = p.pivot.map((v, i) => (v - o[i]) * s[i]);
    for (const g of this.#groups()) {
      for (const m of g.materials.values()) {
        const shift = g.name === null ? o : [0, 0, 0];
        for (let i = 0; i < m.positions.length; i++) m.positions[i] = (m.positions[i] - shift[i % 3]) * s[i % 3];
        for (let i = 0; i < m.normals.length; i += 3) {
          const n = [m.normals[i] / s[0], m.normals[i + 1] / s[1], m.normals[i + 2] / s[2]];
          const l = Math.hypot(...n) || 1;
          for (let k = 0; k < 3; k++) m.normals[i + k] = n[k] / l;
        }
      }
    }
    return this;
  }

  /** Writes the model as GLB bytes. */
  toGlb(name) {
    const used = (name) => this.#groups().some((g) => g.materials.get(name)?.indices.length);
    const mats = [...this.materials.entries()].filter(([key]) => used(key));
    const matIndex = new Map(mats.map(([key], i) => [key, i]));
    const chunks = [];
    const bufferViews = [];
    const accessors = [];
    let offset = 0;
    const add = (array, target) => {
      const bytes = new Uint8Array(array.buffer);
      const padded = Math.ceil(bytes.length / 4) * 4;
      const out = new Uint8Array(padded);
      out.set(bytes);
      chunks.push(out);
      bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target });
      offset += padded;
      return bufferViews.length - 1;
    };
    const primitivesOf = (group) => [...group.materials.entries()].filter(([, m]) => m.indices.length).map(([key, m]) => {
      const pos = new Float32Array(m.positions.map((v) => Math.round(v * 1e5) / 1e5));
      const min = [Infinity, Infinity, Infinity];
      const max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < pos.length; i++) {
        min[i % 3] = Math.min(min[i % 3], pos[i]);
        max[i % 3] = Math.max(max[i % 3], pos[i]);
      }
      accessors.push({ bufferView: add(pos, 34962), componentType: 5126, count: pos.length / 3, type: "VEC3", min, max });
      const p = accessors.length - 1;
      accessors.push({ bufferView: add(new Float32Array(m.normals), 34962), componentType: 5126, count: m.normals.length / 3, type: "VEC3" });
      const n = accessors.length - 1;
      const idx = pos.length / 3 > 65535 ? new Uint32Array(m.indices) : new Uint16Array(m.indices);
      accessors.push({ bufferView: add(idx, 34963), componentType: idx instanceof Uint32Array ? 5125 : 5123, count: idx.length, type: "SCALAR" });
      return { attributes: { POSITION: p, NORMAL: n }, indices: accessors.length - 1, material: matIndex.get(key) };
    });
    const round = (v) => Math.round(v * 1e5) / 1e5;
    const meshes = [{ name, primitives: primitivesOf(this.#groups()[0]) }];
    // Moving parts are child nodes with their pivot as origin, so a viewer turns them in place.
    const children = [...this.parts].map(([partName, p]) => {
      meshes.push({ name: partName, primitives: primitivesOf({ materials: p.materials }) });
      return { name: partName, mesh: meshes.length - 1, translation: p.pivot.map(round) };
    });
    const json = {
      asset: { version: "2.0", generator: "domusvox-registry tools/models" },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ name, mesh: 0, ...(children.length ? { children: children.map((_, i) => i + 1) } : {}) }, ...children],
      meshes,
      materials: mats.map(([key, m]) => ({
        name: key,
        pbrMetallicRoughness: { baseColorFactor: [...m.colour, m.alpha], metallicFactor: m.metallic, roughnessFactor: m.roughness },
        ...(m.alpha < 1 ? { alphaMode: "BLEND", doubleSided: true } : {}),
        ...(m.emissive ? { emissiveFactor: m.emissive } : {}),
      })),
      accessors,
      bufferViews,
      buffers: [{ byteLength: offset }],
    };
    return glb(json, concat(chunks, offset));
  }

  get triangles() {
    let t = 0;
    for (const g of this.#groups()) for (const m of g.materials.values()) t += m.indices.length / 3;
    return t;
  }
}

function place(x, y, z, rx, ry, rz) {
  return ([px, py, pz]) => {
    // rotate X, then Z, then Y
    let [a, b, c] = [px, py, pz];
    if (rx) [b, c] = [b * Math.cos(rx) - c * Math.sin(rx), b * Math.sin(rx) + c * Math.cos(rx)];
    if (rz) [a, b] = [a * Math.cos(rz) - b * Math.sin(rz), a * Math.sin(rz) + b * Math.cos(rz)];
    if (ry) [a, c] = [a * Math.cos(ry) + c * Math.sin(ry), -a * Math.sin(ry) + c * Math.cos(ry)];
    return [a + x, b + y, c + z];
  };
}

function normal([p0, p1, p2]) {
  const u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
  const v = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n) || 1;
  return n.map((k) => k / l);
}

function concat(chunks, length) {
  const out = new Uint8Array(length);
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

/** Packs JSON and binary into a GLB container. */
export function glb(json, bin) {
  let text = new TextEncoder().encode(JSON.stringify(json));
  const jsonLen = Math.ceil(text.length / 4) * 4;
  const jsonChunk = new Uint8Array(jsonLen).fill(0x20);
  jsonChunk.set(text);
  const binLen = Math.ceil(bin.length / 4) * 4;
  const total = 12 + 8 + jsonLen + 8 + binLen;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jsonLen, true);
  dv.setUint32(16, 0x4e4f534a, true);
  out.set(jsonChunk, 20);
  dv.setUint32(20 + jsonLen, binLen, true);
  dv.setUint32(24 + jsonLen, 0x004e4942, true);
  out.set(bin, 28 + jsonLen);
  return out;
}
