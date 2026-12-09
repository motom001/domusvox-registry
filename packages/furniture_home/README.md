# Furniture for the home

Pieces that a plain home plan misses (openPlan3D already has a sofa, a desk and an office chair, so they are not repeated here), each with a plan symbol, a light 3D model for the hallway tablet, names in English and German and a spoken description.

| Element | Size (width × depth × height) | Model |
| --- | --- | --- |
| Corner sofa, corner on the left / right | 2.6 × 1.8 × 0.85 m | Kenney |
| Rocking chair | 0.65 × 0.95 × 1.05 m | own |
| Bar stool, backrest optional | 0.46 × 0.4 × 1.05 m (seat at 0.75 m) | Kenney, backrest own |
| Stool on castors, backrest optional | 0.55 × 0.55 × 0.9 m | own |
| Wood stove, free-standing with stone sides, log compartment and a flue pipe rising into the wall | 0.55 × 0.6 × 2.2 m | own |
| Modular wardrobe: closed, mirror, mirror at the top, glass, glass at the top | 1.0 × 0.58 × 2.36 m | own |
| Wardrobe with sliding doors: one mirror, closed, both mirrors | 1.5 × 0.66 × 2.36 m | own |
| Wall cabinet: closed, glass, mirror | 0.8 × 0.35 × 0.6 m, hung at 1.4 m | own |
| Bathroom mirror cabinet with light | 0.8 × 0.16 × 0.7 m, hung at 1.2 m | own |
| Drawer pedestal on castors | 0.43 × 0.58 × 0.6 m | own |
| Filing cabinet, 4 binder heights | 0.8 × 0.42 × 1.5 m | own |
| Office cabinet, 5 binder heights: closed, glass at the top, doors below and open above | 0.8 × 0.42 × 1.97 m | own |
| Low office cabinet, 3 binder heights: closed, glass at the top | 0.8 × 0.42 × 1.17 m | own |
| Office cabinet with sliding doors, 5 binder heights | 1.2 × 0.45 × 1.97 m | own |
| Sideboard with doors | 1.6 × 0.45 × 0.75 m | own |

Cabinets, wardrobes, the sideboard, the pedestal and the filing and office cabinets have two colour slots, **body** and **fronts**, each with nine colours (white, light grey, dark grey, black-brown, oak, white-stained oak, walnut, beige, sage green). Fronts are `variants` with a model each.

The corner sofas have the slots **cover** (nine fabric colours) and **legs**; the bar stool **seat** and **frame**. The bar stool's backrest is an optional part, switched off when placed.

openPlan3D has one corner sofa (the corner on the right) and a bar stool with and without a backrest as two entries; here the corner sofa comes in both directions and the bar stool is one element with a backrest to switch on.

Office cabinets count their height in binder heights (about 37 cm per row of binders with its shelf: 3 rows about 1.17 m, 5 rows about 1.97 m) and come 60 to 120 cm wide, the sliding ones 100 to 160 cm.

The wardrobes follow the usual grid of modular wardrobe systems (50 and 100 cm wide, 58 cm deep, 201 or 236 cm high) and can be resized; they are generic and copy no brand.

## Sources

- **Models** are built from boxes and cylinders by `tools/models/furniture_home.mjs` in this repository and are released under CC0.
- **Kenney models** come from the [Furniture Kit by Kenney](https://kenney.nl/assets/furniture-kit) (CC0): `loungeSofaCorner` (stretched between its ends, and mirrored for the corner on the left) and `stoolBar` (scaled to a seat at 75 cm, with a backrest of our own). The kit files lie unchanged in `tools/models/kenney/`; each element names its model in `attribution`.

Rebuild with `node tools/models/build.mjs furniture_home`.

## Licence

CC0 1.0: no rights reserved, no credit needed.
