// The building services package: fuse box, meters, instant water heater,
// network gear and shower heads. Models are built here (CC0).
// Wall elements face +Z (the room); ceiling elements hang from their top face.
import { Model } from "./glb.mjs";
import { svg, rect, circle, manifest as packageManifest, atWall } from "./common.mjs";

function fuseBox({ w, h, d }) {
  const m = new Model();
  const z = d / 2 - 0.02;
  m.box("white", { y: 0, z: -0.035, w, h, d: d - 0.07 }); // back box, open at the front
  for (const x of [-w / 2 + 0.01, w / 2 - 0.01]) m.box("white", { x, y: 0, z: z - 0.025, w: 0.02, h, d: 0.05 });
  for (const y of [0, h - 0.02]) m.box("white", { y, z: z - 0.025, w, h: 0.02, d: 0.05 });
  // three rows of breakers behind the door, seen when it is open
  for (let r = 0; r < 3; r++) {
    const y = h * (0.18 + r * 0.27);
    m.box("grey", { y: y - 0.01, z: z - 0.012, w: w - 0.08, h: 0.02, d: 0.01 });
    const n = Math.floor((w - 0.1) / 0.018);
    for (let i = 0; i < n; i++) m.box("white", { x: -w / 2 + 0.05 + 0.018 * (i + 0.5), y, z: z - 0.03, w: 0.016, h: 0.09, d: 0.05 });
  }
  m.part("door", [-w / 2, 0, z], () => {
    m.box("white", { y: 0.01, z: z + 0.01, w: w - 0.01, h: h - 0.02, d: 0.02 });
    m.box("glass", { y: h * 0.15, z: z + 0.021, w: w * 0.7, h: h * 0.7, d: 0.002 });
    m.box("grey", { x: w / 2 - 0.04, y: h / 2 - 0.04, z: z + 0.025, w: 0.015, h: 0.08, d: 0.01 });
  });
  return m;
}

function electricityMeter({ w, h, d }) {
  const m = new Model();
  m.box("grey", { y: 0, w, h, d });
  m.box("white", { y: h * 0.12, z: d / 2, w: w * 0.85, h: h * 0.82, d: 0.004 });
  m.box("dark", { y: h * 0.62, z: d / 2 + 0.002, w: w * 0.55, h: h * 0.12, d: 0.003 }); // display
  m.box("lamp", { x: -w * 0.25, y: h * 0.48, z: d / 2 + 0.002, w: 0.008, h: 0.008, d: 0.003 }); // pulse LED
  m.box("dark", { y: -0.001, w: w * 0.7, h: h * 0.08, d: d * 0.8 }); // terminal cover
  return m;
}

function waterMeter({ w, h, d }) {
  const m = new Model();
  m.cylinder("brass", { x: -w / 2, y: h * 0.3, r: h * 0.18, h: w, axis: "x", segments: 12 }); // pipe body
  m.cylinder("brass", { y: h * 0.3, z: 0, r: Math.min(w, d) * 0.32, h: h * 0.5, segments: 16 });
  m.cylinder("glass", { y: h * 0.8, r: Math.min(w, d) * 0.3, h: h * 0.08, segments: 16 });
  m.cylinder("white", { y: h * 0.8 + 0.001, r: Math.min(w, d) * 0.26, h: 0.002, segments: 16 });
  m.cylinder("dark", { y: h * 0.88, r: Math.min(w, d) * 0.32, h: h * 0.12, segments: 16 }); // lid
  return m;
}

function gasMeter({ w, h, d }) {
  const m = new Model();
  m.box("amber", { y: 0, w, h: h * 0.85, d });
  m.box("dark", { y: h * 0.55, z: d / 2, w: w * 0.5, h: h * 0.14, d: 0.004 }); // counter window
  m.box("white", { y: h * 0.57, z: d / 2 + 0.002, w: w * 0.42, h: h * 0.1, d: 0.002 });
  for (const x of [-w * 0.3, w * 0.3]) m.cylinder("metal", { x, y: h * 0.85, r: 0.018, h: h * 0.15, segments: 10 }); // pipe stubs
  return m;
}

function instantHeater({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h, d, z: 0 });
  m.box("dark", { y: h * 0.6, z: d / 2, w: w * 0.45, h: h * 0.12, d: 0.004 }); // display
  m.cylinder("grey", { y: h * 0.4, z: d / 2, r: 0.02, h: 0.01, axis: "z", segments: 12 }); // dial
  for (const x of [-w * 0.25, 0, w * 0.25]) m.cylinder("metal", { x, y: -0.001, z: -d / 4, r: 0.008, h: 0.03, segments: 8 }); // pipes below
  return m;
}

function accessPoint({ w, h }) {
  const m = new Model();
  m.cylinder("white", { y: 0, r: w / 2, h: h - 0.005, segments: 32 });
  m.cylinder("white", { y: h - 0.005, r: w / 2 - 0.02, h: 0.005, segments: 24 }); // mount
  m.cylinder("lamp", { y: -0.001, r: 0.008, h: 0.002, segments: 10 }); // status LED
  return m;
}

function networkSwitch({ w, h, d }) {
  const m = new Model();
  m.box("dark", { y: 0, w, h, d });
  const ports = Math.max(4, Math.min(24, Math.round((w - 0.06) / 0.017)));
  const pw = (w - 0.06) / ports;
  for (let i = 0; i < ports; i++) {
    const x = -w / 2 + 0.04 + pw * (i + 0.5);
    m.box("grey", { x, y: h * 0.25, z: d / 2, w: pw * 0.75, h: h * 0.4, d: 0.004 });
    m.box("lamp", { x: x - pw * 0.25, y: h * 0.72, z: d / 2, w: 0.002, h: 0.002, d: 0.002 });
  }
  return m;
}

/** A router with Wi-Fi standing upright: a flat box on a foot, ports at the back, status lights at the front. */
function router({ w, h, d }) {
  const m = new Model();
  const foot = 0.012;
  m.box("grey", { y: 0, w: w * 0.6, h: foot, d: d * 1.6 }); // foot
  m.box("white", { y: foot, w, h: h - foot, d });
  const ports = 5; // four LAN, one WAN
  const pw = (w - 0.06) / ports;
  for (let i = 0; i < ports; i++) {
    const x = -w / 2 + 0.03 + pw * (i + 0.5);
    m.box(i === ports - 1 ? "dark" : "grey", { x, y: foot + 0.015, z: -d / 2, w: pw * 0.7, h: 0.013, d: 0.004 });
  }
  for (let i = 0; i < 4; i++) m.box(i === 0 ? "lamp" : "grey", { x: -w * 0.3 + i * 0.03, y: h * 0.85, z: d / 2, w: 0.006, h: 0.006, d: 0.002 }); // status lights
  return m;
}

/** A DECT base station lying flat: a low box with a status light, the phone line and power at the back. */
function dectBase({ w, h, d }) {
  const m = new Model();
  m.box("dark", { y: 0, w, h, d });
  m.box("lamp", { x: w * 0.3, y: h * 0.6, z: d / 2, w: 0.006, h: 0.006, d: 0.002 }); // status light
  m.box("grey", { y: h, w: w * 0.4, h: 0.002, d: d * 0.3, z: d * 0.2 }); // paging key
  return m;
}

/** A cordless DECT handset standing in its charger. */
function cordlessPhone({ w, h, d }) {
  const m = new Model();
  const cradle = Math.min(0.03, h * 0.2);
  m.box("dark", { y: 0, w, h: cradle, d }); // charger
  const hw = w * 0.7;
  const hd = Math.min(d * 0.45, 0.025);
  m.box("dark", { y: cradle * 0.4, z: -d * 0.1, w: hw, h: h - cradle * 0.4, d: hd, rx: -0.12 }); // handset
  m.box("pane", { y: h * 0.62, z: -d * 0.1 + hd / 2 + 0.002, w: hw * 0.75, h: h * 0.22, d: 0.002, rx: -0.12 }); // display
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++)
      m.box("grey", { x: (c - 1) * hw * 0.25, y: h * (0.22 + r * 0.08), z: -d * 0.1 + hd / 2 + 0.002, w: hw * 0.16, h: 0.008, d: 0.002, rx: -0.12 }); // keys
  return m;
}

/** A DECT repeater in a wall socket: a flat block with a light. */
function dectRepeater({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h, d });
  m.box("lamp", { y: h * 0.75, z: d / 2, w: 0.006, h: 0.006, d: 0.002 });
  return m;
}

/** A desk phone with its handset on the left and keys on a sloping top. */
function deskPhone({ w, h, d }) {
  const m = new Model();
  m.box("dark", { y: 0, w, h: h * 0.55, d });
  m.box("dark", { y: h * 0.55, z: -d * 0.15, w, h: h * 0.45, d: d * 0.7, rx: 0 });
  m.box("grey", { x: -w * 0.32, y: h * 0.87, w: w * 0.22, h: h * 0.15, d: d * 0.9 }); // handset
  m.box("pane", { x: w * 0.12, y: h * 0.99, z: -d * 0.2, w: w * 0.45, h: 0.002, d: d * 0.25 }); // display
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++) m.box("grey", { x: w * (0.02 + c * 0.1), y: h * 0.56, z: d * (0.24 + r * 0.065), w: w * 0.07, h: 0.004, d: d * 0.04 });
  return m;
}

/** A fax machine: a box with a paper tray at the back and the handset on the side. */
function fax({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h: h * 0.6, d });
  m.box("white", { z: -d * 0.35, y: h * 0.6, w: w * 0.6, h: h * 0.4, d: d * 0.08, rx: -0.4 }); // paper tray
  m.box("front", { z: -d * 0.33, y: h * 0.62, w: w * 0.55, h: h * 0.36, d: 0.002, rx: -0.4 }); // paper
  m.box("grey", { x: -w * 0.38, y: h * 0.6, w: w * 0.18, h: h * 0.12, d: d * 0.85 }); // handset
  m.box("pane", { x: w * 0.15, y: h * 0.6, z: d * 0.3, w: w * 0.35, h: 0.002, d: d * 0.12 }); // display
  return m;
}

function nas({ w, h, d }) {
  const m = new Model();
  m.box("dark", { y: 0.01, w, h: h - 0.01, d });
  const bays = Math.max(1, Math.round((w - 0.03) / 0.045));
  const bw = (w - 0.03) / bays;
  for (let i = 0; i < bays; i++) {
    const x = -w / 2 + 0.015 + bw * (i + 0.5);
    m.box("grey", { x, y: h * 0.12, z: d / 2, w: bw * 0.88, h: h * 0.72, d: 0.004 });
    m.box("lamp", { x, y: h * 0.9, z: d / 2, w: 0.004, h: 0.004, d: 0.003 });
  }
  return m;
}

function panelRadiator({ w, h, d }) {
  const m = new Model();
  const body = d - 0.07;
  m.box("white", { y: 0.15, z: -d / 2 + body / 2, w: w - 0.06, h: h - 0.15, d: body });
  const ribs = Math.max(6, Math.round(w / 0.05));
  for (let i = 0; i < ribs; i++) m.box("white", { x: -w / 2 + 0.03 + ((w - 0.06) * (i + 0.5)) / ribs, y: 0.16, z: -d / 2 + body + 0.002, w: 0.012, h: h - 0.17, d: 0.004 });
  m.box("white", { y: h - 0.005, z: -d / 2 + body / 2, w: w - 0.06, h: 0.005, d: body * 0.9 }); // top grille
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) m.cylinder("metal", { x, y: 0, z: -d / 2 + body / 2, r: 0.008, h: 0.15, segments: 8 }); // pipes
  // the valve at the side, and a classic or a smart head on it
  const vx = w / 2 - 0.03;
  const vy = h - 0.12;
  const vz = -d / 2 + body / 2;
  m.cylinder("metal", { x: vx, y: vy, z: vz, r: 0.012, h: 0.03, axis: "x", segments: 8 });
  // a plain front ("Planheizkörper") covers the profile
  m.part("plain_front", [0, 0.15, -d / 2 + body], () => {
    m.box("white", { y: 0.15, z: -d / 2 + body + 0.007, w: w - 0.06, h: h - 0.15, d: 0.006 });
  });
  m.part("valve_head", [vx + 0.03, vy, vz], () => {
    m.cylinder("white", { x: vx + 0.03, y: vy, z: vz, r: 0.026, h: 0.04, axis: "x", segments: 16 });
  });
  m.part("smart_thermostat", [vx + 0.03, vy, vz], () => {
    m.cylinder("white", { x: vx + 0.03, y: vy, z: vz, r: 0.028, h: 0.06, axis: "x", segments: 16 });
    m.box("dark", { x: vx + 0.06, y: vy + 0.005, z: vz + 0.026, w: 0.03, h: 0.014, d: 0.004 }); // display
  });
  return m;
}

function rainShower({ w, h, d }) {
  const m = new Model();
  m.box("metal", { y: 0, w, h: h * 0.4, d });
  m.box("grey", { y: -0.001, w: w - 0.02, h: 0.002, d: d - 0.02 }); // nozzle plate
  // rows of silicone nozzles
  const n = Math.max(4, Math.round(w / 0.045));
  const k = Math.max(4, Math.round(d / 0.045));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < k; j++) {
      const x = -w / 2 + 0.025 + ((w - 0.05) * i) / (n - 1);
      const z = -d / 2 + 0.025 + ((d - 0.05) * j) / (k - 1);
      m.cylinder("dark", { x, y: -0.004, z, r: 0.003, h: 0.003, segments: 4 });
    }
  }
  m.cylinder("metal", { y: h * 0.4, r: Math.min(w, d) * 0.12, h: h * 0.6, segments: 20 }); // ceiling mount
  return m;
}

function headShower({ w, h, d }) {
  const m = new Model();
  m.box("metal", { y: h * 0.72, z: -d / 2 + 0.01, w: 0.06, h: 0.06, d: 0.02 }); // wall rose
  m.cylinder("metal", { y: h * 0.75, z: -d / 2 + 0.01, r: 0.01, h: d - w / 2, axis: "z", segments: 8 }); // arm
  m.cylinder("metal", { y: h * 0.62, z: d / 2 - w / 2, r: w / 2, h: 0.015, segments: 24 }); // head
  m.cylinder("grey", { y: h * 0.62 - 0.001, z: d / 2 - w / 2, r: w / 2 - 0.01, h: 0.001, segments: 24 });
  return m;
}

function handShower({ w, h, d }) {
  const m = new Model();
  m.cylinder("metal", { y: 0, z: -d / 2 + 0.02, r: 0.012, h, segments: 10 }); // slide bar
  for (const y of [0, h - 0.03]) m.box("metal", { y, z: -d / 2 + 0.01, w: 0.03, h: 0.03, d: 0.03 });
  m.box("metal", { y: h * 0.7, z: -d / 2 + 0.04, w: 0.04, h: 0.04, d: 0.04 }); // holder
  m.cylinder("metal", { y: h * 0.48, z: -d / 2 + 0.07, r: 0.014, h: h * 0.24, segments: 10 }); // handle
  m.cylinder("metal", { y: h * 0.72, z: d / 2 - w / 2, r: w / 2, h: 0.03, axis: "z", segments: 20 }); // head
  m.cylinder("grey", { y: h * 0.72, z: d / 2, r: w / 2 - 0.008, h: 0.001, axis: "z", segments: 20 });
  return m;
}

function bodyJet({ w, h, d }) {
  const m = new Model();
  m.cylinder("metal", { y: h / 2, z: -d / 2, r: w / 2, h: d * 0.6, axis: "z", segments: 20 });
  m.cylinder("grey", { y: h / 2, z: -d / 2 + d * 0.6, r: w / 3, h: d * 0.4, axis: "z", segments: 16 });
  return m;
}

/** A short pipe out of the wall (the wall is at -d/2), returns the z of its end. */
function stub(m, { y, d, r = 0.011, length = 0.05, mat = "metal" }) {
  m.cylinder(mat, { y, z: -d / 2 + 0.002, r, h: length - 0.002, axis: "z", segments: 12 }); // starts inside the rosette
  m.cylinder("white", { y, z: -d / 2, r: r * 2.6, h: 0.004, axis: "z", segments: 16 }); // rosette
  return -d / 2 + length;
}

function angleValve({ w, h, d }) {
  const m = new Model();
  const z = stub(m, { y: h * 0.55, d, length: d * 0.45 });
  m.cylinder("metal", { y: h * 0.55 - 0.016, z: z + 0.01, r: 0.016, h: 0.032, segments: 14 }); // valve body
  m.cylinder("metal", { y: 0, z: z + 0.01, r: 0.006, h: h * 0.55 - 0.016, segments: 8 }); // outlet down
  m.cylinder("white", { y: h * 0.55, z: z + 0.026, r: 0.014, h: d / 2 - z - 0.026, axis: "z", segments: 6 }); // handle
  return m;
}

function floorDrain({ w, h, d }) {
  const m = new Model();
  m.box("metal", { y: 0, w, h, d });
  const slots = 6;
  for (let i = 0; i < slots; i++) m.box("dark", { x: -w * 0.35 + (w * 0.7 * i) / (slots - 1), y: h, w: 0.006, h: 0.001, d: d * 0.7 });
  return m;
}

function washerTap({ w, h, d }) {
  const m = new Model();
  // the tap with a hose connection at the top
  const y = h * 0.8;
  const z = stub(m, { y, d, length: d * 0.35 });
  m.cylinder("metal", { y: y - 0.02, z: z + 0.012, r: 0.014, h: 0.04, segments: 12 });
  m.cylinder("metal", { y: y - 0.06, z: z + 0.012, r: 0.011, h: 0.04, segments: 12 }); // hose thread
  m.box("metal", { y: y + 0.02, z: z + 0.012, w: 0.05, h: 0.008, d: 0.01 }); // lever
  // the waste connection below: a trap with a hose nipple
  const wy = h * 0.2;
  const wz = stub(m, { y: wy, d, r: 0.02, length: d * 0.4, mat: "white" });
  m.cylinder("white", { y: wy - 0.06, z: wz, r: 0.02, h: 0.08, segments: 14 });
  m.cylinder("white", { y: wy + 0.02, z: wz, r: 0.008, h: 0.04, segments: 10 }); // hose nipple
  return m;
}

function gasValve({ w, h, d }) {
  const m = new Model();
  const y = h * 0.5;
  m.cylinder("amber", { y: 0, z: -d / 2 + 0.02, r: 0.011, h, segments: 10 }); // the gas pipe along the wall
  m.cylinder("metal", { y: y - 0.025, z: -d / 2 + 0.02, r: 0.018, h: 0.05, segments: 14 }); // ball valve body
  m.box("amber", { x: w * 0.25, y: y - 0.006, z: -d / 2 + 0.035, w: w * 0.5, h: 0.012, d: 0.016, ry: 0 }); // yellow lever
  m.box("amber", { y: y - 0.008, z: -d / 2 + 0.02, w: 0.02, h: 0.016, d: d - 0.02 });
  return m;
}

function hotWaterTank({ w, h, d }) {
  const m = new Model();
  const r = Math.min(w, d) / 2;
  m.box("white", { y: h * 0.3, z: -d / 2 + 0.01, w: w * 0.4, h: h * 0.5, d: 0.02 }); // wall bracket
  m.cylinder("white", { y: 0.06, z: -d / 2 + r, r, h: h - 0.06, segments: 28 });
  m.cylinder("grey", { y: h * 0.55, z: -d / 2 + 2 * r - 0.01, r: 0.03, h: 0.02, axis: "z", segments: 16 }); // temperature dial
  m.part("light", [0, h * 0.45, d / 2], () => m.box("lamp", { y: h * 0.45, z: -d / 2 + 2 * r - 0.004, w: 0.012, h: 0.012, d: 0.006 }));
  for (const x of [-0.05, 0.05]) m.cylinder(x < 0 ? "metal" : "red", { x, y: 0, z: -d / 2 + r, r: 0.01, h: 0.07, segments: 10 }); // cold and hot pipes
  return m;
}

// Ventilation (#482 in domusvox): fans, valves, the central unit and grilles.
function wallFan({ w, h, d }) {
  const m = new Model();
  const r = Math.min(w, h) / 2;
  m.cylinder("grey", { y: h / 2, z: -d / 2, r: r * 0.85, h: d * 0.4, axis: "z", segments: 24 }); // the tube in the wall
  m.box("white", { y: 0, z: -d / 2 + d * 0.4, w, h, d: d * 0.6 }); // the cover
  for (let i = 1; i <= 4; i++) m.box("grey", { y: h * (0.15 + 0.14 * i), z: d / 2 - 0.001, w: w * 0.6, h: 0.006, d: 0.002 }); // slats
  m.part("running", [w / 2 - 0.02, 0.02, d / 2], () => m.box("lamp", { x: w / 2 - 0.02, y: 0.015, z: d / 2, w: 0.008, h: 0.008, d: 0.002 }));
  // a decentral unit with heat recovery has a flat square panel instead of slats
  m.part("heat_recovery", [0, 0, d / 2], () => {
    m.box("white", { y: h * 0.05, z: d / 2, w: w * 0.92, h: h * 0.9, d: 0.012 });
    m.box("grey", { y: h * 0.05 - 0.004, z: d / 2 - 0.006, w: w * 0.92, h: 0.004, d: 0.012 }); // gap where air comes out
  });
  return m;
}

function airValve({ w, h, d }) {
  const m = new Model();
  const r = Math.min(w, d) / 2;
  m.cylinder("white", { y: h * 0.4, r: r * 0.7, h: h * 0.6, segments: 24 }); // the collar in the ceiling
  m.cylinder("white", { y: 0, r, h: h * 0.15, segments: 32 }); // the disc
  m.cylinder("grey", { y: h * 0.15, r: r * 0.72, h: h * 0.25, segments: 24 }); // the gap air flows through
  return m;
}

function ventilationUnit({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h, d });
  m.box("dark", { x: -w * 0.25, y: h * 0.7, z: d / 2, w: w * 0.25, h: h * 0.1, d: 0.004 }); // control panel
  // four duct stubs on top: outside air, supply, extract, exhaust
  const colours = ["blue", "metal", "metal", "grey"];
  for (let i = 0; i < 4; i++) m.cylinder(colours[i], { x: -w * 0.33 + (w * 0.66 * i) / 3, y: h, r: Math.min(0.08, w / 10), h: 0.12, segments: 16 });
  m.part("running", [w * 0.35, h * 0.72, d / 2], () => m.box("lamp", { x: w * 0.35, y: h * 0.72, z: d / 2, w: 0.012, h: 0.012, d: 0.004 }));
  return m;
}

function outsideAirGrille({ w, h, d }) {
  const m = new Model();
  m.box("metal", { y: 0, w, h, d: d * 0.3, z: -d / 2 + d * 0.15 }); // frame on the facade
  const n = Math.max(4, Math.round(h / 0.03));
  for (let i = 0; i < n; i++) m.box("metal", { y: (h * (i + 0.5)) / n - 0.004, z: -d / 2 + d * 0.5, w: w * 0.9, h: 0.008, d: d * 0.5, rx: -0.5 }); // louvres
  return m;
}

// Heating (motom001/domusvox#477): heat sources, the underfloor heating manifold,
// infrared panel and towel radiator. Wall elements stand on their own base.

function gasBoiler({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0.06, w, h: h - 0.06, d });
  m.box("grey", { y: h * 0.18, z: d / 2 + 0.001, w: w * 0.86, h: h * 0.16, d: 0.004 }); // control panel
  m.box("dark", { x: -w * 0.18, y: h * 0.23, z: d / 2 + 0.004, w: w * 0.26, h: h * 0.06, d: 0.003 }); // display
  for (const x of [w * 0.08, w * 0.2, w * 0.32]) m.cylinder("grey", { x, y: h * 0.26, z: d / 2 + 0.006, r: 0.012, h: 0.012, axis: "z", segments: 10 });
  m.cylinder("white", { y: h, r: 0.05, h: 0.12, segments: 16 }); // flue to the outside
  const pipes = ["red", "metal", "amber", "metal", "red"];
  pipes.forEach((mat, i) => m.cylinder(mat, { x: -w * 0.32 + (w * 0.64 * i) / (pipes.length - 1), y: 0, r: 0.011, h: 0.07, segments: 8 }));
  return m;
}

function floorBoiler({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0.05, w, h: h - 0.05, d });
  m.box("grey", { y: 0, w: w - 0.04, h: 0.05, d: d - 0.04 }); // plinth
  m.box("grey", { y: h - 0.2, z: d / 2 + 0.001, w: w * 0.8, h: 0.14, d: 0.004 }); // controller
  m.box("dark", { x: -w * 0.2, y: h - 0.17, z: d / 2 + 0.004, w: w * 0.25, h: 0.07, d: 0.003 });
  m.box("grey", { y: h * 0.25, z: d / 2 + 0.002, w: w * 0.5, h: h * 0.35, d: 0.006 }); // service door
  m.cylinder("metal", { y: h, z: -d * 0.3, r: 0.075, h: 0.25, segments: 16 }); // flue
  for (const x of [-w * 0.25, w * 0.25]) m.cylinder(x < 0 ? "red" : "metal", { x, y: h, z: d * 0.1, r: 0.016, h: 0.12, segments: 8 });
  return m;
}

function heatPumpOutdoor({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0.12, w, h: h - 0.12, d });
  for (const x of [-w * 0.38, w * 0.38]) m.box("grey", { x, y: 0, w: 0.08, h: 0.12, d: d * 0.9 }); // feet
  const r = Math.min(w * 0.28, (h - 0.12) * 0.4);
  const fx = -w * 0.12;
  const fy = 0.12 + (h - 0.12) / 2;
  m.cylinder("dark", { x: fx, y: fy, z: d / 2 - 0.005, r, h: 0.01, axis: "z", segments: 32 }); // fan opening
  for (let i = 0; i < 5; i++) m.box("grey", { x: fx, y: fy - r + ((2 * r) * (i + 0.5)) / 5 - 0.003, z: d / 2 + 0.004, w: 2 * r, h: 0.006, d: 0.006 }); // grille bars
  m.box("grey", { x: w * 0.36, y: 0.2, z: d / 2 + 0.002, w: w * 0.18, h: h * 0.35, d: 0.004 }); // connection cover
  return m;
}

function heatPumpIndoor({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0.02, w, h: h - 0.02, d });
  m.box("grey", { y: 0, w: w - 0.04, h: 0.02, d: d - 0.04 });
  m.box("grey", { y: h * 0.6, z: d / 2 + 0.002, w: w * 0.98, h: 0.004, d: 0.004 }); // seam: tank below, module above
  m.box("dark", { y: h * 0.82, z: d / 2 + 0.002, w: w * 0.3, h: h * 0.06, d: 0.004 }); // display
  for (const [x, mat] of [[-w * 0.3, "red"], [-w * 0.1, "metal"], [w * 0.1, "red"], [w * 0.3, "metal"]]) m.cylinder(mat, { x, y: h, z: -d * 0.2, r: 0.014, h: 0.1, segments: 8 });
  return m;
}

function districtHeating({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, z: -d / 2 + 0.01, w, h, d: 0.02 }); // back plate
  m.box("metal", { x: -w * 0.15, y: h * 0.3, z: -d * 0.05, w: w * 0.3, h: h * 0.45, d: d * 0.4 }); // heat exchanger
  m.box("grey", { x: w * 0.25, y: h * 0.6, z: 0, w: w * 0.3, h: h * 0.25, d: d * 0.5 }); // controller
  m.box("dark", { x: w * 0.25, y: h * 0.72, z: d * 0.25 + 0.002, w: w * 0.16, h: h * 0.06, d: 0.003 });
  for (const [x, mat] of [[-w * 0.44, "red"], [-w * 0.37, "metal"]]) m.cylinder(mat, { x, y: 0, z: -d * 0.3, r: 0.014, h: h * 0.85, segments: 8 });
  m.cylinder("brass", { x: -w * 0.44, y: h * 0.12, z: -d * 0.3, r: 0.03, h: 0.06, segments: 12 }); // meter
  return m;
}

function underfloorManifold({ w, h, d }) {
  const m = new Model();
  const z = d / 2 - 0.02;
  m.box("white", { y: 0, z: -d / 2 + 0.005, w, h, d: 0.01 }); // cabinet back
  for (const x of [-w / 2 + 0.005, w / 2 - 0.005]) m.box("white", { x, y: 0, z: 0.005, w: 0.01, h, d: d - 0.01 });
  for (const y of [0, h - 0.01]) m.box("white", { y, z: 0.005, w: w - 0.02, h: 0.01, d: d - 0.01 });
  const n = Math.max(2, Math.round((w - 0.18) / 0.05)); // one loop every 5 cm
  const left = -w / 2 + 0.11;
  const step = (w - 0.2) / (n - 1);
  for (const [y, mat] of [[h * 0.68, "red"], [h * 0.38, "metal"]]) {
    m.cylinder(mat, { x: -w / 2 + 0.04, y, z: z - 0.04, r: 0.016, h: w - 0.08, axis: "x", segments: 10 }); // flow and return bars
    for (let i = 0; i < n; i++) m.cylinder("metal", { x: left + step * i, y: y - 0.06, z: z - 0.04, r: 0.008, h: 0.044, segments: 6 }); // loop connections below
  }
  for (let i = 0; i < n; i++) m.cylinder("glass", { x: left + step * i, y: h * 0.68 + 0.016, z: z - 0.04, r: 0.011, h: 0.06, segments: 8 }); // flow meters
  m.part("actuators", [0, h * 0.38, z], () => {
    for (let i = 0; i < n; i++) m.cylinder("white", { x: left + step * i, y: h * 0.38 + 0.016, z: z - 0.04, r: 0.017, h: 0.055, segments: 10 });
  });
  m.part("door", [-w / 2, 0, z], () => {
    m.box("white", { y: 0.005, z: z + 0.01, w: w - 0.01, h: h - 0.01, d: 0.015 });
    m.box("grey", { x: w / 2 - 0.04, y: h / 2 - 0.03, z: z + 0.02, w: 0.012, h: 0.06, d: 0.008 });
  });
  return m;
}

function infraredPanel({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, z: d * 0.15, w, h, d: d * 0.7 });
  m.box("grey", { y: 0.02, z: -d / 2 + d * 0.1, w: w * 0.8, h: h - 0.04, d: d * 0.2 }); // wall bracket
  return m;
}

function towelRadiator({ w, h, d }) {
  const m = new Model();
  const zc = -d / 2 + 0.03;
  for (const x of [-w / 2 + 0.02, w / 2 - 0.02]) m.box("white", { x, y: 0, z: zc, w: 0.035, h, d: 0.035 }); // side tubes
  const bars = Math.max(6, Math.round(h / 0.06));
  for (let i = 0; i < bars; i++) {
    if (i % 6 === 2) continue; // gaps to hang towels in
    m.cylinder("white", { x: -w / 2 + 0.02, y: 0.06 + ((h - 0.1) * i) / (bars - 1), z: zc, r: 0.011, h: w - 0.04, axis: "x", segments: 8 });
  }
  const vx = w / 2 - 0.02;
  m.part("valve_head", [vx, 0, zc + 0.04], () => {
    m.cylinder("white", { x: vx, y: -0.07, z: zc + 0.04, r: 0.024, h: 0.05, segments: 14 });
  });
  m.part("smart_thermostat", [vx, 0, zc + 0.04], () => {
    m.cylinder("white", { x: vx, y: -0.09, z: zc + 0.04, r: 0.026, h: 0.07, segments: 14 });
    m.box("dark", { x: vx, y: -0.05, z: zc + 0.067, w: 0.026, h: 0.014, d: 0.004 });
  });
  m.part("heating_rod", [-w / 2 + 0.02, 0, zc], () => {
    m.cylinder("white", { x: -w / 2 + 0.02, y: -0.12, z: zc, r: 0.017, h: 0.12, segments: 10 });
  });
  return m;
}

// A wall-hung toilet on its installation frame: the frame (cistern, water and drain) stands in
// front of the wall, either as a tiled pre-wall with a shelf on top, or inside a drywall wall
// of its own, so only the bowl and the flush plate show. Back at -d/2, the room at +d/2.
const FRAME_DEPTH = 0.2;
function wallHungToilet(inWall) {
  return ({ w, h, d }) => {
    const m = new Model();
    const back = -d / 2;
    const face = back + FRAME_DEPTH; // front face of the pre-wall or drywall
    if (inWall) {
      // The drywall wall the frame hides in, flush and plain: no shelf on top.
      m.box("white", { y: 0, z: back + FRAME_DEPTH / 2, w, h, d: FRAME_DEPTH });
    } else {
      m.box("stone", { y: 0, z: back + FRAME_DEPTH / 2, w, h: h - 0.03, d: FRAME_DEPTH }); // tiled pre-wall
      m.box("white", { y: h - 0.03, z: back + FRAME_DEPTH / 2 + 0.01, w: w + 0.02, h: 0.03, d: FRAME_DEPTH + 0.02 }); // shelf
    }
    // Flush plate with two buttons, its middle about 1 m up.
    const plateY = Math.min(h - 0.2, 0.93);
    m.box("metal", { y: plateY, z: face + 0.004, w: 0.25, h: 0.16, d: 0.008 });
    for (const x of [-0.055, 0.055]) m.box("white", { x, y: plateY + 0.03, z: face + 0.01, w: 0.1, h: 0.1, d: 0.006 });
    // The bowl, hanging free of the floor: seat at about 0.42 m.
    const bowl = d - FRAME_DEPTH;
    m.box("front", { y: 0.22, z: face + 0.08, w: 0.28, h: 0.17, d: 0.16 }); // neck at the wall
    m.lathe("front", { y: 0.22, z: face + bowl * 0.55, profile: [[0.0, 0], [0.12, 0.0], [0.17, 0.08], [0.18, 0.17], [0.0, 0.17]], segments: 28, scaleX: 0.95 });
    m.lathe("white", { y: 0.39, z: face + bowl * 0.55, profile: [[0, 0], [0.185, 0], [0.185, 0.035], [0, 0.035]], segments: 28, scaleX: 0.95 }); // seat and lid
    return m;
  };
}

export const manifest = packageManifest({
  id: "building_services",
  version: "1.6.0",
  name: { en: "Building services", de: "Haustechnik" },
  description: {
    en: "Heating (radiators, towel radiator, infrared panel, boilers, heat pump, district heating, underfloor manifold), fuse box, meters, water heaters, water and gas connections, floor drain, network and phone gear (DECT, fax), wall-hung toilet, shower heads and ventilation (fan, air valve, unit, grille).",
    de: "Heizung (Heizkörper, Badheizkörper, Infrarot, Therme, Kessel, Wärmepumpe, Fernwärme, FBH-Verteiler), Sicherungskasten, Zähler, Warmwasser, Wasser- und Gasanschlüsse, Bodenablauf, Netzwerk- und Telefongeräte (DECT, Fax), Wand-WC, Duschköpfe und Lüftung (Lüfter, Luftventil, Gerät, Gitter).",
  },
});

export const elements = [
  {
    key: "fuse_box",
    category: "electrical",
    names: { en: "Fuse box", de: "Sicherungskasten" },
    spoken: { en: "Fuse box with three rows of breakers, 1.1 metres above the floor", de: "Sicherungskasten mit drei Reihen Sicherungen, 1,1 Meter über dem Boden" },
    size: { width: 0.55, depth: 0.12, height: 0.8, elevation: 1.1 },
    resize: { width: [0.3, 1.2], height: [0.4, 1.4] },
    placement: atWall(),
    clearance: [{ side: "front", depth: 0.8 }],
    moving: [{ node: "door", names: { en: "Door", de: "Tür" }, motion: "swing", axis: "y", open: -110 }],
    build: fuseBox,
    symbol: svg("Fuse box", `${rect(2, 2, 96, 40)}\n<path d="M14 12 V32 M26 12 V32 M38 12 V32 M50 12 V32 M62 12 V32 M74 12 V32 M86 12 V32"/>`),
  },
  {
    key: "electricity_meter",
    category: "electrical",
    names: { en: "Electricity meter", de: "Stromzähler" },
    spoken: { en: "Electricity meter, 1.3 metres above the floor", de: "Stromzähler, 1,3 Meter über dem Boden" },
    size: { width: 0.22, depth: 0.15, height: 0.35, elevation: 1.3 },
    placement: atWall(),
    build: electricityMeter,
    symbol: svg("Electricity meter", `${rect(10, 2, 80, 60)}\n${rect(26, 14, 48, 14)}\n<path d="M44 34 L36 50 H52 L44 62"/>`),
  },
  {
    key: "water_meter",
    category: "bath",
    names: { en: "Water meter", de: "Wasserzähler" },
    spoken: { en: "Water meter on the incoming pipe, 50 centimetres above the floor", de: "Wasserzähler an der Hauswasserleitung, 50 Zentimeter über dem Boden" },
    size: { width: 0.2, depth: 0.1, height: 0.13, elevation: 0.5 },
    placement: atWall(0.05),
    build: waterMeter,
    symbol: svg("Water meter", `<line x1="0" y1="50" x2="100" y2="50"/>\n${circle(50, 50, 30)}\n<path d="M50 30 Q38 48 42 56 A9 9 0 0 0 58 56 Q62 48 50 30 Z"/>`),
  },
  {
    key: "gas_meter",
    category: "heating",
    names: { en: "Gas meter", de: "Gaszähler" },
    spoken: { en: "Gas meter, 1.2 metres above the floor", de: "Gaszähler, 1,2 Meter über dem Boden" },
    size: { width: 0.33, depth: 0.2, height: 0.35, elevation: 1.2 },
    placement: atWall(),
    build: gasMeter,
    symbol: svg("Gas meter", `${rect(10, 2, 80, 70)}\n${rect(26, 14, 48, 14)}\n<path d="M50 36 Q36 52 44 62 Q50 56 50 50 Q56 56 58 62 Q66 52 50 36 Z"/>`),
  },
  {
    key: "instant_water_heater",
    category: "bath",
    names: { en: "Instant water heater", de: "Durchlauferhitzer" },
    spoken: { en: "Electric instant water heater, 1.2 metres above the floor", de: "Elektrischer Durchlauferhitzer, 1,2 Meter über dem Boden" },
    size: { width: 0.23, depth: 0.1, height: 0.47, elevation: 1.2 },
    placement: atWall(),
    build: instantHeater,
    symbol: svg("Instant water heater", `${rect(14, 2, 72, 60)}\n<path d="M30 40 Q40 20 50 40 T70 40"/>`),
  },
  {
    key: "hot_water_tank",
    category: "bath",
    names: { en: "Hot water tank", de: "Warmwasserspeicher" },
    spoken: { en: "Electric hot water tank on the wall, 80 litres", de: "Elektrischer Warmwasserspeicher an der Wand, 80 Liter" },
    size: { width: 0.45, depth: 0.45, height: 0.85, elevation: 1.2 },
    resize: { width: [0.35, 0.6], depth: [0.35, 0.6], height: [0.45, 1.3] },
    placement: atWall(),
    build: hotWaterTank,
    symbol: svg("Hot water tank", `${circle(50, 50, 44)}\n<path d="M30 56 Q40 36 50 56 T70 56"/>`),
  },
  {
    key: "water_valve",
    category: "bath",
    names: { en: "Water connection with valve", de: "Wasseranschluss mit Eckventil" },
    spoken: { en: "Water connection at the wall with an angle valve", de: "Wasseranschluss an der Wand mit Eckventil" },
    size: { width: 0.06, depth: 0.1, height: 0.12, elevation: 0.5 },
    placement: atWall(),
    build: angleValve,
    symbol: svg("Water connection", `<line x1="0" y1="2" x2="100" y2="2"/>\n<path d="M50 2 V40"/>\n${circle(50, 56, 16)}\n<path d="M50 72 V98"/>`),
  },
  {
    key: "washer_tap",
    category: "bath",
    names: { en: "Washing machine connection", de: "Waschmaschinenanschluss" },
    spoken: { en: "Tap with a hose connection and a waste connection for the washing machine", de: "Hahn mit Schlauchanschluss und Ablauf für die Waschmaschine" },
    size: { width: 0.08, depth: 0.12, height: 0.35, elevation: 0.6 },
    placement: atWall(),
    build: washerTap,
    symbol: svg("Washing machine connection", `<line x1="0" y1="2" x2="100" y2="2"/>\n${circle(34, 40, 16)}\n${rect(56, 30, 24, 40)}`),
  },
  {
    key: "floor_drain",
    category: "bath",
    names: { en: "Floor drain", de: "Bodenablauf" },
    spoken: { en: "Floor drain with a grate", de: "Bodenablauf mit Rost" },
    size: { width: 0.15, depth: 0.15, height: 0.005 },
    resize: { width: [0.1, 1.2], depth: [0.1, 0.3] },
    placement: { rule: "free" },
    build: floorDrain,
    symbol: svg("Floor drain", `${rect(6, 6, 88, 88)}\n<path d="M22 20 V80 M40 20 V80 M58 20 V80 M76 20 V80"/>`),
  },
  {
    key: "gas_valve",
    category: "heating",
    names: { en: "Gas shut-off valve", de: "Gasabsperrhahn" },
    spoken: { en: "Gas shut-off valve with a yellow lever", de: "Gasabsperrhahn mit gelbem Hebel" },
    size: { width: 0.12, depth: 0.08, height: 0.2, elevation: 0.9 },
    placement: atWall(),
    build: gasValve,
    symbol: svg("Gas shut-off valve", `<line x1="0" y1="2" x2="100" y2="2"/>\n<path d="M50 2 V98"/>\n<path d="M34 38 L66 62 M34 62 L66 38 M34 38 V62 M66 38 V62"/>`),
  },
  {
    key: "wifi_access_point",
    category: "electrical",
    names: { en: "Wi-Fi access point", de: "WLAN-Accesspoint" },
    spoken: { en: "Wi-Fi access point on the ceiling", de: "WLAN-Accesspoint an der Decke" },
    size: { width: 0.2, depth: 0.2, height: 0.04 },
    placement: { rule: "ceiling" },
    build: accessPoint,
    symbol: svg("Wi-Fi access point", `${circle(50, 50, 44)}\n<path d="M30 46 A28 28 0 0 1 70 46 M38 56 A16 16 0 0 1 62 56"/>\n${circle(50, 66, 4, ' fill="currentColor"')}`),
  },
  {
    key: "network_switch",
    category: "media",
    names: { en: "Network switch", de: "Netzwerk-Switch" },
    spoken: { en: "Network switch with eight ports", de: "Netzwerk-Switch mit acht Anschlüssen" },
    size: { width: 0.2, depth: 0.12, height: 0.03 },
    resize: { width: [0.15, 0.48], depth: [0.1, 0.3], height: [0.025, 0.09] },
    placement: { rule: "free" },
    build: networkSwitch,
    symbol: svg("Network switch", `${rect(2, 30, 96, 40)}\n<path d="M14 44 V56 M26 44 V56 M38 44 V56 M50 44 V56 M62 44 V56 M74 44 V56 M86 44 V56"/>`),
  },
  {
    key: "router",
    category: "media",
    names: { en: "Router with Wi-Fi", de: "Router mit WLAN" },
    spoken: { en: "Router with Wi-Fi standing on its foot, at the house connection", de: "Router mit WLAN auf seinem Standfuß, am Hausanschluss" },
    size: { width: 0.24, depth: 0.05, height: 0.2 },
    resize: { width: [0.12, 0.35], depth: [0.03, 0.2], height: [0.03, 0.3] },
    placement: { rule: "free" },
    clearance: [{ side: "back", depth: 0.05 }],
    build: router,
    symbol: svg("Router with Wi-Fi", `${rect(2, 34, 96, 32)}\n<path d="M30 26 A28 28 0 0 1 70 26 M38 34 A16 16 0 0 1 62 34"/>\n<path d="M16 50 H28 M36 50 H48 M56 50 H68"/>`),
  },
  {
    key: "dect_base",
    category: "media",
    names: { en: "DECT base station", de: "DECT-Basisstation" },
    spoken: { en: "DECT base station for cordless phones, on the phone line or the network", de: "DECT-Basisstation für schnurlose Telefone, am Telefonanschluss oder im Netzwerk" },
    size: { width: 0.12, depth: 0.1, height: 0.035 },
    resize: { width: [0.06, 0.25], depth: [0.05, 0.2], height: [0.02, 0.2] },
    placement: { rule: "free" },
    build: dectBase,
    symbol: svg("DECT base station", `${rect(10, 50, 80, 36)}\n<path d="M30 40 A28 28 0 0 1 70 40 M38 48 A16 16 0 0 1 62 48"/>\n<path d="M24 68 H76"/>`),
  },
  {
    key: "cordless_phone",
    category: "media",
    names: { en: "Cordless phone", de: "Schnurlostelefon" },
    spoken: { en: "Cordless DECT phone standing in its charger", de: "Schnurloses DECT-Telefon in seiner Ladeschale" },
    size: { width: 0.07, depth: 0.08, height: 0.17 },
    placement: { rule: "free" },
    build: cordlessPhone,
    symbol: svg("Cordless phone", `${rect(20, 70, 60, 24)}\n${rect(34, 6, 32, 70)}\n<path d="M40 20 H60 M40 32 H60 M40 44 H60"/>`),
  },
  {
    key: "dect_repeater",
    category: "media",
    names: { en: "DECT repeater", de: "DECT-Repeater" },
    spoken: { en: "DECT repeater in a socket, extends the range of cordless phones", de: "DECT-Repeater in der Steckdose, vergrößert die Reichweite schnurloser Telefone" },
    size: { width: 0.07, depth: 0.05, height: 0.1, elevation: 0.3 },
    placement: atWall(),
    build: dectRepeater,
    symbol: svg("DECT repeater", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(28, 10, 44, 44)}\n<path d="M30 70 A28 28 0 0 0 70 70 M38 62 A16 16 0 0 0 62 62"/>`),
  },
  {
    key: "desk_phone",
    category: "media",
    names: { en: "Desk phone", de: "Tischtelefon" },
    spoken: { en: "Desk phone with a corded handset, on the phone line or the network", de: "Tischtelefon mit Hörer am Kabel, am Telefonanschluss oder im Netzwerk" },
    size: { width: 0.22, depth: 0.2, height: 0.1 },
    resize: { width: [0.15, 0.3], depth: [0.15, 0.3], height: [0.06, 0.15] },
    placement: { rule: "free" },
    build: deskPhone,
    symbol: svg("Desk phone", `${rect(4, 14, 92, 72)}\n${rect(10, 20, 22, 60)}\n<path d="M46 30 H86 M46 50 H86 M46 70 H86"/>`),
  },
  {
    key: "fax",
    category: "media",
    names: { en: "Fax machine", de: "Faxgerät" },
    spoken: { en: "Fax machine on the phone line, with a paper tray at the back", de: "Faxgerät am Telefonanschluss, mit Papierfach hinten" },
    size: { width: 0.32, depth: 0.25, height: 0.15 },
    resize: { width: [0.2, 0.45], depth: [0.15, 0.4], height: [0.08, 0.3] },
    placement: { rule: "free" },
    clearance: [{ side: "back", depth: 0.1 }, { side: "front", depth: 0.15 }],
    build: fax,
    symbol: svg("Fax machine", `${rect(4, 30, 92, 66)}\n${rect(24, 4, 52, 26)}\n${rect(10, 40, 18, 50)}\n<path d="M40 60 H86"/>`),
  },
  {
    key: "nas",
    category: "media",
    names: { en: "Network storage (NAS)", de: "Netzwerkspeicher (NAS)" },
    spoken: { en: "Network storage with four drive bays", de: "Netzwerkspeicher mit vier Festplatteneinschüben" },
    size: { width: 0.2, depth: 0.23, height: 0.17 },
    resize: { width: [0.1, 0.45], depth: [0.15, 0.4], height: [0.1, 0.35] },
    placement: { rule: "free" },
    clearance: [{ side: "back", depth: 0.1 }],
    build: nas,
    symbol: svg("Network storage", `${rect(2, 20, 96, 60)}\n<path d="M26 30 V70 M50 30 V70 M74 30 V70"/>`),
  },
  {
    key: "panel_radiator",
    category: "heating",
    names: { en: "Panel radiator", de: "Flachheizkörper" },
    spoken: { en: "Panel radiator under the window, 1 metre wide, with a thermostat", de: "Flachheizkörper unter dem Fenster, 1 Meter breit, mit Thermostat" },
    size: { width: 1.0, depth: 0.12, height: 0.6 },
    resize: { width: [0.4, 3.0], depth: [0.08, 0.2], height: [0.3, 0.9] },
    placement: atWall(0.04),
    clearance: [{ side: "front", depth: 0.3 }],
    optional: [
      { node: "valve_head", names: { en: "Thermostat head", de: "Thermostatkopf" }, on: true },
      { node: "smart_thermostat", names: { en: "Smart thermostat", de: "Smarter Thermostat" }, on: false },
      { node: "plain_front", names: { en: "Plain front", de: "Glatte Front" }, on: false },
    ],
    build: panelRadiator,
    symbol: svg("Panel radiator", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(2, 8, 96, 22)}\n<path d="M14 8 V30 M26 8 V30 M38 8 V30 M50 8 V30 M62 8 V30 M74 8 V30 M86 8 V30"/>`, 2),
  },
  {
    key: "gas_boiler",
    category: "heating",
    names: { en: "Gas boiler", de: "Gastherme" },
    spoken: { en: "Wall-hung gas condensing boiler with its flue, 1 metre above the floor", de: "Gas-Brennwerttherme an der Wand mit Abgasrohr, 1 Meter über dem Boden" },
    size: { width: 0.44, depth: 0.35, height: 0.72, elevation: 1.0 },
    resize: { width: [0.35, 0.6], depth: [0.25, 0.5], height: [0.5, 1.0] },
    placement: atWall(),
    clearance: [{ side: "front", depth: 0.7 }],
    build: gasBoiler,
    symbol: svg("Gas boiler", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(10, 2, 80, 70)}\n${circle(50, 37, 16)}\n<path d="M50 27 V47 M40 37 H60"/>`),
  },
  {
    key: "floor_boiler",
    category: "heating",
    names: { en: "Floor-standing boiler", de: "Heizkessel" },
    spoken: { en: "Floor-standing boiler for oil or pellets with its flue", de: "Stehender Heizkessel für Öl oder Pellets mit Abgasrohr" },
    size: { width: 0.7, depth: 0.9, height: 1.3 },
    resize: { width: [0.5, 1.2], depth: [0.6, 1.5], height: [1.0, 2.0] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.8 }],
    build: floorBoiler,
    symbol: svg("Floor-standing boiler", `${rect(10, 4, 80, 92)}\n${circle(50, 30, 12)}\n<path d="M26 64 H74 M26 76 H74"/>`),
  },
  {
    key: "heat_pump_outdoor",
    category: "heating",
    names: { en: "Heat pump outdoor unit", de: "Wärmepumpe Außengerät" },
    spoken: { en: "Air source heat pump outdoor unit with a large fan, standing outside", de: "Außengerät einer Luft-Wasser-Wärmepumpe mit großem Lüfter, steht draußen" },
    size: { width: 1.1, depth: 0.45, height: 0.9 },
    resize: { width: [0.7, 1.6], depth: [0.3, 0.7], height: [0.6, 1.6] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 1.0 }, { side: "back", depth: 0.3 }],
    build: heatPumpOutdoor,
    symbol: svg("Heat pump outdoor unit", `${rect(2, 20, 96, 60)}\n${circle(38, 50, 22)}\n<path d="M38 28 V72 M16 50 H60"/>`),
  },
  {
    key: "heat_pump_indoor",
    category: "heating",
    names: { en: "Heat pump indoor unit", de: "Wärmepumpe Innengerät" },
    spoken: { en: "Heat pump indoor unit as a tall cabinet with a hot water tank inside", de: "Innengerät der Wärmepumpe als hoher Schrank mit Warmwasserspeicher" },
    size: { width: 0.6, depth: 0.65, height: 1.8 },
    resize: { width: [0.45, 0.8], depth: [0.4, 0.8], height: [0.7, 2.1] },
    placement: { rule: "free" },
    clearance: [{ side: "front", depth: 0.7 }],
    build: heatPumpIndoor,
    symbol: svg("Heat pump indoor unit", `${rect(10, 4, 80, 92)}\n<path d="M30 40 C40 30 60 50 70 40 M30 60 C40 50 60 70 70 60"/>`),
  },
  {
    key: "district_heating_station",
    category: "heating",
    names: { en: "District heating station", de: "Fernwärme-Übergabestation" },
    spoken: { en: "District heating station with heat exchanger, meter and controller on the wall", de: "Fernwärme-Übergabestation mit Wärmetauscher, Zähler und Regler an der Wand" },
    size: { width: 0.6, depth: 0.3, height: 0.9, elevation: 0.5 },
    resize: { width: [0.4, 1.2], depth: [0.2, 0.5], height: [0.6, 1.5] },
    placement: atWall(),
    clearance: [{ side: "front", depth: 0.8 }],
    build: districtHeating,
    symbol: svg("District heating station", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(6, 2, 88, 60)}\n<path d="M20 50 L40 14 L60 50 L80 14"/>`),
  },
  {
    key: "underfloor_manifold",
    category: "heating",
    names: { en: "Underfloor heating manifold", de: "Heizkreisverteiler Fußbodenheizung" },
    spoken: { en: "Underfloor heating manifold in a wall cabinet, flow and return bars with one loop every 5 centimetres", de: "Heizkreisverteiler der Fußbodenheizung im Wandschrank, Vor- und Rücklauf mit einem Heizkreis alle 5 Zentimeter" },
    size: { width: 0.55, depth: 0.11, height: 0.7, elevation: 0.3 },
    resize: { width: [0.35, 1.3], height: [0.5, 0.9] },
    placement: atWall(),
    clearance: [{ side: "front", depth: 0.6 }],
    optional: [{ node: "actuators", names: { en: "Valve actuators", de: "Stellantriebe" }, on: true }],
    moving: [{ node: "door", names: { en: "Door", de: "Tür" }, motion: "swing", axis: "y", open: -110 }],
    build: underfloorManifold,
    symbol: svg("Underfloor heating manifold", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(4, 2, 92, 40)}\n<path d="M12 16 H88 M12 30 H88 M24 16 V42 M40 16 V42 M56 16 V42 M72 16 V42"/>`),
  },
  {
    key: "infrared_panel",
    category: "heating",
    names: { en: "Infrared heating panel", de: "Infrarotheizung" },
    spoken: { en: "Flat infrared heating panel on the wall, 60 by 100 centimetres", de: "Flache Infrarot-Heizplatte an der Wand, 60 mal 100 Zentimeter" },
    size: { width: 0.6, depth: 0.03, height: 1.0, elevation: 1.2 },
    resize: { width: [0.3, 1.6], height: [0.3, 1.2] },
    placement: atWall(),
    build: infraredPanel,
    symbol: svg("Infrared heating panel", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(4, 2, 92, 10)}\n<path d="M26 22 Q32 30 26 38 M50 22 Q56 30 50 38 M74 22 Q80 30 74 38"/>`),
  },
  {
    key: "towel_radiator",
    category: "heating",
    names: { en: "Towel radiator", de: "Badheizkörper" },
    spoken: { en: "Towel radiator with bars, 60 centimetres wide and 1.2 metres high", de: "Badheizkörper mit Querrohren, 60 Zentimeter breit und 1,2 Meter hoch" },
    size: { width: 0.6, depth: 0.1, height: 1.2, elevation: 0.2 },
    resize: { width: [0.4, 1.0], height: [0.7, 1.9] },
    placement: atWall(0.03),
    clearance: [{ side: "front", depth: 0.3 }],
    optional: [
      { node: "valve_head", names: { en: "Thermostat head", de: "Thermostatkopf" }, on: true },
      { node: "smart_thermostat", names: { en: "Smart thermostat", de: "Smarter Thermostat" }, on: false },
      { node: "heating_rod", names: { en: "Electric heating rod", de: "Elektro-Heizstab" }, on: false },
    ],
    build: towelRadiator,
    symbol: svg("Towel radiator", `<line x1="0" y1="2" x2="100" y2="2"/>\n<path d="M10 8 V40 M90 8 V40 M10 14 H90 M10 22 H90 M10 34 H90"/>`, 2),
  },
  {
    key: "wall_hung_toilet",
    category: "bath",
    names: { en: "Wall-hung toilet with installation frame", de: "Wand-WC mit Vorwandelement" },
    spoken: {
      en: "Wall-hung toilet on an installation frame 1.12 metres high, with the flush plate about 1 metre up",
      de: "Wand-WC an einem Vorwandelement, 1,12 Meter hoch, die Drückerplatte etwa 1 Meter über dem Boden",
    },
    size: { width: 0.5, depth: 0.74, height: 1.12 },
    resize: { width: [0.45, 1.6], height: [0.82, 1.4] },
    placement: atWall(),
    clearance: [{ side: "front", depth: 0.6 }],
    scanCategories: ["toilet"],
    variants: [
      { key: "pre_wall", names: { en: "Tiled pre-wall with shelf", de: "Geflieste Vorwand mit Ablage" }, build: wallHungToilet(false) },
      { key: "in_wall", names: { en: "Frame inside a drywall wall", de: "Vorwand in der Trockenbauwand" }, build: wallHungToilet(true) },
    ],
    symbol: svg("Wall-hung toilet", `${rect(0, 0, 100, 27)}
${rect(34, 30, 32, 6)}
<ellipse cx="50" cy="66" rx="22" ry="30"/>
${rect(42, 8, 16, 10)}`),
  },
  {
    key: "rain_shower",
    category: "bath",
    names: { en: "Rain shower in the ceiling", de: "Regendusche in der Decke" },
    spoken: { en: "Square rain shower head in the ceiling, 40 centimetres", de: "Quadratischer Regenduschkopf in der Decke, 40 Zentimeter" },
    size: { width: 0.4, depth: 0.4, height: 0.03 },
    resize: { width: [0.2, 0.6], depth: [0.2, 0.6] },
    placement: { rule: "ceiling" },
    build: rainShower,
    symbol: svg("Rain shower", `${rect(4, 4, 92, 92)}\n${[20, 40, 60, 80].flatMap((x) => [20, 40, 60, 80].map((y) => circle(x, y, 3, ' fill="currentColor"'))).join("\n")}`),
  },
  {
    key: "head_shower",
    category: "bath",
    names: { en: "Head shower on the wall", de: "Kopfbrause an der Wand" },
    spoken: { en: "Round head shower on a wall arm, 2 metres above the floor", de: "Runde Kopfbrause am Wandarm, 2 Meter über dem Boden" },
    size: { width: 0.25, depth: 0.4, height: 0.12, elevation: 1.95 },
    resize: { width: [0.15, 0.4], depth: [0.25, 0.5] },
    placement: atWall(),
    build: headShower,
    symbol: svg("Head shower", `<line x1="50" y1="0" x2="50" y2="40"/>\n${circle(50, 66, 30)}`),
  },
  {
    key: "hand_shower",
    category: "bath",
    names: { en: "Hand shower on a slide bar", de: "Handbrause an der Wandstange" },
    spoken: { en: "Hand shower on a slide bar, 90 centimetres long", de: "Handbrause an einer Wandstange, 90 Zentimeter lang" },
    size: { width: 0.12, depth: 0.14, height: 0.9, elevation: 1.0 },
    resize: { height: [0.6, 1.2] },
    placement: atWall(),
    build: handShower,
    symbol: svg("Hand shower", `<line x1="10" y1="2" x2="90" y2="2" stroke-width="6"/>\n${circle(50, 40, 22)}\n<line x1="50" y1="2" x2="50" y2="18"/>`),
  },
  {
    key: "body_jet",
    category: "bath",
    names: { en: "Body jet", de: "Seitendüse" },
    spoken: { en: "Round body jet in the shower wall, 1 metre above the floor", de: "Runde Seitendüse in der Duschwand, 1 Meter über dem Boden" },
    size: { width: 0.07, depth: 0.03, height: 0.07, elevation: 1.0 },
    placement: atWall(),
    build: bodyJet,
    symbol: svg("Body jet", `<line x1="0" y1="2" x2="100" y2="2"/>\n<path d="M50 2 L20 60 M50 2 L50 70 M50 2 L80 60"/>`),
  },
  {
    key: "wall_fan",
    category: "ventilation",
    names: { en: "Wall fan", de: "Wandlüfter" },
    spoken: { en: "Extract fan in the wall of the bathroom, 2 metres above the floor", de: "Abluftlüfter in der Badwand, 2 Meter über dem Boden" },
    size: { width: 0.2, depth: 0.08, height: 0.2, elevation: 2.0 },
    resize: { width: [0.12, 0.35], height: [0.12, 0.35] },
    placement: atWall(),
    optional: [{ node: "heat_recovery", names: { en: "With heat recovery (decentral unit)", de: "Mit Wärmerückgewinnung (dezentraler Lüfter)" }, on: false }],
    signals: [{ node: "running", signal: "running", names: { en: "Fan running", de: "Lüfter läuft" } }],
    build: wallFan,
    symbol: svg("Wall fan", `<line x1="0" y1="2" x2="100" y2="2"/>\n${circle(50, 46, 34)}\n<path d="M50 46 Q40 22 56 18 M50 46 Q74 40 76 56 M50 46 Q36 66 24 54"/>`),
  },
  {
    key: "air_valve",
    category: "ventilation",
    names: { en: "Air valve", de: "Luftventil" },
    spoken: { en: "Round air valve in the ceiling, for supply or extract air", de: "Rundes Luftventil in der Decke, für Zuluft oder Abluft" },
    size: { width: 0.16, depth: 0.16, height: 0.05 },
    resize: { width: [0.1, 0.3], depth: [0.1, 0.3] },
    placement: { rule: "ceiling" },
    build: airValve,
    symbol: svg("Air valve", `${circle(50, 50, 44)}\n${circle(50, 50, 22)}`),
  },
  {
    key: "ventilation_unit",
    category: "ventilation",
    names: { en: "Ventilation unit", de: "Lüftungsgerät" },
    spoken: { en: "Central ventilation unit with heat recovery and four duct connections", de: "Zentrales Lüftungsgerät mit Wärmerückgewinnung und vier Kanalanschlüssen" },
    size: { width: 0.75, depth: 0.6, height: 0.85 },
    resize: { width: [0.5, 1.2], depth: [0.3, 0.8], height: [0.5, 1.2] },
    placement: atWall(0.05),
    clearance: [{ side: "front", depth: 0.7 }],
    signals: [{ node: "running", signal: "running", names: { en: "Running", de: "Läuft" } }],
    build: ventilationUnit,
    symbol: svg("Ventilation unit", `${rect(2, 2, 96, 96)}\n<path d="M2 2 L98 98 M98 2 L2 98"/>\n${circle(20, 20, 8)}\n${circle(80, 20, 8)}`),
  },
  {
    key: "outside_air_grille",
    category: "ventilation",
    names: { en: "Outside air grille", de: "Außenluftgitter" },
    spoken: { en: "Weather grille on the outside wall, where outside air comes in or exhaust air goes out", de: "Wetterschutzgitter an der Außenwand, für Außenluft herein oder Fortluft hinaus" },
    size: { width: 0.25, depth: 0.05, height: 0.25, elevation: 2.2 },
    resize: { width: [0.12, 0.6], height: [0.12, 0.6] },
    placement: atWall(),
    build: outsideAirGrille,
    symbol: svg("Outside air grille", `<line x1="0" y1="2" x2="100" y2="2"/>\n${rect(14, 10, 72, 50)}\n<path d="M14 22 H86 M14 34 H86 M14 46 H86"/>`),
  },
];
