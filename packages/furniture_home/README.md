# Furniture for the home

Pieces that a plain home plan misses, each with a plan symbol, a light 3D model for the hallway tablet, names in English and German and a spoken description.

| Element | Size (width × depth × height) | Model |
| --- | --- | --- |
| Corner sofa, corner on the left / right | 2.6 × 1.8 × 0.85 m | Kenney |
| Rocking chair | 0.65 × 0.95 × 1.05 m | own |
| Bar stool | 0.4 × 0.4 × 0.75 m | Kenney |
| Wood stove, free-standing with a flue pipe into the wall | 0.55 × 0.65 × 1.45 m | own |
| Modular wardrobe: closed, mirror, mirror at the top, glass, glass at the top | 1.0 × 0.58 × 2.36 m | own |
| Wardrobe with sliding doors: one mirror, closed, both mirrors | 1.5 × 0.66 × 2.36 m | own |
| Wall cabinet: closed, glass, mirror | 0.8 × 0.35 × 0.6 m, hung at 1.4 m | own |
| Bathroom mirror cabinet with light | 0.8 × 0.16 × 0.7 m, hung at 1.2 m | own |
| Desk | 1.6 × 0.8 × 0.74 m | own |
| Office chair | 0.65 × 0.65 × 1.1 m | Kenney |
| Drawer pedestal on castors | 0.43 × 0.58 × 0.6 m | own |
| Filing cabinet | 0.8 × 0.42 × 1.5 m | own |
| Sideboard with doors | 1.6 × 0.45 × 0.75 m | own |

Cabinets, wardrobes, the sideboard, the pedestal and the filing cabinet have two colour slots, **body** and **fronts**, each with nine colours (white, light grey, dark grey, black-brown, oak, white-stained oak, walnut, beige, sage green); the desk lets people choose the colour of its top. Fronts are `variants` with a model each.

The wardrobes follow the usual grid of modular wardrobe systems (50 and 100 cm wide, 58 cm deep, 201 or 236 cm high) and can be resized; they are generic and copy no brand.

## Sources

- **Own models** are built from boxes and cylinders by `tools/models/furniture_home.mjs` in this repository and are released under CC0.
- **Kenney models** come from the [Furniture Kit by Kenney](https://kenney.nl/assets/furniture-kit) (CC0): `loungeSofaCorner` (also mirrored), `stoolBar` and `chairDesk`, scaled to metres and centred by `tools/models/kenney.mjs`. Each element names its model in `attribution`.

Rebuild with `node tools/models/build.mjs furniture_home --kenney <folder with the kit's GLB files>`.

## Licence

CC0 1.0: no rights reserved, no credit needed. Kenney asks for nothing either; we name the kit anyway.
