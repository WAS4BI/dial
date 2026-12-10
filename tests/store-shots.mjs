// Chrome Web Store screenshots (1280x800) into ../store/screenshots, with Playwright's own
// Chromium and Peridot loaded unpacked (never your Chrome). Local pages only, silent (see lib.mjs).
//   cd tests && node store-shots.mjs
import path from "node:path";
import { mkdirSync } from "node:fs";
import { root, startServer, launch } from "./lib.mjs";

const out = path.join(root, "store", "screenshots");
mkdirSync(out, { recursive: true });
const W = 1280, H = 800;

const { server, port } = await startServer();
// Made-up .example hosts, so the popup shows readable names instead of 127.0.0.1.
const { ctx, sw, extId, assertSilent } = await launch({
  viewport: { width: W, height: H },
  args: ["--host-resolver-rules=MAP *.example 127.0.0.1"],
});
const at = (host, p) => `http://${host}.example:${port}/${p}`;

async function open(url) {
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "load" });
  const id = await sw.evaluate(async (u) => (await chrome.tabs.query({})).find((t) => t.url === u)?.id, url);
  return { page, id };
}
const tab = (host, title, icon) =>
  open(at(host, `case.html?kind=audio&autostart=1&nometer=1&title=${encodeURIComponent(title)}&icon=${encodeURIComponent(icon)}`));

const site = await open(at("focusradio", "sample.html"));
const t1 = await tab("mixtape", "Morning Jazz Mix", "#3fb950");
const t2 = await tab("calls", "Weekly sync with the product and design team", "#f0b429");
const t3 = await tab("lectures", "Intro to Astronomy, Lecture 4", "#a371f7");
const ids = [site.id, t1.id, t2.id, t3.id];
await sw.evaluate(async (ids) => {
  for (let i = 0; i < 50; i++) {
    const t = await Promise.all(ids.map((id) => chrome.tabs.get(id)));
    if (t.every((x) => x.audible)) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("tabs never became audible");
}, ids);
await assertSilent("4 tabs playing");
await sw.evaluate(async ([a, b, c, d]) => {
  await chrome.storage.session.set({ ["t" + a]: 72, ["t" + b]: 100, ["t" + c]: 60, ["t" + d]: 35 });
  await chrome.tabs.update(d, { muted: true });
}, ids);

// Popup as a PNG, at 1x or 2x.
async function popupPng(scale, before) {
  const p = await ctx.newPage({ deviceScaleFactor: scale });
  await p.setViewportSize({ width: 300, height: 600 });
  await p.goto(`chrome-extension://${extId}/popup.html?tab=${site.id}`);
  await p.waitForSelector(".row");
  if (before) await before(p);
  await p.waitForTimeout(700);
  const png = await p.locator("body").screenshot({ type: "png" });
  await p.close();
  return png.toString("base64");
}

const font = `font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;`;
const bgDark = `background: radial-gradient(120% 140% at 80% 10%, #1d4a3f 0%, #17181b 55%, #0f1012 100%);`;
async function compose(file, html) {
  const p = await ctx.newPage();
  await p.setViewportSize({ width: W, height: H });
  await p.setContent(`<body style="margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;${font}">${html}</body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(out, file) });
  await p.close();
  console.log("saved", file);
}
const shadow = "box-shadow:0 10px 40px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.08)";
const panel = (png, side) => `<img src="data:image/png;base64,${png}" style="position:absolute;top:50%;${side}:150px;transform:translateY(-50%);width:420px;border-radius:14px;${shadow}">`;
const caption = (title, text, side) => `<div style="position:absolute;top:0;bottom:0;${side}:110px;width:520px;display:flex;flex-direction:column;justify-content:center;color:#e8e8ea">
  <div style="font-size:46px;font-weight:700;letter-spacing:-.5px;line-height:1.15">${title}</div>
  <div style="font-size:21px;line-height:1.5;color:#9a9ca3;margin-top:16px">${text}</div></div>`;

// 1. Popup over the sample page.
{
  await site.page.bringToFront();
  const bg = (await site.page.screenshot({ type: "png" })).toString("base64");
  const pop = await popupPng(1);
  await compose("1-popup-over-page.png", `<img src="data:image/png;base64,${bg}" style="position:absolute;inset:0">
    <img src="data:image/png;base64,${pop}" style="position:absolute;top:12px;right:16px;border-radius:10px;${shadow}">`);
}

// 2. The list of other tabs playing sound.
await compose("2-other-tabs.png", `<div style="position:absolute;inset:0;${bgDark}"></div>
  ${caption("Every tab playing sound, in one place", "Turn each one up or down, mute it, or click its name to jump to it. Across all your windows.", "left")}
  ${panel(await popupPng(2), "right")}`);

// 3. Muted state.
await compose("3-muted.png", `<div style="position:absolute;inset:0;${bgDark}"></div>
  ${caption("Mute in one click", "The volume you set is kept. Unmute and it slides right back. Works on any tab, even Chrome's own pages.", "left")}
  ${panel(await popupPng(2, (p) => p.click("#curMute")), "right")}`);

await sw.evaluate((ids) => Promise.all(ids.map((id) => chrome.tabs.update(id, { muted: false }))), ids);
await ctx.close();
server.close();
