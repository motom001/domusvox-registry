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

export const manifest = packageManifest({
  id: "garden",
  version: "1.1.0",
  name: { en: "Garden", de: "Garten" },
  description: {
    en: "A carport with a flat roof, a well pump for garden watering and a watering controller at the garden tap.",
    de: "Ein Carport mit Flachdach, eine Brunnenpumpe für die Gartenbewässerung und eine Bewässerungssteuerung am Gartenwasserhahn.",
  },
});

export const elements = [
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
