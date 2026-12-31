// Generates derived brand assets from the files in public/brand and the app icon.
// Run: node scripts/make-brand-assets.mjs   (needs `sharp`, installed with Next.js)
//  - public/brand/wordmark-light.png: wordmark for dark surfaces ("EIR" in light, "WAY" unchanged)
//  - public/icons/*: PWA icons, maskable icon, apple touch icon and favicon
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const brand = (f) => new URL(`../public/brand/${f}`, import.meta.url).pathname;
const icons = (f) => new URL(`../public/icons/${f}`, import.meta.url).pathname;

// Must match --eir-bg in src/styles/tokens.css
const LIGHT = { r: 0xf7, g: 0xf7, b: 0xf5 };

// ---- wordmark-light.png -----------------------------------------------------------------
// "EIR" occupies the left part of the image, "WAY" the right part, with a clear gap between.
{
  const { data, info } = await sharp(brand("wordmark.png")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  // Find the gap: the widest run of fully transparent columns in the middle third.
  const colHasInk = (x) => {
    for (let y = 0; y < height; y++) if (data[(y * width + x) * channels + 3] > 8) return true;
    return false;
  };
  let split = -1;
  for (let x = Math.floor(width * 0.3); x < Math.floor(width * 0.6); x++) {
    if (!colHasInk(x)) {
      split = x;
      break;
    }
  }
  if (split < 0) throw new Error("Could not find the gap between EIR and WAY");
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < split; x++) {
      const i = (y * width + x) * channels;
      data[i] = LIGHT.r;
      data[i + 1] = LIGHT.g;
      data[i + 2] = LIGHT.b;
    }
  }
  await sharp(data, { raw: { width, height, channels } }).png().toFile(brand("wordmark-light.png"));
  console.log(`wordmark-light.png (split at x=${split})`);
}

// ---- PWA icons --------------------------------------------------------------------------
const source = brand("app-icon-1024.png");
const square = (size) => sharp(source).resize(size, size).png();

await square(192).toFile(icons("icon-192.png"));
await square(512).toFile(icons("icon-512.png"));
await square(180).toFile(icons("apple-touch-icon.png"));
await square(32).toFile(icons("favicon-32.png"));

// Maskable: full-bleed background, artwork scaled into the central safe zone (20% margin each side).
{
  const size = 512;
  const inner = Math.round(size * 0.6);
  const art = await sharp(source).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: { ...LIGHT, alpha: 1 } } })
    .composite([{ input: art, gravity: "center" }])
    .png()
    .toFile(icons("icon-maskable-512.png"));
}

// favicon.ico (a single 48px PNG-compressed image, supported by all current browsers)
{
  const png = await square(48).toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // image count
  header[6] = 48; // width
  header[7] = 48; // height
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14); // image size
  header.writeUInt32LE(22, 18); // image offset
  writeFileSync(icons("favicon.ico"), Buffer.concat([header, png]));
}
console.log("icons written");
