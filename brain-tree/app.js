// Brain Tree: the interface. Reads data.json (the sourced research), draws
// the stop you are on, and tells the stage what to light.

import { buildModel, REGION_COLORS } from "./models.js";
import { createScene } from "./scene.js";

const $ = id => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const TABS = [
  { id: "takeaway", label: "Takeaway" },
  { id: "new", label: "Parts" },
  { id: "research", label: "Research" },
];
const ORIGIN = {
  new: "new here",
  elaborated: "built on older parts",
  convergent: "evolved separately",
  engineered: "engineered, brain-inspired",
};
// plain names for the labels pinned to the model
const REGION_NAMES = {
  olfactory_bulb: "smell", pallium: "forebrain", neocortex: "neocortex", midbrain_tectum: "vision",
  cerebellum: "cerebellum", hindbrain: "hindbrain", diencephalon: "relay hub", nerve_cord: "nerve cord",
  cerebral_ganglia: "brain", optic_lobe: "optic lobe", mushroom_body: "mushroom body",
  central_complex: "compass", vertical_lobe: "memory lobe", nerve_net: "nerve net",
};
const MAPPED = { complete: "Fully mapped", partial: "Partly mapped", none: "Not mapped yet" };

let data, stops, guidedStops, sources, scene, model;
const HOME_TAB = "takeaway";
let journey = { parts: [], stops: {} };
let at = 0, tab = HOME_TAB, finaleDone = false, hintGone = false, finaleId = "";

// ---------- formatting ----------
function bigNumber(v) {
  if (v >= 1e9) return trim(v / 1e9) + " billion";
  if (v >= 1e6) return trim(v / 1e6) + " million";
  return Math.round(v).toLocaleString("en-US");
}
function trim(n) {
  return (n >= 100 ? Math.round(n) : n >= 10 ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100).toLocaleString("en-US");
}
function era(mya) {
  const v = mya >= 100 ? Math.round(mya / 10) * 10 : Math.round(mya);
  return "≈ " + v.toLocaleString("en-US") + " million years ago";
}
function commonName(stop, scientific) {
  const hit = stop.exemplars.find(e => e.scientific === scientific);
  return hit ? hit.common : scientific;
}
// The research file's wording, corrected for display where anatomy has a standard
// name. The file's own names stay as they are, because the models tag parts by them.
const SAY = { "Visual lobes": "Optic lobes" };
const say = name => SAY[name] || name;
const shortTitle = stop => stop.title.split(":")[0];
const powerOf = stop => (journey.stops[stop.id] || {}).power || shortTitle(stop);
const thumbOf = path => path.replace("illustrations/", "illustrations/thumbs/");

// Stops are walked in tree order. Optional side branches added later carry
// high order numbers, so they are slotted in beside their sister branches
// rather than after the last stop on the trail.
function sequence(all) {
  const base = all.filter(s => !isExtra(s)).sort((a, b) => a.order - b.order);
  all.filter(isExtra).sort((a, b) => a.order - b.order).forEach(x => {
    const before = journey.stops[x.id]?.visitBefore;
    const anchor = before ? base.findIndex(s => s.id === before) : -1;
    if (anchor >= 0) { base.splice(anchor, 0, x); return; }
    let i = -1;
    base.forEach((s, k) => { if (s.parent === x.parent && s.branch === "side") i = k; });
    if (i < 0) i = base.findIndex(s => s.id === x.parent);
    base.splice(i + 1, 0, x);
  });
  base.forEach((s, k) => { s.seq = k; });
  return base;
}
let trailLength = 0;
const isExtra = s => s.order >= trailLength;

function guidedNeighbor(index, direction) {
  for (let i = index + direction; i >= 0 && i < stops.length; i += direction) {
    if (!journey.stops[stops[i].id]?.detour) return i;
  }
  return index;
}

function showsRecord(stop, record) {
  const entry = journey.stops[stop.id];
  return !entry?.omitRecords?.includes(record.name || record.claim)
    && !entry?.omitSpecies?.includes(record.species || record.scientific);
}

function headline(stop) {
  if (stop.id === "mammal-radiations") return null;
  const withValue = stop.neuron_counts.find(n => showsRecord(stop, n) && n.value != null);
  if (withValue) return withValue;
  return stop.neuron_counts.find(n => showsRecord(stop, n) && n.estimate_text) || null;
}

// ---------- the stop ----------
function featuredFor(stop) {
  const structs = new Set(stop.structures.map(s => s.name));
  const tagged = new Set(model.parts.map(p => p.struct).concat(model.beads.map(b => b.struct)).filter(Boolean));
  const regions = new Set();
  stop.structures.forEach(s => {
    if (!tagged.has(s.name) && s.region !== "other" && s.region !== "cellular") regions.add(s.region);
  });
  return { structs, regions };
}
function focusFor(structure) {
  if (!structure) return null;
  const all = model.parts.concat(model.beads);
  if (all.some(p => p.struct === structure.name)) return { struct: structure.name, region: structure.region, byRegion: false };
  // nothing drawn for it: leave the model as it is rather than dim everything
  if (!all.some(p => p.region === structure.region)) return null;
  return { struct: structure.name, region: structure.region, byRegion: true };
}

// ---------- real anatomy, where a stop has it ----------
const realIds = new Set(), realCache = {};
function loadReal(id) {
  if (!realIds.has(id) || !scene) return null;
  if (!realCache[id]) {
    realCache[id] = { ready: false };
    realCache[id].promise = Promise.all([
      fetch(`meshes/${id}.json`).then(r => r.json()),
      fetch(`meshes/${id}.bin`).then(r => r.arrayBuffer()),
    ]).then(([man, buf]) => { Object.assign(realCache[id], { man, buf, ready: true }); })
      .catch(() => { realIds.delete(id); });
  }
  return realCache[id];
}
// stand-ins so labels, focus and tagging treat a real mesh like a schematic
function realModel(man) {
  const parts = man.chunks.map(c => ({ key: c.name, region: c.region, struct: c.struct || null, label: c.label,
    inner: !!c.inner, ghost: false, p: c.centre, s: [c.radius, c.radius, c.radius] }));
  Object.keys(man.group_structs || {}).concat(Object.keys(man.chunk_structs || {})).forEach(k =>
    parts.push({ key: k, region: "neocortex", struct: k, inner: true, ghost: false, p: [0, 0, 0], s: [0, 0, 0] }));
  if (man.emphasis && man.emphasis.centre) {
    parts.push({ key: "emphasis", region: "central_complex", struct: null, label: man.emphasis.label, inner: false,
      ghost: false, p: man.emphasis.centre, s: [0.14, 0.14, 0.14], first: true });
  }
  return { parts, beads: [], yaw: man.view.yaw, pitch: man.view.pitch, real: man };
}
function stage(stop, instant) {
  const note = $("comparison-stage");
  const view = journey.stops[stop.id]?.evidenceView;
  note.hidden = !view;
  if (view) {
    note.innerHTML = `<p>${esc(stop.exemplars.map(e => e.common).join(" · "))}</p>
      <a class="bt-pill" href="${esc(view.url)}" target="_blank" rel="noopener">${esc(view.label)} ↗</a>`;
  }
  $("hint").hidden = !!view;
  const r = loadReal(stop.id);
  if (r && r.ready) {
    model = realModel(r.man);
    scene.setModel({ parts: [], beads: [], yaw: model.yaw, pitch: model.pitch }, instant);
    scene.setReal(stop.id, r.man, r.buf);
  } else {
    model = view ? { parts: [], beads: [], limbs: [], yaw: 0, pitch: 0 } : buildModel(stop.id);
    if (scene) { scene.setReal(null); scene.setModel(model, instant); }
    if (r) r.promise.then(() => { if (r.ready && stops[at] === stop) { stage(stop, false); syncFocus(); } });
  }
  if (scene) scene.setFeatured(featuredFor(stop));
  $("kind").textContent = view ? "" : stop.id === "mammal-radiations" ? "Egyptian fruit bat · schematic"
    : model.real ? "Anatomical reconstruction" : "Schematic · enlarged to fit";
  setLabels();
}

function go(i, instant) {
  i = Math.max(0, Math.min(stops.length - 1, i));
  const moved = i !== at;
  at = i;
  const stop = stops[at];
  stage(stop, instant);
  if (stops[at + 1]) loadReal(stops[at + 1].id);   // have the next one waiting
  const routeIndex = guidedStops.indexOf(stop);
  const progressIndex = routeIndex >= 0 ? routeIndex : guidedStops.indexOf(stops[guidedNeighbor(at, -1)]);
  document.documentElement.style.setProperty("--bt-progress", (progressIndex / Math.max(1, guidedStops.length - 1)).toFixed(3));
  document.body.dataset.stop = stop.id;

  const head = $("head");
  head.classList.remove("is-in");
  void head.offsetWidth;
  head.classList.add("is-in");
  const j = journey.stops[stop.id] || {};
  const partAt = journey.parts.findIndex(p => p.id === j.part);
  $("era").textContent = j.detour ? "Optional branch" : partAt < 0 ? "" : `Part ${partAt + 1} of ${journey.parts.length} · ${journey.parts[partAt].title}`;
  $("title").textContent = powerOf(stop);
  const split = journey.stops[stop.id]?.datedSplit;
  $("group").textContent = split ? split + " · " + era(stop.diverged_mya.value)
    : shortTitle(stop) + " · " + (stop.era_text || era(stop.diverged_mya.value)).replace("≈ ", "").replace(/^B/, "b");
  $("peek-text").textContent = "See the takeaway and anatomy";
  closePlate();
  $("who").innerHTML = stop.exemplars.map((e, i) => !showsRecord(stop, e) ? "" : e.illustration
    ? `<button type="button" class="bt-thumb" data-plate="${i}" aria-label="Show the ${esc(e.common)}">
        <img src="${esc(thumbOf(e.illustration.path))}" alt="" loading="lazy" decoding="async"><span>${esc(e.common)}</span></button>`
    : `<span class="bt-thumb bt-thumb-text"><span>${esc(e.common)}</span></span>`).join("");
  $("who").scrollLeft = 0;

  drawCount(stop, instant || !moved);
  if (moved) tab = HOME_TAB;
  drawTabs();
  drawCards(stop);

  $("prev").disabled = guidedNeighbor(at, -1) === at;
  $("next").disabled = guidedNeighbor(at, 1) === at;
  const rail = $("rail");
  if (rail.holobar) rail.holobar.step = progressIndex + 1;
  if (location.hash.slice(1) !== stop.id) history.replaceState(null, "", "#" + stop.id);
  document.title = powerOf(stop) + " · Brain Tree";

  if (stop.id === finaleId && !finaleDone && moved && !instant && window.holoburst) {
    finaleDone = true;
    setTimeout(() => window.holoburst("default", 2), 650);
  }
}

let countRaf = 0;
function drawCount(stop, instant) {
  const h = headline(stop), n = $("count-n"), u = $("count-u");
  cancelAnimationFrame(countRaf);
  if (!h || h.value == null) {
    n.textContent = h && /few thousand/.test(h.estimate_text || "") ? "a few thousand" : "";
    u.textContent = h && /few thousand/.test(h.estimate_text || "") ? "neurons · frog hatchling nervous system" : "";
    return;
  }
  u.textContent = stop.id === "jawed-fish" && h.species === "Danio rerio"
    ? "neurons · larval zebrafish brain" : h.unit || "neurons";
  const approx = h.estimate_text || h.value >= 1e6 ? "≈ " : "";
  if (instant || reduced || h.value === 0) { n.textContent = approx + bigNumber(h.value); return; }
  const t0 = performance.now(), dur = 900, top = Math.log10(h.value + 1);
  (function step(now) {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    n.textContent = approx + bigNumber(k === 1 ? h.value : Math.pow(10, top * e) - 1);
    if (k < 1) countRaf = requestAnimationFrame(step);
  })(t0);
}
// where the number came from, and how many digits long it is
function countNote(stop) {
  const h = headline(stop);
  if (!h) return "";
  if (h.value == null) return h.estimate_text ? `<p class="bt-fine">${esc(h.estimate_text)}</p>` : "";
  const digits = h.value > 0 ? Math.floor(Math.log10(h.value)) + 1 : 0;
  const where = (h.region || "").trim();
  return `<div class="bt-scale" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i${i < digits ? ' class="on"' : ""} style="--i:${i}"></i>`).join("")}</div>
    <p class="bt-fine">${esc(bigNumber(h.value))} ${esc(h.unit || "neurons")}: ${esc(commonName(stop, h.species))}${where ? ", " + esc(where) : ""}.</p>`;
}

function drawTabs() {
  $("tabs").innerHTML = TABS.map(t =>
    `<button type="button" role="tab" class="bt-tab" data-tab="${t.id}" aria-selected="${t.id === tab}">${t.label}</button>`).join("");
}

function conf(c) {
  return c === "disputed" ? '<span class="bt-conf bt-conf-d">scientists disagree</span>' : "";
}
function dot(region) {
  return `<i class="bt-dot" style="--c:${REGION_COLORS[region] || "#cfe"}"></i>`;
}

function prefrontalComparison() {
  const samples = [["Rhesus macaques", 5], ["Chimpanzees", 7], ["Humans", 12]];
  const rows = samples.map(([label, percent]) => `<div class="bt-mass-row">${label} · ${percent}%
    <span class="bt-mass-track" aria-hidden="true"><span style="width:${percent}%"></span></span></div>`).join("");
  return `<details><summary>Compare the three MRI samples</summary>
    <p class="bt-fine">Share of cortical white matter beneath the prefrontal cortex</p>${rows}
    <p class="bt-fine">Each track represents 100% of cortical white matter.</p></details>`;
}

function massComparison(stop) {
  if (!["jawed-fish", "onto-land"].includes(stop.id)) return "";
  const specimens = [
    ["jawed-fish", "Danio rerio", "Zebrafish · 100 days"],
    ["onto-land", "Xenopus laevis", "Adult African clawed frog"],
  ];
  const measurements = specimens.map(([id, species, label]) => ({
    label, record: stops.find(s => s.id === id)?.brain_dimensions?.find(r =>
      r.species === species && r.region.toLowerCase() === "whole brain" && typeof r.mass_g === "number")
  }));
  if (measurements.some(m => !m.record)) return "";
  const max = Math.max(...measurements.map(m => m.record.mass_g));
  const rows = measurements.map(({label, record}) => `<div class="bt-mass-row">
    <span>${esc(label)} · <a href="${esc(record.url)}" target="_blank" rel="noopener">≈ ${Math.round(record.mass_g * 1000)} mg</a></span>
    <span class="bt-mass-track" aria-hidden="true"><span style="width:${record.mass_g / max * 100}%"></span></span>
  </div>`).join("");
  return `<details><summary>Compare measured brain sizes</summary>
    <p class="bt-fine">Whole-brain mass in two published samples</p>${rows}
    <p class="bt-fine">The bars share a mass scale. The 3D schematics use their own display sizes.</p>
  </details>`;
}

function cardsFor(stop) {
  if (tab === HOME_TAB) {
    const entry = journey.stops[stop.id];
    const links = (entry?.source_ids || []).map(id => sources.find(s => s.id === id))
      .filter(Boolean).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.citation)}</a></li>`).join("");
    return [`<article class="holopanel bt-card bt-card-story">
      <p class="bt-lede">${esc(entry?.takeaway || stop.summary)}</p>
      ${massComparison(stop)}
      ${entry?.prefrontalComparison ? prefrontalComparison() : ""}
      ${entry?.comparison ? `<p class="bt-fine">${esc(entry.comparison)}</p>` : ""}
      ${stop.id === "silicon-brains" ? `<p><a class="bt-link" href="./ai/">Open the AI lab ↗</a></p>` : ""}
      ${stop.id === "early-mammals" ? `<p><a class="bt-link" href="./mouse/">Explore the mouse brain ↗</a></p>` : ""}
      ${links ? `<details><summary>Evidence for this takeaway</summary><ul>${links}</ul></details>` : ""}
    </article>`];
  }
  if (tab === "new") {
    const preferred = journey.stops[stop.id]?.partsFirst || [];
    const rank = name => preferred.includes(name) ? preferred.indexOf(name) : preferred.length;
    return stop.structures.map((s, i) => ({s, i})).filter(({s}) => showsRecord(stop, s))
      .sort((a, b) => rank(a.s.name) - rank(b.s.name)).map(({s, i}) => `<article class="holopanel bt-card" data-struct="${i}">
      <h3>${dot(s.region)}${esc(say(s.name))}</h3>
      <p>${esc(s.description)}</p>
      ${s.origin_scope ? `<details><summary>Evolution and evidence</summary><p>${esc(s.origin_scope)}</p></details>` : ""}
      <p class="bt-tags">${s.origin ? `<span class="bt-tag bt-tag-${s.origin}">${ORIGIN[s.origin]}</span>` : `<span class="bt-tag">origin unknown</span>`}${conf(s.confidence)}</p>
    </article>`);
  }
  const sections = [];
  function section(label, html) {
    if (html) sections.push(`<details><summary>${esc(label)}</summary>${html}</details>`);
  }
  section("Experiments", stop.abilities.filter(a => showsRecord(stop, a)).map(a => `<p><b>${esc(a.name)}</b><br>${esc(a.description)} ${conf(a.confidence)}</p>`).join(""));
  section("Debates and exceptions", stop.nuances.filter(n => showsRecord(stop, n)).map(n => `<p><b>${esc(n.claim)}</b><br>${esc(n.reality)}</p>`).join(""));
  const c = stop.connectome;
  section("Wiring diagrams", `<p>${esc(c.description || MAPPED[c.status] || "Mapping status unclear")}</p>` +
    (c.projects || []).map(p => `<p><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)} ${p.year || ""}</a></p>`).join(""));
  if (stop.open_question?.text) section("Open question", `<p>${esc(stop.open_question.text)}</p>`);
  const d = stop.diverged_mya;
  const date = stop.era_note || (d ? `${d.node}, ${Math.round(d.min)} to ${Math.round(d.max)} million years ago.` : "");
  section("Dates and measurements", `<p>${esc(date)}</p>${countNote(stop)}`);
  return [`<article class="holopanel bt-card bt-card-story">${sections.join("")}</article>`];
}

function drawCards(stop) {
  const box = $("cards");
  const list = cardsFor(stop);
  box.innerHTML = list.join("") || `<article class="holopanel bt-card"><p>Nothing recorded here yet.</p></article>`;
  box.dataset.count = list.length;
  box.scrollLeft = 0;
  box.querySelectorAll(".bt-card").forEach((c, i) => c.style.setProperty("--i", i));
  syncFocus();
}

// The story sheet. Closed, the model has the screen; open, the cards come up.
let sheetOpen = false;
function setOpen(v) {
  if (matchMedia("(min-width: 900px)").matches) v = true;
  sheetOpen = v;
  document.body.classList.toggle("sheet-open", v);
  $("grip").setAttribute("aria-expanded", v);
  $("grip").setAttribute("aria-label", v ? "Hide the story" : "Show the story");
  if (v) requestAnimationFrame(syncFocus);
  else if (scene) { scene.setFocus(null); document.body.classList.remove("is-focused"); }
}

// whichever card sits in the middle of the carousel lights its part
function syncFocus() {
  if (!scene) return;
  const box = $("cards"), stop = stops[at];
  const cards = [...box.querySelectorAll(".bt-card")];
  if (!cards.length || !sheetOpen) return;
  const mid = box.getBoundingClientRect().left + box.clientWidth / 2;
  let best = cards[0], bd = 1e9;
  cards.forEach(c => {
    const r = c.getBoundingClientRect(), d = Math.abs((r.left + r.right) / 2 - mid);
    if (d < bd) { bd = d; best = c; }
  });
  cards.forEach(c => c.classList.toggle("is-on", c === best));
  const idx = best.dataset.struct;
  const f = idx != null ? focusFor(stop.structures[+idx]) : null;
  // a power points at its part without taking the brain apart; the Parts tab does the dissection
  if (f) f.soft = tab !== "new";
  scene.setFocus(f);
  document.body.classList.toggle("is-focused", !!f && !f.soft);
}

// A few plain-language labels pinned to the model, so the shapes read as
// parts of a nervous system. One per region, biggest regions first.
let labels = [];
function setLabels() {
  const seen = new Set(), picks = [];
  const nameOf = o => o.label || REGION_NAMES[o.region];
  model.parts.filter(p => !p.ghost && !p.inner && nameOf(p) && p.s[0] * p.s[1] > 0.012)
    .sort((a, b) => (b.first ? 9 : b.s[0] * b.s[1]) - (a.first ? 9 : a.s[0] * a.s[1]))
    .forEach(p => {
      const name = nameOf(p);
      // for a left and right pair, label the one facing the viewer
      if (seen.has(name) || (p.p[2] < -0.02 && model.parts.some(q => nameOf(q) === name && q.p[2] > 0.02))) return;
      seen.add(name);
      picks.push({ name, region: p.region, x: p.p[0], y: p.p[1], z: p.p[2], r: p.s[1] });
    });
  // a net or a cord made of beads gets a label partway along it
  const groups = {};
  model.beads.forEach(b => { if (!b.nofit && nameOf(b)) (groups[nameOf(b)] = groups[nameOf(b)] || []).push(b); });
  Object.keys(groups).forEach(name => {
    if (seen.has(name) || groups[name].length < 30) return;
    const list = groups[name], m = list[Math.floor(list.length * 0.3)];
    picks.push({ name, region: m.region, x: m.x, y: m.y, z: m.z, r: 0.05 });
  });
  labels = picks.slice(0, matchMedia("(max-width: 600px)").matches ? 3 : 5);
  $("labels").innerHTML = labels.map(l =>
    `<span class="bt-label" style="--c:${REGION_COLORS[l.region]}">${esc(l.name)}</span>`).join("");
  $("labels").classList.remove("is-in");
  clearTimeout(setLabels.t);
  setLabels.t = setTimeout(() => $("labels").classList.add("is-in"), 700);
}
function placeLabels() {
  requestAnimationFrame(placeLabels);
  if (!scene || !labels.length || document.hidden) return;
  const els = $("labels").children;
  const pts = labels.map(l => scene.toScreen(l.x, l.y, l.z));
  const bounds = $("frame").getBoundingClientRect();
  // small parts get a label beside them on a stem, alternating above and
  // below from left to right; a big part carries its label on itself
  const order = pts.map((p, i) => i).sort((a, b) => pts[a].x - pts[b].x);
  const placed = [];
  order.forEach((i, k) => {
    const p = pts[i], rpx = labels[i].r * p.unit, big = rpx > 36;
    const up = k % 2 === 0;
    let dy = big ? (up ? -rpx * 0.35 : rpx * 0.35) : (up ? -(rpx + 16) : rpx + 16);
    let y = p.y + dy;
    const w = els[i].offsetWidth || 80;
    placed.forEach(q => { if (Math.abs(q.x - p.x) < (q.w + w) / 2 + 6 && Math.abs(q.y - y) < 24) y += (up ? -26 : 26); });
    const x = Math.max(bounds.left + w / 2 + 6, Math.min(p.x, bounds.right - w / 2 - 6));
    y = Math.max(bounds.top + 30, Math.min(y, bounds.bottom - 20));
    placed.push({ x, y, w });
    els[i].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    els[i].dataset.side = big ? "on" : up ? "up" : "down";
    els[i].style.setProperty("--stem", Math.max(4, Math.abs(y - p.y) - rpx * 0.5 - 10).toFixed(0) + "px");
  });
}

// the species plates: tap a thumbnail and the animal takes the stage
let plateOn = -1;
function openPlate(i) {
  const e = stops[at].exemplars[i];
  if (!e || !e.illustration) return;
  if (plateOn === i) return closePlate();
  plateOn = i;
  const img = $("plate-img");
  img.classList.remove("is-in");
  img.onload = () => img.classList.add("is-in");
  img.src = e.illustration.path;
  img.alt = e.common + ", " + e.scientific;
  $("plate-cap").innerHTML = `<b>${esc(e.common)}</b> <i>${esc(e.scientific)}</i><small>${esc(e.illustration.medium || "Illustration")}</small>`;
  $("plate").hidden = false;
  document.body.classList.add("plate-open");
  if (scene) scene.setActive(false);
  $("who").querySelectorAll(".bt-thumb").forEach(t => t.classList.toggle("is-on", +t.dataset.plate === i));
}
function closePlate() {
  if (plateOn < 0) return;
  plateOn = -1;
  $("plate").hidden = true;
  document.body.classList.remove("plate-open");
  if (scene) scene.setActive(true);
  $("who").querySelectorAll(".bt-thumb").forEach(t => t.classList.remove("is-on"));
}

function pickTab(id) {
  tab = id;
  drawTabs();
  drawCards(stops[at]);
}

// tapping a part on the model opens its card
function onPick(hit) {
  if (!hintGone) { hintGone = true; $("hint").classList.add("is-gone"); }
  if (plateOn >= 0) return closePlate();
  if (!hit) { if (tab !== HOME_TAB) pickTab(HOME_TAB); else setOpen(false); return; }
  const stop = stops[at];
  let i = hit.struct ? stop.structures.findIndex(s => s.name === hit.struct) : -1;
  if (i < 0 && !model.real) i = stop.structures.findIndex(s => s.region === hit.region);
  if (i < 0 || !showsRecord(stop, stop.structures[i])) return;
  setOpen(true);
  if (tab !== "new") pickTab("new");
  const card = $("cards").querySelector(`[data-struct="${i}"]`);
  if (card) card.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "center", block: "nearest" });
}

// ---------- the tree sheet ----------
function drawTree() {
  const byId = Object.fromEntries(stops.map(s => [s.id, s]));
  const main = new Set();
  for (let s = stops[stops.length - 1]; s; s = byId[s.parent]) main.add(s.id);
  // the trail runs up the left and every side branch steps out to the right
  const col = {};
  stops.forEach(s => { col[s.id] = main.has(s.id) ? 0 : main.has(s.parent) ? 1 : col[s.parent]; });
  const W = 340, rowH = 50, H = stops.length * rowH + 24, x0 = 26, dx = 96;
  const X = s => x0 + col[s.id] * dx;
  const Y = s => H - 30 - s.seq * rowH;
  let paths = "", nodes = "";
  stops.forEach(s => {
    const p = byId[s.parent];
    if (p) {
      const x1 = X(p), y1 = Y(p), x2 = X(s), y2 = Y(s);
      paths += `<path d="M${x1} ${y1} C${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2 + 14}, ${x2} ${y2}" class="${main.has(s.id) ? "trunk" : "twig"}"/>`;
    }
  });
  stops.forEach(s => {
    const x = X(s), y = Y(s), anchor = "start", tx = x + 16;
    nodes += `<g class="bt-node${s.seq === at ? " is-here" : ""}" data-go="${s.seq}" tabindex="0" role="button" aria-label="${esc(powerOf(s))}, ${esc(shortTitle(s))}">
      <circle cx="${x}" cy="${y}" r="20" class="hit"/><circle cx="${x}" cy="${y}" r="${s.seq === at ? 9 : 6.5}" class="pip"/>
      <text x="${tx}" y="${y - 2}" text-anchor="${anchor}">${esc(powerOf(s))}</text>
      <text x="${tx}" y="${y + 12}" text-anchor="${anchor}" class="sub">${esc(shortTitle(s).toLowerCase())}${journey.stops[s.id]?.detour ? " · optional" : ""}</text></g>`;
  });
  $("tree").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Branching tree of the stops">
    <defs><linearGradient id="bt-grad" gradientUnits="userSpaceOnUse" x1="0" y1="${H}" x2="0" y2="0">
      <stop offset="0" stop-color="#5fe6d2"/><stop offset=".45" stop-color="#8fe38a"/>
      <stop offset=".75" stop-color="#ffd166"/><stop offset="1" stop-color="#ff8fbf"/></linearGradient></defs>
    ${paths}${nodes}</svg>`;
}

function drawSources() {
  const stop = stops[at], ids = new Set();
  (function walk(o) {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o.source_ids)) o.source_ids.forEach(i => ids.add(i));
    if (o.source_id) ids.add(o.source_id);
    Object.values(o).forEach(walk);
  })({ ...stop, structures: stop.structures.filter(r => showsRecord(stop, r)),
    abilities: stop.abilities.filter(r => showsRecord(stop, r)), nuances: stop.nuances.filter(r => showsRecord(stop, r)),
    references: (stop.references || []).filter(r => showsRecord(stop, r)),
    brain_dimensions: (stop.brain_dimensions || []).filter(r => showsRecord(stop, r)),
    neuron_counts: stop.neuron_counts.filter(r => showsRecord(stop, r)) });
  (journey.stops[stop.id]?.source_ids || []).forEach(id => ids.add(id));
  (journey.stops[stop.id]?.omitSources || []).forEach(id => ids.delete(id));
  const byId = Object.fromEntries(sources.map(s => [s.id, s]));
  const list = [...ids].map(i => byId[i]).filter(Boolean).sort((a, b) => a.citation.localeCompare(b.citation));
  $("src-note").textContent = `${list.length} papers behind “${powerOf(stop)}” (${shortTitle(stop).toLowerCase()}).`;
  const refs = (stop.references || []).filter(r => showsRecord(stop, r));
  $("refs-h").hidden = !refs.length;
  const credits = model.real ? model.real.credits : [];
  $("model-h").hidden = !credits.length;
  $("model-credits").innerHTML = credits.map(c => `<li>${esc(c)}</li>`).join("");
  $("refs").innerHTML = refs.map(r => `<li><b>${esc(r.figure)}</b>, ${esc(r.species)}: ${esc(r.shows)} ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">paper</a>` : ""}</li>`).join("");
  $("sources").innerHTML = list.map(s => {
    const href = s.doi ? "https://doi.org/" + s.doi : s.url;
    return `<li>${esc(s.citation)} ${href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${s.doi ? "doi" : "link"}</a>` : ""}</li>`;
  }).join("");
}

// ---------- wiring ----------
function measure() {
  if (!scene) return;
  const f = $("frame").getBoundingClientRect();
  scene.resize();
  scene.setFrame({ cx: f.left + f.width / 2, cy: f.top + f.height / 2, size: Math.min(f.width * 0.96, f.height * 1.02) });
}

async function start() {
  const res = await fetch("data.json");
  data = await res.json();
  // the silicon epilogue lives in its own file, apart from the animal research
  try {
    const extra = await (await fetch("silicon.json")).json();
    data.stops = data.stops.concat(extra.stops);
    data.sources = data.sources.concat(extra.sources);
  } catch (e) { /* the animal trail stands on its own */ }
  try { journey = await (await fetch("journey.json")).json(); } catch (e) { /* stops keep their plain names */ }
  trailLength = Math.max(...data.stops.filter(s => s.branch === "trunk").map(s => s.order)) + 1;
  finaleId = data.stops.filter(s => s.branch === "trunk").sort((a, b) => b.order - a.order)[0].id;
  stops = sequence(data.stops.slice());
  guidedStops = stops.filter(s => !journey.stops[s.id]?.detour);
  sources = data.sources;

  scene = createScene($("stage"), { reduced, onPick });
  try { (await (await fetch("meshes/index.json")).json()).forEach(id => realIds.add(id)); } catch (e) { /* schematics only */ }
  if (!scene) document.body.classList.add("no-webgl");

  const rail = $("rail");
  rail.setAttribute("data-steps", guidedStops.length);
  rail.addEventListener("holobar:change", e => {
    const n = (e.detail && e.detail.step) || +rail.getAttribute("data-step");
    const target = guidedStops[n - 1];
    if (target && target.seq !== at) go(target.seq);
  });

  $("prev").addEventListener("click", () => go(guidedNeighbor(at, -1)));
  $("next").addEventListener("click", () => go(guidedNeighbor(at, 1)));
  $("tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-tab]");
    if (b) pickTab(b.dataset.tab);
  });
  let scrollT = 0;
  $("cards").addEventListener("scroll", () => {
    cancelAnimationFrame(scrollT);
    scrollT = requestAnimationFrame(syncFocus);
  }, { passive: true });
  $("cards").addEventListener("click", e => {
    const c = e.target.closest(".bt-card");
    if (!c || e.target.closest("a, details")) return;
    c.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "center", block: "nearest" });
    if (c.dataset.struct != null && scene) scene.kick(stops[at].structures[+c.dataset.struct].name);
  });

  $("who").addEventListener("click", e => {
    const t = e.target.closest("[data-plate]");
    if (t) openPlate(+t.dataset.plate);
  });
  $("plate").addEventListener("click", closePlate);

  // swipe the title block sideways to change stop
  let sx = null, sy = 0;
  const info = $("head");
  info.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; });
  info.addEventListener("pointerup", e => {
    if (sx == null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) go(guidedNeighbor(at, dx < 0 ? 1 : -1));
    else if (Math.abs(dy) > 30) setOpen(dy < 0);
  });
  $("grip").addEventListener("click", () => setOpen(!sheetOpen));
  $("peek").addEventListener("click", () => setOpen(true));
  matchMedia("(min-width: 900px)").addEventListener("change", () => setOpen(sheetOpen));

  document.addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest(".holobar, dialog, .bt-cards")) return;
    if (e.key === "ArrowRight") go(guidedNeighbor(at, 1));
    else if (e.key === "ArrowLeft") go(guidedNeighbor(at, -1));
  });

  const groups = [
    ["Before neurons", "before-neurons"], ["Nerve nets", "nerve-nets"],
    ["Insects and cephalopods", "arthropod-brains"], ["Fish", "jawed-fish"],
    ["Amphibians", "onto-land"], ["Reptiles and birds", "reptiles"],
    ["Mammals", "early-mammals"], ["Primate relatives", "tree-shrews"],
    ["Primates", "lemurs"], ["Humans", "primates-and-humans"],
  ];
  const picker = $("group-jump");
  for (const [label, id] of groups) {
    if (stops.some(s => s.id === id)) picker.add(new Option(label, id));
  }
  picker.addEventListener("change", () => {
    const target = stops.find(s => s.id === picker.value);
    if (target) { $("tree-sheet").close(); go(target.seq); }
    picker.value = "";
  });
  $("open-tree").addEventListener("click", () => { drawTree(); $("tree-sheet").showModal(); });
  $("open-sources").addEventListener("click", () => { drawSources(); $("sources-sheet").showModal(); });
  $("tree").addEventListener("click", e => {
    const g = e.target.closest("[data-go]");
    if (g) { $("tree-sheet").close(); go(+g.dataset.go); }
  });
  $("tree").addEventListener("keydown", e => {
    const g = e.target.closest("[data-go]");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); $("tree-sheet").close(); go(+g.dataset.go); }
  });
  document.querySelectorAll("dialog.bt-sheet").forEach(d => {
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  });

  window.addEventListener("hashchange", () => {
    const i = stops.findIndex(s => s.id === location.hash.slice(1));
    if (i >= 0 && i !== at) go(i);
  });
  new ResizeObserver(measure).observe($("frame"));
  window.addEventListener("resize", measure);

  const first = stops.findIndex(s => s.id === location.hash.slice(1));
  at = -1;
  go(first >= 0 ? first : 0, true);
  setOpen(false);
  // a first visit opens on the premise; a shared link goes straight to its stop
  if (first < 0 && journey.tagline) {
    $("intro-h").textContent = journey.tagline;
    $("intro-p").textContent = journey.intro;
    $("intro").hidden = false;
    document.body.classList.add("has-intro");
    const begin = () => { document.body.classList.remove("has-intro"); setTimeout(() => { $("intro").hidden = true; }, 700); };
    $("start").addEventListener("click", begin);
    $("intro").addEventListener("click", e => { if (e.target === $("intro")) begin(); });
  }
  measure();
  placeLabels();
  document.body.classList.add("is-ready");
}

// hologram.js builds the step rail on load, and is deferred; wait for it
if (document.readyState === "complete") start();
else window.addEventListener("load", start);
