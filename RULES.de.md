# Regeln für Pakete

Diese Regeln gelten für jedes Paket in dieser Registry. `npm run check` prüft, was eine Maschine prüfen kann; den Rest schauen Reviewer an.

[English](RULES.md)

## Paketarten

| Art | Bringt |
| --- | --- |
| `foundation` | die Grundelemente, die jedes Zuhause braucht (`basis`); immer installiert |
| `elements` | Bauelemente mit Platzierungsregeln (Kamin, Treppe, Heizkörper …) |
| `furniture` | Möbel mit 2D-Symbol und 3D-Modell |
| `materials` | Boden-, Wand- und Arbeitsplattentexturen mit ihrer Größe in Metern |
| `look` | ein Stil für Plan und 3D |
| `language` | Elementnamen und Texte in einer weiteren Sprache |

Pakete mit Code (Datenquellen, Integrationen) werden noch nicht angenommen.

- **Ein Elementtyp lebt in genau einem Paket.** Andere verweisen darauf als `paket:schlüssel` und nennen das Paket unter `dependencies`.
- **Elementschlüssel ändern sich nie.** Eine Umbenennung braucht eine Hauptversion und einen Eintrag in `replaces`.
- **Namen und gesprochene Beschreibungen auf Englisch und Deutsch** für jedes Element; weitere Sprachen sind willkommen.

## Lizenzen

Nur Lizenzen, die sich zusammen mit einem Apache-2.0-Projekt und mit den Hausdateien weitergeben lassen, die Menschen teilen:

| Angenommen | Für |
| --- | --- |
| `CC0-1.0` | Inhalte (bevorzugt) |
| `CC-BY-4.0`, `CC-BY-3.0` | Inhalte; die Namensnennung kommt in `attribution` |
| `MIT`, `BSD-2-Clause`, `BSD-3-Clause`, `Apache-2.0` | Code, später |

**Nicht angenommen:** nicht-kommerziell (NC), keine Bearbeitung (ND), Share-Alike und Copyleft für Inhalte (CC BY-SA, GPL, Free Art License), „Royalty Free“, nur redaktionelle Nutzung und alles mit unklarer Lizenz. Copyleft-Inhalte sind an sich in Ordnung, aber jedes Modell trüge seine eigenen Bedingungen in die Hausdateien, die Menschen weitergeben; solche Pakete können in anderen Katalogen leben.

- Die ursprüngliche Quelle in `source` nennen, die Urheber in `authors`.
- Jedes Modell von Dritten braucht eine Lizenzangabe auf der eigenen Seite der Quelle. Sammlungen mit Lizenz je Modell (Sketchfab, Objaverse, 3D Warehouse) werden nicht im Ganzen übernommen.
- Empfohlene Quellen: Kenney, KayKit, Quaternius, Poly Haven, ambientCG (CC0); Zsky Interior Props (CC BY 4.0). Einzelheiten im [Konzept](https://app.domusvox.de/help/de/concept/12-packages/#nachnutzbare-kataloge).

## Was ein Paket enthalten darf

- Nur diese Dateien: `.json`, `.md`, `.svg`, `.glb`, `.png`, `.jpg`/`.jpeg` und `LICENSE`. Keine Skripte, keine ausführbaren Dateien, keine Archive im Archiv.
- **SVG-Symbole:** nur `svg`, `g`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `title`, `desc`; keine Skripte, Ereignis-Attribute, Links, `style`, `url()`, Text oder externen Verweise. Mit `currentColor` zeichnen, damit das Symbol dem Stil folgt. Das Symbol zeigt das Element von oben in einer `viewBox="0 0 100 100"`, gestreckt auf Breite × Tiefe: Rückseite (Wand) oben, Vorderseite unten.
- **Modelle:** glTF 2.0 als GLB mit allem eingebettet (keine externen Dateien, keine Data-URIs), geprüft mit dem Khronos glTF Validator. Nur die Erweiterungen `KHR_materials_unlit`, `KHR_texture_transform` und `KHR_mesh_quantization`.
- **3D-Konvention:** Meter, Y nach oben, Ursprung in der Mitte der Grundfläche auf dem Boden, Vorderseite Richtung +Z (bei Elementen an der Wand: die Seite zum Raum). Deckenelemente hängen an der Oberseite ihres Modells. `model` ist das leichte Modell fürs Tablet; ein optionales `modelDetailed` unter `models/detailed/` ist für den Desktop. `modelFit` sagt, ob sich ein Modell auf die gewählte Größe streckt (`stretch`, Standard) oder seine Proportionen behält (`uniform`). Ohne Modell zeichnet DomusVox einen Block in der Größe des Elements.
- **Varianten und Farben:** `variants` sind Ausführungen, die sich nur im Aussehen unterscheiden (Fronten eines Schranks), mit je einem Modell; die erste ist der Standard. `colours` benennen ein Material der Modelle als Farbfläche (`body`, `front`) mit den wählbaren Farben; die erste ist der Standard. Lieber Varianten und Farbflächen als viele Elemente, die sich nur im Aussehen unterscheiden.
- **Bewegliche Teile:** Türen, Klappen, Schubladen und Schiebetüren sind benannte Knoten im Modell, geschlossen, mit dem Ursprung im Scharnier oder am Punkt, von dem sie wegschieben. `moving` listet sie: `node`, `names`, `motion` (`swing` oder `tilt`: Drehung um `axis` um `open` Grad, rechtshändig; `slide` oder `lift`: Verschiebung entlang `axis` um `open` Meter). Jedes Modell des Elements braucht diese Knoten. DomusVox zeigt sie offen oder zu, etwa nach einem Kontaktsensor.
- **Optionale Teile:** Teile, die man an- oder abschaltet, etwa die Rückenlehne eines Hockers, sind benannte Knoten im Modell. `optional` führt sie auf: `node`, `names` und `on` (beim Platzieren sichtbar). Jedes Modell des Elements braucht diese Knoten. Ein Element mit optionalem Teil ersetzt zwei fast gleiche Elemente.
- **Keine personenbezogenen Daten:** keine echten Adressen, Namen, Fotos echter Wohnungen, Produktfotos mit Menschen.

## Größenbudget für das Flur-Tablet

| Was | Höchstens |
| --- | --- |
| Dreiecke je Modell | 3.000 |
| Modelldatei | 300 KB |
| detailliertes Modell unter `models/detailed/` | 50.000 Dreiecke, 4 MB |
| Textur unter `textures/` | 512 × 512 px |
| Plansymbol | 32 KB |
| Archiv | 64 MB |
| entpacktes Paket | 128 MB, 2.000 Dateien |

## Versionen

SemVer. Eine veröffentlichte Version ändert sich nie; geänderter Inhalt braucht eine höhere Version und eine Zeile in `CHANGELOG.md`. Ein Element zu entfernen oder umzubenennen ist eine Hauptversion.

### Welches DomusVox

`"domusvox"` in `manifest.json` nennt die DomusVox-Versionen, die das Paket lesen können. DomusVox lehnt ein Paket ab, das es nicht ganz versteht, zum Beispiel ein Element in einer Kategorie, die es noch nicht kennt, und sagt dann, das Paket habe die Prüfung nicht bestanden. Wenn ein Paket also etwas Neues aus DomusVox nutzt (eine Kategorie, eine Platzierung, ein Teil), hebe `"domusvox"` auf das erste Release an, das es kann. `npm run compat` liest jedes Paket mit dem Paketleser des ältesten DomusVox, das sein Bereich zulässt (`@domusvox/core` auf npm), und die CI tut das bei jedem Pull Request. DomusVox 0.4.0 ist das erste Release, das Pakete lesen kann.

Stellt sich heraus, dass eine veröffentlichte Version ein neueres DomusVox braucht, bleibt ihr Archiv, aber `corrections.json` kann ihren `"domusvox"`-Bereich im Katalog einschränken, mit Begründung. Dann wird diese Version älteren DomusVox-Versionen nicht mehr angeboten.

## Herausgeber

Offizielle Pakete tragen `"publisher": "domusvox"`. Pakete von anderen tragen eine umgekehrte Domain, die ihnen gehört, z. B. `org.example`.
