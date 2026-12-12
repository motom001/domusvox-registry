// The safety package: one wall sign with the usual symbols as variants, fire
// extinguisher, fire blanket, first aid kit, defibrillator, heat alarm, manual
// call point and an escape plan.
// All models and pictograms are drawn here (CC0): simple shapes in the
// colours people know (green escape, red fire, yellow warning, blue
// mandatory), not copies of the ISO 7010 artwork.
import { atWall, manifest as packageManifest, svg } from "./common.mjs";
import { Model } from "./glb.mjs";

export const manifest = {
  ...packageManifest({
    id: "safety",
    version: "1.1.0",
    name: { en: "Safety", de: "Sicherheit" },
    description: {
      en: "One wall sign with a choice of symbols (emergency exit, escape route, first aid, fire extinguisher, video surveillance, fire alarm panel and more), an escape plan, fire extinguisher, fire blanket, first aid kit, defibrillator, heat alarm and call point.",
      de: "Ein Wandschild mit wählbarem Zeichen (Notausgang, Rettungsweg, Erste Hilfe, Feuerlöscher, Videoüberwachung, Brandmeldezentrale und mehr), Flucht- und Rettungsplan, Feuerlöscher, Löschdecke, Verbandkasten, Defibrillator, Wärmemelder und Druckknopfmelder.",
    },
  }),
};

const COLOURS = {
  safeGreen: [0.0, 0.42, 0.2],
  fireRed: [0.62, 0.05, 0.04],
  warnYellow: [0.95, 0.7, 0.02],
  mustBlue: [0.02, 0.22, 0.55],
  sign: [0.95, 0.95, 0.93],
  ink: [0.05, 0.05, 0.06],
};

function model() {
  const m = new Model();
  for (const [name, colour] of Object.entries(COLOURS)) m.material(name, colour);
  return m;
}

/**
 * Draws on the face of a plate `w` × `h` (front at +Z): positions in units of
 * the plate, -0.5 … 0.5 from its centre, so a pictogram fits any sign size.
 */
function face(m, { w, h, d }) {
  const z = d / 2;
  const at = (u, v) => [u * w, h / 2 + v * h];
  return {
    /** A bar centred on (u, v), `bw` wide and `bh` high, turned by `turn` radians. */
    bar(mat, u, v, bw, bh, turn = 0, layer = 1) {
      const [x, y] = at(u, v);
      // a box stands on its bottom centre: move that point so the bar's centre is at (x, y)
      const dx = (Math.sin(turn) * bh * h) / 2;
      const dy = (-Math.cos(turn) * bh * h) / 2;
      m.box(mat, { x: x + dx, y: y + dy, z: z + 0.0015 * layer, w: bw * w, h: bh * h, d: 0.0005, rz: turn });
    },
    /** A bar from (u1, v1) to (u2, v2), `thick` wide. */
    line(mat, u1, v1, u2, v2, thick, layer = 1) {
      const du = u2 - u1;
      const dv = v2 - v1;
      this.bar(mat, (u1 + u2) / 2, (v1 + v2) / 2, thick, Math.hypot(du, dv), Math.atan2(-du, dv), layer);
    },
    /** An arrow head pointing along `turn` (0 = up), its base centred on (u, v). */
    head(mat, u, v, size, turn = 0, layer = 1) {
      const [x, y] = at(u, v);
      m.pyramid(mat, { x, y, z: z + 0.0015 * layer, w: size * w, h: size * h * 0.8, d: 0.0005, rz: -turn });
    },
    /** A ring of short bars. */
    ring(mat, u, v, r, thick, layer = 1, segments = 20) {
      for (let i = 0; i < segments; i++) {
        const t = (i / segments) * Math.PI * 2;
        this.bar(mat, u + Math.cos(t) * r, v + Math.sin(t) * r, (Math.PI * 2 * r) / segments + 0.01, thick, t + Math.PI / 2, layer);
      }
    },
    /** A filled disc made of bars. */
    disc(mat, u, v, r, layer = 1) {
      const n = 8;
      for (let i = 0; i < n; i++) this.bar(mat, u, v, r * 2, r * 2 * Math.cos(Math.asin(0)), (i / n) * Math.PI, layer);
    },
  };
}

/** A sign: a plate in `colour`, a thin white rim, and a pictogram drawn by `draw`. */
const sign = (colour, draw) => ({ w, h }) => {
  const m = model();
  // layers 1.5 mm apart, so no two faces share a plane once fitted to the sign's depth
  m.box("sign", { y: 0, w, h, d: 0.004, z: -0.002 });
  m.box(colour, { y: h * 0.04, w: w * 0.92, h: h * 0.92, d: 0.005, z: -0.0005 });
  draw(face(m, { w, h, d: 0.004 }));
  return m;
};

const arrow = (f, turn) => {
  f.bar("sign", -0.1 * Math.sin(turn), 0, 0.12, 0.42, turn);
  f.head("sign", 0.1 * Math.sin(turn), 0.1 * Math.cos(turn), 0.34, turn);
};

const VARIANTS = [
  {
    key: "emergency_exit",
    names: { en: "Emergency exit", de: "Notausgang" },
    build: sign("safeGreen", (f) => {
      // a door frame with a figure running out of it
      f.bar("sign", -0.32, 0, 0.05, 0.7);
      f.bar("sign", -0.05, 0, 0.05, 0.7);
      f.bar("sign", -0.185, 0.33, 0.32, 0.05);
      f.disc("sign", 0.16, 0.24, 0.05);
      f.bar("sign", 0.15, 0.02, 0.07, 0.3, -0.35);
      f.bar("sign", 0.22, -0.22, 0.06, 0.22, 0.5);
      f.bar("sign", 0.07, -0.22, 0.06, 0.22, -0.6);
      f.bar("sign", 0.2, 0.08, 0.2, 0.05, 0.3);
    }),
  },
  {
    key: "escape_left",
    names: { en: "Escape route to the left", de: "Rettungsweg nach links" },
    build: sign("safeGreen", (f) => arrow(f, -Math.PI / 2)),
  },
  {
    key: "escape_right",
    names: { en: "Escape route to the right", de: "Rettungsweg nach rechts" },
    build: sign("safeGreen", (f) => arrow(f, Math.PI / 2)),
  },
  {
    key: "first_aid",
    names: { en: "First aid", de: "Erste Hilfe" },
    build: sign("safeGreen", (f) => {
      f.bar("sign", 0, 0, 0.22, 0.66);
      f.bar("sign", 0, 0, 0.66, 0.22);
    }),
  },

  {
    key: "fire_extinguisher",
    names: { en: "Fire extinguisher", de: "Feuerlöscher" },
    build: sign("fireRed", (f) => {
      f.bar("sign", 0.04, -0.08, 0.22, 0.5);
      f.bar("sign", 0.04, 0.22, 0.1, 0.1);
      f.bar("sign", -0.1, 0.26, 0.22, 0.05);
      f.bar("sign", -0.2, 0.06, 0.05, 0.34, 0.15);
    }),
  },
  {
    key: "fire_alarm",
    names: { en: "Fire alarm call point", de: "Brandmelder (Handmelder)" },
    build: sign("fireRed", (f) => {
      f.bar("sign", 0, 0, 0.56, 0.56);
      f.bar("fireRed", 0, 0, 0.38, 0.38, 0, 2);
      f.disc("sign", 0, 0, 0.09, 3);
    }),
  },

  {
    key: "video_surveillance",
    names: { en: "Video surveillance", de: "Videoüberwachung" },
    build: sign("sign", (f) => {
      f.bar("ink", -0.04, 0.08, 0.46, 0.22, -0.25);
      f.bar("ink", 0.26, -0.06, 0.12, 0.08, -0.25);
      f.bar("ink", -0.22, -0.12, 0.05, 0.3);
      f.bar("ink", -0.22, -0.28, 0.22, 0.05);
    }),
  },
  {
    key: "fire_alarm_panel",
    names: { en: "Fire alarm panel (BMZ)", de: "Brandmeldezentrale (BMZ)" },
    build: sign("fireRed", (f) => {
      f.bar("sign", 0, 0, 0.62, 0.46);
      for (const u of [-0.18, 0, 0.18]) f.disc("fireRed", u, 0.08, 0.05, 2);
      f.bar("fireRed", 0, -0.1, 0.4, 0.06, 0, 2);
    }),
  },
  {
    key: "key_box",
    names: { en: "Key box for the fire brigade", de: "Feuerwehr-Schlüsseldepot" },
    build: sign("fireRed", (f) => {
      f.ring("sign", -0.16, 0.12, 0.13, 0.06);
      f.bar("sign", 0.08, -0.04, 0.42, 0.07, -0.75);
      f.bar("sign", 0.2, -0.2, 0.05, 0.12, -0.75);
    }),
  },
  {
    key: "gas_shutoff",
    names: { en: "Main gas shut-off", de: "Gas-Hauptabsperrung" },
    build: sign("warnYellow", (f) => {
      f.bar("ink", 0, -0.04, 0.7, 0.12);
      f.disc("ink", 0, -0.04, 0.12, 2);
      f.bar("ink", 0, 0.08, 0.05, 0.2, 0, 2);
      f.bar("ink", 0, 0.24, 0.36, 0.06, 0, 2);
    }),
  },
  {
    key: "electric_voltage",
    names: { en: "Danger: electric voltage", de: "Warnung vor elektrischer Spannung" },
    build: sign("warnYellow", (f) => {
      f.line("ink", 0.14, 0.36, -0.06, 0.0, 0.09);
      f.line("ink", -0.1, 0.0, 0.12, 0.04, 0.09);
      f.line("ink", 0.08, 0.04, -0.1, -0.24, 0.09);
      f.head("ink", -0.1, -0.2, 0.2, Math.PI + 0.57);
    }),
  },
  {
    key: "no_smoking",
    names: { en: "No smoking", de: "Rauchen verboten" },
    build: sign("sign", (f) => {
      f.bar("ink", 0, -0.02, 0.5, 0.1);
      f.ring("fireRed", 0, 0, 0.34, 0.08, 2, 28);
      f.bar("fireRed", 0, 0, 0.08, 0.68, Math.PI / 4, 2);
    }),
  },

];

/** A fire extinguisher on its wall bracket: red bottle, black valve and hose. */
function extinguisher({ w, h }) {
  const m = model();
  const r = w * 0.4;
  m.cylinder("fireRed", { r, h: h * 0.82, segments: 24 });
  m.lathe("fireRed", { y: h * 0.82, profile: [[r, 0], [r * 0.8, h * 0.05], [r * 0.3, h * 0.08], [0, h * 0.08]], segments: 24 });
  m.cylinder("ink", { y: h * 0.88, r: r * 0.28, h: h * 0.07, segments: 12 });
  m.box("ink", { y: h * 0.93, z: 0, w: w * 0.7, h: h * 0.03, d: r * 0.4, rz: 0.12 });
  m.box("ink", { x: r * 0.9, y: h * 0.25, w: 0.02, h: h * 0.6, d: 0.02 }); // hose
  m.box("sign", { y: h * 0.35, z: r * 0.98, w: w * 0.5, h: h * 0.25, d: 0.002 }); // label
  return m;
}

/** A fire blanket in its red pouch, two tapes hanging below. */
function blanket({ w, h, d }) {
  const m = model();
  m.box("fireRed", { y: h * 0.12, w, h: h * 0.88, d });
  m.box("sign", { y: h * 0.5, z: d / 2, w: w * 0.6, h: h * 0.3, d: 0.002 });
  for (const x of [-w * 0.25, w * 0.25]) m.box("ink", { x, y: 0, z: d * 0.2, w: w * 0.08, h: h * 0.14, d: 0.004 });
  return m;
}

/** A first aid kit on the wall: white case with a green cross. */
function firstAidKit({ w, h, d }) {
  const m = model();
  m.box("sign", { y: 0, w, h, d });
  m.box("safeGreen", { y: h * 0.22, z: d / 2, w: w * 0.16, h: h * 0.56, d: 0.002 });
  m.box("safeGreen", { y: h * 0.42, z: d / 2, w: w * 0.44, h: h * 0.16, d: 0.002 });
  m.box("ink", { y: h * 0.96, z: d / 2, w: w * 0.3, h: h * 0.03, d: 0.006 });
  return m;
}

/** A heat alarm on the ceiling: a flat white dome with a dark sensor in the middle. */
function heatAlarm({ w, h }) {
  const m = model();
  const r = w / 2;
  m.lathe("sign", { profile: [[0, 0], [r * 0.7, 0.003], [r, h * 0.6], [r, h], [0, h]], segments: 36 });
  m.cylinder("ink", { y: -0.002, r: r * 0.18, h: 0.004, segments: 16 });
  m.cylinder("fireRed", { x: r * 0.5, y: 0.001, r: 0.003, h: 0.002, segments: 8 });
  return m;
}

/** A defibrillator (AED) in its green wall cabinet, a white heart with a flash on the door. */
function defibrillator({ w, h, d }) {
  const m = model();
  m.box("safeGreen", { y: 0, w, h, d });
  const z = d / 2;
  m.box("sign", { y: h * 0.2, z, w: w * 0.7, h: h * 0.6, d: 0.002 });
  // the heart: two round lobes and a square turned on its corner, then the flash; layers 1.5 mm apart
  const lobe = w * 0.1;
  for (const x of [-0.075, 0.075]) {
    m.cylinder("fireRed", { x: x * w, y: h * 0.52, z: z + 0.0015, r: lobe, h: 0.001, segments: 20, axis: "z" });
  }
  const side = w * 0.2;
  const turn = Math.PI / 4;
  const cy = h * 0.44; // centre of the turned square
  m.box("fireRed", {
    x: (Math.sin(turn) * side) / 2,
    y: cy - (Math.cos(turn) * side) / 2,
    z: z + 0.003,
    w: side,
    h: side,
    d: 0.001,
    rz: turn,
  });
  m.box("sign", { x: w * 0.01, y: h * 0.36, z: z + 0.0045, w: w * 0.035, h: h * 0.2, d: 0.001, rz: 0.35 });
  m.box("ink", { y: h * 0.92, z, w: w * 0.3, h: h * 0.03, d: 0.006 });
  return m;
}

/** A manual call point: a red box with a white window to press in. */
function callPoint({ w, h, d }) {
  const m = model();
  m.box("fireRed", { y: 0, w, h, d });
  m.box("sign", { y: h * 0.2, z: d / 2, w: w * 0.6, h: h * 0.6, d: 0.002 });
  m.cylinder("ink", { y: h * 0.5, z: d / 2 + 0.0015, r: w * 0.08, h: 0.001, segments: 12, axis: "z" });
  return m;
}

/** An escape plan in a frame: white sheet, green escape routes, a grid of rooms. */
function escapePlan({ w, h, d }) {
  const m = model();
  m.box("ink", { y: 0, w, h, d });
  m.box("sign", { y: h * 0.03, z: d / 2, w: w * 0.95, h: h * 0.94, d: 0.002 });
  const z = d / 2 + 0.002;
  for (const x of [-0.3, -0.05, 0.2]) m.box("ink", { x: x * w, y: h * 0.25, z, w: 0.003, h: h * 0.6, d: 0.001 });
  for (const y of [0.25, 0.55, 0.85]) m.box("ink", { y: y * h, z, w: w * 0.8, h: 0.003, d: 0.001 });
  m.box("safeGreen", { x: -0.175 * w, y: h * 0.38, z: z + 0.0015, w: w * 0.6, h: h * 0.05, d: 0.001 });
  m.box("safeGreen", { x: 0.33 * w, y: h * 0.12, z: z + 0.0015, w: w * 0.05, h: h * 0.3, d: 0.001 });
  m.box("fireRed", { x: -0.12 * w, y: h * 0.62, z: z + 0.0015, w: w * 0.05, h: h * 0.07, d: 0.001 }); // you are here
  return m;
}

const wallSymbol = (title, body) => svg(title, `<line x1="0" y1="2" x2="100" y2="2"/>\n${body}`);

export const elements = [
  {
    key: "sign",
    category: "decor",
    names: { en: "Sign", de: "Schild" },
    spoken: {
      en: "Sign on the wall, 2 metres above the floor; choose its symbol: emergency exit, escape route, fire extinguisher, video surveillance and others",
      de: "Schild an der Wand, 2 Meter über dem Boden; das Zeichen wählst du aus: Notausgang, Rettungsweg, Feuerlöscher, Videoüberwachung und weitere",
    },
    size: { width: 0.2, depth: 0.01, height: 0.2, elevation: 2.0 },
    resize: { width: [0.1, 0.6], height: [0.1, 0.6] },
    placement: atWall(),
    variants: VARIANTS,
    symbol: wallSymbol("Sign", `<rect x="10" y="2" width="80" height="14"/>\n<path d="M30 16 L50 40 L70 16"/>`),
  },
  {
    key: "escape_plan",
    category: "decor",
    names: { en: "Escape plan", de: "Flucht- und Rettungsplan" },
    spoken: {
      en: "Escape and rescue plan in a frame on the wall, A3 landscape, 1.5 metres above the floor",
      de: "Flucht- und Rettungsplan im Rahmen an der Wand, A3 quer, 1,5 Meter über dem Boden",
    },
    size: { width: 0.42, depth: 0.015, height: 0.3, elevation: 1.5 },
    resize: { width: [0.3, 0.84], height: [0.21, 0.6] },
    placement: atWall(),
    build: escapePlan,
    symbol: wallSymbol("Escape plan", `<rect x="4" y="2" width="92" height="12"/>\n<path d="M20 14 V30 M50 14 V30 M80 14 V30"/>`),
  },
  {
    key: "fire_extinguisher",
    category: "other",
    names: { en: "Fire extinguisher", de: "Feuerlöscher" },
    spoken: {
      en: "Fire extinguisher on a wall bracket, 6 litres of foam, handle about 1 metre above the floor",
      de: "Feuerlöscher an der Wandhalterung, 6 Liter Schaum, Griff etwa 1 Meter über dem Boden",
    },
    size: { width: 0.18, depth: 0.18, height: 0.58, elevation: 0.45 },
    resize: { height: [0.35, 0.8] },
    placement: atWall(),
    modelFit: "uniform",
    build: extinguisher,
    symbol: wallSymbol("Fire extinguisher", `<circle cx="50" cy="50" r="40"/>\n<path d="M50 50 L82 20" stroke-width="8"/>`),
  },
  {
    key: "fire_blanket",
    category: "other",
    names: { en: "Fire blanket", de: "Löschdecke" },
    spoken: {
      en: "Fire blanket in its pouch on the wall near the stove, 1.4 metres above the floor",
      de: "Löschdecke im Beutel an der Wand nahe dem Herd, 1,4 Meter über dem Boden",
    },
    size: { width: 0.25, depth: 0.06, height: 0.3, elevation: 1.4 },
    placement: atWall(),
    build: blanket,
    symbol: wallSymbol("Fire blanket", `<rect x="6" y="2" width="88" height="40"/>\n<path d="M30 42 V70 M70 42 V70"/>`),
  },
  {
    key: "first_aid_kit",
    category: "other",
    names: { en: "First aid kit", de: "Verbandkasten" },
    spoken: {
      en: "First aid kit on the wall, 1.4 metres above the floor",
      de: "Verbandkasten an der Wand, 1,4 Meter über dem Boden",
    },
    size: { width: 0.4, depth: 0.14, height: 0.3, elevation: 1.4 },
    placement: atWall(),
    build: firstAidKit,
    symbol: wallSymbol("First aid kit", `<rect x="4" y="2" width="92" height="80"/>\n<path d="M50 20 V64 M28 42 H72" stroke-width="10"/>`),
  },
  {
    key: "defibrillator",
    category: "other",
    names: { en: "Defibrillator (AED)", de: "Defibrillator (AED)" },
    spoken: {
      en: "Automated external defibrillator in a green wall cabinet, 1.2 metres above the floor",
      de: "Automatisierter externer Defibrillator im grünen Wandkasten, 1,2 Meter über dem Boden",
    },
    size: { width: 0.42, depth: 0.2, height: 0.42, elevation: 1.2 },
    placement: atWall(),
    build: defibrillator,
    symbol: wallSymbol("Defibrillator", `<rect x="4" y="2" width="92" height="80"/>\n<path d="M50 70 L22 42 A14 14 0 0 1 50 26 A14 14 0 0 1 78 42 Z"/>\n<path d="M54 30 L44 50 H56 L46 66" stroke-width="5"/>`),
  },
  {
    key: "manual_call_point",
    category: "electrical",
    names: { en: "Manual call point", de: "Druckknopfmelder" },
    spoken: {
      en: "Red fire alarm call point on the wall, press the window to raise the alarm, 1.4 metres above the floor",
      de: "Roter Druckknopfmelder an der Wand, Scheibe eindrücken löst Feueralarm aus, 1,4 Meter über dem Boden",
    },
    size: { width: 0.09, depth: 0.05, height: 0.09, elevation: 1.4 },
    placement: atWall(),
    build: callPoint,
    symbol: wallSymbol("Manual call point", `<rect x="10" y="2" width="80" height="80"/>\n<rect x="28" y="20" width="44" height="44"/>\n<circle cx="50" cy="42" r="8" fill="currentColor"/>`),
  },
  {
    key: "heat_alarm",
    category: "electrical",
    names: { en: "Heat alarm", de: "Wärmemelder" },
    spoken: {
      en: "Heat alarm on the ceiling, for the kitchen, where a smoke alarm would sound from cooking",
      de: "Wärmemelder an der Decke, für die Küche, wo ein Rauchmelder beim Kochen auslösen würde",
    },
    size: { width: 0.1, depth: 0.1, height: 0.045 },
    placement: { rule: "ceiling" },
    build: heatAlarm,
    symbol: svg("Heat alarm", `<circle cx="50" cy="50" r="44"/>\n<path d="M50 24 V62" stroke-width="8"/>\n<circle cx="50" cy="68" r="10" fill="currentColor"/>`),
  },
];
