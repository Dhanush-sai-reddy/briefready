/**
 * Guided-tour browser check: every spotlight stays above the card and inside
 * the viewport on desktop and mobile; Next/Back/Done/Esc/Skip all work.
 * Requires playwright-core + a Chromium binary; exits 0 with a skip notice if absent.
 *
 * Usage: BASE_URL=http://localhost:4173/ CHROME_EXE=/usr/bin/google-chrome-stable npm run tour
 */
const BASE = process.env.BASE_URL ?? "http://localhost:4173/";

let chromium;
try {
  ({ chromium } = await import("playwright-core"));
} catch {
  console.error("TOUR SKIPPED: playwright-core not installed");
  process.exit(0);
}

const exe = process.env.CHROME_EXE ?? (process.platform === "linux" ? "/usr/bin/google-chrome-stable" : undefined);
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox"] });
const failures = [];
let checks = 0;

function check(cond, msg) {
  checks += 1;
  if (!cond) {
    failures.push(msg);
    console.error(`  FAIL: ${msg}`);
  }
}

async function waitForSpotlight(page) {
  await page.waitForSelector('[data-tour-overlay="true"]');
  await page.waitForSelector("[data-tour-spotlight]");
  await page.waitForTimeout(350);
}

const tourUrl = new URL(BASE);
tourUrl.searchParams.set("tour", "1");

for (const [name, width, height] of [["desktop", 1280, 900], ["mobile", 390, 844]]) {
  console.log(`\n== tour ${name} ${width}x${height} ==`);
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !/favicon/.test(m.text())) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(tourUrl.toString(), { waitUntil: "networkidle" });

  let steps = 0;
  for (let i = 1; i <= 8; i += 1) {
    await waitForSpotlight(page);
    const info = await page.evaluate(() => {
      const spot = document.querySelector("[data-tour-spotlight]")?.getBoundingClientRect();
      const card = document.querySelector('[data-tour-overlay="true"] > div:last-child')?.getBoundingClientRect();
      const heading = document.querySelector('[data-tour-overlay="true"] h2')?.textContent ?? "";
      const step = document.querySelector('[data-tour-overlay="true"] p')?.textContent ?? "";
      return {
        spot: spot ? { top: spot.top, bottom: spot.bottom, left: spot.left, right: spot.right, height: spot.height } : null,
        card: card ? { top: card.top, bottom: card.bottom, left: card.left, right: card.right } : null,
        heading,
        step,
        vw: window.innerWidth,
        vh: window.innerHeight,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    steps += 1;
    const tag = `${name} step ${i} (${info.heading})`;
    check(info.spot && info.card, `${tag}: spotlight/card missing`);
    check(info.step.includes(`Step ${i} of`), `${tag}: step counter says "${info.step}"`);
    check(info.spot.top >= 0 && info.spot.bottom <= info.vh, `${tag}: spotlight vertically off viewport (${info.spot.top}-${info.spot.bottom}/${info.vh})`);
    check(info.spot.left >= 0 && info.spot.right <= info.vw, `${tag}: spotlight horizontally off viewport (${info.spot.left}-${info.spot.right}/${info.vw})`);
    check(info.spot.height >= 24, `${tag}: spotlight too short (${info.spot.height})`);
    check(info.card.top >= 0 && info.card.bottom <= info.vh, `${tag}: card off viewport (${info.card.top}-${info.card.bottom}/${info.vh})`);
    check(info.card.left >= 0 && info.card.right <= info.vw, `${tag}: card off viewport horizontally`);
    const separated =
      info.spot.bottom <= info.card.top - 1 || info.spot.top >= info.card.bottom + 1;
    check(separated, `${tag}: card overlaps spotlight (spot ${Math.round(info.spot.top)}-${Math.round(info.spot.bottom)}, card ${Math.round(info.card.top)}-${Math.round(info.card.bottom)})`);
    check(!info.overflowX, `${tag}: horizontal overflow`);
    console.log(`  step ${i}: "${info.heading}" spot=${Math.round(info.spot.top)}-${Math.round(info.spot.bottom)} cardTop=${Math.round(info.card.top)}`);

    const overlay = page.locator('[data-tour-overlay="true"]');
    if (i === 1) {
      await overlay.getByRole("button", { name: "Next", exact: true }).click();
      await page.waitForTimeout(250);
      await waitForSpotlight(page);
      const second = await overlay.locator("p").first().textContent();
      check(second?.includes("Step 2 of"), "Next did not advance to step 2");
      await overlay.getByRole("button", { name: "Back", exact: true }).click();
      await page.waitForTimeout(250);
      await waitForSpotlight(page);
      const back = await overlay.locator("p").first().textContent();
      check(back?.includes("Step 1 of"), "Back did not return to step 1");
    }

    const done = await overlay.getByRole("button", { name: "Done", exact: true }).count();
    if (done > 0) {
      await overlay.getByRole("button", { name: "Done", exact: true }).click();
      await page.waitForTimeout(200);
      check((await page.locator('[data-tour-overlay="true"]').count()) === 0, "Done did not close the tour");
      break;
    }
    await overlay.getByRole("button", { name: "Next", exact: true }).click();
    await page.waitForTimeout(300);
  }
  check(steps === 6, `${name}: expected 6 tour steps, walked ${steps}`);

  // Escape closes from any step.
  await page.goto(tourUrl.toString(), { waitUntil: "networkidle" });
  await waitForSpotlight(page);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await page.locator('[data-tour-overlay="true"]').count()) === 0, `${name}: Escape did not close the tour`);

  // Skip button closes.
  await page.goto(tourUrl.toString(), { waitUntil: "networkidle" });
  await waitForSpotlight(page);
  await page.locator('[data-tour-overlay="true"]').getByRole("button", { name: /Skip tour/ }).click();
  await page.waitForTimeout(200);
  check((await page.locator('[data-tour-overlay="true"]').count()) === 0, `${name}: Skip did not close the tour`);

  check(errors.length === 0, `${name}: console/page errors: ${errors.slice(0, 3).join(" | ")}`);
  await context.close();
}

await browser.close();
if (failures.length > 0) {
  console.error(`\nTOUR FAILED (${failures.length} of ${checks} checks)`);
  process.exit(1);
}
console.log(`\nTOUR OK (${checks} checks)`);
