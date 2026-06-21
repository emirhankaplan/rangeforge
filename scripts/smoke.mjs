import puppeteer from "puppeteer-core";

const BASE = process.env.BASE || "http://localhost:3000";
const CHROME = "/usr/bin/google-chrome-stable";
const results = [];
const errors = [];

function ok(name, cond, extra = "") {
  results.push({ name, pass: !!cond, extra });
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
page.on("console", (m) => {
  if (m.type() === "error") errors.push("console.error: " + m.text());
});
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

async function go(path) {
  await page.goto(BASE + path, { waitUntil: "networkidle2", timeout: 20000 });
}

async function byText(sel, text) {
  for (const h of await page.$$(sel)) {
    const t = await page.evaluate((el) => el.textContent || "", h);
    if (t.includes(text)) return h;
  }
  return null;
}

// 1) Dashboard loads, path card navigates
await go("/");
ok("dashboard hero", (await page.content()).includes("Forge"));
const pathLink = await page.$('a[href="/paths/A"]');
ok("path card A is a link", !!pathLink);
await Promise.all([page.waitForNavigation({ waitUntil: "networkidle2" }), pathLink.click()]);
ok("clicking path A navigates", page.url().endsWith("/paths/A"), page.url());

// 2) Path page → module opens a lesson
const modLink = await page.$('a[href^="/learn/"]');
ok("path A lists openable lessons", !!modLink);
await Promise.all([page.waitForNavigation({ waitUntil: "networkidle2" }), modLink.click()]);
ok("clicking a module opens a lesson", page.url().includes("/learn/"), page.url());

// 3) Lesson lab: stepper, terminal command via API, defend pane, mentor hint
await go("/learn/a5-nuclei");
const steps = await page.$$(".step");
ok("four-beat stepper present", steps.length === 4, `${steps.length} steps`);
// terminal is shown on the default (Concept) beat
const cmdInput = await page.$('input[aria-label="Lab terminal command"]');
ok("lab terminal input present", !!cmdInput);
if (cmdInput) {
  await cmdInput.click();
  await cmdInput.type("nuclei -t git-finder.yaml -silent -rl 50");
  await cmdInput.press("Enter");
  await new Promise((r) => setTimeout(r, 1800));
  const termText = await page.evaluate(() => document.body.innerText);
  ok("terminal ran nuclei (server)", termText.includes("EXIT 0") || termText.includes("decoys"), "");
}
// advance to Defend beat → defend pane renders
(await page.$$(".step"))[3]?.click();
await new Promise((r) => setTimeout(r, 350));
const defendText = await page.evaluate(() => document.body.innerText);
ok("defend beat renders", defendText.includes("detection") || defendText.includes("Defend"), "");
// mentor hint
const hintBtn = await byText("button", "Nudge");
ok("mentor hint ladder present", !!hintBtn);
if (hintBtn) {
  await hintBtn.click();
  await new Promise((r) => setTimeout(r, 800));
  const body = await page.evaluate(() => document.body.innerText);
  ok("mentor responded to hint", body.includes("decoy") || body.includes("matcher") || body.includes("hint"), "");
}

// 4) Components page: CTF submit + badge earn
await go("/components");
const flagInput = await page.$('input[placeholder^="RF{"]');
ok("CTF flag input present", !!flagInput);
if (flagInput) {
  await flagInput.click();
  await flagInput.type("RF{g1t_h34d_l34k_pwn3d}");
  const submit = await byText("button", "submit");
  await submit.click();
  await new Promise((r) => setTimeout(r, 600));
  const t = await page.evaluate(() => document.body.innerText);
  ok("CTF correct flag accepted", t.includes("captured") || t.includes("accepted"), "");
}

// 5) Theme toggle
await go("/");
const themeBefore = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
const themeBtn = await page.$('button[aria-label^="Switch to"]');
if (themeBtn) {
  await themeBtn.click();
  await new Promise((r) => setTimeout(r, 200));
  const themeAfter = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  ok("theme toggle flips", themeBefore !== themeAfter, `${themeBefore}→${themeAfter}`);
}

await browser.close();

// report
let pass = 0;
for (const r of results) {
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.extra ? "  (" + r.extra + ")" : ""}`);
  if (r.pass) pass++;
}
console.log(`\n${pass}/${results.length} checks passed`);
if (errors.length) {
  console.log("\n── console / page errors ──");
  for (const e of [...new Set(errors)]) console.log("  " + e);
} else {
  console.log("\nno console/page errors");
}
process.exit(pass === results.length && errors.length === 0 ? 0 : 1);
