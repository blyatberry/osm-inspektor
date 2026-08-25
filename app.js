/* OSM Objekt-Inspektor – Tap auf die Karte -> alle OSM-Objekte + Tags an dieser Stelle. */

/* ---------------------------------------------------------------- Karte */
const START = (() => {
  const h = location.hash.match(/^#(-?[\d.]+)\/(-?[\d.]+)\/(-?[\d.]+)$/);   // #zoom/lat/lon
  if (h) return { zoom: +h[1], lat: +h[2], lon: +h[3] };
  try { const s = JSON.parse(localStorage.getItem('osmview')); if (s) return s; } catch {}
  return { zoom: 17, lat: 52.5163, lon: 13.3777 };                          // Brandenburger Tor
})();

const map = L.map('map', { zoomControl: false, tap: true })
  .setView([START.lat, START.lon], START.zoom);
L.control.zoom({ position: 'bottomright' }).addTo(map);
L.control.scale({ imperial: false, position: 'bottomright' }).addTo(map);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende'
}).addTo(map);

map.on('moveend', () => {
  const c = map.getCenter(), z = map.getZoom();
  const s = { zoom: z, lat: +c.lat.toFixed(6), lon: +c.lng.toFixed(6) };
  localStorage.setItem('osmview', JSON.stringify(s));
  history.replaceState(null, '', `#${s.zoom}/${s.lat}/${s.lon}`);
});

/* ------------------------------------------------------------- Geometrie */
const R_EARTH = 6371008.8, RAD = Math.PI / 180;

function haversine(a, b) {
  const dLat = (b[0] - a[0]) * RAD, dLon = (b[1] - a[1]) * RAD;
  const s = Math.sin(dLat / 2) ** 2 +
            Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * R_EARTH * Math.asin(Math.sqrt(s));
}
/* lokale, metrische Projektion um lat0 – für Flächen/Abstände auf kleinem Raum genau genug */
const proj = (lat0) => (p) => [ p[1] * RAD * Math.cos(lat0 * RAD) * R_EARTH, p[0] * RAD * R_EARTH ];

function distPointToRing(pt, ring) {
  const P = proj(pt[0]), p = P(pt);
  let min = Infinity;
  for (let i = 1; i < ring.length; i++) {
    const a = P(ring[i - 1]), b = P(ring[i]);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len2 = dx * dx + dy * dy;
    let t = len2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2 : 0;
    t = Math.max(0, Math.min(1, t));
    const cx = a[0] + t * dx - p[0], cy = a[1] + t * dy - p[1];
    min = Math.min(min, Math.hypot(cx, cy));
  }
  return min;
}
function ringArea(ring) {                       // Shoelace in m²
  if (ring.length < 4) return 0;
  const P = proj(ring[0][0]);
  let s = 0;
  for (let i = 1; i < ring.length; i++) {
    const a = P(ring[i - 1]), b = P(ring[i]);
    s += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(s) / 2;
}
function ringLength(ring) {
  let s = 0;
  for (let i = 1; i < ring.length; i++) s += haversine(ring[i - 1], ring[i]);
  return s;
}
const isClosed = (r) => r.length > 3 &&
  Math.abs(r[0][0] - r[at(r)][0]) < 1e-9 && Math.abs(r[0][1] - r[at(r)][1]) < 1e-9;
const at = (r) => r.length - 1;

/* Ringe eines Elements – immer als [{role, pts:[[lat,lon],…]}] */
function ringsOf(el) {
  if (el.type === 'way' && el.geometry)
    return [{ role: 'outer', pts: el.geometry.filter(g => g).map(g => [g.lat, g.lon]) }];
  if (el.type === 'relation' && el.members)
    return el.members.filter(m => m.geometry).map(m => ({
      role: m.role || 'outer', pts: m.geometry.filter(g => g).map(g => [g.lat, g.lon])
    }));
  return [];
}

/* ------------------------------------------------------------- Overpass */
const ENDPOINTS = [
  // tries = Versuche am selben Server, bevor der naechste drankommt.
  // Der Hauptserver ist meist nur kurz belegt (429/504), die Mirrors sind haeufig ganz tot
  // -> beim Hauptserver kurz warten und nochmal, bei den Mirrors schnell weiterziehen.
  { url: 'https://overpass-api.de/api/interpreter', name: 'overpass-api.de', timeout: 40000, tries: 3 },
  { url: 'https://overpass.private.coffee/api/interpreter', name: 'private.coffee', timeout: 20000, tries: 1 },
  { url: 'https://overpass.kumi.systems/api/interpreter', name: 'kumi.systems', timeout: 20000, tries: 1 }
];
const BUDGET_MS = 120000;   // Gesamtbudget ueber alle Versuche
const MIN_SPACING_MS = 700; // Mindestabstand zwischen zwei Requests (Overpass: 2 Slots pro IP)
const BACKOFF_MS = [2500, 6000];

/* Ergebnis-Cache: dieselbe Stelle nochmal antippen kostet keine Anfrage. */
const cache = new Map();
const CACHE_MAX = 30;

function buildQuery(lat, lon, radius) {
  const p = `${lat.toFixed(7)},${lon.toFixed(7)}`;
  /* Geometrie von Relationen wird auf eine kleine Bbox um den Punkt beschnitten.
     Ohne das liefert ein Tap in einen grossen Wald/See das komplette Multipolygon
     mit zehntausenden Punkten – das ist der Grund fuer die langen Wartezeiten. */
  const d = Math.max(0.0025, radius / 111320 * 8);
  const bbox = [lat - d, lon - d * 1.7, lat + d, lon + d * 1.7].map(v => v.toFixed(5)).join(',');
  return `[out:json][timeout:60];
// 1) Flaechen, die den Punkt umschliessen (Gebaeude, Grundstueck, Wald, Stadtteil …)
is_in(${p})->.a;
wr(pivot.a)->.c;
.c out ids;                                        // nur IDs -> markiert "umschliesst Punkt"
// 2) Alles Getaggte im Umkreis + die umschliessenden Flaechen
( .c; nwr(around:${radius},${p})[~"."~"."]; )->.all;
// 3) Grenzen und Routen ohne Geometrie – die waeren riesig und sind visuell uninteressant
( nwr.all[boundary];
  nwr.all[type~"^(route|superroute|route_master|network|boundary|associatedStreet|street)$"]; )->.big;
( .all; - .big; )->.geo;
// 4) Knoten/Wege exakt, Relationen nur im Ausschnitt um den Punkt
node.geo->.gn; way.geo->.gw; relation.geo->.gr;
( .gn; .gw; )->.gnw;
.gnw out geom 400;
.gr out geom(${bbox}) 60;
.big out tags 80;`;
}

const sleep = (ms, signal) => new Promise((res, rej) => {
  const t = setTimeout(res, ms);
  signal?.addEventListener('abort', () => { clearTimeout(t); rej(abortError()); }, { once: true });
});
function abortError() { const e = new Error('abgebrochen'); e.name = 'AbortError'; return e; }

let queryCtl = null;
let lastRequestAt = 0;

async function overpass(lat, lon, radius, onStatus) {
  const ckey = `${lat.toFixed(5)}/${lon.toFixed(5)}/${radius}`;
  if (cache.has(ckey)) return cache.get(ckey);

  if (queryCtl) queryCtl.abort();
  const outer = queryCtl = new AbortController();
  const body = 'data=' + encodeURIComponent(buildQuery(lat, lon, radius));
  const t0 = Date.now();
  const errs = [];

  for (const ep of ENDPOINTS) {
    for (let t = 0; t < ep.tries; t++) {
      if (outer.signal.aborted) throw abortError();
      if (Date.now() - t0 > BUDGET_MS) { errs.push('Zeitbudget aufgebraucht'); return fail(errs); }

      /* Overpass erlaubt nur zwei gleichzeitige Abfragen pro IP – nicht hetzen. */
      const gap = MIN_SPACING_MS - (Date.now() - lastRequestAt);
      if (gap > 0) await sleep(gap, outer.signal);
      lastRequestAt = Date.now();

      onStatus(`${ep.name} wird abgefragt${t > 0 ? ` (Versuch ${t + 1})` : ''} …`);
      const attempt = new AbortController();
      const relay = () => attempt.abort('cancel');
      outer.signal.addEventListener('abort', relay);
      const timer = setTimeout(() => attempt.abort('timeout'), ep.timeout);
      let retryable = false;
      try {
        const res = await fetch(ep.url, {
          method: 'POST', signal: attempt.signal,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body
        });
        const text = await res.text();
        if (res.status === 429 || res.status === 504) {
          errs.push(`${ep.name}: HTTP ${res.status} ${res.status === 429 ? '(Anfragelimit)' : '(überlastet)'}`);
          retryable = true;
        } else if (!res.ok) {
          errs.push(`${ep.name}: HTTP ${res.status}`);
        } else {
          let json = null;
          try { json = JSON.parse(text); } catch { errs.push(`${ep.name}: keine gültige Antwort`); }
          if (json && json.elements) {
            cache.set(ckey, json);
            if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
            return json;
          }
          if (json && json.remark) errs.push(`${ep.name}: ${json.remark}`);
        }
      } catch (e) {
        if (outer.signal.aborted) throw abortError();
        const timedOut = attempt.signal.reason === 'timeout';
        errs.push(`${ep.name}: ` + (timedOut ? `keine Antwort nach ${ep.timeout / 1000}s` : (e.message || 'Netzwerkfehler')));
        retryable = timedOut === false;   // Netzwerkfehler nochmal, Timeout nicht
      } finally {
        clearTimeout(timer);
        outer.signal.removeEventListener('abort', relay);
      }

      if (!retryable) break;
      if (t + 1 < ep.tries) {
        const wait = BACKOFF_MS[Math.min(t, BACKOFF_MS.length - 1)];
        onStatus(`${ep.name} ist gerade belegt – warte ${wait / 1000}s …`);
        await sleep(wait, outer.signal);
      }
    }
  }
  return fail(errs);
}

function fail(errs) {
  const err = new Error(errs.join('\n'));
  err.details = errs;
  throw err;
}

/* --------------------------------------------------------- Auswertung */
function processElements(json, lat, lon) {
  const contains = new Set(), full = [];
  for (const el of json.elements || []) {
    if (!el.tags) { contains.add(el.type + '/' + el.id); continue; }   // Block 1: reine ID-Liste
    if (!Object.keys(el.tags).length) continue;
    full.push(el);
  }

  const seen = new Set(), out = [];
  for (const el of full) {
    const id = el.type + '/' + el.id;
    if (seen.has(id)) continue;
    seen.add(id);

    const o = { id, el, tags: el.tags, contains: contains.has(id), dist: null, area: 0, length: 0, rings: [] };
    if (el.type === 'node') {
      o.latlng = [el.lat, el.lon];
      o.dist = haversine([lat, lon], o.latlng);
    } else {
      o.rings = ringsOf(el);
      if (o.rings.length) {
        o.dist = Math.min(...o.rings.map(r => distPointToRing([lat, lon], r.pts)));
        /* Relationsgeometrie ist auf den Kartenausschnitt beschnitten – aus offenen
           Teilstuecken darf keine Laenge und keine Flaeche berechnet werden. */
        const clipped = el.type === 'relation';
        for (const r of o.rings) {
          if (isClosed(r.pts)) o.area += (r.role === 'inner' ? -1 : 1) * ringArea(r.pts);
          else if (!clipped) o.length += ringLength(r.pts);
        }
        o.area = Math.max(0, o.area);
      }
    }
    if (o.contains) o.dist = 0;
    out.push(o);
  }

  const group = (o) => (o.tags.boundary || o.tags.type === 'boundary') ? 2  // Grenzen ganz nach hinten
                     : (!MAIN_KEYS.some(k => o.tags[k] && o.tags[k] !== 'no')
                        || (o.tags['building:part'] && !o.tags.building)) ? 1  // 3D-/Detailteile danach
                     : 0;
  const size = (o) => o.area > 0 ? o.area : Infinity;
  out.sort((a, b) => {
    if (a.contains !== b.contains) return a.contains ? -1 : 1;
    if (a.contains) {
      return (group(a) - group(b))
          || (size(a) - size(b))
          || ((+b.tags.admin_level || 0) - (+a.tags.admin_level || 0));  // kleinste Verwaltungseinheit zuerst
    }
    return (a.dist ?? Infinity) - (b.dist ?? Infinity);
  });
  return out;
}

/* ------------------------------------------------------------ Formate */
const fmtNum = (n, d = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: d });
function fmtDist(m) {
  if (m === null || m === undefined || !isFinite(m)) return 'in der Nähe';
  if (m === 0) return 'hier';
  if (m < 1) return '<1 m';
  if (m < 1000) return fmtNum(m, m < 10 ? 1 : 0) + ' m';
  return fmtNum(m / 1000, 2) + ' km';
}
function fmtArea(m2) {
  if (m2 >= 1e6) return fmtNum(m2 / 1e6, 2) + ' km²';
  if (m2 >= 10000) return fmtNum(m2 / 10000, 2) + ' ha (' + fmtNum(m2) + ' m²)';
  return fmtNum(m2, m2 < 10 ? 1 : 0) + ' m²';
}
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function titleOf(t) {
  return t.name || t['name:de'] || t.brand || t.operator ||
    (t['addr:street'] ? (t['addr:street'] + ' ' + (t['addr:housenumber'] || '')).trim() : '') ||
    t.ref || t.postal_code || subtitleOf(t) || 'Ohne Namen';
}
function subtitleOf(t) {
  const parts = [];
  for (const k of MAIN_KEYS) {
    if (!t[k] || t[k] === 'no') continue;
    parts.push(t[k] === 'yes' ? (YES_LABELS[k] || labelKey(k)) : labelValue(k, t[k]));
  }
  return parts.slice(0, 3).join(' · ');
}

/* Kernfakten je Objekt – das Wichtigste zuerst, lesbar aufbereitet */
function factsOf(o) {
  const t = o.tags, f = [];
  const addr = [
    (t['addr:street'] || t['addr:place'] || '') + ' ' + (t['addr:housenumber'] || ''),
    ((t['addr:postcode'] || '') + ' ' + (t['addr:city'] || t['addr:suburb'] || '')).trim()
  ].map(s => s.trim()).filter(Boolean).join(', ');
  if (addr) f.push(['Adresse', esc(addr)]);

  const lv = [];
  if (t['building:levels']) lv.push(`${t['building:levels']} oberirdisch`);
  if (t['roof:levels']) lv.push(`${t['roof:levels']} im Dach`);
  if (t['building:levels:underground']) lv.push(`${t['building:levels:underground']} unterirdisch`);
  if (t['levels'] && !t['building:levels']) lv.push(`${t['levels']} Ebenen`);
  if (lv.length) {
    const total = ['building:levels', 'roof:levels', 'building:levels:underground']
      .reduce((s, k) => s + (parseFloat(t[k]) || 0), 0);
    f.push(['Stockwerke', `<span class="big">${esc(lv.join(', '))}</span>` +
      (lv.length > 1 ? ` <span style="color:var(--muted)">= ${fmtNum(total, 1)} gesamt</span>` : '')]);
  } else if (t.building && !/^(no|gate|roof|wall|ruins|construction|entrance)$/.test(t.building)) {
    f.push(['Stockwerke', '<span style="color:var(--muted)">nicht erfasst</span>']);
  }
  if (t.height) f.push(['Höhe', esc(/[a-z]/i.test(t.height) ? t.height : t.height + ' m')]);
  if (t.ele) f.push(['Höhe ü. NN', esc(t.ele) + ' m']);
  if (o.area > 0.5) f.push(['Grundfläche', 'ca. ' + fmtArea(o.area) +
    (parseFloat(t['building:levels']) > 1 ? ` <span style="color:var(--muted)">· BGF ca. ${fmtArea(o.area * parseFloat(t['building:levels']))}</span>` : '')]);
  if (o.length > 0.5) f.push(['Länge', 'ca. ' + fmtDist(o.length)]);

  const more = ['start_date', 'construction:start_date', 'architect', 'building:architecture',
    'heritage:description', 'building:material', 'material', 'roof:shape', 'roof:material',
    'opening_hours', 'phone', 'contact:phone', 'website', 'contact:website', 'email',
    'operator', 'brand', 'cuisine', 'capacity', 'seats', 'wheelchair', 'access', 'fee',
    'surface', 'maxspeed', 'lanes', 'oneway', 'religion', 'denomination', 'species:de',
    'species', 'population', 'admin_level'];
  for (const k of more) {
    if (!t[k]) continue;
    if (f.some(x => x[0] === labelKey(k))) continue;
    f.push([labelKey(k), valueHtml(k, t[k])]);
  }
  if (!o.rings.length && !o.latlng)
    f.push(['Hinweis', '<span style="color:var(--muted)">Sehr große Relation – Geometrie wird nicht geladen</span>']);
  return f;
}

function valueHtml(k, v) {
  if (/^(website|url|contact:website|image|wikimedia_commons)$/.test(k) && /^https?:\/\//.test(v))
    return `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40))}</a>`;
  if (/phone|fax|mobile/.test(k)) return `<a href="tel:${esc(v.replace(/[^+\d]/g, ''))}">${esc(v)}</a>`;
  if (/^(email|contact:email)$/.test(k)) return `<a href="mailto:${esc(v)}">${esc(v)}</a>`;
  if (k === 'wikipedia') {
    const [lang, ...rest] = v.split(':');
    return `<a href="https://${esc(lang)}.wikipedia.org/wiki/${encodeURIComponent(rest.join(':'))}" target="_blank" rel="noopener">${esc(v)}</a>`;
  }
  if (k === 'wikidata') return `<a href="https://www.wikidata.org/wiki/${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>`;
  if (k === 'opening_hours') return `<span style="white-space:pre-wrap">${esc(v.replace(/;\s*/g, '\n'))}</span>`;
  return esc(labelValue(k, v));
}

/* ------------------------------------------------------------ Rendering */
const panel = document.getElementById('panel');
const resultsEl = document.getElementById('results');
const ptitle = document.getElementById('ptitle');
const psub = document.getElementById('psub');
let current = [];               // aktuelle Ergebnisliste
let selected = null;

function showPanel() { panel.classList.remove('hidden'); }
document.getElementById('pclose').onclick = () => { panel.classList.add('hidden'); clearHighlight(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.getElementById('pclose').click(); });

function renderResults(list, lat, lon) {
  current = list;
  psub.textContent = `${lat.toFixed(5)}, ${lon.toFixed(5)} · Radius ${radius} m`;
  ptitle.textContent = list.length ? `${list.length} Objekt${list.length === 1 ? '' : 'e'} gefunden` : 'Nichts gefunden';
  if (!list.length) {
    resultsEl.innerHTML = `<div class="empty">Hier ist nichts erfasst.<br>Größeren Radius wählen oder woanders tippen.</div>`;
    return;
  }
  resultsEl.innerHTML = list.map((o, i) => card(o, i)).join('');
  resultsEl.scrollTop = 0;
  bindCards();
  select(0, false);
}

function card(o, i) {
  const t = o.tags;
  const facts = factsOf(o);
  const tagRows = Object.keys(t).sort().map(k => `<tr>
      <td><a href="https://wiki.openstreetmap.org/wiki/Key:${encodeURIComponent(k)}" target="_blank" rel="noopener"><code>${esc(k)}</code></a></td>
      <td><code>${esc(t[k])}</code></td></tr>`).join('');
  const geomType = o.el.type === 'node' ? 'Punkt'
                 : o.area > 0 ? 'Fläche'
                 : o.length > 0 ? 'Linie'
                 : o.el.type === 'relation' ? 'Relation' : 'Objekt';
  const title = titleOf(t), sub = subtitleOf(t);
  const ctype = [sub && sub !== title ? sub : '', geomType].filter(Boolean).join(' · ');
  return `<div class="card" data-i="${i}">
    <div class="chead">
      <div class="cicon">${iconFor(t)}</div>
      <div class="cmain">
        <div class="cname">${esc(title)}${o.contains ? '<span class="badge">umschließt Punkt</span>' : ''}</div>
        <div class="ctype">${esc(ctype)}</div>
      </div>
      <div class="cdist">${fmtDist(o.dist)}</div>
    </div>
    <div class="cbody">
      ${facts.length ? `<dl class="facts">${facts.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}
      <span class="toggle" data-toggle="${i}">▸ Alle ${Object.keys(t).length} Tags anzeigen</span>
      <div id="raw${i}" style="display:none; margin-top:6px"><table class="tags">${tagRows}</table></div>
      <div class="links">
        <a href="https://www.openstreetmap.org/${o.el.type}/${o.el.id}" target="_blank" rel="noopener">OSM-Seite (${o.el.type}/${o.el.id})</a>
        <a href="https://www.openstreetmap.org/edit?${o.el.type}=${o.el.id}" target="_blank" rel="noopener">Bearbeiten</a>
      </div>
    </div>
  </div>`;
}

function bindCards() {
  resultsEl.querySelectorAll('.card').forEach(c => {
    const i = +c.dataset.i;
    c.querySelector('.chead').onclick = () => {
      const wasOpen = c.classList.contains('open');
      select(i, !wasOpen ? true : 'close');
    };
    c.addEventListener('mouseenter', () => { if (window.innerWidth > 860) preview(current[i]); });
    c.addEventListener('mouseleave', () => { if (window.innerWidth > 860) preview(null); });
  });
  resultsEl.querySelectorAll('[data-toggle]').forEach(el => {
    el.onclick = (e) => {
      e.stopPropagation();
      const box = document.getElementById('raw' + el.dataset.toggle);
      const open = box.style.display === 'none';
      box.style.display = open ? 'block' : 'none';
      el.textContent = (open ? '▾ ' : '▸ ') + el.textContent.slice(2);
    };
  });
}

function select(i, open) {
  resultsEl.querySelectorAll('.card').forEach(c => {
    const me = +c.dataset.i === i;
    c.classList.toggle('sel', me);
    if (me) c.classList.toggle('open', open !== 'close');
    else c.classList.remove('open');
  });
  selected = current[i];
  highlight(selected);
  if (open === true) {
    const c = resultsEl.querySelector(`.card[data-i="${i}"]`);
    if (c) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

/* ----------------------------------------------------------- Highlight */
let hlLayer = L.layerGroup().addTo(map);
let previewLayer = L.layerGroup().addTo(map);
let pointMarker = null, radiusCircle = null;

function drawGeom(o, layer, style) {
  if (!o) return;
  if (o.latlng) {
    L.circleMarker(o.latlng, { radius: 9, ...style }).addTo(layer);
    return;
  }
  for (const r of (o.rings || [])) {
    const pts = r.pts;
    if (isClosed(pts)) L.polygon(pts, { ...style, fillOpacity: style.fillOpacity ?? .2 }).addTo(layer);
    else L.polyline(pts, { ...style, fill: false }).addTo(layer);
  }
}
const HL = { color: '#ff7a00', weight: 4, opacity: .95, fillColor: '#ff7a00', fillOpacity: .18, interactive: false };
const PV = { color: '#1f6feb', weight: 3, opacity: .7, fillColor: '#1f6feb', fillOpacity: .1, interactive: false };

function highlight(o) { hlLayer.clearLayers(); drawGeom(o, hlLayer, HL); }
function preview(o) { previewLayer.clearLayers(); if (o && o !== selected) drawGeom(o, previewLayer, PV); }
function clearHighlight() { hlLayer.clearLayers(); previewLayer.clearLayers(); }

/* -------------------------------------------------------------- Abfrage */
let radius = +(localStorage.getItem('osmradius') || 15);
const radiusSel = document.getElementById('radius');
radiusSel.value = String(radius);
radiusSel.onchange = () => {
  radius = +radiusSel.value;
  localStorage.setItem('osmradius', radius);
  if (lastPoint) query(lastPoint[0], lastPoint[1]);
};

let lastPoint = null;
let tickTimer = null;

async function query(lat, lon) {
  lastPoint = [lat, lon];
  showPanel();
  ptitle.textContent = 'Suche …';
  psub.textContent = `${lat.toFixed(5)}, ${lon.toFixed(5)} · Radius ${radius} m`;
  clearHighlight();

  if (pointMarker) map.removeLayer(pointMarker);
  if (radiusCircle) map.removeLayer(radiusCircle);
  pointMarker = L.circleMarker([lat, lon], { radius: 5, color: '#e11d48', weight: 2, fillColor: '#e11d48', fillOpacity: 1, interactive: false }).addTo(map);
  radiusCircle = L.circle([lat, lon], { radius, color: '#e11d48', weight: 1, opacity: .5, fillOpacity: .05, dashArray: '4 4', interactive: false }).addTo(map);

  /* Laufende Anzeige: welcher Server, wie lange schon – damit nie "eingefroren" wirkt */
  const t0 = Date.now();
  let status = 'wird verbunden …';
  const paint = () => {
    resultsEl.innerHTML = `<div class="empty">
      <span class="spinner"></span> ${esc(status)}<br>
      <span style="font-size:12px">${((Date.now() - t0) / 1000).toFixed(0)} s – Overpass ist ein freier Dienst und oft ausgelastet</span>
    </div>`;
  };
  paint();
  clearInterval(tickTimer);
  tickTimer = setInterval(paint, 1000);

  try {
    const json = await overpass(lat, lon, radius, (t) => { status = t; paint(); });
    clearInterval(tickTimer);
    renderResults(processElements(json, lat, lon), lat, lon);
  } catch (e) {
    clearInterval(tickTimer);
    if (e.name === 'AbortError') return;
    ptitle.textContent = 'Fehler';
    resultsEl.innerHTML = `<div class="err"><b>Kein Server hat geantwortet.</b>
      <ul style="margin:8px 0 0 16px; padding:0">${(e.details || [e.message]).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <button class="btn" id="retry" style="margin-top:10px; width:100%; box-shadow:none">Erneut versuchen</button>`;
    const r = document.getElementById('retry');
    if (r) r.onclick = () => query(lat, lon);
  }
}

map.on('click', e => {
  if (document.body.classList.contains('center-mode')) return;
  query(e.latlng.lat, e.latlng.lng);
});

/* Fadenkreuz-Modus: präzises Zielen auf dem Handy */
const cmBtn = document.getElementById('centermode');
const qcBtn = document.getElementById('querycenter');
cmBtn.onclick = () => {
  const on = document.body.classList.toggle('center-mode');
  cmBtn.classList.toggle('active', on);
  qcBtn.style.display = on ? '' : 'none';
  document.getElementById('hint').textContent = on ? 'Karte verschieben, dann „Mitte abfragen“' : 'Tippe auf die Karte';
};
qcBtn.onclick = () => { const c = map.getCenter(); query(c.lat, c.lng); };

/* ------------------------------------------------------------ Standort */
document.getElementById('locate').onclick = () => {
  if (!navigator.geolocation) return alert('Geolocation nicht verfügbar');
  navigator.geolocation.getCurrentPosition(
    p => { map.setView([p.coords.latitude, p.coords.longitude], 18); query(p.coords.latitude, p.coords.longitude); },
    err => alert('Standort nicht verfügbar: ' + err.message),
    { enableHighAccuracy: true, timeout: 10000 }
  );
};

/* --------------------------------------------------------------- Suche */
const searchEl = document.getElementById('search');
const suggestEl = document.getElementById('suggest');
const spinEl = document.getElementById('searchspin');
let searchTimer = null, searchCtrl = null;

searchEl.addEventListener('input', () => {
  clearTimeout(searchTimer);
  const q = searchEl.value.trim();
  if (q.length < 3) { suggestEl.style.display = 'none'; return; }
  searchTimer = setTimeout(() => geocode(q), 400);
});
searchEl.addEventListener('keydown', e => {
  if (e.key === 'Enter') { clearTimeout(searchTimer); geocode(searchEl.value.trim()); }
  if (e.key === 'Escape') suggestEl.style.display = 'none';
});
document.addEventListener('click', e => { if (!e.target.closest('.searchwrap')) suggestEl.style.display = 'none'; });

async function geocode(q) {
  if (!q) return;
  if (searchCtrl) searchCtrl.abort();
  searchCtrl = new AbortController();
  spinEl.style.display = 'inline-block';
  try {
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=de&q=' + encodeURIComponent(q);
    const r = await fetch(url, { signal: searchCtrl.signal });
    const list = await r.json();
    suggestEl.innerHTML = list.length
      ? list.map((x, i) => `<div data-i="${i}">${esc(x.display_name)}</div>`).join('')
      : '<div style="color:var(--muted)">Nichts gefunden</div>';
    suggestEl.style.display = 'block';
    suggestEl.querySelectorAll('[data-i]').forEach(d => {
      d.onclick = () => {
        const x = list[+d.dataset.i];
        suggestEl.style.display = 'none';
        searchEl.blur();
        const bb = x.boundingbox;
        if (bb) map.fitBounds([[+bb[0], +bb[2]], [+bb[1], +bb[3]]], { maxZoom: 18 });
        else map.setView([+x.lat, +x.lon], 18);
      };
    });
  } catch (e) {
    if (e.name !== 'AbortError') { suggestEl.innerHTML = '<div>Suche fehlgeschlagen</div>'; suggestEl.style.display = 'block'; }
  } finally { spinEl.style.display = 'none'; }
}
