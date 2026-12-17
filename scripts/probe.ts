import { analyze } from "../src/engine/analyze";

const probes: [string, string][] = [
  [
    "p1-bakery-real",
    "We need a new e-commerce website for our bakery. It should have a product catalogue, a contact form and maybe online ordering. Our budget is around $2,000 and we'd like it live before Christmas. We'll send photos and text. Payment via Stripe. Also we already have a logo.",
  ],
  [
    "p2-wordpress-redesign",
    "Hi, we want to redesign our existing WordPress site. It has 12 pages. It should look modern and load fast. Can you share a quote? We can pay hourly or fixed price.",
  ],
  [
    "p3-hinglish",
    "Mujhe ek website banwani hai for my shop. Simple and clean chahiye, budget flexible hai, jaldi ready karna hai.",
  ],
  [
    "p4-upwork-long",
    "Looking for a React developer to build a dashboard with login, user roles, and 5 charts. Data comes from our REST API. Must be responsive and accessible. Timeline: 3 weeks. Budget: $1,500 fixed. We provide the API docs and design mockups. Deliverables include source code and documentation.",
  ],
  [
    "p5-two-deliverables",
    "Build a landing page and a blog. The landing page needs a contact form. The blog needs a comments feature. Deadline is 15 March. We will provide all images.",
  ],
  [
    "p6-email-preamble",
    "Hi hope this email finds you well. As discussed on our call, we need the website finished. Let me know your availability for a quick call this week. Thanks, Sarah",
  ],
  [
    "p7-scope-creep",
    "You built our site last year. Now we also want a booking system, and can you also add a chat widget? By the way the old designer said it might be quick. We need it ASAP, maybe by next Friday.",
  ],
  [
    "p8-numbers-everywhere",
    "We have 3 branches, 12 staff and 2 product lines. We need a website with 6 pages. Launch before 2027-02-01. Budget around $5000.",
  ],
  [
    "p9-contradiction-2",
    "We need a login for customers. No login needed, just a simple contact form instead. The site must be done in 2 weeks.",
  ],
  [
    "p10-very-short",
    "Need a website.",
  ],
  [
    "p11-gibberish",
    "asdf qwer zxcv hjkl",
  ],
  [
    "p12-quotes",
    "Client said \"it should feel like Apple\" and \"not look like a template\". He wants 5 pages, a booking form and SEO. Pay is 1000 USD.",
  ],
];

for (const [name, req] of probes) {
  const b = analyze(req);
  console.log(`\n=== ${name} | items=${b.items.length} q=${b.questions.length} msg=${b.message ?? "-"}`);
  for (const i of b.items) {
    const q = i.quote ? `«${i.quote.text}»@${i.quote.start}-${i.quote.end}` : "«no quote»";
    console.log(`  [${i.label.padEnd(9)}] ${i.id.padEnd(28)} ${q}  vague=${i.vagueTerms.join(",")} conflicts=${i.conflictsWith.join(",")}`);
  }
  for (const q of b.questions) {
    console.log(`  Q${q.priority} [${q.source}] unblocks=${q.unblocks.length} :: ${q.text.slice(0, 110)}`);
  }
}
