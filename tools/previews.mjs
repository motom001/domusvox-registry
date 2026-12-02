// Renders a preview image of every element's model for the gallery page:
// gallery/previews/<package>-<key>.png, and <package>-<key>-open.png for
// elements with moving parts. Run after changing models and commit the images.
// Usage: node tools/previews.mjs   (needs Playwright with Chromium)

import { createServer } from "node:http";
import { createRequire } from "node:module";
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { packageDirs } from "./check.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const out = join(root, "gallery", "previews");
const SIZE = 480;

const page = `<!doctype html><html><body style="margin:0">
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(${SIZE}, ${SIZE});
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const loader = new GLTFLoader();
window.render = async (url, element, open, type = "image/png") => {
  const gltf = await loader.loadAsync(url);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3f1ec);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 2.4));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(2, 4, 3);
  scene.add(sun);
  scene.add(gltf.scene);
  // signals (doorbell ringing) and parts switched off by default are not shown
  for (const p of [...(element.signals ?? []), ...(element.optional ?? []).filter((o) => !o.on)]) {
    const node = gltf.scene.getObjectByName(p.node);
    if (node) node.visible = false;
  }
  if (open) for (const p of element.moving ?? []) {
    const node = gltf.scene.getObjectByName(p.node);
    if (!node || p.motion === "tilt") continue;
    if (p.motion === "swing") node.rotation[p.axis] = (p.open * Math.PI) / 180;
    else node.position[p.axis] += p.open;
  }
  const box = new THREE.Box3().setFromObject(gltf.scene);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const radius = size.length() / 2;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const dir = new THREE.Vector3(0.75, 0.55, 1).normalize();
  camera.position.copy(centre).addScaledVector(dir, radius / Math.sin((15 * Math.PI) / 180) * 1.05);
  camera.lookAt(centre);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL(type, 0.82);
};
window.ready = true;
</script></body></html>`;

const types = { ".js": "text/javascript", ".glb": "model/gltf-binary", ".html": "text/html" };
const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(page);
  const file = url.startsWith("/three/") ? join(root, "node_modules", url) : join(root, url);
  if (!file.startsWith(root) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
// Playwright is not a dependency of this repository; use the one installed on the machine.
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const tab = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
await tab.goto(`http://127.0.0.1:${server.address().port}/`);
await tab.waitForFunction(() => window.ready);
mkdirSync(out, { recursive: true });
let count = 0;
for (const dir of packageDirs()) {
  const id = dir.split("/").pop();
  const { elements } = JSON.parse(readFileSync(join(dir, "elements.json"), "utf8"));
  for (const element of elements) {
    if (!element.model) continue;
    const url = `/${dir.slice(root.length + 1)}/${element.model}`;
    for (const open of element.moving ? [false, true] : [false]) {
      const data = await tab.evaluate(([u, e, o]) => window.render(u, e, o), [url, element, open]);
      writeFileSync(join(out, `${id}-${element.key}${open ? "-open" : ""}.png`), Buffer.from(data.split(",")[1], "base64"));
      count += 1;
    }
  }
}
// openPlan3D's own objects (gallery/openplan3d), smaller and as JPEG to keep the repository light.
const snapshot = join(root, "gallery", "openplan3d", "catalog.json");
if (existsSync(snapshot)) {
  await tab.setViewportSize({ width: SIZE, height: SIZE });
  for (const entry of JSON.parse(readFileSync(snapshot, "utf8")).models) {
    if (entry.size.height === 0) continue; // plan symbols only, drawn as SVG in the gallery
    const url = `/gallery/openplan3d/${entry.model}`;
    for (const open of entry.moving.length ? [false, true] : [false]) {
      const data = await tab.evaluate(([u, e, o]) => window.render(u, e, o, "image/jpeg"), [url, entry, open]);
      writeFileSync(join(out, `openplan3d-${entry.id}${open ? "-open" : ""}.jpg`), Buffer.from(data.split(",")[1], "base64"));
      count += 1;
    }
  }
}
await browser.close();
server.close();
console.log(`${count} preview(s) written to gallery/previews`);
