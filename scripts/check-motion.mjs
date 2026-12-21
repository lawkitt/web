// Run against a local dev or preview server. Never touch the system clipboard.
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";
const site = "http://127.0.0.1:" + (process.env.PORT ?? 4173);
const browser =
  process.env.BROWSER === "webkit"
    ? await webkit.launch()
    : await chromium.launch({ channel: "chrome" });
const errors = [];
async function open(path, width = 1024, height = 662, reduced = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme: "light",
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (req) => {
    if (req.url().startsWith("http") && new URL(req.url()).origin !== site)
      errors.push(req.url());
  });
  await page.addInitScript(() => {
    window.writes = [];
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.writes.push(text);
        },
      },
    });
  });
  // Advance virtual time in frame-sized increments. The browser still handles
  // scroll, focus, layout, clipping and IntersectionObserver.
  await page.clock.install({ time: new Date("2026-12-20T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-12-20T12:00:02Z"));
  await page.goto(site + path);
  await page.evaluate(() => document.fonts.ready);
  return page;
}
// Wait for the browser's intersection update before advancing the fake clock.
const reveal = async (p, visible = true) => {
  const ratio = await p.locator(".window").evaluate((el, visible) => {
    if (visible) el.scrollIntoView({ block: "center" });
    else scrollTo(0, 0);
    return new Promise((resolve) => {
      const observer = new IntersectionObserver(([entry]) => {
        observer.disconnect();
        resolve(entry.intersectionRatio);
      });
      observer.observe(el);
    });
  }, visible);
  assert.ok(
    visible ? ratio >= 0.88 : ratio < 0.5,
    "unexpected visible fraction " + ratio,
  );
};
const stage = (p) => p.locator(".bench").getAttribute("data-stage");
const play = (p) => p.locator("[data-play]").getAttribute("aria-label");
const geometry = (
  p,
  selector = ".workspace, .sheet h3, .sheet p, .sheet .mention, .transport",
) =>
  p.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left, r.top + scrollY, r.width, r.height];
    }),
  );
const click = (p, selector) => p.locator(selector).evaluate((el) => el.click());
const writes = (p) => p.evaluate(() => window.writes);
const progress = (p) =>
  p
    .locator("[data-chapter][aria-pressed=true]")
    .evaluate((el) => el.style.getPropertyValue("--progress"));
async function canStop(p) {
  const before = await p.locator(".workspace").innerHTML();
  await p.clock.runFor(1600);
  assert.equal(
    await p.locator(".workspace").innerHTML(),
    before,
    "motion did not stop",
  );
}
async function tour() {
  const p = await open("/mdoc/");
  await p.clock.runFor(2000);
  assert.equal(await play(p), "Play example");
  await reveal(p);
  await p.clock.runFor(500);
  assert.equal(await play(p), "Play example");
  await p.clock.runFor(1100);
  assert.equal(await play(p), "Pause example");
  const initial = await geometry(p);
  await click(p, "[data-play]");
  assert.equal(await play(p), "Resume example");
  await canStop(p);
  await click(p, "[data-play]");
  await p.clock.runFor(800);
  await reveal(p, false);
  const frozen = await progress(p);
  await p.clock.runFor(3000);
  assert.equal(await progress(p), frozen);
  await reveal(p);
  await p.clock.runFor(2600);
  assert.equal(await stage(p), "1");
  assert.deepEqual(await geometry(p), initial);
  await p.clock.runFor(4500);
  assert.equal(await stage(p), "2");
  assert.equal(await p.locator(".roster").isVisible(), false);
  assert.equal(await p.locator(".letter").isVisible(), false);
  assert.deepEqual(await geometry(p), initial);
  await p.clock.runFor(1300);
  assert.equal(await stage(p), "3");
  assert.deepEqual(await geometry(p), initial);
  await p.clock.runFor(4700);
  assert.equal(await play(p), "Replay example");
  assert.deepEqual(await geometry(p), initial);
  assert.deepEqual(await writes(p), []);
  await click(p, "[data-play]");
  await p.clock.runFor(1100);
  await click(p, '[data-view="1"]');
  await canStop(p);
  assert.doesNotMatch(await p.locator("[data-status]").innerText(), /copied/i);
  await click(p, "[data-play]");
  await p.clock.runFor(4200);
  assert.equal(await stage(p), "1");
  await click(p, '[data-row="carrier"]');
  await canStop(p);
  assert.deepEqual(await writes(p), []);
  await click(p, '[data-action="copy"]');
  const [text] = await writes(p);
  assert.match(text, /ORG_2 in a claim against Northgate Logistics/);
  assert.doesNotMatch(
    text,
    /Brightwater|Priya|Daniel|Harbour|Marsh|example.com/,
  );
  assert.match(await p.locator("[data-status]").innerText(), /Copied/);
  await click(p, '[data-action="ask"]');
  await click(p, '[data-action="restore"]');
  await click(p, ".start-over");
  assert.equal(
    await p.locator('[data-row="carrier"]').getAttribute("aria-pressed"),
    "true",
  );
  await p.close();
}
async function home() {
  const p = await open("/", 1360, 940);
  await reveal(p);
  const initial = await geometry(p);
  for (const [ms, step] of [
    [5100, "1"],
    [3400, "2"],
    [3400, "0"],
  ]) {
    await p.clock.runFor(ms);
    assert.equal(await stage(p), step);
    assert.deepEqual(await geometry(p), initial);
  }
  await click(p, '[data-chapter="1"]');
  await canStop(p);
  await p.close();
}
async function layouts() {
  const p = await open("/mdoc/", 375, 812, true);
  await reveal(p);
  await p.clock.runFor(2200);
  assert.equal(await play(p), "Play example");
  for (const width of [320, 375, 768, 1024, 1360]) {
    await p.setViewportSize({ width, height: 812 });
    const initial = await geometry(p);
    const exhibits = ".exhibit, .fragment, .fragment .mention, .responses";
    const panels = await geometry(p, exhibits);
    for (const b of await p.locator("[data-chapter], .exhibit button").all()) {
      await b.evaluate((el) => {
        if (el instanceof HTMLButtonElement) el.click();
      });
      assert.deepEqual(await geometry(p), initial);
      assert.deepEqual(await geometry(p, exhibits), panels);
      assert.ok(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      );
    }
  }
  await p.close();
}
async function appearance() {
  const p = await open("/mdoc/", 1024, 662, true);
  const paper = () =>
    p
      .locator(".workspace")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
  const theme = p.getByRole("combobox", { name: "Theme" });
  const light = "rgb(255, 255, 255)";
  const dark = "rgb(28, 28, 28)";
  const initial = await geometry(p);
  assert.equal(await theme.inputValue(), "system");
  assert.equal(await paper(), light);
  await p.emulateMedia({ colorScheme: "dark" });
  assert.equal(await paper(), dark);
  assert.deepEqual(await geometry(p), initial);
  await theme.selectOption("light");
  assert.equal(await paper(), light);
  await p.goto(site + "/");
  assert.equal(await theme.inputValue(), "light");
  assert.equal(await paper(), light);
  await theme.selectOption("dark");
  await p.emulateMedia({ colorScheme: "light" });
  assert.equal(await paper(), dark);
  await theme.selectOption("system");
  assert.equal(await paper(), light);
  await p.emulateMedia({ colorScheme: "dark" });
  await p.reload();
  assert.equal(await theme.inputValue(), "system");
  assert.equal(await paper(), dark);
  await p.close();
}
try {
  await appearance();
  await tour();
  await home();
  await layouts();
  assert.deepEqual(errors, []);
  console.log(
    "Verified appearance, Workbench playback, interruption, layout, clipboard and reduced motion.",
  );
} finally {
  await browser.close();
}
