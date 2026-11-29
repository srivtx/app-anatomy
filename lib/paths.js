// Learning paths: the same course, cut different ways. Each is an ordered route through a subset of
// chapters, grouped into stations. "From zero" starts with the Ask Servo conversations.
import { ALL, find } from "./catalog.js";
import { progress } from "./core.js";

export const MODES = [
  {
    id: "zero", name: "From zero", color: "var(--c3)", glyph: "seed", hours: 5,
    who: "You've never built an app. Maybe you don't code yet.",
    promise: "Learn by answering easy questions with Servo, one small step at a time, then see the real thing move.",
    after: ["Say what happens when you tap a button", "Explain servers, databases, caches and queues in your own words", "Read the rest of the course without getting lost"],
    stations: [
      { name: "A tap becomes a page", ask: ["server", "names", "far", "draw"] },
      { name: "Remembering things", ask: ["table", "index", "login", "copy"] },
      { name: "When everyone shows up", ask: ["many", "line", "twice", "agree"] },
      { name: "Smart and safe", ask: ["words", "lookup", "tools", "ship"] },
      { name: "Now see it move", chapters: ["request-journey", "crud-layers", "caching", "load-balancing", "llm-basics"] },
    ],
  },
  {
    id: "essentials", name: "Essentials", color: "var(--accent)", glyph: "star", hours: 9,
    who: "You build (or want to build) web and mobile apps and want the backend to stop being a mystery.",
    promise: "The parts every working engineer is expected to know: requests, data, logins, caches, queues and safe deploys.",
    after: ["Trace any request from tap to database and back", "Pick the right index, cache and queue", "Ship a change without taking the site down"],
    stations: [
      { name: "One request", chapters: ["request-journey", "rendering", "apis"] },
      { name: "A normal app", chapters: ["crud-layers", "indexes", "auth"] },
      { name: "More users", chapters: ["caching", "load-balancing", "queues", "rate-limiting"] },
      { name: "Doing it right", chapters: ["transactions", "idempotency", "deploys"] },
    ],
  },
  {
    id: "interview", name: "System design interview", color: "var(--c5)", glyph: "bolt", hours: 7,
    who: "A system design interview is coming up and you have a week.",
    promise: "One hour a day: estimate, scale out, keep copies in agreement, and survive failure, with a quiz each evening.",
    after: ["Size a system on the back of an envelope", "Draw a design and defend every box", "Talk through trade-offs: consistency, latency, cost"],
    stations: [
      { name: "Day 1: size it", chapters: ["estimation", "app-types"] },
      { name: "Days 2–3: scale it", chapters: ["caching", "load-balancing", "queues", "rate-limiting"] },
      { name: "Days 4–5: split the data", chapters: ["sharding", "replication", "consensus"] },
      { name: "Days 6–7: when things fail", chapters: ["tail-latency", "retries", "idempotency"] },
    ],
  },
  {
    id: "production", name: "Running it for real", color: "var(--c2)", glyph: "tool", hours: 6,
    who: "Your app is live and you're the one who gets paged.",
    promise: "What keeps a busy service up: retries that don't make things worse, safe deploys and migrations, traces and autoscaling.",
    after: ["Find the slow span in a trace", "Roll out and roll back without drama", "Change a schema under live traffic"],
    stations: [
      { name: "Failure", chapters: ["tail-latency", "retries", "idempotency"] },
      { name: "Change", chapters: ["deploys", "migrations", "transactions"] },
      { name: "Seeing and scaling", chapters: ["observability", "autoscaling"] },
    ],
  },
  {
    id: "ai", name: "AI app builder", color: "var(--c6)", glyph: "chip", hours: 5,
    who: "You're building with language models: chat, search over your documents, agents.",
    promise: "How models write and what they cost, then retrieval, tools, MCP and streaming UI, on top of the plumbing they need.",
    after: ["Budget tokens and latency", "Build retrieval that finds the right page", "Design an agent loop with safe tools"],
    stations: [
      { name: "The model", chapters: ["llm-basics", "rag"] },
      { name: "Tools and agents", chapters: ["agents", "mcp", "genui"] },
      { name: "The plumbing around it", chapters: ["apis", "realtime", "queues", "caching"] },
    ],
  },
  {
    id: "frontend", name: "Front end and real-time", color: "var(--c1)", glyph: "flask", hours: 5,
    who: "You live in the browser and on the phone, and want to know what the server is doing.",
    promise: "Rendering, APIs, live updates, offline sync and the code patterns that keep a client sane.",
    after: ["Choose between SSR, CSR and static", "Pick polling, SSE or WebSockets", "Make offline edits merge"],
    stations: [
      { name: "Pages", chapters: ["request-journey", "rendering", "apis"] },
      { name: "Live", chapters: ["realtime", "sync", "genui"] },
      { name: "Code that lasts", chapters: ["state-machines", "patterns"] },
    ],
  },
  {
    id: "all", name: "Everything", color: "var(--ink-2)", glyph: "map", hours: 16,
    who: "You want the whole course, in order.",
    promise: "All levels, from one request to every kind of app.",
    after: ["Everything above"],
    stations: null,
  },
];

const KEY = `${progress.key.split(":")[0]}:mode`;
export const getMode = () => { try { return MODES.find((m) => m.id === localStorage.getItem(KEY)) || null; } catch { return null; } };
export const setMode = (id) => { try { id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY); } catch { /* private mode */ } };
export const modeById = (id) => MODES.find((m) => m.id === id);

/** Stations with chapter objects filled in; "Everything" uses the levels themselves. */
export function stationsOf(mode, levels) {
  if (!mode.stations) return levels.map((lv) => ({ name: lv.name.split(":")[0], chapters: lv.chapters.filter((c) => c.live).map((c) => find(c.id)) }));
  return mode.stations.map((st) => ({ ...st, chapters: (st.chapters || []).map(find).filter(Boolean) }));
}
export const chaptersOf = (mode, levels) => stationsOf(mode, levels).flatMap((s) => s.chapters);
export const inMode = (mode, id) => !mode || !mode.stations || mode.stations.some((s) => (s.chapters || []).includes(id));

/** Progress through a path: chapters opened, plus Ask Servo conversations finished for paths that use them. */
export function modeProgress(mode, levels, done, asked = {}) {
  const ch = chaptersOf(mode, levels);
  const threads = (mode.stations || []).flatMap((s) => s.ask || []);
  const total = ch.length + threads.length;
  const n = ch.filter((c) => done[c.id]?.visited).length + threads.filter((t) => asked[t]?.done).length;
  const next = threads.find((t) => !asked[t]?.done) ? { ask: threads.find((t) => !asked[t]?.done) } : ch.find((c) => !done[c.id]?.visited);
  return { n, total, next };
}

export const ALL_IDS = new Set(ALL.map((c) => c.id));
