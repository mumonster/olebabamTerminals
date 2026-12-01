import { cpSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tslibSrc = join(root, "node_modules", "tslib");

const possibleDests = [
  join(root, ".vercel", "output", "functions", "__nitro.func", "node_modules", "tslib"),
  join(root, ".vercel", "output", "functions", "__nitro.func", "_libs", "node_modules", "tslib"),
  join(root, ".output", "server", "node_modules", "tslib"),
];

if (!existsSync(tslibSrc)) {
  console.warn("[copy-tslib] tslib source not found, skipping");
  process.exit(0);
}

for (const dest of possibleDests) {
  try {
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(tslibSrc, dest, { recursive: true });
    console.log(`[copy-tslib] copied to ${dest}`);
  } catch (err) {
    // ignore if path doesn't exist yet
  }
}
