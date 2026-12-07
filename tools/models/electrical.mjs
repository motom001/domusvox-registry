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
    for (const dx of [-1, 1]) m.cylinder("dark", { x: x + dx * 0.0095, y: h / 2, z: z + 0.002, r: 0.0025, h: 0.001, axis: "z", segments: 6 });
  }
  return m;
}

function dataSocket({ w, h, d }) {
  const m = new Model();
  const z = plate(m, { w, h, d });
  for (const x of [-0.013, 0.013]) m.box("dark", { x, y: h / 2 - 0.006, z: z + 0.0005, w: 0.014, h: 0.012, d: 0.001 });
  return m;
}

/** A phone socket (TAE or Western) with its slots, after the plug type. */
function phoneSocket(kind) {
  return ({ w, h, d }) => {
    const m = new Model();
    const z = plate(m, { w, h, d });
    const tae = (x) => m.box("dark", { x, y: h / 2 - 0.009, z: z + 0.0005, w: 0.011, h: 0.022, d: 0.001 }); // a TAE slot
    if (kind === "tae_f") tae(0);
    else if (kind === "tae_nfn") for (const x of [-0.018, 0, 0.018]) tae(x);
    else if (kind === "tae_nff") for (const x of [-0.009, 0.009]) tae(x);
    else m.box("dark", { y: h / 2 - 0.005, z: z + 0.0005, w: 0.011, h: 0.01, d: 0.001 }); // Western (RJ11)
    return m;
  };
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
  const r = Math.min(w, d) / 2;
  m.cylinder("white", { y: h - 0.02, r: 0.05, h: 0.02, segments: 16 }); // canopy
  m.cylinder("dark", { y: shade, r: 0.004, h: h - shade - 0.02, segments: 6 }); // cord
  // a bell-shaped shade, open at the bottom, with its inside seen from below
  const outer = [[r, 0], [r * 0.93, shade * 0.12], [r * 0.7, shade * 0.4], [r * 0.38, shade * 0.75], [r * 0.16, shade * 0.95], [0.012, shade], [0, shade]];
  m.lathe("white", { profile: outer, segments: 40 });
  m.lathe("lamp", { profile: outer.map(([rr, y]) => [rr * 0.96, y * 0.97]).reverse(), segments: 40 });
  m.lathe("lamp", { y: shade * 0.35, profile: [[0, 0], [0.03, 0.01], [0.035, 0.035], [0.025, 0.06], [0, 0.065]], segments: 16 }); // bulb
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

/** A thin rod from point `a` to point `b`, as a box standing on `a`. */
function rod(m, mat, a, b, t = 0.01) {
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(dx, dy, dz);
  const flat = Math.hypot(dx, dz);
  m.box(mat, { x: a[0], y: a[1], z: a[2], w: t, h: len, d: t, rz: Math.atan2(flat, dy), ry: flat ? Math.atan2(dz, -dx) : 0 });
}

/** A glass drop: two pyramids base to base, hanging with its tip down from `y`. */
function drop(m, x, y, z, size) {
  m.pyramid("glass", { x, y: y - size * 0.6, z, w: size * 0.6, h: size * 0.6, d: size * 0.6 });
  m.pyramid("glass", { x, y: y - size * 0.6, z, w: size * 0.6, h: size * 1.2, d: size * 0.6, rx: Math.PI });
}

function chandelier(arms) {
  return ({ w, h }) => {
    const m = new Model();
    const r = w / 2 - 0.03;
    const armY = 0.2;
    m.cylinder("brass", { y: h - 0.02, r: 0.06, h: 0.02, segments: 16 }); // canopy
    m.cylinder("brass", { y: armY + 0.12, r: 0.006, h: h - armY - 0.14, segments: 6 }); // rod
    // the turned centre column: a stack of rings, widest at the arms
    const column = [[-0.1, 0.012, 0.03], [-0.07, 0.03, 0.03], [-0.04, 0.045, 0.04], [0, 0.035, 0.03], [0.03, 0.02, 0.05], [0.08, 0.03, 0.02], [0.1, 0.012, 0.02]];
    for (const [dy, rr, hh] of column) m.cylinder("brass", { y: armY + dy, r: rr, h: hh, segments: 16 });
    m.pyramid("brass", { y: armY - 0.1, w: 0.02, h: 0.04, d: 0.02, rx: Math.PI }); // finial
    // each arm swings out and down from the column, then curls up to its candle
    const steps = 10;
    const at = (s) => [0.04 + (r - 0.04) * s, armY + 0.01 - 0.09 * Math.sin(Math.PI * s) + 0.07 * s ** 3];
    for (let i = 0; i < arms; i++) {
      const t = (i / arms) * Math.PI * 2;
      const [cx, cz] = [Math.cos(t), -Math.sin(t)];
      const point = (s) => { const [rho, y] = at(s); return [cx * rho, y, cz * rho]; };
      for (let k = 0; k < steps; k++) rod(m, "brass", point(k / steps), point((k + 1) / steps), 0.012);
      const [x, y, z] = point(1);
      m.cylinder("brass", { x, y, z, r: 0.028, h: 0.012, segments: 12 }); // drip pan
      m.cylinder("white", { x, y: y + 0.012, z, r: 0.011, h: 0.08, segments: 10 }); // candle
      m.pyramid("lamp", { x, y: y + 0.092, z, w: 0.012, h: 0.035, d: 0.012 }); // flame bulb
      // glass drops: one from the drip pan, one from the low point of the arm
      drop(m, x, y, z, 0.03);
      const [lx, ly, lz] = point(0.5);
      drop(m, lx, ly, lz, 0.04);
    }
    // a ring of drops below the column
    for (let i = 0; i < arms; i++) {
      const t = ((i + 0.5) / arms) * Math.PI * 2;
      drop(m, Math.cos(t) * 0.04, armY - 0.07, -Math.sin(t) * 0.04, 0.035);
    }
    return m;
  };
}

function wallUplight({ w, h, d }) {
  const m = new Model();
  const back = -d / 2;
  // a half bowl against the wall that throws its light up the wall
  const r = Math.min(w / 2, d);
  const sx = w / 2 / r; // stretched along the wall for wide lights
  const bowl = [[0.002, 0], [r * 0.45, h * 0.12], [r * 0.8, h * 0.45], [r * 0.95, h * 0.8], [r, h]];
  m.box("white", { y: h * 0.25, z: back + 0.005, w: 0.08, h: h * 0.5, d: 0.01 }); // wall plate
  for (const [mat, k] of [["white", 1], ["lamp", 0.94]]) {
    const prof = bowl.map(([rr, y]) => [rr * k, y + (k < 1 ? h * 0.05 : 0)]);
    m.lathe(mat, { z: back, profile: k < 1 ? prof.reverse() : prof, segments: 32, from: Math.PI, to: Math.PI * 2, scaleX: sx });
  }
  m.lathe("lamp", { y: h * 0.9, z: back, profile: [[0, 0], [r * 0.9, 0]].reverse(), segments: 32, from: Math.PI, to: Math.PI * 2, scaleX: sx }); // light in the opening
  return m;
}

function stainedGlassWallLight({ w, h, d }) {
  const m = new Model();
  const r = Math.min(w, d * 1.6) / 2;
  const cz = d / 2 - r;
  const top = h * 0.95;
  m.box("brass", { y: h * 0.55, z: -d / 2 + 0.008, w: 0.07, h: 0.12, d: 0.016 }); // wall plate
  m.box("brass", { y: top - 0.012, z: (-d / 2 + cz) / 2, w: 0.012, h: 0.012, d: cz + d / 2 }); // arm
  m.cylinder("brass", { y: top - 0.03, z: cz, r: 0.012, h: 0.03, segments: 10 }); // finial
  // a dome of glass panels in two colours, a red band at the rim, brass lead lines between the panels
  const dome = [[r, 0], [r * 0.97, 0.03], [r * 0.86, 0.075], [r * 0.66, 0.115], [r * 0.4, 0.14], [0.012, 0.15]];
  const base = top - 0.03 - 0.15;
  const panels = 10;
  for (let i = 0; i < panels; i++) {
    const [a, b] = [(i / panels) * Math.PI * 2, ((i + 1) / panels) * Math.PI * 2];
    m.lathe(i % 2 ? "green" : "amber", { y: base, z: cz, profile: dome.slice(1), from: a, to: b, segments: 40 });
    m.lathe("red", { y: base, z: cz, profile: dome.slice(0, 2), from: a, to: b, segments: 40 });
  }
  for (let i = 0; i < panels; i++) {
    const t = (i / panels) * Math.PI * 2;
    for (let k = 0; k < dome.length - 1; k++) {
      const [[r0, y0], [r1, y1]] = [dome[k], dome[k + 1]];
      const a = [Math.cos(t) * r0 * 1.01, base + y0, cz - Math.sin(t) * r0 * 1.01];
      const b = [Math.cos(t) * r1 * 1.01, base + y1, cz - Math.sin(t) * r1 * 1.01];
      rod(m, "brass", a, b, 0.004);
    }
  }
  m.lathe("lamp", { y: base, z: cz, profile: dome.map(([rr, y]) => [rr * 0.96, y * 0.95]).reverse(), segments: 40 }); // the glow inside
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
  const r = w / 2;
  m.lathe("white", { profile: [[0, 0], [r * 0.6, 0.004], [r * 0.92, h * 0.35], [r, h * 0.7], [r, h], [0, h]], segments: 40 });
  // the slots around the smoke chamber and the test button with its light
  for (let i = 0; i < 16; i++) {
    const t = (i / 16) * Math.PI * 2;
    m.box("grey", { x: Math.cos(t) * r * 0.88, y: h * 0.45, z: -Math.sin(t) * r * 0.88, w: 0.002, h: h * 0.25, d: 0.012, ry: t });
  }
  m.cylinder("front", { y: -0.001, r: r * 0.3, h: 0.003, segments: 20 });
  m.cylinder("fire", { x: r * 0.5, y: 0.001, r: 0.003, h: 0.002, segments: 8 });
  return m;
}

function ceilingLight({ w, h }) {
  const m = new Model();
  const r = w / 2;
  m.cylinder("white", { y: h - 0.015, r: r * 0.92, h: 0.015, segments: 40 }); // base on the ceiling
  // a flat opal dome
  m.lathe("lamp", { profile: [[0, 0], [r * 0.5, h * 0.06], [r * 0.85, h * 0.25], [r, h * 0.6], [r * 0.97, h - 0.015], [0, h - 0.015]], segments: 48 });
  return m;
}

function ceilingFan({ w, h }) {
  const m = new Model();
  const motor = Math.min(0.09, h * 0.35);
  m.cylinder("white", { y: h - 0.02, r: 0.06, h: 0.02, segments: 16 }); // canopy
  m.cylinder("white", { y: motor + 0.03, r: 0.008, h: h - motor - 0.05, segments: 8 }); // down rod
  // the blades turn with the motor housing: one part, so it can spin later
  m.part("rotor", [0, motor, 0], () => {
    m.cylinder("white", { y: motor * 0.35, r: 0.09, h: motor * 0.65, segments: 20 }); // motor housing
    const blades = 5;
    for (let i = 0; i < blades; i++) {
      const t = (i / blades) * Math.PI * 2;
      const len = w / 2 - 0.08;
      const mid = 0.08 + len / 2;
      m.box("woodDark", { x: Math.cos(t) * mid, y: motor * 0.5, z: -Math.sin(t) * mid, w: len, h: 0.008, d: 0.12, ry: t, rx: 0.12 });
      m.box("metal", { x: Math.cos(t) * 0.1, y: motor * 0.45, z: -Math.sin(t) * 0.1, w: 0.08, h: 0.01, d: 0.03, ry: t }); // blade iron
    }
  });
  // a light kit below, which not every fan has
  m.part("light", [0, motor * 0.35, 0], () => {
    m.cylinder("white", { y: motor * 0.15, r: 0.07, h: motor * 0.2, segments: 20 });
    m.cylinder("lamp", { y: 0, r: 0.065, h: motor * 0.15, segments: 20 });
  });
  return m;
}

function junctionBox({ w, h, d }) {
  const m = new Model();
  m.box("grey", { y: 0, w, h, d });
  m.box("grey", { y: h - 0.004, w: w + 0.004, h: 0.004, d: d + 0.004 }); // lid edge
  for (const [x, y] of [[-w / 2, h / 2], [w / 2, h / 2], [0, 0]]) {
    // cable glands on the sides and the bottom
    if (y === 0) m.cylinder("dark", { y: -0.012, r: 0.008, h: 0.012, segments: 10 });
    else m.cylinder("dark", { x: x < 0 ? x - 0.012 : x, y, r: 0.008, h: 0.012, axis: "x", segments: 10 });
  }
  return m;
}

function presenceSensor({ w, h }) {
  const m = new Model();
  const r = w / 2;
  // a flat round body on the ceiling with a domed lens below
  m.lathe("white", { y: h * 0.4, profile: [[0, 0], [r * 0.7, 0], [r * 0.95, h * 0.15], [r, h * 0.45], [r, h * 0.6], [0, h * 0.6]], segments: 40 });
  m.lathe("glass", { profile: [[0, 0], [r * 0.25, h * 0.04], [r * 0.42, h * 0.18], [r * 0.5, h * 0.4], [r * 0.5, h * 0.42], [0, h * 0.42]], segments: 32 }); // reaches into the body
  m.lathe("white", { y: h * 0.06, profile: [[0, 0], [r * 0.22, h * 0.02], [r * 0.3, h * 0.12], [r * 0.32, h * 0.34], [0, h * 0.34]], segments: 24 }); // sensor inside the lens
  m.cylinder("fire", { x: r * 0.62, y: h * 0.4 - 0.001, r: 0.0025, h: 0.002, segments: 8 }); // status light
  return m;
}

function motionSensor({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, z: -d / 4, w, h, d: d / 2 });
  m.box("white", { y: h * 0.15, z: d / 4, w: w * 0.85, h: h * 0.7, d: d / 2, rx: 0.25 });
  m.box("glass", { y: h * 0.3, z: d / 2, w: w * 0.6, h: h * 0.4, d: 0.004 }); // lens
  return m;
}

function leakSensor({ w, h }) {
  const m = new Model();
  const r = w / 2;
  // a round puck on three metal feet that sense the water
  m.lathe("white", { y: 0.003, profile: [[0, 0], [r * 0.85, 0], [r, (h - 0.003) * 0.35], [r * 0.95, (h - 0.003) * 0.85], [r * 0.75, h - 0.003], [0, h - 0.003]], segments: 40 });
  for (const t of [0, 2.1, 4.2]) m.cylinder("metal", { x: Math.cos(t) * r * 0.7, z: Math.sin(t) * r * 0.7, y: 0, r: 0.004, h: 0.004, segments: 8 }); // probes
  m.cylinder("grey", { y: h, r: r * 0.35, h: 0.001, segments: 20 }); // button
  m.cylinder("lamp", { y: h + 0.001, r: 0.004, h: 0.001, segments: 8 });
  return m;
}

function wallTablet({ w, h, d }) {
  const m = new Model();
  // a slim wall holder with the tablet in landscape; the dashboard shows when the screen is on
  m.box("white", { y: 0, z: -d / 2 + 0.006, w, h, d: 0.012 }); // holder on the wall
  m.box("dark", { y: 0.01, z: -d / 2 + 0.012 + 0.004, w: w - 0.02, h: h - 0.02, d: 0.008 }); // tablet
  const zs = -d / 2 + 0.02; // front of the tablet
  const [sw, sh] = [w - 0.05, h - 0.05];
  m.box("cell", { y: 0.025, z: zs + 0.0005, w: sw, h: sh, d: 0.001 }); // screen, off
  m.cylinder("grey", { y: h - 0.018, z: zs, r: 0.002, h: 0.001, axis: "z", segments: 8 }); // camera
  m.part("light", [0, h / 2, zs], () => {
    // dashboard tiles: a floor plan on the left, room tiles on the right
    m.box("glass", { x: -sw / 4, y: 0.035, z: zs + 0.0015, w: sw / 2 - 0.015, h: sh - 0.02, d: 0.001 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const tw = sw / 4 - 0.012;
      const th = (sh - 0.02) / 3 - 0.008;
      m.box((r + c) % 2 ? "lamp" : "white", { x: sw / 8 + c * (sw / 4), y: 0.035 + r * (th + 0.008), z: zs + 0.0015, w: tw, h: th, d: 0.001 });
    }
  });
  return m;
}

function climateSensor({ w, h, d }) {
  const m = new Model();
  m.box("white", { y: 0, w, h, d });
  m.box("dark", { y: h * 0.25, z: d / 2, w: w * 0.75, h: h * 0.5, d: 0.003 }); // display
  return m;
}

function glowingFigure({ w, h, d }) {
  const m = new Model();
  const r = Math.min(w, d) / 2;
  m.cylinder("dark", { y: 0, r: r * 0.9, h: h * 0.08, segments: 24 }); // base with the light
  // an owl from glass: round belly, slim neck, round head
  const body = [[r * 0.7, 0], [r * 0.95, 0.15], [r, 0.3], [r * 0.9, 0.48], [r * 0.7, 0.6], [r * 0.78, 0.7], [r * 0.82, 0.8], [r * 0.7, 0.9], [r * 0.4, 0.97], [0, 1]];
  m.lathe("glass", { y: h * 0.08, profile: body.map(([rr, k]) => [rr, k * h * 0.86]), segments: 28 });
  for (const s of [-1, 1]) {
    m.pyramid("glass", { x: s * r * 0.45, y: h * 0.86, w: r * 0.35, h: h * 0.12, d: r * 0.35, rz: -s * 0.35 }); // ear tufts
    m.cylinder("lamp", { x: s * r * 0.3, y: h * 0.72, z: r * 0.6, r: r * 0.18, h: r * 0.12, axis: "z", segments: 14 }); // eyes
  }
  m.lathe("lamp", { y: h * 0.1, profile: [[0, 0], [r * 0.4, h * 0.05], [r * 0.45, h * 0.3], [r * 0.3, h * 0.45], [0, h * 0.5]], segments: 16 }); // the glow inside
  return m;
}

function bellPush({ w, h, d }) {
  const m = new Model();
  m.box("metal", { y: 0, w, h, d });
  m.cylinder("grey", { y: h * 0.3, z: d / 2, r: Math.min(w, h) * 0.2, h: 0.004, axis: "z", segments: 16 }); // button
  m.box("lamp", { y: h * 0.7, z: d / 2, w: w * 0.6, h: h * 0.1, d: 0.002 }); // name plate light
  // lights up around the button while someone rings
  m.part("bell_ring", [0, h * 0.3, d / 2], () => m.cylinder("lamp", { y: h * 0.3, z: d / 2 + 0.001, r: Math.min(w, h) * 0.28, h: 0.002, axis: "z", segments: 20 }));
  return m;
}

/** A damp-proof batten light: grey tray, clear ribbed cover, the tube lit while on. Back is on the wall or ceiling (-Z). */
function battenLight({ w, h, d }) {
  const m = new Model();
  m.box("grey", { y: 0, z: -d / 2 + d * 0.3, w: w - 0.04, h, d: d * 0.6 }); // tray
  for (const s of [-1, 1]) m.box("grey", { x: s * (w / 2 - 0.02), y: h * 0.1, z: -d / 2 + d * 0.45, w: 0.04, h: h * 0.8, d: d * 0.9 }); // end caps
  m.box("glass", { y: h * 0.12, z: -d / 2 + d * 0.6 + 0.0005, w: w - 0.081, h: h * 0.76, d: d * 0.4 - 0.001 }); // clear cover
  m.cylinder("white", { x: -w / 2 + 0.041, y: h / 2, z: -d / 2 + d * 0.65, r: Math.min(h, d) * 0.18, h: w - 0.082, axis: "x", segments: 12 }); // the tube
  m.part("light", [0, h / 2, 0], () => m.cylinder("lamp", { x: -w / 2 + 0.042, y: h / 2, z: -d / 2 + d * 0.65, r: Math.min(h, d) * 0.2, h: w - 0.084, axis: "x", segments: 12 }));
  return m;
}

export const manifest = {
  schema: 1,
  id: "electrical",
  publisher: "domusvox",
  kind: "elements",
  version: "2.6.0",
  name: { en: "Electrical installation", de: "Elektroinstallation" },
  description: {
    en: "Sockets, switches, network, phone and junction boxes; ceiling light and fan, chandelier, pendants, spots, wall lights, LED strips, a batten light, a glowing glass figure; smoke and CO alarms, doorbell push, presence, motion, water leak and climate sensors; a wall tablet. Each at its usual height.",
    de: "Steckdosen, Schalter, Netzwerk-, Telefon- und Abzweigdosen; Deckenventilator mit Leuchte, Kronleuchter, Pendel, Strahler, Wandleuchten, LED-Leisten, Wannenleuchte, Glasfigur; Rauch- und CO-Melder, Klingeltaster, Präsenz-, Bewegungs-, Wasser- und Klimasensoren; Wand-Tablet. Jeweils in üblicher Höhe.",
  },
  licence: "CC0-1.0",
  authors: [{ name: "DomusVox contributors", url: "https://github.com/motom001/domusvox" }],
  source: "https://github.com/motom001/domusvox-registry/tree/main/tools/models",
  domusvox: ">=0.3.0",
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
    key: "phone_socket",
    category: "electrical",
    names: { en: "Phone socket", de: "Telefondose" },
    spoken: { en: "Phone socket for the phone line, 30 centimetres above the floor", de: "Telefondose für den Telefonanschluss, 30 Zentimeter über dem Boden" },
    size: { width: 0.08, depth: 0.02, height: 0.08, elevation: 0.3 },
    placement: wall(),
    variants: [
      { key: "tae_nfn", names: { en: "TAE NFN (phone and two extras)", de: "TAE NFN (Telefon und zwei Zusatzgeräte)" }, build: phoneSocket("tae_nfn") },
      { key: "tae_f", names: { en: "TAE F (phone)", de: "TAE F (Telefon)" }, build: phoneSocket("tae_f") },
      { key: "tae_nff", names: { en: "TAE NF (extra and phone)", de: "TAE NF (Zusatzgerät und Telefon)" }, build: phoneSocket("tae_nff") },
      { key: "rj11", names: { en: "Western (RJ11)", de: "Western (RJ11)" }, build: phoneSocket("rj11") },
    ],
    symbol: svg("Phone socket", `<line x1="50" y1="0" x2="50" y2="30"/>\n<rect x="18" y="30" width="64" height="44"/>\n<path d="M34 60 Q50 40 66 60"/>`),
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
    key: "chandelier",
    category: "lighting",
    names: { en: "Chandelier", de: "Kronleuchter" },
    spoken: { en: "Chandelier with six arms, hangs 70 centimetres", de: "Kronleuchter mit sechs Armen, hängt 70 Zentimeter" },
    size: { width: 0.7, depth: 0.7, height: 0.7 },
    resize: { width: [0.4, 1.6], depth: [0.4, 1.6], height: [0.4, 1.6] },
    placement: { rule: "ceiling" },
    modelFit: "uniform",
    build: chandelier(6),
    symbol: svg(
      "Chandelier",
      `<circle cx="50" cy="50" r="44"/>\n<path d="M19 19 L81 81 M81 19 L19 81"/>\n${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${(50 + 44 * Math.cos((i / 6) * 2 * Math.PI - Math.PI / 2)).toFixed(1)}" cy="${(50 + 44 * Math.sin((i / 6) * 2 * Math.PI - Math.PI / 2)).toFixed(1)}" r="5" fill="currentColor"/>`).join("\n")}`,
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
    key: "batten_light",
    category: "lighting",
    names: { en: "Damp-proof batten light", de: "Feuchtraum-Wannenleuchte" },
    spoken: { en: "Damp-proof light with a long tube, 1.2 metres, for workshop, garage or cellar, on the wall or the ceiling", de: "Feuchtraum-Leuchte mit langer Röhre, 1,2 Meter, für Werkstatt, Garage oder Keller, an Wand oder Decke" },
    size: { width: 1.2, depth: 0.09, height: 0.08, elevation: 2.2 },
    resize: { width: [0.6, 1.6] },
    placement: wall(),
    optional: [{ node: "light", names: { en: "Light on", de: "Licht an" }, on: false }],
    build: battenLight,
    symbol: svg("Batten light", `<line x1="0" y1="2" x2="100" y2="2"/>\n<rect x="2" y="10" width="96" height="16"/>\n<path d="M8 18 H92" stroke-width="5"/>`),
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
  {
    key: "ceiling_light",
    category: "lighting",
    names: { en: "Ceiling light", de: "Deckenleuchte" },
    spoken: { en: "Flat round ceiling light, 40 centimetres across", de: "Flache runde Deckenleuchte, 40 Zentimeter Durchmesser" },
    size: { width: 0.4, depth: 0.4, height: 0.1 },
    resize: { width: [0.2, 0.9], depth: [0.2, 0.9], height: [0.05, 0.25] },
    placement: { rule: "ceiling" },
    modelFit: "uniform",
    build: ceilingLight,
    symbol: svg("Ceiling light", `<circle cx="50" cy="50" r="44"/>\n<path d="M19 19 L81 81 M81 19 L19 81"/>`),
  },
  {
    key: "ceiling_fan",
    category: "appliance",
    names: { en: "Ceiling fan", de: "Deckenventilator" },
    spoken: { en: "Ceiling fan with five blades, 1.2 metres across", de: "Deckenventilator mit fünf Flügeln, 1,2 Meter Durchmesser" },
    size: { width: 1.2, depth: 1.2, height: 0.35 },
    resize: { width: [0.8, 1.6], depth: [0.8, 1.6], height: [0.25, 0.9] },
    placement: { rule: "ceiling" },
    optional: [{ node: "light", names: { en: "Light", de: "Leuchte" }, on: true }],
    build: ceilingFan,
    symbol: svg("Ceiling fan", `<circle cx="50" cy="50" r="10"/>\n<path d="M50 40 V4 M60 50 H96 M50 60 V96 M40 50 H4" stroke-width="10"/>`),
  },
  {
    key: "junction_box",
    category: "electrical",
    names: { en: "Junction box", de: "Abzweigdose" },
    spoken: { en: "Surface-mounted junction box", de: "Aufputz-Abzweigdose" },
    size: { width: 0.1, depth: 0.05, height: 0.1, elevation: 2.0 },
    placement: wall(),
    build: junctionBox,
    symbol: svg("Junction box", `<line x1="0" y1="2" x2="100" y2="2"/>\n<rect x="20" y="10" width="60" height="60"/>\n<path d="M20 40 H0 M80 40 H100 M50 70 V100"/>`),
  },
  {
    key: "presence_sensor",
    category: "electrical",
    names: { en: "Presence sensor", de: "Präsenzmelder" },
    spoken: { en: "Presence sensor on the ceiling, notices people sitting still", de: "Präsenzmelder an der Decke, erkennt auch ruhig sitzende Menschen" },
    size: { width: 0.1, depth: 0.1, height: 0.05 },
    placement: { rule: "ceiling" },
    build: presenceSensor,
    symbol: svg("Presence sensor", `<circle cx="50" cy="50" r="44"/>\n<path d="M26 64 A28 28 0 0 1 74 64 M36 64 A16 16 0 0 1 64 64"/>\n<circle cx="50" cy="64" r="4" fill="currentColor"/>`),
  },
  {
    key: "motion_sensor",
    category: "electrical",
    names: { en: "Motion sensor", de: "Bewegungsmelder" },
    spoken: { en: "Motion sensor on the wall, 2.2 metres above the floor", de: "Bewegungsmelder an der Wand, 2,2 Meter über dem Boden" },
    size: { width: 0.06, depth: 0.05, height: 0.08, elevation: 2.2 },
    placement: wall(),
    build: motionSensor,
    symbol: svg("Motion sensor", `<line x1="0" y1="2" x2="100" y2="2"/>\n<path d="M50 2 L10 90 M50 2 L90 90" stroke-dasharray="6 5"/>\n<rect x="36" y="2" width="28" height="18"/>`),
  },
  {
    key: "water_leak_sensor",
    category: "electrical",
    names: { en: "Water leak sensor", de: "Wassermelder" },
    spoken: { en: "Water leak sensor on the floor", de: "Wassermelder auf dem Boden" },
    size: { width: 0.06, depth: 0.06, height: 0.025 },
    placement: { rule: "free" },
    build: leakSensor,
    symbol: svg("Water leak sensor", `<circle cx="50" cy="50" r="44"/>\n<path d="M50 22 Q30 50 36 62 A16 16 0 0 0 64 62 Q70 50 50 22 Z"/>`),
  },
  {
    key: "wall_tablet",
    category: "electrical",
    names: { en: "Wall tablet", de: "Wand-Tablet" },
    spoken: { en: "Tablet in a wall holder as the home's control panel, landscape, 1.4 metres above the floor", de: "Tablet in einer Wandhalterung als Zentrale des Hauses, quer, 1,4 Meter über dem Boden" },
    size: { width: 0.28, depth: 0.025, height: 0.19, elevation: 1.4 },
    resize: { width: [0.2, 0.4], height: [0.14, 0.3] },
    placement: wall(),
    build: wallTablet,
    symbol: svg("Wall tablet", `<line x1="0" y1="2" x2="100" y2="2"/>\n<rect x="5" y="2" width="90" height="16"/>\n<rect x="15" y="18" width="70" height="4"/>`),
  },
  {
    key: "climate_sensor",
    category: "electrical",
    names: { en: "Climate sensor", de: "Klimasensor" },
    spoken: { en: "Sensor for temperature, humidity, CO2 or brightness, 1.5 metres above the floor", de: "Sensor für Temperatur, Luftfeuchte, CO2 oder Helligkeit, 1,5 Meter über dem Boden" },
    size: { width: 0.06, depth: 0.02, height: 0.06, elevation: 1.5 },
    placement: wall(),
    build: climateSensor,
    symbol: svg("Climate sensor", `<line x1="0" y1="2" x2="100" y2="2"/>\n<rect x="20" y="2" width="60" height="50"/>\n<path d="M38 40 V18 M38 40 A6 6 0 1 0 38.1 40 M54 18 Q48 30 54 36 Q60 30 54 18"/>`),
  },
  {
    key: "glowing_figure",
    category: "lighting",
    names: { en: "Glowing glass figure", de: "Leuchtende Glasfigur" },
    spoken: { en: "Glass figure with a light inside, for the window sill, 25 centimetres high", de: "Glasfigur mit Licht im Inneren für die Fensterbank, 25 Zentimeter hoch" },
    size: { width: 0.12, depth: 0.1, height: 0.25, elevation: 0.9 },
    resize: { width: [0.06, 0.4], depth: [0.06, 0.4], height: [0.1, 0.8] },
    placement: { rule: "free" },
    modelFit: "uniform",
    build: glowingFigure,
    symbol: svg("Glowing glass figure", `<circle cx="50" cy="50" r="40"/>\n<path d="M50 2 V14 M50 86 V98 M2 50 H14 M86 50 H98"/>\n<circle cx="50" cy="50" r="12" fill="currentColor"/>`),
  },
  {
    key: "bell_push",
    category: "electrical",
    names: { en: "Doorbell push", de: "Klingeltaster" },
    spoken: { en: "Doorbell push beside the front door, 1.3 metres above the ground", de: "Klingeltaster neben der Haustür, 1,3 Meter über dem Boden" },
    size: { width: 0.08, depth: 0.025, height: 0.12, elevation: 1.3 },
    placement: wall(),
    signals: [{ node: "bell_ring", signal: "ringing", names: { en: "Someone rang", de: "Es hat geklingelt" } }],
    build: bellPush,
    symbol: svg("Doorbell push", `<line x1="0" y1="2" x2="100" y2="2"/>\n<rect x="25" y="2" width="50" height="40"/>\n<circle cx="50" cy="22" r="10" fill="currentColor"/>`),
  },
  {
    key: "co_alarm",
    category: "electrical",
    names: { en: "Carbon monoxide alarm", de: "CO-Melder" },
    spoken: { en: "Carbon monoxide alarm on the ceiling, near a stove or boiler", de: "Kohlenmonoxid-Melder an der Decke, nahe Ofen oder Therme" },
    size: { width: 0.11, depth: 0.11, height: 0.05 },
    placement: { rule: "ceiling" },
    build: smokeAlarm,
    symbol: svg("Carbon monoxide alarm", `<circle cx="50" cy="50" r="44"/>\n<path d="M44 38 A14 14 0 1 0 44 62"/>\n<circle cx="62" cy="50" r="10"/>`),
  },
];
