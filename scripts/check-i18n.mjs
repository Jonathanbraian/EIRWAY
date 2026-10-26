// Verifies that every locale has the same keys as English and that no message
// contains an em dash or en dash (the interface uses a plain hyphen).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = new URL("../src/messages/", import.meta.url).pathname;
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

function flatten(obj, prefix = "") {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" && v !== null ? flatten(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v]],
  );
}
const load = (f) => new Map(flatten(JSON.parse(readFileSync(join(dir, f), "utf8"))));
const placeholders = (s) => [...s.matchAll(/\{(\w+)[,}]|<(\w+)>/g)].map((m) => m[1] ?? m[2]).sort().join(",");

const base = load("en.json");
let failed = false;
const fail = (msg) => {
  console.error(`i18n: ${msg}`);
  failed = true;
};

for (const file of files) {
  const messages = load(file);
  for (const [key, value] of messages) {
    if (/[–—]/.test(value)) fail(`${file}: "${key}" contains an em/en dash`);
    if (file !== "en.json" && base.has(key) && placeholders(value) !== placeholders(base.get(key))) {
      fail(`${file}: "${key}" has different placeholders than en.json`);
    }
  }
  for (const key of base.keys()) if (!messages.has(key)) fail(`${file}: missing "${key}"`);
  for (const key of messages.keys()) if (!base.has(key)) fail(`${file}: extra key "${key}"`);
}
if (failed) process.exit(1);
console.log(`i18n ok: ${files.length} locales, ${base.size} keys each`);
