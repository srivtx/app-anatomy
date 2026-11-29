// Ask Servo: short conversations in very easy English. Each one builds one idea about how apps work
// from nothing, by asking you questions. The steps live in parts (a.js, b.js) and load on demand.
export const PARTS = [
  { name: "A tap becomes a page", ids: ["server", "names", "far", "draw"] },
  { name: "Remembering things", ids: ["table", "index", "login", "copy"] },
  { name: "When everyone shows up", ids: ["many", "line", "twice", "agree"] },
  { name: "Thinking apps, shipped safely", ids: ["words", "lookup", "tools", "ship"] },
];
export const THREADS = [
  { id: "server", part: "a", title: "What is a server?", blurb: "A computer somewhere that answers when your phone asks.", chapter: "request-journey" },
  { id: "names", part: "a", title: "Finding the right computer", blurb: "Names like shop.com, and the phone book that turns them into numbers.", chapter: "request-journey" },
  { id: "far", part: "a", title: "Why far away is slow", blurb: "Even light needs time to cross the world.", chapter: "request-journey" },
  { id: "draw", part: "a", title: "Who draws the page?", blurb: "The server, your phone, or a bit of both.", chapter: "rendering" },
  { id: "table", part: "a", title: "Where the data lives", blurb: "A database is a set of tables. A table is rows and columns.", chapter: "crud-layers" },
  { id: "index", part: "a", title: "Finding one in a million", blurb: "Why some searches are instant: the index at the back of the book.", chapter: "indexes" },
  { id: "login", part: "a", title: "How does it know it's me?", blurb: "Logging in once, then showing a ticket on every visit.", chapter: "auth" },
  { id: "copy", part: "a", title: "Keep a copy close", blurb: "Caching: answer the same question from memory.", chapter: "caching" },
  { id: "many", part: "b", title: "One server is not enough", blurb: "Many servers, and someone at the door handing out the work.", chapter: "load-balancing" },
  { id: "line", part: "b", title: "Please wait in line", blurb: "Queues: do the slow work later, one job at a time.", chapter: "queues" },
  { id: "twice", part: "b", title: "Did my payment go through?", blurb: "Trying again without paying twice.", chapter: "idempotency" },
  { id: "agree", part: "b", title: "Copies that must agree", blurb: "Several servers, one truth: voting and majorities.", chapter: "consensus" },
  { id: "words", part: "b", title: "How an AI writes", blurb: "Text cut into tokens, and guessing the next one.", chapter: "llm-basics" },
  { id: "lookup", part: "b", title: "Giving the AI the right page", blurb: "Search first, then answer: retrieval.", chapter: "rag" },
  { id: "tools", part: "b", title: "AI that uses tools", blurb: "The model asks, your code does, the answer goes back.", chapter: "agents" },
  { id: "ship", part: "b", title: "Shipping without breaking things", blurb: "Let a few people try it first: the canary.", chapter: "deploys" },
];
export const threadById = (id) => THREADS.find((t) => t.id === id);

const KEY = "app-anatomy:ask";
export const askState = {
  get() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } },
  set(id, patch) { const s = askState.get(); s[id] = { ...(s[id] || {}), ...patch }; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } return s; },
};
