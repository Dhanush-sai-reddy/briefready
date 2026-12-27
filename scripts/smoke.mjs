/**
 * Browser smoke test (rival-parity with swiftcoder0's browser-smoke/live-smoke).
 * Loads the deployed (or BASE_URL) build, runs the bakery sample, and asserts
 * the judge path renders: trust strip, tree nodes, client answer link button.
 * Requires playwright-core + a chromium binary; skips loudly if absent.
 * Usage: BASE_URL=http://localhost:4173 npm run smoke
 */
import { existsSync } from "node:fs";

const url = process.env.BASE_URL ?? "https://dhanush-sai-reddy.github.io/briefready/";

let chromium;
try {
  ({ chromium } = await import("playwright-core"));
} catch {
  console.error("SMOKE SKIPPED: playwright-core not installed (npm i -D playwright-core)");
  process.exit(0);
}

const exe =
  process.env.CHROME_EXE ??
  (process.platform === "linux" && existsSync("/usr/bin/google-chrome-stable")
    ? "/usr/bin/google-chrome-stable"
    : undefined);
const browser = await chromium.launch({
  ...(exe ? { executablePath: exe } : {}),
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const fail = (msg) => {
  console.error(`SMOKE FAIL: ${msg}`);
  process.exit(1);
};

await page.goto(url, { waitUntil: "networkidle" });
await page.getByText("Bakery website (real client request)").click();
await page.waitForTimeout(900);

const body = await page.locator("body").textContent();
if (!body.includes("quotes verified at exact offsets")) fail("trust strip missing");
if (!body.includes("Spec: INVALID")) fail("spec chip missing (expected INVALID on bakery)");
if ((await page.locator('[id^="node-"]').count()) < 5) fail("tree nodes missing");
if (!(await page.getByRole("button", { name: "Copy client answer link" }).count())) {
  fail("client answer link button missing");
}
await page.screenshot({ path: "docs/smoke.png" });
console.log(`SMOKE OK ${url}`);
await browser.close();
