// Run from the repository root on macOS. Check live thermal pressure before each drawer.
import fs from "node:fs";
import os from "node:os";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { setTimeout as rest } from "node:timers/promises";
import { exhibits } from "../site/catalog.js";
const run = process.argv[2] ?? new Date().toISOString().replace(/[:.]/g, "-");
if (!/^[\w-]+$/.test(run)) throw Error("Use a simple run name");
const dir = "site/metrics/runs/" + run;
fs.mkdirSync(dir, { recursive: true });
const rows = dir + "/drawers.jsonl",
  meta = dir + "/environment.json";
const exec = (bin, args) =>
  execFileSync(bin, args, { encoding: "utf8" }).trim();
const workshopSources = fs
  .readdirSync("site/workshop")
  .sort()
  .map((name) => fs.readFileSync("site/workshop/" + name));
const sourceDigest = createHash("sha256")
  .update(Buffer.concat(workshopSources))
  .digest("hex");
const revision =
  exec("git", ["hash-object", "site/scenes.js"]) +
  " " +
  exec("git", ["hash-object", "site/assets/curio.wasm"]);
if (fs.existsSync(meta)) {
  const saved = JSON.parse(fs.readFileSync(meta));
  if (
    saved.sceneAndKernel !== revision ||
    saved.workshopSource !== sourceDigest ||
    saved.node !== process.version ||
    saved.cpu !== os.cpus()[0].model
  )
    throw Error("Changed baseline. Start a new run.");
} else
  fs.writeFileSync(
    meta,
    JSON.stringify(
      {
        started: new Date(),
        sceneAndKernel: revision,
        workshopSource: sourceDigest,
        node: process.version,
        cpu: os.cpus()[0].model,
        platform: os.platform(),
        osRelease: os.release(),
        arch: os.arch(),
        hostRamBytes: os.totalmem(),
        logicalCpus: os.cpus().length,
        blood: "0.0.27",
        three: "0.180.0",
      },
      null,
      2,
    ) + "\n",
  );
const done = new Set(
  fs.existsSync(rows)
    ? fs
        .readFileSync(rows, "utf8")
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l).id)
    : [],
);
const requested = (process.argv[3] || "").split(",").filter(Boolean).map(Number);
for (const entry of exhibits.filter(e=>!requested.length||requested.includes(e.id))) {
  if (done.has(entry.id)) continue;
  const state = exec("osascript", [
    "-l",
    "JavaScript",
    "-e",
    "ObjC.import('Foundation'); Number($.NSProcessInfo.processInfo.thermalState)",
  ]);
  if (!["0", "1"].includes(state)) {
    console.log(
      "Paused for thermal state " + state + ". Resume with the same run name.",
    );
    break;
  }
  const data = JSON.parse(
    exec("nice", [
      "-n",
      "15",
      process.execPath,
      "scripts/measure-worker.mjs",
      String(entry.id),
    ]),
  );
  fs.appendFileSync(
    rows,
    JSON.stringify({
      ...data,
      observed: new Date(),
      thermal: state === "0" ? "nominal" : "fair",
    }) + "\n",
  );
  console.log(entry.id, data.title);
  await rest(state === "0" ? 1100 : 3000);
}
