// The appliances package: kitchen and household appliances, portable heaters
// and office devices. Models are built here from boxes and cylinders (CC0).
// Parts named zone_N, light or drum are where an appliance shows that it runs.
import { Model } from "./glb.mjs";
import { svg, rect, circle, manifest as packageManifest } from "./common.mjs";

function cooktop({ w, h, d }) {
  const m = new Model();
  m.box("ceramic", { y: 0, w, h, d });
  const zones = [
    [-w / 4, -d / 5, 0.1],
    [w / 4, -d / 5, 0.08],
    [-w / 4, d / 5, 0.08],
    [w / 4, d / 5, 0.1],
  ];
  zones.forEach(([x, z, r], i) => {
    m.part(`zone_${i + 1}`, [x, h, z], () => {
      m.cylinder("grey", { x, y: h, z, r: Math.min(r, w / 5), h: 0.001, segments: 24 });
      m.cylinder("ceramic", { x, y: h + 0.001, z, r: Math.min(r, w / 5) - 0.006, h: 0.001, segments: 24 });
    });
  });
  m.box("grey", { y: h, z: d / 2 - 0.03, w: w * 0.4, h: 0.001, d: 0.03 }); // touch controls
  return m;
}

function tallOven({ w, h, d }) {
  const m = new Model();
  const plinth = 0.1;
  m.box("body", { y: plinth, w, h: h - plinth, d, z: 0 });
  m.box("grey", { y: 0, w: w - 0.04, h: plinth, d: d - 0.06, z: -0.02 });
  const z = d / 2;
  const ovenY = 0.85;
  const ovenH = 0.6;
  // drawers below the oven
  for (const [y, hh] of [[plinth, 0.36], [plinth + 0.37, ovenY - plinth - 0.38]]) {
    m.box("front", { y: y + 0.004, z: z + 0.01, w: w - 0.006, h: hh - 0.008, d: 0.02 });
    m.box("metal", { y: y + hh - 0.06, z: z + 0.03, w: w * 0.45, h: 0.015, d: 0.02 });
  }
  // the oven: a dark front, a control strip, a door hinged at the bottom
  m.box("ceramic", { y: ovenY, z: z + 0.005, w: w - 0.01, h: ovenH, d: 0.01 });
  m.box("dark", { y: ovenY + ovenH - 0.09, z: z + 0.012, w: w - 0.03, h: 0.08, d: 0.008 });
  m.box("lamp", { x: w * 0.25, y: ovenY + ovenH - 0.065, z: z + 0.017, w: 0.06, h: 0.025, d: 0.002 });
  m.part("light", [0, ovenY + 0.3, z - 0.1], () => {
    m.box("lamp", { y: ovenY + ovenH - 0.12, z: z - 0.1, w: 0.04, h: 0.01, d: 0.04 });
  });
  m.part("door", [0, ovenY, z + 0.02], () => {
    m.box("ceramic", { y: ovenY, z: z + 0.025, w: w - 0.02, h: ovenH - 0.11, d: 0.03 });
    m.box("pane", { y: ovenY + 0.1, z: z + 0.041, w: w - 0.16, h: ovenH - 0.3, d: 0.002 });
    m.box("metal", { y: ovenY + ovenH - 0.16, z: z + 0.06, w: w * 0.7, h: 0.018, d: 0.02 });
  });
  // a cabinet door above
  const topY = ovenY + ovenH + 0.01;
  m.part("upper_door", [-w / 2 + 0.003, topY, z + 0.01], () => {
    m.box("front", { y: topY, z: z + 0.01, w: w - 0.006, h: h - topY - 0.004, d: 0.02 });
    m.box("metal", { x: w / 2 - 0.05, y: topY + 0.06, z: z + 0.03, w: 0.015, h: 0.15, d: 0.02 });
  });
  return m;
}

function kettle({ w, h, d }) {
  const m = new Model();
  const r = Math.min(w * 0.7, d) / 2;
  m.cylinder("dark", { y: 0, r: r + 0.008, h: 0.022, segments: 28 }); // base
  // the jug: wide at the bottom, narrowing to the lid
  m.lathe("metal", { y: 0.022, profile: [[r * 0.92, 0], [r, h * 0.05], [r * 0.98, h * 0.4], [r * 0.86, h * 0.68], [r * 0.7, h * 0.78], [r * 0.6, h * 0.8], [0, h * 0.8]], segments: 32 });
  m.lathe("dark", { y: 0.022 + h * 0.8, profile: [[r * 0.6, 0], [r * 0.55, 0.012], [r * 0.2, 0.02], [0.012, 0.03], [0, 0.03]], segments: 28 }); // lid
  m.box("dark", { x: -r - w * 0.1, y: h * 0.2, w: 0.022, h: h * 0.6, d: 0.028 }); // handle
  m.box("dark", { x: -r - w * 0.05, y: h * 0.78, w: w * 0.12, h: 0.022, d: 0.028 });
  m.box("dark", { x: -r - w * 0.05, y: h * 0.2, w: w * 0.12, h: 0.022, d: 0.028 });
  m.pyramid("metal", { x: r * 0.82, y: h * 0.7, w: 0.03, h: w * 0.16, d: 0.035, rz: -1.1 }); // spout
  m.box("pane", { x: r * 0.15, y: h * 0.2, z: r * 0.95, w: 0.012, h: h * 0.4, d: 0.006 }); // water window
  m.part("light", [0, 0.012, 0], () => m.box("lamp", { y: 0.006, z: r + 0.006, w: 0.02, h: 0.01, d: 0.004 }));
  return m;
}

function iceMaker({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h, d });
  m.box("pane", { y: h * 0.35, z: d / 2 + 0.002, w: w * 0.7, h: h * 0.45, d: 0.004 });
  m.box("dark", { y: h * 0.12, z: d / 2 + 0.002, w: w * 0.5, h: 0.05, d: 0.004 });
  m.part("lid", [0, h, -d / 2], () => m.box("pane", { y: h, w: w * 0.8, h: 0.01, d: d * 0.6, z: -d * 0.1 }));
  return m;
}

function robotVacuum({ w, h }) {
  const m = new Model();
  const r = w / 2;
  const top = h * 0.75;
  // a round body with a bevelled lower edge and a brushed lid
  m.lathe("dark", { y: 0.008, profile: [[r * 0.9, 0], [r, top * 0.25], [r, top * 0.85], [r * 0.97, top - 0.008], [0, top - 0.008]], segments: 48 });
  m.cylinder("grey", { y: 0, r: r * 0.88, h: 0.008, segments: 40 });
  m.cylinder("metal", { y: top, r: r * 0.93, h: 0.003, segments: 48 });
  // the turret of the laser distance sensor
  m.lathe("dark", { z: -r * 0.25, y: top + 0.003, profile: [[r * 0.22, 0], [r * 0.22, h * 0.18], [r * 0.19, h * 0.25], [0, h * 0.25]], segments: 24 });
  m.lathe("dark", { z: r * 0.02, y: 0.008, profile: [[r * 1.003, 0], [r * 1.003, top * 0.7], [r * 0.95, top * 0.7], [r * 0.95, 0]], from: Math.PI * 1.15, to: Math.PI * 1.85, segments: 48 }); // front bumper
  // side brush with three bristles
  for (const t of [0, 2.1, 4.2]) m.box("grey", { x: r * 0.6 + Math.cos(t) * 0.03, y: 0.001, z: r * 0.55 - Math.sin(t) * 0.03, w: 0.06, h: 0.002, d: 0.004, ry: t });
  m.part("light", [0, top, r * 0.5], () => m.cylinder("lamp", { y: top + 0.003, z: r * 0.5, r: 0.008, h: 0.002, segments: 10 }));
  return m;
}

function dryingRack({ w, h, d }) {
  const m = new Model();
  const bars = 6;
  const deck = h * 0.85;
  const mid = w * 0.6;
  // two crossed leg pairs under the ends of the middle part, so the wings fold down beside them
  for (const x of [-mid / 2 + 0.02, mid / 2 - 0.02]) {
    m.box("metal", { x, y: 0, z: -d / 4, w: 0.015, h: deck / Math.cos(0.3), d: 0.015, rx: 0.3 });
    m.box("metal", { x, y: 0, z: d / 4, w: 0.015, h: deck / Math.cos(0.3), d: 0.015, rx: -0.3 });
  }
  for (let i = 0; i < bars; i++) {
    const z = -d / 2 + (d * (i + 0.5)) / bars;
    m.cylinder("white", { x: -mid / 2, y: deck, z, r: 0.004, h: mid, axis: "x", segments: 6 });
  }
  m.cylinder("white", { x: -mid / 2, y: deck, z: -d / 2, r: 0.006, h: mid, axis: "x", segments: 6 });
  m.cylinder("white", { x: -mid / 2, y: deck, z: d / 2, r: 0.006, h: mid, axis: "x", segments: 6 });
  // wings that fold down
  for (const [name, sign] of [["wing_left", -1], ["wing_right", 1]]) {
    const edge = (sign * mid) / 2;
    m.part(name, [edge, deck, 0], () => {
      const len = (w - mid) / 2;
      for (let i = 0; i < 4; i++) {
        const z = -d / 2 + (d * (i + 0.5)) / 4;
        m.cylinder("white", { x: sign < 0 ? edge - len : edge, y: deck, z, r: 0.004, h: len, axis: "x", segments: 6 });
      }
      m.box("white", { x: edge + (sign * len) - sign * 0.005, y: deck - 0.005, w: 0.01, h: 0.01, d });
    });
  }
  return m;
}

function fanHeater({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0.02, w, h: h - 0.02, d });
  m.box("grey", { y: 0, w: w * 0.8, h: 0.02, d: d * 0.9 });
  const slats = 6;
  for (let i = 0; i < slats; i++) m.box("dark", { y: h * 0.15 + i * (h * 0.5) / slats, z: d / 2, w: w * 0.75, h: 0.012, d: 0.006 });
  m.cylinder("dark", { x: w * 0.25, y: h * 0.82, z: d / 2, r: 0.018, h: 0.015, axis: "z", segments: 12 });
  m.part("glow", [0, h * 0.4, d / 2 - 0.02], () => m.box("fire", { y: h * 0.15, z: d / 2 - 0.02, w: w * 0.7, h: h * 0.5, d: 0.004 }));
  return m;
}

function oilRadiator({ w, h, d }) {
  const m = new Model();
  const fins = Math.max(5, Math.round(w / 0.065));
  const gap = w / fins;
  for (let i = 0; i < fins; i++) {
    const x = -w / 2 + gap * (i + 0.5);
    m.box("white", { x, y: 0.08, w: gap * 0.55, h: h - 0.08, d: d * 0.7 });
  }
  m.box("white", { y: 0.12, w: w * 0.98, h: 0.04, d: d * 0.3 });
  m.box("white", { y: h - 0.1, w: w * 0.98, h: 0.04, d: d * 0.3 });
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) {
    m.box("grey", { x, y: 0.04, w: 0.03, h: 0.04, d });
    for (const z of [-d / 2 + 0.02, d / 2 - 0.02]) m.cylinder("dark", { x: x - 0.015, y: 0.02, z, r: 0.02, h: 0.03, axis: "x", segments: 8 });
  }
  m.box("grey", { x: w / 2 - 0.04, y: h - 0.2, z: d * 0.2, w: 0.06, h: 0.1, d: 0.06 }); // control box
  m.part("light", [w / 2 - 0.04, h - 0.15, d * 0.2 + 0.03], () => m.box("lamp", { x: w / 2 - 0.04, y: h - 0.13, z: d * 0.2 + 0.031, w: 0.012, h: 0.012, d: 0.002 }));
  return m;
}

function pcTower({ w, h, d }) {
  const m = new Model();
  m.box("dark", { y: 0.02, w, h: h - 0.02, d });
  for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) for (const z of [-d / 2 + 0.04, d / 2 - 0.04]) m.box("grey", { x, y: 0, z, w: 0.03, h: 0.02, d: 0.04 });
  m.box("grey", { y: h * 0.15, z: d / 2, w: w * 0.8, h: h * 0.7, d: 0.004 }); // front mesh
  m.box("glass", { x: w / 2, y: h * 0.12, w: 0.004, h: h * 0.75, d: d * 0.85 }); // side window
  m.part("light", [0, h - 0.04, d / 2], () => m.cylinder("lamp", { y: h - 0.04, z: d / 2, r: 0.008, h: 0.004, axis: "z", segments: 10 }));
  return m;
}

function printer({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h: h * 0.75, d });
  m.box("dark", { y: h * 0.25, z: d / 2 + 0.002, w: w * 0.7, h: 0.025, d: 0.004 }); // output slot
  m.box("grey", { y: h * 0.18, z: d / 2 + 0.05, w: w * 0.6, h: 0.01, d: 0.1 }); // output tray
  m.box("dark", { x: w * 0.3, y: h * 0.55, z: d / 2 + 0.002, w: w * 0.25, h: h * 0.12, d: 0.004 }); // display
  m.part("lid", [0, h * 0.75, -d / 2], () => {
    m.box("white", { y: h * 0.75, w, h: h * 0.25, d, z: 0 });
    m.box("glass", { y: h, w: w * 0.8, h: 0.001, d: d * 0.7 }); // on the lid, not in it
  });
  return m;
}

function avReceiver({ w, h, d }) {
  const m = new Model();
  m.box("dark", { y: 0.015, w, h: h - 0.015, d });
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) m.cylinder("grey", { x, y: 0, z, r: 0.02, h: 0.015, segments: 10 });
  m.box("ceramic", { y: h * 0.45, z: d / 2, w: w * 0.4, h: h * 0.18, d: 0.004 }); // display
  m.cylinder("metal", { x: w * 0.35, y: h * 0.5, z: d / 2, r: h * 0.22, h: 0.02, axis: "z", segments: 24 }); // volume knob
  m.cylinder("metal", { x: -w * 0.38, y: h * 0.5, z: d / 2, r: h * 0.12, h: 0.015, axis: "z", segments: 16 });
  m.part("display", [0, h * 0.54, d / 2 + 0.003], () => m.box("lamp", { y: h * 0.5, z: d / 2 + 0.003, w: w * 0.3, h: h * 0.08, d: 0.001 }));
  return m;
}

function smartSpeaker({ w, h }) {
  const m = new Model();
  const r = w / 2;
  // a round speaker in fabric, flattened at the top and bottom
  const steps = 16;
  const profile = [[r * 0.5, 0]];
  for (let i = 1; i < steps; i++) {
    const t = (i / steps) * 2 - 1;
    profile.push([r * Math.sqrt(1 - t * t * 0.78), (h * i) / steps]);
  }
  profile.push([r * 0.5, h - 0.004], [0, h - 0.004]);
  m.lathe("grey", { profile, segments: 40 });
  m.cylinder("dark", { y: h - 0.005, r: r * 0.46, h: 0.004, segments: 32 }); // touch surface
  // the light ring sits on the touch surface; open at the bottom so it does not cover the surface
  m.part("light", [0, h, 0], () => m.lathe("lamp", { y: h - 0.001, profile: [[r * 0.42, 0], [r * 0.42, 0.002], [r * 0.36, 0.002], [r * 0.36, 0]], segments: 32, caps: false }));
  return m;
}

function dehumidifier({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0.02, w, h: h - 0.02, d });
  for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) for (const z of [-d / 2 + 0.04, d / 2 - 0.04]) m.cylinder("dark", { x, y: 0, z, r: 0.015, h: 0.02, segments: 8 }); // castors
  for (let i = 0; i < 6; i++) m.box("grey", { y: h, x: -w * 0.3 + (w * 0.6 * i) / 5, w: 0.008, h: 0.002, d: d * 0.6 }); // outlet on top
  m.box("glass", { y: 0.06, z: d / 2, w: w * 0.7, h: h * 0.3, d: 0.004 }); // water tank window
  m.part("running", [0, h - 0.05, d / 2], () => m.box("lamp", { y: h - 0.06, z: d / 2, w: 0.01, h: 0.01, d: 0.003 }));
  return m;
}

export const manifest = packageManifest({
  id: "appliances",
  kind: "furniture",
  version: "1.1.0",
  name: { en: "Household appliances", de: "Haushaltsgeräte" },
  description: {
    en: "Cooktop set into the worktop, oven in a tall cabinet, kettle, ice maker, robot vacuum, drying rack, dehumidifier, fan heater, oil radiator, PC tower, printer, AV receiver and a small smart speaker.",
    de: "Kochfeld in der Arbeitsplatte, Backofen im Hochschrank, Wasserkocher, Eiswürfelmaschine, Saugroboter, Wäscheständer, Luftentfeuchter, Heizlüfter, Ölradiator, PC, Drucker, AV-Receiver und kleiner smarter Lautsprecher.",
  },
});

const c = (key, en, de, value) => ({ key, names: { en, de }, value });
const FRONT_COLOURS = [
  c("white", "White", "Weiß", "#f2f1ed"),
  c("light_grey", "Light grey", "Hellgrau", "#c9c9c4"),
  c("dark_grey", "Dark grey", "Dunkelgrau", "#55575a"),
  c("oak", "Oak", "Eiche", "#c8a57a"),
  c("walnut", "Walnut", "Nussbaum", "#7a5640"),
];

export const elements = [
  {
    key: "cooktop",
    category: "kitchen",
    names: { en: "Cooktop set into the worktop", de: "Kochfeld in der Arbeitsplatte" },
    spoken: { en: "Flush glass ceramic cooktop with four zones, 60 centimetres wide", de: "Flächenbündiges Glaskeramik-Kochfeld mit vier Zonen, 60 Zentimeter breit" },
    size: { width: 0.6, depth: 0.52, height: 0.006, elevation: 0.9 },
    resize: { width: [0.3, 0.9], depth: [0.4, 0.55] },
    placement: { rule: "on", categories: ["kitchen", "storage", "table"] },
    scanCategories: ["stove"],
    build: cooktop,
    symbol: svg("Cooktop", `${rect(2, 2, 96, 96)}\n${circle(28, 30, 18)}\n${circle(72, 30, 14)}\n${circle(28, 72, 14)}\n${circle(72, 72, 18)}`),
  },
  {
    key: "tall_oven",
    category: "kitchen",
    names: { en: "Oven in a tall cabinet", de: "Backofen im Hochschrank" },
    spoken: { en: "Tall cabinet with a built-in oven at eye level, drawers below", de: "Hochschrank mit Einbaubackofen in Augenhöhe, darunter Schubladen" },
    size: { width: 0.6, depth: 0.58, height: 2.1 },
    resize: { width: [0.6, 0.6], height: [1.8, 2.4] },
    placement: { rule: "at-wall" },
    clearance: [{ side: "front", depth: 0.9 }],
    scanCategories: ["oven"],
    moving: [
      { node: "door", names: { en: "Oven door", de: "Backofentür" }, motion: "swing", axis: "x", open: 90 },
      { node: "upper_door", names: { en: "Cabinet door", de: "Schranktür" }, motion: "swing", axis: "y", open: -100 },
    ],
    colours: [{ slot: "front", names: { en: "Fronts", de: "Fronten" }, options: FRONT_COLOURS }],
    build: tallOven,
    symbol: svg("Oven in a tall cabinet", `${rect(2, 2, 96, 96)}\n<path d="M2 2 L98 98 M98 2 L2 98"/>\n${rect(16, 70, 68, 22)}`),
  },
  {
    key: "kettle",
    category: "kitchen",
    names: { en: "Kettle", de: "Wasserkocher" },
    spoken: { en: "Electric kettle on its base", de: "Wasserkocher auf seinem Sockel" },
    size: { width: 0.24, depth: 0.16, height: 0.26, elevation: 0.9 },
    placement: { rule: "on", categories: ["kitchen", "storage", "table"] },
    build: kettle,
    symbol: svg("Kettle", `${circle(50, 50, 34)}\n<path d="M16 50 H4 M84 40 L98 30"/>`),
  },
  {
    key: "ice_maker",
    category: "kitchen",
    names: { en: "Ice maker", de: "Eiswürfelmaschine" },
    spoken: { en: "Ice maker for the worktop", de: "Eiswürfelmaschine für die Arbeitsplatte" },
    size: { width: 0.25, depth: 0.36, height: 0.33, elevation: 0.9 },
    placement: { rule: "on", categories: ["kitchen", "storage", "table"] },
    moving: [{ node: "lid", names: { en: "Lid", de: "Deckel" }, motion: "swing", axis: "x", open: -80 }],
    build: iceMaker,
    symbol: svg("Ice maker", `${rect(4, 4, 92, 92)}\n${rect(26, 30, 20, 20)}\n${rect(54, 30, 20, 20)}\n${rect(40, 58, 20, 20)}`),
  },
  {
    key: "robot_vacuum",
    category: "appliance",
    names: { en: "Robot vacuum", de: "Saugroboter" },
    spoken: { en: "Robot vacuum cleaner, 35 centimetres across", de: "Saugroboter, 35 Zentimeter Durchmesser" },
    size: { width: 0.35, depth: 0.35, height: 0.1 },
    placement: { rule: "free" },
    modelFit: "uniform",
    build: robotVacuum,
    symbol: svg("Robot vacuum", `${circle(50, 50, 46)}\n${circle(50, 38, 12)}\n<path d="M22 84 A40 40 0 0 0 78 84"/>`),
  },
  {
    key: "drying_rack",
    category: "appliance",
    names: { en: "Drying rack", de: "Wäscheständer" },
    spoken: { en: "Folding drying rack with two wings, 1.75 metres wide when open", de: "Wäscheständer mit zwei Flügeln, aufgeklappt 1,75 Meter breit" },
    size: { width: 1.75, depth: 0.55, height: 0.95 },
    resize: { width: [1.0, 2.0] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.5 }, { side: "back", depth: 0.5 }],
    moving: [
      { node: "wing_left", names: { en: "Left wing, folded down", de: "Linker Flügel, abgeklappt" }, motion: "swing", axis: "z", open: 80 },
      { node: "wing_right", names: { en: "Right wing, folded down", de: "Rechter Flügel, abgeklappt" }, motion: "swing", axis: "z", open: -80 },
    ],
    build: dryingRack,
    symbol: svg("Drying rack", `${rect(2, 10, 96, 80)}\n<path d="M24 10 V90 M76 10 V90 M2 30 H98 M2 50 H98 M2 70 H98"/>`, 2),
  },
  {
    key: "dehumidifier",
    category: "ventilation",
    names: { en: "Dehumidifier", de: "Luftentfeuchter" },
    spoken: { en: "Dehumidifier on castors with a water tank", de: "Luftentfeuchter auf Rollen mit Wassertank" },
    size: { width: 0.35, depth: 0.25, height: 0.55 },
    resize: { width: [0.25, 0.5], depth: [0.18, 0.4], height: [0.35, 0.8] },
    placement: { rule: "free" },
    clearance: [{ side: "back", depth: 0.2 }],
    signals: [{ node: "running", signal: "running", names: { en: "Running", de: "Läuft" } }],
    build: dehumidifier,
    symbol: svg("Dehumidifier", `${rect(10, 10, 80, 80)}\n<path d="M50 26 Q38 46 42 54 A9 9 0 0 0 58 54 Q62 46 50 26 Z"/>`),
  },
  {
    key: "fan_heater",
    category: "heating",
    names: { en: "Fan heater", de: "Heizlüfter" },
    spoken: { en: "Small portable fan heater", de: "Kleiner tragbarer Heizlüfter" },
    size: { width: 0.25, depth: 0.15, height: 0.3 },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 1.0 }],
    build: fanHeater,
    symbol: svg("Fan heater", `${rect(4, 20, 92, 60)}\n<path d="M20 80 Q30 90 20 98 M50 80 Q60 90 50 98 M80 80 Q90 90 80 98"/>`),
  },
  {
    key: "oil_radiator",
    category: "heating",
    names: { en: "Oil-filled radiator", de: "Ölradiator" },
    spoken: { en: "Oil-filled radiator on castors, 60 centimetres wide", de: "Ölradiator auf Rollen, 60 Zentimeter breit" },
    size: { width: 0.6, depth: 0.25, height: 0.65 },
    resize: { width: [0.35, 0.9] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.5 }, { side: "back", depth: 0.2 }],
    build: oilRadiator,
    symbol: svg("Oil-filled radiator", `${rect(2, 20, 96, 60)}\n<path d="M14 20 V80 M26 20 V80 M38 20 V80 M50 20 V80 M62 20 V80 M74 20 V80 M86 20 V80"/>`, 2),
  },
  {
    key: "pc_tower",
    category: "media",
    names: { en: "PC tower", de: "PC-Gehäuse" },
    spoken: { en: "Desktop computer in a tower case", de: "Desktop-PC im Tower-Gehäuse" },
    size: { width: 0.21, depth: 0.45, height: 0.46 },
    resize: { width: [0.15, 0.3], depth: [0.3, 0.6], height: [0.3, 0.65] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.3 }],
    build: pcTower,
    symbol: svg("PC tower", `${rect(20, 2, 60, 96)}\n${circle(50, 88, 4)}\n<path d="M30 14 H70 M30 22 H70"/>`),
  },
  {
    key: "av_receiver",
    category: "media",
    names: { en: "AV receiver", de: "AV-Receiver" },
    spoken: { en: "AV receiver for the home cinema", de: "AV-Receiver fürs Heimkino" },
    size: { width: 0.43, depth: 0.38, height: 0.16 },
    resize: { width: [0.3, 0.48], depth: [0.25, 0.45], height: [0.08, 0.2] },
    placement: { rule: "on", categories: ["storage", "media", "table"] },
    build: avReceiver,
    symbol: svg("AV receiver", `${rect(2, 24, 96, 52)}\n<circle cx="80" cy="50" r="12"/>\n${rect(30, 42, 32, 14)}`),
  },
  {
    key: "smart_speaker",
    category: "media",
    names: { en: "Small smart speaker", de: "Kleiner smarter Lautsprecher" },
    spoken: { en: "Small round smart speaker, 10 centimetres", de: "Kleiner runder smarter Lautsprecher, 10 Zentimeter" },
    size: { width: 0.1, depth: 0.1, height: 0.085 },
    resize: { width: [0.08, 0.2], depth: [0.08, 0.2], height: [0.06, 0.2] },
    placement: { rule: "free" },
    modelFit: "uniform",
    build: smartSpeaker,
    symbol: svg("Small smart speaker", `<circle cx="50" cy="50" r="40"/>\n<circle cx="50" cy="50" r="16"/>`),
  },
  {
    key: "printer",
    category: "media",
    names: { en: "Printer or multifunction device", de: "Drucker oder Multifunktionsgerät" },
    spoken: { en: "Printer with a scanner lid on top", de: "Drucker mit Scannerdeckel oben" },
    size: { width: 0.45, depth: 0.4, height: 0.35 },
    resize: { width: [0.35, 0.6], depth: [0.3, 0.6], height: [0.15, 0.6] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.4 }],
    moving: [{ node: "lid", names: { en: "Scanner lid", de: "Scannerdeckel" }, motion: "swing", axis: "x", open: -70 }],
    build: printer,
    symbol: svg("Printer", `${rect(2, 14, 96, 72)}\n${rect(20, 86, 60, 12)}\n<path d="M20 30 H80"/>`),
  },
];
