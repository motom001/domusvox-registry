// The parts of the registry pages that both the build (Node) and the search in the browser draw:
// texts in English and German, a tile, the chosen element, the list of packages and the three
// columns. Pure functions from data to HTML; every text passes through e().

export const TEXTS = {
  en: {
    lang: "en",
    root: "/",
    other: "de",
    otherShort: "DE",
    otherName: "Deutsch",
    part: "Packages",
    skip: "Skip to content",
    nav: { features: "Features", demo: "Demo", packages: "Packages", manual: "Manual", source: "Source code", label: "Main menu" },
    openDemo: "Open demo",
    site: "https://www.domusvox.de/",
    help: "https://app.domusvox.de/help/",
    title: "DomusVox packages",
    description: "Furniture, building services, lamps and garden for DomusVox, with plan symbol and 3D model. Checked, free under CC0, installed with one button.",
    heading: "Packages for DomusVox",
    lead: "Furniture, building services, lamps and garden with a plan symbol and a 3D model. Checked, free under CC0, and installed in DomusVox with one button under Workbench → Packages.",
    statPackages: "packages",
    statElements: "elements",
    statFree: "free to use",
    searchLabel: "Search packages and elements",
    searchPlaceholder: "Sofa, heat pump, socket, light …",
    search: "Search",
    noScript: "The search needs JavaScript. All packages are listed below.",
    hits: (n, p, q) => `${n} ${n === 1 ? "element" : "elements"} in ${p} ${p === 1 ? "package" : "packages"} for “${q}”`,
    none: (q) => `Nothing found for “${q}”. Try another word, in English or German.`,
    clear: "Clear the search, show all packages",
    allPackages: "All packages",
    withHits: "Packages with hits",
    packagesTitle: "Packages",
    matching: "Matching elements",
    inPackage: (n) => `What is inside: ${n} elements`,
    clickHint: "A click on a package opens its page.",
    chosen: "Chosen",
    view3d: "3D",
    viewPlan: "Plan",
    inThePlan: "This is how it looks in the floor plan.",
    noPreview: "No 3D model, only a plan symbol",
    block: "A simple block that DomusVox draws by itself",
    size: "Width × depth × height",
    placement: "Placement",
    category: "Category",
    licence: "Licence",
    partOf: "Part of the package",
    elementsCount: (n) => `${n} elements`,
    get: "Get in DomusVox",
    getHint: "Opens DomusVox under Workbench → Packages with this package. Or download it yourself:",
    zip: "Download ZIP",
    versions: "All versions",
    model: "Download model",
    version: "Version",
    needs: "Needs DomusVox",
    network: "Internet access",
    noNetwork: "none",
    checksum: "Checksum",
    checksumValue: "SHA-256 in the catalogue",
    installed: "In DomusVox",
    galleryTitle: "Model gallery",
    galleryLead: "Every model on its own as GLB, or all as one ZIP. Free to use, also without DomusVox.",
    galleryLink: "All models",
    howTitle: "How a package gets into the house",
    how: ["In DomusVox: Workbench → Packages → Look for packages", "Choose a package, look at the preview, install it", "It shows up in the floor plan under Elements"],
    safeTitle: "Safe and checkable",
    safe: "Every package is checked on every pull request: schema, licence, safe symbols, light models. Every version has a checksum in the catalogue.",
    contributeTitle: "Contribute your own package",
    contribute: "Copy the template, add models and symbols, open a pull request. The check runs by itself.",
    contributeCta: "Read the guide",
    kinds: { foundation: "Foundation", elements: "Building parts", furniture: "Furniture", materials: "Materials", look: "Look", language: "Language" },
    rules: { "in-wall": "in the wall", "at-wall": "at the wall", free: "free in the room", under: "under something", on: "on something", ceiling: "at the ceiling" },
    categories: {
      door: "Doors", window: "Windows", opening: "Openings", stairs: "Stairs", seating: "Seating", table: "Tables", bed: "Beds", storage: "Storage",
      kitchen: "Kitchen", appliance: "Appliances", bath: "Bath", heating: "Heating and warmth", fireplace: "Fireplace", ventilation: "Ventilation",
      lighting: "Light and lamps", electrical: "Electrical", media: "Media and network", plant: "Plants", decor: "Decoration", other: "Other",
    },
    footer: { claim: "Homes speak human. Open source under Apache-2.0, runs in your home network.", product: "Product", join: "Take part", know: "Learn more", contribute: "Contribute a package", report: "Report a problem", catalogue: "catalog.json", legal: "Legal notice", privacy: "Privacy" },
  },
  de: {
    lang: "de",
    root: "/de/",
    other: "en",
    otherShort: "EN",
    otherName: "English",
    part: "Pakete",
    skip: "Zum Inhalt springen",
    nav: { features: "Funktionen", demo: "Demo", packages: "Pakete", manual: "Handbuch", source: "Quellcode", label: "Hauptmenü" },
    openDemo: "Demo öffnen",
    site: "https://www.domusvox.de/de/",
    help: "https://app.domusvox.de/help/de/",
    title: "DomusVox-Pakete",
    description: "Möbel, Haustechnik, Leuchten und Garten für DomusVox, mit Grundrisssymbol und 3D-Modell. Geprüft, frei unter CC0, mit einem Knopf installiert.",
    heading: "Pakete für DomusVox",
    lead: "Möbel, Haustechnik, Leuchten und Garten mit Grundrisssymbol und 3D-Modell. Geprüft, frei unter CC0 und in DomusVox mit einem Knopf unter Werkbank → Pakete installiert.",
    statPackages: "Pakete",
    statElements: "Elemente",
    statFree: "frei nutzbar",
    searchLabel: "Pakete und Elemente durchsuchen",
    searchPlaceholder: "Sofa, Wärmepumpe, Steckdose, Licht …",
    search: "Suchen",
    noScript: "Die Suche braucht JavaScript. Alle Pakete stehen unten.",
    hits: (n, p, q) => `${n} ${n === 1 ? "Element" : "Elemente"} in ${p} ${p === 1 ? "Paket" : "Paketen"} für „${q}“`,
    none: (q) => `Nichts gefunden für „${q}“. Versuch ein anderes Wort, auf Deutsch oder Englisch.`,
    clear: "Suche leeren, alle Pakete zeigen",
    allPackages: "Alle Pakete",
    withHits: "Pakete mit Treffern",
    packagesTitle: "Pakete",
    matching: "Passende Elemente",
    inPackage: (n) => `Was drin ist: ${n} Elemente`,
    clickHint: "Ein Klick auf ein Paket öffnet seine Seite.",
    chosen: "Ausgewählt",
    view3d: "3D",
    viewPlan: "Grundriss",
    inThePlan: "So erscheint es im Grundriss.",
    noPreview: "Kein 3D-Modell, nur ein Grundrisssymbol",
    block: "Ein einfacher Block, den DomusVox selbst zeichnet",
    size: "Breite × Tiefe × Höhe",
    placement: "Platzierung",
    category: "Kategorie",
    licence: "Lizenz",
    partOf: "Steckt im Paket",
    elementsCount: (n) => `${n} Elemente`,
    get: "In DomusVox holen",
    getHint: "Öffnet DomusVox unter Werkbank → Pakete mit diesem Paket. Oder lade es selbst:",
    zip: "ZIP laden",
    versions: "Alle Versionen",
    model: "Modell laden",
    version: "Version",
    needs: "Braucht DomusVox",
    network: "Internetzugriff",
    noNetwork: "keiner",
    checksum: "Prüfsumme",
    checksumValue: "SHA-256 im Katalog",
    installed: "In DomusVox",
    galleryTitle: "Modellgalerie",
    galleryLead: "Jedes Modell einzeln als GLB oder alle als ZIP. Frei nutzbar, auch ohne DomusVox.",
    galleryLink: "Alle Modelle",
    howTitle: "So kommt ein Paket ins Haus",
    how: ["In DomusVox: Werkbank → Pakete → Nach Paketen suchen", "Paket wählen, Vorschau ansehen, installieren", "Im Grundriss erscheint es unter Elemente"],
    safeTitle: "Sicher und prüfbar",
    safe: "Jedes Paket wird bei jedem Pull Request geprüft: Schema, Lizenz, sichere Symbole, leichte Modelle. Jede Version hat eine Prüfsumme im Katalog.",
    contributeTitle: "Eigenes Paket beitragen",
    contribute: "Vorlage kopieren, Modelle und Symbole hinzufügen, Pull Request öffnen. Die Prüfung läuft von selbst.",
    contributeCta: "Anleitung lesen",
    kinds: { foundation: "Grundlage", elements: "Bauteile", furniture: "Möbel", materials: "Materialien", look: "Aussehen", language: "Sprache" },
    rules: { "in-wall": "in der Wand", "at-wall": "an der Wand", free: "frei im Raum", under: "unter etwas", on: "auf etwas", ceiling: "an der Decke" },
    categories: {
      door: "Türen", window: "Fenster", opening: "Durchgänge", stairs: "Treppen", seating: "Sitzen", table: "Tische", bed: "Betten", storage: "Schränke und Regale",
      kitchen: "Küche", appliance: "Geräte", bath: "Bad", heating: "Heizung und Wärme", fireplace: "Kamin", ventilation: "Lüftung",
      lighting: "Licht und Leuchten", electrical: "Elektro", media: "Medien und Netzwerk", plant: "Pflanzen", decor: "Deko", other: "Sonstiges",
    },
    footer: { claim: "Häuser sprechen Menschensprache. Quelloffen unter Apache-2.0, läuft in deinem Heimnetz.", product: "Produkt", join: "Mitmachen", know: "Wissen", contribute: "Paket beitragen", report: "Fehler melden", catalogue: "catalog.json", legal: "Impressum", privacy: "Datenschutz" },
  },
};

export function e(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export const ARROW =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

const cm = (m) => Math.round(m * 100);
const number = (lang, n) => n.toLocaleString(lang === "de" ? "de-DE" : "en-GB");

export function packageHref(t, id) {
  return `${t.root}packages/${id}/`;
}

/** The text a search looks through: names, spoken sentence, category and package, both languages. */
export function searchText(el, pkg) {
  return [
    el.name.en, el.name.de, el.spoken.en, el.spoken.de, pkg.name.en, pkg.name.de, el.key.replace(/_/g, " "),
    TEXTS.en.categories[el.category], TEXTS.de.categories[el.category],
  ]
    .join(" ")
    .toLowerCase();
}

/** Elements that match every word of the query. */
export function find(elements, packages, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const byId = new Map(packages.map((p) => [p.id, p]));
  return elements.filter((el) => {
    const text = searchText(el, byId.get(el.pkg));
    return words.every((w) => text.includes(w));
  });
}

// Elements without model and symbol are plain blocks that DomusVox draws: a box stands in.
const BLOCK =
  '<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" fill="none" stroke="#8a8f98" stroke-width="2"><path d="M30 45 60 30l30 15v36L60 96 30 81Z"/><path d="M30 45l30 15 30-15M60 60v36" stroke-dasharray="4 4"/></svg>';

export function preview(el, alt = "") {
  if (el.preview) return `<img class="ba-site-preview" src="/${e(el.preview)}" alt="${e(alt)}" loading="lazy" width="240" height="240">`;
  if (el.symbol) return `<span class="ba-site-preview reg-symbol"><img src="/${e(el.symbol)}" alt="${e(alt)}" loading="lazy" width="120" height="120"></span>`;
  return `<span class="ba-site-preview reg-symbol">${BLOCK}</span>`;
}

export function tile(t, el, pkg, current) {
  return `<button type="button" class="ba-site-tile" data-element="${e(el.id)}" aria-pressed="${current ? "true" : "false"}">${preview(el)}<strong>${e(el.name[t.lang])}</strong><span>${e(pkg ? pkg.name[t.lang] : t.categories[el.category])}</span></button>`;
}

function fact(label, value) {
  return `<div class="ba-facts__row"><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`;
}

export function detail(t, el, pkg, { showPackage }) {
  if (!el) return "";
  const s = el.size;
  const size = `${number(t.lang, cm(s.width))} × ${number(t.lang, cm(s.depth))} × ${number(t.lang, cm(s.height))} cm`;
  const pkgCard = showPackage
    ? `<a class="reg-package-link" href="${packageHref(t, pkg.id)}">${pkg.cover ? `<img src="/${e(pkg.cover)}" alt="" width="56" height="56">` : ""}<span><span class="ba-site-muted">${e(t.partOf)}</span><strong>${e(pkg.name[t.lang])} · v${e(pkg.latest)}</strong><span class="ba-site-muted">${e(t.elementsCount(pkg.elements))}</span></span>${ARROW}</a>`
    : "";
  const plan = el.symbol
    ? `<div class="reg-plan"><img src="/${e(el.symbol)}" alt="" width="72" height="72"><span class="ba-site-muted">${e(t.inThePlan)}</span></div>`
    : "";
  return `<div class="reg-detail" aria-live="polite">
<div class="ba-site-kicker">${e(t.chosen)}</div>
<h2 class="ba-site-h3" style="font-size: 1.5rem">${e(el.name[t.lang])}</h2>
<p class="ba-site-muted" style="margin: 0">${e(el.spoken[t.lang])}</p>
${el.preview ? preview(el, el.name[t.lang]) : `<p class="ba-site-chip" style="align-self: flex-start; margin: 0">${e(el.symbol ? t.noPreview : t.block)}</p>`}
${plan}
<dl class="ba-facts">${fact(t.size, size)}${fact(t.placement, t.rules[el.rule] ?? el.rule)}${fact(t.category, t.categories[el.category] ?? el.category)}${fact(t.licence, pkg.licence)}</dl>
${pkgCard}
<div class="ba-site-buttons">${showPackage ? `<a class="ba-site-button ba-site-button--primary ba-site-button--small" href="${e(pkg.url)}">${e(t.zip)}</a>` : ""}${el.model ? `<a class="ba-site-button ba-site-button--small" href="/${e(el.model)}" download>${e(t.model)}</a>` : ""}</div>
</div>`;
}

export function packageList(t, packages, { current, counts }) {
  return packages
    .map((p) => {
      const n = counts ? counts.get(p.id) : p.elements;
      if (counts && !n) return "";
      return `<a class="ba-entry${p.id === current ? " ba-entry--current" : ""}" href="${packageHref(t, p.id)}"${p.id === current ? ' aria-current="page"' : ""}><span class="ba-entry__head"><span class="ba-entry__title">${e(p.name[t.lang])}</span><span class="ba-count ba-count--amount">${n}</span></span></a>`;
    })
    .join("");
}

export function columns(t, { leftTitle, left, leftNote = "", middleTitle, tiles, right }) {
  return `<div class="ba-site-columns">
<nav aria-label="${e(leftTitle)}"><div class="ba-site-kicker" style="padding: 6px 12px">${e(leftTitle)}</div><div class="ba-entries">${left}</div>${leftNote ? `<p class="ba-site-muted" style="font-size: 0.8125rem; padding: 0 12px">${e(leftNote)}</p>` : ""}</nav>
<section aria-label="${e(middleTitle)}" class="ba-site-stack" style="gap: 16px"><h2 class="ba-site-h3">${e(middleTitle)}</h2><div class="ba-site-grid" style="--ba-site-min: 150px; gap: 14px">${tiles}</div></section>
<aside aria-label="${e(t.chosen)}">${right}</aside>
</div>`;
}
