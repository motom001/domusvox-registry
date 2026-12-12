// The pages of registry.domusvox.de for people: the catalogue with its search and one page per
// package, in English (/) and German (/de/). The look comes from @basis-app/ui (tokens, parts,
// web); the search runs in the browser over search.json.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ARROW, TEXTS, columns, detail, e, packageHref, packageList, tile } from "./render.mjs";

const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const APP = "https://app.domusvox.de";
const WWW = "https://www.domusvox.de";
const SOURCE = "https://github.com/motom001/domusvox";
const REPO = "https://github.com/motom001/domusvox-registry";

/** The elements of the packages in the repository, with what the pages show of them. */
export function siteData(catalog, dirs) {
  const elements = [];
  const packages = [];
  for (const dir of dirs) {
    const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
    const entry = catalog.packages.find((p) => p.id === manifest.id);
    if (!entry) continue;
    const latest = entry.versions.find((v) => v.version === entry.latest);
    const list = manifest.content?.elements ? JSON.parse(readFileSync(join(dir, manifest.content.elements), "utf8")).elements : [];
    const own = list.map((el) => {
      const preview = `gallery/previews/${manifest.id}-${el.key}.png`;
      return {
        id: `${manifest.id}:${el.key}`,
        pkg: manifest.id,
        key: el.key,
        name: el.names,
        spoken: el.spoken,
        category: el.category,
        rule: el.placement?.rule,
        size: el.size,
        preview: existsSync(join(root, preview)) ? preview : null,
        symbol: el.symbol ? `symbols/${manifest.id}/${el.symbol.replace(/^symbols\//, "")}` : null,
        symbolSource: el.symbol ? join(dir, el.symbol) : null,
        model: el.model && (el.licence ?? manifest.licence) === "CC0-1.0" ? `gallery/files/${manifest.id}/${el.model}` : null,
      };
    });
    elements.push(...own);
    const covers = own.filter((x) => x.preview).map((x) => x.preview);
    packages.push({
      id: manifest.id,
      name: entry.name,
      description: entry.description,
      kind: entry.kind,
      licence: entry.licence,
      latest: entry.latest,
      domusvox: latest.domusvox,
      network: latest.network,
      url: latest.url,
      download: latest.size.download,
      elements: own.length,
      covers: covers.slice(0, 3),
      cover: covers[0] ?? null,
    });
  }
  return { packages, elements };
}

function header(t, otherHref) {
  const nav = [
    ["features", `${t.site}#features`],
    ["demo", `${t.site}demo/`],
    ["packages", t.root],
    ["manual", t.help],
    ["source", SOURCE],
  ]
    .map(([k, href]) => `<a href="${href}"${k === "packages" ? ' aria-current="page"' : ""}>${e(t.nav[k])}</a>`)
    .join("");
  return `<a class="ba-site-skip" href="#main">${e(t.skip)}</a>
<header class="ba-site-header">
<div class="ba-site-wrap ba-site-header__bar">
<span style="display: inline-flex; align-items: center; gap: 10px"><a class="ba-site-brand" href="${t.site}"><img src="/assets/logo.svg" alt="" width="32" height="32">DomusVox</a><a class="ba-site-brand__part" href="${t.root}" style="text-decoration: none">${e(t.part)}</a></span>
<nav class="ba-site-nav" aria-label="${e(t.nav.label)}">${nav}</nav>
<div class="ba-site-header__end"><a href="${otherHref}" hreflang="${t.other}" lang="${t.other}" aria-label="${e(t.otherName)}">${t.otherShort}</a><a class="ba-site-button ba-site-button--primary ba-site-button--small" href="${APP}/">${e(t.openDemo)}</a></div>
</div>
</header>`;
}

function footer(t) {
  const f = t.footer;
  const col = (title, items) => `<div><h2>${e(title)}</h2><ul>${items.map(([x, href]) => `<li><a href="${href}">${e(x)}</a></li>`).join("")}</ul></div>`;
  return `<footer class="ba-site-footer"><div class="ba-site-wrap">
<div class="ba-site-stack" style="gap: 12px"><a class="ba-site-brand" href="${t.site}"><img src="/assets/logo.svg" alt="" width="28" height="28">DomusVox</a><p style="margin: 0; max-width: 280px; font-size: 0.875rem">${e(f.claim)}</p></div>
${col(f.product, [[t.nav.features, `${t.site}#features`], [t.nav.demo, `${t.site}demo/`], [t.nav.packages, t.root], [f.catalogue, "/catalog.json"]])}
${col(f.join, [[t.nav.source, REPO], [f.contribute, `${REPO}#adding-a-package`], [f.report, `${REPO}/issues`]])}
${col(f.know, [[t.nav.manual, t.help], [t.galleryTitle, "/gallery/"], [f.legal, `${WWW}/impressum/`], [f.privacy, `${WWW}/datenschutz/`]])}
</div></footer>`;
}

function page(t, { path, otherPath, title, description, body, data }) {
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="https://registry.domusvox.de${path}">
<link rel="alternate" hreflang="${t.lang}" href="https://registry.domusvox.de${path}">
<link rel="alternate" hreflang="${t.other}" href="https://registry.domusvox.de${otherPath}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/ui/tokens.css">
<link rel="stylesheet" href="/assets/ui/parts.css">
<link rel="stylesheet" href="/assets/ui/web.css">
<link rel="stylesheet" href="/assets/registry.css">
<script type="module" src="/assets/registry.js"></script>
</head>
<body class="ba-site" data-lang="${t.lang}"${data ? ` ${data}` : ""}>
${header(t, otherPath)}
<main id="main">
${body}
</main>
${footer(t)}
</body>
</html>
`;
}

function searchForm(t, value = "") {
  return `<form class="ba-site-search" role="search" action="${t.root}" method="get">
<label class="ba-sr" for="q">${e(t.searchLabel)}</label>
<input id="q" name="q" type="search" placeholder="${e(t.searchPlaceholder)}" value="${e(value)}" autocomplete="off">
<button class="ba-site-button ba-site-button--primary" type="submit">${e(t.search)}</button>
</form>`;
}

function card(t, p) {
  const covers = p.covers.length
    ? `<div class="ba-site-mosaic">${p.covers.map((c) => `<img src="/${e(c)}" alt="" loading="lazy" width="240" height="240">`).join("")}</div>`
    : `<div class="ba-site-mosaic reg-mosaic-plan"><img src="/assets/plan-door.svg" alt="" width="120" height="120"></div>`;
  const chip = { furniture: " ba-site-chip--warn", foundation: " ba-site-chip--good" }[p.kind] ?? "";
  return `<article class="ba-site-card">
${covers}
<div class="ba-site-card__body">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><span class="ba-site-chip${chip}">${e(t.kinds[p.kind] ?? p.kind)}</span><span class="ba-site-muted" style="font-size: 0.8125rem">v${e(p.latest)}</span></div>
<h3 class="ba-site-h3" style="font-size: 1.125rem"><a class="reg-card-link" href="${packageHref(t, p.id)}">${e(p.name[t.lang])}</a></h3>
<p>${e(p.description[t.lang])}</p>
<div class="ba-site-card__foot"><span>${e(t.elementsCount(p.elements))} · ${e(p.licence)}</span><span aria-hidden="true">${ARROW}</span></div>
</div>
</article>`;
}

function cataloguePage(t, data, previews) {
  const strip = previews
    .map((el) => `<figure class="reg-strip"><img class="ba-site-preview" src="/${e(el.preview)}" alt="" loading="lazy" width="240" height="240"><figcaption>${e(el.name[t.lang])}</figcaption></figure>`)
    .join("");
  const body = `<section class="ba-site-band--surface reg-top">
<div class="ba-site-wrap ba-site-stack" style="gap: 20px">
<div class="ba-site-split" style="align-items: flex-end">
<div class="ba-site-stack" style="gap: 10px; flex-basis: 560px"><h1 class="ba-site-title" style="font-size: clamp(2rem, 4.4vw, 2.75rem)">${e(t.heading)}</h1><p class="ba-site-lead">${e(t.lead)}</p></div>
<div class="reg-stats" style="flex: 0 1 auto"><div><strong>${data.packages.length}</strong><span>${e(t.statPackages)}</span></div><div><strong>${data.elements.length}</strong><span>${e(t.statElements)}</span></div><div><strong>CC0</strong><span>${e(t.statFree)}</span></div></div>
</div>
${searchForm(t)}
<noscript><p class="ba-site-muted" style="margin: 0">${e(t.noScript)}</p></noscript>
<p class="reg-result-line" data-result-line hidden></p>
</div>
</section>
<div data-results hidden></div>
<div data-catalogue>
<section class="ba-site-band" style="padding-top: 40px" aria-label="${e(t.allPackages)}">
<div class="ba-site-wrap ba-site-grid" style="--ba-site-min: 300px; gap: 22px">${data.packages.map((p) => card(t, p)).join("")}</div>
</section>
<section class="ba-site-band" style="padding-top: 0" aria-labelledby="gallery-title">
<div class="ba-site-wrap ba-site-stack">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px"><div><h2 class="ba-site-h3" id="gallery-title" style="font-size: 1.625rem">${e(t.galleryTitle)}</h2><p class="ba-site-muted" style="margin: 6px 0 0">${e(t.galleryLead)}</p></div><a class="reg-more" href="/gallery/">${e(t.galleryLink)} ${ARROW}</a></div>
<div class="reg-strips">${strip}</div>
</div>
</section>
<section class="ba-site-band" style="padding-top: 0">
<div class="ba-site-wrap ba-site-grid" style="--ba-site-min: 300px">
<div class="ba-site-card ba-site-persona ba-site-stack" style="gap: 10px"><h2 class="ba-site-h3">${e(t.howTitle)}</h2><ol class="ba-site-muted" style="margin: 0; padding-left: 20px">${t.how.map((x) => `<li>${e(x)}</li>`).join("")}</ol></div>
<div class="ba-site-card ba-site-persona ba-site-stack" style="gap: 10px"><h2 class="ba-site-h3">${e(t.safeTitle)}</h2><p class="ba-site-muted" style="margin: 0">${e(t.safe)}</p><a class="ba-site-code" href="/catalog.json">registry.domusvox.de/catalog.json</a></div>
<div class="ba-site-card ba-site-persona ba-site-stack ba-site-on-deep" style="gap: 12px"><h2 class="ba-site-h3">${e(t.contributeTitle)}</h2><p style="margin: 0">${e(t.contribute)}</p><div><a class="ba-site-button ba-site-button--primary ba-site-button--small" href="${REPO}#adding-a-package">${e(t.contributeCta)} ${ARROW}</a></div></div>
</div>
</section>
</div>`;
  return page(t, { path: t.root, otherPath: TEXTS[t.other].root, title: t.title, description: t.description, body });
}

function packagePage(t, data, p) {
  const own = data.elements.filter((el) => el.pkg === p.id);
  const first = own.find((el) => el.preview) ?? own[0];
  const fact = (label, value) => `<div><div class="ba-site-muted" style="font-size: 0.75rem">${e(label)}</div><strong>${e(value)}</strong></div>`;
  const kb = Math.ceil(p.download / 1024);
  const body = `<section class="ba-site-band--surface reg-top">
<div class="ba-site-wrap ba-site-stack" style="gap: 18px">
${searchForm(t)}
<p class="ba-site-muted" style="margin: 0; font-size: 0.875rem"><a href="${t.root}">${e(t.allPackages)}</a> / ${e(p.name[t.lang])}</p>
<div class="ba-site-split" style="align-items: flex-start; gap: 28px">
<div class="ba-site-stack" style="gap: 10px; flex: 999 1 560px">
<span class="ba-site-chip">${e(t.kinds[p.kind] ?? p.kind)}</span>
<h1 class="ba-site-title" style="font-size: clamp(2rem, 4vw, 2.5rem)">${e(p.name[t.lang])}</h1>
<p class="ba-site-lead">${e(p.description[t.lang])}</p>
<div class="reg-meta">${fact(t.version, p.latest)}${fact(t.needs, p.domusvox)}${fact(t.licence, p.licence)}${fact(t.network, p.network.length ? p.network.join(", ") : t.noNetwork)}${fact(t.checksum, t.checksumValue)}</div>
</div>
<div class="ba-site-stack" style="gap: 10px; flex: 1 1 260px">
<a class="ba-site-button ba-site-button--primary" href="${e(p.url)}">${e(t.zip)} (${kb} KB)</a>
<a class="ba-site-button" href="${REPO}/blob/main/packages/${e(p.id)}/CHANGELOG.md">${e(t.versions)}</a>
<p class="ba-site-muted" style="margin: 0; font-size: 0.875rem">${e(t.how[0])}</p>
</div>
</div>
</div>
</section>
${columns(t, {
  leftTitle: t.packagesTitle,
  left: packageList(t, data.packages, { current: p.id }),
  middleTitle: t.inPackage(own.length),
  tiles: own.map((el) => tile(t, el, null, el === first)).join(""),
  right: `<div data-detail>${detail(t, first, p, { showPackage: false })}</div>`,
})}`;
  const path = packageHref(t, p.id);
  return page(t, {
    path,
    otherPath: packageHref(TEXTS[t.other], p.id),
    title: `${p.name[t.lang]} · ${t.title}`,
    description: p.description[t.lang],
    body,
    data: `data-package="${e(p.id)}"`,
  });
}

/** Writes the pages, search.json and the assets into the site folder. */
export function writePages(site, catalog, dirs) {
  const data = siteData(catalog, dirs);
  const write = (path, text) => {
    mkdirSync(dirname(join(site, path)), { recursive: true });
    writeFileSync(join(site, path), text);
  };
  const strip = ["furniture_home:rocking_chair", "furniture_home:wood_stove", "electrical:chandelier", "building_services:heat_pump_outdoor", "garden:lantern_post", "solar:home_battery", "workshop:welder", "seasonal:window_decoration"]
    .map((id) => data.elements.find((el) => el.id === id && el.preview))
    .filter(Boolean);
  for (const t of Object.values(TEXTS)) {
    write(join(t.root, "index.html"), cataloguePage(t, data, strip));
    for (const p of data.packages) write(join(packageHref(t, p.id), "index.html"), packagePage(t, data, p));
  }
  for (const el of data.elements) {
    if (el.symbolSource) {
      mkdirSync(dirname(join(site, el.symbol)), { recursive: true });
      copyFileSync(el.symbolSource, join(site, el.symbol));
    }
  }
  const forBrowser = {
    packages: data.packages,
    elements: data.elements.map(({ symbolSource, ...rest }) => rest),
  };
  write("search.json", `${JSON.stringify(forBrowser)}\n`);
  const ui = dirname(require.resolve("@basis-app/ui/tokens.css"));
  for (const [from, to] of [
    [join(ui, "tokens.css"), "assets/ui/tokens.css"],
    [require.resolve("@basis-app/ui/parts.css"), "assets/ui/parts.css"],
    [require.resolve("@basis-app/ui/web.css"), "assets/ui/web.css"],
    [join(here, "registry.css"), "assets/registry.css"],
    [join(here, "registry.js"), "assets/registry.js"],
    [join(here, "render.mjs"), "assets/render.js"],
    [join(here, "logo.svg"), "assets/logo.svg"],
    [join(here, "favicon.svg"), "assets/favicon.svg"],
    [join(root, "packages/basis/symbols/door.svg"), "assets/plan-door.svg"],
  ]) {
    mkdirSync(dirname(join(site, to)), { recursive: true });
    copyFileSync(from, join(site, to));
  }
  return data;
}
