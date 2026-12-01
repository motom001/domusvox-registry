// The furniture_home package: pieces people miss in a plain home plan.
// Models are built here (CC0) or taken from the Kenney Furniture Kit (CC0).
import { Model } from "./glb.mjs";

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
      m.box(pane, { x, y: y0 + split, z: z + (pane === "glass" ? 0.012 : 0.016), w: dw - gap - 2 * f + 0.004, h: h - split - f - 0.004, d: 0.006 });
      if (!full && !top) throw new Error(`unknown front ${kind}`);
    }
    const right = i % 2 === 0; // handle on the side that meets the neighbour
    const hx = x + (right ? 1 : -1) * (dw / 2 - 0.05);
    if (handle === "vertical") m.box("metal", { x: hx, y: y0 + Math.min(h * 0.45, 0.9), z: z + 0.035, w: 0.015, h: 0.2, d: 0.02 });
    else if (handle === "top") m.box("metal", { x, y: y0 + h - 0.06, z: z + 0.035, w: Math.min(0.16, dw * 0.5), h: 0.015, d: 0.02 });
    else if (handle === "bottom") m.box("metal", { x, y: y0 + 0.04, z: z + 0.035, w: Math.min(0.16, dw * 0.5), h: 0.015, d: 0.02 });
  }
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
    m.box("front", { x, y: 0.002, z: d / 2 + 0.01, w: dw - 0.004, h: h - 0.004, d: 0.02 });
    m.box("mirror", { x, y: 0.012, z: d / 2 + 0.021, w: dw - 0.024, h: h - 0.024, d: 0.003 });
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
  m.box("front", { x: -w / 4 + 0.01, y: 0.09, z: z + 0.015, w: pw, h: h - 0.16, d: 0.02 });
  m.box("front", { x: w / 4 - 0.01, y: 0.09, z: z + 0.045, w: pw, h: h - 0.16, d: 0.02 });
  if (mirrors >= 1) m.box("mirror", { x: w / 4 - 0.01, y: 0.15, z: z + 0.056, w: pw - 0.08, h: h - 0.28, d: 0.004 });
  if (mirrors >= 2) m.box("mirror", { x: -w / 4 + 0.01, y: 0.15, z: z + 0.026, w: pw - 0.08, h: h - 0.28, d: 0.004 });
  m.box("metal", { x: -w / 2 + 0.05, y: 0.9, z: z + 0.027, w: 0.015, h: 0.3, d: 0.004 });
  m.box("metal", { x: w / 2 - 0.05, y: 0.9, z: z + 0.059, w: 0.015, h: 0.3, d: 0.004 });
  return m;
}

function pedestal({ w, h, d }) {
  const m = new Model();
  const castor = 0.05;
  m.box("body", { y: castor, w, h: h - castor, d, z: 0 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    m.cylinder("dark", { x: x * (w / 2 - 0.05), y: 0.025, z: z * (d / 2 - 0.06) - 0.02, r: 0.025, h: 0.04, axis: "x", segments: 8 });
    m.box("dark", { x: x * (w / 2 - 0.05), y: 0.03, z: z * (d / 2 - 0.06), w: 0.03, h: castor - 0.03, d: 0.03 });
  }
  const fronts = [0.12, (h - castor - 0.12) / 2, (h - castor - 0.12) / 2];
  let y = castor;
  for (const fh of fronts.reverse()) {
    m.box("front", { y: y + 0.002, z: d / 2 + 0.01, w: w - 0.006, h: fh - 0.004, d: 0.02 });
    m.box("metal", { y: y + fh - 0.05, z: d / 2 + 0.03, w: w * 0.45, h: 0.015, d: 0.02 });
    y += fh;
  }
  return m;
}

function filingCabinet({ w, h, d }) {
  const m = new Model();
  const z = body(m, { w, h, d, plinth: 0.05 });
  doors(m, { w, h: h - 0.05, z, y0: 0.05, count: 2 });
  m.cylinder("metal", { x: 0.06, y: h - 0.12, z: z + 0.02, r: 0.01, h: 0.012, axis: "z", segments: 8 }); // lock
  return m;
}

function sideboard({ w, h, d }) {
  const m = new Model();
  const z = body(m, { w, h, d, plinth: 0.05 });
  m.box("body", { y: h - 0.02, w: w + 0.01, h: 0.025, d: d + 0.02, z: 0.005 });
  doors(m, { w, h: h - 0.075, z, y0: 0.05, count: Math.max(2, Math.round(w / 0.4)), handle: "top" });
  return m;
}

function desk({ w, h, d }) {
  const m = new Model();
  const top = 0.025;
  m.box("front", { y: h - top, w, h: top, d });
  for (const x of [-1, 1]) {
    m.box("grey", { x: x * (w / 2 - 0.08), y: 0, w: 0.06, h: 0.03, d: d - 0.1 }); // foot
    m.box("grey", { x: x * (w / 2 - 0.08), y: 0.03, w: 0.06, h: h - top - 0.03, d: 0.06, z: 0 });
    m.box("grey", { x: x * (w / 2 - 0.08), y: h - top - 0.04, w: 0.05, h: 0.04, d: d - 0.1 }); // bracket
  }
  m.box("grey", { y: h - top - 0.04, w: w - 0.2, h: 0.04, d: 0.03, z: -d / 2 + 0.1 }); // frame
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
    m.box(mat, { x: x * (w / 2 - 0.04), y: seatY, z: sz + sd / 2 - 0.03, w: 0.03, h: 0.22, d: 0.03 });
  }
  return m;
}

// ---- heating ---------------------------------------------------------------

function woodStove({ w, h, d }) {
  const m = new Model();
  const bw = w;
  const bd = 0.42;
  const bz = d / 2 - bd / 2; // body at the front, flue pipe runs back to the wall
  const bodyH = 1.05;
  m.box("grey", { y: 0, z: bz, w: bw - 0.08, h: 0.08, d: bd - 0.06 }); // base
  m.box("dark", { y: 0.08, z: bz, w: bw, h: bodyH - 0.08, d: bd });
  m.box("grey", { y: bodyH, z: bz, w: bw + 0.02, h: 0.03, d: bd + 0.02 }); // top plate
  const fz = bz + bd / 2;
  m.box("grey", { y: 0.4, z: fz + 0.005, w: bw - 0.06, h: 0.5, d: 0.012 }); // door frame
  m.box("pane", { y: 0.44, z: fz + 0.012, w: bw - 0.14, h: 0.42, d: 0.006 });
  m.box("fire", { y: 0.46, z: fz + 0.016, w: bw - 0.26, h: 0.12, d: 0.004 });
  m.box("metal", { x: bw / 2 - 0.06, y: 0.6, z: fz + 0.03, w: 0.02, h: 0.12, d: 0.025 }); // handle
  m.box("grey", { y: 0.12, z: fz + 0.005, w: bw - 0.06, h: 0.2, d: 0.012 }); // ash drawer
  // flue: up from the top, then back into the wall
  const r = 0.075;
  const up = h - bodyH - 2 * r - 0.01;
  m.cylinder("dark", { y: bodyH + 0.03, z: bz, r, h: up, segments: 12 });
  m.cylinder("dark", { y: h - 2 * r, z: -d / 2, r, h: bz + d / 2 + r, segments: 12, axis: "z" });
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

// ---- the package -----------------------------------------------------------

const rect = (x, y, w, h, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${extra}/>`;

export const manifest = {
  schema: 1,
  id: "furniture_home",
  publisher: "domusvox",
  kind: "furniture",
  version: "1.0.0",
  name: { en: "Furniture for the home", de: "Möbel fürs Zuhause" },
  description: {
    en: "Corner sofa, rocking chair, bar stool, wood stove, modular wardrobes and cabinets with closed, mirror or glass fronts in colours of your choice, a bathroom mirror cabinet, and office furniture.",
    de: "Ecksofa, Schaukelstuhl, Barhocker, Kaminofen, Systemschränke und Hängeschränke mit geschlossenen, Spiegel- oder Glasfronten in wählbaren Farben, Spiegelschrank fürs Bad und Büromöbel.",
  },
  licence: "CC0-1.0",
  authors: [
    { name: "DomusVox contributors", url: "https://github.com/motom001/domusvox" },
    { name: "Kenney", url: "https://kenney.nl/assets/furniture-kit" },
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
  {
    key: "corner_sofa_left",
    category: "seating",
    names: { en: "Corner sofa, corner on the left", de: "Ecksofa, Ecke links" },
    spoken: {
      en: "L-shaped corner sofa, 2.6 by 1.8 metres, the short side on the left as you face it",
      de: "Ecksofa in L-Form, 2,6 mal 1,8 Meter, die kurze Seite links, wenn man davor steht",
    },
    size: { width: 2.6, depth: 1.8, height: 0.85 },
    resize: { width: [1.8, 3.6], depth: [1.4, 2.8] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.5 }],
    scanCategories: ["sofa"],
    kenney: { file: "loungeSofaCorner.glb", mirror: true },
    symbol: svg("Corner sofa, corner on the left", `${rect(2, 2, 96, 96)}\n<path d="M2 30 H98 M30 30 V98"/>`),
  },
  {
    key: "corner_sofa_right",
    category: "seating",
    names: { en: "Corner sofa, corner on the right", de: "Ecksofa, Ecke rechts" },
    spoken: {
      en: "L-shaped corner sofa, 2.6 by 1.8 metres, the short side on the right as you face it",
      de: "Ecksofa in L-Form, 2,6 mal 1,8 Meter, die kurze Seite rechts, wenn man davor steht",
    },
    size: { width: 2.6, depth: 1.8, height: 0.85 },
    resize: { width: [1.8, 3.6], depth: [1.4, 2.8] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.5 }],
    scanCategories: ["sofa"],
    kenney: { file: "loungeSofaCorner.glb" },
    symbol: svg("Corner sofa, corner on the right", `${rect(2, 2, 96, 96)}\n<path d="M2 30 H98 M70 30 V98"/>`),
  },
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
    key: "bar_stool",
    category: "seating",
    names: { en: "Bar stool", de: "Barhocker" },
    spoken: { en: "Bar stool, seat at 75 centimetres", de: "Barhocker, Sitz auf 75 Zentimetern" },
    size: { width: 0.4, depth: 0.4, height: 0.75 },
    resize: { height: [0.6, 0.85] },
    placement: { rule: "under", categories: ["table", "kitchen"] },
    scanCategories: ["chair"],
    kenney: { file: "stoolBar.glb" },
    symbol: svg("Bar stool", `<circle cx="50" cy="50" r="46"/>\n<circle cx="50" cy="50" r="30"/>`),
  },
  {
    key: "wood_stove",
    category: "fireplace",
    names: { en: "Wood stove", de: "Kaminofen" },
    spoken: {
      en: "Free-standing wood stove in front of the wall, with a flue pipe into the chimney",
      de: "Freistehender Kaminofen vor der Wand, mit Ofenrohr in den Schornstein",
    },
    size: { width: 0.55, depth: 0.65, height: 1.45 },
    resize: { width: [0.4, 1.0], height: [1.1, 2.4] },
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.8 }, { side: "left", depth: 0.2 }, { side: "right", depth: 0.2 }],
    scanCategories: ["fireplace"],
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
    key: "desk",
    category: "table",
    names: { en: "Desk", de: "Schreibtisch" },
    spoken: { en: "Desk, 1.6 metres wide", de: "Schreibtisch, 1,6 Meter breit" },
    size: { width: 1.6, depth: 0.8, height: 0.74 },
    resize: { width: [0.8, 2.4], depth: [0.6, 1.0], height: [0.65, 1.25] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.8 }],
    scanCategories: ["table"],
    colours: [
      { slot: "front", names: { en: "Top", de: "Platte" }, options: CABINET_COLOURS },
    ],
    build: desk,
    symbol: svg("Desk", `${rect(2, 2, 96, 96)}\n<line x1="8" y1="8" x2="8" y2="92" stroke-width="2"/>\n<line x1="92" y1="8" x2="92" y2="92" stroke-width="2"/>`),
  },
  {
    key: "office_chair",
    category: "seating",
    names: { en: "Office chair", de: "Bürostuhl" },
    spoken: { en: "Swivel office chair with armrests", de: "Drehbarer Bürostuhl mit Armlehnen" },
    size: { width: 0.65, depth: 0.65, height: 1.1 },
    placement: { rule: "under", categories: ["table"] },
    scanCategories: ["chair"],
    kenney: { file: "chairDesk.glb" },
    symbol: svg("Office chair", `<circle cx="50" cy="50" r="46" stroke-dasharray="6 6"/>\n${rect(22, 30, 56, 52)}\n<line x1="22" y1="26" x2="78" y2="26" stroke-width="6"/>`),
  },
  {
    key: "drawer_pedestal",
    category: "storage",
    names: { en: "Drawer pedestal on castors", de: "Rollcontainer" },
    spoken: { en: "Drawer pedestal on castors with three drawers, fits under a desk", de: "Rollcontainer mit drei Schubladen, passt unter den Schreibtisch" },
    size: { width: 0.43, depth: 0.58, height: 0.6 },
    resize: { height: [0.5, 0.75] },
    placement: { rule: "under", categories: ["table"] },
    clearance: [{ side: "front", depth: 0.5 }],
    colours: colours(),
    build: pedestal,
    symbol: svg("Drawer pedestal", `${rect(4, 4, 92, 92)}\n<line x1="30" y1="88" x2="70" y2="88"/>`),
  },
  {
    key: "filing_cabinet",
    category: "storage",
    names: { en: "Filing cabinet", de: "Aktenschrank" },
    spoken: {
      en: "Filing cabinet with two doors for four rows of binders, 80 centimetres wide",
      de: "Aktenschrank mit zwei Türen für vier Ordnerreihen, 80 Zentimeter breit",
    },
    size: { width: 0.8, depth: 0.42, height: 1.5 },
    resize: { width: [0.4, 1.2], height: [0.75, 2.2] },
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.6 }],
    scanCategories: ["storage"],
    colours: colours(),
    build: filingCabinet,
    symbol: svg("Filing cabinet", `${rect(2, 2, 96, 96)}\n<line x1="50" y1="2" x2="50" y2="98"/>\n<path d="M2 98 A48 48 0 0 1 50 50 M98 98 A48 48 0 0 0 50 50" stroke-dasharray="6 4" stroke-width="2"/>`),
  },
  {
    key: "sideboard",
    category: "storage",
    names: { en: "Sideboard with doors", de: "Sideboard mit Türen" },
    spoken: { en: "Low sideboard with four doors, 1.6 metres wide", de: "Niedriges Sideboard mit vier Türen, 1,6 Meter breit" },
    size: { width: 1.6, depth: 0.45, height: 0.75 },
    resize: { width: [0.8, 2.4], height: [0.4, 1.1] },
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
    placement: { rule: "at-wall" },
    colours: colours(),
    build: mirrorCabinet,
    symbol: svg("Mirror cabinet", `${rect(2, 2, 96, 96, ' stroke-dasharray="8 5"')}\n<line x1="8" y1="86" x2="92" y2="86" stroke-width="2"/>\n<line x1="50" y1="2" x2="50" y2="98" stroke-width="2"/>`),
  },
];
