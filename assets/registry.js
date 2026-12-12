// The search and the chosen element on registry.domusvox.de. Without JavaScript the pages still
// list every package; with it, ?q= shows the three columns under the search, and a click on a
// tile shows that element on the right. Draws with the same functions as the build.
import { TEXTS, columns, detail, find, packageList, tile } from "./render.js";

const t = TEXTS[document.body.dataset.lang] ?? TEXTS.en;
let data;

async function load() {
  data ??= await fetch("/search.json").then((r) => r.json());
  return data;
}

function byId(id) {
  return data.elements.find((el) => el.id === id);
}

function pkgOf(el) {
  return data.packages.find((p) => p.id === el.pkg);
}

/** Tile clicks inside `root` choose the element shown in its [data-detail]. */
function wire(root, showPackage) {
  root.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-element]");
    if (!button) return;
    await load();
    const el = byId(button.dataset.element);
    const target = root.querySelector("[data-detail]");
    if (!el || !target) return;
    for (const b of root.querySelectorAll("[data-element]")) b.setAttribute("aria-pressed", String(b === button));
    target.innerHTML = detail(t, el, pkgOf(el), { showPackage });
    if (window.matchMedia("(max-width: 999px)").matches) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

async function search(query) {
  const results = document.querySelector("[data-results]");
  const catalogue = document.querySelector("[data-catalogue]");
  const line = document.querySelector("[data-result-line]");
  if (!results || !catalogue || !line) return;
  if (!query.trim()) {
    results.hidden = true;
    results.innerHTML = "";
    catalogue.hidden = false;
    line.hidden = true;
    return;
  }
  await load();
  const hits = find(data.elements, data.packages, query);
  const counts = new Map();
  for (const el of hits) counts.set(el.pkg, (counts.get(el.pkg) ?? 0) + 1);
  line.hidden = false;
  const clear = `<a href="${t.root}">${escape(t.clear)}</a>`;
  line.innerHTML = `${escape(hits.length ? t.hits(hits.length, counts.size, query) : t.none(query))} · ${clear}`;
  if (!hits.length) {
    results.hidden = true;
    catalogue.hidden = false;
    return;
  }
  const first = hits.find((el) => el.preview) ?? hits[0];
  results.innerHTML = columns(t, {
    leftTitle: t.withHits,
    left: packageList(t, data.packages, { counts }),
    leftNote: t.clickHint,
    middleTitle: t.matching,
    tiles: hits.map((el) => tile(t, el, pkgOf(el), el === first)).join(""),
    right: `<div data-detail>${detail(t, first, pkgOf(first), { showPackage: true })}</div>`,
  });
  results.hidden = false;
  catalogue.hidden = true;
}

function escape(text) {
  const span = document.createElement("span");
  span.textContent = text;
  return span.innerHTML;
}

const form = document.querySelector(".ba-site-search");
const input = form?.querySelector("input[name=q]");
const results = document.querySelector("[data-results]");

if (results) {
  // The catalogue: search in place, keep the query in the address.
  wire(results, true);
  const query = new URLSearchParams(location.search).get("q") ?? "";
  if (input) input.value = query;
  search(query);
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = input.value;
    const url = new URL(location.href);
    if (q.trim()) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    history.pushState(null, "", url);
    search(q);
  });
  window.addEventListener("popstate", () => {
    const q = new URLSearchParams(location.search).get("q") ?? "";
    if (input) input.value = q;
    search(q);
  });
} else if (document.body.dataset.package) {
  // A package page: the search goes to the catalogue; tiles choose the element on the right.
  const columnsRoot = document.querySelector(".ba-site-columns");
  if (columnsRoot) wire(columnsRoot, false);
}
