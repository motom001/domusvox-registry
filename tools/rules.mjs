// Rules shared by the check, the build and the tests. RULES.md explains them;
// the JSON schemas repeat the lists (a test keeps both in step).

/** Licences the official registry accepts (SPDX identifiers). */
export const CONTENT_LICENCES = ["CC0-1.0", "CC-BY-4.0", "CC-BY-3.0"];
export const CODE_LICENCES = ["MIT", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0"];
export const LICENCES = [...CONTENT_LICENCES, ...CODE_LICENCES];

/** Package kinds. Only content kinds can be published so far (no code in packages yet). */
export const KINDS = ["foundation", "elements", "furniture", "materials", "look", "language"];

export const CATEGORIES = [
  "door",
  "window",
  "opening",
  "stairs",
  "seating",
  "table",
  "bed",
  "storage",
  "kitchen",
  "appliance",
  "bath",
  "heating",
  "fireplace",
  "ventilation",
  "lighting",
  "electrical",
  "media",
  "plant",
  "decor",
  "other",
];

export const PLACEMENTS = ["in-wall", "at-wall", "free", "under", "on", "ceiling"];

/** Room scan categories (Apple RoomPlan) an element may stand in for. */
export const SCAN_CATEGORIES = [
  "bathtub",
  "bed",
  "chair",
  "dishwasher",
  "fireplace",
  "oven",
  "refrigerator",
  "sink",
  "sofa",
  "stairs",
  "storage",
  "stove",
  "table",
  "television",
  "toilet",
  "washerDryer",
];

/** File types a content package may contain, by extension. */
export const ALLOWED_EXTENSIONS = [".json", ".md", ".svg", ".glb", ".png", ".jpg", ".jpeg"];
/** Files without extension that are allowed at the package root. */
export const ALLOWED_PLAIN_FILES = ["LICENSE"];
export const REQUIRED_FILES = ["manifest.json", "README.md", "LICENSE", "CHANGELOG.md"];

/** SVG elements allowed in plan symbols: shapes and grouping only. */
export const SVG_ELEMENTS = [
  "svg",
  "g",
  "path",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "title",
  "desc",
];

/** Limits (bytes, triangles, pixels). */
export const LIMITS = {
  archive: 64 * 1024 * 1024,
  unpacked: 128 * 1024 * 1024,
  file: 16 * 1024 * 1024,
  files: 2000,
  model: 300 * 1024,
  triangles: 3000,
  /** Detailed models for desktops (models/detailed/). */
  modelDetailed: 4 * 1024 * 1024,
  trianglesDetailed: 50000,
  texture: 512,
  symbol: 32 * 1024,
};

/** Where the catalogue is published. */
export const SITE = "https://registry.domusvox.de";
