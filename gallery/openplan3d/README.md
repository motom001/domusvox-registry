# openPlan3D catalogue snapshot

The objects openPlan3D brings itself, exported as GLB so the model gallery can show them next to our packages. `catalog.json` names the openPlan3D state they come from.

- Objects with `origin: kenney` use models from the Kenney Furniture Kit and Nature Kit: CC0 1.0.
- Objects with `origin: procedural` are built by openPlan3D's code (MIT licence, laanlabs and contributors).

They are not part of the CC0 download of our models. To refresh the snapshot, export every catalogue entry from an openPlan3D checkout with three.js's `GLTFExporter` (scaled to metres, standing on the floor), then run `npm run previews`.
