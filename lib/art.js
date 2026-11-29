// Chapter art: a "goal first" card that says what a piece of an app is for before how it works,
// a "why?" chain you dig through one level at a time, and voxel stickers of the things themselves
// (servers, databases, queues, a canary for deploys...). Everything is original pixel art.
import { h } from "./core.js";
import { burst } from "./pixel.js";
import { Scene, shade, rackScene, booksScene } from "./voxel.js";

/** What this part of an app is for, before how it does it. needs: short requirement strings. */
export function goal(html, needs = []) {
  return h("aside.goal",
    h("div.goal-k", h("span.goal-ic", { "aria-hidden": "true" }), "The goal first"),
    h("div.goal-b", { html }),
    needs.length ? h("ul.goal-needs", needs.map((n, i) => h("li", h("b", `need ${i + 1}`), n))) : null);
}

/**
 * Dig down: a claim, then "Why?" one level at a time, until bedrock (a fact we take as given).
 * steps: [{ q, a }]; axiom: { name, html }.
 */
export function whyChain({ claim, steps, axiom }) {
  let shown = 0;
  const list = h("ol.why-list");
  const more = h("button.btn.small.primary.why-go", { type: "button", onclick: () => reveal(shown + 1, true) });
  const all = h("button.btn.small.why-all", { type: "button", onclick: () => reveal(steps.length + 1, false) }, "Show all");
  const depth = h("span.why-depth");
  const rows = steps.map((st, i) => h("li.why-step", { style: { "--d": String(i / Math.max(1, steps.length)) } },
    h("div.why-q", h("span.why-n", String(i + 1)), st.q || "Why?"), h("div.why-a", { html: st.a })));
  const bed = h("li.why-axiom",
    h("div.why-rock", { "aria-hidden": "true" }, Array.from({ length: 16 }, (_, k) => h("i", { style: { "--k": String(k % 4) } }))),
    h("div.why-ax", h("span.why-tag", "Bedrock"), h("b", axiom.name), h("div", { html: axiom.html })));
  function reveal(n, celebrate) {
    shown = Math.min(steps.length + 1, n);
    list.replaceChildren(...rows.slice(0, Math.min(shown, steps.length)), ...(shown > steps.length ? [bed] : []));
    const left = steps.length - shown;
    more.hidden = shown > steps.length; all.hidden = more.hidden;
    more.textContent = left > 0 ? `Why? (${left + 1} more down)` : "Why? (last one)";
    depth.textContent = shown ? `depth ${Math.min(shown, steps.length)} of ${steps.length}${shown > steps.length ? " · bedrock" : ""}` : `${steps.length} levels to bedrock`;
    if (celebrate && shown > steps.length) burst(bed);
  }
  reveal(0, false);
  return h("div.why", h("div.why-head", h("span.eyebrow", "Ask why until it stops"), depth),
    h("p.why-claim", { html: claim }), list, h("div.why-nav", more, all));
}

// ---------------------------------------------------------------------------------------------
// The pieces every scene is built from
// ---------------------------------------------------------------------------------------------
const INK = "#22252e", STEEL = "#9aa3b5", PAPER = "#f4f1ea", BLUE = "#4f8ef7", PURPLE = "#7b61ff", TEAL = "#22b8a0",
  ORANGE = "#ff7a45", YELLOW = "#ffd23f", PINK = "#ff7eb6", GREEN = "#3ee08f", RED = "#ff5a4f", GOLD = "#f2b705";

/** A phone standing up, screen facing you. paint(i, k) colours the screen pixel at column i, row k (0 = bottom). */
export function phone(s, x, y, z, paint) {
  s.box(x, y, z, 5, 1, 9, INK, (i, j, k) => {
    const scr = i > 0 && i < 4 && k > 0 && k < 8;
    const c = scr ? (paint ? paint(i - 1, k - 1) : "#e8ecf3") : k === 0 && i === 2 ? "#454b59" : INK;
    return { faces: { left: c, right: i === 4 ? shade(INK, 0.8) : c, top: "#3a3f4a" } };
  });
}
/** A database drum: n disks with seams and a status light on each. */
export function drum(s, x, y, z, n = 3, color = BLUE, light = GREEN) {
  const corner = (i, j) => (i === 0 || i === 4) && (j === 0 || j === 4);
  for (let d = 0; d < n; d++) {
    const zz = z + d * 3;
    s.box(x, y, zz, 5, 5, 2, color, (i, j, k) => (corner(i, j) ? false : { faces: {
      top: d === n - 1 && k === 1 ? ((i + j) % 2 ? shade(color, 1.5) : shade(color, 1.35)) : undefined,
      right: i === 4 && j === 3 && k === 1 ? (d === n - 1 ? YELLOW : light) : undefined,
      left: j === 4 && k === 0 ? shade(color, 0.8) : undefined } }));
    if (d < n - 1) s.box(x, y, zz + 2, 5, 5, 1, shade(color, 0.55), (i, j) => (corner(i, j) ? false : {}));
  }
}
/** A flat screen standing up (a browser, a dashboard). paint(i, k) colours the pixel at column i, row k from the top. */
export function screen(s, x, y, z, w, hh, paint, frame = "#3a3f4a") {
  s.box(x, y, z, w, 1, hh, frame, (i, j, k) => {
    const row = hh - 1 - k, c = i > 0 && i < w - 1 && row > 0 && row < hh - 1 ? paint(i - 1, row - 1) : frame;
    return { faces: { left: c, right: i === w - 1 ? shade(frame, 0.75) : c, top: shade(frame, 1.3) } };
  });
}
/** A packet: one small bright cube. */
export const packet = (s, x, y, z, c = YELLOW) => s.put(x, y, z, c, { top: shade(c, 1.4) });

// ---------------------------------------------------------------------------------------------
// The scenes, one or two per chapter
// ---------------------------------------------------------------------------------------------
export const SCENES = {
  // a phone on the left, packets flying along a wire, a server on the right
  journey(s) {
    phone(s, 0, 10, 0, (i, k) => (k > 4 ? BLUE : k === 4 ? "#ffffff" : k > 1 ? "#dfe6f3" : "#c9d3e6"));
    for (let x = 5; x < 15; x++) s.put(x, 10, 0, "#c9ccd6", { top: x % 2 ? "#e6e8ee" : "#d6d9e1" });
    [6, 9, 12].forEach((x, n) => packet(s, x, 10, 1, [YELLOW, ORANGE, PINK][n]));
    rackScene(s, 15, 9, 0, 7);
  },
  // a globe: oceans and pixel continents
  globe(s) {
    const R = 5.2;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) for (let k = -6; k <= 6; k++) {
      if (Math.hypot(i, j, k) > R) continue;
      const land = (Math.sin(i * 0.9 + k * 0.6) + Math.cos(j * 0.8 - k * 0.5)) > 0.75;
      s.put(i + 6, j + 6, k + 6, land ? "#3fae5a" : "#2a78d6", { top: land ? "#6fd17d" : "#5aa0f0" });
    }
    s.put(11, 6, 9, ORANGE, { top: "#ffb08a" }); s.put(6, 11, 9, PINK, { top: "#ffc3d6" });
  },
  // a browser window: tab bar, a hero block, text lines and a button
  browser(s) {
    const W = 11, H = 9;
    screen(s, 0, 0, 0, W, H, (i, r) => {
      if (r === 0) return i < 3 ? "#ff5a4f" : "#cfd5e0";
      if (r >= 1 && r <= 3) return i < 5 ? PURPLE : "#e8ecf3";
      if (r === 4 || r === 5) return i < 7 - r ? "#9aa3b5" : "#f4f6fa";
      if (r === 6) return i >= 5 && i <= 7 ? TEAL : "#f4f6fa";
      return "#f4f6fa";
    });
    s.box(4, 1, 0, 3, 2, 1, "#3a3f4a");
  },
  // client and server with a pipe, packets going both ways
  apis(s) {
    s.box(0, 0, 0, 4, 4, 4, BLUE, (i, j, k) => ({ faces: { top: (i + j) % 2 ? "#8db8ff" : "#a9c8ff" } }));
    s.box(12, 0, 0, 4, 4, 6, PURPLE, (i, j, k) => ({ faces: { top: (i + j) % 2 ? "#b9a3ff" : "#cbbaff", left: j === 3 && k % 2 && i > 0 && i < 3 ? GREEN : undefined } }));
    for (let x = 4; x < 12; x++) s.put(x, 1, 1, "#c9ccd6", { top: "#e6e8ee" }), s.put(x, 3, 1, "#c9ccd6", { top: "#e6e8ee" });
    packet(s, 6, 1, 2, YELLOW); packet(s, 9, 3, 2, ORANGE);
  },
  // a layered cake: network, controller, service, repository, database
  layers(s) {
    [["#2a78d6", 9], ["#eb6834", 8], ["#1baf7a", 7], ["#6250d6", 6], ["#eda100", 5]].forEach(([c, w], n) => {
      const o = (9 - w) / 2 | 0;
      s.box(o, o, n * 2, w, w, 2, c, (i, j, k) => ({ faces: { top: k === 1 ? ((i + j) % 2 ? shade(c, 1.35) : shade(c, 1.5)) : undefined } }));
    });
  },
  // a B-tree: a root, two branches, four leaves, posts between
  btree(s) {
    const slab = (x, y, z, w, c) => s.box(x, y, z, w, 3, 1, c, (i) => ({ faces: { top: i % 2 ? shade(c, 1.3) : shade(c, 1.5) } }));
    slab(6, 0, 8, 6, PURPLE);
    for (const x of [1, 11]) { s.box(x + 2, 1, 5, 1, 1, 3, "#9aa3b5"); slab(x, 0, 4, 6, BLUE); }
    for (const x of [0, 4, 10, 14]) { s.box(x + 1, 1, 1, 1, 1, 3, "#9aa3b5"); slab(x, 0, 0, 4, TEAL); }
    s.put(15, 1, 1, ORANGE, { top: "#ffb08a" });   // the row we were looking for
  },
  // a padlock with a key next to it
  lock(s) {
    s.box(0, 0, 0, 6, 3, 5, GOLD, (i, j, k) => ({ faces: { left: j === 2 && i >= 2 && i <= 3 && k >= 1 && k <= 3 ? (k === 1 ? INK : "#2c303a") : undefined, top: "#ffd970" } }));
    for (const [i, k] of [[1, 5], [1, 6], [1, 7], [2, 8], [3, 8], [4, 7], [4, 6], [4, 5]]) s.put(i, 1, k, STEEL, { top: "#d9dee8" });
    s.box(8, 3, 0, 1, 6, 1, "#c9ccd6", () => ({ faces: { top: "#eef0f5" } }));
    s.box(7, 9, 0, 3, 3, 1, "#c9ccd6", (i, j) => (i === 1 && j === 1 ? false : { faces: { top: "#eef0f5" } }));
    s.put(9, 4, 0, "#c9ccd6", { top: "#eef0f5" }); s.put(9, 6, 0, "#c9ccd6", { top: "#eef0f5" });
  },
  // a database with a small, fast, glowing cache in front of it
  cache(s) {
    drum(s, 6, 0, 0, 3, BLUE);
    s.box(0, 6, 0, 3, 3, 3, ORANGE, (i, j, k) => ({ faces: { top: (i + j) % 2 ? YELLOW : "#ffe58a", left: k === 1 && i === 1 ? YELLOW : undefined } }));
    for (let x = 3; x < 6; x++) s.put(x, 7, 0, "#c9ccd6", { top: "#e6e8ee" });
    packet(s, 4, 7, 1, GREEN);
  },
  // one balancer fanning out to three servers
  balancer(s) {
    s.box(0, 4, 0, 3, 3, 3, TEAL, (i, j, k) => ({ faces: { top: (i + j) % 2 ? "#5fe0c8" : "#8af0dc" } }));
    for (const [y, hh] of [[0, 5], [4, 6], [8, 4]]) {
      for (let x = 3; x < 9; x++) s.put(x, y + 1 + Math.round(((4 - y) / 8) * (8 - x) * 0.5), 0, "#c9ccd6", { top: "#e6e8ee" });
      rackScene(s, 9, y, 0, hh);
    }
    packet(s, 5, 5, 1, YELLOW); packet(s, 6, 2, 1, PINK);
  },
  // a conveyor of jobs heading into a worker
  queue(s) {
    s.box(0, 0, 0, 14, 3, 1, "#5a6170", (i) => ({ faces: { top: i % 2 ? "#3a3f4a" : "#454b59" } }));
    [BLUE, ORANGE, TEAL, PINK, YELLOW, PURPLE].forEach((c, n) => s.box(1 + n * 2, 1, 1, 1, 1, 1, c));
    s.box(13, -1, 0, 4, 5, 5, PURPLE, (i, j, k) => ({ faces: { left: j === 4 && k >= 1 && k <= 2 && i >= 1 && i <= 2 ? INK : undefined, top: "#b9a3ff" } }));
    s.put(14, 1, 5, GREEN, { top: "#9bf0b4" });
  },
  // a bucket of tokens with one dropping in
  bucket(s) {
    s.box(0, 0, 0, 7, 7, 5, "#5aa0f0", (i, j, k) => {
      const wall = i === 0 || i === 6 || j === 0 || j === 6;
      if (!wall && k > 0) return k <= 2 ? { color: GOLD, faces: { top: (i + j) % 2 ? "#ffe066" : "#ffd23f" } } : false;
      return { faces: { top: "#9cc8ff", left: k === 4 ? "#3a6fd0" : undefined } };
    });
    s.put(3, 3, 8, GOLD, { top: "#ffe066" });
  },
  // a hash ring of colored keys and four servers on it
  ring(s) {
    const cols = [BLUE, ORANGE, TEAL, YELLOW];
    for (let a = 0; a < 64; a++) {
      const t = (a / 64) * Math.PI * 2, i = Math.round(7 + Math.cos(t) * 6.4), j = Math.round(7 + Math.sin(t) * 6.4);
      s.put(i, j, 0, "#c9ccd6", { top: cols[Math.floor(a / 16)] });
    }
    [0, 16, 32, 48].forEach((a, n) => { const t = (a / 64) * Math.PI * 2; s.box(Math.round(7 + Math.cos(t) * 6.4), Math.round(7 + Math.sin(t) * 6.4), 1, 1, 1, 2, cols[n]); });
  },
  // a primary and two replicas
  replicas(s) {
    drum(s, 0, 4, 0, 3, PURPLE);
    drum(s, 8, 0, 0, 2, BLUE);
    drum(s, 8, 8, 0, 2, BLUE, ORANGE);
    for (let x = 5; x < 8; x++) packet(s, x, 6, 0, x === 6 ? YELLOW : "#c9ccd6");
  },
  // five servers round a table, the leader wearing a crown
  crown(s) {
    for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) if (Math.hypot(i - 7, j - 7) < 7.2) s.put(i, j, 0, "#c9ccd6", { top: (i + j) % 2 ? "#e6e8ee" : "#dde1e8" });
    for (let n = 0; n < 5; n++) {
      const t = (n / 5) * Math.PI * 2 + Math.PI / 4, x = Math.round(6 + Math.cos(t) * 5), y = Math.round(6 + Math.sin(t) * 5), lead = n === 2;
      s.box(x, y, 1, 3, 3, lead ? 5 : 4, lead ? TEAL : "#5a6170", (i, j, k) => ({ faces: { top: lead ? "#8af0dc" : "#7c8494", left: j === 2 && k % 2 && i === 1 ? (lead ? YELLOW : GREEN) : undefined } }));
      if (lead) {
        s.box(x, y, 6, 3, 3, 1, GOLD, (i, j) => (i === 1 && j === 1 ? false : { faces: { top: "#ffe066" } }));
        for (const [i, j] of [[0, 0], [2, 0], [0, 2], [2, 2]]) s.put(x + i, y + j, 7, GOLD, { top: "#ffe066" });
        s.put(x + 2, y + 1, 6, RED, { top: "#ff9a92" });
      }
    }
  },
  // a latency histogram with its long tail
  histogram(s) {
    [2, 5, 9, 7, 4, 2, 1, 1, 0, 1, 1, 3].forEach((hh, i) => { if (hh) s.box(i, 0, 0, 1, 2, hh, i >= 9 ? RED : BLUE, () => ({ faces: { top: i >= 9 ? "#ff9a92" : "#8db8ff" } })); });
    s.box(0, 2, -1, 12, 1, 1, "#c9ccd6");
  },
  // an hourglass: wait, then try again
  hourglass(s) {
    s.box(0, 0, 0, 7, 7, 1, "#a0703f"); s.box(0, 0, 10, 7, 7, 1, "#a0703f");
    for (let k = 1; k < 10; k++) {
      const r = Math.abs(k - 5) * 0.62 + 0.6;
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
        if (Math.hypot(i - 3, j - 3) > r) continue;
        const sand = (k <= 3) || (k >= 7 && k <= 8 && Math.hypot(i - 3, j - 3) < r - 0.8) || (k === 5 && i === 3 && j === 3);
        if (sand) s.put(i, j, k, "#e3b04b", { top: "#f3d27a" });
        else if (Math.hypot(i - 3, j - 3) > r - 1) s.put(i, j, k, "#cfe8f5", { top: "#e9f6fc" });
      }
    }
  },
  // a card being tapped twice, charged once
  card(s) {
    s.box(0, 0, 0, 10, 6, 1, "#2a78d6", (i, j) => ({ faces: { top: j === 1 ? INK : i >= 1 && i <= 2 && j >= 3 && j <= 4 ? GOLD : (i + j) % 3 ? "#5aa0f0" : "#4b90e6" } }));
    s.box(7, 6, 0, 3, 3, 3, PAPER, (i, j, k) => ({ faces: { left: k === 2 && i === 1 ? GREEN : undefined } }));
    s.put(8, 7, 3, GREEN, { top: "#9bf0b4" });
  },
  // a calculator for back-of-the-envelope maths
  calculator(s) {
    s.box(0, 0, 0, 7, 10, 1, "#3a3f4a", () => ({ faces: { top: "#454b59" } }));
    s.box(1, 1, 1, 5, 2, 1, "#9bf0b4", () => ({ faces: { top: "#c5f7d3" } }));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s.put(1 + i * 2, 4 + j * 2, 1, j === 2 && i === 2 ? ORANGE : "#e8ecf3", { top: j === 2 && i === 2 ? "#ffb08a" : "#ffffff" });
  },
  // a vault: money moves all at once or not at all
  vault(s) {
    s.box(0, 0, 0, 7, 7, 7, "#7c8494", (i, j, k) => {
      const d = Math.hypot(i - 3, k - 3);
      return { faces: { top: "#a3abbb", left: j === 6 && d < 2.9 ? (d < 1 ? GOLD : d < 2 ? "#5a6170" : "#9aa3b5") : undefined } };
    });
    s.box(8, 3, 0, 3, 2, 2, "#2f8f5b", (i, j, k) => ({ faces: { top: i === 1 ? "#eef2f6" : "#7be08f" } }));
  },
  // a canary on a perch: it goes first, so the rest are safe
  canary(s) {
    const Y2 = "#f2b705";
    s.box(0, 1, 0, 10, 1, 1, "#8a5a3b", () => ({ faces: { top: "#b07a4f" } }));
    s.put(4, 1, 1, ORANGE).put(6, 1, 1, ORANGE);
    s.box(2, 0, 2, 5, 3, 3, YELLOW, (i, j, k) => ({ faces: { top: "#ffe58a", left: j === 2 && k >= 1 && i >= 1 && i <= 3 ? Y2 : undefined } }));
    s.box(5, 0, 5, 3, 3, 3, YELLOW, (i, j, k) => ({ faces: { top: "#ffe58a", left: j === 2 && i === 1 && k === 1 ? INK : undefined } }));
    s.put(8, 1, 6, ORANGE, { top: "#ffb08a" });
    s.box(0, 1, 3, 2, 1, 1, Y2); s.put(0, 1, 4, Y2);
  },
  // two tables joined by a bridge of rows being copied across
  migrate(s) {
    const table = (x, c) => s.box(x, 0, 0, 5, 6, 1, c, (i, j) => ({ faces: { top: j === 0 ? shade(c, 0.85) : (i + j) % 2 ? shade(c, 1.45) : shade(c, 1.6) } }));
    table(0, BLUE); table(9, TEAL);
    for (let x = 5; x < 9; x++) s.put(x, 3, 0, "#c9ccd6", { top: "#e6e8ee" });
    packet(s, 6, 3, 1, YELLOW); packet(s, 8, 3, 1, ORANGE);
  },
  // a dashboard screen with a spike on its chart
  dashboard(s) {
    const line = [5, 5, 4, 5, 4, 4, 1, 0, 2, 4, 5, 4];
    screen(s, 0, 0, 0, 14, 9, (i, r) => (r === line[i] ? (i >= 6 && i <= 8 ? RED : TEAL) : r === 6 ? "#2a2d35" : "#1b1e25"), "#3a3f4a");
    s.box(6, 1, 0, 2, 2, 1, "#3a3f4a");
  },
  // servers of growing height: capacity follows traffic
  autoscale(s) {
    [3, 5, 7, 9].forEach((hh, n) => rackScene(s, n * 4, 0, 0, hh));
    s.box(0, 4, 0, 16, 1, 1, "#c9ccd6", (i) => ({ faces: { top: i % 4 === 3 ? GREEN : "#e6e8ee" } }));
  },
  // states as coloured stones joined in a loop
  states(s) {
    const pts = [[0, 0, TEAL], [6, 0, BLUE], [12, 0, PURPLE], [12, 6, ORANGE], [6, 6, PINK]];
    for (const [x, y, c] of pts) s.box(x, y, 0, 3, 3, 2, c, (i, j, k) => ({ faces: { top: k ? shade(c, 1.4) : undefined } }));
    for (let x = 3; x < 6; x++) s.put(x, 1, 0, "#c9ccd6", { top: "#e6e8ee" }); for (let x = 9; x < 12; x++) s.put(x, 1, 0, "#c9ccd6", { top: "#e6e8ee" });
    for (let y = 3; y < 6; y++) s.put(13, y, 0, "#c9ccd6", { top: "#e6e8ee" }); for (let x = 9; x < 12; x++) s.put(x, 7, 0, "#c9ccd6", { top: "#e6e8ee" });
    packet(s, 10, 1, 1, YELLOW);
  },
  // a plug, an adapter and a socket
  adapter(s) {
    s.box(0, 0, 0, 4, 4, 3, BLUE, () => ({ faces: { top: "#8db8ff" } }));
    s.box(4, 1, 1, 2, 1, 1, GOLD); s.box(4, 2, 1, 2, 1, 1, GOLD);
    s.box(6, 0, 0, 4, 4, 3, PURPLE, () => ({ faces: { top: "#b9a3ff" } }));
    s.box(10, 1, 1, 1, 2, 1, STEEL);
    s.box(11, 0, 0, 4, 4, 3, TEAL, () => ({ faces: { top: "#8af0dc" } }));
  },
  // a radio tower, its signal spreading out in rings on the ground
  tower(s) {
    for (const [r, c] of [[4, "#8af0dc"], [6.6, "#c5f5ea"]]) for (let a = 0; a < 48; a++) {
      const t = (a / 48) * Math.PI * 2; if (a % 4 === 3) continue;
      s.put(Math.round(7 + Math.cos(t) * r), Math.round(7 + Math.sin(t) * r), 0, TEAL, { top: c });
    }
    for (let k = 0; k < 11; k++) { const w = k < 4 ? 3 : 1, o = w === 3 ? 6 : 7; s.box(o, o, k, w, w, 1, k % 3 === 2 ? RED : "#c9ccd6", () => ({ faces: { top: k % 3 === 2 ? "#ff9a92" : "#eef0f5" } })); }
    s.put(7, 7, 11, RED, { top: "#ff9a92" });
  },
  // two devices sharing the same list
  sync(s) {
    const list = (i, k) => (k === 6 ? PURPLE : k % 2 ? "#ffffff" : i < 2 ? TEAL : "#e8ecf3");
    phone(s, 0, 6, 0, list);
    phone(s, 10, 6, 0, list);
    for (let x = 5; x < 10; x++) s.put(x, 6, 4, x === 7 ? YELLOW : "#c9ccd6", { top: x === 7 ? "#ffe58a" : "#e6e8ee" });
  },
  // a row of coloured tokens: text cut into pieces
  tokens(s) {
    [[3, PINK], [2, YELLOW], [4, TEAL], [2, BLUE], [3, PURPLE], [2, ORANGE]].reduce((x, [w, c]) => { s.box(x, 0, 0, w, 2, 2, c, (i) => ({ faces: { top: i === 0 ? shade(c, 1.2) : shade(c, 1.45) } })); return x + w + 1; }, 0);
  },
  // books and a magnifying glass: find the right page, then answer
  library(s) {
    booksScene(5, s, 0, 0, 0);
    for (let a = 0; a < 20; a++) { const t = (a / 20) * Math.PI * 2; s.put(Math.round(9 + Math.cos(t) * 2.6), Math.round(3 + Math.sin(t) * 2.6), 2, "#8a5a3b", { top: "#b07a4f" }); }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) s.put(9 + i, 3 + j, 2, "#cfe8f5", { top: "#e9f6fc" });
    for (let n = 0; n < 4; n++) s.put(11 + n, 5 + n, 1, "#5a3a22");
  },
  // a robot with a wrench: a model that uses tools
  robot(s) {
    s.box(0, 0, 0, 4, 4, 4, STEEL, (i, j, k) => ({ faces: { left: j === 3 && k === 2 && (i === 0 || i === 3) ? "#22e0b0" : j === 3 && k === 1 && i > 0 && i < 3 ? "#5a6170" : undefined } }));
    s.box(1, 1, 4, 2, 2, 1, "#5a6170"); s.put(1, 1, 5, "#ffcf4a");
    s.box(5, 2, 0, 1, 1, 4, "#c9ccd6"); s.box(4, 2, 4, 3, 1, 1, "#c9ccd6", (i) => (i === 1 ? false : {}));
  },
  // a hub with plugs into tools of different shapes
  hub(s) {
    s.box(3, 3, 0, 3, 3, 3, TEAL, (i, j, k) => ({ faces: { top: "#8af0dc", left: j === 2 && k === 1 && i === 1 ? YELLOW : undefined } }));
    for (let t = 6; t < 8; t++) s.put(t, 4, 0, "#c9ccd6", { top: "#e6e8ee" }), s.put(4, t, 0, "#c9ccd6", { top: "#e6e8ee" });
    for (let t = 1; t < 3; t++) s.put(t, 4, 0, "#c9ccd6", { top: "#e6e8ee" }), s.put(4, t, 0, "#c9ccd6", { top: "#e6e8ee" });
    s.box(8, 3, 0, 2, 3, 2, ORANGE); s.box(3, 8, 0, 3, 2, 3, PINK); s.put(0, 4, 0, BLUE).put(0, 4, 1, BLUE).put(4, 0, 0, PURPLE).put(4, 0, 1, PURPLE).put(4, 0, 2, PURPLE);
  },
  // a screen where a chart builds itself
  genui(s) {
    const bars = [6, 4, 3, 2];
    screen(s, 0, 0, 0, 12, 9, (i, r) => (r === 0 ? (i < 6 ? "#9aa3b5" : "#f4f6fa") : r >= 2 && r <= 5 && i < bars[r - 2] ? [BLUE, TEAL, ORANGE, PINK][r - 2] : "#f4f6fa"));
    packet(s, 9, 2, 3, YELLOW);
  },
  // a little city of buildings: every kind of app
  city(s) {
    const B = [[0, 0, 4, BLUE], [3, 0, 7, PURPLE], [6, 0, 3, TEAL], [9, 0, 9, "#5a6170"], [0, 3, 2, ORANGE], [3, 3, 5, PINK], [6, 3, 6, YELLOW], [9, 3, 3, GREEN]];
    for (const [x, y, hh, c] of B) s.box(x, y, 0, 2, 2, hh, c, (i, j, k) => ({ faces: { left: k % 2 && i === 0 ? "#fff8c4" : undefined, right: k % 2 && j === 0 ? "#fff8c4" : undefined } }));
    s.box(0, 0, -1, 11, 6, 1, "#c9ccd6");
  },
  // a stopwatch: how long things really take
  stopwatch(s) {
    for (let i = 0; i < 9; i++) for (let k = 0; k < 9; k++) {
      const d = Math.hypot(i - 4, k - 4);
      if (d > 4.4) continue;
      const hand = (i === 4 && k >= 4 && k <= 7) || (k === 4 && i >= 4 && i <= 6);
      const c = d > 3.5 ? RED : hand ? INK : "#f4f6fa";
      s.put(i, 0, k, c, { left: c, right: d > 3.5 ? shade(RED, 0.75) : c, top: "#ff9a92" });
    }
    s.box(4, 0, 9, 1, 1, 1, "#9aa3b5"); s.box(3, 0, 10, 3, 1, 1, "#9aa3b5");
  },
};

/** A voxel sticker with a caption. The picture is drawn at a size that keeps its pixels crisp. */
export function sticker(key, { arg, label, title, caption, px } = {}) {
  const sc = new Scene(); SCENES[key](sc, arg);
  const svg = sc.svg({ cls: "vx", label: label || title || key });
  const [, W, H] = /viewBox="0 0 (\d+) (\d+)"/.exec(svg) || [0, 60, 40];
  const p = px || Math.max(2, Math.min(4, Math.floor(260 / W)));
  return h("figure.vx-fig", h("div.vx-art", { html: svg.replace("<svg ", `<svg width="${W * p}" height="${H * p}" `) }),
    title || caption ? h("figcaption", title ? h("b", title) : null, caption || null) : null);
}
