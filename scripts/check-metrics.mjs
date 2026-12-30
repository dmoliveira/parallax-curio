import assert from "node:assert/strict";
import fs from "node:fs";
import { exhibits } from "../site/catalog.js";
const dir = new URL("../site/metrics/runs/", import.meta.url);
function table(file) {
  const rows = fs
    .readFileSync(new URL(file, dir), "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse);
  assert.equal(rows.length, exhibits.length, file);
  assert.deepEqual(
    rows.map((r) => r.id).sort((a, b) => a - b),
    exhibits.map((e) => e.id).sort((a, b) => a - b),
  );
  return rows;
}
for (const d of table("baseline-v1/drawers.jsonl")) {
  assert.equal(d.samples.length, 3);
  assert(d.peakProcessRssKiB > 0 && d.wasmMemoryBytes > 0);
  for (const sample of d.samples)
    assert(sample.wallMs >= 0 && sample.cpuUs >= 0);
}
for (const d of table("render-52690239560/render.jsonl")) {
  assert.equal(d.samples.length, 5);
  assert(d.canvas.every((n) => n > 0) && d.heap.usedSize > 0);
  for (const s of d.samples)
    assert(
      s.drawCalls > 0 &&
        s.triangles > 0 &&
        s.geometries > 0 &&
        Number.isFinite(s.submitMs) &&
        s.syncedMs >= 0,
    );
}
assert.equal(
  table("original-capture.jsonl").filter(
    (d) => d.previousWriteToThisWriteMs === null,
  ).length,
  1,
);
console.log(
  "Verified historical capture, Blood and render records for all 50 drawers.",
);
for (const edition of [3,4]) for (const label of ["current", "reference"]) {
  for (const d of table("render-v"+edition+"/" + label + ".jsonl")) {
    assert.deepEqual(d.canvas, [640, 480]);
    assert.equal(d.samples.length, 5);
    assert(d.verificationMs > 0 && d.heap.usedSize > 0);
    for (const s of d.samples) {
      assert(
        s.drawCalls > 0 &&
          s.triangles > 0 &&
          Number.isFinite(s.syncedMs) &&
          s.syncedMs >= 0,
      );
    }
    if (edition===4 && label === "current")
      assert.equal(
        d.previewBytes,
        fs.statSync(new URL("../../thumbs/" + d.id + ".webp", dir)).size,
      );
  }
}
for (const edition of [3,4]) for (const d of table("workshop-v"+edition+"/drawers.jsonl")) {
  assert.equal(d.samples.length, 3);
  assert(
    d.initMs >= 0 && d.firstEvaluation.wallMs >= 0 && d.peakProcessRssKiB > 0,
  );
  assert(d.thermal === "nominal" || d.thermal === "fair");
  assert.equal(Object.keys(d.firstEvaluation.calls).length, 7);
}
console.log(
  "Verified matched workshop frames, previews, and thermal-aware local records for all fifty drawers.",
);
const kernel = JSON.parse(fs.readFileSync(new URL("workshop-v3/kernel.json", dir)));
assert.equal(Object.keys(kernel.results).length, 7);
assert.equal(kernel.fileBytes, fs.statSync(new URL("../../assets/curio.wasm",dir)).size);
for(const entry of Object.values(kernel.results)) {
  assert.equal(entry.nsPerCall.length,5);
  assert(entry.nsPerCall.every(n=>Number.isFinite(n) && n>0));
}
const imports = JSON.parse(fs.readFileSync(new URL("workshop-v3/imports.json",dir)));
for(const key of ["blood","three","matter"]) {
  const entry=imports.results[key];
  assert.equal(entry.samples.length,5);
  for(const file of entry.sizes) assert.equal(file.bytes,fs.statSync(new URL("../../assets/"+file.file,dir)).size);
  assert(entry.samples.every(s=>s.wallMs>0 && Number.isFinite(s.rssChangeBytes) && s.peakProcessRssKiB>0));
}
