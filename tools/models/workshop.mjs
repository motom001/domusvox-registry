// The workshop package: a boltless heavy-duty shelf, a pegboard, bench grinder,
// drill press, welder, compressor with a compressed-air outlet, and gas
// cylinders. Models are built here from boxes and cylinders (CC0).
import { Model } from "./glb.mjs";
import { svg, rect, circle, manifest as packageManifest, atWall } from "./common.mjs";

// ---- heavy-duty shelf --------------------------------------------------------

/** A boltless shelf of angle posts with `boards` boards; an optional wooden top turns it into a workbench. */
const shelf = (boards) => ({ w, h, d }) => shelfModel({ w, h, d }, boards);

function shelfModel({ w, h, d }, boards) {
  const m = new Model();
  const a = 0.04; // flange width of the angle posts
  const t = 0.003; // sheet thickness
  const topPlate = 0.025;
  const postH = h - topPlate - 0.002;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = sx * (w / 2 - 0.005);
      const z = sz * (d / 2 - 0.005);
      m.box("steel", { x: x - (sx * a) / 2, y: 0.004, z: z - (sz * t) / 2, w: a, h: postH - 0.004, d: t }); // flange along the front or back
      m.box("steel", { x: x - (sx * t) / 2, y: 0.004, z: z - sz * (a / 2 + t), w: t, h: postH - 0.004, d: a - t }); // flange along the side
      m.box("dark", { x: x - (sx * a) / 2, y: 0, z: z - (sz * a) / 2, w: a + 0.01, h: 0.008, d: a + 0.01 }); // plastic foot
    }
  }
  // boards on beams, evenly from just above the floor to the top
  const low = 0.1;
  const high = postH - 0.035;
  for (let i = 0; i < boards; i++) {
    const y = boards === 1 ? high : low + ((high - low) * i) / (boards - 1);
    for (const sz of [-1, 1]) m.box("steel", { y, z: sz * (d / 2 - 0.005 - t - 0.015), w: w - 0.01 - 2 * t - 0.004, h: 0.035, d: 0.03 });
    for (const sx of [-1, 1]) m.box("steel", { x: sx * (w / 2 - 0.005 - t - 0.015), y, w: 0.03, h: 0.035, d: d - 0.01 - 2 * (a + t) - 0.004 });
    m.box("white", { y: y + 0.0351, w: w - 0.07, h: 0.012, d: d - 0.07 });
  }
  m.part("top", [0, postH, 0], () => m.box("woodDark", { y: postH + 0.002, w, h: topPlate, d }));
  return m;
}

// ---- pegboard ------------------------------------------------------------------

/** A wall of `panels` black pegboard panels with optional tools on hooks. Back is on the wall (-Z). */
const pegboard = (panels) => ({ w, h, d }) => pegboardModel({ w, h, d }, panels);

function pegboardModel({ w, h, d }, panels) {
  const m = new Model();
  const z = -d / 2;
  const gap = 0.004;
  const pw = (w - gap * (panels - 1)) / panels;
  for (let i = 0; i < panels; i++) {
    const x = -w / 2 + pw / 2 + i * (pw + gap);
    m.box("dark", { x, y: 0, z: z + 0.005, w: pw, h, d: 0.01 });
    // a grid of holes, drawn lighter so they read at a distance
    for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) {
      m.box("steel", { x: x - pw / 2 + (pw / 5) * (col + 0.5), y: h * (0.08 + row * 0.19), z: z + 0.0105, w: 0.012, h: 0.012, d: 0.002 });
    }
  }
  m.part("tools", [0, 0, z + 0.01], () => {
    const zf = z + 0.0106;
    // screwdriver rack with handles
    m.box("dark", { x: 0, y: h * 0.42, z: zf + 0.02, w: w * 0.22, h: 0.02, d: 0.04 });
    for (let i = 0; i < 8; i++) {
      const x = -w * 0.1 + i * w * 0.028;
      m.cylinder(i % 3 === 2 ? "signalRed" : "signalYellow", { x, y: h * 0.42 + 0.02, z: zf + 0.025, r: 0.013, h: 0.1, segments: 8 });
      m.cylinder("metal", { x, y: h * 0.42 - 0.12, z: zf + 0.025, r: 0.003, h: 0.12, segments: 6 });
    }
    // spanners hanging from hooks
    for (let i = 0; i < 5; i++) m.box("metal", { x: -w * 0.08 + i * w * 0.035, y: h * 0.62, z: zf + 0.004, w: 0.018, h: 0.14 + i * 0.015, d: 0.004 });
    // a steel square and a ruler on the right
    m.box("metal", { x: w * 0.3, y: h * 0.25, z: zf + 0.004, w: 0.03, h: h * 0.6, d: 0.003 });
    m.box("metal", { x: w * 0.3 + 0.09, y: h * 0.85 - 0.03, z: zf + 0.004, w: 0.18, h: 0.03, d: 0.003 });
    m.box("metal", { x: w * 0.18, y: h * 0.3, z: zf + 0.003, w: 0.02, h: h * 0.55, d: 0.002 });
    // hammer and pliers on the left
    m.box("woodDark", { x: -w * 0.33, y: h * 0.3, z: zf + 0.015, w: 0.025, h: 0.28, d: 0.025 });
    m.box("steel", { x: -w * 0.33, y: h * 0.3 + 0.28, z: zf + 0.015, w: 0.11, h: 0.03, d: 0.03 });
    m.box("signalRed", { x: -w * 0.22, y: h * 0.35, z: zf + 0.008, w: 0.02, h: 0.12, d: 0.012 });
    m.box("signalRed", { x: -w * 0.2, y: h * 0.35, z: zf + 0.008, w: 0.02, h: 0.12, d: 0.012 });
    // a shelf for small parts at the bottom
    m.box("dark", { y: h * 0.02, z: zf + 0.05, w: w * 0.3, h: 0.012, d: 0.1 });
    m.box("dark", { y: h * 0.02, z: zf + 0.1, w: w * 0.3, h: 0.04, d: 0.006 });
  });
  return m;
}

// ---- machines --------------------------------------------------------------------

/** A bench grinder on a pedestal: two wheels in guards either side of the motor. */
function benchGrinder({ w, h, d }) {
  const m = new Model();
  const top = h - 0.22; // pedestal height
  m.box("steel", { y: 0, w: w * 0.8, h: 0.015, d: d * 0.9 });
  m.cylinder("steel", { y: 0.015, r: 0.045, h: top - 0.03, segments: 12 });
  m.box("steel", { y: top - 0.015, w: w * 0.6, h: 0.015, d: d * 0.6 });
  const cy = top + 0.1; // axle height
  m.box("grey", { y: top, w: 0.18, h: 0.04, d: 0.16 }); // motor foot
  m.cylinder("grey", { x: -0.12, y: cy, r: 0.07, h: 0.24, axis: "x", segments: 18 }); // motor
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? 0.12 : -0.12 - 0.06;
    m.cylinder("metal", { x: s > 0 ? 0.12 : -0.185, y: cy, r: 0.012, h: 0.065, axis: "x", segments: 8 }); // shaft
    m.cylinder("stone", { x: s > 0 ? 0.15 : -0.175, y: cy, r: 0.075, h: 0.025, axis: "x", segments: 20 }); // wheel
    m.box("grey", { x: x0 + 0.03 + (s > 0 ? 0.0 : 0), y: cy + 0.03, z: -0.01, w: 0.06, h: 0.065, d: 0.17 }); // guard
    m.box("glass", { x: x0 + 0.03, y: cy + 0.06, z: 0.085, w: 0.07, h: 0.06, d: 0.004, rx: -0.4 }); // eye shield
    m.box("metal", { x: x0 + 0.03, y: cy - 0.01, z: 0.085, w: 0.04, h: 0.008, d: 0.04 }); // tool rest
  }
  return m;
}

/** A floor-standing drill press: foot, column, table, head with belt cover and feed handles. */
function drillPress({ w, h, d }) {
  const m = new Model();
  const cz = -d / 2 + 0.12; // column position
  m.box("steel", { y: 0, z: 0, w, h: 0.05, d });
  m.cylinder("metal", { y: 0.05, z: cz, r: 0.04, h: h - 0.4, segments: 16 });
  const ty = h * 0.48; // table height
  m.cylinder("steel", { y: ty - 0.08, z: cz, r: 0.055, h: 0.1, segments: 16 }); // collar
  m.box("steel", { y: ty, z: cz + 0.14, w: 0.06, h: 0.03, d: 0.2 }); // arm
  m.cylinder("steel", { y: ty + 0.03, z: cz + 0.27, r: Math.min(w * 0.4, 0.15), h: 0.025, segments: 20 }); // table
  const hy = h - 0.38;
  m.box("grey", { y: hy, z: cz + 0.13, w: w * 0.55, h: 0.26, d: 0.38 }); // head
  m.box("grey", { y: hy + 0.26, z: cz + 0.13, w: w * 0.55, h: 0.1, d: 0.38 }); // belt cover
  m.cylinder("grey", { y: hy + 0.06, z: cz - 0.12, r: 0.08, h: 0.24, segments: 16 }); // motor at the back
  m.cylinder("metal", { y: hy - 0.1, z: cz + 0.26, r: 0.025, h: 0.1, segments: 12 }); // quill
  m.cylinder("dark", { y: hy - 0.16, z: cz + 0.26, r: 0.02, h: 0.06, segments: 12 }); // chuck
  for (let k = 0; k < 3; k++) { // feed handles
    const t = (k / 3) * Math.PI * 2;
    m.box("metal", { x: w * 0.275 + 0.08, y: hy + 0.12 + Math.sin(t) * 0.08, z: cz + 0.13 + Math.cos(t) * 0.08, w: 0.012, h: 0.012, d: 0.012 });
  }
  m.cylinder("metal", { x: w * 0.275, y: hy + 0.12, z: cz + 0.13, r: 0.015, h: 0.08, axis: "x", segments: 8 });
  m.box("signalRed", { x: -w * 0.1, y: hy + 0.18, z: cz + 0.32 + 0.001, w: 0.04, h: 0.04, d: 0.01 }); // emergency stop
  return m;
}

/** A MIG welder on a trolley; an optional shielding-gas cylinder stands at the back. */
function welder({ w, h, d }) {
  const m = new Model();
  const deck = 0.22;
  m.box("steel", { y: deck - 0.02, z: 0.05, w, h: 0.02, d: d - 0.1 }); // deck
  m.cylinder("steel", { x: -w / 2, y: 0.1, z: -d / 2 + 0.12, r: 0.012, h: w, axis: "x", segments: 8 }); // axle
  for (const x of [-w / 2 - 0.01, w / 2 - 0.04]) m.cylinder("dark", { x, y: 0.1, z: -d / 2 + 0.12, r: 0.1, h: 0.05, axis: "x", segments: 18 });
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) m.cylinder("dark", { x, y: 0, z: d / 2 - 0.1, r: 0.04, h: deck - 0.02, segments: 10 }); // castors
  const by = deck;
  m.box("signalBlue", { y: by, z: 0.12, w: w * 0.75, h: 0.45, d: d * 0.6 }); // welder
  const zf = 0.12 + d * 0.3;
  m.box("dark", { y: by + 0.25, z: zf + 0.001, w: w * 0.5, h: 0.15, d: 0.004 }); // control panel
  for (const x of [-0.06, 0.06]) m.cylinder("metal", { x, y: by + 0.32, z: zf + 0.003, r: 0.018, h: 0.02, axis: "z", segments: 10 });
  m.lathe("dark", { y: by + 0.45, z: 0.12, profile: [[0.1, 0], [0.12, 0.015], [0.1, 0.03], [0.08, 0.015], [0.1, 0]], segments: 18, caps: false }); // torch hose
  m.box("steel", { y: by, z: -d / 2 + 0.06, w: w * 0.8, h: 0.8, d: 0.025 }); // handle frame at the back
  m.cylinder("steel", { x: -w * 0.4, y: by + 0.8, z: -d / 2 + 0.06, r: 0.015, h: w * 0.8, axis: "x", segments: 8 });
  m.part("gas_cylinder", [0, deck, -d / 2 + 0.2], () => {
    m.lathe("gasGrey", { y: deck, z: -d / 2 + 0.2, profile: [[0, 0], [0.1, 0], [0.1, h - deck - 0.2]], segments: 18, caps: false });
    m.lathe("gasGreen", { y: deck, z: -d / 2 + 0.2, profile: [[0.1, h - deck - 0.2], [0.075, h - deck - 0.12], [0.03, h - deck - 0.08], [0, h - deck - 0.08]], segments: 18 });
    m.cylinder("brass", { y: h - 0.08, z: -d / 2 + 0.2, r: 0.015, h: 0.08, segments: 8 });
  });
  return m;
}

/** A wheeled compressor: horizontal tank, pump and motor on top, gauges, wheels at one end. */
function compressor({ w, h, d }) {
  const m = new Model();
  const r = Math.min(d / 2 - 0.02, h * 0.3);
  const cy = r + 0.06;
  m.cylinder("signalRed", { x: -w / 2 + 0.05, y: cy, r, h: w - 0.12, axis: "x", segments: 24 }); // tank
  m.cylinder("signalRed", { x: -w / 2 + 0.03, y: cy, r: r * 0.9, h: 0.02, axis: "x", segments: 24 });
  m.cylinder("signalRed", { x: w / 2 - 0.07, y: cy, r: r * 0.9, h: 0.02, axis: "x", segments: 24 });
  for (const s of [-1, 1]) m.cylinder("dark", { x: w / 2 - 0.2, y: 0, z: s * r * 0.6, r: 0.02, h: cy - r + 0.01, segments: 8 }); // feet
  m.cylinder("steel", { x: -w / 2 + 0.1, y: 0.09, z: -d / 2, r: 0.012, h: d, axis: "z", segments: 8 }); // axle
  for (const z of [-d / 2 - 0.01, d / 2 - 0.04]) m.cylinder("dark", { x: -w / 2 + 0.1, y: 0.09, z, r: 0.09, h: 0.05, axis: "z", segments: 18 });
  const top = cy + r;
  m.box("steel", { y: top - 0.005, w: w * 0.6, h: 0.02, d: d * 0.6 }); // base plate
  m.cylinder("grey", { x: -w * 0.25, y: top + 0.1, r: 0.09, h: w * 0.28, axis: "x", segments: 16 }); // motor
  m.box("metal", { x: w * 0.12, y: top + 0.015, w: 0.12, h: 0.14, d: 0.12 }); // cylinder block
  for (let k = 0; k < 4; k++) m.box("metal", { x: w * 0.12, y: top + 0.07 + k * 0.025, w: 0.15, h: 0.008, d: 0.15 }); // cooling fins
  m.box("dark", { x: w * 0.12, y: top + 0.18, w: 0.11, h: 0.04, d: 0.11 }); // head
  m.cylinder("white", { x: w * 0.3, y: top + 0.08, z: d * 0.2, r: 0.03, h: 0.02, axis: "z", segments: 14 }); // gauges
  m.cylinder("white", { x: w * 0.38, y: top + 0.08, z: d * 0.2, r: 0.03, h: 0.02, axis: "z", segments: 14 });
  m.cylinder("brass", { x: w * 0.34, y: top + 0.02, z: d * 0.2, r: 0.012, h: 0.05, axis: "z", segments: 8 }); // air outlet
  m.cylinder("dark", { x: -w / 2, y: h - 0.03, z: 0, r: 0.016, h: w * 0.25, axis: "x", segments: 8 }); // handle
  m.box("dark", { x: -w / 2 + 0.02, y: top, w: 0.025, h: h - top - 0.02, d: 0.025 });
  return m;
}

/** A compressed-air outlet on the wall: a pipe coming down, a ball valve and a quick coupling. Back is on the wall. */
function airOutlet({ w, h, d }) {
  const m = new Model();
  const z = -d / 2;
  const pz = z + 0.03;
  m.box("grey", { y: h * 0.3, z: z + 0.005, w: w * 0.8, h: h * 0.3, d: 0.01 }); // mounting plate
  m.cylinder("signalBlue", { y: h * 0.45, z: pz, r: 0.012, h: h * 0.55, segments: 10 }); // pipe from above
  m.box("signalBlue", { y: h * 0.35, z: pz, w: 0.05, h: 0.1, d: 0.04 }); // outlet block
  m.cylinder("brass", { y: h * 0.25, z: pz, r: 0.014, h: h * 0.1, segments: 10 }); // ball valve
  m.part("valve_lever", [0, h * 0.3, pz + 0.015], () => m.box("signalRed", { x: 0.03, y: h * 0.3, z: pz + 0.022, w: 0.06, h: 0.012, d: 0.008 }));
  m.cylinder("metal", { y: h * 0.12, z: pz, r: 0.016, h: h * 0.13, segments: 12 }); // quick coupling
  m.cylinder("dark", { y: 0, z: pz, r: 0.01, h: h * 0.12, segments: 8 }); // hose
  return m;
}

/** A tall gas cylinder; the shoulder colour tells the gas (EN 1089-3). */
const gasCylinder = (body, shoulder) => ({ w, h }) => {
  const m = new Model();
  const r = w / 2 - 0.01;
  const s = h - 0.25; // where the shoulder starts
  m.lathe(body, { profile: [[0, 0], [r * 0.95, 0], [r, 0.03], [r, s]], segments: 24, caps: false });
  m.lathe(shoulder, { profile: [[r, s], [r * 0.85, s + 0.07], [r * 0.4, s + 0.12], [0.03, s + 0.13], [0, s + 0.13]], segments: 24, caps: false });
  m.cylinder("brass", { y: s + 0.13, r: 0.018, h: 0.05, segments: 10 }); // valve
  m.cylinder("metal", { y: s + 0.18 - 0.001, r: w * 0.3, h: h - s - 0.18 + 0.001, segments: 14 }); // protective cap
  return m;
};

/** An 11 kg propane bottle with a foot ring and a collar around the valve; colour slot "bottle". */
function propaneBottle({ w, h }) {
  const m = new Model();
  const r = w / 2;
  m.lathe("dark", { profile: [[r * 0.8, 0], [r * 0.82, 0.06]], segments: 24, caps: false }); // foot ring
  m.lathe("bottle", { y: 0.05, profile: [[0, 0], [r * 0.6, 0.005], [r * 0.95, 0.04], [r, 0.09], [r, h - 0.26], [r * 0.9, h - 0.18], [r * 0.5, h - 0.14], [0, h - 0.13]], segments: 28 });
  m.lathe("bottle", { y: h - 0.13, profile: [[r * 0.55, -0.02], [r * 0.6, 0.13], [r * 0.55, 0.13], [r * 0.5, -0.02]], segments: 24, caps: false }); // collar
  m.cylinder("brass", { y: h - 0.09, r: 0.02, h: 0.05, segments: 10 }); // valve
  m.cylinder("dark", { y: h - 0.04, r: 0.028, h: 0.015, segments: 10 }); // hand wheel
  return m;
}

// ---- package -------------------------------------------------------------------------

export const manifest = packageManifest({
  id: "workshop",
  version: "1.0.0",
  name: { en: "Workshop", de: "Werkstatt" },
  description: {
    en: "A heavy-duty shelf that also makes a workbench, a pegboard with tools, bench grinder, drill press, welder, compressor with a compressed-air outlet, gas cylinders and a propane bottle.",
    de: "Schwerlastregal, auch als Werkbank, Lochwand mit Werkzeug, Schleifbock, Standbohrmaschine, Schweißgerät, Kompressor mit Druckluftanschluss, Gasflaschen und Propanflasche.",
  },
});

const c = (key, en, de, value) => ({ key, names: { en, de }, value });
const GASES = [
  ["mixed", "Shielding gas (argon/CO₂)", "Schutzgas (Argon/CO₂)", "gasGrey", "gasGreen"],
  ["argon", "Argon", "Argon", "gasGrey", "gasDarkGreen"],
  ["co2", "Carbon dioxide (CO₂)", "Kohlendioxid (CO₂)", "gasGrey", "gasGrey"],
  ["oxygen", "Oxygen", "Sauerstoff", "signalBlue", "white"],
  ["acetylene", "Acetylene", "Acetylen", "gasMaroon", "gasMaroon"],
  ["nitrogen", "Nitrogen", "Stickstoff", "gasGrey", "dark"],
];

export const elements = [
  {
    key: "heavy_duty_shelf",
    category: "storage",
    names: { en: "Heavy-duty shelf", de: "Schwerlastregal" },
    spoken: { en: "Boltless heavy-duty shelf of steel angles with light boards; with a wooden top it also serves as a workbench", de: "Steckregal aus Stahlwinkeln mit hellen Böden; mit Holzplatte auch als Werkbank" },
    size: { width: 0.9, depth: 0.45, height: 1.8 },
    resize: { width: [0.6, 2.4], depth: [0.3, 0.9], height: [0.7, 2.4] },
    placement: atWall(),
    variants: [4, 2, 3].map((n) => ({ key: `boards_${n}`, names: { en: `${n} boards`, de: `${n} Böden` }, build: shelf(n) })),
    optional: [{ node: "top", names: { en: "Wooden top (workbench)", de: "Holzplatte (Werkbank)" }, on: false }],
    symbol: svg("Heavy-duty shelf", `${rect(2, 2, 96, 96)}\n${rect(2, 2, 10, 10, ' fill="currentColor"')}\n${rect(88, 2, 10, 10, ' fill="currentColor"')}\n${rect(2, 88, 10, 10, ' fill="currentColor"')}\n${rect(88, 88, 10, 10, ' fill="currentColor"')}\n<path d="M12 50 H88" stroke-width="1"/>`),
  },
  {
    key: "pegboard",
    category: "storage",
    names: { en: "Pegboard tool wall", de: "Lochwand für Werkzeug" },
    spoken: { en: "Black pegboard on the wall above the workbench, with tools on hooks", de: "Schwarze Lochwand an der Wand über der Werkbank, mit Werkzeug an Haken" },
    size: { width: 1.6, depth: 0.12, height: 0.6, elevation: 1.05 },
    resize: { width: [0.4, 4.0], height: [0.3, 1.5] },
    placement: atWall(),
    variants: [4, 1, 2, 3, 5, 6].map((n) => ({ key: `panels_${n}`, names: { en: n === 1 ? "1 panel" : `${n} panels`, de: n === 1 ? "1 Feld" : `${n} Felder` }, build: pegboard(n) })),
    optional: [{ node: "tools", names: { en: "Tools", de: "Werkzeug" }, on: true }],
    symbol: svg("Pegboard", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(2, 8, 96, 12)}\n${[12, 28, 44, 60, 76, 92].map((x) => circle(x, 14, 2, ' fill="currentColor"')).join("\n")}`),
  },
  {
    key: "bench_grinder",
    category: "appliance",
    names: { en: "Bench grinder on a stand", de: "Schleifbock mit Ständer" },
    spoken: { en: "Bench grinder with two grinding wheels on a pedestal", de: "Doppelschleifer mit zwei Schleifscheiben auf einem Standfuß" },
    size: { width: 0.45, depth: 0.3, height: 1.05 },
    resize: { width: [0.35, 0.6], depth: [0.25, 0.45], height: [0.3, 1.2] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.8 }],
    build: benchGrinder,
    symbol: svg("Bench grinder", `${rect(30, 30, 40, 40)}\n${rect(4, 20, 18, 60)}\n${rect(78, 20, 18, 60)}`),
  },
  {
    key: "drill_press",
    category: "appliance",
    names: { en: "Drill press", de: "Standbohrmaschine" },
    spoken: { en: "Floor-standing drill press, 1.6 metres high", de: "Standbohrmaschine, 1,6 Meter hoch" },
    size: { width: 0.4, depth: 0.6, height: 1.6 },
    resize: { width: [0.3, 0.6], depth: [0.4, 0.8], height: [0.8, 1.8] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.8 }],
    build: drillPress,
    symbol: svg("Drill press", `${rect(4, 4, 92, 92)}\n${circle(50, 25, 10, ' fill="currentColor"')}\n${circle(50, 65, 22)}`),
  },
  {
    key: "welder",
    category: "appliance",
    names: { en: "Welder on a trolley", de: "Schweißgerät mit Wagen" },
    spoken: { en: "Shielding-gas welder on a trolley with a gas cylinder at the back", de: "Schutzgas-Schweißgerät auf einem Wagen, hinten eine Gasflasche" },
    size: { width: 0.5, depth: 0.9, height: 1.3 },
    resize: { width: [0.35, 0.7], depth: [0.5, 1.1], height: [0.7, 1.6] },
    placement: { rule: "free" },
    optional: [{ node: "gas_cylinder", names: { en: "Gas cylinder", de: "Gasflasche" }, on: true }],
    build: welder,
    symbol: svg("Welder", `${rect(10, 30, 80, 66)}\n${circle(50, 14, 11)}\n<path d="M30 60 L45 45 L55 60 L70 45"/>`),
  },
  {
    key: "air_compressor",
    category: "appliance",
    names: { en: "Air compressor", de: "Kompressor" },
    spoken: { en: "Mobile air compressor with a horizontal tank on wheels", de: "Fahrbarer Kompressor mit liegendem Kessel" },
    size: { width: 0.8, depth: 0.4, height: 0.75 },
    resize: { width: [0.5, 1.5], depth: [0.3, 0.6], height: [0.5, 1.1] },
    placement: { rule: "free" },
    build: compressor,
    symbol: svg("Air compressor", `${rect(4, 20, 92, 60)}\n<path d="M20 50 H80 M70 40 L80 50 L70 60"/>`),
  },
  {
    key: "air_outlet",
    category: "other",
    names: { en: "Compressed-air outlet", de: "Druckluft-Entnahmestelle" },
    spoken: { en: "Compressed-air outlet on the wall with a valve and a quick coupling, fed by a fixed pipe", de: "Druckluft-Entnahmestelle an der Wand mit Ventil und Schnellkupplung, gespeist über eine feste Leitung" },
    size: { width: 0.1, depth: 0.07, height: 0.3, elevation: 1.2 },
    resize: { height: [0.2, 0.6] },
    placement: atWall(),
    moving: [{ node: "valve_lever", names: { en: "Valve", de: "Ventil" }, motion: "swing", axis: "z", open: 90 }],
    build: airOutlet,
    symbol: svg("Compressed-air outlet", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(30, 6, 40, 40)}\n<path d="M50 46 V80"/>\n${circle(50, 88, 9)}`),
  },
  {
    key: "gas_cylinder",
    category: "other",
    names: { en: "Gas cylinder", de: "Gasflasche" },
    spoken: { en: "Tall gas cylinder, its shoulder coloured by the gas it holds", de: "Hohe Gasflasche, die Schulter in der Farbe des Gases" },
    size: { width: 0.23, depth: 0.23, height: 1.55 },
    resize: { width: [0.14, 0.3], depth: [0.14, 0.3], height: [0.6, 1.8] },
    placement: { rule: "free" },
    modelFit: "uniform",
    variants: GASES.map(([key, en, de, body, shoulder]) => ({ key, names: { en, de }, build: gasCylinder(body, shoulder) })),
    symbol: svg("Gas cylinder", `${circle(50, 50, 46)}\n${circle(50, 50, 20, ' fill="currentColor"')}`),
  },
  {
    key: "propane_bottle",
    category: "other",
    names: { en: "Propane bottle", de: "Propangasflasche" },
    spoken: { en: "Propane bottle of 11 kilograms with a collar around the valve", de: "Propangasflasche mit 11 Kilogramm und Schutzkragen um das Ventil" },
    size: { width: 0.3, depth: 0.3, height: 0.59 },
    resize: { width: [0.2, 0.35], depth: [0.2, 0.35], height: [0.4, 0.9] },
    placement: { rule: "free" },
    modelFit: "uniform",
    colours: [{ slot: "bottle", names: { en: "Bottle", de: "Flasche" }, options: [c("grey", "Grey", "Grau", "#8c9096"), c("red", "Red", "Rot", "#b3261e")] }],
    build: propaneBottle,
    symbol: svg("Propane bottle", `${circle(50, 50, 46)}\n${circle(50, 50, 24)}\n${circle(50, 50, 8, ' fill="currentColor"')}`),
  },
];
