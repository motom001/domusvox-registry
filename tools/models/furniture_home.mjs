// The furniture_home package: pieces people miss in a plain home plan.
// Models are built here from boxes and cylinders (CC0); the corner sofas and the bar
// stool start from pieces of the Kenney Furniture Kit (CC0), see kenney.mjs.
import { Model } from "./glb.mjs";
import { kenneyTriangles, reshape } from "./kenney.mjs";

const svg = (title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3">\n  <title>${title}</title>\n${body
    .trim()
    .split("\n")
    .map((l) => `  ${l.trim()}`)
    .join("\n")}\n</svg>\n`;

// ---- wardrobes and cabinets ------------------------------------------------

/** A cabinet body with a plinth; returns the front plane z. */
function body(m, { w, h, d, plinth = 0.08, mat = "body" }) {
  m.box(mat, { y: plinth, w, h: h - plinth, d, z: 0 });
  m.box("grey", { y: 0, w: w - 0.04, h: plinth, d: d - 0.06, z: -0.02 });
  return d / 2;
}

/**
 * Hinged doors across the front, with handles near the middle.
 * `kind`: closed, mirror, glass, mirror_top, glass_top (the upper part as mirror or glass).
 */
function doors(m, { w, h, z, y0, count, kind = "closed", handle = "vertical" }) {
  const gap = 0.004;
  const dw = (w - 0.01) / count;
  for (let i = 0; i < count; i++) {
    const x = -w / 2 + 0.005 + dw * (i + 0.5);
    // Each door is a moving part hinged at its outer edge (see hingedDoors).
    const hingeX = i % 2 === 0 ? x - dw / 2 : x + dw / 2;
    m.part(`door_${i + 1}`, [hingeX, y0, z], () => door(m, { x, dw, gap, h, z, y0, i, kind, handle }));
  }
}

function door(m, { x, dw, gap, h, z, y0, i, kind, handle }) {
  const full = kind === "mirror" || kind === "glass";
  const top = kind === "mirror_top" || kind === "glass_top";
  const pane = kind.startsWith("mirror") ? "mirror" : "glass";
  if (kind === "closed") m.box("front", { x, y: y0, z: z + 0.01, w: dw - gap, h: h - 0.004, d: 0.02 });
  else {
    const split = top ? h * 0.42 : 0.06; // height of the closed lower part
    const f = 0.05; // frame width
    m.box("front", { x, y: y0, z: z + 0.01, w: dw - gap, h: split, d: 0.02 });
    m.box("front", { x, y: y0 + h - 0.004 - f, z: z + 0.01, w: dw - gap, h: f, d: 0.02 });
    for (const s of [-1, 1]) m.box("front", { x: x + s * (dw / 2 - gap / 2 - f / 2), y: y0 + split, z: z + 0.01, w: f, h: h - split - f - 0.004, d: 0.02 });
    m.box(pane, { x, y: y0 + split + 0.001, z: z + (pane === "glass" ? 0.012 : 0.016), w: dw - gap - 2 * f + 0.004, h: h - split - f - 0.006, d: 0.006 });
    if (!full && !top) throw new Error(`unknown front ${kind}`);
  }
  const right = i % 2 === 0; // handle on the side that meets the neighbour
  const hx = x + (right ? 1 : -1) * (dw / 2 - 0.05);
  if (handle === "vertical") m.box("metal", { x: hx, y: y0 + Math.min(h * 0.45, 0.9), z: z + 0.035, w: 0.015, h: 0.2, d: 0.02 });
  else if (handle === "top") m.box("metal", { x, y: y0 + h - 0.06, z: z + 0.035, w: Math.min(0.16, dw * 0.5), h: 0.015, d: 0.02 });
  else if (handle === "bottom") m.box("metal", { x, y: y0 + 0.04, z: z + 0.035, w: Math.min(0.16, dw * 0.5), h: 0.015, d: 0.02 });
}

/**
 * How the doors built by `doors` move: odd doors are hinged on the left and
 * swing out to the front (a turn about Y by a negative angle), even doors on the right.
 */
function hingedDoors(count) {
  return Array.from({ length: count }, (_, i) => ({
    node: `door_${i + 1}`,
    names: count === 1
      ? { en: "Door", de: "Tür" }
      : count === 2
        ? { en: i === 0 ? "Left door" : "Right door", de: i === 0 ? "Linke Tür" : "Rechte Tür" }
        : { en: `Door ${i + 1}`, de: `Tür ${i + 1}` },
    motion: "swing",
    axis: "y",
    open: i % 2 === 0 ? -100 : 100,
  }));
}

/** Shelves behind glass, so a glass front shows something. */
function shelves(m, { w, h, d, y0, count }) {
  for (let i = 1; i <= count; i++) m.box("body", { y: y0 + (h * i) / (count + 1), z: -0.02, w: w - 0.04, h: 0.018, d: d - 0.08 });
}

function wardrobe(kind) {
  return ({ w, h, d }) => {
    const m = new Model();
    const z = body(m, { w, h, d });
    if (kind !== "closed") shelves(m, { w, h: h - 0.08, d, y0: 0.08, count: 5 });
    doors(m, { w, h: h - 0.08, z, y0: 0.08, count: Math.max(1, Math.round(w / 0.5)), kind });
    return m;
  };
}

function wallCabinet(kind) {
  return ({ w, h, d }) => {
    const m = new Model();
    m.box("body", { y: 0, w, h, d });
    if (kind !== "closed") shelves(m, { w, h, d, y0: 0, count: 2 });
    doors(m, { w, h, z: d / 2, y0: 0, count: Math.max(1, Math.round(w / 0.5)), kind, handle: "bottom" });
    return m;
  };
}

function mirrorCabinet({ w, h, d }) {
  const m = new Model();
  m.box("body", { y: 0, w, h, d });
  shelves(m, { w, h, d, y0: 0, count: 2 });
  const n = Math.max(1, Math.round(w / 0.4));
  const dw = (w - 0.01) / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.005 + dw * (i + 0.5);
    const hingeX = i % 2 === 0 ? x - dw / 2 : x + dw / 2;
    m.part(`door_${i + 1}`, [hingeX, 0.002, d / 2], () => {
      m.box("front", { x, y: 0.002, z: d / 2 + 0.01, w: dw - 0.004, h: h - 0.004, d: 0.02 });
      m.box("mirror", { x, y: 0.012, z: d / 2 + 0.021, w: dw - 0.024, h: h - 0.024, d: 0.003 });
    });
  }
  m.box("lamp", { y: h, z: d / 2 - 0.03, w: w * 0.8, h: 0.03, d: 0.05 }); // light on top
  return m;
}

function slidingWardrobe(mirrors) {
  return (size) => slidingWardrobeModel(size, mirrors);
}

function slidingWardrobeModel({ w, h, d }, mirrors) {
  const m = new Model();
  m.box("body", { y: 0.08, w, h: h - 0.08, d: d - 0.08, z: -0.04 });
  m.box("grey", { y: 0, w: w - 0.04, h: 0.08, d: d - 0.1, z: -0.05 });
  m.box("body", { y: h - 0.06, w, h: 0.06, d: 0.08, z: d / 2 - 0.04 }); // top rail
  const pw = w / 2 + 0.02;
  const z = d / 2 - 0.08;
  // The two panels slide past each other: the back one to the right, the front one to the left.
  m.part("panel_left", [-w / 4 + 0.01, 0.09, z], () => {
    m.box("front", { x: -w / 4 + 0.01, y: 0.09, z: z + 0.015, w: pw, h: h - 0.16, d: 0.02 });
    if (mirrors >= 2) m.box("mirror", { x: -w / 4 + 0.01, y: 0.15, z: z + 0.026, w: pw - 0.08, h: h - 0.28, d: 0.004 });
    m.box("metal", { x: -w / 2 + 0.05, y: 0.9, z: z + 0.027, w: 0.015, h: 0.3, d: 0.004 });
  });
  m.part("panel_right", [w / 4 - 0.01, 0.09, z], () => {
    m.box("front", { x: w / 4 - 0.01, y: 0.09, z: z + 0.045, w: pw, h: h - 0.16, d: 0.02 });
    if (mirrors >= 1) m.box("mirror", { x: w / 4 - 0.01, y: 0.15, z: z + 0.056, w: pw - 0.08, h: h - 0.28, d: 0.004 });
    m.box("metal", { x: w / 2 - 0.05, y: 0.9, z: z + 0.059, w: 0.015, h: 0.3, d: 0.004 });
  });
  return m;
}

function pedestal({ w, h, d }) {
  const m = new Model();
  const castor = 0.05;
  const t = 0.018; // board thickness
  // an open carcass, so a drawer pulled out leaves a hole and shows its box
  for (const x of [-1, 1]) m.box("body", { x: x * (w / 2 - t / 2), y: castor, w: t, h: h - castor, d, z: 0 });
  m.box("body", { y: castor, w: w - 2 * t, h: t, d, z: 0 }); // bottom
  m.box("body", { y: h - t, w: w - 2 * t, h: t, d, z: 0 }); // top
  m.box("body", { y: castor + t, z: -d / 2 + t / 2, w: w - 2 * t, h: h - castor - 2 * t, d: t }); // back
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    m.cylinder("dark", { x: x * (w / 2 - 0.05), y: 0.025, z: z * (d / 2 - 0.06) - 0.02, r: 0.025, h: 0.04, axis: "x", segments: 8 });
    m.box("dark", { x: x * (w / 2 - 0.05), y: 0.03, z: z * (d / 2 - 0.06), w: 0.03, h: castor - 0.03, d: 0.03 });
  }
  const fronts = [0.12, (h - castor - 0.12) / 2, (h - castor - 0.12) / 2];
  let y = castor;
  const bw = w - 2 * t - 0.01; // drawer box between the runners
  const bd = d - t - 0.03; // from the front to just before the back
  const bz = d / 2 - bd / 2 - 0.001;
  fronts.reverse().forEach((fh, i) => {
    const by = y + (i === 0 ? t : 0) + 0.012;
    const bh = Math.min(fh - 0.04, fh * 0.75);
    if (i > 0) m.box("body", { y: y - 0.008, z: 0.004, w: w - 2 * t, h: 0.016, d: d - t - 0.012 }); // rail between drawers
    m.part(`drawer_${3 - i}`, [0, y, d / 2], () => {
      m.box("front", { y: y + 0.002, z: d / 2 + 0.01, w: w - 0.006, h: fh - 0.004, d: 0.02 });
      m.box("metal", { y: y + fh - 0.05, z: d / 2 + 0.03, w: w * 0.45, h: 0.015, d: 0.02 });
      // the box behind the front: two sides, a bottom and a back
      for (const x of [-1, 1]) m.box("white", { x: x * (bw / 2 - 0.006), y: by, z: bz, w: 0.012, h: bh, d: bd });
      m.box("white", { y: by, z: bz, w: bw - 0.024, h: 0.008, d: bd });
      m.box("white", { y: by + 0.008, z: bz - bd / 2 + 0.006, w: bw - 0.024, h: bh - 0.008, d: 0.012 });
    });
    y += fh;
  });
  return m;
}

function filingCabinet({ w, h, d }) {
  const m = new Model();
  const z = body(m, { w, h, d, plinth: 0.05 });
  doors(m, { w, h: h - 0.05, z, y0: 0.05, count: 2 });
  m.cylinder("metal", { x: 0.06, y: h - 0.12, z: z + 0.02, r: 0.01, h: 0.012, axis: "z", segments: 8 }); // lock
  return m;
}

// Office cabinets measure their height in binder heights (Ordnerhöhen, OH): a binder
// row with its shelf takes about 37 cm, so 3 OH stand about 1.17 m and 5 OH about 1.97 m.

/**
 * An open office carcass: sides to the floor, a recessed plinth, bottom, top, back and a
 * shelf between each binder row, so open shelves and glass doors show the rows.
 * Returns the front plane z, the height above the plinth and the row height.
 */
function officeCarcass(m, { w, h, d, rows, plinth = 0.06, depth = d }) {
  const t = 0.019;
  const z = -(d - depth) / 2; // a carcass shallower than the piece sits at the back
  for (const s of [-1, 1]) m.box("body", { x: s * (w / 2 - t / 2), y: 0, w: t, h, d: depth, z });
  m.box("grey", { y: 0, w: w - 2 * t, h: plinth, d: depth - 0.05, z: z - 0.025 });
  m.box("body", { y: plinth, w: w - 2 * t, h: t, d: depth, z }); // bottom
  m.box("body", { y: h - t, w: w - 2 * t, h: t, d: depth, z }); // top
  m.box("body", { y: plinth + t, w: w - 2 * t, h: h - plinth - 2 * t, d: 0.008, z: z - depth / 2 + 0.004 }); // back
  const inner = h - plinth - t;
  const row = inner / rows;
  for (let i = 1; i < rows; i++) m.box("body", { y: plinth + row * i - t / 2, w: w - 2 * t, h: t, d: depth - 0.03, z: z + 0.011 });
  return { front: z + depth / 2, y0: plinth, inner, row };
}

/** Office cabinet with two hinged doors: closed, glass at the top, or doors at the bottom and open shelves above. */
function officeCabinet(rows, kind) {
  return ({ w, h, d }) => {
    const m = new Model();
    const { front, y0, inner, row } = officeCarcass(m, { w, h, d, rows });
    // Doors over two binder rows leave the rows above open.
    const doorHeight = kind === "open_top" ? row * 2 : inner;
    doors(m, { w, h: doorHeight, z: front, y0, count: 2, kind: kind === "open_top" ? "closed" : kind });
    return m;
  };
}

/** Office cabinet with two sliding doors running in front of the carcass. */
function slidingOfficeCabinet(rows) {
  return ({ w, h, d }) => {
    const m = new Model();
    const { y0, inner } = officeCarcass(m, { w, h, d, rows, depth: d - 0.05 });
    const pw = w / 2 + 0.02; // the panels overlap in the middle
    const z = d / 2 - 0.05;
    // The back panel runs on the left and opens to the right, the front one the other way.
    m.part("panel_left", [-w / 4 + 0.01, y0, z], () => {
      m.box("front", { x: -w / 4 + 0.01, y: y0 + 0.004, z: z + 0.012, w: pw, h: inner - 0.008, d: 0.018 });
      m.box("metal", { x: -w / 2 + 0.05, y: y0 + Math.min(inner * 0.5, 0.95), z: z + 0.0225, w: 0.012, h: 0.25, d: 0.003 });
    });
    m.part("panel_right", [w / 4 - 0.01, y0, z], () => {
      m.box("front", { x: w / 4 - 0.01, y: y0 + 0.004, z: z + 0.034, w: pw, h: inner - 0.008, d: 0.018 });
      m.box("metal", { x: w / 2 - 0.05, y: y0 + Math.min(inner * 0.5, 0.95), z: z + 0.0445, w: 0.012, h: 0.25, d: 0.003 });
    });
    return m;
  };
}

function sideboard({ w, h, d }) {
  const m = new Model();
  const z = body(m, { w, h, d, plinth: 0.05 });
  m.box("body", { y: h - 0.02, w: w + 0.01, h: 0.025, d: d + 0.02, z: 0.005 });
  doors(m, { w, h: h - 0.075, z, y0: 0.05, count: Math.max(2, Math.round(w / 0.4)), handle: "top" });
  return m;
}

// ---- seating ---------------------------------------------------------------

function rockingChair({ w, h, d }) {
  const m = new Model();
  const mat = "woodDark";
  const R = 1.3; // runner radius
  const span = d / 2;
  const seg = 8;
  for (const x of [-1, 1]) {
    for (let i = 0; i < seg; i++) {
      const a0 = Math.asin(-span / R + (2 * span * i) / (seg * R));
      const a1 = Math.asin(-span / R + (2 * span * (i + 1)) / (seg * R));
      const zc = (R * (Math.sin(a0) + Math.sin(a1))) / 2;
      const yc = R - (R * (Math.cos(a0) + Math.cos(a1))) / 2;
      const len = R * Math.abs(a1 - a0) + 0.005;
      m.box(mat, { x: x * (w / 2 - 0.04), y: yc - 0.0, z: zc, w: 0.03, h: 0.035, d: len, rx: -(a0 + a1) / 2 });
    }
  }
  const seatY = 0.42;
  const sd = d * 0.5;
  const sz = 0.05;
  // legs from runners up to the seat
  for (const x of [-1, 1]) {
    for (const z of [sz - sd / 2 + 0.03, sz + sd / 2 - 0.03]) {
      const yRunner = R - Math.sqrt(R * R - z * z);
      m.box(mat, { x: x * (w / 2 - 0.04), y: yRunner + 0.02, z, w: 0.035, h: seatY - yRunner - 0.02, d: 0.035 });
    }
  }
  m.box("wood", { y: seatY, z: sz, w: w - 0.04, h: 0.03, d: sd });
  m.box("fabric", { y: seatY + 0.03, z: sz + 0.01, w: w - 0.1, h: 0.04, d: sd - 0.06 });
  // back, leaning back
  const lean = -0.28;
  const backH = h - seatY - 0.02;
  const bz = sz - sd / 2 + 0.02;
  for (const x of [-1, 1]) m.box(mat, { x: x * (w / 2 - 0.05), y: seatY, z: bz, w: 0.035, h: backH, d: 0.035, rx: lean });
  for (let i = 1; i <= 5; i++) {
    const t = (i / 6) * backH;
    m.box(mat, { x: 0, y: seatY + t * Math.cos(lean), z: bz + t * Math.sin(lean), w: w - 0.12, h: 0.03, d: 0.018, rx: lean });
  }
  m.box(mat, { y: seatY + backH * Math.cos(lean) - 0.06, z: bz + backH * Math.sin(lean), w: w - 0.06, h: 0.07, d: 0.03, rx: lean });
  // arms
  for (const x of [-1, 1]) {
    m.box(mat, { x: x * (w / 2 - 0.04), y: seatY + 0.22, z: sz - 0.02, w: 0.05, h: 0.025, d: sd + 0.04 });
    m.box(mat, { x: x * (w / 2 - 0.04), y: seatY + 0.02, z: sz + sd / 2 - 0.03, w: 0.03, h: 0.2, d: 0.03 });
  }
  return m;
}

// ---- heating ---------------------------------------------------------------

function woodStove({ w, h, d }) {
  const m = new Model();
  const bd = 0.45;
  const bz = d / 2 - bd / 2; // body at the front, the flue pipe rises and turns back into the wall
  const bodyH = 1.1;
  const side = 0.05; // stone side panels
  const fz = bz + bd / 2;
  const shelf = 0.26; // open log compartment below the firebox
  m.box("dark", { y: shelf, z: bz, w: w - 2 * side, h: bodyH - shelf, d: bd });
  m.box("dark", { y: 0, z: bz, w: w - 2 * side, h: 0.03, d: bd }); // compartment floor
  m.box("pane", { y: 0.03, z: bz - bd / 2 + 0.01, w: w - 2 * side, h: shelf - 0.03, d: 0.02 }); // compartment back
  for (const x of [-(w - side) / 2, (w - side) / 2]) m.box("stone", { x, y: 0, z: bz, w: side, h: bodyH, d: bd });
  m.box("stone", { y: bodyH, z: bz, w: w + 0.01, h: 0.035, d: bd + 0.01 }); // top plate
  const inner = w - 2 * side;
  for (const [y, z] of [[0.065, fz - 0.12], [0.065, fz - 0.22], [0.13, fz - 0.17]]) {
    m.cylinder("log", { x: -(inner - 0.08) / 2, y, z, r: 0.035, h: inner - 0.08, segments: 8, axis: "x" });
  }
  m.part("ash_drawer", [0, 0.29, fz], () => {
    m.box("dark", { y: 0.29, z: fz + 0.006, w: inner - 0.04, h: 0.13, d: 0.012 });
    m.box("metal", { y: 0.35, z: fz + 0.016, w: 0.08, h: 0.012, d: 0.012 });
    // the ash pan behind the front, open at the top
    const pd = 0.22;
    const pw = inner - 0.08;
    for (const x of [-1, 1]) m.box("metal", { x: x * (pw / 2 - 0.003), y: 0.3, z: fz - pd / 2 - 0.001, w: 0.006, h: 0.08, d: pd });
    m.box("metal", { y: 0.3, z: fz - pd / 2 - 0.001, w: pw - 0.012, h: 0.004, d: pd });
    m.box("metal", { y: 0.304, z: fz - pd + 0.002, w: pw - 0.012, h: 0.076, d: 0.004 });
  });
  m.box("fire", { y: 0.52, z: fz + 0.003, w: inner - 0.2, h: 0.1, d: 0.004 }); // the fire stays when the door opens
  // The glass door is hinged on the left and opens to the front.
  m.part("door", [-(inner - 0.02) / 2, 0.46, fz], () => {
    m.box("dark", { y: 0.46, z: fz + 0.006, w: inner - 0.02, h: 0.52, d: 0.012 });
    m.box("pane", { y: 0.5, z: fz + 0.013, w: inner - 0.1, h: 0.42, d: 0.006 });
    m.box("metal", { x: inner / 2 - 0.035, y: 0.62, z: fz + 0.03, w: 0.015, h: 0.14, d: 0.02 }); // handle
  });
  m.box("metal", { y: 1.03, z: fz + 0.006, w: 0.06, h: 0.012, d: 0.012 }); // air slider
  // flue: straight up from the top, then back into the wall
  const r = 0.075;
  m.cylinder("dark", { y: bodyH + 0.035, z: bz, r, h: h - bodyH - 0.035 - r, segments: 12 });
  m.cylinder("dark", { y: h - 2 * r, z: -d / 2, r, h: bz + d / 2 + r, segments: 12, axis: "z" });
  m.cylinder("dark", { y: h - 2 * r - 0.01, z: -d / 2 + 0.005, r: r + 0.05, h: 0.01, segments: 16, axis: "z" }); // wall rosette
  // combustion air from outside (room-sealed): a duct from the back of the firebox into the wall
  m.part("air_supply", [0, 0.4, bz - bd / 2], () => {
    m.cylinder("metal", { y: 0.4, z: -d / 2, r: 0.05, h: bz - bd / 2 + d / 2, segments: 12, axis: "z" });
  });
  return m;
}

// ---- colours people choose -------------------------------------------------

const c = (key, en, de, value) => ({ key, names: { en, de }, value });
const CABINET_COLOURS = [
  c("white", "White", "Weiß", "#f2f1ed"),
  c("light_grey", "Light grey", "Hellgrau", "#c9c9c4"),
  c("dark_grey", "Dark grey", "Dunkelgrau", "#55575a"),
  c("black_brown", "Black-brown", "Schwarzbraun", "#3a3330"),
  c("oak", "Oak", "Eiche", "#c8a57a"),
  c("white_oak", "White-stained oak", "Eiche weiß lasiert", "#ddd0bd"),
  c("walnut", "Walnut", "Nussbaum", "#7a5640"),
  c("beige", "Beige", "Beige", "#ddd3c2"),
  c("sage", "Sage green", "Salbeigrün", "#9fae98"),
];
const colours = (bodyName = { en: "Body", de: "Korpus" }) => [
  { slot: "body", names: bodyName, options: CABINET_COLOURS },
  { slot: "front", names: { en: "Fronts", de: "Fronten" }, options: CABINET_COLOURS },
];
const FRONTS = [
  ["closed", "Closed doors", "Geschlossene Türen"],
  ["mirror", "Mirror doors", "Spiegeltüren"],
  ["mirror_top", "Mirror at the top", "Oben Spiegel"],
  ["glass", "Glass doors", "Glastüren"],
  ["glass_top", "Glass at the top", "Oben Glas"],
];

function wheeledStool({ w, h }) {
  const m = new Model();
  const r = w / 2;
  const seat = Math.min(0.66, h * 0.62);
  // five legs on castors
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const [x, z] = [Math.cos(t) * r * 0.85, -Math.sin(t) * r * 0.85];
    m.box("dark", { x: x / 2, y: 0.05, z: z / 2, w: r * 0.85, h: 0.025, d: 0.035, ry: t });
    m.cylinder("dark", { x, y: 0, z, r: 0.025, h: 0.05, segments: 10 });
  }
  m.cylinder("metal", { y: 0.06, r: 0.025, h: seat - 0.11, segments: 12 }); // gas lift
  m.cylinder("dark", { y: seat - 0.05, r: r * 0.85, h: 0.02, segments: 24 });
  m.cylinder("fabric", { y: seat - 0.03, r: r * 0.85, h: 0.07, segments: 24 }); // round seat
  m.part("backrest", [0, seat, -r * 0.6], () => {
    m.box("metal", { y: seat, z: -r * 0.75, w: 0.03, h: h - seat - 0.12, d: 0.02 });
    m.box("fabric", { y: h - 0.16, z: -r * 0.75, w: w * 0.6, h: 0.16, d: 0.05, rx: -0.1 });
  });
  return m;
}

// ---- seating from the Kenney Furniture Kit ----------------------------------

/** sRGB "#rrggbb" as the linear colour a glTF material takes. */
const linear = (hex) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return Math.round((v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * 1000) / 1000;
  });

const COVER_COLOURS = [
  c("light_grey", "Light grey", "Hellgrau", "#b9b8b3"),
  c("anthracite", "Anthracite", "Anthrazit", "#4a4c50"),
  c("beige", "Beige", "Beige", "#d6c8b0"),
  c("sand", "Sand", "Sand", "#c2ab88"),
  c("cognac", "Cognac", "Cognac", "#9a5a32"),
  c("terracotta", "Terracotta", "Terrakotta", "#c0674a"),
  c("sage", "Sage green", "Salbeigrün", "#9fae98"),
  c("petrol", "Petrol", "Petrol", "#2f5f66"),
  c("navy", "Dark blue", "Dunkelblau", "#2b3a55"),
];
const FRAME_COLOURS = [
  c("oak", "Oak", "Eiche", "#c8a57a"),
  c("walnut", "Walnut", "Nussbaum", "#7a5640"),
  c("black", "Black", "Schwarz", "#2a2a2a"),
  c("white", "White", "Weiß", "#f2f1ed"),
  c("chrome", "Chrome", "Chrom", "#c4c9cc"),
];

/**
 * Corner sofa from Kenney's loungeSofaCorner: its long side along the back, the short
 * side coming to the front on the right as you face it. The long seat and the short
 * side are stretched between their ends, so arms and the corner keep their shape at
 * any size; `side: "left"` mirrors it.
 */
const cornerSofa = (side) => ({ w, h, d }) => {
  const m = new Model();
  m.material("cover", linear(COVER_COLOURS[0].value));
  m.material("legs", linear(FRAME_COLOURS[0].value));
  const s = h / 0.46; // Kenney's sofa is 0.46 high
  // Kenney units: x 0…0.98 (left arm to right end), z -0.98…0 (back to front of the short side)
  const stretch = (v, from, to, extra) =>
    v <= from ? v : v >= to ? v + extra : from + ((v - from) * (to - from + extra)) / (to - from);
  const wide = Math.max(-0.2, w / s - 0.98);
  const deep = Math.max(-0.15, d / s - 0.98);
  const map = ([x, y, z]) => {
    const xs = stretch(x, 0.15, 0.5, wide);
    const zs = stretch(z, -0.4, -0.15, deep);
    return [(side === "left" ? -1 : 1) * xs * s, y * s, zs * s];
  };
  const mirror = side === "left";
  for (const [name, tris] of kenneyTriangles("loungeSofaCorner")) {
    m.addTriangles(name === "wood" ? "legs" : "cover", reshape(tris, map, { mirror }));
  }
  return m;
};

/**
 * Bar stool from Kenney's stoolBar, the seat at 75 cm, with a backrest people can
 * switch on (an optional part, #237): two posts and a curved back in the frame colour.
 */
function barStool({ w, h, d }) {
  const m = new Model();
  m.material("seat", linear(COVER_COLOURS[1].value));
  m.material("frame", linear(FRAME_COLOURS[0].value));
  const seat = 0.75;
  const s = seat / 0.435; // Kenney's stool is 0.435 high
  for (const [name, tris] of kenneyTriangles("stoolBar")) {
    m.addTriangles(name === "wood" ? "frame" : "seat", reshape(tris, ([x, y, z]) => [x * s, y * s, z * s]));
  }
  // Kenney's seat: x 0…0.265, z -0.23…0 → centre and back edge in metres
  const cx = 0.1327 * s;
  const back = -0.218 * s + 0.03;
  const top = Math.max(seat + 0.2, h);
  m.part("backrest", [cx, seat, back], () => {
    for (const dx of [-0.11, 0.11]) m.box("frame", { x: cx + dx, y: seat, z: back + 0.01, w: 0.025, h: top - seat - 0.02, d: 0.02, rx: -0.08 });
    // the back: five slats on a slight curve
    for (let i = -2; i <= 2; i++) {
      const t = i * 0.16;
      m.box("frame", { x: cx + Math.sin(t) * 0.17, y: top - 0.17, z: back + 0.04 - Math.cos(t) * 0.04, w: 0.075, h: 0.15, d: 0.02, ry: -t, rx: -0.08 });
    }
  });
  return m;
}

// ---- the package -----------------------------------------------------------

const rect = (x, y, w, h, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${extra}/>`;

export const manifest = {
  schema: 1,
  id: "furniture_home",
  publisher: "domusvox",
  kind: "furniture",
  version: "2.6.0",
  name: { en: "Furniture for the home", de: "Möbel fürs Zuhause" },
  description: {
    en: "Corner sofas with the corner on the left or right, rocking chair, bar stool and stool on castors with optional backrest, wood stove, modular wardrobes and cabinets with closed, mirror or glass fronts in colours you choose, a bathroom mirror cabinet and office cabinets with hinged or sliding doors.",
    de: "Ecksofas mit der Ecke links oder rechts, Schaukelstuhl, Barhocker und Rollhocker mit abnehmbarer Rückenlehne, Kaminofen, Systemschränke und Hängeschränke mit geschlossenen, Spiegel- oder Glasfronten in wählbaren Farben, Spiegelschrank fürs Bad und Büroschränke mit Flügel- oder Schiebetüren.",
  },
  licence: "CC0-1.0",
  authors: [
    { name: "DomusVox contributors", url: "https://github.com/motom001/domusvox" },
  ],
  source: "https://github.com/motom001/domusvox-registry/tree/main/tools/models",
  domusvox: ">=0.4.0",
  dependencies: { basis: ">=1.0.0" },
  extends: null,
  content: { elements: "elements.json" },
  network: [],
  regions: ["*"],
};

export const elements = [
  ...["left", "right"].map((side) => ({
    key: `corner_sofa_${side}`,
    category: "seating",
    names: {
      en: `Corner sofa, corner on the ${side}`,
      de: `Ecksofa, Ecke ${side === "left" ? "links" : "rechts"}`,
    },
    spoken: {
      en: `L-shaped corner sofa, 2.6 by 1.8 metres, the short side on the ${side} as you face it`,
      de: `Ecksofa in L-Form, 2,6 mal 1,8 Meter, die kurze Seite ${side === "left" ? "links" : "rechts"}, wenn man davor steht`,
    },
    size: { width: 2.6, depth: 1.8, height: 0.85 },
    resize: { width: [2.0, 3.6], depth: [1.4, 2.4] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.6 }],
    scanCategories: ["sofa"],
    attribution: "Model: loungeSofaCorner from the Furniture Kit by Kenney (kenney.nl), CC0, stretched" + (side === "left" ? " and mirrored" : ""),
    colours: [
      { slot: "cover", names: { en: "Cover", de: "Bezug" }, options: COVER_COLOURS },
      { slot: "legs", names: { en: "Legs", de: "Füße" }, options: FRAME_COLOURS.filter((o) => o.key !== "chrome") },
    ],
    build: cornerSofa(side),
    symbol: svg(
      `Corner sofa, corner on the ${side}`,
      side === "right"
        ? `<path d="M2 2 H98 V98 H64 V46 H2 Z"/>\n<path d="M2 16 H84 V98" stroke-width="2"/>`
        : `<path d="M98 2 H2 V98 H36 V46 H98 Z"/>\n<path d="M98 16 H16 V98" stroke-width="2"/>`,
    ),
  })),


  {
    key: "rocking_chair",
    category: "seating",
    names: { en: "Rocking chair", de: "Schaukelstuhl" },
    spoken: { en: "Rocking chair, 65 centimetres wide", de: "Schaukelstuhl, 65 Zentimeter breit" },
    size: { width: 0.65, depth: 0.95, height: 1.05 },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.4 }, { side: "back", depth: 0.3 }],
    scanCategories: ["chair"],
    modelFit: "uniform",
    build: rockingChair,
    symbol: svg(
      "Rocking chair",
      `<path d="M10 2 Q10 50 10 98 M90 2 Q90 50 90 98" stroke-width="5"/>\n${rect(14, 22, 72, 50)}\n<line x1="14" y1="28" x2="86" y2="28"/>`,
    ),
  },

  {
    key: "wheeled_stool",
    category: "seating",
    names: { en: "Stool on castors", de: "Rollhocker" },
    spoken: { en: "Height-adjustable stool on castors, as in a practice, with or without a backrest", de: "Höhenverstellbarer Rollhocker wie in der Arztpraxis, mit oder ohne Rückenlehne" },
    size: { width: 0.55, depth: 0.55, height: 0.9 },
    resize: { height: [0.7, 1.1] },
    placement: { rule: "free" },
    scanCategories: ["chair"],
    optional: [{ node: "backrest", names: { en: "Backrest", de: "Rückenlehne" }, on: true }],
    build: wheeledStool,
    symbol: svg("Stool on castors", `<circle cx="50" cy="50" r="30"/>\n<path d="M50 50 L50 2 M50 50 L96 36 M50 50 L78 94 M50 50 L22 94 M50 50 L4 36"/>\n<path d="M30 12 H70" stroke-width="6"/>`),
  },
  {
    key: "bar_stool",
    category: "seating",
    names: { en: "Bar stool", de: "Barhocker" },
    spoken: { en: "Bar stool, seat at 75 centimetres, with or without a backrest", de: "Barhocker, Sitz auf 75 Zentimetern, mit oder ohne Rückenlehne" },
    size: { width: 0.46, depth: 0.4, height: 1.05 },
    placement: { rule: "free" },
    scanCategories: ["chair"],
    attribution: "Model: stoolBar from the Furniture Kit by Kenney (kenney.nl), CC0, with a backrest of our own",
    optional: [{ node: "backrest", names: { en: "Backrest", de: "Rückenlehne" }, on: false }],
    colours: [
      { slot: "seat", names: { en: "Seat", de: "Sitz" }, options: [COVER_COLOURS[1], ...COVER_COLOURS.filter((_, i) => i !== 1)] },
      { slot: "frame", names: { en: "Frame", de: "Gestell" }, options: FRAME_COLOURS },
    ],
    build: barStool,
    symbol: svg("Bar stool", `<ellipse cx="50" cy="50" rx="46" ry="40"/>\n<ellipse cx="50" cy="50" rx="26" ry="22" stroke-width="2"/>`),
  },
  {
    key: "wood_stove",
    category: "fireplace",
    names: { en: "Wood stove", de: "Kaminofen" },
    spoken: {
      en: "Free-standing wood stove with stone sides and a log compartment, its flue pipe rising to the chimney in the wall",
      de: "Freistehender Kaminofen mit Steinseiten und Holzfach, das Ofenrohr steigt senkrecht zum Schornstein in der Wand",
    },
    size: { width: 0.55, depth: 0.6, height: 2.2 },
    resize: { width: [0.45, 1.0], height: [1.4, 3.0] },
    moving: [
      { node: "door", names: { en: "Glass door", de: "Glastür" }, motion: "swing", axis: "y", open: -100 },
      { node: "ash_drawer", names: { en: "Ash drawer", de: "Aschekasten" }, motion: "slide", axis: "z", open: 0.25 },
    ],
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.8 }, { side: "left", depth: 0.2 }, { side: "right", depth: 0.2 }],
    scanCategories: ["fireplace"],
    optional: [{ node: "air_supply", names: { en: "Combustion air from outside", de: "Verbrennungsluft von außen" }, on: false }],
    build: woodStove,
    symbol: svg(
      "Wood stove",
      `${rect(4, 34, 92, 64)}\n<circle cx="50" cy="20" r="14"/>\n<line x1="50" y1="2" x2="50" y2="6"/>\n<path d="M30 80 Q50 50 70 80" stroke-width="2"/>`,
    ),
  },
  {
    key: "wardrobe",
    category: "storage",
    names: { en: "Modular wardrobe", de: "Systemkleiderschrank" },
    spoken: {
      en: "Wardrobe with two doors, 1 metre wide, 2.36 metres high; fronts closed, mirror or glass",
      de: "Kleiderschrank mit zwei Türen, 1 Meter breit, 2,36 Meter hoch; Fronten geschlossen, Spiegel oder Glas",
    },
    size: { width: 1.0, depth: 0.58, height: 2.36 },
    resize: { width: [0.5, 3.0], depth: [0.35, 0.7], height: [1.0, 2.6] },
    moving: hingedDoors(2),
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.6 }],
    scanCategories: ["storage"],
    variants: FRONTS.map(([key, en, de]) => ({ key, names: { en, de }, build: wardrobe(key) })),
    colours: colours(),
    symbol: svg("Wardrobe", `${rect(2, 2, 96, 96)}\n<line x1="50" y1="2" x2="50" y2="98"/>\n<line x1="2" y1="92" x2="98" y2="92" stroke-width="2"/>`),
  },
  {
    key: "wardrobe_sliding",
    category: "storage",
    names: { en: "Wardrobe with sliding doors", de: "Kleiderschrank mit Schiebetüren" },
    spoken: {
      en: "Wardrobe with two sliding doors, one with a mirror, 1.5 metres wide",
      de: "Kleiderschrank mit zwei Schiebetüren, eine mit Spiegel, 1,5 Meter breit",
    },
    size: { width: 1.5, depth: 0.66, height: 2.36 },
    resize: { width: [1.0, 3.5], height: [1.8, 2.6] },
    moving: [
      { node: "panel_right", names: { en: "Front panel", de: "Vordere Tür" }, motion: "slide", axis: "x", open: -0.7 },
      { node: "panel_left", names: { en: "Back panel", de: "Hintere Tür" }, motion: "slide", axis: "x", open: 0.7 },
    ],
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.4 }],
    scanCategories: ["storage"],
    variants: [
      { key: "one_mirror", names: { en: "One mirror door", de: "Eine Spiegeltür" }, build: slidingWardrobe(1) },
      { key: "closed", names: { en: "Closed doors", de: "Geschlossene Türen" }, build: slidingWardrobe(0) },
      { key: "mirror", names: { en: "Both doors with mirrors", de: "Beide Türen mit Spiegel" }, build: slidingWardrobe(2) },
    ],
    colours: colours(),
    symbol: svg(
      "Wardrobe with sliding doors",
      `${rect(2, 2, 96, 96)}\n<line x1="2" y1="80" x2="54" y2="80" stroke-width="2"/>\n<line x1="46" y1="90" x2="98" y2="90" stroke-width="2"/>`,
    ),
  },


  {
    key: "drawer_pedestal",
    category: "storage",
    names: { en: "Drawer pedestal on castors", de: "Rollcontainer" },
    spoken: { en: "Drawer pedestal on castors with three drawers, fits under a desk", de: "Rollcontainer mit drei Schubladen, passt unter den Schreibtisch" },
    size: { width: 0.43, depth: 0.58, height: 0.6 },
    resize: { height: [0.5, 0.75] },
    moving: [1, 2, 3].map((n) => ({
      node: `drawer_${n}`,
      names: { en: `Drawer ${n} from the top`, de: `Schublade ${n} von oben` },
      motion: "slide",
      axis: "z",
      open: 0.35,
    })),
    placement: { rule: "under", categories: ["table"] },
    clearance: [{ side: "front", depth: 0.5 }],
    colours: colours(),
    build: pedestal,
    symbol: svg("Drawer pedestal", `${rect(4, 4, 92, 92)}\n<line x1="30" y1="88" x2="70" y2="88"/>`),
  },
  {
    key: "filing_cabinet",
    category: "storage",
    names: { en: "Filing cabinet, 4 binder heights", de: "Aktenschrank, 4 Ordnerhöhen" },
    spoken: {
      en: "Filing cabinet with two doors for four rows of binders, 80 centimetres wide",
      de: "Aktenschrank mit zwei Türen für vier Ordnerreihen, 80 Zentimeter breit",
    },
    size: { width: 0.8, depth: 0.42, height: 1.5 },
    resize: { width: [0.4, 1.2], height: [0.75, 2.2] },
    moving: hingedDoors(2),
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.6 }],
    scanCategories: ["storage"],
    colours: colours(),
    build: filingCabinet,
    symbol: svg("Filing cabinet", `${rect(2, 2, 96, 96)}\n<line x1="50" y1="2" x2="50" y2="98"/>\n<path d="M2 98 A48 48 0 0 1 50 50 M98 98 A48 48 0 0 0 50 50" stroke-dasharray="6 4" stroke-width="2"/>`),
  },
  {
    key: "office_cabinet",
    category: "storage",
    names: { en: "Office cabinet, 5 binder heights", de: "Büroschrank, 5 Ordnerhöhen" },
    spoken: {
      en: "Tall office cabinet with two hinged doors for five rows of binders, 80 centimetres wide and almost 2 metres high; closed, glass at the top, or doors below and open shelves above",
      de: "Hoher Büroschrank mit zwei Flügeltüren für fünf Ordnerreihen, 80 Zentimeter breit und knapp 2 Meter hoch; geschlossen, oben Glas, oder unten Türen und oben offene Fächer",
    },
    size: { width: 0.8, depth: 0.42, height: 1.97 },
    resize: { width: [0.6, 1.2], depth: [0.35, 0.6], height: [1.5, 2.3] },
    moving: hingedDoors(2),
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.6 }],
    scanCategories: ["storage"],
    variants: [
      { key: "closed", names: { en: "Closed doors", de: "Geschlossene Türen" }, build: officeCabinet(5, "closed") },
      { key: "open_top", names: { en: "Doors below, open above", de: "Unten Türen, oben offen" }, build: officeCabinet(5, "open_top") },
      { key: "glass_top", names: { en: "Glass at the top", de: "Oben Glas" }, build: officeCabinet(5, "glass_top") },
    ],
    colours: colours(),
    symbol: svg("Office cabinet", `${rect(2, 2, 96, 96)}\n<line x1="50" y1="2" x2="50" y2="98"/>\n<path d="M2 98 A48 48 0 0 1 50 50 M98 98 A48 48 0 0 0 50 50" stroke-dasharray="6 4" stroke-width="2"/>`),
  },
  {
    key: "office_cabinet_low",
    category: "storage",
    names: { en: "Low office cabinet, 3 binder heights", de: "Büroschrank halbhoch, 3 Ordnerhöhen" },
    spoken: {
      en: "Half-height office cabinet with two hinged doors for three rows of binders, 80 centimetres wide; closed or with glass at the top",
      de: "Halbhoher Büroschrank mit zwei Flügeltüren für drei Ordnerreihen, 80 Zentimeter breit; geschlossen oder oben Glas",
    },
    size: { width: 0.8, depth: 0.42, height: 1.17 },
    resize: { width: [0.6, 1.2], depth: [0.35, 0.6], height: [0.75, 1.4] },
    moving: hingedDoors(2),
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.6 }],
    scanCategories: ["storage"],
    variants: [
      { key: "closed", names: { en: "Closed doors", de: "Geschlossene Türen" }, build: officeCabinet(3, "closed") },
      { key: "glass_top", names: { en: "Glass at the top", de: "Oben Glas" }, build: officeCabinet(3, "glass_top") },
    ],
    colours: colours(),
    symbol: svg("Low office cabinet", `${rect(2, 2, 96, 96)}\n<line x1="50" y1="2" x2="50" y2="98"/>\n<path d="M2 98 A48 48 0 0 1 50 50 M98 98 A48 48 0 0 0 50 50" stroke-dasharray="6 4" stroke-width="2"/>`),
  },
  {
    key: "office_cabinet_sliding",
    category: "storage",
    names: { en: "Office cabinet with sliding doors", de: "Büroschrank mit Schiebetüren" },
    spoken: {
      en: "Office cabinet with two sliding doors for five rows of binders, 1.2 metres wide; the doors need no room in front",
      de: "Büroschrank mit zwei Schiebetüren für fünf Ordnerreihen, 1,2 Meter breit; die Türen brauchen keinen Platz davor",
    },
    size: { width: 1.2, depth: 0.45, height: 1.97 },
    resize: { width: [1.0, 1.6], depth: [0.4, 0.6], height: [0.75, 2.3] },
    moving: [
      { node: "panel_right", names: { en: "Front door", de: "Vordere Tür" }, motion: "slide", axis: "x", open: -0.56 },
      { node: "panel_left", names: { en: "Back door", de: "Hintere Tür" }, motion: "slide", axis: "x", open: 0.56 },
    ],
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.4 }],
    scanCategories: ["storage"],
    colours: colours(),
    build: slidingOfficeCabinet(5),
    symbol: svg(
      "Office cabinet with sliding doors",
      `${rect(2, 2, 96, 96)}\n<line x1="2" y1="80" x2="54" y2="80" stroke-width="2"/>\n<line x1="46" y1="90" x2="98" y2="90" stroke-width="2"/>`,
    ),
  },
  {
    key: "sideboard",
    category: "storage",
    names: { en: "Sideboard with doors", de: "Sideboard mit Türen" },
    spoken: { en: "Low sideboard with four doors, 1.6 metres wide", de: "Niedriges Sideboard mit vier Türen, 1,6 Meter breit" },
    size: { width: 1.6, depth: 0.45, height: 0.75 },
    resize: { width: [0.8, 2.4], height: [0.4, 1.1] },
    moving: hingedDoors(4),
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.5 }],
    scanCategories: ["storage"],
    colours: colours(),
    build: sideboard,
    symbol: svg("Sideboard", `${rect(2, 2, 96, 96)}\n<path d="M26 2 V98 M50 2 V98 M74 2 V98" stroke-width="2"/>`),
  },
  {
    key: "wall_cabinet",
    category: "storage",
    names: { en: "Wall cabinet", de: "Hängeschrank" },
    spoken: {
      en: "Wall cabinet with two doors, 80 centimetres wide, hung at 1.4 metres",
      de: "Hängeschrank mit zwei Türen, 80 Zentimeter breit, auf 1,4 Metern aufgehängt",
    },
    size: { width: 0.8, depth: 0.35, height: 0.6, elevation: 1.4 },
    resize: { width: [0.3, 2.4], depth: [0.2, 0.6], height: [0.3, 1.2] },
    moving: hingedDoors(2),
    placement: { rule: "at-wall" },
    variants: [
      { key: "closed", names: { en: "Closed doors", de: "Geschlossene Türen" }, build: wallCabinet("closed") },
      { key: "glass", names: { en: "Glass doors", de: "Glastüren" }, build: wallCabinet("glass") },
      { key: "mirror", names: { en: "Mirror doors", de: "Spiegeltüren" }, build: wallCabinet("mirror") },
    ],
    colours: colours(),
    symbol: svg("Wall cabinet", `${rect(2, 2, 96, 96, ' stroke-dasharray="8 5"')}\n<line x1="2" y1="2" x2="98" y2="98" stroke-width="2"/>\n<line x1="98" y1="2" x2="2" y2="98" stroke-width="2"/>`),
  },
  {
    key: "mirror_cabinet",
    category: "bath",
    names: { en: "Mirror cabinet", de: "Spiegelschrank" },
    spoken: {
      en: "Bathroom mirror cabinet with two mirror doors and a light on top, 80 centimetres wide",
      de: "Spiegelschrank fürs Bad mit zwei Spiegeltüren und Licht oben, 80 Zentimeter breit",
    },
    size: { width: 0.8, depth: 0.16, height: 0.7, elevation: 1.2 },
    resize: { width: [0.4, 1.6], height: [0.5, 0.9] },
    moving: hingedDoors(2),
    placement: { rule: "at-wall" },
    colours: colours(),
    build: mirrorCabinet,
    symbol: svg("Mirror cabinet", `${rect(2, 2, 96, 96, ' stroke-dasharray="8 5"')}\n<line x1="8" y1="86" x2="92" y2="86" stroke-width="2"/>\n<line x1="50" y1="2" x2="50" y2="98" stroke-width="2"/>`),
  },
];
