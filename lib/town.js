// The whole machine: one voxel picture of a real app (phone, DNS, the front gate, a load balancer,
// app servers, a cache, the database and its replicas, a queue and its worker, an AI corner...).
// Each part is drawn as a pale blueprint until you open one of its chapters, then it lights up.
// Requests run along the roads between the parts. Click a part to see what it does and where to learn it.
import { h, progress, loop, reducedMotion } from "./core.js";
import { find } from "./catalog.js";
import { Scene, shade, rackScene, booksScene } from "./voxel.js";
import { phone, drum, screen } from "./art.js";

const INK = "#22252e", BLUE = "#4f8ef7", PURPLE = "#7b61ff", TEAL = "#22b8a0", ORANGE = "#ff7a45", YELLOW = "#ffd23f",
  PINK = "#ff7eb6", GREEN = "#3ee08f", RED = "#ff5a4f", GOLD = "#f2b705", PAPER = "#f4f1ea", STEEL = "#9aa3b5";

/** The parts. at: where the name tag sits (voxel x, y, z). ch: the chapters that teach it. */
export const PARTS = [
  { id: "client", name: "The phone", role: "Where every request starts and every page gets drawn: rendering, API calls, live updates and offline edits.",
    ch: ["request-journey", "rendering", "apis", "realtime", "sync"], at: [3, 34, 10],
    draw(s) { phone(s, 1, 34, 0, (i, k) => (k > 4 ? BLUE : k === 4 ? "#ffffff" : k > 1 ? "#dfe6f3" : "#c9d3e6")); } },
  { id: "dns", name: "DNS", role: "Turns a name like shop.com into the address of a machine, before anything else can happen.",
    ch: ["request-journey"], at: [9, 28, 8],
    draw(s) {
      s.put(9, 28, 0, STEEL);
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) {
        if (Math.hypot(i, j, k) > 2.8) continue;
        const land = Math.sin(i * 1.3 + k) + Math.cos(j * 1.1 - k * 0.7) > 0.6;
        s.put(9 + i, 28 + j, 4 + k, land ? "#3fae5a" : "#2a78d6", { top: land ? "#6fd17d" : "#5aa0f0" });
      }
    } },
  { id: "gate", name: "The front gate", role: "Checks who you are and how often you've asked. Too many requests and the barrier stays down.",
    ch: ["auth", "rate-limiting"], at: [3, 24, 7],
    draw(s) {
      s.box(0, 24, 0, 1, 1, 5, "#5a6170"); s.box(6, 24, 0, 1, 1, 5, "#5a6170");
      s.box(0, 24, 5, 7, 1, 1, RED, (i) => ({ color: i % 2 ? "#f4f6fa" : RED }));
      s.put(6, 24, 6, YELLOW, { top: "#ffe58a" });
    } },
  { id: "lb", name: "Load balancer", role: "Spreads requests across the servers, skips the sick ones, and shapes how slow the slowest request is.",
    ch: ["load-balancing", "tail-latency"], at: [3, 15, 4],
    draw(s) {
      s.box(1, 13, 0, 5, 5, 3, TEAL, (i, j, k) => ({ faces: { top: (i === 2 || j === 2) && i > 0 && j > 0 && i < 4 && j < 4 ? "#ffffff" : (i + j) % 2 ? "#8af0dc" : "#6fe3cb", left: k === 1 && j === 4 && i % 2 ? YELLOW : undefined, right: k === 1 && i === 4 && j % 2 ? YELLOW : undefined } }));
    } },
  { id: "servers", name: "App servers", role: "Run your code: handlers, business rules, state machines. Add more of them when traffic climbs.",
    ch: ["crud-layers", "state-machines", "patterns", "autoscaling"], at: [15, 15, 8],
    draw(s) { for (const y of [5, 14, 23]) rackScene(s, 14, y, 0, 7); } },
  { id: "cache", name: "Cache", role: "Keeps a recent copy of popular answers in memory, so most requests never reach the database.",
    ch: ["caching"], at: [24, 6, 4],
    draw(s) { s.box(23, 5, 0, 3, 3, 3, ORANGE, (i, j, k) => ({ faces: { top: (i + j) % 2 ? "#ffd27a" : "#ffb08a", left: k === 1 && i === 1 ? "#fff3b0" : undefined, right: k === 1 && j === 1 ? "#fff3b0" : undefined } })); } },
  { id: "db", name: "Database", role: "The source of truth. Indexes make reads fast; transactions keep money and stock correct.",
    ch: ["indexes", "transactions", "migrations"], at: [25, 15, 9],
    draw(s) { drum(s, 23, 13, 0, 3); } },
  { id: "replicas", name: "Replicas and shards", role: "Copies and slices of the data on other machines. They must agree on who leads and what's true.",
    ch: ["replication", "sharding", "consensus"], at: [34, 10, 8],
    draw(s) {
      drum(s, 32, 8, 0, 2, "#6aa0ff"); drum(s, 32, 18, 0, 2, "#6aa0ff");
      for (const [x, z] of [[33, 5], [34, 5], [35, 5], [33, 6], [35, 6]]) s.put(x, 10, z, GOLD, { top: "#ffe066" });
    } },
  { id: "queue", name: "Queue and worker", role: "Slow jobs wait in line for a worker. Retries need backoff, and a job done twice must not charge twice.",
    ch: ["queues", "retries", "idempotency"], at: [27, 31, 3],
    draw(s) {
      s.box(21, 30, 0, 10, 3, 1, "#3a3f4a", (i, j) => ({ faces: { top: j === 1 ? (i % 2 ? "#4a505d" : "#5a6170") : "#2c303a" } }));
      for (const x of [22, 25, 28]) s.box(x, 30, 1, 2, 3, 1, PAPER, (i, j) => ({ faces: { top: j === 1 && i === 0 ? PURPLE : "#ffffff" } }));
      rackScene(s, 32, 30, 0, 5);
    } },
  { id: "ai", name: "The AI corner", role: "A language model that reads your documents, calls tools through MCP, and streams answers and UI back.",
    ch: ["llm-basics", "rag", "agents", "mcp", "genui"], at: [40, 31, 7],
    draw(s) {
      s.box(38, 29, 0, 4, 4, 4, STEEL, (i, j, k) => ({ faces: { left: j === 3 && k === 2 && (i === 0 || i === 3) ? "#22e0b0" : j === 3 && k === 1 && i > 0 && i < 3 ? "#5a6170" : undefined } }));
      s.box(39, 30, 4, 2, 2, 1, "#5a6170"); s.put(39, 30, 5, YELLOW);
      booksScene(3, s, 38, 24, 0);
    } },
  { id: "dash", name: "Dashboards", role: "Traces and graphs that show what's slow, and the arithmetic that says how big things must be.",
    ch: ["observability", "estimation"], at: [12, 37, 8],
    draw(s) {
      const bars = [2, 4, 3, 5, 1];
      screen(s, 8, 37, 0, 8, 7, (i, r) => (r === 0 ? (i < 3 ? GREEN : "#2c303a") : i < 5 && 5 - r < bars[i] ? [BLUE, TEAL, YELLOW, ORANGE, PINK][i] : i === 5 && r === 2 ? RED : "#1e2129"), "#3a3f4a");
    } },
  { id: "deploy", name: "Launch pad", role: "Where new versions go out: a few servers first, watch the numbers, then everyone. Schema changes too.",
    ch: ["deploys", "migrations"], at: [38, 3, 9],
    draw(s) {
      s.box(36, 1, 0, 5, 5, 1, "#5a6170", (i, j) => ({ faces: { top: (i + j) % 2 ? "#ffd23f" : "#3a3f4a" } }));
      s.box(38, 3, 1, 2, 2, 5, "#eef0f5", (i, j, k) => (k === 3 ? { faces: { left: BLUE, right: "#3a6fd0" } } : {}));
      s.box(38, 3, 6, 2, 2, 1, RED); s.put(37, 3, 1, RED).put(40, 3, 1, RED).put(38, 2, 1, RED).put(38, 5, 1, RED);
    } },
  { id: "atlas", name: "Every kind of app", role: "The same parts, arranged thirteen ways: from a static blog to ride-hailing and payments.",
    ch: ["app-types"], at: [3, 2, 9],
    draw(s) {
      for (const [x, y, hh, c] of [[1, 1, 4, BLUE], [3, 1, 7, PURPLE], [1, 3, 3, PINK], [3, 3, 5, YELLOW], [5, 1, 2, TEAL]])
        s.box(x, y, 0, 2, 2, hh, c, (i, j, k) => ({ faces: { left: k % 2 && j === 1 && i === 0 ? "#fff8c4" : undefined, right: k % 2 && i === 1 && j === 0 ? "#fff8c4" : undefined } }));
    } },
];
export const partOf = (chapterId) => PARTS.find((p) => p.ch.includes(chapterId));

/** Roads: axis-aligned runs of tiles on the ground ([x0, y0, x1, y1]). Requests ride along them. */
const ROADS = [[3, 18, 3, 33], [3, 28, 6, 28], [6, 15, 12, 15], [12, 6, 12, 24], [12, 6, 13, 6], [12, 24, 13, 24],
  [17, 6, 22, 6], [17, 15, 22, 15], [17, 24, 20, 24], [20, 6, 20, 31], [28, 15, 30, 15], [30, 10, 30, 20], [30, 10, 31, 10], [30, 20, 31, 20], [35, 31, 37, 31]];

/** Trips: legs a packet travels, vanishing inside a part between legs. */
const TRIPS = [
  { c: GREEN, legs: [[[3, 33], [3, 18]], [[6, 15], [12, 15], [12, 6], [13, 6]], [[17, 6], [22, 6]]] },
  { c: ORANGE, legs: [[[3, 33], [3, 18]], [[6, 15], [13, 15]], [[17, 15], [22, 15]], [[28, 15], [30, 15], [30, 10], [31, 10]]] },
  { c: PURPLE, legs: [[[3, 33], [3, 18]], [[6, 15], [12, 15], [12, 24], [13, 24]], [[17, 24], [20, 24], [20, 31], [21, 31]], [[35, 31], [37, 31]]] },
  { c: BLUE, legs: [[[3, 33], [3, 28], [5.5, 28]], [[5.5, 28], [3, 28], [3, 33]]] },
  { c: RED, legs: [[[3, 33], [3, 25]], [[3, 25], [3, 33]]] },
];

const GX = 43, GY = 40;
const mix = (a, b, t) => {
  const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
const ghost = (c) => mix(mix(c, "#8f9bb0", 0.6), "#e4e9f1", 0.42);

/** Build the picture. lit(part) says whether a part is drawn in colour. */
function build(lit) {
  const s = new Scene();
  const road = new Set();
  for (const [x0, y0, x1, y1] of ROADS) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) road.add(`${x},${y}`);
  s.box(0, 0, -1, GX, GY, 1, "#e6eaf1", (i, j) => {
    const r = road.has(`${i},${j}`);
    return { faces: { top: r ? ((i + j) % 2 ? "#b7c0ce" : "#c0c8d5") : (i + j) % 2 ? "#e9edf3" : "#e2e7ee", left: "#c4ccd8", right: "#a3adbc" } };
  });
  s.box(0, GY - 1, -2, GX, 1, 1, "#b3bccb"); s.box(GX - 1, 0, -2, 1, GY, 1, "#8f9aab");
  // a few trees, always in colour, so the board reads as a little town
  for (const [x, y, hh] of [[10, 2, 2], [20, 1, 3], [40, 10, 2], [40, 20, 3], [24, 22, 2], [18, 35, 3], [33, 26, 2], [9, 8, 3], [27, 1, 2]]) {
    s.box(x + 1, y + 1, 0, 1, 1, hh, "#8a5a3b");
    s.box(x, y, hh, 3, 3, 2, "#3fae5a", (i, j, k) => ((i !== 1 && j !== 1) && k === 1 ? false : { faces: { top: (i + j) % 2 ? "#6fd17d" : "#5cc46c" } }));
    s.put(x + 1, y + 1, hh + 2, "#5cc46c", { top: "#8fe08a" });
  }
  for (const p of PARTS) { s.map = lit(p) ? null : ghost; p.draw(s); }
  s.map = null;
  return s;
}

/** A tiny iso cube for a packet. */
const cube = (c) => `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 0 8 2 4 4 0 2Z" fill="${shade(c, 1.35)}"/><path d="M0 2 4 4 4 8 0 6Z" fill="${c}"/><path d="M8 2 4 4 4 8 8 6Z" fill="${shade(c, 0.72)}"/></svg>`;

/**
 * The town. opts.focus: a part id to highlight (chapter pages); opts.compact: no side panel, no tags.
 * Returns an element.
 */
export function town({ focus = null, compact = false, done = progress.read() } = {}) {
  const opened = (id) => !!done[id]?.visited;
  const isLit = (p) => p.id === focus || p.ch.some(opened);
  const s = build(isLit);
  const svg = s.svg({ cls: "town-svg", label: "A whole app drawn as a little town: a phone, DNS, a front gate, a load balancer, three app servers, a cache, a database with replicas, a queue with a worker, dashboards, a launch pad and an AI corner, joined by roads" });
  const [W, H] = s.size;
  const pos = (x, y, z) => { const [px, py] = s.project(x, y, z); return [(px / W) * 100, (py / H) * 100]; };

  const stage = h("div.town-stage", { style: { aspectRatio: `${W} / ${H}` } });
  stage.innerHTML = svg;
  const layer = h("div.town-layer");
  stage.append(layer);

  // name tags
  let sel = null;
  const panel = compact ? null : h("div.town-panel", { "aria-live": "polite" });
  const tags = PARTS.map((p) => {
    const [l, t] = pos(...p.at), n = p.ch.filter(opened).length;
    const tag = h(compact ? "span.town-tag" : "button.town-tag", {
      type: compact ? null : "button", style: { left: `${l}%`, top: `${t}%` },
      class: `town-tag${isLit(p) ? " lit" : ""}${p.id === focus ? " focus" : ""}${n === p.ch.length ? " full" : ""}`,
      "aria-label": compact ? null : `${p.name}: ${n} of ${p.ch.length} chapters opened`,
      onclick: compact ? null : () => select(p),
    }, h("span.town-dot"), h("span.town-name", p.name));
    layer.append(tag);
    return [p, tag];
  });
  function select(p) {
    sel = p;
    for (const [q, t] of tags) t.classList.toggle("on", q === p);
    if (!panel) return;
    const chs = p.ch.map(find).filter(Boolean), nxt = chs.find((c) => !opened(c.id)) || chs[0];
    const n = chs.filter((c) => opened(c.id)).length;
    panel.replaceChildren(
      h("div.town-pk", n ? (n === chs.length ? "fully lit" : `${n} of ${chs.length} opened`) : "still a blueprint"),
      h("h3", p.name), h("p", p.role),
      h("ul.town-chs", chs.map((c) => h("li", { class: opened(c.id) ? "done" : "" }, h("a", { href: `/learn?c=${c.id}` }, h("span.town-ck", { "aria-hidden": "true" }), c.title)))),
      h("a.btn.small.primary", { href: `/learn?c=${nxt.id}` }, n === chs.length ? `Revisit: ${nxt.title} →` : `${n ? "Next" : "Start"}: ${nxt.title} →`));
  }

  // requests riding the roads
  if (!reducedMotion()) {
    const pk = TRIPS.map((t, i) => {
      const el = h("i.town-pk", { html: cube(t.c), style: { width: `${(8 / W) * 100}%` } });
      layer.append(el);
      const legs = t.legs.map((pts) => {
        const seg = pts.slice(1).map((q, k) => Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]));
        return { pts, seg, len: seg.reduce((a, b) => a + b, 0) };
      });
      return { el, legs, leg: 0, d: -i * 7, wait: 0 };
    });
    const SPEED = 9; // tiles per second
    const L = loop((dt) => {
      for (const p of pk) {
        if (p.wait > 0) { p.wait -= dt; p.el.style.opacity = "0"; continue; }
        p.d += dt * SPEED;
        if (p.d < 0) { p.el.style.opacity = "0"; continue; }
        const leg = p.legs[p.leg];
        if (p.d >= leg.len) { p.leg = (p.leg + 1) % p.legs.length; p.d = 0; p.wait = p.leg ? 0.35 : 1.6; continue; }
        let d = p.d, k = 0;
        while (d > leg.seg[k]) d -= leg.seg[k++];
        const a = leg.pts[k], b = leg.pts[k + 1], f = leg.seg[k] ? d / leg.seg[k] : 0;
        const [l, t] = pos(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, -1);
        p.el.style.left = `${l}%`; p.el.style.top = `${t}%`; p.el.style.opacity = "1";
      }
    }, stage);
    L.start();
  }

  const lit = PARTS.filter(isLit).length;
  if (!compact) {
    const first = (focus && PARTS.find((p) => p.id === focus)) || PARTS.find((p) => !p.ch.every(opened)) || PARTS[0];
    select(first);
    return h("div.town", h("div.town-pic", stage, h("p.town-legend",
      h("span", h("b", `${lit} of ${PARTS.length}`), " parts lit"),
      h("span.town-key", h("i", { style: { background: GREEN } }), "cache hit"), h("span.town-key", h("i", { style: { background: ORANGE } }), "database"),
      h("span.town-key", h("i", { style: { background: PURPLE } }), "job"), h("span.town-key", h("i", { style: { background: RED } }), "turned away"))), panel);
  }
  return h("div.town.compact", stage);
}
