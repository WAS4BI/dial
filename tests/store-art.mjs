// Chrome Web Store art into ../store: the 128 store icon (96 artwork + 16 transparent padding)
// and the 440x280 small promo tile (JPEG, no alpha).
//   cd tests && node store-art.mjs
import { launch } from "./lib.mjs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const svg = readFileSync(path.join(root, "icons", "icon.svg"), "utf8");
const { ctx } = await launch({ args: ["--disable-gpu"] }); // silent test browser; GPU drawing leaves jagged SVG edges

async function render(file, width, height, html, opts = {}) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width, height });
  await page.setContent(html);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(root, "store", file), ...opts });
  await page.close();
  console.log("saved", file);
}

const font = `font-family: "Segoe UI", system-ui, -apple-system, sans-serif;`;
const bg = `background: radial-gradient(120% 140% at 85% 10%, #1d4a3f 0%, #17181b 55%, #0f1012 100%);`;

await render("icon-store-128.png", 128, 128,
  `<style>html,body{margin:0;background:transparent}svg{width:96px;height:96px;display:block;margin:16px}</style>${svg}`,
  { omitBackground: true });

await render("promo-small-440x280.jpg", 440, 280, `<style>
  html,body{margin:0;width:440px;height:280px;${bg}${font}color:#e8e8ea;overflow:hidden}
  .wrap{display:flex;align-items:center;gap:22px;padding:0 40px;height:100%}
  svg{width:96px;height:96px;flex:none}
  h1{margin:0;font-size:44px;font-weight:700;letter-spacing:-.5px}
  p{margin:6px 0 0;font-size:17px;line-height:1.35;color:#9a9ca3}
  .bar{margin-top:14px;height:12px;width:190px;border-radius:4px;background:linear-gradient(to right,#4edeb7 0 70%,#1d4a3f 70% 100%)}
</style><div class="wrap">${svg}<div><h1>Peridot</h1><p>Volume control<br>for each tab.</p><div class="bar"></div></div></div>`,
  { type: "jpeg", quality: 95 });

await ctx.close();
