# domusvox-registry

The package catalogue of [DomusVox](https://github.com/motom001/domusvox): furniture, building elements such as doors, windows and fireplaces with their placement rules, materials and looks. DomusVox installs them under **Workbench → Packages**. The concept is in [DomusVox, chapter 12: Packages and the registry](https://app.domusvox.de/help/concept/12-packages/) (decision D50).

[Deutsch](README.de.md)

- **Catalogue:** <https://registry.domusvox.de/catalog.json> for DomusVox. For people: <https://registry.domusvox.de/> (German: `/de/`) with a search over all elements and one page per package, in the look of [www.domusvox.de](https://www.domusvox.de/). The pages are built by [`tools/site/`](tools/site/) with the shared look of `@basis-app/ui`; the search runs in the browser over `search.json`.
- **Model gallery:** <https://registry.domusvox.de/gallery/>, every model with a preview, to download one by one or all as a ZIP. The models are CC0: anyone may use them for anything, also without DomusVox. After changing models, run `npm run previews` (needs Playwright with Chromium) and commit the images in `gallery/previews`.
- **Schemas:** [`schema/manifest.schema.json`](schema/manifest.schema.json), [`schema/elements.schema.json`](schema/elements.schema.json), published as `schema/manifest-1.json` and `schema/elements-1.json`
- **Rules:** [RULES.md](RULES.md): what a package may contain, which licences are accepted, the size budget for tablets

## How it works

1. One folder per package under `packages/<id>/` with `manifest.json`, `elements.json`, symbols, models, `README.md`, `LICENSE`, `CHANGELOG.md` and `tests/expected.json`.
2. Every pull request is checked: schema, licences, allowed files, safe SVG symbols, light glTF models (glTF Validator), and that no published version changes its content.
3. After the merge, CI builds `<id>-<version>.zip` for every new version, adds it to the `gh-pages` branch (which keeps every published version) and writes `catalog.json` with the SHA-256 of every archive. GitHub Pages serves it.
4. DomusVox fetches the catalogue only when someone presses the button, and installs an archive only if its checksum matches the catalogue.

The catalogue is not signed yet; signing follows before packages with code or further catalogues can be installed ([domusvox#176](https://github.com/motom001/domusvox/issues/176)).

## Adding a package

```sh
git clone https://github.com/<you>/domusvox-registry && cd domusvox-registry
npm ci
cp -r template packages/my_package     # the folder name is the package id
# fill in manifest.json, elements.json, symbols/, models/, README.md, LICENSE
npm run check                           # the same check as in CI
npm test
```

Then open a pull request. A changed package needs a higher `version` and a line in its `CHANGELOG.md`.

## Packages

| Id | Name | Kind | Licence |
| --- | --- | --- | --- |
| [`basis`](packages/basis) | Basics: doors, windows, passages, blocks for the room scan | foundation | CC0-1.0 |

## Licence

The tools, schemas and documents of this repository are under [Apache-2.0](LICENSE). Every package carries its own licence in its folder.
