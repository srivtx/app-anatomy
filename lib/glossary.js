// Plain-word definitions for app terms. The first use of each term in a chapter gets a dotted underline;
// hover, focus or tap it for a one- or two-sentence definition. Later uses stay plain.
// Each entry: [spellings matched (longest first wins), definition]. Lowercase spellings match any case;
// spellings with capitals (DNS, TLS, CDN) match exactly. An optional third item limits an entry to some levels
// ("tokens" means something else in the rate-limiting chapter).

export const GLOSS = [
  [["DNS"], "The internet's phone book: it turns a name like shop.com into the number (IP address) of the computer to talk to."],
  [["IP address"], "The number that identifies a computer on the internet, like 93.184.216.34."],
  [["TCP"], "The protocol that gives two computers a reliable, ordered stream of bytes. Setting it up costs one round trip."],
  [["TLS"], "The encryption behind HTTPS. It proves you're talking to the real site and keeps the traffic private; setting it up costs one or two round trips."],
  [["HTTP"], "The language browsers and servers use: a request (GET /page) and a response (200 OK plus the content)."],
  [["round trips", "round trip"], "A message going to the other computer and the answer coming back. Distance sets how long each one takes."],
  [["latency"], "How long you wait for something to happen, usually in milliseconds."],
  [["throughput"], "How much work gets done per second, like requests per second."],
  [["bandwidth"], "How much data a connection can carry per second."],
  [["CDN"], "A content delivery network: copies of a site's files kept on servers in cities around the world, so they're close to users."],
  [["hydration"], "When JavaScript in the browser attaches itself to server-rendered HTML, making buttons work."],
  [["JSON"], "A simple text format for data: names and values in curly braces, like {\"name\": \"Ada\"}."],
  [["REST"], "A common style of web API: each URL is a thing (a user, an order) and HTTP verbs act on it (GET, POST, DELETE)."],
  [["GraphQL"], "An API style where the client sends one query describing exactly the fields it wants."],
  [["gRPC"], "A fast API style that sends compact binary messages over HTTP/2, often used between services."],
  [["WebSockets", "WebSocket"], "A connection that stays open so the browser and server can both send messages at any time."],
  [["SSE"], "Server-Sent Events: a simple open connection where the server pushes updates to the browser."],
  [["controller"], "The code that receives a web request, reads its inputs and hands the work to the right service."],
  [["repository"], "The code that talks to the database, so the rest of the app doesn't write SQL directly."],
  [["SQL"], "The language for asking relational databases questions, like SELECT name FROM users WHERE id = 7."],
  [["N+1"], "A slow pattern: one query fetches a list, then one more query runs for every item in it."],
  [["B-tree"], "The tree structure most database indexes use: wide nodes that hold hundreds of keys each, so lookups take only a few steps."],
  [["full scan", "table scan"], "Reading every row of a table to find the ones you want. Fine for small tables, slow for big ones."],
  [["query plan"], "The database's step-by-step plan for running a query. EXPLAIN shows it."],
  [["sessions", "session"], "The server's memory that a logged-in user is who they say they are, found by a secret id in a cookie."],
  [["cookies", "cookie"], "A small piece of text a site asks your browser to keep and send back on every request."],
  [["JWT"], "JSON Web Token: a signed token that carries who you are. The server can check it without looking anything up."],
  [["TTL"], "Time to live: how long a cached copy is kept before it expires."],
  [["hit ratio"], "The share of requests answered from the cache instead of the slower source behind it."],
  [["stampede"], "Many requests missing the cache at the same moment and all hitting the database together."],
  [["Redis"], "A popular in-memory data store, often used as a cache or a simple queue."],
  [["load balancer"], "A server that sits in front of many others and hands each request to one of them."],
  [["health checks", "health check"], "A regular “are you OK?” request that a load balancer sends to each server, to stop sending work to broken ones."],
  [["round robin"], "Handing requests to servers in turn: 1, 2, 3, 1, 2, 3…"],
  [["dead-letter queue"], "A side queue where jobs that keep failing are parked for a human to look at."],
  [["backoff"], "Waiting longer between each retry: 1 s, then 2 s, then 4 s…"],
  [["jitter"], "A random amount added to a wait, so many clients don't all retry at the same moment."],
  [["token bucket"], "A rate limiter: tokens refill at a steady rate, each request spends one, and an empty bucket means wait."],
  [["sharding", "shard"], "Splitting data across several databases, each holding part of it."],
  [["consistent hashing"], "Placing keys and servers on a circle so adding or removing a server moves only a small share of keys."],
  [["replicas", "replica"], "A copy of a database that follows the main one (the primary) and can serve reads."],
  [["quorum"], "The number of copies that must agree for a read or write to count."],
  [["Raft"], "A widely used consensus algorithm: servers elect a leader, and the leader copies every change to a majority."],
  [["split brain"], "Two parts of a system each believing they're in charge, accepting different changes."],
  [["p99"], "The 99th percentile: 99% of requests are faster than this. It describes the slow end that averages hide."],
  [["p50", "median"], "The middle value: half the requests are faster, half slower."],
  [["idempotent", "idempotency"], "Safe to do twice: repeating it has the same effect as doing it once."],
  [["outbox"], "A table where you write an event in the same transaction as the data change, so the event is never lost."],
  [["QPS"], "Queries (or requests) per second."],
  [["isolation level"], "How much a database transaction is protected from seeing other transactions' unfinished work."],
  [["canary"], "Sending a new version to a small share of users first, and watching for problems before everyone gets it."],
  [["feature flags", "feature flag"], "A switch in your code that turns a feature on or off without a new deploy."],
  [["rollback"], "Going back to the previous version after a bad deploy."],
  [["backfill"], "Filling in a new column or table for all the existing rows, usually in small batches."],
  [["spans", "span"], "One timed step inside a trace, like one database query or one call to another service."],
  [["traces", "trace"], "The record of one request's journey through every service it touched, with timings."],
  [["autoscaling"], "Adding servers automatically when load goes up and removing them when it goes down."],
  [["CRDT"], "A data type designed so copies edited separately can always be merged into the same result, without asking anyone."],
  [["tokens", "token"], "A piece of text a language model reads or writes, often part of a word; about 4 characters of English.", ["ai"]],
  [["context window"], "How much text a language model can read at once, measured in tokens."],
  [["temperature"], "How random a language model's word choice is: low picks the likely word, high picks more surprising ones.", ["ai"]],
  [["embeddings", "embedding"], "A list of numbers that captures what a piece of text means, so similar meanings end up close together."],
  [["tool call", "tool calls"], "A structured message from a model asking your code to run a named tool with given arguments."],
  [["JSON-RPC"], "A simple way to call a function on another program by sending JSON with a method name and parameters."],
];
const ESC = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const KEY = new Map();                     // spelling (lowercased unless it has capitals) → entry index
GLOSS.forEach(([sp], i) => sp.forEach((s) => KEY.set(/[A-Z]/.test(s) ? s : s.toLowerCase(), i)));
const ALL = [...KEY.keys()].sort((a, b) => b.length - a.length);
const RX = new RegExp(`(?<![\\w-])(${ALL.map((s) => (/[A-Z]/.test(s) ? ESC(s) : ESC(s).replace(/[a-z]/g, (ch) => `[${ch}${ch.toUpperCase()}]`))).join("|")})(?![\\w-])`, "g");
const lookup = (m) => (KEY.has(m) ? KEY.get(m) : KEY.get(m.toLowerCase()));
const SKIP = "a, code, pre, button, label, h1, h2, h3, h4, summary, svg, canvas, table, .gterm, .predict, .xt-tabs, .stats, .stage-controls, .eyebrow, .crumbs, .vx-row, .ch-pic, .goal-needs, .why-nav, .oops-date";

let pop;
function popover() {
  if (pop) return pop;
  pop = document.createElement("div"); pop.className = "gl-pop"; pop.setAttribute("role", "tooltip"); pop.id = "gl-pop"; pop.hidden = true;
  document.body.append(pop);
  let cur = null;
  const show = (el) => {
    cur = el; const [title, def] = [el.dataset.t, GLOSS[+el.dataset.k][1]];
    pop.replaceChildren(Object.assign(document.createElement("b"), { textContent: title }), document.createTextNode(" " + def));
    pop.hidden = false; el.setAttribute("aria-describedby", "gl-pop");
    const r = el.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 24);
    pop.style.width = `${w}px`;
    const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    const below = r.bottom + 8 + pop.offsetHeight < window.innerHeight;
    pop.style.left = `${left + window.scrollX}px`;
    pop.style.top = `${(below ? r.bottom + 8 : r.top - 8 - pop.offsetHeight) + window.scrollY}px`;
  };
  const hide = () => { if (cur) cur.removeAttribute("aria-describedby"); cur = null; pop.hidden = true; };
  document.addEventListener("mouseover", (e) => { const el = e.target.closest?.(".gterm"); if (el) show(el); else if (cur && !e.target.closest?.(".gl-pop")) hide(); });
  document.addEventListener("focusin", (e) => { const el = e.target.closest?.(".gterm"); if (el) show(el); });
  document.addEventListener("focusout", (e) => { if (e.target.closest?.(".gterm")) hide(); });
  document.addEventListener("click", (e) => { const el = e.target.closest?.(".gterm"); if (el) { if (cur === el && !pop.hidden) hide(); else show(el); } else if (!e.target.closest?.(".gl-pop")) hide(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  window.addEventListener("scroll", hide, { passive: true });
  return pop;
}

/** Underline the first use of each glossary term inside root, now and whenever new text appears (steppers, why-chains). */
export function glossify(root, level) {
  popover();
  const used = () => new Set([...root.querySelectorAll(".gterm")].map((e) => e.dataset.k));
  function run() {
    const seen = used();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (!n.nodeValue.trim() || !n.parentElement || n.parentElement.closest(SKIP) || !n.parentElement.closest("p, li") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const text = node.nodeValue; RX.lastIndex = 0; let m, last = 0; const frag = []; let hit = false;
      while ((m = RX.exec(text))) {
        const k = lookup(m[1]); if (k === undefined || seen.has(String(k)) || (GLOSS[k][2] && !GLOSS[k][2].includes(level))) continue;
        if (/^assembly$/i.test(m[1]) && /^ line/.test(text.slice(m.index + m[1].length))) continue;   // an assembly line is not assembly language
        seen.add(String(k)); hit = true;
        frag.push(document.createTextNode(text.slice(last, m.index)));
        const sp = document.createElement("span"); sp.className = "gterm"; sp.tabIndex = 0; sp.dataset.k = String(k); sp.dataset.t = m[1];
        sp.textContent = m[1]; frag.push(sp); last = m.index + m[1].length;
      }
      if (hit) { frag.push(document.createTextNode(text.slice(last))); node.replaceWith(...frag); }
    }
  }
  run();
  let t = 0;
  new MutationObserver((recs) => {
    if (recs.every((r) => [...r.addedNodes].every((n) => n.nodeType === 1 && n.classList?.contains("gterm")))) return;
    clearTimeout(t); t = setTimeout(run, 60);
  }).observe(root, { childList: true, subtree: true });
}
