import assert from "node:assert/strict";
import fs from "node:fs";
import { exhibits } from "../site/catalog.js";
import { exhibit } from "../site/scenes.js";
const bytes = fs.readFileSync(
  new URL("../site/assets/curio.wasm", import.meta.url),
);
const { instance } = await WebAssembly.instantiate(bytes);
const { pose, radius, carve } = instance.exports;
assert.equal(pose(0), 0);
assert.equal(pose(1), 1);
assert(radius(0.5, 1) > radius(0.5, 0));
assert.equal(new Set(exhibits.map((e) => e.id)).size, 50);
for (const entry of exhibits) {
  let primitives = 0;
  const shape = (...args) => {
    for (const n of args.flat(Infinity))
      if (typeof n === "number") assert(Number.isFinite(n), entry.title);
    primitives++;
    return { rotation: {}, scale:{}, material: {} };
  };
  const stage = {
    ...instance.exports,
    view:()=>{},turned:shape,plaque:shape,skin:shape,radius,
    box: shape,
    ball: shape,
    rod: shape,
    ring: shape,
    wedge: shape,
    lathe: shape,
    pose,
    carve,
    root: { rotation: {} },
    light: { position: { set() {} } },
  };
  for (const t of [0, 0.45, 1])
    for (const k of [0, 0.5, 1]) {
      const before=primitives;
      const result=exhibit(entry.id,t,k,{...stage,controls:{b:k,c:1-k,mode:k!==.5}});
      assert(primitives>before,entry.title);
      assert.equal(typeof result,"string",entry.title);
      assert(!/NaN|Infinity/.test(result),entry.title);
    }
  assert(primitives > 0, entry.title);
  assert(
    fs.statSync(
      new URL("../site/thumbs/" + entry.id + ".webp", import.meta.url),
    ).size > 400,
  );
}
console.log(
  "Verified Blood WASM, 50 miniature scenes, 450 timeline/parameter combinations and all preview files.",
);
