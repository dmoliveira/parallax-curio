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
const perspectiveModels = [14,32];
const revisedModels = [1,12,16,19,41,42,47,49,50];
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
    if (edition===4 && label === "current" && d.id!==2 && !revisedModels.includes(d.id) && !perspectiveModels.includes(d.id))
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

const displayDir=new URL("display-v5/",dir);
const sampleFile=name=>fs.readFileSync(new URL(name+".jsonl",displayDir),"utf8").trim().split("\n").map(JSON.parse);
const host=sampleFile("software"), playback=sampleFile("playback"), metal=sampleFile("metal");
assert.equal(new Set(playback.map(r=>r.id)).size,50);
for(const r of playback)assert(r.frames.length>0 && r.frames.every(n=>n>0) && /Metal/.test(r.device));
for(const variant of ["current","reference"]){
  const normal=host.filter(r=>r.variant===variant && r.preset==="High");
  assert.equal(new Set(normal.map(r=>r.id)).size,50);
  assert(normal.every(r=>r.width===480 && r.height===360 && r.samples.length>=5));
}
assert.equal(metal.length,9);
const lamp=JSON.parse(fs.readFileSync(new URL("environment.json",displayDir)));
assert.equal(lamp.lighthousePreviewBytes,fs.statSync(new URL("../../thumbs/2.webp",dir)).size);
console.log("Verified the current lighthouse capture and the 50-workshop Metal and SwiftShader datasets.");

const detailRows = fs.readFileSync(new URL("detail-render-v6/samples.jsonl",dir),"utf8").trim().split("\n").map(JSON.parse);
for(const edition of ["reference","current"]){
  const records=detailRows.filter(r=>r.edition===edition);
  assert.deepEqual(records.map(r=>r.id).sort((a,b)=>a-b),Array.from({length:50},(_,i)=>i+1));
  for(const row of records){
    for(const samples of edition==="current"?[row.wideMs,row.detailMs]:[row.wideMs]){
      assert(samples.length===5 && samples.every(t=>Number.isFinite(t) && t>=0));
    }
    assert(row.heap.usedSize>0 && row.checkMs>0);
    if(edition==="current"){
      const detailFile = perspectiveModels.includes(row.id) ? "perspective-v7/previous-detail-"+row.id+".webp" : "../../details/previews/"+row.id+".webp";
      assert.equal(row.detailBytes,fs.statSync(new URL(detailFile,dir)).size);
      if(revisedModels.includes(row.id))assert.equal(row.wideBytes,fs.statSync(new URL("../../thumbs/"+row.id+".webp",dir)).size);
    }
  }
}
console.log("Verified 750 synchronized frames and published close-up captures.");
const hardware = name=>fs.readFileSync(new URL("detail-v6/"+name+"detail-playback.jsonl",dir),"utf8").trim().split("\n").map(JSON.parse);
for(const [records,ids] of [[hardware(""),revisedModels],[hardware("final/"),[1,50]]]){
  assert.deepEqual(records.map(r=>r.id),ids);
  assert(records.every(r=>r.view==="detail" && r.width===480 && r.height===360 && r.frames.length>0 && r.frames.every(ms=>ms>0) && /Metal/.test(r.device)));
}

const latestFile=new URL("perspective-v7/samples.jsonl",dir);
const latest=fs.readFileSync(latestFile,"utf8").trim().split("\n").map(JSON.parse);
assert.deepEqual(latest.map(r=>r.edition+"/"+r.id).sort(),["current/14","current/32","reference/14","reference/32"]);
for(const row of latest){
  assert(row.wideMs.length===5 && row.heap.usedSize>0);
  if(row.edition==="current"){
    assert.equal(row.wideBytes,fs.statSync(new URL("../../thumbs/"+row.id+".webp",dir)).size);
    assert.equal(row.detailBytes,fs.statSync(new URL("../../details/previews/"+row.id+".webp",dir)).size);
  }
}
