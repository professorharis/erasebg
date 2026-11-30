import { readFileSync, existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const DIR = "public/imgly";
const DELETE = process.argv.includes("--delete");
const KEEP = (key) => key === "/models/isnet_fp16" || key.startsWith("/onnxruntime-web/");

const resFile = join(DIR, "resources.json");
if (!existsSync(resFile)) { console.error("resources.json not found in " + DIR); process.exit(1); }
const res = JSON.parse(readFileSync(resFile, "utf8"));

const keepNames = new Set();
for (const [key, entry] of Object.entries(res)) if (KEEP(key)) entry.chunks.forEach((c) => keepNames.add(c.name));
if (!Object.keys(res).includes("/models/isnet_fp16")) { console.error("isnet_fp16 not found, stopping."); process.exit(1); }

let bytes = 0, files = 0;
for (const [key, entry] of Object.entries(res)) {
  if (KEEP(key)) continue;
  for (const c of entry.chunks) {
    if (keepNames.has(c.name)) continue;
    const f = join(DIR, c.name);
    if (!existsSync(f)) continue;
    bytes += c.offsets[1] - c.offsets[0];
    files++;
    console.log((DELETE ? "delete " : "would delete ") + f + "   (" + key + ")");
    if (DELETE) unlinkSync(f);
  }
}
console.log(`\n${DELETE ? "Deleted" : "Would delete"} ${files} files, ${(bytes / 1048576).toFixed(0)} MB`);
if (!DELETE) console.log("Run again with --delete to apply.");