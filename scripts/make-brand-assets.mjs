// Generates derived brand assets from the files in public/brand and the app icon.
// Run: node scripts/make-brand-assets.mjs   (needs `sharp`, installed with Next.js)
//  - public/brand/*-light.png: wordmark, symbol and logos for dark surfaces (deep green becomes light)
//  - public/icons/*: PWA icons, maskable icon, apple touch icon and favicon
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const brand = (f) => new URL(`../public/brand/${f}`, import.meta.url).pathname;
const icons = (f) => new URL(`../public/icons/${f}`, import.meta.url).pathname;

// Must match --eir-bg in src/styles/tokens.css
const LIGHT = { r: 0xf7, g: 0xf7, b: 0xf5 };

// ---- light variants for dark green surfaces ----------------------------------------------
// The deep green (#01291C: "EIR", the "e", the tagline) becomes the light colour; green, orange and the
// clover are kept. Anti-aliased edge pixels are a mix of the deep green and a neighbouring colour, so each
// pixel is decomposed as  p = t * DEEP + (1 - t) * X  (X = the closest other brand colour) and rebuilt as
//  t * LIGHT + (1 - t) * X.  This leaves no dark outline. Alpha is untouched.
const DEEP = [0x01, 0x29, 0x1c];
const OTHERS = [
  [0x47, 0x92, 0x01], // brand green
  [0xfd, 0x63, 0x00], // brand orange
  [0xff, 0xff, 0xff], // white / very light pixels
];
const LIGHT_RGB = [LIGHT.r, LIGHT.g, LIGHT.b];

function lightenPixel(p) {
  let best = { err: Infinity, t: 0, x: OTHERS[0] };
  for (const x of OTHERS) {
    const d = DEEP.map((v, i) => v - x[i]);
    const q = p.map((v, i) => v - x[i]);
    const dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
    const t = Math.min(1, Math.max(0, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / dd));
    const err = q.reduce((sum, v, i) => sum + (v - t * d[i]) ** 2, 0);
    if (err < best.err) best = { err, t, x };
  }
  // Pixels that are only a slightly darker shade of green/orange (e.g. clover shading) are left alone.
  if (best.t < 0.2) return p;
  return LIGHT_RGB.map((l, i) => Math.round(best.t * l + (1 - best.t) * best.x[i]));
}

async function makeLight(from, to) {
  const { data, info } = await sharp(brand(from)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += info.channels) {
    if (data[i + 3] === 0) continue;
    const [r, g, b] = lightenPixel([data[i], data[i + 1], data[i + 2]]);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } }).png().toFile(brand(to));
  console.log(to);
}

await makeLight("wordmark.png", "wordmark-light.png");
await makeLight("symbol.png", "symbol-light.png");
await makeLight("logo-horizontal.png", "logo-horizontal-light.png");
await makeLight("logo-full.png", "logo-full-light.png");

// ---- PWA icons --------------------------------------------------------------------------
const source = brand("app-icon-1024.png");
const square = (size) => sharp(source).resize(size, size).png();

await square(192).toFile(icons("icon-192.png"));
await square(512).toFile(icons("icon-512.png"));
await square(180).toFile(icons("apple-touch-icon.png"));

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

// Favicon: the symbol without the clover on a TRANSPARENT background, cropped tight to the artwork so it
// is as large as possible in the browser tab. (The PWA and apple-touch icons above keep the light background.)
{
  const cropped = await sharp(brand("symbol-no-clover.png")).trim({ threshold: 10 }).png().toBuffer();
  const favicon = (size) =>
    sharp(cropped)
      .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
  const sizes = [16, 32, 48];
  const pngs = [];
  for (const size of sizes) {
    const png = await favicon(size);
    pngs.push(png);
    writeFileSync(icons(`favicon-${size}.png`), png);
  }
  writeFileSync(icons("icon.png"), await favicon(192));

  // favicon.ico holding the 16, 32 and 48 px PNG images
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(sizes.length, 4); // image count
  let offset = header.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    header[entry] = size;
    header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(pngs[i].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += pngs[i].length;
  });
  writeFileSync(icons("favicon.ico"), Buffer.concat([header, ...pngs]));
}
console.log("icons written");
