// The solar package: solar modules for a balcony, a flat roof or the garden,
// micro inverters, a string inverter and a home battery. Models are built here (CC0).
import { Model } from "./glb.mjs";
import { svg, rect, manifest as packageManifest, atWall } from "./common.mjs";

/** The cells of a module lying in its own plane: w wide, l long, tilted by `rx` about its lower edge. */
function panel(m, { w, l, y, z, rx }) {
  m.box("metal", { y, z, w, h: l, d: 0.035, rx });
  const cols = 6;
  const rows = Math.max(4, Math.round(l / 0.17));
  const cw = (w - 0.04) / cols;
  const ch = (l - 0.04) / rows;
  // cells sit 1 mm in front of the frame, in the same tilt
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const along = 0.02 + ch * r + 0.002;
      m.box("cell", {
        x: -w / 2 + 0.02 + cw * (c + 0.5),
        y: y + Math.cos(rx) * along - Math.sin(rx) * 0.0185,
        z: z + Math.sin(rx) * along + Math.cos(rx) * 0.0185,
        w: cw - 0.004,
        h: ch - 0.004,
        d: 0.002,
        rx,
      });
    }
  }
}

function groundModule({ w, h, d }) {
  const m = new Model();
  const l = Math.hypot(h - 0.3, d - 0.1);
  const rx = -Math.atan2(d - 0.1, h - 0.3); // leans back
  panel(m, { w, l, y: 0.3, z: d / 2 - 0.05, rx });
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) {
    m.box("metal", { x, y: 0, z: 0, w: 0.04, h: 0.04, d }); // feet
    m.box("metal", { x, y: 0, z: -d / 2 + 0.05, w: 0.04, h: h - 0.02, d: 0.04 }); // back post
    m.box("metal", { x, y: 0, z: d / 2 - 0.05, w: 0.04, h: 0.32, d: 0.04 }); // front post
  }
  return m;
}

function balconyModule({ w, h, d }) {
  const m = new Model();
  const rx = -0.2; // leans a little away from the railing
  const l = h / Math.cos(rx);
  panel(m, { w, l, y: 0, z: d / 2 - 0.04, rx });
  for (const x of [-w / 2 + 0.15, w / 2 - 0.15]) {
    m.box("metal", { x, y: h - 0.05, z: 0, w: 0.04, h: 0.04, d }); // hooks over the railing
    m.box("metal", { x, y: 0, z: -d / 2 + 0.02, w: 0.04, h: h, d: 0.04 });
  }
  return m;
}

function microInverter({ w, h, d }) {
  const m = new Model();
  m.box("grey", { y: 0, w, h, d: d * 0.6, z: -d * 0.2 });
  for (let i = 0; i < 6; i++) m.box("grey", { x: -w / 2 + (w * (i + 0.5)) / 6, y: h * 0.1, z: d * 0.3, w: 0.004, h: h * 0.8, d: d * 0.4 }); // fins
  m.box("lamp", { x: w * 0.4, y: h * 0.85, z: d / 2, w: 0.006, h: 0.006, d: 0.002 });
  return m;
}

function inverter({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h, d });
  m.box("dark", { y: h * 0.62, z: d / 2, w: w * 0.4, h: h * 0.1, d: 0.004 });
  m.box("lamp", { x: -w * 0.3, y: h * 0.66, z: d / 2, w: 0.01, h: 0.01, d: 0.003 });
  for (const x of [-w * 0.3, -w * 0.1, w * 0.1, w * 0.3]) m.cylinder("dark", { x, y: -0.02, r: 0.012, h: 0.02, segments: 8 }); // cable glands
  return m;
}

function battery({ w, h, d }) {
  const m = new Model();
  const modules = Math.max(2, Math.round((h - 0.15) / 0.22));
  const mh = (h - 0.15) / modules;
  for (let i = 0; i < modules; i++) m.box("white", { y: 0.05 + i * mh, w, h: mh - 0.008, d });
  m.box("grey", { y: 0, w: w * 0.9, h: 0.05, d: d * 0.9 });
  m.box("white", { y: h - 0.1, w, h: 0.1, d }); // controller on top
  m.box("lamp", { y: h - 0.06, z: d / 2, w: w * 0.4, h: 0.006, d: 0.003 }); // state of charge bar
  return m;
}

/** A wallbox: rounded housing, status light bar, a holster with the coiled charging cable. Front is +Z. */
function wallbox({ w, h, d }) {
  const m = new Model();
  const z = -d / 2;
  m.box("dark", { y: 0.02, z: z + 0.005, w: w * 0.7, h: h * 0.6, d: 0.01 }); // wall plate
  m.box("white", { y: 0, z: z + 0.01 + (d * 0.55) / 2, w, h, d: d * 0.55 }); // housing
  const zf = z + 0.01 + d * 0.55; // front of the housing
  m.box("grey", { y: h * 0.1, z: zf + 0.001, w: w * 0.8, h: h * 0.8, d: 0.002 }); // front cover
  // the status bar shows "ready" by default; charging and fault light up over it
  m.box("green", { y: h * 0.62, z: zf + 0.0025, w: w * 0.5, h: 0.012, d: 0.001 });
  m.part("charging", [0, h * 0.62, zf], () => m.box("blue", { y: h * 0.62, z: zf + 0.0035, w: w * 0.5, h: 0.012, d: 0.001 }));
  m.part("fault", [0, h * 0.62, zf], () => m.box("red", { y: h * 0.62, z: zf + 0.0045, w: w * 0.5, h: 0.012, d: 0.001 }));
  // holster with the plug, and the charging cable hanging in a loop from the gland up to it
  const hx = w * 0.25, gx = -w * 0.05, zc = zf + 0.022, low = -0.22, c = 0.016;
  m.box("dark", { x: hx, y: h * 0.2, z: zc, w: 0.06, h: 0.09, d: 0.04 });
  m.cylinder("dark", { x: gx, y: -0.002, z: zf - 0.02, r: 0.012, h: 0.02, segments: 8 }); // cable gland
  m.box("dark", { x: gx, y: low, z: zf - 0.02, w: c, h: -low - 0.002, d: c }); // down from the gland
  m.box("dark", { x: gx, y: low - c, z: (zf - 0.02 + zc) / 2, w: c, h: c, d: zc - zf + 0.02 + c }); // forward
  m.box("dark", { x: (gx + hx) / 2, y: low - c, z: zc, w: hx - gx - c, h: c, d: c }); // across
  m.box("dark", { x: hx, y: low - c, z: zc, w: c, h: h * 0.2 - low + c, d: c }); // up to the holster
  return m;
}

export const manifest = packageManifest({
  id: "solar",
  version: "1.1.2",
  name: { en: "Solar power", de: "Solarstrom" },
  description: {
    en: "Solar modules on a stand or on the balcony railing, micro inverters, a string inverter, a home battery and a wallbox for the car.",
    de: "Solarmodule auf Ständer oder am Balkongeländer, Mikro-Wechselrichter, ein Wechselrichter, ein Batteriespeicher und eine Wallbox fürs Auto.",
  },
});

const moduleSymbol = (title) => svg(title, `${rect(2, 2, 96, 96)}\n<path d="M34 2 V98 M66 2 V98 M2 26 H98 M2 50 H98 M2 74 H98"/>`, 2);

export const elements = [
  {
    key: "solar_module",
    category: "electrical",
    names: { en: "Solar module on a stand", de: "Solarmodul auf Ständer" },
    spoken: { en: "Solar module on a stand, leaning south, for a flat roof or the garden", de: "Solarmodul auf einem Ständer, schräg gestellt, für Flachdach oder Garten" },
    size: { width: 1.13, depth: 1.0, height: 1.0 },
    resize: { width: [0.6, 2.4], depth: [0.4, 1.8], height: [0.5, 1.8] },
    placement: { rule: "free" },
    build: groundModule,
    symbol: moduleSymbol("Solar module on a stand"),
  },
  {
    key: "balcony_solar_module",
    category: "electrical",
    names: { en: "Balcony solar module", de: "Balkonkraftwerk-Modul" },
    spoken: { en: "Solar module hanging on the balcony railing", de: "Solarmodul am Balkongeländer" },
    size: { width: 1.13, depth: 0.25, height: 1.0 },
    resize: { width: [0.6, 2.4], height: [0.6, 1.8] },
    placement: atWall(),
    build: balconyModule,
    symbol: moduleSymbol("Balcony solar module"),
  },
  {
    key: "micro_inverter",
    category: "electrical",
    names: { en: "Micro inverter", de: "Mikro-Wechselrichter" },
    spoken: { en: "Micro inverter for one or two solar modules", de: "Mikro-Wechselrichter für ein oder zwei Solarmodule" },
    size: { width: 0.27, depth: 0.04, height: 0.18, elevation: 0.3 },
    placement: atWall(),
    build: microInverter,
    symbol: svg("Micro inverter", `${rect(10, 20, 80, 60)}\n<path d="M22 60 L78 40"/>\n<path d="M24 34 H40 M60 66 Q66 58 72 66 T84 66"/>`),
  },
  {
    key: "inverter",
    category: "electrical",
    names: { en: "Inverter", de: "Wechselrichter" },
    spoken: { en: "Inverter for a solar system, 1.2 metres above the floor", de: "Wechselrichter einer Solaranlage, 1,2 Meter über dem Boden" },
    size: { width: 0.45, depth: 0.18, height: 0.5, elevation: 1.2 },
    resize: { width: [0.3, 0.8], height: [0.3, 0.9] },
    placement: atWall(),
    build: inverter,
    symbol: svg("Inverter", `${rect(10, 2, 80, 60)}\n<path d="M22 50 L78 14"/>\n<path d="M24 22 H40 M56 46 Q62 38 68 46 T80 46"/>`),
  },
  {
    key: "wallbox",
    category: "electrical",
    names: { en: "Wallbox", de: "Wallbox" },
    spoken: { en: "Wallbox for charging the car, on a wall or a carport post, 1.2 metres above the ground", de: "Wallbox zum Laden des Autos, an der Wand oder am Carport-Pfosten, 1,2 Meter über dem Boden" },
    size: { width: 0.3, depth: 0.16, height: 0.4, elevation: 1.0 },
    resize: { width: [0.2, 0.45], height: [0.25, 0.6] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.6 }],
    signals: [
      { node: "charging", signal: "charging", names: { en: "Charging", de: "Lädt" } },
      { node: "fault", signal: "fault", names: { en: "Fault", de: "Störung" } },
    ],
    build: wallbox,
    symbol: svg("Wallbox", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(15, 2, 70, 40)}\n<path d="M52 10 L40 24 H52 L46 36" fill="none"/>`),
  },
  {
    key: "home_battery",
    category: "electrical",
    names: { en: "Home battery", de: "Batteriespeicher" },
    spoken: { en: "Home battery of stacked modules, 1 metre high", de: "Batteriespeicher aus gestapelten Modulen, 1 Meter hoch" },
    size: { width: 0.6, depth: 0.25, height: 1.0 },
    resize: { width: [0.4, 1.0], height: [0.5, 2.0] },
    placement: atWall(),
    clearance: [{ side: "front", depth: 0.6 }],
    build: battery,
    symbol: svg("Home battery", `${rect(10, 10, 80, 80)}\n${rect(40, 2, 20, 8)}\n<path d="M30 70 H70 M30 50 H70 M30 30 H70"/>`),
  },
];
