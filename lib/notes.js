// After each chapter: field notes (what practitioners do, what bites them, numbers worth remembering)
// and, where a well-documented one exists, a real outage that this chapter explains.
export const FIELD = {
  "request-journey": {
    works: ["Put static files on a CDN so most requests never cross an ocean", "Reuse connections (keep-alive, HTTP/2) so you pay for TCP and TLS once", "Preconnect to the few origins every page needs"],
    traps: ["Measuring from your office, next to the server, and calling the site fast", "Long DNS TTLs that make a move or failover take hours to reach users"],
    numbers: ["Light in fibre: about 200 km per millisecond", "A new HTTPS connection costs 2 to 3 round trips before the first byte"],
  },
  rendering: {
    works: ["Server-render or pre-build anything people find from search", "Stream the shell first and fill slow parts as they arrive", "Ship less JavaScript: it costs download time and CPU time on cheap phones"],
    traps: ["A page that looks ready but ignores taps until hydration finishes", "Testing on a fast laptop when most users are on mid-range phones"],
    numbers: ["Aim for something visible within about 1 second and clickable within about 2", "A 400 KB bundle can take seconds to parse and run on a budget phone"],
  },
  apis: {
    works: ["Design endpoints around what a screen needs, not around your tables", "Version from day one, and add fields rather than change them", "Use SSE or WebSockets only when the server truly needs to push"],
    traps: ["Chatty APIs: ten calls per screen on a mobile network", "Returning whole objects when the screen shows two fields"],
    numbers: ["Each extra sequential call on mobile costs roughly 100 to 300 ms"],
  },
  "crud-layers": {
    works: ["Keep HTTP details in controllers and business rules in services", "Validate at the edge, enforce invariants in the database too", "Load related rows in one query (a join or an IN list), not one per row"],
    traps: ["N+1 queries: one query for the list, then one more per item", "Business rules copied into three controllers that slowly disagree"],
    numbers: ["A query inside the same data centre costs about 0.5 to 1 ms; 100 of them is a slow page"],
  },
  indexes: {
    works: ["Index the columns you filter and sort by, in that order", "Read the query plan (EXPLAIN) before and after adding an index", "Use composite indexes that match your most common WHERE clauses"],
    traps: ["Wrapping the column in a function (lower(email)) so the index can't be used", "Indexing everything: every insert and update pays for every index"],
    numbers: ["A B-tree over a billion rows is about four levels deep", "One random disk read: about 0.1 ms on NVMe, about 5 ms on a spinning disk"],
  },
  auth: {
    works: ["Store sessions server-side when you need instant logout", "Use short-lived access tokens with a refresh token if you choose JWTs", "Cookies: HttpOnly, Secure and SameSite"],
    traps: ["Putting secrets or personal data in a JWT: anyone can read its body", "Forgetting that a stolen JWT stays valid until it expires"],
    numbers: ["Access tokens commonly live 5 to 15 minutes; refresh tokens days to weeks"],
  },
  caching: {
    works: ["Cache-aside with a TTL plus delete-on-write is the usual default", "Add jitter to TTLs so keys don't all expire together", "Coalesce misses so only one request refills a hot key"],
    traps: ["The stampede: a hot key expires and every request hits the database at once", "Caching per-user data under a shared key and showing it to the wrong user"],
    numbers: ["Memory lookup: about 0.1 ms; database query: about 1 to 50 ms", "A 90% hit ratio means the database sees one request in ten"],
  },
  "load-balancing": {
    works: ["Least-connections or power-of-two-choices beat round robin when servers differ", "Health checks that test a real dependency, not just “the process is up”", "Drain connections before taking a server out"],
    traps: ["Sticky sessions that pile one user's heavy traffic on one box", "Health checks so strict that a slow database marks every server dead at once"],
    numbers: ["Power of two choices cuts the worst server's queue dramatically versus random"],
  },
  queues: {
    works: ["Make every job safe to run twice: queues deliver at least once", "Retry with exponential backoff and a cap, then move to a dead-letter queue", "Watch queue age (oldest job), not just length"],
    traps: ["Retrying instantly and forever, so a broken dependency gets hammered", "A poison message that crashes the worker every time it's picked up"],
    numbers: ["If jobs arrive faster than workers finish them, the queue grows without limit"],
  },
  "rate-limiting": {
    works: ["Token buckets: allow short bursts, cap the average", "Limit per user or API key, not just per IP", "Return 429 with a Retry-After header"],
    traps: ["Fixed windows let through double the limit around the window edge", "Limiting in each server separately, so the real limit grows with your fleet"],
    numbers: ["A typical API: tens to hundreds of requests per second per key, with a small burst allowance"],
  },
  sharding: {
    works: ["Pick a shard key that keeps your hottest query on one shard", "Use consistent hashing or many virtual shards so resizing moves little data", "Plan resharding before you need it"],
    traps: ["A celebrity key: one shard melts while the rest idle", "Cross-shard joins and transactions that quietly become the slow path"],
    numbers: ["hash mod N moves about (N−1)/N of keys when N changes; a ring moves about 1/N"],
  },
  replication: {
    works: ["Read your own writes from the primary (or wait for the replica to catch up)", "Alert on replication lag, not just on replicas being up", "Test failover regularly, not just once"],
    traps: ["Reading from a lagging replica right after a write: “my change disappeared”", "Automatic failover promoting a replica that was minutes behind"],
    numbers: ["With N replicas, W + R > N means every read overlaps the latest write"],
  },
  consensus: {
    works: ["Use a battle-tested implementation (etcd, ZooKeeper, Consul) rather than your own", "Run 3 or 5 voters, spread across failure zones", "Keep the consensus cluster small and its data small"],
    traps: ["An even number of voters: 4 survives no more failures than 3", "Putting a consensus cluster across slow links, so every write waits for the slowest"],
    numbers: ["5 voters survive 2 failures; 3 survive 1"],
  },
  "tail-latency": {
    works: ["Track p99 and p99.9, not the mean", "Hedge: send a second request if the first is slower than p95", "Set timeouts from measured percentiles, with a budget across the whole call chain"],
    traps: ["Averages that look fine while one user in a hundred waits seconds", "Hedging without limits, which doubles load exactly when things are slow"],
    numbers: ["Fan out to 100 servers each slow 1% of the time and 63% of requests hit a slow one"],
  },
  retries: {
    works: ["Exponential backoff with full jitter", "A retry budget: retries may add at most about 10% to normal load", "Circuit breakers that fail fast while a dependency recovers"],
    traps: ["Retrying at every layer: 3 retries at 3 layers is 27 attempts", "Synchronised retries that hit a recovering server in waves"],
    numbers: ["A short outage plus aggressive retries can keep load above capacity long after the cause is fixed"],
  },
  idempotency: {
    works: ["Idempotency keys stored with the result, checked before doing work", "The outbox pattern: write the event in the same transaction as the data", "Make consumers deduplicate by event id"],
    traps: ["Generating a new key on every retry, which defeats the point", "Charging first and recording second, so a crash in between loses the record"],
    numbers: ["Keep idempotency keys at least as long as clients may retry (often 24 hours)"],
  },
  estimation: {
    works: ["Round to powers of ten and keep units on every number", "Estimate peak, not average: often 2 to 10 times higher", "Check the answer from a second direction"],
    traps: ["Forgetting replication and indexes when sizing storage", "Treating a 2× error as important while missing a 1,000× one"],
    numbers: ["A day has about 86,400 seconds: 1 million per day is about 12 per second", "One server handles roughly thousands of simple requests per second"],
  },
  transactions: {
    works: ["Use atomic updates (SET balance = balance − 30) instead of read-then-write", "SELECT … FOR UPDATE when you must read before deciding", "Retry transactions that fail with serialization errors"],
    traps: ["Assuming the default isolation level prevents lost updates or write skew", "Long transactions that hold locks while calling slow external services"],
    numbers: ["Postgres and MySQL default to read committed and repeatable read respectively, not serializable"],
  },
  deploys: {
    works: ["Canary first: a few percent of traffic, compared against the old version", "Feature flags so code ships dark and turns on separately", "Automatic rollback on error-rate or latency alarms"],
    traps: ["Treating config and content updates as safe to push everywhere at once", "Deploys that can't be rolled back because the database already changed"],
    numbers: ["Good teams roll back in minutes; the goal is that a bad deploy reaches few users before that"],
  },
  migrations: {
    works: ["Expand, migrate, contract: add the new shape, backfill, switch reads, remove the old", "Set a lock_timeout so a blocked ALTER gives up instead of queueing everyone", "Backfill in small batches"],
    traps: ["An ALTER waiting behind a long query, with every new query queued behind the ALTER", "Renaming a column in one step while old code still reads it"],
    numbers: ["A 50 ms schema change can cause a multi-second outage if it has to wait for a lock"],
  },
  observability: {
    works: ["Propagate one trace id through every service and log line", "Look at the slowest traces, not a random sample", "Name spans after what they do, with the key parameters as attributes"],
    traps: ["Dashboards of averages that hide the slow tail", "Missing spans for queue waits and connection pools, where time often hides"],
    numbers: ["Head sampling at 1% can miss the rare slow request; tail sampling keeps the interesting ones"],
  },
  autoscaling: {
    works: ["Keep headroom: target 50 to 70% utilisation, not 90%", "Scale on a leading signal (requests, queue length) rather than CPU alone", "Pre-scale before known spikes: launches, emails, matches"],
    traps: ["New instances that take minutes to boot and warm caches", "Scaling the app tier while the database underneath can't scale"],
    numbers: ["If a server takes 3 minutes to be useful, you need 3 minutes of headroom"],
  },
  "state-machines": {
    works: ["List states and allowed transitions in one table, and enforce it in one place", "Store the event history, not just the current state", "Make illegal transitions errors, not silent no-ops"],
    traps: ["Booleans like paid, shipped and cancelled that allow impossible combinations", "Transitions scattered across handlers so nobody knows the full set"],
    numbers: ["Five booleans allow 32 combinations; a real order might have 8 valid states"],
  },
  patterns: {
    works: ["Adapter around every third-party API you call", "Strategy for rules that vary (pricing, shipping) instead of if-else chains", "Observer or events for side effects (emails, analytics) so checkout stays focused"],
    traps: ["Patterns added before the second case exists", "Observers that fail silently, so a missing email is never noticed"],
    numbers: ["A rule of three: generalise the third time, not the first"],
  },
  realtime: {
    works: ["SSE for server-to-client updates; WebSockets when both sides talk", "Send heartbeats and reconnect with backoff", "Fall back to polling when proxies block long connections"],
    traps: ["Short polling every second from every client", "Forgetting that a reconnect must catch up on missed messages"],
    numbers: ["Polling every 5 s with 100,000 clients is 20,000 requests per second, mostly empty"],
  },
  sync: {
    works: ["Model shared data as operations or CRDTs, not whole-document overwrites", "Give every change a unique id and timestamp", "Show conflicts to users only when a human must decide"],
    traps: ["Last-write-wins on a whole list, silently dropping someone's items", "Trusting device clocks to order events"],
    numbers: ["Phone clocks can be off by seconds or minutes"],
  },
  "llm-basics": {
    works: ["Count tokens, not characters, when budgeting context and cost", "Lower temperature for extraction and code; higher for brainstorming", "Stream output so users see the first words quickly"],
    traps: ["Assuming the model reads the middle of a very long context as well as the ends", "Forgetting that output tokens cost more and take longer than input tokens"],
    numbers: ["About 4 characters, or ¾ of an English word, per token", "Output is generated one token at a time; input is processed in parallel"],
  },
  rag: {
    works: ["Chunk by meaning (sections, paragraphs) with a little overlap", "Combine keyword and embedding search, then rerank", "Tell the model to answer only from the passages and to say when they don't cover it"],
    traps: ["Retrieval that silently fails, so the model answers from memory with confidence", "Chunks so small they lose the sentence that mattered"],
    numbers: ["Most quality problems in RAG are retrieval problems: check what was retrieved first"],
  },
  agents: {
    works: ["Small, well-described tools with strict input schemas", "A step limit and a cost limit on every loop", "Human approval for anything that spends money or deletes data"],
    traps: ["Tools that return huge outputs and flood the context", "Trusting text that came back from a tool as if it were the user's instructions"],
    numbers: ["Every loop turn re-sends the whole history: long loops get slow and expensive"],
  },
  mcp: {
    works: ["One MCP server per system (files, tickets, database), each with few, clear tools", "Return structured results and helpful error messages", "Scope credentials per server, as narrowly as possible"],
    traps: ["Exposing a generic “run any SQL” tool to a model", "Installing third-party servers without reading what they can do"],
    numbers: ["Without a standard, N apps × M tools need N × M integrations; with one, N + M"],
  },
  genui: {
    works: ["Have the model emit a small, documented format (JSON for a chart, not raw HTML)", "Parse partial output and render only fields that are complete", "Validate before showing, and fall back to text"],
    traps: ["Rendering half-finished output that flickers or breaks layout", "Letting model output become HTML or script without sanitising"],
    numbers: ["First tokens usually arrive in well under a second; full answers can take many seconds"],
  },
  "app-types": {
    works: ["Name the one thing your app type must never get wrong (payments: double charges; chat: lost messages)", "Start from the boring architecture and add parts when a number forces you", "Borrow the design of a similar, well-documented app"],
    traps: ["Copying a giant company's architecture for a product with a thousand users", "Optimising the part that isn't the bottleneck"],
    numbers: ["Most apps never need more than one well-indexed database and a cache"],
  },
};

/** Real outages, from public post-mortems and reporting. Each: name, date, what happened, why, lesson. */
export const OOPS = {
  "request-journey": [
    { name: "Facebook, Instagram and WhatsApp vanish", date: "4 Oct 2021", what: "For about six hours the three apps could not be reached anywhere in the world.", why: "A maintenance command cut Facebook's data centres off from its backbone. Its DNS servers, seeing no healthy data centre, stopped announcing themselves, so the names could no longer be looked up at all.", lesson: "DNS is part of your app. The tools you need to fix an outage must not depend on the thing that's down." },
    { name: "Half the US web unreachable through one DNS provider", date: "21 Oct 2016", what: "Twitter, GitHub, Netflix and many others failed to load for many users for hours.", why: "A huge botnet of hacked cameras and routers flooded Dyn, a DNS provider many big sites shared. The sites themselves were fine; nobody could look up their addresses.", lesson: "A single DNS provider is a single point of failure. Large sites now use more than one." },
  ],
  caching: [
    { name: "Facebook's cache-delete storm", date: "23 Sep 2010", what: "Facebook was down for about two and a half hours; engineers had to turn the site off to recover.", why: "An automated system saw an invalid configuration value and tried to fix it by deleting the cached copy. Every client then went to the database at once, the database struggled, and the errors made the system delete the cache again.", lesson: "A cache protects the database only while it's full. Anything that empties it all at once is a stampede waiting to happen." },
  ],
  sharding: [
    { name: "Foursquare's overloaded shard", date: "Oct 2010", what: "Foursquare was down for about eleven hours.", why: "Check-ins were not spread evenly across database shards, and one shard outgrew its machine's memory. Adding a new shard didn't immediately help because existing data didn't move off the hot one.", lesson: "Watch per-shard load, not just the total, and make sure data can actually move when you add capacity." },
  ],
  replication: [
    { name: "GitLab deletes its production database", date: "31 Jan 2017", what: "GitLab.com lost about six hours of data and was down for most of a day.", why: "While fixing a lagging replica late at night, an engineer ran a delete on the primary instead of the replica. Several backup methods then turned out not to be working.", lesson: "Replicas aren't backups, and a backup you've never restored isn't a backup." },
    { name: "GitHub's 43-second split", date: "21 Oct 2018", what: "GitHub ran degraded for about 24 hours.", why: "A 43-second network break made automation promote database replicas on the other coast to primary. Both sides took writes, and reconciling them safely took a day.", lesson: "Automatic failover across regions trades a short outage for a long cleanup. Know which you'd rather have." },
  ],
  consensus: [
    { name: "Roblox's 73-hour outage", date: "28–31 Oct 2021", what: "Roblox was down for about three days.", why: "Its Consul cluster, the consensus-based service discovery everything else depended on, slowed to a crawl under a new feature and an internal storage problem. With service discovery sick, nothing could find anything, including the tools to diagnose it.", lesson: "The coordination system under everything needs its own headroom and its own way to be observed." },
  ],
  retries: [
    { name: "AWS us-east-1 network congestion", date: "7 Dec 2021", what: "Many AWS services and the sites built on them were impaired for hours.", why: "An automated scaling action triggered a surge of connection activity on AWS's internal network. Clients retried, adding more traffic, and the congestion kept itself going.", lesson: "Retries without backoff and jitter can turn a blip into a self-sustaining outage." },
  ],
  transactions: [
    { name: "Flexcoin closes after a race condition", date: "Mar 2014", what: "A small Bitcoin bank lost all its hot-wallet coins and shut down.", why: "An attacker sent many withdrawals at the same instant. Each one checked the balance before any of them subtracted it, so they all passed.", lesson: "Read, check, then write is a race unless the database makes it atomic." },
  ],
  deploys: [
    { name: "Knight Capital loses about $460 million in 45 minutes", date: "1 Aug 2012", what: "A trading firm sent millions of unintended orders and nearly went bankrupt in under an hour.", why: "New code reached 7 of its 8 servers. On the eighth, a reused flag switched on old, dead code that bought and sold uncontrollably. There was no quick kill switch.", lesson: "Deploy the same thing everywhere, delete dead code, and have a fast way to stop." },
    { name: "CrowdStrike update crashes millions of PCs", date: "19 Jul 2024", what: "About 8.5 million Windows computers crashed, grounding flights and disrupting hospitals and banks.", why: "A faulty content update for a security product was sent to every machine at once, and it crashed the computers it was meant to protect.", lesson: "Config and content are code too. Roll them out in stages, like any other deploy." },
    { name: "Cloudflare's runaway regular expression", date: "2 Jul 2019", what: "Sites behind Cloudflare returned errors worldwide for about half an hour.", why: "A new firewall rule contained a regular expression that backtracked badly and pushed CPUs to 100%. It was deployed globally in one step.", lesson: "Even a one-line rule change deserves a canary." },
  ],
  autoscaling: [
    { name: "Slack's first day back after the holidays", date: "4 Jan 2021", what: "Slack was down or degraded for hours on the first workday of the year.", why: "Traffic jumped as everyone returned. Network gateways underneath Slack's servers didn't scale up fast enough, packets were lost, and Slack's own autoscaling struggled to bring healthy capacity online in time.", lesson: "Scaling up depends on everything underneath scaling too. Pre-warm before predictable spikes." },
  ],
  rag: [
    { name: "An airline is held to its chatbot's invented policy", date: "Feb 2024", what: "A Canadian tribunal ordered Air Canada to honour a refund its website chatbot had promised.", why: "The chatbot described a bereavement-fare refund policy that didn't match the airline's actual policy. The airline argued it wasn't responsible for the bot; the tribunal disagreed.", lesson: "Ground answers in your real documents, and treat what your bot says as what your company says." },
  ],
};
