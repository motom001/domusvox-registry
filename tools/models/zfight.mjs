// Finds faces of different materials that lie in the same plane and overlap. A viewer
// cannot tell which one is in front, so the surface flickers ("z-fighting").

const GAP = 0.0005; // planes closer than half a millimetre count as the same plane

/** Triangles of a fitted model in model space: { mat, part, pts, n }. */
export function trianglesOf(model) {
  const out = [];
  const groups = [{ name: null, pivot: [0, 0, 0], materials: model.materials }, ...[...model.parts].map(([name, p]) => ({ name, ...p }))];
  for (const g of groups) {
    for (const [mat, m] of g.materials) {
      for (let i = 0; i < m.indices.length; i += 3) {
        const pts = [0, 1, 2].map((k) => {
          const j = m.indices[i + k] * 3;
          return [0, 1, 2].map((c) => m.positions[j + c] + g.pivot[c]);
        });
        const u = sub(pts[1], pts[0]);
        const v = sub(pts[2], pts[0]);
        const c = cross(u, v);
        const l = Math.hypot(...c);
        if (l < 1e-12) continue;
        out.push({ mat, part: g.name, pts, n: c.map((x) => x / l) });
      }
    }
  }
  return out;
}

/** Pairs of overlapping coplanar triangles with different materials (same facing). */
export function zFighting(model, { gap = GAP } = {}) {
  const tris = trianglesOf(model);
  const found = [];
  for (let a = 0; a < tris.length; a++) {
    const A = tris[a];
    const dA = dot(A.n, A.pts[0]);
    for (let b = a + 1; b < tris.length; b++) {
      const B = tris[b];
      if (B.mat === A.mat && B.part === A.part) continue;
      if (dot(A.n, B.n) < 0.9999) continue;
      if (Math.abs(dot(A.n, B.pts[0]) - dA) > gap) continue;
      if (Math.abs(dot(A.n, B.pts[1]) - dA) > gap || Math.abs(dot(A.n, B.pts[2]) - dA) > gap) continue;
      if (overlap(A, B)) found.push([A, B]);
    }
  }
  return found;
}

function overlap(A, B) {
  // project onto the plane: drop the dominant normal axis
  const k = A.n.map(Math.abs).indexOf(Math.max(...A.n.map(Math.abs)));
  const p = (q) => q.filter((_, i) => i !== k);
  const ta = A.pts.map(p);
  const tb = B.pts.map(p);
  const eps = 1e-6;
  for (const t of [ta, tb]) {
    for (let i = 0; i < 3; i++) {
      const [x1, y1] = t[i];
      const [x2, y2] = t[(i + 1) % 3];
      const ax = [y1 - y2, x2 - x1];
      const proj = (tri) => tri.map(([x, y]) => x * ax[0] + y * ax[1]);
      const pa = proj(ta);
      const pb = proj(tb);
      const len = Math.hypot(...ax) || 1;
      if (Math.max(...pa) - Math.min(...pb) < eps * len || Math.max(...pb) - Math.min(...pa) < eps * len) return false;
    }
  }
  return true;
}

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
