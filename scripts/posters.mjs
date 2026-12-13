// Screenshots each template's preview into templates/<slug>/poster.jpg with headless Chrome,
// then builds public/og.jpg from six of them.
// Needs the site running (npm run dev). Usage:
//   npm run posters                 every template
//   npm run posters -- pond glass   just these
// Env: SITE (default http://localhost:3000), CHROME_PATH (if Chrome isn't found).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const site = process.env.SITE ?? "http://localhost:3000";
const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && fs.existsSync(p));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH to a Chrome or Edge binary.");

const templatesDir = path.join(process.cwd(), "templates");
const wanted = process.argv.slice(2);
const slugs = fs.readdirSync(templatesDir).filter((s) => !wanted.length || wanted.includes(s));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nf-posters-"));

for (const slug of slugs) {
  const png = path.join(tmp, `${slug}.png`);
  execFileSync(chrome, [
    "--headless=new",
    "--hide-scrollbars",
    "--mute-audio",
    "--no-first-run",
    "--enable-unsafe-swiftshader", // WebGL without a GPU
    "--force-prefers-reduced-motion", // the calm, settled version: same poster on every machine
    `--user-data-dir=${path.join(tmp, "profile")}`,
    "--window-size=1280,800",
    "--virtual-time-budget=4500", // let fonts, CDN scripts and WebGL finish
    `--screenshot=${png}`,
    `${site}/preview/${slug}.html?poster`,
  ], { stdio: "ignore", timeout: 60_000 });
  const out = path.join(templatesDir, slug, "poster.jpg");
  await sharp(png).resize(1280, 800, { fit: "cover", position: "top" }).jpeg({ quality: 80, mozjpeg: true }).toFile(out);
  console.log(`poster: ${slug} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
}
fs.rmSync(tmp, { recursive: true, force: true });

// The site's social image (and the README's): a 3×2 grid of posters.
const OG = ["front-page", "gravity", "pond", "departures", "floor-404", "the-deep"];
const tiles = await Promise.all(
  OG.map((slug, i) => sharp(path.join(templatesDir, slug, "poster.jpg")).resize(400, 315).toBuffer()
    .then((input) => ({ input, left: (i % 3) * 400, top: Math.floor(i / 3) * 315 }))),
);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#0b0b0c" } })
  .composite(tiles).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(process.cwd(), "public", "og.jpg"));
console.log("poster: public/og.jpg");
