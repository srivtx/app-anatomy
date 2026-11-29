// Step-throughs: real handler code on the left, the system on the right. Each step lights one line of
// code, moves the request to the part of the system that runs it, and shows the data at that moment.
import { h, s } from "./core.js";

const K = { client: "var(--c1)", edge: "var(--c4)", app: "var(--accent)", data: "var(--c6)", cache: "var(--c2)", queue: "var(--c5)", ext: "var(--c3)", ai: "var(--c6)" };

export const WALKS = [
  {
    id: "request", title: "One page load", chapter: "request-journey", lang: "Python (Flask)",
    nodes: [["browser", "Browser", 60, 130, "client"], ["dns", "DNS", 170, 40, "edge"], ["lb", "Load balancer", 190, 130, "edge"], ["app", "App server", 320, 130, "app"], ["db", "Database", 450, 130, "data"]],
    edges: [["browser", "dns"], ["browser", "lb"], ["lb", "app"], ["app", "db"]],
    code: ["@app.get(\"/product/<int:pid>\")", "def product(pid):", "    row = db.execute(", "        \"SELECT name, price FROM products WHERE id = %s\", (pid,)", "    ).fetchone()", "    if row is None:", "        abort(404)", "    return render_template(\"product.html\", p=row)"],
    steps: [
      { line: -1, at: "browser", note: "You type <code>shop.com/product/42</code> and press Enter. Nothing has left your computer yet.", state: [["url", "shop.com/product/42"]] },
      { line: -1, at: "dns", from: "browser", note: "First the browser needs an address. It asks DNS: “where is shop.com?”", state: [["asked", "shop.com"], ["answer", "93.184.216.34"], ["time", "≈ 20–80 ms (0 if cached)"]] },
      { line: -1, at: "lb", from: "browser", note: "It opens a connection (TCP, then TLS for HTTPS) to the load balancer at that address and sends <code>GET /product/42</code>.", state: [["request", "GET /product/42"], ["round trips so far", "3–4"]] },
      { line: 0, at: "app", from: "lb", note: "The load balancer picks a healthy app server. The web framework matches the path to this function and pulls <code>42</code> out of the URL.", state: [["pid", "42"]] },
      { line: 2, at: "db", from: "app", note: "The handler asks the database for one row. The <code>%s</code> placeholder keeps user input out of the SQL text, which blocks SQL injection.", state: [["query", "SELECT name, price … WHERE id = 42"], ["uses index", "yes: primary key"]] },
      { line: 4, at: "app", from: "db", note: "The row comes back in about a millisecond, because the primary key has an index.", state: [["row", "('Blue mug', 12.50)"]] },
      { line: 5, at: "app", note: "No row would mean no such product: answer 404 instead of crashing.", state: [["row is None", "False"]] },
      { line: 7, at: "browser", from: "app", note: "The template turns the row into HTML and the response travels back. The browser draws it, then fetches the CSS, images and scripts it mentions.", state: [["status", "200 OK"], ["body", "<h1>Blue mug</h1> …"]] },
    ],
  },
  {
    id: "cache", title: "Cache-aside, miss then hit", chapter: "caching", lang: "Python",
    nodes: [["app", "App server", 90, 130, "app"], ["cache", "Redis cache", 280, 60, "cache"], ["db", "Database", 280, 200, "data"]],
    edges: [["app", "cache"], ["app", "db"]],
    code: ["def get_product(pid):", "    key = f\"product:{pid}\"", "    hit = r.get(key)", "    if hit is not None:", "        return json.loads(hit)", "    row = db.fetch_product(pid)", "    r.set(key, json.dumps(row), ex=300)", "    return row"],
    steps: [
      { line: 1, at: "app", note: "First request for product 42. Build the cache key: one string per thing you cache.", state: [["key", "product:42"], ["cache", "{ }"]] },
      { line: 2, at: "cache", from: "app", note: "Ask the cache. It's in memory, so the answer comes back in well under a millisecond.", state: [["r.get", "None (miss)"]] },
      { line: 5, at: "db", from: "app", note: "A miss, so go to the database: the slow path.", state: [["db query", "≈ 5 ms"]] },
      { line: 6, at: "cache", from: "app", note: "Store the answer with a time-to-live of 300 seconds, so it can't stay wrong forever.", state: [["cache", "{ product:42 → Blue mug, expires in 300 s }"]] },
      { line: 7, at: "app", from: "cache", note: "Return it. That request was a little slower than with no cache at all: misses pay extra.", state: [["total", "≈ 6 ms"]] },
      { line: 2, at: "cache", from: "app", note: "A second request for product 42, a moment later. Same key, same question…", state: [["r.get", "'{\"name\": \"Blue mug\", …}' (hit)"]] },
      { line: 4, at: "app", from: "cache", note: "…and this time the database never hears about it. Do this for popular items and most traffic stops at the cache.", state: [["total", "≈ 0.3 ms"], ["database queries", "0"]] },
    ],
  },
  {
    id: "login", title: "Logging in, then being remembered", chapter: "auth", lang: "Python",
    nodes: [["browser", "Browser", 60, 130, "client"], ["app", "App server", 260, 130, "app"], ["db", "Users table", 440, 60, "data"], ["sess", "Session store", 440, 200, "cache"]],
    edges: [["browser", "app"], ["app", "db"], ["app", "sess"]],
    code: ["@app.post(\"/login\")", "def login():", "    user = users.find(email=form[\"email\"])", "    if not user or not bcrypt.check(form[\"password\"], user.hash):", "        return \"Wrong email or password\", 401", "    sid = secrets.token_urlsafe(32)", "    sessions.set(sid, user.id, ex=86400)", "    resp = redirect(\"/me\")", "    resp.set_cookie(\"sid\", sid, httponly=True, secure=True, samesite=\"Lax\")", "    return resp"],
    steps: [
      { line: 0, at: "app", from: "browser", note: "The form sends your email and password over HTTPS.", state: [["email", "ada@mail.com"], ["password", "•••••••• (encrypted in transit)"]] },
      { line: 2, at: "db", from: "app", note: "Look the user up by email.", state: [["found", "user 7"], ["stored", "a bcrypt hash, never the password"]] },
      { line: 3, at: "app", from: "db", note: "Hash what you typed the same way and compare. bcrypt is deliberately slow, so guessing millions of passwords is impractical.", state: [["check", "match ✓"], ["time", "≈ 100 ms on purpose"]] },
      { line: 5, at: "app", note: "Make a long random session id. Random, so nobody can guess someone else's.", state: [["sid", "q3V…9xA (43 random characters)"]] },
      { line: 6, at: "sess", from: "app", note: "Remember which user that id belongs to, for one day.", state: [["sessions", "{ q3V…9xA → user 7, 24 h }"]] },
      { line: 8, at: "browser", from: "app", note: "Send the id back as a cookie. HttpOnly keeps scripts from reading it; Secure sends it only over HTTPS.", state: [["Set-Cookie", "sid=q3V…9xA; HttpOnly; Secure; SameSite=Lax"]] },
      { line: -1, at: "app", from: "browser", note: "From now on the browser attaches the cookie to every request. The server looks it up: one fast key lookup, no password needed.", state: [["Cookie", "sid=q3V…9xA"], ["who", "user 7"]] },
    ],
  },
  {
    id: "queue", title: "Sign up now, email later", chapter: "queues", lang: "Python",
    nodes: [["browser", "Browser", 55, 130, "client"], ["app", "App server", 200, 130, "app"], ["db", "Database", 200, 230, "data"], ["q", "Queue", 330, 70, "queue"], ["worker", "Worker", 450, 70, "app"], ["mail", "Email service", 450, 200, "ext"]],
    edges: [["browser", "app"], ["app", "db"], ["app", "q"], ["q", "worker"], ["worker", "mail"]],
    code: ["@app.post(\"/signup\")", "def signup():", "    user = users.create(email=form[\"email\"])", "    queue.enqueue(\"send_welcome\", user_id=user.id)", "    return {\"ok\": True}, 201", "", "@worker.task(retries=5, backoff=\"exponential\")", "def send_welcome(user_id):", "    user = users.get(user_id)", "    mail.send(user.email, \"Welcome!\")"],
    steps: [
      { line: 2, at: "db", from: "app", note: "Save the new user. This must happen before we answer.", state: [["users", "+ { id: 81, email: sam@mail.com }"]] },
      { line: 3, at: "q", from: "app", note: "Don't send the email now: the email service might be slow or down. Write a job in the queue instead. That takes about a millisecond.", state: [["queue", "[ send_welcome(81) ]"]] },
      { line: 4, at: "browser", from: "app", note: "Answer straight away. The user sees “Welcome!” without waiting for anything slow.", state: [["status", "201 Created"], ["user waited", "≈ 15 ms"]] },
      { line: 7, at: "worker", from: "q", note: "Meanwhile, a worker takes the job off the queue.", state: [["queue", "[ ]"], ["job", "send_welcome(81), try 1"]] },
      { line: 9, at: "mail", from: "worker", note: "The email service times out. The job isn't lost: it goes back with a delay.", state: [["result", "timeout"], ["retry in", "2 s, then 4 s, 8 s…"]] },
      { line: 9, at: "mail", from: "worker", note: "Second try works. If it had failed five times, it would go to a dead-letter queue for a human to look at.", state: [["result", "sent ✓"], ["tries", "2"]] },
    ],
  },
  {
    id: "pay", title: "A payment sent twice, charged once", chapter: "idempotency", lang: "Python",
    nodes: [["phone", "Phone app", 60, 130, "client"], ["app", "Payments API", 250, 130, "app"], ["keys", "Idempotency keys", 430, 60, "data"], ["psp", "Card network", 430, 200, "ext"]],
    edges: [["phone", "app"], ["app", "keys"], ["app", "psp"]],
    code: ["@app.post(\"/charge\")", "def charge():", "    key = request.headers[\"Idempotency-Key\"]", "    if (saved := keys.get(key)):", "        return saved                      # a retry: same answer, no new charge", "    result = card_network.charge(form[\"amount\"])", "    keys.set(key, result, ex=86400)", "    return result"],
    steps: [
      { line: 2, at: "app", from: "phone", note: "The app makes one key per payment and sends it with the request.", state: [["Idempotency-Key", "pay-7f2c"], ["amount", "$40"]] },
      { line: 3, at: "keys", from: "app", note: "Has this key been seen before?", state: [["pay-7f2c", "not found"]] },
      { line: 5, at: "psp", from: "app", note: "No, so charge the card.", state: [["charged", "$40 ✓"]] },
      { line: 6, at: "keys", from: "app", note: "Store the result under the key, for a day.", state: [["pay-7f2c", "{ ok: true, receipt: r-551 }"]] },
      { line: 7, at: "app", note: "Send the receipt back… and the phone's connection drops. The reply is lost.", state: [["phone sees", "network error"]] },
      { line: 2, at: "app", from: "phone", note: "The phone retries, with the <b>same</b> key.", state: [["Idempotency-Key", "pay-7f2c (again)"]] },
      { line: 4, at: "phone", from: "keys", note: "Found it: return the saved receipt. The card network is never asked again.", state: [["charged in total", "$40, once"], ["receipt", "r-551"]] },
    ],
  },
  {
    id: "agent", title: "One turn of an agent loop", chapter: "agents", lang: "Python",
    nodes: [["user", "User", 60, 130, "client"], ["app", "Your code", 240, 130, "app"], ["model", "Model API", 420, 60, "ai"], ["tool", "Weather tool", 420, 200, "ext"]],
    edges: [["user", "app"], ["app", "model"], ["app", "tool"]],
    code: ["messages = [{\"role\": \"user\", \"content\": question}]", "while True:", "    reply = client.messages.create(model=MODEL, tools=TOOLS, messages=messages)", "    messages.append({\"role\": \"assistant\", \"content\": reply.content})", "    if reply.stop_reason != \"tool_use\":", "        return reply.content            # plain answer: done", "    results = [run_tool(b) for b in reply.content if b.type == \"tool_use\"]", "    messages.append({\"role\": \"user\", \"content\": results})"],
    steps: [
      { line: 0, at: "app", from: "user", note: "The user asks: “Do I need an umbrella in Lisbon today?”", state: [["messages", "1"]] },
      { line: 2, at: "model", from: "app", note: "Send the conversation and the tool descriptions to the model.", state: [["tools", "get_weather(city)"]] },
      { line: 3, at: "app", from: "model", note: "The model can't check the weather itself, so it answers with a tool request.", state: [["stop_reason", "tool_use"], ["asks for", "get_weather(\"Lisbon\")"]] },
      { line: 6, at: "tool", from: "app", note: "Your code runs the tool. This is where you check permissions, limits and costs.", state: [["result", "Rain, 14°C"]] },
      { line: 7, at: "app", from: "tool", note: "Add the result to the conversation as a tool result.", state: [["messages", "3"]] },
      { line: 2, at: "model", from: "app", note: "Loop: send everything again. The model now has the facts it needed.", state: [["input tokens", "grows every turn"]] },
      { line: 5, at: "user", from: "app", note: "This time it answers in plain words, so the loop ends.", state: [["stop_reason", "end_turn"], ["answer", "“Yes, it's raining: take an umbrella.”"]] },
    ],
  },
];

/** A step-through player for one walk. */
export function walk(w) {
  let i = 0, timer = 0;
  const pos = Object.fromEntries(w.nodes.map(([id, , x, y]) => [id, [x, y]]));
  const nodeEls = {}, edgeEls = {};
  const packet = s("circle", { r: 7, class: "wk-pk", cx: pos[w.steps[0].at][0], cy: pos[w.steps[0].at][1] });
  // fit the drawing to the rows the nodes use, leaving room above for the travelling dot
  const ys = w.nodes.map((n) => n[3]), top = Math.min(...ys) - 44, bottom = Math.max(...ys) + 26;
  const svg = s("svg", { viewBox: `0 ${top} 520 ${bottom - top}`, class: "wk-svg", role: "img", "aria-label": `${w.title}: where the request is` },
    ...w.edges.map(([a, b]) => (edgeEls[`${a}-${b}`] = s("line", { x1: pos[a][0], y1: pos[a][1], x2: pos[b][0], y2: pos[b][1], class: "wk-edge" }))),
    ...w.nodes.map(([id, label, x, y, kind]) => (nodeEls[id] = s("g", { class: "wk-node", style: `--nc:${K[kind] || K.app}`, transform: `translate(${x} ${y})` },
      s("rect", { x: -57, y: -21, width: 114, height: 42, rx: 11 }), s("text", { y: 4, "text-anchor": "middle" }, label)))),
    packet);
  const lines = w.code.map((t, n) => h("div.wk-ln", h("span.wk-n", String(n + 1)), h("code", t || " ")));
  const codeEl = h("div.wk-code", h("div.wk-lang", w.lang), lines);
  const note = h("p.wk-note"), state = h("dl.wk-state"), count = h("span.wk-count"), bar = h("div.wk-bar", h("i"));
  const back = h("button.btn.small", { type: "button", onclick: () => go(i - 1) }, "← Back");
  const next = h("button.btn.small.primary", { type: "button", onclick: () => go(i + 1) }, "Next →");
  const play = h("button.btn.small", { type: "button", onclick: () => toggle() }, "▶ Play");
  function go(k) {
    i = Math.max(0, Math.min(w.steps.length - 1, k));
    const st = w.steps[i];
    lines.forEach((l, n) => { l.classList.toggle("on", n === st.line); l.classList.toggle("past", st.line >= 0 && n < st.line); });
    lines[st.line]?.scrollIntoView?.({ block: "nearest" });
    Object.entries(nodeEls).forEach(([id, g]) => g.classList.toggle("on", id === st.at));
    Object.entries(edgeEls).forEach(([k2, e]) => { const [a, b] = k2.split("-"); e.classList.toggle("on", !!st.from && ((a === st.from && b === st.at) || (b === st.from && a === st.at))); });
    packet.setAttribute("cx", pos[st.at][0]); packet.setAttribute("cy", pos[st.at][1] - 26);
    note.innerHTML = st.note;
    state.replaceChildren(...(st.state || []).flatMap(([k2, v]) => [h("dt", k2), h("dd", v)]));
    count.textContent = `Step ${i + 1} of ${w.steps.length}`;
    bar.firstChild.style.width = `${((i + 1) / w.steps.length) * 100}%`;
    back.disabled = i === 0; next.disabled = i === w.steps.length - 1;
  }
  function toggle() {
    if (timer) { clearInterval(timer); timer = 0; play.textContent = "▶ Play"; return; }
    if (i === w.steps.length - 1) go(0);
    play.textContent = "❚❚ Pause";
    timer = setInterval(() => { if (i >= w.steps.length - 1) toggle(); else go(i + 1); }, 2600);
  }
  const el = h("div.wk", { tabindex: "0", onkeydown: (e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); } },
    h("div.wk-head", h("div", h("small", "Step through"), h("b", w.title)), h("div.wk-ctl", count, back, play, next)),
    bar,
    h("div.wk-body", codeEl, h("div.wk-right", svg, note, state)));
  go(0);
  return el;
}
