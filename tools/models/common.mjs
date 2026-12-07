// Shared helpers for the package builders: plan symbols and manifests.

/** A plan symbol, 100 × 100, drawn in the current colour. */
export const svg = (title, body, width = 3) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="${width}">\n  <title>${title}</title>\n${body
    .trim()
    .split("\n")
    .map((l) => `  ${l.trim()}`)
    .join("\n")}\n</svg>\n`;

export const rect = (x, y, w, h, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${extra}/>`;
export const circle = (cx, cy, r, extra = "") => `<circle cx="${cx}" cy="${cy}" r="${r}"${extra}/>`;

/** A manifest for a package of ours, CC0, built in this folder. */
export const manifest = ({ id, kind = "elements", version, name, description }) => ({
  schema: 1,
  id,
  publisher: "domusvox",
  kind,
  version,
  name,
  description,
  licence: "CC0-1.0",
  authors: [{ name: "DomusVox contributors", url: "https://github.com/motom001/domusvox" }],
  source: "https://github.com/motom001/domusvox-registry/tree/main/tools/models",
  domusvox: ">=0.4.0",
  dependencies: { basis: ">=1.0.0" },
  extends: null,
  content: { elements: "elements.json" },
  network: [],
  regions: ["*"],
});

export const atWall = (gap = 0) => ({ rule: "at-wall", ...(gap ? { gap } : {}) });
