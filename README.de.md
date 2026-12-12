# domusvox-registry

Der Paketkatalog von [DomusVox](https://github.com/motom001/domusvox): Möbel, Bauelemente wie Türen, Fenster und Kamine mit ihren Platzierungsregeln, Materialien und Stile. DomusVox installiert sie unter **Werkbank → Pakete**. Das Konzept steht in [DomusVox, Kapitel 12: Pakete und die Registry](https://app.domusvox.de/help/de/concept/12-packages/) (Entscheidung D50).

[English](README.md)

- **Katalog:** <https://registry.domusvox.de/catalog.json> für DomusVox. Für Menschen: <https://registry.domusvox.de/de/> (Englisch unter `/`) mit einer Suche über alle Elemente und einer Seite pro Paket, im Aussehen von [www.domusvox.de](https://www.domusvox.de/de/). Die Seiten baut [`tools/site/`](tools/site/) mit dem gemeinsamen Aussehen aus `@basis-app/ui`; die Suche läuft im Browser über `search.json`.
- **Modellgalerie:** <https://registry.domusvox.de/gallery/>, jedes Modell mit Vorschau, einzeln oder alle als ZIP zum Herunterladen. Die Modelle stehen unter CC0: Jeder darf sie für alles nutzen, auch ohne DomusVox. Nach Änderungen an Modellen `npm run previews` ausführen (braucht Playwright mit Chromium) und die Bilder in `gallery/previews` mit committen.
- **Schemas:** [`schema/manifest.schema.json`](schema/manifest.schema.json), [`schema/elements.schema.json`](schema/elements.schema.json), veröffentlicht als `schema/manifest-1.json` und `schema/elements-1.json`
- **Regeln:** [RULES.de.md](RULES.de.md): was ein Paket enthalten darf, welche Lizenzen angenommen werden, das Größenbudget für Tablets

## So funktioniert es

1. Ein Ordner je Paket unter `packages/<id>/` mit `manifest.json`, `elements.json`, Symbolen, Modellen, `README.md`, `LICENSE`, `CHANGELOG.md` und `tests/expected.json`.
2. Jeder Pull Request wird geprüft: Schema, Lizenzen, erlaubte Dateien, sichere SVG-Symbole, leichte glTF-Modelle (glTF Validator) und dass keine veröffentlichte Version ihren Inhalt ändert.
3. Nach dem Merge baut die CI `<id>-<version>.zip` für jede neue Version, legt es in den Branch `gh-pages` (der jede veröffentlichte Version behält) und schreibt `catalog.json` mit der SHA-256 jedes Archivs. GitHub Pages liefert es aus.
4. DomusVox ruft den Katalog nur auf Knopfdruck ab und installiert ein Archiv nur, wenn seine Prüfsumme zum Katalog passt.

Der Katalog ist noch nicht signiert; die Signatur kommt, bevor Pakete mit Code oder weitere Kataloge installierbar werden ([domusvox#176](https://github.com/motom001/domusvox/issues/176)).

## Ein Paket hinzufügen

```sh
git clone https://github.com/<du>/domusvox-registry && cd domusvox-registry
npm ci
cp -r template packages/mein_paket      # der Ordnername ist die Paket-id
# manifest.json, elements.json, symbols/, models/, README.md, LICENSE ausfüllen
npm run check                           # dieselbe Prüfung wie in der CI
npm test
```

Dann einen Pull Request öffnen. Ein geändertes Paket braucht eine höhere `version` und eine Zeile in seinem `CHANGELOG.md`.

## Lizenz

Werkzeuge, Schemas und Dokumente dieses Repositorys stehen unter [Apache-2.0](LICENSE). Jedes Paket bringt seine eigene Lizenz in seinem Ordner mit.
