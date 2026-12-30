// One fresh process per drawer. Time scene construction without the graphics driver.
import fs from "node:fs";
import { performance } from "node:perf_hooks";
import { exhibit } from "../site/scenes.js";
import { exhibits } from "../site/catalog.js";
const id = Number(process.argv[2]),
  entry = exhibits.find((e) => e.id === id);
const bytes = fs.readFileSync(
  new URL("../site/assets/curio.wasm", import.meta.url),
);
const start = performance.now();
const { instance } = await WebAssembly.instantiate(bytes);
const initMs = performance.now() - start;
const wasm = instance.exports;
const noop = () => {};
const object = { rotation: {}, scale: {}, material: {} };
const stage = {
  view: noop,
  root: { rotation: {} },
  light: { position: { set: noop } },
};
let shapes, calls;
for (const name of [
  "rod",
  "box",
  "ring",
  "wedge",
  "ball",
  "turned",
  "skin",
  "plaque",
  "maskPlate",
])
  stage[name] = () => {
    shapes++;
    return object;
  };
for (const name of [
  "radius",
  "pose",
  "carve",
  "profile_edit",
  "project",
  "travel",
  "flux",
])
  stage[name] = (...args) => {
    calls[name]++;
    return wasm[name](...args);
  };
// Match the 41 outer radius samples and one lip sample in stage.js.
stage.lathe = (x, z, k) => {
  shapes++;
  for (let j = 0; j < 42; j++) {
    const h = Math.min(40, j) / 40;
    stage.radius(h, k);
    if (id === 3) {
      stage.profile_edit(h, 0.85, 0.23, 0);
      stage.profile_edit(h, 0.12, 0.21, 0);
    }
  }
};
const samples = [];
let firstEvaluation;
for (let i = 0; i < 4; i++) {
  shapes = 0;
  calls = {
    pose: 0,
    carve: 0,
    radius: 0,
    profile_edit: 0,
    project: 0,
    travel: 0,
    flux: 0,
  };
  const t = [0.45, 0.05, 0.45, 0.95][i],
    cpu = process.cpuUsage(),
    before = performance.now();
  exhibit(id, t, 0.48, stage);
  const elapsed = performance.now() - before,
    used = process.cpuUsage(cpu);
  if (!i)
    firstEvaluation = {
      wallMs: elapsed,
      cpuUs: used.user + used.system,
      shapes,
      calls,
    };
  if (i)
    samples.push({
      t,
      wallMs: elapsed,
      cpuUs: used.user + used.system,
      shapes,
      calls,
    });
}
console.log(
  JSON.stringify({
    id,
    title: entry.title,
    authoringSeconds: null,
    initMs,
    firstEvaluation,
    samples,
    wasmMemoryBytes: wasm.memory.buffer.byteLength,
    heapUsedBytes: process.memoryUsage().heapUsed,
    peakProcessRssKiB: process.resourceUsage().maxRSS,
    thumbnailBytes: fs.statSync(
      new URL("../site/thumbs/" + id + ".webp", import.meta.url),
    ).size,
  }),
);
