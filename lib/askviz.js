// Small pictures for the Ask Servo conversations. Each takes options and { onGoal } and returns
// { el, solve? }. "Try" steps call onGoal when the learner reaches the goal; solve() jumps there.
// Plain HTML and SVG in theme colours, so they work in light and dark and at phone width.
import { h, s, clamp, rng } from "./core.js";
import { mascot } from "./pixel.js";

const box = (cls, ...kids) => h(`div.av.${cls}`, ...kids);
const btn = (label, onclick, primary) => h(`button.btn.small${primary ? ".primary" : ""}`, { type: "button", onclick }, label);
const fill = (inp) => inp.style.setProperty("--p", `${(100 * (inp.value - inp.min)) / (inp.max - inp.min || 1)}%`);
function slider(label, min, max, step, value, fmt, onInput) {
  const out = h("output"), inp = h("input", { type: "range", min, max, step, value, "aria-label": label });
  const upd = () => { fill(inp); out.textContent = fmt(+inp.value); onInput(+inp.value); };
  inp.addEventListener("input", upd);
  return { el: h("label.av-sl", h("span", label), inp, out), init: upd, set(v) { inp.value = v; upd(); } };
}
const still = () => document.documentElement.dataset.motion === "reduce" || (matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.dataset.motion !== "full");

/* 1. server: a request goes to a computer far away and an answer comes back */
function trip({ onGoal }) {
  const W = 320, H = 96, dot = s("circle", { r: 6, cx: 44, cy: 48, class: "sv-pk" }), label = s("text", { x: W / 2, y: 22, "text-anchor": "middle", class: "av-lab" }, "");
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "av-svg", role: "img", "aria-label": "A request travelling from a phone to a server and back" },
    s("line", { x1: 44, y1: 48, x2: 276, y2: 48, class: "sv-wire" }),
    s("rect", { x: 22, y: 26, width: 26, height: 44, rx: 5, class: "sv-phone" }), s("rect", { x: 26, y: 31, width: 18, height: 30, rx: 2, class: "sv-scr" }),
    s("rect", { x: 272, y: 22, width: 30, height: 52, rx: 4, class: "sv-srv" }), ...[0, 1, 2].map((k) => s("circle", { cx: 287, cy: 34 + k * 14, r: 3, class: "sv-led" })),
    s("text", { x: 35, y: 88, "text-anchor": "middle", class: "av-lab" }, "you"), s("text", { x: 287, y: 88, "text-anchor": "middle", class: "av-lab" }, "server"), dot, label);
  let sent = 0, busy = false;
  const note = h("p.av-note", "Press the button to send one request.");
  function go() {
    if (busy) return; busy = true; sent++;
    const t0 = performance.now(), dur = still() ? 1 : 1400;
    label.textContent = "asking…";
    const step = (now) => {
      const f = Math.min(1, (now - t0) / dur), x = f < 0.5 ? 44 + (f / 0.5) * 232 : 276 - ((f - 0.5) / 0.5) * 232;
      dot.setAttribute("cx", x); dot.classList.toggle("back", f >= 0.5);
      label.textContent = f < 0.5 ? "request: “GET /home”" : "reply: the page";
      if (f < 1) requestAnimationFrame(step);
      else { busy = false; label.textContent = "done: 120 ms there and back"; note.textContent = sent >= 2 ? "Every page you open is made of trips like this one." : "Again! Send one more."; if (sent >= 2) onGoal?.(); }
    };
    requestAnimationFrame(step);
  }
  return { el: box("trip", svg, h("div.av-ctl", btn("Send a request", go, true)), note), solve() { sent = 1; go(); } };
}

/* 2. names: DNS is a phone book, and it remembers */
function dns({ onGoal }) {
  const hops = [["Your computer's memory", "not here yet"], ["Your internet provider's resolver", "not here, asks around"], ["A root server", "“try the .com servers”"], ["The .com server", "“shop.com's book is at ns1.shop.com”"], ["shop.com's own name server", "<b>93.184.216.34</b>"]];
  const list = h("ol.sv-hops"), note = h("p.av-note", "Look up shop.com and watch who gets asked."), go = btn("Look up shop.com", () => look(), true);
  let times = 0, busy = false;
  async function look() {
    if (busy) return; busy = true; times++; list.replaceChildren();
    if (times > 1) {
      list.append(h("li.hit", h("b", hops[0][0]), h("span", { html: "found it: <b>93.184.216.34</b>, 0 ms" })));
      note.textContent = "Remembered from last time, so no questions at all. That memory is called a cache.";
      busy = false; onGoal?.(); return;
    }
    for (const [who, said] of hops) {
      list.append(h("li", h("b", who), h("span", { html: said })));
      if (!still()) await new Promise((r) => setTimeout(r, 320));
    }
    note.textContent = "Five places asked, about 80 ms. Now look it up again.";
    go.textContent = "Look it up again"; busy = false;
  }
  return { el: box("dns", list, h("div.av-ctl", go), note), solve() { times = 1; look(); } };
}

/* 3. far: distance sets the floor on waiting */
function distance({ onGoal }) {
  const out = h("div.sv-meter"), note = h("p.av-note");
  let hit = false;
  const sl = slider("Distance to the server", 100, 20000, 100, 12000, (v) => `${v.toLocaleString()} km`, (d) => {
    const one = (2 * d) / 200, total = one * 3;   // light in fibre: 200 km per ms; a page needs about 3 trips
    out.replaceChildren(h("div.sv-bar", h("i", { style: { width: `${clamp(total / 6, 1, 100)}%` } })), h("div.av-row", h("span", `one round trip: ${Math.round(one)} ms`), h("b", `page needs 3: ${Math.round(total)} ms`)));
    note.innerHTML = total < 50 ? "Under 50 ms. That's why big sites keep copies of their pages in cities near you: a <b>CDN</b>." : "Move the server closer. Get the whole page under 50 ms.";
    if (total < 50 && !hit) { hit = true; onGoal?.(); }
  });
  sl.init();
  return { el: box("far", sl.el, out, note), solve() { sl.set(800); } };
}

/* 5. table: a database table is rows and columns; add one */
function rows({ onGoal }) {
  const data = [[1, "Ada", "ada@mail.com"], [2, "Grace", "grace@mail.com"], [3, "Linus", "linus@mail.com"]];
  const body = h("tbody"), inp = h("input.sv-in", { type: "text", placeholder: "a name", "aria-label": "Name", maxlength: 12 });
  const draw = () => body.replaceChildren(...data.map((r, i) => h("tr", { class: i >= 3 ? "new" : "" }, r.map((c) => h("td", String(c))))));
  const add = () => {
    const n = (inp.value.trim() || "Sam").replace(/[^\w ]/g, "").slice(0, 12);
    data.push([data.length + 1, n, `${n.toLowerCase().replace(/ /g, "")}@mail.com`]); inp.value = ""; draw(); onGoal?.();
  };
  inp.addEventListener("keydown", (e) => e.key === "Enter" && add());
  draw();
  return { el: box("rows", h("table.sv-tbl", h("thead", h("tr", h("th", "id"), h("th", "name"), h("th", "email"))), body), h("div.av-ctl", inp, btn("Add a row", add, true))), solve() { inp.value = "Sam"; add(); } };
}

/* 6. index: read every row, or jump with an index */
function search({ onGoal }) {
  const N = 64, target = 45, cells = Array.from({ length: N }, (_, i) => h("i", { title: `row ${i + 1}` }));
  const grid = h("div.sv-grid", cells), note = h("p.av-note", "We want row 46. The computer doesn't know where it is.");
  let busy = false;
  const clear = () => cells.forEach((c) => (c.className = ""));
  async function scan() {
    if (busy) return; busy = true; clear();
    for (let i = 0; i <= target; i++) { cells[i].className = i === target ? "got" : "seen"; if (!still() && i % 2) await new Promise((r) => setTimeout(r, 24)); }
    note.textContent = `Found it after reading ${target + 1} rows. With a million rows, that's a million reads.`; busy = false;
  }
  async function index() {
    if (busy) return; busy = true; clear();
    const path = [[0, 63, "root: rows 1 to 64 → go to 33–64"], [32, 63, "branch: 33–64 → go to 41–48"], [40, 47, "leaf: row 46 is here"]];
    for (const [a, b] of path) { for (let i = a; i <= b; i++) cells[i].className = "zone"; if (!still()) await new Promise((r) => setTimeout(r, 380)); }
    cells[target].className = "got";
    note.textContent = "Three jumps instead of 46 reads. With a million rows, still only about four. That's an index."; busy = false; onGoal?.();
  }
  return { el: box("search", grid, h("div.av-ctl", btn("Read every row", scan), btn("Use the index", index, true)), note), solve: index };
}

/* 7. login: the server gives you a ticket, and you show it every time */
function cookie({ onGoal }) {
  let jar = null; const sessions = {};
  const jarEl = h("code.sv-jar"), srvEl = h("code.sv-jar"), reply = h("div.sv-reply");
  const draw = () => { jarEl.textContent = jar ? `session = ${jar}` : "(empty)"; srvEl.textContent = Object.keys(sessions).length ? Object.entries(sessions).map(([k, v]) => `${k} → ${v}`).join("\n") : "(nobody logged in)"; };
  const login = () => { jar = `8f3a${Math.floor(Math.random() * 900 + 100)}`; sessions[jar] = "Ada"; reply.innerHTML = "Server: password is right. Here's a ticket. Keep it and show it next time."; draw(); };
  const me = () => {
    if (!jar) { reply.innerHTML = "Server: <b>Who are you?</b> No ticket, so I can't tell. (401)"; return; }
    reply.innerHTML = `Your browser sent <code>Cookie: session=${jar}</code>. Server: “that's Ada”. <b>Hi Ada!</b>`; onGoal?.();
  };
  draw();
  return { el: box("cookie", h("div.sv-two", h("div", h("small", "Your browser keeps"), jarEl), h("div", h("small", "The server remembers"), srvEl)),
    h("div.av-ctl", btn("Open my profile", me), btn("Log in as Ada", login, true)), reply), solve() { login(); me(); } };
}

/* 8. copy: a cache answers repeat questions fast */
function cache({ onGoal }) {
  const items = ["cat photo", "today's news", "weather"], mem = new Set(), log = h("ol.sv-log"), stat = h("div.av-row");
  let hits = 0, misses = 0;
  const ask = (it) => {
    const hit = mem.has(it); hit ? hits++ : misses++; mem.add(it);
    log.prepend(h("li", { class: hit ? "hit" : "miss" }, h("b", it), h("span", hit ? "from the cache · 1 ms" : "from the database · 80 ms")));
    while (log.children.length > 4) log.lastChild.remove();
    stat.replaceChildren(h("span", `hits ${hits}`), h("span", `misses ${misses}`));
    if (hits >= 3) onGoal?.();
  };
  stat.append(h("span", "hits 0"), h("span", "misses 0"));
  return { el: box("cache", h("div.av-ctl", items.map((it) => btn(`Ask for: ${it}`, () => ask(it)))), stat, log), solve() { for (let i = 0; i < 4; i++) ask(items[i % 2]); } };
}

/* 9. many: spread requests over servers; none should be overloaded */
function lb({ onGoal }) {
  const CAP = 4, load = [0, 0, 0]; let left = 9, done = false;
  const bars = load.map((_, i) => h("button.sv-srvb", { type: "button", onclick: () => send(i) }));
  const note = h("p.av-note");
  function draw() {
    bars.forEach((b, i) => { b.replaceChildren(h("b", `Server ${i + 1}`), h("span.sv-cap", Array.from({ length: CAP }, (_, k) => h("i", { class: k < load[i] ? "on" : "" }))), h("small", load[i] > CAP - 1 ? "full!" : `${load[i]} busy`)); b.classList.toggle("hot", load[i] >= CAP); });
    const over = load.some((l) => l >= CAP);
    note.textContent = left ? `${left} requests waiting. Tap a server to hand it the next one.` : over ? "One server is full while others had room. Users on it wait. Try again: spread them out." : "Even! That's a load balancer's whole job.";
    if (!left && !over && !done) { done = true; onGoal?.(); }
  }
  const send = (i) => { if (!left) return; load[i]++; left--; draw(); };
  const reset = () => { load.fill(0); left = 9; done = false; draw(); };
  draw();
  return { el: box("lb", h("div.sv-srvs", bars), h("div.av-ctl", btn("Start over", reset), btn("Let the balancer do it", () => { reset(); for (let k = 0; k < 9; k++) send(k % 3); }))), note), solve() { reset(); for (let k = 0; k < 9; k++) send(k % 3); } };
}

/* 10. line: a queue soaks up a burst; one worker drains it */
function queue({ onGoal }) {
  let jobs = 0, burst = false, timer = 0, done = 0;
  const belt = h("div.sv-belt"), note = h("p.av-note", "Send a burst of work and watch the worker.");
  const face = h("span.sv-worker", { html: mascot("servo", "think") });
  function draw() {
    belt.replaceChildren(...Array.from({ length: Math.min(jobs, 14) }, (_, i) => h("i", { style: { "--c": `var(--c${(i % 6) + 1})` } })));
    note.textContent = jobs ? `${jobs} jobs waiting. The worker does one at a time. Nothing is lost.` : burst ? `All ${done} done. The burst never hit the user: they got “we'll email you” instantly.` : "Send a burst of work and watch the worker.";
  }
  function tick() {
    if (!jobs) { clearInterval(timer); timer = 0; face.innerHTML = mascot("servo", "happy"); if (burst) onGoal?.(); draw(); return; }
    jobs--; done++; draw();
  }
  const go = () => { jobs += 12; burst = true; face.innerHTML = mascot("servo", "think"); draw(); if (!timer) timer = setInterval(tick, still() ? 30 : 260); };
  draw();
  return { el: box("queue", h("div.sv-q", belt, face), h("div.av-ctl", btn("Burst: 12 jobs at once", go, true)), note), solve() { jobs = 0; burst = true; tick(); } };
}

/* 11. twice: the reply gets lost; the app tries again. Charged once or twice? */
function pay({ onGoal }) {
  let keyOn = false; const ledger = h("ol.sv-log"), note = h("p.av-note");
  const tog = h("label.sv-tog", h("input", { type: "checkbox", onchange: (e) => { keyOn = e.target.checked; } }), h("span", "Send a ticket number (idempotency key) with the payment"));
  const pay = () => {
    ledger.replaceChildren();
    const key = `pay-${Math.floor(Math.random() * 9000 + 1000)}`;
    ledger.append(h("li.miss", h("b", "Try 1"), h("span", `charged $40${keyOn ? ` (ticket ${key})` : ""} · the reply got lost on the way back`)));
    ledger.append(keyOn
      ? h("li.hit", h("b", "Try 2"), h("span", `ticket ${key} again: “already done, here's the same receipt”`))
      : h("li.bad", h("b", "Try 2"), h("span", "charged $40 again")));
    const charged = keyOn ? 1 : 2;
    note.innerHTML = charged === 1 ? "Charged <b>once</b>. The server spotted the repeat by its ticket number." : "Charged <b>twice</b>! The server couldn't tell a retry from a new payment. Turn on the ticket and pay again.";
    if (charged === 1) onGoal?.();
  };
  return { el: box("pay", tog, h("div.av-ctl", btn("Pay $40", pay, true)), ledger, note), solve() { keyOn = true; tog.querySelector("input").checked = true; pay(); } };
}

/* 12. agree: five servers vote; a write needs a majority */
function votes({ onGoal }) {
  const up = [true, true, true, true, true];
  const nodes = up.map((_, i) => h("button.sv-node", { type: "button", onclick: () => { up[i] = !up[i]; draw(); } }));
  const note = h("p.av-note"); let seen3 = false;
  function draw() {
    const n = up.filter(Boolean).length, ok = n >= 3;
    nodes.forEach((b, i) => { b.className = `sv-node${up[i] ? "" : " down"}${i === 0 && up[0] ? " lead" : ""}`; b.textContent = up[i] ? `S${i + 1}` : "✕"; b.setAttribute("aria-label", `Server ${i + 1} ${up[i] ? "up" : "crashed"}`); });
    note.innerHTML = `${n} of 5 up. ${ok ? "That's a majority (3 or more): writes still work ✓" : "No majority: the cluster <b>stops accepting writes</b> rather than risk two different truths."}`;
    if (!ok && !seen3) { seen3 = true; onGoal?.(); }
  }
  draw();
  return { el: box("votes", h("div.sv-ring", nodes), h("small.muted", "Tap a server to crash it (tap again to bring it back)."), note), solve() { up.fill(false, 0, 3); draw(); } };
}

/* 13. words: text is cut into tokens */
function tokens({ onGoal }) {
  const inp = h("input.sv-in.wide", { type: "text", value: "Servers answer requests quickly.", "aria-label": "Your text" });
  const out = h("div.sv-toks"), count = h("small.muted");
  let typed = false;
  const cut = (t) => t.match(/\s?[A-Za-z]{1,4}|\s?\d{1,3}|\s?[^\sA-Za-z\d]|\s+/g) || [];
  const draw = () => { const ts = cut(inp.value); out.replaceChildren(...ts.map((x, i) => h("span", { style: { "--c": `var(--c${(i % 6) + 1})` } }, x.replace(/ /g, "·")))); count.textContent = `${inp.value.length} characters → ${ts.length} tokens`; };
  inp.addEventListener("input", () => { draw(); if (!typed) { typed = true; onGoal?.(); } });
  draw();
  return { el: box("toks", inp, out, count), solve() { inp.value = "Hello, how many tokens is this?"; inp.dispatchEvent(new Event("input")); } };
}

/* 14. words: pick the next word; temperature flattens or sharpens the choice */
function nextword({ onGoal }) {
  const base = [["mat", 5], ["sofa", 3.6], ["roof", 2.9], ["floor", 2.6], ["moon", 0.6]];
  let temp = 1, picks = 0;
  const bars = h("div.av-bars"), said = h("p.sv-said"), r = rng(7);
  const probs = () => { const e = base.map(([, l]) => Math.exp(l / temp)), z = e.reduce((a, b) => a + b, 0); return e.map((x) => x / z); };
  const draw = () => { const p = probs(); bars.replaceChildren(...base.map(([w], i) => h("div", h("span", w), h("span.sv-pb", h("i", { style: { width: `${p[i] * 100}%` } })), h("b", `${Math.round(p[i] * 100)}%`)))); };
  const pick = () => {
    const p = probs(); let u = r(), k = 0; while (k < p.length - 1 && (u -= p[k]) > 0) k++;
    picks++; said.innerHTML = `The cat sat on the <b>${base[k][0]}</b>.`;
    if (picks >= 3) onGoal?.();
  };
  const sl = slider("Temperature", 0.2, 2.5, 0.1, 1, (v) => v.toFixed(1), (v) => { temp = v; draw(); });
  sl.init(); said.innerHTML = "The cat sat on the <b>…</b>";
  return { el: box("next", said, bars, sl.el, h("div.av-ctl", btn("Pick the next word", pick, true))), solve() { pick(); pick(); pick(); } };
}

/* 15. lookup: choose which page to hand the model */
function rag({ onGoal }) {
  const pages = [["Office plants", "Water the plants on Fridays. The ficus by the window needs less."], ["Vacation", "Everyone gets 25 vacation days a year, plus public holidays."], ["Parking", "Visitors park in the blue spaces near the gate."], ["Laptops", "Ask IT for a new laptop every three years."]];
  const out = h("div.sv-reply", "Question: “How many vacation days do I get?” Pick the page to give the model.");
  const cards = pages.map(([t, x], i) => h("button.sv-page", { type: "button", onclick: () => choose(i) }, h("b", t), h("span", x)));
  const choose = (i) => {
    cards.forEach((c, k) => c.classList.toggle("on", k === i));
    out.innerHTML = i === 1 ? "Prompt: <i>Use only this page: “Everyone gets 25 vacation days…”</i>. Model: <b>You get 25 days a year, plus public holidays.</b>" : `The model reads “${pages[i][0]}” and can only say: <b>I don't know.</b> Or worse, it guesses. Pick a better page.`;
    if (i === 1) onGoal?.();
  };
  return { el: box("rag", h("div.sv-pages", cards), out), solve: () => choose(1) };
}

/* 16. tools: the model asks, your code runs the tool, the result goes back */
function loop({ onGoal }) {
  const steps = [["model", "The user wants to know if they need an umbrella in Lisbon. I'll ask for the weather: <code>get_weather(\"Lisbon\")</code>"], ["you", "Your code runs <code>get_weather</code> and gets <b>“Rain, 14°C”</b>. It sends that back."], ["model", "It's raining in Lisbon, 14°C. <b>Yes, take an umbrella.</b> (No more tools needed: the loop ends.)"]];
  let i = 0; const log = h("ol.sv-loop"), go = btn("Next turn", () => next(), true);
  const next = () => {
    if (i >= steps.length) return;
    const [who, txt] = steps[i++];
    log.append(h("li", { class: who }, h("b", who === "model" ? "Model" : "Your code"), h("span", { html: txt })));
    if (i >= steps.length) { go.disabled = true; onGoal?.(); }
  };
  return { el: box("loop", log, h("div.av-ctl", go)), solve() { while (i < steps.length) next(); } };
}

/* 17. ship: a canary only hurts a few */
function canary({ onGoal }) {
  const N = 100, people = Array.from({ length: N }, () => h("i")), note = h("p.av-note");
  let pct = 100, shipped = false;
  const sl = slider("Users who get the new version first", 1, 100, 1, 100, (v) => `${v}%`, (v) => { pct = v; });
  const ship = () => {
    const bad = Math.round(pct);
    people.forEach((p, i) => (p.className = i < bad ? "hurt" : ""));
    note.innerHTML = bad > 10 ? `The new version has a bug. <b>${bad} of every 100 users</b> hit it before anyone noticed. Make the first group smaller and ship again.` : `Only <b>${bad} in 100</b> users hit the bug. The alarm went off, you rolled back, everyone else never knew. That small first group is the <b>canary</b>.`;
    if (bad <= 10 && !shipped) { shipped = true; onGoal?.(); }
  };
  sl.init();
  return { el: box("canary", h("div.sv-people", people), sl.el, h("div.av-ctl", btn("Ship the new version", ship, true)), note), solve() { sl.set(5); ship(); } };
}

const VIZ = { trip, dns, distance, rows, search, cookie, cache, lb, queue, pay, votes, tokens, nextword, rag, loop, canary };
export function make(spec, ctx) {
  const [type, opts] = typeof spec === "string" ? [spec, {}] : [spec.type, spec];
  const fn = VIZ[type];
  if (!fn) return { el: h("div.av", `missing picture: ${type}`) };
  return fn({ ...opts, ...ctx });
}
