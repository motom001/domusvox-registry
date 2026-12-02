// The garden package: a carport, a well pump and a watering controller for
// the garden tap. Models are built here from boxes and cylinders (CC0).
import { Model } from "./glb.mjs";
import { svg, rect, circle, manifest as packageManifest, atWall } from "./common.mjs";

/** A carport with `posts` posts on each long side. */
const carport = (posts) => ({ w, h, d }) => carportModel({ w, h, d }, posts);

function carportModel({ w, h, d }, posts) {
  const m = new Model();
  const post = 0.12;
  const roof = 0.18;
  const slope = 0.06; // the roof falls towards the back
  for (const x of [-w / 2 + post, w / 2 - post]) {
    for (let i = 0; i < posts; i++) {
      const z = -d / 2 + post + ((d - 2 * post) * i) / (posts - 1);
      const top = h - roof - slope * ((d / 2 - z) / d);
      m.box("wood", { x, y: 0.03, z, w: post, h: top - 0.03, d: post });
      m.box("grey", { x, y: 0, z, w: post + 0.06, h: 0.03, d: post + 0.06 }); // post base
    }
    m.box("wood", { x, y: h - roof - slope, z: 0, w: post, h: roof * 0.8, d: d + 0.2, rx: -Math.atan2(slope, d) }); // beam
  }
  m.box("grey", { y: h - roof * 0.3 - slope, z: 0, w: w + 0.3, h: roof * 0.3, d: d + 0.4, rx: -Math.atan2(slope, d) }); // roof sheet
  m.box("woodDark", { y: h - roof * 0.45 - slope / 2, z: d / 2 + 0.2, w: w + 0.32, h: roof * 0.45, d: 0.04 }); // fascia
  return m;
}

function wellPump({ w, h, d }) {
  const m = new Model();
  m.box("green", { y: 0.04, w, h: h * 0.55, d });
  m.box("dark", { y: 0, w: w * 0.9, h: 0.04, d: d * 0.9 });
  m.cylinder("green", { y: h * 0.59, r: Math.min(w, d) * 0.3, h: h * 0.3, segments: 16 }); // motor
  m.cylinder("dark", { x: w / 2, y: h * 0.35, r: 0.025, h: 0.12, axis: "x", segments: 10 }); // outlet
  m.cylinder("dark", { x: -w / 2 - 0.12, y: h * 0.2, r: 0.03, h: 0.12, axis: "x", segments: 10 }); // inlet from the well
  m.cylinder("metal", { y: h * 0.89, r: 0.03, h: h * 0.11, segments: 10 }); // pressure gauge
  m.part("light", [w / 2 - 0.03, h * 0.5, d / 2], () => m.box("lamp", { x: w / 2 - 0.04, y: h * 0.48, z: d / 2 + 0.001, w: 0.01, h: 0.01, d: 0.002 }));
  return m;
}

function tapController({ w, h, d }) {
  const m = new Model();
  m.cylinder("brass", { y: h * 0.82, z: -d / 2, r: 0.012, h: d * 0.5, axis: "z", segments: 10 }); // the tap
  m.box("brass", { y: h * 0.86, z: -d / 2 + 0.03, w: 0.05, h: 0.012, d: 0.012 }); // tap handle
  m.box("white", { y: h * 0.2, z: 0, w, h: h * 0.6, d: d * 0.6 }); // controller body
  m.box("green", { y: h * 0.25, z: d * 0.3, w: w * 0.7, h: h * 0.4, d: 0.004 }); // button panel
  m.cylinder("dark", { y: 0, z: 0, r: 0.014, h: h * 0.2, segments: 10 }); // hose connector
  m.part("light", [0, h * 0.55, d * 0.3], () => m.box("lamp", { y: h * 0.55, z: d * 0.3 + 0.003, w: 0.01, h: 0.006, d: 0.002 }));
  return m;
}

/** A box from a to b (a rod) of thickness t. */
function rod(m, mat, a, b, t = 0.012) {
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(dx, dy, dz);
  const flat = Math.hypot(dx, dz);
  m.box(mat, { x: a[0], y: a[1], z: a[2], w: t, h: len, d: t, rz: Math.atan2(flat, dy), ry: flat ? Math.atan2(dz, -dx) : 0 });
}

/** One square lantern with leaded glass, standing on (x, y, z). Its lamp goes into the "light" part. */
function lantern(m, { x, y, z, s }) {
  m.box("metal", { x, y, z, w: s * 0.55, h: s * 0.08, d: s * 0.55 }); // base
  const gy = y + s * 0.08;
  const gh = s * 0.62;
  const k = s * 0.24; // half width of the glass at the bottom
  // four panes of clear glass with an amber diamond, framed by corner posts
  for (const [px, pz, ry] of [[0, k, 0], [k, 0, Math.PI / 2], [0, -k, Math.PI], [-k, 0, -Math.PI / 2]]) {
    m.box("glass", { x: x + px, y: gy, z: z + pz, w: 2 * k, h: gh, d: 0.004, ry });
    const out = 0.004;
    const [ox, oz] = [Math.sin(ry) * out, Math.cos(ry) * out];
    m.pyramid("amber", { x: x + px + ox, y: gy + gh * 0.32, z: z + pz + oz, w: s * 0.14, h: gh * 0.18, d: 0.002, ry });
    m.pyramid("amber", { x: x + px + ox, y: gy + gh * 0.32, z: z + pz + oz, w: s * 0.14, h: gh * 0.18, d: 0.002, ry, rx: Math.PI });
  }
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) m.box("metal", { x: x + cx * k, y: gy + 0.0015, z: z + cz * k, w: 0.012, h: gh - 0.003, d: 0.012 });
  m.box("metal", { x, y: gy + gh, z, w: 2 * k + 0.04, h: s * 0.05, d: 2 * k + 0.04 }); // eave
  m.pyramid("metal", { x, y: gy + gh + s * 0.05, z, w: 2 * k + 0.02, h: s * 0.26, d: 2 * k + 0.02 }); // roof
  m.cylinder("metal", { x, y: gy + gh + s * 0.28, z, r: 0.012, h: s * 0.12, segments: 8 }); // finial
  m.pyramid("metal", { x, y: gy + gh + s * 0.4, z, w: 0.03, h: s * 0.1, d: 0.03 });
}

/** A garden lamp post: a fluted column on a foot, `heads` lanterns on curved arms (1 to 3). */
const lanternPost = (heads) => (size) => lanternPostModel(size, heads);

function lanternPostModel({ w, h, d }, heads) {
  const m = new Model();
  const s = 0.36; // lantern height
  const armY = h - s - 0.1;
  m.lathe("metal", { profile: [[0.1, 0], [0.1, 0.03], [0.085, 0.05], [0.07, 0.2], [0.05, 0.32], [0.045, 0.36], [0.05, 0.38], [0.04, 0.4], [0, 0.4]], segments: 8 }); // foot
  m.lathe("metal", { y: 0.4, profile: [[0.04, 0], [0.035, 0.6], [0.042, 0.62], [0.042, 0.66], [0.032, 0.68], [0.03, armY - 0.4 + 0.15], [0, armY - 0.4 + 0.15]], segments: 12 }); // column
  const reach = w / 2 - s * 0.3;
  const spots = heads === 1 ? [] : heads === 2 ? [[-reach, 0], [reach, 0]] : [[-reach, 0], [reach, 0], [0, -(d / 2 - s * 0.3)]];
  for (const [ax, az] of spots) {
    const len = Math.hypot(ax, az);
    const [ux, uz] = [ax / len, az / len];
    rod(m, "metal", [ux * 0.03, armY, uz * 0.03], [ax, armY, az], 0.022); // arm
    // a curl below the arm: a quarter circle of short rods
    let prev = [ux * 0.03, armY - 0.14, uz * 0.03];
    for (let i = 1; i <= 6; i++) {
      const a = (i / 6) * (Math.PI / 2);
      const r = len * 0.55;
      const pt = [ux * (0.03 + r * Math.sin(a)), armY - 0.14 + 0.14 * (1 - Math.cos(a)), uz * (0.03 + r * Math.sin(a))];
      rod(m, "metal", prev, pt, 0.012);
      prev = pt;
    }
    lantern(m, { x: ax, y: armY + 0.011, z: az, s });
  }
  if (heads === 1) lantern(m, { x: 0, y: armY + 0.15, z: 0, s });
  else m.pyramid("metal", { y: armY + 0.15, w: 0.05, h: 0.12, d: 0.05 }); // top of the column between the lanterns
  m.part("light", [0, armY, 0], () => {
    const at = heads === 1 ? [[0, armY + 0.15, 0]] : spots.map(([x, z]) => [x, armY + 0.011, z]);
    for (const [x, y, z] of at) m.cylinder("lamp", { x, y: y + s * 0.15, z, r: s * 0.12, h: s * 0.4, segments: 10 }); // glowing bulb inside
  });
  return m;
}

/**
 * A stone fountain: an upright boulder with a brass tap and a hollowed stone
 * basin in front with a drain. Front is +Z. "water" shows while the tap runs.
 */
function stoneFountain({ w, h, d }) {
  const m = new Model();
  // the boulder: a lumpy column, a little narrower than deep, standing at the back
  const bz = -d / 2 + 0.17;
  const bh = h;
  const lumps = [[0.13, 0], [0.16, 0.08], [0.15, 0.25], [0.17, 0.42], [0.15, 0.6], [0.16, 0.72], [0.13, 0.86], [0.08, 0.96], [0, 1]];
  m.lathe("stone", { x: -w * 0.12, z: bz, profile: lumps.map(([r, t]) => [r, t * bh]), segments: 9, scaleX: 1.25 });
  // the basin: a low oval stone, hollowed out from the top
  const bw = w / 2;
  const bd = d * 0.42;
  const by = 0.36;
  const cz = d / 2 - bd;
  const sx = bw / bd;
  const outer = [[bd * 0.75, 0], [bd * 0.95, by * 0.3], [bd, by * 0.7], [bd * 0.92, by]];
  const inner = [[bd * 0.7, by], [bd * 0.6, by * 0.75], [bd * 0.35, by * 0.55], [0, by * 0.5]];
  m.lathe("stone", { x: w * 0.06, z: cz, profile: [...outer, ...inner], segments: 16, scaleX: sx });
  m.cylinder("metal", { x: w * 0.06, y: by * 0.5, z: cz, r: 0.03, h: 0.004, segments: 12 }); // drain
  // the brass tap on the front of the boulder
  const ty = h * 0.62;
  const tz = bz + 0.17;
  const tx = -w * 0.12;
  m.cylinder("brass", { x: tx, y: ty, z: tz - 0.03, r: 0.035, h: 0.035, axis: "z", segments: 12 }); // rosette
  m.cylinder("brass", { x: tx, y: ty, z: tz, r: 0.012, h: 0.1, axis: "z", segments: 8 }); // pipe
  m.cylinder("brass", { x: tx, y: ty - 0.07, z: tz + 0.09, r: 0.013, h: 0.07, segments: 8 }); // spout, pointing down
  m.part("tap_handle", [tx, ty + 0.012, tz + 0.05], () => {
    m.cylinder("brass", { x: tx, y: ty + 0.012, z: tz + 0.05, r: 0.006, h: 0.05, segments: 6 });
    m.cylinder("brass", { x: tx, y: ty + 0.062, z: tz + 0.05, r: 0.028, h: 0.012, segments: 8 }); // wheel
  });
  // running water from the spout into the basin
  m.part("water", [tx, ty - 0.07, tz + 0.09], () => m.cylinder("glass", { x: tx, y: by * 0.5 + 0.005, z: tz + 0.09, r: 0.006, h: ty - 0.07 - by * 0.5 - 0.005, segments: 8 }));
  return m;
}

/**
 * A mailbox column for the front gate: `boxes` letterboxes (1 to 6) with flaps,
 * a parcel box below, and a top with doorbell, intercom and house number.
 * Front is +Z. "bell_ring" and "intercom_talk" light up while someone rings or talks.
 */
const mailboxColumn = (boxes) => (size) => mailboxColumnModel(size, boxes);

function mailboxColumnModel({ w, h, d }, boxes) {
  const m = new Model();
  const t = 0.015; // sheet and frame
  const z = d / 2; // front face of the carcass
  m.box("dark", { y: 0, w: w - 0.04, h: 0.05, d: d - 0.04 }); // foot
  m.box("body", { y: 0.05, w, h: h - 0.05, d: d - 0.01, z: -0.005 }); // carcass, its front 5 mm behind z
  // parcel box: a plain panel behind, the door in front when the option is on
  const [p0, p1] = [0.1, 0.58];
  m.box("front", { y: p0, z: z - 0.004, w: w - 2 * t, h: p1 - p0, d: 0.004 });
  m.part("parcel_door", [-(w / 2 - t), p0, z], () => {
    m.box("front", { y: p0, z: z + 0.01, w: w - 2 * t, h: p1 - p0, d: 0.02 });
    m.box("metal", { x: w / 2 - 0.06, y: (p0 + p1) / 2 - 0.05, z: z + 0.025, w: 0.015, h: 0.1, d: 0.01 });
    m.box("dark", { y: p1 - 0.08, z: z + 0.0205, w: w * 0.4, h: 0.03, d: 0.001 }); // label
  });
  // letterboxes: one or two columns, up to three rows
  const cols = boxes > 3 ? 2 : 1;
  const rows = Math.ceil(boxes / cols);
  const [b0, b1] = [0.62, 1.22];
  const bw = (w - 2 * t - (cols - 1) * 0.006) / cols;
  const bh = (b1 - b0 - (rows - 1) * 0.006) / rows;
  for (let i = 0; i < boxes; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = -w / 2 + t + bw / 2 + c * (bw + 0.006);
    const y = b1 - (r + 1) * bh - r * 0.006;
    const hinge = x - bw / 2; // all flaps hinged on the left
    m.part(`box_${i + 1}`, [hinge, y, z], () => {
      m.box("front", { x, y, z: z + 0.008, w: bw, h: bh, d: 0.016 });
      m.box("dark", { x, y: y + bh - Math.min(0.05, bh * 0.3), z: z + 0.0165, w: bw * 0.7, h: 0.012, d: 0.001 }); // slot
      m.box("lamp", { x, y: y + bh * 0.25, z: z + 0.0165, w: bw * 0.45, h: 0.018, d: 0.001 }); // name tag
      m.cylinder("metal", { x: x + bw / 2 - 0.03, y: y + bh * 0.25 + 0.009, z: z + 0.016, r: 0.007, h: 0.006, axis: "z", segments: 10 }); // lock
    });
  }
  // top module
  const top = 1.26;
  m.box("dark", { y: top, z: z - 0.002, w: w - 2 * t, h: h - top - 0.11, d: 0.004 }); // panel
  m.part("intercom", [0, top, z], () => {
    for (let k = 0; k < 5; k++) m.box("grey", { x: -w * 0.18, y: top + 0.04 + k * 0.016, z: z + 0.003, w: w * 0.3, h: 0.006, d: 0.004 }); // speaker grille
    m.cylinder("pane", { x: -w * 0.18, y: top + 0.15, z: z, r: 0.012, h: 0.006, axis: "z", segments: 14 }); // camera
  });
  m.part("intercom_talk", [0, top, z], () => m.box("green", { x: -w * 0.18, y: top + 0.018, z: z + 0.0045, w: w * 0.3, h: 0.008, d: 0.002 }));
  m.part("bell", [w * 0.2, top, z], () => {
    m.cylinder("metal", { x: w * 0.2, y: top + 0.08, z: z, r: 0.016, h: 0.008, axis: "z", segments: 16 }); // button
    m.box("lamp", { x: w * 0.2, y: top + 0.13, z: z + 0.0025, w: w * 0.3, h: 0.025, d: 0.002 }); // name plate
  });
  m.part("bell_ring", [w * 0.2, top, z], () => m.cylinder("lamp", { x: w * 0.2, y: top + 0.08, z: z + 0.001, r: 0.024, h: 0.004, axis: "z", segments: 20 }));
  m.part("house_number", [0, h - 0.1, z], () => {
    m.box("lamp", { y: h - 0.1, z: z + 0.004, w: w * 0.6, h: 0.08, d: 0.008 }); // lit plate
    for (const x of [-0.03, 0.03]) m.box("dark", { x, y: h - 0.085, z: z + 0.0085, w: 0.03, h: 0.05, d: 0.001 }); // digits
  });
  m.box("body", { y: h - 0.015, w: w + 0.02, h: 0.015, d: d + 0.01 }); // cap
  return m;
}

export const manifest = packageManifest({
  id: "garden",
  version: "1.3.0",
  name: { en: "Garden", de: "Garten" },
  description: {
    en: "A carport with a flat roof, a mailbox column with doorbell and intercom, a garden lamp post with lanterns, a stone fountain with tap, a well pump for garden watering and a watering controller at the garden tap.",
    de: "Ein Carport mit Flachdach, eine Briefkastensäule mit Klingel und Sprechanlage, eine Gartenlaterne, ein Steinbrunnen, eine Brunnenpumpe für die Gartenbewässerung und eine Bewässerungssteuerung am Gartenwasserhahn.",
  },
});

const c = (key, en, de, value) => ({ key, names: { en, de }, value });
const COLUMN_COLOURS = [
  c("anthracite", "Anthracite", "Anthrazit", "#3b3f44"),
  c("white", "White", "Weiß", "#f2f1ed"),
  c("stainless", "Stainless steel", "Edelstahl", "#b9bcbd"),
  c("black", "Black", "Schwarz", "#1d1e20"),
  c("corten", "Rust brown", "Rostbraun", "#8a4b2a"),
];

export const elements = [
  {
    key: "stone_fountain",
    category: "decor",
    names: { en: "Stone fountain with tap", de: "Steinbrunnen mit Wasserhahn" },
    spoken: { en: "Upright natural stone with a brass tap and a hollowed stone basin in front, about 1 metre high", de: "Aufrechter Naturstein mit Messing-Wasserhahn und davor ein ausgehöhltes Steinbecken, etwa 1 Meter hoch" },
    size: { width: 0.7, depth: 0.75, height: 1.0 },
    resize: { width: [0.4, 1.4], depth: [0.4, 1.4], height: [0.6, 1.6] },
    placement: { rule: "free" },
    moving: [{ node: "tap_handle", names: { en: "Tap", de: "Wasserhahn" }, motion: "swing", axis: "y", open: 90 }],
    signals: [{ node: "water", signal: "running", names: { en: "Water running", de: "Wasser läuft" } }],
    build: stoneFountain,
    symbol: svg("Stone fountain", `<ellipse cx="38" cy="25" rx="30" ry="20"/>\n<ellipse cx="55" cy="68" rx="40" ry="28"/>\n<circle cx="55" cy="68" r="4" fill="currentColor"/>`),
  },
  {
    key: "lantern_post",
    category: "lighting",
    names: { en: "Garden lamp post with lanterns", de: "Gartenlaterne" },
    spoken: { en: "Nostalgic garden lamp post, 2.2 metres high, with lanterns of leaded glass on curved arms", de: "Nostalgische Gartenlaterne, 2,2 Meter hoch, mit Bleiglas-Laternen an geschwungenen Armen" },
    size: { width: 0.75, depth: 0.5, height: 2.2 },
    resize: { width: [0.4, 1.2], depth: [0.3, 0.9], height: [1.6, 3.0] },
    placement: { rule: "free" },
    variants: [3, 1, 2].map((n) => ({ key: `lanterns_${n}`, names: { en: n === 1 ? "1 lantern" : `${n} lanterns`, de: n === 1 ? "1 Laterne" : `${n} Laternen` }, build: lanternPost(n) })),
    optional: [{ node: "light", names: { en: "Light on", de: "Licht an" }, on: false }],
    symbol: svg("Garden lamp post", `<circle cx="50" cy="50" r="10" fill="currentColor"/>\n<path d="M50 50 H10 M50 50 H90 M50 50 V10"/>\n${rect(2, 42, 16, 16)}\n${rect(82, 42, 16, 16)}\n${rect(42, 2, 16, 16)}`),
  },
  {
    key: "mailbox_column",
    category: "other",
    names: { en: "Mailbox column", de: "Briefkastensäule" },
    spoken: { en: "Freestanding mailbox column at the gate with letterboxes, a parcel box, doorbell, intercom and house number", de: "Freistehende Briefkastensäule am Tor mit Briefkästen, Paketfach, Klingel, Sprechanlage und Hausnummer" },
    size: { width: 0.4, depth: 0.32, height: 1.6 },
    resize: { width: [0.3, 0.8], depth: [0.2, 0.5], height: [1.2, 2.0] },
    placement: { rule: "free" },
    variants: [2, 1, 3, 4, 5, 6].map((n) => ({ key: `boxes_${n}`, names: { en: n === 1 ? "1 letterbox" : `${n} letterboxes`, de: n === 1 ? "1 Briefkasten" : `${n} Briefkästen` }, build: mailboxColumn(n) })),
    colours: [
      { slot: "body", names: { en: "Column", de: "Säule" }, options: COLUMN_COLOURS },
      { slot: "front", names: { en: "Flaps", de: "Klappen" }, options: COLUMN_COLOURS },
    ],
    moving: [
      ...[1, 2, 3, 4, 5, 6].map((n) => ({ node: `box_${n}`, names: { en: `Letterbox ${n}`, de: `Briefkasten ${n}` }, motion: "swing", axis: "y", open: -100 })),
      { node: "parcel_door", names: { en: "Parcel box", de: "Paketfach" }, motion: "swing", axis: "y", open: -100 },
    ],
    optional: [
      { node: "parcel_door", names: { en: "Parcel box", de: "Paketfach" }, on: true },
      { node: "bell", names: { en: "Doorbell", de: "Klingel" }, on: true },
      { node: "intercom", names: { en: "Intercom with camera", de: "Sprechanlage mit Kamera" }, on: true },
      { node: "house_number", names: { en: "Lit house number", de: "Beleuchtete Hausnummer" }, on: true },
    ],
    signals: [
      { node: "bell_ring", signal: "ringing", names: { en: "Someone rang", de: "Es hat geklingelt" } },
      { node: "intercom_talk", signal: "talking", names: { en: "Intercom in use", de: "Sprechanlage aktiv" } },
    ],
    symbol: svg("Mailbox column", `${rect(10, 20, 80, 60)}\n<line x1="10" y1="80" x2="90" y2="80" stroke-width="4"/>\n<line x1="30" y1="50" x2="70" y2="50"/>`),
  },
  {
    key: "carport",
    category: "other",
    names: { en: "Carport", de: "Carport" },
    spoken: { en: "Carport with a flat roof for one car, 3 by 5 metres", de: "Carport mit Flachdach für ein Auto, 3 mal 5 Meter" },
    size: { width: 3.0, depth: 5.0, height: 2.4 },
    resize: { width: [2.5, 8.0], depth: [4.0, 9.0], height: [2.1, 3.2] },
    placement: { rule: "free" },
    variants: [3, 2, 4, 5, 6].map((n) => ({ key: `posts_${n}`, names: { en: `${n} posts per side`, de: `${n} Pfosten je Seite` }, build: carport(n) })),
    symbol: svg("Carport", `${rect(2, 2, 96, 96, ' stroke-dasharray="8 5"')}\n${rect(2, 2, 6, 6, ' fill="currentColor"')}\n${rect(92, 2, 6, 6, ' fill="currentColor"')}\n${rect(2, 92, 6, 6, ' fill="currentColor"')}\n${rect(92, 92, 6, 6, ' fill="currentColor"')}\n<path d="M2 2 L98 98 M98 2 L2 98" stroke-width="1"/>`),
  },
  {
    key: "well_pump",
    category: "appliance",
    names: { en: "Well pump", de: "Brunnenpumpe" },
    spoken: { en: "Garden pump that lifts water from the well for watering", de: "Gartenpumpe, die Wasser aus dem Brunnen für die Bewässerung fördert" },
    size: { width: 0.45, depth: 0.25, height: 0.35 },
    placement: { rule: "free" },
    build: wellPump,
    symbol: svg("Well pump", `${circle(50, 50, 40)}\n<path d="M30 70 L70 30 M50 30 H70 V50"/>`),
  },
  {
    key: "watering_controller",
    category: "appliance",
    names: { en: "Watering controller at the tap", de: "Bewässerungssteuerung am Wasserhahn" },
    spoken: { en: "Watering controller on the garden tap, measures the water used", de: "Bewässerungssteuerung am Gartenwasserhahn, misst das verbrauchte Wasser" },
    size: { width: 0.09, depth: 0.12, height: 0.2, elevation: 0.5 },
    placement: atWall(),
    build: tapController,
    symbol: svg("Watering controller", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(30, 20, 40, 50)}\n<path d="M50 2 V20 M50 70 V98" />\n<path d="M40 40 Q50 30 60 40"/>`),
  },
];
