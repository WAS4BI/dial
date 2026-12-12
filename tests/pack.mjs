// Builds dist/peridot-<version>.zip with only the extension files, for the Web Store upload.
// Uses the system tar (bsdtar on Windows 10+ and macOS writes zip with -a).
//   cd tests && node pack.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { root } from "./lib.mjs";

const { version } = JSON.parse(readFileSync(path.join(root, "manifest.json"), "utf8"));
const files = [
  "manifest.json", "background.js", "bridge.js", "page.js", "popup.html", "popup.css", "popup.js",
  "icons/icon16.png", "icons/icon32.png", "icons/icon48.png", "icons/icon128.png",
  "_locales",
];
const out = path.join(root, "dist", `peridot-${version}.zip`);
mkdirSync(path.dirname(out), { recursive: true });
rmSync(out, { force: true });
const tar = process.platform === "win32" ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "tar";
execFileSync(tar, ["-a", "-c", "-f", out, ...files], { cwd: root });
console.log("wrote", out);
console.log(execFileSync(tar, ["-t", "-f", out]).toString().trim());
