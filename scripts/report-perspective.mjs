// Build the matched-pose comparison from the archived samples.
import fs from "node:fs";
const read = path => fs.readFileSync("site/metrics/runs/"+path,"utf8").trim().split("\n").map(JSON.parse);
const renders = read("perspective-v7/samples.jsonl");
const quantile = (values,q) => [...values].sort((a,b)=>a-b)[Math.ceil(values.length*q)-1].toFixed(1);
const rows = [14,32].map(id=>{
  const run=id===32?"studio-v7-final":"studio-v7";
  const get=name=>read(run+"/"+name+".jsonl").find(row=>row.id===id);
  const model=get("drawers"), playback=get("detail-playback");
  const times=edition=>renders.find(row=>row.edition===edition && row.id===id);
  const cells=[quantile(times("reference").wideMs,.5),quantile(times("current").wideMs,.5),quantile(times("current").detailMs,.5),quantile(playback.frames,.95),(model.peakProcessRssKiB/1024).toFixed(1)];
  return `<tr><th scope="row"><a href="../#${id}">${model.title}</a></th>${cells.map(n=>`<td>${n}</td>`).join("")}</tr>`;
});
function pair(a,b,oldText,newText){
  return `<div class="pair">${[[a,oldText,"v0.6"],[b,newText,"v0.7"]].map(([src,alt,version])=>`<figure><img width="480" height="360" src="${src}" alt="${alt}"><figcaption>${version}</figcaption></figure>`).join("")}</div>`;
}
const dir="runs/perspective-v7/";
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Perspective and porcelain · Parallax Curio</title><link rel="stylesheet" href="../details/details.css"><header><a href="../">Parallax Curio</a><a href="./">Performance notebook</a></header><main><h1>Perspective and porcelain</h1>
<h2>The view through the peephole</h2><p>The old floor collapsed to a line when seen through the peephole. Each tile now follows the sightline of its counterpart in a rectangular room. The floor and windows keep their apparent shape as the two back corners change depth. The two figures have the same physical height. <a href="../#32">Open the room and select “Look through peephole”.</a></p>
${pair(dir+"v06-peephole.webp",dir+"v07-peephole.webp","Earlier room seen through the peephole","Tiled floor and two windows seen through the same peephole")}
<h2>At the sorting gate</h2><p>Follow the brass crank pin to the gate arm. Turn playback down to a quarter speed to see which cups cross onto the second roller bed. Reverse the motion to check where contact begins. <a href="../#14/detail">Inspect the sorter.</a></p>
${pair(dir+"reference-14.webp","../thumbs/14.webp","Sorter before the receiver was added","Supported roller bed with a driven gate and receiving lane")}
<h2>Rendering and memory</h2><div class="scroll" role="region" aria-label="Per-model measurements" tabindex="0"><table><thead><tr><th>Drawer</th><th>v0.6 wide (ms)</th><th>v0.7 wide (ms)</th><th>v0.7 close (ms)</th><th>Metal playback p95 (ms)</th><th>Node peak (MiB)</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>
<p>Wide and close times are medians of five synchronized timeline changes on GitHub’s Chromium SwiftShader renderer at 480 × 360. Both updated wide views took longer to render. The separate hardware pass observed 60 intervals between visible timeline updates in each close-up on Apple M5 Pro with ANGLE Metal, High at 480 × 360. Blood linear memory was 1.0625 MiB in both models.</p>
<p><a href="${dir}samples.jsonl">Matched render samples</a> · <a href="runs/studio-v7/drawers.jsonl">Initial model timing and memory</a> · <a href="runs/studio-v7-final/drawers.jsonl">Final room timing and memory</a> · <a href="runs/studio-v7/detail-playback.jsonl">Initial hardware playback</a> · <a href="runs/studio-v7-final/detail-playback.jsonl">Final room playback</a> · <a href="details.html">All fifty v0.6 studies</a></p></main></html>\n`;
fs.writeFileSync("site/metrics/perspective.html",html);
