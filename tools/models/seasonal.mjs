// The seasonal package: Christmas and Easter decoration that lights up.
// Models are built here from boxes and cylinders (CC0).
import { Model } from "./glb.mjs";
import { svg, circle, manifest as packageManifest } from "./common.mjs";

function candleArch({ w, h, d }) {
  const m = new Model();
  m.box("woodDark", { y: 0, w, h: 0.04, d });
  // the arch from short segments
  const n = 15;
  const r = w / 2 - 0.02;
  const ah = h - 0.12;
  for (let i = 0; i < n; i++) {
    const t = Math.PI * (i + 0.5) / n;
    const x = -Math.cos(t) * r;
    const y = 0.04 + Math.sin(t) * ah * 0.75;
    m.box("woodDark", { x, y, w: (Math.PI * r) / n + 0.01, h: 0.025, d: d * 0.4, rz: Math.PI / 2 - t + Math.PI / 2 });
  }
  // candles along the arch
  const candles = 7;
  for (let i = 0; i < candles; i++) {
    const t = Math.PI * (i + 0.5) / candles;
    const x = -Math.cos(t) * r;
    const y = 0.04 + Math.sin(t) * ah * 0.75 + 0.015;
    m.cylinder("white", { x, y, r: 0.008, h: 0.05, segments: 8 });
    m.cylinder("lamp", { x, y: y + 0.05, r: 0.006, h: 0.015, segments: 6 });
  }
  m.box("wood", { y: 0.04, w: w * 0.5, h: 0.08, d: d * 0.2 }); // the scene in the middle
  return m;
}

/** A star from spikes: thin boxes from the centre in many directions. */
function spikes(m, { cy, r, mat, count }) {
  const dirs = [];
  for (const [rx, rz] of [[0, 0], [Math.PI, 0], [Math.PI / 2, 0], [-Math.PI / 2, 0], [0, Math.PI / 2], [0, -Math.PI / 2]]) dirs.push([rx, rz]);
  if (count > 6) {
    for (const rx of [Math.PI / 4, (3 * Math.PI) / 4, -Math.PI / 4, (-3 * Math.PI) / 4]) for (const rz of [Math.PI / 4, -Math.PI / 4]) dirs.push([rx, rz]);
    for (const [rx, rz] of [[Math.PI / 4, 0], [-Math.PI / 4, 0], [(3 * Math.PI) / 4, 0], [(-3 * Math.PI) / 4, 0], [0, Math.PI / 4], [0, -Math.PI / 4], [0, (3 * Math.PI) / 4], [0, (-3 * Math.PI) / 4]]) dirs.push([rx, rz]);
  }
  for (const [rx, rz] of dirs) {
    const s = r * 0.36;
    m.pyramid(mat, { y: cy, w: s, h: r, d: s, rx, rz });
  }
}

function hangingStar({ w, h }) {
  const m = new Model();
  const r = w / 2;
  m.cylinder("dark", { y: 2 * r, r: 0.004, h: h - 2 * r, segments: 6 }); // the cable
  spikes(m, { cy: r, r: r * 0.95, mat: "lamp", count: 26 });
  return m;
}

function windowStar({ w, h }) {
  const m = new Model();
  const r = Math.min(w, h) / 2;
  m.cylinder("dark", { y: 2 * r, r: 0.003, h: h - 2 * r, segments: 6 });
  spikes(m, { cy: r, r: r * 0.95, mat: "lamp", count: 6 });
  return m;
}

function easterTwigs({ w, h, d }) {
  const m = new Model();
  m.cylinder("glass", { y: 0, r: Math.min(w, d) * 0.22, h: h * 0.3, segments: 16 }); // vase
  const twigs = [[-0.35, 0.25], [0, 0], [0.35, -0.25], [0.15, 0.3], [-0.2, -0.3]];
  const colours = ["red", "amber", "green", "lamp"];
  twigs.forEach(([tz, tx], i) => {
    m.box("woodDark", { y: h * 0.2, w: 0.008, h: h * 0.8, d: 0.008, rz: tz * 0.6, rx: tx * 0.6 });
    for (let k = 0; k < 3; k++) {
      const along = h * (0.45 + k * 0.17);
      const x = -Math.sin(tz * 0.6) * (along - h * 0.2) + (k % 2 ? 0.02 : -0.02);
      const z = Math.sin(tx * 0.6) * (along - h * 0.2);
      m.cylinder(colours[(i + k) % colours.length], { x, y: h * 0.2 + Math.cos(tz * 0.6) * (along - h * 0.2) - 0.03 + i * 0.003, z, r: 0.014, h: 0.035, segments: 10 });
    }
  });
  return m;
}

export const manifest = packageManifest({
  id: "seasonal",
  version: "1.0.3",
  name: { en: "Seasonal decoration", de: "Saisondeko" },
  description: {
    en: "Christmas and Easter decoration that lights up: a candle arch, a window star, twigs with eggs, and a large hanging star with many points.",
    de: "Leuchtende Weihnachts- und Osterdeko: Schwibbogen, Fensterstern, Osterstrauch und ein großer hängender Stern mit vielen Zacken.",
  },
});

export const elements = [
  {
    key: "window_decoration",
    category: "decor",
    names: { en: "Window decoration", de: "Fensterdeko" },
    spoken: { en: "Decoration for the window sill that lights up", de: "Leuchtende Deko für die Fensterbank" },
    size: { width: 0.45, depth: 0.08, height: 0.3, elevation: 0.9 },
    resize: { width: [0.2, 0.9], height: [0.15, 0.6] },
    placement: { rule: "free" },
    modelFit: "uniform",
    variants: [
      { key: "candle_arch", names: { en: "Candle arch", de: "Schwibbogen" }, build: candleArch },
      { key: "easter_twigs", names: { en: "Twigs with Easter eggs", de: "Osterstrauch" }, build: easterTwigs },
    ],
    symbol: svg("Window decoration", `<path d="M10 80 A40 40 0 0 1 90 80"/>\n<path d="M6 80 H94"/>\n${[20, 35, 50, 65, 80].map((x) => circle(x, 80 - Math.sqrt(1600 - (x - 50) ** 2) + 4, 3, ' fill="currentColor"')).join("\n")}`),
  },
  {
    key: "window_star",
    category: "decor",
    names: { en: "Window star", de: "Fensterstern" },
    spoken: { en: "Glowing star hanging in the window", de: "Leuchtender Stern, der im Fenster hängt" },
    size: { width: 0.3, depth: 0.3, height: 0.5, elevation: 1.5 },
    resize: { width: [0.15, 0.6], depth: [0.15, 0.6], height: [0.2, 1.2] },
    placement: { rule: "free" },
    modelFit: "uniform",
    build: windowStar,
    symbol: svg("Window star", `<path d="M50 6 L58 42 L94 50 L58 58 L50 94 L42 58 L6 50 L42 42 Z"/>`),
  },
  {
    key: "hanging_star",
    category: "decor",
    names: { en: "Large star with many points", de: "Großer Stern mit vielen Zacken" },
    spoken: { en: "Large glowing star with many points, hanging from the ceiling, 60 centimetres across", de: "Großer leuchtender Stern mit vielen Zacken, hängt von der Decke, 60 Zentimeter Durchmesser" },
    size: { width: 0.6, depth: 0.6, height: 1.0 },
    resize: { width: [0.3, 1.2], depth: [0.3, 1.2], height: [0.4, 2.5] },
    placement: { rule: "ceiling" },
    modelFit: "uniform",
    build: hangingStar,
    symbol: svg("Large star", `${circle(50, 50, 20)}\n<path d="M50 2 V30 M50 70 V98 M2 50 H30 M70 50 H98 M16 16 L36 36 M84 16 L64 36 M16 84 L36 64 M84 84 L64 64"/>`),
  },
];
