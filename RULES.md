# Rules for packages

These rules apply to every package in this registry. `npm run check` enforces what can be checked by a machine; reviewers look at the rest.

[Deutsch](RULES.de.md)

## Package kinds

| Kind | Brings |
| --- | --- |
| `foundation` | the basic elements every home needs (`basis`); always installed |
| `elements` | building elements with placement rules (fireplace, stairs, radiator …) |
| `furniture` | furniture with 2D symbol and 3D model |
| `materials` | floor, wall and worktop textures with their size in metres |
| `look` | a style for plan and 3D |
| `language` | element names and texts in a further language |

Packages with code (data sources, integrations) are not accepted yet.

- **An element type lives in exactly one package.** Others refer to it as `package:key` and list the package under `dependencies`.
- **Element keys never change.** A rename needs a major version and an entry in `replaces`.
- **Names and spoken descriptions in English and German** for every element; more languages are welcome.

## Licences

Only licences that can be passed on together with an Apache-2.0 project and with the house files people share:

| Accepted | For |
| --- | --- |
| `CC0-1.0` | content (preferred) |
| `CC-BY-4.0`, `CC-BY-3.0` | content; the credit line goes into `attribution` |
| `MIT`, `BSD-2-Clause`, `BSD-3-Clause`, `Apache-2.0` | code, later |

**Not accepted:** non-commercial (NC), no-derivatives (ND), share-alike and copyleft for content (CC BY-SA, GPL, Free Art License), "royalty free", editorial-only, and anything whose licence is unclear. Copyleft content is fine in itself, but every model would carry its own terms into the house files people pass on; such packages can live in other catalogues.

- Name the original source in `source` and the authors in `authors`.
- Every model from a third party must have its licence stated on the source's own page. Collections whose licence differs per model (Sketchfab, Objaverse, 3D Warehouse) are not taken over in bulk.
- Recommended sources: Kenney, KayKit, Quaternius, Poly Haven, ambientCG (CC0); Zsky interior props (CC BY 4.0). Details in the [concept](https://app.domusvox.de/help/concept/12-packages/#reusable-catalogues).

## What a package may contain

- Only these files: `.json`, `.md`, `.svg`, `.glb`, `.png`, `.jpg`/`.jpeg`, and `LICENSE`. No scripts, no executables, no archives inside the archive.
- **SVG symbols:** only `svg`, `g`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `title`, `desc`; no scripts, event attributes, links, `style`, `url()`, text or external references. Draw with `currentColor` so the symbol follows the look. The symbol shows the element from above in a `viewBox="0 0 100 100"` stretched to width × depth: the back (the wall) at the top, the front at the bottom.
- **Models:** glTF 2.0 as GLB with everything embedded (no external files, no data URIs), passing the Khronos glTF Validator. Only the extensions `KHR_materials_unlit`, `KHR_texture_transform` and `KHR_mesh_quantization`.
- **3D convention:** metres, Y up, origin at the centre of the footprint on the floor, front towards +Z (for elements at a wall: the side facing into the room). Ceiling elements hang from the top face of their model. `model` is the light model for the tablet; an optional `modelDetailed` under `models/detailed/` is for desktops. `modelFit` says whether a model stretches to the chosen size (`stretch`, default) or keeps its proportions (`uniform`). Without a model DomusVox draws a block of the element's size.
- **Variants and colours:** `variants` are versions that differ in looks only (fronts of a wardrobe), one model each, the first is the default. `colours` name a material of the models as a slot (`body`, `front`) with the colours people choose from; the first is the default. Prefer variants and slots over many elements that differ only in looks.
- **Moving parts:** doors, flaps, drawers and sliding panels are named nodes in the model, resting closed, with their origin at the hinge or the point they slide from. `moving` lists them: `node`, `names`, `motion` (`swing` or `tilt`: a turn about `axis` by `open` degrees, right-handed; `slide` or `lift`: a move along `axis` by `open` metres). Every model of the element must have these nodes. DomusVox shows them open or closed, e.g. from a contact sensor.
- **Optional parts:** parts people switch on or off, such as the backrest of a stool, are named nodes in the model. `optional` lists them: `node`, `names` and `on` (shown when placed). Every model of the element must have these nodes. One element with an optional part replaces two near-identical elements.
- **No personal data:** no real addresses, names, photos of real homes, product photos with people.

## Size budget for the hallway tablet

| What | At most |
| --- | --- |
| triangles per model | 3,000 |
| model file | 300 KB |
| detailed model under `models/detailed/` | 50,000 triangles, 4 MB |
| texture under `textures/` | 512 × 512 px |
| plan symbol | 32 KB |
| archive | 64 MB |
| unpacked package | 128 MB, 2,000 files |

## Versions

SemVer. A published version never changes; changed content needs a higher version and a line in `CHANGELOG.md`. Removing or renaming an element is a major version.

### Which DomusVox

`"domusvox"` in `manifest.json` names the DomusVox versions that can read the package. DomusVox refuses a package it does not fully understand, for example an element in a category it does not know yet, and tells people the package did not pass its check. So when a package uses something new in DomusVox (a category, a placement, a part), raise `"domusvox"` to the first release that has it. `npm run compat` reads every package with the package reader of the oldest DomusVox its range allows (`@domusvox/core` on npm), and CI runs it on every pull request. DomusVox 0.4.0 is the first release that can read packages.

If a published version turns out to need a newer DomusVox, its archive stays, but `corrections.json` can narrow its `"domusvox"` range in the catalogue, with a reason. Then older DomusVox versions are no longer offered that version.

## Publisher

Official packages carry `"publisher": "domusvox"`. Packages from others carry a reversed domain they control, e.g. `org.example`.
