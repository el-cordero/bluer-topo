// Home page: a map of every published BlueTopo tile. Draw a box and get the
// bluertopo() call for it, with the size of the download.
import { calm, clamp, lerp, smooth } from "../seafloor.js";

const base = new URL(".", import.meta.url);
const canvas = document.getElementById("index");
const call = document.getElementById("call");
const picked = document.getElementById("picked");
const sizeNote = document.getElementById("size-note");
const handles = [...document.querySelectorAll("#handles button")];
const ctx = canvas.getContext("2d");

const [index, land] = await Promise.all(
  ["tiles.json", "land.json"].map((f) => fetch(new URL(f, base)).then((r) => r.json())),
);

// Web Mercator, in degrees at the equator.
const my = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const latOf = (m) => (Math.atan(Math.exp((m * Math.PI) / 180)) * 360) / Math.PI - 90;

const tiles = index.id.map((id, k) => {
  const s = index.shape[k];
  const lon = (v) => v * index.step - 180;
  const lat = (v) => v * index.step;
  const ring = s.length === 4
    ? [[s[0], s[1]], [s[0] + s[2], s[1]], [s[0] + s[2], s[1] + s[3]], [s[0], s[1] + s[3]]]
    : Array.from({ length: s.length / 2 }, (_, i) => [s[i * 2], s[i * 2 + 1]]);
  const pts = ring.map(([x, y]) => [lon(x), lat(y)]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { id, res: index.res[k], mb: index.mb?.[k] ?? null, pts, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], whole: s.length === 4 };
}).sort((a, b) => b.res - a.res);

const coasts = land.rings.map((steps) => {
  const pts = [];
  const box = [999, 999, -999, -999];
  for (let i = 0, x = 0, y = 0; i < steps.length; i += 2) {
    x += steps[i];
    y += steps[i + 1];
    const lon = x * land.step[0], lat = y * land.step[0];
    pts.push([lon, my(lat)]);
    box[0] = Math.min(box[0], lon); box[1] = Math.min(box[1], lat);
    box[2] = Math.max(box[2], lon); box[3] = Math.max(box[3], lat);
  }
  return { pts, box };
});

document.getElementById("scheme").textContent = new Date(`${index.updated}T12:00:00Z`)
  .toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
document.getElementById("scheme").dateTime = index.updated;

const HOME = [-126.5, 16.6, -65, 50.5];
const view = { x: 0, y: 0, k: 1 };
let area = null;
let chosen = new Set();
let flight = null;
let size = [1, 1];

function fit([w, s, e, n], pad = 1) {
  const k = Math.min(size[0] / (e - w), size[1] / (my(n) - my(s))) / pad;
  return { x: (w + e) / 2, y: (my(s) + my(n)) / 2, k };
}
const X = (lon) => size[0] / 2 + (lon - view.x) * view.k;
const Y = (m) => size[1] / 2 - (m - view.y) * view.k;
const lonAt = (px) => view.x + (px - size[0] / 2) / view.k;
const latAt = (py) => latOf(view.y - (py - size[1] / 2) / view.k);

// Is any part of a tile inside the area? Odd-shaped tiles are cut into rows.
function touches(tile, [w, s, e, n]) {
  const b = tile.box;
  if (b[0] >= e || b[2] <= w || b[1] >= n || b[3] <= s) return false;
  if (tile.whole) return true;
  const ys = [...new Set(tile.pts.map((p) => p[1]))].sort((p, q) => p - q);
  for (let i = 0; i < ys.length - 1; i++) {
    if (ys[i] >= n || ys[i + 1] <= s) continue;
    const mid = (ys[i] + ys[i + 1]) / 2;
    const xs = [];
    tile.pts.forEach((p, k) => {
      const q = tile.pts[(k + 1) % tile.pts.length];
      if ((p[1] > mid) !== (q[1] > mid)) xs.push(p[0] + ((mid - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    });
    xs.sort((p, q) => p - q);
    for (let k = 0; k < xs.length; k += 2) if (xs[k] < e && xs[k + 1] > w) return true;
  }
  return false;
}

function css(name) { return getComputedStyle(canvas).getPropertyValue(name).trim(); }

function draw() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  size = [canvas.clientWidth, canvas.clientHeight];
  canvas.width = size[0] * ratio;
  canvas.height = size[1] * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const [W, H] = size;
  const seen = [lonAt(0), latAt(H), lonAt(W), latAt(0)];
  const inView = (b) => b[0] < seen[2] && b[2] > seen[0] && b[1] < seen[3] && b[3] > seen[1];

  ctx.fillStyle = css("--map-sea");
  ctx.fillRect(0, 0, W, H);

  const close = view.k > 140;
  const trace = (t) => {
    t.pts.forEach((p, i) => { const x = X(p[0]), y = Y(my(p[1])); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.closePath();
  };
  for (const res of [16, 8, 4, 2]) {
    ctx.beginPath();
    for (const t of tiles) if (t.res === res && inView(t.box)) trace(t);
    ctx.fillStyle = css(`--r${res}`);
    ctx.fill();
    if (!close && res >= 8) { ctx.strokeStyle = css("--map-line"); ctx.lineWidth = 0.35; ctx.stroke(); }
  }

  // Skip vertices closer than half a pixel; the far view has far too many.
  ctx.beginPath();
  const least = 0.5 / view.k;
  for (const c of coasts) {
    if (!inView(c.box) || Math.max(c.box[2] - c.box[0], c.box[3] - c.box[1]) < least * 2) continue;
    let last = null;
    for (const p of c.pts) {
      if (last && Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) < least) continue;
      if (last) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1]));
      last = p;
    }
    ctx.closePath();
  }
  ctx.fillStyle = css("--map-land");
  ctx.fill("evenodd");
  ctx.strokeStyle = css("--map-coast");
  ctx.lineWidth = close ? 1 : 0.6;
  ctx.stroke();

  // Up close, tile edges matter more than the coast, so draw them on top.
  if (close) {
    ctx.beginPath();
    for (const t of tiles) if (inView(t.box)) trace(t);
    ctx.strokeStyle = css("--map-line");
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  if (area) {
    ctx.beginPath();
    for (const t of tiles) if (chosen.has(t.id)) trace(t);
    ctx.strokeStyle = css("--map-ink");
    ctx.lineWidth = 2.2;
    ctx.stroke();
    const [x0, y0, x1, y1] = [X(area[0]), Y(my(area[3])), X(area[2]), Y(my(area[1]))];
    ctx.fillStyle = css("--map-pick-fill");
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = css("--map-pick");
    ctx.lineWidth = 3;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  }
  frameMap(W, H);
  for (const h of handles) {
    const [vert, side] = h.dataset.corner;
    const x = area ? X(area[side === "w" ? 0 : 2]) : -1;
    const y = area ? Y(my(area[vert === "s" ? 1 : 3])) : -1;
    h.hidden = x < 4 || y < 4 || x > W - 4 || y > H - 4;
    h.style.transform = `translate(${x}px, ${y}px)`;
  }
}

// Chart border: alternating bars, one per interval of longitude or latitude.
function frameMap(W, H) {
  const step = [10, 5, 1, 0.5, 0.1, 0.05, 0.02, 0.01].find((s) => s * view.k < 110) || 0.01;
  const t = 7;
  const bar = (i) => (((i % 2) + 2) % 2 ? css("--map-ink") : css("--map-sea"));
  ctx.font = `500 11.5px Commissioner, sans-serif`;
  const places = step < 0.05 ? 2 : step < 1 ? (step === 0.05 ? 2 : 1) : 0;
  for (let i = Math.floor(lonAt(0) / step); i * step < lonAt(W); i++) {
    const x = X(i * step);
    ctx.fillStyle = bar(i);
    ctx.fillRect(x, 0, step * view.k + 0.5, t);
    ctx.fillRect(x, H - t, step * view.k + 0.5, t);
  }
  for (let i = Math.floor(latAt(H) / step); i * step < latAt(0); i++) {
    const y0 = Y(my(i * step)), y1 = Y(my((i + 1) * step));
    ctx.fillStyle = bar(i);
    ctx.fillRect(0, y1, t, y0 - y1 + 0.5);
    ctx.fillRect(W - t, y1, t, y0 - y1 + 0.5);
  }
  ctx.strokeStyle = css("--map-ink");
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  ctx.strokeRect(t + 0.5, t + 0.5, W - 2 * t - 1, H - 2 * t - 1);
  ctx.fillStyle = css("--map-ink");
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let i = Math.ceil(lonAt(60) / step); i * step < lonAt(W - 60); i++) {
    if (i % 2 === 0) ctx.fillText(`${Math.abs(i * step).toFixed(places)}° W`, X(i * step), t + 5);
  }
}

// Set the box from two opposite corners, in any order.
function setArea(lon0, lat0, lon1, lat1, digits = clamp(Math.ceil(Math.log10(view.k)), 1, 4)) {
  const least = 10 ** -digits;
  const r = (v) => Number(v.toFixed(digits));
  const w = r(clamp(Math.min(lon0, lon1), -180, 180)), s = r(clamp(Math.min(lat0, lat1), -80, 80));
  const e = Math.max(r(clamp(Math.max(lon0, lon1), -180, 180)), r(w + least));
  const n = Math.max(r(clamp(Math.max(lat0, lat1), -80, 80)), r(s + least));
  area = [w, s, e, n];
  const hits = tiles.filter((t) => touches(t, area));
  chosen = new Set(hits.map((t) => t.id));
  call.textContent = `aoi <- c(xmin = ${w}, ymin = ${s},\n         xmax = ${e}, ymax = ${n})\nbathy <- bluertopo(aoi)\nplot(bathy)`;
  const by = {};
  hits.forEach((t) => { by[t.res] = (by[t.res] || 0) + 1; });
  const parts = Object.keys(by).map(Number).sort((p, q) => p - q).map((k) => `${by[k].toLocaleString("en-US")} at ${k} m`);
  picked.textContent = hits.length
    ? `This box touches ${hits.length.toLocaleString("en-US")} ${hits.length === 1 ? "tile" : "tiles"}: ${parts.join(", ")}.`
    : "No BlueTopo tiles here. Draw over a coloured rectangle.";
  weigh(hits);
}

// Whole tiles are downloaded, then cropped, so add up the files.
function weigh(hits) {
  const known = hits.every((t) => t.mb !== null);
  const mb = hits.reduce((sum, t) => sum + (t.mb ?? 0), 0);
  const big = known ? mb >= 500 : hits.length >= 50;
  sizeNote.hidden = !hits.length;
  sizeNote.classList.toggle("is-big", big);
  let text = "";
  if (known) {
    const amount = mb >= 1000 ? `${(mb / 1000).toFixed(mb < 10000 ? 1 : 0)} GB` : `${Math.max(1, Math.round(mb))} MB`;
    const min = (mb * 8) / 50 / 60; // at 50 megabits a second
    const time = min < 1 ? "under a minute" : min < 90 ? `about ${Math.round(min)} min` : `about ${Math.round(min / 60)} hours`;
    text = `${amount} to download, ${time} at 50 Mbps. `;
  }
  const lead = document.createElement("strong");
  lead.textContent = big ? "Large download. " : "";
  sizeNote.replaceChildren(lead, `${text}Larger areas and higher-resolution data take longer to download.${big ? " Draw a smaller box to speed it up." : ""}`);
}

function place(lon, lat, half) {
  const h = half * Math.cos((lat * Math.PI) / 180);
  setArea(lon - half, lat - h, lon + half, lat + h, half < 0.08 ? 3 : 2);
}

function fly(to) {
  const from = { ...view };
  if (calm()) { Object.assign(view, to); draw(); return; }
  const start = performance.now();
  const jump = Math.abs(Math.log(to.k / from.k));
  const time = clamp(450 + jump * 170 + Math.hypot(to.x - from.x, to.y - from.y) * 6, 450, 1500);
  const id = (flight = {});
  const tick = (now) => {
    if (flight !== id) return;
    const t = smooth((now - start) / time);
    view.k = Math.exp(lerp(Math.log(from.k), Math.log(to.k), t));
    // Move with the zoom so the destination stays on screen.
    const u = Math.abs(to.k - from.k) < 1e-6 ? t : (1 / from.k - 1 / view.k) / (1 / from.k - 1 / to.k);
    view.x = lerp(from.x, to.x, u);
    view.y = lerp(from.y, to.y, u);
    draw();
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const around = (lon, lat, half) => fit([lon - half * 3.6, lat - half * 2.4, lon + half * 3.6, lat + half * 2.4]);

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!button.dataset.go) { fly(fit(HOME)); return; }
    const [lon, lat, half] = button.dataset.go.split(",").map(Number);
    place(lon, lat, half / 2);
    fly(around(lon, lat, half / 2));
  });
});
// Zoom toward the box when it is on screen.
function zoomBy(f) {
  const to = { ...view, k: clamp(view.k * f, fit(HOME).k * 0.8, 9000) };
  if (f > 1 && area) {
    const x = (area[0] + area[2]) / 2, m = (my(area[1]) + my(area[3])) / 2;
    if (X(x) > 0 && X(x) < size[0] && Y(m) > 0 && Y(m) < size[1]) { to.x = x; to.y = m; }
  }
  fly(to);
}
document.getElementById("zoom-in").addEventListener("click", () => zoomBy(2.2));
document.getElementById("zoom-out").addEventListener("click", () => zoomBy(1 / 2.2));

// What a drag does. On touch screens nothing is armed until a button is
// tapped, so a swipe still scrolls the page.
let mode = null;
function setMode(next) {
  mode = next;
  canvas.dataset.mode = mode ?? "";
  document.querySelectorAll("[data-mode]").forEach((b) => { if (b !== canvas) b.setAttribute("aria-pressed", String(b.dataset.mode === mode)); });
}
const touchOnly = matchMedia("(hover: none)").matches;
document.querySelectorAll(".map-mode button").forEach((b) => {
  b.addEventListener("click", () => setMode(touchOnly && mode === b.dataset.mode ? null : b.dataset.mode));
});
setMode(touchOnly ? null : "draw");

const spot = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
const onScreen = () => area && X(area[0]) > 0 && X(area[2]) < size[0] && Y(my(area[3])) > 0 && Y(my(area[1])) < size[1];
const inBox = ([x, y]) => onScreen() && x > X(area[0]) && x < X(area[2]) && y > Y(my(area[3])) && y < Y(my(area[1]));

let grab = null;
canvas.addEventListener("pointerdown", (e) => {
  if (!mode || e.button !== 0) return;
  const at = spot(e);
  flight = null;
  grab = { at, lon: lonAt(at[0]), lat: latAt(at[1]), vx: view.x, vy: view.y, area, moved: false, does: mode === "move" ? "pan" : inBox(at) ? "shift" : "draw" };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  const at = spot(e);
  if (!grab) { if (mode === "draw") canvas.style.cursor = inBox(at) ? "move" : ""; return; }
  const dx = at[0] - grab.at[0], dy = at[1] - grab.at[1];
  if (Math.hypot(dx, dy) > 5) grab.moved = true;
  if (!grab.moved) return;
  if (grab.does === "pan") {
    view.x = grab.vx - dx / view.k;
    view.y = grab.vy + dy / view.k;
  } else if (grab.does === "shift") {
    const [w, s, e2, n] = grab.area;
    const lon = dx / view.k, lat = latAt(at[1]) - grab.lat;
    setArea(w + lon, s + lat, e2 + lon, n + lat);
  } else {
    setArea(grab.lon, grab.lat, lonAt(clamp(at[0], 0, size[0])), latAt(clamp(at[1], 0, size[1])));
  }
  draw();
});
canvas.addEventListener("pointerup", () => {
  if (touchOnly && grab?.moved && grab.does !== "pan") setMode(null);
  grab = null;
});
canvas.addEventListener("pointercancel", () => { grab = null; });
canvas.addEventListener("dblclick", (e) => {
  const at = spot(e);
  fly({ x: lonAt(at[0]), y: my(latAt(at[1])), k: Math.min(view.k * 2.5, 9000) });
});

// Corner handles: drag, or focus one and use the arrow keys.
function dragCorner(corner, lon, lat) {
  const [w, s, e, n] = area;
  const keepLon = corner[1] === "w" ? e : w, keepLat = corner[0] === "s" ? n : s;
  const gap = 4 / view.k; // a corner stops at the opposite side
  const x = corner[1] === "w" ? Math.min(lon, e - gap) : Math.max(lon, w + gap);
  const y = corner[0] === "s" ? Math.min(lat, n - gap) : Math.max(lat, s + gap);
  setArea(keepLon, keepLat, x, y);
  draw();
}
handles.forEach((h) => {
  const corner = h.dataset.corner;
  let held = false;
  h.addEventListener("pointerdown", (e) => { held = true; flight = null; h.setPointerCapture(e.pointerId); });
  h.addEventListener("pointermove", (e) => {
    if (!held) return;
    const at = spot(e);
    dragCorner(corner, lonAt(clamp(at[0], 6, size[0] - 6)), latAt(clamp(at[1], 6, size[1] - 6)));
  });
  for (const end of ["pointerup", "pointercancel"]) h.addEventListener(end, () => { held = false; });
  h.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    const by = e.shiftKey ? 30 : 6;
    const x = X(area[corner[1] === "w" ? 0 : 2]) + step[0] * by, y = Y(my(area[corner[0] === "s" ? 1 : 3])) + step[1] * by;
    dragCorner(corner, lonAt(x), latAt(y));
  });
});

canvas.addEventListener("wheel", (e) => {
  if (!e.ctrlKey && !e.metaKey) return; // plain scrolling moves the page
  e.preventDefault();
  flight = null;
  const box = canvas.getBoundingClientRect();
  const px = e.clientX - box.left, py = e.clientY - box.top;
  const lon = lonAt(px), m = my(latAt(py));
  view.k = clamp(view.k * Math.exp(-e.deltaY * 0.01), fit(HOME).k * 0.8, 9000);
  view.x = lon - (px - size[0] / 2) / view.k;
  view.y = m + (py - size[1] / 2) / view.k;
  draw();
}, { passive: false });

size = [canvas.clientWidth, canvas.clientHeight];
place(-74.02, 40.69, 0.05);
Object.assign(view, fit(HOME));
draw();
new ResizeObserver(() => { const wide = Math.abs(view.k / fit(HOME).k - 1) < 0.02; size = [canvas.clientWidth, canvas.clientHeight]; if (wide) Object.assign(view, fit(HOME)); draw(); }).observe(canvas);
new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["data-bs-theme"] });
document.fonts?.ready.then(draw);
window.pickerView = { place, setArea, get area() { return area; }, view, fit, around, draw, HOME };
