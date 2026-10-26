// Renders the placeholder PNG icons from the SVG mark. Run once: node scripts/make-icons.mjs
// Replace public/icons/icon.svg with the final logo and run it again.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { readFileSync } from "node:fs";

const mark = readFileSync(new URL("../public/icons/icon.svg", import.meta.url), "utf8")
  .replace(/<\/?svg[^>]*>/g, "")
  .replace(/<rect[^>]*\/>/, "");

function page(size, { maskable }) {
  // Maskable icons need the artwork inside the central safe zone, on a full-bleed background.
  const scale = maskable ? 0.6 : 0.78;
  const radius = maskable ? 0 : size * 0.22;
  const inner = size * scale;
  const offset = (size - inner) / 2;
  return `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#4c9a1f"/>
  <g transform="translate(${offset} ${offset}) scale(${inner / 32})">${mark}</g></svg></body></html>`;
}

const browser = await chromium.launch();
const targets = [
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["icon-maskable-512.png", 512, true],
  ["apple-touch-icon.png", 180, true],
];
for (const [file, size, maskable] of targets) {
  const p = await browser.newPage({ viewport: { width: size, height: size } });
  await p.setContent(page(size, { maskable }));
  await p.screenshot({ path: new URL(`../public/icons/${file}`, import.meta.url).pathname, omitBackground: true });
  await p.close();
}
await browser.close();
