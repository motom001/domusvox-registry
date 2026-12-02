// The 3D viewer of the model gallery: turn a model with the mouse or a finger,
// open and close its moving parts, switch its optional parts and variants.
// Loaded by gallery/index.html; the models are listed in <script id="models">.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const models = JSON.parse(document.getElementById("models").textContent);
const dialog = document.getElementById("viewer");
const canvas = dialog.querySelector("canvas");
const title = dialog.querySelector("h2");
const info = dialog.querySelector(".info");
const controlsBox = dialog.querySelector(".controls");
const status = dialog.querySelector(".status");
const lang = document.documentElement.lang.startsWith("de") ? "de" : "en";
const name = (names) => names?.[lang] ?? names?.en ?? "";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color("#f3f1ec");
scene.add(new THREE.HemisphereLight("#ffffff", "#8a8578", 2.2));
const sun = new THREE.DirectionalLight("#ffffff", 1.6);
sun.position.set(3, 5, 4);
scene.add(sun);
const ground = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: "#e4e1d8" }));
ground.rotation.x = -Math.PI / 2;
scene.add(ground);
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 200);
const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = true;
const loader = new GLTFLoader();

let current = null; // { root, parts: [{ node, motion, axis, open, rest, t, target }] }
let request = 0;

function resize() {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
}

/** Puts a moving part at `t` (0 closed, 1 open). */
function pose(part) {
  const { node, motion, axis, open, rest, t } = part;
  node.position.copy(rest.position);
  node.quaternion.copy(rest.quaternion);
  if (motion === "swing" || motion === "tilt") {
    const dir = new THREE.Vector3(axis === "x" ? 1 : 0, axis === "y" ? 1 : 0, axis === "z" ? 1 : 0);
    node.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(dir, THREE.MathUtils.degToRad(open * t)));
  } else {
    node.position[axis] += open * t;
  }
}

let last = performance.now();
function frame(now) {
  if (!dialog.open) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  resize();
  for (const part of current?.parts ?? []) {
    if (part.t !== part.target) {
      const step = reducedMotion ? 1 : dt / 0.9;
      part.t = part.target > part.t ? Math.min(part.target, part.t + step) : Math.max(part.target, part.t - step);
      pose(part);
    }
  }
  // a signal that is on blinks once a second (steady with reduced motion)
  for (const sig of current?.signals ?? []) sig.node.visible = sig.on && (reducedMotion || now % 1000 < 650);
  orbit.update();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function frameModel(root) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const radius = Math.max(size.x, size.y, size.z) * 0.75 || 1;
  ground.scale.setScalar(Math.max(size.x, size.z) * 1.2 + 0.2);
  ground.position.y = Math.min(0, box.min.y) - 0.001;
  orbit.target.copy(centre);
  const dist = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));
  camera.position.copy(centre).add(new THREE.Vector3(0.9, 0.55, 1.2).normalize().multiplyScalar(dist));
  camera.near = dist / 100;
  camera.far = dist * 20;
  camera.updateProjectionMatrix();
}

async function show(entry, modelIndex = 0) {
  const mine = ++request;
  status.textContent = lang === "de" ? "Lädt …" : "Loading …";
  const gltf = await loader.loadAsync(entry.models[modelIndex]).catch(() => null);
  if (mine !== request) return;
  if (!gltf) {
    status.textContent = lang === "de" ? "Das Modell ließ sich nicht laden." : "The model could not be loaded.";
    return;
  }
  status.textContent = "";
  if (current) scene.remove(current.root);
  const root = gltf.scene;
  scene.add(root);
  const parts = [];
  for (const m of entry.moving ?? []) {
    const node = root.getObjectByName(m.node);
    if (!node) continue;
    parts.push({ ...m, node, rest: { position: node.position.clone(), quaternion: node.quaternion.clone() }, t: 0, target: 0 });
  }
  for (const o of entry.optional ?? []) {
    const node = root.getObjectByName(o.node);
    if (node) node.visible = o.state ?? o.on;
  }
  const signals = [];
  for (const g of entry.signals ?? []) {
    const node = root.getObjectByName(g.node);
    if (!node) continue;
    node.visible = false;
    signals.push({ ...g, node, on: false });
  }
  current = { root, parts, signals };
  if (modelIndex === 0 || !current.framed) frameModel(root);
  current.framed = true;
  buildControls(entry, modelIndex);
}

function button(label, pressed, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
  b.addEventListener("click", onClick);
  return b;
}

function buildControls(entry, modelIndex) {
  controlsBox.replaceChildren();
  if (entry.variants?.length > 1) {
    const label = document.createElement("label");
    label.textContent = (lang === "de" ? "Ausführung" : "Variant") + " ";
    const select = document.createElement("select");
    entry.variants.forEach((v, i) => select.append(new Option(name(v.names), String(i), false, i === modelIndex)));
    select.addEventListener("change", () => show(entry, Number(select.value)));
    label.append(select);
    controlsBox.append(label);
  }
  for (const part of current.parts) {
    const word = () => (part.target ? (lang === "de" ? "schließen" : "close") : lang === "de" ? "öffnen" : "open");
    const b = button(`↻ ${name(part.names)}: ${word()}`, Boolean(part.target), () => {
      part.target = part.target ? 0 : 1;
      b.textContent = `↻ ${name(part.names)}: ${word()}`;
      b.setAttribute("aria-pressed", String(Boolean(part.target)));
    });
    controlsBox.append(b);
  }
  if (current.parts.length > 1) {
    controlsBox.append(
      button(lang === "de" ? "Alles öffnen/schließen" : "Open/close all", undefined, () => {
        const target = current.parts.some((p) => p.target === 0) ? 1 : 0;
        for (const p of current.parts) p.target = target;
        buildControls(entry, modelIndex);
      }),
    );
  }
  for (const o of entry.optional ?? []) {
    const node = current.root.getObjectByName(o.node);
    if (!node) continue;
    const b = button(`◐ ${name(o.names)}`, node.visible, () => {
      node.visible = !node.visible;
      o.state = node.visible;
      b.setAttribute("aria-pressed", String(node.visible));
    });
    controlsBox.append(b);
  }
  signalControls();
}

function signalControls() {
  for (const sig of current.signals) {
    const b = button(`${{ ringing: "🔔", talking: "🗣", charging: "⚡", fault: "⚠", running: "💧" }[sig.signal] ?? "●"} ${name(sig.names)}`, false, () => {
      sig.on = !sig.on;
      b.setAttribute("aria-pressed", String(sig.on));
    });
    controlsBox.append(b);
  }
}

function open(index) {
  const entry = models[index];
  title.textContent = name(entry.names);
  info.textContent = entry.info;
  for (const o of entry.optional ?? []) delete o.state;
  if (!dialog.open) dialog.showModal();
  last = performance.now();
  requestAnimationFrame(frame);
  show(entry);
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-view]");
  if (trigger) open(Number(trigger.dataset.view));
});
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  request++;
  if (current) scene.remove(current.root);
  current = null;
});
