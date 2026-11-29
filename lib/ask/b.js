// Ask Servo, parts 3 and 4: load balancers, queues, paying once, majorities, tokens, retrieval, tools, canaries.
// House rules: short sentences, everyday words, and explain every new word the first time it appears.
export default {
  many: [
    { say: "Your app got popular. One server can answer maybe a few thousand requests a second. Now you have more than that." },
    { ask: "What's the simplest fix?", options: ["Run several servers that all do the same job", "Ask users to take turns", "Make the screen smaller"], answer: 0, yes: "Yes. Copies of the same server. But now someone must decide which server gets each request." },
    { say: "Be that someone. Hand out nine requests so no server gets too busy.", viz: "lb", try: true, done: "That's a <b>load balancer</b>: one door in front, many servers behind, spreading the work." },
    { ask: "One server is secretly slow. The balancer keeps giving it a fair share. What happens to those users?", options: ["They wait much longer", "Nothing"], answer: 0, yes: "Right. Smart balancers watch how busy each server is and send work to the least busy one." },
    { ask: "A server crashes. What should the balancer do?", options: ["Keep sending it requests", "Notice, and stop sending it anything until it's healthy"], answer: 1, yes: "Yes. It checks each server every few seconds: a <b>health check</b>." },
    { recap: ["When one server isn't enough, run several copies.", "A <b>load balancer</b> spreads requests across them.", "Good balancers avoid busy servers and skip dead ones (<b>health checks</b>)."], words: [["load balancer", "the door that hands requests to servers"], ["health check", "asking each server “are you OK?” every few seconds"]] },
  ],

  line: [
    { say: "You sign up. The app needs to send a welcome email, resize your photo, and update some stats. Does it have to finish all that before showing “Welcome!”?" },
    { ask: "What's the better plan?", options: ["Do it all while you wait", "Write the jobs down, say “Welcome!” now, and do the jobs a moment later"], answer: 1, yes: "Right. Write them in a <b>queue</b>, a line of jobs, and let a <b>worker</b> do them." },
    { say: "Send a burst of jobs. The worker can only do one at a time.", viz: "queue", try: true, done: "The queue soaked up the burst. Nobody waited, and no job was lost." },
    { ask: "A job fails because the email service is down for a minute. What should happen?", options: ["Throw the job away", "Put it back and try again a bit later", "Retry it a thousand times a second"], answer: 1, yes: "Yes. Try again later, waiting longer each time. Retrying too fast just piles onto the broken service." },
    { ask: "A job keeps failing forever. Where should it go?", options: ["Back in the line forever", "A separate “dead letter” pile for a human to look at"], answer: 1, yes: "Right. A <b>dead-letter queue</b>. Otherwise one bad job can clog the line." },
    { recap: ["Slow work goes in a <b>queue</b> and a <b>worker</b> does it later.", "Queues absorb bursts without losing anything.", "Failed jobs retry with growing waits; hopeless ones go to a <b>dead-letter queue</b>."], words: [["queue", "a line of jobs waiting their turn"], ["worker", "a program that takes jobs from the queue"]] },
  ],

  twice: [
    { say: "You press Pay. The spinner spins… and the app says “network error”. Did you pay or not?" },
    { ask: "What might have happened?", options: ["The request never arrived, so no payment", "The payment worked but the reply got lost", "Either one: the app can't tell"], answer: 2, yes: "Exactly. A lost request and a lost reply look the same from your phone." },
    { say: "The app tries again automatically. Try it without, then with, a ticket number.", viz: "pay", try: true, done: "With a ticket number the server spots a repeat and doesn't charge again." },
    { ask: "That ticket number is called an <b>idempotency key</b>. Who makes it?", options: ["The app, once per payment, and reuses it on every retry", "The server, randomly each time"], answer: 0, yes: "Right. Same payment, same key, however many tries. The server keeps a list of keys it has seen." },
    { ask: "“Idempotent” means doing it twice has the same effect as doing it once. Which is naturally idempotent?", options: ["Set my name to Ada", "Add $40 to my balance"], answer: 0, yes: "Yes. Setting a value twice changes nothing. Adding twice adds twice: that one needs a key." },
    { recap: ["A lost request and a lost reply look the same.", "Retrying is necessary, but it can do things twice.", "An <b>idempotency key</b> lets the server spot repeats and do the work once."], words: [["retry", "sending the same request again"], ["idempotency key", "a ticket number that marks repeats of the same request"]] },
  ],

  agree: [
    { say: "To survive a crash, you keep the data on several servers. But now they must <b>agree</b> on what's true." },
    { ask: "The network cable between them breaks. Two servers on one side, three on the other. Both sides accept new orders. What goes wrong?", options: ["Nothing", "Two different versions of the truth that can't be merged"], answer: 1, yes: "Right. That's called <b>split brain</b>. It's one of the worst bugs in distributed systems." },
    { say: "The fix: a write only counts if a <b>majority</b> agrees. Crash some servers and watch.", viz: "votes", try: true, done: "With 3 of 5 down there's no majority, so it stops. Stopping is better than two truths." },
    { ask: "Why can only one side of a split have a majority?", options: ["Two groups that are each more than half must overlap, so they can't both exist apart", "Luck"], answer: 0, yes: "Yes. Simple counting keeps the data safe." },
    { ask: "With 5 servers, how many can crash while everything keeps working?", options: ["1", "2", "3"], answer: 1, yes: "Two. Three still form a majority. That's why clusters come in odd sizes: 3, 5, 7." },
    { recap: ["Copies on several servers must agree on one truth.", "A write counts only when a <b>majority</b> has it.", "Without a majority, the system stops rather than <b>split brain</b>."], words: [["majority", "more than half"], ["split brain", "two groups each thinking they're in charge"]] },
  ],

  words: [
    { say: "Now, apps that think. An AI chatbot is a model that writes text. But how does it write?" },
    { say: "First, text is cut into pieces called <b>tokens</b>, often parts of words. Type something.", viz: "tokens", try: true, done: "A token is roughly 4 characters of English. Models read and write tokens, and you pay per token." },
    { ask: "To write an answer, the model…", options: ["writes it all at once", "guesses the next token, adds it, and guesses again", "copies it from the internet"], answer: 1, yes: "Right. One token at a time. Each guess looks at everything written so far." },
    { say: "Pick the next word yourself. <b>Temperature</b> changes how adventurous the pick is.", viz: "nextword", try: true, done: "Low temperature: always the likely word. High: surprising words. Same model, different personality." },
    { ask: "The model can only read so much at once, its <b>context window</b>. A long chat goes past it. What happens?", options: ["The oldest parts fall out of view", "It reads faster"], answer: 0, yes: "Yes. That's why apps summarise old messages or fetch only what's needed." },
    { recap: ["Text is cut into <b>tokens</b>.", "The model writes by guessing the next token again and again.", "<b>Temperature</b> sets how adventurous the guesses are; the <b>context window</b> sets how much it can read."], words: [["token", "a piece of text, about 4 characters"], ["temperature", "how random the next pick is"], ["context window", "how much text the model can read at once"]] },
  ],

  lookup: [
    { say: "You ask a company chatbot “How many vacation days do I get?”. The model was never shown your company's handbook." },
    { ask: "What will a plain model probably do?", options: ["Say the right number", "Guess a number that sounds right", "Call HR"], answer: 1, yes: "Sadly yes. Models fill gaps with something plausible." },
    { say: "Better: search the handbook first, and give the model the page that matters. Pick the page.", viz: "rag", try: true, done: "Search first, then answer from what you found. That's <b>retrieval</b>." },
    { ask: "Why not paste the whole handbook into every question?", options: ["It may not fit, it costs per token, and the answer gets buried", "Models hate reading"], answer: 0, yes: "Right. Find the few pieces that matter: cheaper and more accurate." },
    { ask: "How does the search find pages about “time off” when the page says “vacation”?", options: ["It matches meaning, not just exact words", "It can't"], answer: 0, yes: "Yes. Texts are turned into lists of numbers (<b>embeddings</b>) where similar meanings sit close together." },
    { recap: ["Models guess when they don't know.", "<b>Retrieval</b>: search your documents, then give the model the best pieces.", "Meaning-based search uses <b>embeddings</b>."], words: [["retrieval", "finding the right pieces before answering"], ["embedding", "a list of numbers that captures meaning"]] },
  ],

  tools: [
    { say: "A model can only write text. But you want it to check the weather, or book a table. How?" },
    { ask: "What if the model writes a special message like “please run get_weather(Lisbon)”?", options: ["Your code reads it, runs the tool, and sends back the result", "The model runs it itself"], answer: 0, yes: "Exactly. The model asks; <b>your code</b> does. That's a <b>tool call</b>." },
    { say: "Play your code's part in the loop.", viz: "loop", try: true, done: "Ask, run, send back, repeat until the model answers in plain words. That loop is an <b>agent</b>." },
    { ask: "Why is it good that your code, not the model, runs the tools?", options: ["You can check and limit what it does, like asking before spending money", "It isn't good"], answer: 0, yes: "Right. Your code is the safety gate: approvals, limits, logs." },
    { ask: "Every AI app wants every tool. A shared plug shape for tools is called…", options: ["MCP, the Model Context Protocol", "USB"], answer: 0, yes: "Yes. Build a tool once with MCP and any app that speaks MCP can use it." },
    { recap: ["The model asks for tools in a special message: a <b>tool call</b>.", "Your code runs the tool and sends back the result.", "Repeating that until done is an <b>agent</b>; <b>MCP</b> is the shared plug for tools."], words: [["tool call", "the model asking your code to run something"], ["agent", "a model in a loop with tools"], ["MCP", "a standard plug for tools"]] },
  ],

  ship: [
    { say: "Last one. You changed the app. It works on your laptop. Now millions of people will get it. What could go wrong?" },
    { ask: "Your change has a bug that only shows up for real users. If everyone gets it at once…", options: ["everyone hits the bug", "nobody notices"], answer: 0, yes: "Right. So give it to a few people first." },
    { say: "Choose how many users get the new version first, then ship.", viz: "canary", try: true, done: "A small first group is a <b>canary</b>: if it gets hurt, you stop before everyone does." },
    { ask: "The canary shows more errors. What now?", options: ["Roll back to the old version, fast", "Ship to everyone anyway"], answer: 0, yes: "Yes. A good deploy can be undone in seconds: a <b>rollback</b>." },
    { ask: "How do you know the canary is sick?", options: ["Watch error rates and speed and compare them with the old version", "Ask the canary"], answer: 0, yes: "Right. Good alarms make good deploys." },
    { recap: ["Every change might carry a bug.", "Send it to a few users first: a <b>canary</b>.", "Watch the numbers, and <b>roll back</b> fast if they look bad."], words: [["deploy", "putting a new version live"], ["canary", "the small first group that tries it"], ["rollback", "going back to the old version"]] },
  ],
};
