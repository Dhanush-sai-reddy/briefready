/**
 * P1-A5: normal-use browser journey + axe accessibility audit.
 * Drives the built app the way a freelancer would: paste a request, review,
 * move the tree with the keyboard, answer chips, edit a field, export .md,
 * reload (state persists), clear, reload (clean), and open the zero-server
 * client answer link. Runs at desktop (1280) and mobile (390) viewports.
 *
 * Usage: BASE_URL=http://localhost:4173/ CHROME_EXE=/usr/bin/google-chrome-stable npm run journey
 */
import { readFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:4173/";
const REQ =
  "We need a bakery website. It should have a contact form and maybe a blog. Budget is $2,000. Budget is $5,000. We'd like it live by tomorrow.";
const EDIT = "Launch 2027-01-05, 6 pages (edited by freelancer).";

let chromium;
try {
  ({ chromium } = await import("playwright-core"));
} catch {
  console.error("JOURNEY SKIPPED: playwright-core not installed");
  process.exit(0);
}

const axeSource = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const exe = process.env.CHROME_EXE ?? (process.platform === "linux" ? "/usr/bin/google-chrome-stable" : undefined);
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox"] });
const origin = new URL(BASE).origin;
const failures = [];
const report = {};

function check(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  FAIL: ${msg}`);
  }
}

async function runAxe(page, label) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const res = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    });
    return res.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
      targets: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
    }));
  });
  const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  console.log(`  axe[${label}]: ${violations.length} violation type(s), ${serious.length} serious/critical`);
  for (const v of violations) console.log(`    - ${v.id} (${v.impact}, ${v.nodes} nodes): ${v.help} @ ${v.targets.join(" | ")}`);
  check(serious.length === 0, `axe[${label}] has serious/critical violations: ${serious.map((v) => v.id).join(", ")}`);
  return violations;
}

for (const [name, width, height] of [["desktop", 1280, 900], ["mobile", 390, 844]]) {
  console.log(`\n== ${name} ${width}x${height} ==`);
  const coarse = name === "mobile";
  const context = await browser.newContext({
    viewport: { width, height },
    acceptDownloads: true,
    hasTouch: coarse,
    isMobile: coarse,
  });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" && !/favicon/.test(m.text())) errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  const r = { axe: {} };

  // 1. Fresh visit: load, dismiss first-visit hint, no horizontal overflow.
  await page.goto(BASE, { waitUntil: "networkidle" });
  check((await page.title()).includes("BriefReady"), "page title missing BriefReady");
  if (await page.locator('[data-tour-hint="true"]').count()) {
    await page.getByRole("button", { name: "Dismiss" }).click();
  }
  check((await page.locator('[data-tour-hint="true"]').count()) === 0, "tour hint did not dismiss");
  r.scrollStart = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check(r.scrollStart, "horizontal overflow on first load");

  // 2. Paste a real request and review it.
  await page.locator("textarea").first().fill(REQ);
  await page.getByRole("button", { name: "Review request" }).click();
  await page.waitForSelector('[data-tree-root="true"]');
  await page.waitForTimeout(500);
  const body = await page.locator("body").textContent();
  check(body.includes("quotes verified at exact offsets"), "trust strip missing");
  check((await page.locator('[data-verdict]').count()) === 1, "ready-to-quote verdict box missing");
  check(body.includes("Not ready to quote yet"), "verdict should be open for the unanswered request");
  r.nodes = await page.locator("[data-node-id]").count();
  check(r.nodes >= 6, `expected >= 6 tree nodes, got ${r.nodes}`);
  r.tabbable = await page.locator('[data-node-id][tabindex="0"]').count();
  check(r.tabbable === 1, `expected exactly one roving tabindex=0 node, got ${r.tabbable}`);
  const edges = await page.evaluate(() => {
    const root = document.querySelector('[data-tree-root="true"]');
    const rootRect = root?.getBoundingClientRect();
    const paths = [...document.querySelectorAll("path[data-edge]")];
    return {
      conflict: paths.filter((p) => p.dataset.edge === "conflict").length,
      depends: paths.filter((p) => p.dataset.edge === "depends").length,
      inside: paths.every((p) => {
        const b = p.getBoundingClientRect();
        return b.left >= (rootRect?.left ?? 0) - 2 && b.right <= (rootRect?.right ?? 9999) + 2;
      }),
    };
  });
  r.edges = edges;
  check(edges.conflict >= 1, "no conflict connector drawn for the $2,000/$5,000 conflict");
  check(edges.inside, "connector path escapes the tree container");
  r.scrollLoaded = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check(r.scrollLoaded, "horizontal overflow after review");

  // 3. Keyboard: ArrowDown moves to next node, Enter pins the quoted source span.
  const first = page.locator("[data-node-id]").first();
  const firstId = await first.getAttribute("data-node-id");
  await first.focus();
  await page.keyboard.press("ArrowDown");
  const afterArrow = await page.evaluate(() => document.activeElement?.getAttribute("data-node-id"));
  check(afterArrow && afterArrow !== firstId, "ArrowDown did not move focus to the next tree node");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  r.pinned = await page.locator("mark.ring-2").count();
  check(r.pinned >= 1, "Enter did not pin the source span");
  r.keyboard = { firstId, afterArrow };

  // 4. Answer two question chips (conflict + relative date) and check the ledger.
  await page.getByRole("button", { name: "Keep the first statement", exact: true }).click();
  await page.waitForTimeout(200);
  await page.getByRole("button", { name: "Give a calendar date for delivery", exact: true }).click();
  await page.waitForTimeout(200);
  const afterAnswers = await page.locator("body").textContent();
  check(afterAnswers.includes("Answers from the client (2)"), "answer transcript did not record 2 answers");
  r.answers = 2;

  // 5. Edit a brief field.
  await page.locator("#editable-brief textarea").first().fill(EDIT);
  await page.waitForTimeout(200);

  // 6. Export the brief as .md and verify the Decisions section travels with it.
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download .md" }).click(),
  ]);
  const md = readFileSync(await download.path(), "utf8");
  check(md.includes("## Decisions"), "export missing ## Decisions");
  check(md.includes("### Client answers"), "export missing client answers");
  check(md.includes("Keep the first statement"), "export missing the client's answer");
  check(md.includes("Give a calendar date for delivery"), "export missing the date answer");
  check(md.includes(EDIT), "export missing the freelancer edit");
  check(md.includes("$2,000") && md.includes("$5,000"), "export missing both conflicting values");
  r.exportBytes = md.length;

  // 7. Zero-server client answer link: copy, open in a new tab, axe it there.
  await page.getByRole("button", { name: "Copy client answer link" }).click();
  await page.waitForTimeout(300);
  const link = await page.evaluate(() => navigator.clipboard.readText());
  check(link.includes("#client="), "client answer link was not copied");
  r.clientLink = link.includes("#client=");
  const clientPage = await context.newPage();
  const clientErrors = [];
  clientPage.on("pageerror", (e) => clientErrors.push(String(e)));
  await clientPage.goto(link, { waitUntil: "networkidle" });
  await clientPage.waitForTimeout(300);
  const clientBody = await clientPage.locator("body").textContent();
  check(clientBody.length > 100 && /answer|question|BriefReady/i.test(clientBody), "client view did not render");
  r.axe.client = await runAxe(clientPage, `${name}/client`);
  check(clientErrors.length === 0, `client view page errors: ${clientErrors.join("; ")}`);
  await clientPage.close();

  // 8. Reload: the brief, answers and edit persist; axe the loaded workspace.
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector('[data-tree-root="true"]');
  await page.waitForTimeout(400);
  const reloaded = await page.locator("body").textContent();
  check(reloaded.includes("Answers from the client (2)"), "answers did not persist across reload");
  r.editPersisted = (await page.locator("#editable-brief textarea").first().inputValue()) === EDIT;
  check(r.editPersisted, "edit did not persist across reload");
  r.axe.loaded = await runAxe(page, `${name}/loaded`);
  r.scrollReloaded = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check(r.scrollReloaded, "horizontal overflow after reload");

  // Touch targets (P1-A5 completion): on coarse-pointer devices every visible
  // control is at least 44x44 (WCAG 2.5.5).
  if (coarse) {
    r.smallTargets = await page.evaluate(() =>
      [...document.querySelectorAll("button, input, select, textarea, [role=button]")]
        .filter((el) => el.offsetParent !== null)
        .map((el) => {
          const b = el.getBoundingClientRect();
          return { text: (el.textContent || el.getAttribute("placeholder") || "").trim().slice(0, 24), w: Math.round(b.width), h: Math.round(b.height) };
        })
        .filter((t) => t.w > 0 && (t.w < 44 || t.h < 44)),
    );
    check(
      r.smallTargets.length === 0,
      `touch targets under 44px: ${JSON.stringify(r.smallTargets.slice(0, 5))}`,
    );
  }

  // Reduced motion: the OS setting kills transition duration.
  await page.emulateMedia({ reducedMotion: "reduce" });
  r.reducedMotion = await page.evaluate(() => {
    // A tree node has `transition-shadow` by default, so a non-zero default
    // would show up here if the reduced-motion rule did not apply.
    const el = document.querySelector("[data-node-id]");
    if (!el) return false;
    const ms = getComputedStyle(el).transitionDuration.split(",").map((s) => parseFloat(s) * (s.trim().endsWith("ms") ? 1 : 1000));
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches && ms.every((v) => v <= 0.01);
  });
  check(r.reducedMotion, "prefers-reduced-motion does not neutralise transitions");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.screenshot({ path: `/tmp/opencode/journey-${name}.png` });

  // 9. Clear, reload: clean workspace.
  await page.getByRole("button", { name: "Clear" }).click();
  await page.waitForTimeout(200);
  check((await page.locator('[data-tree-root="true"]').count()) === 0, "Clear did not remove the brief");
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  check((await page.locator('[data-tree-root="true"]').count()) === 0, "cleared brief came back after reload");

  // 10. Hinglish / Indian-format request: amounts in two formats conflict,
  // "kal tak" asks for a real calendar date; still no horizontal overflow.
  await page
    .locator("textarea")
    .first()
    .fill("Bakery website chahiye. Budget ₹50,000. Budget 60 hazaar. Website kal tak chahiye.");
  await page.getByRole("button", { name: "Review request" }).click();
  await page.waitForSelector('[data-tree-root="true"]');
  await page.waitForTimeout(400);
  const hi = await page.locator("body").textContent();
  check(hi.includes("₹50,000") && hi.includes("60 hazaar"), "Hinglish amounts missing from brief");
  check(
    /₹50,000/.test(hi) && /60 hazaar/.test(hi) && /Two different values|different values|kal tak|calendar date/i.test(hi),
    "Hinglish conflict or calendar-date question missing",
  );
  r.hinglish = {
    conflict: /Two different values|different values/i.test(hi),
    calendarDate: /kal tak|calendar date/i.test(hi),
  };
  check(r.hinglish.conflict, "Hinglish amount conflict question missing");
  check(r.hinglish.calendarDate, "Hinglish relative deadline question missing");
  r.scrollHinglish = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check(r.scrollHinglish, "horizontal overflow on Hinglish request");
  await page.getByRole("button", { name: "Clear" }).click();
  await page.waitForTimeout(200);

  r.errors = errors;
  check(errors.length === 0, `console/page errors: ${errors.join("; ")}`);
  report[name] = r;
  await context.close();
}

await browser.close();
console.log("\n" + JSON.stringify(report, null, 2));
if (failures.length > 0) {
  console.error(`\nJOURNEY FAILED (${failures.length}):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log(`\nJOURNEY OK ${BASE}`);
