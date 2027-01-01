import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { exhibit } from "../site/scenes.js";
import { drawers } from "../site/workshop/drawers.js";
import { briefs } from "../site/workshop/briefs.js";
import { examples } from "../site/workshop/examples.js";
import { openingPose, openingViews } from "../site/workshop/views.js";
import { poolCount } from "../site/workshop/connectivity.js";
import { snowRun } from "../site/workshop/snow.js";
const { instance } = await WebAssembly.instantiate(
  readFileSync(new URL("../site/assets/curio.wasm", import.meta.url)),
);
const shape = () => ({ rotation: {}, material: {}, scale: {} });
const stage = {
  ...instance.exports,
  box: shape,
  rod: shape,
  ring: shape,
  wedge: shape,
  shape,
  skin: shape,
  turned: shape,
  plaque: shape,
  lathe: shape,
  ball: shape,
  root: { rotation: {} },
  light: { position: { set() {} } },
  view() {},
};
const draw = (id, t, k, opts = {}) =>
  exhibit(id, t, k, {
    ...stage,
    controls: { b: 0.5, c: 0.5, mode: false, ...opts },
  });
assert.equal(Object.keys(drawers).length, 50);
for (let id = 1; id <= 50; id++) {
  assert(briefs[id - 1]);
  assert(openingPose[id] > 0 && openingPose[id] < 1);
  assert(drawers[id].mode);
  assert(openingViews[id].length===4 && openingViews[id].every(Number.isFinite));
  const {label,time,k,b,c,mode}=examples[id];
  assert(label && time>=0 && time<=1000 && [k,b,c].every(v=>v>=0 && v<=100));
  const outcome=draw(id,time/1000,k/100,{b:b/100,c:c/100,mode,anchor:{k:k/100,b:b/100}});
  assert(typeof outcome==="string" && !/NaN|Infinity/.test(outcome));
}
assert.match(draw(3, 0.4, 0.34), /0\.0 model cm/);
assert.match(draw(5, 0.5, 0, { b: 0, c: 0 }), /courtyard 1/);
assert.match(draw(5, 0.5, 1, { b: 1, c: 1 }), /courtyard 4/);
const drop = (s) => Number(s.match(/displacement ([\d.]+)/)[1]);
assert(drop(draw(10, 1, 0.5, { mode: true })) > drop(draw(10, 1, 0.5)) + 50);
assert.match(draw(11, 0.5, 0.5), /0\.0 cm/);
assert.match(draw(16, 0.7, 0.5), /0\.0 ms/);
assert.match(draw(20, 0.8, 1), /transferred/);
assert.match(draw(20, 0.8, 0), /missed catch/);
const stored = snowRun(0.4, 0.3, 0.6, instance.exports.flux);
for (const frame of stored.frames) {
  assert(frame.every((x) => x >= 0));
  assert(Math.abs(frame.reduce((a, b) => a + b, 0) - stored.mass0) < 0.0001);
}
assert.equal(
  poolCount((x, z) => (Math.abs(x) < 0.15 ? 1 : 0), 0.5, [-1, 1]),
  2,
);
assert.equal(
  poolCount((x, z) => (Math.abs(x) < 0.15 ? 1 : 0), 1.1, [-1, 1]),
  1,
);
assert.match(draw(30, 1, 0.2, { b: 0.8, mode: true }), /1988, 2011/);
assert.match(draw(33, 0.5, 0.68, { b: 0.37, c: 0.59 }), /0\.0 cm/);
assert.match(draw(45, 1, 0.5), /0\.00/);
assert.match(draw(48, 0.6, 0.5), /3 of 3/);
assert.match(draw(48, 0.6, 0, { b: 0, c: 0 }), /0 of 3/);
console.log(
  "Verified 50 authored briefs, opening poses, and outcome regressions for geometry, routing, rigging, projection and mass conservation.",
);
const { details } = await import("../site/workshop/details.js");
const guide = readFileSync(new URL("../site/details/index.html",import.meta.url),"utf8");
assert.equal(details.length,51);
assert.equal(new Set(details.slice(1).map(row=>row[0])).size,50);
for(const [id,study] of details.entries()){
  if(!id) continue;
  const [name,...camera]=study;
  assert(name.length && camera.length===6 && camera.every(Number.isFinite) && camera[5]>0);
  assert(guide.includes(`href="../#${id}/detail"`) && guide.includes(`<h3>${name}</h3>`));
  const preview=readFileSync(new URL(`../site/details/previews/${id}.webp`,import.meta.url));
  assert.equal(preview.toString("ascii",8,12),"WEBP");
}
console.log("Verified field guide links, named camera positions and fifty WebP captures.");
// A regular floor has visible depth through the peephole. Both rear-corner
// edits must preserve its projected tile corners while shifting the real room.
const {room} = await import("../site/workshop/illusions.js");
function projectedFloor(k,b) {
  let tiles;
  room({...stage,controls:{b,c:.5,mode:true},skin(x,y,z,points){
    tiles ??= points;
    return shape();
  }},.5,k);
  return tiles.map(([x,y,z])=>[x/(4.6-z),(y-1.22)/(4.6-z)]);
}
const floor=projectedFloor(0,1);
assert(Math.max(...floor.map(p=>p[1]))-Math.min(...floor.map(p=>p[1]))>.05);
assert(projectedFloor(1,0).every((p,i)=>p.every((v,j)=>Math.abs(v-floor[i][j])<1e-9)));
