// Brings a Kenney Furniture Kit model (CC0, https://kenney.nl/assets/furniture-kit)
// into the registry convention: metres, origin at the centre of the footprint on
// the floor, front towards +Z, scaled to the element's default size. Kenney
// models already face +Z; `mirror` flips left and right.

import { NodeIO } from "@gltf-transform/core";
import { flatten, getBounds, join, prune, dedup, transformMesh } from "@gltf-transform/functions";

export async function kenneyModel(file, { width, height, depth }, { mirror = false } = {}) {
  const io = new NodeIO();
  const doc = await io.read(file);
  // Kenney marks its materials unlit; registry models are lit like the rest.
  for (const ext of doc.getRoot().listExtensionsUsed()) ext.dispose();
  await doc.transform(flatten());
  const scene = doc.getRoot().listScenes()[0];
  // Bake node transforms into the meshes.
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (mesh) transformMesh(mesh, node.getWorldMatrix());
    node.setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]).setScale([1, 1, 1]);
  }
  const b = getBounds(scene);
  const s = [width / (b.max[0] - b.min[0]), height / (b.max[1] - b.min[1]), depth / (b.max[2] - b.min[2])];
  const c = [(b.min[0] + b.max[0]) / 2, b.min[1], (b.min[2] + b.max[2]) / 2];
  const flip = mirror ? -1 : 1;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute("POSITION");
      const nor = prim.getAttribute("NORMAL");
      for (let i = 0; i < pos.getCount(); i++) {
        const p = pos.getElement(i, []);
        pos.setElement(i, [flip * (p[0] - c[0]) * s[0], (p[1] - c[1]) * s[1], (p[2] - c[2]) * s[2]]);
        if (nor) {
          const n = nor.getElement(i, []);
          const m = [(flip * n[0]) / s[0], n[1] / s[1], n[2] / s[2]];
          const l = Math.hypot(...m) || 1;
          nor.setElement(i, m.map((k) => k / l));
        }
      }
      const idx = prim.getIndices();
      if (mirror && idx) {
        for (let i = 0; i < idx.getCount(); i += 3) {
          const a = idx.getScalar(i + 1);
          idx.setScalar(i + 1, idx.getScalar(i + 2));
          idx.setScalar(i + 2, a);
        }
      }
    }
  }
  for (const m of doc.getRoot().listMaterials()) m.setMetallicFactor(0).setRoughnessFactor(1);
  await doc.transform(join(), dedup(), prune());
  doc.getRoot().getAsset().generator = "domusvox-registry tools/models (from Kenney Furniture Kit)";
  return io.writeBinary(doc);
}
