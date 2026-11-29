// Ask Servo, parts 1 and 2: servers, names, distance, drawing the page, tables, indexes, logging in, caching.
// House rules: short sentences, everyday words, and explain every new word the first time it appears.
export default {
  server: [
    { say: "Hi! I'm Servo. I live inside apps. Let's find out what really happens when you tap a button." },
    { ask: "You open a shopping app and see today's prices. Where do those prices come from?", options: ["They were inside the app when you installed it", "The app asks another computer for them, right now", "Your phone makes them up"], answer: 1, yes: "Right. Prices change every day, so the app has to ask.", no: "Prices change all the time. Could they be baked into the app?" },
    { say: "That other computer is called a <b>server</b>. It's a computer whose job is to <b>answer</b>. Your phone sends a question; the server sends back an answer. Try it.", viz: "trip", try: true, done: "The question is a <b>request</b>. The answer is a <b>response</b>. Every app you use is full of these." },
    { ask: "Why not keep all the prices on your phone instead?", options: ["Phones are too small to hold numbers", "The prices change, and millions of phones would all need updating", "It's against the law"], answer: 1, yes: "Yes. Keep one copy on the server, and everyone asks it. One place to change, everyone sees the same thing." },
    { ask: "A server is usually…", options: ["a special magic box", "an ordinary computer, often in a big building full of others", "a part of your phone"], answer: 1, yes: "Right. A data centre is a building full of computers in racks, with lots of power, cooling and fast cables." },
    { recap: ["A <b>server</b> is a computer whose job is to answer.", "Your app sends a <b>request</b>; the server sends a <b>response</b>.", "Keeping data on the server means one copy everyone shares."], words: [["server", "a computer that answers requests"], ["request", "a question your app sends"], ["response", "the server's answer"]] },
  ],

  names: [
    { say: "To ask a server, your phone needs its <b>address</b>. Computers find each other by numbers, like <code>93.184.216.34</code>. That's an <b>IP address</b>." },
    { ask: "But you type <code>shop.com</code>, not numbers. So what has to happen first?", options: ["Nothing, computers understand names", "Something turns the name into the number", "You must learn the number"], answer: 1, yes: "Right. That something is <b>DNS</b>, the internet's phone book." },
    { say: "Let's look a name up. Watch who gets asked, then look it up a second time.", viz: "dns", try: true, done: "The first time took several questions. The second time was free, because the answer was remembered." },
    { ask: "Why does remembering the answer help so much?", options: ["Each question takes time to travel", "It saves paper", "The phone book gets tired"], answer: 0, yes: "Yes. Every question is a trip across the network. Skipping trips is the oldest trick for speed: you'll see it again and again." },
    { guess: "If each DNS question takes 20 ms and a fresh lookup needs 4 questions, how long before your phone can even start talking to the shop?", range: [0, 200, 5, 50], answer: 80, tol: 10, unit: "ms", yes: "4 × 20 = 80 ms, before a single byte of the page is sent. That's why browsers remember names." },
    { recap: ["Computers find each other by number: the <b>IP address</b>.", "<b>DNS</b> turns names like shop.com into those numbers.", "Answers get remembered, so the second lookup is instant."], words: [["IP address", "the number that finds a computer"], ["DNS", "the phone book that turns names into numbers"]] },
  ],

  far: [
    { say: "Now your phone knows the address. The request has to <b>travel</b> there. How fast can it go?" },
    { ask: "Your request goes through cables under the sea as…", options: ["electricity in copper only", "flashes of light in glass fibre", "radio waves through space"], answer: 1, yes: "Mostly light in glass, yes. Very fast, but not instant." },
    { say: "Light in glass covers about 200 km every millisecond. A page usually needs a few trips there and back. Move the server and see how long you wait.", viz: "distance", try: true, done: "Close servers are fast servers. No code can beat the distance, so big sites put copies nearby." },
    { ask: "A server in another country takes 150 ms per round trip. You made the code twice as fast. What happens to the wait?", options: ["It halves", "Almost nothing: the travel time is still there", "It doubles"], answer: 1, yes: "Right. If the time is spent travelling, faster code doesn't help. Fewer trips, or a closer server, does." },
    { ask: "So the two best ways to make a far-away page faster are…", options: ["fewer round trips, and copies of the page closer to people", "bigger screens", "more colours"], answer: 0, yes: "Exactly. Those two ideas are behind HTTP/2, caching, and CDNs." },
    { recap: ["Data travels at the speed of light in glass: about 200 km per millisecond.", "Distance sets a floor on how fast a page can be.", "Fewer round trips and closer copies (a <b>CDN</b>) are the fixes."], words: [["round trip", "there and back once"], ["CDN", "copies of a site kept in cities near users"]] },
  ],

  draw: [
    { say: "The answer arrives. But a page is more than data: someone has to turn data into what you <b>see</b>. That someone could be the server, or your phone." },
    { ask: "The server builds the whole finished page and sends it. What's good about that?", options: ["Your phone shows it almost at once", "Your phone has nothing to do, ever"], answer: 0, yes: "Yes. That's <b>server rendering</b>. Good for a first look." },
    { ask: "Instead, the server sends a small program, and your phone builds the page itself. What's the catch?", options: ["Nothing shows until the program arrives and runs", "Phones can't run programs"], answer: 0, yes: "Right. That's <b>client rendering</b>. Blank at first, but after that, clicks feel instant because no trip is needed." },
    { ask: "A news article that everyone reads the same way. Best choice?", options: ["Build it once ahead of time and hand the same copy to everyone", "Build it on every phone from scratch"], answer: 0, yes: "Yes. That's a <b>static</b> page: built once, copied everywhere, very fast." },
    { ask: "A page you see with server rendering looks ready, but the buttons don't work for a second. Why?", options: ["The code that makes buttons work is still loading", "The server is angry"], answer: 0, yes: "Right. Seeing and using are two different moments. The chapter races all four ways so you can watch the gap." },
    { recap: ["Someone turns data into a page: the server, your phone, or both.", "<b>Server rendering</b> shows fast; <b>client rendering</b> reacts fast.", "Pages everyone sees the same can be built once: <b>static</b>."], words: [["rendering", "turning data into the page you see"], ["static page", "a page built once and copied to everyone"]] },
  ],

  table: [
    { say: "Servers need to remember things: users, orders, messages. They keep them in a <b>database</b>." },
    { ask: "A database stores things mostly as…", options: ["photos", "tables, like a spreadsheet", "one long sentence"], answer: 1, yes: "Right. A <b>table</b> has <b>columns</b> (name, email) and <b>rows</b> (one per user)." },
    { say: "Here's a users table. Add yourself.", viz: "rows", try: true, done: "You just did a <b>create</b>. Each row got an <b>id</b>, a number that never changes, so other tables can point at it." },
    { ask: "Almost every app does four things to its data. Create, read, update, and…", options: ["Dance", "Delete", "Download"], answer: 1, yes: "<b>CRUD</b>: create, read, update, delete. Most products are CRUD with a nice face." },
    { ask: "An order belongs to a user. How does the orders table say which user?", options: ["It copies the user's whole row", "It stores the user's id", "It guesses"], answer: 1, yes: "Yes. Store the id, look the rest up when you need it. Copies go stale; ids don't." },
    { recap: ["A <b>database</b> stores data in <b>tables</b> of rows and columns.", "Each row has an <b>id</b> that never changes.", "Apps mostly create, read, update and delete: <b>CRUD</b>."], words: [["database", "the server's long-term memory"], ["row", "one record, like one user"], ["CRUD", "create, read, update, delete"]] },
  ],

  index: [
    { say: "Your table now has a million users. Someone logs in with their email. The database has to find that one row." },
    { ask: "With no help, how does it find the row?", options: ["It reads every row until it finds it", "It knows by magic", "It asks the user"], answer: 0, yes: "Right. A <b>full scan</b>. Fine for 100 rows, painful for 100 million." },
    { say: "Try both ways. Read every row, then use an index.", viz: "search", try: true, done: "An <b>index</b> is a sorted guide that lets the database jump. Like the index at the back of a book: you don't read every page to find “cache”." },
    { ask: "If indexes are so good, why not index every column?", options: ["Every insert must also update every index, so writes get slower and storage grows", "Indexes are illegal", "There's no downside"], answer: 0, yes: "Exactly. Index what you search by. Nothing is free." },
    { guess: "An index splits the search about 500 ways at each step. How many steps to find one row in 125 million?", range: [1, 20, 1, 8], answer: 3, tol: 0, unit: "steps", yes: "500 × 500 × 500 = 125 million. Three steps. That's why a good index feels instant." },
    { recap: ["Without help, the database reads every row: a <b>full scan</b>.", "An <b>index</b> lets it jump straight to the row in a few steps.", "Each index makes writes a little slower, so add the ones you need."], words: [["full scan", "reading every row"], ["index", "a sorted guide for jumping to rows"]] },
  ],

  login: [
    { say: "You log in with a password. Then you click around for an hour. Do you type the password on every click?" },
    { ask: "The web has no memory between requests. So how does the server know the next request is you?", options: ["It recognises your face", "Your browser shows a ticket it got when you logged in", "It doesn't, ever"], answer: 1, yes: "Yes. The ticket is usually a <b>cookie</b> holding a secret <b>session</b> id." },
    { say: "Try opening your profile before and after logging in.", viz: "cookie", try: true, done: "Log in once, get a ticket, show it every time. The server looks the ticket up to see who you are." },
    { ask: "Someone steals your ticket. What can they do?", options: ["Nothing", "Act as you until the ticket stops working", "Only read your name"], answer: 1, yes: "Sadly yes. That's why tickets expire, and why logging out should make the server forget it." },
    { ask: "Why should the ticket be a long random string, not just your user number?", options: ["So nobody can guess someone else's", "It looks nicer"], answer: 0, yes: "Right. If tickets were 1, 2, 3, anyone could try 4 and be someone else." },
    { recap: ["The web forgets you between requests.", "After login, your browser keeps a <b>cookie</b> with a secret <b>session</b> id.", "Tickets must be unguessable, expire, and be forgotten on logout."], words: [["cookie", "a small note your browser keeps for a site"], ["session", "the server's memory that a ticket belongs to you"]] },
  ],

  copy: [
    { say: "A million people open the same news page. The server asks the database the same question a million times. Hmm." },
    { ask: "What's a smarter idea?", options: ["Ask once, keep the answer in fast memory, reuse it", "Buy a million databases", "Tell people to come back later"], answer: 0, yes: "Yes! A <b>cache</b>: a quick copy of a recent answer." },
    { say: "Ask for some things. The first time goes to the database; repeats come from the cache.", viz: "cache", try: true, done: "When the answer is in the cache it's a <b>hit</b> (fast). When it isn't, it's a <b>miss</b> (slow, then saved)." },
    { ask: "The price of a phone changes. The cache still has the old price. What's the usual fix?", options: ["Copies expire after a while, or get deleted when the price changes", "Never change prices", "Turn off the internet"], answer: 0, yes: "Right. An expiry time is called a <b>TTL</b>. Short TTL: fresh but more misses. Long TTL: fast but maybe stale." },
    { ask: "A very popular copy expires. A thousand requests arrive in the same second. What happens?", options: ["All 1,000 miss and hit the database at once", "Only one misses"], answer: 0, yes: "That's a <b>stampede</b>. The fix: let one request refresh it while the others wait a moment. The chapter lets you cause one." },
    { recap: ["A <b>cache</b> keeps recent answers in fast memory.", "<b>Hit</b>: answered from the cache. <b>Miss</b>: go to the database.", "Copies expire (<b>TTL</b>), and popular ones can cause a <b>stampede</b>."], words: [["cache", "a fast copy of a recent answer"], ["hit / miss", "found in the cache, or not"], ["TTL", "how long a copy is kept"]] },
  ],
};
