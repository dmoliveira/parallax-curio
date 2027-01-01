// Rebuild the public report from unrounded browser observations.
import fs from "node:fs";
import { exhibits } from "../site/catalog.js";
const read = path => fs.readFileSync(path,"utf8").trim().split("\n").map(JSON.parse);
const rows = read("site/metrics/runs/detail-render-v6/samples.jsonl");
const local = read("site/metrics/runs/detail-v6/drawers.jsonl");
const median = values => {
  const sorted = [...values].sort((a,b)=>a-b);
  return (sorted[Math.floor((sorted.length-1)/2)] + sorted[Math.floor(sorted.length/2)])/2;
};
const initialPlayback = read("site/metrics/runs/detail-v6/detail-playback.jsonl");
const finalPlayback = read("site/metrics/runs/detail-v6/final/detail-playback.jsonl");
const playback = initialPlayback.map(row=>finalPlayback.find(final=>final.id===row.id) ?? row);
const playbackRows=playback.map(r=>{
  const sorted=[...r.frames].sort((a,b)=>a-b);
  const p95=sorted[Math.ceil(sorted.length*.95)-1];
  const title=exhibits.find(e=>e.id===r.id).title;
  return `<tr><th scope="row"><a href="../#${r.id}/detail">${title}</a></th><td>${r.frames.length}</td><td>${median(r.frames).toFixed(1)}</td><td>${p95.toFixed(1)}</td></tr>`;
}).join("");
const samples = [...exhibits].sort((a,b)=>a.id-b.id).map(e=>{
  const current=rows.find(r=>r.id===e.id && r.edition==="current");
  const previous=rows.find(r=>r.id===e.id && r.edition==="reference");
  return {...e,wide:median(current.wideMs),before:median(previous.wideMs),detail:median(current.detailMs),heap:current.heap.usedSize/1048576,seconds:current.checkMs/1000};
});
const overall = field => median(samples.map(s=>s[field])).toFixed(1);
const slower = [...samples].sort((a,b)=>(b.wide-b.before)-(a.wide-a.before))[0];
const data = samples.map(s=>`<tr><th scope="row"><a href="../#${s.id}/detail">${s.title}</a></th>${[s.before,s.wide,s.detail,s.heap,s.seconds].map(v=>`<td>${v.toFixed(1)}</td>`).join("")}</tr>`).join("\n");
const comparisons = local.map(({id,title})=>`<details><summary>${title}</summary><div class="pair"><figure><img src="runs/detail-render-v6/reference-${id}.webp" alt="Previous wide view of ${title}" width="480" height="360" loading="lazy"><figcaption>v0.5</figcaption></figure><figure><img src="../thumbs/${id}.webp" alt="Updated wide view of ${title}" width="480" height="360" loading="lazy"><figcaption>v0.6 · <a href="../#${id}/detail">Inspect the detail</a></figcaption></figure></div></details>`).join("\n");
const peaks = local.map(r=>r.peakProcessRssKiB/1024);
fs.writeFileSync("site/metrics/details.html", `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Detail study measurements · Parallax Curio</title><link rel="stylesheet" href="../details/details.css"><header><a href="../">Parallax Curio</a><a href="../details/">Detail studies ↗</a></header><main><h1>Under the lens</h1><p class="intro">How much does a closer camera cost? Each drawer was rendered at five timeline positions in Chromium using SwiftShader at 480 × 360 pixels.</p>
<h2>Across the cabinet</h2><p>The median of the fifty drawer medians was ${overall("before")} ms in the v0.5 wide view, ${overall("wide")} ms in the new wide view and ${overall("detail")} ms in close-up. The largest increase in wide-view time was ${slower.title} (${slower.before.toFixed(1)} → ${slower.wide.toFixed(1)} ms). Individual measurements include machine and browser variability.</p>
<p>Each timed input changed the timeline and finished with a synchronous WebGL pixel read. Heap is the live JavaScript heap after the drawer checks in a shared browser session. Check time includes camera toggles, screenshots, example selection and reset. These software-renderer timings measure rendering cost on the runner. <a href="./">See the hardware playback study for frame pacing.</a></p>
<h2>Before and after</h2><p>Open a model to compare the same pose and wide camera in both editions.</p>${comparisons}
<h2>Per drawer</h2><div class="scroll" role="region" aria-label="Scrollable timing comparison" tabindex="0"><table><thead><tr><th>Drawer</th><th>v0.5 wide (ms)</th><th>Wide (ms)</th><th>Close (ms)</th><th>Heap (MiB)</th><th>Check (s)</th></tr></thead><tbody>${data}</tbody></table></div>
<h2>Playback on Apple M5 Pro</h2><p>The nine revised models also played in their close-up views on Chromium with ANGLE Metal at 480 × 360, High, DPR 1. Intervals count successive animation callbacks that showed a changed timeline position. A 60 Hz display has about 16.7 ms per refresh. Each sample starts after six warm-up intervals.</p><div class="scroll" tabindex="0" role="region" aria-label="Hardware frame intervals"><table><thead><tr><th>Drawer</th><th>Intervals</th><th>Median (ms)</th><th>95th percentile (ms)</th></tr></thead><tbody>${playbackRows}</tbody></table></div><p><a href="runs/detail-v6/detail-playback.jsonl">Initial hardware samples</a> · <a href="runs/detail-v6/final/detail-playback.jsonl">Hardware samples for the final lamp and town views</a></p>
<h2>Blood and local memory</h2><p>The nine revised model builders ran sequentially on an Apple M5 Pro. Peak Node process memory ranged from ${Math.min(...peaks).toFixed(1)} to ${Math.max(...peaks).toFixed(1)} MiB. Blood linear memory was ${(local[0].wasmMemoryBytes/1048576).toFixed(4)} MiB. Records include thermal state, shape counts and Blood calls at each sampled pose.</p><p><a href="runs/detail-render-v6/samples.jsonl">Raw browser samples</a> · <a href="runs/detail-v6/drawers.jsonl">Local CPU and memory samples</a> · <a href="runs/detail-v6/environment.json">Local environment</a> · <a href="https://github.com/dmoliveira/parallax-curio/actions/runs/53083818515">Full hosted run</a> · <a href="https://github.com/dmoliveira/parallax-curio/actions/runs/53084454083">Four reframed studies</a> · <a href="runs/detail-render-v6/first-pass.jsonl">Original full sweep</a></p></main></html>\n`);
