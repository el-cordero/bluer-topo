// Home page: New York Harbor from two BlueTopo tiles, with a water level you
// can lower and the three BlueTopo layers painted on the same surface.
import {
  Camera, Heightfield, calm, clamp, copyButtons, fitCanvas, lerp, loadGzip, program, rampTexture,
  rgb, smooth, texture,
} from "../seafloor.js";

const base = new URL(".", import.meta.url);
const root = document.getElementById("harbor");
const canvas = document.getElementById("model");
const probe = document.getElementById("probe");
const slider = document.getElementById("level");
const levelNow = document.getElementById("level-now");
const levelWet = document.getElementById("level-wet");
const layerNote = document.getElementById("layer-note");
const layerButtons = [...document.querySelectorAll("[data-layer]")];

copyButtons();

const EXAGGERATION = 24;
const LAND = 1.6; // metres above zero, so the shoreline reads as an edge

// Easting, northing, name. Land upright, water slanted, as on a chart.
const places = [
  [580689, 4504714, "Liberty Island", "land small"],
  [581090, 4505829, "Ellis Island", "land small"],
  [583029, 4504696, "Governors Island", "land small"],
  [584250, 4507400, "Manhattan", "land"],
  [585700, 4504350, "Brooklyn", "land"],
  [580300, 4507500, "Jersey City", "land"],
  [581050, 4502050, "Upper Bay", "water"],
  [582380, 4507250, "Hudson River", "water"],
  [585650, 4506350, "East River", "water"],
  [583950, 4504080, "Buttermilk Channel", "water small"],
];

// Chart tints: buff land, green foreshore, blue shallows, white deep water.
// The night set follows the dimmed palette of an electronic chart display.
const palettes = {
  light: {
    land: "#f4d885", shore: "#a9be78", shallow: "#8fc3e0", middle: "#c4e1ef", deep: "#ffffff",
    ink: "#1d3440", line: "#4f86a3", light: 1.0,
  },
  dark: {
    land: "#1d2226", shore: "#6f8f4e", shallow: "#4fa3cb", middle: "#226a93", deep: "#0f3f5e",
    ink: "#04121b", line: "#8cc9e6", light: 1.0,
  },
};

const shader = `
  in vec3 vWorld;
  in vec2 vUV;
  uniform sampler2D uNormal, uInfo, uRamp, uYears;
  uniform vec3 uLand, uShore, uShallow, uMiddle, uDeep, uInk, uLine;
  uniform float uLevel, uLayer, uZ, uLight, uPrev, uMix;
  uniform vec2 uCells;
  out vec4 color;

  vec3 chart(float z) {
    float d = uLevel - z;
    if (d < 0.0) return mix(uShore, uShore * 1.12, smoothstep(0.0, 8.0, -d));
    vec3 c = mix(uShallow, uMiddle, smoothstep(2.0, 5.5, d));
    return mix(c, uDeep, smoothstep(6.0, 13.0, d));
  }
  vec3 paint(float layer, float z) {
    vec3 c = chart(z);
    if (layer < 0.5) return c;
    vec4 info = texture(uInfo, vUV);
    if (layer < 1.5) return texture(uRamp, vec2(clamp(info.r * 5.1 / 4.0, 0.0, 1.0), 0.5)).rgb;
    ivec2 at = ivec2(vUV * uCells);
    int year = int(texelFetch(uInfo, at, 0).g * 255.0 + 0.5);
    return texelFetch(uYears, ivec2(year, 0), 0).rgb;
  }
  void main() {
    vec4 t = texture(uNormal, vUV);
    vec3 n = normalize(vec3(t.r * 2.0 - 1.0, t.b, t.g * 2.0 - 1.0));
    float land = smoothstep(0.35, 0.65, t.a);
    float z = vWorld.y / uZ;

    vec3 body = mix(paint(uPrev, z), paint(uLayer, z), uMix);
    float shade = dot(n, normalize(vec3(-0.62, 0.62, -0.48)));
    float relief = 0.36 + 0.92 * clamp(shade, 0.0, 1.0);
    vec3 lit = body * mix(1.0, relief, 0.95) * uLight;

    float d = uLevel - z;
    // Depth contours every 5 m.
    float w = fwidth(z);
    float line = 1.0 - smoothstep(0.35, 1.35, abs(fract(z / 5.0 - 0.5) - 0.5) * 5.0 / w);
    lit = mix(lit, uLine * uLight, line * 0.42 * (1.0 - smoothstep(0.8, 2.5, w)));

    // Waterline, drawn in ink where the lowered surface meets the bed.
    float moved = smoothstep(0.15, 0.8, -uLevel);
    float edge = 1.0 - smoothstep(0.5, 1.9, abs(d) / w);
    lit = mix(lit, uInk, edge * moved * 0.85 * (1.0 - smoothstep(1.2, 4.0, w)));

    // Land is flat colour; its cut edge is ink.
    float wall = land * (1.0 - smoothstep(0.55, 0.95, n.y));
    vec3 ground = mix(uLand * uLight, uInk, wall * 0.42);
    color = vec4(mix(lit, ground, land), 1.0);
  }`;

const yearColour = (year) => {
  if (year <= 1) return "#a7adb0";
  const stops = [[32, "#7a1466"], [34, "#a3197d"], [80, "#d9568f"], [106, "#f0a35e"], [113, "#f3cf63"], [120, "#8ccf9d"], [125, "#36a7b5"], [126, "#0f6f9c"]];
  let k = 0;
  while (k < stops.length - 2 && year > stops[k + 1][0]) k++;
  const [a, ca] = stops[k], [b, cb] = stops[k + 1];
  const t = clamp((year - a) / (b - a), 0, 1);
  return `#${rgb(ca).map((v, i) => Math.round(255 * lerp(v, rgb(cb)[i], t)).toString(16).padStart(2, "0")).join("")}`;
};

main().catch((error) => {
  console.warn("Harbor model not shown:", error);
  root.classList.add("is-flat");
});

async function main() {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL2 is not available");
  const [meta, raw] = await Promise.all([
    fetch(new URL("harbor.json", base)).then((r) => r.json()),
    loadGzip(new URL("harbor.bin.gz", base)),
  ]);
  const { cols, rows } = meta;
  const size = cols * rows;
  const lo = new Uint8Array(raw, 0, size);
  const hi = new Uint8Array(raw, size, size);
  const unc = new Uint8Array(raw, size * 2, size);
  const year = new Uint8Array(raw, size * 3, size);

  const heights = new Float32Array(size);
  const mask = new Uint8Array(size);
  const bins = new Uint32Array(300); // 0.1 m depth classes, for the wet share
  let water = 0;
  for (let i = 0, v = 0; i < size; i++) {
    v = (v + lo[i] + hi[i] * 256) & 65535;
    if (v === 65535) { heights[i] = LAND; mask[i] = 255; } else {
      heights[i] = meta.z_min + (v / 65000) * -meta.z_min;
      bins[Math.min(299, Math.floor(-heights[i] * 10))]++;
      water++;
    }
  }
  const deeper = new Uint32Array(301);
  for (let i = 299; i >= 0; i--) deeper[i] = deeper[i + 1] + bins[i];

  const cell = meta.cell / 1000; // kilometres
  const zScale = EXAGGERATION / 1000;
  const phone = Math.min(window.innerWidth, window.innerHeight) < 600;
  const bay = new Heightfield(gl, { cols, rows, cell, heights, zScale, step: phone ? 3 : 2, mask });
  const info = new Uint8Array(size * 2);
  for (let i = 0; i < size; i++) { info[i * 2] = unc[i]; info[i * 2 + 1] = year[i]; }
  texture(gl, 2, cols, rows, info, { internal: gl.RG8, format: gl.RG, type: gl.UNSIGNED_BYTE });
  rampTexture(gl, 3, [["#e8f4f2", "#a8d8cf", "#f4d06a", "#ef8a4c", "#c22b6d", "#7a1466"]]);
  const yearPx = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) yearPx.set([...rgb(yearColour(i)).map((v) => v * 255), 255], i * 4);
  texture(gl, 4, 256, 1, yearPx, { internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, linear: false });

  const surface = program(gl, Heightfield.vertex, shader);
  const camera = new Camera(30);
  const still = calm();
  const state = { level: 0, goal: 0, layer: 0, prev: 0, mix: 1, yaw: 0, yawGoal: 0, tilt: 0, tiltGoal: 0, pointer: null, colours: null };

  let running = false, visible = true, last = 0;
  let intro = null;
  const labels = places.map(([x, y, name, kind]) => {
    const el = document.createElement("span");
    el.className = kind;
    el.textContent = name;
    document.getElementById("places").append(el);
    return { el, at: [(x - meta.xmin) / 1000 - bay.width / 2, LAND * zScale, (meta.ymax - y) / 1000 - bay.depth / 2] };
  });

  const theme = () => {
    const key = document.documentElement.dataset.bsTheme === "dark" ? "dark" : "light";
    const p = palettes[key];
    state.colours = {
      uLand: rgb(p.land), uShore: rgb(p.shore), uShallow: rgb(p.shallow), uMiddle: rgb(p.middle),
      uDeep: rgb(p.deep), uInk: rgb(p.ink), uLine: rgb(p.line), uLight: p.light,
    };
  };
  theme();
  new MutationObserver(() => { theme(); wake(); }).observe(document.documentElement, { attributeFilter: ["data-bs-theme"] });

  const narrow = () => window.innerWidth < 900;
  function place() {
    const aspect = canvas.width / canvas.height;
    const pitch = clamp((narrow() ? 60 : 50) + state.tilt, 24, 80) * Math.PI / 180;
    const yaw = ((narrow() ? 0 : 7) + state.yaw) * Math.PI / 180;
    const dist = narrow() ? 17.5 / Math.min(1, aspect * 1.05) : Math.max(17.0, 28.6 / aspect);
    const target = narrow() ? [0.15, 0, -0.1] : [0.2, 0, 0.25];
    camera.target = target;
    camera.eye = [
      target[0] + Math.sin(yaw) * Math.cos(pitch) * dist,
      target[1] + Math.sin(pitch) * dist,
      target[2] + Math.cos(yaw) * Math.cos(pitch) * dist,
    ];
    camera.shift = narrow() ? [0, 0] : [0.41, 0.13];
    camera.update(aspect, 0.5, 80);
  }

  function draw() {
    fitCanvas(canvas, phone ? 1.75 : 2);
    gl.viewport(0, 0, canvas.width, canvas.height);
    place();
    const [r, g, b] = state.colours.uLand.map((v) => v * state.colours.uLight);
    gl.clearColor(r, g, b, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    surface.use();
    surface.set({
      ...bay.uniforms(camera.matrix), uInfo: 2, uRamp: 3, uYears: 4, ...state.colours,
      uLevel: state.level, uLayer: state.layer, uPrev: state.prev, uMix: smooth(state.mix),
    });
    bay.draw();
    const w = canvas.clientWidth, h = canvas.clientHeight;
    for (const { el, at } of labels) {
      const p = camera.project(at);
      el.style.transform = `translate(${((p.x + 1) / 2) * w}px, ${((1 - p.y) / 2) * h}px) translate(-50%, -50%)`;
    }
  }

  function readProbe() {
    if (!state.pointer) { probe.hidden = true; return; }
    const [nx, ny, px, py] = state.pointer;
    const hit = bay.hit(camera.eye, camera.ray(nx, ny), 40, 500);
    if (!hit) { probe.hidden = true; return; }
    const i = clamp(Math.floor((hit[0] + bay.width / 2) / cell), 0, cols - 1);
    const j = clamp(Math.floor((hit[2] + bay.depth / 2) / cell), 0, rows - 1);
    const k = j * cols + i;
    if (mask[k]) { probe.hidden = true; return; }
    const from = year[k] > 1 ? `surveyed ${1900 + year[k]}` : "no survey, filled in";
    probe.textContent = `${heights[k].toFixed(1).replace("-", "\u2212")} m\n\u00b1${(unc[k] / 50).toFixed(1)}${unc[k] === 255 ? "+" : ""} m\n${from}`;
    probe.hidden = false;
    probe.style.transform = `translate(${px > canvas.clientWidth - 200 ? px - 165 : px + 18}px, ${py + 14}px)`;
  }

  function report() {
    const drop = -state.level;
    levelNow.textContent = `${drop > 0.04 ? "\u2212" : ""}${drop.toFixed(1)} m`;
    const share = Math.round((100 * deeper[Math.min(300, Math.round(drop * 10))]) / water);
    levelWet.textContent = drop < 0.05 ? "All under water" : `${share}% still under water`;
  }

  const notes = [
    `<p>Metres above or below NAVD88. The deepest cell here is ${Math.abs(meta.deepest)} m down. Heights are drawn ${EXAGGERATION} times too tall so you can see them.</p>`,
    `<p class="ramp"><span>0</span><i class="ramp-unc"></i><span>4 m or more</span></p><p>NOAA’s vertical uncertainty for each cell. Dredged channels are tight; the gaps between surveys are not.</p>`,
    `<p class="years"><span style="--c:${yearColour(34)}">1934</span><span style="--c:${yearColour(80)}">1980</span><span style="--c:${yearColour(106)}">2006</span><span style="--c:${yearColour(120)}">2020</span><span style="--c:${yearColour(126)}">2026</span><span style="--c:${yearColour(1)}">No survey</span></p><p>${Math.round(meta.share_2026)}% of this floor was surveyed in 2026, and ${Math.round(meta.share_1934)}% was last measured in 1934. The grey ${Math.round(meta.share_filled)}% is filled in without a survey.</p>`,
  ];
  const showLayer = (k) => {
    layerButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
    layerNote.innerHTML = notes[k];
    if (k !== state.layer) { state.prev = state.layer; state.layer = k; state.mix = still ? 1 : 0; }
    wake();
  };
  layerButtons.forEach((b, k) => b.addEventListener("click", () => showLayer(k)));
  showLayer(0);

  slider.addEventListener("input", () => { intro = null; state.goal = -slider.value; wake(); });

  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    drag = [e.clientX, e.clientY, state.yawGoal, state.tiltGoal];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag) {
      state.yawGoal = clamp(drag[2] - (e.clientX - drag[0]) * 0.18, -70, 60);
      state.tiltGoal = clamp(drag[3] + (e.clientY - drag[1]) * 0.12, -24, 28);
      state.pointer = null;
    } else if (e.pointerType !== "touch") {
      const box = canvas.getBoundingClientRect();
      const px = e.clientX - box.left, py = e.clientY - box.top;
      state.pointer = [(px / box.width) * 2 - 1, 1 - (py / box.height) * 2, px, py];
    }
    wake();
  });
  canvas.addEventListener("pointerup", () => { drag = null; });
  canvas.addEventListener("pointerleave", () => { state.pointer = null; wake(); });

  function wake() { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (intro !== null) {
      // Once, on arrival: let the water down and back up to show what the slider does.
      intro += dt;
      state.goal = -13 * smooth((intro - 0.9) / 2.6) * (1 - smooth((intro - 4.6) / 2.4));
      if (intro > 7.2) { intro = null; state.goal = 0; }
      slider.value = -state.goal;
    }
    const ease = still ? 1 : 1 - Math.exp(-dt * 10);
    state.level = lerp(state.level, state.goal, ease);
    if (Math.abs(state.level - state.goal) < 0.01) state.level = state.goal;
    state.yaw = lerp(state.yaw, state.yawGoal, ease);
    state.tilt = lerp(state.tilt, state.tiltGoal, ease);
    state.mix = Math.min(1, state.mix + dt * 2.2);
    report();
    draw();
    readProbe();
    const busy = intro !== null || state.level !== state.goal || state.mix < 1 ||
      Math.abs(state.yaw - state.yawGoal) + Math.abs(state.tilt - state.tiltGoal) > 0.01;
    if (visible && busy) requestAnimationFrame(frame); else running = false;
  }

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); }).observe(root);
  window.addEventListener("resize", wake);
  if (!still) intro = 0;
  root.classList.add("is-live");
  wake();
  // Used to render stills for the poster and for tests.
  window.harborView = {
    state, show(level, layer = 0) { intro = null; visible = false; state.level = state.goal = -level; slider.value = level; showLayer(layer); state.mix = 1; report(); draw(); },
  };
}
