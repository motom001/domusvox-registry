// The electrical package: sockets, switches, lights and smoke alarms.
// All models are built here (CC0). Wall elements face +Z (the room); ceiling
// elements hang from their top face at the ceiling.
import { Model } from "./glb.mjs";

const svg = (title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4">\n  <title>${title}</title>\n${body
    .trim()
    .split("\n")
    .map((l) => `  ${l.trim()}`)
    .join("\n")}\n</svg>\n`;

function plate(m, { w, h, d }) {
  m.box("white", { y: 0, w, h, d, z: 0 });
  return d / 2;
}

function socket({ w, h, d }) {
  const m = new Model();
  const z = plate(m, { w, h, d });
  const n = Math.max(1, Math.round(w / 0.075));
  const cw = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + cw * (i + 0.5);
    m.cylinder("front", { x, y: h / 2, z: z - 0.004, r: Math.min(cw, h) * 0.32, h: 0.006, axis: "z", segments: 16 });
    for (const dx of [-1, 1]) m.cylinder("dark", { x: x + dx * 0.0095, y: h / 2, z: z + 0.0015, r: 0.0025, h: 0.001, axis: "z", segments: 6 });
  }
  return m;
}

function dataSocket({ w, h, d }) {
  const m = new Model();
  const z = plate(m, { w, h, d });
  for (const x of [-0.013, 0.013]) m.box("dark", { x, y: h / 2 - 0.006, z: z + 0.0005, w: 0.014, h: 0.012, d: 0.001 });
  return m;
}

function lightSwitch({ w, h, d }) {
  const m = new Model();
  const z = plate(m, { w, h, d });
  m.box("front", { y: h * 0.18, z: z + 0.004, w: w * 0.68, h: h * 0.64, d: 0.008, rx: -0.03 });
  return m;
}

function pendant({ w, h, d }) {
  const m = new Model();
  const shade = Math.min(0.3, h * 0.4);
  m.cylinder("white", { y: h - 0.02, r: 0.05, h: 0.02, segments: 12 }); // canopy
  m.cylinder("dark", { y: shade, r: 0.004, h: h - shade - 0.02, segments: 6 }); // cord
  // a cone-like shade from three rings
  const r = Math.min(w, d) / 2;
  m.cylinder("white", { y: 0, r, h: shade * 0.35, segments: 20 });
  m.cylinder("white", { y: shade * 0.35, r: r * 0.75, h: shade * 0.35, segments: 20 });
  m.cylinder("white", { y: shade * 0.7, r: r * 0.4, h: shade * 0.3, segments: 16 });
  m.cylinder("lamp", { y: -0.001, r: r * 0.85, h: 0.002, segments: 20 });
  return m;
}

function spot({ w, h }) {
  const m = new Model();
  m.cylinder("white", { y: h - 0.006, r: w / 2, h: 0.006, segments: 16 });
  m.cylinder("lamp", { y: h - 0.0075, r: w / 2 - 0.015, h: 0.002, segments: 16 });
  return m;
}

function wallLight({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: h * 0.3, z: -d / 2 + 0.01, w: 0.08, h: h * 0.4, d: 0.02 }); // base plate
  m.box("grey", { y: h * 0.45, z: -d / 2 + 0.04, w: 0.02, h: 0.02, d: 0.06 }); // arm
  const sz = d / 2 - (d - 0.06) / 2;
  m.box("white", { y: 0.012, z: sz, w, h: h - 0.012, d: d - 0.06 });
  m.box("lamp", { y: 0, z: sz, w: w - 0.01, h: 0.012, d: d - 0.07 });
  return m;
}

function roundCeilingLight({ w, h }) {
  const m = new Model();
  m.cylinder("white", { y: 0.01, r: w / 2, h: h - 0.01, segments: 20 });
  m.cylinder("lamp", { y: 0, r: w / 2 - 0.01, h: 0.01, segments: 20 });
  return m;
}

function chandelier(arms) {
  return ({ w, h }) => {
    const m = new Model();
    const r = w / 2 - 0.03;
    const armY = 0.12;
    m.cylinder("brass", { y: h - 0.02, r: 0.06, h: 0.02, segments: 12 }); // canopy
    m.cylinder("brass", { y: armY + 0.08, r: 0.008, h: h - armY - 0.1, segments: 6 }); // rod
    m.cylinder("brass", { y: armY - 0.04, r: 0.045, h: 0.12, segments: 10 }); // hub
    for (let i = 0; i < arms; i++) {
      const t = (i / arms) * Math.PI * 2;
      const [x, z] = [Math.cos(t) * r, -Math.sin(t) * r];
      m.box("brass", { x: x / 2, y: armY, z: z / 2, w: r, h: 0.012, d: 0.012, ry: t });
      m.cylinder("brass", { x, y: armY - 0.005, r: 0.025, h: 0.02, segments: 8 }); // dish
      m.cylinder("white", { x, y: armY + 0.015, r: 0.011, h: 0.09, segments: 8 }); // candle
      m.cylinder("lamp", { x, y: armY + 0.105, r: 0.007, h: 0.03, segments: 6 }); // bulb
    }
    return m;
  };
}

function wallUplight({ w, h, d }) {
  const m = new Model();
  const z = -d / 2;
  m.box("white", { y: 0, z: z + d / 2, w: w * 0.6, h: h * 0.5, d: d * 0.5, rx: 0 });
  m.box("white", { y: h * 0.4, z: z + d / 2, w, h: h * 0.6, d });
  m.box("lamp", { y: h, z: z + d / 2, w: w - 0.02, h: 0.003, d: d - 0.02 }); // light from the top
  return m;
}

function stainedGlassWallLight({ w, h, d }) {
  const m = new Model();
  const r = Math.min(w, d * 1.6) / 2;
  const cz = d / 2 - r;
  m.box("brass", { y: h * 0.55, z: -d / 2 + 0.008, w: 0.07, h: 0.12, d: 0.016 }); // wall plate
  m.box("brass", { y: h * 0.75, z: (-d / 2 + cz) / 2, w: 0.012, h: 0.012, d: cz + d / 2 }); // arm
  const rings = [
    ["amber", r, 0.04],
    ["green", r * 0.85, 0.035],
    ["red", r * 0.6, 0.03],
    ["amber", r * 0.3, 0.025],
  ];
  let y = h * 0.4;
  for (const [mat, rr, hh] of rings) {
    m.cylinder(mat, { y, z: cz, r: rr, h: hh, segments: 12 });
    y += hh;
  }
  m.cylinder("lamp", { y: h * 0.4 - 0.002, z: cz, r: r * 0.85, h: 0.002, segments: 12 });
  return m;
}

function ledStrip({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h, d: d * 0.5, z: -d / 4 });
  m.box("lamp", { y: h * 0.2, w: w - 0.004, h: h * 0.6, d: d * 0.5, z: d / 4 });
  return m;
}

function smokeAlarm({ w, h }) {
  const m = new Model();
  m.cylinder("white", { y: 0.006, r: w / 2, h: h - 0.006, segments: 20 });
  m.cylinder("front", { y: 0, r: w / 2 - 0.02, h: 0.006, segments: 16 });
  m.cylinder("fire", { x: w / 2 - 0.03, y: -0.001, r: 0.003, h: 0.002, segments: 6 });
  return m;
}

export const manifest = {
  schema: 1,
  id: "electrical",
  publisher: "domusvox",
  kind: "elements",
  version: "1.0.0",
  name: { en: "Electrical installation", de: "Elektroinstallation" },
  description: {
    en: "Sockets, switches and network sockets; ceiling lights, chandeliers, pendants, spots, wall lights and LED strips; smoke alarms. Each at its usual height.",
    de: "Steckdosen, Schalter und Netzwerkdosen; Deckenleuchten, Kronleuchter, Pendel, Strahler, Wandleuchten und LED-Leisten; Rauchmelder. Jeweils in der üblichen Höhe.",
  },
  licence: "CC0-1.0",
  authors: [{ name: "DomusVox contributors", url: "https://github.com/motom001/domusvox" }],
  source: "https://github.com/motom001/domusvox-registry/tree/main/tools/models",
  domusvox: ">=0.4.0",
  dependencies: { basis: ">=1.0.0" },
  extends: null,
  content: { elements: "elements.json" },
  network: [],
  regions: ["*"],
};

const wall = (gap = 0) => ({ rule: "at-wall", ...(gap ? { gap } : {}) });

export const elements = [
  {
    key: "socket",
    category: "electrical",
    names: { en: "Socket", de: "Steckdose" },
    spoken: { en: "Socket, 30 centimetres above the floor", de: "Steckdose, 30 Zentimeter über dem Boden" },
    size: { width: 0.08, depth: 0.02, height: 0.08, elevation: 0.3 },
    placement: wall(),
    build: socket,
    symbol: svg("Socket", `<line x1="50" y1="0" x2="50" y2="30"/>\n<line x1="14" y1="30" x2="86" y2="30"/>\n<path d="M14 30 A36 36 0 0 0 86 30"/>`),
  },
  {
    key: "double_socket",
    category: "electrical",
    names: { en: "Double socket", de: "Doppelsteckdose" },
    spoken: { en: "Double socket, 30 centimetres above the floor", de: "Doppelsteckdose, 30 Zentimeter über dem Boden" },
    size: { width: 0.15, depth: 0.02, height: 0.08, elevation: 0.3 },
    resize: { width: [0.15, 0.37] },
    placement: wall(),
    build: socket,
    symbol: svg(
      "Double socket",
      `<line x1="50" y1="0" x2="50" y2="30"/>\n<line x1="14" y1="30" x2="86" y2="30"/>\n<path d="M14 30 A36 36 0 0 0 86 30"/>\n<line x1="40" y1="70" x2="40" y2="92"/>\n<line x1="60" y1="70" x2="60" y2="92"/>`,
    ),
  },
  {
    key: "light_switch",
    category: "electrical",
    names: { en: "Light switch", de: "Lichtschalter" },
    spoken: { en: "Light switch, 1.05 metres above the floor", de: "Lichtschalter, 1,05 Meter über dem Boden" },
    size: { width: 0.08, depth: 0.02, height: 0.08, elevation: 1.05 },
    resize: { width: [0.08, 0.3] },
    placement: wall(),
    build: lightSwitch,
    symbol: svg("Light switch", `<circle cx="50" cy="40" r="16"/>\n<line x1="61" y1="51" x2="88" y2="90"/>\n<line x1="88" y1="90" x2="98" y2="83"/>`),
  },
  {
    key: "network_socket",
    category: "electrical",
    names: { en: "Network socket", de: "Netzwerkdose" },
    spoken: { en: "Network socket for two cables, 30 centimetres above the floor", de: "Netzwerkdose für zwei Kabel, 30 Zentimeter über dem Boden" },
    size: { width: 0.08, depth: 0.02, height: 0.08, elevation: 0.3 },
    placement: wall(),
    build: dataSocket,
    symbol: svg("Network socket", `<line x1="50" y1="0" x2="50" y2="30"/>\n<rect x="18" y="30" width="64" height="44"/>\n<path d="M34 46 V60 M50 46 V60 M66 46 V60"/>`),
  },
  {
    key: "pendant_light",
    category: "lighting",
    names: { en: "Pendant light", de: "Pendelleuchte" },
    spoken: { en: "Pendant light, hangs 80 centimetres from the ceiling", de: "Pendelleuchte, hängt 80 Zentimeter von der Decke" },
    size: { width: 0.4, depth: 0.4, height: 0.8 },
    resize: { width: [0.15, 1.2], depth: [0.15, 1.2], height: [0.3, 2.0] },
    placement: { rule: "ceiling" },
    modelFit: "uniform",
    build: pendant,
    symbol: svg("Pendant light", `<circle cx="50" cy="50" r="44"/>\n<path d="M19 19 L81 81 M81 19 L19 81"/>\n<circle cx="50" cy="50" r="8" fill="currentColor"/>`),
  },
  {
    key: "ceiling_light_small",
    category: "lighting",
    names: { en: "Small round ceiling light", de: "Kleine runde Deckenleuchte" },
    spoken: { en: "Small round ceiling light, 30 centimetres across", de: "Kleine runde Deckenleuchte, 30 Zentimeter Durchmesser" },
    size: { width: 0.3, depth: 0.3, height: 0.08 },
    resize: { width: [0.15, 0.8], depth: [0.15, 0.8] },
    placement: { rule: "ceiling" },
    modelFit: "uniform",
    build: roundCeilingLight,
    symbol: svg("Small round ceiling light", `<circle cx="50" cy="50" r="44"/>\n<path d="M19 19 L81 81 M81 19 L19 81"/>`),
  },
  {
    key: "chandelier_5",
    category: "lighting",
    names: { en: "Chandelier with five arms", de: "Kronleuchter mit fünf Armen" },
    spoken: { en: "Chandelier with five arms, hangs 70 centimetres", de: "Kronleuchter mit fünf Armen, hängt 70 Zentimeter" },
    size: { width: 0.7, depth: 0.7, height: 0.7 },
    resize: { width: [0.4, 1.4], depth: [0.4, 1.4], height: [0.4, 1.5] },
    placement: { rule: "ceiling" },
    modelFit: "uniform",
    build: chandelier(5),
    symbol: svg(
      "Chandelier with five arms",
      `<circle cx="50" cy="50" r="44"/>\n<path d="M19 19 L81 81 M81 19 L19 81"/>\n${[0, 1, 2, 3, 4].map((i) => `<circle cx="${(50 + 44 * Math.cos((i / 5) * 2 * Math.PI - Math.PI / 2)).toFixed(1)}" cy="${(50 + 44 * Math.sin((i / 5) * 2 * Math.PI - Math.PI / 2)).toFixed(1)}" r="5" fill="currentColor"/>`).join("\n")}`,
    ),
  },
  {
    key: "chandelier_7",
    category: "lighting",
    names: { en: "Chandelier with seven arms", de: "Kronleuchter mit sieben Armen" },
    spoken: { en: "Chandelier with seven arms, hangs 80 centimetres", de: "Kronleuchter mit sieben Armen, hängt 80 Zentimeter" },
    size: { width: 0.85, depth: 0.85, height: 0.8 },
    resize: { width: [0.5, 1.6], depth: [0.5, 1.6], height: [0.4, 1.6] },
    placement: { rule: "ceiling" },
    modelFit: "uniform",
    build: chandelier(7),
    symbol: svg(
      "Chandelier with seven arms",
      `<circle cx="50" cy="50" r="44"/>\n<path d="M19 19 L81 81 M81 19 L19 81"/>\n${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${(50 + 44 * Math.cos((i / 7) * 2 * Math.PI - Math.PI / 2)).toFixed(1)}" cy="${(50 + 44 * Math.sin((i / 7) * 2 * Math.PI - Math.PI / 2)).toFixed(1)}" r="4" fill="currentColor"/>`).join("\n")}`,
    ),
  },
  {
    key: "recessed_spot",
    category: "lighting",
    names: { en: "Recessed spotlight", de: "Einbaustrahler" },
    spoken: { en: "Recessed spotlight in the ceiling", de: "Einbaustrahler in der Decke" },
    size: { width: 0.09, depth: 0.09, height: 0.01 },
    placement: { rule: "ceiling" },
    build: spot,
    symbol: svg("Recessed spotlight", `<circle cx="50" cy="50" r="44"/>\n<path d="M19 19 L81 81 M81 19 L19 81"/>\n<circle cx="50" cy="50" r="22"/>`),
  },
  {
    key: "wall_light",
    category: "lighting",
    names: { en: "Wall light", de: "Wandleuchte" },
    spoken: { en: "Wall light, 1.8 metres above the floor", de: "Wandleuchte, 1,8 Meter über dem Boden" },
    size: { width: 0.2, depth: 0.12, height: 0.12, elevation: 1.8 },
    resize: { width: [0.1, 0.8] },
    placement: wall(),
    build: wallLight,
    symbol: svg("Wall light", `<line x1="0" y1="2" x2="100" y2="2"/>\n<path d="M6 2 A44 44 0 0 0 94 2"/>\n<path d="M22 2 L78 38 M78 2 L22 38"/>`),
  },
  {
    key: "wall_uplight",
    category: "lighting",
    names: { en: "Wall uplight for indirect light", de: "Wandleuchte für indirektes Licht" },
    spoken: { en: "Wall uplight, shines up to the ceiling, 1.8 metres above the floor", de: "Wandleuchte, strahlt an die Decke, 1,8 Meter über dem Boden" },
    size: { width: 0.3, depth: 0.12, height: 0.12, elevation: 1.8 },
    resize: { width: [0.15, 0.6] },
    placement: wall(),
    build: wallUplight,
    symbol: svg("Wall uplight", `<line x1="0" y1="2" x2="100" y2="2"/>\n<path d="M6 2 A44 44 0 0 0 94 2"/>\n<path d="M22 2 L78 38 M78 2 L22 38"/>\n<path d="M30 60 L50 80 L70 60" stroke-width="3"/>`),
  },
  {
    key: "wall_light_stained_glass",
    category: "lighting",
    names: { en: "Wall light with stained-glass shade", de: "Wandleuchte mit Buntglasschirm" },
    spoken: {
      en: "Wall light with a coloured stained-glass shade, 1.6 metres above the floor",
      de: "Wandleuchte mit buntem Glasschirm im Stil alter Bleiglaslampen, 1,6 Meter über dem Boden",
    },
    size: { width: 0.25, depth: 0.25, height: 0.2, elevation: 1.6 },
    placement: wall(),
    modelFit: "uniform",
    build: stainedGlassWallLight,
    symbol: svg("Wall light with stained-glass shade", `<line x1="0" y1="2" x2="100" y2="2"/>\n<line x1="50" y1="2" x2="50" y2="20"/>\n<circle cx="50" cy="56" r="36"/>\n<path d="M25 31 L75 81 M75 31 L25 81"/>`),
  },
  {
    key: "led_strip",
    category: "lighting",
    names: { en: "LED strip", de: "LED-Leiste" },
    spoken: {
      en: "LED strip, 1 metre long, white or coloured light",
      de: "LED-Leiste, 1 Meter lang, weißes oder farbiges Licht",
    },
    size: { width: 1.0, depth: 0.02, height: 0.015, elevation: 2.3 },
    resize: { width: [0.1, 10.0] },
    placement: wall(),
    build: ledStrip,
    symbol: svg("LED strip", `<line x1="0" y1="2" x2="100" y2="2"/>\n<path d="M4 30 H96" stroke-dasharray="8 6" stroke-width="8"/>`),
  },
  {
    key: "smoke_alarm",
    category: "electrical",
    names: { en: "Smoke alarm", de: "Rauchmelder" },
    spoken: { en: "Smoke alarm on the ceiling", de: "Rauchmelder an der Decke" },
    size: { width: 0.11, depth: 0.11, height: 0.05 },
    placement: { rule: "ceiling" },
    build: smokeAlarm,
    symbol: svg("Smoke alarm", `<circle cx="50" cy="50" r="44"/>\n<circle cx="50" cy="50" r="26"/>\n<circle cx="50" cy="50" r="8" fill="currentColor"/>`),
  },
];
