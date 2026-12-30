import assert from 'node:assert/strict'
import fs from 'node:fs'
import {exhibits} from '../site/catalog.js'
const dir = new URL('../site/metrics/runs/',import.meta.url)
function table(file){
 const rows=fs.readFileSync(new URL(file,dir),'utf8').trim().split('\n').map(JSON.parse)
 assert.equal(rows.length,exhibits.length,file)
 assert.deepEqual(rows.map(r=>r.id).sort((a,b)=>a-b),exhibits.map(e=>e.id).sort((a,b)=>a-b))
 return rows
}
for(const d of table('baseline-v1/drawers.jsonl')){
 assert.equal(d.samples.length,3)
 assert(d.peakProcessRssKiB>0 && d.wasmMemoryBytes>0)
 for(const sample of d.samples)assert(sample.wallMs>=0 && sample.cpuUs>=0)
}
for(const d of table('render-52690239560/render.jsonl')){
 assert.equal(d.samples.length,5)
 assert(d.canvas.every(n=>n>0) && d.heap.usedSize>0)
 for(const s of d.samples)assert(s.drawCalls>0 && s.triangles>0 && s.geometries>0 && Number.isFinite(s.submitMs) && s.syncedMs>=0)
}
assert.equal(table('original-capture.jsonl').filter(d=>d.previousWriteToThisWriteMs===null).length,1)
console.log('Verified historical capture, Blood and render records for all 50 drawers.')
