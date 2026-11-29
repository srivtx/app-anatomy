// The opening of every chapter: what this part of an app is for (before how it works), what it needs,
// and a voxel picture of the thing. Some chapters also get a "why?" chain that digs down to bedrock.
// Short sentences, everyday words. The shell puts these above the chapter and its chain near the end.
export const INTRO = {
  "request-journey": {
    goal: "<p>You press Enter and a page appears. In between, your request has to <b>find</b> the right computer, <b>reach</b> it safely across the world, and <b>come back</b> with an answer, ideally in well under a second.</p>",
    needs: ["turn a name into an address", "a reliable, private line to it", "as few round trips as possible"],
    pic: ["journey", "One request, there and back", "phone, wire, server: every arrow on this page is one of those trips"],
    why: {
      claim: "A server on the other side of the world can never answer in under about 150 ms, however fast it is.",
      steps: [
        { q: "Why? Fast servers answer in a millisecond.", a: "The server isn't the slow part. The request has to <b>travel</b> there and the answer has to travel back, and connecting first takes extra trips (TCP, then TLS)." },
        { q: "Why can't the trip be faster?", a: "Signals cross the ocean as light in glass fibre, which moves at about <b>200,000 km per second</b>, two thirds of light's speed in a vacuum. London to Sydney is about 17,000 km of cable: 85 ms one way." },
        { q: "Why not send light through the air instead?", a: "Some traders do (microwave towers between Chicago and New York) to win a few milliseconds. But oceans, the curve of the Earth and the weather make fibre the only practical way round the world." },
      ],
      axiom: { name: "The speed of light", html: "Nothing carries information faster than about 300,000 km/s. Distance sets a floor on latency that no hardware can remove, which is why CDNs move the content closer instead." },
    },
  },
  rendering: {
    goal: "<p>Someone has to turn data into <b>HTML</b> the browser can draw. Do it on the server and the page shows up early; do it in the browser and it can react instantly. The goal is a page that is both <b>visible fast</b> and <b>clickable fast</b>.</p>",
    needs: ["something on screen quickly", "buttons that work soon after", "not too much JavaScript"],
    pic: ["browser", "A page being drawn", "header, hero, text, a button: someone has to build each of these"],
  },
  apis: {
    goal: "<p>The app on your phone and the server are separate programs. They need a shared <b>language</b> for asking and answering, that fetches what the screen needs <b>without too many trips</b> or too many wasted bytes.</p>",
    needs: ["agree on the shape of requests and replies", "few round trips per screen", "a way for the server to push news"],
    pic: ["apis", "Client and server", "requests go one way, replies come back, sometimes both at once"],
  },
  "crud-layers": {
    goal: "<p>Almost every product is forms and lists over a database: <b>create, read, update, delete</b>. The goal is code where each job has one home, so you can change the database, the rules or the screen without breaking the others.</p>",
    needs: ["a place for HTTP details", "a place for business rules", "a place that talks SQL"],
    pic: ["layers", "The layers of a CRUD app", "network, controller, service, repository, database: one job each"],
  },
  indexes: {
    goal: "<p>A table with a million rows has to answer “find the user with this email” in a millisecond. Reading every row takes far too long. We need a way to <b>jump straight to the row</b>, like the index at the back of a book.</p>",
    needs: ["find one row without reading all of them", "stay fast as the table grows", "keep working while rows are added"],
    pic: ["btree", "A B-tree", "a root, branches, and leaves that hold the rows in order; orange is the one you wanted"],
    why: {
      claim: "An index finds one row in a billion by reading only about four pages from disk.",
      steps: [
        { q: "Why only four?", a: "Each B-tree page holds hundreds of keys, so each level splits the search hundreds of ways. 500 × 500 × 500 × 500 is over 60 billion." },
        { q: "Why are pages so big, instead of one key per node like a textbook tree?", a: "Because the disk (or even RAM) hands you data in blocks. Reading 8 KB costs about the same as reading 8 bytes, so each trip should bring back as many keys as possible." },
        { q: "Why does reading cost the same either way?", a: "The cost is in <b>reaching</b> the data (a seek, a page fault, a cache miss), not in copying it once you are there. So the number of trips matters far more than the number of bytes." },
      ],
      axiom: { name: "Logarithms", html: "Splitting a pile in k parts at each step finds one item among N in log<sub>k</sub>(N) steps. With big k, log is tiny: that's the whole trick." },
    },
  },
  auth: {
    goal: "<p>HTTP forgets you between requests. After you log in once, every later request needs to carry <b>proof of who you are</b> that the server can check quickly and that a thief can't fake or reuse forever.</p>",
    needs: ["prove identity on every request", "can't be forged", "can be taken back on logout"],
    pic: ["lock", "A lock and its key", "the cookie or token is the key; the server decides what it opens"],
  },
  caching: {
    goal: "<p>The same popular data gets asked for again and again. Instead of asking the database every time, keep <b>a recent copy close by</b> in memory, and serve most requests from there.</p>",
    needs: ["answer repeat requests from memory", "copies that don't stay wrong forever", "no rush to the database when a hot copy expires"],
    pic: ["cache", "A cache in front of the database", "the small glowing box answers most requests; the big drum only hears about misses"],
    why: {
      claim: "Reading a value from a cache is about 100 times faster than asking the database.",
      steps: [
        { q: "Why? Both are just computers holding data.", a: "The database has to parse the query, plan it, maybe read pages from disk and take locks. A cache does one thing: look up a key in a hash table in RAM." },
        { q: "Why is a hash table lookup so quick?", a: "It turns the key into an address with a little arithmetic and goes straight there: one memory read, about 100 nanoseconds, instead of walking any structure." },
        { q: "Why does that matter if both are under a millisecond?", a: "Because one page makes many reads. 50 reads at 2 ms each is 100 ms; at 0.1 ms it's 5 ms. And the database can only do so many queries a second: every hit is one it never sees." },
      ],
      axiom: { name: "The memory hierarchy", html: "Small storage close to the CPU is fast; big storage far from it is slow. Every cache, from CPU L1 to a CDN, exists because of this one trade-off." },
    },
  },
  "load-balancing": {
    goal: "<p>One server can't take all the traffic, so you run several. Something must stand in front and <b>hand each request to a server</b> that can take it, and stop sending to a server that's slow or dead.</p>",
    needs: ["spread requests fairly", "notice a slow or dead server", "no single point that breaks everything"],
    pic: ["balancer", "One door, many servers", "the balancer picks a lane for every request"],
  },
  queues: {
    goal: "<p>Some work doesn't need doing <b>right now</b>: sending email, resizing photos, charging later. Put it in a line and let workers take jobs at their own pace, so a burst of traffic doesn't knock anything over.</p>",
    needs: ["absorb a burst", "never lose a job", "retry failures without making things worse"],
    pic: ["queue", "Jobs on a conveyor", "the web app drops jobs on the belt; the worker takes them one at a time"],
  },
  "rate-limiting": {
    goal: "<p>One user (or bot) must not be able to use up the whole server. We want a cheap rule that <b>lets normal use through</b>, allows small bursts, and says “slow down” to anyone asking too often.</p>",
    needs: ["a budget per user", "small bursts are fine", "no loophole at the edges of a time window"],
    pic: ["bucket", "A token bucket", "tokens drip in at a steady rate; each request takes one; an empty bucket means wait"],
  },
  sharding: {
    goal: "<p>The data no longer fits on one machine. Split it across many, and give every request a quick answer to <b>“which machine holds this key?”</b> that keeps working when you add or remove a machine.</p>",
    needs: ["each key has one home", "even spread across machines", "few keys move when machines change"],
    pic: ["ring", "A hash ring", "keys and servers sit on one circle; a key belongs to the next server clockwise"],
  },
  replication: {
    goal: "<p>One copy of the data dies with its disk. Keep <b>several copies</b> on different machines, so reads can spread out and a failure loses nothing, and decide how much waiting you accept to keep the copies in agreement.</p>",
    needs: ["survive a dead machine", "spread the reads", "know how stale a read might be"],
    pic: ["replicas", "A primary and two replicas", "writes go to the purple one and stream to the copies; one copy is still catching up"],
  },
  consensus: {
    goal: "<p>Several servers must agree on <b>one order of events</b>, even while some crash and the network splits. The usual trick: elect one leader and only count a write once a <b>majority</b> has it.</p>",
    needs: ["exactly one leader at a time", "a write that's committed stays committed", "keep going if a minority fails"],
    pic: ["crown", "A leader among five", "the crowned server takes the writes; the others vote and copy"],
    why: {
      claim: "A Raft cluster of five keeps working with two servers down, but not with three.",
      steps: [
        { q: "Why does it need three of five?", a: "A write only counts once a <b>majority</b> (3 of 5) has stored it, and a leader only wins with a majority of votes." },
        { q: "Why a majority, and not just “anyone who's up”?", a: "If the network splits into 2 and 3, both sides are up. If each side could decide alone, they'd accept different writes and the data would fork. Only one side can hold a majority." },
        { q: "Why does a majority stop the fork?", a: "Any two majorities of the same group share at least one member. So any new leader's voters include someone who saw every committed write, and nothing committed gets lost." },
      ],
      axiom: { name: "The pigeonhole principle", html: "Two groups that are each more than half of the same set must overlap. That single counting fact is what makes leader election safe." },
    },
  },
  "tail-latency": {
    goal: "<p>A page calls many services at once and waits for <b>all</b> of them. So it's as slow as the slowest one. The goal is a fast <b>worst case</b> (p99), not just a fast average.</p>",
    needs: ["measure the slow end, not the mean", "fan out without inheriting every hiccup", "extra load you can afford"],
    pic: ["histogram", "A latency histogram", "most requests are quick; the red tail is the one users remember"],
    why: {
      claim: "If each backend is slow 1% of the time, a page that calls 100 of them is slow 63% of the time.",
      steps: [
        { q: "Why so often? 1% is rare.", a: "The page waits for all 100. It's fast only if <b>every one</b> is fast: 0.99 multiplied by itself 100 times, which is 0.37. So 63% of pages hit at least one slow call." },
        { q: "Why multiply?", a: "Each call is a separate chance to be unlucky. Chances of independent things all going right multiply, and anything below 1 shrinks fast when multiplied many times." },
      ],
      axiom: { name: "Independent probabilities multiply", html: "The chance that n independent events all happen is the product of their chances. That's why fan-out turns rare slowness into common slowness, and why hedged requests help." },
    },
  },
  retries: {
    goal: "<p>Networks drop requests, so clients retry. But if everyone retries at once, a short outage becomes a flood that keeps the server down. We want retries that <b>help a little failure</b> without <b>feeding a big one</b>.</p>",
    needs: ["recover from a blip", "spread retries out in time", "stop retrying when the server is drowning"],
    pic: ["hourglass", "Wait, then try again", "backoff means each retry waits longer; jitter means everyone waits a different amount"],
    why: {
      claim: "Adding random jitter to retry delays can end an outage that plain backoff keeps alive.",
      steps: [
        { q: "Why? Backoff already waits longer each time.", a: "If all clients failed at the same moment and use the same delays, they all retry at the <b>same</b> moments too: a wave every 1 s, 2 s, 4 s, each one big enough to knock the server over again." },
        { q: "Why does randomness fix that?", a: "With jitter each client picks a random wait, so the same number of retries arrives spread out over time. The server sees a steady trickle it can handle instead of spikes." },
      ],
      axiom: { name: "Queues and arrival rates", html: "A server that can do 100 a second handles 100 spread over a second, but 100 arriving in one instant forms a queue. Smoothing the arrivals is often all you need." },
    },
  },
  idempotency: {
    goal: "<p>A payment request times out. Did it go through? If you retry, you might <b>charge twice</b>; if you don't, maybe <b>never</b>. We want requests you can safely send again: doing it twice has the same effect as once.</p>",
    needs: ["safe to retry", "the server can spot a repeat", "no charge without a record of it"],
    pic: ["card", "Tap twice, pay once", "the idempotency key tells the server it has seen this exact request before"],
  },
  estimation: {
    goal: "<p>Before building, get the <b>size</b> roughly right: how many requests a second, how many terabytes, how many machines. Being off by 2× is fine; being off by 1,000× is a different design.</p>",
    needs: ["a few numbers you remember", "multiply them carefully", "round boldly"],
    pic: ["calculator", "The back of the envelope", "users × actions ÷ seconds in a day, and you're most of the way there"],
  },
  transactions: {
    goal: "<p>Two people change the same data at the same moment. Each change should act <b>as if it ran alone</b>: all of it or none of it, and never seeing the other's half-finished work.</p>",
    needs: ["all or nothing", "no lost updates", "isolation you can afford"],
    pic: ["vault", "The vault", "money moves all at once or not at all"],
    why: {
      claim: "Two withdrawals of $30 and $50 from $100 can leave $50 instead of $20.",
      steps: [
        { q: "Why? Each one does the right subtraction.", a: "Each reads the balance <b>first</b> (both see $100), then writes its result. The second write ($100 − $50) lands on top of the first ($70), so $30 is forgotten." },
        { q: "Why doesn't the database stop it?", a: "Under the common default (read committed), each statement sees committed data but nothing locks the row between your read and your write. You have to ask: <code>SELECT … FOR UPDATE</code>, an atomic <code>UPDATE … SET balance = balance − 30</code>, or a stricter isolation level." },
      ],
      axiom: { name: "Read-modify-write is not atomic", html: "Any time a program reads a value, computes, and writes it back, another writer can slip in between. Locks, atomic operations and serializable isolation all exist to close that gap." },
    },
  },
  deploys: {
    goal: "<p>Every release might carry a bug. Ship it so that a bad version <b>reaches few users</b>, gets <b>noticed fast</b>, and can be <b>rolled back</b> in seconds.</p>",
    needs: ["expose a few users first", "an alarm that notices", "a quick way back"],
    pic: ["canary", "The canary goes first", "a small slice of traffic tries the new version; if it sings, everyone follows"],
  },
  migrations: {
    goal: "<p>The database shape must change while old and new code both run against it, and while requests keep flowing. Every step must be <b>safe to stop</b> and <b>safe to undo</b>.</p>",
    needs: ["old and new code both work", "no long locks on a busy table", "a way back at every step"],
    pic: ["migrate", "Copying across, row by row", "expand, backfill, switch, then contract"],
  },
  observability: {
    goal: "<p>A request is slow, and it crossed six services. You need to see <b>where the time went</b> without guessing: one picture of the whole request, with every call it made.</p>",
    needs: ["follow one request across services", "time for every step", "spot the odd one out"],
    pic: ["dashboard", "A dashboard with a spike", "the chart says when; a trace says where"],
  },
  autoscaling: {
    goal: "<p>Traffic rises and falls through the day, and sometimes jumps in a minute. Run <b>enough servers for now</b>, add more before people notice, and give them back when it's quiet.</p>",
    needs: ["see the load coming", "start servers before you need them", "don't flap up and down"],
    pic: ["autoscale", "A fleet that grows", "more servers as traffic climbs, fewer when it falls"],
  },
  "state-machines": {
    goal: "<p>An order can be placed, paid, shipped, delivered, returned. Some moves make no sense: shipping something unpaid. Write the allowed moves down once, so <b>illegal states can't happen</b>.</p>",
    needs: ["a list of states", "the allowed moves between them", "one place that enforces them"],
    pic: ["states", "States and moves", "each stone is a state; each path is a move you're allowed to make"],
  },
  patterns: {
    goal: "<p>Payment providers change, shipping rules multiply, and new things want to hear about every order. Shape the code so each of these is <b>a new piece you plug in</b>, not an edit everywhere.</p>",
    needs: ["swap a provider without touching checkout", "add a rule without a giant if-else", "let others react to events"],
    pic: ["adapter", "A plug, an adapter, a socket", "an adapter makes a provider fit the shape your code expects"],
  },
  realtime: {
    goal: "<p>A new message arrives on the server. Your phone should show it <b>within a moment</b>, without asking the server every second and burning battery and bandwidth.</p>",
    needs: ["news arrives fast", "little wasted traffic", "works through proxies and mobile networks"],
    pic: ["tower", "Broadcasting news", "the server pushes; the phones listen"],
  },
  sync: {
    goal: "<p>You edit the shopping list on the train with no signal; someone else edits it at home. When both come online, <b>both edits should survive</b> and both devices should end up with the same list.</p>",
    needs: ["work fully offline", "merge without asking the user", "every device ends up the same"],
    pic: ["sync", "Two devices, one list", "edits made apart, merged when they meet"],
  },
  "llm-basics": {
    goal: "<p>A language model writes by guessing the <b>next piece of text</b>, again and again. To build on it you need to know what those pieces are, how the guess is picked, and how much text fits in.</p>",
    needs: ["text cut into tokens", "a way to pick the next one", "a budget for how much it can read"],
    pic: ["tokens", "Text as tokens", "each block is one token; the model predicts the next block"],
    why: {
      claim: "A long answer costs more, and takes longer, than a long question.",
      steps: [
        { q: "Why? It's all just text.", a: "The model reads your whole question in <b>one pass</b>, all tokens in parallel. But it writes its answer <b>one token at a time</b>, a full pass through the model for each." },
        { q: "Why can't it write in parallel too?", a: "Each new token depends on the ones before it. Token 50 can't be chosen until token 49 exists, so the steps can't overlap." },
      ],
      axiom: { name: "Autoregression", html: "The model produces a probability for the next token given all previous tokens. Writing n tokens means n steps in sequence, which is why output tokens are priced higher than input." },
    },
  },
  rag: {
    goal: "<p>The model doesn't know your company's handbook, and it can't read all of it every time. Find the <b>few passages that answer the question</b>, put them in the prompt, and ask the model to answer from those.</p>",
    needs: ["cut documents into pieces", "find the pieces that match", "a prompt that says “use only these”"],
    pic: ["library", "Find the right page", "search first, then let the model read only what you found"],
  },
  agents: {
    goal: "<p>A model can only write text. To book a flight it must <b>ask your code</b> to call a tool, read the result, and decide what's next, in a loop, until the job is done.</p>",
    needs: ["describe the tools", "run what the model asks for", "know when to stop"],
    pic: ["robot", "A model with a tool", "it decides; your code does; the result goes back in"],
  },
  mcp: {
    goal: "<p>Every AI app wants every tool. Without a standard, each pair needs its own glue: N apps × M tools. One shared <b>plug shape</b> turns that into N + M.</p>",
    needs: ["one way to list tools", "one way to call them", "works for any app and any tool"],
    pic: ["hub", "One hub, many plugs", "every tool speaks the same protocol, so any app can use it"],
  },
  genui: {
    goal: "<p>A model can answer with a chart, not just words. Show that chart <b>while the model is still writing it</b>, so the user isn't staring at a spinner.</p>",
    needs: ["a format the UI can read", "parse half-finished output", "never show something broken"],
    pic: ["genui", "A chart that builds itself", "bars appear as their numbers stream in"],
  },
  "app-types": {
    goal: "<p>Every kind of app is a mix of the same parts: caches, queues, databases, models. Seeing which parts each one leans on, and why, is how you design the next one.</p>",
    needs: ["know the building blocks", "see what makes each app hard", "pick the trade-off on purpose"],
    pic: ["city", "A city of apps", "different buildings, the same bricks"],
  },
};
