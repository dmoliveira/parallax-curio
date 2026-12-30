// Five short batches per export, including the JavaScript/WASM boundary.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";
import { execFileSync } from "node:child_process";
import { setTimeout as rest } from "node:timers/promises";
const getState = () =>
  execFileSync(
    "osascript",
    [
      "-l",
      "JavaScript",
      "-e",
      "ObjC.import('Foundation');Number($.NSProcessInfo.processInfo.thermalState)",
    ],
    { encoding: "utf8" },
  ).trim();
const bytes = readFileSync("site/assets/curio.wasm"),
  { instance } = await WebAssembly.instantiate(bytes);
const { pose, radius, carve } = instance.exports;
const count = 8192,
  results = {};
for (const [name, call] of Object.entries({
  pose: (i) => pose((i % 128) / 128),
  radius: (i) => radius((i % 128) / 128, 0.48),
  carve: (i) => carve((i % 17) - 8, i % 19, ((i >> 2) % 17) - 8, 0.48),
})) {
  const thermal = getState();
  if (!["0", "1"].includes(thermal))
    throw Error("Thermal pause. Retain the previous completed run.");
  let checksum = 0;
  const nsPerCall = [];
  for (let batch = 0; batch < 6; batch++) {
    const start = performance.now();
    for (let i = 0; i < count; i++) checksum += call(i);
    if (batch) nsPerCall.push(((performance.now() - start) * 1e6) / count);
  }
  results[name] = { checksum, nsPerCall, callsPerBatch: count, thermal };
  await rest(1500);
}
console.log(
  JSON.stringify(
    {
      utc: new Date(),
      node: process.version,
      linearMemoryBytes: instance.exports.memory.buffer.byteLength,
      fileBytes: bytes.length,
      gzipBytes: gzipSync(bytes).length,
      results,
    },
    null,
    2,
  ),
);
