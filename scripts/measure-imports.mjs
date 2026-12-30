// Run on macOS. Each sample gets a fresh Node process and the shipped assets.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { setTimeout as rest } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const assets = {
  blood: ["curio.wasm"],
  three: ["three.module.min.js", "three.core.min.js"],
  matter: ["matter.min.js"],
};
const url = (name) => new URL("../site/assets/" + name, import.meta.url);
const name = process.argv[2];
if (name) {
  const before = process.memoryUsage(),
    cpu = process.cpuUsage(),
    start = performance.now();
  const loaded =
    name === "blood"
      ? await WebAssembly.instantiate(readFileSync(url(assets[name][0])))
      : await import(url(assets[name][0]));
  const wallMs = performance.now() - start,
    used = process.cpuUsage(cpu),
    after = process.memoryUsage();
  console.log(
    JSON.stringify({
      wallMs,
      cpuUs: used.user + used.system,
      heapChangeBytes: after.heapUsed - before.heapUsed,
      rssChangeBytes: after.rss - before.rss,
      peakProcessRssKiB: process.resourceUsage().maxRSS,
      linearBytes: loaded.instance?.exports.memory.buffer.byteLength ?? null,
    }),
  );
} else {
  const results = {};
  for (const [name, files] of Object.entries(assets)) {
    const sizes = files.map((file) => {
      const bytes = readFileSync(url(file));
      return { file, bytes: bytes.length, gzipBytes: gzipSync(bytes).length };
    });
    const samples = [];
    for (let i = 0; i < 5; i++) {
      const thermal = execFileSync(
        "osascript",
        [
          "-l",
          "JavaScript",
          "-e",
          "ObjC.import('Foundation'); Number($.NSProcessInfo.processInfo.thermalState)",
        ],
        { encoding: "utf8" },
      ).trim();
      if (!["0", "1"].includes(thermal)) throw Error("Thermal pause");
      const result = execFileSync(
        "nice",
        ["-n", "15", process.execPath, fileURLToPath(import.meta.url), name],
        { encoding: "utf8" },
      );
      samples.push({ ...JSON.parse(result), thermal });
      await rest(thermal === "0" ? 1100 : 3000);
    }
    results[name] = { sizes, samples };
  }
  console.log(
    JSON.stringify(
      { utc: new Date(), node: process.version, results },
      null,
      2,
    ),
  );
}
